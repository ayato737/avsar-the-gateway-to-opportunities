# Changelog

## [1.0.0] - 2026-12-27

### Initial Release
- **Bilingual Opportunity Gateway**: Launched Avsar (`अवसर`) in English and Hindi (`हिंदी`) with Light and Dark theme support using React 18, Vite 5, and Tailwind CSS 3.
- **Deterministic Eligibility Checker**: Added `evaluateEligibility` rule-by-rule verification against structured notice fields, persistent `localStorage` document checklists, and official notice links.
- **Live Deadlines & Link Health**: Added dynamic deadline status calculation (`Open`, `Closing soon`, `Expired`, `Date not confirmed`), `"Show expired"` filtering, verification staleness warnings, and `scripts/check-links.js` official link reporting.
- **Application Tracker**: Built a 5-stage Kanban pipeline (`Saved`, `Preparing`, `Applied`, `Result Awaited`, `Done`) with personal notes, document readiness progress, and `.ics` / Google Calendar exports.
- **Exam Predictors & Notice Explainer**: Included JEE Main 2026 & NEET UG 2026 rank/percentile estimators, heuristic notice fraud screening, and `"Why Avsar"` research overview.
