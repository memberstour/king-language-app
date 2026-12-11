/* 킹홈트 — 화면·타이머·기록
 * localStorage 키: king_fit_v1
 */
(function () {
  "use strict";

  var D = window.KF_DATA;
  var KEY = "king_fit_v1";
  var WD = ["일", "월", "화", "수", "목", "금", "토"];
  var RING_LEN = 2 * Math.PI * 88;

  var store = load();
  var ui = { view: "home", routineId: null };
  var st = null;      // 진행 중인 운동 상태
  var timer = null;
  var wakeLock = null;
  var audioCtx = null;
  var printAt = 0;

  /* ───────── 저장소 ───────── */
  function load() {
    var base = { v: 1, mode: "safe", weight: 70, prefs: { beep: true, voice: true }, sessions: [] };
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return base;
      var got = JSON.parse(raw);
      if (!got || typeof got !== "object") return base;
      base.mode = got.mode === "full" ? "full" : "safe";
      base.weight = Number(got.weight) > 25 && Number(got.weight) < 250 ? Number(got.weight) : 70;
      base.prefs.beep = got.prefs ? got.prefs.beep !== false : true;
      base.prefs.voice = got.prefs ? got.prefs.voice !== false : true;
      base.sessions = Array.isArray(got.sessions) ? got.sessions.filter(validSession) : [];
      return base;
    } catch (e) { return base; }
  }
  function validSession(s) {
    return s && typeof s.d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.d) && isFinite(s.min);
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }

  /* ───────── 날짜·기록 ───────── */
  function pad(x) { return (x < 10 ? "0" : "") + x; }
  function dayKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function today() { return dayKey(new Date()); }
  function fromKey(k) { var p = k.split("-"); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12); }
  function addDays(d, n) { var c = new Date(d.getTime()); c.setDate(c.getDate() + n); return c; }
  function fmtDay(k) {
    var d = fromKey(k);
    return d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일 " + WD[d.getDay()] + "요일";
  }
  function fmtShort(k) { var d = fromKey(k); return (d.getMonth() + 1) + "/" + d.getDate(); }

  function dayStats(k) {
    var out = { min: 0, kcal: 0, n: 0, names: [] };
    store.sessions.forEach(function (s) {
      if (s.d !== k) return;
      out.min += Number(s.min) || 0;
      out.kcal += Number(s.kcal) || 0;
      out.n += 1;
      if (out.names.indexOf(s.name) < 0) out.names.push(s.name);
    });
    return out;
  }
  function streak() {
    var cursor = new Date();
    if (dayStats(today()).n === 0) cursor = addDays(cursor, -1);
    var count = 0;
    while (count < 400 && dayStats(dayKey(cursor)).n > 0) {
      count += 1;
      cursor = addDays(cursor, -1);
    }
    return count;
  }
  function weekDays() {
    var now = new Date();
    var mondayOffset = (now.getDay() + 6) % 7;   // 월요일 시작
    var monday = addDays(now, -mondayOffset);
    var out = [];
    for (var i = 0; i < 7; i++) out.push(dayKey(addDays(monday, i)));
    return out;
  }
  function weekRangeText() {
    var w = weekDays();
    var a = fromKey(w[0]), b = fromKey(w[6]);
    return a.getFullYear() + "년 " + (a.getMonth() + 1) + "월 " + a.getDate() + "일(월) ~ " +
      (b.getMonth() + 1) + "월 " + b.getDate() + "일(일)";
  }

  function addSession(s) {
    var rec = {
      id: "s" + Date.now() + Math.floor(Math.random() * 1000),
      d: today(),
      at: new Date().toISOString(),
      rid: s.rid,
      name: s.name,
      mode: s.mode,
      min: Math.round(s.min),
      kcal: Math.round(s.kcal),
      n: s.n
    };
    store.sessions.push(rec);
    save();
    return rec;
  }
  function sessionsDesc() {
    return store.sessions.slice().sort(function (a, b) {
      return a.d === b.d ? String(b.at).localeCompare(String(a.at)) : (a.d < b.d ? 1 : -1);
    });
  }

  /* ───────── 유틸 ───────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function modeOf(id) { return D.modes[id] || D.modes.safe; }
  function routinesOf(mode) { return D.routines.filter(function (r) { return r.mode === mode; }); }
  function fmtSec(sec) { return Math.floor(sec / 60) + ":" + pad(sec % 60); }
  function clockText(totalSec) {
    var m = Math.floor(totalSec / 60), s = totalSec % 60;
    return m + ":" + pad(s);
  }
  function toast(msg) {
    var el = $("#toast");
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("on"); }, 2200);
  }

  /* ───────── 홈 ───────── */
  function renderHome() {
    var mode = modeOf(store.mode);
    var t = dayStats(today());
    var sk = streak();
    var rec = recommend();
    var recStats = D.routineStats(rec, store.weight);
    var week = weekDays();

    var html = "";
    html += '<p class="eyebrow">' + esc(fmtDay(today())) + "</p>";
    html += '<h1 class="page-title">' + (t.n ? "오늘도 해냈어요" : "오늘은 5분부터") + "</h1>";
    html += '<p class="page-sub">' + esc(mode.emoji + " " + mode.tagline) + "</p>";

    html += '<div class="stat-row">' +
      statCard(sk + "일", "연속") +
      statCard(t.min + "분", "오늘") +
      statCard(t.kcal + "", "kcal 오늘") +
      "</div>";

    html += '<div class="week-strip" aria-label="이번 주 기록">' + week.map(function (k) {
      var d = dayStats(k);
      var dd = fromKey(k);
      var cls = "day-dot" + (d.n ? " done" : "") + (k === today() ? " today" : "");
      return '<div class="' + cls + '"><small>' + WD[dd.getDay()] + "</small>" +
        '<span class="stamp">' + (d.n ? "✓" : "·") + "</span>" +
        "<em>" + dd.getDate() + "</em></div>";
    }).join("") + "</div>";

    html += '<div class="rec-card">' +
      '<div class="rec-head"><span class="rec-emoji">' + rec.emoji + "</span><div><small>오늘의 추천 코스</small><b>" +
      esc(rec.name) + "</b></div></div>" +
      '<p class="rec-desc">' + esc(rec.desc) + "</p>" +
      '<p class="chips">' + chip(recStats.count + "개 동작") + chip("약 " + Math.round(recStats.minutes) + "분") +
      chip("약 " + recStats.kcal + "kcal") + "</p>" +
      '<button class="primary" type="button" data-start="' + rec.id + '">▶ ' + esc(rec.name) + " 시작</button>" +
      "</div>";

    html += '<h2 class="section-title">' + esc(mode.emoji + " " + mode.name + " 모드") + "</h2>";
    html += '<p class="body-text">' + esc(mode.desc) + "</p>";

    html += '<div class="quick-list">' + routinesOf(store.mode).slice(0, 3).map(function (r) {
      var s = D.routineStats(r, store.weight);
      return '<button class="quick-item" type="button" data-open="' + r.id + '">' +
        '<span class="qi-emoji">' + r.emoji + "</span>" +
        '<span class="qi-body"><b>' + esc(r.name) + "</b><small>" + s.count + "개 동작 · 약 " +
        Math.round(s.minutes) + "분 · " + s.kcal + "kcal</small></span><span class=\"qi-go\">›</span></button>";
    }).join("") + "</div>";

    html += '<p class="foot-note">운동은 무리하지 말고, 통증이 있으면 바로 멈춰 주세요. ' +
      "칼로리는 체중 " + store.weight + "kg 기준 예상치예요.</p>";

    $("#view-home").innerHTML = html;
  }

  function statCard(big, small) {
    return '<div class="stat-card"><b>' + esc(big) + "</b><small>" + esc(small) + "</small></div>";
  }
  function chip(text) { return "<span>" + esc(text) + "</span>"; }

  function recommend() {
    var list = routinesOf(store.mode);
    var h = new Date().getHours();
    var t = dayStats(today());
    if (t.n > 0) {
      var short = list.filter(function (r) { return r.level === 1; });
      return short[short.length - 1] || list[0];
    }
    if (h < 11) return list.filter(function (r) { return /아침|가볍게/.test(r.name); })[0] || list[0];
    if (h >= 19) return list.filter(function (r) { return /저녁/.test(r.name); })[0] || list[list.length - 1];
    return list[0];
  }

  /* ───────── 루틴 목록 ───────── */
  function renderRoutines() {
    var mode = modeOf(store.mode);
    var list = routinesOf(store.mode);
    var html = '<h1 class="page-title">' + esc(mode.emoji + " " + mode.name + " 코스") + "</h1>";
    html += '<p class="page-sub">' + esc(mode.tagline) + "</p>";
    html += '<div class="routine-list">';
    list.forEach(function (r) {
      var s = D.routineStats(r, store.weight);
      html += '<article class="routine-card" data-routine="' + r.id + '">' +
        '<header><span class="rc-emoji">' + r.emoji + "</span>" +
        "<div class=\"rc-head\"><h2>" + esc(r.name) + "</h2>" +
        '<p class="chips">' + chip("동작 " + s.count + "개") + chip("약 " + Math.round(s.minutes) + "분") +
        chip("약 " + s.kcal + "kcal") + (r.rounds ? chip(r.rounds + "라운드") : "") + "</p></div></header>" +
        '<p class="rc-desc">' + esc(r.desc) + "</p>" +
        '<p class="rc-first">' + r.items.slice(0, 4).map(function (id) { return esc(D.byId[id].name); }).join(" · ") +
        (r.items.length > 4 ? " 외 " + (r.items.length - 4) + "개" : "") + "</p>" +
        '<div class="rc-actions"><button class="ghost" type="button" data-open="' + r.id + '">동작 보기</button>' +
        '<button class="primary" type="button" data-start="' + r.id + '">시작</button></div>' +
        "</article>";
    });
    html += "</div>";
    $("#view-routines").innerHTML = html;
  }

  /* ───────── 코스 상세 ───────── */
  function renderRoutineDetail(id) {
    var r = findRoutine(id);
    if (!r) { ui.view = "routines"; render(); return; }
    var s = D.routineStats(r, store.weight);
    var items = D.routineItems(r);
    var html = '<button class="back" type="button" data-go="routines">‹ 코스 목록</button>';
    html += '<h1 class="page-title">' + esc(r.name) + "</h1>";
    html += '<p class="chips big">' + chip("동작 " + s.count + "개") + chip("약 " + Math.round(s.minutes) + "분") +
      chip("약 " + s.kcal + "kcal") + (r.rounds ? chip(r.rounds + "라운드") : "") + "</p>";
    html += '<p class="body-text">' + esc(r.desc) + "</p>";
    html += '<button class="primary wide" type="button" data-start="' + r.id + '">▶ 운동 시작</button>';
    html += '<h2 class="section-title">동작 순서</h2><ol class="move-list">';
    items.forEach(function (it, i) {
      var e = it.ex;
      html += '<li><span class="mv-no">' + (i + 1) + "</span>" +
        '<span class="mv-pose">' + window.KF_POSE.render(e.pose) + "</span>" +
        '<span class="mv-body"><b>' + esc(e.name) + "</b>" +
        '<small>' + esc(e.part) + " · " + e.sec + "초" + (it.rounds > 1 ? " · " + it.round + "라운드" : "") + "</small></span></li>";
    });
    html += "</ol>";
    $("#view-routines").innerHTML = html;
  }

  /* ───────── 기록 ───────── */
  function renderLog() {
    var week = weekDays();
    var total = { min: 0, kcal: 0, n: 0 };
    week.forEach(function (k) {
      var d = dayStats(k);
      total.min += d.min; total.kcal += d.kcal; total.n += d.n;
    });
    var html = '<h1 class="page-title">운동 기록</h1>';
    html += '<p class="page-sub">' + esc(weekRangeText()) + "</p>";

    html += '<div class="week-grid">' + week.map(function (k) {
      var d = dayStats(k);
      var dd = fromKey(k);
      var cls = "wg-day" + (d.n ? " done" : "") + (k === today() ? " today" : "");
      return '<div class="' + cls + '"><small>' + WD[dd.getDay()] + "</small><b>" + dd.getDate() + "</b>" +
        '<span class="wg-stamp">' + (d.n ? "✓" : "") + "</span>" +
        '<em>' + (d.min ? d.min + "분" : "") + "</em></div>";
    }).join("") + "</div>";

    html += '<div class="stat-row three">' + statCard(total.min + "분", "이번 주") +
      statCard(total.n + "회", "이번 주") + statCard(streak() + "일", "연속") + "</div>";

    html += '<button class="primary wide" type="button" id="printBtn">🖨️ A4 주간 루틴표 인쇄</button>';

    html += '<h2 class="section-title">최근 기록</h2>';
    var recent = sessionsDesc().slice(0, 12);
    if (!recent.length) {
      html += '<p class="empty">아직 기록이 없어요. 첫 코스를 시작해 보세요.</p>';
    } else {
      html += '<ul class="history">' + recent.map(function (s) {
        return "<li><span><b>" + esc(s.name) + "</b><small>" + esc(fmtShort(s.d)) + " · " +
          (D.modes[s.mode] ? D.modes[s.mode].emoji : "") + " " + esc(D.modes[s.mode] ? D.modes[s.mode].short : "") +
          "</small></span><em>" + s.min + "분 · " + s.kcal + "kcal</em></li>";
      }).join("") + "</ul>";
    }

    html += '<h2 class="section-title">설정</h2>';
    html += '<div class="setting-row"><div><b>비프음</b><small>시작·휴식·완료 알림음</small></div>' +
      toggle("beep", store.prefs.beep) + "</div>";
    html += '<div class="setting-row"><div><b>음성 안내</b><small>동작 이름과 요령을 읽어 줘요</small></div>' +
      toggle("voice", store.prefs.voice) + "</div>";
    html += '<div class="setting-row"><div><b>체중</b><small>칼로리 계산에만 써요</small></div>' +
      '<div class="weight-box"><input id="weightInput" type="number" inputmode="numeric" min="30" max="200" step="1" value="' +
      store.weight + '" aria-label="체중(kg)"><span>kg</span></div></div>';

    html += '<p class="foot-note">기록은 이 기기에만 저장돼요(localStorage). 앱을 지우면 함께 사라져요.</p>';
    $("#view-log").innerHTML = html;
  }

  function toggle(key, on) {
    return '<button class="switch' + (on ? " on" : "") + '" type="button" data-toggle="' + key +
      '" role="switch" aria-checked="' + (on ? "true" : "false") + '" aria-label="' + key + '"><span></span></button>';
  }

  /* ───────── 화면 전환 ───────── */
  function render() {
    document.body.dataset.mode = store.mode;
    $$(".mode-btn").forEach(function (b) {
      var on = b.dataset.mode === store.mode;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $$(".tabbar button").forEach(function (b) {
      var v = b.dataset.view;
      var on = v === ui.view || (v === "routines" && ui.view === "routine");
      b.classList.toggle("on", on);
      b.setAttribute("aria-current", on ? "page" : "false");
    });
    $$(".view").forEach(function (v) {
      v.hidden = v.dataset.view !== (ui.view === "routine" ? "routines" : ui.view);
    });
    if (ui.view === "home") renderHome();
    else if (ui.view === "routines") renderRoutines();
    else if (ui.view === "routine") renderRoutineDetail(ui.routineId);
    else if (ui.view === "log") renderLog();
    $("#main").scrollTop = 0;
    window.scrollTo(0, 0);
    buildPrintSheet();
  }

  function go(view) {
    ui.view = view;
    render();
  }

  /* ───────── A4 주간 루틴표 ───────── */
  function weeklyPlan(mode) {
    var list = routinesOf(mode);
    var pick = list.slice();
    var plan = [];
    for (var i = 0; i < 7; i++) {
      if (i === 6) { plan.push(null); continue; }   // 일요일은 쉬는 날
      plan.push(pick[i % pick.length]);
    }
    return plan;
  }

  function buildPrintSheet() {
    var mode = modeOf(store.mode);
    var week = weekDays();
    var plan = weeklyPlan(store.mode);
    var rows = week.map(function (k, i) {
      var d = fromKey(k);
      var r = plan[i];
      var s = r ? D.routineStats(r, store.weight) : null;
      var done = dayStats(k);
      return "<tr><td class=\"wd\">" + WD[d.getDay()] + "</td><td>" + (d.getMonth() + 1) + "/" + d.getDate() + "</td>" +
        "<td>" + (r ? esc(r.name) : "쉬는 날 · 가볍게 스트레칭") + "</td>" +
        "<td class=\"num\">" + (s ? s.count : "–") + "</td>" +
        "<td class=\"num\">" + (s ? Math.round(s.minutes) + "분" : "–") + "</td>" +
        "<td class=\"chk\">" + (done.n ? "✓" : "☐") + "</td></tr>";
    }).join("");

    var moves = [];
    plan.forEach(function (r) {
      if (!r) return;
      r.items.forEach(function (id) { if (moves.indexOf(id) < 0) moves.push(id); });
    });
    var moveList = moves.map(function (id) {
      var e = D.byId[id];
      return '<li><span class="box">☐</span>' + esc(e.name) + ' <em>(' + e.part + " · " + e.sec + "초)</em></li>";
    }).join("");

    $("#print").innerHTML =
      '<div class="sheet-head"><div><h1>킹홈트 주간 루틴표</h1>' +
      "<p>" + esc(weekRangeText()) + " · " + esc(mode.emoji + " " + mode.name + " 모드") + "</p></div>" +
      '<div class="sheet-stamp"><b>' + streak() + '</b><span>일 연속</span></div></div>' +
      '<table class="sheet-table"><thead><tr><th>요일</th><th>날짜</th><th>추천 루틴</th><th>동작</th><th>시간</th><th>완료</th></tr></thead>' +
      "<tbody>" + rows + "</tbody></table>" +
      '<h2 class="sheet-sub">이번 주 동작 체크</h2><ul class="sheet-moves">' + moveList + "</ul>" +
      '<p class="sheet-note">동작은 30~45초, 동작 사이 휴식은 15초예요. 통증이 있으면 바로 멈추고, ' +
      "한쪽이 불편한 동작은 앱의 ‘조절 팁’을 보고 무리하지 마세요. 칼로리는 체중 " + store.weight + "kg 기준 예상치입니다.</p>";
  }

  /* ───────── 소리 ───────── */
  function beep(kind) {
    if (!store.prefs.beep) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended" && audioCtx.resume) audioCtx.resume();
      var seqs = {
        start: [[660, 0], [990, 0.11]],
        rest: [[520, 0], [392, 0.16]],
        tick: [[880, 0]],
        finish: [[523, 0], [659, 0.13], [784, 0.26], [1047, 0.4]]
      };
      var seq = seqs[kind] || seqs.start;
      seq.forEach(function (s) {
        var o = audioCtx.createOscillator();
        var g = audioCtx.createGain();
        o.type = kind === "tick" ? "square" : "sine";
        o.frequency.value = s[0];
        var t0 = audioCtx.currentTime + s[1];
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(kind === "tick" ? 0.06 : 0.2, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t0); o.stop(t0 + 0.18);
      });
    } catch (e) { /* 소리가 안 나도 운동은 계속 */ }
  }

  function speak(text) {
    if (!store.prefs.voice) return;
    if (!("speechSynthesis" in window) || !window.SpeechSynthesisUtterance) return;
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(text);
      u.lang = "ko-KR";
      u.rate = 0.92;
      u.pitch = 1;
      var voices = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < voices.length; i++) {
        if (/ko/i.test(voices[i].lang)) { u.voice = voices[i]; break; }
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ───────── 운동 진행 ───────── */
  function findRoutine(id) {
    for (var i = 0; i < D.routines.length; i++) if (D.routines[i].id === id) return D.routines[i];
    return null;
  }

  function openPlayer(routineId) {
    var r = findRoutine(routineId);
    if (!r) return;
    var items = D.routineItems(r);
    st = {
      rid: r.id, name: r.name, mode: r.mode, items: items, idx: 0,
      phase: "work", total: items[0].ex.sec, remain: items[0].ex.sec,
      deadline: 0, running: false, finished: false, lastTick: 0
    };
    $("#player").hidden = false;
    $("#done").hidden = true;
    document.body.classList.add("playing");
    $("#pRoutine").textContent = r.name;
    $("#pSound").textContent = store.prefs.voice ? "🔊" : "🔇";
    $("#pSound").setAttribute("aria-pressed", store.prefs.voice ? "true" : "false");
    setPhase("work", items[0].ex.sec, true);
    renderPlayer(true);
    requestWakeLock();
    // 첫 동작은 사용자가 시작 버튼을 누를 때 음성과 함께 시작
  }

  function requestWakeLock() {
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        navigator.wakeLock.request("screen").then(function (l) {
          wakeLock = l;
          l.addEventListener("release", function () { wakeLock = null; });
        }).catch(function () {});
      }
    } catch (e) {}
  }
  function releaseWakeLock() {
    try { if (wakeLock) { wakeLock.release(); wakeLock = null; } } catch (e) {}
  }

  function setPhase(phase, sec, quiet) {
    st.phase = phase;
    st.total = sec;
    st.remain = sec;
    st.deadline = Date.now() + sec * 1000;
    st.lastTick = 0;
    if (!quiet) {
      if (phase === "rest") {
        var nx = st.items[st.idx + 1];
        beep("rest");
        speak("쉬는 시간 15초. 다음은 " + (nx ? nx.ex.name : "마무리") + ".");
      } else {
        var ex = st.items[st.idx].ex;
        beep("start");
        speak(ex.name + ". " + ex.cues[0]);
      }
    }
  }

  function renderPlayer(full) {
    if (!st) return;
    var it = st.items[st.idx];
    var ex = it.ex;
    var n = st.items.length;
    $("#pProgress").textContent = (st.idx + 1) + " / " + n + (it.rounds > 1 ? " · " + it.round + "라운드" : "");
    var nxIt = st.items[st.idx + 1];
    if (st.phase === "rest") {
      $("#pPhase").textContent = "휴식";
      $("#pName").textContent = "잠깐 쉬어요";
      $("#pNextUp").textContent = nxIt ? "다음: " + nxIt.ex.name : "다음: 마무리";
      $("#pPose").innerHTML = window.KF_POSE.render(nxIt ? nxIt.ex.pose : ex.pose);
      $("#pChips").innerHTML = chip("휴식 15초") + chip("다음 동작 " + (nxIt ? nxIt.ex.name : "완료"));
      $("#pCues").innerHTML = "<li>어깨를 내리고 숨을 고르세요</li><li>다음 동작 자세를 미리 봐 두세요</li>";
    } else {
      $("#pPhase").textContent = "운동";
      $("#pName").textContent = ex.name;
      $("#pNextUp").textContent = nxIt ? "다음: " + nxIt.ex.name : "마지막 동작";
      $("#pPose").innerHTML = window.KF_POSE.render(ex.pose);
      $("#pChips").innerHTML = chip(ex.part) + chip(ex.equip) + chip(ex.sec + "초");
      $("#pCues").innerHTML = ex.cues.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") +
        '<li class="acc"><b>호흡</b> ' + esc(ex.breath) + "</li>" +
        '<li class="warn"><b>주의</b> ' + esc(ex.caution) + "</li>" +
        '<li class="alt"><b>조절 팁</b> ' + esc(ex.alt) + "</li>";
    }
    updateRing();
    if (full) {
      $("#pPlay").innerHTML = (st.running ? "⏸" : "▶") + "<small>" + (st.running ? "일시정지" : "시작") + "</small>";
      $("#pPlay").setAttribute("aria-label", st.running ? "일시정지" : "시작");
    }
  }

  function updateRing() {
    if (!st) return;
    var left = Math.max(0, st.deadline - Date.now()) / 1000;
    var frac = Math.max(0, Math.min(1, left / st.total));
    var ring = $("#pRing");
    if (ring) {
      ring.style.strokeDasharray = RING_LEN.toFixed(1);
      ring.style.strokeDashoffset = (RING_LEN * (1 - frac)).toFixed(1);
    }
    var shown = Math.ceil(left - 0.0001);
    if (shown < 0) shown = 0;
    $("#pTime").textContent = clockText(shown);
    $("#player").dataset.phase = st.phase;
  }

  function startTimer() {
    if (!st || st.running) return;
    st.running = true;
    if (st.remain <= 0) st.remain = st.total;
    st.deadline = Date.now() + st.remain * 1000;
    $("#pPlay").innerHTML = "⏸<small>일시정지</small>";
    $("#pPlay").setAttribute("aria-label", "일시정지");
    // 시작 버튼을 누른 순간 첫 안내를 말합니다
    if (st.phase === "work" && st.total === st.remain) {
      var ex = st.items[st.idx].ex;
      beep("start");
      speak(ex.name + ". " + ex.cues[0]);
    }
    clearInterval(timer);
    timer = setInterval(tick, 200);
    tick();
  }

  function pauseTimer() {
    if (!st || !st.running) return;
    st.remain = Math.max(0, (st.deadline - Date.now()) / 1000);
    st.running = false;
    clearInterval(timer);
    timer = null;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    $("#pPlay").innerHTML = "▶<small>이어서</small>";
    $("#pPlay").setAttribute("aria-label", "이어서");
    updateRing();
  }

  function toggleTimer() {
    if (!st) return;
    if (st.running) pauseTimer();
    else startTimer();
  }

  function tick() {
    if (!st || !st.running) return;
    var left = (st.deadline - Date.now()) / 1000;
    if (left <= 0) {
      st.remain = 0;
      advance();
      return;
    }
    updateRing();
    var sec = Math.ceil(left);
    if (st.phase === "work" && sec <= 3 && sec !== st.lastTick) {
      st.lastTick = sec;
      beep("tick");
    }
  }

  function advance() {
    if (!st) return;
    if (st.phase === "work") {
      if (st.idx >= st.items.length - 1) { complete(); return; }
      setPhase("rest", D.REST_SEC);
    } else {
      st.idx += 1;
      setPhase("work", st.items[st.idx].ex.sec);
    }
    renderPlayer(true);
  }

  function nextStep() {
    if (!st) return;
    if (st.phase === "work") {
      if (st.idx >= st.items.length - 1) { complete(); return; }
      setPhase("rest", D.REST_SEC);
    } else {
      st.idx += 1;
      setPhase("work", st.items[st.idx].ex.sec);
    }
    if (!st.running) { st.running = true; clearInterval(timer); timer = setInterval(tick, 200); }
    renderPlayer(true);
  }

  function prevStep() {
    if (!st) return;
    if (st.phase === "rest") { setPhase("work", st.items[st.idx].ex.sec); }
    else if (st.idx > 0) { st.idx -= 1; setPhase("work", st.items[st.idx].ex.sec); }
    else { setPhase("work", st.items[0].ex.sec, true); }
    renderPlayer(true);
    if (!st.running) startTimer();
  }

  function complete() {
    if (!st || st.finished) return;
    st.finished = true;
    st.running = false;
    clearInterval(timer);
    timer = null;
    releaseWakeLock();
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    var stats = D.routineStats(findRoutine(st.rid), store.weight);
    addSession({ rid: st.rid, name: st.name, mode: st.mode, min: stats.minutes, kcal: stats.kcal, n: stats.count });
    beep("finish");
    speak("수고했어요. " + Math.round(stats.minutes) + "분 운동 완료!");
    showDone(stats);
    renderHome();
    buildPrintSheet();
  }

  function showDone(stats) {
    var sk = streak();
    $("#player").hidden = true;
    var el = $("#done");
    el.hidden = false;
    el.innerHTML = '<div class="done-card">' +
      '<p class="done-emoji">🎉</p>' +
      "<h1>수고했어요!</h1>" +
      '<p class="done-sub">' + esc(st.name) + "</p>" +
      '<div class="done-grid">' +
      '<div><b>' + Math.round(stats.minutes) + "</b><small>분</small></div>" +
      '<div><b>' + stats.count + "</b><small>동작</small></div>" +
      '<div><b>' + stats.kcal + "</b><small>kcal</small></div>" +
      '<div><b>' + sk + "</b><small>일 연속</small></div>" +
      "</div>" +
      '<p class="done-note">오늘 기록에 저장했어요.</p>' +
      '<button class="primary wide" type="button" data-go="log">기록 보기</button>' +
      '<button class="ghost wide" type="button" id="doneHome">홈으로</button>' +
      "</div>";
    document.body.classList.remove("playing");
  }

  function closePlayer() {
    if (st && st.running && !st.finished && !closePlayer.armed) {
      closePlayer.armed = true;
      pauseTimer();
      toast("한 번 더 누르면 그만둬요. 지금까지 한 시간은 기록되지 않아요.");
      setTimeout(function () { closePlayer.armed = false; }, 4000);
      return;
    }
    closePlayer.armed = false;
    clearInterval(timer);
    timer = null;
    st = null;
    releaseWakeLock();
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    $("#player").hidden = true;
    $("#done").hidden = true;
    document.body.classList.remove("playing");
    render();
  }

  /* ───────── 이벤트 ───────── */
  function bind() {
    document.addEventListener("click", function (ev) {
      var t = ev.target.closest ? ev.target.closest("[data-view],[data-start],[data-open],[data-go],[data-toggle],[data-mode]") : null;
      if (!t) return;
      if (t.dataset.view) { go(t.dataset.view); return; }
      if (t.dataset.mode) {
        store.mode = t.dataset.mode === "full" ? "full" : "safe";
        save();
        ui.view = "home";
        render();
        toast(modeOf(store.mode).emoji + " " + modeOf(store.mode).name + " 모드로 바꿨어요");
        return;
      }
      if (t.dataset.start) { openPlayer(t.dataset.start); return; }
      if (t.dataset.open) { ui.view = "routine"; ui.routineId = t.dataset.open; render(); return; }
      if (t.dataset.go) { go(t.dataset.go); return; }
      if (t.dataset.toggle) {
        var k = t.dataset.toggle;
        store.prefs[k] = !store.prefs[k];
        save();
        render();
        if (k === "voice" && store.prefs.voice) speak("음성 안내를 켰어요.");
        return;
      }
    });

    document.addEventListener("change", function (ev) {
      if (ev.target && ev.target.id === "weightInput") {
        var v = Number(ev.target.value);
        if (v >= 30 && v <= 200) { store.weight = v; save(); buildPrintSheet(); render(); }
      }
    });

    document.addEventListener("click", function (ev) {
      if (ev.target && ev.target.id === "printBtn") {
        // 터치 기기에서 한 번 누를 때 click 이 두 번 올라오는 경우가 있어 한 번만 인쇄합니다.
        var now = Date.now();
        if (now - (printAt || 0) < 900) return;
        printAt = now;
        buildPrintSheet();
        window.print();
      }
      if (ev.target && ev.target.id === "doneHome") { $("#done").hidden = true; go("home"); }
    });

    $("#pPlay").addEventListener("click", toggleTimer);
    $("#pNext").addEventListener("click", nextStep);
    $("#pPrev").addEventListener("click", prevStep);
    $("#pClose").addEventListener("click", closePlayer);
    $("#pSound").addEventListener("click", function () {
      store.prefs.voice = !store.prefs.voice;
      save();
      $("#pSound").textContent = store.prefs.voice ? "🔊" : "🔇";
      $("#pSound").setAttribute("aria-pressed", store.prefs.voice ? "true" : "false");
      if (store.prefs.voice) speak("음성 안내를 켰어요.");
      toast(store.prefs.voice ? "음성 안내 켬" : "음성 안내 끔");
    });

    document.addEventListener("keydown", function (ev) {
      if ($("#player").hidden) return;
      if (ev.key === " ") { ev.preventDefault(); toggleTimer(); }
      if (ev.key === "ArrowRight") nextStep();
      if (ev.key === "ArrowLeft") prevStep();
      if (ev.key === "Escape") closePlayer();
    });

    window.addEventListener("beforeunload", function () { if (st && st.running) {} });

    // 화면이 다시 보이면 남은 시간을 다시 계산합니다(백그라운드에서 타이머가 밀릴 때)
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && st && st.running) tick();
    });
  }

  /* ───────── 시작 ───────── */
  function init() {
    var hash = (location.hash || "").replace("#", "");
    if (hash === "log") ui.view = "log";
    else if (hash === "routines") ui.view = "routines";
    else if (hash === "safe" || hash === "full") { store.mode = hash; save(); }
    render();
    bind();
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      });
    }
    // 음성 목록이 늦게 오는 기기에서 목록을 미리 받아 둡니다
    try { if (window.speechSynthesis) window.speechSynthesis.getVoices(); } catch (e) {}
  }

  window.KingFit = {
    store: function () { return store; },
    state: function () { return st; },
    stats: function (id) { return D.routineStats(findRoutine(id), store.weight); },
    open: openPlayer,
    start: startTimer,
    pause: pauseTimer,
    toggle: toggleTimer,
    next: nextStep,
    prev: prevStep,
    close: closePlayer,
    complete: complete,
    go: go,
    setMode: function (m) {
      store.mode = m === "full" ? "full" : "safe";
      save(); ui.view = "home"; render();
    },
    renderPrint: buildPrintSheet,
    today: today,
    streak: streak,
    week: weekDays
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
