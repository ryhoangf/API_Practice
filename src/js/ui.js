const userTable = document.getElementById('user-table');
const userForm = document.getElementById('user-form');
const searchInput = document.getElementById('search-input');
const paginationContainer = document.getElementById('pagination');

let users = [];
let currentPage = 1;
const usersPerPage = 5;

export const renderUsers = (userList) => {
    userTable.innerHTML = '';
    userList.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>
                <button onclick="editUser(${user.id})">Edit</button>
                <button onclick="deleteUser(${user.id})">Delete</button>
            </td>
        `;
        userTable.appendChild(row);
    });
};

export const updateUserForm = (user) => {
    userForm.elements['id'].value = user.id;
    userForm.elements['name'].value = user.name;
    userForm.elements['email'].value = user.email;
};

export const clearUserForm = () => {
    userForm.reset();
};

export const displayPagination = (totalUsers) => {
    paginationContainer.innerHTML = '';
    const totalPages = Math.ceil(totalUsers / usersPerPage);
    for (let i = 1; i <= totalPages; i++) {
        const pageButton = document.createElement('button');
        pageButton.innerText = i;
        pageButton.onclick = () => {
            currentPage = i;
            paginateUsers();
        };
        paginationContainer.appendChild(pageButton);
    }
};

export const paginateUsers = () => {
    const start = (currentPage - 1) * usersPerPage;
    const end = start + usersPerPage;
    const paginatedUsers = users.slice(start, end);
    renderUsers(paginatedUsers);
    displayPagination(users.length);
};

export const searchUsers = (query) => {
    const filteredUsers = users.filter(user => user.name.toLowerCase().includes(query.toLowerCase()));
    renderUsers(filteredUsers);
};