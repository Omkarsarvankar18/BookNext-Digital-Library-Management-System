
document.addEventListener("DOMContentLoaded", () => {

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName") || "Library Member";
    const userEmail = localStorage.getItem("userEmail") || "Not available";
    const userRole = localStorage.getItem("userRole") || "USER";

    // Check login session
    if (!token || !userId) {
        window.location.href = "../login.html";
        return;
    }

    // Prevent admin from opening customer profile
    if (userRole.toUpperCase().includes("ADMIN")) {
        window.location.href = "../admin/dashboard.html";
        return;
    }

    const getInitial = (name) => {
        return name.trim().charAt(0).toUpperCase() || "U";
    };

    const initial = getInitial(userName);

    // Sidebar details
    document.getElementById("sidebarName").textContent = userName;
    document.getElementById("sidebarAvatar").textContent = initial;

    // Welcome section
    document.getElementById("profileAvatar").textContent = initial;
    document.getElementById("welcomeName").textContent = userName;
    document.getElementById("welcomeEmail").textContent = userEmail;

    // Personal information
    document.getElementById("profileName").textContent = userName;
    document.getElementById("profileEmail").textContent = userEmail;
    document.getElementById("profileId").textContent = userId;
    document.getElementById("profileRole").textContent = userRole.toUpperCase();
    document.getElementById("welcomeRole").textContent =
        userRole.toUpperCase() + " ACCOUNT";

    // Fetch user's issue information
    loadIssueStatistics();

    async function loadIssueStatistics() {
        try {
            const response = await fetch(
                `${API_BASE_URL}/api/issues/user/${encodeURIComponent(userId)}`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            if (!response.ok) {
                throw new Error("Unable to load library activity");
            }

            const result = await response.json();

            let issues = [];

            if (Array.isArray(result)) {
                issues = result;
            } else if (Array.isArray(result.content)) {
                issues = result.content;
            } else if (Array.isArray(result.data)) {
                issues = result.data;
            } else if (Array.isArray(result.issues)) {
                issues = result.issues;
            }

            const total = issues.length;

            const returned = issues.filter(issue => {
                const status = String(issue.status || "").toUpperCase();
                return status.includes("RETURN");
            }).length;

            const active = issues.filter(issue => {
                const status = String(issue.status || "").toUpperCase();
                return !status.includes("RETURN") &&
                       !status.includes("COMPLETE");
            }).length;

            document.getElementById("totalIssues").textContent = total;
            document.getElementById("activeIssues").textContent = active;
            document.getElementById("returnedIssues").textContent = returned;

        } catch (error) {
            console.error("Profile issue statistics:", error);

            document.getElementById("totalIssues").textContent = "—";
            document.getElementById("activeIssues").textContent = "—";
            document.getElementById("returnedIssues").textContent = "—";
        }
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

    document.getElementById("logoutButton")
        .addEventListener("click", logout);

    document.getElementById("profileLogoutButton")
        .addEventListener("click", logout);

});
