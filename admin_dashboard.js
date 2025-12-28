// admin/admin.js
const express = require('express');
const path = require('path');
const { spawn } = require('child_process');

const app = express();

// Serve static files if needed (CSS/JS)
app.use('/admin_static', express.static(path.join(__dirname)));

// Serve the dashboard page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin_dashboard.html'));
});

// API endpoint to get dashboard data
app.get('/api/dashboard_data', (req, res) => {
    // Run the Python script
    const python = spawn('C:\\Users\\shashwath\\WebstormProjects\\testing\\.venv\\Scripts\\python.exe', [
        path.join(__dirname, 'analyze.py')
    ]);

    let output = '';
    let errorOutput = '';

    python.stdout.on('data', (data) => {
        output += data.toString();
    });

    python.stderr.on('data', (data) => {
        errorOutput += data.toString();
        console.error(data.toString());
    });

    python.on('close', () => {
        try {
            // Parse JSON from Python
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
app.listen(PORT, () => {
    console.log(`✅ Admin server running at http://localhost:${PORT}`);
});
