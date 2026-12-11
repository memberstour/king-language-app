/* 킹보험 — 보험자격시험 학습 앱 (앱 로직)
 * 트랙 전환 · 핵심 노트 · 숫자 암기 · 단원 문제 · 실전 모의고사(OMR·타이머·자동 채점)
 * · 오답노트 · 1/3/7/14/30일 간격 복습 · A4 시험지 인쇄 · 빠른 채점 · OX 쪽지시험
 */
(function () {
  "use strict";

  var K = window.KING_INS;
  var main = document.getElementById("main");
  var topbar = document.getElementById("topbar");
  var tabbar = document.getElementById("tabbar");
  var toastEl = document.getElementById("toast");
  var modalEl = document.getElementById("modal");
  var printArea = document.getElementById("printArea");

  var INTERVALS = [1, 3, 7, 14, 30];
  var qmap = {};
  K.bank.forEach(function (q) { qmap[q.id] = q; });

  /* ---------------- 저장 ---------------- */
  function defaultState() {
    return {
      v: 1, track: "life", wrong: {}, history: [], notes: {}, lastPaper: null,
      stats: { answered: 0, correct: 0 }, streak: { last: "", days: 0 },
      hiddenNums: false, oxBest: {}, lecture: null
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(K.STORAGE_KEY);
      if (!raw) return defaultState();
      var got = JSON.parse(raw);
      var s = defaultState();
      for (var k in got) if (Object.prototype.hasOwnProperty.call(got, k)) s[k] = got[k];
      if (!s.wrong) s.wrong = {};
      if (!s.stats) s.stats = { answered: 0, correct: 0 };
      return s;
    } catch (e) { return defaultState(); }
  }
  var state = load();
  function save() {
    try { localStorage.setItem(K.STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------------- 유틸 ---------------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function todayISO(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function addDays(iso, n) {
    var p = iso.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return todayISO(d);
  }
  function daysBetween(a, b) {
    var pa = a.split("-"), pb = b.split("-");
    var da = new Date(+pa[0], +pa[1] - 1, +pa[2]);
    var db = new Date(+pb[0], +pb[1] - 1, +pb[2]);
    return Math.round((db - da) / 86400000);
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function fmtScore(n) {
    return Math.round(n * 10) / 10;
  }
  function bankByArea(areaId) {
    return K.bank.filter(function (q) { return q.a === areaId; });
  }
  function trackAreas(t) {
    return t.areaIds.map(function (id) { return K.area(id); });
  }
  function isNewToday(w) {
    return (w.stage || 0) === 0 && w.at && todayISO(new Date(w.at)) === todayISO();
  }
  function dueList() {
    var today = todayISO();
    return Object.keys(state.wrong).filter(function (id) {
      var w = state.wrong[id];
      return w.due <= today || isNewToday(w);
    });
  }
  var toastTid = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTid);
    toastTid = setTimeout(function () { toastEl.classList.remove("is-on"); }, 1800);
  }

  function openModal(title, body, actions) {
    var html = '<div class="modal-card" role="dialog" aria-modal="true">' +
      "<h3>" + esc(title) + "</h3><div class=\"modal-body\">" + body + "</div><div class=\"modal-actions\">";
    actions.forEach(function (a, i) {
      html += '<button type="button" class="btn ' + (a.kind || "btn-line") + '" data-act="' + i + '">' + esc(a.label) + "</button>";
    });
    html += "</div></div>";
    modalEl.innerHTML = html;
    modalEl.hidden = false;
    modalEl.querySelectorAll("[data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var a = actions[+b.getAttribute("data-act")];
        closeModal();
        if (a.fn) a.fn();
      });
    });
  }
  function closeModal() { modalEl.hidden = true; modalEl.innerHTML = ""; }
  modalEl.addEventListener("click", function (e) {
    if (e.target === modalEl) closeModal();
  });

  /* ---------------- 오답·복습 기록 ---------------- */
  function addWrong(qid) {
    var w = state.wrong[qid] || { w: 0, r: 0, stage: 0, due: todayISO(), at: Date.now() };
    w.w += 1;
    w.stage = 0;
    w.due = addDays(todayISO(), INTERVALS[0]);
    w.at = Date.now();
    state.wrong[qid] = w;
    save();
  }
  function reviewCorrect(qid) {
    var w = state.wrong[qid];
    if (!w) return;
    w.r = (w.r || 0) + 1;
    w.stage = (w.stage || 0) + 1;
    if (w.stage >= INTERVALS.length) {
      delete state.wrong[qid];
    } else {
      w.due = addDays(todayISO(), INTERVALS[w.stage]);
    }
    save();
  }
  function noteAnswer(q, correct) {
    state.stats.answered += 1;
    if (correct) state.stats.correct += 1;
    if (correct) {
      if (state.wrong[q.id]) reviewCorrect(q.id);
    } else {
      addWrong(q.id);
    }
    save();
  }
  function bumpStreak() {
    var today = todayISO();
    if (state.streak.last === today) return;
    var y = addDays(today, -1);
    state.streak.days = state.streak.last === y ? (state.streak.days || 0) + 1 : 1;
    state.streak.last = today;
    save();
  }

  /* ---------------- 시험지 구성 ---------------- */
  function buildMock(t) {
    var items = [], no = 1;
    t.mock.forEach(function (part) {
      var pool = shuffle(bankByArea(part.area).slice());
      for (var j = 0; j < part.n; j++) {
        var q = pool[j];
        if (!q) break;
        items.push({
          qid: q.id, no: no,
          pt: (j === 0 && part.ptFirst) ? part.ptFirst : part.pt,
          secs: part.secs.slice(), area: part.area
        });
        no += 1;
      }
    });
    return items;
  }
  function paperTitle(t, scope, areaId) {
    if (scope === "mock") return t.title + " 실전 모의고사";
    return t.name + " · " + K.area(areaId).name + " 문제지";
  }
  function buildPaper(scope, areaId, count) {
    var t = K.track(state.track);
    var items = [];
    if (scope === "mock") {
      items = buildMock(t);
    } else {
      var pool = shuffle(bankByArea(areaId).slice()).slice(0, count);
      var each = 100 / pool.length;
      items = pool.map(function (q, i) { return { qid: q.id, no: i + 1, pt: each, secs: ["area"] }; });
    }
    return {
      id: "paper-" + Date.now(), trackId: t.id, scope: scope, areaId: scope === "mock" ? null : areaId,
      title: paperTitle(t, scope, areaId), at: new Date().toISOString(),
      count: items.length, items: items
    };
  }

  /* ---------------- 세션 ---------------- */
  var sess = null, lastResult = null, timerId = null, lastPaperHtml = null;

  function clearTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function makeSession(mode, title, items, minutes) {
    return {
      mode: mode, trackId: state.track, title: title, items: items,
      answers: items.map(function () { return null; }),
      idx: 0, feedback: false, submitted: false,
      startedAt: Date.now(), endsAt: minutes ? Date.now() + minutes * 60000 : 0,
      minutes: minutes || 0
    };
  }
  function startExam() {
    var t = K.track(state.track);
    sess = makeSession("exam", t.title + " 실전 모의고사", buildMock(t), t.minutes);
    sess.sections = t.sections;
    go("#/quiz");
  }
  function startPractice(areaId, count) {
    var t = K.track(state.track);
    var pool = shuffle(bankByArea(areaId).slice());
    var n = count === "all" ? pool.length : Math.min(count, pool.length);
    var items = pool.slice(0, n).map(function (q, i) {
      return { qid: q.id, no: i + 1, pt: 1, secs: [] };
    });
    sess = makeSession("practice", K.area(areaId).name + " 문제", items, 0);
    go("#/quiz");
  }
  function startFromIds(ids, mode, title) {
    ids = ids.filter(function (id) { return !!qmap[id]; });
    var items = ids.map(function (id, i) { return { qid: id, no: i + 1, pt: 1, secs: [] }; });
    sess = makeSession(mode, title, items, 0);
    go("#/quiz");
  }
  function startWrong() {
    var ids = Object.keys(state.wrong);
    if (!ids.length) { toast("오답노트가 비어 있어요"); return; }
    ids.sort(function (a, b) { return (state.wrong[b].w || 0) - (state.wrong[a].w || 0); });
    startFromIds(ids, "wrong", "오답노트 다시 풀기");
  }
  function startReview() {
    var ids = dueList();
    if (!ids.length) { toast("오늘 복습할 문제가 없어요"); return; }
    startFromIds(ids, "review", "오늘의 간격 복습");
  }

  /* ---------------- 채점 ---------------- */
  function gradeExam() {
    var t = K.track(sess.trackId);
    var secs = {};
    t.sections.forEach(function (s) {
      secs[s.id] = { id: s.id, name: s.name, pass: s.pass, note: s.note, score: 0, max: 0 };
    });
    var correct = 0;
    sess.items.forEach(function (it, i) {
      var q = qmap[it.qid];
      var ok = sess.answers[i] === q.k;
      if (ok) correct += 1;
      state.stats.answered += 1;
      if (ok) state.stats.correct += 1;
      it.secs.forEach(function (sid) {
        if (!secs[sid]) return;
        secs[sid].max += it.pt;
        if (ok) secs[sid].score += it.pt;
      });
      if (!ok) addWrong(it.qid);
    });
    var list = Object.keys(secs).map(function (k) {
      var s = secs[k];
      s.score = fmtScore(s.score);
      s.max = fmtScore(s.max);
      s.ok = s.score >= s.pass;
      return s;
    });
    var passed = list.every(function (s) { return s.ok; });
    lastResult = {
      trackId: t.id, title: sess.title, at: Date.now(),
      total: sess.items.length, correct: correct,
      answered: sess.answers.filter(function (a) { return a !== null; }).length,
      usedSec: Math.round((Date.now() - sess.startedAt) / 1000),
      sections: list, pass: passed, items: sess.items.slice(),
      answers: sess.answers.slice()
    };
    state.history.unshift({
      track: t.id, at: Date.now(), total: sess.items.length, correct: correct,
      pass: passed, scores: list.map(function (s) { return { name: s.name, score: s.score, ok: s.ok }; })
    });
    state.history = state.history.slice(0, 20);
    sess.submitted = true;
    bumpStreak();
    save();
  }

  /* ---------------- 화면 틀 ---------------- */
  function renderShell() {
    var t = K.track(state.track);
    var due = dueList().length;
    topbar.innerHTML =
      '<div class="top-row"><div class="brand">' +
        '<div class="brand-mark">🛡️</div>' +
        '<div><div class="brand-name">킹보험</div><div class="brand-sub">보험자격시험 학습</div></div>' +
      "</div>" +
      '<div class="chips">' +
        (state.streak.days ? '<span class="chip chip-streak">🔥 <b>' + state.streak.days + "</b>일</span>" : "") +
        (Object.keys(state.wrong).length ? '<span class="chip chip-wrong">오답 <b>' + Object.keys(state.wrong).length + "</b></span>" : "") +
      "</div></div>" +
      '<div class="trackbar" role="tablist" aria-label="시험 선택">' +
        K.tracks.map(function (tr) {
          return '<button type="button" role="tab" aria-selected="' + (tr.id === t.id) + '" ' +
            'class="track-pill' + (tr.id === t.id ? " is-active" : "") + '" data-track="' + tr.id + '">' +
            "<b>" + tr.emoji + " " + tr.name + "</b><span>" + tr.short + " 시험</span></button>";
        }).join("") +
      "</div>";
    topbar.querySelectorAll("[data-track]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-track");
        if (id === state.track) return;
        state.track = id;
        save();
        if (sess && !sess.submitted && sess.mode === "exam") {
          openModal("시험을 바꿀까요?", "진행 중인 모의고사가 사라집니다.", [
            { label: "취소" }, { label: "바꾸기", kind: "btn-primary", fn: function () { sess = null; render(); } }
          ]);
          return;
        }
        sess = null;
        render();
      });
    });

    var seg = location.hash.replace(/^#\/?/, "").split("/")[0] || "home";
    var parts0 = seg;
    var inExamQuiz = seg === "quiz" && sess && sess.mode === "exam";
    var practiceResult = seg === "result" && lastResult && lastResult.practice;
    var tabs = [
      { id: "home", ico: "🏠", label: "홈" },
      { id: "notes", ico: "📖", label: "노트" },
      { id: "practice", ico: "✏️", label: "문제" },
      { id: "exam", ico: "📝", label: "모의고사" },
      { id: "review", ico: "🔁", label: "복습" }
    ];
    tabbar.innerHTML = tabs.map(function (tb) {
      var on = seg === tb.id || (tb.id === "home" && seg === "") ||
        (tb.id === "review" && seg === "wrong") ||
        (tb.id === "notes" && (seg === "note" || parts0 === "lecture")) ||
        (tb.id === "practice" && ((seg === "quiz" && !inExamQuiz) || practiceResult)) ||
        (tb.id === "exam" && (seg === "print" || seg === "grade" || inExamQuiz || (seg === "result" && !practiceResult)));
      var badge = tb.id === "review" && due ? ' <span class="pill pill-red" style="padding:0 5px">' + due + "</span>" : "";
      return '<button type="button" class="tab' + (on ? " is-active" : "") + '" data-tab="' + tb.id + '">' +
        '<span class="t-ico">' + tb.ico + '</span><span>' + tb.label + badge + "</span></button>";
    }).join("");
    tabbar.querySelectorAll("[data-tab]").forEach(function (b) {
      b.addEventListener("click", function () { go("#/" + b.getAttribute("data-tab")); });
    });
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }
  function setMain(html) {
    main.innerHTML = '<div class="view">' + html + "</div>";
    window.scrollTo(0, 0);
  }

  /* ---------------- 홈 ---------------- */
  function viewHome() {
    var t = K.track(state.track);
    var qCount = t.areaIds.reduce(function (n, id) { return n + bankByArea(id).length; }, 0);
    var acc = state.stats.answered ? Math.round(state.stats.correct / state.stats.answered * 100) : 0;
    var due = dueList().length;
    var wrongN = Object.keys(state.wrong).length;
    var last = state.history[0];
    var secText = t.sections.map(function (s) { return s.name + " " + s.pass + "점"; }).join(" · ");

    var html =
      '<div class="day-head"><p class="eyebrow">' + t.org + "</p>" +
      '<h1 class="day-title">' + t.emoji + " " + t.name + " 자격시험</h1>" +
      '<p class="day-goal">' + t.rule + "</p></div>" +

      '<div class="notice"><b>안내</b><span>' + K.NOTICE + "</span></div>" +

      '<div class="exam-card"><p class="exam-org">' + t.org + "</p>" +
      '<p class="exam-name">' + t.title + "</p>" +
      '<p class="exam-rule">' + t.rule + "</p>" +
      '<div class="exam-facts">' +
        '<div class="exam-fact"><span>문항</span><b>' + t.count + "문항</b></div>" +
        '<div class="exam-fact"><span>시간</span><b>' + t.minutes + "분</b></div>" +
        '<div class="exam-fact"><span>합격</span><b>' + t.pass + "점</b></div>" +
      "</div>" +
      '<div class="exam-actions">' +
        '<button type="button" class="btn btn-primary" data-go="exam">모의고사 시작</button>' +
        '<button type="button" class="btn btn-ghost" data-go="print">A4 시험지</button>' +
      "</div></div>" +

      '<div class="section-head"><h2 class="section-title">내 학습</h2><p class="section-sub">' + t.org + "</p></div>" +
      '<div class="stat-grid">' +
        '<div class="stat"><span>푼 문항</span><b>' + state.stats.answered + "<small>문항</small></b></div>" +
        '<div class="stat"><span>정답률</span><b>' + acc + "<small>%</small></b></div>" +
        '<div class="stat"><span>복습 대기</span><b>' + due + "<small>개</small></b></div>" +
      "</div>" +
      '<p class="card-note">이 시험 문제은행 ' + qCount + "문항 · 오답노트 " + wrongN + "문항" +
        (last ? " · 최근 모의고사 " + last.correct + "/" + last.total + (last.pass ? " 합격" : " 불합격") : "") + "</p>" +

      '<div class="section-head"><h2 class="section-title">바로 하기</h2></div>' +
      '<div class="quick-grid">' +
        quick("🎬", "음성 강의 듣기", "단원별 5장 · 자동 재생", "lecture") +
        quickLink("📺", "유튜브 핵심 강의", "확인된 무료 강의", K.ytTrackUrl(t.id)) +
        quick("📖", "핵심 요약 노트", "과목별 개념 정리", "notes") +
        quick("🔢", "숫자 암기표", "기간·한도 비교", "numbers") +
        quick("✏️", "단원별 문제", "즉시 해설", "practice") +
        quick("📝", "실전 모의고사", t.count + "문항 · " + t.minutes + "분", "exam") +
        quick("🖨️", "A4 시험지", "인쇄·PDF 저장", "print") +
        quick("✅", "빠른 채점", "틀린 번호만 탭", "grade") +
        quick("🅾️", "OX 쪽지시험", "단원별 8문항", "ox") +
        quick("🔁", "오답·복습", due ? due + "개 대기" : "오답노트", "review") +
      "</div>" +

      '<div class="section-head"><h2 class="section-title">합격 기준</h2></div>' +
      '<div class="card">' + t.sections.map(function (s) {
        return '<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0">' +
          "<b style=\"font-size:13px\">" + s.name + "</b>" +
          '<span style="font-size:11.5px;color:var(--muted);text-align:right">' + s.note + "</span></div>";
      }).join("") + '<p class="card-note">' + secText + " 이상 각각 득점해야 최종 합격입니다.</p></div>";
    setMain(html);

    main.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () {
        var to = b.getAttribute("data-go");
        if (to === "exam") go("#/exam");
        else if (to === "review") go("#/review");
        else if (to === "ox") go("#/ox");
        else go("#/" + to);
      });
    });
    main.querySelectorAll("[data-quick]").forEach(function (b) {
      b.addEventListener("click", function () { go("#/" + b.getAttribute("data-quick")); });
    });
  }
  function quick(ico, title, sub, to) {
    return '<button type="button" class="quick" data-quick="' + to + '">' +
      '<span class="quick-ico">' + ico + '</span><span><b>' + title + "</b><span>" + sub + "</span></span></button>";
  }
  function quickLink(ico, title, sub, href) {
    return '<a class="quick" href="' + href + '" target="_blank" rel="noopener">' +
      '<span class="quick-ico">' + ico + '</span><span><b>' + title + "</b><span>" + sub + "</span></span></a>";
  }

  /* ---------------- 노트 ---------------- */
  function viewNotes() {
    var t = K.track(state.track);
    var units = K.notes[t.id] || [];
    var read = units.filter(function (u) { return state.notes[u.id]; }).length;
    var html =
      '<div class="day-head"><p class="eyebrow">' + t.name + " 시험</p>" +
      '<h1 class="day-title">핵심 요약 노트</h1>' +
      '<p class="day-goal">' + units.length + "단원 · 읽은 단원 " + read + "/" + units.length +
      " · 단원을 열면 개념 정리와 OX 쪽지시험이 이어집니다.</p></div>" +
      '<div class="list">' + units.map(function (u, i) {
        return '<button type="button" class="list-row" data-unit="' + u.id + '">' +
          '<span class="list-ico">' + u.emoji + "</span>" +
          '<span class="list-main"><b>' + (i + 1) + ". " + u.title + "</b><span>" +
          K.area(u.area).short + " · " + u.points.length + "개 개념" + (state.notes[u.id] ? " · 읽음" : "") +
          "</span></span><span class=\"list-arrow\">›</span></button>";
      }).join("") + "</div>" +
      '<div class="quick-grid" style="margin-top:10px">' +
        quick("🔢", "숫자 암기표", "기간·한도 한눈에", "numbers") +
        quick("🅾️", "OX 쪽지시험", "단원별 8문항", "ox") +
      "</div>";
    setMain(html);
    main.querySelectorAll("[data-unit]").forEach(function (b) {
      b.addEventListener("click", function () { go("#/note/" + b.getAttribute("data-unit")); });
    });
  }

  function findUnit(id) {
    var all = [];
    for (var t in K.notes) all = all.concat(K.notes[t]);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function viewNote(id) {
    var u = findUnit(id);
    if (!u) { go("#/notes"); return; }
    state.notes[u.id] = true; save();
    var html =
      '<div class="day-head"><p class="eyebrow">' + K.area(u.area).name + "</p>" +
      '<h1 class="day-title">' + u.emoji + " " + u.title + "</h1>" +
      '<p class="day-goal">' + u.lead + "</p></div>" +
      '<div class="note-actions" style="margin:0 0 11px">' +
        '<button type="button" class="btn btn-blue" style="flex:1.4" data-act="lecture">🎬 음성 강의 듣기</button>' +
        '<a class="btn btn-line" data-yt href="' + K.ytUnitUrl(u.id) + '" target="_blank" rel="noopener">📺 유튜브</a>' +
      "</div>" +
      u.points.map(function (p) {
        return '<div class="concept"><h3>' + p.h + "</h3><p>" + p.b + "</p></div>";
      }).join("") +
      '<div class="tip-box">💡 ' + u.tip + "</div>" +
      '<div class="note-actions">' +
        '<button type="button" class="btn btn-line btn-wide" data-act="practice">이 단원 문제 풀기</button>' +
        '<button type="button" class="btn btn-line" data-act="ox">OX</button>' +
      "</div>" +
      '<a class="yt-btn" href="' + K.ytUnitUrl(u.id) + '" target="_blank" rel="noopener">📺 유튜브 핵심 강의 찾기</a>';
    setMain(html);
    main.querySelectorAll('[data-act="lecture"]').forEach(function (b) {
      b.addEventListener("click", function () { go("#/lecture/" + u.id); });
    });
    main.querySelector('[data-act="practice"]').addEventListener("click", function () {
      startPractice(u.area, 10);
    });
    main.querySelector('[data-act="ox"]').addEventListener("click", function () {
      go("#/ox/" + u.area);
    });
  }

  /* ---------------- 숫자 암기표 ---------------- */
  function viewNumbers() {
    var groups = [];
    K.numbers.forEach(function (n) {
      var g = groups.filter(function (x) { return x.g === n.g; })[0];
      if (!g) { g = { g: n.g, rows: [] }; groups.push(g); }
      g.rows.push(n);
    });
    var hidden = !!state.hiddenNums;
    var html =
      '<div class="day-head"><p class="eyebrow">숫자만 따로</p>' +
      '<h1 class="day-title">숫자 암기표</h1>' +
      '<p class="day-goal">기간·한도를 가리고 스스로 답해 보세요. 표를 누르면 답이 보입니다.</p></div>' +
      '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px">' +
        "<b style=\"font-size:13px\">답 가리기</b>" +
        '<div class="seg" style="width:132px"><button type="button" class="' + (hidden ? "" : "is-active") + '" data-hide="0">보기</button>' +
        '<button type="button" class="' + (hidden ? "is-active" : "") + '" data-hide="1">가리기</button></div>' +
      "</div>" +
      groups.map(function (g) {
        return '<div class="num-group"><h3>' + g.g + "</h3>" + g.rows.map(function (n) {
          var h = hidden;
          return '<div class="num-item' + (h ? " is-hidden" : "") + '">' +
            '<button type="button" class="num-row">' +
            '<span class="num-k">' + n.k + '</span><span class="num-v">' + n.v + "</span></button>" +
            '<p class="num-note">' + n.n + "</p></div>";
        }).join("") + "</div>";
      }).join("") +
      '<div class="note-actions"><button type="button" class="btn btn-blue btn-wide" data-act="ox">숫자 OX로 점검</button></div>';
    setMain(html);
    main.querySelectorAll("[data-hide]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.hiddenNums = b.getAttribute("data-hide") === "1"; save(); render();
      });
    });
    main.querySelectorAll(".num-row").forEach(function (row) {
      row.addEventListener("click", function () {
        var item = row.parentElement;
        item.classList.toggle("is-hidden");
      });
    });
    main.querySelector('[data-act="ox"]').addEventListener("click", function () { go("#/ox"); });
  }

  /* ---------------- 문제 풀기 ---------------- */
  function viewPractice() {
    var t = K.track(state.track);
    var areas = trackAreas(t);
    var html =
      '<div class="day-head"><p class="eyebrow">' + t.name + " 시험</p>" +
      '<h1 class="day-title">단원별 문제풀기</h1>' +
      '<p class="day-goal">10문항씩 풀거나 단원 전체를 풀 수 있어요. 답을 고르면 바로 해설이 나옵니다.</p></div>' +
      areas.map(function (a) {
        var n = bankByArea(a.id).length;
        if (!n) return "";
        return '<div class="area-card"><span class="area-ico">' + a.emoji + "</span>" +
          '<span class="area-main"><b>' + a.name + "</b><span>" + a.desc + "</span>" +
          '<span style="margin-top:6px;display:flex;gap:6px">' +
            '<button type="button" class="btn btn-blue btn-sm" data-p="' + a.id + '" data-n="10">10문항</button>' +
            '<button type="button" class="btn btn-line btn-sm" data-p="' + a.id + '" data-n="all">전체 ' + n + "</button>" +
          "</span></span></div>";
      }).join("") +
      '<div class="note-actions"><button type="button" class="btn btn-line btn-wide" data-act="wrong">오답만 다시 풀기</button></div>';
    setMain(html);
    main.querySelectorAll("[data-p]").forEach(function (b) {
      b.addEventListener("click", function () {
        var n = b.getAttribute("data-n");
        startPractice(b.getAttribute("data-p"), n === "all" ? "all" : +n);
      });
    });
    main.querySelector('[data-act="wrong"]').addEventListener("click", startWrong);
  }

  /* ---------------- 퀴즈 ---------------- */
  function viewQuiz() {
    if (!sess) { go("#/practice"); return; }
    var it = sess.items[sess.idx];
    var q = qmap[it.qid];
    var total = sess.items.length;
    var answered = sess.answers.filter(function (a) { return a !== null; }).length;
    var isExam = sess.mode === "exam";
    var isOx = q.t === "ox";
    var picked = sess.answers[sess.idx];
    var showFb = !isExam && sess.feedback;

    var head =
      '<div class="quiz-head">' +
        '<div class="quiz-count"><b>' + (sess.idx + 1) + "</b> / " + total + " · 응답 " + answered + "</div>" +
        (isExam ? '<div class="timer" id="timer">' + mmss(sess.endsAt - Date.now()) + "</div>" : '<span class="pill pill-blue">' + modeLabel(sess.mode) + "</span>") +
      "</div>" +
      '<div class="bar"><i style="width:' + Math.round(answered / total * 100) + '%"></i></div>' +
      '<button type="button" class="omr-toggle" id="omrToggle"><span>OMR 빠른 이동</span><span>' + answered + "/" + total + " 마킹 ▾</span></button>" +
      '<div class="omr" id="omr" hidden>' + omrHtml() + "</div>";

    var choices = isOx
      ? '<div class="ox-choices">' + [0, 1].map(function (i) {
          var label = i === 0 ? "O" : "X";
          var cls = "choice ox-choice";
          if (showFb) {
            if (i === q.k) cls += " is-right";
            else if (i === picked) cls += " is-wrong";
          } else if (picked === i) cls += " is-picked";
          return '<button type="button" class="' + cls + '" data-i="' + i + '"' + (showFb || isExam ? "" : "") + ">" + label + "</button>";
        }).join("") + "</div>"
      : '<div class="choices">' + q.o.map(function (c, i) {
          var cls = "choice";
          if (showFb) {
            if (i === q.k) cls += " is-right";
            else if (i === picked) cls += " is-wrong";
          } else if (picked === i) cls += " is-picked";
          return '<button type="button" class="' + cls + '" data-i="' + i + '">' +
            '<span class="cnum">' + "①②③④".charAt(i) + "</span><span>" + c + "</span></button>";
        }).join("") + "</div>";

    var fb = "";
    if (showFb) {
      var ok = picked === q.k;
      var ansText = isOx ? (q.k === 0 ? "O" : "X") : "①②③④".charAt(q.k) + " " + q.o[q.k];
      fb = '<div class="feedback ' + (ok ? "ok" : "no") + '">' +
        '<span class="fb-title">' + (ok ? "✅ 맞았어요" : "❌ 틀렸어요") + "</span>" +
        (ok ? "" : "정답은 <b>" + ansText + "</b>. ") + q.e + "</div>";
    }

    var nav =
      '<div class="quiz-actions">' +
        '<button type="button" class="btn btn-line" data-nav="prev"' + (sess.idx === 0 ? " disabled" : "") + ">이전</button>" +
        (isExam
          ? '<button type="button" class="btn btn-blue" data-nav="submit">채점하기</button>' +
            (sess.idx < total - 1 ? '<button type="button" class="btn btn-blue" data-nav="next">다음</button>' : "")
          : '<button type="button" class="btn btn-blue" data-nav="next"' + (showFb ? "" : " disabled") + ">" +
            (sess.idx === total - 1 ? "결과 보기" : "다음") + "</button>") +
      "</div>";

    var html =
      '<div class="day-head"><p class="eyebrow">' + modeLabel(sess.mode) + "</p>" +
      '<h1 class="day-title" style="font-size:19px">' + sess.title + "</h1></div>" +
      head +
      '<div class="qcard"><div class="qmeta">' +
        '<span class="qno">' + (isExam ? "문항 " + (sess.idx + 1) : "Q" + (sess.idx + 1)) + "</span>" +
        '<span class="pill pill-grey">' + K.area(it.area).short + "</span>" +
        '<span class="pill ' + (isOx ? "pill-gold" : "pill-blue") + '">' + (isOx ? "OX" : "4지선다") + "</span>" +
        (isExam ? '<span class="pill pill-grey">' + it.pt + "점</span>" : "") +
      "</div>" +
      '<p class="qtext">' + q.q + "</p>" + choices + fb + "</div>" + nav;

    setMain(html);

    var omrEl = document.getElementById("omr");
    document.getElementById("omrToggle").addEventListener("click", function () {
      omrEl.hidden = !omrEl.hidden;
    });
    main.querySelectorAll(".omr-num").forEach(function (b) {
      b.addEventListener("click", function () {
        sess.idx = +b.getAttribute("data-idx");
        sess.feedback = false;
        renderQuizBody();
      });
    });
    main.querySelectorAll(".choice").forEach(function (b) {
      b.addEventListener("click", function () { pick(+b.getAttribute("data-i")); });
    });
    main.querySelectorAll("[data-nav]").forEach(function (b) {
      b.addEventListener("click", function () {
        var nav = b.getAttribute("data-nav");
        if (nav === "prev") { sess.idx = Math.max(0, sess.idx - 1); sess.feedback = false; renderQuizBody(); }
        if (nav === "next") {
          if (sess.mode !== "exam" && !sess.feedback) return;
          if (sess.idx === sess.items.length - 1) { if (sess.mode === "exam") submitExam(); else finishPractice(); }
          else { sess.idx += 1; sess.feedback = false; renderQuizBody(); }
        }
        if (nav === "submit") confirmSubmit();
      });
    });
    if (isExam && !timerId) startTimer();
  }
  function renderQuizBody() { viewQuiz(); }

  function modeLabel(m) {
    return { exam: "실전 모의고사", practice: "단원 문제", wrong: "오답노트", review: "간격 복습" }[m] || "문제";
  }
  function omrHtml() {
    return '<div class="omr-grid">' + sess.items.map(function (it, i) {
      var cls = "omr-num";
      if (sess.answers[i] !== null) cls += " is-answered";
      if (i === sess.idx) cls += " is-current";
      if (sess.mode === "exam" && sess.submitted) {
        cls = "omr-num" + (sess.answers[i] === qmap[it.qid].k ? " is-right" : " is-wrong");
      }
      return '<button type="button" class="' + cls + '" data-idx="' + i + '">' + (i + 1) + "</button>";
    }).join("") + "</div>" +
    '<div class="omr-legend"><span><i style="background:var(--brand)"></i>현재</span>' +
    '<span><i style="background:var(--brand-line)"></i>마킹</span>' +
    '<span><i style="background:#dbe1ea"></i>미응답</span></div>';
  }
  function pick(i) {
    if (sess.submitted) return;
    if (sess.mode === "exam") {
      sess.answers[sess.idx] = i;
      if (sess.idx < sess.items.length - 1) {
        setTimeout(function () {
          if (!sess || sess.submitted) return;
          sess.idx += 1;
          renderQuizBody();
        }, 200);
        renderQuizBody();
      } else {
        renderQuizBody();
      }
      return;
    }
    if (sess.feedback) return;
    var q = qmap[sess.items[sess.idx].qid];
    sess.answers[sess.idx] = i;
    sess.feedback = true;
    noteAnswer(q, i === q.k);
    renderQuizBody();
  }
  function startTimer() {
    clearTimer();
    timerId = setInterval(function () {
      if (!sess || sess.submitted) { clearTimer(); return; }
      var el = document.getElementById("timer");
      var left = sess.endsAt - Date.now();
      if (left <= 0) {
        clearTimer();
        sess.answers = sess.answers.map(function (a) { return a === null ? -1 : a; });
        submitExam(true);
        return;
      }
      if (el) {
        el.textContent = mmss(left);
        el.classList.toggle("is-urgent", left < 5 * 60000);
      }
    }, 1000);
  }
  function mmss(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000);
    return pad(Math.floor(s / 60)) + ":" + pad(s % 60);
  }
  function confirmSubmit() {
    var unanswered = sess.answers.filter(function (a) { return a === null; }).length;
    openModal("채점할까요?", "응답한 문항 " + (sess.items.length - unanswered) + "개" +
      (unanswered ? ", 미응답 " + unanswered + "개(오답 처리)" : "") + "입니다.", [
      { label: "계속 풀기" },
      { label: "채점하기", kind: "btn-blue", fn: function () { submitExam(); } }
    ]);
  }
  function submitExam(auto) {
    if (!sess || sess.submitted) return;
    clearTimer();
    gradeExam();
    bumpStreak();
    if (auto) toast("시간이 끝나 자동 채점했어요");
    go("#/result");
  }
  function finishPractice() {
    clearTimer();
    if (sess.mode === "wrong" || sess.mode === "review") {
      toast("복습 결과를 저장했어요");
      go("#/review");
      return;
    }
    var right = sess.items.filter(function (it, i) { return sess.answers[i] === qmap[it.qid].k; }).length;
    var total = sess.items.length;
    lastResult = {
      trackId: sess.trackId, title: sess.title, at: Date.now(), total: total, correct: right,
      answered: total, usedSec: Math.round((Date.now() - sess.startedAt) / 1000),
      sections: [], pass: null, practice: true,
      items: sess.items.slice(), answers: sess.answers.slice()
    };
    sess.submitted = true;
    bumpStreak();
    go("#/result");
  }

  /* ---------------- 결과 ---------------- */
  function viewResult() {
    if (!lastResult) { go("#/home"); return; }
    var r = lastResult;
    if (r.practice) {
      var pct = Math.round(r.correct / r.total * 100);
      setMain(
        '<div class="result-hero ' + (pct >= 60 ? "is-pass" : "is-fail") + '">' +
          '<div class="rh-ico">' + (pct >= 60 ? "🎯" : "📚") + "</div>" +
          "<h2>" + r.correct + " / " + r.total + " 정답</h2>" +
          "<p>정답률 " + pct + "% · 틀린 문항은 오답노트에 담았어요</p></div>" +
        '<div class="section-head"><h2 class="section-title">문항별 해설</h2></div>' +
        reviewListHtml(r) +
        '<div class="quiz-actions"><button type="button" class="btn btn-blue btn-wide" data-go="wrong">오답만 다시 풀기</button></div>' +
        '<div class="quiz-actions"><button type="button" class="btn btn-line btn-wide" data-go="home">홈으로</button></div>'
      );
      bindResult();
      return;
    }
    var hero =
      '<div class="result-hero ' + (r.pass ? "is-pass" : "is-fail") + '">' +
        '<div class="rh-ico">' + (r.pass ? "🏆" : "💪") + "</div>" +
        "<h2>" + (r.pass ? "합격권입니다" : "조금 더 필요해요") + "</h2>" +
        "<p>" + r.correct + " / " + r.total + " 정답 · " + r.answered + "문항 응답 · " +
        Math.floor(r.usedSec / 60) + "분 " + (r.usedSec % 60) + "초 사용</p></div>";
    setMain(
      hero +
      '<div class="section-head"><h2 class="section-title">영역별 점수</h2><p class="section-sub">각 영역 100점 만점</p></div>' +
      r.sections.map(function (s) {
        var shown = Math.max(0, s.score);
        return '<div class="sec-score">' +
          '<div class="sec-ring ' + (s.ok ? "pass" : "fail") + '">' + fmtScore(shown) + "</div>" +
          '<div class="sec-info"><b>' + s.name + " · " + (s.ok ? "합격" : "불합격") + "</b>" +
          "<span>" + s.note + " · 합격선 " + s.pass + "점</span></div></div>";
      }).join("") +
      '<p class="card-note">두 영역을 모두 넘겨야 최종 합격입니다. 틀린 문항은 오답노트와 1·3·7·14·30일 복습 큐에 담았습니다.</p>' +
      '<div class="quiz-actions"><button type="button" class="btn btn-blue btn-wide" data-go="wrong">오답만 다시 풀기</button></div>' +
      '<div class="section-head"><h2 class="section-title">문항별 해설</h2></div>' +
      reviewListHtml(r) +
      '<div class="quiz-actions"><button type="button" class="btn btn-line btn-wide" data-go="home">홈으로</button></div>'
    );
    bindResult();
  }
  function reviewListHtml(r) {
    return '<div class="review-list">' + r.items.map(function (it, i) {
      var q = qmap[it.qid];
      var a = r.answers[i];
      var ok = a === q.k;
      var ansText = q.t === "ox" ? (q.k === 0 ? "O" : "X") : "①②③④".charAt(q.k) + " " + q.o[q.k];
      var myText = a === null || a === -1 ? "미응답" : (q.t === "ox" ? (a === 0 ? "O" : "X") : "①②③④".charAt(a) + " " + q.o[a]);
      return '<details class="review-item"><summary style="cursor:pointer;font-size:12.8px;font-weight:800;line-height:1.5;word-break:keep-all">' +
        '<span class="pill ' + (ok ? "pill-green" : "pill-red") + '" style="margin-right:5px">' + (it.no || i + 1) + "</span>" +
        (ok ? "⭕ " : "❌ ") + q.q + "</summary>" +
        '<p class="ri-ans ' + (ok ? "right" : "wrong") + '">내 답: ' + myText + " · 정답: " + ansText + "</p>" +
        '<p class="ri-exp">' + q.e + "</p></details>";
    }).join("") + "</div>";
  }
  function bindResult() {
    main.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () {
        var to = b.getAttribute("data-go");
        if (to === "wrong") startWrong();
        else go("#/" + to);
      });
    });
  }

  /* ---------------- 오답노트 ---------------- */
  function viewWrong() {
    var ids = Object.keys(state.wrong);
    if (!ids.length) {
      setMain('<div class="day-head"><p class="eyebrow">복습</p><h1 class="day-title">오답노트</h1></div>' +
        '<div class="empty"><div class="e-ico">✨</div><h3>오답이 없어요</h3>' +
        "<p>문제를 풀면 틀린 문항이 자동으로 여기에 쌓이고, 1·3·7·14·30일 간격으로 다시 나옵니다.</p>" +
        '<button type="button" class="btn btn-blue" data-go="practice">문제 풀러 가기</button></div>');
      main.querySelector('[data-go="practice"]').addEventListener("click", function () { go("#/practice"); });
      return;
    }
    ids.sort(function (a, b) { return (state.wrong[b].w || 0) - (state.wrong[a].w || 0); });
    var due = dueList().length;
    setMain(
      '<div class="day-head"><p class="eyebrow">복습</p><h1 class="day-title">오답노트 ' + ids.length + "문항</h1>" +
      '<p class="day-goal">' + (due ? "오늘 복습할 " + due + "문항이 기다리고 있어요." : "오늘 복습할 문항은 없고, 다음 날짜에 다시 나옵니다.") + "</p></div>" +
      '<div class="seg" style="margin-bottom:10px">' +
        '<button type="button" class="' + (segTab === "wrong" ? "is-active" : "") + '" data-tab2="wrong">오답노트</button>' +
        '<button type="button" class="' + (segTab === "review" ? "is-active" : "") + '" data-tab2="review">간격 복습 ' + due + "</button></div>" +
      '<div class="quiz-actions" style="margin:0 0 10px">' +
        '<button type="button" class="btn btn-blue" data-act="all">오답 전체 다시 풀기</button>' +
        '<button type="button" class="btn btn-line" data-act="due"' + (due ? "" : " disabled") + ">오늘 복습 시작</button></div>" +
      ids.map(function (id) {
        var q = qmap[id], w = state.wrong[id];
        var stage = Math.min(w.stage || 0, 5);
        return '<div class="review-card"><div class="list-ico">' + K.area(q.a).emoji + "</div>" +
          '<div class="area-main"><b style="font-size:12.5px;line-height:1.5">' + q.q + "</b>" +
          "<span>틀린 " + w.w + "회 · 맞힌 " + (w.r || 0) + "회 · 다음 복습 " + w.due + "</span>" +
          '<span class="stage-dots" style="margin-top:4px">' + [0,1,2,3,4].map(function (i) {
            return '<i class="' + (i < stage ? "on" : "") + '"></i>';
          }).join("") + "</span></div></div>";
      }).join("")
    );
    main.querySelector('[data-act="all"]').addEventListener("click", startWrong);
    main.querySelector('[data-act="due"]').addEventListener("click", startReview);
    main.querySelectorAll("[data-tab2]").forEach(function (b) {
      b.addEventListener("click", function () {
        segTab = b.getAttribute("data-tab2");
        go("#/review");
      });
    });
  }
  var segTab = "wrong";

  /* ---------------- 간격 복습 ---------------- */
  function viewReview() {
    var due = dueList();
    var all = Object.keys(state.wrong);
    var today = todayISO();
    var upcoming = all.filter(function (id) { return state.wrong[id].due > today && !isNewToday(state.wrong[id]); })
      .sort(function (a, b) { return state.wrong[a].due < state.wrong[b].due ? -1 : 1; });
    setMain(
      '<div class="day-head"><p class="eyebrow">복습</p><h1 class="day-title">간격 반복 복습</h1>' +
      '<p class="day-goal">틀린 날로부터 1 · 3 · 7 · 14 · 30일 뒤에 다시 풀어 오래 기억합니다.</p></div>' +
      '<div class="seg" style="margin-bottom:10px">' +
        '<button type="button" class="' + (segTab === "wrong" ? "is-active" : "") + '" data-tab2="wrong">오답노트</button>' +
        '<button type="button" class="' + (segTab === "review" ? "is-active" : "") + '" data-tab2="review">간격 복습 ' + due.length + "</button></div>" +
      '<div class="exam-card" style="background:linear-gradient(145deg,#0f766e,#0d9488)">' +
        '<p class="exam-org">오늘 ' + today + "</p>" +
        '<p class="exam-name">복습 대기 ' + due.length + "문항</p>" +
        '<p class="exam-rule">1일 → 3일 → 7일 → 14일 → 30일. 다섯 번 맞히면 오답노트에서 졸업합니다.</p>' +
        '<div class="exam-actions"><button type="button" class="btn btn-primary" data-act="start"' +
          (due.length ? "" : " disabled") + ">오늘 복습 시작</button></div></div>" +
      '<div class="section-head"><h2 class="section-title">다음 복습 예정</h2><p class="section-sub">' + upcoming.length + "문항</p></div>" +
      (upcoming.length ? upcoming.slice(0, 30).map(function (id) {
        var q = qmap[id], w = state.wrong[id];
        return '<div class="review-card"><div class="list-ico">' + K.area(q.a).emoji + "</div>" +
          '<div class="area-main"><b style="font-size:12.5px;line-height:1.5">' + q.q + "</b>" +
          "<span>" + w.due + " · " + Math.max(0, daysBetween(today, w.due)) + "일 남음 · " +
          ["1일", "3일", "7일", "14일", "30일"][Math.min(w.stage || 0, 4)] + " 단계</span></div></div>";
      }).join("") : '<div class="empty"><div class="e-ico">🗓️</div><h3>예정된 복습이 없어요</h3><p>문제를 틀리면 자동으로 복습 일정이 잡힙니다.</p></div>')
    );
    main.querySelector('[data-act="start"]').addEventListener("click", startReview);
    main.querySelectorAll("[data-tab2]").forEach(function (b) {
      b.addEventListener("click", function () {
        segTab = b.getAttribute("data-tab2");
        go(segTab === "wrong" ? "#/wrong" : "#/review");
      });
    });
  }

  /* ---------------- 모의고사 소개 ---------------- */
  function viewExam() {
    var t = K.track(state.track);
    var rows = t.mock.map(function (p) {
      return '<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--line)">' +
        '<span style="font-size:12px;font-weight:800">' + p.label + " · " + K.area(p.area).short + "</span>" +
        '<span style="font-size:11.5px;color:var(--muted)">' + p.n + "문항" +
        (p.ptFirst ? " · 첫 문항 " + p.ptFirst + "점, 나머지 " + p.pt + "점" : " · 문항당 " + p.pt + "점") + "</span></div>";
    }).join("");
    setMain(
      '<div class="day-head"><p class="eyebrow">' + t.org + "</p>" +
      '<h1 class="day-title">실전 모의고사</h1>' +
      '<p class="day-goal">' + t.count + "문항 · " + t.minutes + "분 · 영역별 " + t.pass + "점 이상 합격</p></div>" +
      '<div class="notice"><b>안내</b><span>' + K.NOTICE + "</span></div>" +
      '<div class="card"><b style="font-size:13.5px">' + t.title + "</b>" +
      '<p class="card-note" style="margin-top:4px">' + t.timeNote + "</p>" +
      rows + "</div>" +
      '<div class="section-head"><h2 class="section-title">합격 판정</h2></div>' +
      '<div class="card">' + t.sections.map(function (s) {
        return "<div style=\"padding:6px 0\"><b style=\"font-size:13px\">" + s.name + "</b>" +
          '<p class="card-note" style="margin:2px 0 0">' + s.note + " · " + s.pass + "점 이상</p></div>";
      }).join("") + "</div>" +
      '<div class="exam-actions" style="margin-top:12px">' +
        '<button type="button" class="btn btn-blue" data-act="start" style="flex:1">모의고사 시작</button>' +
        '<button type="button" class="btn btn-line" data-act="print">A4로 뽑기</button></div>'
    );
    main.querySelector('[data-act="start"]').addEventListener("click", startExam);
    main.querySelector('[data-act="print"]').addEventListener("click", function () { go("#/print"); });
  }

  /* ---------------- A4 시험지 ---------------- */
  var printOpts = { scope: "mock", area: "life", count: "20" };
  function viewPrint() {
    var t = K.track(state.track);
    var areas = trackAreas(t).filter(function (a) { return bankByArea(a.id).length; });
    if (!areas.some(function (a) { return a.id === printOpts.area; })) printOpts.area = areas[0].id;
    setMain(
      '<div class="day-head"><p class="eyebrow">' + t.name + "</p>" +
      '<h1 class="day-title">A4 시험지 뽑기</h1>' +
      '<p class="day-goal">문제지와 다음 장 정답·해설지를 인쇄하거나 PDF로 저장합니다.</p></div>' +
      '<div class="card">' +
        '<div class="form-row"><label>범위</label><div class="seg">' +
          '<button type="button" class="' + (printOpts.scope === "mock" ? "is-active" : "") + '" data-scope="mock">모의고사 전체</button>' +
          '<button type="button" class="' + (printOpts.scope === "area" ? "is-active" : "") + '" data-scope="area">과목별</button></div></div>' +
        '<div class="form-row"' + (printOpts.scope === "area" ? "" : ' style="display:none"') + '><label>과목</label>' +
          '<select class="select" id="areaSel">' + areas.map(function (a) {
            return '<option value="' + a.id + '"' + (a.id === printOpts.area ? " selected" : "") + ">" + a.name + " (" + bankByArea(a.id).length + "문항)</option>";
          }).join("") + "</select></div>" +
        '<div class="form-row"' + (printOpts.scope === "area" ? "" : ' style="display:none"') + '><label>문항 수</label><div class="seg">' +
          ["20", "40", "all"].map(function (n) {
            return '<button type="button" class="' + (printOpts.count === n ? "is-active" : "") + '" data-count="' + n + '">' +
              (n === "all" ? "전체" : n + "문항") + "</button>";
          }).join("") + "</div></div>" +
        '<button type="button" class="btn btn-blue btn-wide" id="makePaper">시험지 만들기</button>' +
        '<p class="card-note">' + (state.lastPaper ? "최근 만든 시험지: " + state.lastPaper.title + " (" + state.lastPaper.count + "문항)" : "만든 시험지는 빠른 채점에 그대로 쓰입니다.") + "</p>" +
      "</div>" +
      '<div id="paperPreview"></div>'
    );
    main.querySelectorAll("[data-scope]").forEach(function (b) {
      b.addEventListener("click", function () { printOpts.scope = b.getAttribute("data-scope"); render(); });
    });
    main.querySelectorAll("[data-count]").forEach(function (b) {
      b.addEventListener("click", function () { printOpts.count = b.getAttribute("data-count"); render(); });
    });
    var sel = document.getElementById("areaSel");
    if (sel) sel.addEventListener("change", function () { printOpts.area = sel.value; });
    document.getElementById("makePaper").addEventListener("click", function () {
      var cnt = printOpts.count === "all" ? 9999 : +printOpts.count;
      var paper = buildPaper(printOpts.scope, printOpts.area, cnt);
      state.lastPaper = paper;
      save();
      lastPaperHtml = paperHtml(paper);
      printArea.innerHTML = lastPaperHtml;
      renderPreview(paper);
      toast(paper.count + "문항 시험지를 만들었어요");
    });
    if (state.lastPaper) {
      var p = state.lastPaper;
      printArea.innerHTML = paperHtml(p);
      renderPreview(p);
    }
  }
  function renderPreview(paper) {
    var box = document.getElementById("paperPreview");
    if (!box) return;
    box.innerHTML =
      '<div class="section-head"><h2 class="section-title">미리보기</h2><p class="section-sub">' + paper.count + "문항 + 정답·해설</p></div>" +
      '<div class="card"><b style="font-size:13px">' + paper.title + "</b>" +
      '<p class="card-note">문제지와 정답·해설지로 인쇄됩니다. 틀린 번호는 빠른 채점에 그대로 쓸 수 있습니다.</p>' +
      '<div class="note-actions"><button type="button" class="btn btn-blue btn-wide" id="doPrint">인쇄 · PDF 저장</button></div>' +
      '<div class="note-actions"><button type="button" class="btn btn-line btn-wide" id="gradePaper">이 시험지로 빠른 채점</button></div></div>';
    document.getElementById("doPrint").addEventListener("click", function () { window.print(); });
    document.getElementById("gradePaper").addEventListener("click", function () { go("#/grade"); });
  }
  function paperHtml(paper) {
    var t = K.track(paper.trackId);
    var qs = paper.items.map(function (it) {
      var q = qmap[it.qid];
      var opts = q.t === "ox" ? ["O", "X"] : q.o;
      return '<div class="p-q"><h3>' + it.no + ". " + q.q + "</h3><div class=\"p-opts\">" +
        opts.map(function (c, i) {
          return '<span class="p-opt">' + (q.t === "ox" ? (i === 0 ? "O" : "X") : "①②③④".charAt(i)) + " " + c + "</span>";
        }).join("") + "</div></div>";
    }).join("");
    var key = paper.items.map(function (it) {
      var q = qmap[it.qid];
      var a = q.t === "ox" ? (q.k === 0 ? "O" : "X") : "①②③④".charAt(q.k);
      return "<span>" + it.no + " " + a + "</span>";
    }).join("");
    var ans = paper.items.map(function (it) {
      var q = qmap[it.qid];
      var a = q.t === "ox" ? (q.k === 0 ? "O" : "X") : "①②③④".charAt(q.k);
      return '<div class="p-ans"><b>' + it.no + ". " + a + "</b><p>" + q.e + "</p></div>";
    }).join("");
    var scoreMax = paper.scope === "mock" ? 200 : 100;
    return '<div class="p-head"><h1>' + t.name + " 자격시험 · " + paper.title + "</h1>" +
      "<p>" + t.org + " · " + t.rule + " · 학습용 예상문제(실제 기출 아님)</p></div>" +
      '<div class="p-line"><span>이름: ______________</span><span>점수: ______ / ' + scoreMax + "</span><span>" +
      new Date(paper.at).toLocaleDateString("ko-KR") + "</span></div>" + qs +
      '<div class="p-footer">킹보험 — 협회 공식 교재·법령 기반 학습용 예상문제. 실제 기출문제가 아닙니다.</div>' +
      '<div class="p-answer-head"><h1>정답 및 해설 — ' + paper.title + "</h1></div>" +
      '<div class="p-key">' + key + "</div><div class=\"p-ans-wrap\">" + ans + "</div>" +
      '<div class="p-footer">틀린 번호는 앱의 빠른 채점에서 눌러 복습 큐로 보내세요.</div>';
  }

  /* ---------------- 빠른 채점 ---------------- */
  var gradeSel = {};
  function viewGrade() {
    var paper = state.lastPaper;
    if (!paper) {
      setMain('<div class="day-head"><p class="eyebrow">채점</p><h1 class="day-title">빠른 채점</h1></div>' +
        '<div class="empty"><div class="e-ico">🖨️</div><h3>먼저 시험지를 만들어 주세요</h3>' +
        "<p>A4 시험지로 뽑은 문제의 번호를 눌러 채점합니다.</p>" +
        '<button type="button" class="btn btn-blue" data-go="print">A4 시험지 만들기</button></div>');
      main.querySelector('[data-go="print"]').addEventListener("click", function () { go("#/print"); });
      return;
    }
    var t = K.track(paper.trackId);
    var wrongSet = gradeSel[paper.id] || {};
    var secTotals = {};
    paper.items.forEach(function (it) {
      it.secs.forEach(function (s) {
        if (!secTotals[s]) secTotals[s] = { max: 0, got: 0, name: "" };
        secTotals[s].max += it.pt;
      });
    });
    t.sections.forEach(function (s) {
      if (secTotals[s.id]) secTotals[s.id].name = s.name;
    });
    if (secTotals.area) secTotals.area.name = paper.areaId ? K.area(paper.areaId).short + " 전체" : "전체";
    var wrongNo = Object.keys(wrongSet).filter(function (k) { return wrongSet[k]; });
    paper.items.forEach(function (it) {
      if (!wrongSet[it.no]) return;
      it.secs.forEach(function (s) { if (secTotals[s]) secTotals[s].got += it.pt; });
    });
    var keys = Object.keys(secTotals);
    var totalMax = 0, totalGot = 0;
    var secHtml = keys.map(function (k) {
      var v = secTotals[k];
      var score = fmtScore(v.max - v.got);
      totalMax += v.max; totalGot += v.max - v.got;
      var pass = t.sections.filter(function (s) { return s.id === k; })[0];
      var ok = score >= (pass ? pass.pass : 60);
      return '<div class="grade-box"><span>' + (v.name || k) + "</span><b style=\"color:" + (ok ? "var(--green)" : "var(--red)") + '">' +
        score + "점</b><span>" + (ok ? "합격" : "불합격") + " · 기준 " + (pass ? pass.pass : 60) + "점</span></div>";
    }).join("");
    setMain(
      '<div class="day-head"><p class="eyebrow">채점</p><h1 class="day-title">빠른 채점</h1>' +
      '<p class="day-goal">' + paper.title + " · " + paper.count + "문항. 틀린 번호만 누르세요.</p></div>" +
      '<div class="card"><b style="font-size:13px">틀린 번호 ' + wrongNo.length + "개</b>" +
      '<div class="keypad">' + paper.items.map(function (it) {
        return '<button type="button" class="key' + (wrongSet[it.no] ? " is-wrong" : "") + '" data-no="' + it.no + '">' + it.no + "</button>";
      }).join("") + "</div>" +
      '<div class="note-actions"><button type="button" class="btn btn-line btn-sm" id="clearGrade">전체 해제</button>' +
      '<button type="button" class="btn btn-blue btn-sm" id="sendWrong"' + (wrongNo.length ? "" : " disabled") + ">복습 큐로 보내기</button></div></div>" +
      '<div class="section-head"><h2 class="section-title">예상 점수</h2><p class="section-sub">합계 ' + fmtScore(totalGot) + "/" + fmtScore(totalMax) + "</p></div>" +
      '<div class="grade-summary">' + secHtml + "</div>" +
      '<div class="quiz-actions"><button type="button" class="btn btn-line btn-wide" data-go="print">새 시험지 만들기</button></div>'
    );
    main.querySelectorAll("[data-no]").forEach(function (b) {
      b.addEventListener("click", function () {
        var no = +b.getAttribute("data-no");
        gradeSel[paper.id] = gradeSel[paper.id] || {};
        gradeSel[paper.id][no] = !gradeSel[paper.id][no];
        go("#/grade");
      });
    });
    document.getElementById("clearGrade").addEventListener("click", function () {
      gradeSel[paper.id] = {}; go("#/grade");
    });
    document.getElementById("sendWrong").addEventListener("click", function () {
      var n = 0;
      paper.items.forEach(function (it) {
        if (gradeSel[paper.id] && gradeSel[paper.id][it.no]) { addWrong(it.qid); n += 1; }
      });
      toast(n + "문항을 복습 큐에 담았어요");
      go("#/review");
    });
    main.querySelector('[data-go="print"]').addEventListener("click", function () { go("#/print"); });
  }
  /* ---------------- OX 쪽지시험 ---------------- */
  var oxSess = null;
  function viewOx(areaId) {
    var t = K.track(state.track);
    if (!areaId) {
      var areas = trackAreas(t).filter(function (a) { return K.areaOx(a.id).length; });
      setMain('<div class="day-head"><p class="eyebrow">' + t.name + "</p><h1 class=\"day-title\">OX 쪽지시험</h1>" +
        '<p class="day-goal">단원별 8문항으로 개념을 빠르게 점검합니다.</p></div>' +
        '<div class="list">' + areas.map(function (a) {
          var best = state.oxBest[a.id];
          return '<button type="button" class="list-row" data-ox="' + a.id + '">' +
            '<span class="list-ico">' + a.emoji + "</span><span class=\"list-main\"><b>" + a.name + "</b><span>8문항" +
            (best !== undefined ? " · 최고 " + best + "/8" : "") + "</span></span><span class=\"list-arrow\">›</span></button>";
        }).join("") + "</div>");
      main.querySelectorAll("[data-ox]").forEach(function (b) {
        b.addEventListener("click", function () { go("#/ox/" + b.getAttribute("data-ox")); });
      });
      return;
    }
    var list = K.areaOx(areaId);
    if (!list.length) { go("#/ox"); return; }
    if (!oxSess || oxSess.area !== areaId) {
      oxSess = { area: areaId, idx: 0, picked: null, score: 0, done: false, items: list };
    }
    if (oxSess.done) {
      var pct = Math.round(oxSess.score / oxSess.items.length * 100);
      setMain('<div class="result-hero ' + (pct >= 60 ? "is-pass" : "is-fail") + '">' +
        '<div class="rh-ico">' + (pct >= 60 ? "🎉" : "📚") + "</div><h2>" + oxSess.score + " / " + oxSess.items.length + " 정답</h2>" +
        "<p>" + K.area(areaId).short + " OX 쪽지시험 · 정답률 " + pct + "%</p></div>" +
        '<div class="quiz-actions"><button type="button" class="btn btn-blue btn-wide" id="oxAgain">다시 풀기</button></div>' +
        '<div class="quiz-actions"><button type="button" class="btn btn-line btn-wide" data-go="notes">노트로</button></div>');
      document.getElementById("oxAgain").addEventListener("click", function () {
        oxSess = { area: areaId, idx: 0, picked: null, score: 0, done: false, items: list }; render();
      });
      main.querySelector('[data-go="notes"]').addEventListener("click", function () { go("#/notes"); });
      return;
    }
    var it = oxSess.items[oxSess.idx];
    var picked = oxSess.picked;
    var answered = picked !== null;
    var ok = answered && picked === it.k;
    setMain(
      '<div class="day-head"><p class="eyebrow">' + K.area(areaId).short + " OX</p>" +
      '<h1 class="day-title">OX 쪽지시험</h1>' +
      '<p class="day-goal">' + (oxSess.idx + 1) + " / " + oxSess.items.length + " · 맞힌 문항 " + oxSess.score + "</p></div>" +
      '<div class="qcard"><div class="qmeta"><span class="qno">Q' + (oxSess.idx + 1) + '</span><span class="pill pill-gold">OX</span></div>' +
      '<p class="qtext">' + it.q + "</p>" +
      '<div class="ox-choices">' + [0, 1].map(function (v) {
        var cls = "choice ox-choice";
        if (answered) {
          if (v === it.k) cls += " is-right";
          else if (v === picked) cls += " is-wrong";
        }
        return '<button type="button" class="' + cls + '" data-v="' + v + '">' + (v === 0 ? "O" : "X") + "</button>";
      }).join("") + "</div>" +
      (answered ? '<div class="feedback ' + (ok ? "ok" : "no") + '"><span class="fb-title">' + (ok ? "✅ 맞았어요" : "❌ 틀렸어요") + "</span>" + it.e + "</div>" : "") +
      "</div>" +
      '<div class="quiz-actions"><button type="button" class="btn btn-blue btn-wide" id="oxNext"' + (answered ? "" : " disabled") + ">" +
      (oxSess.idx === oxSess.items.length - 1 ? "결과 보기" : "다음") + "</button></div>"
    );
    main.querySelectorAll("[data-v]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (oxSess.picked !== null) return;
        oxSess.picked = +b.getAttribute("data-v");
        if (oxSess.picked === it.k) oxSess.score += 1;
        render();
      });
    });
    document.getElementById("oxNext").addEventListener("click", function () {
      if (oxSess.idx === oxSess.items.length - 1) {
        oxSess.done = true;
        var best = state.oxBest[areaId];
        if (best === undefined || oxSess.score > best) { state.oxBest[areaId] = oxSess.score; save(); }
      } else {
        oxSess.idx += 1; oxSess.picked = null;
      }
      render();
    });
  }

  /* ---------------- 음성 슬라이드 미니 강의 ---------------- */
  var lec = null, lecTimer = null, lecWatch = null, wakeLock = null;

  function lectureMinutes(unit) {
    var chars = 0;
    unit.slides.forEach(function (s) { chars += String(s.s).replace(/\s/g, "").length; });
    return Math.max(1, Math.round(chars / 4.8 / 60));
  }
  function lecInit(unit) {
    if (lec && lec.unitId === unit.id) return;
    var saved = state.lecture || {};
    var idx = saved.unit === unit.id && typeof saved.idx === "number" ? saved.idx : 0;
    lec = {
      unitId: unit.id,
      idx: Math.max(0, Math.min(idx, unit.slides.length - 1)),
      playing: false, started: false,
      rate: saved.rate || 1,
      caps: saved.caps !== false,
      mode: "speech"
    };
  }
  function lecSave() {
    if (!lec) return;
    state.lecture = { unit: lec.unitId, idx: lec.idx, rate: lec.rate, caps: lec.caps };
    save();
  }
  function lecSynth() { try { return window.speechSynthesis || null; } catch (e) { return null; } }
  function lecCanSpeak() { return !!(lecSynth() && typeof window.SpeechSynthesisUtterance === "function"); }
  function lecVoice(synth) {
    var list = [];
    try { list = synth.getVoices() || []; } catch (e) { list = []; }
    var i;
    for (i = 0; i < list.length; i++) if (/^ko([-_]KR)?$/i.test(list[i].lang || "")) return list[i];
    for (i = 0; i < list.length; i++) if (/^ko/i.test(list[i].lang || "")) return list[i];
    return null;
  }
  function lecClearTimers() { clearTimeout(lecTimer); clearTimeout(lecWatch); lecTimer = null; lecWatch = null; }
  function lecEstimate(text) {
    var chars = String(text).replace(/\s/g, "").length;
    return Math.round(chars * 210 / (lec && lec.rate ? lec.rate : 1));
  }
  function lecStopSpeech() { var s = lecSynth(); if (s) { try { s.cancel(); } catch (e) {} } }
  function lecWake(on) {
    try {
      if (on) {
        if (navigator.wakeLock && navigator.wakeLock.request && !wakeLock) {
          navigator.wakeLock.request("screen").then(function (l) { wakeLock = l; }).catch(function () {});
        }
      } else if (wakeLock) {
        try { wakeLock.release(); } catch (e) {}
        wakeLock = null;
      }
    } catch (e) {}
  }
  function stopLecture() {
    if (!lec) return;
    lec.playing = false;
    lecClearTimers();
    lecStopSpeech();
    lec.started = false;
    lecWake(false);
  }
  function lecSpeak() {
    if (!lec) return;
    lecClearTimers();
    lecStopSpeech();
    var unit = K.lecture(lec.unitId);
    if (!unit) return;
    var slide = unit.slides[lec.idx];
    /* 아이폰 사파리는 cancel 직후의 speak를 흘려보내는 경우가 있어, 읽는 중일 때만 끊습니다. */
    if (lec.started) lecStopSpeech();
    lec.started = false;
    lec.mode = "speech";
    if (!lecCanSpeak()) { lecFallback(slide.s); return; }
    try {
      var u = new window.SpeechSynthesisUtterance(slide.s);
      u.lang = "ko-KR";
      u.rate = lec.rate;
      u.pitch = 1;
      var v = lecVoice(lecSynth());
      if (v) u.voice = v;
      u.onstart = function () {
        lec.started = true;
        if (lecWatch) { clearTimeout(lecWatch); lecWatch = null; }
        /* 엔진이 소리를 내다가 onend를 주지 않는 경우(아이폰 사파리)를 대비한 안전 타이머입니다. */
        clearTimeout(lecTimer);
        lecTimer = setTimeout(function () {
          if (!lec || !lec.playing || !lec.started) return;
          lecStopSpeech();
          lecNext(false);
        }, lecEstimate(slide.s) * 1.9 + 4000);
        lecPaint();
      };
      u.onend = function () {
        if (!lec || !lec.playing) return;
        lec.started = false;
        lecNext(true);
      };
      u.onerror = function () {
        if (!lec || !lec.playing) return;
        lec.started = false;
        lecFallback(slide.s);
      };
      lecSynth().speak(u);
      /* 음성 엔진이 소리 없이 멈추는 환경(일부 브라우저·무음 모드)에서는 타이머로 넘깁니다. */
      lecWatch = setTimeout(function () {
        if (!lec || !lec.playing || lec.started) return;
        lecStopSpeech();
        lecFallback(slide.s);
      }, 1500);
    } catch (e) {
      lecFallback(slide.s);
    }
    lecPaint();
  }
  function lecFallback(text) {
    if (!lec) return;
    lec.mode = "timer";
    /* 화면에 보이는 시간은 대본 길이로 어림합니다. KING_INS_LECTURE_MS는 점검·조정용입니다. */
    var ms = window.KING_INS_LECTURE_MS || Math.max(2600, Math.min(45000, lecEstimate(text)));
    clearTimeout(lecTimer);
    lecTimer = setTimeout(function () {
      if (!lec || !lec.playing) return;
      lecNext(false);
    }, ms);
    lecPaint();
  }
  function lecNext(auto) {
    if (!lec) return;
    var unit = K.lecture(lec.unitId);
    if (!unit) return;
    if (lec.idx >= unit.slides.length - 1) {
      lec.playing = false;
      lec.started = false;
      lecClearTimers();
      lecStopSpeech();
      lecWake(false);
      lecSave();
      lecPaint();
      if (auto) toast("마지막 장이에요. 다음 단원을 골라 보세요");
      return;
    }
    lec.idx += 1;
    lecSave();
    if (lec.playing) lecSpeak(); else lecPaint();
  }
  function lecPlay() {
    if (!lec) return;
    lec.playing = true;
    lecWake(true);
    lecSpeak();
  }
  function lecPause() {
    if (!lec) return;
    lec.playing = false;
    lecClearTimers();
    lecStopSpeech();
    lec.started = false;
    lecWake(false);
    lecSave();
    lecPaint();
  }
  function lecGo(i) {
    if (!lec) return;
    var unit = K.lecture(lec.unitId);
    if (!unit || i < 0 || i >= unit.slides.length) return;
    lec.idx = i;
    lecSave();
    if (lec.playing) lecSpeak(); else lecPaint();
  }
  function lecRate(r) {
    if (!lec) return;
    lec.rate = r;
    lecSave();
    if (lec.playing) lecSpeak(); else lecPaint();
  }
  function lecCaps() {
    if (!lec) return;
    lec.caps = !lec.caps;
    lecSave();
    lecPaint();
  }
  function lecPaint() {
    if (!lec) return;
    var seg = location.hash.replace(/^#\/?/, "").split("/")[0];
    if (seg !== "lecture") return;
    var y = window.scrollY;
    viewLecture(lec.unitId);
    window.scrollTo(0, y);
  }

  function ytTrackCard(t) {
    var vids = K.youtube.tracks[t.id] || [];
    return '<div class="yt-card" style="margin-top:8px">' +
      "<h3>📺 " + t.name + " 유튜브 핵심 강의</h3>" +
      '<p>주소를 확인한 무료 공개 영상입니다. 단원별 영상은 단원 옆 📺 버튼으로 찾습니다.</p>' +
      '<div class="yt-list">' + vids.map(function (v) {
        return '<a class="yt-link" href="' + K.ytVideoUrl(v.id) + '" target="_blank" rel="noopener">' +
          '<span class="yt-thumb">▶</span><span class="yt-main"><b>' + esc(v.title) + "</b>" +
          '<span>' + esc(v.ch) + " · " + esc(v.len) + '</span></span></a>';
      }).join("") + "</div>" +
      '<a class="yt-btn" href="' + K.ytTrackUrl(t.id) + '" target="_blank" rel="noopener">🔎 ' + t.name + ' 무료 강의 더 찾기</a>' +
      "</div>";
  }

  function viewLectureList() {
    var groups = K.tracks.map(function (t) {
      return {
        t: t,
        units: (K.notes[t.id] || []).map(function (u) { return K.lecture(u.id); })
          .filter(function (u) { return !!u; })
      };
    });
    var total = groups.reduce(function (n, g) { return n + g.units.length; }, 0);
    var mins = 0;
    groups.forEach(function (g) {
      g.units.forEach(function (u) { mins += lectureMinutes(u); });
    });
    var html =
      '<div class="day-head"><p class="eyebrow">귀로 듣는 정리</p>' +
      '<h1 class="day-title">🎬 음성 슬라이드 미니 강의</h1>' +
      '<p class="day-goal">' + total + "단원 · 모두 " + mins + "분. 단원마다 5장씩, 대본을 읽어 주고 끝나면 다음 장으로 자동으로 넘어갑니다.</p></div>" +
      '<div class="notice"><b>재생</b><span>▶ 재생을 누르면 한국어 음성으로 읽어 줍니다. 배속과 자막을 바꿀 수 있고, 소리가 나오지 않는 환경에서는 화면의 장이 자동으로 넘어갑니다.</span></div>' +
      groups.map(function (g) {
        if (!g.units.length) return "";
        return '<div class="section-head"><h2 class="section-title">' + g.t.emoji + " " + g.t.name + "</h2>" +
          '<p class="section-sub">' + g.units.length + "단원</p></div>" +
          '<div class="list">' + g.units.map(function (u, i) {
            return '<div class="lec-row"><button type="button" class="lec-row-main" data-lec="' + u.id + '">' +
              '<span class="list-ico">🎬</span>' +
              '<span class="list-main"><b>' + (i + 1) + ". " + u.title + "</b>" +
              "<span>" + u.slides.length + "장 · 약 " + lectureMinutes(u) + "분 · " + u.hook + "</span></span>" +
              '<span class="list-arrow">›</span></button>' +
              '<a class="lec-row-yt" href="' + K.ytUnitUrl(u.id) + '" target="_blank" rel="noopener" aria-label="' + esc(u.title) + ' 유튜브 강의 찾기">📺</a></div>';
          }).join("") + "</div>" +
          ytTrackCard(g.t);
      }).join("") +
      '<p class="lec-tip">유튜브 버튼은 새 창에서 열립니다. 확인된 무료 강의가 없는 단원은 이 앱의 단원 제목으로 검색한 결과로 바로 넘어갑니다.</p>';
    setMain(html);
    main.querySelectorAll("[data-lec]").forEach(function (b) {
      b.addEventListener("click", function () { go("#/lecture/" + b.getAttribute("data-lec")); });
    });
  }

  function viewLecture(unitId) {
    var unit = unitId ? K.lecture(unitId) : null;
    if (!unit) { go("#/lecture"); return; }
    lecInit(unit);
    var slide = unit.slides[lec.idx];
    var n = unit.slides.length;
    var status = !lec.playing ? "⏸ 멈춤"
      : (lec.mode === "speech" ? (lec.started ? "🔊 읽는 중" : "🔊 준비 중")
        : "🔈 음성 엔진 없음 · 자동 넘김");
    var html =
      '<div class="day-head"><p class="eyebrow">' + K.area(unit.area).name + " · 음성 강의</p>" +
      '<h1 class="day-title" style="font-size:19px">' + unit.title + "</h1>" +
      '<p class="day-goal">' + unit.hook + " · " + n + "장 · 약 " + lectureMinutes(unit) + "분</p></div>" +
      '<div class="lec-stage">' +
        '<span class="lec-badge" data-kind="' + slide.k + '">' + slide.k + "</span>" +
        '<h2 class="lec-title">' + esc(slide.t) + "</h2>" +
        '<ul class="lec-list">' + slide.b.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        (slide.big ? '<div class="lec-big">' + esc(slide.big) + "</div>" : "") +
        '<div class="lec-prog"><div class="lec-prog-num"><span>' + (lec.idx + 1) + " / " + n + "</span>" +
          "<span>" + slide.k + "</span></div>" +
        '<div class="bar"><i style="width:' + Math.round((lec.idx + 1) / n * 100) + '%"></i></div></div></div>' +
      '<div class="lec-status"><span id="lecStatus">' + status + "</span>" +
        "<span>배속 " + lec.rate.toFixed(1) + "x · 자막 " + (lec.caps ? "켜짐" : "꺼짐") + "</span></div>" +
      (lec.caps ? '<div class="lec-caption" id="lecCaption"><b>대본</b>' + esc(slide.s) + "</div>" : "") +
      '<div class="lec-controls">' +
        '<button type="button" class="lec-mini" id="lecPrev" aria-label="이전 장"' + (lec.idx === 0 ? " disabled" : "") + ">⏮</button>" +
        '<button type="button" class="lec-play' + (lec.playing ? " is-playing" : "") + '" id="lecPlay">' +
          (lec.playing ? "⏸ 일시정지" : "▶ 재생") + "</button>" +
        '<button type="button" class="lec-mini" id="lecNext" aria-label="다음 장"' + (lec.idx === n - 1 ? " disabled" : "") + ">⏭</button>" +
      "</div>" +
      '<div class="lec-speed"><div class="seg">' + [0.8, 1, 1.2].map(function (r) {
        return '<button type="button" data-rate="' + r + '" class="' + (Math.abs(lec.rate - r) < 0.01 ? "is-active" : "") + '">' + r.toFixed(1) + "x</button>";
      }).join("") + "</div>" +
      '<button type="button" class="lec-cap-toggle' + (lec.caps ? " is-on" : "") + '" id="lecCaps">자막 ' + (lec.caps ? "끄기" : "켜기") + "</button></div>" +
      '<div class="lec-dots">' + unit.slides.map(function (s, i) {
        return '<button type="button" class="lec-dot' + (i === lec.idx ? " is-on" : "") + '" data-dot="' + i + '" aria-label="' + (i + 1) + '장"></button>';
      }).join("") + "</div>" +
      '<p class="lec-tip">화면을 끄거나 다른 앱으로 가면 음성이 멈출 수 있어요. 화면을 켜 두고 들으세요. 아이폰 무음 스위치가 켜져 있으면 소리가 나지 않을 수 있습니다.</p>' +
      '<a class="yt-btn" href="' + K.ytUnitUrl(unit.id) + '" target="_blank" rel="noopener">📺 이 단원 유튜브 핵심 강의 찾기</a>' +
      '<div class="note-actions"><button type="button" class="btn btn-line btn-wide" id="lecNotes">이 단원 요약 노트 보기</button></div>' +
      '<div class="note-actions"><button type="button" class="btn btn-line btn-wide" id="lecList">강의 목록으로</button></div>';
    setMain(html);

    document.getElementById("lecPlay").addEventListener("click", function () {
      if (lec.playing) lecPause(); else lecPlay();
    });
    document.getElementById("lecPrev").addEventListener("click", function () { lecGo(lec.idx - 1); });
    document.getElementById("lecNext").addEventListener("click", function () { lecGo(lec.idx + 1); });
    document.getElementById("lecCaps").addEventListener("click", lecCaps);
    document.getElementById("lecNotes").addEventListener("click", function () { go("#/note/" + unit.id); });
    document.getElementById("lecList").addEventListener("click", function () { go("#/lecture"); });
    main.querySelectorAll("[data-rate]").forEach(function (b) {
      b.addEventListener("click", function () { lecRate(+b.getAttribute("data-rate")); });
    });
    main.querySelectorAll("[data-dot]").forEach(function (b) {
      b.addEventListener("click", function () { lecGo(+b.getAttribute("data-dot")); });
    });
  }

  /* ---------------- 라우터 ---------------- */
  function render() {
    closeModal();
    var raw = location.hash.replace(/^#\/?/, "");
    var parts = raw.split("/");
    if (parts[0] !== "quiz") clearTimer();
    if (parts[0] !== "lecture") stopLecture();
    renderShell();
    if (!raw) return viewHome();
    switch (parts[0]) {
      case "home": return viewHome();
      case "notes": return viewNotes();
      case "note": return viewNote(parts[1]);
      case "numbers": return viewNumbers();
      case "practice": return viewPractice();
      case "quiz": return viewQuiz();
      case "exam": return viewExam();
      case "result": return viewResult();
      case "wrong": segTab = "wrong"; return viewWrong();
      case "review": segTab = "review"; return viewReview();
      case "print": return viewPrint();
      case "grade": return viewGrade();
      case "ox": return viewOx(parts[1]);
      case "lecture": return parts[1] ? viewLecture(parts[1]) : viewLectureList();
      default: return viewHome();
    }
  }
  window.addEventListener("hashchange", render);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });
  window.addEventListener("pagehide", stopLecture);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && lec && lec.playing) lecPause();
  });

  /* ---------------- 테스트·외부 API ---------------- */
  window.KingIns = {
    version: K.VERSION,
    state: function () { return state; },
    session: function () { return sess; },
    ox: function () { return oxSess; },
    lectureState: function () { return lec; },
    lectureUnit: K.lecture,
    lecturePlay: lecPlay,
    lecturePause: lecPause,
    lectureGo: lecGo,
    lectureRate: lecRate,
    lectureCaps: lecCaps,
    openLecture: function (id) { go("#/lecture/" + id); },
    result: function () { return lastResult; },
    bank: K.bank,
    areas: K.areas,
    tracks: K.tracks,
    startExam: startExam,
    startPractice: startPractice,
    startWrong: startWrong,
    startReview: startReview,
    dueList: dueList,
    qmap: qmap,
    buildPaper: buildPaper,
    paperHtml: paperHtml,
    gradeSel: gradeSel,
    go: go,
    addWrong: addWrong,
    reviewCorrect: reviewCorrect,
    save: save,
    resetAll: function () { localStorage.removeItem(K.STORAGE_KEY); state = defaultState(); sess = null; lastResult = null; render(); }
  };

  render();
})();
