"use strict";

/* =========================================
   Skills-Diagramm mit Chart.js
   - Daten kommen aus skills.json
   - Diagramm wird erst gezeichnet, wenn der Abschnitt sichtbar ist
     (dann sieht man die Aufbau-Animation)
   - Farben passen sich dem Dark-/Light-Mode an
   ========================================= */

let skillsChart = null;
let skillsData = [];

/* Farben aus den CSS-Variablen lesen, damit Hell/Dunkel stimmt */
function getThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  return {
    text: styles.getPropertyValue("--color-text").trim(),
    muted: styles.getPropertyValue("--color-text-muted").trim(),
    accent: styles.getPropertyValue("--color-accent").trim(),
    secondary: styles.getPropertyValue("--color-secondary").trim(),
    grid: "rgba(128, 128, 128, 0.2)",
  };
}

/* Auf schmalen Bildschirmen lange Namen auf zwei Zeilen umbrechen */
const narrowScreen = window.matchMedia("(max-width: 600px)");

function formatLabel(name) {
  if (!narrowScreen.matches) return name;
  return name.replace("-", "-\n").split(/\n| /); // Array = mehrere Zeilen
}

/* Pro Kategorie eine eigene Farbe */
function colorForCategory(category, colors) {
  return category === "Projektmanagement" ? colors.secondary : colors.accent;
}

function renderSkillsChart() {
  const canvas = document.getElementById("skills-chart");
  const colors = getThemeColors();

  if (skillsChart) skillsChart.destroy(); // bei Theme-Wechsel neu zeichnen

  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;

  skillsChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: skillsData.map((skill) => formatLabel(skill.name)),
      datasets: [
        {
          label: "Selbsteinschätzung",
          data: skillsData.map((skill) => skill.level),
          backgroundColor: skillsData.map((skill) =>
            colorForCategory(skill.category, colors)
          ),
          borderRadius: 3,
          barThickness: 18,
        },
      ],
    },
    options: {
      indexAxis: "y", // horizontale Balken
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1200, easing: "easeOutQuart" },
      scales: {
        x: {
          min: 0,
          max: 5,
          ticks: { stepSize: 1, color: colors.muted },
          grid: { color: colors.grid },
        },
        y: {
          ticks: { color: colors.text, font: { size: narrowScreen.matches ? 11 : 12 } },
          grid: { display: false },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const skill = skillsData[context.dataIndex];
              return `${skill.category}: ${skill.level} / 5`;
            },
          },
        },
      },
    },
  });
}

/* Legende für die Kategorien unter dem Diagramm */
function renderLegend() {
  const legend = document.getElementById("skills-legend");
  const colors = getThemeColors();
  const categories = [...new Set(skillsData.map((skill) => skill.category))];

  legend.innerHTML = categories
    .map(
      (category) => `
      <li>
        <span class="skills__dot" style="background:${colorForCategory(category, colors)}"></span>
        ${category}
      </li>`
    )
    .join("");
}

async function initSkills() {
  const section = document.getElementById("skills");
  const status = document.getElementById("skills-status");

  if (typeof Chart === "undefined") {
    status.textContent = "Diagramm konnte nicht geladen werden.";
    return;
  }

  try {
    const response = await fetch("skills.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    skillsData = await response.json();
  } catch (error) {
    console.error("Skills konnten nicht geladen werden:", error);
    status.textContent = "Skills konnten nicht geladen werden.";
    return;
  }

  // Erst zeichnen, wenn der Abschnitt ins Bild scrollt
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        renderSkillsChart();
        renderLegend();
        observer.disconnect();
      }
    },
    { threshold: 0.3 }
  );
  observer.observe(section);

  // Beim Wechsel zwischen schmalem und breitem Bildschirm neu zeichnen
  narrowScreen.addEventListener("change", () => {
    if (skillsChart) renderSkillsChart();
  });

  // Bei Wechsel zwischen Hell und Dunkel neu zeichnen
  new MutationObserver(() => {
    if (skillsChart) {
      renderSkillsChart();
      renderLegend();
    }
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}

document.addEventListener("DOMContentLoaded", initSkills);
