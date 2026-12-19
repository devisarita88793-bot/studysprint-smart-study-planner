(() => {
  "use strict";

  const STORAGE_KEY = "studysprint-data-v1";
  const BASE_SUBJECTS = ["Maths", "Science", "English", "History", "Computer"];
  const COLORS = ["#8273ef", "#32b895", "#f0a94f", "#e27691", "#58a4df", "#a778bd", "#7d9a64"];
  const FIXED_FESTIVALS = {
    "01-01": { name: "New Year", emoji: "🎉" },
    "01-14": { name: "Makar Sankranti", emoji: "🪁" },
    "01-26": { name: "Republic Day", emoji: "🇮🇳" },
    "03-08": { name: "International Women's Day", emoji: "🌷" },
    "04-14": { name: "Baisakhi", emoji: "🌾" },
    "08-15": { name: "Independence Day", emoji: "🇮🇳" },
    "09-05": { name: "Teachers' Day", emoji: "📚" },
    "10-02": { name: "Gandhi Jayanti", emoji: "🕊️" },
    "11-14": { name: "Children's Day", emoji: "🎈" },
    "12-25": { name: "Christmas", emoji: "🎄" }
  };
  const YEAR_FESTIVALS = {
    "2026-03-04": { name: "Holi", emoji: "🎨" },
    "2026-10-20": { name: "Dussehra", emoji: "🏹" },
    "2026-11-08": { name: "Diwali", emoji: "🪔" },
    "2027-03-22": { name: "Holi", emoji: "🎨" },
    "2027-10-09": { name: "Dussehra", emoji: "🏹" },
    "2027-10-29": { name: "Diwali", emoji: "🪔" }
  };
  const $ = (selector) => document.querySelector(selector);
  const today = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const shiftDate = (days) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const sampleData = () => ({
    goalHours: 10,
    examDate: "",
    profileName: "",
    customSubjects: [],
    reminders: { enabled: false, time: "18:00", lastSent: "" },
    festivals: [],
    sessions: [
      { id: "sample-maths", date: shiftDate(0), subject: "Maths", minutes: 45, confidence: 3 },
      { id: "sample-science", date: shiftDate(-4), subject: "Science", minutes: 60, confidence: 2 },
      { id: "sample-english", date: shiftDate(-1), subject: "English", minutes: 50, confidence: 4 },
      { id: "sample-history", date: shiftDate(-2), subject: "History", minutes: 40, confidence: 5 }
    ]
  });
  const loadData = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const fresh = sampleData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(saved);
      if (!parsed || !Array.isArray(parsed.sessions)) throw new Error("Stored study data is invalid.");
      return {
        goalHours: Number.isFinite(parsed.goalHours) && parsed.goalHours > 0 ? parsed.goalHours : 10,
        examDate: typeof parsed.examDate === "string" ? parsed.examDate : "",
        profileName: typeof parsed.profileName === "string" ? parsed.profileName : "",
        customSubjects: Array.isArray(parsed.customSubjects) ? parsed.customSubjects.filter((subject) => typeof subject === "string") : [],
        reminders: {
          enabled: Boolean(parsed.reminders?.enabled),
          time: /^\d{2}:\d{2}$/.test(parsed.reminders?.time || "") ? parsed.reminders.time : "18:00",
          lastSent: typeof parsed.reminders?.lastSent === "string" ? parsed.reminders.lastSent : ""
        },
        festivals: Array.isArray(parsed.festivals) ? parsed.festivals.filter((festival) => festival && typeof festival.date === "string" && typeof festival.name === "string") : [],
        sessions: parsed.sessions.filter((session) => session && typeof session.id === "string")
      };
    } catch (error) {
      console.error("Could not load StudySprint data:", error);
      if (error instanceof SyntaxError) {
        const fresh = sampleData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      throw error;
    }
  };
  let state = loadData();
  let selectedRating = 0;
  let chart = null;
  let timerMode = "study";
  let timerRemaining = 25 * 60;
  let timerInterval = null;
  let timerRunning = false;
  let timerCompletedStudyMinutes = 0;
  let installPrompt = null;
  let calendarDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let pendingFestival = null;

  const persist = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Could not save StudySprint data:", error);
      $("#form-error").textContent = "Your browser couldn't save this change. Check available storage and try again.";
      throw error;
    }
  };
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const parseLocalDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day, 12);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return date;
  };
  const dayDifference = (from, to) => Math.floor((parseLocalDate(to) - parseLocalDate(from)) / 86400000);
  const withinWeek = (date) => date >= shiftDate(-6) && date <= today();
  const sessionsNewestFirst = () => [...state.sessions].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const hours = (minutes) => (minutes / 60).toFixed(1);
  const friendlyDate = (iso) => parseLocalDate(iso)?.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) || iso;
  const subjects = () => [...new Set([...BASE_SUBJECTS, ...state.customSubjects, ...state.sessions.map((session) => session.subject)])].sort();
  const festivalForDate = (iso) => {
    const userFestival = state.festivals.find((festival) => festival.date === iso);
    if (userFestival) return { name: userFestival.name, emoji: userFestival.emoji || "✨" };
    if (YEAR_FESTIVALS[iso]) return YEAR_FESTIVALS[iso];
    const monthDay = iso.slice(5);
    return FIXED_FESTIVALS[monthDay] || null;
  };

  function setRating(value) {
    selectedRating = value;
    document.querySelectorAll(".rating-button").forEach((button) => {
      const active = Number(button.dataset.rating) <= value;
      button.classList.toggle("selected", active);
      button.setAttribute("aria-pressed", Number(button.dataset.rating) === value ? "true" : "false");
    });
  }

  function renderHeader() {
    const now = new Date();
    $("#header-date").textContent = now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    $("#today-label").textContent = "YOUR STUDY SPACE";
    const name = state.profileName.trim();
    $("main h1").innerHTML = `Welcome${name ? `, ${escapeHtml(name)}` : " back"}<span class="text-brand">.</span>`;
    $("#profile-avatar").textContent = name ? name.charAt(0).toUpperCase() : "S";
    document.querySelector(".profile-chip .text-sm").textContent = name ? `${name}'s study space` : "My study space";
    document.querySelector(".profile-chip .text-xs").textContent = "Your progress, stored privately";
    $("#welcome-screen-title").innerHTML = `${name ? `Welcome, ${escapeHtml(name)}!` : "A brighter way"}<br>${name ? "Ready to focus?" : "to make progress."}`;
    $("#goal-hours").value = state.goalHours;
    $("#exam-date").value = state.examDate || "";
    renderFestivalWatermark();
    updateExamCountdown();
  }

  function renderDashboard() {
    const weekly = state.sessions.filter((session) => withinWeek(session.date));
    const minutes = weekly.reduce((sum, session) => sum + Number(session.minutes), 0);
    const weeklyHours = minutes / 60;
    $("#week-session-count").textContent = weekly.length;
    const percent = Math.min(100, Math.round((weeklyHours / state.goalHours) * 100));
    $("#weekly-hours").textContent = weeklyHours.toFixed(1);
    $("#goal-percent").textContent = percent;
    $("#goal-progress-fill").style.width = `${percent}%`;
    $("#goal-progress").setAttribute("aria-valuenow", String(percent));
    $("#goal-progress-label").textContent = `${weeklyHours.toFixed(1)} of ${Number(state.goalHours).toFixed(1)} hours`;

    const averages = new Map();
    state.sessions.forEach((session) => {
      if (!averages.has(session.subject)) averages.set(session.subject, []);
      averages.get(session.subject).push(Number(session.confidence));
    });
    const weakest = [...averages.entries()].map(([subject, ratings]) => ({
      subject, average: ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
    })).sort((a, b) => a.average - b.average)[0];
    $("#weak-subject").textContent = weakest ? weakest.subject : "—";
    $("#weak-caption").textContent = weakest ? `Average confidence ${weakest.average.toFixed(1)} / 5` : "Log sessions to see your focus areas";

    renderReadiness(weeklyHours, weakest);
    renderRevisionQueue();
    renderCalendar();
    renderChart(weekly);
    renderAlerts(weeklyHours);
    renderCoach(weekly, weakest);
  }

  function renderFestivalWatermark() {
    const festival = festivalForDate(today());
    const banner = $("#festival-watermark");
    banner.classList.toggle("hidden", !festival);
    banner.innerHTML = festival ? `<span class="festival-watermark-art" aria-hidden="true">${festival.emoji}</span><span>${escapeHtml(festival.name)} · Happy celebrations!</span>` : "";
    const splashFestival = $("#splash-festival");
    splashFestival.classList.toggle("hidden", !festival);
    splashFestival.innerHTML = festival ? `${festival.emoji} ${escapeHtml(festival.name)} today` : "";
  }

  function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    $("#calendar-month-label").textContent = calendarDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const cells = weekdays.map((day) => `<span class="calendar-weekday" role="columnheader">${day}</span>`);
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const sessionDates = new Set(state.sessions.map((session) => session.date));
    const revisionDates = new Set();
    state.sessions.filter((session) => Number(session.confidence) <= 2).forEach((session) => {
      [1, 3, 7].forEach((interval) => revisionDates.add(addCalendarDays(session.date, interval)));
    });
    for (let blank = 0; blank < firstWeekday; blank += 1) cells.push('<span class="calendar-day empty" role="gridcell"></span>');
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const classes = ["calendar-day"];
      if (iso === today()) classes.push("is-today");
      if (sessionDates.has(iso)) classes.push("has-study");
      if (revisionDates.has(iso)) classes.push("has-revision");
      const festival = festivalForDate(iso);
      if (festival) classes.push("has-festival");
      const markers = `${sessionDates.has(iso) ? '<i class="day-mark study-mark"></i>' : ""}${revisionDates.has(iso) ? '<i class="day-mark revision-mark"></i>' : ""}`;
      cells.push(`<button type="button" class="${classes.join(" ")}" role="gridcell" data-calendar-date="${iso}" aria-label="${escapeHtml(friendlyDate(iso))}${festival ? `, ${escapeHtml(festival.name)} festival` : ""}${sessionDates.has(iso) ? ", study session" : ""}">${festival ? `<span class="day-festival-emoji" aria-hidden="true">${festival.emoji}</span>` : ""}<span>${day}</span><span class="day-marks">${markers}</span></button>`);
    }
    $("#calendar-grid").innerHTML = cells.join("");
    const monthFestivals = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const festival = festivalForDate(iso);
      if (festival && !monthFestivals.includes(festival.name)) monthFestivals.push(festival.name);
    }
    $("#calendar-festival-note").textContent = monthFestivals.length
      ? `${monthFestivals.join(" · ")} highlighted this month. Add your own dates in Profile & settings.`
      : "No curated festival dates this month. Add your own dates in Profile & settings.";
  }

  function renderSubjectSettings() {
    $("#subject-settings-list").innerHTML = subjects().map((subject) => {
      const removable = state.customSubjects.includes(subject);
      return `<span class="subject-chip">${escapeHtml(subject)}${removable ? `<button type="button" data-remove-subject="${escapeHtml(subject)}" aria-label="Remove ${escapeHtml(subject)}">×</button>` : ""}</span>`;
    }).join("");
    $("#custom-festival-list").innerHTML = state.festivals.map((festival, index) =>
      `<span class="custom-festival-chip">${escapeHtml(festival.emoji || "✨")} ${escapeHtml(festival.name)} · ${escapeHtml(friendlyDate(festival.date))}<button type="button" data-remove-festival="${index}" aria-label="Remove ${escapeHtml(festival.name)}">×</button></span>`
    ).join("");
  }

  function addCalendarDays(iso, days) {
    const date = parseLocalDate(iso);
    if (!date) return iso;
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function renderRevisionQueue() {
    const dueItems = [];
    state.sessions.filter((session) => Number(session.confidence) <= 2).forEach((session) => {
      [1, 3, 7].forEach((days) => {
        const dueDate = addCalendarDays(session.date, days);
        const key = `${session.subject}-${dueDate}`;
        if (!dueItems.some((item) => `${item.subject}-${item.dueDate}` === key)) {
          dueItems.push({ subject: session.subject, dueDate, confidence: Number(session.confidence), sourceDate: session.date });
        }
      });
    });
    dueItems.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const actionable = dueItems.filter((item) => item.dueDate <= today());
    $("#revision-count").textContent = `${actionable.length} due`;
    const visible = dueItems.slice(0, 5);
    if (!visible.length) {
      $("#revision-list").innerHTML = '<div class="revision-empty"><span>No low-confidence sessions yet.<br>Record a 1–2 star topic to schedule revisions.</span></div>';
      return;
    }
    $("#revision-list").innerHTML = visible.map((item) => {
      const days = dayDifference(today(), item.dueDate);
      let badgeClass = "";
      let badgeText = days === 0 ? "Today" : `In ${days}d`;
      if (days < 0) {
        badgeClass = "overdue";
        badgeText = `${Math.abs(days)}d overdue`;
      } else if (days === 0) {
        badgeClass = "today";
      }
      return `<div class="revision-item">
        <span class="revision-icon">↻</span>
        <div class="revision-copy"><strong>${escapeHtml(item.subject)}</strong><span>Confidence ${item.confidence}/5 · ${escapeHtml(friendlyDate(item.dueDate))}</span></div>
        <span class="revision-badge ${badgeClass}">${badgeText}</span>
      </div>`;
    }).join("");
  }

  function renderReadiness(weeklyHours, weakest) {
    const allRatings = state.sessions.map((session) => Number(session.confidence)).filter((rating) => rating >= 1);
    const averageConfidence = allRatings.length
      ? allRatings.reduce((sum, rating) => sum + rating, 0) / allRatings.length
      : 0;
    const goalProgress = state.goalHours > 0
      ? Math.min(100, (weeklyHours / state.goalHours) * 100)
      : 0;
    const score = allRatings.length
      ? Math.round(goalProgress * 0.6 + (averageConfidence / 5) * 40)
      : 0;
    $("#readiness-score").textContent = score;
    $("#readiness-ring").setAttribute("aria-valuenow", String(score));
    $("#readiness-ring").style.background = `conic-gradient(#6957e8 0deg ${score * 3.6}deg, #efeff6 ${score * 3.6}deg 360deg)`;
    $("#readiness-goal").textContent = `${Math.round(goalProgress)}%`;
    $("#readiness-confidence").textContent = allRatings.length ? `${averageConfidence.toFixed(1)} / 5` : "—";
    let status = "Not enough data yet";
    let caption = "Log a few focused sessions to build your readiness score.";
    if (allRatings.length) {
      if (score >= 80) {
        status = "Strong momentum";
        caption = "Your goal progress and confidence are working together well.";
      } else if (score >= 55) {
        status = "On the right track";
        caption = "A little more consistency or confidence will move you forward.";
      } else {
        status = "Building your base";
        caption = weakest ? `Prioritize ${weakest.subject} and add shorter, regular review sessions.` : "Add regular sessions and review the topics that feel uncertain.";
      }
    }
    $("#readiness-status").textContent = status;
    $("#readiness-caption").textContent = caption;
  }

  function renderChart(weekly) {
    const bySubject = new Map();
    weekly.forEach((session) => bySubject.set(session.subject, (bySubject.get(session.subject) || 0) + Number(session.minutes)));
    const labels = [...bySubject.keys()];
    const hasData = labels.length > 0;
    $("#chart-empty").classList.toggle("hidden", hasData);
    const canvas = $("#subject-chart");
    const fallback = $("#chart-fallback");
    if (!window.Chart) {
      canvas.classList.add("hidden");
      fallback.classList.toggle("hidden", !hasData);
      if (hasData) {
        const values = labels.map((subject) => bySubject.get(subject) / 60);
        const maximum = Math.max(...values);
        fallback.innerHTML = labels.map((subject, index) => {
          const value = values[index];
          const height = Math.max(4, value / maximum * 100);
          return `<div class="fallback-bar-item"><span class="fallback-bar-value">${value.toFixed(1)}h</span><span class="fallback-bar-track"><span class="fallback-bar" style="height:${height}%;background:${COLORS[index % COLORS.length]}"></span></span><span class="fallback-bar-label">${escapeHtml(subject)}</span></div>`;
        }).join("");
      } else {
        fallback.innerHTML = "";
      }
      return;
    }
    canvas.classList.remove("hidden");
    fallback.classList.add("hidden");
    const data = {
      labels,
      datasets: [{
        data: labels.map((subject) => Math.round(bySubject.get(subject) / 60 * 10) / 10),
        backgroundColor: labels.map((_, index) => COLORS[index % COLORS.length]),
        borderRadius: 6,
        borderSkipped: false,
        maxBarThickness: 42
      }]
    };
    if (chart) {
      chart.data = data;
      chart.update();
      return;
    }
    chart = new Chart(canvas, {
      type: "bar",
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (context) => ` ${context.parsed.y.toFixed(1)} hours` } }
        },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { color: "#89939e", font: { family: "DM Sans", size: 10 } } },
          y: { beginAtZero: true, border: { display: false, dash: [4, 4] }, grid: { color: "#f0f1f4" }, ticks: { color: "#89939e", font: { family: "DM Sans", size: 9 }, precision: 0 } }
        }
      }
    });
  }

  function renderAlerts(weeklyHours) {
    const lastStudied = new Map();
    state.sessions.forEach((session) => {
      if (!lastStudied.has(session.subject) || session.date > lastStudied.get(session.subject)) lastStudied.set(session.subject, session.date);
    });
    const knownSubjects = new Set(subjects());
    const inactive = [...knownSubjects].map((subject) => {
      const last = lastStudied.get(subject);
      return { subject, days: last ? dayDifference(last, today()) : null };
    }).filter((item) => item.days === null || item.days >= 3).sort((a, b) => (b.days ?? 999) - (a.days ?? 999));
    const targetMessage = weeklyHours >= state.goalHours
      ? `<strong>Goal reached!</strong> You’ve hit your ${Number(state.goalHours).toFixed(1)}-hour weekly target. Keep that momentum going.`
      : `<strong>${(state.goalHours - weeklyHours).toFixed(1)} hours to go.</strong> You’re ${ (state.goalHours - weeklyHours).toFixed(1) } hours short of this week’s target.`;
    const items = [`<div class="alert-item goal-alert"><span class="alert-symbol">✦</span><span>${targetMessage}</span></div>`];
    inactive.slice(0, 3).forEach(({ subject, days }) => {
      const message = days === null
        ? `<strong>${escapeHtml(subject)} is ready for a first session.</strong> Add it to your study rotation.`
        : `<strong>You haven’t studied ${escapeHtml(subject)} for ${days} days.</strong> Time to revise it!`;
      items.push(`<div class="alert-item"><span class="alert-symbol">↗</span><span>${message}</span></div>`);
    });
    if (!inactive.length) items.push('<div class="alert-item"><span class="alert-symbol">✓</span><span><strong>Nice balance!</strong> You’ve checked in on all your subjects recently.</span></div>');
    $("#alerts-list").innerHTML = items.join("");
  }

  function renderCoach(weekly, weakest) {
    const target = Number(state.goalHours);
    const total = weekly.reduce((sum, session) => sum + Number(session.minutes), 0) / 60;
    const lowSubject = weakest && weakest.average < 3.5 ? weakest.subject : null;
    let tip;
    if (!state.sessions.length) {
      tip = "Start with a short 20-minute session in any subject. Beginning is its own kind of progress.";
    } else if (lowSubject) {
      tip = `Your confidence in ${lowSubject} is ${weakest.average.toFixed(1)} out of 5. Try a short review, then explain one tricky idea in your own words.`;
    } else if (total < target * 0.4) {
      tip = `You’ve logged ${total.toFixed(1)} of ${target.toFixed(1)} hours this week. A focused 25-minute sprint today is a great next step.`;
    } else if (total >= target) {
      tip = "You’ve reached your weekly goal — wonderful consistency. Take a moment to celebrate, then keep your next session light and focused.";
    } else {
      const subjects = [...new Set(weekly.map((session) => session.subject))];
      tip = subjects.length > 1
        ? `You’re building a nice rhythm across ${subjects.join(" and ")}. Keep rotating subjects and take a short break between deep-focus blocks.`
        : "Your study rhythm is taking shape. Try alternating your next session with a different subject to keep your thinking fresh.";
    }
    $("#coach-message").textContent = tip;
  }

  function renderFilters() {
    const selected = $("#subject-filter").value;
    const availableSubjects = subjects();
    $("#subject-filter").innerHTML = '<option value="">All subjects</option>' + availableSubjects.map((subject) => `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join("");
    if (availableSubjects.includes(selected)) $("#subject-filter").value = selected;
    const currentSubject = $("#session-subject").value;
    $("#session-subject").innerHTML = '<option value="">Choose a subject</option>' + availableSubjects.map((subject) => `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join("") + '<option value="other">＋ Add another…</option>';
    if (availableSubjects.includes(currentSubject)) $("#session-subject").value = currentSubject;
    else if (currentSubject === "other") $("#session-subject").value = "other";
  }

  function filteredSessions() {
    const search = $("#search-input").value.trim().toLowerCase();
    const subject = $("#subject-filter").value;
    const range = $("#date-filter").value;
    const start = $("#filter-start").value;
    const end = $("#filter-end").value;
    return sessionsNewestFirst().filter((session) => {
      if (subject && session.subject !== subject) return false;
      if (search && !session.subject.toLowerCase().includes(search)) return false;
      if (range === "7" && !withinWeek(session.date)) return false;
      if (range === "custom" && ((start && session.date < start) || (end && session.date > end))) return false;
      return true;
    });
  }

  function renderHistory() {
    renderFilters();
    const sessions = filteredSessions();
    $("#session-count").textContent = sessions.length;
    $("#session-list").innerHTML = sessions.map((session) => {
      const subject = escapeHtml(session.subject);
      const stars = "★".repeat(session.confidence) + `<span class="off">${"★".repeat(5 - session.confidence)}</span>`;
      return `<tr>
        <td><span class="subject-cell"><span class="subject-dot" data-subject="${subject}"></span>${subject}</span></td>
        <td>${escapeHtml(friendlyDate(session.date))}</td>
        <td>${Number(session.minutes)} min</td>
        <td><span class="confidence-stars" aria-label="${Number(session.confidence)} out of 5">${stars}</span></td>
        <td><div class="row-actions"><button class="row-action" type="button" data-action="edit" data-id="${escapeHtml(session.id)}" aria-label="Edit ${subject} session">Edit</button><button class="row-action delete" type="button" data-action="delete" data-id="${escapeHtml(session.id)}" aria-label="Delete ${subject} session">Delete</button></div></td>
      </tr>`;
    }).join("");
    const empty = sessions.length === 0;
    $("#empty-state").classList.toggle("hidden", !empty);
    $("#session-list").classList.toggle("hidden", empty);
  }

  function refresh() {
    renderDashboard();
    renderHistory();
    renderHeader();
    renderSubjectSettings();
  }

  function resetForm() {
    $("#session-form").reset();
    $("#session-id").value = "";
    $("#session-date").value = today();
    $("#session-subject").value = "";
    $("#other-subject-field").classList.add("hidden");
    $("#other-subject").value = "";
    setRating(0);
    $("#form-title").textContent = "Log a study session";
    $("#save-session").innerHTML = 'Save session <span aria-hidden="true">→</span>';
    $("#cancel-edit").classList.add("hidden");
    $("#form-error").textContent = "";
  }

  function beginEdit(id) {
    const session = state.sessions.find((item) => item.id === id);
    if (!session) return;
    $("#session-id").value = session.id;
    $("#session-date").value = session.date;
    const known = subjects().includes(session.subject);
    $("#session-subject").value = known ? session.subject : "other";
    $("#other-subject-field").classList.toggle("hidden", known);
    $("#other-subject").value = known ? "" : session.subject;
    $("#session-minutes").value = session.minutes;
    setRating(Number(session.confidence));
    $("#form-title").textContent = "Edit study session";
    $("#save-session").innerHTML = 'Save changes <span aria-hidden="true">→</span>';
    $("#cancel-edit").classList.remove("hidden");
    $("#form-error").textContent = "";
    $("#log-session").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function validateSession() {
    const dateValue = $("#session-date").value;
    const date = parseLocalDate(dateValue);
    const selected = $("#session-subject").value;
    const subject = selected === "other" ? $("#other-subject").value.trim() : selected;
    const minutesValue = $("#session-minutes").value.trim();
    const minutes = Number(minutesValue);
    if (!dateValue) return { error: "Please choose a study date." };
    if (!date) return { error: "Enter a real calendar date." };
    if (dateValue > today()) return { error: "Study dates cannot be in the future." };
    if (!selected || (selected === "other" && !subject)) return { error: "Please choose or enter a subject." };
    if (subject.length > 40) return { error: "Subject names must be 40 characters or fewer." };
    if (!minutesValue || !Number.isInteger(minutes) || minutes <= 0) return { error: "Minutes studied must be a whole number greater than zero." };
    if (!selectedRating || selectedRating < 1 || selectedRating > 5) return { error: "Choose a confidence rating from 1 to 5." };
    return { subject, date: dateValue, minutes, confidence: selectedRating };
  }

  function submitSession(event) {
    event.preventDefault();
    $("#form-error").textContent = "";
    const result = validateSession();
    if (result.error) {
      $("#form-error").textContent = result.error;
      return;
    }
    const id = $("#session-id").value;
    if (id) {
      const index = state.sessions.findIndex((session) => session.id === id);
      if (index >= 0) state.sessions[index] = { ...state.sessions[index], ...result };
    } else {
      state.sessions.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, ...result });
    }
    try {
      persist();
      refresh();
      resetForm();
    } catch {
      // The persistence error is displayed by persist().
    }
  }

  function deleteSession(id) {
    const session = state.sessions.find((item) => item.id === id);
    if (!session || !window.confirm(`Delete the ${session.subject} session from ${friendlyDate(session.date)}?`)) return;
    state.sessions = state.sessions.filter((item) => item.id !== id);
    try {
      persist();
      refresh();
    } catch {
      // The persistence error is displayed by persist().
    }
  }

  function updateExamCountdown() {
    const date = state.examDate;
    if (!date) {
      $("#exam-countdown").textContent = "Set your exam date";
      return;
    }
    const difference = dayDifference(today(), date);
    $("#exam-countdown").textContent = difference < 0 ? "Exam date has passed" : difference === 0 ? "Your exam is today!" : `${difference} day${difference === 1 ? "" : "s"} to go`;
  }

  function formatTimer() {
    const minutes = Math.floor(timerRemaining / 60);
    const seconds = timerRemaining % 60;
    $("#timer-display").textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    const duration = timerMode === "study" ? 25 * 60 : 5 * 60;
    $("#timer-progress-fill").style.width = `${((duration - timerRemaining) / duration) * 100}%`;
    $("#timer-mode").textContent = timerMode === "study" ? "STUDY TIME" : "BREAK TIME";
    $("#timer-mode").style.background = timerMode === "study" ? "#effaf6" : "#fff5e8";
    $("#timer-mode").style.color = timerMode === "study" ? "#279a79" : "#d1872b";
    $("#timer-toggle").textContent = timerRunning ? "Pause timer" : "Start focus";
  }

  function changeTimerMode() {
    if (timerMode === "study") {
      timerCompletedStudyMinutes = 25;
      timerMode = "break";
      timerRemaining = 5 * 60;
      $("#timer-help").textContent = "Focus session complete — take a 5 min break.";
      $("#session-minutes").value = String(Number($("#session-minutes").value || 0) + timerCompletedStudyMinutes);
      $("#log-session").scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      timerMode = "study";
      timerRemaining = 25 * 60;
      $("#timer-help").textContent = "25 min focus · 5 min break";
    }
    formatTimer();
  }

  function exportCSV() {
    if (!state.sessions.length) {
      window.alert("There are no study sessions to export yet.");
      return;
    }
    const header = ["Date", "Subject", "Minutes Studied", "Confidence"];
    const rows = sessionsNewestFirst().map((session) => [
      session.date,
      session.subject,
      String(session.minutes),
      String(session.confidence)
    ]);
    const csv = [header, ...rows].map((row) => row.map((value) => {
      const escaped = String(value).replace(/"/g, '""');
      return `"${escaped}"`;
    }).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `studysprint-study-history-${today()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function clearStudyData() {
    if (!window.confirm("Clear every study session, weekly goal, and exam date? This cannot be undone.")) return;
    state = {
      goalHours: 10, examDate: "", profileName: "", customSubjects: [],
      reminders: { enabled: false, time: "18:00", lastSent: "" }, festivals: [], sessions: []
    };
    persist();
    resetForm();
    $("#search-input").value = "";
    $("#subject-filter").value = "";
    $("#date-filter").value = "all";
    $("#custom-date-fields").classList.add("hidden");
    $("#filter-start").value = "";
    $("#filter-end").value = "";
    refresh();
  }

  function showSettings() {
    $("#profile-name").value = state.profileName;
    $("#reminder-enabled").checked = state.reminders.enabled;
    $("#reminder-time").value = state.reminders.time;
    renderSubjectSettings();
    $("#settings-feedback").textContent = "";
    $("#settings-dialog").showModal();
  }

  function closeSettings() {
    if ($("#settings-dialog").open) $("#settings-dialog").close();
  }

  function maybeSendGoalReminder() {
    if (!state.reminders.enabled || !("Notification" in window) || Notification.permission !== "granted") return;
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    if (currentTime < state.reminders.time || state.reminders.lastSent === today()) return;
    const completed = state.sessions.filter((session) => withinWeek(session.date)).reduce((sum, session) => sum + Number(session.minutes), 0);
    if (completed >= Number(state.goalHours) * 60) {
      state.reminders.lastSent = today();
      persist();
      return;
    }
    const remaining = ((Number(state.goalHours) * 60 - completed) / 60).toFixed(1);
    const options = {
      body: `You have ${remaining} study hours left to reach your weekly goal. Start with one focused sprint.`,
      icon: "./owl.svg",
      badge: "./owl.svg",
      tag: "studysprint-weekly-goal",
      data: { url: "./#overview" }
    };
    if (navigator.serviceWorker?.controller) {
      navigator.serviceWorker.ready.then((registration) => registration.showNotification("A gentle StudySprint reminder", options)).catch((error) => {
        console.warn("Could not display the study reminder:", error);
      });
    } else {
      new Notification("A gentle StudySprint reminder", options);
    }
    state.reminders.lastSent = today();
    persist();
  }

  function bindEvents() {
    $("#session-form").addEventListener("submit", submitSession);
    $("#cancel-edit").addEventListener("click", resetForm);
    $("#session-subject").addEventListener("change", (event) => {
      const other = event.target.value === "other";
      $("#other-subject-field").classList.toggle("hidden", !other);
      if (other) $("#other-subject").focus();
    });
    document.querySelectorAll(".rating-button").forEach((button) => button.addEventListener("click", () => setRating(Number(button.dataset.rating))));
    $("#session-list").addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;
      if (button.dataset.action === "edit") beginEdit(button.dataset.id);
      if (button.dataset.action === "delete") deleteSession(button.dataset.id);
    });
    $("#goal-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const goal = Number($("#goal-hours").value);
      if (!Number.isFinite(goal) || goal < 0.5 || goal > 168) {
        $("#goal-feedback").textContent = "Choose a goal between 0.5 and 168 hours.";
        return;
      }
      state.goalHours = goal;
      try {
        persist();
        refresh();
        $("#goal-feedback").textContent = "Weekly goal updated — you’ve got this!";
      } catch {
        $("#goal-feedback").textContent = "Could not save your goal. Check browser storage and try again.";
      }
    });
    $("#search-input").addEventListener("input", renderHistory);
    $("#subject-filter").addEventListener("change", renderHistory);
    $("#date-filter").addEventListener("change", (event) => {
      $("#custom-date-fields").classList.toggle("hidden", event.target.value !== "custom");
      renderHistory();
    });
    $("#filter-start").addEventListener("change", renderHistory);
    $("#filter-end").addEventListener("change", renderHistory);
    document.querySelectorAll("[data-open-settings]").forEach((button) => button.addEventListener("click", showSettings));
    document.querySelectorAll("[data-close-settings]").forEach((button) => button.addEventListener("click", closeSettings));
    $("#settings-dialog").addEventListener("click", (event) => {
      if (event.target === $("#settings-dialog")) closeSettings();
    });
    $("#settings-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = $("#profile-name").value.trim();
      if (!name) {
        $("#settings-feedback").textContent = "Please enter your name.";
        return;
      }
      if ($("#reminder-enabled").checked) {
        if (!("Notification" in window)) {
          $("#settings-feedback").textContent = "Notifications are not supported in this browser.";
          return;
        }
        if (Notification.permission !== "granted") {
          const permission = await Notification.requestPermission();
          if (permission !== "granted") {
            $("#settings-feedback").textContent = "Notification permission was not granted; reminders remain off.";
            $("#reminder-enabled").checked = false;
            return;
          }
        }
      }
      state.profileName = name;
      state.reminders.enabled = $("#reminder-enabled").checked;
      state.reminders.time = $("#reminder-time").value || "18:00";
      try {
        persist();
        refresh();
        $("#settings-feedback").textContent = "Settings saved on this device.";
      } catch {
        $("#settings-feedback").textContent = "Could not save settings. Check browser storage and try again.";
      }
    });
    $("#subject-settings-list").addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-subject]");
      if (!button) return;
      state.customSubjects = state.customSubjects.filter((subject) => subject !== button.dataset.removeSubject);
      persist();
      refresh();
    });
    $("#add-subject").addEventListener("click", () => {
      const value = $("#new-subject").value.trim();
      if (!value) {
        $("#settings-feedback").textContent = "Enter a subject name first.";
        return;
      }
      if (value.length > 40 || subjects().some((subject) => subject.toLowerCase() === value.toLowerCase())) {
        $("#settings-feedback").textContent = value.length > 40 ? "Subject names must be 40 characters or fewer." : "That subject is already in your list.";
        return;
      }
      state.customSubjects.push(value);
      $("#new-subject").value = "";
      persist();
      refresh();
      $("#settings-feedback").textContent = `${value} added to your subjects.`;
    });
    $("#add-festival").addEventListener("click", () => {
      const name = $("#custom-festival-name").value.trim();
      const date = $("#custom-festival-date").value;
      if (!name || !parseLocalDate(date)) {
        $("#settings-feedback").textContent = "Enter a festival name and a valid date.";
        return;
      }
      state.festivals = state.festivals.filter((festival) => festival.date !== date);
      state.festivals.push({ name, date, emoji: "✨" });
      $("#custom-festival-name").value = "";
      $("#custom-festival-date").value = "";
      persist();
      refresh();
      $("#settings-feedback").textContent = `${name} added to your calendar.`;
    });
    $("#custom-festival-list").addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-festival]");
      if (!button) return;
      state.festivals.splice(Number(button.dataset.removeFestival), 1);
      persist();
      refresh();
    });
    $("#calendar-prev").addEventListener("click", () => {
      calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
      renderCalendar();
    });
    $("#calendar-next").addEventListener("click", () => {
      calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
      renderCalendar();
    });
    $("#calendar-grid").addEventListener("click", (event) => {
      const day = event.target.closest("[data-calendar-date]");
      if (!day) return;
      $("#session-date").value = day.dataset.calendarDate <= today() ? day.dataset.calendarDate : today();
      $("#log-session").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#privacy-link").addEventListener("click", () => $("#privacy-dialog").showModal());
    document.querySelectorAll("[data-close-privacy]").forEach((button) => button.addEventListener("click", () => $("#privacy-dialog").close()));
    $("#privacy-dialog").addEventListener("click", (event) => {
      if (event.target === $("#privacy-dialog")) $("#privacy-dialog").close();
    });
    $("#exit-to-welcome").addEventListener("click", () => {
      closeSettings();
      $("#welcome-screen").classList.remove("welcome-hidden");
    });
    $("#enter-app").addEventListener("click", () => $("#welcome-screen").classList.add("welcome-hidden"));
    $("#forget-profile").addEventListener("click", () => {
      if (!window.confirm("Remove your profile, subjects, reminders, exam date and all study records from this browser?")) return;
      state = {
        goalHours: 10, examDate: "", profileName: "", customSubjects: [],
        reminders: { enabled: false, time: "18:00", lastSent: "" }, festivals: [], sessions: []
      };
      persist();
      closeSettings();
      refresh();
      $("#welcome-screen").classList.remove("welcome-hidden");
    });
    $("#calendar-grid").addEventListener("keydown", (event) => {
      if (event.key === "Escape") $("#settings-dialog").close();
    });
    $("#export-csv").addEventListener("click", exportCSV);
    $("#clear-all").addEventListener("click", clearStudyData);
    $("#load-demo").addEventListener("click", () => {
      if (!window.confirm("Load demo data and replace your current records?")) return;
      state = sampleData();
      persist();
      resetForm();
      $("#search-input").value = "";
      $("#subject-filter").value = "";
      $("#date-filter").value = "all";
      $("#custom-date-fields").classList.add("hidden");
      $("#filter-start").value = "";
      $("#filter-end").value = "";
      refresh();
    });
    $("#install-app").addEventListener("click", async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      $("#install-app").classList.add("hidden");
    });
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      installPrompt = event;
      $("#install-app").classList.remove("hidden");
    });
    window.addEventListener("appinstalled", () => {
      installPrompt = null;
      $("#install-app").classList.add("hidden");
    });
    $("#reset-data").addEventListener("click", () => {
      if (!window.confirm("Reset all study records, goal, and exam date to the sample data?")) return;
      state = sampleData();
      try {
        persist();
        resetForm();
        $("#search-input").value = "";
        $("#subject-filter").value = "";
        $("#date-filter").value = "all";
        $("#custom-date-fields").classList.add("hidden");
        $("#filter-start").value = "";
        $("#filter-end").value = "";
        $("#goal-feedback").textContent = "";
        refresh();
      } catch {
        // The persistence error is shown by persist().
      }
    });
    $("#exam-date").addEventListener("change", (event) => {
      const value = event.target.value;
      if (value && !parseLocalDate(value)) {
        event.target.value = "";
        return;
      }
      state.examDate = value;
      try {
        persist();
        updateExamCountdown();
      } catch {
        $("#exam-countdown").textContent = "Could not save exam date";
      }
    });
    $("#timer-toggle").addEventListener("click", () => {
      timerRunning = !timerRunning;
      if (timerRunning) {
        timerInterval = window.setInterval(() => {
          timerRemaining -= 1;
          if (timerRemaining <= 0) {
            timerRemaining = 0;
            timerRunning = false;
            window.clearInterval(timerInterval);
            timerInterval = null;
            formatTimer();
            changeTimerMode();
            return;
          }
          formatTimer();
        }, 1000);
      } else if (timerInterval) {
        window.clearInterval(timerInterval);
        timerInterval = null;
      }
      formatTimer();
    });
    $("#timer-reset").addEventListener("click", () => {
      if (timerInterval) window.clearInterval(timerInterval);
      timerInterval = null;
      timerRunning = false;
      timerMode = "study";
      timerRemaining = 25 * 60;
      $("#timer-help").textContent = "25 min focus · 5 min break";
      formatTimer();
    });
  }

  $("#session-date").max = today();
  $("#filter-end").max = today();
  $("#filter-start").max = today();
  $("#session-date").value = today();
  $("#profile-name").value = state.profileName;
  bindEvents();
  refresh();
  formatTimer();
  window.setInterval(maybeSendGoalReminder, 30_000);
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((error) => {
        console.warn("StudySprint offline mode could not be enabled:", error);
      });
    });
  }
})();
