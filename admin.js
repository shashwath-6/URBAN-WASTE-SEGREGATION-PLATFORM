// admin/admin.js
const express = require('express');
const path = require('path');
const { spawn } = require('child_process');
const bodyParser = require('body-parser');
const { Pool } = require('pg');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve static files (CSS, JS)
app.use('/static', express.static(path.join(__dirname)));

// ------------------------
// DATABASE CONNECTION (optional, for login)
// ------------------------
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'urban_report',
    password: 'lamplead@1',
    port: 4000,
});

pool.connect()
    .then(() => console.log('✅ Connected to PostgreSQL database'))
    .catch(err => console.error('Database connection error', err));

// ------------------------
// ROUTES
// ------------------------

// Admin login page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Handle admin login
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.send('<h2 style="color:red;">All fields required.</h2>');

    try {
        const result = await pool.query('SELECT * FROM admins WHERE username=$1', [username]);
        if (result.rows.length === 0) return res.send('<h2 style="color:red;">Admin not found!</h2>');
        if (password !== result.rows[0].password) return res.send('<h2 style="color:red;">Invalid password!</h2>');

        // Redirect to dashboard
        res.redirect('/static/admin_dashboard.html');
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).send('Server error');
    }
});

// Dashboard data API
app.get('/api/dashboard_data', (req, res) => {
    const pythonPath = 'C:\\Users\\shashwath\\WebstormProjects\\testing\\.venv\\Scripts\\python.exe';
    const scriptPath = path.join(__dirname, 'analyze.py');

    const python = spawn(pythonPath, [scriptPath]);
    let output = '';
    let errorOutput = '';

    python.stdout.on('data', (data) => output += data.toString());
    python.stderr.on('data', (data) => { errorOutput += data.toString(); console.error(data.toString()); });

    python.on('close', () => {
        try {
            const jsonData = JSON.parse(output);
            res.json(jsonData);
        } catch (err) {
            console.error('Error parsing JSON:', err, errorOutput);
            res.status(500).json({ error: 'Failed to load dashboard data' });
        }
    });
});

// Start server
const PORT = 1000;
app.listen(PORT, () => console.log(`✅ Admin server running at http://localhost:${PORT}`));
