# Portfolio – Timon Markwalder

Persönliche Portfolio-Seite, entstanden als Einzelarbeit im Modul EWEB an der Berner Fachhochschule.

**Live:** https://powerdog1289-rgb.github.io/portfolio-page/

## Inhalt

- **Über mich** mit Werdegang als Zeitstrahl
- **Projekte**: Pocket Pilot, Workshop «Digitalisierung am POS», NFC-Visitenkarten, Fotografie
- **GitHub**: öffentliche Repositories, live über die GitHub-API geladen
- **Skills**: Selbsteinschätzung als Diagramm
- **Kontakt**: Formular mit Validierung sowie Links zu E-Mail, LinkedIn, GitHub und Instagram

## Technik

- Reines HTML, CSS und JavaScript, ohne Framework
- Layout mit CSS Grid und Flexbox, responsiv mit Media Queries (Desktop, Tablet, Mobile)
- Hell-/Dunkelmodus mit CSS-Variablen, Auswahl wird im `localStorage` gespeichert
- **Dynamische Inhalte:** Projekte und Skills werden per `fetch` aus JSON-Dateien geladen
- **GitHub-API:** Repositories mit Pagination («Mehr laden») und Caching im `localStorage` (1 Stunde)
- **Chart.js** für das Skills-Diagramm, Farben passen sich dem Farbmodus an
- **Formularvalidierung** mit Fehlermeldungen pro Feld und Zeichenzähler
- Rücksicht auf `prefers-reduced-motion` und Tastaturbedienung

## Struktur

```
├── index.html       Seitenstruktur
├── style.css        Gestaltung und Responsivität
├── script.js        Navigation, Farbmodus, Projekte
├── github.js        GitHub-API mit Pagination und Caching
├── skills.js        Skills-Diagramm mit Chart.js
├── contact.js       Kontaktformular mit Validierung
├── projects.json    Projektdaten
├── skills.json      Skill-Daten
└── images/          Bilder und Illustrationen
```

## Lokal starten

Weil die Daten per `fetch` geladen werden, die Seite über einen lokalen Server öffnen,
zum Beispiel mit der VS-Code-Erweiterung «Live Server».

## Bilder

Die Fotografien (Langzeitbelichtungen und Lichtmalerei) stammen von mir.
Die NFC-Illustration ist eine eigene SVG-Grafik.