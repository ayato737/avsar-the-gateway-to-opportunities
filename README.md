<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/logo/avsar-logo-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./docs/logo/avsar-logo-light.svg" />
  <img alt="Avsar logo" src="./docs/logo/avsar-logo-light.svg" width="88" />
</picture>

# Avsar (अवसर)

**The Gateway to Opportunities.**

A bilingual (English / Hindi) opportunity gateway built to help students across India discover verified entrance exams, national scholarships, free skill courses, and stipend internships without middlemen.

<p>
  <a href="https://avsar-the-gateway-to-opportunities.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-avsar--the--gateway--to--opportunities.vercel.app-FF671F?style=for-the-badge" alt="Live Demo" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-18-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3" />
  <img src="https://img.shields.io/badge/Vercel-Deployed-0B2545?style=flat-square&logo=vercel&logoColor=white" alt="Vercel Deployed" />
</p>

<p>
  <a href="https://avsar-the-gateway-to-opportunities.vercel.app"><strong>Launch Live Prototype →</strong></a>
  &nbsp;·&nbsp;
  <a href="#overview">Overview</a>
  &nbsp;·&nbsp;
  <a href="#key-features">Features</a>
  &nbsp;·&nbsp;
  <a href="#screenshots">Screenshots</a>
  &nbsp;·&nbsp;
  <a href="#getting-started">Setup</a>
</p>

</div>

---

## Overview

Students often hear about scholarships and national schemes through word of mouth, miss closing dates, or struggle with scattered portals and unfamiliar forms.

**Avsar** brings verified opportunities into one clear, bilingual interface. Every listing surfaces official source links, live deadline status, and deterministic rule-by-rule eligibility checks with zero middlemen.

> **Prototype scope:** Avsar is a client-side frontend prototype powered by an embedded catalog (`EMBEDDED_OPPORTUNITIES`) and local browser persistence (`localStorage`), with no backend database, user authentication server, or automated live portal scraping.

---

## Key Features

| Feature | What it provides |
| --- | --- |
| **Deterministic Eligibility Checker** | Evaluates age, education, stream, category, gender, income, and state directly against notice fields, marking unspecified rules cleanly instead of guessing. |
| **Live Deadlines & Link Health** | Computes active, closing-soon, unconfirmed, and expired statuses; hides expired listings behind a toggle; and flags unreachable links checked via `scripts/check-links.js`. |
| **Application Tracker & Checklists** | 5-stage Kanban workflow (`Saved` → `Done`) with persistent document checklists, personal notes, and `.ics` calendar downloads. |
| **Exam Predictors & Fraud Guard** | Interactive JEE Main 2026 & NEET UG 2026 estimators alongside a rule-based notice authenticity screener in English and Hindi. |

---

## Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/01-landing-page.png" alt="Avsar landing page" width="100%" />
      <br /><sub><strong>Landing page</strong> — bilingual hero, search bar, and research summary</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/02-discovery-dashboard.png" alt="Opportunity discovery dashboard" width="100%" />
      <br /><sub><strong>Discovery dashboard</strong> — search, filter chips, and verified cards</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/03-eligibility-checker.png" alt="Deterministic eligibility checker modal" width="100%" />
      <br /><sub><strong>Eligibility checker</strong> — rule-by-rule breakdown and document list</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/04-application-tracker.png" alt="Populated application tracker" width="100%" />
      <br /><sub><strong>Application tracker</strong> — 5-stage pipeline with persistent checklists</sub>
    </td>
  </tr>
</table>

---

## Tech Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS 3 (`Inter` & `Noto Sans Devanagari`)
- **State & Utilities:** Browser `localStorage`, Node 18+ link verification script (`scripts/check-links.js`)
- **Hosting:** Vercel (`vercel.json`)

---

## Getting Started

```bash
git clone https://github.com/ayato737/avsar-the-gateway-to-opportunities.git
cd avsar-the-gateway-to-opportunities
npm install
npm run dev
```

Run `npm run check-links` with Node 18+ to verify official URLs and refresh `link-report.json`.
