
"use strict";

/* =========================================================
   LERNWERK — APPLICATION CORE
   Version 1.0
   ========================================================= */

const Lernwerk = (() => {
  const STORAGE_KEY = "lernwerk_data_v1";
  const THEME_KEY = "lernwerk_theme";

  const defaultData = {
    flashcards: [],
    tasks: [],
    library: [],
    stats: {
      completedTasks: 0,
      quizzes: 0,
      cards: 0
    },
    settings: {
      theme: "dark"
    }
  };

  let data = loadData();
  let activeModal = null;
  let timerInterval = null;
  let timerRemaining = 25 * 60;
  let timerRunning = false;
  let currentQuiz = null;
  let flashcardIndex = 0;
  let flashcardShowingAnswer = false;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function loadData() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!stored || typeof stored !== "object") {
        return structuredClone(defaultData);
      }

      return {
        ...structuredClone(defaultData),
        ...stored,
        stats: {
          ...defaultData.stats,
          ...(stored.stats || {})
        },
        settings: {
          ...defaultData.settings,
          ...(stored.settings || {})
        }
      };
    } catch (error) {
      console.warn("Gespeicherte Daten konnten nicht geladen werden.", error);
      return structuredClone(defaultData);
    }
  }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      updateProgress();
      return true;
    } catch (error) {
      console.error("Speichern fehlgeschlagen:", error);
      toast("Speichern nicht möglich. Prüfe deinen Browserspeicher.", "error");
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function toast(message, type = "success") {
    const container = $("#toastContainer");
    if (!container) return;

    const element = document.createElement("div");
    element.className = `toast ${type}`;
    element.textContent = message;
    container.appendChild(element);

    window.setTimeout(() => {
      element.style.opacity = "0";
      element.style.transform = "translateY(8px)";
      window.setTimeout(() => element.remove(), 250);
    }, 2800);
  }

  function setText(selector, value) {
    const element = $(selector);
    if (element) element.textContent = value;
  }

  function navigate(page) {
    const target = $(`[data-page-content="${page}"]`);
    if (!target) {
      toast("Dieser Bereich wurde nicht gefunden.", "error");
      return;
    }

    $$(".page").forEach(section => section.classList.remove("active"));
    target.classList.add("active");

    $$(".nav-link").forEach(link => {
      link.classList.toggle("active", link.dataset.page === page);
    });

    const activeNav = $(`.nav-link[data-page="${page}"]`);
    const labels = {
      dashboard: "Übersicht",
      learn: "Lernstudio",
      teacher: "Lehrerbereich",
      tools: "Werkzeuge",
      assistant: "KI-Assistent",
      library: "Meine Sammlung",
      progress: "Lernfortschritt"
    };

    setText("#pageBreadcrumb", labels[page] || "Lernwerk");

    if (page === "library") renderLibrary();
    if (page === "progress") updateProgress();
    if (page === "tools") renderTools();

    $("#sidebar")?.classList.remove("mobile-open");

    if (activeNav) {
      activeNav.setAttribute("aria-current", "page");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openModal(title, content) {
    const modal = $("#toolModal");
    if (!modal) return;

    setText("#modalTitle", title);
    $("#modalContent").innerHTML = content;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    activeModal = modal;

    const firstInput = $("input, textarea, select, button", $("#modalContent"));
    if (firstInput) {
      window.setTimeout(() => firstInput.focus(), 80);
    }
  }

  function closeModal() {
    if (!activeModal) return;

    activeModal.classList.remove("open");
    activeModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeModal = null;
  }

  function addToLibrary(type, title, content) {
    const item = {
      id: Date.now() + Math.random(),
      type,
      title,
      content,
      createdAt: new Date().toISOString()
    };

    data.library.unshift(item);
    saveData();
    toast("In deiner Sammlung gespeichert.");
  }

  function updateProgress() {
    setText("#statTasks", data.stats.completedTasks);
    setText("#statCards", data.flashcards.length);
    setText("#statQuizzes", data.stats.quizzes);
  }

  function renderLibrary() {
    const container = $("#libraryContent");
    const empty = $("#libraryEmpty");
    if (!container || !empty) return;

    container.innerHTML = "";

    empty.hidden = data.library.length > 0;

    data.library.forEach(item => {
      const card = document.createElement("article");
      card.className = "library-item";

      const title = document.createElement("h3");
      title.textContent = item.title;

      const description = document.createElement("p");
      description.textContent = `${item.type} · ${new Date(item.createdAt).toLocaleDateString("de-DE")}`;

      const content = document.createElement("p");
      content.textContent = item.content.slice(0, 180);

      card.append(title, description, content);
      container.appendChild(card);
    });
  }

  /* =======================================================
     NAVIGATION
     ======================================================= */

  function bindNavigation() {
    document.addEventListener("click", event => {
      const pageButton = event.target.closest("[data-page]");
      if (pageButton) {
        event.preventDefault();
        navigate(pageButton.dataset.page);
        return;
      }

      const toolButton = event.target.closest("[data-tool]");
      if (toolButton) {
        openTool(toolButton.dataset.tool);
        return;
      }

      const promptButton = event.target.closest("[data-prompt]");
      if (promptButton) {
        const input = $("#chatInput");
        if (input) {
          input.value = promptButton.dataset.prompt;
          input.focus();
        }
      }
    });

    $("#menuToggle")?.addEventListener("click", () => {
      $("#sidebar")?.classList.toggle("mobile-open");
    });

    $("#closeModal")?.addEventListener("click", closeModal);

    $("#toolModal")?.addEventListener("click", event => {
      if (event.target.id === "toolModal") closeModal();
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeModal();
    });
  }

  /* =======================================================
     THEME
     ======================================================= */

  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || "dark";
    document.body.classList.toggle("light", savedTheme === "light");

    $("#themeToggle")?.addEventListener("click", () => {
      const light = document.body.classList.toggle("light");
      localStorage.setItem(THEME_KEY, light ? "light" : "dark");
      toast(light ? "Helles Design aktiviert." : "Dunkles Design aktiviert.");
    });
  }

  /* =======================================================
     DATE AND DASHBOARD
     ======================================================= */

  function initDashboard() {
    setText("#currentYear", new Date().getFullYear());

    const today = new Date();
    setText(
      "#todayLabel",
      today.toLocaleDateString("de-DE", {
        weekday: "short",
        day: "2-digit",
        month: "long"
      })
    );

    updateProgress();
  }

  /* =======================================================
     FLASHCARDS
     ======================================================= */

  function openFlashcards() {
    openModal("Lernkarten erstellen", `
      <p class="muted-text">Erstelle eigene Frage-Antwort-Karten und lerne in deinem Tempo.</p>
      <label for="cardQuestion">Frage oder Begriff</label>
      <input id="cardQuestion" placeholder="z. B. Was ist Photosynthese?">
      <label for="cardAnswer">Antwort</label>
      <textarea id="cardAnswer" placeholder="Deine Antwort …"></textarea>
      <button class="primary-button" id="saveFlashcard">Lernkarte speichern</button>
      <div class="button-row">
        <button class="secondary-button" id="startFlashcards">Karten lernen (${data.flashcards.length})</button>
      </div>
    `);

    $("#saveFlashcard").addEventListener("click", () => {
      const question = $("#cardQuestion").value.trim();
      const answer = $("#cardAnswer").value.trim();

      if (!question || !answer) {
        toast("Bitte Frage und Antwort eingeben.", "error");
        return;
      }

      data.flashcards.push({
        id: Date.now(),
        question,
        answer,
        createdAt: new Date().toISOString()
      });

      data.stats.cards = data.flashcards.length;
      saveData();

      $("#cardQuestion").value = "";
      $("#cardAnswer").value = "";
      toast("Lernkarte gespeichert.");
      setText("#startFlashcards", `Karten lernen (${data.flashcards.length})`);
    });

    $("#startFlashcards").addEventListener("click", showFlashcard);
  }

  function showFlashcard() {
    if (!data.flashcards.length) {
      toast("Erstelle zuerst eine Lernkarte.", "error");
      return;
    }

    flashcardIndex = 0;
    flashcardShowingAnswer = false;
    renderFlashcard();
  }

  function renderFlashcard() {
    const card = data.flashcards[flashcardIndex];
    if (!card) return;

    openModal("Lernkarten üben", `
      <p class="muted-text">Karte ${flashcardIndex + 1} von ${data.flashcards.length}</p>
      <div class="flashcard" id="flashcardFace">
        <div>
          <small>${flashcardShowingAnswer ? "ANTWORT" : "FRAGE"}</small>
          <strong id="flashcardText">${escapeHTML(flashcardShowingAnswer ? card.answer : card.question)}</strong>
        </div>
      </div>
      <button class="primary-button" id="flipFlashcard">${flashcardShowingAnswer ? "Frage anzeigen" : "Antwort anzeigen"}</button>
      <div class="button-row">
        <button class="secondary-button" id="previousFlashcard">← Zurück</button>
        <button class="secondary-button" id="nextFlashcard">Weiter →</button>
      </div>
      <button class="secondary-button" id="backFlashcards">Zur Verwaltung</button>
    `);

    $("#flipFlashcard").addEventListener("click", () => {
      flashcardShowingAnswer = !flashcardShowingAnswer;
      renderFlashcard();
    });

    $("#previousFlashcard").addEventListener("click", () => {
      flashcardIndex = (flashcardIndex - 1 + data.flashcards.length) % data.flashcards.length;
      flashcardShowingAnswer = false;
      renderFlashcard();
    });

    $("#nextFlashcard").addEventListener("click", () => {
      flashcardIndex = (flashcardIndex + 1) % data.flashcards.length;
      flashcardShowingAnswer = false;
      renderFlashcard();
    });

    $("#backFlashcards").addEventListener("click", openFlashcards);
  }

  /* =======================================================
     QUIZ
     ======================================================= */

  function openQuiz() {
    openModal("Quiz-Studio", `
      <p class="muted-text">Erstelle ein eigenes Multiple-Choice-Quiz.</p>
      <label for="quizQuestion">Frage</label>
      <input id="quizQuestion" placeholder="Was möchtest du abfragen?">
      <label for="quizCorrect">Richtige Antwort</label>
      <input id="quizCorrect" placeholder="Richtige Antwort">
      <label for="quizWrong1">Falsche Antwort 1</label>
      <input id="quizWrong1" placeholder="Falsche Antwort">
      <label for="quizWrong2">Falsche Antwort 2</label>
      <input id="quizWrong2" placeholder="Falsche Antwort">
      <button class="primary-button" id="addQuizQuestion">Frage hinzufügen</button>
      <p class="muted-text" id="quizCount">Noch keine Fragen hinzugefügt.</p>
      <button class="secondary-button" id="startQuiz">Quiz starten</button>
    `);

    currentQuiz = [];

    $("#addQuizQuestion").addEventListener("click", () => {
      const question = $("#quizQuestion").value.trim();
      const correct = $("#quizCorrect").value.trim();
      const wrong1 = $("#quizWrong1").value.trim();
      const wrong2 = $("#quizWrong2").value.trim();

      if (!question || !correct || !wrong1 || !wrong2) {
        toast("Bitte alle Felder ausfüllen.", "error");
        return;
      }

      currentQuiz.push({
        question,
        answers: shuffle([correct, wrong1, wrong2]),
        correct
      });

      $("#quizQuestion").value = "";
      $("#quizCorrect").value = "";
      $("#quizWrong1").value = "";
      $("#quizWrong2").value = "";
      setText("#quizCount", `${currentQuiz.length} Frage(n) hinzugefügt.`);
      toast("Frage hinzugefügt.");
    });

    $("#startQuiz").addEventListener("click", () => {
      if (!currentQuiz.length) {
        toast("Füge zuerst mindestens eine Frage hinzu.", "error");
        return;
      }
      runQuiz(0, 0);
    });
  }

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function runQuiz(index, score) {
    if (index >= currentQuiz.length) {
      data.stats.quizzes++;
      saveData();

      openModal("Quiz abgeschlossen", `
        <div class="result-box">
          <h3>Dein Ergebnis: ${score} von ${currentQuiz.length}</h3>
          <p>${Math.round(score / currentQuiz.length * 100)} % richtig beantwortet.</p>
        </div>
        <p class="muted-text">Gut gemacht! Wiederholung hilft dir, dein Wissen zu festigen.</p>
        <button class="primary-button" id="finishQuiz">Fertig</button>
      `);

      $("#finishQuiz").addEventListener("click", closeModal);
      return;
    }

    const question = currentQuiz[index];

    openModal(`Quiz · Frage ${index + 1}/${currentQuiz.length}`, `
      <h3>${escapeHTML(question.question)}</h3>
      <p class="muted-text">Wähle die richtige Antwort.</p>
      <div id="quizAnswers">
        ${question.answers.map((answer, i) => `
          <button class="quiz-option" data-answer="${i}">${escapeHTML(answer)}</button>
        `).join("")}
      </div>
      <div id="quizFeedback"></div>
    `);

    $$(".quiz-option").forEach(button => {
      button.addEventListener("click", () => {
        $$(".quiz-option").forEach(option => option.disabled = true);

        const selected = question.answers[Number(button.dataset.answer)];
        const correct = selected === question.correct;

        button.classList.add(correct ? "correct" : "incorrect");

        if (!correct) {
          $$(".quiz-option").forEach(option => {
            if (option.textContent === question.correct) {
              option.classList.add("correct");
            }
          });
        }

        const feedback = $("#quizFeedback");
        feedback.innerHTML = `
          <div class="result-box">${correct ? "Richtig beantwortet!" : "Leider nicht richtig."}</div>
          <button class="primary-button" id="nextQuizQuestion">${index + 1 === currentQuiz.length ? "Ergebnis anzeigen" : "Nächste Frage"}</button>
        `;

        $("#nextQuizQuestion").addEventListener("click", () => {
          runQuiz(index + 1, score + (correct ? 1 : 0));
        });
      });
    });
  }

  /* =======================================================
     LEARNING PLANNER
     ======================================================= */

  function openPlanner() {
    openModal("Dein Lernplan", `
      <p class="muted-text">Erstelle Aufgaben und hake sie ab, wenn du fertig bist.</p>
      <label for="taskName">Was möchtest du lernen?</label>
      <input id="taskName" placeholder="z. B. Mathematik Kapitel 3">
      <label for="taskDate">Bis wann?</label>
      <input id="taskDate" type="date">
      <button class="primary-button" id="addTask">Aufgabe hinzufügen</button>
      <div id="taskList" style="margin-top:20px"></div>
    `);

    renderTasks();

    $("#addTask").addEventListener("click", () => {
      const title = $("#taskName").value.trim();
      const date = $("#taskDate").value;

      if (!title) {
        toast("Bitte eine Aufgabe eingeben.", "error");
        return;
      }

      data.tasks.push({
        id: Date.now(),
        title,
        date,
        done: false
      });

      saveData();
      $("#taskName").value = "";
      renderTasks();
      toast("Aufgabe gespeichert.");
    });
  }

  function renderTasks() {
    const container = $("#taskList");
    if (!container) return;

    if (!data.tasks.length) {
      container.innerHTML = '<p class="muted-text">Noch keine Aufgaben vorhanden.</p>';
      return;
    }

    container.innerHTML = data.tasks.map(task => `
      <div class="task-row" style="display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid var(--border)">
        <input type="checkbox" data-task-check="${task.id}" ${task.done ? "checked" : ""} aria-label="Aufgabe erledigt">
        <span style="flex:1;${task.done ? "text-decoration:line-through;opacity:.5" : ""}">${escapeHTML(task.title)}${task.date ? `<small style="display:block;color:var(--muted)">${escapeHTML(task.date)}</small>` : ""}</span>
        <button class="secondary-button" data-task-delete="${task.id}" style="min-height:30px;padding:0 9px">×</button>
      </div>
    `).join("");

    $$("[data-task-check]", container).forEach(input => {
      input.addEventListener("change", () => {
        const task = data.tasks.find(item => item.id === Number(input.dataset.taskCheck));
        if (!task) return;

        if (input.checked && !task.done) data.stats.completedTasks++;
        if (!input.checked && task.done) data.stats.completedTasks = Math.max(0, data.stats.completedTasks - 1);

        task.done = input.checked;
        saveData();
        renderTasks();
      });
    });

    $$("[data-task-delete]", container).forEach(button => {
      button.addEventListener("click", () => {
        data.tasks = data.tasks.filter(task => task.id !== Number(button.dataset.taskDelete));
        saveData();
        renderTasks();
      });
    });
  }

  /* =======================================================
     GRADE CALCULATOR
     ======================================================= */

  function openGradeCalculator() {
    openModal("Notenrechner", `
      <p class="muted-text">Berechne den Durchschnitt deiner Noten.</p>
      <label for="gradeValues">Noten eingeben</label>
      <input id="gradeValues" placeholder="z. B. 2, 1, 3, 2">
      <button class="primary-button" id="calculateGrade">Durchschnitt berechnen</button>
      <div id="gradeResult"></div>
      <p class="muted-text">Bitte nutze die Noten-Skala deines Schulsystems. Der Rechner bildet einen einfachen arithmetischen Durchschnitt.</p>
    `);

    $("#calculateGrade").addEventListener("click", () => {
      const values = $("#gradeValues").value
        .split(/[;, ]+/)
        .map(value => Number(value.replace(",", ".")))
        .filter(value => Number.isFinite(value) && value > 0 && value <= 6);

      if (!values.length) {
        toast("Bitte gültige Noten zwischen 1 und 6 eingeben.", "error");
        return;
      }

      const average = values.reduce((sum, value) => sum + value, 0) / values.length;

      $("#gradeResult").innerHTML = `
        <div class="result-box">
          <strong>Dein Durchschnitt: ${average.toFixed(2).replace(".", ",")}</strong>
          <p>${values.length} Note(n) berücksichtigt.</p>
        </div>
      `;
    });
  }

  /* =======================================================
     FOCUS TIMER
     ======================================================= */

  function openTimer() {
    stopTimer();

    openModal("Fokus-Timer", `
      <div style="text-align:center;padding:18px 0">
        <div id="timerDisplay" style="font-family:Manrope;font-size:58px;font-weight:800;letter-spacing:-3px">25:00</div>
        <p class="muted-text">Konzentriere dich auf eine Sache.</p>
      </div>
      <label for="timerMinutes">Dauer in Minuten</label>
      <input id="timerMinutes" type="number" min="1" max="180" value="25">
      <div class="button-row">
        <button class="primary-button" id="timerStart">Start</button>
        <button class="secondary-button" id="timerPause">Pause</button>
        <button class="secondary-button" id="timerReset">Reset</button>
      </div>
    `);

    $("#timerStart").addEventListener("click", startTimer);
    $("#timerPause").addEventListener("click", stopTimer);
    $("#timerReset").addEventListener("click", resetTimer);

    $("#timerMinutes").addEventListener("change", () => {
      if (timerRunning) return;

      const minutes = Number($("#timerMinutes").value);
      if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) return;

      timerRemaining = Math.round(minutes * 60);
      updateTimerDisplay();
    });

    updateTimerDisplay();
  }

  function updateTimerDisplay() {
    const minutes = Math.floor(timerRemaining / 60);
    const seconds = timerRemaining % 60;
    setText("#timerDisplay", `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`);
  }

  function startTimer() {
    if (timerRunning || !activeModal) return;

    timerRunning = true;

    timerInterval = window.setInterval(() => {
      timerRemaining = Math.max(0, timerRemaining - 1);
      updateTimerDisplay();

      if (timerRemaining <= 0) {
        stopTimer();
        toast("Deine Lernzeit ist vorbei!", "success");
      }
    }, 1000);
  }

  function stopTimer() {
    timerRunning = false;
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function resetTimer() {
    stopTimer();

    const minutes = Number($("#timerMinutes")?.value || 25);
    timerRemaining = Math.max(1, Math.min(180, minutes)) * 60;
    updateTimerDisplay();
  }

  /* =======================================================
     TEXT TOOLS
     ======================================================= */

  function openTextTool(mode) {
    const configs = {
      text: {
        title: "Text-Werkstatt",
        label: "Dein Text",
        placeholder: "Text hier einfügen …"
      },
      simplify: {
        title: "Text vereinfachen",
        label: "Text zum Vereinfachen",
        placeholder: "Füge deinen Text ein …"
      }
    };

    const config = configs[mode] || configs.text;

    openModal(config.title, `
      <label for="textInput">${config.label}</label>
      <textarea id="textInput" placeholder="${config.placeholder}"></textarea>
      <div class="button-row">
        <button class="primary-button" id="processText">${mode === "simplify" ? "Vereinfachen" : "Analysieren"}</button>
        <button class="secondary-button" id="copyTextResult">Kopieren</button>
      </div>
      <div id="textResult"></div>
    `);

    $("#processText").addEventListener("click", () => {
      const text = $("#textInput").value.trim();

      if (!text) {
        toast("Bitte einen Text eingeben.", "error");
        return;
      }

      let result;

      if (mode === "simplify") {
        result = simplifyText(text);
      } else {
        const words = text.match(/\b[\p{L}\p{N}]+\b/gu) || [];
        const sentences = text.split(/[.!?]+/).filter(part => part.trim());
        result = `Wörter: ${words.length}\nZeichen: ${text.length}\nSätze: ${sentences.length}\n\n${text}`;
      }

      $("#textResult").innerHTML = `<div class="result-box" id="textOutput">${escapeHTML(result)}</div>`;
    });

    $("#copyTextResult").addEventListener("click", async () => {
      const output = $("#textOutput");
      if (!output) return toast("Erstelle zuerst ein Ergebnis.", "error");
      await copyText(output.textContent);
    });
  }

  function simplifyText(text) {
    const replacements = [
      [/\baufgrund der Tatsache, dass\b/gi, "weil"],
      [/\bin der Lage sein\b/gi, "können"],
      [/\bzur Durchführung bringen\b/gi, "durchführen"],
      [/\beine Entscheidung treffen\b/gi, "entscheiden"],
      [/\bim Hinblick auf\b/gi, "für"],
      [/\bunter Berücksichtigung\b/gi, "mit"],
      [/\bdes Weiteren\b/gi, "außerdem"],
      [/\bfolglich\b/gi, "deshalb"],
      [/\bjedoch\b/gi, "aber"],
      [/\bbeziehungsweise\b/gi, "oder"]
    ];

    let result = text;
    replacements.forEach(([pattern, replacement]) => {
      result = result.replace(pattern, replacement);
    });

    return result;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast("In die Zwischenablage kopiert.");
    } catch (error) {
      toast("Kopieren ist in diesem Browser nicht verfügbar.", "error");
    }
  }

  /* =======================================================
     TEACHER TOOLS
     ======================================================= */

  function openWorksheet() {
    openModal("Arbeitsblatt-Generator", `
      <p class="muted-text">Erstelle ein strukturiertes Arbeitsblatt als Textvorlage.</p>
      <label for="worksheetSubject">Fach</label>
      <input id="worksheetSubject" placeholder="z. B. Mathematik">
      <label for="worksheetTopic">Thema</label>
      <input id="worksheetTopic" placeholder="z. B. Bruchrechnung">
      <label for="worksheetLevel">Klassenstufe</label>
      <input id="worksheetLevel" placeholder="z. B. Klasse 7">
      <label for="worksheetCount">Anzahl der Aufgaben</label>
      <input id="worksheetCount" type="number" min="1" max="20" value="5">
      <button class="primary-button" id="generateWorksheet">Arbeitsblatt erstellen</button>
      <div id="worksheetResult"></div>
    `);

    $("#generateWorksheet").addEventListener("click", () => {
      const subject = $("#worksheetSubject").value.trim();
      const topic = $("#worksheetTopic").value.trim();
      const level = $("#worksheetLevel").value.trim();
      const count = Math.max(1, Math.min(20, Number($("#worksheetCount").value) || 5));

      if (!subject || !topic || !level) {
        toast("Bitte Fach, Thema und Klassenstufe angeben.", "error");
        return;
      }

      const result = [
        `ARBEITSBLATT: ${subject}`,
        `Thema: ${topic}`,
        `Klasse: ${level}`,
        "",
        "Name: ____________________   Datum: ______________",
        "",
        ...Array.from({ length: count }, (_, index) =>
          `${index + 1}. ${createExercisePrompt(subject, topic)}\n\nAntwort: __________________________________\n`
        )
      ].join("\n");

      showGeneratedResult("worksheetResult", result, "Arbeitsblatt");
    });
  }

  function createExercisePrompt(subject, topic) {
    const templates = [
      `Erkläre die wichtigsten Grundlagen von "${topic}".`,
      `Nenne drei wichtige Merkmale von "${topic}".`,
      `Gib ein eigenes Beispiel zum Thema "${topic}".`,
      `Welche Fehler sollte man bei "${topic}" vermeiden?`,
      `Fasse die wichtigsten Erkenntnisse zu "${topic}" zusammen.`
    ];

    return `${templates[Math.floor(Math.random() * templates.length)]} (${subject})`;
  }

  function openTeacherQuiz() {
    openModal("Test-Generator", `
      <p class="muted-text">Erstelle eine Testvorlage mit Fragen und Bewertungshinweisen.</p>
      <label for="testSubject">Fach</label>
      <input id="testSubject" placeholder="z. B. Biologie">
      <label for="testTopic">Thema</label>
      <input id="testTopic" placeholder="z. B. Ökosystem Wald">
      <label for="testLevel">Klasse</label>
      <input id="testLevel" placeholder="z. B. Klasse 8">
      <button class="primary-button" id="generateTest">Testvorlage erstellen</button>
      <div id="testResult"></div>
    `);

    $("#generateTest").addEventListener("click", () => {
      const subject = $("#testSubject").value.trim();
      const topic = $("#testTopic").value.trim();
      const level = $("#testLevel").value.trim();

      if (!subject || !topic || !level) {
        toast("Bitte alle Felder ausfüllen.", "error");
        return;
      }

      const result = [
        `WISSENSTEST – ${subject}`,
        `Thema: ${topic}`,
        `Klasse: ${level}`,
        "",
        "Name: _____________________ Datum: _____________",
        "",
        "Teil A – Grundlagen",
        `1. Erkläre den Begriff "${topic}".`,
        "2. Nenne drei wichtige Eigenschaften.",
        "",
        "Teil B – Anwendung",
        `3. Beschreibe ein Beispiel aus dem Alltag, das mit "${topic}" zusammenhängt.`,
        "4. Wende dein Wissen auf eine neue Situation an.",
        "",
        "Teil C – Reflexion",
        "5. Welche Erkenntnis findest du besonders wichtig? Begründe deine Antwort.",
        "",
        "Bewertung: Punkte und Notenschlüssel durch die Lehrkraft festlegen."
      ].join("\n");

      showGeneratedResult("testResult", result, "Testvorlage");
    });
  }

  function openLessonPlanner() {
    openModal("Stundenplaner", `
      <p class="muted-text">Strukturiere eine Unterrichtsstunde in sinnvolle Phasen.</p>
      <label for="lessonSubject">Fach und Thema</label>
      <input id="lessonSubject" placeholder="z. B. Geschichte – Industrialisierung">
      <label for="lessonDuration">Dauer in Minuten</label>
      <input id="lessonDuration" type="number" min="15" max="180" value="45">
      <label for="lessonGoal">Lernziel</label>
      <textarea id="lessonGoal" placeholder="Was sollen die Schüler am Ende können?"></textarea>
      <button class="primary-button" id="generateLesson">Stundenstruktur erstellen</button>
      <div id="lessonResult"></div>
    `);

    $("#generateLesson").addEventListener("click", () => {
      const subject = $("#lessonSubject").value.trim();
      const duration = Math.max(15, Math.min(180, Number($("#lessonDuration").value) || 45));
      const goal = $("#lessonGoal").value.trim();

      if (!subject || !goal) {
        toast("Bitte Thema und Lernziel eingeben.", "error");
        return;
      }

      const phases = [
        ["Einstieg", 0.15, "Vorwissen aktivieren und Interesse wecken."],
        ["Erarbeitung", 0.4, "Neuen Inhalt erarbeiten und zentrale Begriffe klären."],
        ["Übung", 0.3, "Das Gelernte selbstständig anwenden."],
        ["Sicherung", 0.15, "Ergebnisse zusammenfassen und Lernziel überprüfen."]
      ];

      let elapsed = 0;

      const lines = [
        `UNTERRICHTSPLAN: ${subject}`,
        `Gesamtdauer: ${duration} Minuten`,
        `Lernziel: ${goal}`,
        ""
      ];

      phases.forEach(([name, share, description], index) => {
        const minutes = index === phases.length - 1
          ? duration - elapsed
          : Math.round(duration * share);

        lines.push(`${elapsed}–${elapsed + minutes} Min. | ${name}`);
        lines.push(description);
        lines.push("");
        elapsed += minutes;
      });

      lines.push("Materialien und Differenzierung: vor der Stunde ergänzen.");
      showGeneratedResult("lessonResult", lines.join("\n"), "Unterrichtsplan");
    });
  }

  function showGeneratedResult(containerId, result, type) {
    const container = $(`#${containerId}`);
    if (!container) return;

    const box = document.createElement("div");
    box.className = "result-box";
    box.textContent = result;

    const saveButton = document.createElement("button");
    saveButton.className = "secondary-button";
    saveButton.textContent = "In Sammlung speichern";

    saveButton.addEventListener("click", () => {
      addToLibrary(type, `${type} – ${new Date().toLocaleDateString("de-DE")}`, result);
    });

    const copyButton = document.createElement("button");
    copyButton.className = "secondary-button";
    copyButton.textContent = "Kopieren";
    copyButton.addEventListener("click", () => copyText(result));

    container.replaceChildren(box, saveButton, copyButton);
  }

  /* =======================================================
     GENERAL TOOL REGISTRY
     ======================================================= */

  const tools = [
    { id: "flashcards", name: "Lernkarten", category: "learning", icon: "▤", description: "Erstelle eigene Karteikarten und wiederhole dein Wissen." },
    { id: "quiz", name: "Quiz-Studio", category: "learning", icon: "?", description: "Erstelle Fragen und teste dein Wissen." },
    { id: "planner", name: "Lernplaner", category: "learning", icon: "▦", description: "Organisiere deine Lernziele und Aufgaben." },
    { id: "grade", name: "Notenrechner", category: "math", icon: "%", description: "Berechne deinen Notendurchschnitt." },
    { id: "timer", name: "Fokus-Timer", category: "time", icon: "◷", description: "Arbeite mit konzentrierten Lernphasen." },
    { id: "text", name: "Text-Werkstatt", category: "writing", icon: "Aa", description: "Analysiere Wortzahl, Zeichen und Sätze." },
    { id: "simplify", name: "Text vereinfachen", category: "writing", icon: "✎", description: "Ersetze einige komplizierte Formulierungen." },
    { id: "worksheet", name: "Arbeitsblatt-Generator", category: "learning", icon: "▧", description: "Erstelle eine einfache Aufgaben-Vorlage." },
    { id: "teacherquiz", name: "Test-Generator", category: "learning", icon: "?", description: "Erstelle eine Test-Vorlage für den Unterricht." },
    { id: "lesson", name: "Stundenplaner", category: "time", icon: "▦", description: "Strukturiere eine Unterrichtsstunde." },
    { id: "calculator", name: "Taschenrechner", category: "math", icon: "＋", description: "Rechne direkt im Browser." },
    { id: "percentage", name: "Prozentrechner", category: "math", icon: "%", description: "Berechne Prozentwerte und Anteile." },
    { id: "average", name: "Durchschnitt", category: "math", icon: "∑", description: "Berechne den Durchschnitt mehrerer Zahlen." },
    { id: "wordcount", name: "Wortzähler", category: "writing", icon: "Aa", description: "Zähle Wörter und Zeichen in einem Text." },
    { id: "case", name: "Groß-/Kleinschreibung", category: "writing", icon: "Ab", description: "Ändere die Schreibweise eines Textes." },
    { id: "password", name: "Passwort-Generator", category: "other", icon: "⌑", description: "Erstelle ein zufälliges Passwort." },
    { id: "random", name: "Zufallszahl", category: "other", icon: "⚄", description: "Ziehe eine zufällige Zahl aus einem Bereich." },
    { id: "dice", name: "Würfel", category: "other", icon: "⚄", description: "Würfle mit einem virtuellen Würfel." },
    { id: "date", name: "Tage-Rechner", category: "time", icon: "▦", description: "Berechne die Tage zwischen zwei Daten." },
    { id: "countdown", name: "Countdown", category: "time", icon: "◷", description: "Berechne die Zeit bis zu einem Datum." }
  ];

  function renderTools() {
    const grid = $("#toolsGrid");
    if (!grid) return;

    const search = ($("#toolSearch")?.value || "").trim().toLowerCase();
    const category = $("#toolCategory")?.value || "all";

    const filtered = tools.filter(tool => {
      const matchesSearch = `${tool.name} ${tool.description}`.toLowerCase().includes(search);
      const matchesCategory = category === "all" || tool.category === category;
      return matchesSearch && matchesCategory;
    });

    grid.innerHTML = "";

    filtered.forEach(tool => {
      const button = document.createElement("button");
      button.className = "tool-card";
      button.dataset.tool = tool.id;

      const icon = document.createElement("span");
      icon.className = "tool-card-icon";
      icon.textContent = tool.icon;

      const title = document.createElement("strong");
      title.textContent = tool.name;

      const description = document.createElement("p");
      description.textContent = tool.description;

      const footer = document.createElement("span");
      footer.textContent = "Werkzeug öffnen →";

      button.append(icon, title, description, footer);
      grid.appendChild(button);
    });

    const empty = $("#toolsEmpty");
    if (empty) empty.hidden = filtered.length > 0;
  }

  function bindToolSearch() {
    $("#toolSearch")?.addEventListener("input", renderTools);
    $("#toolCategory")?.addEventListener("change", renderTools);
  }

  /* =======================================================
     BASIC TOOLS
     ======================================================= */

  function openCalculator() {
    openModal("Taschenrechner", `
      <label for="calcInput">Rechnung eingeben</label>
      <input id="calcInput" inputmode="decimal" placeholder="z. B. (25 + 15) * 2">
      <button class="primary-button" id="calcButton">Berechnen</button>
      <div id="calcResult"></div>
      <p class="muted-text">Erlaubt: Zahlen, +, -, *, /, Klammern und Dezimalzahlen.</p>
    `);

    $("#calcButton").addEventListener("click", () => {
      const expression = $("#calcInput").value.trim();

      if (!expression || !/^[\d+\-*/().,\s]+$/.test(expression)) {
        toast("Bitte eine gültige Rechnung eingeben.", "error");
        return;
      }

      try {
        const normalized = expression.replace(/,/g, ".");
        const result = Function(`"use strict"; return (${normalized})`)();

        if (!Number.isFinite(result)) throw new Error("Ungültiges Ergebnis");

        $("#calcResult").innerHTML = `<div class="result-box">Ergebnis: ${escapeHTML(result)}</div>`;
      } catch {
        toast("Diese Rechnung konnte nicht berechnet werden.", "error");
      }
    });
  }

  function openPercentage() {
    openModal("Prozentrechner", `
      <label for="percentBase">Grundwert</label>
      <input id="percentBase" type="number" placeholder="z. B. 200">
      <label for="percentRate">Prozent</label>
      <input id="percentRate" type="number" placeholder="z. B. 15">
      <button class="primary-button" id="percentCalculate">Berechnen</button>
      <div id="percentResult"></div>
    `);

    $("#percentCalculate").addEventListener("click", () => {
      const base = Number($("#percentBase").value);
      const rate = Number($("#percentRate").value);

      if (!Number.isFinite(base) || !Number.isFinite(rate)) {
        toast("Bitte beide Werte eingeben.", "error");
        return;
      }

      const result = base * rate / 100;
      $("#percentResult").innerHTML = `<div class="result-box">${rate}% von ${base} = ${result}</div>`;
    });
  }

  function openAverage() {
    openModal("Durchschnittsrechner", `
      <label for="averageValues">Zahlen eingeben</label>
      <input id="averageValues" placeholder="z. B. 12, 15, 18, 20">
      <button class="primary-button" id="averageCalculate">Durchschnitt berechnen</button>
      <div id="averageResult"></div>
    `);

    $("#averageCalculate").addEventListener("click", () => {
      const numbers = $("#averageValues").value
        .split(/[;, ]+/)
        .map(Number)
        .filter(Number.isFinite);

      if (!numbers.length) {
        toast("Bitte gültige Zahlen eingeben.", "error");
        return;
      }

      const result = numbers.reduce((a, b) => a + b, 0) / numbers.length;
      $("#averageResult").innerHTML = `<div class="result-box">Durchschnitt: ${result.toFixed(2)}</div>`;
    });
  }

  function openWordCount() {
    openModal("Wortzähler", `
      <label for="wordInput">Dein Text</label>
      <textarea id="wordInput" placeholder="Text hier einfügen …"></textarea>
      <div class="result-box" id="wordStats">0 Wörter · 0 Zeichen · 0 Sätze</div>
    `);

    $("#wordInput").addEventListener("input", () => {
      const value = $("#wordInput").value;
      const words = value.trim() ? value.trim().split(/\s+/).length : 0;
      const sentences = value.split(/[.!?]+/).filter(s => s.trim()).length;

      setText("#wordStats", `${words} Wörter · ${value.length} Zeichen · ${sentences} Sätze`);
    });
  }

  function openCaseConverter() {
    openModal("Schreibweise ändern", `
      <label for="caseInput">Text</label>
      <textarea id="caseInput" placeholder="Dein Text …"></textarea>
      <div class="button-row">
        <button class="secondary-button" data-case="upper">GROSS</button>
        <button class="secondary-button" data-case="lower">klein</button>
        <button class="secondary-button" data-case="title">Titel</button>
      </div>
      <label for="caseResult">Ergebnis</label>
      <textarea id="caseResult" readonly></textarea>
      <button class="primary-button" id="copyCase">Ergebnis kopieren</button>
    `);

    $$("[data-case]").forEach(button => {
      button.addEventListener("click", () => {
        const value = $("#caseInput").value;
        const mode = button.dataset.case;

        let result = value;

        if (mode === "upper") result = value.toLocaleUpperCase("de-DE");
        if (mode === "lower") result = value.toLocaleLowerCase("de-DE");
        if (mode === "title") {
          result = value.toLocaleLowerCase("de-DE").replace(/(^|[\s.!?])\p{L}/gu, match => match.toLocaleUpperCase("de-DE"));
        }

        $("#caseResult").value = result;
      });
    });

    $("#copyCase").addEventListener("click", () => copyText($("#caseResult").value));
  }

  function openPassword() {
    openModal("Passwort-Generator", `
      <label for="passwordLength">Passwortlänge</label>
      <input id="passwordLength" type="number" min="8" max="64" value="18">
      <label><input id="passwordSymbols" type="checkbox" checked> Sonderzeichen verwenden</label>
      <button class="primary-button" id="makePassword">Passwort erzeugen</button>
      <div id="passwordResult"></div>
    `);

    $("#makePassword").addEventListener("click", () => {
      const length = Math.max(8, Math.min(64, Number($("#passwordLength").value) || 18));
      const symbols = $("#passwordSymbols").checked;
      const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" + (symbols ? "!@#$%&*+-_?" : "");

      const random = new Uint32Array(length);
      crypto.getRandomValues(random);

      const password = Array.from(random, value => chars[value % chars.length]).join("");

      $("#passwordResult").innerHTML = `
        <div class="result-box" id="generatedPassword">${escapeHTML(password)}</div>
        <button class="secondary-button" id="copyPassword">Passwort kopieren</button>
      `;

      $("#copyPassword").addEventListener("click", () => copyText(password));
    });
  }

  function openRandom() {
    openModal("Zufallszahl", `
      <label for="randomMin">Minimum</label>
      <input id="randomMin" type="number" value="1">
      <label for="randomMax">Maximum</label>
      <input id="randomMax" type="number" value="100">
      <button class="primary-button" id="generateRandom">Zahl ziehen</button>
      <div id="randomResult"></div>
    `);

    $("#generateRandom").addEventListener("click", () => {
      const min = Math.ceil(Number($("#randomMin").value));
      const max = Math.floor(Number($("#randomMax").value));

      if (!Number.isFinite(min) || !Number.isFinite(max) || max < min || max - min > 1000000000) {
        toast("Bitte einen gültigen Zahlenbereich eingeben.", "error");
        return;
      }

      const result = Math.floor(Math.random() * (max - min + 1)) + min;
      $("#randomResult").innerHTML = `<div class="result-box" style="font-size:30px;text-align:center">${result}</div>`;
    });
  }

  function openDice() {
    openModal("Würfel", `
      <div style="text-align:center">
        <div id="diceResult" style="font-size:90px;padding:25px">⚄</div>
        <button class="primary-button" id="rollDice">Würfeln</button>
      </div>
    `);

    $("#rollDice").addEventListener("click", () => {
      const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
      const result = Math.floor(Math.random() * 6);
      setText("#diceResult", faces[result]);
      toast(`Du hast eine ${result + 1} gewürfelt.`);
    });
  }

  function openDateCalculator() {
    openModal("Tage-Rechner", `
      <label for="dateStart">Startdatum</label>
      <input id="dateStart" type="date">
      <label for="dateEnd">Enddatum</label>
      <input id="dateEnd" type="date">
      <button class="primary-button" id="calculateDays">Tage berechnen</button>
      <div id="dateResult"></div>
    `);

    $("#calculateDays").addEventListener("click", () => {
      const start = $("#dateStart").value;
      const end = $("#dateEnd").value;

      if (!start || !end) {
        toast("Bitte beide Daten auswählen.", "error");
        return;
      }

      const first = new Date(`${start}T12:00:00`);
      const second = new Date(`${end}T12:00:00`);
      const days = Math.round(Math.abs(second - first) / 86400000);

      $("#dateResult").innerHTML = `<div class="result-box">${days} Tage Unterschied.</div>`;
    });
  }

  function openCountdown() {
    openModal("Countdown", `
      <label for="countdownDate">Zieldatum</label>
      <input id="countdownDate" type="datetime-local">
      <button class="primary-button" id="calculateCountdown">Countdown berechnen</button>
      <div id="countdownResult"></div>
    `);

    $("#calculateCountdown").addEventListener("click", () => {
      const value = $("#countdownDate").value;
      if (!value) {
        toast("Bitte ein Datum auswählen.", "error");
        return;
      }

      const target = new Date(value).getTime();
      const diff = target - Date.now();

      if (!Number.isFinite(target)) {
        toast("Ungültiges Datum.", "error");
        return;
      }

      if (diff < 0) {
        $("#countdownResult").innerHTML = '<div class="result-box">Dieses Datum liegt bereits in der Vergangenheit.</div>';
        return;
      }

      const days = Math.floor(diff / 86400000);
      const hours = Math.floor(diff % 86400000 / 3600000);
      const minutes = Math.floor(diff % 3600000 / 60000);

      $("#countdownResult").innerHTML = `<div class="result-box">${days} Tage, ${hours} Stunden und ${minutes} Minuten.</div>`;
    });
  }

  /* =======================================================
     TOOL ROUTER
     ======================================================= */

  function openTool(id) {
    const handlers = {
      flashcards: openFlashcards,
      quiz: openQuiz,
      planner: openPlanner,
      grade: openGradeCalculator,
      timer: openTimer,
      text: () => openTextTool("text"),
      simplify: () => openTextTool("simplify"),
      worksheet: openWorksheet,
      teacherquiz: openTeacherQuiz,
      lesson: openLessonPlanner,
      calculator: openCalculator,
      percentage: openPercentage,
      average: openAverage,
      wordcount: openWordCount,
      case: openCaseConverter,
      password: openPassword,
      random: openRandom,
      dice: openDice,
      date: openDateCalculator,
      countdown: openCountdown
    };

    const handler = handlers[id];

    if (!handler) {
      toast("Dieses Werkzeug ist noch nicht verfügbar.", "error");
      return;
    }

    handler();
  }

  /* =======================================================
     AI CONNECTION
     ======================================================= */

  async function sendChatMessage(event) {
    event.preventDefault();

    const input = $("#chatInput");
    const messages = $("#chatMessages");
    const message = input?.value.trim();

    if (!message || !messages) return;

    appendChatMessage("user", message);
    input.value = "";

    appendChatMessage("assistant", "Die KI-Verbindung ist noch nicht eingerichtet. Für echte KI-Antworten muss zuerst ein sicherer Server-Endpunkt verbunden werden.");

    setText("#aiStatus", "Backend noch nicht verbunden");
  }

  function appendChatMessage(role, text) {
    const messages = $("#chatMessages");
    if (!messages) return;

    const article = document.createElement("div");
    article.className = "assistant-message";

    const avatar = document.createElement("span");
    avatar.className = "message-avatar";
    avatar.textContent = role === "user" ? "L" : "✦";

    const body = document.createElement("div");
    const strong = document.createElement("strong");
    strong.textContent = role === "user" ? "Du" : "Lernwerk Assistent";

    const paragraph = document.createElement("p");
    paragraph.textContent = text;

    body.append(strong, paragraph);
    article.append(avatar, body);
    messages.appendChild(article);

    messages.scrollTop = messages.scrollHeight;
  }

  function bindChat() {
    $("#chatForm")?.addEventListener("submit", sendChatMessage);
  }

  /* =======================================================
     INITIALIZATION
     ======================================================= */

  function init() {
    bindNavigation();
    initTheme();
    initDashboard();
    bindToolSearch();
    bindChat();
    renderTools();
    updateProgress();

    window.addEventListener("beforeunload", stopTimer);

    console.info("Lernwerk erfolgreich initialisiert.");
  }

  return {
    init,
    navigate,
    openTool,
    saveData
  };
})();

document.addEventListener("DOMContentLoaded", Lernwerk.init);
