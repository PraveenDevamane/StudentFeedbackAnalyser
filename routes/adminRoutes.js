const express = require('express');
const router = express.Router();

// Simple admin authentication (for demonstration)
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    // Check credentials against environment variables
    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        res.json({
            success: true,
            message: 'Login successful',
            user: {
                username: username,
                role: 'admin'
            }
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Invalid credentials'
        });
    }
});

// Verify admin session
router.post('/verify', (req, res) => {
    // Simple verification for demonstration
    const { username } = req.body;
    
    if (username === process.env.ADMIN_USERNAME) {
        res.json({
            success: true,
            message: 'Valid session'
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Invalid session'
        });
    }
});

module.exports = router;
