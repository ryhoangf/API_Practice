import { getUsers, createUser, updateUser, deleteUser } from './api.js';
import { handleError, validateUserData, paginateArray } from './utils.js';

let allUsers = [];
let filteredUsers = [];
let currentPage = 1;
const usersPerPage = 5;
let isEditMode = false;

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
    await loadUsers();
    setupEventListeners();
});

// Load users from API
async function loadUsers() {
    try {
        allUsers = await getUsers();
        filteredUsers = [...allUsers];
        renderUsers();
    } catch (error) {
        handleError(error);
    }
}

// Setup event listeners
function setupEventListeners() {
    const userForm = document.getElementById('user-form');
    const searchInput = document.getElementById('search-input');
    const cancelButton = document.getElementById('cancel-button');

    userForm.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', handleSearch);
    cancelButton.addEventListener('click', resetForm);
}

// Handle form submit (create or update)
async function handleFormSubmit(event) {
    event.preventDefault();

    const userId = document.getElementById('user-id').value;
    const name = document.getElementById('user-name').value.trim();
    const email = document.getElementById('user-email').value.trim();
    const phone = document.getElementById('user-phone').value.trim();

    const userData = { name, email, phone };

    if (!validateUserData(userData)) {
        return;
    }

    try {
        if (isEditMode && userId) {
            // Update existing user
            const updatedUser = await updateUser(userId, userData);
            const index = allUsers.findIndex(u => u.id == userId);
            if (index !== -1) {
                allUsers[index] = { ...allUsers[index], ...updatedUser };
            }
            alert('User updated successfully!');
        } else {
            // Create new user
            const newUser = await createUser(userData);
            newUser.id = allUsers.length > 0 ? Math.max(...allUsers.map(u => u.id)) + 1 : 1;
            allUsers.unshift(newUser);
            alert('User created successfully!');
        }

        filteredUsers = [...allUsers];
        renderUsers();
        resetForm();
    } catch (error) {
        handleError(error);
    }
}

// Handle search
function handleSearch(event) {
    const query = event.target.value.toLowerCase().trim();
    currentPage = 1;

    if (query === '') {
        filteredUsers = [...allUsers];
    } else {
        filteredUsers = allUsers.filter(user => 
            user.name.toLowerCase().includes(query)
        );
    }

    renderUsers();
}

// Render users table
function renderUsers() {
    const tbody = document.querySelector('#user-table tbody');
    tbody.innerHTML = '';

    const paginatedUsers = paginateArray(filteredUsers, usersPerPage, currentPage);

    if (paginatedUsers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No users found</td></tr>';
        renderPagination();
        return;
    }

    paginatedUsers.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>
                <button onclick="window.editUserHandler(${user.id})">Edit</button>
                <button onclick="window.deleteUserHandler(${user.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });

    renderPagination();
}

// Render pagination
function renderPagination() {
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';

    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        const button = document.createElement('button');
        button.textContent = i;
        button.className = i === currentPage ? 'active' : '';
        button.addEventListener('click', () => {
            currentPage = i;
            renderUsers();
        });
        paginationContainer.appendChild(button);
    }
}

// Edit user
window.editUserHandler = function(userId) {
    const user = allUsers.find(u => u.id == userId);
    if (user) {
        document.getElementById('user-id').value = user.id;
        document.getElementById('user-name').value = user.name;
        document.getElementById('user-email').value = user.email;
        document.getElementById('user-phone').value = user.phone;
        document.getElementById('form-title').textContent = 'Edit User';
        document.getElementById('submit-button').textContent = 'Update User';
        document.getElementById('cancel-button').style.display = 'block';
        isEditMode = true;
        
        // Scroll to form
        document.getElementById('form-container').scrollIntoView({ behavior: 'smooth' });
    }
};

// Delete user
window.deleteUserHandler = async function(userId) {
    if (!confirm('Are you sure you want to delete this user?')) {
        return;
    }

    try {
        await deleteUser(userId);
        allUsers = allUsers.filter(u => u.id != userId);
        filteredUsers = filteredUsers.filter(u => u.id != userId);
        
        // Adjust current page if needed
        const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
        if (currentPage > totalPages && currentPage > 1) {
            currentPage = totalPages;
        }
        
        renderUsers();
        alert('User deleted successfully!');
    } catch (error) {
        handleError(error);
    }
};

// Reset form
function resetForm() {
    document.getElementById('user-form').reset();
    document.getElementById('user-id').value = '';
    document.getElementById('form-title').textContent = 'Add User';
    document.getElementById('submit-button').textContent = 'Add User';
    document.getElementById('cancel-button').style.display = 'none';
    isEditMode = false;
}