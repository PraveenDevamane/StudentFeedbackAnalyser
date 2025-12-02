const API_URL = 'http://localhost:3000/api';

// Check authentication
if (!sessionStorage.getItem('isAdmin')) {
    window.location.href = 'admin-login.html';
}

// Display admin username
document.getElementById('adminUsername').textContent = sessionStorage.getItem('adminUser') || 'Admin';

// Load dashboard data
document.addEventListener('DOMContentLoaded', () => {
    loadStats();
    loadRecentFeedback();
});

// Load dashboard statistics
async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/analytics/dashboard-stats`);
        const result = await response.json();
        
        if (result.success) {
            displayStats(result.data);
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Display statistics
function displayStats(stats) {
    const container = document.getElementById('statsContainer');
    
    container.innerHTML = `
        <div class="stat-card">
            <h3>👨‍🎓 ${stats.total_students}</h3>
            <p>Total Students</p>
        </div>
        <div class="stat-card">
            <h3>📚 ${stats.total_courses}</h3>
            <p>Total Courses</p>
        </div>
        <div class="stat-card">
            <h3>💬 ${stats.total_feedback}</h3>
            <p>Total Feedback</p>
        </div>
        <div class="stat-card" style="background: linear-gradient(135deg, #d1fae5, #a7f3d0);">
            <h3>😊 ${stats.positive_sentiment}</h3>
            <p>Positive Sentiments</p>
        </div>
        <div class="stat-card" style="background: linear-gradient(135deg, #fee2e2, #fecaca);">
            <h3>😞 ${stats.negative_sentiment}</h3>
            <p>Negative Sentiments</p>
        </div>
        <div class="stat-card" style="background: linear-gradient(135deg, #e5e7eb, #d1d5db);">
            <h3>😐 ${stats.neutral_sentiment}</h3>
            <p>Neutral Sentiments</p>
        </div>
    `;
}

// Load recent feedback
async function loadRecentFeedback() {
    try {
        const response = await fetch(`${API_URL}/feedback`);
        const result = await response.json();
        
        if (result.success) {
            displayRecentFeedback(result.data.slice(0, 5)); // Show latest 5
        }
    } catch (error) {
        console.error('Error loading feedback:', error);
        document.getElementById('recentFeedback').innerHTML = `
            <div class="alert alert-error">
                Error loading feedback data. Please make sure the server is running.
            </div>
        `;
    }
}

// Display recent feedback
function displayRecentFeedback(feedbackList) {
    const container = document.getElementById('recentFeedback');
    
    if (feedbackList.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No feedback available</p>';
        return;
    }
    
    const tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Student</th>
                        <th>Course</th>
                        <th>Comment</th>
                        <th>Sentiment</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    ${feedbackList.map(fb => `
                        <tr>
                            <td>${fb.feedback_id}</td>
                            <td>${fb.student_name}</td>
                            <td>${fb.course_code}</td>
                            <td>${fb.comment.substring(0, 50)}${fb.comment.length > 50 ? '...' : ''}</td>
                            <td><span class="badge badge-${fb.sentiment ? fb.sentiment.toLowerCase() : 'neutral'}">${fb.sentiment || 'N/A'}</span></td>
                            <td>${new Date(fb.timestamp).toLocaleDateString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        <div style="text-align: center; margin-top: 1rem;">
            <a href="admin-feedback.html" class="btn btn-primary">View All Feedback</a>
        </div>
    `;
    
    container.innerHTML = tableHTML;
}

// Logout function
function logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}
