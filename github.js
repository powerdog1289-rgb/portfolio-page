"use strict";

/* =========================================
   GitHub-Repositories über die GitHub-API laden
   - Pagination: «Mehr laden» holt die nächste Seite
   - Caching: Antworten werden 1 Stunde im localStorage gespeichert,
     damit das API-Limit (60 Anfragen/Stunde ohne Login) geschont wird
   ========================================= */

const GITHUB_USER = "powerdog1289-rgb";
const REPOS_PER_PAGE = 6;
const CACHE_DURATION_MS = 60 * 60 * 1000; // 1 Stunde

let currentPage = 1;

/* ---------- Cache-Hilfsfunktionen ---------- */
function readCache(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { timestamp, data } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_DURATION_MS) return null; // abgelaufen
    return data;
  } catch (e) {
    return null;
  }
}

function writeCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), data }));
  } catch (e) {
    /* Speichern nicht möglich – ohne Cache weiterarbeiten */
  }
}

/* ---------- Daten holen (zuerst Cache, sonst API) ---------- */
async function fetchRepos(page) {
  const cacheKey = `github-repos-${GITHUB_USER}-${page}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const url =
    `https://api.github.com/users/${GITHUB_USER}/repos` +
    `?sort=updated&per_page=${REPOS_PER_PAGE}&page=${page}`;

  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`GitHub-API: HTTP ${response.status}`);

  const repos = await response.json();

  // Nur die Felder speichern, die wir wirklich brauchen
  const data = repos.map((repo) => ({
    name: repo.name,
    description: repo.description,
    url: repo.html_url,
    language: repo.language,
    stars: repo.stargazers_count,
    updated: repo.updated_at,
  }));

  writeCache(cacheKey, data);
  return data;
}

/* ---------- Darstellung ---------- */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("de-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function createRepoCard(repo) {
  const card = document.createElement("a");
  card.className = "repo-card reveal";
  card.href = repo.url;
  card.target = "_blank";
  card.rel = "noopener";

  card.innerHTML = `
    <h3 class="repo-card__name">${escapeHtml(repo.name)}</h3>
    <p class="repo-card__description">${escapeHtml(repo.description || "Keine Beschreibung")}</p>
    <div class="repo-card__meta">
      ${repo.language ? `<span class="repo-card__language">${escapeHtml(repo.language)}</span>` : ""}
      <span>★ ${repo.stars}</span>
      <span>Aktualisiert: ${formatDate(repo.updated)}</span>
    </div>
  `;
  return card;
}

async function loadRepos() {
  const grid = document.getElementById("repos-grid");
  const button = document.getElementById("repos-more");
  const status = document.getElementById("repos-status");

  button.disabled = true;
  status.textContent = "Repositories werden geladen …";

  try {
    const repos = await fetchRepos(currentPage);

    repos.forEach((repo, index) => {
      const card = createRepoCard(repo);
      card.style.transitionDelay = `${index * 0.08}s`;
      grid.appendChild(card);
      // Kurz warten, damit die Einblend-Animation sichtbar ist
      requestAnimationFrame(() =>
        requestAnimationFrame(() => card.classList.add("reveal--visible"))
      );
    });

    if (currentPage === 1 && repos.length === 0) {
      status.textContent = "Noch keine öffentlichen Repositories.";
    } else {
      status.textContent = "";
    }

    // Weniger Ergebnisse als eine volle Seite = letzte Seite erreicht
    if (repos.length < REPOS_PER_PAGE) {
      button.hidden = true;
    } else {
      currentPage += 1;
      button.disabled = false;
    }
  } catch (error) {
    console.error(error);
    status.textContent =
      "Repositories konnten nicht geladen werden. Bitte später erneut versuchen.";
    button.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("repos-more").addEventListener("click", loadRepos);
  loadRepos();
});