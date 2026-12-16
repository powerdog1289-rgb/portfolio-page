"use strict";

/* =========================================
   Kontaktformular mit Validierung
   - Prüft Name, E-Mail und Nachricht
   - Fehler werden direkt unter dem Feld angezeigt
   - Bei gültigen Eingaben öffnet sich das E-Mail-Programm
     mit der vorbereiteten Nachricht (GitHub Pages hat keinen Server)
   ========================================= */

const CONTACT_EMAIL = "timon.markwalder@gmail.com";
const MIN_MESSAGE_LENGTH = 20;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Regeln pro Feld: gibt eine Fehlermeldung zurück oder "" wenn gültig */
const validators = {
  name: (value) => {
    if (value.trim() === "") return "Bitte gib deinen Namen ein.";
    if (value.trim().length < 2) return "Der Name ist zu kurz.";
    return "";
  },
  email: (value) => {
    if (value.trim() === "") return "Bitte gib deine E-Mail-Adresse ein.";
    if (!EMAIL_PATTERN.test(value.trim())) return "Diese E-Mail-Adresse sieht nicht gültig aus.";
    return "";
  },
  message: (value) => {
    if (value.trim() === "") return "Bitte schreib eine Nachricht.";
    if (value.trim().length < MIN_MESSAGE_LENGTH)
      return `Die Nachricht braucht mindestens ${MIN_MESSAGE_LENGTH} Zeichen.`;
    return "";
  },
};

/* Ein Feld prüfen und Fehler anzeigen */
function validateField(field) {
  const errorElement = document.getElementById(`${field.id}-error`);
  const message = validators[field.name](field.value);

  errorElement.textContent = message;
  field.classList.toggle("is-invalid", message !== "");
  field.classList.toggle("is-valid", message === "");
  field.setAttribute("aria-invalid", String(message !== ""));
  if (message) {
    field.setAttribute("aria-describedby", errorElement.id);
  } else {
    field.removeAttribute("aria-describedby");
  }

  return message === "";
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const fields = form.querySelectorAll("input, textarea");
  const messageField = document.getElementById("contact-message");
  const counter = document.getElementById("contact-message-count");
  const success = document.getElementById("contact-success");

  // Prüfen, sobald ein Feld verlassen wird – danach live beim Tippen
  fields.forEach((field) => {
    field.addEventListener("blur", () => {
      field.dataset.touched = "true";
      validateField(field);
    });
    field.addEventListener("input", () => {
      if (field.dataset.touched) validateField(field);
      success.textContent = "";
    });
  });

  // Zeichenzähler für die Nachricht
  messageField.addEventListener("input", () => {
    const length = messageField.value.trim().length;
    counter.textContent = length;
    counter.parentElement.classList.toggle("is-complete", length >= MIN_MESSAGE_LENGTH);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Alle Felder prüfen (nicht nach dem ersten Fehler abbrechen)
    let isFormValid = true;
    fields.forEach((field) => {
      field.dataset.touched = "true";
      if (!validateField(field)) isFormValid = false;
    });

    if (!isFormValid) {
      form.querySelector(".is-invalid").focus();
      form.classList.remove("shake");
      void form.offsetWidth; // Animation neu starten
      form.classList.add("shake");
      return;
    }

    // E-Mail-Programm mit vorbereiteter Nachricht öffnen
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const text = form.elements.message.value.trim();

    const subject = encodeURIComponent(`Kontakt über Portfolio – ${name}`);
    const body = encodeURIComponent(`${text}\n\n—\n${name}\n${email}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    success.textContent = "Danke! Dein E-Mail-Programm sollte sich jetzt öffnen.";
  });
}

document.addEventListener("DOMContentLoaded", initContactForm);
