# 📚 SQL Queries Reference Guide

**Complete list of all SQL queries used in the Student Feedback Sentiment Analyzer project**

---

## Table of Contents
1. [DDL - Data Definition Language](#ddl---data-definition-language)
2. [DML - Data Manipulation Language](#dml---data-manipulation-language)
3. [Queries - SELECT Statements](#queries---select-statements)
4. [Stored Functions](#stored-functions)
5. [Triggers](#triggers)
6. [Views](#views)
7. [Analytics Queries](#analytics-queries)

---

## DDL - Data Definition Language

### Create Database
```sql
DROP DATABASE IF EXISTS feedback_sentiment_db;
CREATE DATABASE feedback_sentiment_db;
USE feedback_sentiment_db;
```

### Create Tables

#### Student Table
```sql
CREATE TABLE Student (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    student_code VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Course Table
```sql
CREATE TABLE Course (
    course_id INT AUTO_INCREMENT PRIMARY KEY,
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(100) NOT NULL,
    instructor_name VARCHAR(100) NOT NULL,
    semester VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Feedback Table
```sql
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
```

#### Sentiment Table
```sql
CREATE TABLE Sentiment (
    sentiment_id INT AUTO_INCREMENT PRIMARY KEY,
    feedback_id INT UNIQUE NOT NULL,
    label ENUM('Positive', 'Negative', 'Neutral') NOT NULL,
    confidence_score DECIMAL(5,2) DEFAULT 0.00,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (feedback_id) REFERENCES Feedback(feedback_id) ON DELETE CASCADE
);
```

---

## DML - Data Manipulation Language

### INSERT Queries

#### Insert Student
```sql
INSERT INTO Student (name, email, student_code)
VALUES ('Alice Johnson', 'alice.johnson@university.edu', 'STU001');
```

#### Insert Course
```sql
INSERT INTO Course (course_code, course_name, instructor_name, semester)
VALUES ('CS101', 'Introduction to Computer Science', 'Dr. Sarah Thompson', 'Fall 2024');
```

#### Insert Feedback (triggers sentiment analysis)
```sql
INSERT INTO Feedback (feedback_code, student_id, course_id, comment)
VALUES ('FB001', 1, 1, 'Excellent course! The instructor explained concepts very clearly.');
```

### UPDATE Queries

#### Update Student
```sql
UPDATE Student
SET name = 'Alice M. Johnson', email = 'alice.m.johnson@university.edu'
WHERE student_id = 1;
```

#### Update Course
```sql
UPDATE Course
SET instructor_name = 'Dr. Sarah M. Thompson'
WHERE course_id = 1;
```

#### Update Feedback (triggers sentiment re-analysis)
```sql
UPDATE Feedback
SET comment = 'Updated comment: This course is amazing and very helpful!'
WHERE feedback_id = 5;
```

#### Update Sentiment (manual)
```sql
UPDATE Sentiment
SET label = 'Positive', confidence_score = 85.00
WHERE sentiment_id = 1;
```

### DELETE Queries

#### Delete Student (cascades to feedback and sentiment)
```sql
DELETE FROM Student WHERE student_id = 10;
```

#### Delete Course (cascades to feedback and sentiment)
```sql
DELETE FROM Course WHERE course_id = 4;
```

#### Delete Feedback (cascades to sentiment)
```sql
DELETE FROM Feedback WHERE feedback_id = 15;
```

---

## Queries - SELECT Statements

### Basic SELECT

#### Get all students
```sql
SELECT * FROM Student ORDER BY created_at DESC;
```

#### Get all courses
```sql
SELECT * FROM Course ORDER BY semester DESC, course_code;
```

#### Get all feedback
```sql
SELECT * FROM Feedback ORDER BY timestamp DESC;
```

#### Get all sentiments
```sql
SELECT * FROM Sentiment ORDER BY timestamp DESC;
```

### SELECT with WHERE

#### Get student by ID
```sql
SELECT * FROM Student WHERE student_id = 1;
```

#### Get course by code
```sql
SELECT * FROM Course WHERE course_code = 'CS101';
```

#### Get feedback by ID
```sql
SELECT * FROM Feedback WHERE feedback_id = 5;
```

#### Get positive sentiments only
```sql
SELECT * FROM Sentiment WHERE label = 'Positive';
```

### SELECT with JOIN

#### Feedback with Student and Course (3-way JOIN)
```sql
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
    sent.label AS sentiment,
    sent.confidence_score
FROM Feedback f
JOIN Student s ON f.student_id = s.student_id
JOIN Course c ON f.course_id = c.course_id
LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
ORDER BY f.timestamp DESC;
```

#### Feedback by Course
```sql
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
WHERE f.course_id = 1
ORDER BY f.timestamp DESC;
```

---

## Stored Functions

### Sentiment Analysis Function
```sql
DELIMITER //

CREATE FUNCTION analyze_sentiment(comment_text TEXT)
RETURNS VARCHAR(20)
DETERMINISTIC
BEGIN
    DECLARE sentiment VARCHAR(20);
    DECLARE positive_count INT DEFAULT 0;
    DECLARE negative_count INT DEFAULT 0;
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
    
    -- Determine sentiment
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
```

### Confidence Calculation Function
```sql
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
    
    -- Count keywords (same as above)
    SET positive_count = (...);
    SET negative_count = (...);
    SET total_keywords = positive_count + negative_count;
    
    IF total_keywords = 0 THEN
        SET confidence = 50.00;
    ELSE
        SET confidence = LEAST(50.00 + (total_keywords * 10), 99.00);
    END IF;
    
    RETURN confidence;
END//

DELIMITER ;
```

### Test Stored Functions
```sql
-- Test positive sentiment
SELECT analyze_sentiment('This course is excellent and very helpful!') AS sentiment;
-- Result: Positive

-- Test negative sentiment
SELECT analyze_sentiment('This course is boring and confusing.') AS sentiment;
-- Result: Negative

-- Test neutral sentiment
SELECT analyze_sentiment('This is a database course.') AS sentiment;
-- Result: Neutral

-- Test confidence
SELECT calculate_confidence('Excellent course! Great instructor!') AS confidence;
```

---

## Triggers

### Trigger: Auto-create Sentiment on Feedback Insert
```sql
DELIMITER //

CREATE TRIGGER after_feedback_insert
AFTER INSERT ON Feedback
FOR EACH ROW
BEGIN
    DECLARE sentiment_label VARCHAR(20);
    DECLARE confidence DECIMAL(5,2);
    
    SET sentiment_label = analyze_sentiment(NEW.comment);
    SET confidence = calculate_confidence(NEW.comment);
    
    INSERT INTO Sentiment (feedback_id, label, confidence_score, timestamp)
    VALUES (NEW.feedback_id, sentiment_label, confidence, CURRENT_TIMESTAMP);
END//

DELIMITER ;
```

### Trigger: Auto-update Sentiment on Feedback Update
```sql
DELIMITER //

CREATE TRIGGER after_feedback_update
AFTER UPDATE ON Feedback
FOR EACH ROW
BEGIN
    DECLARE sentiment_label VARCHAR(20);
    DECLARE confidence DECIMAL(5,2);
    
    IF OLD.comment != NEW.comment THEN
        SET sentiment_label = analyze_sentiment(NEW.comment);
        SET confidence = calculate_confidence(NEW.comment);
        
        UPDATE Sentiment
        SET label = sentiment_label,
            confidence_score = confidence,
            timestamp = CURRENT_TIMESTAMP
        WHERE feedback_id = NEW.feedback_id;
    END IF;
END//

DELIMITER ;
```

---

## Views

### View: Sentiment by Course
```sql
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
```

### View: Sentiment Summary
```sql
CREATE VIEW sentiment_summary AS
SELECT 
    label AS sentiment,
    COUNT(*) AS total_count,
    ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM Sentiment)), 2) AS percentage
FROM Sentiment
GROUP BY label
ORDER BY total_count DESC;
```

### View: Feedback with Sentiment Details
```sql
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
```

### View: Course Analytics
```sql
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
```

---

## Analytics Queries

### Overall Sentiment Summary
```sql
SELECT 
    label AS sentiment,
    COUNT(*) AS total_count,
    ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM Sentiment)), 2) AS percentage
FROM Sentiment
GROUP BY label
ORDER BY total_count DESC;
```

### Sentiment Distribution by Course
```sql
SELECT 
    c.course_id,
    c.course_code,
    c.course_name,
    c.instructor_name,
    s.label AS sentiment,
    COUNT(*) AS count
FROM Sentiment s
JOIN Feedback f ON s.feedback_id = f.feedback_id
JOIN Course c ON f.course_id = c.course_id
GROUP BY c.course_id, c.course_code, c.course_name, c.instructor_name, s.label
ORDER BY c.course_code, s.label;
```

### Course Performance Analytics
```sql
SELECT 
    c.course_id,
    c.course_code,
    c.course_name,
    c.instructor_name,
    c.semester,
    COUNT(f.feedback_id) AS total_feedback,
    SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) AS positive_count,
    SUM(CASE WHEN s.label = 'Negative' THEN 1 ELSE 0 END) AS negative_count,
    SUM(CASE WHEN s.label = 'Neutral' THEN 1 ELSE 0 END) AS neutral_count,
    ROUND(AVG(s.confidence_score), 2) AS avg_confidence,
    ROUND((SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) * 100.0 / COUNT(f.feedback_id)), 2) AS positive_percentage,
    ROUND((SUM(CASE WHEN s.label = 'Negative' THEN 1 ELSE 0 END) * 100.0 / COUNT(f.feedback_id)), 2) AS negative_percentage
FROM Course c
LEFT JOIN Feedback f ON c.course_id = f.course_id
LEFT JOIN Sentiment s ON f.feedback_id = s.feedback_id
GROUP BY c.course_id, c.course_code, c.course_name, c.instructor_name, c.semester
ORDER BY total_feedback DESC;
```

### Feedback Trend Over Time
```sql
SELECT 
    DATE(f.timestamp) AS date,
    COUNT(*) AS total_feedback,
    SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) AS positive,
    SUM(CASE WHEN s.label = 'Negative' THEN 1 ELSE 0 END) AS negative,
    SUM(CASE WHEN s.label = 'Neutral' THEN 1 ELSE 0 END) AS neutral
FROM Feedback f
LEFT JOIN Sentiment s ON f.feedback_id = s.feedback_id
GROUP BY DATE(f.timestamp)
ORDER BY date DESC
LIMIT 30;
```

### Top Rated Courses
```sql
SELECT 
    c.course_code,
    c.course_name,
    c.instructor_name,
    COUNT(f.feedback_id) AS total_feedback,
    SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) AS positive_count,
    ROUND((SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) * 100.0 / COUNT(f.feedback_id)), 2) AS positive_rate
FROM Course c
JOIN Feedback f ON c.course_id = f.course_id
JOIN Sentiment s ON f.feedback_id = s.feedback_id
GROUP BY c.course_id, c.course_code, c.course_name, c.instructor_name
HAVING COUNT(f.feedback_id) >= 3
ORDER BY positive_rate DESC
LIMIT 5;
```

### Dashboard Statistics
```sql
SELECT 
    (SELECT COUNT(*) FROM Student) AS total_students,
    (SELECT COUNT(*) FROM Course) AS total_courses,
    (SELECT COUNT(*) FROM Feedback) AS total_feedback,
    (SELECT COUNT(*) FROM Sentiment WHERE label = 'Positive') AS positive_sentiment,
    (SELECT COUNT(*) FROM Sentiment WHERE label = 'Negative') AS negative_sentiment,
    (SELECT COUNT(*) FROM Sentiment WHERE label = 'Neutral') AS neutral_sentiment;
```

### Students with Most Feedback (Subquery)
```sql
SELECT 
    s.name,
    s.student_code,
    (SELECT COUNT(*) FROM Feedback WHERE student_id = s.student_id) AS feedback_count
FROM Student s
ORDER BY feedback_count DESC
LIMIT 5;
```

### Average Confidence by Sentiment
```sql
SELECT 
    label,
    COUNT(*) AS count,
    ROUND(AVG(confidence_score), 2) AS avg_confidence,
    ROUND(MIN(confidence_score), 2) AS min_confidence,
    ROUND(MAX(confidence_score), 2) AS max_confidence
FROM Sentiment
GROUP BY label;
```

---

## Utility Queries

### Show All Tables
```sql
SHOW TABLES;
```

### Show Table Structure
```sql
DESCRIBE Student;
DESCRIBE Course;
DESCRIBE Feedback;
DESCRIBE Sentiment;
```

### Show Functions
```sql
SHOW FUNCTION STATUS WHERE Db = 'feedback_sentiment_db';
```

### Show Triggers
```sql
SHOW TRIGGERS;
```

### Show Views
```sql
SHOW FULL TABLES WHERE Table_type = 'VIEW';
```

### Count Records in All Tables
```sql
SELECT 'Student' AS table_name, COUNT(*) AS row_count FROM Student
UNION ALL
SELECT 'Course', COUNT(*) FROM Course
UNION ALL
SELECT 'Feedback', COUNT(*) FROM Feedback
UNION ALL
SELECT 'Sentiment', COUNT(*) FROM Sentiment;
```

---

## 📊 Query Complexity Levels

| Level | Query Type | Example |
|-------|-----------|---------|
| **Basic** | Simple SELECT | `SELECT * FROM Student` |
| **Intermediate** | WHERE, ORDER BY | `SELECT * FROM Feedback WHERE student_id = 1 ORDER BY timestamp DESC` |
| **Advanced** | JOIN | `SELECT f.*, s.name FROM Feedback f JOIN Student s ON f.student_id = s.student_id` |
| **Expert** | Multiple JOINs + GROUP BY | Course analytics query |
| **Master** | Subqueries + CASE + Aggregates | Top rated courses query |

---

**Total Unique Queries in Project:** 50+  
**SQL Features Covered:** 30+  
**Database Complexity:** Advanced (3NF with triggers and functions)
