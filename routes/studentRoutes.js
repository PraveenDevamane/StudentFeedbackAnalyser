const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET all students (RAW SQL)
router.get('/', async (req, res) => {
    try {
        const query = 'SELECT * FROM Student ORDER BY created_at DESC';
        const [students] = await db.query(query);
        
        res.json({
            success: true,
            data: students,
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching students',
            error: error.message
        });
    }
});

// GET student by ID (RAW SQL)
router.get('/:id', async (req, res) => {
    try {
        const query = 'SELECT * FROM Student WHERE student_id = ?';
        const [students] = await db.query(query, [req.params.id]);
        
        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }
        
        res.json({
            success: true,
            data: students[0],
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching student',
            error: error.message
        });
    }
});

// CREATE new student (RAW SQL INSERT)
router.post('/', async (req, res) => {
    try {
        const { name, email, student_code } = req.body;
        
        const query = 'INSERT INTO Student (name, email, student_code) VALUES (?, ?, ?)';
        const [result] = await db.query(query, [name, email, student_code]);
        
        res.status(201).json({
            success: true,
            message: 'Student created successfully',
            data: {
                student_id: result.insertId,
                name,
                email,
                student_code
            },
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating student',
            error: error.message
        });
    }
});

// UPDATE student (RAW SQL UPDATE)
router.put('/:id', async (req, res) => {
    try {
        const { name, email, student_code } = req.body;
        
        const query = 'UPDATE Student SET name = ?, email = ?, student_code = ? WHERE student_id = ?';
        const [result] = await db.query(query, [name, email, student_code, req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Student updated successfully',
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating student',
            error: error.message
        });
    }
});

// DELETE student (RAW SQL DELETE)
router.delete('/:id', async (req, res) => {
    try {
        const query = 'DELETE FROM Student WHERE student_id = ?';
        const [result] = await db.query(query, [req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Student deleted successfully',
            query: query
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting student',
            error: error.message
        });
    }
});

module.exports = router;
