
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

    loadIssues();

    document.getElementById("refreshIssues").addEventListener("click", loadIssues);

    document.getElementById("issueSearch").addEventListener("input", filterIssues);
    document.getElementById("statusFilter").addEventListener("change", filterIssues);

    document.getElementById("openIssueModal").addEventListener("click", openIssueModal);
    document.getElementById("closeIssueModal").addEventListener("click", closeIssueModal);
    document.getElementById("cancelIssue").addEventListener("click", closeIssueModal);

    document.getElementById("issueForm").addEventListener("submit", issueBook);

    document.getElementById("issueModal").addEventListener("click", event => {
        if (event.target.id === "issueModal") {
            closeIssueModal();
        }
    });

    document.getElementById("logoutButton").addEventListener("click", logout);
});

let allIssues = [];

function authHeaders() {
    return {
        "Authorization": `${localStorage.getItem("tokenType") || "Bearer"} ${localStorage.getItem("token")}`,
        "Content-Type": "application/json"
    };
}

function extractIssues(data) {

    if (Array.isArray(data)) return data;

    if (data && typeof data === "object") {
        return data.content || data.data || data.issues || [];
    }

    return [];
}

function getIssueId(issue) {
    return issue.id ?? issue.issueId ?? issue.bookIssueId;
}

function getBookTitle(issue) {
    return issue.book?.title ||
           issue.bookDetails?.title ||
           issue.bookTitle ||
           issue.title ||
           "Book information unavailable";
}

function getBookAuthor(issue) {
    return issue.book?.author ||
           issue.bookDetails?.author ||
           issue.bookAuthor ||
           issue.author ||
           "";
}

function getMemberName(issue) {
    return issue.user?.name ||
           issue.user?.fullName ||
           issue.userDetails?.name ||
           issue.userName ||
           issue.memberName ||
           "Member information unavailable";
}

function getMemberId(issue) {
    return issue.user?.id ??
           issue.user?.userId ??
           issue.userDetails?.id ??
           issue.userId ??
           issue.memberId ??
           "—";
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
           issue.expectedReturnDate ||
           issue.returnDate ||
           null;
}

function getReturnDate(issue) {
    return issue.actualReturnDate ||
           issue.returnedDate ||
           issue.returnedAt ||
           null;
}

function isReturned(issue) {
    const status = String(issue.status || "").toUpperCase();

    return ["RETURNED", "COMPLETED"].includes(status) ||
           Boolean(getReturnDate(issue));
}

function isOverdue(issue) {

    if (isReturned(issue)) return false;

    const status = String(issue.status || "").toUpperCase();

    if (status === "OVERDUE") return true;

    const dueDate = getDueDate(issue);

    if (!dueDate) return false;

    const due = new Date(dueDate);

    if (Number.isNaN(due.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    return due < today;
}

function getStatus(issue) {

    if (isReturned(issue)) return "RETURNED";
    if (isOverdue(issue)) return "OVERDUE";

    return "ACTIVE";
}

function formatDate(dateValue) {

    if (!dateValue) return "—";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

async function getErrorMessage(response) {

    const text = await response.text();

    if (!text) {
        return `Request failed with status ${response.status}`;
    }

    try {
        const data = JSON.parse(text);

        return data.message ||
               data.error ||
               data.detail ||
               text;

    } catch {
        return text;
    }
}

// Load all issue records
async function loadIssues() {

    const tableBody = document.getElementById("issuesTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="issues-message">
                Loading issue records...
            </td>
        </tr>
    `;

    try {

        const response = await fetch(`${API_BASE_URL}/api/issues`, {
            method: "GET",
            headers: authHeaders()
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        const data = await response.json();

        allIssues = extractIssues(data);

        updateIssueStatistics();
        filterIssues();

    } catch (error) {

        console.error("Issue loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="issues-message">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

        document.getElementById("issuesMobileList").innerHTML =
            `<p class="issues-message">${escapeHTML(error.message)}</p>`;

        showToast(error.message);
    }
}

// Update statistics
function updateIssueStatistics() {

    const returned = allIssues.filter(isReturned);
    const overdue = allIssues.filter(isOverdue);
    const active = allIssues.filter(issue =>
        !isReturned(issue) && !isOverdue(issue)
    );

    document.getElementById("totalIssues").textContent = allIssues.length;
    document.getElementById("activeIssues").textContent = active.length;
    document.getElementById("returnedIssues").textContent = returned.length;
    document.getElementById("overdueIssues").textContent = overdue.length;
}

// Search and filter
function filterIssues() {

    const search = document.getElementById("issueSearch")
        .value.toLowerCase().trim();

    const selectedStatus = document.getElementById("statusFilter").value;

    const filtered = allIssues.filter(issue => {

        const bookTitle = getBookTitle(issue).toLowerCase();
        const author = getBookAuthor(issue).toLowerCase();
        const member = getMemberName(issue).toLowerCase();
        const memberId = String(getMemberId(issue)).toLowerCase();

        const matchesSearch =
            bookTitle.includes(search) ||
            author.includes(search) ||
            member.includes(search) ||
            memberId.includes(search);

        const matchesStatus =
            !selectedStatus || getStatus(issue) === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    displayIssues(filtered);
}

// Render desktop and mobile records
function displayIssues(issues) {

    const tableBody = document.getElementById("issuesTableBody");
    const mobileList = document.getElementById("issuesMobileList");

    document.getElementById("issuesCount").textContent =
        `Showing ${issues.length} of ${allIssues.length} records`;

    if (issues.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="issues-message">
                    No issue records found.
                </td>
            </tr>
        `;

        mobileList.innerHTML =
            '<p class="issues-message">No issue records found.</p>';

        return;
    }

    const sortedIssues = [...issues].sort((a, b) => {
        const dateA = new Date(getIssueDate(a) || 0).getTime();
        const dateB = new Date(getIssueDate(b) || 0).getTime();
        return dateB - dateA;
    });

    tableBody.innerHTML = sortedIssues.map(issue => {

        const id = getIssueId(issue);
        const status = getStatus(issue);
        const returned = status === "RETURNED";

        const statusClass = status.toLowerCase();

        return `
            <tr>
                <td>
                    <div class="issue-book-cell">
                        <strong>${escapeHTML(getBookTitle(issue))}</strong>
                        <small>${escapeHTML(getBookAuthor(issue))}</small>
                    </div>
                </td>

                <td>
                    <div class="issue-member-cell">
                        <strong>${escapeHTML(getMemberName(issue))}</strong>
                        <small>Member ID: ${escapeHTML(getMemberId(issue))}</small>
                    </div>
                </td>

                <td>${formatDate(getIssueDate(issue))}</td>
                <td>${formatDate(getDueDate(issue))}</td>

                <td>
                    <span class="issue-status ${statusClass}">
                        ${status}
                    </span>
                </td>

                <td>
                    ${returned
                        ? '<span class="returned-label">Returned</span>'
                        : `<button class="return-button"
                                   onclick="returnBook('${escapeHTML(id)}')">
                               <i class="fa-solid fa-check"></i>
                               Mark Returned
                           </button>`
                    }
                </td>
            </tr>
        `;

    }).join("");

    mobileList.innerHTML = sortedIssues.map(issue => {

        const id = getIssueId(issue);
        const status = getStatus(issue);
        const returned = status === "RETURNED";

        return `
            <div class="mobile-issue-card">

                <div class="mobile-issue-heading">
                    <div>
                        <strong>${escapeHTML(getBookTitle(issue))}</strong>
                        <small>${escapeHTML(getBookAuthor(issue))}</small>
                        <small>${escapeHTML(getMemberName(issue))} · Member ID: ${escapeHTML(getMemberId(issue))}</small>
                    </div>

                    <span class="issue-status ${status.toLowerCase()}">
                        ${status}
                    </span>
                </div>

                <div class="mobile-issue-meta">
                    <span>Issued: ${formatDate(getIssueDate(issue))}</span>
                    <span>Due: ${formatDate(getDueDate(issue))}</span>
                </div>

                ${returned
                    ? '<span class="returned-label">This book has been returned.</span>'
                    : `<button class="mobile-return-button"
                               onclick="returnBook('${escapeHTML(id)}')">
                           <i class="fa-solid fa-check"></i>
                           Mark Returned
                       </button>`
                }

            </div>
        `;

    }).join("");
}

// Return a book
async function returnBook(issueId) {

    if (!issueId || issueId === "undefined") {
        showToast("Issue ID is missing from the API response.");
        return;
    }

    const confirmed = confirm("Are you sure you want to mark this book as returned?");

    if (!confirmed) return;

    try {

        const response = await fetch(
            API.RETURN_BOOK(issueId),
            {
                method: "PUT",
                headers: authHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        showToast("Book returned successfully!");

        await loadIssues();

    } catch (error) {

        console.error("Return book error:", error);
        showToast(error.message);

    }
}

// Issue a book to a member
function openIssueModal() {

    document.getElementById("issueForm").reset();
    document.getElementById("issueModal").classList.add("show");
}

function closeIssueModal() {
    document.getElementById("issueModal").classList.remove("show");
}

async function issueBook(event) {

    event.preventDefault();

    const userId = document.getElementById("issueUserId").value.trim();
    const bookId = document.getElementById("issueBookId").value.trim();

    if (!userId || !bookId || Number(userId) <= 0 || Number(bookId) <= 0) {
        showToast("Please enter valid User ID and Book ID.");
        return;
    }

    const button = document.getElementById("submitIssue");

    button.disabled = true;
    button.textContent = "Processing...";

    try {

        const url =
            `${API_BASE_URL}/api/issues/issue?userId=${encodeURIComponent(userId)}&bookId=${encodeURIComponent(bookId)}`;

        const response = await fetch(url, {
            method: "POST",
            headers: authHeaders()
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        closeIssueModal();

        showToast("Book issued successfully!");

        await loadIssues();

    } catch (error) {

        console.error("Issue book error:", error);
        showToast(error.message);

    } finally {

        button.disabled = false;
        button.innerHTML =
            '<i class="fa-solid fa-book"></i> Confirm Issue';
    }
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

    const toast = document.getElementById("issuesToast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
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
