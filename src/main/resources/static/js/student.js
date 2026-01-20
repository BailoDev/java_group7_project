let editingStudentId = null;

// Load all students
async function loadStudents() {
    if (!currentUser) {
        showToast('Please login to view students', 'error');
        return;
    }
    
    try {
        const students = await apiRequest('/students');
        const tbody = document.getElementById('studentsTableBody');
        
        if (!students || students.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 2rem;">
                        <i class="fas fa-users-slash" style="font-size: 2rem; color: #95a5a6; margin-bottom: 1rem;"></i>
                        <p>No students found. Add your first student!</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = students.map(student => `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.department}</td>
                <td>
                    <button onclick="editStudent(${student.id})" class="btn-secondary" style="margin-right: 0.5rem;">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button onclick="deleteStudent(${student.id})" class="btn-danger">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        showToast('Error loading students: ' + error.message, 'error');
    }
}

// Show add/edit student form
function addNewStudent() {
    editingStudentId = null;
    const formContainer = document.getElementById('studentForm');
    
    formContainer.innerHTML = `
        <h3><i class="fas fa-user-plus"></i> ${editingStudentId ? 'Edit' : 'Add'} Student</h3>
        <form onsubmit="saveStudent(event)">
            <div class="form-group">
                <label for="studentName">Name:</label>
                <input type="text" id="studentName" required 
                       placeholder="Enter student name">
            </div>
            <div class="form-group">
                <label for="studentEmail">Email:</label>
                <input type="email" id="studentEmail" required 
                       placeholder="Enter student email">
            </div>
            <div class="form-group">
                <label for="studentDepartment">Department:</label>
                <input type="text" id="studentDepartment" required 
                       placeholder="Enter department">
            </div>
            <div class="form-buttons">
                <button type="submit" class="btn-primary">
                    <i class="fas fa-save"></i> ${editingStudentId ? 'Update' : 'Save'} Student
                </button>
                <button type="button" onclick="cancelEdit()" class="btn-secondary">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </form>
    `;
    
    formContainer.style.display = 'block';
}

// Edit student
async function editStudent(id) {
    if (!currentUser) {
        showToast('Please login to edit students', 'error');
        return;
    }
    
    try {
        const student = await apiRequest(`/students/${id}`);
        editingStudentId = id;
        
        const formContainer = document.getElementById('studentForm');
        formContainer.innerHTML = `
            <h3><i class="fas fa-user-edit"></i> Edit Student</h3>
            <form onsubmit="saveStudent(event)">
                <div class="form-group">
                    <label for="studentName">Name:</label>
                    <input type="text" id="studentName" required 
                           value="${student.name}">
                </div>
                <div class="form-group">
                    <label for="studentEmail">Email:</label>
                    <input type="email" id="studentEmail" required 
                           value="${student.email}">
                </div>
                <div class="form-group">
                    <label for="studentDepartment">Department:</label>
                    <input type="text" id="studentDepartment" required 
                           value="${student.department}">
                </div>
                <div class="form-buttons">
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-save"></i> Update Student
                    </button>
                    <button type="button" onclick="cancelEdit()" class="btn-secondary">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
            </form>
        `;
        
        formContainer.style.display = 'block';
    } catch (error) {
        showToast('Error loading student: ' + error.message, 'error');
    }
}

// Save student
async function saveStudent(event) {
    event.preventDefault();
    
    if (!currentUser) {
        showToast('Please login to save students', 'error');
        return;
    }
    
    const student = {
        name: document.getElementById('studentName').value,
        email: document.getElementById('studentEmail').value,
        department: document.getElementById('studentDepartment').value
    };
    
    try {
        if (editingStudentId) {
            // Update existing student
            await apiRequest(`/students/${editingStudentId}`, 'PUT', student);
            showToast('Student updated successfully!', 'success');
        } else {
            // Create new student
            await apiRequest('/students', 'POST', student);
            showToast('Student created successfully!', 'success');
        }
        
        // Hide form and reload students
        document.getElementById('studentForm').style.display = 'none';
        loadStudents();
        loadDashboardStats();
    } catch (error) {
        showToast('Error saving student: ' + error.message, 'error');
    }
}

// Delete student
async function deleteStudent(id) {
    if (!currentUser) {
        showToast('Please login to delete students', 'error');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this student?')) {
        return;
    }
    
    try {
        await apiRequest(`/students/${id}`, 'DELETE');
        showToast('Student deleted successfully!', 'success');
        loadStudents();
        loadDashboardStats();
    } catch (error) {
        showToast('Error deleting student: ' + error.message, 'error');
    }
}

// Cancel edit
function cancelEdit() {
    document.getElementById('studentForm').style.display = 'none';
    editingStudentId = null;
}