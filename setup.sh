#!/bin/bash

# ===================================
# Student Feedback Sentiment Analyzer
# Automated Setup Script
# ===================================

echo "🎓 Student Feedback Sentiment Analyzer - Setup Script"
echo "======================================================"
echo ""

# Check if Node.js is installed
echo "📦 Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi
echo "✅ Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi
echo "✅ npm found: $(npm --version)"

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL is not installed. Please install MySQL first."
    echo "   macOS: brew install mysql"
    echo "   Linux: sudo apt-get install mysql-server"
    exit 1
fi
echo "✅ MySQL found"

echo ""
echo "📦 Installing Node.js dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi
echo "✅ Dependencies installed successfully"

echo ""
echo "🗄️  Database Setup"
echo "=================="
echo "Please enter your MySQL credentials:"
read -p "MySQL Username [root]: " DB_USER
DB_USER=${DB_USER:-root}

read -sp "MySQL Password: " DB_PASS
echo ""

# Test MySQL connection
echo "Testing MySQL connection..."
mysql -u "$DB_USER" -p"$DB_PASS" -e "SELECT 1;" &> /dev/null

if [ $? -ne 0 ]; then
    echo "❌ Failed to connect to MySQL. Please check your credentials."
    exit 1
fi
echo "✅ MySQL connection successful"

# Create database and import schema
echo ""
echo "Creating database and importing schema..."
mysql -u "$DB_USER" -p"$DB_PASS" < database/schema.sql

if [ $? -ne 0 ]; then
    echo "❌ Failed to create database"
    exit 1
fi
echo "✅ Database created and schema imported"

# Create .env file
echo ""
echo "⚙️  Creating .env configuration file..."
cat > .env << EOF
# Database Configuration
DB_HOST=localhost
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASS
DB_NAME=feedback_sentiment_db
DB_PORT=3306

# Server Configuration
PORT=3000

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
EOF

echo "✅ Configuration file created"

# Verify database setup
echo ""
echo "🔍 Verifying database setup..."
STUDENT_COUNT=$(mysql -u "$DB_USER" -p"$DB_PASS" -D feedback_sentiment_db -se "SELECT COUNT(*) FROM Student;")
COURSE_COUNT=$(mysql -u "$DB_USER" -p"$DB_PASS" -D feedback_sentiment_db -se "SELECT COUNT(*) FROM Course;")
FEEDBACK_COUNT=$(mysql -u "$DB_USER" -p"$DB_PASS" -D feedback_sentiment_db -se "SELECT COUNT(*) FROM Feedback;")
SENTIMENT_COUNT=$(mysql -u "$DB_USER" -p"$DB_PASS" -D feedback_sentiment_db -se "SELECT COUNT(*) FROM Sentiment;")

echo "   Students: $STUDENT_COUNT"
echo "   Courses: $COURSE_COUNT"
echo "   Feedback: $FEEDBACK_COUNT"
echo "   Sentiments: $SENTIMENT_COUNT"

if [ "$STUDENT_COUNT" -ge 10 ] && [ "$COURSE_COUNT" -ge 4 ] && [ "$FEEDBACK_COUNT" -ge 15 ]; then
    echo "✅ Database verification successful"
else
    echo "⚠️  Warning: Database may not have all sample data"
fi

echo ""
echo "======================================================"
echo "✅ Setup completed successfully!"
echo "======================================================"
echo ""
echo "🚀 To start the server, run:"
echo "   npm start"
echo ""
echo "📱 Then open your browser to:"
echo "   http://localhost:3000"
echo ""
echo "🔐 Admin credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "📚 For more information, see README.md"
echo ""
