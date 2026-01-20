let editingCourseId = null;

// Load all courses
async function loadCourses() {
    if (!currentUser) {
        showToast('Please login to view courses', 'error');
        return;
    }
    
    try {
        const courses = await apiRequest('/courses');
        const tbody = document.getElementById('coursesTableBody');
        
        if (!courses || courses.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 2rem;">
                        <i class="fas fa-book" style="font-size: 2rem; color: #95a5a6; margin-bottom: 1rem;"></i>
                        <p>No courses found. Add your first course!</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = courses.map(course => `
            <tr>
                <td>${course.id}</td>
                <td>${course.courseCode}</td>
                <td>${course.courseName}</td>
                <td>${course.creditHours}</td>
                <td>
                    <button onclick="editCourse(${course.id})" class="btn-secondary" style="margin-right: 0.5rem;">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button onclick="deleteCourse(${course.id})" class="btn-danger">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        showToast('Error loading courses: ' + error.message, 'error');
    }
}

// Show add/edit course form
function addNewCourse() {
    editingCourseId = null;
    const formContainer = document.getElementById('courseForm');
    
    formContainer.innerHTML = `
        <h3><i class="fas fa-book-medical"></i> ${editingCourseId ? 'Edit' : 'Add'} Course</h3>
        <form onsubmit="saveCourse(event)">
            <div class="form-group">
                <label for="courseName">Course Name:</label>
                <input type="text" id="courseName" required 
                       placeholder="Enter course name">
            </div>
            <div class="form-group">
                <label for="courseCode">Course Code:</label>
                <input type="text" id="courseCode" required 
                       placeholder="Enter course code (e.g., CS101)" 
                       pattern="^[A-Z]{2,4}[0-9]{3}$"
                       title="Course code must be 2-4 letters followed by 3 digits">
            </div>
            <div class="form-group">
                <label for="creditHours">Credit Hours:</label>
                <input type="number" id="creditHours" required 
                       min="1" max="6" value="3">
            </div>
            <div class="form-buttons">
                <button type="submit" class="btn-primary">
                    <i class="fas fa-save"></i> ${editingCourseId ? 'Update' : 'Save'} Course
                </button>
                <button type="button" onclick="cancelCourseEdit()" class="btn-secondary">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </form>
    `;
    
    formContainer.style.display = 'block';
}

// Edit course
async function editCourse(id) {
    if (!currentUser) {
        showToast('Please login to edit courses', 'error');
        return;
    }
    
    try {
        const course = await apiRequest(`/courses/${id}`);
        editingCourseId = id;
        
        const formContainer = document.getElementById('courseForm');
        formContainer.innerHTML = `
            <h3><i class="fas fa-book-open"></i> Edit Course</h3>
            <form onsubmit="saveCourse(event)">
                <div class="form-group">
                    <label for="courseName">Course Name:</label>
                    <input type="text" id="courseName" required 
                           value="${course.courseName}">
                </div>
                <div class="form-group">
                    <label for="courseCode">Course Code:</label>
                    <input type="text" id="courseCode" required 
                           value="${course.courseCode}"
                           pattern="^[A-Z]{2,4}[0-9]{3}$"
                           title="Course code must be 2-4 letters followed by 3 digits">
                </div>
                <div class="form-group">
                    <label for="creditHours">Credit Hours:</label>
                    <input type="number" id="creditHours" required 
                           min="1" max="6" value="${course.creditHours}">
                </div>
                <div class="form-buttons">
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-save"></i> Update Course
                    </button>
                    <button type="button" onclick="cancelCourseEdit()" class="btn-secondary">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
            </form>
        `;
        
        formContainer.style.display = 'block';
    } catch (error) {
        showToast('Error loading course: ' + error.message, 'error');
    }
}

// Save course
async function saveCourse(event) {
    event.preventDefault();
    
    if (!currentUser) {
        showToast('Please login to save courses', 'error');
        return;
    }
    
    const course = {
        courseName: document.getElementById('courseName').value,
        courseCode: document.getElementById('courseCode').value,
        creditHours: parseInt(document.getElementById('creditHours').value)
    };
    
    try {
        if (editingCourseId) {
            // Update existing course
            await apiRequest(`/courses/${editingCourseId}`, 'PUT', course);
            showToast('Course updated successfully!', 'success');
        } else {
            // Create new course
            await apiRequest('/courses', 'POST', course);
            showToast('Course created successfully!', 'success');
        }
        
        // Hide form and reload courses
        document.getElementById('courseForm').style.display = 'none';
        loadCourses();
        loadDashboardStats();
    } catch (error) {
        showToast('Error saving course: ' + error.message, 'error');
    }
}

// Delete course
async function deleteCourse(id) {
    if (!currentUser) {
        showToast('Please login to delete courses', 'error');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this course?')) {
        return;
    }
    
    try {
        await apiRequest(`/courses/${id}`, 'DELETE');
        showToast('Course deleted successfully!', 'success');
        loadCourses();
        loadDashboardStats();
    } catch (error) {
        showToast('Error deleting course: ' + error.message, 'error');
    }
}

// Cancel edit
function cancelCourseEdit() {
    document.getElementById('courseForm').style.display = 'none';
    editingCourseId = null;
}