
"use strict";

/* =========================================================
   TOOLFORGE 4.0 — ULTIMATE EDITION
   30 Tools • Search • Favorites • Dark Mode • Local Storage
   ========================================================= */

/* 01 — HELPERS */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const STORAGE = {
  favorites: "toolforge_favorites_v4",
  theme: "toolforge_theme_v4",
  notes: "toolforge_notes_v4",
  todos: "toolforge_todos_v4"
};

function loadStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    showToast("Speichern nicht möglich. Prüfe deinen Browser-Speicher.", "error");
    return false;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatNumber(value, maximumFractionDigits = 6) {
  return new Intl.NumberFormat("de-DE", {
    maximumFractionDigits
  }).format(value);
}

function showToast(message, type = "success") {
  const container = $("#toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(15px)";
    window.setTimeout(() => toast.remove(), 300);
  }, 2800);
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(String(value));
    showToast("Erfolgreich kopiert!");
  } catch {
    const field = document.createElement("textarea");
    field.value = String(value);
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();

    try {
      document.execCommand("copy");
      showToast("Erfolgreich kopiert!");
    } catch {
      showToast("Kopieren nicht möglich.", "error");
    }

    field.remove();
  }
}

function field(label, id, type = "text", placeholder = "", value = "") {
  return `
    <div class="tool-field">
      <label for="${id}">${escapeHTML(label)}</label>
      <input
        id="${id}"
        type="${type}"
        placeholder="${escapeHTML(placeholder)}"
        value="${escapeHTML(value)}"
      >
    </div>
  `;
}

function textareaField(label, id, placeholder = "", value = "") {
  return `
    <div class="tool-field">
      <label for="${id}">${escapeHTML(label)}</label>
      <textarea id="${id}" placeholder="${escapeHTML(placeholder)}">${escapeHTML(value)}</textarea>
    </div>
  `;
}

function selectField(label, id, options) {
  return `
    <div class="tool-field">
      <label for="${id}">${escapeHTML(label)}</label>
      <select id="${id}">
        ${options.map(option => `
          <option value="${escapeHTML(option.value)}">${escapeHTML(option.label)}</option>
        `).join("")}
      </select>
    </div>
  `;
}

function actionButton(label, action = "run") {
  return `<button type="button" data-action="${escapeHTML(action)}">${escapeHTML(label)}</button>`;
}

function resultBox(label = "Ergebnis", value = "Hier erscheint dein Ergebnis.") {
  return `
    <div class="tool-result" id="toolResult" aria-live="polite">
      <h4>${escapeHTML(label)}</h4>
      <div id="resultValue">${escapeHTML(value)}</div>
    </div>
  `;
}

function getNumber(id) {
  const element = document.getElementById(id);
  if (!element) return NaN;

  const value = element.value.trim().replace(",", ".");
  if (!value) return NaN;

  return Number(value);
}

function setResult(value, label = "Ergebnis") {
  const result = $("#toolResult");
  if (!result) return;

  const heading = $("h4", result);
  const output = $("#resultValue", result);

  if (heading) heading.textContent = label;
  if (output) {
    if (value instanceof Node) {
      output.replaceChildren(value);
    } else {
      output.textContent = String(value);
    }
  }
}

function addCopyButton(value) {
  const button = document.createElement("button");
  button.className = "copy-button";
  button.type = "button";
  button.textContent = "Ergebnis kopieren";
  button.addEventListener("click", () => copyText(value));

  const result = $("#toolResult");
  if (result) {
    $(".copy-button", result)?.remove();
    result.appendChild(button);
  }
}

function showResult(value, label = "Ergebnis") {
  setResult(value, label);
  addCopyButton(value);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/* 02 — TOOL INFORMATION */

const TOOL_INFO = {
  todo: ["To-do Liste", "Organisiere deine Aufgaben."],
  notes: ["Notizblock", "Speichere deine Gedanken lokal."],
  timer: ["Timer & Stoppuhr", "Verwalte deine Zeit."],
  pomodoro: ["Pomodoro Timer", "Arbeite in konzentrierten Phasen."],
  calendar: ["Mini-Kalender", "Behalte das Datum im Blick."],
  wordcounter: ["Wortzähler", "Analysiere deinen Text."],
  texteditor: ["Textstudio", "Bearbeite und formatiere Texte."],
  textcompare: ["Textvergleich", "Vergleiche zwei Texte."],
  lorem: ["Lorem Ipsum", "Erstelle Platzhaltertexte."],
  calculator: ["Taschenrechner", "Berechne mathematische Aufgaben."],
  percentage: ["Prozentrechner", "Berechne Prozentwerte."],
  ruleofthree: ["Dreisatz-Rechner", "Löse proportionale Aufgaben."],
  average: ["Durchschnitt", "Berechne den Mittelwert."],
  json: ["JSON Formatter", "Formatiere JSON-Daten."],
  base64: ["Base64 Encoder", "Codieren und decodieren."],
  url: ["URL Encoder", "Bearbeite URL-kodierte Texte."],
  color: ["Farbwerkzeug", "Finde deine perfekte Farbe."],
  hash: ["Hash Generator", "Erzeuge SHA-256-Hashes."],
  password: ["Passwortgenerator", "Erstelle zufällige Passwörter."],
  qrcode: ["QR-Code Generator", "Erstelle QR-Codes."],
  random: ["Zufallsgenerator", "Generiere Zufallszahlen."],
  uuid: ["UUID Generator", "Erzeuge eindeutige Kennungen."],
  slug: ["Slug Generator", "Erstelle URL-freundliche Namen."],
  converter: ["Einheitenumrechner", "Wandle verschiedene Einheiten um."],
  date: ["Datumsrechner", "Berechne Zeitabstände."],
  age: ["Altersrechner", "Berechne dein Alter."],
  bmi: ["BMI-Rechner", "Berechne deinen Body-Mass-Index."],
  filesize: ["Dateigrößenrechner", "Wandle Dateigrößen um."],
  discount: ["Rabattrechner", "Berechne reduzierte Preise."]
};

/* 03 — FAVORITES */

let favorites = loadStorage(STORAGE.favorites, []);

if (!Array.isArray(favorites)) favorites = [];

function updateFavorites() {
  const cards = $$(".tool-card[data-tool]");
  const favoriteGrid = $("#favoritesGrid");
  const empty = $("#emptyFavorites");

  cards.forEach(card => {
    const id = card.dataset.tool;
    const button = $("[data-favorite]", card);
    const active = favorites.includes(id);

    if (button) {
      button.classList.toggle("active", active);
      button.textContent = active ? "♥" : "♡";
      button.setAttribute(
        "aria-label",
        active ? "Aus Favoriten entfernen" : "Als Favorit markieren"
      );
    }
  });

  if (favoriteGrid) {
    favoriteGrid.replaceChildren();

    favorites.forEach(id => {
      const original = $(`.tool-card[data-tool="${id}"]`);
      if (!original) return;

      const clone = original.cloneNode(true);
      clone.removeAttribute("hidden");
      favoriteGrid.appendChild(clone);
    });
  }

  if (empty) {
    empty.hidden = favorites.length > 0;
  }

  saveStorage(STORAGE.favorites, favorites);
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
    showToast("Aus Favoriten entfernt.");
  } else {
    favorites.push(id);
    showToast("Zu Favoriten hinzugefügt!");
  }

  updateFavorites();
  applyFilters();
}

/* 04 — SEARCH AND FILTERS */

let activeFilter = "all";
let searchQuery = "";
let sortMode = "default";

function applyFilters() {
  const cards = $$("#toolsGrid .tool-card");
  let visible = 0;

  cards.forEach(card => {
    const category = card.dataset.category || "";
    const name = (card.dataset.name || "").toLowerCase();
    const id = (card.dataset.tool || "").toLowerCase();

    const categoryMatches =
      activeFilter === "all" || category === activeFilter;

    const searchMatches =
      !searchQuery ||
      name.includes(searchQuery) ||
      id.includes(searchQuery) ||
      category.toLowerCase().includes(searchQuery);

    const isVisible = categoryMatches && searchMatches;

    card.hidden = !isVisible;
    if (isVisible) visible++;
  });

  const count = $("#visibleToolCount");
  if (count) count.textContent = String(visible);

  const noResults = $("#noResults");
  if (noResults) noResults.hidden = visible > 0;

  const grid = $("#toolsGrid");
  if (grid) grid.style.display = visible > 0 ? "grid" : "none";
}

function setFilter(filter) {
  activeFilter = filter;

  $$("#toolFilters button").forEach(button => {
    button.classList.toggle("active", button.dataset.filter === filter);
  });

  applyFilters();
}

function sortTools() {
  const grid = $("#toolsGrid");
  if (!grid) return;

  const cards = $$(".tool-card", grid);

  const sorted = [...cards].sort((a, b) => {
    const nameA = (a.dataset.name || "").toLowerCase();
    const nameB = (b.dataset.name || "").toLowerCase();

    if (sortMode === "az") return nameA.localeCompare(nameB, "de");
    if (sortMode === "za") return nameB.localeCompare(nameA, "de");

    if (sortMode === "favorites") {
      const favoriteA = favorites.includes(a.dataset.tool) ? 1 : 0;
      const favoriteB = favorites.includes(b.dataset.tool) ? 1 : 0;
      return favoriteB - favoriteA || nameA.localeCompare(nameB, "de");
    }

    return Number(a.dataset.originalOrder) - Number(b.dataset.originalOrder);
  });

  sorted.forEach(card => grid.appendChild(card));
  applyFilters();
}

/* 05 — THEME */

function setTheme(theme) {
  const dark = theme === "dark";
  document.body.classList.toggle("dark-mode", dark);

  const button = $("#themeToggle");
  if (button) {
    button.textContent = dark ? "☀" : "☾";
    button.title = dark ? "Light Mode aktivieren" : "Dark Mode aktivieren";
    button.setAttribute(
      "aria-label",
      dark ? "Light Mode aktivieren" : "Dark Mode aktivieren"
    );
  }

  try {
    localStorage.setItem(STORAGE.theme, theme);
  } catch {
    // Theme bleibt für diese Sitzung aktiv.
  }
}

function toggleTheme() {
  const next = document.body.classList.contains("dark-mode") ? "light" : "dark";
  setTheme(next);
}

/* 06 — MODAL */

let currentTool = null;
let modalReturnFocus = null;
let timerInterval = null;
let stopwatchInterval = null;
let timerRemaining = 0;
let stopwatchStart = 0;
let stopwatchElapsed = 0;
let pomodoroInterval = null;
let pomodoroRemaining = 25 * 60;
let pomodoroMode = "focus";

const modal = $("#toolModal");
const modalContent = $("#modalContent");

function stopIntervals() {
  window.clearInterval(timerInterval);
  window.clearInterval(stopwatchInterval);
  window.clearInterval(pomodoroInterval);

  timerInterval = null;
  stopwatchInterval = null;
  pomodoroInterval = null;
}

function openTool(id) {
  const info = TOOL_INFO[id];
  if (!info || !modal || !modalContent) return;

  closeTool(false);
  stopIntervals();

  currentTool = id;
  modalReturnFocus = document.activeElement;

  $("#modalTitle").textContent = info[0];
  $("#modalDescription").textContent = info[1];

  modalContent.innerHTML = getToolMarkup(id);

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  initializeTool(id);

  $("#closeModal")?.focus();
}

function closeTool(restoreFocus = true) {
  if (!modal) return;

  stopIntervals();

  modal.classList.remove("active", "show");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  currentTool = null;

  if (restoreFocus && modalReturnFocus && typeof modalReturnFocus.focus === "function") {
    modalReturnFocus.focus();
  }
}

/* 07 — TOOL INTERFACES */

function getToolMarkup(id) {
  switch (id) {
    case "todo":
      return `
        <div class="tool-form">
          ${field("Neue Aufgabe", "todoInput", "text", "Was möchtest du erledigen?")}
          <button type="button" data-action="add-todo">Aufgabe hinzufügen</button>
        </div>
        <div id="todoList" class="todo-list"></div>
      `;

    case "notes":
      return `
        <div class="tool-form">
          ${textareaField("Deine Notizen", "notesInput", "Schreibe deine Gedanken hier...")}
          <button type="button" data-action="save-notes">Notizen speichern</button>
        </div>
        <p id="notesStatus" class="tool-help">Deine Notizen werden lokal in diesem Browser gespeichert.</p>
      `;

    case "timer":
      return `
        <div class="tool-form">
          ${field("Minuten", "timerMinutes", "number", "5", "5")}
          ${field("Sekunden", "timerSeconds", "number", "0", "0")}
          <div class="timer-display" id="timerDisplay">05:00</div>
          <div class="timer-controls">
            <button type="button" data-action="timer-start">Start</button>
            <button type="button" data-action="timer-pause">Pause</button>
            <button type="button" data-action="timer-reset">Zurücksetzen</button>
          </div>
          <hr>
          <h3>Stoppuhr</h3>
          <div class="timer-display" id="stopwatchDisplay">00:00.0</div>
          <div class="timer-controls">
            <button type="button" data-action="stopwatch-start">Start</button>
            <button type="button" data-action="stopwatch-pause">Pause</button>
            <button type="button" data-action="stopwatch-reset">Reset</button>
          </div>
        </div>
      `;

    case "pomodoro":
      return `
        <div class="tool-form">
          <div id="pomodoroMode">Fokusphase</div>
          <div class="timer-display" id="pomodoroDisplay">25:00</div>
          <div class="timer-controls">
            <button type="button" data-action="pomodoro-start">Start</button>
            <button type="button" data-action="pomodoro-pause">Pause</button>
            <button type="button" data-action="pomodoro-reset">Reset</button>
          </div>
          <p>25 Minuten Fokus, danach 5 Minuten Pause.</p>
        </div>
      `;

    case "calendar":
      return `
        <div class="tool-form">
          <div id="calendarDisplay"></div>
          ${field("Datum auswählen", "calendarDate", "date")}
          <div id="calendarResult" class="tool-result"></div>
        </div>
      `;

    case "wordcounter":
      return `
        <div class="tool-form">
          ${textareaField("Dein Text", "wordText", "Füge deinen Text hier ein...")}
          <div class="features-grid">
            <div class="tool-result"><h4>Wörter</h4><div class="result-value" id="wordCount">0</div></div>
            <div class="tool-result"><h4>Zeichen</h4><div class="result-value" id="charCount">0</div></div>
            <div class="tool-result"><h4>Sätze</h4><div class="result-value" id="sentenceCount">0</div></div>
            <div class="tool-result"><h4>Absätze</h4><div class="result-value" id="paragraphCount">0</div></div>
          </div>
        </div>
      `;

    case "texteditor":
      return `
        <div class="tool-form">
          ${textareaField("Dein Text", "editorInput", "Text hier eingeben...")}
          ${selectField("Aktion", "editorAction", [
            {value:"upper",label:"GROSSBUCHSTABEN"},
            {value:"lower",label:"kleinbuchstaben"},
            {value:"title",label:"Jedes Wort Groß"},
            {value:"trim",label:"Leerzeichen bereinigen"},
            {value:"reverse",label:"Text umkehren"},
            {value:"remove-lines",label:"Leere Zeilen entfernen"}
          ])}
          <button type="button" data-action="edit-text">Text bearbeiten</button>
          ${textareaField("Ergebnis", "editorOutput", "Hier erscheint dein Ergebnis...")}
          <button type="button" data-action="copy-editor">Ergebnis kopieren</button>
        </div>
      `;

    case "textcompare":
      return `
        <div class="tool-form">
          ${textareaField("Text A", "compareA", "Ersten Text eingeben...")}
          ${textareaField("Text B", "compareB", "Zweiten Text eingeben...")}
          <button type="button" data-action="compare-text">Texte vergleichen</button>
          ${resultBox("Vergleich")}
        </div>
      `;

    case "lorem":
      return `
        <div class="tool-form">
          ${field("Anzahl der Absätze", "loremCount", "number", "3", "3")}
          <button type="button" data-action="lorem-generate">Text generieren</button>
          ${textareaField("Ergebnis", "loremOutput", "Dein Lorem-Ipsum-Text...")}
          <button type="button" data-action="copy-lorem">Text kopieren</button>
        </div>
      `;

    case "calculator":
      return `
        <div class="calculator">
          <div class="calculator-display" id="calcDisplay">0</div>
          ${["7","8","9","÷","4","5","6","×","1","2","3","−","0",".","C","+","(",")","⌫","="].map(key => `
            <button
              type="button"
              data-calc="${key}"
              class="${["÷","×","−","+","="].includes(key) ? "operator" : ""} ${key === "=" ? "equals" : ""}"
            >${key}</button>
          `).join("")}
        </div>
      `;

    case "percentage":
      return `
        <div class="tool-form">
          ${field("Grundwert", "percentBase", "number", "z. B. 200")}
          ${field("Prozent", "percentValue", "number", "z. B. 15")}
          <button type="button" data-action="percentage-run">Prozent berechnen</button>
          ${resultBox()}
        </div>
      `;

    case "ruleofthree":
      return `
        <div class="tool-form">
          ${field("Wert A", "ruleA", "number", "z. B. 5")}
          ${field("Wert B", "ruleB", "number", "z. B. 10")}
          ${field("Wert C", "ruleC", "number", "z. B. 8")}
          <button type="button" data-action="rule-run">Dreisatz berechnen</button>
          ${resultBox("Ergebnis für X")}
        </div>
      `;

    case "average":
      return `
        <div class="tool-form">
          ${textareaField("Zahlen", "averageInput", "Zum Beispiel: 4, 8, 12, 16")}
          <button type="button" data-action="average-run">Durchschnitt berechnen</button>
          ${resultBox()}
        </div>
      `;

    case "json":
      return `
        <div class="tool-form">
          ${textareaField("JSON eingeben", "jsonInput", '{"name":"ToolForge","version":4}')}
          ${selectField("Format", "jsonMode", [
            {value:"pretty",label:"Lesbar formatieren"},
            {value:"compact",label:"Komprimieren"}
          ])}
          <button type="button" data-action="json-run">JSON formatieren</button>
          ${textareaField("Ergebnis", "jsonOutput", "Formatierte JSON-Daten...")}
          <button type="button" data-action="copy-json">JSON kopieren</button>
        </div>
      `;

    case "base64":
      return `
        <div class="tool-form">
          ${textareaField("Text", "base64Input", "Text eingeben...")}
          <div class="timer-controls">
            <button type="button" data-action="base64-encode">Codieren</button>
            <button type="button" data-action="base64-decode">Decodieren</button>
          </div>
          ${textareaField("Ergebnis", "base64Output", "Ergebnis...")}
          <button type="button" data-action="copy-base64">Kopieren</button>
        </div>
      `;

    case "url":
      return `
        <div class="tool-form">
          ${textareaField("Text oder URL", "urlInput", "Text eingeben...")}
          <div class="timer-controls">
            <button type="button" data-action="url-encode">URL codieren</button>
            <button type="button" data-action="url-decode">URL decodieren</button>
          </div>
          ${textareaField("Ergebnis", "urlOutput", "Ergebnis...")}
          <button type="button" data-action="copy-url">Kopieren</button>
        </div>
      `;

    case "color":
      return `
        <div class="tool-form">
          <div class="tool-field">
            <label for="colorPicker">Farbe auswählen</label>
            <input id="colorPicker" type="color" value="#536dff">
          </div>
          <div class="tool-result" id="colorPreview" style="min-height:100px;background:#536dff"></div>
          <div id="colorValues"></div>
        </div>
      `;

    case "hash":
      return `
        <div class="tool-form">
          ${textareaField("Text", "hashInput", "Text für den Hash eingeben...")}
          <button type="button" data-action="hash-run">SHA-256 erstellen</button>
          ${textareaField("SHA-256 Ergebnis", "hashOutput", "Hash erscheint hier...")}
          <button type="button" data-action="copy-hash">Hash kopieren</button>
        </div>
      `;

    case "password":
      return `
        <div class="tool-form">
          ${field("Passwortlänge", "passwordLength", "number", "16", "16")}
          <div class="tool-field">
            <label><input id="passwordUpper" type="checkbox" checked> Großbuchstaben</label>
            <label><input id="passwordLower" type="checkbox" checked> Kleinbuchstaben</label>
            <label><input id="passwordNumbers" type="checkbox" checked> Zahlen</label>
            <label><input id="passwordSymbols" type="checkbox" checked> Sonderzeichen</label>
          </div>
          <button type="button" data-action="password-run">Passwort generieren</button>
          ${field("Dein Passwort", "passwordOutput", "text", "Hier erscheint dein Passwort...")}
          <button type="button" data-action="copy-password">Passwort kopieren</button>
        </div>
      `;

    case "qrcode":
      return `
        <div class="tool-form">
          ${field("Text oder URL", "qrInput", "text", "https://example.com")}
          <button type="button" data-action="qr-run">QR-Code erstellen</button>
          <div class="qr-output" id="qrOutput">Dein QR-Code erscheint hier.</div>
          <p>Hinweis: Für die QR-Code-Erstellung wird ein externer Dienst verwendet. Der eingegebene Inhalt wird an diesen Dienst übertragen.</p>
        </div>
      `;

    case "random":
      return `
        <div class="tool-form">
          ${field("Minimum", "randomMin", "number", "1", "1")}
          ${field("Maximum", "randomMax", "number", "100", "100")}
          <button type="button" data-action="random-run">Zufallszahl generieren</button>
          ${resultBox()}
        </div>
      `;

    case "uuid":
      return `
        <div class="tool-form">
          <button type="button" data-action="uuid-run">Neue UUID generieren</button>
          ${resultBox("UUID")}
        </div>
      `;

    case "slug":
      return `
        <div class="tool-form">
          ${field("Dein Titel", "slugInput", "text", "Mein toller Artikel")}
          <button type="button" data-action="slug-run">Slug erstellen</button>
          ${resultBox("URL-Slug")}
        </div>
      `;

    case "converter":
      return `
        <div class="tool-form">
          ${selectField("Kategorie", "convertCategory", [
            {value:"length",label:"Länge"},
            {value:"weight",label:"Gewicht"},
            {value:"volume",label:"Volumen"},
            {value:"temperature",label:"Temperatur"}
          ])}
          ${field("Wert", "convertValue", "number", "Wert eingeben", "1")}
          ${selectField("Von", "convertFrom", [])}
          ${selectField("Nach", "convertTo", [])}
          <button type="button" data-action="convert-run">Umrechnen</button>
          ${resultBox()}
        </div>
      `;

    case "date":
      return `
        <div class="tool-form">
          ${field("Startdatum", "dateStart", "date")}
          ${field("Enddatum", "dateEnd", "date")}
          <button type="button" data-action="date-run">Abstand berechnen</button>
          ${resultBox()}
        </div>
      `;

    case "age":
      return `
        <div class="tool-form">
          ${field("Geburtsdatum", "birthDate", "date")}
          <button type="button" data-action="age-run">Alter berechnen</button>
          ${resultBox()}
        </div>
      `;

    case "bmi":
      return `
        <div class="tool-form">
          ${field("Gewicht in kg", "bmiWeight", "number", "z. B. 65")}
          ${field("Größe in cm", "bmiHeight", "number", "z. B. 170")}
          <button type="button" data-action="bmi-run">BMI berechnen</button>
          ${resultBox("BMI")}
          <p>Der BMI ist ein grober Orientierungswert und keine medizinische Diagnose. Bei Kindern und Jugendlichen gelten alters- und entwicklungsabhängige Bewertungsmaßstäbe.</p>
        </div>
      `;

    case "filesize":
      return `
        <div class="tool-form">
          ${field("Wert", "fileSizeValue", "number", "z. B. 1024", "1024")}
          ${selectField("Von", "fileSizeFrom", [
            {value:"B",label:"Byte"},
            {value:"KB",label:"Kilobyte"},
            {value:"MB",label:"Megabyte"},
            {value:"GB",label:"Gigabyte"},
            {value:"TB",label:"Terabyte"}
          ])}
          ${selectField("Nach", "fileSizeTo", [
            {value:"KB",label:"Kilobyte"},
            {value:"B",label:"Byte"},
            {value:"MB",label:"Megabyte"},
            {value:"GB",label:"Gigabyte"},
            {value:"TB",label:"Terabyte"}
          ])}
          <button type="button" data-action="filesize-run">Umrechnen</button>
          ${resultBox()}
        </div>
      `;

    case "discount":
      return `
        <div class="tool-form">
          ${field("Originalpreis in €", "discountPrice", "number", "z. B. 100")}
          ${field("Rabatt in Prozent", "discountPercent", "number", "z. B. 20")}
          <button type="button" data-action="discount-run">Rabatt berechnen</button>
          ${resultBox("Endpreis")}
        </div>
      `;

    default:
      return `<p>Dieses Werkzeug ist noch nicht verfügbar.</p>`;
  }
}

/* 08 — INITIALIZE TOOLS */

function initializeTool(id) {
  if (id === "todo") renderTodos();

  if (id === "notes") {
    const input = $("#notesInput");
    if (input) input.value = loadStorage(STORAGE.notes, "");
  }

  if (id === "timer") {
    timerRemaining = 0;
    stopwatchElapsed = 0;
    updateTimerDisplay();
    updateStopwatchDisplay();
  }

  if (id === "pomodoro") {
    pomodoroRemaining = 25 * 60;
    pomodoroMode = "focus";
    updatePomodoroDisplay();
  }

  if (id === "calendar") {
    const now = new Date();
    const display = $("#calendarDisplay");
    const dateInput = $("#calendarDate");

    if (display) {
      display.className = "tool-result";
      display.textContent = new Intl.DateTimeFormat("de-DE", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(now);
    }

    if (dateInput) {
      dateInput.value = now.toISOString().slice(0, 10);
      dateInput.addEventListener("change", () => {
        $("#calendarResult").textContent = dateInput.value
          ? new Intl.DateTimeFormat("de-DE", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "UTC"
            }).format(new Date(`${dateInput.value}T12:00:00Z`))
          : "";
      });
    }
  }

  if (id === "wordcounter") {
    $("#wordText")?.addEventListener("input", updateWordCounter);
    updateWordCounter();
  }

  if (id === "calculator") {
    $("#calcDisplay").textContent = "0";
  }

  if (id === "color") {
    $("#colorPicker")?.addEventListener("input", updateColor);
    updateColor();
  }

  if (id === "converter") {
    $("#convertCategory")?.addEventListener("change", updateConverterOptions);
    updateConverterOptions();
  }
}

/* 09 — TODO LIST */

function getTodos() {
  const todos = loadStorage(STORAGE.todos, []);
  return Array.isArray(todos) ? todos : [];
}

function renderTodos() {
  const container = $("#todoList");
  if (!container) return;

  const todos = getTodos();
  container.replaceChildren();

  if (!todos.length) {
    const empty = document.createElement("p");
    empty.textContent = "Noch keine Aufgaben. Füge deine erste Aufgabe hinzu!";
    empty.style.color = "var(--muted)";
    container.appendChild(empty);
    return;
  }

  todos.forEach(todo => {
    const item = document.createElement("div");
    item.className = `todo-item ${todo.done ? "completed" : ""}`;

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(todo.done);

    checkbox.addEventListener("change", () => {
      updateTodo(todo.id, {done: checkbox.checked});
    });

    label.append(checkbox, document.createTextNode(` ${todo.text}`));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Aufgabe löschen");
    remove.addEventListener("click", () => deleteTodo(todo.id));

    item.append(label, remove);
    container.appendChild(item);
  });
}

function addTodo() {
  const input = $("#todoInput");
  const text = input?.value.trim();

  if (!text) {
    showToast("Bitte gib eine Aufgabe ein.", "error");
    return;
  }

  const todos = getTodos();
  todos.push({
    id: `${Date.now()}-${Math.random()}`,
    text,
    done: false
  });

  saveStorage(STORAGE.todos, todos);
  input.value = "";
  renderTodos();
  input.focus();
  showToast("Aufgabe hinzugefügt!");
}

function updateTodo(id, changes) {
  const todos = getTodos().map(todo =>
    todo.id === id ? {...todo, ...changes} : todo
  );

  saveStorage(STORAGE.todos, todos);
  renderTodos();
}

function deleteTodo(id) {
  saveStorage(STORAGE.todos, getTodos().filter(todo => todo.id !== id));
  renderTodos();
  showToast("Aufgabe gelöscht.");
}

/* 10 — WORD COUNTER */

function updateWordCounter() {
  const text = $("#wordText")?.value || "";
  const trimmed = text.trim();

  const words = trimmed ? trimmed.split(/\s+/u).length : 0;
  const sentences = (text.match(/[.!?]+(?=\s|$)/g) || []).length;
  const paragraphs = trimmed
    ? trimmed.split(/\n\s*\n/).filter(part => part.trim()).length
    : 0;

  $("#wordCount").textContent = formatNumber(words, 0);
  $("#charCount").textContent = formatNumber(text.length, 0);
  $("#sentenceCount").textContent = formatNumber(sentences, 0);
  $("#paragraphCount").textContent = formatNumber(paragraphs, 0);
}

/* 11 — TIMER */

function updateTimerDisplay() {
  const minutes = Math.floor(timerRemaining / 60);
  const seconds = timerRemaining % 60;

  const display = $("#timerDisplay");
  if (display) {
    display.textContent =
      `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
}

function startTimer() {
  if (timerInterval) return;

  if (timerRemaining <= 0) {
    const minutes = Number($("#timerMinutes")?.value || 0);
    const seconds = Number($("#timerSeconds")?.value || 0);

    if (
      !Number.isFinite(minutes) ||
      !Number.isFinite(seconds) ||
      minutes < 0 ||
      seconds < 0 ||
      seconds > 59 ||
      minutes + seconds === 0
    ) {
      showToast("Bitte gib eine gültige Zeit ein.", "error");
      return;
    }

    timerRemaining = Math.floor(minutes * 60 + seconds);
  }

  updateTimerDisplay();

  timerInterval = window.setInterval(() => {
    timerRemaining--;
    updateTimerDisplay();

    if (timerRemaining <= 0) {
      stopIntervals();
      showToast("Timer abgelaufen!", "success");
    }
  }, 1000);
}

function pauseTimer() {
  window.clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  pauseTimer();
  timerRemaining = 0;
  updateTimerDisplay();
}

function updateStopwatchDisplay() {
  const elapsed = stopwatchElapsed;
  const minutes = Math.floor(elapsed / 60000);
  const seconds = Math.floor((elapsed % 60000) / 1000);
  const tenths = Math.floor((elapsed % 1000) / 100);

  const display = $("#stopwatchDisplay");
  if (display) {
    display.textContent =
      `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths}`;
  }
}

function startStopwatch() {
  if (stopwatchInterval) return;

  stopwatchStart = Date.now() - stopwatchElapsed;

  stopwatchInterval = window.setInterval(() => {
    stopwatchElapsed = Date.now() - stopwatchStart;
    updateStopwatchDisplay();
  }, 100);
}

function pauseStopwatch() {
  window.clearInterval(stopwatchInterval);
  stopwatchInterval = null;
}

function resetStopwatch() {
  pauseStopwatch();
  stopwatchElapsed = 0;
  updateStopwatchDisplay();
}

/* 12 — POMODORO */

function updatePomodoroDisplay() {
  const minutes = Math.floor(pomodoroRemaining / 60);
  const seconds = pomodoroRemaining % 60;

  $("#pomodoroDisplay").textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  $("#pomodoroMode").textContent =
    pomodoroMode === "focus" ? "Fokusphase" : "Pausenphase";
}

function startPomodoro() {
  if (pomodoroInterval) return;

  pomodoroInterval = window.setInterval(() => {
    pomodoroRemaining--;
    updatePomodoroDisplay();

    if (pomodoroRemaining <= 0) {
      window.clearInterval(pomodoroInterval);
      pomodoroInterval = null;

      pomodoroMode = pomodoroMode === "focus" ? "break" : "focus";
      pomodoroRemaining = pomodoroMode === "focus" ? 25 * 60 : 5 * 60;

      updatePomodoroDisplay();
      showToast(
        pomodoroMode === "focus"
          ? "Pause beendet. Neue Fokusphase!"
          : "Fokusphase beendet. Zeit für eine Pause!"
      );
    }
  }, 1000);
}

/* 13 — CALCULATOR */

let calculatorExpression = "";

function updateCalculator() {
  const display = $("#calcDisplay");
  if (display) display.textContent = calculatorExpression || "0";
}

function calculateExpression() {
  const expression = calculatorExpression
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-");

  if (!expression || !/^[0-9+\-*/().\s]+$/.test(expression)) {
    throw new Error("Ungültiger Ausdruck.");
  }

  const result = Function(`"use strict"; return (${expression});`)();

  if (!Number.isFinite(result)) {
    throw new Error("Ungültiges Ergebnis.");
  }

  return result;
}

function handleCalculatorKey(key) {
  if (key === "C") {
    calculatorExpression = "";
  } else if (key === "⌫") {
    calculatorExpression = calculatorExpression.slice(0, -1);
  } else if (key === "=") {
    try {
      calculatorExpression = String(calculateExpression());
    } catch {
      calculatorExpression = "";
      showToast("Ungültige Rechnung.", "error");
    }
  } else {
    calculatorExpression += key;
  }

  updateCalculator();
}

/* 14 — CONVERTER */

const CONVERTER_UNITS = {
  length: {
    m: 1,
    km: 1000,
    cm: 0.01,
    mm: 0.001,
    mi: 1609.344,
    ft: 0.3048
  },
  weight: {
    kg: 1,
    g: 0.001,
    mg: 0.000001,
    t: 1000,
    lb: 0.45359237
  },
  volume: {
    l: 1,
    ml: 0.001,
    m3: 1000,
    gal: 3.785411784
  }
};

const UNIT_LABELS = {
  m: "Meter",
  km: "Kilometer",
  cm: "Zentimeter",
  mm: "Millimeter",
  mi: "Meilen",
  ft: "Fuß",
  kg: "Kilogramm",
  g: "Gramm",
  mg: "Milligramm",
  t: "Tonnen",
  lb: "Pfund",
  l: "Liter",
  ml: "Milliliter",
  m3: "Kubikmeter",
  gal: "US-Gallonen",
  C: "Celsius",
  F: "Fahrenheit",
  K: "Kelvin"
};

function updateConverterOptions() {
  const category = $("#convertCategory")?.value;
  const from = $("#convertFrom");
  const to = $("#convertTo");

  if (!from || !to) return;

  const units = category === "temperature"
    ? ["C", "F", "K"]
    : Object.keys(CONVERTER_UNITS[category] || {});

  const options = units.map(unit => ({
    value: unit,
    label: UNIT_LABELS[unit] || unit
  }));

  from.innerHTML = options.map(option =>
    `<option value="${option.value}">${escapeHTML(option.label)}</option>`
  ).join("");

  to.innerHTML = options.map(option =>
    `<option value="${option.value}">${escapeHTML(option.label)}</option>`
  ).join("");

  if (to.options.length > 1) to.selectedIndex = 1;
}

function convertTemperature(value, from, to) {
  let celsius;

  if (from === "C") celsius = value;
  if (from === "F") celsius = (value - 32) * 5 / 9;
  if (from === "K") celsius = value - 273.15;

  if (to === "C") return celsius;
  if (to === "F") return celsius * 9 / 5 + 32;
  if (to === "K") return celsius + 273.15;

  throw new Error("Unbekannte Temperatureinheit.");
}

function runConverter() {
  const value = getNumber("convertValue");
  const category = $("#convertCategory").value;
  const from = $("#convertFrom").value;
  const to = $("#convertTo").value;

  if (!Number.isFinite(value)) {
    showToast("Bitte gib eine gültige Zahl ein.", "error");
    return;
  }

  let result;

  if (category === "temperature") {
    result = convertTemperature(value, from, to);
  } else {
    const units = CONVERTER_UNITS[category];
    result = value * units[from] / units[to];
  }

  showResult(
    `${formatNumber(value)} ${UNIT_LABELS[from]} = ${formatNumber(result)} ${UNIT_LABELS[to]}`
  );
}

/* 15 — COLOR TOOL */

function updateColor() {
  const color = $("#colorPicker")?.value;
  if (!color) return;

  $("#colorPreview").style.background = color;

  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);

  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));

    switch (max) {
      case r / 255:
        h = 60 * (((g - b) / 255 / delta) % 6);
        break;
      case g / 255:
        h = 60 * ((b - r) / 255 / delta + 2);
        break;
      default:
        h = 60 * ((r - g) / 255 / delta + 4);
    }
  }

  if (h < 0) h += 360;

  $("#colorValues").innerHTML = `
    <div class="tool-result">
      <p>HEX: <strong>${color.toUpperCase()}</strong></p>
      <p>RGB: <strong>${r}, ${g}, ${b}</strong></p>
      <p>HSL: <strong>${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%</strong></p>
      <button class="copy-button" type="button" data-action="copy-color">HEX kopieren</button>
    </div>
  `;
}

/* 16 — PASSWORD GENERATOR */

function secureRandomIndex(max) {
  if (max <= 0) throw new Error("Ungültige Zeichenauswahl.");

  const cryptoObject = window.crypto;
  if (!cryptoObject?.getRandomValues) {
    throw new Error("Sicherer Zufallszahlengenerator nicht verfügbar.");
  }

  const range = 256;
  const limit = range - (range % max);
  const bytes = new Uint8Array(1);

  do {
    cryptoObject.getRandomValues(bytes);
  } while (bytes[0] >= limit);

  return bytes[0] % max;
}

function generatePassword() {
  const length = Math.floor(getNumber("passwordLength"));

  if (!Number.isFinite(length) || length < 8 || length > 128) {
    showToast("Die Länge muss zwischen 8 und 128 liegen.", "error");
    return;
  }

  const groups = [];

  if ($("#passwordUpper").checked) groups.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  if ($("#passwordLower").checked) groups.push("abcdefghijklmnopqrstuvwxyz");
  if ($("#passwordNumbers").checked) groups.push("0123456789");
  if ($("#passwordSymbols").checked) groups.push("!@#$%^&*()-_=+[]{};:,.?");

  if (!groups.length) {
    showToast("Wähle mindestens eine Zeichenart aus.", "error");
    return;
  }

  const all = groups.join("");
  const password = [];

  groups.forEach(group => {
    password.push(group[secureRandomIndex(group.length)]);
  });

  while (password.length < length) {
    password.push(all[secureRandomIndex(all.length)]);
  }

  for (let i = password.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    [password[i], password[j]] = [password[j], password[i]];
  }

  $("#passwordOutput").value = password.join("");
}

/* 17 — UUID */

function createUUID() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();

  if (!window.crypto?.getRandomValues) {
    throw new Error("Sicherer Zufallszahlengenerator nicht verfügbar.");
  }

  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = [...bytes].map(byte => byte.toString(16).padStart(2, "0"));

  return [
    hex.slice(0, 4).join(""),
    hex.slice(4, 6).join(""),
    hex.slice(6, 8).join(""),
    hex.slice(8, 10).join(""),
    hex.slice(10, 16).join("")
  ].join("-");
}

/* 18 — TEXT HELPERS */

function titleCase(text) {
  return text.toLocaleLowerCase("de-DE").replace(
    /(^|[\s-])(\p{L})/gu,
    (_, prefix, letter) => prefix + letter.toLocaleUpperCase("de-DE")
  );
}

function createSlug(text) {
  return text
    .toLocaleLowerCase("de-DE")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* 19 — DATE HELPERS */

function parseDateInput(id) {
  const value = $(`#${id}`)?.value;
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) return null;

  return date;
}

function daysBetween(first, second) {
  return Math.round((second - first) / 86400000);
}

/* 20 — EVENT HANDLER */

function handleToolAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button || !modalContent.contains(button)) return;

  const action = button.dataset.action;

  try {
    switch (action) {
      case "add-todo":
        addTodo();
        break;

      case "save-notes":
        saveStorage(STORAGE.notes, $("#notesInput").value);
        $("#notesStatus").textContent = "Gespeichert!";
        showToast("Notizen gespeichert.");
        break;

      case "timer-start":
        startTimer();
        break;
      case "timer-pause":
        pauseTimer();
        break;
      case "timer-reset":
        resetTimer();
        break;

      case "stopwatch-start":
        startStopwatch();
        break;
      case "stopwatch-pause":
        pauseStopwatch();
        break;
      case "stopwatch-reset":
        resetStopwatch();
        break;

      case "pomodoro-start":
        startPomodoro();
        break;
      case "pomodoro-pause":
        window.clearInterval(pomodoroInterval);
        pomodoroInterval = null;
        break;
      case "pomodoro-reset":
        window.clearInterval(pomodoroInterval);
        pomodoroInterval = null;
        pomodoroMode = "focus";
        pomodoroRemaining = 25 * 60;
        updatePomodoroDisplay();
        break;

      case "edit-text": {
        const input = $("#editorInput").value;
        const mode = $("#editorAction").value;
        let output = input;

        if (mode === "upper") output = input.toLocaleUpperCase("de-DE");
        if (mode === "lower") output = input.toLocaleLowerCase("de-DE");
        if (mode === "title") output = titleCase(input);
        if (mode === "trim") output = input.split("\n").map(line => line.trim()).join("\n");
        if (mode === "reverse") output = [...input].reverse().join("");
        if (mode === "remove-lines") output = input.split("\n").filter(line => line.trim()).join("\n");

        $("#editorOutput").value = output;
        break;
      }

      case "copy-editor":
        copyText($("#editorOutput").value);
        break;

      case "compare-text": {
        const a = $("#compareA").value;
        const b = $("#compareB").value;
        const same = a === b;
        const aWords = a.trim() ? a.trim().split(/\s+/).length : 0;
        const bWords = b.trim() ? b.trim().split(/\s+/).length : 0;

        showResult(
          same
            ? "Beide Texte sind identisch."
            : `Die Texte unterscheiden sich.\nText A: ${aWords} Wörter, ${a.length} Zeichen.\nText B: ${bWords} Wörter, ${b.length} Zeichen.`
        );
        break;
      }

      case "lorem-generate": {
        const count = Math.floor(getNumber("loremCount"));
        if (!Number.isFinite(count) || count < 1 || count > 30) {
          showToast("Wähle 1 bis 30 Absätze.", "error");
          break;
        }

        const sentence = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
        $("#loremOutput").value = Array.from({length: count}, () => sentence).join("\n\n");
        break;
      }

      case "copy-lorem":
        copyText($("#loremOutput").value);
        break;

      case "percentage-run": {
        const base = getNumber("percentBase");
        const percent = getNumber("percentValue");
        if (!Number.isFinite(base) || !Number.isFinite(percent)) {
          showToast("Bitte beide Werte eingeben.", "error");
          break;
        }
        showResult(`${formatNumber(base * percent / 100)} (${formatNumber(percent)} % von ${formatNumber(base)})`);
        break;
      }

      case "rule-run": {
        const a = getNumber("ruleA");
        const b = getNumber("ruleB");
        const c = getNumber("ruleC");

        if (![a, b, c].every(Number.isFinite) || a === 0) {
          showToast("Bitte gültige Werte eingeben. Wert A darf nicht 0 sein.", "error");
          break;
        }

        showResult(formatNumber(b * c / a));
        break;
      }

      case "average-run": {
        const values = $("#averageInput").value
          .split(/[,\s;]+/)
          .filter(Boolean)
          .map(value => Number(value.replace(",", ".")));

        if (!values.length || values.some(value => !Number.isFinite(value))) {
          showToast("Bitte gültige Zahlen eingeben.", "error");
          break;
        }

        showResult(formatNumber(values.reduce((sum, value) => sum + value, 0) / values.length));
        break;
      }

      case "json-run": {
        const parsed = JSON.parse($("#jsonInput").value);
        const output = $("#jsonMode").value === "compact"
          ? JSON.stringify(parsed)
          : JSON.stringify(parsed, null, 2);

        $("#jsonOutput").value = output;
        showToast("JSON erfolgreich verarbeitet.");
        break;
      }

      case "copy-json":
        copyText($("#jsonOutput").value);
        break;

      case "base64-encode":
        $("#base64Output").value = btoa(unescape(encodeURIComponent($("#base64Input").value)));
        break;

      case "base64-decode":
        $("#base64Output").value = decodeURIComponent(escape(atob($("#base64Input").value.trim())));
        break;

      case "copy-base64":
        copyText($("#base64Output").value);
        break;

      case "url-encode":
        $("#urlOutput").value = encodeURIComponent($("#urlInput").value);
        break;

      case "url-decode":
        $("#urlOutput").value = decodeURIComponent($("#urlInput").value);
        break;

      case "copy-url":
        copyText($("#urlOutput").value);
        break;

      case "copy-color":
        copyText($("#colorPicker").value.toUpperCase());
        break;

      case "hash-run":
        if (!window.crypto?.subtle) {
          showToast("SHA-256 benötigt einen sicheren Browserkontext (HTTPS oder localhost).", "error");
          break;
        }
        {
          const bytes = new TextEncoder().encode($("#hashInput").value);
          const digest = awaitDigest(bytes);
          digest.then(hash => {
            if (currentTool !== "hash") return;
            $("#hashOutput").value = [...new Uint8Array(hash)]
              .map(byte => byte.toString(16).padStart(2, "0"))
              .join("");
          }).catch(() => showToast("Hash konnte nicht erstellt werden.", "error"));
        }
        break;

      case "copy-hash":
        copyText($("#hashOutput").value);
        break;

      case "password-run":
        generatePassword();
        break;

      case "copy-password":
        copyText($("#passwordOutput").value);
        break;

      case "qr-run": {
        const value = $("#qrInput").value.trim();
        if (!value) {
          showToast("Bitte gib einen Text oder Link ein.", "error");
          break;
        }

        const output = $("#qrOutput");
        output.replaceChildren();

        const image = document.createElement("img");
        image.alt = "Generierter QR-Code";
        image.loading = "lazy";
        image.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(value)}`;
        image.addEventListener("error", () => {
          output.textContent = "Der QR-Code konnte nicht geladen werden.";
        });

        output.appendChild(image);
        break;
      }

      case "random-run": {
        const min = getNumber("randomMin");
        const max = getNumber("randomMax");

        if (
          !Number.isSafeInteger(min) ||
          !Number.isSafeInteger(max) ||
          min > max
        ) {
          showToast("Bitte gültige ganze Zahlen eingeben.", "error");
          break;
        }

        showResult(formatNumber(randomInt(min, max), 0));
        break;
      }

      case "uuid-run":
        showResult(createUUID(), "Neue UUID");
        break;

      case "slug-run":
        showResult(createSlug($("#slugInput").value), "URL-Slug");
        break;

      case "convert-run":
        runConverter();
        break;

      case "date-run": {
        const first = parseDateInput("dateStart");
        const second = parseDateInput("dateEnd");

        if (!first || !second) {
          showToast("Bitte beide Daten auswählen.", "error");
          break;
        }

        showResult(`${Math.abs(daysBetween(first, second))} Tage Unterschied`);
        break;
      }

      case "age-run": {
        const birth = parseDateInput("birthDate");
        if (!birth) {
          showToast("Bitte ein gültiges Geburtsdatum auswählen.", "error");
          break;
        }

        const today = new Date();
        const current = new Date(Date.UTC(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        ));

        if (birth > current) {
          showToast("Das Geburtsdatum darf nicht in der Zukunft liegen.", "error");
          break;
        }

        let years = current.getUTCFullYear() - birth.getUTCFullYear();
        let months = current.getUTCMonth() - birth.getUTCMonth();
        let days = current.getUTCDate() - birth.getUTCDate();

        if (days < 0) {
          months--;
          const previousMonth = new Date(Date.UTC(
            current.getUTCFullYear(),
            current.getUTCMonth(),
            0
          ));
          days += previousMonth.getUTCDate();
        }

        if (months < 0) {
          years--;
          months += 12;
        }

        showResult(`${years} Jahre, ${months} Monate und ${days} Tage`);
        break;
      }

      case "bmi-run": {
        const weight = getNumber("bmiWeight");
        const height = getNumber("bmiHeight") / 100;

        if (
          !Number.isFinite(weight) ||
          !Number.isFinite(height) ||
          weight <= 0 ||
          height <= 0
        ) {
          showToast("Bitte gültige Werte eingeben.", "error");
          break;
        }

        showResult(
          `BMI: ${formatNumber(weight / (height * height), 1)}. Bei Kindern und Jugendlichen ist eine alters- und entwicklungsbezogene Einordnung erforderlich.`
        );
        break;
      }

      case "filesize-run": {
        const value = getNumber("fileSizeValue");
        const from = $("#fileSizeFrom").value;
        const to = $("#fileSizeTo").value;
        const units = ["B", "KB", "MB", "GB", "TB"];
        const factors = [1, 1024, 1024 ** 2, 1024 ** 3, 1024 ** 4];

        if (!Number.isFinite(value) || value < 0) {
          showToast("Bitte eine gültige Dateigröße eingeben.", "error");
          break;
        }

        const result = value * factors[units.indexOf(from)] / factors[units.indexOf(to)];
        showResult(`${formatNumber(result)} ${to}`);
        break;
      }

      case "discount-run": {
        const price = getNumber("discountPrice");
        const percent = getNumber("discountPercent");

        if (
          !Number.isFinite(price) ||
          !Number.isFinite(percent) ||
          price < 0 ||
          percent < 0 ||
          percent > 100
        ) {
          showToast("Bitte gültige Werte eingeben. Rabatt: 0 bis 100 %.", "error");
          break;
        }

        const finalPrice = price * (1 - percent / 100);
        const saved = price - finalPrice;

        showResult(
          `${formatNumber(finalPrice, 2)} € Endpreis. Du sparst ${formatNumber(saved, 2)} €.`
        );
        break;
      }
    }
  } catch (error) {
    console.error("ToolForge:", error);
    showToast(error.message || "Bei der Berechnung ist ein Fehler aufgetreten.", "error");
  }
}

function awaitDigest(bytes) {
  return window.crypto.subtle.digest("SHA-256", bytes);
}

/* 21 — EVENT LISTENERS */

function initializeEvents() {
  $("#toolSearch")?.addEventListener("input", event => {
    searchQuery = event.target.value.trim().toLocaleLowerCase("de-DE");
    applyFilters();
  });

  $("#clearSearch")?.addEventListener("click", () => {
    const input = $("#toolSearch");
    if (input) input.value = "";
    searchQuery = "";
    applyFilters();
    input?.focus();
  });

  $("#toolFilters")?.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (button) setFilter(button.dataset.filter);
  });

  $("#sortTools")?.addEventListener("change", event => {
    sortMode = event.target.value;
    sortTools();
  });

  $("#toolsGrid")?.addEventListener("click", event => {
    const favoriteButton = event.target.closest("[data-favorite]");
    const openButton = event.target.closest("[data-open]");

    if (favoriteButton) {
      const card = favoriteButton.closest(".tool-card");
      if (card) toggleFavorite(card.dataset.tool);
      return;
    }

    if (openButton) {
      openTool(openButton.dataset.open);
    }
  });

  $("#favoritesGrid")?.addEventListener("click", event => {
    const favoriteButton = event.target.closest("[data-favorite]");
    const openButton = event.target.closest("[data-open]");

    if (favoriteButton) {
      const card = favoriteButton.closest(".tool-card");
      if (card) toggleFavorite(card.dataset.tool);
      return;
    }

    if (openButton) openTool(openButton.dataset.open);
  });

  $("#categories")?.addEventListener("click", event => {
    const button = event.target.closest("[data-category-link]");
    if (!button) return;

    setFilter(button.dataset.categoryLink);
    $("#tools")?.scrollIntoView({behavior: "smooth"});
  });

  $("#resetFilters")?.addEventListener("click", () => {
    const input = $("#toolSearch");
    if (input) input.value = "";

    searchQuery = "";
    setFilter("all");

    const sort = $("#sortTools");
    if (sort) {
      sort.value = "default";
      sortMode = "default";
    }

    sortTools();
  });

  $("#themeToggle")?.addEventListener("click", toggleTheme);

  $("#mobileMenuButton")?.addEventListener("click", () => {
    const menu = $("#mobileMenu");
    if (!menu) return;

    const active = menu.classList.toggle("active");
    $("#mobileMenuButton").setAttribute("aria-expanded", String(active));
    $("#mobileMenuButton").textContent = active ? "×" : "☰";
  });

  $("#mobileMenu")?.addEventListener("click", event => {
    if (event.target.closest("a")) {
      $("#mobileMenu").classList.remove("active");
      $("#mobileMenuButton").setAttribute("aria-expanded", "false");
      $("#mobileMenuButton").textContent = "☰";
    }
  });

  $("#closeModal")?.addEventListener("click", () => closeTool());

  modal?.addEventListener("click", event => {
    if (event.target === modal) closeTool();
  });

  modalContent?.addEventListener("click", handleToolAction);

  modalContent?.addEventListener("click", event => {
    const calculatorButton = event.target.closest("[data-calc]");
    if (calculatorButton) {
      handleCalculatorKey(calculatorButton.dataset.calc);
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal?.classList.contains("active")) {
      closeTool();
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $("#toolSearch")?.focus();
      $("#tools")?.scrollIntoView({behavior: "smooth"});
    }
  });

  const backToTop = $("#backToTop");

  window.addEventListener("scroll", () => {
    backToTop?.classList.toggle("visible", window.scrollY > 500);
  }, {passive: true});

  backToTop?.addEventListener("click", () => {
    window.scrollTo({top: 0, behavior: "smooth"});
  });
}

/* 22 — SCROLL REVEAL */

function initializeReveal() {
  const elements = $$(".section-heading, .tool-card, .category-card, .feature-card, .about-content, .about-visual, .faq-item");

  if (!("IntersectionObserver" in window)) {
    elements.forEach(element => element.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: "0px 0px -35px 0px"
  });

  elements.forEach(element => {
    element.classList.add("reveal");
    observer.observe(element);
  });
}

/* 23 — INITIALIZATION */

function initializePage() {
  $$("#toolsGrid .tool-card").forEach((card, index) => {
    card.dataset.originalOrder = String(index);
  });

  const savedTheme = (() => {
    try {
      return localStorage.getItem(STORAGE.theme) || "light";
    } catch {
      return "light";
    }
  })();

  setTheme(savedTheme);

  const year = $("#currentYear");
  if (year) year.textContent = String(new Date().getFullYear());

  updateFavorites();
  initializeEvents();
  initializeReveal();
  applyFilters();

  console.info("ToolForge 4.0 wurde initialisiert.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePage, {once: true});
} else {
  initializePage();
}
