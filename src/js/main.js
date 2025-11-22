import { getUsers, createUser, updateUser, deleteUser } from './api.js';
import { handleError, validateUserData, paginateArray } from './utils.js';

let allUsers = [];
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
        renderUsers();
    } catch (error) {
        handleError(error);
    }
}

// Setup event listeners
function setupEventListeners() {
    const userForm = document.getElementById('user-form');
    const searchInput = document.getElementById('search-input');

    userForm.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', handleSearch);
}

// Handle form submit (create or update)
async function handleFormSubmit(event) {
    event.preventDefault();

    const userId = document.getElementById('user-id').value;
    const name = document.getElementById('user-name').value;
    const email = document.getElementById('user-email').value;
    const phone = document.getElementById('user-phone').value;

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
        } else {
            // Create new user
            const newUser = await createUser(userData);
            newUser.id = allUsers.length > 0 ? Math.max(...allUsers.map(u => u.id)) + 1 : 1;
            allUsers.unshift(newUser);
        }

        renderUsers();
        resetForm();
    } catch (error) {
        handleError(error);
    }
}

// Handle search
function handleSearch(event) {
    const query = event.target.value.toLowerCase();
    currentPage = 1;
    renderUsers(query);
}

// Render users table
function renderUsers(searchQuery = '') {
    const tbody = document.querySelector('#user-table tbody');
    tbody.innerHTML = '';

    let filteredUsers = allUsers;
    if (searchQuery) {
        filteredUsers = allUsers.filter(user => 
            user.name.toLowerCase().includes(searchQuery)
        );
    }

    const paginatedUsers = paginateArray(filteredUsers, usersPerPage, currentPage);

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

    renderPagination(filteredUsers.length);
}

// Render pagination
function renderPagination(totalUsers) {
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';

    const totalPages = Math.ceil(totalUsers / usersPerPage);

    for (let i = 1; i <= totalPages; i++) {
        const button = document.createElement('button');
        button.textContent = i;
        button.className = i === currentPage ? 'active' : '';
        button.addEventListener('click', () => {
            currentPage = i;
            const searchQuery = document.getElementById('search-input').value.toLowerCase();
            renderUsers(searchQuery);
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
        isEditMode = true;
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
        renderUsers();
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
    isEditMode = false;
}