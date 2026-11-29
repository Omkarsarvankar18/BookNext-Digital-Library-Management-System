
document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    // Redirect if already logged in
    const existingToken = localStorage.getItem("token");
    const existingRole = localStorage.getItem("userRole");

    if (existingToken && existingRole) {
        redirectUser(existingRole);
    }

    // =====================================
    // LOGIN
    // =====================================

    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;

            const message = document.getElementById("authMessage");
            const submitBtn = loginForm.querySelector("button[type='submit']");

            try {
                submitBtn.disabled = true;
                submitBtn.textContent = "Signing in...";
                showMessage(message, "Signing you in...", "info");

                const response = await fetch(API.LOGIN, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || data.error || "Invalid email or password."
                    );
                }

                // Save authentication details
                localStorage.setItem("token", data.token);
                localStorage.setItem("tokenType", data.tokenType || "Bearer");
                localStorage.setItem("userId", data.id);
                localStorage.setItem("userName", data.name);
                localStorage.setItem("userEmail", data.email);
                localStorage.setItem("userRole", data.role);

                showMessage(message, "Login successful! Redirecting...", "success");

                setTimeout(() => {
                    redirectUser(data.role);
                }, 700);

            } catch (error) {
                showMessage(message, error.message, "error");
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = "Sign In";
            }
        });
    }

    // =====================================
    // REGISTRATION
    // =====================================

    if (registerForm) {
        registerForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("registerName").value.trim();
            const email = document.getElementById("registerEmail").value.trim();
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            const message = document.getElementById("authMessage");
            const submitBtn = registerForm.querySelector("button[type='submit']");

            if (password !== confirmPassword) {
                showMessage(message, "Passwords do not match.", "error");
                return;
            }

            if (password.length < 6) {
                showMessage(message, "Password must contain at least 6 characters.", "error");
                return;
            }

            try {
                submitBtn.disabled = true;
                submitBtn.textContent = "Creating account...";

                showMessage(message, "Creating your account...", "info");

                const response = await fetch(API.REGISTER, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || data.error || "Registration failed."
                    );
                }

                showMessage(
                    message,
                    "Account created successfully! Redirecting to login...",
                    "success"
                );

                registerForm.reset();

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1200);

            } catch (error) {
                showMessage(message, error.message, "error");
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = "Create Account";
            }
        });
    }
});


// =====================================
// ROLE-BASED REDIRECTION
// =====================================

function redirectUser(role) {

    const normalizedRole = String(role).toUpperCase();

    if (normalizedRole.includes("ADMIN")) {
        window.location.href = "admin/dashboard.html";
    } else {
        window.location.href = "user/dashboard.html";
    }
}


// =====================================
// MESSAGE DISPLAY
// =====================================

function showMessage(element, message, type) {

    if (!element) return;

    element.textContent = message;
    element.className = `auth-message ${type}`;
    element.style.display = "block";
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
