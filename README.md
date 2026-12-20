# Reclaim — Smart Lost & Found System

A responsive, privacy-conscious **Smart Lost & Found** web application developed for the **LVI Holdings IT Internship Technical Assignment**.

Reclaim helps users report lost and found belongings, discover potential matches automatically, search using intelligent filters, and mark items as recovered. It features a custom-built matching engine that works entirely in JavaScript without relying on external AI APIs or backend services.

**Live Demo:** https://smart-lost-found-ten.vercel.app/  
**GitHub Repository:** https://github.com/PAVANS-07/Smart-Lost-Found

---

## Key Features

### 1. Lost & Found Item Reporting
- Report lost and found belongings with detailed information.
- Add title, description, category, color, brand, date, location, and contact details.
- Upload images using drag-and-drop functionality.
- Automatically resize and compress uploaded images using HTML5 Canvas.
- Quick location selection through predefined campus location chips.

### 2. Intelligent Matching Engine
- Automatically identifies potential matches between lost and found reports.
- Displays live match suggestions while users fill out the reporting form.
- Uses synonym mapping, keyword similarity, color matching, category alignment, location proximity, and date comparison.
- Provides explainable match scores with a detailed six-factor breakdown.
- Highlights matched keywords and potential color conflicts.

### 3. Smart Search & Filtering
- Full-text search with synonym awareness.
- Searching for `AirPods` can also identify reports mentioning `Apple earbuds`.
- Filter reports by:
  - All
  - Lost
  - Found
  - Recovered
- Additional filters for categories and colors.
- Sort items by newest, oldest, and highest match percentage.

### 4. Match Radar
- Automatically pairs open lost and found reports.
- Displays animated SVG match percentage indicators.
- Includes adjustable confidence thresholds.
- Provides detailed scoring explanations.
- Highlights potential matches and conflicting information.

### 5. Recovery Board (Kanban)
- 4-column visual pipeline covering **Lost (Open)**, **Found (Open)**, **Match Suggested**, and **Recovered**.
- Drag any open item directly into **Recovered** using the HTML5 Drag & Drop API.
- One-click **Recover** and **Reopen** actions on every card.

### 6. Recovery Management
- Mark individual items as recovered.
- Confirm matching lost and found pairs together.
- Add optional recovery notes.
- Reopen previously recovered reports.
- Includes undo functionality through notification toasts.

### 7. Local Data Management
- Browser-based persistence using `localStorage`.
- Versioned data storage.
- Protection against storage quota errors.
- Export reports as JSON backups.
- Import previously exported JSON data.
- Restore demonstration data.
- Clear all stored data.

### 8. UI/UX & Accessibility
- Modern, responsive, mobile-first **Magic Bento** interface with monochrome white glow.
- Dark and light modes.
- 12 real local product photos stored in `public/images/`.
- Keyboard navigation support.
- Semantic HTML and ARIA labels.
- Accessible modal interactions.
- Custom SVG icons and confidence rings.

### 9. SEO Optimization
- Semantic HTML5 structure.
- Meta descriptions and keywords.
- Open Graph and Twitter Card metadata.
- JSON-LD WebApplication structured data.
- Custom SVG favicon.
- `robots.txt` and `sitemap.xml`.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Component-based frontend development |
| JavaScript (ES6+) | Application logic and matching algorithm |
| HTML5 | Semantic application structure |
| CSS3 | Responsive styling and animations |
| HTML5 Canvas | Image resizing and compression |
| SVG | Icons, illustrations, and match indicators |
| LocalStorage | Browser-side data persistence |
| Vite | Development server and build tooling |
| Git & GitHub | Version control |
| Vercel | Application deployment |

---

## How the Matching Algorithm Works

Reclaim uses a custom-built, deterministic JavaScript matching engine without external AI APIs.

The matching logic is implemented in:

- `src/engine/matcher.js`
- `src/data/knowledgeBase.js`

The engine evaluates lost and found reports using six weighted factors.

### 1. Text Normalization & Tokenization

- Converts text to lowercase.
- Removes punctuation and possessives.
- Removes common stop words and report-intent words.
- Applies lightweight plural stemming.

Example:

`earbuds` → `earbud`  
`keys` → `key`

### 2. Synonym & Brand Mapping

The engine identifies equivalent product names and maps them to canonical concepts.

| Input | Canonical Mapping |
|---|---|
| Apple earbuds | AirPods, earbuds, Apple |
| AirPods | AirPods, earbuds, Apple |
| Hydro Flask | Bottle, Hydro Flask |
| Bifold | Wallet |
| Cardholder | Wallet |

Multi-word phrases are processed before individual words to improve matching accuracy.

### 3. Six-Factor Weighted Scoring

Each potential match receives a score between 0% and 100%.

| Matching Factor | Maximum Points | Description |
|---|---:|---|
| Synonym & Concept Match | 40 | Identifies equivalent product names, concepts, and brands. |
| Keyword & Typo Similarity | 15 | Uses Levenshtein edit distance and Dice character bigram similarity. |
| Color Family | 15 | Identifies matching shades and penalizes conflicting colors. |
| Category Alignment | 10 | Compares exact, related, or automatically inferred categories. |
| Location Proximity | 10 | Compares locations using exact matches, token overlap, and semantic zones. |
| Date Timeline | 10 | Evaluates the time difference between lost and found reports. |
| **Total** | **100** | |

### 4. Matching Guardrail

To prevent unrelated items from receiving misleadingly high scores, reports with no meaningful concept, brand, or keyword overlap have their matching score capped at 34%.

This helps reduce false-positive matches.

### 5. Assignment Challenge Example

**Lost Report:** Lost black Apple earbuds

**Found Report:** Found black AirPods near the cafeteria

Both descriptions resolve to related canonical concepts:

- AirPods
- Earbuds
- Apple
- Black

The engine then evaluates keyword similarity, color, category, location, and date information to calculate the final matching percentage (**84% High Match** on raw text, **82% High Match** in the pre-loaded dataset).

---

## Application Screenshots

### Dashboard (Light Mode)
![Dashboard](screenshots/dashboard.png)

### Lost & Found Items
![Lost & Found Items](screenshots/lost-and-found-items.png)

### Smart Match Radar
![Smart Match Radar](screenshots/smart-match-radar.png)

### Recovery Board
![Recovery Board](screenshots/recovery-board.png)

### Dark Mode
![Dark Mode](screenshots/dark-mode.png)

---

## Project Structure

```text
Smart-Lost-Found/
│
├── public/
│   ├── images/
│   ├── favicon.svg
│   ├── og-image.svg
│   ├── robots.txt
│   └── sitemap.xml
│
├── screenshots/
│   ├── dashboard.png
│   ├── lost-and-found-items.png
│   ├── smart-match-radar.png
│   ├── recovery-board.png
│   └── dark-mode.png
│
├── src/
│   ├── components/
│   │   ├── ConfidenceRing.jsx
│   │   ├── DataMenu.jsx
│   │   ├── FilterBar.jsx
│   │   ├── ItemCard.jsx
│   │   ├── ItemDetailModal.jsx
│   │   ├── ItemsTable.jsx
│   │   ├── MagicBentoGrid.jsx
│   │   ├── MagicBentoOverview.jsx
│   │   ├── MagicTopNav.jsx
│   │   ├── MatchRadar.jsx
│   │   ├── RecoverModal.jsx
│   │   ├── RecoveryBoard.jsx
│   │   ├── ReportModal.jsx
│   │   └── Toast.jsx
│   │
│   ├── data/
│   │   ├── knowledgeBase.js
│   │   └── seedData.js
│   │
│   ├── engine/
│   │   └── matcher.js
│   │
│   ├── styles/
│   │   ├── app.css
│   │   ├── magic-bento.css
│   │   └── tokens.css
│   │
│   ├── utils/
│   │   ├── format.js
│   │   ├── image.js
│   │   └── storage.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── tests/
│   └── matching.test.js
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── netlify.toml
├── vercel.json
├── index.html
└── package.json
```

---

## Getting Started Locally

Follow these steps to run the application on your local machine.

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/PAVANS-07/Smart-Lost-Found.git
```

### 2. Navigate to the Project Directory

```bash
cd Smart-Lost-Found
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the application.

### 5. Run Matching Engine Tests

```bash
npm run test:match
```

### 6. Build for Production

```bash
npm run build
```

### 7. Preview Production Build

```bash
npm run preview
```

---

## Current Limitations

- Data is stored locally in the browser using `localStorage`.
- Reports are not synchronized across different users or devices.
- Clearing browser data may remove saved reports unless a backup is available.
- The matching engine relies on predefined synonym mappings and deterministic scoring.
- There is currently no server-side authentication or centralized database.

---

## Future Enhancements

- Backend integration using Spring Boot or Node.js.
- Database integration using PostgreSQL or MongoDB.
- User authentication and role-based access control.
- Cloud-based image storage.
- Real-time notifications for potential matches.
- Advanced matching using machine learning.
- Administrative dashboard for managing reports.
- Cross-device data synchronization.

---

## Privacy & Data Handling

Reclaim follows a browser-based data storage approach.

- Application reports are stored in the user's browser.
- No external AI APIs are required for matching.
- Images are compressed before being stored.
- Users can export or clear their locally stored information.

Since the application currently uses browser storage, data is not automatically synchronized or protected by server-side access controls.

---

## Author

GitHub: https://github.com/PAVANS-07/Smart-Lost-Found

Live Application: https://smart-lost-found-ten.vercel.app/
