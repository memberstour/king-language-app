/* 킹링고 입문 · 킹한자 — 공통 학습 엔진
 * DOM + Web Speech + HTML5 canvas. APP_DATA만 바꾸면 두 앱이 함께 동작합니다.
 */
(function (global) {
  "use strict";

  var D = global.APP_DATA;
  var KEY = D.storageKey;

  /* ---------- 날짜·계산 ---------- */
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
    var d = parseKey(k);
    d.setDate(d.getDate() + n);
    return dateKey(d);
  }
  function diffDays(a, b) {
    if (!a || !b) return null;
    return Math.round((parseKey(b).getTime() - parseKey(a).getTime()) / 86400000);
  }
  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function percent(a, b) { return b ? clamp(Math.round((a / b) * 100), 0, 100) : 0; }

  /* ---------- 저장 ---------- */
  var state = null;
  function defaults() {
    return {
      version: 1,
      lang: D.courses[0].code,
      unit: 1,
      xp: 0,
      daily: {},
      streak: { count: 0, best: 0, last: null },
      progress: {},
      mastered: {},
      prefs: {
        sound: true, slow: false, guide: true, gridMode: "ta",
        pen: { width: 9, color: "#1f2937", tool: "pen" },
        rounds: {}, orderNums: true,
        letter: 0, char: 0, tone: -1
      }
    };
  }
  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }
  function normalize(st) {
    var d = defaults();
    if (!isObj(st)) st = d;
    var codes = D.courses.map(function (c) { return c.code; });
    if (codes.indexOf(st.lang) < 0) st.lang = d.lang;
    var us = courseOf(st.lang).units;
    st.unit = clamp(Math.floor(Number(st.unit) || 1), 1, us.length);
    st.xp = Math.max(0, Math.floor(Number(st.xp) || 0));
    if (!isObj(st.streak)) st.streak = d.streak;
    st.streak.count = Math.max(0, Math.floor(Number(st.streak.count) || 0));
    st.streak.best = Math.max(0, Math.floor(Number(st.streak.best) || 0));
    if (typeof st.streak.last !== "string") st.streak.last = null;
    if (!isObj(st.progress)) st.progress = {};
    if (!isObj(st.mastered)) st.mastered = {};
    if (!isObj(st.daily)) st.daily = {};
    if (!isObj(st.prefs)) st.prefs = d.prefs;
    if (typeof st.prefs.sound !== "boolean") st.prefs.sound = true;
    if (typeof st.prefs.slow !== "boolean") st.prefs.slow = false;
    if (typeof st.prefs.guide !== "boolean") st.prefs.guide = true;
    if (!isObj(st.prefs.pen)) st.prefs.pen = d.prefs.pen;
    st.prefs.pen.width = clamp(Math.floor(Number(st.prefs.pen.width) || 9), 2, 24);
    if (typeof st.prefs.pen.color !== "string") st.prefs.pen.color = d.prefs.pen.color;
    if (st.prefs.pen.tool !== "eraser") st.prefs.pen.tool = "pen";
    // 회차 기록은 글자마다 { n: 쓴 횟수(0~5), awarded: XP 지급 여부 } 로 저장합니다.
    if (!isObj(st.prefs.rounds)) st.prefs.rounds = {};
    Object.keys(st.prefs.rounds).forEach(function (k) {
      var v = st.prefs.rounds[k];
      var n = 0;
      var awarded = false;
      if (typeof v === "number") n = v;
      else if (isObj(v)) { n = Number(v.n) || 0; awarded = !!v.awarded; }
      n = clamp(Math.floor(isFinite(n) ? n : 0), 0, ROUNDS_MAX);
      if (n >= ROUNDS_MAX) awarded = true;
      if (n <= 0 && !awarded) delete st.prefs.rounds[k];
      else st.prefs.rounds[k] = { n: n, awarded: awarded };
    });
    if (typeof st.prefs.orderNums !== "boolean") st.prefs.orderNums = true;
    st.prefs.letter = Math.max(0, Math.floor(Number(st.prefs.letter) || 0));
    st.prefs.char = Math.max(0, Math.floor(Number(st.prefs.char) || 0));
    st.prefs.tone = Math.max(-1, Math.floor(isFinite(Number(st.prefs.tone)) ? Number(st.prefs.tone) : -1));
    if (st.prefs.gridMode !== "mi") st.prefs.gridMode = "ta";
    Object.keys(st.daily).forEach(function (k) {
      var v = Number(st.daily[k]);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !isFinite(v) || v <= 0) delete st.daily[k];
      else st.daily[k] = Math.floor(v);
    });
    var cutoff = addDays(dateKey(), -120);
    Object.keys(st.daily).forEach(function (k) { if (k < cutoff) delete st.daily[k]; });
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
    try {
      if (global.localStorage) global.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) { /* 저장 공간이 없어도 동작 */ }
  }

  /* ---------- 코스·단원 ---------- */
  function courseOf(code) {
    for (var i = 0; i < D.courses.length; i++) {
      if (D.courses[i].code === code) return D.courses[i];
    }
    return D.courses[0];
  }
  function course() { return courseOf(get().lang); }
  function unitOf(no) {
    var us = course().units;
    return us[clamp(Math.floor(Number(no) || 1), 1, us.length) - 1];
  }
  function unit() { return unitOf(get().unit); }
  function allItems(c) {
    var out = [];
    (c || course()).units.forEach(function (u) {
      u.items.forEach(function (it) { out.push(it); });
    });
    return out;
  }
  function learnedCount() {
    return course().units.filter(function (u) { return !!(get().progress[u.id] && get().progress[u.id].learned); }).length;
  }
  function markLearned(unitId) {
    var st = get();
    if (!isObj(st.progress[unitId])) st.progress[unitId] = {};
    if (st.progress[unitId].learned) return false;
    st.progress[unitId].learned = true;
    save();
    return true;
  }
  function isMastered(id) { return !!get().mastered[id]; }
  function markMastered(id, on) {
    var st = get();
    if (on === false) delete st.mastered[id];
    else st.mastered[id] = true;
    save();
  }
  function masteredCount(c) {
    var prefix = (c || course()).code + "-";
    return Object.keys(get().mastered).filter(function (k) {
      return k.indexOf(prefix) === 0 && get().mastered[k];
    }).length;
  }
  function addXp(n) {
    var amount = Math.max(0, Math.floor(Number(n) || 0));
    if (!amount) return;
    var st = get();
    var today = dateKey();
    st.xp += amount;
    st.daily[today] = (st.daily[today] || 0) + amount;
    if (st.streak.last !== today) {
      var gap = st.streak.last ? diffDays(st.streak.last, today) : null;
      st.streak.count = gap === 1 ? st.streak.count + 1 : 1;
      st.streak.last = today;
      if (st.streak.count > st.streak.best) st.streak.best = st.streak.count;
    }
    save();
  }
  function streakInfo() {
    var st = get();
    var gap = st.streak.last ? diffDays(st.streak.last, dateKey()) : null;
    return {
      count: gap === 0 || gap === 1 ? st.streak.count : 0,
      best: st.streak.best,
      activeToday: gap === 0
    };
  }
  function todayXp() { return get().daily[dateKey()] || 0; }

  /* ---------- 소리 ---------- */
  var speechOk = !!(global.speechSynthesis && global.SpeechSynthesisUtterance);
  function speak(text, rate, locale) {
    if (!speechOk || !text) return false;
    try {
      global.speechSynthesis.cancel();
      var u = new global.SpeechSynthesisUtterance(String(text));
      u.lang = locale || course().locale;
      u.rate = rate || 0.9;
      global.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function speakItem(it, slow) {
    var text = D.mode === "hanja" ? (it.read || it.text) : it.text;
    var rate = slow ? (course().rate && course().rate.slow) || 0.6 : (course().rate && course().rate.normal) || 0.9;
    return speak(text, rate, D.mode === "hanja" ? "ko-KR" : course().locale);
  }

  /* ---------- DOM ---------- */
  function el(tag, props, children) {
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === null || typeof v === "undefined" || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = String(v);
        else if (k === "html") node.innerHTML = v;
        else if (k === "on") {
          Object.keys(v).forEach(function (ev) { node.addEventListener(ev, v[ev]); });
        } else if (k === "style") node.setAttribute("style", v);
        else if (k === "dataset") {
          Object.keys(v).forEach(function (dk) { node.setAttribute("data-" + dk, String(v[dk])); });
        } else node.setAttribute(k, v === true ? "" : String(v));
      });
    }
    appendChildren(node, children);
    return node;
  }
  function appendChildren(node, children) {
    if (children === null || typeof children === "undefined" || children === false) return;
    if (Array.isArray(children)) { children.forEach(function (c) { appendChildren(node, c); }); return; }
    if (typeof children === "string" || typeof children === "number") {
      node.appendChild(document.createTextNode(String(children)));
      return;
    }
    node.appendChild(children);
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function ico(name) {
    var paths = {
      speaker: '<path d="M4 10v4h3.5L13 18V6L7.5 10H4Z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/>',
      slow: '<path d="M4 17h9a4 4 0 0 0 0-8H8"/><path d="M4 13h7"/><path d="M17 7l3-3"/>',
      check: '<path d="M5 12.5 10 17l9-10"/>',
      home: '<path d="M4 11 12 4l8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/>',
      pen: '<path d="M4 20l4-1 10-10-3-3L5 16l-1 4Z"/><path d="M14 6l3 3"/>',
      cards: '<rect x="3.5" y="6.5" width="12" height="14" rx="2.5"/><path d="M8 4.2h9.5A2.5 2.5 0 0 1 20 6.7V16"/>',
      quiz: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.2 2.4c-.7.3-1 .9-1 1.6"/><path d="M12 17h.01"/>',
      flame: '<path d="M12 3s5 4.2 5 8.4A5 5 0 0 1 7 11.4C7 7.2 12 3 12 3Z"/>',
      bolt: '<path d="M13 3 5 14h5l-1 7 8-11h-5l1-7Z"/>',
      undo: '<path d="M9 7 5 11l4 4"/><path d="M5 11h8a5 5 0 0 1 0 10"/>',
      eraser: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
      play: '<path d="M8 5.4v13.2L19 12 8 5.4Z"/>',
      order: '<path d="M4 6h2.2"/><path d="M4 12h2.2"/><path d="M4 18h2.2"/><path d="M10 6h10"/><path d="M10 12h10"/><path d="M10 18h10"/>',
      trash: '<path d="M5 7h14"/><path d="M9 7V5h6v2"/><path d="M7 7l1 12h8l1-12"/>',
      back: '<path d="M15 5l-7 7 7 7"/>',
      chevron: '<path d="M9 5l7 7-7 7"/>',
      grid: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16"/><path d="M4 12h16"/>',
      printer: '<path d="M7 8V4.5h10V8"/><path d="M7 17H5.4A1.4 1.4 0 0 1 4 15.6v-5.2A1.4 1.4 0 0 1 5.4 9h13.2A1.4 1.4 0 0 1 20 10.4v5.2A1.4 1.4 0 0 1 18.6 17H17"/><path d="M7 13.5h10V21H7z"/><path d="M16.6 11.5h.01"/>'
    };
    return el("span", { class: "ico", html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || "") + "</svg>" });
  }
  function button(label, onClick, cls) {
    return el("button", { class: "btn " + (cls || ""), type: "button", on: { click: onClick } }, [label]);
  }

  /* ---------- 쓰기 연습장 ---------- */
  var PAD_STROKES = {};
  var ROUNDS_MAX = 5;
  var ROUND_XP = 5;
  var ORDER = global.STROKE_ORDER || {};

  function glyphParts(glyph) {
    return (glyph === null || typeof glyph === "undefined" ? "" : String(glyph)).split("");
  }
  // 글자마다 획 순서대로 저장된 중심선을, 여러 글자면 차례대로 이어 붙입니다.
  function orderStrokes(glyph) {
    var parts = glyphParts(glyph);
    var list = [];
    var no = 0;
    for (var i = 0; i < parts.length; i++) {
      var ch = parts[i];
      if (ch === " " || ch === "\u00a0") continue;
      var st = ORDER[ch];
      if (!st || !st.length) return null;
      for (var k = 0; k < st.length; k++) {
        list.push({ part: i, points: st[k], no: ++no });
      }
    }
    return list.length ? list : null;
  }
  // 안내 글자와 획순 그림이 같은 자리에 오도록, 글자마다 중심 x와 글자 크기를 정합니다.
  function padLayout(glyph, s, fsOverride) {
    var parts = glyphParts(glyph);
    if (!parts.length) parts = [""];
    var n = parts.length;
    var fs = fsOverride > 0 ? fsOverride : (n === 1 ? s * 0.72 : Math.min(s * 0.62, (s * 0.9) / n));
    var cell = n === 1 ? fs * 0.9 : Math.min(fs * 1.02, (s * 0.9) / n);
    var out = [];
    for (var i = 0; i < n; i++) {
      out.push({ ch: parts[i], cx: s / 2 + (i - (n - 1) / 2) * cell, cy: s / 2, fs: fs });
    }
    return out;
  }
  function roundOf(glyph) {
    var st = get();
    var key = String(glyph);
    var r = st.prefs.rounds[key];
    if (!isObj(r)) {
      r = { n: 0, awarded: false };
      st.prefs.rounds[key] = r;
    }
    return r;
  }

  function mountPad(host, glyph, mode, opts) {
    opts = opts || {};
    var prefs = get().prefs;
    var strokes = PAD_STROKES[glyph] || (PAD_STROKES[glyph] = []);
    var pen = { width: prefs.pen.width, color: prefs.pen.color };
    var guide = prefs.guide !== false;
    var numbersOn = prefs.orderNums !== false;
    var tool = prefs.pen.tool === "eraser" ? "eraser" : "pen";
    var order = orderStrokes(glyph);
    var round = roundOf(glyph);
    var accent = mode === "hanja" ? "#c0392b" : "#2563eb";
    var anim = null;
    var drawing = false;
    var erasing = false;
    var current = null;
    var ctx = null;

    var canvas = el("canvas", { class: "pad-canvas", "aria-label": "따라 쓰기 연습장" });
    var wrap = el("div", { class: "pad" });

    function dpr() { return Math.min(global.devicePixelRatio || 1, 3); }
    function size() {
      var w = (canvas.clientWidth || canvas.offsetWidth || 0);
      return w > 0 ? w : 320;
    }
    function resize() {
      var s = size();
      var px = Math.round(s * dpr());
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }
      redraw();
    }
    function drawGrid(c, s) {
      c.save();
      c.strokeStyle = mode === "hanja" ? "rgba(239,68,68,0.35)" : "rgba(37,99,235,0.3)";
      c.lineWidth = 1;
      c.setLineDash([6, 5]);
      c.strokeRect(0.5, 0.5, s - 1, s - 1);
      if (mode === "hanja") {
        c.beginPath();
        c.moveTo(s / 2, 0); c.lineTo(s / 2, s);
        c.moveTo(0, s / 2); c.lineTo(s, s / 2);
        if (prefs.gridMode === "mi") {
          c.moveTo(0, 0); c.lineTo(s, s);
          c.moveTo(s, 0); c.lineTo(0, s);
        }
        c.stroke();
      } else {
        c.beginPath();
        c.moveTo(s / 2, 0); c.lineTo(s / 2, s);
        c.moveTo(0, s * 0.5); c.lineTo(s, s * 0.5);
        c.moveTo(0, s * 0.75); c.lineTo(s, s * 0.75);
        c.stroke();
      }
      c.restore();
    }
    var FONT_STACK = "'Noto Sans CJK KR','Hiragino Sans','Yu Gothic',system-ui,sans-serif";
    function fontOf(fs) { return "600 " + fs + "px " + FONT_STACK; }
    function charBox(ch) {
      var st = ORDER[ch];
      if (!st) return null;
      var box = { minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9 };
      for (var i = 0; i < st.length; i++) {
        for (var j = 0; j < st[i].length; j++) {
          var pt = st[i][j];
          if (pt[0] < box.minX) box.minX = pt[0];
          if (pt[0] > box.maxX) box.maxX = pt[0];
          if (pt[1] < box.minY) box.minY = pt[1];
          if (pt[1] > box.maxY) box.maxY = pt[1];
        }
      }
      return box;
    }
    // 안내 글자의 실제 잉크 상자를 재서, 획순 좌표(0~100 칸)를 그 위에 정확히 얹습니다.
    function partMetrics(c, part, baseY) {
      var met = {
        asc: part.fs * 0.72, desc: part.fs * 0.16,
        left: part.fs * 0.32, right: part.fs * 0.32
      };
      c.save();
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      c.font = fontOf(part.fs);
      try {
        var m = c.measureText(part.ch);
        var asc = Number(m.actualBoundingBoxAscent);
        var desc = Number(m.actualBoundingBoxDescent);
        var left = Number(m.actualBoundingBoxLeft);
        var right = Number(m.actualBoundingBoxRight);
        if (isFinite(asc) && asc > 0) met.asc = asc;
        if (isFinite(desc)) met.desc = desc;
        if (isFinite(left) && left >= 0) met.left = left;
        if (isFinite(right) && right >= 0) met.right = right;
      } catch (e) { /* 글자 크기를 재지 못하면 기본값으로 */ }
      c.restore();
      met.width = met.left + met.right;
      met.baseline = baseY > 0 ? baseY : part.cy + (met.asc - met.desc) / 2;
      var box = charBox(part.ch) || { minX: 0, maxX: 100, minY: 0, maxY: 100 };
      var sx = met.width / Math.max(1, box.maxX - box.minX);
      var sy = (met.asc + met.desc) / Math.max(1, box.maxY - box.minY);
      if (!isFinite(sx) || sx <= 0) sx = sy;
      if (!isFinite(sy) || sy <= 0) sy = sx;
      if (sx > sy * 1.35) sx = sy * 1.35;
      if (sy > sx * 1.35) sy = sx * 1.35;
      met.sx = sx;
      met.sy = sy;
      met.box = box;
      met.x0 = part.cx - met.left;
      met.y0 = met.baseline - met.asc;
      return met;
    }
    // 입문 연습장은 글자 아래를 종이 기준선(0.75s)에 앉히고, 엑스하이트를 0.5s 선에 맞춥니다.
    function letterFontSize(c, s) {
      var xh = 0;
      try {
        c.font = fontOf(100);
        xh = Number(c.measureText("x").actualBoundingBoxAscent) || 0;
      } catch (e) { xh = 0; }
      if (!(xh > 0)) xh = 52;
      return clamp((s * 0.25) * 100 / xh, s * 0.18, s * 0.56);
    }
    function padRows(c, s) {
      var lay = padLayout(glyph, s, mode === "hanja" ? 0 : letterFontSize(c, s));
      var baseY = mode === "hanja" ? 0 : s * 0.75;
      var out = [];
      for (var i = 0; i < lay.length; i++) {
        out.push({ part: lay[i], met: lay[i].ch === " " ? null : partMetrics(c, lay[i], baseY) });
      }
      return out;
    }
    function posIn(met, pt) {
      return { x: met.x0 + (pt[0] - met.box.minX) * met.sx, y: met.y0 + (pt[1] - met.box.minY) * met.sy };
    }
    function drawGuide(c, s) {
      if (!guide) return;
      var rows = padRows(c, s);
      c.save();
      c.globalAlpha = 0.14;
      c.fillStyle = "#111827";
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        if (!row.met) continue;
        c.font = fontOf(row.part.fs);
        c.fillText(row.part.ch, row.part.cx, row.met.baseline);
      }
      c.restore();
    }
    function strokePath(c, pts) {
      if (!pts.length) return;
      c.beginPath();
      c.lineCap = "round";
      c.lineJoin = "round";
      c.lineWidth = pen.width;
      c.strokeStyle = pen.color;
      c.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 1) {
        c.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
      } else {
        for (var i = 1; i < pts.length - 1; i++) {
          var mx = (pts[i].x + pts[i + 1].x) / 2;
          var my = (pts[i].y + pts[i + 1].y) / 2;
          c.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        var last = pts[pts.length - 1];
        c.lineTo(last.x, last.y);
      }
      c.stroke();
    }
    /* ---- 획순 안내 그리기 ---- */
    var ITEM_MS = 380;
    var GAP_MS = 130;
    function cumLen(pts) {
      var acc = [0];
      for (var i = 1; i < pts.length; i++) {
        var dx = pts[i].x - pts[i - 1].x;
        var dy = pts[i].y - pts[i - 1].y;
        acc.push(acc[i - 1] + Math.sqrt(dx * dx + dy * dy));
      }
      return acc;
    }
    function partOf(pts, acc, frac) {
      var total = acc[acc.length - 1];
      if (total <= 0) return pts[pts.length - 1];
      var want = total * clamp(frac, 0, 1);
      for (var i = 1; i < pts.length; i++) {
        if (acc[i] >= want) {
          var seg = acc[i] - acc[i - 1];
          var t = seg > 0 ? (want - acc[i - 1]) / seg : 0;
          return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
        }
      }
      return pts[pts.length - 1];
    }
    function sliceTo(pts, acc, frac) {
      var total = acc[acc.length - 1];
      if (total <= 0) return pts.slice(0, 1);
      var want = total * clamp(frac, 0, 1);
      var out = [pts[0]];
      for (var i = 1; i < pts.length; i++) {
        if (acc[i] < want) { out.push(pts[i]); continue; }
        var seg = acc[i] - acc[i - 1];
        var t = seg > 0 ? (want - acc[i - 1]) / seg : 0;
        out.push({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t });
        break;
      }
      return out;
    }
    function paintOrder(c, pts, width, color) {
      if (pts.length < 1) return;
      c.beginPath();
      c.lineCap = "round";
      c.lineJoin = "round";
      c.lineWidth = width;
      c.strokeStyle = color;
      c.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
      c.stroke();
    }
    function drawNumbers(c, rows) {
      // 획이 많은 글자는 번호를 작게, 흰 테두리 숫자로 그려 획을 가리지 않게 합니다.
      var dense = order.length > 12;
      c.save();
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (var k = 0; k < order.length; k++) {
        var st = order[k];
        var row = rows[st.part];
        if (!row || !row.met) continue;
        var met = row.met;
        var p0 = posIn(met, st.points[0]);
        var p1 = posIn(met, st.points[st.points.length > 1 ? 1 : 0]);
        var rad = dense
          ? clamp(row.part.fs * 0.036, 4.4, 6.6)
          : clamp(row.part.fs * 0.055, 6.5, 9.5);
        if (dense) {
          c.globalAlpha = 0.95;
          c.font = "800 " + Math.round(rad * 1.75) + "px -apple-system, system-ui, sans-serif";
          c.lineWidth = 2.6;
          c.strokeStyle = "rgba(255,255,255,0.92)";
          c.strokeText(String(st.no), p0.x, p0.y + 0.4);
          c.globalAlpha = 0.85;
          c.fillStyle = accent;
          c.fillText(String(st.no), p0.x, p0.y + 0.4);
        } else {
          c.globalAlpha = 0.82;
          c.fillStyle = "#ffffff";
          c.beginPath(); c.arc(p0.x, p0.y, rad, 0, Math.PI * 2); c.fill();
          c.globalAlpha = 0.45;
          c.strokeStyle = accent;
          c.lineWidth = 1.4;
          c.stroke();
          c.globalAlpha = 0.78;
          c.fillStyle = accent;
          c.font = "700 " + Math.round(rad * 1.15) + "px -apple-system, system-ui, sans-serif";
          c.fillText(String(st.no), p0.x, p0.y + 0.4);
        }
        var dx = p1.x - p0.x, dy = p1.y - p0.y;
        var len = Math.sqrt(dx * dx + dy * dy);
        if (len > 1) {
          var ux = dx / len, uy = dy / len;
          var arw = dense ? 5 : 8;
          var ax = p0.x + ux * (rad + 5), ay = p0.y + uy * (rad + 5);
          var bx = ax + ux * arw, by = ay + uy * arw;
          c.globalAlpha = dense ? 0.26 : 0.4;
          c.strokeStyle = accent;
          c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
          c.beginPath();
          c.moveTo(bx + ux * 3.2, by + uy * 3.2);
          c.lineTo(bx - uy * 2.4, by + ux * 2.4);
          c.lineTo(bx + uy * 2.4, by - ux * 2.4);
          c.closePath();
          c.fillStyle = accent;
          c.fill();
        }
      }
      c.restore();
    }
    function drawAnim(c, rows) {
      if (!anim || !order) return;
      var tip = null;
      c.save();
      for (var k = 0; k < order.length; k++) {
        var st = order[k];
        var row = rows[st.part];
        if (!row || !row.met) continue;
        var start = k * (ITEM_MS + GAP_MS);
        var t = ((anim.elapsed || 0) - start) / ITEM_MS;
        if (t <= 0) break;
        var frac = clamp(t, 0, 1);
        var pts = [];
        for (var i = 0; i < st.points.length; i++) pts.push(posIn(row.met, st.points[i]));
        var acc = cumLen(pts);
        var shown = sliceTo(pts, acc, frac);
        var width = clamp(row.part.fs * 0.036, 2.5, 7);
        c.globalAlpha = 0.55;
        paintOrder(c, shown, width + 4, "#ffffff");
        c.globalAlpha = 0.92;
        paintOrder(c, shown, width, accent);
        if (t < 1) tip = partOf(pts, acc, frac);
      }
      c.restore();
      if (tip) {
        c.save();
        c.globalAlpha = 0.85;
        c.fillStyle = accent;
        c.beginPath(); c.arc(tip.x, tip.y, 4.5, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }
    function redraw() {
      if (!canvas.getContext) return;
      var c = canvas.getContext("2d");
      if (!c) return;
      ctx = c;
      var s = canvas.width / dpr();
      // 화면 배율과 상관없이 CSS 픽셀 단위로 그리도록 한 번만 확대해 둡니다.
      c.setTransform(dpr(), 0, 0, dpr(), 0, 0);
      c.clearRect(0, 0, s, s);
      drawGrid(c, s);
      drawGuide(c, s);
      var saved = pen.width; var savedColor = pen.color;
      strokes.forEach(function (pts) {
        pen.width = pts.width || saved; pen.color = pts.color || savedColor;
        strokePath(c, pts.points || pts);
      });
      pen.width = saved; pen.color = savedColor;
      if (order) {
        var rows = padRows(c, s);
        if (anim) drawAnim(c, rows);
        if (numbersOn) drawNumbers(c, rows);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    function point(e) {
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: size(), height: size() };
      var x = (e.clientX || 0) - rect.left;
      var y = (e.clientY || 0) - rect.top;
      var s = size();
      return { x: clamp(x, 0, s), y: clamp(y, 0, s) };
    }
    function segDist(px, py, ax, ay, bx, by) {
      var dx = bx - ax, dy = by - ay;
      var len2 = dx * dx + dy * dy;
      var t = len2 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
      t = clamp(t, 0, 1);
      var x = ax + dx * t, y = ay + dy * t;
      return Math.sqrt((px - x) * (px - x) + (py - y) * (py - y));
    }
    // 지우개: 닿은 획만 지웁니다. 격자와 안내 글자는 매번 새로 그리므로 지워지지 않습니다.
    function eraseAt(pt) {
      var r = 13;
      var removed = 0;
      for (var i = strokes.length - 1; i >= 0; i--) {
        var st = strokes[i];
        var pts = st.points || st;
        var half = ((st.width || pen.width) / 2) * 0.9;
        var hit = false;
        if (pts.length === 1) {
          hit = segDist(pt.x, pt.y, pts[0].x, pts[0].y, pts[0].x, pts[0].y) <= r + half;
        }
        for (var j = 1; !hit && j < pts.length; j++) {
          if (segDist(pt.x, pt.y, pts[j - 1].x, pts[j - 1].y, pts[j].x, pts[j].y) <= r + half) hit = true;
        }
        if (hit) { strokes.splice(i, 1); removed += 1; }
      }
      if (removed) { redraw(); save(); }
      return removed;
    }
    function touches(e) {
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      return evs && evs.length ? evs : [e];
    }
    function down(e) {
      if (e.preventDefault) e.preventDefault();
      if (anim) { anim = null; syncOrderBtn(); } // 획순 그림은 쓰기 시작하면 지웁니다
      if (tool === "eraser") {
        erasing = true;
        eraseAt(point(e));
        return;
      }
      drawing = true;
      current = { points: [point(e)], width: pen.width, color: pen.color };
      strokes.push(current);
      redraw();
    }
    function move(e) {
      if (tool === "eraser") {
        if (!erasing) return;
        if (e.preventDefault) e.preventDefault();
        touches(e).forEach(function (ev) { eraseAt(point(ev)); });
        return;
      }
      if (!drawing || !current) return;
      if (e.preventDefault) e.preventDefault();
      touches(e).forEach(function (ev) { current.points.push(point(ev)); });
      redraw();
    }
    function up(e) {
      if (e && e.preventDefault) e.preventDefault();
      if (erasing) { erasing = false; save(); return; }
      if (!drawing) return;
      drawing = false;
      current = null;
      save();
    }
    if (canvas.addEventListener) {
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointerleave", up);
      canvas.addEventListener("pointercancel", up);
    }
    if (global.addEventListener) global.addEventListener("resize", resize);

    /* ---- 회차(1/5 ~ 5/5) ---- */
    var dotEls = [];
    var dots = el("div", { class: "round-dots", "aria-hidden": "true" }, (function () {
      var out = [];
      for (var i = 1; i <= ROUNDS_MAX; i++) {
        // 회차는 점으로만 표시합니다(획순 번호와 헷갈리지 않도록 숫자는 넣지 않습니다).
        var d = el("span", { class: "rdot" }, [el("span", { class: "rdot-num", text: String(i) })]);
        d.setAttribute("aria-hidden", "true");
        dotEls.push(d);
        out.push(d);
      }
      return out;
    })());
    var badge = el("span", { class: "round-badge", text: "1 / " + ROUNDS_MAX + "회" });
    var roundStrip = el("div", { class: "round-strip", role: "group", "aria-label": "반복 쓰기 진행" }, [
      el("span", { class: "round-label", text: "쓰기" }), dots, badge
    ]);
    var nextHost = el("div", { class: "round-next" });
    var hintEl = el("p", { class: "pad-hint", text: "" });

    function updateRound() {
      var n = clamp(round.n, 0, ROUNDS_MAX);
      dotEls.forEach(function (d, i) {
        d.classList.toggle("is-done", i < n);
        d.classList.toggle("is-current", i === n && n < ROUNDS_MAX);
      });
      var cur = Math.min(n + 1, ROUNDS_MAX);
      badge.textContent = cur + " / " + ROUNDS_MAX + "회";
      badge.classList.toggle("is-done", n >= ROUNDS_MAX);
      roundStrip.setAttribute("aria-label", "반복 쓰기 " + n + "/" + ROUNDS_MAX + "회 완료");
    }
    function setHint(text) { hintEl.textContent = text; }
    function renderNext(fresh) {
      clear(nextHost);
      var n = clamp(round.n, 0, ROUNDS_MAX);
      if (n >= ROUNDS_MAX) {
        nextHost.appendChild(el("div", { class: "round-done" }, [
          el("span", { class: "round-done-ico" }, [ico("check")]),
          el("div", { class: "round-done-body" }, [
            el("p", { class: "round-done-title", text: ROUNDS_MAX + "회 완료! 잘했어요" + (fresh ? " · +" + ROUND_XP + " XP" : "") }),
            el("p", { class: "round-done-sub", text: fresh ? "다섯 번을 모두 썼어요. 더 연습해도 좋아요." : "이 글자는 5번을 다 썼어요. 더 연습해도 좋아요." })
          ])
        ]));
        var acts = el("div", { class: "round-done-actions" }, [
          el("button", {
            class: "btn btn-ghost btn-small", type: "button",
            on: { click: function () { restartRound(); } }
          }, ["다시 1/" + ROUNDS_MAX + "부터"]),
          opts.onNext ? el("button", {
            class: "btn btn-primary btn-small", type: "button",
            on: { click: function () { opts.onNext(); } }
          }, [opts.nextLabel || "다음 글자", ico("chevron")]) : null
        ]);
        nextHost.appendChild(acts);
      } else {
        var label = n === ROUNDS_MAX - 1 ? ROUNDS_MAX + "회 완료!" : "다음 회차 (" + (n + 1) + "/" + ROUNDS_MAX + " 완료)";
        nextHost.appendChild(el("button", {
          class: "btn btn-primary btn-wide round-btn", type: "button",
          "data-round": String(n + 1),
          on: { click: function () { completeRound(); } }
        }, [label]));
      }
    }
    function completeRound() {
      var n = clamp(round.n, 0, ROUNDS_MAX);
      if (n >= ROUNDS_MAX) return;
      if (!strokes.length) {
        setHint("먼저 연습장에 글자를 써 보세요. 다 쓴 뒤에 누르면 다음 회차로 넘어가요.");
        return;
      }
      round.n = n + 1;
      var got = false;
      if (round.n >= ROUNDS_MAX && !round.awarded) {
        round.awarded = true;
        got = true;
      }
      strokes.length = 0;
      PAD_STROKES[glyph] = strokes;
      save();
      redraw();
      updateRound();
      renderNext(got);
      if (anim) { anim = null; }
      if (got) {
        addXp(ROUND_XP);
        renderTop();
      }
      setHint(round.n >= ROUNDS_MAX
        ? "5회를 다 썼어요! " + (got ? "+" + ROUND_XP + " XP. " : "") + "더 쓰려면 위의 '다시 1/5부터'를 눌러요."
        : round.n + "회차를 저장했어요. 연습장을 비웠으니 " + (round.n + 1) + "회차를 써 보세요.");
    }
    function restartRound() {
      round.n = 0;
      strokes.length = 0;
      PAD_STROKES[glyph] = strokes;
      save();
      redraw();
      updateRound();
      renderNext();
      setHint("1회차부터 다시 시작해요. 천천히 따라 써 보세요.");
    }

    /* ---- 펜 / 지우개 ---- */
    var toolBtns = {};
    function syncToolBtns() {
      Object.keys(toolBtns).forEach(function (k) {
        var on = k === tool;
        toolBtns[k].classList.toggle("is-active", on);
        toolBtns[k].setAttribute("aria-pressed", on ? "true" : "false");
      });
      canvas.classList.toggle("is-eraser", tool === "eraser");
    }
    function setTool(next) {
      tool = next === "eraser" ? "eraser" : "pen";
      get().prefs.pen.tool = tool;
      save();
      syncToolBtns();
      setHint(tool === "eraser"
        ? "지우개: 틀린 획을 문지르면 그 획만 지워져요. 격자와 안내 글자는 지워지지 않아요."
        : "펜: 손가락으로 따라 써 보세요. 한 글자를 5번씩 쓰면 완료예요.");
    }
    function toolButton(key, label, icon) {
      var b = el("button", {
        class: "chip-btn tool-btn" + (tool === key ? " is-active" : ""), type: "button",
        "aria-pressed": tool === key ? "true" : "false",
        on: { click: function () { setTool(key); } }
      }, [ico(icon), el("span", { text: label })]);
      toolBtns[key] = b;
      return b;
    }

    /* ---- 획순 보기 ---- */
    var orderBtn = null;
    var numBtn = null;
    var orderRow = null;
    function syncOrderBtn() {
      if (!orderBtn) return;
      clear(orderBtn);
      var playing = !!(anim && anim.active);
      var done = !!(anim && anim.done);
      orderBtn.appendChild(ico("play"));
      orderBtn.appendChild(el("span", { class: "order-play-label", text: playing ? "쓰는 중…" : done ? "다시 보기" : "쓰기 순서 보기" }));
      orderBtn.classList.toggle("is-active", playing || done);
    }
    function finishAnim() {
      if (!anim) return;
      anim.active = false;
      anim.done = true;
      anim.elapsed = anim.total;
      redraw();
      syncOrderBtn();
    }
    function stepAnim(ts) {
      if (!anim || !anim.active) return;
      if (!anim.last) anim.last = ts;
      anim.elapsed += Math.min(90, Math.max(0, ts - anim.last));
      anim.last = ts;
      if (anim.elapsed >= anim.total) { finishAnim(); return; }
      redraw();
      if (global.requestAnimationFrame) anim.raf = global.requestAnimationFrame(stepAnim);
    }
    function startAnim() {
      if (!order) return;
      if (anim && anim.active && global.cancelAnimationFrame && anim.raf) global.cancelAnimationFrame(anim.raf);
      anim = {
        elapsed: 0,
        total: order.length * (ITEM_MS + GAP_MS) - GAP_MS,
        active: true, done: false, last: 0, raf: 0
      };
      redraw();
      syncOrderBtn();
      if (global.requestAnimationFrame) {
        anim.raf = global.requestAnimationFrame(stepAnim);
      } else if (global.setTimeout) {
        (function poll() {
          if (!anim || !anim.active) return;
          stepAnim((anim.last || 0) + 60);
          if (anim && anim.active) global.setTimeout(poll, 16);
        })();
      }
    }
    function advanceAnim(ms) {
      if (!anim) return null;
      anim.elapsed = Math.min(anim.total, (anim.elapsed || 0) + (Number(ms) || 0));
      if (anim.elapsed >= anim.total) {
        anim.active = false;
        anim.done = true;
      }
      redraw();
      syncOrderBtn();
      return { elapsed: anim.elapsed, total: anim.total, active: anim.active, done: anim.done };
    }

    /* ---- 도구 줄 ---- */
    var widths = [
      { v: 4, label: "얇게" },
      { v: 9, label: "보통" },
      { v: 16, label: "굵게" }
    ];
    var colors = ["#1f2937", "#2563eb", "#dc2626", "#16a34a"];
    var widthBtns = [];
    var colorBtns = [];
    function pickWidth(v) {
      pen.width = v;
      get().prefs.pen.width = v; save();
      widthBtns.forEach(function (b, i) { b.classList.toggle("is-active", widths[i].v === v); });
    }
    function pickColor(col) {
      pen.color = col;
      get().prefs.pen.color = col; save();
      colorBtns.forEach(function (b, i) { b.classList.toggle("is-active", colors[i] === col); });
    }
    var widthRow = el("div", { class: "pad-row" }, [
      el("span", { class: "pad-label", text: "펜 굵기" }),
      el("div", { class: "pad-btns" }, widths.map(function (w) {
        var b = el("button", {
          class: "chip-btn" + (pen.width === w.v ? " is-active" : ""), type: "button",
          on: { click: function () { pickWidth(w.v); } }
        }, [w.label]);
        widthBtns.push(b);
        return b;
      }))
    ]);
    var colorRow = el("div", { class: "pad-row" }, [
      el("span", { class: "pad-label", text: "펜 색" }),
      el("div", { class: "pad-btns" }, colors.map(function (col) {
        var b = el("button", {
          class: "swatch" + (pen.color === col ? " is-active" : ""), type: "button",
          "aria-label": "펜 색 " + col, style: "background:" + col,
          on: { click: function () { pickColor(col); } }
        });
        colorBtns.push(b);
        return b;
      }))
    ]);
    var guideLabel = el("span", { text: guide ? "안내 보기" : "안내 숨김" });
    var guideBtn = el("button", {
      class: "btn btn-ghost btn-small" + (guide ? " is-active" : ""), type: "button",
      "aria-pressed": guide ? "true" : "false",
      on: {
        click: function () {
          guide = !guide;
          get().prefs.guide = guide; save();
          guideBtn.classList.toggle("is-active", guide);
          guideBtn.setAttribute("aria-pressed", guide ? "true" : "false");
          guideLabel.textContent = guide ? "안내 보기" : "안내 숨김";
          redraw();
        }
      }
    }, [ico("grid"), guideLabel]);
    var gridLabel = el("span", { text: get().prefs.gridMode === "mi" ? "격자 米자" : "격자 田자" });
    var gridBtn = mode === "hanja" ? el("button", {
      class: "btn btn-ghost btn-small", type: "button",
      on: {
        click: function () {
          get().prefs.gridMode = get().prefs.gridMode === "mi" ? "ta" : "mi";
          save();
          gridLabel.textContent = get().prefs.gridMode === "mi" ? "격자 米자" : "격자 田자";
          redraw();
        }
      }
    }, [ico("grid"), gridLabel]) : null;
    var undoBtn = el("button", {
      class: "btn btn-ghost btn-small", type: "button",
      on: {
        click: function () {
          if (anim) { anim = null; syncOrderBtn(); }
          if (strokes.length) { strokes.pop(); redraw(); save(); }
          setHint(strokes.length ? "마지막 한 획을 지웠어요." : "연습장이 비었어요. 다시 써 보세요.");
        }
      }
    }, [ico("undo"), el("span", { text: "한 획 지우기" })]);
    var clearBtn = el("button", {
      class: "btn btn-ghost btn-small", type: "button",
      on: {
        click: function () {
          if (anim) { anim = null; syncOrderBtn(); }
          strokes.length = 0;
          PAD_STROKES[glyph] = strokes;
          redraw();
          save();
          setHint("연습장을 모두 지웠어요. 같은 회차를 다시 써 보세요.");
        }
      }
    }, [ico("trash"), el("span", { text: "전체 지우기" })]);
    var toolSeg = el("div", { class: "tool-seg", role: "group", "aria-label": "펜과 지우개" }, [
      toolButton("pen", "펜", "pen"),
      toolButton("eraser", "지우개", "eraser")
    ]);
    var actions = el("div", { class: "pad-row pad-actions" }, [
      toolSeg,
      undoBtn,
      clearBtn,
      guideBtn,
      gridBtn
    ]);

    if (order) {
      orderBtn = el("button", {
        class: "btn btn-ghost btn-small order-play", type: "button",
        on: { click: function () { startAnim(); } }
      }, [ico("play"), el("span", { class: "order-play-label", text: "쓰기 순서 보기" })]);
      numBtn = el("button", {
        class: "btn btn-ghost btn-small" + (numbersOn ? " is-active" : ""), type: "button",
        "aria-pressed": numbersOn ? "true" : "false",
        on: {
          click: function () {
            numbersOn = !numbersOn;
            get().prefs.orderNums = numbersOn;
            save();
            numBtn.classList.toggle("is-active", numbersOn);
            numBtn.setAttribute("aria-pressed", numbersOn ? "true" : "false");
            redraw();
          }
        }
      }, [ico("order"), el("span", { text: "순서 번호" })]);
      orderRow = el("div", { class: "pad-row order-row" }, [
        orderBtn, numBtn, el("span", { class: "order-count", text: order.length + "획" })
      ]);
    } else {
      orderRow = el("p", { class: "pad-note", text: "이 글자는 획순 자료가 아직 없어요. 안내 글자를 보며 따라 써 보세요." });
    }

    var tipEl = el("p", { class: "order-tip", text: mode === "hanja"
      ? "필순: 위에서 아래로, 왼쪽에서 오른쪽으로. 가로획 먼저, 마지막에 점·삐침."
      : "필순: 위에서 아래로, 왼쪽에서 오른쪽으로. 기본 글자를 쓴 뒤 마지막에 점·성조를 찍어요." });

    wrap.appendChild(roundStrip);
    wrap.appendChild(canvas);
    wrap.appendChild(nextHost);
    wrap.appendChild(orderRow);
    wrap.appendChild(el("div", { class: "pad-tools" }, [widthRow, colorRow, actions]));
    wrap.appendChild(tipEl);
    wrap.appendChild(hintEl);
    host.appendChild(wrap);

    updateRound();
    renderNext();
    setHint("손가락으로 따라 써 보세요. 한 글자를 5번씩 쓰고, 틀리면 지우개로 그 획만 지울 수 있어요.");
    syncToolBtns();
    resize();
    // 처음 붙일 때는 너비가 아직 0일 수 있어, 다음 프레임과 크기 변화에서 다시 맞춥니다.
    if (global.requestAnimationFrame) global.requestAnimationFrame(resize);
    if (global.setTimeout) global.setTimeout(resize, 120);
    if (global.ResizeObserver) {
      try { new global.ResizeObserver(resize).observe(canvas); } catch (e) { /* noop */ }
    }

    // 화면 없이 도는 자체 점검(tools/test_apps.py)에서 쓰는 손잡이입니다.
    wrap.__pad = {
      glyph: function () { return glyph; },
      strokes: function () { return strokes; },
      count: function () { return strokes.length; },
      tool: function () { return tool; },
      round: function () { return round.n; },
      order: function () { return order ? order.length : 0; },
      numbers: function () { return numbersOn; },
      anim: function () {
        return anim ? { elapsed: anim.elapsed, total: anim.total, active: anim.active, done: anim.done } : null;
      },
      advance: advanceAnim,
      redraw: redraw,
      metrics: function () {
        var c = canvas.getContext ? canvas.getContext("2d") : null;
        if (!c) return [];
        return padRows(c, canvas.width / dpr()).map(function (row) {
          if (!row.met) return null;
          var m = row.met;
          return {
            ch: row.part.ch, fs: row.part.fs, cx: row.part.cx,
            x0: m.x0, y0: m.y0, sx: m.sx, sy: m.sy,
            asc: m.asc, desc: m.desc, left: m.left, right: m.right,
            baseline: m.baseline, box: m.box
          };
        });
      }
    };
    return wrap;
  }

  /* ---------- 화면 ---------- */
  var UI = { tab: "today", flipped: false, cardIdx: 0, quiz: null, letter: 0, view: "", sheet: null };
  var roots = { top: null, main: null, tab: null };

  function header() {
    var st = streakInfo();
    return el("div", { class: "top-row" }, [
      el("div", { class: "brand" }, [
        el("span", { class: "brand-mark", text: D.mark }),
        el("span", { class: "brand-name", text: D.name })
      ]),
      el("div", { class: "chips" }, [
        el("span", { class: "chip chip-flame" }, [ico("flame"), el("b", { text: st.count > 0 ? st.count + "일" : "시작" })]),
        el("span", { class: "chip chip-xp" }, [ico("bolt"), el("b", { text: String(get().xp) })])
      ])
    ]);
  }
  function courseSeg() {
    if (D.courses.length < 2) return null;
    return el("div", { class: "seg", role: "tablist", "aria-label": "학습 언어" }, D.courses.map(function (c) {
      var active = c.code === get().lang;
      return el("button", {
        class: "seg-btn" + (active ? " is-active" : ""), type: "button", role: "tab",
        "aria-selected": active ? "true" : "false",
        on: {
          click: function () {
            if (c.code === get().lang) return;
            get().lang = c.code;
            get().unit = 1;
            UI.cardIdx = 0;
            UI.quiz = null;
            save();
            render();
          }
        }
      }, [el("span", { class: "seg-flag", text: c.flag }), el("span", { text: c.name })]);
    }));
  }
  function renderTop() {
    var top = roots.top;
    if (!top) return;
    clear(top);
    top.appendChild(header());
    var seg = courseSeg();
    if (seg) top.appendChild(el("div", { class: "top-row top-row-2" }, [seg]));
  }
  function renderTab() {
    var tab = roots.tab;
    if (!tab) return;
    clear(tab);
    D.tabs.forEach(function (t) {
      var active = UI.tab === t.id;
      tab.appendChild(el("button", {
        class: "tab" + (active ? " is-active" : ""), type: "button",
        "aria-label": t.label, "aria-current": active ? "page" : "false",
        on: { click: function () { UI.tab = t.id; UI.view = ""; UI.flipped = false; render(); } }
      }, [el("span", { class: "tab-ico" }, [ico(t.icon)]), el("span", { class: "tab-label", text: t.label })]));
    });
  }
  function unitPills(onPick) {
    return el("div", { class: "pills", role: "group", "aria-label": "단원 선택" }, course().units.map(function (u) {
      var active = u.no === get().unit;
      var done = !!(get().progress[u.id] && get().progress[u.id].learned);
      return el("button", {
        class: "pill" + (active ? " is-active" : "") + (done ? " is-done" : ""), type: "button",
        "aria-pressed": active ? "true" : "false",
        on: { click: function () { get().unit = u.no; save(); UI.cardIdx = 0; UI.quiz = null; render(); } }
      }, [el("span", { class: "pill-num", text: done ? "✓" : String(u.no) }), el("span", { class: "pill-emoji", text: u.emoji })]);
    }));
  }
  function audioRow(it) {
    return el("div", { class: "audio-row" }, [
      el("button", { class: "btn btn-blue btn-small", type: "button", on: { click: function () { speakItem(it, false); } } }, [ico("speaker"), "듣기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { speakItem(it, true); } } }, [ico("slow"), "천천히"])
    ]);
  }

  /* 오늘 */
  function viewToday() {
    var u = unit();
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: "DAY " + u.no + " / " + course().units.length }),
      el("h1", { class: "day-title", text: u.title }),
      el("p", { class: "day-goal", text: u.goal })
    ]));
    wrap.appendChild(unitPills());

    var listWrap = el("div", { class: "items" });
    u.items.forEach(function (it, i) {
      if (D.mode === "hanja") {
        listWrap.appendChild(el("section", { class: "item-card hanja-card" }, [
          el("div", { class: "hanja-top" }, [
            el("span", { class: "hanja-char", text: it.text }),
            el("div", { class: "hanja-meta" }, [
              el("p", { class: "hanja-read", text: it.read }),
              el("p", { class: "hanja-ko", text: it.ko }),
              el("p", { class: "hanja-sub", text: it.radical + " · " + it.strokes + "획" })
            ])
          ]),
          el("div", { class: "ex-row" }, (it.ex || []).map(function (w) { return el("span", { class: "ex-chip", text: w }); })),
          el("p", { class: "item-tip", text: it.tip }),
          audioRow(it)
        ]));
      } else {
        listWrap.appendChild(el("section", { class: "item-card" }, [
          el("p", { class: "item-index", text: (i + 1) + " / " + u.items.length }),
          el("p", { class: "target", lang: get().lang, text: it.text }),
          it.read ? el("p", { class: "read-line", text: it.read }) : null,
          el("p", { class: "ko-line", text: it.ko }),
          el("p", { class: "item-tip", text: it.tip }),
          audioRow(it)
        ]));
      }
    });
    wrap.appendChild(listWrap);

    var done = !!(get().progress[u.id] && get().progress[u.id].learned);
    wrap.appendChild(el("button", {
      class: "btn btn-primary btn-wide",
      type: "button",
      "aria-disabled": done ? "true" : "false",
      on: {
        click: function () {
          if (done) { UI.tab = "cards"; UI.flipped = false; UI.cardIdx = 0; render(); return; }
          var earned = markLearned(u.id);
          if (earned) addXp(10);
          render();
        }
      }
    }, [done ? "카드로 복습하기" : "이 단원 다 봤어요 · +10 XP"]));
    wrap.appendChild(el("p", { class: "foot-note", text: "단원을 마치면 다음 단원이 열려요. 글자를 눌러 소리를 다시 들어 보세요." }));
    if (D.otherApps && D.otherApps.length) {
      wrap.appendChild(el("div", { class: "section-head" }, [el("h2", { class: "group-title", text: "함께 쓰는 앱" })]));
      wrap.appendChild(el("div", { class: "app-links" }, D.otherApps.map(function (a) {
        return el("a", { class: "app-link", href: a.href }, [
          el("span", { class: "app-link-name", text: a.name }),
          el("span", { class: "app-link-desc", text: a.desc })
        ]);
      })));
    }
    return wrap;
  }

  /* 읽기·쓰기 (입문) */
  function lettersOf(c) {
    var out = [];
    ((D.writing && D.writing[c.code]) || { groups: [] }).groups.forEach(function (g) {
      g.letters.forEach(function (l) { out.push(l); });
    });
    return out;
  }
  function viewWriteBeginner() {
    var c = course();
    var letters = lettersOf(c);
    var tones = (D.writing[c.code] || {}).tones || [];
    var idx = clamp(get().prefs.letter, 0, Math.max(0, letters.length - 1));
    var cur = letters[idx] || { ch: "A", name: "", sound: "", ex: "" };
    var tone = tones[get().prefs.tone] || null;
    var glyph = tone ? tone.ex : cur.ch;
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: c.name + " 읽기·쓰기" }),
      el("h1", { class: "day-title", text: "글자와 소리를 먼저 익혀요" }),
      el("p", { class: "day-goal", text: c.writingGoal })
    ]));

    var groups = (D.writing[c.code] || { groups: [] }).groups;
    var grid = el("div", { class: "letter-groups" });
    groups.forEach(function (g) {
      var box = el("section", { class: "letter-group" }, [
        el("h2", { class: "group-title", text: g.title }),
        el("div", { class: "letter-grid" }, g.letters.map(function (l) {
          var active = l.ch === cur.ch;
          var i = letters.indexOf(l);
          return el("button", {
            class: "letter" + (active ? " is-active" : ""), type: "button",
            "aria-pressed": active ? "true" : "false",
            on: {
              click: function () {
                get().prefs.letter = i; get().prefs.tone = -1; save(); UI.letter = i; render();
              }
            }
          }, [el("span", { class: "letter-ch", text: l.ch }), el("span", { class: "letter-name", text: l.name })]);
        }))
      ]);
      grid.appendChild(box);
    });
    wrap.appendChild(grid);

    var padHost = el("div", { class: "pad-host" });
    wrap.appendChild(el("section", { class: "focus-card" }, [
      el("div", { class: "focus-head" }, [
        el("span", { class: "focus-ch", text: tone ? tone.mark : cur.ch }),
        el("div", { class: "focus-meta" }, [
          el("p", { class: "focus-read", text: tone ? tone.name : cur.name + " · " + cur.sound }),
          el("p", { class: "focus-ko", text: tone ? tone.ex + " (" + tone.ko + ") · " + tone.tip : cur.ex }),
          el("button", {
            class: "btn btn-blue btn-small", type: "button",
            on: {
              click: function () {
                var say = tone ? tone.ex : cur.ex.replace(/\(.*$/, "").trim();
                speak(say, 0.85, c.locale);
              }
            }
          }, [ico("speaker"), tone ? "성조 듣기" : "예시 듣기"])
        ])
      ]),
      padHost
    ]));
    mountPad(padHost, glyph, "letter", {
      nextLabel: "다음 글자",
      onNext: function () {
        var next = (idx + 1) % letters.length;
        get().prefs.letter = next;
        get().prefs.tone = -1;
        save();
        render();
      }
    });

    wrap.appendChild(el("section", { class: "card sheet-entry" }, [
        el("div", { class: "sheet-entry-copy" }, [
          el("b", { text: "🖨️ 쓰기 연습장 뽑기" }),
          el("span", { text: "A4에 인쇄해 연필로 다섯 번씩 따라 써요" })
        ]),
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "openWs", on: { click: openWriteSheet } }, ["쓰기 연습장 뽑기"])
      ]));

    if (tones.length) {
      var toneWrap = el("section", { class: "card tones" }, [
        el("h2", { class: "group-title", text: "성조 6가지 · 눌러서 따라 써 보세요" }),
        el("div", { class: "tone-grid" }, tones.map(function (t, i) {
          var active = get().prefs.tone === i;
          return el("button", {
            class: "tone" + (active ? " is-active" : ""), type: "button",
            "aria-pressed": active ? "true" : "false",
            on: {
              click: function () {
                get().prefs.tone = active ? -1 : i;
                save();
                if (!active) speak(t.ex, 0.8, c.locale);
                render();
              }
            }
          }, [
            el("span", { class: "tone-mark", text: t.mark }),
            el("span", { class: "tone-name", text: t.name }),
            el("span", { class: "tone-ex", text: t.ex + " · " + t.ko })
          ]);
        }))
      ]);
      wrap.appendChild(toneWrap);
    }

    if ((D.writing[c.code].rules || []).length) {
      var rules = el("section", { class: "card rules" }, [
        el("h2", { class: "group-title", text: "발음 규칙" })
      ]);
      D.writing[c.code].rules.forEach(function (r) {
        rules.appendChild(el("div", { class: "rule" }, [
          el("p", { class: "rule-title", text: r.title }),
          el("p", { class: "rule-body", text: r.body })
        ]));
      });
      wrap.appendChild(rules);
    }
    return wrap;
  }

  /* 따라 쓰기 (한자) */
  function viewWriteHanja() {
    var u = unit();
    var idx = clamp(get().prefs.char, 0, u.items.length - 1);
    var cur = u.items[idx];
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: "따라 쓰기 · DAY " + u.no }),
      el("h1", { class: "day-title", text: cur.read + " (" + cur.ko + ")" }),
      el("p", { class: "day-goal", text: u.title + " 단원의 한자를 손으로 익혀요" })
    ]));
    wrap.appendChild(unitPills());
    wrap.appendChild(el("div", { class: "char-chips" }, u.items.map(function (it, i) {
      return el("button", {
        class: "char-chip" + (i === idx ? " is-active" : ""), type: "button",
        on: { click: function () { get().prefs.char = i; save(); render(); } }
      }, [it.text]);
    })));

    var padHost = el("div", { class: "pad-host" });
    wrap.appendChild(el("section", { class: "focus-card" }, [
      el("div", { class: "focus-head" }, [
        el("span", { class: "focus-ch hanja", text: cur.text }),
        el("div", { class: "focus-meta" }, [
          el("p", { class: "focus-read", text: cur.read }),
          el("p", { class: "focus-ko", text: cur.ko + " · " + cur.radical + " · " + cur.strokes + "획" }),
          el("div", { class: "ex-row" }, (cur.ex || []).map(function (w) { return el("span", { class: "ex-chip", text: w }); })),
          el("button", {
            class: "btn btn-blue btn-small", type: "button",
            on: { click: function () { speak(cur.read, 0.8, "ko-KR"); } }
          }, [ico("speaker"), "훈·음 듣기"])
        ])
      ]),
      el("p", { class: "item-tip", text: cur.tip }),
      padHost
    ]));
    mountPad(padHost, cur.text, "hanja", {
      nextLabel: "다음 한자",
      onNext: function () {
        get().prefs.char = (idx + 1) % u.items.length;
        save();
        render();
      }
    });

    wrap.appendChild(el("section", { class: "card sheet-entry" }, [
        el("div", { class: "sheet-entry-copy" }, [
          el("b", { text: "🖨️ 쓰기 연습장 뽑기" }),
          el("span", { text: "A4에 인쇄해 연필로 다섯 번씩 따라 써요" })
        ]),
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "openWs", on: { click: openWriteSheet } }, ["쓰기 연습장 뽑기"])
      ]));
    return wrap;
  }


  /* ---------- A4 쓰기 연습장 ---------- */
  function sheetKeyWord(text) {
    var toks = String(text || "").split(/\s+/).filter(function (x) { return x.length > 0; });
    var best = "", bestLen = 0;
    var re = /^[^0-9A-Za-z\u00c0-\u024f\u0400-\u04ff\uac00-\ud7af]+|[^0-9A-Za-z\u00c0-\u024f\u0400-\u04ff\uac00-\ud7af]+$/g;
    toks.forEach(function (t) {
      var core = t.replace(re, "");
      if (core.length > bestLen) { bestLen = core.length; best = core; }
    });
    return best || String(text || "");
  }
  function defaultSheetState() {
    return { lang: get().lang, scope: D.mode === "hanja" ? "unit" : "letters", group: 0, unit: get().unit };
  }
  function openWriteSheet() {
    UI.sheet = defaultSheetState();
    UI.view = "sheet";
    render();
  }
  function sheetBlocks() {
    var c = course();
    var s = UI.sheet || defaultSheetState();
    if (D.mode === "hanja") {
      var list = s.scope === "all" ? allItems(c) : unitOf(Number(s.unit) || 1).items;
      return list.map(function (it) {
        return {
          main: it.text, pair: false,
          title: it.read + " · " + it.ko,
          meta: "부수 " + it.radical + " · " + it.strokes + "획",
          foot: (it.ex || []).join(" · ")
        };
      });
    }
    if (s.scope === "unit") {
      var u = unitOf(Number(s.unit) || 1);
      return u.items.map(function (it) {
        return {
          main: sheetKeyWord(it.text), pair: false,
          title: it.ko, meta: "",
          foot: it.text + (it.read ? " · " + it.read : "")
        };
      });
    }
    var groups = (D.writing && D.writing[c.code] ? D.writing[c.code].groups : []) || [];
    var g = groups[clamp(Math.floor(Number(s.group) || 0), 0, Math.max(0, groups.length - 1))];
    return (g ? g.letters : []).map(function (l) {
      return {
        main: l.ch, pair: String(l.ch).indexOf(" ") >= 0,
        title: l.name + " · " + l.sound, meta: l.ex || "", foot: ""
      };
    });
  }
  function sheetTitle() {
    var c = course(), s = UI.sheet || defaultSheetState();
    if (D.mode === "hanja") {
      if (s.scope === "all") return "한자 " + allItems(c).length + "자 전체 쓰기 연습장";
      var u = unitOf(Number(s.unit) || 1);
      return "DAY " + u.no + " " + u.title + " 쓰기 연습장";
    }
    if (s.scope === "unit") {
      var un = unitOf(Number(s.unit) || 1);
      return c.name + " DAY " + un.no + " " + un.title + " 낱말 쓰기 연습장";
    }
    var groups = (D.writing && D.writing[c.code] ? D.writing[c.code].groups : []) || [];
    var g = groups[clamp(Math.floor(Number(s.group) || 0), 0, Math.max(0, groups.length - 1))];
    return c.name + " " + (g ? g.title : "글자") + " 쓰기 연습장";
  }
  function sheetSelect() {
    var c = course(), s = UI.sheet || defaultSheetState();
    var sel = el("select", { class: "ws-select", id: "wsScope", "aria-label": "연습 범위" });
    if (D.mode === "hanja") {
      var og = el("optgroup", { label: "단원" });
      c.units.forEach(function (u) {
        og.appendChild(el("option", { value: "u" + u.no, text: "DAY " + u.no + " · " + u.title + " (" + u.items.length + "자)" }));
      });
      sel.appendChild(og);
      sel.appendChild(el("option", { value: "all", text: "전체 " + allItems(c).length + "자" }));
      sel.value = s.scope === "all" ? "all" : "u" + (Number(s.unit) || 1);
    } else {
      var g = el("optgroup", { label: "글자 세트" });
      ((D.writing && D.writing[c.code] ? D.writing[c.code].groups : []) || []).forEach(function (grp, i) {
        g.appendChild(el("option", { value: "g" + i, text: grp.title + " · " + grp.letters.length + "자" }));
      });
      sel.appendChild(g);
      var og2 = el("optgroup", { label: "단원 낱말" });
      c.units.forEach(function (u) {
        og2.appendChild(el("option", { value: "u" + u.no, text: "DAY " + u.no + " · " + u.title }));
      });
      sel.appendChild(og2);
      sel.value = s.scope === "unit" ? "u" + (Number(s.unit) || 1) : "g" + (Number(s.group) || 0);
    }
    sel.addEventListener("change", function () {
      var v = String(sel.value);
      if (v === "all") { UI.sheet.scope = "all"; }
      else if (v.charAt(0) === "g") { UI.sheet.scope = "letters"; UI.sheet.group = Number(v.slice(1)) || 0; }
      else { UI.sheet.scope = "unit"; UI.sheet.unit = Number(v.slice(1)) || 1; }
      render();
    });
    return sel;
  }
  function sheetLangSeg() {
    if (D.courses.length < 2) return null;
    return el("div", { class: "seg", role: "tablist", "aria-label": "연습 언어" }, D.courses.map(function (c) {
      var on = c.code === get().lang;
      return el("button", {
        class: "seg-btn" + (on ? " is-active" : ""), type: "button", role: "tab",
        "aria-selected": on ? "true" : "false",
        on: {
          click: function () {
            if (c.code === get().lang) return;
            get().lang = c.code;
            get().unit = 1;
            save();
            UI.sheet = defaultSheetState();
            render();
          }
        }
      }, [el("span", { class: "seg-flag", text: c.flag }), el("span", { text: c.name })]);
    }));
  }
  function writeBlock(b, i) {
    var cells = el("div", { class: "ws-cells" });
    cells.appendChild(el("span", { class: "ws-cell is-model" + (b.pair ? " is-pair" : "") + (String(b.main).length > 4 ? " is-long" : "") }, [
      el("span", { class: "ws-glyph", text: b.main })
    ]));
    for (var k = 0; k < 5; k++) cells.appendChild(el("span", { class: "ws-cell" }));
    return el("div", { class: "ws-item" }, [
      el("div", { class: "ws-item-head" }, [
        el("span", { class: "ws-no", text: String(i + 1) }),
        el("span", { class: "ws-title", text: b.title || "" }),
        b.meta ? el("span", { class: "ws-meta", text: b.meta }) : null
      ]),
      cells,
      b.foot ? el("p", { class: "ws-foot", text: b.foot }) : null
    ]);
  }
  function viewSheet() {
    if (!UI.sheet) UI.sheet = defaultSheetState();
    var c = course();
    var blocks = sheetBlocks();
    var wrap = el("div", { class: "view view-sheet" });
    wrap.appendChild(el("div", { class: "sheet-nav" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "sheetBack",
        on: { click: function () { UI.view = ""; UI.tab = "write"; render(); } }
      }, [ico("back"), "따라 쓰기"]),
      el("span", { class: "sheet-nav-sum", text: blocks.length + "칸" })
    ]));
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: D.name + " · A4 쓰기 연습장" }),
      el("h1", { class: "day-title", text: "🖨️ 쓰기 연습장 뽑기" }),
      el("p", { class: "day-goal", text: "범위를 고르면 A4에 바로 인쇄하거나 PDF로 저장할 수 있어요. 흐린 본보기 한 칸을 보고 빈 칸 다섯 개에 차례대로 따라 쓰세요." })
    ]));
    var opt = el("section", { class: "card ws-options" }, [
      el("p", { class: "ws-opt-label", text: "연습 범위" }),
      sheetSelect(),
      el("p", { class: "ws-opt-label", text: "연습 언어" })
    ]);
    var seg = sheetLangSeg();
    if (seg) opt.appendChild(seg);
    else opt.appendChild(el("p", { class: "ws-opt-note", text: D.mode === "hanja" ? "한자 14단원 " + allItems(c).length + "자" : c.name }));
    opt.appendChild(el("button", {
      class: "btn btn-primary btn-wide ws-print", type: "button", id: "wsPrint",
      on: { click: function () { try { if (global.print) global.print(); } catch (e) { /* 인쇄를 못 여는 브라우저 */ } } }
    }, [ico("printer"), "인쇄 / PDF 저장"]));
    wrap.appendChild(opt);

    var paper = el("section", { class: "ws-paper", id: "wsPaper" });
    paper.appendChild(el("div", { class: "ws-head" }, [
      el("p", { class: "ws-brand", text: D.name + " · " + c.name }),
      el("h2", { class: "ws-title-main", text: sheetTitle() }),
      el("p", { class: "ws-sub", text: blocks.length + "칸 · 본보기 1 + 연습 5 · 한 칸에 한 번씩" }),
      el("div", { class: "ws-meta-row" }, [
        el("span", {}, [el("i", { text: "이름" }), el("b", { class: "ws-blank" })]),
        el("span", {}, [el("i", { text: "날짜" }), el("b", { class: "ws-blank is-short" })])
      ])
    ]));
    var grid = el("div", { class: "ws-grid" });
    blocks.forEach(function (b, i) { grid.appendChild(writeBlock(b, i)); });
    paper.appendChild(grid);
    wrap.appendChild(paper);
    wrap.appendChild(el("p", { class: "ws-note", text: "💡 인쇄하면 A4 두 단으로 나와요. 아이폰 사파리에서는 공유 → 프린트 → PDF로 저장하면 파일로 남길 수 있어요." }));
    return wrap;
  }

  /* 카드 */
  function viewCards() {
    var u = unit();
    var idx = clamp(UI.cardIdx, 0, u.items.length - 1);
    var it = u.items[idx];
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: "DAY " + u.no + " · " + u.title }),
      el("h1", { class: "day-title", text: "카드를 뒤집어 익혀요" }),
      el("p", { class: "day-goal", text: (idx + 1) + " / " + u.items.length + " · 외운 " + u.items.filter(function (x) { return isMastered(x.id); }).length + "개" })
    ]));

    var front, back;
    if (D.mode === "hanja") {
      front = [
        el("span", { class: "card-tag", text: "훈·음" }),
        el("p", { class: "card-main", text: it.read }),
        el("div", { class: "ex-row" }, (it.ex || []).map(function (w) { return el("span", { class: "ex-chip", text: w }); })),
        el("span", { class: "card-hint", text: "탭해서 한자 보기" })
      ];
      back = [
        el("span", { class: "card-tag", text: "漢字" }),
        el("p", { class: "card-char", text: it.text }),
        el("p", { class: "card-sub", text: it.read + " · " + it.ko + " · " + it.strokes + "획" }),
        el("span", { class: "card-hint", text: "탭하면 훈·음으로" })
      ];
    } else {
      front = [
        el("span", { class: "card-tag", text: "한국어 뜻" }),
        el("p", { class: "card-main", text: it.ko }),
        el("span", { class: "card-hint", text: "탭해서 문장 보기" })
      ];
      back = [
        el("span", { class: "card-tag", text: course().native }),
        el("p", { class: "card-target", lang: get().lang, text: it.text }),
        it.read ? el("p", { class: "read-line", text: it.read }) : null,
        el("span", { class: "card-hint", text: "탭하면 뜻으로" })
      ];
    }
    var card = el("div", { class: "flash" + (UI.flipped ? " is-flipped" : ""), role: "button", tabindex: "0", "aria-label": "카드 뒤집기" }, [
      el("div", { class: "flash-inner" }, [
        el("div", { class: "face face-front" }, front),
        el("div", { class: "face face-back" }, back)
      ])
    ]);
    card.addEventListener("click", function () {
      UI.flipped = !UI.flipped;
      if (card.classList && card.classList.toggle) card.classList.toggle("is-flipped");
    });
    wrap.appendChild(card);
    wrap.appendChild(el("p", { class: "foot-note", text: D.mode === "hanja" ? "훈과 음을 먼저 떠올리고 한자를 확인해 보세요." : "뜻을 보고 문장을 떠올려 보세요." }));
    wrap.appendChild(el("div", { class: "flash-actions" }, [
      el("button", {
        class: "btn btn-ghost", type: "button",
        on: { click: function () { UI.cardIdx = (idx + 1) % u.items.length; UI.flipped = false; render(); } }
      }, ["아직 몰라요"]),
      el("button", {
        class: "btn btn-primary", type: "button",
        on: {
          click: function () {
            markMastered(it.id, true);
            UI.cardIdx = (idx + 1) % u.items.length;
            UI.flipped = false;
            render();
          }
        }
      }, ["외웠어요 ✓"])
    ]));
    wrap.appendChild(el("div", { class: "flash-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { UI.cardIdx = (idx - 1 + u.items.length) % u.items.length; UI.flipped = false; render(); } } }, [ico("back"), "이전"]),
      el("span", { class: "count", text: (idx + 1) + " / " + u.items.length }),
      el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { UI.cardIdx = (idx + 1) % u.items.length; UI.flipped = false; render(); } } }, ["다음", ico("chevron")])
    ]));
    return wrap;
  }

  /* 퀴즈 */
  function optionsFor(target, pool, field) {
    var wrong = shuffle(pool.filter(function (x) { return x.id !== target.id && x[field] !== target[field]; })).slice(0, 3);
    var opts = wrong.map(function (x) { return { text: x[field], correct: false }; });
    opts.push({ text: target[field], correct: true });
    return shuffle(opts);
  }
  function startQuiz() {
    var u = unit();
    var pool = allItems();
    var field = D.mode === "hanja" ? "read" : "ko";
    var qs = shuffle(u.items).map(function (it) {
      return { item: it, options: optionsFor(it, pool, field), answered: false, picked: null, correct: null };
    });
    UI.quiz = { qs: qs, idx: 0, correct: 0, total: 0, done: false };
  }
  function viewQuiz() {
    var u = unit();
    if (!UI.quiz || UI.quiz.unitId !== u.id) {
      startQuiz();
      UI.quiz.unitId = u.id;
    }
    var q = UI.quiz;
    var wrap = el("div", { class: "view" });
    wrap.appendChild(el("div", { class: "day-head" }, [
      el("p", { class: "eyebrow", text: "퀴즈 · DAY " + u.no }),
      el("h1", { class: "day-title", text: q.done ? "결과" : (D.mode === "hanja" ? "훈과 음을 골라 보세요" : "뜻을 골라 보세요") }),
      el("p", { class: "day-goal", text: q.done ? q.correct + " / " + q.total + " 문제를 맞혔어요" : (q.idx + 1) + " / " + q.qs.length })
    ]));

    if (q.done) {
      wrap.appendChild(el("div", { class: "result-card" }, [
        el("p", { class: "result-score", text: Math.round((q.correct / Math.max(1, q.total)) * 100) + "%" }),
        el("p", { class: "result-copy", text: q.correct === q.total ? "완벽해요! 이 단원을 다 익혔어요 🎉" : "좋아요. 틀린 문제는 카드로 다시 익혀 보세요." })
      ]));
      wrap.appendChild(el("div", { class: "flash-actions" }, [
        el("button", { class: "btn btn-ghost", type: "button", on: { click: function () { UI.quiz = null; render(); } } }, ["다시 풀기"]),
        el("button", {
          class: "btn btn-primary", type: "button",
          on: { click: function () { get().unit = Math.min(course().units.length, u.no + 1); UI.quiz = null; UI.tab = "today"; save(); render(); } }
        }, ["다음 단원"])
      ]));
      return wrap;
    }

    var cur = q.qs[q.idx];
    var it = cur.item;
    var prompt = el("section", { class: "quiz-card" });
    if (D.mode === "hanja") {
      prompt.appendChild(el("p", { class: "quiz-char", text: it.text }));
      prompt.appendChild(el("button", {
        class: "btn btn-blue btn-small", type: "button",
        on: { click: function () { speak(it.read, 0.8, "ko-KR"); } }
      }, [ico("speaker"), "훈·음 듣기"]));
      prompt.appendChild(el("p", { class: "quiz-q", text: "이 한자의 훈과 음은?" }));
    } else {
      prompt.appendChild(el("button", {
        class: "play-btn", type: "button", "aria-label": "문장 듣기",
        on: { click: function () { speakItem(it, false); } }
      }, [ico("speaker")]));
      prompt.appendChild(el("p", { class: "quiz-target", lang: get().lang, text: it.text }));
      if (it.read) prompt.appendChild(el("p", { class: "read-line", text: it.read }));
      prompt.appendChild(el("p", { class: "quiz-q", text: "무슨 뜻일까요?" }));
    }
    wrap.appendChild(prompt);

    var opts = el("div", { class: "options" }, cur.options.map(function (o) {
      return el("button", {
        class: "option" + (cur.answered ? " is-locked" : "") + (cur.answered && o.correct ? " is-correct" : "") + (cur.answered && cur.correct === false && cur.picked === o.text ? " is-wrong" : ""), type: "button",
        on: {
          click: function () {
            if (cur.answered) return;
            cur.answered = true;
            cur.picked = o.text;
            cur.correct = !!o.correct;
            q.total += 1;
            if (o.correct) { q.correct += 1; addXp(2); }
            render();
          }
        }
      }, [el("span", { class: "option-text", text: o.text }), cur.answered && o.correct ? ico("check") : null]);
    }));
    wrap.appendChild(opts);

    if (cur.answered) {
      wrap.appendChild(el("div", { class: "banner " + (cur.correct ? "good" : "bad") }, [
        cur.correct ? "정답이에요! +2 XP" : "아쉬워요. 정답을 확인해 보세요."
      ]));
      wrap.appendChild(el("p", { class: "reveal", lang: get().lang, text: it.text + " · " + it.read + (D.mode === "hanja" ? " · " + it.ko : "") }));
      wrap.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button",
        on: {
          click: function () {
            if (q.idx + 1 >= q.qs.length) { q.done = true; }
            else { q.idx += 1; }
            render();
          }
        }
      }, [q.idx + 1 >= q.qs.length ? "결과 보기" : "다음 문제"]));
    } else {
      wrap.appendChild(el("p", { class: "foot-note", text: "보기 하나를 고르면 바로 정답을 확인해요." }));
    }
    return wrap;
  }

  /* ---------- 렌더 ---------- */
  function render() {
    if (!roots.main) return;
    renderTop();
    renderTab();
    clear(roots.main);
    if (document.body && document.body.setAttribute) document.body.setAttribute("data-screen", UI.view === "sheet" ? "sheet" : "tab");
    var node;
    if (UI.view === "sheet") node = viewSheet();
    else if (UI.tab === "write") node = D.mode === "hanja" ? viewWriteHanja() : viewWriteBeginner();
    else if (UI.tab === "cards") node = viewCards();
    else if (UI.tab === "quiz") node = viewQuiz();
    else node = viewToday();
    roots.main.appendChild(node);
    if (roots.main.scrollTop !== undefined) roots.main.scrollTop = 0;
  }

  function registerServiceWorker() {
    if (!global.navigator || !global.navigator.serviceWorker) return;
    try {
      var proto = global.location ? global.location.protocol : "";
      if (proto !== "https:" && proto !== "http:") return;
      global.navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(function () { /* 오프라인 캐시는 없어도 동작 */ });
    } catch (e) { /* noop */ }
  }

  function boot() {
    load();
    roots.top = document.getElementById("topbar");
    roots.main = document.getElementById("main");
    roots.tab = document.getElementById("tabbar");
    if (roots.tab) roots.tab.setAttribute("aria-label", "주요 메뉴");
    render();
    registerServiceWorker();
  }

  global.KingApp = {
    boot: boot, render: render, get: get, save: save,
    course: course, unit: unit, addXp: addXp, speak: speak,
    markLearned: markLearned, markMastered: markMastered, isMastered: isMastered,
    openWriteSheet: openWriteSheet, sheetBlocks: sheetBlocks, sheetTitle: sheetTitle,
    __ui: UI, __data: D
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : globalThis);
