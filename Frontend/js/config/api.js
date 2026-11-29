
const API_BASE_URL = "http://localhost:8080";

const API = {
    LOGIN: `${API_BASE_URL}/api/auth/login`,
    REGISTER: `${API_BASE_URL}/api/users/register`,

    BOOKS: `${API_BASE_URL}/api/books`,

    USER_ISSUES: (userId) =>
        `${API_BASE_URL}/api/issues/user/${userId}`,

    ADMIN_ISSUES: `${API_BASE_URL}/api/issues`,

    ISSUE_BOOK: (bookId) =>
        `${API_BASE_URL}/api/issues/issue?bookId=${encodeURIComponent(bookId)}`,

    ADMIN_ISSUE_BOOK: (userId, bookId) =>
        `${API_BASE_URL}/api/issues/issue?userId=${encodeURIComponent(userId)}&bookId=${encodeURIComponent(bookId)}`,

    RETURN_BOOK: (issueId) =>
        `${API_BASE_URL}/api/issues/return/${issueId}`
};
