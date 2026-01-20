let editingEnrollmentId = null;

// Load all enrollments
async function loadEnrollments() {
    if (!currentUser) {
        showToast('Please login to view enrollments', 'error');
        return;
    }
    
    try {
        const enrollments = await apiRequest('/enrollments');
        const tbody = document.getElementById('enrollmentsTableBody');
        
        if (!enrollments || enrollments.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem;">
                        <i class="fas fa-clipboard-list" style="font-size: 2rem; color: #95a5a6; margin-bottom: 1rem;"></i>
                        <p>No enrollments found. Create your first enrollment!</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        // We need to fetch student and course names
        // This is simplified - in a real app, you might want to optimize this
        const enrichedEnrollments = await Promise.all(
            enrollments.map(async (enrollment) => {
                try {
                    const student = await apiRequest(`/students/${enrollment.student.id}`);
                    const course = await apiRequest(`/courses/${enrollment.course.id}`);
                    return {
                        ...enrollment,
                        studentName: student.name,
                        courseName: course.courseName
                    };
                } catch (error) {
                    return {
                        ...enrollment,
                        studentName: 'Unknown',
                        courseName: 'Unknown'
                    };
                }
            })
        );
        
        tbody.innerHTML = enrichedEnrollments.map(enrollment => `
            <tr>
                <td>${enrollment.id}</td>
                <td>${enrollment.studentName}</td>
                <td>${enrollment.courseName}</td>
                <td>${new Date(enrollment.enrollmentDate).toLocaleDateString()}</td>
                <td>${enrollment.grade || 'Not Graded'}</td>
                <td>
                    <button onclick="editEnrollment(${enrollment.id})" class="btn-secondary" style="margin-right: 0.5rem;">
                        <i class="fas fa-edit"></i> Edit Grade
                    </button>
                    <button onclick="deleteEnrollment(${enrollment.id})" class="btn-danger">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        showToast('Error loading enrollments: ' + error.message, 'error');
    }
}

// Show add/edit enrollment form
async function addNewEnrollment() {
    if (!currentUser) {
        showToast('Please login to create enrollments', 'error');
        return;
    }
    
    editingEnrollmentId = null;
    const formContainer = document.getElementById('enrollmentForm');
    
    try {
        // Load students and courses for dropdowns
        const [students, courses] = await Promise.all([
            apiRequest('/students'),
            apiRequest('/courses')
        ]);
        
        formContainer.innerHTML = `
            <h3><i class="fas fa-user-graduate"></i> ${editingEnrollmentId ? 'Edit' : 'New'} Enrollment</h3>
            <form onsubmit="saveEnrollment(event)">
                <div class="form-group">
                    <label for="studentSelect">Student:</label>
                    <select id="studentSelect" required>
                        <option value="">Select a student</option>
                        ${students.map(student => `
                            <option value="${student.id}">${student.name} (${student.email})</option>
                        `).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="courseSelect">Course:</label>
                    <select id="courseSelect" required>
                        <option value="">Select a course</option>
                        ${courses.map(course => `
                            <option value="${course.id}">${course.courseCode} - ${course.courseName}</option>
                        `).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="enrollmentGrade">Grade (Optional):</label>
                    <select id="enrollmentGrade">
                        <option value="">Not Graded</option>
                        <option value="A">A</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B">B</option>
                        <option value="B-">B-</option>
                        <option value="C+">C+</option>
                        <option value="C">C</option>
                        <option value="C-">C-</option>
                        <option value="D+">D+</option>
                        <option value="D">D</option>
                        <option value="F">F</option>
                        <option value="W">W (Withdrawn)</option>
                        <option value="I">I (Incomplete)</option>
                    </select>
                </div>
                <div class="form-buttons">
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-save"></i> ${editingEnrollmentId ? 'Update' : 'Create'} Enrollment
                    </button>
                    <button type="button" onclick="cancelEnrollmentEdit()" class="btn-secondary">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
            </form>
        `;
        
        formContainer.style.display = 'block';
    } catch (error) {
        showToast('Error loading form data: ' + error.message, 'error');
    }
}

// Edit enrollment
async function editEnrollment(id) {
    if (!currentUser) {
        showToast('Please login to edit enrollments', 'error');
        return;
    }
    
    try {
        const enrollment = await apiRequest(`/enrollments/${id}`);
        editingEnrollmentId = id;
        
        const [students, courses] = await Promise.all([
            apiRequest('/students'),
            apiRequest('/courses')
        ]);
        
        const formContainer = document.getElementById('enrollmentForm');
        formContainer.innerHTML = `
            <h3><i class="fas fa-user-edit"></i> Edit Enrollment Grade</h3>
            <form onsubmit="saveEnrollment(event)">
                <div class="form-group">
                    <label>Student:</label>
                    <input type="text" value="${enrollment.student.name}" readonly>
                </div>
                <div class="form-group">
                    <label>Course:</label>
                    <input type="text" value="${enrollment.course.courseName}" readonly>
                </div>
                <div class="form-group">
                    <label for="enrollmentGrade">Grade:</label>
                    <select id="enrollmentGrade">
                        <option value="">Not Graded</option>
                        <option value="A" ${enrollment.grade === 'A' ? 'selected' : ''}>A</option>
                        <option value="A-" ${enrollment.grade === 'A-' ? 'selected' : ''}>A-</option>
                        <option value="B+" ${enrollment.grade === 'B+' ? 'selected' : ''}>B+</option>
                        <option value="B" ${enrollment.grade === 'B' ? 'selected' : ''}>B</option>
                        <option value="B-" ${enrollment.grade === 'B-' ? 'selected' : ''}>B-</option>
                        <option value="C+" ${enrollment.grade === 'C+' ? 'selected' : ''}>C+</option>
                        <option value="C" ${enrollment.grade === 'C' ? 'selected' : ''}>C</option>
                        <option value="C-" ${enrollment.grade === 'C-' ? 'selected' : ''}>C-</option>
                        <option value="D+" ${enrollment.grade === 'D+' ? 'selected' : ''}>D+</option>
                        <option value="D" ${enrollment.grade === 'D' ? 'selected' : ''}>D</option>
                        <option value="F" ${enrollment.grade === 'F' ? 'selected' : ''}>F</option>
                        <option value="W" ${enrollment.grade === 'W' ? 'selected' : ''}>W (Withdrawn)</option>
                        <option value="I" ${enrollment.grade === 'I' ? 'selected' : ''}>I (Incomplete)</option>
                    </select>
                </div>
                <div class="form-buttons">
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-save"></i> Update Grade
                    </button>
                    <button type="button" onclick="cancelEnrollmentEdit()" class="btn-secondary">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
            </form>
        `;
        
        formContainer.style.display = 'block';
    } catch (error) {
        showToast('Error loading enrollment: ' + error.message, 'error');
    }
}

// Save enrollment
async function saveEnrollment(event) {
    event.preventDefault();
    
    if (!currentUser) {
        showToast('Please login to save enrollments', 'error');
        return;
    }
    
    const enrollment = {
        studentId: editingEnrollmentId ? null : parseInt(document.getElementById('studentSelect').value),
        courseId: editingEnrollmentId ? null : parseInt(document.getElementById('courseSelect').value),
        grade: document.getElementById('enrollmentGrade').value || null
    };
    
    try {
        if (editingEnrollmentId) {
            // Update existing enrollment (only grade)
            await apiRequest(`/enrollments/${editingEnrollmentId}`, 'PUT', { grade: enrollment.grade });
            showToast('Enrollment grade updated successfully!', 'success');
        } else {
            // Create new enrollment
            await apiRequest('/enrollments', 'POST', enrollment);
            showToast('Enrollment created successfully!', 'success');
        }
        
        // Hide form and reload enrollments
        document.getElementById('enrollmentForm').style.display = 'none';
        loadEnrollments();
        loadDashboardStats();
    } catch (error) {
        showToast('Error saving enrollment: ' + error.message, 'error');
    }
}

// Delete enrollment
async function deleteEnrollment(id) {
    if (!currentUser) {
        showToast('Please login to delete enrollments', 'error');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this enrollment?')) {
        return;
    }
    
    try {
        await apiRequest(`/enrollments/${id}`, 'DELETE');
        showToast('Enrollment deleted successfully!', 'success');
        loadEnrollments();
        loadDashboardStats();
    } catch (error) {
        showToast('Error deleting enrollment: ' + error.message, 'error');
    }
}

// Cancel edit
function cancelEnrollmentEdit() {
    document.getElementById('enrollmentForm').style.display = 'none';
    editingEnrollmentId = null;
}