# Reclaim — Smart Lost & Found System

A responsive, privacy-first **Smart Lost & Found** web application built for the **LVI Holdings IT Internship** technical assignment. It helps people report lost and found belongings, search smartly, discover likely matches automatically **without any external AI APIs**, and mark items as recovered — with all data persisted in browser `localStorage`.

> **Live Demo:** https://pavans-07.github.io/Smart-Lost-Found/ *(enable GitHub Pages → Source: GitHub Actions, or import on Vercel/Netlify)*
> **GitHub Repo:** https://github.com/PAVANS-07/Smart-Lost-Found

---

## Key Features

- **Report Lost & Found Items** — Add items with title, description, category, color, brand, date, location (with quick campus chips), contact details, and drag-and-drop image upload. Uploaded photos are automatically resized & compressed via HTML5 `<canvas>` so they fit cleanly in `localStorage`.
- **Live Match Preview While Typing** — As a user types a new lost or found report, the form immediately checks existing reports and highlights potential matches before submission.
- **Smart Search & Filters** — Full-text **synonym-aware search** (searching `airpods` also surfaces `Lost black Apple earbuds`!), status pills (`All`, `Lost`, `Found`, `Recovered`), category & color filters, and sorting (`Newest`, `Oldest`, `Highest match %`).
- **Suggested Matches (Match Radar)** — Automatically pairs open lost and found items, displays animated SVG **match percentage rings**, highlights matched keywords, flags color conflicts, includes an adjustable confidence slider, and provides an expandable **6-factor score breakdown**.
- **Interactive Match Lab** — A dedicated playground pre-loaded with the assignment challenge (`"Lost black Apple earbuds"` ↔ `"Found black AirPods near the cafeteria"`) where anyone can test custom phrases live and inspect every scoring factor.
- **Mark as Recovered & Confirm Reunion** — Mark individual items as recovered with an optional note, or confirm a matched pair together from the Matches tab (linking both items). Supports reopening items and **Undo** toasts.
- **Browser Local Storage Utilities** — Versioned `localStorage` persistence with quota-error protection, plus JSON Backup Export, JSON Import, Restore Demo Data, and Clear All.
- **Creative UI/UX** — Warm editorial design system, responsive mobile-first layout, optional **Dark Mode**, accessible keyboard navigation (`Escape` closes modals, ARIA labels, semantic HTML), and crisp offline-ready SVG illustrations.
- **Basic SEO Optimisation** — Semantic HTML5, meta description/keywords/robots/theme-color, Open Graph & Twitter Card tags, JSON-LD `WebApplication` schema, custom SVG favicon, `robots.txt`, and `sitemap.xml`.

---

## How the Matching Logic Works (Zero External AI APIs)

All matching runs deterministically in JavaScript inside [`src/engine/matcher.js`](src/engine/matcher.js), powered by a small domain knowledge base in [`src/data/knowledgeBase.js`](src/data/knowledgeBase.js).

### 1. Text Normalization & Tokenization
Lowercases text, removes punctuation and possessives, strips stop words and report-intent verbs (`lost`, `found`, `near`, `the`, `my`), and applies lightweight plural stemming (`earbuds` → `earbud`, `keys` → `key`).

### 2. Greedy Multi-Word Synonym & Brand Mapping
Before inspecting individual words, the engine scans for multi-word phrases (longest first) and maps them to **canonical concepts**:
- `"apple earbuds"` → concept `airpods`, concept `earbuds`, brand `apple`
- `"airpods"` → concept `airpods`, concept `earbuds`, brand `apple`
- `"hydro flask"` → concept `bottle`, brand `hydroflask`
- `"bifold"` / `"cardholder"` → concept `wallet`

### 3. Six-Factor Weighted Scoring (0–100%)

| Factor | Max Points | How It Works |
| :--- | :---: | :--- |
| **Synonym & Concept Match** | **40** | Weighted overlap of canonical concepts (specific terms like `airpods` score higher than broad terms like `bag`) plus inferred/explicit brand match bonus. |
| **Keyword & Typo Similarity** | **15** | Token-level **Levenshtein edit distance** (catches typos like `airpds` or `chargerr`) blended with **Dice character bigram similarity**. |
| **Color Family** | **15** | Normalizes shades (`matte black`, `charcoal`, `midnight` → `black`). Awards `+15` on match, neutral `+6` if unspecified, small `+4` for close lighting shades, and `-8` penalty for direct conflicts (e.g. `red` vs `black`). |
| **Category Alignment** | **10** | Exact category (`+10`), related category like `Audio` ↔ `Electronics` (`+7`), or auto-inferred category from detected product keywords (`+8`). |
| **Location Proximity** | **10** | Exact match (`+10`), substring/token overlap (`+6–8`), or same semantic zone (`Cafeteria` ↔ `Canteen` / `Dining Hall` = `+7`). |
| **Date Timeline** | **10** | Same day (`+10`), found 1–2 days after lost (`+9`), decaying smoothly over 30 days. Mild tolerance for `-1 day` typos (`+5`). |

**Guardrail:** Pairs with zero concept, brand, or meaningful keyword overlap are capped at `34%` so two unrelated black items lost on the same day never falsely appear as a strong match.

### Challenge Example Trace
- **Lost:** `"Lost black Apple earbuds"`
- **Found:** `"Found black AirPods near the cafeteria"`
- **Result:** **84% High Match** (raw text only) — both resolve to canonical concepts `{airpods, earbuds}` + brand `apple` (`+40`), keyword/bigram similarity (`+8`), shared color family `black` (`+15`), inferred category `Audio` (`+8`), neutral location (`+3`), and same-day timeline (`+10`). With full metadata in the pre-loaded demo dataset (`Canteen Seating Area` ↔ `Cafeteria`, `+1 day`), it scores **82% High Match**.

---

## Project Structure

```text
├── public/                     # favicon.svg, og-image.svg, robots.txt, sitemap.xml
├── src/
│   ├── components/             # Modular UI (Sidebar, TopBar, Overview, FilterBar, ItemCard, ItemsTable, RecoveryBoard, MatchRadar, MatchLab, Modals...)
│   ├── data/
│   │   ├── knowledgeBase.js    # Synonym clusters, brand map, color families, location zones
│   │   └── seedData.js         # Pre-loaded realistic items (including the AirPods challenge pair)
│   ├── engine/
│   │   └── matcher.js          # Explainable 6-factor matching engine
│   ├── styles/                 # Design tokens (light + dark) and responsive CSS
│   ├── utils/                  # localStorage wrapper, canvas image compressor, format helpers
│   ├── App.jsx                 # State management & view orchestration
│   └── main.jsx                # App entry point
├── tests/
│   └── matching.test.js        # Automated unit tests for the matching engine
├── .github/workflows/deploy.yml # One-click GitHub Pages deployment
├── netlify.toml                # Netlify SPA config
├── vercel.json                 # Vercel SPA & security headers config
└── index.html                  # Semantic HTML + SEO meta tags + JSON-LD
```

---

## Getting Started Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run matching engine tests
npm run test:match

# 4. Build for production
npm run build
npm run preview
```

---

## Deployment

### Option A — Vercel (Fastest)
1. Push this repository to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new) (Vercel auto-detects Vite + `vercel.json`).
3. Click **Deploy**.

### Option B — Netlify
1. Push to GitHub and connect the repo on Netlify (`netlify.toml` is pre-configured).
2. Build command: `npm run build` · Publish directory: `dist`.

### Option C — GitHub Pages
1. Push to `main` on GitHub.
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` builds and publishes automatically.

---

## Interview Quick-Modification Guide

- **Add a new synonym pair** (e.g., `"kindle"` ↔ `"e-book reader"`): Edit `CONCEPT_SYNONYMS` in `src/data/knowledgeBase.js`.
- **Tune factor weights** (e.g., make location worth 20 pts instead of 10): Adjust the caps in `scoreMatch()` inside `src/engine/matcher.js`.
- **Change default match threshold**: Update `useState(35)` in `src/App.jsx`.
- **Customize theme colors**: Edit CSS variables in `src/styles/tokens.css`.
