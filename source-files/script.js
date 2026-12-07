/* =============================================================
   DocuFlow — script.js
   -------------------------------------------------------------
   Read this file top to bottom. It is split into clear parts:

   PART 1 — Setup: categories, sample data, app state
   PART 2 — Storage: save to / load from localStorage
   PART 3 — Helpers: small reusable functions
   PART 4 — Rendering: turn data into HTML on the screen
   PART 5 — Form & validation: add / edit a document
   PART 6 — Delete with confirmation
   PART 7 — Events: wiring buttons, search, filters
   PART 8 — Start the app
   ============================================================= */

/* -------------------------------------------------------------
   PART 1 — SETUP
   ------------------------------------------------------------- */

/* The six categories the app supports. Each has a colour used for
   tags and bars, plus a soft background colour. Keeping them in one
   place means the whole app stays consistent. */
const CATEGORIES = [
  { name: "Contracts",    color: "#4f46e5", soft: "#eef2ff", ink: "#3730a3" },
  { name: "Invoices",     color: "#0d9488", soft: "#ecfdf5", ink: "#0f766e" },
  { name: "Reports",      color: "#d97706", soft: "#fffbeb", ink: "#92400e" },
  { name: "Policies",     color: "#7c3aed", soft: "#f5f3ff", ink: "#5b21b6" },
  { name: "Meeting Notes",color: "#0284c7", soft: "#eff8ff", ink: "#075985" },
  { name: "Correspondence",color: "#db2777", soft: "#fdf2f8", ink: "#9d174d" }
];

const STORAGE_KEY = "docuflow.documents.v1";

/* Sample documents, used the very first time the app runs so the
   dashboard is not empty. They are normal documents: you can edit
   or delete them like any other. */
function getSampleDocuments() {
  const today = new Date();
  const iso = (daysAgo) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().slice(0, 10);
  };

  return [
    {
      id: "sample-1",
      title: "Supplier agreement — Northwind Ltd",
      category: "Contracts",
      description: "Signed two-year supply agreement covering pricing, delivery windows and a 30-day notice period. Original kept in the finance cabinet, folder C-04.",
      date: iso(3)
    },
    {
      id: "sample-2",
      title: "Invoice #2041 — Office furniture",
      category: "Invoices",
      description: "Six desks and ergonomic chairs delivered to the Johannesburg office. Awaiting approval from the operations manager.",
      date: iso(6)
    },
    {
      id: "sample-3",
      title: "Q3 performance report",
      category: "Reports",
      description: "Quarterly summary of revenue, client retention and project delivery times, with commentary for the leadership meeting.",
      date: iso(12)
    },
    {
      id: "sample-4",
      title: "Remote work policy",
      category: "Policies",
      description: "Guidelines for hybrid work: core hours, equipment allowance and how to request home-office days.",
      date: iso(20)
    },
    {
      id: "sample-5",
      title: "Client kick-off meeting notes",
      category: "Meeting Notes",
      description: "Decisions from the kick-off call: project scope, weekly check-in on Tuesdays, and who owns each deliverable.",
      date: iso(27)
    },
    {
      id: "sample-6",
      title: "Vendor registration certificate",
      category: "Correspondence",
      description: "Tax and vendor registration confirmation received by email. Needed before the next purchase order can be issued.",
      date: iso(41)
    },
    {
      id: "sample-7",
      title: "Employee handbook 2026",
      category: "Policies",
      description: "Updated handbook covering leave, code of conduct and the grievance process. Shared with all staff in January.",
      date: iso(58)
    },
    {
      id: "sample-8",
      title: "Invoice #1978 — Cloud hosting",
      category: "Invoices",
      description: "Monthly hosting and backup subscription. Recurring cost, budget line IT-02.",
      date: iso(64)
    }
  ];
}

/* The app's memory while the page is open. Reacting to changes here
   is enough: every render function reads from this object. */
const state = {
  documents: [],       // every document
  activeView: "dashboard", // which page is showing
  search: "",          // what is typed in the search box
  activeCategory: "All", // category filter
  sort: "date-desc",   // order of the list
  editingId: null,     // null = adding, an id = editing that document
  pendingDeleteId: null,
  storageAvailable: true
};

/* -------------------------------------------------------------
   PART 2 — STORAGE
   localStorage is a small cupboard inside the browser: it stores
   text under a key and keeps it after a refresh. It is NOT a
   server and it is NOT secure storage — it only lives in this
   browser on this device.
   ------------------------------------------------------------- */

/** Read documents from localStorage. Returns null if nothing is stored. */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (error) {
    console.warn("Could not read saved documents:", error);
    return null;
  }
}

/** Write the current documents into localStorage. */
function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.documents));
  } catch (error) {
    state.storageAvailable = false;
    document.getElementById("storageBanner").hidden = false;
    console.warn("Could not save documents:", error);
  }
}

/* -------------------------------------------------------------
   PART 3 — HELPERS
   ------------------------------------------------------------- */

/** Shorthand for document.getElementById. */
const $ = (id) => document.getElementById(id);

/** Escape text before putting it inside HTML, so a title like
    "<b>hi</b>" shows as text instead of becoming real HTML.
    This is a simple, important safety habit. */
function escapeHTML(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Find a category's colour info by name. Falls back to the first one. */
function categoryInfo(name) {
  return CATEGORIES.find((c) => c.name === name) || CATEGORIES[0];
}

/** Turn "2026-03-14" into "14 Mar 2026". */
function formatDate(isoDate) {
  const d = new Date(isoDate + "T00:00:00");
  if (Number.isNaN(d.getTime())) return "No date";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/** "3 documents" / "1 document". Small detail, feels polished. */
function plural(count, word) {
  return count + " " + word + (count === 1 ? "" : "s");
}

/** Create a unique id without any library. */
function makeId() {
  return "doc-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}

/** Show a short message at the bottom of the screen. */
let toastTimer = null;
function showToast(message, type = "success") {
  const toast = $("toast");
  toast.textContent = message;
  toast.className = "toast " + (type === "error" ? "is-error" : "is-success");
  toast.hidden = false;
  // Let the browser paint first, then add the class that animates it in.
  requestAnimationFrame(() => toast.classList.add("is-visible"));

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => { toast.hidden = true; }, 250);
  }, 2600);
}

/** The list of documents after search + category filter, then sorted. */
function getVisibleDocuments() {
  const term = state.search.trim().toLowerCase();

  let list = state.documents.filter((doc) => {
    const matchesCategory =
      state.activeCategory === "All" || doc.category === state.activeCategory;
    if (!matchesCategory) return false;
    if (!term) return true;

    // Search across title, category and description.
    const haystack = (doc.title + " " + doc.category + " " + (doc.description || "")).toLowerCase();
    return haystack.includes(term);
  });

  list = list.slice(); // copy before sorting
  if (state.sort === "date-desc") {
    list.sort((a, b) => b.date.localeCompare(a.date));
  } else if (state.sort === "date-asc") {
    list.sort((a, b) => a.date.localeCompare(b.date));
  } else if (state.sort === "title-asc") {
    list.sort((a, b) => a.title.localeCompare(b.title));
  }
  return list;
}

/** Count documents per category: { Contracts: 3, Invoices: 2, ... } */
function countByCategory() {
  const counts = {};
  CATEGORIES.forEach((c) => { counts[c.name] = 0; });
  state.documents.forEach((doc) => {
    if (counts[doc.category] === undefined) counts[doc.category] = 0;
    counts[doc.category] += 1;
  });
  return counts;
}

/* Small SVG icons reused in several places. */
const ICONS = {
  document: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 11h18"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M10 11v6M14 11v6"/></svg>',
  empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 13h6"/></svg>'
};

/* -------------------------------------------------------------
   PART 4 — RENDERING
   Each render function clears a container and writes fresh HTML.
   Simple and predictable: change the data, call render, screen updates.
   ------------------------------------------------------------- */

/** Everything that needs re-drawing goes through here. */
function renderAll() {
  renderStats();
  renderRecent();
  renderCategoryBars();
  renderChips();
  renderDocuments();
  renderCategoryCards();
  $("navDocCount").textContent = state.documents.length;
}

/* --- Dashboard: the four number cards --- */
function renderStats() {
  const total = state.documents.length;
  const counts = countByCategory();
  const used = Object.values(counts).filter((n) => n > 0).length;

  // How many documents were added in the current calendar month?
  const now = new Date();
  const thisMonth = state.documents.filter((doc) => {
    const d = new Date(doc.date + "T00:00:00");
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;

  $("statTotal").textContent = total;
  $("statTotalHint").textContent = total === 1 ? "document in your library" : "documents in your library";
  $("statCategories").textContent = used;
  $("statCategoriesHint").textContent = "of " + CATEGORIES.length + " categories";
  $("statMonth").textContent = thisMonth;
  $("statMonthHint").textContent = thisMonth === 1 ? "new entry this month" : "new entries this month";

  // The newest document, by date, shown in the fourth card.
  const latest = state.documents.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
  const latestValue = $("statLatest");
  const latestHint = $("statLatestHint");
  if (latest) {
    latestValue.textContent = latest.title.length > 26 ? latest.title.slice(0, 25) + "…" : latest.title;
    latestValue.title = latest.title;
    latestHint.textContent = formatDate(latest.date) + " · " + latest.category;
  } else {
    latestValue.textContent = "—";
    latestHint.textContent = "no documents yet";
  }
}

/* --- Dashboard: five most recent documents --- */
function renderRecent() {
  const container = $("recentList");
  const recent = state.documents.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  if (recent.length === 0) {
    container.innerHTML = '<p class="result-count">No documents yet. Click “New document” to add your first one.</p>';
    return;
  }

  container.innerHTML = recent.map((doc) => {
    const cat = categoryInfo(doc.category);
    return `
      <div class="recent-item">
        <span class="doc-icon" style="background:${cat.soft};color:${cat.color}">${ICONS.document}</span>
        <div class="recent-item__body">
          <strong title="${escapeHTML(doc.title)}">${escapeHTML(doc.title)}</strong>
          <span>${escapeHTML(doc.category)} · ${formatDate(doc.date)}</span>
        </div>
      </div>`;
  }).join("");
}

/* --- Dashboard: one bar per category --- */
function renderCategoryBars() {
  const counts = countByCategory();
  const max = Math.max(1, ...Object.values(counts));

  $("categoryBars").innerHTML = CATEGORIES.map((cat) => {
    const count = counts[cat.name] || 0;
    const percent = Math.round((count / max) * 100);
    return `
      <div class="bar-row">
        <div class="bar-row__top">
          <strong>${cat.name}</strong>
          <span>${count}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${percent}%;--bar-color:${cat.color}"></div>
        </div>
      </div>`;
  }).join("");
}

/* --- Documents view: filter chips --- */
function renderChips() {
  const counts = countByCategory();
  const total = state.documents.length;

  const allChip = `
    <button class="chip ${state.activeCategory === "All" ? "is-active" : ""}" data-category="All">
      All <span class="chip__num">${total}</span>
    </button>`;

  const categoryChips = CATEGORIES.map((cat) => `
    <button class="chip ${state.activeCategory === cat.name ? "is-active" : ""}" data-category="${cat.name}">
      <span class="chip__dot" style="--dot:${cat.color}"></span>
      ${cat.name} <span class="chip__num">${counts[cat.name] || 0}</span>
    </button>`).join("");

  $("categoryChips").innerHTML = allChip + categoryChips;
}

/* --- Documents view: the document cards --- */
function renderDocuments() {
  const list = getVisibleDocuments();
  const container = $("documentList");

  // Friendly sentence above the list describing what is shown.
  const filterText = state.activeCategory === "All" ? "" : " in " + state.activeCategory;
  const searchText = state.search.trim() ? ` matching “${escapeHTML(state.search.trim())}”` : "";
  $("resultCount").innerHTML =
    `Showing <strong>${list.length}</strong> of <strong>${state.documents.length}</strong> documents${filterText}${searchText}`;

  if (list.length === 0) {
    const hasAny = state.documents.length > 0;
    container.innerHTML = `
      <div class="empty">
        ${ICONS.empty}
        <h3>${hasAny ? "No matching documents" : "Your library is empty"}</h3>
        <p>${hasAny
          ? "Try a different search word, or choose the “All” chip to see everything."
          : "Add your first document with the “New document” button in the top bar."}</p>
      </div>`;
    return;
  }

  container.innerHTML = list.map((doc) => {
    const cat = categoryInfo(doc.category);
    const hasDescription = doc.description && doc.description.trim().length > 0;
    return `
      <article class="doc-card">
        <div class="doc-card__top">
          <span class="doc-icon" style="background:${cat.soft};color:${cat.color}">${ICONS.document}</span>
          <div class="doc-card__titles">
            <h3>${escapeHTML(doc.title)}</h3>
            <span class="tag" style="--tag-bg:${cat.soft};--tag-ink:${cat.ink}">${escapeHTML(doc.category)}</span>
          </div>
        </div>

        <p class="doc-card__desc ${hasDescription ? "" : "is-empty"}">
          ${hasDescription ? escapeHTML(doc.description) : "No description added."}
        </p>

        <div class="doc-card__foot">
          <span class="doc-card__date">${ICONS.calendar}${formatDate(doc.date)}</span>
          <div class="doc-card__actions">
            <button class="icon-btn" data-edit="${doc.id}" aria-label="Edit ${escapeHTML(doc.title)}" title="Edit">${ICONS.edit}</button>
            <button class="icon-btn icon-btn--danger" data-delete="${doc.id}" aria-label="Delete ${escapeHTML(doc.title)}" title="Delete">${ICONS.trash}</button>
          </div>
        </div>
      </article>`;
  }).join("");
}

/* --- Categories view: one card per category --- */
function renderCategoryCards() {
  const counts = countByCategory();

  $("categoryCards").innerHTML = CATEGORIES.map((cat) => {
    const count = counts[cat.name] || 0;
    return `
      <button class="cat-card" data-category="${cat.name}" style="--accent:${cat.color}">
        <span class="cat-card__name">${cat.name}</span>
        <span class="cat-card__count">${count}</span>
        <span class="cat-card__meta">${plural(count, "document")} · click to view</span>
      </button>`;
  }).join("");
}

/* -------------------------------------------------------------
   PART 5 — VIEW SWITCHING, FORM & VALIDATION
   ------------------------------------------------------------- */

const VIEW_TEXT = {
  dashboard: { title: "Dashboard", subtitle: "A quick overview of your document library." },
  documents: { title: "Documents", subtitle: "Search, filter, edit and delete your documents." },
  categories: { title: "Categories", subtitle: "See how your library is spread across categories." }
};

function switchView(view) {
  state.activeView = view;

  // Show one view, hide the others.
  document.querySelectorAll(".view").forEach((section) => {
    section.hidden = section.id !== "view-" + view;
  });

  // Update the active state of the sidebar buttons.
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === view);
  });

  $("pageTitle").textContent = VIEW_TEXT[view].title;
  $("pageSubtitle").textContent = VIEW_TEXT[view].subtitle;

  closeSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* --- Fill the category dropdown in the form --- */
function fillCategorySelect() {
  $("fCategory").innerHTML =
    '<option value="">Choose a category…</option>' +
    CATEGORIES.map((cat) => `<option value="${cat.name}">${cat.name}</option>`).join("");
}

/* --- Clear all error messages --- */
function clearErrors() {
  ["Title", "Category", "Date", "Description"].forEach((name) => {
    $("err" + name).textContent = "";
    $("f" + name).closest(".field").classList.remove("has-error");
  });
}

/** Show an error under one field. */
function setError(fieldName, message) {
  $("err" + fieldName).textContent = message;
  $("f" + fieldName).closest(".field").classList.add("has-error");
}

/* --- Open the modal, in "add" or "edit" mode --- */
function openForm(documentId = null) {
  state.editingId = documentId;
  clearErrors();
  const form = $("docForm");
  form.reset();

  if (documentId) {
    const doc = state.documents.find((d) => d.id === documentId);
    if (!doc) return;
    $("formTitle").textContent = "Edit document";
    $("saveBtn").textContent = "Save changes";
    $("fTitle").value = doc.title;
    $("fCategory").value = doc.category;
    $("fDate").value = doc.date;
    $("fDescription").value = doc.description || "";
  } else {
    $("formTitle").textContent = "Add document";
    $("saveBtn").textContent = "Save document";
    // Default the date to today so the form is quicker to fill in.
    $("fDate").value = new Date().toISOString().slice(0, 10);
  }

  $("formModal").hidden = false;
  document.body.style.overflow = "hidden";
  setTimeout(() => $("fTitle").focus(), 60);
}

function closeForm() {
  $("formModal").hidden = true;
  document.body.style.overflow = "";
  state.editingId = null;
}

/* --- Validate the form and, if valid, save the document --- */
function handleFormSubmit(event) {
  event.preventDefault(); // stop the browser from reloading the page
  clearErrors();

  const title = $("fTitle").value.trim();
  const category = $("fCategory").value;
  const date = $("fDate").value;
  const description = $("fDescription").value.trim();

  let valid = true;

  if (title.length === 0) {
    setError("Title", "Please give the document a title.");
    valid = false;
  } else if (title.length < 3) {
    setError("Title", "The title needs at least 3 characters.");
    valid = false;
  }

  if (!category) {
    setError("Category", "Please choose a category.");
    valid = false;
  }

  if (!date) {
    setError("Date", "Please pick a date.");
    valid = false;
  } else if (Number.isNaN(new Date(date + "T00:00:00").getTime())) {
    setError("Date", "That date is not valid.");
    valid = false;
  }

  if (description.length > 400) {
    setError("Description", "Please keep the description under 400 characters.");
    valid = false;
  }

  if (!valid) return;

  if (state.editingId) {
    // EDIT: find the document and update its fields.
    const doc = state.documents.find((d) => d.id === state.editingId);
    if (doc) {
      doc.title = title;
      doc.category = category;
      doc.date = date;
      doc.description = description;
    }
    showToast("Document updated");
  } else {
    // ADD: put a new object at the start of the list.
    state.documents.unshift({
      id: makeId(),
      title,
      category,
      date,
      description
    });
    showToast("Document added");
  }

  saveToStorage();
  renderAll();
  closeForm();
  switchView("documents"); // show the user where their document went
}

/* -------------------------------------------------------------
   PART 6 — DELETE
   ------------------------------------------------------------- */

function askToDelete(documentId) {
  const doc = state.documents.find((d) => d.id === documentId);
  if (!doc) return;
  state.pendingDeleteId = documentId;
  $("confirmText").textContent =
    `“${doc.title}” will be removed from this browser. This cannot be undone.`;
  $("confirmModal").hidden = false;
  document.body.style.overflow = "hidden";
  setTimeout(() => $("confirmDeleteBtn").focus(), 60);
}

function closeConfirm() {
  $("confirmModal").hidden = true;
  document.body.style.overflow = "";
  state.pendingDeleteId = null;
}

function confirmDelete() {
  const id = state.pendingDeleteId;
  if (!id) return;
  state.documents = state.documents.filter((doc) => doc.id !== id);
  saveToStorage();
  renderAll();
  closeConfirm();
  showToast("Document deleted", "error");
}

/* -------------------------------------------------------------
   PART 7 — EVENTS (wiring the page together)
   ------------------------------------------------------------- */

/* --- Sidebar: open and close on mobile --- */
function openSidebar() {
  $("sidebar").classList.add("is-open");
  $("sidebarOverlay").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeSidebar() {
  $("sidebar").classList.remove("is-open");
  $("sidebarOverlay").hidden = true;
  if ($("formModal").hidden && $("confirmModal").hidden) {
    document.body.style.overflow = "";
  }
}

function bindEvents() {
  /* Sidebar navigation */
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  /* "View all →" / "Manage →" links inside dashboard cards */
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.goto));
  });

  $("menuBtn").addEventListener("click", openSidebar);
  $("sidebarClose").addEventListener("click", closeSidebar);
  $("sidebarOverlay").addEventListener("click", closeSidebar);

  /* Close the mobile menu when the window is widened again */
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeSidebar();
  });

  /* Escape closes whatever is open */
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!$("formModal").hidden) closeForm();
    else if (!$("confirmModal").hidden) closeConfirm();
    else closeSidebar();
  });

  /* Search: filter as the user types */
  $("searchInput").addEventListener("input", (event) => {
    state.search = event.target.value;
    renderDocuments();          // update the list
    if (state.search.trim() && state.activeView !== "documents") {
      switchView("documents");  // jump to the list so results are visible
    }
  });

  /* Category filter chips (redrawn on every render, so listen on the parent) */
  $("categoryChips").addEventListener("click", (event) => {
    const chip = event.target.closest("[data-category]");
    if (!chip) return;
    state.activeCategory = chip.dataset.category;
    renderChips();
    renderDocuments();
  });

  /* Category cards in the Categories view act as filters too */
  $("categoryCards").addEventListener("click", (event) => {
    const card = event.target.closest("[data-category]");
    if (!card) return;
    state.activeCategory = card.dataset.category;
    renderChips();
    renderDocuments();
    switchView("documents");
  });

  /* Sorting */
  $("sortSelect").addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderDocuments();
  });

  /* Edit and delete buttons inside document cards */
  $("documentList").addEventListener("click", (event) => {
    const editBtn = event.target.closest("[data-edit]");
    if (editBtn) {
      openForm(editBtn.dataset.edit);
      return;
    }
    const deleteBtn = event.target.closest("[data-delete]");
    if (deleteBtn) askToDelete(deleteBtn.dataset.delete);
  });

  /* Open the empty form */
  $("newDocBtn").addEventListener("click", () => openForm(null));

  /* The form itself */
  $("docForm").addEventListener("submit", handleFormSubmit);

  /* Every button that closes a modal */
  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => {
      if (!$("formModal").hidden) closeForm();
      if (!$("confirmModal").hidden) closeConfirm();
    });
  });

  $("confirmDeleteBtn").addEventListener("click", confirmDelete);

  /* Live feedback while typing in the title field */
  $("fTitle").addEventListener("input", () => {
    $("errTitle").textContent = "";
    $("fTitle").closest(".field").classList.remove("has-error");
  });
  $("fCategory").addEventListener("change", () => {
    $("errCategory").textContent = "";
    $("fCategory").closest(".field").classList.remove("has-error");
  });
  $("fDate").addEventListener("change", () => {
    $("errDate").textContent = "";
    $("fDate").closest(".field").classList.remove("has-error");
  });
}

/* -------------------------------------------------------------
   PART 8 — START THE APP
   ------------------------------------------------------------- */

function init() {
  fillCategorySelect();

  // Check once whether localStorage can actually be used.
  try {
    localStorage.setItem("docuflow.test", "1");
    localStorage.removeItem("docuflow.test");
  } catch (error) {
    state.storageAvailable = false;
    $("storageBanner").hidden = false;
  }

  const saved = loadFromStorage();
  if (saved && saved.length > 0) {
    state.documents = saved;
  } else if (saved && saved.length === 0) {
    state.documents = [];            // user deleted everything: respect that
  } else {
    state.documents = getSampleDocuments();
    saveToStorage();                 // keep the samples for next visit
  }

  bindEvents();
  switchView("dashboard");
  renderAll();
}

// Wait until the HTML is ready, then start.
document.addEventListener("DOMContentLoaded", init);
