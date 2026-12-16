"use strict";

/* =========================================
   1. Mobile Navigation (Burger-Menü)
   ========================================= */
function initNavigation() {
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.querySelector(".nav__menu");
  const links = document.querySelectorAll(".nav__link");

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    menu.classList.toggle("nav__menu--open", !isOpen);
  });

  // Menü schliessen, wenn ein Link angeklickt wird
  links.forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      menu.classList.remove("nav__menu--open");
    });
  });
}

/* =========================================
   2. Header: über dem Foto transparent,
      danach mit Hintergrund
   ========================================= */
function initHeader() {
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");

  function update() {
    const limit = hero.offsetHeight - header.offsetHeight;
    header.classList.toggle("site-header--scrolled", window.scrollY > limit);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* =========================================
   3. Aktiven Menüpunkt hervorheben
   ========================================= */
function initActiveNavLink() {
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav__link");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          link.classList.toggle(
            "nav__link--active",
            link.getAttribute("href") === `#${entry.target.id}`
          );
        });
      });
    },
    { rootMargin: "-50% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

/* =========================================
   4. Projekte aus projects.json laden
   ========================================= */
function createProjectCard(project) {
  const article = document.createElement("article");
  article.className = "project";

  const tags = project.tags.map((tag) => `<li>${tag}</li>`).join("");

  // Galerie, Einzelbild oder Initialen als Platzhalter
  let media;
  let mediaClass = "project__media";
  if (project.gallery) {
    mediaClass += " project__media--gallery";
    media = project.gallery
      .map((photo) => `<img src="${photo.src}" alt="${photo.alt}" loading="lazy" />`)
      .join("");
  } else if (project.image) {
    media = `<img src="${project.image}" alt="${project.imageAlt || ""}" loading="lazy" />`;
  } else {
    media = `<span aria-hidden="true">${project.initials}</span>`;
  }

  article.innerHTML = `
    <figure class="${mediaClass}">${media}</figure>
    <div class="project__body">
      ${project.period ? `<p class="project__period">${project.period}</p>` : ""}
      <h3 class="project__title">${project.title}</h3>
      <p class="project__text">${project.description}</p>
      <ul class="project__tags">${tags}</ul>
      ${project.link ? `<a class="project__link" href="${project.link}" target="_blank" rel="noopener">${project.linkText || "Mehr erfahren"}</a>` : ""}
    </div>
  `;
  return article;
}

async function loadProjects() {
  const container = document.getElementById("projects-grid");

  try {
    const response = await fetch("projects.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const projects = await response.json();

    container.innerHTML = "";
    projects.forEach((project) => container.appendChild(createProjectCard(project)));
  } catch (error) {
    console.error("Projekte konnten nicht geladen werden:", error);
    container.innerHTML =
      '<p class="projects__error">Projekte konnten nicht geladen werden. Bitte Seite neu laden.</p>';
  }
}

/* =========================================
   5. Hell-/Dunkelmodus
   ========================================= */
function initThemeToggle() {
  const button = document.getElementById("theme-toggle");
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === "dark") {
      root.dataset.theme = "dark";
    } else {
      delete root.dataset.theme; // hell ist Standard
    }
    button.textContent = theme === "dark" ? "☀️" : "🌙";
    button.setAttribute(
      "aria-label",
      theme === "dark" ? "Zum hellen Modus wechseln" : "Zum dunklen Modus wechseln"
    );
  }

  // Gespeicherte Auswahl laden (falls vorhanden)
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("theme");
  } catch (e) {
    /* localStorage nicht verfügbar – Standard verwenden */
  }
  applyTheme(savedTheme === "dark" ? "dark" : "light");

  button.addEventListener("click", () => {
    const newTheme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(newTheme);
    try {
      localStorage.setItem("theme", newTheme);
    } catch (e) {
      /* Speichern nicht möglich – ignorieren */
    }
  });
}

/* =========================================
   6. Start
   ========================================= */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("year").textContent = new Date().getFullYear();
  initThemeToggle();
  initNavigation();
  initHeader();
  initActiveNavLink();
  loadProjects();
});
