
"use strict";

/* =========================================================
   TOOLFORGE — APPLICATION ENGINE
   Learn. Create. Achieve.
   ========================================================= */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const STORAGE = {
  favorites: "toolforge-favorites",
  theme: "toolforge-theme",
  flashcards: "toolforge-flashcards",
  planner: "toolforge-planner",
  ideas: "toolforge-ideas"
};

function loadStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    showToast("Speichern im Browser nicht möglich.");
  }
}

let favorites = loadStorage(STORAGE.favorites, []);
let activeFilter = "all";
let searchTerm = "";
let activePage = "dashboard";
let activeTool = null;
let featureCleanup = null;

const toolsGrid = $("#toolsGrid");
const searchInput = $("#toolSearch");
const sortSelect = $("#sortTools");
const filtersContainer = $("#toolFilters");
const visibleCount = $("#visibleToolCount");
const noResults = $("#noResults");

const modal = $("#toolModal");
const modalTitle = $("#modalTitle");
const modalDescription = $("#modalDescription");
const modalContent = $("#modalContent");

const featureModal = $("#featureModal");
const featureModalTitle = $("#featureModalTitle");
const featureModalDescription = $("#featureModalDescription");
const featureModalContent = $("#featureModalContent");

const toastContainer = $("#toastContainer");

/* =========================================================
   TOOL DATABASE — 29 TOOLS
   ========================================================= */

const tools = [
  {
    id: "word-counter",
    name: "Wortzähler",
    description: "Zähle Wörter, Zeichen, Sätze und Absätze.",
    category: "text",
    icon: "Aa",
    popular: 100,
    type: "wordCounter"
  },
  {
    id: "case-converter",
    name: "Groß- und Kleinschreibung",
    description: "Ändere die Schreibweise deines Textes.",
    category: "text",
    icon: "Aa",
    popular: 95,
    type: "caseConverter"
  },
  {
    id: "text-reverser",
    name: "Text umdrehen",
    description: "Drehe Wörter oder ganze Texte um.",
    category: "text",
    icon: "↔",
    popular: 85,
    type: "textReverser"
  },
  {
    id: "remove-spaces",
    name: "Leerzeichen entfernen",
    description: "Entferne überflüssige Leerzeichen und Zeilen.",
    category: "text",
    icon: "␣",
    popular: 80,
    type: "removeSpaces"
  },
  {
    id: "text-replace",
    name: "Text ersetzen",
    description: "Finde Wörter und ersetze sie automatisch.",
    category: "text",
    icon: "⇄",
    popular: 90,
    type: "textReplace"
  },
  {
    id: "text-sorter",
    name: "Text sortieren",
    description: "Sortiere deine Zeilen alphabetisch.",
    category: "text",
    icon: "☷",
    popular: 70,
    type: "textSorter"
  },
  {
    id: "character-limit",
    name: "Zeichen-Limit",
    description: "Prüfe, ob dein Text ein Zeichenlimit einhält.",
    category: "text",
    icon: "⌗",
    popular: 75,
    type: "characterLimit"
  },
  {
    id: "calculator",
    name: "Taschenrechner",
    description: "Berechne mathematische Aufgaben.",
    category: "calculator",
    icon: "＋",
    popular: 100,
    type: "calculator"
  },
  {
    id: "percentage",
    name: "Prozentrechner",
    description: "Berechne Prozente und Prozentänderungen.",
    category: "calculator",
    icon: "%",
    popular: 98,
    type: "percentage"
  },
  {
    id: "rule-of-three",
    name: "Dreisatz-Rechner",
    description: "Löse proportionale Aufgaben.",
    category: "calculator",
    icon: "∝",
    popular: 90,
    type: "ruleOfThree"
  },
  {
    id: "average",
    name: "Durchschnittsrechner",
    description: "Berechne den Mittelwert mehrerer Zahlen.",
    category: "calculator",
    icon: "∑",
    popular: 88,
    type: "average"
  },
  {
    id: "discount",
    name: "Rabattrechner",
    description: "Berechne reduzierte Preise und Ersparnisse.",
    category: "calculator",
    icon: "€",
    popular: 92,
    type: "discount"
  },
  {
    id: "random-number",
    name: "Zufallszahl",
    description: "Erzeuge eine zufällige Zahl.",
    category: "generator",
    icon: "⚄",
    popular: 85,
    type: "randomNumber"
  },
  {
    id: "password",
    name: "Passwortgenerator",
    description: "Erstelle starke zufällige Passwörter.",
    category: "generator",
    icon: "🔐",
    popular: 100,
    type: "password"
  },
  {
    id: "username",
    name: "Namensgenerator",
    description: "Generiere kreative Benutzernamen.",
    category: "generator",
    icon: "✦",
    popular: 87,
    type: "username"
  },
  {
    id: "dice",
    name: "Würfel",
    description: "Würfle eine oder mehrere Würfelzahlen.",
    category: "generator",
    icon: "⚄",
    popular: 80,
    type: "dice"
  },
  {
    id: "lottery",
    name: "Zufalls-Auswahl",
    description: "Lass den Zufall aus Optionen wählen.",
    category: "generator",
    icon: "🎯",
    popular: 75,
    type: "lottery"
  },
  {
    id: "color-generator",
    name: "Farb-Generator",
    description: "Erzeuge zufällige Farben.",
    category: "design",
    icon: "🎨",
    popular: 90,
    type: "colorGenerator"
  },
  {
    id: "gradient-generator",
    name: "Gradient-Generator",
    description: "Erstelle Farbverläufe.",
    category: "design",
    icon: "◈",
    popular: 89,
    type: "gradientGenerator"
  },
  {
    id: "hex-converter",
    name: "HEX-Farbkonverter",
    description: "Wandle HEX-Farben in RGB um.",
    category: "design",
    icon: "▣",
    popular: 75,
    type: "hexConverter"
  },
  {
    id: "json-formatter",
    name: "JSON-Formatierer",
    description: "Formatiere und überprüfe JSON-Daten.",
    category: "developer",
    icon: "{ }",
    popular: 95,
    type: "jsonFormatter"
  },
  {
    id: "base64",
    name: "Base64-Konverter",
    description: "Kodiere und dekodiere Base64-Texte.",
    category: "developer",
    icon: "64",
    popular: 85,
    type: "base64"
  },
  {
    id: "url-encoder",
    name: "URL-Konverter",
    description: "Kodiere und dekodiere URL-Texte.",
    category: "developer",
    icon: "↗",
    popular: 80,
    type: "urlEncoder"
  },
  {
    id: "html-escape",
    name: "HTML-Encoder",
    description: "Wandle Sonderzeichen in HTML-Codes um.",
    category: "developer",
    icon: "</>",
    popular: 75,
    type: "htmlEscape"
  },
  {
    id: "unit-converter",
    name: "Einheiten-Umrechner",
    description: "Rechne Längen, Gewichte und Temperaturen um.",
    category: "utility",
    icon: "⇌",
    popular: 95,
    type: "unitConverter"
  },
  {
    id: "stopwatch",
    name: "Stoppuhr",
    description: "Stoppe Zeiten direkt im Browser.",
    category: "utility",
    icon: "◷",
    popular: 70,
    type: "stopwatch"
  },
  {
    id: "countdown",
    name: "Countdown",
    description: "Starte einen eigenen Countdown.",
    category: "utility",
    icon: "⏳",
    popular: 80,
    type: "countdown"
  },
  {
    id: "date-calculator",
    name: "Tage-Rechner",
    description: "Berechne den Abstand zwischen zwei Daten.",
    category: "utility",
    icon: "▦",
    popular: 85,
    type: "dateCalculator"
  },
  {
    id: "bmi",
    name: "BMI-Rechner",
    description: "Berechne deinen Body-Mass-Index.",
    category: "utility",
    icon: "↗",
    popular: 65,
    type: "bmi"
  }
];

/* =========================================================
   GENERAL HELPERS
   ========================================================= */

function showToast(message) {
  if (!toastContainer) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

function categoryName(category) {
  const names = {
    text: "Text & Schreiben",
    calculator: "Rechner",
    generator: "Generatoren",
    design: "Design",
    developer: "Entwickler",
    utility: "Alltag"
  };

  return names[category] || category;
}

function formatNumber(number) {
  return new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: 8
  }).format(number);
}

function cryptoRandomInt(min, max) {
  const range = max - min + 1;

  if (!Number.isSafeInteger(range) || range <= 0) {
    return Math.floor(Math.random() * range) + min;
  }

  if (window.crypto?.getRandomValues) {
    const array = new Uint32Array(1);
    const limit = Math.floor(4294967296 / range) * range;
    let value;

    do {
      crypto.getRandomValues(array);
      value = array[0];
    } while (value >= limit);

    return min + value % range;
  }

  return Math.floor(Math.random() * range) + min;
}

function randomItem(array) {
  return array[cryptoRandomInt(0, array.length - 1)];
}

function randomString(characters, length) {
  let output = "";

  for (let i = 0; i < length; i++) {
    output += characters[cryptoRandomInt(0, characters.length - 1)];
  }

  return output;
}

function randomHex() {
  return "#" + randomString("0123456789ABCDEF", 6);
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(String(value));
    showToast("Erfolgreich kopiert!");
  } catch {
    const area = document.createElement("textarea");
    area.value = String(value);
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();

    try {
      document.execCommand("copy");
      showToast("Erfolgreich kopiert!");
    } catch {
      showToast("Kopieren nicht möglich. Bitte manuell markieren.");
    }

    area.remove();
  }
}

function getNumber(input, label) {
  const value = Number(input.value.replace(",", "."));

  if (input.value.trim() === "" || !Number.isFinite(value)) {
    showToast(`Bitte gib eine gültige Zahl für ${label} ein.`);
    input.focus();
    return null;
  }

  return value;
}

/* =========================================================
   FAVORITES
   ========================================================= */

function isFavorite(id) {
  return favorites.includes(id);
}

function toggleFavorite(id) {
  if (isFavorite(id)) {
    favorites = favorites.filter(item => item !== id);
    showToast("Aus Favoriten entfernt.");
  } else {
    favorites.push(id);
    showToast("Zu Favoriten hinzugefügt.");
  }

  saveStorage(STORAGE.favorites, favorites);
  renderTools();
  renderFavorites();
}

/* =========================================================
   PAGE NAVIGATION
   ========================================================= */

const pageTitles = {
  dashboard: "Dashboard",
  ai: "KI-Assistent",
  learning: "Lernstudio",
  teacher: "Lehrer-Studio",
  creator: "Creator Studio",
  tools: "Alle Tools",
  projects: "Meine Projekte",
  favorites: "Favoriten"
};

function navigateTo(page) {
  if (!pageTitles[page]) return;

  activePage = page;

  $$("[data-page-content]").forEach(section => {
    section.classList.toggle(
      "active",
      section.dataset.pageContent === page
    );
  });

  $$("[data-page]").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === page
    );
  });

  const breadcrumb = $("#breadcrumbCurrent");
  if (breadcrumb) breadcrumb.textContent = pageTitles[page];

  const title = $("#pageTitle");
  if (title) title.textContent = pageTitles[page];

  const sidebar = $(".sidebar");
  sidebar?.classList.remove("mobile-open");

  const menuToggle = $("#menuToggle");
  menuToggle?.setAttribute("aria-expanded", "false");

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (page === "tools") renderTools();
  if (page === "favorites") renderFavorites();
}

document.addEventListener("click", event => {
  const nav = event.target.closest("[data-page]");
  if (nav) {
    event.preventDefault();
    navigateTo(nav.dataset.page);
    return;
  }

  const openPage = event.target.closest("[data-open-page]");
  if (openPage) {
    navigateTo(openPage.dataset.openPage);
    return;
  }

  const navigate = event.target.closest("[data-navigate]");
  if (navigate) {
    navigateTo(navigate.dataset.navigate);
  }
});

/* =========================================================
   TOOL FILTERS AND SEARCH
   ========================================================= */

function renderTools() {
  if (!toolsGrid) return;

  let filtered = [...tools];

  if (activeFilter === "favorites") {
    filtered = filtered.filter(tool => isFavorite(tool.id));
  } else if (activeFilter !== "all") {
    filtered = filtered.filter(tool => tool.category === activeFilter);
  }

  if (searchTerm) {
    filtered = filtered.filter(tool => {
      const content =
        `${tool.name} ${tool.description} ${tool.category}`.toLowerCase();

      return content.includes(searchTerm);
    });
  }

  const sortMode = sortSelect?.value || "popular";

  if (sortMode === "popular") {
    filtered.sort((a, b) => b.popular - a.popular);
  } else if (sortMode === "az") {
    filtered.sort((a, b) => a.name.localeCompare(b.name, "de"));
  } else if (sortMode === "za") {
    filtered.sort((a, b) => b.name.localeCompare(a.name, "de"));
  } else if (sortMode === "newest") {
    filtered.reverse();
  }

  toolsGrid.innerHTML = "";

  filtered.forEach((tool, index) => {
    const card = document.createElement("article");
    card.className = "tool-card";
    card.style.animationDelay = `${Math.min(index * 25, 300)}ms`;

    const top = document.createElement("div");
    top.className = "tool-card-top";

    const icon = document.createElement("div");
    icon.className = "tool-icon";
    icon.textContent = tool.icon;

    const favorite = document.createElement("button");
    favorite.className =
      `favorite-button${isFavorite(tool.id) ? " active" : ""}`;
    favorite.type = "button";
    favorite.textContent = isFavorite(tool.id) ? "♥" : "♡";
    favorite.setAttribute("aria-label", "Favorit umschalten");

    favorite.addEventListener("click", event => {
      event.stopPropagation();
      toggleFavorite(tool.id);
    });

    top.append(icon, favorite);

    const title = document.createElement("h3");
    title.textContent = tool.name;

    const description = document.createElement("p");
    description.textContent = tool.description;

    const bottom = document.createElement("div");
    bottom.className = "tool-card-bottom";

    const category = document.createElement("small");
    category.textContent = categoryName(tool.category);

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.textContent = "Öffnen ↗";
    openButton.addEventListener("click", () => openTool(tool.id));

    bottom.append(category, openButton);
    card.append(top, title, description, bottom);

    card.addEventListener("click", event => {
      if (!event.target.closest("button")) openTool(tool.id);
    });

    toolsGrid.appendChild(card);
  });

  if (visibleCount) {
    visibleCount.textContent =
      `${filtered.length} ${filtered.length === 1 ? "Tool" : "Tools"} gefunden`;
  }

  if (noResults) {
    noResults.hidden = filtered.length !== 0;
  }

  const count = $("#heroToolCount");
  if (count) count.textContent = String(tools.length);
}

filtersContainer?.addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;

  activeFilter = button.dataset.filter;

  $$(".filter-button").forEach(item => {
    item.classList.toggle("active", item === button);
  });

  renderTools();
});

searchInput?.addEventListener("input", () => {
  searchTerm = searchInput.value.trim().toLowerCase();
  renderTools();
});

sortSelect?.addEventListener("change", renderTools);

$("#resetSearch")?.addEventListener("click", () => {
  if (searchInput) searchInput.value = "";
  searchTerm = "";
  activeFilter = "all";

  $$(".filter-button").forEach(button => {
    button.classList.toggle("active", button.dataset.filter === "all");
  });

  renderTools();
});

/* =========================================================
   FAVORITES PAGE
   ========================================================= */

function renderFavorites() {
  const grid = $("#favoritesGrid");
  const empty = $("#favoritesEmpty");

  if (!grid) return;

  const favoriteTools = tools.filter(tool => isFavorite(tool.id));
  grid.innerHTML = "";

  favoriteTools.forEach(tool => {
    const card = document.createElement("article");
    card.className = "tool-card";

    const top = document.createElement("div");
    top.className = "tool-card-top";

    const icon = document.createElement("div");
    icon.className = "tool-icon";
    icon.textContent = tool.icon;

    const remove = document.createElement("button");
    remove.className = "favorite-button active";
    remove.type = "button";
    remove.textContent = "♥";
    remove.setAttribute("aria-label", "Aus Favoriten entfernen");

    remove.addEventListener("click", () => toggleFavorite(tool.id));

    top.append(icon, remove);

    const title = document.createElement("h3");
    title.textContent = tool.name;

    const description = document.createElement("p");
    description.textContent = tool.description;

    const bottom = document.createElement("div");
    bottom.className = "tool-card-bottom";

    const category = document.createElement("small");
    category.textContent = categoryName(tool.category);

    const open = document.createElement("button");
    open.type = "button";
    open.textContent = "Öffnen ↗";
    open.addEventListener("click", () => openTool(tool.id));

    bottom.append(category, open);
    card.append(top, title, description, bottom);
    grid.appendChild(card);
  });

  if (empty) empty.hidden = favoriteTools.length > 0;
}

/* =========================================================
   TOOL MODAL
   ========================================================= */

function openTool(id) {
  const tool = tools.find(item => item.id === id);
  if (!tool || !modal) return;

  activeTool = tool;
  modalTitle.textContent = tool.name;
  modalDescription.textContent = tool.description;
  modalContent.innerHTML = "";

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  renderToolInterface(tool);
}

function closeToolModal() {
  if (!modal) return;

  modal.dispatchEvent(new Event("toolforge-close"));
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  activeTool = null;
}

$("#closeModal")?.addEventListener("click", closeToolModal);

modal?.addEventListener("click", event => {
  if (event.target === modal) closeToolModal();
});

/* =========================================================
   TOOL FORM HELPERS
   ========================================================= */

function addField(label, placeholder = "", type = "text", value = "") {
  const wrapper = document.createElement("label");
  wrapper.className = "tool-label";
  wrapper.append(document.createTextNode(label));

  const input = document.createElement("input");
  input.type = type;
  input.placeholder = placeholder;
  input.value = value;
  input.autocomplete = "off";

  wrapper.appendChild(input);
  modalContent.appendChild(wrapper);

  return input;
}

function addTextarea(label, placeholder = "", value = "") {
  const wrapper = document.createElement("label");
  wrapper.className = "tool-label";
  wrapper.append(document.createTextNode(label));

  const textarea = document.createElement("textarea");
  textarea.placeholder = placeholder;
  textarea.value = value;

  wrapper.appendChild(textarea);
  modalContent.appendChild(wrapper);

  return textarea;
}

function addSelect(label, options) {
  const wrapper = document.createElement("label");
  wrapper.className = "tool-label";
  wrapper.append(document.createTextNode(label));

  const select = document.createElement("select");

  options.forEach(option => {
    const item = document.createElement("option");
    item.value = option.value;
    item.textContent = option.label;
    select.appendChild(item);
  });

  wrapper.appendChild(select);
  modalContent.appendChild(wrapper);

  return select;
}

function addCheckbox(label, checked) {
  const wrapper = document.createElement("label");
  wrapper.className = "tool-label";
  wrapper.style.display = "flex";
  wrapper.style.alignItems = "center";
  wrapper.style.gap = "10px";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;

  wrapper.append(input, document.createTextNode(label));
  modalContent.appendChild(wrapper);

  return input;
}

function addButton(label, callback, primary = true) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;

  if (primary) button.className = "primary-button";

  button.addEventListener("click", callback);
  modalContent.appendChild(button);

  return button;
}

function addResult() {
  const result = document.createElement("div");
  result.className = "tool-result";
  result.setAttribute("aria-live", "polite");
  modalContent.appendChild(result);
  return result;
}

function showResult(element, content) {
  element.textContent = content;
}

function showBigResult(element, value) {
  element.innerHTML = "";

  const display = document.createElement("div");
  display.className = "big-result";
  display.textContent = value;

  element.appendChild(display);
}

function addCopyButton(value) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Ergebnis kopieren";
  button.addEventListener("click", () => copyText(value));
  modalContent.appendChild(button);
}

/* =========================================================
   ALL 29 TOOL INTERFACES
   ========================================================= */

function renderToolInterface(tool) {
  switch (tool.type) {

    case "wordCounter": {
      const text = addTextarea("Dein Text", "Text hier einfügen...");
      const result = addResult();

      function update() {
        const value = text.value;
        const words = value.trim() ? value.trim().split(/\s+/).length : 0;
        const chars = value.length;
        const noSpaces = value.replace(/\s/g, "").length;
        const sentences = value.split(/[.!?]+/).filter(x => x.trim()).length;
        const paragraphs = value.split(/\n+/).filter(x => x.trim()).length;

        result.innerHTML = `
          <div class="stats-grid">
            <div>${words}<small>Wörter</small></div>
            <div>${chars}<small>Zeichen</small></div>
            <div>${noSpaces}<small>Ohne Leerzeichen</small></div>
            <div>${sentences}<small>Sätze</small></div>
            <div>${paragraphs}<small>Absätze</small></div>
            <div>${words ? Math.ceil(words / 200) : 0}<small>Min. Lesezeit</small></div>
          </div>`;
      }

      text.addEventListener("input", update);
      update();
      break;
    }

    case "caseConverter": {
      const text = addTextarea("Dein Text", "Text eingeben...");
      const mode = addSelect("Schreibweise", [
        { value: "upper", label: "GROSSBUCHSTABEN" },
        { value: "lower", label: "kleinbuchstaben" },
        { value: "title", label: "Jedes Wort Groß" },
        { value: "sentence", label: "Satzanfang groß" }
      ]);
      const result = addResult();

      addButton("Text umwandeln", () => {
        let value = text.value;

        if (mode.value === "upper") value = value.toUpperCase();
        if (mode.value === "lower") value = value.toLowerCase();
        if (mode.value === "title") {
          value = value.toLowerCase().replace(/(^|[\s-])\S/g, x => x.toUpperCase());
        }
        if (mode.value === "sentence") {
          value = value.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s*\p{L})/gu, x => x.toUpperCase());
        }

        showResult(result, value);
        addCopyButton(value);
      });
      break;
    }

    case "textReverser": {
      const text = addTextarea("Dein Text", "Schreibe etwas...");
      const mode = addSelect("Umdrehen", [
        { value: "all", label: "Gesamten Text umdrehen" },
        { value: "words", label: "Wortreihenfolge umdrehen" }
      ]);
      const result = addResult();

      addButton("Text umdrehen", () => {
        const value = mode.value === "all"
          ? [...text.value].reverse().join("")
          : text.value.split(/\s+/).reverse().join(" ");

        showResult(result, value);
        addCopyButton(value);
      });
      break;
    }

    case "removeSpaces": {
      const text = addTextarea("Dein Text", "Text hier einfügen...");
      const result = addResult();

      addButton("Leerzeichen bereinigen", () => {
        const value = text.value
          .replace(/[ \t]+/g, " ")
          .replace(/\n{3,}/g, "\n\n")
          .trim();

        showResult(result, value);
        addCopyButton(value);
      });
      break;
    }

    case "textReplace": {
      const text = addTextarea("Ausgangstext", "Dein Text...");
      const search = addField("Gesuchtes Wort", "Wort suchen");
      const replacement = addField("Ersetzen durch", "Neuer Text");
      const result = addResult();

      addButton("Text ersetzen", () => {
        if (!search.value) {
          showToast("Bitte gib einen Suchbegriff ein.");
          return;
        }

        const escaped = search.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const value = text.value.replace(new RegExp(escaped, "gi"), replacement.value);

        showResult(result, value);
        addCopyButton(value);
      });
      break;
    }

    case "textSorter": {
      const text = addTextarea("Zeilen", "Jeden Eintrag in eine neue Zeile...");
      const mode = addSelect("Sortierung", [
        { value: "az", label: "A bis Z" },
        { value: "za", label: "Z bis A" },
        { value: "length", label: "Nach Länge" }
      ]);
      const result = addResult();

      addButton("Sortieren", () => {
        const lines = text.value.split("\n");

        if (mode.value === "az") lines.sort((a, b) => a.localeCompare(b, "de"));
        if (mode.value === "za") lines.sort((a, b) => b.localeCompare(a, "de"));
        if (mode.value === "length") lines.sort((a, b) => a.length - b.length);

        const value = lines.join("\n");
        showResult(result, value);
        addCopyButton(value);
      });
      break;
    }

    case "characterLimit": {
      const text = addTextarea("Dein Text", "Text eingeben...");
      const limit = addField("Maximale Zeichen", "z. B. 280", "number", "280");
      const result = addResult();

      function update() {
        const max = Math.max(0, Number(limit.value) || 0);
        const remaining = max - text.value.length;

        result.textContent = `${text.value.length} / ${max} Zeichen. ${
          remaining >= 0
            ? `${remaining} Zeichen übrig.`
            : `${Math.abs(remaining)} Zeichen zu viel!`
        }`;
      }

      text.addEventListener("input", update);
      limit.addEventListener("input", update);
      update();
      break;
    }

    case "calculator": {
      const first = addField("Erste Zahl", "Zahl eingeben", "number");
      const operator = addSelect("Rechenart", [
        { value: "+", label: "Addition (+)" },
        { value: "-", label: "Subtraktion (−)" },
        { value: "*", label: "Multiplikation (×)" },
        { value: "/", label: "Division (÷)" }
      ]);
      const second = addField("Zweite Zahl", "Zahl eingeben", "number");
      const result = addResult();

      addButton("Berechnen", () => {
        const a = getNumber(first, "erste Zahl");
        if (a === null) return;

        const b = getNumber(second, "zweite Zahl");
        if (b === null) return;

        if (operator.value === "/" && b === 0) {
          showToast("Division durch null ist nicht möglich.");
          return;
        }

        const operations = {
          "+": a + b,
          "-": a - b,
          "*": a * b,
          "/": a / b
        };

        const value = formatNumber(operations[operator.value]);
        showBigResult(result, value);
        addCopyButton(value);
      });
      break;
    }

    case "percentage": {
      const percent = addField("Prozentsatz", "z. B. 20", "number");
      const base = addField("Grundwert", "z. B. 150", "number");
      const result = addResult();

      addButton("Prozent berechnen", () => {
        const p = getNumber(percent, "Prozentsatz");
        if (p === null) return;

        const b = getNumber(base, "Grundwert");
        if (b === null) return;

        const value = p / 100 * b;
        showBigResult(result, formatNumber(value));
        result.append(document.createTextNode(`${formatNumber(p)} % von ${formatNumber(b)}`));
        addCopyButton(formatNumber(value));
      });
      break;
    }

    case "ruleOfThree": {
      const a = addField("Wert A", "z. B. 4", "number");
      const b = addField("Wert B", "z. B. 10", "number");
      const c = addField("Wert C", "z. B. 8", "number");
      const result = addResult();

      addButton("Dreisatz lösen", () => {
        const av = getNumber(a, "Wert A");
        if (av === null) return;

        const bv = getNumber(b, "Wert B");
        if (bv === null) return;

        const cv = getNumber(c, "Wert C");
        if (cv === null) return;

        if (av === 0) {
          showToast("Wert A darf nicht null sein.");
          return;
        }

        const value = bv * cv / av;
        showBigResult(result, formatNumber(value));
        result.append(document.createTextNode("Ergebnis des Dreisatzes"));
        addCopyButton(formatNumber(value));
      });
      break;
    }

    case "average": {
      const numbers = addTextarea("Deine Zahlen", "Zahlen mit Komma oder Leerzeichen trennen...");
      const result = addResult();

      addButton("Durchschnitt berechnen", () => {
        const values = numbers.value
          .split(/[\s,;]+/)
          .filter(Boolean)
          .map(value => Number(value.replace(",", ".")));

        if (!values.length || values.some(value => !Number.isFinite(value))) {
          showToast("Bitte gib gültige Zahlen ein.");
          return;
        }

        const average = values.reduce((sum, value) => sum + value, 0) / values.length;
        showBigResult(result, formatNumber(average));
        result.append(document.createTextNode(`Durchschnitt aus ${values.length} Zahlen`));
        addCopyButton(formatNumber(average));
      });
      break;
    }

    case "discount": {
      const price = addField("Originalpreis in €", "z. B. 100", "number");
      const discount = addField("Rabatt in %", "z. B. 25", "number");
      const result = addResult();

      addButton("Rabatt berechnen", () => {
        const p = getNumber(price, "Originalpreis");
        if (p === null) return;

        const d = getNumber(discount, "Rabatt");
        if (d === null) return;

        if (p < 0 || d < 0 || d > 100) {
          showToast("Bitte prüfe Preis und Rabatt.");
          return;
        }

        const saving = p * d / 100;
        const finalPrice = p - saving;

        result.innerHTML = `
          <div class="stats-grid">
            <div>${formatNumber(finalPrice)} €<small>Neuer Preis</small></div>
            <div>${formatNumber(saving)} €<small>Gespart</small></div>
            <div>${formatNumber(d)} %<small>Rabatt</small></div>
          </div>`;

        addCopyButton(`${formatNumber(finalPrice)} €`);
      });
      break;
    }

    case "randomNumber": {
      const min = addField("Kleinste Zahl", "z. B. 1", "number", "1");
      const max = addField("Größte Zahl", "z. B. 100", "number", "100");
      const result = addResult();

      addButton("Zufallszahl erzeugen", () => {
        const a = getNumber(min, "Mindestwert");
        if (a === null) return;

        const b = getNumber(max, "Maximalwert");
        if (b === null) return;

        if (!Number.isInteger(a) || !Number.isInteger(b) || a > b) {
          showToast("Bitte gültige ganze Zahlen eingeben.");
          return;
        }

        const value = cryptoRandomInt(a, b);
        showBigResult(result, String(value));
        addCopyButton(value);
      });
      break;
    }

    case "password": {
      const length = addField("Passwortlänge", "z. B. 16", "number", "16");
      const upper = addCheckbox("Großbuchstaben verwenden", true);
      const lower = addCheckbox("Kleinbuchstaben verwenden", true);
      const digits = addCheckbox("Zahlen verwenden", true);
      const symbols = addCheckbox("Sonderzeichen verwenden", true);
      const result = addResult();

      addButton("Passwort generieren", () => {
        const size = Number(length.value);

        if (!Number.isInteger(size) || size < 4 || size > 128) {
          showToast("Bitte eine Länge zwischen 4 und 128 wählen.");
          return;
        }

        let chars = "";
        if (upper.checked) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        if (lower.checked) chars += "abcdefghijklmnopqrstuvwxyz";
        if (digits.checked) chars += "0123456789";
        if (symbols.checked) chars += "!@#$%&*+-_=.?";

        if (!chars) {
          showToast("Wähle mindestens eine Zeichenart.");
          return;
        }

        const password = randomString(chars, size);
        showBigResult(result, password);
        addCopyButton(password);
      });
      break;
    }

    case "username": {
      const wordOne = [
        "Shadow", "Pixel", "Turbo", "Neon", "Cosmic", "Silent",
        "Ultra", "Lucky", "Frozen", "Golden", "Cyber", "Mystic",
        "Rapid", "Nova"
      ];
      const wordTwo = [
        "Wolf", "Dragon", "Ninja", "Tiger", "Phoenix", "Storm",
        "Fox", "Legend", "Knight", "Rider", "Star", "Ghost",
        "Hunter", "Spark"
      ];
      const result = addResult();

      addButton("Namen generieren", () => {
        const name = `${randomItem(wordOne)}${randomItem(wordTwo)}${cryptoRandomInt(10, 9999)}`;
        showBigResult(result, name);
        addCopyButton(name);
      });
      break;
    }

    case "dice": {
      const count = addField("Anzahl der Würfel", "1 bis 10", "number", "1");
      const sides = addSelect("Würfeltyp", [
        { value: "4", label: "W4" },
        { value: "6", label: "W6" },
        { value: "8", label: "W8" },
        { value: "10", label: "W10" },
        { value: "12", label: "W12" },
        { value: "20", label: "W20" }
      ]);
      const result = addResult();

      addButton("Würfeln", () => {
        const amount = Number(count.value);

        if (!Number.isInteger(amount) || amount < 1 || amount > 10) {
          showToast("Bitte 1 bis 10 Würfel auswählen.");
          return;
        }

        const values = Array.from(
          { length: amount },
          () => cryptoRandomInt(1, Number(sides.value))
        );

        const total = values.reduce((sum, value) => sum + value, 0);
        showBigResult(result, values.join(" + "));
        result.append(document.createTextNode(`Gesamt: ${total}`));
        addCopyButton(values.join(", "));
      });
      break;
    }

    case "lottery": {
      const options = addTextarea("Deine Auswahl", "Jede Möglichkeit in eine eigene Zeile...");
      const result = addResult();

      addButton("Zufällig auswählen", () => {
        const values = options.value.split("\n").map(v => v.trim()).filter(Boolean);

        if (values.length < 2) {
          showToast("Bitte mindestens zwei Möglichkeiten eingeben.");
          return;
        }

        const chosen = randomItem(values);
        showBigResult(result, chosen);
        addCopyButton(chosen);
      });
      break;
    }

    case "colorGenerator": {
      const result = addResult();

      addButton("Neue Farbe erzeugen", () => {
        const color = randomHex();
        result.innerHTML = "";

        const preview = document.createElement("div");
        preview.style.cssText =
          `height:130px;border-radius:14px;background:${color};margin-bottom:12px;`;

        const code = document.createElement("strong");
        code.className = "big-result";
        code.textContent = color;

        result.append(preview, code);
        addCopyButton(color);
      });
      break;
    }

    case "gradientGenerator": {
      const result = addResult();

      addButton("Verlauf generieren", () => {
        const first = randomHex();
        const second = randomHex();
        const angle = cryptoRandomInt(0, 359);
        const gradient = `linear-gradient(${angle}deg, ${first}, ${second})`;

        result.innerHTML = "";

        const preview = document.createElement("div");
        preview.style.cssText =
          `height:150px;border-radius:14px;background:${gradient};margin-bottom:12px;`;

        const code = document.createElement("p");
        code.textContent = gradient;

        result.append(preview, code);
        addCopyButton(`background: ${gradient};`);
      });
      break;
    }

    case "hexConverter": {
      const hex = addField("HEX-Farbcode", "#a78bfa", "text", "#a78bfa");
      const result = addResult();

      addButton("In RGB umwandeln", () => {
        const value = hex.value.trim().replace("#", "");

        if (!/^[0-9a-fA-F]{6}$/.test(value)) {
          showToast("Bitte einen gültigen 6-stelligen HEX-Code eingeben.");
          return;
        }

        const r = parseInt(value.slice(0, 2), 16);
        const g = parseInt(value.slice(2, 4), 16);
        const b = parseInt(value.slice(4, 6), 16);
        const rgb = `rgb(${r}, ${g}, ${b})`;

        result.innerHTML = "";

        const preview = document.createElement("div");
        preview.style.cssText =
          `height:100px;border-radius:12px;background:#${value};margin-bottom:12px;`;

        const output = document.createElement("p");
        output.textContent = `HEX: #${value.toUpperCase()} | RGB: ${rgb}`;

        result.append(preview, output);
        addCopyButton(rgb);
      });
      break;
    }

    case "jsonFormatter": {
      const text = addTextarea("JSON-Daten", "JSON hier einfügen...");
      const result = addResult();

      addButton("JSON formatieren", () => {
        try {
          const parsed = JSON.parse(text.value);
          const formatted = JSON.stringify(parsed, null, 2);
          showResult(result, formatted);
          addCopyButton(formatted);
        } catch (error) {
          showResult(result, `Ungültiges JSON: ${error.message}`);
        }
      });
      break;
    }

    case "base64": {
      const text = addTextarea("Dein Text", "Text eingeben...");
      const mode = addSelect("Aktion", [
        { value: "encode", label: "Text zu Base64" },
        { value: "decode", label: "Base64 zu Text" }
      ]);
      const result = addResult();

      addButton("Umwandeln", () => {
        try {
          let output;

          if (mode.value === "encode") {
            const bytes = new TextEncoder().encode(text.value);
            let binary = "";
            bytes.forEach(byte => binary += String.fromCharCode(byte));
            output = btoa(binary);
          } else {
            const binary = atob(text.value.trim());
            const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
            output = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
          }

          showResult(result, output);
          addCopyButton(output);
        } catch {
          showResult(result, "Die Eingabe konnte nicht umgewandelt werden.");
        }
      });
      break;
    }

    case "urlEncoder": {
      const text = addTextarea("Dein Text oder deine URL", "Text eingeben...");
      const mode = addSelect("Aktion", [
        { value: "encode", label: "URL kodieren" },
        { value: "decode", label: "URL dekodieren" }
      ]);
      const result = addResult();

      addButton("Umwandeln", () => {
        try {
          const output = mode.value === "encode"
            ? encodeURIComponent(text.value)
            : decodeURIComponent(text.value);

          showResult(result, output);
          addCopyButton(output);
        } catch {
          showResult(result, "Die Eingabe ist ungültig.");
        }
      });
      break;
    }

    case "htmlEscape": {
      const text = addTextarea("Dein HTML-Text", "<h1>Hallo Welt</h1>");
      const result = addResult();

      addButton("HTML kodieren", () => {
        const output = text.value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");

        showResult(result, output);
        addCopyButton(output);
      });
      break;
    }

    case "unitConverter": {
      const category = addSelect("Kategorie", [
        { value: "length", label: "Länge" },
        { value: "weight", label: "Gewicht" },
        { value: "temperature", label: "Temperatur" }
      ]);

      const amount = addField("Wert", "Zahl eingeben", "number", "1");
      const from = addSelect("Von", []);
      const to = addSelect("Nach", []);
      const result = addResult();

      const unitSets = {
        length: [
          { value: "mm", label: "Millimeter" },
          { value: "cm", label: "Zentimeter" },
          { value: "m", label: "Meter" },
          { value: "km", label: "Kilometer" },
          { value: "inch", label: "Zoll" },
          { value: "ft", label: "Fuß" }
        ],
        weight: [
          { value: "mg", label: "Milligramm" },
          { value: "g", label: "Gramm" },
          { value: "kg", label: "Kilogramm" },
          { value: "t", label: "Tonne" },
          { value: "lb", label: "Pfund" }
        ],
        temperature: [
          { value: "C", label: "Celsius" },
          { value: "F", label: "Fahrenheit" },
          { value: "K", label: "Kelvin" }
        ]
      };

      function updateUnits() {
        const units = unitSets[category.value];

        [from, to].forEach(select => {
          select.innerHTML = "";

          units.forEach(unit => {
            const option = document.createElement("option");
            option.value = unit.value;
            option.textContent = unit.label;
            select.appendChild(option);
          });
        });

        if (to.options.length > 1) to.selectedIndex = 1;
      }

      category.addEventListener("change", updateUnits);
      updateUnits();

      addButton("Umrechnen", () => {
        const value = getNumber(amount, "Wert");
        if (value === null) return;

        let output;

        if (category.value === "length") {
          const factors = {
            mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, ft: 0.3048
          };
          output = value * factors[from.value] / factors[to.value];
        }

        if (category.value === "weight") {
          const factors = {
            mg: 0.000001, g: 0.001, kg: 1, t: 1000, lb: 0.45359237
          };
          output = value * factors[from.value] / factors[to.value];
        }

        if (category.value === "temperature") {
          let celsius = value;

          if (from.value === "F") celsius = (value - 32) * 5 / 9;
          if (from.value === "K") celsius = value - 273.15;

          if (to.value === "C") output = celsius;
          if (to.value === "F") output = celsius * 9 / 5 + 32;
          if (to.value === "K") output = celsius + 273.15;
        }

        const formatted = formatNumber(output);
        showBigResult(result, formatted);
        addCopyButton(formatted);
      });
      break;
    }

    case "stopwatch": {
      const result = addResult();
      let elapsed = 0;
      let startedAt = null;
      let timer = null;

      const display = document.createElement("div");
      display.className = "big-result";
      display.textContent = "00:00.0";
      result.appendChild(display);

      function formatTime(ms) {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor(ms / 1000) % 60;
        const tenths = Math.floor(ms / 100) % 10;

        return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths}`;
      }

      addButton("Start / Weiter", () => {
        if (timer) return;

        startedAt = Date.now() - elapsed;

        timer = setInterval(() => {
          elapsed = Date.now() - startedAt;
          display.textContent = formatTime(elapsed);
        }, 50);
      });

      addButton("Stop", () => {
        if (!timer) return;
        clearInterval(timer);
        timer = null;
        elapsed = Date.now() - startedAt;
      }, false);

      addButton("Zurücksetzen", () => {
        if (timer) clearInterval(timer);
        timer = null;
        elapsed = 0;
        display.textContent = "00:00.0";
      }, false);

      modal.addEventListener("toolforge-close", () => {
        if (timer) clearInterval(timer);
      }, { once: true });

      break;
    }

    case "countdown": {
      const minutes = addField("Minuten", "z. B. 5", "number", "1");
      const result = addResult();

      let interval = null;
      let remaining = 0;

      const display = document.createElement("div");
      display.className = "big-result";
      display.textContent = "01:00";
      result.appendChild(display);

      function updateDisplay() {
        const min = Math.floor(remaining / 60);
        const sec = remaining % 60;
        display.textContent =
          `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
      }

      addButton("Countdown starten", () => {
        if (interval) return;

        if (remaining <= 0) {
          const value = Number(minutes.value);

          if (!Number.isInteger(value) || value < 1 || value > 1440) {
            showToast("Bitte 1 bis 1440 Minuten eingeben.");
            return;
          }

          remaining = value * 60;
          updateDisplay();
        }

        interval = setInterval(() => {
          remaining--;
          updateDisplay();

          if (remaining <= 0) {
            clearInterval(interval);
            interval = null;
            showToast("Countdown beendet!");
          }
        }, 1000);
      });

      addButton("Pausieren", () => {
        if (interval) clearInterval(interval);
        interval = null;
      }, false);

      addButton("Zurücksetzen", () => {
        if (interval) clearInterval(interval);
        interval = null;
        remaining = 0;
        display.textContent = "00:00";
      }, false);

      modal.addEventListener("toolforge-close", () => {
        if (interval) clearInterval(interval);
      }, { once: true });

      break;
    }

    case "dateCalculator": {
      const start = addField("Startdatum", "", "date");
      const end = addField("Enddatum", "", "date");
      const result = addResult();

      const today = new Date();
      const isoToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 10);

      start.value = isoToday;
      end.value = isoToday;

      addButton("Tage berechnen", () => {
        if (!start.value || !end.value) {
          showToast("Bitte beide Daten auswählen.");
          return;
        }

        const first = new Date(`${start.value}T12:00:00`);
        const second = new Date(`${end.value}T12:00:00`);
        const days = Math.round(Math.abs(second - first) / 86400000);

        showBigResult(result, `${days} Tage`);
        addCopyButton(`${days} Tage`);
      });
      break;
    }

    case "bmi": {
      const weight = addField("Gewicht in kg", "z. B. 70", "number");
      const height = addField("Größe in cm", "z. B. 175", "number");
      const result = addResult();

      addButton("BMI berechnen", () => {
        const w = getNumber(weight, "Gewicht");
        if (w === null) return;

        const h = getNumber(height, "Größe");
        if (h === null) return;

        if (w <= 0 || h <= 0) {
          showToast("Bitte positive Werte eingeben.");
          return;
        }

        const bmi = w / ((h / 100) ** 2);
        showBigResult(result, formatNumber(bmi));

        const note = document.createElement("p");
        note.textContent =
          "Der BMI ist nur ein grober Richtwert. Bei Kindern und Jugendlichen muss er alters- und entwicklungsbezogen beurteilt werden.";
        result.appendChild(note);
      });
      break;
    }

    default:
      modalContent.textContent = "Dieses Tool ist noch nicht verfügbar.";
  }
}

/* =========================================================
   FEATURE MODAL — LEARNING / TEACHER / CREATOR
   ========================================================= */

function openFeature(title, description, builder) {
  if (!featureModal) return;

  if (featureCleanup) {
    featureCleanup();
    featureCleanup = null;
  }

  featureModalTitle.textContent = title;
  featureModalDescription.textContent = description;
  featureModalContent.innerHTML = "";

  featureModal.classList.add("active");
  featureModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  featureCleanup = builder(featureModalContent) || null;
}

function closeFeature() {
  if (!featureModal) return;

  if (featureCleanup) {
    featureCleanup();
    featureCleanup = null;
  }

  featureModal.classList.remove("active");
  featureModal.setAttribute("aria-hidden", "true");

  if (!modal?.classList.contains("active")) {
    document.body.classList.remove("modal-open");
  }
}

$("#closeFeatureModal")?.addEventListener("click", closeFeature);

featureModal?.addEventListener("click", event => {
  if (event.target === featureModal) closeFeature();
});

function featureField(root, label, placeholder = "", type = "text", value = "") {
  const wrapper = document.createElement("label");
  wrapper.className = "tool-label";
  wrapper.append(document.createTextNode(label));

  const input = document.createElement("input");
  input.type = type;
  input.placeholder = placeholder;
  input.value = value;
  wrapper.appendChild(input);
  root.appendChild(wrapper);

  return input;
}

function featureTextarea(root, label, placeholder = "", value = "") {
  const wrapper = document.createElement("label");
  wrapper.className = "tool-label";
  wrapper.append(document.createTextNode(label));

  const input = document.createElement("textarea");
  input.placeholder = placeholder;
  input.value = value;
  wrapper.appendChild(input);
  root.appendChild(wrapper);

  return input;
}

function featureButton(root, label, callback) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "primary-button";
  button.textContent = label;
  button.addEventListener("click", callback);
  root.appendChild(button);
  return button;
}

function featureResult(root) {
  const result = document.createElement("div");
  result.className = "tool-result";
  result.setAttribute("aria-live", "polite");
  root.appendChild(result);
  return result;
}

function featureCopy(root, text) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Ergebnis kopieren";
  button.addEventListener("click", () => copyText(text));
  root.appendChild(button);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* =========================================================
   FLASHCARDS
   ========================================================= */

function openFlashcards() {
  openFeature(
    "Lernkarten",
    "Erstelle deine eigenen Karteikarten und lerne Schritt für Schritt.",
    root => {
      let cards = loadStorage(STORAGE.flashcards, []);
      let index = 0;
      let showingAnswer = false;

      const question = featureField(root, "Frage", "z. B. Was ist Photosynthese?");
      const answer = featureField(root, "Antwort", "Antwort eingeben...");

      featureButton(root, "Karte hinzufügen", () => {
        if (!question.value.trim() || !answer.value.trim()) {
          showToast("Bitte Frage und Antwort eingeben.");
          return;
        }

        cards.push({
          question: question.value.trim(),
          answer: answer.value.trim()
        });

        saveStorage(STORAGE.flashcards, cards);
        question.value = "";
        answer.value = "";
        renderCard();
        showToast("Lernkarte gespeichert.");
      });

      const display = document.createElement("div");
      display.className = "tool-result";
      display.style.minHeight = "130px";
      display.style.display = "grid";
      display.style.placeItems = "center";
      display.style.textAlign = "center";
      root.appendChild(display);

      const controls = document.createElement("div");
      controls.style.display = "flex";
      controls.style.flexWrap = "wrap";
      controls.style.gap = "8px";
      root.appendChild(controls);

      function control(label, callback) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", callback);
        controls.appendChild(button);
      }

      function renderCard() {
        display.textContent = cards.length
          ? `${showingAnswer ? "Antwort: " : "Frage: "}${cards[index][showingAnswer ? "answer" : "question"]}`
          : "Noch keine Lernkarten vorhanden.";

        controls.innerHTML = "";

        if (!cards.length) return;

        control("Antwort anzeigen", () => {
          showingAnswer = !showingAnswer;
          renderCard();
        });

        control("Zurück", () => {
          index = (index - 1 + cards.length) % cards.length;
          showingAnswer = false;
          renderCard();
        });

        control("Weiter", () => {
          index = (index + 1) % cards.length;
          showingAnswer = false;
          renderCard();
        });

        control("Karte löschen", () => {
          cards.splice(index, 1);
          index = Math.max(0, Math.min(index, cards.length - 1));
          showingAnswer = false;
          saveStorage(STORAGE.flashcards, cards);
          renderCard();
        });
      }

      renderCard();
    }
  );
}

/* =========================================================
   QUIZ BUILDER
   ========================================================= */

function openQuiz() {
  openFeature(
    "Quiz-Studio",
    "Erstelle ein kleines Multiple-Choice-Quiz und teste dein Wissen.",
    root => {
      const question = featureField(root, "Frage", "Deine Frage...");
      const a = featureField(root, "Antwort A", "Option A");
      const b = featureField(root, "Antwort B", "Option B");
      const c = featureField(root, "Antwort C", "Option C");

      const correct = document.createElement("select");
      correct.className = "tool-label";
      correct.innerHTML = `
        <option value="0">Richtige Antwort: A</option>
        <option value="1">Richtige Antwort: B</option>
        <option value="2">Richtige Antwort: C</option>`;
      root.appendChild(correct);

      const result = featureResult(root);

      featureButton(root, "Quiz erstellen", () => {
        const values = [a.value.trim(), b.value.trim(), c.value.trim()];

        if (!question.value.trim() || values.some(value => !value)) {
          showToast("Bitte alle Felder ausfüllen.");
          return;
        }

        let selected = -1;
        result.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = question.value;
        result.appendChild(heading);

        values.forEach((value, index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = `${String.fromCharCode(65 + index)}: ${value}`;
          button.style.display = "block";
          button.style.width = "100%";
          button.style.marginTop = "9px";

          button.addEventListener("click", () => {
            if (selected !== -1) return;
            selected = index;

            const isCorrect = selected === Number(correct.value);
            button.textContent += isCorrect ? " — Richtig!" : " — Nicht richtig.";

            if (!isCorrect) {
              result.appendChild(document.createTextNode(
                ` Richtige Antwort: ${String.fromCharCode(65 + Number(correct.value))}.`
              ));
            }
          });

          result.appendChild(button);
        });
      });
    }
  );
}

/* =========================================================
   STUDY PLANNER
   ========================================================= */

function openPlanner() {
  openFeature(
    "Lernplaner",
    "Plane deine nächsten Lernaufgaben direkt im Browser.",
    root => {
      let tasks = loadStorage(STORAGE.planner, []);

      const taskInput = featureField(root, "Lernaufgabe", "z. B. Mathe Kapitel 3");
      const dateInput = featureField(root, "Datum", "", "date");
      const result = featureResult(root);

      function render() {
        result.innerHTML = "";

        if (!tasks.length) {
          result.textContent = "Noch keine Lernaufgaben geplant.";
          return;
        }

        tasks.forEach((task, index) => {
          const row = document.createElement("div");
          row.style.display = "flex";
          row.style.alignItems = "center";
          row.style.justifyContent = "space-between";
          row.style.gap = "10px";
          row.style.padding = "9px 0";
          row.style.borderBottom = "1px solid var(--line)";

          const label = document.createElement("span");
          label.textContent = `${task.done ? "✓ " : ""}${task.title} — ${task.date || "Kein Datum"}`;
          label.style.textDecoration = task.done ? "line-through" : "none";

          const actions = document.createElement("div");
          actions.style.display = "flex";
          actions.style.gap = "5px";

          const done = document.createElement("button");
          done.type = "button";
          done.textContent = task.done ? "Offen" : "Erledigt";
          done.addEventListener("click", () => {
            tasks[index].done = !tasks[index].done;
            saveStorage(STORAGE.planner, tasks);
            render();
          });

          const remove = document.createElement("button");
          remove.type = "button";
          remove.textContent = "Löschen";
          remove.addEventListener("click", () => {
            tasks.splice(index, 1);
            saveStorage(STORAGE.planner, tasks);
            render();
          });

          actions.append(done, remove);
          row.append(label, actions);
          result.appendChild(row);
        });
      }

      featureButton(root, "Aufgabe hinzufügen", () => {
        if (!taskInput.value.trim()) {
          showToast("Bitte eine Lernaufgabe eingeben.");
          return;
        }

        tasks.push({
          title: taskInput.value.trim(),
          date: dateInput.value,
          done: false
        });

        saveStorage(STORAGE.planner, tasks);
        taskInput.value = "";
        render();
      });

      render();
    }
  );
}

/* =========================================================
   TEACHER STUDIO
   ========================================================= */

function openWorksheet() {
  openFeature(
    "Arbeitsblatt-Generator",
    "Erstelle eine einfache Aufgaben-Vorlage zum Kopieren oder Drucken.",
    root => {
      const subject = featureField(root, "Fach", "z. B. Mathematik");
      const topic = featureField(root, "Thema", "z. B. Bruchrechnung");
      const level = featureField(root, "Klassenstufe", "z. B. 7");
      const tasks = featureTextarea(root, "Aufgaben", "1. ...\n2. ...\n3. ...");
      const result = featureResult(root);

      featureButton(root, "Arbeitsblatt erstellen", () => {
        if (!subject.value.trim() || !topic.value.trim() || !tasks.value.trim()) {
          showToast("Bitte Fach, Thema und Aufgaben ausfüllen.");
          return;
        }

        const output =
          `ARBEITSBLATT\n\nFach: ${subject.value}\nThema: ${topic.value}\nKlasse: ${level.value}\n\nName: ____________________  Datum: ______________\n\nAUFGABEN\n${tasks.value}`;

        result.textContent = output;
        featureCopy(root, output);
      });
    }
  );
}

function openTeacherQuiz() {
  openFeature(
    "Quiz-Generator",
    "Erstelle Fragen und Antwortmöglichkeiten für deinen Unterricht.",
    root => {
      const topic = featureField(root, "Thema", "z. B. Planeten");
      const amount = featureField(root, "Anzahl der Fragen", "z. B. 5", "number", "5");
      const questions = featureTextarea(root, "Fragen und Lösungen", "Frage 1: ...\nLösung: ...");
      const result = featureResult(root);

      featureButton(root, "Quiz-Vorlage erstellen", () => {
        if (!topic.value.trim() || !questions.value.trim()) {
          showToast("Bitte Thema und Fragen eintragen.");
          return;
        }

        const output =
          `QUIZ: ${topic.value}\nAnzahl: ${amount.value}\n\n${questions.value}`;

        result.textContent = output;
        featureCopy(root, output);
      });
    }
  );
}

function openLessonPlan() {
  openFeature(
    "Unterrichtsplaner",
    "Strukturiere eine Unterrichtsstunde in einzelne Phasen.",
    root => {
      const subject = featureField(root, "Fach", "z. B. Biologie");
      const topic = featureField(root, "Stundenthema", "z. B. Ökosystem Wald");
      const duration = featureField(root, "Dauer in Minuten", "z. B. 45", "number", "45");
      const goal = featureTextarea(root, "Lernziel", "Was sollen die Lernenden können?");
      const result = featureResult(root);

      featureButton(root, "Stundenplan erstellen", () => {
        if (!subject.value.trim() || !topic.value.trim()) {
          showToast("Bitte Fach und Thema eingeben.");
          return;
        }

        const total = Math.max(10, Number(duration.value) || 45);
        const intro = Math.round(total * 0.15);
        const main = Math.round(total * 0.65);
        const end = total - intro - main;

        const output =
          `UNTERRICHTSPLAN\nFach: ${subject.value}\nThema: ${topic.value}\nDauer: ${total} Minuten\n\n` +
          `1. Einstieg — ${intro} Minuten\nAktivierung und Hinführung zum Thema.\n\n` +
          `2. Erarbeitung — ${main} Minuten\nInhalte erarbeiten und Aufgaben bearbeiten.\n\n` +
          `3. Sicherung — ${end} Minuten\nErgebnisse zusammenfassen und Lernziel überprüfen.\n\n` +
          `Lernziel: ${goal.value || "Noch nicht festgelegt."}`;

        result.textContent = output;
        featureCopy(root, output);
      });
    }
  );
}

function openSimplify() {
  openFeature(
    "Text vereinfachen",
    "Vereinfacht lange Sätze mit einfachen Regeln. Das ist keine KI-gestützte Prüfung.",
    root => {
      const text = featureTextarea(root, "Ausgangstext", "Text hier einfügen...");
      const result = featureResult(root);

      featureButton(root, "Text vereinfachen", () => {
        if (!text.value.trim()) {
          showToast("Bitte zuerst einen Text eingeben.");
          return;
        }

        let output = text.value
          .replace(/\baufgrund der Tatsache, dass\b/gi, "weil")
          .replace(/\bin Bezug auf\b/gi, "zu")
          .replace(/\bzum gegenwärtigen Zeitpunkt\b/gi, "jetzt")
          .replace(/\beine Vielzahl von\b/gi, "viele")
          .replace(/\bim Rahmen von\b/gi, "bei")
          .replace(/\bdurchführen\b/gi, "machen")
          .replace(/\bvornehmen\b/gi, "machen")
          .replace(/\bverwenden\b/gi, "nutzen");

        output = output.replace(/\s+/g, " ").trim();
        result.textContent = output;
        featureCopy(root, output);
      });
    }
  );
}

/* =========================================================
   CREATOR STUDIO
   ========================================================= */

function openTextEditor() {
  openFeature(
    "Text-Editor",
    "Schreibe und bearbeite Texte direkt in ToolForge.",
    root => {
      const title = featureField(root, "Dokumenttitel", "Mein Dokument");
      const text = featureTextarea(root, "Inhalt", "Hier schreiben...");
      const result = featureResult(root);

      featureButton(root, "Text speichern", () => {
        const output = `${title.value || "Mein Dokument"}\n\n${text.value}`;
        result.textContent = "Dein Text ist bereit zum Kopieren.";
        featureCopy(root, output);
      });

      featureButton(root, "Text herunterladen", () => {
        downloadText(`${title.value || "dokument"}.txt`, text.value);
      });
    }
  );
}

function openCodeStudio() {
  openFeature(
    "Code Studio",
    "Schreibe HTML, CSS oder JavaScript und exportiere deinen Code.",
    root => {
      const language = document.createElement("select");
      language.className = "tool-label";
      language.innerHTML = `
        <option value="html">HTML</option>
        <option value="css">CSS</option>
        <option value="javascript">JavaScript</option>
      `;
      root.appendChild(language);

      const code = featureTextarea(root, "Dein Code", "Code hier eingeben...");
      code.style.minHeight = "220px";
      const result = featureResult(root);

      featureButton(root, "Code herunterladen", () => {
        if (!code.value.trim()) {
          showToast("Bitte zuerst Code eingeben.");
          return;
        }

        const extensions = {
          html: "html",
          css: "css",
          javascript: "js"
        };

        downloadText(`toolforge-code.${extensions[language.value]}`, code.value);
        result.textContent = "Datei wurde für den Download vorbereitet.";
      });

      featureButton(root, "Code kopieren", () => copyText(code.value));
    }
  );
}

function openIdeas() {
  openFeature(
    "Ideensammlung",
    "Sammle deine Ideen lokal in deinem Browser.",
    root => {
      let ideas = loadStorage(STORAGE.ideas, []);

      const input = featureTextarea(root, "Neue Idee", "Beschreibe deine Idee...");
      const result = featureResult(root);

      function render() {
        result.innerHTML = "";

        if (!ideas.length) {
          result.textContent = "Noch keine Ideen gespeichert.";
          return;
        }

        ideas.forEach((idea, index) => {
          const row = document.createElement("div");
          row.style.display = "flex";
          row.style.justifyContent = "space-between";
          row.style.alignItems = "center";
          row.style.gap = "10px";
          row.style.padding = "9px 0";
          row.style.borderBottom = "1px solid var(--line)";

          const text = document.createElement("span");
          text.textContent = idea;

          const remove = document.createElement("button");
          remove.type = "button";
          remove.textContent = "Löschen";
          remove.addEventListener("click", () => {
            ideas.splice(index, 1);
            saveStorage(STORAGE.ideas, ideas);
            render();
          });

          row.append(text, remove);
          result.appendChild(row);
        });
      }

      featureButton(root, "Idee speichern", () => {
        if (!input.value.trim()) {
          showToast("Bitte eine Idee eingeben.");
          return;
        }

        ideas.unshift(input.value.trim());
        saveStorage(STORAGE.ideas, ideas);
        input.value = "";
        render();
      });

      render();
    }
  );
}

function downloadText(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename.replace(/[\\/:*?"<>|]/g, "_");
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* =========================================================
   FEATURE BUTTON ROUTING
   ========================================================= */

const featureActions = {
  flashcards: openFlashcards,
  quiz: openQuiz,
  planner: openPlanner,
  worksheet: openWorksheet,
  "teacher-quiz": openTeacherQuiz,
  "lesson-plan": openLessonPlan,
  simplify: openSimplify,
  "text-editor": openTextEditor,
  "code-studio": openCodeStudio,
  ideas: openIdeas
};

document.addEventListener("click", event => {
  const button = event.target.closest("[data-feature]");
  if (!button) return;

  const action = featureActions[button.dataset.feature];

  if (action) action();
  else showToast("Diese Funktion ist noch nicht verfügbar.");
});

/* =========================================================
   AI ASSISTANT — BACKEND PLACEHOLDER
   ========================================================= */

const chatMessages = $("#chatMessages");
const chatForm = $("#chatForm");
const chatInput = $("#chatInput");

function addChatMessage(text, type = "assistant") {
  if (!chatMessages) return;

  const message = document.createElement("div");
  message.className = `chat-message ${type}`;
  message.textContent = text;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChatMessage(text) {
  const value = text.trim();
  if (!value) return;

  addChatMessage(value, "user");

  addChatMessage(
    "Der KI-Assistent ist vorbereitet, aber noch nicht mit einem KI-Backend verbunden. Damit echte Antworten möglich sind, müssen wir einen sicheren Server und einen KI-Anbieter anschließen. API-Schlüssel dürfen nicht im öffentlichen Website-Code stehen.",
    "assistant"
  );
}

chatForm?.addEventListener("submit", event => {
  event.preventDefault();

  if (!chatInput) return;

  sendChatMessage(chatInput.value);
  chatInput.value = "";
});

document.addEventListener("click", event => {
  const prompt = event.target.closest("[data-prompt]");
  if (!prompt) return;

  const value = prompt.dataset.prompt || prompt.textContent.trim();

  if (chatInput) {
    chatInput.value = value;
    chatInput.focus();
  }

  navigateTo("ai");
});

/* =========================================================
   THEME SWITCH
   ========================================================= */

const themeToggle = $("#themeToggle");

function setTheme(theme) {
  document.body.classList.toggle("light", theme === "light");

  if (themeToggle) {
    themeToggle.textContent = theme === "light" ? "☾" : "☼";
    themeToggle.title = theme === "light" ? "Dunkles Design" : "Helles Design";
    themeToggle.setAttribute("aria-label", themeToggle.title);
  }

  try {
    localStorage.setItem(STORAGE.theme, theme);
  } catch {}
}

let savedTheme = "dark";

try {
  savedTheme = localStorage.getItem(STORAGE.theme) || "dark";
} catch {}

setTheme(savedTheme);

themeToggle?.addEventListener("click", () => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  setTheme(next);
});

/* =========================================================
   MOBILE MENU
   ========================================================= */

const menuToggle = $("#menuToggle");
const sidebar = $(".sidebar");

menuToggle?.addEventListener("click", () => {
  const isOpen = sidebar?.classList.toggle("mobile-open");
  menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

/* =========================================================
   GLOBAL KEYBOARD SHORTCUTS
   ========================================================= */

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (modal?.classList.contains("active")) closeToolModal();
    if (featureModal?.classList.contains("active")) closeFeature();
  }

  const target = event.target;
  const typing =
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement;

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    navigateTo("tools");
    searchInput?.focus();
  }

  if (event.key === "/" && !typing) {
    event.preventDefault();
    navigateTo("tools");
    searchInput?.focus();
  }
});

/* =========================================================
   FOOTER YEAR
   ========================================================= */

const currentYear = $("#currentYear");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/* =========================================================
   QUICK TOOL BUTTONS
   ========================================================= */

document.addEventListener("click", event => {
  const button = event.target.closest("[data-tool]");
  if (!button) return;

  openTool(button.dataset.tool);
});

/* =========================================================
   INITIALIZATION
   ========================================================= */

renderTools();
renderFavorites();

console.log("ToolForge erfolgreich gestartet.");
console.log(`${tools.length} Tools geladen.`);
