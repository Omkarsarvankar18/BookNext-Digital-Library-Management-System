
document.addEventListener("DOMContentLoaded", () => {

    loadLibraryAnalytics();

    // Refresh analytics whenever the dashboard refresh button is clicked.
    const refreshButton = document.getElementById("refreshButton");

    if (refreshButton) {
        refreshButton.addEventListener("click", loadLibraryAnalytics);
    }

});


let monthlyChart = null;
let popularChart = null;
let categoryChart = null;


// AUTHENTICATION HEADERS

function getAnalyticsHeaders() {

    const token = localStorage.getItem("token");
    const tokenType = localStorage.getItem("tokenType") || "Bearer";

    return {
        "Authorization": `${tokenType} ${token}`,
        "Content-Type": "application/json"
    };
}


// FETCH API DATA

async function getAnalyticsData(url) {

    const response = await fetch(url, {
        method: "GET",
        headers: getAnalyticsHeaders()
    });

    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }

    return await response.json();
}


// EXTRACT ARRAYS

function extractAnalyticsArray(data, keys) {

    if (Array.isArray(data)) {
        return data;
    }

    for (const key of keys) {

        if (Array.isArray(data?.[key])) {
            return data[key];
        }
    }

    return [];
}


// UPDATE HTML

function updateAnalyticsValue(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


// LOAD ANALYTICS

async function loadLibraryAnalytics() {

    try {

        const [booksResponse, issuesResponse] = await Promise.all([
            getAnalyticsData(API.BOOKS),
            getAnalyticsData(API.ADMIN_ISSUES)
        ]);

        const books = extractAnalyticsArray(booksResponse, [
            "content",
            "data",
            "books"
        ]);

        const issues = extractAnalyticsArray(issuesResponse, [
            "content",
            "data",
            "issues"
        ]);

        calculateAnalytics(books, issues);

    } catch (error) {

        console.error("Library analytics error:", error);

        updateAnalyticsValue("mostIssuedBook", "Unable to load");
        updateAnalyticsValue("busiestMonth", "Unable to load");
        updateAnalyticsValue("analyticsTotalIssues", "N/A");

        showAnalyticsEmpty(
            "monthlyIssuesEmpty",
            "Unable to load issue data."
        );

        showAnalyticsEmpty(
            "popularBooksEmpty",
            "Unable to load issue data."
        );

        showAnalyticsEmpty(
            "categoryDistributionEmpty",
            "Unable to load book data."
        );

    }
}


// MAIN CALCULATION

function calculateAnalytics(books, issues) {

    updateAnalyticsValue("analyticsTotalIssues", issues.length);

    calculatePopularBooks(issues);

    calculateMonthlyTrends(issues);

    calculateCategoryDistribution(books);

}


// GET BOOK DETAILS FROM ISSUE

function getAnalyticsIssueBook(issue) {

    if (issue?.book && typeof issue.book === "object") {
        return issue.book;
    }

    if (issue?.bookDetails && typeof issue.bookDetails === "object") {
        return issue.bookDetails;
    }

    return {
        id: issue?.bookId,
        title: issue?.bookTitle || issue?.title || "Unknown Book"
    };
}


// MOST POPULAR BOOKS

function calculatePopularBooks(issues) {

    const bookCounts = {};

    issues.forEach(issue => {

        const book = getAnalyticsIssueBook(issue);

        const bookName = book.title || "Unknown Book";

        bookCounts[bookName] = (bookCounts[bookName] || 0) + 1;

    });

    const popularBooks = Object.entries(bookCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    if (popularBooks.length === 0) {

        updateAnalyticsValue("mostIssuedBook", "No issues yet");
        updateAnalyticsValue("mostIssuedCount", "0 issue records");

        showAnalyticsEmpty("popularBooksEmpty");

        return;
    }

    updateAnalyticsValue("mostIssuedBook", popularBooks[0][0]);

    updateAnalyticsValue(
        "mostIssuedCount",
        `${popularBooks[0][1]} issue records`
    );

    hideAnalyticsEmpty("popularBooksEmpty");

    if (popularChart) {
        popularChart.destroy();
    }

    popularChart = new Chart(
        document.getElementById("popularBooksChart"),
        {
            type: "bar",

            data: {
                labels: popularBooks.map(book => book[0]),

                datasets: [{
                    label: "Issue Count",
                    data: popularBooks.map(book => book[1]),
                    backgroundColor: "#c49a55",
                    borderRadius: 6,
                    maxBarThickness: 35
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                indexAxis: "y",

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        }
    );

}


// MONTHLY ISSUE TRENDS

function getIssueDate(issue) {

    return issue?.issueDate ||
           issue?.issuedDate ||
           issue?.createdAt ||
           issue?.createdDate ||
           issue?.date ||
           null;
}


function calculateMonthlyTrends(issues) {

    if (issues.length === 0) {

        updateAnalyticsValue("busiestMonth", "No activity yet");
        updateAnalyticsValue("busiestMonthCount", "0 books issued");

        showAnalyticsEmpty("monthlyIssuesEmpty");

        return;
    }

    const now = new Date();

    const months = [];

    for (let i = 5; i >= 0; i--) {

        const date = new Date(
            now.getFullYear(),
            now.getMonth() - i,
            1
        );

        months.push({
            key: `${date.getFullYear()}-${date.getMonth()}`,
            label: date.toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric"
            }),
            count: 0,
            date: date
        });

    }

    issues.forEach(issue => {

        const issueDateValue = getIssueDate(issue);

        if (!issueDateValue) {
            return;
        }

        const issueDate = new Date(issueDateValue);

        if (Number.isNaN(issueDate.getTime())) {
            return;
        }

        const key = `${issueDate.getFullYear()}-${issueDate.getMonth()}`;

        const month = months.find(item => item.key === key);

        if (month) {
            month.count++;
        }

    });

    const busiest = [...months]
        .sort((a, b) => b.count - a.count)[0];

    if (busiest && busiest.count > 0) {

        updateAnalyticsValue("busiestMonth", busiest.label);

        updateAnalyticsValue(
            "busiestMonthCount",
            `${busiest.count} books issued`
        );

    } else {

        updateAnalyticsValue("busiestMonth", "No activity yet");
        updateAnalyticsValue("busiestMonthCount", "No dated issue records");

    }

    const hasMonthlyData = months.some(month => month.count > 0);

    if (!hasMonthlyData) {

        showAnalyticsEmpty(
            "monthlyIssuesEmpty",
            "No dated issue records available for the last six months."
        );

        return;
    }

    hideAnalyticsEmpty("monthlyIssuesEmpty");

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(
        document.getElementById("monthlyIssuesChart"),
        {
            type: "bar",

            data: {
                labels: months.map(month => month.label),

                datasets: [{
                    label: "Books Issued",
                    data: months.map(month => month.count),
                    backgroundColor: "#183b32",
                    borderRadius: 7,
                    maxBarThickness: 45
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        }
    );

}


// CATEGORY DISTRIBUTION

function calculateCategoryDistribution(books) {

    const categoryCounts = {};

    books.forEach(book => {

        const category = String(
            book.category || "Uncategorized"
        ).trim();

        categoryCounts[category] =
            (categoryCounts[category] || 0) + 1;

    });

    const categories = Object.entries(categoryCounts);

    if (categories.length === 0) {

        showAnalyticsEmpty("categoryDistributionEmpty");

        return;
    }

    hideAnalyticsEmpty("categoryDistributionEmpty");

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(
        document.getElementById("categoryDistributionChart"),
        {
            type: "doughnut",

            data: {
                labels: categories.map(item => item[0]),

                datasets: [{
                    data: categories.map(item => item[1]),

                    backgroundColor: [
                        "#183b32",
                        "#c49a55",
                        "#7e9b86",
                        "#d7b985",
                        "#91a7a0",
                        "#a9b9a5",
                        "#b7a28a"
                    ],

                    borderWidth: 2,
                    borderColor: "#ffffff"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                },

                cutout: "65%"
            }
        }
    );

}


// EMPTY STATE HELPERS

function showAnalyticsEmpty(elementId, message) {

    const emptyElement = document.getElementById(elementId);
    const canvas = document.getElementById(
        elementId.replace("Empty", "Chart")
    );

    if (emptyElement) {

        if (message) {
            const span = emptyElement.querySelector("span");

            if (span) {
                span.textContent = message;
            }
        }

        emptyElement.classList.add("visible");
    }

    if (canvas) {
        canvas.style.visibility = "hidden";
    }

}


function hideAnalyticsEmpty(elementId) {

    const emptyElement = document.getElementById(elementId);
    const canvas = document.getElementById(
        elementId.replace("Empty", "Chart")
    );

    if (emptyElement) {
        emptyElement.classList.remove("visible");
    }

    if (canvas) {
        canvas.style.visibility = "visible";
    }

}
