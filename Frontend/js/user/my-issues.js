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

    // Confirmation popup removed.
    // Return request will be sent directly.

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
