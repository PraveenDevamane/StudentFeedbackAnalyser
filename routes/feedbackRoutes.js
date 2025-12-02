const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET all feedback with sentiment details (RAW SQL with JOIN)
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT 
                f.feedback_id,
                f.feedback_code,
                f.comment,
                f.timestamp,
                s.student_id,
                s.name AS student_name,
                s.student_code,
                c.course_id,
                c.course_code,
                c.course_name,
                sent.sentiment_id,
                sent.sentiment AS sentiment,
                sent.confidence_score
            FROM Feedback f
            JOIN Student s ON f.student_id = s.student_id
            JOIN Course c ON f.course_id = c.course_id
            LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
            ORDER BY f.timestamp DESC
        `;
        
        const [feedback] = await db.query(query);
        
        res.json({
            success: true,
            data: feedback,
            count: feedback.length,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching feedback',
            error: error.message
        });
    }
});

// GET feedback by ID (RAW SQL)
router.get('/:id', async (req, res) => {
    try {
        const query = `
            SELECT 
                f.feedback_id,
                f.feedback_code,
                f.comment,
                f.timestamp,
                s.student_id,
                s.name AS student_name,
                s.student_code,
                c.course_id,
                c.course_code,
                c.course_name,
                sent.sentiment_id,
                sent.sentiment AS sentiment,
                sent.confidence_score
            FROM Feedback f
            JOIN Student s ON f.student_id = s.student_id
            JOIN Course c ON f.course_id = c.course_id
            LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
            WHERE f.feedback_id = ?
        `;
        
        const [feedback] = await db.query(query, [req.params.id]);
        
        if (feedback.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }
        
        res.json({
            success: true,
            data: feedback[0],
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching feedback',
            error: error.message
        });
    }
});

// CREATE new feedback (RAW SQL INSERT - Sentiment analysis via SQL)
router.post('/', async (req, res) => {
    try {
        const { student_id, course_id, comment } = req.body;
        
        // Generate unique feedback code
        const timestamp = Date.now();
        const feedback_code = `FB${timestamp}`;
        
        // Insert feedback using db.run (SQLite method)
        const insertQuery = 'INSERT INTO Feedback (feedback_code, student_id, course_id, comment) VALUES (?, ?, ?, ?)';
        const result = await db.run(insertQuery, [feedback_code, student_id, course_id, comment]);
        
        const feedback_id = result.lastID;
        
        // Analyze sentiment using JavaScript (simulating SQL logic)
        const lowerComment = comment.toLowerCase();
        let sentiment = 'Positive';
        let confidence = 60.0;
        
        // Check for positive keywords (high confidence)
        if (lowerComment.includes('excellent') || lowerComment.includes('amazing') || 
            lowerComment.includes('wonderful') || lowerComment.includes('perfect') ||
            lowerComment.includes('best')) {
            sentiment = 'Positive';
            confidence = 80.0;
        }
        // Check for positive keywords (medium confidence)
        else if (lowerComment.includes('great') || lowerComment.includes('good') || 
                 lowerComment.includes('loved') || lowerComment.includes('helpful') ||
                 lowerComment.includes('clear')) {
            sentiment = 'Positive';
            confidence = 70.0;
        }
        // Check for negative keywords
        else if (lowerComment.includes('terrible') || lowerComment.includes('disappointing') ||
                 lowerComment.includes('confusing') || lowerComment.includes('boring') ||
                 lowerComment.includes('difficult') || lowerComment.includes('too fast') ||
                 lowerComment.includes('overwhelming') || lowerComment.includes('lacks')) {
            sentiment = 'Negative';
            confidence = 80.0;
        }
        
        // Insert sentiment
        const sentimentQuery = 'INSERT INTO Sentiment (feedback_id, sentiment, confidence_score) VALUES (?, ?, ?)';
        await db.run(sentimentQuery, [feedback_id, sentiment, confidence]);
        
        // Fetch the created feedback with sentiment
        const selectQuery = `
            SELECT 
                f.feedback_id,
                f.feedback_code,
                f.comment,
                f.timestamp,
                s.student_id,
                s.name AS student_name,
                c.course_id,
                c.course_code,
                c.course_name,
                sent.sentiment AS sentiment,
                sent.confidence_score
            FROM Feedback f
            JOIN Student s ON f.student_id = s.student_id
            JOIN Course c ON f.course_id = c.course_id
            LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
            WHERE f.feedback_id = ?
        `;
        
        const [feedback] = await db.query(selectQuery, [feedback_id]);
        
        res.status(201).json({
            success: true,
            message: `Feedback submitted successfully. Sentiment analyzed: ${sentiment} (${confidence}% confidence)`,
            data: feedback[0],
            queries: {
                insert: insertQuery,
                sentiment: sentimentQuery,
                select: selectQuery
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating feedback',
            error: error.message
        });
    }
});

// UPDATE feedback (RAW SQL UPDATE - Re-analyze sentiment)
router.put('/:id', async (req, res) => {
    try {
        const { comment } = req.body;
        
        const updateQuery = 'UPDATE Feedback SET comment = ? WHERE feedback_id = ?';
        const result = await db.run(updateQuery, [comment, req.params.id]);
        
        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }
        
        // Re-analyze sentiment
        const deleteOldSentiment = 'DELETE FROM Sentiment WHERE feedback_id = ?';
        await db.run(deleteOldSentiment, [req.params.id]);
        
        // Analyze sentiment using JavaScript
        const lowerComment = comment.toLowerCase();
        let sentiment = 'Positive';
        let confidence = 60.0;
        
        if (lowerComment.includes('excellent') || lowerComment.includes('amazing') || 
            lowerComment.includes('wonderful') || lowerComment.includes('perfect') ||
            lowerComment.includes('best')) {
            sentiment = 'Positive';
            confidence = 80.0;
        }
        else if (lowerComment.includes('great') || lowerComment.includes('good') || 
                 lowerComment.includes('loved') || lowerComment.includes('helpful') ||
                 lowerComment.includes('clear')) {
            sentiment = 'Positive';
            confidence = 70.0;
        }
        else if (lowerComment.includes('terrible') || lowerComment.includes('disappointing') ||
                 lowerComment.includes('confusing') || lowerComment.includes('boring') ||
                 lowerComment.includes('difficult') || lowerComment.includes('too fast') ||
                 lowerComment.includes('overwhelming') || lowerComment.includes('lacks')) {
            sentiment = 'Negative';
            confidence = 80.0;
        }
        
        // Insert new sentiment
        const sentimentQuery = 'INSERT INTO Sentiment (feedback_id, sentiment, confidence_score) VALUES (?, ?, ?)';
        await db.run(sentimentQuery, [req.params.id, sentiment, confidence]);
        
        // Fetch updated feedback with new sentiment
        const selectQuery = `
            SELECT 
                f.*,
                sent.sentiment AS sentiment,
                sent.confidence_score
            FROM Feedback f
            LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
            WHERE f.feedback_id = ?
        `;
        
        const [feedback] = await db.query(selectQuery, [req.params.id]);
        
        res.json({
            success: true,
            message: `Feedback updated successfully. Sentiment re-analyzed: ${sentiment} (${confidence}% confidence)`,
            data: feedback[0],
            queries: {
                update: updateQuery,
                select: selectQuery
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating feedback',
            error: error.message
        });
    }
});

// DELETE feedback (RAW SQL DELETE - Cascades to sentiment)
router.delete('/:id', async (req, res) => {
    try {
        const query = 'DELETE FROM Feedback WHERE feedback_id = ?';
        const result = await db.run(query, [req.params.id]);
        
        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: 'Feedback not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Feedback deleted successfully (sentiment cascade deleted)',
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting feedback',
            error: error.message
        });
    }
});

// GET feedback by course (RAW SQL with WHERE)
router.get('/course/:courseId', async (req, res) => {
    try {
        const query = `
            SELECT 
                f.*,
                s.name AS student_name,
                c.course_name,
                sent.label AS sentiment,
                sent.confidence_score
            FROM Feedback f
            JOIN Student s ON f.student_id = s.student_id
            JOIN Course c ON f.course_id = c.course_id
            LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
            WHERE f.course_id = ?
            ORDER BY f.timestamp DESC
        `;
        
        const [feedback] = await db.query(query, [req.params.courseId]);
        
        res.json({
            success: true,
            data: feedback,
            count: feedback.length,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching course feedback',
            error: error.message
        });
    }
});

module.exports = router;
