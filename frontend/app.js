
const websiteSelect = document.getElementById("websiteSelect");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const searchMessage = document.getElementById("searchMessage");
const resultsArea = document.getElementById("resultsArea");
const historyList = document.getElementById("historyList");
const historyEmpty = document.getElementById("historyEmpty");

const demoResults = {
    1: [
        {
            title: "Dell Programming Laptop",
            description: "Affordable laptop for coding and university students.",
            metadata: "16GB RAM · Dell · $850",
            similarity: "66.72%"
        },
        {
            title: "HP Student Laptop",
            description: "Reliable laptop for programming and study.",
            metadata: "16GB RAM · HP · $920",
            similarity: "64.56%"
        },
        {
            title: "Lenovo Gaming Laptop",
            description: "Powerful laptop with 32GB RAM.",
            metadata: "32GB RAM · Lenovo · $1,200",
            similarity: "54.96%"
        }
    ],
    2: [
        {
            title: "Junior Python Developer",
            description: "Entry-level Python and SQL developer position.",
            metadata: "Toronto · $60,000 · 1 year experience",
            similarity: "58.43%"
        },
        {
            title: "Data Analyst",
            description: "Data analyst role using Python and Excel.",
            metadata: "Brampton · $65,000 · 2 years experience",
            similarity: "45.11%"
        }
    ],
    3: [
        {
            title: "Database Normalization Tutorial",
            description: "Beginner-friendly DBMS normalization tutorial.",
            metadata: "DBMS · Beginner · PDF",
            similarity: "61.20%"
        },
        {
            title: "Introduction to SQL",
            description: "Learn SQL basics through practical lessons.",
            metadata: "Computer Science · Beginner · Video",
            similarity: "60.93%"
        }
    ]
};

const platformNames = {
    1: "TechStore",
    2: "CareerConnect",
    3: "StudyHub"
};

// Read platform selection from landing page links.
const params = new URLSearchParams(window.location.search);
const selectedSite = params.get("site");

if (["1", "2", "3"].includes(selectedSite)) {
    websiteSelect.value = selectedSite;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function displayResults(results) {
    resultsArea.innerHTML = "";

    results.forEach(result => {
        const card = document.createElement("article");
        card.className = "result-item";

        card.innerHTML = `
            <strong>${escapeHTML(result.title)}</strong>
            <p>${escapeHTML(result.description)}</p>
            <div class="result-meta">
                <span>${escapeHTML(result.metadata)}</span>
                <span>${escapeHTML(result.similarity)} match</span>
            </div>
        `;

        resultsArea.appendChild(card);
    });
}

function addHistory(query, platform) {
    historyEmpty.style.display = "none";

    const entry = document.createElement("div");
    entry.className = "history-entry";

    entry.innerHTML = `
        <strong>${escapeHTML(query)}</strong>
        <div style="color:#8490a3;margin-top:5px">
            ${escapeHTML(platform)} · ${new Date().toLocaleTimeString()}
        </div>
    `;

    historyList.prepend(entry);
}

function performSearch() {
    const query = searchInput.value.trim();
    const websiteId = websiteSelect.value;
    const platform = platformNames[websiteId];

    if (!query) {
        searchMessage.textContent = "Please enter a search query first.";
        searchInput.focus();
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";

    resultsArea.innerHTML = "";

    searchMessage.textContent =
        `Showing saved demonstration results for ${platform}. Live API connection is not configured yet.`;

    setTimeout(() => {
        displayResults(demoResults[websiteId]);
        addHistory(query, platform);

        searchButton.disabled = false;
        searchButton.textContent = "Search →";
    }, 500);
}

searchButton.addEventListener("click", performSearch);

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        performSearch();
    }
});

// Search suggestion buttons.
document.querySelectorAll(".suggestions button").forEach(button => {
    button.addEventListener("click", () => {
        const query = button.dataset.query;

        searchInput.value = query;

        if (query.toLowerCase().includes("python")) {
            websiteSelect.value = "2";
        } else if (query.toLowerCase().includes("database")) {
            websiteSelect.value = "3";
        } else {
            websiteSelect.value = "1";
        }

        performSearch();
    });
});

console.log("FilterX dashboard interface loaded successfully.");
