const { db, run } = require('./config/database');

async function fixNullSentiments() {
    console.log('🔧 Fixing NULL sentiments...\n');
    
    // Get all feedback without sentiment
    const feedbacks = await new Promise((resolve, reject) => {
        db.all(`
            SELECT f.feedback_id, f.comment
            FROM Feedback f
            LEFT JOIN Sentiment s ON f.feedback_id = s.feedback_id
            WHERE s.sentiment_id IS NULL
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    console.log(`Found ${feedbacks.length} feedback entries without sentiment\n`);
    
    for (const feedback of feedbacks) {
        const lowerComment = feedback.comment.toLowerCase();
        let sentiment = 'Positive';
        let confidence = 60.0;
        
        // Analyze sentiment
        if (lowerComment.includes('excellent') || lowerComment.includes('amazing') || 
            lowerComment.includes('wonderful') || lowerComment.includes('perfect') ||
            lowerComment.includes('best')) {
            sentiment = 'Positive';
            confidence = 80.0;
        }
        else if (lowerComment.includes('great') || lowerComment.includes('good') || 
                 lowerComment.includes('loved') || lowerComment.includes('helpful') ||
                 lowerComment.includes('clear') || lowerComment.includes('useful')) {
            sentiment = 'Positive';
            confidence = 70.0;
        }
        else if (lowerComment.includes('terrible') || lowerComment.includes('disappointing') ||
                 lowerComment.includes('confusing') || lowerComment.includes('boring') ||
                 lowerComment.includes('difficult') || lowerComment.includes('too fast') ||
                 lowerComment.includes('overwhelming') || lowerComment.includes('lacks')) {
            sentiment = 'Negative';
            confidence = 80.0;
        }
        
        // Insert sentiment
        await run(
            'INSERT INTO Sentiment (feedback_id, sentiment, confidence_score) VALUES (?, ?, ?)',
            [feedback.feedback_id, sentiment, confidence]
        );
        
        console.log(`✅ Feedback ID ${feedback.feedback_id}: ${sentiment} (${confidence}% confidence)`);
    }
    
    console.log(`\n✅ Fixed ${feedbacks.length} sentiment entries!`);
    db.close();
}

fixNullSentiments().catch(err => {
    console.error('Error:', err);
    process.exit(1);
});
