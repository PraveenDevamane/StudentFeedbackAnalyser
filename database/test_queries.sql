-- ===================================
-- SQL VERIFICATION & TESTING SCRIPT
-- ===================================
-- Run this script to verify your database setup
-- and test SQL features

USE feedback_sentiment_db;

-- ===================================
-- VERIFICATION 1: Check Tables
-- ===================================
SHOW TABLES;
-- Expected: Course, Feedback, Sentiment, Student

-- ===================================
-- VERIFICATION 2: Check Row Counts
-- ===================================
SELECT 'Student' AS table_name, COUNT(*) AS row_count FROM Student
UNION ALL
SELECT 'Course', COUNT(*) FROM Course
UNION ALL
SELECT 'Feedback', COUNT(*) FROM Feedback
UNION ALL
SELECT 'Sentiment', COUNT(*) FROM Sentiment;
-- Expected: 10, 4, 15, 15

-- ===================================
-- VERIFICATION 3: Check Functions
-- ===================================
SHOW FUNCTION STATUS WHERE Db = 'feedback_sentiment_db';
-- Expected: analyze_sentiment, calculate_confidence

-- ===================================
-- VERIFICATION 4: Check Triggers
-- ===================================
SHOW TRIGGERS;
-- Expected: after_feedback_insert, after_feedback_update

-- ===================================
-- VERIFICATION 5: Check Views
-- ===================================
SHOW FULL TABLES WHERE Table_type = 'VIEW';
-- Expected: sentiment_by_course, sentiment_summary, feedback_with_sentiment, course_analytics

-- ===================================
-- TEST 1: Test Sentiment Analysis Function
-- ===================================
SELECT 
    'Positive Test' AS test_case,
    analyze_sentiment('This course is excellent and very helpful!') AS result;
-- Expected: Positive

SELECT 
    'Negative Test' AS test_case,
    analyze_sentiment('This course is boring and confusing.') AS result;
-- Expected: Negative

SELECT 
    'Neutral Test' AS test_case,
    analyze_sentiment('This is a course about databases.') AS result;
-- Expected: Neutral

-- ===================================
-- TEST 2: Test Confidence Calculation
-- ===================================
SELECT 
    'High Confidence' AS test_case,
    calculate_confidence('Excellent course! Great instructor! Very helpful and amazing!') AS confidence;

SELECT 
    'Low Confidence' AS test_case,
    calculate_confidence('This is a course.') AS confidence;

-- ===================================
-- TEST 3: Test Foreign Key Relationships
-- ===================================
-- View feedback with student and course details (JOIN test)
SELECT 
    f.feedback_id,
    s.name AS student,
    c.course_code,
    f.comment,
    sent.label AS sentiment
FROM Feedback f
JOIN Student s ON f.student_id = s.student_id
JOIN Course c ON f.course_id = c.course_id
LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
LIMIT 5;

-- ===================================
-- TEST 4: Test INSERT Trigger
-- ===================================
-- This will trigger automatic sentiment analysis
INSERT INTO Feedback (feedback_code, student_id, course_id, comment)
VALUES ('TEST001', 1, 1, 'This is a test feedback that is excellent and wonderful!');

-- Check if sentiment was auto-created
SELECT 
    f.feedback_code,
    f.comment,
    s.label AS sentiment,
    s.confidence_score
FROM Feedback f
LEFT JOIN Sentiment s ON f.feedback_id = s.feedback_id
WHERE f.feedback_code = 'TEST001';
-- Expected: Should show sentiment as 'Positive'

-- ===================================
-- TEST 5: Test UPDATE Trigger
-- ===================================
-- Update the comment
UPDATE Feedback
SET comment = 'Updated comment: This course is terrible and boring.'
WHERE feedback_code = 'TEST001';

-- Check if sentiment was auto-updated
SELECT 
    f.feedback_code,
    f.comment,
    s.label AS sentiment,
    s.confidence_score
FROM Feedback f
LEFT JOIN Sentiment s ON f.feedback_id = s.feedback_id
WHERE f.feedback_code = 'TEST001';
-- Expected: Sentiment should now be 'Negative'

-- ===================================
-- TEST 6: Test DELETE CASCADE
-- ===================================
-- Delete feedback (should also delete sentiment)
DELETE FROM Feedback WHERE feedback_code = 'TEST001';

-- Verify both are deleted
SELECT COUNT(*) AS feedback_count FROM Feedback WHERE feedback_code = 'TEST001';
-- Expected: 0

-- ===================================
-- TEST 7: Test Views
-- ===================================

-- Test sentiment summary view
SELECT * FROM sentiment_summary;
-- Expected: Shows Positive, Negative, Neutral counts with percentages

-- Test sentiment by course view
SELECT * FROM sentiment_by_course ORDER BY course_code;
-- Expected: Shows sentiment breakdown per course

-- Test course analytics view
SELECT * FROM course_analytics;
-- Expected: Shows aggregated course metrics

-- ===================================
-- TEST 8: Test Complex Aggregate Queries
-- ===================================

-- Top positive courses
SELECT 
    c.course_code,
    c.course_name,
    COUNT(f.feedback_id) AS total_feedback,
    SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) AS positive_count,
    ROUND((SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) * 100.0 / COUNT(f.feedback_id)), 2) AS positive_rate
FROM Course c
JOIN Feedback f ON c.course_id = f.course_id
JOIN Sentiment s ON f.feedback_id = s.feedback_id
GROUP BY c.course_id, c.course_code, c.course_name
ORDER BY positive_rate DESC;

-- Sentiment distribution
SELECT 
    label,
    COUNT(*) AS count,
    ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM Sentiment)), 2) AS percentage
FROM Sentiment
GROUP BY label
ORDER BY count DESC;

-- ===================================
-- TEST 9: Test Date Functions
-- ===================================
SELECT 
    DATE(timestamp) AS date,
    COUNT(*) AS feedback_count
FROM Feedback
GROUP BY DATE(timestamp)
ORDER BY date DESC;

-- ===================================
-- TEST 10: Test Subqueries
-- ===================================
-- Find students with most feedback
SELECT 
    s.name,
    s.student_code,
    (SELECT COUNT(*) FROM Feedback WHERE student_id = s.student_id) AS feedback_count
FROM Student s
ORDER BY feedback_count DESC
LIMIT 5;

-- ===================================
-- CLEANUP (Optional)
-- ===================================
-- If you want to reset to original sample data, uncomment and run:
-- SOURCE database/schema.sql;

-- ===================================
-- VERIFICATION SUMMARY
-- ===================================
SELECT 
    '✅ ALL TESTS COMPLETED' AS status,
    CURRENT_TIMESTAMP AS timestamp;

-- Display summary
SELECT 
    'Total Students' AS metric, COUNT(*) AS value FROM Student
UNION ALL
SELECT 'Total Courses', COUNT(*) FROM Course
UNION ALL
SELECT 'Total Feedback', COUNT(*) FROM Feedback
UNION ALL
SELECT 'Total Sentiments', COUNT(*) FROM Sentiment
UNION ALL
SELECT 'Positive Sentiments', COUNT(*) FROM Sentiment WHERE label = 'Positive'
UNION ALL
SELECT 'Negative Sentiments', COUNT(*) FROM Sentiment WHERE label = 'Negative'
UNION ALL
SELECT 'Neutral Sentiments', COUNT(*) FROM Sentiment WHERE label = 'Neutral';
