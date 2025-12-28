const express = require("express");
const { Pool } = require("pg");
const { spawn } = require("child_process");
const path = require("path");
const multer = require("multer");
const fs = require("fs");

const router = express.Router();

// ✅ Multer storage that keeps original file extension
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname); // keep original extension
        cb(null, file.fieldname + "-" + Date.now() + ext);
    },
});

const upload = multer({ storage });

// PostgreSQL setup
const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "urban_report",
    password: "lamplead@1",
    port: 4000,
});

// Waste submission route
router.post("/submit", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No image uploaded" });

        const imagePath = path.resolve(req.file.path);
        console.log("Image path sent to Python:", imagePath);

        const email = req.body.email || "test123@gmail.com";
        const location = req.body.location || "abc block";

        // Check user exists
        const userQuery = await pool.query("SELECT id FROM users WHERE email=$1", [email]);
        if (userQuery.rows.length === 0) {
            fs.unlink(imagePath, () => {});
            return res.status(400).json({ error: "User not found!" });
        }
        const userId = userQuery.rows[0].id;

        // Run Python classifier
        const python = spawn("python", [path.join(__dirname, "classify.py"), imagePath]);

        let result = "";
        python.stdout.on("data", (data) => (result += data.toString()));
        python.stderr.on("data", (data) => console.error("Python Error:", data.toString()));

        python.on("close", async () => {
            try {
                const waste_type = result.toString().trim().toLowerCase();
                const validTypes = ["biodegradable", "recyclable", "hazardous"];

                if (!validTypes.includes(waste_type)) {
                    fs.unlink(imagePath, () => {});
                    return res.status(400).json({ error: "Classification failed." });
                }

                // Insert waste report
                await pool.query(
                    "INSERT INTO waste_reports (user_id, location, waste_type) VALUES ($1, $2, $3)",
                    [userId, location, waste_type]
                );

                // Update user points
                const pointsToAdd = 1;
                await pool.query(
                    `
                        INSERT INTO user_points (email, points)
                        VALUES ($1, $2)
                            ON CONFLICT (email)
          DO UPDATE SET points = user_points.points + EXCLUDED.points;
                    `,
                    [email, pointsToAdd]
                );

                // Fetch updated points
                const pointsRes = await pool.query("SELECT points FROM user_points WHERE email=$1", [email]);
                const userPoints = pointsRes.rows[0]?.points || 0;

                // Delete uploaded file
                fs.unlink(imagePath, () => {});

                res.json({
                    waste_type,
                    message: `Waste submitted successfully as ${waste_type}. You now have ${userPoints} points!`,
                });
            } catch (err) {
                console.error("DB Error:", err);
                fs.unlink(imagePath, () => {});
                res.status(500).json({ error: "Error storing waste report or updating points." });
            }
        });
    } catch (err) {
        console.error("Server Error:", err);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;
