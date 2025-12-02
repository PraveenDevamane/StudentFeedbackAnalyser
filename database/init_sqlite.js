const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'feedback_db.sqlite');
const schemaPath = path.join(__dirname, 'schema_sqlite.sql');

// Delete existing database if it exists
if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
    console.log('🗑️  Deleted existing database');
}

// Create new database
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Error creating database:', err.message);
        process.exit(1);
    }
    console.log('✅ Created new database:', dbPath);
});

// Read schema file
const schema = fs.readFileSync(schemaPath, 'utf8');

// Execute the entire schema as one transaction
db.exec(schema, (err) => {
    if (err) {
        console.error('❌ Error executing schema:', err.message);
        process.exit(1);
    }
    
    console.log('✅ Database initialized successfully!');
    console.log('📊 Created tables: Student, Course, Feedback, Sentiment');
    console.log('📊 Created views: feedback_with_sentiment, sentiment_summary, sentiment_by_course, course_analytics');
    
    // Verify data
    db.get('SELECT COUNT(*) as count FROM Student', (err, row) => {
        if (err) {
            console.error('❌ Error verifying data:', err.message);
        } else {
            console.log(`📝 Inserted ${row.count} students`);
        }
    });
    
    db.get('SELECT COUNT(*) as count FROM Course', (err, row) => {
        if (err) {
            console.error('❌ Error verifying data:', err.message);
        } else {
            console.log(`📝 Inserted ${row.count} courses`);
        }
    });
    
    db.get('SELECT COUNT(*) as count FROM Feedback', (err, row) => {
        if (err) {
            console.error('❌ Error verifying data:', err.message);
        } else {
            console.log(`� Inserted ${row.count} feedback entries`);
        }
    });
    
    db.get('SELECT COUNT(*) as count FROM Sentiment', (err, row) => {
        if (err) {
            console.error('❌ Error verifying data:', err.message);
        } else {
            console.log(`📝 Analyzed ${row.count} sentiments`);
        }
        
        console.log('\n🎯 Database file location:', dbPath);
        console.log('💡 You can now open this file with DB Browser for SQLite!');
        console.log('💡 Run: open -a "DB Browser for SQLite" feedback_db.sqlite');
        
        db.close();
    });
});
