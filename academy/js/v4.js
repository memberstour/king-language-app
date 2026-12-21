/* 킹아카데미 v4 통합 팩 로직 (DOM에 의존하지 않음)
 *  - 라스북: 원리 편지 · 4단계 생각 카드 · 777 독서챌린지
 *  - 구몬식: 스몰 스텝 세트 · 주관식 채점 · 데일리 코치
 *  - 온리원: 말뼈사전 검색/연동 · 메타인지 실수/진짜 모름 통계
 */
(function (global) {
  "use strict";

  function ACAD() { return global.KING_ACADEMY || {}; }
  function V4() { return (ACAD().v4) || {}; }

  /* ---------------- 라스북 ---------------- */
  function letters() { return (V4().lasbook && V4().lasbook.letters) || []; }
  function letterById(id) {
    var list = letters();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function thinking() { return (V4().lasbook && V4().lasbook.thinking) || []; }
  function thinkById(id) {
    var list = thinking();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function readingMin() { return (V4().lasbook && V4().lasbook.readingMin) || 7; }
  function letterText(letter, lang) {
    if (!letter) return "";
    var L = lang === "en" ? letter.en : letter.ko;
    var parts = [L.title, L.hook].concat(L.body || []);
    return parts.join(" ");
  }
  function letterOfDay(dateKey) {
    var list = letters();
    if (!list.length) return null;
    var s = String(dateKey || "");
    var n = 0;
    for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 9973;
    return list[n % list.length];
  }
  function nextLetter(readMap) {
    var list = letters();
    for (var i = 0; i < list.length; i++) if (!(readMap && readMap[list[i].id])) return list[i];
    return list[0] || null;
  }
  /** 날짜별 도장판(최근 7일) – stamped(dateKey) */
  function stampBoard(dateKey, addDays, stamps) {
    var set = {};
    (stamps || []).forEach(function (d) { set[d] = true; });
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var key = addDays(dateKey, -i);
      out.push({ date: key, label: key.slice(5).replace("-", "/"), today: i === 0, stamped: !!set[key] });
    }
    return out;
  }
  function streakFromDates(stamps, dateKey, addDays) {
    var set = {};
    (stamps || []).slice().sort().forEach(function (d) { set[d] = true; });
    var count = 0;
    var d = set[dateKey] ? dateKey : addDays(dateKey, -1);
    while (set[d] && count < 400) { count += 1; d = addDays(d, -1); }
    var best = 0, run = 0, prev = null;
    (stamps || []).slice().sort().forEach(function (x) {
      if (prev && addDays(prev, 1) === x) run += 1; else run = 1;
      prev = x;
      if (run > best) best = run;
    });
    return { count: count, best: Math.max(best, count), achieved: best >= 7 || count >= 7 };
  }

  /* ---------------- 구몬식 스몰 스텝 ---------------- */
  function sets() { var g = V4().gumon; return (g && g.sets) || []; }
  function setById(id) {
    var list = sets();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function setItems(set) {
    if (!set) return [];
    var out = [];
    (set.a.items || []).forEach(function (it, i) { out.push({ item: it, side: "a", sideTitle: set.a.title, index: i }); });
    (set.b.items || []).forEach(function (it, i) { out.push({ item: it, side: "b", sideTitle: set.b.title, index: i }); });
    return out;
  }
  function setByIdWithItems(id) {
    var s = setById(id);
    return s ? { set: s, items: setItems(s) } : null;
  }
  function normAnswer(s) {
    return String(s == null ? "" : s)
      .trim()
      .toLowerCase()
      .replace(/[\s,]/g, "")
      .replace(/[.。]+$/g, "")
      .replace(/[’']/g, "");
  }
  function gradeItem(item, input) {
    if (!item) return false;
    var raw = String(input == null ? "" : input).trim();
    if (!raw) return false;
    var n = normAnswer(raw);
    var list = [item.answer].concat(item.accept || []);
    for (var i = 0; i < list.length; i++) {
      if (normAnswer(list[i]) === n) return true;
    }
    return false;
  }
  function coachFor(res, subject) {
    var C = (V4().gumon && V4().gumon.coach) || {};
    var key = !res ? "hard" : (res.firstWrong === 0 ? "perfect" : (res.score >= 60 ? "fixed" : "hard"));
    var arr = C[key] || ["오늘도 스스로 끝까지 해 냈어요!"];
    var idx = ((res && res.total) || 0) % arr.length;
    var line = arr[idx];
    var tips = {
      math: "수학 팁: 답이 틀리면 문제의 숫자를 다시 옮겨 적고 한 줄씩 계산해 보세요.",
      kor: "국어 팁: 낱말이 헷갈리면 소리 내어 읽고, 받침과 띄어쓰기를 짚어 보세요.",
      eng: "영어 팁:철자를 한 글자씩 소리 내어 말한 뒤 써 보면 기억에 잘 남아요.",
      hanja: "한자 팁: 글자의 뜻과 소리를 함께 외우면 한자어 어휘가 저절로 늘어요."
    };
    if (tips[subject]) line += " " + tips[subject];
    return { key: key, line: line };
  }

  /* ---------------- 말뼈사전 ---------------- */
  function entries() { var w = V4().wordbook; return (w && w.entries) || []; }
  function entryById(id) {
    var list = entries();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function filterWords(subject, query) {
    var q = String(query || "").trim().toLowerCase();
    return entries().filter(function (e) {
      if (subject && subject !== "all" && e.subject !== subject) return false;
      if (!q) return true;
      var hay = [e.word, e.hanja, e.meaning, e.example, e.hint].join(" ").toLowerCase();
      if (hay.indexOf(q) >= 0) return true;
      return (e.parts || []).some(function (p) { return (String(p[0]) + String(p[1]) + String(p[2])).toLowerCase().indexOf(q) >= 0; });
    });
  }
  /** 글 안에 들어 있는 말뼈사전 낱말 찾기 (긴 낱말 우선, 최대 limit개) */
  function matchWords(text, limit) {
    var t = String(text || "");
    if (!t) return [];
    var hits = entries().filter(function (e) {
      var kw = e.quizKeyword || e.word;
      return kw && t.indexOf(kw) >= 0;
    });
    hits.sort(function (a, b) { return String(b.quizKeyword || b.word).length - String(a.quizKeyword || a.word).length; });
    return hits.slice(0, limit || 3);
  }
  /** 사전 낱말과 관련된 문제 (없으면 같은 과목 확인 문제) */
  function wordQuizItems(entry, pool, limit) {
    if (!entry) return [];
    var list = pool || [];
    var kw = entry.quizKeyword || entry.word;
    var direct = list.filter(function (it) {
      var hay = [it.q, it.why, it.unitTitle, it.material].join(" ");
      return hay.indexOf(kw) >= 0;
    });
    if (!direct.length) {
      direct = list.filter(function (it) { return it.subject === entry.subject; });
    } else {
      direct.sort(function (a, b) {
        var sa = a.subject === entry.subject ? 0 : 1;
        var sb = b.subject === entry.subject ? 0 : 1;
        return sa - sb;
      });
    }
    return direct.slice(0, limit || 5);
  }

  /* ---------------- 메타인지 핀셋 통계 ---------------- */
  function metaTypes() { return (V4().meta && V4().meta.types) || []; }
  function metaTypeOf(id) {
    var list = metaTypes();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function metaStats(log) {
    var out = { total: 0, slip: 0, unknown: 0, slipRate: 0, unknownRate: 0, bySubject: {}, byUnit: {}, priority: [], recent: [] };
    (log || []).forEach(function (r) {
      if (!r || (r.type !== "slip" && r.type !== "unknown")) return;
      out.total += 1;
      if (r.type === "slip") out.slip += 1; else out.unknown += 1;
      var s = out.bySubject[r.subject] || (out.bySubject[r.subject] = { total: 0, slip: 0, unknown: 0 });
      s.total += 1; s[r.type] += 1;
      var uk = String(r.subject || "") + "|" + String(r.unit || "");
      var u = out.byUnit[uk] || (out.byUnit[uk] = { key: uk, subject: r.subject, unit: r.unit, unitTitle: r.unitTitle || r.unit, spotId: r.spotId || null, total: 0, slip: 0, unknown: 0, score: 0 });
      u.total += 1; u[r.type] += 1;
      if (r.spotId) u.spotId = r.spotId;
      out.recent.push(r);
    });
    out.slipRate = out.total ? Math.round((out.slip / out.total) * 100) : 0;
    out.unknownRate = out.total ? Math.round((out.unknown / out.total) * 100) : 0;
    Object.keys(out.byUnit).forEach(function (k) {
      var u = out.byUnit[k];
      u.score = u.unknown * 3 + u.slip;
      out.priority.push(u);
    });
    out.priority.sort(function (a, b) { return b.score - a.score || b.unknown - a.unknown || b.total - a.total; });
    out.recent = out.recent.slice().reverse();
    return out;
  }

  global.KingV4 = {
    letters: letters,
    letterById: letterById,
    thinking: thinking,
    thinkById: thinkById,
    readingMin: readingMin,
    letterText: letterText,
    letterOfDay: letterOfDay,
    nextLetter: nextLetter,
    stampBoard: stampBoard,
    streakFromDates: streakFromDates,
    sets: sets,
    setById: setById,
    setItems: setItems,
    setByIdWithItems: setByIdWithItems,
    normAnswer: normAnswer,
    gradeItem: gradeItem,
    coachFor: coachFor,
    entries: entries,
    entryById: entryById,
    filterWords: filterWords,
    matchWords: matchWords,
    wordQuizItems: wordQuizItems,
    metaTypes: metaTypes,
    metaTypeOf: metaTypeOf,
    metaStats: metaStats
  };
})(typeof window !== "undefined" ? window : this);
