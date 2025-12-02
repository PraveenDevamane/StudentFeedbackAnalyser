# 📊 SQLite Database Guide

## ✅ Your Database File

**Location:** `/Users/praveenkumardevamane/Desktop/MINIproject/feedback_db.sqlite`

This is a **single file** containing your entire database - you can:
- ✅ Copy it
- ✅ Share it
- ✅ Backup it
- ✅ Open it with any SQLite viewer

---

## 🔍 How to View the Database

### **Option 1: DB Browser for SQLite (Recommended - GUI)**

Just installed! Double-click the file or run:
```bash
open -a "DB Browser for SQLite" feedback_db.sqlite
```

**What you can do:**
- Browse all tables visually
- Execute SQL queries
- Edit data directly
- Export to CSV/JSON
- View database structure

---

### **Option 2: Command Line**

```bash
sqlite3 feedback_db.sqlite
```

Then run queries:
```sql
.tables                          -- List all tables
SELECT * FROM Student;           -- View students
SELECT * FROM feedback_with_sentiment LIMIT 5;  -- View feedback
.exit                            -- Exit
```

---

### **Option 3: Online SQLite Viewer**

1. Go to: https://sqliteviewer.app/
2. Upload `feedback_db.sqlite`
3. Browse tables in your browser!

---

### **Option 4: VS Code Extension**

Install "SQLite Viewer" extension in VS Code:
1. Open Extensions (Cmd+Shift+X)
2. Search "SQLite Viewer"
3. Install it
4. Click on `feedback_db.sqlite` file

---

## 📊 Database Contents

### **Tables (4):**
1. **Student** - 10 students (STU001-STU010)
2. **Course** - 4 courses (CS101, DS201, DB301, WEB202)
3. **Feedback** - 15 feedback entries
4. **Sentiment** - 15 sentiment analyses

### **Views (4):**
1. **feedback_with_sentiment** - Complete feedback with JOIN
2. **sentiment_summary** - Overall sentiment statistics
3. **sentiment_by_course** - Course-wise sentiment breakdown
4. **course_analytics** - Comprehensive course metrics

---

## 🔄 Recreate Database Anytime

```bash
node database/init_sqlite.js
```

This will:
- Delete old database
- Create fresh database
- Insert all sample data
- Analyze sentiments using SQL

---

## 📍 Database File Location

The `feedback_db.sqlite` file is in your project root:
```
MINIproject/
  ├── feedback_db.sqlite  ← HERE!
  ├── database/
  │   ├── schema_sqlite.sql
  │   └── init_sqlite.js
  └── ...
```

---

## 🎯 Benefits of SQLite

✅ **No server needed** - MySQL/PostgreSQL need running servers  
✅ **Single file** - Easy to backup, share, move  
✅ **Fast** - Perfect for small to medium apps  
✅ **100% SQL** - All standard SQL features  
✅ **Visual tools** - DB Browser makes it easy to see data  
✅ **Portable** - Works on Windows, Mac, Linux  
✅ **Zero configuration** - Just works!  

---

## 🚀 Next Steps

1. **View your data** - Open DB Browser (already opened!)
2. **Run queries** - Test SQL in "Execute SQL" tab
3. **Update backend** - Already configured to use SQLite!
4. **Test the app** - Your web app now uses SQLite

---

**💡 Pro Tip:** The `feedback_db.sqlite` file is like a mini-database in a single file. You can email it, put it on USB, or open it anywhere!
