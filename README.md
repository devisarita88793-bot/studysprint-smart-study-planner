# StudySprint – Smart Study Planner

StudySprint is a responsive, mobile-first study planner that helps learners record focused sessions, keep an eye on weekly goals, and decide what to study next. It is built with HTML5, Tailwind CSS (CDN), custom CSS, vanilla JavaScript, and Chart.js (CDN). There is no build step, account, backend, or API key. Study records and preferences are saved in the current browser using `localStorage`.

## Features

### Core features

1. **Browser-only data and sample records** — first launch seeds realistic Maths, Science, English, and History sessions and a 10-hour weekly goal. Data persists after a refresh. **Reset Sample Data** restores the sample records and defaults.
2. **Add sessions with validation** — record a date, subject (including a custom subject), whole minutes studied, and confidence from 1–5. The form rejects missing fields, impossible dates, future dates, non-positive minutes, and missing/out-of-range confidence with clear messages.
3. **Saved history, edit, and delete** — sessions appear newest first with confidence stars. Edit or delete any session; dashboard metrics, alerts, goal progress, and chart update immediately.
4. **Filter and search** — search subjects, filter by subject, and select all time, the last seven calendar days, or a custom date range.
5. **Weekly goal and dashboard** — set a weekly study-hours goal. The dashboard shows hours in the last seven days (today and the six preceding days), the lowest average-confidence subject, goal percentage, progress bar, and an interactive Chart.js bar chart of weekly time per subject.
6. **Dynamic smart alerts** — alerts identify subjects not studied for at least three days (or not yet studied) and calculate how many hours remain toward the weekly target. Alerts are recalculated after every session change.

### Bonus features

- **Pomodoro focus timer** — 25-minute study and 5-minute break cycles. On completion of a study cycle, 25 minutes are added to the minutes field in the session form; save the form to record it.
- **Exam countdown** — set an exam date using the calendar widget to see the days remaining.
- **Rule-based Smart Study Coach** — personalized, local tips based on confidence, weekly progress, and subject variety. No external AI service is used.
- **Spaced repetition revision queue** — low-confidence 1–2 star sessions automatically create 1-day, 3-day, and 7-day revision reminders with due, today, and overdue badges.
- **Exam readiness score** — a 0–100 score combines weekly goal progress with average confidence.
- **CSV report export** — download the complete study history as a spreadsheet-friendly CSV file.
- **Progressive Web App support** — installable from supporting browsers with an app manifest, app icon, and offline service-worker cache.
- **Judge-friendly demo controls** — load realistic demo data or clear every record with one explicit action.

## Editing and customizing this app

Anjali keeps full source control through the public GitHub repository below. All source files can be downloaded, edited locally, or changed directly on GitHub.

- Edit visible text in `index.html`.
- Change colors, spacing, cards and mobile layout in `style.css`.
- Change data rules, calculations and storage in `script.js`.
- Add or replace screenshots in `screenshots/`.
- Update the app title and offline settings in `manifest.json`.

After a GitHub edit, the Pages workflow redeploys the app automatically. GitHub is the source of truth, and each visitor's study records remain separate inside that visitor's own browser `localStorage`.

## Competition requirement checklist

| Area | Implementation |
| --- | --- |
| F1 – Add entry | Required date, subject, positive whole minutes and confidence rating validation; rejects future/impossible dates. |
| F2 – Saved history | Browser `localStorage`; newest-first history persists across refresh and reopen. |
| F3 – Edit/delete | Inline edit and delete actions immediately refresh the dashboard, chart, progress, alerts and coach. |
| F4 – Filter/search | Subject search, subject filter, all-time/7-day/custom date filters. |
| F5 – Goal/dashboard | Editable 10-hour default goal, 7-day total, weakest subject, progress bar and subject chart. |
| F6 – Smart alerts | A 3+ day inactivity alert and dynamic remaining-hours/goal-achieved alert. |
| Mobile | Responsive at 360px with a fixed quick-navigation bar and horizontally contained history table. |
| Privacy | Fictional sample data only; no login, account, API key or backend. |
| PWA | Installable manifest and offline service worker on supported browsers. |
| Export | Complete session history exported as CSV. |

## Getting started

1. Download or clone this project.
2. Open `index.html` in a modern browser. No installation, build, server, or API key is required.
3. For GitHub Pages, publish the repository's root (or the folder containing these files) as the Pages site. The app uses `localStorage` on each visitor's device.

## Submission links

- **Repository:** https://github.com/devisarita88793-bot/studysprint-smart-study-planner
- **Live preview:** configure GitHub Pages from **Settings → Pages → Source: GitHub Actions**. The included workflow will deploy `main` automatically.

The page loads Tailwind CSS, Google Fonts, and Chart.js from their public CDNs, so an internet connection is needed for those assets. Core data entry and storage are handled locally in the browser.

## Project files

- `index.html` — semantic app structure and CDN references.
- `style.css` — responsive layout and component styling.
- `script.js` — validation, local storage, dashboard rendering, filters, timer, alerts, countdown, and coach logic.
- `manifest.json` — PWA name, colors, start URL, and icon metadata.
- `sw.js` — offline asset caching and install support.
- `icon.svg` — app icon for browser and PWA surfaces.
- `README.md` — project documentation.

## Screenshots

| Desktop dashboard | Mobile dashboard |
| --- | --- |
| ![Desktop dashboard](screenshots/desktop.png) | ![Mobile dashboard](screenshots/mobile.png) |

Screenshots show the same fictional demo dataset and are captured at 1440px desktop and 360px mobile widths.

## Libraries and tools

- **Tailwind CSS** — utility CSS framework, loaded through the CDN.
- **Chart.js** — interactive study-time bar chart, loaded through the CDN.
- **Vanilla JavaScript / HTML5 / CSS** — app logic, semantic structure, and responsive custom styling.
- **AI assistance** — GitHub Copilot was used to help create and refine the application.

## Privacy and storage

All session records, the weekly goal, and the exam date are stored in the browser's `localStorage` under the `studysprint-data-v1` key. No data is sent to a server. Clearing the browser's site data will remove saved sessions; use **Reset Sample Data** to return to the included starter dataset.
