/* 킹링고 — 화면과 학습 흐름
 * 순수 DOM + Web Speech API. 빌드 과정 없음.
 */
(function (global) {
  "use strict";

  var D = global.KING_DATA;
  var C = global.KingCore;
  var S = global.KingStore;

  /* ---------- 아이콘 ---------- */
  var SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICONS = {
    home: SVG_OPEN + '<path d="M4 11 12 4l8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/></svg>',
    cards: SVG_OPEN + '<rect x="3.5" y="6.5" width="12" height="14" rx="2.5"/><path d="M8 4.2h9.5A2.5 2.5 0 0 1 20 6.7V16"/></svg>',
    mic: SVG_OPEN + '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>',
    chart: SVG_OPEN + '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    flame: SVG_OPEN + '<path d="M12 3s5 4.2 5 8.4A5 5 0 0 1 7 11.4C7 7.2 12 3 12 3Z"/><path d="M12 20a2.6 2.6 0 0 0 2.6-2.6c0-1.7-2.6-3.9-2.6-3.9s-2.6 2.2-2.6 3.9A2.6 2.6 0 0 0 12 20Z"/>',
    bolt: SVG_OPEN + '<path d="M13 3 5 14h5l-1 7 8-11h-5l1-7Z"/>',
    speaker: SVG_OPEN + '<path d="M4 10v4h3.5L13 18V6L7.5 10H4Z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/>',
    slow: SVG_OPEN + '<path d="M4 17h9a4 4 0 0 0 0-8H8"/><path d="M4 13h7"/><path d="M17 7l3-3"/>',
    check: SVG_OPEN + '<path d="M5 12.5 10 17l9-10"/>',
    close: SVG_OPEN + '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
    chevron: SVG_OPEN + '<path d="M9 5l7 7-7 7"/>',
    back: SVG_OPEN + '<path d="M15 5l-7 7 7 7"/>',
    star: SVG_OPEN + '<path d="m12 4 2.5 5.2 5.5.8-4 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4-3.9 5.5-.8L12 4Z"/>',
    share: SVG_OPEN + '<path d="M12 15V4"/><path d="M8.5 7.5 12 4l3.5 3.5"/><path d="M6 13v6h12v-6"/>',
    refresh: SVG_OPEN + '<path d="M4 12a8 8 0 1 1 3 6.2"/><path d="M4 20v-5h5"/>',
    exam: SVG_OPEN + '<rect x="4.5" y="4.5" width="15" height="16" rx="2.6"/><path d="M9 4.5V3h6v1.5"/><path d="M8.6 12.2l2 2 4-4"/><path d="M8.6 17.2h6.8"/>',
    bank: SVG_OPEN + '<rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/>',
    book: SVG_OPEN + '<path d="M4 4.6h5.4a2.6 2.6 0 0 1 2.6 2.6V20a2.6 2.6 0 0 0-2.6-2.6H4V4.6Z"/><path d="M20 4.6h-5.4A2.6 2.6 0 0 0 12 7.2V20a2.6 2.6 0 0 1 2.6-2.6H20V4.6Z"/>',
    play: SVG_OPEN + '<path d="M7.5 4.8 19 12 7.5 19.2V4.8Z"/>',
    pause: SVG_OPEN + '<path d="M9 4.8v14.4"/><path d="M15 4.8v14.4"/>',
    note: SVG_OPEN + '<path d="M6 5h9l4 4v10.2H6V5Z"/><path d="M14.6 5v4.2H19"/><path d="M9 12.4h6"/><path d="M9 15.8h4"/>',
    trophy: SVG_OPEN + '<path d="M8 4h8v4.6a4 4 0 0 1-8 0V4Z"/><path d="M8 5.6H5.5V8a3 3 0 0 0 3 3"/><path d="M16 5.6h2.5V8a3 3 0 0 1-3 3"/><path d="M12 12.6V17"/><path d="M8.5 20h7l-1-3h-5l-1 3Z"/>',
    link: SVG_OPEN + '<path d="M9.5 14.5 14.5 9.5"/><path d="M7.5 16.5a3.5 3.5 0 0 1 0-5l2-2"/><path d="M16.5 7.5a3.5 3.5 0 0 1 0 5l-2 2"/>',
    words: SVG_OPEN + '<path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v12.5H7.5A2.5 2.5 0 0 1 5 17V4.5Z"/><path d="M9 15l2.5-6 2.5 6"/><path d="M10 13h3"/>',
    target: SVG_OPEN + '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>',
    headphones: SVG_OPEN + '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.4" height="6.4" rx="1.8"/><rect x="16.6" y="14" width="4.4" height="6.4" rx="1.8"/>',
    pencil: SVG_OPEN + '<path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/><path d="M13.5 7.5l3 3"/>',
    swap: SVG_OPEN + '<path d="M4 8h13"/><path d="M14 5l3 3-3 3"/><path d="M20 16H7"/><path d="M10 13l-3 3 3 3"/>',
    printer: SVG_OPEN + '<path d="M7 8V4.5h10V8"/><path d="M7 17H5.4A1.4 1.4 0 0 1 4 15.6v-5.2A1.4 1.4 0 0 1 5.4 9h13.2A1.4 1.4 0 0 1 20 10.4v5.2A1.4 1.4 0 0 1 18.6 17H17"/><path d="M7 13.5h10V21H7z"/><path d="M16.6 11.5h.01"/>',
    repeat: SVG_OPEN + '<path d="M4.5 10A5.5 5.5 0 0 1 10 4.5h7.5"/><path d="M15 2.5 18.5 4.5 15 6.5"/><path d="M19.5 14A5.5 5.5 0 0 1 14 19.5H6.5"/><path d="M9 17.5 5.5 19.5 9 21.5"/>'
  };

  /* ---------- 작은 도우미 ---------- */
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
    if (Array.isArray(children)) {
      children.forEach(function (c) { appendChildren(node, c); });
      return;
    }
    if (typeof children === "string" || typeof children === "number") {
      node.appendChild(document.createTextNode(String(children)));
      return;
    }
    node.appendChild(children);
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function icon(name, extraClass) {
    return el("span", { class: "ico " + (extraClass || ""), html: ICONS[name] || "" });
  }

  function iconBtn(name, label, handler, cls) {
    return el("button", {
      class: "icon-btn " + (cls || ""),
      type: "button",
      "aria-label": label,
      on: { click: handler }
    }, [icon(name)]);
  }

  function L() { return S.get().lang; }
  function course() { return D.courses[L()]; }
  function locale() { return course().locale; }
  function allSentences(lang) {
    var out = [];
    D.courses[lang || L()].units.forEach(function (u) {
      u.sentences.forEach(function (s) { out.push(s); });
    });
    return out;
  }
  /** 읽기 안내(병음 · 히라가나 등). 중국어는 pinyin, 일본어는 read를 쓴다. */
  function reading(s) {
    var r = (s && (s.read || s.pinyin)) || "";
    // 히라가나만 있는 일본어 문장처럼 읽기 안내가 문장과 같으면 한 번만 보여 줍니다.
    if (r && String(r).trim() === String(s.text).trim()) return "";
    return r;
  }
  function joiner() { return course().space ? " " : ""; }

  var UI = {
    view: "today",
    day: 1,
    card: { unit: 1, idx: 0, flipped: false },
    speak: { unit: 1, idx: 0, result: null },
    lesson: null,
    exam: { unit: 1, count: 10, type: "all" },
    bank: { tab: "bank", unitNo: 0, type: "all", count: 10 },
    run: null,
    report: null,
    reader: { bookId: null, page: 0, line: 0, playing: false, showKo: false },
    readerQuiz: null,
    chain: { filter: "goal", topic: "" },
    chainDrill: null,
    pron: null,
    dict: null,
    words: { tag: "", state: "all", hideKo: false, limit: 15, reveal: {} },
    mission: {},
    shadow: null,
    sori: null,
    soriRec: { status: "idle" },
    micOn: false,
    recog: null,
    sheetOpt: null,
    sipRun: null,
    rpFilter: null,
    rpRun: null,
    rpSip: {},
    rpHint: null,
    biz: null,
    bibleRun: null,
    bibleBook: "",
    bibleShowKo: true,
    output: {
      topicId: null,
      step: "think",
      show: { hint: {}, model: {} },
      timers: {},
      speech: { len: 30, sec: 0, status: "idle" },
      printTopic: null,
      printDiary: null,
      diaryNote: ""
    },
    baegot: null,
    grammar: null,
    grammarFocus: null,
    gmMri: null,
    tutor: null,
    tutorCfg: { tutorId: "jade", topicId: "today" },
    tutorCustom: { memo: "", sceneId: "", photo: "", photoName: "", err: "" },
    kessam: null,
    two: null,
    nodetour: null,
    egg: {
      tab: "story", storyId: null, chant: null,
      exp: {}, expFb: {}, why: {}, saved: {},
      ph: {}, pic: {}, picQuiz: null
    },
    v20Recog: null,
    chosen: { topicId: null, step: 1, vocabIdx: 0, quizAns: {}, quizResult: null, essayText: "", essayFb: null, showScript: false, speakShow: {} },
    jeongijo: { setId: null, phase: "idle", qs: [], idx: 0, picked: null, answers: [], left: 180, timer: null, result: null, clinic: null },
    noesegim: { tab: "cards", cardIdx: 0, match: null, waveIdx: 0, waveMine: null, waveResult: null, waveStatus: "idle", waveSource: "", verb: "get", prep: "up", quiz: null }
  };
  var roots = { top: null, main: null, tab: null };

  /* ---------- 소리 ---------- */
  var audioCtx = null;
  function beep(kind) {
    if (!S.get().prefs.sound) return;
    try {
      var Ctor = global.AudioContext || global.webkitAudioContext;
      if (!Ctor) return;
      audioCtx = audioCtx || new Ctor();
      if (audioCtx.state === "suspended" && audioCtx.resume) audioCtx.resume();
      var now = audioCtx.currentTime;
      var tones = kind === "win" ? [[660, 0], [880, 0.12], [1320, 0.24]]
        : kind === "wrong" ? [[220, 0], [180, 0.12]]
          : [[880, 0]];
      tones.forEach(function (t) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = kind === "wrong" ? "square" : "sine";
        osc.frequency.value = t[0];
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        var start = now + t[1];
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(kind === "wrong" ? 0.06 : 0.14, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
        osc.start(start);
        osc.stop(start + 0.2);
      });
    } catch (e) { /* 소리는 없어도 됩니다 */ }
  }

  function confetti() {
    var host = document.getElementById("confetti");
    if (!host) return;
    var colors = ["#58cc02", "#1cb0f6", "#ffc800", "#ff4b4b", "#ce82ff", "#ff9600"];
    for (var i = 0; i < 22; i++) {
      var p = document.createElement("i");
      p.className = "confetti-piece";
      p.setAttribute("style", "left:" + (Math.random() * 100).toFixed(1) + "%;background:" + colors[i % colors.length] +
        ";animation-delay:" + (Math.random() * 0.3).toFixed(2) + "s;width:" + (6 + Math.round(Math.random() * 6)) + "px");
      host.appendChild(p);
      (function (node) {
        if (typeof setTimeout === "function") {
          setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 2400);
        }
      })(p);
    }
  }

  /* ---------- 음성 ---------- */
  var Speech = (function () {
    var supported = typeof global.speechSynthesis !== "undefined" &&
      typeof global.SpeechSynthesisUtterance !== "undefined";
    var voices = [];
    function refresh() {
      if (!supported) return;
      try { voices = global.speechSynthesis.getVoices() || []; } catch (e) { voices = []; }
    }
    function pick(loc) {
      refresh();
      var base = loc.split("-")[0].toLowerCase();
      var matches = voices.filter(function (v) {
        return v && v.lang && String(v.lang).toLowerCase().indexOf(base) === 0;
      });
      var want = loc.toLowerCase();
      var exact = matches.filter(function (v) {
        return String(v.lang).toLowerCase().replace("_", "-") === want;
      });
      var pool = exact.length ? exact : matches;
      var local = pool.filter(function (v) { return v.localService; });
      return local[0] || pool[0] || null;
    }
    function speak(text, loc, rate) {
      if (!supported || !text) return false;
      try {
        global.speechSynthesis.cancel();
        var u = new global.SpeechSynthesisUtterance(text);
        u.lang = loc;
        u.rate = rate || 1;
        u.pitch = 1;
        var v = pick(loc);
        if (v) u.voice = v;
        global.speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    }
    function stop() {
      if (!supported) return;
      try { global.speechSynthesis.cancel(); } catch (e) { /* noop */ }
    }
    if (supported) {
      refresh();
      try {
        if (global.speechSynthesis.addEventListener) {
          global.speechSynthesis.addEventListener("voiceschanged", refresh);
        } else {
          global.speechSynthesis.onvoiceschanged = refresh;
        }
      } catch (e) { /* noop */ }
    }
    /** 한 문장을 읽고 끝나면 알려 줍니다. (오디오북 연속 재생용) */
    function speakCue(text, loc, rate, onEnd) {
      if (!supported || !text) {
        if (onEnd) onEnd(false);
        return false;
      }
      try {
        global.speechSynthesis.cancel();
        var u = new global.SpeechSynthesisUtterance(text);
        u.lang = loc;
        u.rate = rate || 1;
        u.pitch = 1;
        var v = pick(loc);
        if (v) u.voice = v;
        u.onend = function () { if (onEnd) onEnd(true); };
        u.onerror = function () { if (onEnd) onEnd(false); };
        global.speechSynthesis.speak(u);
        return true;
      } catch (e) {
        if (onEnd) onEnd(false);
        return false;
      }
    }
    return { supported: supported, speak: speak, speakCue: speakCue, stop: stop, refresh: refresh };
  })();

  function rateFor(slow) {
    var r = course().rate || { normal: 0.95, slow: 0.6 };
    return slow ? r.slow : r.normal;
  }

  function playSentence(s, slow) {
    var ok = Speech.speak(s.text, locale(), rateFor(slow));
    if (!ok) toast("이 브라우저에서는 음성 재생을 지원하지 않아요.");
    return ok;
  }

  function stopRecognize() {
    if (UI.recog) {
      try { UI.recog.abort(); } catch (e) { /* noop */ }
      UI.recog = null;
    }
    UI.micOn = false;
  }

  function micErrorMessage(code) {
    if (code === "not-allowed" || code === "service-not-allowed") {
      return "마이크를 쓸 수 없어요. 아이폰 홈 화면 앱에서는 인식이 제한될 수 있어요. '직접 말해봤어요'를 눌러도 학습은 이어져요.";
    }
    if (code === "no-speech") return "잘 안 들렸어요. 조금 크게 다시 말해 볼까요?";
    if (code === "audio-capture") return "마이크를 찾지 못했어요. 기기 설정을 확인해 주세요.";
    if (code === "network") return "인터넷 연결이 필요해요. 연결을 확인한 뒤 다시 시도해 주세요.";
    if (code === "aborted") return "";
    return "음성 인식이 잠시 멈췄어요. 다시 시도하거나 '직접 말해봤어요'를 눌러 주세요.";
  }

  /* ---------- 알림/시트 ---------- */
  function toast(msg) {
    var host = document.getElementById("toast");
    if (!host) return;
    clear(host);
    host.appendChild(el("div", { class: "toast-inner", text: msg }));
    host.classList.add("is-on");
    if (typeof setTimeout === "function") {
      setTimeout(function () { host.classList.remove("is-on"); }, 2400);
    }
  }

  function openSheet(title, content) {
    var host = document.getElementById("modal");
    if (!host) return function () {};
    clear(host);
    var close = function () {
      clear(host);
      host.classList.remove("is-open");
    };
    sheetCloser = close;
    var body = el("div", { class: "sheet-body" }, content);
    var panel = el("div", { class: "sheet", role: "dialog", "aria-label": title }, [
      el("div", { class: "sheet-grip" }),
      el("h2", { class: "sheet-title", text: title }),
      body,
      el("button", { class: "btn btn-ghost", type: "button", on: { click: close } }, ["닫기"])
    ]);
    host.appendChild(el("div", { class: "sheet-back", on: { click: close } }));
    host.appendChild(panel);
    host.classList.add("is-open");
    return close;
  }

  function isStandalone() {
    try {
      if (global.navigator && global.navigator.standalone) return true;
      if (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) return true;
    } catch (e) { /* noop */ }
    return false;
  }

  function installSheet() {
    openSheet("홈 화면에 추가하기", [
      el("p", { class: "sheet-lead", text: "홈 화면 아이콘으로 열면 주소창 없이 앱처럼 전체 화면으로 쓸 수 있어요." }),
      el("ol", { class: "steps" }, [
        el("li", {}, [el("b", { text: "아이폰 Safari" }), el("span", { text: "에서 이 페이지를 열고 아래 공유 버튼(□↑)을 눌러요." })]),
        el("li", {}, [el("b", { text: "'홈 화면에 추가'" }), el("span", { text: "를 선택하고 오른쪽 위 '추가'를 눌러요." })]),
        el("li", {}, [el("b", { text: "홈 화면의 킹링고 아이콘" }), el("span", { text: "으로 열면 돼요. 오프라인에서도 실행돼요." })]),
        el("li", {}, [el("b", { text: "안드로이드 Chrome" }), el("span", { text: "은 오른쪽 위 메뉴 → '앱 설치'를 눌러요." })])
      ]),
      el("div", { class: "notice" }, [
        el("b", { text: "말하기 인식 안내" }),
        el("p", { text: "아이폰 홈 화면 앱에서는 마이크 인식이 막힐 수 있어요. 그때는 Safari 탭에서 쓰거나, 모든 문장에 있는 '직접 말해봤어요 ✓' 버튼으로 학습을 이어가면 돼요." })
      ])
    ]);
  }

  /* ---------- 공통 조각 ---------- */
  function chip(iconName, text, tone) {
    return el("span", { class: "chip chip-" + tone }, [icon(iconName, "chip-ico"), el("b", { text: text })]);
  }

  function bar(pct, tone) {
    return el("div", { class: "bar " + (tone || "") }, [el("span", { style: "width:" + C.clamp(pct, 0, 100) + "%" })]);
  }

  function ring(pct) {
    var r = 26;
    var circ = 2 * Math.PI * r;
    var len = (circ * C.clamp(pct, 0, 100)) / 100;
    var svg = '<svg viewBox="0 0 64 64" width="66" height="66" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="7"/>' +
      '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" ' +
      'stroke-dasharray="' + len.toFixed(1) + " " + circ.toFixed(1) + '" transform="rotate(-90 32 32)"/></svg>';
    return el("div", { class: "ring", html: svg }, [
      el("span", { class: "ring-num", text: pct + "%" }),
      el("span", { class: "ring-cap", text: "오늘 목표" })
    ]);
  }

  function viewHead(title, sub) {
    return el("div", { class: "view-head" }, [
      el("h1", { class: "view-title", text: title }),
      sub ? el("p", { class: "view-sub", text: sub }) : null
    ]);
  }

  function unitChips(selected, onPick) {
    var wrap = el("div", { class: "chips" });
    course().units.forEach(function (u) {
      var done = S.isUnitDone(u.id);
      var active = u.no === selected;
      wrap.appendChild(el("button", {
        class: "unit-chip" + (active ? " is-active" : "") + (done ? " is-done" : ""),
        type: "button",
        "aria-pressed": active ? "true" : "false",
        on: { click: function () { onPick(u.no); } }
      }, [
        el("span", { class: "unit-chip-emoji", text: u.emoji }),
        el("span", { class: "unit-chip-label", text: "Day " + u.no })
      ]));
    });
    return wrap;
  }

  /* ---------- 헤더 ---------- */
  function renderTop() {
    var top = roots.top;
    if (!top) return;
    clear(top);
    if (UI.view === "lesson") {
      renderLessonTop(top);
      return;
    }
    if (UI.view === "run") {
      renderRunTop(top);
      return;
    }
    if (UI.view === "report") {
      renderReportTop(top);
      return;
    }
    if (UI.view === "reader" || UI.view === "readerQuiz") {
      renderReaderTop(top);
      return;
    }
    if (UI.view === "chainDrill" || UI.view === "pronDrill" || UI.view === "shadow" ||
      UI.view === "sorituneListen" || UI.view === "sorituneBlock" || UI.view === "sorituneEar" ||
      UI.view === "roleplayTalk") {
      renderDrillTop(top);
      return;
    }
    top.className = "topbar";
    var st = S.streakInfo();
    var todayXp = S.todayXp();
    var seg = el("div", { class: "seg", role: "tablist", "aria-label": "학습 언어" }, Object.keys(D.courses).map(function (code) { 
      var active = L() === code;
      return el("button", {
        class: "seg-btn" + (active ? " is-active" : ""),
        type: "button",
        role: "tab",
        "aria-selected": active ? "true" : "false",
        on: { click: function () { switchLang(code); } }
      }, [
        el("span", { class: "seg-flag", text: D.courses[code].flag }),
        el("span", { text: D.courses[code].name })
      ]);
    }));

    top.appendChild(el("div", { class: "top-row" }, [
      el("div", { class: "brand" }, [
        el("span", { class: "brand-mark", text: "K" }),
        el("span", { class: "brand-name", text: "킹링고" })
      ]),
      el("div", { class: "top-chips" }, [
        chip("flame", st.count > 0 ? st.count + "일" : "시작", "flame"),
        chip("bolt", String(S.totalXp()), "xp"),
        el("span", { class: "chip chip-goal" }, [
          el("span", { class: "top-goal-label", text: "오늘" }),
          el("b", { text: todayXp + " / " + D.dailyGoal })
        ])
      ])
    ]));
    top.appendChild(el("div", { class: "top-row top-row-2" }, [seg]));
    var inOutput = isOutputView();
    var inTutor = isTutorView();
    top.appendChild(el("div", { class: "mode-row", id: "modeRow" }, [
      el("button", {
        class: "mode-tab" + (!inOutput && !inTutor ? " is-active" : ""),
        type: "button", id: "modeLearn",
        "aria-pressed": !inOutput && !inTutor ? "true" : "false",
        on: {
          click: function () {
            if (!inOutput && !inTutor) return;
            Speech.stop();
            VoiceRec.stop();
            OutRec.stop();
            v20StopRecog();
            v20ClearTimers();
            UI.output.diaryNote = "";
            goTab("today");
          }
        }
      }, [el("span", { text: "📘 학습" })]),
      el("button", {
        class: "mode-tab" + (inOutput ? " is-active" : ""),
        type: "button", id: "modeOutput",
        "aria-pressed": inOutput ? "true" : "false",
        on: { click: openOutputHome }
      }, [el("span", { text: "✍️ 1일 1아웃풋" })]),
      el("button", {
        class: "mode-tab" + (inTutor ? " is-active" : ""),
        type: "button", id: "modeTutor",
        "aria-pressed": inTutor ? "true" : "false",
        on: { click: openTutor }
      }, [el("span", { text: "🤖 프리토크" })])
    ]));
  }

  /* ---------- 오늘 ---------- */
  function viewToday() {
    var unit = S.unitOf(L(), UI.day);
    var st = S.streakInfo();
    var todayXp = S.todayXp();
    var pct = C.percent(todayXp, D.dailyGoal);
    var doneCount = S.doneLessons(unit.id);
    var wrap = el("div", { class: "view view-today" });

    wrap.appendChild(el("section", { class: "hero" }, [
      el("div", { class: "hero-top" }, [
        el("div", { class: "hero-copy" }, [
          el("p", { class: "hero-hello", text: C.greeting() + ", 킹님" }),
          el("h1", { class: "hero-title", text: pct >= 100 ? "오늘 목표 달성! 🎉" : "오늘도 5분, 가볍게!" }),
          el("p", { class: "hero-sub", text: course().heroSub })
        ]),
        ring(pct)
      ]),
      bar(pct, "on-hero"),
      el("div", { class: "hero-meta" }, [
        el("span", {}, [icon("bolt", "meta-ico"), el("span", { text: "오늘 " + todayXp + " / " + D.dailyGoal + " XP" })]),
        el("span", {}, [icon("flame", "meta-ico"), el("span", { text: st.count > 0 ? st.count + "일 연속" : "오늘부터 시작" })])
      ])
    ]));

    wrap.appendChild(scheduleEntryCard());
    wrap.appendChild(speak26Banner());
    wrap.appendChild(podo27Banner());
    wrap.appendChild(elea28Banner());
    wrap.appendChild(crew29Banner());
    wrap.appendChild(steady31Banner());
    wrap.appendChild(ewa32Banner());
    wrap.appendChild(april32Banner());
    wrap.appendChild(realdeal33Banner());
    wrap.appendChild(nexple35Banner());
    wrap.appendChild(classdayBanner());
    wrap.appendChild(plannerRxCard());
    wrap.appendChild(outputBanner());
    if (L() === "en") wrap.appendChild(twoBodyBanner());

    var sipCard = reviewHomeCard();
    if (sipCard) wrap.appendChild(sipCard);
    wrap.appendChild(printBanner());
    if (L() === "en") wrap.appendChild(twoMentorCard({ id: "twoNoteHome" }));

    wrap.appendChild(dailyTaskCard());

    if (!isStandalone() && !S.get().prefs.installDismissed) {
      wrap.appendChild(el("div", { class: "install-strip" }, [
        el("div", { class: "install-copy" }, [
          el("b", { text: "홈 화면에 추가하면 앱처럼 써요" }),
          el("span", { text: "주소창 없이 전체 화면, 오프라인 실행" })
        ]),
        el("button", { class: "btn btn-small btn-blue", type: "button", on: { click: installSheet } }, ["방법 보기"]),
        iconBtn("close", "안내 닫기", function () {
          S.setPref("installDismissed", true);
          render();
        }, "install-close")
      ]));
    }

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "14일 코스" }),
      el("span", { class: "section-right", text: "Day " + unit.no + " / " + course().units.length })
    ]));
    var days = el("div", { class: "days", role: "group", "aria-label": "학습 날짜 선택" });
    var activeBtn = null;
    course().units.forEach(function (u) {
      var done = S.isUnitDone(u.id);
      var active = u.no === UI.day;
      var btn = el("button", {
        class: "day-pill" + (done ? " is-done" : "") + (active ? " is-active" : ""),
        type: "button",
        "aria-pressed": active ? "true" : "false",
        "aria-label": "Day " + u.no + " " + u.title + (done ? " 완료" : ""),
        on: { click: function () { UI.day = u.no; UI.card.unit = u.no; UI.speak.unit = u.no; render(); } }
      }, [
        el("span", { class: "day-num", text: done ? "✓" : String(u.no) }),
        el("span", { class: "day-emoji", text: u.emoji })
      ]);
      if (active) activeBtn = btn;
      days.appendChild(btn);
    });
    wrap.appendChild(days);
    if (activeBtn && activeBtn.scrollIntoView) {
      try { activeBtn.scrollIntoView({ inline: "center", block: "nearest" }); } catch (e) { /* noop */ }
    }

    var lessonRows = el("div", { class: "lessons" });
    var nextLesson = null;
    D.lessons.forEach(function (lesson) {
      var done = S.isLessonDone(unit.id, lesson.no);
      if (!done && !nextLesson) nextLesson = lesson;
      lessonRows.appendChild(el("button", {
        class: "lesson-row tone-" + lesson.tone + (done ? " is-done" : ""),
        type: "button",
        on: { click: function () { startLesson(unit.no, lesson.no); } }
      }, [
        el("span", { class: "lesson-icon", text: lesson.emoji }),
        el("span", { class: "lesson-text" }, [
          el("span", { class: "lesson-title", text: lesson.title }),
          el("span", { class: "lesson-desc", text: lesson.desc })
        ]),
        el("span", { class: "lesson-state" }, [
          done ? el("span", { class: "state-done" }, [icon("check", "state-ico"), "완료"]) : el("span", { class: "state-go", text: "시작" }),
          icon("chevron", "lesson-chev")
        ])
      ]));
    });

    wrap.appendChild(el("section", { class: "unit-card" }, [
      el("div", { class: "unit-head" }, [
        el("span", { class: "unit-emoji", text: unit.emoji }),
        el("div", { class: "unit-copy" }, [
          el("p", { class: "unit-day", text: "DAY " + unit.no + " · " + course().name }),
          el("h2", { class: "unit-title", text: unit.title }),
          el("p", { class: "unit-goal", text: unit.goal })
        ])
      ]),
      el("div", { class: "unit-progress" }, [
        el("span", { class: "unit-progress-text", text: doneCount + " / " + D.lessons.length + " 수업 완료" }),
        bar(C.percent(doneCount, D.lessons.length), "green")
      ]),
      lessonRows,
      el("button", {
        class: "btn btn-primary btn-wide",
        type: "button",
        on: {
          click: function () {
            startLesson(unit.no, nextLesson ? nextLesson.no : 1);
          }
        }
      }, [nextLesson ? "이어서 하기 · " + nextLesson.title : "복습하기 · 문장 익히기"])
    ]));

    var tipIndex = (unit.no - 1) % unit.sentences.length;
    var sample = unit.sentences[tipIndex];    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "더 배우기" }),
      el("span", { class: "section-right", text: course().name + " 14단원" })
    ]));
    var featureGrid = el("div", { class: "feature-grid" });
    featureGrid.appendChild(featureTile("mic", "배곳 10분 코스", "완료 " + S.baegot.doneCount() + " / " + BG().scenes.length + "장면", "orange", openBaegot));
    featureGrid.appendChild(featureTile("pencil", "서술형 문법", "완료 " + S.grammar.doneCount() + " / " + GR().items.length + "문장", "green", openGrammar));
    featureGrid.appendChild(featureTile("headphones", "베더스피크 프리토크", "3인 튜터 · " + S.get().tutor.turns + "턴", "blue", openTutor));
    var rnLast = S.ringle.last();
    featureGrid.appendChild(featureTile("target", "💎 링글 CAFP 진단", rnLast ? "레벨 " + rnLast.level + " · OPIc " + ((rnLast.grades && rnLast.grades.opic && rnLast.grades.opic.grade) || "—") : "프리토크 3턴 진단", "purple", openRingle));
    featureGrid.appendChild(featureTile("book", "📰 브리핑 토론", "아티클 " + RN().BRIEFS.length + "편 · 완료 " + S.ringle.briefCount(), "blue", openBriefing));
    featureGrid.appendChild(featureTile("bolt", "⚡ 3초 스피드 입트기", SU().ITEMS.length + "문장 · " + S.ringle.speakStats().runs + "회 완주", "yellow", openSpeakUp));
    featureGrid.appendChild(featureTile("repeat", "🔄 최선 순환 4스킬", "주제 " + CS().TOPICS.length + "개 · 에세이 2중 첨삭", "green", openChosen));
    featureGrid.appendChild(featureTile("refresh", "⏱ 정이조 3분 리뷰", "WING " + S.jeongijo.stage().name + " · 약점 클리닉", "blue", openJeongijo));
    featureGrid.appendChild(featureTile("speaker", "🧠 뇌새김 그림·파형", "그림 카드 " + NSG().CARDS.length + " · 동사×전치사 " + NSG().COMBOS_LIST.length, "purple", openNoesegim));
    featureGrid.appendChild(featureTile("bolt", "⚡ 스픽 집중 말하기", "오늘 " + S.speak26.counter().today + " / 100문장 · Lv." + S.speak26.level().level, "yellow", openSpeak26));
    featureGrid.appendChild(featureTile("speaker", "🍇 포도스피킹 더블팩", "일본어·영어 8강좌 · 완료 " + S.podo27.stats().sessions + "회", "purple", openPodo27));
    featureGrid.appendChild(featureTile("star", "🌟 엘리아 AI 튜터 & CEFR 8단계", "CEFR 8단계 · 진행 " + elea28Pct() + "%", "yellow", openElea28));
    featureGrid.appendChild(featureTile("bolt", "🏋️ 크루잉글리쉬 영어 PT", "오늘 " + crew29Tracker().todaySets + "세트 · 84일 " + crew29Tracker().pct + "%", "orange", openCrew29));
    featureGrid.appendChild(featureTile("star", "💌 Steady365 데일리 드롭", steady31Sub(), "blue", openSteady31));
    featureGrid.appendChild(featureTile("book", "📖 EWA 탭 번역 리더", ewa32Sub(), "orange", openEwa32));
    featureGrid.appendChild(featureTile("star", "🎨 April α 창의·파닉스", april32Sub(), "purple", openApril32));
    featureGrid.appendChild(featureTile("mic", "🗣 나를 말하는 영어 · 리얼딜", realdeal33Sub(), "blue", openRealDeal33));
    featureGrid.appendChild(featureTile("book", "🗓️ 통합 편성표", schedule33Sub(), "green", openSchedule33));
    featureGrid.appendChild(featureTile("words", "📚 말해보카 어휘·리그", malhae34Sub(), "green", openMalhae34));
    featureGrid.appendChild(featureTile("pencil", "🗒️ 2문항 2027 영어교육 계획서", nexple35Sub(), "purple", openNexple35));
    featureGrid.appendChild(featureTile("book", "🏫 클래스데이 전과목 팩", classdaySub(), "blue", openClassdayPack));
    if (L() === "en") {
      featureGrid.appendChild(featureTile("pencil", "케쌤 5형식 영작", "완료 " + S.kessam.doneCount() + " / " + KS().items.length + "문장", "blue", openKessam));
      featureGrid.appendChild(featureTile("target", "영어인바디 진단", "9단계 · " + (S.two.last() ? S.two.last().step + "단계" : "진단 전"), "green", openTwoBody));
      featureGrid.appendChild(featureTile("book", "🥚 에그 스토리", "스토리 " + S.egg.doneCount() + " / " + EG().STORIES.length + " · 파닉스 " + S.egg.phonicsDoneCount() + " / " + EG().PHONICS.length, "orange", function () { openEgg("story"); }));
    }
    if (L() === "zh") {
      featureGrid.appendChild(featureTile("book", "한 장 중국어 지도", "학습 " + S.nodetour.doneCount() + " / " + NT().maps.length + "장", "orange", openNodetour));
    }
    featureGrid.appendChild(featureTile("pencil", "1일 1아웃풋", "완료 " + S.output.doneCount() + " / " + OUT().topics.length, "purple", function () {
      openOutput();
    }));
    featureGrid.appendChild(featureTile("mic", "1:1 롤플레이", "완료 " + S.roleplay.doneCount() + " / " + S.roleplay.totalCount(), "rose", openRoleplay));
    featureGrid.appendChild(featureTile("exam", "단원평가", "통과 " + S.passedExamCount() + " / " + course().units.length, "green", function () {
      UI.view = "exam";
      render();
    }));
    featureGrid.appendChild(featureTile("bank", "문제은행", "오답 " + S.wrongCount() + "문항", "blue", function () {
      UI.bank.tab = "bank";
      UI.view = "bank";
      render();
    }));
    featureGrid.appendChild(featureTile("book", "영어원서", "완독 " + S.libraryDoneCount() + " / " + RD().books.length, "orange", function () {
      UI.view = "library";
      render();
    }));
    featureGrid.appendChild(featureTile("link", "사슬훈련", "완료 " + S.chainDoneCount() + " / " + CH().byLang(L()).length, "purple", function () {
      UI.view = "chain";
      render();
    }));
    featureGrid.appendChild(featureTile("target", "비즈니스 사슬", "완료 " + S.biz.doneCount() + " / " + BIZ().topics.length + "주제", "blue", openBiz));
    featureGrid.appendChild(featureTile("star", "영어성경 암송", "암송 " + S.bible.doneCount() + " / " + BIB().count + " · 스톤 " + S.bible.stones(), "yellow", openBible));
    featureGrid.appendChild(featureTile("speaker", "발음특강", "특강 " + PR().byLang(L()).length + "개", "orange", function () {
      UI.view = "pron";
      render();
    }));
    featureGrid.appendChild(featureTile("words", "단어집", "외운 " + S.wordMasteredCount() + " / " + WD().byLang(L()).length, "blue", function () {
      UI.view = "words";
      render();
    }));
    featureGrid.appendChild(featureTile("target", "실전미션", "평일 연속 " + S.missionStreak() + "일", "green", function () {
      UI.view = "mission";
      render();
    }));
    featureGrid.appendChild(featureTile("mic", "쉐도잉", "0.8× · 1.0×", "rose", function () {
      startShadow();
    }));
    featureGrid.appendChild(featureTile("pencil", "딕테이션", "빈칸 듣기", "yellow", function () {
      startDictation();
    }));
    wrap.appendChild(featureGrid);
    wrap.appendChild(roleplayBanner());
    wrap.appendChild(mateBanner());
    wrap.appendChild(soriBanner());
    wrap.appendChild(nativeBanner());

    wrap.appendChild(el("div", { class: "quick-row" }, [
      el("button", {
        class: "btn btn-ghost btn-small",
        type: "button",
        on: { click: function () { UI.card.unit = unit.no; UI.card.idx = 0; UI.card.flipped = false; UI.view = "cards"; render(); } }
      }, ["🃏 문장 카드로 복습"]),
      el("button", {
        class: "btn btn-ghost btn-small",
        type: "button",
        on: { click: function () { UI.speak.unit = unit.no; UI.speak.idx = 0; UI.speak.result = null; UI.view = "speak"; render(); } }
      }, ["🎤 따라 말하기 연습"])
    ]));

    wrap.appendChild(trackCard());

    wrap.appendChild(el("section", { class: "card today-sentence" }, [
      el("div", { class: "section-head section-head-tight" }, [
        el("h2", { text: "오늘의 한 문장" }),
        el("span", { class: "section-right", text: unit.title })
      ]),
      el("p", { class: "target target-sm", lang: L(), text: sample.text }),
      reading(sample) ? el("p", { class: "pinyin", text: reading(sample) }) : null,
      el("p", { class: "ko-line", text: sample.ko }),
      el("div", { class: "audio-row" }, [
        el("button", { class: "btn btn-blue btn-small", type: "button", on: { click: function () { playSentence(sample, false); } } },
          [icon("speaker", "btn-ico"), "듣기"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playSentence(sample, true); } } },
          [icon("slow", "btn-ico"), "천천히"]),
        el("button", {
          class: "btn btn-ghost btn-small",
          type: "button",
          on: { click: function () { UI.speak.unit = unit.no; UI.speak.idx = tipIndex; UI.speak.result = null; UI.view = "speak"; render(); } }
        }, ["말해보기"])
      ])
    ]));

    wrap.appendChild(el("section", { class: "card tip-card" }, [
      el("span", { class: "tip-emoji", text: "💡" }),
      el("p", { class: "tip-copy", text: course().tip })
    ]));

    return wrap;
  }

  /* ---------- 오늘: 더 배우기 카드 ---------- */
  function featureTile(iconName, title, sub, tone, handler) {
    return el("button", {
      class: "feature-tile ft-" + tone,
      type: "button",
      on: { click: handler }
    }, [
      el("span", { class: "feature-ico" }, [icon(iconName)]),
      el("span", { class: "feature-title", text: title }),
      el("span", { class: "feature-sub", text: sub })
    ]);
  }

  /* ---------- 문장 암기(플래시카드) ---------- */
  function viewCards() {
    var unit = S.unitOf(L(), UI.card.unit || UI.day);
    var idx = C.clamp(UI.card.idx, 0, unit.sentences.length - 1);
    var s = unit.sentences[idx];
    var mastered = S.unitMastered(unit.id);
    var wrap = el("div", { class: "view view-cards" });

    wrap.appendChild(viewHead("문장 암기", "카드를 뒤집으며 뜻과 문장을 연결해요"));
    wrap.appendChild(unitChips(unit.no, function (no) {
      UI.card.unit = no; UI.card.idx = 0; UI.card.flipped = false; render();
    }));

    wrap.appendChild(el("div", { class: "card-progress" }, [
      el("span", { class: "card-progress-text", text: (idx + 1) + " / " + unit.sentences.length }),
      el("span", { class: "card-progress-mastered", text: "외운 문장 " + mastered + "개" })
    ]));

    var card = el("div", { class: "flash" + (UI.card.flipped ? " is-flipped" : ""), role: "button", tabindex: "0", "aria-label": "카드 뒤집기" }, [
      el("div", { class: "flash-inner" }, [
        el("div", { class: "flash-face flash-front" }, [
          el("span", { class: "flash-tag", text: "한국어 뜻" }),
          el("p", { class: "flash-ko", text: s.ko }),
          el("span", { class: "flash-hint", text: "탭해서 문장 보기 ↻" }),
          S.isMastered(s.id) ? el("span", { class: "mastered-badge" }, [icon("check", "badge-ico"), "외운 문장"]) : null
        ]),
        el("div", { class: "flash-face flash-back" }, [
          el("span", { class: "flash-tag", text: course().native }),
          el("p", { class: "flash-text", lang: L(), text: s.text }),
          reading(s) ? el("p", { class: "flash-pinyin", text: reading(s) }) : null,
          el("button", {
            class: "round-btn round-btn-blue",
            type: "button",
            "aria-label": "문장 듣기",
            on: { click: function (ev) { ev.stopPropagation(); playSentence(s, false); } }
          }, [icon("speaker")]),
          el("span", { class: "flash-hint", text: "탭하면 뜻으로 돌아가요" })
        ])
      ])
    ]);
    card.addEventListener("click", function () {
      UI.card.flipped = !UI.card.flipped;
      if (card.classList && card.classList.toggle) card.classList.toggle("is-flipped");
    });
    card.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        UI.card.flipped = !UI.card.flipped;
        if (card.classList && card.classList.toggle) card.classList.toggle("is-flipped");
      }
    });
    wrap.appendChild(card);

    wrap.appendChild(el("div", { class: "flash-nav" }, [
      iconBtn("back", "이전 문장", function () {
        UI.card.idx = (idx - 1 + unit.sentences.length) % unit.sentences.length;
        UI.card.flipped = false; render();
      }, "nav-btn"),
      el("div", { class: "dots" }, unit.sentences.map(function (_, i) {
        return el("span", { class: "dot" + (i === idx ? " is-on" : "") });
      })),
      iconBtn("chevron", "다음 문장", function () {
        UI.card.idx = (idx + 1) % unit.sentences.length;
        UI.card.flipped = false; render();
      }, "nav-btn")
    ]));

    function advance(mark) {
      if (mark) {
        S.markMastered(s.id, true);
        beep("correct");
        toast("외웠어요! 문장 하나를 저장했어요");
      } else {
        toast("괜찮아요. 조금 뒤에 다시 만나요");
      }
      var next = idx + 1;
      if (next >= unit.sentences.length) {
        if (mark) { finishCards(unit); return; }
        next = 0;
      }
      UI.card.idx = next;
      UI.card.flipped = false;
      render();
    }

    wrap.appendChild(el("div", { class: "flash-actions" }, [
      el("button", { class: "btn btn-orange-ghost", type: "button", on: { click: function () { advance(false); } } }, ["아직 몰라요"]),
      el("button", { class: "btn btn-primary", type: "button", on: { click: function () { advance(true); } } }, ["외웠어요 ✓"])
    ]));

    wrap.appendChild(el("div", { class: "card-cta" }, [
      el("button", {
        class: "btn btn-ghost btn-wide", type: "button",
        on: { click: function () { startLesson(unit.no, 2); } }
      }, [icon("cards", "btn-ico"), "이 단원 문장 만들기"]),
      el("button", {
        class: "btn btn-ghost btn-wide", type: "button",
        on: { click: function () { UI.speak.unit = unit.no; UI.speak.idx = 0; UI.speak.result = null; UI.view = "speak"; render(); } }
      }, [icon("mic", "btn-ico"), "이 단원 말하기 연습"])
    ]));

    return wrap;
  }

  function finishCards(unit) {
    var mastered = S.unitMastered(unit.id);
    beep("win");
    confetti();
    openSheet("이 단원 카드를 모두 봤어요!", [
      el("p", { class: "sheet-lead", text: "Day " + unit.no + " · " + unit.title }),
      el("p", { class: "sheet-lead", text: "외운 문장 " + mastered + " / " + unit.sentences.length + "개. 이제 직접 말해 볼까요?" }),
      el("div", { class: "sheet-actions" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: function () { openSheetClose(); startLesson(unit.no, 4); } } }, ["말하기 수업 시작"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", on: { click: function () { openSheetClose(); UI.card.idx = 0; render(); } } }, ["카드 처음부터"])
      ])
    ]);
    UI.card.idx = 0;
    render();
  }

  var sheetCloser = null;
  function openSheetClose() {
    if (sheetCloser) sheetCloser();
  }

  /* ---------- 말하기 ---------- */
  function viewSpeak() {
    var unit = S.unitOf(L(), UI.speak.unit || UI.day);
    var idx = C.clamp(UI.speak.idx || 0, 0, unit.sentences.length - 1);
    var s = unit.sentences[idx];
    var wrap = el("div", { class: "view view-speak" });

    wrap.appendChild(viewHead("말하기 연습", "듣고 따라 말하면 발음이 잡혀요"));
    wrap.appendChild(unitChips(unit.no, function (no) {
      UI.speak.unit = no; UI.speak.idx = 0; UI.speak.result = null; render();
    }));

    var voice = buildVoiceCard(s, {
      showKo: true,
      onAttempt: function (ratio) { UI.speak.result = ratio; }
    });
    wrap.appendChild(voice.node);
    if (!Speech.supported) {
      wrap.appendChild(el("p", { class: "speech-note", text: "이 브라우저는 음성 재생을 지원하지 않아요. 병음과 뜻으로도 충분히 연습할 수 있어요." }));
    }

    wrap.appendChild(el("div", { class: "speak-nav" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button",
        on: { click: function () { UI.speak.idx = (idx - 1 + unit.sentences.length) % unit.sentences.length; UI.speak.result = null; render(); } }
      }, [icon("back", "btn-ico"), "이전"]),
      el("span", { class: "speak-count", text: (idx + 1) + " / " + unit.sentences.length }),
      el("button", {
        class: "btn btn-ghost btn-small", type: "button",
        on: { click: function () { UI.speak.idx = (idx + 1) % unit.sentences.length; UI.speak.result = null; render(); } }
      }, ["다음", icon("chevron", "btn-ico")])
    ]));

    wrap.appendChild(el("div", { class: "card tip-card" }, [
      el("span", { class: "tip-emoji", text: "🎧" }),
      el("p", { class: "tip-copy", text: "먼저 '천천히'로 듣고, 그다음 보통 속도로 들으며 따라 말해 보세요. 마이크가 안 되면 '직접 말해봤어요 ✓'로도 충분해요." })
    ]));

    return wrap;
  }

  /** 문장 하나를 듣고 따라 말하는 카드. Speak 탭과 말하기 수업에서 함께 씁니다. */
  function buildVoiceCard(s, opts) {
    opts = opts || {};
    var slow = !!S.get().prefs.slow;
    var card = el("div", { class: "voice-card" });
    var status = el("p", { class: "mic-status", "aria-live": "polite" },
      ["마이크를 누르고 문장을 따라 말해 보세요"]);
    var micBtn = null;
    var fallback = null;

    card.appendChild(el("p", { class: "target", lang: L(), text: s.text }));
    if (reading(s)) card.appendChild(el("p", { class: "pinyin", text: reading(s) }));
    if (opts.showKo !== false) card.appendChild(el("p", { class: "ko-line", text: s.ko }));

    var speedBtns = [];
    function applySpeed() {
      speedBtns.forEach(function (b) {
        var on = b.getAttribute("data-slow") === "1" ? slow : !slow;
        if (on) b.classList.add("is-active"); else b.classList.remove("is-active");
      });
    }
    var speedWrap = el("div", { class: "speed" }, [
      el("button", {
        class: "speed-btn", type: "button", dataset: { slow: "0" },
        on: { click: function () { slow = false; S.setPref("slow", false); applySpeed(); playSentence(s, false); } }
      }, ["보통"]),
      el("button", {
        class: "speed-btn", type: "button", dataset: { slow: "1" },
        on: { click: function () { slow = true; S.setPref("slow", true); applySpeed(); playSentence(s, true); } }
      }, ["천천히"])
    ]);
    speedBtns = speedWrap.children ? Array.prototype.slice.call(speedWrap.children) : [];

    card.appendChild(el("div", { class: "voice-audio" }, [
      el("button", {
        class: "play-btn", type: "button", "aria-label": "문장 듣기",
        on: { click: function () { playSentence(s, slow); } }
      }, [icon("speaker")]),
      el("button", {
        class: "btn btn-ghost btn-small", type: "button",
        on: { click: function () { playSentence(s, true); } }
      }, [icon("slow", "btn-ico"), "천천히 듣기"]),
      speedWrap
    ]));

    if (s.tip) {
      card.appendChild(el("div", { class: "tip-inline" }, [
        el("span", { class: "tip-inline-label", text: "발음 팁" }),
        el("span", { class: "tip-inline-text", text: s.tip })
      ]));
    }

    var feedbackSlot = el("div", { class: "feedback-slot", "aria-live": "polite" });
    card.appendChild(feedbackSlot);

    function attempt(ratio, transcript) {
      UI.micOn = false;
      if (micBtn) micBtn.classList.remove("is-listening");
      if (ratio === null) {
        status.textContent = "직접 말해봤어요! 소리 내어 읽는 것만으로도 충분해요.";
        status.className = "mic-status is-good";
      } else {
        status.textContent = "잘 들었어요. 아래 점수를 확인해 보세요.";
        status.className = "mic-status";
      }
      renderFeedback(feedbackSlot, ratio, transcript, s);
      if (opts.onAttempt) opts.onAttempt(ratio);
    }

    function setListening(on) {
      UI.micOn = on;
      if (micBtn) {
        if (on) micBtn.classList.add("is-listening");
        else micBtn.classList.remove("is-listening");
      }
      if (on) {
        status.textContent = "듣고 있어요… 문장을 말해 보세요";
        status.className = "mic-status is-live";
      }
    }

    function listen() {
      var Ctor = global.SpeechRecognition || global.webkitSpeechRecognition;
      if (!Ctor) {
        status.textContent = "이 브라우저는 말하기 인식을 지원하지 않아요. '직접 말해봤어요 ✓'를 눌러 주세요.";
        status.className = "mic-status is-warn";
        if (fallback) fallback.classList.add("is-attention");
        return;
      }
      stopRecognize();
      var rec;
      try {
        rec = new Ctor();
        rec.lang = locale();
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        rec.continuous = false;
        rec.onstart = function () { setListening(true); };
        rec.onresult = function (ev) {
          var transcript = "";
          try { transcript = ev.results[0][0].transcript || ""; } catch (e) { transcript = ""; }
          var ratio = C.similarity(s.text, transcript, L());
          setListening(false);
          attempt(ratio, transcript);
        };
        rec.onerror = function (ev) {
          setListening(false);
          var msg = micErrorMessage(ev && ev.error);
          if (msg) {
            status.textContent = msg;
            status.className = "mic-status is-warn";
          }
          if (fallback) fallback.classList.add("is-attention");
        };
        rec.onend = function () { setListening(false); };
        UI.recog = rec;
        rec.start();
        setListening(true);
      } catch (e) {
        setListening(false);
        status.textContent = "마이크를 시작하지 못했어요. '직접 말해봤어요 ✓'를 눌러 주세요.";
        status.className = "mic-status is-warn";
        if (fallback) fallback.classList.add("is-attention");
      }
    }

    card.appendChild(el("div", { class: "mic-wrap" }, [
      el("button", {
        class: "mic-btn", type: "button", "aria-label": "마이크로 따라 말하기",
        on: { click: listen }
      }, [icon("mic"), el("span", { class: "mic-btn-label", text: "눌러서 말하기" })]),
      status
    ]));

    fallback = el("button", {
      class: "btn btn-ghost btn-wide fallback-btn", type: "button",
      on: { click: function () { attempt(null, null); } }
    }, ["직접 말해봤어요 ✓"]);
    card.appendChild(fallback);

    applySpeed();
    return { node: card, status: status };
  }

  function renderFeedback(slot, ratio, transcript, s) {
    clear(slot);
    if (ratio === null) {
      slot.appendChild(el("div", { class: "fb fb-good" }, [
        el("span", { class: "fb-emoji", text: "👏" }),
        el("div", { class: "fb-copy" }, [
          el("p", { class: "fb-title", text: "직접 말해봤어요!" }),
          el("p", { class: "fb-desc", text: "다음 문장도 이어서 해볼까요?" })
        ])
      ]));
      return;
    }
    var fb = C.feedbackFor(ratio);
    var pct = Math.round(ratio * 100);
    var tone = fb.tone === "again" ? "bad" : fb.tone === "ok" ? "ok" : "good";
    slot.appendChild(el("div", { class: "fb fb-" + tone }, [
      el("span", { class: "fb-score", text: pct + "%" }),
      el("div", { class: "fb-copy" }, [
        el("p", { class: "fb-title", text: fb.title }),
        el("p", { class: "fb-desc", text: fb.desc }),
        transcript ? el("p", { class: "fb-heard", text: "들린 말: “" + transcript + "”" }) : null,
        el("p", { class: "fb-target", text: "문장: " + s.text })
      ])
    ]));
  }

  /* ---------- 진도 ---------- */
  function viewProgress() {
    var st = S.streakInfo();
    var wrap = el("div", { class: "view view-progress" });
    wrap.appendChild(viewHead("나의 진도", "쌓인 만큼 늘고 있어요"));

    wrap.appendChild(el("div", { class: "stats" }, [
      statCard("flame", "스트릭", st.count + "일", st.best ? "최고 " + st.best + "일" : "오늘 시작해요"),
      statCard("bolt", "총 XP", String(S.totalXp()), "오늘 +" + S.todayXp()),
      statCard("check", "외운 문장", S.masteredCount(L()) + "개", course().name + " 기준"),
      statCard("chart", "완료한 날", S.doneDays(L()) + " / " + course().units.length, "14일 코스")
    ]));

    wrap.appendChild(reportCard());

    wrap.appendChild(el("section", { class: "card week-card" }, [
      el("div", { class: "section-head section-head-tight" }, [
        el("h2", { text: "이번 주" }),
        el("span", { class: "section-right", text: st.activeToday ? "오늘 학습 완료" : "오늘도 화이팅" })
      ]),
      el("div", { class: "week" }, S.last7().map(function (d) {
        var day = C.parseKey(d.key).getDay();
        return el("div", { class: "week-day" }, [
          el("span", { class: "week-label", text: C.WEEKDAYS[day] }),
          el("span", {
            class: "week-dot" + (d.xp > 0 ? " is-on" : ""),
            text: d.xp > 0 ? "🔥" : C.parseKey(d.key).getDate()
          })
        ]);
      }))
    ]));

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: course().name + " 14일 코스" }),
      el("span", { class: "section-right", text: S.doneDays(L()) + "일 완료" })
    ]));

    var list = el("div", { class: "course-list" });
    course().units.forEach(function (u) {
      var doneLessons = S.doneLessons(u.id);
      var pct = C.percent(doneLessons, D.lessons.length);
      list.appendChild(el("button", {
        class: "course-row" + (S.isUnitDone(u.id) ? " is-done" : ""),
        type: "button",
        on: { click: function () { UI.day = u.no; UI.view = "today"; render(); } }
      }, [
        el("span", { class: "course-emoji", text: u.emoji }),
        el("span", { class: "course-copy" }, [
          el("span", { class: "course-title", text: "Day " + u.no + " · " + u.title }),
          el("span", { class: "course-bar" }, [bar(pct, "green")])
        ]),
        el("span", { class: "course-state", text: S.isUnitDone(u.id) ? "완료" : doneLessons ? doneLessons + "/4" : "—" })
      ]));
    });
    wrap.appendChild(list);

    wrap.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "코스" })]));
    wrap.appendChild(el("div", { class: "lang-summary" }, Object.keys(D.courses).map(function (code) {
      var c = D.courses[code];
      return el("button", {
        class: "lang-card" + (L() === code ? " is-active" : ""),
        type: "button",
        on: { click: function () { switchLang(code); } }
      }, [
        el("span", { class: "lang-flag", text: c.flag }),
        el("span", { class: "lang-name", text: c.name }),
        el("span", { class: "lang-meta", text: S.doneDays(code) + "/14일 · " + S.masteredCount(code) + "문장" })
      ]);
    })));

    if (D.apps && D.apps.length > 1) {
      wrap.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "함께 쓰는 앱" })]));
      wrap.appendChild(el("div", { class: "app-links" }, D.apps.map(function (a) {
        return el("a", {
          class: "app-link" + (a.active ? " is-active" : ""),
          href: a.href
        }, [
          el("span", { class: "app-link-name", text: a.name }),
          el("span", { class: "app-link-desc", text: a.active ? "지금 보고 있는 앱" : a.desc })
        ]);
      })));
    }

    var prefs = S.get().prefs;
    wrap.appendChild(el("section", { class: "card settings" }, [
      el("h2", { class: "settings-title", text: "설정" }),
      settingRow("소리 효과", "정답·오답 알림음", switchBtn(!!prefs.sound, function (v) {
        S.setPref("sound", v); if (v) beep("correct"); render();
      })),
      settingRow("기본 재생 속도", "문장을 처음 재생할 때", segSmall(prefs.slow, function (v) {
        S.setPref("slow", v); render();
      })),
      settingRow("음성 안내", Speech.supported ? "이 기기에서 재생 가능" : "음성 재생 미지원",
        el("span", { class: "settings-note", text: Speech.supported ? "정상" : "브라우저 한계" })),
      settingRow("홈 화면에 추가", "앱처럼 전체 화면으로", el("button", {
        class: "btn btn-ghost btn-small", type: "button", on: { click: installSheet }
      }, ["방법 보기"])),
      settingRow("학습 데이터", "XP·스트릭·기록 지우기", el("button", {
        class: "btn btn-danger-ghost btn-small", type: "button",
        on: {
          click: function () {
            var close = openSheet("학습 데이터를 지울까요?", [
              el("p", { class: "sheet-lead", text: "XP, 스트릭, 완료한 수업, 외운 문장이 모두 사라져요. 되돌릴 수 없어요." }),
              el("div", { class: "sheet-actions" }, [
                el("button", {
                  class: "btn btn-danger btn-wide", type: "button",
                  on: {
                    click: function () {
                      S.resetAll();
                      UI.day = 1; UI.card = { unit: 1, idx: 0, flipped: false };
                      UI.speak = { unit: 1, idx: 0, result: null };
                      if (close) close();
                      UI.view = "today";
                      render();
                      toast("학습 데이터를 새로 시작했어요");
                    }
                  }
                }, ["모두 지우기"]),
                el("button", { class: "btn btn-ghost btn-wide", type: "button", on: { click: function () { if (close) close(); } } }, ["그대로 두기"])
              ])
            ]);
            sheetCloser = close;
          }
        }
      }, ["초기화"]))
    ]));

    wrap.appendChild(el("p", { class: "footnote", text: "킹링고 · 매일 영어·중국어·일본어 · 만든이 지니" }));
    return wrap;
  }

  function statCard(iconName, label, value, sub) {
    return el("div", { class: "stat" }, [
      el("span", { class: "stat-ico" }, [icon(iconName)]),
      el("span", { class: "stat-value", text: value }),
      el("span", { class: "stat-label", text: label }),
      el("span", { class: "stat-sub", text: sub })
    ]);
  }

  function settingRow(label, sub, control) {
    return el("div", { class: "setting-row" }, [
      el("div", { class: "setting-copy" }, [
        el("b", { class: "setting-label", text: label }),
        el("span", { class: "setting-sub", text: sub })
      ]),
      control
    ]);
  }

  function switchBtn(on, onChange) {
    return el("button", {
      class: "switch" + (on ? " is-on" : ""),
      type: "button",
      role: "switch",
      "aria-checked": on ? "true" : "false",
      on: {
        click: function () {
          onChange(!on);
        }
      }
    }, [el("span", { class: "switch-knob" })]);
  }

  function segSmall(slow, onChange) {
    return el("div", { class: "speed speed-sm" }, [
      el("button", {
        class: "speed-btn" + (!slow ? " is-active" : ""), type: "button",
        on: { click: function () { onChange(false); } }
      }, ["보통"]),
      el("button", {
        class: "speed-btn" + (slow ? " is-active" : ""), type: "button",
        on: { click: function () { onChange(true); } }
      }, ["천천히"])
    ]);
  }

  /* ---------- 수업 ---------- */
  function startLesson(unitNo, lessonNo) {
    var unit = S.unitOf(L(), unitNo || 1);
    var lesson = D.lessons[Math.max(0, Math.min(D.lessons.length - 1, (lessonNo || 1) - 1))];
    var steps = [];
    if (lesson.key === "quiz") {
      var qs = C.buildMeaningQuiz(unit.sentences, allSentences(L()), unit.sentences.length);
      qs.forEach(function (q) { steps.push({ type: "quiz", q: q, answered: false, correct: null, spoken: false }); });
    } else if (lesson.key === "build") {
      unit.sentences.forEach(function (s) {
        var tokens = C.tokenize(s);
        var bank = C.shuffle(tokens.map(function (t, i) { return { id: i, text: t }; }));
        steps.push({ type: "build", s: s, tokens: tokens, bank: bank, placed: [], status: "idle", attempts: 0, spoken: false });
      });
    } else if (lesson.key === "speak") {
      unit.sentences.forEach(function (s) { steps.push({ type: "speak", s: s, attempted: false }); });
    } else {
      unit.sentences.forEach(function (s) { steps.push({ type: "learn", s: s, spoken: false }); });
    }
    UI.lesson = {
      unit: unit,
      lesson: lesson,
      steps: steps,
      idx: 0,
      correct: 0,
      total: 0,
      result: null,
      finished: false
    };
    UI.view = "lesson";
    stopRecognize();
    try {
      if (global.history && global.history.pushState) global.history.pushState({ kingLesson: true }, "");
    } catch (e) { /* noop */ }
    render();
  }

  function currentStep() {
    return UI.lesson ? UI.lesson.steps[UI.lesson.idx] : null;
  }

  function renderLessonTop(top) {
    top.className = "topbar lesson-top";
    var lesson = UI.lesson;
    var pct = lesson ? C.percent(lesson.idx, lesson.steps.length) : 0;
    top.appendChild(el("div", { class: "lesson-top-row" }, [
      iconBtn("close", "수업 나가기", closeLesson, "close-btn"),
      el("div", { class: "lesson-progress" }, [bar(pct, "green")]),
      el("span", { class: "lesson-count", text: lesson ? (Math.min(lesson.idx + 1, lesson.steps.length)) + "/" + lesson.steps.length : "" })
    ]));
  }

  function closeLesson() {
    stopRecognize();
    var day = UI.lesson ? UI.lesson.unit.no : UI.day;
    var unitId = UI.lesson ? UI.lesson.unit.id : null;
    UI.lesson = null;
    UI.view = "today";
    // 방금 그날을 모두 끝냈으면 다음 날로 넘어가 있어요.
    UI.day = unitId && S.isUnitDone(unitId) ? S.currentDayNo(L()) : day;
    render();
  }

  function viewLesson() {
    var lesson = UI.lesson;
    if (!lesson) return el("div", { class: "view" });
    if (lesson.finished) return renderResult();

    var step = currentStep();
    var body = el("div", { class: "lesson-body" });
    var foot = el("div", { class: "lesson-foot" });
    var wrap = el("div", { class: "view view-lesson" });

    wrap.appendChild(el("div", { class: "lesson-meta" }, [
      el("span", { class: "lesson-emoji", text: lesson.lesson.emoji }),
      el("span", { class: "lesson-name", text: "Day " + lesson.unit.no + " · " + lesson.unit.title }),
      el("span", { class: "lesson-xp", text: "+" + lesson.lesson.xp + " XP" })
    ]));

    if (step.type === "learn") renderLearnStep(step, body, foot);
    else if (step.type === "build") renderBuildStep(step, body, foot);
    else if (step.type === "quiz") renderQuizStep(step, body, foot);
    else renderSpeakStep(step, body, foot);

    wrap.appendChild(body);
    wrap.appendChild(foot);
    return wrap;
  }

  function footButton(label, handler, opts) {
    opts = opts || {};
    return el("button", {
      class: "btn btn-wide " + (opts.tone === "ghost" ? "btn-ghost" : "btn-primary") + (opts.disabled ? " is-disabled" : ""),
      type: "button",
      disabled: opts.disabled ? "disabled" : false,
      on: {
        click: function () {
          if (opts.disabled) return;
          handler();
        }
      }
    }, [label]);
  }

  function nextStep() {
    var lesson = UI.lesson;
    if (!lesson) return;
    stopRecognize();
    if (lesson.idx >= lesson.steps.length - 1) {
      finishLesson();
      return;
    }
    lesson.idx += 1;
    render();
  }

  function finishLesson() {
    var lesson = UI.lesson;
    if (!lesson) return;
    var accuracy = lesson.total > 0 ? Math.round((lesson.correct / lesson.total) * 100) : null;
    var res = S.completeLesson(lesson.unit, lesson.lesson, { accuracy: accuracy });
    lesson.result = {
      xp: res.xp,
      first: res.first,
      accuracy: accuracy,
      correct: lesson.correct,
      total: lesson.total
    };
    lesson.finished = true;
    beep("win");
    confetti();
    render();
  }

  function renderResult() {
    var lesson = UI.lesson;
    var res = lesson.result || { xp: 0, first: false, accuracy: null };
    var perfect = res.accuracy !== null && res.accuracy === 100;
    var wrap = el("div", { class: "view view-result" });
    var goalDone = S.todayXp() >= D.dailyGoal;

    wrap.appendChild(el("div", { class: "result-hero" }, [
      el("span", { class: "result-emoji", text: perfect ? "🏆" : "🎉" }),
      el("h1", { class: "result-title", text: res.first ? "수업 완료!" : "복습 완료!" }),
      el("p", { class: "result-sub", text: "Day " + lesson.unit.no + " · " + lesson.lesson.title }),
      el("div", { class: "result-xp" }, [
        icon("bolt", "result-xp-ico"),
        el("span", { text: res.xp > 0 ? "+" + res.xp + " XP" : "XP는 이미 받았어요" })
      ])
    ]));

    var rows = el("div", { class: "result-rows" });
    rows.appendChild(resultRow("정확도", res.accuracy === null ? "끝까지 완료" : res.accuracy + "%"));
    rows.appendChild(resultRow("오늘 XP", S.todayXp() + " / " + D.dailyGoal));
    rows.appendChild(resultRow("스트릭", S.streakInfo().count + "일 연속 🔥"));
    rows.appendChild(resultRow("이 단원", S.doneLessons(lesson.unit.id) + " / 4 수업"));
    wrap.appendChild(rows);

    if (S.isUnitDone(lesson.unit.id)) {
      wrap.appendChild(el("div", { class: "goal-banner" }, ["Day " + lesson.unit.no + " 완료! 이 단원 문장 5개를 모두 익혔어요 🎉"]));
    }
    if (goalDone) {
      wrap.appendChild(el("div", { class: "goal-banner" }, ["오늘의 목표 달성! 🎉 내일도 이어서 만나요"]));
    }

    var nextLessonNo = lesson.lesson.no < D.lessons.length ? lesson.lesson.no + 1 : 0;
    var nextDayNo = lesson.unit.no + 1;
    wrap.appendChild(el("div", { class: "result-actions" }, [
      el("button", {
        class: "btn btn-primary btn-wide", type: "button",
        on: {
          click: function () {
            if (nextLessonNo) startLesson(lesson.unit.no, nextLessonNo);
            else if (nextDayNo <= course().units.length) startLesson(nextDayNo, 1);
            else finishDayAll();
          }
        }
      }, [nextLessonNo ? "다음 수업 · " + D.lessons[nextLessonNo - 1].title : "다음 날로"]),
      el("button", {
        class: "btn btn-ghost btn-wide", type: "button",
        on: { click: function () { closeLesson(); } }
      }, ["오늘 화면으로"])
    ]));

    return wrap;
  }

  function finishDayAll() {
    beep("win");
    openSheet("14일 코스를 모두 끝냈어요!", [
      el("p", { class: "sheet-lead", text: "모든 코스를 언제든 다시 복습할 수 있어요. 꾸준함이 제일 큰 실력이에요." }),
      el("div", { class: "sheet-actions" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: function () { openSheetClose(); closeLesson(); } } }, ["확인"])
      ])
    ]);
  }

  function resultRow(label, value) {
    return el("div", { class: "result-row" }, [
      el("span", { class: "result-row-label", text: label }),
      el("b", { class: "result-row-value", text: value })
    ]);
  }

  /* --- 1) 익히기 --- */
  function renderLearnStep(step, body, foot) {
    var s = step.s;
    var lesson = UI.lesson;
    body.appendChild(el("p", { class: "eyebrow", text: "새 문장 " + (lesson.idx + 1) + " / " + lesson.steps.length }));

    body.appendChild(el("div", { class: "card learn-card" }, [
      el("p", { class: "target", lang: L(), text: s.text }),
      reading(s) ? el("p", { class: "pinyin", text: reading(s) }) : null,
      el("div", { class: "audio-row" }, [
        el("button", { class: "btn btn-blue btn-small", type: "button", on: { click: function () { playSentence(s, false); } } },
          [icon("speaker", "btn-ico"), "듣기"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playSentence(s, true); } } },
          [icon("slow", "btn-ico"), "천천히"])
      ]),
      el("div", { class: "learn-divider" }),
      el("p", { class: "ko-line", text: s.ko }),
      s.tip ? el("div", { class: "tip-inline" }, [
        el("span", { class: "tip-inline-label", text: course().tipLabel }),
        el("span", { class: "tip-inline-text", text: s.tip })
      ]) : null
    ]));

    if (!step.spoken) {
      step.spoken = true;
      playSentence(s, S.get().prefs.slow);
    }

    foot.appendChild(footButton(lesson.idx >= lesson.steps.length - 1 ? "완료하기" : "다음 문장", nextStep));
  }

  /* --- 2) 문장 만들기 --- */
  function renderBuildStep(step, body, foot) {
    var lesson = UI.lesson;
    var s = step.s;
    body.appendChild(el("p", { class: "eyebrow", text: "문장 만들기 " + (lesson.idx + 1) + " / " + lesson.steps.length }));
    body.appendChild(el("p", { class: "ko-prompt", text: s.ko }));
    body.appendChild(el("div", { class: "build-audio" }, [
      el("button", { class: "btn btn-blue btn-small", type: "button", on: { click: function () { playSentence(s, false); } } },
        [icon("speaker", "btn-ico"), "문장 듣기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playSentence(s, true); } } },
        [icon("slow", "btn-ico"), "천천히"])
    ]));

    var slots = el("div", { class: "slots" + (step.status === "bad" ? " is-shake" : "") });
    if (!step.placed.length) {
      slots.appendChild(el("span", { class: "slots-empty", text: "아래 블록을 눌러 순서대로 놓아 보세요" }));
    } else {
      step.placed.forEach(function (tile, i) {
        slots.appendChild(el("button", {
          class: "tile tile-placed", type: "button",
          on: {
            click: function () {
              if (step.status === "ok") return;
              step.placed.splice(i, 1);
              step.bank.push(tile);
              step.status = "idle";
              render();
            }
          }
        }, [tile.text]));
      });
    }
    if (step.placed.length && step.placed.length < step.tokens.length) {
      slots.appendChild(el("span", { class: "slot-empty" }));
    }
    body.appendChild(slots);

    var bank = el("div", { class: "bank" });
    step.bank.forEach(function (tile) {
      bank.appendChild(el("button", {
        class: "tile", type: "button",
        on: {
          click: function () {
            if (step.status === "ok" || step.status === "reveal") return;
            var i = step.bank.indexOf(tile);
            if (i >= 0) step.bank.splice(i, 1);
            step.placed.push(tile);
            step.status = "idle";
            render();
          }
        }
      }, [tile.text]));
    });
    body.appendChild(bank);

    if (step.status === "ok") {
      body.appendChild(el("div", { class: "banner banner-good" }, [icon("check", "banner-ico"), "정답이에요! +2 XP"]));
    } else if (step.status === "bad") {
      body.appendChild(el("div", { class: "banner banner-bad" }, ["순서가 조금 달라요. 다시 맞춰 볼까요?"]));
    } else if (step.status === "reveal") {
      body.appendChild(el("div", { class: "banner banner-info" }, ["정답: " + s.text]));
    }

    var allPlaced = step.placed.length === step.tokens.length;
    if (step.status === "ok") {
      foot.appendChild(footButton(lesson.idx >= lesson.steps.length - 1 ? "완료하기" : "계속", nextStep));
    } else if (step.status === "bad") {
      foot.appendChild(footButton("다시 하기", function () {
        step.placed = [];
        step.bank = C.shuffle(step.bank.concat([]));
        step.status = "idle";
        render();
      }, { tone: "ghost" }));
    } else if (step.status === "reveal") {
      foot.appendChild(footButton("다음 문장", nextStep));
    } else {
      foot.appendChild(footButton("확인", function () {
        var userText = step.placed.map(function (t) { return t.text; }).join(joiner());
        var answerText = step.tokens.join(joiner());
        var ok = C.normalize(userText, L()) === C.normalize(answerText, L());
        lesson.total += 1;
        if (ok) {
          if (step.attempts === 0) lesson.correct += 1;
          step.status = "ok";
          S.addXp(2);
          beep("correct");
        } else {
          step.attempts += 1;
          step.status = step.attempts >= 2 ? "reveal" : "bad";
          beep("wrong");
        }
        render();
      }, { disabled: !allPlaced }));
    }
  }

  /* --- 3) 듣기 퀴즈 --- */
  function renderQuizStep(step, body, foot) {
    var lesson = UI.lesson;
    var q = step.q;
    body.appendChild(el("p", { class: "eyebrow", text: "듣기 퀴즈 " + (lesson.idx + 1) + " / " + lesson.steps.length }));
    body.appendChild(el("div", { class: "quiz-audio" }, [
      el("button", {
        class: "play-btn play-btn-lg", type: "button", "aria-label": "문장 다시 듣기",
        on: { click: function () { playSentence(q.sentence, false); } }
      }, [icon("speaker")])
    ]));
    body.appendChild(el("p", { class: "quiz-q", text: "무슨 뜻일까요?" }));
    if (!step.spoken) {
      step.spoken = true;
      playSentence(q.sentence, false);
    }

    var options = el("div", { class: "options" });
    q.options.forEach(function (opt) {
      var cls = " option";
      if (step.answered) {
        if (opt.correct) cls += " is-correct";
        else if (step.correct === false && opt.text === step.picked) cls += " is-wrong";
        cls += " is-locked";
      }
      options.appendChild(el("button", {
        class: "option-btn" + cls,
        type: "button",
        on: {
          click: function () {
            if (step.answered) return;
            step.answered = true;
            step.picked = opt.text;
            step.correct = !!opt.correct;
            lesson.total += 1;
            if (opt.correct) {
              lesson.correct += 1;
              S.addXp(2);
              beep("correct");
            } else {
              beep("wrong");
            }
            render();
          }
        }
      }, [
        el("span", { class: "option-mark" }, [opt.correct && step.answered ? icon("check") : null]),
        el("span", { class: "option-text", text: opt.text })
      ]));
    });
    body.appendChild(options);

    if (step.answered) {
      body.appendChild(el("div", { class: "banner " + (step.correct ? "banner-good" : "banner-bad") }, [
        step.correct ? "정답이에요! +2 XP" : "아쉬워요. 정답을 확인해 보세요."
      ]));
      body.appendChild(el("p", { class: "quiz-reveal", lang: L(), text: q.sentence.text + (reading(q.sentence) ? "  ·  " + reading(q.sentence) : "") }));
    }

    if (step.answered) {
      foot.appendChild(footButton(lesson.idx >= lesson.steps.length - 1 ? "완료하기" : "다음", nextStep));
    } else {
      foot.appendChild(el("p", { class: "foot-hint", text: "뜻을 고르면 다음으로 넘어갈 수 있어요" }));
    }
  }

  /* --- 4) 말하기 --- */
  function renderSpeakStep(step, body, foot) {
    var lesson = UI.lesson;
    var s = step.s;
    body.appendChild(el("p", { class: "eyebrow", text: "따라 말하기 " + (lesson.idx + 1) + " / " + lesson.steps.length }));

    var footBtn = footButton(
      lesson.idx >= lesson.steps.length - 1 ? "완료하기" : "다음 문장",
      function () { if (!step.attempted) return; nextStep(); }
    );
    if (!step.attempted) {
      footBtn.disabled = true;
      footBtn.setAttribute("disabled", "disabled");
      footBtn.classList.add("is-disabled");
    }
    var hint = step.attempted ? null : el("p", { class: "foot-hint", text: "한 번 말해 보면 다음으로 넘어갈 수 있어요" });
    foot.appendChild(footBtn);
    if (hint) foot.appendChild(hint);

    var voice = buildVoiceCard(s, {
      showKo: true,
      onAttempt: function () {
        step.attempted = true;
        footBtn.disabled = false;
        footBtn.removeAttribute("disabled");
        if (footBtn.classList) footBtn.classList.remove("is-disabled");
        if (hint && hint.parentNode) hint.parentNode.removeChild(hint);
      }
    });
    body.appendChild(voice.node);
  }

  /* =========================================================
   *  단원평가 · 문제은행 · 영어원서 도서관
   * ========================================================= */
  function BK() { return global.KingBank; }
  function RD() { return global.KING_READERS; }
  function PL() { return global.KingPlan; }
  function CH() { return global.KING_CHAIN; }
  function WD() { return global.KING_WORDS; }
  function PR() { return global.KING_PRON; }
  function MS() { return global.KING_MISSIONS; }
  function TRACKS() { return global.KING_TRACKS || []; }
  function trackId() { return S.get().prefs.track || "daily"; }
  function trackName() {
    var t = TRACKS().filter(function (x) { return x.id === trackId(); })[0];
    return t ? t.emoji + " " + t.name : "";
  }
  function findSentence(lang, id) {
    var course = D.courses[lang || L()];
    var hit = null;
    course.units.forEach(function (u) {
      u.sentences.forEach(function (s) { if (s.id === id) hit = s; });
    });
    return hit;
  }

  function playText(text, loc, rate) {
    var ok = Speech.speak(text, loc, rate);
    if (!ok) toast("이 브라우저에서는 음성 재생을 지원하지 않아요.");
    return ok;
  }

  function scoreTone(score) {
    if (!score) return "new";
    if (score >= 80) return "good";
    if (score >= 50) return "mid";
    return "low";
  }

  /* ---------- 단원평가 목록 ---------- */
  function viewExam() {
    var c = course();
    var units = c.units;
    var passed = 0;
    var sum = 0;
    var tried = 0;
    var tries = 0;
    units.forEach(function (u) {
      var r = S.examRecord(u.id);
      if (r.best > 0) { tried += 1; sum += r.best; }
      if (r.passed) passed += 1;
      tries += r.tries || 0;
    });

    var wrap = el("div", { class: "view view-exam" });
    wrap.appendChild(viewHead("단원평가", c.name + " 단원마다 10문항 · " + BK().PASS_SCORE + "점이면 통과예요"));

    wrap.appendChild(el("section", { class: "exam-summary" }, [
      el("div", { class: "exam-summary-main" }, [
        el("span", { class: "exam-summary-num", text: passed + " / " + units.length }),
        el("span", { class: "exam-summary-label", text: "통과한 단원" })
      ]),
      el("div", { class: "exam-summary-side" }, [
        el("span", { text: tried ? "평균 최고 " + Math.round(sum / tried) + "점" : "아직 응시 전이에요" }),
        el("span", { text: "응시 " + tries + "회 · 최고 점수는 계속 남아요" })
      ])
    ]));

    var list = el("div", { class: "exam-list" });
    units.forEach(function (u) {
      var r = S.examRecord(u.id);
      list.appendChild(el("button", {
        class: "exam-row" + (r.passed ? " is-passed" : ""),
        type: "button",
        on: { click: function () { startExam(u.no); } }
      }, [
        el("span", { class: "exam-emoji", text: u.emoji }),
        el("span", { class: "exam-copy" }, [
          el("span", { class: "exam-day", text: "DAY " + u.no }),
          el("span", { class: "exam-title", text: u.title }),
          el("span", { class: "exam-goal", text: u.goal })
        ]),
        el("span", { class: "exam-score is-" + scoreTone(r.best) }, [
          el("b", { text: r.best ? r.best + "점" : "미응시" }),
          el("span", { text: r.passed ? "통과 ✓" : (r.tries ? "다시 도전" : "10문항") })
        ])
      ]));
    });
    wrap.appendChild(list);
    wrap.appendChild(el("p", { class: "footnote", text: "듣기·뜻·빈칸·문장 배열·문장 고르기를 섞어 냅니다. 다시 응시해도 최고 점수가 남아요." }));
    return wrap;
  }

  function startExam(unitNo) {
    var c = course();
    var u = S.unitOf(L(), unitNo);
    var qs = BK().buildUnitExam(c, u);
    if (!qs.length) { toast("이 단원은 아직 문제를 만들 수 없어요."); return; }
    UI.exam.unit = unitNo;
    UI.run = {
      kind: "exam",
      unitId: u.id,
      unitNo: u.no,
      title: "DAY " + u.no + " · " + u.title,
      sub: "단원평가",
      questions: qs,
      idx: 0,
      answers: [],
      reveal: false,
      locked: false,
      pickIndex: null,
      order: null,
      pool: null
    };
    Speech.stop();
    UI.view = "run";
    render();
  }

  /* ---------- 문제은행 ---------- */
  function viewBank() {
    var c = course();
    var wrap = el("div", { class: "view view-bank" });
    wrap.appendChild(viewHead("문제은행", c.name + " 14단원 문제에서 골라 풀고, 틀린 문제는 오답노트에 모아요"));

    var wrongN = S.wrongCount();
    var seg = el("div", { class: "seg seg-block", role: "tablist", "aria-label": "문제은행 메뉴" }, [
      segBlockBtn("문제은행", UI.bank.tab !== "wrong", function () { UI.bank.tab = "bank"; render(); }),
      segBlockBtn("오답노트 " + wrongN, UI.bank.tab === "wrong", function () { UI.bank.tab = "wrong"; render(); })
    ]);
    wrap.appendChild(seg);

    if (UI.bank.tab === "wrong") {
      wrap.appendChild(wrongNoteSection());
    } else {
      wrap.appendChild(bankSection());
    }
    return wrap;
  }

  function segBlockBtn(label, active, handler) {
    return el("button", {
      class: "seg-btn" + (active ? " is-active" : ""),
      type: "button",
      role: "tab",
      "aria-selected": active ? "true" : "false",
      on: { click: handler }
    }, [el("span", { text: label })]);
  }

  function bankSection() {
    var c = course();
    var box = el("div", { class: "bank-wrap" });

    box.appendChild(el("section", { class: "mock-card" }, [
      el("span", { class: "mock-emoji", text: "🎲" }),
      el("div", { class: "mock-copy" }, [
        el("h2", { class: "mock-title", text: "랜덤 모의고사" }),
        el("p", { class: "mock-sub", text: "14단원에서 고르게 10문항이 나와요" })
      ]),
      el("button", { class: "btn btn-primary btn-small", type: "button", on: { click: startMock } }, ["시작"])
    ]));

    var filters = el("section", { class: "card filter-card" }, [
      el("div", { class: "section-head section-head-tight" }, [
        el("h2", { text: "직접 고르기" }),
        el("span", { class: "section-right", text: "지금 " + BK().bankCount(c, UI.bank) + "문항" })
      ])
    ]);

    var unitRow = el("div", { class: "chips" });
    unitRow.appendChild(filterChip("전체 단원", UI.bank.unitNo === 0, function () { UI.bank.unitNo = 0; render(); }));
    c.units.forEach(function (u) {
      unitRow.appendChild(filterChip("Day " + u.no, UI.bank.unitNo === u.no, function () { UI.bank.unitNo = u.no; render(); }));
    });
    filters.appendChild(el("p", { class: "filter-label", text: "단원" }));
    filters.appendChild(unitRow);

    var typeRow = el("div", { class: "chips" });
    typeRow.appendChild(filterChip("전체 유형", UI.bank.type === "all", function () { UI.bank.type = "all"; render(); }));
    BK().TYPES.forEach(function (t) {
      if (t.id === "read" && !course().units[0].sentences.every(function (s) { return !!(s.read || s.pinyin); })) return;
      typeRow.appendChild(filterChip(t.ico + " " + t.name, UI.bank.type === t.id, function () { UI.bank.type = t.id; render(); }));
    });
    filters.appendChild(el("p", { class: "filter-label", text: "유형" }));
    filters.appendChild(typeRow);

    var countSeg = el("div", { class: "seg seg-block seg-count" }, [5, 10, 20].map(function (n) {
      return segBlockBtn(n + "문항", UI.bank.count === n, function () { UI.bank.count = n; render(); });
    }));
    filters.appendChild(el("p", { class: "filter-label", text: "문항 수" }));
    filters.appendChild(countSeg);

    var available = BK().bankCount(c, UI.bank);
    var go = el("button", {
      class: "btn btn-primary btn-wide",
      type: "button",
      on: { click: startBankRun }
    }, [available ? UI.bank.count + "문항 풀기" : "조건에 맞는 문제가 없어요"]);
    if (!available) { go.disabled = true; go.classList.add("is-disabled"); }
    filters.appendChild(go);
    filters.appendChild(el("p", { class: "foot-hint", text: "듣기 문제는 소리로 나오고, 풀면 바로 채점해요" }));
    box.appendChild(filters);
    return box;
  }

  function filterChip(label, active, handler) {
    return el("button", {
      class: "unit-chip filter-chip" + (active ? " is-active" : ""),
      type: "button",
      "aria-pressed": active ? "true" : "false",
      on: { click: handler }
    }, [el("span", { class: "unit-chip-label", text: label })]);
  }

  function wrongNoteSection() {
    var entries = S.wrongEntries();
    var box = el("div", { class: "wrong-wrap" });

    if (!entries.length) {
      box.appendChild(el("section", { class: "empty-card" }, [
        el("span", { class: "empty-emoji", text: "🎯" }),
        el("h2", { class: "empty-title", text: "오답노트가 비어 있어요" }),
        el("p", { class: "empty-sub", text: "단원평가나 문제은행에서 틀린 문제가 여기에 자동으로 모여요. 다시 풀어 맞히면 사라져요." })
      ]));
      return box;
    }

    box.appendChild(el("div", { class: "wrong-head" }, [
      el("div", {}, [
        el("b", { class: "wrong-count", text: entries.length + "문항" }),
        el("span", { class: "wrong-sub", text: "틀린 문제만 모아 두었어요" })
      ]),
      el("button", { class: "btn btn-primary btn-small", type: "button", on: { click: function () { startWrongRun(null); } } }, ["모두 다시 풀기"])
    ]));

    var list = el("div", { class: "wrong-list" });
    entries.forEach(function (w) {
      var q = findQuestion(w);
      var label = q ? q.text : w.sentenceId;
      list.appendChild(el("div", { class: "wrong-row" }, [
        el("button", {
          class: "wrong-main",
          type: "button",
          on: { click: function () { startWrongRun([w.key]); } }
        }, [
          el("span", { class: "wrong-type", text: BK().typeName(w.type) }),
          el("span", { class: "wrong-text", text: label }),
          el("span", { class: "wrong-meta", text: "DAY " + w.unitNo + " · " + (w.count || 1) + "번 틀림" })
        ]),
        iconBtn("close", "오답노트에서 지우기", function () {
          S.removeWrong(w.key);
          render();
          toast("오답노트에서 지웠어요");
        }, "wrong-del")
      ]));
    });
    box.appendChild(list);
    return box;
  }

  /** 오답노트 항목의 문제를 현재 코스에서 다시 찾습니다. */
  function findQuestion(w) {
    var qs = BK().byKeys(course(), [w.key]);
    return qs[0] || null;
  }

  function startBankRun() {
    var c = course();
    var qs = BK().buildBank(c, UI.bank);
    if (!qs.length) { toast("조건에 맞는 문제가 없어요."); return; }
    var parts = [];
    parts.push(UI.bank.unitNo ? "DAY " + UI.bank.unitNo : "전체 단원");
    parts.push(UI.bank.type === "all" ? "모든 유형" : BK().typeName(UI.bank.type));
    openRun({
      kind: "bank",
      title: "문제은행",
      sub: parts.join(" · "),
      questions: qs
    });
  }

  function startMock() {
    var qs = BK().mockExam(course(), 10);
    if (!qs.length) { toast("문제를 만들 수 없어요."); return; }
    openRun({ kind: "mock", title: "랜덤 모의고사", sub: "14단원 고르게 10문항", questions: qs });
  }

  function startWrongRun(keys) {
    var list = keys || S.wrongEntries().map(function (w) { return w.key; });
    var qs = BK().byKeys(course(), list);
    if (!qs.length) { toast("다시 풀 문제가 없어요."); return; }
    openRun({ kind: "wrong", title: "오답노트", sub: qs.length + "문항 다시 풀기", questions: qs });
  }

  function openRun(opts) {
    UI.run = {
      kind: opts.kind,
      unitId: opts.unitId || null,
      unitNo: opts.unitNo || 0,
      title: opts.title,
      sub: opts.sub || "",
      questions: opts.questions,
      idx: 0,
      answers: [],
      reveal: true,
      locked: false,
      pickIndex: null,
      order: null,
      pool: null
    };
    Speech.stop();
    UI.view = "run";
    render();
  }

  /* ---------- 문제 풀기 (단원평가·문제은행 공통) ---------- */
  function viewRun() {
    var run = UI.run;
    if (!run || !run.questions.length) { UI.view = "today"; return el("div", { class: "view" }); }
    var q = run.questions[run.idx];
    var wrap = el("div", { class: "view view-run" });

    wrap.appendChild(el("div", { class: "run-meta" }, [
      el("span", { class: "run-type", text: BK().typeName(q.type) }),
      el("span", { class: "run-unit", text: run.kind === "exam" ? run.title : "DAY " + q.unitNo + " · " + q.unitTitle }),
      el("span", { class: "run-sub", text: run.kind === "exam" ? "" : (run.sub || "") })
    ]));

    var body = el("div", { class: "run-body" });
    renderQuestion(q, run, body);
    wrap.appendChild(body);
    wrap.appendChild(runFoot(run, q));
    return wrap;
  }

  function renderQuestion(q, run, body) {
    if (q.type === "listen") {
      body.appendChild(el("p", { class: "run-ask", text: "듣고 뜻을 고르세요" }));
      body.appendChild(el("div", { class: "run-audio" }, [
        el("button", {
          class: "play-btn",
          type: "button",
          "aria-label": "문장 듣기",
          on: { click: function () { playText(q.speak, locale(), (course().rate || {}).normal || 0.95); } }
        }, [icon("speaker")]),
        el("button", {
          class: "btn btn-ghost btn-small",
          type: "button",
          on: { click: function () { playText(q.speak, locale(), (course().rate || {}).slow || 0.6); } }
        }, [icon("slow", "btn-ico"), "천천히"])
      ]));
      if (run.locked) {
        body.appendChild(el("p", { class: "target target-sm", lang: q.lang, text: q.text }));
        if (q.read) body.appendChild(el("p", { class: "pinyin", text: q.read }));
      }
      renderChoiceOptions(q, run, body);
      return;
    }

    if (q.type === "meaning" || q.type === "read") {
      body.appendChild(el("p", { class: "run-ask", text: q.type === "read" ? "이 문장은 어떻게 읽을까요?" : "이 문장의 뜻은 무엇일까요?" }));
      body.appendChild(el("p", { class: "target target-sm", lang: q.lang, text: q.text }));
      if (q.type === "meaning" && q.read) body.appendChild(el("p", { class: "pinyin", text: q.read }));
      renderChoiceOptions(q, run, body);
      return;
    }

    if (q.type === "blank") {
      body.appendChild(el("p", { class: "run-ask", text: "빈칸에 들어갈 말을 고르세요" }));
      body.appendChild(blankLine(q));
      body.appendChild(el("p", { class: "ko-line", text: q.ko }));
      renderChoiceOptions(q, run, body);
      return;
    }

    if (q.type === "pick") {
      body.appendChild(el("p", { class: "run-ask", text: "이 뜻에 맞는 문장을 고르세요" }));
      body.appendChild(el("p", { class: "run-ko", text: q.ko }));
      renderChoiceOptions(q, run, body);
      return;
    }

    if (q.type === "order") {
      body.appendChild(el("p", { class: "run-ask", text: "단어를 순서대로 놓아 문장을 만드세요" }));
      body.appendChild(el("p", { class: "run-ko", text: q.ko }));
      renderOrderQuestion(q, run, body);
    }
  }

  /** 빈칸 문장을 조각으로 그립니다. */
  function blankLine(q) {
    var parts = [];
    (q.parts || []).forEach(function (p) {
      if (p.blank) parts.push(el("span", { class: "blank-slot", text: "____" }));
      else parts.push(p.t + (course().space ? " " : ""));
    });
    return el("p", { class: "target target-sm blank-text", lang: q.lang }, parts);
  }

  function renderChoiceOptions(q, run, body) {
    var picked = run.pickIndex;
    var locked = !!run.locked;
    var opts = el("div", { class: "options" });
    q.options.forEach(function (o, i) {
      var cls = "option-btn";
      if (locked) {
        if (o.correct) cls += " is-correct";
        else if (i === picked) cls += " is-wrong";
        cls += " is-locked";
      } else if (i === picked) {
        cls += " is-picked";
      }
      opts.appendChild(el("button", {
        class: cls,
        type: "button",
        on: {
          click: function () {
            if (locked) return;
            run.pickIndex = i;
            if (run.reveal) { submitRunAnswer(); return; }
            render();
          }
        }
      }, [
        el("span", { class: "option-key", text: String(i + 1) }),
        el("span", { class: "option-text", text: o.text, lang: q.type === "pick" ? q.lang : null })
      ]));
    });
    body.appendChild(opts);
    if (locked) body.appendChild(runVerdict(q, run));
  }

  function renderOrderQuestion(q, run, body) {
    if (!run.order) run.order = [];
    if (!run.pool) run.pool = q.tokens.map(function (t, i) { return { id: i, text: t }; });
    var used = {};
    run.order.forEach(function (o) { used[o.id] = true; });

    var slots = el("div", { class: "slots" + (run.order.length ? "" : " is-empty") });
    if (!run.order.length) slots.appendChild(el("span", { class: "slots-empty", text: "아래 단어를 순서대로 눌러 보세요" }));
    run.order.forEach(function (o, i) {
      slots.appendChild(el("button", {
        class: "tile tile-placed",
        type: "button",
        on: {
          click: function () {
            if (run.locked) return;
            run.order.splice(i, 1);
            render();
          }
        }
      }, [o.text]));
    });
    body.appendChild(slots);

    var bankRow = el("div", { class: "bank" });
    run.pool.forEach(function (o) {
      if (used[o.id]) return;
      bankRow.appendChild(el("button", {
        class: "tile",
        type: "button",
        on: {
          click: function () {
            if (run.locked) return;
            run.order.push(o);
            render();
          }
        }
      }, [o.text]));
    });
    body.appendChild(bankRow);
    if (run.locked) body.appendChild(runVerdict(q, run));
  }

  function runVerdict(q, run) {
    var ok = BK().isCorrect(q, run.answers[run.idx]);
    return el("div", { class: "run-verdict " + (ok ? "is-good" : "is-bad") }, [
      el("b", { text: ok ? "정답이에요!" : "아쉬워요" }),
      el("span", { text: ok ? q.ko : "정답: " + BK().correctText(q) + " — " + q.ko }),
      q.tip ? el("em", { class: "run-tip", text: "💡 " + q.tip }) : null
    ]);
  }

  function runFoot(run, q) {
    var foot = el("div", { class: "run-foot" });
    var ready;
    if (run.locked) ready = true;
    else if (q.tokens) ready = !!run.order && run.order.length === q.tokens.length;
    else ready = typeof run.pickIndex === "number";

    var last = run.idx >= run.questions.length - 1;
    var label;
    if (run.locked) label = last ? "결과 보기" : "다음 문항";
    else if (run.reveal) label = last ? "채점하기" : "다음 문항";
    else label = last ? "채점하기" : "다음 문항";

    var btn = el("button", {
      class: "btn btn-primary btn-wide",
      type: "button",
      on: {
        click: function () {
          if (!ready) return;
          if (run.locked) { advanceRun(); return; }
          submitRunAnswer();
        }
      }
    }, [label]);
    if (!ready) { btn.disabled = true; btn.classList.add("is-disabled"); }
    foot.appendChild(btn);
    if (!ready) foot.appendChild(el("p", { class: "foot-hint", text: q.tokens ? "단어를 모두 놓으면 다음으로 갈 수 있어요" : "보기를 고르면 다음으로 갈 수 있어요" }));
    return foot;
  }

  function submitRunAnswer() {
    var run = UI.run;
    if (!run) return;
    var q = run.questions[run.idx];
    var answer;
    if (q.tokens) {
      if (!run.order || run.order.length !== q.tokens.length) return;
      answer = run.order.map(function (o) { return o.text; });
    } else {
      if (typeof run.pickIndex !== "number") return;
      answer = run.pickIndex;
    }
    run.answers[run.idx] = answer;

    if (run.reveal) {
      run.locked = true;
      if (BK().isCorrect(q, answer)) {
        beep("win");
        S.removeWrong(q.key);
      } else {
        beep("wrong");
        S.addWrong(q);
        noteSipQuestion(q);
      }
      render();
      return;
    }

    beep();
    advanceRun();
  }

  function advanceRun() {
    var run = UI.run;
    if (!run) return;
    if (run.idx >= run.questions.length - 1) { finishRun(); return; }
    run.idx += 1;
    run.locked = false;
    run.pickIndex = null;
    run.order = null;
    run.pool = null;
    Speech.stop();
    render();
  }

  function finishRun() {
    var run = UI.run;
    if (!run) return;
    var res = BK().grade(run.questions, run.answers);
    var xp = 0;
    var best = 0;
    var firstPass = false;
    var record = null;

    if (run.kind === "exam") {
      record = S.recordExam(run.unitId, res);
      best = record.best;
      firstPass = record.firstPass;
      xp = res.correct * 2 + (firstPass ? 10 : 0);
      res.wrong.forEach(function (w) { S.addWrong(w.q); });
      if (xp) S.addXp(xp);
    } else {
      // 연습 모드: 이미 문항마다 오답노트를 반영했고, 남은 오답만 다시 더해 둡니다.
      res.wrong.forEach(function (w) { if (!S.get().wrong[w.q.key]) S.addWrong(w.q); });
    }

    UI.report = {
      kind: run.kind,
      title: run.title,
      unitId: run.unitId,
      unitNo: run.unitNo,
      result: res,
      questions: run.questions,
      answers: run.answers,
      xp: xp,
      best: best,
      firstPass: firstPass,
      back: run.kind === "exam" ? "exam" : "bank"
    };
    UI.run = null;
    UI.view = "report";
    render();
    if (res.passed) {
      beep("win");
      confetti();
    }
  }

  function exitRun() {
    var kind = UI.run ? UI.run.kind : "exam";
    Speech.stop();
    UI.run = null;
    UI.view = kind === "exam" ? "exam" : "bank";
    render();
  }

  function closeReport() {
    var back = UI.report ? UI.report.back : "exam";
    UI.report = null;
    UI.view = back;
    render();
  }

  /* ---------- 결과 · 해설 리포트 ---------- */
  function viewReport() {
    var r = UI.report;
    if (!r) { UI.view = "today"; return el("div", { class: "view" }); }
    var res = r.result;
    var isExam = r.kind === "exam";
    var wrap = el("div", { class: "view view-report" });

    wrap.appendChild(el("section", { class: "report-hero" }, [
      el("span", { class: "result-emoji", text: res.passed ? "🎉" : (res.score >= 50 ? "💪" : "🌱") }),
      el("h1", { class: "report-score", text: res.score + "점" }),
      el("p", { class: "report-title", text: isExam ? (res.passed ? "통과했어요!" : "조금만 더 힘내요") : (res.score >= 80 ? "아주 잘 풀었어요!" : "틀린 문제는 오답노트에 모았어요") }),
      el("p", { class: "report-sub", text: r.title + " · " + res.correct + " / " + res.total + " 정답" }),
      r.xp ? el("span", { class: "result-xp" }, [icon("bolt", "result-xp-ico"), "+" + r.xp + " XP"]) : null
    ]));

    wrap.appendChild(el("div", { class: "result-rows" }, [
      resultRow("정답", res.correct + "문항"),
      resultRow("틀린 문항", res.wrong.length + "문항"),
      resultRow("통과 기준", BK().PASS_SCORE + "점"),
      isExam ? resultRow("이 단원 최고", r.best + "점") : resultRow("오답노트", S.wrongCount() + "문항"),
      isExam ? resultRow("통과 여부", res.passed ? "통과" : "다시 도전") : null
    ]));

    if (res.wrong.length) {
      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "틀린 문항 해설" }),
        el("span", { class: "section-right", text: res.wrong.length + "문항" })
      ]));
      res.wrong.forEach(function (w, i) { wrap.appendChild(explainCard(w, i)); });
    } else {
      wrap.appendChild(el("p", { class: "report-perfect", text: "모든 문항을 맞혔어요. 다음 단원에 도전해 볼까요?" }));
    }

    var actions = el("div", { class: "report-actions" });
    if (res.wrong.length) {
      actions.appendChild(el("button", {
        class: "btn btn-orange-ghost btn-wide",
        type: "button",
        on: {
          click: function () {
            var keys = res.wrong.map(function (w) { return w.q.key; });
            UI.report = null;
            UI.view = "bank";
            startWrongRun(keys);
          }
        }
      }, ["틀린 문항만 다시 풀기"]));
    }
    if (isExam) {
      actions.appendChild(el("button", {
        class: "btn btn-primary btn-wide",
        type: "button",
        on: { click: function () { var no = r.unitNo; UI.report = null; startExam(no); } }
      }, ["이 단원 다시 응시"]));
      actions.appendChild(el("button", { class: "btn btn-ghost btn-wide", type: "button", on: { click: function () { UI.report = null; UI.view = "exam"; render(); } } }, ["단원평가 목록"]));
    } else {
      actions.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: function () { UI.report = null; UI.bank.tab = "wrong"; UI.view = "bank"; render(); } } }, ["오답노트 보기"]));
      actions.appendChild(el("button", { class: "btn btn-ghost btn-wide", type: "button", on: { click: function () { UI.report = null; UI.view = "bank"; render(); } } }, ["문제은행으로"]));
    }
    wrap.appendChild(actions);
    return wrap;
  }

  function explainCard(w, i) {
    var q = w.q;
    var mine = BK().answerText(q, w.answer);
    return el("section", { class: "explain-card" }, [
      el("div", { class: "explain-head" }, [
        el("span", { class: "explain-no", text: String(i + 1) }),
        el("span", { class: "run-type", text: BK().typeName(q.type) }),
        el("span", { class: "explain-unit", text: "DAY " + q.unitNo })
      ]),
      el("p", { class: "explain-text", text: q.text, lang: q.lang }),
      q.read ? el("p", { class: "pinyin", text: q.read }) : null,
      el("p", { class: "explain-ko", text: q.ko }),
      el("p", { class: "explain-mine", text: "내 답: " + mine }),
      el("p", { class: "explain-answer", text: "정답: " + BK().correctText(q) }),
      q.tip ? el("p", { class: "explain-tip", text: "💡 " + q.tip }) : null
    ]);
  }

  /* ---------- 영어원서 도서관 ---------- */
  function viewLibrary() {
    var lib = RD();
    var wrap = el("div", { class: "view view-library" });
    wrap.appendChild(viewHead("영어원서 도서관", "초등 입문~초급 원서 " + lib.books.length + "권 · 문장을 눌러 듣고 따라 읽어요"));

    wrap.appendChild(el("div", { class: "lib-stats" }, [
      el("span", { class: "lib-stat" }, [el("b", { text: String(S.libraryDoneCount()) }), el("span", { text: "완독" })]),
      el("span", { class: "lib-stat" }, [el("b", { text: String(lib.books.length) }), el("span", { text: "권 보유" })]),
      el("span", { class: "lib-note", text: "🔊 아이폰 사파리·홈 화면 앱에서 소리가 나요" })
    ]));
    wrap.appendChild(el("button", {
      class: "biz-entry is-bible", type: "button", id: "bibleEntry",
      on: { click: openBible }
    }, [
      el("span", { class: "biz-entry-emoji", text: "📖" }),
      el("span", { class: "biz-entry-copy" }, [
        el("span", { class: "biz-entry-title", text: "영어성경 암송·쉐도잉" }),
        el("span", { class: "biz-entry-sub", text: "잠언·시편·복음서 " + BIB().count + "구절 · 암송 " + S.bible.doneCount() + " · 스톤 " + S.bible.stones() })
      ]),
      el("span", { class: "biz-entry-go", text: "열기" })
    ]));
    wrap.appendChild(el("button", {
      class: "biz-entry is-baegot", type: "button", id: "baegotEntry",
      on: { click: openBaegot }
    }, [
      el("span", { class: "biz-entry-emoji", text: "🎬" }),
      el("span", { class: "biz-entry-copy" }, [
        el("span", { class: "biz-entry-title", text: "배곳 10분 더빙 코스" }),
        el("span", { class: "biz-entry-sub", text: "장면 " + BG().scenes.length + "개 · 완료 " + S.baegot.doneCount() + " · 단어 → 더빙 → 4항목 영작" })
      ]),
      el("span", { class: "biz-entry-go", text: "열기" })
    ]));
    wrap.appendChild(el("button", {
      class: "biz-entry is-tutor", type: "button", id: "tutorEntry",
      on: { click: openTutor }
    }, [
      el("span", { class: "biz-entry-emoji", text: "🤖" }),
      el("span", { class: "biz-entry-copy" }, [
        el("span", { class: "biz-entry-title", text: "3인 AI 튜터 프리토크" }),
        el("span", { class: "biz-entry-sub", text: "Clara · Jade · Beak · 주제 " + TU().topics.length + "개 · " + S.get().tutor.turns + "턴" })
      ]),
      el("span", { class: "biz-entry-go", text: "열기" })
    ]));
    if (L() === "zh") {
      wrap.appendChild(el("button", {
        class: "biz-entry is-nodetour", type: "button", id: "nodetourEntry",
        on: { click: openNodetour }
      }, [
        el("span", { class: "biz-entry-emoji", text: "🗺️" }),
        el("span", { class: "biz-entry-copy" }, [
          el("span", { class: "biz-entry-title", text: "한 장 중국어 지도 · 단골 실수" }),
          el("span", { class: "biz-entry-sub", text: "지도 " + NT().maps.length + "장 · 학습 " + S.nodetour.doneCount() + " · A4 문제지·요약지" })
        ]),
        el("span", { class: "biz-entry-go", text: "열기" })
      ]));
    }

    var grid = el("div", { class: "book-grid" });
    lib.books.forEach(function (b) {
      var st = S.libraryOf(b.id);
      var pct = C.percent(st.done ? b.pages.length : st.page, b.pages.length);
      grid.appendChild(el("button", {
        class: "book-card tone-" + b.tone + (st.done ? " is-done" : ""),
        type: "button",
        on: { click: function () { openReader(b.id); } }
      }, [
        el("span", { class: "book-cover" }, [
          el("span", { class: "book-emoji", text: b.emoji }),
          el("span", { class: "book-level", text: b.level })
        ]),
        el("span", { class: "book-title", text: b.title }),
        el("span", { class: "book-ko", text: b.ko }),
        el("span", { class: "book-meta", text: st.done ? "완독 · 퀴즈 " + st.quizBest + "점" : (st.page ? "읽는 중 " + (st.page + 1) + " / " + b.pages.length + "쪽" : b.pages.length + "쪽 · " + b.minutes + "분") }),
        bar(pct, "green")
      ]));
    });
    wrap.appendChild(grid);

    wrap.appendChild(el("section", { class: "card tip-card" }, [
      el("span", { class: "tip-emoji", text: "📚" }),
      el("p", { class: "tip-copy", text: "한 쪽씩 소리 내어 따라 읽고, 해석이 궁금할 때만 '해석 보기'를 눌러요. 마지막 쪽에서 독후 퀴즈를 풀면 내용이 오래 남아요." })
    ]));
    return wrap;
  }

  var readerToken = 0;

  function openReader(bookId) {
    var b = RD().byId(bookId);
    if (!b) return;
    stopReader();
    var st = S.libraryOf(bookId);
    UI.reader = {
      bookId: bookId,
      page: C.clamp(st.page || 0, 0, b.pages.length - 1),
      line: 0,
      playing: false,
      rate: S.get().prefs.readerRate || 0.9,
      showKo: !!S.get().prefs.readerKo,
      nodes: []
    };
    UI.view = "reader";
    render();
  }

  function stopReader() {
    readerToken += 1;
    if (UI.reader) UI.reader.playing = false;
    Speech.stop();
  }

  function viewReader() {
    var b = RD().byId(UI.reader.bookId);
    if (!b) { UI.view = "library"; return el("div", { class: "view" }); }
    var st = UI.reader;
    var page = b.pages[C.clamp(st.page, 0, b.pages.length - 1)];
    var wrap = el("div", { class: "view view-reader" });

    wrap.appendChild(el("div", { class: "reader-scene" }, [
      el("span", { class: "reader-scene-text", text: page.scene || b.scene }),
      el("span", { class: "reader-page", text: (st.page + 1) + " / " + b.pages.length })
    ]));

    var nodes = [];
    wrap.appendChild(el("div", { class: "reader-lines" }, page.lines.map(function (text, i) {
      var node = el("button", {
        class: "reader-line" + (st.playing && st.line === i ? " is-reading" : ""),
        type: "button",
        on: { click: function () { readerJump(i); } }
      }, [text]);
      nodes.push(node);
      return node;
    })));
    st.nodes = nodes;

    if (st.showKo) wrap.appendChild(el("p", { class: "reader-ko", text: page.ko }));

    wrap.appendChild(el("div", { class: "reader-controls" }, [
      iconBtn("back", "이전 쪽", function () { goPage(-1); }, "round-btn"),
      el("button", {
        class: "play-btn play-btn-lg",
        type: "button",
        "aria-label": st.playing ? "멈춤" : "재생",
        on: { click: toggleReaderPlay }
      }, [icon(st.playing ? "pause" : "play")]),
      iconBtn("chevron", "다음 쪽", function () { goPage(1); }, "round-btn")
    ]));

    var rates = [0.7, 0.9, 1.1];
    var speed = el("div", { class: "speed" }, rates.map(function (r) {
      return el("button", {
        class: "speed-btn" + (Math.abs((st.rate || 0.9) - r) < 0.01 ? " is-active" : ""),
        type: "button",
        on: {
          click: function () {
            st.rate = r;
            S.setPref("readerRate", r);
            render();
            if (st.playing) { stopReader(); render(); readerPlay(); }
          }
        }
      }, [r + "×"]);
    }));

    wrap.appendChild(el("div", { class: "reader-tools" }, [
      speed,
      el("button", {
        class: "btn btn-ghost btn-small",
        type: "button",
        on: {
          click: function () {
            st.showKo = !st.showKo;
            S.setPref("readerKo", st.showKo);
            render();
          }
        }
      }, [st.showKo ? "해석 숨기기" : "해석 보기"])
    ]));

    wrap.appendChild(el("div", { class: "dots reader-dots" }, b.pages.map(function (_, i) {
      return el("span", { class: "dot" + (i === st.page ? " is-on" : "") });
    })));

    if (st.page >= b.pages.length - 1) {
      wrap.appendChild(el("button", {
        class: "btn btn-primary btn-wide",
        type: "button",
        on: { click: function () { openReaderQuiz(b.id); } }
      }, ["독후 퀴즈 · " + b.quiz.length + "문항"]));
    } else {
      wrap.appendChild(el("button", {
        class: "btn btn-ghost btn-wide",
        type: "button",
        on: { click: function () { goPage(1); } }
      }, ["다음 쪽"]));
    }

    wrap.appendChild(el("p", { class: "reader-hint", text: st.playing ? "읽는 문장이 초록색으로 표시돼요" : "문장을 누르면 그 문장부터 이어서 읽어 줘요" }));
    return wrap;
  }

  function readerJump(line) {
    var st = UI.reader;
    stopReader();
    readerPlay(st.page, line);
  }

  function goPage(delta) {
    var b = RD().byId(UI.reader.bookId);
    if (!b) return;
    var next = C.clamp(UI.reader.page + delta, 0, b.pages.length - 1);
    stopReader();
    if (next !== UI.reader.page) {
      UI.reader.page = next;
      UI.reader.line = 0;
      S.saveLibrary(b.id, { page: next });
    }
    render();
  }

  function toggleReaderPlay() {
    if (UI.reader.playing) {
      stopReader();
      render();
      return;
    }
    readerPlay(UI.reader.page, UI.reader.line);
  }

  /** 문장을 하나씩 읽고, 쪽이 끝나면 다음 쪽으로 넘어갑니다. */
  function readerPlay(fromPage, fromLine) {
    var b = RD().byId(UI.reader.bookId);
    if (!b) return;
    var st = UI.reader;
    var my = ++readerToken;
    var page = typeof fromPage === "number" ? fromPage : st.page;
    var line = typeof fromLine === "number" ? fromLine : st.line;
    st.playing = true;
    st.page = page;
    st.line = line;
    render();

    function later(fn, ms) {
      if (typeof setTimeout === "function") setTimeout(fn, ms);
    }

    function step() {
      if (my !== readerToken) return;
      if (page >= b.pages.length) return;
      var pg = b.pages[page];
      if (line >= pg.lines.length) {
        if (page + 1 >= b.pages.length) {
          st.playing = false;
          S.saveLibrary(b.id, { page: page, done: true });
          toast("끝까지 읽었어요! 독후 퀴즈를 풀어 보세요");
          render();
          return;
        }
        page += 1;
        line = 0;
        st.page = page;
        st.line = 0;
        S.saveLibrary(b.id, { page: page });
        render();
        later(step, 320);
        return;
      }
      st.page = page;
      st.line = line;
      setReaderLine(line);
      var started = Speech.speakCue(pg.lines[line], RD().locale, st.rate || 0.9, function (ok) {
        if (my !== readerToken) return;
        if (!ok) {
          st.playing = false;
          render();
          return;
        }
        line += 1;
        later(step, 200);
      });
      if (!started) {
        st.playing = false;
        toast("이 브라우저에서는 음성 재생을 지원하지 않아요. 문장을 읽으며 학습해요.");
        render();
      }
    }

    step();
  }

  function setReaderLine(line) {
    var nodes = (UI.reader && UI.reader.nodes) || [];
    nodes.forEach(function (n, i) {
      if (!n.classList) return;
      if (i === line) n.classList.add("is-reading");
      else n.classList.remove("is-reading");
    });
    var active = nodes[line];
    if (active && active.scrollIntoView) {
      try { active.scrollIntoView({ block: "nearest" }); } catch (e) { /* noop */ }
    }
  }

  /* ---------- 독후 퀴즈 ---------- */
  function openReaderQuiz(bookId) {
    stopReader();
    UI.readerQuiz = { bookId: bookId, idx: 0, answers: [], locked: false, done: false };
    UI.view = "readerQuiz";
    render();
  }

  function viewReaderQuiz() {
    var qz = UI.readerQuiz;
    var b = qz ? RD().byId(qz.bookId) : null;
    if (!b) { UI.view = "library"; return el("div", { class: "view" }); }
    if (qz.done) return viewReaderQuizResult(b);

    var wrap = el("div", { class: "view view-reader-quiz" });
    var item = b.quiz[qz.idx];
    wrap.appendChild(el("div", { class: "run-meta" }, [
      el("span", { class: "run-type", text: "독후 퀴즈" }),
      el("span", { class: "run-unit", text: b.ko }),
      el("span", { class: "run-count", text: (qz.idx + 1) + " / " + b.quiz.length })
    ]));

    wrap.appendChild(el("p", { class: "quiz-q", text: item.q }));
    wrap.appendChild(el("p", { class: "quiz-ko", text: item.ko }));

    var opts = el("div", { class: "options" });
    var picked = qz.answers[qz.idx];
    item.options.forEach(function (text, i) {
      var cls = "option-btn";
      if (qz.locked) {
        if (i === item.answer) cls += " is-correct";
        else if (i === picked) cls += " is-wrong";
        cls += " is-locked";
      }
      opts.appendChild(el("button", {
        class: cls,
        type: "button",
        on: {
          click: function () {
            if (qz.locked) return;
            qz.answers[qz.idx] = i;
            qz.locked = true;
            if (i === item.answer) beep("win"); else beep("wrong");
            render();
          }
        }
      }, [el("span", { class: "option-key", text: String(i + 1) }), el("span", { class: "option-text", text: text })]));
    });
    wrap.appendChild(opts);

    if (qz.locked) {
      var ok = picked === item.answer;
      wrap.appendChild(el("div", { class: "run-verdict " + (ok ? "is-good" : "is-bad") }, [
        el("b", { text: ok ? "정답이에요!" : "아쉬워요" }),
        el("span", { text: item.why })
      ]));
      wrap.appendChild(el("button", {
        class: "btn btn-primary btn-wide",
        type: "button",
        on: { click: nextQuizQuestion }
      }, [qz.idx >= b.quiz.length - 1 ? "결과 보기" : "다음 문제"]));
    } else {
      wrap.appendChild(el("p", { class: "foot-hint", text: "책 내용을 떠올리며 답을 골라 보세요" }));
    }
    return wrap;
  }

  function nextQuizQuestion() {
    var qz = UI.readerQuiz;
    var b = RD().byId(qz.bookId);
    if (!b) return;
    if (qz.idx >= b.quiz.length - 1) {
      qz.done = true;
      var correct = 0;
      b.quiz.forEach(function (item, i) { if (qz.answers[i] === item.answer) correct += 1; });
      var score = Math.round((correct / b.quiz.length) * 100);
      var prev = S.libraryOf(b.id);
      var firstTime = prev.quizBest === 0;
      S.saveLibrary(b.id, { done: true, quizBest: Math.max(prev.quizBest || 0, score) });
      if (firstTime) S.addXp(10);
      qz.score = score;
      qz.correct = correct;
      qz.xp = firstTime ? 10 : 0;
      render();
      if (score >= 90) { beep("win"); confetti(); }
      return;
    }
    qz.idx += 1;
    qz.locked = false;
    render();
  }

  function viewReaderQuizResult(b) {
    var qz = UI.readerQuiz;
    var score = typeof qz.score === "number" ? qz.score : 0;
    var wrap = el("div", { class: "view view-report" });
    wrap.appendChild(el("section", { class: "report-hero" }, [
      el("span", { class: "result-emoji", text: score >= 90 ? "🌟" : (score >= 60 ? "👏" : "📖") }),
      el("h1", { class: "report-score", text: score + "점" }),
      el("p", { class: "report-title", text: score >= 90 ? "책을 잘 읽었어요!" : (score >= 60 ? "좋아요, 내용을 기억하고 있네요" : "한 번 더 읽으면 더 잘 기억할 수 있어요") }),
      el("p", { class: "report-sub", text: b.title + " · " + qz.correct + " / " + b.quiz.length + " 정답" }),
      qz.xp ? el("span", { class: "result-xp" }, [icon("bolt", "result-xp-ico"), "+" + qz.xp + " XP"]) : null
    ]));

    wrap.appendChild(el("div", { class: "result-rows" }, [
      resultRow("책", b.title),
      resultRow("쪽", b.pages.length + "쪽"),
      resultRow("퀴즈 최고", S.libraryOf(b.id).quizBest + "점"),
      resultRow("완독 기록", "저장됨")
    ]));

    var actions = el("div", { class: "report-actions" }, [
      el("button", {
        class: "btn btn-primary btn-wide",
        type: "button",
        on: { click: function () { UI.readerQuiz = null; UI.view = "library"; render(); } }
      }, ["도서관으로"]),
      el("button", {
        class: "btn btn-ghost btn-wide",
        type: "button",
        on: { click: function () { openReaderQuiz(b.id); } }
      }, ["퀴즈 다시 풀기"]),
      el("button", {
        class: "btn btn-ghost btn-wide",
        type: "button",
        on: { click: function () { openReader(b.id); } }
      }, ["책 다시 읽기"])
    ]);
    wrap.appendChild(actions);
    return wrap;
  }

  /* ---------- 새 기능 상단바 ---------- */
  function renderRunTop(top) {
    var run = UI.run;
    var total = run ? run.questions.length : 0;
    var done = run ? run.idx + (run.locked || (run.reveal && typeof run.pickIndex === "number") ? 1 : 0) : 0;
    top.className = "topbar lesson-top";
    top.appendChild(el("div", { class: "lesson-top-row" }, [
      iconBtn("close", "그만두기", exitRun, "close-btn"),
      el("div", { class: "lesson-progress" }, [bar(C.percent(done, total), "green")]),
      el("span", { class: "lesson-count", text: run ? (run.idx + 1) + "/" + total : "" })
    ]));
  }

  function renderReportTop(top) {
    top.className = "topbar lesson-top";
    top.appendChild(el("div", { class: "lesson-top-row" }, [
      iconBtn("close", "닫기", closeReport, "close-btn"),
      el("span", { class: "run-top-label", text: UI.report ? UI.report.title : "결과" })
    ]));
  }

  function renderReaderTop(top) {
    var b = UI.reader ? RD().byId(UI.reader.bookId) : null;
    var isQuiz = UI.view === "readerQuiz";
    top.className = "topbar reader-top";
    top.appendChild(el("div", { class: "reader-top-row" }, [
      iconBtn("back", "도서관으로", function () {
        stopReader();
        UI.readerQuiz = null;
        UI.view = "library";
        render();
      }, "close-btn"),
      el("div", { class: "reader-top-copy" }, [
        el("span", { class: "reader-top-title", text: b ? b.title : "영어원서" }),
        el("span", { class: "reader-top-sub", text: isQuiz ? "독후 퀴즈" : (b ? b.ko + " · " + (UI.reader.page + 1) + " / " + b.pages.length + "쪽" : "") })
      ]),
      el("span", { class: "reader-top-flag", text: "EN" })
    ]));
  }

  /* ============================================================
   * 목표 트랙 · 평일 과제 · 사슬훈련 · 발음특강 · 단어집 · 미션 · 쉐도잉 · 딕테이션
   * ============================================================ */

  function trackLabel(id) {
    var t = TRACKS().filter(function (x) { return x.id === id; })[0];
    return t ? t.emoji + " " + t.name : id;
  }

  function backLink() {
    return el("button", {
      class: "back-link", type: "button",
      on: { click: function () { Speech.stop(); UI.view = "today"; render(); } }
    }, [icon("back", "back-ico"), el("span", { text: "오늘로" })]);
  }

  function trackChips(activeId, onPick) {
    var row = el("div", { class: "chips" });
    TRACKS().forEach(function (t) {
      var on = t.id === activeId;
      row.appendChild(el("button", {
        class: "unit-chip filter-chip" + (on ? " is-active" : ""),
        type: "button", "aria-pressed": on ? "true" : "false",
        on: { click: function () { onPick(t.id); } }
      }, [el("span", { class: "unit-chip-label", text: t.emoji + " " + t.name })]));
    });
    return row;
  }

  function openFeature(action) {
    Speech.stop();
    if (action === "chain") UI.view = "chain";
    else if (action === "pron") UI.view = "pron";
    else if (action === "soritune") UI.view = "soritune";
    else if (action === "words") UI.view = "words";
    else if (action === "dictation") { startDictation(); return; }
    else if (action === "native") UI.view = "native";
    else if (action === "shadow") { startShadow(); return; }
    else if (action === "bank") { UI.bank.tab = "bank"; UI.view = "bank"; }
    else if (action === "exam") UI.view = "exam";
    else if (action === "library") UI.view = "library";
    else UI.view = "mission";
    render();
  }

  /* ---------- 목표 트랙 카드 ---------- */
  function trackCard() {
    var t = TRACKS().filter(function (x) { return x.id === trackId(); })[0];
    var box = el("section", { class: "card track-card" });
    box.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "내 목표 트랙" }),
      el("span", { class: "section-right", text: t ? t.desc : "" })
    ]));
    box.appendChild(trackChips(trackId(), function (id) {
      S.setPref("track", id);
      render();
      toast("목표를 바꿨어요. 추천 순서도 바뀌어요");
    }));
    box.appendChild(el("p", { class: "foot-hint", text: "사슬훈련 · 단어집 · 평일 과제가 이 목표에 맞춰 먼저 나와요" }));
    return box;
  }

  /* ---------- 평일 과제 카드 ---------- */
  function stampRow(stamp) {
    return el("div", { class: "stamp-row" }, stamp.map(function (d) {
      return el("div", {
        class: "stamp" + (d.done ? " is-done" : "") + (d.weekend ? " is-off" : "") + (d.isToday ? " is-today" : "")
      }, [
        el("span", { class: "stamp-day", text: d.label }),
        el("span", { class: "stamp-mark", text: d.weekend ? "쉼" : (d.done ? "✓" : "·") })
      ]);
    }));
  }

  function openTask(id) {
    if (id === "chain") UI.view = "chain";
    else if (id === "words") UI.view = "words";
    else if (id === "speak") UI.view = "pron";
    render();
  }

  function dailyTaskCard() {
    var key = PL().today();
    var weekend = PL().isWeekend(key);
    var stamp = PL().weekStamp(S.get().missions, key);

    if (weekend) {
      var wbox = el("section", { class: "card daily-card is-weekend" });
      wbox.appendChild(el("div", { class: "section-head section-head-tight" }, [
        el("h2", { text: "오늘은 주말" }),
        el("span", { class: "section-right", text: "토·일은 자동으로 쉬어요" })
      ]));
      wbox.appendChild(el("p", { class: "weekend-note", text: MS().weekendNote }));
      wbox.appendChild(stampRow(stamp));
      wbox.appendChild(el("div", { class: "quick-row" }, [
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { UI.view = "words"; render(); } } }, ["📚 단어 복습"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: startShadow } }, ["🎤 쉐도잉 복습"])
      ]));
      return wbox;
    }

    var tasks = PL().tasksFor(S.get().missions, key);
    var done = PL().tasksDone(S.get().missions, key);
    var box = el("section", { class: "card daily-card" });
    box.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "오늘의 평일 과제" }),
      el("span", { class: "section-right", text: PL().WEEKDAY_NAMES[PL().weekdayIndex(key)] + "요일 · " + done + "/" + tasks.length })
    ]));
    tasks.forEach(function (t) {
      box.appendChild(el("div", { class: "daily-task" + (t.done ? " is-done" : "") }, [
        el("button", {
          class: "daily-check", type: "button",
          "aria-label": t.title + (t.done ? " 완료 취소" : " 완료"),
          on: {
            click: function () {
              S.setMission(key, t.id, !t.done);
              if (!t.done) { beep("correct"); toast("과제 하나를 끝냈어요!"); }
              render();
            }
          }
        }, [t.done ? icon("check", "daily-check-ico") : null]),
        el("button", { class: "daily-copy", type: "button", on: { click: function () { openTask(t.id); } } }, [
          el("span", { class: "daily-emoji", text: t.emoji }),
          el("span", { class: "daily-text" }, [
            el("span", { class: "daily-title", text: t.title }),
            el("span", { class: "daily-sub", text: t.sub })
          ])
        ]),
        el("span", { class: "daily-xp", text: "+" + t.xp })
      ]));
    });
    box.appendChild(stampRow(stamp));
    box.appendChild(el("p", { class: "foot-hint", text: "평일 연속 " + PL().missionStreak(S.get().missions, key) + "일 · 주말은 연속 기록에서 쉬어요" }));
    return box;
  }

  /* ---------- 사슬 문장 잇기 ---------- */
  function viewChain() {
    var sets = CH().byLang(L());
    var done = S.chainDoneCount(L());
    var wrap = el("div", { class: "view view-chain" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("사슬 문장 잇기", "짧은 문장에 꼬리를 하나씩 붙여 길게 말해요"));
    wrap.appendChild(el("button", {
      class: "biz-entry", type: "button", id: "bizEntry",
      on: { click: openBiz }
    }, [
      el("span", { class: "biz-entry-emoji", text: "💼" }),
      el("span", { class: "biz-entry-copy" }, [
        el("span", { class: "biz-entry-title", text: "비즈니스·실무 사슬영어" }),
        el("span", { class: "biz-entry-sub", text: "해외 미팅·가격 협상·메일·회의 마무리 " + BIZ().topics.length + "주제 · 완료 " + S.biz.doneCount() })
      ]),
      el("span", { class: "biz-entry-go", text: "시작" })
    ]));

    wrap.appendChild(el("section", { class: "chain-summary" }, [
      el("div", { class: "chain-summary-main" }, [
        el("span", { class: "chain-summary-num", text: done + " / " + sets.length }),
        el("span", { class: "chain-summary-label", text: "완료한 세트" })
      ]),
      el("span", { class: "chain-summary-track", text: trackName() + " 우선" })
    ]));

    wrap.appendChild(el("p", { class: "filter-label", text: "목표 트랙" }));
    var trackRow = el("div", { class: "chips" });
    trackRow.appendChild(filterChip("내 목표 우선", UI.chain.filter === "goal", function () { UI.chain.filter = "goal"; render(); }));
    trackRow.appendChild(filterChip("전체", UI.chain.filter === "all", function () { UI.chain.filter = "all"; render(); }));
    TRACKS().forEach(function (t) {
      trackRow.appendChild(filterChip(t.emoji + " " + t.name, UI.chain.filter === t.id, function () { UI.chain.filter = t.id; render(); }));
    });
    wrap.appendChild(trackRow);

    wrap.appendChild(el("p", { class: "filter-label", text: "주제" }));
    var topicRow = el("div", { class: "chips" });
    topicRow.appendChild(filterChip("전체 주제", UI.chain.topic === "", function () { UI.chain.topic = ""; render(); }));
    CH().topics(L()).forEach(function (topic) {
      topicRow.appendChild(filterChip(topic, UI.chain.topic === topic, function () { UI.chain.topic = topic; render(); }));
    });
    wrap.appendChild(topicRow);

    var list = sets.slice();
    if (UI.chain.filter !== "all" && UI.chain.filter !== "goal") {
      list = list.filter(function (s) { return s.track === UI.chain.filter; });
    }
    if (UI.chain.topic) list = list.filter(function (s) { return s.topic === UI.chain.topic; });
    if (UI.chain.filter === "goal") list = CH().sortForTrack(list, trackId());

    var rows = el("div", { class: "chain-list" });
    list.forEach(function (s) {
      var rec = S.chainRecord(s.id);
      rows.appendChild(el("button", {
        class: "chain-row" + (rec.done ? " is-done" : ""),
        type: "button",
        on: { click: function () { startChain(s.id); } }
      }, [
        el("span", { class: "chain-emoji", text: s.emoji }),
        el("span", { class: "chain-copy" }, [
          el("span", { class: "chain-tag", text: s.topic + " · " + trackLabel(s.track) }),
          el("span", { class: "chain-text", lang: s.lang, text: s.stages[0].text }),
          el("span", { class: "chain-ko", text: s.stages[0].ko })
        ]),
        el("span", { class: "chain-state", text: rec.done ? "완료 ✓" : (rec.stages ? rec.stages + "/3" : "시작") })
      ]));
    });
    wrap.appendChild(rows);
    if (!list.length) wrap.appendChild(el("p", { class: "foot-hint", text: "이 조건에 맞는 세트가 없어요" }));
    wrap.appendChild(el("p", { class: "footnote", text: "기본 문장 → 꼬리 1개 → 꼬리 2개 순서로 블록을 놓아 보세요. 단계마다 듣고 따라 말할 수 있어요." }));
    return wrap;
  }

  function startChain(id) {
    var set = CH().byId(id);
    if (!set) return;
    UI.chainDrill = {
      id: id, stage: 0, picked: [], solved: false, done: false,
      pool: C.shuffle(set.stages[0].blocks.map(function (_, i) { return i; }))
    };
    UI.view = "chainDrill";
    Speech.stop();
    render();
  }

  function pickChainBlock(bi) {
    var d = UI.chainDrill;
    if (!d || d.solved) return;
    var stage = CH().byId(d.id).stages[d.stage];
    d.picked.push(bi);
    if (d.picked.length === stage.blocks.length) {
      var ok = true;
      for (var i = 0; i < d.picked.length; i++) if (d.picked[i] !== i) ok = false;
      if (ok) { d.solved = true; beep("correct"); }
      else { beep("wrong"); toast("순서가 달라요. '하나 지우기'로 다시 놓아 보세요"); }
    }
    render();
  }

  function nextChainStage() {
    var d = UI.chainDrill;
    var set = CH().byId(d.id);
    if (d.stage >= set.stages.length - 1) { finishChain(); return; }
    d.stage += 1;
    d.picked = [];
    d.solved = false;
    d.pool = C.shuffle(set.stages[d.stage].blocks.map(function (_, i) { return i; }));
    render();
  }

  function finishChain() {
    var d = UI.chainDrill;
    var set = CH().byId(d.id);
    var res = S.recordChain(set.id, 3);
    S.addXp(res.first ? 15 : 5);
    if (PL().isWeekday(PL().today())) S.setMission(PL().today(), "chain", true);
    d.done = true;
    beep("win");
    confetti();
    render();
    toast(res.first ? "사슬 완성! +15 XP" : "한 번 더 완성했어요 +5 XP");
  }

  function viewChainDrill() {
    var d = UI.chainDrill;
    if (!d) { UI.view = "chain"; return viewChain(); }
    var set = CH().byId(d.id);
    var stage = set.stages[d.stage];
    var wrap = el("div", { class: "view view-chain-drill" });

    wrap.appendChild(el("div", { class: "chain-steps" }, set.stages.map(function (s, i) {
      return el("span", {
        class: "chain-step" + (d.done || i < d.stage ? " is-done" : i === d.stage ? " is-on" : "")
      }, [el("b", { text: d.done || i < d.stage ? "✓" : String(i + 1) })]);
    })));

    if (d.done) {
      var doneBox = el("section", { class: "chain-done-card" });
      doneBox.appendChild(el("span", { class: "chain-done-emoji", text: "🔗" }));
      doneBox.appendChild(el("h2", { class: "chain-done-title", text: "사슬 완성!" }));
      doneBox.appendChild(el("p", { class: "chain-done-sub", text: "기본 문장에 꼬리 두 개를 붙여 길게 말했어요" }));
      doneBox.appendChild(el("p", { class: "chain-answer", lang: set.lang, text: set.stages[2].text }));
      if (set.stages[2].read) doneBox.appendChild(el("p", { class: "chain-read", text: set.stages[2].read }));
      doneBox.appendChild(el("p", { class: "chain-ko", text: set.stages[2].ko }));
      doneBox.appendChild(el("div", { class: "chain-actions" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: function () { UI.chainDrill = null; UI.view = "chain"; render(); } } }, ["목록으로"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", on: { click: function () { startChain(nextChainId(set)); } } }, ["다음 세트"])
      ]));
      wrap.appendChild(doneBox);
      return wrap;
    }

    wrap.appendChild(el("section", { class: "chain-hint-card" }, [
      el("span", { class: "chain-hint-label", text: stage.label }),
      el("p", { class: "chain-hint-ko", text: stage.ko }),
      el("div", { class: "audio-row" }, [
        el("button", { class: "btn btn-blue btn-small", type: "button", on: { click: function () { playText(stage.text, locale(), rateFor(false)); } } }, [icon("speaker", "btn-ico"), "문장 듣기"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playText(stage.text, locale(), rateFor(true)); } } }, [icon("slow", "btn-ico"), "천천히"])
      ])
    ]));

    var built = el("div", { class: "chain-built" + (d.solved ? " is-solved" : "") });
    if (!d.picked.length) built.appendChild(el("span", { class: "chain-empty", text: "아래 블록을 순서대로 눌러 보세요" }));
    d.picked.forEach(function (bi) {
      built.appendChild(el("span", { class: "chain-chip", text: stage.blocks[bi] }));
    });
    wrap.appendChild(built);

    if (d.solved) {
      wrap.appendChild(el("p", { class: "chain-answer", lang: set.lang }, [
        el("span", { text: stage.text }),
        stage.read ? el("span", { class: "chain-read", text: stage.read }) : null
      ]));
      wrap.appendChild(el("div", { class: "chain-actions" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: nextChainStage } },
          [d.stage < set.stages.length - 1 ? "다음 단계 →" : "사슬 완성!"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", on: { click: function () { playText(stage.text, locale(), 0.9); } } }, [icon("speaker", "btn-ico"), "듣고 따라 말하기"])
      ]));
      return wrap;
    }

    wrap.appendChild(el("p", { class: "filter-label", text: "블록을 순서대로 골라요" }));
    var pool = el("div", { class: "chain-pool" });
    d.pool.forEach(function (bi) {
      if (d.picked.indexOf(bi) >= 0) return;
      pool.appendChild(el("button", {
        class: "chain-block", type: "button", lang: set.lang,
        on: { click: function () { pickChainBlock(bi); } }
      }, [el("span", { text: stage.blocks[bi] })]));
    });
    wrap.appendChild(pool);
    wrap.appendChild(el("div", { class: "chain-actions" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", disabled: !d.picked.length,
        on: { click: function () { d.picked.pop(); render(); } }
      }, ["하나 지우기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { d.picked = []; render(); } } }, ["다시 놓기"])
    ]));
    return wrap;
  }

  function nextChainId(set) {
    var list = CH().byLang(set.lang);
    var i = list.map(function (s) { return s.id; }).indexOf(set.id);
    return list[(i + 1) % list.length].id;
  }

  /* ---------- 발음·연음 특강 ---------- */
  function bestDictScore() {
    var items = global.KING_DICTATION.byLang(L());
    var best = 0;
    items.forEach(function (it) {
      var rec = S.dictRecord(it.id);
      if (rec.best > best) best = rec.best;
    });
    return best;
  }

  function viewPron() {
    var drills = PR().byLang(L());
    var wrap = el("div", { class: "view view-pron" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("발음·연음 특강", "헷갈리는 소리를 듣고 골라요 · 듣기 훈련"));

    var dictItems = global.KING_DICTATION.byLang(L());
    wrap.appendChild(el("button", {
      class: "pron-entry is-sori", type: "button",
      on: { click: function () { UI.view = "soritune"; render(); } }
    }, [
      el("span", { class: "pron-entry-emoji", text: "🎧" }),
      el("span", { class: "pron-entry-copy" }, [
        el("span", { class: "pron-entry-title", text: "소리튠 훈련 · 가려 듣기" }),
        el("span", { class: "pron-entry-sub", text: "블라인드 듣기 · 소리블록 · 음소 퀴즈 · 완료 " + S.soriListenDoneCount(L()) + "문장" })
      ]),
      el("span", { class: "pron-entry-go", text: "시작" })
    ]));

    wrap.appendChild(el("button", {
      class: "pron-entry is-dict", type: "button",
      on: { click: startDictation }
    }, [
      el("span", { class: "pron-entry-emoji", text: "✍️" }),
      el("span", { class: "pron-entry-copy" }, [
        el("span", { class: "pron-entry-title", text: "딕테이션 · 빈칸 듣기" }),
        el("span", { class: "pron-entry-sub", text: dictItems.length + "문장 · 최고 " + bestDictScore() + "점" })
      ]),
      el("span", { class: "pron-entry-go", text: "시작" })
    ]));

    wrap.appendChild(el("button", {
      class: "pron-entry is-native", type: "button",
      on: { click: function () { UI.view = "native"; render(); } }
    }, [
      el("span", { class: "pron-entry-emoji", text: "🔄" }),
      el("span", { class: "pron-entry-copy" }, [
        el("span", { class: "pron-entry-title", text: "한국식 vs 원어민 표현" }),
        el("span", { class: "pron-entry-sub", text: global.KING_NATIVE.sets.length + "세트 · 들은 표현 " + S.nativeSeenCount() + "개" })
      ]),
      el("span", { class: "pron-entry-go", text: "보기" })
    ]));

    var rows = el("div", { class: "pron-list" });
    drills.forEach(function (d) {
      var rec = S.pronRecord(d.id);
      var preview = d.pairs.map(function (p) { return p.a + " / " + p.b; }).slice(0, 2).join("  ·  ");
      rows.appendChild(el("button", {
        class: "pron-row" + (rec.best ? " has-score" : ""),
        type: "button",
        on: { click: function () { startPron(d.id); } }
      }, [
        el("span", { class: "pron-emoji", text: d.emoji }),
        el("span", { class: "pron-copy" }, [
          el("span", { class: "pron-title", text: d.title }),
          el("span", { class: "pron-preview", text: preview })
        ]),
        el("span", { class: "pron-score", text: rec.best ? rec.best + "점" : "시작" })
      ]));
    });
    wrap.appendChild(rows);
    if (!drills.length) wrap.appendChild(el("p", { class: "foot-hint", text: "이 언어는 발음 특강을 준비 중이에요" }));
    wrap.appendChild(el("p", { class: "footnote", text: "듣기 문제는 소리로만 나와요. 정답을 고르면 바로 알려 주고, 최고 점수는 계속 남아요." }));
    return wrap;
  }

  function buildPronItems(drill) {
    var items = [];
    function pairItem(say, ko, a, b, style) {
      var opts = C.shuffle([a, b]);
      return { say: say, ko: ko, options: opts, answer: opts.indexOf(say), style: !!style };
    }
    if (drill.items && drill.items.length) {
      drill.items.forEach(function (it) {
        items.push({
          say: it.say, ko: it.ko || "", answer: it.answer,
          options: it.options || drill.tipOptions || [], style: false
        });
      });
    } else if (drill.mode === "style") {
      drill.pairs.forEach(function (p) {
        items.push(pairItem(p.b, p.koB, p.a, p.b, true));
      });
    } else {
      drill.pairs.forEach(function (p) {
        items.push(pairItem(p.a, p.koA, p.a, p.b, false));
        items.push(pairItem(p.b, p.koB, p.a, p.b, false));
      });
    }
    return C.shuffle(items).slice(0, Math.min(6, items.length));
  }

  function startPron(id) {
    var drill = PR().byId(id);
    if (!drill) return;
    UI.pron = {
      drillId: id, items: buildPronItems(drill),
      idx: 0, correct: 0, picked: null, done: false, score: 0
    };
    UI.view = "pronDrill";
    Speech.stop();
    render();
  }

  function answerPron(i) {
    var p = UI.pron;
    if (!p || p.picked !== null) return;
    var q = p.items[p.idx];
    p.picked = i;
    q.got = i === q.answer;
    if (q.got) { p.correct += 1; beep("correct"); } else beep("wrong");
    render();
  }

  function nextPron() {
    var p = UI.pron;
    p.idx += 1;
    p.picked = null;
    if (p.idx >= p.items.length) { finishPron(); return; }
    render();
  }

  function finishPron() {
    var p = UI.pron;
    var score = Math.round((p.correct / Math.max(1, p.items.length)) * 100);
    S.recordPron(p.drillId, score);
    if (score >= 60) S.addXp(10);
    if (PL().isWeekday(PL().today())) S.setMission(PL().today(), "speak", true);
    p.score = score;
    p.done = true;
    beep(score >= 60 ? "win" : "correct");
    render();
  }

  function drillResult(title, score, best, retry, goBack) {
    var box = el("section", { class: "drill-result" });
    box.appendChild(el("span", { class: "drill-result-emoji", text: score >= 80 ? "🎉" : score >= 60 ? "👍" : "💪" }));
    box.appendChild(el("h2", { class: "drill-result-title", text: title }));
    box.appendChild(el("p", { class: "drill-result-score", text: score + "점" }));
    box.appendChild(el("p", { class: "drill-result-best", text: "최고 점수 " + best + "점 · 기록은 계속 남아요" }));
    box.appendChild(el("div", { class: "chain-actions" }, [
      el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: retry } }, ["한 번 더"]),
      el("button", { class: "btn btn-ghost btn-wide", type: "button", on: { click: goBack } }, ["목록으로"])
    ]));
    return box;
  }

  function viewPronDrill() {
    var p = UI.pron;
    if (!p) { UI.view = "pron"; return viewPron(); }
    var drill = PR().byId(p.drillId);
    var wrap = el("div", { class: "view view-pron-drill" });

    if (p.done) {
      wrap.appendChild(drillResult("발음 특강 완료", p.score, S.pronRecord(drill.id).best, function () { startPron(drill.id); }, function () { UI.view = "pron"; render(); }));
      return wrap;
    }

    var q = p.items[p.idx];
    wrap.appendChild(el("div", { class: "quiz-count" }, [
      el("span", { text: (p.idx + 1) + " / " + p.items.length }),
      el("span", { text: "정답 " + p.correct })
    ]));

    var prompt = drill.mode === "style" ? "일상 대화에서 더 자연스러운 쪽은?" :
      drill.mode === "sound" ? "끝소리를 골라 보세요" : "들리는 쪽을 골라 보세요";
    wrap.appendChild(el("section", { class: "pron-q-card" }, [
      el("span", { class: "pron-q-label", text: drill.title }),
      el("p", { class: "pron-q-prompt", text: prompt }),
      drill.mode === "style" && q.ko ? el("p", { class: "pron-q-ko", text: q.ko }) : null
    ]));

    wrap.appendChild(el("div", { class: "audio-row audio-row-center" }, [
      el("button", { class: "btn btn-blue btn-small", type: "button", on: { click: function () { playText(q.say, drill.lang === "en" ? "en-US" : locale(), rateFor(false)); } } }, [icon("speaker", "btn-ico"), "다시 듣기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playText(q.say, drill.lang === "en" ? "en-US" : locale(), rateFor(true)); } } }, [icon("slow", "btn-ico"), "천천히"]),
      drill.mode === "style" ? el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playText(q.options[0], "en-US", 0.85); } } }, ["A 듣기"]) : null,
      drill.mode === "style" ? el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playText(q.options[1], "en-US", 0.85); } } }, ["B 듣기"]) : null
    ]));

    var optRow = el("div", { class: "pron-options" + (q.options.length === 3 ? " is-three" : "") });
    q.options.forEach(function (opt, i) {
      var cls = "pron-option";
      if (p.picked !== null) {
        if (i === q.answer) cls += " is-correct";
        else if (i === p.picked) cls += " is-wrong";
      }
      optRow.appendChild(el("button", {
        class: cls, type: "button",
        on: { click: function () { answerPron(i); } }
      }, [el("span", { class: "pron-option-text", lang: drill.lang, text: opt })]));
    });
    wrap.appendChild(optRow);

    if (p.picked !== null) {
      wrap.appendChild(el("p", { class: "pron-feedback " + (q.got ? "is-ok" : "is-no"), text: q.got ? "맞았어요!" : "정답은 " + q.options[q.answer] + "예요" }));
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: nextPron } }, [p.idx + 1 >= p.items.length ? "결과 보기" : "다음 문제"]));
    }

    wrap.appendChild(el("div", { class: "pron-tip" }, [el("b", { text: "발음 팁" }), el("p", { text: drill.tip })]));
    return wrap;
  }

  /* ---------- 딕테이션 ---------- */
  function startDictation() {
    var items = global.KING_DICTATION.buildQuiz(L(), 6);
    if (!items.length) { toast("이 언어는 딕테이션이 아직 없어요"); return; }
    UI.dict = {
      items: items.map(function (it) {
        var opts = C.shuffle(it.options.slice());
        return { item: it, options: opts, answer: opts.indexOf(it.blank) };
      }),
      idx: 0, correct: 0, picked: null, done: false, score: 0
    };
    UI.view = "dictation";
    Speech.stop();
    render();
  }

  function answerDictation(i) {
    var d = UI.dict;
    if (!d || d.picked !== null) return;
    var q = d.items[d.idx];
    d.picked = i;
    q.got = i === q.answer;
    if (q.got) { d.correct += 1; beep("correct"); } else beep("wrong");
    render();
  }

  function nextDictation() {
    var d = UI.dict;
    d.idx += 1;
    d.picked = null;
    if (d.idx >= d.items.length) { finishDictation(); return; }
    render();
  }

  function finishDictation() {
    var d = UI.dict;
    d.items.forEach(function (q) { S.recordDict(q.item.id, q.got ? 100 : 0); });
    var score = Math.round((d.correct / Math.max(1, d.items.length)) * 100);
    if (score >= 60) S.addXp(10);
    d.score = score;
    d.done = true;
    beep(score >= 60 ? "win" : "correct");
    render();
  }

  function viewDictation() {
    var d = UI.dict;
    if (!d) { UI.view = "pron"; return viewPron(); }
    var wrap = el("div", { class: "view view-dictation" });
    if (d.done) {
      var best = 0;
      d.items.forEach(function (q) {
        var rec = S.dictRecord(q.item.id);
        if (rec.best > best) best = rec.best;
      });
      wrap.appendChild(drillResult("딕테이션 완료", d.score, best, startDictation, function () { UI.view = "pron"; render(); }));
      return wrap;
    }
    var q = d.items[d.idx];
    var item = q.item;
    wrap.appendChild(el("div", { class: "quiz-count" }, [
      el("span", { text: (d.idx + 1) + " / " + d.items.length }),
      el("span", { text: "정답 " + d.correct })
    ]));

    var parts = String(item.text).split(item.blank);
    var line = el("p", { class: "dict-sentence", lang: item.lang }, [
      parts[0],
      el("span", { class: "dict-blank" + (d.picked !== null ? (q.got ? " is-ok" : " is-no") : ""), text: d.picked !== null ? q.options[d.picked] : "______" }),
      parts.slice(1).join(item.blank)
    ]);
    wrap.appendChild(el("section", { class: "dict-card" }, [
      el("span", { class: "pron-q-label", text: "듣고 빈칸을 채워요" }),
      line,
      el("p", { class: "pron-q-ko", text: item.ko })
    ]));

    wrap.appendChild(el("div", { class: "audio-row audio-row-center" }, [
      el("button", { class: "btn btn-blue btn-small", type: "button", on: { click: function () { playText(item.text, item.lang === "en" ? "en-US" : locale(), rateFor(false)); } } }, [icon("speaker", "btn-ico"), "문장 듣기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playText(item.text, item.lang === "en" ? "en-US" : locale(), rateFor(true)); } } }, [icon("slow", "btn-ico"), "천천히"])
    ]));

    var optRow = el("div", { class: "pron-options" + (q.options.length === 3 ? " is-three" : "") });
    q.options.forEach(function (opt, i) {
      var cls = "pron-option";
      if (d.picked !== null) {
        if (i === q.answer) cls += " is-correct";
        else if (i === d.picked) cls += " is-wrong";
      }
      optRow.appendChild(el("button", { class: cls, type: "button", on: { click: function () { answerDictation(i); } } }, [
        el("span", { class: "pron-option-text", lang: item.lang, text: opt })
      ]));
    });
    wrap.appendChild(optRow);

    if (d.picked !== null) {
      wrap.appendChild(el("p", { class: "pron-feedback " + (q.got ? "is-ok" : "is-no"), text: q.got ? "맞았어요!" : "정답은 " + q.options[q.answer] + "예요" }));
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: nextDictation } }, [d.idx + 1 >= d.items.length ? "결과 보기" : "다음 문제"]));
    }
    return wrap;
  }

  /* ---------- 한국식 vs 원어민 표현 ---------- */
  function viewNative() {
    var sets = global.KING_NATIVE.sets;
    var wrap = el("div", { class: "view view-native" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("한국식 vs 원어민 표현", "교과서 표현을 실제로 쓰는 말로 바꿔 들어 보세요"));
    wrap.appendChild(el("p", { class: "native-count", text: "들은 표현 " + S.nativeSeenCount() + " / " + sets.length }));

    sets.forEach(function (n) {
      var card = el("section", { class: "native-card" });
      card.appendChild(el("p", { class: "native-ko", text: n.ko }));
      card.appendChild(el("div", { class: "native-row" }, [
        el("span", { class: "native-label", text: "교과서" }),
        el("span", { class: "native-text", text: n.textbook }),
        el("button", {
          class: "round-btn round-btn-ghost", type: "button", "aria-label": "교과서 표현 듣기",
          on: { click: function () { playText(n.textbook, "en-US", 0.9); } }
        }, [icon("speaker")])
      ]));
      card.appendChild(el("div", { class: "native-row is-native" }, [
        el("span", { class: "native-label", text: "원어민" }),
        el("span", { class: "native-text", text: n.native }),
        el("button", {
          class: "round-btn round-btn-blue", type: "button", "aria-label": "원어민 표현 듣기",
          on: { click: function () { playText(n.native, "en-US", 0.95); S.markNativeSeen(n.id); } }
        }, [icon("speaker")])
      ]));
      card.appendChild(el("p", { class: "native-note", text: n.note }));
      wrap.appendChild(card);
    });
    return wrap;
  }

  /* ---------- 단어집 ---------- */
  function wordCard(w, lang) {
    var mastered = S.isWordMastered(w.id);
    var starred = S.isWordStarred(w.id);
    var hidden = UI.words.hideKo && !UI.words.reveal[w.id];
    var card = el("section", { class: "word-card" + (mastered ? " is-done" : "") });

    card.appendChild(el("div", { class: "word-head" }, [
      el("div", { class: "word-main" }, [
        el("span", { class: "word-text", lang: lang, text: w.text }),
        el("span", { class: "word-read", text: w.read }),
        el("span", { class: "word-tag", text: w.tag })
      ]),
      el("button", {
        class: "word-star" + (starred ? " is-on" : ""), type: "button", "aria-label": "별표",
        on: {
          click: function () {
            var on = S.toggleWordStar(w.id);
            beep("correct");
            toast(on ? "별표에 담았어요" : "별표를 풀었어요");
            render();
          }
        }
      }, [icon("star", "word-star-ico")])
    ]));

    card.appendChild(el("button", {
      class: "word-ko" + (hidden ? " is-hidden" : ""), type: "button",
      on: {
        click: function () {
          if (!hidden) return;
          UI.words.reveal[w.id] = true;
          render();
        }
      }
    }, [hidden ? "뜻 보기 (눌러서 확인)" : w.ko]));

    card.appendChild(el("p", { class: "word-ex", lang: lang, text: w.ex }));
    card.appendChild(el("p", { class: "word-ex-ko", text: w.exKo }));
    card.appendChild(el("div", { class: "word-actions" }, [
      el("button", {
        class: "btn btn-blue btn-small", type: "button",
        on: { click: function () { playText(w.text, locale(), rateFor(false)); } }
      }, [icon("speaker", "btn-ico"), "듣기"]),
      el("button", {
        class: "btn " + (mastered ? "btn-primary" : "btn-ghost") + " btn-small", type: "button",
        on: {
          click: function () {
            var on = !S.isWordMastered(w.id);
            S.setWordMastered(w.id, on);
            if (on) beep("correct");
            render();
          }
        }
      }, [mastered ? "외웠어요 ✓" : "외웠어요"])
    ]));
    return card;
  }

  function finishTodayWords(list) {
    var key = PL().today();
    if (S.missionDay(key).words) {
      toast("오늘 단어는 이미 봤어요. 복습은 언제든 좋아요!");
      return;
    }
    S.setMission(key, "words", true);
    S.addXp(5);
    beep("correct");
    toast("오늘의 단어 5개 완료! +5 XP");
    render();
  }

  function soriBanner() {
    return el("button", {
      class: "sori-banner", type: "button",
      on: { click: function () { UI.view = "soritune"; render(); } }
    }, [
      el("span", { class: "sori-banner-emoji" }, [icon("headphones")]),
      el("span", { class: "sori-banner-copy" }, [
        el("b", { text: "🎧 소리튠 훈련" }),
        el("span", { text: "자막 없이 듣기 → 소리블록 교체 → 음소 귀 구별" })
      ]),
      el("span", { class: "sori-banner-go", text: S.soriBlockDoneCount() > 0 ? "이어서" : "시작" })
    ]);
  }

  function nativeBanner() {
    return el("button", {
      class: "native-banner", type: "button",
      on: { click: function () { UI.view = "native"; render(); } }
    }, [
      el("span", { class: "native-banner-emoji", text: "🔄" }),
      el("span", { class: "native-banner-copy" }, [
        el("b", { text: "한국식 표현 vs 원어민 표현" }),
        el("span", { text: "What's your hobby? → What do you do for fun?" })
      ]),
      el("span", { class: "native-banner-go", text: "보기" })
    ]);
  }

  function viewWords() {
    var lang = L();
    var all = WD().byLang(lang);
    var wrap = el("div", { class: "view view-words" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("단어집", course().name + " 핵심 단어 " + all.length + "개 · 뜻을 가리고 외워요"));

    var key = PL().today();
    var todayWords = WD().daily(lang, key, 5, trackId());
    var todayCard = el("section", { class: "card today-words" });
    todayCard.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "오늘의 단어 5개" }),
      el("span", { class: "section-right", text: trackName() + " 우선" })
    ]));
    var twList = el("div", { class: "today-word-list" });
    todayWords.forEach(function (w, i) {
      twList.appendChild(el("div", { class: "today-word" }, [
        el("span", { class: "today-word-num", text: String(i + 1) }),
        el("span", { class: "today-word-main" }, [
          el("span", { class: "today-word-text", lang: lang, text: w.text }),
          el("span", { class: "today-word-read", text: w.read })
        ]),
        el("span", { class: "today-word-ko", text: S.isWordMastered(w.id) ? "외움" : w.ko })
      ]));
    });
    todayCard.appendChild(twList);
    todayCard.appendChild(el("button", {
      class: "btn " + (S.missionDay(key).words ? "btn-primary" : "btn-ghost") + " btn-wide",
      type: "button",
      on: { click: function () { finishTodayWords(todayWords); } }
    }, [S.missionDay(key).words ? "오늘 단어 봤어요 ✓" : "5개 다 봤어요" + (PL().isWeekday(key) ? " (+5 XP)" : "")]));
    wrap.appendChild(todayCard);

    var tools = el("div", { class: "word-tools" }, [
      el("button", {
        class: "word-mode" + (UI.words.hideKo ? " is-on" : ""), type: "button",
        on: { click: function () { UI.words.hideKo = !UI.words.hideKo; UI.words.reveal = {}; render(); } }
      }, [UI.words.hideKo ? "🙈 뜻 가리기 켜짐" : "👀 뜻 가리기 꺼짐"]),
      el("span", { class: "word-count", text: "외운 단어 " + S.wordMasteredCount(lang) + " / " + all.length })
    ]);
    wrap.appendChild(tools);

    wrap.appendChild(el("p", { class: "filter-label", text: "주제" }));
    var tagRow = el("div", { class: "chips" });
    tagRow.appendChild(filterChip("전체", UI.words.tag === "", function () { UI.words.tag = ""; render(); }));
    WD().topics(lang).forEach(function (tag) {
      tagRow.appendChild(filterChip(tag, UI.words.tag === tag, function () { UI.words.tag = tag; render(); }));
    });
    wrap.appendChild(tagRow);

    var stateRow = el("div", { class: "chips" });
    [
      ["all", "전체"], ["new", "안 외움"], ["mastered", "외웠음"], ["starred", "⭐ 별표"]
    ].forEach(function (pair) {
      stateRow.appendChild(filterChip(pair[1], UI.words.state === pair[0], function () { UI.words.state = pair[0]; render(); }));
    });
    wrap.appendChild(stateRow);

    var list = all.slice();
    if (UI.words.tag) list = list.filter(function (w) { return w.tag === UI.words.tag; });
    if (UI.words.state === "new") list = list.filter(function (w) { return !S.isWordMastered(w.id); });
    if (UI.words.state === "mastered") list = list.filter(function (w) { return S.isWordMastered(w.id); });
    if (UI.words.state === "starred") list = list.filter(function (w) { return S.isWordStarred(w.id); });
    list = WD().sortForTrack(list, trackId());

    var shown = list.slice(0, UI.words.limit);
    var grid = el("div", { class: "word-list" });
    shown.forEach(function (w) { grid.appendChild(wordCard(w, lang)); });
    wrap.appendChild(grid);
    if (!list.length) wrap.appendChild(el("p", { class: "foot-hint", text: "조건에 맞는 단어가 없어요" }));
    if (list.length > shown.length) {
      wrap.appendChild(el("button", {
        class: "btn btn-ghost btn-wide", type: "button",
        on: { click: function () { UI.words.limit += 15; render(); } }
      }, ["더 보기 (" + (list.length - shown.length) + ")"]));
    }
    wrap.appendChild(nativeBanner());
    return wrap;
  }

  /* ---------- 실전 미션 & 챌린지 ---------- */
  function challengeCard() {
    var ch = S.challenge();
    var prog = PL().challengeProgress(S.get().missions, ch, PL().today());
    var box = el("section", { class: "card challenge-card" });
    box.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "챌린지" }),
      el("span", { class: "section-right", text: ch.target ? PL().challengeLabel(ch.target) + " · 주말 제외" : "주말은 자동으로 쉬어요" })
    ]));
    if (prog) {
      box.appendChild(el("div", { class: "challenge-num" }, [
        el("b", { text: String(prog.done) }),
        el("span", { text: " / " + prog.target + "일" })
      ]));
      box.appendChild(bar(prog.pct, "green"));
      box.appendChild(el("p", { class: "foot-hint", text: "평일 기준 · 남은 " + prog.left + "일 · 주말 때문에 끊기지 않아요" }));
      box.appendChild(el("button", {
        class: "btn btn-ghost btn-small", type: "button",
        on: { click: function () { S.stopChallenge(); render(); toast("챌린지를 접었어요"); } }
      }, ["그만두기"]));
    } else {
      box.appendChild(el("p", { class: "challenge-lead", text: "평일마다 3과제를 끝내면 하루가 쌓여요. 토·일은 세지 않아요." }));
      box.appendChild(el("div", { class: "quick-row" }, [
        el("button", { class: "btn btn-primary", type: "button", on: { click: function () { S.startChallenge(60); render(); toast("60일 챌린지 시작!"); } } }, ["60일 챌린지"]),
        el("button", { class: "btn btn-blue", type: "button", on: { click: function () { S.startChallenge(100); render(); toast("100일 챌린지 시작!"); } } }, ["100일 챌린지"])
      ]));
    }
    return box;
  }

  function finishMission() {
    var key = PL().today();
    if (!S.missionDay(key).speak) {
      S.setMission(key, "speak", true);
      S.addXp(5);
      beep("correct");
      toast("오늘의 실전 미션 완료! +5 XP");
    } else {
      toast("오늘 스피킹 미션은 이미 했어요");
    }
    render();
  }

  function viewMission() {
    var key = PL().today();
    var weekend = PL().isWeekend(key);
    var mission = MS().byWeekday(PL().weekdayIndex(key));
    var wrap = el("div", { class: "view view-mission" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("실전 미션 & 챌린지", "월~금 하루 한 가지 롤플레이 · 주말은 쉬어요"));
    wrap.appendChild(el("button", {
      class: "biz-entry", type: "button", id: "bizEntryMission",
      on: { click: openBiz }
    }, [
      el("span", { class: "biz-entry-emoji", text: "💼" }),
      el("span", { class: "biz-entry-copy" }, [
        el("span", { class: "biz-entry-title", text: "실전 비즈니스 사슬" }),
        el("span", { class: "biz-entry-sub", text: "회의·협상·이메일 문장을 3~4단계로 이어 말하기" })
      ]),
      el("span", { class: "biz-entry-go", text: "열기" })
    ]));
    wrap.appendChild(el("button", {
      class: "biz-entry is-baegot", type: "button", id: "baegotEntryMission",
      on: { click: openBaegot }
    }, [
      el("span", { class: "biz-entry-emoji", text: "🎬" }),
      el("span", { class: "biz-entry-copy" }, [
        el("span", { class: "biz-entry-title", text: "배곳 10분 더빙 코스" }),
        el("span", { class: "biz-entry-sub", text: "장면 더빙 + 4항목 영작 · 완료 " + S.baegot.doneCount() + " / " + BG().scenes.length })
      ]),
      el("span", { class: "biz-entry-go", text: "열기" })
    ]));

    if (weekend) {
      wrap.appendChild(el("section", { class: "card daily-card is-weekend" }, [
        el("h2", { class: "weekend-title", text: "오늘은 주말이라 과제가 없어요" }),
        el("p", { class: "weekend-note", text: MS().weekendNote })
      ]));
    } else if (mission) {
      var model = mission.models[L()] || mission.models.en;
      var card = el("section", { class: "mission-card" });
      card.appendChild(el("span", { class: "mission-emoji", text: mission.emoji }));
      card.appendChild(el("h2", { class: "mission-title", text: mission.title }));
      card.appendChild(el("p", { class: "mission-ko", text: mission.ko }));
      card.appendChild(el("p", { class: "mission-model", lang: L(), text: model.text }));
      if (model.read) card.appendChild(el("p", { class: "chain-read", text: model.read }));
      card.appendChild(el("p", { class: "mission-model-ko", text: model.ko }));
      card.appendChild(el("div", { class: "audio-row" }, [
        el("button", { class: "btn btn-blue btn-small", type: "button", on: { click: function () { playText(model.text, locale(), rateFor(false)); } } }, [icon("speaker", "btn-ico"), "모델 문장 듣기"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playText(model.text, locale(), rateFor(true)); } } }, [icon("slow", "btn-ico"), "천천히"])
      ]));
      card.appendChild(el("button", {
        class: "btn " + (S.missionDay(key).speak ? "btn-primary" : "btn-ghost") + " btn-wide",
        type: "button", on: { click: finishMission }
      }, [S.missionDay(key).speak ? "오늘 미션 해봤어요 ✓" : "소리 내어 해봤어요" + (PL().isWeekday(key) ? " (+5 XP)" : "")]));
      wrap.appendChild(card);
    }

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "이번 주 스탬프" }),
      el("span", { class: "section-right", text: "평일 연속 " + PL().missionStreak(S.get().missions, key) + "일" })
    ]));
    wrap.appendChild(el("section", { class: "card stamp-card" }, [stampRow(PL().weekStamp(S.get().missions, key))]));
    wrap.appendChild(challengeCard());
    wrap.appendChild(el("p", { class: "footnote", text: "챌린지는 평일 3과제를 모두 끝낸 날만 셉니다. 주말에 쉬어도 기록이 끊기지 않아요." }));
    return wrap;
  }

  /* ---------- 쉐도잉 ---------- */
  function startShadow() {
    var lang = L();
    var queue = [];
    var seen = {};
    S.wrongEntries(lang).forEach(function (w) {
      var s = findSentence(lang, w.sentenceId);
      if (s && !seen[s.id]) { seen[s.id] = true; queue.push(s); }
    });
    var fromWrong = queue.length;
    var unit = S.unitOf(lang, UI.day);
    unit.sentences.forEach(function (s) {
      if (queue.length < 5 && !seen[s.id]) { seen[s.id] = true; queue.push(s); }
    });
    if (!queue.length) { toast("쉐도잉할 문장이 없어요"); return; }
    UI.shadow = { lang: lang, queue: queue.slice(0, 5), idx: 0, rate: 0.8, done: false, fromWrong: fromWrong };
    UI.view = "shadow";
    Speech.stop();
    render();
  }

  function nextShadow() {
    var sh = UI.shadow;
    sh.idx += 1;
    if (sh.idx >= sh.queue.length) { finishShadow(); return; }
    render();
  }

  function finishShadow() {
    var sh = UI.shadow;
    S.addShadow(sh.queue.length);
    S.addXp(10);
    if (PL().isWeekday(PL().today())) S.setMission(PL().today(), "speak", true);
    sh.done = true;
    beep("win");
    confetti();
    render();
    toast("쉐도잉 완료! +10 XP");
  }

  function viewShadow() {
    var sh = UI.shadow;
    if (!sh) { return viewToday(); }
    var wrap = el("div", { class: "view view-shadow" });
    if (sh.done) {
      var box = el("section", { class: "drill-result" });
      box.appendChild(el("span", { class: "drill-result-emoji", text: "🎤" }));
      box.appendChild(el("h2", { class: "drill-result-title", text: "쉐도잉 완료!" }));
      box.appendChild(el("p", { class: "drill-result-score", text: sh.queue.length + "문장" }));
      box.appendChild(el("p", { class: "drill-result-best", text: "0.8×와 1.0×로 듣고 따라 말했어요. 말하기 기록에 쌓였어요." }));
      box.appendChild(el("div", { class: "chain-actions" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: startShadow } }, ["한 번 더"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", on: { click: function () { UI.view = "today"; render(); } } }, ["오늘로"])
      ]));
      wrap.appendChild(box);
      return wrap;
    }
    var s = sh.queue[sh.idx];
    wrap.appendChild(el("div", { class: "quiz-count" }, [
      el("span", { text: (sh.idx + 1) + " / " + sh.queue.length }),
      el("span", { text: sh.fromWrong ? "오답 문장 포함" : "오늘 문장" })
    ]));

    wrap.appendChild(el("section", { class: "shadow-card" }, [
      el("p", { class: "shadow-text", lang: sh.lang, text: s.text }),
      reading(s) ? el("p", { class: "pinyin", text: reading(s) }) : null,
      el("p", { class: "shadow-ko", text: s.ko })
    ]));

    wrap.appendChild(el("div", { class: "seg seg-block shadow-speed" }, [
      segBlockBtn("0.8× 천천히", sh.rate === 0.8, function () { sh.rate = 0.8; render(); }),
      segBlockBtn("1.0× 원어민", sh.rate === 1.0, function () { sh.rate = 1.0; render(); })
    ]));

    wrap.appendChild(el("button", {
      class: "btn btn-blue btn-wide", type: "button",
      on: { click: function () { playText(s.text, locale(), sh.rate); } }
    }, [icon("speaker", "btn-ico"), "듣기 (" + sh.rate.toFixed(1) + "×)"]));

    wrap.appendChild(el("button", {
      class: "btn btn-primary btn-wide shadow-done", type: "button",
      on: { click: nextShadow }
    }, [sh.idx + 1 >= sh.queue.length ? "따라 말했어요 ✓ · 마치기" : "따라 말했어요 ✓"]));

    wrap.appendChild(el("p", { class: "foot-hint", text: "먼저 0.8×로 듣고, 1.0×로 한 번 더 들은 뒤 바로 따라 말해 보세요." }));
    return wrap;
  }

  /* ============================================================
   * 소리튠 훈련 — 소리튜닝 블라인드 리스닝 · 소리블록 · 음소 귀 구별
   * ============================================================ */

  function ST() { return global.KING_SORITUNE; }

  function soriState() {
    if (!UI.sori) {
      UI.sori = {
        listen: { unit: UI.day, idx: 0, plays: 0, revealed: false, again: 0, misses: {}, done: false },
        block: { id: (ST().blocks[0] || {}).id, picks: {}, focus: null, plays: 0 },
        ear: { quiz: null, idx: 0, picked: null, correct: 0, done: false, score: 0 }
      };
    }
    return UI.sori;
  }

  /* ---------- 내 목소리 녹음 (MediaRecorder) ---------- */
  var VoiceRec = (function () {
    var rec = null;
    var stream = null;
    var chunks = [];
    var timer = null;
    var url = null;

    function supported() {
      return !!(global.navigator && global.navigator.mediaDevices &&
        typeof global.navigator.mediaDevices.getUserMedia === "function" &&
        typeof global.MediaRecorder !== "undefined");
    }

    function release() {
      if (stream) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* noop */ }
      }
      stream = null;
      rec = null;
      if (timer && typeof clearTimeout === "function") { clearTimeout(timer); }
      timer = null;
    }

    function stop() {
      if (rec && rec.state !== "inactive") {
        try { rec.stop(); return; } catch (e) { /* 아래에서 정리 */ }
      }
      release();
    }

    function start(onState) {
      if (!supported()) { onState({ status: "unsupported" }); return false; }
      if (rec) stop();
      try {
        global.navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
          stream = s;
          chunks = [];
          try {
            rec = new global.MediaRecorder(s);
          } catch (e) {
            release();
            onState({ status: "unsupported" });
            return;
          }
          rec.ondataavailable = function (ev) {
            if (ev && ev.data && ev.data.size) chunks.push(ev.data);
          };
          rec.onstop = function () {
            var made = null;
            try {
              if (chunks.length && global.Blob && global.URL) {
                made = global.URL.createObjectURL(new global.Blob(chunks, { type: chunks[0].type || "audio/webm" }));
              }
            } catch (e) { made = null; }
            if (url && url !== made && global.URL && global.URL.revokeObjectURL) {
              try { global.URL.revokeObjectURL(url); } catch (e) { /* noop */ }
            }
            url = made;
            release();
            onState(url ? { status: "ready", url: url } : { status: "unsupported" });
          };
          rec.start();
          onState({ status: "recording" });
          if (typeof setTimeout === "function") {
            timer = setTimeout(function () { stop(); }, 5000);
          }
        }).catch(function (err) {
          release();
          onState({ status: "denied", code: (err && err.name) ? String(err.name) : "" });
        });
        return true;
      } catch (e) {
        onState({ status: "unsupported" });
        return false;
      }
    }

    function play(onFail) {
      if (!url) { if (onFail) onFail(); return false; }
      try {
        var a = new global.Audio(url);
        var p = a.play();
        if (p && p.catch) p.catch(function () { if (onFail) onFail(); });
        return true;
      } catch (e) {
        if (onFail) onFail();
        return false;
      }
    }

    return { supported: supported, start: start, stop: stop, play: play, url: function () { return url; } };
  })();

  function soriResetRec() {
    VoiceRec.stop();
    UI.soriRec = { status: "idle" };
  }

  function soriStartRec() {
    UI.soriRec = { status: "starting" };
    render();
    VoiceRec.start(function (res) {
      UI.soriRec = res;
      if (res.status === "recording") toast("녹음 중… 5초 뒤에 저동으로 멈춰요");
      else if (res.status === "ready") toast("녹음 완료! 내 목소리를 들어 보세요");
      else if (res.status === "unsupported") toast("이 브라우저에서는 녹음이 안 돼요");
      else if (res.status === "denied") toast("마이크 권한이 필요해요");
      render();
    });
  }

  function soriRecordCard(text, loc, rate) {
    var rec = UI.soriRec || { status: "idle" };
    var box = el("section", { class: "sori-rec" });
    var stateText = rec.status === "recording" ? "녹음 중…"
      : rec.status === "ready" ? "녹음 완료"
        : rec.status === "starting" ? "마이크 여는 중…"
          : rec.status === "denied" ? "권한 필요"
            : rec.status === "unsupported" ? "지원 안 됨" : "5초 녹음";
    box.appendChild(el("div", { class: "sori-rec-head" }, [
      el("span", { class: "sori-rec-ico" }, [icon("mic")]),
      el("span", { class: "sori-rec-title", text: "내 목소리로 비교 듣기" }),
      el("span", { class: "sori-rec-state", text: stateText })
    ]));

    if (rec.status === "unsupported") {
      box.appendChild(el("p", { class: "sori-rec-note", text: "이 브라우저는 녹음을 지원하지 않아요. 아이폰 사파리 14.1 이상이거나 https 주소에서 열면 녹음할 수 있어요. 원어민 발음을 다시 들으며 따라 해 보세요." }));
      return box;
    }
    if (rec.status === "denied") {
      box.appendChild(el("p", { class: "sori-rec-note", text: "마이크를 쓸 수 없어요. 아이폰 설정 > 사파리 > 마이크를 허용한 뒤 다시 시도해 주세요. 원어민 발음을 다시 들으며 따라 해도 좋아요." }));
    }

    var row = el("div", { class: "sori-rec-row" });
    if (rec.status === "recording") {
      row.appendChild(el("button", { class: "btn btn-small btn-orange-ghost", type: "button", on: { click: function () { VoiceRec.stop(); } } }, ["그만 녹음"]));
    } else {
      row.appendChild(el("button", { class: "btn btn-small btn-blue", type: "button", on: { click: soriStartRec } }, [icon("mic", "btn-ico"), rec.status === "ready" ? "다시 녹음" : "녹음 시작"]));
    }
    if (rec.status === "ready") {
      row.appendChild(el("button", {
        class: "btn btn-small btn-primary", type: "button",
        on: { click: function () { VoiceRec.play(function () { toast("녹음 파일을 재생할 수 없어요"); }); } }
      }, [icon("speaker", "btn-ico"), "내 목소리 듣기"]));
    }
    row.appendChild(el("button", {
      class: "btn btn-small btn-ghost", type: "button",
      on: { click: function () { playText(text, loc, rate); } }
    }, [icon("speaker", "btn-ico"), "원어민 듣기"]));
    box.appendChild(row);
    if (rec.status === "idle" || rec.status === "ready" || rec.status === "starting") {
      box.appendChild(el("p", { class: "sori-rec-note", text: "원어민 발음 듣기 → 내 목소리 녹음 → 나란히 들어 보세요." }));
    }
    return box;
  }

  /* ---------- 메뉴 ---------- */
  function soriEntry(emoji, title, sub, badge, handler) {
    return el("button", { class: "sori-entry", type: "button", on: { click: handler } }, [
      el("span", { class: "sori-entry-emoji", text: emoji }),
      el("span", { class: "sori-entry-copy" }, [
        el("span", { class: "sori-entry-title", text: title }),
        el("span", { class: "sori-entry-sub", text: sub })
      ]),
      el("span", { class: "sori-entry-badge", text: badge })
    ]);
  }

  function viewSoritune() {
    var enNote = L() === "en" ? "" : " · 영어 소리";
    var ear = S.soriEarRecord();
    var wrap = el("div", { class: "view view-sori" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("소리튠 훈련", "가려 듣고 · 블록으로 바꾸고 · 소리만으로 구별해요"));

    wrap.appendChild(el("section", { class: "sori-hero" }, [
      el("span", { class: "sori-hero-emoji", text: "🎧" }),
      el("div", { class: "sori-hero-copy" }, [
        el("b", { text: "자막 없이 먼저 듣는 것이 소리튠의 시작" }),
        el("span", { text: "소리튜닝 3단계 · 소리블록 교체 · 음소 귀 구별을 킹링고 문장과 함께 연습해요." })
      ])
    ]));

    wrap.appendChild(soriEntry("🎧", "소리튜닝 블라인드 리스닝",
      "자막 가리고 2번 듣기 → 스크립트 확인 → 다시 듣기",
      S.soriListenDoneCount(L()) + "문장", function () { startSoriListen(); }));
    wrap.appendChild(soriEntry("🧱", "소리블록 조립·교체" + enNote,
      "문장을 소리 덩어리로 나누고 표현을 눌러 바꿔요",
      S.soriBlockDoneCount() + " / " + ST().blocks.length, function () {
        soriResetRec();
        UI.view = "sorituneBlock";
        Speech.stop();
        render();
      }));
    wrap.appendChild(soriEntry("👂", "음소 귀 구별 퀴즈" + enNote,
      "글자를 가리고 소리만 듣고 두 단어를 골라요 (" + ST().earPairs.length + "쌍)",
      ear.best ? "최고 " + ear.best + "점" : "시작 전", function () {
        soriResetRec();
        soriState().ear = { quiz: null, idx: 0, picked: null, correct: 0, done: false, score: 0 };
        UI.view = "sorituneEar";
        Speech.stop();
        render();
      }));

    wrap.appendChild(el("section", { class: "card sori-steps" }, [
      el("div", { class: "section-head section-head-tight" }, [el("h2", { text: "소리튠은 이렇게 해요" })]),
      el("ol", { class: "sori-step-list" }, [
        el("li", {}, [el("b", { text: "가려 듣기" }), el("span", { text: "영문·해석을 가린 채 소리만 2번 듣고, 어느 소리를 놓쳤는지 스크립트로 확인해요." })]),
        el("li", {}, [el("b", { text: "블록 교체" }), el("span", { text: "‘drink some coffee’를 ‘drink some tea’로 눌러 바꾸며 새 문장의 리듬을 들어요." })]),
        el("li", {}, [el("b", { text: "귀 구별" }), el("span", { text: "light / right처럼 헷갈리는 짝을 소리만으로 구별하고, 내 목소리와 비교해 들어요." })])
      ])
    ]));
    wrap.appendChild(el("p", { class: "footnote", text: "소리튠영어의 학습법을 참고해 킹링고 문장과 함께 만들었어요. 듣기는 기기의 영어 음성을 씁니다." }));
    return wrap;
  }

  /* ---------- 1단계: 블라인드 리스닝 ---------- */
  var SORI_MISSES = [
    { id: "sound", label: "약하게 지나간 소리" },
    { id: "stress", label: "강세" },
    { id: "link", label: "이어지는 소리" }
  ];

  function startSoriListen() {
    soriResetRec();
    soriState().listen = { unit: UI.day, idx: 0, plays: 0, revealed: false, again: 0, misses: {}, done: false };
    UI.view = "sorituneListen";
    Speech.stop();
    render();
  }

  function soriListenPlay(s, slow) {
    var st = soriState().listen;
    st.plays += 1;
    S.recordSoriListen(s.id, st.plays, st.revealed, st.again);
    playSentence(s, slow);
    render();
  }

  function soriListenAgain(s, slow) {
    var st = soriState().listen;
    st.again += 1;
    S.recordSoriListen(s.id, st.plays, st.revealed, st.again);
    playSentence(s, slow);
    render();
  }

  function soriReveal() {
    var st = soriState().listen;
    var unit = S.unitOf(L(), st.unit);
    var s = unit.sentences[st.idx];
    st.revealed = true;
    S.recordSoriListen(s.id, st.plays, true, st.again);
    render();
  }

  function soriToggleMiss(id) {
    var st = soriState().listen;
    if (st.misses[id]) delete st.misses[id];
    else st.misses[id] = true;
    render();
  }

  function soriNextListen() {
    var st = soriState().listen;
    var unit = S.unitOf(L(), st.unit);
    var s = unit.sentences[st.idx];
    S.recordSoriListen(s.id, st.plays, true, st.again);
    S.markSoriListenDone(s.id);
    st.idx += 1;
    st.plays = 0;
    st.revealed = false;
    st.again = 0;
    st.misses = {};
    soriResetRec();
    if (st.idx >= unit.sentences.length) { finishSoriListen(); return; }
    render();
  }

  function finishSoriListen() {
    var st = soriState().listen;
    var unit = S.unitOf(L(), st.unit);
    st.done = true;
    S.addXp(10);
    if (PL().isWeekday(PL().today())) S.setMission(PL().today(), "speak", true);
    beep("win");
    confetti();
    render();
    toast(unit.sentences.length + "문장 블라인드 리스닝 완료! +10 XP");
  }

  function viewSorituneListen() {
    var st = soriState().listen;
    var unit = S.unitOf(L(), st.unit);
    var wrap = el("div", { class: "view view-sori-listen" });

    if (st.done) {
      var box = el("section", { class: "drill-result" });
      box.appendChild(el("span", { class: "drill-result-emoji", text: "🎧" }));
      box.appendChild(el("h2", { class: "drill-result-title", text: "소리튜닝 완료" }));
      box.appendChild(el("p", { class: "drill-result-score", text: unit.sentences.length + "문장" }));
      box.appendChild(el("p", { class: "drill-result-best", text: "자막 없이 듣고 → 스크립트로 확인 → 다시 듣기까지 했어요. 놓친 소리는 기록에 남았어요." }));
      box.appendChild(el("div", { class: "chain-actions" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: startSoriListen } }, ["한 번 더"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", on: { click: function () { UI.view = "soritune"; render(); } } }, ["소리튠으로"])
      ]));
      wrap.appendChild(box);
      return wrap;
    }

    var s = unit.sentences[Math.min(st.idx, unit.sentences.length - 1)];
    wrap.appendChild(el("div", { class: "quiz-count" }, [
      el("span", { text: (st.idx + 1) + " / " + unit.sentences.length }),
      el("span", { text: "들은 횟수 " + st.plays + "번" })
    ]));
    wrap.appendChild(unitChips(st.unit, function (no) {
      st.unit = no;
      st.idx = 0;
      st.plays = 0;
      st.revealed = false;
      st.again = 0;
      st.misses = {};
      soriResetRec();
      render();
    }));

    if (!st.revealed) {
      wrap.appendChild(el("section", { class: "sori-blind" }, [
        el("span", { class: "sori-blind-lock", text: "🔒" }),
        el("p", { class: "sori-blind-title", text: "자막을 가리고 먼저 들어 보세요" }),
        el("p", { class: "sori-blind-sub", text: "무슨 말인지 몰라도 괜찮아요. 소리의 결만 잡으면 돼요." }),
        el("div", { class: "sori-blind-dots" }, [0, 1, 2].map(function (i) {
          return el("span", { class: "sori-blind-dot" + (st.plays > i ? " is-on" : "") });
        })),
        el("p", { class: "sori-blind-count", text: st.plays === 0 ? "아직 듣지 않았어요" : st.plays + "번 들었어요 · " + (st.plays >= 2 ? "이제 스크립트를 열어도 좋아요" : "한 번 더 들어 보세요") })
      ]));

      wrap.appendChild(el("button", {
        class: "btn btn-blue btn-wide", type: "button",
        on: { click: function () { soriListenPlay(s, false); } }
      }, [icon("speaker", "btn-ico"), "소리 듣기"]));
      wrap.appendChild(el("button", {
        class: "btn btn-ghost btn-wide sori-wide-gap", type: "button",
        on: { click: function () { soriListenPlay(s, true); } }
      }, [icon("slow", "btn-ico"), "천천히 듣기"]));
      wrap.appendChild(el("button", {
        class: "btn btn-primary btn-wide sori-wide-gap" + (st.plays < 2 ? " is-locked" : ""),
        type: "button",
        disabled: st.plays < 2,
        "aria-label": "스크립트 열기",
        on: { click: soriReveal }
      }, [st.plays < 2 ? "2번 듣고 스크립트 열기" : "스크립트 열기"]));
      wrap.appendChild(el("p", { class: "foot-hint", text: "2번은 들어야 스크립트가 열려요. 3번째 듣기는 확인한 뒤에 해요." }));
      return wrap;
    }

    wrap.appendChild(el("section", { class: "card sori-script" }, [
      el("p", { class: "sori-script-label", text: "스크립트" }),
      el("p", { class: "target target-sm", lang: L(), text: s.text }),
      reading(s) ? el("p", { class: "pinyin", text: reading(s) }) : null,
      el("p", { class: "ko-line", text: s.ko }),
      el("p", { class: "sori-script-tip", text: s.tip })
    ]));

    wrap.appendChild(el("section", { class: "card sori-miss" }, [
      el("p", { class: "sori-miss-title", text: "어느 소리를 놓쳤나요?" }),
      el("div", { class: "sori-miss-row" }, SORI_MISSES.map(function (m) {
        var on = !!st.misses[m.id];
        return el("button", {
          class: "sori-miss-chip" + (on ? " is-on" : ""),
          type: "button", "aria-pressed": on ? "true" : "false",
          on: { click: function () { soriToggleMiss(m.id); } }
        }, [on ? "✓ " : "", m.label]);
      })),
      el("p", { class: "sori-miss-hint", text: soriMissHint(st.misses) })
    ]));

    wrap.appendChild(el("div", { class: "audio-row audio-row-center sori-again-row" }, [
      el("button", { class: "btn btn-blue btn-small", type: "button", on: { click: function () { soriListenAgain(s, false); } } }, [icon("speaker", "btn-ico"), "다시 듣기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { soriListenAgain(s, true); } } }, [icon("slow", "btn-ico"), "천천히"]),
      el("span", { class: "sori-again-count", text: "다시 " + st.again + "번" })
    ]));

    wrap.appendChild(soriRecordCard(s.text, locale(), rateFor(false)));

    wrap.appendChild(el("button", {
      class: "btn btn-primary btn-wide sori-wide-gap", type: "button",
      on: { click: soriNextListen }
    }, [st.idx + 1 >= unit.sentences.length ? "마치기 ✓" : "다음 문장"]));
    return wrap;
  }

  function soriMissHint(misses) {
    var picked = SORI_MISSES.filter(function (m) { return misses[m.id]; }).map(function (m) { return m.label; });
    if (!picked.length) return "놓친 소리를 골라 두면 다시 들을 때 어디에 집중할지 알려 드려요.";
    return "다시 들을 때는 ‘" + picked.join(" · ") + "’에 집중해 보세요. 들릴 때까지 천천히 들어도 좋아요.";
  }

  /* ---------- 2단계: 소리블록 조립·교체 ---------- */
  function soriBlockItem() {
    var st = soriState().block;
    return ST().blockById(st.id) || ST().blocks[0];
  }

  function soriComposedLine(item, comp, focus) {
    var line = el("p", { class: "sori-line", lang: "en" });
    comp.parts.forEach(function (part) {
      ST().tokens(part.text, item.stress).forEach(function (tk) {
        var clean = tk.text.toLowerCase().replace(/[^a-z0-9']/g, "");
        var cls = "sori-token" + (tk.stress ? " is-stress" : "");
        if (focus && clean === String(focus).toLowerCase()) cls += " is-focus";
        line.appendChild(el("span", { class: cls, text: tk.text + " " }));
      });
      if ((item.breakAfter || []).indexOf(part.blockIndex) >= 0) {
        line.appendChild(el("span", { class: "sori-breath", text: "/ " }));
      }
    });
    return line;
  }

  function soriBlockChips(item, picks, onPick) {
    var row = el("div", { class: "sori-blocks" });
    item.blocks.forEach(function (b, i) {
      var opts = ST().optionsFor(b);
      var k = picks && picks[i] ? picks[i] : 0;
      var cur = opts[Math.min(k, opts.length - 1)];
      var swap = opts.length > 1;
      var inner = [
        el("span", { class: "sori-block-en", text: cur.text }),
        el("span", { class: "sori-block-ko", text: cur.ko })
      ];
      if (!swap) {
        row.appendChild(el("span", { class: "sori-block is-fixed" }, inner));
        return;
      }
      row.appendChild(el("button", {
        class: "sori-block is-swap" + (k > 0 ? " is-changed" : ""),
        type: "button",
        "aria-label": cur.text + " — 눌러서 다른 표현으로 바꾸기",
        on: { click: function () { onPick(i); } }
      }, inner.concat([el("span", { class: "sori-block-swap", text: "↔" })])));
    });
    return row;
  }

  function soriPlayBlock(slow) {
    var st = soriState().block;
    var item = soriBlockItem();
    var comp = ST().compose(item, st.picks);
    st.plays += 1;
    var rec = S.soriBlockRecord(item.id);
    var first = !rec.done;
    S.recordSoriBlock(item.id, st.plays);
    if (first) {
      S.addXp(5);
      if (PL().isWeekday(PL().today())) S.setMission(PL().today(), "speak", true);
      toast("새 소리블록 문장 완성! +5 XP");
    }
    playText(comp.text, "en-US", slow ? 0.65 : 0.92);
    render();
  }

  function viewSorituneBlock() {
    var state = soriState();
    var st = state.block;
    var item = soriBlockItem();
    var comp = ST().compose(item, st.picks);
    var changed = ST().changedCount(st.picks);
    var compLower = comp.text.toLowerCase();
    // 바뀐 블록 때문에 사라진 단어의 강조 칩은 숨깁니다.
    var focuses = (item.focus || []).filter(function (f) {
      return compLower.indexOf(String(f.word).toLowerCase()) >= 0;
    });
    var activeFocus = null;
    focuses.forEach(function (f) { if (f.word === st.focus) activeFocus = f.word; });
    var wrap = el("div", { class: "view view-sori-block" });

    var chips = el("div", { class: "sori-item-chips" });
    ST().blocks.forEach(function (b) {
      var on = b.id === item.id;
      chips.appendChild(el("button", {
        class: "sori-item-chip" + (on ? " is-active" : ""),
        type: "button", "aria-pressed": on ? "true" : "false",
        "aria-label": b.topic,
        on: {
          click: function () {
            st.id = b.id;
            st.picks = {};
            st.focus = null;
            st.plays = 0;
            soriResetRec();
            Speech.stop();
            render();
          }
        }
      }, [el("span", { class: "sori-item-emoji", text: b.emoji }), el("span", { text: b.topic })]));
    });
    wrap.appendChild(chips);

    wrap.appendChild(el("section", { class: "card sori-tune-card" }, [
      el("p", { class: "sori-tune-label", text: item.emoji + " " + item.topic + " · 조립된 문장" }),
      soriComposedLine(item, comp, activeFocus),
      el("p", { class: "sori-tune-ko", text: changed ? "바뀐 블록: " + comp.parts.filter(function (p) { return p.pick > 0; }).map(function (p) { return p.ko; }).join(" · ") : item.ko }),
      el("p", { class: "sori-tune-legend", text: "굵게 = 강세 · / = 숨 쉬기 · ↔ 블록은 눌러서 표현을 바꿔요" })
    ]));

    wrap.appendChild(soriBlockChips(item, st.picks, function (i) {
      st.picks[i] = ST().nextPick(item, i, st.picks);
      if (!st.picks[i]) delete st.picks[i];
      render();
    }));

    wrap.appendChild(el("div", { class: "sori-play-row" }, [
      el("button", { class: "btn btn-blue", type: "button", on: { click: function () { soriPlayBlock(false); } } }, [icon("speaker", "btn-ico"), "새 문장 듣기"]),
      el("button", { class: "btn btn-ghost", type: "button", on: { click: function () { soriPlayBlock(true); } } }, [icon("slow", "btn-ico"), "천천히"]),
      el("button", {
        class: "btn btn-ghost sori-reset", type: "button",
        on: { click: function () { st.picks = {}; st.focus = null; render(); } }
      }, [icon("refresh")])
    ]));

    if (focuses.length) {
      var focusBox = el("section", { class: "card sori-focus" });
      focusBox.appendChild(el("p", { class: "sori-focus-title", text: "강조 위치에 따라 뉘앙스가 달라져요" }));
      focusBox.appendChild(el("div", { class: "sori-focus-row" }, focuses.map(function (f) {
        var on = activeFocus === f.word;
        return el("button", {
          class: "sori-focus-chip" + (on ? " is-on" : ""),
          type: "button", "aria-pressed": on ? "true" : "false",
          on: { click: function () { st.focus = on ? null : f.word; render(); } }
        }, [f.word + " 강조"]);
      })));
      var hit = null;
      focuses.forEach(function (f) { if (f.word === activeFocus) hit = f; });
      focusBox.appendChild(el("p", { class: "sori-focus-text", text: hit ? hit.text : "단어를 눌러 보면 그 단어를 세게 말할 때의 뜻이 보여요." }));
      wrap.appendChild(focusBox);
    }

    wrap.appendChild(soriRecordCard(comp.text, "en-US", 0.92));
    wrap.appendChild(el("p", { class: "sori-tip", text: "소리 팁 · " + item.tip }));
    wrap.appendChild(el("p", { class: "footnote", text: "블록을 바꾸면 새 문장이 돼요. 새 문장도 같은 리듬으로 소리 내어 따라 말해 보세요." }));
    return wrap;
  }

  /* ---------- 3단계: 음소 귀 구별 퀴즈 ---------- */
  function startSoriEar() {
    soriResetRec();
    var state = soriState();
    state.ear = {
      quiz: ST().buildEarQuiz(6),
      idx: 0, picked: null, correct: 0, done: false, score: 0
    };
    Speech.stop();
    render();
  }

  function soriAnswerEar(i) {
    var st = soriState().ear;
    if (!st.quiz || st.picked !== null) return;
    var q = st.quiz[st.idx];
    st.picked = i;
    if (i === q.answer) { st.correct += 1; beep("correct"); } else { beep("wrong"); }
    render();
  }

  function soriNextEar() {
    var st = soriState().ear;
    st.idx += 1;
    st.picked = null;
    if (st.idx >= st.quiz.length) { soriFinishEar(); return; }
    render();
  }

  function soriFinishEar() {
    var st = soriState().ear;
    var score = Math.round((st.correct / Math.max(1, st.quiz.length)) * 100);
    S.recordSoriEar(score);
    if (score >= 60) S.addXp(10);
    if (PL().isWeekday(PL().today())) S.setMission(PL().today(), "speak", true);
    st.score = score;
    st.done = true;
    beep(score >= 60 ? "win" : "correct");
    render();
  }

  function soriPairList() {
    var box = el("div", { class: "sori-pairs" });
    ST().earPairs.forEach(function (p) {
      box.appendChild(el("div", { class: "sori-pair" }, [
        el("div", { class: "sori-pair-top" }, [
          el("span", { class: "sori-pair-words" }, [
            el("b", { text: p.labelA }),
            el("span", { class: "sori-pair-slash", text: " / " }),
            el("b", { text: p.labelB })
          ]),
          el("button", { class: "sori-pair-play", type: "button", "aria-label": p.labelA + " 듣기", on: { click: function () { playText(p.a, "en-US", 0.85); } } }, [icon("speaker")]),
          el("button", { class: "sori-pair-play", type: "button", "aria-label": p.labelB + " 듣기", on: { click: function () { playText(p.b, "en-US", 0.85); } } }, [icon("speaker")])
        ]),
        el("p", { class: "sori-pair-ko", text: p.koA + " / " + p.koB }),
        el("p", { class: "sori-pair-tip", text: p.tip })
      ]));
    });
    return box;
  }

  function viewSorituneEar() {
    var st = soriState().ear;
    var wrap = el("div", { class: "view view-sori-ear" });

    if (!st.quiz) {
      wrap.appendChild(el("section", { class: "sori-ear-intro" }, [
        el("span", { class: "sori-ear-emoji", text: "👂" }),
        el("p", { class: "sori-ear-title", text: "글자를 가리고 소리만 듣고 골라요" }),
        el("p", { class: "sori-ear-sub", text: "한 단어만 들려줘요. 6문제를 풀면 점수가 남고, 틀린 짝은 아래에서 다시 들어 볼 수 있어요." })
      ]));
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: startSoriEar } }, ["6문제 시작"]));
      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "연습할 소리 짝 " + ST().earPairs.length + "개" }),
        el("span", { class: "section-right", text: "최고 " + S.soriEarRecord().best + "점" })
      ]));
      wrap.appendChild(soriPairList());
      return wrap;
    }

    if (st.done) {
      wrap.appendChild(drillResult("음소 귀 구별 완료", st.score, S.soriEarRecord().best, startSoriEar, function () { UI.view = "soritune"; render(); }));
      wrap.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "다시 들어 볼 소리 짝" })]));
      wrap.appendChild(soriPairList());
      return wrap;
    }

    var q = st.quiz[st.idx];
    var pair = ST().earPairById(q.pairId) || { tip: "" };
    wrap.appendChild(el("div", { class: "quiz-count" }, [
      el("span", { text: (st.idx + 1) + " / " + st.quiz.length }),
      el("span", { text: "정답 " + st.correct })
    ]));

    wrap.appendChild(el("section", { class: "sori-ear-card" }, [
      el("span", { class: "sori-ear-label", text: "🔒 글자 가림 · 소리만 듣기" }),
      el("button", { class: "sori-ear-play", type: "button", on: { click: function () { playText(q.say, "en-US", 0.9); } } }, [
        el("span", { class: "sori-ear-play-ico" }, [icon("speaker")]),
        el("span", { text: "소리 듣기" })
      ]),
      el("div", { class: "sori-ear-mini" }, [
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playText(q.say, "en-US", 0.6); } } }, [icon("slow", "btn-ico"), "천천히"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { playText(q.say, "en-US", 0.9); } } }, ["한 번 더"])
      ])
    ]));

    var optRow = el("div", { class: "sori-ear-options" });
    q.options.forEach(function (opt, i) {
      var cls = "sori-ear-option";
      if (st.picked !== null) {
        if (i === q.answer) cls += " is-correct";
        else if (i === st.picked) cls += " is-wrong";
      }
      optRow.appendChild(el("button", {
        class: cls, type: "button",
        on: { click: function () { soriAnswerEar(i); } }
      }, [
        el("span", { class: "sori-ear-option-word", text: opt }),
        el("span", { class: "sori-ear-option-ko", text: q.kos[i] })
      ]));
    });
    wrap.appendChild(optRow);

    if (st.picked !== null) {
      var got = st.picked === q.answer;
      wrap.appendChild(el("p", { class: "pron-feedback " + (got ? "is-ok" : "is-no"), text: got ? "맞았어요! " + q.options[q.answer] + " 예요" : "정답은 " + q.options[q.answer] + " 예요" }));
      wrap.appendChild(el("p", { class: "sori-ear-tip", text: "듣는 법 · " + q.tip }));
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: soriNextEar } }, [st.idx + 1 >= st.quiz.length ? "결과 보기" : "다음 문제"]));
    } else {
      wrap.appendChild(el("p", { class: "foot-hint", text: "들리는 쪽을 고르세요. 글자보다 소리에 집중해요." }));
    }
    wrap.appendChild(soriRecordCard(q.say, "en-US", 0.85));
    return wrap;
  }

  /* ---------- 진도: 5영역 리포트 ---------- */
  function reportCard() {
    var r = PL().report(S.get(), L());
    var box = el("section", { class: "card report-card" });
    box.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "5영역 진단" }),
      el("span", { class: "section-right", text: "평균 " + r.average + "점" })
    ]));
    r.areas.forEach(function (a) {
      box.appendChild(el("div", { class: "area-row" }, [
        el("span", { class: "area-emoji", text: a.emoji }),
        el("span", { class: "area-copy" }, [
          el("span", { class: "area-top" }, [
            el("span", { class: "area-name", text: a.name }),
            el("span", { class: "area-score", text: a.score + "점" })
          ]),
          bar(a.score, "green"),
          el("span", { class: "area-sub", text: a.sub })
        ])
      ]));
    });
    var w = r.weakest;
    box.appendChild(el("div", { class: "weak-card" }, [
      el("span", { class: "weak-label", text: "지금 가장 보완할 영역" }),
      el("div", { class: "weak-main" }, [
        el("span", { class: "weak-emoji", text: w.emoji }),
        el("span", { class: "weak-copy" }, [
          el("b", { text: w.name + " " + w.score + "점" }),
          el("span", { text: w.sub })
        ])
      ]),
      el("button", { class: "btn btn-primary btn-wide", type: "button", on: { click: function () { openFeature(w.action); } } }, [w.cta])
    ]));
    return box;
  }

  /* ---------- 훈련 화면 상단 ---------- */
  function renderDrillTop(top) {
    var title = "";
    var sub = "";
    if (UI.view === "chainDrill" && UI.chainDrill) {
      var set = CH().byId(UI.chainDrill.id);
      title = "사슬 문장 잇기";
      sub = set ? "DAY " + set.unit + " · " + set.topic + " · " + (UI.chainDrill.done ? 3 : UI.chainDrill.stage + 1) + "/3" : "";
    } else if (UI.view === "pronDrill" && UI.pron) {
      var drill = PR().byId(UI.pron.drillId);
      title = drill ? drill.title : "발음 특강";
      sub = "발음·연음 특강";
    } else if (UI.view === "dictation" && UI.dict) {
      title = "딕테이션";
      sub = "빈칸 듣기 · " + (UI.dict.done ? UI.dict.items.length : UI.dict.idx + 1) + "/" + UI.dict.items.length;
    } else if (UI.view === "shadow" && UI.shadow) {
      title = "쉐도잉";
      sub = "0.8× · 1.0× 듣고 따라 말하기";
    } else if (UI.view === "sorituneListen") {
      var sl = soriState().listen;
      var sUnit = S.unitOf(L(), sl.unit);
      title = "블라인드 리스닝";
      sub = "Day " + sUnit.no + " · " + (sl.done ? "완료" : (sl.idx + 1) + "/" + sUnit.sentences.length + " · 가려 듣기");
    } else if (UI.view === "sorituneBlock") {
      var bi = soriBlockItem();
      title = "소리블록 튜닝";
      sub = bi ? bi.emoji + " " + bi.topic + " · 블록을 눌러 바꿔요" : "소리블록";
    } else if (UI.view === "sorituneEar") {
      var se = soriState().ear;
      title = "음소 귀 구별";
      sub = !se.quiz ? "소리만 듣고 두 단어 고르기" : se.done ? "결과 · 최고 " + S.soriEarRecord().best + "점" : "6문제 · " + (se.idx + 1) + "/" + se.quiz.length;
    } else if (UI.view === "roleplayTalk" && UI.rpRun) {
      var rs = RP().byId(UI.rpRun.id);
      title = rs && rs.mate ? "원어민 메이트 수다" : "1:1 롤플레이";
      sub = rs ? rs.title + " · " + (UI.rpRun.done ? "완료" : (UI.rpRun.turn + 1) + "/" + rs.turns.length + "턴") : "";
    } else if (UI.view === "speakupRun" && UI.suRun) {
      title = "3초 스피드 입트기";
      sub = UI.suRun.finished
        ? "결과 · " + (UI.suRun.sum ? UI.suRun.sum.hit + "%" : "")
        : (UI.suRun.i + 1) + "/" + UI.suRun.items.length + " · " + UI.suRun.speed + "초 카운트다운";
    }
    top.className = "topbar drill-top";
    top.appendChild(el("div", { class: "drill-top-row" }, [
      iconBtn("back", "뒤로", exitDrill, "close-btn"),
      el("div", { class: "drill-top-copy" }, [
        el("span", { class: "drill-top-title", text: title }),
        el("span", { class: "drill-top-sub", text: sub })
      ]),
      el("span", { class: "drill-top-flag", text: course().flag })
    ]));
  }

  /* ---------- 간격 반복 복습 (1일 → 3일 → 7일 → 14일 → 30일) ---------- */
  var SIP_LABELS = ["1일", "3일", "7일", "14일", "30일"];
  var DAY_MS = 86400000;

  function sipStageLabel(stage) {
    return SIP_LABELS[C.clamp(Math.floor(Number(stage) || 0), 0, 4)] + " 단계";
  }
  function sipDayDiff(ms) {
    var a = new Date(Number(ms)), b = new Date(S.sip.now());
    var x = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
    var y = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
    return Math.round((x - y) / DAY_MS);
  }
  /** '오늘' / '내일 12월 11일' / '12월 21일 (11일 뒤)' */
  function sipFmt(ms) {
    var n = Number(ms);
    if (!isFinite(n) || n <= 0) return "";
    var d = new Date(n), lab = (d.getMonth() + 1) + "월 " + d.getDate() + "일";
    var k = sipDayDiff(n);
    if (k <= 0) return "오늘";
    if (k === 1) return "내일 " + lab;
    if (k === 2) return "모레 " + lab;
    return lab + " (" + k + "일 뒤)";
  }
  function sipDueAll() { return S.sip.allDue(20); }
  function sipNextAll() { return S.sip.allUpcoming(); }
  /** 복습 화면에서는 '쓰세요' 대신 보기에서 '고르세요'로 물어요. */
  function sipAskLabel(item) {
    if (item.source === "sheet") {
      if (item.kind === "word") return "뜻에 맞는 단어를 고르세요";
      if (item.kind === "blank") return "빈칸에 들어갈 말을 고르세요";
      if (item.kind === "native") return "원어민은 이렇게 말해요 — 알맞은 표현을 고르세요";
    }
    return item.ask || "정답을 고르세요";
  }
  function sipLoc(item) {
    var c = D.courses[item && item.lang];
    return c ? c.locale : locale();
  }

  function reviewHomeCard() {
    var due = sipDueAll(), next = sipNextAll();
    if (due.length) {
      return el("button", {
        class: "card sip-card", type: "button", id: "sipCard", dataset: { due: due.length },
        on: { click: function () { startSip(); } }
      }, [
        el("span", { class: "sip-card-top" }, [
          el("span", { class: "sip-card-ico" }, [icon("repeat")]),
          el("span", { class: "sip-card-title" }, ["오늘의 간격 반복 복습 ", el("b", { text: "(" + due.length + "문제)" })])
        ]),
        el("span", { class: "sip-card-desc", text: "1일 → 3일 → 7일 → 14일 → 30일, 잊을 때쯤 다시 풀어요." }),
        el("span", { class: "sip-card-go", text: "바로 풀기 →" })
      ]);
    }
    if (next.length) {
      return el("div", { class: "card sip-next", id: "sipNext" }, [
        el("span", { class: "sip-card-ico" }, [icon("repeat")]),
        el("span", { class: "sip-next-body" }, [
          el("b", { text: "다음 복습 " + sipFmt(next[0].nextReviewAt) }),
          el("span", { text: " · " + next.length + "문제 대기" })
        ])
      ]);
    }
    return null;
  }

  function printBanner() {
    return el("button", {
      class: "card print-banner", type: "button", id: "sheetBanner",
      on: { click: function () { openSheetView(); } }
    }, [
      el("span", { class: "pb-ico" }, [icon("printer")]),
      el("span", { class: "pb-body" }, [
        el("b", { text: "🖨️ 학습지 뽑기" }),
        el("span", { text: "A4 문제지 · 정답지로 인쇄하거나 PDF로 저장" })
      ]),
      el("span", { class: "pb-go" }, [icon("chevron")])
    ]);
  }

  /* ---------- A4 학습지 뽑기 ---------- */
  var SHEET = null, sheetMarks = null, sheetRefs = null;

  function sheetModule() { return global.KING_SHEET; }
  function sheetSummary() { return SHEET ? SHEET.items.length + "문항 · " + SHEET.typeName : ""; }
  function sheetLangName() { return SHEET ? SHEET.langName : ""; }

  function buildSheetNow() {
    var o = UI.sheetOpt || { lang: L(), type: "mixed", count: 10 };
    SHEET = sheetModule().build(o.lang, o.type, o.count);
    sheetMarks = {};
    SHEET.items.forEach(function (_, i) { sheetMarks[i] = false; });
    SHEET.saved = false;
  }

  function openSheetView(preset) {
    var lang = (preset && preset.lang) || L();
    if (!D.courses[lang]) lang = "en";
    var types = sheetModule().typesFor(lang).map(function (t) { return t.id; });
    var type = (preset && preset.type) || "mixed";
    if (types.indexOf(type) < 0) type = "mixed";
    var count = Number((preset && preset.count) || 10);
    if ([10, 15, 20].indexOf(count) < 0) count = 10;
    UI.sheetOpt = { lang: lang, type: type, count: count };
    buildSheetNow();
    stopRecognize();
    Speech.stop();
    UI.view = "sheet";
    render();
  }

  function setSheetOpt(patch) {
    if (!UI.sheetOpt) UI.sheetOpt = { lang: L(), type: "mixed", count: 10 };
    Object.keys(patch || {}).forEach(function (k) { UI.sheetOpt[k] = patch[k]; });
    var types = sheetModule().typesFor(UI.sheetOpt.lang).map(function (t) { return t.id; });
    if (types.indexOf(UI.sheetOpt.type) < 0) UI.sheetOpt.type = "mixed";
    buildSheetNow();
    render();
  }

  function wrongMarkCount() {
    var n = 0;
    Object.keys(sheetMarks || {}).forEach(function (k) { if (sheetMarks[k]) n++; });
    return n;
  }

  function sheetHead(isKey) {
    var head = el("div", { class: "ls-head" }, [
      el("p", { class: "ls-brand", text: "킹링고 · " + sheetLangName() + (isKey ? " · 정답과 풀이" : " · A4 학습지") }),
      el("h2", { class: "ls-title", text: SHEET.title + (isKey ? " 정답" : "") }),
      el("p", { class: "ls-sub", text: SHEET.items.length + "문항" + (isKey ? " · 틀린 문제는 빠른 채점으로 담아 두세요" : " · 연필로 또박또박 써 보세요") })
    ]);
    if (!isKey) {
      head.appendChild(el("div", { class: "ls-meta" }, [
        el("span", {}, [el("i", { text: "이름" }), el("b", { class: "ls-blank" })]),
        el("span", {}, [el("i", { text: "날짜" }), el("b", { class: "ls-blank is-short" })]),
        el("span", {}, [el("i", { text: "점수" }), el("b", { class: "ls-blank is-short" }), el("i", { text: "/ " + SHEET.items.length })])
      ]));
    }
    return head;
  }

  function sheetPaper() {
    var paper = el("section", { class: "ls-paper", id: "sheetPaper" });
    paper.appendChild(sheetHead(false));
    var list = el("div", { class: "ls-list" });
    SHEET.items.forEach(function (p, i) {
      list.appendChild(el("div", { class: "ls-q", id: "lsq" + (i + 1) }, [
        el("div", { class: "lsq-head" }, [
          el("span", { class: "lsq-no", text: String(i + 1) }),
          el("span", { class: "lsq-ask", text: p.ask }),
          p.kind === "native" ? el("span", { class: "lsq-tag", text: "원어민" }) : null
        ]),
        el("p", { class: "lsq-prompt" + (p.kind === "blank" ? " is-target" : ""), lang: p.kind === "blank" ? SHEET.lang : null, text: p.prompt }),
        p.sub ? el("p", { class: "lsq-sub", text: p.sub }) : null,
        el("div", { class: "lsq-line", "aria-hidden": "true" })
      ]));
    });
    paper.appendChild(list);
    return paper;
  }

  function sheetKey() {
    var key = el("section", { class: "ls-paper ls-key", id: "sheetKey" });
    key.appendChild(sheetHead(true));
    var list = el("div", { class: "ls-key-list" });
    SHEET.items.forEach(function (p, i) {
      list.appendChild(el("div", { class: "lsk-row" }, [
        el("span", { class: "lsk-no", text: String(i + 1) }),
        el("div", { class: "lsk-body" }, [
          el("p", { class: "lsk-a" }, [
            el("b", { text: p.writing }),
            p.reading ? el("span", { class: "lsk-read", text: "  [" + p.reading + "]" }) : null
          ]),
          p.note ? el("p", { class: "lsk-note", text: p.note }) : null
        ])
      ]));
    });
    key.appendChild(list);
    return key;
  }

  function gradePanel() {
    var bad = wrongMarkCount(), total = SHEET.items.length;
    var box = el("div", { class: "card ls-grade", id: "lsGrade" }, [
      el("div", { class: "lsg-head" }, [
        el("b", { text: "✅ 빠른 채점" }),
        el("span", { text: "틀린 번호만 톡 누르면 복습에 담겨요" })
      ])
    ]);
    var grid = el("div", { class: "lsg-grid" });
    SHEET.items.forEach(function (_, i) {
      grid.appendChild(el("button", {
        class: "lsg-btn" + (sheetMarks[i] ? " is-wrong" : ""), type: "button",
        "aria-pressed": sheetMarks[i] ? "true" : "false",
        "aria-label": (i + 1) + "번 " + (sheetMarks[i] ? "틀림" : "맞음"),
        on: { click: function () { sheetMarks[i] = !sheetMarks[i]; paintSheet(); } }
      }, [el("span", { text: String(i + 1) })]));
    });
    box.appendChild(grid);
    box.appendChild(el("p", { class: "lsg-sum", text: "맞음 " + (total - bad) + " · 틀림 " + bad + (SHEET.saved ? " · 복습에 담았어요" : "") }));
    box.appendChild(el("div", { class: "lsg-actions" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "lsgAllRight",
        on: { click: function () { SHEET.items.forEach(function (_, i) { sheetMarks[i] = false; }); paintSheet(); } } }, ["모두 맞음"]),
      el("button", { class: "btn btn-primary btn-small", type: "button", id: "lsgSave",
        on: { click: function () { saveSheetGrade(); } } }, [SHEET.saved ? "다시 저장" : "채점 저장"])
    ]));
    return box;
  }

  function paintSheet() {
    if (!sheetRefs || !SHEET) return;
    clear(sheetRefs.paper);
    sheetRefs.paper.appendChild(sheetPaper());
    sheetRefs.paper.appendChild(sheetKey());
    clear(sheetRefs.panel);
    sheetRefs.panel.appendChild(gradePanel());
    var sum = document.getElementById("sheetSum");
    if (sum) sum.textContent = sheetSummary();
  }

  /** 종이 학습지 채점 결과를 간격 반복 복습 대기열에 넣습니다. */
  function saveSheetGrade() {
    if (!SHEET) return;
    var bad = 0, good = 0;
    SHEET.items.forEach(function (p, i) {
      if (sheetMarks[i]) { S.sip.add(sheetModule().toSip(p, SHEET.lang)); bad++; }
      else good++;
    });
    if (good) S.addXp(Math.min(40, good * 2));
    SHEET.saved = true;
    toast(bad ? "오답 " + bad + "문제를 복습에 담았어요 · 내일부터 복습" : "모두 맞았어요! 🎉");
    paintSheet();
  }

  function printSheet() {
    try {
      if (global.print) global.print();
    } catch (e) { toast("이 브라우저에서는 인쇄를 열 수 없어요."); }
  }

  function sheetOptionsCard() {
    var box = el("div", { class: "card ls-options" });
    var langSeg = el("div", { class: "seg", role: "tablist", "aria-label": "학습지 언어" }, Object.keys(D.courses).map(function (code) {
      var on = UI.sheetOpt.lang === code;
      return el("button", {
        class: "seg-btn" + (on ? " is-active" : ""), type: "button", role: "tab",
        "aria-selected": on ? "true" : "false",
        on: { click: function () { setSheetOpt({ lang: code }); } }
      }, [el("span", { class: "seg-flag", text: D.courses[code].flag }), el("span", { text: D.courses[code].name })]);
    }));
    box.appendChild(el("p", { class: "ls-opt-label", text: "언어" }));
    box.appendChild(langSeg);

    var typeRow = el("div", { class: "lsg-types" });
    sheetModule().TYPES.forEach(function (t) {
      var enabled = t.id !== "native" || UI.sheetOpt.lang === "en";
      typeRow.appendChild(el("button", {
        class: "ls-type" + (UI.sheetOpt.type === t.id ? " is-on" : "") + (enabled ? "" : " is-off"),
        type: "button", disabled: enabled ? null : "disabled",
        on: {
          click: function () {
            if (!enabled) { toast("한국식 vs 원어민 비교는 영어 학습지에서만 만들어요."); return; }
            setSheetOpt({ type: t.id });
          }
        }
      }, [
        el("b", { text: t.name }),
        el("span", { text: enabled ? (t.id === "mixed" ? "단어+빈칸" + (UI.sheetOpt.lang === "en" ? "+원어민" : "") : t.tag) : "영어만" })
      ]));
    });
    box.appendChild(el("p", { class: "ls-opt-label", text: "유형" }));
    box.appendChild(typeRow);

    var countSeg = el("div", { class: "seg" });
    [10, 15, 20].forEach(function (n) {
      countSeg.appendChild(el("button", {
        class: "seg-btn" + (Number(UI.sheetOpt.count) === n ? " is-active" : ""), type: "button",
        on: { click: function () { setSheetOpt({ count: n }); } }
      }, [el("span", { text: n + "문항" })]));
    });
    box.appendChild(el("p", { class: "ls-opt-label", text: "문항 수" }));
    box.appendChild(countSeg);
    return box;
  }

  function viewSheet() {
    if (!SHEET) { UI.sheetOpt = UI.sheetOpt || { lang: L(), type: "mixed", count: 10 }; buildSheetNow(); }
    var wrap = el("div", { class: "view view-sheet" });
    wrap.appendChild(el("div", { class: "sheet-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "sheetBack",
        on: { click: function () { UI.view = "today"; render(); } } }, [el("span", { text: "← 오늘로" })]),
      el("span", { class: "sheet-nav-sum", id: "sheetSum", text: sheetSummary() })
    ]));
    wrap.appendChild(el("div", { class: "view-head" }, [
      el("h1", { class: "view-title", text: "🖨️ 학습지 뽑기" }),
      el("p", { class: "view-sub", text: "언어·유형·문항 수를 고르면 매번 새 문제로 A4 문제지와 정답지가 만들어져요. 인쇄하거나 PDF로 저장해 연필로 풀고, 아래 빠른 채점으로 틀린 문제만 복습에 담아 두세요." })
    ]));
    wrap.appendChild(sheetOptionsCard());
    wrap.appendChild(el("div", { class: "ls-tools" }, [
      el("button", { class: "btn btn-primary btn-wide", type: "button", id: "sheetPrint",
        on: { click: function () { printSheet(); } } }, [icon("printer", "btn-ico"), "인쇄 / PDF 저장"]),
      el("div", { class: "ls-tools-row" }, [
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "sheetRedraw",
          on: { click: function () { buildSheetNow(); paintSheet(); toast("새 문제로 다시 뽑았어요"); } } }, [el("span", { text: "🎲 새 문제로 다시 뽑기" })]),
        el("span", { class: "ls-tools-note", text: "문제지 2단 · 정답지는 다음 장" })
      ])
    ]));
    var paperBox = el("div", { class: "ls-wrap" });
    var panelBox = el("div", { class: "lsg-wrap" });
    sheetRefs = { paper: paperBox, panel: panelBox };
    paintSheet();
    wrap.appendChild(paperBox);
    wrap.appendChild(panelBox);
    wrap.appendChild(el("p", { class: "ls-note", text: "💡 인쇄하면 A4 두 단으로 나오고, 정답과 풀이는 다음 장에 따로 인쇄돼요. 아이폰 사파리에서는 공유 → 프린트 → PDF로 저장하면 파일로 남길 수 있어요." }));
    return wrap;
  }

  /* ---------- 간격 반복 복습 화면 ---------- */
  function startSip() {
    var due = sipDueAll();
    if (!due.length) { toast("오늘 복습할 문제가 없어요."); return; }
    UI.sipRun = { items: due, idx: 0, picked: null, locked: false, correct: 0, checked: 0, results: [] };
    Speech.stop();
    stopRecognize();
    UI.view = "sip";
    render();
  }

  function sipPick(i) {
    var run = UI.sipRun;
    if (!run || run.locked) return;
    var item = run.items[run.idx];
    if (!item || !item.choices || i < 0 || i >= item.choices.length) return;
    run.picked = i;
    run.locked = true;
    var answerIdx = item.choices.indexOf(item.answer);
    var ok = answerIdx >= 0 ? i === answerIdx : String(item.choices[i]) === String(item.answer);
    if (ok) { run.correct += 1; beep("win"); } else { beep("wrong"); }
    run.checked += 1;
    var res = S.sip.apply(item.id, ok);
    run.results.push({ ok: ok, graduated: !!(res && res.graduated) });
    render();
  }

  function nextSip() {
    var run = UI.sipRun;
    if (!run) return;
    if (run.idx >= run.items.length - 1) { UI.view = "sipResult"; render(); return; }
    run.idx += 1;
    run.picked = null;
    run.locked = false;
    render();
  }

  function viewSip() {
    var run = UI.sipRun;
    if (!run || !run.items.length) return viewToday();
    var item = run.items[run.idx];
    var wrap = el("div", { class: "view view-sip" });
    wrap.appendChild(el("div", { class: "sheet-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "sipQuit",
        on: { click: function () { UI.view = "today"; render(); } } }, [el("span", { text: "← 그만두기" })]),
      el("span", { class: "sheet-nav-sum", text: (run.idx + 1) + " / " + run.items.length })
    ]));
    wrap.appendChild(el("div", { class: "card sip-head" }, [
      el("div", { class: "sip-head-top" }, [
        el("span", { class: "sip-card-ico" }, [icon("repeat")]),
        el("div", {}, [
          el("p", { class: "sip-label", text: "간격 반복 복습 · " + (D.courses[item.lang] ? D.courses[item.lang].name : "") }),
          el("p", { class: "sip-title", text: sipStageLabel(item.stage) })
        ])
      ]),
      el("p", { class: "sip-hint", text: (Number(item.stage) >= 4 ? "이번에 맞히면 오답노트에서 졸업해요!" : "맞히면 다음 복습은 " + sipFmt(S.sip.now() + S.sip.days[Math.min(4, (Number(item.stage) || 0) + 1)] * DAY_MS) + "예요") }),
      el("div", { class: "sip-dots" }, run.items.map(function (_, i) {
        return el("span", { class: "sip-dot" + (i < run.idx ? " is-done" : i === run.idx ? " is-now" : "") });
      }))
    ]));
    var body = el("div", { class: "card sip-body" });
    body.appendChild(el("p", { class: "sip-ask", text: sipAskLabel(item) }));
    body.appendChild(el("p", { class: "sip-prompt" + (item.lang === "en" ? " is-en" : ""), lang: item.lang, text: item.prompt }));
    if (item.sub) body.appendChild(el("p", { class: "sip-sub", text: item.sub }));
    if (item.speak) {
      body.appendChild(el("button", { class: "btn btn-blue btn-small", type: "button",
        on: { click: function () { playText(item.speak, sipLoc(item), 0.95); } } },
        [icon("speaker", "btn-ico"), "듣기"]));
    }
    var opts = el("div", { class: "sip-options" });
    var answerIdx = item.choices.indexOf(item.answer);
    item.choices.forEach(function (text, i) {
      var cls = "sip-option";
      if (run.locked) {
        if (i === answerIdx) cls += " is-correct";
        else if (i === run.picked) cls += " is-wrong";
      } else if (i === run.picked) cls += " is-picked";
      opts.appendChild(el("button", {
        class: cls, type: "button", "data-choice": i,
        on: { click: function () { sipPick(i); } }
      }, [
        el("span", { class: "sip-option-key", text: String(i + 1) }),
        el("span", { class: "sip-option-text", lang: item.lang, text: text })
      ]));
    });
    body.appendChild(opts);
    if (run.locked) {
      var ok = String(item.choices[run.picked]) === String(item.answer);
      body.appendChild(el("div", { class: "sip-verdict " + (ok ? "is-good" : "is-bad") }, [
        el("b", { text: ok ? "기억하고 있었어요!" : "정답: " + item.answer }),
        item.note ? el("span", { text: item.note }) : null
      ]));
    }
    wrap.appendChild(body);
    wrap.appendChild(el("button", {
      class: "btn btn-primary btn-wide", type: "button", id: "sipNext",
      disabled: run.locked ? null : "disabled",
      on: { click: function () { if (run.locked) nextSip(); } }
    }, [run.idx + 1 >= run.items.length ? "결과 보기" : "다음 문제"]));
    return wrap;
  }

  function viewSipResult() {
    var run = UI.sipRun;
    var total = run ? run.items.length : 0;
    var good = run ? run.correct : 0;
    var due = sipDueAll(), next = sipNextAll();
    var wrap = el("div", { class: "view view-sip" });
    wrap.appendChild(el("div", { class: "card sip-result" }, [
      el("p", { class: "sip-result-label", text: "오늘의 간격 반복 복습" }),
      el("p", { class: "sip-result-score", text: good + " / " + total }),
      el("p", { class: "sip-result-copy", text: good === total ? "모두 기억하고 있었어요! 다음 복습일로 넘어갑니다." : "맞힌 문제는 다음 단계로, 틀린 문제는 내일 다시 만나요." }),
      el("div", { class: "sip-result-actions" }, [
        el("button", { class: "btn btn-primary btn-small", type: "button", on: { click: function () { UI.sipRun = null; UI.view = "today"; render(); } } }, ["오늘로"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { UI.sipRun = null; UI.bank.tab = "wrong"; UI.view = "bank"; render(); } } }, ["오답노트 보기"])
      ])
    ]));
    wrap.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "복습 후" }), el("span", { class: "section-right", text: "1일 → 3일 → 7일 → 14일 → 30일" })]));
    var box = el("div", { class: "card sip-after" });
    box.appendChild(el("div", { class: "sip-after-row" }, [el("span", { text: "복습 대기" }), el("b", { text: S.sip.all().length + "문제" })]));
    box.appendChild(el("div", { class: "sip-after-row" }, [
      el("span", { text: due.length ? "아직 오늘 볼 문제" : "다음 복습" }),
      el("b", { text: due.length ? due.length + "문제" : (next.length ? sipFmt(next[0].nextReviewAt) + " · " + next.length + "문제" : "없음 (모두 졸업)") })
    ]));
    box.appendChild(el("div", { class: "sip-after-row" }, [el("span", { text: "졸업한 문제" }), el("b", { text: S.sip.graduated() + "문제" })]));
    wrap.appendChild(box);
    return wrap;
  }

  /* ============================================================
   * 학습 플래너 처방 · 상황별 1:1 롤플레이
   * ============================================================ */

  function RP() { return global.KING_ROLEPLAY; }

  function plannerRxCard() {
    var rx = PL().prescribe(S.get(), L(), S.sip.now());
    var box = el("section", { class: "card planner-card", id: "plannerRx", dataset: { area: rx.area.id, action: rx.action } });
    box.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "📋 오늘의 플래너 처방" }),
      el("span", { class: "section-right", text: "5영역 평균 " + rx.average + "점" })
    ]));
    box.appendChild(el("div", { class: "plan-weak" }, [
      el("span", { class: "plan-weak-emd", text: rx.area.emoji }),
      el("div", { class: "plan-weak-copy" }, [
        el("span", { class: "plan-weak-label", text: "지금 가장 보완할 영역" }),
        el("b", { class: "plan-weak-name", text: rx.headline }),
        el("span", { class: "plan-weak-sub", text: rx.reason })
      ])
    ]));
    if (rx.correction) {
      box.appendChild(el("div", { class: "plan-note is-fix", id: "plannerFix" }, [
        el("span", { class: "plan-note-tag", text: "방금 교정한 문장" }),
        el("b", { class: "plan-note-text", lang: "en", text: rx.correction.fix }),
        rx.correction.mine ? el("span", { class: "plan-note-sub", text: "내가 고른 표현: " + rx.correction.mine }) : null,
        rx.correction.tip ? el("span", { class: "plan-note-tip", text: "💡 " + rx.correction.tip }) : null
      ]));
    }
    if (rx.wrong && rx.wrong.text) {
      box.appendChild(el("div", { class: "plan-note", id: "plannerWrong" }, [
        el("span", { class: "plan-note-tag", text: "최근 오답" }),
        el("b", { class: "plan-note-text", text: rx.wrong.text }),
        rx.wrong.ko ? el("span", { class: "plan-note-sub", text: rx.wrong.ko }) : null
      ]));
    }
    if (!rx.correction && !rx.wrong && rx.sipDue === 0) {
      box.appendChild(el("p", { class: "plan-empty", text: "오늘은 " + rx.where + "부터 시작해 볼까요? 한 번만 해도 점수가 올라가요." }));
    }
    var row = el("div", { class: "rx-actions" }, [
      el("button", { class: "btn btn-primary btn-wide", id: "rxGo", type: "button", on: { click: function () { runPrescription(rx); } } },
        ["바로 처방 연습하기 · " + rx.where])
    ]);
    if (rx.sipDue > 0 && rx.action !== "sip") {
      row.appendChild(el("button", { class: "btn btn-ghost btn-wide", id: "rxSip", type: "button", on: { click: function () { startSip(); } } },
        ["복습 " + rx.sipDue + "문제 먼저 풀기"]));
    }
    box.appendChild(row);
    return box;
  }

  function runPrescription(rx) {
    if (!rx) return;
    Speech.stop();
    stopRecognize();
    if (rx.action === "shadow") { startShadow(); return; }
    if (rx.action === "ear") { UI.view = "sorituneEar"; soriState(); startSoriEar(); return; }
    if (rx.action === "sip") {
      if (sipDueAll().length) { startSip(); return; }
      toast("오늘 복습할 문제가 없어요. 단어집으로 갈까요?");
      UI.view = "words";
      render();
      return;
    }
    if (rx.action === "roleplay") { rpStart(RP().recommended(trackId(), S.get().roleplay.runs).id); return; }
    if (rx.action === "words") { UI.view = "words"; render(); return; }
    openFeature(rx.action);
  }

  /* ---------- 홈: 롤플레이 배너 ---------- */
  function roleplayBanner() {
    if (!RP()) return null;
    var track = trackId();
    var rec = RP().recommended(track, S.get().roleplay.runs);
    return el("button", { class: "card rp-banner", id: "rpBanner", type: "button", dataset: { track: track, id: rec.id },
      on: { click: function () { rpStart(rec.id); } } }, [
      el("span", { class: "rp-banner-emoji", text: rec.emoji }),
      el("span", { class: "rp-banner-copy" }, [
        el("b", { text: "🗣️ 1:1 롤플레이 · " + RP().trackName(track) }),
        el("span", { text: "추천: " + rec.title + " · " + RP().turnCount(rec) + "턴 · " + (rpMode() === "echo" ? "메아리 코칭" : "즉각 교정") }),
        el("span", { class: "rp-banner-go", text: rpMode() === "echo" ? "메아리 코칭으로 시작 →" : "바로 대화하기 →" })
      ])
    ]);
  }

  /* ---------- 롤플레이 목록 ---------- */
  function rpMode() { return S.get().prefs.rpMode === "echo" ? "echo" : "instant"; }

  function rpSetMode(m) {
    var mode = m === "echo" ? "echo" : "instant";
    S.setPref("rpMode", mode);
    if (UI.rpRun && !UI.rpRun.mate) UI.rpRun.mode = mode;
    render();
    toast(mode === "echo" ? "메아리 코칭 — 대화를 끊지 않고 자연스럽게 되받아쳐요" : "바로 코칭 — 고른 표현을 카드로 바로 교정해요");
  }

  function rpLocale(s) { return (s && s.locale) || RP().locale; }

  /** ⚡ 바로 코칭 ↔ 🔁 메아리 코칭 전환 */
  function rpModeToggle(compact, current) {
    var cur = current || (UI.rpRun && UI.rpRun.mode) || rpMode();
    var box = el("div", { class: "rp-modes" + (compact ? " is-compact" : ""), id: "rpModes" });
    [
      ["instant", "⚡ 바로 코칭", "고른 표현을 카드로 바로 교정"],
      ["echo", "🔁 메아리 코칭", "흐름을 끊지 않고 되받아쳐요"]
    ].forEach(function (m) {
      var on = cur === m[0];
      box.appendChild(el("button", {
        class: "rp-mode" + (on ? " is-active" : ""), type: "button",
        id: m[0] === "echo" ? "rpModeEcho" : "rpModeInstant",
        "aria-pressed": on ? "true" : "false", dataset: { mode: m[0] },
        on: {
          click: function () {
            if (UI.rpRun && UI.rpRun.mate) { toast("메이트 수다는 메아리 코칭으로 진행해요"); return; }
            rpSetMode(m[0]);
          }
        }
      }, [el("b", { text: m[1] }), el("span", { text: m[2] })]));
    });
    return box;
  }

  function openRoleplay() {
    Speech.stop();
    stopRecognize();
    if (!UI.rpFilter) UI.rpFilter = trackId();
    UI.view = "roleplay";
    render();
  }

  function viewRoleplay() {
    var filter = UI.rpFilter || trackId();
    var wrap = el("div", { class: "view view-roleplay" });
    wrap.appendChild(viewHead("🗣️ 1:1 롤플레이", "상황을 고르면 원어민과 3~4턴 대화해요. ⚡바로 코칭은 고른 표현을 카드로 교정하고, 🔁메아리 코칭은 대화를 끊지 않고 원어민처럼 되받아쳐요."));
    wrap.appendChild(rpModeToggle(false, rpMode()));
    wrap.appendChild(trackChips(filter, function (id) { UI.rpFilter = id; render(); }));
    var list = el("div", { class: "rp-list" });
    RP().sortForTrack(RP().scenarios, filter).forEach(function (s) {
      var run = S.roleplay.run(s.id);
      list.appendChild(el("button", {
        class: "rp-row" + (run.done ? " is-done" : "") + (s.track === filter ? " is-track" : ""),
        type: "button", dataset: { id: s.id },
        on: { click: function () { rpStart(s.id); } }
      }, [
        el("span", { class: "rp-row-emoji", text: s.emoji }),
        el("span", { class: "rp-row-copy" }, [
          el("span", { class: "rp-row-top" }, [
            el("b", { class: "rp-row-title", text: s.title }),
            el("span", { class: "rp-row-badge", text: RP().trackName(s.track) + " · " + s.level })
          ]),
          el("span", { class: "rp-row-sub", text: s.place + " · " + RP().turnCount(s) + "턴" }),
          el("span", { class: "rp-row-goal", text: s.goal })
        ]),
        el("span", { class: "rp-row-state", text: run.done ? "✓" : "▶" })
      ]));
    });
    wrap.appendChild(list);
    wrap.appendChild(mateRow());
    wrap.appendChild(el("p", { class: "foot-hint", text: RP().note + " 어색한 표현을 고르면 교정 문장이 복습 큐에 들어가 1·3·7·14·30일 간격으로 다시 나와요. 💬 버튼을 누르면 말문이 막힐 때 쓸 한국어 힌트가 나옵니다." }));
    return wrap;
  }

  /* ---------- 🤝 원어민 메이트 수다 ---------- */
  function mateNames() {
    return RP().mates.map(function (m) { return m.name; }).join(" / ");
  }

  function mateBanner() {
    if (!RP() || !RP().mates || !RP().mates.length) return null;
    var brief = RP().mateBrief(S.get(), trackId());
    return el("button", { class: "card rp-banner mate-banner", id: "mateBanner", type: "button",
      on: { click: function () { Speech.stop(); UI.view = "mate"; render(); } } }, [
      el("span", { class: "rp-banner-emoji", text: "🤝" }),
      el("span", { class: "rp-banner-copy" }, [
        el("b", { text: "원어민 메이트 수다 · " + mateNames() }),
        el("span", { text: "🧠 " + brief.line }),
        el("span", { class: "rp-banner-go", text: "메이트와 3턴 수다 →" })
      ])
    ]);
  }

  function mateRow() {
    if (!RP() || !RP().mates || !RP().mates.length) return null;
    var brief = RP().mateBrief(S.get(), trackId());
    return el("button", { class: "card mate-inline", id: "mateOpen", type: "button",
      on: { click: function () { Speech.stop(); UI.view = "mate"; render(); } } }, [
      el("span", { class: "mate-inline-emoji", text: "🤝" }),
      el("span", { class: "mate-inline-copy" }, [
        el("b", { text: "원어민 메이트 수다 · " + mateNames() }),
        el("span", { text: "🧠 " + brief.line })
      ]),
      el("span", { class: "mate-inline-go", text: "수다 →" })
    ]);
  }

  function viewMate() {
    var wrap = el("div", { class: "view view-mate" });
    wrap.appendChild(viewHead("🤝 원어민 메이트 수다", "지난번에 연습한 상황과 교정 문장을 기억하는 원어민과 3턴 수다를 떨고, 📋 1분 수업 리포트로 마무리해요."));
    var list = el("div", { class: "mate-list", id: "mateList" });
    RP().mates.forEach(function (m) {
      var brief = RP().mateBrief(S.get(), trackId(), m.id);
      list.appendChild(el("button", {
        class: "mate-card", type: "button",
        id: m.id === "jeremy" ? "mateJeremy" : "mateLinda", dataset: { mate: m.id },
        on: { click: function () { startMate(m.id); } }
      }, [
        el("span", { class: "mate-avatar", text: m.emoji }),
        el("span", { class: "mate-copy" }, [
          el("span", { class: "mate-top" }, [
            el("b", { class: "mate-name", text: m.name }),
            el("span", { class: "mate-tag", text: m.tag })
          ]),
          el("span", { class: "mate-from", text: m.from + " · " + (m.locale === "en-GB" ? "영국식 발음" : "미국식 발음") }),
          el("span", { class: "mate-memory", text: "🧠 " + brief.line })
        ]),
        el("span", { class: "mate-go", text: "수다 →" })
      ]));
    });
    wrap.appendChild(list);
    wrap.appendChild(el("p", { class: "foot-hint", text: "메이트 수다는 🔁 메아리 코칭으로 진행돼요. 어색한 표현도 끊지 않고 자연스럽게 되받아치고, 끝나면 📋 1분 수업 리포트에서 교정 문장을 한 번에 복습에 담을 수 있어요." }));
    return wrap;
  }

  function startMate(mateId) {
    if (!RP() || !RP().buildMate) return;
    var sc = RP().buildMate(mateId, S.get(), trackId());
    if (!sc) return;
    RP().registerMate(sc);
    rpStart(sc.id);
    if (sc.turns && sc.turns[0]) {
      var say = sc.turns[0].npc;
      if (typeof setTimeout === "function") setTimeout(function () { playText(say, rpLocale(sc), 0.9); }, 260);
      else playText(say, rpLocale(sc), 0.9);
    }
  }

  /* ---------- 롤플레이 대화 ---------- */
  function rpStart(id) {
    var s = RP().byId(id);
    if (!s) return;
    Speech.stop();
    stopRecognize();
    soriResetRec();
    UI.rpSip = {};
    UI.rpHint = null;
    UI.rpRun = {
      id: s.id, turn: 0, picked: null, locked: false, correct: 0, done: false, log: [],
      hints: 0, mate: !!s.mate, mode: s.mate ? "echo" : rpMode()
    };
    if (!s.mate) UI.rpFilter = s.track;
    UI.view = "roleplayTalk";
    render();
  }

  function roleplaySipId(s, ti) { return s.id + "-t" + ti; }

  function addRoleplaySip(ti) {
    var run = UI.rpRun;
    if (!run) return null;
    var s = RP().byId(run.id);
    var turn = s.turns[ti];
    var nat = RP().naturalOf(turn);
    if (!turn || !nat) return null;
    var item = S.sip.add({
      id: roleplaySipId(s, ti), lang: "en", source: "roleplay", kind: "native",
      ask: "원어민은 이 상황에서 이렇게 말해요 — 알맞은 표현을 고르세요",
      prompt: nat.ko,
      sub: "상황 · " + s.title + " (" + s.place + ")",
      answer: nat.text,
      choices: turn.options.map(function (o) { return o.text; }),
      note: turn.tip,
      speak: nat.text
    });
    if (item) UI.rpSip[ti] = true;
    return item;
  }

  function rpToggleSip(ti) {
    var run = UI.rpRun;
    if (!run) return;
    var s = RP().byId(run.id);
    var id = roleplaySipId(s, ti);
    var has = S.sip.items("en").some(function (w) { return w.id === id; });
    if (has) {
      S.sip.remove(id);
      UI.rpSip[ti] = false;
      toast("복습 큐에서 뺐어요");
    } else {
      var item = addRoleplaySip(ti);
      if (item) { beep("correct"); toast("복습에 담았어요 · 내일부터 1·3·7·14·30일"); }
    }
    render();
  }

  /* ---------- 💬 한국어 힌트 도우미 ---------- */
  function normSay(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
  }

  function hintOptionIndex(turn, en) {
    var want = normSay(en);
    if (!want) return -1;
    var i;
    for (i = 0; i < turn.options.length; i++) {
      if (normSay(turn.options[i].text) === want) return i;
    }
    /* 힌트가 보기 문장의 일부라면 그 보기를 골라 줍니다. (원어민 표현 우선) */
    var fallback = -1;
    for (i = 0; i < turn.options.length; i++) {
      var o = normSay(turn.options[i].text);
      if (!o) continue;
      if (o.indexOf(want) >= 0 || want.indexOf(o) >= 0) {
        if (turn.options[i].ok) return i;
        if (fallback < 0) fallback = i;
      }
    }
    /* 단어가 대부분 겹치면 같은 뜻으로 보고 그 보기를 골라 줍니다. */
    var wantWords = want.split(" ").filter(Boolean);
    var bestScore = 0;
    for (i = 0; i < turn.options.length; i++) {
      var words = normSay(turn.options[i].text).split(" ").filter(Boolean);
      var hit = 0;
      wantWords.forEach(function (w) { if (words.indexOf(w) >= 0) hit += 1; });
      if (hit < 2) continue;
      var score = hit / wantWords.length;
      if (score >= 0.6 && (turn.options[i].ok ? score + 1 : score) > bestScore) {
        bestScore = turn.options[i].ok ? score + 1 : score;
        fallback = i;
      }
    }
    return fallback;
  }

  /** 따옴표 안에서 끝 마침표를 걷어 냅니다. */
  function rpQuote(text) {
    var t = String(text || "").trim().replace(/[.!?]+$/, "");
    return "'" + t + "'";
  }

  function rpHintToggle() {
    var run = UI.rpRun;
    if (!run || run.done || run.locked) return;
    var cur = UI.rpHint;
    UI.rpHint = cur && cur.turn === run.turn ? null : { turn: run.turn, pick: null };
    render();
  }

  function rpHintChoose(i) {
    var run = UI.rpRun;
    if (!run) return;
    UI.rpHint = { turn: run.turn, pick: i };
    run.hints = (run.hints || 0) + 1;
    render();
  }

  function rpHintArea(turn) {
    var run = UI.rpRun;
    var hints = (turn && turn.hints) || [];
    var open = UI.rpHint && UI.rpHint.turn === run.turn;
    var wrap = el("div", { class: "rp-hint", id: "rpHint" });
    wrap.appendChild(el("button", {
      class: "rp-hint-btn" + (open ? " is-open" : ""), type: "button", id: "rpHintBtn",
      "aria-expanded": open ? "true" : "false",
      on: { click: rpHintToggle }
    }, ["💬 이거 영어로 뭐라고 해?"]));
    if (!open || !hints.length) return wrap;
    var list = el("div", { class: "rp-hint-list", id: "rpHintList" });
    list.appendChild(el("p", { class: "rp-hint-lead", text: "이 상황에서 이런 말을 하고 싶다면 —" }));
    hints.forEach(function (h, i) {
      var picked = UI.rpHint.pick === i;
      list.appendChild(el("button", {
        class: "rp-hint-opt" + (picked ? " is-picked" : ""), type: "button", dataset: { hint: i },
        on: { click: function () { rpHintChoose(i); } }
      }, [
        el("span", { class: "rp-hint-ko", text: h.ko }),
        el("span", { class: "rp-hint-go", text: picked ? "▾" : "고르기" })
      ]));
    });
    wrap.appendChild(list);
    var h = hints[UI.rpHint.pick];
    if (h) {
      var card = el("div", { class: "rp-hint-card", id: "rpHintCard" });
      card.appendChild(el("span", { class: "rp-hint-tag", text: "바로 쓸 수 있는 영어" }));
      card.appendChild(el("p", { class: "rp-hint-en", lang: "en", text: h.en }));
      card.appendChild(el("p", { class: "rp-hint-mean", text: h.mean }));
      var acts = el("div", { class: "rp-hint-actions" });
      acts.appendChild(el("button", {
        class: "btn btn-blue btn-small", id: "rpHintListen", type: "button",
        on: { click: function () { playText(h.en, RP().locale, 0.9); } }
      }, [icon("speaker", "btn-ico"), "원어민 듣기"]));
      var idx = hintOptionIndex(turn, h.en);
      if (idx >= 0) {
        acts.appendChild(el("button", {
          class: "btn btn-primary btn-small", id: "rpHintAnswer", type: "button",
          on: { click: function () { rpPick(idx); } }
        }, ["이 표현으로 답하기"]));
      }
      card.appendChild(acts);
      wrap.appendChild(card);
    }
    return wrap;
  }

  function rpPick(i) {
    var run = UI.rpRun;
    if (!run || run.locked || run.done) return;
    var s = RP().byId(run.id);
    var turn = s.turns[run.turn];
    var opt = turn.options[i];
    if (!opt) return;
    var nat = RP().naturalOf(turn);
    var echo = run.mode === "echo";
    run.picked = i;
    UI.rpHint = null;
    if (opt.ok) {
      run.correct += 1;
      beep("correct");
    } else {
      beep("wrong");
      S.roleplay.addCorrection({
        id: "rpcor-" + s.id + "-" + run.turn, scenarioId: s.id, scenario: s.title, track: s.track,
        turn: run.turn, npc: turn.npc, mine: opt.text, fix: nat.text, fixKo: nat.ko, tip: turn.tip
      });
      addRoleplaySip(run.turn);
    }
    S.roleplay.save(s.id, { turns: run.turn + 1, correct: run.correct, total: s.turns.length });
    if (!echo) {
      run.locked = true;
      render();
      return;
    }
    /* 메아리 코칭: 교정 카드로 멈추지 않고 원어민 코치가 자연스럽게 되받아친 뒤 다음 대사로 */
    var echoSay = opt.ok
      ? "Perfect — that's exactly how a native would say it. Let's keep going."
      : "You mean, " + rpQuote(nat.text) + " Got it!";
    run.log.push({
      i: run.turn, picked: i, ok: !!opt.ok, echo: true,
      mine: opt.text, fix: nat.text, fixKo: nat.ko, echoSay: echoSay, tip: turn.tip
    });
    if (run.turn >= s.turns.length - 1) {
      run.picked = null;
      rpComplete(s);
    } else {
      run.turn += 1;
      run.picked = null;
      run.locked = false;
      soriResetRec();
      render();
    }
    playText(echoSay, rpLocale(s), 0.86);
  }

  function rpComplete(s) {
    var run = UI.rpRun;
    var first = !S.roleplay.run(s.id).done;
    S.roleplay.save(s.id, { done: true, turns: s.turns.length, correct: run.correct, total: s.turns.length });
    if (first) S.addXp(10);
    run.done = true;
    beep("win");
    render();
  }

  function rpNext() {
    var run = UI.rpRun;
    if (!run || !run.locked || run.done) return;
    var s = RP().byId(run.id);
    var turn = s.turns[run.turn];
    var opt = turn.options[run.picked] || {};
    run.log.push({ i: run.turn, picked: run.picked, ok: !!opt.ok });
    run.locked = false;
    if (run.turn >= s.turns.length - 1) { rpComplete(s); return; }
    run.turn += 1;
    run.picked = null;
    soriResetRec();
    render();
  }

  function rpFeedback(s, ti) {
    var run = UI.rpRun;
    var turn = s.turns[ti];
    var opt = turn.options[run.picked];
    var nat = RP().naturalOf(turn);
    var good = !!opt.ok;
    var sipId = roleplaySipId(s, ti);
    var inSip = !!UI.rpSip[ti] || S.sip.items("en").some(function (w) { return w.id === sipId; });
    var box = el("div", { class: "rp-feedback " + (good ? "is-good" : "is-bad"), id: "rpFeedback",
      dataset: { ok: good ? "1" : "0", fix: nat.text } });
    box.appendChild(el("div", { class: "rp-fb-head" }, [
      el("span", { class: "rp-fb-badge", text: good ? "완벽해요" : "즉각 교정" }),
      el("span", { class: "rp-fb-title", text: good ? "원어민과 같은 표현을 골랐어요" : "이렇게 말하면 더 자연스러워요" })
    ]));
    box.appendChild(el("div", { class: "rp-fb-row is-mine" }, [
      el("span", { class: "rp-fb-tag", text: "내가 고른 표현" }),
      el("p", { class: "rp-fb-text", lang: "en", text: opt.text }),
      el("p", { class: "rp-fb-ko", text: opt.ko })
    ]));
    box.appendChild(el("div", { class: "rp-fb-row is-fix" }, [
      el("span", { class: "rp-fb-tag", text: good ? "원어민 표현" : "교정 표현" }),
      el("p", { class: "rp-fb-text", lang: "en", text: nat.text }),
      el("p", { class: "rp-fb-ko", text: nat.ko }),
      el("button", { class: "btn btn-blue btn-small", id: "rpListenFix", type: "button",
        on: { click: function () { playText(nat.text, rpLocale(s), 0.9); } } }, [icon("speaker", "btn-ico"), "원어민 듣기"])
    ]));
    if (!good && opt.why) box.appendChild(el("p", { class: "rp-fb-why", text: "왜 어색할까요? " + opt.why }));
    box.appendChild(el("p", { class: "rp-fb-tip", text: "💡 " + turn.tip }));
    box.appendChild(soriRecordCard(nat.text, rpLocale(s), 0.9));
    box.appendChild(el("div", { class: "rp-fb-actions" }, [
      el("button", {
        class: "btn btn-small " + (inSip ? "btn-primary" : "btn-ghost"), id: "rpSip", type: "button",
        dataset: { added: inSip ? "1" : "0" },
        on: { click: function () { rpToggleSip(ti); } }
      }, [inSip ? "복습에 담김 ✓" : "복습에 담기"])
    ]));
    box.appendChild(el("button", { class: "btn btn-primary btn-wide", id: "rpNext", type: "button", on: { click: rpNext } },
      [run.turn >= s.turns.length - 1 ? "시나리오 마치기" : "다음 대사로"]));
    return box;
  }

  /* ---------- 📋 1분 수업 리포트 ---------- */
  function rpLogCorrections(s, run) {
    var out = [];
    run.log.forEach(function (e) {
      var turn = s.turns[e.i];
      if (!turn) return;
      var opt = turn.options[e.picked] || {};
      if (e.ok || !opt.text) return;
      var nat = RP().naturalOf(turn);
      out.push({
        i: e.i, mine: e.mine || opt.text, ko: opt.ko,
        fix: e.fix || nat.text, fixKo: e.fixKo || nat.ko, tip: e.tip || turn.tip
      });
    });
    return out;
  }

  function rpPlaySequence(list, i) {
    if (!list || !list.length) return;
    var idx = i || 0;
    var ok = Speech.speakCue(list[idx], RP().locale, 0.9, function (done) {
      if (done && idx + 1 < list.length) rpPlaySequence(list, idx + 1);
    });
    if (!ok) toast("이 브라우저에서는 음성 재생을 지원하지 않아요.");
  }

  function rpStat(label, value) {
    return el("div", { class: "rp-stat" }, [el("span", { text: label }), el("b", { text: value })]);
  }

  function rpMemoryLine(m) {
    if (m.recentTitle && m.correctionFix) return "지난번 " + m.recentTitle + " 연습과 교정 문장 " + rpQuote(m.correctionFix) + "을 기억하고 시작했어요.";
    if (m.recentTitle) return "지난번 " + m.recentTitle + " 연습을 기억하고 이어서 이야기했어요.";
    if (m.correctionFix) return "최근 교정 문장 " + rpQuote(m.correctionFix) + "을 기억하고 시작했어요.";
    return "아직 기록이 없어서 " + m.nextTitle + "부터 목표 트랙에 맞춰 시작했어요.";
  }

  function rpReportCard(s, run) {
    var fixes = rpLogCorrections(s, run);
    var box = el("section", { class: "card rp-result rp-report", id: "rpReport" });
    box.appendChild(el("p", { class: "rp-result-label", text: "📋 1분 수업 리포트 · " + s.title }));
    box.appendChild(el("p", { class: "rp-result-score", id: "rpReportScore", text: run.correct + " / " + s.turns.length }));
    box.appendChild(el("p", { class: "rp-result-copy", text: run.correct === s.turns.length
      ? "모든 대사를 원어민처럼 말했어요!"
      : "어색했던 표현은 교정해 두었어요. 아래에서 한 번 더 듣고 복습에 담아 두면 내일부터 다시 만나요." }));
    if (s.mate && s.memory) {
      box.appendChild(el("div", { class: "rp-memory", id: "rpMemory" }, [
        el("span", { class: "rp-memory-tag", text: "🧠 기억으로 시작한 수다" }),
        el("span", { class: "rp-memory-line", text: rpMemoryLine(s.memory) })
      ]));
    }
    box.appendChild(el("div", { class: "rp-report-stats" }, [
      rpStat("대화", s.turns.length + "턴"),
      rpStat("한국어 힌트", (run.hints || 0) + "번"),
      rpStat("교정", fixes.length + "문장")
    ]));

    box.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "교정된 문장" }),
      el("span", { class: "section-right", text: fixes.length ? fixes.length + "개" : "없음" })
    ]));
    if (fixes.length) {
      var list = el("div", { class: "rp-report-fixes", id: "rpReportFixes" });
      fixes.forEach(function (f) {
        list.appendChild(el("div", { class: "rp-report-fix" }, [
          el("span", { class: "rp-result-num", text: String(f.i + 1) }),
          el("div", { class: "rp-report-fix-copy" }, [
            el("b", { lang: "en", text: f.fix }),
            el("span", { class: "rp-report-fix-ko", text: f.fixKo }),
            el("span", { class: "rp-report-mine", text: "내 표현: " + f.mine })
          ]),
          el("button", { class: "rp-play", type: "button", "aria-label": "교정 문장 듣기",
            on: { click: function () { playText(f.fix, rpLocale(s), 0.9); } } }, [icon("speaker", "btn-ico"), "듣기"])
        ]));
      });
      box.appendChild(list);
    } else {
      box.appendChild(el("p", { class: "rp-report-empty", id: "rpReportEmpty", text: "이번 대화에서 교정된 문장이 없어요. 원어민 표현으로 끝까지 말했어요! 👏" }));
    }

    var tips = [];
    s.turns.forEach(function (t) {
      if (t.tip && tips.indexOf(t.tip) < 0) tips.push(t.tip);
    });
    tips = tips.slice(0, 3);
    box.appendChild(el("div", { class: "section-head section-head-tight" }, [el("h2", { text: "핵심 팁" })]));
    var tipList = el("div", { class: "rp-report-tips", id: "rpReportTips" });
    tips.forEach(function (t) { tipList.appendChild(el("p", { class: "rp-report-tip", text: "💡 " + t })); });
    box.appendChild(tipList);

    var speakList = fixes.length ? fixes.map(function (f) { return f.fix; }) : s.turns.map(function (t) { return RP().naturalOf(t).text; });
    var allIn = !fixes.length || fixes.every(function (f) {
      return S.sip.items("en").some(function (w) { return w.id === roleplaySipId(s, f.i); });
    });
    var acts = el("div", { class: "rp-report-actions" });
    acts.appendChild(el("button", { class: "btn btn-blue btn-small", id: "rpReportListen", type: "button",
      on: { click: function () { rpPlaySequence(speakList); } } }, [icon("speaker", "btn-ico"), "원어민 TTS 이어 듣기"]));
    acts.appendChild(el("button", {
      class: "btn btn-small " + (fixes.length ? (allIn ? "btn-primary" : "btn-ghost") : "btn-ghost"),
      id: "rpAddAll", type: "button", disabled: !fixes.length,
      dataset: { added: allIn && fixes.length ? "1" : "0" },
      on: {
        click: function () {
          if (!fixes.length) return;
          fixes.forEach(function (f) { addRoleplaySip(f.i); });
          beep("correct");
          toast("교정 문장 " + fixes.length + "개를 복습에 담았어요 · 내일부터 1·3·7·14·30일");
          render();
        }
      }
    }, [fixes.length ? (allIn ? "복습에 담김 ✓" : "교정 문장 모두 복습에 담기") : "담을 교정 문장 없음"]));
    box.appendChild(acts);

    var again = s.mate
      ? el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { startMate(s.mateId); } } }, ["🔁 다시 수다"])
      : el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { rpStart(s.id); } } }, ["🔁 다시 해보기"]);
    var other = s.mate
      ? el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { UI.rpRun = null; UI.view = "mate"; render(); } } }, ["다른 메이트"])
      : el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: function () { UI.rpRun = null; UI.view = "roleplay"; render(); } } }, ["다른 상황 고르기"]);
    box.appendChild(el("div", { class: "rp-result-actions" }, [
      again, other,
      el("button", { class: "btn btn-primary btn-small", type: "button", on: { click: function () { UI.rpRun = null; UI.view = "today"; render(); } } }, ["오늘로"])
    ]));
    return box;
  }

  function viewRoleplayTalk() {
    var run = UI.rpRun;
    if (!run) return viewRoleplay();
    var s = RP().byId(run.id);
    if (!s) return viewRoleplay();
    var wrap = el("div", { class: "view view-rp-talk" });
    wrap.appendChild(el("div", { class: "rp-stage", id: "rpStage" }, [
      el("span", { class: "rp-stage-emoji", text: s.emoji }),
      el("div", { class: "rp-stage-copy" }, [
        el("b", { text: s.title }),
        el("span", { text: s.place + " · " + s.goal })
      ]),
      el("span", { class: "rp-stage-turn", text: (run.done ? s.turns.length : run.turn + 1) + " / " + s.turns.length })
    ]));
    wrap.appendChild(s.mate
      ? el("p", { class: "rp-mode-note", id: "rpModeNote", text: "🔁 메아리 코칭 · " + s.mate.name + " (" + s.mate.tag + ")와의 수다" })
      : rpModeToggle(true, run.mode));

    var thread = el("div", { class: "rp-thread", id: "rpThread" });
    run.log.forEach(function (entry) {
      var turn = s.turns[entry.i];
      var opt = turn.options[entry.picked] || {};
      thread.appendChild(el("div", { class: "rp-line is-npc is-past" }, [
        el("p", { class: "rp-say", lang: "en", text: turn.npc }),
        el("p", { class: "rp-ko", text: turn.npcKo })
      ]));
      thread.appendChild(el("div", { class: "rp-line is-me" + (entry.ok ? " is-ok" : " is-bad") }, [
        el("p", { class: "rp-say", lang: "en", text: opt.text || "" }),
        !entry.ok && entry.fix ? el("p", { class: "rp-fix-line", text: "→ " + entry.fix }) : null
      ]));
      if (entry.echo && entry.echoSay) {
        thread.appendChild(el("div", { class: "rp-line is-coach", id: "rpEcho" + entry.i }, [
          el("span", { class: "rp-who", text: "🧑‍🏫 메아리 코칭" }),
          el("p", { class: "rp-say rp-echo-say", lang: "en", text: entry.echoSay }),
          el("p", { class: "rp-ko", text: entry.ok ? "그대로 칭찬하고 다음 대사로 이어 갔어요." : "내 표현을 자연스럽게 되받아치고 다음 대사로 이어 갔어요 · 복습에 담았어요" }),
          el("button", { class: "rp-play", type: "button", on: { click: function () { playText(entry.echoSay, rpLocale(s), 0.86); } } },
            [icon("speaker", "btn-ico"), "다시 듣기"])
        ]));
      }
    });

    if (!run.done) {
      var turn = s.turns[run.turn];
      thread.appendChild(el("div", { class: "rp-line is-npc" }, [
        el("span", { class: "rp-who", text: "🧑 원어민" }),
        el("p", { class: "rp-say", lang: "en", text: turn.npc }),
        el("p", { class: "rp-ko", text: turn.npcKo }),
        el("button", { class: "rp-play", type: "button", "aria-label": "원어민 대사 듣기",
          on: { click: function () { playText(turn.npc, rpLocale(s), 0.92); } } }, [icon("speaker", "btn-ico"), "듣기"])
      ]));
      thread.appendChild(el("p", { class: "rp-prompt", text: "내 차례 — 어떻게 말할까요?" }));
      if (!run.locked) thread.appendChild(rpHintArea(turn));
      var opts = el("div", { class: "rp-options" });
      var natIdx = RP().naturalIndex(turn);
      turn.options.forEach(function (o, i) {
        var cls = "rp-option";
        if (run.locked) {
          if (i === natIdx) cls += " is-correct";
          else if (i === run.picked) cls += " is-wrong";
        } else if (i === run.picked) cls += " is-picked";
        opts.appendChild(el("button", { class: cls, type: "button", dataset: { choice: i },
          on: { click: function () { rpPick(i); } } }, [
          el("span", { class: "rp-option-key", text: String(i + 1) }),
          el("span", { class: "rp-option-text", lang: "en", text: o.text }),
          el("span", { class: "rp-option-ko", text: o.ko })
        ]));
      });
      thread.appendChild(opts);
      if (run.locked) thread.appendChild(rpFeedback(s, run.turn));
    } else {
      thread.appendChild(rpReportCard(s, run));
    }
    wrap.appendChild(thread);
    return wrap;
  }

  /* ---------- 앱 퀴즈 오답 → 복습 ---------- */
  function sipAskOf(q) {
    if (q.type === "listen") return "소리를 듣고 뜻을 고르세요";
    if (q.type === "meaning") return "이 문장의 뜻은 무엇일까요?";
    if (q.type === "read") return "이 문장은 어떻게 읽을까요?";
    if (q.type === "blank") return "빈칸에 들어갈 말을 고르세요";
    return "이 뜻에 맞는 문장을 고르세요";
  }
  function sipFromQuestion(q) {
    var correct = BK().correctText(q);
    var choices = [];
    if (q.options && q.options.length >= 2) {
      choices = q.options.map(function (o) { return o.text; });
    } else {
      var others = allSentences(q.lang || L()).map(function (s) { return s.text; })
        .filter(function (t) { return t !== q.text; });
      choices = C.shuffle(others).slice(0, 3);
      choices.push(q.text);
      choices = C.shuffle(choices);
    }
    var prompt = q.text || "";
    var sub = "";
    if (q.type === "listen") prompt = "🔊 소리를 듣고 뜻을 고르세요";
    else if (q.type === "pick" || q.type === "order") prompt = q.ko;
    else if (q.type === "blank") {
      var joiner = (D.courses[q.lang] && D.courses[q.lang].space) ? " " : "";
      prompt = (q.parts || []).map(function (p) { return p.blank ? "______" : p.t; }).join(joiner);
      sub = q.ko || "";
    }
    return {
      id: "quiz-" + q.key, lang: q.lang, source: "quiz", kind: q.type,
      ask: sipAskOf(q), prompt: prompt, sub: sub, answer: correct, choices: choices,
      reading: q.read || "", note: q.tip || "", speak: q.speak || "", unitNo: q.unitNo || 0
    };
  }
  function noteSipQuestion(q) {
    var item = sipFromQuestion(q);
    if (!item.choices || item.choices.length < 2) return;
    var hasAnswer = item.choices.some(function (c) { return String(c) === String(item.answer); });
    if (!hasAnswer) return;
    S.sip.add(item);
  }

  /* ============================================================
   * 1일 1아웃풋 — 생각 꺼내기 · 이중 영작 · 1분 스피치/영어 일기 (v18)
   * ============================================================ */

  function OUT() { return global.KING_OUTPUT; }

  function isOutputView() {
    var v = String(UI.view || "");
    return v.indexOf("output") === 0 || v === "grammar" || v === "grammarItem";
  }

  function isTutorView() {
    var v = String(UI.view || "");
    return v === "tutor" || v === "tutorTalk";
  }

  function openOutput(topicId) {
    Speech.stop();
    VoiceRec.stop();
    OutRec.stop();
    stopReader();
    stopRecognize();
    var O = OUT();
    UI.output.topicId = topicId || (O.byId(UI.output.topicId) ? UI.output.topicId : O.topicForDate().id);
    UI.output.step = "think";
    UI.view = "outputTopic";
    render();
  }

  function openOutputHome() {
    Speech.stop();
    OutRec.stop();
    UI.view = "output";
    render();
  }

  /* 1분 스피치 녹음 — 길이를 고를 수 있는 간단한 MediaRecorder 껍데기 */
  var OutRec = (function () {
    var rec = null;
    var stream = null;
    var chunks = [];
    var url = null;
    var tick = null;
    var stopAt = null;

    function supported() {
      return !!(global.navigator && global.navigator.mediaDevices &&
        typeof global.navigator.mediaDevices.getUserMedia === "function" &&
        typeof global.MediaRecorder !== "undefined");
    }

    function cleanup() {
      if (stream) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* noop */ }
      }
      stream = null;
      rec = null;
      if (tick && typeof clearInterval === "function") { clearInterval(tick); }
      tick = null;
      if (stopAt && typeof clearTimeout === "function") { clearTimeout(stopAt); }
      stopAt = null;
    }

    function stop() {
      if (rec && rec.state !== "inactive") {
        try { rec.stop(); return; } catch (e) { cleanup(); }
      }
      cleanup();
    }

    function start(sec, onTick, onState) {
      if (!supported()) { onState({ status: "unsupported" }); return false; }
      if (rec) stop();
      var limit = Math.max(1, Math.min(180, Math.round(Number(sec) || 30)));
      try {
        global.navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
          stream = s;
          chunks = [];
          try {
            rec = new global.MediaRecorder(s);
          } catch (e) {
            cleanup();
            onState({ status: "unsupported" });
            return;
          }
          rec.ondataavailable = function (ev) {
            if (ev && ev.data && ev.data.size) chunks.push(ev.data);
          };
          rec.onstop = function () {
            var made = null;
            try {
              if (chunks.length && global.Blob && global.URL) {
                made = global.URL.createObjectURL(new global.Blob(chunks, { type: chunks[0].type || "audio/webm" }));
              }
            } catch (e) { made = null; }
            if (url && url !== made && global.URL && global.URL.revokeObjectURL) {
              try { global.URL.revokeObjectURL(url); } catch (e) { /* noop */ }
            }
            url = made;
            cleanup();
            onState({ status: made ? "ready" : "unsupported", url: made, seconds: limit });
          };
          rec.start();
          var started = Date.now();
          if (typeof setInterval === "function") {
            tick = setInterval(function () {
              onTick(Math.min(limit, Math.round((Date.now() - started) / 1000)));
            }, 250);
          }
          if (typeof setTimeout === "function") {
            stopAt = setTimeout(function () { stop(); }, limit * 1000 + 120);
          }
          onState({ status: "recording" });
        }).catch(function (err) {
          cleanup();
          onState({ status: "denied", code: (err && err.name) ? String(err.name) : "" });
        });
        return true;
      } catch (e) {
        cleanup();
        onState({ status: "unsupported" });
        return false;
      }
    }

    function play() {
      if (!url) return false;
      try {
        var a = new global.Audio(url);
        a.play();
        return true;
      } catch (e) { return false; }
    }

    function reset() {
      stop();
      url = null;
    }

    return { supported: supported, start: start, stop: stop, play: play, reset: reset, url: function () { return url; } };
  })();

  function outFmt(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m > 0 ? m + ":" + (r < 10 ? "0" + r : r) : r + "초";
  }

  function outFeedbackNode(res, p) {
    var box = el("div", { class: "out-fb is-" + res.tone });
    box.appendChild(el("div", { class: "out-fb-top" }, [
      el("span", { class: "out-fb-score", text: res.score + "점" }),
      el("b", { class: "out-fb-head", text: res.headline })
    ]));
    var list = el("ul", { class: "out-notes" });
    (res.notes || []).forEach(function (n) {
      list.appendChild(el("li", { class: "out-note-row is-" + n.kind }, [
        el("span", { class: "out-note-mark", text: n.kind === "good" ? "✓" : n.kind === "fix" ? "!" : "💡" }),
        el("span", { text: n.text })
      ]));
    });
    if (list.children.length) box.appendChild(list);
    if (res.fixed && res.fixed !== String(p && p.exampleEn)) {
      box.appendChild(el("p", { class: "out-fb-fixed" }, [
        el("span", { text: "고쳐 쓴 문장: " }),
        el("b", { lang: "en", text: res.fixed })
      ]));
    }
    return box;
  }

  function outAnswerKey(topicId) { return "answers:" + topicId; }

  /* 화면을 다시 그려도 이어 쓸 수 있도록 지금 그린 입력칸을 기억해 둡니다. */
  var outNodes = {};

  function outNode(key) {
    return outNodes[key] || null;
  }

  function outSaveAnswer(topic, index, value) {
    var rec = S.output.topic(topic.id);
    var answers = (rec.answers || []).slice();
    while (answers.length < topic.questions.length) answers.push("");
    answers[index] = value;
    S.output.saveAnswers(topic.id, answers);
  }

  function outInputHandler(topic, p, kind, node) {
    var value = node.value;
    if (kind === "mine") {
      var apply = function () {
        var res = OUT().check(value, p);
        var host = outNode("fb:" + p.id);
        if (host) {
          clear(host);
          if (res.ok) host.appendChild(outFeedbackNode(res, p));
        }
        S.output.savePattern(topic.id, p.id, { mine: value, checked: !!res.ok });
      };
      if (typeof setTimeout === "function") {
        if (UI.output.timers[p.id]) { try { clearTimeout(UI.output.timers[p.id]); } catch (e) { /* noop */ } }
        UI.output.timers[p.id] = setTimeout(apply, 500);
      } else {
        apply();
      }
    } else {
      S.output.savePattern(topic.id, p.id, { final: value });
    }
  }

  function outCheckPattern(topic, p) {
    var entry = outNode("mine:" + p.id);
    var text = entry ? entry.value : "";
    var res = OUT().check(text, p);
    S.output.savePattern(topic.id, p.id, { mine: text, checked: !!res.ok });
    if (!String(text || "").trim()) { toast("먼저 영어로 한 문장 써 볼까요?"); return; }
    render();
    var card = outNode("card:" + p.id);
    if (card && card.scrollIntoView) { try { card.scrollIntoView({ block: "start" }); } catch (e) { /* noop */ } }
  }

  function outSaveFinal(topic, p) {
    var entry = outNode("final:" + p.id);
    var text = entry ? String(entry.value || "").trim() : "";
    if (!text) { toast("고쳐 쓴 문장을 먼저 적어 주세요."); return; }
    S.output.savePattern(topic.id, p.id, { final: text });
    S.addXp(4);
    beep("correct");
    toast("내 문장으로 저장했어요. 1분 스피치에서 들어 볼 수 있어요.");
    render();
  }

  function outPlayAll(list, rate) {
    if (!list.length) { toast("먼저 문장을 완성해 주세요."); return; }
    var i = 0;
    function next() {
      if (i >= list.length) return;
      var s = list[i++];
      Speech.speakCue(s.text, "en-US", rate || 0.95, function (ok) {
        if (ok) next();
      });
    }
    next();
    toast("내 문장 " + list.length + "개를 이어서 들려 드려요.");
  }

  /* ---------- 아웃풋 홈 ---------- */
  function viewOutput() {
    var O = OUT();
    var today = O.topicForDate();
    var rec = S.output.topic(today.id);
    var stats = S.output.stats();
    var started = Object.keys(rec.patterns || {}).length > 0;
    var wrap = el("div", { class: "view view-output" });

    wrap.appendChild(viewHead("✍️ 1일 1아웃풋", "생각 꺼내기 → 이중 영작 → 1분 스피치·영어 일기. 하루 한 주제로 내 문장을 만듭니다."));

    var hero = el("section", { class: "out-hero", id: "outToday" });
    hero.appendChild(el("div", { class: "out-hero-top" }, [
      el("span", { class: "out-hero-emoji", text: today.emoji }),
      el("div", { class: "out-hero-copy" }, [
        el("p", { class: "out-hero-label", text: C.fmtDateKo(C.dateKey()) + " · 오늘의 주제 " + today.no + " / " + O.topics.length }),
        el("h2", { class: "out-hero-title", text: today.title }),
        el("p", { class: "out-hero-sub", text: rec.done ? "오늘 아웃풋을 마쳤어요. 다시 열어 고쳐 쓸 수 있어요." : started ? "쓰던 문장이 있어요. 이어서 해 볼까요?" : "한국어 질문 3개로 생각을 꺼낸 뒤 영어로 써요." })
      ])
    ]));
    var qs = el("ul", { class: "out-hero-qs" });
    today.questions.forEach(function (q) { qs.appendChild(el("li", { text: q })); });
    hero.appendChild(qs);
    hero.appendChild(el("button", {
      class: "btn btn-primary btn-wide", type: "button", id: "outStart",
      on: { click: function () { openOutput(today.id); } }
    }, [rec.done ? "오늘 아웃풋 다시 보기" : started ? "이어서 하기" : "오늘의 아웃풋 시작"]));
    wrap.appendChild(hero);

    var steps = el("div", { class: "out-steps" });
    O.steps.forEach(function (st) {
      steps.appendChild(el("div", { class: "out-step" }, [
        el("span", { class: "out-step-emoji", text: st.emoji }),
        el("div", {}, [
          el("b", { class: "out-step-title", text: st.no + ". " + st.title }),
          el("span", { class: "out-step-desc", text: st.desc })
        ])
      ]));
    });
    wrap.appendChild(steps);

    wrap.appendChild(el("section", { class: "card out-stats", id: "outStats" }, [
      el("div", { class: "section-head section-head-tight" }, [
        el("h2", { text: "내 아웃풋 기록" }),
        el("span", { class: "section-right", text: "완료 주제 " + stats.topicsDone + " / " + O.topics.length })
      ]),
      bar(C.percent(stats.topicsDone, O.topics.length), "green"),
      el("div", { class: "out-stat-row" }, [
        el("div", { class: "out-stat" }, [el("b", { text: String(stats.sentences) }), el("span", { text: "내가 쓴 문장" })]),
        el("div", { class: "out-stat" }, [el("b", { text: String(stats.diary) }), el("span", { text: "영어 일기" })]),
        el("div", { class: "out-stat" }, [el("b", { text: outFmt(stats.speech) }), el("span", { text: "말한 시간" })])
      ])
    ]));

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "주제 14개" }),
      el("span", { class: "section-right", text: "하루에 하나씩" })
    ]));
    var grid = el("div", { class: "out-topics" });
    O.topics.forEach(function (t) {
      var r = S.output.topic(t.id);
      var on = today.id === t.id;
      grid.appendChild(el("button", {
        class: "out-topic" + (r.done ? " is-done" : "") + (on ? " is-today" : ""),
        type: "button",
        id: "outTopic-" + t.id,
        "aria-label": "주제 " + t.no + " " + t.title + (r.done ? " 완료" : ""),
        on: { click: function () { openOutput(t.id); } }
      }, [
        el("span", { class: "out-topic-emoji", text: t.emoji }),
        el("span", { class: "out-topic-no", text: r.done ? "✓" : String(t.no) }),
        el("span", { class: "out-topic-title", text: t.title })
      ]));
    });
    wrap.appendChild(grid);

    wrap.appendChild(el("div", { class: "quick-row quick-row-out" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outKessamBtn", on: { click: openKessam } }, ["🧱 케쌤 5형식 영작"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outGrammarBtn", on: { click: openGrammar } }, ["✍️ 서술형 문법"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outDiaryBtn", on: { click: function () { Speech.stop(); OutRec.stop(); UI.view = "outputDiary"; render(); } } }, ["📔 내 영어 일기장"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outPrintBtn", on: { click: function () { Speech.stop(); OutRec.stop(); UI.view = "outputPrint"; render(); } } }, ["🖨️ A4 학습지 · 일기"])
    ]));

    return wrap;
  }

  /* ---------- 주제 화면 (3단계) ---------- */
  function viewOutputTopic() {
    var O = OUT();
    var topic = O.byId(UI.output.topicId) || O.topicForDate();
    UI.output.topicId = topic.id;
    var rec = S.output.topic(topic.id);
    var wrap = el("div", { class: "view view-output-topic" });

    wrap.appendChild(el("div", { class: "out-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outBack", on: { click: openOutputHome } }, ["← 아웃풋"]),
      el("span", { class: "out-nav-topic", text: topic.emoji + " " + topic.title })
    ]));

    var tabs = el("div", { class: "out-step-tabs", role: "tablist", "aria-label": "아웃풋 단계" });
    O.steps.forEach(function (st) {
      var on = UI.output.step === st.id;
      tabs.appendChild(el("button", {
        class: "out-step-tab" + (on ? " is-active" : ""),
        type: "button", role: "tab", id: "outStep-" + st.id,
        "aria-selected": on ? "true" : "false",
        on: {
          click: function () {
            Speech.stop();
            OutRec.stop();
            UI.output.step = st.id;
            render();
          }
        }
      }, [
        el("span", { class: "out-step-tab-emoji", text: st.emoji }),
        el("span", { class: "out-step-tab-label", text: st.title })
      ]));
    });
    wrap.appendChild(tabs);

    if (UI.output.step === "write") wrap.appendChild(outWriteStep(topic, rec));
    else if (UI.output.step === "speak") wrap.appendChild(outSpeakStep(topic, rec));
    else wrap.appendChild(outThinkStep(topic, rec));

    return wrap;
  }

  function outThinkStep(topic, rec) {
    var box = el("div", { class: "out-panel" });
    outNodes = {};
    box.appendChild(el("p", { class: "out-lead", text: "① 생각 꺼내기 — 한국어로 먼저 답해 두면 영작할 때 훨씬 쉬워요." }));
    var answers = rec.answers || [];
    topic.questions.forEach(function (q, i) {
      var ta = el("textarea", {
        class: "out-textarea", rows: "3", id: "outAnswer" + i,
        placeholder: "떠오르는 대로 적어 보세요",
        on: { input: function (ev) { outSaveAnswer(topic, i, ev.target.value); } }
      });
      ta.value = answers[i] || "";
      outNodes["answer:" + i] = ta;
      box.appendChild(el("div", { class: "out-q" }, [
        el("p", { class: "out-q-text", text: "Q" + (i + 1) + ". " + q }),
        ta
      ]));
    });

    var chipBox = el("div", { class: "out-words" });
    chipBox.appendChild(el("p", { class: "out-words-label", text: "이런 단어로 말할 수 있어요 (영작 단계에서 눌러 넣기)" }));
    var words = el("div", { class: "out-words-list" });
    topic.patterns.forEach(function (p) {
      p.words.forEach(function (w) {
        words.appendChild(el("span", { class: "out-word", lang: "en", text: w }));
      });
    });
    chipBox.appendChild(words);
    box.appendChild(chipBox);

    box.appendChild(el("div", { class: "out-panel-actions" }, [
      el("button", { class: "btn btn-primary btn-wide", type: "button", id: "outToWrite", on: { click: function () { UI.output.step = "write"; render(); } } }, ["② 이중 영작으로"])
    ]));
    return box;
  }

  function outWriteStep(topic, rec) {
    var O = OUT();
    var box = el("div", { class: "out-panel" });
    outNodes = {};
    box.appendChild(el("p", { class: "out-lead", text: "② 이중 영작 — 내 문장을 쓰고, 피드백을 본 뒤, 모범 예문과 비교해 한 번 더 씁니다." }));

    topic.patterns.forEach(function (p, i) {
      var r = (rec.patterns && rec.patterns[p.id]) || {};
      var showHint = !!UI.output.show.hint[p.id];
      var showModel = !!UI.output.show.model[p.id];
      var card = el("section", { class: "out-wcard", id: "outCard-" + p.id, dataset: { pattern: p.id } });
      outNodes["card:" + p.id] = card;

      card.appendChild(el("div", { class: "out-wcard-head" }, [
        el("span", { class: "out-wcard-no", text: "P" + (i + 1) }),
        el("div", { class: "out-wcard-copy" }, [
          el("p", { class: "out-wcard-kr", text: p.kr }),
          el("p", { class: "out-wcard-frame", lang: "en", text: p.frame })
        ])
      ]));

      card.appendChild(el("div", { class: "out-wcard-tools" }, [
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "outHint-" + p.id,
          on: { click: function () { UI.output.show.hint[p.id] = !showHint; render(); } }
        }, [showHint ? "💡 힌트 닫기" : "💡 힌트 보기"]),
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "outModel-" + p.id,
          on: { click: function () { UI.output.show.model[p.id] = !showModel; render(); } }
        }, [showModel ? "📖 모범 닫기" : "📖 모범 예문"]),
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "outHear-" + p.id,
          on: { click: function () { playText(p.exampleEn, "en-US", 0.95); } }
        }, ["🔊 모범 듣기"])
      ]));

      if (showHint) {
        card.appendChild(el("div", { class: "out-hint", id: "outHintBox-" + p.id }, [
          el("p", { class: "out-hint-line", text: p.hint }),
          el("p", { class: "out-hint-tip", text: "💡 " + p.tip })
        ]));
      }

      var mineWrap = el("div", { class: "out-field" });
      mineWrap.appendChild(el("label", { class: "out-field-label", for: "outMine-" + p.id, text: "내 첫 문장" }));
      var mine = el("textarea", {
        class: "out-textarea is-en", rows: "2", lang: "en", id: "outMine-" + p.id,
        placeholder: "Write your sentence in English",
        on: { input: function (ev) { outInputHandler(topic, p, "mine", ev.target); }, blur: function (ev) { S.output.savePattern(topic.id, p.id, { mine: ev.target.value }); } }
      });
      mine.value = r.mine || "";
      outNodes["mine:" + p.id] = mine;
      mineWrap.appendChild(mine);
      mineWrap.appendChild(el("div", { class: "out-actions" }, [
        el("button", { class: "btn btn-blue btn-small", type: "button", id: "outCheckBtn-" + p.id, on: { click: function () { outCheckPattern(topic, p); } } }, ["⚡ 피드백 받기"]),
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "outMineHear-" + p.id,
          on: { click: function () { var n = outNode("mine:" + p.id); playText(n && n.value ? n.value : p.exampleEn, "en-US", 0.95); } }
        }, ["🔊 내 문장 듣기"])
      ]));
      card.appendChild(mineWrap);

      var fb = el("div", { class: "out-fb-host", id: "outFb-" + p.id });
      outNodes["fb:" + p.id] = fb;
      if (r.mine) fb.appendChild(outFeedbackNode(O.check(r.mine, p), p));
      card.appendChild(fb);

      if (showModel) {
        card.appendChild(el("div", { class: "out-model", id: "outModelBox-" + p.id }, [
          el("p", { class: "out-model-label", text: "모범 예문" }),
          el("p", { class: "out-model-en", lang: "en", text: p.exampleEn }),
          el("p", { class: "out-model-ko", text: p.exampleKo })
        ]));
      }

      if (r.checked) {
        var finWrap = el("div", { class: "out-field out-field-final" });
        finWrap.appendChild(el("label", { class: "out-field-label", for: "outFinal-" + p.id, text: "② 고쳐 쓰기 (이중 영작)" }));
        var fin = el("textarea", {
          class: "out-textarea is-en", rows: "2", lang: "en", id: "outFinal-" + p.id,
          placeholder: "Look at the model and write it again",
          on: { input: function (ev) { outInputHandler(topic, p, "final", ev.target); } }
        });
        fin.value = r.final || "";
        outNodes["final:" + p.id] = fin;
        finWrap.appendChild(fin);
        finWrap.appendChild(el("div", { class: "out-actions" }, [
          el("button", { class: "btn btn-primary btn-small", type: "button", id: "outSaveBtn-" + p.id, on: { click: function () { outSaveFinal(topic, p); } } }, [r.final ? "✓ 저장됨 · 다시 저장" : "이 문장으로 저장"]),
          r.final ? el("button", {
            class: "btn btn-ghost btn-small", type: "button", id: "outFinalHear-" + p.id,
            on: { click: function () { playText(r.final, "en-US", 0.95); } }
          }, ["🔊 듣기"]) : null
        ]));
        card.appendChild(finWrap);
      }

      box.appendChild(card);
    });

    var done = topic.patterns.filter(function (p) { return (rec.patterns && rec.patterns[p.id] && rec.patterns[p.id].final); }).length;
    box.appendChild(el("p", { class: "out-progress-note", id: "outWriteCount", text: "완성한 문장 " + done + " / " + topic.patterns.length }));
    box.appendChild(el("div", { class: "out-panel-actions" }, [
      el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "outToSpeak",
        on: { click: function () { UI.output.step = "speak"; render(); } }
      }, ["③ 1분 스피치 & 영어 일기로"])
    ]));
    return box;
  }

  function outSpeechState() {
    var st = UI.output.speech;
    var panel = el("section", { class: "card out-speech", id: "outSpeech" });
    panel.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "🗣 1분 스피치" }),
      el("span", { class: "section-right", text: st.sec + " / " + st.len + "초" })
    ]));
    var lens = el("div", { class: "out-lens", role: "group", "aria-label": "말하기 길이" });
    [5, 15, 30, 60].forEach(function (n) {
      var on = st.len === n;
      lens.appendChild(el("button", {
        class: "out-len" + (on ? " is-active" : ""), type: "button", id: "outLen" + n,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { OutRec.stop(); outSpeechReset(n); render(); } }
      }, [n + "초"]));
    });
    panel.appendChild(lens);
    var timer = el("p", { class: "out-timer", id: "outTimer", text: outFmt(st.sec) });
    outNodes.timer = timer;
    panel.appendChild(timer);
    var barHost = el("div", { id: "outTimerBar" }, [bar(C.percent(st.sec, st.len), "green")]);
    outNodes.timerBar = barHost;
    panel.appendChild(barHost);
    panel.appendChild(el("div", { class: "out-actions out-actions-3" }, [
      el("button", {
        class: "btn btn-primary btn-small", type: "button", id: "outRecBtn",
        on: {
          click: function () {
            if (UI.output.speech.status === "recording") { OutRec.stop(); return; }
            outStartSpeech();
          }
        }
      }, [st.status === "recording" ? "■ 그만 말하기" : "🎤 말하기 시작"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outRecPlay", on: { click: function () { if (!OutRec.play()) toast("녹음이 없어요. 마이크로 말해 보세요."); } } }, ["▶ 내 목소리"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outRecDone", on: { click: function () { outFinishSpeech(); } } }, ["직접 말해봤어요 ✓"])
    ]));
    var note = el("p", { class: "out-note", id: "outRecNote", text: outSpeechNote(st.status) });
    outNodes.recNote = note;
    panel.appendChild(note);
    return panel;
  }

  function outSpeechNote(status) {
    if (status === "recording") return "듣고 있어요. 내 문장을 천천히 말해 보세요.";
    if (status === "ready") return "녹음했어요. '내 목소리'로 들어 보고 일기장에 저장해 보세요.";
    if (status === "denied") return "마이크 권한이 없어요. 타이머로 연습하고 '직접 말해봤어요 ✓'를 눌러 기록해도 돼요.";
    if (status === "unsupported") return "이 브라우저에서는 녹음이 안 돼요. 타이머로 말한 뒤 '직접 말해봤어요 ✓'를 눌러 주세요.";
    return "아이폰 홈 화면 앱에서는 마이크가 막힐 수 있어요. 그때는 타이머로 말해 보세요.";
  }

  function outSpeechReset(len) {
    UI.output.speech.len = len || UI.output.speech.len;
    UI.output.speech.sec = 0;
    UI.output.speech.status = "idle";
    OutRec.reset();
  }

  function outStartSpeech() {
    var st = UI.output.speech;
    st.sec = 0;
    st.status = "recording";
    var started = Date.now();
    var ok = OutRec.start(st.len, function (sec) {
      st.sec = sec;
      var t = outNode("timer");
      if (t) t.textContent = outFmt(sec);
      var barHost = outNode("timerBar");
      if (barHost) { clear(barHost); barHost.appendChild(bar(C.percent(sec, st.len), "green")); }
    }, function (state) {
      if (state.status === "recording") {
        st.status = "recording";
        render();
        return;
      }
      if (state.status === "ready") {
        st.status = "ready";
        st.sec = Math.max(st.sec, Math.round((Date.now() - started) / 1000));
        S.output.addSpeech(st.sec);
        st.sec = Math.min(st.len, st.sec);
        toast("녹음 완료! '내 목소리'로 들어 보세요.");
      } else if (state.status === "denied") {
        st.status = "denied";
      } else {
        st.status = "unsupported";
      }
      render();
      var note = outNode("recNote");
      if (note) note.textContent = outSpeechNote(st.status);
    });
    if (!ok) { st.status = "unsupported"; render(); }
  }

  function outFinishSpeech() {
    var st = UI.output.speech;
    OutRec.stop();
    if (st.status === "recording") {
      st.sec = Math.max(st.sec, 5);
    }
    if (!st.sec) st.sec = 5;
    S.output.addSpeech(st.sec);
    st.status = st.status === "recording" ? "ready" : st.status;
    beep("correct");
    toast("말하기 " + outFmt(st.sec) + " 기록했어요.");
    render();
  }

  function outSaveDiary(topic, list) {
    var O = OUT();
    var mine = list.filter(function (s) { return s.mine; }).map(function (s) { return s.text; });
    var sentences = mine.length ? mine : list.map(function (s) { return s.text; });
    var noteNode = outNode("diaryNote");
    var note = noteNode ? noteNode.value : (UI.output.diaryNote || "");
    UI.output.diaryNote = "";
    S.output.addDiary({
      date: C.dateKey(),
      topicId: topic.id,
      title: topic.emoji + " " + topic.title,
      sentences: sentences,
      note: note,
      seconds: UI.output.speech.sec
    });
    O.sipItems(topic).forEach(function (item) { S.sip.add(item); });
    var first = S.output.finish(topic.id);
    if (first) S.addXp(12);
    beep("win");
    confetti();
    toast(mine.length ? "영어 일기장에 저장했어요. 모범 예문도 복습에 담았어요." : "모범 예문으로 일기를 저장했어요. 다음엔 내 문장으로 써 봐요.");
    UI.view = "outputDiary";
    render();
  }

  function outSpeakStep(topic, rec) {
    var O = OUT();
    var list = O.sentencesOf(topic, rec.patterns);
    var box = el("div", { class: "out-panel" });
    outNodes = {};
    box.appendChild(el("p", { class: "out-lead", text: "③ 내 문장을 듣고, 5초~1분 말해 본 뒤 오늘의 영어 일기로 저장해요." }));

    var sList = el("div", { class: "out-sentences", id: "outSentences" });
    list.forEach(function (s, i) {
      sList.appendChild(el("div", { class: "out-sentence" }, [
        el("div", { class: "out-sentence-copy" }, [
          el("span", { class: "out-sentence-no", text: String(i + 1) }),
          el("div", {}, [
            el("p", { class: "out-sentence-en", lang: "en", text: s.text }),
            el("p", { class: "out-sentence-ko", text: s.kr }),
            s.mine ? el("span", { class: "out-sentence-tag", text: "내 문장" }) : el("span", { class: "out-sentence-tag is-model", text: "모범 예문" })
          ])
        ]),
        el("button", {
          class: "icon-btn", type: "button", "aria-label": "듣기", id: "outSentenceHear-" + s.id,
          on: { click: function () { playText(s.text, "en-US", 0.95); } }
        }, [icon("speaker")])
      ]));
    });
    box.appendChild(sList);
    box.appendChild(el("div", { class: "out-actions" }, [
      el("button", { class: "btn btn-blue btn-small", type: "button", id: "outListenAll", on: { click: function () { outPlayAll(list, 0.95); } } }, ["🎧 내 문장 이어 듣기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outListenSlow", on: { click: function () { outPlayAll(list, 0.7); } } }, ["🐢 천천히 듣기"])
    ]));

    box.appendChild(outSpeechState());

    var mineCount = list.filter(function (s) { return s.mine; }).length;
    var form = el("section", { class: "card out-diary-form", id: "outDiaryForm" });
    form.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "📔 오늘의 영어 일기" }),
      el("span", { class: "section-right", text: C.fmtShortKo(C.dateKey()) })
    ]));
    form.appendChild(el("p", { class: "out-note", text: mineCount ? "내가 완성한 문장 " + mineCount + "개가 일기에 들어가요." : "아직 완성한 문장이 없어 모범 예문으로 일기를 만듭니다." }));
    var noteArea = el("textarea", {
      class: "out-textarea", rows: "3", id: "outDiaryNote",
      placeholder: "오늘 배운 점, 말하면서 어려웠던 점을 적어 두세요",
      on: { input: function (ev) { UI.output.diaryNote = ev.target.value; } }
    });
    noteArea.value = UI.output.diaryNote || "";
    outNodes.diaryNote = noteArea;
    form.appendChild(noteArea);
    form.appendChild(el("div", { class: "out-actions" }, [
      el("button", { class: "btn btn-primary btn-wide", type: "button", id: "outSaveDiary", on: { click: function () { outSaveDiary(topic, list); } } }, ["일기장에 저장 · 복습에 담기"])
    ]));
    form.appendChild(el("button", {
      class: "btn btn-ghost btn-small", type: "button", id: "outPrintToday",
      on: { click: function () { OutRec.stop(); Speech.stop(); UI.output.printTopic = topic.id; UI.view = "outputPrint"; render(); } }
    }, ["🖨️ 오늘 학습지 A4로 뽑기"]));
    box.appendChild(form);
    return box;
  }

  /* ---------- 영어 일기장 ---------- */
  function viewOutputDiary() {
    var entries = S.output.diary();
    var wrap = el("div", { class: "view view-output-diary" });
    wrap.appendChild(el("div", { class: "out-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outBack", on: { click: openOutputHome } }, ["← 아웃풋"]),
      el("span", { class: "out-nav-topic", text: "📔 영어 일기장" })
    ]));
    wrap.appendChild(viewHead("내 영어 일기장", entries.length + "편 · 날짜별로 내 문장과 말한 시간을 모아 둡니다"));

    if (!entries.length) {
      wrap.appendChild(el("section", { class: "card out-empty" }, [
        el("p", { class: "out-empty-emoji", text: "📔" }),
        el("p", { class: "out-empty-text", text: "아직 일기가 없어요. 오늘의 주제로 영작하고 1분 스피치를 하면 여기에 쌓입니다." }),
        el("button", { class: "btn btn-primary btn-small", type: "button", id: "outEmptyStart", on: { click: function () { openOutput(); } } }, ["오늘의 아웃풋 시작"])
      ]));
      return wrap;
    }

    entries.forEach(function (e) {
      var card = el("section", { class: "card out-diary", id: "diary-" + e.id });
      card.appendChild(el("div", { class: "out-diary-head" }, [
        el("div", {}, [
          el("p", { class: "out-diary-date", text: C.fmtDateKo(e.date) }),
          el("b", { class: "out-diary-title", text: e.title || "영어 일기" })
        ]),
        el("span", { class: "out-diary-sec", text: e.seconds ? outFmt(e.seconds) + " 말함" : "말하기 전" })
      ]));
      var ul = el("ul", { class: "out-diary-sentences" });
      (e.sentences || []).forEach(function (s) {
        ul.appendChild(el("li", { lang: "en", text: s }));
      });
      card.appendChild(ul);
      if (e.note) card.appendChild(el("p", { class: "out-diary-note", text: e.note }));
      card.appendChild(el("div", { class: "out-actions" }, [
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "diaryHear-" + e.id, on: { click: function () { outPlayAll((e.sentences || []).map(function (s) { return { text: s }; }), 0.95); } } }, ["🎧 듣기"]),
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "diaryPrint-" + e.id,
          on: { click: function () { UI.output.printDiary = e.id; UI.view = "outputPrint"; render(); } }
        }, ["🖨️ 인쇄"]),
        el("button", {
          class: "btn btn-danger-ghost btn-small", type: "button", id: "diaryDel-" + e.id,
          on: {
            click: function () {
              var close = openSheet("이 일기를 지울까요?", [
                el("p", { class: "sheet-lead", text: C.fmtDateKo(e.date) + " · " + (e.title || "영어 일기") + " 를 지웁니다. 되돌릴 수 없어요." }),
                el("div", { class: "sheet-actions" }, [
                  el("button", {
                    class: "btn btn-danger btn-wide", type: "button",
                    on: {
                      click: function () {
                        S.output.removeDiary(e.id);
                        if (close) close();
                        toast("일기를 지웠어요.");
                        render();
                      }
                    }
                  }, ["지우기"]),
                  el("button", { class: "btn btn-ghost", type: "button", on: { click: function () { if (close) close(); } } }, ["닫기"])
                ])
              ]);
            }
          }
        }, ["삭제"])
      ]));
      wrap.appendChild(card);
    });

    wrap.appendChild(el("div", { class: "quick-row quick-row-out" }, [
      el("button", { class: "btn btn-primary btn-small", type: "button", id: "outMore", on: { click: function () { openOutput(); } } }, ["✍️ 새 일기 쓰기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "outPrintAllDiary", on: { click: function () { UI.output.printDiary = "all"; UI.view = "outputPrint"; render(); } } }, ["🖨️ 일기장 A4 인쇄"])
    ]));
    return wrap;
  }

  /* ---------- A4 학습지 · 일기 인쇄 ---------- */
  function outPrintLine(n) {
    var box = el("div", { class: "op-lines" });
    for (var i = 0; i < (n || 2); i++) box.appendChild(el("span", { class: "op-line" }));
    return box;
  }

  function outPrintPaper(title, sub, body) {
    return el("section", { class: "op-paper" }, [
      el("div", { class: "op-head" }, [
        el("span", { class: "op-brand", text: "킹링고 · 1일 1아웃풋" }),
        el("h1", { class: "op-title", text: title }),
        el("p", { class: "op-sub", text: sub }),
        el("div", { class: "op-meta" }, [
          el("span", { text: "이름: " }), el("span", { class: "op-blank" }),
          el("span", { text: " 날짜: " }), el("span", { class: "op-blank" })
        ])
      ]),
      body
    ]);
  }

  function viewOutputPrint() {
    var O = OUT();
    var wrap = el("div", { class: "view view-output-print" });
    var diaryMode = !!UI.output.printDiary;
    var topicId = UI.output.printTopic || (S.output.diary()[0] && S.output.diary()[0].topicId) || O.topicForDate().id;
    var topic = O.byId(topicId) || O.topicForDate();
    var rec = S.output.topic(topic.id);

    wrap.appendChild(el("div", { class: "out-nav no-print" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "outPrintBack",
        on: { click: function () { UI.output.printDiary = null; UI.view = diaryMode ? "outputDiary" : "output"; render(); } }
      }, ["← 아웃풋"]),
      el("button", { class: "btn btn-primary btn-small", type: "button", id: "outDoPrint", on: { click: function () { if (global.print) global.print(); } } }, ["🖨️ 인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(el("p", { class: "out-print-lead no-print", text: "A4로 인쇄하거나 PDF로 저장해 사무실 프린터에서 뽑아 쓰세요." }));

    if (diaryMode) {
      var entries = diaryMode === "all" ? S.output.diary() : S.output.diary().filter(function (e) { return e.id === diaryMode; });
      if (!entries.length) entries = S.output.diary();
      var body = el("div", { class: "op-body" });
      entries.forEach(function (e) {
        body.appendChild(el("div", { class: "op-block" }, [
          el("p", { class: "op-block-title", text: C.fmtDateKo(e.date) + " · " + (e.title || "영어 일기") }),
          (e.sentences || []).map(function (s, i) {
            return el("p", { class: "op-diary-line", lang: "en", text: (i + 1) + ". " + s });
          }),
          el("p", { class: "op-diary-sec", text: "말하기: " + (e.seconds ? outFmt(e.seconds) : "—") + (e.note ? " · 메모: " + e.note : "") })
        ]));
      });
      body.appendChild(el("div", { class: "op-block" }, [
        el("p", { class: "op-block-title", text: "새 일기 쓰기" }),
        el("p", { class: "op-diary-line", text: "오늘의 주제: " + topic.emoji + " " + topic.title }),
        outPrintLine(6)
      ]));
      wrap.appendChild(outPrintPaper("내 영어 일기장", entries.length + "편 · 날짜별 내 문장", body));
      return wrap;
    }

    var sheetBody = el("div", { class: "op-body" });
    sheetBody.appendChild(el("div", { class: "op-block" }, [
      el("p", { class: "op-block-title", text: "① 생각 꺼내기 (한국어로 먼저)" }),
      topic.questions.map(function (q, i) {
        return el("div", { class: "op-q" }, [
          el("p", { class: "op-q-text", text: "Q" + (i + 1) + ". " + q }),
          outPrintLine(2)
        ]);
      })
    ]));
    sheetBody.appendChild(el("div", { class: "op-block" }, [
      el("p", { class: "op-block-title", text: "② 이중 영작 (패턴으로 내 문장 만들기)" }),
      topic.patterns.map(function (p, i) {
        return el("div", { class: "op-q" }, [
          el("p", { class: "op-q-text", text: "P" + (i + 1) + ". " + p.kr }),
          el("p", { class: "op-frame", lang: "en", text: p.frame }),
          outPrintLine(2)
        ]);
      })
    ]));
    wrap.appendChild(outPrintPaper(topic.emoji + " " + topic.title, "1일 1아웃풋 학습지 · 생각 꺼내기 + 이중 영작", sheetBody));

    var keyBody = el("div", { class: "op-body" });
    keyBody.appendChild(el("div", { class: "op-block" }, [
      el("p", { class: "op-block-title", text: "모범 예문 · 표현 팁 (정답지)" }),
      topic.patterns.map(function (p, i) {
        return el("div", { class: "op-q" }, [
          el("p", { class: "op-q-text", text: "P" + (i + 1) + ". " + p.kr }),
          el("p", { class: "op-frame", lang: "en", text: p.exampleEn }),
          el("p", { class: "op-ko", text: p.exampleKo }),
          el("p", { class: "op-tip", text: "TIP " + p.tip })
        ]);
      })
    ]));
    keyBody.appendChild(el("div", { class: "op-block" }, [
      el("p", { class: "op-block-title", text: "내가 쓴 문장 (앱 기록)" }),
      topic.patterns.map(function (p) {
        var r = (rec.patterns && rec.patterns[p.id]) || {};
        return el("p", { class: "op-diary-line", lang: "en", text: "· " + (r.final || r.mine || "—") });
      })
    ]));
    wrap.appendChild(outPrintPaper(topic.emoji + " " + topic.title, "정답·해설 + 내가 쓴 문장", keyBody));
    return wrap;
  }

  /* 오늘 화면의 아웃풋 배너 */
  function outputBanner() {
    var O = OUT();
    var topic = O.topicForDate();
    var rec = S.output.topic(topic.id);
    var stats = S.output.stats();
    var started = Object.keys(rec.patterns || {}).length > 0;
    return el("button", {
      class: "out-banner" + (rec.done ? " is-done" : ""),
      type: "button", id: "outBanner",
      on: { click: function () { openOutput(topic.id); } }
    }, [
      el("span", { class: "out-banner-emoji", text: "✍️" }),
      el("span", { class: "out-banner-copy" }, [
        el("b", { class: "out-banner-title", text: "1일 1아웃풋 · " + topic.emoji + " " + topic.title }),
        el("span", { class: "out-banner-sub", text: rec.done ? "오늘 완성! 일기 " + stats.diary + "편 · 문장 " + stats.sentences + "개" : started ? "쓰던 문장 이어서 하기" : "생각 꺼내기 → 이중 영작 → 1분 스피치" })
      ]),
      icon("chevron", "out-banner-chev")
    ]);
  }

  /* ============================================================
   * v19 — 비즈니스 사슬영어 · 영어성경 암송·쉐도잉
   * ============================================================ */
  function BIZ() { return global.KING_BIZ; }
  function BIB() { return global.KING_BIBLE; }

  /* ---------- 비즈니스 사슬영어 ---------- */
  function openBiz() {
    Speech.stop();
    VoiceRec.stop();
    UI.view = "biz";
    render();
  }

  function bizSpokeCount(t) {
    var rec = S.biz.record(t.id);
    return Math.min(t.stages.length, rec.spoke || 0);
  }

  function viewBiz() {
    var list = BIZ().topics;
    var done = S.biz.doneCount();
    var spoke = 0;
    list.forEach(function (t) { spoke += bizSpokeCount(t); });
    var wrap = el("div", { class: "view view-biz" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("비즈니스 사슬영어", "해외 미팅·협상·메일·회의 문장을 3~4단계로 이어 말해요"));

    wrap.appendChild(el("section", { class: "biz-summary" }, [
      el("div", { class: "biz-summary-main" }, [
        el("span", { class: "biz-summary-num", text: done + " / " + list.length }),
        el("span", { class: "biz-summary-label", text: "완료한 주제" })
      ]),
      el("span", { class: "biz-summary-tag", text: "따라 말하기 " + spoke + "문장" })
    ]));

    var rows = el("div", { class: "biz-list" });
    list.forEach(function (t) {
      var rec = S.biz.record(t.id);
      rows.appendChild(el("button", {
        class: "biz-row" + (rec.done ? " is-done" : ""),
        type: "button", id: "bizTopic-" + t.id,
        on: { click: function () { startBiz(t.id); } }
      }, [
        el("span", { class: "biz-emoji", text: t.emoji }),
        el("span", { class: "biz-copy" }, [
          el("span", { class: "biz-tag", text: t.title + " · " + t.stages.length + "단계" }),
          el("span", { class: "biz-text", lang: "en", text: t.stages[0].text }),
          el("span", { class: "biz-ko", text: t.sub })
        ]),
        el("span", { class: "biz-state", text: rec.done ? "완료 ✓" : (rec.stages ? rec.stages + "/" + t.stages.length : "시작") })
      ]));
    });
    wrap.appendChild(rows);
    wrap.appendChild(el("p", { class: "footnote", text: "단계마다 블록을 순서대로 놓고, 문장을 듣고 따라 말해 보세요. 4단계를 다 붙이면 한 문단으로 이어집니다." + (L() !== "en" ? " 비즈니스 사슬은 영어 문장으로 진행돼요." : "") }));
    return wrap;
  }

  function startBiz(id) {
    var t = BIZ().byId(id);
    if (!t) { openBiz(); return; }
    UI.biz = { id: id, stage: 0, picked: [], solved: false, spoke: {}, done: false };
    UI.view = "bizDrill";
    Speech.stop();
    render();
  }

  function pickBizBlock(bi) {
    var d = UI.biz;
    if (!d || d.solved) return;
    var stage = BIZ().byId(d.id).stages[d.stage];
    d.picked.push(bi);
    if (d.picked.length === stage.blocks.length) {
      var ok = true;
      for (var i = 0; i < d.picked.length; i++) if (d.picked[i] !== i) ok = false;
      if (ok) { d.solved = true; beep("correct"); }
      else { beep("wrong"); toast("순서가 달라요. '하나 지우기'로 다시 놓아 보세요"); }
    }
    render();
  }

  function bizSaveProgress() {
    var d = UI.biz;
    if (!d) return;
    var t = BIZ().byId(d.id);
    var stages = d.stage + (d.solved ? 1 : 0);
    S.biz.recordRun(d.id, stages, Object.keys(d.spoke).length);
    return t;
  }

  function toggleBizSpeak() {
    var d = UI.biz;
    if (!d) return;
    d.spoke[d.stage] = !d.spoke[d.stage];
    bizSaveProgress();
    if (d.spoke[d.stage]) { beep("correct"); toast("따라 말하기 체크! 다음 단계로 가요"); }
    render();
  }

  function nextBizStage() {
    var d = UI.biz;
    var t = BIZ().byId(d.id);
    if (d.stage >= t.stages.length - 1) { finishBiz(); return; }
    d.stage += 1;
    d.picked = [];
    d.solved = false;
    render();
  }

  function finishBiz() {
    var d = UI.biz;
    var t = BIZ().byId(d.id);
    var spoke = Object.keys(d.spoke).length;
    var res = S.biz.recordRun(t.id, t.stages.length, spoke);
    var xp = res.first ? (spoke >= t.stages.length ? 25 : 18) : 5;
    S.addXp(xp);
    if (PL().isWeekday(PL().today())) S.setMission(PL().today(), "chain", true);
    d.done = true;
    d.xp = xp;
    beep("win");
    confetti();
    render();
    toast(res.first ? "비즈니스 사슬 완성! +" + xp + " XP" : "한 번 더 완성했어요 +5 XP");
  }

  function viewBizDrill() {
    var d = UI.biz;
    if (!d) { UI.view = "biz"; return viewBiz(); }
    var t = BIZ().byId(d.id);
    var stage = t.stages[d.stage];
    var wrap = el("div", { class: "view view-biz-drill" });

    wrap.appendChild(el("div", { class: "biz-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "bizQuit",
        on: { click: function () { Speech.stop(); UI.biz = null; UI.view = "biz"; render(); } } }, ["← 그만두기"]),
      el("span", { class: "biz-nav-sum", text: (d.done ? t.stages.length : d.stage + 1) + " / " + t.stages.length + " 단계" })
    ]));

    wrap.appendChild(el("div", { class: "biz-steps" }, t.stages.map(function (s, i) {
      return el("span", { class: "biz-step" + (d.done || i < d.stage ? " is-done" : i === d.stage ? " is-on" : "") },
        [el("b", { text: d.done || i < d.stage ? "✓" : String(i + 1) })]);
    })));

    if (d.done) {
      var doneBox = el("section", { class: "biz-done-card" });
      doneBox.appendChild(el("span", { class: "biz-done-emoji", text: t.emoji }));
      doneBox.appendChild(el("h2", { class: "biz-done-title", text: "비즈니스 사슬 완성!" }));
      doneBox.appendChild(el("p", { class: "biz-done-sub", text: t.title + " · " + Object.keys(d.spoke).length + "/" + t.stages.length + " 문장 따라 말함 · +" + (d.xp || 5) + " XP" }));
      doneBox.appendChild(el("p", { class: "biz-chain-line", lang: "en", text: t.stages[t.stages.length - 1].text }));
      doneBox.appendChild(el("p", { class: "biz-ko", text: t.stages[t.stages.length - 1].ko }));
      doneBox.appendChild(el("div", { class: "biz-actions" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "bizToList",
          on: { click: function () { UI.biz = null; UI.view = "biz"; render(); } } }, ["목록으로"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "bizNextTopic",
          on: { click: function () { startBiz(BIZ().nextId(t.id)); } } }, ["다음 주제"])
      ]));
      wrap.appendChild(doneBox);
      return wrap;
    }

    wrap.appendChild(el("section", { class: "card biz-hint-card" }, [
      el("p", { class: "biz-hint-label", text: t.title + " · " + stage.label }),
      el("p", { class: "biz-hint-ko", text: stage.ko }),
      stage.tip ? el("p", { class: "biz-hint-tip", text: "💡 " + stage.tip }) : null,
      el("div", { class: "audio-row" }, [
        el("button", { class: "btn btn-blue btn-small", type: "button", id: "bizListen",
          on: { click: function () { playText(stage.text, "en-US", 1); } } }, [icon("speaker", "btn-ico"), "문장 듣기"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "bizSlow",
          on: { click: function () { playText(stage.text, "en-US", 0.72); } } }, [icon("slow", "btn-ico"), "천천히"])
      ])
    ]));

    var built = el("div", { class: "biz-built" + (d.solved ? " is-solved" : "") });
    if (!d.picked.length) built.appendChild(el("span", { class: "biz-empty", text: "아래 블록을 순서대로 눌러 보세요" }));
    d.picked.forEach(function (bi) {
      built.appendChild(el("span", { class: "biz-chip", text: stage.blocks[bi] }));
    });
    wrap.appendChild(built);

    if (d.solved) {
      wrap.appendChild(el("p", { class: "biz-answer", lang: "en", text: stage.text }));
      wrap.appendChild(el("div", { class: "biz-actions" }, [
        el("button", {
          class: "btn " + (d.spoke[d.stage] ? "btn-primary" : "btn-ghost") + " btn-wide", type: "button", id: "bizSpeak",
          on: { click: toggleBizSpeak }
        }, [d.spoke[d.stage] ? "따라 말했어요 ✓" : "🎤 듣고 따라 말했어요"]),
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "bizNext",
          on: { click: nextBizStage } }, [d.stage < t.stages.length - 1 ? "다음 단계 →" : "사슬 완성!"])
      ]));
      return wrap;
    }

    wrap.appendChild(el("p", { class: "filter-label", text: "블록을 순서대로 골라요" }));
    var pool = el("div", { class: "biz-pool" });
    d.pool = d.pool && d.pool.length === stage.blocks.length ? d.pool : C.shuffle(stage.blocks.map(function (_, i) { return i; }));
    d.pool.forEach(function (bi) {
      if (d.picked.indexOf(bi) >= 0) return;
      pool.appendChild(el("button", {
        class: "biz-block", type: "button", lang: "en",
        on: { click: function () { pickBizBlock(bi); } }
      }, [el("span", { text: stage.blocks[bi] })]));
    });
    wrap.appendChild(pool);
    wrap.appendChild(el("div", { class: "biz-actions biz-actions-row" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", disabled: !d.picked.length,
        on: { click: function () { d.picked.pop(); render(); } }
      }, ["하나 지우기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button",
        on: { click: function () { d.picked = []; render(); } } }, ["다시 놓기"])
    ]));
    return wrap;
  }

  /* ---------- 영어성경 암송·쉐도잉 ---------- */
  function openBible() {
    Speech.stop();
    VoiceRec.stop();
    UI.view = "bible";
    render();
  }

  function bibleArt(v, big) {
    var a = v.art || {};
    var sky = a.sky || ["#eaf4ff", "#cfe6ff"];
    var hill = a.hill || "#a8d48a";
    var gid = "bg-" + v.id;
    var small = a.small || [];
    var svg = '<svg viewBox="0 0 320 150" aria-label="' + v.scene + '" role="img">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient></defs>' +
      '<rect width="320" height="150" rx="18" fill="url(#' + gid + ')"/>' +
      '<circle cx="262" cy="32" r="15" fill="#ffe082" opacity="0.85"/>' +
      '<path d="M0 116 Q70 84 140 110 T320 100 V150 H0 Z" fill="' + hill + '" opacity="0.9"/>' +
      '<path d="M0 132 Q90 104 180 126 T320 118 V150 H0 Z" fill="' + hill + '" opacity="0.6"/>' +
      '<text x="160" y="96" font-size="46" text-anchor="middle">' + (a.icon || v.emoji) + '</text>' +
      (small[0] ? '<text x="46" y="118" font-size="22" text-anchor="middle">' + small[0] + '</text>' : '') +
      (small[1] ? '<text x="274" y="122" font-size="22" text-anchor="middle">' + small[1] + '</text>' : '') +
      '</svg>';
    return el("div", { class: "bible-art" + (big ? " is-big" : ""), id: "bibleArt", html: svg });
  }

  function viewBible() {
    var all = BIB().verses;
    var doneIds = S.bible.doneIds();
    var done = doneIds.length;
    var badges = BIB().badgesFor(doneIds);
    var earned = badges.filter(function (b) { return b.earned; }).length;
    var wrap = el("div", { class: "view view-bible" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("영어성경 암송", "장면 단서로 듣고 → 빈칸 암송 → 내 말로 리텔링"));

    wrap.appendChild(el("section", { class: "bible-summary" }, [
      el("div", { class: "bible-stones" }, [
        el("span", { class: "bible-stone-emoji", text: "🪨" }),
        el("b", { class: "bible-stone-num", text: String(S.bible.stones()) }),
        el("span", { class: "bible-stone-label", text: "암송 스톤" })
      ]),
      el("div", { class: "bible-summary-main" }, [
        el("span", { class: "bible-summary-num", text: done + " / " + all.length }),
        el("span", { class: "bible-summary-label", text: "암송 완료 · 배지 " + earned + "/" + badges.length })
      ])
    ]));

    wrap.appendChild(el("div", { class: "bible-badges", role: "list" }, badges.map(function (b) {
      return el("div", { class: "bible-badge" + (b.earned ? " is-earned" : ""), role: "listitem", "data-badge": b.id }, [
        el("span", { class: "bible-badge-emoji", text: b.earned ? b.emoji : "🔒" }),
        el("span", { class: "bible-badge-name", text: b.name }),
        el("span", { class: "bible-badge-sub", text: b.got + "/" + b.need })
      ]);
    })));

    var chips = el("div", { class: "chips" });
    chips.appendChild(filterChip("전체", UI.bibleBook === "", function () { UI.bibleBook = ""; render(); }));
    BIB().books.forEach(function (book) {
      chips.appendChild(filterChip(book, UI.bibleBook === book, function () { UI.bibleBook = book; render(); }));
    });
    wrap.appendChild(chips);

    var list = BIB().byBook(UI.bibleBook);
    var rows = el("div", { class: "bible-list" });
    list.forEach(function (v) {
      var rec = S.bible.record(v.id);
      var state = rec.done ? "암송 완료 ✓" : (rec.test ? "2단계까지" : rec.shadow ? "1단계 완료" : "시작");
      rows.appendChild(el("button", {
        class: "bible-row" + (rec.done ? " is-done" : ""),
        type: "button", id: "bibleVerse-" + v.id,
        on: { click: function () { startBible(v.id); } }
      }, [
        el("span", { class: "bible-row-emoji", text: v.emoji }),
        el("span", { class: "bible-copy" }, [
          el("span", { class: "bible-ref", text: v.ref + " · " + v.book }),
          el("span", { class: "bible-en", lang: "en", text: BIB().en(v) }),
          el("span", { class: "bible-ko", text: v.ko })
        ]),
        el("span", { class: "bible-state", text: state })
      ]));
    });
    wrap.appendChild(rows);
    wrap.appendChild(el("p", { class: "footnote", text: "한 구절은 3단계(쉐도잉 → 빈칸 암송 → 리텔링)로 익혀요. 인증하면 암송 스톤이 쌓이고, 빈칸 문제가 간격 반복 복습에 들어갑니다." }));
    return wrap;
  }

  function startBible(id) {
    var v = BIB().byId(id);
    if (!v) { openBible(); return; }
    UI.bibleRun = { id: id, step: 1, test: null, done: false, stones: 0, xp: 0 };
    UI.view = "bibleLearn";
    Speech.stop();
    render();
  }

  function goBibleStep(step) {
    var run = UI.bibleRun;
    if (!run) return;
    run.step = C.clamp(step, 1, 3);
    Speech.stop();
    render();
  }

  function ensureBibleTest(v) {
    var run = UI.bibleRun;
    if (run.test) return run.test;
    var p = BIB().plan(v);
    var items = [];
    p.answers.forEach(function (w) { items.push({ word: w, ok: true }); });
    (v.decoys || []).forEach(function (d) { items.push({ word: d, ok: false }); });
    var order = C.shuffle(items.map(function (_, i) { return i; }));
    run.test = { items: items, order: order, filled: [], check: null, wrong: 0, pass: false, awarded: false };
    return run.test;
  }

  function bibleFillChip(itemIdx) {
    var run = UI.bibleRun;
    var v = BIB().byId(run.id);
    var t = ensureBibleTest(v);
    if (t.pass) return;
    if (t.filled.indexOf(itemIdx) >= 0) return;
    if (t.filled.length >= v.blanks.length) return;
    t.filled.push(itemIdx);
    t.check = null;
    render();
  }

  function bibleClearSlot(slot) {
    var run = UI.bibleRun;
    var t = run && run.test;
    if (!t || t.pass) return;
    if (slot < 0 || slot >= t.filled.length) return;
    t.filled.splice(slot, 1);
    t.check = null;
    render();
  }

  function bibleCheckTest() {
    var run = UI.bibleRun;
    var v = BIB().byId(run.id);
    var t = ensureBibleTest(v);
    var answers = v.blanks.map(function (b) { return String(b.word).toLowerCase(); });
    var marks = answers.map(function (w, i) {
      if (t.filled[i] === undefined || t.filled[i] === null) return false;
      return String(t.items[t.filled[i]].word).toLowerCase() === w;
    });
    var full = t.filled.length === answers.length;
    var ok = full && marks.every(function (m) { return m; });
    t.check = { marks: marks, ok: ok };
    if (ok) {
      t.pass = true;
      beep("win");
      var rec = S.bible.record(v.id);
      var firstTest = !rec.test;
      S.bible.save(v.id, { test: true, perfect: t.wrong === 0 && !rec.perfect, stage: 2 });
      if (!t.awarded) { t.awarded = true; if (firstTest) S.addXp(5); }
      toast(firstTest ? "암송 테스트 통과! +5 XP" : "암송 테스트 다시 통과!");
    } else {
      t.wrong += 1;
      beep("wrong");
      toast(full ? "빨간 칸을 눌러 빼고 다시 놓아 보세요" : "빈칸을 모두 채워 주세요");
    }
    render();
  }

  function bibleResetTest() {
    var run = UI.bibleRun;
    if (!run || !run.test) return;
    run.test.filled = [];
    run.test.check = null;
    render();
  }

  function finishBibleShadow() {
    var run = UI.bibleRun;
    var before = S.bible.record(run.id);
    S.bible.save(run.id, { shadow: true, stage: 1 });
    if (!before.shadow) {
      S.addXp(3);
      beep("correct");
      toast("쉐도잉 완료! 이제 빈칸 암송으로 가요 (+3 XP)");
    } else {
      beep("correct");
      toast("쉐도잉 한 번 더! 빈칸 암송으로 가요");
    }
    goBibleStep(2);
  }

  function bibleCertify() {
    var run = UI.bibleRun;
    var v = BIB().byId(run.id);
    var rec = S.bible.record(v.id);
    if (!rec.shadow || !rec.test) { toast("1·2단계를 먼저 마쳐 주세요"); return; }
    if (run.done) return;

    // 빈칸 문제를 간격 반복 복습 큐에 넣습니다.
    var plan2 = BIB().plan(v);
    var prompt = plan2.tokens.map(function (tk) { return tk.blank === 0 ? "____" : tk.text; }).join(" ");
    var choices = C.shuffle(BIB().choicesFor(v, 0));
    if (choices.indexOf(v.blanks[0].word) < 0) choices[0] = v.blanks[0].word;
    S.sip.add({
      id: "sip-bible-" + v.id, lang: "en", source: "bible", kind: "verse",
      ask: "암송 구절의 빈칸에 들어갈 말은?",
      prompt: prompt, sub: v.ref + " · " + v.ko,
      answer: v.blanks[0].word, choices: choices,
      note: v.ref + " 암송 구절", speak: v.en, at: C.dateKey()
    });

    if (rec.done) {
      run.done = true;
      run.again = true;
      run.stones = 0;
      run.xp = 0;
      beep("correct");
      render();
      toast("이미 인증한 구절이에요. 복습 큐에 다시 담았어요");
      return;
    }

    var t = run.test || {};
    var perfect = !!(t.pass && t.wrong === 0);
    var res = S.bible.save(v.id, { retell: true, done: true, stage: 3, perfect: perfect });
    var xp = res.first ? (perfect ? 20 : 15) : 3;
    S.addXp(xp);
    if (PL().isWeekday(PL().today())) S.setMission(PL().today(), "verse", true);

    run.done = true;
    run.stones = res.stones;
    run.xp = xp;
    beep("win");
    confetti();
    render();
    toast("암송 인증! 스톤 +" + res.stones + " · +" + xp + " XP");
  }

  function viewBibleLearn() {
    var run = UI.bibleRun;
    if (!run) { UI.view = "bible"; return viewBible(); }
    var v = BIB().byId(run.id);
    var rec = S.bible.record(v.id);
    var wrap = el("div", { class: "view view-bible-learn" });

    wrap.appendChild(el("div", { class: "biz-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "bibleQuit",
        on: { click: function () { Speech.stop(); UI.bibleRun = null; UI.view = "bible"; render(); } } }, ["← 그만두기"]),
      el("span", { class: "biz-nav-sum", text: v.ref })
    ]));

    var steps = ["① 쉐도잉", "② 암송 테스트", "③ 리텔링·인증"];
    wrap.appendChild(el("div", { class: "bible-steps" }, steps.map(function (label, i) {
      var no = i + 1;
      return el("button", {
        class: "bible-step" + (run.step === no ? " is-on" : "") + (rec.done || run.step > no ? " is-done" : ""),
        type: "button", id: "bibleStep" + no, "aria-pressed": run.step === no ? "true" : "false",
        on: { click: function () { if (no <= 3) goBibleStep(no); } }
      }, [el("span", { text: label })]);
    })));

    if (run.step === 1) {
      wrap.appendChild(bibleArt(v, true));
      wrap.appendChild(el("p", { class: "bible-scene", text: "🖼️ " + v.scene }));
      var verseBox = el("section", { class: "card bible-verse-card" });
      verseBox.appendChild(el("p", { class: "bible-ref-line", text: v.ref }));
      var line = el("p", { class: "bible-en-line", lang: "en" });
      v.chunks.forEach(function (c) {
        line.appendChild(el("button", {
          class: "bible-chunk", type: "button", lang: "en",
          on: { click: function () { playText(c.en, "en-US", 0.85); } }
        }, [el("span", { text: c.en + " " })]));
      });
      verseBox.appendChild(line);
      verseBox.appendChild(el("div", { class: "bible-chunk-ko" }, v.chunks.map(function (c) {
        return el("span", { class: "bible-chunk-ko-item", text: c.ko });
      })));
      verseBox.appendChild(el("p", { class: "bible-ko", text: v.ko }));
      verseBox.appendChild(el("div", { class: "audio-row" }, [
        el("button", { class: "btn btn-blue btn-small", type: "button", id: "bibleListen",
          on: { click: function () { playText(v.en, "en-US", 1); } } }, [icon("speaker", "btn-ico"), "보통 속도"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "bibleSlow",
          on: { click: function () { playText(v.en, "en-US", 0.65); } } }, [icon("slow", "btn-ico"), "천천히"])
      ]));
      wrap.appendChild(verseBox);
      wrap.appendChild(soriRecordCard(v.en, "en-US", 0.85));
      wrap.appendChild(el("p", { class: "bible-tip", text: "🎧 끊어 읽기 조각을 눌러 한 조각씩 듣고, 그대로 따라 말해 보세요. 그림 장면을 떠올리면 문장이 더 오래 남아요." }));
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "bibleShadowDone",
        on: { click: finishBibleShadow } }, [rec.shadow ? "따라 말했어요 ✓ · 빈칸 암송으로" : "따라 말했어요 ✓ (+3 XP)"]));
      return wrap;
    }

    if (run.step === 2) {
      var t = ensureBibleTest(v);
      wrap.appendChild(el("p", { class: "bible-step-note", text: "핵심 단어를 골라 빈칸에 넣어 보세요. 다 채우면 확인!" }));
      var card = el("section", { class: "card bible-blank-card" });
      card.appendChild(el("p", { class: "bible-ref-line", text: v.ref + " · " + v.book }));
      var planT = BIB().plan(v);
      var tokens = el("p", { class: "bible-blank-line", lang: "en" });
      planT.tokens.forEach(function (tk) {
        if (tk.blank < 0) { tokens.appendChild(el("span", { class: "bible-tok", text: tk.text + " " })); return; }
        var slot = tk.blank;
        var itemIdx = t.filled[slot];
        var mark = t.check && t.check.marks ? (t.check.marks[slot] ? " is-correct" : " is-wrong") : "";
        tokens.appendChild(el("button", {
          class: "bible-blank" + (itemIdx !== undefined && itemIdx !== null ? " is-filled" : "") + mark,
          type: "button", id: "bibleBlank-" + slot,
          on: { click: function () { bibleClearSlot(slot); } }
        }, [el("span", { text: itemIdx !== undefined && itemIdx !== null ? t.items[itemIdx].word : String(slot + 1) })]));
        tokens.appendChild(el("span", { text: " " }));
      });
      card.appendChild(tokens);
      if (UI.bibleShowKo) card.appendChild(el("p", { class: "bible-ko", text: v.ko }));
      card.appendChild(el("button", { class: "bible-ko-toggle", type: "button", id: "bibleKoToggle",
        on: { click: function () { UI.bibleShowKo = !UI.bibleShowKo; render(); } } }, [UI.bibleShowKo ? "뜻 가리기" : "뜻 보기"]));
      wrap.appendChild(card);

      var pool = el("div", { class: "bible-pool" });
      t.order.forEach(function (itemIdx) {
        if (t.filled.indexOf(itemIdx) >= 0) return;
        pool.appendChild(el("button", {
          class: "bible-chip" + (t.pass ? " is-off" : ""), type: "button", lang: "en",
          "data-word": t.items[itemIdx].word,
          on: { click: function () { bibleFillChip(itemIdx); } }
        }, [el("span", { text: t.items[itemIdx].word })]));
      });
      wrap.appendChild(pool);

      wrap.appendChild(el("div", { class: "biz-actions biz-actions-row" }, [
        el("button", { class: "btn btn-primary btn-small", type: "button", id: "bibleCheck",
          disabled: t.filled.length < v.blanks.length || t.pass ? "disabled" : null,
          on: { click: bibleCheckTest } }, ["확인"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "bibleReset",
          on: { click: bibleResetTest } }, ["다시 놓기"])
      ]));

      if (t.check) {
        wrap.appendChild(el("div", { class: "bible-verdict " + (t.check.ok ? "is-good" : "is-bad"), id: "bibleVerdict" },
          [el("b", { text: t.check.ok ? "암송 성공! " + (t.wrong === 0 ? "한 번에 맞혔어요 🎉" : "끝까지 맞혔어요") : "빨간 칸을 눌러 빼고 다시 놓아 보세요" })]));
      }
      if (t.pass) {
        wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "bibleNext2",
          on: { click: function () { goBibleStep(3); } } }, ["리텔링으로 →"]));
      }
      return wrap;
    }

    /* 3단계 · 리텔링 & 인증 */
    wrap.appendChild(bibleArt(v, false));
    var retellBox = el("section", { class: "card bible-retell-card" });
    retellBox.appendChild(el("p", { class: "bible-ref-line", text: v.ref + " · " + v.book }));
    retellBox.appendChild(el("p", { class: "bible-ko", text: v.ko }));
    retellBox.appendChild(el("p", { class: "bible-ask-label", text: "내 말로 다시 말해 보세요" }));
    retellBox.appendChild(el("p", { class: "bible-ask", text: "· " + v.retell.ask }));
    retellBox.appendChild(el("p", { class: "bible-ask", text: "· " + v.retell.ask2 }));
    retellBox.appendChild(el("p", { class: "bible-model", lang: "en", text: v.retell.model }));
    retellBox.appendChild(el("div", { class: "audio-row" }, [
      el("button", { class: "btn btn-blue btn-small", type: "button", id: "bibleModelListen",
        on: { click: function () { playText(v.retell.model, "en-US", 0.9); } } }, [icon("speaker", "btn-ico"), "모범 리텔링 듣기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "bibleVerseAgain",
        on: { click: function () { playText(v.en, "en-US", 0.85); } } }, [icon("repeat", "btn-ico"), "구절 다시 듣기"])
    ]));
    var words = el("div", { class: "bible-words" });
    v.words.forEach(function (w) {
      words.appendChild(el("span", { class: "bible-word", lang: "en", text: w.en + " · " + w.ko }));
    });
    retellBox.appendChild(words);
    wrap.appendChild(retellBox);
    wrap.appendChild(soriRecordCard(v.retell.model, "en-US", 0.85));

    if (!rec.shadow || !rec.test) {
      wrap.appendChild(el("p", { class: "bible-tip", text: "🔒 인증은 1단계(쉐도잉)와 2단계(빈칸 암송)를 마치면 열려요." }));
    }

    if (run.done) {
      var doneBox = el("section", { class: "bible-done-card", id: "bibleDone" });
      doneBox.appendChild(el("span", { class: "bible-done-emoji", text: "🏅" }));
      doneBox.appendChild(el("h2", { class: "bible-done-title", text: "암송 인증 완료!" }));
      doneBox.appendChild(el("p", { class: "bible-done-sub", text: run.again ? v.ref + " · 이미 인증한 구절 · 복습 큐에 다시 담김" : v.ref + " · 스톤 +" + run.stones + " · +" + run.xp + " XP · 복습 큐에 담김" }));
      doneBox.appendChild(el("p", { class: "bible-done-stones", text: "🪨 암송 스톤 " + S.bible.stones() + "개" }));
      var earned = BIB().badgesFor(S.bible.doneIds()).filter(function (b) { return b.earned; });
      if (earned.length) doneBox.appendChild(el("p", { class: "bible-done-badges", text: earned.map(function (b) { return b.emoji + " " + b.name; }).join(" · ") }));
      doneBox.appendChild(el("div", { class: "biz-actions" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "bibleToList",
          on: { click: function () { UI.bibleRun = null; UI.view = "bible"; render(); } } }, ["목록으로"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "bibleNextVerse",
          on: { click: function () { startBible(BIB().nextId(v.id)); } } }, ["다음 구절"])
      ]));
      wrap.appendChild(doneBox);
      return wrap;
    }

    wrap.appendChild(el("button", {
      class: "btn btn-primary btn-wide", type: "button", id: "bibleCert",
      disabled: (!rec.shadow || !rec.test) ? "disabled" : null,
      on: { click: bibleCertify }
    }, [rec.done ? "🔁 복습으로 다시 인증 (스톤·XP 없음)" : "🏅 암송 인증 받기 (스톤 + 복습 큐)"]));
    return wrap;
  }

  /* ============================================================
   * v20 — 배곳 10분 더빙 코스 · 마이티쳐 서술형 문법 · 3인 AI 튜터 프리토크
   * ============================================================ */

  function BG() { return global.KING_BAEGOT; }
  function GR() { return global.KING_GRAMMAR; }
  function TU() { return global.KING_TUTOR; }

  var v20Nodes = {};

  function v20Tone(score) {
    return score >= 85 ? "great" : score >= 65 ? "good" : "again";
  }

  function v20Axis(label, score, max, desc) {
    var pct = max ? C.percent(score, max) : score;
    return el("div", { class: "v20-axis is-" + v20Tone(pct) }, [
      el("div", { class: "v20-axis-top" }, [
        el("b", { class: "v20-axis-label", text: label }),
        el("span", { class: "v20-axis-num", text: max ? score + " / " + max : String(score) })
      ]),
      bar(pct, pct >= 85 ? "green" : pct >= 65 ? "blue" : "orange"),
      desc ? el("span", { class: "v20-axis-desc", text: desc }) : null
    ]);
  }

  function v20StopRecog() {
    if (UI.v20Recog) {
      try { UI.v20Recog.abort(); } catch (e) { /* noop */ }
      UI.v20Recog = null;
    }
  }

  /** 영어 음성 인식 — 되는 브라우저에서는 들린 말을 받아 점수에 씁니다. */
  function v20Listen(loc, onText) {
    var Ctor = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!Ctor) return false;
    try {
      v20StopRecog();
      var rec = new Ctor();
      rec.lang = loc || "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.continuous = false;
      rec.onresult = function (ev) {
        var t = "";
        try { t = ev.results[0][0].transcript || ""; } catch (e) { t = ""; }
        onText(t);
      };
      rec.onerror = function () { /* 인식이 안 돼도 자기 점검으로 남아요 */ };
      rec.onend = function () { if (UI.v20Recog === rec) UI.v20Recog = null; };
      UI.v20Recog = rec;
      rec.start();
      return true;
    } catch (e) {
      return false;
    }
  }

  function v20ClearTimers() {
    var d = UI.baegot && UI.baegot.dub;
    if (d && d.timer && typeof clearInterval === "function") clearInterval(d.timer);
    if (d) d.timer = null;
    var t = UI.tutor && UI.tutor.rec;
    if (t && t.timer && typeof clearInterval === "function") clearInterval(t.timer);
    if (t) t.timer = null;
  }

  /* ------------------------------------------------------------
   * 배곳 10분 코스
   * ------------------------------------------------------------ */

  function openBaegot() {
    Speech.stop();
    VoiceRec.stop();
    OutRec.stop();
    v20StopRecog();
    v20ClearTimers();
    UI.view = "baegot";
    render();
  }

  function viewBaegot() {
    var wrap = el("div", { class: "view view-baegot" });
    var done = 0;
    BG().scenes.forEach(function (sc) { if (S.baegot.record(sc.id).done) done += 1; });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("🎬 배곳 10분 코스", "단어 → 장면 더빙 → 4항목 영작 → 활동 리포트. 한 장면이면 10분이에요."));
    wrap.appendChild(el("div", { class: "v20-summary" }, [
      el("span", { class: "v20-summary-num", text: done + " / " + BG().scenes.length }),
      el("span", { class: "v20-summary-label", text: "코스 완료 · 처음 완주 +" + BG().finishXp + " XP" })
    ]));

    var list = el("div", { class: "v20-scenes" });
    BG().scenes.forEach(function (sc) {
      var rec = S.baegot.record(sc.id);
      var bits = [];
      if (rec.words.at) bits.push("단어 " + rec.words.pct + "%");
      if (rec.speak.total) bits.push("더빙 " + rec.speak.total + "점");
      if (rec.write.total) bits.push("영작 " + rec.write.total + "점");
      list.appendChild(el("button", {
        class: "v20-scene" + (rec.done ? " is-done" : ""),
        type: "button",
        id: "bgScene-" + sc.id,
        on: { click: function () { startBaegot(sc.id); } }
      }, [
        el("span", { class: "v20-scene-emoji", text: sc.emoji }),
        el("span", { class: "v20-scene-copy" }, [
          el("span", { class: "v20-scene-title", text: sc.title }),
          el("span", { class: "v20-scene-sub", text: sc.sub }),
          el("span", { class: "v20-scene-meta", text: bits.length ? bits.join(" · ") : sc.minutes + "분 · 4단계" })
        ]),
        el("span", { class: "v20-scene-state", text: rec.done ? "완료 ✓" : "시작" })
      ]));
    });
    wrap.appendChild(list);
    wrap.appendChild(el("p", { class: "footnote", text: "단어 정답률·말하기 4항목·영작 4항목 점수는 장면별로 저장돼요. 틀린 단어와 영작은 간격 반복 복습에도 들어갑니다." }));
    return wrap;
  }

  function startBaegot(sceneId) {
    var b = BG();
    var sc = b.byId(sceneId) || b.scenes[0];
    Speech.stop();
    OutRec.stop();
    v20StopRecog();
    v20ClearTimers();
    UI.baegot = {
      sceneId: sc.id,
      step: "words",
      quiz: null,
      dub: { line: -1, recordedLine: -1, rate: 1, status: "idle", seconds: 0, transcript: "", result: null, timer: null },
      write: { texts: {}, results: {} },
      report: null
    };
    UI.view = "baegotScene";
    render();
  }

  function baegotSteps(sc) {
    var row = el("div", { class: "v20-steps", role: "tablist", "aria-label": "코스 단계" });
    BG().steps.forEach(function (st) {
      var on = UI.baegot.step === st.id;
      row.appendChild(el("button", {
        class: "v20-step" + (on ? " is-active" : ""),
        type: "button", role: "tab",
        id: "bgStep-" + st.id,
        "aria-selected": on ? "true" : "false",
        on: {
          click: function () {
            Speech.stop();
            OutRec.stop();
            v20StopRecog();
            v20ClearTimers();
            UI.baegot.step = st.id;
            render();
          }
        }
      }, [
        el("span", { class: "v20-step-emoji", text: st.emoji }),
        el("span", { class: "v20-step-label", text: st.short || st.title })
      ]));
    });
    return row;
  }

  function viewBaegotScene() {
    var sc = BG().byId(UI.baegot.sceneId) || BG().scenes[0];
    var wrap = el("div", { class: "view view-baegot-scene" });
    wrap.appendChild(el("div", { class: "out-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "bgBack", on: { click: openBaegot } }, ["← 코스"]),
      el("span", { class: "out-nav-topic", text: sc.emoji + " " + sc.title })
    ]));
    wrap.appendChild(baegotSteps(sc));
    if (UI.baegot.step === "words") wrap.appendChild(baegotWordsStep(sc));
    else if (UI.baegot.step === "dub") wrap.appendChild(baegotDubStep(sc));
    else if (UI.baegot.step === "write") wrap.appendChild(baegotWriteStep(sc));
    else wrap.appendChild(baegotReportStep(sc));
    return wrap;
  }

  /* --- 1) 단어 풀기 --- */
  function ensureBaegotQuiz(sc) {
    var st = UI.baegot;
    if (st.quiz && st.quiz.sceneId === sc.id) return st.quiz;
    st.quiz = { sceneId: sc.id, qs: BG().wordQuiz(sc), picked: {}, done: false, pct: 0, wrong: [], wrongEn: [] };
    return st.quiz;
  }

  function baegotPickWord(qIndex, value) {
    var sc = BG().byId(UI.baegot.sceneId);
    var q = ensureBaegotQuiz(sc);
    if (q.done || q.picked[qIndex] !== undefined) return;
    q.picked[qIndex] = value;
    var answered = Object.keys(q.picked).length;
    if (answered >= q.qs.length) {
      var correct = 0;
      var wrong = [];
      var wrongEn = [];
      q.qs.forEach(function (x, i) {
        if (q.picked[i] === x.answer) correct += 1;
        else { wrong.push(x.ko); wrongEn.push(x.en); }
      });
      q.pct = C.percent(correct, q.qs.length);
      q.done = true;
      q.wrong = wrong;
      q.wrongEn = wrongEn;
      S.baegot.saveWords(sc.id, q.pct, wrong);
      if (wrongEn.length) {
        BG().sipItems(sc, { words: wrongEn }).forEach(function (item) { S.sip.add(item); });
      }
      if (q.pct >= 80) beep("correct");
      else beep("wrong");
    }
    render();
  }

  function baegotWordsStep(sc) {
    var q = ensureBaegotQuiz(sc);
    var box = el("div", { class: "v20-panel" });
    box.appendChild(el("p", { class: "v20-lead", text: "① 장면 핵심 단어 5문항 — 뜻에 맞는 영어를 고르세요. 고르면 바로 정답과 이유를 보여 줘요." }));

    q.qs.forEach(function (x, qi) {
      var picked = q.picked[qi];
      var card = el("div", { class: "bg-q" + (picked !== undefined ? " is-answered" : "") });
      card.appendChild(el("p", { class: "bg-q-ko", text: (qi + 1) + ". " + x.ko }));
      var opts = el("div", { class: "bg-opts" });
      x.choices.forEach(function (c, ci) {
        var state = "";
        if (picked !== undefined) {
          if (c === x.answer) state = " is-correct";
          else if (c === picked) state = " is-wrong";
          state += " is-locked";
        }
        opts.appendChild(el("button", {
          class: "bg-opt" + state,
          type: "button",
          id: "bgOpt-" + qi + "-" + ci,
          on: { click: function () { baegotPickWord(qi, c); } }
        }, [el("span", { class: "bg-opt-text", lang: "en", text: c })]));
      });
      card.appendChild(opts);
      if (picked !== undefined) {
        var good = picked === x.answer;
        card.appendChild(el("p", { class: "bg-q-note" + (good ? " is-good" : " is-bad") }, [
          el("b", { text: good ? "정답! " : "아쉬워요. 정답은 " + x.answer + ". " }),
          el("span", { text: x.tip || "" })
        ]));
      }
      box.appendChild(card);
    });

    if (q.done) {
      var panel = el("div", { class: "bg-result" + (q.pct >= 80 ? " is-good" : "") });
      panel.appendChild(el("div", { class: "bg-result-top" }, [
        el("span", { class: "bg-result-pct", text: q.pct + "%" }),
        el("span", { class: "bg-result-copy", text: "단어 정답률 · " + (q.qs.length - q.wrong.length) + " / " + q.qs.length })
      ]));
      if (q.wrong.length) panel.appendChild(el("p", { class: "bg-result-wrong", text: "틀린 단어: " + q.wrong.join(" · ") + " — 복습 큐에 담았어요." }));
      panel.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "bgToDub",
        on: { click: function () { UI.baegot.step = "dub"; render(); } }
      }, ["장면 더빙 챌린지로 →"]));
      box.appendChild(panel);
    } else {
      box.appendChild(el("p", { class: "foot-hint", text: "5문항을 모두 고르면 정답률이 저장되고 더빙으로 넘어갈 수 있어요." }));
    }
    return box;
  }

  /* --- 2) 장면 더빙 챌린지 --- */
  function baegotDubStep(sc) {
    var rec = S.baegot.record(sc.id);
    var d = UI.baegot.dub;
    var panel = el("div", { class: "bg-dub" });

    var speed = el("div", { class: "bg-speed" }, [
      el("span", { class: "bg-speed-label", text: "속도" }),
      el("button", {
        class: "bg-speed-btn" + (d.rate === 1 ? " is-active" : ""), type: "button", id: "bgRate1",
        on: { click: function () { UI.baegot.dub.rate = 1; render(); } }
      }, ["1.0×"]),
      el("button", {
        class: "bg-speed-btn" + (d.rate === 0.8 ? " is-active" : ""), type: "button", id: "bgRate08",
        on: { click: function () { UI.baegot.dub.rate = 0.8; render(); } }
      }, ["0.8×"])
    ]);
    panel.appendChild(speed);
    panel.appendChild(el("p", { class: "v20-lead", text: "② 대사를 듣고 5초 동안 내 목소리로 더빙해요. 녹음과 원어민을 번갈아 들으며 비교해 보세요." }));

    sc.dub.forEach(function (line, i) {
      var saved = rec.speak.lines[String(i)];
      var active = d.line === i && (d.status === "recording" || d.status === "timer");
      var card = el("div", { class: "bg-line" + (saved ? " is-scored" : "") });
      card.appendChild(el("div", { class: "bg-line-top" }, [
        el("span", { class: "bg-who" + (line.who === "나" ? " is-me" : ""), text: line.who }),
        el("div", { class: "bg-line-audio" }, [
          el("button", {
            class: "btn btn-ghost btn-small", type: "button", id: "bgListen-" + i,
            on: { click: function () { baegotDubPlay(line, d.rate); } }
          }, [icon("speaker", "btn-ico"), "듣기 " + (d.rate === 1 ? "1.0" : String(d.rate)) + "×"])
        ])
      ]));
      card.appendChild(el("p", { class: "bg-line-en", lang: "en", text: line.en }));
      card.appendChild(el("p", { class: "bg-line-ko", text: line.ko }));

      if (active) {
        card.appendChild(el("p", {
          class: "bg-rec-status is-live", id: "bgDubTimer",
          text: d.status === "recording" ? "● 녹음 중 " + d.seconds + "초 / 5초" : "⏱ " + d.seconds + "초 / 5초 · 끝나면 '직접 더빙했어요'"
        }));
        card.appendChild(el("div", { class: "bg-line-actions" }, [
          el("button", {
            class: "btn btn-ghost btn-small", type: "button", id: "bgDubStop-" + i,
            on: { click: function () { OutRec.stop(); v20StopRecog(); } }
          }, ["그만"])
        ]));
      } else if (d.status === "tap" && d.line === i) {
        card.appendChild(el("p", { class: "bg-rec-status", text: "⏱ 5초 타이머가 끝났어요. 방금 대사를 직접 더빙했다면 아래를 눌러 점수를 남겨요." }));
        card.appendChild(el("div", { class: "bg-line-actions" }, [
          el("button", {
            class: "btn btn-primary btn-small", type: "button", id: "bgDubSelf-" + i,
            on: { click: function () { baegotDubSelf(i); } }
          }, ["직접 더빙했어요 ✓"])
        ]));
      } else if (saved) {
        var minis = [
          { label: "정확성", score: saved.acc }, { label: "유창성", score: saved.flu },
          { label: "완성도", score: saved.comp }, { label: "억양", score: saved.into }
        ];
        card.appendChild(el("div", { class: "bg-line-scores" }, minis.map(function (x) {
          return el("span", { class: "bg-mini" + (x.score >= 80 ? " is-good" : x.score >= 60 ? " is-ok" : " is-low") }, [
            el("b", { text: String(x.score) }),
            el("span", { text: x.label })
          ]);
        })));
        card.appendChild(el("div", { class: "bg-line-actions" }, [
          el("button", {
            class: "btn btn-ghost btn-small", type: "button", id: "bgDubAgain-" + i,
            on: { click: function () { baegotDubStart(i); } }
          }, ["다시 더빙"]),
          d.recordedLine === i ? el("button", {
            class: "btn btn-ghost btn-small", type: "button", id: "bgDubPlay-" + i,
            on: { click: function () { if (!OutRec.play()) toast("녹음을 재생하지 못했어요. 다시 더빙해 보세요."); } }
          }, ["▶ 내 목소리"]) : null,
          el("button", {
            class: "btn btn-blue btn-small", type: "button", id: "bgDubNative-" + i,
            on: { click: function () { baegotDubPlay(line, 1); } }
          }, ["원어민 비교"])
        ]));
        if (saved.heard) card.appendChild(el("p", { class: "bg-heard", text: "들린 말: “" + saved.heard + "”" }));
        if (!saved.mic) card.appendChild(el("p", { class: "bg-heard-note", text: "이 점수는 말한 길이와 자기 점검으로 계산했어요 (마이크 인식 없음)." }));
      } else {
        card.appendChild(el("div", { class: "bg-line-actions" }, [
          el("button", {
            class: "btn btn-primary btn-small", type: "button", id: "bgDubStart-" + i,
            on: { click: function () { baegotDubStart(i); } }
          }, [icon("mic", "btn-ico"), "5초 더빙"])
        ]));
      }
      panel.appendChild(card);
    });

    var scored = Object.keys(rec.speak.lines).length;
    panel.appendChild(el("div", { class: "bg-dub-foot" }, [
      el("span", { class: "bg-dub-count", text: "더빙한 대사 " + scored + " / " + sc.dub.length }),
      el("button", {
        class: "btn btn-primary btn-small", type: "button", id: "bgToWrite",
        on: { click: function () { Speech.stop(); OutRec.stop(); UI.baegot.step = "write"; render(); } }
      }, ["영작으로 →"])
    ]));
    return panel;
  }

  function baegotDubPlay(line, rate) {
    Speech.stop();
    playText(line.en, "en-US", rate || 1);
  }

  function baegotDubStart(index) {
    var sc = BG().byId(UI.baegot.sceneId);
    var d = UI.baegot.dub;
    Speech.stop();
    OutRec.stop();
    v20StopRecog();
    v20ClearTimers();
    d.line = index;
    d.status = "recording";
    d.seconds = 0;
    d.transcript = "";
    d.result = null;
    var mic = OutRec.supported();
    if (mic) {
      v20Listen("en-US", function (t) {
        d.transcript = t;
        if (d.status === "ready" && d.line === index) baegotScoreDub(sc, index, true, d.seconds);
      });
      OutRec.start(5, function (sec) {
        d.seconds = sec;
        var node = v20Nodes["dubTimer"];
        if (node) node.textContent = "● 녹음 중 " + sec + "초 / 5초";
      }, function (state) {
        if (state.status === "recording") return;
        if (state.status === "ready") {
          d.status = "ready";
          d.seconds = 5;
          baegotScoreDub(sc, index, true, 5);
        } else {
          d.status = "timer";
          baegotDubTimer(index);
          render();
        }
      });
    } else {
      d.status = "timer";
      baegotDubTimer(index);
    }
    render();
  }

  function baegotDubTimer(index) {
    var d = UI.baegot.dub;
    d.seconds = 0;
    if (typeof setInterval !== "function") {
      d.status = "tap";
      d.seconds = 5;
      return;
    }
    d.timer = setInterval(function () {
      d.seconds = Math.min(5, d.seconds + 1);
      var node = v20Nodes["dubTimer"];
      if (node) node.textContent = "⏱ " + d.seconds + "초 / 5초 · 끝나면 '직접 더빙했어요'";
      if (d.seconds >= 5) {
        clearInterval(d.timer);
        d.timer = null;
        d.status = "tap";
        render();
      }
    }, 1000);
  }

  function baegotDubSelf(index) {
    var sc = BG().byId(UI.baegot.sceneId);
    UI.baegot.dub.transcript = "";
    baegotScoreDub(sc, index, false, 5);
  }

  function baegotScoreDub(sc, index, mic, seconds) {
    var d = UI.baegot.dub;
    var line = sc.dub[index];
    var res = BG().scoreDubbing({
      line: line, transcript: d.transcript, seconds: seconds || d.seconds || 5, mic: !!mic
    });
    S.baegot.saveSpeak(sc.id, index, res);
    d.result = res;
    d.line = index;
    if (mic) d.recordedLine = index;
    d.status = "done";
    beep(res.total >= 70 ? "correct" : "wrong");
    render();
  }

  /* --- 3) 영작 · 4항목 세부 채점 --- */
  function baegotWriteStep(sc) {
    var box = el("div", { class: "v20-panel" });
    box.appendChild(el("p", { class: "v20-lead", text: "③ 한국어 상황을 영어로 써 보세요. 채점하면 표현 활용 30 · 뜻 전달 30 · 문법 25 · 어휘·철자 15로 나눠 점수와 이유를 알려 드려요." }));

    sc.write.forEach(function (item, i) {
      var st = UI.baegot.write;
      var saved = S.baegot.record(sc.id).write.items[String(i)];
      var res = st.results[i] || null;
      var card = el("div", { class: "bg-write" });
      card.appendChild(el("p", { class: "bg-write-ko", text: (i + 1) + ". " + item.ko }));
      card.appendChild(el("p", { class: "bg-write-hint", text: "힌트: " + item.hint }));

      var chips = el("div", { class: "bg-wordchips" });
      (item.words || []).forEach(function (w) {
        chips.appendChild(el("button", {
          class: "bg-wordchip", type: "button",
          on: { click: function () { baegotInsertWord(i, w); } }
        }, [el("span", { lang: "en", text: w })]));
      });
      card.appendChild(chips);

      var ta = el("textarea", {
        class: "bg-textarea", rows: "3", id: "bgWrite" + i,
        placeholder: "영어로 한 문장 써 보세요",
        on: {
          input: function (ev) { UI.baegot.write.texts[i] = ev.target.value; }
        }
      });
      ta.value = st.texts[i] || (saved && st.texts[i] === undefined ? saved.text : "") || "";
      v20Nodes["w:" + i] = ta;
      card.appendChild(ta);

      card.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "bgGrade" + i,
        on: { click: function () { baegotGradeWrite(i); } }
      }, [res && res.ok ? "다시 채점하기" : "채점하기"]));

      if (res) {
        var fb = el("div", { class: "bg-fb is-" + res.tone });
        fb.appendChild(el("div", { class: "bg-fb-top" }, [
          el("span", { class: "bg-fb-total", text: res.total + "점" }),
          el("b", { class: "bg-fb-head", text: res.headline })
        ]));
        var axes = el("div", { class: "bg-axes" });
        (res.items || []).forEach(function (x) {
          axes.appendChild(v20Axis(x.label, x.score, x.max, x.reason));
        });
        fb.appendChild(axes);
        if (res.fixed) fb.appendChild(el("p", { class: "bg-fb-fixed" }, [el("span", { text: "고쳐 쓴 문장: " }), el("b", { lang: "en", text: res.fixed })]));
        fb.appendChild(el("p", { class: "bg-fb-model" }, [el("span", { text: "모범 문장: " }), el("b", { lang: "en", text: item.target })]));
        fb.appendChild(el("div", { class: "bg-fb-actions" }, [
          el("button", {
            class: "btn btn-ghost btn-small", type: "button", id: "bgWriteAgain" + i,
            on: { click: function () { baegotWriteAgain(i); } }
          }, ["다시 영작하기"]),
          el("button", {
            class: "btn btn-blue btn-small", type: "button",
            on: { click: function () { playText(item.target, "en-US", 0.9); } }
          }, [icon("speaker", "btn-ico"), "모범 문장 듣기"])
        ]));
        card.appendChild(fb);
      }
      box.appendChild(card);
    });

    var graded = Object.keys(UI.baegot.write.results).length;
    box.appendChild(el("div", { class: "bg-dub-foot" }, [
      el("span", { class: "bg-dub-count", text: "채점한 영작 " + graded + " / " + sc.write.length }),
      el("button", {
        class: "btn btn-primary btn-small", type: "button", id: "bgToReport",
        on: { click: function () { UI.baegot.step = "report"; render(); } }
      }, ["활동 리포트 →"])
    ]));
    return box;
  }

  function baegotInsertWord(index, word) {
    var node = v20Nodes["w:" + index];
    var cur = node ? node.value : (UI.baegot.write.texts[index] || "");
    var next = (cur.replace(/\s+$/, "") ? cur.replace(/\s+$/, "") + " " : "") + word;
    UI.baegot.write.texts[index] = next;
    if (node) node.value = next;
  }

  function baegotWriteAgain(index) {
    UI.baegot.write.texts[index] = "";
    var node = v20Nodes["w:" + index];
    if (node) node.value = "";
    toast("빈칸에서 다시 써 보세요. 바로 위 점수와 모범 문장을 보면서 고쳐 써요.");
  }

  function baegotGradeWrite(index) {
    var sc = BG().byId(UI.baegot.sceneId);
    var item = sc.write[index];
    var node = v20Nodes["w:" + index];
    var text = node ? node.value : (UI.baegot.write.texts[index] || "");
    UI.baegot.write.texts[index] = text;
    var res = BG().scoreWriting(text, item);
    if (res.ok) {
      var flat = { text: text, total: res.total };
      (res.items || []).forEach(function (x) {
        if (x.key === "exp") flat.exp = x.score;
        else if (x.key === "meaning") flat.meaning = x.score;
        else if (x.key === "grammar") flat.grammar = x.score;
        else if (x.key === "spelling") flat.spelling = x.score;
      });
      S.baegot.saveWrite(sc.id, index, flat);
      UI.baegot.write.results[index] = res;
      var short = res.items.some(function (x) { return x.score < x.max; });
      if (short) {
        var sip = BG().sipWriting(sc, index)[0];
        if (sip) S.sip.add(sip);
      }
      beep(res.total >= 80 ? "correct" : "wrong");
    }
    render();
  }

  /* --- 4) 활동 리포트 --- */
  function baegotSpeakAvg(rec) {
    var lines = Object.keys(rec.speak.lines || {}).map(function (k) { return rec.speak.lines[k]; });
    if (!lines.length) return null;
    var keys = ["acc", "flu", "comp", "into"];
    var out = { count: lines.length };
    keys.forEach(function (k) {
      out[k] = Math.round(lines.reduce(function (a, l) { return a + (Number(l[k]) || 0); }, 0) / lines.length);
    });
    out.total = Math.round((out.acc + out.flu + out.comp + out.into) / 4);
    return out;
  }

  function baegotWriteAvg(rec) {
    var items = Object.keys(rec.write.items || {}).map(function (k) { return rec.write.items[k]; });
    if (!items.length) return null;
    var keys = ["exp", "meaning", "grammar", "spelling"];
    var out = { count: items.length };
    keys.forEach(function (k) {
      out[k] = Math.round(items.reduce(function (a, w) { return a + (Number(w[k]) || 0); }, 0) / items.length);
    });
    out.total = Math.round(items.reduce(function (a, w) { return a + (Number(w.total) || 0); }, 0) / items.length);
    return out;
  }

  function baegotReportStep(sc) {
    var rec = S.baegot.record(sc.id);
    var box = el("div", { class: "v20-panel", id: "bgReport" });
    var speak = baegotSpeakAvg(rec);
    var write = baegotWriteAvg(rec);
    var ready = !!rec.words.at && Object.keys(rec.speak.lines).length >= 2 && Object.keys(rec.write.items).length >= sc.write.length;

    var xpInfo = UI.baegot.report;
    if (!xpInfo && ready) {
      xpInfo = S.baegot.finish(sc.id, BG().finishXp);
      UI.baegot.report = xpInfo;
      if (xpInfo.first) {
        beep("correct");
        if (typeof confetti === "function") confetti();
      }
    }

    box.appendChild(el("p", { class: "v20-lead", text: "④ 오늘 장면의 활동 기록이에요. 점수가 낮은 항목은 다음에 같은 장면으로 다시 연습해 보세요." }));
    box.appendChild(el("div", { class: "bg-report-head" }, [
      el("span", { class: "bg-report-emoji", text: sc.emoji }),
      el("div", { class: "bg-report-copy" }, [
        el("b", { class: "bg-report-title", text: sc.title }),
        el("span", { class: "bg-report-sub", text: rec.done ? "완료 · " + (xpInfo && xpInfo.first ? "+" + xpInfo.xp + " XP" : "이미 완료한 코스") : "4단계를 모두 채우면 +25 XP" })
      ])
    ]));

    box.appendChild(el("section", { class: "card bg-rep-card" }, [
      el("div", { class: "section-head section-head-tight" }, [
        el("h2", { text: "단어 정답률" }),
        el("span", { class: "section-right", text: rec.words.at ? rec.words.pct + "%" : "아직" })
      ]),
      bar(rec.words.pct, rec.words.pct >= 80 ? "green" : "orange"),
      rec.words.wrong && rec.words.wrong.length
        ? el("p", { class: "bg-rep-wrong", text: "틀린 단어: " + rec.words.wrong.join(" · ") })
        : el("p", { class: "bg-rep-good", text: rec.words.at ? "모든 단어를 맞혔어요!" : "단어 단계를 먼저 풀어 보세요." })
    ]));

    var speakCard = el("section", { class: "card bg-rep-card" }, [
      el("div", { class: "section-head section-head-tight" }, [
        el("h2", { text: "말하기 점수" }),
        el("span", { class: "section-right", text: speak ? speak.total + "점 · " + speak.count + "줄" : "아직" })
      ])
    ]);
    if (speak) {
      speakCard.appendChild(v20Axis("정확성", speak.acc, 100, "대사와 같은 말을 했는지"));
      speakCard.appendChild(v20Axis("유창성", speak.flu, 100, "끊김 없이 말한 속도"));
      speakCard.appendChild(v20Axis("완성도", speak.comp, 100, "대사를 끝까지 말했는지"));
      speakCard.appendChild(v20Axis("억양", speak.into, 100, "문장 흐름과 강세"));
      if (!rec.speak.mic) speakCard.appendChild(el("p", { class: "bg-heard-note", text: "마이크 인식 없이 5초 타이머와 자기 점검으로 남긴 점수예요." }));
    } else {
      speakCard.appendChild(el("p", { class: "bg-rep-good", text: "더빙 단계에서 대사를 2줄 이상 녹음해 보세요." }));
    }
    box.appendChild(speakCard);

    var writeCard = el("section", { class: "card bg-rep-card" }, [
      el("div", { class: "section-head section-head-tight" }, [
        el("h2", { text: "영작 4항목 점수" }),
        el("span", { class: "section-right", text: write ? write.total + "점 · " + write.count + "문장" : "아직" })
      ])
    ]);
    if (write) {
      writeCard.appendChild(v20Axis("표현 활용", write.exp, 30, "장면 핵심 표현을 넣었는지"));
      writeCard.appendChild(v20Axis("뜻 전달", write.meaning, 30, "상황의 뜻이 전달되는지"));
      writeCard.appendChild(v20Axis("문법", write.grammar, 25, "어순·시제·부정문"));
      writeCard.appendChild(v20Axis("어휘·철자", write.spelling, 15, "낱말 선택과 철자"));
      var rows = el("div", { class: "bg-rep-rows" });
      Object.keys(rec.write.items).forEach(function (k, i) {
        var w = rec.write.items[k];
        rows.appendChild(el("div", { class: "bg-rep-row" }, [
          el("span", { class: "bg-rep-row-no", text: "문장 " + (Number(k) + 1) }),
          el("span", { class: "bg-rep-row-text", lang: "en", text: w.text || "(빈칸)" }),
          el("b", { class: "bg-rep-row-score", text: w.total + "점" })
        ]));
      });
      writeCard.appendChild(rows);
    } else {
      writeCard.appendChild(el("p", { class: "bg-rep-good", text: "영작 단계에서 두 문장을 모두 채점해 보세요." }));
    }
    box.appendChild(writeCard);

    var next = el("div", { class: "biz-actions" });
    if (!ready) {
      next.appendChild(el("p", { class: "foot-hint", text: "아직 비어 있는 단계가 있어요. 단어 5문항 · 더빙 2줄 · 영작 2문장을 채우면 완주로 기록되고 +25 XP를 받아요." }));
      next.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button",
        on: { click: function () { UI.baegot.step = "words"; render(); } }
      }, ["이어서 하기"]));
    }
    next.appendChild(el("button", {
      class: "btn btn-ghost btn-wide", type: "button", id: "bgAgain",
      on: { click: function () { startBaegot(sc.id); } }
    }, ["이 장면 다시 하기"]));
    next.appendChild(el("button", {
      class: "btn btn-ghost btn-wide", type: "button", id: "bgOther",
      on: { click: openBaegot }
    }, ["다른 장면 고르기"]));
    box.appendChild(next);
    return box;
  }

  /* ------------------------------------------------------------
   * 마이티쳐식 서술형 문법 교정
   * ------------------------------------------------------------ */

  function openGrammar(keepFocus) {
    Speech.stop();
    OutRec.stop();
    v20StopRecog();
    if (keepFocus !== true) UI.grammarFocus = null;
    UI.view = "grammar";
    render();
  }

  function grammarStats() {
    var done = 0;
    GR().items.forEach(function (it) { if (S.grammar.record(it.id).done) done += 1; });
    return { done: done, total: GR().items.length, structures: S.grammar.structures() };
  }

  /** v34: 취약 영역 집중 훈련 — 선택한 영역의 구조만 골라 보여 줍니다. */
  function grammarFocusInfo() {
    var ids = Array.isArray(UI.grammarFocus) ? UI.grammarFocus.filter(function (id) { return !!GR().domainById(id); }) : [];
    if (!ids.length) return null;
    var allow = {}, count = 0;
    ids.forEach(function (id) {
      GR().domainItems(id).forEach(function (it) { if (!allow[it.structure]) { allow[it.structure] = true; count += 1; } });
    });
    return { ids: ids, allow: allow, names: ids.map(function (id) { return GR().domainName(id); }), structures: count };
  }

  function viewGrammar() {
    var wrap = el("div", { class: "view view-grammar" });
    var st = grammarStats();
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("✍️ 서술형 문법 교정", "함정 칩을 피해 문장을 조립하고, 틀린 이유를 1:1로 배우는 3단계 문법"));
    wrap.appendChild(grammarTabBar("learn"));
    var focus = grammarFocusInfo();

    var summary = el("section", { class: "card gm-summary", id: "gmSummary" });
    summary.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "내 문법 진단" }),
      el("span", { class: "section-right", text: "완료 " + st.done + " / " + st.total })
    ]));
    summary.appendChild(bar(C.percent(st.done, st.total), "green"));

    var weak = GR().weak(st.structures, 3);
    if (weak.length) {
      var wl = el("div", { class: "gm-weak" });
      weak.forEach(function (w) {
        var chips = Object.keys(w.wrongChips || {}).sort(function (a, b) { return w.wrongChips[b] - w.wrongChips[a]; }).slice(0, 3);
        wl.appendChild(el("div", { class: "gm-weak-row" }, [
          el("span", { class: "gm-weak-name", text: GR().structureName(w.id) }),
          el("span", { class: "gm-weak-pct" + (w.accuracy < 60 ? " is-low" : ""), text: w.accuracy + "%" }),
          el("span", { class: "gm-weak-chips", text: chips.length ? "자주 틀린 칩: " + chips.join(" · ") : "" })
        ]));
      });
      summary.appendChild(wl);
      summary.appendChild(el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "gmWeak",
        on: { click: openGrammarWeak }
      }, ["약점 구조만 다시 풀기"]));
    } else {
      summary.appendChild(el("p", { class: "bg-rep-good", text: "아직 기록이 없어요. 문장을 하나 풀면 구조별 정답률이 쌓여 취약 영역을 알려 드려요." }));
    }
    wrap.appendChild(summary);

    if (focus) {
      wrap.appendChild(el("section", { class: "card gm-focus", id: "gmFocusBanner" }, [
        el("p", { class: "gm-focus-title", text: "🎯 취약 영역 집중 훈련: " + focus.names.join(" · ") }),
        el("p", { class: "gm-focus-sub", text: "이 영역의 문장 " + focus.structures + "개 구조만 골라 보여 줘요. 모두 풀면 전체 목록으로 돌아가요." }),
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "gmFocusClear",
          on: { click: function () { UI.grammarFocus = null; render(); } }
        }, ["전체 문장 보기"])
      ]));
    }

    GR().stages.forEach(function (stage) {
      var all = GR().itemsOf(stage.id);
      var items = focus ? all.filter(function (it) { return !!focus.allow[it.structure]; }) : all;
      if (!items.length) return;
      var done = items.filter(function (it) { return S.grammar.record(it.id).done; }).length;
      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: stage.emoji + " " + stage.name }),
        el("span", { class: "section-right", text: done + " / " + items.length })
      ]));
      var rows = el("div", { class: "gm-list" });
      items.forEach(function (it) {
        var rec = S.grammar.record(it.id);
        rows.appendChild(el("button", {
          class: "gm-row" + (rec.done ? " is-done" : ""),
          type: "button", id: "gmItem-" + it.id,
          on: { click: function () { startGrammarItem(it.id); } }
        }, [
          el("span", { class: "gm-row-emoji", text: it.emoji }),
          el("span", { class: "gm-row-copy" }, [
            el("span", { class: "gm-row-ko", text: it.ko }),
            el("span", { class: "gm-row-struct", text: GR().structureName(it.structure) + (rec.tries > 1 ? " · " + rec.tries + "번 시도" : "") })
          ]),
          el("span", { class: "gm-row-state", text: rec.firstTry ? "한 번에 ✓" : rec.done ? "완료 ✓" : "시작" })
        ]));
      });
      wrap.appendChild(rows);
    });
    wrap.appendChild(el("p", { class: "footnote", text: "틀리면 정답으로 고칠 때까지 다음 문장으로 넘어가지 않아요. 맞힌 문장은 구조별 정답률에 쌓이고 간격 반복 복습에도 들어갑니다." }));
    return wrap;
  }

  function openGrammarWeak() {
    var weak = GR().weak(S.grammar.structures(), 5);
    var ids = {};
    weak.forEach(function (w) { ids[w.id] = true; });
    var item = GR().items.filter(function (it) {
      return ids[it.structure] && !S.grammar.record(it.id).firstTry || (ids[it.structure] && S.grammar.record(it.id).tries > 1);
    })[0] || GR().items.filter(function (it) { return ids[it.structure]; })[0];
    if (!item) { toast("아직 약점 기록이 없어요. 문장을 먼저 풀어 보세요."); return; }
    startGrammarItem(item.id);
  }

  function startGrammarItem(id) {
    var it = GR().byId(id);
    if (!it) { UI.view = "grammar"; render(); return; }
    Speech.stop();
    OutRec.stop();
    v20StopRecog();
    S.grammar.itemOpen(it.id);
    UI.grammar = { itemId: it.id, slots: new Array(it.answer.length).fill(null), chips: GR().chipsFor(it), result: null, stage: it.stage, hintOpen: false };
    UI.view = "grammarItem";
    render();
  }

  /** v34: 힌트 보기 — 볼 때마다 학습 습관 리포트의 '오답 힌트 사용 횟수'에 기록됩니다. */
  function grammarHint() {
    var g = UI.grammar;
    if (!g || g.hintOpen) return;
    g.hintOpen = true;
    S.grammar.hintUse(g.itemId);
    render();
  }

  function grammarChipMap() {
    var g = UI.grammar;
    var map = {};
    (g.chips || []).forEach(function (c) { map[c.uid] = c; });
    return map;
  }

  function viewGrammarItem() {
    var g = UI.grammar;
    var it = GR().byId(g.itemId);
    if (!it) { UI.view = "grammar"; return el("div", { class: "view" }); }
    var list = GR().itemsOf(it.stage);
    var idx = list.indexOf(it);
    var map = grammarChipMap();
    var res = g.result;
    var wrap = el("div", { class: "view view-grammar-item" });

    wrap.appendChild(el("div", { class: "out-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "gmBack", on: { click: function () { openGrammar(true); } } }, ["← 문법"]),
      el("span", { class: "out-nav-topic", text: it.emoji + " " + GR().structureName(it.structure) + " · " + (idx + 1) + " / " + list.length })
    ]));

    var card = el("section", { class: "card gm-card" });
    card.appendChild(el("p", { class: "gm-stage", text: (GR().stageById(it.stage) || {}).name || "" }));
    card.appendChild(el("p", { class: "gm-ko", text: it.ko }));
    var itTags = GR().tagsOf(it);
    if (itTags.length) card.appendChild(el("div", { class: "gm-tags" }, itTags.map(function (t) { return el("span", { class: "gm-tag", text: t }); })));
    if (g.hintOpen) {
      card.appendChild(el("p", { class: "gm-hint", id: "gmHint", text: "💡 " + it.hint }));
    } else {
      card.appendChild(el("button", {
        class: "btn btn-ghost btn-small gm-hint-btn", type: "button", id: "gmHintBtn",
        on: { click: grammarHint }
      }, ["💡 힌트 보기"]));
    }

    var slots = el("div", { class: "gm-slots" + (res && res.ok ? " is-ok" : res ? " is-bad" : "") });
    it.answer.forEach(function (expect, i) {
      var uid = g.slots[i];
      var chip = uid ? map[uid] : null;
      var slot = el("button", {
        class: grammarSlotClass(chip, expect, res, i),
        type: "button",
        on: { click: function () { if (chip) grammarUnpickAt(i); } },
        "aria-label": (chip ? chip.text : "빈칸") + " 지우기"
      }, [el("span", { class: "gm-slot-text", lang: "en", text: chip ? chip.text : "＿＿" })]);
      slots.appendChild(el("div", { class: "gm-slot-wrap" }, [
        slot,
        res && !res.ok && !(res.slots[i] && res.slots[i].ok)
          ? el("span", { class: "gm-slot-fix", text: "→ " + expect })
          : null
      ]));
    });
    card.appendChild(slots);
    if (res && !res.ok) card.appendChild(el("p", { class: "gm-slot-note", text: "빨간 칸을 눌러 지우고, 아래 칩에서 맞는 말을 골라 다시 놓아 보세요." }));

    var tray = el("div", { class: "gm-chips" });
    (g.chips || []).forEach(function (c) {
      var used = g.slots.indexOf(c.uid) >= 0;
      if (used) return;
      tray.appendChild(el("button", {
        class: "gm-chip" + (res && !res.ok && !c.ok ? " is-trap" : ""),
        type: "button",
        dataset: { uid: c.uid },
        on: { click: function () { grammarPick(c.uid); } }
      }, [el("span", { lang: "en", text: c.text })]));
    });
    if (!tray.children.length) tray.appendChild(el("p", { class: "gm-empty", text: "칩을 모두 놓았어요. 확인을 눌러 채점해 보세요." }));
    card.appendChild(tray);

    var acts = el("div", { class: "gm-actions" });
    if (!(res && res.ok)) {
      acts.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "gmCheck",
        on: { click: grammarCheck }
      }, ["확인"]));
      acts.appendChild(el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "gmReset",
        on: { click: grammarReset }
      }, ["다시 놓기"]));
    }
    card.appendChild(acts);
    wrap.appendChild(card);

    if (res) {
      var fb = el("div", { class: "gm-fb" + (res.ok ? " is-ok" : " is-bad"), id: "gmFeedback" });
      if (res.ok) {
        fb.appendChild(el("p", { class: "gm-fb-head", text: "정답이에요! 🎉" }));
        fb.appendChild(el("p", { class: "gm-fb-model" }, [el("b", { lang: "en", text: it.model })]));
        fb.appendChild(el("p", { class: "gm-fb-rule", text: "규칙: " + it.rule }));
        fb.appendChild(el("p", { class: "gm-fb-note", text: "이 문장은 간격 반복 복습(1·3·7·14·30일)에도 들어갔어요." }));
        fb.appendChild(el("button", {
          class: "btn btn-primary btn-wide", type: "button", id: "gmNext",
          on: { click: grammarNext }
        }, [idx >= list.length - 1 ? "이 단계 마치기" : "다음 문장 →"]));
      } else {
        fb.appendChild(el("p", { class: "gm-fb-head", text: "아직 안 맞아요. 이유를 보면서 고쳐 보세요." }));
        var listNode = el("ul", { class: "gm-reasons" });
        (res.reasons || []).forEach(function (r) {
          listNode.appendChild(el("li", { class: "gm-reason", text: r }));
        });
        if (!(res.reasons || []).length) listNode.appendChild(el("li", { class: "gm-reason", text: "어순을 다시 확인해 보세요." }));
        fb.appendChild(listNode);
        fb.appendChild(el("p", { class: "gm-fb-wait", text: "정답으로 고칠 때까지 다음 문장으로 넘어가지 않아요." }));
      }
      wrap.appendChild(fb);
    }
    return wrap;
  }

  /* 슬롯 한 칸의 표시 상태: 비었는지, 틀렸는지(빨강), 맞았는지 */
  function grammarSlotClass(chip, expect, res, i) {
    var cls = "gm-slot";
    if (!chip) return cls + " is-empty";
    if (!res) return cls + (chip.ok ? "" : " is-trap");
    var slot = res.slots[i];
    if (slot && slot.ok) return cls + " is-ok";
    return cls + " is-wrong";
  }

  function grammarPick(uid) {
    var g = UI.grammar;
    if (!g) return;
    if (g.result && g.result.ok) return;
    if (g.slots.indexOf(uid) >= 0) return;
    var hole = g.slots.indexOf(null);
    if (hole < 0) { toast("자리가 다 찼어요. 빨간 칸을 눌러 지우고 다시 놓아 보세요."); return; }
    g.slots[hole] = uid;
    g.result = null;
    render();
  }

  function grammarUnpickAt(index) {
    var g = UI.grammar;
    if (!g) return;
    if (g.result && g.result.ok) return;
    if (index < 0 || index >= g.slots.length) return;
    g.slots[index] = null;
    g.result = null;
    render();
  }

  function grammarUnpick(uid) {
    var g = UI.grammar;
    if (!g) return;
    grammarUnpickAt(g.slots.indexOf(uid));
  }

  function grammarReset() {
    var g = UI.grammar;
    if (!g) return;
    if (g.result && g.result.ok) return;
    g.slots = new Array(g.slots.length).fill(null);
    g.result = null;
    render();
  }

  function grammarCheck() {
    var g = UI.grammar;
    if (!g) return;
    var it = GR().byId(g.itemId);
    if (!it) return;
    var map = grammarChipMap();
    var picked = g.slots.map(function (uid) { return uid ? map[uid] : null; });
    var wasDone = S.grammar.record(it.id).done;
    var res = GR().check(it, picked);
    S.grammar.attempt(it.id, it.structure, res.ok, res.wrongChips.map(function (w) { return w.chip; }));
    g.result = res;
    if (res.ok) {
      if (!wasDone) {
        S.addXp(2);
        var sip = GR().sipItem(it);
        if (sip) S.sip.add(sip);
      }
      beep("correct");
    } else {
      beep("wrong");
    }
    render();
  }

  function grammarNext() {
    var g = UI.grammar;
    if (!g) return;
    var it = GR().byId(g.itemId);
    var list = GR().itemsOf(it.stage);
    var idx = list.indexOf(it);
    var next = list[idx + 1];
    if (next) { startGrammarItem(next.id); return; }
    toast((GR().stageById(it.stage) || {}).name + " 문장을 모두 풀었어요!");
    UI.view = "grammar";
    render();
  }

  /* ------------------------------------------------------------
   * v34 마이티쳐 심화 — MRI급 서술형 레벨 진단 · 학습 습관 데이터 코칭
   * ------------------------------------------------------------ */

  function grammarTabBar(active) {
    var tabs = [
      { id: "learn", label: "📚 문장 학습", go: function () { openGrammar(true); } },
      { id: "mri", label: "🩺 MRI급 서술형 진단", go: openGrammarMri },
      { id: "habit", label: "📈 학습 습관 코칭", go: openGrammarHabit }
    ];
    var bar = el("div", { class: "gm-tabs", role: "tablist", "aria-label": "서술형 문법 메뉴" });
    tabs.forEach(function (t) {
      var on = active === t.id;
      bar.appendChild(el("button", {
        class: "gm-tab" + (on ? " is-active" : ""), type: "button", role: "tab", id: "gmTab-" + t.id,
        "aria-selected": on ? "true" : "false",
        on: { click: t.go }
      }, [t.label]));
    });
    return bar;
  }

  function openGrammarMri() {
    Speech.stop();
    OutRec.stop();
    v20StopRecog();
    UI.gmMri = { step: "intro" };
    UI.view = "grammarMri";
    render();
  }

  function openGrammarHabit() {
    Speech.stop();
    OutRec.stop();
    v20StopRecog();
    UI.view = "grammarHabit";
    render();
  }

  function openGrammarFocus(focusIds) {
    UI.grammarFocus = Array.isArray(focusIds) && focusIds.length ? focusIds.slice() : null;
    openGrammar(true);
  }

  /* ---------- MRI급 서술형 레벨 진단 ---------- */
  function gmMriStart() {
    var set = GR().mriItems();
    UI.gmMri = { step: "quiz", idx: 0, set: set, answers: [], slots: null, chips: null, result: null, hintOpen: false, summary: null };
    gmMriSetup();
    render();
  }
  function gmMriEntry() {
    var m = UI.gmMri;
    if (!m || m.step !== "quiz") return null;
    return m.set[m.idx] || null;
  }
  function gmMriSetup() {
    var m = UI.gmMri;
    var entry = m.set[m.idx];
    if (!entry) return;
    var it = entry.item;
    m.slots = new Array(it.answer.length).fill(null);
    m.chips = GR().chipsFor(it);
    m.result = null;
    m.hintOpen = false;
    S.grammar.itemOpen(it.id);
  }
  function gmMriChipMap() {
    var map = {};
    ((UI.gmMri && UI.gmMri.chips) || []).forEach(function (c) { map[c.uid] = c; });
    return map;
  }
  function gmMriPick(uid) {
    var m = UI.gmMri;
    if (!m || m.result) return;
    if (m.slots.indexOf(uid) >= 0) return;
    var hole = m.slots.indexOf(null);
    if (hole < 0) { toast("자리가 다 찼어요. 빈 칸을 눌러 지우고 다시 놓아 보세요."); return; }
    m.slots[hole] = uid;
    m.result = null;
    render();
  }
  function gmMriUnpickAt(index) {
    var m = UI.gmMri;
    if (!m || m.result) return;
    if (index < 0 || index >= m.slots.length) return;
    m.slots[index] = null;
    render();
  }
  function gmMriReset() {
    var m = UI.gmMri;
    if (!m || m.result) return;
    m.slots = new Array(m.slots.length).fill(null);
    render();
  }
  function gmMriHint() {
    var m = UI.gmMri;
    if (!m || m.hintOpen) return;
    m.hintOpen = true;
    S.grammar.hintUse("mri");
    render();
  }
  function gmMriCheck() {
    var m = UI.gmMri;
    var entry = gmMriEntry();
    if (!m || !entry || m.result) return;
    var it = entry.item;
    var map = gmMriChipMap();
    var picked = m.slots.map(function (uid) { return uid ? map[uid] : null; });
    var res = GR().check(it, picked);
    S.grammar.attempt(it.id, it.structure, res.ok, res.wrongChips.map(function (w) { return w.chip; }));
    m.result = res;
    m.answers.push({
      id: it.id, domain: entry.domain, domainKo: entry.domainKo, ko: it.ko, ok: res.ok,
      built: res.slots.map(function (s) { return s.text; }).filter(Boolean).join(" "),
      model: it.model, reasons: (res.reasons || []).slice(0, 5)
    });
    if (res.ok) S.addXp(2);
    beep(res.ok ? "correct" : "wrong");
    render();
  }
  function gmMriNext() {
    var m = UI.gmMri;
    if (!m || m.step !== "quiz" || !m.result) return;
    if (m.idx >= m.set.length - 1) {
      var summary = GR().mriSummary(m.answers);
      try { S.grammar.saveMri(summary); } catch (e) { /* noop */ }
      m.summary = summary;
      m.step = "result";
      render();
      return;
    }
    m.idx += 1;
    gmMriSetup();
    render();
  }
  function gmMriTrain() {
    var m = UI.gmMri;
    var weak = m && m.summary && m.summary.weak ? m.summary.weak.slice() : [];
    if (!weak.length) {
      weak = GR().mriDomains.map(function (d) { return d.id; }).filter(function (id) {
        return GR().domainItems(id).some(function (it) { return !S.grammar.record(it.id).done; });
      }).slice(0, 2);
    }
    if (!weak.length) weak = ["verb", "tense"];
    toast("취약 영역 집중 훈련: " + weak.map(function (id) { return GR().domainName(id); }).join(" · "));
    openGrammarFocus(weak);
  }

  function viewGrammarMri() {
    var m = UI.gmMri || { step: "intro" };
    var wrap = el("div", { class: "view view-grammar-mri" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("🩺 MRI급 서술형 레벨 진단", "대표 함정 10문항으로 8개 영역(be동사·일반동사·시제·관사·전치사·수동태·관계사·가정법)의 취약도를 진단해요"));
    wrap.appendChild(grammarTabBar("mri"));
    if (m.step === "quiz") wrap.appendChild(gmMriQuizView(m));
    else if (m.step === "result" && m.summary) wrap.appendChild(gmMriResultView(m.summary));
    else wrap.appendChild(gmMriIntroView());
    return wrap;
  }

  function gmMriIntroView() {
    var last = S.grammar.mriLast ? S.grammar.mriLast() : null;
    var card = el("section", { class: "card gm-mri-intro", id: "gmMriIntro" });
    card.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "🩺 MRI급 서술형 진단이란?" }),
      el("span", { class: "section-right", text: "10문항 · 8영역" })
    ]));
    card.appendChild(el("p", { class: "gm-mri-desc", text: "함정 칩이 섞인 대표 서술형 10문항을 풀면 정답과 대표 오답을 나란히 비교하고, 영역별 취약도를 막대와 점수로 보여 줘요. 취약 영역만 골라 바로 집중 훈련할 수 있어요." }));
    var doms = el("div", { class: "gm-mri-domains" });
    GR().mriDomains.forEach(function (d) {
      var n = GR().domainItems(d.id).length;
      doms.appendChild(el("span", { class: "gm-mri-dom-chip", text: d.emoji + " " + d.ko + " · " + n + "문장" }));
    });
    card.appendChild(doms);
    if (last) {
      card.appendChild(el("div", { class: "gm-mri-last", id: "gmMriLast" }, [
        el("span", { text: "최근 진단 " }),
        el("b", { text: last.correct + " / " + last.total + " · " + last.score + "점 · " + last.levelKo })
      ]));
    }
    card.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "gmMriStart", on: { click: gmMriStart } }, [last ? "MRI급 서술형 다시 진단하기" : "MRI급 서술형 진단 시작"]));
    card.appendChild(el("p", { class: "footnote", text: "진단 결과는 저장되고, 문항마다 정답과 대표 오답, 1:1 한국어 이유를 함께 보여 줘요." }));
    return card;
  }

  function gmMriQuizView(m) {
    var entry = gmMriEntry();
    if (!entry) return el("section", { class: "card" }, [el("p", { text: "진단 문항을 준비 중이에요." })]);
    var it = entry.item;
    var res = m.result;
    var map = gmMriChipMap();
    var card = el("section", { class: "card gm-card gm-mri-card" });
    card.appendChild(el("div", { class: "out-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "gmMriBack", on: { click: openGrammarMri } }, ["← 진단 안내"]),
      el("span", { class: "out-nav-topic", id: "gmMriCount", text: "진단 " + (m.idx + 1) + " / " + m.set.length + " · " + entry.domainKo })
    ]));
    card.appendChild(el("div", { class: "gm-mri-prog" }, [el("i", { style: "width:" + Math.round(m.idx / m.set.length * 100) + "%" })]));
    card.appendChild(el("p", { class: "gm-stage", text: "영역: " + entry.domainKo + " · " + ((GR().stageById(it.stage) || {}).name || "") }));
    card.appendChild(el("p", { class: "gm-ko", id: "gmMriKo", text: it.ko }));
    var tags = GR().tagsOf(it);
    if (tags.length) card.appendChild(el("div", { class: "gm-tags" }, tags.map(function (t) { return el("span", { class: "gm-tag", text: t }); })));
    if (m.hintOpen) card.appendChild(el("p", { class: "gm-hint", id: "gmMriHintText", text: "💡 " + it.hint }));
    else card.appendChild(el("button", { class: "btn btn-ghost btn-small gm-hint-btn", type: "button", id: "gmMriHintBtn", on: { click: gmMriHint } }, ["💡 힌트 보기"]));

    var slots = el("div", { class: "gm-slots" + (res && res.ok ? " is-ok" : res ? " is-bad" : "") });
    it.answer.forEach(function (expect, i) {
      var uid = m.slots[i];
      var chip = uid ? map[uid] : null;
      var cls = grammarSlotClass(chip, expect, res, i);
      var slot = el("button", {
        class: cls, type: "button", id: "gmMriSlot-" + i,
        disabled: !!res,
        on: { click: function () { if (chip && !res) gmMriUnpickAt(i); } }
      }, [el("span", { class: "gm-slot-text", lang: "en", text: chip ? chip.text : "＿＿" })]);
      slots.appendChild(el("div", { class: "gm-slot-wrap" }, [
        slot,
        res && !res.ok && !(res.slots[i] && res.slots[i].ok) ? el("span", { class: "gm-slot-fix", text: "→ " + expect }) : null
      ]));
    });
    card.appendChild(slots);
    if (res && !res.ok) card.appendChild(el("p", { class: "gm-slot-note", text: "빨간 칸은 이번 진단에서 틀린 자리예요. 아래에 정답과 대표 오답 비교가 나와요." }));

    if (!res) {
      var tray = el("div", { class: "gm-chips" });
      (m.chips || []).forEach(function (c) {
        if (m.slots.indexOf(c.uid) >= 0) return;
        tray.appendChild(el("button", {
          class: "gm-chip gm-mri-chip", type: "button", dataset: { uid: c.uid },
          on: { click: function () { gmMriPick(c.uid); } }
        }, [el("span", { lang: "en", text: c.text })]));
      });
      if (!tray.children.length) tray.appendChild(el("p", { class: "gm-empty", text: "칩을 모두 놓았어요. 확인을 눌러 채점해 보세요." }));
      card.appendChild(tray);
      var acts = el("div", { class: "gm-actions" });
      acts.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "gmMriCheck", on: { click: gmMriCheck } }, ["확인"]));
      acts.appendChild(el("button", { class: "btn btn-ghost btn-small", type: "button", id: "gmMriReset", on: { click: gmMriReset } }, ["다시 놓기"]));
      card.appendChild(acts);
    }

    if (res) {
      var fb = el("div", { class: "gm-fb gm-mri-fb " + (res.ok ? "is-ok" : "is-bad"), id: "gmMriFb" });
      fb.appendChild(el("p", { class: "gm-fb-head", text: res.ok ? "정답이에요! 🎉" : "대표 오답과 비교해 보세요." }));
      var cmp = el("div", { class: "gm-mri-compare" });
      var mine = res.slots.map(function (s) { return s.text; }).filter(Boolean).join(" ");
      cmp.appendChild(el("p", { class: "gm-mri-mine", id: "gmMriMine" }, [el("b", { text: "내 답  " }), el("span", { lang: "en", text: mine || "(비어 있음)" })]));
      cmp.appendChild(el("p", { class: "gm-mri-model", id: "gmMriModel" }, [el("b", { text: "정답  " }), el("span", { lang: "en", text: it.model })]));
      fb.appendChild(cmp);
      if (!res.ok) {
        var listNode = el("ul", { class: "gm-reasons" });
        (res.reasons || []).forEach(function (r) { listNode.appendChild(el("li", { class: "gm-reason", text: r })); });
        if (!(res.reasons || []).length) listNode.appendChild(el("li", { class: "gm-reason", text: "어순을 다시 확인해 보세요." }));
        fb.appendChild(listNode);
      }
      fb.appendChild(el("p", { class: "gm-fb-rule", text: "규칙: " + it.rule }));
      card.appendChild(fb);
      card.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "gmMriNext", on: { click: gmMriNext } }, [m.idx >= m.set.length - 1 ? "진단 결과 보기 →" : "다음 진단 문항 →"]));
    }
    return card;
  }

  function gmMriResultView(sum) {
    var card = el("section", { class: "card gm-mri-result", id: "gmMriResult" });
    card.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "🩺 MRI급 서술형 진단 결과" }),
      el("span", { class: "section-right", text: "8영역 취약도" })
    ]));
    card.appendChild(el("div", { class: "gm-mri-score-row" }, [
      el("div", { class: "gm-mri-score" }, [
        el("span", { text: "진단 점수" }),
        el("strong", { id: "gmMriScore", text: sum.correct + " / " + sum.total + " · " + sum.score + "점" })
      ]),
      el("div", { class: "gm-mri-level" }, [
        el("span", { text: "진단 레벨" }),
        el("strong", { id: "gmMriLevel", text: sum.levelKo })
      ])
    ]));
    card.appendChild(el("p", { class: "gm-mri-desc", id: "gmMriLevelDesc", text: sum.levelDesc }));
    card.appendChild(el("h3", { class: "gm-mri-sub", text: "영역별 취약도 막대" }));
    var doms = el("div", { class: "gm-mri-domains-list", id: "gmMriDomains" });
    sum.domains.forEach(function (d) {
      if (d.total === 0) return;
      var acc = d.accuracy;
      doms.appendChild(el("div", { class: "gm-mri-domain" + (acc < 100 ? " is-weak" : " is-strong"), dataset: { domain: d.id } }, [
        el("span", { class: "gm-mri-dom-name", text: d.emoji + " " + d.ko }),
        el("div", { class: "gm-mri-dom-bar" }, [el("i", { style: "width:" + acc + "%" })]),
        el("span", { class: "gm-mri-dom-score", text: d.correct + "/" + d.total + " · " + acc + "%" })
      ]));
    });
    card.appendChild(doms);
    var weakNames = sum.weak.map(function (id) { return GR().domainName(id); });
    card.appendChild(el("p", { class: "gm-mri-weak", id: "gmMriWeak", text: weakNames.length ? "취약 영역: " + weakNames.join(" · ") : "약한 영역이 없어요. 모든 영역 만점!" }));
    var acts = el("div", { class: "gm-actions" });
    acts.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "gmMriTrain", on: { click: gmMriTrain } }, ["🎯 취약 영역 집중 훈련 →"]));
    acts.appendChild(el("button", { class: "btn btn-ghost btn-small", type: "button", id: "gmMriRetry", on: { click: gmMriStart } }, ["다시 진단"]));
    card.appendChild(acts);

    var wrongs = (UI.gmMri.answers || []).filter(function (a) { return !a.ok; });
    if (wrongs.length) {
      card.appendChild(el("h3", { class: "gm-mri-sub", text: "틀린 문항 — 정답 vs 대표 오답 비교" }));
      var list = el("div", { class: "gm-mri-compares", id: "gmMriCompares" });
      wrongs.forEach(function (a) {
        list.appendChild(el("div", { class: "gm-mri-compare-row" }, [
          el("span", { class: "gm-mri-cmp-tag", text: a.domainKo }),
          el("p", { class: "gm-mri-cmp-ko", text: a.ko }),
          el("p", { class: "gm-mri-cmp-mine", text: "내 답: " + (a.built || "(비어 있음)") }),
          el("p", { class: "gm-mri-cmp-model", text: "정답: " + a.model })
        ]));
      });
      card.appendChild(list);
    }
    card.appendChild(el("p", { class: "footnote", text: "진단 결과는 저장됐어요. '취약 영역 집중 훈련'을 누르면 약한 영역의 문장만 골라 학습 목록이 열려요." }));
    return card;
  }

  /* ---------- 학습 습관 데이터 코칭 리포트 ---------- */
  function fmtSecText(sec) {
    var s = Math.max(0, Number(sec) || 0);
    if (s < 60) return (Math.round(s * 10) / 10) + "초";
    var m = Math.floor(s / 60), r = Math.round(s % 60);
    return m + "분 " + r + "초";
  }
  function viewGrammarHabit() {
    var rep = S.grammar.habitReport();
    var t = rep.today, tot = rep.totals;
    var wrap = el("div", { class: "view view-grammar-habit" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("📈 학습 습관 데이터 코칭 리포트", "정답률·누적 학습 시간·힌트 사용·풀이/휴식 간격·오늘 세트 완주를 기록해 권장 학습 목표와 비교해요"));
    wrap.appendChild(grammarTabBar("habit"));

    var today = el("section", { class: "card gm-habit-today", id: "gmHabitToday" });
    today.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "오늘의 기록" }),
      el("span", { class: "section-right", id: "gmHabitSetState", text: t.setDone ? "세트 완주 ✓" : (t.setStarted ? "세트 진행 중" : "세트 시작 전") })
    ]));
    var grid = el("div", { class: "gm-habit-grid" });
    grid.appendChild(el("div", { class: "gm-habit-stat" }, [el("span", { text: "오늘 학습 시간" }), el("b", { id: "gmHabitMin", text: t.minutes + "분" })]));
    grid.appendChild(el("div", { class: "gm-habit-stat" }, [el("span", { text: "정답률" }), el("b", { id: "gmHabitAcc", text: t.accuracy == null ? "—" : t.accuracy + "%" })]));
    grid.appendChild(el("div", { class: "gm-habit-stat" }, [el("span", { text: "시도 / 정답" }), el("b", { id: "gmHabitAttempts", text: t.attempts + " / " + t.correct })]));
    grid.appendChild(el("div", { class: "gm-habit-stat" }, [el("span", { text: "오답 힌트 사용" }), el("b", { id: "gmHabitHints", text: t.hints + "회" })]));
    today.appendChild(grid);
    today.appendChild(el("div", { class: "gm-habit-set" }, [
      el("div", { class: "gm-habit-set-head" }, [
        el("span", { text: "오늘 시작한 " + t.setSize + "문항 세트" }),
        el("b", { id: "gmHabitSet", text: t.setDone ? "완주!" : t.itemsDone + " / " + t.setSize + " 문항" })
      ]),
      el("div", { class: "gm-habit-set-bar" }, [el("i", { id: "gmHabitSetFill", style: "width:" + t.setPct + "%" })])
    ]));
    wrap.appendChild(today);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "🎯 권장 학습 목표 대비 코칭" }),
      el("span", { class: "section-right", text: "기준 가이드" })
    ]));
    var badges = el("div", { class: "gm-habit-badges", id: "gmHabitBadges" });
    rep.badges.forEach(function (b) {
      badges.appendChild(el("div", { class: "gm-habit-badge is-" + b.status, id: "gmHabitBadge-" + b.id }, [
        el("div", { class: "gm-habit-badge-top" }, [
          el("span", { class: "gm-habit-badge-label", text: b.label }),
          el("span", { class: "gm-habit-badge-state", text: b.status === "good" ? "목표 달성 ✓" : b.status === "warn" ? "보완 필요" : "기록 전" })
        ]),
        el("div", { class: "gm-habit-badge-mid" }, [
          el("strong", { class: "gm-habit-badge-value", text: b.value }),
          el("span", { class: "gm-habit-badge-target", text: b.target })
        ]),
        el("p", { class: "gm-habit-badge-msg", id: "gmCoach-" + b.id, text: b.msg })
      ]));
    });
    wrap.appendChild(badges);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "누적 데이터" }),
      el("span", { class: "section-right", text: "전체 기간" })
    ]));
    var totals = el("section", { class: "card gm-habit-totals", id: "gmHabitTotals" });
    var rows = [
      ["누적 학습 시간", tot.minutes + "분"],
      ["누적 시도 / 정답", tot.attempts + " / " + tot.correct + (tot.accuracy == null ? "" : " · " + tot.accuracy + "%")],
      ["문항당 힌트 사용", tot.attempts ? tot.hintPerItem + "회" : tot.hints + "회"],
      ["평균 풀이 시간", tot.avgSolveSec == null ? "—" : fmtSecText(tot.avgSolveSec)],
      ["문항 간 평균 간격", tot.avgGapSec == null ? "—" : fmtSecText(tot.avgGapSec)]
    ];
    rows.forEach(function (r) {
      totals.appendChild(el("div", { class: "gm-habit-total-row" }, [
        el("span", { text: r[0] }), el("b", { text: r[1] })
      ]));
    });
    wrap.appendChild(totals);
    wrap.appendChild(el("p", { class: "gm-honest", id: "gmHabitHonest", text: "※ 모든 비교 기준은 이 앱이 정한 '권장 학습 목표(기준 가이드)'예요. 다른 사람의 통계와 비교하지 않아요." }));
    wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "gmHabitGo", on: { click: function () { openGrammar(true); } } }, ["✍️ 문장 학습으로 돌아가기"]));
    return wrap;
  }

  /* ------------------------------------------------------------
   * 3인 AI 튜터 프리토크 (베더스피크식)
   * ------------------------------------------------------------ */

  function openTutor() {
    Speech.stop();
    OutRec.stop();
    v20StopRecog();
    v20ClearTimers();
    UI.view = "tutor";
    render();
  }

  function viewTutor() {
    var wrap = el("div", { class: "view view-tutor" });
    var cfg = UI.tutorCfg;
    var log = S.tutor.log();
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("🤖 AI 튜터 프리토크", "3명의 튜터와 3턴씩 자유롭게 말해요. 매 턴 발음·문법·유창성 점수와 고른 톤의 교정을 받고, 막히면 힌트 칩, 내 사진·주제로도 바로 시작해요."));

    var cards = el("div", { class: "tt-tutors" });
    TU().tutors.forEach(function (t) {
      var on = cfg.tutorId === t.id;
      var rec = S.get().tutor.tutors[t.id];
      cards.appendChild(el("button", {
        class: "tt-tutor is-" + t.tone + (on ? " is-active" : ""),
        type: "button", id: "ttTutor-" + t.id,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { UI.tutorCfg.tutorId = t.id; render(); } }
      }, [
        el("span", { class: "tt-avatar", text: t.emoji }),
        el("span", { class: "tt-tutor-copy" }, [
          el("b", { class: "tt-tutor-name", text: t.ko + " (" + t.name + ")" }),
          el("span", { class: "tt-tutor-role", text: t.role }),
          el("span", { class: "tt-tutor-desc", text: t.desc }),
          rec && rec.turns
            ? el("span", { class: "tt-tutor-stats", text: "말한 턴 " + rec.turns + " · 발음 " + rec.pron + " · 문법 " + rec.grammar + " · 유창성 " + rec.fluency })
            : null
        ])
      ]));
    });
    wrap.appendChild(cards);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "오늘의 주제" }),
      el("span", { class: "section-right", text: "3턴이면 충분해요" })
    ]));
    var chips = el("div", { class: "chips" });
    TU().topics.forEach(function (t) {
      var on = cfg.topicId === t.id;
      chips.appendChild(el("button", {
        class: "filter-chip" + (on ? " is-active" : ""), type: "button",
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { UI.tutorCfg.topicId = t.id; render(); } }
      }, [el("span", { text: t.emoji + " " + t.title })]));
    });
    wrap.appendChild(chips);

    var tutor = TU().tutorById(cfg.tutorId) || TU().tutors[0];
    var topic = TU().topicById(cfg.topicId) || TU().topics[0];

    // v23 — 교정 톤 · 한국어 설명 설정
    var p = tp();
    var toneNow = PK().toneById(p.tone);
    var setting = el("div", { class: "pk-settings" }, [
      el("div", { class: "pk-settings-head" }, [
        el("b", { class: "pk-settings-title", text: "교정 방식" }),
        el("span", { class: "pk-settings-now", text: toneNow.emoji + " " + toneNow.ko + " · " + toneNow.short })
      ]),
      pkToneRow("pkTone-", false),
      el("p", { class: "pk-settings-desc", text: toneNow.desc + " 점수는 같은 기준으로 매기고, 교정 설명의 양과 세기가 달라져요." }),
      pkKoBtn("pkKo")
    ]);
    wrap.appendChild(setting);
    wrap.appendChild(rnSettingCard());

    wrap.appendChild(el("button", {
      class: "btn btn-primary btn-wide", type: "button", id: "ttStart",
      on: { click: function () { startTutor(tutor.id, topic.id); } }
    }, ["「" + tutor.ko + "」와 '" + topic.title + "' 이야기 시작"]));

    // v23 — 내 사진·주제 즉석 회화
    wrap.appendChild(pkCustomCard());

    if (log.length) {
      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "최근 대화" }),
        el("span", { class: "section-right", text: "총 " + S.get().tutor.turns + "턴" })
      ]));
      var rows = el("div", { class: "tt-log" });
      log.slice(0, 3).forEach(function (e) {
        var t = TU().tutorById(e.tutor) || { ko: e.tutor };
        rows.appendChild(el("div", { class: "tt-log-row" }, [
          el("span", { class: "tt-log-who", text: t.ko }),
          el("span", { class: "tt-log-text", lang: "en", text: e.text }),
          el("span", { class: "tt-log-score", text: Math.round((e.pron + e.grammar + e.fluency) / 3) + "점" })
        ]));
      });
      wrap.appendChild(rows);
    }
    wrap.appendChild(el("p", { class: "speech-note", text: "🔊 아이폰 사파리·홈 화면 앱에서 소리가 나요. 마이크 인식이 안 되는 기기에서는 힌트 칩이나 직접 입력으로도 점수를 받을 수 있어요. 말풍선·교정 문장의 단어를 누르면 내 단어장(복습 큐)에 담겨요." }));
    return wrap;
  }

  function startTutor(tutorId, topicId) {
    var tutor = TU().tutorById(tutorId || (UI.tutorCfg && UI.tutorCfg.tutorId)) || TU().tutors[0];
    var topic = TU().topicById(topicId || (UI.tutorCfg && UI.tutorCfg.topicId)) || TU().topics[0];
    startTutorTopic(tutor, topic);
  }

  /** v23 — 기본 주제든 내 사진·주제로 만든 회화든 같은 흐름으로 시작합니다. */
  function startTutorTopic(tutor, topic) {
    if (!tutor || !topic) return;
    Speech.stop();
    OutRec.stop();
    v20StopRecog();
    v20ClearTimers();
    UI.tutorCfg = { tutorId: tutor.id, topicId: topic.id };
    var greet = topic.greet || tutor.greet;
    UI.tutor = {
      tutorId: tutor.id,
      topicId: topic.id,
      topic: topic,
      turn: 0,
      phase: "ask",
      log: [{ who: "tutor", text: greet.en, ko: greet.ko }],
      result: null,
      feedback: null,
      reveal: false,
      scores: [],
      rec: { status: "idle", sec: 0, transcript: "", mic: false, timer: null },
      input: ""
    };
    S.tutor.session(tutor.id);
    UI.view = "tutorTalk";
    render();
  }

  /** 진행 중인 세션의 주제 — 내 사진·주제 회화는 주제 객체를 그대로 씁니다. */
  function runTopic(run) {
    if (!run) return TU().topics[0];
    if (run.topic) return run.topic;
    return TU().topicById(run.topicId) || TU().topics[0];
  }

  function tutorAvg(scores) {
    if (!scores || !scores.length) return null;
    var sum = { pron: 0, grammar: 0, fluency: 0 };
    scores.forEach(function (s) { sum.pron += s.pron; sum.grammar += s.grammar; sum.fluency += s.fluency; });
    return {
      pron: Math.round(sum.pron / scores.length),
      grammar: Math.round(sum.grammar / scores.length),
      fluency: Math.round(sum.fluency / scores.length),
      total: Math.round((sum.pron + sum.grammar + sum.fluency) / (scores.length * 3))
    };
  }

  function viewTutorTalk() {
    var run = UI.tutor;
    var tutor = TU().tutorById(run.tutorId);
    var topic = runTopic(run);
    var p = tp();
    var showKo = !!p.ko || !!run.reveal;
    var saved = pkSavedSet();
    var wrap = el("div", { class: "view view-tutor-talk is-" + tutor.tone });

    wrap.appendChild(el("div", { class: "out-nav" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "ttBack",
        on: { click: function () { Speech.stop(); OutRec.stop(); v20StopRecog(); v20ClearTimers(); openTutor(); } }
      }, ["← 프리토크"]),
      el("span", { class: "out-nav-topic", text: tutor.emoji + " " + tutor.ko + " · " + PK().trunc(topic.title, 14) })
    ]));

    wrap.appendChild(el("div", { class: "tt-head" }, [
      el("span", { class: "tt-head-avatar", text: tutor.emoji }),
      el("div", { class: "tt-head-copy" }, [
        el("b", { class: "tt-head-name", text: tutor.name + " · " + tutor.ko }),
        el("span", { class: "tt-head-role", text: tutor.role + " · " + Math.min(run.turn + 1, topic.turns.length) + " / " + topic.turns.length + "턴" })
      ]),
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "ttGreet",
        on: { click: function () { Speech.speak(tutor.greet.en, "en-US", tutor.rate); } }
      }, [icon("speaker", "btn-ico"), "인사"])
    ]));

    // v23 — 대화 중에도 교정 톤과 한국어 설명을 그 자리에서 바꿉니다.
    wrap.appendChild(el("div", { class: "pk-talk-bar" }, [
      pkToneRow("pkTalkTone-", true),
      pkKoBtn("pkTalkKo")
    ]));

    if (topic.memo || topic.photo) {
      wrap.appendChild(el("div", { class: "pk-run-topic", id: "pkRunTopic" }, [
        topic.photo
          ? el("img", { class: "pk-run-photo", alt: "내가 올린 사진", src: topic.photo })
          : el("span", { class: "pk-run-emoji", text: topic.emoji }),
        el("div", { class: "pk-run-copy" }, [
          el("b", { class: "pk-run-title", text: topic.memo || "내 사진으로 하는 회화" }),
          el("span", {
            class: "pk-run-sub",
            text: (PK().sceneById(topic.sceneId) ? PK().sceneById(topic.sceneId).title + " 장면 · " : "") + tutor.ko + "와 3턴"
          })
        ])
      ]));
    }

    if (run.phase === "done") {
      wrap.appendChild(tutorReport(run, tutor, topic));
      return wrap;
    }

    var chat = el("div", { class: "tt-chat", id: "ttChat" });
    run.log.slice(-6).forEach(function (m) {
      chat.appendChild(el("div", { class: "tt-bubble is-" + m.who }, [
        m.who === "tutor" ? el("span", { class: "tt-bubble-avatar", text: tutor.emoji }) : null,
        el("div", { class: "tt-bubble-body" }, [
          el("p", { class: "tt-bubble-text", lang: "en" }, pkWordNodes(m.text, m.text, saved)),
          m.ko && showKo ? el("p", { class: "tt-bubble-ko", text: m.ko }) : null
        ])
      ]));
    });
    wrap.appendChild(chat);
    wrap.appendChild(el("p", { class: "pk-word-hint" }, [
      el("span", { text: "👆 영어 단어를 누르면 내 단어장에 담겨요 · 담은 단어 " }),
      el("b", { id: "pkWordCount", text: pkWordCount() + "개" })
    ]));

    var turn = topic.turns[run.turn];
    if (!turn) return wrap;

    if (run.phase === "ask") {
      wrap.appendChild(el("div", { class: "tt-question" }, [
        el("div", { class: "tt-q-top" }, [
          el("span", { class: "tt-q-label", text: "Q" + (run.turn + 1) + ". " + tutor.ko + "의 질문" }),
          el("button", {
            class: "btn btn-blue btn-small", type: "button", id: "ttAsk",
            on: { click: function () { Speech.speak(turn.q, "en-US", tutor.rate); } }
          }, [icon("speaker", "btn-ico"), "듣기"])
        ]),
        el("p", { class: "tt-q-en", lang: "en" }, pkWordNodes(turn.q, turn.q, saved)),
        showKo
          ? el("p", { class: "tt-q-ko", text: turn.ko })
          : el("button", {
            class: "btn btn-ghost btn-small pk-qko", type: "button", id: "pkQKo",
            on: { click: function () { run.reveal = true; render(); } }
          }, [icon("book", "btn-ico"), "뜻 보기"])
      ]));

      // v23 — 막혔을 때 누르는 답변 힌트 칩 (누르면 입력창으로, 그대로 보내기도 가능)
      var hints = PK().hintChips(turn, { max: 3 });
      var chipsRow = el("div", { class: "tt-chips", role: "group", "aria-label": "답변 힌트" });
      hints.forEach(function (h, ci) {
        chipsRow.appendChild(el("div", { class: "tt-chip-row" }, [
          el("button", {
            class: "tt-chip", type: "button", id: "ttChip-" + ci,
            on: { click: function () { tutorUseHint(h.hint); } }
          }, [el("span", { class: "tt-chip-ico", text: "💡" }), el("span", { lang: "en", text: h.hint })]),
          el("button", {
            class: "tt-chip-go", type: "button", id: "ttChipGo-" + ci,
            "aria-label": "이 답변 그대로 보내기",
            on: { click: function () { tutorSend(h.hint, "chip"); } }
          }, ["→"])
        ]));
      });
      wrap.appendChild(chipsRow);
      wrap.appendChild(el("p", { class: "tt-chips-label", text: "힌트를 누르면 입력창에 들어가요. 내 상황에 맞게 고쳐 말하거나 그대로 보내도 돼요." }));

      var rec = run.rec;
      var micRow = el("div", { class: "tt-mic-row" });
      if (rec.status === "recording" || rec.status === "timer") {
        micRow.appendChild(el("button", {
          class: "btn btn-rose btn-wide is-live", type: "button", id: "ttMicStop",
          on: { click: function () { OutRec.stop(); v20StopRecog(); if (run.rec.status === "timer") { if (run.rec.timer && typeof clearInterval === "function") clearInterval(run.rec.timer); run.rec.status = "ready"; render(); } } }
        }, ["● 녹음 중 " + Math.max(0, rec.sec || 0) + "초 / 15초 · 눌러서 끝내기"]));
        micRow.appendChild(el("p", { class: "tt-mic-note", id: "ttTimer", text: rec.status === "timer" ? "⏱ 5~15초 동안 대답해 보세요." : "대답이 끝나면 눌러 주세요. 15초에서 자동으로 멈춰요." }));
      } else {
        micRow.appendChild(el("button", {
          class: "btn btn-rose btn-wide", type: "button", id: "ttMic",
          on: { click: tutorMicStart }
        }, [icon("mic", "btn-ico"), "마이크로 5~15초 말하기"]));
        if (rec.status === "ready") {
          micRow.appendChild(el("p", { class: "tt-mic-note", text: rec.transcript ? "들린 말: “" + rec.transcript + "” — 아래 보내기를 누르면 채점해요." : "녹음은 됐지만 들린 말이 없어요. 직접 입력하거나 힌트를 골라 주세요." }));
        }
      }
      wrap.appendChild(micRow);

      var inputRow = el("div", { class: "tt-input-row" }, [
        el("input", {
          class: "tt-input", type: "text", id: "ttInput",
          placeholder: "영어로 직접 써 보기 (예: I went to the park.)",
          value: run.input || "",
          on: {
            input: function (ev) { run.input = ev.target.value; },
            keydown: function (ev) { if (ev && ev.key === "Enter") tutorSend(run.input, "type"); }
          }
        }),
        el("button", {
          class: "btn btn-primary btn-small", type: "button", id: "ttSend",
          on: { click: function () { tutorSend(run.input, "type"); } }
        }, ["보내기"])
      ]);
      wrap.appendChild(inputRow);
      return wrap;
    }

    var res = run.result;
    if (res) {
      var fb = run.feedback || PK().feedback(res, p.tone);
      var panel = el("div", { class: "tt-result" + (res.total >= 70 ? " is-good" : "") });
      panel.appendChild(el("div", { class: "tt-result-top" }, [
        el("b", { class: "tt-result-title", text: "이번 턴 점수" }),
        el("span", { class: "tt-result-total", text: res.total + "점" })
      ]));
      panel.appendChild(el("div", { class: "tt-axes" }, [
        v20Axis("발음", res.pron, 100, "들린 말이 또렷했는지"),
        v20Axis("문법", res.grammar, 100, "문장이 바른지"),
        v20Axis("유창성", res.fluency, 100, "말이 끊기지 않고 이어졌는지")
      ]));

      // v23 — 고른 톤의 교정. 대화 흐름을 끊지 않고 결과 칸에 조용히 붙습니다.
      var fbBox = el("div", { class: "pk-fb is-" + fb.tone.id, id: "pkFb" }, [
        el("div", { class: "pk-fb-head" }, [
          el("span", { class: "pk-fb-tone", text: fb.tone.emoji + " " + fb.tone.ko + " 교정" }),
          el("span", { class: "pk-fb-count", text: fb.lines.length + "가지" })
        ]),
        el("p", { class: "pk-fb-lead", text: fb.head })
      ]);
      var fbList = el("div", { class: "pk-fb-lines" });
      fb.lines.forEach(function (ln) {
        var row = el("div", { class: "pk-fb-line is-" + ln.kind }, [
          el("span", { class: "pk-fb-label", text: ln.label }),
          el("p", {
            class: "pk-fb-text" + (ln.kind === "way" ? " is-en" : ""),
            lang: ln.kind === "way" ? "en" : null
          }, ln.kind === "way" ? pkWordNodes(ln.text, ln.text, saved) : [ln.text])
        ]);
        if (ln.ko && showKo) row.appendChild(el("p", { class: "pk-fb-ko", text: ln.ko }));
        if (ln.why && showKo) row.appendChild(el("p", { class: "pk-fb-why", text: "왜? " + ln.why }));
        fbList.appendChild(row);
      });
      fbBox.appendChild(fbList);
      if (!showKo) {
        fbBox.appendChild(el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "pkFbKo",
          on: { click: function () { run.reveal = true; render(); } }
        }, ["🇰🇷 한국어 해석 보기"]));
      }
      if (rnMode() !== "native") panel.appendChild(fbBox);

      if (res.way) {
        panel.appendChild(el("div", { class: "tt-way" }, [
          el("p", { class: "tt-way-label", text: "💡 Better Way to Say · 이 질문에 더 자연스러운 답" }),
          el("p", { class: "tt-way-mine" }, [el("span", { text: "내 답: " }), el("span", { lang: "en" }, pkWordNodes(res.way.mine, res.way.mine, saved))]),
          el("p", { class: "tt-way-better" }, [el("span", { text: "추천 표현: " }), el("b", { lang: "en" }, pkWordNodes(res.way.better, res.way.better, saved))]),
          el("p", { class: "tt-way-why", text: res.way.why }),
          el("button", {
            class: "btn btn-blue btn-small", type: "button", id: "ttWayPlay",
            on: { click: function () { playText(res.way.better, "en-US", 0.95); } }
          }, [icon("speaker", "btn-ico"), "듣고 따라 말하기"])
        ]));
      }
      // v24 — 원어민식 업그레이드 카드 (문법 교정과 나란히 또는 단독)
      if (rnMode() !== "grammar") {
        var upCard = rnUpgradeCard(res.text, "rnTurnUp");
        if (upCard) panel.appendChild(upCard);
      }
      panel.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "ttNext",
        on: { click: tutorNext }
      }, [run.turn >= topic.turns.length - 1 ? "대화 마치고 리포트 보기" : "다음 턴 →"]));
      wrap.appendChild(panel);
    }
    return wrap;
  }

  /* ------------------------------------------------------------
   * v23 도우미 — 교정 톤 · 한국어 설명 · 힌트 칩 · 내 사진·주제 · 단어 담기
   * ------------------------------------------------------------ */

  function PK() { return global.KING_PRAKTIKA; }

  function tp() {
    try { return S.tutor.prefs(); } catch (e) { return { tone: "balanced", ko: true }; }
  }

  function pkSetTone(id) {
    if (!PK().toneById(id)) return;
    S.tutor.setPrefs({ tone: id });
    var run = UI.tutor;
    if (run && run.result) run.feedback = PK().feedback(run.result, id);
    render();
  }

  function pkSetKo(on) {
    S.tutor.setPrefs({ ko: !!on });
    var run = UI.tutor;
    if (run && on) run.reveal = false;
    render();
  }

  function pkToneRow(prefix, compact) {
    var p = tp();
    var row = el("div", { class: "pk-tones" + (compact ? " is-compact" : ""), role: "group", "aria-label": "교정 톤" });
    PK().tones.forEach(function (t) {
      var on = p.tone === t.id;
      row.appendChild(el("button", {
        class: "pk-tone is-" + t.id + (on ? " is-active" : ""),
        type: "button",
        id: prefix + t.id,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { pkSetTone(t.id); } }
      }, [
        el("span", { class: "pk-tone-emoji", text: t.emoji }),
        el("span", { class: "pk-tone-ko", text: t.ko }),
        compact ? null : el("span", { class: "pk-tone-en", text: t.en })
      ]));
    });
    return row;
  }

  function pkKoBtn(id) {
    var p = tp();
    return el("button", {
      class: "pk-ko" + (p.ko ? " is-on" : ""), type: "button", id: id,
      "aria-pressed": p.ko ? "true" : "false",
      on: { click: function () { pkSetKo(!p.ko); } }
    }, [
      el("span", { class: "pk-ko-flag", text: p.ko ? "가" : "EN" }),
      el("span", { class: "pk-ko-label", text: "한국어 설명" }),
      el("b", { class: "pk-ko-state", text: p.ko ? "ON" : "OFF" })
    ]);
  }

  function pkCustom() {
    if (!UI.tutorCustom) UI.tutorCustom = { memo: "", sceneId: "", photo: "", photoName: "", err: "" };
    return UI.tutorCustom;
  }

  function pkCustomCard() {
    var cur = pkCustom();
    var box = el("div", { class: "pk-custom", id: "pkCustom" });
    box.appendChild(el("div", { class: "pk-custom-head" }, [
      el("b", { class: "pk-custom-title", text: "내 사진·주제로 바로 말하기" }),
      el("span", { class: "pk-custom-sub", text: "메모 한 줄이나 사진을 올리면 그 주제로 3턴 회화를 시작해요" })
    ]));
    box.appendChild(el("input", {
      class: "pk-memo", type: "text", id: "pkMemo",
      placeholder: "짧은 주제나 메모 (예: 제주도 여행, 회사 발표, 카페 주문)",
      value: cur.memo || "",
      on: {
        input: function (ev) { cur.memo = String(ev.target.value || ""); },
        keydown: function (ev) { if (ev && ev.key === "Enter") pkStartCustom(); }
      }
    }));

    var scenes = el("div", { class: "pk-scenes", role: "group", "aria-label": "상황 사진" });
    PK().scenes.forEach(function (sc) {
      var on = cur.sceneId === sc.id;
      scenes.appendChild(el("button", {
        class: "pk-scene is-" + sc.tint + (on ? " is-active" : ""),
        type: "button",
        id: "pkScene-" + sc.id,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { cur.sceneId = on ? "" : sc.id; render(); } }
      }, [
        el("span", { class: "pk-scene-photo", text: sc.emoji }),
        el("span", { class: "pk-scene-title", text: sc.title })
      ]));
    });
    box.appendChild(scenes);

    var photoRow = el("div", { class: "pk-photo-row" }, [
      el("label", { class: "pk-photo-pick", for: "pkPhoto" }, [
        el("span", { class: "pk-photo-ico", text: "＋" }),
        el("span", { text: cur.photo ? "다른 사진" : "내 사진 올리기" })
      ]),
      el("input", {
        class: "pk-photo-input", type: "file", id: "pkPhoto", accept: "image/*",
        "aria-label": "내 사진 올리기",
        on: { change: pkPickPhoto }
      })
    ]);
    if (cur.photo) {
      photoRow.appendChild(el("div", { class: "pk-photo-prev" }, [
        el("img", { class: "pk-photo-img", alt: cur.photoName || "내가 올린 사진", src: cur.photo }),
        el("span", { class: "pk-photo-name", text: cur.photoName || "내 사진" }),
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "pkPhotoClear",
          on: { click: pkClearPhoto }
        }, ["빼기"])
      ]));
    }
    box.appendChild(photoRow);
    if (cur.err) box.appendChild(el("p", { class: "pk-photo-err", text: cur.err }));
    box.appendChild(el("p", { class: "pk-custom-note", text: "사진만 올리면 사진 속 장면을 영어로 묘사하는 회화로, 메모를 쓰면 그 낱말에 맞는 장면(카페·공항·회사·식당·여행·집·공부)으로 이어져요." }));
    box.appendChild(el("button", {
      class: "btn btn-blue btn-wide", type: "button", id: "pkStart",
      on: { click: pkStartCustom }
    }, ["이 주제·사진으로 대화 시작"]));
    return box;
  }

  function pkPickPhoto(ev) {
    var cur = pkCustom();
    var input = ev && ev.target;
    var file = input && input.files && input.files[0];
    if (!file) return;
    if (file.type && String(file.type).indexOf("image/") !== 0) {
      cur.err = "사진 파일(jpg·png)만 올릴 수 있어요.";
      render();
      return;
    }
    if (typeof global.FileReader === "undefined") {
      cur.err = "이 브라우저에서는 사진을 읽지 못해요.";
      render();
      return;
    }
    try {
      var reader = new global.FileReader();
      reader.onload = function () {
        cur.photo = String(reader.result || "");
        cur.photoName = String(file.name || "내 사진");
        cur.err = "";
        cur.sceneId = "";
        render();
      };
      reader.onerror = function () {
        cur.err = "사진을 읽지 못했어요. 다른 사진으로 해 보세요.";
        render();
      };
      reader.readAsDataURL(file);
    } catch (e) {
      cur.err = "사진을 읽지 못했어요.";
      render();
    }
  }

  function pkClearPhoto() {
    var cur = pkCustom();
    cur.photo = "";
    cur.photoName = "";
    render();
  }

  function pkStartCustom() {
    var cur = pkCustom();
    var topic = PK().buildCustom({ memo: cur.memo, sceneId: cur.sceneId, photo: cur.photo });
    if (!topic) {
      toast("짧은 주제를 쓰거나 사진·상황을 골라 주세요.");
      return;
    }
    var tutor = TU().tutorById(UI.tutorCfg.tutorId) || TU().tutors[0];
    startTutorTopic(tutor, topic);
  }

  /** 힌트 칩을 누르면 입력창에 넣고 그 자리에서 고쳐 쓸 수 있게 합니다. */
  function tutorUseHint(text) {
    var run = UI.tutor;
    if (!run || run.phase !== "ask") return;
    run.input = String(text || "");
    render();
    var input = document.getElementById("ttInput");
    if (input) {
      try {
        input.focus();
        if (input.setSelectionRange) input.setSelectionRange(run.input.length, run.input.length);
      } catch (e) { /* noop */ }
    }
    toast("힌트를 입력창에 넣었어요. 내 상황에 맞게 고쳐 보세요.");
  }

  function pkWordCount() {
    return S.sip.items("en").filter(function (w) { return w && w.id && w.id.indexOf("tt-word-") === 0; }).length;
  }

  function pkSavedSet() {
    var out = {};
    S.sip.items("en").forEach(function (w) {
      if (w && w.id && w.id.indexOf("tt-word-") === 0) out[w.id.slice(8)] = 1;
    });
    return out;
  }

  function pkWordNodes(text, sentence, saved) {
    var M = PK();
    if (!M || !M.tokenize) return [String(text || "")];
    var nodes = [];
    M.tokenize(text).forEach(function (tok) {
      if (!tok.word) { nodes.push(tok.text); return; }
      var info = M.wordInfo(tok.text);
      var base = info ? info.base : "";
      var done = base && saved && saved[base];
      var node = el("span", {
        class: "tt-word" + (done ? " is-saved" : ""),
        role: "button",
        tabindex: "0",
        dataset: base ? { word: base } : null,
        title: info ? "눌러서 내 단어장에 담기 · " + info.ko : "눌러서 내 단어장에 담기"
      }, [tok.text]);
      node.addEventListener("click", function () { pkTapWord(tok.text, sentence, info, node); });
      node.addEventListener("keydown", function (ev) {
        if (ev && (ev.key === "Enter" || ev.key === " ")) {
          ev.preventDefault();
          pkTapWord(tok.text, sentence, info, node);
        }
      });
      nodes.push(node);
    });
    return nodes;
  }

  function pkTapWord(word, sentence, info, node) {
    var M = PK();
    if (!M) return "";
    if (!info) {
      toast("‘" + word + "’는 아직 사전에 없어요. 문장 표현은 복습 큐에 담겼어요.");
      return "none";
    }
    var item = M.wordItem(word, sentence);
    if (!item) return "none";
    var had = S.sip.items("en").some(function (w) { return w.id === item.id; });
    if (had) {
      if (node && node.classList) node.classList.add("is-saved");
      toast("‘" + item.answer + "’ — 이미 내 단어장에 있어요.");
      return "had";
    }
    if (!S.sip.add(item)) {
      toast("단어장에 담지 못했어요. 다시 눌러 주세요.");
      return "fail";
    }
    beep("correct");
    toast("‘" + item.answer + "’ — 내 단어장에 담았어요 ✓");
    try {
      if (node && node.classList) node.classList.add("is-saved");
      var list = document.querySelectorAll ? document.querySelectorAll('.tt-word[data-word="' + item.answer + '"]') : [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].classList) list[i].classList.add("is-saved");
      }
      var cnt = document.getElementById("pkWordCount");
      if (cnt) cnt.textContent = pkWordCount() + "개";
    } catch (e) { /* 다음 화면에서도 배지는 유지돼요 */ }
    return "saved";
  }

  function tutorMicStart() {
    var run = UI.tutor;
    if (!run || run.phase !== "ask") return;
    Speech.stop();
    OutRec.stop();
    v20StopRecog();
    run.rec = { status: "recording", sec: 0, transcript: "", mic: OutRec.supported(), timer: null };
    if (!OutRec.supported()) {
      run.rec.status = "timer";
      if (typeof setInterval === "function") {
        run.rec.timer = setInterval(function () {
          run.rec.sec = Math.min(15, run.rec.sec + 1);
          var node = v20Nodes["ttTimer"];
          if (node) node.textContent = "⏱ " + run.rec.sec + "초 / 15초 · 끝나면 눌러서 끝내기";
          if (run.rec.sec >= 15) {
            clearInterval(run.rec.timer);
            run.rec.timer = null;
            run.rec.status = "ready";
            render();
          }
        }, 1000);
      }
      render();
      toast("이 브라우저는 녹음을 지원하지 않아요. 추천 답변을 고르거나 직접 입력해 주세요.");
      return;
    }
    v20Listen("en-US", function (t) { run.rec.transcript = t; });
    OutRec.start(15, function (sec) {
      run.rec.sec = sec;
      var node = v20Nodes["ttTimer"];
      if (node) node.textContent = "● 녹음 중 " + sec + "초 / 15초";
    }, function (state) {
      if (state.status === "recording") return;
      run.rec.status = "ready";
      if (state.status === "ready") {
        run.rec.mic = true;
        run.rec.sec = Math.max(run.rec.sec, 5);
      }
      render();
      if (state.status === "ready" && run.rec.transcript) tutorSend(run.rec.transcript, "mic");
    });
    render();
  }

  function tutorSend(text, source) {
    var run = UI.tutor;
    if (!run || run.phase !== "ask") return;
    var topic = runTopic(run);
    var turn = topic.turns[run.turn];
    var tutor = TU().tutorById(run.tutorId);
    var tone = tp().tone;
    var value = String(text || "").trim();
    if (!value) {
      toast("한 문장 말하거나 힌트를 골라 주세요.");
      return;
    }
    var res = TU().scoreTurn({
      text: value,
      transcript: source === "mic" ? (run.rec.transcript || value) : "",
      seconds: run.rec.sec || 0,
      mic: source === "mic" && !!run.rec.mic,
      model: turn.better.en,
      better: turn.better
    });
    S.tutor.record(tutor.id, topic.id, res);
    run.scores.push({ pron: res.pron, grammar: res.grammar, fluency: res.fluency, text: value, better: turn.better });
    run.log.push({ who: "me", text: value });
    var isLast = run.turn >= topic.turns.length - 1;
    if (isLast) {
      run.log.push({ who: "tutor", text: tutor.bye.en, ko: tutor.bye.ko });
    } else {
      // v23 — 교정 톤에 따라 튜터 반응의 세기도 달라집니다.
      var reply = TU().reaction(tutor, run.turn, PK().reactionKind(tone, res.total));
      run.log.push({ who: "tutor", text: reply });
    }
    run.result = res;
    run.feedback = PK().feedback(res, tone);
    run.phase = "result";
    run.input = "";
    run.rec = { status: "idle", sec: 0, transcript: "", mic: false, timer: null };
    var sip = TU().sipItem(tutor, topic, run.turn, turn);
    if (sip) S.sip.add(sip);
    beep(res.total >= 70 ? "correct" : "wrong");
    Speech.speak(isLast ? tutor.bye.en : run.log[run.log.length - 1].text, "en-US", tutor.rate);
    render();
  }

  function tutorNext() {
    var run = UI.tutor;
    if (!run) return;
    var topic = runTopic(run);
    var tutor = TU().tutorById(run.tutorId);
    if (run.turn >= topic.turns.length - 1) {
      run.phase = "done";
      run.avg = tutorAvg(run.scores);
      run.feedback = null;
      S.addXp(10);
      if (!run.cafpId) {
        var rep = RN().analyze({ turns: run.scores || [], mode: "tutor", title: (tutor.ko + " · " + topic.title) });
        var saved = S.ringle.addReport(rep);
        run.cafpId = saved ? saved.id : "";
      }
      render();
      return;
    }
    run.turn += 1;
    run.phase = "ask";
    run.result = null;
    run.feedback = null;
    run.input = "";
    run.reveal = false;
    render();
  }

  function tutorReport(run, tutor, topic) {
    var p = tp();
    var toneNow = PK().toneById(p.tone);
    var box = el("div", { class: "tt-report", id: "ttReport" });
    var avg = run.avg || tutorAvg(run.scores) || { pron: 0, grammar: 0, fluency: 0, total: 0 };
    box.appendChild(el("div", { class: "tt-report-head" }, [
      el("span", { class: "tt-report-avatar", text: tutor.emoji }),
      el("div", {}, [
        el("b", { class: "tt-report-title", text: tutor.ko + "와의 대화 완료" }),
        el("span", { class: "tt-report-sub", text: "3턴 · 평균 " + avg.total + "점 · +10 XP · 표현은 복습 큐에 담았어요" })
      ])
    ]));
    box.appendChild(el("div", { class: "tt-axes" }, [
      v20Axis("발음", avg.pron, 100, "3턴 평균"),
      v20Axis("문법", avg.grammar, 100, "3턴 평균"),
      v20Axis("유창성", avg.fluency, 100, "3턴 평균")
    ]));

    if (topic.memo || topic.photo) {
      box.appendChild(el("div", { class: "pk-run-topic is-report" }, [
        topic.photo
          ? el("img", { class: "pk-run-photo", alt: "내가 올린 사진", src: topic.photo })
          : el("span", { class: "pk-run-emoji", text: topic.emoji }),
        el("div", { class: "pk-run-copy" }, [
          el("b", { class: "pk-run-title", text: topic.memo || "내 사진으로 하는 회화" }),
          el("span", { class: "pk-run-sub", text: "내 주제로 한 3턴 회화" })
        ])
      ]));
    }

    box.appendChild(el("div", { class: "pk-report-tone" }, [
      el("span", { class: "pk-report-tone-label", text: "교정 방식" }),
      el("b", { class: "pk-report-tone-now", text: toneNow.emoji + " " + toneNow.ko + " · " + toneNow.short }),
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "pkReportTone",
        on: { click: function () { openTutor(); } }
      }, ["바꾸기"])
    ]));
    box.appendChild(el("p", { class: "pk-report-word", id: "pkReportWord" }, [
      el("span", { text: "👆 내 단어장에 담은 단어 " }),
      el("b", { id: "pkWordCount", text: pkWordCount() + "개" }),
      el("span", { text: " · 단어를 누르면 복습 때 다시 만나요" })
    ]));

    var list = el("div", { class: "tt-report-ways" });
    run.scores.forEach(function (s, i) {
      list.appendChild(el("div", { class: "tt-report-way" }, [
        el("p", { class: "tt-report-mine" }, [el("span", { text: (i + 1) + "턴 내 답: " }), el("span", { lang: "en", text: s.text })]),
        el("p", { class: "tt-report-better" }, [el("span", { text: "추천 표현: " }), el("b", { lang: "en" }, pkWordNodes(s.better.en, s.better.en, pkSavedSet()))]),
        el("p", { class: "tt-report-why", text: s.better.why })
      ]));
    });
    box.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "오늘 배운 표현" }),
      el("span", { class: "section-right", text: run.scores.length + "개" })
    ]));
    box.appendChild(list);

    box.appendChild(el("div", { class: "biz-actions" }, [
      el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "ttAgain",
        on: { click: function () { startTutorTopic(tutor, topic); } }
      }, ["같은 튜터·주제로 다시 말하기"]),
      el("button", {
        class: "btn btn-ghost btn-wide", type: "button", id: "ttOther",
        on: { click: openTutor }
      }, ["다른 튜터·주제 고르기"])
    ]));
    box.appendChild(rnCafpPreview(run));
    return box;
  }

  /* ============================================================
   * v24 — 링글(Ringle)식 CAFP 진단 · 패러프레이징 · 브리핑 토론 · 3초 스피드 입트기
   * ============================================================ */

  function RN() { return global.KING_RINGLE; }
  function SU() { return global.KING_SPEAKUP; }

  var RN_MODES = [
    { id: "grammar", ko: "문법 교정", emoji: "🎯", desc: "틀린 문법만 정확하게" },
    { id: "native", ko: "원어민식 업그레이드", emoji: "💎", desc: "더 세련된 표현으로" },
    { id: "both", ko: "둘 다 보기", emoji: "👀", desc: "나란히 비교" }
  ];

  function rnMode() {
    try {
      var p = S.ringle.prefs();
      return p && p.mode ? p.mode : "both";
    } catch (e) { return "both"; }
  }

  function rnSetMode(mode) {
    S.ringle.setPrefs({ mode: mode });
    render();
  }

  function rnModeRow(prefix) {
    var cur = rnMode();
    var row = el("div", { class: "rn-modes", role: "group", "aria-label": "교정 모드" });
    RN_MODES.forEach(function (m) {
      var on = cur === m.id;
      row.appendChild(el("button", {
        class: "rn-mode is-" + m.id + (on ? " is-active" : ""),
        type: "button", id: prefix + m.id,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { rnSetMode(m.id); } }
      }, [
        el("span", { class: "rn-mode-emoji", text: m.emoji }),
        el("span", { class: "rn-mode-ko", text: m.ko }),
        el("span", { class: "rn-mode-desc", text: m.desc })
      ]));
    });
    return row;
  }

  function rnSettingCard() {
    var now = rnMode();
    var label = now === "grammar" ? "🎯 문법 교정만" : now === "native" ? "💎 원어민식 업그레이드만" : "👀 문법 + 원어민식 둘 다";
    return el("div", { class: "rn-setting", id: "rnSetting" }, [
      el("div", { class: "rn-setting-head" }, [
        el("b", { class: "rn-setting-title", text: "💎 링글식 교정 방식" }),
        el("span", { class: "rn-setting-now", text: label })
      ]),
      rnModeRow("rnMode-"),
      el("p", { class: "rn-setting-desc", text: "대화 중에도 바꿀 수 있어요. 문법 교정은 틀린 곳을 바로잡고, 원어민식 업그레이드는 같은 뜻을 더 세련되게 바꿔 줍니다." })
    ]);
  }

  function rnLevelText(level) {
    return "Ringle Level " + (Math.round(Number(level) * 10) / 10).toFixed(1);
  }

  function rnGradeChip(label, value, sub, tone) {
    return el("div", { class: "rn-grade is-" + (tone || "blue") }, [
      el("span", { class: "rn-grade-label", text: label }),
      el("b", { class: "rn-grade-value", text: value }),
      sub ? el("span", { class: "rn-grade-sub", text: sub }) : null
    ]);
  }

  function rnGradeChips(grades) {
    var g = grades || {};
    var opic = (g.opic && g.opic.grade) || "—";
    var opicRange = (g.opic && g.opic.range) || "";
    var toeic = (g.toeic && g.toeic.grade) || "—";
    return el("div", { class: "rn-grades" }, [
      rnGradeChip("예상 OPIc", opic, opicRange && opicRange !== opic ? opicRange : "", "blue"),
      rnGradeChip("예상 토익스피킹", toeic + "급", "1~8급 중", "green")
    ]);
  }

  /** CAFP 4각 레이더 (SVG) */
  function rnRadar(areas) {
    var cx = 50, cy = 50, r = 36;
    function pt(i, ratio) {
      var a = -Math.PI / 2 + i * Math.PI / 2;
      return [cx + Math.cos(a) * r * ratio, cy + Math.sin(a) * r * ratio];
    }
    function poly(ratio) {
      return [0, 1, 2, 3].map(function (i) {
        var p = pt(i, ratio);
        return p[0].toFixed(1) + "," + p[1].toFixed(1);
      }).join(" ");
    }
    var svg = '<svg viewBox="0 0 100 100" class="rn-radar-svg" aria-hidden="true">';
    [0.34, 0.67, 1].forEach(function (k) {
      svg += '<polygon points="' + poly(k) + '" fill="none" stroke="#e3e8ee" stroke-width="1"/>';
    });
    [0, 1, 2, 3].forEach(function (i) {
      var e = pt(i, 1);
      svg += '<line x1="50" y1="50" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '" stroke="#eceff3" stroke-width="1"/>';
    });
    var pts = (areas || []).map(function (a, i) {
      var p = pt(i, Math.max(0.04, (Number(a.score) || 0) / 100));
      return p[0].toFixed(1) + "," + p[1].toFixed(1);
    }).join(" ");
    svg += '<polygon points="' + pts + '" fill="rgba(124,92,255,.22)" stroke="#7c5cff" stroke-width="2"/>';
    (areas || []).forEach(function (a, i) {
      var p = pt(i, Math.max(0.06, (Number(a.score) || 0) / 100));
      svg += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.2" fill="#7c5cff"/>';
    });
    (areas || []).forEach(function (a, i) {
      var p = pt(i, 1.22);
      svg += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 2.6).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#7c8593">' + a.id + '</text>';
    });
    svg += "</svg>";
    return el("div", { class: "rn-radar", html: svg });
  }

  function rnAreaBars(areas) {
    var wrap = el("div", { class: "rn-areas" });
    (areas || []).forEach(function (a) {
      var note = (a.estimated ? "텍스트 입력 · 추정 " : "") + "레벨 " + a.level;
      wrap.appendChild(el("div", { class: "rn-area is-" + (a.tint || "violet") }, [
        el("div", { class: "rn-area-top" }, [
          el("span", { class: "rn-area-name" }, [
            el("b", { text: a.emoji + " " + a.id + " " + a.ko }),
            el("span", { class: "rn-area-en", text: a.en || "" })
          ]),
          el("span", { class: "rn-area-score", text: a.score + "점" })
        ]),
        bar(a.score, a.score >= 80 ? "green" : a.score >= 60 ? "blue" : "orange"),
        el("span", { class: "rn-area-note", text: note })
      ]));
    });
    return wrap;
  }

  function rnTipCards(tips) {
    var wrap = el("div", { class: "rn-tips" });
    (tips || []).forEach(function (t, i) {
      wrap.appendChild(el("div", { class: "rn-tip" }, [
        el("span", { class: "rn-tip-rank", text: String(i + 1) }),
        el("div", { class: "rn-tip-copy" }, [
          el("b", { class: "rn-tip-title", text: t.emoji + " " + t.title }),
          el("p", { class: "rn-tip-text", text: t.text })
        ])
      ]));
    });
    return wrap;
  }

  /** 원어민식 업그레이드 카드 — 대화 결과·리포트·비교 화면에서 함께 씁니다. */
  function rnUpgradeCard(text, prefix, opts) {
    var up = RN().upgrade(text);
    if (!up) return null;
    var o = opts || {};
    var saved = pkSavedSet();
    var box = el("div", { class: "rn-up", id: prefix + "Box" }, [
      el("div", { class: "rn-up-head" }, [
        el("span", { class: "rn-up-label", text: "💎 원어민이 더 세련되게 말한다면" }),
        el("span", { class: "rn-up-src", text: up.source === "phrase" ? "통문장" : up.source === "rules" ? "표현 교체" : "자연스러움" })
      ]),
      el("p", { class: "rn-up-mine" }, [el("span", { text: "내가 한 말: " }), el("span", { lang: "en", text: up.mine })]),
      el("p", { class: "rn-up-better" }, [el("span", { text: "원어민식: " }), el("b", { lang: "en" }, pkWordNodes(up.text, up.text, saved))]),
      up.ko ? el("p", { class: "rn-up-ko", text: up.ko }) : null,
      up.note ? el("p", { class: "rn-up-note", text: up.note }) : null
    ]);
    if (up.changes && up.changes.length) {
      var list = el("div", { class: "rn-up-changes" });
      up.changes.forEach(function (c) {
        list.appendChild(el("div", { class: "rn-up-change" }, [
          el("p", { class: "rn-up-pair" }, [
            el("span", { class: "rn-up-from", lang: "en", text: c.mine }),
            el("span", { class: "rn-up-arrow", text: "→" }),
            el("b", { class: "rn-up-to", lang: "en", text: c.better })
          ]),
          c.ko ? el("span", { class: "rn-up-ko2", text: c.ko }) : null,
          c.why ? el("p", { class: "rn-up-why", text: c.why }) : null
        ]));
      });
      box.appendChild(list);
    }
    box.appendChild(el("div", { class: "rn-up-actions" }, [
      el("button", {
        class: "btn btn-blue btn-small", type: "button", id: prefix + "Play",
        on: { click: function () { playText(up.text, "en-US", 0.95); } }
      }, [icon("speaker", "btn-ico"), "듣기"]),
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: prefix + "Save",
        on: { click: function () { rnSavePara(up, text); } }
      }, ["＋ 복습 큐에 담기"])
    ]));
    if (o.showGrammar) {
      var g = RN().grammarFix(text);
      var gbox = el("div", { class: "rn-g", id: prefix + "Grammar" }, [
        el("div", { class: "rn-g-head" }, [
          el("span", { class: "rn-g-label", text: "🎯 문법 교정" }),
          el("span", { class: "rn-g-count", text: g.notes.length ? g.notes.length + "가지" : "고칠 곳 없음" })
        ]),
        el("p", { class: "rn-g-text" }, [el("b", { lang: "en", text: g.text })]),
        g.notes.length ? el("div", { class: "rn-g-notes" }, g.notes.map(function (n) {
          return el("p", { class: "rn-g-note is-" + n.kind, text: (n.kind === "fix" ? "고침 · " : "짚기 · ") + n.ko });
        })) : el("p", { class: "rn-g-ok", text: "문법은 깔끔해요. 그대로 써도 됩니다." })
      ]);
      return el("div", { class: "rn-up-stack" }, [gbox, box]);
    }
    return box;
  }

  /** 패러프레이징 노트(복습 큐)에 담기 */
  function rnSavePara(up, sourceText) {
    if (!up || !up.text) return;
    var choices = [up.text];
    RN().PHRASES.forEach(function (p) {
      if (choices.length < 4 && p.native !== up.text) choices.push(p.native);
    });
    var mine = up.mine || sourceText || "";
    if (mine && choices.indexOf(mine) < 0 && choices.length < 5) choices.push(mine);
    var id = "rn-para-" + String(up.text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 46);
    var change = (up.changes && up.changes[0]) || null;
    var item = {
      id: id,
      lang: "en",
      source: "ringle",
      kind: "native",
      ask: "뜻에 맞는 원어민식 표현을 고르세요",
      prompt: up.ko || ("내가 한 말: " + mine),
      sub: up.ko ? ("내가 한 말: " + mine) : (change ? change.why : ""),
      answer: up.text,
      choices: choices,
      reading: "",
      note: change ? change.why : "",
      speak: up.text,
      unitNo: 0
    };
    var saved = S.sip.add(item);
    if (saved) {
      S.addXp(2);
      toast("복습 큐에 담았어요 · " + RN().trunc(up.text, 36));
    } else {
      toast("이미 담겨 있어요. 복습 때 다시 만나요.");
    }
    render();
  }

  /* ---------- 링글 홈 ---------- */

  function openRingle() {
    Speech.stop();
    VoiceRec.stop();
    OutRec.stop();
    v20StopRecog();
    v20ClearTimers();
    UI.view = "ringle";
    render();
  }

  function viewRingle() {
    var last = S.ringle.last();
    var reports = S.ringle.reports();
    var wrap = el("div", { class: "view view-ringle" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("💎 링글식 진단", "프리토크·브리핑 토론에서 말한 문장을 CAFP 4영역(복잡성·정확성·유창성·발음)으로 재고, 예상 OPIc·토익스피킹 등급과 가장 급한 개선 포인트 3가지를 알려 줘요."));

    var stats = S.ringle.speakStats();
    var card = el("div", { class: "card rn-home-card" });
    if (last) {
      card.appendChild(el("div", { class: "rn-home-top" }, [
        rnRadar(last.areas),
        el("div", { class: "rn-home-copy" }, [
          el("span", { class: "rn-home-label", text: "내 CAFP 진단" }),
          el("b", { class: "rn-home-level", id: "rnHomeLevel", text: rnLevelText(last.level) }),
          el("span", { class: "rn-home-date", text: last.at + " · " + (last.title || "프리토크") }),
          el("span", { class: "rn-home-grades", text: "OPIc " + ((last.grades && last.grades.opic && last.grades.opic.grade) || "—") + " · 토스 " + ((last.grades && last.grades.toeic && last.grades.toeic.grade) || "—") + "급" })
        ])
      ]));
      card.appendChild(rnAreaBars(last.areas));
      card.appendChild(rnGradeChips(last.grades));
      card.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "rnHomeReport",
        on: { click: function () { openRingleReport(last.id); } }
      }, ["내 CAFP 리포트 자세히 보기"]));
    } else {
      card.appendChild(el("p", { class: "rn-empty-title", text: "아직 진단 기록이 없어요" }));
      card.appendChild(el("p", { class: "rn-empty-text", text: "프리토크 3턴이나 브리핑 토론 3문항을 마치면 CAFP 점수와 예상 등급이 자동으로 나옵니다. 3분이면 충분해요." }));
    }
    wrap.appendChild(card);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "오늘의 진단 코스" }),
      el("span", { class: "section-right", text: "3분 · 3턴" })
    ]));
    var acts = el("div", { class: "rn-acts" });
    acts.appendChild(el("button", {
      class: "rn-act is-violet", type: "button", id: "rnStartTutor",
      on: { click: function () { openTutor(); } }
    }, [
      el("span", { class: "rn-act-emoji", text: "🎙" }),
      el("span", { class: "rn-act-copy" }, [
        el("b", { text: "프리토크로 CAFP 진단" }),
        el("span", { text: "AI 튜터와 3턴 말하면 끝나고 리포트가 나와요" })
      ]),
      el("span", { class: "rn-act-go", text: "→" })
    ]));
    acts.appendChild(el("button", {
      class: "rn-act is-blue", type: "button", id: "rnStartBrief",
      on: { click: openBriefing }
    }, [
      el("span", { class: "rn-act-emoji", text: "📰" }),
      el("span", { class: "rn-act-copy" }, [
        el("b", { text: "링글식 브리핑 토론" }),
        el("span", { text: "아티클 " + RN().BRIEFS.length + "편 · 핵심 어휘 → 질문 3개 토론" })
      ]),
      el("span", { class: "rn-act-go", text: "→" })
    ]));
    acts.appendChild(el("button", {
      class: "rn-act is-orange", type: "button", id: "rnStartSpeak",
      on: { click: openSpeakUp }
    }, [
      el("span", { class: "rn-act-emoji", text: "⚡" }),
      el("span", { class: "rn-act-copy" }, [
        el("b", { text: "3초 스피드 입트기" }),
        el("span", { text: SU().ITEMS.length + "문장 · 한국어 → 3초 → 원어민 답" + (stats.runs ? " · " + stats.runs + "회 완주" : "") })
      ]),
      el("span", { class: "rn-act-go", text: "→" })
    ]));
    acts.appendChild(el("button", {
      class: "rn-act is-green", type: "button", id: "rnStartPara",
      on: { click: openRinglePara }
    }, [
      el("span", { class: "rn-act-emoji", text: "💬" }),
      el("span", { class: "rn-act-copy" }, [
        el("b", { text: "패러프레이징 노트" }),
        el("span", { text: "내 문장을 문법 교정과 원어민식 업그레이드로 나란히" })
      ]),
      el("span", { class: "rn-act-go", text: "→" })
    ]));
    wrap.appendChild(acts);

    if (reports.length > 1) {
      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "진단 기록" }),
        el("span", { class: "section-right", text: reports.length + "회" })
      ]));
      var rows = el("div", { class: "rn-history" });
      reports.slice(0, 8).forEach(function (r) {
        rows.appendChild(el("button", {
          class: "rn-history-row", type: "button", id: "rnReport-" + r.id,
          on: { click: function () { openRingleReport(r.id); } }
        }, [
          el("span", { class: "rn-history-date", text: r.at }),
          el("span", { class: "rn-history-title", text: r.title || "CAFP 진단" }),
          el("b", { class: "rn-history-level", text: "Lv " + r.level }),
          icon("chevron", "rn-history-chev")
        ]));
      });
      wrap.appendChild(rows);
    }

    wrap.appendChild(el("p", { class: "speech-note", text: "💎 링글(Ringle)의 진단 방식을 옮긴 학습용 추정치예요. 실제 OPIc·토익스피킹 성적과는 다를 수 있어요. 마이크로 말하면 발음·리듬까지, 텍스트로 답하면 나머지 3영역을 재고 발음은 추정값으로 표시해요." }));
    return wrap;
  }

  /* ---------- CAFP 리포트 ---------- */

  function openRingleReport(id) {
    var rep = id ? S.ringle.report(id) : null;
    if (!rep) {
      var run = UI.tutor;
      if (run && run.cafpId) rep = S.ringle.report(run.cafpId);
    }
    if (!rep) rep = S.ringle.last();
    if (!rep) {
      openRingle();
      return;
    }
    UI.ringleReportId = rep.id;
    UI.view = "ringleReport";
    render();
  }

  function viewRingleReport() {
    var rep = S.ringle.report(UI.ringleReportId) || S.ringle.last();
    if (!rep) return viewRingle();
    var wrap = el("div", { class: "view view-ringle-report" });
    wrap.appendChild(el("button", {
      class: "back-link", type: "button",
      on: { click: function () { openRingle(); } }
    }, [icon("back", "back-ico"), el("span", { text: "링글 진단" })]));

    wrap.appendChild(el("div", { class: "view-head" }, [
      el("h1", { class: "view-title", text: "💎 CAFP 리포트" }),
      el("p", { class: "view-sub", text: (rep.at || "") + " · " + (rep.title || "프리토크") })
    ]));

    wrap.appendChild(el("section", { class: "card rn-hero", id: "rnReportHero" }, [
      el("div", { class: "rn-hero-top" }, [
        rnRadar(rep.areas),
        el("div", { class: "rn-hero-copy" }, [
          el("span", { class: "rn-hero-label", text: "종합 레벨" }),
          el("b", { class: "rn-hero-level", id: "rnReportLevel", text: rnLevelText(rep.level) }),
          el("span", { class: "rn-hero-band", text: (function () {
            var bd = rep.band || RN().bandOf(rep.level);
            return bd.ko + " · " + bd.en;
          })() }),
          el("span", { class: "rn-hero-score", text: "CAFP 종합 " + rep.overall + "점" })
        ])
      ]),
      rnGradeChips(rep.grades),
      rep.grades && rep.grades.note ? el("p", { class: "rn-grade-note", text: "※ " + rep.grades.note }) : null
    ]));

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "4대 정량 진단" }),
      el("span", { class: "section-right", text: "C · A · F · P" })
    ]));
    wrap.appendChild(el("div", { class: "card rn-areas-card" }, [rnAreaBars(rep.areas)]));

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "Ringle's Tip" }),
      el("span", { class: "section-right", text: "가장 급한 3가지" })
    ]));
    wrap.appendChild(rnTipCards(rep.tips));

    if (rep.turns && rep.turns.length) {
      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "내 문장 → 원어민식 표현" }),
        el("span", { class: "section-right", text: rep.turns.length + "문장" })
      ]));
      var list = el("div", { class: "rn-turns" });
      rep.turns.forEach(function (t, i) {
        if (!t.text) return;
        var up = RN().upgrade(t.text);
        var g = RN().grammarFix(t.text);
        list.appendChild(el("div", { class: "rn-turn" }, [
          el("div", { class: "rn-turn-head" }, [
            el("span", { class: "rn-turn-no", text: "Q" + (i + 1) }),
            t.better && t.better.en
              ? el("span", { class: "rn-turn-model", text: "추천 답: " + RN().trunc(t.better.en, 60) })
              : null
          ]),
          el("p", { class: "rn-turn-mine" }, [el("span", { text: "내 답: " }), el("span", { lang: "en", text: t.text })]),
          el("div", { class: "rn-turn-pair" }, [
            el("div", { class: "rn-turn-col is-g" }, [
              el("span", { class: "rn-turn-col-label", text: "🎯 문법 교정" }),
              el("p", { class: "rn-turn-col-text", lang: "en", text: g.text }),
              g.notes.length ? el("p", { class: "rn-turn-col-note", text: g.notes[0].ko }) : null
            ]),
            el("div", { class: "rn-turn-col is-n" }, [
              el("span", { class: "rn-turn-col-label", text: "💎 원어민식" }),
              el("p", { class: "rn-turn-col-text", lang: "en", text: up ? up.text : t.text }),
              up && up.changes.length ? el("p", { class: "rn-turn-col-note", text: up.changes[0].why }) : null
            ])
          ]),
          up ? el("button", {
            class: "btn btn-ghost btn-tiny", type: "button",
            on: { click: function () { rnSavePara(up, t.text); } }
          }, ["＋ 이 표현 복습 큐에 담기"]) : null
        ]));
      });
      wrap.appendChild(list);
    }

    wrap.appendChild(el("div", { class: "rn-report-actions" }, [
      el("button", { class: "btn btn-primary btn-small", type: "button", id: "rnAgainTutor", on: { click: function () { openTutor(); } } }, ["🎙 다시 3턴 진단"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "rnAgainBrief", on: { click: openBriefing } }, ["📰 브리핑 토론"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "rnAgainSpeak", on: { click: openSpeakUp } }, ["⚡ 3초 드릴"])
    ]));
    wrap.appendChild(el("p", { class: "speech-note", text: "추정 등급은 이번 대화의 문장 길이·연결어·문법·말의 흐름을 점수화한 것입니다. 실제 시험 등급을 보장하지 않아요. 발음은 마이크로 말했을 때만 정확히 재요." }));
    return wrap;
  }

  /* ---------- 패러프레이징 노트 ---------- */

  function openRinglePara() {
    Speech.stop();
    if (!UI.rnPara) UI.rnPara = { input: "", done: null };
    UI.view = "ringlePara";
    render();
  }

  function viewRinglePara() {
    if (!UI.rnPara) UI.rnPara = { input: "", done: null };
    var st = UI.rnPara;
    var wrap = el("div", { class: "view view-ringle-para" });
    wrap.appendChild(el("button", {
      class: "back-link", type: "button",
      on: { click: function () { openRingle(); } }
    }, [icon("back", "back-ico"), el("span", { text: "링글 진단" })]));
    wrap.appendChild(viewHead("💬 패러프레이징 노트", "내가 말한 문장을 그대로 두지 말고, 문법 교정과 원어민식 업그레이드로 나란히 바꿔 봐요. 마음에 드는 표현은 복습 큐에 담아 1·3·7·14·30일에 다시 만나요."));

    wrap.appendChild(rnSettingCard());

    var box = el("div", { class: "card rn-para-form" }, [
      el("label", { class: "rn-para-label", for: "rnParaInput", text: "내 문장 (영어)" }),
      el("input", {
        class: "rn-para-input", type: "text", id: "rnParaInput",
        placeholder: "예: I think this is very good.",
        value: st.input || "",
        on: {
          input: function (ev) { st.input = ev.target.value; },
          keydown: function (ev) { if (ev && ev.key === "Enter") rnParaCompare(); }
        }
      }),
      el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "rnParaGo",
        on: { click: rnParaCompare }
      }, ["교정 · 업그레이드 비교"])
    ]);
    wrap.appendChild(box);

    var samples = el("div", { class: "rn-samples" });
    ["I think this is very good.", "I dont like very busy days.", "Please give me the file."].forEach(function (s) {
      samples.appendChild(el("button", {
        class: "rn-sample", type: "button",
        on: { click: function () { st.input = s; rnParaCompare(); } }
      }, [el("span", { lang: "en", text: s })]));
    });
    wrap.appendChild(el("p", { class: "rn-sample-label", text: "이런 문장으로 해 보세요" }));
    wrap.appendChild(samples);

    if (st.done) {
      var up = st.done.native;
      var g = st.done.grammar;
      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "비교 결과" }),
        el("span", { class: "section-right", text: rnMode() === "grammar" ? "문법" : rnMode() === "native" ? "원어민식" : "문법 + 원어민식" })
      ]));
      var stack = el("div", { class: "rn-para-result" });
      if (rnMode() !== "native") {
        stack.appendChild(el("div", { class: "card rn-g is-standalone" }, [
          el("div", { class: "rn-g-head" }, [
            el("span", { class: "rn-g-label", text: "🎯 문법 교정" }),
            el("span", { class: "rn-g-count", text: g.notes.length ? g.notes.length + "가지" : "고칠 곳 없음" })
          ]),
          el("p", { class: "rn-g-text" }, [el("b", { lang: "en", text: g.text })]),
          g.notes.length ? el("div", { class: "rn-g-notes" }, g.notes.map(function (n) {
            return el("p", { class: "rn-g-note is-" + n.kind, text: (n.kind === "fix" ? "고침 · " : "짚기 · ") + n.ko });
          })) : el("p", { class: "rn-g-ok", text: "문법은 깔끔해요." }),
          el("button", {
            class: "btn btn-blue btn-small", type: "button",
            on: { click: function () { playText(g.text, "en-US", 0.95); } }
          }, [icon("speaker", "btn-ico"), "듣기"])
        ]));
      }
      if (rnMode() !== "grammar" && up) stack.appendChild(rnUpgradeCard(st.done.mine, "rnParaUp"));
      wrap.appendChild(stack);
    }
    return wrap;
  }

  function rnParaCompare() {
    if (!UI.rnPara) UI.rnPara = { input: "", done: null };
    var text = String(UI.rnPara.input || "").trim();
    if (!text) {
      toast("비교할 영어 문장을 먼저 써 주세요.");
      return;
    }
    UI.rnPara.done = RN().compare(text);
    render();
  }

  /* ---------- 브리핑 토론 ---------- */

  function openBriefing() {
    Speech.stop();
    v20StopRecog();
    if (!UI.brief) UI.brief = { cat: "all" };
    UI.view = "briefing";
    render();
  }

  function viewBriefing() {
    if (!UI.brief) UI.brief = { cat: "all" };
    var wrap = el("div", { class: "view view-briefing" });
    wrap.appendChild(el("button", {
      class: "back-link", type: "button",
      on: { click: function () { openRingle(); } }
    }, [icon("back", "back-ico"), el("span", { text: "링글 진단" })]));
    wrap.appendChild(viewHead("📰 링글식 브리핑 토론", "짧은 아티클을 읽고 핵심 어휘를 익힌 뒤, 질문 3개에 내 말로 답하며 토론해요. 끝나면 같은 CAFP 리포트가 나옵니다."));

    var chips = el("div", { class: "chips" });
    RN().CATS.forEach(function (c) {
      var on = UI.brief.cat === c.id;
      chips.appendChild(el("button", {
        class: "filter-chip" + (on ? " is-active" : ""), type: "button", id: "rnBriefCat-" + c.id,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { UI.brief.cat = c.id; render(); } }
      }, [el("span", { text: c.emoji + " " + c.ko })]));
    });
    wrap.appendChild(chips);

    var list = el("div", { class: "rn-briefs" });
    RN().briefsByCat(UI.brief.cat).forEach(function (b) {
      var rec = S.ringle.brief(b.id);
      list.appendChild(el("button", {
        class: "rn-brief" + (rec.done ? " is-done" : ""), type: "button", id: "rnBrief-" + b.id,
        on: { click: function () { openBriefingArticle(b.id); } }
      }, [
        el("span", { class: "rn-brief-emoji", text: b.emoji }),
        el("span", { class: "rn-brief-copy" }, [
          el("span", { class: "rn-brief-cat", text: RN().CAT_KO[b.cat] + " · 레벨 " + b.level + " · " + b.minutes + "분" }),
          el("b", { class: "rn-brief-title", text: b.title }),
          el("span", { class: "rn-brief-sub", text: b.titleEn }),
          el("span", { class: "rn-brief-meta", text: "어휘 " + b.vocab.length + "개 · 질문 " + b.questions.length + "개" + (rec.done ? " · 완료 ✓" + (rec.score ? " " + rec.score + "점" : "") : "") })
        ]),
        el("span", { class: "rn-brief-go", text: rec.done ? "다시" : "읽기" })
      ]));
    });
    wrap.appendChild(list);
    wrap.appendChild(el("p", { class: "speech-note", text: "아티클은 시사·비즈니스·일상의 오래 쓰이는 주제로 만들었어요. 실제 기사 문장이 아니라 학습용으로 다시 쓴 브리핑입니다." }));
    return wrap;
  }

  function openBriefingArticle(id) {
    Speech.stop();
    UI.briefArticleId = id;
    UI.view = "briefingArticle";
    render();
  }

  function viewBriefingArticle() {
    var b = RN().briefById(UI.briefArticleId);
    if (!b) return viewBriefing();
    var rec = S.ringle.brief(b.id);
    var wrap = el("div", { class: "view view-brief-article" });
    wrap.appendChild(el("button", {
      class: "back-link", type: "button",
      on: { click: openBriefing }
    }, [icon("back", "back-ico"), el("span", { text: "브리핑 목록" })]));

    wrap.appendChild(el("div", { class: "view-head rn-brief-head" }, [
      el("span", { class: "rn-brief-big", text: b.emoji }),
      el("div", {}, [
        el("h1", { class: "view-title", text: b.title }),
        el("p", { class: "view-sub", text: b.titleEn + " · " + RN().CAT_KO[b.cat] + " · 레벨 " + b.level })
      ])
    ]));

    wrap.appendChild(el("section", { class: "card rn-article" }, [
      el("p", { class: "rn-article-sum", text: b.summary }),
      el("div", { class: "rn-article-body" }, b.body.map(function (line, i) {
        return el("p", { class: "rn-article-line", lang: "en" }, [
          el("span", { class: "rn-article-no", text: String(i + 1) }),
          el("span", { text: line }),
          el("button", {
            class: "rn-line-play", type: "button", "aria-label": "이 문장 듣기",
            on: { click: function () { playText(line, "en-US", 0.95); } }
          }, [icon("speaker")])
        ]);
      })),
      el("button", {
        class: "btn btn-blue btn-small", type: "button", id: "rnArticlePlayAll",
        on: {
          click: function () {
            var full = b.body.join(" ");
            playText(full, "en-US", 0.92);
          }
        }
      }, [icon("speaker", "btn-ico"), "전체 읽어 주기"])
    ]));

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "핵심 어휘" }),
      el("span", { class: "section-right", text: b.vocab.length + "개" })
    ]));
    var vocab = el("div", { class: "rn-vocab" });
    b.vocab.forEach(function (v) {
      vocab.appendChild(el("div", { class: "rn-vocab-row" }, [
        el("div", { class: "rn-vocab-word" }, [
          el("b", { lang: "en", text: v.en }),
          el("span", { text: v.ko })
        ]),
        el("p", { class: "rn-vocab-ex", lang: "en", text: v.ex }),
        el("button", {
          class: "btn btn-ghost btn-tiny", type: "button",
          on: {
            click: function () {
              var up = { mine: v.ex, text: v.ex, ko: v.ko, changes: [], note: "" };
              rnSavePara(up, v.ex);
            }
          }
        }, ["＋ 담기"])
      ]));
    });
    wrap.appendChild(vocab);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "토론 질문" }),
      el("span", { class: "section-right", text: b.questions.length + "개" })
    ]));
    var qs = el("div", { class: "rn-questions" });
    b.questions.forEach(function (q, i) {
      qs.appendChild(el("div", { class: "rn-question" }, [
        el("span", { class: "rn-question-no", text: "Q" + (i + 1) }),
        el("p", { class: "rn-question-en", lang: "en", text: q.en }),
        el("p", { class: "rn-question-ko", text: q.ko })
      ]));
    });
    wrap.appendChild(qs);

    wrap.appendChild(el("button", {
      class: "btn btn-primary btn-wide", type: "button", id: "rnBriefStart",
      on: { click: function () { startBriefingTalk(b.id); } }
    }, [rec.done ? "다시 3문항 토론하기" : "3문항 토론 시작"]));
    if (rec.done) {
      wrap.appendChild(el("p", { class: "rn-done-note", text: "지난번 " + rec.at + " · " + (rec.score || 0) + "점으로 마쳤어요. 같은 글을 다시 읽어도 새 대화로 기록됩니다." }));
    }
    return wrap;
  }

  function startBriefingTalk(id) {
    var b = RN().briefById(id);
    if (!b) return;
    Speech.stop();
    UI.briefRun = {
      id: id, i: 0, phase: "ask", input: "", reveal: false,
      answers: [], scores: [], startedAt: (typeof Date !== "undefined" ? Date.now() : 0)
    };
    UI.view = "briefingTalk";
    render();
  }

  function viewBriefingTalk() {
    var run = UI.briefRun;
    if (!run) return viewBriefing();
    var b = RN().briefById(run.id);
    if (!b) return viewBriefing();
    var q = b.questions[run.i];
    var wrap = el("div", { class: "view view-brief-talk" });

    wrap.appendChild(el("div", { class: "out-nav" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "rnBriefBack",
        on: { click: function () { Speech.stop(); openBriefingArticle(b.id); } }
      }, ["← 아티클"]),
      el("span", { class: "out-nav-topic", text: b.emoji + " " + RN().trunc(b.title, 14) + " · " + (run.i + 1) + " / " + b.questions.length })
    ]));

    wrap.appendChild(el("div", { class: "rn-talk-head" }, [
      el("span", { class: "rn-talk-avatar", text: b.emoji }),
      el("div", {}, [
        el("b", { class: "rn-talk-name", text: "링글 브리핑 토론" }),
        el("span", { class: "rn-talk-sub", text: "질문에 내 말로 답하면 문법 교정 + 원어민식 표현 + CAFP 점수를 받아요" })
      ])
    ]));

    var dots = el("div", { class: "rn-talk-dots" });
    b.questions.forEach(function (_, i) {
      dots.appendChild(el("span", { class: "rn-talk-dot" + (i < run.i ? " is-done" : i === run.i ? " is-now" : "") }));
    });
    wrap.appendChild(dots);

    wrap.appendChild(el("div", { class: "card rn-talk-q" }, [
      el("div", { class: "rn-talk-q-top" }, [
        el("span", { class: "rn-talk-q-label", text: "Q" + (run.i + 1) + " · " + RN().CAT_KO[b.cat] }),
        el("button", {
          class: "btn btn-blue btn-small", type: "button", id: "rnTalkQPlay",
          on: { click: function () { playText(q.en, "en-US", 0.92); } }
        }, [icon("speaker", "btn-ico"), "듣기"])
      ]),
      el("p", { class: "rn-talk-q-en", lang: "en", text: q.en }),
      run.reveal ? el("p", { class: "rn-talk-q-ko", text: q.ko })
        : el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "rnTalkQKo",
          on: { click: function () { run.reveal = true; render(); } }
        }, ["🇰🇷 한국어로 보기"])
    ]));

    if (run.phase === "ask") {
      var hints = el("div", { class: "rn-talk-hints" });
      (q.hints || []).forEach(function (h, hi) {
        hints.appendChild(el("button", {
          class: "rn-hint", type: "button", id: "rnHint-" + hi,
          on: { click: function () { run.input = h; render(); } }
        }, [el("span", { class: "rn-hint-ico", text: "💡" }), el("span", { lang: "en", text: h })]));
      });
      wrap.appendChild(el("p", { class: "rn-talk-hint-label", text: "막히면 힌트를 눌러 입력창에 넣고, 내 상황에 맞게 고쳐 말해요." }));
      wrap.appendChild(hints);

      wrap.appendChild(el("div", { class: "rn-talk-input-row" }, [
        el("input", {
          class: "rn-talk-input", type: "text", id: "rnTalkInput",
          placeholder: "영어로 내 답을 써 보세요 (2문장 이상이면 좋아요)",
          value: run.input || "",
          on: {
            input: function (ev) { run.input = ev.target.value; },
            keydown: function (ev) { if (ev && ev.key === "Enter") briefSend(); }
          }
        }),
        el("button", { class: "btn btn-primary btn-small", type: "button", id: "rnTalkSend", on: { click: function () { briefSend(); } } }, ["답하기"])
      ]));
      return wrap;
    }

    var sc = run.scores[run.i];
    if (!sc) return wrap;
    var res = el("div", { class: "card rn-talk-result", id: "rnTalkResult" });
    res.appendChild(el("div", { class: "rn-talk-result-top" }, [
      el("b", { text: "이번 답" }),
      el("span", { class: "rn-talk-score", text: (sc.total || 0) + "점" })
    ]));
    res.appendChild(el("p", { class: "rn-talk-mine" }, [el("span", { text: "내 답: " }), el("span", { lang: "en", text: sc.text })]));
    res.appendChild(rnUpgradeCard(sc.text, "rnTalkUp", { showGrammar: rnMode() === "both" }));
    res.appendChild(el("div", { class: "rn-talk-model" }, [
      el("span", { class: "rn-talk-model-label", text: "💡 링글 모범 답안" }),
      el("p", { class: "rn-talk-model-en", lang: "en", text: q.model.en }),
      el("p", { class: "rn-talk-model-ko", text: q.model.ko }),
      el("button", {
        class: "btn btn-blue btn-small", type: "button",
        on: { click: function () { playText(q.model.en, "en-US", 0.92); } }
      }, [icon("speaker", "btn-ico"), "듣고 따라 말하기"])
    ]));
    res.appendChild(el("button", {
      class: "btn btn-primary btn-wide", type: "button", id: "rnTalkNext",
      on: { click: briefNext }
    }, [run.i >= b.questions.length - 1 ? "토론 마치고 CAFP 리포트" : "다음 질문 →"]));
    wrap.appendChild(res);
    return wrap;
  }

  function briefSend() {
    var run = UI.briefRun;
    if (!run || run.phase !== "ask") return;
    var b = RN().briefById(run.id);
    var q = b.questions[run.i];
    var text = String(run.input || "").trim();
    if (!text) {
      toast("영어로 한 문장이라도 답해 주세요.");
      return;
    }
    var res = TU().scoreTurn({ text: text, model: q.model.en, mic: false, seconds: 0 });
    run.scores[run.i] = {
      text: text,
      grammar: res.grammar,
      fluency: res.fluency,
      pron: null,
      total: res.total
    };
    run.answers.push(text);
    run.phase = "result";
    run.input = "";
    beep(res.total >= 70 ? "correct" : "wrong");
    render();
  }

  function briefNext() {
    var run = UI.briefRun;
    if (!run) return;
    var b = RN().briefById(run.id);
    if (run.i >= b.questions.length - 1) {
      briefFinish();
      return;
    }
    run.i += 1;
    run.phase = "ask";
    run.input = "";
    run.reveal = false;
    render();
  }

  function briefFinish() {
    var run = UI.briefRun;
    if (!run) return;
    var b = RN().briefById(run.id);
    var rep = RN().analyze({
      turns: run.scores.filter(function (s) { return s; }),
      mode: "brief",
      title: "브리핑 토론 · " + b.title
    });
    var saved = S.ringle.addReport(rep);
    S.ringle.briefDone(b.id, { answers: run.answers, score: rep.overall });
    S.addXp(15);
    beep("win");
    confetti();
    UI.briefRun = null;
    UI.ringleReportId = saved ? saved.id : rep.id;
    UI.view = "ringleReport";
    toast("브리핑 토론 완료 · CAFP " + rep.overall + "점 · +15 XP");
    render();
  }

  /* ---------- 3초 스피드 입트기 ---------- */

  function openSpeakUp() {
    Speech.stop();
    VoiceRec.stop();
    OutRec.stop();
    v20StopRecog();
    if (!UI.su) UI.su = { tag: "all", count: 10, speed: 3, auto: true };
    UI.view = "speakup";
    render();
  }

  function viewSpeakUp() {
    if (!UI.su) UI.su = { tag: "all", count: 10, speed: 3, auto: true };
    var su = UI.su;
    var stats = S.ringle.speakStats();
    var pool = SU().itemsByTag(su.tag);
    var n = su.count === 0 ? pool.length : Math.min(su.count, pool.length);
    var wrap = el("div", { class: "view view-speakup" });
    wrap.appendChild(el("button", {
      class: "back-link", type: "button",
      on: { click: function () { openRingle(); } }
    }, [icon("back", "back-ico"), el("span", { text: "링글 진단" })]));
    wrap.appendChild(viewHead("⚡ 3초 스피드 입트기", "한국어 한마디가 뜨면 3초 안에 영어로 입을 떼요. 카운트다운 뒤 원어민 답이 나오고 바로 따라 말하면 돼요. 일시정지·건너뛰기·속도 선택까지."));

    wrap.appendChild(el("div", { class: "rn-su-stats" }, [
      el("div", { class: "rn-su-stat" }, [el("b", { text: String(SU().ITEMS.length) }), el("span", { text: "전체 문장" })]),
      el("div", { class: "rn-su-stat" }, [el("b", { text: String(stats.done) }), el("span", { text: "따라 말한 횟수" })]),
      el("div", { class: "rn-su-stat" }, [el("b", { text: stats.runs + "회" }), el("span", { text: "완주" })]),
      el("div", { class: "rn-su-stat" }, [el("b", { text: stats.last ? stats.last.hit + "%" : "—" }), el("span", { text: "지난 성공률" })])
    ]));

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "주제" }),
      el("span", { class: "section-right", text: pool.length + "문장" })
    ]));
    var tags = el("div", { class: "rn-su-tags" });
    SU().TAGS.forEach(function (t) {
      var on = su.tag === t.id;
      var count = SU().itemsByTag(t.id).length;
      tags.appendChild(el("button", {
        class: "rn-su-tag" + (on ? " is-active" : ""), type: "button", id: "rnSuTag-" + t.id,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { su.tag = t.id; render(); } }
      }, [
        el("span", { text: t.emoji + " " + t.ko }),
        el("b", { text: String(count) })
      ]));
    });
    wrap.appendChild(tags);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "문장 수" }),
      el("span", { class: "section-right", text: n + "문장" })
    ]));
    var counts = el("div", { class: "rn-su-opts" });
    [{ v: 10, ko: "10문장" }, { v: 20, ko: "20문장" }, { v: 0, ko: "전체" }].forEach(function (c) {
      var on = su.count === c.v;
      counts.appendChild(el("button", {
        class: "rn-su-opt" + (on ? " is-active" : ""), type: "button", id: "rnSuCount-" + c.v,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { su.count = c.v; render(); } }
      }, [c.ko]));
    });
    wrap.appendChild(counts);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "카운트다운" }),
      el("span", { class: "section-right", text: su.speed + "초" })
    ]));
    var speeds = el("div", { class: "rn-su-opts" });
    SU().SPEEDS.forEach(function (s) {
      var on = su.speed === s.id;
      speeds.appendChild(el("button", {
        class: "rn-su-opt" + (on ? " is-active" : ""), type: "button", id: "rnSuSpeed-" + s.id,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { su.speed = s.id; render(); } }
      }, [el("b", { text: s.ko }), el("span", { text: s.desc })]));
    });
    wrap.appendChild(speeds);

    wrap.appendChild(el("button", {
      class: "rn-su-auto" + (su.auto ? " is-on" : ""), type: "button", id: "rnSuAuto",
      "aria-pressed": su.auto ? "true" : "false",
      on: { click: function () { su.auto = !su.auto; render(); } }
    }, [
      el("span", { class: "rn-su-auto-ico", text: su.auto ? "🔊" : "🔇" }),
      el("span", { class: "rn-su-auto-copy" }, [
        el("b", { text: "답이 나오면 원어민 발음 자동 재생" }),
        el("span", { text: su.auto ? "켜짐 · 바로 듣고 따라 말해요" : "꺼짐 · 듣기 버튼으로 직접 재생" })
      ]),
      el("b", { class: "rn-su-auto-state", text: su.auto ? "ON" : "OFF" })
    ]));

    wrap.appendChild(el("button", {
      class: "btn btn-primary btn-wide", type: "button", id: "rnSuStart",
      on: { click: function () { startSpeakUp(); } }
    }, ["⚡ " + n + "문장 · " + su.speed + "초 드릴 시작"]));

    var wrongIds = Object.keys(stats.wrong || {});
    if (wrongIds.length) {
      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "어려웠던 표현" }),
        el("span", { class: "section-right", text: wrongIds.length + "개" })
      ]));
      var again = el("div", { class: "rn-su-wrong" });
      wrongIds.slice(0, 8).forEach(function (id) {
        var it = SU().itemById(id);
        if (!it) return;
        again.appendChild(el("button", {
          class: "rn-su-wrong-row", type: "button",
          on: { click: function () { su.tag = it.tag; startSpeakUp([it]); } }
        }, [
          el("span", { class: "rn-su-wrong-ko", text: it.ko }),
          el("span", { class: "rn-su-wrong-en", lang: "en", text: it.en })
        ]));
      });
      wrap.appendChild(again);
    }
    wrap.appendChild(el("p", { class: "speech-note", text: "⚡ 한국어를 보고 3초 안에 입을 떼는 훈련이에요. 답을 못 떼도 괜찮아요. 원어민 답을 듣고 바로 따라 말하면 입이 기억해요. 마이크 인식이 안 되는 기기에서는 '따라 말했어요 ✓'로 이어 가요." }));
    return wrap;
  }

  function suClearTimer() {
    var run = UI.suRun;
    if (!run) return;
    if (run.timer && typeof clearTimeout === "function") clearTimeout(run.timer);
    run.timer = null;
  }

  function suSchedule() {
    var run = UI.suRun;
    if (!run || run.finished || run.paused || run.phase !== "count") return;
    if (UI.view !== "speakupRun") return;
    if (typeof setTimeout !== "function") return;
    suClearTimer();
    run.timer = setTimeout(function () { suTick(); }, 1000);
  }

  function startSpeakUp(items) {
    Speech.stop();
    var su = UI.su || { tag: "all", count: 10, speed: 3, auto: true };
    var pool = SU().itemsByTag(su.tag);
    var n = su.count === 0 ? pool.length : Math.min(su.count, pool.length);
    var deck = (items && items.length) ? items.slice() : SU().buildDeck({ tag: su.tag, count: n, wrong: S.ringle.speakStats().wrong });
    if (!deck.length) {
      toast("이 주제에는 문장이 없어요. 다른 주제를 골라 주세요.");
      return;
    }
    UI.suRun = {
      items: deck,
      i: 0,
      phase: "count",
      count: su.speed,
      speed: su.speed,
      paused: false,
      auto: su.auto,
      results: [],
      finished: false,
      timer: null
    };
    UI.view = "speakupRun";
    render();
    suSchedule();
  }

  function suTick() {
    var run = UI.suRun;
    if (!run || run.finished || run.paused || run.phase !== "count") return;
    if (UI.view !== "speakupRun") return;
    run.count = Math.max(0, (Number(run.count) || 0) - 1);
    if (run.count <= 0) {
      suReveal();
      return;
    }
    beep("correct");
    render();
    suSchedule();
  }

  function suReveal() {
    var run = UI.suRun;
    if (!run || run.finished) return;
    var it = run.items[run.i];
    run.phase = "reveal";
    run.count = 0;
    suClearTimer();
    beep("win");
    if (run.auto && it) Speech.speak(it.en, "en-US", 0.95);
    render();
  }

  function suNext() {
    var run = UI.suRun;
    if (!run) return;
    run.i += 1;
    if (run.i >= run.items.length) {
      suFinish();
      return;
    }
    run.phase = "count";
    run.count = run.speed;
    render();
    suSchedule();
  }

  function suGood() {
    var run = UI.suRun;
    if (!run || run.phase !== "reveal") return;
    var it = run.items[run.i];
    run.results.push({ id: it.id, ok: true });
    S.ringle.speakItem(it.id, true);
    beep("correct");
    suNext();
  }

  function suAgain() {
    var run = UI.suRun;
    if (!run || run.phase !== "reveal") return;
    var it = run.items[run.i];
    run.results.push({ id: it.id, ok: false, again: true });
    S.ringle.speakItem(it.id, false);
    toast("이 표현은 '어려웠던 표현'에 담아 둘게요.");
    suNext();
  }

  function suSkip() {
    var run = UI.suRun;
    if (!run) return;
    var it = run.items[run.i];
    run.results.push({ id: it.id, ok: false, skipped: true });
    S.ringle.speakItem(it.id, false);
    suNext();
  }

  function suPause() {
    var run = UI.suRun;
    if (!run || run.finished) return;
    run.paused = !run.paused;
    if (run.paused) suClearTimer();
    else suSchedule();
    render();
  }

  function suSpeed(id) {
    var run = UI.suRun;
    if (!run) return;
    run.speed = Math.max(2, Math.min(5, Number(id) || 3));
    if (run.phase === "count" && !run.paused) {
      run.count = run.speed;
      suSchedule();
    }
    render();
  }

  /** 마이크로 따라 말하면 원어민 문장과 비교해 바로 채점합니다. */
  function suMicTry() {
    var run = UI.suRun;
    if (!run || run.phase !== "reveal") return;
    var it = run.items[run.i];
    var started = v20Listen("en-US", function (text) {
      var said = String(text || "").trim();
      if (!said) {
        toast("잘 안 들렸어요. 버튼을 누르고 조금 크게 다시 말해 보세요.");
        return;
      }
      var g = SU().grade(it, said);
      if (g.ok) {
        toast("들린 말: " + RN().trunc(said, 30) + " · 바로 말했어요!");
        suGood();
      } else {
        toast("들린 말: " + RN().trunc(said, 30) + " · 원어민 발음과 비교해 한 번 더!");
      }
    });
    if (!started) toast("이 브라우저에서는 마이크 인식을 지원하지 않아요. '따라 말했어요 ✓'로 이어 가세요.");
  }

  function suSaveCurrent() {
    var run = UI.suRun;
    if (!run) return;
    var it = run.items[run.i];
    if (!it) return;
    var up = {
      mine: it.ko,
      text: it.en,
      ko: it.ko,
      changes: [{ mine: it.ko, better: it.en, ko: it.ko, why: it.tip }],
      note: ""
    };
    rnSavePara(up, it.ko);
  }

  function suFinish() {
    var run = UI.suRun;
    if (!run) return;
    var sum = SU().summary(run.results);
    S.ringle.speakRun(sum);
    var xp = 3 + Math.floor(sum.good / 2);
    S.addXp(xp);
    run.finished = true;
    run.phase = "done";
    run.sum = sum;
    suClearTimer();
    beep("win");
    if (sum.hit >= 80) confetti();
    render();
  }

  function viewSpeakUpRun() {
    var run = UI.suRun;
    if (!run) return viewSpeakUp();
    var wrap = el("div", { class: "view view-su-run" });

    wrap.appendChild(el("div", { class: "out-nav" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "suQuit",
        on: { click: function () { suClearTimer(); Speech.stop(); UI.suRun = null; openSpeakUp(); } }
      }, ["← 그만두기"]),
      el("span", { class: "out-nav-topic", text: run.finished ? "결과" : (run.i + 1) + " / " + run.items.length + " · " + run.speed + "초" })
    ]));

    if (run.finished) {
      var sum = run.sum || SU().summary(run.results);
      wrap.appendChild(el("div", { class: "card rn-su-done", id: "suDone" }, [
        el("p", { class: "rn-su-done-label", text: "3초 스피드 입트기" }),
        el("p", { class: "rn-su-done-hit", text: sum.hit + "%" }),
        el("p", { class: "rn-su-done-title", text: sum.title }),
        el("p", { class: "rn-su-done-copy", text: sum.total + "문장 중 " + sum.good + "문장을 바로 말했어요. 다시 한 번이 " + sum.again + "개, 건너뛰기 " + sum.skipped + "개예요. +" + (3 + Math.floor(sum.good / 2)) + " XP" })
      ]));
      var acts = el("div", { class: "rn-su-done-acts" }, [
        el("button", {
          class: "btn btn-primary btn-small", type: "button", id: "suAgainRound",
          on: { click: function () { startSpeakUp(); } }
        }, ["한 번 더"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: openSpeakUp } }, ["주제 바꾸기"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", on: { click: openRingle } }, ["링글 진단으로"])
      ]);
      wrap.appendChild(acts);
      return wrap;
    }

    var it = run.items[run.i];
    var card = el("div", { class: "card rn-su-card" + (run.phase === "reveal" ? " is-reveal" : "") }, [
      el("div", { class: "rn-su-card-top" }, [
        el("span", { class: "rn-su-tag-badge", text: SU().tagById(it.tag).emoji + " " + SU().tagById(it.tag).ko }),
        el("span", { class: "rn-su-level", text: "레벨 " + it.level })
      ]),
      el("p", { class: "rn-su-ko", id: "suKo", text: it.ko })
    ]);

    if (run.phase === "count") {
      var c = Math.max(1, Number(run.count) || run.speed);
      var circ = 2 * Math.PI * 40;
      var dash = circ * (c / Math.max(1, run.speed));
      var svg = '<svg viewBox="0 0 100 100" class="rn-su-ring-svg" aria-hidden="true">' +
        '<circle cx="50" cy="50" r="40" fill="none" stroke="#eceff3" stroke-width="6"/>' +
        '<circle cx="50" cy="50" r="40" fill="none" stroke="#ff9600" stroke-width="6" stroke-linecap="round" ' +
        'stroke-dasharray="' + dash.toFixed(1) + " " + circ.toFixed(1) + '" transform="rotate(-90 50 50)"/></svg>';
      var ringBox = el("div", { class: "rn-su-ring", html: svg }, [
        el("b", { class: "rn-su-count", id: "suCount", text: run.paused ? "❚❚" : String(c) })
      ]);
      card.appendChild(ringBox);
      card.appendChild(el("p", { class: "rn-su-cue", text: run.paused ? "일시정지됐어요. 계속을 누르면 이어져요." : "3초 안에 영어로 입을 떼 보세요!" }));
      wrap.appendChild(card);
      wrap.appendChild(el("div", { class: "rn-su-controls" }, [
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "suPause",
          on: { click: suPause }
        }, [run.paused ? "▶ 계속" : "❚❚ 일시정지"]),
        el("button", {
          class: "btn btn-blue btn-small", type: "button", id: "suShow",
          on: { click: suReveal }
        }, ["답 보기"]),
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "suSkip",
          on: { click: suSkip }
        }, ["건너뛰기 →"])
      ]));
    } else {
      card.appendChild(el("p", { class: "rn-su-en", lang: "en", id: "suEn", text: it.en }));
      card.appendChild(el("p", { class: "rn-su-alt", lang: "en", text: "다른 말로: " + it.alt }));
      card.appendChild(el("p", { class: "rn-su-tip", text: "💡 " + it.tip }));
      card.appendChild(el("div", { class: "rn-su-play" }, [
        el("button", {
          class: "btn btn-rose btn-small", type: "button", id: "suMic",
          on: { click: suMicTry }
        }, [icon("mic", "btn-ico"), "마이크로 따라 말하기"]),
        el("button", {
          class: "btn btn-blue btn-small", type: "button", id: "suPlay",
          on: { click: function () { playText(it.en, "en-US", 0.95); } }
        }, [icon("speaker", "btn-ico"), "원어민 발음"]),
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "suPlaySlow",
          on: { click: function () { playText(it.en, "en-US", 0.7); } }
        }, [icon("slow", "btn-ico"), "천천히"]),
        el("button", {
          class: "btn btn-ghost btn-small", type: "button", id: "suSave",
          on: { click: suSaveCurrent }
        }, ["＋ 복습 큐"])
      ]));
      card.appendChild(el("div", { class: "rn-su-answer" }, [
        el("button", {
          class: "btn btn-primary btn-wide", type: "button", id: "suGood",
          on: { click: suGood }
        }, ["✓ 따라 말했어요"]),
        el("div", { class: "rn-su-answer-sub" }, [
          el("button", {
            class: "btn btn-ghost btn-small", type: "button", id: "suAgain",
            on: { click: suAgain }
          }, ["한 번 더"]),
          el("button", {
            class: "btn btn-ghost btn-small", type: "button", id: "suSkip2",
            on: { click: suSkip }
          }, ["건너뛰기 →"])
        ])
      ]));
      wrap.appendChild(card);
    }

    var speedRow = el("div", { class: "rn-su-speeds" });
    SU().SPEEDS.forEach(function (s) {
      var on = run.speed === s.id;
      speedRow.appendChild(el("button", {
        class: "rn-su-speed" + (on ? " is-active" : ""), type: "button", id: "suSpeed-" + s.id,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { suSpeed(s.id); } }
      }, [s.ko]));
    });
    wrap.appendChild(el("p", { class: "rn-su-speed-label", text: "카운트다운 속도" }));
    wrap.appendChild(speedRow);

    var dots = el("div", { class: "rn-su-dots" });
    run.items.forEach(function (_, i) {
      dots.appendChild(el("span", { class: "rn-su-dot" + (i < run.i ? " is-done" : i === run.i ? " is-now" : "") }));
    });
    wrap.appendChild(dots);
    return wrap;
  }

  /* ---------- 프리토크 리포트에 붙는 CAFP 미리보기 ---------- */

  function rnCafpPreview(run) {
    var rep = RN().analyze({ turns: (run && run.scores) || [], mode: "tutor", title: "프리토크 CAFP 진단" });
    var box = el("div", { class: "rn-cafp-preview", id: "rnCafpPreview" });
    box.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "💎 링글식 CAFP 진단" }),
      el("span", { class: "section-right", text: rnLevelText(rep.level) })
    ]));
    box.appendChild(el("div", { class: "card rn-cafp-card" }, [
      el("div", { class: "rn-hero-top" }, [
        rnRadar(rep.areas),
        el("div", { class: "rn-hero-copy" }, [
          el("b", { class: "rn-hero-level", text: rnLevelText(rep.level) }),
          el("span", { class: "rn-hero-band", text: rep.band.ko + " · " + rep.band.en }),
          el("span", { class: "rn-hero-score", text: "CAFP 종합 " + rep.overall + "점" }),
          el("span", { class: "rn-hero-grades", text: "OPIc " + rep.grades.opic.grade + " · 토스 " + rep.grades.toeic.grade + "급" })
        ])
      ]),
      rnAreaBars(rep.areas),
      el("p", { class: "rn-tip-line", text: "Ringle's Tip 1 · " + (rep.tips[0] ? rep.tips[0].title + " — " + rep.tips[0].text : "") }),
      el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "rnOpenReport",
        on: { click: function () { openRingleReport(run && run.cafpId); } }
      }, ["CAFP 리포트 자세히 보기"])
    ]));
    return box;
  }

  /* ============================================================
   * v21 — 케쌤 5형식 영작 · 영어인바디 진단 · 한 장 중국어 지도
   * ============================================================ */

  function KS() { return global.KING_KESSAM; }
  function TM() { return global.KING_TWOMENTOR; }
  function NT() { return global.KING_NODETOUR; }

  var EN_LOC = "en-US";
  var ZH_LOC = "zh-CN";

  function playEn(text, rate) {
    var ok = Speech.speak(text, EN_LOC, rate || 0.92);
    if (!ok) toast("이 브라우저에서는 음성 재생을 지원하지 않아요.");
    return ok;
  }

  function playZh(text, rate) {
    var ok = Speech.speak(text, ZH_LOC, rate || 0.85);
    if (!ok) toast("이 브라우저에서는 음성 재생을 지원하지 않아요.");
    return ok;
  }

  /* ------------------------------------------------------------
   * 케쌤 5형식 영작 + 직역 vs 의역
   * ------------------------------------------------------------ */

  function openKessam() {
    Speech.stop();
    VoiceRec.stop();
    v20StopRecog();
    UI.view = "kessam";
    render();
  }

  function kessamDoneIn(structureId) {
    var list = KS().itemsOf(structureId);
    var n = 0;
    list.forEach(function (it) { if (S.kessam.record(it.id).done) n += 1; });
    return n;
  }

  function playPairLine(pairId, which) {
    var p = KS().pairById(pairId);
    if (!p) return;
    playEn(which === "native" ? p.native : p.straight);
    S.kessam.pairHeard(pairId);
    var node = document.getElementById ? document.getElementById("ksPair-" + pairId) : null;
    if (node && node.classList) node.classList.add("is-heard");
    else if (UI.view === "kessam") render();
  }

  function kessamPairCard(p) {
    var rec = (S.get().kessam && S.get().kessam.pairs && S.get().kessam.pairs[p.id]) || { heard: 0 };
    return el("div", { class: "ks-pair" + (rec.heard > 0 ? " is-heard" : ""), id: "ksPair-" + p.id }, [
      el("p", { class: "ks-pair-ko", text: p.ko }),
      el("div", { class: "ks-pair-line" }, [
        el("span", { class: "ks-pair-tag is-straight", text: "1부 정석" }),
        el("span", { class: "ks-pair-text", lang: "en", text: p.straight }),
        el("button", {
          class: "btn btn-ghost btn-tiny", type: "button", id: "ksPlayS-" + p.id,
          on: { click: function () { playPairLine(p.id, "straight"); } }
        }, ["듣기"])
      ]),
      el("div", { class: "ks-pair-line" }, [
        el("span", { class: "ks-pair-tag is-native", text: "2부 의역" }),
        el("span", { class: "ks-pair-text is-native", lang: "en", text: p.native }),
        el("button", {
          class: "btn btn-ghost btn-tiny", type: "button", id: "ksPlayN-" + p.id,
          on: { click: function () { playPairLine(p.id, "native"); } }
        }, ["듣기"])
      ]),
      el("p", { class: "ks-pair-why", text: p.why })
    ]);
  }

  function viewKessam() {
    var K = KS();
    var done = S.kessam.doneCount();
    var heard = S.kessam.pairsHeard();
    var wrap = el("div", { class: "view view-kessam" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("🧱 케쌤 5형식 영작", "방에 단어를 넣어 문장을 만들고, 정석 영작과 원어민 의역을 나란히 비교해요"));

    wrap.appendChild(el("section", { class: "card ks-summary" }, [
      el("div", { class: "ks-summary-row" }, [
        el("div", { class: "ks-summary-main" }, [
          el("b", { class: "ks-summary-num", text: done + " / " + K.items.length }),
          el("span", { class: "ks-summary-label", text: "5형식 방 채우기 완료" })
        ]),
        el("div", { class: "ks-summary-side" }, [
          el("b", { text: String(K.structures.length) }),
          el("span", { text: "핵심 구조" })
        ]),
        el("div", { class: "ks-summary-side" }, [
          el("b", { text: heard + " / " + K.pairs.length }),
          el("span", { text: "들은 의역" })
        ])
      ]),
      bar(C.percent(done, K.items.length), "blue")
    ]));

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "1부 · 5형식 방 채우기" }),
      el("span", { class: "section-right", text: "구조 " + K.structures.length + "개" })
    ]));
    var list = el("div", { class: "ks-list" });
    K.structures.forEach(function (st) {
      var items = K.itemsOf(st.id);
      var n = kessamDoneIn(st.id);
      list.appendChild(el("button", {
        class: "ks-row" + (n === items.length ? " is-done" : ""),
        type: "button", id: "ksSt-" + st.id,
        on: {
          click: function () {
            var next = null;
            items.forEach(function (it) { if (!next && !S.kessam.record(it.id).done) next = it; });
            openKessamItem((next || items[0]).id);
          }
        }
      }, [
        el("span", { class: "ks-row-emoji", text: st.emoji }),
        el("span", { class: "ks-row-copy" }, [
          el("span", { class: "ks-row-title", text: st.name + " · " + st.pattern }),
          el("span", { class: "ks-row-sub", text: st.sub })
        ]),
        el("span", { class: "ks-row-state", text: n + "/" + items.length })
      ]));
    });
    wrap.appendChild(list);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "2부 · 직역 vs 의역" }),
      el("span", { class: "section-right", text: "같은 뜻, 두 가지 말" })
    ]));
    wrap.appendChild(el("p", { class: "ks-lead", text: "① 정석 영작은 시험·문어체, ② 원어민 의역은 일상 회화예요. 둘 다 듣고 비교해 보세요." }));
    var pairs = el("div", { class: "ks-pairs" });
    K.pairs.forEach(function (p) { pairs.appendChild(kessamPairCard(p)); });
    wrap.appendChild(pairs);

    wrap.appendChild(el("section", { class: "card tip-card" }, [
      el("span", { class: "tip-emoji", text: "🧱" }),
      el("p", { class: "tip-copy", text: "방을 다 채우면 확인을 눌러요. 틀린 방은 빨갛게 표시되고 복습 큐에 담겨 1·3·7일 뒤 다시 나와요." })
    ]));
    return wrap;
  }

  function openKessamItem(id) {
    var item = KS().byId(id);
    if (!item) { UI.view = "kessam"; render(); return; }
    Speech.stop();
    v20StopRecog();
    UI.kessam = {
      itemId: id,
      pool: KS().poolOf(item).map(function (c) { return c.text; }),
      rooms: item.slots.map(function () { return null; }),
      result: null
    };
    UI.view = "kessamItem";
    render();
  }

  function kessamPlace(chipIdx) {
    var run = UI.kessam;
    if (!run) return;
    if (run.result && run.result.ok) return;
    if (run.rooms.indexOf(chipIdx) >= 0) return;
    var slot = run.rooms.indexOf(null);
    if (slot < 0) return;
    run.rooms[slot] = chipIdx;
    run.result = null;
    beep("tap");
    render();
  }

  function kessamClearRoom(i) {
    var run = UI.kessam;
    if (!run) return;
    run.rooms[i] = null;
    run.result = null;
    render();
  }

  function kessamReset() {
    var run = UI.kessam;
    if (!run) return;
    var item = KS().byId(run.itemId);
    UI.kessam = {
      itemId: item.id,
      pool: KS().poolOf(item).map(function (c) { return c.text; }),
      rooms: item.slots.map(function () { return null; }),
      result: null
    };
    render();
  }

  function kessamCheck() {
    var run = UI.kessam;
    if (!run) return;
    var item = KS().byId(run.itemId);
    if (!item) return;
    if (run.rooms.indexOf(null) >= 0) { toast("빈 방이 있어요. 단어를 모두 놓아 주세요."); return; }
    var placed = run.rooms.map(function (i) { return run.pool[i] || ""; });
    var res = KS().check(item, placed);
    run.result = res;
    var wasDone = S.kessam.record(item.id).done;
    var firstTry = S.kessam.record(item.id).tries === 0;
    if (res.ok) {
      S.kessam.save(item.id, true, firstTry);
      if (!wasDone) { S.addXp(6); beep("win"); toast("정답! +6 XP"); }
      else beep("win");
    } else {
      S.kessam.save(item.id, false);
      S.sip.add(KS().sipItem(item));
      beep("wrong");
    }
    render();
  }

  function kessamNext() {
    var run = UI.kessam;
    if (!run) return;
    var item = KS().byId(run.itemId);
    if (!item) return;
    var all = KS().items;
    var idx = all.indexOf(item);
    var next = all[(idx + 1) % all.length];
    openKessamItem(next.id);
  }

  function viewKessamItem() {
    var K = KS();
    var run = UI.kessam;
    if (!run) { UI.view = "kessam"; return el("div", { class: "view" }); }
    var item = K.byId(run.itemId) || K.items[0];
    var st = K.structureById(item.structureId) || K.structures[0];
    var list = K.itemsOf(st.id);
    var seq = list.indexOf(item) + 1;
    var wrap = el("div", { class: "view view-kessam-item" });

    wrap.appendChild(el("div", { class: "ks-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "ksBack", on: { click: openKessam } }, ["← 케쌤"]),
      el("span", { class: "ks-nav-label", text: st.emoji + " " + st.name + " · " + seq + " / " + list.length })
    ]));

    wrap.appendChild(el("section", { class: "card ks-ask" }, [
      el("span", { class: "ks-ask-tag", text: st.pattern }),
      el("p", { class: "ks-ask-ko", text: item.ko }),
      el("p", { class: "ks-ask-hint", text: item.hint || "" })
    ]));

    var roomRow = el("div", { class: "ks-rooms" });
    item.slots.forEach(function (slot, i) {
      var chipIdx = run.rooms[i];
      var word = chipIdx === null || typeof chipIdx === "undefined" ? "" : run.pool[chipIdx];
      var bad = !!(run.result && run.result.wrong && run.result.wrong.indexOf(i) >= 0);
      var good = !!(run.result && run.result.ok);
      roomRow.appendChild(el("button", {
        class: "ks-room" + (word ? " is-filled" : "") + (bad ? " is-wrong" : "") + (good ? " is-ok" : ""),
        type: "button", id: "ksRoom-" + i,
        "aria-label": slot.room + (word ? " " + word : " 비어 있음"),
        on: { click: function () { kessamClearRoom(i); } }
      }, [
        el("span", { class: "ks-room-label", text: slot.room + (slot.tag ? " · " + slot.tag : "") }),
        el("span", { class: "ks-room-word", lang: "en", text: word || "＋" })
      ]));
    });
    wrap.appendChild(roomRow);

    var used = run.rooms.filter(function (x) { return x !== null && typeof x !== "undefined"; });
    var poolRow = el("div", { class: "ks-pool" });
    run.pool.forEach(function (text, idx) {
      var on = used.indexOf(idx) >= 0;
      poolRow.appendChild(el("button", {
        class: "ks-chip" + (on ? " is-used" : ""),
        type: "button", id: "ksChip-" + idx,
        disabled: on ? "disabled" : null,
        on: { click: function () { kessamPlace(idx); } }
      }, [el("span", { lang: "en", text: text })]));
    });
    wrap.appendChild(el("div", { class: "ks-pool-wrap" }, [
      el("p", { class: "ks-pool-label", text: "단어를 눌러 주어방부터 차례로 놓아요. 방을 누르면 다시 돌아와요." }),
      poolRow
    ]));

    if (run.result) {
      wrap.appendChild(el("section", { class: "card ks-fb " + (run.result.ok ? "is-ok" : "is-bad"), id: "ksFeedback" }, [
        el("b", { class: "ks-fb-title", text: run.result.ok ? "정답이에요! 🎉" : "조금 달라요 — 정답을 보고 다시 놓아 봐요" }),
        el("p", { class: "ks-fb-answer", lang: "en", text: run.result.answer }),
        el("p", { class: "ks-fb-note", text: item.note || "" })
      ]));
      wrap.appendChild(el("div", { class: "ks-actions" }, [
        el("button", {
          class: "btn btn-ghost btn-wide", type: "button", id: "ksReset",
          on: { click: kessamReset }
        }, ["다시 놓기"]),
        el("button", {
          class: "btn btn-primary btn-wide", type: "button", id: "ksNext",
          on: { click: kessamNext }
        }, ["다음 문장"])
      ]));
    } else {
      wrap.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "ksCheck",
        disabled: run.rooms.indexOf(null) >= 0 ? "disabled" : null,
        on: { click: kessamCheck }
      }, ["확인"]));
    }
    return wrap;
  }

  /* ------------------------------------------------------------
   * 영어인바디 진단 + 듀얼 멘토 복습 노트
   * ------------------------------------------------------------ */

  function openTwoBody() {
    Speech.stop();
    v20StopRecog();
    if (!UI.two) UI.two = { phase: "intro", idx: 0, answers: [], result: null };
    if (UI.two.phase === "quiz" && (!UI.two.answers || UI.two.answers.length === 0)) UI.two.phase = "intro";
    UI.view = "twobody";
    render();
  }

  function twoStart() {
    UI.two = { phase: "quiz", idx: 0, answers: [], result: null };
    UI.view = "twobody";
    render();
  }

  function twoPrev() {
    var run = UI.two;
    if (!run) return;
    if (run.idx > 0) { run.idx -= 1; render(); }
  }

  function twoPick(optIdx) {
    var run = UI.two;
    if (!run) return;
    run.answers[run.idx] = optIdx;
    if (run.idx + 1 < TM().questions.length) { run.idx += 1; render(); return; }
    var had = !!S.two.last();
    var res = TM().diagnose(run.answers);
    run.result = res;
    run.phase = "result";
    S.two.save(res);
    if (!had) S.addXp(10);
    beep("win");
    render();
  }

  function twoMentorNoteData() {
    return TM().mentorNote(S.get(), S.sip.all(), C.dateKey());
  }

  function twoMentorCard(opts) {
    var note = twoMentorNoteData();
    var id = (opts && opts.id) || "twoNote";
    var box = el("section", { class: "card two-note", id: id });
    box.appendChild(el("div", { class: "section-head section-head-tight" }, [
      el("h2", { text: "👩‍🏫 듀얼 멘토 복습 노트" }),
      el("span", { class: "section-right", text: note.week })
    ]));
    box.appendChild(el("p", { class: "two-note-lead", text: "최근 학습에서 자주 막힌 표현 3개와 이번 주 꿀팁·과제예요." }));
    var list = el("div", { class: "two-note-list" });
    note.expressions.forEach(function (ex, i) {
      list.appendChild(el("div", { class: "two-expr" }, [
        el("div", { class: "two-expr-line" }, [
          el("span", { class: "two-expr-x", text: "✕" }),
          el("span", { class: "two-expr-wrong", lang: "en", text: ex.wrong || "—" }),
          el("span", { class: "two-expr-src", text: ex.source })
        ]),
        el("div", { class: "two-expr-line is-right" }, [
          el("span", { class: "two-expr-o", text: "✓" }),
          el("span", { class: "two-expr-right", lang: "en", text: ex.right }),
          el("button", {
            class: "btn btn-ghost btn-tiny", type: "button", id: id + "-play-" + i,
            on: { click: function () { playEn(ex.right); } }
          }, ["듣기"]),
          el("button", {
            class: "btn btn-ghost btn-tiny", type: "button", id: id + "-sip-" + i,
            on: {
              click: function () {
                var others = note.expressions.map(function (e) { return e.right; });
                var item = TM().sipItemFor(ex, i, others);
                if (S.sip.add(item)) toast("복습에 담았어요 · 내일부터 나와요");
                else toast("이미 복습에 있어요");
              }
            }
          }, ["복습 담기"])
        ]),
        ex.why ? el("p", { class: "two-expr-why", text: ex.why }) : null
      ]));
    });
    box.appendChild(list);
    box.appendChild(el("div", { class: "two-mentor" }, [
      el("span", { class: "two-mentor-tag is-kr", text: "한국인 멘토" }),
      el("b", { class: "two-mentor-title", text: note.krMentor.title }),
      el("p", { class: "two-mentor-body", text: note.krMentor.body })
    ]));
    box.appendChild(el("div", { class: "two-mentor" }, [
      el("span", { class: "two-mentor-tag is-en", text: "원어민 멘토" }),
      el("b", { class: "two-mentor-title", text: note.nativeMentor.title }),
      el("p", { class: "two-mentor-body", text: note.nativeMentor.body })
    ]));
    box.appendChild(el("div", { class: "two-homework" }, [
      el("b", { text: note.assignment.title }),
      el("p", { text: note.assignment.body })
    ]));
    return box;
  }

  function twoBodyBanner() {
    var last = S.two.last();
    var T = TM();
    var course = last ? T.courseById(last.courseId) : null;
    return el("button", {
      class: "two-banner" + (last ? " is-done" : ""), type: "button", id: "twoBodyBanner",
      on: { click: openTwoBody }
    }, [
      el("span", { class: "two-banner-emoji", text: "🩻" }),
      el("span", { class: "two-banner-copy" }, [
        el("b", { class: "two-banner-title", text: "영어인바디 진단 · 9단계" }),
        el("span", { class: "two-banner-sub", text: last ? "내 단계 " + last.step + "단계 · " + (course ? course.name : "추천 코스") + " 처방" : "발음·듣기·속도·어휘·유창성 10문항 3분 진단" })
      ]),
      icon("chevron", "two-banner-chev")
    ]);
  }

  function twoStepGauge(step) {
    var gauge = el("div", { class: "two-gauge", role: "img", "aria-label": "9단계 중 " + step + "단계" });
    TM().levels.forEach(function (lv) {
      gauge.appendChild(el("span", {
        class: "two-step" + (lv.step === step ? " is-on" : "") + (lv.step < step ? " is-past" : ""),
        title: lv.step + "단계 " + lv.name
      }, [el("b", { text: String(lv.step) })]));
    });
    return gauge;
  }

  function twoAxisList(res) {
    var box = el("div", { class: "two-axes" });
    res.axes.forEach(function (a) {
      box.appendChild(v20Axis(a.emoji + " " + a.label, a.score, a.max, a.desc));
    });
    return box;
  }

  function viewTwoBody() {
    var T = TM();
    var run = UI.two || { phase: "intro", idx: 0, answers: [], result: null };
    var wrap = el("div", { class: "view view-twobody" });
    wrap.appendChild(el("div", { class: "two-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "twoBack", on: { click: function () { goTab("today"); } } }, ["← 오늘"]),
      el("span", { class: "two-nav-label", text: "영어인바디 진단" })
    ]));

    if (run.phase === "quiz") {
      var q = T.questions[run.idx];
      var axis = T.axisById(q.axis);
      wrap.appendChild(el("div", { class: "two-progress" }, [
        el("span", { class: "two-progress-label", text: (run.idx + 1) + " / " + T.questions.length }),
        el("span", { class: "two-progress-axis", text: axis.emoji + " " + axis.label })
      ]));
      wrap.appendChild(bar(C.percent(run.idx, T.questions.length), "green"));
      wrap.appendChild(el("section", { class: "card two-q", id: "twoQ" }, [
        el("p", { class: "two-q-text", text: q.q })
      ]));
      var opts = el("div", { class: "two-opts" });
      q.opts.forEach(function (o, i) {
        opts.appendChild(el("button", {
          class: "two-opt", type: "button", id: "twoOpt-" + i,
          on: { click: function () { twoPick(i); } }
        }, [el("span", { class: "two-opt-num", text: String(i + 1) }), el("span", { class: "two-opt-text", text: o.text })]));
      });
      wrap.appendChild(opts);
      if (run.idx > 0) {
        wrap.appendChild(el("button", { class: "btn btn-ghost btn-small", type: "button", id: "twoPrev", on: { click: twoPrev } }, ["← 이전 문항"]));
      }
      return wrap;
    }

    if (run.phase === "result" && run.result) {
      var res = run.result;
      wrap.appendChild(viewHead("🩻 내 영어인바디", "5개 항목 점수와 9단계 레벨, 맞춤 코스를 처방했어요"));
      var hero = el("section", { class: "two-result", id: "twoResult" }, [
        el("p", { class: "two-result-label", text: "내 영어 몸 상태" }),
        el("p", { class: "two-result-step", text: res.step + "단계" }),
        el("p", { class: "two-result-name", text: res.level.name + " · " + res.pct + "점" }),
        twoStepGauge(res.step),
        el("p", { class: "two-result-desc", text: res.level.desc + " 하루 " + res.level.minutes + "분이면 충분해요." })
      ]);
      wrap.appendChild(hero);

      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "5개 항목" }),
        el("span", { class: "section-right", text: "가장 약한 곳: " + res.prescription.weakest.label })
      ]));
      wrap.appendChild(twoAxisList(res));

      wrap.appendChild(el("section", { class: "card two-rx", id: "twoRx" }, [
        el("div", { class: "two-rx-head" }, [
          el("span", { class: "two-rx-emoji", text: res.course.emoji }),
          el("div", { class: "two-rx-copy" }, [
            el("b", { class: "two-rx-title", text: "추천 코스 · " + res.course.name }),
            el("span", { class: "two-rx-sub", text: res.course.desc })
          ])
        ]),
        el("p", { class: "two-rx-reason", text: res.prescription.reason }),
        el("ol", { class: "two-rx-plan" }, res.prescription.plan.map(function (p) {
          return el("li", { text: p });
        }))
      ]));

      wrap.appendChild(twoMentorCard({ id: "twoNoteResult" }));

      wrap.appendChild(el("div", { class: "two-actions" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "twoRedo", on: { click: twoStart } }, ["다시 진단하기"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "twoHome", on: { click: function () { goTab("today"); } } }, ["오늘로"])
      ]));
      return wrap;
    }

    /* 소개 화면 */
    wrap.appendChild(viewHead("🩻 영어인바디 진단", "발음·듣기·속도·어휘·유창성 5개 항목 10문항 — 3분이면 내 영어 몸 상태가 나와요"));
    var last = S.two.last();
    if (last) {
      var lastCourse = T.courseById(last.courseId);
      wrap.appendChild(el("button", {
        class: "card two-last", type: "button", id: "twoLastCard",
        on: { click: function () { UI.two = { phase: "result", idx: 0, answers: last.answers, result: T.diagnose(last.answers) }; UI.view = "twobody"; render(); } }
      }, [
        el("span", { class: "two-last-label", text: "지난 진단" }),
        el("b", { class: "two-last-step", text: last.step + "단계 · " + last.pct + "점" }),
        el("span", { class: "two-last-course", text: (lastCourse ? lastCourse.emoji + " " + lastCourse.name : "추천 코스") + " · 결과 다시 보기 →" })
      ]));
    }

    var axes = el("div", { class: "two-axis-cards" });
    T.axes.forEach(function (a) {
      axes.appendChild(el("div", { class: "two-axis-card" }, [
        el("span", { class: "two-axis-emoji", text: a.emoji }),
        el("b", { class: "two-axis-name", text: a.label }),
        el("span", { class: "two-axis-desc", text: a.desc })
      ]));
    });
    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "5개 항목 진단" }),
      el("span", { class: "section-right", text: "10문항 · 3분" })
    ]));
    wrap.appendChild(axes);
    wrap.appendChild(el("section", { class: "card two-intro" }, [
      el("p", { text: "정답은 없어요. 지금 내 상태에 가장 가까운 것을 고르면, 1~9단계 레벨과 맞춤 코스(왕초보·여행·비즈니스 등)를 처방해 드려요." }),
      el("p", { class: "two-intro-tip", text: "VOD·AI 진단처럼 1~9단계로 나오고, 결과는 홈 배너에 계속 남아요." })
    ]));
    wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "twoStart", on: { click: twoStart } }, [last ? "다시 진단하기" : "진단 시작하기"]));
    wrap.appendChild(twoMentorCard({ id: "twoNoteIntro" }));
    return wrap;
  }

  /* ------------------------------------------------------------
   * 한 장 중국어 지도 · 단골 실수
   * ------------------------------------------------------------ */

  function openNodetour() {
    Speech.stop();
    v20StopRecog();
    UI.view = "nodetour";
    render();
  }

  function nodetourMapsOf(levelId) {
    return NT().byLevel(levelId);
  }

  function viewNodetour() {
    var N = NT();
    var counts = N.counts();
    var done = S.nodetour.doneCount();
    var wrap = el("div", { class: "view view-nodetour" });
    wrap.appendChild(el("div", { class: "two-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "ndBackHome", on: { click: function () { goTab("today"); } } }, ["← 오늘"]),
      el("span", { class: "two-nav-label", text: "중국어 모드" })
    ]));
    wrap.appendChild(viewHead("🗺️ 한 장 중국어 지도", "지도 " + counts.total + "장으로 성조부터 인사·식당·의견까지 — 맨 아래 단골 실수만 봐도 시험은 통과해요"));

    wrap.appendChild(el("section", { class: "card nd-summary" }, [
      el("div", { class: "section-head section-head-tight" }, [
        el("h2", { text: "학습 진행" }),
        el("span", { class: "section-right", text: "학습 " + done + " / " + counts.total })
      ]),
      bar(C.percent(done, counts.total), "orange"),
      el("div", { class: "nd-stat-row" }, N.levels.map(function (lv) {
        return el("div", { class: "nd-stat" }, [
          el("b", { text: String(N.byLevel(lv.id).length) }),
          el("span", { text: lv.name })
        ]);
      }))
    ]));

    N.levels.forEach(function (lv) {
      var maps = nodetourMapsOf(lv.id);
      wrap.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: lv.emoji + " " + lv.name + " " + maps.length + "장" }),
        el("span", { class: "section-right", text: "A4 인쇄 가능" })
      ]));
      wrap.appendChild(el("p", { class: "nd-level-desc", text: lv.desc }));
      var list = el("div", { class: "nd-list" });
      maps.forEach(function (m) {
        var rec = S.nodetour.record(m.id);
        list.appendChild(el("button", {
          class: "nd-row" + (rec.done ? " is-done" : ""),
          type: "button", id: "ndMap-" + m.id,
          on: { click: function () { openNodetourMap(m.id); } }
        }, [
          el("span", { class: "nd-row-emoji", text: m.emoji }),
          el("span", { class: "nd-row-copy" }, [
            el("span", { class: "nd-row-title", text: m.no + ". " + m.title }),
            el("span", { class: "nd-row-sub", text: m.sub + " · " + m.lines.length + "문장" })
          ]),
          el("span", { class: "nd-row-state", text: rec.done ? "✓" : "열기" })
        ]));
      });
      wrap.appendChild(list);
    });

    wrap.appendChild(el("section", { class: "card tip-card" }, [
      el("span", { class: "tip-emoji", text: "🖨️" }),
      el("p", { class: "tip-copy", text: "각 지도에서 A4 요약지·문제지를 뽑아 사무실 프린터로 풀 수 있어요. 단골 실수만 모아 뽑아도 좋아요." })
    ]));
    return wrap;
  }

  function openNodetourMap(id) {
    var m = NT().byId(id);
    if (!m) { UI.view = "nodetour"; render(); return; }
    Speech.stop();
    v20StopRecog();
    UI.nodetour = { mapId: id, printMode: "summary", flash: {} };
    UI.view = "nodetourMap";
    render();
  }

  function nodetourSpeakAll(map, idx) {
    var i = idx || 0;
    if (i >= map.lines.length) return;
    var ok = Speech.speakCue(map.lines[i].zh, ZH_LOC, 0.8, function () {
      if (typeof setTimeout === "function") setTimeout(function () { nodetourSpeakAll(map, i + 1); }, 260);
    });
    if (!ok && i === 0) toast("이 브라우저에서는 음성 재생을 지원하지 않아요.");
  }

  function nodetourSpoke(mapId, i) {
    var rec = S.nodetour.record(mapId);
    var mask = (rec.spoke || 0) | (1 << i);
    S.nodetour.mark(mapId, { spoke: mask });
    if (UI.nodetour) UI.nodetour.flash[i] = true;
    beep("tap");
    render();
  }

  function nodetourDone(mapId) {
    var m = NT().byId(mapId);
    if (!m) return;
    var wasDone = S.nodetour.record(mapId).done;
    S.nodetour.mark(mapId, { done: true });
    if (!wasDone) { S.addXp(8); beep("win"); toast("지도 한 장 완료! +8 XP"); }
    else beep("tap");
    render();
  }

  function openNodetourPrint(mapId, mode) {
    UI.nodetour = UI.nodetour || { mapId: mapId, printMode: mode, flash: {} };
    UI.nodetour.mapId = mapId;
    UI.nodetour.printMode = mode === "quiz" ? "quiz" : "summary";
    Speech.stop();
    UI.view = "nodetourPrint";
    render();
  }

  function viewNodetourMap() {
    var N = NT();
    var run = UI.nodetour;
    if (!run) { UI.view = "nodetour"; return el("div", { class: "view" }); }
    var map = N.byId(run.mapId) || N.maps[0];
    var rec = S.nodetour.record(map.id);
    var wrap = el("div", { class: "view view-nodetour-map" });

    wrap.appendChild(el("div", { class: "two-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "ndBack", on: { click: openNodetour } }, ["← 지도 목록"]),
      el("span", { class: "two-nav-label", text: N.levelName(map.level) + " · " + map.no })
    ]));

    wrap.appendChild(el("section", { class: "nd-head" }, [
      el("span", { class: "nd-head-emoji", text: map.emoji }),
      el("div", { class: "nd-head-copy" }, [
        el("p", { class: "nd-head-level", text: N.levelName(map.level) + " · " + map.lines.length + "문장" }),
        el("h2", { class: "nd-head-title", text: map.title }),
        el("p", { class: "nd-head-sub", text: map.sub })
      ])
    ]));

    wrap.appendChild(el("div", { class: "nd-audio-row" }, [
      el("button", { class: "btn btn-blue btn-small", type: "button", id: "ndPlayAll", on: { click: function () { nodetourSpeakAll(map, 0); } } }, [icon("speaker", "btn-ico"), "전체 듣기"]),
      el("span", { class: "nd-audio-note", text: "한 줄씩 누르면 그 문장만 들려요" })
    ]));

    var lines = el("div", { class: "nd-lines" });
    map.lines.forEach(function (l, i) {
      var spoke = !!(rec.spoke && ((rec.spoke >> i) & 1));
      lines.appendChild(el("div", { class: "nd-line" + (spoke ? " is-spoke" : "") }, [
        el("div", { class: "nd-line-top" }, [
          el("span", { class: "nd-zh", lang: "zh", text: l.zh }),
          el("button", { class: "btn btn-ghost btn-tiny", type: "button", id: "ndPlay-" + i, on: { click: function () { playZh(l.zh); S.nodetour.mark(map.id, { heard: true }); } } }, ["🔊"]),
          el("button", { class: "btn btn-ghost btn-tiny", type: "button", id: "ndPlaySlow-" + i, on: { click: function () { playZh(l.zh, 0.6); } } }, ["🐢"]),
          el("button", {
            class: "btn " + (spoke ? "btn-primary" : "btn-ghost") + " btn-tiny", type: "button", id: "ndSpoke-" + i,
            "aria-pressed": spoke ? "true" : "false",
            on: { click: function () { nodetourSpoke(map.id, i); } }
          }, [spoke ? "따라 말함 ✓" : "따라 말해요"])
        ]),
        el("p", { class: "nd-pinyin", text: l.pinyin }),
        el("p", { class: "nd-ko", text: l.ko }),
        el("p", { class: "nd-note", text: l.note })
      ]));
    });
    wrap.appendChild(lines);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "⚠️ 한국인 단골 실수" }),
      el("span", { class: "section-right", text: map.mistakes.length + "개" })
    ]));
    var box = el("div", { class: "nd-mistakes", id: "ndMistakes" });
    map.mistakes.forEach(function (mk, i) {
      box.appendChild(el("div", { class: "nd-mistake" }, [
        el("p", { class: "nd-mistake-row is-wrong" }, [
          el("span", { class: "nd-mistake-mark", text: "✕" }),
          el("span", { class: "nd-mistake-text", lang: "zh", text: mk.wrong })
        ]),
        el("p", { class: "nd-mistake-row is-right" }, [
          el("span", { class: "nd-mistake-mark", text: "✓" }),
          el("span", { class: "nd-mistake-text", lang: "zh", text: mk.right })
        ]),
        el("p", { class: "nd-mistake-why", text: mk.why }),
        el("button", {
          class: "btn btn-ghost btn-tiny", type: "button", id: "ndSip-" + i,
          on: {
            click: function () {
              var item = N.sipItem(map, i);
              if (S.sip.add(item)) toast("복습에 담았어요 · 내일부터 나와요");
              else toast("이미 복습에 있어요");
            }
          }
        }, ["복습 담기"])
      ]));
    });
    wrap.appendChild(box);

    wrap.appendChild(el("div", { class: "nd-actions" }, [
      el("button", {
        class: "btn " + (rec.done ? "btn-ghost" : "btn-primary") + " btn-wide", type: "button", id: "ndDone",
        on: { click: function () { nodetourDone(map.id); } }
      }, [rec.done ? "✓ 학습 완료한 지도예요" : "이 지도 학습 완료 (+8 XP)"]),
      el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "ndPrintSummary", on: { click: function () { openNodetourPrint(map.id, "summary"); } } }, ["🖨️ A4 요약지"]),
      el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "ndPrintQuiz", on: { click: function () { openNodetourPrint(map.id, "quiz"); } } }, ["🖨️ A4 문제지"])
    ]));

    var next = N.nextOf(map.id);
    if (next) {
      wrap.appendChild(el("button", {
        class: "card nd-next", type: "button", id: "ndNextMap",
        on: { click: function () { openNodetourMap(next.id); } }
      }, [
        el("span", { class: "nd-next-label", text: "다음 지도" }),
        el("b", { text: next.emoji + " " + next.no + ". " + next.title }),
        el("span", { class: "nd-next-go", text: "바로 가기 →" })
      ]));
    }
    return wrap;
  }

  function viewNodetourPrint() {
    var N = NT();
    var run = UI.nodetour;
    var map = run ? N.byId(run.mapId) : null;
    if (!map) { UI.view = "nodetour"; return el("div", { class: "view" }); }
    var mode = run.printMode === "quiz" ? "quiz" : "summary";
    var model = N.printModel(map, mode);
    var wrap = el("div", { class: "view view-nodetour-print" });

    wrap.appendChild(el("div", { class: "sheet-nav no-print" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "ndPrintBack", on: { click: function () { UI.view = "nodetourMap"; render(); } } }, ["← 지도"]),
      el("button", { class: "btn " + (mode === "summary" ? "btn-primary" : "btn-ghost") + " btn-small", type: "button", id: "ndPrintSummary", on: { click: function () { openNodetourPrint(map.id, "summary"); } } }, ["요약지"]),
      el("button", { class: "btn " + (mode === "quiz" ? "btn-primary" : "btn-ghost") + " btn-small", type: "button", id: "ndPrintQuiz", on: { click: function () { openNodetourPrint(map.id, "quiz"); } } }, ["문제지"]),
      el("button", { class: "btn btn-blue btn-small", type: "button", id: "ndPrint", on: { click: printSheet } }, [icon("printer", "btn-ico"), "인쇄"])
    ]));

    var paper = el("section", { class: "ls-paper nd-paper", id: "ndPaper" });
    paper.appendChild(el("div", { class: "ls-head nd-paper-head" }, [
      el("p", { class: "ls-brand", text: "킹링고 · 돌아가지 않는 중국어 · " + N.levelName(map.level) }),
      el("h2", { class: "ls-title", text: model.title + (mode === "quiz" ? " (문제지)" : " (요약지)") }),
      el("p", { class: "ls-sub", text: model.rows.length + "문장 · " + (mode === "quiz" ? "병음과 뜻을 써 보세요" : "한자 · 병음 · 뜻을 한눈에") }),
      el("div", { class: "ls-meta" }, [
        el("span", {}, [el("i", { text: "이름" }), el("b", { class: "ls-blank" })]),
        el("span", {}, [el("i", { text: "날짜" }), el("b", { class: "ls-blank is-short" })]),
        el("span", {}, [el("i", { text: "점수" }), el("b", { class: "ls-blank is-short" }), el("i", { text: "/ " + (model.rows.length + model.mistakes.length) })])
      ])
    ]));

    var table = el("div", { class: "nd-table" });
    table.appendChild(el("div", { class: "nd-tr nd-thead" }, [
      el("span", { class: "nd-td nd-no", text: "No" }),
      el("span", { class: "nd-td nd-zh", text: "중국어" }),
      el("span", { class: "nd-td nd-py", text: "병음" }),
      el("span", { class: "nd-td nd-ko", text: "뜻" })
    ]));
    model.rows.forEach(function (r) {
      table.appendChild(el("div", { class: "nd-tr" }, [
        el("span", { class: "nd-td nd-no", text: String(r.no) }),
        el("span", { class: "nd-td nd-zh", lang: "zh", text: r.zh }),
        el("span", { class: "nd-td nd-py" + (mode === "quiz" ? " is-blank" : ""), text: mode === "quiz" ? "" : r.pinyin }),
        el("span", { class: "nd-td nd-ko" + (mode === "quiz" ? " is-blank" : ""), text: mode === "quiz" ? "" : r.ko })
      ]));
    });
    paper.appendChild(table);

    var mBox = el("div", { class: "nd-paper-mistakes" }, [
      el("p", { class: "nd-paper-sec", text: mode === "quiz" ? "한국인 단골 실수 — 바르게 고쳐 쓰세요" : "한국인 단골 실수 (✕ → ✓)" })
    ]);
    model.mistakes.forEach(function (mk, i) {
      mBox.appendChild(el("div", { class: "nd-paper-mistake" }, [
        el("p", { class: "nd-pm-wrong", lang: "zh", text: (i + 1) + ". " + mk.wrong }),
        el("p", { class: "nd-pm-right" + (mode === "quiz" ? " is-blank" : ""), lang: mode === "quiz" ? null : "zh", text: mode === "quiz" ? "✓______________________" : mk.right }),
        el("p", { class: "nd-pm-why", text: mk.why })
      ]));
    });
    paper.appendChild(mBox);
    paper.appendChild(el("p", { class: "nd-paper-foot", text: "킹링고 · 한 장 중국어 지도 — 소리 내어 3번, 손으로 1번." }));
    wrap.appendChild(paper);
    return wrap;
  }

/* eslint-disable */
  /* ============================================================
   * 🥚 에그 스토리 · 드라마 파닉스 · 그림 단어 (v22)
   * ============================================================ */

  function EG() { return global.KING_EGG; }

  var eggNodes = {};

  /** 화면에 그린 요소를 id로 찾습니다. (브라우저에서는 getElementById, 시험용 DOM에서는 색인) */
  function eggDom(id) {
    if (document && typeof document.getElementById === "function") {
      var found = document.getElementById(id);
      if (found) return found;
    }
    return eggNodes[id] || null;
  }

  function eggIndex(root) {
    eggNodes = {};
    (function walk(node) {
      if (!node) return;
      if (node.getAttribute) {
        var id = node.getAttribute("id");
        if (id) eggNodes[id] = node;
      }
      var kids = node.children;
      if (kids && kids.length) {
        for (var i = 0; i < kids.length; i++) walk(kids[i]);
      }
    })(root);
    return root;
  }

  function eggTone(freq, durMs, strong) {
    if (!S.get().prefs.sound) return;
    try {
      var Ctor = global.AudioContext || global.webkitAudioContext;
      if (!Ctor) return;
      audioCtx = audioCtx || new Ctor();
      if (audioCtx.state === "suspended" && audioCtx.resume) audioCtx.resume();
      var now = audioCtx.currentTime;
      var secs = Math.max(0.08, (Number(durMs) || 120) / 1000);
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = strong ? "triangle" : "sine";
      osc.frequency.value = Number(freq) || 523.25;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(strong ? 0.13 : 0.07, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + secs);
      osc.start(now);
      osc.stop(now + secs + 0.03);
    } catch (e) { /* 소리는 없어도 됩니다 */ }
  }

  function openEgg(tab) {
    Speech.stop();
    VoiceRec.stop();
    OutRec.stop();
    v20StopRecog();
    v20ClearTimers();
    eggChantStop(false);
    UI.egg.tab = tab || UI.egg.tab || "story";
    UI.view = "egg";
    render();
  }

  /* ---------- 리듬 챈트 ---------- */

  function eggChantStop(keepLine) {
    var ch = UI.egg && UI.egg.chant;
    if (ch && ch.timers && typeof clearTimeout === "function") {
      ch.timers.forEach(function (t) { clearTimeout(t); });
    }
    if (ch) ch.timers = [];
    if (ch) ch.on = false;
    if (!keepLine && UI.egg) UI.egg.chant = null;
  }

  function eggPaintChant() {
    var ch = UI.egg.chant;
    var story = EG().storyById(UI.egg.storyId);
    if (!story) return;
    story.lines.forEach(function (line, i) {
      var node = eggDom("eggLine-" + i);
      if (!node || !node.classList) return;
      if (ch && ch.on && ch.line === i) node.classList.add("is-rhythm");
      else node.classList.remove("is-rhythm");
    });
    var state = eggDom("eggChantState");
    if (state) {
      state.textContent = !ch || !ch.on
        ? "4박자로 한 문장씩 · " + ((story && story.bpm) || 100) + " BPM"
        : "▶ " + (ch.line + 1) + "번째 문장 · " + ch.plan.bpm + " BPM";
    }
    var btn = eggDom("eggChant");
    if (btn && btn.classList) {
      if (ch && ch.on) btn.classList.add("is-on");
      else btn.classList.remove("is-on");
    }
  }

  function eggChantStart(story) {
    var plan = EG().chantPlan(story);
    eggChantStop(false);
    UI.egg.chant = { on: true, plan: plan, line: 0, step: 0, timers: [] };
    eggTone(plan.steps[0].freq, plan.steps[0].durMs, true);
    render();
    eggPaintChant();
    if (typeof setTimeout !== "function") return;

    plan.steps.slice(1).forEach(function (st) {
      var t = setTimeout(function () {
        if (!UI.egg.chant || !UI.egg.chant.on) return;
        UI.egg.chant.step = st.lineIndex * 4 + st.beat;
        eggTone(st.freq, st.durMs, st.strong);
        if (st.strong) {
          UI.egg.chant.line = st.lineIndex;
          eggPaintChant();
        }
      }, st.atMs);
      UI.egg.chant.timers.push(t);
    });
    var end = setTimeout(function () {
      if (!UI.egg.chant || !UI.egg.chant.on) return;
      eggChantStop(false);
      S.egg.chantPlayed(story.id, story.lines.length);
      toast("리듬 챈트 한 바퀴! " + story.lines.length + "문장을 따라 말했어요");
      render();
    }, plan.totalMs + 150);
    UI.egg.chant.timers.push(end);
  }

  function eggChantToggle(story) {
    if (UI.egg.chant && UI.egg.chant.on) {
      eggChantStop(false);
      render();
      return;
    }
    eggChantStart(story);
  }

  /* ---------- 스토리북 ---------- */

  function eggStoryList() {
    var E = EG();
    var wrap = el("div", { class: "egg-list" });
    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "생활 장면 스토리" }),
      el("span", { class: "section-right", text: E.STORIES.length + "편" })
    ]));
    E.STORIES.forEach(function (story) {
      var rec = S.egg.story(story.id);
      var heard = Object.keys(rec.heard || {}).length;
      var bits = [story.lines.length + "장면"];
      if (heard) bits.push("들은 문장 " + heard + "/" + story.lines.length);
      if (rec.chant) bits.push("챈트 " + rec.chant + "회");
      if (rec.done) bits.push("완료 ✓");
      wrap.appendChild(el("button", {
        class: "egg-story" + (rec.done ? " is-done" : ""),
        type: "button",
        id: "eggStory-" + story.id,
        on: { click: function () { openEggStory(story.id); } }
      }, [
        el("span", { class: "egg-story-emoji", text: story.emoji }),
        el("span", { class: "egg-story-copy" }, [
          el("span", { class: "egg-story-title", text: story.title + " · " + story.titleEn }),
          el("span", { class: "egg-story-sub", text: story.sub }),
          el("span", { class: "egg-story-meta", text: bits.join(" · ") })
        ]),
        el("span", { class: "egg-story-state", text: rec.done ? "다시 보기" : "콕!" })
      ]));
    });
    wrap.appendChild(el("p", { class: "footnote", text: "문장 카드를 누르면 원어민 발음이 바로 나오고 한국어 뜻이 펼쳐져요. 「리듬 챈트」를 켜면 4박자에 맞춰 한 문장씩 불이 들어옵니다." }));
    return eggIndex(wrap);
  }

  function openEggStory(id) {
    Speech.stop();
    eggChantStop(false);
    UI.egg.storyId = id;
    UI.view = "eggStory";
    render();
  }

  function viewEggStory() {
    var E = EG();
    var story = E.storyById(UI.egg.storyId) || E.STORIES[0];
    var rec = S.egg.story(story.id);
    var heard = Object.keys(rec.heard || {}).length;
    var wrap = el("div", { class: "view view-egg-story" });

    wrap.appendChild(el("div", { class: "egg-crumb" }, [
      el("button", {
        class: "back-link", type: "button", id: "eggBackHome",
        on: { click: function () { eggChantStop(false); UI.egg.tab = "story"; UI.view = "egg"; render(); } }
      }, [icon("back", "back-ico"), el("span", { text: "에그 스토리" })]),
      el("button", {
        class: "btn btn-ghost btn-tiny", type: "button", id: "eggNextStory",
        on: {
          click: function () {
            var idx = E.STORIES.indexOf(story);
            var next = E.STORIES[(idx + 1) % E.STORIES.length];
            openEggStory(next.id);
          }
        }
      }, ["다음 이야기 →"])
    ]));

    wrap.appendChild(el("div", { class: "view-head egg-story-head" }, [
      el("span", { class: "egg-story-big", text: story.emoji }),
      el("div", {}, [
        el("h1", { class: "view-title", text: story.title }),
        el("p", { class: "view-sub", text: story.titleEn + " · " + story.sub })
      ])
    ]));

    wrap.appendChild(el("section", { class: "card egg-chant-card" }, [
      el("div", { class: "egg-chant-top" }, [
        el("div", {}, [
          el("p", { class: "egg-chant-title", text: "🎵 리듬 챈트" }),
          el("p", { class: "egg-chant-state", id: "eggChantState", text: "4박자로 한 문장씩 · " + story.bpm + " BPM" })
        ]),
        el("button", {
          class: "btn btn-blue btn-small egg-chant-btn" + (UI.egg.chant && UI.egg.chant.on ? " is-on" : ""),
          type: "button", id: "eggChant",
          on: { click: function () { eggChantToggle(story); } }
        }, [UI.egg.chant && UI.egg.chant.on ? "■ 챈트 멈추기" : "▶ 챈트 시작"])
      ]),
      el("p", { class: "egg-chant-help", text: "멜로디에 맞춰 문장이 하나씩 켜져요. 켜진 문장을 같이 소리 내어 말해 보세요." })
    ]));

    var lines = el("div", { class: "egg-lines" });
    var activeLine = UI.egg.chant && UI.egg.chant.on ? UI.egg.chant.line : -1;
    story.lines.forEach(function (line, i) {
      var heardIt = !!(rec.heard && rec.heard[String(i)]);
      lines.appendChild(el("button", {
        class: "egg-line" + (heardIt ? " is-heard is-open" : "") + (activeLine === i ? " is-rhythm" : ""),
        type: "button",
        id: "eggLine-" + i,
        on: { click: function (e) { eggLineTap(story, i, e && e.target); } }
      }, [
        el("span", { class: "egg-line-who" }, [
          el("span", { class: "egg-line-emoji", text: line.emoji }),
          el("span", { class: "egg-line-name", text: line.who })
        ]),
        el("span", { class: "egg-line-body" }, [
          el("span", { class: "egg-line-en", lang: "en", text: line.en }),
          el("span", { class: "egg-line-ko", text: line.ko }),
          el("span", { class: "egg-line-tap", text: "콕 눌러 듣기" })
        ])
      ]));
    });
    wrap.appendChild(lines);

    wrap.appendChild(el("div", { class: "egg-line-foot" }, [
      el("span", { class: "egg-heard", id: "eggHeard", text: "들은 문장 " + heard + " / " + story.lines.length }),
      el("button", {
        class: "btn " + (rec.done ? "btn-ghost" : "btn-primary") + " btn-small",
        type: "button", id: "eggStoryDone",
        on: { click: function () { eggFinishStory(story); } }
      }, [rec.done ? "완료 ✓" : "이야기 완료 · +" + E.storyXp + " XP"])
    ]));

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "🙋 나라면? — 이야기 이어 말하기" }),
      el("span", { class: "section-right", text: E.promptsOf(story).length + "질문" })
    ]));
    var ex = el("div", { class: "egg-exps" });
    E.promptsOf(story).forEach(function (prompt) {
      ex.appendChild(prompt.kind === "why" ? eggWhyCard(story, prompt) : eggSwapCard(story, prompt));
    });
    wrap.appendChild(ex);
    return eggIndex(wrap);
  }

  function eggLineTap(story, index, target) {
    var line = story.lines[index];
    if (!line) return;
    playEn(line.en, 0.9);
    S.egg.lineHeard(story.id, index);
    var card = eggDom("eggLine-" + index);
    if (card && card.classList) {
      card.classList.add("is-open");
      card.classList.add("is-heard");
    }
    var label = eggDom("eggHeard");
    if (label) {
      var rec = S.egg.story(story.id);
      label.textContent = "들은 문장 " + Object.keys(rec.heard || {}).length + " / " + story.lines.length;
    }
  }

  function eggFinishStory(story) {
    var E = EG();
    var res = S.egg.finish(story.id, E.storyXp);
    if (res.first) {
      confetti();
      beep("win");
      toast("「" + story.title + "」 완료 +" + res.xp + " XP");
    } else {
      toast("이미 완료한 이야기예요. 몇 번이든 다시 들어도 좋아요!");
    }
    render();
  }

  /* ---------- 「나라면?」 ---------- */

  function eggFbNode(prompt) {
    var fb = UI.egg.expFb[prompt.id];
    if (!fb) return null;
    var tone = fb.tone === "great" ? "is-great" : fb.tone === "good" ? "is-good"
      : fb.tone === "close" ? "is-close" : "is-again";
    var title = fb.tone === "great" ? "완벽해요! 원어민처럼 말했어요"
      : fb.tone === "good" ? "좋아요! 그대로 써도 돼요"
        : fb.tone === "close" ? "거의 다 왔어요" : "다시 한 번 해 볼까요?";
    return el("div", { class: "egg-exp-fb " + tone, id: "eggExpFb-" + prompt.id }, [
      el("p", { class: "egg-fb-title", text: title + " (" + fb.score + "점)" }),
      el("p", { class: "egg-fb-desc", text: fb.best ? "모범 문장: " + fb.best : "" }),
      el("div", { class: "egg-fb-actions" }, [
        el("button", {
          class: "btn btn-ghost btn-tiny", type: "button", id: "eggExpPlay-" + prompt.id,
          on: { click: function () { playEn(fb.best || prompt.base); } }
        }, ["🔊 모범 문장 듣기"]),
        el("button", {
          class: "btn " + (UI.egg.saved[prompt.id] ? "btn-ghost" : "btn-blue") + " btn-tiny",
          type: "button", id: "eggExpSave-" + prompt.id,
          on: { click: function () { eggSaveSip(prompt); } }
        }, [UI.egg.saved[prompt.id] ? "복습에 담김 ✓" : "🔁 복습에 담기"])
      ])
    ]);
  }

  function eggInput(prompt, typed) {
    var input = el("input", {
      class: "egg-exp-input", id: "eggExpIn-" + prompt.id, type: "text",
      placeholder: "여기에 영어로 말해 보세요",
      autocomplete: "off", autocapitalize: "off", spellcheck: "false",
      "aria-label": "내가 말한 문장"
    });
    input.value = typed;
    if (input.setAttribute) input.setAttribute("value", typed);
    return input;
  }

  function eggSwapCard(story, prompt) {
    var E = EG();
    var typed = typeof UI.egg.exp[prompt.id] === "string" ? UI.egg.exp[prompt.id] : prompt.base;
    var card = el("section", { class: "card egg-exp", id: "eggExp-" + prompt.id });
    card.appendChild(el("p", { class: "egg-exp-badge", text: "🔁 단어만 바꿔 말하기" }));
    card.appendChild(el("p", { class: "egg-exp-ask", text: prompt.ask }));
    card.appendChild(el("p", { class: "egg-exp-askko", text: prompt.askKo }));

    card.appendChild(el("div", { class: "egg-exp-base" }, [
      el("span", { class: "egg-exp-base-label", text: "기본 문장" }),
      el("span", { class: "egg-exp-base-en", lang: "en", text: prompt.base }),
      el("button", {
        class: "btn btn-ghost btn-tiny", type: "button", id: "eggExpHear-" + prompt.id,
        on: { click: function () { playEn(prompt.base); } }
      }, ["🔊"])
    ]));

    var chips = el("div", { class: "egg-swaps" });
    (prompt.swaps || []).forEach(function (sw, i) {
      chips.appendChild(el("button", {
        class: "egg-swap", type: "button", id: "eggSwap-" + prompt.id + "-" + i,
        on: { click: function (e) { eggSwapChip(prompt, sw, e && e.target); } }
      }, ["🔁 " + (sw.label || sw.from + " → " + sw.to)]));
    });
    card.appendChild(chips);

    card.appendChild(el("div", { class: "egg-exp-row" }, [
      eggInput(prompt, typed),
      el("button", {
        class: "btn btn-primary btn-small", type: "button", id: "eggExpGo-" + prompt.id,
        on: { click: function () { eggCheckExpand(story, prompt); } }
      }, ["확인"])
    ]));

    card.appendChild(el("div", { class: "egg-exp-row egg-exp-row-sub" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "eggExpMic-" + prompt.id,
        on: { click: function () { eggListen(prompt); } }
      }, [icon("mic", "btn-ico"), "말해보기"]),
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "eggExpReset-" + prompt.id,
        on: { click: function () { UI.egg.exp[prompt.id] = prompt.base; UI.egg.expFb[prompt.id] = null; render(); } }
      }, ["처음 문장으로"])
    ]));

    var fb = eggFbNode(prompt);
    if (fb) card.appendChild(fb);
    else card.appendChild(el("p", { class: "egg-exp-tip", text: "칩을 누르면 문장이 바뀌어요. 바꾼 문장을 소리 내어 읽고 확인을 눌러 보세요." }));
    return card;
  }

  function eggSwapChip(prompt, sw, target) {
    var input = eggDom("eggExpIn-" + prompt.id);
    var cur = input && typeof input.value === "string" && input.value ? input.value : (UI.egg.exp[prompt.id] || prompt.base);
    var next = EG().replaceWord(cur, sw.from, sw.to);
    UI.egg.exp[prompt.id] = next;
    UI.egg.expFb[prompt.id] = null;
    if (input) input.value = next;
    if (target && target.classList) target.classList.add("is-on");
    var fb = eggDom("eggExpFb-" + prompt.id);
    if (fb && fb.parentNode) {
      var tip = el("p", { class: "egg-exp-tip", text: "문장을 바꿨어요. 확인을 눌러 채점해 보세요." });
      fb.parentNode.replaceChild(tip, fb);
    }
  }

  function eggCheckExpand(story, prompt) {
    var input = eggDom("eggExpIn-" + prompt.id);
    var typed = input && typeof input.value === "string" ? input.value : (UI.egg.exp[prompt.id] || "");
    var res = EG().checkAnswer(typed, prompt, "en");
    UI.egg.exp[prompt.id] = typed;
    UI.egg.expFb[prompt.id] = res;
    S.egg.expandTried(story.id, prompt.id, { text: typed, score: res.score, ok: res.ok });
    if (res.ok) beep("win");
    if (res.tone === "empty") toast("영어로 한 문장을 써 보거나 칩을 눌러 바꿔 보세요");
    render();
  }

  function eggListen(prompt) {
    var Ctor = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!Ctor) {
      toast("이 브라우저는 말하기 인식을 지원하지 않아요. 칩을 누르거나 직접 써 보세요.");
      return;
    }
    stopRecognize();
    var rec;
    try {
      rec = new Ctor();
      rec.lang = "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.continuous = false;
      rec.onresult = function (ev) {
        var said = "";
        try { said = ev.results[0][0].transcript || ""; } catch (e) { said = ""; }
        UI.egg.exp[prompt.id] = said;
        var input = eggDom("eggExpIn-" + prompt.id);
        if (input) input.value = said;
        UI.egg.expFb[prompt.id] = EG().checkAnswer(said, prompt, "en");
        render();
      };
      rec.onerror = function (ev) {
        var msg = micErrorMessage(ev && ev.error);
        if (msg) toast(msg);
      };
      UI.recog = rec;
      rec.start();
      toast("듣고 있어요… 영어로 말해 보세요");
    } catch (e) {
      toast("마이크를 시작하지 못했어요. 직접 써 보세요.");
    }
  }

  function eggWhyCard(story, prompt) {
    var picked = UI.egg.why[prompt.id];
    var card = el("section", { class: "card egg-exp", id: "eggExp-" + prompt.id });
    card.appendChild(el("p", { class: "egg-exp-badge is-why", text: "🙋 열린 질문" }));
    card.appendChild(el("p", { class: "egg-exp-ask", text: prompt.ask }));
    card.appendChild(el("p", { class: "egg-exp-askko", text: prompt.askKo }));

    var opts = el("div", { class: "egg-whys" });
    (prompt.options || []).forEach(function (opt, i) {
      var on = picked === i;
      opts.appendChild(el("button", {
        class: "egg-why-opt" + (on ? (opt.good ? " is-good" : " is-bad") : ""),
        type: "button", id: "eggWhyOpt-" + prompt.id + "-" + i,
        on: { click: function () { eggWhyPick(story, prompt, i); } }
      }, [
        el("span", { class: "egg-why-en", lang: "en", text: opt.en }),
        el("span", { class: "egg-why-ko", text: opt.ko })
      ]));
    });
    card.appendChild(opts);

    if (typeof picked === "number") {
      var opt = prompt.options[picked] || {};
      card.appendChild(el("div", { class: "egg-exp-fb " + (opt.good ? "is-great" : "is-close") }, [
        el("p", { class: "egg-fb-title", text: opt.good ? "좋은 생각이에요! 이야기와 딱 맞아요" : "이야기와 조금 달라요 — 모범 답을 확인해 보세요" }),
        el("p", { class: "egg-fb-desc", text: "모범 답: " + prompt.model + " (" + prompt.modelKo + ")" }),
        el("div", { class: "egg-fb-actions" }, [
          el("button", {
            class: "btn btn-ghost btn-tiny", type: "button", id: "eggWhyPlay-" + prompt.id,
            on: { click: function () { playEn(prompt.model); } }
          }, ["🔊 듣기"]),
          el("button", {
            class: "btn " + (UI.egg.saved[prompt.id] ? "btn-ghost" : "btn-blue") + " btn-tiny",
            type: "button", id: "eggExpSave-" + prompt.id,
            on: { click: function () { eggSaveSip(prompt); } }
          }, [UI.egg.saved[prompt.id] ? "복습에 담김 ✓" : "🔁 복습에 담기"])
        ])
      ]));
    } else {
      card.appendChild(el("p", { class: "egg-exp-tip", text: "내 생각과 가장 가까운 답을 골라 보세요. 정답은 하나가 아니에요." }));
    }
    return card;
  }

  function eggWhyPick(story, prompt, idx) {
    UI.egg.why[prompt.id] = idx;
    var opt = prompt.options[idx] || {};
    S.egg.expandTried(story.id, prompt.id, {
      text: opt.en || "", score: opt.good ? 100 : 60, ok: !!opt.good
    });
    if (opt.good) beep("win");
    render();
  }

  function eggSaveSip(prompt) {
    var E = EG();
    var answer = E.sipSentence(prompt);
    var pool = prompt.kind === "swap"
      ? E.variants(prompt.base, prompt.swaps).map(function (v) { return v.text; })
      : [prompt.model].concat((prompt.options || []).map(function (o) { return o.en; }));
    var choices = [answer];
    pool.forEach(function (t) {
      if (t && choices.indexOf(t) < 0 && choices.length < 4) choices.push(t);
    });
    var item = S.sip.add({
      id: "egg-" + prompt.id,
      lang: "en",
      source: "egg",
      kind: "sentence",
      ask: "이렇게 말해 보세요",
      prompt: prompt.askKo || prompt.ask,
      sub: "에그 스토리 · 나라면?",
      answer: answer,
      choices: choices,
      speak: answer,
      note: prompt.modelKo || ""
    });
    if (!item) {
      toast("복습에 담지 못했어요");
      return;
    }
    S.egg.expandSaved();
    UI.egg.saved[prompt.id] = true;
    toast("복습 큐에 담았어요 · 1일 뒤에 다시 만나요");
    render();
  }

  /* ---------- 드라마 파닉스 ---------- */

  function eggPhonicsList() {
    var E = EG();
    var wrap = el("div", { class: "egg-list" });
    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "드라마 파닉스" }),
      el("span", { class: "section-right", text: E.PHONICS.length + "세트" })
    ]));
    E.PHONICS.forEach(function (set) {
      var rec = S.egg.phonicsSet(set.id);
      var done = E.phonicsDone(set, rec.heard);
      wrap.appendChild(el("button", {
        class: "egg-phset" + (rec.done ? " is-done" : ""),
        type: "button",
        id: "eggPhSet-" + set.id,
        on: { click: function () { openEggPhonics(set.id); } }
      }, [
        el("span", { class: "egg-phset-emoji", text: set.emoji }),
        el("span", { class: "egg-phset-copy" }, [
          el("span", { class: "egg-phset-title", text: set.title }),
          el("span", { class: "egg-phset-sub", text: set.sub }),
          el("span", { class: "egg-phset-meta", text: "들은 소리 " + done.heard + "/" + done.total + (rec.done ? " · 완료 ✓" : "") })
        ]),
        el("span", { class: "egg-phset-state", text: rec.done ? "다시" : "열기" })
      ]));
    });
    wrap.appendChild(el("p", { class: "footnote", text: "비슷하게 들리는 두 소리를 미니 대화로 익혀요. 소리 카드를 누르면 그 낱말만 따로 들을 수 있어요." }));
    return eggIndex(wrap);
  }

  function openEggPhonics(id) {
    Speech.stop();
    UI.egg.phonicsId = id;
    UI.view = "eggPhonicsSet";
    render();
  }

  function viewEggPhonicsSet() {
    var E = EG();
    var set = E.phonicsById(UI.egg.phonicsId) || E.PHONICS[0];
    var rec = S.egg.phonicsSet(set.id);
    var st = UI.egg.ph[set.id] || { answers: {} };
    UI.egg.ph[set.id] = st;
    var done = E.phonicsDone(set, rec.heard);
    var wrap = el("div", { class: "view view-egg-phonics-set" });

    wrap.appendChild(el("button", {
      class: "back-link", type: "button", id: "eggPhBack",
      on: { click: function () { UI.egg.tab = "phonics"; UI.view = "egg"; render(); } }
    }, [icon("back", "back-ico"), el("span", { text: "드라마 파닉스" })]));

    wrap.appendChild(el("div", { class: "view-head egg-story-head" }, [
      el("span", { class: "egg-story-big", text: set.emoji }),
      el("div", {}, [
        el("h1", { class: "view-title", text: set.title }),
        el("p", { class: "view-sub", text: set.sub })
      ])
    ]));

    var sounds = el("div", { class: "egg-sounds" });
    ["a", "b"].forEach(function (which) {
      var s = E.soundOf(set, which);
      var words = el("div", { class: "egg-sound-words" });
      (s.words || []).forEach(function (w, i) {
        words.appendChild(el("button", {
          class: "egg-sound-word" + (rec.heard && rec.heard[w] ? " is-heard" : ""),
          type: "button", id: "eggSW-" + set.id + "-" + which + "-" + i,
          on: { click: function () { eggSoundWord(set, w); } }
        }, [el("span", { lang: "en", text: w })]));
      });
      sounds.appendChild(el("section", { class: "card egg-sound is-" + which }, [
        el("div", { class: "egg-sound-top" }, [
          el("span", { class: "egg-sound-ip", text: s.ip }),
          el("span", { class: "egg-sound-ko", text: s.ko })
        ]),
        el("p", { class: "egg-sound-tip", text: s.tip }),
        words
      ]));
    });
    wrap.appendChild(sounds);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "🎭 미니 대화로 듣기" }),
      el("span", { class: "section-right", text: set.story.length + "문장" })
    ]));
    var story = el("div", { class: "egg-lines" });
    set.story.forEach(function (line, i) {
      story.appendChild(el("button", {
        class: "egg-line", type: "button", id: "eggPL-" + i,
        on: { click: function (e) { eggPhLine(line, e && e.target); } }
      }, [
        el("span", { class: "egg-line-who" }, [
          el("span", { class: "egg-line-emoji", text: line.emoji }),
          el("span", { class: "egg-line-name", text: line.who })
        ]),
        el("span", { class: "egg-line-body" }, [
          el("span", { class: "egg-line-en", lang: "en", text: line.en }),
          el("span", { class: "egg-line-ko", text: line.ko }),
          el("span", { class: "egg-line-tap", text: "콕 눌러 듣기" })
        ])
      ]));
    });
    wrap.appendChild(story);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "👂 최소대립쌍 — 한 글자만 다르다" }),
      el("span", { class: "section-right", text: set.pairs.length + "쌍" })
    ]));
    var pairs = el("div", { class: "egg-pairs" });
    set.pairs.forEach(function (p, i) {
      pairs.appendChild(el("div", { class: "egg-pair" }, [
        el("button", {
          class: "egg-pair-word", type: "button", id: "eggPair-" + set.id + "-" + i + "-a",
          on: { click: function () { eggSoundWord(set, p.a); } }
        }, [el("b", { lang: "en", text: p.a }), el("span", { text: p.koA })]),
        el("span", { class: "egg-pair-vs", text: "↔" }),
        el("button", {
          class: "egg-pair-word", type: "button", id: "eggPair-" + set.id + "-" + i + "-b",
          on: { click: function () { eggSoundWord(set, p.b); } }
        }, [el("b", { lang: "en", text: p.b }), el("span", { text: p.koB })])
      ]));
    });
    wrap.appendChild(pairs);

    wrap.appendChild(el("p", { class: "egg-note", text: "💡 " + set.note }));

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "🎯 소리 고르기" }),
      el("span", { class: "section-right", text: set.pairs.length * 2 + "문항" })
    ]));
    var quiz = el("div", { class: "egg-ph-quiz" });
    E.soundQuiz(set).forEach(function (q, qi) {
      var picked = st.answers[qi];
      var answered = typeof picked === "number";
      var rightIdx = q.answer === "a" ? 0 : 1;
      var ok = answered && picked === rightIdx;
      var card = el("div", { class: "egg-ph-q" + (answered ? (ok ? " is-right" : " is-wrong") : ""), id: "eggPhQ-" + qi }, [
        el("div", { class: "egg-ph-q-top" }, [
          el("b", { class: "egg-ph-word", lang: "en", text: q.word }),
          el("span", { class: "egg-ph-ko", text: q.ko }),
          el("button", {
            class: "btn btn-ghost btn-tiny", type: "button", id: "eggPhPlay-" + qi,
            on: { click: function () { playEn(q.word, 0.85); } }
          }, ["🔊"])
        ])
      ]);
      var opts = el("div", { class: "egg-ph-opts" });
      q.options.forEach(function (ip, oi) {
        var on = answered && picked === oi;
        opts.appendChild(el("button", {
          class: "egg-ph-opt" + (on ? (ok ? " is-right" : " is-wrong") : "") + (answered && oi === rightIdx ? " is-answer" : ""),
          type: "button", id: "eggPhOpt-" + qi + "-" + oi,
          on: { click: function () { eggPhPick(set, qi, oi); } }
        }, [ip]));
      });
      card.appendChild(opts);
      quiz.appendChild(card);
    });
    wrap.appendChild(quiz);

    wrap.appendChild(el("div", { class: "egg-line-foot" }, [
      el("span", { class: "egg-heard", text: "들은 소리 " + done.heard + " / " + done.total }),
      el("button", {
        class: "btn " + (rec.done ? "btn-ghost" : "btn-primary") + " btn-small",
        type: "button", id: "eggPhDone",
        on: { click: function () { eggFinishPhonics(set); } }
      }, [rec.done ? "완료 ✓" : "이 세트 완료 · +" + E.phonicsXp + " XP"])
    ]));

    wrap.appendChild(el("div", { class: "egg-foot-row" }, [
      el("button", {
        class: "btn btn-ghost btn-small", type: "button", id: "eggPhNext",
        on: {
          click: function () {
            var idx = E.PHONICS.indexOf(set);
            openEggPhonics(E.PHONICS[(idx + 1) % E.PHONICS.length].id);
          }
        }
      }, ["다음 세트 →"])
    ]));
    return eggIndex(wrap);
  }

  function eggSoundWord(set, word) {
    playEn(word, 0.82);
    S.egg.phonicsHeard(set.id, word);
    var rec = S.egg.phonicsSet(set.id);
    var node = eggDom("eggSW-" + set.id + "-a-" + (set.a.words || []).indexOf(word));
    if (!node) node = eggDom("eggSW-" + set.id + "-b-" + (set.b.words || []).indexOf(word));
    if (node && node.classList) node.classList.add("is-heard");
    var E = EG();
    var done = E.phonicsDone(set, rec.heard);
    var label = document && typeof document.querySelector === "function"
      ? document.querySelector(".view-egg-phonics-set .egg-heard") : null;
    if (label) label.textContent = "들은 소리 " + done.heard + " / " + done.total;
  }

  function eggPhLine(line, target) {
    playEn(line.en, 0.9);
    if (target && target.classList) target.classList.add("is-open");
  }

  function eggPhPick(set, qi, oi) {
    var st = UI.egg.ph[set.id] || { answers: {} };
    UI.egg.ph[set.id] = st;
    if (typeof st.answers[qi] === "number") return;
    var q = EG().soundQuiz(set)[qi];
    var rightIdx = q.answer === "a" ? 0 : 1;
    var ok = oi === rightIdx;
    st.answers[qi] = oi;
    S.egg.phonicsAnswer(set.id, ok);
    if (!ok) S.sip.add(EG().phonicsSip(set, q.word, q.answer));
    beep(ok ? "win" : "wrong");
    render();
  }

  function eggFinishPhonics(set) {
    var E = EG();
    var res = S.egg.phonicsFinish(set.id, E.phonicsXp);
    if (res.first) {
      confetti();
      beep("win");
      toast(set.title + " 완료 +" + res.xp + " XP");
    } else {
      toast("이미 완료한 세트예요. 소리만 다시 들어 봐도 좋아요!");
    }
    render();
  }

  /* ---------- 그림 단어 Q&A ---------- */

  function eggPictureBoard() {
    var E = EG();
    var wrap = el("div", { class: "egg-list" });
    var seen = S.egg.pictureSeenCount();
    var qs = S.egg.quizStats();

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "그림 단어 Q&A" }),
      el("span", { class: "section-right", text: "본 그림 " + seen + " / " + E.PICTURES.length })
    ]));
    wrap.appendChild(el("section", { class: "card egg-pic-intro" }, [
      el("p", { class: "egg-pic-intro-q", text: "What is this?" }),
      el("p", { class: "egg-pic-intro-desc", text: "그림을 누르면 “It’s a …” 문장을 들려주고 뜻이 펼쳐져요." }),
      el("div", { class: "egg-pic-intro-row" }, [
        el("button", {
          class: "btn btn-primary btn-small", type: "button", id: "eggPicQuiz",
          on: { click: function () { eggStartPicQuiz(); } }
        }, ["🎯 4지선다 " + Math.min(8, E.PICTURES.length) + "문항"]),
        el("span", { class: "egg-pic-best", text: qs.tries ? "최고 " + qs.best + "점 · " + qs.tries + "회" : "아직 퀴즈 전" })
      ])
    ]));

    var grid = el("div", { class: "egg-pics" });
    E.PICTURES.forEach(function (p) {
      var open = !!UI.egg.pic[p.id];
      var card = el("div", {
        class: "egg-pic" + (open ? " is-open" : ""),
        id: "eggPic-" + p.id,
        role: "button",
        tabindex: "0",
        "aria-label": p.ko + " 그림 카드",
        on: {
          click: function (e) {
            if (e && e.target && e.target.classList && e.target.classList.contains("egg-pic-sip")) return;
            eggPicOpen(p);
          }
        }
      }, [
        el("span", { class: "egg-pic-emoji", text: p.emoji }),
        el("span", { class: "egg-pic-ask", text: "What is this?" }),
        el("span", { class: "egg-pic-kid" }, [
          el("span", { class: "egg-pic-en", lang: "en", text: "It's " + p.a + "." })
        ]),
        el("span", { class: "egg-pic-ko", text: p.ko + " · " + p.hint }),
        el("button", {
          class: "btn btn-ghost btn-tiny egg-pic-sip",
          type: "button", id: "eggPicSip-" + p.id,
          on: {
            click: function (e) {
              if (e && e.stopPropagation) e.stopPropagation();
              eggPicSaveSip(p);
            }
          }
        }, [UI.egg.saved["pic-" + p.id] ? "담김 ✓" : "🔁 복습"])
      ]);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    wrap.appendChild(el("p", { class: "footnote", text: "카드를 한 번 누르면 발음과 함께 답이 열려요. 틀린 퀴즈 문제는 간격 반복 복습에 담깁니다." }));
    return eggIndex(wrap);
  }

  function eggPicOpen(p) {
    playEn("It's " + p.a + ".", 0.88);
    S.egg.pictureSeen(p.id);
    UI.egg.pic[p.id] = true;
    var node = eggDom("eggPic-" + p.id);
    if (node && node.classList) node.classList.add("is-open");
    var label = document && typeof document.querySelector === "function"
      ? document.querySelector(".view-egg .section-right") : null;
    if (label) label.textContent = "본 그림 " + S.egg.pictureSeenCount() + " / " + EG().PICTURES.length;
  }

  function eggPicSaveSip(p) {
    var item = S.sip.add(EG().pictureSip(p));
    if (!item) { toast("복습에 담지 못했어요"); return; }
    UI.egg.saved["pic-" + p.id] = true;
    S.egg.expandSaved();
    toast("「It's " + p.a + ".」 복습 큐에 담았어요");
    render();
  }

  function eggStartPicQuiz() {
    Speech.stop();
    UI.egg.picQuiz = {
      items: EG().pictureQuiz(8), idx: 0, right: 0, picked: null, phase: "quiz"
    };
    UI.view = "eggPicQuiz";
    render();
  }

  function viewEggPicQuiz() {
    var E = EG();
    var run = UI.egg.picQuiz;
    var wrap = el("div", { class: "view view-egg-pic-quiz" });
    if (!run) {
      wrap.appendChild(el("p", { class: "footnote", text: "퀴즈를 시작해 주세요." }));
      return wrap;
    }
    wrap.appendChild(el("button", {
      class: "back-link", type: "button", id: "eggPqBack",
      on: { click: function () { UI.egg.tab = "pic"; UI.view = "egg"; render(); } }
    }, [icon("back", "back-ico"), el("span", { text: "그림 단어" })]));

    if (run.phase === "result") {
      var pct = Math.round((run.right / run.items.length) * 100);
      wrap.appendChild(el("section", { class: "card egg-pq-result" }, [
        el("p", { class: "egg-pq-result-label", text: "그림 단어 Q&A" }),
        el("p", { class: "egg-pq-result-score", id: "eggPqScore", text: run.right + " / " + run.items.length }),
        el("p", { class: "egg-pq-result-copy", text: pct >= 80 ? "그림만 봐도 영어가 튀어나오네요!" : "틀린 그림은 복습 큐에서 다시 만나요." }),
        el("div", { class: "egg-pq-result-actions" }, [
          el("button", {
            class: "btn btn-primary btn-small", type: "button", id: "eggPqAgain",
            on: { click: function () { eggStartPicQuiz(); } }
          }, ["한 번 더"]),
          el("button", {
            class: "btn btn-ghost btn-small", type: "button", id: "eggPqBoard",
            on: { click: function () { UI.egg.tab = "pic"; UI.view = "egg"; render(); } }
          }, ["그림 카드로"])
        ])
      ]));
      return eggIndex(wrap);
    }

    var item = run.items[run.idx];
    wrap.appendChild(el("div", { class: "egg-pq-progress" }, [
      el("span", { text: (run.idx + 1) + " / " + run.items.length }),
      el("span", { text: "맞힌 그림 " + run.right })
    ]));
    wrap.appendChild(el("section", { class: "card egg-pq-card" }, [
      el("span", { class: "egg-pq-emoji", text: item.emoji }),
      el("p", { class: "egg-pq-ask", text: item.ask }),
      el("div", { class: "egg-pq-opts" }, item.options.map(function (op, oi) {
        var on = run.picked === op;
        var cls = "egg-pq-opt" + (on ? (op === item.answer ? " is-right" : " is-wrong") : "");
        if (run.picked !== null && op === item.answer) cls += " is-answer";
        return el("button", {
          class: cls, type: "button", id: "eggPqOpt-" + oi,
          on: { click: function () { eggPicPick(op); } }
        }, [el("span", { lang: "en", text: "It's " + op + "." })]);
      }))
    ]));

    if (run.picked !== null) {
      var ok = run.picked === item.answer;
      wrap.appendChild(el("div", { class: "egg-exp-fb " + (ok ? "is-great" : "is-again") }, [
        el("p", { class: "egg-fb-title", text: ok ? "딱 맞았어요!" : "아쉬워요 — 정답은 “It's " + item.answer + ".”" }),
        el("p", { class: "egg-fb-desc", text: item.ko + " · 복습 큐에 담아 두었어요" })
      ]));
      wrap.appendChild(el("button", {
        class: "btn btn-primary btn-wide", type: "button", id: "eggPqNext",
        on: { click: function () { eggPicNext(); } }
      }, [run.idx + 1 >= run.items.length ? "결과 보기" : "다음 그림 →"]));
    }
    return eggIndex(wrap);
  }

  function eggPicPick(op) {
    var run = UI.egg.picQuiz;
    if (!run || run.picked !== null) return;
    var item = run.items[run.idx];
    var ok = op === item.answer;
    run.picked = op;
    if (ok) run.right += 1;
    else S.sip.add(EG().pictureSip({ id: item.id, emoji: item.emoji, ko: item.ko, a: item.answer }));
    beep(ok ? "win" : "wrong");
    render();
  }

  function eggPicNext() {
    var run = UI.egg.picQuiz;
    if (!run) return;
    if (run.idx + 1 >= run.items.length) {
      run.phase = "result";
      var q = S.egg.quizDone(run.right, run.items.length);
      if (q.tries === 1) {
        S.addXp(EG().pictureXp);
        confetti();
        toast("그림 단어 퀴즈 완료 +" + EG().pictureXp + " XP");
      }
      render();
      return;
    }
    run.idx += 1;
    run.picked = null;
    render();
  }

  /* ---------- 🥚 홈 ---------- */

  function viewEgg() {
    var E = EG();
    var wrap = el("div", { class: "view view-egg" });
    var done = S.egg.doneCount();
    var chant = S.egg.chantStats();
    var phDone = S.egg.phonicsDoneCount();
    var seen = S.egg.pictureSeenCount();

    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("🥚 에그 스토리 · 파닉스", "생활 장면 이야기를 콕 눌러 듣고, 리듬 챈트로 따라 말하고, 그림 단어로 확인해요"));

    wrap.appendChild(el("section", { class: "card egg-summary" }, [
      el("div", { class: "egg-summary-row" }, [
        el("div", { class: "egg-summary-main" }, [
          el("b", { class: "egg-summary-num", text: done + " / " + E.STORIES.length }),
          el("span", { class: "egg-summary-label", text: "스토리 완료" })
        ]),
        el("div", { class: "egg-summary-side" }, [
          el("b", { text: String(chant.plays) }),
          el("span", { text: "챈트 들은 횟수" })
        ]),
        el("div", { class: "egg-summary-side" }, [
          el("b", { text: phDone + " / " + E.PHONICS.length }),
          el("span", { text: "파닉스 세트" })
        ])
      ]),
      bar(C.percent(done + phDone, E.STORIES.length + E.PHONICS.length), "green")
    ]));

    var seg = el("div", { class: "egg-seg", role: "tablist", "aria-label": "에그 스토리 메뉴" });
    [
      { id: "story", emoji: "📖", label: "스토리북" },
      { id: "phonics", emoji: "🔁", label: "드라마 파닉스" },
      { id: "pic", emoji: "🖼️", label: "그림 단어" }
    ].forEach(function (t) {
      var on = (UI.egg.tab || "story") === t.id;
      seg.appendChild(el("button", {
        class: "egg-seg-btn" + (on ? " is-active" : ""),
        type: "button", role: "tab", id: "eggTab-" + t.id,
        "aria-selected": on ? "true" : "false",
        on: {
          click: function () {
            eggChantStop(false);
            UI.egg.tab = t.id;
            UI.view = "egg";
            render();
          }
        }
      }, [el("span", { class: "egg-seg-emoji", text: t.emoji }), el("span", { class: "egg-seg-label", text: t.label })]));
    });
    wrap.appendChild(seg);

    if (UI.egg.tab === "phonics") wrap.appendChild(eggPhonicsList());
    else if (UI.egg.tab === "pic") wrap.appendChild(eggPictureBoard());
    else wrap.appendChild(eggStoryList());
    return eggIndex(wrap);
  }

  /* ============================================================
   * v25 — 최선(순환 4스킬 · 어원 GRAVOCA · 2중 에세이 첨삭)
   *        정이조(3분 리뷰 · 약점 클리닉 · WING 4단계)
   *        뇌새김(그림 연상 카드 · 발음 파형 비교 · 12×10 문장 엔진)
   * ============================================================ */

  function CS() { return global.KING_CHOSEN; }
  function JI() { return global.KING_JEONGIJO; }
  function NSG() { return global.KING_NOESEGIM; }

  /* ---------- 최선: 순환 통합 코스 ---------- */
  var CHOSEN_STEPS = [
    { n: 1, emoji: "🔤", ko: "어원 어휘", desc: "접두사·어근·접미사로 낱말을 쪼개요" },
    { n: 2, emoji: "📖", ko: "읽기", desc: "지문을 읽고 3문항" },
    { n: 3, emoji: "🎧", ko: "듣기", desc: "TTS를 듣고 2문항" },
    { n: 4, emoji: "🗣", ko: "말하기", desc: "3개 질문에 답해요" },
    { n: 5, emoji: "✍️", ko: "에세이", desc: "2중 첨삭을 받아요" }
  ];

  function chosenState() {
    if (!UI.chosen) {
      UI.chosen = { topicId: null, step: 1, vocabIdx: 0, quizAns: {}, quizResult: null, essayText: "", essayFb: null, showScript: false, speakShow: {} };
    }
    return UI.chosen;
  }

  function openChosen() {
    Speech.stop(); VoiceRec.stop(); OutRec.stop(); v20StopRecog();
    chosenState();
    UI.view = "chosen";
    render();
  }

  function openChosenTopic(id, step) {
    Speech.stop();
    var st = chosenState();
    st.topicId = id;
    st.step = step || 1;
    st.vocabIdx = 0;
    st.quizAns = {};
    st.quizResult = null;
    st.showScript = false;
    st.speakShow = {};
    st.essayFb = null;
    var rec = S.chosen.record(id);
    st.essayText = (rec.essay && rec.essay.text) || "";
    UI.view = "chosenTopic";
    render();
  }

  function chosenGoStep(n) {
    var st = chosenState();
    st.step = C.clamp(Number(n) || 1, 1, 5);
    st.quizAns = {};
    st.quizResult = null;
    st.showScript = false;
    Speech.stop();
    render();
  }

  function chosenVocabMove(d) {
    var st = chosenState();
    var topic = CS().topicById(st.topicId);
    st.vocabIdx = C.clamp((st.vocabIdx || 0) + d, 0, topic.vocab.length - 1);
    Speech.stop();
    beep("tap");
    render();
  }

  function chosenLearnVocab() {
    var st = chosenState();
    var topic = CS().topicById(st.topicId);
    var v = topic.vocab[st.vocabIdx || 0];
    if (!v) return;
    var rec = S.chosen.record(topic.id);
    var on = !rec.vocab[v.word];
    S.chosen.markVocab(topic.id, v.word, on);
    if (on) { beep("correct"); toast("'" + v.word + "' 어원 카드 완료"); }
    render();
  }

  function chosenAnswer(kind, qi, oi) {
    var st = chosenState();
    var topic = CS().topicById(st.topicId);
    var qs = kind === "listen" ? topic.listening.questions : topic.reading.questions;
    if (typeof st.quizAns[qi] === "number") return;
    st.quizAns[qi] = oi;
    var all = qs.every(function (_, i) { return typeof st.quizAns[i] === "number"; });
    if (all) {
      var right = qs.filter(function (q, i) { return st.quizAns[i] === q.answer; }).length;
      var score = Math.round((right / qs.length) * 100);
      var passed = right >= Math.ceil(qs.length * 0.67);
      S.chosen.saveQuiz(topic.id, kind, score, passed);
      st.quizResult = { right: right, total: qs.length, score: score, passed: passed };
      if (passed) { S.addXp(6); beep("win"); toast((kind === "listen" ? "듣기" : "읽기") + " 퀴즈 통과 · " + score + "점 (+6 XP)"); }
      else { beep("wrong"); toast("조금 아쉬워요 · " + score + "점. 다시 도전해요"); }
      render();
      return;
    }
    beep(st.quizAns[qi] === qs[qi].answer ? "correct" : "wrong");
    render();
  }

  function chosenSpeakDone(idx) {
    S.chosen.markSpeak(UI.chosen.topicId, idx);
    beep("correct");
    toast("말하기 " + (idx + 1) + "번 완료");
    render();
  }

  function chosenSubmitEssay() {
    var st = chosenState();
    var text = String(st.essayText || "").trim();
    if (!text) { toast("영어 에세이를 먼저 써 보세요."); return; }
    var fb = CS().essayCheck(text, st.topicId);
    st.essayFb = fb;
    var rec = S.chosen.record(st.topicId);
    var wasDone = !!(rec.essay && rec.essay.done);
    S.chosen.addEssay(st.topicId, text, fb.score);
    if (!wasDone) { S.addXp(12); confetti(); toast("2중 첨삭 완료 · " + fb.score + "점 (+12 XP)"); beep("win"); }
    else { S.addXp(3); toast("다시 첨삭했어요 · " + fb.score + "점"); beep(fb.score >= 70 ? "win" : "tap"); }
    render();
  }

  function viewChosen() {
    var C0 = CS();
    var wrap = el("div", { class: "view view-chosen" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("🔄 최선 순환 4스킬", "한 주제 안에서 ① 어원 어휘 → ② 읽기 → ③ 듣기 → ④ 말하기 → ⑤ 에세이 2중 첨삭까지 4대 영역을 한 바퀴 도는 순환 통합 코스예요."));

    var doneN = S.chosen.doneCount();
    var essays = S.chosen.essays();
    wrap.appendChild(el("section", { class: "card ch-summary" }, [
      el("div", { class: "ch-summary-row" }, [
        el("div", { class: "ch-summary-main" }, [
          el("b", { class: "ch-summary-num", id: "chDoneNum", text: doneN + " / " + C0.TOPICS.length }),
          el("span", { class: "ch-summary-label", text: "순환 완주 주제" })
        ]),
        el("div", { class: "ch-summary-side" }, [el("b", { text: String(essays.length) }), el("span", { text: "첨삭받은 에세이" })]),
        el("div", { class: "ch-summary-side" }, [el("b", { text: C0.TOPICS.reduce(function (n, t) { return n + t.vocab.length; }, 0) + "개" }), el("span", { text: "어원 낱말" })])
      ]),
      bar(C.percent(doneN, C0.TOPICS.length), "green")
    ]));

    var list = el("div", { class: "ch-topics" });
    C0.TOPICS.forEach(function (t) {
      var p = S.chosen.progress(t.id);
      var chipRow = el("div", { class: "ch-step-dots" });
      CHOSEN_STEPS.forEach(function (s, i) {
        chipRow.appendChild(el("span", { class: "ch-step-dot" + (p.steps[i] ? " is-done" : ""), text: s.emoji + " " + s.ko }));
      });
      list.appendChild(el("button", {
        class: "ch-topic ch-tint-" + t.tint + (p.done ? " is-done" : ""), type: "button", id: "chTopic-" + t.id,
        on: { click: function () { openChosenTopic(t.id, 1); } }
      }, [
        el("div", { class: "ch-topic-top" }, [
          el("span", { class: "ch-topic-emoji", text: t.emoji }),
          el("div", { class: "ch-topic-copy" }, [
            el("b", { text: t.no + ". " + t.ko }),
            el("span", { text: t.en }),
            el("span", { class: "ch-topic-desc", text: t.summary })
          ]),
          el("span", { class: "ch-topic-pct", text: p.done ? "완주 ✓" : p.pct + "%" })
        ]),
        bar(p.pct, p.done ? "green" : "blue"),
        chipRow
      ]));
    });
    wrap.appendChild(list);
    wrap.appendChild(el("p", { class: "speech-note", text: "각 주제는 어원 어휘 6개 → 읽기 3문항 → 듣기 2문항 → 말하기 3문항 → 에세이 2중 첨삭(① 문법 교정 + ② 원어민 자연스러움 + 강점/약점 코멘트) 순서로 한 바퀴 돌아요. 어느 단계든 바로 눌러 들어갈 수 있어요." }));
    return wrap;
  }

  function chosenStepNav(topic, prog, activeStep) {
    var row = el("div", { class: "ch-loop", role: "tablist", "aria-label": "순환 4스킬 단계" });
    CHOSEN_STEPS.forEach(function (s, i) {
      var on = activeStep === s.n;
      row.appendChild(el("button", {
        class: "ch-loop-btn" + (on ? " is-active" : "") + (prog.steps[i] ? " is-done" : ""),
        type: "button", role: "tab", id: "chStep-" + s.n,
        "aria-selected": on ? "true" : "false",
        on: { click: function () { chosenGoStep(s.n); } }
      }, [
        el("span", { class: "ch-loop-no", text: prog.steps[i] ? "✓" : String(s.n) }),
        el("span", { class: "ch-loop-emoji", text: s.emoji }),
        el("span", { class: "ch-loop-ko", text: s.ko })
      ]));
    });
    return row;
  }

  function chosenVocabCard(topic) {
    var st = chosenState();
    var rec = S.chosen.record(topic.id);
    var idx = C.clamp(st.vocabIdx || 0, 0, topic.vocab.length - 1);
    var v = topic.vocab[idx];
    var learned = !!rec.vocab[v.word];
    var box = el("section", { class: "card ch-vocab", id: "chVocabCard" }, [
      el("div", { class: "ch-vocab-top" }, [
        el("span", { class: "ch-vocab-count", text: "어원 어휘 " + (idx + 1) + " / " + topic.vocab.length }),
        el("span", { class: "ch-vocab-done", text: "외운 낱말 " + S.chosen.progress(topic.id).vocabDone + " / " + topic.vocab.length })
      ]),
      el("div", { class: "ch-vocab-word-row" }, [
        el("h2", { class: "ch-vocab-word", id: "chVocabWord", text: v.word }),
        el("span", { class: "ch-vocab-pos", text: v.pos }),
        el("span", { class: "ch-vocab-ko", text: v.ko })
      ])
    ]);
    var partsBox = el("div", { class: "ch-parts", id: "chVocabParts" });
    v.parts.forEach(function (p) {
      partsBox.appendChild(el("div", { class: "ch-part ch-part-" + p.t }, [
        el("span", { class: "ch-part-type", text: CS().partLabel(p) }),
        el("b", { class: "ch-part-x", text: p.x }),
        el("span", { class: "ch-part-m", text: p.m })
      ]));
    });
    box.appendChild(partsBox);
    box.appendChild(el("p", { class: "ch-vocab-note", text: "💡 " + v.note + "  (" + CS().breakdown(v) + ")" }));
    box.appendChild(el("p", { class: "ch-vocab-ex", lang: "en", text: v.ex }));
    box.appendChild(el("p", { class: "ch-vocab-exko", text: v.exKo }));
    box.appendChild(el("div", { class: "ch-vocab-audio" }, [
      el("button", { class: "btn btn-blue btn-small", type: "button", id: "chVocabPlay", on: { click: function () { Speech.speak(v.word + ". " + v.ex, "en-US", 0.95); } } }, [icon("speaker", "btn-ico"), "듣기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "chVocabSlow", on: { click: function () { Speech.speak(v.word + ". " + v.ex, "en-US", 0.62); } } }, [icon("slow", "btn-ico"), "천천히"])
    ]));
    box.appendChild(el("div", { class: "ch-vocab-acts" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "chVocabPrev", on: { click: function () { chosenVocabMove(-1); } } }, ["← 이전"]),
      el("button", {
        class: "btn " + (learned ? "btn-ghost" : "btn-primary") + " btn-small ch-learn", type: "button", id: "chVocabLearn",
        "aria-pressed": learned ? "true" : "false",
        on: { click: chosenLearnVocab }
      }, [learned ? "✓ 외웠어요" : "외웠어요"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "chVocabNext", on: { click: function () { chosenVocabMove(1); } } }, ["다음 →"])
    ]));
    return box;
  }

  function chosenQuizBlock(topic, kind) {
    var st = chosenState();
    var rec = S.chosen.record(topic.id);
    var data = kind === "listen" ? topic.listening : topic.reading;
    var qs = data.questions;
    var ans = st.quizAns || {};
    var isListen = kind === "listen";
    var box = el("div", { class: "ch-quiz", id: isListen ? "chListenQuiz" : "chReadQuiz" });
    var saved = rec[kind];
    if (saved && saved.done) {
      box.appendChild(el("p", { class: "ch-quiz-saved", text: "이전에 통과했어요 · 최고 " + saved.score + "점" }));
    }
    qs.forEach(function (q, qi) {
      var picked = ans[qi];
      var answered = typeof picked === "number";
      var qbox = el("div", { class: "ch-q" + (answered ? " is-answered" : "") }, [
        el("p", { class: "ch-q-text", text: (qi + 1) + ". " + q.q })
      ]);
      var optBox = el("div", { class: "ch-opts" });
      q.choices.forEach(function (c, oi) {
        var cls = "ch-opt";
        if (answered && oi === q.answer) cls += " is-correct";
        if (answered && oi === picked && oi !== q.answer) cls += " is-wrong";
        optBox.appendChild(el("button", {
          class: cls, type: "button", id: (isListen ? "chListenOpt-" : "chReadOpt-") + qi + "-" + oi,
          disabled: answered ? true : null,
          on: { click: function () { chosenAnswer(kind, qi, oi); } }
        }, [el("span", { class: "ch-opt-mark", text: String.fromCharCode(65 + oi) }), el("span", { class: "ch-opt-text", text: c })]));
      });
      qbox.appendChild(optBox);
      if (answered) {
        qbox.appendChild(el("p", { class: "ch-q-why" + (picked === q.answer ? " is-right" : " is-bad"), text: (picked === q.answer ? "✓ 맞았어요 · " : "✗ 정답은 " + q.choices[q.answer] + " · ") + q.why }));
      }
      box.appendChild(qbox);
    });
    if (st.quizResult) {
      var r = st.quizResult;
      box.appendChild(el("div", { class: "ch-quiz-result" + (r.passed ? " is-pass" : " is-fail"), id: isListen ? "chListenResult" : "chReadResult" }, [
        el("b", { text: r.right + " / " + r.total + " · " + r.score + "점 · " + (r.passed ? "통과!" : "다시 도전") }),
        el("span", { text: r.passed ? "다음 단계로 이어 가요. (+6 XP)" : "틀린 문제의 해설을 읽고 다시 풀어 봐요." })
      ]));
      if (r.passed) {
        box.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "chQuizNextStep", on: { click: function () { chosenGoStep(isListen ? 4 : 3); } } }, [isListen ? "🗣 말하기로 →" : "🎧 듣기로 →"]));
      }
    }
    return box;
  }

  function viewChosenTopic() {
    var st = chosenState();
    var C0 = CS();
    var topic = C0.topicById(st.topicId || C0.TOPICS[0].id);
    var prog = S.chosen.progress(topic.id);
    var rec = S.chosen.record(topic.id);
    var step = C.clamp(Number(st.step) || 1, 1, 5);
    var wrap = el("div", { class: "view view-chosen-topic ch-tint-" + topic.tint });

    wrap.appendChild(el("div", { class: "ch-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "chBack", on: { click: openChosen } }, ["← 주제 목록"]),
      el("span", { class: "ch-nav-label", text: topic.emoji + " " + topic.ko + " · " + (prog.done ? "순환 완주 ✓" : prog.pct + "%") })
    ]));

    wrap.appendChild(el("section", { class: "ch-hero ch-tint-" + topic.tint }, [
      el("span", { class: "ch-hero-emoji", text: topic.emoji }),
      el("div", { class: "ch-hero-copy" }, [
        el("p", { class: "ch-hero-kicker", text: "CIRCULAR 4-SKILL · 주제 " + topic.no }),
        el("h1", { class: "ch-hero-title", text: topic.ko + " — " + topic.en }),
        el("p", { class: "ch-hero-sub", text: topic.summary })
      ])
    ]));

    wrap.appendChild(chosenStepNav(topic, prog, step));

    var body = el("div", { class: "ch-body" });
    if (step === 1) {
      body.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "① 어원 기반 어휘 (GRAVOCA)" }),
        el("span", { class: "section-right", text: "접두사 · 어근 · 접미사 분해" })
      ]));
      body.appendChild(chosenVocabCard(topic));
      if (prog.vocabAll) {
        body.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "chStepNext", on: { click: function () { chosenGoStep(2); } } }, ["📖 읽기로 →"]));
      } else {
        body.appendChild(el("p", { class: "ch-hint", text: "낱말 6개를 모두 '외웠어요'로 표시하면 다음 단계 버튼이 열려요. 지금 바로 ② 읽기 탭을 눌러도 돼요." }));
      }
    } else if (step === 2) {
      body.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "② 읽기 — " + topic.reading.title }),
        el("span", { class: "section-right", text: topic.reading.questions.length + "문항" })
      ]));
      var readBox = el("section", { class: "card ch-passage", id: "chReadPassage" }, [
        el("div", { class: "ch-passage-audio" }, [
          el("button", { class: "btn btn-blue btn-small", type: "button", id: "chReadPlay", on: { click: function () { Speech.speak(topic.reading.paragraphs.join(" "), "en-US", 0.92); } } }, [icon("speaker", "btn-ico"), "지문 듣기"]),
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "chReadSlow", on: { click: function () { Speech.speak(topic.reading.paragraphs.join(" "), "en-US", 0.65); } } }, [icon("slow", "btn-ico"), "천천히"])
        ])
      ]);
      topic.reading.paragraphs.forEach(function (p) { readBox.appendChild(el("p", { class: "ch-passage-p", lang: "en", text: p })); });
      body.appendChild(readBox);
      body.appendChild(chosenQuizBlock(topic, "read"));
    } else if (step === 3) {
      body.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "③ 듣기 — " + topic.listening.title }),
        el("span", { class: "section-right", text: topic.listening.questions.length + "문항" })
      ]));
      var listenBox = el("section", { class: "card ch-listen", id: "chListenCard" }, [
        el("div", { class: "ch-listen-emoji", text: "🎧" }),
        el("p", { class: "ch-listen-lead", text: "스크립트를 먼저 보지 말고 들어 보세요. 준비되면 '스크립트 보기'로 확인해요." }),
        el("div", { class: "ch-passage-audio" }, [
          el("button", { class: "btn btn-blue btn-small", type: "button", id: "chListenPlay", on: { click: function () { Speech.speak(topic.listening.script, "en-US", 0.92); } } }, [icon("speaker", "btn-ico"), "듣기"]),
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "chListenSlow", on: { click: function () { Speech.speak(topic.listening.script, "en-US", 0.64); } } }, [icon("slow", "btn-ico"), "천천히"]),
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "chScriptToggle", on: { click: function () { st.showScript = !st.showScript; render(); } } }, [st.showScript ? "스크립트 숨기기" : "스크립트 보기"])
        ]),
        st.showScript ? el("p", { class: "ch-script", id: "chScript", lang: "en", text: topic.listening.script }) : null
      ]);
      body.appendChild(listenBox);
      body.appendChild(chosenQuizBlock(topic, "listen"));
    } else if (step === 4) {
      body.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "④ 말하기" }),
        el("span", { class: "section-right", text: "완료 " + prog.speakDone + " / " + prog.speakTotal })
      ]));
      topic.speaking.forEach(function (sp, i) {
        var done = !!rec.speak[String(i)];
        var show = !!(st.speakShow && st.speakShow[i]) || done;
        var card = el("section", { class: "card ch-speak" + (done ? " is-done" : "") }, [
          el("p", { class: "ch-speak-no", text: "Q" + (i + 1) }),
          el("h3", { class: "ch-speak-q", lang: "en", text: sp.q }),
          el("div", { class: "ch-hints" }, sp.hints.map(function (h) { return el("span", { class: "ch-hint-chip", text: h }); })),
          el("div", { class: "ch-speak-acts" }, [
            el("button", { class: "btn btn-ghost btn-small", type: "button", id: "chSpeakShow-" + i, on: { click: function () { if (!st.speakShow) st.speakShow = {}; st.speakShow[i] = !st.speakShow[i]; render(); } } }, [show ? "모범 답안 숨기기" : "모범 답안 보기"]),
            el("button", { class: "btn btn-blue btn-small", type: "button", id: "chSpeakPlay-" + i, disabled: show ? null : true, on: { click: function () { Speech.speak(sp.model, "en-US", 0.92); } } }, [icon("speaker", "btn-ico"), "듣기"])
          ]),
          show ? el("p", { class: "ch-speak-model", lang: "en", text: sp.model }) : null,
          el("button", {
            class: "btn " + (done ? "btn-ghost" : "btn-primary") + " btn-wide", type: "button", id: "chSpeakDone-" + i,
            "aria-pressed": done ? "true" : "false",
            on: { click: function () { chosenSpeakDone(i); } }
          }, [done ? "✓ 따라 말했어요" : "🎤 따라 말했어요 ✓"])
        ]);
        body.appendChild(card);
      });
      if (prog.speakAll) {
        body.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "chStepNext", on: { click: function () { chosenGoStep(5); } } }, ["✍️ 에세이로 →"]));
      }
    } else {
      body.appendChild(el("div", { class: "section-head" }, [
        el("h2", { text: "⑤ 에세이 쓰기 · 2중 첨삭" }),
        el("span", { class: "section-right", text: "최소 " + topic.essay.minWords + "단어" })
      ]));
      body.appendChild(el("section", { class: "card ch-essay-prompt" }, [
        el("b", { class: "ch-essay-kicker", text: "PROMPT" }),
        el("p", { class: "ch-essay-q", lang: "en", text: topic.essay.prompt }),
        el("p", { class: "ch-essay-ko", text: topic.essay.ko }),
        el("button", { class: "btn btn-ghost btn-tiny", type: "button", id: "chEssayModel", on: { click: function () { toast("모범 답안: " + topic.essay.model); } } }, ["모범 답안 힌트"])
      ]));
      var curText = String(st.essayText || "");
      body.appendChild(el("textarea", {
        class: "ch-essay-input", id: "chEssayInput", rows: 6, lang: "en",
        placeholder: "Write your essay in English…",
        on: { input: function (e) { st.essayText = e.target.value; } }
      }, [curText]));
      body.appendChild(el("div", { class: "ch-essay-tools" }, [
        el("span", { class: "ch-essay-wc", text: CS().words(curText).length + "단어 · 최소 " + topic.essay.minWords + "단어" }),
        el("button", { class: "btn btn-primary btn-small", type: "button", id: "chEssayGo", on: { click: chosenSubmitEssay } }, ["2중 첨삭 받기"])
      ]));
      if (!st.essayFb && rec.essay && rec.essay.done) {
        body.appendChild(el("div", { class: "ch-essay-saved", id: "chEssaySaved" }, [
          el("b", { text: "지난번 에세이 " + rec.essay.score + "점 (" + (rec.essay.at || "") + ")" }),
          el("span", { text: "다시 고쳐 쓰고 '2중 첨삭 받기'를 누르면 새로 첨삭해요." })
        ]));
      }
      if (st.essayFb) body.appendChild(chosenFeedbackCard(st.essayFb));
    }
    wrap.appendChild(body);
    return wrap;
  }

  function chosenFeedbackCard(fb) {
    var box = el("section", { class: "card ch-fb", id: "chEssayFb" });
    box.appendChild(el("div", { class: "ch-fb-head" }, [
      el("b", { class: "ch-fb-title", text: "2중 에세이 첨삭" }),
      el("span", { class: "ch-fb-score", id: "chEssayScore", text: fb.score + "점 · " + fb.grade })
    ]));

    var g = el("div", { class: "ch-stage-card ch-g", id: "chEssayGrammar" }, [
      el("p", { class: "ch-stage-label", text: "① 문법 단위 교정 · 시제·관사·수일치" }),
      el("p", { class: "ch-fb-text", id: "chGrammarText", lang: "en", text: fb.grammar.corrected })
    ]);
    if (fb.grammar.issues.length) {
      fb.grammar.issues.forEach(function (it) {
        g.appendChild(el("div", { class: "ch-issue" }, [
          el("span", { class: "ch-issue-tag", text: it.tag }),
          el("p", { class: "ch-issue-fix" }, [el("s", { text: it.wrong }), el("span", { text: " → " }), el("b", { text: it.right })]),
          el("p", { class: "ch-issue-why", text: it.why })
        ]));
      });
    } else {
      g.appendChild(el("p", { class: "ch-fb-ok", text: "문법 오류가 없어요! 시제·관사·수일치를 잘 지켰어요." }));
    }
    box.appendChild(g);

    var n = el("div", { class: "ch-stage-card ch-n", id: "chEssayNatural" }, [
      el("p", { class: "ch-stage-label", text: "② 의미·원어민 자연스러움 첨삭" }),
      el("p", { class: "ch-fb-text", id: "chNaturalText", lang: "en", text: fb.natural.text })
    ]);
    if (fb.natural.notes.length) {
      fb.natural.notes.forEach(function (nt) {
        n.appendChild(el("div", { class: "ch-note" }, [
          el("p", { class: "ch-note-fix" }, [el("span", { text: nt.from }), el("span", { text: " → " }), el("b", { text: nt.to })]),
          el("p", { class: "ch-note-why", text: nt.why })
        ]));
      });
    } else {
      n.appendChild(el("p", { class: "ch-fb-ok", text: "이미 자연스러워요! 더 세련된 표현은 업그레이드 규칙이 찾아 줘요." }));
    }
    box.appendChild(n);

    var c = el("div", { class: "ch-stage-card ch-c", id: "chEssayComments" }, [
      el("p", { class: "ch-stage-label", text: "강점 · 약점 코멘트" })
    ]);
    fb.strengths.forEach(function (s) {
      c.appendChild(el("p", { class: "ch-strength", text: "👍 " + s }));
    });
    fb.weaknesses.forEach(function (s) {
      c.appendChild(el("p", { class: "ch-weak", text: "✍️ " + s }));
    });
    c.appendChild(el("p", { class: "ch-fb-meta", text: "단어 " + fb.words + "개 · 문장 " + fb.sentences + "개 · 주제 어휘 " + (fb.vocabUsed.length || 0) + "개 · 연결어 " + (fb.connectors.length || 0) + "개" }));
    box.appendChild(c);

    box.appendChild(el("div", { class: "ch-fb-acts" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "chEssayAgain", on: { click: function () { chosenState().essayFb = null; render(); } } }, ["다시 쓰기"]),
      el("button", { class: "btn btn-primary btn-small", type: "button", id: "chEssayNextTopic", on: { click: function () { var st = chosenState(); var idx = CS().TOPICS.map(function (t) { return t.id; }).indexOf(st.topicId); var next = CS().TOPICS[(idx + 1) % CS().TOPICS.length]; openChosenTopic(next.id, 1); } } }, ["다음 주제 →"])
    ]));
    return box;
  }

  /* ---------- 정이조: 3분 리뷰 · 약점 클리닉 · WING ---------- */
  function jgState() {
    if (!UI.jeongijo) {
      UI.jeongijo = { setId: null, phase: "idle", qs: [], idx: 0, picked: null, answers: [], left: 180, timer: null, result: null, clinic: null };
    }
    return UI.jeongijo;
  }

  function jgClearTimer() {
    var jg = UI.jeongijo;
    if (jg && jg.timer && typeof clearInterval === "function") clearInterval(jg.timer);
    if (jg) jg.timer = null;
  }

  function jgTimerStart() {
    var jg = UI.jeongijo;
    if (!jg || typeof setInterval !== "function") return;
    jgClearTimer();
    jg.timer = setInterval(function () { jgTick(); }, 1000);
  }

  function jgTick() {
    var jg = UI.jeongijo;
    if (!jg || jg.phase !== "review" || UI.view !== "jeongijoReview") return;
    jg.left = Math.max(0, (Number(jg.left) || 0) - 1);
    if (jg.left <= 0) { jgSubmit(true); return; }
    var node = (typeof document !== "undefined" && document.getElementById) ? document.getElementById("jgTimer") : null;
    if (node) node.textContent = JI().formatTime(jg.left);
    else render();
  }

  function openJeongijo() {
    Speech.stop(); VoiceRec.stop(); OutRec.stop(); v20StopRecog(); jgClearTimer();
    jgState();
    UI.view = "jeongijo";
    render();
  }

  function jgStart(setId) {
    Speech.stop(); jgClearTimer();
    var set = JI().setById(setId);
    UI.jeongijo = {
      setId: set.id, phase: "review", qs: set.questions, idx: 0, picked: null,
      answers: [], left: JI().TIME_LIMIT, timer: null, result: null, clinic: null
    };
    UI.view = "jeongijoReview";
    render();
    jgTimerStart();
  }

  function jgPick(oi) {
    var jg = jgState();
    if (jg.phase !== "review" || jg.picked !== null) return;
    jg.picked = oi;
    jg.answers[jg.idx] = oi;
    beep(oi === jg.qs[jg.idx].answer ? "correct" : "wrong");
    render();
  }

  function jgNext() {
    var jg = jgState();
    if (jg.phase !== "review") return;
    if (jg.picked === null) { toast("보기를 먼저 골라 주세요."); return; }
    if (jg.idx + 1 >= jg.qs.length) { jgSubmit(false); return; }
    jg.idx += 1;
    jg.picked = null;
    render();
  }

  function jgSubmit(timeout) {
    var jg = jgState();
    if (jg.phase !== "review") return;
    jgClearTimer();
    var res = JI().gradeReview(jg.qs, jg.answers);
    var before = S.jeongijo.stage().index;
    S.jeongijo.recordReview(jg.setId, res);
    var after = S.jeongijo.stage().index;
    S.addXp(res.passed ? 10 : 4);
    jg.result = res;
    jg.phase = "result";
    jg.timeout = !!timeout;
    jg.stageUp = after > before;
    beep(res.passed ? "win" : "wrong");
    if (res.passed) confetti();
    toast(timeout ? "3분이 다 됐어요 · " + res.score + "점" : "리뷰 완료 · " + res.score + "점 · +" + res.reward + "포인트");
    render();
  }

  function jgOpenClinic(types) {
    Speech.stop(); jgClearTimer();
    var jg = jgState();
    var weak = types || (jg.result && jg.result.weak) || S.jeongijo.lastWeak();
    if (!weak.length) weak = ["vocab", "grammar"];
    jg.clinic = {
      types: weak.slice(), items: JI().clinicItems(weak),
      idx: 0, picked: null, answers: [], result: null
    };
    UI.view = "jeongijoClinic";
    render();
  }

  function jgClinicPick(oi) {
    var jg = jgState();
    var cl = jg.clinic;
    if (!cl || cl.result || cl.picked !== null) return;
    cl.picked = oi;
    cl.answers[cl.idx] = oi;
    beep(oi === cl.items[cl.idx].answer ? "correct" : "wrong");
    render();
  }

  function jgClinicNext() {
    var jg = jgState();
    var cl = jg.clinic;
    if (!cl || cl.result) return;
    if (cl.picked === null) { toast("보기를 먼저 골라 주세요."); return; }
    if (cl.idx + 1 >= cl.items.length) { jgClinicFinish(); return; }
    cl.idx += 1;
    cl.picked = null;
    render();
  }

  function jgClinicFinish() {
    var jg = jgState();
    var cl = jg.clinic;
    var res = JI().gradeClinic(cl.items, cl.answers);
    if (res.passed) {
      var seen = {};
      cl.items.forEach(function (it) {
        if (!seen[it.type]) { seen[it.type] = 1; S.jeongijo.recordClinic(it.type, true); }
      });
      S.addXp(8);
      beep("win");
      confetti();
      toast("약점 클리닉 통과! 포인트 +" + (2 * Object.keys(seen).length));
    } else {
      S.jeongijo.recordClinic(cl.types[0] || "vocab", false);
      beep("wrong");
      toast("아쉬워요 · 틀린 유형을 다시 보완해요");
    }
    cl.result = res;
    render();
  }

  function jgClinicRetry() {
    var jg = jgState();
    var cl = jg.clinic;
    if (!cl) return;
    jg.clinic = { types: cl.types.slice(), items: JI().clinicItems(cl.types), idx: 0, picked: null, answers: [], result: null };
    render();
  }

  function jgWingCard() {
    var st = S.jeongijo.stage();
    var card = el("section", { class: "card jg-wing", id: "jgWingCard" }, [
      el("div", { class: "jg-wing-top" }, [
        el("span", { class: "jg-wing-emoji", text: st.emoji }),
        el("div", { class: "jg-wing-copy" }, [
          el("p", { class: "jg-wing-kicker", text: "WING 4단계 성장 배지" }),
          el("h2", { class: "jg-wing-name", id: "jgWingName", text: st.name + " · " + st.ko }),
          el("p", { class: "jg-wing-desc", text: st.stage.desc })
        ]),
        el("span", { class: "jg-wing-points", id: "jgWingPoints", text: st.points + " P" })
      ])
    ]);
    var track = el("div", { class: "jg-wing-track" });
    JI().STAGES.forEach(function (s, i) {
      var cls = i < st.index ? " is-done" : i === st.index ? " is-current" : "";
      track.appendChild(el("div", { class: "jg-wing-node" + cls }, [
        el("span", { class: "jg-wing-node-emoji", text: s.emoji }),
        el("b", { text: s.name }),
        el("span", { class: "jg-wing-node-ko", text: s.ko })
      ]));
    });
    card.appendChild(track);
    card.appendChild(bar(st.pct, "blue"));
    card.appendChild(el("p", { class: "jg-wing-next", text: st.next ? st.next.name + "(" + st.next.ko + ")까지 " + st.toNext + "포인트 · 리뷰 통과 +3, 클리닉 통과 +2" : "최고 단계 Globe예요! 계속 유지해요." }));
    return card;
  }

  function viewJeongijo() {
    var wrap = el("div", { class: "view view-jeongijo" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("⏱ 정이조 3분 리뷰", "이전에 배운 핵심 표현·문법 5문항을 3분 안에 점검하고, 틀린 유형은 약점 클리닉으로 보완해 Wind → Island → Nation → Globe 4단계 배지로 자라요."));

    wrap.appendChild(jgWingCard());

    var reviews = S.jeongijo.reviews();
    var cleared = S.jeongijo.cleared();
    var clearedTypes = JI().TYPES.filter(function (t) { return !!cleared[t.id]; });
    var jg = jgState();
    var weak = (jg.result && jg.result.weak) || S.jeongijo.lastWeak();

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "3분 Review Test 관문" }),
      el("span", { class: "section-right", text: "최고 " + (reviews.best || 0) + "점 · " + reviews.runs + "회" })
    ]));
    var sets = el("div", { class: "jg-sets" });
    JI().REVIEW_SETS.forEach(function (s) {
      var rec = reviews.sets[s.id];
      sets.appendChild(el("section", { class: "card jg-set-card" + (rec && rec.score >= JI().PASS_SCORE ? " is-pass" : "") }, [
        el("div", { class: "jg-set-top" }, [
          el("span", { class: "jg-set-no", text: "SET " + s.no }),
          el("span", { class: "jg-set-best", text: rec ? "최고 " + rec.score + "점" : "도전 전" })
        ]),
        el("h3", { class: "jg-set-title", text: s.title }),
        el("p", { class: "jg-set-desc", text: s.desc }),
        el("p", { class: "jg-set-meta", text: s.questions.length + "문항 · 3분 · 통과 " + JI().PASS_SCORE + "점" + (rec && rec.weak && rec.weak.length ? " · 약점 " + JI().typeSummary(rec.weak) : "") }),
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "jgStart-" + s.id, on: { click: function () { jgStart(s.id); } } }, ["⏱ 3분 리뷰 시작"])
      ]));
    });
    wrap.appendChild(sets);

    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "약점 클리닉 (Clinic)" }),
      el("span", { class: "section-right", text: "고친 유형 " + clearedTypes.length + " / " + JI().TYPES.length })
    ]));
    var clinicCard = el("section", { class: "card jg-clinic-card", id: "jgClinicCard" }, [
      el("p", { class: "jg-clinic-lead", text: weak.length ? "리뷰에서 틀린 유형을 자동으로 모았어요. 보완 문제 2문항씩 모두 맞히면 클리닉 통과!" : "리뷰를 풀고 틀린 유형이 생기면 여기에 자동으로 모여요. 아직 없다면 기본 클리닉(어휘·문법)을 풀어 볼 수 있어요." })
    ]);
    if (weak.length) {
      var chips = el("div", { class: "jg-weak-chips" });
      weak.forEach(function (id) {
        var t = JI().typeById(id);
        chips.appendChild(el("span", { class: "jg-weak-chip jg-t-" + t.tint, text: t.emoji + " " + t.ko }));
      });
      clinicCard.appendChild(chips);
    }
    var clearedRow = el("div", { class: "jg-cleared" });
    JI().TYPES.forEach(function (t) {
      var c = cleared[t.id];
      clearedRow.appendChild(el("span", { class: "jg-cleared-chip" + (c ? " is-done" : ""), text: (c ? "✓ " : "") + t.emoji + " " + t.ko + (c ? " " + c.count + "회" : "") }));
    });
    clinicCard.appendChild(clearedRow);
    clinicCard.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "jgClinicStart", on: { click: function () { jgOpenClinic(weak.length ? weak : null); } } }, [weak.length ? "🩺 틀린 유형 클리닉 풀기" : "🩺 기본 클리닉 풀기"]));
    wrap.appendChild(clinicCard);

    wrap.appendChild(el("p", { class: "speech-note", text: "리뷰는 180초 타이머로 5문항을 점검해요. 통과하면 +3포인트, 도전만 해도 +1포인트가 쌓이고, 클리닉을 통과하면 유형마다 +2포인트가 더해져요. 포인트가 WING 4단계(Wind → Island → Nation → Globe) 배지를 키워요." }));
    return wrap;
  }

  function viewJeongijoReview() {
    var jg = jgState();
    var wrap = el("div", { class: "view view-jg-review" });
    if (jg.phase === "review") {
      var q = jg.qs[jg.idx];
      var tp = JI().typeById(q.type);
      wrap.appendChild(el("div", { class: "jg-top" }, [
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "jgQuit", on: { click: function () { jgClearTimer(); openJeongijo(); } } }, ["← 그만두기"]),
        el("span", { class: "jg-timer" + (jg.left <= 30 ? " is-low" : ""), id: "jgTimer", text: JI().formatTime(jg.left) }),
        el("span", { class: "jg-prog", text: (jg.idx + 1) + " / " + jg.qs.length })
      ]));
      wrap.appendChild(bar(C.percent(jg.idx, jg.qs.length), "orange"));
      wrap.appendChild(el("section", { class: "card jg-qcard" }, [
        el("div", { class: "jg-qtop" }, [
          el("span", { class: "jg-type jg-t-" + tp.tint, text: tp.emoji + " " + tp.ko }),
          el("span", { class: "jg-set", text: JI().setById(jg.setId).title })
        ]),
        el("h2", { class: "jg-q", id: "jgQ", text: q.q })
      ]));
      var opts = el("div", { class: "jg-opts" });
      q.choices.forEach(function (c, oi) {
        var answered = jg.picked !== null;
        var cls = "jg-opt";
        if (answered && oi === q.answer) cls += " is-correct";
        if (answered && jg.picked === oi && oi !== q.answer) cls += " is-wrong";
        opts.appendChild(el("button", {
          class: cls, type: "button", id: "jgOpt-" + oi, disabled: answered ? true : null,
          on: { click: function () { jgPick(oi); } }
        }, [el("span", { class: "jg-opt-no", text: String.fromCharCode(65 + oi) }), el("span", { class: "jg-opt-text", text: c })]));
      });
      wrap.appendChild(opts);
      if (jg.picked !== null) {
        var ok = jg.picked === q.answer;
        wrap.appendChild(el("div", { class: "jg-verdict " + (ok ? "is-right" : "is-bad"), id: "jgVerdict" }, [
          el("b", { text: ok ? "✓ 맞았어요!" : "✗ 정답은 " + q.choices[q.answer] }),
          el("p", { text: q.why })
        ]));
        wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "jgNext", on: { click: jgNext } }, [jg.idx + 1 >= jg.qs.length ? "결과 보기" : "다음 문제 →"]));
      }
      wrap.appendChild(el("p", { class: "speech-note", text: "3분 안에 5문항을 빠르게 점검해요. 80점 이상이면 통과(+3포인트), 틀린 유형은 약점 클리닉으로 이어져요." }));
      return wrap;
    }

    var res = jg.result;
    if (!res) { UI.view = "jeongijo"; return viewJeongijo(); }
    var stage = S.jeongijo.stage();
    wrap.appendChild(el("div", { class: "jg-top" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "jgHome", on: { click: openJeongijo } }, ["← 정이조 홈"])
    ]));
    wrap.appendChild(el("section", { class: "card jg-result " + (res.passed ? "is-pass" : "is-fail"), id: "jgResult" }, [
      el("p", { class: "jg-result-kicker", text: JI().setById(jg.setId).title + (jg.timeout ? " · 시간 종료" : "") }),
      el("p", { class: "jg-result-score", id: "jgResultScore", text: res.score + "점" }),
      el("p", { class: "jg-result-line", text: res.right + " / " + res.total + " 문항 · " + (res.passed ? "통과! +" + res.reward + "포인트" : "아쉬워요 · +" + res.reward + "포인트") }),
      jg.stageUp
        ? el("p", { class: "jg-result-up", id: "jgStageUp", text: "🎉 WING 성장! " + stage.emoji + " " + stage.name + " · " + stage.ko + " 단계가 열렸어요." })
        : el("p", { class: "jg-result-stage", text: "현재 " + stage.emoji + " " + stage.name + " · " + stage.points + "P" + (stage.next ? " (" + stage.next.name + "까지 " + stage.toNext + "P)" : " · 최고 단계!") })
    ]));
    var weakBox = el("section", { class: "card jg-result-weak", id: "jgWeakBox" }, [
      el("b", { class: "jg-result-weak-title", text: "틀린 유형 자동 분류" })
    ]);
    if (res.weak.length) {
      var wchips = el("div", { class: "jg-weak-chips" });
      res.weak.forEach(function (id) {
        var t = JI().typeById(id);
        wchips.appendChild(el("span", { class: "jg-weak-chip jg-t-" + t.tint, text: t.emoji + " " + t.ko + " · " + res.types[id] + "문항" }));
      });
      weakBox.appendChild(wchips);
    } else {
      weakBox.appendChild(el("p", { class: "jg-allpass", text: "틀린 유형이 없어요! 약점 없이 통과했어요." }));
    }
    wrap.appendChild(weakBox);

    if (res.wrong.length) {
      var wl = el("div", { class: "jg-wrong-list" });
      res.wrong.forEach(function (w, i) {
        wl.appendChild(el("section", { class: "card jg-wrong" }, [
          el("p", { class: "jg-wrong-q", text: (i + 1) + ". " + w.q.q }),
          el("p", { class: "jg-wrong-a", text: "정답: " + w.q.choices[w.q.answer] + (typeof w.picked === "number" ? " · 내 답: " + w.q.choices[w.picked] : " · 시간 초과") }),
          el("p", { class: "jg-wrong-why", text: w.q.why })
        ]));
      });
      wrap.appendChild(wl);
    }

    wrap.appendChild(el("div", { class: "jg-result-acts" }, [
      el("button", { class: "btn btn-primary btn-wide", type: "button", id: "jgResultClinic", on: { click: function () { jgOpenClinic(res.weak.length ? res.weak : null); } } }, [res.weak.length ? "🩺 틀린 유형 클리닉 풀기" : "🩺 예방 클리닉 풀기"]),
      el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "jgRetry", on: { click: function () { jgStart(jg.setId); } } }, ["같은 세트 다시 풀기"])
    ]));
    return wrap;
  }

  function viewJeongijoClinic() {
    var jg = jgState();
    var cl = jg.clinic;
    if (!cl) { UI.view = "jeongijo"; return viewJeongijo(); }
    var wrap = el("div", { class: "view view-jg-clinic" });
    wrap.appendChild(el("div", { class: "jg-top" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "jgClinicQuit", on: { click: function () { UI.jeongijo.clinic = null; UI.view = "jeongijo"; render(); } } }, ["← 그만두기"]),
      el("span", { class: "jg-clinic-badge", text: "🩺 약점 클리닉" }),
      el("span", { class: "jg-prog", text: cl.result ? "결과" : (cl.idx + 1) + " / " + cl.items.length })
    ]));
    if (!cl.result) {
      var tchips = el("div", { class: "jg-weak-chips" });
      cl.types.forEach(function (id) {
        var t = JI().typeById(id);
        tchips.appendChild(el("span", { class: "jg-weak-chip jg-t-" + t.tint, text: t.emoji + " " + t.ko }));
      });
      wrap.appendChild(tchips);
      wrap.appendChild(bar(C.percent(cl.idx, cl.items.length), "orange"));
      var it = cl.items[cl.idx];
      var tp = JI().typeById(it.type);
      wrap.appendChild(el("section", { class: "card jg-qcard" }, [
        el("div", { class: "jg-qtop" }, [
          el("span", { class: "jg-type jg-t-" + tp.tint, text: tp.emoji + " " + tp.ko + " 보완" }),
          el("span", { class: "jg-set", text: "모두 맞히면 통과" })
        ]),
        el("h2", { class: "jg-q", id: "jgClinicQ", text: it.q })
      ]));
      var opts = el("div", { class: "jg-opts" });
      it.choices.forEach(function (c, oi) {
        var answered = cl.picked !== null;
        var cls = "jg-opt";
        if (answered && oi === it.answer) cls += " is-correct";
        if (answered && cl.picked === oi && oi !== it.answer) cls += " is-wrong";
        opts.appendChild(el("button", {
          class: cls, type: "button", id: "jgClinicOpt-" + oi, disabled: answered ? true : null,
          on: { click: function () { jgClinicPick(oi); } }
        }, [el("span", { class: "jg-opt-no", text: String.fromCharCode(65 + oi) }), el("span", { class: "jg-opt-text", text: c })]));
      });
      wrap.appendChild(opts);
      if (cl.picked !== null) {
        var ok = cl.picked === it.answer;
        wrap.appendChild(el("div", { class: "jg-verdict " + (ok ? "is-right" : "is-bad"), id: "jgClinicVerdict" }, [
          el("b", { text: ok ? "✓ 맞았어요!" : "✗ 정답은 " + it.choices[it.answer] }),
          el("p", { text: it.why })
        ]));
        wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "jgClinicNext", on: { click: jgClinicNext } }, [cl.idx + 1 >= cl.items.length ? "채점하기" : "다음 문제 →"]));
      }
      return wrap;
    }

    var res = cl.result;
    if (res.passed) {
      wrap.appendChild(el("section", { class: "card jg-result is-pass", id: "jgClinicDone" }, [
        el("p", { class: "jg-result-kicker", text: "약점 클리닉" }),
        el("p", { class: "jg-result-score", text: res.right + " / " + res.total + " 통과!" }),
        el("p", { class: "jg-result-line", text: "어휘·문법·독해·쓰기 — 틀린 유형을 모두 보완했어요. +8 XP · 유형마다 +2포인트" })
      ]));
      wrap.appendChild(jgWingCard());
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "jgClinicHome", on: { click: function () { UI.jeongijo.clinic = null; openJeongijo(); } } }, ["정이조 홈으로 →"]));
    } else {
      wrap.appendChild(el("section", { class: "card jg-result is-fail", id: "jgClinicDone" }, [
        el("p", { class: "jg-result-kicker", text: "약점 클리닉" }),
        el("p", { class: "jg-result-score", text: res.right + " / " + res.total }),
        el("p", { class: "jg-result-line", text: "조금 아쉬워요. " + (res.wrongTypes.length ? JI().typeSummary(res.wrongTypes) + " 유형을 한 번 더 보완해요." : "한 번 더 도전해요.") })
      ]));
      var acts = el("div", { class: "jg-result-acts" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "jgClinicRetry", on: { click: jgClinicRetry } }, ["다시 도전"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "jgClinicHome", on: { click: function () { UI.jeongijo.clinic = null; openJeongijo(); } } }, ["정이조 홈으로"])
      ]);
      wrap.appendChild(acts);
    }
    return wrap;
  }

  /* ---------- 뇌새김: 그림 연상 · 발음 파형 · 12×10 엔진 ---------- */
  function nsState() {
    if (!UI.noesegim) {
      UI.noesegim = { tab: "cards", cardIdx: 0, match: null, waveIdx: 0, waveMine: null, waveResult: null, waveStatus: "idle", waveSource: "", verb: "get", prep: "up", quiz: null };
    }
    return UI.noesegim;
  }

  function openNoesegim(tab) {
    Speech.stop(); VoiceRec.stop(); OutRec.stop(); v20StopRecog();
    var st = nsState();
    if (typeof tab === "string") st.tab = tab;
    UI.view = "noesegim";
    if (st.tab === "cards") {
      var c = NSG().CARDS[C.clamp(st.cardIdx || 0, 0, NSG().CARDS.length - 1)];
      if (c) S.noesegim.cardSeen(c.id);
    }
    render();
  }

  function nsCardMove(d) {
    var st = nsState();
    st.cardIdx = C.clamp((st.cardIdx || 0) + d, 0, NSG().CARDS.length - 1);
    S.noesegim.cardSeen(NSG().CARDS[st.cardIdx].id);
    Speech.stop();
    beep("tap");
    render();
  }

  function nsStartMatch() {
    var st = nsState();
    st.match = { qs: NSG().matchQuiz(4), idx: 0, picked: null, answers: [], right: 0, done: false };
    UI.view = "noesegimMatch";
    render();
  }

  function nsMatchPick(oi) {
    var st = nsState();
    var m = st.match;
    if (!m || m.done || m.picked !== null) return;
    m.picked = oi;
    m.answers[m.idx] = oi;
    if (oi === m.qs[m.idx].answer) { m.right += 1; beep("correct"); }
    else beep("wrong");
    render();
  }

  function nsMatchNext() {
    var st = nsState();
    var m = st.match;
    if (!m || m.done) return;
    if (m.picked === null) { toast("그림에 맞는 문장을 먼저 골라 주세요."); return; }
    if (m.idx + 1 >= m.qs.length) {
      m.done = true;
      S.noesegim.matchDone(m.right, m.qs.length);
      S.addXp(6);
      beep("win");
      if (m.right >= 3) confetti();
      toast("그림↔문장 짝맞추기 완료 · " + m.right + " / " + m.qs.length + " (+6 XP)");
      render();
      return;
    }
    m.idx += 1;
    m.picked = null;
    render();
  }

  function nsWaveSelect(i) {
    var st = nsState();
    st.waveIdx = C.clamp(Number(i) || 0, 0, NSG().WAVE_ITEMS.length - 1);
    st.waveMine = null;
    st.waveResult = null;
    st.waveSource = "";
    st.waveStatus = "idle";
    Speech.stop();
    render();
  }

  function nsWaveApply(mine, seconds, source) {
    var st = nsState();
    var item = NSG().WAVE_ITEMS[st.waveIdx || 0];
    var native = NSG().nativeWave(item.text);
    var res = NSG().compareWaves(native, mine, seconds, item.text);
    st.waveMine = mine;
    st.waveResult = res;
    st.waveSource = source;
    st.waveStatus = "idle";
    S.noesegim.waveResult({ overall: res.overall, stress: res.stress, rhythm: res.rhythm, speed: res.speed, text: item.text });
    S.addXp(5);
    beep(res.overall >= 75 ? "win" : "tap");
    toast(source === "sim" ? "마이크 대신 시뮬레이션 파형으로 비교했어요 · " + res.overall + "점" : "파형 비교 완료 · " + res.overall + "점");
    render();
  }

  function nsWaveSim() {
    var st = nsState();
    var item = NSG().WAVE_ITEMS[st.waveIdx || 0];
    var tries = S.noesegim.waveStats().tries || 0;
    var variant = 2 + (tries % 4);
    var mine = NSG().simulateMine(item.text, variant);
    var sec = NSG().simulateSeconds(item.text, variant);
    nsWaveApply(mine, sec, "sim");
  }

  /** 이 기기에서 마이크 파형을 실시간으로 받아옵니다. (안 되면 cb(false)) */
  function nsTryMic(cb) {
    var md = global.navigator && global.navigator.mediaDevices;
    var Ctor = global.AudioContext || global.webkitAudioContext;
    if (!md || typeof md.getUserMedia !== "function" || !Ctor) { cb(false); return; }
    try {
      md.getUserMedia({ audio: true }).then(function (stream) {
        try {
          var ac = new Ctor();
          var src = ac.createMediaStreamSource(stream);
          var analyser = ac.createAnalyser();
          analyser.fftSize = 64;
          src.connect(analyser);
          var data = new Uint8Array(analyser.frequencyBinCount);
          var samples = [];
          var t0 = Date.now();
          var iv = setInterval(function () {
            analyser.getByteFrequencyData(data);
            var sum = 0;
            for (var i = 0; i < data.length; i++) sum += data[i];
            samples.push(Math.min(1, sum / (data.length * 150)));
            if (samples.length >= 32) {
              clearInterval(iv);
              var sec = Math.max(0.4, (Date.now() - t0) / 1000);
              try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* noop */ }
              try { ac.close(); } catch (e2) { /* noop */ }
              cb(true, samples, sec);
            }
          }, 55);
        } catch (e) {
          try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e3) { /* noop */ }
          cb(false);
        }
      }).catch(function () { cb(false); });
    } catch (e) { cb(false); }
  }

  function nsWaveRec() {
    var st = nsState();
    if (st.waveStatus === "rec") return;
    st.waveStatus = "rec";
    render();
    nsTryMic(function (ok, samples, sec) {
      st.waveStatus = "idle";
      if (!ok || !samples || !samples.length) { nsWaveSim(); return; }
      nsWaveApply(samples, sec, "mic");
    });
  }

  function nsPickCombo(verb, prep) {
    var st = nsState();
    st.verb = verb;
    st.prep = prep;
    beep("tap");
    render();
  }

  function nsLearnCombo() {
    var st = nsState();
    S.noesegim.learnCombo(st.verb + " " + st.prep);
    beep("correct");
    toast("'" + st.verb + " " + st.prep + "' 학습함에 담았어요");
    render();
  }

  function nsQuizStart() {
    var st = nsState();
    st.quiz = { qs: NSG().quizDeck(5, { verb: st.verb }), idx: 0, picked: null, answers: [], right: 0, done: false };
    UI.view = "noesegimQuiz";
    render();
  }

  function nsQuizPick(oi) {
    var st = nsState();
    var q = st.quiz;
    if (!q || q.done || q.picked !== null) return;
    q.picked = oi;
    q.answers[q.idx] = oi;
    if (oi === q.qs[q.idx].answer) { q.right += 1; beep("correct"); }
    else beep("wrong");
    render();
  }

  function nsQuizNext() {
    var st = nsState();
    var q = st.quiz;
    if (!q || q.done) return;
    if (q.picked === null) { toast("보기를 먼저 골라 주세요."); return; }
    if (q.idx + 1 >= q.qs.length) {
      q.done = true;
      S.noesegim.engineQuiz(q.qs.length, q.right);
      S.addXp(6);
      beep("win");
      if (q.right >= 4) confetti();
      toast("동사×전치사 퀴즈 완료 · " + q.right + " / " + q.qs.length + " (+6 XP)");
      render();
      return;
    }
    q.idx += 1;
    q.picked = null;
    render();
  }

  function viewNoesegim() {
    var st = nsState();
    var N = NSG();
    var wrap = el("div", { class: "view view-noesegim" });
    wrap.appendChild(backLink());
    wrap.appendChild(viewHead("🧠 뇌새김 그림·파형", "그림 연상 카드로 눈을 깨우고, 원어민 발음 파형과 내 파형을 비교해 강세·억양·속도를 잡고, 12동사×10전치사 문장 엔진으로 입으로 말해요."));

    var tabs = el("div", { class: "ns-tabs", role: "tablist", "aria-label": "뇌새김 메뉴" });
    [
      { id: "cards", emoji: "🖼️", ko: "그림 연상 카드" },
      { id: "wave", emoji: "🌊", ko: "발음 파형 비교" },
      { id: "engine", emoji: "🧩", ko: "동사×전치사 엔진" }
    ].forEach(function (t) {
      var on = st.tab === t.id;
      tabs.appendChild(el("button", {
        class: "ns-tab" + (on ? " is-active" : ""), type: "button", role: "tab", id: "nsTab-" + t.id,
        "aria-selected": on ? "true" : "false",
        on: { click: function () { openNoesegim(t.id); } }
      }, [el("span", { class: "ns-tab-emoji", text: t.emoji }), el("span", { class: "ns-tab-ko", text: t.ko })]));
    });
    wrap.appendChild(tabs);

    if (st.tab === "wave") wrap.appendChild(nsWaveTab());
    else if (st.tab === "engine") wrap.appendChild(nsEngineTab());
    else wrap.appendChild(nsCardsTab());
    return wrap;
  }

  function nsCardsTab() {
    var st = nsState();
    var N = NSG();
    var idx = C.clamp(st.cardIdx || 0, 0, N.CARDS.length - 1);
    var c = N.CARDS[idx];
    var box = el("div", { class: "ns-tab-body ns-cards" });

    var ms = S.noesegim.matchStats();
    box.appendChild(el("section", { class: "card ns-summary" }, [
      el("div", { class: "ns-summary-row" }, [
        el("div", { class: "ns-summary-main" }, [el("b", { text: S.noesegim.cardSeenCount() + " / " + N.CARDS.length }), el("span", { text: "본 그림 카드" })]),
        el("div", { class: "ns-summary-side" }, [el("b", { text: ms.best + " / " + (ms.last ? ms.last.total : 4) }), el("span", { text: "짝맞추기 최고" })]),
        el("div", { class: "ns-summary-side" }, [el("b", { text: String(S.noesegim.learnedCount()) + " / " + N.COMBOS_LIST.length }), el("span", { text: "학습한 조합" })])
      ])
    ]));

    box.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "듀얼 코딩 그림 연상 카드" }),
      el("span", { class: "section-right", text: (idx + 1) + " / " + N.CARDS.length })
    ]));

    var card = el("section", { class: "card ns-card", id: "nsCard" }, [
      el("div", { class: "ns-scene", id: "nsScene", html: c.svg }),
      el("p", { class: "ns-cue", text: "그림 단서 · " + c.cue }),
      el("div", { class: "ns-word-row" }, [
        el("h2", { class: "ns-word", id: "nsCardWord", text: c.word }),
        el("span", { class: "ns-ko", text: c.ko })
      ]),
      el("p", { class: "ns-sentence", id: "nsCardSentence", lang: "en", text: c.sentence }),
      el("p", { class: "ns-sentence-ko", text: c.sentenceKo }),
      el("div", { class: "ns-audio" }, [
        el("button", { class: "btn btn-blue btn-small", type: "button", id: "nsCardPlay", on: { click: function () { Speech.speak(c.word + ". " + c.sentence, "en-US", 0.95); } } }, [icon("speaker", "btn-ico"), "듣기"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "nsCardSlow", on: { click: function () { Speech.speak(c.sentence, "en-US", 0.62); } } }, [icon("slow", "btn-ico"), "천천히"])
      ]),
      el("div", { class: "ns-nav-acts" }, [
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "nsCardPrev", on: { click: function () { nsCardMove(-1); } } }, ["← 이전"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "nsCardSeenBtn", on: { click: function () { S.noesegim.cardSeen(c.id); toast("그림 카드 '" + c.word + "' 봤어요 ✓"); render(); } } }, ["봤어요 ✓"]),
        el("button", { class: "btn btn-primary btn-small", type: "button", id: "nsCardNext", on: { click: function () { nsCardMove(1); } } }, ["다음 →"])
      ])
    ]);
    box.appendChild(card);

    box.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "nsMatchStart", on: { click: nsStartMatch } }, ["🖼️ 그림↔문장 짝맞추기 퀴즈 (4문항)"]));
    box.appendChild(el("p", { class: "speech-note", text: "그림을 먼저 보고 문장을 떠올린 뒤, 낱말과 문장을 소리 내어 읽어요. '그림↔문장 짝맞추기'는 그림만 보고 알맞은 문장을 고르는 퀴즈예요." }));
    return box;
  }

  function nsWaveTab() {
    var st = nsState();
    var N = NSG();
    var idx = C.clamp(st.waveIdx || 0, 0, N.WAVE_ITEMS.length - 1);
    var item = N.WAVE_ITEMS[idx];
    var native = N.nativeWave(item.text);
    var pat = N.stressPattern(item.text);
    var ws = S.noesegim.waveStats();
    var box = el("div", { class: "ns-tab-body ns-wave" });

    box.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "실시간 발음 파형 비교" }),
      el("span", { class: "section-right", text: "최고 " + (ws.best || 0) + "점 · " + (ws.tries || 0) + "회" })
    ]));

    var chips = el("div", { class: "ns-wave-chips" });
    N.WAVE_ITEMS.forEach(function (w, i) {
      var on = i === idx;
      chips.appendChild(el("button", {
        class: "ns-wave-chip" + (on ? " is-active" : ""), type: "button", id: "nsWaveItem-" + i,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { nsWaveSelect(i); } }
      }, [(i + 1) + ". " + N.wordTokens(w.text).slice(0, 3).join(" ") + "…"]));
    });
    box.appendChild(chips);

    box.appendChild(el("section", { class: "card ns-wave-card" }, [
      el("p", { class: "ns-wave-text", lang: "en", text: item.text }),
      el("p", { class: "ns-wave-ko", text: item.ko }),
      el("div", { class: "ns-stress" }, pat.map(function (p) {
        return el("span", { class: "ns-syl" + (p.strong ? " is-strong" : ""), text: p.w });
      })),
      el("p", { class: "ns-wave-tip", text: "💡 " + item.tip })
    ]));

    var cmp = el("div", { class: "ns-waves" });
    var nativeSvg = N.waveSvg(native, { tone: "#1cb0f6", label: "원어민 기준 파형" });
    cmp.appendChild(el("section", { class: "card ns-wave-panel ns-native", id: "nsNativePanel" }, [
      el("div", { class: "ns-wave-panel-top" }, [
        el("b", { text: "🎙 원어민 기준 파형" }),
        el("span", { text: "약 " + N.nativeSeconds(item.text) + "초 · 굵은 낱말에 강세" })
      ]),
      el("div", { class: "ns-wave-svg-wrap", id: "nsNativeWave", html: nativeSvg }),
      el("button", { class: "btn btn-blue btn-small btn-wide", type: "button", id: "nsWavePlay", on: { click: function () { Speech.speak(item.text, "en-US", 0.92); } } }, [icon("speaker", "btn-ico"), "원어민 발음 듣기"])
    ]));
    var mineSvg = st.waveMine ? N.waveSvg(st.waveMine, { tone: "#ff9600", label: "내 발음 파형" }) : "";
    cmp.appendChild(el("section", { class: "card ns-wave-panel ns-mine", id: "nsMinePanel" }, [
      el("div", { class: "ns-wave-panel-top" }, [
        el("b", { text: "🎤 내 발음 파형" }),
        el("span", { text: st.waveMine ? (st.waveSource === "sim" ? "시뮬레이션 파형" : "마이크 녹음 파형") : "아직 녹음하지 않았어요" })
      ]),
      el("div", { class: "ns-wave-svg-wrap" + (st.waveMine ? "" : " is-empty"), id: "nsMineWave", html: mineSvg }, st.waveMine ? null : [el("span", { class: "ns-mine-empty", text: "🎤 녹음해서 비교를 누르거나, 아래 시뮬레이션으로 먼저 체험해 보세요." })])
    ]));
    box.appendChild(cmp);

    box.appendChild(el("div", { class: "ns-wave-acts" }, [
      el("button", { class: "btn btn-primary btn-wide", type: "button", id: "nsWaveRec", on: { click: nsWaveRec } }, [st.waveStatus === "rec" ? "🎤 듣는 중…" : "🎤 녹음해서 비교"]),
      el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "nsWaveSim", on: { click: nsWaveSim } }, ["▶ 시뮬레이션 파형으로 비교"])
    ]));

    if (st.waveResult) {
      var r = st.waveResult;
      var res = el("section", { class: "card ns-wave-result", id: "nsWaveResult" }, [
        el("div", { class: "ns-wr-head" }, [
          el("b", { class: "ns-wr-label", text: "파형 비교 결과" }),
          el("span", { class: "ns-wr-score", id: "nsWaveOverall", text: r.overall + "점 · " + r.grade })
        ])
      ]);
      [
        { ko: "강세", v: r.stress, emoji: "💪" },
        { ko: "억양", v: r.rhythm, emoji: "〰️" },
        { ko: "속도", v: r.speed, emoji: "⏱" }
      ].forEach(function (row) {
        res.appendChild(el("div", { class: "ns-wr-row" }, [
          el("span", { class: "ns-wr-name", text: row.emoji + " " + row.ko }),
          bar(row.v, row.v >= 80 ? "green" : row.v >= 60 ? "blue" : "orange"),
          el("b", { class: "ns-wr-num", text: String(row.v) })
        ]));
      });
      r.tips.forEach(function (t) { res.appendChild(el("p", { class: "ns-wave-tip", text: "🎯 " + t })); });
      res.appendChild(el("p", { class: "ns-wr-meta", text: "원어민 " + r.nativeSeconds + "초 · 나 " + r.seconds + "초 · " + (st.waveSource === "mic" ? "마이크 녹음" : "시뮬레이션") }));
      box.appendChild(res);
    }

    box.appendChild(el("p", { class: "speech-note", text: "마이크를 쓸 수 있으면(https · 권한 허용) 실제 목소리 파형을 실시간으로 그려요. 아이폰 홈 화면 앱·헤드리스처럼 마이크가 막힌 곳에서는 '시뮬레이션 파형'으로 같은 비교와 코칭을 체험할 수 있어요." }));
    return box;
  }

  function nsEngineTab() {
    var st = nsState();
    var N = NSG();
    var v = st.verb || "get";
    var p = st.prep || "up";
    var c = N.combo(v, p);
    var learned = S.noesegim.comboLearned(c.key);
    var qstat = S.get().noesegim.engine.quiz;
    var box = el("div", { class: "ns-tab-body ns-engine" });

    box.appendChild(el("section", { class: "card ns-summary" }, [
      el("div", { class: "ns-summary-row" }, [
        el("div", { class: "ns-summary-main" }, [el("b", { text: S.noesegim.learnedCount() + " / " + N.COMBOS_LIST.length }), el("span", { text: "학습한 조합" })]),
        el("div", { class: "ns-summary-side" }, [el("b", { text: N.VERBS.length + " × " + N.PREPS.length }), el("span", { text: "문장 엔진" })]),
        el("div", { class: "ns-summary-side" }, [el("b", { text: qstat.tries ? Math.round((qstat.right / qstat.tries) * 100) + "%" : "—" }), el("span", { text: "퀴즈 정답률" })])
      ])
    ]));

    box.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "① 동사 12개" }),
      el("span", { class: "section-right", text: "누르면 조합이 바뀌어요" })
    ]));
    var vgrid = el("div", { class: "ns-verbs" });
    N.VERBS.forEach(function (x) {
      vgrid.appendChild(el("button", {
        class: "ns-verb" + (x.id === v ? " is-active" : ""), type: "button", id: "nsVerb-" + x.id,
        "aria-pressed": x.id === v ? "true" : "false",
        on: { click: function () { nsPickCombo(x.id, p); } }
      }, [el("span", { class: "ns-verb-emoji", text: x.emoji }), el("b", { text: x.id })]));
    });
    box.appendChild(vgrid);

    box.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "② 전치사 10개" }),
      el("span", { class: "section-right", text: "전치사의 핵심 그림" })
    ]));
    var pgrid = el("div", { class: "ns-preps" });
    N.PREPS.forEach(function (x) {
      pgrid.appendChild(el("button", {
        class: "ns-prep" + (x.id === p ? " is-active" : ""), type: "button", id: "nsPrep-" + x.id,
        "aria-pressed": x.id === p ? "true" : "false",
        on: { click: function () { nsPickCombo(v, x.id); } }
      }, [el("span", { class: "ns-prep-emoji", text: x.emoji }), el("b", { text: x.id }), el("span", { class: "ns-prep-ko", text: x.ko })]));
    });
    box.appendChild(pgrid);

    var comboCard = el("section", { class: "card ns-combo" + (learned ? " is-learned" : ""), id: "nsCombo" }, [
      el("div", { class: "ns-combo-top" }, [
        el("h2", { class: "ns-combo-label", id: "nsComboLabel", text: c.label }),
        el("span", { class: "ns-combo-badge", text: learned ? "✓ 학습함" : (c.rare ? "드문 조합" : "자주 씀") })
      ]),
      el("p", { class: "ns-combo-ko", id: "nsComboKo", text: c.ko }),
      el("p", { class: "ns-combo-ex", id: "nsComboEn", lang: "en", text: c.en }),
      el("p", { class: "ns-combo-exko", text: c.exKo }),
      c.note ? el("p", { class: "ns-combo-note", text: "ℹ️ " + c.note }) : null,
      el("div", { class: "ns-audio" }, [
        el("button", { class: "btn btn-blue btn-small", type: "button", id: "nsComboPlay", on: { click: function () { Speech.speak(c.label + ". " + c.en, "en-US", 0.95); } } }, [icon("speaker", "btn-ico"), "듣기"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "nsComboSlow", on: { click: function () { Speech.speak(c.en, "en-US", 0.62); } } }, [icon("slow", "btn-ico"), "천천히"])
      ]),
      el("div", { class: "ns-combo-acts" }, [
        el("button", { class: "btn " + (learned ? "btn-ghost" : "btn-primary") + " btn-small", type: "button", id: "nsComboLearn", on: { click: nsLearnCombo } }, [learned ? "✓ 학습함" : "학습함에 담기"]),
        el("button", { class: "btn btn-blue btn-small", type: "button", id: "nsQuizStart", on: { click: nsQuizStart } }, ["🎤 말하기 퀴즈 · " + v])
      ])
    ]);
    box.appendChild(comboCard);

    box.appendChild(el("p", { class: "speech-note", text: "동사(get, take, make…)와 전치사(in, on, up…)를 눌러 120가지 조합의 뜻·예문을 듣고, '말하기 퀴즈'로 뜻에 맞는 조합을 골라 소리 내어 말해요." }));
    return box;
  }

  function viewNoesegimMatch() {
    var st = nsState();
    var m = st.match;
    var wrap = el("div", { class: "view view-ns-match" });
    if (!m || !m.qs || !m.qs.length) { UI.view = "noesegim"; return viewNoesegim(); }
    wrap.appendChild(el("div", { class: "jg-top" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "nsMatchQuit", on: { click: function () { openNoesegim("cards"); } } }, ["← 그림 카드"]),
      el("span", { class: "jg-clinic-badge", text: "🖼️ 그림↔문장 짝맞추기" }),
      el("span", { class: "jg-prog", text: m.done ? "결과" : (m.idx + 1) + " / " + m.qs.length })
    ]));
    if (m.done) {
      wrap.appendChild(el("section", { class: "card jg-result " + (m.right >= 3 ? "is-pass" : "is-fail"), id: "nsMatchDone" }, [
        el("p", { class: "jg-result-kicker", text: "그림↔문장 짝맞추기" }),
        el("p", { class: "jg-result-score", text: m.right + " / " + m.qs.length }),
        el("p", { class: "jg-result-line", text: m.right >= 3 ? "그림을 문장으로 잘 옮겼어요! +6 XP" : "한 번 더 보면 그림과 문장이 더 잘 이어져요. +6 XP" })
      ]));
      wrap.appendChild(el("div", { class: "jg-result-acts" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "nsMatchAgain", on: { click: nsStartMatch } }, ["다시 풀기"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "nsMatchBack", on: { click: function () { openNoesegim("cards"); } } }, ["그림 카드로"])
      ]));
      return wrap;
    }
    var q = m.qs[m.idx];
    wrap.appendChild(bar(C.percent(m.idx, m.qs.length), "purple"));
    wrap.appendChild(el("section", { class: "card ns-match-card" }, [
      el("div", { class: "ns-scene", id: "nsMatchScene", html: q.svg }),
      el("p", { class: "ns-cue", text: "그림 단서 · " + q.cue }),
      el("h2", { class: "ns-match-prompt", id: "nsMatchPrompt", text: q.prompt })
    ]));
    var opts = el("div", { class: "ns-match-opts" });
    q.options.forEach(function (o, oi) {
      var answered = m.picked !== null;
      var cls = "ns-match-opt";
      if (answered && oi === q.answer) cls += " is-correct";
      if (answered && m.picked === oi && oi !== q.answer) cls += " is-wrong";
      opts.appendChild(el("button", {
        class: cls, type: "button", id: "nsMatchOpt-" + oi, disabled: answered ? true : null,
        on: { click: function () { nsMatchPick(oi); } }
      }, [el("span", { class: "ch-opt-mark", text: String.fromCharCode(65 + oi) }), el("span", { class: "ch-opt-text", lang: "en", text: o.sentence })]));
    });
    wrap.appendChild(opts);
    if (m.picked !== null) {
      var ok = m.picked === q.answer;
      var cc = NSG().cardById(q.cardId);
      wrap.appendChild(el("div", { class: "jg-verdict " + (ok ? "is-right" : "is-bad"), id: "nsMatchVerdict" }, [
        el("b", { text: ok ? "✓ 맞았어요!" : "✗ 정답은 " + q.options[q.answer].sentence }),
        el("p", { text: cc.word + " (" + cc.ko + ") — " + cc.sentenceKo })
      ]));
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "nsMatchNext", on: { click: nsMatchNext } }, [m.idx + 1 >= m.qs.length ? "결과 보기" : "다음 그림 →"]));
    }
    return wrap;
  }

  function viewNoesegimQuiz() {
    var st = nsState();
    var q = st.quiz;
    var wrap = el("div", { class: "view view-ns-quiz" });
    if (!q || !q.qs || !q.qs.length) { UI.view = "noesegim"; return viewNoesegim(); }
    wrap.appendChild(el("div", { class: "jg-top" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "nsQuizQuit", on: { click: function () { openNoesegim("engine"); } } }, ["← 문장 엔진"]),
      el("span", { class: "jg-clinic-badge", text: "🎤 " + st.verb + " 말하기 퀴즈" }),
      el("span", { class: "jg-prog", text: q.done ? "결과" : (q.idx + 1) + " / " + q.qs.length })
    ]));
    if (q.done) {
      wrap.appendChild(el("section", { class: "card jg-result " + (q.right >= 4 ? "is-pass" : "is-fail"), id: "nsQuizDone" }, [
        el("p", { class: "jg-result-kicker", text: st.verb + " × 전치사 말하기 퀴즈" }),
        el("p", { class: "jg-result-score", text: q.right + " / " + q.qs.length }),
        el("p", { class: "jg-result-line", text: q.right >= 4 ? "동사와 전치사 조합을 잘 익혔어요! +6 XP" : "예문을 한 번 더 듣고 도전해 봐요. +6 XP" })
      ]));
      wrap.appendChild(el("div", { class: "jg-result-acts" }, [
        el("button", { class: "btn btn-primary btn-wide", type: "button", id: "nsQuizAgain", on: { click: nsQuizStart } }, ["다시 풀기"]),
        el("button", { class: "btn btn-ghost btn-wide", type: "button", id: "nsQuizBack", on: { click: function () { openNoesegim("engine"); } } }, ["문장 엔진으로"])
      ]));
      return wrap;
    }
    var it = q.qs[q.idx];
    wrap.appendChild(bar(C.percent(q.idx, q.qs.length), "purple"));
    wrap.appendChild(el("section", { class: "card jg-qcard" }, [
      el("div", { class: "jg-qtop" }, [el("span", { class: "jg-type jg-t-purple", text: "🎤 말하기 퀴즈 · " + st.verb }) ]),
      el("h2", { class: "jg-q", id: "nsQuizQ", text: it.prompt })
    ]));
    var opts = el("div", { class: "ns-quiz-opts" });
    it.options.forEach(function (o, oi) {
      var answered = q.picked !== null;
      var cls = "ns-quiz-opt";
      if (answered && oi === it.answer) cls += " is-correct";
      if (answered && q.picked === oi && oi !== it.answer) cls += " is-wrong";
      opts.appendChild(el("button", {
        class: cls, type: "button", id: "nsQuizOpt-" + oi, disabled: answered ? true : null,
        on: { click: function () { nsQuizPick(oi); } }
      }, [el("span", { class: "ch-opt-mark", text: String.fromCharCode(65 + oi) }), el("b", { class: "ns-quiz-label", text: o.label })]));
    });
    wrap.appendChild(opts);
    if (q.picked !== null) {
      var ok = q.picked === it.answer;
      var correctKey = (function () {
        // 정답 보기의 key를 찾는다
        var qq = q.qs[q.idx];
        var all = NSG().COMBOS_LIST;
        var label = qq.options[qq.answer].label;
        for (var i = 0; i < all.length; i++) if (all[i].label === label) return all[i];
        return all[0];
      })();
      wrap.appendChild(el("div", { class: "jg-verdict " + (ok ? "is-right" : "is-bad"), id: "nsQuizVerdict" }, [
        el("b", { text: ok ? "✓ 맞았어요! " + correctKey.label : "✗ 정답은 " + correctKey.label }),
        el("p", { text: correctKey.ko + " — " + correctKey.en + " (" + correctKey.exKo + ")" })
      ]));
      wrap.appendChild(el("button", { class: "btn btn-blue btn-wide", type: "button", id: "nsQuizPlay", on: { click: function () { Speech.speak(correctKey.label + ". " + correctKey.en, "en-US", 0.95); } } }, [icon("speaker", "btn-ico"), "정답 예문 듣고 따라 말하기"]));
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "nsQuizNext", on: { click: nsQuizNext } }, [q.idx + 1 >= q.qs.length ? "결과 보기" : "다음 문제 →"]));
    }
    return wrap;
  }


  /* ============================================================
   * v26 — 스픽(Speak) 집중 말하기 3종
   *   ① 100문장 발화 카운터 · 지하철(무음) 모드 · Learn→Practice→Apply 폭풍 발화 드릴
   *   ② 나만의 맞춤 레슨 생성기 (키워드 매칭 템플릿 + 조합)
   *   ③ 1분 사이드 퀘스트 · 유닛 리프레셔 · 성장형 말하기 레벨(Speak Level)
   * ============================================================ */
  function SK26() { return global.KING_SPEAK26; }

  function skUI() {
    if (!UI.speak26) {
      UI.speak26 = {
        drillId: null, stage: 1, subIdx: 0, applied: false, rec: null,
        customId: null, customInput: "", customAns: {}, customFb: null,
        turn: 0, said: {},
        questId: null, running: false, questIdx: 0, questAns: {}, questPicked: null,
        questResult: null, questStartAt: 0, questTimer: null,
        refPackId: null, refIdx: 0, refRevealed: false, refSpoken: {}, refStartAt: 0, refDoneFb: null
      };
    }
    return UI.speak26;
  }

  function skStopQuestTimer() {
    var st = UI.speak26;
    if (st && st.questTimer && typeof clearInterval === "function") {
      try { clearInterval(st.questTimer); } catch (e) { /* noop */ }
    }
    if (st) st.questTimer = null;
  }

  function skQuestTimerStart() {
    var st = skUI();
    skStopQuestTimer();
    if (typeof setInterval !== "function") return;
    st.questTimer = setInterval(function () {
      var s2 = UI.speak26;
      if (!s2 || !s2.running) { skStopQuestTimer(); return; }
      var box = document.getElementById ? document.getElementById("skQuestTimer") : null;
      if (!box) return;
      var left = Math.max(0, (s2.questStartAt + SK26().QUEST_TIME * 1000) - Date.now());
      var sec = Math.ceil(left / 1000);
      box.textContent = "⏱ " + Math.floor(sec / 60) + ":" + (sec % 60 < 10 ? "0" : "") + (sec % 60);
      if (left <= 0) skStopQuestTimer();
    }, 250);
  }

  /* ---------- v28: 엘리아 팩 (AI 디지털 휴먼 튜터 & CEFR 8단계) ---------- */
  function elea28Pct() {
    var E = global.KING_ELEA28;
    if (!E || !S.elea28) return 0;
    var lv = E.levelById(S.elea28.level());
    if (!lv) return 0;
    return E.levelProgress(lv, S.elea28.progress(lv.id)).pct;
  }

  function openElea28() {
    Speech.stop();
    VoiceRec.stop();
    if (global.KingElea28) global.KingElea28.openHub();
    UI.view = "elea28";
    render();
  }

  function elea28Banner() {
    var E = global.KING_ELEA28;
    var lv = E ? E.levelById(S.elea28.level()) : null;
    var pct = elea28Pct();
    return el("button", {
      class: "sk-banner ea-banner" + (pct >= 100 ? " is-done" : ""), type: "button", id: "eaTodayBanner",
      on: { click: openElea28 }
    }, [
      el("span", { class: "sk-banner-emoji", text: "🌟" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "엘리아 AI 튜터 & CEFR 8단계" }),
        el("span", { class: "sk-banner-sub", text: (lv ? lv.code + " " + lv.name + " · " + lv.theme + " · 진행 " + pct + "%" : "CEFR 8단계 · 디지털 휴먼 튜터") })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  function eleaDeps() {
    return {
      speak: function (text, loc, rate) { return Speech.speak(text, loc, rate); },
      speakCue: function (text, loc, rate, onEnd) { return Speech.speakCue(text, loc, rate, onEnd); },
      stopSpeak: function () { Speech.stop(); },
      toast: toast,
      beep: beep,
      confetti: confetti,
      addXp: function (n) { S.addXp(n); },
      print: printSheet,
      openPrint: function () { UI.view = "elea28Print"; render(); },
      goHome: function () { UI.view = "today"; render(); },
      goHub: function () {
        if (global.KingElea28) global.KingElea28.openHub();
        UI.view = "elea28";
        render();
      }
    };
  }

  function viewElea28() {
    var wrap = el("div", { class: "view view-elea28" });
    var E = global.KingElea28;
    if (E && E.mount) E.mount(wrap, eleaDeps());
    return wrap;
  }

  function viewElea28Print() {
    var wrap = el("div", { class: "view view-elea28-print" });
    var E = global.KingElea28;
    if (E && E.mountPrint) E.mountPrint(wrap, eleaDeps());
    return wrap;
  }

  /* ---------- v29: 크루잉글리쉬 영어 PT 팩 (10분 영어 홈트 · 감정 표현 PT · 12주 트래커) ---------- */
  function crew29Tracker() {
    return S.crew29 && S.crew29.tracker ? S.crew29.tracker() : { todaySets: 0, streak: 0, pct: 0, goal: 3 };
  }

  function openCrew29() {
    Speech.stop();
    VoiceRec.stop();
    if (global.KingCrew29) global.KingCrew29.openHub();
    UI.view = "crew29";
    render();
  }

  function crew29Banner() {
    var t = crew29Tracker();
    return el("button", {
      class: "sk-banner cr-banner" + (t.todaySets > 0 ? " is-done" : ""), type: "button", id: "crTodayBanner",
      on: { click: openCrew29 }
    }, [
      el("span", { class: "sk-banner-emoji", text: "🏋️" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "크루잉글리쉬 10분 영어 PT" }),
        el("span", { class: "sk-banner-sub", text: "오늘 " + t.todaySets + "세트 · 연속 " + t.streak + "일 · 84일 " + t.pct + "%" })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  function crewDeps() {
    return {
      speak: function (text, loc, rate) { return Speech.speak(text, loc, rate); },
      speakCue: function (text, loc, rate, onEnd) { return Speech.speakCue(text, loc, rate, onEnd); },
      stopSpeak: function () { Speech.stop(); },
      toast: toast,
      beep: beep,
      confetti: confetti,
      addXp: function (n) { S.addXp(n); },
      print: printSheet,
      openPrint: function () { UI.view = "crew29Print"; render(); },
      goHome: function () { UI.view = "today"; render(); },
      goHub: function () {
        UI.view = "crew29";
        if (global.KingCrew29) global.KingCrew29.openHub();
        render();
      }
    };
  }

  function viewCrew29() {
    var wrap = el("div", { class: "view view-crew29" });
    var M = global.KingCrew29;
    if (M && M.mount) M.mount(wrap, crewDeps());
    return wrap;
  }

  function viewCrew29Print() {
    var wrap = el("div", { class: "view view-crew29-print" });
    var M = global.KingCrew29;
    if (M && M.mountPrint) M.mountPrint(wrap, crewDeps());
    return wrap;
  }

  /* ---------- v31: Steady365 데일리 드롭 팩 (오늘의 10분 데일리 드롭 · 주말 복습 & 4주 완주 챌린지) ---------- */
  function steady31Stats() {
    try {
      if (S && S.steady31 && S.steady31.stats) return S.steady31.stats();
    } catch (e) { /* noop */ }
    return { dayIdx: 1, doneCount: 0, pct: 0, streak: 0, todayDone: false, reviewSubmitted: 0, total: 28, track: "en" };
  }

  function steady31Sub() {
    var st = steady31Stats();
    var tr = global.KING_STEADY31 ? global.KING_STEADY31.trackById(st.track) : { flag: "🇺🇸", ko: "영어" };
    return "오늘 Day " + st.dayIdx + " · 완료 " + st.doneCount + "/28 · 연속 " + st.streak + "일 · " + tr.flag + " " + tr.ko;
  }

  function openSteady31() {
    Speech.stop();
    VoiceRec.stop();
    if (global.KingSteady31) global.KingSteady31.openHub();
    UI.view = "steady31";
    render();
  }

  function steady31Banner() {
    var st = steady31Stats();
    var tr = global.KING_STEADY31 ? global.KING_STEADY31.trackById(st.track) : { flag: "🇺🇸", ko: "영어" };
    return el("button", {
      class: "sk-banner st-banner" + (st.todayDone ? " is-done" : ""), type: "button", id: "stTodayBanner",
      on: { click: openSteady31 }
    }, [
      el("span", { class: "sk-banner-emoji", text: "💌" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "오늘의 10분 데일리 드롭" }),
        el("span", { class: "sk-banner-sub", text: "오늘 Day " + st.dayIdx + " · 완료 " + st.doneCount + "/28 · 연속 " + st.streak + "일 · " + tr.flag + " " + tr.ko })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  function steadyDeps() {
    return {
      speak: function (text, loc, rate) { return Speech.speak(text, loc, rate); },
      speakCue: function (text, loc, rate, onEnd) { return Speech.speakCue(text, loc, rate, onEnd); },
      stopSpeak: function () { Speech.stop(); },
      toast: toast,
      beep: beep,
      confetti: confetti,
      addXp: function (n) { S.addXp(n); },
      print: printSheet,
      openPrint: function () { UI.view = "steady31Print"; render(); },
      goHome: function () { UI.view = "today"; render(); },
      goHub: function () {
        UI.view = "steady31";
        if (global.KingSteady31) global.KingSteady31.openHub();
        render();
      },
      renderApp: render
    };
  }

  function viewSteady31() {
    var wrap = el("div", { class: "view view-steady31" });
    var M = global.KingSteady31;
    if (M && M.mount) M.mount(wrap, steadyDeps());
    return wrap;
  }

  function viewSteady31Print() {
    var wrap = el("div", { class: "view view-steady31-print" });
    var M = global.KingSteady31;
    if (M && M.mountPrint) M.mountPrint(wrap, steadyDeps());
    return wrap;
  }

  /* ---------- v32: EWA 팩 + April α 팩 ---------- */
  function ewa32Stats() {
    try {
      return {
        stories: global.KING_EWA32 ? global.KING_EWA32.STORIES.length : 0,
        read: S && S.ewa32 ? S.ewa32.readCount() : 0,
        words: S && S.ewa32 ? S.ewa32.wordbookCount() : 0,
        wcBest: S && S.ewa32 ? S.ewa32.wordcraftBest() : 0,
        cinemaDone: S && S.ewa32 ? S.ewa32.cinemaDoneCount() : 0,
        cinemaTotal: global.KING_EWA32 ? global.KING_EWA32.CINEMA_SETS.length : 0
      };
    } catch (e) { /* noop */ }
    return { stories: 9, read: 0, words: 0, wcBest: 0, cinemaDone: 0, cinemaTotal: 8 };
  }

  function ewa32Sub() {
    var st = ewa32Stats();
    return "스토리 " + st.stories + "편 · 읽음 " + st.read + " · 단어장 " + st.words + "개";
  }

  function openEwa32() {
    Speech.stop();
    VoiceRec.stop();
    if (global.KingEwa32) global.KingEwa32.openHub();
    UI.view = "ewa32";
    render();
  }

  function ewa32Banner() {
    var st = ewa32Stats();
    return el("button", {
      class: "sk-banner ew-banner" + (st.read > 0 ? " is-done" : ""), type: "button", id: "ewTodayBanner",
      on: { click: openEwa32 }
    }, [
      el("span", { class: "sk-banner-emoji", text: "📖" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "EWA 팩 — 탭 번역 리더 & 어휘 게임" }),
        el("span", { class: "sk-banner-sub", text: "스토리 " + st.stories + "편 · 읽음 " + st.read + " · 단어장 " + st.words + "개 · 시네마 " + st.cinemaDone + "/" + st.cinemaTotal })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  function ewaDeps() {
    return {
      speak: function (text, loc, rate) { return Speech.speak(text, loc || "en-US", rate); },
      speakCue: function (text, loc, rate, onEnd) { return Speech.speakCue(text, loc || "en-US", rate, onEnd); },
      stopSpeak: function () { Speech.stop(); },
      toast: toast,
      beep: beep,
      confetti: confetti,
      addXp: function (n) { S.addXp(n); },
      goHome: function () { UI.view = "today"; render(); },
      goHub: function () {
        UI.view = "ewa32";
        if (global.KingEwa32) global.KingEwa32.openHub();
        render();
      },
      renderApp: render
    };
  }

  function viewEwa32() {
    var wrap = el("div", { class: "view view-ewa32" });
    var M = global.KingEwa32;
    if (M && M.mount) M.mount(wrap, ewaDeps());
    return wrap;
  }

  function april32Stats() {
    var out = { ctp: 0, topics: 6, blended: 0, words: 18, chDone: 0, drills: 18, notes: 0, docs: 7 };
    try {
      if (global.KING_APRIL32) {
        out.topics = global.KING_APRIL32.CTP_TOPICS.length;
        out.words = global.KING_APRIL32.PHONICS_WORDS.length;
        out.drills = global.KING_APRIL32.CHUNK_DRILLS.length;
        out.docs = global.KING_APRIL32.NOTE_DOCS.length;
        out.ctp = global.KING_APRIL32.ctpDoneCount();
      }
      var d = S && S.april32 ? S.april32.get() : null;
      if (d) {
        out.blended = Object.keys((d.phonics && d.phonics.blended) || {}).length;
        out.chDone = Object.keys((d.chunks && d.chunks.done) || {}).length;
        out.notes = Object.keys((d.notes && d.notes.done) || {}).length;
      }
    } catch (e) { /* noop */ }
    return out;
  }

  function april32Sub() {
    var st = april32Stats();
    return "CTP " + st.ctp + "/" + st.topics + " · 블렌딩 " + st.blended + "/" + st.words + " · 청크 " + st.chDone + "/" + st.drills + " · 노트 " + st.notes + "/" + st.docs;
  }

  function openApril32() {
    Speech.stop();
    VoiceRec.stop();
    if (global.KingApril32) global.KingApril32.openHub();
    UI.view = "april32";
    render();
  }

  function april32Banner() {
    var st = april32Stats();
    return el("button", {
      class: "sk-banner ap-banner" + (st.ctp > 0 || st.notes > 0 ? " is-done" : ""), type: "button", id: "apTodayBanner",
      on: { click: openApril32 }
    }, [
      el("span", { class: "sk-banner-emoji", text: "🎨" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "April α 팩 — CTP·합성 파닉스·노트테이킹" }),
        el("span", { class: "sk-banner-sub", text: "CTP " + st.ctp + "/" + st.topics + " 주제 · 블렌딩 " + st.blended + "/" + st.words + " · 청크 " + st.chDone + "/" + st.drills + " · 노트 " + st.notes + "/" + st.docs })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  function aprilDeps() {
    return {
      speak: function (text, loc, rate) { return Speech.speak(text, loc || "en-US", rate); },
      speakCue: function (text, loc, rate, onEnd) { return Speech.speakCue(text, loc || "en-US", rate, onEnd); },
      stopSpeak: function () { Speech.stop(); },
      toast: toast,
      beep: beep,
      confetti: confetti,
      addXp: function (n) { S.addXp(n); },
      openPrint: function (mode) {
        var m = mode === "notes" ? "notes" : "ctp";
        if (global.KingApril32 && global.KingApril32.setPrintMode) global.KingApril32.setPrintMode(m);
        UI.view = "april32Print";
        render();
      },
      backFromPrint: function () { UI.view = "april32"; render(); },
      goHome: function () { UI.view = "today"; render(); },
      goHub: function () {
        UI.view = "april32";
        if (global.KingApril32) global.KingApril32.openHub();
        render();
      },
      renderApp: render
    };
  }

  function viewApril32() {
    var wrap = el("div", { class: "view view-april32" });
    var M = global.KingApril32;
    if (M && M.mount) M.mount(wrap, aprilDeps());
    return wrap;
  }

  function viewApril32Print() {
    var wrap = el("div", { class: "view view-april32-print" });
    var M = global.KingApril32;
    if (M && M.mountPrint) M.mountPrint(wrap, aprilDeps());
    return wrap;
  }

  /* ---------- v33: 리얼딜 클라쓰 팩 + 12트랙 통합 학습 편성표 ---------- */
  function realdeal33Stats() {
    var out = { topics: 16, stories: 0, roadPct: 0, roadDone: 0, roadTotal: 44, lessonsDone: 0, lessonsTotal: 210 };
    try { if (global.KING_REALDEAL33) out.topics = global.KING_REALDEAL33.TOPICS.length; } catch (e) { /* noop */ }
    try {
      if (global.KingRealDeal33 && global.KingRealDeal33.stats) {
        var st = global.KingRealDeal33.stats();
        out.stories = st.stories; out.roadPct = st.roadPct; out.roadDone = st.roadDone; out.roadTotal = st.roadTotal;
        out.lessonsDone = st.lessonsDone; out.lessonsTotal = st.lessonsTotal;
      }
    } catch (e2) { /* noop */ }
    return out;
  }

  function realdeal33Sub() {
    var st = realdeal33Stats();
    return "내 스토리 " + st.stories + "/" + st.topics + " · 로드맵 " + st.roadPct + "% (" + st.roadDone + "/" + st.roadTotal + "주)";
  }

  function openRealDeal33() {
    Speech.stop();
    VoiceRec.stop();
    if (global.KingRealDeal33) global.KingRealDeal33.openHub();
    UI.view = "realdeal33";
    render();
  }

  function realdeal33Banner() {
    var st = realdeal33Stats();
    return el("button", {
      class: "sk-banner rd-banner" + (st.stories > 0 || st.roadDone > 0 ? " is-done" : ""), type: "button", id: "rdTodayBanner",
      on: { click: openRealDeal33 }
    }, [
      el("span", { class: "sk-banner-emoji", text: "🗣" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "리얼딜 팩 — 나를 말하는 영어 & 12개월 로드맵" }),
        el("span", { class: "sk-banner-sub", text: "내 스토리 " + st.stories + "/" + st.topics + " 주제 · 로드맵 " + st.roadPct + "% (" + st.roadDone + "/" + st.roadTotal + "주)" })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  function realdealDeps() {
    return {
      speak: function (text, loc, rate) { return Speech.speak(text, loc || "en-US", rate); },
      stopSpeak: function () { Speech.stop(); },
      toast: toast,
      beep: beep,
      confetti: confetti,
      addXp: function (n) { S.addXp(n); },
      openPrint: function () { UI.view = "realdeal33Print"; render(); },
      backFromPrint: function () { UI.view = "realdeal33"; render(); },
      goHome: function () { UI.view = "today"; render(); },
      goHub: function () {
        UI.view = "realdeal33";
        if (global.KingRealDeal33) global.KingRealDeal33.openHub();
        render();
      },
      renderApp: render
    };
  }

  function viewRealDeal33() {
    var wrap = el("div", { class: "view view-realdeal33" });
    var M = global.KingRealDeal33;
    if (M && M.mount) M.mount(wrap, realdealDeps());
    return wrap;
  }

  function viewRealDeal33Print() {
    var wrap = el("div", { class: "view view-realdeal33-print" });
    var M = global.KingRealDeal33;
    if (M && M.mountPrint) M.mountPrint(wrap, realdealDeps());
    return wrap;
  }

  function schedule33Stats() {
    var out = { tracks: 12, days: 84, blocks: 415, doneDays: 0, pct: 0, lastTrack: null };
    try {
      if (global.KingSchedule33 && global.KingSchedule33.stats) {
        var st = global.KingSchedule33.stats();
        out.tracks = st.tracks; out.days = st.days; out.blocks = st.blocks;
        out.doneDays = st.doneDays; out.pct = st.pct; out.lastTrack = st.lastTrack;
      }
    } catch (e) { /* noop */ }
    return out;
  }

  function schedule33Sub() {
    var st = schedule33Stats();
    return "12트랙 · 84일 · " + st.blocks + "블록 · 완료 " + st.doneDays + "/" + st.days + "일 (" + st.pct + "%)";
  }

  function openSchedule33() {
    Speech.stop();
    VoiceRec.stop();
    if (global.KingSchedule33) global.KingSchedule33.openOverview();
    UI.view = "schedule33";
    render();
  }

  function scheduleEntryCard() {
    var st = schedule33Stats();
    return el("button", { class: "ss-entry-card", type: "button", id: "ssTodayCard", on: { click: openSchedule33 } }, [
      el("span", { class: "ss-entry-emoji", text: "🗓️" }),
      el("span", { class: "ss-entry-copy" }, [
        el("b", { class: "ss-entry-title", text: "12트랙 통합 학습 편성표" }),
        el("span", { class: "ss-entry-sub", text: "초·중·고·성인 × 초·중·고급 · 84일 · " + st.blocks + "개 학습 블록 · 완료 " + st.doneDays + "/" + st.days + "일" })
      ]),
      icon("chevron", "ss-entry-chev")
    ]);
  }

  function ssGoView(view, moduleName, opener) {
    if (opener && global[moduleName] && global[moduleName][opener]) {
      try { global[moduleName][opener](); } catch (e) { /* noop */ }
    }
    UI.view = view;
    render();
  }

  function ssOpenSource(src, title, desc) {
    Speech.stop();
    VoiceRec.stop();
    var t = String(title || "");
    var loc = global.location;
    if (src === "킹아카데미") { if (loc) loc.href = "./academy/"; return; }
    if (src === "킹수학") { if (loc) loc.href = "./math/"; return; }
    if (src === "킹한자") { if (loc) loc.href = "./hanja/"; return; }
    if (/리얼딜|나를 말하는 영어/.test(t)) { ssGoView("realdeal33", "KingRealDeal33", "openHub"); return; }
    if (/합성 파닉스/.test(t)) { ssGoView("april32", "KingApril32", "openPhonics"); return; }
    if (/CTP/.test(t)) { ssGoView("april32", "KingApril32", "openCtp"); return; }
    if (/청크/.test(t)) { ssGoView("april32", "KingApril32", "openChunks"); return; }
    if (/노트테이킹/.test(t)) { ssGoView("april32", "KingApril32", "openNotes"); return; }
    if (/Wordcraft|Memento/.test(t)) { ssGoView("ewa32", "KingEwa32", "openGames"); return; }
    if (/시네마/.test(t)) { ssGoView("ewa32", "KingEwa32", "openCinema"); return; }
    if (/원서|Rookie|Skilled|Advanced|탭 즉시/.test(t)) { ssGoView("ewa32", "KingEwa32", "openReader"); return; }
    if (/단어장|SRS 오답노트/.test(t)) { ssGoView("ewa32", "KingEwa32", "openWordbook"); return; }
    if (/Steady365|데일리 드롭/.test(t)) { ssGoView("steady31", "KingSteady31", "openHub"); return; }
    UI.view = "today";
    render();
  }

  function ssOpenFeature(src, title, desc) {
    Speech.stop();
    VoiceRec.stop();
    var t = String(title || "");
    if (/리얼딜/.test(t)) { ssGoView("realdeal33", "KingRealDeal33", "openHub"); return; }
    if (/합성 파닉스|청크 문장|노트테이킹/.test(t)) {
      var opener = /합성 파닉스/.test(t) ? "openPhonics" : (/청크 문장/.test(t) ? "openChunks" : "openNotes");
      ssGoView("april32", "KingApril32", opener);
      return;
    }
    if (/CTP/.test(t)) { ssGoView("april32", "KingApril32", "openCtp"); return; }
    if (/원서 탭|Wordcraft|Memento/.test(t)) {
      ssGoView("ewa32", "KingEwa32", /Wordcraft|Memento/.test(t) ? "openGames" : "openReader");
      return;
    }
    ssOpenSource(src, title, desc);
  }

  function scheduleDeps() {
    return {
      toast: toast,
      openPrint: function (trackId) {
        if (global.KingSchedule33 && global.KingSchedule33.setPrintTrack) global.KingSchedule33.setPrintTrack(trackId);
        UI.view = "schedule33Print";
        render();
      },
      backFromPrint: function () { UI.view = "schedule33"; render(); },
      openSource: ssOpenSource,
      openFeature: ssOpenFeature,
      goHome: function () { UI.view = "today"; render(); },
      renderApp: render
    };
  }

  function viewSchedule33() {
    var wrap = el("div", { class: "view view-schedule33" });
    var M = global.KingSchedule33;
    if (M && M.mount) M.mount(wrap, scheduleDeps());
    return wrap;
  }

  function viewSchedule33Print() {
    var wrap = el("div", { class: "view view-schedule33-print" });
    var M = global.KingSchedule33;
    if (M && M.mountPrint) M.mountPrint(wrap, scheduleDeps());
    return wrap;
  }

  /* ---------- v34: 말해보카 어휘·리그 팩 (어휘력 측정·빈칸 퀴즈·카드 배열 문법·주간 리그) ---------- */
  function malhae34Stats() {
    var out = { level: 8, cefr: "A2", weekXp: 0, tier: "브론즈", tierEmoji: "🥉", charName: "알", charEmoji: "🥚", vocabDone: false, wordAsked: 0 };
    try {
      if (global.KingMalhae34 && global.KingMalhae34.stats) {
        var st = global.KingMalhae34.stats();
        out.level = st.level; out.cefr = st.cefr; out.weekXp = st.weekXp; out.tier = st.tier; out.tierEmoji = st.tierEmoji;
        out.charName = st.charName; out.charEmoji = st.charEmoji; out.vocabDone = st.vocabDone; out.wordAsked = st.wordAsked;
      }
    } catch (e) { /* noop */ }
    return out;
  }

  function malhae34Sub() {
    var st = malhae34Stats();
    return "Lv." + st.level + " " + st.cefr + " · 이번 주 " + st.weekXp + " XP · " + st.tierEmoji + " " + st.tier + " · " + st.charEmoji + " " + st.charName;
  }

  function openMalhae34() {
    Speech.stop();
    VoiceRec.stop();
    v20StopRecog();
    if (global.KingMalhae34) global.KingMalhae34.openHub();
    UI.view = "malhae34";
    render();
  }

  function malhaeDeps() {
    return {
      speak: function (text, loc, rate) { return Speech.speak(text, loc || "en-US", rate); },
      stopSpeak: function () { Speech.stop(); },
      toast: toast,
      beep: beep,
      confetti: confetti,
      addXp: function (n) { S.addXp(n); },
      openGrammar: function () { openGrammar(); },
      goHome: function () { UI.view = "today"; render(); },
      renderApp: render
    };
  }

  function viewMalhae34() {
    var wrap = el("div", { class: "view view-malhae34" });
    var M = global.KingMalhae34;
    if (M && M.mount) M.mount(wrap, malhaeDeps());
    return wrap;
  }

  /* ---------- v35: 2문항 2027 영어교육 계획서 ---------- */
  function nexple35Stats() {
    var out = { hasPlan: false, stage: null, goal: null, stageKo: "", goalKo: "", title: "", daily: "" };
    try {
      if (global.KingNexple35 && global.KingNexple35.stats) {
        var st = global.KingNexple35.stats();
        out.hasPlan = !!st.hasPlan; out.stage = st.stage; out.goal = st.goal;
        out.stageKo = st.stageKo || ""; out.goalKo = st.goalKo || ""; out.title = st.title || ""; out.daily = st.daily || "";
      }
    } catch (e) { /* noop */ }
    return out;
  }

  function nexple35Sub() {
    var st = nexple35Stats();
    if (st.hasPlan) return st.stageKo + " · " + st.goalKo + " · 3·6·12개월 계획서 저장됨";
    return "연락처 없이 2문항 → 3·6·12개월 맞춤 계획서";
  }

  function openNexple35() {
    Speech.stop();
    VoiceRec.stop();
    v20StopRecog();
    if (UI.speak26) { UI.speak26.rec = null; UI.speak26.running = false; }
    if (global.KingNexple35) global.KingNexple35.openHub();
    UI.view = "nexple35";
    render();
  }

  function nexple35Banner() {
    var st = nexple35Stats();
    return el("button", {
      class: "sk-banner nx-banner" + (st.hasPlan ? " is-done" : ""), type: "button", id: "nx35TodayBanner",
      on: { click: openNexple35 }
    }, [
      el("span", { class: "sk-banner-emoji", text: "🗒️" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "2문항 2027 영어교육 계획서" }),
        el("span", { class: "sk-banner-sub", text: st.hasPlan ? (st.stageKo + " · " + st.goalKo + " · 3·6·12개월 계획서 저장됨") : "2문항만 고르면 3·6·12개월 맞춤 계획서가 바로 나와요" })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  function openNexple35Corner(cid) {
    Speech.stop();
    VoiceRec.stop();
    v20StopRecog();
    if (cid === "schedule") { ssGoView("schedule33", "KingSchedule33", "openOverview"); return; }
    if (cid === "malhae") { ssGoView("malhae34", "KingMalhae34", "openHub"); return; }
    if (cid === "grammar") { openGrammar(); return; }
    if (cid === "mri") { openGrammarMri(); return; }
    if (cid === "habit") { openGrammarHabit(); return; }
    if (cid === "realdeal") { ssGoView("realdeal33", "KingRealDeal33", "openHub"); return; }
    if (cid === "ewa") { ssGoView("ewa32", "KingEwa32", "openReader"); return; }
    if (cid === "phonics") { ssGoView("april32", "KingApril32", "openPhonics"); return; }
    if (cid === "steady") { ssGoView("steady31", "KingSteady31", "openHub"); return; }
    if (cid === "speak26") { openSpeak26(); return; }
    if (cid === "crew") { ssGoView("crew29", "KingCrew29", "openHub"); return; }
    if (cid === "podo") { ssGoView("podo27", "KingPodo27", "openHub"); return; }
    if (cid === "elea") { ssGoView("elea28", "KingElea28", "openHub"); return; }
    if (cid === "kessam") { openKessam(); return; }
    if (cid === "ringle") { openRingle(); return; }
    if (cid === "chosen") { openChosen(); return; }
    if (cid === "egg") { openEgg("story"); return; }
    if (cid === "output") { openOutputHome(); return; }
    UI.view = "today";
    render();
  }

  function nexple35Deps() {
    return {
      toast: toast,
      beep: beep,
      openCorner: openNexple35Corner,
      openPrint: function () { UI.view = "nexple35Print"; render(); },
      backFromPrint: function () { UI.view = "nexple35"; render(); },
      goHome: function () { UI.view = "today"; render(); },
      renderApp: render
    };
  }

  function viewNexple35() {
    var wrap = el("div", { class: "view view-nexple35" });
    var M = global.KingNexple35;
    if (M && M.mount) M.mount(wrap, nexple35Deps());
    return wrap;
  }

  function viewNexple35Print() {
    var wrap = el("div", { class: "view view-nexple35-print" });
    var M = global.KingNexple35;
    if (M && M.mountPrint) M.mountPrint(wrap, nexple35Deps());
    return wrap;
  }

  /* ---------- 🏫 클래스데이 전과목 팩 진입 (킹아카데미 /academy/#classday) ---------- */
  function classdayPackStats() {
    try {
      var raw = global.localStorage ? global.localStorage.getItem("kingacademy.state.v1") : null;
      if (!raw) return { todayMin: 0, twin: 0, acc: 0, blanks: 0 };
      var st = JSON.parse(raw);
      var cd = (st && st.classday) || {};
      var d = new Date();
      var key = d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate();
      var todayMin = 0;
      (cd.study || []).forEach(function (x) { if (x && x.date === key) todayMin += Number(x.minutes) || 0; });
      var log = cd.twinLog || [];
      var right = log.filter(function (t) { return t && t.ok; }).length;
      return { todayMin: todayMin, twin: log.length, acc: log.length ? Math.round((right / log.length) * 100) : 0, blanks: Object.keys(cd.blanks || {}).length };
    } catch (e) { return { todayMin: 0, twin: 0, acc: 0, blanks: 0 }; }
  }

  function classdaySub() {
    var s = classdayPackStats();
    return "쌍둥이·백지·독서실 → 아카데미 · 오늘 " + s.todayMin + "분 · 백지 " + s.blanks + " · 쌍둥이 " + s.twin + "문항";
  }

  function openClassdayPack() {
    Speech.stop();
    VoiceRec.stop();
    if (global.location) global.location.href = "./academy/#classday";
  }

  function classdayBanner() {
    var s = classdayPackStats();
    return el("button", {
      class: "sk-banner cd-banner", type: "button", id: "cdTodayBanner",
      on: { click: openClassdayPack }
    }, [
      el("span", { class: "sk-banner-emoji", text: "🏫" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "클래스데이 전과목 팩" }),
        el("span", { class: "sk-banner-sub", text: "쌍둥이 문항 · 백지테스트 · 독서실 → 킹아카데미 · 오늘 " + s.todayMin + "분 · 백지 " + s.blanks + " · 쌍둥이 " + s.twin + "문항" })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  /* ---------- v27: 포도스피킹 더블팩 ---------- */
  function openPodo27() {
    Speech.stop();
    VoiceRec.stop();
    if (global.KingPodo27) global.KingPodo27.openHub();
    UI.view = "podo27";
    render();
  }

  function podo27Banner() {
    var P = global.KING_PODO27;
    var S27 = S.podo27;
    var pack = P && P.PACKS ? P.PACKS[S27.lang()] : { flag: "🇯🇵", name: "일본어 집중" };
    var course = P ? P.courseById(S27.courseId(S27.lang())) : null;
    var stt = S27.stats();
    return el("button", {
      class: "sk-banner po-banner" + (stt.sessions > 0 ? " is-done" : ""), type: "button", id: "poTodayBanner",
      on: { click: openPodo27 }
    }, [
      el("span", { class: "sk-banner-emoji", text: "🍇" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "포도스피킹 더블팩" }),
        el("span", { class: "sk-banner-sub", text: pack.name + (course ? " · " + course.title : "") + " · 완료 " + stt.sessions + "회" })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  function podoDeps() {
    return {
      speak: function (text, loc, rate) { return Speech.speak(text, loc, rate); },
      stopSpeak: function () { Speech.stop(); },
      toast: toast,
      beep: beep,
      confetti: confetti,
      addXp: function (n) { S.addXp(n); },
      print: printSheet,
      openPrint: function () { UI.view = "podo27Print"; render(); },
      goHub: function () { UI.view = "podo27"; render(); },
      renderApp: render
    };
  }

  function viewPodo27() {
    var wrap = el("div", { class: "view view-podo27" });
    var P = global.KingPodo27;
    if (P && P.mount) P.mount(wrap, podoDeps());
    return wrap;
  }

  function viewPodo27Print() {
    var wrap = el("div", { class: "view view-podo27-print" });
    var P = global.KingPodo27;
    if (P && P.mountPrint) P.mountPrint(wrap, podoDeps());
    return wrap;
  }

  function openSpeak26() {
    Speech.stop();
    VoiceRec.stop();
    skUI();
    skStopQuestTimer();
    if (UI.speak26) { UI.speak26.rec = null; UI.speak26.running = false; }
    UI.view = "speak26";
    render();
  }

  function skToggleSilent() {
    var on = !S.speak26.silent();
    S.speak26.setSilent(on);
    beep("tap");
    toast(on ? "🚇 지하철(무음) 모드 켜짐 — 마이크 없이 TTS·속말 체크" : "🎤 일반 모드 — 마이크로 소리 내어 말해요");
    render();
  }

  function speak26Banner() {
    var ctr = S.speak26.counter();
    var lv = S.speak26.level();
    return el("button", {
      class: "sk-banner" + (ctr.done ? " is-done" : ""), type: "button", id: "skTodayBanner",
      on: { click: openSpeak26 }
    }, [
      el("span", { class: "sk-banner-emoji", text: "⚡" }),
      el("span", { class: "sk-banner-copy" }, [
        el("b", { class: "sk-banner-title", text: "스픽 집중 말하기" }),
        el("span", { class: "sk-banner-sub", text: "오늘 " + ctr.today + " / " + ctr.goal + "문장 · Lv." + lv.level + " " + lv.name })
      ]),
      icon("chevron", "sk-banner-chev")
    ]);
  }

  /* ---------- 스픽 허브 ---------- */
  function viewSpeak26() {
    var M = SK26();
    var ctr = S.speak26.counter();
    var lv = S.speak26.level();
    var silent = S.speak26.silent();
    var st = skUI();
    var wrap = el("div", { class: "view view-speak26" });
    wrap.appendChild(backLink());

    wrap.appendChild(el("section", { class: "sk-hero" + (ctr.done ? " is-done" : ""), id: "skCounterCard" }, [
      el("div", { class: "sk-hero-top" }, [
        el("span", { class: "sk-hero-emoji", text: "⚡" }),
        el("div", { class: "sk-hero-copy" }, [
          el("p", { class: "sk-hero-label", text: "SPEAK · 100문장 발화" }),
          el("h1", { class: "sk-hero-title", text: "스픽 집중 말하기" }),
          el("p", { class: "sk-hero-sub", text: "듣고 → 바꿔 끼우며 말하고 → 즉석 응용까지, 오늘 100문장을 입으로 말해요." })
        ])
      ]),
      el("div", { class: "sk-count-row" }, [
        el("div", { class: "sk-count-main" }, [
          el("b", { class: "sk-count-num", id: "skTodayCount", text: String(ctr.today) }),
          el("span", { class: "sk-count-goal", text: "/ " + ctr.goal + " 문장" })
        ]),
        el("div", { class: "sk-count-side" }, [
          el("b", { id: "skTotalCount", text: String(ctr.total) }),
          el("span", { text: "총 누적 문장" })
        ])
      ]),
      bar(ctr.pct, "on-hero"),
      el("p", { class: "sk-count-remain", id: "skRemainText", text: ctr.done ? "오늘 100문장 목표 달성! 🎉" : "오늘 " + ctr.remaining + "문장 남았어요 (" + ctr.pct + "%)" })
    ]));

    wrap.appendChild(el("button", {
      class: "sk-silent" + (silent ? " is-on" : ""), type: "button", id: "skSilentToggle",
      "aria-pressed": silent ? "true" : "false",
      on: { click: skToggleSilent }
    }, [
      el("span", { class: "sk-silent-emoji", text: "🚇" }),
      el("span", { class: "sk-silent-copy" }, [
        el("b", { text: "지하철(무음) 모드" }),
        el("span", { text: silent ? "켜짐 — 마이크 없이 원어민 TTS + 리듬 카운트로 속말 체크, 발화 인정" : "공공장소에서 소리 없이도 완주 · 발화 카운트 인정" })
      ]),
      el("span", { class: "sk-switch" + (silent ? " is-on" : ""), "aria-hidden": "true" }, [el("span", { class: "sk-switch-dot" })])
    ]));

    wrap.appendChild(el("section", { class: "card sk-level", id: "skLevelCard" }, [
      el("div", { class: "sk-level-top" }, [
        el("span", { class: "sk-level-badge", id: "skLevelBadge", text: "Lv." + lv.level }),
        el("div", { class: "sk-level-copy" }, [
          el("b", { class: "sk-level-name", id: "skLevelName", text: lv.emoji + " " + lv.name }),
          el("span", { class: "sk-level-can", id: "skLevelCan", text: "할 수 있는 것: " + lv.can })
        ]),
        el("span", { class: "sk-level-pts", id: "skLevelPoints", text: lv.points + "점" })
      ]),
      bar(lv.pct, "yellow"),
      el("p", { class: "sk-level-desc", id: "skLevelDesc", text: lv.next ? (lv.desc + " 다음 단계 Lv." + lv.next.level + " " + lv.next.name + "까지 " + lv.toNext + "점") : (lv.desc + " 최고 단계를 달성했어요!") }),
      el("div", { class: "sk-ladder", id: "skLadder" }, lv.ladder.map(function (l) {
        return el("span", { class: "sk-ladder-step" + (l.reached ? " is-reached" : "") + (l.current ? " is-current" : "") }, [
          el("b", { text: l.emoji }),
          el("span", { text: l.level + " " + l.name })
        ]);
      }))
    ]));

    /* ① 폭풍 발화 드릴 8주제 */
    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "🌪 폭풍 발화 드릴" }),
      el("span", { class: "section-right", text: "완주 " + S.speak26.drillDoneCount() + " / " + M.DRILLS.length + " 주제" })
    ]));
    wrap.appendChild(el("p", { class: "sk-lead", text: "Learn(핵심 패턴 듣기) → Practice(빈칸에 바꿔 끼우며 연속으로 소리 내어 말하기) → Apply(즉석 응용 말하기) 3단계예요." }));
    var drillList = el("div", { class: "sk-drills" });
    M.DRILLS.forEach(function (d) {
      var r = S.speak26.drill(d.id);
      var pc = skPracticeCount(d, r);
      drillList.appendChild(el("button", {
        class: "sk-drill sk-tint-" + d.tint + (r.done ? " is-done" : ""), type: "button", id: "skDrill-" + d.id,
        on: { click: function () { skOpenDrill(d.id); } }
      }, [
        el("span", { class: "sk-drill-emoji", text: d.emoji }),
        el("span", { class: "sk-drill-copy" }, [
          el("b", { text: d.ko }),
          el("span", { class: "sk-drill-pattern", text: d.pattern }),
          el("span", { class: "sk-drill-sub", text: r.done ? "완주 ✓ · 응용까지 말했어요" : "연습 " + pc + " / " + d.subs.length + "문장" })
        ]),
        el("span", { class: "sk-drill-badge", text: r.done ? "✓" : (r.learn ? "1✓" : "1·2·3") })
      ]));
    });
    wrap.appendChild(drillList);

    /* ② 나만의 맞춤 레슨 */
    var saved = S.speak26.customList();
    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "✨ 나만의 맞춤 레슨" }),
      el("span", { class: "section-right", text: "저장 " + saved.length + "개" })
    ]));
    var cbox = el("section", { class: "card sk-custom", id: "skCustomBox" }, [
      el("p", { class: "sk-lead sk-lead-tight", text: "주제를 한 줄로 적으면 핵심 표현 5개 + 패턴 드릴 3문항 + 1:1 실전 대화 미션을 바로 만들어 드려요." }),
      el("input", {
        class: "sk-input", type: "text", id: "skCustomInput", placeholder: "예) 해외 바이어 단가 협상, 카페 환불 요청",
        value: st.customInput || "", maxlength: "60", autocomplete: "off",
        on: { input: function (e) { skUI().customInput = (e && e.target && e.target.value) || ""; } }
      }),
      el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skCustomGo", on: { click: function () { skCustomCreate(); } } }, ["✨ 맞춤 레슨 만들기"]),
      el("div", { class: "sk-chips", id: "skChips" }, M.CUSTOM_CHIPS.map(function (c, i) {
        return el("button", { class: "sk-chip", type: "button", id: "skChip-" + i, on: { click: function () { skCustomCreate(c); } } }, [c]);
      }))
    ]);
    if (saved.length) {
      var savedBox = el("div", { class: "sk-custom-list", id: "skCustomList" });
      saved.forEach(function (c) {
        savedBox.appendChild(el("div", { class: "sk-custom-item" + (c.done ? " is-done" : "") }, [
          el("button", { class: "sk-custom-open", type: "button", id: "skCustom-" + c.id, on: { click: function () { skOpenCustom(c.id); } } }, [
            el("span", { class: "sk-custom-emoji", text: c.emoji }),
            el("span", { class: "sk-custom-copy" }, [
              el("b", { text: c.title }),
              el("span", { text: c.catName + " · 표현 " + c.expressions.length + " · 드릴 " + c.drills.length + (c.done ? " · 완료 ✓" : "") })
            ])
          ]),
          el("button", { class: "sk-custom-del", type: "button", id: "skCustomDel-" + c.id, "aria-label": c.title + " 삭제", on: { click: function () { skCustomDelete(c.id); } } }, ["🗑"])
        ]));
      });
      cbox.appendChild(savedBox);
    }
    wrap.appendChild(cbox);

    /* ③ 1분 사이드 퀘스트 · 유닛 리프레셔 */
    var packs = M.refresherPacks(D);
    wrap.appendChild(el("div", { class: "section-head" }, [
      el("h2", { text: "⏱ 1분 사이드 퀘스트 · 유닛 리프레셔" }),
      el("span", { class: "section-right", text: "바쁜 날 가볍게" })
    ]));
    wrap.appendChild(el("div", { class: "sk-mini-grid" }, [
      el("button", { class: "sk-mini sk-mini-quest", type: "button", id: "skQuestOpen", on: { click: openSpeak26Quest } }, [
        el("span", { class: "sk-mini-emoji", text: "⚡" }),
        el("b", { text: "1분 사이드 퀘스트" }),
        el("span", { text: "숙어·빈칸 4문항 · 완료 " + S.speak26.questDoneCount() + " / " + M.QUEST_SETS.length + " 세트" }),
        icon("chevron", "sk-mini-chev")
      ]),
      el("button", { class: "sk-mini sk-mini-ref", type: "button", id: "skRefreshOpen", on: { click: openSpeak26Refresh } }, [
        el("span", { class: "sk-mini-emoji", text: "⏱" }),
        el("b", { text: "유닛 리프레셔" }),
        el("span", { text: "1~2분 압축 복습 · 완료 " + S.speak26.refDoneCount() + " / " + packs.length + " 팩" }),
        icon("chevron", "sk-mini-chev")
      ])
    ]));

    wrap.appendChild(el("p", { class: "speech-note", text: "발화 카운트는 입으로 말했을 때(녹음 완료 또는 '말했어요 ✓', 무음 모드의 속말 체크)마다 1문장씩 늘고 날짜가 바뀌면 오늘 수만 0으로 돌아가요. 총 누적은 계속 쌓여요." }));
    return wrap;
  }

  /* ---------- 폭풍 발화 드릴 (Learn → Practice → Apply) ---------- */
  function skPracticeCount(d, rec) {
    var n = 0;
    for (var i = 0; i < d.subs.length; i++) if (rec && rec.practice && rec.practice[String(i)]) n += 1;
    return n;
  }
  function skAllPractice(d, rec) {
    return skPracticeCount(d, rec) >= d.subs.length;
  }
  function skRecLabel(st) {
    if (!st || !st.rec) return "🎤 녹음하며 말하기";
    if (st.rec.status === "recording") return "■ 녹음 중… (최대 5초) 그만 녹음";
    if (st.rec.status === "starting") return "🎤 마이크 여는 중…";
    return "🎤 다시 녹음하며 말하기";
  }

  function skOpenDrill(id) {
    Speech.stop();
    VoiceRec.stop();
    var st = skUI();
    var d = SK26().drillById(id);
    st.drillId = d.id;
    st.stage = 1;
    st.subIdx = 0;
    st.applied = false;
    st.rec = null;
    UI.view = "speak26Drill";
    render();
  }

  function skSetStage(n) {
    var st = skUI();
    st.stage = C.clamp(Number(n) || 1, 1, 3);
    st.rec = null;
    Speech.stop();
    VoiceRec.stop();
    render();
  }

  function skDrillNext() {
    var st = skUI();
    var list = SK26().DRILLS;
    var idx = 0;
    for (var i = 0; i < list.length; i++) if (list[i].id === st.drillId) idx = i;
    skOpenDrill(list[(idx + 1) % list.length].id);
  }

  function skSpeakPattern(d) {
    Speech.speak(d.learn.model, "en-US", 0.95);
    toast("패턴: " + d.pattern + " — 원어민 소리를 따라 말해 봐요");
  }

  function skPlayRhythm(model) {
    Speech.speak("Ready. " + model, "en-US", 0.8);
    toast("리듬에 맞춰 속으로 따라 말해요 — 3 · 2 · 1");
    var box = document.getElementById ? document.getElementById("skSilentBeat") : null;
    if (box && typeof box.querySelector === "function") {
      var beats = box.querySelector(".sk-beats");
      if (beats && beats.classList) {
        beats.classList.add("is-on");
        if (typeof setTimeout === "function") {
          setTimeout(function () { try { beats.classList.remove("is-on"); } catch (e) { /* noop */ } }, 2200);
        }
      }
    }
  }

  function skLearnDone() {
    var st = skUI();
    var d = SK26().drillById(st.drillId);
    S.speak26.markLearn(d.id);
    beep("correct");
    skSetStage(2);
  }

  function skSpeakSub() {
    var st = skUI();
    var d = SK26().drillById(st.drillId);
    var rec = S.speak26.drill(d.id);
    if (rec.practice[String(st.subIdx)]) {
      if (st.subIdx < d.subs.length - 1) { st.subIdx += 1; render(); }
      return;
    }
    S.speak26.markPractice(d.id, st.subIdx);
    if (!rec.learn) S.speak26.markLearn(d.id);
    var n = S.speak26.addSpoken(1);
    beep("correct");
    if (st.subIdx < d.subs.length - 1) {
      st.subIdx += 1;
      toast("✓ 말했어요 · 오늘 " + n + " / " + S.speak26.counter().goal + "문장");
      render();
    } else {
      st.rec = null;
      toast("연습 " + d.subs.length + "문장 완료! 오늘 " + n + " / " + S.speak26.counter().goal + "문장");
      render();
    }
  }

  function skPracticeNext() { skSetStage(3); }

  function skApplySpeak() {
    var st = skUI();
    var d = SK26().drillById(st.drillId);
    if (st.applied) return;
    var wasDone = !!S.speak26.drill(d.id).done;
    var n = S.speak26.addSpoken(1);
    S.speak26.finishDrill(d.id);
    st.applied = true;
    st.rec = null;
    VoiceRec.stop();
    if (!wasDone) { S.addXp(10); confetti(); }
    beep("win");
    toast(wasDone ? "✓ 다시 말했어요 · 오늘 " + n + " / " + S.speak26.counter().goal + "문장" : "드릴 완주! +10 XP · 오늘 " + n + " / " + S.speak26.counter().goal + "문장");
    render();
  }

  function skRecToggle() {
    var st = skUI();
    if (st.rec && st.rec.status === "recording") { VoiceRec.stop(); return; }
    st.rec = { status: "starting" };
    render();
    VoiceRec.start(function (res) {
      var s2 = skUI();
      if (res.status === "ready") {
        s2.rec = { status: "ready", url: res.url };
        var counted = false;
        if (UI.view === "speak26Drill") {
          var d = SK26().drillById(s2.drillId);
          if (s2.stage === 2) {
            if (!S.speak26.drill(d.id).practice[String(s2.subIdx)]) {
              S.speak26.markPractice(d.id, s2.subIdx);
              if (!S.speak26.drill(d.id).learn) S.speak26.markLearn(d.id);
              S.speak26.addSpoken(1);
              counted = true;
              if (s2.subIdx < d.subs.length - 1) s2.subIdx += 1;
            }
          } else if (s2.stage === 3 && !s2.applied) {
            var wasDone = !!S.speak26.drill(d.id).done;
            S.speak26.addSpoken(1);
            S.speak26.finishDrill(d.id);
            s2.applied = true;
            counted = true;
            if (!wasDone) S.addXp(10);
            confetti();
          }
        }
        beep(counted ? "correct" : "tap");
        toast(counted ? "🎤 녹음 완료 — 말한 문장으로 셌어요" : "🎤 녹음 완료");
        render();
      } else if (res.status === "recording") {
        s2.rec = { status: "recording" };
        render();
      } else {
        s2.rec = { status: res.status || "unsupported" };
        toast(res.status === "denied" ? "마이크가 막혀 있어요. '말했어요 ✓'로 이어 가요." : "녹음을 쓸 수 없어요. '말했어요 ✓'로 이어 가요.");
        render();
      }
    });
  }

  function viewSpeak26Drill() {
    var st = skUI();
    var M = SK26();
    var d = M.drillById(st.drillId || M.DRILLS[0].id);
    var rec = S.speak26.drill(d.id);
    var silent = S.speak26.silent();
    var ctr = S.speak26.counter();
    var stage = C.clamp(Number(st.stage) || 1, 1, 3);
    var wrap = el("div", { class: "view view-speak26-drill sk-tint-" + d.tint });

    wrap.appendChild(el("div", { class: "ch-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skDrillHome", on: { click: openSpeak26 } }, ["← 스픽 허브"]),
      el("span", { class: "sk-count-chip", id: "skDrillCounter", text: "오늘 " + ctr.today + " / " + ctr.goal + "문장" })
    ]));

    wrap.appendChild(el("section", { class: "sk-hero sk-hero-sm" }, [
      el("div", { class: "sk-hero-top" }, [
        el("span", { class: "sk-hero-emoji", text: d.emoji }),
        el("div", { class: "sk-hero-copy" }, [
          el("p", { class: "sk-hero-label", text: "SPEAK DRILL · Learn → Practice → Apply" }),
          el("h1", { class: "sk-hero-title", text: d.ko + " — " + d.en }),
          el("p", { class: "sk-hero-sub", text: d.summary })
        ])
      ])
    ]));

    var stages = [
      { n: 1, emoji: "🎧", ko: "Learn", sub: "패턴 듣기" },
      { n: 2, emoji: "🔁", ko: "Practice", sub: "바꿔 말하기" },
      { n: 3, emoji: "🔥", ko: "Apply", sub: "즉석 응용" }
    ];
    var tabs = el("div", { class: "sk-stages", role: "tablist", "aria-label": "발화 드릴 3단계" });
    stages.forEach(function (s) {
      var on = stage === s.n;
      var doneFlag = s.n === 1 ? rec.learn : (s.n === 2 ? skAllPractice(d, rec) : rec.done);
      tabs.appendChild(el("button", {
        class: "sk-stage-btn" + (on ? " is-active" : "") + (doneFlag ? " is-done" : ""),
        type: "button", role: "tab", id: "skStage-" + s.n, "aria-selected": on ? "true" : "false",
        on: { click: function () { skSetStage(s.n); } }
      }, [
        el("span", { class: "sk-stage-no", text: doneFlag ? "✓" : String(s.n) }),
        el("span", { class: "sk-stage-copy" }, [el("b", { text: s.emoji + " " + s.ko }), el("span", { text: s.sub })])
      ]));
    });
    wrap.appendChild(tabs);

    if (silent) {
      wrap.appendChild(el("div", { class: "sk-silent-note", id: "skSilentNote" }, [
        el("b", { text: "🚇 지하철(무음) 모드 켜짐" }),
        el("span", { text: "원어민 TTS를 듣고 리듬에 맞춰 속으로 말한 뒤 '속으로 말했어요 ✓'를 누르면 발화로 인정돼요." })
      ]));
    }

    var body = el("div", { class: "sk-body" });
    if (stage === 1) {
      body.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "① Learn — 핵심 패턴 듣기" }), el("span", { class: "section-right", text: "1 / 3" })]));
      body.appendChild(el("section", { class: "card sk-pattern-card" }, [
        el("p", { class: "sk-kicker", text: "오늘의 패턴" }),
        el("h2", { class: "sk-pattern", id: "skPatternText", text: d.pattern }),
        el("p", { class: "sk-pattern-ko", text: d.patternKo }),
        el("p", { class: "sk-note", text: "💡 " + d.learn.note }),
        el("div", { class: "sk-model-box" }, [
          el("p", { class: "sk-model", id: "skLearnModel", lang: "en", text: d.learn.model }),
          el("p", { class: "sk-model-ko", text: d.learn.modelKo })
        ]),
        el("div", { class: "sk-audio-row" }, [
          el("button", { class: "btn btn-blue btn-small", type: "button", id: "skPlayPattern", on: { click: function () { skSpeakPattern(d); } } }, [icon("speaker", "btn-ico"), "패턴 듣기"]),
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skPlaySlow", on: { click: function () { Speech.speak(d.learn.model, "en-US", 0.62); } } }, [icon("slow", "btn-ico"), "천천히"])
        ]),
        el("p", { class: "sk-steps-hint", text: "① 패턴을 두 번 들어요 → ② 같은 패턴에 단어만 바꿔 5문장을 연달아 말해요 → ③ 상황에 맞게 즉석에서 응용해요." })
      ]));
      body.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skLearnNext", on: { click: skLearnDone } }, ["🔁 Practice — 바꿔 말하기로 →"]));
    } else if (stage === 2) {
      var allDone = skAllPractice(d, rec);
      var idx = C.clamp(st.subIdx, 0, d.subs.length - 1);
      var sub = d.subs[idx];
      var doneThis = !!rec.practice[String(idx)];
      var model = M.drillSentence(d, sub.val);
      body.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "② Practice — 바꿔 끼우며 연속 말하기" }), el("span", { class: "section-right", text: skPracticeCount(d, rec) + " / " + d.subs.length + "문장" })]));
      body.appendChild(bar(C.percent(skPracticeCount(d, rec), d.subs.length), "orange"));
      body.appendChild(el("section", { class: "card sk-practice-card" + (doneThis ? " is-done" : "") }, [
        el("p", { class: "sk-kicker", text: "빈칸에 " + sub.emoji + " " + sub.ko + " 끼워 말하기" }),
        el("h2", { class: "sk-practice-line", id: "skPracticeLine", text: model }),
        el("p", { class: "sk-practice-ko", text: sub.ko + " — " + d.patternKo }),
        el("div", { class: "sk-audio-row" }, [
          el("button", { class: "btn btn-blue btn-small", type: "button", id: "skPlayModel", on: { click: function () { Speech.speak(model, "en-US", 0.95); } } }, [icon("speaker", "btn-ico"), "원어민 발음"]),
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skPlayModelSlow", on: { click: function () { Speech.speak(model, "en-US", 0.62); } } }, [icon("slow", "btn-ico"), "천천히"])
        ]),
        el("div", { class: "sk-sub-chips" }, d.subs.map(function (s2, i) {
          return el("button", {
            class: "sk-sub-chip" + (i === idx ? " is-active" : "") + (rec.practice[String(i)] ? " is-done" : ""),
            type: "button", id: "skSubChip-" + i,
            on: { click: function () { st.subIdx = i; Speech.stop(); render(); } }
          }, [s2.emoji + " " + s2.ko]);
        }))
      ]));

      if (silent) {
        body.appendChild(el("div", { class: "sk-silent-beat", id: "skSilentBeat" }, [
          el("div", { class: "sk-beats", "aria-hidden": "true" }, [
            el("span", { class: "sk-beat" }), el("span", { class: "sk-beat" }), el("span", { class: "sk-beat" }), el("span", { class: "sk-beat sk-beat-go" })
          ]),
          el("p", { class: "sk-beat-text", text: "3 · 2 · 1 박자에 맞춰 원어민 소리를 속으로 따라 말해요" }),
          el("button", { class: "btn btn-ghost btn-small btn-wide", type: "button", id: "skPlayRhythm", on: { click: function () { skPlayRhythm(model); } } }, ["▶ 리듬 카운트다운 들으며 속말"])
        ]));
        body.appendChild(el("div", { class: "sk-say-acts" }, [
          el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skSpeakDone", on: { click: skSpeakSub } }, [doneThis ? "✓ 말한 문장이에요 (다음으로)" : "🤫 속으로 말했어요 ✓"])
        ]));
      } else {
        body.appendChild(el("div", { class: "sk-say-acts" }, [
          el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skSpeakDone", on: { click: skSpeakSub } }, [doneThis ? "✓ 말한 문장이에요 (다음으로)" : "✓ 직접 말해봤어요"]),
          el("button", { class: "btn btn-blue btn-wide", type: "button", id: "skRecBtn", on: { click: skRecToggle } }, [skRecLabel(st)])
        ]));
        if (st.rec && st.rec.status === "ready") {
          body.appendChild(el("button", { class: "btn btn-ghost btn-small btn-wide", type: "button", id: "skRecPlay", on: { click: function () { VoiceRec.play(function () { toast("녹음을 재생하지 못했어요"); }); } } }, ["▶ 내 녹음 듣기"]));
        }
      }
      body.appendChild(el("div", { class: "sk-nav-acts" }, [
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skPracticePrev", on: { click: function () { skSetStage(1); } } }, ["← Learn"]),
        allDone
          ? el("button", { class: "btn btn-primary btn-small", type: "button", id: "skPracticeNext", on: { click: skPracticeNext } }, ["🔥 Apply — 즉석 응용으로 →"])
          : el("span", { class: "sk-nav-hint", text: d.subs.length + "문장을 모두 말하면 Apply가 열려요" })
      ]));
    } else {
      body.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "③ Apply — 즉석 응용 말하기" }), el("span", { class: "section-right", text: "3 / 3" })]));
      body.appendChild(el("section", { class: "card sk-apply-card" }, [
        el("p", { class: "sk-kicker", text: "상황" }),
        el("h2", { class: "sk-apply-situation", id: "skApplySituation", text: d.apply.situation }),
        el("div", { class: "sk-guide" }, [
          el("b", { text: "이렇게 말해 봐요" }),
          el("ul", {}, d.apply.guide.map(function (g) { return el("li", { text: g }); }))
        ]),
        el("p", { class: "sk-apply-hint", text: "힌트 패턴: " + d.apply.guide[0] })
      ]));
      if (!st.applied) {
        body.appendChild(el("div", { class: "sk-say-acts" }, [
          el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skApplyDone", on: { click: skApplySpeak } }, [silent ? "🤫 속으로 말했어요 ✓" : "✓ 말해봤어요 — 완료"]),
          silent ? null : el("button", { class: "btn btn-blue btn-wide", type: "button", id: "skApplyRec", on: { click: skRecToggle } }, [skRecLabel(st)])
        ]));
        body.appendChild(el("div", { class: "sk-nav-acts" }, [
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skApplyPrev", on: { click: function () { skSetStage(2); } } }, ["← Practice"])
        ]));
      }
      if (st.applied) {
        body.appendChild(el("section", { class: "card sk-apply-result", id: "skDrillDone" }, [
          el("b", { class: "sk-result-title", text: "✓ 응용 말하기까지 완주했어요!" }),
          el("p", { class: "sk-kicker", text: "모범 답안" }),
          el("p", { class: "sk-model", id: "skApplyModel", lang: "en", text: d.apply.model }),
          el("p", { class: "sk-model-ko", text: d.apply.modelKo }),
          el("button", { class: "btn btn-blue btn-small btn-wide", type: "button", id: "skApplyPlay", on: { click: function () { Speech.speak(d.apply.model, "en-US", 0.92); } } }, [icon("speaker", "btn-ico"), "모범 답안 듣고 따라 말하기"])
        ]));
        body.appendChild(el("div", { class: "sk-nav-acts" }, [
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skDrillHome2", on: { click: openSpeak26 } }, ["스픽 허브로"]),
          el("button", { class: "btn btn-primary btn-small", type: "button", id: "skDrillNext", on: { click: skDrillNext } }, ["다음 주제 →"])
        ]));
      }
    }
    wrap.appendChild(body);
    return wrap;
  }

  /* ---------- 나만의 맞춤 레슨 ---------- */
  function skCustomDrillStats(rec, ans) {
    var a = ans || {};
    var drills = (rec && rec.drills) || [];
    var answered = 0, right = 0;
    drills.forEach(function (q, qi) {
      if (typeof a[qi] === "number") { answered += 1; if (a[qi] === q.answer) right += 1; }
    });
    return { total: drills.length, answered: answered, right: right, all: drills.length > 0 && answered === drills.length };
  }

  function skCustomCreate(topicOverride) {
    var st = skUI();
    var raw;
    if (typeof topicOverride === "string") raw = topicOverride;
    else {
      var inp = document.getElementById ? document.getElementById("skCustomInput") : null;
      raw = (inp && typeof inp.value === "string" && inp.value.trim()) ? inp.value : st.customInput;
    }
    var topic = SK26().normTopic(raw || "");
    if (!topic) { toast("주제를 한 줄로 적어 주세요. 예) 카페 환불 요청"); return; }
    var existing = S.speak26.findCustom(topic);
    if (existing) {
      st.customInput = existing.topic;
      toast("이미 만든 레슨이에요 · 저장된 레슨을 열어요");
      skOpenCustom(existing.id);
      return;
    }
    var lesson = SK26().buildCustomLesson(topic);
    if (!lesson) { toast("주제를 조금 더 구체적으로 적어 주세요."); return; }
    var rec = S.speak26.addCustom(lesson);
    st.customInput = rec.topic;
    beep("win");
    toast("✨ 맞춤 레슨 생성 — 표현 " + rec.expressions.length + " · 드릴 " + rec.drills.length + " · 1:1 대화");
    skOpenCustom(rec.id);
  }

  function skOpenCustom(id) {
    Speech.stop();
    VoiceRec.stop();
    var st = skUI();
    var rec = S.speak26.customGet(id);
    if (!rec) { toast("맞춤 레슨을 찾지 못했어요"); openSpeak26(); return; }
    st.customId = rec.id;
    st.customInput = rec.topic;
    st.customAns = {};
    st.turn = 0;
    st.said = {};
    st.customFb = null;
    st.rec = null;
    UI.view = "speak26Custom";
    render();
  }

  function skCustomAgain() {
    var st = skUI();
    st.customAns = {};
    st.turn = 0;
    st.said = {};
    st.customFb = null;
    Speech.stop();
    render();
  }

  function skCustomDrillPick(qi, oi) {
    var st = skUI();
    if (typeof st.customAns[qi] === "number") return;
    var rec = S.speak26.customGet(st.customId);
    if (!rec || !rec.drills[qi]) return;
    st.customAns[qi] = oi;
    beep(oi === rec.drills[qi].answer ? "correct" : "wrong");
    render();
  }

  function skCustomSay() {
    var st = skUI();
    var rec = S.speak26.customGet(st.customId);
    if (!rec || st.said[st.turn]) return;
    st.said[st.turn] = true;
    var n = S.speak26.addSpoken(1);
    beep("correct");
    toast("✓ 말해봤어요 · 오늘 " + n + " / " + S.speak26.counter().goal + "문장");
    render();
  }

  function skCustomNext() {
    var st = skUI();
    var rec = S.speak26.customGet(st.customId);
    if (!rec) return;
    var turns = (rec.mission && rec.mission.turns) || [];
    if (st.turn < turns.length - 1) {
      st.turn += 1;
      Speech.stop();
      render();
      return;
    }
    if (!st.customFb) {
      var wasDone = !!rec.done;
      S.speak26.markCustomDone(rec.id);
      st.customFb = { done: true, first: !wasDone };
      if (!wasDone) { S.addXp(15); confetti(); }
      beep("win");
      toast(wasDone ? "맞춤 레슨 다시 완료!" : "맞춤 레슨 완료! +15 XP");
    }
    render();
  }

  function skCustomDelete(id) {
    var st = skUI();
    if (!S.speak26.deleteCustom(id)) return;
    if (st.customId === id) st.customId = null;
    beep("tap");
    toast("맞춤 레슨을 지웠어요");
    if (UI.view === "speak26Custom") openSpeak26();
    else render();
  }

  function viewSpeak26Custom() {
    var st = skUI();
    var rec = S.speak26.customGet(st.customId);
    var wrapper = el("div", { class: "view view-speak26-custom sk-tint-" + ((rec && rec.tint) || "yellow") });
    wrapper.appendChild(el("div", { class: "ch-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skCustomHome", on: { click: openSpeak26 } }, ["← 스픽 허브"]),
      el("span", { class: "sk-count-chip", text: "오늘 " + S.speak26.counter().today + " / " + S.speak26.counter().goal + "문장" })
    ]));
    if (!rec) {
      wrapper.appendChild(el("p", { class: "sk-lead", text: "맞춤 레슨을 찾지 못했어요." }));
      return wrapper;
    }
    wrapper.appendChild(el("section", { class: "sk-hero sk-hero-sm" }, [
      el("div", { class: "sk-hero-top" }, [
        el("span", { class: "sk-hero-emoji", text: rec.emoji }),
        el("div", { class: "sk-hero-copy" }, [
          el("p", { class: "sk-hero-label", text: "MY LESSON · " + rec.catName + (rec.done ? " · 완료 ✓" : "") }),
          el("h1", { class: "sk-hero-title", id: "skCustomTitle", text: rec.title }),
          el("p", { class: "sk-hero-sub", text: "핵심 표현 " + rec.expressions.length + " · 패턴 드릴 " + rec.drills.length + "문항 · 1:1 실전 대화 " + ((rec.mission && rec.mission.turns) || []).length + "턴" })
        ])
      ])
    ]));

    if (st.customFb) {
      var ds0 = skCustomDrillStats(rec, st.customAns);
      wrapper.appendChild(el("section", { class: "card sk-apply-result", id: "skCustomDone" }, [
        el("span", { class: "sk-result-emoji", text: "🎉" }),
        el("b", { class: "sk-result-title", text: "맞춤 레슨 완료!" }),
        el("p", { class: "sk-result-sub", text: "드릴 " + ds0.right + " / " + ds0.total + " · 실전 대화 " + ((rec.mission && rec.mission.turns) || []).length + "턴 완주" }),
        el("div", { class: "sk-nav-acts" }, [
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skCustomAgain", on: { click: skCustomAgain } }, ["한 번 더"]),
          el("button", { class: "btn btn-primary btn-small", type: "button", id: "skCustomHome2", on: { click: openSpeak26 } }, ["스픽 허브로 →"])
        ])
      ]));
    }

    wrapper.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "① 핵심 표현 " + rec.expressions.length }), el("span", { class: "section-right", text: "눌러서 듣기" })]));
    var expBox = el("div", { class: "sk-exprs", id: "skExprList" });
    rec.expressions.forEach(function (e, i) {
      expBox.appendChild(el("div", { class: "sk-expr" }, [
        el("button", { class: "sk-expr-play", type: "button", id: "skExprPlay-" + i, "aria-label": e.en + " 듣기", on: { click: function () { Speech.speak(e.en, "en-US", 0.92); } } }, [icon("speaker")]),
        el("div", { class: "sk-expr-copy" }, [
          el("b", { class: "sk-expr-en", lang: "en", text: e.en }),
          el("span", { class: "sk-expr-ko", text: e.ko }),
          e.tip ? el("span", { class: "sk-expr-tip", text: "💡 " + e.tip }) : null
        ])
      ]));
    });
    wrapper.appendChild(expBox);

    var dsNow = skCustomDrillStats(rec, st.customAns);
    wrapper.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "② 패턴 드릴 " + rec.drills.length + "문항" }), el("span", { class: "section-right", text: dsNow.answered + " / " + dsNow.total + " 답함" })]));
    var drillBox = el("div", { class: "sk-cus-drills", id: "skCusDrills" });
    rec.drills.forEach(function (q, qi) {
      var picked = st.customAns[qi];
      var answered = typeof picked === "number";
      var qbox = el("section", { class: "card sk-cus-drill" }, [
        el("p", { class: "sk-cus-q", text: (qi + 1) + ". " + q.q })
      ]);
      var opts = el("div", { class: "sk-cus-opts" });
      q.choices.forEach(function (c, oi) {
        var cls = "sk-cus-opt";
        if (answered && oi === q.answer) cls += " is-correct";
        if (answered && picked === oi && oi !== q.answer) cls += " is-wrong";
        opts.appendChild(el("button", {
          class: cls, type: "button", id: "skCusOpt-" + qi + "-" + oi, disabled: answered ? true : null,
          on: { click: function () { skCustomDrillPick(qi, oi); } }
        }, [el("span", { class: "ch-opt-mark", text: String.fromCharCode(65 + oi) }), el("span", { class: "sk-cus-opt-text", text: c })]));
      });
      qbox.appendChild(opts);
      if (answered) {
        qbox.appendChild(el("p", { class: "sk-cus-why" + (picked === q.answer ? " is-right" : " is-bad"), text: (picked === q.answer ? "✓ 맞았어요 · " : "✗ 정답은 " + q.choices[q.answer] + " · ") + q.why }));
      }
      drillBox.appendChild(qbox);
    });
    wrapper.appendChild(drillBox);
    if (dsNow.all) {
      wrapper.appendChild(el("div", { class: "sk-cus-score" + (dsNow.right >= 2 ? " is-pass" : ""), id: "skCusDrillResult" }, [
        el("b", { text: "드릴 " + dsNow.right + " / " + dsNow.total + " 정답" }),
        el("span", { text: dsNow.right === dsNow.total ? "완벽해요! 이제 1:1 실전 대화로 가요." : "해설을 읽고 표현을 한 번 더 입으로 말해 봐요. 이제 1:1 실전 대화로!" })
      ]));
    }

    var turns = (rec.mission && rec.mission.turns) || [];
    wrapper.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "③ 1:1 실전 대화 미션" }), el("span", { class: "section-right", text: turns.length ? ((st.customFb ? turns.length : st.turn + 1) + " / " + turns.length + "턴") : "0턴" })]));
    if (turns.length && !st.customFb) {
      var ti = C.clamp(st.turn, 0, turns.length - 1);
      var t = turns[ti];
      var said = !!st.said[ti];
      wrapper.appendChild(el("section", { class: "card sk-mission" }, [
        el("p", { class: "sk-kicker", text: "상황 — " + rec.mission.situation }),
        el("div", { class: "sk-chat-partner" }, [
          el("span", { class: "sk-chat-who", text: "🧑 원어민" }),
          el("p", { class: "sk-chat-line", lang: "en", text: t.partner }),
          el("p", { class: "sk-chat-ko", text: t.partnerKo }),
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skChatPlay", on: { click: function () { Speech.speak(t.partner, "en-US", 0.92); } } }, [icon("speaker", "btn-ico"), "듣기"])
        ]),
        el("div", { class: "sk-chat-me" + (said ? " is-said" : "") }, [
          el("span", { class: "sk-chat-who", text: "🙋 나" }),
          said
            ? el("div", { id: "skCusModel" }, [
                el("p", { class: "sk-chat-line", lang: "en", text: t.my }),
                el("p", { class: "sk-chat-ko", text: t.myKo }),
                el("button", { class: "btn btn-blue btn-small", type: "button", id: "skCusModelPlay", on: { click: function () { Speech.speak(t.my, "en-US", 0.92); } } }, [icon("speaker", "btn-ico"), "모범 답안 듣기"])
              ])
            : el("p", { class: "sk-chat-hint", text: "원어민 말에 내 생각을 입으로 답해 보세요. 말했으면 아래 버튼을 눌러요." })
        ])
      ]));
      wrapper.appendChild(el("div", { class: "sk-say-acts" }, [
        !said
          ? el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skCusSay", on: { click: skCustomSay } }, ["✓ 말해봤어요 — 모범 답안 보기"])
          : el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skCusNext", on: { click: skCustomNext } }, [ti + 1 >= turns.length ? "✓ 미션 완료!" : "다음 턴 →"])
      ]));
    } else if (!turns.length) {
      wrapper.appendChild(el("p", { class: "sk-lead", text: "이 레슨에는 대화 미션이 없어요." }));
    }
    return wrapper;
  }

  /* ---------- 1분 사이드 퀘스트 ---------- */
  function openSpeak26Quest() {
    Speech.stop();
    VoiceRec.stop();
    skStopQuestTimer();
    var st = skUI();
    st.questId = null;
    st.running = false;
    st.questIdx = 0;
    st.questAns = {};
    st.questPicked = null;
    st.questResult = null;
    UI.view = "speak26Quest";
    render();
  }

  function skQuestStart(setId) {
    var st = skUI();
    var set = SK26().questSetById(setId);
    skStopQuestTimer();
    st.questId = set.id;
    st.questIdx = 0;
    st.questAns = {};
    st.questPicked = null;
    st.questResult = null;
    st.running = true;
    st.questStartAt = Date.now();
    skQuestTimerStart();
    beep("tap");
    render();
  }

  function skQuestPick(oi) {
    var st = skUI();
    if (typeof st.questPicked === "number") return;
    var set = SK26().questSetById(st.questId);
    var q = set.questions[st.questIdx];
    st.questPicked = oi;
    st.questAns[st.questIdx] = oi;
    beep(oi === q.answer ? "correct" : "wrong");
    render();
  }

  function skQuestNext() {
    var st = skUI();
    var set = SK26().questSetById(st.questId);
    if (st.questIdx < set.questions.length - 1) {
      st.questIdx += 1;
      st.questPicked = null;
      render();
      return;
    }
    if (!st.questResult) {
      var answers = set.questions.map(function (_, i) { return st.questAns[i]; });
      var g = SK26().gradeQuest(answers, set.id);
      var sec = Math.max(1, Math.round((Date.now() - (st.questStartAt || Date.now())) / 1000));
      var beforeDone = S.speak26.questDoneCount();
      st.questResult = { setId: set.id, right: g.right, total: g.total, score: g.score, passed: g.passed, sec: sec };
      st.running = false;
      skStopQuestTimer();
      S.speak26.recordQuest(set.id, st.questResult);
      var newlyDone = S.speak26.questDoneCount() > beforeDone;
      if (g.passed) {
        if (newlyDone) { S.addXp(8); confetti(); toast("1분 사이드 퀘스트 통과! +8 XP"); }
        else toast("다시 통과! 오늘 기록을 또 쌓았어요");
        beep("win");
      } else {
        beep("wrong");
        toast("아쉬워요 · 4문항 중 3문항 이상 맞히면 통과예요");
      }
    }
    render();
  }

  function viewSpeak26Quest() {
    var M = SK26();
    var st = skUI();
    var wrap = el("div", { class: "view view-speak26-quest" });
    wrap.appendChild(el("div", { class: "ch-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skQuestHome", on: { click: openSpeak26 } }, ["← 스픽 허브"]),
      el("span", { class: "sk-count-chip", text: "오늘 " + S.speak26.counter().today + " / " + S.speak26.counter().goal + "문장" })
    ]));
    wrap.appendChild(viewHead("⚡ 1분 사이드 퀘스트", "바쁜 날 1분 안에 끝내는 원어민 숙어·빈칸 채우기 4문항 세트예요."));

    if (st.questResult) {
      var r = st.questResult;
      var inTime = r.sec <= M.QUEST_TIME;
      wrap.appendChild(el("section", { class: "card sk-apply-result sk-quest-result" + (r.passed ? " is-pass" : " is-fail"), id: "skQuestResult" }, [
        el("span", { class: "sk-result-emoji", text: r.passed ? "🎉" : "💪" }),
        el("b", { class: "sk-result-title", id: "skQuestScore", text: r.score + "점 · " + r.right + " / " + r.total }),
        el("p", { class: "sk-result-sub", id: "skQuestTime", text: r.sec + "초 소요 · " + (inTime ? "1분 안 완주!" : "1분 조금 넘었지만 완주!") }),
        el("p", { class: "sk-result-sub", text: r.passed ? "통과! 3문항 이상 맞혔어요." : "3문항 이상 맞히면 통과예요. 해설을 보고 다시 도전해 보세요." }),
        el("div", { class: "sk-nav-acts" }, [
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skQuestAgain", on: { click: function () { skQuestStart(r.setId); } } }, ["한 번 더"]),
          el("button", { class: "btn btn-primary btn-small", type: "button", id: "skQuestBack", on: { click: openSpeak26Quest } }, ["다른 세트 →"])
        ])
      ]));
      return wrap;
    }

    if (st.running && st.questId) {
      var set = M.questSetById(st.questId);
      var q = set.questions[st.questIdx];
      var picked = st.questPicked;
      var answered = typeof picked === "number";
      var leftMs = Math.max(0, (st.questStartAt + M.QUEST_TIME * 1000) - Date.now());
      var leftSec = Math.ceil(leftMs / 1000);
      var timerText = "⏱ " + Math.floor(leftSec / 60) + ":" + (leftSec % 60 < 10 ? "0" : "") + (leftSec % 60);
      wrap.appendChild(el("div", { class: "sk-quest-top" }, [
        el("span", { class: "sk-quest-setname", text: set.emoji + " " + set.title }),
        el("b", { class: "sk-quest-timer", id: "skQuestTimer", text: timerText })
      ]));
      wrap.appendChild(bar(C.percent(st.questIdx, set.questions.length), "yellow"));
      wrap.appendChild(el("section", { class: "card jg-qcard" }, [
        el("p", { class: "sk-kicker", text: "문항 " + (st.questIdx + 1) + " / " + set.questions.length }),
        el("h2", { class: "jg-q", id: "skQuestQ", text: q.q })
      ]));
      var opts = el("div", { class: "sk-quest-opts" });
      q.choices.forEach(function (c, oi) {
        var cls = "sk-quest-opt";
        if (answered && oi === q.answer) cls += " is-correct";
        if (answered && picked === oi && oi !== q.answer) cls += " is-wrong";
        opts.appendChild(el("button", {
          class: cls, type: "button", id: "skQuestOpt-" + oi, disabled: answered ? true : null,
          on: { click: function () { skQuestPick(oi); } }
        }, [el("span", { class: "ch-opt-mark", text: String.fromCharCode(65 + oi) }), el("span", { class: "sk-quest-opt-text", text: c })]));
      });
      wrap.appendChild(opts);
      if (answered) {
        var ok = picked === q.answer;
        wrap.appendChild(el("div", { class: "jg-verdict " + (ok ? "is-right" : "is-bad"), id: "skQuestVerdict" }, [
          el("b", { text: ok ? "✓ 정답!" : "✗ 정답은 " + q.choices[q.answer] }),
          el("p", { text: q.why })
        ]));
        wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skQuestNext", on: { click: skQuestNext } }, [st.questIdx + 1 >= set.questions.length ? "결과 보기 →" : "다음 문항 →"]));
      }
      return wrap;
    }

    wrap.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "세트 고르기" }), el("span", { class: "section-right", text: "완료 " + S.speak26.questDoneCount() + " / " + M.QUEST_SETS.length })]));
    var sets = S.get().speak26.quest.sets;
    var list = el("div", { class: "sk-quest-list" });
    M.QUEST_SETS.forEach(function (s) {
      var rec = sets[s.id];
      list.appendChild(el("button", {
        class: "sk-quest-set" + (rec && rec.done ? " is-done" : ""), type: "button", id: "skQuestStart-" + s.id,
        on: { click: function () { skQuestStart(s.id); } }
      }, [
        el("span", { class: "sk-quest-set-emoji", text: s.emoji }),
        el("span", { class: "sk-quest-set-copy" }, [
          el("b", { text: s.title }),
          el("span", { text: s.desc }),
          el("span", { class: "sk-quest-set-meta", text: rec ? ("최고 " + rec.best + "점" + (rec.done ? " · 통과 ✓" : "")) : "4문항 · 1분" })
        ]),
        el("span", { class: "sk-quest-go", text: rec && rec.done ? "다시" : "시작" })
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }

  /* ---------- 유닛 리프레셔 ---------- */
  function openSpeak26Refresh() {
    Speech.stop();
    VoiceRec.stop();
    var st = skUI();
    st.refPackId = null;
    st.refIdx = 0;
    st.refRevealed = false;
    st.refSpoken = {};
    st.refDoneFb = null;
    st.refStartAt = 0;
    UI.view = "speak26Refresh";
    render();
  }

  function skRefPack(packId) {
    var packs = SK26().refresherPacks(D);
    for (var i = 0; i < packs.length; i++) if (packs[i].id === packId) return packs[i];
    return null;
  }

  function skRefStart(packId) {
    var st = skUI();
    var pack = skRefPack(packId);
    if (!pack) { toast("리프레셔 팩을 찾지 못했어요"); return; }
    st.refPackId = pack.id;
    st.refIdx = 0;
    st.refRevealed = false;
    st.refSpoken = {};
    st.refDoneFb = null;
    st.refStartAt = Date.now();
    beep("tap");
    render();
  }

  function skRefSpeak() {
    var st = skUI();
    var pack = skRefPack(st.refPackId);
    if (!pack) return;
    var card = pack.cards[st.refIdx];
    if (!card) return;
    st.refSpoken[st.refIdx] = true;
    var n = S.speak26.addSpoken(1);
    if (st.refIdx < pack.cards.length - 1) {
      st.refIdx += 1;
      st.refRevealed = false;
      beep("correct");
      toast("✓ 말했어요 · 오늘 " + n + " / " + S.speak26.counter().goal + "문장");
      render();
    } else {
      var sec = Math.max(1, Math.round((Date.now() - (st.refStartAt || Date.now())) / 1000));
      var count = pack.cards.length;
      var wasDone = !!(S.get().speak26.refresher.packs[pack.id] && S.get().speak26.refresher.packs[pack.id].done);
      S.speak26.recordRefresher(pack.id, sec, count);
      st.refDoneFb = { packId: pack.id, sec: sec, count: count };
      if (!wasDone) { S.addXp(8); }
      confetti();
      beep("win");
      toast(wasDone ? "리프레셔 다시 완주! " + count + "문장" : "리프레셔 완주! " + count + "문장 · +8 XP");
      render();
    }
  }

  function viewSpeak26Refresh() {
    var M = SK26();
    var st = skUI();
    var packs = M.refresherPacks(D);
    var wrap = el("div", { class: "view view-speak26-refresh" });
    wrap.appendChild(el("div", { class: "ch-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skRefHome", on: { click: openSpeak26 } }, ["← 스픽 허브"]),
      el("span", { class: "sk-count-chip", text: "오늘 " + S.speak26.counter().today + " / " + S.speak26.counter().goal + "문장" })
    ]));
    wrap.appendChild(viewHead("⏱ 유닛 리프레셔", "킹링고 단원의 핵심 문장을 1~2분 안에 빠르게 훑고, 한국어만 보고 입으로 말해 점검해요."));

    if (st.refDoneFb) {
      var f = st.refDoneFb;
      wrap.appendChild(el("section", { class: "card sk-apply-result", id: "skRefDone" }, [
        el("span", { class: "sk-result-emoji", text: "🎉" }),
        el("b", { class: "sk-result-title", text: f.count + "문장 완주!" }),
        el("p", { class: "sk-result-sub", id: "skRefTime", text: f.sec + "초 걸렸어요 · " + (f.sec <= 120 ? "1~2분 압축 복습 성공!" : "천천히 복습했어요") }),
        el("p", { class: "sk-result-sub", text: "방금 말한 " + f.count + "문장이 오늘 발화 카운트에 더해졌어요." }),
        el("div", { class: "sk-nav-acts" }, [
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "skRefAgain", on: { click: function () { skRefStart(f.packId); } } }, ["한 번 더"]),
          el("button", { class: "btn btn-primary btn-small", type: "button", id: "skRefBack", on: { click: openSpeak26Refresh } }, ["다른 팩 →"])
        ])
      ]));
      return wrap;
    }

    if (st.refPackId) {
      var pack = skRefPack(st.refPackId);
      if (pack) {
        var card = pack.cards[C.clamp(st.refIdx, 0, pack.cards.length - 1)];
        wrap.appendChild(el("div", { class: "sk-quest-top" }, [
          el("span", { class: "sk-quest-setname", text: pack.emoji + " " + pack.title }),
          el("b", { class: "sk-ref-count", id: "skRefCount", text: (st.refIdx + 1) + " / " + pack.cards.length })
        ]));
        wrap.appendChild(bar(C.percent(st.refIdx, pack.cards.length), "green"));
        wrap.appendChild(el("section", { class: "card sk-ref-card" }, [
          el("p", { class: "sk-kicker", text: "Day " + card.unitNo + " · " + card.unitTitle }),
          el("h2", { class: "sk-ref-ko", id: "skRefKo", text: card.ko }),
          el("p", { class: "sk-ref-hint", text: "한국어 뜻만 보고 영어로 소리 내어 말해 보세요." }),
          st.refRevealed
            ? el("div", { class: "sk-ref-answer", id: "skRefAnswer" }, [
                el("p", { class: "sk-model", id: "skRefEn", lang: "en", text: card.text }),
                card.tip ? el("p", { class: "sk-note", text: "💡 " + card.tip }) : null,
                el("button", { class: "btn btn-blue btn-small btn-wide", type: "button", id: "skRefPlay", on: { click: function () { Speech.speak(card.text, "en-US", 0.95); } } }, [icon("speaker", "btn-ico"), "원어민 발음 듣기"])
              ])
            : null
        ]));
        if (!st.refRevealed) {
          wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skRefReveal", on: { click: function () { st.refRevealed = true; render(); } } }, ["정답 보기 →"]));
        } else {
          wrap.appendChild(el("button", { class: "btn btn-primary btn-wide", type: "button", id: "skRefSpeak", on: { click: skRefSpeak } }, [st.refIdx + 1 >= pack.cards.length ? "✓ 말했어요 — 완주!" : "✓ 말했어요 — 다음 문장 →"]));
        }
        wrap.appendChild(el("button", { class: "btn btn-ghost btn-small btn-wide", type: "button", id: "skRefQuit", on: { click: openSpeak26Refresh } }, ["← 팩 목록"]));
        return wrap;
      }
      st.refPackId = null;
    }

    wrap.appendChild(el("div", { class: "section-head" }, [el("h2", { text: "리프레셔 팩 고르기" }), el("span", { class: "section-right", text: "완료 " + S.speak26.refDoneCount() + " / " + packs.length })]));
    var donePacks = S.get().speak26.refresher.packs;
    var list = el("div", { class: "sk-ref-list" });
    packs.forEach(function (p) {
      var rec = donePacks[p.id];
      list.appendChild(el("button", {
        class: "sk-ref-pack" + (rec && rec.done ? " is-done" : ""), type: "button", id: "skRefPack-" + p.id,
        on: { click: function () { skRefStart(p.id); } }
      }, [
        el("span", { class: "sk-quest-set-emoji", text: p.emoji }),
        el("span", { class: "sk-quest-set-copy" }, [
          el("b", { text: p.title }),
          el("span", { text: p.desc }),
          el("span", { class: "sk-quest-set-meta", text: p.cards.length + "문장" + (rec ? " · " + rec.sec + "초" + (rec.done ? " · 완료 ✓" : "") : "") })
        ]),
        el("span", { class: "sk-quest-go", text: rec && rec.done ? "다시" : "시작" })
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }


  /* ---------- 탭바 ---------- */
  var TABS = [
    { id: "today", label: "오늘", icon: "home" },
    { id: "exam", label: "단원평가", icon: "exam" },
    { id: "bank", label: "문제은행", icon: "bank" },
    { id: "library", label: "도서관", icon: "book" },
    { id: "progress", label: "진도", icon: "chart" }
  ];

  /** 지금 화면이 속한 탭 (문제 풀기·결과 화면도 자기 탭을 켭니다). */
  function activeTab() {
    var v = UI.view;
    if (v === "exam") return "exam";
    if (v === "bank") return "bank";
    if (v === "library" || v === "reader" || v === "readerQuiz") return "library";
    if (v === "progress") return "progress";
    if (v === "run") return UI.run && UI.run.kind === "exam" ? "exam" : "bank";
    if (v === "report") return UI.report && UI.report.back === "exam" ? "exam" : "bank";
    if (v === "soritune" || v === "sorituneListen" || v === "sorituneBlock" || v === "sorituneEar") return "today";
    if (v === "biz" || v === "bizDrill") return "today";
    if (v === "nodetour" || v === "nodetourMap" || v === "nodetourPrint") return "library";
    if (v === "bible" || v === "bibleLearn") return "library";
    return "today";
  }

  function immersiveView() {
    return ["lesson", "run", "report", "reader", "readerQuiz", "chainDrill", "pronDrill", "dictation", "shadow",
      "sorituneListen", "sorituneBlock", "sorituneEar", "sheet", "sip", "sipResult", "roleplayTalk",
      "bizDrill", "bibleLearn", "kessamItem", "nodetourPrint", "speakupRun",
      "jeongijoReview", "jeongijoClinic", "noesegimMatch", "noesegimQuiz",
      "speak26Drill", "speak26Custom", "speak26Quest", "speak26Refresh", "podo27Print", "elea28Print", "crew29Print", "steady31Print", "april32Print",
      "realdeal33Print", "schedule33Print", "nexple35Print"].indexOf(UI.view) >= 0;
  }

  function goTab(id) {
    if (UI.view === "lesson" || UI.view === "run" || UI.view === "report" ||
      UI.view === "reader" || UI.view === "readerQuiz") return;
    UI.chainDrill = null;
    UI.pron = null;
    UI.dict = null;
    UI.shadow = null;
    UI.sori = null;
    VoiceRec.stop();
    stopReader();
    stopRecognize();
    Speech.stop();
    if (typeof skStopQuestTimer === "function") skStopQuestTimer();
    if (UI.speak26) { UI.speak26.rec = null; UI.speak26.running = false; }
    if (typeof OutRec !== "undefined") OutRec.stop();
    if (typeof eggChantStop === "function") eggChantStop(false);
    if (typeof v20StopRecog === "function") v20StopRecog();
    if (typeof suClearTimer === "function" && UI.suRun) {
      suClearTimer();
      UI.suRun = null;
    }
    UI.output.diaryNote = "";
    if (id === "exam") UI.view = "exam";
    else if (id === "bank") UI.view = "bank";
    else if (id === "library") UI.view = "library";
    else if (id === "progress") UI.view = "progress";
    else UI.view = "today";
    render();
  }

  function exitDrill() {
    Speech.stop();
    VoiceRec.stop();
    if (UI.view === "chainDrill") UI.view = "chain";
    else if (UI.view === "pronDrill" || UI.view === "dictation") UI.view = "pron";
    else if (UI.view === "sorituneListen" || UI.view === "sorituneBlock" || UI.view === "sorituneEar") UI.view = "soritune";
    else if (UI.view === "roleplayTalk") UI.view = (UI.rpRun && UI.rpRun.mate) ? "mate" : "roleplay";
    else if (UI.view === "speakupRun") { suClearTimer(); UI.suRun = null; UI.view = "speakup"; }
    else if (UI.view === "jeongijoReview") { jgClearTimer(); if (UI.jeongijo) UI.jeongijo.phase = "idle"; UI.view = "jeongijo"; }
    else if (UI.view === "jeongijoClinic") { if (UI.jeongijo) UI.jeongijo.clinic = null; UI.view = "jeongijo"; }
    else if (UI.view === "noesegimMatch" || UI.view === "noesegimQuiz") UI.view = "noesegim";
    else if (UI.view === "speak26Drill" || UI.view === "speak26Custom" || UI.view === "speak26Quest" || UI.view === "speak26Refresh") {
      VoiceRec.stop(); skStopQuestTimer();
      if (UI.speak26) { UI.speak26.rec = null; UI.speak26.running = false; }
      UI.view = "speak26";
    }
    else if (UI.view === "bizDrill") { UI.biz = null; UI.view = "biz"; }
    else if (UI.view === "bibleLearn") { UI.bibleRun = null; UI.view = "bible"; }
    else UI.view = "today";
    render();
  }

  function renderTab() {
    var tab = roots.tab;
    if (!tab) return;
    clear(tab);
    tab.className = "tabbar" + (immersiveView() ? " is-hidden" : "");
    var active = activeTab();
    TABS.forEach(function (t) {
      var on = active === t.id;
      tab.appendChild(el("button", {
        class: "tab" + (on ? " is-active" : ""),
        type: "button",
        "aria-label": t.label,
        "aria-current": on ? "page" : false,
        on: { click: function () { goTab(t.id); } }
      }, [
        el("span", { class: "tab-ico" }, [icon(t.icon)]),
        el("span", { class: "tab-label", text: t.label })
      ]));
    });
  }

  /* ---------- 언어 ---------- */
  function switchLang(code) {
    if (L() === code) return;
    S.setLang(code);
    UI.day = S.currentDayNo(code);
    UI.card = { unit: UI.day, idx: 0, flipped: false };
    UI.speak = { unit: UI.day, idx: 0, result: null };
    if (UI.view === "sheet" && UI.sheetOpt) {
      UI.sheetOpt.lang = code;
      var types = sheetModule().typesFor(code).map(function (t) { return t.id; });
      if (types.indexOf(UI.sheetOpt.type) < 0) UI.sheetOpt.type = "mixed";
      buildSheetNow();
    }
    Speech.stop();
    stopRecognize();
    render();
    toast(D.courses[code].name + "로 바뀌었어요");
  }

  /* ---------- 렌더 ---------- */
  function render() {
    if (!roots.main) return;
    if (global.KingElea28 && UI.view !== "elea28" && UI.view !== "elea28Print" && global.KingElea28.stopAudio) {
      try { global.KingElea28.stopAudio(); global.KingElea28.resetRec(); } catch (e) { /* noop */ }
    }
    if (global.KingCrew29 && UI.view !== "crew29" && UI.view !== "crew29Print" && global.KingCrew29.stopAudio) {
      try { global.KingCrew29.stopAudio(); } catch (e) { /* noop */ }
    }
    if (global.KingSteady31 && UI.view !== "steady31" && UI.view !== "steady31Print" && global.KingSteady31.stopAudio) {
      try { global.KingSteady31.stopAudio(); } catch (e) { /* noop */ }
    }
    if (global.KingEwa32 && UI.view !== "ewa32" && global.KingEwa32.stopAudio) {
      try { global.KingEwa32.stopAudio(); } catch (e) { /* noop */ }
    }
    if (global.KingApril32 && UI.view !== "april32" && UI.view !== "april32Print" && global.KingApril32.stopAudio) {
      try { global.KingApril32.stopAudio(); } catch (e) { /* noop */ }
    }
    if (global.KingRealDeal33 && UI.view !== "realdeal33" && UI.view !== "realdeal33Print" && global.KingRealDeal33.stopAudio) {
      try { global.KingRealDeal33.stopAudio(); } catch (e) { /* noop */ }
    }
    stopRecognize();
    var inLesson = UI.view === "lesson";
    if (document.body && document.body.classList) document.body.classList.toggle("in-lesson", inLesson);
    if (document.body && document.body.setAttribute) document.body.setAttribute("data-screen", UI.view);
    renderTop();
    clear(roots.main);
    var node = null;
    if (UI.view === "today") node = viewToday();
    else if (UI.view === "cards") node = viewCards();
    else if (UI.view === "speak") node = viewSpeak();
    else if (UI.view === "progress") node = viewProgress();
    else if (UI.view === "lesson") node = viewLesson();
    else if (UI.view === "exam") node = viewExam();
    else if (UI.view === "bank") node = viewBank();
    else if (UI.view === "run") node = viewRun();
    else if (UI.view === "report") node = viewReport();
    else if (UI.view === "library") node = viewLibrary();
    else if (UI.view === "reader") node = viewReader();
    else if (UI.view === "readerQuiz") node = viewReaderQuiz();
    else if (UI.view === "chain") node = viewChain();
    else if (UI.view === "chainDrill") node = viewChainDrill();
    else if (UI.view === "pron") node = viewPron();
    else if (UI.view === "pronDrill") node = viewPronDrill();
    else if (UI.view === "dictation") node = viewDictation();
    else if (UI.view === "words") node = viewWords();
    else if (UI.view === "native") node = viewNative();
    else if (UI.view === "mission") node = viewMission();
    else if (UI.view === "shadow") node = viewShadow();
    else if (UI.view === "soritune") node = viewSoritune();
    else if (UI.view === "sorituneListen") node = viewSorituneListen();
    else if (UI.view === "sorituneBlock") node = viewSorituneBlock();
    else if (UI.view === "sorituneEar") node = viewSorituneEar();
    else if (UI.view === "sheet") node = viewSheet();
    else if (UI.view === "sip") node = viewSip();
    else if (UI.view === "sipResult") node = viewSipResult();
    else if (UI.view === "roleplay") node = viewRoleplay();
    else if (UI.view === "roleplayTalk") node = viewRoleplayTalk();
    else if (UI.view === "mate") node = viewMate();
    else if (UI.view === "output") node = viewOutput();
    else if (UI.view === "outputTopic") node = viewOutputTopic();
    else if (UI.view === "outputDiary") node = viewOutputDiary();
    else if (UI.view === "outputPrint") node = viewOutputPrint();
    else if (UI.view === "biz") node = viewBiz();
    else if (UI.view === "bizDrill") node = viewBizDrill();
    else if (UI.view === "bible") node = viewBible();
    else if (UI.view === "bibleLearn") node = viewBibleLearn();
    else if (UI.view === "baegot") node = viewBaegot();
    else if (UI.view === "baegotScene") node = viewBaegotScene();
    else if (UI.view === "grammar") node = viewGrammar();
    else if (UI.view === "grammarItem") node = viewGrammarItem();
    else if (UI.view === "tutor") node = viewTutor();
    else if (UI.view === "tutorTalk") node = viewTutorTalk();
    else if (UI.view === "kessam") node = viewKessam();
    else if (UI.view === "kessamItem") node = viewKessamItem();
    else if (UI.view === "twobody") node = viewTwoBody();
    else if (UI.view === "nodetour") node = viewNodetour();
    else if (UI.view === "nodetourMap") node = viewNodetourMap();
    else if (UI.view === "nodetourPrint") node = viewNodetourPrint();
    else if (UI.view === "egg") node = viewEgg();
    else if (UI.view === "eggStory") node = viewEggStory();
    else if (UI.view === "eggPhonicsSet") node = viewEggPhonicsSet();
    else if (UI.view === "eggPicQuiz") node = viewEggPicQuiz();
    else if (UI.view === "ringle") node = viewRingle();
    else if (UI.view === "ringleReport") node = viewRingleReport();
    else if (UI.view === "ringlePara") node = viewRinglePara();
    else if (UI.view === "briefing") node = viewBriefing();
    else if (UI.view === "briefingArticle") node = viewBriefingArticle();
    else if (UI.view === "briefingTalk") node = viewBriefingTalk();
    else if (UI.view === "speakup") node = viewSpeakUp();
    else if (UI.view === "speakupRun") node = viewSpeakUpRun();
    else if (UI.view === "chosen") node = viewChosen();
    else if (UI.view === "chosenTopic") node = viewChosenTopic();
    else if (UI.view === "jeongijo") node = viewJeongijo();
    else if (UI.view === "jeongijoReview") node = viewJeongijoReview();
    else if (UI.view === "jeongijoClinic") node = viewJeongijoClinic();
    else if (UI.view === "noesegim") node = viewNoesegim();
    else if (UI.view === "noesegimMatch") node = viewNoesegimMatch();
    else if (UI.view === "noesegimQuiz") node = viewNoesegimQuiz();
    else if (UI.view === "speak26") node = viewSpeak26();
    else if (UI.view === "speak26Drill") node = viewSpeak26Drill();
    else if (UI.view === "speak26Custom") node = viewSpeak26Custom();
    else if (UI.view === "speak26Quest") node = viewSpeak26Quest();
    else if (UI.view === "speak26Refresh") node = viewSpeak26Refresh();
    else if (UI.view === "podo27") node = viewPodo27();
    else if (UI.view === "podo27Print") node = viewPodo27Print();
    else if (UI.view === "elea28") node = viewElea28();
    else if (UI.view === "elea28Print") node = viewElea28Print();
    else if (UI.view === "crew29") node = viewCrew29();
    else if (UI.view === "crew29Print") node = viewCrew29Print();
    else if (UI.view === "steady31") node = viewSteady31();
    else if (UI.view === "steady31Print") node = viewSteady31Print();
    else if (UI.view === "ewa32") node = viewEwa32();
    else if (UI.view === "april32") node = viewApril32();
    else if (UI.view === "april32Print") node = viewApril32Print();
    else if (UI.view === "realdeal33") node = viewRealDeal33();
    else if (UI.view === "realdeal33Print") node = viewRealDeal33Print();
    else if (UI.view === "schedule33") node = viewSchedule33();
    else if (UI.view === "schedule33Print") node = viewSchedule33Print();
    else if (UI.view === "malhae34") node = viewMalhae34();
    else if (UI.view === "nexple35") node = viewNexple35();
    else if (UI.view === "nexple35Print") node = viewNexple35Print();
    else if (UI.view === "grammarMri") node = viewGrammarMri();
    else if (UI.view === "grammarHabit") node = viewGrammarHabit();
    if (node) roots.main.appendChild(node);
    renderTab();
    roots.main.scrollTop = 0;
  }

  /* ---------- 시작 ---------- */
  function boot() {
    roots.top = document.getElementById("topbar");
    roots.main = document.getElementById("main");
    roots.tab = document.getElementById("tabbar");
    S.load();
    UI.day = S.currentDayNo(L());
    UI.card = { unit: UI.day, idx: 0, flipped: false };
    UI.speak = { unit: UI.day, idx: 0, result: null };

    // 매니페스트 바로가기(./#speak 등)로 들어온 경우 해당 탭을 엽니다.
    try {
      var hash = global.location && global.location.hash ? String(global.location.hash).replace("#", "") : "";
      if (hash === "today" || hash === "cards" || hash === "speak" || hash === "progress" ||
        hash === "exam" || hash === "bank" || hash === "library" ||
        hash === "chain" || hash === "pron" || hash === "words" || hash === "mission" || hash === "soritune" ||
        hash === "biz" || hash === "bible") UI.view = hash;
      if (hash === "sheet") UI.view = "sheet";
      if (hash === "roleplay") { UI.view = "roleplay"; UI.rpFilter = S.get().prefs.track; }
      if (hash === "mate") UI.view = "mate";
      if (hash === "output") UI.view = "output";
      if (hash === "outputDiary") UI.view = "outputDiary";
      if (hash === "baegot") UI.view = "baegot";
      if (hash === "grammar") UI.view = "grammar";
      if (hash === "tutor") UI.view = "tutor";
      if (hash === "kessam") UI.view = "kessam";
      if (hash === "twobody") UI.view = "twobody";
      if (hash === "nodetour") UI.view = "nodetour";
      if (hash === "ringle") UI.view = "ringle";
      if (hash === "briefing") UI.view = "briefing";
      if (hash === "speakup") UI.view = "speakup";
      if (hash === "chosen") UI.view = "chosen";
      if (hash === "jeongijo") UI.view = "jeongijo";
      if (hash === "noesegim") UI.view = "noesegim";
      if (hash === "speak26") UI.view = "speak26";
      if (hash === "podo27") UI.view = "podo27";
      if (hash === "elea28") UI.view = "elea28";
      if (hash === "crew29") UI.view = "crew29";
      if (hash === "steady31") UI.view = "steady31";
      if (hash === "ewa32") UI.view = "ewa32";
      if (hash === "april32") UI.view = "april32";
      if (hash === "realdeal33") UI.view = "realdeal33";
      if (hash === "schedule33") UI.view = "schedule33";
      if (hash === "malhae34") UI.view = "malhae34";
      if (hash === "nexple35") UI.view = "nexple35";
      if (hash === "grammarMri") UI.view = "grammarMri";
      if (hash === "grammarHabit") UI.view = "grammarHabit";
      if (UI.view === "reader" || UI.view === "run") UI.view = "today";
    } catch (e) { /* 해시가 없어도 괜찮아요 */ }
    if (global.addEventListener) {
      global.addEventListener("popstate", function () {
        if (UI.view === "lesson") {
          UI.lesson = null;
          UI.view = "today";
          render();
        } else if (UI.view === "run") {
          exitRun();
        } else if (UI.view === "report") {
          closeReport();
        } else if (UI.view === "reader" || UI.view === "readerQuiz") {
          stopReader();
          UI.readerQuiz = null;
          UI.view = "library";
          render();
        }
      });
    }
    render();
    registerServiceWorker();
  }

  function registerServiceWorker() {
    if (!global.navigator || !global.navigator.serviceWorker) return;
    try {
      var proto = global.location ? global.location.protocol : "";
      if (proto !== "https:" && proto !== "http:") return;
      global.navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(function () { /* 오프라인 캐시는 없어도 동작 */ });
    } catch (e) { /* noop */ }
  }

  global.KingApp = {
    boot: boot,
    render: render,
    startLesson: startLesson,
    openSheet: openSheetView,
    sheet: function () { return SHEET; },
    sheetOpt: function () { return UI.sheetOpt; },
    markSheet: function (i, wrong) { if (sheetMarks) { sheetMarks[i] = !!wrong; paintSheet(); } },
    saveSheetGrade: saveSheetGrade,
    printSheet: printSheet,
    startSip: startSip,
    sipRun: function () { return UI.sipRun; },
    sipPick: sipPick,
    nextSip: nextSip,
    sip: S.sip,
    openRoleplay: openRoleplay,
    startRoleplay: rpStart,
    roleplayRun: function () { return UI.rpRun; },
    roleplayPick: rpPick,
    roleplayNext: rpNext,
    roleplaySip: rpToggleSip,
    hintAnswerIndex: function (en) {
      var run = UI.rpRun;
      if (!run) return -1;
      var s = RP().byId(run.id);
      if (!s) return -1;
      return hintOptionIndex(s.turns[run.turn], en);
    },
    setRoleplayMode: rpSetMode,
    roleplayMode: rpMode,
    startMate: startMate,
    openMate: function () { Speech.stop(); UI.view = "mate"; render(); },
    mateBrief: function (mateId) { return RP().mateBrief(S.get(), trackId(), mateId); },
    buildMate: function (mateId) { return RP().buildMate(mateId, S.get(), trackId()); },
    openBiz: openBiz,
    startBiz: startBiz,
    bizRun: function () { return UI.biz; },
    openBible: openBible,
    startBible: startBible,
    bibleRun: function () { return UI.bibleRun; },
    bibleCheck: bibleCheckTest,
    bibleCertify: bibleCertify,
    openBaegot: openBaegot,
    startBaegot: startBaegot,
    baegotRun: function () { return UI.baegot; },
    baegotPickWord: baegotPickWord,
    baegotDubStart: baegotDubStart,
    baegotDubSelf: baegotDubSelf,
    baegotGradeWrite: baegotGradeWrite,
    openGrammar: openGrammar,
    startGrammarItem: startGrammarItem,
    grammarPick: grammarPick,
    grammarUnpick: grammarUnpick,
    grammarCheck: grammarCheck,
    grammarNext: grammarNext,
    grammarRun: function () { return UI.grammar; },
    openTutor: openTutor,
    startTutor: startTutor,
    tutorSend: tutorSend,
    tutorNext: tutorNext,
    tutorRun: function () { return UI.tutor; },
    tutorCfg: function () { return UI.tutorCfg; },
    tutorCustom: function () { return pkCustom(); },
    setTutorCustom: function (patch) {
      var cur = pkCustom();
      var p = patch || {};
      if (typeof p.memo === "string") cur.memo = p.memo;
      if (typeof p.sceneId === "string") cur.sceneId = p.sceneId;
      if (typeof p.photo === "string") cur.photo = p.photo;
      return cur;
    },
    startTutorCustom: pkStartCustom,
    tutorTone: function (id) { pkSetTone(id); },
    tutorKo: function (on) { pkSetKo(on); },
    tutorHint: tutorUseHint,
    tapWord: pkTapWord,
    wordCount: pkWordCount,
    openKessam: openKessam,
    openKessamItem: openKessamItem,
    kessamRun: function () { return UI.kessam; },
    kessamPlace: kessamPlace,
    kessamClearRoom: kessamClearRoom,
    kessamCheck: kessamCheck,
    kessamNext: kessamNext,
    kessamReset: kessamReset,
    openTwoBody: openTwoBody,
    twoStart: twoStart,
    twoPick: twoPick,
    twoRun: function () { return UI.two; },
    twoMentorNote: function () { return twoMentorNoteData(); },
    openNodetour: openNodetour,
    openNodetourMap: openNodetourMap,
    nodetourRun: function () { return UI.nodetour; },
    nodetourSpoke: nodetourSpoke,
    nodetourDone: nodetourDone,
    openNodetourPrint: openNodetourPrint,
    prescription: function () { return PL().prescribe(S.get(), L(), S.sip.now()); },
    runPrescription: runPrescription,
    openRingle: openRingle,
    ringleMode: rnMode,
    setRingleMode: rnSetMode,
    ringleCompare: function (text) { return RN().compare(text); },
    ringleUpgrade: function (text) { return RN().upgrade(text); },
    ringleAnalyze: function (turns) { return RN().analyze({ turns: turns }); },
    ringleReport: function () { return S.ringle.report(UI.ringleReportId) || S.ringle.last(); },
    openRingleReport: openRingleReport,
    openRinglePara: openRinglePara,
    paraCompare: rnParaCompare,
    paraState: function () { return UI.rnPara; },
    openBriefing: openBriefing,
    openBriefingArticle: openBriefingArticle,
    startBriefingTalk: startBriefingTalk,
    briefRun: function () { return UI.briefRun; },
    briefSend: briefSend,
    briefNext: briefNext,
    briefFinish: briefFinish,
    openSpeakUp: openSpeakUp,
    startSpeakUp: startSpeakUp,
    suRun: function () { return UI.suRun; },
    speakTick: suTick,
    speakReveal: suReveal,
    speakGood: suGood,
    speakAgain: suAgain,
    speakSkip: suSkip,
    speakPause: suPause,
    speakSpeed: suSpeed,
    speakFinish: suFinish,
    speakupStats: function () { return S.ringle.speakStats(); },
    openChosen: openChosen,
    openChosenTopic: openChosenTopic,
    chosenStep: chosenGoStep,
    chosenState: function () { return chosenState(); },
    chosenVocabMove: chosenVocabMove,
    chosenLearnVocab: chosenLearnVocab,
    chosenAnswer: chosenAnswer,
    chosenSpeakDone: chosenSpeakDone,
    chosenEssaySubmit: chosenSubmitEssay,
    openJeongijo: openJeongijo,
    jgStart: jgStart,
    jgPick: jgPick,
    jgNext: jgNext,
    jgSubmit: jgSubmit,
    jgTick: jgTick,
    jgOpenClinic: jgOpenClinic,
    jgClinicPick: jgClinicPick,
    jgClinicNext: jgClinicNext,
    jgClinicFinish: jgClinicFinish,
    jgClinicRetry: jgClinicRetry,
    jgState: function () { return UI.jeongijo; },
    openNoesegim: openNoesegim,
    nsCardMove: nsCardMove,
    nsStartMatch: nsStartMatch,
    nsMatchPick: nsMatchPick,
    nsMatchNext: nsMatchNext,
    nsWaveSelect: nsWaveSelect,
    nsWaveSim: nsWaveSim,
    nsWaveRec: nsWaveRec,
    nsPickCombo: nsPickCombo,
    nsLearnCombo: nsLearnCombo,
    nsQuizStart: nsQuizStart,
    nsQuizPick: nsQuizPick,
    nsQuizNext: nsQuizNext,
    nsState: function () { return nsState(); },
    openSpeak26: openSpeak26,
    openPodo27: openPodo27,
    openElea28: openElea28,
    openCrew29: openCrew29,
    openSteady31: openSteady31,
    steady31Stats: steady31Stats,
    openEwa32: openEwa32,
    ewa32Stats: ewa32Stats,
    openApril32: openApril32,
    april32Stats: april32Stats,
    openRealDeal33: openRealDeal33,
    realdeal33Stats: realdeal33Stats,
    openSchedule33: openSchedule33,
    schedule33Stats: schedule33Stats,
    openMalhae34: openMalhae34,
    malhae34Stats: malhae34Stats,
    openNexple35: openNexple35,
    nexple35Stats: nexple35Stats,
    openNexple35Corner: openNexple35Corner,
    openGrammar: openGrammar,
    openGrammarMri: openGrammarMri,
    openGrammarHabit: openGrammarHabit,
    openGrammarFocus: openGrammarFocus,
    openClassdayPack: openClassdayPack,
    classdayPackStats: classdayPackStats,
    skToggleSilent: skToggleSilent,
    skOpenDrill: skOpenDrill,
    skSetStage: skSetStage,
    skLearnDone: skLearnDone,
    skSpeakSub: skSpeakSub,
    skPracticeNext: skPracticeNext,
    skApplySpeak: skApplySpeak,
    skRecToggle: skRecToggle,
    skDrillNext: skDrillNext,
    skCreateCustom: skCustomCreate,
    skOpenCustom: skOpenCustom,
    skCustomDrillPick: skCustomDrillPick,
    skCustomSay: skCustomSay,
    skCustomNext: skCustomNext,
    skCustomAgain: skCustomAgain,
    skCustomDelete: skCustomDelete,
    openSpeak26Quest: openSpeak26Quest,
    skQuestStart: skQuestStart,
    skQuestPick: skQuestPick,
    skQuestNext: skQuestNext,
    openSpeak26Refresh: openSpeak26Refresh,
    skRefStart: skRefStart,
    skRefSpeak: skRefSpeak,
    skState: function () { return skUI(); },
    skLevel: function () { return S.speak26.level(); },
    skCounter: function () { return S.speak26.counter(); },
    __ui: UI
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }
})(typeof window !== "undefined" ? window : this);
