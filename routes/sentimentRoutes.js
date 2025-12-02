const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET all sentiments (RAW SQL)
router.get('/', async (req, res) => {
    try {
        const query = 'SELECT * FROM Sentiment ORDER BY timestamp DESC';
        const [sentiments] = await db.query(query);
        
        res.json({
            success: true,
            data: sentiments,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching sentiments',
            error: error.message
        });
    }
});

// GET sentiment summary (RAW SQL with GROUP BY)
router.get('/summary', async (req, res) => {
    try {
        const query = `
            SELECT 
                label AS sentiment,
                COUNT(*) AS count,
                ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM Sentiment)), 2) AS percentage
            FROM Sentiment
            GROUP BY label
            ORDER BY count DESC
        `;
        
        const [summary] = await db.query(query);
        
        res.json({
            success: true,
            data: summary,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching sentiment summary',
            error: error.message
        });
    }
});

// UPDATE sentiment manually (RAW SQL UPDATE)
router.put('/:id', async (req, res) => {
    try {
        const { label, confidence_score } = req.body;
        
        const query = 'UPDATE Sentiment SET label = ?, confidence_score = ? WHERE sentiment_id = ?';
        const [result] = await db.query(query, [label, confidence_score, req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Sentiment not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Sentiment updated successfully',
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating sentiment',
            error: error.message
        });
    }
});

module.exports = router;
