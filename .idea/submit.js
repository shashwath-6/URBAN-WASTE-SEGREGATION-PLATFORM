// server/submit.js
const express = require('express');
const multer = require('multer');
const pool = require('./db');
const path = require('path');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// Waste submission route
router.post('/submit', upload.single('wasteImage'), async (req, res) => {
    const { username, location } = req.body;
    const image_url = req.file.path;

    try {
        const user = await pool.query('SELECT id FROM users WHERE username=$1', [username]);
        const userId = user.rows[0].id;

        await pool.query(
            'INSERT INTO waste_reports (user_id, image_url, location) VALUES ($1, $2, $3)',
            [userId, image_url, location]
        );

        res.send('<h2>✅ Waste data submitted successfully!</h2>');
    } catch (err) {
        console.error(err);
        res.status(500).send('Database error');
    }
});

module.exports = router;
