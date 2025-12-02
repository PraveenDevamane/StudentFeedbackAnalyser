const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET all courses (RAW SQL)
router.get('/', async (req, res) => {
    try {
        const query = 'SELECT * FROM Course ORDER BY semester DESC, course_code';
        const [courses] = await db.query(query);
        
        res.json({
            success: true,
            data: courses,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching courses',
            error: error.message
        });
    }
});

// GET course by ID (RAW SQL)
router.get('/:id', async (req, res) => {
    try {
        const query = 'SELECT * FROM Course WHERE course_id = ?';
        const [courses] = await db.query(query, [req.params.id]);
        
        if (courses.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }
        
        res.json({
            success: true,
            data: courses[0],
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching course',
            error: error.message
        });
    }
});

// CREATE new course (RAW SQL INSERT)
router.post('/', async (req, res) => {
    try {
        const { course_code, course_name, instructor_name, semester } = req.body;
        
        const query = 'INSERT INTO Course (course_code, course_name, instructor_name, semester) VALUES (?, ?, ?, ?)';
        const [result] = await db.query(query, [course_code, course_name, instructor_name, semester]);
        
        res.status(201).json({
            success: true,
            message: 'Course created successfully',
            data: {
                course_id: result.insertId,
                course_code,
                course_name,
                instructor_name,
                semester
            },
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating course',
            error: error.message
        });
    }
});

// UPDATE course (RAW SQL UPDATE)
router.put('/:id', async (req, res) => {
    try {
        const { course_code, course_name, instructor_name, semester } = req.body;
        
        const query = 'UPDATE Course SET course_code = ?, course_name = ?, instructor_name = ?, semester = ? WHERE course_id = ?';
        const [result] = await db.query(query, [course_code, course_name, instructor_name, semester, req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Course updated successfully',
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating course',
            error: error.message
        });
    }
});

// DELETE course (RAW SQL DELETE)
router.delete('/:id', async (req, res) => {
    try {
        const query = 'DELETE FROM Course WHERE course_id = ?';
        const [result] = await db.query(query, [req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Course deleted successfully',
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting course',
            error: error.message
        });
    }
});

module.exports = router;
