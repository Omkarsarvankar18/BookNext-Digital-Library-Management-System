
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // AUTHENTICATION
    // =====================================

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const role = String(localStorage.getItem("userRole") || "").toUpperCase();

    if (!token || !userId) {
        window.location.href = "../login.html";
        return;
    }

    if (role.includes("ADMIN")) {
        window.location.href = "../admin/dashboard.html";
        return;
    }

    if (role && !role.includes("USER")) {
        window.location.href = "../login.html";
        return;
    }

    const userName = localStorage.getItem("userName") || "Reader";

    document.getElementById("topUserName").textContent = userName;
    document.getElementById("userAvatar").textContent =
        userName.charAt(0).toUpperCase();

    // =====================================
    // ELEMENTS
    // =====================================

    const booksGrid = document.getElementById("booksGrid");
    const searchInput = document.getElementById("searchInput");
    const clearSearch = document.getElementById("clearSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const availabilityFilter = document.getElementById("availabilityFilter");
    const resultsCount = document.getElementById("resultsCount");
    const resetFilters = document.getElementById("resetFilters");

    const bookModal = document.getElementById("bookModal");
    const modalBookContent = document.getElementById("modalBookContent");
    const closeModal = document.getElementById("closeModal");

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    let allBooks = [];
    let selectedBook = null;

    // =====================================
    // AUTH HEADERS
    // =====================================

    function getAuthHeaders() {
        return {
            "Authorization":
                `${localStorage.getItem("tokenType") || "Bearer"} ${token}`
        };
    }

    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    // =====================================
    // LOAD BOOKS
    // =====================================

    loadBooks();

    async function loadBooks() {

        booksGrid.innerHTML = `
            <div class="books-loading">
                Loading books from BookNext library...
            </div>
        `;

        try {

            const response = await fetch(API.BOOKS, {
                method: "GET",
                headers: getAuthHeaders()
            });

            if (response.status === 401) {
                logout();
                return;
            }

            if (!response.ok) {
                throw new Error(
                    "Unable to fetch books. Server returned " + response.status
                );
            }

            const data = await response.json();

            allBooks = getBookList(data);

            populateCategories();
            applyFilters();

        } catch (error) {

            console.error("Books loading error:", error);

            booksGrid.innerHTML = `
                <div class="books-error">
                    ${escapeHTML(error.message)}
                    <br><br>
                    Please check whether your backend is running.
                </div>
            `;

            resultsCount.textContent = "Unable to load books";
        }
    }

    // =====================================
    // HANDLE API RESPONSE
    // =====================================

    function getBookList(data) {

        if (Array.isArray(data)) return data;
        if (Array.isArray(data.content)) return data.content;
        if (Array.isArray(data.data)) return data.data;
        if (Array.isArray(data.books)) return data.books;

        return [];
    }

    // =====================================
    // BOOK IMAGE URL
    // =====================================

    function getPrimaryBookImage(book) {

        const imagePath = book.coverImageUrl || book.cover_image_url;

        if (!imagePath) return "";

        if (imagePath.startsWith("http://") ||
            imagePath.startsWith("https://")) {
            return imagePath;
        }

        return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
    }

    function getIsbnImage(book) {

        const isbn = String(book.isbn || "").replace(/[^0-9Xx]/g, "");

        if (!isbn) return "";

        return `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(isbn)}-L.jpg`;
    }

    function getDefaultImage() {
        return "../assets/default-book.png";
    }

    // Attach fallback behavior to book images
    function setupBookImages(container) {

        container.querySelectorAll(".book-cover-image").forEach(image => {

            image.addEventListener("error", () => {

                const isbnImage = image.dataset.isbnImage;

                if (isbnImage && !image.dataset.isbnTried) {
                    image.dataset.isbnTried = "true";
                    image.src = isbnImage;
                    return;
                }

                if (!image.dataset.defaultTried) {
                    image.dataset.defaultTried = "true";
                    image.src = getDefaultImage();
                }

            });

        });
    }

    // =====================================
    // CATEGORY FILTER
    // =====================================

    function populateCategories() {

        const categories = [
            ...new Set(
                allBooks
                    .map(book => book.category)
                    .filter(category => category && String(category).trim())
            )
        ];

        categoryFilter.innerHTML =
            `<option value="all">All Categories</option>`;

        categories.sort().forEach(category => {

            const option = document.createElement("option");

            option.value = category;
            option.textContent = category;

            categoryFilter.appendChild(option);
        });
    }

    // =====================================
    // SEARCH AND FILTER
    // =====================================

    function applyFilters() {

        const searchText = searchInput.value.trim().toLowerCase();
        const selectedCategory = categoryFilter.value;
        const selectedAvailability = availabilityFilter.value;

        const filteredBooks = allBooks.filter(book => {

            const title = String(book.title || "").toLowerCase();
            const author = String(book.author || "").toLowerCase();
            const isbn = String(book.isbn || "").toLowerCase();
            const category = String(book.category || "");

            const matchesSearch =
                title.includes(searchText) ||
                author.includes(searchText) ||
                isbn.includes(searchText);

            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory;

            const available = Number(book.availableQuantity || 0) > 0;

            const matchesAvailability =
                selectedAvailability === "all" ||
                (selectedAvailability === "available" && available) ||
                (selectedAvailability === "unavailable" && !available);

            return matchesSearch && matchesCategory && matchesAvailability;
        });

        displayBooks(filteredBooks);

        resultsCount.textContent =
            `Showing ${filteredBooks.length} of ${allBooks.length} books`;
    }

    // =====================================
    // DISPLAY BOOK CARDS
    // =====================================

    function displayBooks(books) {

        if (books.length === 0) {

            booksGrid.innerHTML = `
                <div class="books-empty">
                    <h3>No Books Found</h3>
                    <p>Try changing your search or filters.</p>
                </div>
            `;

            return;
        }

        booksGrid.innerHTML = books.map(book => {

            const available = Number(book.availableQuantity || 0);

            const title = escapeHTML(book.title || "Untitled Book");
            const author = escapeHTML(book.author || "Unknown Author");
            const category = escapeHTML(book.category || "General");

            const primaryImage = escapeHTML(getPrimaryBookImage(book));
            const isbnImage = escapeHTML(getIsbnImage(book));

            return `
                <article class="explore-book-card">

                    <div class="explore-book-cover">

                        <img
                            class="book-cover-image"
                            src="${primaryImage || isbnImage || getDefaultImage()}"
                            data-isbn-image="${isbnImage}"
                            alt="${title} book cover"
                            loading="lazy"
                        >

                    </div>

                    <div class="explore-book-info">

                        <span class="explore-category">
                            ${category}
                        </span>

                        <h3>${title}</h3>

                        <p class="explore-author">
                            By ${author}
                        </p>

                        <div class="explore-book-meta">

                            <span class="availability-label ${available <= 0 ? "unavailable" : ""}">
                                ${available > 0
                                    ? `${available} Available`
                                    : "Unavailable"}
                            </span>

                            <button
                                class="book-details-button"
                                type="button"
                                data-book-id="${escapeHTML(book.id)}"
                            >
                                Details →
                            </button>

                        </div>

                    </div>

                </article>
            `;

        }).join("");

        setupBookImages(booksGrid);

        booksGrid.querySelectorAll(".book-details-button").forEach(button => {

            button.addEventListener("click", () => {

                const book = allBooks.find(
                    item => String(item.id) === button.dataset.bookId
                );

                if (book) openBookDetails(book);
            });

        });
    }

    // =====================================
    // BOOK DETAILS MODAL
    // =====================================

    function openBookDetails(book) {

        selectedBook = book;

        const available = Number(book.availableQuantity || 0);

        const primaryImage = escapeHTML(getPrimaryBookImage(book));
        const isbnImage = escapeHTML(getIsbnImage(book));

        modalBookContent.innerHTML = `

            <div class="modal-book-layout">

                <div class="modal-book-cover">

                    <img
                        class="book-cover-image"
                        src="${primaryImage || isbnImage || getDefaultImage()}"
                        data-isbn-image="${isbnImage}"
                        alt="${escapeHTML(book.title || "Book")} cover"
                    >

                </div>

                <div class="modal-book-information">

                    <span class="modal-book-category">
                        ${escapeHTML(book.category || "General")}
                    </span>

                    <h2 class="modal-book-title">
                        ${escapeHTML(book.title || "Untitled Book")}
                    </h2>

                    <p class="modal-book-author">
                        By ${escapeHTML(book.author || "Unknown Author")}
                    </p>

                    <div class="modal-book-details">

                        <div class="modal-detail">
                            <span>Book ID</span>
                            <strong>${escapeHTML(book.id)}</strong>
                        </div>

                        <div class="modal-detail">
                            <span>ISBN</span>
                            <strong>${escapeHTML(book.isbn || "Not provided")}</strong>
                        </div>

                        <div class="modal-detail">
                            <span>Total Quantity</span>
                            <strong>${escapeHTML(book.quantity ?? 0)}</strong>
                        </div>

                        <div class="modal-detail">
                            <span>Available Quantity</span>
                            <strong>${available}</strong>
                        </div>

                    </div>

                    ${
                        available > 0
                        ? `
                            <button
                                class="issue-button"
                                id="issueBookButton"
                                type="button"
                            >
                                Issue This Book
                            </button>
                        `
                        : `
                            <div class="modal-unavailable">
                                This book is currently unavailable.
                            </div>
                        `
                    }

                </div>

            </div>
        `;

        setupBookImages(modalBookContent);

        bookModal.classList.add("show");

        const issueButton = document.getElementById("issueBookButton");

        if (issueButton) {
            issueButton.addEventListener("click", issueSelectedBook);
        }
    }

    // =====================================
    // ISSUE BOOK
    // =====================================

    async function issueSelectedBook() {

        if (!selectedBook) return;

        const issueButton = document.getElementById("issueBookButton");

        if (!issueButton) return;

        const bookId = selectedBook.id;

        const confirmIssue = window.confirm(
            `Do you want to issue "${selectedBook.title}"?`
        );

        if (!confirmIssue) return;

        try {

            issueButton.disabled = true;
            issueButton.textContent = "Processing...";

            const response = await fetch(
                API.ISSUE_BOOK
                    ? API.ISSUE_BOOK(bookId)
                    : `${API_BASE_URL}/api/issues/issue?bookId=${encodeURIComponent(bookId)}`,
                {
                    method: "POST",
                    headers: {
                        ...getAuthHeaders(),
                        "Content-Type": "application/json"
                    }
                }
            );

            if (response.status === 401) {
                logout();
                return;
            }

            const responseText = await response.text();

            let responseData = {};

            try {
                responseData = responseText ? JSON.parse(responseText) : {};
            } catch {
                responseData = { message: responseText };
            }

            if (!response.ok) {
                throw new Error(
                    responseData.message ||
                    responseData.error ||
                    responseText ||
                    `Unable to issue this book. Status: ${response.status}`
                );
            }

            bookModal.classList.remove("show");
            selectedBook = null;

            showToast("Book issued successfully!");

            await loadBooks();

        } catch (error) {

            console.error("Issue book error:", error);

            issueButton.disabled = false;
            issueButton.textContent = "Issue This Book";

            showToast(error.message || "Something went wrong.", true);
        }
    }

    // =====================================
    // SEARCH EVENTS
    // =====================================

    searchInput.addEventListener("input", applyFilters);

    categoryFilter.addEventListener("change", applyFilters);

    availabilityFilter.addEventListener("change", applyFilters);

    clearSearch.addEventListener("click", () => {
        searchInput.value = "";
        applyFilters();
        searchInput.focus();
    });

    // =====================================
    // RESET FILTERS
    // =====================================

    resetFilters.addEventListener("click", () => {

        searchInput.value = "";
        categoryFilter.value = "all";
        availabilityFilter.value = "all";

        applyFilters();
    });

    // =====================================
    // CLOSE MODAL
    // =====================================

    closeModal.addEventListener("click", () => {
        bookModal.classList.remove("show");
        selectedBook = null;
    });

    bookModal.addEventListener("click", event => {

        if (event.target === bookModal) {
            bookModal.classList.remove("show");
            selectedBook = null;
        }
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            bookModal.classList.remove("show");
            selectedBook = null;
        }
    });

    // =====================================
    // TOAST NOTIFICATION
    // =====================================

    function showToast(message, isError = false) {

        const toast = document.getElementById("bookToast");

        toast.textContent = message;

        toast.className = isError
            ? "book-toast show error"
            : "book-toast show";

        setTimeout(() => {
            toast.className = "book-toast";
        }, 3500);
    }

    // =====================================
    // HTML ESCAPING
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
