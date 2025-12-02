-- ===================================
-- DATABASE CREATION
-- ===================================
DROP DATABASE IF EXISTS feedback_sentiment_db;
CREATE DATABASE feedback_sentiment_db;
USE feedback_sentiment_db;

-- ===================================
-- TABLE CREATION
-- ===================================

-- 1. Student Table
CREATE TABLE Student (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    student_code VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Course Table
CREATE TABLE Course (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    instructor_name VARCHAR(100) NOT NULL,
    semester VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Feedback Table
CREATE TABLE Feedback (
    feedback_id INT AUTO_INCREMENT PRIMARY KEY,
    feedback_code VARCHAR(50) UNIQUE NOT NULL,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    comment TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES Student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES Course(course_id) ON DELETE CASCADE
);

-- 4. Sentiment Table
CREATE TABLE Sentiment (
    sentiment_id INT AUTO_INCREMENT PRIMARY KEY,
    feedback_id INT UNIQUE NOT NULL,
    label ENUM('Positive', 'Negative', 'Neutral') NOT NULL,
    confidence_score DECIMAL(5,2) DEFAULT 0.00,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (feedback_id) REFERENCES Feedback(feedback_id) ON DELETE CASCADE
);

-- ===================================
-- STORED FUNCTION FOR SENTIMENT ANALYSIS
-- ===================================

DELIMITER //

CREATE FUNCTION analyze_sentiment(comment_text TEXT)
RETURNS VARCHAR(20)
DETERMINISTIC
BEGIN
    DECLARE sentiment VARCHAR(20);
    DECLARE positive_count INT DEFAULT 0;
    DECLARE negative_count INT DEFAULT 0;
    DECLARE comment_lower TEXT;
    
    -- Convert to lowercase for case-insensitive matching
    SET comment_lower = LOWER(comment_text);
    
    -- Count positive keywords
    SET positive_count = (
        (CASE WHEN comment_lower LIKE '%excellent%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%good%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%great%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%clear%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%helpful%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%loved%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%amazing%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%perfect%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%best%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%awesome%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%wonderful%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%engaging%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%informative%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%interesting%' THEN 1 ELSE 0 END)
    );
    
    -- Count negative keywords
    SET negative_count = (
        (CASE WHEN comment_lower LIKE '%boring%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%confusing%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%too fast%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%not enough%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%difficult%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%bad%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%poor%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%worst%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%terrible%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%unclear%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%disorganized%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%lack%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%disappointing%' THEN 1 ELSE 0 END)
    );
    
    -- Determine sentiment based on keyword counts
    IF positive_count > negative_count THEN
        SET sentiment = 'Positive';
    ELSEIF negative_count > positive_count THEN
        SET sentiment = 'Negative';
    ELSE
        SET sentiment = 'Neutral';
    END IF;
    
    RETURN sentiment;
END//

DELIMITER ;

-- ===================================
-- STORED FUNCTION FOR CONFIDENCE SCORE
-- ===================================

DELIMITER //

CREATE FUNCTION calculate_confidence(comment_text TEXT)
RETURNS DECIMAL(5,2)
DETERMINISTIC
BEGIN
    DECLARE confidence DECIMAL(5,2);
    DECLARE positive_count INT DEFAULT 0;
    DECLARE negative_count INT DEFAULT 0;
    DECLARE total_keywords INT;
    DECLARE comment_lower TEXT;
    
    SET comment_lower = LOWER(comment_text);
    
    -- Count positive keywords
    SET positive_count = (
        (CASE WHEN comment_lower LIKE '%excellent%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%good%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%great%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%clear%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%helpful%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%loved%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%amazing%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%perfect%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%best%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%awesome%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%wonderful%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%engaging%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%informative%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%interesting%' THEN 1 ELSE 0 END)
    );
    
    -- Count negative keywords
    SET negative_count = (
        (CASE WHEN comment_lower LIKE '%boring%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%confusing%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%too fast%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%not enough%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%difficult%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%bad%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%poor%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%worst%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%terrible%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%unclear%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%disorganized%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%lack%' THEN 1 ELSE 0 END) +
        (CASE WHEN comment_lower LIKE '%disappointing%' THEN 1 ELSE 0 END)
    );
    
    SET total_keywords = positive_count + negative_count;
    
    -- Calculate confidence based on keyword density
    IF total_keywords = 0 THEN
        SET confidence = 50.00;  -- Neutral confidence
    ELSE
        SET confidence = LEAST(50.00 + (total_keywords * 10), 99.00);
    END IF;
    
    RETURN confidence;
END//

DELIMITER ;

-- ===================================
-- TRIGGER: AUTO-GENERATE SENTIMENT AFTER FEEDBACK INSERT
-- ===================================

DELIMITER //

CREATE TRIGGER after_feedback_insert
AFTER INSERT ON Feedback
FOR EACH ROW
BEGIN
    DECLARE sentiment_label VARCHAR(20);
    DECLARE confidence DECIMAL(5,2);
    
    -- Analyze sentiment using stored function
    SET sentiment_label = analyze_sentiment(NEW.comment);
    SET confidence = calculate_confidence(NEW.comment);
    
    -- Insert sentiment record
    INSERT INTO Sentiment (feedback_id, label, confidence_score, timestamp)
    VALUES (NEW.feedback_id, sentiment_label, confidence, CURRENT_TIMESTAMP);
END//

DELIMITER ;

-- ===================================
-- TRIGGER: UPDATE SENTIMENT WHEN FEEDBACK COMMENT IS UPDATED
-- ===================================

DELIMITER //

CREATE TRIGGER after_feedback_update
AFTER UPDATE ON Feedback
FOR EACH ROW
BEGIN
    DECLARE sentiment_label VARCHAR(20);
    DECLARE confidence DECIMAL(5,2);
    
    -- Only update if comment changed
    IF OLD.comment != NEW.comment THEN
        SET sentiment_label = analyze_sentiment(NEW.comment);
        SET confidence = calculate_confidence(NEW.comment);
        
        -- Update existing sentiment record
        UPDATE Sentiment
        SET label = sentiment_label,
            confidence_score = confidence,
            timestamp = CURRENT_TIMESTAMP
        WHERE feedback_id = NEW.feedback_id;
    END IF;
END//

DELIMITER ;

-- ===================================
-- SAMPLE DATA INSERTION
-- ===================================

-- Insert Students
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

-- Insert Courses
INSERT INTO Course (course_code, course_name, instructor_name, semester) VALUES
('CS101', 'Introduction to Computer Science', 'Dr. Sarah Thompson', 'Fall 2024'),
('DS201', 'Data Structures and Algorithms', 'Prof. Michael Chen', 'Fall 2024'),
('DB301', 'Database Management Systems', 'Dr. Emily Rodriguez', 'Fall 2024'),
('WEB202', 'Web Development', 'Prof. James Wilson', 'Fall 2024');

-- Insert Feedback for CS101 (Mix of sentiments)
INSERT INTO Feedback (feedback_code, student_id, course_id, comment) VALUES
('FB001', 1, 1, 'Excellent course! The instructor explained concepts very clearly and the pace was perfect.'),
('FB002', 2, 1, 'Good introduction to programming. The examples were helpful and engaging.'),
('FB003', 3, 1, 'Too fast for beginners. The lectures were confusing and not enough practice problems.'),
('FB004', 4, 1, 'Loved the hands-on approach. The assignments were challenging but interesting.'),
('FB005', 5, 1, 'The course was okay. Some topics were clear but others needed more explanation.');

-- Insert Feedback for DS201 (Mix of sentiments)
INSERT INTO Feedback (feedback_code, student_id, course_id, comment) VALUES
('FB006', 6, 2, 'Amazing course! Prof. Chen is wonderful and the material is well-organized.'),
('FB007', 7, 2, 'Very difficult and confusing. The pace is too fast and the assignments are overwhelming.'),
('FB008', 8, 2, 'Great learning experience. The concepts are clear and the examples are informative.'),
('FB009', 9, 2, 'Boring lectures but the content is good. Could use more engaging teaching methods.'),
('FB010', 10, 2, 'Best course I have taken. Everything was excellent and the instructor is awesome.');

-- Insert Feedback for DB301
INSERT INTO Feedback (feedback_code, student_id, course_id, comment) VALUES
('FB011', 1, 3, 'Perfect introduction to databases. Clear explanations and helpful examples.'),
('FB012', 2, 3, 'The SQL labs were excellent and very practical.'),
('FB013', 3, 3, 'Disappointing course. The material lacks depth and the lectures are disorganized.');

-- Insert Feedback for WEB202
INSERT INTO Feedback (feedback_code, student_id, course_id, comment) VALUES
('FB014', 4, 4, 'Good course but could use more modern frameworks.'),
('FB015', 5, 4, 'Terrible pace. Too much content crammed into too little time.');

-- ===================================
-- ANALYTICS VIEWS (SQL-BASED)
-- ===================================

-- View: Sentiment Distribution Per Course
CREATE VIEW sentiment_by_course AS
SELECT 
    c.course_code,
    c.course_name,
    s.label AS sentiment,
    COUNT(*) AS count
FROM Sentiment s
JOIN Feedback f ON s.feedback_id = f.feedback_id
JOIN Course c ON f.course_id = c.course_id
GROUP BY c.course_code, c.course_name, s.label
ORDER BY c.course_code, s.label;

-- View: Overall Sentiment Summary
CREATE VIEW sentiment_summary AS
SELECT 
    label AS sentiment,
    COUNT(*) AS total_count,
    ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM Sentiment)), 2) AS percentage
FROM Sentiment
GROUP BY label
ORDER BY total_count DESC;

-- View: Feedback with Sentiment Details
CREATE VIEW feedback_with_sentiment AS
SELECT 
    f.feedback_id,
    f.feedback_code,
    s.name AS student_name,
    s.student_code,
    c.course_code,
    c.course_name,
    f.comment,
    sent.label AS sentiment,
    sent.confidence_score,
    f.timestamp
FROM Feedback f
JOIN Student s ON f.student_id = s.student_id
JOIN Course c ON f.course_id = c.course_id
JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
ORDER BY f.timestamp DESC;

-- View: Course Analytics
CREATE VIEW course_analytics AS
SELECT 
    c.course_id,
    c.course_code,
    c.course_name,
    c.instructor_name,
    COUNT(f.feedback_id) AS total_feedback,
    SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) AS positive_count,
    SUM(CASE WHEN s.label = 'Negative' THEN 1 ELSE 0 END) AS negative_count,
    SUM(CASE WHEN s.label = 'Neutral' THEN 1 ELSE 0 END) AS neutral_count,
    ROUND(AVG(s.confidence_score), 2) AS avg_confidence
FROM Course c
LEFT JOIN Feedback f ON c.course_id = f.course_id
LEFT JOIN Sentiment s ON f.feedback_id = s.feedback_id
GROUP BY c.course_id, c.course_code, c.course_name, c.instructor_name
ORDER BY total_feedback DESC;

-- ===================================
-- STORED PROCEDURES FOR COMMON OPERATIONS
-- ===================================

-- Procedure: Get All Feedback with Details
DELIMITER //

CREATE PROCEDURE get_all_feedback()
BEGIN
    SELECT * FROM feedback_with_sentiment;
END//

DELIMITER ;

-- Procedure: Get Feedback by Course
DELIMITER //

CREATE PROCEDURE get_feedback_by_course(IN course_code_param VARCHAR(20))
BEGIN
    SELECT * FROM feedback_with_sentiment
    WHERE course_code = course_code_param;
END//

DELIMITER ;

-- Procedure: Get Sentiment Analytics
DELIMITER //

CREATE PROCEDURE get_sentiment_analytics()
BEGIN
    SELECT * FROM sentiment_summary;
END//

DELIMITER ;

-- Procedure: Get Course Analytics
DELIMITER //

CREATE PROCEDURE get_course_analytics()
BEGIN
    SELECT * FROM course_analytics;
END//

DELIMITER ;

-- ===================================
-- VERIFICATION QUERIES
-- ===================================

-- Display all tables
SHOW TABLES;

-- Display all students
SELECT * FROM Student;

-- Display all courses
SELECT * FROM Course;

-- Display all feedback with sentiment
SELECT * FROM feedback_with_sentiment;

-- Display sentiment distribution
SELECT * FROM sentiment_summary;

-- Display course analytics
SELECT * FROM course_analytics;
