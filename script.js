"use strict";

const STORAGE_KEY = "netflix-clone-my-list";
const cards = Array.from(document.querySelectorAll(".film-card"));
const rows = Array.from(document.querySelectorAll(".film-row"));
const searchInput = document.querySelector("#search-input");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const catalogTitle = document.querySelector("#catalog-title");
const resultsMessage = document.querySelector("#results-message");
const emptyState = document.querySelector("#empty-state");
const detailsDialog = document.querySelector("#details-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogDescription = document.querySelector("#dialog-description");
const dialogPlayButton = document.querySelector(".dialog-play");
const toast = document.querySelector("#toast");

let activeFilter = "all";
let toastTimeout;
let savedTitles = [];

try {
    const storedTitles = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(storedTitles) && storedTitles.every((id) => typeof id === "string")) {
        savedTitles = storedTitles;
    } else {
        showToast("La liste enregistrée est invalide et n'a pas été chargée.");
    }
} catch (error) {
    if (error instanceof SyntaxError) {
        showToast("La liste enregistrée est illisible.");
    } else {
        throw error;
    }
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
        toast.classList.remove("is-visible");
    }, 2800);
}

function updateSavedButtons() {
    document.querySelectorAll(".list-toggle").forEach((button) => {
        const card = button.closest(".film-card");
        const isSaved = savedTitles.includes(card.dataset.id);
        button.setAttribute("aria-pressed", String(isSaved));
        button.textContent = isSaved ? "✓" : "＋";
        button.setAttribute(
            "aria-label",
            `${isSaved ? "Retirer" : "Ajouter"} ${card.dataset.title} ${isSaved ? "de" : "à"} Ma liste`
        );
    });
}

function applyFilters() {
    const query = searchInput.value.trim().toLocaleLowerCase("fr");
    let visibleCount = 0;

    cards.forEach((card) => {
        const matchesFilter = activeFilter === "all"
            || (activeFilter === "my-list"
                ? savedTitles.includes(card.dataset.id)
                : card.dataset.type === activeFilter);
        const searchableText = `${card.dataset.title} ${card.dataset.description} ${card.textContent}`
            .toLocaleLowerCase("fr");
        const isVisible = matchesFilter && searchableText.includes(query);

        card.hidden = !isVisible;
        if (isVisible) {
            visibleCount += 1;
        }
    });

    rows.forEach((row) => {
        row.hidden = !Array.from(row.querySelectorAll(".film-card")).some((card) => !card.hidden);
    });

    const titles = {
        all: "Tendances du moment",
        series: "Séries à découvrir",
        films: "Films à découvrir",
        "my-list": "Ma liste"
    };
    catalogTitle.textContent = titles[activeFilter];
    resultsMessage.textContent = query
        ? `${visibleCount} résultat${visibleCount === 1 ? "" : "s"}`
        : "";
    emptyState.hidden = visibleCount > 0;
    emptyState.textContent = activeFilter === "my-list" && savedTitles.length === 0 && !query
        ? "Votre liste est vide. Ajoutez-y des titres avec le bouton ＋."
        : "Aucun titre ne correspond à votre recherche.";
}

function openDetails(title, description) {
    dialogTitle.textContent = title;
    dialogDescription.textContent = description;
    dialogPlayButton.dataset.play = title;
    detailsDialog.showModal();
}

function playTitle(title) {
    if (detailsDialog.open) {
        detailsDialog.close();
    }
    showToast(`La lecture de « ${title} » n'est pas disponible dans cette démo.`);
}

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        activeFilter = link.dataset.filter;
        navLinks.forEach((item) => item.classList.toggle("is-active", item === link));
        applyFilters();
    });
});

searchInput.addEventListener("input", applyFilters);

document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }

    const listButton = target.closest(".list-toggle");
    if (listButton) {
        const card = listButton.closest(".film-card");
        const isSaved = savedTitles.includes(card.dataset.id);
        savedTitles = isSaved
            ? savedTitles.filter((id) => id !== card.dataset.id)
            : [...savedTitles, card.dataset.id];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(savedTitles));
        updateSavedButtons();
        applyFilters();
        showToast(`${card.dataset.title} ${isSaved ? "retiré de" : "ajouté à"} Ma liste.`);
        return;
    }

    const infoButton = target.closest("[data-info]");
    if (infoButton) {
        openDetails(infoButton.dataset.info, infoButton.dataset.description);
        return;
    }

    const playButton = target.closest("[data-play]");
    if (playButton) {
        playTitle(playButton.dataset.play);
        return;
    }

    if (target.closest(".dialog-close")) {
        detailsDialog.close();
    }
});

detailsDialog.addEventListener("click", (event) => {
    if (event.target === detailsDialog) {
        detailsDialog.close();
    }
});

updateSavedButtons();
applyFilters();