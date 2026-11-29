/* =========================================
   BOOKNEXT - LANDING PAGE JAVASCRIPT
========================================= */


/* SAMPLE BOOK DATA */

const books = [
    {
        id: 1,
        title: "Atomic Habits",
        author: "James Clear",
        category: "Self-Help",
        quantity: 5,
        description: "A practical guide to building good habits, breaking bad ones and making small changes that lead to remarkable results.",
        image: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg"
    },
    {
        id: 2,
        title: "The Alchemist",
        author: "Paulo Coelho",
        category: "Fiction",
        quantity: 3,
        description: "An inspiring story about following your dreams, listening to your heart and discovering your personal legend.",
        image: "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg"
    },
    {
        id: 3,
        title: "Rich Dad Poor Dad",
        author: "Robert Kiyosaki",
        category: "Finance",
        quantity: 4,
        description: "A book that explores financial education, investing, assets and the difference between working for money and making money work for you.",
        image: "https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg"
    },
    {
        id: 4,
        title: "Clean Code",
        author: "Robert C. Martin",
        category: "Programming",
        quantity: 2,
        description: "A software development guide that explains how to write readable, maintainable and professional-quality code.",
        image: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg"
    },
    {
        id: 5,
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        category: "Science",
        quantity: 3,
        description: "An accessible exploration of the universe, black holes, time and the fundamental questions of modern physics.",
        image: "https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg"
    },
    {
        id: 6,
        title: "Sapiens",
        author: "Yuval Noah Harari",
        category: "History",
        quantity: 4,
        description: "A fascinating journey through human history, exploring how humans developed societies, cultures and civilizations.",
        image: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg"
    }
];


/* DOM ELEMENTS */

const bookTrack = document.getElementById("bookTrack");
const bookCount = document.getElementById("bookCount");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const categoryCards = document.querySelectorAll(".category-card");

let currentCategory = "All";
let currentSearch = "";


/* ESCAPE HTML */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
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


/* DISPLAY BOOKS */

function displayBooks(bookList) {

    if (!bookTrack) return;

    bookTrack.innerHTML = "";

    bookCount.textContent =
        bookList.length + (bookList.length === 1 ? " Book" : " Books");

    if (bookList.length === 0) {

        bookTrack.classList.add("no-animation");

        bookTrack.innerHTML = `
            <div style="width:100%;text-align:center;padding:50px 20px;">
                <h3 style="color:#183b32;font-family:Georgia,serif;">
                    No Books Found
                </h3>
                <p style="margin-top:10px;color:#7b847e;font-size:13px;">
                    Try another search or category.
                </p>
            </div>
        `;

        return;
    }

    const createCard = function (book) {

        return `
            <article class="book-card">

                <div class="book-cover">

                    <img
                        src="${escapeHTML(book.image)}"
                        alt="${escapeHTML(book.title)} cover"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='https://placehold.co/300x400/f1eee6/183b32?text=BookNext';"
                    >

                    <span class="book-category">
                        ${escapeHTML(book.category)}
                    </span>

                </div>

                <div class="book-info">

                    <h3 title="${escapeHTML(book.title)}">
                        ${escapeHTML(book.title)}
                    </h3>

                    <p class="book-author">
                        By ${escapeHTML(book.author)}
                    </p>

                    <div class="book-card-bottom">

                        <span class="book-availability">
                            ${book.quantity > 0 ? book.quantity + " Available" : "Unavailable"}
                        </span>

                        <button
                            class="book-details-btn"
                            data-book-id="${book.id}"
                            type="button"
                        >
                            Details
                        </button>

                    </div>

                </div>

            </article>
        `;
    };


    const cardsHTML = bookList.map(createCard).join("");

    /*
       Duplicate the cards only when showing all books.
       This creates a seamless continuous carousel.
    */

    const shouldAnimate =
        currentCategory === "All" && currentSearch.trim() === "";

    if (shouldAnimate) {

        bookTrack.classList.remove("no-animation");

        bookTrack.innerHTML = cardsHTML + cardsHTML;

    } else {

        bookTrack.classList.add("no-animation");

        bookTrack.innerHTML = cardsHTML;

    }

}


/* FILTER BOOKS */

function filterBooks() {

    let filteredBooks = [...books];

    if (currentCategory !== "All") {

        filteredBooks = filteredBooks.filter(function (book) {
            return book.category === currentCategory;
        });

    }

    if (currentSearch.trim() !== "") {

        const searchText = currentSearch.toLowerCase().trim();

        filteredBooks = filteredBooks.filter(function (book) {

            return (
                book.title.toLowerCase().includes(searchText) ||
                book.author.toLowerCase().includes(searchText) ||
                book.category.toLowerCase().includes(searchText)
            );

        });

    }

    displayBooks(filteredBooks);

}


/* CATEGORY FILTER BUTTONS */

filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        currentCategory = button.dataset.category;

        filterButtons.forEach(function (item) {
            item.classList.remove("active");
        });

        button.classList.add("active");

        filterBooks();

    });

});


/* CATEGORY CARDS */

categoryCards.forEach(function (card) {

    card.addEventListener("click", function () {

        const selectedCategory = card.dataset.category;

        currentCategory = selectedCategory;
        currentSearch = "";

        if (searchInput) {
            searchInput.value = "";
        }

        filterButtons.forEach(function (button) {

            button.classList.toggle(
                "active",
                button.dataset.category === selectedCategory
            );

        });

        filterBooks();

        document.getElementById("books").scrollIntoView({
            behavior: "smooth"
        });

    });

});


/* SEARCH */

if (searchForm) {

    searchForm.addEventListener("submit", function (event) {

        event.preventDefault();

        currentSearch = searchInput.value;

        currentCategory = "All";

        filterButtons.forEach(function (button) {

            button.classList.toggle(
                "active",
                button.dataset.category === "All"
            );

        });

        filterBooks();

        document.getElementById("books").scrollIntoView({
            behavior: "smooth"
        });

    });

}


/* BOOK DETAILS MODAL */

const bookModal = document.getElementById("bookModal");
const modalBookContent = document.getElementById("modalBookContent");
const closeModal = document.getElementById("closeModal");


if (bookTrack) {

    bookTrack.addEventListener("click", function (event) {

        const button = event.target.closest(".book-details-btn");

        if (!button) return;

        const bookId = Number(button.dataset.bookId);

        const book = books.find(function (item) {
            return item.id === bookId;
        });

        if (!book) return;

        modalBookContent.innerHTML = `

            <div class="modal-book">

                <img
                    src="${escapeHTML(book.image)}"
                    alt="${escapeHTML(book.title)}"
                    onerror="this.onerror=null;this.src='https://placehold.co/300x400/f1eee6/183b32?text=BookNext';"
                >

                <div>

                    <span class="modal-category">
                        ${escapeHTML(book.category)}
                    </span>

                    <h2>${escapeHTML(book.title)}</h2>

                    <p>
                        <strong>Author:</strong>
                        ${escapeHTML(book.author)}
                    </p>

                    <p>
                        ${escapeHTML(book.description)}
                    </p>

                    <p>
                        <strong>Availability:</strong>
                        ${book.quantity} copies
                    </p>

                    <a href="login.html" class="btn btn-primary">
                        Login to Issue
                    </a>

                </div>

            </div>

        `;

        bookModal.classList.add("active");

        document.body.style.overflow = "hidden";

    });

}


/* CLOSE MODAL */

function hideModal() {

    bookModal.classList.remove("active");

    document.body.style.overflow = "";

}

if (closeModal) {
    closeModal.addEventListener("click", hideModal);
}

if (bookModal) {

    bookModal.addEventListener("click", function (event) {

        if (event.target === bookModal) {
            hideModal();
        }

    });

}

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && bookModal.classList.contains("active")) {
        hideModal();
    }

});


/* MOBILE NAVIGATION */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");


if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {
        navLinks.classList.toggle("show");
    });

    navLinks.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {
            navLinks.classList.remove("show");
        });

    });

}


/* TOAST MESSAGE */

function showToast(message) {

    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(function () {
        toast.classList.remove("show");
    }, 3000);

}


/* FOOTER YEAR */

const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}


/* INITIALIZE LANDING PAGE */

displayBooks(books);