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
- **Personal welcome and owl identity** — opening the app begins at a branded welcome screen; set a display name in Profile & settings.
- **Personal subjects** — choose from built-ins, add your own subjects, and use them in session logs.
- **Goal notifications** — opt-in browser reminders at a chosen time while the app is open. Browser-only apps cannot deliver timed notifications while fully closed without a push service.
- **Study calendar and festival watermark** — browse study/revision dates, see curated festival marks, add personal festival dates, and see the celebration watermark on that date.
- **Privacy and local profile controls** — read the local-data policy, exit to the welcome screen, or remove profile and records from this browser.

## Editing and customizing this app

The source is public in the GitHub repository below. To make it your own, use GitHub’s **Fork** button to create a copy under your account, then edit that copy or clone it to your computer.

- Edit visible text in `index.html`.
- Change colors, spacing, cards and mobile layout in `style.css`.
- Change data rules, calculations and storage in `script.js`.
- Add or replace screenshots in `screenshots/`.
- Update the app title and offline settings in `manifest.json`.

After GitHub Pages is enabled for your fork, the Pages workflow redeploys the app automatically. Each visitor's study records remain separate inside that visitor's own browser `localStorage`.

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
| Profile and reminders | Editable local display name, custom subjects, permission-based in-app goal notifications. |
| Calendar and privacy | Study/revision calendar, configurable festival dates, privacy details, local-data removal. |

## Getting started

1. Download or clone this project.
2. Open `index.html` in a modern browser. No installation, build, server, or API key is required.
3. For GitHub Pages, publish the repository's root (or the folder containing these files) as the Pages site. The app uses `localStorage` on each visitor's device.

## Submission links

- **Repository:** https://github.com/devisarita88793-bot/studysprint-smart-study-planner
- **Live preview:** https://devisarita88793-bot.github.io/studysprint-smart-study-planner/ (available after GitHub Pages is enabled for the repository).

The page loads Tailwind CSS, Google Fonts, and Chart.js from their public CDNs, so an internet connection is needed for those assets. Core data entry and storage are handled locally in the browser.

## Project files

- `index.html` — semantic app structure and CDN references.
- `style.css` — responsive layout and component styling.
- `script.js` — validation, local storage, dashboard rendering, filters, timer, alerts, countdown, and coach logic.
- `manifest.json` — PWA name, colors, start URL, and icon metadata.
- `sw.js` — offline asset caching and install support.
- `icon.svg` — app icon for browser and PWA surfaces.
- `owl.svg` — StudySprint owl brand illustration and app icon.
- `README.md` — project documentation.

## Screenshots

| Desktop welcome | Mobile welcome (360px) |
| --- | --- |
| ![Desktop welcome screen](screenshots/welcome-desktop.png) | ![Mobile welcome screen](screenshots/welcome-mobile.png) |

| Desktop dashboard | Mobile dashboard |
| --- | --- |
| ![Desktop dashboard](screenshots/dashboard-desktop.png) | ![Mobile dashboard](screenshots/dashboard-mobile.png) |

Screenshots use the fictional sample study records. The welcome preview may show the profile name entered in the local browser; a new visitor can set their own name in Profile & settings.

## Libraries and tools

- **Tailwind CSS** — utility CSS framework, loaded through the CDN.
- **Chart.js** — interactive study-time bar chart, loaded through the CDN.
- **Google Fonts** — DM Sans and Manrope typography, loaded through Google Fonts CDN with system-font fallbacks.
- **Vanilla JavaScript / HTML5 / CSS / SVG** — app logic, semantic structure, responsive styling and owl artwork.
- **Service Worker and Web App Manifest** — browser-standard APIs for offline caching and installation.
- **GitHub Actions** — automated GitHub Pages deployment workflow (requires Pages to be enabled for the repository).
- **Playwright** — browser interaction, responsive and feature verification.
- **AI assistance** — GitHub Copilot was used to help create and refine the application.

## Privacy and storage

All session records, the weekly goal, profile name, chosen subjects, festival dates and exam date are stored in the browser's `localStorage` under the `studysprint-data-v1` key. No data is sent to a StudySprint server. Clearing the browser's site data will remove saved profile/session data; use **Forget profile and local data** to remove it from within the app, or **Reset Sample Data** to return to the included starter dataset.
