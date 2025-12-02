const API_URL = 'http://localhost:3000/api';

// Check authentication
if (!sessionStorage.getItem('isAdmin')) {
    window.location.href = 'admin-login.html';
}

let currentDeleteId = null;

// Load feedback on page load
document.addEventListener('DOMContentLoaded', () => {
    loadFeedback();
});

// Load all feedback
async function loadFeedback() {
    try {
        const response = await fetch(`${API_URL}/feedback`);
        const result = await response.json();
        
        if (result.success) {
            displayFeedback(result.data, result.query);
        }
    } catch (error) {
        console.error('Error loading feedback:', error);
        document.getElementById('feedbackTable').innerHTML = `
            <div class="alert alert-error">
                Error loading feedback. Please make sure the server is running.
            </div>
        `;
    }
}

// Display feedback table
function displayFeedback(feedbackList, query) {
    const container = document.getElementById('feedbackTable');
    
    if (feedbackList.length === 0) {
        container.innerHTML = '<p style="text-align: center;">No feedback available</p>';
        return;
    }
    
    const tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Code</th>
                        <th>Student</th>
                        <th>Course</th>
                        <th>Comment</th>
                        <th>Sentiment</th>
                        <th>Confidence</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${feedbackList.map(fb => `
                        <tr>
                            <td>${fb.feedback_id}</td>
                            <td>${fb.feedback_code}</td>
                            <td>${fb.student_name}<br><small style="color: var(--text-secondary);">${fb.student_code}</small></td>
                            <td>${fb.course_code}<br><small style="color: var(--text-secondary);">${fb.course_name}</small></td>
                            <td style="max-width: 300px;">${fb.comment}</td>
                            <td><span class="badge badge-${fb.sentiment ? fb.sentiment.toLowerCase() : 'neutral'}">${fb.sentiment || 'N/A'}</span></td>
                            <td>${fb.confidence_score || 0}%</td>
                            <td>${new Date(fb.timestamp).toLocaleString()}</td>
                            <td>
                                <button class="btn btn-warning" style="padding: 0.5rem 1rem; margin: 0.25rem;" onclick='editFeedback(${JSON.stringify(fb)})'>Edit</button>
                                <button class="btn btn-danger" style="padding: 0.5rem 1rem; margin: 0.25rem;" onclick="deleteFeedback(${fb.feedback_id})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        
        <div class="sql-query-display" style="margin-top: 1rem;">
            <strong>SQL Query Executed:</strong>
            <pre>${query}</pre>
        </div>
    `;
    
    container.innerHTML = tableHTML;
}

// Open edit modal
function editFeedback(feedback) {
    document.getElementById('editFeedbackId').value = feedback.feedback_id;
    document.getElementById('editStudent').value = `${feedback.student_name} (${feedback.student_code})`;
    document.getElementById('editCourse').value = `${feedback.course_code} - ${feedback.course_name}`;
    document.getElementById('editComment').value = feedback.comment;
    
    document.getElementById('editModal').style.display = 'block';
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    document.getElementById('editQueryDisplay').style.display = 'none';
}

// Handle edit form submission
document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const feedbackId = document.getElementById('editFeedbackId').value;
    const comment = document.getElementById('editComment').value;
    
    try {
        const response = await fetch(`${API_URL}/feedback/${feedbackId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ comment })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Show SQL query
            document.getElementById('editQuery').textContent = `
UPDATE Query:
${result.queries.update}

SELECT Query (to fetch updated data):
${result.queries.select}

Triggered Function:
analyze_sentiment('${comment}')
            `;
            document.getElementById('editQueryDisplay').style.display = 'block';
            
            showAlert('Feedback updated successfully! Sentiment re-analyzed via SQL trigger.', 'success');
            
            // Reload feedback after 2 seconds
            setTimeout(() => {
                closeEditModal();
                loadFeedback();
            }, 2000);
        } else {
            showAlert(result.message || 'Error updating feedback', 'error');
        }
    } catch (error) {
        console.error('Error updating feedback:', error);
        showAlert('Error updating feedback', 'error');
    }
});

// Open delete confirmation
function deleteFeedback(feedbackId) {
    currentDeleteId = feedbackId;
    document.getElementById('deleteFeedbackId').textContent = feedbackId;
    document.getElementById('deleteModal').style.display = 'block';
}

// Close delete modal
function closeDeleteModal() {
    document.getElementById('deleteModal').style.display = 'none';
    currentDeleteId = null;
}

// Confirm delete
async function confirmDelete() {
    if (!currentDeleteId) return;
    
    try {
        const response = await fetch(`${API_URL}/feedback/${currentDeleteId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showAlert(`Feedback deleted successfully! SQL: ${result.query}`, 'success');
            closeDeleteModal();
            loadFeedback();
        } else {
            showAlert(result.message || 'Error deleting feedback', 'error');
        }
    } catch (error) {
        console.error('Error deleting feedback:', error);
        showAlert('Error deleting feedback', 'error');
    }
}

// Show alert
function showAlert(message, type) {
    const alertContainer = document.getElementById('alertContainer');
    const alertClass = type === 'error' ? 'alert-error' : 'alert-success';
    
    alertContainer.innerHTML = `
        <div class="alert ${alertClass}">
            ${message}
        </div>
    `;
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 5000);
}

// Logout function
function logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}
