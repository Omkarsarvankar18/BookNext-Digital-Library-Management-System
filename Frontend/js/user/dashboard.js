
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // AUTHENTICATION CHECK
    // =====================================

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const role = String(localStorage.getItem("userRole") || "").toUpperCase();

    if (!token || !userId) {
        window.location.href = "../login.html";
        return;
    }

    if (role && !role.includes("USER")) {
        window.location.href = role.includes("ADMIN")
            ? "../admin/dashboard.html"
            : "../login.html";
        return;
    }

    // =====================================
    // USER DETAILS
    // =====================================

    const userName = localStorage.getItem("userName") || "Reader";

    document.getElementById("welcomeName").textContent =
        userName.split(" ")[0];

    document.getElementById("topUserName").textContent = userName;

    document.getElementById("userAvatar").textContent =
        userName.charAt(0).toUpperCase();

    // =====================================
    // ELEMENTS
    // =====================================

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");
    const booksContainer = document.getElementById("booksContainer");

    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    // =====================================
    // AUTH HEADERS
    // =====================================

    function getHeaders() {
        return {
            "Authorization":
                `${localStorage.getItem("tokenType") || "Bearer"} ${token}`,
            "Content-Type": "application/json"
        };
    }

    // =====================================
    // FETCH DASHBOARD DATA
    // =====================================

    loadDashboard();

    async function loadDashboard() {

        try {

            const [books, issues] = await Promise.all([
                fetchData(API.BOOKS),
                fetchData(API.USER_ISSUES(userId))
            ]);

            displayStatistics(books, issues);
            displayRecentBooks(books);

        } catch (error) {

            console.error("Dashboard loading error:", error);

            booksContainer.innerHTML = `
                <div class="error-message">
                    Unable to load dashboard data.
                    Please check your backend connection.
                </div>
            `;
        }
    }

    // =====================================
    // COMMON API REQUEST
    // =====================================

    async function fetchData(url) {

        const response = await fetch(url, {
            method: "GET",
            headers: getHeaders()
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            throw new Error("Session expired. Please login again.");
        }

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        return await response.json();
    }

    // =====================================
    // NORMALIZE API RESPONSES
    // =====================================

    function getList(data) {

        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.content)) return data.content;
        if (Array.isArray(data?.data)) return data.data;
        if (Array.isArray(data?.books)) return data.books;
        if (Array.isArray(data?.issues)) return data.issues;

        return [];
    }

    // =====================================
    // BOOK IMAGE URL
    // =====================================

    function getBookImage(book) {

        const imagePath = book.coverImageUrl || book.cover_image_url;

        if (imagePath) {

            if (
                imagePath.startsWith("http://") ||
                imagePath.startsWith("https://")
            ) {
                return imagePath;
            }

            return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
        }

        const isbn = String(book.isbn || "").replace(/[^0-9Xx]/g, "");

        if (isbn) {
            return `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(isbn)}-L.jpg`;
        }

        return "";
    }

    // =====================================
    // IMAGE FALLBACK
    // =====================================

    function handleBookImageError(image) {

        const isbn = image.dataset.isbn;

        // Try ISBN image if the primary database URL fails.
        if (isbn && !image.dataset.isbnTried) {

            image.dataset.isbnTried = "true";
            image.src = `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(isbn)}-L.jpg`;
            return;
        }

        // Hide broken image and display placeholder.
        image.style.display = "none";

        const placeholder = image.nextElementSibling;

        if (placeholder) {
            placeholder.style.display = "flex";
        }
    }

    // =====================================
    // DISPLAY STATISTICS
    // =====================================

    function displayStatistics(bookResponse, issueResponse) {

        const books = getList(bookResponse);
        const issues = getList(issueResponse);

        const totalBooks = books.length;

        const availableBooks = books.reduce((total, book) => {
            return total + Number(
                book.availableQuantity ?? book.available_quantity ?? 0
            );
        }, 0);

        const activeIssues = issues.filter(issue => {
            const status = String(issue.status || "").toUpperCase();

            return status === "ISSUED" || status === "ACTIVE";
        });

        document.getElementById("totalBooks").textContent = totalBooks;
        document.getElementById("availableBooks").textContent = availableBooks;
        document.getElementById("issuedBooks").textContent = activeIssues.length;
    }

    // =====================================
    // DISPLAY RECENT BOOKS WITH IMAGES
    // =====================================

    function displayRecentBooks(bookResponse) {

        const books = getList(bookResponse);

        if (books.length === 0) {

            booksContainer.innerHTML = `
                <div class="empty-message">
                    No books are currently available in the library.
                </div>
            `;

            return;
        }

        const recentBooks = [...books]
            .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
            .slice(0, 4);

        booksContainer.innerHTML = recentBooks.map(book => {

            const title = escapeHTML(book.title || "Untitled Book");
            const author = escapeHTML(book.author || "Unknown Author");
            const category = escapeHTML(book.category || "General");

            const available = Number(
                book.availableQuantity ?? book.available_quantity ?? 0
            );

            const image = getBookImage(book);
            const isbn = String(book.isbn || "").replace(/[^0-9Xx]/g, "");

            return `
                <article class="book-card">

                    <div class="book-cover">

                        ${
                            image
                                ? `
                                    <img
                                        src="${escapeHTML(image)}"
                                        class="dashboard-book-image"
                                        data-isbn="${escapeHTML(isbn)}"
                                        alt="${title} cover"
                                        onerror="handleDashboardBookImageError(this)"
                                    >

                                    <div class="book-cover-placeholder" style="display:none;">
                                        <i class="fa-solid fa-book"></i>
                                    </div>
                                  `
                                : `
                                    <div class="book-cover-placeholder">
                                        <i class="fa-solid fa-book"></i>
                                    </div>
                                  `
                        }

                    </div>

                    <div class="book-info">

                        <span class="book-category">${category}</span>

                        <h3>${title}</h3>

                        <p class="book-author">By ${author}</p>

                        <span class="book-availability ${available <= 0 ? "unavailable" : ""}">
                            ${
                                available > 0
                                    ? `${available} Available`
                                    : "Currently Unavailable"
                            }
                        </span>

                    </div>

                </article>
            `;

        }).join("");
    }

    // =====================================
    // HTML SAFETY
    // =====================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => {

            const characters = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return characters[character];
        });
    }

});

// =====================================
// GLOBAL IMAGE FALLBACK
// =====================================

function handleDashboardBookImageError(image) {

    const isbn = image.dataset.isbn;

    if (isbn && !image.dataset.isbnTried) {
        image.dataset.isbnTried = "true";

        image.src =
            `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(isbn)}-L.jpg`;

        return;
    }

    image.style.display = "none";

    const placeholder = image.nextElementSibling;

    if (placeholder) {
        placeholder.style.display = "flex";
    }
}

// =====================================
// LOGOUT
// =====================================

function logout() {

    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    window.location.href = "../login.html";
}
