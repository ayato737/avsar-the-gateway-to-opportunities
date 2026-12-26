# Avsar (अवसर) — The Gateway to Opportunities

Avsar is a bilingual (English / Hindi) web application built to help students across India discover verified government-backed competitive exams, national scholarships, free skill programmes, and stipend apprenticeships/internships without middlemen or fake fee portals.

## Key Features

- **100% Deterministic "Am I eligible?" Checker (`evaluateEligibility`)**: Evaluates student profiles (`age`, `educationLevel`, `stream`, `category`, `gender`, `incomeRange`, `state`) strictly against structured notice fields (`Not specified in notice` when omitted), shows a rule-by-rule `✓` / `✗` breakdown, persists required-document checkboxes in `localStorage`, and links to the official notice.
- **Live Deadlines & Link Verification**: Dynamically computes active, closing-soon (`<= 7` days), unconfirmed, and expired statuses from deadline dates; hides expired items by default behind a **Show expired** toggle; flags stale verifications (`> 30` days); and disables dead Apply links using `link_status` from `scripts/check-links.js`.
- **Why Avsar Overview**: Highlights external cited research alongside live statistics computed directly from the opportunity catalog.
- **5-Stage Application Tracker**: Kanban pipeline (`Saved`, `Preparing`, `Applied`, `Result Awaited`, `Done`) with personal notes, document readiness tracking, Google Calendar links, and `.ics` calendar downloads.
- **JEE Main 2026 & NEET UG 2026 Predictors**: Shift-wise marks-to-percentile and All India Rank estimators with category qualifying cutoff comparisons and saved score estimates.
- **Notice Explainer & "Is this real?" Checker**: Rule-based heuristic screening for WhatsApp forwards, phishing domains, suspicious fee demands, and 5-bullet official circular summaries.
- **Bilingual UI & Theme Support**: Instant English / Hindi (`हिंदी`) toggle and Light / Dark mode across desktop and mobile viewports.

## Project Structure

```text
avsar-eligibility/
├── index.html                  # Vite HTML entry point
├── package.json                # Scripts & React/Vite/Tailwind dependencies
├── postcss.config.js           # PostCSS configuration
├── tailwind.config.js          # Navy / Saffron / Tiranga Tailwind theme
├── vercel.json                 # Vercel Vite deployment configuration
├── link-report.json            # Latest official link verification report
├── scripts/
│   └── check-links.js          # Zero-dependency Node 18+ URL checker
└── src/
    ├── main.jsx                # React 18 mount + evaluateEligibility self-tests
    ├── App.jsx                 # Application state, auth/profile, and modal routing
    ├── index.css               # Tailwind layers & custom glass/tricolour utilities
    ├── data/
    │   ├── i18n.js             # English & Hindi translation strings
    │   ├── opportunities.js    # Structured official opportunity records
    │   ├── predictors.js       # JEE Main & NEET UG interpolation tables
    │   └── scamSamples.js      # Heuristic rules & sample circulars
    ├── utils/
    │   ├── dates.js            # Live deadline parsing, urgency, and .ics helpers
    │   ├── eligibility.js      # evaluateEligibility, evaluateMatch & test suite
    │   ├── search.js           # Fuzzy Levenshtein multi-field search
    │   └── storage.js          # Safe localStorage helpers & tracker stages
    └── components/
        ├── AppFooter.jsx       # Footer + computed Data health status line
        ├── Badges.jsx          # StatusBadge, OfficialApplyAction & TrustBadge
        ├── DashboardView.jsx   # Authenticated discovery & deadline feed
        ├── Icons.jsx           # Inline SVG Icon registry & HighlightText
        ├── LandingPageView.jsx # Hero, Why Avsar, Predictor & category overview
        ├── Modals.jsx          # Eligibility, Auth, Preview, Verify & Report modals
        ├── Navbar.jsx          # Navigation, search dropdown & deadline bell alerts
        ├── NoticeExplainerView.jsx
        ├── OpportunityCard.jsx
        ├── Predictors.jsx
        ├── SearchAndFilters.jsx
        ├── TrackerView.jsx
        └── WhyAvsarSection.jsx
```

## Getting Started

**Prerequisites**: Node.js `18+` and `npm`.

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build production bundle (outputs to dist/)
npm run build

# Preview production bundle locally
npm run preview
```

## Official Link Verification

Check all `official_url` entries in `src/data/opportunities.js` (10s timeout, `HEAD` with `GET` fallback, follows redirects) and regenerate `link-report.json`:

```bash
npm run check-links
```

## Deployment on Vercel

This repository includes `vercel.json` pre-configured for Vite (`npm run build` -> `dist/`). Import the repository in Vercel or deploy directly with the Vercel CLI (`vercel --prod`).
