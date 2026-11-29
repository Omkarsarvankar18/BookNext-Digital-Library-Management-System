

// BOOKNEXT - MANAGE CATEGORIES

const BOOKS_API = `${API_BASE_URL}/api/books`;

const token = localStorage.getItem("token");
const tokenType = localStorage.getItem("tokenType") || "Bearer";
const currentRole = (localStorage.getItem("userRole") || "").toUpperCase();

let allBooks = [];
let allCategories = [];

// AUTHENTICATION
if (!token) {
    window.location.href = "../login.html";
} else if (currentRole !== "ADMIN") {
    window.location.href = "../user/dashboard.html";
}

// ADMIN PROFILE
const adminName = localStorage.getItem("userName") || "Administrator";

document.getElementById("adminName").textContent = adminName;
document.getElementById("adminAvatar").textContent =
    adminName.charAt(0).toUpperCase();

// DATE
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

// HTML ESCAPE
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// EXTRACT BOOK ARRAY
function extractBooks(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.content)) return response.content;
    if (Array.isArray(response.data)) return response.data;
    if (Array.isArray(response.books)) return response.books;
    if (Array.isArray(response.results)) return response.results;

    return [];
}

// BOOK AVAILABILITY
function getAvailableQuantity(book) {
    const quantity = Number(
        book.availableQuantity ?? book.available ?? 0
    );

    return Number.isFinite(quantity) ? quantity : 0;
}

// CATEGORY ICONS
function getCategoryIcon(category) {
    const value = category.toLowerCase();

    if (value.includes("fiction")) return "fa-book-open";
    if (value.includes("program")) return "fa-code";
    if (value.includes("science")) return "fa-flask";
    if (value.includes("history")) return "fa-landmark";
    if (value.includes("finance")) return "fa-coins";
    if (value.includes("self")) return "fa-brain";
    if (value.includes("business")) return "fa-briefcase";
    if (value.includes("technology")) return "fa-microchip";
    if (value.includes("education")) return "fa-graduation-cap";
    if (value.includes("biography")) return "fa-user-pen";
    if (value.includes("art")) return "fa-palette";
    if (value.includes("health")) return "fa-heart-pulse";

    return "fa-layer-group";
}

// TOAST
function showToast(message) {
    const toast = document.getElementById("adminToast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// LOAD BOOKS
async function loadCategories() {
    const grid = document.getElementById("categoryGrid");

    grid.innerHTML = `
        <div class="category-loading">
            <i class="fa-solid fa-spinner fa-spin"></i>
            Loading categories...
        </div>
    `;

    try {
        const response = await fetch(BOOKS_API, {
            method: "GET",
            headers: {
                "Authorization": `${tokenType} ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error(
                `Access denied (${response.status}). Check your admin authorization.`
            );
        }

        if (!response.ok) {
            throw new Error(
                `Unable to load books. Server returned ${response.status}.`
            );
        }

        const result = await response.json();

        allBooks = extractBooks(result);

        buildCategories();
        updateStatistics();
        renderCategories();

    } catch (error) {
        console.error("Manage Categories Error:", error);

        grid.innerHTML = `
            <div class="category-empty">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p>${escapeHTML(error.message)}</p>
                <p>Please check whether the Books API is running.</p>
            </div>
        `;

        document.getElementById("totalCategories").textContent = "0";
        document.getElementById("totalCategoryBooks").textContent = "0";
        document.getElementById("totalAvailableBooks").textContent = "0";
        document.getElementById("categoryCount").textContent =
            "Unable to load categories";
    }
}

// BUILD UNIQUE CATEGORIES FROM BOOKS
function buildCategories() {
    const categoryMap = new Map();

    allBooks.forEach(book => {
        const categoryName = String(book.category || "").trim();

        if (!categoryName) return;

        const key = categoryName.toLowerCase();

        if (!categoryMap.has(key)) {
            categoryMap.set(key, {
                name: categoryName,
                books: []
            });
        }

        categoryMap.get(key).books.push(book);
    });

    allCategories = Array.from(categoryMap.values());

    allCategories.sort((a, b) =>
        a.name.localeCompare(b.name)
    );
}

// UPDATE STATISTICS
function updateStatistics() {
    const totalAvailable = allBooks.reduce(
        (total, book) => total + getAvailableQuantity(book),
        0
    );

    document.getElementById("totalCategories").textContent =
        allCategories.length;

    document.getElementById("totalCategoryBooks").textContent =
        allBooks.length;

    document.getElementById("totalAvailableBooks").textContent =
        totalAvailable;
}

// FILTER CATEGORIES
function getFilteredCategories() {
    const searchText = document
        .getElementById("searchCategories")
        .value.trim()
        .toLowerCase();

    const filter = document.getElementById("categoryFilter").value;

    return allCategories.filter(category => {
        const matchesSearch =
            category.name.toLowerCase().includes(searchText);

        const availableCount = category.books.reduce(
            (total, book) => total + getAvailableQuantity(book),
            0
        );

        let matchesAvailability = true;

        if (filter === "AVAILABLE") {
            matchesAvailability = availableCount > 0;
        } else if (filter === "UNAVAILABLE") {
            matchesAvailability = availableCount === 0;
        }

        return matchesSearch && matchesAvailability;
    });
}

// RENDER CATEGORY CARDS
function renderCategories() {
    const grid = document.getElementById("categoryGrid");
    const filteredCategories = getFilteredCategories();

    document.getElementById("categoryCount").textContent =
        `Showing ${filteredCategories.length} of ${allCategories.length} categories`;

    if (filteredCategories.length === 0) {
        grid.innerHTML = `
            <div class="category-empty">
                <i class="fa-solid fa-folder-open"></i>
                <p>No categories found.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filteredCategories.map((category, index) => {
        const totalBooks = category.books.length;

        const availableBooks = category.books.reduce(
            (total, book) => total + getAvailableQuantity(book),
            0
        );

        const unavailable = availableBooks === 0;

        return `
            <article class="category-card">

                <div class="category-card-top">
                    <div class="category-card-icon">
                        <i class="fa-solid ${getCategoryIcon(category.name)}"></i>
                    </div>

                    <span class="category-card-count">
                        ${totalBooks} ${totalBooks === 1 ? "Book" : "Books"}
                    </span>
                </div>

                <h3>${escapeHTML(category.name)}</h3>

                <p>
                    ${availableBooks} available
                    ${availableBooks === 1 ? "copy" : "copies"}
                </p>

                <div class="category-card-bottom">

                    <span class="category-availability ${unavailable ? "none" : ""}">
                        <i class="fa-solid ${unavailable ? "fa-circle-minus" : "fa-circle-check"}"></i>
                        ${unavailable ? "Currently unavailable" : "Available"}
                    </span>

                    <button
                        class="category-view-button"
                        data-category-index="${index}"
                    >
                        View Books
                        <i class="fa-solid fa-arrow-right"></i>
                    </button>

                </div>

            </article>
        `;
    }).join("");
}

// OPEN CATEGORY BOOKS
function openCategoryBooks(index) {
    const filteredCategories = getFilteredCategories();
    const category = filteredCategories[index];

    if (!category) return;

    document.getElementById("modalCategoryName").textContent =
        category.name;

    document.getElementById("modalBookCount").textContent =
        `${category.books.length} ${category.books.length === 1 ? "book" : "books"} in this category`;

    const bookList = document.getElementById("modalBookList");

    bookList.innerHTML = category.books.map(book => {
        const title = book.title || "Untitled Book";
        const author = book.author || "Unknown Author";
        const available = getAvailableQuantity(book);

        return `
            <div class="modal-book-item">

                <div class="modal-book-icon">
                    <i class="fa-solid fa-book"></i>
                </div>

                <div class="modal-book-info">
                    <strong>${escapeHTML(title)}</strong>
                    <small>By ${escapeHTML(author)}</small>
                </div>

                <span class="modal-book-stock">
                    ${available} available
                </span>

            </div>
        `;
    }).join("");

    document.getElementById("categoryModal").classList.add("show");
}

// CLOSE MODAL
function closeCategoryModal() {
    document.getElementById("categoryModal").classList.remove("show");
}

document.getElementById("closeCategoryModal").addEventListener(
    "click",
    closeCategoryModal
);

document.getElementById("doneCategoryModal").addEventListener(
    "click",
    closeCategoryModal
);

document.getElementById("categoryModal").addEventListener(
    "click",
    event => {
        if (event.target.id === "categoryModal") {
            closeCategoryModal();
        }
    }
);

// CATEGORY VIEW BUTTONS
document.addEventListener("click", event => {
    const button = event.target.closest("[data-category-index]");

    if (button) {
        openCategoryBooks(Number(button.dataset.categoryIndex));
    }
});

// SEARCH AND FILTER
document.getElementById("searchCategories").addEventListener(
    "input",
    renderCategories
);

document.getElementById("categoryFilter").addEventListener(
    "change",
    renderCategories
);

// REFRESH
document.getElementById("refreshCategories").addEventListener(
    "click",
    loadCategories
);

// LOGOUT
document.getElementById("logoutButton").addEventListener(
    "click",
    () => {
        localStorage.clear();
        window.location.href = "../login.html";
    }
);

// INITIAL LOAD
loadCategories();
