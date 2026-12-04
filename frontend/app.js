
const websiteSelect = document.getElementById("websiteSelect");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const searchMessage = document.getElementById("searchMessage");
const resultsArea = document.getElementById("resultsArea");
const historyList = document.getElementById("historyList");
const historyEmpty = document.getElementById("historyEmpty");

const API_URL = "https://filterx-api-harshpreet.onrender.com/search";

const platformNames = {
    1: "TechStore",
    2: "CareerConnect",
    3: "StudyHub"
};

// AI embedding model
let extractorPromise = null;

async function getEmbeddingModel() {
    if (!extractorPromise) {
        searchMessage.textContent =
            "Loading AI embedding model for the first time...";

        const { pipeline } = await import(
            "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2"
        );

        extractorPromise = pipeline(
            "feature-extraction",
            "Xenova/all-MiniLM-L6-v2"
        );
    }

    return extractorPromise;
}

// Generate 384-dimensional embedding
async function generateEmbedding(query) {
    const extractor = await getEmbeddingModel();

    const output = await extractor(query, {
        pooling: "mean",
        normalize: true
    });

    const embedding = Array.from(output.data);

    if (embedding.length !== 384) {
        throw new Error(
            `Expected 384 dimensions but got ${embedding.length}`
        );
    }

    return embedding;
}

// Read platform selection from landing page links.
const params = new URLSearchParams(window.location.search);
const selectedSite = params.get("site");

if (["1", "2", "3"].includes(selectedSite)) {
    websiteSelect.value = selectedSite;
}

// Safely display text in HTML.
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Convert database metadata into readable text.
function formatMetadata(metadata) {
    if (!metadata) {
        return "No additional details";
    }

    if (typeof metadata === "string") {
        return metadata;
    }

    return Object.entries(metadata)
        .map(([key, value]) => {
            const readableKey = key
                .replace(/_/g, " ")
                .replace(/\b\w/g, letter => letter.toUpperCase());

            return `${readableKey}: ${value}`;
        })
        .join(" · ");
}

// Display actual API search results.
function displayResults(results) {
    resultsArea.innerHTML = "";

    if (!results || results.length === 0) {
        resultsArea.innerHTML = `
            <div class="result-item">
                <strong>No results found</strong>
                <p>Try a different search phrase.</p>
            </div>
        `;
        return;
    }

    results.forEach(result => {
        const card = document.createElement("article");
        card.className = "result-item";

        const metadata = formatMetadata(result.metadata);
        const matchLabel = result.match_type || "Database result";

        card.innerHTML = `
            <strong>${escapeHTML(result.title)}</strong>
            <p>${escapeHTML(result.description || "")}</p>
            <div class="result-meta">
                <span>${escapeHTML(metadata)}</span>
                <span>${escapeHTML(matchLabel)}</span>
            </div>
        `;

        resultsArea.appendChild(card);
    });
}

// Add search to dashboard history.
function addHistory(query, platform) {
    if (historyEmpty) {
        historyEmpty.style.display = "none";
    }

    const entry = document.createElement("div");
    entry.className = "history-entry";

    entry.innerHTML = `
        <strong>${escapeHTML(query)}</strong>
        <div style="color:#8490a3;margin-top:5px">
            ${escapeHTML(platform)} ·
            ${new Date().toLocaleTimeString()}
        </div>
    `;

    historyList.prepend(entry);
}

// Search the live FilterX vector database.
async function performSearch() {
    const query = searchInput.value.trim();
    const websiteId = websiteSelect.value;
    const platform = platformNames[websiteId];

    if (!query) {
        searchMessage.textContent =
            "Please enter a search query first.";
        searchInput.focus();
        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";
    resultsArea.innerHTML = "";

    try {
        searchMessage.textContent =
            "Generating AI search embedding...";

        const embedding = await generateEmbedding(query);

        searchMessage.textContent =
            `Searching ${platform} using AI vector search...`;

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                embedding: embedding,
                website_id: Number(websiteId),
                limit: 5
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(
                `Server error ${response.status}: ${errorText}`
            );
        }

        const data = await response.json();

        displayResults(data.results);

        searchMessage.textContent =
            `AI semantic search completed for ${platform}.`;

        addHistory(query, platform);

    } catch (error) {
        console.error("FilterX API error:", error);

        searchMessage.textContent =
            "Search failed. Please check the backend connection.";

        resultsArea.innerHTML = `
            <div class="result-item">
                <strong>Search temporarily unavailable</strong>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;

    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Search →";
    }
}

// Search button.
searchButton.addEventListener("click", performSearch);

// Enter key search.
searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        performSearch();
    }
});

// Search suggestion buttons.
document.querySelectorAll(".suggestions button")
    .forEach(button => {
        button.addEventListener("click", () => {
            const query = button.dataset.query;

            searchInput.value = query;

            if (query.toLowerCase().includes("python")) {
                websiteSelect.value = "2";
            } else if (
                query.toLowerCase().includes("database")
            ) {
                websiteSelect.value = "3";
            } else {
                websiteSelect.value = "1";
            }

            performSearch();
        });
    });

console.log("FilterX AI vector search dashboard loaded.");
