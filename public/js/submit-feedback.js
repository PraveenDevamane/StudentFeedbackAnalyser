const API_URL = 'http://localhost:3000/api';

// Load students and courses when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    loadCourses();
});

// Load all students from database
async function loadStudents() {
    try {
        const response = await fetch(`${API_URL}/students`);
        const result = await response.json();
        
        if (result.success) {
            const select = document.getElementById('studentSelect');
            result.data.forEach(student => {
                const option = document.createElement('option');
                option.value = student.student_id;
                option.textContent = `${student.name} (${student.student_code})`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading students:', error);
        showAlert('Error loading students. Please refresh the page.', 'error');
    }
}

// Load all courses from database
async function loadCourses() {
    try {
        const response = await fetch(`${API_URL}/courses`);
        const result = await response.json();
        
        if (result.success) {
            const select = document.getElementById('courseSelect');
            result.data.forEach(course => {
                const option = document.createElement('option');
                option.value = course.course_id;
                option.textContent = `${course.course_code} - ${course.course_name}`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        showAlert('Error loading courses. Please refresh the page.', 'error');
    }
}

// Handle form submission
document.getElementById('feedbackForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const studentId = document.getElementById('studentSelect').value;
    const courseId = document.getElementById('courseSelect').value;
    const comment = document.getElementById('comment').value;
    
    try {
        const response = await fetch(`${API_URL}/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                student_id: studentId,
                course_id: courseId,
                comment: comment
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Hide form
            document.getElementById('feedbackForm').parentElement.style.display = 'none';
            
            // Show result
            displayResult(result.data, result.queries);
        } else {
            showAlert(result.message || 'Error submitting feedback', 'error');
        }
    } catch (error) {
        console.error('Error submitting feedback:', error);
        showAlert('Error submitting feedback. Please try again.', 'error');
    }
});

// Display submission result
function displayResult(data, queries) {
    const resultCard = document.getElementById('resultCard');
    const resultContent = document.getElementById('resultContent');
    const sqlQueries = document.getElementById('sqlQueries');
    
    // Get sentiment badge class
    let badgeClass = 'badge-neutral';
    if (data.sentiment === 'Positive') badgeClass = 'badge-positive';
    if (data.sentiment === 'Negative') badgeClass = 'badge-negative';
    
    resultContent.innerHTML = `
        <div style="background: var(--bg-color); padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem;">
            <h3 style="margin-bottom: 1rem;">Feedback Details</h3>
            <p><strong>Student:</strong> ${data.student_name}</p>
            <p><strong>Course:</strong> ${data.course_code} - ${data.course_name}</p>
            <p><strong>Comment:</strong> ${data.comment}</p>
            <p><strong>Submitted:</strong> ${new Date(data.timestamp).toLocaleString()}</p>
        </div>
        
        <div style="background: #f0fdf4; padding: 1.5rem; border-radius: 8px; border: 2px solid #86efac;">
            <h3 style="margin-bottom: 1rem; color: #166534;">🤖 SQL Sentiment Analysis Result</h3>
            <p><strong>Sentiment:</strong> <span class="badge ${badgeClass}">${data.sentiment}</span></p>
            <p><strong>Confidence Score:</strong> ${data.confidence_score}%</p>
            <p style="font-size: 0.875rem; color: #166534; margin-top: 1rem;">
                ✨ This sentiment was automatically calculated using SQL stored functions and triggers!
            </p>
        </div>
    `;
    
    // Display SQL queries
    sqlQueries.textContent = `
INSERT Query:
${queries.insert}

SELECT Query (with JOINs):
${queries.select}

Triggered SQL Function:
analyze_sentiment(comment_text)
calculate_confidence(comment_text)
    `;
    
    resultCard.style.display = 'block';
    resultCard.scrollIntoView({ behavior: 'smooth' });
}

// Show alert message
function showAlert(message, type) {
    const alertContainer = document.getElementById('alertContainer');
    const alertClass = type === 'error' ? 'alert-error' : 'alert-success';
    
    alertContainer.innerHTML = `
        <div class="alert ${alertClass}">
            ${message}
        </div>
    `;
    
    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 5000);
}
