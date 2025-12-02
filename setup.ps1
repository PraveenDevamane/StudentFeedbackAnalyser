# ===================================
# Student Feedback Sentiment Analyzer
# Windows Setup Script
# ===================================

Write-Host "🎓 Student Feedback Sentiment Analyzer - Setup Script" -ForegroundColor Cyan
Write-Host "======================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "📦 Checking prerequisites..." -ForegroundColor Yellow
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    Write-Host "   Visit: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ Node.js found: $(node --version)" -ForegroundColor Green

# Check if npm is installed
if (!(Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ npm is not installed." -ForegroundColor Red
    exit 1
}
Write-Host "✅ npm found: $(npm --version)" -ForegroundColor Green

# Check if MySQL is installed
if (!(Get-Command mysql -ErrorAction SilentlyContinue)) {
    Write-Host "❌ MySQL is not installed. Please install MySQL first." -ForegroundColor Red
    Write-Host "   Visit: https://dev.mysql.com/downloads/installer/" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ MySQL found" -ForegroundColor Green

Write-Host ""
Write-Host "📦 Installing Node.js dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green

Write-Host ""
Write-Host "🗄️  Database Setup" -ForegroundColor Cyan
Write-Host "==================" -ForegroundColor Cyan

$DB_USER = Read-Host "MySQL Username [root]"
if ([string]::IsNullOrWhiteSpace($DB_USER)) {
    $DB_USER = "root"
}

$DB_PASS = Read-Host "MySQL Password" -AsSecureString
$DB_PASS_Plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($DB_PASS))

# Test MySQL connection
Write-Host "Testing MySQL connection..." -ForegroundColor Yellow
$testQuery = "SELECT 1;"
$result = & mysql -u $DB_USER -p$DB_PASS_Plain -e $testQuery 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to connect to MySQL. Please check your credentials." -ForegroundColor Red
    exit 1
}
Write-Host "✅ MySQL connection successful" -ForegroundColor Green

# Create database and import schema
Write-Host ""
Write-Host "Creating database and importing schema..." -ForegroundColor Yellow
& mysql -u $DB_USER -p$DB_PASS_Plain < database/schema.sql

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to create database" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Database created and schema imported" -ForegroundColor Green

# Create .env file
Write-Host ""
Write-Host "⚙️  Creating .env configuration file..." -ForegroundColor Yellow
$envContent = @"
# Database Configuration
DB_HOST=localhost
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASS_Plain
DB_NAME=feedback_sentiment_db
DB_PORT=3306

# Server Configuration
PORT=3000

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
"@

$envContent | Out-File -FilePath .env -Encoding utf8
Write-Host "✅ Configuration file created" -ForegroundColor Green

# Verify database setup
Write-Host ""
Write-Host "🔍 Verifying database setup..." -ForegroundColor Yellow
$STUDENT_COUNT = & mysql -u $DB_USER -p$DB_PASS_Plain -D feedback_sentiment_db -se "SELECT COUNT(*) FROM Student;" 2>$null
$COURSE_COUNT = & mysql -u $DB_USER -p$DB_PASS_Plain -D feedback_sentiment_db -se "SELECT COUNT(*) FROM Course;" 2>$null
$FEEDBACK_COUNT = & mysql -u $DB_USER -p$DB_PASS_Plain -D feedback_sentiment_db -se "SELECT COUNT(*) FROM Feedback;" 2>$null
$SENTIMENT_COUNT = & mysql -u $DB_USER -p$DB_PASS_Plain -D feedback_sentiment_db -se "SELECT COUNT(*) FROM Sentiment;" 2>$null

Write-Host "   Students: $STUDENT_COUNT" -ForegroundColor Cyan
Write-Host "   Courses: $COURSE_COUNT" -ForegroundColor Cyan
Write-Host "   Feedback: $FEEDBACK_COUNT" -ForegroundColor Cyan
Write-Host "   Sentiments: $SENTIMENT_COUNT" -ForegroundColor Cyan

if ($STUDENT_COUNT -ge 10 -and $COURSE_COUNT -ge 4 -and $FEEDBACK_COUNT -ge 15) {
    Write-Host "✅ Database verification successful" -ForegroundColor Green
} else {
    Write-Host "⚠️  Warning: Database may not have all sample data" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "======================================================" -ForegroundColor Cyan
Write-Host "✅ Setup completed successfully!" -ForegroundColor Green
Write-Host "======================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 To start the server, run:" -ForegroundColor Yellow
Write-Host "   npm start" -ForegroundColor White
Write-Host ""
Write-Host "📱 Then open your browser to:" -ForegroundColor Yellow
Write-Host "   http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "🔐 Admin credentials:" -ForegroundColor Yellow
Write-Host "   Username: admin" -ForegroundColor White
Write-Host "   Password: admin123" -ForegroundColor White
Write-Host ""
Write-Host "📚 For more information, see README.md" -ForegroundColor Cyan
Write-Host ""
