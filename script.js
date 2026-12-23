/* =====================================================
   TOOLFORGE 2.0 — COMPLETE FUNCTIONAL TOOL ENGINE
   ===================================================== */

"use strict";

/* -----------------------------------------------------
   ELEMENTS
----------------------------------------------------- */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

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
const closeModalButton = $("#closeModal");

const toastContainer = $("#toastContainer");

let activeFilter = "all";
let searchTerm = "";
let activeTool = null;
let favorites = loadFavorites();

/* -----------------------------------------------------
   TOOL DATABASE
----------------------------------------------------- */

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
    description: "Berechne einfache mathematische Aufgaben.",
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
    description: "Löse proportionale Aufgaben in Sekunden.",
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
    description: "Erzeuge eine zufällige Zahl in deinem Bereich.",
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
    description: "Lass den Zufall aus deinen Optionen wählen.",
    category: "generator",
    icon: "🎯",
    popular: 75,
    type: "lottery"
  },
  {
    id: "color-generator",
    name: "Farb-Generator",
    description: "Erzeuge schöne zufällige Farben.",
    category: "design",
    icon: "🎨",
    popular: 90,
    type: "colorGenerator"
  },
  {
    id: "gradient-generator",
    name: "Gradient-Generator",
    description: "Erstelle Farbverläufe für deine Designs.",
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
    description: "Starte einen eigenen Minuten-Countdown.",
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

/* -----------------------------------------------------
   FAVORITES
----------------------------------------------------- */

function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem("toolforge-favorites")) || [];
  } catch {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem("toolforge-favorites", JSON.stringify(favorites));
  } catch {
    showToast("Favoriten konnten nicht gespeichert werden.");
  }
}

function isFavorite(id) {
  return favorites.includes(id);
}

function toggleFavorite(id) {
  if (isFavorite(id)) {
    favorites = favorites.filter(item => item !== id);
    showToast("Aus Favoriten entfernt.");
  } else {
    favorites.push(id);
    showToast("Zu Favoriten hinzugefügt!");
  }

  saveFavorites();
  renderTools();
}

/* -----------------------------------------------------
   TOAST NOTIFICATIONS
----------------------------------------------------- */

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

/* -----------------------------------------------------
   TOOL RENDERING
----------------------------------------------------- */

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
      const content = `${tool.name} ${tool.description} ${tool.category}`.toLowerCase();
      return content.includes(searchTerm);
    });
  }

  const sortMode = sortSelect?.value || "popular";

  if (sortMode === "popular") {
    filtered.sort((a,b) => b.popular - a.popular);
  } else if (sortMode === "az") {
    filtered.sort((a,b) => a.name.localeCompare(b.name, "de"));
  } else if (sortMode === "za") {
    filtered.sort((a,b) => b.name.localeCompare(a.name, "de"));
  } else if (sortMode === "newest") {
    filtered.reverse();
  }

  toolsGrid.innerHTML = "";

  filtered.forEach((tool,index) => {
    const card = document.createElement("article");
    card.className = "tool-card";
    card.style.animationDelay = `${Math.min(index * 35,350)}ms`;

    const top = document.createElement("div");
    top.className = "tool-card-top";

    const icon = document.createElement("div");
    icon.className = "tool-icon";
    icon.textContent = tool.icon;

    const favorite = document.createElement("button");
    favorite.className = `favorite-button${isFavorite(tool.id) ? " active" : ""}`;
    favorite.type = "button";
    favorite.textContent = isFavorite(tool.id) ? "♥" : "♡";
    favorite.setAttribute("aria-label", "Favorit umschalten");
    favorite.title = "Favorit";

    favorite.addEventListener("click", event => {
      event.stopPropagation();
      toggleFavorite(tool.id);
    });

    top.append(icon,favorite);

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

    bottom.append(category,openButton);
    card.append(top,title,description,bottom);

    card.addEventListener("click", event => {
      if (!event.target.closest("button")) {
        openTool(tool.id);
      }
    });

    toolsGrid.appendChild(card);
  });

  if (visibleCount) {
    visibleCount.textContent = `${filtered.length} ${filtered.length === 1 ? "Tool" : "Tools"} gefunden`;
  }

  if (noResults) {
    noResults.hidden = filtered.length !== 0;
  }

  const heroCount = $("#heroToolCount");
  if (heroCount) {
    heroCount.textContent = `${tools.length}+`;
  }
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

/* -----------------------------------------------------
   FILTERS AND SEARCH
----------------------------------------------------- */

if (filtersContainer) {
  filtersContainer.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;

    activeFilter = button.dataset.filter;

    $$(".filter-button").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    renderTools();
  });
}

if (searchInput) {
  searchInput.addEventListener("input", () => {
    searchTerm = searchInput.value.trim().toLowerCase();
    renderTools();
  });
}

if (sortSelect) {
  sortSelect.addEventListener("change", renderTools);
}

$("#resetSearch")?.addEventListener("click", () => {
  if (searchInput) searchInput.value = "";
  searchTerm = "";
  activeFilter = "all";

  $$(".filter-button").forEach(button => {
    button.classList.toggle("active", button.dataset.filter === "all");
  });

  renderTools();
});

$$(".category-card").forEach(card => {
  card.addEventListener("click", () => {
    const category = card.dataset.category;

    activeFilter = category;
    searchTerm = "";

    if (searchInput) searchInput.value = "";

    $$(".filter-button").forEach(button => {
      button.classList.toggle("active", button.dataset.filter === category);
    });

    renderTools();
    $("#tools")?.scrollIntoView({ behavior: "smooth" });
  });
});

/* -----------------------------------------------------
   MODAL
----------------------------------------------------- */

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

  closeModalButton?.focus();
}

function closeModal() {
  if (!modal) return;

  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  activeTool = null;
}

closeModalButton?.addEventListener("click", closeModal);

modal?.addEventListener("click", event => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && modal?.classList.contains("active")) {
    closeModal();
  }
});

/* -----------------------------------------------------
   FORM HELPERS
----------------------------------------------------- */

function addField(label,placeholder = "",type = "text",value = "") {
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

function addTextarea(label,placeholder = "",value = "") {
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

function addSelect(label,options) {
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

function addButton(label,callback,primary = true) {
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
  result.setAttribute("aria-live","polite");
  modalContent.appendChild(result);
  return result;
}

function showResult(element,content) {
  element.textContent = content;
}

function addCopyButton(text) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Ergebnis kopieren";

  button.addEventListener("click", () => copyText(text));

  modalContent.appendChild(button);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(String(text));
    showToast("Erfolgreich kopiert!");
  } catch {
    const area = document.createElement("textarea");
    area.value = String(text);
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

function getNumber(input,label) {
  const value = Number(input.value.replace(",", "."));

  if (input.value.trim() === "" || !Number.isFinite(value)) {
    showToast(`Bitte gib eine gültige Zahl für ${label} ein.`);
    input.focus();
    return null;
  }

  return value;
}

function formatNumber(number) {
  return new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: 8
  }).format(number);
}

function showBigResult(result,value) {
  result.innerHTML = "";

  const display = document.createElement("div");
  display.className = "big-result";
  display.textContent = value;

  result.appendChild(display);
}

/* -----------------------------------------------------
   TOOL INTERFACES
----------------------------------------------------- */

function renderToolInterface(tool) {
  const type = tool.type;

  switch (type) {

    /* TEXT: WORD COUNTER */
    case "wordCounter": {
      const text = addTextarea("Dein Text","Schreibe oder füge deinen Text hier ein...");
      const result = addResult();

      function update() {
        const value = text.value;
        const words = value.trim() ? value.trim().split(/\s+/).length : 0;
        const chars = value.length;
        const noSpaces = value.replace(/\s/g,"").length;
        const sentences = value.split(/[.!?]+/).filter(part => part.trim()).length;
        const paragraphs = value.split(/\n+/).filter(part => part.trim()).length;

        result.innerHTML = `
          <div class="stats-grid">
            <div>${words}<small>Wörter</small></div>
            <div>${chars}<small>Zeichen</small></div>
            <div>${noSpaces}<small>Ohne Leerzeichen</small></div>
            <div>${sentences}<small>Sätze</small></div>
            <div>${paragraphs}<small>Absätze</small></div>
            <div>${value ? Math.ceil(words / 200) : 0}<small>Min. Lesezeit</small></div>
          </div>
        `;
      }

      text.addEventListener("input",update);
      update();
      break;
    }

    /* TEXT: CASE CONVERTER */
    case "caseConverter": {
      const text = addTextarea("Dein Text","Gib deinen Text ein...");
      const mode = addSelect("Schreibweise",[
        {value:"upper",label:"GROSSBUCHSTABEN"},
        {value:"lower",label:"kleinbuchstaben"},
        {value:"title",label:"Jedes Wort Groß"},
        {value:"sentence",label:"Satzanfang groß"}
      ]);
      const result = addResult();

      addButton("Text umwandeln",() => {
        let value = text.value;

        if (mode.value === "upper") value = value.toUpperCase();
        if (mode.value === "lower") value = value.toLowerCase();
        if (mode.value === "title") {
          value = value.toLowerCase().replace(/(^|\s)\S/g,char => char.toUpperCase());
        }
        if (mode.value === "sentence") {
          value = value.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g,char => char.toUpperCase());
        }

        showResult(result,value);
        addCopyButton(value);
      });
      break;
    }

    /* TEXT: REVERSE */
    case "textReverser": {
      const text = addTextarea("Dein Text","Schreibe etwas...");
      const mode = addSelect("Umdrehen",[
        {value:"all",label:"Gesamten Text umdrehen"},
        {value:"words",label:"Wortreihenfolge umdrehen"}
      ]);
      const result = addResult();

      addButton("Text umdrehen",() => {
        const value = mode.value === "all"
          ? [...text.value].reverse().join("")
          : text.value.split(/\s+/).reverse().join(" ");

        showResult(result,value);
        addCopyButton(value);
      });
      break;
    }

    /* TEXT: REMOVE SPACES */
    case "removeSpaces": {
      const text = addTextarea("Dein Text","Text hier einfügen...");
      const result = addResult();

      addButton("Leerzeichen bereinigen",() => {
        const value = text.value
          .replace(/[ \t]+/g," ")
          .replace(/\n{3,}/g,"\n\n")
          .trim();

        showResult(result,value);
        addCopyButton(value);
      });
      break;
    }

    /* TEXT: REPLACE */
    case "textReplace": {
      const text = addTextarea("Ausgangstext","Dein Text...");
      const search = addField("Gesuchtes Wort","Wort suchen");
      const replacement = addField("Ersetzen durch","Neuer Text");
      const result = addResult();

      addButton("Text ersetzen",() => {
        if (!search.value) {
          showToast("Bitte gib einen Suchbegriff ein.");
          return;
        }

        const escaped = search.value.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
        const value = text.value.replace(new RegExp(escaped,"gi"),replacement.value);

        showResult(result,value);
        addCopyButton(value);
      });
      break;
    }

    /* TEXT: SORT */
    case "textSorter": {
      const text = addTextarea("Zeilen","Schreibe jeden Eintrag in eine neue Zeile...");
      const result = addResult();

      const mode = addSelect("Sortierung",[
        {value:"az",label:"A bis Z"},
        {value:"za",label:"Z bis A"},
        {value:"length",label:"Nach Länge"}
      ]);

      addButton("Sortieren",() => {
        let lines = text.value.split(/\n/);

        if (mode.value === "az") lines.sort((a,b) => a.localeCompare(b,"de"));
        if (mode.value === "za") lines.sort((a,b) => b.localeCompare(a,"de"));
        if (mode.value === "length") lines.sort((a,b) => a.length - b.length);

        const value = lines.join("\n");
        showResult(result,value);
        addCopyButton(value);
      });
      break;
    }

    /* TEXT: CHARACTER LIMIT */
    case "characterLimit": {
      const text = addTextarea("Dein Text","Text eingeben...");
      const limit = addField("Maximale Zeichen","z. B. 280","number","280");
      const result = addResult();

      function update() {
        const max = Math.max(0,Number(limit.value) || 0);
        const remaining = max - text.value.length;

        result.textContent = `${text.value.length} / ${max} Zeichen. ${
          remaining >= 0
            ? `${remaining} Zeichen übrig.`
            : `${Math.abs(remaining)} Zeichen zu viel!`
        }`;
      }

      text.addEventListener("input",update);
      limit.addEventListener("input",update);
      update();
      break;
    }

    /* CALCULATOR */
    case "calculator": {
      const first = addField("Erste Zahl","Zahl eingeben","number");
      const operator = addSelect("Rechenart",[
        {value:"+",label:"Addition (+)"},
        {value:"-",label:"Subtraktion (−)"},
        {value:"*",label:"Multiplikation (×)"},
        {value:"/",label:"Division (÷)"}
      ]);
      const second = addField("Zweite Zahl","Zahl eingeben","number");
      const result = addResult();

      addButton("Berechnen",() => {
        const a = getNumber(first,"erste Zahl");
        if (a === null) return;

        const b = getNumber(second,"zweite Zahl");
        if (b === null) return;

        if (operator.value === "/" && b === 0) {
          showToast("Division durch null ist nicht möglich.");
          return;
        }

        const operations = {
          "+":a+b,
          "-":a-b,
          "*":a*b,
          "/":a/b
        };

        const value = formatNumber(operations[operator.value]);
        showBigResult(result,value);
        addCopyButton(value);
      });
      break;
    }

    /* PERCENTAGE */
    case "percentage": {
      const percent = addField("Prozentsatz","z. B. 20","number");
      const base = addField("Grundwert","z. B. 150","number");
      const result = addResult();

      addButton("Prozent berechnen",() => {
        const p = getNumber(percent,"Prozentsatz");
        if (p === null) return;

        const b = getNumber(base,"Grundwert");
        if (b === null) return;

        const value = p / 100 * b;
        const output = `${formatNumber(p)} % von ${formatNumber(b)} = ${formatNumber(value)}`;

        showBigResult(result,formatNumber(value));
        result.append(document.createTextNode(output));
        addCopyButton(formatNumber(value));
      });
      break;
    }

    /* RULE OF THREE */
    case "ruleOfThree": {
      const a = addField("Wert A","z. B. 4","number");
      const b = addField("Wert B","z. B. 10","number");
      const c = addField("Wert C","z. B. 8","number");
      const result = addResult();

      addButton("Dreisatz lösen",() => {
        const av = getNumber(a,"Wert A");
        if (av === null) return;
        const bv = getNumber(b,"Wert B");
        if (bv === null) return;
        const cv = getNumber(c,"Wert C");
        if (cv === null) return;

        if (av === 0) {
          showToast("Wert A darf nicht null sein.");
          return;
        }

        const value = bv * cv / av;
        showBigResult(result,formatNumber(value));
        result.append(document.createTextNode("Ergebnis des Dreisatzes"));
        addCopyButton(formatNumber(value));
      });
      break;
    }

    /* AVERAGE */
    case "average": {
      const numbers = addTextarea("Deine Zahlen","Zahlen mit Komma oder Leerzeichen trennen...");
      const result = addResult();

      addButton("Durchschnitt berechnen",() => {
        const values = numbers.value
          .split(/[\s,;]+/)
          .filter(Boolean)
          .map(value => Number(value.replace(",",".")));

        if (!values.length || values.some(value => !Number.isFinite(value))) {
          showToast("Bitte gib gültige Zahlen ein.");
          return;
        }

        const average = values.reduce((sum,value) => sum + value,0) / values.length;
        showBigResult(result,formatNumber(average));
        result.append(document.createTextNode(`Durchschnitt aus ${values.length} Zahlen`));
        addCopyButton(formatNumber(average));
      });
      break;
    }

    /* DISCOUNT */
    case "discount": {
      const price = addField("Originalpreis in €","z. B. 100","number");
      const discount = addField("Rabatt in %","z. B. 25","number");
      const result = addResult();

      addButton("Rabatt berechnen",() => {
        const p = getNumber(price,"Originalpreis");
        if (p === null) return;
        const d = getNumber(discount,"Rabatt");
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
          </div>
        `;

        addCopyButton(`${formatNumber(finalPrice)} €`);
      });
      break;
    }

    /* RANDOM NUMBER */
    case "randomNumber": {
      const min = addField("Kleinste Zahl","z. B. 1","number","1");
      const max = addField("Größte Zahl","z. B. 100","number","100");
      const result = addResult();

      addButton("Zufallszahl erzeugen",() => {
        const a = getNumber(min,"Mindestwert");
        if (a === null) return;
        const b = getNumber(max,"Maximalwert");
        if (b === null) return;

        if (!Number.isInteger(a) || !Number.isInteger(b) || a > b) {
          showToast("Bitte gültige ganze Zahlen eingeben.");
          return;
        }

        const value = cryptoRandomInt(a,b);
        showBigResult(result,String(value));
        addCopyButton(value);
      });
      break;
    }

    /* PASSWORD GENERATOR */
    case "password": {
      const length = addField("Passwortlänge","z. B. 16","number","16");
      const upper = addCheckbox("Großbuchstaben verwenden",true);
      const lower = addCheckbox("Kleinbuchstaben verwenden",true);
      const digits = addCheckbox("Zahlen verwenden",true);
      const symbols = addCheckbox("Sonderzeichen verwenden",true);
      const result = addResult();

      addButton("Passwort generieren",() => {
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

        const password = randomString(chars,size);
        showBigResult(result,password);
        addCopyButton(password);
      });
      break;
    }

    /* USERNAME */
    case "username": {
      const wordOne = [
        "Shadow","Pixel","Turbo","Neon","Cosmic","Silent","Ultra",
        "Lucky","Frozen","Golden","Cyber","Mystic","Rapid","Nova"
      ];
      const wordTwo = [
        "Wolf","Dragon","Ninja","Tiger","Phoenix","Storm","Fox",
        "Legend","Knight","Rider","Star","Ghost","Hunter","Spark"
      ];

      const result = addResult();

      addButton("Namen generieren",() => {
        const name = `${randomItem(wordOne)}${randomItem(wordTwo)}${cryptoRandomInt(10,9999)}`;
        showBigResult(result,name);
        addCopyButton(name);
      });
      break;
    }

    /* DICE */
    case "dice": {
      const count = addField("Anzahl der Würfel","1 bis 10","number","1");
      const sides = addSelect("Würfeltyp",[
        {value:"4",label:"W4"},
        {value:"6",label:"W6"},
        {value:"8",label:"W8"},
        {value:"10",label:"W10"},
        {value:"12",label:"W12"},
        {value:"20",label:"W20"}
      ]);
      const result = addResult();

      addButton("Würfeln",() => {
        const amount = Number(count.value);

        if (!Number.isInteger(amount) || amount < 1 || amount > 10) {
          showToast("Bitte 1 bis 10 Würfel auswählen.");
          return;
        }

        const values = Array.from(
          {length:amount},
          () => cryptoRandomInt(1,Number(sides.value))
        );

        const total = values.reduce((sum,value) => sum + value,0);
        showBigResult(result,values.join(" + "));
        result.append(document.createTextNode(`Gesamt: ${total}`));
        addCopyButton(values.join(", "));
      });
      break;
    }

    /* LOTTERY */
    case "lottery": {
      const options = addTextarea("Deine Auswahl","Jede Möglichkeit in eine eigene Zeile...");
      const result = addResult();

      addButton("Zufällig auswählen",() => {
        const values = options.value.split("\n").map(v => v.trim()).filter(Boolean);

        if (values.length < 2) {
          showToast("Bitte mindestens zwei Möglichkeiten eingeben.");
          return;
        }

        const chosen = randomItem(values);
        showBigResult(result,chosen);
        addCopyButton(chosen);
      });
      break;
    }

    /* COLOR GENERATOR */
    case "colorGenerator": {
      const result = addResult();

      addButton("Neue Farbe erzeugen",() => {
        const color = randomHex();
        result.innerHTML = "";

        const preview = document.createElement("div");
        preview.style.cssText = `
          height:130px;
          border-radius:14px;
          background:${color};
          margin-bottom:12px;
          border:1px solid rgba(255,255,255,.2);
        `;

        const code = document.createElement("strong");
        code.className = "big-result";
        code.textContent = color;

        result.append(preview,code);
        addCopyButton(color);
      });
      break;
    }

    /* GRADIENT GENERATOR */
    case "gradientGenerator": {
      const result = addResult();

      addButton("Verlauf generieren",() => {
        const first = randomHex();
        const second = randomHex();
        const angle = cryptoRandomInt(0,359);
        const gradient = `linear-gradient(${angle}deg, ${first}, ${second})`;

        result.innerHTML = "";

        const preview = document.createElement("div");
        preview.style.cssText = `
          height:150px;
          border-radius:14px;
          background:${gradient};
          margin-bottom:12px;
        `;

        const code = document.createElement("p");
        code.textContent = gradient;

        result.append(preview,code);
        addCopyButton(`background: ${gradient};`);
      });
      break;
    }

    /* HEX CONVERTER */
    case "hexConverter": {
      const hex = addField("HEX-Farbcode","#a78bfa","text","#a78bfa");
      const result = addResult();

      addButton("In RGB umwandeln",() => {
        const value = hex.value.trim().replace("#","");
        if (!/^[0-9a-fA-F]{6}$/.test(value)) {
          showToast("Bitte einen gültigen 6-stelligen HEX-Code eingeben.");
          return;
        }

        const r = parseInt(value.slice(0,2),16);
        const g = parseInt(value.slice(2,4),16);
        const b = parseInt(value.slice(4,6),16);
        const rgb = `rgb(${r}, ${g}, ${b})`;

        result.innerHTML = "";

        const preview = document.createElement("div");
        preview.style.cssText = `
          height:100px;
          border-radius:12px;
          background:#${value};
          margin-bottom:12px;
        `;

        const output = document.createElement("p");
        output.textContent = `HEX: #${value.toUpperCase()} | RGB: ${rgb}`;

        result.append(preview,output);
        addCopyButton(rgb);
      });
      break;
    }

    /* JSON FORMATTER */
    case "jsonFormatter": {
      const text = addTextarea("JSON-Daten",'{"name":"ToolForge","aktiv":true}');
      const result = addResult();

      addButton("JSON formatieren",() => {
        try {
          const parsed = JSON.parse(text.value);
          const formatted = JSON.stringify(parsed,null,2);
          showResult(result,formatted);
          addCopyButton(formatted);
        } catch (error) {
          showResult(result,`Ungültiges JSON: ${error.message}`);
        }
      });
      break;
    }

    /* BASE64 */
    case "base64": {
      const text = addTextarea("Dein Text","Text eingeben...");
      const mode = addSelect("Aktion",[
        {value:"encode",label:"Text zu Base64"},
        {value:"decode",label:"Base64 zu Text"}
      ]);
      const result = addResult();

      addButton("Umwandeln",() => {
        try {
          let output;

          if (mode.value === "encode") {
            const bytes = new TextEncoder().encode(text.value);
            let binary = "";
            bytes.forEach(byte => binary += String.fromCharCode(byte));
            output = btoa(binary);
          } else {
            const binary = atob(text.value.trim());
            const bytes = Uint8Array.from(binary,char => char.charCodeAt(0));
            output = new TextDecoder("utf-8",{fatal:true}).decode(bytes);
          }

          showResult(result,output);
          addCopyButton(output);
        } catch {
          showResult(result,"Die Eingabe konnte nicht umgewandelt werden.");
        }
      });
      break;
    }

    /* URL ENCODER */
    case "urlEncoder": {
      const text = addTextarea("Dein Text oder deine URL","Text eingeben...");
      const mode = addSelect("Aktion",[
        {value:"encode",label:"URL kodieren"},
        {value:"decode",label:"URL dekodieren"}
      ]);
      const result = addResult();

      addButton("Umwandeln",() => {
        try {
          const output = mode.value === "encode"
            ? encodeURIComponent(text.value)
            : decodeURIComponent(text.value);

          showResult(result,output);
          addCopyButton(output);
        } catch {
          showResult(result,"Die Eingabe ist ungültig.");
        }
      });
      break;
    }

    /* HTML ESCAPE */
    case "htmlEscape": {
      const text = addTextarea("Dein HTML-Text","<h1>Hallo Welt</h1>");
      const result = addResult();

      addButton("HTML kodieren",() => {
        const output = text.value
          .replace(/&/g,"&amp;")
          .replace(/</g,"&lt;")
          .replace(/>/g,"&gt;")
          .replace(/"/g,"&quot;")
          .replace(/'/g,"&#39;");

        showResult(result,output);
        addCopyButton(output);
      });
      break;
    }

    /* UNIT CONVERTER */
    case "unitConverter": {
      const category = addSelect("Kategorie",[
        {value:"length",label:"Länge"},
        {value:"weight",label:"Gewicht"},
        {value:"temperature",label:"Temperatur"}
      ]);

      const amount = addField("Wert","Zahl eingeben","number","1");
      const from = addSelect("Von",[]);
      const to = addSelect("Nach",[]);
      const result = addResult();

      const unitSets = {
        length:[
          {value:"mm",label:"Millimeter"},
          {value:"cm",label:"Zentimeter"},
          {value:"m",label:"Meter"},
          {value:"km",label:"Kilometer"},
          {value:"inch",label:"Zoll"},
          {value:"ft",label:"Fuß"}
        ],
        weight:[
          {value:"mg",label:"Milligramm"},
          {value:"g",label:"Gramm"},
          {value:"kg",label:"Kilogramm"},
          {value:"t",label:"Tonne"},
          {value:"lb",label:"Pfund"}
        ],
        temperature:[
          {value:"C",label:"Celsius"},
          {value:"F",label:"Fahrenheit"},
          {value:"K",label:"Kelvin"}
        ]
      };

      function updateUnits() {
        const units = unitSets[category.value];

        [from,to].forEach(select => {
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

      category.addEventListener("change",updateUnits);
      updateUnits();

      addButton("Umrechnen",() => {
        const value = getNumber(amount,"Wert");
        if (value === null) return;

        let output;

        if (category.value === "length") {
          const factors = {
            mm:.001,cm:.01,m:1,km:1000,inch:.0254,ft:.3048
          };

          output = value * factors[from.value] / factors[to.value];
        }

        if (category.value === "weight") {
          const factors = {
            mg:.000001,g:.001,kg:1,t:1000,lb:.45359237
          };

          output = value * factors[from.value] / factors[to.value];
        }

        if (category.value === "temperature") {
          let celsius = value;

          if (from.value === "F") celsius = (value - 32) * 5/9;
          if (from.value === "K") celsius = value - 273.15;

          if (to.value === "C") output = celsius;
          if (to.value === "F") output = celsius * 9/5 + 32;
          if (to.value === "K") output = celsius + 273.15;
        }

        const formatted = formatNumber(output);
        showBigResult(result,formatted);
        addCopyButton(formatted);
      });
      break;
    }

    /* STOPWATCH */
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

        return `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}.${tenths}`;
      }

      addButton("Start / Weiter",() => {
        if (timer) return;

        startedAt = Date.now() - elapsed;

        timer = setInterval(() => {
          elapsed = Date.now() - startedAt;
          display.textContent = formatTime(elapsed);
        },50);
      });

      addButton("Stop",() => {
        if (!timer) return;

        clearInterval(timer);
        timer = null;
        elapsed = Date.now() - startedAt;
      },false);

      addButton("Zurücksetzen",() => {
        if (timer) clearInterval(timer);
        timer = null;
        elapsed = 0;
        display.textContent = "00:00.0";
      },false);

      modal.addEventListener("toolforge-close",() => {
        if (timer) clearInterval(timer);
      },{once:true});

      break;
    }

    /* COUNTDOWN */
    case "countdown": {
      const minutes = addField("Minuten","z. B. 5","number","1");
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
        display.textContent = `${String(min).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
      }

      addButton("Countdown starten",() => {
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
        },1000);
      });

      addButton("Pausieren",() => {
        if (interval) clearInterval(interval);
        interval = null;
      },false);

      addButton("Zurücksetzen",() => {
        if (interval) clearInterval(interval);
        interval = null;
        remaining = 0;
        display.textContent = "00:00";
      },false);

      modal.addEventListener("toolforge-close",() => {
        if (interval) clearInterval(interval);
      },{once:true});

      break;
    }

    /* DATE CALCULATOR */
    case "dateCalculator": {
      const start = addField("Startdatum","","date");
      const end = addField("Enddatum","","date");
      const result = addResult();

      const today = new Date();
      const isoToday = today.toISOString().slice(0,10);

      start.value = isoToday;
      end.value = isoToday;

      addButton("Tage berechnen",() => {
        if (!start.value || !end.value) {
          showToast("Bitte beide Daten auswählen.");
          return;
        }

        const first = new Date(`${start.value}T12:00:00`);
        const second = new Date(`${end.value}T12:00:00`);

        const days = Math.round(Math.abs(second - first) / 86400000);

        showBigResult(result,`${days} Tage`);
        addCopyButton(`${days} Tage`);
      });
      break;
    }

    /* BMI */
    case "bmi": {
      const weight = addField("Gewicht in kg","z. B. 70","number");
      const height = addField("Größe in cm","z. B. 175","number");
      const result = addResult();

      addButton("BMI berechnen",() => {
        const w = getNumber(weight,"Gewicht");
        if (w === null) return;
        const h = getNumber(height,"Größe");
        if (h === null) return;

        if (w <= 0 || h <= 0) {
          showToast("Bitte positive Werte eingeben.");
          return;
        }

        const bmi = w / ((h/100) ** 2);
        let category = "Bitte beachte: Der BMI ist nur ein grober Richtwert.";

        if (bmi < 18.5) category = "Unter 18,5";
        else if (bmi < 25) category = "18,5 bis 24,9";
        else if (bmi < 30) category = "25 bis 29,9";
        else category = "30 oder höher";

        showBigResult(result,formatNumber(bmi));
        result.append(document.createTextNode(category));
        const note = document.createElement("p");
        note.textContent = "Der BMI ist bei Kindern und Jugendlichen nicht wie bei Erwachsenen zu interpretieren. Dieser Rechner ist daher nur eine allgemeine Rechenhilfe.";
        result.appendChild(note);
      });
      break;
    }

    default:
      modalContent.textContent = "Dieses Tool ist noch nicht verfügbar.";
  }
}

/* -----------------------------------------------------
   CHECKBOX HELPER
----------------------------------------------------- */

function addCheckbox(label,checked) {
  const wrapper = document.createElement("label");
  wrapper.className = "tool-label";
  wrapper.style.display = "flex";
  wrapper.style.alignItems = "center";
  wrapper.style.gap = "10px";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;

  wrapper.append(input,document.createTextNode(label));
  modalContent.appendChild(wrapper);

  return input;
}

/* -----------------------------------------------------
   RANDOM HELPERS
----------------------------------------------------- */

function randomItem(array) {
  return array[cryptoRandomInt(0,array.length - 1)];
}

function cryptoRandomInt(min,max) {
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

function randomString(characters,length) {
  let output = "";

  for (let i = 0; i < length; i++) {
    output += characters[cryptoRandomInt(0,characters.length - 1)];
  }

  return output;
}

function randomHex() {
  return "#" + randomString("0123456789ABCDEF",6);
}

/* -----------------------------------------------------
   THEME SWITCH
----------------------------------------------------- */

const themeToggle = $("#themeToggle");

function setTheme(theme) {
  document.body.classList.toggle("light",theme === "light");

  if (themeToggle) {
    themeToggle.textContent = theme === "light" ? "☾" : "☼";
    themeToggle.title = theme === "light" ? "Dunkles Design" : "Helles Design";
  }

  try {
    localStorage.setItem("toolforge-theme",theme);
  } catch {}
}

let savedTheme = "dark";

try {
  savedTheme = localStorage.getItem("toolforge-theme") || "dark";
} catch {}

setTheme(savedTheme);

themeToggle?.addEventListener("click",() => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  setTheme(next);
});

/* -----------------------------------------------------
   MOBILE MENU
----------------------------------------------------- */

const menuToggle = $("#menuToggle");
const header = $(".header");

menuToggle?.addEventListener("click",() => {
  const isOpen = header.classList.toggle("menu-open");
  menuToggle.setAttribute("aria-expanded",String(isOpen));
});

$$(".main-nav a").forEach(link => {
  link.addEventListener("click",() => {
    header?.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded","false");
  });
});

/* -----------------------------------------------------
   BACK TO TOP
----------------------------------------------------- */

const backToTop = $("#backToTop");

window.addEventListener("scroll",() => {
  if (!backToTop) return;
  backToTop.classList.toggle("show",window.scrollY > 500);
},{passive:true});

backToTop?.addEventListener("click",() => {
  window.scrollTo({top:0,behavior:"smooth"});
});

/* -----------------------------------------------------
   KEYBOARD SHORTCUTS
----------------------------------------------------- */

document.addEventListener("keydown",event => {
  const target = event.target;
  const typing = target instanceof HTMLInputElement ||
                 target instanceof HTMLTextAreaElement ||
                 target instanceof HTMLSelectElement;

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput?.focus();
    $("#tools")?.scrollIntoView({behavior:"smooth"});
  }

  if (event.key === "/" && !typing) {
    event.preventDefault();
    searchInput?.focus();
    $("#tools")?.scrollIntoView({behavior:"smooth"});
  }
});

/* -----------------------------------------------------
   FOOTER YEAR
----------------------------------------------------- */

const currentYear = $("#currentYear");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/* -----------------------------------------------------
   MODAL TIMER CLEANUP
----------------------------------------------------- */

const originalCloseModal = closeModal;

function closeModalAndCleanup() {
  modal?.dispatchEvent(new Event("toolforge-close"));
  originalCloseModal();
}

/* Replace modal close actions with cleanup-aware version. */
closeModalButton?.removeEventListener("click",closeModal);
closeModalButton?.addEventListener("click",closeModalAndCleanup);

modal?.addEventListener("click",event => {
  if (event.target === modal) closeModalAndCleanup();
});

/* -----------------------------------------------------
   START
----------------------------------------------------- */

renderTools();

console.log("✦ ToolForge 2.0 erfolgreich gestartet.");
console.log(`${tools.length} Tools geladen.`);
