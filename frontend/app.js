const API_URL = "http://localhost:5000";
let deleteTargetId = null;

// ========== PARTICLES ==========
function createParticles() {
    const container = document.getElementById('particles');
    const colors = ['#a855f7', '#06b6d4', '#ec4899', '#f59e0b'];

    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 15 + 10) + 's';
        particle.style.animationDelay = (Math.random() * 10) + 's';
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.width = (Math.random() * 3 + 1) + 'px';
        particle.style.height = particle.style.width;
        container.appendChild(particle);
    }
}

// ========== TOAST NOTIFICATIONS ==========
function showToast(title, message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle'
    };

    toast.innerHTML = `
        <i class="fas ${icons[type]} toast-icon"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ========== MODAL ==========
function openDeleteModal(id) {
    deleteTargetId = id;
    document.getElementById('deleteModal').classList.add('show');
}

function closeModal() {
    document.getElementById('deleteModal').classList.remove('show');
    deleteTargetId = null;
}

async function confirmDelete() {
    if (!deleteTargetId) return;

    try {
        const response = await fetch(`${API_URL}/students/${deleteTargetId}`, {
            method: "DELETE"
        });

        if (response.ok) {
            showToast('Deleted!', 'Student has been removed successfully.', 'success');
            loadStudents();
        } else {
            showToast('Error!', 'Failed to delete student.', 'error');
        }
    } catch (error) {
        showToast('Error!', 'Network error occurred.', 'error');
        console.error(error);
    }

    closeModal();
}

// Close modal on overlay click
document.getElementById('deleteModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
});

// ========== STUDENT OPERATIONS ==========
function getAvatarColor(name) {
    const colors = [
        'linear-gradient(135deg, #a855f7, #7c3aed)',
        'linear-gradient(135deg, #06b6d4, #0891b2)',
        'linear-gradient(135deg, #ec4899, #db2777)',
        'linear-gradient(135deg, #f59e0b, #d97706)',
        'linear-gradient(135deg, #10b981, #059669)',
        'linear-gradient(135deg, #6366f1, #4f46e5)',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
}

async function loadStudents() {
    try {
        const response = await fetch(`${API_URL}/students`);
        const students = await response.json();

        // Update stats
        // document.getElementById("totalStudents").textContent = students.length;
        // document.getElementById("activeStudents").textContent = Math.floor(students.length * 0.7);
        // document.getElementById("newStudents").textContent = Math.min(students.length, 12);
        document.getElementById("showingCount").textContent = students.length;
        document.getElementById("totalCount").textContent = students.length;

        const tbody = document.getElementById("studentTable");
        const emptyState = document.getElementById("emptyState");

        if (students.length === 0) {
            tbody.innerHTML = "";
            emptyState.style.display = "block";
            return;
        }

        emptyState.style.display = "none";

        let html = "";
        students.forEach((student, index) => {
            const fullName = `${student.first_name} ${student.last_name}`;
            const initials = `${student.first_name[0]}${student.last_name[0]}`;
            const avatarStyle = getAvatarColor(fullName);

            html += `
            <tr style="animation: fadeInUp 0.5s ease-out ${index * 0.05}s both;">
                <td><span class="student-id">#${String(student.student_id).padStart(3, '0')}</span></td>
                <td>
                    <div class="student-cell">
                        <div class="student-avatar" style="background: ${avatarStyle}">${initials}</div>
                        <div class="student-info">
                            <span class="student-name">${fullName}</span>
                            <span class="student-id">ID: ${student.student_id}</span>
                        </div>
                    </div>
                </td>
                <td><span class="email-cell">${student.email}</span></td>
                <td>
                    <span class="status-badge status-active">
                        Active
                    </span>
                </td>
                <td>
                    <button class="action-btn edit" onclick="editStudent(
                        ${student.student_id},
                        '${student.first_name}',
                        '${student.last_name}',
                        '${student.email}'
                    )" title="Edit">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="action-btn delete" onclick="openDeleteModal(${student.student_id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
            `;
        });

        tbody.innerHTML = html;
    } catch (error) {
        showToast('Error!', 'Failed to load students.', 'error');
        console.error(error);
    }
}

async function addStudent() {
    const fname = document.getElementById("fname").value.trim();
    const lname = document.getElementById("lname").value.trim();
    const email = document.getElementById("email").value.trim();

    if (!fname || !lname || !email) {
        showToast('Warning!', 'Please fill in all fields.', 'warning');
        return;
    }

    const student = {
        first_name: fname,
        last_name: lname,
        email: email,
        birth_date: "2000-01-01",
        enrolled_date: "2025-01-01"
    };

    try {
        const response = await fetch(`${API_URL}/students`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(student)
        });

        if (response.ok) {
            showToast('Success!', 'Student added successfully.', 'success');
            clearForm();
            loadStudents();
        } else {
            showToast('Error!', 'Failed to add student.', 'error');
        }
    } catch (error) {
        showToast('Error!', 'Network error occurred.', 'error');
        console.error(error);
    }
}

function editStudent(id, fname, lname, email) {
    document.getElementById("studentId").value = id;
    document.getElementById("fname").value = fname;
    document.getElementById("lname").value = lname;
    document.getElementById("email").value = email;

    document.getElementById("formTitle").textContent = "Update Student";
    document.getElementById("addBtn").style.display = "none";
    document.getElementById("updateBtn").style.display = "inline-flex";

    // Scroll and highlight
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth', block: 'center' });

    const formCard = document.querySelector('.form-card');
    formCard.style.borderColor = 'var(--accent-purple)';
    formCard.style.boxShadow = '0 0 30px var(--accent-purple-glow)';
    setTimeout(() => {
        formCard.style.borderColor = '';
        formCard.style.boxShadow = '';
    }, 1500);
}

async function updateStudent() {
    const id = document.getElementById("studentId").value;
    const fname = document.getElementById("fname").value.trim();
    const lname = document.getElementById("lname").value.trim();
    const email = document.getElementById("email").value.trim();

    if (!fname || !lname || !email) {
        showToast('Warning!', 'Please fill in all fields.', 'warning');
        return;
    }

    const student = {
        first_name: fname,
        last_name: lname,
        email: email
    };

    try {
        const response = await fetch(`${API_URL}/students/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(student)
        });

        if (response.ok) {
            showToast('Success!', 'Student updated successfully.', 'success');
            clearForm();
            loadStudents();
        } else {
            showToast('Error!', 'Failed to update student.', 'error');
        }
    } catch (error) {
        showToast('Error!', 'Network error occurred.', 'error');
        console.error(error);
    }
}

function clearForm() {
    document.getElementById("studentId").value = "";
    document.getElementById("fname").value = "";
    document.getElementById("lname").value = "";
    document.getElementById("email").value = "";

    document.getElementById("formTitle").textContent = "Add New Student";
    document.getElementById("addBtn").style.display = "inline-flex";
    document.getElementById("updateBtn").style.display = "none";
}

// ========== THEME TOGGLE ==========
function toggleTheme() {
    // Placeholder for theme toggle functionality
    showToast('Info!', 'Theme toggle coming soon!', 'warning');
}

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    loadStudents();
});