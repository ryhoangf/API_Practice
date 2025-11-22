export function handleError(error) {
    console.error('Error:', error);
    alert(`Error: ${error.message}`);
}

export function validateUserData(userData) {
    if (!userData.name || !userData.email || !userData.phone) {
        alert('Please fill in all fields');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
        alert('Please enter a valid email address');
        return false;
    }
    
    return true;
}

export function paginateArray(array, itemsPerPage, currentPage) {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return array.slice(startIndex, endIndex);
}