const apiUrl = 'https://jsonplaceholder.typicode.com/users';

export const getUsers = async () => {
    try {
        const response = await axios.get(apiUrl);
        return response.data;
    } catch (error) {
        console.error('Error fetching users:', error);
        throw error;
    }
};

export const createUser = async (user) => {
    try {
        const response = await axios.post(apiUrl, user);
        return response.data;
    } catch (error) {
        console.error('Error creating user:', error);
        throw error;
    }
};

export const updateUser = async (userId, user) => {
    try {
        const response = await axios.put(`${apiUrl}/${userId}`, user);
        return response.data;
    } catch (error) {
        console.error('Error updating user:', error);
        throw error;
    }
};

export const deleteUser = async (userId) => {
    try {
        await axios.delete(`${apiUrl}/${userId}`);
        return userId;
    } catch (error) {
        console.error('Error deleting user:', error);
        throw error;
    }
};