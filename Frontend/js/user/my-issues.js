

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

    const tableBody = document.getElementById("issuesTableBody");
    const mobileList = document.getElementById("issuesMobileList");
    const searchInput = document.getElementById("issueSearch");
    const statusFilter = document.getElementById("statusFilter");
    const refreshButton = document.getElementById("refreshIssues");

    let allIssues = [];


    // =====================================
    // MOBILE SIDEBAR
    // =====================================

    document.getElementById("menuToggle").addEventListener("click", () => {
        document.getElementById("sidebar").classList.toggle("open");
    });


    // =====================================
    // LOAD ISSUES
    // =====================================

    loadIssues();

    refreshButton.addEventListener("click", loadIssues);

    async function loadIssues() {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="table-message">
                    Loading your issue records...
                </td>
            </tr>
        `;

        mobileList.innerHTML = "";

        refreshButton.disabled = true;
        refreshButton.textContent = "Loading...";

        try {

            const response = await fetch(API.USER_ISSUES(userId), {
                method: "GET",
                headers: {
                    "Authorization": `${localStorage.getItem("tokenType") || "Bearer"} ${token}`,
                    "Content-Type": "application/json"
                }
            });

            if (response.status === 401 || response.status === 403) {
                logout();
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || "Unable to load issue records."
                );
            }

            allIssues = getIssueList(data);

            updateStatistics();
            applyFilters();

        } catch (error) {

            console.error("My Issues error:", error);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="table-message">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;

            mobileList.innerHTML = `
                <div class="table-message">
                    ${escapeHTML(error.message)}
                </div>
            `;

            document.getElementById("totalIssues").textContent = "--";
            document.getElementById("activeIssues").textContent = "--";
            document.getElementById("returnedIssues").textContent = "--";

        } finally {

            refreshButton.disabled = false;
            refreshButton.textContent = "↻ Refresh";
        }
    }


    // =====================================
    // NORMALIZE RESPONSE
    // =====================================

    function getIssueList(data) {

        if (Array.isArray(data)) {
            return data;
        }

        if (Array.isArray(data.content)) {
            return data.content;
        }

        if (Array.isArray(data.data)) {
            return data.data;
        }

        if (Array.isArray(data.issues)) {
            return data.issues;
        }

        return [];
    }


    // =====================================
    // ISSUE INFORMATION HELPERS
    // =====================================

    function getBook(issue) {
        return issue.book || issue.bookDetails || {};
    }

    function getBookTitle(issue) {

        const book = getBook(issue);

        return (
            book.title ||
            issue.bookTitle ||
            issue.title ||
            "Book information unavailable"
        );
    }

    function getBookAuthor(issue) {

        const book = getBook(issue);

        return (
            book.author ||
            issue.bookAuthor ||
            issue.author ||
            "Unknown Author"
        );
    }

    function getIssueId(issue) {
        return issue.id ?? issue.issueId;
    }

    function getStatus(issue) {
        return String(issue.status || "UNKNOWN").toUpperCase();
    }

    function isReturned(issue) {

        const status = getStatus(issue);

        return status === "RETURNED" ||
               status === "COMPLETED";
    }

    function isOverdue(issue) {

        const status = getStatus(issue);

        if (isReturned(issue)) {
            return false;
        }

        if (status === "OVERDUE") {
            return true;
        }

        const dueDate = getDueDate(issue);

        if (!dueDate) {
            return false;
        }

        const parsedDate = new Date(dueDate);

        return !Number.isNaN(parsedDate.getTime()) &&
               parsedDate < new Date();
    }

    function isActive(issue) {
        return !isReturned(issue) && !isOverdue(issue);
    }

    function getIssueDate(issue) {
        return issue.issueDate ||
               issue.issuedDate ||
               issue.createdAt ||
               issue.createdDate ||
               null;
    }

    function getDueDate(issue) {
        return issue.dueDate ||
               issue.returnDate ||
               issue.expectedReturnDate ||
               null;
    }

    function getActualReturnDate(issue) {
        return issue.actualReturnDate ||
               issue.returnedDate ||
               issue.returnedAt ||
               null;
    }

    function formatDate(value) {

        if (!value) {
            return "Not provided";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Not provided";
        }

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function getDisplayStatus(issue) {

        if (isReturned(issue)) {
            return "Returned";
        }

        if (isOverdue(issue)) {
            return "Overdue";
        }

        const status = getStatus(issue);

        return status === "ISSUED" ? "Issued" : status;
    }

    function getStatusClass(issue) {

        if (isReturned(issue)) {
            return "returned";
        }

        if (isOverdue(issue)) {
            return "overdue";
        }

        if (isActive(issue)) {
            return "issued";
        }

        return "other";
    }


    // =====================================
    // STATISTICS
    // =====================================

    function updateStatistics() {

        const total = allIssues.length;

        const active = allIssues.filter(isActive).length;

        const returned = allIssues.filter(isReturned).length;

        document.getElementById("totalIssues").textContent = total;
        document.getElementById("activeIssues").textContent = active;
        document.getElementById("returnedIssues").textContent = returned;
    }


    // =====================================
    // SEARCH AND FILTER
    // =====================================

    searchInput.addEventListener("input", applyFilters);
    statusFilter.addEventListener("change", applyFilters);

    function applyFilters() {

        const search = searchInput.value.trim().toLowerCase();
        const status = statusFilter.value;

        const filtered = allIssues.filter(issue => {

            const title = getBookTitle(issue).toLowerCase();
            const author = getBookAuthor(issue).toLowerCase();

            const matchesSearch =
                title.includes(search) || author.includes(search);

            let matchesStatus = true;

            if (status === "active") {
                matchesStatus = isActive(issue);
            } else if (status === "returned") {
                matchesStatus = isReturned(issue);
            } else if (status === "overdue") {
                matchesStatus = isOverdue(issue);
            }

            return matchesSearch && matchesStatus;
        });

        displayIssues(filtered);
    }


    // =====================================
    // DISPLAY ISSUE RECORDS
    // =====================================

    function displayIssues(issues) {

        if (issues.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="table-message">
                        No matching issue records found.
                    </td>
                </tr>
            `;

            mobileList.innerHTML = `
                <div class="table-message">
                    No matching issue records found.
                </div>
            `;

            return;
        }

        displayDesktopTable(issues);
        displayMobileCards(issues);
    }


    function displayDesktopTable(issues) {

        tableBody.innerHTML = issues.map(issue => {

            const issueId = getIssueId(issue);
            const title = getBookTitle(issue);
            const author = getBookAuthor(issue);
            const status = getDisplayStatus(issue);
            const statusClass = getStatusClass(issue);

            const issueDate = formatDate(getIssueDate(issue));

            const returnDate = isReturned(issue)
                ? formatDate(getActualReturnDate(issue) || getDueDate(issue))
                : formatDate(getDueDate(issue));

            const action = isActive(issue)
                ? `
                    <button
                        class="return-action"
                        type="button"
                        data-return-id="${escapeHTML(issueId)}"
                    >
                        Return Book
                    </button>
                `
                : `<span class="no-action">No action</span>`;

            return `
                <tr>

                    <td>
                        <span class="issue-book-title">
                            ${escapeHTML(title)}
                        </span>

                        <span class="issue-book-author">
                            By ${escapeHTML(author)}
                        </span>
                    </td>

                    <td>${escapeHTML(issueDate)}</td>

                    <td>${escapeHTML(returnDate)}</td>

                    <td>
                        <span class="issue-status ${statusClass}">
                            ${escapeHTML(status)}
                        </span>
                    </td>

                    <td>${action}</td>

                </tr>
            `;

        }).join("");
    }


    function displayMobileCards(issues) {

        mobileList.innerHTML = issues.map(issue => {

            const issueId = getIssueId(issue);
            const title = getBookTitle(issue);
            const author = getBookAuthor(issue);
            const status = getDisplayStatus(issue);
            const statusClass = getStatusClass(issue);

            const issueDate = formatDate(getIssueDate(issue));

            const returnDate = isReturned(issue)
                ? formatDate(getActualReturnDate(issue) || getDueDate(issue))
                : formatDate(getDueDate(issue));

            const action = isActive(issue)
                ? `
                    <button
                        class="return-action"
                        type="button"
                        data-return-id="${escapeHTML(issueId)}"
                    >
                        Return Book
                    </button>
                `
                : `<span class="no-action">No action available</span>`;

            return `
                <article class="issue-mobile-card">

                    <h3>${escapeHTML(title)}</h3>

                    <p>By ${escapeHTML(author)}</p>

                    <span class="issue-status ${statusClass}">
                        ${escapeHTML(status)}
                    </span>

                    <div class="mobile-issue-details">

                        <div>
                            <span>Issue Date</span>
                            <strong>${escapeHTML(issueDate)}</strong>
                        </div>

                        <div>
                            <span>Return / Due Date</span>
                            <strong>${escapeHTML(returnDate)}</strong>
                        </div>

                    </div>

                    ${action}

                </article>
            `;

        }).join("");
    }


    // =====================================
    // RETURN BOOK
    // =====================================

    document.addEventListener("click", async event => {

        const button = event.target.closest("[data-return-id]");

        if (!button) {
            return;
        }

        const issueId = button.dataset.returnId;

        if (!issueId || issueId === "undefined" || issueId === "null") {
            showToast("Issue ID is missing. Cannot return this book.", true);
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to request the return of this book?"
        );

        if (!confirmed) {
            return;
        }

        button.disabled = true;
        button.textContent = "Processing...";

        try {

            const response = await fetch(API.RETURN_BOOK(issueId), {
                method: "PUT",
                headers: {
                    "Authorization": `${localStorage.getItem("tokenType") || "Bearer"} ${token}`,
                    "Content-Type": "application/json"
                }
            });

            const responseText = await response.text();

            let responseData = {};

            try {
                responseData = responseText
                    ? JSON.parse(responseText)
                    : {};
            } catch {
                responseData = { message: responseText };
            }

            if (!response.ok) {

                if (response.status === 403) {
                    throw new Error(
                        "Your account is not authorized to return books. Please contact the library administrator."
                    );
                }

                throw new Error(
                    responseData.message ||
                    responseData.error ||
                    responseText ||
                    "Unable to return this book."
                );
            }

            showToast(
                responseData.message || "Book returned successfully!"
            );

            await loadIssues();

        } catch (error) {

            console.error("Return book error:", error);

            showToast(error.message, true);

            button.disabled = false;
            button.textContent = "Return Book";
        }
    });


    // =====================================
    // TOAST MESSAGE
    // =====================================

    function showToast(message, isError = false) {

        const toast = document.getElementById("issueToast");

        toast.textContent = message;

        toast.className = isError
            ? "issue-toast show error"
            : "issue-toast show";

        setTimeout(() => {
            toast.className = "issue-toast";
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
