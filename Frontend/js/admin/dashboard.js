
document.addEventListener("DOMContentLoaded", () => {

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("userRole");
    const userName = localStorage.getItem("userName") || "Administrator";

    // Authentication check
    if (!token || !userId) {
        window.location.href = "../login.html";
        return;
    }

    // Admin authorization check
    if (!userRole || userRole.toUpperCase() !== "ADMIN") {
        window.location.href = "../user/dashboard.html";
        return;
    }

    // Display admin information
    document.getElementById("adminName").textContent = userName;
    document.getElementById("welcomeName").textContent = userName;
    document.getElementById("adminAvatar").textContent =
        userName.trim().charAt(0).toUpperCase() || "A";

    // Current date
    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    // Load dashboard data
    loadDashboard();

    // Refresh button
    document.getElementById("refreshButton").addEventListener("click", async () => {
        await loadDashboard();
        showToast("Dashboard refreshed.");
    });

    // Logout
    document.getElementById("logoutButton").addEventListener("click", logout);

});


function getAuthHeaders() {

    const token = localStorage.getItem("token");
    const tokenType = localStorage.getItem("tokenType") || "Bearer";

    return {
        "Authorization": `${tokenType} ${token}`,
        "Content-Type": "application/json"
    };
}


async function fetchData(url) {

    const response = await fetch(url, {
        method: "GET",
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    return await response.json();
}


function getArray(data, possibleKeys) {

    if (Array.isArray(data)) {
        return data;
    }

    for (const key of possibleKeys) {
        if (Array.isArray(data?.[key])) {
            return data[key];
        }
    }

    return [];
}


function setValue(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


function getBookTitle(book) {
    return book?.title || book?.bookTitle || "Untitled Book";
}


function getBookAuthor(book) {
    return book?.author || book?.bookAuthor || "Unknown Author";
}


function getIssueBook(issue) {

    if (issue?.book && typeof issue.book === "object") {
        return issue.book;
    }

    if (issue?.bookDetails && typeof issue.bookDetails === "object") {
        return issue.bookDetails;
    }

    return {
        title: issue?.bookTitle || issue?.title || "Book Issue",
        author: issue?.bookAuthor || issue?.author || "Unknown Author"
    };
}


function getIssueStatus(issue) {
    return String(issue?.status || "UNKNOWN").toUpperCase();
}


function isReturned(issue) {

    const status = getIssueStatus(issue);

    return ["RETURNED", "COMPLETED"].includes(status);
}


function getDateValue(item) {

    return item?.issueDate ||
           item?.issuedDate ||
           item?.createdAt ||
           item?.createdDate ||
           item?.date ||
           "";
}


function formatDate(value) {

    if (!value) {
        return "Date unavailable";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


async function loadDashboard() {

    setValue("totalBooks", "...");
    setValue("availableBooks", "...");
    setValue("totalIssues", "...");
    setValue("activeIssues", "...");
    setValue("returnedIssues", "...");
    setValue("totalCategories", "...");

    try {

        const [booksResult, issuesResult] = await Promise.allSettled([
            fetchData(API.BOOKS),
            fetchData(API.ADMIN_ISSUES)
        ]);

        let books = [];
        let issues = [];

        // Books
        if (booksResult.status === "fulfilled") {

            books = getArray(booksResult.value, [
                "content",
                "data",
                "books"
            ]);

            const totalBooks = books.length;

            const availableBooks = books.reduce((total, book) => {
                return total + (Number(book.availableQuantity) || 0);
            }, 0);

            const categories = new Set(
                books
                    .map(book => String(book.category || "").trim())
                    .filter(Boolean)
            );

            setValue("totalBooks", totalBooks);
            setValue("availableBooks", availableBooks);
            setValue("totalCategories", categories.size);

            renderRecentBooks(books);

        } else {

            console.error("Books API error:", booksResult.reason);

            setValue("totalBooks", "N/A");
            setValue("availableBooks", "N/A");
            setValue("totalCategories", "N/A");

            showListError("recentBooksList", "Unable to load books.");
        }


        // Issues
        if (issuesResult.status === "fulfilled") {

            issues = getArray(issuesResult.value, [
                "content",
                "data",
                "issues"
            ]);

            const returned = issues.filter(isReturned);

            const active = issues.filter(issue => !isReturned(issue));

            setValue("totalIssues", issues.length);
            setValue("activeIssues", active.length);
            setValue("returnedIssues", returned.length);

            renderRecentIssues(issues);

        } else {

            console.error("Issues API error:", issuesResult.reason);

            setValue("totalIssues", "N/A");
            setValue("activeIssues", "N/A");
            setValue("returnedIssues", "N/A");

            showListError("recentIssuesList", "Unable to load issue records.");
        }

    } catch (error) {

        console.error("Dashboard error:", error);

        showToast("Unable to load dashboard data.");

    }
}


// Recently added books

function renderRecentBooks(books) {

    const container = document.getElementById("recentBooksList");

    if (!books.length) {
        container.innerHTML = `
            <div class="empty-message">
                No books available.
            </div>
        `;
        return;
    }

    // Sort by ID as a practical fallback when no created date exists.
    const recentBooks = [...books]
        .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
        .slice(0, 5);

    container.innerHTML = recentBooks.map(book => {

        const title = escapeHTML(getBookTitle(book));
        const author = escapeHTML(getBookAuthor(book));
        const category = escapeHTML(book.category || "Uncategorized");

        return `
            <div class="recent-item">

                <div class="recent-item-icon">
                    <i class="fa-solid fa-book"></i>
                </div>

                <div class="recent-item-info">
                    <strong>${title}</strong>
                    <span>${author} · ${category}</span>
                </div>

                <span class="recent-status">
                    ${Number(book.availableQuantity) || 0} Available
                </span>

            </div>
        `;

    }).join("");
}


// Recent issue records

function renderRecentIssues(issues) {

    const container = document.getElementById("recentIssuesList");

    if (!issues.length) {
        container.innerHTML = `
            <div class="empty-message">
                No issue records available.
            </div>
        `;
        return;
    }

    const recentIssues = [...issues]
        .sort((a, b) => {
            const dateA = new Date(getDateValue(a) || 0).getTime();
            const dateB = new Date(getDateValue(b) || 0).getTime();

            return dateB - dateA;
        })
        .slice(0, 5);

    container.innerHTML = recentIssues.map(issue => {

        const book = getIssueBook(issue);

        const title = escapeHTML(getBookTitle(book));
        const status = getIssueStatus(issue);
        const date = formatDate(getDateValue(issue));

        return `
            <div class="recent-item">

                <div class="recent-item-icon">
                    <i class="fa-solid fa-book-bookmark"></i>
                </div>

                <div class="recent-item-info">
                    <strong>${title}</strong>
                    <span>${date}</span>
                </div>

                <span class="recent-status">
                    ${escapeHTML(status)}
                </span>

            </div>
        `;

    }).join("");
}


function showListError(elementId, message) {

    const container = document.getElementById(elementId);

    container.innerHTML = `
        <div class="empty-message">
            ${escapeHTML(message)}
        </div>
    `;
}


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


function showToast(message) {

    const toast = document.getElementById("adminToast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


function logout() {

    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    window.location.href = "../login.html";
}
