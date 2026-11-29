
// BOOKNEXT - MANAGE USERS

const USERS_API = `${API_BASE_URL}/api/users`;

const token = localStorage.getItem("token");
const tokenType = localStorage.getItem("tokenType") || "Bearer";
const currentRole = (localStorage.getItem("userRole") || "").toUpperCase();

let allUsers = [];

// AUTHENTICATION
if (!token) {
    window.location.href = "../login.html";
}

if (currentRole !== "ADMIN") {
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

// GET USER NAME
function getUserName(user) {
    return user.name ||
        user.fullName ||
        user.username ||
        user.userName ||
        "Unnamed User";
}

// GET USER EMAIL
function getUserEmail(user) {
    return user.email ||
        user.emailAddress ||
        "Not available";
}

// GET USER ID
function getUserId(user) {
    return user.id ?? user.userId ?? user.user_id ?? "N/A";
}

// GET USER ROLE
function getUserRole(user) {
    return String(
        user.role ||
        user.userRole ||
        user.authorities?.[0]?.authority ||
        "USER"
    ).replace("ROLE_", "").toUpperCase();
}

// GET RESPONSE ARRAY
function extractUsers(response) {
    if (Array.isArray(response)) {
        return response;
    }

    if (Array.isArray(response.content)) {
        return response.content;
    }

    if (Array.isArray(response.data)) {
        return response.data;
    }

    if (Array.isArray(response.users)) {
        return response.users;
    }

    if (Array.isArray(response.results)) {
        return response.results;
    }

    return [];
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

// LOAD USERS
async function loadUsers() {
    const tableBody = document.getElementById("usersTableBody");
    const mobileList = document.getElementById("usersMobileList");

    tableBody.innerHTML = `
        <tr>
            <td colspan="5" class="table-message">
                <i class="fa-solid fa-spinner fa-spin"></i>
                Loading users...
            </td>
        </tr>
    `;

    mobileList.innerHTML = "";

    try {
        const response = await fetch(USERS_API, {
            method: "GET",
            headers: {
                "Authorization": `${tokenType} ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (response.status === 401 || response.status === 403) {
            throw new Error(
                `Access denied (${response.status}). Check your admin authorization and backend endpoint.`
            );
        }

        if (!response.ok) {
            throw new Error(
                `Unable to load users. Server returned ${response.status}.`
            );
        }

        const result = await response.json();

        allUsers = extractUsers(result);

        updateStatistics();
        renderUsers();

    } catch (error) {
        console.error("Manage Users Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="table-message">
                    ${escapeHTML(error.message)}
                    <br><br>
                    Check whether GET /api/users exists in your backend.
                </td>
            </tr>
        `;

        mobileList.innerHTML = `
            <div class="table-message">
                ${escapeHTML(error.message)}
            </div>
        `;

        document.getElementById("totalUsers").textContent = "0";
        document.getElementById("totalAdmins").textContent = "0";
        document.getElementById("totalCustomers").textContent = "0";
        document.getElementById("usersCount").textContent =
            "Unable to load users";
    }
}

// UPDATE STATISTICS
function updateStatistics() {
    const admins = allUsers.filter(
        user => getUserRole(user) === "ADMIN"
    );

    const customers = allUsers.filter(
        user => getUserRole(user) === "USER"
    );

    document.getElementById("totalUsers").textContent =
        allUsers.length;

    document.getElementById("totalAdmins").textContent =
        admins.length;

    document.getElementById("totalCustomers").textContent =
        customers.length;
}

// FILTER USERS
function getFilteredUsers() {
    const searchText = document
        .getElementById("searchUsers")
        .value.trim()
        .toLowerCase();

    const selectedRole = document.getElementById("roleFilter").value;

    return allUsers.filter(user => {
        const name = getUserName(user).toLowerCase();
        const email = getUserEmail(user).toLowerCase();
        const id = String(getUserId(user)).toLowerCase();
        const role = getUserRole(user);

        const matchesSearch =
            name.includes(searchText) ||
            email.includes(searchText) ||
            id.includes(searchText);

        const matchesRole =
            selectedRole === "ALL" ||
            role === selectedRole;

        return matchesSearch && matchesRole;
    });
}

// RENDER USERS
function renderUsers() {
    const tableBody = document.getElementById("usersTableBody");
    const mobileList = document.getElementById("usersMobileList");

    const filteredUsers = getFilteredUsers();

    document.getElementById("usersCount").textContent =
        `Showing ${filteredUsers.length} of ${allUsers.length} users`;

    if (filteredUsers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="table-message">
                    No users found.
                </td>
            </tr>
        `;

        mobileList.innerHTML = `
            <div class="table-message">No users found.</div>
        `;

        return;
    }

    tableBody.innerHTML = filteredUsers.map((user, index) => {
        const id = getUserId(user);
        const name = getUserName(user);
        const email = getUserEmail(user);
        const role = getUserRole(user);

        const badgeClass =
            role === "ADMIN" ? "role-admin" : "role-user";

        return `
            <tr>
                <td>
                    <div class="table-user">
                        <div class="table-user-avatar">
                            ${escapeHTML(name.charAt(0).toUpperCase())}
                        </div>

                        <div class="table-user-info">
                            <strong>${escapeHTML(name)}</strong>
                            <small>BookNext Member</small>
                        </div>
                    </div>
                </td>

                <td>#${escapeHTML(id)}</td>

                <td>${escapeHTML(email)}</td>

                <td>
                    <span class="role-badge ${badgeClass}">
                        ${escapeHTML(role)}
                    </span>
                </td>

                <td>
                    <button
                        class="view-user-button"
                        data-user-index="${index}"
                    >
                        <i class="fa-regular fa-eye"></i>
                        View
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    mobileList.innerHTML = filteredUsers.map((user, index) => {
        const name = getUserName(user);
        const email = getUserEmail(user);
        const id = getUserId(user);
        const role = getUserRole(user);

        const badgeClass =
            role === "ADMIN" ? "role-admin" : "role-user";

        return `
            <div class="mobile-user-card">

                <div class="mobile-user-top">
                    <div class="table-user-avatar">
                        ${escapeHTML(name.charAt(0).toUpperCase())}
                    </div>

                    <div class="mobile-user-info">
                        <strong>${escapeHTML(name)}</strong>
                        <small>${escapeHTML(email)}</small>
                    </div>
                </div>

                <div class="mobile-user-meta">
                    <div>
                        <small>ID: #${escapeHTML(id)}</small>
                        <br>
                        <span class="role-badge ${badgeClass}">
                            ${escapeHTML(role)}
                        </span>
                    </div>

                    <button
                        class="view-user-button"
                        data-user-index="${index}"
                    >
                        <i class="fa-regular fa-eye"></i>
                        View
                    </button>
                </div>

            </div>
        `;
    }).join("");
}

// OPEN USER DETAILS
function openUserDetails(index) {
    const filteredUsers = getFilteredUsers();
    const user = filteredUsers[index];

    if (!user) return;

    const name = getUserName(user);
    const email = getUserEmail(user);
    const id = getUserId(user);
    const role = getUserRole(user);

    document.getElementById("detailAvatar").textContent =
        name.charAt(0).toUpperCase();

    document.getElementById("detailName").textContent = name;
    document.getElementById("detailRole").textContent = role;
    document.getElementById("detailId").textContent = id;
    document.getElementById("detailFullName").textContent = name;
    document.getElementById("detailEmail").textContent = email;
    document.getElementById("detailRoleText").textContent = role;

    document.getElementById("userModal").classList.add("show");
}

// EVENT LISTENERS
document.getElementById("searchUsers").addEventListener(
    "input",
    renderUsers
);

document.getElementById("roleFilter").addEventListener(
    "change",
    renderUsers
);

document.getElementById("refreshUsers").addEventListener(
    "click",
    loadUsers
);

// VIEW BUTTONS
document.addEventListener("click", event => {
    const button = event.target.closest("[data-user-index]");

    if (button) {
        openUserDetails(Number(button.dataset.userIndex));
    }
});

// CLOSE MODAL
function closeUserModal() {
    document.getElementById("userModal").classList.remove("show");
}

document.getElementById("closeUserModal").addEventListener(
    "click",
    closeUserModal
);

document.getElementById("doneUserModal").addEventListener(
    "click",
    closeUserModal
);

document.getElementById("userModal").addEventListener(
    "click",
    event => {
        if (event.target.id === "userModal") {
            closeUserModal();
        }
    }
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
loadUsers();
