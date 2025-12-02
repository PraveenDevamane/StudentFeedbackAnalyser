# 🎓 Student Feedback Sentiment Analyzer

**A Full-Stack Web Application for Database Systems Mini-Project**

> 100% SQL-Based | Automated Sentiment Analysis | Real-time CRUD Operations | Advanced Analytics

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Database Schema](#database-schema)
- [SQL Features Demonstrated](#sql-features-demonstrated)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Usage Guide](#usage-guide)
- [CRUD Operations](#crud-operations)
- [Sentiment Analysis Logic](#sentiment-analysis-logic)
- [Screenshots](#screenshots)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [SQL Queries Examples](#sql-queries-examples)
- [Contributors](#contributors)

---

## 🎯 Overview

The **Student Feedback Sentiment Analyzer** is a comprehensive database management system that allows students to submit course feedback and automatically analyzes the sentiment using **SQL-only logic** (no external ML models). Admin users can perform full CRUD operations and view detailed analytics.

**This project demonstrates:**
- Pure SQL database operations (MySQL)
- Automated sentiment classification using SQL triggers and functions
- Relational database design with proper normalization
- Complex SQL queries with JOINs, GROUP BY, and aggregate functions
- Real-time analytics powered by SQL views

---

## ✨ Key Features

### 🚨 **100% SQL-Based Implementation**
- ✅ **No MongoDB, No NoSQL, No ORM, No Firebase**
- ✅ All database operations use **raw SQL queries**
- ✅ Backend executes direct SQL statements (CREATE, INSERT, UPDATE, DELETE, SELECT)

### 🤖 **Automated Sentiment Analysis**
- SQL triggers automatically classify feedback sentiment
- Keyword-based analysis using SQL CASE statements
- Labels: **Positive**, **Negative**, **Neutral**
- Confidence scoring calculated via SQL functions

### 📊 **Advanced Analytics Dashboard**
- Sentiment distribution charts (Pie, Bar, Line)
- Course performance metrics
- Temporal trend analysis
- All charts powered by SQL aggregate queries

### 🛠️ **Complete CRUD Operations**
- **Create:** Submit new feedback (INSERT)
- **Read:** View all feedback with sentiment (SELECT with JOINs)
- **Update:** Edit feedback comments (UPDATE + trigger re-analysis)
- **Delete:** Remove feedback records (DELETE with CASCADE)

### 📐 **Proper Database Design**
- Entity-Relationship diagram
- Third Normal Form (3NF)
- Foreign key constraints
- Referential integrity

---

## 💻 Technology Stack

| Component | Technology |
|-----------|-----------|
| **Database** | MySQL 8.0+ (or PostgreSQL) |
| **Backend** | Node.js + Express.js |
| **SQL Driver** | mysql2 (raw SQL queries only) |
| **Frontend** | HTML5, CSS3, JavaScript (Vanilla) |
| **Charts** | Chart.js |
| **Authentication** | Simple session-based admin login |

**Important:** No ORM/ODM libraries (Sequelize, Mongoose, etc.) are used. All database operations execute raw SQL.

---

## 🗄️ Database Schema

### Tables

#### 1. **Student**
```sql
student_id (PK, INT, AUTO_INCREMENT)
name (VARCHAR(100))
email (VARCHAR(100), UNIQUE)
student_code (VARCHAR(20), UNIQUE)
created_at (TIMESTAMP)
```

#### 2. **Course**
```sql
course_id (PK, INT, AUTO_INCREMENT)
course_code (VARCHAR(20), UNIQUE)
course_name (VARCHAR(100))
instructor_name (VARCHAR(100))
semester (VARCHAR(20))
created_at (TIMESTAMP)
```

#### 3. **Feedback**
```sql
feedback_id (PK, INT, AUTO_INCREMENT)
feedback_code (VARCHAR(50), UNIQUE)
student_id (FK → Student)
course_id (FK → Course)
comment (TEXT)
timestamp (TIMESTAMP)
```

#### 4. **Sentiment**
```sql
sentiment_id (PK, INT, AUTO_INCREMENT)
feedback_id (FK → Feedback, UNIQUE)
label (ENUM: 'Positive', 'Negative', 'Neutral')
confidence_score (DECIMAL(5,2))
timestamp (TIMESTAMP)
```

### Relationships
- **Student** → **Feedback** (1:N)
- **Course** → **Feedback** (1:N)
- **Feedback** → **Sentiment** (1:1, auto-created via trigger)

---

## 🔧 SQL Features Demonstrated

### ✅ DDL (Data Definition Language)
- [x] CREATE TABLE
- [x] CREATE INDEX
- [x] CREATE VIEW
- [x] CREATE FUNCTION
- [x] CREATE TRIGGER
- [x] ALTER TABLE (constraints)
- [x] DROP statements

### ✅ DML (Data Manipulation Language)
- [x] INSERT (with auto-increment)
- [x] UPDATE (with WHERE clause)
- [x] DELETE (with CASCADE)
- [x] SELECT (basic and advanced)

### ✅ Advanced SQL Queries
- [x] JOINs (INNER, LEFT)
- [x] GROUP BY & HAVING
- [x] Aggregate functions (COUNT, SUM, AVG, ROUND)
- [x] Subqueries
- [x] CASE statements
- [x] Date functions (DATE, TIMESTAMP)
- [x] String functions (LIKE, LOWER)
- [x] ORDER BY & LIMIT

### ✅ Stored Procedures & Functions
- [x] `analyze_sentiment(text)` - Returns sentiment label
- [x] `calculate_confidence(text)` - Returns confidence score
- [x] `get_all_feedback()` - Stored procedure
- [x] `get_course_analytics()` - Stored procedure

### ✅ Triggers
- [x] `after_feedback_insert` - Auto-create sentiment
- [x] `after_feedback_update` - Auto-update sentiment

### ✅ Views
- [x] `sentiment_by_course`
- [x] `sentiment_summary`
- [x] `feedback_with_sentiment`
- [x] `course_analytics`

### ✅ Constraints
- [x] PRIMARY KEY
- [x] FOREIGN KEY
- [x] UNIQUE
- [x] NOT NULL
- [x] CASCADE DELETE

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v14 or higher)
- **MySQL** (v8.0 or higher) OR **PostgreSQL** (v12+)
- **npm** (comes with Node.js)

### Step 1: Clone/Download Project
```bash
cd ~/Desktop/MINIproject
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install:
- `express` - Web server framework
- `mysql2` - MySQL driver for Node.js
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variable management

### Step 3: Setup MySQL Database

#### Option A: Using MySQL Command Line
```bash
mysql -u root -p
```

Then run:
```sql
SOURCE database/schema.sql;
```

#### Option B: Using MySQL Workbench
1. Open MySQL Workbench
2. Connect to your MySQL server
3. Open `database/schema.sql`
4. Execute the script (⚡ icon or Ctrl+Shift+Enter)

### Step 4: Configure Environment Variables

Edit `.env` file:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=feedback_sentiment_db
DB_PORT=3306

PORT=3000

ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

**Important:** Replace `your_mysql_password` with your actual MySQL root password.

### Step 5: Verify Database Setup

Check if tables and data were created:
```sql
USE feedback_sentiment_db;
SHOW TABLES;
SELECT * FROM Student;
SELECT * FROM Course;
SELECT * FROM Feedback;
SELECT * FROM Sentiment;
```

You should see 4 tables with sample data already inserted.

---

## ▶️ Running the Application

### Start the Server
```bash
npm start
```

Or use nodemon for auto-restart during development:
```bash
npm run dev
```

### Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

**Default Admin Credentials:**
- **Username:** `admin`
- **Password:** `admin123`

---

## 📖 Usage Guide

### For Students

1. **Navigate to Home Page**
   - Go to `http://localhost:3000`
   - Click "Submit Feedback"

2. **Submit Feedback**
   - Select your name from the dropdown
   - Select a course
   - Write your feedback comment
   - Click "Submit Feedback"
   - **SQL Magic:** Sentiment is automatically analyzed using triggers!

3. **View Result**
   - See your feedback details
   - View the automatically calculated sentiment (Positive/Negative/Neutral)
   - See the SQL queries that were executed

### For Administrators

1. **Login**
   - Click "Admin Login"
   - Enter credentials (admin/admin123)

2. **Dashboard**
   - View overall statistics
   - See recent feedback
   - Navigate to different sections

3. **Manage Feedback**
   - View all feedback records in a table
   - **Edit:** Click "Edit" to modify feedback (triggers sentiment re-analysis)
   - **Delete:** Click "Delete" to remove feedback (cascades to sentiment)
   - All operations show the SQL queries executed

4. **Analytics**
   - View sentiment distribution pie chart
   - See sentiment breakdown by course (bar chart)
   - Check course performance table
   - View feedback trends over time (line chart)
   - All charts are generated from SQL aggregate queries

5. **ER Diagram**
   - View complete database schema
   - Understand relationships between tables

---

## 🔄 CRUD Operations

### 1. CREATE (INSERT)

**Student Submits Feedback:**
```sql
-- Frontend sends data, backend executes:
INSERT INTO Feedback (feedback_code, student_id, course_id, comment)
VALUES ('FB1701234567', 1, 1, 'Excellent course! Very helpful.');

-- Trigger automatically executes:
INSERT INTO Sentiment (feedback_id, label, confidence_score)
VALUES (LAST_INSERT_ID(), 'Positive', 75.00);
```

**Demonstrated in:** `submit-feedback.html` → `POST /api/feedback`

### 2. READ (SELECT)

**View All Feedback with Sentiment:**
```sql
SELECT 
    f.feedback_id,
    f.feedback_code,
    f.comment,
    s.name AS student_name,
    c.course_code,
    c.course_name,
    sent.label AS sentiment,
    sent.confidence_score
FROM Feedback f
JOIN Student s ON f.student_id = s.student_id
JOIN Course c ON f.course_id = c.course_id
LEFT JOIN Sentiment sent ON f.feedback_id = sent.feedback_id
ORDER BY f.timestamp DESC;
```

**Demonstrated in:** `admin-feedback.html` → `GET /api/feedback`

### 3. UPDATE

**Admin Edits Feedback Comment:**
```sql
-- Update feedback
UPDATE Feedback
SET comment = 'Updated comment with new thoughts'
WHERE feedback_id = 5;

-- Trigger automatically re-analyzes sentiment:
UPDATE Sentiment
SET label = analyze_sentiment('Updated comment with new thoughts'),
    confidence_score = calculate_confidence('Updated comment with new thoughts')
WHERE feedback_id = 5;
```

**Demonstrated in:** `admin-feedback.html` → `PUT /api/feedback/:id`

### 4. DELETE

**Admin Deletes Feedback:**
```sql
-- Deletes feedback and cascades to sentiment
DELETE FROM Feedback
WHERE feedback_id = 10;

-- Due to CASCADE constraint, this also deletes:
-- DELETE FROM Sentiment WHERE feedback_id = 10;
```

**Demonstrated in:** `admin-feedback.html` → `DELETE /api/feedback/:id`

---

## 🤖 Sentiment Analysis Logic

### SQL Function: `analyze_sentiment(comment_text)`

```sql
CREATE FUNCTION analyze_sentiment(comment_text TEXT)
RETURNS VARCHAR(20)
DETERMINISTIC
BEGIN
    DECLARE sentiment VARCHAR(20);
    DECLARE positive_count INT DEFAULT 0;
    DECLARE negative_count INT DEFAULT 0;
    
    -- Count positive keywords
    SET positive_count = (
        CASE WHEN LOWER(comment_text) LIKE '%excellent%' THEN 1 ELSE 0 END +
        CASE WHEN LOWER(comment_text) LIKE '%good%' THEN 1 ELSE 0 END +
        CASE WHEN LOWER(comment_text) LIKE '%great%' THEN 1 ELSE 0 END +
        CASE WHEN LOWER(comment_text) LIKE '%helpful%' THEN 1 ELSE 0 END +
        -- ... more keywords
    );
    
    -- Count negative keywords
    SET negative_count = (
        CASE WHEN LOWER(comment_text) LIKE '%boring%' THEN 1 ELSE 0 END +
        CASE WHEN LOWER(comment_text) LIKE '%confusing%' THEN 1 ELSE 0 END +
        CASE WHEN LOWER(comment_text) LIKE '%difficult%' THEN 1 ELSE 0 END +
        -- ... more keywords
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
END;
```

### Keywords Used

**Positive Keywords:**
- excellent, good, great, clear, helpful, loved
- amazing, perfect, best, awesome, wonderful
- engaging, informative, interesting

**Negative Keywords:**
- boring, confusing, too fast, not enough, difficult
- bad, poor, worst, terrible, unclear
- disorganized, lack, disappointing

---

## 🌐 API Endpoints

### Students
- `GET /api/students` - Get all students
- `POST /api/students` - Create student
- `GET /api/students/:id` - Get student by ID

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course
- `GET /api/courses/:id` - Get course by ID

### Feedback (CRUD)
- `GET /api/feedback` - Get all feedback with sentiment
- `GET /api/feedback/:id` - Get specific feedback
- `POST /api/feedback` - Create feedback (triggers sentiment)
- `PUT /api/feedback/:id` - Update feedback (re-analyzes sentiment)
- `DELETE /api/feedback/:id` - Delete feedback (cascades)

### Analytics
- `GET /api/analytics/sentiment-summary` - Overall sentiment stats
- `GET /api/analytics/sentiment-by-course` - Sentiment per course
- `GET /api/analytics/course-analytics` - Course performance
- `GET /api/analytics/feedback-trend` - Temporal analysis
- `GET /api/analytics/top-courses` - Best rated courses
- `GET /api/analytics/dashboard-stats` - Dashboard statistics

### Admin
- `POST /api/admin/login` - Admin authentication

---

## 📸 Screenshots

### 1. Home Page
- Project overview
- Feature highlights
- Database schema overview

### 2. Submit Feedback
- Student selection dropdown
- Course selection dropdown
- Feedback comment textarea
- Real-time sentiment analysis result
- SQL query display

### 3. Admin Dashboard
- Statistics cards (students, courses, feedback)
- Recent feedback table
- Quick action links

### 4. Manage Feedback (CRUD)
- Complete feedback table with all fields
- Edit button → Modal with update form
- Delete button → Confirmation dialog
- SQL queries displayed after operations

### 5. Analytics Dashboard
- Pie chart: Overall sentiment distribution
- Bar chart: Sentiment by course
- Course performance table
- Line chart: Feedback trend over time
- Top courses ranking

### 6. ER Diagram
- Visual representation of all entities
- Relationships clearly marked
- Primary/Foreign keys highlighted
- Trigger and view explanations

---

## 📁 Project Structure

```
MINIproject/
├── config/
│   └── database.js          # MySQL connection pool
├── database/
│   └── schema.sql            # Complete SQL schema with sample data
├── routes/
│   ├── studentRoutes.js      # Student CRUD endpoints
│   ├── courseRoutes.js       # Course CRUD endpoints
│   ├── feedbackRoutes.js     # Feedback CRUD endpoints (main)
│   ├── sentimentRoutes.js    # Sentiment operations
│   ├── analyticsRoutes.js    # Analytics queries
│   └── adminRoutes.js        # Admin authentication
├── public/
│   ├── css/
│   │   └── style.css         # Main stylesheet
│   ├── js/
│   │   ├── submit-feedback.js
│   │   ├── admin-login.js
│   │   ├── admin-dashboard.js
│   │   ├── admin-feedback.js
│   │   └── admin-analytics.js
│   ├── index.html            # Home page
│   ├── submit-feedback.html  # Student feedback form
│   ├── admin-login.html      # Admin login
│   ├── admin-dashboard.html  # Admin dashboard
│   ├── admin-feedback.html   # CRUD operations page
│   ├── admin-analytics.html  # Analytics & charts
│   └── er-diagram.html       # Database schema
├── .env                      # Environment variables
├── .env.example              # Environment template
├── .gitignore
├── package.json              # Dependencies
├── server.js                 # Express server
└── README.md                 # This file
```

---

## 🔍 SQL Queries Examples

### Complex Analytics Query
```sql
-- Course performance with sentiment breakdown
SELECT 
    c.course_code,
    c.course_name,
    c.instructor_name,
    COUNT(f.feedback_id) AS total_feedback,
    SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) AS positive_count,
    SUM(CASE WHEN s.label = 'Negative' THEN 1 ELSE 0 END) AS negative_count,
    SUM(CASE WHEN s.label = 'Neutral' THEN 1 ELSE 0 END) AS neutral_count,
    ROUND(AVG(s.confidence_score), 2) AS avg_confidence,
    ROUND((SUM(CASE WHEN s.label = 'Positive' THEN 1 ELSE 0 END) * 100.0 / COUNT(f.feedback_id)), 2) AS positive_percentage
FROM Course c
LEFT JOIN Feedback f ON c.course_id = f.course_id
LEFT JOIN Sentiment s ON f.feedback_id = s.feedback_id
GROUP BY c.course_id, c.course_code, c.course_name, c.instructor_name
ORDER BY positive_percentage DESC;
```

### Temporal Trend Query
```sql
-- Feedback trend over time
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

---

## 🎓 Learning Outcomes

This project demonstrates understanding of:

1. **Relational Database Design**
   - Entity-Relationship modeling
   - Normalization (3NF)
   - Foreign key relationships

2. **SQL Proficiency**
   - DDL, DML, DQL commands
   - Stored procedures and functions
   - Triggers and automation
   - Views for data abstraction

3. **Database System Concepts**
   - ACID properties
   - Referential integrity
   - CASCADE operations
   - Transaction management

4. **Full-Stack Development**
   - Backend API design (Express.js)
   - Frontend-backend integration
   - RESTful architecture
   - Real-time data visualization

---

## 🐛 Troubleshooting

### Database Connection Error
```
Error: Access denied for user 'root'@'localhost'
```
**Solution:** Check your MySQL password in `.env` file.

### Port Already in Use
```
Error: Port 3000 is already in use
```
**Solution:** Change PORT in `.env` or kill the process using port 3000.

### MySQL Function Error
```
Error: This function has none of DETERMINISTIC, NO SQL...
```
**Solution:** Run this before creating functions:
```sql
SET GLOBAL log_bin_trust_function_creators = 1;
```

### Sample Data Not Loaded
**Solution:** Re-run the schema.sql file:
```bash
mysql -u root -p feedback_sentiment_db < database/schema.sql
```

---

## 📝 Acknowledgments

- **Database Systems Course** - For the mini-project requirement
- **MySQL Documentation** - For SQL reference
- **Chart.js** - For data visualization

---

## 📄 License

This project is created for educational purposes as part of a Database Systems course mini-project.

---

## 👨‍💻 Contributors

- **Your Name** - Database Design, SQL Implementation, Full-Stack Development

---

## 🎯 Project Highlights

✅ **100% SQL-based database operations**  
✅ **Automated sentiment analysis using SQL triggers**  
✅ **Complete CRUD operations demonstrated**  
✅ **Advanced SQL queries with JOINs and aggregations**  
✅ **Real-time analytics dashboard**  
✅ **Proper relational database design (3NF)**  
✅ **Comprehensive documentation**  

---

**Built with ❤️ using SQL, Node.js, and Express.js**
