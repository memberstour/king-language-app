/* 킹수학 — 초등 2~6학년 수학 학습 앱 (화면·채점·진도)
 * 개념 암기 노트 → 쪽지시험(OX·빈칸) → 기본/실력 문제 → 단원평가 → 오답노트
 * 3분 연산 챌린지와 구구단 집중 훈련, 손가락 계산 메모장을 함께 담았습니다.
 */
(function (global) {
  "use strict";

  var D = global.MATH_DATA;
  var QZ = global.MATH_QUIZ || {};
  var KEY = "king_math_v1";
  var GOAL = 30;

  /* ---------- 날짜·숫자 도구 ---------- */
  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  function dateKey(d) {
    var x = d || new Date();
    return x.getFullYear() + "-" + pad2(x.getMonth() + 1) + "-" + pad2(x.getDate());
  }
  function parseKey(k) {
    var p = String(k || "").split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0, 0);
  }
  function addDays(k, n) {
    var d = parseKey(k); d.setDate(d.getDate() + n); return dateKey(d);
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function pct(a, b) { return b ? clamp(Math.round((a / b) * 100), 0, 100) : 0; }
  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function fmtClock(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ":" + pad2(s % 60);
  }

  /* ---------- 저장 ---------- */
  var state = null;
  function defaults() {
    return {
      version: 1,
      grade: 2,
      unit: {},
      xp: 0,
      daily: {},
      streak: { count: 0, best: 0, last: null },
      units: {},
      wrong: [],
      drillBest: {},
      guguBest: {},
      level: "basic"
    };
  }
  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }
  function normalize(st) {
    var d = defaults();
    if (!isObj(st)) st = d;
    var gs = D.groups.map(function (g) { return String(g.g); });
    var g = String(st.grade);
    if (gs.indexOf(g) < 0) g = String(d.grade);
    st.grade = /^\d+$/.test(g) ? Number(g) : g;
    st.xp = Math.max(0, Math.floor(Number(st.xp) || 0));
    if (!isObj(st.daily)) st.daily = {};
    Object.keys(st.daily).forEach(function (k) {
      var v = Number(st.daily[k]);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !isFinite(v) || v <= 0) delete st.daily[k];
      else st.daily[k] = Math.floor(v);
    });
    var cutoff = addDays(dateKey(), -180);
    Object.keys(st.daily).forEach(function (k) { if (k < cutoff) delete st.daily[k]; });
    if (!isObj(st.streak)) st.streak = d.streak;
    st.streak.count = Math.max(0, Math.floor(Number(st.streak.count) || 0));
    st.streak.best = Math.max(st.streak.count, Math.floor(Number(st.streak.best) || 0));
    if (typeof st.streak.last !== "string") st.streak.last = null;
    if (!isObj(st.unit)) st.unit = {};
    Object.keys(st.unit).forEach(function (k) {
      var found = D.unitOf(st.unit[k]);
      if (!found || String(k) !== String(found.grade.g)) delete st.unit[k];
    });
    if (!isObj(st.units)) st.units = {};
    Object.keys(st.units).forEach(function (id) {
      var rec = st.units[id];
      if (!D.unitOf(id)) { delete st.units[id]; return; }
      if (!isObj(rec)) { delete st.units[id]; return; }
      rec.learned = !!rec.learned;
      rec.solved = Math.max(0, Math.floor(Number(rec.solved) || 0));
      rec.best = clamp(Math.floor(Number(rec.best) || 0), 0, 100);
      rec.attempts = Math.max(0, Math.floor(Number(rec.attempts) || 0));
    });
    if (!Array.isArray(st.wrong)) st.wrong = [];
    st.wrong = st.wrong.filter(function (w) {
      return isObj(w) && w.q && w.answer && Array.isArray(w.choices) && D.unitOf(w.unit);
    }).slice(0, 80);
    if (!isObj(st.drillBest)) st.drillBest = {};
    if (!isObj(st.guguBest)) st.guguBest = {};
    if (st.level !== "adv") st.level = "basic";
    return st;
  }
  function load() {
    var st = null;
    try {
      var raw = global.localStorage ? global.localStorage.getItem(KEY) : null;
      if (raw) st = JSON.parse(raw);
    } catch (e) { st = null; }
    state = normalize(st || defaults());
    return state;
  }
  function get() { if (!state) load(); return state; }
  function save() {
    try { if (global.localStorage) global.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 저장 공간이 없어도 동작 */ }
  }
  function unitRec(id) {
    var st = get();
    if (!isObj(st.units[id])) st.units[id] = { learned: false, solved: 0, best: 0, attempts: 0 };
    return st.units[id];
  }
  function unitRate(id) {
    var r = get().units[id] || {};
    var v = (r.learned ? 20 : 0) + Math.min(40, (Number(r.solved) || 0) * 4) + Math.round(clamp(Number(r.best) || 0, 0, 100) * 0.4);
    return clamp(v, 0, 100);
  }
  function gradeRate(g) {
    var gd = D.gradeOf(g), sum = 0;
    gd.units.forEach(function (u) { sum += unitRate(u.id); });
    return Math.round(sum / gd.units.length);
  }
  function todayXp() { return get().daily[dateKey()] || 0; }
  function addXp(n) {
    if (!n) return;
    var st = get(), t = dateKey();
    st.xp += n;
    st.daily[t] = (st.daily[t] || 0) + n;
    if (st.streak.last !== t) {
      st.streak.count = (st.streak.last === addDays(t, -1)) ? st.streak.count + 1 : 1;
      st.streak.last = t;
      st.streak.best = Math.max(st.streak.best, st.streak.count);
    }
    save();
  }
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("is-show"); }, 1500);
  }

  /* ---------- 화면 상태 ---------- */
  var UI = { tab: "home", screen: "home", grade: 2, unitId: null, level: "basic", memo: false };
  var S = null; // 진행 중인 문제 묶음
  var roots = {};

  /* ---------- DOM 도구 ---------- */
  var ICONS = {
    home: "M3 10.7 12 3.2l9 7.5V20a1 1 0 0 1-1 1h-5.2v-6.4H9.2V21H4a1 1 0 0 1-1-1z",
    book: "M4 4.5h6.2A2.8 2.8 0 0 1 13 7.3V20a3.2 3.2 0 0 0-2.6-1.2H4zM20 4.5h-3.4a2.8 2.8 0 0 1 0 0v15.5h3.4z M10.2 7.3V20",
    timer: "M12 8.2V12l2.6 1.7M9 2.6h6M12 3.1a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2z",
    check: "M4.5 6.2h15M4.5 12h9.5M4.5 17.8h7M14.6 17.4l2.3 2.3 4-4.2",
    chart: "M5 20V11M11 20V4.5M17 20v-6M3 20h18",
    fire: "M12 21c3.6 0 6-2.3 6-5.4 0-4.2-4.6-6.6-4-12.6-2.4 1.2-4.6 3.6-4.6 6.4 0 1.2-.6 1.8-1.3 1.8-.8 0-1.2-.7-1.4-1.6C5.6 11 6 21 12 21z",
    bolt: "M13.2 2.5 5 13.3h5.6L9.9 21.5 18.5 10h-5.9z",
    pencil: "M4 20h4.2L20 8.2 15.8 4 4 15.8zM13.6 6.2l4.2 4.2",
    arrow: "M9.5 5.5 16 12l-6.5 6.5",
    back: "M14.5 5.5 8 12l6.5 6.5",
    close: "M6.5 6.5l11 11M17.5 6.5l-11 11",
    eraser: "M4.5 15.5 12 8l5.5 5.5-4 4H7zM20 20H10.5",
    star: "M12 3.4l2.6 5.3 5.9.9-4.3 4.2 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.6l5.9-.9z",
    play: "M8 5.5 18 12 8 18.5z",
    target: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 11.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z",
    note: "M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20zM14.5 3.8V8h4.2M9 12.5h6M9 16h4"
  };
  function ico(name, cls) {
    var p = ICONS[name] || "";
    return '<span class="ico' + (cls ? " " + cls : "") + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></svg></span>';
  }
  function el(tag, props, kids) {
    var n = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "html") n.innerHTML = v;
      else if (k === "on") Object.keys(v).forEach(function (ev) { n.addEventListener(ev, v[ev]); });
      else if (k === "style") Object.keys(v).forEach(function (s) { n.style[s] = v[s]; });
      else if (k === "data") Object.keys(v).forEach(function (d) { n.setAttribute("data-" + d, v[d]); });
      else n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return n;
  }
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  function btn(label, onClick, cls, extra) {
    var b = el("button", { class: "btn " + (cls || ""), type: "button", on: { click: onClick } });
    if (extra && extra.ico) b.innerHTML = ico(extra.ico) + "<span>" + label + "</span>";
    else b.textContent = label;
    return b;
  }
  function bar(value, cls) {
    return el("div", { class: "bar " + (cls || "") }, [el("i", { style: { width: clamp(value, 0, 100) + "%" } })]);
  }
  function unitOf(id) {
    var f = D.unitOf(id);
    return f ? f.unit : null;
  }
  function curGrade() { return D.groupOf(UI.grade); }
  function curUnit() {
    var g = curGrade();
    var id = get().unit[UI.grade] || (UI.unitId && D.unitOf(UI.unitId) && String(D.unitOf(UI.unitId).grade.g) === String(UI.grade) ? UI.unitId : g.units[0].id);
    return D.unitOf(id) ? D.unitOf(id).unit : g.units[0];
  }

  /* ---------- 상단·탭 ---------- */
  var TABS = [
    { id: "home", label: "오늘", icon: "home" },
    { id: "learn", label: "단원", icon: "book" },
    { id: "drill", label: "3분연산", icon: "timer" },
    { id: "exam", label: "평가", icon: "check" },
    { id: "progress", label: "진도", icon: "chart" }
  ];
  function renderTop() {
    var top = roots.top;
    clear(top);
    top.appendChild(el("div", { class: "top-row" }, [
      el("div", { class: "brand" }, [
        el("div", { class: "brand-mark", text: "＋" }),
        el("div", {}, [
          el("div", { class: "brand-name", text: "킹수학" }),
          el("div", { class: "brand-sub", text: "초등 2~6학년" })
        ])
      ]),
      el("div", { class: "chips" }, [
        el("span", { class: "chip chip-flame", html: ico("fire") + "<b>" + get().streak.count + "</b>일" }),
        el("span", { class: "chip chip-xp", html: ico("bolt") + "<b>" + get().xp + "</b>XP" })
      ])
    ]));
    var barEl = el("div", { class: "gradebar", role: "tablist", "aria-label": "학년·코스 선택" });
    D.groups.forEach(function (g) {
      var on = String(g.g) === String(UI.grade);
      var b = el("button", {
        class: "grade-pill" + (on ? " is-active" : "") + (g.course ? " is-course" : ""), type: "button", role: "tab",
        "aria-selected": on ? "true" : "false", data: { grade: g.g },
        on: { click: function () { setGrade(g.g); } }
      }, [el("b", { text: g.short }), el("span", { text: g.course ? "코스" : "학년" })]);
      if (on) b.style.color = g.color, b.style.borderColor = g.color, b.style.background = "#fff";
      barEl.appendChild(b);
    });
    top.appendChild(barEl);
  }
  function renderTab() {
    var tab = roots.tab;
    clear(tab);
    TABS.forEach(function (t) {
      var on = UI.tab === t.id;
      tab.appendChild(el("button", {
        class: "tab" + (on ? " is-active" : ""), type: "button", data: { tab: t.id },
        "aria-current": on ? "page" : null,
        on: { click: function () { go(t.id); } }
      }, [
        el("span", { class: "tab-ico", html: ico(t.icon) }),
        el("span", { class: "tab-label", text: t.label })
      ]));
    });
  }

  /* ---------- 이동 ---------- */
  var SCREEN_OF_TAB = { home: "home", learn: "learn", drill: "drillMenu", exam: "exam", progress: "progress" };
  function go(tab) {
    stopTimer();
    S = null;
    setMemo(false);
    UI.tab = tab;
    UI.screen = SCREEN_OF_TAB[tab] || "home";
    render();
  }
  function setGrade(g) {
    if (String(UI.grade) === String(g)) return;
    stopTimer();
    S = null;
    setMemo(false);
    UI.grade = g;
    get().grade = g;
    save();
    UI.screen = SCREEN_OF_TAB[UI.tab] || "home";
    render();
  }
  /** 자연수 집중 코스처럼 학년이 아닌 특별 코스를 엽니다. */
  function openCourse(g) {
    stopTimer();
    S = null;
    setMemo(false);
    UI.grade = g;
    UI.unitId = null;
    get().grade = g;
    get().unit[g] = D.groupOf(g).units[0].id;
    save();
    UI.tab = "learn";
    UI.screen = "learn";
    render();
  }
  function openUnit(id) {
    var f = D.unitOf(id);
    if (!f) return;
    UI.tab = "learn";
    UI.unitId = id;
    UI.grade = f.grade.g;
    get().grade = f.grade.g;
    get().unit[f.grade.g] = id;
    UI.screen = "unit";
    var rec = unitRec(id);
    if (!rec.learned) {
      rec.learned = true;
      addXp(10);
      toast("개념 노트 +10 XP");
    }
    save();
    render();
  }

  /* ---------- 공통 조각 ---------- */
  function sectionHead(title, sub, right) {
    return el("div", { class: "section-head" }, [
      el("div", {}, [
        el("h2", { class: "section-title", text: title }),
        sub ? el("p", { class: "section-sub", text: sub }) : null
      ]),
      right || null
    ]);
  }
  function unitCard(u, compact) {
    var rate = unitRate(u.id);
    var gd = D.unitOf(u.id).grade;
    return el("button", {
      class: "unit-card" + (compact ? " is-compact" : ""), type: "button", data: { unit: u.id },
      on: { click: function () { openUnit(u.id); } }
    }, [
      el("span", { class: "unit-emoji", text: u.emoji }),
      el("span", { class: "unit-body" }, [
        el("span", { class: "unit-kicker", text: gd.course ? gd.label + " · " + u.no + "단원" : gd.short + "학년 " + u.no + "단원" }),
        el("span", { class: "unit-title", text: u.title }),
        el("span", { class: "unit-desc", text: u.concept[0].d }),
        el("span", { class: "unit-meter" }, [bar(rate, "mini"), el("em", { text: rate + "%" })])
      ]),
      el("span", { class: "unit-go", html: ico("arrow") })
    ]);
  }
  function choiceGrid(p, onPick) {
    var ox = p.kind === "ox";
    var box = el("div", { class: ox ? "ox-grid" : "choices", data: { answer: p.answer } });
    (p.choices || [p.answer]).forEach(function (c) {
      var b = el("button", {
        class: "choice" + (ox ? " ox" : ""), type: "button", data: { choice: c },
        on: { click: function () { if (!S || !S.answered) onPick(c); } }
      }, [el("span", { class: "choice-text", text: c })]);
      box.appendChild(b);
    });
    return box;
  }
  function paintChoices(host, p, picked) {
    Array.prototype.forEach.call(host.querySelectorAll(".choice"), function (b) {
      var v = b.getAttribute("data-choice");
      b.classList.add("is-locked");
      b.setAttribute("aria-disabled", "true");
      if (v === String(p.answer)) b.classList.add("is-correct");
      else if (v === String(picked)) b.classList.add("is-wrong");
    });
  }
  function solutionBlock(p) {
    var steps = (p.steps || []).slice();
    var formula = p.formula || "";
    var first = formula || steps[0] || "";
    var rest = formula ? steps : steps.slice(1);
    var need = p.kind === "word" ? p.q : (formula ? formula + "의 값" : p.q);
    return el("div", { class: "solution" }, [
      el("div", { class: "sol-step" }, [
        el("span", { class: "sol-n", text: "1" }),
        el("div", { class: "sol-body" }, [
          el("p", { class: "sol-label", text: "무엇을 구할까요?" }),
          el("p", { class: "sol-text", text: need })
        ])
      ]),
      el("div", { class: "sol-step" }, [
        el("span", { class: "sol-n", text: "2" }),
        el("div", { class: "sol-body" }, [
          el("p", { class: "sol-label", text: "식을 세우고 계산해요" }),
          el("p", { class: "sol-formula", text: first }),
          rest.length ? el("ul", { class: "sol-list" }, rest.map(function (s) { return el("li", { text: s }); })) : null
        ])
      ]),
      el("div", { class: "sol-step" }, [
        el("span", { class: "sol-n", text: "3" }),
        el("div", { class: "sol-body" }, [
          el("p", { class: "sol-label", text: "답" }),
          el("p", { class: "sol-answer", text: p.answer + "예요." })
        ])
      ])
    ]);
  }
  function memoButton() {
    return el("button", {
      class: "memo-btn", type: "button", on: { click: function () { setMemo(!UI.memo); } }
    }, [el("span", { html: ico("pencil") }), el("span", { text: UI.memo ? "메모장 접기" : "계산 메모장" })]);
  }

  /* ---------- 홈 ---------- */
  function viewHome() {
    var g = curGrade(), u = curUnit(), today = todayXp(), goalPct = pct(today, GOAL);
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: "오늘도 10분이면 충분해요" }),
      el("h1", { class: "day-title", text: g.label + " 수학" }),
      el("p", { class: "day-goal", text: today ? "오늘 " + today + " XP 모았어요. 이어서 해 볼까요?" : "개념 노트부터 천천히 시작해 봐요." })
    ]));

    wrap.appendChild(el("div", { class: "card goal" }, [
      el("div", { class: "goal-top" }, [
        el("div", {}, [
          el("p", { class: "goal-label", text: "오늘의 목표" }),
          el("p", { class: "goal-num" }, [el("b", { text: String(today) }), el("span", { text: " / " + GOAL + " XP" })])
        ]),
        el("div", { class: "streak-badge", html: ico("fire") + "<b>" + get().streak.count + "일</b><span>연속</span>" })
      ]),
      bar(goalPct, "goal-bar"),
      el("p", { class: "card-note", text: goalPct >= 100 ? "오늘 목표 달성! 참 잘했어요 🎉" : "문제 하나에 10 XP · " + Math.max(0, GOAL - today) + " XP 남았어요" })
    ]));

    wrap.appendChild(sectionHead("이어서 공부하기", g.label + " " + u.no + "단원"));
    wrap.appendChild(unitCard(u));

    var quick = el("div", { class: "quick-grid" });
    quick.appendChild(el("button", { class: "quick", type: "button", on: { click: function () { openUnit(u.id); } } }, [
      el("span", { class: "quick-ico", html: ico("note") }), el("b", { text: "개념 노트" }), el("span", { text: "한 줄 설명 + 예시" })
    ]));
    quick.appendChild(el("button", { class: "quick", type: "button", on: { click: function () { go("drill"); } } }, [
      el("span", { class: "quick-ico", html: ico("timer") }), el("b", { text: "3분 연산" }), el("span", { text: "빠르게 풀기" })
    ]));
    quick.appendChild(el("button", { class: "quick", type: "button", on: { click: function () { go("exam"); } } }, [
      el("span", { class: "quick-ico", html: ico("check") }), el("b", { text: "단원평가" }), el("span", { text: "10문항 · 80점" })
    ]));
    quick.appendChild(el("button", { class: "quick", type: "button", on: { click: function () { go("progress"); } } }, [
      el("span", { class: "quick-ico", html: ico("star") }), el("b", { text: "오답노트" }),
      el("span", { text: get().wrong.length ? get().wrong.length + "문제 대기" : "아직 없어요" })
    ]));
    wrap.appendChild(quick);

    wrap.appendChild(courseSection());

    wrap.appendChild(sectionHead("학년별 달성률", "개념 20 + 문제 40 + 평가 40"));
    var rows = el("div", { class: "grade-rows" });
    D.groups.forEach(function (gg) {
      var r = gradeRate(gg.g);
      rows.appendChild(el("button", {
        class: "grade-row" + (String(gg.g) === String(UI.grade) ? " is-now" : ""), type: "button",
        on: { click: function () { setGrade(gg.g); } }
      }, [
        el("span", { class: "grade-row-label", text: gg.course ? "자연수" : gg.label }),
        bar(r, "mini"),
        el("em", { text: r + "%" })
      ]));
    });
    wrap.appendChild(rows);
    return wrap;
  }

  /** 자연수 집중 코스처럼 학년 밖의 특별 코스를 보여 주는 카드 */
  function courseCard(c) {
    var sum = 0;
    c.units.forEach(function (u) { sum += unitRate(u.id); });
    var rate = Math.round(sum / c.units.length);
    return el("button", {
      class: "course-card", type: "button", data: { course: c.g },
      on: { click: function () { openCourse(c.g); } }
    }, [
      el("span", { class: "course-top" }, [
        el("span", { class: "course-emoji", text: "🔢" }),
        el("span", { class: "course-kicker", text: c.kicker })
      ]),
      el("span", { class: "course-title", text: c.label + " 코스" }),
      el("span", { class: "course-desc", text: c.desc }),
      el("span", { class: "course-units" }, c.units.map(function (u) {
        return el("span", { class: "course-unit", text: u.no + "단원 " + u.title });
      })),
      el("span", { class: "unit-meter" }, [bar(rate, "mini"), el("em", { text: rate + "%" })])
    ]);
  }
  function courseSection() {
    var box = el("div", {});
    D.courses.forEach(function (c) {
      box.appendChild(sectionHead("특별 코스", c.units.length + "단원 · 초등 고학년 자연수"));
      box.appendChild(courseCard(c));
    });
    return box;
  }

  /* ---------- 단원 학습 ---------- */
  function viewLearn() {
    var g = curGrade();
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: g.course ? g.kicker : g.label + " 전체 " + gradeRate(UI.grade) + "% 달성" }),
      el("h1", { class: "day-title", text: g.course ? "🔢 " + g.label + " 코스" : "단원 학습" }),
      el("p", { class: "day-goal", text: g.course
        ? "개념을 읽고 쪽지시험으로 확인한 뒤 기본·실력 문제와 단원평가까지 이어서 풀어요."
        : "개념을 읽고 쪽지시험으로 확인한 뒤 문제를 풀어요." })
    ]));
    var list = el("div", { class: "unit-list" });
    g.units.forEach(function (u) { list.appendChild(unitCard(u)); });
    wrap.appendChild(list);
    if (!g.course) wrap.appendChild(courseSection());
    return wrap;
  }

  function viewUnit() {
    var id = UI.unitId || curUnit().id;
    var f = D.unitOf(id) || { grade: curGrade(), unit: curUnit() };
    var u = f.unit, rec = unitRec(u.id), rate = unitRate(u.id);
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "subbar" }, [
      el("button", { class: "back-btn", type: "button", on: { click: function () { UI.screen = "learn"; render(); } } }, [
        el("span", { html: ico("back") }), el("span", { text: "단원 목록" })
      ])
    ]));
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: f.grade.label + " " + u.no + "단원 · 달성 " + rate + "%" }),
      el("h1", { class: "day-title", text: u.emoji + " " + u.title })
    ]));

    var note = el("div", { class: "card note-card" });
    note.appendChild(el("div", { class: "note-head" }, [
      el("span", { class: "note-badge", text: "개념 암기 노트" }),
      el("span", { class: "note-count", text: u.concept.length + "가지" })
    ]));
    u.concept.forEach(function (c, i) {
      var cg = graphBlock(c.g, "is-concept");
      note.appendChild(el("div", { class: "concept" }, [
        el("span", { class: "concept-n", text: String(i + 1) }),
        el("div", { class: "concept-body" }, [
          el("p", { class: "concept-t", text: c.t }),
          el("p", { class: "concept-d", text: c.d }),
          cg,
          el("p", { class: "concept-ex", text: "예) " + c.ex })
        ])
      ]));
    });
    note.appendChild(el("p", { class: "note-tip", text: "💡 " + u.tip }));
    wrap.appendChild(note);

    wrap.appendChild(el("div", { class: "btn-col" }, [
      btn("쪽지시험 (OX·빈칸)", function () { startQuiz(u.id); }, "btn-ghost", { ico: "pencil" }),
      el("div", { class: "btn-row" }, [
        btn("기본 문제", function () { startPractice(u.id, "basic"); }, "btn-primary", { ico: "play" }),
        btn("실력 문장제", function () { startPractice(u.id, "adv"); }, "btn-ghost", { ico: "star" })
      ])
    ]));

    wrap.appendChild(el("div", { class: "card stat-card" }, [
      el("div", { class: "stat" }, [el("b", { text: rate + "%" }), el("span", { text: "달성률" })]),
      el("div", { class: "stat" }, [el("b", { text: String(rec.solved) }), el("span", { text: "푼 문제" })]),
      el("div", { class: "stat" }, [el("b", { text: rec.best ? rec.best + "점" : "-" }), el("span", { text: "평가 최고" })])
    ]));
    return wrap;
  }

  /* ---------- 문제 카드 ---------- */
  /** 꺾은선그래프처럼 자료를 그림으로 보여 주는 문제의 그림 상자 */
  function graphBlock(g, cls) {
    if (!g) return null;
    var svg = D.graphSVG(g);
    if (!svg) return null;
    var box = el("div", { class: "graph-box" + (cls ? " " + cls : "") });
    box.innerHTML = svg;
    return box;
  }
  function questionView(p, opts) {
    opts = opts || {};
    var card = el("div", { class: "quiz-card" });
    card.appendChild(el("div", { class: "quiz-top" }, [
      el("span", { class: "quiz-tag", text: p.sub || "문제" }),
      opts.counter ? el("span", { class: "quiz-counter", text: opts.counter }) : null
    ]));
    card.appendChild(el("p", { class: "quiz-q", text: p.q }));
    var gb = graphBlock(p.graph);
    if (gb) card.appendChild(gb);
    var isDrill = S && (S.mode === "drill" || S.mode === "gugu" || S.mode === "challenge");
    var grid = choiceGrid(p, function (v) { if (isDrill) drillPick(v); else pickChoice(v); });
    card.appendChild(grid);
    if (S && S.answered) {
      paintChoices(grid, p, S.picked);
      var ok = String(S.picked) === String(p.answer);
      if (isDrill) {
        card.appendChild(el("div", { class: "banner " + (ok ? "good" : "bad") },
          [el("b", { text: ok ? (S.combo > 1 ? "정답! ×" + S.combo + " 콤보" : "정답!") : "정답은 " + p.answer })]));
      } else {
        card.appendChild(el("div", { class: "banner " + (ok ? "good" : "bad") },
          [el("b", { text: ok ? "정답이에요! " : "아쉬워요. " }), el("span", { text: ok ? (opts.xp ? "+" + opts.xp + " XP" : "잘했어요") : "정답은 " + p.answer })]));
        card.appendChild(solutionBlock(p));
        card.appendChild(el("div", { class: "quiz-actions" }, [
          btn(opts.nextLabel || "다음 문제", function () { advance(); }, "btn-primary btn-wide")
        ]));
      }
    }
    card.appendChild(el("div", { class: "quiz-foot" }, [memoButton()]));
    return card;
  }

  /* ---------- 채점 ---------- */
  function pickChoice(val) {
    if (!S || S.answered || !S.cur) return;
    var p = S.cur;
    var ok = String(val) === String(p.answer);
    S.answered = true;
    S.picked = val;
    if (S.mode === "exam") {
      if (!Array.isArray(S.results)) S.results = [];
      S.results[S.idx] = ok;
    }
    if (ok) {
      S.correct++;
      S.streak = (S.streak || 0) + 1;
      if (S.mode === "practice") { unitRec(S.unitId).solved++; addXp(10); }
      else if (S.mode === "quiz") addXp(5);
      else if (S.mode === "wrong") { addXp(10); clearWrong(p); }
    } else {
      S.streak = 0;
      noteWrong(p);
    }
    save();
    render();
  }
  /** 오답을 다시 풀어 맞히면 오답노트에서 지웁니다. */
  function clearWrong(p) {
    var unit = p.unit || S.unitId || "";
    var id = unit + "::" + p.q;
    var list = get().wrong.filter(function (w) { return w.id !== id; });
    if (list.length === get().wrong.length) {
      // 예전 저장본처럼 id가 다른 경우에는 단원·문제 문장으로 찾아 지웁니다.
      var idx = -1;
      get().wrong.forEach(function (w, i) {
        if (idx < 0 && w.q === p.q && (w.unit || "") === unit) idx = i;
      });
      if (idx >= 0) { list = get().wrong.slice(); list.splice(idx, 1); }
    }
    get().wrong = list;
  }
  function noteWrong(p) {
    var id = (p.unit || "") + "::" + p.q;
    var list = get().wrong.filter(function (w) { return w.id !== id; });
    list.unshift({
      id: id, unit: p.unit || S.unitId, q: p.q, sub: p.sub || "", answer: p.answer,
      choices: (p.choices || []).slice(), steps: (p.steps || []).slice(),
      formula: p.formula || "", kind: p.kind || "gen", graph: p.graph || null, at: dateKey()
    });
    get().wrong = list.slice(0, 60);
    save();
  }
  function advance() {
    if (!S) return;
    if (S.mode === "practice") { nextPractice(); return; }
    if (S.idx + 1 < S.problems.length) {
      S.idx++;
      S.cur = S.problems[S.idx];
      S.answered = false;
      S.picked = null;
      render();
      scrollTop();
    } else {
      finishSession();
    }
  }
  function scrollTop() {
    try { global.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { global.scrollTo(0, 0); }
  }
  function nextPractice() {
    var u = unitOf(S.unitId);
    var p = UI.level === "adv" ? D.curated(u) : (D.makeOne(u) || D.curated(u));
    p.unit = S.unitId;
    S.cur = p;
    S.answered = false;
    S.picked = null;
    S.idx++;
    render();
    scrollTop();
  }
  function startPractice(unitId, level) {
    var f = D.unitOf(unitId);
    if (!f) return;
    stopTimer();
    UI.level = level === "adv" ? "adv" : "basic";
    get().level = UI.level;
    UI.grade = f.grade.g;
    get().grade = f.grade.g;
    get().unit[f.grade.g] = unitId;
    UI.unitId = unitId;
    S = {
      mode: "practice", unitId: unitId, grade: UI.grade, idx: -1, correct: 0,
      answered: false, picked: null, streak: 0, cur: null
    };
    UI.tab = "learn";
    UI.screen = "solve";
    save();
    nextPractice();
  }
  function viewSolve() {
    var u = unitOf(S.unitId);
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "subbar" }, [
      el("button", { class: "back-btn", type: "button", on: { click: function () { UI.screen = "unit"; UI.unitId = S.unitId; render(); } } },
        [el("span", { html: ico("back") }), el("span", { text: u.title })]),
      el("div", { class: "level-seg" }, [
        el("button", {
          class: "level-btn" + (UI.level === "basic" ? " is-active" : ""), type: "button",
          on: { click: function () { if (UI.level !== "basic") startPractice(S.unitId, "basic"); } }
        }, [el("span", { text: "기본" })]),
        el("button", {
          class: "level-btn" + (UI.level === "adv" ? " is-active" : ""), type: "button",
          on: { click: function () { if (UI.level !== "adv") startPractice(S.unitId, "adv"); } }
        }, [el("span", { text: "실력" })])
      ])
    ]));
    wrap.appendChild(el("div", { class: "quiz-head" }, [
      el("p", { class: "eyebrow", text: UI.level === "adv" ? "실력 · 실생활 문장제" : "기본 · 연산 문제" }),
      el("p", { class: "quiz-hint", text: S.streak >= 2 ? "🔥 " + S.streak + "문제 연속 정답!" : "틀려도 괜찮아요. 풀이를 한 줄씩 읽어 보세요." })
    ]));
    wrap.appendChild(questionView(S.cur, {
      counter: (S.idx + 1) + "번째 문제",
      nextLabel: "다음 문제",
      xp: 10
    }));
    return wrap;
  }

  /* ---------- 쪽지시험 ---------- */
  function quizProblems(unitId) {
    var items = (QZ[unitId] || []).slice();
    return items.map(function (it) {
      if (it.t === "ox") {
        return { kind: "ox", q: it.q, answer: it.a ? "O" : "X", choices: ["O", "X"], steps: [it.why], unit: unitId, sub: "맞으면 O, 틀리면 X" };
      }
      return {
        kind: "blank", q: it.q, answer: String(it.a), unit: unitId, sub: "빈칸에 알맞은 답",
        choices: shuffle([String(it.a)].concat(it.opts.map(String))),
        steps: [it.why]
      };
    });
  }
  function startQuiz(unitId) {
    var list = quizProblems(unitId);
    if (!list.length) { toast("이 단원의 쪽지시험이 아직 없어요."); return; }
    stopTimer();
    S = { mode: "quiz", unitId: unitId, problems: list, idx: 0, correct: 0, answered: false, picked: null, cur: list[0] };
    UI.screen = "quiz";
    render();
  }
  function viewQuiz() {
    var u = unitOf(S.unitId);
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "subbar" }, [
      el("button", { class: "back-btn", type: "button", on: { click: function () { UI.screen = "unit"; UI.unitId = S.unitId; render(); } } },
        [el("span", { html: ico("back") }), el("span", { text: u.title })]),
      el("span", { class: "pager", text: (S.idx + 1) + " / " + S.problems.length })
    ]));
    wrap.appendChild(el("div", { class: "quiz-head" }, [
      el("p", { class: "eyebrow", text: "개념 쪽지시험" }),
      el("p", { class: "quiz-hint", text: "개념 노트에서 읽은 내용을 확인해요." })
    ]));
    wrap.appendChild(questionView(S.cur, {
      counter: S.cur.kind === "ox" ? "O / X" : "빈칸",
      nextLabel: S.idx + 1 < S.problems.length ? "다음" : "결과 보기",
      xp: 5
    }));
    return wrap;
  }
  function viewQuizResult() {
    var total = S.problems.length, score = S.correct;
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "result-card" }, [
      el("p", { class: "result-label", text: "개념 쪽지시험" }),
      el("p", { class: "result-score", text: score + " / " + total }),
      el("p", { class: "result-copy", text: score === total ? "개념을 완벽하게 잡았어요! 이제 문제로 넘어가요." : score >= total - 1 ? "거의 다 맞았어요. 틀린 개념만 다시 읽어 봐요." : "개념 노트를 한 번 더 읽고 다시 도전해 봐요." }),
      el("div", { class: "result-actions" }, [
        btn("개념 노트 다시 보기", function () { UI.screen = "unit"; UI.unitId = S.unitId; render(); }, "btn-ghost"),
        btn("문제 풀기", function () { startPractice(S.unitId, score === total ? "adv" : "basic"); }, "btn-primary")
      ])
    ]));
    return wrap;
  }

  /* ---------- 단원평가 ---------- */
  function viewExam() {
    var g = curGrade();
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: g.course ? g.label + " 코스 · 10문항 · 80점 이상 통과" : "10문항 · 80점 이상 통과" }),
      el("h1", { class: "day-title", text: "단원평가" }),
      el("p", { class: "day-goal", text: "틀린 문제는 오답노트에 자동으로 모여요." })
    ]));
    var list = el("div", { class: "exam-list" });
    g.units.forEach(function (u) {
      var rec = get().units[u.id] || {};
      var pass = (rec.best || 0) >= 80;
      list.appendChild(el("div", { class: "exam-row" }, [
        el("div", { class: "exam-info" }, [
          el("p", { class: "exam-kicker", text: u.no + "단원" }),
          el("p", { class: "exam-title", text: u.title }),
          el("p", { class: "exam-best" }, [
            el("span", { class: "pill-score" + (pass ? " is-pass" : ""), text: rec.attempts ? (rec.best || 0) + "점" : "미응시" }),
            el("span", { text: pass ? "통과" : (rec.attempts ? "다시 도전" : "10문항") })
          ])
        ]),
        btn(rec.best ? "다시" : "시작", function () { startExam(u.id); }, "btn-primary btn-small")
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }
  function startExam(unitId) {
    var f = D.unitOf(unitId);
    if (!f) return;
    stopTimer();
    var problems = D.set(f.unit, 10);
    problems.forEach(function (p) { p.unit = unitId; });
    UI.grade = f.grade.g;
    get().grade = f.grade.g;
    get().unit[f.grade.g] = unitId;
    UI.unitId = unitId;
    S = { mode: "exam", unitId: unitId, problems: problems, idx: 0, correct: 0, results: [], answered: false, picked: null, cur: problems[0] };
    UI.tab = "exam";
    UI.screen = "examRun";
    save();
    render();
  }
  function viewExamRun() {
    var u = unitOf(S.unitId);
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "subbar" }, [
      el("button", { class: "back-btn", type: "button", on: { click: function () { go("exam"); } } },
        [el("span", { html: ico("close") }), el("span", { text: "그만두기" })]),
      el("span", { class: "pager", text: (S.idx + 1) + " / " + S.problems.length })
    ]));
    wrap.appendChild(el("div", { class: "exam-progress" }, [
      bar(pct(S.idx, S.problems.length), "line"),
      el("p", { class: "exam-sub", text: u.title + " · 맞힌 문제 " + S.correct })
    ]));
    wrap.appendChild(questionView(S.cur, {
      counter: S.correct + "문제 정답",
      nextLabel: S.idx + 1 < S.problems.length ? "다음 문제" : "결과 보기",
      xp: 0
    }));
    return wrap;
  }
  function finishSession() {
    if (!S) return;
    if (S.mode === "exam") {
      var score = S.correct * 10;
      var rec = unitRec(S.unitId);
      rec.best = Math.max(rec.best || 0, score);
      rec.attempts = (rec.attempts || 0) + 1;
      S.score = score;
      addXp(Math.round(score * 0.3));
      save();
      UI.screen = "examResult";
    } else if (S.mode === "quiz") {
      UI.screen = "quizResult";
    } else if (S.mode === "wrong") {
      UI.screen = "wrongResult";
    }
    setMemo(false);
    render();
    scrollTop();
  }
  function viewExamResult() {
    var u = unitOf(S.unitId), score = S.score || 0, pass = score >= 80;
    var wrongList = S.problems.filter(function (p, i) { return S.results[i] === false; });
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "result-card" + (pass ? " is-pass" : "") }, [
      el("p", { class: "result-label", text: u.title + " · 단원평가" }),
      el("p", { class: "result-score", text: score + "점" }),
      el("p", { class: "result-copy", text: pass ? "80점을 넘었어요. 통과입니다! 🎉" : "80점까지 " + (80 - score) + "점 남았어요. 오답노트로 다시 잡아 봐요." }),
      el("div", { class: "result-actions" }, [
        btn("다시 풀기", function () { startExam(S.unitId); }, "btn-primary"),
        btn("오답노트 보기", function () { go("progress"); }, "btn-ghost")
      ])
    ]));
    if (wrongList.length) {
      wrap.appendChild(sectionHead("틀린 문제 " + wrongList.length + "개", "오답노트에 저장했어요"));
      var box = el("div", { class: "wrong-mini" });
      wrongList.forEach(function (p) {
        box.appendChild(el("div", { class: "wrong-mini-row" }, [
          el("p", { class: "wm-q", text: p.q }),
          graphBlock(p.graph, "is-small"),
          el("p", { class: "wm-a", text: "정답 " + p.answer })
        ]));
      });
      wrap.appendChild(box);
    } else {
      wrap.appendChild(el("div", { class: "card done-card" }, [
        el("p", { class: "done-title", text: "모두 맞았어요!" }),
        el("p", { class: "card-note", text: "다음 단원으로 넘어가 볼까요?" })
      ]));
    }
    return wrap;
  }

  /* ---------- 3분 연산 ---------- */
  function viewDrillMenu() {
    var g = curGrade();
    var best = get().drillBest[UI.grade] || 0;
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: g.label + " 연산" }),
      el("h1", { class: "day-title", text: "3분 연산 챌린지" }),
      el("p", { class: "day-goal", text: "3분 동안 몇 문제를 맞힐 수 있을까요? 연속 정답은 콤보!" })
    ]));
    wrap.appendChild(el("div", { class: "card drill-card" }, [
      el("div", { class: "drill-top" }, [
        el("span", { class: "drill-ico", html: ico("timer") }),
        el("div", {}, [el("p", { class: "drill-title", text: "3분 챌린지" }), el("p", { class: "drill-sub", text: g.label + " 연산 골고루" })])
      ]),
      el("div", { class: "drill-best" }, [
        el("span", { text: "내 최고 기록" }),
        el("b", { text: best ? best + "문제" : "기록 없음" })
      ]),
      btn("3분 시작", function () { startDrill("challenge", 0); }, "btn-primary btn-wide", { ico: "play" })
    ]));

    wrap.appendChild(el("div", { class: "card drill-card" }, [
      el("div", { class: "drill-top" }, [
        el("span", { class: "drill-ico", html: ico("target") }),
        el("div", {}, [el("p", { class: "drill-title", text: "구구단 집중 훈련" }), el("p", { class: "drill-sub", text: "60초 · 고른 단만" })])
      ]),
      el("div", { class: "dan-grid" }, [0, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) {
        return el("button", {
          class: "dan-btn" + (UI.dan === d ? " is-active" : ""), type: "button", data: { dan: d },
          on: { click: function () { UI.dan = d; startDrill("gugu", d); } }
        }, [el("b", { text: d === 0 ? "전체" : d + "단" })]);
      })),
      el("p", { class: "drill-note", text: "2단부터 차례로, 잘하는 단은 골라서 60초 동안!" })
    ]));
    return wrap;
  }
  function viewDrill() {
    var wrap = el("div", { class: "view drill-run" });
    var left = Math.max(0, S.endsAt - Date.now());
    wrap.appendChild(el("div", { class: "drill-hud" }, [
      el("div", { class: "hud-timer" }, [
        el("span", { class: "hud-label", text: "남은 시간" }),
        el("b", { id: "drillTimer", text: fmtClock(left) })
      ]),
      el("div", { class: "hud-score" }, [
        el("span", { class: "hud-label", text: "정답" }),
        el("b", { id: "drillScore", text: String(S.correct) })
      ]),
      el("div", { class: "hud-combo" + (S.combo > 1 ? " is-hot" : "") }, [
        el("span", { class: "hud-label", text: "콤보" }),
        el("b", { id: "drillCombo", text: "×" + Math.max(1, S.combo) })
      ])
    ]));
    wrap.appendChild(el("div", { class: "bar line drill-bar" }, [el("i", { id: "drillBar", style: { width: pct(left, S.seconds * 1000) + "%" } })]));
    wrap.appendChild(questionView(S.cur, { counter: S.mode === "gugu" ? "구구단" : "3분 챌린지", xp: 2, drill: true }));
    return wrap;
  }
  function viewDrillResult() {
    var acc = S.total ? Math.round(S.correct / S.total * 100) : 0;
    var isBest = S.isBest;
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "result-card" }, [
      el("p", { class: "result-label", text: S.mode === "gugu" ? "구구단 집중 훈련" : "3분 연산 챌린지" }),
      el("p", { class: "result-score", text: S.correct + "문제" }),
      el("p", { class: "result-copy", text: "정답률 " + acc + "% · 최고 콤보 ×" + Math.max(1, S.maxCombo) + (isBest ? " · 최고 기록 갱신! 🎉" : "") }),
      el("div", { class: "result-actions" }, [
        btn("한 번 더", function () { startDrill(S.mode === "gugu" ? "gugu" : "challenge", S.dan || 0); }, "btn-primary"),
        btn("다른 연산", function () { go("drill"); }, "btn-ghost")
      ])
    ]));
    wrap.appendChild(sectionHead("이번 기록", "콤보가 이어지면 더 재미있어요"));
    wrap.appendChild(el("div", { class: "card stat-card" }, [
      el("div", { class: "stat" }, [el("b", { text: String(S.total) }), el("span", { text: "푼 문제" })]),
      el("div", { class: "stat" }, [el("b", { text: acc + "%" }), el("span", { text: "정답률" })]),
      el("div", { class: "stat" }, [el("b", { text: "×" + Math.max(1, S.maxCombo) }), el("span", { text: "최고 콤보" })])
    ]));
    return wrap;
  }
  var timerId = null;
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function startDrill(kind, dan) {
    stopTimer();
    var seconds = kind === "gugu" ? 60 : 180;
    S = {
      mode: kind === "gugu" ? "gugu" : "challenge", grade: UI.grade, dan: dan || 0,
      seconds: seconds, endsAt: Date.now() + seconds * 1000,
      idx: 0, correct: 0, total: 0, combo: 0, maxCombo: 0,
      answered: false, picked: null, cur: null, streak: 0
    };
    UI.tab = "drill";
    UI.screen = "drill";
    UI.dan = dan || 0;
    S.cur = nextDrillProblem();
    render();
    timerId = setInterval(function () {
      if (!S) { stopTimer(); return; }
      var left = Math.max(0, S.endsAt - Date.now());
      var t = document.getElementById("drillTimer");
      var b = document.getElementById("drillBar");
      if (t) t.textContent = fmtClock(left);
      if (b) b.style.width = pct(left, S.seconds * 1000) + "%";
      if (left <= 0) finishDrill();
    }, 200);
  }
  function nextDrillProblem() {
    var p = S.mode === "gugu" ? D.gugudan(S.dan) : D.drill(S.grade);
    if (!p) p = D.gugudan(S.dan);
    p.unit = "drill";
    return p;
  }
  function drillPick(val) {
    if (!S || S.mode !== "gugu" && S.mode !== "challenge") return;
    if (S.answered) return;
    var p = S.cur, ok = String(val) === String(p.answer);
    S.answered = true;
    S.picked = val;
    S.total++;
    if (ok) {
      S.correct++;
      S.combo++;
      S.maxCombo = Math.max(S.maxCombo, S.combo);
    } else {
      S.combo = 0;
    }
    render();
    setTimeout(function () {
      if (!S || UI.screen !== "drill") return;
      S.cur = nextDrillProblem();
      S.answered = false;
      S.picked = null;
      render();
    }, 320);
  }
  function finishDrill() {
    if (!S) return;
    stopTimer();
    var g = S.grade;
    var bestMap = S.mode === "gugu" ? get().guguBest : get().drillBest;
    var key = S.mode === "gugu" ? String(S.dan || "all") : String(g);
    var prev = Number(bestMap[key]) || 0;
    S.isBest = S.correct > prev;
    if (S.isBest) bestMap[key] = S.correct;
    addXp(S.correct * 2);
    save();
    UI.screen = "drillResult";
    setMemo(false);
    render();
    scrollTop();
  }

  /* ---------- 진도·오답노트 ---------- */
  function viewProgress() {
    var wrap = el("div", { class: "view" });
    var st = get();
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: "총 " + st.xp + " XP" }),
      el("h1", { class: "day-title", text: "진도와 오답노트" })
    ]));
    wrap.appendChild(el("div", { class: "stat-card card" }, [
      el("div", { class: "stat" }, [el("b", { text: st.xp + " XP" }), el("span", { text: "모은 XP" })]),
      el("div", { class: "stat" }, [el("b", { text: st.streak.count + "일" }), el("span", { text: "연속 학습" })]),
      el("div", { class: "stat" }, [el("b", { text: st.streak.best + "일" }), el("span", { text: "최고 기록" })])
    ]));

    wrap.appendChild(sectionHead("학년별 달성률", "개념 20 + 문제 40 + 평가 40"));
    var rows = el("div", { class: "grade-rows" });
    D.groups.forEach(function (gg) {
      var r = gradeRate(gg.g);
      rows.appendChild(el("button", {
        class: "grade-row" + (String(gg.g) === String(UI.grade) ? " is-now" : ""), type: "button",
        on: { click: function () { setGrade(gg.g); go("learn"); } }
      }, [el("span", { class: "grade-row-label", text: gg.course ? "자연수" : gg.label }), bar(r, "mini"), el("em", { text: r + "%" })]));
    });
    wrap.appendChild(rows);

    wrap.appendChild(sectionHead(curGrade().course ? curGrade().label + " 코스 진도" : "이번 학년 단원 진도", curGrade().label));
    var list = el("div", { class: "mini-units" });
    curGrade().units.forEach(function (u) {
      var r = unitRate(u.id);
      list.appendChild(el("button", {
        class: "mini-unit", type: "button", on: { click: function () { openUnit(u.id); } }
      }, [
        el("span", { class: "mini-emoji", text: u.emoji }),
        el("span", { class: "mini-body" }, [el("span", { class: "mini-title", text: u.title }), bar(r, "mini")]),
        el("em", { text: r + "%" })
      ]));
    });
    wrap.appendChild(list);

    wrap.appendChild(sectionHead("오답노트", st.wrong.length ? st.wrong.length + "문제가 기다리고 있어요" : "틀린 문제가 자동으로 모여요"));
    if (!st.wrong.length) {
      wrap.appendChild(el("div", { class: "card empty-card" }, [
        el("p", { class: "done-title", text: "아직 오답이 없어요" }),
        el("p", { class: "card-note", text: "문제를 풀다 틀리면 이곳에 차곡차곡 쌓여요." })
      ]));
    } else {
      wrap.appendChild(btn("오답 " + st.wrong.length + "문제 다시 풀기", function () { startWrong(); }, "btn-primary btn-wide", { ico: "play" }));
      var box = el("div", { class: "wrong-list" });
      st.wrong.slice(0, 12).forEach(function (w) {
        var u = D.unitOf(w.unit);
        box.appendChild(el("div", { class: "wrong-row" }, [
          el("p", { class: "wrong-unit", text: u ? u.grade.label + " · " + u.unit.title : "문제" }),
          el("p", { class: "wrong-q", text: w.q }),
          graphBlock(w.graph, "is-small"),
          el("p", { class: "wrong-answer", text: "정답 " + w.answer })
        ]));
      });
      wrap.appendChild(box);
    }
    return wrap;
  }
  function startWrong() {
    var items = get().wrong.slice(0, 20).map(function (w) {
      return {
        kind: w.kind === "ox" ? "ox" : (w.kind === "word" ? "word" : "gen"),
        q: w.q, sub: w.sub || "오답 다시 풀기", answer: w.answer, choices: shuffle(w.choices.slice()),
        steps: w.steps.slice(), formula: w.formula || "", unit: w.unit, graph: w.graph || null
      };
    });
    if (!items.length) { toast("오답노트가 비어 있어요."); return; }
    stopTimer();
    S = { mode: "wrong", unitId: items[0].unit, problems: items, idx: 0, correct: 0, answered: false, picked: null, cur: items[0] };
    UI.tab = "progress";
    UI.screen = "wrongRun";
    render();
  }
  function viewWrongRun() {
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "subbar" }, [
      el("button", { class: "back-btn", type: "button", on: { click: function () { go("progress"); } } },
        [el("span", { html: ico("close") }), el("span", { text: "오답노트" })]),
      el("span", { class: "pager", text: (S.idx + 1) + " / " + S.problems.length })
    ]));
    wrap.appendChild(el("div", { class: "quiz-head" }, [
      el("p", { class: "eyebrow", text: "다시 도전" }),
      el("p", { class: "quiz-hint", text: "맞히면 오답노트에서 사라져요." })
    ]));
    wrap.appendChild(questionView(S.cur, {
      counter: S.correct + "문제 통과",
      nextLabel: S.idx + 1 < S.problems.length ? "다음 문제" : "결과 보기", xp: 10
    }));
    return wrap;
  }
  /* ---------- 렌더 ---------- */
  function renderMain() {
    var main = roots.main;
    clear(main);
    var view = null;
    switch (UI.screen) {
      case "home": view = viewHome(); break;
      case "learn": view = viewLearn(); break;
      case "unit": view = viewUnit(); break;
      case "solve": view = S ? viewSolve() : viewLearn(); break;
      case "quiz": view = S ? viewQuiz() : viewLearn(); break;
      case "quizResult": view = S ? viewQuizResult() : viewLearn(); break;
      case "exam": view = viewExam(); break;
      case "examRun": view = S ? viewExamRun() : viewExam(); break;
      case "examResult": view = S ? viewExamResult() : viewExam(); break;
      case "drillMenu": view = viewDrillMenu(); break;
      case "drill": view = S ? viewDrill() : viewDrillMenu(); break;
      case "drillResult": view = S ? viewDrillResult() : viewDrillMenu(); break;
      case "progress": view = viewProgress(); break;
      case "wrongRun": view = S ? viewWrongRun() : viewProgress(); break;
      case "wrongResult": view = viewWrongResult(); break;
      default: view = viewHome();
    }
    main.appendChild(view);
    document.body.setAttribute("data-screen", UI.screen);
  }
  function viewWrongResult() {
    var left = get().wrong.length;
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "result-card" }, [
      el("p", { class: "result-label", text: "오답 다시 풀기" }),
      el("p", { class: "result-score", text: S.correct + " / " + S.problems.length }),
      el("p", { class: "result-copy", text: left ? "오답노트에 " + left + "문제가 남았어요." : "오답노트를 모두 비웠어요! 🎉" }),
      el("div", { class: "result-actions" }, [
        btn("진도 보기", function () { go("progress"); }, "btn-primary"),
        left ? btn("한 번 더", function () { startWrong(); }, "btn-ghost") : null
      ])
    ]));
    return wrap;
  }
  function render() {
    if (!roots.top) {
      roots.top = document.getElementById("topbar");
      roots.main = document.getElementById("main");
      roots.tab = document.getElementById("tabbar");
    }
    renderTop();
    renderMain();
    renderTab();
    if (UI.screen === "drill") startTimerIfNeeded();
  }
  function startTimerIfNeeded() {
    if (timerId || !S) return;
    // 새로 그려진 화면에 타이머 값만 다시 붙입니다.
    var left = Math.max(0, S.endsAt - Date.now());
    var t = document.getElementById("drillTimer");
    if (t) t.textContent = fmtClock(left);
  }

  /* ---------- 계산 메모장 ---------- */
  var memo = { canvas: null, ctx: null, drawing: false, last: null };
  function setMemo(on) {
    UI.memo = !!on;
    var box = document.getElementById("memo");
    if (!box) return;
    box.hidden = !UI.memo;
    document.body.classList.toggle("memo-open", UI.memo);
    if (UI.memo) { memoResize(true); }
    var b = document.querySelector(".memo-btn span:last-child");
    if (b) b.textContent = UI.memo ? "메모장 접기" : "계산 메모장";
  }
  function memoResize(clearIt) {
    var c = memo.canvas;
    if (!c) return;
    var r = c.getBoundingClientRect();
    if (!r.width) return;
    var dpr = global.devicePixelRatio || 1;
    var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (c.width === w && c.height === h && !clearIt) return;
    c.width = w;
    c.height = h;
    var ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1f2937";
    memo.ctx = ctx;
    if (clearIt) ctx.clearRect(0, 0, r.width, r.height);
  }
  function memoPos(e) {
    var r = memo.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function memoInit() {
    var box = document.getElementById("memo");
    if (!box) return;
    memo.canvas = document.getElementById("memoCanvas");
    memo.ctx = memo.canvas.getContext("2d");
    var clearBtn = document.getElementById("memoClear");
    var closeBtn = document.getElementById("memoClose");
    if (clearBtn) clearBtn.addEventListener("click", function () {
      var r = memo.canvas.getBoundingClientRect();
      memo.ctx.clearRect(0, 0, r.width, r.height);
    });
    if (closeBtn) closeBtn.addEventListener("click", function () { setMemo(false); render(); });
    memo.canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      memo.drawing = true;
      memo.last = memoPos(e);
      try { memo.canvas.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      memoDot(memo.last);
    });
    memo.canvas.addEventListener("pointermove", function (e) {
      if (!memo.drawing) return;
      e.preventDefault();
      var p = memoPos(e);
      memoLine(memo.last, p);
      memo.last = p;
    });
    function end(e) {
      if (!memo.drawing) return;
      memo.drawing = false;
      memo.last = null;
    }
    memo.canvas.addEventListener("pointerup", end);
    memo.canvas.addEventListener("pointercancel", end);
    memo.canvas.addEventListener("pointerleave", end);
    global.addEventListener("resize", function () { if (UI.memo) memoResize(false); });
  }
  function memoDot(p) {
    var ctx = memo.ctx;
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.7, 0, Math.PI * 2);
    ctx.fillStyle = "#1f2937";
    ctx.fill();
  }
  function memoLine(a, b) {
    var ctx = memo.ctx;
    if (!ctx || !a) return;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  /* ---------- 시작 ---------- */
  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    try {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(function () { /* 오프라인은 덤 */ });
    } catch (e) { /* 무시 */ }
  }
  function boot() {
    load();
    UI.grade = get().grade;
    UI.level = get().level || "basic";
    UI.dan = 0;
    var g = curGrade();
    var uid = get().unit[UI.grade] || g.units[0].id;
    UI.unitId = uid;
    UI.screen = "home";
    render();
    memoInit();
    registerSW();
    global.KingMath = {
      version: "kingmath-v1",
      data: D, quiz: QZ,
      state: function () { return get(); },
      ui: UI,
      go: go, setGrade: setGrade, openUnit: openUnit, openCourse: openCourse,
      startPractice: startPractice, startExam: startExam, startQuiz: startQuiz,
      startDrill: startDrill, startWrong: startWrong,
      courses: D.courses,
      setMemo: setMemo, render: render,
      pick: function (v) { pickChoice(v); },
      current: function () { return S ? S.cur : null; },
      session: function () { return S; }
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : globalThis);
