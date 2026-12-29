var MONTHS = [
    { name: "January", days: 31, startDay: 5 },
    { name: "February", days: 28, startDay: 1 },
    { name: "March", days: 31, startDay: 1 },
    { name: "April", days: 30, startDay: 4 },
    { name: "May", days: 31, startDay: 6 },
    { name: "June", days: 30, startDay: 2 },
    { name: "July", days: 31, startDay: 4 },
    { name: "August", days: 31, startDay: 0 },
    { name: "September", days: 30, startDay: 3 },
    { name: "October", days: 31, startDay: 5 },
    { name: "November", days: 30, startDay: 1 },
    { name: "December", days: 31, startDay: 3 }
];

var DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

var DEFAULT_HABITS = [
    { area: "MIND", id: "walk", label: "20-min Walk", weeklyTarget: 7 },
    { area: "MIND", id: "attention", label: "Attention", weeklyTarget: 7 },
    { area: "MIND", id: "reading", label: "Reading", weeklyTarget: 7 },
    { area: "BODY", id: "fitness", label: "Fitness", weeklyTarget: 3 },
    { area: "BODY", id: "sleep", label: "Sleep", weeklyTarget: 5 },
    { area: "BODY", id: "food", label: "Food", weeklyTarget: 5 },
    { area: "CAREER", id: "depth", label: "Depth", weeklyTarget: 5 },
    { area: "CAREER", id: "breadth", label: "Breadth", weeklyTarget: 2 },
    { area: "AI", id: "ai_tool", label: "New AI tool", monthlyTarget: 1 }
];

var STORAGE_KEY = "tracker_2027_interactive_v1";
var HABITS_STORAGE_KEY = "tracker_2027_habits_v1";
var CURRENT_VIEW = "YEAR";
var SELECTED_CELL = null; // { monthIndex: 0, habitIndex: 0, day: 1 }
var DATA = loadData();
var HABITS = loadHabits();

function loadHabits() {
    try {
        var raw = localStorage.getItem(HABITS_STORAGE_KEY);
        if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed instanceof Array && parsed.length > 0) {
                return parsed;
            }
        }
    } catch (e) {
        setStatus("Could not read saved habit settings.");
    }
    return DEFAULT_HABITS;
}

function saveHabits() {
    try {
        localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(HABITS));
    } catch (e) {
        setStatus("Could not save habit settings.");
    }
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function addHabit(area) {
    var label = window.prompt("Enter the new habit name:");
    if (!label || label.trim() === "") return;

    var target = window.prompt("Enter the weekly target (number):", "7");
    target = parseInt(target, 10);
    if (isNaN(target) || target < 1) target = 7;

    HABITS.push({
        area: area,
        id: "habit_" + new Date().getTime(),
        label: label.trim(),
        weeklyTarget: target
    });
    saveHabits();
    render();
    setStatus("Added a new " + area + " habit.");
}

function editHabit(habitIndex) {
    var habit = HABITS[habitIndex];
    var label = window.prompt("Edit habit name:", habit.label);
    if (label === null || label.trim() === "") return;

    var target = window.prompt("Edit weekly target:", habit.weeklyTarget || habit.monthlyTarget || 7);
    target = parseInt(target, 10);
    if (isNaN(target) || target < 1) target = habit.weeklyTarget || habit.monthlyTarget || 7;

    habit.label = label.trim();
    if (habit.monthlyTarget) {
        habit.monthlyTarget = target;
    } else {
        habit.weeklyTarget = target;
    }
    saveHabits();
    render();
    setStatus("Updated habit: " + habit.label);
}

function loadData() {
    try {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
                return parsed;
            }
        }
    } catch (e) {
        setStatus("Could not read saved data from localStorage.");
    }
    return {};
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DATA));
    } catch (e) {
        setStatus("Warning: localStorage is full or blocked.");
    }
}

function setStatus(msg) {
    var el = document.getElementById("status-bar");
    if (el) {
        el.innerHTML = msg;
    }
}

function getKey(monthIndex, habitId, day) {
    return monthIndex + "_" + habitId + "_" + day;
}

function getCellElementId(monthIndex, habitId, day) {
    return "cell_" + monthIndex + "_" + habitId + "_" + day;
}

function countDayHabits(monthIndex, day) {
    var count = 0;
    for (var i = 0; i < HABITS.length; i++) {
        if (DATA[getKey(monthIndex, HABITS[i].id, day)] === 1) {
            count++;
        }
    }
    return count;
}

function calculateMonthScores(monthIndex) {
    var monthDays = MONTHS[monthIndex].days;
    var weeksInMonth = monthDays / 7;

    var areaTotals = { MIND: 0, BODY: 0, CAREER: 0, AI: 0 };
    var areaCounts = { MIND: 0, BODY: 0, CAREER: 0, AI: 0 };

    for (var i = 0; i < HABITS.length; i++) {
        var h = HABITS[i];
        var ticks = 0;
        for (var d = 1; d <= monthDays; d++) {
            if (DATA[getKey(monthIndex, h.id, d)] === 1) {
                ticks++;
            }
        }
        var target = h.monthlyTarget ? h.monthlyTarget : (h.weeklyTarget * weeksInMonth);
        var pct = (ticks / target) * 100;
        areaTotals[h.area] += pct;
        areaCounts[h.area] += 1;
    }

    var mind = areaTotals.MIND / areaCounts.MIND;
    var body = areaTotals.BODY / areaCounts.BODY;
    var career = areaTotals.CAREER / areaCounts.CAREER;
    var ai = areaTotals.AI / areaCounts.AI;
    var total = (mind * 0.20) + (body * 0.20) + (career * 0.50) + (ai * 0.10);

    return {
        MIND: Math.round(mind),
        BODY: Math.round(body),
        CAREER: Math.round(career),
        AI: Math.round(ai),
        TOTAL: Math.round(total)
    };
}

function getGrade(score) {
    if (score >= 150) return "SUPERHUMAN";
    if (score >= 100) return "ON TRACK";
    if (score >= 70) return "GOOD PROGRESS";
    if (score >= 40) return "KEEP PUSHING";
    return "YOU NEED TO WORK ON THIS";
}

function setHabitValue(monthIndex, habitIndex, day, value) {
    var h = HABITS[habitIndex];
    var key = getKey(monthIndex, h.id, day);

    if (value === 1) {
        DATA[key] = 1;
    } else {
        delete DATA[key];
    }

    SELECTED_CELL = { monthIndex: monthIndex, habitIndex: habitIndex, day: day };
    saveData();

    if (CURRENT_VIEW === monthIndex) {
        updateCellDom(monthIndex, habitIndex, day);
        updateDayHeaderDom(monthIndex, day);
        updateScoreBoxDom(monthIndex);
        highlightSelectedCell();
        setStatus("Saved " + MONTHS[monthIndex].name + " " + day + " — " + h.label + ": " + (value === 1 ? "&#9679;" : "cleared"));
    } else {
        render();
    }
}

function handleCellClick(monthIndex, habitIndex, day) {
    var h = HABITS[habitIndex];
    var current = DATA[getKey(monthIndex, h.id, day)] === 1 ? 1 : 0;
    setHabitValue(monthIndex, habitIndex, day, current === 1 ? 0 : 1);
}

function updateCellDom(monthIndex, habitIndex, day) {
    var h = HABITS[habitIndex];
    var el = document.getElementById(getCellElementId(monthIndex, h.id, day));
    if (el) {
        var checked = DATA[getKey(monthIndex, h.id, day)] === 1;
        el.innerHTML = checked ? "&#9679;" : "";
    }
}

function updateDayHeaderDom(monthIndex, day) {
    var th = document.getElementById("day_hdr_" + monthIndex + "_" + day);
    if (!th) return;
    var count = countDayHabits(monthIndex, day);
    var isGreen = count >= 5;
    if (isGreen && th.className.indexOf("green-day") === -1) {
        th.className += " green-day";
    } else if (!isGreen) {
        th.className = th.className.replace(/\bgreen-day\b/g, "").replace(/\s+/g, " ").trim();
    }
}

function updateScoreBoxDom(monthIndex) {
    var box = document.getElementById("score-box");
    if (box) {
        box.innerHTML = buildScoreBoxHtml(monthIndex);
    }
}

function highlightSelectedCell() {
    var all = document.getElementsByClassName("cell-tick");
    for (var i = 0; i < all.length; i++) {
        all[i].className = all[i].className.replace(/\bselected\b/g, "").replace(/\s+/g, " ").trim();
    }
    if (!SELECTED_CELL || CURRENT_VIEW !== SELECTED_CELL.monthIndex) return;
    var h = HABITS[SELECTED_CELL.habitIndex];
    var el = document.getElementById(getCellElementId(SELECTED_CELL.monthIndex, h.id, SELECTED_CELL.day));
    if (el) {
        el.className += " selected";
    }
}

function switchView(view) {
    CURRENT_VIEW = view;
    if (typeof view === "number") {
        var prevDay = SELECTED_CELL ? SELECTED_CELL.day : 1;
        var maxDay = MONTHS[view].days;
        SELECTED_CELL = {
            monthIndex: view,
            habitIndex: SELECTED_CELL ? SELECTED_CELL.habitIndex : 0,
            day: prevDay <= maxDay ? prevDay : 1
        };
    }
    render();
}

function jumpToToday() {
    var now = new Date();
    var monthIdx = now.getMonth();
    var day = now.getDate();
    if (day > MONTHS[monthIdx].days) {
        day = MONTHS[monthIdx].days;
    }
    CURRENT_VIEW = monthIdx;
    SELECTED_CELL = { monthIndex: monthIdx, habitIndex: 0, day: day };
    render();
    setStatus("Jumped to " + MONTHS[monthIdx].name + " " + day + ".");
}

function toggleBackupBox() {
    var panel = document.getElementById("backup-panel");
    if (!panel) return;
    panel.style.display = (panel.style.display === "none") ? "block" : "none";
}

function exportJson() {
    var panel = document.getElementById("backup-panel");
    var box = document.getElementById("json-box");
    if (panel) panel.style.display = "block";
    if (box) {
        box.value = JSON.stringify(DATA, null, 2);
        box.focus();
        box.select();
    }
    setStatus("Exported JSON backup into the box below.");
}

function copyJson() {
    var box = document.getElementById("json-box");
    if (!box) return;
    box.select();
    try {
        document.execCommand("copy");
        setStatus("Copied JSON to clipboard.");
    } catch (e) {
        setStatus("Select the text box and press Ctrl+C / Cmd+C.");
    }
}

function importJson() {
    var box = document.getElementById("json-box");
    if (!box) return;
    try {
        var parsed = JSON.parse(box.value);
        if (!parsed || typeof parsed !== "object" || parsed instanceof Array) {
            setStatus("Invalid JSON format.");
            return;
        }
        DATA = parsed;
        saveData();
        render();
        setStatus("Imported JSON data successfully.");
    } catch (e) {
        setStatus("Could not parse JSON. Check syntax and try again.");
    }
}

function resetAllData() {
    var ok = window.confirm("Clear every habit tick for 2027? Export JSON first if you want a backup.");
    if (!ok) return;
    DATA = {};
    saveData();
    render();
    setStatus("All 2027 tracker data has been reset.");
}

function renderNav() {
    var nav = document.getElementById("nav-bar");
    var html = "";
    var yearCls = (CURRENT_VIEW === "YEAR") ? "nav-btn active" : "nav-btn";
    html += '<button type="button" class="' + yearCls + '" onclick="switchView(\'YEAR\')">2027 Year View</button>';

    for (var i = 0; i < MONTHS.length; i++) {
        var cls = (CURRENT_VIEW === i) ? "nav-btn active" : "nav-btn";
        html += '<button type="button" class="' + cls + '" onclick="switchView(' + i + ')">' + MONTHS[i].name.substring(0, 3) + '</button>';
    }
    nav.innerHTML = html;
}

function renderYearView() {
    var html = "<h2>2027 - Year View</h2>";
    html += "<table><tr><th>Month</th><th>Mind (20%)</th><th>Body (20%)</th><th>Career (50%)</th><th>AI (10%)</th><th>Total</th><th>Status</th></tr>";

    var sumMind = 0, sumBody = 0, sumCareer = 0, sumAi = 0, sumTotal = 0;

    for (var i = 0; i < MONTHS.length; i++) {
        var s = calculateMonthScores(i);
        sumMind += s.MIND;
        sumBody += s.BODY;
        sumCareer += s.CAREER;
        sumAi += s.AI;
        sumTotal += s.TOTAL;

        html += "<tr>";
        html += '<td class="habit-name"><button type="button" class="nav-btn" onclick="switchView(' + i + ')">' + MONTHS[i].name + '</button></td>';
        html += "<td>" + s.MIND + "%</td>";
        html += "<td>" + s.BODY + "%</td>";
        html += "<td>" + s.CAREER + "%</td>";
        html += "<td>" + s.AI + "%</td>";
        html += "<td><strong>" + s.TOTAL + "%</strong></td>";
        html += "<td>" + getGrade(s.TOTAL) + "</td>";
        html += "</tr>";
    }

    var avgTotal = Math.round(sumTotal / 12);
    html += '<tr class="area-row">';
    html += "<td>YEAR AVERAGE</td>";
    html += "<td>" + Math.round(sumMind / 12) + "%</td>";
    html += "<td>" + Math.round(sumBody / 12) + "%</td>";
    html += "<td>" + Math.round(sumCareer / 12) + "%</td>";
    html += "<td>" + Math.round(sumAi / 12) + "%</td>";
    html += "<td>" + avgTotal + "%</td>";
    html += "<td>" + getGrade(avgTotal) + "</td>";
    html += "</tr></table>";

    document.getElementById("app-content").innerHTML = html;
}

function buildScoreBoxHtml(monthIndex) {
    var m = MONTHS[monthIndex];
    var scores = calculateMonthScores(monthIndex);
    var html = "<h3>" + m.name + " Score Summary: " + scores.TOTAL + "% (" + getGrade(scores.TOTAL) + ")</h3>";
    html += '<table class="score-table"><tr><th>Area</th><th>Weight</th><th>Score</th><th>Grade</th></tr>';
    html += "<tr><td>MIND</td><td>20%</td><td>" + scores.MIND + "%</td><td>" + getGrade(scores.MIND) + "</td></tr>";
    html += "<tr><td>BODY</td><td>20%</td><td>" + scores.BODY + "%</td><td>" + getGrade(scores.BODY) + "</td></tr>";
    html += "<tr><td>CAREER</td><td>50%</td><td>" + scores.CAREER + "%</td><td>" + getGrade(scores.CAREER) + "</td></tr>";
    html += "<tr><td>AI</td><td>10%</td><td>" + scores.AI + "%</td><td>" + getGrade(scores.AI) + "</td></tr>";
    html += "</table>";
    return html;
}

function renderMonthView(monthIndex) {
    var m = MONTHS[monthIndex];
    var now = new Date();
    var isCurrentYearMonth = (now.getFullYear() === 2027 && now.getMonth() === monthIndex);
    var todayDay = now.getDate();

    var html = "<h2>" + m.name.toUpperCase() + " 2027</h2>";
    html += "<table>";

    html += '<tr><th class="habit-name">DAILY HABITS</th>';
    for (var d = 1; d <= m.days; d++) {
        var classes = [];
        if (countDayHabits(monthIndex, d) >= 5) classes.push("green-day");
        if (isCurrentYearMonth && d === todayDay) classes.push("today-col");
        html += '<th id="day_hdr_' + monthIndex + '_' + d + '" class="' + classes.join(" ") + '">' + d + "</th>";
    }
    html += "</tr>";

    html += "<tr><th></th>";
    for (var d2 = 1; d2 <= m.days; d2++) {
        var dow = (m.startDay + (d2 - 1)) % 7;
        html += "<th>" + DAY_LETTERS[dow] + "</th>";
    }
    html += "</tr>";

    var lastArea = "";
    for (var i = 0; i < HABITS.length; i++) {
        var h = HABITS[i];
        if (h.area !== lastArea) {
            html += '<tr class="area-row"><td colspan="' + (m.days + 1) + '">' +
                '<span class="area-label">' + escapeHtml(h.area) + "</span>" +
                '<button type="button" class="small-btn" onclick="addHabit(\'' + h.area + '\')">+ Add habit</button>' +
                "</td></tr>";
            lastArea = h.area;
        }
        html += "<tr>";
        html += '<td class="habit-name">' +
            '<span>' + escapeHtml(h.label) + "</span>" +
            '<button type="button" class="edit-btn" onclick="editHabit(' + i + ')">Edit</button>' +
            "</td>";
        for (var d3 = 1; d3 <= m.days; d3++) {
            var checked = DATA[getKey(monthIndex, h.id, d3)] === 1;
            var symbol = checked ? "&#9679;" : "";
            var cellId = getCellElementId(monthIndex, h.id, d3);
            var colClass = (isCurrentYearMonth && d3 === todayDay) ? "cell-tick today-col" : "cell-tick";
            html += '<td id="' + cellId + '" class="' + colClass + '" onclick="handleCellClick(' + monthIndex + ', ' + i + ', ' + d3 + ')">' + symbol + "</td>";
        }
        html += "</tr>";
    }
    html += "</table>";

    html += '<div id="score-box" class="score-box">' + buildScoreBoxHtml(monthIndex) + "</div>";
    document.getElementById("app-content").innerHTML = html;
    highlightSelectedCell();
}

function render() {
    renderNav();
    if (CURRENT_VIEW === "YEAR") {
        renderYearView();
    } else {
        renderMonthView(CURRENT_VIEW);
    }
}

document.onkeydown = function (evt) {
    evt = evt || window.event;
    var activeTag = document.activeElement ? document.activeElement.tagName : "";
    if (activeTag === "TEXTAREA" || activeTag === "INPUT") {
        return;
    }
    if (typeof CURRENT_VIEW !== "number" || !SELECTED_CELL) {
        return;
    }

    var mIdx = CURRENT_VIEW;
    var hIdx = SELECTED_CELL.habitIndex;
    var day = SELECTED_CELL.day;
    var maxDays = MONTHS[mIdx].days;

    if (evt.keyCode === 37) { // Left
        day = (day > 1) ? day - 1 : maxDays;
        SELECTED_CELL.day = day;
        highlightSelectedCell();
        return false;
    }
    if (evt.keyCode === 39) { // Right
        day = (day < maxDays) ? day + 1 : 1;
        SELECTED_CELL.day = day;
        highlightSelectedCell();
        return false;
    }
    if (evt.keyCode === 38) { // Up
        hIdx = (hIdx > 0) ? hIdx - 1 : HABITS.length - 1;
        SELECTED_CELL.habitIndex = hIdx;
        highlightSelectedCell();
        return false;
    }
    if (evt.keyCode === 40) { // Down
        hIdx = (hIdx < HABITS.length - 1) ? hIdx + 1 : 0;
        SELECTED_CELL.habitIndex = hIdx;
        highlightSelectedCell();
        return false;
    }
    if (evt.keyCode === 49 || evt.keyCode === 97) { // 1 or Numpad 1
        setHabitValue(mIdx, hIdx, day, 1);
        return false;
    }
    if (evt.keyCode === 48 || evt.keyCode === 96 || evt.keyCode === 8 || evt.keyCode === 46) { // 0, Backspace, Delete
        setHabitValue(mIdx, hIdx, day, 0);
        return false;
    }
};

render();