/* 킹링고 — 학습 상태 저장고 (localStorage)
 * 스트릭, XP, 수업 완료, 외운 문장, 설정을 보관합니다.
 */
(function (global) {
  "use strict";

  var KEY = "kinglingo.state.v1";
  var D = global.KING_DATA;
  var C = global.KingCore;
  var state = null;

  function defaults() {
    return {
      version: 1,
      lang: "en",
      xp: 0,
      streak: { count: 0, best: 0, last: null },
      progress: {},
      mastered: {},
      daily: {},
      exams: {},
      wrong: {},
      sip: { items: {}, graduated: 0 },
      library: {},
      prefs: { sound: true, slow: false, installDismissed: false, readerRate: 0.9, readerKo: false, track: "daily", rpMode: "instant" },
      words: { mastered: {}, starred: {} },
      chain: {},
      pron: {},
      missions: {},
      challenge: { target: 0, start: null },
      shadow: { total: 0, last: null, days: {} },
      dict: {},
      native: { seen: {} },
      soritune: { listen: {}, block: {}, ear: { best: 0, tries: 0, at: null } },
      roleplay: { runs: {}, corrected: [], last: null },
      output: { topics: {}, diary: [], speech: { total: 0, last: null } },
      bible: { verses: {}, stones: 0 },
      biz: {},
      baegot: { scenes: {} },
      grammar: { items: {}, structures: {}, mri: { last: null, history: [] }, habit: { totalMs: 0, solveMs: 0, solveCount: 0, gapMs: 0, gapCount: 0, hints: 0, attempts: 0, correct: 0, lastItemStartAt: null, lastItemEndAt: null, daily: {}, lastAt: null } },
      tutor: { turns: 0, sessions: 0, log: [], tutors: {}, prefs: { tone: "balanced", ko: true } },
      kessam: { items: {}, pairs: {} },
      two: { last: null, notes: 0 },
      nodetour: { maps: {} },
      egg: {
        stories: {}, chant: { plays: 0, lines: 0 },
        expand: { tries: 0, good: 0, saved: 0 },
        phonics: { sets: {} },
        pictures: { seen: {}, quiz: { tries: 0, best: 0, at: null } }
      },
      ringle: {
        reports: [],
        prefs: { mode: "both" },
        briefs: {},
        speak: { runs: 0, done: 0, wrong: {}, last: null, bestStreak: 0 }
      },
      chosen: {
        topics: {},
        essays: []
      },
      jeongijo: {
        reviews: { runs: 0, best: 0, last: null, sets: {} },
        clinic: { tries: 0, cleared: {} },
        points: 0,
        history: []
      },
      noesegim: {
        cards: { seen: {} },
        match: { tries: 0, best: 0, last: null },
        wave: { tries: 0, best: 0, last: null },
        engine: { learned: {}, quiz: { tries: 0, right: 0 } }
      },
      speak26: {
        todayKey: null, todaySpoken: 0, totalSpoken: 0, history: {},
        silent: false,
        drills: {},
        custom: [], customSeq: 0,
        quest: { tries: 0, best: 0, last: null, sets: {} },
        refresher: { runs: 0, last: null, packs: {} }
      },
      podo27: {
        lang: "ja",
        course: { ja: null, en: null },
        prepMode: "8",
        prep: {},
        last: null,
        history: [],
        srs: {},
        srsOrder: [],
        stats: { sessions: 0, turns: 0, ok: 0, fixed: 0, ko: 0, quizRight: 0, quizWrong: 0 }
      },
      elea28: {
        level: "a0-beginner",
        progress: {},
        activity: { listening: 0, speaking: 0, reading: 0, writing: 0, voca: 0, grammar: 0 },
        monthly: {},
        history: [],
        assigned: null,
        baseline: null,
        tutor: { sessions: 0, turns: 0, corrected: 0, spoken: 0 },
        stats: { mappings: 0, writings: 0, supplements: 0 }
      },
      crew29: {
        startDate: null,
        sets: {},
        kinds: {},
        patterns: {},
        emotion: {},
        smalltalk: {},
        streak: { count: 0, best: 0, last: null },
        history: [],
        stats: { sets: 0, patterns: 0, emotion: 0, smalltalk: 0 }
      },
      steady31: {
        track: "en",
        tracks: {
          en: { startDate: null, done: {}, sentences: {}, shadow: {}, reviews: {}, history: [] },
          ja: { startDate: null, done: {}, sentences: {}, shadow: {}, reviews: {}, history: [] },
          zh: { startDate: null, done: {}, sentences: {}, shadow: {}, reviews: {}, history: [] },
          es: { startDate: null, done: {}, sentences: {}, shadow: {}, reviews: {}, history: [] }
        }
      },
      ewa32: {
        reader: { last: null, read: {} },
        wordbook: { list: {}, order: [] },
        wordcraft: { best: 0, plays: 0, solved: 0 },
        memento: {
          easy: { bestMoves: 0, bestSeconds: 0, plays: 0 },
          hard: { bestMoves: 0, bestSeconds: 0, plays: 0 }
        },
        cinema: { sets: {} },
        taps: {}
      },
      april32: {
        ctp: { last: null, topics: {} },
        phonics: { heard: {}, blended: {}, quiz: { tries: 0, right: 0, best: 0 }, done: {} },
        chunks: { level: "spring", done: {} },
        notes: { docs: {}, done: {} }
      },
      realdeal33: {
        activeTopic: null,
        last: null,
        stories: {},
        roadmap: { z1: {}, s1: {}, s2: {} }
      },
      schedule33: {
        checks: {},
        lastTrack: null,
        lastAt: null
      },
      malhae34: {
        level: 8,
        vocabTest: null,
        vocabHistory: [],
        cloze: { asked: 0, right: 0, lastAt: null },
        wordquiz: { asked: 0, right: 0, runs: 0, tags: {}, lastAt: null }
      },
      nexple35: {
        stage: null,
        goal: null,
        at: null,
        history: []
      },
      createdAt: C.dateKey()
    };
  }

  function isObj(v) {
    return v && typeof v === "object" && !Array.isArray(v);
  }

  function normalize(st) {
    var d = defaults();
    if (!isObj(st)) st = d;
    if (!D.courses[st.lang]) st.lang = d.lang;
    if (typeof st.xp !== "number" || !isFinite(st.xp) || st.xp < 0) st.xp = 0;
    st.xp = Math.floor(st.xp);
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
    if (typeof st.prefs.installDismissed !== "boolean") st.prefs.installDismissed = false;
    var rate = Number(st.prefs.readerRate);
    st.prefs.readerRate = isFinite(rate) && rate >= 0.5 && rate <= 1.5 ? rate : 0.9;
    if (typeof st.prefs.readerKo !== "boolean") st.prefs.readerKo = false;
    var tracks = global.KING_TRACKS || [];
    var trackOk = !tracks.length || tracks.some(function (t) { return t.id === st.prefs.track; });
    if (!trackOk) st.prefs.track = "daily";
    if (st.prefs.rpMode !== "echo" && st.prefs.rpMode !== "instant") st.prefs.rpMode = "instant";
    st.exams = normalizeExams(st.exams);
    st.wrong = normalizeWrong(st.wrong);
    st.sip = normalizeSip(st.sip);
    st.library = normalizeLibrary(st.library);
    st.words = normalizeWords(st.words);
    st.chain = normalizeChain(st.chain);
    st.pron = normalizePron(st.pron);
    st.missions = normalizeMissions(st.missions);
    st.challenge = normalizeChallenge(st.challenge);
    st.shadow = normalizeShadow(st.shadow);
    st.dict = normalizeDict(st.dict);
    st.native = normalizeNative(st.native);
    st.soritune = normalizeSoritune(st.soritune);
    st.roleplay = normalizeRoleplay(st.roleplay);
    st.output = normalizeOutput(st.output);
    st.bible = normalizeBible(st.bible);
    st.biz = normalizeBiz(st.biz);
    st.baegot = normalizeBaegot(st.baegot);
    st.grammar = normalizeGrammar(st.grammar);
    st.tutor = normalizeTutor(st.tutor);
    st.kessam = normalizeKessam(st.kessam);
    st.two = normalizeTwo(st.two);
    st.nodetour = normalizeNodetour(st.nodetour);
    st.egg = normalizeEgg(st.egg);
    st.ringle = normalizeRingle(st.ringle);
    st.chosen = normalizeChosen(st.chosen);
    st.jeongijo = normalizeJeongijo(st.jeongijo);
    st.noesegim = normalizeNoesegim(st.noesegim);
    st.speak26 = normalizeSpeak26(st.speak26);
    st.podo27 = normalizePodo27(st.podo27);
    st.elea28 = normalizeElea28(st.elea28);
    st.crew29 = normalizeCrew29(st.crew29);
    st.steady31 = normalizeSteady31(st.steady31);
    st.ewa32 = normalizeEwa32(st.ewa32);
    st.april32 = normalizeApril32(st.april32);
    st.realdeal33 = normalizeRealdeal33(st.realdeal33);
    st.schedule33 = normalizeSchedule33(st.schedule33);
    st.malhae34 = normalizeMalhae34(st.malhae34);
    st.nexple35 = normalizeNexple35(st.nexple35);
    Object.keys(st.daily).forEach(function (k) {
      var v = Number(st.daily[k]);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !isFinite(v) || v <= 0) delete st.daily[k];
      else st.daily[k] = Math.floor(v);
    });
    // 90일이 지난 기록은 정리합니다.
    var cutoff = C.addDays(C.dateKey(), -90);
    Object.keys(st.daily).forEach(function (k) {
      if (k < cutoff) delete st.daily[k];
    });
    return st;
  }

  function normalizeExams(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      var r = raw[k];
      if (!isObj(r)) return;
      var best = Math.floor(Number(r.best) || 0);
      var last = Math.floor(Number(r.last) || 0);
      out[k] = {
        best: C.clamp(best, 0, 100),
        last: C.clamp(last, 0, 100),
        passed: !!r.passed,
        tries: Math.max(0, Math.floor(Number(r.tries) || 0)),
        at: typeof r.at === "string" ? r.at : null
      };
    });
    return out;
  }

  function normalizeWrong(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      var w = raw[k];
      if (!isObj(w) || typeof w.sentenceId !== "string" || typeof w.unitId !== "string") return;
      out[k] = {
        key: k,
        lang: typeof w.lang === "string" ? w.lang : "en",
        unitId: w.unitId,
        unitNo: Math.max(0, Math.floor(Number(w.unitNo) || 0)),
        sentenceId: w.sentenceId,
        type: typeof w.type === "string" ? w.type : "",
        count: Math.max(1, Math.floor(Number(w.count) || 1)),
        at: typeof w.at === "string" ? w.at : null
      };
    });
    return out;
  }

  /* ---------- 간격 반복 복습 (1일 → 3일 → 7일 → 14일 → 30일) ---------- */
  var SIP_DAYS = [1, 3, 7, 14, 30];
  var DAY_MS = 86400000;
  var clockShift = 0;
  function nowMs() { return Date.now() + clockShift; }
  function shiftClock(ms) { clockShift = Number(ms) || 0; return clockShift; }
  function str(v) { return typeof v === "string" ? v : ""; }

  function normalizeSip(raw) {
    var out = { items: {}, graduated: 0 };
    if (!isObj(raw)) return out;
    out.graduated = Math.max(0, Math.floor(Number(raw.graduated) || 0));
    if (!isObj(raw.items)) return out;
    Object.keys(raw.items).forEach(function (k) {
      var w = raw.items[k];
      if (!isObj(w) || typeof w.id !== "string" || !w.id || typeof w.answer !== "string") return;
      var choices = Array.isArray(w.choices) ? w.choices.filter(function (c) { return typeof c === "string" && c; }).slice(0, 6) : [];
      if (choices.length < 2) return;
      var stage = Math.floor(Number(w.stage));
      if (!isFinite(stage) || stage < 0 || stage > 4) stage = 0;
      var nx = Number(w.nextReviewAt);
      if (!isFinite(nx) || nx <= 0) nx = nowMs();
      out.items[w.id] = {
        id: w.id,
        lang: str(w.lang) || "en",
        source: str(w.source) || "sheet",
        kind: str(w.kind) || "word",
        ask: str(w.ask),
        prompt: str(w.prompt),
        sub: str(w.sub),
        answer: w.answer,
        choices: choices,
        reading: str(w.reading),
        note: str(w.note),
        speak: str(w.speak),
        unitNo: Math.max(0, Math.floor(Number(w.unitNo) || 0)),
        at: str(w.at) || null,
        stage: stage,
        nextReviewAt: nx,
        reviews: Math.max(0, Math.floor(Number(w.reviews) || 0)),
        lapses: Math.max(0, Math.floor(Number(w.lapses) || 0))
      };
    });
    return out;
  }

  function sipItems(lang) {
    var code = lang || get().lang;
    return Object.keys(get().sip.items).map(function (k) { return get().sip.items[k]; })
      .filter(function (w) { return w.lang === code; })
      .sort(function (a, b) { return Number(a.nextReviewAt) - Number(b.nextReviewAt); });
  }

  function sipDue(lang, max) {
    var t = nowMs();
    var list = sipItems(lang).filter(function (w) { return Number(w.nextReviewAt) <= t; });
    return max ? list.slice(0, max) : list;
  }

  function sipUpcoming(lang) {
    var t = nowMs();
    return sipItems(lang).filter(function (w) { return Number(w.nextReviewAt) > t; });
  }

  /** 학습지·퀴즈에서 틀린 항목을 복습 대기열에 넣습니다. 이미 있으면 1일 차로 되돌립니다. */
  function sipAdd(item) {
    if (!item || !item.id || typeof item.answer !== "string") return null;
    var st = get();
    if (!isObj(st.sip)) st.sip = { items: {}, graduated: 0 };
    var choices = Array.isArray(item.choices) ? item.choices.filter(function (c) { return typeof c === "string" && c; }).slice(0, 6) : [];
    if (choices.length < 2) return null;
    var cur = st.sip.items[item.id];
    var next = {
      id: item.id,
      lang: str(item.lang) || st.lang,
      source: str(item.source) || "sheet",
      kind: str(item.kind) || "word",
      ask: str(item.ask),
      prompt: str(item.prompt),
      sub: str(item.sub),
      answer: item.answer,
      choices: choices,
      reading: str(item.reading),
      note: str(item.note),
      speak: str(item.speak),
      unitNo: Math.max(0, Math.floor(Number(item.unitNo) || 0)),
      at: str(item.at) || C.dateKey(),
      stage: 0,
      nextReviewAt: nowMs() + SIP_DAYS[0] * DAY_MS,
      reviews: cur ? Math.max(0, Math.floor(Number(cur.reviews) || 0)) : 0,
      lapses: cur ? Math.max(0, Math.floor(Number(cur.lapses) || 0)) : 0
    };
    st.sip.items[item.id] = next;
    save();
    return next;
  }

  function sipRemove(id) {
    var st = get();
    if (st.sip && st.sip.items && st.sip.items[id]) {
      delete st.sip.items[id];
      save();
      return true;
    }
    return false;
  }

  /** 맞으면 다음 단계(1→3→7→14→30일), 30일 단계를 맞히면 졸업. 틀리면 1일로 초기화. */
  function sipApply(id, ok) {
    var st = get();
    var item = st.sip && st.sip.items ? st.sip.items[id] : null;
    if (!item) return null;
    var stage = Math.max(0, Math.min(4, Math.floor(Number(item.stage) || 0)));
    if (ok) {
      if (stage >= 4) {
        delete st.sip.items[id];
        st.sip.graduated = Math.max(0, Math.floor(Number(st.sip.graduated) || 0)) + 1;
        save();
        return { graduated: true, stage: stage };
      }
      item.stage = stage + 1;
      item.nextReviewAt = nowMs() + SIP_DAYS[item.stage] * DAY_MS;
    } else {
      item.stage = 0;
      item.nextReviewAt = nowMs() + SIP_DAYS[0] * DAY_MS;
      item.lapses = Math.max(0, Math.floor(Number(item.lapses) || 0)) + 1;
    }
    item.reviews = Math.max(0, Math.floor(Number(item.reviews) || 0)) + 1;
    save();
    return item;
  }

  function sipGraduated() {
    return Math.max(0, Math.floor(Number(get().sip && get().sip.graduated) || 0));
  }

  function sipCount(lang) { return sipItems(lang).length; }

  /** 언어를 가리지 않고 모든 복습 항목 (다른 언어 학습지도 함께 봅니다). */
  function sipAll() {
    return Object.keys(get().sip.items).map(function (k) { return get().sip.items[k]; })
      .sort(function (a, b) { return Number(a.nextReviewAt) - Number(b.nextReviewAt); });
  }

  function sipAllDue(max) {
    var t = nowMs();
    var list = sipAll().filter(function (w) { return Number(w.nextReviewAt) <= t; });
    return max ? list.slice(0, max) : list;
  }

  function sipAllUpcoming() {
    var t = nowMs();
    return sipAll().filter(function (w) { return Number(w.nextReviewAt) > t; });
  }

  function normalizeLibrary(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      var r = raw[k];
      if (!isObj(r)) return;
      out[k] = {
        page: Math.max(0, Math.floor(Number(r.page) || 0)),
        done: !!r.done,
        quizBest: C.clamp(Math.floor(Number(r.quizBest) || 0), 0, 100),
        at: typeof r.at === "string" ? r.at : null
      };
    });
    return out;
  }

  function normalizeWords(raw) {
    var out = { mastered: {}, starred: {} };
    if (!isObj(raw)) return out;
    if (isObj(raw.mastered)) {
      Object.keys(raw.mastered).forEach(function (k) {
        if (raw.mastered[k]) out.mastered[k] = true;
      });
    }
    if (isObj(raw.starred)) {
      Object.keys(raw.starred).forEach(function (k) {
        if (raw.starred[k]) out.starred[k] = true;
      });
    }
    return out;
  }

  function normalizeChain(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      var r = raw[k];
      if (!isObj(r)) return;
      out[k] = {
        done: !!r.done,
        stages: C.clamp(Math.floor(Number(r.stages) || 0), 0, 3),
        at: typeof r.at === "string" ? r.at : null
      };
    });
    return out;
  }

  function normalizePron(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      var r = raw[k];
      if (!isObj(r)) return;
      out[k] = {
        best: C.clamp(Math.floor(Number(r.best) || 0), 0, 100),
        tries: Math.max(0, Math.floor(Number(r.tries) || 0)),
        at: typeof r.at === "string" ? r.at : null
      };
    });
    return out;
  }

  function normalizeMissions(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    var cutoff = C.addDays(C.dateKey(), -200);
    Object.keys(raw).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < cutoff) return;
      var r = raw[k];
      if (!isObj(r)) return;
      var rec = {};
      var tasks = global.KingPlan ? global.KingPlan.TASKS : [];
      tasks.forEach(function (t) {
        if (r[t.id]) rec[t.id] = true;
      });
      if (typeof r.at === "string") rec.at = r.at;
      if (typeof r.chainId === "string") rec.chainId = r.chainId;
      if (typeof r.missionId === "string") rec.missionId = r.missionId;
      out[k] = rec;
    });
    return out;
  }

  function normalizeChallenge(raw) {
    var out = { target: 0, start: null };
    if (!isObj(raw)) return out;
    var target = Math.floor(Number(raw.target) || 0);
    out.target = target === 60 || target === 100 ? target : 0;
    out.start = out.target && typeof raw.start === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.start)
      ? raw.start : null;
    if (!out.start) out.target = 0;
    return out;
  }

  function normalizeShadow(raw) {
    var out = { total: 0, last: null, days: {} };
    if (!isObj(raw)) return out;
    out.total = Math.max(0, Math.floor(Number(raw.total) || 0));
    out.last = typeof raw.last === "string" ? raw.last : null;
    if (isObj(raw.days)) {
      var cutoff = C.addDays(C.dateKey(), -200);
      Object.keys(raw.days).forEach(function (k) {
        var v = Math.floor(Number(raw.days[k]) || 0);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || v <= 0 || k < cutoff) return;
        out.days[k] = v;
      });
    }
    return out;
  }

  function normalizeDict(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      var r = raw[k];
      if (!isObj(r)) return;
      out[k] = {
        best: C.clamp(Math.floor(Number(r.best) || 0), 0, 100),
        tries: Math.max(0, Math.floor(Number(r.tries) || 0)),
        at: typeof r.at === "string" ? r.at : null
      };
    });
    return out;
  }

  function normalizeNative(raw) {
    var out = { seen: {} };
    if (!isObj(raw) || !isObj(raw.seen)) return out;
    Object.keys(raw.seen).forEach(function (k) {
      if (raw.seen[k]) out.seen[k] = true;
    });
    return out;
  }

  /* ---------- 소리튠 (블라인드 리스닝 · 소리블록 · 음소 퀴즈) ---------- */
  function normalizeSoritune(raw) {
    var out = { listen: {}, block: {}, ear: { best: 0, tries: 0, at: null } };
    if (!isObj(raw)) return out;
    if (isObj(raw.listen)) {
      Object.keys(raw.listen).forEach(function (k) {
        var r = raw.listen[k];
        if (!isObj(r)) return;
        out.listen[k] = {
          plays: Math.max(0, Math.floor(Number(r.plays) || 0)),
          revealed: !!r.revealed,
          again: Math.max(0, Math.floor(Number(r.again) || 0)),
          done: !!r.done,
          at: typeof r.at === "string" ? r.at : null
        };
      });
    }
    if (isObj(raw.block)) {
      Object.keys(raw.block).forEach(function (k) {
        var r = raw.block[k];
        if (!isObj(r)) return;
        out.block[k] = {
          plays: Math.max(0, Math.floor(Number(r.plays) || 0)),
          done: !!r.done,
          at: typeof r.at === "string" ? r.at : null
        };
      });
    }
    if (isObj(raw.ear)) {
      out.ear.best = C.clamp(Math.floor(Number(raw.ear.best) || 0), 0, 100);
      out.ear.tries = Math.max(0, Math.floor(Number(raw.ear.tries) || 0));
      out.ear.at = typeof raw.ear.at === "string" ? raw.ear.at : null;
    }
    return out;
  }

  /* ---------- 1:1 롤플레이 ---------- */
  var RP_CORRECTIONS_MAX = 20;

  function normalizeRoleplay(raw) {
    var out = { runs: {}, corrected: [], last: null };
    if (!isObj(raw)) return out;
    if (isObj(raw.runs)) {
      Object.keys(raw.runs).forEach(function (k) {
        var r = raw.runs[k];
        if (!isObj(r) || !k) return;
        out.runs[k] = {
          done: !!r.done,
          turns: Math.max(0, Math.floor(Number(r.turns) || 0)),
          correct: Math.max(0, Math.floor(Number(r.correct) || 0)),
          total: Math.max(0, Math.floor(Number(r.total) || 0)),
          at: typeof r.at === "string" ? r.at : null
        };
      });
    }
    if (Array.isArray(raw.corrected)) {
      out.corrected = raw.corrected.filter(isObj).map(function (c) {
        return {
          id: str(c.id),
          scenarioId: str(c.scenarioId),
          scenario: str(c.scenario),
          track: str(c.track) || "daily",
          turn: Math.max(0, Math.floor(Number(c.turn) || 0)),
          npc: str(c.npc),
          mine: str(c.mine),
          fix: str(c.fix),
          fixKo: str(c.fixKo),
          tip: str(c.tip),
          at: str(c.at) || null
        };
      }).filter(function (c) { return !!c.fix; }).slice(0, RP_CORRECTIONS_MAX);
    }
    if (typeof raw.last === "string") out.last = raw.last;
    return out;
  }

  function rpRun(id) {
    var r = get().roleplay.runs[id];
    return isObj(r) ? r : { done: false, turns: 0, correct: 0, total: 0, at: null };
  }

  /** 시나리오 진행·완료를 기록합니다. 끝까지 하면 XP는 화면에서 addXp로 줍니다. */
  function rpSaveRun(id, patch) {
    if (!id) return null;
    var st = get();
    if (!isObj(st.roleplay)) st.roleplay = { runs: {}, corrected: [], last: null };
    var cur = isObj(st.roleplay.runs[id]) ? st.roleplay.runs[id] : { done: false, turns: 0, correct: 0, total: 0, at: null };
    var p = patch || {};
    if (typeof p.turns === "number") cur.turns = Math.max(cur.turns, Math.floor(p.turns));
    if (typeof p.correct === "number") cur.correct = Math.max(cur.correct, Math.floor(p.correct));
    if (typeof p.total === "number") cur.total = Math.max(0, Math.floor(p.total));
    if (p.done) cur.done = true;
    cur.at = new Date().toISOString();
    st.roleplay.runs[id] = cur;
    st.roleplay.last = id;
    save();
    return cur;
  }

  /** 교정 문장을 최근 기록에 남깁니다(플래너 처방이 읽어요). 같은 대사는 하나만 남깁니다. */
  function rpAddCorrection(rec) {
    if (!rec || !rec.fix) return null;
    var st = get();
    if (!isObj(st.roleplay)) st.roleplay = { runs: {}, corrected: [], last: null };
    var key = rec.id || [rec.scenarioId, rec.turn, rec.fix].join("-");
    var entry = {
      id: str(key),
      scenarioId: str(rec.scenarioId),
      scenario: str(rec.scenario),
      track: str(rec.track) || "daily",
      turn: Math.max(0, Math.floor(Number(rec.turn) || 0)),
      npc: str(rec.npc),
      mine: str(rec.mine),
      fix: str(rec.fix),
      fixKo: str(rec.fixKo),
      tip: str(rec.tip),
      at: new Date().toISOString()
    };
    st.roleplay.corrected = [entry].concat(st.roleplay.corrected.filter(function (c) {
      return c.id !== entry.id;
    })).slice(0, RP_CORRECTIONS_MAX);
    save();
    return entry;
  }

  function rpCorrections(max) {
    var list = get().roleplay.corrected.slice();
    return max ? list.slice(0, max) : list;
  }

  function rpCorrectionAt(scenarioId, turn) {
    var hit = null;
    get().roleplay.corrected.forEach(function (c) {
      if (c.scenarioId === scenarioId && Number(c.turn) === Number(turn)) hit = c;
    });
    return hit;
  }

  function rpDoneList(track) {
    var runs = get().roleplay.runs;
    var all = (global.KING_ROLEPLAY && global.KING_ROLEPLAY.scenarios) || [];
    return all.filter(function (s) {
      return runs[s.id] && runs[s.id].done && (!track || s.track === track);
    });
  }

  function rpDoneCount(track) {
    return rpDoneList(track).length;
  }

  function rpTotalCount(track) {
    var all = (global.KING_ROLEPLAY && global.KING_ROLEPLAY.scenarios) || [];
    return track ? all.filter(function (s) { return s.track === track; }).length : all.length;
  }

  function load() {
    var st = null;
    try {
      var raw = global.localStorage ? global.localStorage.getItem(KEY) : null;
      if (raw) st = JSON.parse(raw);
    } catch (e) {
      st = null;
    }
    state = normalize(st || defaults());
    return state;
  }

  function get() {
    if (!state) load();
    return state;
  }

  function save() {
    try {
      if (global.localStorage) global.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* 저장 공간이 없는 경우에도 앱은 동작합니다. */
    }
  }

  function courseOf(lang) {
    return D.courses[lang || get().lang];
  }

  function unitOf(lang, no) {
    var units = courseOf(lang).units;
    return units[Math.max(0, Math.min(units.length - 1, no - 1))];
  }

  function findUnit(unitId) {
    var langs = Object.keys(D.courses);
    for (var i = 0; i < langs.length; i++) {
      var units = D.courses[langs[i]].units;
      for (var j = 0; j < units.length; j++) {
        if (units[j].id === unitId) return units[j];
      }
    }
    return null;
  }

  function setLang(code) {
    get().lang = D.courses[code] ? code : Object.keys(D.courses)[0];
    save();
  }

  function progressOf(unitId) {
    var p = get().progress[unitId];
    return isObj(p) ? p : {};
  }

  function isLessonDone(unitId, lessonNo) {
    var p = progressOf(unitId);
    return !!(p[String(lessonNo)] && p[String(lessonNo)].done);
  }

  function doneLessons(unitId) {
    var p = progressOf(unitId);
    var n = 0;
    D.lessons.forEach(function (l) {
      if (p[String(l.no)] && p[String(l.no)].done) n += 1;
    });
    return n;
  }

  function isUnitDone(unitId) {
    return doneLessons(unitId) >= D.lessons.length;
  }

  function currentDayNo(lang) {
    var units = courseOf(lang).units;
    for (var i = 0; i < units.length; i++) {
      if (!isUnitDone(units[i].id)) return units[i].no;
    }
    return units[units.length - 1].no;
  }

  function doneDays(lang) {
    return courseOf(lang).units.filter(function (u) { return isUnitDone(u.id); }).length;
  }

  function courseXp(lang) {
    var total = 0;
    var units = courseOf(lang).units;
    units.forEach(function (u) {
      var p = progressOf(u.id);
      D.lessons.forEach(function (l) {
        var rec = p[String(l.no)];
        if (rec && rec.done) total += Number(rec.xp) || 0;
      });
    });
    return total;
  }

  /** 두 날 사이가 모두 주말이면 연속 기록을 끊지 않습니다. */
  function weekendGap(fromKey, toKey) {
    if (!fromKey || !toKey) return false;
    var gap = C.diffDays(fromKey, toKey);
    if (!(gap > 1)) return false;
    for (var i = 1; i < gap; i++) {
      var day = C.parseKey(C.addDays(fromKey, i)).getDay();
      if (day !== 0 && day !== 6) return false;
    }
    return true;
  }

  function touchStreak() {
    var st = get();
    var today = C.dateKey();
    var s = st.streak;
    if (s.last === today) return;
    var gap = s.last ? C.diffDays(s.last, today) : null;
    if (gap === 1 || weekendGap(s.last, today)) s.count += 1;
    else s.count = 1;
    s.last = today;
    if (s.count > s.best) s.best = s.count;
  }

  function addXp(n) {
    var amount = Math.max(0, Math.floor(Number(n) || 0));
    if (!amount) return;
    var st = get();
    var today = C.dateKey();
    st.xp += amount;
    st.daily[today] = (st.daily[today] || 0) + amount;
    touchStreak();
    save();
  }

  /** 수업을 처음 끝냈을 때만 XP를 줍니다. 복습은 기록만 갱신합니다. */
  function completeLesson(unit, lesson, extra) {
    var st = get();
    var id = unit.id;
    if (!isObj(st.progress[id])) st.progress[id] = {};
    var key = String(lesson.no);
    var rec = st.progress[id][key];
    var first = !(rec && rec.done);
    var xp = 0;
    if (first) {
      xp = Number(lesson.xp) || 10;
      st.progress[id][key] = {
        done: true,
        at: new Date().toISOString(),
        xp: xp,
        accuracy: extra && typeof extra.accuracy === "number" ? extra.accuracy : null,
        tries: (rec && rec.tries) || 0
      };
      if (lesson.key === "speak") {
        unit.sentences.forEach(function (s) {
          st.mastered[s.id] = true;
        });
      }
    } else {
      if (rec) rec.lastAt = new Date().toISOString();
      touchStreak();
    }
    save();
    if (xp) addXp(xp);
    return { first: first, xp: xp };
  }

  function markMastered(sentenceId, value) {
    var st = get();
    if (value === false) delete st.mastered[sentenceId];
    else st.mastered[sentenceId] = true;
    save();
  }

  function isMastered(sentenceId) {
    return !!get().mastered[sentenceId];
  }

  function masteredCount(lang) {
    var prefix = (lang || get().lang) + "-";
    return Object.keys(get().mastered).filter(function (k) {
      return k.indexOf(prefix) === 0 && get().mastered[k];
    }).length;
  }

  function unitMastered(unitId) {
    var unit = findUnit(unitId);
    if (!unit) return 0;
    return unit.sentences.filter(function (s) { return get().mastered[s.id]; }).length;
  }

  function todayXp() {
    return get().daily[C.dateKey()] || 0;
  }

  function streakInfo() {
    var st = get();
    var today = C.dateKey();
    var last = st.streak.last;
    var gap = last ? C.diffDays(last, today) : null;
    var live = gap === 0 || gap === 1 || weekendGap(last, today) ? st.streak.count : 0;
    return {
      count: live,
      best: st.streak.best,
      last: last,
      activeToday: gap === 0,
      activeYesterday: gap === 1
    };
  }

  function last7() {
    var st = get();
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var key = C.addDays(C.dateKey(), -i);
      out.push({ key: key, xp: st.daily[key] || 0 });
    }
    return out;
  }

  function setPref(key, value) {
    var prefs = get().prefs;
    prefs[key] = value;
    save();
  }

  /* ---------- 단원평가 기록 ---------- */
  function examRecord(unitId) {
    var r = get().exams[unitId];
    return isObj(r) ? r : { best: 0, last: 0, passed: false, tries: 0, at: null };
  }

  function passedExamCount(lang) {
    var code = lang || get().lang;
    return Object.keys(get().exams).filter(function (k) {
      return k.indexOf(code + "-") === 0 && get().exams[k].passed;
    }).length;
  }

  /** 평가 결과를 저장하고 최고 점수·첫 통과 여부를 돌려줍니다. */
  function recordExam(unitId, result) {
    var st = get();
    var rec = isObj(st.exams[unitId]) ? st.exams[unitId] : { best: 0, last: 0, passed: false, tries: 0, at: null };
    var wasPassed = !!rec.passed;
    var score = C.clamp(Math.round(Number(result && result.score) || 0), 0, 100);
    rec.last = score;
    rec.tries = (rec.tries || 0) + 1;
    rec.at = new Date().toISOString();
    if (score > rec.best) rec.best = score;
    if (result && result.passed) rec.passed = true;
    st.exams[unitId] = rec;
    save();
    return { record: rec, best: rec.best, firstPass: !!(result && result.passed) && !wasPassed };
  }

  /* ---------- 오답노트 ---------- */
  function addWrong(q) {
    if (!q || !q.key) return;
    var st = get();
    var cur = isObj(st.wrong[q.key]) ? st.wrong[q.key] : null;
    st.wrong[q.key] = {
      key: q.key,
      lang: q.lang || get().lang,
      unitId: q.unitId,
      unitNo: q.unitNo || 0,
      sentenceId: q.sentenceId,
      type: q.type || "",
      count: (cur ? cur.count : 0) + 1,
      at: new Date().toISOString()
    };
    save();
  }

  function removeWrong(key) {
    var st = get();
    if (st.wrong[key]) {
      delete st.wrong[key];
      save();
    }
  }

  function wrongEntries(lang) {
    var code = lang || get().lang;
    return Object.keys(get().wrong).map(function (k) { return get().wrong[k]; }).filter(function (w) {
      return w.lang === code;
    }).sort(function (a, b) {
      return String(b.at || "").localeCompare(String(a.at || ""));
    });
  }

  function wrongCount(lang) {
    return wrongEntries(lang).length;
  }

  /* ---------- 영어원서 도서관 ---------- */
  function libraryOf(bookId) {
    var r = get().library[bookId];
    return isObj(r) ? r : { page: 0, done: false, quizBest: 0, at: null };
  }

  function saveLibrary(bookId, patch) {
    var st = get();
    var cur = isObj(st.library[bookId]) ? st.library[bookId] : { page: 0, done: false, quizBest: 0, at: null };
    Object.keys(patch || {}).forEach(function (k) { cur[k] = patch[k]; });
    cur.at = new Date().toISOString();
    st.library[bookId] = cur;
    save();
    return cur;
  }

  function libraryDoneCount() {
    var lib = get().library;
    return Object.keys(lib).filter(function (k) { return lib[k].done; }).length;
  }

  /* ---------- 단어집 ---------- */
  function isWordMastered(id) {
    return !!get().words.mastered[id];
  }

  function setWordMastered(id, value) {
    var st = get();
    if (!id) return;
    if (value === false) delete st.words.mastered[id];
    else st.words.mastered[id] = true;
    save();
  }

  function isWordStarred(id) {
    return !!get().words.starred[id];
  }

  function toggleWordStar(id) {
    var st = get();
    if (!id) return false;
    if (st.words.starred[id]) delete st.words.starred[id];
    else st.words.starred[id] = true;
    save();
    return !!st.words.starred[id];
  }

  function wordMasteredCount(lang) {
    var code = lang || get().lang;
    return Object.keys(get().words.mastered).filter(function (k) {
      return k.indexOf(code + "-") === 0;
    }).length;
  }

  /* ---------- 사슬 문장 잇기 ---------- */
  function chainRecord(id) {
    var r = get().chain[id];
    return isObj(r) ? r : { done: false, stages: 0, at: null };
  }

  function recordChain(id, stages) {
    var st = get();
    var cur = isObj(st.chain[id]) ? st.chain[id] : { done: false, stages: 0, at: null };
    var first = !cur.done;
    cur.stages = Math.max(cur.stages || 0, C.clamp(Math.floor(Number(stages) || 0), 0, 3));
    cur.done = cur.stages >= 3;
    cur.at = new Date().toISOString();
    st.chain[id] = cur;
    save();
    return { first: first && cur.done, record: cur };
  }

  function chainDoneCount(lang) {
    var code = lang || get().lang;
    return Object.keys(get().chain).filter(function (k) {
      return k.indexOf(code + "-") === 0 && get().chain[k].done;
    }).length;
  }

  /* ---------- 발음·연음 특강 ---------- */
  function pronRecord(id) {
    var r = get().pron[id];
    return isObj(r) ? r : { best: 0, tries: 0, at: null };
  }

  function recordPron(id, score) {
    var st = get();
    var cur = isObj(st.pron[id]) ? st.pron[id] : { best: 0, tries: 0, at: null };
    var s = C.clamp(Math.round(Number(score) || 0), 0, 100);
    var improved = s > cur.best;
    cur.best = Math.max(cur.best, s);
    cur.tries = (cur.tries || 0) + 1;
    cur.at = new Date().toISOString();
    st.pron[id] = cur;
    save();
    return { best: cur.best, improved: improved };
  }

  /* ---------- 평일 과제 ---------- */
  function missionDay(key) {
    var r = get().missions[key];
    return isObj(r) ? r : {};
  }

  function setMission(key, taskId, value) {
    var st = get();
    if (!key || !taskId) return {};
    var rec = isObj(st.missions[key]) ? st.missions[key] : {};
    if (value === false) delete rec[taskId];
    else rec[taskId] = true;
    rec.at = new Date().toISOString();
    st.missions[key] = rec;
    save();
    return rec;
  }

  function missionDoneCount(key) {
    var rec = missionDay(key);
    return global.KingPlan.TASKS.filter(function (t) { return !!rec[t.id]; }).length;
  }

  function missionStreak() {
    return global.KingPlan.missionStreak(get().missions, global.KingPlan.today());
  }

  /* ---------- 챌린지 ---------- */
  function challenge() {
    return get().challenge;
  }

  function startChallenge(target) {
    var st = get();
    var t = Number(target) === 100 ? 100 : 60;
    st.challenge = { target: t, start: global.KingPlan.today() };
    save();
    return st.challenge;
  }

  function stopChallenge() {
    var st = get();
    st.challenge = { target: 0, start: null };
    save();
    return st.challenge;
  }

  /* ---------- 쉐도잉 ---------- */
  function addShadow(n) {
    var st = get();
    var amount = Math.max(0, Math.floor(Number(n) || 0));
    if (!amount) return st.shadow;
    var today = global.KingPlan.today();
    st.shadow.total += amount;
    st.shadow.days[today] = (st.shadow.days[today] || 0) + amount;
    st.shadow.last = today;
    save();
    return st.shadow;
  }

  function shadowTotal() {
    return get().shadow.total;
  }

  /* ---------- 딕테이션 ---------- */
  function dictRecord(id) {
    var r = get().dict[id];
    return isObj(r) ? r : { best: 0, tries: 0, at: null };
  }

  function recordDict(id, score) {
    var st = get();
    var cur = isObj(st.dict[id]) ? st.dict[id] : { best: 0, tries: 0, at: null };
    var s = C.clamp(Math.round(Number(score) || 0), 0, 100);
    var improved = s > cur.best;
    cur.best = Math.max(cur.best, s);
    cur.tries = (cur.tries || 0) + 1;
    cur.at = new Date().toISOString();
    st.dict[id] = cur;
    save();
    return { best: cur.best, improved: improved };
  }

  /* ---------- 원어민 표현 ---------- */
  function nativeSeen(id) {
    return !!get().native.seen[id];
  }

  function markNativeSeen(id) {
    var st = get();
    if (!id) return;
    st.native.seen[id] = true;
    save();
  }

  function nativeSeenCount() {
    return Object.keys(get().native.seen).length;
  }

  /* ---------- 소리툴 ---------- */
  function sorituneListen(id) {
    var r = get().soritune.listen[id];
    return isObj(r) ? r : { plays: 0, revealed: false, again: 0, done: false, at: null };
  }

  /** 블라인드 리스닝 한 문장 기록. plays = 들은 횟수, revealed = 스크립트 열었는지 */
  function recordSoriListen(id, plays, revealed, again) {
    var st = get();
    if (!id) return { plays: 0 };
    var cur = isObj(st.soritune.listen[id]) ? st.soritune.listen[id] : { plays: 0, revealed: false, again: 0, done: false, at: null };
    cur.plays = Math.max(cur.plays, Math.floor(Number(plays) || 0));
    cur.again = Math.max(cur.again, Math.floor(Number(again) || 0));
    if (revealed) cur.revealed = true;
    cur.at = new Date().toISOString();
    st.soritune.listen[id] = cur;
    save();
    return cur;
  }

  function markSoriListenDone(id) {
    var st = get();
    var cur = isObj(st.soritune.listen[id]) ? st.soritune.listen[id] : { plays: 0, revealed: false, again: 0, done: false, at: null };
    var first = !cur.done;
    cur.done = true;
    cur.at = new Date().toISOString();
    st.soritune.listen[id] = cur;
    save();
    return first;
  }

  function soriListenDoneCount(lang) {
    var code = lang || get().lang;
    return Object.keys(get().soritune.listen).filter(function (k) {
      return k.indexOf(code + "-") === 0 && get().soritune.listen[k].done;
    }).length;
  }

  function soriBlockRecord(id) {
    var r = get().soritune.block[id];
    return isObj(r) ? r : { plays: 0, done: false, at: null };
  }

  function recordSoriBlock(id, plays) {
    var st = get();
    if (!id) return { plays: 0, done: false };
    var cur = isObj(st.soritune.block[id]) ? st.soritune.block[id] : { plays: 0, done: false, at: null };
    cur.plays = Math.max(cur.plays, Math.floor(Number(plays) || 0));
    if (cur.plays > 0) cur.done = true;
    cur.at = new Date().toISOString();
    st.soritune.block[id] = cur;
    save();
    return cur;
  }

  function soriBlockDoneCount() {
    return Object.keys(get().soritune.block).filter(function (k) {
      return get().soritune.block[k].done;
    }).length;
  }

  function soriEarRecord() {
    var r = get().soritune.ear;
    return isObj(r) ? r : { best: 0, tries: 0, at: null };
  }

  function recordSoriEar(score) {
    var st = get();
    var cur = st.soritune.ear;
    var s = C.clamp(Math.round(Number(score) || 0), 0, 100);
    var improved = s > cur.best;
    cur.best = Math.max(cur.best, s);
    cur.tries = (cur.tries || 0) + 1;
    cur.at = new Date().toISOString();
    save();
    return { best: cur.best, improved: improved };
  }

  /* ---------- 1일 1아웃풋 (영작 · 스피치 · 영어 일기) ---------- */
  function normalizeOutput(raw) {
    var out = { topics: {}, diary: [], speech: { total: 0, last: null } };
    if (!isObj(raw)) return out;
    if (isObj(raw.topics)) {
      Object.keys(raw.topics).forEach(function (k) {
        var t = raw.topics[k];
        if (!isObj(t) || !k) return;
        var pats = {};
        if (isObj(t.patterns)) {
          Object.keys(t.patterns).forEach(function (pid) {
            var r = t.patterns[pid];
            if (!isObj(r)) return;
            var mine = str(r.mine);
            var fin = str(r.final);
            if (!mine && !fin) return;
            pats[pid] = {
              mine: mine.slice(0, 400),
              final: fin.slice(0, 400),
              checked: !!r.checked,
              at: str(r.at) || null
            };
          });
        }
        out.topics[k] = {
          done: !!t.done,
          at: str(t.at) || null,
          answers: Array.isArray(t.answers) ? t.answers.map(function (a) { return str(a).slice(0, 600); }).slice(0, 4) : [],
          patterns: pats
        };
      });
    }
    if (Array.isArray(raw.diary)) {
      raw.diary.slice(0, 400).forEach(function (e, i) {
        if (!isObj(e) || !str(e.date)) return;
        out.diary.push({
          id: str(e.id) || ("d" + i),
          date: str(e.date),
          topicId: str(e.topicId),
          title: str(e.title),
          sentences: Array.isArray(e.sentences) ? e.sentences.filter(function (s) { return typeof s === "string" && s; }).slice(0, 12) : [],
          note: str(e.note).slice(0, 2000),
          seconds: Math.max(0, Math.floor(Number(e.seconds) || 0)),
          at: str(e.at) || null
        });
      });
    }
    if (isObj(raw.speech)) {
      out.speech.total = Math.max(0, Math.floor(Number(raw.speech.total) || 0));
      out.speech.last = str(raw.speech.last) || null;
    }
    return out;
  }

  function outputTopic(id) {
    var t = get().output.topics[id];
    if (!isObj(t)) return { done: false, at: null, answers: [], patterns: {} };
    if (!isObj(t.patterns)) t.patterns = {};
    if (!Array.isArray(t.answers)) t.answers = [];
    return t;
  }

  function saveOutputAnswers(topicId, answers) {
    var st = get();
    if (!topicId) return null;
    var t = st.output.topics[topicId];
    if (!isObj(t)) t = st.output.topics[topicId] = { done: false, at: null, answers: [], patterns: {} };
    t.answers = Array.isArray(answers) ? answers.map(function (a) { return str(a).slice(0, 600); }).slice(0, 4) : [];
    save();
    return t.answers;
  }

  function saveOutputPattern(topicId, pid, data) {
    var st = get();
    if (!topicId || !pid) return null;
    var t = st.output.topics[topicId];
    if (!isObj(t)) t = st.output.topics[topicId] = { done: false, at: null, patterns: {} };
    if (!isObj(t.patterns)) t.patterns = {};
    var cur = isObj(t.patterns[pid]) ? t.patterns[pid] : { mine: "", final: "", checked: false, at: null };
    var d = data || {};
    if (typeof d.mine === "string") cur.mine = d.mine.slice(0, 400);
    if (typeof d.final === "string") cur.final = d.final.slice(0, 400);
    if (typeof d.checked === "boolean") cur.checked = d.checked;
    cur.at = new Date().toISOString();
    t.patterns[pid] = cur;
    save();
    return cur;
  }

  function finishOutputTopic(topicId) {
    var st = get();
    var t = st.output.topics[topicId];
    if (!isObj(t)) t = st.output.topics[topicId] = { done: false, at: null, patterns: {} };
    var first = !t.done;
    t.done = true;
    t.at = C.dateKey();
    save();
    return first;
  }

  function outputPatterns(topicId) {
    return outputTopic(topicId).patterns;
  }

  function outputDoneCount() {
    var topics = get().output.topics;
    return Object.keys(topics).filter(function (k) { return topics[k] && topics[k].done; }).length;
  }

  function outputSentenceCount() {
    var n = 0;
    var topics = get().output.topics;
    Object.keys(topics).forEach(function (k) {
      var pats = topics[k] && topics[k].patterns ? topics[k].patterns : {};
      Object.keys(pats).forEach(function (pid) { if (pats[pid].final) n++; });
    });
    return n;
  }

  /** 영어 일기 — 같은 날 같은 주제는 한 칸으로 덮어쓰고, 날짜 내림차순으로 돌려줍니다. */
  function addDiaryEntry(entry) {
    var st = get();
    if (!isObj(entry)) return null;
    var date = str(entry.date) || C.dateKey();
    var topicId = str(entry.topicId);
    var sentences = Array.isArray(entry.sentences) ? entry.sentences.filter(function (s) { return typeof s === "string" && s.trim(); }).slice(0, 12) : [];
    var doc = {
      id: "d-" + date + "-" + (topicId || "free"),
      date: date,
      topicId: topicId,
      title: str(entry.title).slice(0, 80),
      sentences: sentences,
      note: str(entry.note).slice(0, 2000),
      seconds: Math.max(0, Math.floor(Number(entry.seconds) || 0)),
      at: new Date().toISOString()
    };
    var idx = -1;
    for (var i = 0; i < st.output.diary.length; i++) {
      if (st.output.diary[i].id === doc.id) { idx = i; break; }
    }
    if (idx >= 0) st.output.diary[idx] = doc;
    else st.output.diary.push(doc);
    st.output.diary.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    if (st.output.diary.length > 400) st.output.diary = st.output.diary.slice(0, 400);
    save();
    return doc;
  }

  function diaryEntries() {
    return get().output.diary.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }

  function diaryByDate(date) {
    return get().output.diary.filter(function (e) { return e.date === date; });
  }

  function deleteDiaryEntry(id) {
    var st = get();
    var before = st.output.diary.length;
    st.output.diary = st.output.diary.filter(function (e) { return e.id !== id; });
    save();
    return st.output.diary.length < before;
  }

  function addSpeechSeconds(sec) {
    var st = get();
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    if (!s) return st.output.speech;
    st.output.speech.total = Math.max(0, Math.floor(Number(st.output.speech.total) || 0)) + s;
    st.output.speech.last = C.dateKey();
    save();
    return st.output.speech;
  }

  function outputStats() {
    var o = get().output;
    return {
      topicsDone: outputDoneCount(),
      topics: Object.keys(o.topics).length,
      sentences: outputSentenceCount(),
      diary: o.diary.length,
      speech: Math.max(0, Math.floor(Number(o.speech.total) || 0))
    };
  }

  /* ---------- 영어성경 암송·쉐도잉 ---------- */
  function normalizeBible(raw) {
    var out = { verses: {}, stones: 0 };
    if (!isObj(raw)) return out;
    out.stones = Math.max(0, Math.floor(Number(raw.stones) || 0));
    if (!isObj(raw.verses)) return out;
    Object.keys(raw.verses).forEach(function (k) {
      var r = raw.verses[k];
      if (!isObj(r) || !k) return;
      out.verses[k] = {
        shadow: !!r.shadow,
        test: !!r.test,
        perfect: !!r.perfect,
        retell: !!r.retell,
        done: !!r.done,
        stage: C.clamp(Math.floor(Number(r.stage) || 0), 0, 3),
        at: str(r.at) || null
      };
    });
    return out;
  }

  function bibleRecord(id) {
    var r = get().bible && get().bible.verses ? get().bible.verses[id] : null;
    return isObj(r) ? r : { shadow: false, test: false, perfect: false, retell: false, done: false, stage: 0, at: null };
  }

  /** 단계 완료를 저장합니다. 인증(done)은 stones를 함께 올립니다. */
  function saveBible(id, patch) {
    if (!id) return null;
    var st = get();
    if (!isObj(st.bible)) st.bible = { verses: {}, stones: 0 };
    if (!isObj(st.bible.verses)) st.bible.verses = {};
    var cur = isObj(st.bible.verses[id]) ? st.bible.verses[id] : { shadow: false, test: false, perfect: false, retell: false, done: false, stage: 0, at: null };
    var p = patch || {};
    var first = !cur.done;
    if (p.shadow) cur.shadow = true;
    if (p.test) cur.test = true;
    if (p.perfect) cur.perfect = true;
    if (p.retell) cur.retell = true;
    if (p.done) cur.done = true;
    cur.stage = C.clamp(Math.max(Number(cur.stage) || 0, Math.floor(Number(p.stage) || 0)), 0, 3);
    cur.at = new Date().toISOString();
    var stones = 0;
    if (p.done && first) {
      stones = 1 + (cur.perfect ? 1 : 0);
      st.bible.stones = Math.max(0, Math.floor(Number(st.bible.stones) || 0)) + stones;
    }
    st.bible.verses[id] = cur;
    save();
    return { record: cur, stones: stones, first: first };
  }

  function bibleDoneIds() {
    var v = (get().bible && get().bible.verses) || {};
    return Object.keys(v).filter(function (k) { return v[k] && v[k].done; });
  }

  function bibleDoneCount() { return bibleDoneIds().length; }

  function bibleStones() {
    return Math.max(0, Math.floor(Number(get().bible && get().bible.stones) || 0));
  }

  /* ---------- 비즈니스 사슬영어 ---------- */
  function normalizeBiz(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).forEach(function (k) {
      var r = raw[k];
      if (!isObj(r) || !k) return;
      out[k] = {
        done: !!r.done,
        stages: C.clamp(Math.floor(Number(r.stages) || 0), 0, 4),
        spoke: C.clamp(Math.floor(Number(r.spoke) || 0), 0, 4),
        at: str(r.at) || null
      };
    });
    return out;
  }

  function bizRecord(id) {
    var r = get().biz ? get().biz[id] : null;
    return isObj(r) ? r : { done: false, stages: 0, spoke: 0, at: null };
  }

  function recordBiz(id, stages, spoke) {
    var st = get();
    if (!isObj(st.biz)) st.biz = {};
    var cur = isObj(st.biz[id]) ? st.biz[id] : { done: false, stages: 0, spoke: 0, at: null };
    var first = !cur.done;
    cur.stages = C.clamp(Math.max(Number(cur.stages) || 0, Math.floor(Number(stages) || 0)), 0, 4);
    cur.spoke = C.clamp(Math.max(Number(cur.spoke) || 0, Math.floor(Number(spoke) || 0)), 0, 4);
    cur.done = cur.stages >= 4;
    cur.at = new Date().toISOString();
    st.biz[id] = cur;
    save();
    return { first: first && cur.done, record: cur };
  }

  function bizDoneCount() {
    var b = get().biz || {};
    return Object.keys(b).filter(function (k) { return b[k] && b[k].done; }).length;
  }

  /* ---------- 배곳 10분 코스 (단어 · 더빙 · 영작) ---------- */
  function normalizeBaegot(raw) {
    var out = { scenes: {} };
    if (!isObj(raw) || !isObj(raw.scenes)) return out;
    Object.keys(raw.scenes).forEach(function (k) {
      var r = raw.scenes[k];
      if (!isObj(r) || !k) return;
      var words = isObj(r.words) ? r.words : {};
      var speak = isObj(r.speak) ? r.speak : {};
      var write = isObj(r.write) ? r.write : {};
      var lines = isObj(speak.lines) ? speak.lines : {};
      var items = isObj(write.items) ? write.items : {};
      var cleanLines = {};
      Object.keys(lines).forEach(function (i) {
        var l = lines[i];
        if (!isObj(l)) return;
        cleanLines[i] = {
          acc: C.clamp(Math.floor(Number(l.acc) || 0), 0, 100),
          flu: C.clamp(Math.floor(Number(l.flu) || 0), 0, 100),
          comp: C.clamp(Math.floor(Number(l.comp) || 0), 0, 100),
          into: C.clamp(Math.floor(Number(l.into) || 0), 0, 100),
          total: C.clamp(Math.floor(Number(l.total) || 0), 0, 100),
          heard: str(l.heard).slice(0, 200),
          mic: !!l.mic,
          at: str(l.at) || null
        };
      });
      var cleanItems = {};
      Object.keys(items).forEach(function (i) {
        var w = items[i];
        if (!isObj(w)) return;
        cleanItems[i] = {
          text: str(w.text).slice(0, 400),
          exp: C.clamp(Math.floor(Number(w.exp) || 0), 0, 30),
          meaning: C.clamp(Math.floor(Number(w.meaning) || 0), 0, 30),
          grammar: C.clamp(Math.floor(Number(w.grammar) || 0), 0, 25),
          spelling: C.clamp(Math.floor(Number(w.spelling) || 0), 0, 15),
          total: C.clamp(Math.floor(Number(w.total) || 0), 0, 100),
          at: str(w.at) || null
        };
      });
      out.scenes[k] = {
        words: {
          pct: C.clamp(Math.floor(Number(words.pct) || 0), 0, 100),
          wrong: Array.isArray(words.wrong) ? words.wrong.filter(function (x) { return typeof x === "string"; }).slice(0, 8) : [],
          at: str(words.at) || null
        },
        speak: {
          lines: cleanLines,
          total: C.clamp(Math.floor(Number(speak.total) || 0), 0, 100),
          mic: !!speak.mic,
          at: str(speak.at) || null
        },
        write: { items: cleanItems, total: C.clamp(Math.floor(Number(write.total) || 0), 0, 100), at: str(write.at) || null },
        done: !!r.done,
        at: str(r.at) || null,
        xp: Math.max(0, Math.floor(Number(r.xp) || 0))
      };
    });
    return out;
  }

  function baegotRecord(id) {
    var r = get().baegot && get().baegot.scenes ? get().baegot.scenes[id] : null;
    if (!isObj(r)) {
      return {
        words: { pct: 0, wrong: [], at: null },
        speak: { lines: {}, total: 0, mic: false, at: null },
        write: { items: {}, total: 0, at: null },
        done: false, at: null, xp: 0
      };
    }
    if (!isObj(r.speak.lines)) r.speak.lines = {};
    if (!isObj(r.write.items)) r.write.items = {};
    if (!Array.isArray(r.words.wrong)) r.words.wrong = [];
    return r;
  }

  function baegotScene(id) {
    var st = get();
    if (!isObj(st.baegot)) st.baegot = { scenes: {} };
    if (!isObj(st.baegot.scenes)) st.baegot.scenes = {};
    if (!isObj(st.baegot.scenes[id])) {
      st.baegot.scenes[id] = {
        words: { pct: 0, wrong: [], at: null },
        speak: { lines: {}, total: 0, mic: false, at: null },
        write: { items: {}, total: 0, at: null },
        done: false, at: null, xp: 0
      };
    }
    return st.baegot.scenes[id];
  }

  function baegotSaveWords(id, pct, wrong) {
    if (!id) return null;
    var sc = baegotScene(id);
    sc.words = {
      pct: C.clamp(Math.floor(Number(pct) || 0), 0, 100),
      wrong: Array.isArray(wrong) ? wrong.filter(function (x) { return typeof x === "string"; }).slice(0, 8) : [],
      at: new Date().toISOString()
    };
    save();
    return sc.words;
  }

  function baegotSaveSpeak(id, lineIndex, s) {
    if (!id) return null;
    var sc = baegotScene(id);
    var d = s || {};
    sc.speak.lines[String(lineIndex)] = {
      acc: C.clamp(Math.floor(Number(d.acc) || 0), 0, 100),
      flu: C.clamp(Math.floor(Number(d.flu) || 0), 0, 100),
      comp: C.clamp(Math.floor(Number(d.comp) || 0), 0, 100),
      into: C.clamp(Math.floor(Number(d.into) || 0), 0, 100),
      total: C.clamp(Math.floor(Number(d.total) || 0), 0, 100),
      heard: str(d.heard).slice(0, 200),
      mic: !!d.mic,
      at: new Date().toISOString()
    };
    var lines = sc.speak.lines;
    var sums = Object.keys(lines).map(function (k) { return lines[k]; });
    sc.speak.total = sums.length ? Math.round(sums.reduce(function (a, l) { return a + l.total; }, 0) / sums.length) : 0;
    sc.speak.mic = sums.some(function (l) { return l.mic; });
    sc.speak.at = new Date().toISOString();
    save();
    return sc.speak;
  }

  function baegotSaveWrite(id, itemIndex, r) {
    if (!id) return null;
    var sc = baegotScene(id);
    var d = r || {};
    sc.write.items[String(itemIndex)] = {
      text: str(d.text).slice(0, 400),
      exp: C.clamp(Math.floor(Number(d.exp) || 0), 0, 30),
      meaning: C.clamp(Math.floor(Number(d.meaning) || 0), 0, 30),
      grammar: C.clamp(Math.floor(Number(d.grammar) || 0), 0, 25),
      spelling: C.clamp(Math.floor(Number(d.spelling) || 0), 0, 15),
      total: C.clamp(Math.floor(Number(d.total) || 0), 0, 100),
      at: new Date().toISOString()
    };
    var items = sc.write.items;
    var list = Object.keys(items).map(function (k) { return items[k]; });
    sc.write.total = list.length ? Math.round(list.reduce(function (a, w) { return a + w.total; }, 0) / list.length) : 0;
    sc.write.at = new Date().toISOString();
    save();
    return sc.write;
  }

  /** 코스를 끝까지 마쳤을 때 한 번만 XP를 줍니다. */
  function baegotFinish(id, xp) {
    if (!id) return { first: false, xp: 0 };
    var sc = baegotScene(id);
    var first = !sc.done;
    var got = 0;
    if (first) {
      got = Math.max(0, Math.floor(Number(xp) || 0));
      sc.xp = got;
    }
    sc.done = true;
    sc.at = new Date().toISOString();
    save();
    if (got) addXp(got);
    return { first: first, xp: got };
  }

  function baegotDoneCount() {
    var s = (get().baegot && get().baegot.scenes) || {};
    return Object.keys(s).filter(function (k) { return s[k] && s[k].done; }).length;
  }

  /* ---------- 서술형 문법 (함정 칩 · 구조별 진단) ---------- */
  function normalizeGrammarMriResult(raw) {
    if (!isObj(raw)) return null;
    var domains = {};
    function put(k, d) {
      if (!isObj(d) || !str(k)) return;
      var acc = Number(d.accuracy);
      var hasAcc = d.accuracy !== null && d.accuracy !== undefined && isFinite(acc);
      domains[str(k).slice(0, 20)] = {
        correct: Math.max(0, Math.floor(Number(d.correct) || 0)),
        total: Math.max(0, Math.floor(Number(d.total) || 0)),
        accuracy: hasAcc ? C.clamp(Math.round(acc), 0, 100) : null
      };
    }
    if (Array.isArray(raw.domains)) {
      raw.domains.forEach(function (d) { if (isObj(d) && d.id) put(d.id, d); });
    } else if (isObj(raw.domains)) {
      Object.keys(raw.domains).forEach(function (k) { put(k, raw.domains[k]); });
    }
    return {
      at: str(raw.at) || null,
      total: Math.max(0, Math.floor(Number(raw.total) || 0)),
      correct: Math.max(0, Math.floor(Number(raw.correct) || 0)),
      score: C.clamp(Math.floor(Number(raw.score) || 0), 0, 100),
      level: C.clamp(Math.floor(Number(raw.level) || 1), 1, 5),
      levelKo: str(raw.levelKo).slice(0, 40),
      domains: domains,
      weak: Array.isArray(raw.weak) ? raw.weak.filter(function (x) { return typeof x === "string"; }).slice(0, 8) : []
    };
  }
  function normalizeGrammarMri(raw) {
    var out = { last: null, history: [] };
    if (!isObj(raw)) return out;
    out.last = normalizeGrammarMriResult(raw.last);
    if (Array.isArray(raw.history)) raw.history.slice(-20).forEach(function (r) { var p = normalizeGrammarMriResult(r); if (p) out.history.push(p); });
    return out;
  }
  function normalizeGrammarHabitDay(raw) {
    if (!isObj(raw)) return { ms: 0, hints: 0, attempts: 0, correct: 0, items: {}, setStarted: false, setDone: false };
    var items = {};
    if (isObj(raw.items)) Object.keys(raw.items).forEach(function (k) { if (raw.items[k] && str(k)) items[str(k).slice(0, 20)] = true; });
    return {
      ms: Math.max(0, Math.floor(Number(raw.ms) || 0)),
      hints: Math.max(0, Math.floor(Number(raw.hints) || 0)),
      attempts: Math.max(0, Math.floor(Number(raw.attempts) || 0)),
      correct: Math.max(0, Math.floor(Number(raw.correct) || 0)),
      items: items,
      setStarted: !!raw.setStarted,
      setDone: !!raw.setDone
    };
  }
  function normalizeGrammarHabit(raw) {
    var out = {
      totalMs: 0, solveMs: 0, solveCount: 0, gapMs: 0, gapCount: 0,
      hints: 0, attempts: 0, correct: 0,
      lastItemStartAt: null, lastItemEndAt: null, daily: {}, lastAt: null
    };
    if (!isObj(raw)) return out;
    ["totalMs", "solveMs", "solveCount", "gapMs", "gapCount", "hints", "attempts", "correct"].forEach(function (k) {
      out[k] = Math.max(0, Math.floor(Number(raw[k]) || 0));
    });
    var s = Number(raw.lastItemStartAt), e = Number(raw.lastItemEndAt);
    out.lastItemStartAt = isFinite(s) && s > 0 ? Math.floor(s) : null;
    out.lastItemEndAt = isFinite(e) && e > 0 ? Math.floor(e) : null;
    out.lastAt = str(raw.lastAt) || null;
    if (isObj(raw.daily)) {
      Object.keys(raw.daily).forEach(function (k) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
        out.daily[k] = normalizeGrammarHabitDay(raw.daily[k]);
      });
    }
    return out;
  }
  function normalizeGrammar(raw) {
    var out = { items: {}, structures: {}, mri: { last: null, history: [] }, habit: normalizeGrammarHabit(null) };
    if (!isObj(raw)) return out;
    if (isObj(raw.items)) {
      Object.keys(raw.items).forEach(function (k) {
        var r = raw.items[k];
        if (!isObj(r) || !k) return;
        out.items[k] = {
          done: !!r.done,
          tries: Math.max(0, Math.floor(Number(r.tries) || 0)),
          firstTry: !!r.firstTry,
          wrong: Array.isArray(r.wrong) ? r.wrong.filter(function (x) { return typeof x === "string"; }).slice(0, 10) : [],
          at: str(r.at) || null
        };
      });
    }
    if (isObj(raw.structures)) {
      Object.keys(raw.structures).forEach(function (k) {
        var r = raw.structures[k];
        if (!isObj(r) || !k) return;
        var chips = {};
        if (isObj(r.wrongChips)) {
          Object.keys(r.wrongChips).forEach(function (c) {
            var n = Math.floor(Number(r.wrongChips[c]) || 0);
            if (n > 0) chips[c.slice(0, 40)] = Math.min(99, n);
          });
        }
        out.structures[k] = {
          tries: Math.max(0, Math.floor(Number(r.tries) || 0)),
          correct: Math.max(0, Math.floor(Number(r.correct) || 0)),
          firstTry: Math.max(0, Math.floor(Number(r.firstTry) || 0)),
          wrongChips: chips,
          at: str(r.at) || null
        };
      });
    }
    out.mri = normalizeGrammarMri(raw.mri);
    out.habit = normalizeGrammarHabit(raw.habit);
    return out;
  }

  function grammarRecord(id) {
    var r = get().grammar && get().grammar.items ? get().grammar.items[id] : null;
    return isObj(r) ? r : { done: false, tries: 0, firstTry: false, wrong: [], at: null };
  }

  /**
   * 문항 시도를 저장합니다. ok=false면 고른 함정 칩과 문법 구조의 오답 수를 쌓습니다.
   * 취약 영역 진단은 구조별 tries/correct로 계산합니다.
   */
  function grammarAttempt(id, structure, ok, wrongChips) {
    if (!id) return null;
    var st = get();
    if (!isObj(st.grammar)) st.grammar = { items: {}, structures: {}, mri: { last: null, history: [] }, habit: normalizeGrammarHabit(null) };
    if (!isObj(st.grammar.items)) st.grammar.items = {};
    if (!isObj(st.grammar.structures)) st.grammar.structures = {};
    var cur = isObj(st.grammar.items[id]) ? st.grammar.items[id] : { done: false, tries: 0, firstTry: false, wrong: [], at: null };
    cur.tries += 1;
    if (ok) {
      cur.done = true;
      if (cur.tries === 1) cur.firstTry = true;
    }
    if (Array.isArray(wrongChips)) {
      wrongChips.forEach(function (c) {
        var t = str(c).slice(0, 40);
        if (t && cur.wrong.indexOf(t) < 0) cur.wrong.push(t);
      });
      cur.wrong = cur.wrong.slice(0, 10);
    }
    cur.at = new Date().toISOString();
    st.grammar.items[id] = cur;

    var sid = str(structure) || "etc";
    var s = isObj(st.grammar.structures[sid]) ? st.grammar.structures[sid]
      : { tries: 0, correct: 0, firstTry: 0, wrongChips: {}, at: null };
    s.tries += 1;
    if (ok) {
      s.correct += 1;
      if (cur.tries === 1) s.firstTry += 1;
    } else if (Array.isArray(wrongChips)) {
      wrongChips.forEach(function (c) {
        var t = str(c).slice(0, 40);
        if (!t) return;
        s.wrongChips[t] = Math.min(99, (Number(s.wrongChips[t]) || 0) + 1);
      });
    }
    s.at = new Date().toISOString();
    st.grammar.structures[sid] = s;

    /* v34 학습 습관 데이터: 시도·정답·풀이 시간·오늘 세트 완주 */
    if (!isObj(st.grammar.habit)) st.grammar.habit = normalizeGrammarHabit(null);
    var h = st.grammar.habit;
    var now = nowMs();
    var dayKey = C.dateKey();
    if (!isObj(h.daily[dayKey])) h.daily[dayKey] = normalizeGrammarHabitDay(null);
    var day = h.daily[dayKey];
    h.attempts += 1;
    day.attempts += 1;
    if (ok) { h.correct += 1; day.correct += 1; }
    if (ok && h.lastItemStartAt != null) {
      var ms = now - h.lastItemStartAt;
      if (!isFinite(ms) || ms < 0) ms = 0;
      if (ms > HABIT_MAX_SOLVE_MS) ms = HABIT_MAX_SOLVE_MS;
      h.totalMs += ms;
      h.solveMs += ms;
      h.solveCount += 1;
      day.ms += ms;
      day.items[str(id).slice(0, 20)] = true;
      if (Object.keys(day.items).length >= HABIT_SET_SIZE) day.setDone = true;
      h.lastItemStartAt = null;
      h.lastItemEndAt = now;
    }
    h.lastAt = dayKey;
    save();
    return { item: cur, structure: s };
  }

  /** 구조별 정답률·취약 순위 */
  function grammarStructures() {
    var s = (get().grammar && get().grammar.structures) || {};
    return Object.keys(s).map(function (k) {
      var r = s[k];
      return {
        id: k,
        tries: r.tries,
        correct: r.correct,
        firstTry: r.firstTry,
        accuracy: r.tries ? Math.round((r.correct / r.tries) * 100) : 0,
        wrongChips: r.wrongChips,
        at: r.at
      };
    }).sort(function (a, b) { return a.accuracy - b.accuracy || b.tries - a.tries; });
  }

  function grammarDoneCount() {
    var i = (get().grammar && get().grammar.items) || {};
    return Object.keys(i).filter(function (k) { return i[k] && i[k].done; }).length;
  }

  /* ---------- v34 서술형 문법 학습 습관 데이터 · MRI급 진단 ---------- */
  var HABIT_SET_SIZE = 5;
  var HABIT_MAX_SOLVE_MS = 30 * 60 * 1000;
  var HABIT_MAX_GAP_MS = 30 * 60 * 1000;
  var HABIT_GUIDE = { accuracy: 80, minutes: 10, setSize: HABIT_SET_SIZE, hintPerItem: 0.5, solveMinSec: 15, solveMaxSec: 60, gapMinSec: 10, gapMaxSec: 120 };

  function grammarHabit() {
    var g = get().grammar;
    if (!g.habit) g.habit = normalizeGrammarHabit(null);
    return g.habit;
  }
  function grammarHabitDay(create) {
    var h = grammarHabit();
    var key = C.dateKey();
    if (!isObj(h.daily[key]) && create) h.daily[key] = normalizeGrammarHabitDay(null);
    return h.daily[key] || null;
  }
  /** 문항을 열 때: 오늘 세트 시작 표시 + 직전 문항 종료 이후의 휴식 간격을 기록합니다. */
  function grammarItemOpen() {
    var h = grammarHabit();
    var day = grammarHabitDay(true);
    var now = nowMs();
    if (!day.setStarted) day.setStarted = true;
    if (h.lastItemEndAt != null && h.lastItemStartAt == null) {
      var gap = now - h.lastItemEndAt;
      if (isFinite(gap) && gap >= 0 && gap <= HABIT_MAX_GAP_MS) { h.gapMs += gap; h.gapCount += 1; }
    }
    h.lastItemStartAt = now;
    h.lastAt = C.dateKey();
    save();
    return { at: now };
  }
  /** 힌트 보기 버튼을 누를 때마다 횟수를 기록합니다. */
  function grammarHintUse() {
    var h = grammarHabit();
    var day = grammarHabitDay(true);
    h.hints += 1;
    day.hints += 1;
    h.lastAt = C.dateKey();
    save();
    return h.hints;
  }
  /** 권장 학습 목표(기준 가이드) 대비 코칭 배지 — 다른 사람 통계가 아닌 권장 목표와만 비교합니다. */
  function grammarHabitReport() {
    var h = grammarHabit();
    var today = grammarHabitDay(false) || normalizeGrammarHabitDay(null);
    var itemsDone = Object.keys(today.items || {}).length;
    var dayAcc = today.attempts ? Math.round(today.correct / today.attempts * 100) : null;
    var acc = h.attempts ? Math.round(h.correct / h.attempts * 100) : null;
    var avgSolveSec = h.solveCount ? Math.round(h.solveMs / h.solveCount / 100) / 10 : null;
    var avgGapSec = h.gapCount ? Math.round(h.gapMs / h.gapCount / 100) / 10 : null;
    var hintPerItem = h.attempts ? Math.round((h.hints / h.attempts) * 100) / 100 : h.hints;
    var todayMin = Math.round(today.ms / 600) / 100;
    var guide = HABIT_GUIDE;
    var badges = [];

    badges.push({
      id: "accuracy", label: "정답률", value: acc == null ? "—" : acc + "%", target: "권장 목표 " + guide.accuracy + "% 이상",
      ok: acc != null && acc >= guide.accuracy, status: acc == null ? "none" : (acc >= guide.accuracy ? "good" : "warn"),
      msg: acc == null ? "아직 풀이 기록이 없어요. 문장을 하나 풀면 정답률이 쌓여요."
        : acc >= guide.accuracy ? "권장 목표 " + guide.accuracy + "%를 넘었어요. 지금 페이스를 유지해요."
          : "권장 목표 " + guide.accuracy + "%보다 " + (guide.accuracy - acc) + "%p 낮아요. 틀린 구조만 다시 풀어 보세요."
    });
    badges.push({
      id: "minutes", label: "오늘 학습 시간", value: todayMin + "분", target: "권장 목표 " + guide.minutes + "분",
      ok: todayMin >= guide.minutes, status: todayMin >= guide.minutes ? "good" : (todayMin > 0 ? "warn" : "none"),
      msg: todayMin >= guide.minutes ? "오늘 " + todayMin + "분 학습 · 권장 목표 " + guide.minutes + "분을 채웠어요."
        : todayMin > 0 ? "오늘 " + todayMin + "분 · 권장 목표 " + guide.minutes + "분까지 " + Math.max(0, Math.round((guide.minutes - todayMin) * 10) / 10) + "분 남았어요."
          : "오늘은 아직 문법 학습 시간이 없어요. 권장 목표는 하루 " + guide.minutes + "분이에요."
    });
    badges.push({
      id: "hints", label: "오답 힌트 사용", value: h.attempts ? hintPerItem + "회/시도" : h.hints + "회", target: "권장 목표 문항당 " + guide.hintPerItem + "회 이하",
      ok: h.attempts > 0 && hintPerItem <= guide.hintPerItem, status: h.attempts ? (hintPerItem <= guide.hintPerItem ? "good" : "warn") : "none",
      msg: !h.attempts ? "아직 기록이 없어요."
        : hintPerItem <= guide.hintPerItem ? "힌트를 적게 봤어요(문항당 " + hintPerItem + "회). 스스로 떠올리는 힘이 붙고 있어요."
          : "힌트를 문항당 " + hintPerItem + "회 봤어요(권장 " + guide.hintPerItem + "회 이하). 먼저 10초 생각한 뒤 보는 습관을 들여 보세요."
    });
    badges.push({
      id: "pace", label: "평균 풀이 시간", value: avgSolveSec == null ? "—" : avgSolveSec + "초", target: "권장 목표 " + guide.solveMinSec + "~" + guide.solveMaxSec + "초",
      ok: avgSolveSec != null && avgSolveSec >= guide.solveMinSec && avgSolveSec <= guide.solveMaxSec,
      status: avgSolveSec == null ? "none" : (avgSolveSec >= guide.solveMinSec && avgSolveSec <= guide.solveMaxSec ? "good" : "warn"),
      msg: avgSolveSec == null ? "문장을 하나 맞히면 평균 풀이 시간이 기록돼요."
        : avgSolveSec < guide.solveMinSec ? "평균 " + avgSolveSec + "초로 빠르게 넘어가요. 힌트를 읽고 이유를 한 번 더 떠올려 봐요."
          : avgSolveSec > guide.solveMaxSec ? "평균 " + avgSolveSec + "초로 오래 머물러요. 모르면 힌트를 보고 다음 문장으로 넘어가요."
            : "평균 " + avgSolveSec + "초 · 권장 목표 " + guide.solveMinSec + "~" + guide.solveMaxSec + "초 안에 풀고 있어요."
    });
    badges.push({
      id: "gap", label: "문항 간 평균 간격", value: avgGapSec == null ? "—" : avgGapSec + "초", target: "권장 목표 " + guide.gapMinSec + "~" + guide.gapMaxSec + "초",
      ok: avgGapSec != null && avgGapSec >= guide.gapMinSec && avgGapSec <= guide.gapMaxSec,
      status: avgGapSec == null ? "none" : (avgGapSec >= guide.gapMinSec && avgGapSec <= guide.gapMaxSec ? "good" : "warn"),
      msg: avgGapSec == null ? "문항을 2개 이상 이어서 풀면 문항 사이 간격이 기록돼요."
        : avgGapSec < guide.gapMinSec ? "문항 사이 간격이 " + avgGapSec + "초로 짧아요. 10초쯤 호흡을 고르고 풀면 기억이 오래가요."
          : avgGapSec > guide.gapMaxSec ? "문항 사이 평균 간격이 " + avgGapSec + "초로 길어요. 짧게 자주 이어서 푸는 게 좋아요."
            : "문항 사이 평균 " + avgGapSec + "초 · 권장 목표 " + guide.gapMinSec + "~" + guide.gapMaxSec + "초 안이에요."
    });
    badges.push({
      id: "set", label: "오늘의 5문항 세트", value: today.setDone ? "완주" : itemsDone + "/" + guide.setSize + "문항", target: "권장 목표 오늘 " + guide.setSize + "문항 완주",
      ok: !!today.setDone, status: today.setDone ? "good" : (today.setStarted ? "warn" : "none"),
      msg: today.setDone ? "오늘의 " + guide.setSize + "문항 세트를 완주했어요!"
        : today.setStarted ? "오늘 세트를 시작했어요. " + itemsDone + "/" + guide.setSize + "문항 · " + Math.max(0, guide.setSize - itemsDone) + "문항 더 맞히면 완주예요."
          : "오늘은 아직 세트를 시작하지 않았어요. 문장 하나부터 시작해 보세요."
    });

    return {
      today: {
        ms: today.ms, minutes: todayMin, hints: today.hints, attempts: today.attempts, correct: today.correct, accuracy: dayAcc,
        itemsDone: itemsDone, setStarted: !!today.setStarted, setDone: !!today.setDone, setSize: guide.setSize,
        setPct: Math.min(100, Math.round(itemsDone / guide.setSize * 100))
      },
      totals: {
        ms: h.totalMs, minutes: Math.round(h.totalMs / 600) / 100, attempts: h.attempts, correct: h.correct, accuracy: acc,
        hints: h.hints, hintPerItem: hintPerItem, avgSolveSec: avgSolveSec, avgGapSec: avgGapSec,
        solveCount: h.solveCount, gapCount: h.gapCount
      },
      guide: guide, badges: badges
    };
  }
  /** MRI급 서술형 진단 결과를 저장합니다. */
  function grammarSaveMri(result) {
    if (!isObj(result)) return null;
    var st = get();
    if (!isObj(st.grammar)) st.grammar = { items: {}, structures: {}, mri: { last: null, history: [] }, habit: normalizeGrammarHabit(null) };
    var rec = normalizeGrammarMriResult(result);
    if (!rec) return null;
    rec.at = new Date().toISOString();
    if (!isObj(st.grammar.mri)) st.grammar.mri = { last: null, history: [] };
    st.grammar.mri.last = rec;
    st.grammar.mri.history = (Array.isArray(st.grammar.mri.history) ? st.grammar.mri.history : []).concat([rec]).slice(-20);
    save();
    return rec;
  }
  function grammarMriLast() {
    var g = get().grammar;
    return g && g.mri ? g.mri.last : null;
  }

  /* ---------- 3인 AI 튜터 프리토크 ---------- */
  function normalizeTutor(raw) {
    var out = { turns: 0, sessions: 0, log: [], tutors: {}, prefs: { tone: "balanced", ko: true } };
    if (!isObj(raw)) return out;
    if (isObj(raw.prefs)) {
      var tn = str(raw.prefs.tone);
      if (tn === "soft" || tn === "balanced" || tn === "strict") out.prefs.tone = tn;
      if (typeof raw.prefs.ko === "boolean") out.prefs.ko = raw.prefs.ko;
    }
    out.turns = Math.max(0, Math.floor(Number(raw.turns) || 0));
    out.sessions = Math.max(0, Math.floor(Number(raw.sessions) || 0));
    if (Array.isArray(raw.log)) {
      raw.log.slice(-60).forEach(function (e) {
        if (!isObj(e)) return;
        out.log.push({
          tutor: str(e.tutor).slice(0, 20),
          topic: str(e.topic).slice(0, 20),
          pron: C.clamp(Math.floor(Number(e.pron) || 0), 0, 100),
          grammar: C.clamp(Math.floor(Number(e.grammar) || 0), 0, 100),
          fluency: C.clamp(Math.floor(Number(e.fluency) || 0), 0, 100),
          text: str(e.text).slice(0, 200),
          at: str(e.at) || null
        });
      });
    }
    if (isObj(raw.tutors)) {
      Object.keys(raw.tutors).forEach(function (k) {
        var r = raw.tutors[k];
        if (!isObj(r) || !k) return;
        out.tutors[k] = {
          turns: Math.max(0, Math.floor(Number(r.turns) || 0)),
          sessions: Math.max(0, Math.floor(Number(r.sessions) || 0)),
          pron: C.clamp(Math.floor(Number(r.pron) || 0), 0, 100),
          grammar: C.clamp(Math.floor(Number(r.grammar) || 0), 0, 100),
          fluency: C.clamp(Math.floor(Number(r.fluency) || 0), 0, 100),
          at: str(r.at) || null
        };
      });
    }
    return out;
  }

  function tutorRecord(tutorId, topicId, sc) {
    var st = get();
    if (!isObj(st.tutor)) st.tutor = { turns: 0, sessions: 0, log: [], tutors: {} };
    if (!isObj(st.tutor.log)) st.tutor.log = [];
    if (!isObj(st.tutor.tutors)) st.tutor.tutors = {};
    var d = sc || {};
    var e = {
      tutor: str(tutorId).slice(0, 20),
      topic: str(topicId).slice(0, 20),
      pron: C.clamp(Math.floor(Number(d.pron) || 0), 0, 100),
      grammar: C.clamp(Math.floor(Number(d.grammar) || 0), 0, 100),
      fluency: C.clamp(Math.floor(Number(d.fluency) || 0), 0, 100),
      text: str(d.text).slice(0, 200),
      at: new Date().toISOString()
    };
    st.tutor.log.push(e);
    st.tutor.log = st.tutor.log.slice(-60);
    st.tutor.turns += 1;
    var t = isObj(st.tutor.tutors[e.tutor]) ? st.tutor.tutors[e.tutor]
      : { turns: 0, sessions: 0, pron: 0, grammar: 0, fluency: 0, at: null };
    var n = t.turns;
    t.pron = Math.round((t.pron * n + e.pron) / (n + 1));
    t.grammar = Math.round((t.grammar * n + e.grammar) / (n + 1));
    t.fluency = Math.round((t.fluency * n + e.fluency) / (n + 1));
    t.turns = n + 1;
    t.at = e.at;
    st.tutor.tutors[e.tutor] = t;
    save();
    return e;
  }

  function tutorSession(tutorId) {
    var st = get();
    if (!isObj(st.tutor)) st.tutor = { turns: 0, sessions: 0, log: [], tutors: {} };
    st.tutor.sessions += 1;
    if (!isObj(st.tutor.tutors)) st.tutor.tutors = {};
    var t = isObj(st.tutor.tutors[tutorId]) ? st.tutor.tutors[tutorId]
      : { turns: 0, sessions: 0, pron: 0, grammar: 0, fluency: 0, at: null };
    t.sessions += 1;
    st.tutor.tutors[tutorId] = t;
    save();
    return st.tutor.sessions;
  }

  function tutorLog(tutorId) {
    var log = (get().tutor && get().tutor.log) || [];
    return tutorId ? log.filter(function (e) { return e.tutor === tutorId; }) : log.slice();
  }

  /** v23 — 프리토크 교정 톤(soft·balanced·strict)과 한국어 설명 ON/OFF */
  function tutorPrefs() {
    var t = get().tutor;
    var p = (t && isObj(t.prefs)) ? t.prefs : null;
    return {
      tone: p && (p.tone === "soft" || p.tone === "balanced" || p.tone === "strict") ? p.tone : "balanced",
      ko: p && typeof p.ko === "boolean" ? p.ko : true
    };
  }

  function setTutorPrefs(patch) {
    var st = get();
    if (!isObj(st.tutor)) st.tutor = { turns: 0, sessions: 0, log: [], tutors: {}, prefs: { tone: "balanced", ko: true } };
    if (!isObj(st.tutor.prefs)) st.tutor.prefs = { tone: "balanced", ko: true };
    var p = patch || {};
    if (p.tone === "soft" || p.tone === "balanced" || p.tone === "strict") st.tutor.prefs.tone = p.tone;
    if (typeof p.ko === "boolean") st.tutor.prefs.ko = p.ko;
    save();
    return tutorPrefs();
  }

  /* ---------- 케쌤 5형식 영작 · 직역 vs 의역 ---------- */
  function normalizeKessam(raw) {
    var out = { items: {}, pairs: {} };
    if (!isObj(raw)) return out;
    if (isObj(raw.items)) {
      Object.keys(raw.items).forEach(function (k) {
        var r = raw.items[k];
        if (!isObj(r) || !k) return;
        out.items[k.slice(0, 40)] = {
          done: !!r.done,
          tries: Math.max(0, Math.floor(Number(r.tries) || 0)),
          firstTry: !!r.firstTry,
          at: str(r.at) || null
        };
      });
    }
    if (isObj(raw.pairs)) {
      Object.keys(raw.pairs).forEach(function (k) {
        var r = raw.pairs[k];
        if (!isObj(r) || !k) return;
        out.pairs[k.slice(0, 40)] = {
          heard: Math.max(0, Math.floor(Number(r.heard) || 0)),
          at: str(r.at) || null
        };
      });
    }
    return out;
  }

  function kessamRecord(id) {
    var r = get().kessam && get().kessam.items ? get().kessam.items[id] : null;
    if (!isObj(r)) return { done: false, tries: 0, firstTry: false, at: null };
    return r;
  }

  /** 영작 채점 결과를 저장합니다. 처음 맞히면 firstTry=true. */
  function kessamSave(id, ok, firstTry) {
    if (!id) return null;
    var st = get();
    if (!isObj(st.kessam)) st.kessam = { items: {}, pairs: {} };
    if (!isObj(st.kessam.items)) st.kessam.items = {};
    var cur = isObj(st.kessam.items[id]) ? st.kessam.items[id] : { done: false, tries: 0, firstTry: false, at: null };
    cur.tries = Math.max(0, Math.floor(Number(cur.tries) || 0)) + 1;
    if (ok) {
      cur.done = true;
      if (!cur.firstTry && cur.tries === 1) cur.firstTry = true;
      if (firstTry) cur.firstTry = true;
    }
    cur.at = new Date().toISOString();
    st.kessam.items[id] = cur;
    save();
    return cur;
  }

  function kessamDoneCount() {
    var i = (get().kessam && get().kessam.items) || {};
    return Object.keys(i).filter(function (k) { return i[k] && i[k].done; }).length;
  }

  function kessamPairHeard(pairId) {
    if (!pairId) return null;
    var st = get();
    if (!isObj(st.kessam)) st.kessam = { items: {}, pairs: {} };
    if (!isObj(st.kessam.pairs)) st.kessam.pairs = {};
    var cur = isObj(st.kessam.pairs[pairId]) ? st.kessam.pairs[pairId] : { heard: 0, at: null };
    cur.heard = Math.max(0, Math.floor(Number(cur.heard) || 0)) + 1;
    cur.at = new Date().toISOString();
    st.kessam.pairs[pairId] = cur;
    save();
    return cur;
  }

  function kessamPairsHeard() {
    var p = (get().kessam && get().kessam.pairs) || {};
    return Object.keys(p).filter(function (k) { return p[k] && p[k].heard > 0; }).length;
  }

  /* ---------- 영어인바디 진단 · 듀얼 멘토 ---------- */
  function normalizeTwo(raw) {
    var out = { last: null, notes: 0 };
    if (!isObj(raw)) return out;
    out.notes = Math.max(0, Math.floor(Number(raw.notes) || 0));
    if (isObj(raw.last)) {
      var ans = Array.isArray(raw.last.answers) ? raw.last.answers : [];
      var clean = [];
      for (var i = 0; i < 10; i++) {
        var v = Math.floor(Number(ans[i]) || 0);
        clean.push(v < 0 ? 0 : v > 2 ? 2 : v);
      }
      out.last = {
        answers: clean,
        pct: C.clamp(Math.floor(Number(raw.last.pct) || 0), 0, 100),
        step: C.clamp(Math.floor(Number(raw.last.step) || 1), 1, 9),
        courseId: str(raw.last.courseId).slice(0, 20),
        at: str(raw.last.at) || null
      };
    }
    return out;
  }

  /** 진단 결과를 저장합니다. (app이 KingTwoMentor.diagnose 결과를 넘깁니다) */
  function twoSave(result) {
    if (!result) return null;
    var st = get();
    if (!isObj(st.two)) st.two = { last: null, notes: 0 };
    st.two.last = {
      answers: (result.answers || []).slice(0, 10),
      pct: C.clamp(Math.floor(Number(result.pct) || 0), 0, 100),
      step: C.clamp(Math.floor(Number(result.step) || 1), 1, 9),
      courseId: str(result.course ? result.course.id : "").slice(0, 20),
      at: new Date().toISOString()
    };
    save();
    return st.two.last;
  }

  function twoLast() {
    return get().two ? get().two.last : null;
  }

  function twoNoteSeen() {
    var st = get();
    if (!isObj(st.two)) st.two = { last: null, notes: 0 };
    st.two.notes += 1;
    save();
    return st.two.notes;
  }

  /* ---------- 한 장 중국어 지도 ---------- */
  function normalizeNodetour(raw) {
    var out = { maps: {} };
    if (!isObj(raw) || !isObj(raw.maps)) return out;
    Object.keys(raw.maps).forEach(function (k) {
      var r = raw.maps[k];
      if (!isObj(r) || !k) return;
      out.maps[k.slice(0, 40)] = {
        done: !!r.done,
        heard: Math.max(0, Math.floor(Number(r.heard) || 0)),
        spoke: Math.max(0, Math.floor(Number(r.spoke) || 0)),
        at: str(r.at) || null
      };
    });
    return out;
  }

  function nodetourRecord(id) {
    var r = get().nodetour && get().nodetour.maps ? get().nodetour.maps[id] : null;
    if (!isObj(r)) return { done: false, heard: 0, spoke: 0, at: null };
    return r;
  }

  /** 지도 학습 상태를 바꿉니다. patch: {done, heard:true, spoke:n} */
  function nodetourMark(id, patch) {
    if (!id) return null;
    var st = get();
    if (!isObj(st.nodetour)) st.nodetour = { maps: {} };
    if (!isObj(st.nodetour.maps)) st.nodetour.maps = {};
    var cur = isObj(st.nodetour.maps[id]) ? st.nodetour.maps[id] : { done: false, heard: 0, spoke: 0, at: null };
    var p = patch || {};
    if (p.done) cur.done = true;
    if (p.heard) cur.heard = Math.max(0, Math.floor(Number(cur.heard) || 0)) + 1;
    if (typeof p.spoke === "number") cur.spoke = Math.max(0, Math.floor(p.spoke));
    if (p.undone) cur.done = false;
    cur.at = new Date().toISOString();
    st.nodetour.maps[id] = cur;
    save();
    return cur;
  }

  function nodetourDoneCount() {
    var m = (get().nodetour && get().nodetour.maps) || {};
    return Object.keys(m).filter(function (k) { return m[k] && m[k].done; }).length;
  }

  function nodetourSpokenCount() {
    var m = (get().nodetour && get().nodetour.maps) || {};
    return Object.keys(m).filter(function (k) { return m[k] && m[k].spoke > 0; }).length;
  }

  /* ---------- 🥚 에그 스토리 · 파닉스 ---------- */
  function normalizeEgg(raw) {
    var out = {
      stories: {}, chant: { plays: 0, lines: 0 },
      expand: { tries: 0, good: 0, saved: 0 },
      phonics: { sets: {} },
      pictures: { seen: {}, quiz: { tries: 0, best: 0, at: null } }
    };
    if (!isObj(raw)) return out;
    if (isObj(raw.chant)) {
      out.chant.plays = Math.max(0, Math.floor(Number(raw.chant.plays) || 0));
      out.chant.lines = Math.max(0, Math.floor(Number(raw.chant.lines) || 0));
    }
    if (isObj(raw.expand)) {
      out.expand.tries = Math.max(0, Math.floor(Number(raw.expand.tries) || 0));
      out.expand.good = Math.max(0, Math.floor(Number(raw.expand.good) || 0));
      out.expand.saved = Math.max(0, Math.floor(Number(raw.expand.saved) || 0));
    }
    if (isObj(raw.stories)) {
      Object.keys(raw.stories).forEach(function (k) {
        var r = raw.stories[k];
        if (!isObj(r) || !k) return;
        var heard = {};
        if (isObj(r.heard)) {
          Object.keys(r.heard).forEach(function (i) {
            var n = Math.floor(Number(i));
            if (n >= 0) heard[String(n)] = Math.max(0, Math.floor(Number(r.heard[i]) || 0));
          });
        }
        var answers = {};
        if (isObj(r.answers)) {
          Object.keys(r.answers).forEach(function (id) {
            var a = r.answers[id];
            if (!isObj(a)) return;
            answers[id.slice(0, 40)] = {
              text: str(a.text).slice(0, 300),
              score: C.clamp(Math.floor(Number(a.score) || 0), 0, 100),
              ok: !!a.ok,
              at: str(a.at) || null
            };
          });
        }
        out.stories[k.slice(0, 40)] = {
          heard: heard,
          answers: answers,
          chant: Math.max(0, Math.floor(Number(r.chant) || 0)),
          done: !!r.done,
          xp: Math.max(0, Math.floor(Number(r.xp) || 0)),
          at: str(r.at) || null
        };
      });
    }
    if (isObj(raw.phonics) && isObj(raw.phonics.sets)) {
      Object.keys(raw.phonics.sets).forEach(function (k) {
        var r = raw.phonics.sets[k];
        if (!isObj(r) || !k) return;
        var heard = {};
        if (isObj(r.heard)) {
          Object.keys(r.heard).forEach(function (w) {
            if (r.heard[w]) heard[w.slice(0, 30)] = Math.max(0, Math.floor(Number(r.heard[w]) || 0));
          });
        }
        out.phonics.sets[k.slice(0, 40)] = {
          heard: heard,
          right: Math.max(0, Math.floor(Number(r.right) || 0)),
          tries: Math.max(0, Math.floor(Number(r.tries) || 0)),
          done: !!r.done,
          xp: Math.max(0, Math.floor(Number(r.xp) || 0)),
          at: str(r.at) || null
        };
      });
    }
    if (isObj(raw.pictures)) {
      if (isObj(raw.pictures.seen)) {
        Object.keys(raw.pictures.seen).forEach(function (k) {
          out.pictures.seen[k.slice(0, 40)] = Math.max(0, Math.floor(Number(raw.pictures.seen[k]) || 0));
        });
      }
      if (isObj(raw.pictures.quiz)) {
        out.pictures.quiz.tries = Math.max(0, Math.floor(Number(raw.pictures.quiz.tries) || 0));
        out.pictures.quiz.best = C.clamp(Math.floor(Number(raw.pictures.quiz.best) || 0), 0, 100);
        out.pictures.quiz.at = str(raw.pictures.quiz.at) || null;
      }
    }
    return out;
  }

  function eggStory(id) {
    var r = get().egg && get().egg.stories ? get().egg.stories[id] : null;
    if (!isObj(r)) return { heard: {}, answers: {}, chant: 0, done: false, xp: 0, at: null };
    return r;
  }

  function eggStoryState(id) {
    var st = get();
    if (!isObj(st.egg)) st.egg = normalizeEgg(null);
    if (!isObj(st.egg.stories)) st.egg.stories = {};
    if (!isObj(st.egg.stories[id])) {
      st.egg.stories[id] = { heard: {}, answers: {}, chant: 0, done: false, xp: 0, at: null };
    }
    var r = st.egg.stories[id];
    if (!isObj(r.heard)) r.heard = {};
    if (!isObj(r.answers)) r.answers = {};
    return r;
  }

  /** 문장 카드를 콕 눌러 들었을 때 그 줄을 기록합니다. */
  function eggLineHeard(id, index) {
    if (!id) return null;
    var r = eggStoryState(id);
    var key = String(Math.max(0, Math.floor(Number(index) || 0)));
    r.heard[key] = Math.max(0, Math.floor(Number(r.heard[key]) || 0)) + 1;
    r.at = new Date().toISOString();
    save();
    return r.heard;
  }

  /** 리듬 챈트를 끝까지 들은 횟수를 셉니다. */
  function eggChantPlayed(id, lines) {
    var st = get();
    if (!isObj(st.egg)) st.egg = normalizeEgg(null);
    if (!isObj(st.egg.chant)) st.egg.chant = { plays: 0, lines: 0 };
    st.egg.chant.plays = Math.max(0, Math.floor(Number(st.egg.chant.plays) || 0)) + 1;
    st.egg.chant.lines = Math.max(0, Math.floor(Number(st.egg.chant.lines) || 0)) + Math.max(0, Math.floor(Number(lines) || 0));
    if (id) {
      var r = eggStoryState(id);
      r.chant = Math.max(0, Math.floor(Number(r.chant) || 0)) + 1;
      r.at = new Date().toISOString();
    }
    save();
    return st.egg.chant;
  }

  /** 「나라면?」 답 한 번을 기록합니다. */
  function eggExpandTried(id, promptId, result) {
    var d = result || {};
    var st = get();
    if (!isObj(st.egg)) st.egg = normalizeEgg(null);
    if (!isObj(st.egg.expand)) st.egg.expand = { tries: 0, good: 0, saved: 0 };
    st.egg.expand.tries = Math.max(0, Math.floor(Number(st.egg.expand.tries) || 0)) + 1;
    if (d.ok) st.egg.expand.good = Math.max(0, Math.floor(Number(st.egg.expand.good) || 0)) + 1;
    if (id && promptId) {
      var r = eggStoryState(id);
      r.answers[String(promptId).slice(0, 40)] = {
        text: str(d.text).slice(0, 300),
        score: C.clamp(Math.floor(Number(d.score) || 0), 0, 100),
        ok: !!d.ok,
        at: new Date().toISOString()
      };
      r.at = new Date().toISOString();
    }
    save();
    return st.egg.expand;
  }

  function eggExpandSaved() {
    var st = get();
    if (!isObj(st.egg)) st.egg = normalizeEgg(null);
    if (!isObj(st.egg.expand)) st.egg.expand = { tries: 0, good: 0, saved: 0 };
    st.egg.expand.saved = Math.max(0, Math.floor(Number(st.egg.expand.saved) || 0)) + 1;
    save();
    return st.egg.expand;
  }

  /** 스토리를 끝까지 봤을 때 한 번만 XP를 줍니다. */
  function eggFinish(id, xp) {
    if (!id) return { first: false, xp: 0 };
    var r = eggStoryState(id);
    var first = !r.done;
    var got = 0;
    if (first) {
      got = Math.max(0, Math.floor(Number(xp) || 0));
      r.xp = got;
    }
    r.done = true;
    r.at = new Date().toISOString();
    save();
    if (got) addXp(got);
    return { first: first, xp: got };
  }

  function eggDoneCount() {
    var s = (get().egg && get().egg.stories) || {};
    return Object.keys(s).filter(function (k) { return s[k] && s[k].done; }).length;
  }

  function eggChantStats() {
    var e = get().egg || {};
    var c = e.chant || {};
    return { plays: Math.max(0, Math.floor(Number(c.plays) || 0)), lines: Math.max(0, Math.floor(Number(c.lines) || 0)) };
  }

  function eggPhonicsSet(id) {
    var r = get().egg && get().egg.phonics && get().egg.phonics.sets ? get().egg.phonics.sets[id] : null;
    if (!isObj(r)) return { heard: {}, right: 0, tries: 0, done: false, xp: 0, at: null };
    return r;
  }

  function eggPhonicsState(id) {
    var st = get();
    if (!isObj(st.egg)) st.egg = normalizeEgg(null);
    if (!isObj(st.egg.phonics)) st.egg.phonics = { sets: {} };
    if (!isObj(st.egg.phonics.sets)) st.egg.phonics.sets = {};
    if (!isObj(st.egg.phonics.sets[id])) {
      st.egg.phonics.sets[id] = { heard: {}, right: 0, tries: 0, done: false, xp: 0, at: null };
    }
    var r = st.egg.phonics.sets[id];
    if (!isObj(r.heard)) r.heard = {};
    return r;
  }

  function eggPhonicsHeard(setId, word) {
    if (!setId || !word) return null;
    var r = eggPhonicsState(setId);
    r.heard[String(word).slice(0, 30)] = Math.max(0, Math.floor(Number(r.heard[word]) || 0)) + 1;
    r.at = new Date().toISOString();
    save();
    return r.heard;
  }

  /** 소리 고르기 정답/오답을 셉니다. */
  function eggPhonicsAnswer(setId, ok) {
    if (!setId) return null;
    var r = eggPhonicsState(setId);
    r.tries = Math.max(0, Math.floor(Number(r.tries) || 0)) + 1;
    if (ok) r.right = Math.max(0, Math.floor(Number(r.right) || 0)) + 1;
    r.at = new Date().toISOString();
    save();
    return r;
  }

  function eggPhonicsFinish(setId, xp) {
    if (!setId) return { first: false, xp: 0 };
    var r = eggPhonicsState(setId);
    var first = !r.done;
    var got = 0;
    if (first) {
      got = Math.max(0, Math.floor(Number(xp) || 0));
      r.xp = got;
    }
    r.done = true;
    r.at = new Date().toISOString();
    save();
    if (got) addXp(got);
    return { first: first, xp: got };
  }

  function eggPhonicsDoneCount() {
    var s = (get().egg && get().egg.phonics && get().egg.phonics.sets) || {};
    return Object.keys(s).filter(function (k) { return s[k] && s[k].done; }).length;
  }

  function eggPictureSeen(id) {
    if (!id) return null;
    var st = get();
    if (!isObj(st.egg)) st.egg = normalizeEgg(null);
    if (!isObj(st.egg.pictures)) st.egg.pictures = { seen: {}, quiz: { tries: 0, best: 0, at: null } };
    if (!isObj(st.egg.pictures.seen)) st.egg.pictures.seen = {};
    st.egg.pictures.seen[id] = Math.max(0, Math.floor(Number(st.egg.pictures.seen[id]) || 0)) + 1;
    save();
    return st.egg.pictures.seen;
  }

  function eggPictureSeenCount() {
    var s = (get().egg && get().egg.pictures && get().egg.pictures.seen) || {};
    return Object.keys(s).length;
  }

  function eggPictureQuizDone(score, total) {
    var st = get();
    if (!isObj(st.egg)) st.egg = normalizeEgg(null);
    if (!isObj(st.egg.pictures)) st.egg.pictures = { seen: {}, quiz: { tries: 0, best: 0, at: null } };
    if (!isObj(st.egg.pictures.quiz)) st.egg.pictures.quiz = { tries: 0, best: 0, at: null };
    var pct = total ? Math.round((Math.max(0, Number(score) || 0) / Number(total)) * 100) : 0;
    pct = C.clamp(pct, 0, 100);
    var q = st.egg.pictures.quiz;
    q.tries = Math.max(0, Math.floor(Number(q.tries) || 0)) + 1;
    q.best = Math.max(C.clamp(Math.floor(Number(q.best) || 0), 0, 100), pct);
    q.at = new Date().toISOString();
    save();
    return q;
  }

  function eggPictureQuizStats() {
    var q = (get().egg && get().egg.pictures && get().egg.pictures.quiz) || {};
    return { tries: Math.max(0, Math.floor(Number(q.tries) || 0)), best: C.clamp(Math.floor(Number(q.best) || 0), 0, 100) };
  }

  /* ============================================================
   * v24 — 링글식 CAFP 진단 · 패러프레이징 · 브리핑 토론 · 3초 스피드 입트기
   * ============================================================ */

  var RINGLE_MODES = ["grammar", "native", "both"];

  function normalizeRingle(raw) {
    var out = {
      reports: [],
      prefs: { mode: "both" },
      briefs: {},
      speak: { runs: 0, done: 0, wrong: {}, last: null, bestStreak: 0 }
    };
    if (!isObj(raw)) return out;
    if (Array.isArray(raw.reports)) {
      out.reports = raw.reports.filter(function (r) {
        return isObj(r) && Array.isArray(r.areas) && r.areas.length === 4;
      }).slice(0, 20).map(function (r) {
        return {
          id: str(r.id) || String(Math.random()).slice(2),
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(r.at)) ? r.at : C.dateKey(),
          mode: str(r.mode) || "tutor",
          title: str(r.title),
          overall: C.clamp(Math.floor(Number(r.overall) || 0), 0, 100),
          level: C.clamp(Number(r.level) || 1, 1, 9),
          areas: r.areas.map(function (a) {
            return {
              id: str(a.id),
              ko: str(a.ko),
              emoji: str(a.emoji),
              score: C.clamp(Math.floor(Number(a.score) || 0), 0, 100),
              level: C.clamp(Number(a.level) || 1, 1, 9),
              estimated: !!a.estimated
            };
          }),
          grades: isObj(r.grades) ? r.grades : {},
          tips: Array.isArray(r.tips) ? r.tips.filter(isObj).slice(0, 3) : [],
          turns: Array.isArray(r.turns) ? r.turns.filter(isObj).slice(0, 12) : [],
          note: str(r.note)
        };
      });
    }
    if (isObj(raw.prefs) && RINGLE_MODES.indexOf(raw.prefs.mode) >= 0) out.prefs.mode = raw.prefs.mode;
    if (isObj(raw.briefs)) {
      Object.keys(raw.briefs).forEach(function (id) {
        var b = raw.briefs[id];
        if (!isObj(b)) return;
        out.briefs[id] = {
          done: !!b.done,
          answers: Array.isArray(b.answers) ? b.answers.slice(0, 5).map(function (a) { return str(a); }) : [],
          score: C.clamp(Math.floor(Number(b.score) || 0), 0, 100),
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(b.at)) ? b.at : C.dateKey()
        };
      });
    }
    if (isObj(raw.speak)) {
      out.speak.runs = Math.max(0, Math.floor(Number(raw.speak.runs) || 0));
      out.speak.done = Math.max(0, Math.floor(Number(raw.speak.done) || 0));
      out.speak.bestStreak = Math.max(0, Math.floor(Number(raw.speak.bestStreak) || 0));
      if (isObj(raw.speak.wrong)) {
        Object.keys(raw.speak.wrong).forEach(function (k) {
          if (raw.speak.wrong[k]) out.speak.wrong[k] = 1;
        });
      }
      if (isObj(raw.speak.last)) out.speak.last = raw.speak.last;
    }
    return out;
  }

  function ringlePrefs() {
    return get().ringle.prefs;
  }

  function setRinglePrefs(patch) {
    var p = get().ringle.prefs;
    var n = patch || {};
    if (RINGLE_MODES.indexOf(n.mode) >= 0) p.mode = n.mode;
    save();
    return p;
  }

  function ringleReports() {
    return get().ringle.reports.slice();
  }

  function ringleLast() {
    var list = get().ringle.reports;
    return list.length ? list[0] : null;
  }

  function ringleReportById(id) {
    var list = get().ringle.reports;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /** CAFP 리포트를 저장합니다. 같은 날 같은 모드·제목의 리포트는 새로 쌓습니다. */
  function addRingleReport(rep) {
    if (!isObj(rep) || !Array.isArray(rep.areas) || rep.areas.length !== 4) return null;
    var st = get();
    var cur = st.ringle.reports;
    var same = null;
    if (cur.length && rep.id && cur[0].id === rep.id) same = cur[0];
    if (same) return same;
    var rec = {
      id: str(rep.id) || String(Date.now()),
      at: str(rep.at) || C.dateKey(),
      mode: str(rep.mode) || "tutor",
      title: str(rep.title),
      overall: C.clamp(Math.floor(Number(rep.overall) || 0), 0, 100),
      level: C.clamp(Number(rep.level) || 1, 1, 9),
      areas: rep.areas.map(function (a) {
        return {
          id: str(a.id), ko: str(a.ko), emoji: str(a.emoji),
          score: C.clamp(Math.floor(Number(a.score) || 0), 0, 100),
          level: C.clamp(Number(a.level) || 1, 1, 9),
          estimated: !!a.estimated
        };
      }),
      grades: isObj(rep.grades) ? rep.grades : {},
      tips: Array.isArray(rep.tips) ? rep.tips.filter(isObj).slice(0, 3) : [],
      turns: Array.isArray(rep.turns) ? rep.turns.filter(isObj).slice(0, 12) : [],
      note: str(rep.note)
    };
    cur.unshift(rec);
    st.ringle.reports = cur.slice(0, 20);
    save();
    return rec;
  }

  function ringleBrief(id) {
    var b = get().ringle.briefs[str(id)];
    return b || { done: false, answers: [], score: 0, at: null };
  }

  function ringleBriefDone(id, patch) {
    var st = get();
    var cur = st.ringle.briefs[str(id)] || { done: false, answers: [], score: 0, at: null };
    var p = patch || {};
    cur.done = true;
    if (Array.isArray(p.answers)) cur.answers = p.answers.slice(0, 5).map(function (a) { return str(a); });
    if (typeof p.score === "number") cur.score = C.clamp(Math.floor(p.score), 0, 100);
    cur.at = C.dateKey();
    st.ringle.briefs[str(id)] = cur;
    save();
    return cur;
  }

  function ringleBriefCount() {
    var briefs = get().ringle.briefs;
    return Object.keys(briefs).filter(function (k) { return briefs[k] && briefs[k].done; }).length;
  }

  function ringleSpeakItem(id, ok) {
    var st = get();
    var sp = st.ringle.speak;
    sp.done = Math.max(0, Math.floor(Number(sp.done) || 0)) + 1;
    if (ok) delete sp.wrong[str(id)];
    else sp.wrong[str(id)] = 1;
    save();
    return sp;
  }

  function ringleSpeakRun(sum) {
    var st = get();
    var sp = st.ringle.speak;
    var s = sum || {};
    sp.runs = Math.max(0, Math.floor(Number(sp.runs) || 0)) + 1;
    sp.last = {
      at: C.dateKey(),
      total: Math.max(0, Math.floor(Number(s.total) || 0)),
      good: Math.max(0, Math.floor(Number(s.good) || 0)),
      hit: C.clamp(Math.floor(Number(s.hit) || 0), 0, 100)
    };
    sp.bestStreak = Math.max(sp.bestStreak || 0, Math.floor(Number(s.good) || 0));
    save();
    return sp;
  }

  function ringleSpeakStats() {
    var sp = get().ringle.speak;
    return {
      runs: Math.max(0, Math.floor(Number(sp.runs) || 0)),
      done: Math.max(0, Math.floor(Number(sp.done) || 0)),
      bestStreak: Math.max(0, Math.floor(Number(sp.bestStreak) || 0)),
      last: sp.last || null,
      wrong: sp.wrong || {}
    };
  }

  /* ---------- v25: 최선(순환 4스킬 · 어원 · 2중 첨삭) ---------- */
  function normalizeChoiceQuiz(x) {
    return isObj(x)
      ? { done: !!x.done, score: C.clamp(Math.floor(Number(x.score) || 0), 0, 100), at: /^\d{4}-\d{2}-\d{2}$/.test(str(x.at)) ? x.at : null }
      : { done: false, score: 0, at: null };
  }
  function normalizeChosen(raw) {
    var out = { topics: {}, essays: [] };
    if (!isObj(raw)) return out;
    if (isObj(raw.topics)) {
      Object.keys(raw.topics).forEach(function (id) {
        var t = raw.topics[id];
        if (!isObj(t) || !id) return;
        var vocab = {};
        if (isObj(t.vocab)) Object.keys(t.vocab).forEach(function (w) { if (t.vocab[w]) vocab[str(w)] = true; });
        var speak = {};
        if (isObj(t.speak)) Object.keys(t.speak).forEach(function (k) { if (t.speak[k]) speak[str(k)] = true; });
        var es = isObj(t.essay) ? t.essay : {};
        out.topics[id] = {
          vocab: vocab,
          read: normalizeChoiceQuiz(t.read),
          listen: normalizeChoiceQuiz(t.listen),
          speak: speak,
          essay: {
            done: !!es.done,
            score: C.clamp(Math.floor(Number(es.score) || 0), 0, 100),
            text: str(es.text).slice(0, 2000),
            at: /^\d{4}-\d{2}-\d{2}$/.test(str(es.at)) ? es.at : null
          }
        };
      });
    }
    if (Array.isArray(raw.essays)) {
      out.essays = raw.essays.filter(isObj).slice(0, 20).map(function (e) {
        return {
          topicId: str(e.topicId), text: str(e.text).slice(0, 2000),
          score: C.clamp(Math.floor(Number(e.score) || 0), 0, 100),
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(e.at)) ? e.at : null
        };
      });
    }
    return out;
  }

  function chosenTopicRec(id) {
    var st = get();
    var key = str(id);
    if (!st.chosen.topics[key]) {
      st.chosen.topics[key] = {
        vocab: {}, read: { done: false, score: 0, at: null }, listen: { done: false, score: 0, at: null },
        speak: {}, essay: { done: false, score: 0, text: "", at: null }
      };
    }
    return st.chosen.topics[key];
  }
  function chosenRecord(id) { return chosenTopicRec(id); }
  function chosenMarkVocab(id, word, on) {
    var r = chosenTopicRec(id);
    if (on === false) delete r.vocab[str(word)];
    else r.vocab[str(word)] = true;
    save();
    return r;
  }
  function chosenSaveQuiz(id, kind, score, passed) {
    var r = chosenTopicRec(id);
    var k = kind === "listen" ? "listen" : "read";
    var sc = C.clamp(Math.floor(Number(score) || 0), 0, 100);
    r[k].score = Math.max(Number(r[k].score) || 0, sc);
    if (passed !== false) r[k].done = true;
    r[k].at = C.dateKey();
    save();
    return r[k];
  }
  function chosenMarkSpeak(id, idx) {
    var r = chosenTopicRec(id);
    r.speak[String(idx)] = true;
    save();
    return r;
  }
  function chosenAddEssay(id, text, score) {
    var st = get();
    var r = chosenTopicRec(id);
    var key = str(id);
    var sc = C.clamp(Math.floor(Number(score) || 0), 0, 100);
    r.essay = { done: true, score: sc, text: str(text).slice(0, 2000), at: C.dateKey() };
    st.chosen.essays.unshift({ topicId: key, text: str(text).slice(0, 2000), score: sc, at: C.dateKey() });
    st.chosen.essays = st.chosen.essays.slice(0, 20);
    save();
    return r.essay;
  }
  function chosenTopicProgress(id) {
    var st = get();
    var key = str(id);
    var rec = st.chosen.topics[key] || { vocab: {}, read: {}, listen: {}, speak: {}, essay: {} };
    var CH = global.KING_CHOSEN;
    var topic = CH ? CH.topicById(key) : { vocab: [], speaking: [] };
    var totalVocab = (topic.vocab || []).length || 6;
    var vDone = Object.keys(rec.vocab || {}).filter(function (k) { return rec.vocab[k]; }).length;
    var vocabAll = vDone >= totalVocab;
    var sTotal = (topic.speaking || []).length || 3;
    var sDone = Object.keys(rec.speak || {}).filter(function (k) { return rec.speak[k]; }).length;
    var speakAll = sDone >= sTotal;
    var parts = [vocabAll, !!(rec.read && rec.read.done), !!(rec.listen && rec.listen.done), speakAll, !!(rec.essay && rec.essay.done)];
    var doneParts = parts.filter(Boolean).length;
    return {
      vocabDone: vDone, vocabTotal: totalVocab, vocabAll: vocabAll,
      read: !!(rec.read && rec.read.done), listen: !!(rec.listen && rec.listen.done),
      speakDone: sDone, speakTotal: sTotal, speakAll: speakAll,
      essay: !!(rec.essay && rec.essay.done), doneParts: doneParts,
      pct: Math.round((doneParts / parts.length) * 100), done: doneParts === parts.length,
      steps: [vocabAll, !!(rec.read && rec.read.done), !!(rec.listen && rec.listen.done), speakAll, !!(rec.essay && rec.essay.done)]
    };
  }
  function chosenDoneCount() {
    var st = get();
    var CH = global.KING_CHOSEN;
    var ids = CH ? CH.TOPICS.map(function (t) { return t.id; }) : Object.keys(st.chosen.topics);
    return ids.filter(function (id) { return chosenTopicProgress(id).done; }).length;
  }
  function chosenEssays() { return get().chosen.essays.slice(); }

  /* ---------- v25: 정이조(3분 리뷰 · 약점 클리닉 · WING) ---------- */
  function normalizeJeongijo(raw) {
    var out = {
      reviews: { runs: 0, best: 0, last: null, sets: {} },
      clinic: { tries: 0, cleared: {} },
      points: 0, history: []
    };
    if (!isObj(raw)) return out;
    if (isObj(raw.reviews)) {
      out.reviews.runs = Math.max(0, Math.floor(Number(raw.reviews.runs) || 0));
      out.reviews.best = C.clamp(Math.floor(Number(raw.reviews.best) || 0), 0, 100);
      if (isObj(raw.reviews.last)) {
        out.reviews.last = {
          setId: str(raw.reviews.last.setId),
          score: C.clamp(Math.floor(Number(raw.reviews.last.score) || 0), 0, 100),
          weak: Array.isArray(raw.reviews.last.weak) ? raw.reviews.last.weak.filter(function (x) { return typeof x === "string"; }) : [],
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(raw.reviews.last.at)) ? raw.reviews.last.at : null
        };
      }
      if (isObj(raw.reviews.sets)) {
        Object.keys(raw.reviews.sets).forEach(function (id) {
          var s = raw.reviews.sets[id];
          if (!isObj(s) || !id) return;
          out.reviews.sets[id] = {
            score: C.clamp(Math.floor(Number(s.score) || 0), 0, 100),
            weak: Array.isArray(s.weak) ? s.weak.filter(function (x) { return typeof x === "string"; }) : [],
            at: /^\d{4}-\d{2}-\d{2}$/.test(str(s.at)) ? s.at : null
          };
        });
      }
    }
    if (isObj(raw.clinic)) {
      out.clinic.tries = Math.max(0, Math.floor(Number(raw.clinic.tries) || 0));
      if (isObj(raw.clinic.cleared)) {
        Object.keys(raw.clinic.cleared).forEach(function (t) {
          var c = raw.clinic.cleared[t];
          if (!isObj(c) || !t) return;
          out.clinic.cleared[t] = { count: Math.max(0, Math.floor(Number(c.count) || 0)), at: /^\d{4}-\d{2}-\d{2}$/.test(str(c.at)) ? c.at : null };
        });
      }
    }
    out.points = Math.max(0, Math.floor(Number(raw.points) || 0));
    if (Array.isArray(raw.history)) out.history = raw.history.filter(isObj).slice(0, 20);
    return out;
  }
  function jgRecordReview(setId, result) {
    var st = get();
    var j = st.jeongijo;
    var r = result || {};
    var score = C.clamp(Math.floor(Number(r.score) || 0), 0, 100);
    var weak = Array.isArray(r.weak) ? r.weak.slice() : [];
    var reward = Math.max(0, Math.floor(Number(r.reward) || (r.passed ? 3 : 1)));
    j.reviews.runs += 1;
    j.reviews.best = Math.max(j.reviews.best, score);
    j.reviews.last = { setId: str(setId), score: score, weak: weak, at: C.dateKey() };
    j.reviews.sets[str(setId)] = { score: score, weak: weak, at: C.dateKey() };
    j.points += reward;
    j.history.unshift({ type: "review", setId: str(setId), score: score, weak: weak, reward: reward, at: C.dateKey() });
    j.history = j.history.slice(0, 20);
    save();
    return j.reviews.last;
  }
  function jgRecordClinic(type, passed) {
    var st = get();
    var j = st.jeongijo;
    var t = str(type);
    if (passed) {
      var old = j.clinic.cleared[t] || { count: 0 };
      j.clinic.cleared[t] = { count: old.count + 1, at: C.dateKey() };
      j.points += 2;
      j.history.unshift({ type: "clinic", clinicType: t, passed: true, reward: 2, at: C.dateKey() });
    } else {
      j.clinic.tries += 1;
      j.history.unshift({ type: "clinic", clinicType: t, passed: false, reward: 0, at: C.dateKey() });
    }
    j.history = j.history.slice(0, 20);
    save();
    return j.clinic;
  }
  function jgPoints() { return get().jeongijo.points; }
  function jgReviews() { return get().jeongijo.reviews; }
  function jgCleared() { return get().jeongijo.clinic.cleared; }
  function jgLastWeak() {
    var r = get().jeongijo.reviews;
    if (r.last && Array.isArray(r.last.weak)) return r.last.weak.slice();
    return [];
  }
  function jgStage() {
    var J = global.KING_JEONGIJO;
    var p = jgPoints();
    if (J) return J.stageFor(p);
    return { index: 0, name: "Wind", ko: "바람", emoji: "🌬️", points: p, toNext: 4, pct: 0 };
  }

  /* ---------- v25: 뇌새김(그림 카드 · 발음 파형 · 12×10 엔진) ---------- */
  function normalizeNoesegim(raw) {
    var out = {
      cards: { seen: {} },
      match: { tries: 0, best: 0, last: null },
      wave: { tries: 0, best: 0, last: null },
      engine: { learned: {}, quiz: { tries: 0, right: 0 } }
    };
    if (!isObj(raw)) return out;
    if (isObj(raw.cards) && isObj(raw.cards.seen)) {
      Object.keys(raw.cards.seen).forEach(function (id) { if (raw.cards.seen[id]) out.cards.seen[str(id)] = true; });
    }
    if (isObj(raw.match)) {
      out.match.tries = Math.max(0, Math.floor(Number(raw.match.tries) || 0));
      out.match.best = Math.max(0, Math.floor(Number(raw.match.best) || 0));
      if (isObj(raw.match.last)) out.match.last = { right: Math.max(0, Math.floor(Number(raw.match.last.right) || 0)), total: Math.max(0, Math.floor(Number(raw.match.last.total) || 0)), at: /^\d{4}-\d{2}-\d{2}$/.test(str(raw.match.last.at)) ? raw.match.last.at : null };
    }
    if (isObj(raw.wave)) {
      out.wave.tries = Math.max(0, Math.floor(Number(raw.wave.tries) || 0));
      out.wave.best = C.clamp(Math.floor(Number(raw.wave.best) || 0), 0, 100);
      if (isObj(raw.wave.last)) out.wave.last = { overall: C.clamp(Math.floor(Number(raw.wave.last.overall) || 0), 0, 100), stress: C.clamp(Math.floor(Number(raw.wave.last.stress) || 0), 0, 100), rhythm: C.clamp(Math.floor(Number(raw.wave.last.rhythm) || 0), 0, 100), speed: C.clamp(Math.floor(Number(raw.wave.last.speed) || 0), 0, 100), text: str(raw.wave.last.text), at: /^\d{4}-\d{2}-\d{2}$/.test(str(raw.wave.last.at)) ? raw.wave.last.at : null };
    }
    if (isObj(raw.engine)) {
      if (isObj(raw.engine.learned)) Object.keys(raw.engine.learned).forEach(function (k) { if (raw.engine.learned[k]) out.engine.learned[str(k)] = true; });
      if (isObj(raw.engine.quiz)) {
        out.engine.quiz.tries = Math.max(0, Math.floor(Number(raw.engine.quiz.tries) || 0));
        out.engine.quiz.right = Math.max(0, Math.floor(Number(raw.engine.quiz.right) || 0));
      }
    }
    return out;
  }
  function nsCardSeen(id) {
    var st = get();
    st.noesegim.cards.seen[str(id)] = true;
    save();
    return st.noesegim.cards.seen;
  }
  function nsCardSeenCount() {
    var seen = get().noesegim.cards.seen;
    return Object.keys(seen).filter(function (k) { return seen[k]; }).length;
  }
  function nsMatchDone(right, total) {
    var m = get().noesegim.match;
    m.tries += 1;
    m.best = Math.max(m.best, Math.floor(Number(right) || 0));
    m.last = { right: Math.max(0, Math.floor(Number(right) || 0)), total: Math.max(0, Math.floor(Number(total) || 0)), at: C.dateKey() };
    save();
    return m;
  }
  function nsWaveResult(entry) {
    var w = get().noesegim.wave;
    var e = entry || {};
    var ov = C.clamp(Math.floor(Number(e.overall) || 0), 0, 100);
    w.tries += 1;
    w.best = Math.max(w.best, ov);
    w.last = {
      overall: ov, stress: C.clamp(Math.floor(Number(e.stress) || 0), 0, 100),
      rhythm: C.clamp(Math.floor(Number(e.rhythm) || 0), 0, 100),
      speed: C.clamp(Math.floor(Number(e.speed) || 0), 0, 100),
      text: str(e.text), at: C.dateKey()
    };
    save();
    return w.last;
  }
  function nsWaveStats() { return get().noesegim.wave; }
  function nsMatchStats() { return get().noesegim.match; }
  function nsLearnCombo(key) {
    var st = get();
    st.noesegim.engine.learned[str(key)] = true;
    save();
    return st.noesegim.engine.learned;
  }
  function nsComboLearned(key) { return !!get().noesegim.engine.learned[str(key)]; }
  function nsLearnedCount() {
    var l = get().noesegim.engine.learned;
    return Object.keys(l).filter(function (k) { return l[k]; }).length;
  }
  function nsEngineQuiz(tries, right) {
    var q = get().noesegim.engine.quiz;
    q.tries += Math.max(0, Math.floor(Number(tries) || 0));
    q.right += Math.max(0, Math.floor(Number(right) || 0));
    save();
    return q;
  }

  /* ---------- v26: 스픽(Speak) — 100문장 카운터 · 무음 모드 · 맞춤 레슨 · 사이드 퀘스트 · 리프레셔 · 레벨 ---------- */
  function normalizeSpeak26(raw) {
    var out = {
      todayKey: null, todaySpoken: 0, totalSpoken: 0, history: {},
      silent: false,
      drills: {},
      custom: [], customSeq: 0,
      quest: { tries: 0, best: 0, last: null, sets: {} },
      refresher: { runs: 0, last: null, packs: {} }
    };
    if (!isObj(raw)) return out;
    out.todayKey = /^\d{4}-\d{2}-\d{2}$/.test(str(raw.todayKey)) ? raw.todayKey : null;
    out.todaySpoken = Math.max(0, Math.floor(Number(raw.todaySpoken) || 0));
    out.totalSpoken = Math.max(0, Math.floor(Number(raw.totalSpoken) || 0));
    if (isObj(raw.history)) {
      Object.keys(raw.history).forEach(function (k) {
        var v = Math.floor(Number(raw.history[k]) || 0);
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v > 0) out.history[k] = v;
      });
    }
    out.silent = !!raw.silent;
    if (isObj(raw.drills)) {
      Object.keys(raw.drills).forEach(function (id) {
        var d = raw.drills[id];
        if (!isObj(d) || !id) return;
        var pr = {};
        if (isObj(d.practice)) Object.keys(d.practice).forEach(function (k) { if (d.practice[k]) pr[str(k)] = true; });
        out.drills[id] = {
          learn: !!d.learn, practice: pr, apply: !!d.apply, done: !!d.done,
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(d.at)) ? d.at : null
        };
      });
    }
    if (Array.isArray(raw.custom)) {
      out.custom = raw.custom.filter(function (c) {
        return isObj(c) && str(c.id) && str(c.topic) && Array.isArray(c.expressions) && Array.isArray(c.drills) && isObj(c.mission);
      }).slice(0, 30).map(function (c) {
        return {
          id: str(c.id), topic: str(c.topic).slice(0, 80), title: str(c.title).slice(0, 60),
          emoji: str(c.emoji) || "✨", tint: str(c.tint) || "yellow",
          catId: str(c.catId), catName: str(c.catName),
          expressions: c.expressions.slice(0, 6).map(function (e) {
            return { en: str(e && e.en), ko: str(e && e.ko), tip: str(e && e.tip) };
          }),
          drills: c.drills.slice(0, 4).map(function (d) {
            return {
              q: str(d && d.q),
              choices: (Array.isArray(d && d.choices) ? d.choices : []).slice(0, 4).map(str),
              answer: C.clamp(Math.floor(Number(d && d.answer) || 0), 0, 3),
              why: str(d && d.why)
            };
          }),
          mission: {
            title: str(c.mission && c.mission.title),
            situation: str(c.mission && c.mission.situation),
            turns: ((c.mission && Array.isArray(c.mission.turns)) ? c.mission.turns : []).slice(0, 5).map(function (t) {
              return {
                partner: str(t && t.partner), partnerKo: str(t && t.partnerKo),
                my: str(t && t.my), myKo: str(t && t.myKo)
              };
            })
          },
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(c.at)) ? c.at : null,
          done: !!c.done,
          doneAt: /^\d{4}-\d{2}-\d{2}$/.test(str(c.doneAt)) ? c.doneAt : null
        };
      });
    }
    out.customSeq = Math.max(out.custom.length, Math.floor(Number(raw.customSeq) || 0));
    if (isObj(raw.quest)) {
      out.quest.tries = Math.max(0, Math.floor(Number(raw.quest.tries) || 0));
      out.quest.best = C.clamp(Math.floor(Number(raw.quest.best) || 0), 0, 100);
      if (isObj(raw.quest.last)) {
        out.quest.last = {
          setId: str(raw.quest.last.setId),
          right: Math.max(0, Math.floor(Number(raw.quest.last.right) || 0)),
          total: Math.max(1, Math.floor(Number(raw.quest.last.total) || 4)),
          score: C.clamp(Math.floor(Number(raw.quest.last.score) || 0), 0, 100),
          sec: Math.max(0, Math.floor(Number(raw.quest.last.sec) || 0)),
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(raw.quest.last.at)) ? raw.quest.last.at : null
        };
      }
      if (isObj(raw.quest.sets)) {
        Object.keys(raw.quest.sets).forEach(function (id) {
          var s = raw.quest.sets[id];
          if (!isObj(s) || !id) return;
          var best = C.clamp(Math.floor(Number(s.best) || 0), 0, 100);
          out.quest.sets[id] = { best: best, done: !!s.done || best >= 75, at: /^\d{4}-\d{2}-\d{2}$/.test(str(s.at)) ? s.at : null };
        });
      }
    }
    if (isObj(raw.refresher)) {
      out.refresher.runs = Math.max(0, Math.floor(Number(raw.refresher.runs) || 0));
      if (isObj(raw.refresher.last)) {
        out.refresher.last = {
          packId: str(raw.refresher.last.packId),
          sec: Math.max(0, Math.floor(Number(raw.refresher.last.sec) || 0)),
          count: Math.max(0, Math.floor(Number(raw.refresher.last.count) || 0)),
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(raw.refresher.last.at)) ? raw.refresher.last.at : null
        };
      }
      if (isObj(raw.refresher.packs)) {
        Object.keys(raw.refresher.packs).forEach(function (id) {
          var p = raw.refresher.packs[id];
          if (!isObj(p) || !id) return;
          out.refresher.packs[id] = {
            done: !!p.done, sec: Math.max(0, Math.floor(Number(p.sec) || 0)),
            at: /^\d{4}-\d{2}-\d{2}$/.test(str(p.at)) ? p.at : null
          };
        });
      }
    }
    return out;
  }

  /** 날짜가 바뀌면 오늘 발화 수를 0으로 되돌리고 어제 기록은 history에 남깁니다. 총 누적은 유지. */
  function spRoll() {
    var st = get();
    var sk = st.speak26;
    var today = C.dateKey();
    if (sk.todayKey !== today) {
      if (sk.todayKey && sk.todaySpoken > 0) sk.history[sk.todayKey] = sk.todaySpoken;
      sk.todayKey = today;
      sk.todaySpoken = 0;
      var cutoff = C.addDays(today, -60);
      Object.keys(sk.history).forEach(function (k) { if (k < cutoff) delete sk.history[k]; });
      save();
    }
    return sk;
  }
  function spAddSpoken(n) {
    var sk = spRoll();
    var add = (typeof n === "undefined") ? 1 : Math.max(0, Math.floor(Number(n) || 0));
    if (add > 0) {
      sk.todaySpoken += add;
      sk.totalSpoken += add;
      sk.history[sk.todayKey] = sk.todaySpoken;
      save();
    }
    return sk.todaySpoken;
  }
  function spCounter() {
    var sk = spRoll();
    var goal = (global.KING_SPEAK26 && global.KING_SPEAK26.DAILY_GOAL) || 100;
    return {
      today: sk.todaySpoken, goal: goal,
      pct: C.clamp(Math.round((sk.todaySpoken / goal) * 100), 0, 100),
      remaining: Math.max(0, goal - sk.todaySpoken), done: sk.todaySpoken >= goal,
      total: sk.totalSpoken, todayKey: sk.todayKey
    };
  }
  function spSilent() { return spRoll().silent; }
  function spSetSilent(on) {
    var sk = spRoll();
    sk.silent = !!on;
    save();
    return sk.silent;
  }
  function spDrillRec(id) {
    var sk = spRoll();
    var key = str(id);
    if (!sk.drills[key]) sk.drills[key] = { learn: false, practice: {}, apply: false, done: false, at: null };
    return sk.drills[key];
  }
  function spDrill(id) { return spDrillRec(id); }
  function spMarkLearn(id) {
    var r = spDrillRec(id);
    r.learn = true;
    save();
    return r;
  }
  function spMarkPractice(id, subIdx) {
    var r = spDrillRec(id);
    r.practice[String(subIdx)] = true;
    save();
    return r;
  }
  function spFinishDrill(id) {
    var r = spDrillRec(id);
    r.apply = true;
    r.done = true;
    r.at = C.dateKey();
    save();
    return r;
  }
  function spDrillDoneCount() {
    var sk = spRoll();
    var ids = (global.KING_SPEAK26 && global.KING_SPEAK26.DRILLS)
      ? global.KING_SPEAK26.DRILLS.map(function (d) { return d.id; }) : Object.keys(sk.drills);
    var n = 0;
    ids.forEach(function (id) { if (sk.drills[id] && sk.drills[id].done) n += 1; });
    return n;
  }
  function spCustomList() { return spRoll().custom.slice(); }
  function spCustomGet(id) {
    var list = spRoll().custom;
    for (var i = 0; i < list.length; i++) if (list[i].id === str(id)) return list[i];
    return null;
  }
  function spFindCustom(topic) {
    var key = str(topic).replace(/\s+/g, " ").trim().toLowerCase();
    if (!key) return null;
    var list = spRoll().custom;
    for (var i = 0; i < list.length; i++) {
      if (str(list[i].topic).replace(/\s+/g, " ").trim().toLowerCase() === key) return list[i];
    }
    return null;
  }
  function spAddCustom(lesson) {
    var sk = spRoll();
    var l = lesson || {};
    var n = sk.customSeq;
    var id;
    do { n += 1; id = "cus" + n; } while (sk.custom.some(function (c) { return c.id === id; }));
    sk.customSeq = n;
    var rec = {
      id: id, topic: str(l.topic), title: str(l.title) || str(l.topic), emoji: str(l.emoji) || "✨", tint: str(l.tint) || "yellow",
      catId: str(l.catId), catName: str(l.catName),
      expressions: Array.isArray(l.expressions) ? l.expressions : [],
      drills: Array.isArray(l.drills) ? l.drills : [],
      mission: isObj(l.mission) ? l.mission : { title: "", situation: "", turns: [] },
      at: C.dateKey(), done: false, doneAt: null
    };
    sk.custom.unshift(rec);
    sk.custom = sk.custom.slice(0, 30);
    save();
    return rec;
  }
  function spDeleteCustom(id) {
    var sk = spRoll();
    var key = str(id);
    var before = sk.custom.length;
    sk.custom = sk.custom.filter(function (c) { return c.id !== key; });
    if (sk.custom.length === before) return false;
    save();
    return true;
  }
  function spMarkCustomDone(id) {
    var sk = spRoll();
    var rec = null;
    sk.custom.forEach(function (c) { if (c.id === str(id)) rec = c; });
    if (!rec) return null;
    rec.done = true;
    rec.doneAt = C.dateKey();
    save();
    return rec;
  }
  function spCustomDoneCount() {
    return spRoll().custom.filter(function (c) { return !!c.done; }).length;
  }
  function spRecordQuest(setId, result) {
    var sk = spRoll();
    var q = sk.quest;
    var r = result || {};
    var right = Math.max(0, Math.floor(Number(r.right) || 0));
    var total = Math.max(1, Math.floor(Number(r.total) || 4));
    var score = C.clamp(Math.round((right / total) * 100), 0, 100);
    var sec = Math.max(0, Math.floor(Number(r.sec) || 0));
    var key = str(setId);
    q.tries += 1;
    q.best = Math.max(q.best, score);
    q.last = { setId: key, right: right, total: total, score: score, sec: sec, at: C.dateKey() };
    var old = q.sets[key] || { best: 0, done: false, at: null };
    q.sets[key] = { best: Math.max(old.best, score), done: old.done || score >= 75, at: C.dateKey() };
    save();
    return q.last;
  }
  function spQuestDoneCount() {
    var sk = spRoll();
    var ids = (global.KING_SPEAK26 && global.KING_SPEAK26.QUEST_SETS)
      ? global.KING_SPEAK26.QUEST_SETS.map(function (s) { return s.id; }) : Object.keys(sk.quest.sets);
    var n = 0;
    ids.forEach(function (id) { if (sk.quest.sets[id] && sk.quest.sets[id].done) n += 1; });
    return n;
  }
  function spRefRecord(packId, sec, count) {
    var sk = spRoll();
    var r = sk.refresher;
    var key = str(packId);
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var c = Math.max(0, Math.floor(Number(count) || 0));
    r.runs += 1;
    r.last = { packId: key, sec: s, count: c, at: C.dateKey() };
    var old = r.packs[key] || { done: false, sec: 0, at: null };
    r.packs[key] = { done: true, sec: old.sec ? Math.min(old.sec, s || old.sec) : s, at: C.dateKey() };
    save();
    return r.last;
  }
  function spRefDoneCount() {
    var sk = spRoll();
    var packs = (global.KING_SPEAK26 && global.KING_SPEAK26.refresherPacks)
      ? global.KING_SPEAK26.refresherPacks(global.KING_DATA) : [];
    var ids = packs.length ? packs.map(function (p) { return p.id; }) : Object.keys(sk.refresher.packs);
    var n = 0;
    ids.forEach(function (id) { if (sk.refresher.packs[id] && sk.refresher.packs[id].done) n += 1; });
    return n;
  }
  function spLevel() {
    var sk = spRoll();
    var stats = {
      totalSpoken: sk.totalSpoken,
      customDone: spCustomDoneCount(),
      questDone: spQuestDoneCount(),
      drillDone: spDrillDoneCount(),
      refDone: spRefDoneCount()
    };
    var points = spLevelPoints(stats);
    var M = global.KING_SPEAK26;
    var lv = M ? M.levelFor(points) : { level: 1, name: "단어·인사", emoji: "🌱", pct: 0, points: points, toNext: 15, next: null };
    lv.points = points;
    lv.stats = stats;
    return lv;
  }
  function spLevelPoints(stats) {
    if (global.KING_SPEAK26 && global.KING_SPEAK26.levelPoints) return global.KING_SPEAK26.levelPoints(stats);
    var s = stats || {};
    return (Number(s.totalSpoken) || 0) + (Number(s.customDone) || 0) * 8 + (Number(s.questDone) || 0) * 6 + (Number(s.drillDone) || 0) * 10 + (Number(s.refDone) || 0) * 4;
  }

  /* ---------- v27: 포도스피킹(Podo Speaking) 더블팩 — 예습 게이지 · 1:1 세션 · 맞춤 복습 큐 ---------- */
  function normalizePoAnalysis(raw) {
    if (!isObj(raw)) return null;
    return {
      turns: Math.max(0, Math.floor(Number(raw.turns) || 0)),
      ok: Math.max(0, Math.floor(Number(raw.ok) || 0)),
      fixed: Math.max(0, Math.floor(Number(raw.fixed) || 0)),
      ko: Math.max(0, Math.floor(Number(raw.ko) || 0)),
      fluency: C.clamp(Math.floor(Number(raw.fluency) || 0), 0, 100),
      vocab: C.clamp(Math.floor(Number(raw.vocab) || 0), 0, 100),
      complexity: C.clamp(Math.floor(Number(raw.complexity) || 0), 0, 100),
      overall: C.clamp(Math.floor(Number(raw.overall) || 0), 0, 100),
      grade: str(raw.grade)
    };
  }
  function sanitizePoTurn(t) {
    if (!isObj(t)) return null;
    var m = isObj(t.model) ? t.model : {};
    var tu = isObj(t.tutor) ? t.tutor : {};
    var corr = isObj(t.correction) ? { wrong: str(t.correction.wrong), right: str(t.correction.right), why: str(t.correction.why) } : null;
    var kind = t.kind === "ok" ? "ok" : (t.kind === "ko" ? "ko" : "fixed");
    return {
      turnId: str(t.turnId), promptKo: str(t.promptKo), my: str(t.my), kind: kind, ok: kind === "ok",
      tutor: { text: str(tu.text), kana: str(tu.kana), romaji: str(tu.romaji), ko: str(tu.ko) },
      model: { text: str(m.text), kana: str(m.kana), romaji: str(m.romaji), ko: str(m.ko), tip: str(m.tip) },
      correction: corr
    };
  }
  function sanitizePoSession(s) {
    if (!isObj(s) || !Array.isArray(s.turns) || !s.turns.length) return null;
    var turns = s.turns.slice(0, 12).map(sanitizePoTurn).filter(Boolean);
    if (!turns.length) return null;
    var out = {
      lang: s.lang === "en" ? "en" : "ja", courseId: str(s.courseId),
      at: /^\d{4}-\d{2}-\d{2}$/.test(str(s.at)) ? s.at : C.dateKey(), turns: turns
    };
    var an = normalizePoAnalysis(s.analysis);
    if (an) out.analysis = an;
    return out;
  }
  function normalizePodo27(raw) {
    var out = {
      lang: "ja", course: { ja: null, en: null }, prepMode: "8", prep: {},
      last: null, history: [], srs: {}, srsOrder: [],
      stats: { sessions: 0, turns: 0, ok: 0, fixed: 0, ko: 0, quizRight: 0, quizWrong: 0 }
    };
    if (!isObj(raw)) return out;
    var P = global.KING_PODO27;
    function validCourse(lang, id) {
      var v = str(id);
      if (!v) return null;
      if (P && P.courseById) {
        var c = P.courseById(v);
        return c && c.lang === lang ? v : null;
      }
      return v;
    }
    out.lang = raw.lang === "en" ? "en" : "ja";
    if (isObj(raw.course)) {
      out.course.ja = validCourse("ja", raw.course.ja);
      out.course.en = validCourse("en", raw.course.en);
    }
    out.prepMode = raw.prepMode === "1" ? "1" : "8";
    if (isObj(raw.prep)) {
      Object.keys(raw.prep).forEach(function (cid) {
        var rec = raw.prep[cid];
        if (!isObj(rec) || !isObj(rec.done) || !str(cid)) return;
        var done = {};
        Object.keys(rec.done).forEach(function (k) { if (rec.done[k] && typeof k === "string") done[k] = true; });
        out.prep[str(cid)] = { done: done, at: /^\d{4}-\d{2}-\d{2}$/.test(str(rec.at)) ? rec.at : null };
      });
    }
    if (isObj(raw.stats)) {
      ["sessions", "turns", "ok", "fixed", "ko", "quizRight", "quizWrong"].forEach(function (k) {
        out.stats[k] = Math.max(0, Math.floor(Number(raw.stats[k]) || 0));
      });
    }
    out.last = sanitizePoSession(raw.last);
    if (Array.isArray(raw.history)) {
      out.history = raw.history.slice(0, 20).map(function (h) {
        if (!isObj(h)) return null;
        return {
          lang: h.lang === "en" ? "en" : "ja", courseId: str(h.courseId),
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(h.at)) ? h.at : null,
          turns: Math.max(0, Math.floor(Number(h.turns) || 0)),
          overall: C.clamp(Math.floor(Number(h.overall) || 0), 0, 100)
        };
      }).filter(Boolean);
    }
    if (isObj(raw.srs)) {
      Object.keys(raw.srs).forEach(function (k) {
        var s = raw.srs[k];
        if (!isObj(s) || !k) return;
        out.srs[k] = {
          id: str(s.id), lang: s.lang === "en" ? "en" : "ja", courseId: str(s.courseId),
          text: str(s.text), ko: str(s.ko), tip: str(s.tip), wrong: str(s.wrong),
          kind: str(s.kind) || "fixed", why: str(s.why),
          count: Math.max(0, Math.floor(Number(s.count) || 0)),
          rightCount: Math.max(0, Math.floor(Number(s.rightCount) || 0)),
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(s.at)) ? s.at : null
        };
      });
      var order = [];
      if (Array.isArray(raw.srsOrder)) {
        raw.srsOrder.forEach(function (k) { if (typeof k === "string" && out.srs[k] && order.indexOf(k) < 0) order.push(k); });
      }
      Object.keys(out.srs).forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); });
      out.srsOrder = order;
    }
    return out;
  }

  function pm() { return get().podo27; }
  function poLang() { return pm().lang; }
  function poSetLang(lang) {
    var st = pm();
    st.lang = lang === "en" ? "en" : "ja";
    save();
    return st.lang;
  }
  function poCourseId(lang) {
    var l = lang || poLang();
    var st = pm();
    if (st.course[l]) return st.course[l];
    var P = global.KING_PODO27;
    return P ? P.defaultCourseId(l) : null;
  }
  function poSetCourse(lang, id) {
    var l = lang === "en" ? "en" : "ja";
    var st = pm();
    st.course[l] = str(id) || null;
    save();
    return st.course[l];
  }
  function poPrepMode() { return pm().prepMode; }
  function poSetPrepMode(m) {
    var st = pm();
    st.prepMode = m === "1" ? "1" : "8";
    save();
    return st.prepMode;
  }
  function poPrepMap(courseId) {
    var st = pm();
    var rec = st.prep[str(courseId)];
    return rec ? rec.done : {};
  }
  function poPrepMark(courseId, key) {
    var st = pm();
    var cid = str(courseId);
    if (!cid || !str(key)) return false;
    if (!st.prep[cid]) st.prep[cid] = { done: {}, at: null };
    if (st.prep[cid].done[key]) return false;
    st.prep[cid].done[key] = true;
    st.prep[cid].at = C.dateKey();
    save();
    return true;
  }
  function poPrepReset(courseId) {
    var st = pm();
    delete st.prep[str(courseId)];
    save();
  }
  function poSaveSession(session) {
    var st = pm();
    var s = sanitizePoSession(session);
    if (!s) return null;
    var an = normalizePoAnalysis(session.analysis);
    if (an) s.analysis = an;
    st.last = s;
    st.history.unshift({
      lang: s.lang, courseId: s.courseId, at: s.at, turns: s.turns.length,
      overall: (s.analysis && s.analysis.overall) || 0
    });
    st.history = st.history.slice(0, 20);
    st.stats.sessions += 1;
    s.turns.forEach(function (t) {
      st.stats.turns += 1;
      if (t.kind === "ok") st.stats.ok += 1;
      else if (t.kind === "ko") st.stats.ko += 1;
      else st.stats.fixed += 1;
    });
    save();
    return s;
  }
  function poLast() { return pm().last; }
  function poHistory() { return pm().history.slice(); }
  function poAddSrs(items) {
    var st = pm();
    var added = 0;
    (Array.isArray(items) ? items : []).forEach(function (it) {
      if (!isObj(it) || !str(it.id) || !str(it.text)) return;
      var key = (it.lang === "en" ? "en" : "ja") + "|" + str(it.courseId) + "|" + str(it.id);
      if (st.srs[key]) return;
      st.srs[key] = {
        id: str(it.id), lang: it.lang === "en" ? "en" : "ja", courseId: str(it.courseId),
        text: str(it.text), ko: str(it.ko), tip: str(it.tip), wrong: str(it.wrong),
        kind: str(it.kind) || "fixed", why: str(it.why), count: 0, rightCount: 0, at: C.dateKey()
      };
      st.srsOrder.push(key);
      added += 1;
    });
    if (added) save();
    return added;
  }
  function poSrsList() {
    var st = pm();
    return st.srsOrder.map(function (k) { return st.srs[k]; }).filter(Boolean);
  }
  function poSrsCount() { return pm().srsOrder.length; }
  function poSrsAnswer(key, ok) {
    var st = pm();
    var it = st.srs[str(key)];
    if (!it) return null;
    it.count += 1;
    if (ok) it.rightCount += 1;
    save();
    return it;
  }
  function poQuizAnswer(ok) {
    var st = pm();
    if (ok) st.stats.quizRight += 1; else st.stats.quizWrong += 1;
    save();
    return st.stats;
  }
  function poStats() {
    var st = pm();
    return {
      sessions: st.stats.sessions, turns: st.stats.turns, ok: st.stats.ok,
      fixed: st.stats.fixed, ko: st.stats.ko, quizRight: st.stats.quizRight, quizWrong: st.stats.quizWrong
    };
  }

  /* ---------- v28 엘리아 팩 (ELEA) ---------- */
  var ELEA_AREAS = ["listening", "speaking", "reading", "writing", "voca", "grammar"];
  var ELEA_FALLBACK_LEVELS = ["a0-beginner", "a0-starter", "a1-explorer", "a1-builder", "a2-navigator", "a2-communicator", "b1-presenter", "b1-leader"];

  function eleaValidLevel(id) {
    var E = global.KING_ELEA28;
    if (E && E.levelById) return !!E.levelById(id);
    return ELEA_FALLBACK_LEVELS.indexOf(id) >= 0;
  }
  function eleaEmptyProg() {
    return {
      vocab: {},
      speak: {},
      grammar: { answers: {}, tries: 0, right: 0, done: false },
      mapping: { fields: {}, summary: "", done: false },
      writing: { answers: {}, draft: "", score: 0, done: false, at: null }
    };
  }
  function normalizeEleaProg(raw) {
    var out = eleaEmptyProg();
    if (!isObj(raw)) return out;
    if (isObj(raw.vocab)) {
      Object.keys(raw.vocab).forEach(function (k) { if (raw.vocab[k] && str(k)) out.vocab[str(k)] = true; });
    }
    if (isObj(raw.speak)) {
      Object.keys(raw.speak).forEach(function (k) {
        var r = raw.speak[k];
        if (!isObj(r) || !str(k)) return;
        out.speak[str(k)] = {
          done: !!r.done, corrected: !!r.corrected, spoken: !!r.spoken,
          attempts: Math.max(0, Math.floor(Number(r.attempts) || 0))
        };
      });
    }
    if (isObj(raw.grammar)) {
      if (isObj(raw.grammar.answers)) {
        Object.keys(raw.grammar.answers).forEach(function (k) { if (raw.grammar.answers[k] && /^\d+$/.test(k)) out.grammar.answers[k] = true; });
      }
      out.grammar.tries = Math.max(0, Math.floor(Number(raw.grammar.tries) || 0));
      out.grammar.right = Math.max(0, Math.floor(Number(raw.grammar.right) || 0));
      out.grammar.done = !!raw.grammar.done;
    }
    if (isObj(raw.mapping)) {
      if (isObj(raw.mapping.fields)) Object.keys(raw.mapping.fields).forEach(function (k) { if (raw.mapping.fields[k] && str(k)) out.mapping.fields[str(k)] = true; });
      out.mapping.summary = str(raw.mapping.summary).slice(0, 300);
      out.mapping.done = !!raw.mapping.done;
    }
    if (isObj(raw.writing)) {
      if (isObj(raw.writing.answers)) {
        Object.keys(raw.writing.answers).forEach(function (k) {
          if (str(k)) out.writing.answers[str(k)] = str(raw.writing.answers[k]).slice(0, 400);
        });
      }
      out.writing.draft = str(raw.writing.draft).slice(0, 2000);
      out.writing.score = C.clamp(Math.floor(Number(raw.writing.score) || 0), 0, 100);
      out.writing.done = !!raw.writing.done;
      out.writing.at = /^\d{4}-\d{2}-\d{2}$/.test(str(raw.writing.at)) ? raw.writing.at : null;
    }
    return out;
  }
  function normalizeElea28(raw) {
    var out = {
      level: "a0-beginner",
      progress: {},
      activity: { listening: 0, speaking: 0, reading: 0, writing: 0, voca: 0, grammar: 0 },
      monthly: {},
      history: [],
      assigned: null,
      baseline: null,
      tutor: { sessions: 0, turns: 0, corrected: 0, spoken: 0 },
      stats: { mappings: 0, writings: 0, supplements: 0 }
    };
    if (!isObj(raw)) return out;
    out.level = eleaValidLevel(str(raw.level)) ? str(raw.level) : out.level;
    if (isObj(raw.progress)) {
      Object.keys(raw.progress).forEach(function (lid) {
        if (eleaValidLevel(lid) && isObj(raw.progress[lid])) out.progress[lid] = normalizeEleaProg(raw.progress[lid]);
      });
    }
    if (isObj(raw.activity)) {
      ELEA_AREAS.forEach(function (a) { out.activity[a] = Math.max(0, Math.floor(Number(raw.activity[a]) || 0)); });
    }
    if (isObj(raw.monthly)) {
      Object.keys(raw.monthly).forEach(function (m) {
        if (!/^\d{4}-\d{2}$/.test(m) || !isObj(raw.monthly[m])) return;
        var rec = { areas: {}, days: {} };
        ELEA_AREAS.forEach(function (a) { rec.areas[a] = Math.max(0, Math.floor(Number((raw.monthly[m].areas || {})[a]) || 0)); });
        if (isObj(raw.monthly[m].days)) {
          Object.keys(raw.monthly[m].days).forEach(function (k) {
            var n = Math.floor(Number(raw.monthly[m].days[k]) || 0);
            if (/^\d{4}-\d{2}-\d{2}$/.test(k) && n > 0) rec.days[k] = Math.min(999, n);
          });
        }
        out.monthly[m] = rec;
      });
    }
    if (Array.isArray(raw.history)) {
      out.history = raw.history.filter(isObj).slice(0, 300).map(function (h) {
        return {
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(h.at)) ? str(h.at) : null,
          area: ELEA_AREAS.indexOf(h.area) >= 0 ? h.area : "voca",
          amount: Math.max(0, Math.floor(Number(h.amount) || 0)),
          kind: str(h.kind).slice(0, 20)
        };
      });
    }
    if (isObj(raw.assigned) && /^\d{4}-\d{2}$/.test(str(raw.assigned.month))) {
      var asg = { month: raw.assigned.month, at: /^\d{4}-\d{2}-\d{2}$/.test(str(raw.assigned.at)) ? raw.assigned.at : null, areas: [], tasks: [], done: {} };
      if (Array.isArray(raw.assigned.areas)) raw.assigned.areas.forEach(function (a) { if (ELEA_AREAS.indexOf(a) >= 0 && asg.areas.indexOf(a) < 0) asg.areas.push(a); });
      if (Array.isArray(raw.assigned.tasks)) {
        raw.assigned.tasks.slice(0, 4).forEach(function (t) {
          if (!isObj(t) || !str(t.id) || ELEA_AREAS.indexOf(t.area) < 0) return;
          asg.tasks.push({ id: str(t.id), area: t.area, title: str(t.title).slice(0, 120), desc: str(t.desc).slice(0, 200), levelId: str(t.levelId) });
        });
      }
      if (isObj(raw.assigned.done)) {
        Object.keys(raw.assigned.done).forEach(function (k) {
          var d = raw.assigned.done[k];
          if (!isObj(d) || !str(k)) return;
          asg.done[k] = { correct: Math.max(0, Math.floor(Number(d.correct) || 0)), total: Math.max(0, Math.floor(Number(d.total) || 0)), at: /^\d{4}-\d{2}-\d{2}$/.test(str(d.at)) ? d.at : null };
        });
      }
      out.assigned = asg;
    }
    if (isObj(raw.baseline) && /^\d{4}-\d{2}$/.test(str(raw.baseline.month)) && isObj(raw.baseline.scores)) {
      var bsc = {};
      ELEA_AREAS.forEach(function (a) { bsc[a] = C.clamp(Math.floor(Number(raw.baseline.scores[a]) || 0), 0, 100); });
      out.baseline = { month: raw.baseline.month, scores: bsc };
    }
    if (isObj(raw.tutor)) {
      ["sessions", "turns", "corrected", "spoken"].forEach(function (k) { out.tutor[k] = Math.max(0, Math.floor(Number(raw.tutor[k]) || 0)); });
    }
    if (isObj(raw.stats)) {
      ["mappings", "writings", "supplements"].forEach(function (k) { out.stats[k] = Math.max(0, Math.floor(Number(raw.stats[k]) || 0)); });
    }
    return out;
  }

  function em() { return get().elea28; }
  function elLevel() { return em().level; }
  function elSetLevel(id) {
    var st = em();
    st.level = eleaValidLevel(str(id)) ? str(id) : "a0-beginner";
    save();
    return st.level;
  }
  function elProg(levelId) {
    var st = em();
    var id = str(levelId) || st.level;
    if (!isObj(st.progress[id])) st.progress[id] = eleaEmptyProg();
    return st.progress[id];
  }
  function elProgress(levelId) {
    var st = em();
    var id = str(levelId) || st.level;
    return isObj(st.progress[id]) ? st.progress[id] : eleaEmptyProg();
  }
  function elRecordActivity(area, amount, kind) {
    if (ELEA_AREAS.indexOf(area) < 0) return;
    var amt = Math.max(0, Math.floor(Number(amount) || 0));
    if (!amt) return;
    var st = em();
    st.activity[area] = Math.max(0, Math.floor(Number(st.activity[area]) || 0)) + amt;
    var today = C.dateKey();
    var month = today.slice(0, 7);
    if (!isObj(st.monthly[month])) st.monthly[month] = { areas: {}, days: {} };
    var m = st.monthly[month];
    m.areas[area] = Math.max(0, Math.floor(Number(m.areas[area]) || 0)) + amt;
    m.days[today] = Math.min(999, Math.max(0, Math.floor(Number(m.days[today]) || 0)) + 1);
    st.history.unshift({ at: today, area: area, amount: amt, kind: str(kind).slice(0, 20) });
    st.history = st.history.slice(0, 300);
    save();
  }
  function elVocabMark(levelId, wordId) {
    if (!str(wordId)) return { first: false, count: 0 };
    var rec = elProg(levelId);
    if (rec.vocab[wordId]) return { first: false, count: Object.keys(rec.vocab).length };
    rec.vocab[wordId] = true;
    elRecordActivity("voca", 4, "vocab");
    save();
    return { first: true, count: Object.keys(rec.vocab).length };
  }
  function elSpeak(levelId, turnId, result) {
    var rec = elProg(levelId);
    var cur = isObj(rec.speak[turnId]) ? rec.speak[turnId] : { done: false, corrected: false, spoken: false, attempts: 0 };
    var first = !!(result && result.done && !cur.done);
    if (result) {
      if (result.done) cur.done = true;
      if (result.corrected) cur.corrected = true;
      if (result.spoken) cur.spoken = true;
      cur.attempts = Math.max(cur.attempts, Math.max(0, Math.floor(Number(result.attempts) || 0)));
    }
    rec.speak[turnId] = cur;
    if (first) elRecordActivity("speaking", cur.corrected ? 5 : 6, "tutor");
    save();
    return { first: first, rec: cur };
  }
  function elTutorSession(res) {
    var st = em();
    res = res || {};
    st.tutor.sessions += 1;
    st.tutor.turns += Math.max(0, Math.floor(Number(res.turns) || 0));
    st.tutor.corrected += Math.max(0, Math.floor(Number(res.corrected) || 0));
    st.tutor.spoken += Math.max(0, Math.floor(Number(res.spoken) || 0));
    save();
    return st.tutor;
  }
  function elGrammar(levelId, qIdx, ok, total) {
    var rec = elProg(levelId);
    rec.grammar.tries += 1;
    var first = false;
    if (ok) {
      first = !rec.grammar.answers[qIdx];
      rec.grammar.answers[qIdx] = true;
      rec.grammar.right += 1;
      var n = Object.keys(rec.grammar.answers).length;
      var tot = Math.max(1, Math.floor(Number(total) || 1));
      if (n >= tot) rec.grammar.done = true;
      if (first) elRecordActivity("grammar", 4, "grammar");
    }
    save();
    return { first: first, right: rec.grammar.right, tries: rec.grammar.tries, allDone: !!rec.grammar.done };
  }
  function elMapField(levelId, key, total) {
    if (!str(key)) return { allDone: false, count: 0 };
    var rec = elProg(levelId);
    var first = !rec.mapping.fields[key];
    rec.mapping.fields[key] = true;
    var count = Object.keys(rec.mapping.fields).length;
    var tot = Math.max(1, Math.floor(Number(total) || 1));
    if (first) elRecordActivity("reading", 2, "mapping-field");
    save();
    return { allDone: count >= tot, first: first, count: count };
  }
  function elMapComplete(levelId) {
    var rec = elProg(levelId);
    if (rec.mapping.done) return { first: false };
    rec.mapping.done = true;
    var st = em();
    st.stats.mappings += 1;
    elRecordActivity("reading", 10, "mapping");
    save();
    return { first: true };
  }
  function elMappingSummary(levelId, text) {
    var rec = elProg(levelId);
    rec.mapping.summary = str(text).slice(0, 300);
    save();
    return rec.mapping.summary;
  }
  function elWriteSave(levelId, answers, draft, score) {
    var rec = elProg(levelId);
    var first = !rec.writing.done;
    var clean = {};
    if (isObj(answers)) {
      Object.keys(answers).forEach(function (k) { clean[str(k)] = str(answers[k]).slice(0, 400); });
    }
    rec.writing = {
      answers: clean,
      draft: str(draft).slice(0, 2000),
      score: C.clamp(Math.floor(Number(score) || 0), 0, 100),
      done: true,
      at: C.dateKey()
    };
    var st = em();
    if (first) {
      st.stats.writings += 1;
      elRecordActivity("writing", 12, "writing");
    }
    save();
    return { first: first };
  }
  function elAssign(month, areas, tasks) {
    var st = em();
    var m = str(month) || C.dateKey().slice(0, 7);
    st.assigned = {
      month: m,
      at: C.dateKey(),
      areas: (areas || []).filter(function (a) { return ELEA_AREAS.indexOf(a) >= 0; }).slice(0, 2),
      tasks: (tasks || []).map(function (t) {
        return { id: str(t.id), area: str(t.area), title: str(t.title).slice(0, 120), desc: str(t.desc).slice(0, 200), levelId: str(t.levelId) };
      }),
      done: {}
    };
    save();
    return st.assigned;
  }
  function elAssigned() { return em().assigned; }
  function elCompleteTask(taskId, correct, total, area) {
    var st = em();
    var asg = st.assigned;
    if (!isObj(asg) || !str(taskId)) return { first: false };
    var first = !asg.done[taskId];
    var ar = ELEA_AREAS.indexOf(area) >= 0 ? area : null;
    if (!ar && Array.isArray(asg.tasks)) {
      asg.tasks.forEach(function (t) { if (t.id === taskId && ELEA_AREAS.indexOf(t.area) >= 0) ar = t.area; });
    }
    asg.done[taskId] = {
      correct: Math.max(0, Math.floor(Number(correct) || 0)),
      total: Math.max(0, Math.floor(Number(total) || 0)),
      at: C.dateKey()
    };
    if (first) {
      st.stats.supplements += 1;
      if (ar) elRecordActivity(ar, 15, "supplement");
    }
    save();
    return { first: first, area: ar };
  }
  function elBaseline(month, scores) {
    var st = em();
    var m = str(month) || C.dateKey().slice(0, 7);
    function copy(src) {
      var o = {};
      ELEA_AREAS.forEach(function (a) { o[a] = C.clamp(Math.floor(Number(src && src[a]) || 0), 0, 100); });
      return o;
    }
    if (st.baseline && st.baseline.month === m && isObj(st.baseline.scores)) return copy(st.baseline.scores);
    var snap = copy(scores);
    st.baseline = { month: m, scores: snap };
    save();
    return copy(snap);
  }
  function elStats() {
    var st = em();
    var vocab = 0, speak = 0, grammar = 0, mapping = 0, writing = 0;
    Object.keys(st.progress).forEach(function (lid) {
      var p = st.progress[lid] || {};
      vocab += Object.keys(p.vocab || {}).length;
      speak += Object.keys(p.speak || {}).filter(function (k) { return p.speak[k] && p.speak[k].done; }).length;
      grammar += Object.keys((p.grammar && p.grammar.answers) || {}).length;
      if (p.mapping && p.mapping.done) mapping += 1;
      if (p.writing && p.writing.done) writing += 1;
    });
    return {
      vocab: vocab, speak: speak, grammar: grammar, mapping: mapping, writing: writing,
      tutor: { sessions: st.tutor.sessions, turns: st.tutor.turns, corrected: st.tutor.corrected, spoken: st.tutor.spoken },
      stats: { mappings: st.stats.mappings, writings: st.stats.writings, supplements: st.stats.supplements },
      activity: {
        listening: st.activity.listening, speaking: st.activity.speaking, reading: st.activity.reading,
        writing: st.activity.writing, voca: st.activity.voca, grammar: st.activity.grammar
      }
    };
  }

  /* ---------- v29 크루잉글리쉬 영어 PT (CREW English) ---------- */
  function normalizeCrew29(raw) {
    var out = {
      startDate: null, sets: {}, kinds: {}, patterns: {}, emotion: {}, smalltalk: {},
      streak: { count: 0, best: 0, last: null }, history: [],
      stats: { sets: 0, patterns: 0, emotion: 0, smalltalk: 0 }
    };
    if (!isObj(raw)) return out;
    if (/^\d{4}-\d{2}-\d{2}$/.test(str(raw.startDate))) out.startDate = raw.startDate;
    if (isObj(raw.sets)) {
      Object.keys(raw.sets).forEach(function (k) {
        var n = Math.floor(Number(raw.sets[k]) || 0);
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && n > 0) out.sets[k] = Math.min(99, n);
      });
    }
    if (isObj(raw.kinds)) {
      Object.keys(raw.kinds).forEach(function (k) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !isObj(raw.kinds[k])) return;
        var rec = {};
        ["pattern", "emotion", "smalltalk"].forEach(function (kk) { rec[kk] = Math.max(0, Math.floor(Number(raw.kinds[k][kk]) || 0)); });
        out.kinds[k] = rec;
      });
    }
    if (isObj(raw.patterns)) {
      Object.keys(raw.patterns).forEach(function (pid) {
        var r = raw.patterns[pid];
        if (!str(pid) || !isObj(r)) return;
        var rec = { steps: {}, done: !!r.done, doneAt: /^\d{4}-\d{2}-\d{2}$/.test(str(r.doneAt)) ? r.doneAt : null, lastAt: /^\d{4}-\d{2}-\d{2}$/.test(str(r.lastAt)) ? r.lastAt : null };
        if (isObj(r.steps)) {
          Object.keys(r.steps).forEach(function (k) {
            if (!/^[1-6]$/.test(k) || !isObj(r.steps[k])) return;
            rec.steps[k] = {
              done: !!r.steps[k].done, spoken: !!r.steps[k].spoken,
              tries: Math.max(0, Math.floor(Number(r.steps[k].tries) || 0)),
              at: /^\d{4}-\d{2}-\d{2}$/.test(str(r.steps[k].at)) ? r.steps[k].at : null
            };
          });
        }
        out.patterns[str(pid).slice(0, 40)] = rec;
      });
    }
    if (isObj(raw.emotion)) {
      Object.keys(raw.emotion).forEach(function (tid) {
        var r = raw.emotion[tid];
        if (!str(tid) || !isObj(r)) return;
        var rec = { done: {}, doneAt: null };
        if (isObj(r.done)) {
          Object.keys(r.done).forEach(function (sid) {
            var d = r.done[sid];
            if (!str(sid) || !isObj(d)) return;
            rec.done[str(sid).slice(0, 40)] = { score: C.clamp(Math.floor(Number(d.score) || 0), 0, 100), at: /^\d{4}-\d{2}-\d{2}$/.test(str(d.at)) ? d.at : null };
          });
        }
        rec.doneAt = /^\d{4}-\d{2}-\d{2}$/.test(str(r.doneAt)) ? r.doneAt : null;
        out.emotion[str(tid).slice(0, 30)] = rec;
      });
    }
    if (isObj(raw.smalltalk)) {
      Object.keys(raw.smalltalk).forEach(function (sid) {
        var r = raw.smalltalk[sid];
        if (!str(sid) || !isObj(r)) return;
        out.smalltalk[str(sid).slice(0, 40)] = {
          best: C.clamp(Math.floor(Number(r.best) || 0), 0, 9),
          tries: Math.max(0, Math.floor(Number(r.tries) || 0)),
          done: !!r.done,
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(r.at)) ? r.at : null
        };
      });
    }
    if (isObj(raw.streak)) {
      out.streak.count = Math.max(0, Math.floor(Number(raw.streak.count) || 0));
      out.streak.best = Math.max(0, Math.floor(Number(raw.streak.best) || 0));
      out.streak.last = /^\d{4}-\d{2}-\d{2}$/.test(str(raw.streak.last)) ? raw.streak.last : null;
    }
    if (Array.isArray(raw.history)) {
      out.history = raw.history.filter(isObj).slice(0, 200).map(function (h) {
        return {
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(h.at)) ? h.at : C.dateKey(),
          kind: ["pattern", "emotion", "smalltalk"].indexOf(h.kind) >= 0 ? h.kind : "pattern",
          id: (typeof h.id === "number" ? String(h.id) : str(h.id)).slice(0, 40),
          sets: Math.max(0, Math.floor(Number(h.sets) || 0))
        };
      });
    }
    if (isObj(raw.stats)) {
      ["sets", "patterns", "emotion", "smalltalk"].forEach(function (k) { out.stats[k] = Math.max(0, Math.floor(Number(raw.stats[k]) || 0)); });
    }
    return out;
  }

  /* ---------- v31 Steady365 데일리 드롭 상태 ---------- */
  function normalizeSteady31(raw) {
    function blankTrack() { return { startDate: null, done: {}, sentences: {}, shadow: {}, reviews: {}, history: [] }; }
    var out = { track: "en", tracks: { en: blankTrack(), ja: blankTrack(), zh: blankTrack(), es: blankTrack() } };
    if (!isObj(raw)) return out;
    if (["en", "ja", "zh", "es"].indexOf(str(raw.track)) >= 0) out.track = raw.track;
    if (!isObj(raw.tracks)) return out;
    ["en", "ja", "zh", "es"].forEach(function (tid) {
      var r = raw.tracks[tid];
      if (!isObj(r)) return;
      var t = blankTrack();
      if (/^\d{4}-\d{2}-\d{2}$/.test(str(r.startDate))) t.startDate = r.startDate;
      if (isObj(r.done)) {
        Object.keys(r.done).forEach(function (k) {
          if (!/^(?:[1-9]|1\d|2[0-8])$/.test(k)) return;
          var d = r.done[k];
          if (!d) return;
          t.done[k] = {
            at: isObj(d) && /^\d{4}-\d{2}-\d{2}$/.test(str(d.at)) ? d.at : null,
            xp: C.clamp(Math.floor(Number(isObj(d) && d.xp) || 10), 0, 100)
          };
        });
      }
      if (isObj(r.sentences)) {
        Object.keys(r.sentences).forEach(function (k) {
          if (!/^(?:[1-9]|1\d|2[0-8])$/.test(k)) return;
          var s = r.sentences[k];
          var text = (isObj(s) ? str(s.text) : str(s)).slice(0, 300);
          if (!text.trim()) return;
          t.sentences[k] = { text: text, at: isObj(s) && /^\d{4}-\d{2}-\d{2}$/.test(str(s.at)) ? s.at : null };
        });
      }
      if (isObj(r.shadow)) {
        Object.keys(r.shadow).forEach(function (k) {
          if (!/^(?:[1-9]|1\d|2[0-8])$/.test(k)) return;
          var arr = r.shadow[k];
          if (!Array.isArray(arr)) return;
          t.shadow[k] = [!!arr[0], !!arr[1], !!arr[2]];
        });
      }
      if (isObj(r.reviews)) {
        Object.keys(r.reviews).forEach(function (k) {
          if (!/^[1-4]$/.test(k) || !isObj(r.reviews[k])) return;
          var rv = r.reviews[k];
          t.reviews[k] = {
            tries: Math.max(0, Math.floor(Number(rv.tries) || 0)),
            best: C.clamp(Math.floor(Number(rv.best) || 0), 0, 5),
            total: C.clamp(Math.floor(Number(rv.total) || 5), 1, 10),
            last: /^\d{4}-\d{2}-\d{2}$/.test(str(rv.last)) ? rv.last : null
          };
        });
      }
      if (Array.isArray(r.history)) {
        t.history = r.history.filter(isObj).slice(0, 200).map(function (h) {
          return {
            at: /^\d{4}-\d{2}-\d{2}$/.test(str(h.at)) ? h.at : C.dateKey(),
            kind: ["drop", "review", "sentence"].indexOf(h.kind) >= 0 ? h.kind : "drop",
            id: (typeof h.id === "number" ? String(h.id) : str(h.id)).slice(0, 40),
            xp: Math.max(0, Math.floor(Number(h.xp) || 0))
          };
        });
      }
      out.tracks[tid] = t;
    });
    return out;
  }

  /* ---------- v32 EWA 팩 · April α 팩 상태 ---------- */
  function normalizeEwa32(raw) {
    var out = {
      reader: { last: null, read: {} }, wordbook: { list: {}, order: [] },
      wordcraft: { best: 0, plays: 0, solved: 0 },
      memento: { easy: { bestMoves: 0, bestSeconds: 0, plays: 0 }, hard: { bestMoves: 0, bestSeconds: 0, plays: 0 } },
      cinema: { sets: {} }, taps: {}
    };
    if (!isObj(raw)) return out;
    if (isObj(raw.reader)) {
      if (typeof raw.reader.last === "string" && raw.reader.last) out.reader.last = raw.reader.last.slice(0, 60);
      if (isObj(raw.reader.read)) {
        Object.keys(raw.reader.read).forEach(function (k) {
          var r = raw.reader.read[k];
          if (!isObj(r)) return;
          out.reader.read[str(k).slice(0, 60)] = {
            at: /^\d{4}-\d{2}-\d{2}$/.test(str(r.at)) ? r.at : null,
            words: Math.max(0, Math.floor(Number(r.words) || 0))
          };
        });
      }
    }
    if (isObj(raw.taps)) {
      Object.keys(raw.taps).forEach(function (k) { out.taps[str(k).slice(0, 40)] = Math.max(0, Math.floor(Number(raw.taps[k]) || 0)); });
    }
    if (isObj(raw.wordbook) && isObj(raw.wordbook.list)) {
      var list = raw.wordbook.list;
      Object.keys(list).forEach(function (k) {
        var w = list[k];
        if (!isObj(w)) return;
        var key = str(w.key || k).toLowerCase().slice(0, 60);
        var word = str(w.word || k).toLowerCase().slice(0, 60);
        if (!key || !word) return;
        out.wordbook.list[key] = {
          key: key, word: word, pos: str(w.pos).slice(0, 30), ko: str(w.ko).slice(0, 160), ipa: str(w.ipa).slice(0, 60),
          sentence: str(w.sentence).slice(0, 300), storyId: str(w.storyId).slice(0, 60),
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(w.at)) ? w.at : null,
          box: C.clamp(Math.floor(Number(w.box) || 0), 0, 3),
          reviews: Math.max(0, Math.floor(Number(w.reviews) || 0)),
          right: Math.max(0, Math.floor(Number(w.right) || 0)),
          last: /^\d{4}-\d{2}-\d{2}$/.test(str(w.last)) ? w.last : null
        };
      });
      var order = [];
      if (Array.isArray(raw.wordbook.order)) raw.wordbook.order.forEach(function (k) { if (out.wordbook.list[k] && order.indexOf(k) < 0) order.push(k); });
      Object.keys(out.wordbook.list).forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); });
      out.wordbook.order = order;
    }
    if (isObj(raw.wordcraft)) {
      out.wordcraft.best = Math.max(0, Math.floor(Number(raw.wordcraft.best) || 0));
      out.wordcraft.plays = Math.max(0, Math.floor(Number(raw.wordcraft.plays) || 0));
      out.wordcraft.solved = Math.max(0, Math.floor(Number(raw.wordcraft.solved) || 0));
    }
    ["easy", "hard"].forEach(function (lv) {
      var m = isObj(raw.memento) && isObj(raw.memento[lv]) ? raw.memento[lv] : null;
      if (!m) return;
      out.memento[lv] = {
        bestMoves: Math.max(0, Math.floor(Number(m.bestMoves) || 0)),
        bestSeconds: Math.max(0, Math.floor(Number(m.bestSeconds) || 0)),
        plays: Math.max(0, Math.floor(Number(m.plays) || 0))
      };
    });
    if (isObj(raw.cinema) && isObj(raw.cinema.sets)) {
      Object.keys(raw.cinema.sets).forEach(function (k) {
        var s = raw.cinema.sets[k];
        if (!isObj(s)) return;
        var rec = { answers: {}, shadow: {}, done: !!s.done, at: /^\d{4}-\d{2}-\d{2}$/.test(str(s.at)) ? s.at : null };
        if (isObj(s.answers)) Object.keys(s.answers).forEach(function (q) { rec.answers[str(q)] = s.answers[q] === true; });
        if (isObj(s.shadow)) Object.keys(s.shadow).forEach(function (q) { if (s.shadow[q]) rec.shadow[str(q)] = true; });
        out.cinema.sets[str(k).slice(0, 60)] = rec;
      });
    }
    return out;
  }

  function normalizeApril32(raw) {
    var out = {
      ctp: { last: null, topics: {} },
      phonics: { heard: {}, blended: {}, quiz: { tries: 0, right: 0, best: 0 }, done: {} },
      chunks: { level: "spring", done: {} }, notes: { docs: {}, done: {} }
    };
    if (!isObj(raw)) return out;
    var CH_LEVELS = ["spring", "summer", "fall", "winter", "junior", "junior-master"];
    if (isObj(raw.ctp)) {
      if (typeof raw.ctp.last === "string") out.ctp.last = raw.ctp.last.slice(0, 60);
      var topics = isObj(raw.ctp.topics) ? raw.ctp.topics : {};
      Object.keys(topics).forEach(function (tid) {
        var t = topics[tid];
        if (!isObj(t)) return;
        var ideas = [];
        (Array.isArray(t.ideas) ? t.ideas : []).slice(0, 8).forEach(function (it) {
          ideas.push({
            text: str(isObj(it) ? it.text : it).slice(0, 200),
            c: C.clamp(Math.floor(Number(isObj(it) && it.c) || 3), 1, 5),
            f: C.clamp(Math.floor(Number(isObj(it) && it.f) || 3), 1, 5),
            e: C.clamp(Math.floor(Number(isObj(it) && it.e) || 3), 1, 5)
          });
        });
        var branches = (Array.isArray(t.branches) ? t.branches : []).slice(0, 10).map(function (b) { return str(b).slice(0, 200); });
        var checklist = (Array.isArray(t.checklist) ? t.checklist : []).slice(0, 6).map(function (v) { return !!v; });
        out.ctp.topics[str(tid).slice(0, 60)] = {
          tool: t.tool === "map" ? "map" : "choice",
          ideas: ideas, branches: branches,
          format: ["script", "news", "poster", "cf"].indexOf(t.format) >= 0 ? t.format : "script",
          title: str(t.title).slice(0, 200), body: str(t.body).slice(0, 3000),
          checklist: checklist,
          updatedAt: /^\d{4}-\d{2}-\d{2}$/.test(str(t.updatedAt)) ? t.updatedAt : null
        };
      });
    }
    if (isObj(raw.phonics)) {
      ["heard", "blended", "done"].forEach(function (k) {
        if (isObj(raw.phonics[k])) Object.keys(raw.phonics[k]).forEach(function (x) { out.phonics[k][str(x).slice(0, 60)] = true; });
      });
      if (isObj(raw.phonics.quiz)) {
        out.phonics.quiz = {
          tries: Math.max(0, Math.floor(Number(raw.phonics.quiz.tries) || 0)),
          right: Math.max(0, Math.floor(Number(raw.phonics.quiz.right) || 0)),
          best: Math.max(0, Math.floor(Number(raw.phonics.quiz.best) || 0))
        };
      }
    }
    if (isObj(raw.chunks)) {
      if (CH_LEVELS.indexOf(raw.chunks.level) >= 0) out.chunks.level = raw.chunks.level;
      if (isObj(raw.chunks.done)) Object.keys(raw.chunks.done).forEach(function (k) {
        out.chunks.done[str(k).slice(0, 40)] = /^\d{4}-\d{2}-\d{2}$/.test(str(raw.chunks.done[k])) ? raw.chunks.done[k] : C.dateKey();
      });
    }
    if (isObj(raw.notes)) {
      var docs = isObj(raw.notes.docs) ? raw.notes.docs : {};
      Object.keys(docs).forEach(function (nid) {
        var d = docs[nid];
        if (!isObj(d)) return;
        var lines = Array.isArray(d.lines) ? d.lines.slice(0, 3).map(function (l) { return str(l).slice(0, 300); }) : ["", "", ""];
        while (lines.length < 3) lines.push("");
        out.notes.docs[str(nid).slice(0, 60)] = {
          keywords: str(d.keywords).slice(0, 300), lines: lines, compared: !!d.compared,
          at: /^\d{4}-\d{2}-\d{2}$/.test(str(d.at)) ? d.at : null
        };
      });
      if (isObj(raw.notes.done)) Object.keys(raw.notes.done).forEach(function (k) {
        out.notes.done[str(k).slice(0, 60)] = /^\d{4}-\d{2}-\d{2}$/.test(str(raw.notes.done[k])) ? raw.notes.done[k] : C.dateKey();
      });
    }
    return out;
  }

  /* ---------- v33 리얼딜 팩 · 12트랙 통합 편성표 상태 ---------- */
  function normalizeRealdeal33(raw) {
    var out = { activeTopic: null, last: null, stories: {}, roadmap: { z1: {}, s1: {}, s2: {} } };
    if (!isObj(raw)) return out;
    if (typeof raw.activeTopic === "string" && raw.activeTopic) out.activeTopic = raw.activeTopic.slice(0, 40);
    if (typeof raw.last === "string" && raw.last) out.last = raw.last.slice(0, 40);
    var stories = isObj(raw.stories) ? raw.stories : {};
    Object.keys(stories).forEach(function (id) {
      var s = stories[id];
      if (!isObj(s)) return;
      var shadow = {}, answers = {};
      if (isObj(s.shadow)) Object.keys(s.shadow).forEach(function (k) {
        var n = Math.floor(Number(k));
        if (s.shadow[k] === true && isFinite(n) && n >= 0 && n <= 4) shadow[String(n)] = true;
      });
      if (isObj(s.answers)) Object.keys(s.answers).forEach(function (k) {
        var n = Math.floor(Number(k));
        if (isFinite(n) && n >= 0 && n <= 2) answers[String(n)] = str(s.answers[k]).slice(0, 1000);
      });
      out.stories[str(id).slice(0, 40)] = {
        keywords: str(s.keywords).slice(0, 300),
        draft: str(s.draft).slice(0, 4000),
        shadow: shadow,
        answers: answers,
        monoDone: !!s.monoDone,
        monoSeconds: Math.max(0, Math.floor(Number(s.monoSeconds) || 0)),
        savedAt: /^\d{4}-\d{2}-\d{2}$/.test(str(s.savedAt)) ? s.savedAt : null,
        at: /^\d{4}-\d{2}-\d{2}$/.test(str(s.at)) ? s.at : null
      };
    });
    ["z1", "s1", "s2"].forEach(function (sid) {
      var rm = isObj(raw.roadmap) && isObj(raw.roadmap[sid]) ? raw.roadmap[sid] : null;
      if (!rm) return;
      Object.keys(rm).forEach(function (wk) {
        var n = Math.floor(Number(wk));
        if (isFinite(n) && n >= 1 && n <= 16) out.roadmap[sid][String(n)] = /^\d{4}-\d{2}-\d{2}$/.test(str(rm[wk])) ? rm[wk] : null;
      });
    });
    return out;
  }

  function normalizeSchedule33(raw) {
    var out = { checks: {}, lastTrack: null, lastAt: null };
    if (!isObj(raw)) return out;
    if (typeof raw.lastTrack === "string" && raw.lastTrack) out.lastTrack = raw.lastTrack.slice(0, 30);
    if (/^\d{4}-\d{2}-\d{2}$/.test(str(raw.lastAt))) out.lastAt = raw.lastAt;
    if (isObj(raw.checks)) {
      Object.keys(raw.checks).forEach(function (id) {
        var key = str(id).slice(0, 30);
        if (!key) return;
        var arr = Array.isArray(raw.checks[id]) ? raw.checks[id] : [];
        var seen = {};
        arr.forEach(function (d) {
          var n = Math.floor(Number(d));
          if (isFinite(n) && n >= 0 && n <= 6) seen[n] = 1;
        });
        out.checks[key] = Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
      });
    }
    return out;
  }

  /* ---------- v33 리얼딜 팩 저장고 API ---------- */
  function rd33() { return get().realdeal33; }
  function rd33ToggleWeek(stageId, week) {
    var s = rd33();
    var sid = ["z1", "s1", "s2"].indexOf(stageId) >= 0 ? stageId : null;
    var w = Math.floor(Number(week));
    if (!sid || !isFinite(w) || w < 1 || w > 16) return false;
    if (!isObj(s.roadmap)) s.roadmap = { z1: {}, s1: {}, s2: {} };
    if (!isObj(s.roadmap[sid])) s.roadmap[sid] = {};
    var key = String(w);
    var on = !s.roadmap[sid][key];
    if (on) s.roadmap[sid][key] = C.dateKey(); else delete s.roadmap[sid][key];
    save();
    return on;
  }
  function rd33ResetStage(stageId) {
    var s = rd33();
    if (["z1", "s1", "s2"].indexOf(stageId) >= 0 && isObj(s.roadmap)) s.roadmap[stageId] = {};
    save();
  }

  /* ---------- v33 통합 편성표 저장고 API ---------- */
  function sc33() { return get().schedule33; }
  function sc33ToggleDay(id, dayIdx, on) {
    var s = sc33();
    var key = str(id).slice(0, 30);
    var d = Math.floor(Number(dayIdx));
    if (!key || !isFinite(d) || d < 0 || d > 6) return [];
    var arr = (s.checks[key] || []).slice();
    var i = arr.indexOf(d);
    var want = typeof on === "boolean" ? on : i < 0;
    if (want && i < 0) arr.push(d); else if (!want && i >= 0) arr.splice(i, 1);
    arr.sort(function (a, b) { return a - b; });
    s.checks[key] = arr;
    s.lastTrack = key;
    s.lastAt = C.dateKey();
    save();
    return arr;
  }
  function sc33ResetTrack(id) {
    var s = sc33();
    s.checks[str(id).slice(0, 30)] = [];
    save();
  }
  function sc33Progress(id) {
    var arr = sc33().checks[str(id)] || [];
    var seen = {}, done = 0;
    arr.forEach(function (d) { if (d >= 0 && d <= 6) seen[d] = 1; });
    done = Object.keys(seen).length;
    return { done: done, total: 7, pct: Math.round(done / 7 * 100), complete: done >= 7 };
  }
  function sc33Overall() {
    var s = sc33();
    var done = 0;
    Object.keys(s.checks || {}).forEach(function (k) {
      var seen = {};
      (s.checks[k] || []).forEach(function (d) { if (d >= 0 && d <= 6) seen[d] = 1; });
      done += Object.keys(seen).length;
    });
    if (done > 84) done = 84;
    return { done: done, total: 84, pct: Math.round(done / 84 * 100) };
  }
  function sc33Stats() {
    var o = sc33Overall();
    return { tracks: 12, days: 84, blocks: 415, doneDays: o.done, pct: o.pct, lastTrack: sc33().lastTrack || null };
  }

  /* ---------- v34 말해보카 팩 (어휘력 측정·빈칸 퀴즈·카드 배열 문법) 상태 ---------- */
  function normalizeMalhae34(raw) {
    var out = {
      level: 8, vocabTest: null, vocabHistory: [],
      cloze: { asked: 0, right: 0, lastAt: null },
      wordquiz: { asked: 0, right: 0, runs: 0, tags: {}, lastAt: null }
    };
    if (!isObj(raw)) return out;
    var lv = Math.floor(Number(raw.level));
    if (isFinite(lv)) out.level = C.clamp(lv, 1, 30);
    if (isObj(raw.vocabTest)) {
      var vt = raw.vocabTest;
      out.vocabTest = {
        at: str(vt.at) || null,
        asked: Math.max(0, Math.floor(Number(vt.asked) || 0)),
        correct: Math.max(0, Math.floor(Number(vt.correct) || 0)),
        level: C.clamp(Math.floor(Number(vt.level) || out.level), 1, 30),
        cefr: str(vt.cefr).slice(0, 4),
        estimate: Math.max(0, Math.floor(Number(vt.estimate) || 0)),
        accuracy: C.clamp(Math.floor(Number(vt.accuracy) || 0), 0, 100)
      };
    }
    if (Array.isArray(raw.vocabHistory)) raw.vocabHistory.slice(-10).forEach(function (x) {
      if (!isObj(x)) return;
      out.vocabHistory.push({
        at: str(x.at) || null,
        level: C.clamp(Math.floor(Number(x.level) || 1), 1, 30),
        cefr: str(x.cefr).slice(0, 4),
        correct: Math.max(0, Math.floor(Number(x.correct) || 0)),
        asked: Math.max(0, Math.floor(Number(x.asked) || 0))
      });
    });
    if (isObj(raw.cloze)) {
      out.cloze = {
        asked: Math.max(0, Math.floor(Number(raw.cloze.asked) || 0)),
        right: Math.max(0, Math.floor(Number(raw.cloze.right) || 0)),
        lastAt: str(raw.cloze.lastAt) || null
      };
      out.cloze.right = Math.min(out.cloze.right, out.cloze.asked);
    }
    if (isObj(raw.wordquiz)) {
      var wq = raw.wordquiz;
      var tags = {};
      if (isObj(wq.tags)) Object.keys(wq.tags).forEach(function (k) {
        var t = wq.tags[k];
        if (!isObj(t) || !str(k)) return;
        tags[str(k).slice(0, 20)] = {
          wrong: Math.max(0, Math.floor(Number(t.wrong) || 0)),
          right: Math.max(0, Math.floor(Number(t.right) || 0))
        };
      });
      out.wordquiz = {
        asked: Math.max(0, Math.floor(Number(wq.asked) || 0)),
        right: Math.max(0, Math.floor(Number(wq.right) || 0)),
        runs: Math.max(0, Math.floor(Number(wq.runs) || 0)),
        tags: tags,
        lastAt: str(wq.lastAt) || null
      };
      out.wordquiz.right = Math.min(out.wordquiz.right, out.wordquiz.asked);
    }
    return out;
  }
  /* ---------- v35 2문항 2027 영어교육 계획서 저장 ---------- */
  function normalizeNexple35(raw) {
    var out = { stage: null, goal: null, at: null, history: [] };
    var KN = global.KING_NEXPLE35;
    function okStage(s) { return !!str(s) && (!KN || !!KN.stageById(s)); }
    function okGoal(s) { return !!str(s) && (!KN || !!KN.goalById(s)); }
    if (!isObj(raw)) return out;
    if (okStage(raw.stage) && okGoal(raw.goal)) {
      out.stage = raw.stage;
      out.goal = raw.goal;
      out.at = str(raw.at) || null;
    }
    if (Array.isArray(raw.history)) raw.history.slice(-10).forEach(function (x) {
      if (!isObj(x) || !okStage(x.stage) || !okGoal(x.goal)) return;
      out.history.push({ stage: x.stage, goal: x.goal, at: str(x.at) || null });
    });
    return out;
  }
  function nx35() { return get().nexple35; }
  function nx35SavePlan(stage, goal) {
    var KN = global.KING_NEXPLE35;
    if (!str(stage) || !str(goal)) return null;
    if (KN && (!KN.stageById(stage) || !KN.goalById(goal))) return null;
    var s = nx35();
    var at = new Date().toISOString();
    s.stage = stage;
    s.goal = goal;
    s.at = at;
    if (!Array.isArray(s.history)) s.history = [];
    s.history.push({ stage: stage, goal: goal, at: at });
    if (s.history.length > 10) s.history = s.history.slice(-10);
    save();
    return s;
  }
  function nx35Reset() {
    var s = get();
    s.nexple35 = normalizeNexple35(null);
    save();
    return s.nexple35;
  }

  function mh34() { return get().malhae34; }
  function mh34SetLevel(level) {
    var s = mh34();
    var lv = Math.floor(Number(level));
    if (!isFinite(lv)) return s.level;
    s.level = C.clamp(lv, 1, 30);
    save();
    return s.level;
  }
  function mh34SaveVocab(res) {
    if (!isObj(res)) return null;
    var s = mh34();
    var lv = C.clamp(Math.floor(Number(res.level) || s.level), 1, 30);
    var rec = {
      at: new Date().toISOString(),
      asked: Math.max(0, Math.floor(Number(res.asked) || 0)),
      correct: Math.max(0, Math.floor(Number(res.correct) || 0)),
      level: lv,
      cefr: str(res.cefr).slice(0, 4),
      estimate: Math.max(0, Math.floor(Number(res.estimate) || 0)),
      accuracy: C.clamp(Math.floor(Number(res.accuracy) || 0), 0, 100)
    };
    s.level = lv;
    s.vocabTest = rec;
    s.vocabHistory = (Array.isArray(s.vocabHistory) ? s.vocabHistory : []).concat([{
      at: rec.at, level: rec.level, cefr: rec.cefr, correct: rec.correct, asked: rec.asked
    }]).slice(-10);
    save();
    return rec;
  }
  /** 빈칸 퀴즈 한 문제 결과: 맞으면 현재 레벨 +1, 틀리면 −1 (1~30 범위) */
  function mh34Cloze(ok) {
    var s = mh34();
    var before = s.level;
    s.cloze.asked += 1;
    if (ok) { s.cloze.right += 1; s.level = Math.min(30, s.level + 1); }
    else { s.level = Math.max(1, s.level - 1); }
    s.cloze.lastAt = new Date().toISOString();
    save();
    return { ok: !!ok, before: before, level: s.level, delta: s.level - before };
  }
  /** 카드 배열 문법 퀴즈 한 문제 결과: 문법 태그별 오답·정답 집계 */
  function mh34Word(tag, ok) {
    var s = mh34();
    var key = str(tag).slice(0, 20) || "etc";
    s.wordquiz.asked += 1;
    if (ok) s.wordquiz.right += 1;
    if (!isObj(s.wordquiz.tags)) s.wordquiz.tags = {};
    if (!isObj(s.wordquiz.tags[key])) s.wordquiz.tags[key] = { wrong: 0, right: 0 };
    if (ok) s.wordquiz.tags[key].right += 1; else s.wordquiz.tags[key].wrong += 1;
    s.wordquiz.lastAt = new Date().toISOString();
    save();
    return s.wordquiz.tags[key];
  }
  function mh34WordRun() {
    var s = mh34();
    s.wordquiz.runs = Math.max(0, Math.floor(Number(s.wordquiz.runs) || 0)) + 1;
    save();
    return s.wordquiz.runs;
  }
  function mh34WeakTags(n) {
    var s = mh34();
    var tags = (s.wordquiz && s.wordquiz.tags) || {};
    return Object.keys(tags).map(function (k) {
      var t = tags[k], total = t.wrong + t.right;
      return { id: k, wrong: t.wrong, right: t.right, total: total, accuracy: total ? Math.round(t.right / total * 100) : 0 };
    }).filter(function (t) { return t.wrong > 0; })
      .sort(function (a, b) { return b.wrong - a.wrong || a.accuracy - b.accuracy; })
      .slice(0, n || 5);
  }
  function mh34Reset() {
    var s = get();
    s.malhae34 = normalizeMalhae34(null);
    save();
    return s.malhae34;
  }

  function cr() { return get().crew29; }

  function crTracker() {
    var st = cr();
    var today = C.dateKey();
    var M = global.KING_CREW29;
    if (M && M.trackerFrom) return M.trackerFrom(st.startDate, st.sets, today, st.streak.best);
    var start = st.startDate || today;
    var total = 0;
    var todaySets = Math.max(0, Math.floor(Number(st.sets[today]) || 0));
    Object.keys(st.sets).forEach(function (k) { total += st.sets[k]; });
    return { startDate: start, today: today, dayIdx: 0, weekOfDay: 1, todaySets: todaySets, totalSets: total, windowStamped: todaySets > 0 ? 1 : 0, attendanceDays: Object.keys(st.sets).length, streak: todaySets > 0 ? 1 : 0, best: st.streak.best, pct: todaySets > 0 ? 1 : 0, cells: [], goal: 3 };
  }

  function crEnsureStart() {
    var st = cr();
    if (!st.startDate) st.startDate = C.dateKey();
  }

  function crAddSet(kind, id) {
    var st = cr();
    var today = C.dateKey();
    crEnsureStart();
    st.sets[today] = Math.min(99, Math.max(0, Math.floor(Number(st.sets[today]) || 0)) + 1);
    if (!isObj(st.kinds[today])) st.kinds[today] = { pattern: 0, emotion: 0, smalltalk: 0 };
    st.kinds[today][kind] = Math.max(0, Math.floor(Number(st.kinds[today][kind]) || 0)) + 1;
    st.history.unshift({ at: today, kind: kind, id: str(id), sets: st.sets[today] });
    st.history = st.history.slice(0, 200);
    var t = crTracker();
    st.streak.count = t.streak;
    st.streak.best = Math.max(st.streak.best, t.streak);
    st.streak.last = today;
    st.stats.sets += 1;
    return st.sets[today];
  }

  function crPattern(patternId) {
    var st = cr();
    var id = str(patternId);
    if (!isObj(st.patterns[id])) st.patterns[id] = { steps: {}, done: false, doneAt: null, lastAt: null };
    return st.patterns[id];
  }
  function crPatternProgress(patternId) {
    var M = global.KING_CREW29;
    var rec = isObj(cr().patterns[str(patternId)]) ? cr().patterns[str(patternId)] : { steps: {}, done: false };
    var total = M ? M.TOTAL_STEPS : 6;
    var done = 0, nextIdx = -1;
    for (var i = 1; i <= total; i++) {
      if (rec.steps && rec.steps[String(i)] && rec.steps[String(i)].done) done += 1;
      else if (nextIdx < 0) nextIdx = i - 1;
    }
    return { done: done, total: total, complete: !!rec.done || done >= total, pct: C.clamp(Math.round(done / total * 100), 0, 100), nextIdx: nextIdx < 0 ? 0 : nextIdx };
  }
  function crStepRecord(patternId, stepNo, info) {
    var st = cr();
    var id = str(patternId);
    var n = Math.floor(Number(stepNo) || 0);
    var today = C.dateKey();
    if (!id || n < 1 || n > 6) return { first: false, done: false, patternDone: false, sets: Math.max(0, Number(st.sets[today]) || 0), streak: st.streak.count };
    var rec = crPattern(id);
    var key = String(n);
    info = info || {};
    var prev = isObj(rec.steps[key]) ? rec.steps[key] : { done: false, spoken: false, tries: 0, at: null };
    var first = !prev.done;
    rec.steps[key] = {
      done: true,
      spoken: !!prev.spoken || !!info.spoken,
      tries: Math.max(0, Math.floor(Number(prev.tries) || 0)) + Math.max(0, Math.floor(Number(info.tries) || 0)),
      at: today
    };
    rec.lastAt = today;
    var doneCount = 0;
    for (var i = 1; i <= 6; i++) if (rec.steps[String(i)] && rec.steps[String(i)].done) doneCount += 1;
    var allDone = doneCount >= 6;
    var patternDone = false;
    if (allDone && !rec.done) {
      rec.done = true;
      rec.doneAt = today;
      st.stats.patterns += 1;
      crAddSet("pattern", id);
      patternDone = true;
    }
    save();
    return {
      first: first, done: allDone, patternDone: patternDone,
      sets: Math.max(0, Math.floor(Number(st.sets[today]) || 0)),
      streak: st.streak.count, best: st.streak.best
    };
  }

  function crEmotion(themeId) {
    var st = cr();
    var id = str(themeId);
    if (!isObj(st.emotion[id])) st.emotion[id] = { done: {}, doneAt: null };
    return st.emotion[id];
  }
  function crEmotionRecord(themeId, sitId, res) {
    var st = cr();
    var tid = str(themeId), sid = str(sitId);
    if (!tid || !sid) return { first: false, themeDone: false, firstThemeDone: false };
    var rec = crEmotion(tid);
    var first = !rec.done[sid];
    res = res || {};
    rec.done[sid] = { score: C.clamp(Math.floor(Number(res.score) || 0), 0, 100), at: /^\d{4}-\d{2}-\d{2}$/.test(str(res.at)) ? res.at : C.dateKey() };
    var M = global.KING_CREW29;
    var sits = M && M.themeSituations ? M.themeSituations(tid) : [];
    var need = sits.length || 3;
    var doneN = 0;
    if (sits.length) sits.forEach(function (s) { if (rec.done[s.id]) doneN += 1; });
    else doneN = Object.keys(rec.done).length;
    var themeDone = doneN >= need;
    var firstThemeDone = false;
    if (themeDone && !rec.doneAt) {
      rec.doneAt = C.dateKey();
      st.stats.emotion += 1;
      crAddSet("emotion", tid);
      firstThemeDone = true;
    }
    save();
    return { first: first, themeDone: themeDone, firstThemeDone: firstThemeDone, doneCount: doneN, need: need };
  }
  function crSmalltalk(setId) {
    return isObj(cr().smalltalk[str(setId)]) ? cr().smalltalk[str(setId)] : null;
  }
  function crSmalltalkRecord(setId, right, total) {
    var st = cr();
    var id = str(setId);
    if (!id) return { first: false, best: 0 };
    var prev = isObj(st.smalltalk[id]) ? st.smalltalk[id] : { best: 0, tries: 0, done: false, at: null };
    var first = !prev.done;
    var r = Math.max(0, Math.floor(Number(right) || 0));
    st.smalltalk[id] = {
      best: Math.max(Math.max(0, Math.floor(Number(prev.best) || 0)), r),
      tries: Math.max(0, Math.floor(Number(prev.tries) || 0)) + 1,
      done: true,
      at: C.dateKey()
    };
    if (first) {
      st.stats.smalltalk += 1;
      crAddSet("smalltalk", id);
    }
    save();
    return { first: first, best: st.smalltalk[id].best };
  }
  function crTodayPatterns() {
    var M = global.KING_CREW29;
    if (!M || !M.pickTodayPatterns) return [];
    return M.pickTodayPatterns(M.PATTERNS, cr().patterns, C.dateKey());
  }
  function crHistory(limit) {
    var h = cr().history;
    return h.slice(0, Math.max(1, Math.floor(Number(limit) || 6)));
  }
  function crStats() {
    var st = cr();
    var completed = 0;
    Object.keys(st.patterns).forEach(function (k) { if (st.patterns[k] && st.patterns[k].done) completed += 1; });
    return {
      sets: st.stats.sets, patterns: st.stats.patterns, emotion: st.stats.emotion, smalltalk: st.stats.smalltalk,
      completedPatterns: completed
    };
  }

  /* ---------- v31 Steady365 저장고 API ---------- */
  function s31() { return get().steady31; }
  function s31IsTrack(id) { return ["en", "ja", "zh", "es"].indexOf(str(id)) >= 0; }
  function s31TrackId() { return s31().track; }
  function s31SetTrack(id) {
    var st = s31();
    if (s31IsTrack(id)) st.track = str(id);
    save();
    return st.track;
  }
  function s31State(tid) {
    var st = s31();
    var id = s31IsTrack(tid) ? str(tid) : st.track;
    if (!isObj(st.tracks[id])) st.tracks[id] = { startDate: null, done: {}, sentences: {}, shadow: {}, reviews: {}, history: [] };
    return st.tracks[id];
  }
  function s31PushHistory(t, h) {
    t.history.unshift(h);
    t.history = t.history.slice(0, 200);
  }
  function s31EnsureStart(tid) {
    var t = s31State(tid);
    if (!t.startDate) t.startDate = C.dateKey();
    return t.startDate;
  }
  function s31SetStart(tid, key) {
    var t = s31State(tid);
    if (/^\d{4}-\d{2}-\d{2}$/.test(str(key))) {
      t.startDate = key;
      save();
    }
    return t.startDate;
  }
  function s31Sentence(tid, day, text) {
    var t = s31State(tid);
    var d = Math.floor(Number(day) || 0);
    if (!(d >= 1 && d <= 28)) return null;
    var txt = str(text).slice(0, 300).trim();
    if (!txt) return null;
    var today = C.dateKey();
    t.sentences[String(d)] = { text: txt, at: today };
    s31PushHistory(t, { at: today, kind: "sentence", id: String(d), xp: 0 });
    save();
    return t.sentences[String(d)];
  }
  function s31Shadow(tid, day, idx) {
    var t = s31State(tid);
    var d = Math.floor(Number(day) || 0);
    var i = Math.floor(Number(idx) || 0);
    if (!(d >= 1 && d <= 28) || i < 0 || i > 2) return [false, false, false];
    var cur = Array.isArray(t.shadow[String(d)]) ? t.shadow[String(d)].slice() : [false, false, false];
    while (cur.length < 3) cur.push(false);
    cur[i] = !cur[i];
    t.shadow[String(d)] = [!!cur[0], !!cur[1], !!cur[2]];
    save();
    return t.shadow[String(d)];
  }
  function s31Complete(tid, day) {
    var t = s31State(tid);
    var d = Math.floor(Number(day) || 0);
    if (!(d >= 1 && d <= 28)) return null;
    s31EnsureStart(tid);
    var today = C.dateKey();
    var key = String(d);
    var prev = t.done[key];
    var first = !prev;
    if (first) {
      t.done[key] = { at: today, xp: 10 };
      s31PushHistory(t, { at: today, kind: "drop", id: key, xp: 10 });
    } else if (prev && !prev.at) {
      prev.at = today;
    }
    save();
    var tr = s31Tracker(tid);
    return {
      first: first, day: d, at: first ? today : ((prev && prev.at) || today), xp: first ? 10 : 0,
      doneCount: tr.doneCount, streak: tr.streak, best: tr.best, pct: tr.pct,
      reviewSubmitted: tr.reviewSubmitted, dayIdx: tr.dayIdx
    };
  }
  function s31SaveReview(tid, week, res) {
    var t = s31State(tid);
    var w = Math.floor(Number(week) || 0);
    if (!(w >= 1 && w <= 4)) return null;
    res = res || {};
    var score = C.clamp(Math.floor(Number(res.score) || 0), 0, 5);
    var total = C.clamp(Math.floor(Number(res.total) || 5), 1, 10);
    var today = C.dateKey();
    var prev = isObj(t.reviews[String(w)]) ? t.reviews[String(w)] : { tries: 0, best: 0, total: total, last: null };
    var first = !prev.tries;
    t.reviews[String(w)] = {
      tries: Math.max(0, Math.floor(Number(prev.tries) || 0)) + 1,
      best: Math.max(Math.max(0, Math.floor(Number(prev.best) || 0)), score),
      total: total, last: today
    };
    s31EnsureStart(tid);
    s31PushHistory(t, { at: today, kind: "review", id: String(w), xp: score * 2 });
    save();
    var tr = s31Tracker(tid);
    return {
      first: first, week: w, score: score, total: total,
      best: t.reviews[String(w)].best, tries: t.reviews[String(w)].tries,
      reviewSubmitted: tr.reviewSubmitted, pct: tr.pct, streak: tr.streak
    };
  }
  function s31Tracker(tid) {
    var st = s31();
    var id = s31IsTrack(tid) ? str(tid) : st.track;
    var t = s31State(id);
    var M = global.KING_STEADY31;
    if (M && M.trackerFrom) return M.trackerFrom(t, id, C.dateKey(), 0);
    return {
      track: id, today: C.dateKey(), startDate: t.startDate || C.dateKey(), dayIdx: 1, weekOfDay: 1,
      cells: [], doneCount: 0, attendanceDays: 0, reviewSubmitted: 0, reviews: [], sentenceCount: 0,
      pct: 0, attendancePct: 0, refundPct: 0, streak: 0, best: 0, todayDone: false, badge: false
    };
  }
  function s31Stats(tid) {
    var tr = s31Tracker(tid);
    return {
      track: tr.track, today: tr.today, dayIdx: tr.dayIdx, doneCount: tr.doneCount, total: 28,
      pct: tr.pct, streak: tr.streak, best: tr.best, todayDone: tr.todayDone,
      reviewSubmitted: tr.reviewSubmitted, sentenceCount: tr.sentenceCount, badge: tr.badge
    };
  }
  function s31History(tid, limit) {
    var t = s31State(tid);
    return t.history.slice(0, Math.max(1, Math.floor(Number(limit) || 8)));
  }

  /* ---------- v32 EWA 팩 저장고 API ---------- */
  function ew() { return get().ewa32; }
  function ewWordList() {
    var wb = ew().wordbook;
    return wb.order.map(function (k) { return wb.list[k]; }).filter(Boolean);
  }
  function ewWordCount() { return ewWordList().length; }
  function ewHasWord(key) { return !!(key && ew().wordbook.list[str(key).toLowerCase()]); }
  function ewWord(key) { return ew().wordbook.list[str(key).toLowerCase()] || null; }
  function ewAddWord(item) {
    if (!isObj(item)) return { added: false, count: ewWordCount() };
    var key = str(item.key || item.word).toLowerCase().trim().slice(0, 60);
    if (!key) return { added: false, count: ewWordCount() };
    var wb = ew().wordbook;
    if (wb.list[key]) return { added: false, count: ewWordCount() };
    wb.list[key] = {
      key: key, word: str(item.word || key).toLowerCase().slice(0, 60), pos: str(item.pos).slice(0, 30),
      ko: str(item.ko).slice(0, 160), ipa: str(item.ipa).slice(0, 60), sentence: str(item.sentence).slice(0, 300),
      storyId: str(item.storyId).slice(0, 60), at: C.dateKey(), box: 0, reviews: 0, right: 0, last: null
    };
    wb.order.push(key);
    save();
    return { added: true, count: ewWordCount() };
  }
  function ewRemoveWord(key) {
    var wb = ew().wordbook;
    var k = str(key).toLowerCase();
    if (!wb.list[k]) return false;
    delete wb.list[k];
    wb.order = wb.order.filter(function (x) { return x !== k; });
    save();
    return true;
  }
  function ewReviewWord(key, ok) {
    var w = ew().wordbook.list[str(key).toLowerCase()];
    if (!w) return null;
    w.reviews = Math.max(0, Math.floor(Number(w.reviews) || 0)) + 1;
    if (ok) {
      w.right = Math.max(0, Math.floor(Number(w.right) || 0)) + 1;
      w.box = C.clamp(Math.floor(Number(w.box) || 0) + 1, 0, 3);
    } else {
      w.box = 0;
    }
    w.last = C.dateKey();
    save();
    return w;
  }
  function ewDueCount() {
    var today = C.dateKey();
    return ewWordList().filter(function (w) { return w.last !== today; }).length;
  }
  function ewMarkTap(key, storyId) {
    var k = str(key).toLowerCase().slice(0, 40);
    if (!k) return;
    ew().taps[k] = Math.max(0, Math.floor(Number(ew().taps[k]) || 0)) + 1;
    if (storyId) ew().reader.last = str(storyId).slice(0, 60);
    save();
  }
  function ewMarkRead(storyId) {
    var id = str(storyId).slice(0, 60);
    if (!id) return { first: false, readCount: ewReadCount() };
    var rd = ew().reader;
    var first = !isObj(rd.read[id]);
    rd.read[id] = { at: C.dateKey(), words: Math.max(0, Math.floor(Number(first ? 0 : rd.read[id].words) || 0)) };
    rd.last = id;
    save();
    return { first: first, readCount: Object.keys(rd.read).length };
  }
  function ewIsRead(id) { return isObj(ew().reader.read[str(id)]); }
  function ewReadCount() { return Object.keys(ew().reader.read).length; }
  function ewStoryWordCount(storyId) {
    var id = str(storyId);
    return ewWordList().filter(function (w) { return w.storyId === id; }).length;
  }
  function ewWordcraftBest() { return ew().wordcraft.best; }
  function ewWordcraftRecord(score) {
    var wc = ew().wordcraft;
    wc.plays = Math.max(0, Math.floor(Number(wc.plays) || 0)) + 1;
    if (score > 0 && wc.solved !== undefined) wc.solved = Math.max(0, Math.floor(Number(wc.solved) || 0)) + 1;
    var s = Math.max(0, Math.floor(Number(score) || 0));
    var newBest = s > wc.best;
    if (newBest) wc.best = s;
    save();
    return { best: wc.best, newBest: newBest, plays: wc.plays };
  }
  function ewMementoBest(level) {
    var lv = level === "hard" ? "hard" : "easy";
    var m = ew().memento[lv];
    return { moves: m.bestMoves, seconds: m.bestSeconds, plays: m.plays };
  }
  function ewMementoRecord(level, moves, seconds) {
    var lv = level === "hard" ? "hard" : "easy";
    var m = ew().memento[lv];
    var mv = Math.max(1, Math.floor(Number(moves) || 1));
    var sec = Math.max(1, Math.floor(Number(seconds) || 1));
    m.plays = Math.max(0, Math.floor(Number(m.plays) || 0)) + 1;
    var newBest = !m.bestMoves || mv < m.bestMoves || (mv === m.bestMoves && (!m.bestSeconds || sec < m.bestSeconds));
    if (newBest) { m.bestMoves = mv; m.bestSeconds = sec; }
    save();
    return { bestMoves: m.bestMoves, bestSeconds: m.bestSeconds, newBest: newBest, plays: m.plays };
  }
  function ewCinema(setId) {
    var s = ew().cinema.sets[str(setId)];
    if (!isObj(s)) s = { answers: {}, shadow: {}, done: false, at: null };
    return s;
  }
  function ewCinemaAnswer(setId, qi, ok, total) {
    var sets = ew().cinema.sets;
    var id = str(setId);
    if (!isObj(sets[id])) sets[id] = { answers: {}, shadow: {}, done: false, at: null };
    var s = sets[id];
    s.answers[String(qi)] = !!ok;
    var right = 0;
    Object.keys(s.answers).forEach(function (k) { if (s.answers[k] === true) right += 1; });
    var t = Math.max(1, Math.floor(Number(total) || 1));
    var was = s.done;
    s.done = right >= t;
    if (s.done) s.at = C.dateKey();
    save();
    return { done: s.done, firstDone: s.done && !was, right: right, total: t };
  }
  function ewCinemaShadow(setId, i) {
    var sets = ew().cinema.sets;
    var id = str(setId);
    if (!isObj(sets[id])) sets[id] = { answers: {}, shadow: {}, done: false, at: null };
    sets[id].shadow[String(i)] = true;
    save();
    return sets[id].shadow;
  }
  function ewCinemaDoneCount() {
    var sets = ew().cinema.sets, n = 0;
    Object.keys(sets).forEach(function (k) { if (sets[k] && sets[k].done) n += 1; });
    return n;
  }

  /* ---------- v32 April α 팩 저장고 API ---------- */
  function ap32() { return get().april32; }

  function resetAll() {
    var track = get().prefs.track;
    state = defaults();
    state.prefs.track = track || "daily";
    save();
    return state;
  }

  function totalXp() {
    return get().xp;
  }

  global.KingStore = {
    KEY: KEY,
    load: load,
    save: save,
    get: get,
    courseOf: courseOf,
    unitOf: unitOf,
    findUnit: findUnit,
    setLang: setLang,
    progressOf: progressOf,
    isLessonDone: isLessonDone,
    doneLessons: doneLessons,
    isUnitDone: isUnitDone,
    currentDayNo: currentDayNo,
    doneDays: doneDays,
    courseXp: courseXp,
    addXp: addXp,
    completeLesson: completeLesson,
    markMastered: markMastered,
    isMastered: isMastered,
    masteredCount: masteredCount,
    unitMastered: unitMastered,
    todayXp: todayXp,
    totalXp: totalXp,
    examRecord: examRecord,
    passedExamCount: passedExamCount,
    recordExam: recordExam,
    addWrong: addWrong,
    removeWrong: removeWrong,
    sip: {
      days: SIP_DAYS.slice(),
      now: nowMs,
      shiftClock: shiftClock,
      items: sipItems,
      due: sipDue,
      upcoming: sipUpcoming,
      add: sipAdd,
      remove: sipRemove,
      apply: sipApply,
      graduated: sipGraduated,
      count: sipCount,
      all: sipAll,
      allDue: sipAllDue,
      allUpcoming: sipAllUpcoming
    },
    wrongEntries: wrongEntries,
    wrongCount: wrongCount,
    libraryOf: libraryOf,
    saveLibrary: saveLibrary,
    libraryDoneCount: libraryDoneCount,
    isWordMastered: isWordMastered,
    setWordMastered: setWordMastered,
    isWordStarred: isWordStarred,
    toggleWordStar: toggleWordStar,
    wordMasteredCount: wordMasteredCount,
    chainRecord: chainRecord,
    recordChain: recordChain,
    chainDoneCount: chainDoneCount,
    pronRecord: pronRecord,
    recordPron: recordPron,
    missionDay: missionDay,
    setMission: setMission,
    missionDoneCount: missionDoneCount,
    missionStreak: missionStreak,
    challenge: challenge,
    startChallenge: startChallenge,
    stopChallenge: stopChallenge,
    addShadow: addShadow,
    shadowTotal: shadowTotal,
    dictRecord: dictRecord,
    recordDict: recordDict,
    nativeSeen: nativeSeen,
    markNativeSeen: markNativeSeen,
    nativeSeenCount: nativeSeenCount,
    sorituneListen: sorituneListen,
    recordSoriListen: recordSoriListen,
    markSoriListenDone: markSoriListenDone,
    soriListenDoneCount: soriListenDoneCount,
    soriBlockRecord: soriBlockRecord,
    recordSoriBlock: recordSoriBlock,
    soriBlockDoneCount: soriBlockDoneCount,
    soriEarRecord: soriEarRecord,
    recordSoriEar: recordSoriEar,
    roleplay: {
      run: rpRun,
      save: rpSaveRun,
      addCorrection: rpAddCorrection,
      corrections: rpCorrections,
      correctionAt: rpCorrectionAt,
      doneCount: rpDoneCount,
      totalCount: rpTotalCount,
      doneList: rpDoneList
    },
    bible: {
      record: bibleRecord,
      save: saveBible,
      doneIds: bibleDoneIds,
      doneCount: bibleDoneCount,
      stones: bibleStones
    },
    biz: {
      record: bizRecord,
      recordRun: recordBiz,
      doneCount: bizDoneCount
    },
    baegot: {
      record: baegotRecord,
      saveWords: baegotSaveWords,
      saveSpeak: baegotSaveSpeak,
      saveWrite: baegotSaveWrite,
      finish: baegotFinish,
      doneCount: baegotDoneCount
    },
    grammar: {
      record: grammarRecord,
      attempt: grammarAttempt,
      structures: grammarStructures,
      doneCount: grammarDoneCount,
      itemOpen: grammarItemOpen,
      hintUse: grammarHintUse,
      habit: grammarHabit,
      habitReport: grammarHabitReport,
      saveMri: grammarSaveMri,
      mriLast: grammarMriLast,
      mriHistory: function () { var g = get().grammar; return (g && g.mri && g.mri.history) || []; }
    },
    tutor: {
      record: tutorRecord,
      session: tutorSession,
      log: tutorLog,
      prefs: tutorPrefs,
      setPrefs: setTutorPrefs
    },
    kessam: {
      record: kessamRecord,
      save: kessamSave,
      doneCount: kessamDoneCount,
      pairHeard: kessamPairHeard,
      pairsHeard: kessamPairsHeard
    },
    two: {
      save: twoSave,
      last: twoLast,
      noteSeen: twoNoteSeen
    },
    nodetour: {
      record: nodetourRecord,
      mark: nodetourMark,
      doneCount: nodetourDoneCount,
      spokenCount: nodetourSpokenCount
    },
    ringle: {
      prefs: ringlePrefs,
      setPrefs: setRinglePrefs,
      reports: ringleReports,
      last: ringleLast,
      report: ringleReportById,
      addReport: addRingleReport,
      brief: ringleBrief,
      briefDone: ringleBriefDone,
      briefCount: ringleBriefCount,
      speakItem: ringleSpeakItem,
      speakRun: ringleSpeakRun,
      speakStats: ringleSpeakStats
    },
    chosen: {
      record: chosenRecord,
      markVocab: chosenMarkVocab,
      saveQuiz: chosenSaveQuiz,
      markSpeak: chosenMarkSpeak,
      addEssay: chosenAddEssay,
      progress: chosenTopicProgress,
      doneCount: chosenDoneCount,
      essays: chosenEssays
    },
    jeongijo: {
      recordReview: jgRecordReview,
      recordClinic: jgRecordClinic,
      points: jgPoints,
      reviews: jgReviews,
      cleared: jgCleared,
      lastWeak: jgLastWeak,
      stage: jgStage
    },
    noesegim: {
      cardSeen: nsCardSeen,
      cardSeenCount: nsCardSeenCount,
      matchDone: nsMatchDone,
      matchStats: nsMatchStats,
      waveResult: nsWaveResult,
      waveStats: nsWaveStats,
      learnCombo: nsLearnCombo,
      comboLearned: nsComboLearned,
      learnedCount: nsLearnedCount,
      engineQuiz: nsEngineQuiz
    },
    speak26: {
      roll: spRoll,
      counter: spCounter,
      addSpoken: spAddSpoken,
      silent: spSilent,
      setSilent: spSetSilent,
      drill: spDrill,
      markLearn: spMarkLearn,
      markPractice: spMarkPractice,
      finishDrill: spFinishDrill,
      drillDoneCount: spDrillDoneCount,
      customList: spCustomList,
      customGet: spCustomGet,
      findCustom: spFindCustom,
      addCustom: spAddCustom,
      deleteCustom: spDeleteCustom,
      markCustomDone: spMarkCustomDone,
      customDoneCount: spCustomDoneCount,
      recordQuest: spRecordQuest,
      questDoneCount: spQuestDoneCount,
      recordRefresher: spRefRecord,
      refDoneCount: spRefDoneCount,
      level: spLevel
    },
    crew29: {
      tracker: crTracker,
      stats: crStats,
      pattern: function (id) { return isObj(cr().patterns[str(id)]) ? cr().patterns[str(id)] : { steps: {}, done: false, doneAt: null, lastAt: null }; },
      patternProgress: crPatternProgress,
      stepRecord: crStepRecord,
      emotion: function (themeId) { return isObj(cr().emotion[str(themeId)]) ? cr().emotion[str(themeId)] : { done: {}, doneAt: null }; },
      emotionRecord: crEmotionRecord,
      smalltalk: crSmalltalk,
      smalltalkRecord: crSmalltalkRecord,
      todayPatterns: crTodayPatterns,
      history: crHistory
    },
    steady31: {
      track: s31TrackId,
      setTrack: s31SetTrack,
      state: s31State,
      ensureStart: s31EnsureStart,
      setStart: s31SetStart,
      sentence: s31Sentence,
      shadow: s31Shadow,
      complete: s31Complete,
      saveReview: s31SaveReview,
      tracker: s31Tracker,
      stats: s31Stats,
      history: s31History
    },
    ewa32: {
      get: ew,
      words: ewWordList,
      wordList: ewWordList,
      wordCount: ewWordCount,
      wordbookCount: ewWordCount,
      hasWord: ewHasWord,
      word: ewWord,
      addWord: ewAddWord,
      removeWord: ewRemoveWord,
      reviewWord: ewReviewWord,
      dueCount: ewDueCount,
      markTap: ewMarkTap,
      markRead: ewMarkRead,
      isRead: ewIsRead,
      readCount: ewReadCount,
      storyWordCount: ewStoryWordCount,
      wordcraftBest: ewWordcraftBest,
      wordcraftRecord: ewWordcraftRecord,
      mementoBest: ewMementoBest,
      mementoRecord: ewMementoRecord,
      cinema: ewCinema,
      cinemaAnswer: ewCinemaAnswer,
      cinemaShadow: ewCinemaShadow,
      cinemaDoneCount: ewCinemaDoneCount
    },
    april32: {
      get: ap32,
      save: save
    },
    realdeal33: {
      get: rd33,
      save: save,
      toggleWeek: rd33ToggleWeek,
      resetStage: rd33ResetStage
    },
    schedule33: {
      get: sc33,
      save: save,
      toggleDay: sc33ToggleDay,
      resetTrack: sc33ResetTrack,
      progress: sc33Progress,
      overall: sc33Overall,
      stats: sc33Stats
    },
    malhae34: {
      get: mh34,
      save: save,
      setLevel: mh34SetLevel,
      saveVocab: mh34SaveVocab,
      cloze: mh34Cloze,
      word: mh34Word,
      wordRun: mh34WordRun,
      weakTags: mh34WeakTags,
      reset: mh34Reset
    },
    nexple35: {
      get: nx35,
      savePlan: nx35SavePlan,
      reset: nx35Reset
    },
    elea28: {
      level: elLevel,
      setLevel: elSetLevel,
      progress: elProgress,
      vocabMark: elVocabMark,
      speak: elSpeak,
      tutorSession: elTutorSession,
      grammar: elGrammar,
      mapField: elMapField,
      mapComplete: elMapComplete,
      mappingSummary: elMappingSummary,
      writeSave: elWriteSave,
      assign: elAssign,
      assigned: elAssigned,
      completeTask: elCompleteTask,
      baseline: elBaseline,
      activity: elRecordActivity,
      stats: elStats
    },
    podo27: {
      lang: poLang,
      setLang: poSetLang,
      courseId: poCourseId,
      setCourse: poSetCourse,
      prepMode: poPrepMode,
      setPrepMode: poSetPrepMode,
      prepMap: poPrepMap,
      prepMark: poPrepMark,
      prepReset: poPrepReset,
      saveSession: poSaveSession,
      last: poLast,
      history: poHistory,
      addSrs: poAddSrs,
      srsList: poSrsList,
      srsCount: poSrsCount,
      srsAnswer: poSrsAnswer,
      quizAnswer: poQuizAnswer,
      stats: poStats
    },
    egg: {
      story: eggStory,
      lineHeard: eggLineHeard,
      chantPlayed: eggChantPlayed,
      chantStats: eggChantStats,
      expandTried: eggExpandTried,
      expandSaved: eggExpandSaved,
      finish: eggFinish,
      doneCount: eggDoneCount,
      phonicsSet: eggPhonicsSet,
      phonicsHeard: eggPhonicsHeard,
      phonicsAnswer: eggPhonicsAnswer,
      phonicsFinish: eggPhonicsFinish,
      phonicsDoneCount: eggPhonicsDoneCount,
      pictureSeen: eggPictureSeen,
      pictureSeenCount: eggPictureSeenCount,
      quizDone: eggPictureQuizDone,
      quizStats: eggPictureQuizStats
    },
    output: {
      topic: outputTopic,
      patterns: outputPatterns,
      savePattern: saveOutputPattern,
      finish: finishOutputTopic,
      saveAnswers: saveOutputAnswers,
      doneCount: outputDoneCount,
      sentenceCount: outputSentenceCount,
      addDiary: addDiaryEntry,
      diary: diaryEntries,
      diaryByDate: diaryByDate,
      removeDiary: deleteDiaryEntry,
      addSpeech: addSpeechSeconds,
      stats: outputStats
    },
    streakInfo: streakInfo,
    weekendGap: weekendGap,
    last7: last7,
    setPref: setPref,
    resetAll: resetAll
  };
})(typeof window !== "undefined" ? window : this);
