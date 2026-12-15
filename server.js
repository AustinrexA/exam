require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Render assigns PORT dynamically; use a local fallback for development.
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Load API routes (wrap in try-catch so a DB error doesn't kill the whole app)
try {
    const apiRoutes = require('./routes/api');
    app.use('/api', apiRoutes);
} catch (err) {
    console.error('Failed to load API routes:', err.message);
}

// Login page route
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Signup route — both forms are on login.html now
app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Fallback to serve index.html for any other route (SPA behavior)
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
