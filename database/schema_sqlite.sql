-- ============================================
-- STUDENT FEEDBACK SENTIMENT ANALYZER
-- SQLite Database Schema
-- ============================================

-- Drop tables if they exist (in correct order due to foreign keys)
DROP TABLE IF EXISTS Sentiment;
DROP TABLE IF EXISTS Feedback;
DROP TABLE IF EXISTS Course;
DROP TABLE IF EXISTS Student;

-- ============================================
-- TABLE: Student
-- ============================================
CREATE TABLE Student (
    student_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    student_code TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE: Course
-- ============================================
CREATE TABLE Course (
    course_id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_code TEXT UNIQUE NOT NULL,
    course_name TEXT NOT NULL,
    instructor_name TEXT NOT NULL,
    semester TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLE: Feedback
-- ============================================
CREATE TABLE Feedback (
    feedback_id INTEGER PRIMARY KEY AUTOINCREMENT,
    feedback_code TEXT UNIQUE NOT NULL,
    student_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    comment TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES Student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES Course(course_id) ON DELETE CASCADE
);

-- ============================================
-- TABLE: Sentiment
-- ============================================
CREATE TABLE Sentiment (
    sentiment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    feedback_id INTEGER UNIQUE NOT NULL,
    sentiment TEXT CHECK(sentiment IN ('Positive', 'Negative', 'Neutral')) NOT NULL,
    confidence_score REAL CHECK(confidence_score >= 0 AND confidence_score <= 100),
    analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (feedback_id) REFERENCES Feedback(feedback_id) ON DELETE CASCADE
);

-- ============================================
-- INDEXES for Performance
-- ============================================
CREATE INDEX idx_feedback_student ON Feedback(student_id);
CREATE INDEX idx_feedback_course ON Feedback(course_id);
CREATE INDEX idx_sentiment_feedback ON Sentiment(feedback_id);
CREATE INDEX idx_student_code ON Student(student_code);
CREATE INDEX idx_course_code ON Course(course_code);

-- ============================================
-- VIEW: feedback_with_sentiment
-- Complete feedback view with student, course, and sentiment
-- ============================================
CREATE VIEW feedback_with_sentiment AS
SELECT 
    f.feedback_id,
    f.feedback_code,
    s.name AS student_name,
    s.student_code,
    c.course_code,
    c.course_name,
    f.comment,
    sent.sentiment,
    sent.confidence_score,
    f.timestamp
FROM Feedback f
INNER JOIN Student s ON f.student_id = s.student_id
INNER JOIN Course c ON f.course_id = c.course_id
LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
ORDER BY f.timestamp DESC;

-- ============================================
-- VIEW: sentiment_summary
-- Overall sentiment distribution
-- ============================================
CREATE VIEW sentiment_summary AS
SELECT 
    sentiment,
    COUNT(*) AS total_count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM Sentiment), 2) AS percentage
FROM Sentiment
GROUP BY sentiment
ORDER BY total_count DESC;

-- ============================================
-- VIEW: sentiment_by_course
-- Sentiment breakdown by course
-- ============================================
CREATE VIEW sentiment_by_course AS
SELECT 
    c.course_code,
    c.course_name,
    sent.sentiment,
    COUNT(*) AS count,
    ROUND(AVG(sent.confidence_score), 2) AS avg_confidence
FROM Sentiment sent
INNER JOIN Feedback f ON sent.feedback_id = f.feedback_id
INNER JOIN Course c ON f.course_id = c.course_id
GROUP BY c.course_id, c.course_code, c.course_name, sent.sentiment
ORDER BY c.course_code, sent.sentiment;

-- ============================================
-- VIEW: course_analytics
-- Comprehensive course statistics
-- ============================================
CREATE VIEW course_analytics AS
SELECT 
    c.course_id,
    c.course_code,
    c.course_name,
    c.instructor_name,
    COUNT(f.feedback_id) AS total_feedback,
    SUM(CASE WHEN sent.sentiment = 'Positive' THEN 1 ELSE 0 END) AS positive_count,
    SUM(CASE WHEN sent.sentiment = 'Negative' THEN 1 ELSE 0 END) AS negative_count,
    SUM(CASE WHEN sent.sentiment = 'Neutral' THEN 1 ELSE 0 END) AS neutral_count,
    ROUND(AVG(sent.confidence_score), 2) AS avg_confidence
FROM Course c
LEFT JOIN Feedback f ON c.course_id = f.course_id
LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
GROUP BY c.course_id, c.course_code, c.course_name, c.instructor_name
ORDER BY total_feedback DESC;

-- ============================================
-- SAMPLE DATA: Students
-- ============================================
INSERT INTO Student (name, email, student_code) VALUES
('Alice Johnson', 'alice.johnson@university.edu', 'STU001'),
('Bob Smith', 'bob.smith@university.edu', 'STU002'),
('Charlie Brown', 'charlie.brown@university.edu', 'STU003'),
('Diana Prince', 'diana.prince@university.edu', 'STU004'),
('Ethan Hunt', 'ethan.hunt@university.edu', 'STU005'),
('Fiona Green', 'fiona.green@university.edu', 'STU006'),
('George Miller', 'george.miller@university.edu', 'STU007'),
('Hannah Davis', 'hannah.davis@university.edu', 'STU008'),
('Ian Wright', 'ian.wright@university.edu', 'STU009'),
('Julia Roberts', 'julia.roberts@university.edu', 'STU010');

-- ============================================
-- SAMPLE DATA: Courses
-- ============================================
INSERT INTO Course (course_code, course_name, instructor_name, semester) VALUES
('CS101', 'Introduction to Computer Science', 'Dr. Sarah Thompson', 'Fall 2024'),
('DS201', 'Data Structures and Algorithms', 'Prof. Michael Chen', 'Fall 2024'),
('DB301', 'Database Management Systems', 'Dr. Emily Rodriguez', 'Fall 2024'),
('WEB202', 'Web Development', 'Prof. James Wilson', 'Fall 2024');

-- ============================================
-- SAMPLE DATA: Feedback
-- ============================================
INSERT INTO Feedback (feedback_code, student_id, course_id, comment) VALUES
('FB001', 1, 1, 'Excellent course! The instructor explained concepts very clearly and the pace was perfect.'),
('FB002', 2, 1, 'Good introduction to programming. The examples were helpful and engaging.'),
('FB003', 3, 1, 'Too fast for beginners. The lectures were confusing and not enough practice problems.'),
('FB004', 4, 1, 'Loved the hands-on approach. The assignments were challenging but interesting.'),
('FB005', 5, 1, 'The course was okay. Some topics were clear but others needed more explanation.'),
('FB006', 6, 2, 'Amazing course! Prof. Chen is wonderful and the material is well-organized.'),
('FB007', 7, 2, 'Very difficult and confusing. The pace is too fast and the assignments are overwhelming.'),
('FB008', 8, 2, 'Great learning experience. The concepts are clear and the examples are informative.'),
('FB009', 9, 2, 'Boring lectures but the content is good. Could use more engaging teaching methods.'),
('FB010', 10, 2, 'Best course I have taken. Everything was excellent and the instructor is awesome.'),
('FB011', 1, 3, 'Perfect introduction to databases. Clear explanations and helpful examples.'),
('FB012', 2, 3, 'The SQL labs were excellent and very practical.'),
('FB013', 3, 3, 'Disappointing course. The material lacks depth and the lectures are disorganized.'),
('FB014', 4, 4, 'Good course but could use more modern frameworks.'),
('FB015', 5, 4, 'Terrible pace. Too much content crammed into too little time.');

-- ============================================
-- SAMPLE DATA: Sentiment Analysis
-- Using SQL CASE statements for keyword-based analysis
-- ============================================
INSERT INTO Sentiment (feedback_id, sentiment, confidence_score)
SELECT 
    feedback_id,
    CASE 
        -- POSITIVE keywords
        WHEN LOWER(comment) LIKE '%excellent%' THEN 'Positive'
        WHEN LOWER(comment) LIKE '%amazing%' THEN 'Positive'
        WHEN LOWER(comment) LIKE '%wonderful%' THEN 'Positive'
        WHEN LOWER(comment) LIKE '%perfect%' THEN 'Positive'
        WHEN LOWER(comment) LIKE '%best%' THEN 'Positive'
        WHEN LOWER(comment) LIKE '%great%' THEN 'Positive'
        WHEN LOWER(comment) LIKE '%good%' THEN 'Positive'
        WHEN LOWER(comment) LIKE '%loved%' THEN 'Positive'
        WHEN LOWER(comment) LIKE '%helpful%' THEN 'Positive'
        WHEN LOWER(comment) LIKE '%clear%' THEN 'Positive'
        
        -- NEGATIVE keywords
        WHEN LOWER(comment) LIKE '%terrible%' THEN 'Negative'
        WHEN LOWER(comment) LIKE '%disappointing%' THEN 'Negative'
        WHEN LOWER(comment) LIKE '%confusing%' THEN 'Negative'
        WHEN LOWER(comment) LIKE '%boring%' THEN 'Negative'
        WHEN LOWER(comment) LIKE '%difficult%' THEN 'Negative'
        WHEN LOWER(comment) LIKE '%too fast%' THEN 'Negative'
        WHEN LOWER(comment) LIKE '%overwhelming%' THEN 'Negative'
        WHEN LOWER(comment) LIKE '%lacks%' THEN 'Negative'
        
        -- DEFAULT to Positive if no strong negative indicators
        ELSE 'Positive'
    END AS sentiment,
    CASE 
        -- High confidence for strong keywords
        WHEN LOWER(comment) LIKE '%excellent%' OR LOWER(comment) LIKE '%terrible%' 
             OR LOWER(comment) LIKE '%amazing%' OR LOWER(comment) LIKE '%disappointing%' THEN 80.0
        WHEN LOWER(comment) LIKE '%wonderful%' OR LOWER(comment) LIKE '%best%' 
             OR LOWER(comment) LIKE '%great%' OR LOWER(comment) LIKE '%confusing%' THEN 80.0
        WHEN LOWER(comment) LIKE '%good%' OR LOWER(comment) LIKE '%loved%' 
             OR LOWER(comment) LIKE '%boring%' THEN 70.0
        ELSE 60.0
    END AS confidence_score
FROM Feedback;
