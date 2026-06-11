let tips = [];
let favourites = [];
let currentCategory = "All";

const tipsContainer = document.getElementById("tipsContainer");
const favouriteContainer = document.getElementById("favouriteContainer");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const tipForm = document.getElementById("tipForm");
const tipTitle = document.getElementById("tipTitle");
const tipCategory = document.getElementById("tipCategory");
const tipContent = document.getElementById("tipContent");
const formMessage = document.getElementById("formMessage");

// ── LOAD TIPS ────────────────────────────────────────────────
async function loadTips() {
    try {
        const response = await fetch("/api/tips");
        if (!response.ok) throw new Error("Failed to load tips.");
        tips = await response.json();
    } catch (error) {
        tipsContainer.innerHTML = `<p class="text-danger">Failed to load financial tips.</p>`;
    }
}

// ── LOAD FAVOURITES ──────────────────────────────────────────
async function loadFavourites() {
    const user = localStorage.getItem('user');
    if (!user) {
        favourites = [];
        return;
    }
    try {
        const response = await fetch("/api/tips/favourites");
        if (!response.ok) throw new Error("Failed to load favourites.");
        favourites = await response.json();
    } catch (error) {
        favourites = [];
    }
}

// ── DISPLAY TIPS ─────────────────────────────────────────────
function displayTips() {
    const searchText = searchInput.value.toLowerCase();
    const filteredTips = tips.filter(function(tip) {
        const matchesCategory = currentCategory === "All" || tip.category === currentCategory;
        const matchesSearch = tip.title.toLowerCase().includes(searchText) || tip.content.toLowerCase().includes(searchText);
        return matchesCategory && matchesSearch;
    });

    tipsContainer.innerHTML = "";
    if (filteredTips.length === 0) {
        tipsContainer.innerHTML = `<p class="text-muted">No tips found.</p>`;
        return;
    }

    filteredTips.forEach(function(tip) {
        const isSaved = favourites.some(function(fav) {
            return String(fav._id) === String(tip._id);
        });

        const tipCard = document.createElement("div");
        tipCard.className = "col-md-4 mb-3";
        tipCard.innerHTML = `
            <div class="card h-100 shadow-sm">
                <div class="card-body">
                    <span class="badge bg-success mb-2">${escapeHTML(tip.category)}</span>
                    <h5 class="card-title">${escapeHTML(tip.title)}</h5>
                    <p class="card-text">${escapeHTML(tip.content)}</p>
                    <button class="btn ${isSaved ? "btn-secondary" : "btn-outline-success"} btn-sm save-btn" data-id="${tip._id}">
                        ${isSaved ? "Saved" : "Save Tip"}
                    </button>
                </div>
            </div>
        `;
        tipsContainer.appendChild(tipCard);
    });

    addSaveButtonEvents();
}

// ── SAVE FAVOURITE ───────────────────────────────────────────
function addSaveButtonEvents() {
    document.querySelectorAll(".save-btn").forEach(function(button) {
        button.addEventListener("click", async function() {
            await saveFavouriteTip(button.dataset.id);
        });
    });
}

async function saveFavouriteTip(tipId) {
    // Require login
    const user = localStorage.getItem('user');
    if (!user) {
        if (confirm('You need to login to save tips. Go to login page?')) {
            window.location.href = 'login.html';
        }
        return;
    }

    const alreadySaved = favourites.some(function(tip) {
        return String(tip._id) === String(tipId);
    });
    if (alreadySaved) return;

    try {
        const response = await fetch("/api/tips/favourite", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tipId })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Failed to save.");
        favourites.push(result.tip);
        displayTips();
        displayFavourites();
    } catch (error) {
        console.error('Failed to save favourite:', error);
    }
}

// ── DISPLAY FAVOURITES ───────────────────────────────────────
function displayFavourites() {
    favouriteContainer.innerHTML = "";
    if (favourites.length === 0) {
        favouriteContainer.innerHTML = `<p class="text-muted">No favourite tips saved yet.</p>`;
        return;
    }

    favourites.forEach(function(tip) {
        const card = document.createElement("div");
        card.className = "col-md-4 mb-3";
        card.innerHTML = `
            <div class="card h-100 border-success">
                <div class="card-body">
                    <span class="badge bg-success mb-2">${escapeHTML(tip.category)}</span>
                    <h5 class="card-title">${escapeHTML(tip.title)}</h5>
                    <p class="card-text">${escapeHTML(tip.content)}</p>
                    <button class="btn btn-danger btn-sm remove-btn" data-id="${tip._id}">Remove</button>
                </div>
            </div>
        `;
        favouriteContainer.appendChild(card);
    });

    document.querySelectorAll(".remove-btn").forEach(function(button) {
        button.addEventListener("click", async function() {
            await removeFavouriteTip(button.dataset.id);
        });
    });
}

// ── REMOVE FAVOURITE ─────────────────────────────────────────
async function removeFavouriteTip(tipId) {
    try {
        const response = await fetch(`/api/tips/favourite/${tipId}`, { method: "DELETE" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Failed to remove.");
        favourites = favourites.filter(function(tip) {
            return String(tip._id) !== String(tipId);
        });
        displayTips();
        displayFavourites();
    } catch (error) {
        console.error('Failed to remove favourite:', error);
    }
}

// ── FILTER BUTTONS ───────────────────────────────────────────
filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        currentCategory = button.dataset.category;
        filterButtons.forEach(function(btn) {
            btn.classList.remove("btn-success");
            btn.classList.add("btn-outline-success");
        });
        button.classList.remove("btn-outline-success");
        button.classList.add("btn-success");
        displayTips();
    });
});

searchInput.addEventListener("input", function() { displayTips(); });

// ── SUBMIT TIP ───────────────────────────────────────────────
tipForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    // Require login to submit
    const user = localStorage.getItem('user');
    if (!user) {
        if (confirm('You need to login to submit a tip. Go to login page?')) {
            window.location.href = 'login.html';
        }
        return;
    }

    const title = tipTitle.value.trim();
    const category = tipCategory.value;
    const content = tipContent.value.trim();

    if (!title || !category || !content) {
        formMessage.textContent = "Please fill in all fields before submitting.";
        formMessage.style.color = "red";
        return;
    }

    try {
        const response = await fetch("/api/tips", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, category, content })
        });
        const result = await response.json();
        if (response.ok) {
            formMessage.textContent = result.message;
            formMessage.style.color = "green";
            tipForm.reset();
        } else {
            formMessage.textContent = result.message;
            formMessage.style.color = "red";
        }
    } catch (error) {
        formMessage.textContent = "Something went wrong while submitting the tip.";
        formMessage.style.color = "red";
    }
});

// ── HELPER ───────────────────────────────────────────────────
function escapeHTML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// ── INIT ─────────────────────────────────────────────────────
async function initializeTipsPage() {
    await loadTips();
    await loadFavourites();
    displayTips();
    displayFavourites();
}

initializeTipsPage();