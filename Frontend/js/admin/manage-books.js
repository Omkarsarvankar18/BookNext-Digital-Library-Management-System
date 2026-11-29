
document.addEventListener("DOMContentLoaded", () => {

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const role = localStorage.getItem("userRole");

    if (!token || !userId) {
        window.location.href = "../login.html";
        return;
    }

    if (!role || role.toUpperCase() !== "ADMIN") {
        window.location.href = "../user/dashboard.html";
        return;
    }

    const adminName = localStorage.getItem("userName") || "Administrator";

    document.getElementById("adminName").textContent = adminName;
    document.getElementById("adminAvatar").textContent =
        adminName.trim().charAt(0).toUpperCase() || "A";

    document.getElementById("addBookButton").addEventListener("click", openAddModal);
    document.getElementById("closeModal").addEventListener("click", closeModal);
    document.getElementById("cancelModal").addEventListener("click", closeModal);
    document.getElementById("refreshBooks").addEventListener("click", loadBooks);
    document.getElementById("logoutButton").addEventListener("click", logout);

    document.getElementById("bookSearch").addEventListener("input", filterBooks);
    document.getElementById("categoryFilter").addEventListener("change", filterBooks);
    document.getElementById("availabilityFilter").addEventListener("change", filterBooks);

    document.getElementById("bookForm").addEventListener("submit", saveBook);

    document.getElementById("coverImageUrl").addEventListener("input", previewBookCover);

    document.getElementById("bookModal").addEventListener("click", event => {
        if (event.target.id === "bookModal") {
            closeModal();
        }
    });

    loadBooks();
});

let allBooks = [];

const DEFAULT_BOOK_IMAGE = "../assets/default-book.png";

function getHeaders() {
    const token = localStorage.getItem("token");
    const tokenType = localStorage.getItem("tokenType") || "Bearer";

    return {
        "Content-Type": "application/json",
        "Authorization": `${tokenType} ${token}`,
        "Accept": "application/json"
    };
}

// Extract book image URL
function getBookImage(book) {

    const imageUrl = book.coverImageUrl || "";

    if (!imageUrl) {
        return DEFAULT_BOOK_IMAGE;
    }

    if (/^https?:\/\//i.test(imageUrl)) {
        return imageUrl;
    }

    return `${API_BASE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

// Preview image from URL
function previewBookCover() {

    const input = document.getElementById("coverImageUrl");
    const preview = document.getElementById("bookCoverPreview");
    const message = document.getElementById("coverPreviewMessage");

    const url = input.value.trim();

    if (!url) {
        preview.style.display = "none";
        preview.removeAttribute("src");
        message.textContent = "Paste an image URL to preview the book cover.";
        return;
    }

    try {
        const parsedUrl = new URL(url);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            throw new Error("Invalid image URL");
        }

        preview.onload = () => {
            preview.style.display = "block";
            message.textContent = "Image preview loaded successfully.";
        };

        preview.onerror = () => {
            preview.style.display = "none";
            message.textContent = "Unable to load this image. Check the URL.";
        };

        preview.src = url;

    } catch {
        preview.style.display = "none";
        message.textContent = "Please enter a valid image URL.";
    }
}

// Reset image preview
function resetCoverPreview(url = "") {

    const input = document.getElementById("coverImageUrl");

    input.value = url || "";
    previewBookCover();
}

// Extract array from API response
function extractArray(data) {

    if (Array.isArray(data)) return data;

    if (data && Array.isArray(data.content)) return data.content;

    if (data && Array.isArray(data.data)) return data.data;

    if (data && Array.isArray(data.books)) return data.books;

    return null;
}

// Load books from backend
async function loadBooks() {

    const tableBody = document.getElementById("booksTableBody");
    const mobileList = document.getElementById("mobileBooksList");

    tableBody.innerHTML = `
        <tr>
            <td colspan="7" class="table-message">Loading books...</td>
        </tr>
    `;

    mobileList.innerHTML = "";

    try {

        const response = await fetch(API.BOOKS, {
            method: "GET",
            headers: getHeaders()
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        const data = await response.json();
        const books = extractArray(data);

        if (!books) {
            throw new Error("The books API returned an unexpected response format.");
        }

        allBooks = books;

        console.log("BookNext books loaded:", allBooks);

        updateSummary();
        populateCategories();
        filterBooks();

    } catch (error) {

        console.error("Books loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="table-message">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

        mobileList.innerHTML = `
            <p class="table-message">${escapeHTML(error.message)}</p>
        `;

        showToast(error.message);
    }
}

// Summary cards
function updateSummary() {

    const totalCopies = allBooks.reduce(
        (sum, book) => sum + (Number(book.quantity) || 0), 0
    );

    const availableCopies = allBooks.reduce(
        (sum, book) => sum + (Number(book.availableQuantity) || 0), 0
    );

    const outOfStock = allBooks.filter(
        book => Number(book.availableQuantity) <= 0
    ).length;

    document.getElementById("totalTitles").textContent = allBooks.length;
    document.getElementById("totalCopies").textContent = totalCopies;
    document.getElementById("availableCopies").textContent = availableCopies;
    document.getElementById("outOfStock").textContent = outOfStock;
}

// Populate categories
function populateCategories() {

    const categorySelect = document.getElementById("categoryFilter");
    const selectedCategory = categorySelect.value;

    const categories = [
        ...new Set(allBooks.map(book => book.category).filter(Boolean))
    ];

    categorySelect.innerHTML = '<option value="">All Categories</option>';

    categories.sort().forEach(category => {

        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;

        categorySelect.appendChild(option);
    });

    if (categories.includes(selectedCategory)) {
        categorySelect.value = selectedCategory;
    }
}

// Search and filters
function filterBooks() {

    const search = document.getElementById("bookSearch").value.toLowerCase().trim();
    const category = document.getElementById("categoryFilter").value;
    const availability = document.getElementById("availabilityFilter").value;

    const filtered = allBooks.filter(book => {

        const title = String(book.title || "").toLowerCase();
        const author = String(book.author || "").toLowerCase();
        const isbn = String(book.isbn || "").toLowerCase();

        const matchesSearch =
            title.includes(search) ||
            author.includes(search) ||
            isbn.includes(search);

        const matchesCategory =
            !category || book.category === category;

        const available = Number(book.availableQuantity) > 0;

        const matchesAvailability =
            !availability ||
            (availability === "available" && available) ||
            (availability === "unavailable" && !available);

        return matchesSearch && matchesCategory && matchesAvailability;
    });

    displayBooks(filtered);
}

// Display books
function displayBooks(books) {

    const tableBody = document.getElementById("booksTableBody");
    const mobileList = document.getElementById("mobileBooksList");

    document.getElementById("bookCount").textContent =
        `Showing ${books.length} of ${allBooks.length} books`;

    if (books.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="table-message">No books found.</td>
            </tr>
        `;

        mobileList.innerHTML =
            '<p class="table-message">No books found.</p>';

        return;
    }

    tableBody.innerHTML = books.map(book => {

        const id = Number(book.id ?? book.bookId);
        const available = Number(book.availableQuantity) > 0;
        const imageUrl = getBookImage(book);

        return `
            <tr>
                <td>
                    <div class="book-title-cell">
                        <img
                            src="${escapeHTML(imageUrl)}"
                            alt="${escapeHTML(book.title || "Book cover")}"
                            class="admin-book-cover"
                            onerror="this.onerror=null;this.src='../assets/default-book.png'"
                        >

                        <div>
                            <strong>${escapeHTML(book.title)}</strong>
                            <small>${escapeHTML(book.author)}</small>
                        </div>
                    </div>
                </td>

                <td>${escapeHTML(book.category)}</td>
                <td>${escapeHTML(book.isbn)}</td>
                <td>${Number(book.quantity) || 0}</td>
                <td>${Number(book.availableQuantity) || 0}</td>

                <td>
                    <span class="stock-status ${available ? "" : "unavailable"}">
                        ${available ? "Available" : "Out of Stock"}
                    </span>
                </td>

                <td>
                    <div class="action-buttons">
                        <button class="action-button edit"
                                onclick="editBook(${id})" title="Edit">
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button class="action-button delete"
                                onclick="deleteBook(${id})" title="Delete">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;

    }).join("");

    mobileList.innerHTML = books.map(book => {

        const id = Number(book.id ?? book.bookId);
        const available = Number(book.availableQuantity) > 0;
        const imageUrl = getBookImage(book);

        return `
            <div class="mobile-book-card">

                <div class="mobile-book-top">

                    <img
                        src="${escapeHTML(imageUrl)}"
                        alt="${escapeHTML(book.title || "Book cover")}"
                        class="admin-mobile-book-cover"
                        onerror="this.onerror=null;this.src='../assets/default-book.png'"
                    >

                    <div class="mobile-book-info">
                        <strong>${escapeHTML(book.title)}</strong>
                        <small>${escapeHTML(book.author)}</small>
                        <small>${escapeHTML(book.category)}</small>
                    </div>

                    <span class="stock-status ${available ? "" : "unavailable"}">
                        ${available ? "Available" : "Out"}
                    </span>

                </div>

                <div class="mobile-book-meta">
                    <span>ISBN: ${escapeHTML(book.isbn)}</span>
                    <span>Copies: ${Number(book.availableQuantity) || 0}/${Number(book.quantity) || 0}</span>
                </div>

                <div class="mobile-book-actions">

                    <button class="mobile-edit" onclick="editBook(${id})">
                        <i class="fa-solid fa-pen"></i> Edit
                    </button>

                    <button class="mobile-delete" onclick="deleteBook(${id})">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>

                </div>

            </div>
        `;

    }).join("");
}

// Open Add Book modal
function openAddModal() {

    document.getElementById("bookForm").reset();
    document.getElementById("bookId").value = "";

    resetCoverPreview();

    document.getElementById("modalTitle").textContent = "Add New Book";

    document.getElementById("saveBookButton").innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Save Book';

    document.getElementById("bookModal").classList.add("show");
}

// Edit Book
function editBook(id) {

    const book = allBooks.find(item =>
        Number(item.id ?? item.bookId) === Number(id)
    );

    if (!book) {
        showToast("Book not found.");
        return;
    }

    document.getElementById("bookForm").reset();

    document.getElementById("bookId").value = book.id ?? book.bookId;
    document.getElementById("title").value = book.title || "";
    document.getElementById("author").value = book.author || "";
    document.getElementById("category").value = book.category || "";
    document.getElementById("isbn").value = book.isbn || "";
    document.getElementById("quantity").value = book.quantity ?? 0;
    document.getElementById("availableQuantity").value =
        book.availableQuantity ?? 0;

    resetCoverPreview(book.coverImageUrl || "");

    document.getElementById("modalTitle").textContent = "Update Book";

    document.getElementById("saveBookButton").innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Update Book';

    document.getElementById("bookModal").classList.add("show");
}

// Close modal
function closeModal() {
    document.getElementById("bookModal").classList.remove("show");
}

// Save book
async function saveBook(event) {

    event.preventDefault();

    const id = document.getElementById("bookId").value;
    const quantity = Number(document.getElementById("quantity").value);
    const availableQuantity = Number(
        document.getElementById("availableQuantity").value
    );

    if (
        !Number.isInteger(quantity) ||
        !Number.isInteger(availableQuantity) ||
        quantity < 0 ||
        availableQuantity < 0 ||
        availableQuantity > quantity
    ) {
        showToast("Enter valid quantities. Available copies cannot exceed total copies.");
        return;
    }

    const coverImageUrl = document.getElementById("coverImageUrl").value.trim();

    if (coverImageUrl) {
        try {
            const parsedUrl = new URL(coverImageUrl);

            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                throw new Error();
            }
        } catch {
            showToast("Please enter a valid image URL.");
            return;
        }
    }

    const book = {
        title: document.getElementById("title").value.trim(),
        author: document.getElementById("author").value.trim(),
        category: document.getElementById("category").value.trim(),
        isbn: document.getElementById("isbn").value.trim(),
        quantity,
        availableQuantity,
        coverImageUrl: coverImageUrl || null
    };

    if (
        !book.title ||
        !book.author ||
        !book.category ||
        !book.isbn
    ) {
        showToast("Please fill in all required fields.");
        return;
    }

    const button = document.getElementById("saveBookButton");
    const originalText = button.innerHTML;

    button.disabled = true;
    button.textContent = "Saving...";

    try {

        const url = id
            ? `${API.BOOKS}/${encodeURIComponent(id)}`
            : API.BOOKS;

        const response = await fetch(url, {
            method: id ? "PUT" : "POST",
            headers: getHeaders(),
            body: JSON.stringify(book)
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        closeModal();

        showToast(id ? "Book updated successfully!" : "Book added successfully!");

        // Fetch the latest saved records from the backend
        await loadBooks();

    } catch (error) {

        console.error("Save book error:", error);
        showToast(error.message);

    } finally {

        button.disabled = false;
        button.innerHTML = originalText;
    }
}

// Delete Book
async function deleteBook(id) {

    const book = allBooks.find(item =>
        Number(item.id ?? item.bookId) === Number(id)
    );

    if (!book) return;

    if (!confirm(`Are you sure you want to delete "${book.title}"?`)) {
        return;
    }

    try {

        const response = await fetch(
            `${API.BOOKS}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
                headers: getHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        showToast("Book deleted successfully!");

        await loadBooks();

    } catch (error) {

        console.error("Delete book error:", error);
        showToast(error.message);
    }
}

// Read backend error message
async function getErrorMessage(response) {

    const text = await response.text();

    if (!text) {
        return `Request failed with status ${response.status}`;
    }

    try {
        const data = JSON.parse(text);

        return data.message || data.error || data.detail || text;

    } catch {
        return text;
    }
}

// Escape HTML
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

// Toast
function showToast(message) {

    const toast = document.getElementById("bookToast");

    if (!toast) {
        alert(message);
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// Logout
function logout() {

    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    window.location.href = "../login.html";
}
