// Authentication state
let currentUser = null;
let authToken = null;

// DOM Elements
const loginModal = document.getElementById('loginModal');
const authInfo = document.getElementById('authInfo');

// API Base URL
const API_BASE = 'http://localhost:8080/api';

// Check API status on load
window.addEventListener('DOMContentLoaded', async () => {
    checkApiStatus();
    loadDashboardStats();
});

// Show/Hide sections
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all nav items
    document.querySelectorAll('.sidebar li').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Activate corresponding nav item
    document.querySelector(`.sidebar li[onclick*="${sectionId}"]`).classList.add('active');
    
    // Load data for the section
    switch(sectionId) {
        case 'students':
            loadStudents();
            break;
        case 'courses':
            loadCourses();
            break;
        case 'enrollments':
            loadEnrollments();
            break;
        case 'dashboard':
            loadDashboardStats();
            break;
    }
}

// Login functions
function login() {
    loginModal.style.display = 'block';
}

function closeModal() {
    loginModal.style.display = 'none';
}

async function performLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.querySelector('input[name="role"]:checked').value;
    
    if (!username || !password) {
        alert('Please enter username and password');
        return;
    }
    
    try {
        // For demo purposes, we'll use hardcoded credentials
        // In a real app, you would call your login API endpoint
        const credentials = {
            admin: { username: 'admin', password: 'admin123' },
            instructor: { username: 'instructor', password: 'instructor123' },
            student: { username: 'student', password: 'student123' }
        };
        
        const expected = credentials[role];
        
        if (username === expected.username && password === expected.password) {
            currentUser = {
                username,
                role: role.toUpperCase()
            };
            
            // Create Basic Auth token
            authToken = btoa(`${username}:${password}`);
            
            // Update UI
            authInfo.innerHTML = `
                <i class="fas fa-user"></i>
                <span>${username} (${role.toUpperCase()})</span>
                <button onclick="logout()" class="btn-login">Logout</button>
            `;
            
            closeModal();
            showToast('Login successful!', 'success');
            loadDashboardStats();
        } else {
            throw new Error('Invalid credentials');
        }
    } catch (error) {
        showToast('Login failed: ' + error.message, 'error');
    }
}

function logout() {
    currentUser = null;
    authToken = null;
    authInfo.innerHTML = `
        <i class="fas fa-user"></i>
        <span>Not Authenticated</span>
        <button onclick="login()" class="btn-login">Login</button>
    `;
    showToast('Logged out successfully', 'info');
}

// API Helper Functions
async function apiRequest(endpoint, method = 'GET', data = null) {
    const headers = {
        'Content-Type': 'application/json',
    };
    
    // Add Authorization header if authenticated
    if (authToken) {
        headers['Authorization'] = `Basic ${authToken}`;
    }
    
    const config = {
        method,
        headers,
    };
    
    if (data && method !== 'GET') {
        config.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, config);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }
        
        if (response.status === 204) { // No content
            return null;
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

// Check API Status
async function checkApiStatus() {
    try {
        const response = await fetch(`${API_BASE}/public/hello`);
        const statusElement = document.getElementById('apiStatus');
        
        if (response.ok) {
            statusElement.textContent = 'Online';
            statusElement.className = 'status-online';
        } else {
            statusElement.textContent = 'Offline';
            statusElement.className = 'status-offline';
        }
    } catch (error) {
        document.getElementById('apiStatus').textContent = 'Offline';
        document.getElementById('apiStatus').className = 'status-offline';
    }
}

// Load Dashboard Stats
async function loadDashboardStats() {
    try {
        if (!currentUser) return;
        
        const [students, courses, enrollments] = await Promise.all([
            apiRequest('/students'),
            apiRequest('/courses'),
            apiRequest('/enrollments')
        ]);
        
        document.getElementById('studentCount').textContent = students?.length || 0;
        document.getElementById('courseCount').textContent = courses?.length || 0;
        document.getElementById('enrollmentCount').textContent = enrollments?.length || 0;
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Toast notifications
function showToast(message, type = 'info') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // Create toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    // Style the toast
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.padding = '1rem 2rem';
    toast.style.borderRadius = '5px';
    toast.style.color = 'white';
    toast.style.zIndex = '1000';
    toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    toast.style.animation = 'slideIn 0.3s ease-out';
    
    switch(type) {
        case 'success':
            toast.style.background = '#2ecc71';
            break;
        case 'error':
            toast.style.background = '#e74c3c';
            break;
        case 'info':
            toast.style.background = '#3498db';
            break;
    }
    
    document.body.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
    
    // Add animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target === loginModal) {
        closeModal();
    }
};

// Initialize with dashboard
showSection('dashboard');