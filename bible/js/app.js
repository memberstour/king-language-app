/* 킹성경 — 한·영·중 3개 국어 성경 공부 PWA (프레임워크·CDN 없음, 상대 경로만)
 *   · 절별 3개 국어 병렬 읽기, 언어 ON/OFF, 글씨 크기
 *   · 단어 탭 사전(영어 원형·뜻·숙어 / 중국어 병음·뜻·숙어), 중국어 병음 표시, 내 단어장
 *   · 「음성으로 듣기」연속 재생 플레이어(언어 순서·절 반복·따라 말하기 간격·속도·수면 타이머·다음 장 이어듣기·자동 스크롤)
 *   · 오늘의 말씀, 빈칸 암송 퀴즈, 검색, 북마크·메모·출석·XP, A4 학습지·단어장 인쇄
 */
(function (global) {
  "use strict";

  var FEAT = global.KING_BIBLE_FEATURED || [];
  var LANGS = ["ko", "en", "zh"];
  var LANG_TAG = { ko: "ko-KR", en: "en-US", zh: "zh-CN" };
  var LANG_NAME = { ko: "한글", en: "English", zh: "中文" };
  var LANG_BADGE = { ko: "한", en: "EN", zh: "中" };
  var STORE_KEY = "kingbible.v1";
  var ORDERS = [
    { id: "ko-en-zh", label: "한 → 영 → 중", langs: ["ko", "en", "zh"] },
    { id: "en-zh-ko", label: "영 → 중 → 한", langs: ["en", "zh", "ko"] },
    { id: "en-ko", label: "영 → 한", langs: ["en", "ko"] },
    { id: "zh-ko", label: "중 → 한", langs: ["zh", "ko"] },
    { id: "ko", label: "한글만", langs: ["ko"] },
    { id: "en", label: "영어만", langs: ["en"] },
    { id: "zh", label: "중국어만", langs: ["zh"] }
  ];
  var RATES = [0.6, 0.75, 0.85, 1.0, 1.2];
  var REPEATS = [{ v: 1, l: "1회" }, { v: 2, l: "2회" }, { v: 3, l: "3회" }, { v: 0, l: "무한 반복" }];
  var GAPS = [{ v: 0, l: "0초" }, { v: 2, l: "2초" }, { v: 4, l: "4초" }];
  var SLEEPS = [{ v: 0, l: "끄기" }, { v: 15, l: "15분" }, { v: 30, l: "30분" }, { v: -1, l: "장 끝까지" }];
  var SRS_DAYS = [1, 3, 7, 14, 30, 60];

  /* ---------- 작은 도구 ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function dateKey(d) { var x = d || new Date(); return x.getFullYear() + "-" + pad2(x.getMonth() + 1) + "-" + pad2(x.getDate()); }
  function todayKey() { return dateKey(new Date()); }
  function parseKey(k) { var p = String(k || "").split("-"); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0, 0); }
  function addDays(k, n) { var d = parseKey(k); d.setDate(d.getDate() + n); return dateKey(d); }
  function dayOfYear(d) { var s = new Date(d.getFullYear(), 0, 1); return Math.floor((d - s) / 86400000) + 1; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  var main = null, toastTimer = null;

  function toast(msg, ms) {
    var el = $("#toast"); if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-show"); }, ms || 2200);
  }

  /* ---------- 상태 (localStorage 독립 키 kingbible.v1) ---------- */
  var state = null;

  function defaults() {
    return {
      v: 1,
      prefs: {
        langs: { ko: true, en: true, zh: true },
        font: 17, rate: 0.85, pinyin: false, cols: false,
        order: "ko-en-zh", repeat: 1, gap: 2, autoNext: true, autoScroll: true, sleep: 0
      },
      xp: 0, daily: {}, once: {},
      streak: { count: 0, best: 0, last: null, days: [] },
      read: {},
      bookmarks: [],
      memos: {},
      vocab: [],
      quiz: { solved: 0, attempts: 0, correct: 0 },
      lastRead: { b: 43, c: 1, v: 1 }
    };
  }
  function loadState() {
    var s = defaults();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && typeof d === "object") {
          Object.keys(d).forEach(function (k) { if (k !== "prefs" && k !== "streak") s[k] = d[k]; });
          if (d.prefs) Object.keys(d.prefs).forEach(function (k) {
            if (k === "langs") { Object.keys(d.prefs.langs || {}).forEach(function (l) { s.prefs.langs[l] = !!d.prefs.langs[l]; }); }
            else s.prefs[k] = d.prefs[k];
          });
          if (d.streak) Object.keys(d.streak).forEach(function (k) { s.streak[k] = d.streak[k]; });
        }
      }
    } catch (e) { /* 손상된 저장값은 기본값으로 */ }
    if (!s.bookmarks) s.bookmarks = [];
    if (!s.vocab) s.vocab = [];
    if (!s.memos) s.memos = {};
    if (!s.read) s.read = {};
    if (!s.daily) s.daily = {};
    if (!s.once) s.once = {};
    if (!s.streak) s.streak = { count: 0, best: 0, last: null, days: [] };
    if (!s.streak.days) s.streak.days = [];
    if (!s.lastRead || !s.lastRead.b) s.lastRead = { b: 43, c: 1, v: 1 };
    if (RATES.indexOf(Number(s.prefs.rate)) < 0) s.prefs.rate = 0.85;
    state = s;
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* 저장 공간 부족 등은 무시 */ } }

  function daily() {
    var k = todayKey();
    if (!state.daily[k]) state.daily[k] = { xp: 0, plays: 0, quizC: 0, readC: 0 };
    return state.daily[k];
  }
  function addXp(n) {
    if (!n) return;
    state.xp += n;
    daily().xp += n;
    save();
    renderTopbar();
  }
  function addXpOnce(n, key) {
    var t = todayKey();
    if (state.once[key] === t) return false;
    state.once[key] = t;
    addXp(n);
    save();
    return true;
  }
  function markAttendance() {
    var t = todayKey(), st = state.streak;
    if (st.last === t) return;
    st.count = (st.last && st.last === addDays(t, -1)) ? (st.count + 1) : 1;
    st.best = Math.max(st.best || 0, st.count);
    st.last = t;
    if (st.days.indexOf(t) < 0) st.days.push(t);
    if (st.days.length > 120) st.days = st.days.slice(-120);
    save();
  }
  function applyPrefs() {
    document.documentElement.style.setProperty("--fs", (state.prefs.font || 17) + "px");
    document.body.classList.toggle("pinyin-on", !!state.prefs.pinyin);
  }

  /* ---------- 데이터 ---------- */
  var INDEX = null;
  var books = { ko: {}, en: {}, zh: {} };       // 책별 캐시
  var bookPromises = {};
  var FEAT_READY = false;
  var DICT_EN = null, DICT_ZH = null, PINYIN = null;
  var ZH = { wordSet: null, maxLen: 6 };

  function loadJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status + " " + url);
      return r.json();
    });
  }
  function loadBook(lang, b) {
    if (books[lang][b]) return Promise.resolve(books[lang][b]);
    var key = lang + ":" + b;
    if (bookPromises[key]) return bookPromises[key];
    bookPromises[key] = loadJSON("data/" + lang + "/" + pad2(b) + ".json").then(function (d) {
      books[lang][b] = d; return d;
    }).catch(function (err) { delete bookPromises[key]; throw err; });
    return bookPromises[key];
  }
  function loadBookAll(b) { return Promise.all(LANGS.map(function (l) { return loadBook(l, b); })); }
  function verseText(b, c, v, lang) {
    var d = books[lang][b]; if (!d) return "";
    var ch = d.ch[c - 1]; if (!ch) return "";
    return ch[v - 1] || "";
  }
  function bk(b) { return INDEX ? INDEX.books[b - 1] : null; }
  function refKo(b, c, v) { var k = bk(b); return (k ? k.ko : "?") + " " + c + (v ? ":" + v : ""); }
  function refEn(b, c, v) { var k = bk(b); return (k ? k.en : "?") + " " + c + (v ? ":" + v : ""); }
  function refZh(b, c, v) { var k = bk(b); return (k ? k.zh : "?") + " " + c + (v ? ":" + v : ""); }
  function chapterUnionMax(b, c) {
    var k = bk(b); var mx = (k && k.vc && k.vc[c - 1]) || 1;
    LANGS.forEach(function (l) { var d = books[l][b]; if (d && d.ch[c - 1]) mx = Math.max(mx, d.ch[c - 1].length); });
    return mx;
  }
  function chapterFor(b, c) {
    var out = {};
    LANGS.forEach(function (l) { var d = books[l][b]; out[l] = (d && d.ch[c - 1]) ? d.ch[c - 1] : []; });
    return out;
  }

  /* ---------- 사전: 영어 ---------- */
  function lookupEn(raw) {
    if (!DICT_EN) return null;
    var w = String(raw || "").toLowerCase().replace(/’/g, "'").replace(/^[^a-z]+|[^a-z']+$/g, "");
    if (!w) return null;
    var words = DICT_EN.words, forms = DICT_EN.forms;
    if (words[w]) return { key: w, entry: words[w], form: w, lemma: null };
    if (forms[w] && words[forms[w]]) return { key: forms[w], entry: words[forms[w]], form: w, lemma: forms[w] };
    // 규칙 기반 어미 추정 (사전 활용형에 없는 변형까지)
    var cands = [];
    if (/['']s$/.test(w)) cands.push(w.slice(0, -2));
    if (/ies$/.test(w)) cands.push(w.slice(0, -3) + "y");
    if (/ied$/.test(w)) cands.push(w.slice(0, -3) + "y");
    if (/es$/.test(w)) cands.push(w.slice(0, -2));
    if (/s$/.test(w)) cands.push(w.slice(0, -1));
    if (/ed$/.test(w)) { cands.push(w.slice(0, -2)); cands.push(w.slice(0, -1)); }
    if (/ing$/.test(w)) { cands.push(w.slice(0, -3)); cands.push(w.slice(0, -3) + "e"); }
    if (/ly$/.test(w)) cands.push(w.slice(0, -2));
    var extra = [];
    cands.forEach(function (c) { if (c.length >= 3 && c[c.length - 1] === c[c.length - 2]) extra.push(c.slice(0, -1)); });
    cands = cands.concat(extra);
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      if (c.length >= 2 && words[c]) return { key: c, entry: words[c], form: w, lemma: c };
    }
    return null;
  }
  function phrasesForEn(lookup) {
    if (!DICT_EN || !lookup) return [];
    var out = [], seen = {};
    DICT_EN.phrases.forEach(function (ph) {
      var ws = ph.w || [];
      if (ws.indexOf(lookup.key) >= 0 || ws.indexOf(lookup.form) >= 0) {
        if (!seen[ph.p]) { seen[ph.p] = 1; out.push(ph); }
      }
    });
    return out.slice(0, 8);
  }

  /* ---------- 사전: 중국어 (최장일치 분절 + 병음) ---------- */
  function isHanzi(c) { return c >= "\u4e00" && c <= "\u9fff"; }
  function tokenizeZh(text) {
    var out = [], i = 0, n = text.length;
    var words = (DICT_ZH && DICT_ZH.words) || {};
    while (i < n) {
      var ch = text.charAt(i);
      if (!isHanzi(ch)) {
        if (out.length && out[out.length - 1].punct) out[out.length - 1].t += ch;
        else out.push({ t: ch, punct: true });
        i++; continue;
      }
      var hit = null;
      for (var L = Math.min(ZH.maxLen, n - i); L >= 1; L--) {
        var sub = text.substr(i, L);
        if (words[sub]) { hit = sub; break; }
      }
      if (hit) { out.push({ t: hit, dict: true }); i += hit.length; }
      else { out.push({ t: ch, dict: false }); i++; }
    }
    return out;
  }
  function tokenPinyin(tk) {
    if (tk.dict && DICT_ZH && DICT_ZH.words[tk.t]) return DICT_ZH.words[tk.t].p;
    if (PINYIN) {
      var s = "";
      for (var i = 0; i < tk.t.length; i++) { var p = PINYIN[tk.t.charAt(i)]; if (p) s += (s ? " " : "") + p; }
      return s;
    }
    return "";
  }
  function phrasesForZh(word) {
    if (!DICT_ZH) return [];
    var out = [], seen = {};
    DICT_ZH.phrases.forEach(function (ph) {
      var ws = ph.w || [];
      if (ws.indexOf(word) >= 0 || (word.length >= 2 && ph.p.indexOf(word) >= 0)) {
        if (!seen[ph.p]) { seen[ph.p] = 1; out.push(ph); }
      }
    });
    return out.slice(0, 8);
  }

  function enTokensHTML(text) {
    var re = /[A-Za-z]+(?:['’][A-Za-z]+)?/g, out = "", last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out += esc(text.slice(last, m.index));
      var w = m[0].replace(/’/g, "'");
      out += '<span class="w-tok" role="button" tabindex="0" data-lang="en" data-w="' + esc(w) + '">' + esc(m[0]) + "</span>";
      last = m.index + m[0].length;
    }
    out += esc(text.slice(last));
    return out;
  }
  function zhTokensHTML(text, showPinyin) {
    var toks = tokenizeZh(text), out = "";
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i];
      if (tk.punct) { out += esc(tk.t); continue; }
      var py = tokenPinyin(tk);
      var body = esc(tk.t);
      if (showPinyin && py) {
        body = '<span class="py-inner"><span class="py-top">' + esc(py) + '</span><span class="py-base">' + esc(tk.t) + "</span></span>";
      }
      out += '<span class="w-tok zh" role="button" tabindex="0" data-lang="zh" data-w="' + esc(tk.t) + '" data-dict="' + (tk.dict ? 1 : 0) + '">' + body + "</span>";
    }
    return out;
  }

  /* ---------- TTS ---------- */
  var TTS = {
    supported: false, voices: [],
    init: function () {
      TTS.supported = (typeof window !== "undefined" && "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance !== "undefined");
      if (!TTS.supported) return;
      TTS.refresh();
      try { window.speechSynthesis.addEventListener("voiceschanged", TTS.refresh); } catch (e) { /* ignore */ }
    },
    refresh: function () { try { TTS.voices = window.speechSynthesis.getVoices() || []; } catch (e) { TTS.voices = []; } },
    voiceFor: function (langKey) {
      var pref = { ko: ["ko-kr", "ko"], en: ["en-us", "en-gb", "en"], zh: ["zh-cn", "zh-tw", "zh-hk", "zh"] }[langKey] || [];
      var vs = TTS.voices || [];
      for (var i = 0; i < pref.length; i++) {
        for (var j = 0; j < vs.length; j++) {
          var vl = String(vs[j].lang || "").toLowerCase().replace("_", "-");
          if (vl === pref[i] || vl.indexOf(pref[i]) === 0) return vs[j];
        }
      }
      return null;
    },
    describe: function () {
      if (!TTS.supported) return "이 브라우저는 음성 낭독을 지원하지 않아요.";
      TTS.refresh();
      var parts = [];
      LANGS.forEach(function (l) { parts.push(LANG_NAME[l] + (TTS.voiceFor(l) ? " ✓" : " (음성 미설치)")); });
      return "인식된 음성: " + parts.join(" · ");
    }
  };

  function wakeSpeech() { if (!TTS.supported) return; try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }

  var singleToken = 0;
  function speakOnce(text, lang) {
    if (!TTS.supported) { toast("이 기기에서는 음성 낭독을 지원하지 않아요."); return; }
    if (player.active) stopPlayback();
    var token = ++singleToken;
    clearSpeaking();
    try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    try {
      var u = new SpeechSynthesisUtterance(text);
      var v = TTS.voiceFor(lang);
      u.lang = LANG_TAG[lang]; if (v) u.voice = v; u.rate = state.prefs.rate;
      u.onend = function () { if (token === singleToken) clearSpeaking(); };
      u.onerror = function () { if (token === singleToken) clearSpeaking(); };
      window.speechSynthesis.speak(u);
    } catch (e) { toast("음성을 재생하지 못했어요."); }
  }

  function speakAsync(text, lang, rate, token) {
    return new Promise(function (resolve) {
      if (!TTS.supported) { resolve("unsupported"); return; }
      if (token !== player.token) { resolve("cancelled"); return; }
      var u;
      try { u = new SpeechSynthesisUtterance(text); } catch (e) { resolve("error"); return; }
      var v = TTS.voiceFor(lang);
      u.lang = LANG_TAG[lang]; if (v) u.voice = v; u.rate = rate;
      var done = false, guard = null, watch = null;
      function fin(r) { if (done) return; done = true; clearTimeout(guard); clearInterval(watch); resolve(r); }
      u.onend = function () { fin("end"); };
      u.onerror = function () { fin("error"); };
      guard = setTimeout(function () { fin("timeout"); }, Math.max(15000, Math.round(text.length * 600 / rate) + 8000));
      watch = setInterval(function () { if (token !== player.token) { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } fin("cancelled"); } }, 250);
      try {
        window.speechSynthesis.cancel();   // iOS Safari 첫 탭 깨우기 + 겹침 방지
        window.speechSynthesis.speak(u);
      } catch (e) { fin("error"); }
    });
  }

  function sleepAbortable(ms, token) {
    return new Promise(function (res) {
      var start = Date.now();
      var iv = setInterval(function () {
        if (token !== player.token || Date.now() - start >= ms) { clearInterval(iv); res(); }
      }, 60);
    });
  }

  /* ---------- 「음성으로 듣기」 연속 재생 플레이어 ---------- */
  var player = {
    active: false, paused: false, token: 0,
    b: null, c: null, v: null, li: 0, rep: 0, speakingLang: null,
    sleepMode: 0, sleepAt: 0, sleepTimer: null, lastScrollKey: ""
  };

  function orderObj() {
    for (var i = 0; i < ORDERS.length; i++) if (ORDERS[i].id === state.prefs.order) return ORDERS[i];
    return ORDERS[0];
  }
  function orderLangs() { return orderObj().langs; }
  function setPlayerPos(b, c, v) { player.b = b; player.c = c; player.v = v; player.li = 0; player.rep = 0; player.lastScrollKey = ""; }

  function startPlayback(b, c, v) {
    if (b != null) setPlayerPos(b, c, v);
    else if (player.b == null) { var lr = state.lastRead || { b: 43, c: 1, v: 1 }; setPlayerPos(lr.b, lr.c, lr.v || 1); }
    singleToken++;
    wakeSpeech();
    return runPlayer();
  }

  function runPlayer() {
    if (player.paused) return Promise.resolve();
    if (!player.b) return Promise.resolve();
    var token = ++player.token;
    player.active = true;
    if (!player.speakingLang) player.speakingLang = orderLangs()[0] || "ko";
    syncPlayerUI();
    return playerLoop(token);
  }

  function playerLoop(token) {
    if (token !== player.token) return Promise.resolve();
    var langs = orderLangs();
    // 현재 책을 언어별로 미리 받아 둔 뒤 말하기
    return Promise.all(langs.map(function (l) { return loadBook(l, player.b).catch(function () { return null; }); })).then(function () {
      if (token !== player.token) return;
      if (player.sleepMode === 15 || player.sleepMode === 30) {
        if (Date.now() >= player.sleepAt) { stopPlayback(); toast("수면 타이머가 끝나 재생을 멈췄어요."); return; }
      }
      var maxV = chapterMaxVerse(player.b, player.c, langs);
      if (player.v < 1) player.v = 1;
      if (player.v > maxV) {
        if (!stepToNextChapter(token)) return;
        return playerLoop(token);
      }
      var lang = langs[player.li];
      var text = verseText(player.b, player.c, player.v, lang);
      if (!text) { if (stepAudio(token)) return playerLoop(token); return; }

      awardPlay(player.b, player.c, player.v);
      markSpeaking(player.b, player.c, player.v, lang);
      syncPlayerUI();
      if (state.prefs.autoScroll && currentView === "read" && route.b === player.b && route.c === player.c) {
        var el = document.getElementById("v-" + player.v);
        if (el && player.lastScrollKey !== (player.b + ":" + player.c + ":" + player.v)) {
          player.lastScrollKey = player.b + ":" + player.c + ":" + player.v;
          scrollToVerseEl(el, true);
        }
      }
      return speakAsync(text, lang, state.prefs.rate, token).then(function (res) {
        if (token !== player.token) return;
        if (res === "unsupported") { toast("이 기기에서는 음성 낭독을 지원하지 않아요."); stopPlayback(); return; }
        var gapMs = (state.prefs.gap || 0) * 1000;
        var wait = gapMs > 0 ? sleepAbortable(gapMs, token) : Promise.resolve();
        return wait.then(function () {
          if (token !== player.token) return;
          if (stepAudio(token)) return playerLoop(token);
        });
      });
    });
  }

  function chapterMaxVerse(b, c, langs) {
    var mx = 1;
    (langs || LANGS).forEach(function (l) { var d = books[l][b]; if (d && d.ch[c - 1]) mx = Math.max(mx, d.ch[c - 1].length); });
    var k = bk(b); if (k && k.vc && k.vc[c - 1]) mx = Math.max(mx, k.vc[c - 1]);
    return mx;
  }

  function stepAudio(token) {
    var langs = orderLangs();
    player.li++;
    if (player.li < langs.length) return true;
    player.li = 0;
    var limit = Number(state.prefs.repeat) || 0;
    player.rep++;
    if (limit === 0 || player.rep < limit) return true;   // 같은 절 반복
    player.rep = 0;
    var maxV = chapterMaxVerse(player.b, player.c, langs);
    if (player.v < maxV) { player.v++; return true; }
    // 장 끝
    if (player.sleepMode === -1) { stopPlayback(); toast("장 끝까지 듣기를 마쳤어요."); return false; }
    if (!state.prefs.autoNext) { stopPlayback(); toast("이 장을 다 들었어요. 다음 장 자동 이어듣기는 꺼져 있어요."); return false; }
    return stepToNextChapter(token);
  }

  function nextChapterPos() {
    var k = bk(player.b); if (!k) return null;
    if (player.c < k.ch) return { b: player.b, c: player.c + 1, v: 1 };
    if (player.b < 66) return { b: player.b + 1, c: 1, v: 1 };
    return null;
  }
  function prevChapterPos() {
    var k = bk(player.b); if (!k) return null;
    if (player.c > 1) return { b: player.b, c: player.c - 1 };
    if (player.b > 1) { var pk = bk(player.b - 1); return { b: player.b - 1, c: pk.ch }; }
    return null;
  }
  function stepToNextChapter(token) {
    var nx = nextChapterPos();
    if (!nx) { stopPlayback(); toast("성경 끝까지 다 들었어요."); return false; }
    player.b = nx.b; player.c = nx.c; player.v = nx.v; player.li = 0; player.rep = 0; player.lastScrollKey = "";
    toast("이어서 " + refKo(player.b, player.c) + "을 들려드려요");
    return true;
  }

  function pausePlayback() {
    if (!player.active || player.paused) return;
    player.paused = true;
    player.token++;
    try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    clearSpeaking();
    syncPlayerUI();
  }

  function stopPlayback() {
    player.active = false; player.paused = false; player.token++;
    singleToken++;
    try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    if (player.sleepTimer) { clearTimeout(player.sleepTimer); player.sleepTimer = null; }
    player.sleepMode = 0; player.sleepAt = 0; player.speakingLang = null; player.lastScrollKey = "";
    clearSpeaking();
    syncPlayerUI();
  }

  function togglePlay() {
    if (!player.active) { startPlayback(); return; }
    if (player.paused) { player.paused = false; wakeSpeech(); runPlayer(); return; }
    pausePlayback();
  }

  function restartIfPlaying() {
    if (player.active && !player.paused) { player.token++; return runPlayer(); }
    if (player.active && player.paused) syncPlayerUI();
    return null;
  }

  function nextVerseManual() {
    if (player.b == null) { var lr = state.lastRead || { b: 43, c: 1, v: 1 }; setPlayerPos(lr.b, lr.c, lr.v || 1); }
    var maxV = chapterMaxVerse(player.b, player.c, orderLangs());
    if (player.v < maxV) { player.v++; }
    else { var nx = nextChapterPos(); if (nx) { player.b = nx.b; player.c = nx.c; player.v = 1; } else { toast("마지막 절이에요."); } }
    player.li = 0; player.rep = 0; player.lastScrollKey = "";
    if (player.active && !player.paused) restartIfPlaying(); else syncPlayerUI();
  }
  function prevVerseManual() {
    if (player.b == null) { var lr = state.lastRead || { b: 43, c: 1, v: 1 }; setPlayerPos(lr.b, lr.c, lr.v || 1); }
    if (player.v > 1) { player.v--; }
    else { var pv = prevChapterPos(); if (pv) { player.b = pv.b; player.c = pv.c; player.v = chapterMaxVerse(pv.b, pv.c, orderLangs()); } else { toast("첫 절이에요."); } }
    player.li = 0; player.rep = 0; player.lastScrollKey = "";
    if (player.active && !player.paused) restartIfPlaying(); else syncPlayerUI();
  }

  function armSleep(mode) {
    mode = Number(mode);
    if (player.sleepTimer) { clearTimeout(player.sleepTimer); player.sleepTimer = null; }
    player.sleepMode = mode;
    if (mode === 15 || mode === 30) {
      player.sleepAt = Date.now() + mode * 60000;
      player.sleepTimer = setTimeout(function () {
        if (player.active) { stopPlayback(); toast("수면 타이머(" + mode + "분)가 끝나 재생을 멈췄어요."); }
        else { player.sleepMode = 0; player.sleepAt = 0; syncPlayerUI(); }
      }, mode * 60000);
    } else { player.sleepAt = 0; }
    syncPlayerUI();
  }

  function awardPlay(b, c, v) {
    var d = daily();
    d.plays = (d.plays || 0) + 1;
    addXpOnce(2, "play:" + b + ":" + c + ":" + v);
    save();
  }

  function syncPlayerUI() {
    var bar = $("#playerBar"); if (!bar) return;
    if (!player.active) { bar.hidden = true; }
    else {
      bar.hidden = false;
      bar.classList.toggle("is-paused", !!player.paused);
      var tgl = $("#pbToggle"); if (tgl) { tgl.textContent = player.paused ? "▶" : "⏸"; tgl.setAttribute("aria-label", player.paused ? "재생" : "일시정지"); }
      var langs = orderLangs(), lang = langs[player.li] || langs[0];
      var txt = refKo(player.b, player.c, player.v) + " · " + LANG_NAME[lang];
      if (Number(state.prefs.repeat) === 0) txt += " · 무한 반복";
      else if (Number(state.prefs.repeat) > 1) txt += " · " + (player.rep + 1) + "/" + state.prefs.repeat + "회";
      if (player.paused) txt += " · 일시정지";
      var pbt = $("#pbText"); if (pbt) pbt.textContent = txt;
    }
    if (currentView === "listen") updateListenNow();
  }

  function clearSpeaking() {
    $all(".verse.is-speaking").forEach(function (el) { el.classList.remove("is-speaking"); });
    $all(".v-row.is-speaking").forEach(function (el) { el.classList.remove("is-speaking"); });
  }
  function markSpeaking(b, c, v, lang) {
    player.speakingLang = lang;
    clearSpeaking();
    if (currentView === "read" && route.b === b && route.c === c) {
      var el = document.getElementById("v-" + v);
      if (el) {
        el.classList.add("is-speaking");
        $all(".v-row", el).forEach(function (r) { if (r.getAttribute("data-lang") === lang) r.classList.add("is-speaking"); });
      }
    }
    if (currentView === "listen") updateListenNow();
  }
  function scrollToVerseEl(el, smooth) {
    if (!el) return;
    var scroller = main;
    var r = el.getBoundingClientRect();
    var sr = scroller.getBoundingClientRect();
    if (r.top < sr.top + 160 || r.bottom > sr.bottom - 120) {
      try { el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" }); }
      catch (e) { el.scrollIntoView(); }
    }
  }

  /* ---------- 북마크·메모·단어장 ---------- */
  function bmKey(b, c, v) { return b + ":" + c + ":" + v; }
  function isBookmarked(b, c, v) { return state.bookmarks.some(function (x) { return x.b === b && x.c === c && x.v === v; }); }
  function toggleBookmark(b, c, v, texts) {
    var i = -1;
    for (var k = 0; k < state.bookmarks.length; k++) if (state.bookmarks[k].b === b && state.bookmarks[k].c === c && state.bookmarks[k].v === v) { i = k; break; }
    if (i >= 0) { state.bookmarks.splice(i, 1); save(); return false; }
    var t = texts || { ko: verseText(b, c, v, "ko"), en: verseText(b, c, v, "en"), zh: verseText(b, c, v, "zh") };
    state.bookmarks.unshift({ b: b, c: c, v: v, ko: t.ko || "", en: t.en || "", zh: t.zh || "", ts: Date.now() });
    addXpOnce(1, "bm:" + bmKey(b, c, v));
    save();
    return true;
  }
  function getMemo(b, c, v) { var m = state.memos[bmKey(b, c, v)]; return m ? m.text : ""; }
  function saveMemo(b, c, v, text) {
    var key = bmKey(b, c, v);
    if (text && text.trim()) state.memos[key] = { text: text.trim(), ts: Date.now() };
    else delete state.memos[key];
    save();
  }

  function vocabId(lang, word) { return lang + ":" + String(word).toLowerCase(); }
  function findVocab(lang, word) { var id = vocabId(lang, word); for (var i = 0; i < state.vocab.length; i++) if (state.vocab[i].id === id) return state.vocab[i]; return null; }
  function saveVocab(item) {
    var id = vocabId(item.lang, item.word);
    for (var i = 0; i < state.vocab.length; i++) if (state.vocab[i].id === id) { state.vocab[i] = Object.assign({}, state.vocab[i], item, { id: id, ts: Date.now() }); save(); return false; }
    state.vocab.unshift(Object.assign({ id: id, ts: Date.now(), box: 0, due: todayKey() }, item));
    addXpOnce(1, "voc:" + id);
    save();
    return true;
  }
  function removeVocab(id) { state.vocab = state.vocab.filter(function (v) { return v.id !== id; }); save(); }

  /* ---------- 라우팅 ---------- */
  var route = { view: "today" }, currentView = "today";
  var VIEWS = ["today", "read", "listen", "quiz", "search", "me"];

  function parseRoute() {
    var h = (location.hash || "").replace(/^#/, "");
    var p = h.split("/");
    var view = p[0] || "today";
    if (VIEWS.indexOf(view) < 0) view = "today";
    if (view === "read") {
      var b = p[1] ? parseInt(p[1], 10) : 0, c = p[2] ? parseInt(p[2], 10) : 0, v = p[3] ? parseInt(p[3], 10) : 0;
      if (!b || b < 1 || b > 66) { b = state.lastRead.b; c = state.lastRead.c; v = 0; }
      if (!c || c < 1) c = 1;
      return { view: "read", b: b, c: c, v: v || null };
    }
    return { view: view };
  }
  function go(view, b, c, v) {
    var hash = "#" + view;
    if (view === "read") hash = "#read/" + b + "/" + c + (v ? "/" + v : "");
    if (location.hash === hash) renderRoute(); else location.hash = hash;
  }
  function onHashChange() {
    renderRoute();
  }

  function updateTabbar() {
    $all("#tabbar a").forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("data-view") === currentView); });
  }
  function renderTopbar() {
    var pill = $("#tbPill"); if (!pill) return;
    var st = state.streak || { count: 0 };
    pill.textContent = "🔥 " + (st.count || 0) + "일 · ⭐ " + (state.xp || 0) + " XP";
  }

  function footerHTML() {
    return '<footer class="app-foot">' +
      "<p><b>역본 안내</b> — 한글 개역한글판(KRV·1961, 퍼블릭 도메인) · English World English Bible(WEB, 퍼블릭 도메인) · 中文 和合本(CUV·1919 간체, 퍼블릭 도메인)</p>" +
      "<p>데이터 출처: thiagobodruk/bible(ko_krv) · midvash/bible-data(en/web) · Ezra-Zhao/bible-cuv-dataset(CC BY 4.0) · 66권 1,189장 전체 수록</p>" +
      "</footer>";
  }

  function renderRoute() {
    if (!INDEX) return;
    route = parseRoute(); currentView = route.view;
    closeSheet();
    closeModal();
    updateTabbar(); renderTopbar(); applyPrefs();
    if (main) main.scrollTop = 0;
    if (currentView === "today") renderToday();
    else if (currentView === "read") renderRead(route.b, route.c, route.v);
    else if (currentView === "listen") renderListen();
    else if (currentView === "quiz") renderQuiz();
    else if (currentView === "search") renderSearch();
    else if (currentView === "me") renderMe();
  }

  /* ---------- 모달 ---------- */
  function openModal(html) {
    var root = $("#modalRoot");
    root.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true">' + html + "</div>";
    root.hidden = false;
  }
  function closeModal() { var root = $("#modalRoot"); if (root) { root.hidden = true; root.innerHTML = ""; } }
  function closeSheet() { var root = $("#sheetRoot"); if (root) { root.hidden = true; root.innerHTML = ""; } }

  /* ---------- 오늘 화면 ---------- */
  var featFilter = "전체";
  function todayFeaturedIndex() { return (dayOfYear(new Date()) - 1) % FEAT.length; }
  function todayFeatured() { return FEAT[todayFeaturedIndex()]; }
  function weekdayKo(d) { return ["일", "월", "화", "수", "목", "금", "토"][d.getDay()] + "요일"; }

  function renderToday() {
    var f = todayFeatured();
    var d = new Date();
    var t = todayKey();
    var streak = state.streak.count || 0;
    var readCount = Object.keys(state.read || {}).length;
    var lr = state.lastRead || { b: 43, c: 1, v: 1 };
    var bm = isBookmarked(f.b, f.c, f.v);
    var playDone = state.once["todayplay:" + t] === t;
    var quizDone = (daily().quizC || 0) > 0;
    var readDone = (daily().readC || 0) > 0;
    var tags = ["전체"];
    FEAT.forEach(function (x) { if (tags.indexOf(x.tag) < 0) tags.push(x.tag); });
    var chips = tags.map(function (tg) {
      return '<button type="button" class="chip chip-sm' + (tg === featFilter ? " is-on" : "") + '" data-act="featTag" data-tag="' + esc(tg) + '">' + esc(tg) + "</button>";
    }).join("");
    var list = "";
    FEAT.forEach(function (x, i) {
      if (featFilter !== "전체" && x.tag !== featFilter) return;
      list += '<div class="feat" data-fi="' + i + '">' +
        '<button type="button" class="feat-head" data-act="featToggle" data-fi="' + i + '">' +
        '<span class="f-ref">' + esc(x.ko ? (bk(x.b).ko + " " + x.c + ":" + x.v) : "") + "</span>" +
        '<span class="f-ko">' + esc(x.ko) + "</span>" +
        '<span class="tag">' + esc(x.tag) + '</span><span class="f-caret">▾</span></button>' +
        '<div class="feat-body">' +
        '<p lang="ko"><b>한</b> ' + esc(x.ko) + "</p>" +
        '<p class="f-en" lang="en">' + esc(x.en) + "</p>" +
        '<p class="f-zh" lang="zh">' + esc(x.zh) + "</p>" +
        '<div class="feat-acts">' +
        '<button type="button" class="mini" data-act="featPlay" data-fi="' + i + '">🎧 듣기</button>' +
        '<button type="button" class="mini" data-act="featBm" data-fi="' + i + '">' + (isBookmarked(x.b, x.c, x.v) ? "★ 저장됨" : "☆ 북마크") + "</button>" +
        '<button type="button" class="mini" data-act="featRead" data-fi="' + i + '">📖 읽기</button>' +
        '<button type="button" class="mini" data-act="featPrint" data-fi="' + i + '">🖨 인쇄</button>' +
        "</div></div></div>";
    });
    main.innerHTML =
      '<section class="view view-today">' +
      '<div class="hello"><p class="eyebrow">' + (d.getMonth() + 1) + "월 " + d.getDate() + "일 " + weekdayKo(d) + " · 출석 ✓</p>" +
      "<h1>오늘의 3개 국어 말씀</h1></div>" +
      '<article class="today-card" id="todayCard">' +
      '<div class="today-ref"><span>📖 ' + esc(refKo(f.b, f.c, f.v)) + " · " + esc(refEn(f.b, f.c, f.v)) + " · " + esc(refZh(f.b, f.c, f.v)) + '</span><span class="tag">' + esc(f.tag) + "</span></div>" +
      '<div class="today-text"><p class="t-ko" lang="ko">' + esc(f.ko) + '</p><p class="t-en" lang="en">' + esc(f.en) + '</p><p class="t-zh" lang="zh">' + esc(f.zh) + "</p></div>" +
      '<div class="today-acts">' +
      '<button type="button" class="btn btn-small" data-act="todayPlay">🎧 듣기</button>' +
      '<button type="button" class="btn btn-small' + (bm ? " is-on" : "") + '" data-act="todayBm">' + (bm ? "★ 암송 구절" : "☆ 암송 구절") + "</button>" +
      '<button type="button" class="btn btn-small" data-act="todayRead">📖 읽기</button>' +
      '<button type="button" class="btn btn-small" data-act="todayPrint">🖨 학습지</button>' +
      "</div></article>" +
      '<div class="stats-row">' +
      '<div class="stat-card"><b>🔥 ' + streak + "</b><span>연속 출석</span></div>" +
      '<div class="stat-card"><b>⭐ ' + (state.xp || 0) + "</b><span>내 XP</span></div>" +
      '<div class="stat-card"><b>📖 ' + readCount + "</b><span>읽은 장</span></div>" +
      "</div>" +
      '<div class="section-title"><h2>오늘의 학습</h2><small>' + t + ' 출석</small></div>' +
      '<div class="missions">' +
      '<button type="button" class="mission' + (playDone ? " is-done" : "") + '" data-act="todayPlay">🎧 오늘의 말씀 듣기 <small>' + (playDone ? "오늘 완료 ✓" : "+5 XP") + "</small></button>" +
      '<button type="button" class="mission' + (quizDone ? " is-done" : "") + '" data-act="missionQuiz">🧩 빈칸 암송 1문제 <small>' + (quizDone ? "오늘 완료 ✓" : "+10 XP") + "</small></button>" +
      '<button type="button" class="mission' + (readDone ? " is-done" : "") + '" data-act="todayRead">📖 이어 읽기 — ' + esc(refKo(lr.b, lr.c)) + " <small>" + (readDone ? "오늘 완료 ✓" : "+3 XP") + "</small></button>" +
      "</div>" +
      '<div class="section-title"><h2>추천 핵심 명구절</h2><small>' + FEAT.length + "개 · 주제별</small></div>" +
      '<div class="chip-row" id="tagChips">' + chips + "</div>" +
      '<div class="feat-list" id="featList" style="margin-top:9px">' + list + "</div>" +
      footerHTML() + "</section>";
  }

  function todayPlay(showToast) {
    var f = todayFeatured();
    var got = addXpOnce(5, "todayplay:" + todayKey());
    startPlayback(f.b, f.c, f.v);
    if (showToast) toast(got ? "오늘의 말씀을 들려드려요 (+5 XP)" : "오늘의 말씀을 들려드려요");
    if (currentView === "today") renderToday();
  }

  /* ---------- 읽기 화면 ---------- */
  var readToken = 0;

  function bookOptionsHTML(selected) {
    var out = "", group = "";
    INDEX.books.forEach(function (k) {
      if (k.t !== group) { if (group) out += "</optgroup>"; out += '<optgroup label="' + (k.t === "OT" ? "구약" : "신약") + '">'; group = k.t; }
      out += '<option value="' + k.i + '"' + (k.i === selected ? " selected" : "") + ">" + esc(k.ko) + "</option>";
    });
    return out + "</optgroup>";
  }
  function numOptions(min, max, selected) {
    var out = "";
    for (var i = min; i <= max; i++) out += '<option value="' + i + '"' + (i === selected ? " selected" : "") + ">" + i + "</option>";
    return out;
  }

  function readerHTML(b, c, targetV, chapters, maxV) {
    var k = bk(b);
    var on = state.prefs.langs;
    var visible = LANGS.filter(function (l) { return on[l]; });
    var ncol = visible.length;
    var rowsHtml = "";
    for (var v = 1; v <= maxV; v++) {
      var rows = "";
      visible.forEach(function (l) {
        var tx = chapters[l][v - 1];
        var body;
        if (tx == null || tx === "") {
          body = '<p class="v-text is-missing" lang="' + l + '">이 절은 ' + esc(l === "en" ? "WEB" : l === "zh" ? "和合本" : "개역한글") + "에 없어요.</p>";
        } else if (l === "en") body = '<p class="v-text" lang="en">' + enTokensHTML(tx) + "</p>";
        else if (l === "zh") body = '<p class="v-text" lang="zh">' + zhTokensHTML(tx, state.prefs.pinyin) + "</p>";
        else body = '<p class="v-text" lang="ko">' + esc(tx) + "</p>";
        rows += '<div class="v-row" data-lang="' + l + '">' +
          '<span class="v-badge ' + l + '">' + LANG_BADGE[l] + "</span>" + body +
          (tx ? '<button class="spk" type="button" data-act="spk" data-lang="' + l + '" data-v="' + v + '" aria-label="' + v + "절 " + LANG_NAME[l] + ' 듣기">🔊</button>' : "<span></span>") +
          "</div>";
      });
      var bm = isBookmarked(b, c, v);
      var memo = getMemo(b, c, v);
      rowsHtml += '<article class="verse" id="v-' + v + '" data-v="' + v + '">' +
        '<div class="v-num">' + v + "</div>" +
        '<div class="v-body"><div class="v-rows" style="--ncols:' + ncol + '">' + rows + "</div>" +
        '<div class="verse-acts">' +
        '<button type="button" class="mini" data-act="playFrom" data-v="' + v + '">▶ ' + v + "절부터 듣기</button>" +
        '<button type="button" class="mini bm-btn' + (bm ? " is-on" : "") + '" data-act="bm" data-v="' + v + '">' + (bm ? "★ 저장됨" : "☆ 북마크") + "</button>" +
        '<button type="button" class="mini memo-btn' + (memo ? " has-memo" : "") + '" data-act="memo" data-v="' + v + '">📝 ' + (memo ? "메모 있음" : "메모") + "</button>" +
        "</div></div></article>";
    }
    var langChips = LANGS.map(function (l) {
      return '<button type="button" class="chip chip-sm' + (on[l] ? " is-on" : "") + '" data-act="langToggle" data-lang="' + l + '">' + LANG_NAME[l] + "</button>";
    }).join("");
    var rateOpts = RATES.map(function (r) { return '<option value="' + r + '"' + (Number(state.prefs.rate) === r ? " selected" : "") + ">" + r + "x</option>"; }).join("");
    return '<section class="view view-read">' +
      '<div class="reader-controls" id="readerControls">' +
      '<div class="rc-row">' +
      '<select id="selBook" class="sel" aria-label="성경 책">' + bookOptionsHTML(b) + "</select>" +
      '<select id="selChapter" class="sel" aria-label="장">' + numOptions(1, k.ch, c) + "</select>" +
      '<select id="selVerse" class="sel" aria-label="절">' + numOptions(1, maxV, targetV || 1) + "</select>" +
      '<button type="button" class="icon-btn" data-act="readPrev" aria-label="이전 장">◀</button>' +
      '<button type="button" class="icon-btn" data-act="readNext" aria-label="다음 장">▶</button>' +
      "</div>" +
      '<div class="rc-row">' + langChips +
      '<button type="button" class="chip chip-sm' + (state.prefs.pinyin ? " is-on" : "") + '" data-act="pinyinToggle" aria-pressed="' + (state.prefs.pinyin ? "true" : "false") + '" aria-label="중국어 병음 표시">병음</button>' +
      '<button type="button" class="chip chip-sm cols-chip' + (state.prefs.cols ? " is-on" : "") + '" data-act="colsToggle">3열 병렬</button>' +
      '<span class="rc-spacer"></span>' +
      '<button type="button" class="icon-btn" data-act="fontDn" aria-label="글씨 작게">A−</button>' +
      '<span class="fs-val" id="fsVal">' + (state.prefs.font || 17) + "px</span>" +
      '<button type="button" class="icon-btn" data-act="fontUp" aria-label="글씨 크게">A+</button>' +
      "</div>" +
      '<div class="rc-row">' +
      '<button type="button" class="btn btn-sm btn-primary" data-act="playChapter">🎧 이 장 듣기</button>' +
      '<button type="button" class="btn btn-sm" data-act="openPrint">🖨 A4 학습지</button>' +
      '<span class="rc-spacer"></span>' +
      '<label class="rc-lab" for="selRate">속도</label>' +
      '<select id="selRate" class="sel" style="min-height:34px;padding:3px 6px;font-size:12.5px">' + rateOpts + "</select>" +
      "</div></div>" +
      '<div class="chap-title"><h1>' + esc(k.ko) + " " + c + "장</h1><p>" + esc(k.en) + " " + c + " · " + esc(k.zh) + " " + c + "</p></div>" +
      '<div class="verses' + (state.prefs.cols ? " layout-cols" : "") + '" id="verses">' + rowsHtml + "</div>" +
      '<div class="chap-nav">' +
      '<button type="button" class="btn" data-act="readPrev">← 이전 장</button>' +
      '<button type="button" class="btn" data-act="readNext">다음 장 →</button>' +
      "</div>" + footerHTML() + "</section>";
  }

  function renderRead(b, c, v) {
    var myToken = ++readToken;
    main.innerHTML = '<div class="loading">말씀을 불러오는 중…</div>';
    return loadBookAll(b).then(function () {
      if (myToken !== readToken || currentView !== "read" || route.b !== b || route.c !== c) return;
      var k = bk(b);
      c = clamp(c, 1, k.ch);
      var maxV = chapterUnionMax(b, c);
      var targetV = v ? clamp(v, 1, maxV) : null;
      var chapters = chapterFor(b, c);
      main.innerHTML = readerHTML(b, c, targetV, chapters, maxV);
      bindReader();
      state.lastRead = { b: b, c: c, v: targetV || 1 };
      var rk = b + ":" + c;
      if (state.read[rk] !== todayKey()) {
        state.read[rk] = todayKey();
        daily().readC = (daily().readC || 0) + 1;
        addXpOnce(3, "read:" + rk);
      }
      save();
      renderTopbar();
      if (targetV) {
        var el = document.getElementById("v-" + targetV);
        if (el) { el.classList.add("is-target"); try { el.scrollIntoView({ block: "center" }); } catch (e) { /* ignore */ } }
      }
      if (player.active && player.b === b && player.c === c) markSpeaking(player.b, player.c, player.v, player.speakingLang || "ko");
    }).catch(function () {
      if (myToken === readToken) main.innerHTML = '<div class="loading">성경 데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</div>';
    });
  }

  function bindReader() {
    var selBook = $("#selBook"), selChapter = $("#selChapter"), selVerse = $("#selVerse"), selRate = $("#selRate");
    if (selBook) selBook.addEventListener("change", function () { go("read", Number(selBook.value), 1, null); });
    if (selChapter) selChapter.addEventListener("change", function () { go("read", route.b, Number(selChapter.value), null); });
    if (selVerse) selVerse.addEventListener("change", function () {
      var v = Number(selVerse.value);
      if (v > 1) go("read", route.b, route.c, v); else go("read", route.b, route.c, null);
    });
    if (selRate) selRate.addEventListener("change", function () { state.prefs.rate = Number(selRate.value); save(); toast("듣기 속도 " + state.prefs.rate + "x"); });
  }

  function readPrevChapter() {
    var k = bk(route.b);
    if (route.c > 1) go("read", route.b, route.c - 1, null);
    else if (route.b > 1) go("read", route.b - 1, bk(route.b - 1).ch, null);
    else toast("첫 장이에요.");
  }
  function readNextChapter() {
    var k = bk(route.b);
    if (route.c < k.ch) go("read", route.b, route.c + 1, null);
    else if (route.b < 66) go("read", route.b + 1, 1, null);
    else toast("마지막 장이에요.");
  }

  /* ---------- 듣기 화면 ---------- */
  function listenNowHTML() {
    if (!player.b) return '<p class="hint">아래에서 책·장·절을 고르고 [이 절부터 듣기]를 누르거나, 어느 화면에서든 절 옆 🎧를 누르면 여기에 지금 듣는 말씀이 표시돼요.</p>';
    var b = player.b, c = player.c, v = player.v;
    var langs = orderLangs();
    var curLang = langs[player.li] || langs[0];
    var k = bk(b);
    var rows = "";
    LANGS.forEach(function (l) {
      var loaded = !!books[l][b];
      var tx = loaded ? verseText(b, c, v, l) : null;
      var inOrder = langs.indexOf(l) >= 0;
      var cls = "ln-row" + (l === curLang && player.active && !player.paused ? " is-on" : "") + (!tx || !inOrder ? " is-off" : "");
      var shown = !loaded ? "…" : (tx ? esc(tx) : "이 역본에 없는 절");
      rows += '<div class="' + cls + '" data-lang="' + l + '"><span class="ln-badge">' + LANG_BADGE[l] + '</span><p class="ln-txt" lang="' + LANG_TAG[l] + '">' + shown + "</p></div>";
    });
    var status = !player.active ? "준비됨" : (player.paused ? "일시정지" : "재생 중");
    var extra = "언어 순서: " + orderObj().label;
    var rep = Number(state.prefs.repeat);
    if (rep === 0) extra += " · 무한 반복";
    else if (rep > 1) extra += " · " + (player.rep + 1) + "/" + rep + "회";
    if (state.prefs.gap > 0) extra += " · 따라 말하기 " + state.prefs.gap + "초";
    extra += " · " + state.prefs.rate + "x";
    if (player.sleepMode === 15 || player.sleepMode === 30) extra += " · 수면 " + Math.max(0, Math.ceil((player.sleepAt - Date.now()) / 60000)) + "분 남음";
    else if (player.sleepMode === -1) extra += " · 장 끝까지";
    if (state.prefs.autoNext) extra += " · 다음 장 자동";
    return '<div class="ln-top"><span class="ln-ref">' + esc(refKo(b, c, v)) + '</span><span class="ln-status">' + esc(status + " · " + LANG_NAME[curLang]) + "</span></div>" +
      '<p class="ln-status" style="margin-top:2px">' + esc(k.en) + " " + c + ":" + v + " · " + esc(k.zh) + " " + c + ":" + v + "</p>" +
      '<div class="ln-rows">' + rows + "</div>" +
      '<div class="ln-controls">' +
      '<button type="button" class="ln-btn" data-act="lnPrev" aria-label="이전 절">⏮</button>' +
      '<button type="button" class="ln-btn big" data-act="lnPlay" aria-label="재생 또는 일시정지">' + (player.active && !player.paused ? "⏸" : "▶") + "</button>" +
      '<button type="button" class="ln-btn" data-act="lnNext" aria-label="다음 절">⏭</button>' +
      '<button type="button" class="ln-btn" data-act="lnStop" aria-label="정지">⏹</button>' +
      "</div>" +
      '<div class="ln-timer-line"><span class="ln-pill">' + esc(extra) + "</span></div>";
  }
  function updateListenNow() {
    var el = $("#lnNow"); if (el) el.innerHTML = listenNowHTML();
  }

  function renderListen() {
    var lr = (player.b != null) ? { b: player.b, c: player.c, v: player.v } : (state.lastRead || { b: 43, c: 1, v: 1 });
    var b = lr.b, c = lr.c, v = lr.v || 1;
    var k = bk(b);
    var maxV = k.vc[c - 1] || 1;
    if (player.b == null) setPlayerPos(b, c, v);   // 듣기 화면을 열면 마지막으로 읽던 곳을 재생 대기 위치로 잡습니다
    var orderOpts = ORDERS.map(function (o) { return '<option value="' + o.id + '"' + (o.id === state.prefs.order ? " selected" : "") + ">" + esc(o.label) + "</option>"; }).join("");
    var repChips = REPEATS.map(function (r) { return '<button type="button" class="chip chip-sm' + (Number(state.prefs.repeat) === r.v ? " is-on" : "") + '" data-act="lnRepeat" data-v="' + r.v + '">' + r.l + "</button>"; }).join("");
    var gapChips = GAPS.map(function (g) { return '<button type="button" class="chip chip-sm' + (Number(state.prefs.gap) === g.v ? " is-on" : "") + '" data-act="lnGap" data-v="' + g.v + '">' + g.l + "</button>"; }).join("");
    var rateChips = RATES.map(function (r) { return '<button type="button" class="chip chip-sm' + (Number(state.prefs.rate) === r ? " is-on" : "") + '" data-act="lnRate" data-v="' + r + '">' + r + "x</button>"; }).join("");
    var sleepChips = SLEEPS.map(function (s) { return '<button type="button" class="chip chip-sm' + (Number(player.sleepMode) === s.v ? " is-on" : "") + '" data-act="lnSleep" data-v="' + s.v + '">' + s.l + "</button>"; }).join("");

    main.innerHTML = '<section class="view view-listen">' +
      '<div class="hello" style="padding:4px 2px 9px"><p class="eyebrow">🎧 음성으로 듣기</p><h1 style="font-size:22px;margin-top:2px">화면 안 보고 틀어 두고 듣는 성경</h1></div>' +
      '<div class="listen-card" id="lnNow">' + listenNowHTML() + "</div>" +
      '<div class="section-title"><h2>어디서 들을까요</h2><small>지금 듣는 곳에서 시작해요</small></div>' +
      '<div class="card ln-setup">' +
      '<div class="jump-row">' +
      '<select id="lnBook" class="sel" aria-label="책">' + bookOptionsHTML(b) + "</select>" +
      '<select id="lnChapter" class="sel" aria-label="장">' + numOptions(1, k.ch, c) + "</select>" +
      '<select id="lnVerse" class="sel" aria-label="절">' + numOptions(1, maxV, v) + "</select>" +
      '<button type="button" class="btn btn-sm btn-primary" data-act="lnStart">▶ 이 절부터 듣기</button>' +
      "</div>" +
      '<div class="hint">듣다가 어느 화면으로 가도 아래 미니 플레이어에서 계속 조작할 수 있어요.</div>' +
      "</div>" +
      '<div class="section-title"><h2>듣기 설정</h2><small>설정은 바로 적용돼요</small></div>' +
      '<div class="card ln-setup">' +
      '<label class="ln-field"><span>언어 순서</span><select id="lnOrderSel" class="sel">' + orderOpts + "</select></label>" +
      '<div class="ln-field"><span>절별 반복</span><div class="chip-row">' + repChips + "</div></div>" +
      '<div class="ln-field"><span>따라 말하기 간격(쉼)</span><div class="chip-row">' + gapChips + "</div></div>" +
      '<div class="ln-field"><span>속도</span><div class="chip-row">' + rateChips + "</div></div>" +
      '<div class="ln-field"><span>이어 듣기 · 화면</span><div class="chip-row">' +
      '<button type="button" class="chip chip-sm' + (state.prefs.autoNext ? " is-on" : "") + '" data-act="lnAutoNext">다음 장 자동 이어듣기 ' + (state.prefs.autoNext ? "ON" : "OFF") + "</button>" +
      '<button type="button" class="chip chip-sm' + (state.prefs.autoScroll ? " is-on" : "") + '" data-act="lnAutoScroll">재생 중인 절 자동 스크롤 ' + (state.prefs.autoScroll ? "ON" : "OFF") + "</button>" +
      "</div></div>" +
      '<div class="ln-field"><span>수면 · 작업 타이머</span><div class="chip-row">' + sleepChips + "</div></div>" +
      "</div>" +
      '<div class="ln-note"><b>안내</b> — 소리는 기기의 음성 합성(TTS)으로 읽어요. 아이폰 사파리는 <b>화면이 꺼지거나 잠금 상태가 되면 음성이 멈출 수 있어요</b>. 오래 들을 때는 화면을 켜 두거나 충전하면서, 홈 화면에 추가한 앱으로 들어 보세요. 첫 재생 버튼을 누를 때 음성 엔진을 깨워 바로 읽기 시작해요. 3개 국어 음성은 아이폰 [설정 → 손쉬운 사용 → 콘텐츠 말하기 → 음성]에서 한국어·영어·중국어 음성을 받아 두면 가장 좋아요.</div>' +
      footerHTML() + "</section>";

    var selB = $("#lnBook"), selC = $("#lnChapter"), selV = $("#lnVerse"), selO = $("#lnOrderSel");
    if (selB) selB.addEventListener("change", function () {
      var nb = Number(selB.value); var kk = bk(nb);
      var chs = $("#lnChapter"), vs = $("#lnVerse");
      if (chs) chs.innerHTML = numOptions(1, kk.ch, 1);
      if (vs) vs.innerHTML = numOptions(1, kk.vc[0] || 1, 1);
    });
    if (selC) selC.addEventListener("change", function () {
      var kk = bk(Number(selB ? selB.value : b)); var cc = Number(selC.value);
      var vs = $("#lnVerse"); if (vs) vs.innerHTML = numOptions(1, kk.vc[cc - 1] || 1, 1);
    });
    if (selO) selO.addEventListener("change", function () {
      state.prefs.order = selO.value; save();
      player.li = 0; player.rep = 0;
      toast("언어 순서: " + orderObj().label);
      if (player.active && !player.paused) restartIfPlaying(); else syncPlayerUI();
      renderListen();
    });
    if (!books.ko[b] || !books.en[b] || !books.zh[b]) {
      loadBookAll(b).then(function () { if (currentView === "listen") updateListenNow(); }).catch(function () { /* ignore */ });
    }
  }

  /* ---------- 단어 탭 사전 시트 ---------- */
  var WORD_CTX = null;   // {lang, word, b, c, v, lookup, pinyin, saved}

  function openWordSheet(lang, word, b, c, v) {
    var root = $("#sheetRoot"); if (!root) return;
    var ctx = { lang: lang, word: word, b: b, c: c, v: v };
    var html = "";
    var k = bk(b);
    var ref = k ? refKo(b, c, v) : "";
    var ctxLine = ref + (k ? " · " + k.en + " " + c + ":" + v : "");

    if (lang === "en") {
      var lk = lookupEn(word);
      ctx.lookup = lk;
      var saved = findVocab("en", (lk ? lk.key : word));
      var phrases = lk ? phrasesForEn(lk) : [];
      var head = '<div class="ws-head"><span class="ws-word">' + esc(word) + "</span>" +
        (lk && lk.lemma ? '<span class="ws-lemma">원형 ' + esc(lk.key) + "</span>" : "") + "</div>";
      html += head + '<div class="ws-ctx">' + esc(ctxLine) + "</div>";
      if (lk) {
        html += '<div class="ws-ko">' + esc(lk.entry) + "</div>";
        html += '<div class="ws-pron-row"><button type="button" class="btn btn-sm btn-soft" data-wsact="speak">🔊 발음 듣기</button>' +
          '<button type="button" class="btn btn-sm ' + (saved ? "is-on" : "") + '" data-wsact="save">' + (saved ? "✓ 단어장에 저장됨 · 빼기" : "➕ 내 단어장 저장") + "</button>" +
          '<a class="btn btn-sm" href="https://en.dict.naver.com/#/search?query=' + encodeURIComponent(word) + '" target="_blank" rel="noopener">네이버 영어사전 ↗</a></div>';
        if (phrases.length) {
          html += '<div class="ws-sec"><h4>숙어 · 성경 표현</h4>';
          phrases.forEach(function (ph) {
            html += '<div class="ws-phrase"><b>' + esc(ph.p) + "</b><div class=\"ws-ph-ko\">" + esc(ph.ko) + '</div><div class="ws-ph-ex">' + esc(ph.ex) + "</div></div>";
          });
          html += "</div>";
        }
        html += '<div class="ws-sec"><h4>이 절에서</h4><p class="hint" lang="en">' + esc(verseText(b, c, v, "en").slice(0, 240)) + "</p></div>";
      } else {
        html += '<div class="ws-ko is-empty">내장 사전에 없는 단어예요. 발음은 들려드릴 수 있어요.<br>뜻을 직접 적어 내 단어장에 저장하거나, 네이버 사전에서 찾아보세요.</div>';
        html += '<div class="ws-pron-row"><button type="button" class="btn btn-sm btn-soft" data-wsact="speak">🔊 발음 듣기 (' + esc(word) + ")</button>" +
          '<a class="btn btn-sm" href="https://en.dict.naver.com/#/search?query=' + encodeURIComponent(word) + '" target="_blank" rel="noopener">네이버 영어사전 ↗</a></div>';
        html += '<div class="ws-sec"><h4>내 뜻 메모</h4><textarea class="ws-memo" id="wsMemo" placeholder="예: 목자, 양을 치는 사람">' + esc((findVocab("en", word) || {}).ko || "") + "</textarea></div>";
        html += '<div class="ws-acts"><button type="button" class="btn btn-primary" data-wsact="saveMemo">➕ 메모와 함께 단어장에 저장</button>' +
          '<button type="button" class="btn" data-wsact="close">닫기</button></div>';
        html += '<div class="ws-note">같은 단어가 다시 나오면 이 화면에서 저장한 뜻이 보여요.</div>';
      }
    } else {
      var w = String(word);
      var entry = DICT_ZH && DICT_ZH.words[w] ? DICT_ZH.words[w] : null;
      var py = entry ? entry.p : (PINYIN ? Array.prototype.map.call(w, function (ch) { return PINYIN[ch] || ""; }).filter(Boolean).join(" ") : "");
      ctx.entry = entry; ctx.pinyin = py;
      var savedZh = findVocab("zh", w);
      var phrasesZh = entry ? phrasesForZh(w) : [];
      html += '<div class="ws-head"><span class="ws-word">' + esc(w) + '</span><span class="ws-py">' + esc(py) + "</span></div>";
      html += '<div class="ws-ctx">' + esc(ctxLine) + "</div>";
      if (entry) {
        html += '<div class="ws-ko">' + esc(entry.ko) + "</div>";
        html += '<div class="ws-pron-row"><button type="button" class="btn btn-sm btn-soft" data-wsact="speak">🔊 듣기 (중국어)</button>' +
          '<button type="button" class="btn btn-sm ' + (savedZh ? "is-on" : "") + '" data-wsact="save">' + (savedZh ? "✓ 단어장에 저장됨 · 빼기" : "➕ 내 단어장 저장") + "</button>" +
          '<a class="btn btn-sm" href="https://zh.dict.naver.com/#/search?query=' + encodeURIComponent(w) + '" target="_blank" rel="noopener">네이버 중국어사전 ↗</a></div>';
        if (phrasesZh.length) {
          html += '<div class="ws-sec"><h4>관련 숙어 · 성경 표현</h4>';
          phrasesZh.forEach(function (ph) {
            html += '<div class="ws-phrase"><b>' + esc(ph.p) + '</b><span class="ws-ph-py">' + esc(ph.py || "") + '</span><div class="ws-ph-ko">' + esc(ph.ko) + '</div><div class="ws-ph-ex">' + esc(ph.ex) + "</div></div>";
          });
          html += "</div>";
        }
        html += '<div class="ws-sec"><h4>이 절에서</h4><p class="hint" lang="zh">' + esc(verseText(b, c, v, "zh").slice(0, 240)) + "</p></div>";
      } else {
        html += '<div class="ws-ko is-empty">내장 사전에 없는 글자/단어예요. 병음과 발음은 위에 표시했어요.<br>뜻을 직접 적어 내 단어장에 저장하거나, 네이버 사전에서 찾아보세요.</div>';
        html += '<div class="ws-pron-row"><button type="button" class="btn btn-sm btn-soft" data-wsact="speak">🔊 듣기 (' + esc(w) + ")</button>" +
          '<a class="btn btn-sm" href="https://zh.dict.naver.com/#/search?query=' + encodeURIComponent(w) + '" target="_blank" rel="noopener">네이버 중국어사전 ↗</a></div>';
        html += '<div class="ws-sec"><h4>내 뜻 메모</h4><textarea class="ws-memo" id="wsMemo" placeholder="예: 목자, 양을 치는 사람">' + esc((findVocab("zh", w) || {}).ko || "") + "</textarea></div>";
        html += '<div class="ws-acts"><button type="button" class="btn btn-primary" data-wsact="saveMemo">➕ 메모와 함께 단어장에 저장</button>' +
          '<button type="button" class="btn" data-wsact="close">닫기</button></div>';
        html += '<div class="ws-note">병음은 한자 기본 독음 기준이라, 단어가 아닌 낱글자는 문맥에 따라 읽는 법이 다를 수 있어요.</div>';
      }
    }
    WORD_CTX = ctx;
    root.innerHTML = '<div class="sheet-card" role="dialog" aria-modal="true" aria-label="단어 뜻">' +
      '<div class="ws-handle"></div><button type="button" class="ws-x" data-wsact="close" aria-label="닫기">✕</button>' + html + "</div>";
    root.hidden = false;
  }

  function handleSheetAct(act) {
    var c = WORD_CTX; if (!c) return;
    if (act === "close") { closeSheet(); return; }
    if (act === "speak") { speakOnce(c.word, c.lang); return; }
    if (act === "save") {
      if (c.lang === "en") {
        var lk = c.lookup;
        if (!lk) return;
        var existing = findVocab("en", lk.key);
        if (existing) { removeVocab(existing.id); toast("단어장에서 뺐어요"); }
        else {
          saveVocab({ lang: "en", word: lk.key, lemma: lk.key, pinyin: "", ko: lk.entry,
            phrases: phrasesForEn(lk).slice(0, 4).map(function (p) { return { p: p.p, py: "", ko: p.ko }; }),
            ref: { b: c.b, c: c.c, v: c.v }, memo: "" });
          toast("내 단어장에 저장했어요");
        }
      } else {
        var entry = c.entry;
        if (!entry) return;
        var exZh = findVocab("zh", c.word);
        if (exZh) { removeVocab(exZh.id); toast("단어장에서 뺐어요"); }
        else {
          saveVocab({ lang: "zh", word: c.word, lemma: c.word, pinyin: c.pinyin, ko: entry.ko,
            phrases: phrasesForZh(c.word).slice(0, 4).map(function (p) { return { p: p.p, py: p.py || "", ko: p.ko }; }),
            ref: { b: c.b, c: c.c, v: c.v }, memo: "" });
          toast("내 단어장에 저장했어요");
        }
      }
      openWordSheet(c.lang, c.word, c.b, c.c, c.v);
      return;
    }
    if (act === "saveMemo") {
      var ta = $("#wsMemo"); var memo = ta ? ta.value.trim() : "";
      if (!memo) { toast("뜻을 먼저 적어 주세요"); if (ta) ta.focus(); return; }
      if (c.lang === "en") {
        var key = c.word.toLowerCase().replace(/’/g, "'");
        saveVocab({ lang: "en", word: key, lemma: "", pinyin: "", ko: memo, phrases: [], ref: { b: c.b, c: c.c, v: c.v }, memo: memo });
      } else {
        saveVocab({ lang: "zh", word: c.word, lemma: c.word, pinyin: c.pinyin, ko: memo, phrases: [], ref: { b: c.b, c: c.c, v: c.v }, memo: memo });
      }
      toast("뜻 메모와 함께 내 단어장에 저장했어요");
      closeSheet();
      return;
    }
  }

  function handleWordTap(tok) {
    var lang = tok.getAttribute("data-lang"), word = tok.getAttribute("data-w");
    var verseEl = tok.closest ? tok.closest(".verse") : null;
    var v = verseEl ? Number(verseEl.getAttribute("data-v")) : 1;
    var b = route.b, c = route.c;
    if (currentView !== "read") { b = state.lastRead.b; c = state.lastRead.c; }
    openWordSheet(lang, word, b, c, v);
  }

  /* ---------- 암송 퀴즈 ---------- */
  var quiz = null;
  var quizSetup = { ref: "today", lang: "en" };

  function qzTokenize(text, lang) {
    var s = String(text || "");
    if (lang === "zh") {
      var units = [], punctRe = /[，。；：！？、,.!?;:「」『』（）()—…·“”‘’]/;
      for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if (punctRe.test(ch)) { if (units.length && !punctRe.test(units[units.length - 1].charAt(0))) units[units.length - 1] += ch; else if (units.length) units[units.length - 1] += ch; else units.push(ch); }
        else units.push(ch);
      }
      return units.filter(function (u) { return u.length > 0; });
    }
    return s.trim().split(/\s+/).filter(Boolean);
  }

  var QZ_POOL = null;
  function qzPool(lang) {
    if (!QZ_POOL) {
      QZ_POOL = { ko: [], en: [], zh: [] };
      FEAT.forEach(function (f) {
        LANGS.forEach(function (l) {
          qzTokenize(f[l] || "", l).forEach(function (t) {
            if (l === "zh" && !isHanzi(t.charAt(0))) return;
            if (l !== "zh" && t.replace(/[^A-Za-z가-힣]/g, "").length < 2) return;
            QZ_POOL[l].push(t);
          });
        });
      });
    }
    return QZ_POOL[lang];
  }

  function qzEmbed(t) { return t.replace(/[^\w가-힣\u4e00-\u9fff]/g, ""); }

  function buildQuiz(f, lang) {
    var text = f[lang] || "";
    var tokens = qzTokenize(text, lang);
    var n = tokens.length;
    var want = Math.max(2, Math.min(4, Math.round(n * 0.3)));
    if (n <= 2) want = 1; else if (n === 3) want = 2;
    var cand = [];
    tokens.forEach(function (t, i) {
      var core = qzEmbed(t);
      if (lang === "zh") { if (isHanzi(t.charAt(0)) && t.length <= 2) cand.push(i); }
      else if (core.length >= 2) cand.push(i);
    });
    if (cand.length < want) cand = tokens.map(function (_, i) { return i; }).filter(function (i) { return qzEmbed(tokens[i]).length >= 1; });
    var blankIdx = shuffle(cand).slice(0, Math.min(want, cand.length)).sort(function (a, b) { return a - b; });
    var answers = blankIdx.map(function (i) { return tokens[i]; });
    var inSentence = {};
    tokens.forEach(function (t) { inSentence[t.toLowerCase()] = 1; inSentence[qzEmbed(t)] = 1; });
    var pool = shuffle(qzPool(lang));
    var distract = [], need = want + 2, seen = {};
    for (var i = 0; i < pool.length && distract.length < need; i++) {
      var t = pool[i], k1 = t.toLowerCase();
      if (inSentence[k1] || inSentence[qzEmbed(t)] || seen[k1] || qzEmbed(t).length < 1) continue;
      seen[k1] = 1; distract.push(t);
    }
    var bank = [];
    answers.forEach(function (a, i) { bank.push({ id: "a" + i, t: a, ok: true }); });
    distract.forEach(function (d, i) { bank.push({ id: "d" + i, t: d, ok: false }); });
    bank = shuffle(bank);
    quiz = {
      f: f, lang: lang, text: text, tokens: tokens, blankIdx: blankIdx, answers: answers,
      bank: bank, slots: blankIdx.map(function () { return null; }), wrong: 0, solved: false, revealed: false
    };
    return quiz;
  }

  function quizBoardHTML() {
    if (!quiz) return "";
    var q = quiz;
    var bankById = {};
    q.bank.forEach(function (b) { bankById[b.id] = b; });
    var sent = "";
    var bi = 0;
    for (var i = 0; i < q.tokens.length; i++) {
      var t = q.tokens[i];
      if (bi < q.blankIdx.length && q.blankIdx[bi] === i) {
        var j = bi, id = q.slots[j];
        var cls = "slot";
        if (id) cls += " is-filled";
        if (q.solved) cls += " is-right";
        sent += '<button type="button" class="' + cls + '" data-act="qzSlot" data-slot="' + j + '">' + (id ? esc(bankById[id].t) : "&nbsp;") + "</button>";
        bi++;
      } else {
        sent += esc(t);
      }
      if (q.lang !== "zh") sent += " ";
    }
    var bank = "";
    q.bank.forEach(function (b) {
      var used = q.slots.indexOf(b.id) >= 0;
      bank += '<button type="button" class="wblock' + (used ? " is-used" : "") + '" data-act="qzPick" data-id="' + b.id + '"' + (used || q.solved ? " disabled" : "") + ">" + esc(b.t) + "</button>";
    });
    var msg = "";
    if (q.solved) msg = '<div class="qz-msg is-ok">정답이에요! 🎉 오늘도 말씀이 마음에 새겨졌어요. (+10 XP)</div>';
    else if (q.wrong > 0) msg = '<div class="qz-msg is-bad">아직 빈칸이 달라요. 틀린 칸을 비웠으니 다시 골라 보세요.' + (q.wrong >= 2 ? " (정답 보기를 쓸 수 있어요)" : "") + "</div>";
    else msg = '<div class="qz-msg">빈칸에 들어갈 말을 아래 단어 블록에서 순서대로 눌러 보세요.</div>';
    var full = "";
    if (q.solved || q.revealed) {
      full = '<div class="qz-full"><b>정답 본문</b><span lang="' + q.lang + '"' + (q.lang === "ko" ? ' style="word-break:keep-all"' : "") + ">" + esc(q.text) + "</span></div>";
    }
    var ref = esc(refKo(q.f.b, q.f.c, q.f.v));
    return '<div class="qz-meta"><span class="tag">' + esc(q.f.tag) + "</span><span>" + ref + " · " + LANG_NAME[q.lang] + "</span></div>" +
      '<p class="qz-sentence" lang="' + q.lang + '">' + (q.lang === "zh" ? sent.trim() : sent.trim()) + "</p>" +
      '<div class="qz-bank">' + bank + "</div>" + msg +
      '<div class="qz-actions">' +
      (q.solved
        ? '<button type="button" class="btn btn-sm btn-primary" data-act="qzNext">다음 문제</button>' +
          '<button type="button" class="btn btn-sm btn-soft" data-act="qzListen">🔊 정답 듣기</button>' +
          '<button type="button" class="btn btn-sm" data-act="qzRead">📖 읽기에서 보기</button>'
        : '<button type="button" class="btn btn-sm btn-soft" data-act="qzListen">🔊 구절 듣기</button>' +
          '<button type="button" class="btn btn-sm" data-act="qzNext">다른 문제</button>' +
          (q.wrong >= 2 ? '<button type="button" class="btn btn-sm" data-act="qzReveal">정답 보기</button>' : "")) +
      "</div>" + full;
  }

  function renderQuiz() {
    var fList = FEAT.map(function (f, i) {
      return '<option value="idx:' + i + '"' + (quizSetup.ref === "idx:" + i ? " selected" : "") + ">" + esc(refKo(f.b, f.c, f.v)) + " — " + esc(f.tag) + "</option>";
    }).join("");
    var bmList = state.bookmarks.map(function (x, i) {
      return '<option value="bm:' + i + '"' + (quizSetup.ref === "bm:" + i ? " selected" : "") + ">" + esc(refKo(x.b, x.c, x.v)) + " (북마크)</option>";
    }).join("");
    var langBtns = LANGS.map(function (l) {
      return '<button type="button" class="chip chip-sm' + (quizSetup.lang === l ? " is-on" : "") + '" data-act="qzLang" data-lang="' + l + '">' + LANG_NAME[l] + "</button>";
    }).join("");
    main.innerHTML = '<section class="view view-quiz">' +
      '<div class="hello" style="padding:4px 2px 9px"><p class="eyebrow">🧩 빈칸 암송</p><h1 style="font-size:22px;margin-top:2px">빈칸을 채우며 말씀 암송</h1></div>' +
      '<div class="card quiz-setup">' +
      '<label class="field"><span>어떤 구절로 연습할까요?</span><select id="qzVerse" class="sel">' +
      '<option value="today"' + (quizSetup.ref === "today" ? " selected" : "") + ">오늘의 말씀 — " + esc(refKo(todayFeatured().b, todayFeatured().c, todayFeatured().v)) + "</option>" +
      '<optgroup label="추천 핵심 명구절">' + fList + "</optgroup>" +
      (bmList ? '<optgroup label="북마크한 구절">' + bmList + "</optgroup>" : "") +
      "</select></label>" +
      '<div class="field"><span>암송 언어</span><div class="chip-row">' + langBtns + "</div></div>" +
      '<button type="button" class="btn btn-primary" data-act="qzStart" id="qzStart">퀴즈 시작</button>' +
      "</div>" +
      '<div class="qz-board" id="quizBoard">' + (quiz ? quizBoardHTML() : "") + "</div>" +
      footerHTML() + "</section>";
    var sel = $("#qzVerse");
    if (sel) sel.addEventListener("change", function () { quizSetup.ref = sel.value; });
  }

  function quizFeaturedFromRef(ref) {
    if (ref === "today") return todayFeatured();
    if (ref.indexOf("idx:") === 0) return FEAT[Number(ref.slice(4))] || todayFeatured();
    if (ref.indexOf("bm:") === 0) {
      var x = state.bookmarks[Number(ref.slice(3))];
      if (x) return { b: x.b, c: x.c, v: x.v, tag: "북마크", ko: x.ko, en: x.en, zh: x.zh };
    }
    return todayFeatured();
  }

  function startQuizFromSelection() {
    var f = quizFeaturedFromRef(quizSetup.ref);
    if (!f[quizSetup.lang]) { toast("고른 언어의 본문이 없어요."); return; }
    buildQuiz(f, quizSetup.lang);
    state.quiz.attempts = (state.quiz.attempts || 0) + 1;
    save();
    renderQuiz();
    refreshQuizBoard();
  }

  function refreshQuizBoard() {
    var board = $("#quizBoard"); if (board) board.innerHTML = quiz ? quizBoardHTML() : "";
  }

  function quizPick(id) {
    if (!quiz || quiz.solved) return;
    var b = null; quiz.bank.forEach(function (x) { if (x.id === id) b = x; });
    if (!b || quiz.slots.indexOf(id) >= 0) return;
    var idx = quiz.slots.indexOf(null);
    if (idx < 0) return;
    quiz.slots[idx] = id;
    refreshQuizBoard();
    if (quiz.slots.indexOf(null) < 0) setTimeout(checkQuiz, 120);
  }
  function quizSlot(j) {
    if (!quiz || quiz.solved) return;
    if (quiz.slots[j] == null) return;
    quiz.slots[j] = null;
    refreshQuizBoard();
  }
  function checkQuiz() {
    if (!quiz || quiz.solved) return;
    var bankById = {}; quiz.bank.forEach(function (b) { bankById[b.id] = b; });
    var wrong = [];
    quiz.slots.forEach(function (id, j) {
      if (!id || bankById[id].t !== quiz.answers[j]) wrong.push(j);
    });
    if (!wrong.length) {
      quiz.solved = true;
      state.quiz.solved = (state.quiz.solved || 0) + 1;
      state.quiz.correct = (state.quiz.correct || 0) + 1;
      daily().quizC = (daily().quizC || 0) + 1;
      addXp(10);
      save();
      refreshQuizBoard();
      return;
    }
    quiz.wrong++;
    refreshQuizBoard();
    var board = $("#quizBoard");
    if (board) {
      wrong.forEach(function (j) {
        var el = board.querySelector('.slot[data-slot="' + j + '"]');
        if (el) el.classList.add("is-wrong");
      });
    }
    setTimeout(function () {
      if (!quiz || quiz.solved) return;
      wrong.forEach(function (j) { quiz.slots[j] = null; });
      refreshQuizBoard();
    }, 650);
  }
  function quizReveal() {
    if (!quiz) return;
    var bankById = {}; quiz.bank.forEach(function (b) { bankById[b.id] = b; });
    quiz.revealed = true;
    quiz.slots = quiz.answers.map(function (ans) {
      for (var i = 0; i < quiz.bank.length; i++) if (quiz.bank[i].t === ans && quiz.slots.indexOf(quiz.bank[i].id) < 0) return quiz.bank[i].id;
      return null;
    });
    refreshQuizBoard();
  }

  /* ---------- 검색 ---------- */
  var searchState = { lang: "ko", token: 0, results: null, scanned: 0, running: false, limitHit: false, q: "" };

  function highlightText(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      var e = esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (!e) return;
      try { out = out.replace(new RegExp("(" + e + ")", "gi"), "<mark>$1</mark>"); } catch (err) { /* ignore */ }
    });
    return out;
  }

  function renderSearch() {
    var b = state.lastRead.b, c = state.lastRead.c;
    var k = bk(b);
    var langBtns = LANGS.map(function (l) {
      return '<button type="button" class="chip chip-sm' + (searchState.lang === l ? " is-on" : "") + '" data-act="searchLang" data-lang="' + l + '">' + LANG_NAME[l] + "</button>";
    }).join("");
    main.innerHTML = '<section class="view view-search">' +
      "<h1 style=\"font-size:22px;padding:4px 2px 9px\">검색</h1>" +
      '<div class="card jump-card">' +
      '<div class="rc-lab">📖 책 · 장 · 절로 바로 가기</div>' +
      '<div class="jump-row">' +
      '<select id="jumpBook" class="sel" aria-label="책">' + bookOptionsHTML(b) + "</select>" +
      '<select id="jumpChapter" class="sel" aria-label="장">' + numOptions(1, k.ch, c) + "</select>" +
      '<select id="jumpVerse" class="sel" aria-label="절">' + numOptions(1, k.vc[c - 1] || 1, 1) + "</select>" +
      '<button type="button" class="btn btn-sm btn-primary" data-act="searchJump">이동</button>' +
      "</div></div>" +
      '<div class="card" style="margin-top:10px">' +
      '<div class="rc-lab" style="margin-bottom:6px">🔍 키워드 검색 — 66권 전체에서 찾기</div>' +
      '<div class="chip-row" id="searchLangRow">' + langBtns + "</div>" +
      '<form id="searchForm" class="search-form" autocomplete="off">' +
      '<input id="searchInput" type="search" placeholder="예: 사랑, shepherd, 永生" aria-label="검색어" value="' + esc(searchState.q) + '">' +
      '<button type="submit" class="btn btn-sm btn-primary">검색</button></form>' +
      '<p class="hint" style="margin-top:7px">처음 검색할 때는 그 언어의 책 데이터를 받아 오느라 몇 초 걸릴 수 있어요. 한 번 받으면 오프라인에서도 찾아져요.</p>' +
      '<div id="searchStatus" class="search-status"></div>' +
      '<div id="searchResults" class="results"></div>' +
      "</div>" + footerHTML() + "</section>";

    var jb = $("#jumpBook"), jc = $("#jumpChapter"), jv = $("#jumpVerse");
    if (jb) jb.addEventListener("change", function () {
      var kk = bk(Number(jb.value));
      if (jc) jc.innerHTML = numOptions(1, kk.ch, 1);
      if (jv) jv.innerHTML = numOptions(1, kk.vc[0] || 1, 1);
    });
    if (jc) jc.addEventListener("change", function () {
      var kk = bk(Number(jb ? jb.value : b)); var cc = Number(jc.value);
      if (jv) jv.innerHTML = numOptions(1, kk.vc[cc - 1] || 1, 1);
    });
    var form = $("#searchForm");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = $("#searchInput") ? $("#searchInput").value.trim() : "";
      if (!q) { toast("검색어를 입력해 주세요"); return; }
      runSearch(q);
    });
    if (searchState.results) renderSearchResults();
  }

  function renderSearchResults() {
    var st = $("#searchStatus"), resEl = $("#searchResults");
    if (!st || !resEl || !searchState.results) return;
    var rs = searchState.results;
    if (searchState.running) {
      st.textContent = "검색 중… " + searchState.scanned + "/66권 · 지금까지 " + rs.length + "절";
      return;
    }
    if (searchState.limitHit) st.textContent = "검색 결과가 120절을 넘었어요 — 검색어를 좁혀 보세요. (검색한 권 " + searchState.scanned + "/66)";
    else st.textContent = "66권 전체에서 " + rs.length + "절을 찾았어요 · " + LANG_NAME[searchState.lang] + (searchState.q ? " · ‘" + searchState.q + "’" : "");
    var terms = searchState.q.toLowerCase().split(/\s+/).filter(Boolean);
    var html = "", lastBook = 0;
    rs.forEach(function (r) {
      if (r.b !== lastBook) { lastBook = r.b; html += '<div class="res-book">' + esc(bk(r.b).ko) + " · " + esc(bk(r.b).en) + "</div>"; }
      html += '<button type="button" class="res" data-act="openRes" data-b="' + r.b + '" data-c="' + r.c + '" data-v="' + r.v + '">' +
        '<span class="r-ref">' + esc(refKo(r.b, r.c, r.v)) + '</span><span class="r-text" lang="' + searchState.lang + '">' + highlightText(r.text, terms) + "</span></button>";
    });
    resEl.innerHTML = html;
  }

  function runSearch(q) {
    var token = ++searchState.token;
    var lang = searchState.lang;
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    searchState.q = q; searchState.results = []; searchState.scanned = 0; searchState.running = true; searchState.limitHit = false;
    var results = searchState.results;
    renderSearchResults();
    function step(start) {
      if (token !== searchState.token) return;
      if (start > 66) { searchState.running = false; renderSearchResults(); return; }
      var batch = [];
      for (var b = start; b < start + 8 && b <= 66; b++) {
        (function (bb) { batch.push(loadBook(lang, bb).catch(function () { return null; }).then(function () { return bb; })); })(b);
      }
      Promise.all(batch).then(function (done) {
        if (token !== searchState.token) return;
        done.sort(function (a, b) { return a - b; }).forEach(function (bb) {
          var d = books[lang][bb]; if (!d) return;
          searchState.scanned = bb;
          if (searchState.limitHit) return;
          for (var ci = 0; ci < d.ch.length && !searchState.limitHit; ci++) {
            var ch = d.ch[ci];
            for (var vi = 0; vi < ch.length; vi++) {
              var tx = ch[vi]; if (!tx) continue;
              var low = tx.toLowerCase(), ok = true;
              for (var t = 0; t < terms.length; t++) { if (low.indexOf(terms[t]) < 0) { ok = false; break; } }
              if (ok) {
                results.push({ b: bb, c: ci + 1, v: vi + 1, text: tx });
                if (results.length >= 120) { searchState.limitHit = true; break; }
              }
            }
          }
        });
        renderSearchResults();
        if (searchState.limitHit) { searchState.running = false; renderSearchResults(); return; }
        step(start + 8);
      });
    }
    step(1);
  }

  /* ---------- 기록 · 내 단어장 · 설정 ---------- */
  var meState = { vocabFilter: "all", hideMean: false, review: null };

  function attendanceStripHTML() {
    var days = {};
    (state.streak.days || []).forEach(function (d) { days[d] = 1; });
    var out = "";
    for (var i = 13; i >= 0; i--) {
      var dk = addDays(todayKey(), -i);
      var dt = parseKey(dk);
      out += '<div class="att-day' + (i === 0 ? " is-today" : "") + '"><span class="att-dot' + (days[dk] ? " is-on" : "") + '"></span>' + (dt.getDate()) + "</div>";
    }
    return out;
  }

  function vocabListHTML() {
    var list = state.vocab.slice();
    if (meState.vocabFilter !== "all") list = list.filter(function (v) { return v.lang === meState.vocabFilter; });
    if (!list.length) {
      return '<p class="empty">' + (state.vocab.length ? "이 언어로 저장한 단어가 없어요." : "아직 저장한 단어가 없어요. 읽기 화면에서 영어 단어나 중국어 글자를 콕 눌러 [➕ 내 단어장 저장]을 해 보세요.") + "</p>";
    }
    var html = "";
    list.forEach(function (v) {
      var ph = (v.phrases || []).map(function (p) { return p.p + (p.py ? " (" + p.py + ")" : "") + " — " + p.ko; }).join(" · ");
      html += '<div class="vocab-item">' +
        '<div class="vi-head"><span class="vi-word">' + esc(v.word) + "</span>" +
        (v.pinyin ? '<span class="vi-py">' + esc(v.pinyin) + "</span>" : "") +
        '<span class="vi-lang ' + v.lang + '">' + (v.lang === "zh" ? "中文" : "EN") + "</span>" +
        '<span class="tag">복습 ' + ((v.box || 0) + 1) + "단계</span></div>" +
        '<div class="vi-ko">' + esc(v.ko || "(뜻 메모 없음)") + "</div>" +
        (ph ? '<div class="vi-ph">숙어: ' + esc(ph) + "</div>" : "") +
        (v.memo && v.memo !== v.ko ? '<div class="vi-memo">📝 ' + esc(v.memo) + "</div>" : "") +
        '<div class="vi-ref">' + (v.ref ? esc(refKo(v.ref.b, v.ref.c, v.ref.v)) : "") + "</div>" +
        '<div class="vi-acts">' +
        '<button type="button" class="mini" data-act="vocabSpeak" data-id="' + esc(v.id) + '">🔊 듣기</button>' +
        '<button type="button" class="mini" data-act="vocabGo" data-id="' + esc(v.id) + '">📖 절로 가기</button>' +
        '<button type="button" class="mini" data-act="vocabDel" data-id="' + esc(v.id) + '">🗑 빼기</button>' +
        "</div></div>";
    });
    return html;
  }

  function reviewCardHTML() {
    var rv = meState.review;
    if (!rv) return "";
    var list = rv.list;
    if (rv.idx >= list.length) {
      return '<div class="vc-card"><div class="vc-word">복습 완료! 🎉</div><p class="vc-answer">' + list.length + "개 단어를 모두 살펴봤어요.</p>" +
        '<div class="qz-actions" style="justify-content:center"><button type="button" class="btn btn-sm btn-primary" data-act="vcEnd">단어장으로 돌아가기</button></div></div>';
    }
    var v = list[rv.idx];
    var ph = (v.phrases || []).map(function (p) { return p.p + (p.py ? " (" + p.py + ")" : "") + " — " + p.ko; }).join(" · ");
    var ans = "";
    if (rv.show) {
      ans = '<div class="vc-answer">' + esc(v.ko || "(뜻 없음)") + "</div>" +
        (ph ? '<div class="vi-ph" style="text-align:center">' + esc(ph) + "</div>" : "") +
        '<div class="vi-ref" style="text-align:center">' + (v.ref ? esc(refKo(v.ref.b, v.ref.c, v.ref.v)) : "") + "</div>" +
        '<div class="qz-actions" style="justify-content:center">' +
        '<button type="button" class="btn btn-sm btn-primary" data-act="vcKnow">😊 외웠어요</button>' +
        '<button type="button" class="btn btn-sm btn-soft" data-act="vcAgain">🔁 헷갈려요</button>' +
        '<button type="button" class="btn btn-sm" data-act="vcSpeak">🔊 듣기</button></div>';
    } else {
      ans = '<div class="qz-actions" style="justify-content:center">' +
        '<button type="button" class="btn btn-primary" data-act="vcShow">뜻 보기</button>' +
        '<button type="button" class="btn" data-act="vcSpeak">🔊 듣기</button></div>';
    }
    return '<div class="vc-progress">' + (rv.idx + 1) + " / " + list.length + "</div>" +
      '<div class="vc-card"><span class="vi-lang ' + v.lang + '">' + (v.lang === "zh" ? "中文" : "EN") + "</span>" +
      '<div class="vc-word">' + esc(v.word) + "</div>" + (v.pinyin ? '<div class="vc-py">' + esc(v.pinyin) + "</div>" : "") + ans +
      '<div class="qz-actions" style="justify-content:center;margin-top:12px"><button type="button" class="btn btn-sm btn-ghost" data-act="vcEnd">복습 끝내기</button></div></div>';
  }

  function renderMe() {
    var st = state.streak || {};
    var t = todayKey();
    var done = state.vocab.filter(function (v) { return v.due && v.due <= t; }).length;
    var vocabAll = vocabListHTML();
    var filterChips = [["all", "전체"], ["en", "English"], ["zh", "中文"]].map(function (p) {
      return '<button type="button" class="chip chip-sm' + (meState.vocabFilter === p[0] ? " is-on" : "") + '" data-act="vocabFilter" data-v="' + p[0] + '">' + p[1] + "</button>";
    }).join("");
    var bmHtml = state.bookmarks.length ? state.bookmarks.map(function (x, i) {
      return '<div class="bm-item"><div class="bm-main"><div class="bm-ref">' + esc(refKo(x.b, x.c, x.v)) + '</div><div class="bm-text" lang="ko">' + esc(x.ko || x.en) + "</div>" +
        '<div class="bm-acts"><button type="button" class="mini" data-act="openBm" data-b="' + x.b + '" data-c="' + x.c + '" data-v="' + x.v + '">📖 읽기</button>' +
        '<button type="button" class="mini" data-act="bmPrint" data-b="' + x.b + '" data-c="' + x.c + '" data-v="' + x.v + '">🖨 인쇄</button>' +
        '<button type="button" class="mini" data-act="bmDel" data-i="' + i + '">🗑 빼기</button></div></div></div>';
    }).join("") : '<p class="empty">북마크한 구절이 없어요. 읽기 화면에서 ☆ 북마크를 눌러 보세요.</p>';
    var memoKeys = Object.keys(state.memos || {});
    var memoHtml = memoKeys.length ? memoKeys.map(function (k) {
      var p = k.split(":"), m = state.memos[k];
      return '<div class="bm-item"><div class="bm-main"><div class="bm-ref">' + esc(refKo(Number(p[0]), Number(p[1]), Number(p[2]))) + '</div><div class="vi-memo">' + esc(m.text) + "</div>" +
        '<div class="bm-acts"><button type="button" class="mini" data-act="openBm" data-b="' + p[0] + '" data-c="' + p[1] + '" data-v="' + p[2] + '">📖 읽기</button>' +
        '<button type="button" class="mini" data-act="memoEdit" data-b="' + p[0] + '" data-c="' + p[1] + '" data-v="' + p[2] + '">✏️ 고치기</button>' +
        '<button type="button" class="mini" data-act="memoDel" data-k="' + esc(k) + '">🗑 지우기</button></div></div></div>';
    }).join("") : '<p class="empty">메모한 구절이 없어요.</p>';
    var rateChips = RATES.map(function (r) { return '<button type="button" class="chip chip-sm' + (Number(state.prefs.rate) === r ? " is-on" : "") + '" data-act="lnRate" data-v="' + r + '">' + r + "x</button>"; }).join("");
    var src = INDEX.translations;
    var covEn = DICT_EN && DICT_EN.meta ? DICT_EN.meta.coverage : null;
    var covZh = DICT_ZH && DICT_ZH.meta ? DICT_ZH.meta.coverage : null;

    main.innerHTML = '<section class="view view-me">' +
      '<h1 style="font-size:22px;padding:4px 2px 9px">내 기록</h1>' +
      '<div class="me-grid">' +
      '<div class="me-stat"><b>' + (state.xp || 0) + "</b><span>⭐ 누적 XP</span></div>" +
      '<div class="me-stat"><b>🔥 ' + (st.count || 0) + "</b><span>연속 출석 (최고 " + (st.best || 0) + "일)</span></div>" +
      '<div class="me-stat"><b>' + (state.quiz.solved || 0) + "</b><span>🧩 암송 정답</span></div>" +
      '<div class="me-stat"><b>' + Object.keys(state.read || {}).length + "</b><span>📖 읽은 장</span></div>" +
      "</div>" +
      '<div class="card" style="margin-top:10px"><div class="rc-lab">최근 14일 출석 도장</div><div class="att-strip">' + attendanceStripHTML() + "</div></div>" +

      '<div class="section-title"><h2>📒 내 단어장</h2><small>' + state.vocab.length + "개" + (done ? " · 복습 대기 " + done + "개" : "") + "</small></div>" +
      '<div class="card">' +
      '<div class="chip-row">' + filterChips +
      '<span class="rc-spacer"></span>' +
      '<button type="button" class="chip chip-sm' + (meState.hideMean ? " is-on" : "") + '" data-act="vocabHide">' + (meState.hideMean ? "뜻 가리기 ON" : "뜻 가리기") + "</button>" +
      "</div>" +
      '<div class="rc-row" style="margin-top:8px">' +
      '<button type="button" class="btn btn-sm btn-primary" data-act="vocabReview" id="vocabReviewBtn">🧠 복습 시작 (' + state.vocab.length + "개)</button>" +
      '<button type="button" class="btn btn-sm" data-act="vocabPrint" id="vocabPrintBtn">🖨 A4 단어장 인쇄</button>' +
      "</div>" +
      '<div id="reviewArea" style="margin-top:10px">' + reviewCardHTML() + "</div>" +
      '<div id="vocabList" class="' + (meState.hideMean ? "vocab-hidden" : "") + '" style="margin-top:8px">' + vocabAll + "</div>" +
      "</div>" +

      '<div class="section-title"><h2>⭐ 북마크한 구절</h2><small>' + state.bookmarks.length + "개</small></div>" +
      '<div class="card">' + bmHtml + "</div>" +

      '<div class="section-title"><h2>📝 내 메모</h2><small>' + memoKeys.length + "개</small></div>" +
      '<div class="card">' + memoHtml + "</div>" +

      '<div class="section-title"><h2>⚙️ 설정</h2></div>' +
      '<div class="card">' +
      '<div class="setting-row"><div><span class="s-label">글씨 크기</span><span class="s-desc">본문 글씨를 키우거나 줄여요</span></div>' +
      '<div class="rc-row"><button type="button" class="icon-btn" data-act="fontDn">A−</button><span class="fs-val">' + state.prefs.font + 'px</span><button type="button" class="icon-btn" data-act="fontUp">A+</button></div></div>' +
      '<div class="setting-row"><div><span class="s-label">듣기 속도</span><span class="s-desc">0.6x ~ 1.2x (기본 0.85x)</span></div><div class="chip-row">' + rateChips + "</div></div>" +
      '<div class="setting-row"><div><span class="s-label">중국어 병음 표시</span><span class="s-desc">중국어 본문 위에 병음을 띄워요</span></div>' +
      '<button type="button" class="btn btn-sm' + (state.prefs.pinyin ? " is-on" : "") + '" data-act="pinyinToggle">' + (state.prefs.pinyin ? "ON" : "OFF") + "</button></div>" +
      '<div class="setting-row"><div><span class="s-label">넓은 화면 3열 병렬</span><span class="s-desc">태블릿·PC(가로 760px 이상)에서 언어를 가로로 나란히</span></div>' +
      '<button type="button" class="btn btn-sm' + (state.prefs.cols ? " is-on" : "") + '" data-act="colsToggle">' + (state.prefs.cols ? "ON" : "OFF") + "</button></div>" +
      '<div class="setting-row"><div><span class="s-label">음성 엔진 상태</span><span class="s-desc">' + esc(TTS.describe()) + "</span></div></div>" +
      '<div class="setting-row"><div><span class="s-label">데이터 초기화</span><span class="s-desc">XP·출석·북마크·메모·단어장을 모두 지워요</span></div>' +
      '<button type="button" class="btn btn-sm" data-act="resetData" style="color:#b91c1c;border-color:#fecaca">초기화</button></div>' +
      "</div>" +

      '<div class="section-title"><h2>📖 역본 · 사전 출처</h2><small>퍼블릭 도메인</small></div>' +
      '<div class="card sources">' +
      "<p><b>한글 — " + esc(src.ko.name) + " (" + esc(src.ko.code) + "·" + src.ko.year + ")</b><br>" + esc(src.ko.license) + " · " + esc(src.ko.source) + " · 31,103절</p>" +
      "<p><b>English — " + esc(src.en.name) + " (" + esc(src.en.code) + "·" + src.en.year + ")</b><br>" + esc(src.en.license) + " · " + esc(src.en.source) + " · 31,098절 (비평본이라 몇 절은 개역한글과 번호가 달라요 — 없는 절은 ‘이 절은 WEB에 없어요’로 표시)</p>" +
      "<p><b>中文 — " + esc(src.zh.name) + " (" + esc(src.zh.code) + "·" + src.zh.year + ")</b><br>" + esc(src.zh.license) + " · " + esc(src.zh.source) + " · 31,103절</p>" +
      "<p><b>내장 사전</b> — 영어 " + (DICT_EN ? DICT_EN.meta.words : 0) + "표제어 + 활용형 " + (DICT_EN ? DICT_EN.meta.forms : 0) + "개 · 숙어 " + (DICT_EN ? DICT_EN.meta.phrases : 0) + "개 (WEB 본문 토큰 " + (covEn ? covEn.pct : 0) + "% 커버) / 중국어 " + (DICT_ZH ? DICT_ZH.meta.words : 0) + "단어 · 성구 " + (DICT_ZH ? DICT_ZH.meta.phrases : 0) + "개 · 병음 " + (DICT_ZH ? DICT_ZH.meta.pinyinChars : 0) + "자 전체 (和合本 한자 " + (covZh ? covZh.pct : 0) + "% 단어 일치). 사전에 없는 단어는 발음·직접 메모·네이버 사전으로 이어드려요.</p>" +
      "<p><b>병음표</b> — mozillazg/pinyin-data (MIT). 문맥에 따라 읽는 법이 다른 다음자는 기본 독음 기준이라 단어 단위 사전 병음을 우선해요.</p>" +
      "</div>" + footerHTML() + "</section>";

    var rvBtn = $("#vocabReviewBtn");
    if (rvBtn) rvBtn.addEventListener("click", function () { startReview(); });
  }

  function startReview() {
    var list = state.vocab.slice();
    if (meState.vocabFilter !== "all") list = list.filter(function (v) { return v.lang === meState.vocabFilter; });
    if (!list.length) { toast("복습할 단어가 없어요"); return; }
    meState.review = { list: shuffle(list), idx: 0, show: false };
    updateReviewArea();
  }
  function updateReviewArea() {
    var area = $("#reviewArea"); if (area) area.innerHTML = reviewCardHTML();
  }
  function reviewShift(known) {
    var rv = meState.review; if (!rv) return;
    var v = rv.list[rv.idx]; if (!v) return;
    var t = todayKey();
    var found = findVocab(v.lang, v.word);
    if (found) {
      if (known) {
        found.box = Math.min((found.box || 0) + 1, SRS_DAYS.length);
        found.due = addDays(t, SRS_DAYS[Math.min(found.box - 1, SRS_DAYS.length - 1)]);
        addXp(1);
      } else { found.box = 0; found.due = t; }
      save();
    }
    rv.idx++; rv.show = false;
    updateReviewArea();
  }

  /* ---------- 메모 모달 ---------- */
  function openMemoDialog(b, c, v) {
    var cur = getMemo(b, c, v);
    openModal('<h3>📝 메모 — ' + esc(refKo(b, c, v)) + '</h3>' +
      '<p class="modal-sub">' + esc(refEn(b, c, v)) + " · " + esc(refZh(b, c, v)) + "</p>" +
      '<div class="modal-body"><textarea id="memoInput" placeholder="이 절에서 느낀 점, 외우고 싶은 표현을 적어 보세요.">' + esc(cur) + "</textarea></div>" +
      '<div class="modal-acts"><button type="button" class="btn btn-primary" data-act="memoSave" data-b="' + b + '" data-c="' + c + '" data-v="' + v + '">저장</button>' +
      '<button type="button" class="btn" data-act="modalClose">취소</button></div>');
    var ta = $("#memoInput"); if (ta) setTimeout(function () { ta.focus(); }, 50);
  }

  /* ---------- A4 인쇄 ---------- */
  function buildBiblePrintSheet(b, c, from, to, opts) {
    opts = opts || {};
    var k = bk(b);
    var on = state.prefs.langs;
    var vis = LANGS.filter(function (l) { return on[l]; });
    if (!vis.length) vis = ["ko", "en", "zh"];
    var chapters = chapterFor(b, c);
    var trans = INDEX.translations;
    var head = '<div class="ps-head"><div class="ps-brand">📖 킹성경 · 한·영·중 3개 국어 학습지</div>' +
      (opts.name === false ? "" : '<div class="ps-name">이름: _______________ &nbsp; 날짜: ' + dateKey(new Date()).replace(/-/g, ". ") + ".</div>") + "</div>";
    var title = esc(k.ko + " " + c + "장 " + (from === to ? from : from + "–" + to) + "절");
    var sub = esc(k.en + " " + c + ":" + from + (from === to ? "" : "–" + to) + " · " + k.zh + " " + c + ":" + from + (from === to ? "" : "–" + to));
    var html = head + '<h1 class="ps-title">' + title + '</h1><p class="ps-sub">' + sub + "</p>";

    if (opts.table !== false) {
      html += '<div class="ps-section">📖 3개 국어 병렬 본문</div>';
      html += '<table class="ps-table"><colgroup><col style="width:6mm">' + vis.map(function () { return "<col>"; }).join("") + "</colgroup><thead><tr><th>절</th>";
      vis.forEach(function (l) {
        html += "<th>" + esc(l === "ko" ? "한글 · 개역한글" : l === "en" ? "English · WEB" : "中文 · 和合本") + "</th>";
      });
      html += "</tr></thead><tbody>";
      for (var v = from; v <= to; v++) {
        html += '<tr><td class="ps-v">' + v + "</td>";
        vis.forEach(function (l) {
          var tx = chapters[l][v - 1];
          html += '<td class="' + (l === "ko" ? "ps-ko" : "") + '" lang="' + LANG_TAG[l] + '">' + (tx ? esc(tx) : "—") + "</td>";
        });
        html += "</tr>";
      }
      html += "</tbody></table>";
    }

    if (opts.write !== false) {
      html += '<div class="ps-section">✍ 따라 쓰기 (보고 그대로 써 보세요)</div><div class="ps-write">';
      for (var v2 = from; v2 <= to; v2++) {
        html += '<div class="ps-witem"><div class="ps-wref">' + v2 + "절</div>";
        vis.forEach(function (l) {
          var tx = chapters[l][v2 - 1];
          if (!tx) return;
          html += '<div class="ps-wline ps-wtraced" lang="' + LANG_TAG[l] + '"><span class="ps-ltag">' + (l === "ko" ? "한" : l === "en" ? "EN" : "中") + '</span><span class="ps-trace">' + esc(tx) + "</span></div>";
          html += '<div class="ps-wline ps-blank" lang="' + LANG_TAG[l] + '"><span class="ps-ltag">' + (l === "ko" ? "한" : l === "en" ? "EN" : "中") + "</span></div>";
        });
        html += "</div>";
      }
      html += "</div>";
    }
    html += '<div class="ps-foot">역본: 개역한글판(KRV·1961, 퍼블릭 도메인) · World English Bible(WEB, 퍼블릭 도메인) · 和合本(CUV·1919 간체, 퍼블릭 도메인) · 데이터: thiagobodruk/bible, midvash/bible-data, bible-cuv-dataset(CC BY 4.0) · 킹성경</div>';
    $("#printSheet").innerHTML = html;
  }

  function openPrintDialog(b, c, startV) {
    loadBookAll(b).then(function () {
      var k = bk(b);
      var maxV = chapterUnionMax(b, c);
      var from = clamp(startV || 1, 1, maxV);
      var to = Math.min(maxV, from + 2);
      var fromOpts = "", toOpts = "";
      for (var i = 1; i <= maxV; i++) fromOpts += '<option value="' + i + '"' + (i === from ? " selected" : "") + ">" + i + "</option>";
      for (var j = 1; j <= maxV; j++) toOpts += '<option value="' + j + '"' + (j === to ? " selected" : "") + ">" + j + "</option>";
      openModal("<h3>🖨 A4 3개 국어 학습지</h3>" +
        '<p class="modal-sub">' + esc(refKo(b, c)) + " · " + esc(k.en) + " " + c + " · " + esc(k.zh) + " " + c + "</p>" +
        '<div class="modal-body">' +
        '<div class="form-row"><label for="prFrom">절 범위</label><select id="prFrom" class="sel">' + fromOpts + '</select> ~ <select id="prTo" class="sel">' + toOpts + "</select></div>" +
        '<label class="check-row"><input type="checkbox" id="prTable" checked> 3개 국어 병렬 본문 표</label>' +
        '<label class="check-row"><input type="checkbox" id="prWrite" checked> 따라 쓰기 줄 (읽기·쓰기)</label>' +
        '<label class="check-row"><input type="checkbox" id="prName" checked> 이름 · 날짜 칸</label>' +
        '<p class="hint">A4 1쪽에는 3~4절이 알맞아요. 절을 더 고르면 다음 쪽으로 넘어갈 수 있어요. 인쇄 창에서 ‘PDF로 저장’을 고르면 파일로도 남길 수 있어요.</p>' +
        "</div>" +
        '<div class="modal-acts"><button type="button" class="btn btn-primary" data-act="prGo" data-b="' + b + '" data-c="' + c + '">🖨 인쇄 / PDF 저장</button>' +
        '<button type="button" class="btn" data-act="modalClose">닫기</button></div>');
    });
  }

  function buildVocabPrintSheet() {
    var list = state.vocab.slice();
    if (!list.length) { toast("인쇄할 단어가 없어요. 단어를 먼저 저장해 주세요."); return false; }
    var rows = "";
    list.forEach(function (v, i) {
      var ph = (v.phrases || []).map(function (p) { return p.p + " — " + p.ko; }).join(" · ");
      rows += '<tr><td class="ps-no">' + (i + 1) + '</td><td class="ps-word">' + esc(v.word) + '</td><td class="ps-py">' + esc(v.pinyin || "") + "</td><td class=\"ps-mean\">" + esc(v.ko || v.memo || "") +
        '</td><td class="ps-ph">' + esc(ph) + '</td><td class="ps-wr"></td></tr>';
    });
    $("#printSheet").innerHTML =
      '<div class="ps-head"><div class="ps-brand">📖 킹성경 · 내 단어장</div><div class="ps-name">이름: _______________ &nbsp; 날짜: ' + dateKey(new Date()).replace(/-/g, ". ") + ".</div></div>" +
      '<h1 class="ps-title">내 단어장 (' + list.length + "개)</h1>" +
      '<p class="ps-sub">단어 · 병음 · 뜻 · 숙어/표현을 보고 오른쪽 칸에 따라 써 보세요.</p>' +
      '<div class="ps-section">📒 단어 목록</div>' +
      '<table class="ps-table ps-vocab"><colgroup><col style="width:6mm"><col style="width:27mm"><col style="width:22mm"><col style="width:46mm"><col style="width:48mm"><col></colgroup>' +
      "<thead><tr><th>#</th><th>단어</th><th>병음</th><th>뜻</th><th>숙어 · 표현</th><th>따라 쓰기</th></tr></thead><tbody>" + rows + "</tbody></table>" +
      '<div class="ps-foot">킹성경 내장 사전 · ' + dateKey(new Date()) + " 저장 기준 · 단어 " + list.length + "개</div>";
    return true;
  }

  function printSheetNow() {
    setTimeout(function () { try { window.print(); } catch (e) { /* ignore */ } }, 80);
  }

  /* ---------- 클릭 처리 (data-act 위임) ---------- */
  function fontStep(delta) {
    state.prefs.font = clamp((state.prefs.font || 17) + delta, 14, 24);
    save(); applyPrefs();
    var v = $("#fsVal"); if (v) v.textContent = state.prefs.font + "px";
    $all(".fs-val").forEach(function (el) { el.textContent = state.prefs.font + "px"; });
  }
  function toggleLang(l) {
    var on = state.prefs.langs;
    var count = LANGS.filter(function (x) { return on[x]; }).length;
    if (on[l] && count <= 1) { toast("적어도 한 개 언어는 보여야 해요"); return; }
    on[l] = !on[l]; save();
    if (currentView === "read") renderRoute();
    else if (currentView === "me") renderMe();
  }

  function handleAct(act, el, e) {
    var v, b, c, lang, id;
    switch (act) {
      /* 읽기 */
      case "langToggle": toggleLang(el.getAttribute("data-lang")); break;
      case "pinyinToggle":
        state.prefs.pinyin = !state.prefs.pinyin; save(); applyPrefs();
        toast(state.prefs.pinyin ? "중국어 병음 표시 ON" : "중국어 병음 표시 OFF");
        if (currentView === "read") renderRoute(); else if (currentView === "me") renderMe();
        break;
      case "colsToggle":
        state.prefs.cols = !state.prefs.cols; save();
        if (currentView === "read") renderRoute(); else if (currentView === "me") renderMe();
        break;
      case "fontDn": fontStep(-1); break;
      case "fontUp": fontStep(1); break;
      case "spk":
        v = Number(el.getAttribute("data-v")); lang = el.getAttribute("data-lang");
        var row = el.closest(".v-row");
        if (row) row.classList.add("is-speaking");
        speakOnce(verseText(route.b, route.c, v, lang), lang);
        break;
      case "playFrom":
        v = Number(el.getAttribute("data-v"));
        startPlayback(route.b, route.c, v);
        toast(refKo(route.b, route.c, v) + "부터 들어요 — 아래 미니 플레이어로 조작할 수 있어요");
        break;
      case "playChapter":
        startPlayback(route.b, route.c, 1);
        toast(refKo(route.b, route.c) + " 처음부터 들어요");
        break;
      case "bm":
        v = Number(el.getAttribute("data-v"));
        var added = toggleBookmark(route.b, route.c, v);
        toast(added ? "★ 북마크에 저장했어요" : "북마크에서 뺐어요");
        if (currentView === "read") { el.classList.toggle("is-on", added); el.textContent = added ? "★ 저장됨" : "☆ 북마크"; }
        break;
      case "memo":
        v = Number(el.getAttribute("data-v"));
        openMemoDialog(route.b, route.c, v);
        break;
      case "readPrev": readPrevChapter(); break;
      case "readNext": readNextChapter(); break;
      case "openPrint": openPrintDialog(route.b, route.c, (route.v || 1)); break;

      /* 오늘 */
      case "todayPlay": todayPlay(true); break;
      case "todayBm":
        var tf = todayFeatured();
        toggleBookmark(tf.b, tf.c, tf.v, { ko: tf.ko, en: tf.en, zh: tf.zh });
        renderToday();
        break;
      case "todayRead":
        var tf2 = todayFeatured(); go("read", tf2.b, tf2.c, tf2.v); break;
      case "todayPrint":
        var tf3 = todayFeatured(); openPrintDialog(tf3.b, tf3.c, tf3.v); break;
      case "missionQuiz": go("quiz"); break;
      case "featTag": featFilter = el.getAttribute("data-tag"); renderToday(); break;
      case "featToggle":
        var fx = el.closest(".feat"); if (fx) fx.classList.toggle("is-open"); break;
      case "featPlay":
        var f1 = FEAT[Number(el.getAttribute("data-fi"))]; startPlayback(f1.b, f1.c, f1.v); toast("🎧 " + refKo(f1.b, f1.c, f1.v)); break;
      case "featBm":
        var f2 = FEAT[Number(el.getAttribute("data-fi"))];
        var a2 = toggleBookmark(f2.b, f2.c, f2.v, { ko: f2.ko, en: f2.en, zh: f2.zh });
        toast(a2 ? "★ 북마크에 저장했어요" : "북마크에서 뺐어요");
        renderToday(); break;
      case "featRead":
        var f3 = FEAT[Number(el.getAttribute("data-fi"))]; go("read", f3.b, f3.c, f3.v); break;
      case "featPrint":
        var f4 = FEAT[Number(el.getAttribute("data-fi"))]; openPrintDialog(f4.b, f4.c, f4.v); break;

      /* 듣기 화면 */
      case "lnPlay": togglePlay(); break;
      case "lnPrev": prevVerseManual(); break;
      case "lnNext": nextVerseManual(); break;
      case "lnStop": stopPlayback(); break;
      case "lnStart":
        var lb = $("#lnBook"), lc = $("#lnChapter"), lv = $("#lnVerse");
        var bb = lb ? Number(lb.value) : state.lastRead.b, cc = lc ? Number(lc.value) : state.lastRead.c, vv = lv ? Number(lv.value) : 1;
        startPlayback(bb, cc, vv);
        toast(refKo(bb, cc, vv) + "부터 들어요");
        break;
      case "lnRepeat":
        state.prefs.repeat = Number(el.getAttribute("data-v")); save();
        player.rep = 0; toast("절별 반복: " + (Number(state.prefs.repeat) === 0 ? "무한 반복" : state.prefs.repeat + "회"));
        renderListen(); break;
      case "lnGap":
        state.prefs.gap = Number(el.getAttribute("data-v")); save();
        toast("따라 말하기 간격: " + state.prefs.gap + "초"); renderListen(); break;
      case "lnRate":
        state.prefs.rate = Number(el.getAttribute("data-v")); save();
        toast("듣기 속도 " + state.prefs.rate + "x");
        if (currentView === "listen") renderListen(); else if (currentView === "me") renderMe();
        break;
      case "lnAutoNext":
        state.prefs.autoNext = !state.prefs.autoNext; save();
        toast("다음 장 자동 이어듣기 " + (state.prefs.autoNext ? "ON" : "OFF")); renderListen(); break;
      case "lnAutoScroll":
        state.prefs.autoScroll = !state.prefs.autoScroll; save();
        toast("재생 중인 절 자동 스크롤 " + (state.prefs.autoScroll ? "ON" : "OFF")); renderListen(); break;
      case "lnSleep":
        armSleep(Number(el.getAttribute("data-v")));
        var sm = Number(el.getAttribute("data-v"));
        toast(sm === 0 ? "수면 타이머 꺼짐" : sm === -1 ? "이 장 끝에서 멈춰요" : "수면 타이머 " + sm + "분");
        renderListen(); break;

      /* 암송 */
      case "qzLang": quizSetup.lang = el.getAttribute("data-lang"); renderQuiz(); break;
      case "qzStart": startQuizFromSelection(); break;
      case "qzPick": quizPick(el.getAttribute("data-id")); break;
      case "qzSlot": quizSlot(Number(el.getAttribute("data-slot"))); break;
      case "qzReveal": quizReveal(); break;
      case "qzListen": if (quiz) speakOnce(quiz.text, quiz.lang); break;
      case "qzRead": if (quiz) go("read", quiz.f.b, quiz.f.c, quiz.f.v); break;
      case "qzNext":
        var cur = quiz ? quiz.f : null;
        var pool = FEAT.filter(function (x) { return !cur || !(x.b === cur.b && x.c === cur.c && x.v === cur.v); });
        var nf = pool[Math.floor(Math.random() * pool.length)] || todayFeatured();
        quizSetup.ref = "idx:" + FEAT.indexOf(nf);
        buildQuiz(nf, quizSetup.lang);
        renderQuiz(); break;

      /* 검색 */
      case "searchLang":
        searchState.lang = el.getAttribute("data-lang"); searchState.results = null; searchState.q = "";
        renderSearch(); break;
      case "searchJump":
        var jb2 = $("#jumpBook"), jc2 = $("#jumpChapter"), jv2 = $("#jumpVerse");
        go("read", jb2 ? Number(jb2.value) : state.lastRead.b, jc2 ? Number(jc2.value) : 1, jv2 ? Number(jv2.value) : null);
        break;
      case "openRes":
        go("read", Number(el.getAttribute("data-b")), Number(el.getAttribute("data-c")), Number(el.getAttribute("data-v")));
        break;

      /* 기록/단어장 */
      case "vocabFilter": meState.vocabFilter = el.getAttribute("data-v"); renderMe(); break;
      case "vocabHide": meState.hideMean = !meState.hideMean; renderMe(); break;
      case "vocabReview": startReview(); break;
      case "vocabPrint":
        if (buildVocabPrintSheet()) { closeModal(); printSheetNow(); }
        break;
      case "vocabDel": removeVocab(el.getAttribute("data-id")); toast("단어장에서 뺐어요"); renderMe(); break;
      case "vocabGo":
        id = el.getAttribute("data-id");
        for (var vi = 0; vi < state.vocab.length; vi++) if (state.vocab[vi].id === id) { var vv2 = state.vocab[vi]; if (vv2.ref) go("read", vv2.ref.b, vv2.ref.c, vv2.ref.v); }
        break;
      case "vocabSpeak":
        id = el.getAttribute("data-id");
        for (var vi2 = 0; vi2 < state.vocab.length; vi2++) if (state.vocab[vi2].id === id) { speakOnce(state.vocab[vi2].word, state.vocab[vi2].lang); }
        break;
      case "vcShow":
        if (meState.review) { meState.review.show = true; updateReviewArea(); } break;
      case "vcKnow": reviewShift(true); break;
      case "vcAgain": reviewShift(false); break;
      case "vcSpeak":
        if (meState.review) { var cv = meState.review.list[meState.review.idx]; if (cv) speakOnce(cv.word, cv.lang); } break;
      case "vcEnd": meState.review = null; updateReviewArea(); break;

      case "openBm": go("read", Number(el.getAttribute("data-b")), Number(el.getAttribute("data-c")), Number(el.getAttribute("data-v"))); break;
      case "bmDel":
        state.bookmarks.splice(Number(el.getAttribute("data-i")), 1); save(); renderMe(); toast("북마크에서 뺐어요"); break;
      case "bmPrint":
        openPrintDialog(Number(el.getAttribute("data-b")), Number(el.getAttribute("data-c")), Number(el.getAttribute("data-v"))); break;
      case "memoEdit":
        openMemoDialog(Number(el.getAttribute("data-b")), Number(el.getAttribute("data-c")), Number(el.getAttribute("data-v"))); break;
      case "memoDel":
        delete state.memos[el.getAttribute("data-k")]; save(); renderMe(); toast("메모를 지웠어요"); break;
      case "memoSave":
        var ta = $("#memoInput");
        saveMemo(Number(el.getAttribute("data-b")), Number(el.getAttribute("data-c")), Number(el.getAttribute("data-v")), ta ? ta.value : "");
        closeModal(); toast("메모를 저장했어요");
        if (currentView === "read") renderRoute(); else if (currentView === "me") renderMe();
        break;
      case "modalClose": closeModal(); break;

      case "prGo":
        var pFrom = Number($("#prFrom").value), pTo = Number($("#prTo").value);
        if (pTo < pFrom) { var tt = pFrom; pFrom = pTo; pTo = tt; }
        buildBiblePrintSheet(Number(el.getAttribute("data-b")), Number(el.getAttribute("data-c")), pFrom, pTo, {
          table: $("#prTable") ? $("#prTable").checked : true,
          write: $("#prWrite") ? $("#prWrite").checked : true,
          name: $("#prName") ? $("#prName").checked : true
        });
        closeModal();
        printSheetNow();
        break;
      case "resetData":
        openModal("<h3>모든 기록을 지울까요?</h3><p class=\"modal-sub\">XP·출석·북마크·메모·내 단어장이 이 기기에서 사라져요.</p>" +
          '<div class="modal-acts"><button type="button" class="btn" data-act="modalClose">취소</button>' +
          '<button type="button" class="btn btn-primary" data-act="resetConfirm" style="background:#b91c1c">지우기</button></div>');
        break;
      case "resetConfirm":
        try { localStorage.removeItem(STORE_KEY); } catch (err) { /* ignore */ }
        state = defaults(); applyPrefs(); closeModal(); renderTopbar(); renderMe(); toast("기록을 모두 지웠어요");
        break;
    }
  }

  function onClick(e) {
    var tok = e.target.closest ? e.target.closest(".w-tok") : null;
    if (tok && main.contains(tok)) { handleWordTap(tok); return; }
    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (el) { handleAct(el.getAttribute("data-act"), el, e); return; }
  }
  function onKey(e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var tok = e.target.closest ? e.target.closest(".w-tok") : null;
    if (tok && main.contains(tok)) { e.preventDefault(); handleWordTap(tok); }
  }

  function bindGlobalEvents() {
    main.addEventListener("click", onClick);
    main.addEventListener("keydown", onKey);

    var bar = $("#playerBar");
    if (bar) {
      $("#pbToggle").addEventListener("click", function () { wakeSpeech(); togglePlay(); });
      $("#pbPrev").addEventListener("click", function () { prevVerseManual(); });
      $("#pbNext").addEventListener("click", function () { nextVerseManual(); });
      $("#pbStop").addEventListener("click", function () { stopPlayback(); });
      $("#pbOpen").addEventListener("click", function () { go("listen"); });
    }
    var sheet = $("#sheetRoot");
    if (sheet) {
      sheet.addEventListener("click", function (e) {
        if (e.target === sheet) { closeSheet(); return; }
        var el = e.target.closest ? e.target.closest("[data-wsact]") : null;
        if (el) handleSheetAct(el.getAttribute("data-wsact"));
      });
    }
    var modal = $("#modalRoot");
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) { closeModal(); return; }
        var el = e.target.closest ? e.target.closest("[data-act]") : null;
        if (el) handleAct(el.getAttribute("data-act"), el, e);
      });
    }
    window.addEventListener("hashchange", onHashChange);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeSheet(); closeModal(); } });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && currentView === "listen") updateListenNow(); });
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    try {
      navigator.serviceWorker.register("./sw.js").catch(function () { /* ignore */ });
    } catch (e) { /* ignore */ }
  }

  function boot() {
    main = $("#main");
    loadState();
    markAttendance();
    applyPrefs();
    TTS.init();
    bindGlobalEvents();
    registerSW();
    Promise.all([
      loadJSON("data/index.json"),
      loadJSON("data/dict-en.json").catch(function () { return null; }),
      loadJSON("data/dict-zh.json").catch(function () { return null; }),
      loadJSON("data/pinyin.json").catch(function () { return null; })
    ]).then(function (res) {
      INDEX = res[0];
      DICT_EN = res[1]; DICT_ZH = res[2]; PINYIN = res[3] || {};
      if (DICT_ZH && DICT_ZH.words) {
        ZH.wordSet = DICT_ZH.words; ZH.maxLen = 1;
        Object.keys(DICT_ZH.words).forEach(function (w) { if (w.length > ZH.maxLen) ZH.maxLen = w.length; });
      }
      renderRoute();
    }).catch(function () {
      main.innerHTML = '<div class="loading">성경 데이터를 불러오지 못했어요.<br>인터넷 연결을 확인한 뒤 새로고침해 주세요.</div>';
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /* 테스트·점검용 */
  global.KingBible = {
    get state() { return state; },
    get quiz() { return quiz; },
    get index() { return INDEX; },
    get dicts() { return { en: DICT_EN, zh: DICT_ZH, pinyin: PINYIN }; },
    player: player,
    go: go,
    lookupEn: lookupEn,
    tokenizeZh: tokenizeZh,
    tokenPinyin: tokenPinyin,
    phrasesForEn: phrasesForEn,
    phrasesForZh: phrasesForZh,
    openWordSheet: openWordSheet,
    startPlayback: startPlayback,
    stopPlayback: stopPlayback,
    togglePlay: togglePlay,
    armSleep: armSleep,
    buildBiblePrintSheet: buildBiblePrintSheet,
    buildVocabPrintSheet: buildVocabPrintSheet,
    runSearch: runSearch,
    openPrintDialog: openPrintDialog,
    quizPick: quizPick,
    quizSlot: quizSlot,
    checkQuiz: checkQuiz,
    FEAT: FEAT,
    ORDERS: ORDERS
  };
})(typeof window !== "undefined" ? window : this);
