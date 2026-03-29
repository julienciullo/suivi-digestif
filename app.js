const STORAGE_KEY = "digestive-tracker-data-v1";
const ASSOCIATION_WINDOW_HOURS = 24;
const FILE_HANDLE_DB = "digestive-tracker-file-handle";
const FILE_HANDLE_STORE = "handles";
const FILE_HANDLE_KEY = "linked-save-file";
const MERGE_STRATEGY_REPLACE = "replace";
const MERGE_STRATEGY_MERGE = "merge";

const OPTIONS = {
  entryTypes: ["repas", "collation", "symptome", "crise"],
  foodCategories: [
    "aucun",
    "cafe",
    "lactose",
    "gluten",
    "sans gluten",
    "pate sans gluten",
    "riz",
    "oignon/ail",
    "alcool",
    "aliment gras",
    "FODMAP eleve",
    "epice",
    "sucre",
  ],
  sleepQualities: ["bon", "moyen", "mauvais"],
  symptomTypes: [
    "aucun",
    "ballonnement",
    "douleur abdominale",
    "crampes",
    "diarrhee",
    "constipation",
    "gaz",
    "crise digestive",
  ],
};

const SAMPLE_DATA = [
  {
    id: crypto.randomUUID(),
    date: "2026-03-24",
    time: "08:15",
    entryType: "repas",
    description: "Petit-dejeuner avec cafe, tartines beurre et confiture",
    foodCategory: "cafe",
    stressLevel: 4,
    sleepQuality: "moyen",
    symptomType: "aucun",
    symptomIntensity: 0,
    duration: "",
    notes: "Matinee chargee au travail.",
    createdAt: "2026-03-24T08:15:00",
  },
  {
    id: crypto.randomUUID(),
    date: "2026-03-24",
    time: "11:10",
    entryType: "symptome",
    description: "Ballonnements apres le cafe du matin",
    foodCategory: "cafe",
    stressLevel: 5,
    sleepQuality: "moyen",
    symptomType: "ballonnement",
    symptomIntensity: 5,
    duration: "2h",
    notes: "Sensation de pression abdominale.",
    createdAt: "2026-03-24T11:10:00",
  },
  {
    id: crypto.randomUUID(),
    date: "2026-03-25",
    time: "13:05",
    entryType: "repas",
    description: "Dejeuner pizza fromage et salade",
    foodCategory: "lactose",
    stressLevel: 3,
    sleepQuality: "bon",
    symptomType: "aucun",
    symptomIntensity: 0,
    duration: "",
    notes: "Repas pris rapidement.",
    createdAt: "2026-03-25T13:05:00",
  },
  {
    id: crypto.randomUUID(),
    date: "2026-03-25",
    time: "17:40",
    entryType: "crise",
    description: "Crampes et diarrhee en fin d'apres-midi",
    foodCategory: "lactose",
    stressLevel: 6,
    sleepQuality: "bon",
    symptomType: "crise digestive",
    symptomIntensity: 8,
    duration: "1h20",
    notes: "Besoin urgent d'aller aux toilettes.",
    createdAt: "2026-03-25T17:40:00",
  },
  {
    id: crypto.randomUUID(),
    date: "2026-03-26",
    time: "20:10",
    entryType: "repas",
    description: "Diner plat epice avec ail et oignons",
    foodCategory: "oignon/ail",
    stressLevel: 2,
    sleepQuality: "bon",
    symptomType: "aucun",
    symptomIntensity: 0,
    duration: "",
    notes: "Repas au restaurant.",
    createdAt: "2026-03-26T20:10:00",
  },
  {
    id: crypto.randomUUID(),
    date: "2026-03-27",
    time: "07:30",
    entryType: "symptome",
    description: "Douleur abdominale au reveil",
    foodCategory: "oignon/ail",
    stressLevel: 4,
    sleepQuality: "mauvais",
    symptomType: "douleur abdominale",
    symptomIntensity: 6,
    duration: "45 min",
    notes: "Sommeil fragmente.",
    createdAt: "2026-03-27T07:30:00",
  },
  {
    id: crypto.randomUUID(),
    date: "2026-03-28",
    time: "16:20",
    entryType: "collation",
    description: "Biscuits et boisson sucree",
    foodCategory: "sucre",
    stressLevel: 5,
    sleepQuality: "moyen",
    symptomType: "aucun",
    symptomIntensity: 0,
    duration: "",
    notes: "Fatigue en milieu d'apres-midi.",
    createdAt: "2026-03-28T16:20:00",
  },
  {
    id: crypto.randomUUID(),
    date: "2026-03-28",
    time: "21:00",
    entryType: "symptome",
    description: "Gaz et inconfort digestif leger",
    foodCategory: "sucre",
    stressLevel: 3,
    sleepQuality: "moyen",
    symptomType: "gaz",
    symptomIntensity: 3,
    duration: "1h",
    notes: "Supportable mais notable.",
    createdAt: "2026-03-28T21:00:00",
  },
];

const state = {
  entries: [],
  filters: {
    sortOrder: "desc",
    type: "all",
    category: "all",
    intensity: "0",
    search: "",
  },
  editingId: null,
  linkedFileHandle: null,
  deferredInstallPrompt: null,
  formSelections: {
    foodCategories: ["aucun"],
    symptomTypes: ["aucun"],
  },
  lastScrollY: 0,
};

const elements = {
  entryForm: document.querySelector("#entryForm"),
  cancelEditBtn: document.querySelector("#cancelEditBtn"),
  resetFormBtn: document.querySelector("#resetFormBtn"),
  formTitle: document.querySelector("#formTitle"),
  tabButtons: document.querySelectorAll(".tab-button"),
  bottomNavButtons: document.querySelectorAll(".bottom-nav-button"),
  tabPanels: document.querySelectorAll(".tab-panel"),
  journalList: document.querySelector("#journalList"),
  journalCount: document.querySelector("#journalCount"),
  topTriggers: document.querySelector("#topTriggers"),
  recentEntries: document.querySelector("#recentEntries"),
  analysisTableBody: document.querySelector("#analysisTableBody"),
  suspectRanking: document.querySelector("#suspectRanking"),
  correlationHighlights: document.querySelector("#correlationHighlights"),
  template: document.querySelector("#entryCardTemplate"),
  dailyDigestiveScore: document.querySelector("#dailyDigestiveScore"),
  dailyDigestiveHint: document.querySelector("#dailyDigestiveHint"),
  totalEntries: document.querySelector("#totalEntries"),
  totalCrises: document.querySelector("#totalCrises"),
  averageIntensity: document.querySelector("#averageIntensity"),
  weeklySummary: document.querySelector("#weeklySummary"),
  exportJsonBtn: document.querySelector("#exportJsonBtn"),
  exportCsvBtn: document.querySelector("#exportCsvBtn"),
  importJsonInput: document.querySelector("#importJsonInput"),
  resetDataBtn: document.querySelector("#resetDataBtn"),
  linkSaveFileBtn: document.querySelector("#linkSaveFileBtn"),
  linkedFileStatus: document.querySelector("#linkedFileStatus"),
  replaceFromJsonBtn: document.querySelector("#replaceFromJsonBtn"),
  installAppBtn: document.querySelector("#installAppBtn"),
  connectionStatus: document.querySelector("#connectionStatus"),
  sortOrder: document.querySelector("#sortOrder"),
  filterType: document.querySelector("#filterType"),
  filterCategory: document.querySelector("#filterCategory"),
  filterIntensity: document.querySelector("#filterIntensity"),
  searchText: document.querySelector("#searchText"),
  date: document.querySelector("#date"),
  time: document.querySelector("#time"),
  entryId: document.querySelector("#entryId"),
  entryType: document.querySelector("#entryType"),
  foodCategorySelector: document.querySelector("#foodCategorySelector"),
  sleepQuality: document.querySelector("#sleepQuality"),
  symptomTypeSelector: document.querySelector("#symptomTypeSelector"),
  description: document.querySelector("#description"),
  stressLevel: document.querySelector("#stressLevel"),
  stressValue: document.querySelector("#stressValue"),
  symptomIntensity: document.querySelector("#symptomIntensity"),
  intensityValue: document.querySelector("#intensityValue"),
  duration: document.querySelector("#duration"),
  notes: document.querySelector("#notes"),
  charts: {
    symptomTrend: document.querySelector("#symptomTrendChart"),
    crisisByDay: document.querySelector("#crisisByDayChart"),
    categoryFrequency: document.querySelector("#categoryFrequencyChart"),
    suspectScore: document.querySelector("#suspectScoreChart"),
  },
};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  populateSelects();
  bindEvents();
  loadEntries();
  await restoreLinkedFileHandle();
  await registerServiceWorker();
  setDefaultFormValues();
  renderAll();
  updateLinkedFileStatus();
  updateConnectionStatus();
}

function populateSelects() {
  fillSelect(elements.entryType, OPTIONS.entryTypes);
  fillSelect(elements.sleepQuality, OPTIONS.sleepQualities);
  fillSelect(elements.filterType, ["all", ...OPTIONS.entryTypes], true);
  fillSelect(elements.filterCategory, ["all", ...OPTIONS.foodCategories], true);
  fillSelect(elements.filterIntensity, ["0", "3", "5", "7", "9"], true);
  renderFormSelectors();
}

function fillSelect(select, values, includeLabels = false) {
  select.innerHTML = values
    .map((value) => {
      const label = includeLabels && value === "all" ? "Tous" : capitalize(value);
      return `<option value="${value}">${label}</option>`;
    })
    .join("");
}

function bindEvents() {
  bindIfPresent(elements.entryForm, "submit", handleSubmit);
  bindIfPresent(elements.entryForm, "reset", handleFormReset);
  bindIfPresent(elements.cancelEditBtn, "click", resetFormState);

  bindIfPresent(elements.stressLevel, "input", () => {
    elements.stressValue.textContent = elements.stressLevel.value;
  });

  bindIfPresent(elements.symptomIntensity, "input", () => {
    elements.intensityValue.textContent = elements.symptomIntensity.value;
  });

  bindIfPresent(elements.sortOrder, "change", updateFilters);
  bindIfPresent(elements.filterType, "change", updateFilters);
  bindIfPresent(elements.filterCategory, "change", updateFilters);
  bindIfPresent(elements.filterIntensity, "change", updateFilters);
  bindIfPresent(elements.searchText, "input", updateFilters);

  bindIfPresent(elements.exportJsonBtn, "click", exportJson);
  bindIfPresent(elements.exportCsvBtn, "click", exportCsv);
  bindIfPresent(elements.importJsonInput, "change", handleJsonImportSelection);
  bindIfPresent(elements.resetDataBtn, "click", resetData);
  bindIfPresent(elements.linkSaveFileBtn, "click", linkSaveFile);
  bindIfPresent(elements.replaceFromJsonBtn, "click", triggerReplaceImport);
  bindIfPresent(elements.installAppBtn, "click", installApp);
  bindIfPresent(elements.foodCategorySelector, "click", handleFoodCategorySelection);
  bindIfPresent(elements.symptomTypeSelector, "click", handleSymptomTypeSelection);

  window.addEventListener("online", updateConnectionStatus);
  window.addEventListener("offline", updateConnectionStatus);
  window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  window.addEventListener("appinstalled", handleAppInstalled);
  window.addEventListener("scroll", handleTabBarScroll, { passive: true });

  elements.tabButtons.forEach((button) => {
    button.addEventListener("click", () => activateTab(button.dataset.tab));
  });

  elements.bottomNavButtons.forEach((button) => {
    button.addEventListener("click", () => activateTab(button.dataset.tab));
  });

  bindIfPresent(elements.journalList, "click", handleJournalAction);
  bindIfPresent(elements.recentEntries, "click", handleJournalAction);
}

function loadEntries() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    state.entries = SAMPLE_DATA.map(normalizeEntry);
    void saveEntries();
    return;
  }

  try {
    const parsed = JSON.parse(raw);
    state.entries = Array.isArray(parsed.entries)
      ? parsed.entries.map(normalizeEntry)
      : SAMPLE_DATA.map(normalizeEntry);
  } catch (error) {
    console.error("Impossible de lire les donnees locales.", error);
    state.entries = SAMPLE_DATA.map(normalizeEntry);
    void saveEntries();
  }
}

async function saveEntries() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 1,
      exportedAt: new Date().toISOString(),
      entries: state.entries,
    })
  );

  await saveToLinkedFileIfPossible();
}

function setDefaultFormValues() {
  const now = new Date();
  elements.date.value = now.toISOString().slice(0, 10);
  elements.time.value = now.toTimeString().slice(0, 5);
  elements.stressValue.textContent = elements.stressLevel.value;
  elements.intensityValue.textContent = elements.symptomIntensity.value;
  state.formSelections.foodCategories = ["aucun"];
  state.formSelections.symptomTypes = ["aucun"];
  renderFormSelectors();
}

function handleSubmit(event) {
  event.preventDefault();

  const entry = getFormData();
  if (state.editingId) {
    state.entries = state.entries.map((item) => (item.id === state.editingId ? entry : item));
  } else {
    state.entries.push(entry);
  }

  void persistAndRender();
  resetFormState();
  activateTab("journal");
}

function handleFormReset() {
  window.setTimeout(() => {
    if (!state.editingId) {
      setDefaultFormValues();
    }
  }, 0);
}

function getFormData() {
  const existingEntry = state.editingId
    ? state.entries.find((item) => item.id === state.editingId)
    : null;
  const nowIso = new Date().toISOString();

  return {
    id: state.editingId || crypto.randomUUID(),
    date: elements.date.value,
    time: elements.time.value,
    entryType: elements.entryType.value,
    description: elements.description.value.trim(),
    foodCategories: [...state.formSelections.foodCategories],
    stressLevel: Number(elements.stressLevel.value),
    sleepQuality: elements.sleepQuality.value,
    symptomTypes: [...state.formSelections.symptomTypes],
    symptomIntensity: Number(elements.symptomIntensity.value),
    duration: elements.duration.value.trim(),
    notes: elements.notes.value.trim(),
    createdAt: existingEntry?.createdAt || nowIso,
    updatedAt: nowIso,
  };
}

function updateFilters() {
  state.filters = {
    sortOrder: elements.sortOrder.value,
    type: elements.filterType.value,
    category: elements.filterCategory.value,
    intensity: elements.filterIntensity.value,
    search: elements.searchText.value.trim().toLowerCase(),
  };
  renderJournal();
}

function handleJournalAction(event) {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const card = event.target.closest("[data-entry-id]");
  if (!card) {
    return;
  }

  const entryId = card.dataset.entryId;
  if (button.classList.contains("action-edit")) {
    editEntry(entryId);
  }
  if (button.classList.contains("action-duplicate")) {
    duplicateEntry(entryId);
  }
  if (button.classList.contains("action-delete")) {
    deleteEntry(entryId);
  }
}

function editEntry(entryId) {
  const entry = state.entries.find((item) => item.id === entryId);
  if (!entry) {
    return;
  }

  state.editingId = entryId;
  elements.entryId.value = entryId;
  elements.date.value = entry.date;
  elements.time.value = entry.time;
  elements.entryType.value = entry.entryType;
  elements.description.value = entry.description;
  state.formSelections.foodCategories = normalizeSelectionArray(entry.foodCategories, OPTIONS.foodCategories);
  elements.stressLevel.value = String(entry.stressLevel);
  elements.stressValue.textContent = String(entry.stressLevel);
  elements.sleepQuality.value = entry.sleepQuality;
  state.formSelections.symptomTypes = normalizeSelectionArray(entry.symptomTypes, OPTIONS.symptomTypes);
  elements.symptomIntensity.value = String(entry.symptomIntensity);
  elements.intensityValue.textContent = String(entry.symptomIntensity);
  elements.duration.value = entry.duration;
  elements.notes.value = entry.notes;
  renderFormSelectors();
  elements.formTitle.textContent = "Modifier l'entree";
  elements.cancelEditBtn.classList.remove("hidden");
  activateTab("entry");
}

function duplicateEntry(entryId) {
  const entry = state.entries.find((item) => item.id === entryId);
  if (!entry) {
    return;
  }

  const now = new Date();
  const duplicate = {
    ...entry,
    id: crypto.randomUUID(),
    date: now.toISOString().slice(0, 10),
    time: now.toTimeString().slice(0, 5),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
  state.entries.push(duplicate);
  void persistAndRender();
}

function deleteEntry(entryId) {
  const entry = state.entries.find((item) => item.id === entryId);
  if (!entry) {
    return;
  }

  const confirmed = window.confirm(`Supprimer cette entree : "${entry.description}" ?`);
  if (!confirmed) {
    return;
  }

  state.entries = state.entries.filter((item) => item.id !== entryId);
  void persistAndRender();
  if (state.editingId === entryId) {
    resetFormState();
  }
}

function resetData() {
  const confirmed = window.confirm(
    "Reinitialiser toutes les donnees locales et remettre les exemples de demonstration ?"
  );
  if (!confirmed) {
    return;
  }

  state.entries = SAMPLE_DATA.map(normalizeEntry);
  resetFormState();
  void persistAndRender();
}

function resetFormState() {
  state.editingId = null;
  elements.entryForm.reset();
  elements.formTitle.textContent = "Nouvelle entrée";
  elements.cancelEditBtn.classList.add("hidden");
  setDefaultFormValues();
}

function activateTab(tabId) {
  document.body.classList.remove("tabs-collapsed");
  elements.tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabId);
  });
  elements.bottomNavButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabId);
  });
  elements.tabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === tabId);
  });
}

async function persistAndRender() {
  await saveEntries();
  renderAll();
  updateLinkedFileStatus();
}

function renderAll() {
  renderDashboard();
  renderJournal();
  renderAnalysis();
  renderCharts();
}

function renderDashboard() {
  const sortedEntries = getSortedEntries(state.entries, "desc");
  const crises = state.entries.filter((entry) => entry.entryType === "crise");
  const symptomEntries = state.entries.filter((entry) => entry.symptomIntensity > 0);
  const averageIntensity = symptomEntries.length
    ? (
        symptomEntries.reduce((sum, entry) => sum + entry.symptomIntensity, 0) /
        symptomEntries.length
      ).toFixed(1)
    : "0.0";

  elements.totalEntries.textContent = String(state.entries.length);
  elements.totalCrises.textContent = String(crises.length);
  elements.averageIntensity.textContent = averageIntensity;
  elements.weeklySummary.textContent = buildWeeklySummary();

  renderTopTriggers();
  renderRecentEntries(sortedEntries.slice(0, 4));
  renderDailyDigestiveScore();
}

function buildWeeklySummary() {
  const today = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(today.getDate() - 6);
  const recent = state.entries.filter((entry) => {
    const date = new Date(`${entry.date}T${entry.time}`);
    return date >= weekAgo && date <= today;
  });

  const crises = recent.filter((entry) => entry.entryType === "crise").length;
  const avgStress = recent.length
    ? Math.round(recent.reduce((sum, entry) => sum + entry.stressLevel, 0) / recent.length)
    : 0;

  return `${recent.length} entrees / ${crises} crises / stress ${avgStress}/10`;
}

function renderTopTriggers() {
  const ranked = getAnalysisRows().slice(0, 4);
  if (!ranked.length) {
    elements.topTriggers.innerHTML = `<div class="empty-state">Pas assez de donnees pour l'instant.</div>`;
    return;
  }

  elements.topTriggers.innerHTML = ranked
    .map(
      (row, index) => `
        <article class="top-item">
          <strong>${index + 1}. ${capitalize(row.category)}</strong>
          <p>${row.symptomEvents} evenements, intensite moyenne ${row.averageIntensity.toFixed(
            1
          )}, suspicion ${row.suspicionScore.toFixed(2)}</p>
        </article>
      `
    )
    .join("");
}

function renderRecentEntries(entries) {
  if (!entries.length) {
    elements.recentEntries.innerHTML = `<div class="empty-state">Aucune entree recente.</div>`;
    return;
  }

  elements.recentEntries.innerHTML = "";
  entries.forEach((entry) => {
    elements.recentEntries.appendChild(createEntryCard(entry));
  });
}

function renderDailyDigestiveScore() {
  const today = new Date().toISOString().slice(0, 10);
  const todayEntries = state.entries.filter((entry) => entry.date === today);
  if (!todayEntries.length) {
    elements.dailyDigestiveScore.textContent = "--";
    elements.dailyDigestiveHint.textContent = "Aucune entree aujourd'hui.";
    return;
  }

  const symptomLoad = todayEntries.reduce((sum, entry) => sum + entry.symptomIntensity, 0);
  const crisisPenalty = todayEntries.filter((entry) => entry.entryType === "crise").length * 12;
  const stressLoad = todayEntries.reduce((sum, entry) => sum + entry.stressLevel, 0);
  const score = Math.max(0, Math.round(100 - symptomLoad * 4 - crisisPenalty - stressLoad * 1.2));

  elements.dailyDigestiveScore.textContent = `${score}/100`;
  elements.dailyDigestiveHint.textContent =
    score >= 75
      ? "Journee plutot stable."
      : score >= 45
        ? "Vigilance moderee sur les facteurs declenchants."
        : "Journee sensible: surveiller repas, stress et recuperation.";
}

function renderFormSelectors() {
  renderPillSelector(
    elements.foodCategorySelector,
    OPTIONS.foodCategories,
    state.formSelections.foodCategories,
    "food-category"
  );
  renderPillSelector(
    elements.symptomTypeSelector,
    OPTIONS.symptomTypes,
    state.formSelections.symptomTypes,
    "symptom-type"
  );
}

function renderPillSelector(container, options, selectedValues, groupName) {
  if (!container) {
    return;
  }

  container.innerHTML = options
    .map((option) => {
      const isActive = selectedValues.includes(option);
      const activeClass = isActive ? `active ${option === "aucun" ? "neutral-active" : ""}` : "";
      return `
        <button
          type="button"
          class="pill-option ${activeClass}"
          data-group="${groupName}"
          data-value="${option}"
          aria-pressed="${isActive}"
        >
          ${capitalize(option)}
        </button>
      `;
    })
    .join("");
}

function handleFoodCategorySelection(event) {
  const button = event.target.closest(".pill-option");
  if (!button) {
    return;
  }
  state.formSelections.foodCategories = toggleSelection(
    state.formSelections.foodCategories,
    button.dataset.value
  );
  renderFormSelectors();
}

function handleSymptomTypeSelection(event) {
  const button = event.target.closest(".pill-option");
  if (!button) {
    return;
  }
  state.formSelections.symptomTypes = toggleSelection(
    state.formSelections.symptomTypes,
    button.dataset.value
  );
  renderFormSelectors();
}

function toggleSelection(selectedValues, clickedValue) {
  if (clickedValue === "aucun") {
    return ["aucun"];
  }

  const nextValues = selectedValues.filter((value) => value !== "aucun");
  if (nextValues.includes(clickedValue)) {
    const filtered = nextValues.filter((value) => value !== clickedValue);
    return filtered.length ? filtered : ["aucun"];
  }

  return [...nextValues, clickedValue];
}

function renderJournal() {
  const entries = getFilteredEntries();
  elements.journalCount.textContent = `${entries.length} resultat${entries.length > 1 ? "s" : ""}`;

  if (!entries.length) {
    elements.journalList.innerHTML = `<div class="empty-state">Aucune entree ne correspond aux filtres actuels.</div>`;
    return;
  }

  elements.journalList.innerHTML = "";
  entries.forEach((entry) => {
    elements.journalList.appendChild(createEntryCard(entry));
  });
}

function createEntryCard(entry) {
  const node = elements.template.content.firstElementChild.cloneNode(true);
  node.dataset.entryId = entry.id;

  node.querySelector(".entry-title").textContent = capitalize(entry.entryType);
  node.querySelector(".entry-meta").textContent = `${formatDate(entry.date)} • ${entry.time}`;
  node.querySelector(".entry-description").textContent = entry.description;
  node.querySelector(".entry-notes").textContent = entry.notes || "Aucune note.";

  const pill = node.querySelector(".severity-pill");
  const severity = getSeverity(entry.symptomIntensity);
  pill.textContent = severity.label;
  pill.classList.add(severity.className);

  const tags = [
    `Categories: ${formatListLabel(entry.foodCategories)}`,
    `Symptomes: ${formatListLabel(entry.symptomTypes)}`,
    `Stress: ${entry.stressLevel}/10`,
    `Sommeil: ${capitalize(entry.sleepQuality)}`,
  ];

  if (entry.duration) {
    tags.push(`Duree: ${entry.duration}`);
  }

  node.querySelector(".entry-tags").innerHTML = tags
    .map((tag) => `<span class="tag">${tag}</span>`)
    .join("");

  return node;
}

function renderAnalysis() {
  const rows = getAnalysisRows();
  renderAnalysisTable(rows);
  renderSuspectRanking(rows);
  renderCorrelationHighlights(rows);
}

function renderAnalysisTable(rows) {
  if (!rows.length) {
    elements.analysisTableBody.innerHTML = `<tr><td colspan="5">Aucune donnee exploitable.</td></tr>`;
    return;
  }

  elements.analysisTableBody.innerHTML = rows
    .map((row) => {
      const scoreClass =
        row.suspicionScore >= 5 ? "score-hot" : row.suspicionScore >= 2.5 ? "score-warm" : "score-calm";
      return `
        <tr>
          <td>${capitalize(row.category)}</td>
          <td>${row.consumptions}</td>
          <td>${row.symptomEvents}</td>
          <td>${row.averageIntensity.toFixed(1)}</td>
          <td class="score-cell ${scoreClass}">${row.suspicionScore.toFixed(2)}</td>
        </tr>
      `;
    })
    .join("");
}

function renderSuspectRanking(rows) {
  if (!rows.length) {
    elements.suspectRanking.innerHTML = `<div class="empty-state">Le classement apparaitra apres quelques saisies.</div>`;
    return;
  }

  elements.suspectRanking.innerHTML = rows
    .slice(0, 6)
    .map((row, index) => {
      const level = row.suspicionScore >= 5 ? "Forte" : row.suspicionScore >= 2.5 ? "Moderee" : "Faible";
      return `
        <article class="ranking-item">
          <strong>${index + 1}. ${capitalize(row.category)}</strong>
          <p>Suspicion ${level.toLowerCase()} • score ${row.suspicionScore.toFixed(
            2
          )} • ${row.symptomEvents}/${row.consumptions} episodes associes</p>
        </article>
      `;
    })
    .join("");
}

function renderCorrelationHighlights(rows) {
  if (!rows.length) {
    elements.correlationHighlights.innerHTML = `<div class="empty-state">Aucune correlation significative pour l'instant.</div>`;
    return;
  }

  const highlights = rows.slice(0, 3).map((row) => {
    const strengthClass = row.suspicionScore >= 5 ? "insight-strong" : "insight-medium";
    return `
      <article class="insight-item ${strengthClass}">
        <strong>${capitalize(row.category)}</strong>
        <p>
          ${row.symptomEvents} evenement(s) symptomatique(s) lies a ${row.consumptions}
          consommation(s), intensite moyenne ${row.averageIntensity.toFixed(1)}.
        </p>
      </article>
    `;
  });

  elements.correlationHighlights.innerHTML = highlights.join("");
}

function getAnalysisRows() {
  const consumptionEntries = state.entries.filter((entry) =>
    ["repas", "collation"].includes(entry.entryType) &&
    entry.foodCategories.some((category) => category !== "aucun")
  );

  const categoryMap = new Map();

  consumptionEntries.forEach((entry) => {
    entry.foodCategories
      .filter((category) => category !== "aucun")
      .forEach((category) => {
        if (!categoryMap.has(category)) {
          categoryMap.set(category, {
            category,
            consumptions: 0,
            symptomEvents: 0,
            totalIntensity: 0,
          });
        }
        categoryMap.get(category).consumptions += 1;
      });
  });

  const symptomaticEntries = state.entries.filter(
    (entry) => entry.symptomIntensity > 0 || entry.entryType === "crise"
  );

  symptomaticEntries.forEach((symptomEntry) => {
    const relatedConsumptions = consumptionEntries.filter((entry) => {
      const hours = diffHours(entry, symptomEntry);
      return hours >= 0 && hours <= ASSOCIATION_WINDOW_HOURS;
    });

    const uniqueCategories = [
      ...new Set(
        relatedConsumptions.flatMap((entry) => entry.foodCategories.filter((category) => category !== "aucun"))
      ),
    ];
    uniqueCategories.forEach((category) => {
      const categoryData = categoryMap.get(category);
      if (!categoryData) {
        return;
      }
      categoryData.symptomEvents += 1;
      categoryData.totalIntensity += Math.max(symptomEntry.symptomIntensity, symptomEntry.entryType === "crise" ? 7 : 0);
    });
  });

  return [...categoryMap.values()]
    .map((row) => {
      const averageIntensity = row.symptomEvents ? row.totalIntensity / row.symptomEvents : 0;
      const suspicionScore = row.consumptions ? (row.symptomEvents / row.consumptions) * averageIntensity : 0;
      return {
        ...row,
        averageIntensity,
        suspicionScore,
      };
    })
    .sort((a, b) => b.suspicionScore - a.suspicionScore);
}

function getFilteredEntries() {
  const entries = [...state.entries].filter((entry) => {
    const matchesType = state.filters.type === "all" || entry.entryType === state.filters.type;
    const matchesCategory =
      state.filters.category === "all" || entry.foodCategories.includes(state.filters.category);
    const matchesIntensity = entry.symptomIntensity >= Number(state.filters.intensity);
    const haystack =
      `${entry.description} ${entry.notes} ${entry.symptomTypes.join(" ")} ${entry.foodCategories.join(" ")}`.toLowerCase();
    const matchesSearch = !state.filters.search || haystack.includes(state.filters.search);
    return matchesType && matchesCategory && matchesIntensity && matchesSearch;
  });

  return getSortedEntries(entries, state.filters.sortOrder);
}

function getSortedEntries(entries, order) {
  return [...entries].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`);
    const dateB = new Date(`${b.date}T${b.time}`);
    return order === "asc" ? dateA - dateB : dateB - dateA;
  });
}

function renderCharts() {
  drawLineChart(
    elements.charts.symptomTrend,
    getSymptomTrendSeries(),
    { color: "#cb5b4f", label: "Intensite" }
  );
  drawBarChart(elements.charts.crisisByDay, getCrisesPerDaySeries(), { color: "#d9872c" });
  drawBarChart(elements.charts.categoryFrequency, getCategoryFrequencySeries(), { color: "#2f7d6b" });
  drawBarChart(elements.charts.suspectScore, getSuspectScoreSeries(), { color: "#205b4d" });
}

function getSymptomTrendSeries() {
  const entries = getSortedEntries(
    state.entries.filter((entry) => entry.symptomIntensity > 0),
    "asc"
  ).slice(-10);

  return entries.map((entry) => ({
    label: `${entry.date.slice(5)} ${entry.time}`,
    value: entry.symptomIntensity,
  }));
}

function getCrisesPerDaySeries() {
  const days = getLastDays(7);
  return days.map((date) => ({
    label: date.slice(5),
    value: state.entries.filter((entry) => entry.date === date && entry.entryType === "crise").length,
  }));
}

function getCategoryFrequencySeries() {
  const counts = OPTIONS.foodCategories
    .filter((category) => category !== "aucun")
    .map((category) => ({
      label: capitalize(category),
      value: state.entries.filter(
        (entry) => ["repas", "collation"].includes(entry.entryType) && entry.foodCategories.includes(category)
      ).length,
    }))
    .filter((row) => row.value > 0);

  return counts.slice(0, 8);
}

function getSuspectScoreSeries() {
  return getAnalysisRows()
    .slice(0, 6)
    .map((row) => ({
      label: capitalize(row.category),
      value: Number(row.suspicionScore.toFixed(2)),
    }));
}

function drawLineChart(canvas, series, config) {
  const ctx = setupCanvas(canvas);
  if (!ctx) {
    return;
  }

  const { width, height } = canvas;
  clearCanvas(ctx, width, height);
  drawEmptyIfNeeded(ctx, width, height, series.length, "Pas assez de donnees");
  if (!series.length) {
    return;
  }

  const padding = { top: 20, right: 20, bottom: 36, left: 38 };
  const max = Math.max(10, ...series.map((point) => point.value));
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  drawAxes(ctx, width, height, padding);

  ctx.strokeStyle = config.color;
  ctx.lineWidth = 3;
  ctx.beginPath();

  series.forEach((point, index) => {
    const x = padding.left + (chartWidth / Math.max(series.length - 1, 1)) * index;
    const y = padding.top + chartHeight - (point.value / max) * chartHeight;
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();

  ctx.fillStyle = config.color;
  series.forEach((point, index) => {
    const x = padding.left + (chartWidth / Math.max(series.length - 1, 1)) * index;
    const y = padding.top + chartHeight - (point.value / max) * chartHeight;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    drawLabel(ctx, point.label, x, height - 12);
  });
}

function drawBarChart(canvas, series, config) {
  const ctx = setupCanvas(canvas);
  if (!ctx) {
    return;
  }

  const { width, height } = canvas;
  clearCanvas(ctx, width, height);
  drawEmptyIfNeeded(ctx, width, height, series.length, "Aucune donnee");
  if (!series.length) {
    return;
  }

  const padding = { top: 20, right: 20, bottom: 46, left: 38 };
  const max = Math.max(1, ...series.map((point) => point.value));
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const gap = 14;
  const barWidth = Math.max(20, (chartWidth - gap * (series.length - 1)) / series.length);

  drawAxes(ctx, width, height, padding);

  series.forEach((point, index) => {
    const x = padding.left + index * (barWidth + gap);
    const barHeight = (point.value / max) * chartHeight;
    const y = padding.top + chartHeight - barHeight;

    ctx.fillStyle = config.color;
    roundRect(ctx, x, y, barWidth, barHeight, 10);
    ctx.fill();

    ctx.fillStyle = "#233438";
    ctx.font = "12px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText(String(point.value), x + barWidth / 2, y - 8);
    drawLabel(ctx, truncateLabel(point.label), x + barWidth / 2, height - 12);
  });
}

function setupCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const cssWidth = Math.max(320, Math.floor(rect.width || canvas.clientWidth || 320));
  const cssHeight = Number(canvas.getAttribute("height")) || 220;
  const width = Math.floor(cssWidth * ratio);
  const height = Math.floor(cssHeight * ratio);

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ctx;
}

function clearCanvas(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
}

function drawAxes(ctx, width, height, padding) {
  ctx.strokeStyle = "#d7e2dd";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, height - padding.bottom);
  ctx.lineTo(width - padding.right, height - padding.bottom);
  ctx.stroke();
}

function drawEmptyIfNeeded(ctx, width, height, count, label) {
  if (count) {
    return;
  }
  ctx.fillStyle = "#64767b";
  ctx.font = "14px Segoe UI";
  ctx.textAlign = "center";
  ctx.fillText(label, width / 2, height / 2);
}

function drawLabel(ctx, label, x, y) {
  ctx.fillStyle = "#64767b";
  ctx.font = "11px Segoe UI";
  ctx.textAlign = "center";
  ctx.fillText(label, x, y);
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function exportJson() {
  downloadFile(
    `suivi-digestif-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(buildExportPayload(), null, 2),
    "application/json"
  );
}

function exportCsv() {
  const headers = [
    "id",
    "date",
    "time",
    "entryType",
    "description",
    "foodCategories",
    "stressLevel",
    "sleepQuality",
    "symptomTypes",
    "symptomIntensity",
    "duration",
    "notes",
    "createdAt",
  ];
  const rows = state.entries.map((entry) =>
    headers
      .map((header) => {
        const value = Array.isArray(entry[header]) ? entry[header].join(" | ") : entry[header] ?? "";
        return `"${String(value).replaceAll('"', '""')}"`;
      })
      .join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");
  downloadFile(`suivi-digestif-${new Date().toISOString().slice(0, 10)}.csv`, csv, "text/csv");
}

function handleJsonImportSelection(event) {
  const strategy = event.target.dataset.importMode || MERGE_STRATEGY_MERGE;
  delete event.target.dataset.importMode;
  importJson(event, strategy);
}

function triggerReplaceImport() {
  elements.importJsonInput.dataset.importMode = MERGE_STRATEGY_REPLACE;
  elements.importJsonInput.click();
}

function importJson(event, strategy = MERGE_STRATEGY_MERGE) {
  const [file] = event.target.files || [];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!Array.isArray(parsed.entries)) {
        throw new Error("Format invalide");
      }
      const importedEntries = parsed.entries.map(normalizeEntry);
      state.entries =
        strategy === MERGE_STRATEGY_REPLACE
          ? importedEntries
          : mergeEntries(state.entries, importedEntries);
      void persistAndRender();
      resetFormState();
      window.alert(
        strategy === MERGE_STRATEGY_REPLACE ? "Import JSON termine." : "Fusion JSON terminee."
      );
    } catch (error) {
      console.error(error);
      window.alert("Impossible d'importer ce fichier JSON.");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file);
}

function normalizeEntry(entry) {
  const createdAt =
    entry.createdAt ||
    `${entry.date || new Date().toISOString().slice(0, 10)}T${entry.time || "08:00"}:00`;

  return {
    id: entry.id || crypto.randomUUID(),
    date: entry.date || new Date().toISOString().slice(0, 10),
    time: entry.time || "08:00",
    entryType: OPTIONS.entryTypes.includes(entry.entryType) ? entry.entryType : "repas",
    description: String(entry.description || ""),
    foodCategories: normalizeSelectionArray(
      entry.foodCategories || entry.foodCategory,
      OPTIONS.foodCategories
    ),
    stressLevel: clamp(Number(entry.stressLevel ?? 0), 0, 10),
    sleepQuality: OPTIONS.sleepQualities.includes(entry.sleepQuality) ? entry.sleepQuality : "moyen",
    symptomTypes: normalizeSelectionArray(
      entry.symptomTypes || entry.symptomType,
      OPTIONS.symptomTypes
    ),
    symptomIntensity: clamp(Number(entry.symptomIntensity ?? 0), 0, 10),
    duration: String(entry.duration || ""),
    notes: String(entry.notes || ""),
    createdAt,
    updatedAt: entry.updatedAt || createdAt,
  };
}

function normalizeSelectionArray(value, allowedValues) {
  const rawValues = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split("|").map((item) => item.trim())
      : [];

  const cleanedValues = rawValues.filter((item) => allowedValues.includes(item) && item !== "aucun");
  return cleanedValues.length ? cleanedValues : ["aucun"];
}

function mergeEntries(baseEntries, incomingEntries) {
  const mergedEntries = new Map();

  [...baseEntries, ...incomingEntries].forEach((entry) => {
    const normalizedEntry = normalizeEntry(entry);
    const current = mergedEntries.get(normalizedEntry.id);

    if (!current) {
      mergedEntries.set(normalizedEntry.id, normalizedEntry);
      return;
    }

    const currentTime = new Date(current.updatedAt || current.createdAt || 0).getTime();
    const nextTime = new Date(normalizedEntry.updatedAt || normalizedEntry.createdAt || 0).getTime();
    mergedEntries.set(normalizedEntry.id, nextTime >= currentTime ? normalizedEntry : current);
  });

  return [...mergedEntries.values()];
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function buildExportPayload() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    device: navigator.userAgent,
    entries: state.entries,
  };
}

async function linkSaveFile() {
  if (!("showSaveFilePicker" in window)) {
    window.alert(
      "Ce navigateur ne permet pas de lier directement un fichier. Utilisez l'export JSON puis stockez le fichier dans un dossier synchronise."
    );
    return;
  }

  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: "suivi-digestif.json",
      types: [
        {
          description: "Fichier JSON",
          accept: { "application/json": [".json"] },
        },
      ],
    });

    state.linkedFileHandle = handle;
    await persistFileHandle(handle);
    await writeEntriesToFile(handle);
    updateLinkedFileStatus();
    window.alert("Fichier de sauvegarde lie avec succes.");
  } catch (error) {
    if (error && error.name === "AbortError") {
      return;
    }
    console.error(error);
    window.alert("Impossible de lier le fichier de sauvegarde.");
  }
}

async function saveToLinkedFileIfPossible() {
  if (!state.linkedFileHandle) {
    return;
  }

  try {
    await writeEntriesToFile(state.linkedFileHandle);
  } catch (error) {
    console.error("Echec d'ecriture vers le fichier lie.", error);
    updateLinkedFileStatus("Ecriture impossible. Le navigateur a peut-etre perdu l'autorisation.");
  }
}

async function writeEntriesToFile(handle) {
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(buildExportPayload(), null, 2));
  await writable.close();
}

async function restoreLinkedFileHandle() {
  try {
    const handle = await readStoredFileHandle();
    if (!handle) {
      return;
    }

    const permission = await handle.queryPermission({ mode: "readwrite" });
    if (permission === "granted") {
      state.linkedFileHandle = handle;
      return;
    }

    state.linkedFileHandle = handle;
  } catch (error) {
    console.error("Impossible de restaurer le fichier lie.", error);
  }
}

function updateLinkedFileStatus(overrideMessage = "") {
  if (!elements.linkedFileStatus) {
    return;
  }

  if (overrideMessage) {
    elements.linkedFileStatus.textContent = overrideMessage;
    return;
  }

  if (!state.linkedFileHandle) {
    elements.linkedFileStatus.textContent =
      "Aucun fichier lie. Les donnees restent stockees localement dans ce navigateur.";
    return;
  }

  const fileName = state.linkedFileHandle.name || "fichier JSON";
  elements.linkedFileStatus.textContent =
    `Fichier lie: ${fileName}. Les modifications sont aussi ecrites dans ce fichier quand le navigateur l'autorise.`;
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  try {
    await navigator.serviceWorker.register("./service-worker.js");
  } catch (error) {
    console.error("Impossible d'enregistrer le service worker.", error);
  }
}

function handleBeforeInstallPrompt(event) {
  event.preventDefault();
  state.deferredInstallPrompt = event;
  if (elements.installAppBtn) {
    elements.installAppBtn.classList.remove("hidden");
  }
}

async function installApp() {
  if (!state.deferredInstallPrompt) {
    window.alert("L'installation n'est pas proposee par ce navigateur pour le moment.");
    return;
  }

  state.deferredInstallPrompt.prompt();
  await state.deferredInstallPrompt.userChoice;
  state.deferredInstallPrompt = null;
  if (elements.installAppBtn) {
    elements.installAppBtn.classList.add("hidden");
  }
}

function handleAppInstalled() {
  state.deferredInstallPrompt = null;
  if (elements.installAppBtn) {
    elements.installAppBtn.classList.add("hidden");
  }
}

function updateConnectionStatus() {
  if (!elements.connectionStatus) {
    return;
  }

  const online = navigator.onLine;
  elements.connectionStatus.textContent = online ? "En ligne" : "Hors ligne prêt";
  elements.connectionStatus.classList.toggle("online", online);
  elements.connectionStatus.classList.toggle("offline", !online);
  elements.connectionStatus.classList.remove("neutral");
}

function bindIfPresent(element, eventName, handler) {
  if (!element) {
    return;
  }
  element.addEventListener(eventName, handler);
}

function handleTabBarScroll() {
  if (window.innerWidth > 720) {
    document.body.classList.remove("tabs-collapsed");
    return;
  }

  const currentScrollY = window.scrollY;
  const scrollingDown = currentScrollY > state.lastScrollY;
  const pastThreshold = currentScrollY > 140;

  document.body.classList.toggle("tabs-collapsed", scrollingDown && pastThreshold);
  state.lastScrollY = currentScrollY;
}

function formatListLabel(values) {
  return values.map((value) => capitalize(value)).join(", ");
}

async function persistFileHandle(handle) {
  const db = await openFileHandleDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(FILE_HANDLE_STORE, "readwrite");
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.objectStore(FILE_HANDLE_STORE).put(handle, FILE_HANDLE_KEY);
  });
  db.close();
}

async function readStoredFileHandle() {
  const db = await openFileHandleDb();
  const handle = await new Promise((resolve, reject) => {
    const tx = db.transaction(FILE_HANDLE_STORE, "readonly");
    const request = tx.objectStore(FILE_HANDLE_STORE).get(FILE_HANDLE_KEY);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return handle;
}

function openFileHandleDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(FILE_HANDLE_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(FILE_HANDLE_STORE)) {
        db.createObjectStore(FILE_HANDLE_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function getSeverity(intensity) {
  if (intensity >= 7) {
    return { label: "Elevee", className: "severity-high" };
  }
  if (intensity >= 4) {
    return { label: "Moderee", className: "severity-medium" };
  }
  return { label: "Faible", className: "severity-low" };
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateString}T12:00:00`));
}

function capitalize(value) {
  if (!value) {
    return "";
  }
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isNaN(value) ? min : value));
}

function diffHours(entryA, entryB) {
  const dateA = new Date(`${entryA.date}T${entryA.time}`);
  const dateB = new Date(`${entryB.date}T${entryB.time}`);
  return (dateB - dateA) / (1000 * 60 * 60);
}

function getLastDays(count) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (count - index - 1));
    return date.toISOString().slice(0, 10);
  });
}

function truncateLabel(label) {
  return label.length > 10 ? `${label.slice(0, 9)}…` : label;
}

window.addEventListener("resize", () => {
  renderCharts();
});
