const API_KEY = "9abb8560201ad23d61258235d5e8ec11";
const BASE_URL = "http://api.mediastack.com/v1/news";

const newsGrid = document.getElementById("newsGrid");
const statusEl = document.getElementById("status");
const refreshBtn = document.getElementById("refreshBtn");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const countrySelect = document.getElementById("countrySelect");
const navLinks = document.querySelectorAll(".nav-link");

let currentCategory = "";
let currentCountry = "in";
let page = 1;
const PAGE_SIZE = 12;

function setStatus(message, type = "") {
    statusEl.textContent = message || "";
    statusEl.className = "status"; // reset
    if (type === "loading") statusEl.classList.add("status--loading");
    if (type === "error") statusEl.classList.add("status--error");
}

function formatDate(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function createNewsCard(article) {
    const {
        image,
        title,
        description,
        author,
        source,
        category,
        language,
        country,
        published_at,
        url,
    } = article;

    const card = document.createElement("article");
    card.className = "news-card";

    // Image
    const imgWrapper = document.createElement("div");
    imgWrapper.className = "news-card__image-wrapper";

    const imgEl = document.createElement("img");
    imgEl.className = "news-card__image";
    imgEl.loading = "lazy";
    imgEl.src =
        image ||
        "https://images.pexels.com/photos/261949/pexels-photo-261949.jpeg?auto=compress&cs=tinysrgb&w=1200";
    imgEl.alt = title || "News image";

    imgWrapper.appendChild(imgEl);
    card.appendChild(imgWrapper);

    // Body
    const body = document.createElement("div");
    body.className = "news-card__body";

    // Chip row
    const chipRow = document.createElement("div");
    chipRow.className = "news-chip-row";

    const chip = document.createElement("div");
    chip.className = "news-chip";

    const dot = document.createElement("span");
    dot.className = "news-chip__dot";

    const chipText = document.createElement("span");
    chipText.textContent =
        (category && category.toUpperCase()) || "TOP STORY";

    chip.appendChild(dot);
    chip.appendChild(chipText);

    const region = document.createElement("div");
    region.className = "news-region";
    const regionParts = [];
    if (language) regionParts.push(language.toUpperCase());
    if (country) regionParts.push(country.toUpperCase());
    region.textContent = regionParts.join(" • ");

    chipRow.appendChild(chip);
    chipRow.appendChild(region);

    // Title
    const titleEl = document.createElement("h2");
    titleEl.className = "news-title";
    titleEl.textContent = title || "Untitled story";

    // Meta
    const meta = document.createElement("div");
    meta.className = "news-meta";
    const parts = [];
    if (source) parts.push(source);
    if (author) parts.push(author);
    const dateStr = formatDate(published_at);
    if (dateStr) parts.push(dateStr);
    meta.textContent = parts.join(" • ");

    // Description
    const desc = document.createElement("p");
    desc.className = "news-description";
    desc.textContent =
        description ||
        "No description available. Tap ‘Read full story’ to open the article.";

    // Footer
    const footer = document.createElement("div");
    footer.className = "news-footer";

    const link = document.createElement("a");
    link.className = "news-link";
    link.href = url || "#";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.innerHTML = `<span>Read full story</span><span>↗</span>`;

    footer.appendChild(link);

    // Assemble
    body.appendChild(chipRow);
    body.appendChild(titleEl);
    body.appendChild(meta);
    body.appendChild(desc);
    body.appendChild(footer);

    card.appendChild(body);

    return card;
}

async function fetchNews({ reset = false } = {}) {
    if (reset) {
        page = 1;
        newsGrid.innerHTML = "";
    }

    const offset = (page - 1) * PAGE_SIZE;

    const params = new URLSearchParams({
        access_key: API_KEY,
        sort: "published_desc",
        limit: PAGE_SIZE.toString(),
        offset: offset.toString(),
        languages: "en",
    });

    if (currentCountry) params.set("countries", currentCountry);
    if (currentCategory) params.set("categories", currentCategory);

    const url = `${BASE_URL}?${params.toString()}`;

    try {
        setStatus("Loading latest headlines…", "loading");
        loadMoreBtn.classList.add("hidden");

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const json = await response.json();

        const articles = Array.isArray(json.data) ? json.data : [];

        if (reset && articles.length === 0) {
            setStatus("No stories found for this filter.", "error");
            return;
        }

        if (!reset && articles.length === 0) {
            setStatus("No more stories available.", "error");
            return;
        }

        const fragment = document.createDocumentFragment();
        articles.forEach((article) => {
            fragment.appendChild(createNewsCard(article));
        });
        newsGrid.appendChild(fragment);

        setStatus("");

        if (articles.length === PAGE_SIZE) {
            // probably more pages
            loadMoreBtn.classList.remove("hidden");
            page += 1;
        } else {
            loadMoreBtn.classList.add("hidden");
        }
    } catch (err) {
        console.error("Error while fetching news:", err);
        setStatus(
            "Could not load news. Please check your connection or try again.",
            "error"
        );
    }
}

/* EVENT HANDLERS */

// Top nav categories
navLinks.forEach((btn) => {
    btn.addEventListener("click", () => {
        navLinks.forEach((b) => b.classList.remove("nav-link--active"));
        btn.classList.add("nav-link--active");

        currentCategory = btn.dataset.category || "";
        fetchNews({ reset: true });
    });
});

// Country select
countrySelect.addEventListener("change", () => {
    currentCountry = countrySelect.value || "";
    fetchNews({ reset: true });
});

// Refresh button
refreshBtn.addEventListener("click", () => {
    fetchNews({ reset: true });
});

// Load more button
loadMoreBtn.addEventListener("click", () => {
    fetchNews({ reset: false });
});

// Initial load
window.addEventListener("DOMContentLoaded", () => {
    // set default country from select
    currentCountry = countrySelect.value || "";
    fetchNews({ reset: true });
});
