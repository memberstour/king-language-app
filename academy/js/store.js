/* 킹아카데미 — 학습 기록 저장고 (localStorage: kingacademy.state.v1)
 * 과목별 진도·점수, 오답, 평가 기록, 개뼈노트를 보관합니다.
 */
(function (global) {
  "use strict";

  var KEY = "kingacademy.state.v1";
  var ACAD = global.KING_ACADEMY;
  var state = null;

  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  function dateKey(d) {
    var date = d || new Date();
    return date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate());
  }
  function parseKey(key) {
    var p = String(key || "").split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0, 0);
  }
  function addDays(key, n) {
    var d = parseKey(key);
    d.setDate(d.getDate() + n);
    return dateKey(d);
  }
  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }
  function num(v, def) {
    var n = Number(v);
    return isFinite(n) ? n : (def || 0);
  }
  function int(v, min, max) {
    var n = Math.floor(num(v, 0));
    if (typeof max === "number") n = Math.min(max, n);
    return Math.max(typeof min === "number" ? min : 0, n);
  }

  function defaults() {
    return {
      version: 1,
      xp: 0,
      days: {},
      items: {},
      units: {},
      kor: { read: {}, words: { best: 0, tries: 0 }, proverbs: { best: 0, tries: 0 }, dictation: { best: 0, tries: 0 } },
      exams: [],
      wrong: {},
      gaebbyeo: {},
      streak: { count: 0, best: 0, last: null },
      stars: 0,
      clinic: {},
      mission: null,
      missionStreak: { count: 0, best: 0, last: null },
      challenge: null,
      plato: {},
      classday: { blanks: {}, twinLog: [], study: [], missions: {}, report: null, reports: [] },
      v4: { lasbook: { read: {}, stamps: [], thoughts: [], readLog: [], lang: "ko" }, thinking: { done: {} }, gumon: { sets: {} }, wordbook: { viewed: [] }, meta: { log: [] } },
      livedu: {
        so: {},
        type: null,
        record: {
          stage: "elem",
          items: {
            elem: { done: {}, memo: {}, custom: [] },
            mid: { done: {}, memo: {}, custom: [] },
            high: { done: {}, memo: {}, custom: [] }
          }
        }
      },
      prefs: { sound: true },
      createdAt: dateKey()
    };
  }

  function normalize(raw) {
    var d = defaults();
    var st = isObj(raw) ? raw : d;
    st.version = 1;
    st.xp = int(st.xp, 0);
    if (!isObj(st.days)) st.days = {};
    if (!isObj(st.items)) st.items = {};
    if (!isObj(st.units)) st.units = {};
    if (!isObj(st.wrong)) st.wrong = {};
    if (!isObj(st.gaebbyeo)) st.gaebbyeo = {};
    if (!isObj(st.kor)) st.kor = d.kor;
    ["read"].forEach(function (k) { if (!isObj(st.kor[k])) st.kor[k] = {}; });
    ["words", "proverbs", "dictation"].forEach(function (k) {
      if (!isObj(st.kor[k])) st.kor[k] = { best: 0, tries: 0 };
      st.kor[k].best = int(st.kor[k].best, 0, 100);
      st.kor[k].tries = int(st.kor[k].tries, 0);
    });
    var outItems = {};
    Object.keys(st.items).forEach(function (k) {
      var r = st.items[k];
      if (!isObj(r) || !k) return;
      outItems[k] = { right: int(r.right, 0), wrong: int(r.wrong, 0), last: typeof r.last === "string" ? r.last : null };
    });
    st.items = outItems;
    var outUnits = {};
    Object.keys(st.units).forEach(function (k) {
      var u = st.units[k];
      if (!isObj(u) || !k) return;
      outUnits[k] = { seen: int(u.seen, 0), best: int(u.best, 0, 100), tries: int(u.tries, 0), at: typeof u.at === "string" ? u.at : null };
    });
    st.units = outUnits;
    if (!Array.isArray(st.exams)) st.exams = [];
    st.exams = st.exams.filter(function (e) { return isObj(e) && typeof e.date === "string"; }).slice(-40).map(function (e) {
      return {
        date: e.date, count: int(e.count, 1), score: int(e.score, 0), total: int(e.total, 1),
        subjects: Array.isArray(e.subjects) ? e.subjects.filter(function (s) { return typeof s === "string"; }) : [],
        at: typeof e.at === "string" ? e.at : null
      };
    });
    st.stars = int(st.stars, 0);
    if (!isObj(st.clinic)) st.clinic = {};
    var cl = {};
    Object.keys(st.clinic).forEach(function (k) {
      var c = st.clinic[k];
      if (!isObj(c) || !k) return;
      cl[k] = { done: !!c.done, tries: int(c.tries, 0), at: typeof c.at === "string" ? c.at : null };
    });
    st.clinic = cl;
    if (st.mission && isObj(st.mission)) {
      var m = st.mission;
      st.mission = {
        date: typeof m.date === "string" ? m.date : dateKey(),
        grade: typeof m.grade === "string" ? m.grade : "초4",
        goal: typeof m.goal === "string" ? m.goal : "기본",
        doneAt: typeof m.doneAt === "string" ? m.doneAt : null,
        cards: Array.isArray(m.cards) ? m.cards.filter(function (c) { return isObj(c) && typeof c.id === "string"; }).slice(0, 6).map(function (c) {
          return {
            id: c.id,
            subject: typeof c.subject === "string" ? c.subject : "kor",
            title: typeof c.title === "string" ? c.title : "",
            desc: typeof c.desc === "string" ? c.desc : "",
            kind: typeof c.kind === "string" ? c.kind : "quiz",
            target: typeof c.target === "string" ? c.target : "",
            done: !!c.done
          };
        }) : []
      };
    } else st.mission = null;
    if (!isObj(st.missionStreak)) st.missionStreak = d.missionStreak;
    st.missionStreak.count = int(st.missionStreak.count, 0);
    st.missionStreak.best = int(st.missionStreak.best, 0);
    st.missionStreak.last = typeof st.missionStreak.last === "string" ? st.missionStreak.last : null;
    if (st.challenge && isObj(st.challenge) && typeof st.challenge.name === "string" && typeof st.challenge.date === "string") {
      var ch = st.challenge;
      st.challenge = {
        name: ch.name.slice(0, 60),
        date: ch.date,
        units: Array.isArray(ch.units) ? ch.units.filter(function (u) { return typeof u === "string"; }).slice(0, 8) : [],
        concepts: isObj(ch.concepts) ? ch.concepts : {},
        masters: isObj(ch.masters) ? ch.masters : {},
        createdAt: typeof ch.createdAt === "string" ? ch.createdAt : new Date().toISOString()
      };
    } else st.challenge = null;
    if (!isObj(st.streak)) st.streak = d.streak;
    st.streak.count = int(st.streak.count, 0);
    st.streak.best = int(st.streak.best, 0);
    st.streak.last = typeof st.streak.last === "string" ? st.streak.last : null;
    if (!isObj(st.prefs)) st.prefs = d.prefs;
    if (typeof st.prefs.sound !== "boolean") st.prefs.sound = true;
    st.plato = normalizePlato(st.plato);
    st.classday = normalizeClassday(st.classday);
    st.v4 = normalizeV4(st.v4);
    st.livedu = normalizeLivedu(st.livedu);
    // 90일 지난 날짜 기록 정리
    var cutoff = addDays(dateKey(), -120);
    Object.keys(st.days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < cutoff) delete st.days[k];
      else st.days[k] = int(st.days[k], 0);
    });
    return st;
  }

  function validDateKey(k) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return false;
    var p = k.split("-");
    var y = Number(p[0]), m = Number(p[1]), d = Number(p[2]);
    var dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  function normalizeClassday(raw) {
    var out = { blanks: {}, twinLog: [], study: [], missions: {}, report: null, reports: [] };
    if (!isObj(raw)) return out;
    if (isObj(raw.blanks)) {
      Object.keys(raw.blanks).forEach(function (k) {
        var r = raw.blanks[k];
        if (!isObj(r) || !k) return;
        out.blanks[k] = {
          best: int(r.best, 0, 100), last: int(r.last, 0, 100), tries: int(r.tries, 0),
          matched: int(r.matched, 0, 50), total: int(r.total, 0, 50),
          missed: Array.isArray(r.missed) ? r.missed.filter(function (x) { return typeof x === "string"; }).slice(0, 30) : [],
          at: typeof r.at === "string" ? r.at : null
        };
      });
    }
    if (Array.isArray(raw.twinLog)) {
      out.twinLog = raw.twinLog.filter(function (t) { return isObj(t) && typeof t.at === "string"; }).slice(-300).map(function (t) {
        return {
          at: t.at, sourceId: typeof t.sourceId === "string" ? t.sourceId : "",
          subject: typeof t.subject === "string" ? t.subject : "",
          kind: t.kind === "similar" ? "similar" : "twin",
          tag: typeof t.tag === "string" ? t.tag : "개념",
          ok: !!t.ok
        };
      });
    }
    if (Array.isArray(raw.study)) {
      out.study = raw.study.filter(function (x) { return isObj(x) && typeof x.date === "string" && validDateKey(x.date); }).slice(-200).map(function (x) {
        return {
          date: x.date, subject: typeof x.subject === "string" ? x.subject : "kor",
          goalMin: int(x.goalMin, 0, 600), minutes: int(x.minutes, 0, 600),
          completed: !!x.completed,
          startedAt: typeof x.startedAt === "number" ? x.startedAt : null,
          endedAt: typeof x.endedAt === "number" ? x.endedAt : null
        };
      });
    }
    if (isObj(raw.missions)) {
      var keepFrom = addDays(dateKey(), -30);
      Object.keys(raw.missions).forEach(function (k) {
        if (!validDateKey(k) || k < keepFrom) return;
        var m = raw.missions[k];
        if (!isObj(m)) return;
        var o = {};
        Object.keys(m).forEach(function (key) { if (m[key] === true) o[key] = true; });
        out.missions[k] = o;
      });
    }
    if (isObj(raw.report) && typeof raw.summaryLine === "string") out.report = raw.report;
    if (Array.isArray(raw.reports)) {
      out.reports = raw.reports.filter(function (r) { return isObj(r) && typeof r.summaryLine === "string"; }).slice(-10);
    }
    return out;
  }

  function normalizeV4(raw) {
    var out = { lasbook: { read: {}, stamps: [], thoughts: [], readLog: [], lang: "ko" }, thinking: { done: {} }, gumon: { sets: {} }, wordbook: { viewed: [] }, meta: { log: [] } };
    if (!isObj(raw)) return out;
    var lb = isObj(raw.lasbook) ? raw.lasbook : {};
    if (isObj(lb.read)) {
      Object.keys(lb.read).forEach(function (k) { if (k && typeof lb.read[k] === "string") out.lasbook.read[k] = lb.read[k]; });
    }
    out.lasbook.lang = lb.lang === "en" ? "en" : "ko";
    if (Array.isArray(lb.stamps)) out.lasbook.stamps = lb.stamps.filter(function (d) { return typeof d === "string" && validDateKey(d); }).slice(-90);
    if (Array.isArray(lb.readLog)) {
      out.lasbook.readLog = lb.readLog.filter(function (x) { return isObj(x) && validDateKey(x.date); }).slice(-200).map(function (x) {
        return { date: x.date, minutes: int(x.minutes, 0, 120), letterId: typeof x.letterId === "string" ? x.letterId : "" };
      });
    }
    if (Array.isArray(lb.thoughts)) {
      out.lasbook.thoughts = lb.thoughts.filter(function (x) { return isObj(x) && typeof x.text === "string" && x.text.trim(); }).slice(-60).map(function (x) {
        return { date: validDateKey(x.date) ? x.date : dateKey(), text: x.text.slice(0, 300), letterId: typeof x.letterId === "string" ? x.letterId : "" };
      });
    }
    var th = isObj(raw.thinking) ? raw.thinking : {};
    if (isObj(th.done)) {
      Object.keys(th.done).forEach(function (k) {
        var r = th.done[k];
        if (!isObj(r) || !k) return;
        out.thinking.done[k] = {
          at: typeof r.at === "string" ? r.at : null, score: int(r.score, 0, 100),
          obs: typeof r.obs === "string" ? r.obs.slice(0, 300) : "",
          question: typeof r.question === "string" ? r.question.slice(0, 300) : "",
          done: !!r.done
        };
      });
    }
    var gm = isObj(raw.gumon) ? raw.gumon : {};
    if (isObj(gm.sets)) {
      Object.keys(gm.sets).forEach(function (k) {
        var r = gm.sets[k];
        if (!isObj(r) || !k) return;
        out.gumon.sets[k] = {
          best: int(r.best, 0, 100), last: int(r.last, 0, 100), tries: int(r.tries, 0),
          corrected: int(r.corrected, 0, 60), total: int(r.total, 0, 30), firstWrong: int(r.firstWrong, 0, 30),
          at: typeof r.at === "string" ? r.at : null, done: !!r.done
        };
      });
    }
    var wb = isObj(raw.wordbook) ? raw.wordbook : {};
    if (Array.isArray(wb.viewed)) out.wordbook.viewed = wb.viewed.filter(function (x) { return typeof x === "string"; }).slice(0, 30);
    var mt = isObj(raw.meta) ? raw.meta : {};
    if (Array.isArray(mt.log)) {
      out.meta.log = mt.log.filter(function (r) { return isObj(r) && typeof r.itemId === "string" && (r.type === "slip" || r.type === "unknown"); }).slice(-200).map(function (r) {
        return {
          at: typeof r.at === "string" ? r.at : null, itemId: r.itemId,
          subject: typeof r.subject === "string" ? r.subject : "", unit: typeof r.unit === "string" ? r.unit : "",
          unitTitle: typeof r.unitTitle === "string" ? r.unitTitle : "", spotId: typeof r.spotId === "string" ? r.spotId : "",
          type: r.type
        };
      });
    }
    return out;
  }

  /* ---------- v5 라이브에듀 3종 (발문식 말하는 풀이 · 공부타입 · 셀프 점검 보드) ---------- */
  function normalizeLivedu(raw) {
    var out = {
      so: {},
      type: null,
      record: {
        stage: "elem",
        items: {
          elem: { done: {}, memo: {}, custom: [] },
          mid: { done: {}, memo: {}, custom: [] },
          high: { done: {}, memo: {}, custom: [] }
        }
      }
    };
    if (!isObj(raw)) return out;
    if (isObj(raw.so)) {
      Object.keys(raw.so).forEach(function (k) {
        var r = raw.so[k];
        if (!r || !k || !isObj(r)) return;
        var draft = [0, 1, 2].map(function (i) {
          var v = Array.isArray(r.draft) ? r.draft[i] : (Array.isArray(r.answers) ? r.answers[i] : null);
          return typeof v === "string" ? v.slice(0, 600) : "";
        });
        var answers = [0, 1, 2].map(function (i) {
          var v = Array.isArray(r.answers) ? r.answers[i] : null;
          return typeof v === "string" ? v.slice(0, 600) : "";
        });
        out.so[k] = {
          step: int(r.step, 1, 3) || 1,
          draft: draft,
          answers: answers,
          done: !!r.done,
          score: int(r.score, 0, 100),
          hints: int(r.hints, 0, 9),
          at: typeof r.at === "string" ? r.at : null
        };
      });
    }
    if (isObj(raw.type) && typeof raw.type.type === "string" && raw.type.type) {
      var scores = {};
      if (isObj(raw.type.scores)) {
        Object.keys(raw.type.scores).forEach(function (k) { scores[k] = int(raw.type.scores[k], 0, 100); });
      }
      out.type = {
        type: raw.type.type,
        secondary: typeof raw.type.secondary === "string" ? raw.type.secondary : "",
        scores: scores,
        answers: Array.isArray(raw.type.answers) ? raw.type.answers.slice(0, 12).map(function (a) { return typeof a === "number" && isFinite(a) ? Math.floor(a) : null; }) : [],
        at: typeof raw.type.at === "string" ? raw.type.at : null
      };
    }
    if (isObj(raw.record)) {
      if (raw.record.stage === "mid" || raw.record.stage === "high" || raw.record.stage === "elem") out.record.stage = raw.record.stage;
      if (isObj(raw.record.items)) {
        ["elem", "mid", "high"].forEach(function (sid) {
          var src = raw.record.items[sid];
          if (!isObj(src)) return;
          var t = out.record.items[sid];
          if (isObj(src.done)) {
            Object.keys(src.done).forEach(function (k) { if (k && src.done[k] === true) t.done[k] = true; });
          }
          if (isObj(src.memo)) {
            Object.keys(src.memo).forEach(function (k) {
              if (k && typeof src.memo[k] === "string" && src.memo[k].trim()) t.memo[k] = src.memo[k].slice(0, 200);
            });
          }
          if (Array.isArray(src.custom)) {
            t.custom = src.custom.filter(function (c) { return isObj(c) && typeof c.id === "string" && c.id && typeof c.title === "string" && c.title.trim(); }).slice(-40).map(function (c) {
              return {
                id: c.id, title: c.title.slice(0, 120), subject: typeof c.subject === "string" ? c.subject.slice(0, 30) : "",
                type: typeof c.type === "string" ? c.type : "활동",
                memo: typeof c.memo === "string" ? c.memo.slice(0, 200) : "", done: !!c.done,
                at: typeof c.at === "string" ? c.at : null
              };
            });
          }
        });
      }
    }
    return out;
  }

  function load() {
    try {
      var raw = global.localStorage ? global.localStorage.getItem(KEY) : null;
      state = normalize(raw ? JSON.parse(raw) : null);
    } catch (e) {
      state = defaults();
    }
    return state;
  }

  function get() {
    if (!state) load();
    return state;
  }

  function save() {
    try {
      if (global.localStorage) global.localStorage.setItem(KEY, JSON.stringify(get()));
    } catch (e) { /* 저장 공간이 없어도 학습은 이어집니다 */ }
  }

  /* ---------- 스트릭 · XP ---------- */
  function touchDay() {
    var st = get();
    var today = dateKey();
    if (st.streak.last === today) {
      if (!st.days[today]) st.days[today] = 0;
      return st.streak;
    }
    if (st.streak.last && addDays(st.streak.last, 1) === today) st.streak.count += 1;
    else st.streak.count = 1;
    st.streak.last = today;
    st.streak.best = Math.max(st.streak.best, st.streak.count);
    if (!st.days[today]) st.days[today] = 0;
    return st.streak;
  }

  function addXp(n) {
    var st = get();
    var add = int(n, 0, 1000);
    if (!add) return st.xp;
    st.xp += add;
    touchDay();
    st.days[dateKey()] = int(st.days[dateKey()], 0) + add;
    save();
    return st.xp;
  }

  function todayXp() {
    var st = get();
    return int(st.days[dateKey()], 0);
  }

  function streakInfo() { return get().streak; }

  /* ---------- 문항 기록 ---------- */
  function recordItem(item, ok) {
    var st = get();
    if (!item || !item.id) return null;
    var r = isObj(st.items[item.id]) ? st.items[item.id] : { right: 0, wrong: 0, last: null };
    if (ok) r.right += 1; else r.wrong += 1;
    r.last = dateKey();
    st.items[item.id] = r;
    if (!ok) {
      var w = isObj(st.wrong[item.id]) ? st.wrong[item.id] : { count: 0, at: null };
      w.count += 1;
      w.at = dateKey();
      st.wrong[item.id] = w;
    } else if (st.wrong[item.id]) {
      delete st.wrong[item.id];
    }
    var ukey = item.subject + ":" + item.unit;
    var u = isObj(st.units[ukey]) ? st.units[ukey] : { seen: 0, best: 0, tries: 0, at: null };
    u.seen = Math.max(u.seen, 0) + (ok ? 1 : 0);
    u.at = dateKey();
    st.units[ukey] = u;
    touchDay();
    save();
    return r;
  }

  function itemRecord(id) {
    var r = get().items[id];
    return isObj(r) ? r : { right: 0, wrong: 0, last: null };
  }

  function wrongIds() { return Object.keys(get().wrong); }

  function markRead(passageId) {
    var st = get();
    if (!passageId) return;
    st.kor.read[passageId] = dateKey();
    touchDay();
    save();
  }

  function isRead(passageId) { return !!get().kor.read[passageId]; }

  function saveKorScore(kind, score) {
    var st = get();
    if (!st.kor[kind]) st.kor[kind] = { best: 0, tries: 0 };
    st.kor[kind].best = Math.max(int(st.kor[kind].best, 0, 100), Math.max(0, Math.min(100, Math.round(num(score, 0)))));
    st.kor[kind].tries += 1;
    touchDay();
    save();
    return st.kor[kind];
  }

  function saveExam(res) {
    var st = get();
    var e = {
      date: dateKey(),
      count: int(res.count, 1),
      score: int(res.score, 0),
      total: int(res.total, 1),
      subjects: (res.subjects || []).slice(0, 8),
      at: new Date().toISOString()
    };
    st.exams.push(e);
    if (st.exams.length > 40) st.exams = st.exams.slice(-40);
    save();
    return e;
  }

  function exams() { return get().exams.slice(); }

  function latestExam() {
    var list = exams();
    return list.length ? list[list.length - 1] : null;
  }

  /* ---------- 개뼈노트 ---------- */
  function gaebbyeoOf(subjectId) {
    var g = get().gaebbyeo[subjectId];
    if (!isObj(g)) return { recall: "", keywords: [], explain: "", checklist: [], at: null, done: false };
    return {
      recall: typeof g.recall === "string" ? g.recall : "",
      keywords: Array.isArray(g.keywords) ? g.keywords.filter(function (k) { return typeof k === "string"; }) : [],
      explain: typeof g.explain === "string" ? g.explain : "",
      checklist: Array.isArray(g.checklist) ? g.checklist.map(function (b) { return !!b; }) : [],
      at: typeof g.at === "string" ? g.at : null,
      day: typeof g.day === "string" ? g.day : null,
      done: !!g.done
    };
  }

  function saveGaebbyeo(subjectId, patch) {
    var st = get();
    if (!subjectId) return null;
    var cur = gaebbyeoOf(subjectId);
    var next = {
      recall: typeof patch.recall === "string" ? patch.recall.slice(0, 3000) : cur.recall,
      keywords: Array.isArray(patch.keywords) ? patch.keywords.slice(0, 20) : cur.keywords,
      explain: typeof patch.explain === "string" ? patch.explain.slice(0, 3000) : cur.explain,
      checklist: Array.isArray(patch.checklist) ? patch.checklist.slice(0, 8).map(function (b) { return !!b; }) : cur.checklist,
      at: new Date().toISOString(),
      day: dateKey(),
      done: typeof patch.done === "boolean" ? patch.done : cur.done
    };
    st.gaebbyeo[subjectId] = next;
    touchDay();
    save();
    return next;
  }

  function gaebbyeoCount() {
    var g = get().gaebbyeo;
    return Object.keys(g).filter(function (k) { return g[k] && g[k].done; }).length;
  }

  /* ---------- 과목별 통계 ---------- */
  /** pool: [{id, subject, unit, ...}] */
  function subjectStats(pool) {
    var st = get();
    var map = {};
    (pool || []).forEach(function (it) {
      var s = map[it.subject];
      if (!s) s = map[it.subject] = { total: 0, seen: 0, right: 0, wrong: 0, units: {} };
      s.total += 1;
      var r = st.items[it.id];
      if (r) {
        s.seen += 1;
        s.right += r.right;
        s.wrong += r.wrong;
      }
      if (!s.units[it.unit]) s.units[it.unit] = { total: 0, seen: 0 };
      s.units[it.unit].total += 1;
      if (r) s.units[it.unit].seen += 1;
    });
    Object.keys(map).forEach(function (k) {
      var s = map[k];
      var tries = s.right + s.wrong;
      s.score = tries ? Math.round((s.right / tries) * 100) : 0;
      s.progress = s.total ? Math.round((s.seen / s.total) * 100) : 0;
      s.tries = tries;
    });
    return map;
  }

  /* ---------- 약점 클리닉 (개념 스팟) ---------- */
  function clinicOf(spotId) {
    var c = get().clinic[spotId];
    if (!isObj(c)) return { done: false, tries: 0, at: null };
    return { done: !!c.done, tries: int(c.tries, 0), at: c.at };
  }

  function markClinic(spotId, done) {
    var st = get();
    if (!spotId) return null;
    var cur = clinicOf(spotId);
    var next = { done: done !== false, tries: cur.tries + 1, at: dateKey() };
    st.clinic[spotId] = next;
    if (next.done) {
      st.stars += 1;
      touchDay();
    }
    save();
    return next;
  }

  function clinicDoneCount() {
    var c = get().clinic;
    return Object.keys(c).filter(function (k) { return c[k] && c[k].done; }).length;
  }

  /* ---------- 오늘의 미션 시간표 ---------- */
  function missionGet() { return get().mission; }

  function missionSave(m) {
    var st = get();
    st.mission = m && isObj(m) ? m : null;
    save();
    return st.mission;
  }

  function missionStreak() {
    var st = get();
    var today = dateKey();
    if (st.missionStreak.last === today) return st.missionStreak;
    if (st.missionStreak.last && addDays(st.missionStreak.last, 1) === today) return { count: st.missionStreak.count, best: st.missionStreak.best, last: st.missionStreak.last };
    return { count: 0, best: st.missionStreak.best, last: st.missionStreak.last };
  }

  function missionMarkCard(cardId) {
    var st = get();
    var m = st.mission;
    if (!m || !Array.isArray(m.cards)) return null;
    var hit = null;
    m.cards.forEach(function (c) { if (c.id === cardId) hit = c; });
    if (!hit) return null;
    var first = !hit.done;
    if (first) {
      hit.done = true;
      st.stars += 1;
      touchDay();
      var all = m.cards.every(function (c) { return c.done; });
      if (all && !m.doneAt) {
        m.doneAt = dateKey();
        st.stars += 3;
        var today = dateKey();
        if (st.missionStreak.last === today) {
          /* 같은 날 다시 완료해도 streak은 한 번만 */
        } else if (st.missionStreak.last && addDays(st.missionStreak.last, 1) === today) {
          st.missionStreak.count += 1;
          st.missionStreak.last = today;
        } else {
          st.missionStreak.count = 1;
          st.missionStreak.last = today;
        }
        st.missionStreak.best = Math.max(st.missionStreak.best, st.missionStreak.count);
      }
    }
    save();
    return { card: hit, all: m.cards.every(function (c) { return c.done; }), first: first };
  }

  /* ---------- 시험대비 D-Day 챌린지 ---------- */
  function challengeGet() { return get().challenge; }

  function challengeSave(ch) {
    var st = get();
    st.challenge = ch && isObj(ch) ? ch : null;
    save();
    return st.challenge;
  }

  function challengeMarkConcept(unitKey) {
    var st = get();
    if (!st.challenge) return null;
    st.challenge.concepts = st.challenge.concepts || {};
    var first = !st.challenge.concepts[unitKey];
    st.challenge.concepts[unitKey] = true;
    if (first) st.stars += 2;
    save();
    return first;
  }

  function challengeMarkMaster(unitKey) {
    var st = get();
    if (!st.challenge) return null;
    st.challenge.masters = st.challenge.masters || {};
    var first = !st.challenge.masters[unitKey];
    st.challenge.masters[unitKey] = true;
    if (first) st.stars += 3;
    save();
    return first;
  }

  function challengeClear() {
    var st = get();
    st.challenge = null;
    save();
    return null;
  }

  function starsTotal() { return get().stars; }

  function addStars(n) {
    var st = get();
    st.stars += int(n, 0, 100);
    touchDay();
    save();
    return st.stars;
  }

  /* ---------- 플라토 독서토론논술 ---------- */
  function defaultPlatoRec() {
    return {
      read: [false, false, false],
      readData: { sum: "", stance: "", view: "", question: "", ev: [] },
      talk: { stage: 0, log: [], done: false },
      write: { brain: "", picked: [], intro: "", body: "", conclusion: "", essay: "" },
      report: null,
      done: false,
      at: null
    };
  }
  function normalizePlatoReport(r) {
    if (!isObj(r)) return null;
    var sc = isObj(r.scores) ? r.scores : {};
    var scores = {
      understand: int(sc.understand, 0, 25), logic: int(sc.logic, 0, 25),
      express: int(sc.express, 0, 25), critical: int(sc.critical, 0, 25)
    };
    return {
      total: int(r.total, 0, 100),
      scores: scores,
      level: typeof r.level === "string" ? r.level : "첫걸음 논술가",
      rubric: Array.isArray(r.rubric) ? r.rubric.filter(isObj).slice(0, 6).map(function (x) {
        return { id: typeof x.id === "string" ? x.id : "", ko: typeof x.ko === "string" ? x.ko : "", emoji: typeof x.emoji === "string" ? x.emoji : "", score: int(x.score, 0, 25), max: int(x.max, 1, 25), comment: typeof x.comment === "string" ? x.comment : "" };
      }) : [],
      strengths: Array.isArray(r.strengths) ? r.strengths.filter(function (x) { return typeof x === "string"; }).slice(0, 8) : [],
      improvements: Array.isArray(r.improvements) ? r.improvements.filter(function (x) { return typeof x === "string"; }).slice(0, 8) : [],
      words: int(r.words, 0), chars: int(r.chars, 0), sentences: int(r.sentences, 0),
      at: /^\d{4}-\d{2}-\d{2}$/.test(typeof r.at === "string" ? r.at : "") ? r.at : dateKey()
    };
  }
  function normalizePlato(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    Object.keys(raw).forEach(function (id) {
      var r = raw[id];
      if (!isObj(r) || !id) return;
      var d = defaultPlatoRec();
      var rec = d;
      rec.read = [0, 1, 2].map(function (i) { return !!(Array.isArray(r.read) && r.read[i]); });
      if (isObj(r.readData)) {
        rec.readData = {
          sum: typeof r.readData.sum === "string" ? r.readData.sum.slice(0, 1000) : "",
          stance: typeof r.readData.stance === "string" ? r.readData.stance.slice(0, 20) : "",
          view: typeof r.readData.view === "string" ? r.readData.view.slice(0, 1000) : "",
          question: typeof r.readData.question === "string" ? r.readData.question.slice(0, 300) : "",
          ev: Array.isArray(r.readData.ev) ? r.readData.ev.slice(0, 6).map(function (x) { return (typeof x === "number" && isFinite(x)) ? Math.floor(x) : null; }) : []
        };
      }
      if (isObj(r.talk)) {
        rec.talk = {
          stage: int(r.talk.stage, 0, 4),
          done: !!r.talk.done,
          log: Array.isArray(r.talk.log) ? r.talk.log.filter(isObj).slice(-24).map(function (m) {
            return { role: m.role === "me" ? "me" : "tutor", text: typeof m.text === "string" ? m.text.slice(0, 600) : "", stage: typeof m.stage === "string" ? m.stage : "fact" };
          }) : []
        };
      }
      if (isObj(r.write)) {
        rec.write = {
          brain: typeof r.write.brain === "string" ? r.write.brain.slice(0, 1000) : "",
          picked: Array.isArray(r.write.picked) ? r.write.picked.filter(function (x) { return typeof x === "string"; }).slice(0, 12) : [],
          intro: typeof r.write.intro === "string" ? r.write.intro.slice(0, 1000) : "",
          body: typeof r.write.body === "string" ? r.write.body.slice(0, 2000) : "",
          conclusion: typeof r.write.conclusion === "string" ? r.write.conclusion.slice(0, 1000) : "",
          essay: typeof r.write.essay === "string" ? r.write.essay.slice(0, 4000) : ""
        };
      }
      rec.report = normalizePlatoReport(r.report);
      rec.done = !!r.done && !!rec.report;
      rec.at = /^\d{4}-\d{2}-\d{2}$/.test(typeof r.at === "string" ? r.at : "") ? r.at : null;
      out[id] = rec;
    });
    return out;
  }
  function platoGet(id) {
    var st = get();
    var key = String(id || "");
    if (!st.plato[key]) st.plato[key] = defaultPlatoRec();
    return st.plato[key];
  }
  function platoMarkRead(id, index) {
    var rec = platoGet(id);
    var i = int(index, 0, 2);
    rec.read[i] = true;
    save();
    return rec.read;
  }
  function platoSaveRead(id, patch) {
    var rec = platoGet(id);
    var p = patch || {};
    ["sum", "stance", "view", "question"].forEach(function (k) {
      if (typeof p[k] === "string") rec.readData[k] = p[k].slice(0, 1000);
    });
    if (Array.isArray(p.ev)) rec.readData.ev = p.ev.slice(0, 6);
    save();
    return rec.readData;
  }
  function platoSaveTalk(id, patch) {
    var rec = platoGet(id);
    var p = patch || {};
    if (typeof p.stage === "number") rec.talk.stage = int(p.stage, 0, 4);
    if (typeof p.done === "boolean") rec.talk.done = p.done;
    if (Array.isArray(p.log)) rec.talk.log = p.log.slice(-24);
    save();
    return rec.talk;
  }
  function platoSaveWrite(id, patch) {
    var rec = platoGet(id);
    var p = patch || {};
    ["brain", "intro", "body", "conclusion", "essay"].forEach(function (k) {
      if (typeof p[k] === "string") rec.write[k] = p[k].slice(0, 4000);
    });
    if (Array.isArray(p.picked)) rec.write.picked = p.picked.filter(function (x) { return typeof x === "string"; }).slice(0, 12);
    save();
    return rec.write;
  }
  function platoSaveReport(id, report) {
    var rec = platoGet(id);
    var r = normalizePlatoReport(report);
    if (!r) return null;
    if (!rec.report || r.total >= rec.report.total) rec.report = r;
    rec.done = true;
    rec.at = r.at;
    save();
    return rec.report;
  }
  function platoDoneCount() {
    var p = get().plato;
    return Object.keys(p).filter(function (k) { return p[k] && p[k].done; }).length;
  }
  function platoReports() {
    var p = get().plato;
    var out = [];
    Object.keys(p).forEach(function (k) {
      if (p[k] && p[k].report) out.push({ textId: k, report: p[k].report });
    });
    out.sort(function (a, b) { return String(b.report.at).localeCompare(String(a.report.at)); });
    return out;
  }

  /* ---------- 클래스데이 전과목 팩 (쌍둥이·백지·독서실) ---------- */
  function classdayGet() { return get().classday; }

  function classdayBlankGet(sheetId) {
    var b = get().classday.blanks[sheetId];
    return isObj(b) ? b : null;
  }

  function classdayBlankSave(sheetId, result) {
    if (!sheetId || !result) return null;
    var st = get();
    var cd = st.classday;
    var cur = isObj(cd.blanks[sheetId]) ? cd.blanks[sheetId] : { best: 0, last: 0, tries: 0 };
    var score = int(result.score, 0, 100);
    var next = {
      best: Math.max(int(cur.best, 0, 100), score), last: score, tries: int(cur.tries, 0) + 1,
      matched: int(result.matchedCount, 0, 50), total: int(result.total, 0, 50),
      missed: Array.isArray(result.missed) ? result.missed.filter(function (x) { return typeof x === "string"; }).slice(0, 30) : [],
      at: dateKey()
    };
    cd.blanks[sheetId] = next;
    touchDay();
    save();
    return next;
  }

  function classdayTwinAdd(rec) {
    if (!rec) return null;
    var cd = get().classday;
    var e = {
      at: dateKey(), sourceId: String(rec.sourceId || ""), subject: String(rec.subject || ""),
      kind: rec.kind === "similar" ? "similar" : "twin", tag: String(rec.tag || "개념"), ok: !!rec.ok
    };
    cd.twinLog.push(e);
    if (cd.twinLog.length > 300) cd.twinLog = cd.twinLog.slice(-300);
    touchDay();
    save();
    return e;
  }

  function classdayTwinStats() {
    var cd = get().classday;
    var out = { tries: 0, right: 0, acc: 0, bySubject: {} };
    (cd.twinLog || []).forEach(function (t) {
      out.tries += 1;
      if (t.ok) out.right += 1;
      var s = out.bySubject[t.subject] || (out.bySubject[t.subject] = { tries: 0, right: 0, acc: 0 });
      s.tries += 1;
      if (t.ok) s.right += 1;
    });
    out.acc = out.tries ? Math.round((out.right / out.tries) * 100) : 0;
    Object.keys(out.bySubject).forEach(function (k) {
      var s = out.bySubject[k];
      s.acc = s.tries ? Math.round((s.right / s.tries) * 100) : 0;
    });
    return out;
  }

  function classdayStudyAdd(session) {
    if (!session) return null;
    var cd = get().classday;
    var e = {
      date: typeof session.date === "string" ? session.date : dateKey(),
      subject: String(session.subject || "kor"),
      goalMin: int(session.goalMin, 0, 600), minutes: int(session.minutes, 0, 600),
      completed: !!session.completed,
      startedAt: typeof session.startedAt === "number" ? session.startedAt : null,
      endedAt: typeof session.endedAt === "number" ? session.endedAt : null
    };
    cd.study.push(e);
    if (cd.study.length > 200) cd.study = cd.study.slice(-200);
    touchDay();
    save();
    return e;
  }

  function classdayStudySummary() {
    var cd = get().classday;
    var today = dateKey();
    var weekStart = addDays(today, -6);
    var out = { todayMin: 0, weekMin: 0, totalMin: 0, count: 0, bySubject: {}, days: {}, streakDays: 0 };
    (cd.study || []).forEach(function (x) {
      var m = x.minutes || 0;
      out.totalMin += m;
      out.count += 1;
      out.bySubject[x.subject] = (out.bySubject[x.subject] || 0) + m;
      out.days[x.date] = (out.days[x.date] || 0) + m;
      if (x.date === today) out.todayMin += m;
      if (x.date >= weekStart && x.date <= today) out.weekMin += m;
    });
    var streak = 0;
    var d = today;
    for (var i = 0; i < 400; i++) {
      if (out.days[d]) { streak += 1; d = addDays(d, -1); } else break;
    }
    out.streakDays = streak;
    return out;
  }

  function classdayMissionGet(date) {
    var k = date || dateKey();
    var m = get().classday.missions[k];
    return isObj(m) ? m : {};
  }

  function classdayMissionSet(key, on, date) {
    if (!key) return null;
    var cd = get().classday;
    var k = date || dateKey();
    if (!isObj(cd.missions[k])) cd.missions[k] = {};
    if (on === false) delete cd.missions[k][key];
    else cd.missions[k][key] = true;
    save();
    return cd.missions[k];
  }

  function classdayMissionToggle(key, date) {
    return classdayMissionSet(key, !classdayMissionGet(date)[key], date);
  }

  function classdaySaveReport(report) {
    if (!report || typeof report.summaryLine !== "string") return null;
    var cd = get().classday;
    cd.report = report;
    cd.reports = (cd.reports || []).concat([{
      date: report.date, generatedAt: report.generatedAt, summaryLine: report.summaryLine,
      totals: report.totals || {}, week: report.week || {}
    }]).slice(-10);
    save();
    return report;
  }

  /* ---------- v4 통합 팩 (라스북 · 구몬식 주관식 · 말뼈사전 · 메타인지 핀셋 코치) ---------- */
  function v4Get() { return get().v4; }

  /* 라스북 */
  function v4LasIsRead(id) { return !!get().v4.lasbook.read[id]; }
  function v4LasRead(id) {
    if (!id) return { first: false, count: 0 };
    var lb = get().v4.lasbook;
    var first = !lb.read[id];
    if (first) { lb.read[id] = dateKey(); addXp(3); } else save();
    return { first: first, count: Object.keys(lb.read).length };
  }
  function v4LasLang(lang) {
    var lb = get().v4.lasbook;
    if (lang === "ko" || lang === "en") { lb.lang = lang; save(); }
    return lb.lang;
  }
  function v4LasStamps() { return get().v4.lasbook.stamps.slice(); }
  function v4LasStamp(date) {
    var lb = get().v4.lasbook;
    var d = validDateKey(date) ? date : dateKey();
    var added = false;
    if (lb.stamps.indexOf(d) < 0) { lb.stamps.push(d); lb.stamps.sort(); lb.stamps = lb.stamps.slice(-90); added = true; }
    if (added) addStars(1); else save();
    return { added: added, stamps: lb.stamps.slice() };
  }
  function v4LasStreak() {
    var lb = get().v4.lasbook;
    var set = {};
    lb.stamps.forEach(function (d) { set[d] = true; });
    var today = dateKey();
    var d = set[today] ? today : addDays(today, -1);
    var count = 0;
    while (set[d] && count < 400) { count += 1; d = addDays(d, -1); }
    var best = 0, run = 0, prev = null;
    lb.stamps.slice().sort().forEach(function (x) {
      if (prev && addDays(prev, 1) === x) run += 1; else run = 1;
      prev = x;
      if (run > best) best = run;
    });
    best = Math.max(best, count);
    return { count: count, best: best, achieved: best >= 7 };
  }
  function v4LasThought(date) {
    var d = validDateKey(date) ? date : dateKey();
    var lb = get().v4.lasbook;
    for (var i = lb.thoughts.length - 1; i >= 0; i--) if (lb.thoughts[i].date === d) return lb.thoughts[i];
    return null;
  }
  function v4LasThoughtSave(date, text, letterId) {
    var lb = get().v4.lasbook;
    var d = validDateKey(date) ? date : dateKey();
    var t = String(text || "").trim().slice(0, 300);
    if (!t) return null;
    var hit = null;
    for (var i = lb.thoughts.length - 1; i >= 0; i--) if (lb.thoughts[i].date === d) { hit = lb.thoughts[i]; break; }
    var first = !hit;
    if (hit) { hit.text = t; if (letterId) hit.letterId = letterId; }
    else {
      hit = { date: d, text: t, letterId: letterId || "" };
      lb.thoughts.push(hit);
      if (lb.thoughts.length > 60) lb.thoughts = lb.thoughts.slice(-60);
    }
    var stamped = false;
    if (lb.stamps.indexOf(d) < 0) { lb.stamps.push(d); lb.stamps.sort(); lb.stamps = lb.stamps.slice(-90); stamped = true; }
    if (first) { addXp(4); addStars(1); } else save();
    return { entry: hit, first: first, stamped: stamped };
  }
  function v4LasTimerAdd(minutes, date, letterId) {
    var lb = get().v4.lasbook;
    var m = int(minutes, 0, 120);
    if (m <= 0) return null;
    var d = validDateKey(date) ? date : dateKey();
    var e = { date: d, minutes: m, letterId: letterId || "" };
    lb.readLog.push(e);
    if (lb.readLog.length > 200) lb.readLog = lb.readLog.slice(-200);
    var stamped = false;
    if (lb.stamps.indexOf(d) < 0) { lb.stamps.push(d); lb.stamps.sort(); lb.stamps = lb.stamps.slice(-90); stamped = true; }
    addXp(3 + Math.min(7, Math.round(m / 2)));
    if (stamped) addStars(1);
    return e;
  }
  function v4LasReadMinutes(date) {
    var d = validDateKey(date) ? date : dateKey();
    var sum = 0;
    get().v4.lasbook.readLog.forEach(function (x) { if (x.date === d) sum += x.minutes; });
    return sum;
  }
  function v4LasSummary() {
    var lb = get().v4.lasbook;
    var st = v4LasStreak();
    var today = dateKey();
    var weekFrom = addDays(today, -6);
    var weekMin = 0, totalMin = 0;
    lb.readLog.forEach(function (x) { totalMin += x.minutes; if (x.date >= weekFrom) weekMin += x.minutes; });
    return {
      readCount: Object.keys(lb.read).length, stamps: lb.stamps.length,
      streak: st.count, best: st.best, achieved: st.achieved,
      todayMin: v4LasReadMinutes(today), weekMin: weekMin, totalMin: totalMin,
      thoughts: lb.thoughts.length, thoughtToday: !!v4LasThought(today)
    };
  }

  /* 생각 카드 */
  function v4ThinkGet(id) {
    var r = get().v4.thinking.done[id];
    return isObj(r) ? r : { at: null, score: 0, obs: "", question: "", done: false };
  }
  function v4ThinkSave(id, patch) {
    if (!id) return null;
    var cur = v4ThinkGet(id);
    var p = patch || {};
    var next = {
      at: new Date().toISOString(),
      score: typeof p.score === "number" ? int(p.score, 0, 100) : cur.score,
      obs: typeof p.obs === "string" ? p.obs.slice(0, 300) : cur.obs,
      question: typeof p.question === "string" ? p.question.slice(0, 300) : cur.question,
      done: typeof p.done === "boolean" ? p.done : cur.done
    };
    get().v4.thinking.done[id] = next;
    if (next.done && !cur.done) { addXp(6); addStars(1); } else save();
    return next;
  }
  function v4ThinkDoneCount() {
    var d = get().v4.thinking.done;
    return Object.keys(d).filter(function (k) { return d[k] && d[k].done; }).length;
  }

  /* 구몬식 스몰 스텝 */
  function v4GumonGet(setId) {
    var r = get().v4.gumon.sets[setId];
    return isObj(r) ? r : { best: 0, last: 0, tries: 0, corrected: 0, total: 0, firstWrong: 0, at: null, done: false };
  }
  function v4GumonSave(setId, result) {
    if (!setId || !isObj(result)) return null;
    var sets = get().v4.gumon.sets;
    var cur = v4GumonGet(setId);
    var score = int(result.score, 0, 100);
    var next = {
      best: Math.max(cur.best, score), last: score, tries: cur.tries + 1,
      corrected: int(result.corrected, 0, 60), total: int(result.total, 0, 30), firstWrong: int(result.firstWrong, 0, 30),
      at: dateKey(), done: !!result.done
    };
    sets[setId] = next;
    if (next.done) { addXp(8 + Math.round(score / 10)); addStars(1); } else save();
    return next;
  }
  function v4GumonDoneCount() {
    var s = get().v4.gumon.sets;
    return Object.keys(s).filter(function (k) { return s[k] && s[k].done; }).length;
  }

  /* 말뼈사전 */
  function v4WordViewed(id) {
    if (!id) return;
    var w = get().v4.wordbook;
    w.viewed = [id].concat(w.viewed.filter(function (x) { return x !== id; })).slice(0, 30);
    save();
  }
  function v4WordViewedList() { return get().v4.wordbook.viewed.slice(); }

  /* 메타인지 핀셋 코치 */
  function v4MetaLog() { return get().v4.meta.log.slice(); }
  function v4MetaForItem(itemId) {
    var log = get().v4.meta.log;
    for (var i = log.length - 1; i >= 0; i--) if (log[i].itemId === itemId) return log[i];
    return null;
  }
  function v4MetaAdd(rec) {
    if (!rec || !rec.itemId || (rec.type !== "slip" && rec.type !== "unknown")) return null;
    var entry = {
      at: dateKey(), itemId: String(rec.itemId), subject: String(rec.subject || ""), unit: String(rec.unit || ""),
      unitTitle: String(rec.unitTitle || ""), spotId: String(rec.spotId || ""), type: rec.type
    };
    var log = get().v4.meta.log;
    var hit = -1;
    for (var i = log.length - 1; i >= 0; i--) if (log[i].itemId === entry.itemId) { hit = i; break; }
    if (hit >= 0) log[hit] = entry; else log.push(entry);
    if (log.length > 200) get().v4.meta.log = log.slice(-200);
    touchDay();
    save();
    return entry;
  }
  function v4MetaStats() {
    if (global.KingV4 && typeof global.KingV4.metaStats === "function") return global.KingV4.metaStats(get().v4.meta.log);
    return { total: 0, slip: 0, unknown: 0, slipRate: 0, unknownRate: 0, bySubject: {}, byUnit: {}, priority: [], recent: [] };
  }

  /* ---------- v5 라이브에듀 3종 (발문식 말하는 풀이 · 공부타입 · 셀프 점검 보드) ---------- */
  function liveduGet() { return get().livedu; }
  function lvSoGet(id) {
    var r = get().livedu.so[id];
    if (!r) return null;
    return { step: r.step, draft: r.draft.slice(), answers: r.answers.slice(), done: r.done, score: r.score, hints: r.hints, at: r.at };
  }
  function lvSoSave(id, patch) {
    if (!id || !patch) return null;
    var map = get().livedu.so;
    var cur = map[id] || { step: 1, draft: ["", "", ""], answers: ["", "", ""], done: false, score: 0, hints: 0, at: null };
    if (typeof patch.step === "number") cur.step = int(patch.step, 1, 3) || 1;
    if (Array.isArray(patch.draft)) cur.draft = [0, 1, 2].map(function (i) { return typeof patch.draft[i] === "string" ? patch.draft[i].slice(0, 600) : cur.draft[i]; });
    if (Array.isArray(patch.answers)) cur.answers = [0, 1, 2].map(function (i) { return typeof patch.answers[i] === "string" ? patch.answers[i].slice(0, 600) : cur.answers[i]; });
    if (typeof patch.hints === "number") cur.hints = int(patch.hints, 0, 9);
    if (typeof patch.done === "boolean") cur.done = patch.done;
    if (typeof patch.score === "number") cur.score = int(patch.score, 0, 100);
    if (patch.at === null || typeof patch.at === "string") cur.at = patch.at;
    map[id] = cur;
    save();
    return cur;
  }
  function lvSoDoneCount() {
    var m = get().livedu.so;
    return Object.keys(m).filter(function (k) { return m[k] && m[k].done; }).length;
  }
  function lvTypeGet() { return get().livedu.type; }
  function lvTypeSave(res) {
    if (!res || !res.type) return null;
    get().livedu.type = {
      type: String(res.type), secondary: String(res.secondary || ""),
      scores: isObj(res.scores) ? res.scores : {},
      answers: Array.isArray(res.answers) ? res.answers.slice(0, 12) : [],
      at: dateKey()
    };
    touchDay();
    save();
    return get().livedu.type;
  }
  function lvTypeClear() { get().livedu.type = null; save(); return null; }
  function lvRecordGet() { return get().livedu.record; }
  function lvRecordStage(stage) {
    if (stage === "elem" || stage === "mid" || stage === "high") { get().livedu.record.stage = stage; save(); }
    return get().livedu.record.stage;
  }
  function lvRecordToggle(stage, itemId) {
    var rec = get().livedu.record;
    if (!rec.items[stage] || !itemId) return false;
    var t = rec.items[stage];
    var custom = (t.custom || []).filter(function (c) { return c.id === itemId; })[0];
    if (custom) { custom.done = !custom.done; save(); return custom.done; }
    if (t.done[itemId]) delete t.done[itemId]; else t.done[itemId] = true;
    save();
    return !!t.done[itemId];
  }
  function lvRecordMemo(stage, itemId, text) {
    var rec = get().livedu.record;
    if (!rec.items[stage] || !itemId) return "";
    var t = rec.items[stage];
    var v = String(text == null ? "" : text).slice(0, 200);
    var custom = (t.custom || []).filter(function (c) { return c.id === itemId; })[0];
    if (custom) custom.memo = v;
    else if (v.trim()) t.memo[itemId] = v; else delete t.memo[itemId];
    save();
    return v;
  }
  function lvRecordAdd(stage, item) {
    var rec = get().livedu.record;
    if (!rec.items[stage] || !item || !String(item.title || "").trim()) return null;
    var t = rec.items[stage];
    var id = "rec-c-" + dateKey().replace(/-/g, "") + "-" + (t.custom.length + 1) + "-" + Math.floor(Math.random() * 900 + 100);
    var entry = {
      id: id, title: String(item.title).trim().slice(0, 120), subject: String(item.subject || "").trim().slice(0, 30),
      type: String(item.type || "활동"), memo: String(item.memo || "").trim().slice(0, 200), done: false, at: dateKey()
    };
    t.custom.push(entry);
    if (t.custom.length > 40) t.custom = t.custom.slice(-40);
    save();
    return entry;
  }
  function lvRecordRemove(stage, itemId) {
    var rec = get().livedu.record;
    if (!rec.items[stage]) return false;
    var t = rec.items[stage];
    var before = t.custom.length;
    t.custom = t.custom.filter(function (c) { return c.id !== itemId; });
    if (t.custom.length === before) return false;
    if (t.memo && t.memo[itemId]) delete t.memo[itemId];
    save();
    return true;
  }
  function lvRecordSummary() {
    if (global.KingLivedu && typeof global.KingLivedu.recordSummary === "function") return global.KingLivedu.recordSummary(get().livedu.record);
    return { stages: {}, total: 0, done: 0, pct: 0, currentStage: get().livedu.record.stage };
  }

  function resetAll() {
    state = defaults();
    save();
    return state;
  }

  global.KingAcadStore = {
    KEY: KEY,
    load: load,
    get: get,
    save: save,
    dateKey: dateKey,
    addDays: addDays,
    addXp: addXp,
    todayXp: todayXp,
    streakInfo: streakInfo,
    recordItem: recordItem,
    itemRecord: itemRecord,
    wrongIds: wrongIds,
    markRead: markRead,
    isRead: isRead,
    saveKorScore: saveKorScore,
    saveExam: saveExam,
    exams: exams,
    latestExam: latestExam,
    gaebbyeoOf: gaebbyeoOf,
    saveGaebbyeo: saveGaebbyeo,
    gaebbyeoCount: gaebbyeoCount,
    clinicOf: clinicOf,
    markClinic: markClinic,
    clinicDoneCount: clinicDoneCount,
    missionGet: missionGet,
    missionSave: missionSave,
    missionStreak: missionStreak,
    missionMarkCard: missionMarkCard,
    challengeGet: challengeGet,
    challengeSave: challengeSave,
    challengeMarkConcept: challengeMarkConcept,
    challengeMarkMaster: challengeMarkMaster,
    challengeClear: challengeClear,
    starsTotal: starsTotal,
    addStars: addStars,
    subjectStats: subjectStats,
    platoGet: platoGet,
    platoMarkRead: platoMarkRead,
    platoSaveRead: platoSaveRead,
    platoSaveTalk: platoSaveTalk,
    platoSaveWrite: platoSaveWrite,
    platoSaveReport: platoSaveReport,
    platoDoneCount: platoDoneCount,
    platoReports: platoReports,
    classdayGet: classdayGet,
    classdayBlankGet: classdayBlankGet,
    classdayBlankSave: classdayBlankSave,
    classdayTwinAdd: classdayTwinAdd,
    classdayTwinStats: classdayTwinStats,
    classdayStudyAdd: classdayStudyAdd,
    classdayStudySummary: classdayStudySummary,
    classdayMissionGet: classdayMissionGet,
    classdayMissionSet: classdayMissionSet,
    classdayMissionToggle: classdayMissionToggle,
    classdaySaveReport: classdaySaveReport,
    v4Get: v4Get,
    v4LasIsRead: v4LasIsRead,
    v4LasRead: v4LasRead,
    v4LasLang: v4LasLang,
    v4LasStamps: v4LasStamps,
    v4LasStamp: v4LasStamp,
    v4LasStreak: v4LasStreak,
    v4LasThought: v4LasThought,
    v4LasThoughtSave: v4LasThoughtSave,
    v4LasTimerAdd: v4LasTimerAdd,
    v4LasReadMinutes: v4LasReadMinutes,
    v4LasSummary: v4LasSummary,
    v4ThinkGet: v4ThinkGet,
    v4ThinkSave: v4ThinkSave,
    v4ThinkDoneCount: v4ThinkDoneCount,
    v4GumonGet: v4GumonGet,
    v4GumonSave: v4GumonSave,
    v4GumonDoneCount: v4GumonDoneCount,
    v4WordViewed: v4WordViewed,
    v4WordViewedList: v4WordViewedList,
    v4MetaLog: v4MetaLog,
    v4MetaForItem: v4MetaForItem,
    v4MetaAdd: v4MetaAdd,
    v4MetaStats: v4MetaStats,
    liveduGet: liveduGet,
    lvSoGet: lvSoGet,
    lvSoSave: lvSoSave,
    lvSoDoneCount: lvSoDoneCount,
    lvTypeGet: lvTypeGet,
    lvTypeSave: lvTypeSave,
    lvTypeClear: lvTypeClear,
    lvRecordGet: lvRecordGet,
    lvRecordStage: lvRecordStage,
    lvRecordToggle: lvRecordToggle,
    lvRecordMemo: lvRecordMemo,
    lvRecordAdd: lvRecordAdd,
    lvRecordRemove: lvRecordRemove,
    lvRecordSummary: lvRecordSummary,
    resetAll: resetAll,
    ACAD: ACAD
  };
})(typeof window !== "undefined" ? window : this);
