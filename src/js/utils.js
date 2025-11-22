const handleError = (error) => {
    console.error('An error occurred:', error);
    alert('An error occurred. Please try again later.');
};

const validateUserData = (userData) => {
    const { name, email } = userData;
    if (!name || !email) {
        alert('Name and email are required fields.');
        return false;
    }
    return true;
};

const paginateArray = (array, pageSize, pageNumber) => {
    return array.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
};

export { handleError, validateUserData, paginateArray };