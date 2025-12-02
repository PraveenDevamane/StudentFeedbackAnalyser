const API_URL = 'http://localhost:3000/api';

// Check authentication
if (!sessionStorage.getItem('isAdmin')) {
    window.location.href = 'admin-login.html';
}

// Load all analytics on page load
document.addEventListener('DOMContentLoaded', () => {
    loadSentimentSummary();
    loadSentimentByCourse();
    loadCourseAnalytics();
    loadFeedbackTrend();
    loadTopCourses();
});

// Load sentiment summary and create pie chart
async function loadSentimentSummary() {
    try {
        const response = await fetch(`${API_URL}/analytics/sentiment-summary`);
        const result = await response.json();
        
        if (result.success) {
            createPieChart(result.data);
            
            // Display SQL query
            document.getElementById('sentimentQuery').innerHTML = `
                <strong>SQL Query Executed:</strong>
                <pre>${result.query}</pre>
            `;
        }
    } catch (error) {
        console.error('Error loading sentiment summary:', error);
    }
}

// Create sentiment pie chart
function createPieChart(data) {
    const ctx = document.getElementById('sentimentPieChart').getContext('2d');
    
    const labels = data.map(item => item.sentiment);
    const counts = data.map(item => item.total_count);
    const percentages = data.map(item => item.percentage);
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                label: 'Sentiment Distribution',
                data: counts,
                backgroundColor: [
                    '#10b981', // Positive - green
                    '#ef4444', // Negative - red
                    '#6b7280'  // Neutral - gray
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: {
                            size: 14
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const percentage = percentages[context.dataIndex];
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Load sentiment by course
async function loadSentimentByCourse() {
    try {
        const response = await fetch(`${API_URL}/analytics/sentiment-by-course`);
        const result = await response.json();
        
        if (result.success) {
            createCourseSentimentChart(result.data);
            
            // Display SQL query
            document.getElementById('courseQuery').innerHTML = `
                <strong>SQL Query Executed:</strong>
                <pre>${result.query}</pre>
            `;
        }
    } catch (error) {
        console.error('Error loading sentiment by course:', error);
    }
}

// Create course sentiment bar chart
function createCourseSentimentChart(data) {
    const ctx = document.getElementById('courseSentimentChart').getContext('2d');
    
    // Get unique courses
    const courses = [...new Set(data.map(item => item.course_code))];
    
    // Prepare datasets
    const positiveData = courses.map(course => {
        const item = data.find(d => d.course_code === course && d.sentiment === 'Positive');
        return item ? item.count : 0;
    });
    
    const negativeData = courses.map(course => {
        const item = data.find(d => d.course_code === course && d.sentiment === 'Negative');
        return item ? item.count : 0;
    });
    
    const neutralData = courses.map(course => {
        const item = data.find(d => d.course_code === course && d.sentiment === 'Neutral');
        return item ? item.count : 0;
    });
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: courses,
            datasets: [
                {
                    label: 'Positive',
                    data: positiveData,
                    backgroundColor: '#10b981'
                },
                {
                    label: 'Negative',
                    data: negativeData,
                    backgroundColor: '#ef4444'
                },
                {
                    label: 'Neutral',
                    data: neutralData,
                    backgroundColor: '#6b7280'
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                x: {
                    stacked: false
                },
                y: {
                    stacked: false,
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Load course analytics table
async function loadCourseAnalytics() {
    try {
        const response = await fetch(`${API_URL}/analytics/course-analytics`);
        const result = await response.json();
        
        if (result.success) {
            displayCourseAnalytics(result.data, result.query);
        }
    } catch (error) {
        console.error('Error loading course analytics:', error);
    }
}

// Display course analytics table
function displayCourseAnalytics(data, query) {
    const container = document.getElementById('courseAnalyticsTable');
    
    const tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Instructor</th>
                        <th>Total Feedback</th>
                        <th>Positive</th>
                        <th>Negative</th>
                        <th>Neutral</th>
                        <th>Avg Confidence</th>
                        <th>Positive %</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map(course => `
                        <tr>
                            <td><strong>${course.course_code}</strong></td>
                            <td>${course.course_name}</td>
                            <td>${course.instructor_name}</td>
                            <td>${course.total_feedback}</td>
                            <td><span class="badge badge-positive">${course.positive_count}</span></td>
                            <td><span class="badge badge-negative">${course.negative_count}</span></td>
                            <td><span class="badge badge-neutral">${course.neutral_count}</span></td>
                            <td>${course.avg_confidence || 0}%</td>
                            <td><strong>${course.positive_percentage || 0}%</strong></td>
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

// Load feedback trend
async function loadFeedbackTrend() {
    try {
        const response = await fetch(`${API_URL}/analytics/feedback-trend`);
        const result = await response.json();
        
        if (result.success) {
            createTrendChart(result.data);
            
            // Display SQL query
            document.getElementById('trendQuery').innerHTML = `
                <strong>SQL Query Executed:</strong>
                <pre>${result.query}</pre>
            `;
        }
    } catch (error) {
        console.error('Error loading feedback trend:', error);
    }
}

// Create trend line chart
function createTrendChart(data) {
    const ctx = document.getElementById('trendChart').getContext('2d');
    
    // Reverse data to show oldest first
    data.reverse();
    
    const dates = data.map(item => new Date(item.date).toLocaleDateString());
    const positive = data.map(item => item.positive);
    const negative = data.map(item => item.negative);
    const neutral = data.map(item => item.neutral);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                {
                    label: 'Positive',
                    data: positive,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.3
                },
                {
                    label: 'Negative',
                    data: negative,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.3
                },
                {
                    label: 'Neutral',
                    data: neutral,
                    borderColor: '#6b7280',
                    backgroundColor: 'rgba(107, 114, 128, 0.1)',
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Load top courses
async function loadTopCourses() {
    try {
        const response = await fetch(`${API_URL}/analytics/top-courses`);
        const result = await response.json();
        
        if (result.success) {
            displayTopCourses(result.data, result.query);
        }
    } catch (error) {
        console.error('Error loading top courses:', error);
    }
}

// Display top courses table
function displayTopCourses(data, query) {
    const container = document.getElementById('topCoursesTable');
    
    if (data.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Not enough data available (minimum 3 feedback per course required)</p>';
        return;
    }
    
    const tableHTML = `
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Instructor</th>
                        <th>Total Feedback</th>
                        <th>Positive Count</th>
                        <th>Positive Rate</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.map((course, index) => `
                        <tr>
                            <td><strong>#${index + 1}</strong></td>
                            <td>${course.course_code}</td>
                            <td>${course.course_name}</td>
                            <td>${course.instructor_name}</td>
                            <td>${course.total_feedback}</td>
                            <td><span class="badge badge-positive">${course.positive_count}</span></td>
                            <td><strong style="color: var(--secondary-color);">${course.positive_rate}%</strong></td>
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

// Logout function
function logout() {
    sessionStorage.clear();
    window.location.href = 'index.html';
}
