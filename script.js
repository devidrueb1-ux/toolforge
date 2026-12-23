
'use strict';

/* =========================================
   LERNWERK – HAUPTDATEI
   ========================================= */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const STORAGE = {
  tasks: 'lernwerk_tasks',
  favorites: 'lernwerk_favorites',
  projects: 'lernwerk_projects',
  flashcards: 'lernwerk_flashcards',
  theme: 'lernwerk_theme'
};

function loadData(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    showToast('Speichern im Browser nicht möglich.');
  }
}

let tasks = loadData(STORAGE.tasks, []);
let favorites = loadData(STORAGE.favorites, []);
let projects = loadData(STORAGE.projects, []);
let flashcards = loadData(STORAGE.flashcards, []);

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

function showToast(message) {
  const container = $('#toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

/* =========================================
   DATUM UND DESIGN
   ========================================= */

function initializeDate() {
  const now = new Date();
  const date = $('#todayDate');
  const year = $('#currentYear');

  if (date) {
    date.textContent = new Intl.DateTimeFormat('de-DE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(now);
  }

  if (year) year.textContent = now.getFullYear();
}

function initializeTheme() {
  const savedTheme = localStorage.getItem(STORAGE.theme);

  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }

  $('#themeToggle')?.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');

    const theme = document.body.classList.contains('light-theme')
      ? 'light'
      : 'dark';

    localStorage.setItem(STORAGE.theme, theme);
    showToast(theme === 'light' ? 'Helles Design aktiviert.' : 'Dunkles Design aktiviert.');
  });
}

/* =========================================
   NAVIGATION
   ========================================= */

const pageNames = {
  dashboard: 'Dashboard',
  ai: 'KI-Assistent',
  learning: 'Lernstudio',
  teacher: 'Lehrer-Studio',
  creator: 'Creator Studio',
  tools: 'Alle Tools',
  projects: 'Meine Projekte',
  favorites: 'Favoriten'
};

function navigateTo(pageName) {
  if (!pageNames[pageName]) return;

  $$('[data-page-content]').forEach(page => {
    page.classList.toggle('active', page.dataset.pageContent === pageName);
  });

  $$('[data-page-link]').forEach(button => {
    button.classList.toggle('active', button.dataset.pageLink === pageName);
  });

  const breadcrumb = $('#breadcrumbCurrent');
  if (breadcrumb) breadcrumb.textContent = pageNames[pageName];

  $('#sidebar')?.classList.remove('open');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (pageName === 'favorites') renderFavorites();
  if (pageName === 'projects') renderProjects();
  if (pageName === 'tools') renderTools();
}

document.addEventListener('click', event => {
  const link = event.target.closest('[data-page-link]');
  if (link) {
    navigateTo(link.dataset.pageLink);
  }
});

$('#menuToggle')?.addEventListener('click', () => {
  $('#sidebar')?.classList.toggle('open');
});

/* =========================================
   LERNZIELE AUF DEM DASHBOARD
   ========================================= */

function renderTasks() {
  const container = $('#dashboardTaskList');
  if (!container) return;

  if (!tasks.length) {
    container.innerHTML = '<p class="empty-note">Noch keine Lernziele. Erstelle dein erstes Ziel.</p>';
    return;
  }

  container.innerHTML = tasks.map(task => `
    <div class="task-item ${task.done ? 'done' : ''}" data-task-id="${escapeHTML(task.id)}">
      <input type="checkbox" class="task-check" ${task.done ? 'checked' : ''} aria-label="Aufgabe erledigt">
      <span>${escapeHTML(task.text)}</span>
      <button class="task-delete" aria-label="Aufgabe löschen">×</button>
    </div>
  `).join('');
}

function addTask() {
  const input = $('#dashboardTaskInput');
  const text = input?.value.trim();

  if (!text) {
    showToast('Bitte gib zuerst ein Lernziel ein.');
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text,
    done: false
  });

  saveData(STORAGE.tasks, tasks);
  input.value = '';
  renderTasks();
  showToast('Lernziel hinzugefügt.');
}

$('#addDashboardTask')?.addEventListener('click', addTask);

$('#dashboardTaskInput')?.addEventListener('keydown', event => {
  if (event.key === 'Enter') addTask();
});

$('#dashboardTaskList')?.addEventListener('change', event => {
  if (!event.target.matches('.task-check')) return;

  const item = event.target.closest('[data-task-id]');
  const task = tasks.find(entry => entry.id === item.dataset.taskId);

  if (task) {
    task.done = event.target.checked;
    saveData(STORAGE.tasks, tasks);
    renderTasks();
  }
});

$('#dashboardTaskList')?.addEventListener('click', event => {
  const button = event.target.closest('.task-delete');
  if (!button) return;

  const item = button.closest('[data-task-id]');
  tasks = tasks.filter(task => task.id !== item.dataset.taskId);

  saveData(STORAGE.tasks, tasks);
  renderTasks();
  showToast('Lernziel gelöscht.');
});

/* =========================================
   TOOL-SAMMLUNG
   ========================================= */

const toolData = [
  { id: 'flashcards', name: 'Lernkarten', description: 'Erstelle digitale Karteikarten.', icon: '▤', category: 'learning', label: 'Lernen' },
  { id: 'quiz', name: 'Quiz-Studio', description: 'Teste dein Wissen mit eigenen Fragen.', icon: '✳', category: 'learning', label: 'Lernen' },
  { id: 'planner', name: 'Lernplaner', description: 'Plane deine Aufgaben und Lernzeiten.', icon: '▦', category: 'learning', label: 'Lernen' },
  { id: 'timer', name: 'Fokus-Timer', description: 'Arbeite mit konzentrierten Zeitblöcken.', icon: '◷', category: 'learning', label: 'Lernen' },
  { id: 'grade', name: 'Notenrechner', description: 'Berechne deinen Notendurchschnitt.', icon: '％', category: 'math', label: 'Mathe' },
  { id: 'calculator', name: 'Mathe-Rechner', description: 'Berechne mathematische Aufgaben.', icon: '∑', category: 'math', label: 'Mathe' },
  { id: 'percentage', name: 'Prozentrechner', description: 'Berechne Prozentwerte und Rabatte.', icon: '%', category: 'math', label: 'Mathe' },
  { id: 'average', name: 'Durchschnittsrechner', description: 'Berechne den Mittelwert von Zahlen.', icon: '∅', category: 'math', label: 'Mathe' },
  { id: 'worksheet', name: 'Arbeitsblatt-Generator', description: 'Erstelle Aufgabenblätter mit Lösungen.', icon: '▧', category: 'teacher', label: 'Lehrer' },
  { id: 'teacherquiz', name: 'Test-Generator', description: 'Erstelle einen kleinen Wissenstest.', icon: '✳', category: 'teacher', label: 'Lehrer' },
  { id: 'lesson', name: 'Stundenplaner', description: 'Plane Phasen und Lernziele.', icon: '▦', category: 'teacher', label: 'Lehrer' },
  { id: 'simplify', name: 'Text vereinfachen', description: 'Überarbeite Texte sprachlich.', icon: 'Aa', category: 'teacher', label: 'Lehrer' },
  { id: 'editor', name: 'Textwerkstatt', description: 'Schreibe und bearbeite Texte.', icon: '¶', category: 'creator', label: 'Creator' },
  { id: 'code', name: 'Code Studio', description: 'Bearbeite kleine Code-Beispiele.', icon: '</>', category: 'creator', label: 'Creator' },
  { id: 'ideas', name: 'Ideen-Sammlung', description: 'Speichere kreative Einfälle.', icon: '✧', category: 'creator', label: 'Creator' },
  { id: 'wordcount', name: 'Wortzähler', description: 'Zähle Wörter und Zeichen.', icon: 'Aa', category: 'creator', label: 'Creator' },
  { id: 'case', name: 'Groß-/Kleinschreibung', description: 'Ändere die Schreibweise eines Textes.', icon: 'Aa', category: 'creator', label: 'Creator' },
  { id: 'password', name: 'Passwort-Generator', description: 'Erzeuge ein zufälliges Passwort.', icon: '⚿', category: 'creator', label: 'Creator' },
  { id: 'random', name: 'Zufallszahl', description: 'Erzeuge eine zufällige Zahl.', icon: '⚄', category: 'math', label: 'Mathe' },
  { id: 'dice', name: 'Würfel', description: 'Würfle eine Zahl von 1 bis 6.', icon: '⚄', category: 'math', label: 'Mathe' },
  { id: 'date', name: 'Datumsrechner', description: 'Berechne den Abstand zwischen zwei Daten.', icon: '▣', category: 'math', label: 'Mathe' },
  { id: 'countdown', name: 'Countdown', description: 'Setze einen eigenen Countdown.', icon: '◷', category: 'learning', label: 'Lernen' }
];

let currentFilter = 'all';
let currentSearch = '';

function renderTools(target = '#toolsGrid', onlyFavorites = false) {
  const container = $(target);
  if (!container) return;

  let filtered = toolData.filter(tool => {
    const matchesSearch =
      tool.name.toLowerCase().includes(currentSearch) ||
      tool.description.toLowerCase().includes(currentSearch);

    const matchesCategory =
      currentFilter === 'all' || tool.category === currentFilter;

    const matchesFavorite =
      !onlyFavorites || favorites.includes(tool.id);

    return matchesSearch && matchesCategory && matchesFavorite;
  });

  const sort = $('#sortTools')?.value;
  if (sort === 'az') {
    filtered.sort((a, b) => a.name.localeCompare(b.name, 'de'));
  }

  container.innerHTML = filtered.map(tool => `
    <article class="tool-card" data-tool-card="${tool.id}">
      <button class="favorite-toggle ${favorites.includes(tool.id) ? 'is-favorite' : ''}"
        data-favorite="${tool.id}" aria-label="Favorit umschalten">
        ${favorites.includes(tool.id) ? '★' : '☆'}
      </button>
      <button class="tool-card-open" data-open-tool="${tool.id}"
        style="display:flex;flex-direction:column;align-items:flex-start;width:100%;height:100%;padding:0;border:0;background:transparent;text-align:left;color:inherit">
        <span class="tool-card-icon">${escapeHTML(tool.icon)}</span>
        <strong>${escapeHTML(tool.name)}</strong>
        <p>${escapeHTML(tool.description)}</p>
        <span class="tool-category">${escapeHTML(tool.label)}</span>
      </button>
    </article>
  `).join('');

  const count = $('#visibleToolCount');
  if (count && target === '#toolsGrid') {
    count.textContent = `${filtered.length} ${filtered.length === 1 ? 'Tool' : 'Tools'}`;
  }

  if (target === '#toolsGrid') {
    const empty = $('#noResults');
    if (empty) empty.hidden = filtered.length !== 0;
  }
}

function renderFavorites() {
  renderTools('#favoritesGrid', true);

  const empty = $('#favoritesEmpty');
  if (empty) empty.hidden = favorites.length > 0;
}

$('#toolSearch')?.addEventListener('input', event => {
  currentSearch = event.target.value.trim().toLowerCase();
  renderTools();
});

$('#sortTools')?.addEventListener('change', renderTools);

$('#toolFilters')?.addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;

  currentFilter = button.dataset.filter;

  $$('#toolFilters [data-filter]').forEach(chip => {
    chip.classList.toggle('active', chip === button);
  });

  renderTools();
});

$('#resetSearch')?.addEventListener('click', () => {
  currentSearch = '';
  currentFilter = 'all';

  if ($('#toolSearch')) $('#toolSearch').value = '';
  if ($('#sortTools')) $('#sortTools').value = 'default';

  $$('#toolFilters [data-filter]').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.filter === 'all');
  });

  renderTools();
});

document.addEventListener('click', event => {
  const favoriteButton = event.target.closest('[data-favorite]');

  if (favoriteButton) {
    const id = favoriteButton.dataset.favorite;

    if (favorites.includes(id)) {
      favorites = favorites.filter(item => item !== id);
      showToast('Aus Favoriten entfernt.');
    } else {
      favorites.push(id);
      showToast('Zu Favoriten hinzugefügt.');
    }

    saveData(STORAGE.favorites, favorites);
    renderTools();
    renderFavorites();
    return;
  }

  const openButton = event.target.closest('[data-open-tool]');
  if (openButton) openFeature(openButton.dataset.openTool);
});

/* =========================================
   MODAL-SYSTEM
   ========================================= */

function openModal(id) {
  const modal = $(id);
  if (!modal) return;

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  setTimeout(() => {
    $('input, textarea, select, button', modal)?.focus();
  }, 80);
}

function closeModals() {
  $$('.modal-backdrop').forEach(modal => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  });

  document.body.style.overflow = '';
}

document.addEventListener('click', event => {
  if (event.target.closest('[data-close-modal]')) {
    closeModals();
  }

  if (event.target.classList.contains('modal-backdrop')) {
    closeModals();
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeModals();
});

/* =========================================
   FEATURE-ÖFFNUNG
   ========================================= */

document.addEventListener('click', event => {
  const button = event.target.closest('[data-feature]');
  if (button) openFeature(button.dataset.feature);
});

function openFeature(id) {
  const tool = toolData.find(item => item.id === id);
  if (!tool) return;

  const title = $('#featureModalTitle');
  const body = $('#featureModalBody');

  if (!title || !body) return;

  title.textContent = tool.name;
  body.innerHTML = getFeatureHTML(id);

  openModal('#featureModal');
  initializeFeature(id);
}

/* =========================================
   HTML FÜR DIE EINZELNEN TOOLS
   ========================================= */

function field(label, id, placeholder = '', type = 'text') {
  return `
    <div class="form-field">
      <label for="${id}">${label}</label>
      <input id="${id}" type="${type}" placeholder="${escapeHTML(placeholder)}">
    </div>
  `;
}

function textareaField(label, id, placeholder = '') {
  return `
    <div class="form-field">
      <label for="${id}">${label}</label>
      <textarea id="${id}" placeholder="${escapeHTML(placeholder)}"></textarea>
    </div>
  `;
}

function actionButton(label, id = 'runFeature') {
  return `<div class="form-actions"><button class="primary-button" id="${id}" type="button">${label} →</button></div>`;
}

function getFeatureHTML(id) {
  switch (id) {
    case 'flashcards':
      return `
        <p class="muted-text">Erstelle eigene Frage-Antwort-Karten. Deine Karten bleiben in diesem Browser gespeichert.</p>
        ${field('Frage', 'cardQuestion', 'Was möchtest du wissen?')}
        ${textareaField('Antwort', 'cardAnswer', 'Schreibe die Antwort …')}
        ${actionButton('Karte speichern', 'saveCard')}
        <div id="flashcardArea"></div>
      `;

    case 'quiz':
    case 'teacherquiz':
      return `
        <p class="muted-text">Erstelle eine eigene Multiple-Choice-Frage und teste dein Wissen.</p>
        ${field('Frage', 'quizQuestion', 'Deine Frage …')}
        ${field('Antwort A', 'quizA', 'Erste Antwort')}
        ${field('Antwort B', 'quizB', 'Zweite Antwort')}
        ${field('Antwort C', 'quizC', 'Dritte Antwort')}
        <div class="form-field"><label for="quizCorrect">Richtige Antwort</label><select id="quizCorrect"><option value="A">Antwort A</option><option value="B">Antwort B</option><option value="C">Antwort C</option></select></div>
        ${actionButton('Quiz starten', 'startQuiz')}
        <div id="quizArea"></div>
      `;

    case 'planner':
      return `
        <p class="muted-text">Dein Lernplan wird als Lernziel in deinem Dashboard gespeichert.</p>
        ${field('Lernaufgabe', 'plannerTask', 'Zum Beispiel: Mathematik lernen')}
        ${field('Datum', 'plannerDate', '', 'date')}
        ${actionButton('Lernziel speichern', 'savePlanner')}
      `;

    case 'timer':
      return `
        <p class="muted-text">Wähle deine Lernzeit und starte deinen Fokus-Timer.</p>
        <div class="form-field"><label for="timerMinutes">Dauer in Minuten</label><input id="timerMinutes" type="number" min="1" max="180" value="25"></div>
        <div class="timer-display" id="timerDisplay" style="font-family:'Space Grotesk';font-size:58px;font-weight:700;text-align:center;padding:25px;color:var(--purple)">25:00</div>
        <div class="form-actions" style="justify-content:center">
          <button class="primary-button" id="timerStart">Start</button>
          <button class="secondary-button" id="timerPause">Pause</button>
          <button class="secondary-button" id="timerReset">Zurücksetzen</button>
        </div>
      `;

    case 'grade':
      return `
        <p class="muted-text">Gib deine Noten ein. Bei Bedarf kannst du Gewichtungen verwenden.</p>
        ${field('Noten (mit Komma trennen)', 'gradeValues', 'Zum Beispiel: 2, 3, 1, 2')}
        ${field('Gewichtungen (optional)', 'gradeWeights', 'Zum Beispiel: 2, 1, 1, 2')}
        ${actionButton('Durchschnitt berechnen')}
        <div id="featureResult"></div>
      `;

    case 'calculator':
      return `
        <p class="muted-text">Ein einfacher Rechner für Grundrechenarten.</p>
        ${field('Erste Zahl', 'calcA', 'Zahl eingeben', 'number')}
        <div class="form-field"><label for="calcOperation">Rechenart</label><select id="calcOperation"><option value="+">Addition (+)</option><option value="-">Subtraktion (−)</option><option value="*">Multiplikation (×)</option><option value="/">Division (÷)</option></select></div>
        ${field('Zweite Zahl', 'calcB', 'Zahl eingeben', 'number')}
        ${actionButton('Berechnen')}
        <div id="featureResult"></div>
      `;

    case 'percentage':
      return `
        <p class="muted-text">Berechne einen Prozentwert oder einen Rabatt.</p>
        ${field('Grundwert', 'percentBase', 'Zum Beispiel 200', 'number')}
        ${field('Prozentsatz', 'percentRate', 'Zum Beispiel 15', 'number')}
        ${actionButton('Prozentwert berechnen')}
        <div id="featureResult"></div>
      `;

    case 'average':
      return `
        <p class="muted-text">Gib mehrere Zahlen ein, getrennt durch Kommas.</p>
        ${field('Zahlen', 'averageValues', 'Zum Beispiel 12, 15, 18, 20')}
        ${actionButton('Durchschnitt berechnen')}
        <div id="featureResult"></div>
      `;

    case 'worksheet':
      return `
        <p class="muted-text">Erstelle eine einfache, druckbare Arbeitsblatt-Vorlage.</p>
        ${field('Fach', 'worksheetSubject', 'Zum Beispiel Mathematik')}
        ${field('Thema', 'worksheetTopic', 'Zum Beispiel Bruchrechnung')}
        ${field('Klassenstufe', 'worksheetClass', 'Zum Beispiel Klasse 7')}
        ${textareaField('Aufgaben (eine Aufgabe pro Zeile)', 'worksheetTasks', '1. …\\n2. …\\n3. …')}
        ${actionButton('Arbeitsblatt erstellen')}
        <div id="featureResult"></div>
      `;

    case 'lesson':
      return `
        <p class="muted-text">Erstelle eine Unterrichtsplanung als Vorlage.</p>
        ${field('Fach', 'lessonSubject', 'Zum Beispiel Deutsch')}
        ${field('Thema', 'lessonTopic', 'Thema der Stunde')}
        ${field('Dauer in Minuten', 'lessonDuration', '45', 'number')}
        ${textareaField('Lernziele', 'lessonGoals', 'Was sollen die Lernenden können?')}
        ${textareaField('Unterrichtsphasen', 'lessonPhases', 'Einstieg\\nErarbeitung\\nSicherung')}
        ${actionButton('Planung erstellen')}
        <div id="featureResult"></div>
      `;

    case 'simplify':
      return `
        <p class="muted-text">Diese Funktion erstellt eine übersichtlichere Textfassung anhand einfacher Regeln. Sie ersetzt keine echte KI.</p>
        ${textareaField('Dein Text', 'simplifyInput', 'Text hier einfügen …')}
        ${actionButton('Text vereinfachen')}
        <div id="featureResult"></div>
      `;

    case 'editor':
      return `
        <p class="muted-text">Schreibe deinen Text und speichere ihn als Projekt.</p>
        ${field('Titel', 'editorTitle', 'Mein Text')}
        ${textareaField('Text', 'editorText', 'Schreibe hier …')}
        ${actionButton('Text speichern')}
      `;

    case 'code':
      return `
        <p class="muted-text">Schreibe Code und speichere ihn lokal als Projekt.</p>
        ${field('Projektname', 'codeTitle', 'Mein Code')}
        ${textareaField('Code', 'codeText', 'console.log("Hallo Lernwerk!");')}
        ${actionButton('Code speichern')}
      `;

    case 'ideas':
      return `
        <p class="muted-text">Halte deine Ideen fest und speichere sie als Projekt.</p>
        ${field('Titel der Idee', 'ideaTitle', 'Meine Idee')}
        ${textareaField('Beschreibung', 'ideaText', 'Beschreibe deine Idee …')}
        ${actionButton('Idee speichern')}
      `;

    case 'wordcount':
      return `
        ${textareaField('Dein Text', 'wordInput', 'Text hier einfügen …')}
        <div id="wordResult" class="result-box"><strong>0 Wörter</strong><p>0 Zeichen · 0 Zeichen ohne Leerzeichen</p></div>
      `;

    case 'case':
      return `
        ${textareaField('Dein Text', 'caseInput', 'Text hier einfügen …')}
        <div class="form-actions"><button class="secondary-button" data-case="upper">GROSS</button><button class="secondary-button" data-case="lower">klein</button><button class="secondary-button" data-case="title">Titel</button></div>
        <div id="caseResult"></div>
      `;

    case 'password':
      return `
        <p class="muted-text">Erzeuge ein zufälliges Passwort. Speichere es nicht auf fremden oder öffentlichen Geräten.</p>
        <div class="form-field"><label for="passwordLength">Länge</label><input id="passwordLength" type="number" min="8" max="64" value="16"></div>
        ${actionButton('Passwort generieren')}
        <div id="featureResult"></div>
      `;

    case 'random':
      return `
        ${field('Minimum', 'randomMin', '1', 'number')}
        ${field('Maximum', 'randomMax', '100', 'number')}
        ${actionButton('Zufallszahl erzeugen')}
        <div id="featureResult"></div>
      `;

    case 'dice':
      return `
        <p class="muted-text">Klicke auf den Würfel, um eine Zahl zu würfeln.</p>
        <div id="diceResult" style="font-size:70px;text-align:center;padding:25px">⚄</div>
        ${actionButton('Würfeln')}
      `;

    case 'date':
      return `
        ${field('Startdatum', 'dateStart', '', 'date')}
        ${field('Enddatum', 'dateEnd', '', 'date')}
        ${actionButton('Tage berechnen')}
        <div id="featureResult"></div>
      `;

    case 'countdown':
      return `
        ${field('Dauer in Minuten', 'countdownMinutes', '5', 'number')}
        <div id="countdownDisplay" style="font-family:'Space Grotesk';font-size:45px;text-align:center;padding:20px">05:00</div>
        ${actionButton('Countdown starten', 'countdownStart')}
        <button class="secondary-button" id="countdownStop">Stoppen</button>
      `;

    default:
      return '<p>Dieses Werkzeug ist noch nicht verfügbar.</p>';
  }
}

/* =========================================
   FEATURE-LOGIK
   ========================================= */

let activeTimer = null;
let timerRemaining = 0;
let countdownInterval = null;
let quizState = null;

function showResult(html) {
  const result = $('#featureResult');
  if (result) result.innerHTML = `<div class="result-box">${html}</div>`;
}

function readNumber(id) {
  const value = Number($(id)?.value);
  return Number.isFinite(value) ? value : NaN;
}

function initializeFeature(id) {
  if (id === 'flashcards') renderFlashcards();
  if (id === 'quiz' || id === 'teacherquiz') initializeQuiz();
  if (id === 'timer') initializeTimer();
  if (id === 'wordcount') initializeWordCounter();
  if (id === 'case') initializeCaseConverter();
  if (id === 'countdown') initializeCountdown();

  $('#saveCard')?.addEventListener('click', saveFlashcard);
  $('#savePlanner')?.addEventListener('click', savePlanner);
  $('#startQuiz')?.addEventListener('click', startQuiz);
  $('#runFeature')?.addEventListener('click', () => runFeature(id));

  $('#countdownStart')?.addEventListener('click', startCountdown);
  $('#countdownStop')?.addEventListener('click', stopCountdown);
}

function runFeature(id) {
  switch (id) {
    case 'grade': calculateGrade(); break;
    case 'calculator': calculateMath(); break;
    case 'percentage': calculatePercentage(); break;
    case 'average': calculateAverage(); break;
    case 'worksheet': createWorksheet(); break;
    case 'lesson': createLessonPlan(); break;
    case 'simplify': simplifyText(); break;
    case 'editor': saveTextProject('editorTitle', 'editorText', 'Text'); break;
    case 'code': saveTextProject('codeTitle', 'codeText', 'Code'); break;
    case 'ideas': saveTextProject('ideaTitle', 'ideaText', 'Idee'); break;
    case 'password': generatePassword(); break;
    case 'random': generateRandom(); break;
    case 'dice': rollDice(); break;
    case 'date': calculateDateDifference(); break;
  }
}

/* Lernkarten */

function saveFlashcard() {
  const question = $('#cardQuestion')?.value.trim();
  const answer = $('#cardAnswer')?.value.trim();

  if (!question || !answer) {
    showToast('Bitte Frage und Antwort ausfüllen.');
    return;
  }

  flashcards.push({ question, answer });
  saveData(STORAGE.flashcards, flashcards);

  $('#cardQuestion').value = '';
  $('#cardAnswer').value = '';

  renderFlashcards();
  showToast('Lernkarte gespeichert.');
}

function renderFlashcards() {
  const area = $('#flashcardArea');
  if (!area) return;

  if (!flashcards.length) {
    area.innerHTML = '<p class="empty-note">Noch keine Lernkarten vorhanden.</p>';
    return;
  }

  area.innerHTML = `
    <h3 style="margin-top:22px">Deine Lernkarten (${flashcards.length})</h3>
    ${flashcards.map((card, index) => `
      <details class="result-box" style="margin-bottom:8px">
        <summary style="cursor:pointer;font-size:12px">${escapeHTML(card.question)}</summary>
        <p>${escapeHTML(card.answer)}</p>
        <button class="text-button" data-delete-card="${index}">Karte löschen</button>
      </details>
    `).join('')}
  `;
}

$('#featureModalBody')?.addEventListener('click', event => {
  const button = event.target.closest('[data-delete-card]');
  if (!button) return;

  flashcards.splice(Number(button.dataset.deleteCard), 1);
  saveData(STORAGE.flashcards, flashcards);
  renderFlashcards();
  showToast('Lernkarte gelöscht.');
});

/* Quiz */

function initializeQuiz() {
  quizState = null;
}

function startQuiz() {
  const question = $('#quizQuestion')?.value.trim();
  const answers = {
    A: $('#quizA')?.value.trim(),
    B: $('#quizB')?.value.trim(),
    C: $('#quizC')?.value.trim()
  };
  const correct = $('#quizCorrect')?.value;

  if (!question || !answers.A || !answers.B || !answers.C) {
    showToast('Bitte fülle die Frage und alle Antworten aus.');
    return;
  }

  quizState = { question, answers, correct };

  const area = $('#quizArea');
  if (!area) return;

  area.innerHTML = `
    <div class="result-box">
      <strong>${escapeHTML(question)}</strong>
      <div style="display:grid;gap:8px;margin-top:12px">
        ${Object.entries(answers).map(([key, value]) => `
          <button class="secondary-button quiz-answer" data-answer="${key}" style="justify-content:flex-start">
            ${key}: ${escapeHTML(value)}
          </button>
        `).join('')}
      </div>
      <p id="quizFeedback"></p>
    </div>
  `;
}

$('#featureModalBody')?.addEventListener('click', event => {
  const answerButton = event.target.closest('[data-answer]');
  if (!answerButton || !quizState) return;

  const feedback = $('#quizFeedback');
  if (!feedback) return;

  const correct = answerButton.dataset.answer === quizState.correct;

  feedback.textContent = correct
    ? 'Richtig! Sehr gut.'
    : `Leider nicht richtig. Die richtige Antwort ist ${quizState.correct}.`;

  feedback.style.color = correct ? 'var(--mint)' : 'var(--danger)';

  $$('.quiz-answer').forEach(button => {
    button.disabled = true;
  });
});

/* Lernplaner */

function savePlanner() {
  const task = $('#plannerTask')?.value.trim();
  const date = $('#plannerDate')?.value;

  if (!task) {
    showToast('Bitte gib eine Lernaufgabe ein.');
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text: date ? `${task} (${date})` : task,
    done: false
  });

  saveData(STORAGE.tasks, tasks);
  renderTasks();
  showToast('Lernaufgabe gespeichert.');
}

/* Timer */

function initializeTimer() {
  clearInterval(activeTimer);
  activeTimer = null;

  timerRemaining = Math.max(1, Number($('#timerMinutes')?.value) || 25) * 60;
  updateTimerDisplay();

  $('#timerMinutes')?.addEventListener('change', () => {
    if (activeTimer) return;
    timerRemaining = Math.max(1, Number($('#timerMinutes').value) || 25) * 60;
    updateTimerDisplay();
  });

  $('#timerStart')?.addEventListener('click', startTimer);
  $('#timerPause')?.addEventListener('click', pauseTimer);
  $('#timerReset')?.addEventListener('click', resetTimer);
}

function updateTimerDisplay() {
  const display = $('#timerDisplay');
  if (!display) return;

  const minutes = Math.floor(timerRemaining / 60);
  const seconds = timerRemaining % 60;

  display.textContent =
    `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function startTimer() {
  if (activeTimer) return;

  if (timerRemaining <= 0) {
    timerRemaining = Math.max(1, Number($('#timerMinutes')?.value) || 25) * 60;
  }

  activeTimer = setInterval(() => {
    timerRemaining--;
    updateTimerDisplay();

    if (timerRemaining <= 0) {
      pauseTimer();
      showToast('Lerneinheit abgeschlossen!');
    }
  }, 1000);

  showToast('Timer gestartet.');
}

function pauseTimer() {
  clearInterval(activeTimer);
  activeTimer = null;
}

function resetTimer() {
  pauseTimer();
  timerRemaining = Math.max(1, Number($('#timerMinutes')?.value) || 25) * 60;
  updateTimerDisplay();
}

/* Notenrechner */

function calculateGrade() {
  const grades = $('#gradeValues').value
    .split(',')
    .map(value => Number(value.trim()));

  if (!grades.length || grades.some(value => !Number.isFinite(value) || value < 1 || value > 6)) {
    showToast('Bitte gültige Noten zwischen 1 und 6 eingeben.');
    return;
  }

  const weightText = $('#gradeWeights').value.trim();

  let average;

  if (weightText) {
    const weights = weightText.split(',').map(Number);

    if (weights.length !== grades.length ||
        weights.some(value => !Number.isFinite(value) || value <= 0)) {
      showToast('Die Anzahl der Gewichtungen muss zu den Noten passen.');
      return;
    }

    const totalWeight = weights.reduce((sum, value) => sum + value, 0);
    average = grades.reduce((sum, grade, index) => sum + grade * weights[index], 0) / totalWeight;
  } else {
    average = grades.reduce((sum, value) => sum + value, 0) / grades.length;
  }

  showResult(`<strong>Dein Durchschnitt: ${average.toFixed(2).replace('.', ',')}</strong><p>Berechnet aus ${grades.length} Noten. Das Ergebnis ist ein rechnerischer Durchschnitt.</p>`);
}

/* Mathe-Rechner */

function calculateMath() {
  const a = readNumber('#calcA');
  const b = readNumber('#calcB');
  const operation = $('#calcOperation').value;

  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    showToast('Bitte gib zwei gültige Zahlen ein.');
    return;
  }

  if (operation === '/' && b === 0) {
    showToast('Division durch null ist nicht möglich.');
    return;
  }

  const result = {
    '+': a + b,
    '-': a - b,
    '*': a * b,
    '/': a / b
  }[operation];

  showResult(`<strong>Ergebnis: ${result}</strong><p>${a} ${operation} ${b} = ${result}</p>`);
}

function calculatePercentage() {
  const base = readNumber('#percentBase');
  const rate = readNumber('#percentRate');

  if (!Number.isFinite(base) || !Number.isFinite(rate)) {
    showToast('Bitte beide Werte eingeben.');
    return;
  }

  const result = base * rate / 100;

  showResult(`<strong>${rate}% von ${base} = ${result}</strong><p>Der Prozentwert beträgt ${result}.</p>`);
}

function calculateAverage() {
  const values = $('#averageValues').value.split(',').map(Number);

  if (!values.length || values.some(value => !Number.isFinite(value))) {
    showToast('Bitte gültige Zahlen eingeben.');
    return;
  }

  const average = values.reduce((sum, value) => sum + value, 0) / values.length;

  showResult(`<strong>Durchschnitt: ${average.toFixed(2).replace('.', ',')}</strong><p>Aus ${values.length} Zahlen berechnet.</p>`);
}

/* Lehrer-Werkzeuge */

function createWorksheet() {
  const subject = $('#worksheetSubject').value.trim();
  const topic = $('#worksheetTopic').value.trim();
  const grade = $('#worksheetClass').value.trim();
  const tasksText = $('#worksheetTasks').value.trim();

  if (!subject || !topic || !tasksText) {
    showToast('Bitte Fach, Thema und Aufgaben eintragen.');
    return;
  }

  const taskList = tasksText.split('\n').filter(line => line.trim());

  const html = `
    <div class="result-box printable">
      <h2>Arbeitsblatt: ${escapeHTML(topic)}</h2>
      <p><strong>Fach:</strong> ${escapeHTML(subject)} · <strong>Klasse:</strong> ${escapeHTML(grade || '________')}</p>
      <p>Name: ____________________ Datum: ______________</p>
      <hr>
      ${taskList.map((task, index) => `
        <p><strong>${index + 1}.</strong> ${escapeHTML(task)}<br><br>________________________________________________</p>
      `).join('')}
      <button class="secondary-button" onclick="window.print()">Arbeitsblatt drucken</button>
    </div>
  `;

  showResult(html);
}

function createLessonPlan() {
  const subject = $('#lessonSubject').value.trim();
  const topic = $('#lessonTopic').value.trim();
  const duration = $('#lessonDuration').value.trim();
  const goals = $('#lessonGoals').value.trim();
  const phases = $('#lessonPhases').value.trim();

  if (!subject || !topic) {
    showToast('Bitte Fach und Thema eingeben.');
    return;
  }

  showResult(`
    <strong>Unterrichtsplanung: ${escapeHTML(topic)}</strong>
    <p>Fach: ${escapeHTML(subject)} · Dauer: ${escapeHTML(duration || '45')} Minuten</p>
    <p><b>Lernziele</b><br>${escapeHTML(goals || 'Noch nicht festgelegt.').replace(/\n/g, '<br>')}</p>
    <p><b>Unterrichtsphasen</b><br>${escapeHTML(phases || 'Noch nicht festgelegt.').replace(/\n/g, '<br>')}</p>
    <button class="secondary-button" onclick="window.print()">Planung drucken</button>
  `);
}

function simplifyText() {
  const text = $('#simplifyInput').value.trim();

  if (!text) {
    showToast('Bitte zuerst einen Text einfügen.');
    return;
  }

  const replacements = [
    [/\baufgrund der Tatsache, dass\b/gi, 'weil'],
    [/\binfolgedessen\b/gi, 'deshalb'],
    [/\bunter Verwendung von\b/gi, 'mit'],
    [/\bdurchführen\b/gi, 'machen'],
    [/\bzu einem späteren Zeitpunkt\b/gi, 'später'],
    [/\bim Hinblick auf\b/gi, 'zu'],
    [/\bzum Zwecke der\b/gi, 'für'],
    [/\bbeziehungsweise\b/gi, 'oder']
  ];

  let result = text;
  replacements.forEach(([pattern, replacement]) => {
    result = result.replace(pattern, replacement);
  });

  showResult(`<strong>Überarbeiteter Text</strong><p>${escapeHTML(result).replace(/\n/g, '<br>')}</p><button class="secondary-button" id="copySimplified">Text kopieren</button>`);

  $('#copySimplified')?.addEventListener('click', () => {
    copyText(result);
  });
}

/* Creator Studio */

function saveTextProject(titleId, textId, type) {
  const title = $( `#${titleId}` )?.value.trim();
  const content = $( `#${textId}` )?.value.trim();

  if (!title || !content) {
    showToast('Bitte Titel und Inhalt ausfüllen.');
    return;
  }

  projects.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title,
    content,
    type,
    createdAt: new Date().toLocaleDateString('de-DE')
  });

  saveData(STORAGE.projects, projects);
  showToast(`${type} gespeichert.`);
}

function renderProjects() {
  const container = $('#projectsGrid');
  if (!container) return;

  if (!projects.length) {
    container.innerHTML = '<p class="empty-note">Noch keine gespeicherten Projekte.</p>';
    return;
  }

  container.innerHTML = projects.map(project => `
    <div class="task-item">
      <span><strong>${escapeHTML(project.title)}</strong><br><small>${escapeHTML(project.type)} · ${escapeHTML(project.createdAt)}</small></span>
      <button class="task-delete" data-delete-project="${escapeHTML(project.id)}" aria-label="Projekt löschen">×</button>
    </div>
  `).join('');
}

$('#projectsGrid')?.addEventListener('click', event => {
  const button = event.target.closest('[data-delete-project]');
  if (!button) return;

  projects = projects.filter(project => project.id !== button.dataset.deleteProject);
  saveData(STORAGE.projects, projects);
  renderProjects();
  showToast('Projekt gelöscht.');
});

/* Wortzähler */

function initializeWordCounter() {
  const input = $('#wordInput');
  if (!input) return;

  input.addEventListener('input', () => {
    const text = input.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = input.value.length;
    const noSpaces = input.value.replace(/\s/g, '').length;

    $('#wordResult').innerHTML = `
      <strong>${words} Wörter</strong>
      <p>${chars} Zeichen · ${noSpaces} Zeichen ohne Leerzeichen</p>
    `;
  });
}

/* Groß-/Kleinschreibung */

function initializeCaseConverter() {
  $('#featureModalBody')?.addEventListener('click', event => {
    const button = event.target.closest('[data-case]');
    if (!button) return;

    const input = $('#caseInput');
    if (!input) return;

    let output = input.value;

    if (button.dataset.case === 'upper') output = output.toUpperCase();
    if (button.dataset.case === 'lower') output = output.toLowerCase();
    if (button.dataset.case === 'title') {
      output = output.toLowerCase().replace(/(^|[\s.!?])\p{L}/gu, char => char.toUpperCase());
    }

    $('#caseResult').innerHTML = `
      <div class="result-box">
        <p>${escapeHTML(output).replace(/\n/g, '<br>')}</p>
        <button class="secondary-button" id="copyCase">Text kopieren</button>
      </div>
    `;

    $('#copyCase')?.addEventListener('click', () => copyText(output));
  });
}

/* Passwort-Generator */

function generatePassword() {
  const length = Math.min(64, Math.max(8, Number($('#passwordLength').value) || 16));
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*+-_';
  const randomValues = new Uint32Array(length);
  crypto.getRandomValues(randomValues);

  let password = '';

  for (const value of randomValues) {
    password += chars[value % chars.length];
  }

  showResult(`<strong>Dein neues Passwort</strong><p id="generatedPassword" style="overflow-wrap:anywhere;font-size:17px">${escapeHTML(password)}</p><button class="secondary-button" id="copyPassword">Passwort kopieren</button>`);

  $('#copyPassword')?.addEventListener('click', () => copyText(password));
}

/* Zufallszahl und Würfel */

function generateRandom() {
  const min = readNumber('#randomMin');
  const max = readNumber('#randomMax');

  if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
    showToast('Bitte einen gültigen Zahlenbereich eingeben.');
    return;
  }

  const result = Math.floor(Math.random() * (max - min + 1)) + min;
  showResult(`<strong>Deine Zufallszahl: ${result}</strong>`);
}

function rollDice() {
  const result = Math.floor(Math.random() * 6) + 1;
  const symbols = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  $('#diceResult').textContent = symbols[result];
  showToast(`Du hast eine ${result} gewürfelt.`);
}

/* Datumsrechner */

function calculateDateDifference() {
  const start = $('#dateStart').value;
  const end = $('#dateEnd').value;

  if (!start || !end) {
    showToast('Bitte beide Daten auswählen.');
    return;
  }

  const first = new Date(`${start}T00:00:00`);
  const second = new Date(`${end}T00:00:00`);

  const days = Math.round(Math.abs(second - first) / 86400000);

  showResult(`<strong>${days} Tage</strong><p>Zwischen den ausgewählten Daten liegen ${days} Tage.</p>`);
}

/* Countdown */

function initializeCountdown() {
  clearInterval(countdownInterval);
  countdownInterval = null;
}

function startCountdown() {
  stopCountdown();

  let remaining = Math.max(1, Number($('#countdownMinutes').value) || 5) * 60;
  const display = $('#countdownDisplay');

  const update = () => {
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    display.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  update();

  countdownInterval = setInterval(() => {
    remaining--;
    update();

    if (remaining <= 0) {
      stopCountdown();
      showToast('Countdown beendet!');
    }
  }, 1000);
}

function stopCountdown() {
  clearInterval(countdownInterval);
  countdownInterval = null;
}

/* =========================================
   KI-ASSISTENT
   ========================================= */

function addChatMessage(text, type = 'user') {
  const container = $('#chatMessages');
  if (!container) return;

  const message = document.createElement('div');

  if (type === 'user') {
    message.className = 'user-message';
    message.textContent = text;
  } else {
    message.className = 'assistant-message';

    const avatar = document.createElement('span');
    avatar.className = 'message-avatar';
    avatar.textContent = '✳';

    const content = document.createElement('div');
    const heading = document.createElement('strong');
    heading.textContent = 'Lernwerk';

    const paragraph = document.createElement('p');
    paragraph.textContent = text;

    content.append(heading, paragraph);
    message.append(avatar, content);
  }

  container.appendChild(message);
  container.scrollTop = container.scrollHeight;
}

$('#chatForm')?.addEventListener('submit', event => {
  event.preventDefault();

  const input = $('#chatInput');
  const message = input?.value.trim();

  if (!message) return;

  addChatMessage(message, 'user');
  input.value = '';

  addChatMessage(
    'Die KI-Verbindung ist noch nicht eingerichtet. Deine Nachricht wurde nicht an einen KI-Dienst gesendet. Sobald ein sicherer Server verbunden ist, kann ich hier echte Antworten geben.',
    'assistant'
  );
});

$$('[data-prompt]').forEach(button => {
  button.addEventListener('click', () => {
    const input = $('#chatInput');
    if (input) {
      input.value = button.dataset.prompt;
      input.focus();
    }
  });
});

/* =========================================
   HILFSFUNKTIONEN
   ========================================= */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('In die Zwischenablage kopiert.');
  } catch {
    showToast('Kopieren wurde vom Browser blockiert.');
  }
}

/* =========================================
   START
   ========================================= */

function initializeApp() {
  initializeDate();
  initializeTheme();
  renderTasks();
  renderTools();
  renderFavorites();
  renderProjects();

  navigateTo('dashboard');
}

document.addEventListener('DOMContentLoaded', initializeApp);
