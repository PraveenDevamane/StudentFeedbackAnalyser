const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET sentiment distribution by course (RAW SQL with JOIN and GROUP BY)
router.get('/sentiment-by-course', async (req, res) => {
    try {
        const query = `
            SELECT 
                c.course_id,
                c.course_code,
                c.course_name,
                c.instructor_name,
                s.sentiment AS sentiment,
                COUNT(*) AS count
            FROM Sentiment s
            JOIN Feedback f ON s.feedback_id = f.feedback_id
            JOIN Course c ON f.course_id = c.course_id
            GROUP BY c.course_id, c.course_code, c.course_name, c.instructor_name, s.sentiment
            ORDER BY c.course_code, s.sentiment
        `;
        
        const [data] = await db.query(query);
        
        res.json({
            success: true,
            data: data,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching sentiment distribution',
            error: error.message
        });
    }
});

// GET overall sentiment summary (RAW SQL)
router.get('/sentiment-summary', async (req, res) => {
    try {
        const query = `
            SELECT 
                sentiment AS sentiment,
                COUNT(*) AS total_count,
                ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM Sentiment)), 2) AS percentage
            FROM Sentiment
            GROUP BY sentiment
            ORDER BY total_count DESC
        `;
        
        const [data] = await db.query(query);
        
        res.json({
            success: true,
            data: data,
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

// GET course analytics (RAW SQL with multiple aggregations)
router.get('/course-analytics', async (req, res) => {
    try {
        const query = `
            SELECT 
                c.course_id,
                c.course_code,
                c.course_name,
                c.instructor_name,
                c.semester,
                COUNT(f.feedback_id) AS total_feedback,
                SUM(CASE WHEN s.sentiment = 'Positive' THEN 1 ELSE 0 END) AS positive_count,
                SUM(CASE WHEN s.sentiment = 'Negative' THEN 1 ELSE 0 END) AS negative_count,
                SUM(CASE WHEN s.sentiment = 'Neutral' THEN 1 ELSE 0 END) AS neutral_count,
                ROUND(AVG(s.confidence_score), 2) AS avg_confidence,
                ROUND((SUM(CASE WHEN s.sentiment = 'Positive' THEN 1 ELSE 0 END) * 100.0 / COUNT(f.feedback_id)), 2) AS positive_percentage,
                ROUND((SUM(CASE WHEN s.sentiment = 'Negative' THEN 1 ELSE 0 END) * 100.0 / COUNT(f.feedback_id)), 2) AS negative_percentage
            FROM Course c
            LEFT JOIN Feedback f ON c.course_id = f.course_id
            LEFT JOIN Sentiment s ON f.feedback_id = s.feedback_id
            GROUP BY c.course_id, c.course_code, c.course_name, c.instructor_name, c.semester
            ORDER BY total_feedback DESC
        `;
        
        const [data] = await db.query(query);
        
        res.json({
            success: true,
            data: data,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching course analytics',
            error: error.message
        });
    }
});

// GET feedback trend over time (RAW SQL with DATE functions)
router.get('/feedback-trend', async (req, res) => {
    try {
        const query = `
            SELECT 
                DATE(f.timestamp) AS date,
                COUNT(*) AS total_feedback,
                SUM(CASE WHEN s.sentiment = 'Positive' THEN 1 ELSE 0 END) AS positive,
                SUM(CASE WHEN s.sentiment = 'Negative' THEN 1 ELSE 0 END) AS negative,
                SUM(CASE WHEN s.sentiment = 'Neutral' THEN 1 ELSE 0 END) AS neutral
            FROM Feedback f
            LEFT JOIN Sentiment s ON f.feedback_id = s.feedback_id
            GROUP BY DATE(f.timestamp)
            ORDER BY date DESC
            LIMIT 30
        `;
        
        const [data] = await db.query(query);
        
        res.json({
            success: true,
            data: data,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching feedback trend',
            error: error.message
        });
    }
});

// GET top rated courses (RAW SQL)
router.get('/top-courses', async (req, res) => {
    try {
        const query = `
            SELECT 
                c.course_code,
                c.course_name,
                c.instructor_name,
                COUNT(f.feedback_id) AS total_feedback,
                SUM(CASE WHEN s.sentiment = 'Positive' THEN 1 ELSE 0 END) AS positive_count,
                ROUND((SUM(CASE WHEN s.sentiment = 'Positive' THEN 1 ELSE 0 END) * 100.0 / COUNT(f.feedback_id)), 2) AS positive_rate
            FROM Course c
            JOIN Feedback f ON c.course_id = f.course_id
            JOIN Sentiment s ON f.feedback_id = s.feedback_id
            GROUP BY c.course_id, c.course_code, c.course_name, c.instructor_name
            HAVING COUNT(f.feedback_id) >= 3
            ORDER BY positive_rate DESC
            LIMIT 5
        `;
        
        const [data] = await db.query(query);
        
        res.json({
            success: true,
            data: data,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching top courses',
            error: error.message
        });
    }
});

// GET dashboard statistics (RAW SQL)
router.get('/dashboard-stats', async (req, res) => {
    try {
        const statsQuery = `
            SELECT 
                (SELECT COUNT(*) FROM Student) AS total_students,
                (SELECT COUNT(*) FROM Course) AS total_courses,
                (SELECT COUNT(*) FROM Feedback) AS total_feedback,
                (SELECT COUNT(*) FROM Sentiment WHERE sentiment = 'Positive') AS positive_sentiment,
                (SELECT COUNT(*) FROM Sentiment WHERE sentiment = 'Negative') AS negative_sentiment,
                (SELECT COUNT(*) FROM Sentiment WHERE sentiment = 'Neutral') AS neutral_sentiment
        `;
        
        const [stats] = await db.query(statsQuery);
        
        res.json({
            success: true,
            data: stats[0],
            query: statsQuery
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard statistics',
            error: error.message
        });
    }
});

module.exports = router;
