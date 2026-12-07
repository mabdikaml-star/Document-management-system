# DocuFlow — Document Management System

A responsive document management dashboard built with **HTML, CSS and plain (vanilla) JavaScript**.
No frameworks, no build tools, no backend, no paid services. Just three files you can open in any browser.

> **Portfolio note:** this is a front-end learning project. Documents are saved in the browser's
> `localStorage` — nothing is uploaded to a server, and no real files are stored. The app is honest
> about that on screen (see the "Front-end only" note in the sidebar and the footer).

---

## Screenshots

| Dashboard | Documents |
| --- | --- |
| ![Dashboard](screenshots/dashboard.png) | ![Documents](screenshots/documents.png) |

| Add / edit form | Categories |
| --- | --- |
| ![Form](screenshots/add-document-form.png) | ![Categories](screenshots/categories.png) |

<p align="center"><img src="screenshots/mobile.png" alt="Mobile view" width="300"></p>
<p align="center"><em>Mobile view — the sidebar becomes a slide-in drawer.</em></p>

---

## Live features

| Feature | Where to find it |
| --- | --- |
| Professional dashboard with 4 statistics cards | Dashboard |
| Documents saved after refresh (`localStorage`) | Everywhere — automatic |
| Add a document (title, category, description, date) | "New document" button |
| Search by title, category or description | Search bar in the top bar |
| Filter by category | Chips on the Documents page, cards on the Categories page |
| Sort by date or title | Dropdown on the Documents page |
| Edit a document | Pencil icon on a document card |
| Delete a document (with confirmation) | Bin icon on a document card |
| Document counter + category statistics | Dashboard cards, bar chart, sidebar badge |
| Sample documents on first run | Loaded automatically |
| Mobile slide-in menu | ☰ button under 900px wide |

## Files in this project

```
index.html      -> the whole website: structure, styles and JavaScript in one file
README.md       -> this file, shown on the repository home page
screenshots/    -> pictures of the finished site
.gitignore      -> tells Git which files to ignore
```

---

## How to run it

**Option 1 — just open it**
Double-click `index.html`. That's it — everything works offline, no other files needed.

**Option 2 — with a local server** (useful later for other projects)
```bash
cd docuflow
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Putting this on GitHub (step by step, no experience needed)

This repository contains:

```
├── index.html      the whole site in one file — GitHub Pages opens this automatically
├── README.md       shown on your repository's home page
├── .gitignore      tells Git which files to ignore
└── screenshots/    images used by this README
```

`index.html` holds everything: the HTML structure, the CSS inside a `<style>` block, and the
JavaScript inside a `<script>` block. Nothing external is loaded, so the site cannot break because
of a missing or renamed file.

Notice what is **not** here: `node_modules/`, `package.json` and the test runner. Those are only
needed to run the automated tests on your own computer and would add hundreds of megabytes. They
are listed in `.gitignore` so they can never be committed by accident.

### Route 1 — drag and drop in the browser (easiest, no installing anything)

1. Sign in at [github.com](https://github.com) and click the **+** in the top-right → **New repository**.
2. **Repository name:** `docuflow` (lowercase, hyphens instead of spaces — that becomes part of your URL).
3. **Description:** `A responsive document management dashboard built with vanilla JavaScript.`
4. Choose **Public** (free GitHub Pages needs a public repo), leave "Add a README file" **unchecked**
   (you already have one), then click **Create repository**.
5. On the empty repo page click **uploading an existing file** (or *Add file → Upload files*).
6. Select **all the files** (`index.html`, `README.md`, `.gitignore` and the `screenshots`
   folder) and drag them into the browser window. Drag the **files themselves**, not the folder
   containing them, so `index.html` lands at the top level of the repository.
7. Type a message like `Initial commit: DocuFlow document manager` and click **Commit changes**.

Check it worked: the repository should list `index.html`, `README.md`, `.gitignore` and the
`screenshots` folder next to each other — **not** a single wrapper folder.

### Route 2 — Git on your computer (what professionals use)

Install Git, then in a terminal inside this folder:

```bash
git init
git add .
git commit -m "Initial commit: DocuFlow document manager"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/docuflow.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your own. Git asks you to sign in the first time — use a
**personal access token** as the password (GitHub → Settings → Developer settings →
Personal access tokens → *Generate new token (classic)*, tick `repo`). Copy the token somewhere
safe; it is shown only once.

Useful later: `git status` shows what changed, `git add .` stages everything, `git commit -m "..."`
saves a snapshot, `git push` sends it to GitHub.

### Turning the site on with GitHub Pages (free hosting)

1. In your repo go to **Settings** (top bar) → **Pages** (left sidebar).
2. Under *Build and deployment*, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**. Click **Save**.
4. Wait 1–2 minutes, then reload that page: it shows your live URL,
   `https://YOUR-USERNAME.github.io/docuflow/`.
5. If it 404s, wait another minute — the first deployment is the slowest — and make sure the file
   is named exactly `index.html` (lowercase) at the top level.

Because everything is static HTML/CSS/JS with no build step, Pages needs no configuration at all.

### Before you publish — a 3-minute polish pass

- **Rename the repo** to something descriptive: `docuflow-document-manager`.
- **Tick the repo description and topics** (*Settings → Topics*): `javascript`, `css`, `html`,
  `localstorage`, `dashboard`, `portfolio-project`.
- **Add the live link to the top of your README** so a visitor sees the demo before the code:
  `**[View the live demo](https://YOUR-USERNAME.github.io/docuflow/)**`
- **Never commit secrets.** There are none in this project, and `.gitignore` is already in place.
- **Store only text, never real files.** Anyone can read the JavaScript and the browser storage,
  so keep the samples fictional.

## What the code does, in plain language

`index.html` has three parts, in this order: the **HTML** (top), a **`<style>` block** holding the
CSS, and a **`<script>` block** at the end holding the JavaScript. The explanations below are
written the same way, so you can follow along with Ctrl+F.

### Part 1 — the HTML: the skeleton
HTML is the *structure*: headings, buttons, forms. It says what exists, not what it looks like.
Things to notice:

- `<aside class="sidebar">` holds the three navigation buttons. Each has
  `data-view="dashboard|documents|categories"` — a custom label JavaScript reads to know
  which page to show.
- There are **three** `<section class="view">` blocks. Only one is visible at a time;
  JavaScript toggles the `hidden` attribute.
- Document cards are **not** written in the HTML. They are created by JavaScript from your saved
  data, so the page never goes out of date.
- The add/edit form lives inside a hidden `<div class="modal">`. The same form is reused for
  both "add" and "edit" — only the title and the saved id change.
- The `<script>` block sits at the very end of `<body>`, so all the HTML already exists by the
  time the JavaScript runs and looks for elements.

### Part 2 — the `<style>` block: the design
CSS is the *styling*. The `<style>` block starts with **design tokens** — named colours and sizes:

```css
:root {
  --brand: #4f46e5;   /* the purple used for buttons */
  --ink:   #101828;   /* main text colour */
  --radius: 14px;     /* how rounded the cards are */
}
```
Change `--brand` once and the whole app re-themes. That is a professional habit worth copying.

Other important pieces:

- **CSS Grid** builds the two-column app shell (`grid-template-columns: 264px 1fr`) and the
  card grids. `repeat(auto-fill, minmax(250px, 1fr))` makes cards reflow by themselves.
- **Flexbox** arranges items in a row (the top bar, the card footers, the icon pairs).
- **Media queries** at the bottom adapt the layout: under 900px the sidebar becomes a slide-in
  drawer, under 620px cards go single-column and the modal buttons stack.
- `:focus-visible` outlines and `prefers-reduced-motion` support make the site friendlier.

### Part 3 — the `<script>` block: the behaviour
JavaScript is the *logic*. The `<script>` block is split into eight labelled parts:

1. **Setup** — the six categories and eight sample documents, plus one `state` object that is
   the app's memory while the page is open.
2. **Storage** — `saveToStorage()` and `loadFromStorage()` wrap `localStorage` in `try/catch`
   so a browser that blocks storage shows a warning instead of crashing.
3. **Helpers** — `formatDate()` turns `2026-03-14` into `14 Mar 2026`, `plural()` writes
   "1 document" vs "3 documents", `escapeHTML()` protects the page from being broken by
   special characters typed into a title.
4. **Rendering** — each `render...()` function clears a container and rebuilds its HTML from
   `state.documents`. Change the data, call `renderAll()`, the screen updates. No manual syncing.
5. **Form** — `openForm(id)` switches between add and edit, `handleFormSubmit()` validates
   (title at least 3 characters, category chosen, valid date) and shows inline messages.
6. **Delete** — a confirmation modal, because deleting is permanent.
7. **Events** — all the `addEventListener` calls: search-as-you-type, chips, sort, edit/delete
   buttons, the mobile menu, and the Escape key.
8. **Start** — `init()` loads saved documents or falls back to the samples, then draws everything.

### Key idea: data first, screen second
The app never edits HTML directly to add a document. It edits the data:

```js
state.documents.unshift({ id: makeId(), title, category, date, description });
saveToStorage();
renderAll();
```

That is the same pattern big frameworks use, written by hand. Learn it once and it transfers.

---

## Why everything is in one file

Earlier versions of this project used three files — `index.html`, `style.css` and `script.js`.
That is the ideal teaching structure, but it has one sharp edge: the HTML only *points* at the
other two by name. If either file is missing, renamed, capitalised differently (`Style.css`) or
left behind in a zip, the browser reports `ERR_FILE_NOT_FOUND` and the page appears as plain,
unstyled text with empty counters.

Inlining the CSS and JavaScript removes that failure completely. One file, one upload, nothing to
lose. The trade-off is that the file is longer (~1,800 lines); use your editor's search (Ctrl+F)
to jump to the `<style>` block for styling or the `<script>` block at the end for behaviour.

### Quick checklist if something looks wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| No colours or layout | CSS edited or broken | Re-download `index.html` |
| Buttons do nothing, counters show 0 | JavaScript block damaged | Re-download `index.html` |
| Looks right, but refresh loses changes | `localStorage` blocked (private mode) | Use a normal browser window |
| Page not found on the live URL | File is not named `index.html` at the repo root | Rename/move it |

---

## Testing

A Playwright script drove a real Chromium browser through the app and checked 44 behaviours:
loading the samples, adding, validation, searching, filtering, sorting, editing, deleting, data
surviving a page reload, escaping HTML (an XSS attempt in a title), the mobile drawer, and
horizontal-overflow checks on desktop and mobile. **All 44 pass.**

The single-file build was tested on its own from an otherwise empty folder: no missing-resource
errors, correct styling, 8 samples loaded, add/search working, `localStorage` persisting across a
refresh, and the mobile drawer working — 9 extra checks, all passing.

**Bugs found and fixed during testing**
- The sidebar's mobile close button was visible on desktop, because `.icon-btn`'s `display: grid`
  came later in the file and overrode `display: none`. Fixed by moving the rule after `.icon-btn`.
- The document grid left one lonely card on wide screens. Fixed by lowering the minimum column
  width from 268px to 250px so four cards fit per row.
- On phones the "New document" button pushed to its own line. Fixed with a shared flex row so
  the search box and the button sit together.

### About the automated tests

The test suite is a Playwright script that drives a real browser through the app. It is kept on the
author's machine rather than in this repository, because it needs Node.js, a `package.json` and a
~900 MB `node_modules/` folder of dependencies — none of which belong in a static site repo.
The summary above and the `screenshots/` folder are the evidence it passes.

The single-file version was then re-tested on its own in an empty folder: no external requests, no
console errors, 8 sample documents, add / edit / delete / search / filter all working, and data
persisting across a refresh.

---

## Honest limitations (good to state in a portfolio)

- Documents live in **one browser on one device**. Clearing site data or using another browser
  shows the original samples again.
- `localStorage` is not encrypted and is readable by scripts on the same site. It is fine for
  learning and demo data — **never** store passwords, ID numbers or real client files.
- No real file upload: the app stores text *about* a document (a title, date and description).
- No user accounts, no server, no sharing between people.

### Ideas to extend it later
1. Add a "favourite" star and a filter for favourites.
2. Export all documents to a `.json` file (a download, still no backend).
3. Add custom categories instead of the fixed six.
4. Learn `fetch()` by loading sample data from a public JSON file.
5. Rebuild the same app in React — you will recognise every concept.

---

## Built with
HTML5 · CSS3 (Grid, Flexbox, custom properties) · vanilla JavaScript (ES6+), no dependencies.

Licence: MIT — free to use in your own portfolio.
