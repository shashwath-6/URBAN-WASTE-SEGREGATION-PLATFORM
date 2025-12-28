// index.js
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const { Pool } = require('pg'); // PostgreSQL
const submitRoutes = require('./submit'); // your submit API routes

const app = express();

// ------------------------
// DATABASE CONNECTION
// ------------------------
const pool = new Pool({
    user: 'postgres',         // your DB username
    host: 'localhost',        // DB host
    database: 'urban_report', // DB name
    password: 'lamplead@1',   // DB password
    port: 4000,               // PostgreSQL default port
});

pool.connect()
    .then(() => console.log('Connected to PostgreSQL database'))
    .catch(err => console.error('Database connection error', err));

// ------------------------
// MIDDLEWARE
// ------------------------
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve static files from current folder (single-folder setup)
app.use(express.static(__dirname));

// ------------------------
// ROUTES
// ------------------------

// Serve login/signup page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ------------------------
// LOGIN ROUTE
// ------------------------
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) return res.send('<h2 style="color:red;">Email and password required.</h2>');

    try {
        const userQuery = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        if (userQuery.rows.length === 0) {
            return res.send('<h2 style="color:red;">Email not registered. Please signup first.</h2>');
        }

        const isValid = await bcrypt.compare(password, userQuery.rows[0].password);
        if (!isValid) {
            return res.send('<h2 style="color:red;">Invalid password. Go back and try again.</h2>');
        }

        // Login successful → redirect to submit page
        res.redirect('/submit.html');
    } catch (err) {
        console.error('Error during login:', err);
        res.status(500).send('Server error');
    }
});

// ------------------------
// SIGNUP ROUTE
// ------------------------
app.post('/signup', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) return res.send('<h2 style="color:red;">Email and password required.</h2>');

    try {
        const userQuery = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userQuery.rows.length > 0) {
            return res.send('<h2 style="color:red;">Email already registered. Please login.</h2>');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query('INSERT INTO users (email, password) VALUES ($1, $2)', [email, hashedPassword]);

        console.log(`New user registered: ${email}`);
        res.redirect('/submit.html');
    } catch (err) {
        console.error('Signup error:', err);
        res.status(500).send('Server error');
    }
});

// ------------------------
// SUBMISSION ROUTES
// ------------------------
app.use('/api', submitRoutes); // keep your submit API here

// ------------------------
// START SERVER
// ------------------------
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
