/* 킹링고 — 평일 과제 · 목표 트랙 · 5영역 진단 (순수 로직)
 * 월~금만 과제가 나오고, 주말은 스트릭·챌린지 계산에서 건너뜁니다.
 * DOM에 의존하지 않아 그대로 시험할 수 있습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  var TASKS = [
    { id: "chain", title: "사슬 문장 잇기 1세트", sub: "짧은 문장에 꼬리를 붙여 길게 말해요", emoji: "🔗", xp: 10 },
    { id: "words", title: "오늘의 단어 5개 보기", sub: "뜻을 가리고 소리 내어 읽어요", emoji: "📚", xp: 5 },
    { id: "speak", title: "발음·스피킹 미션 1회", sub: "발음 특강·쉐도잉·실전 미션 중 하나", emoji: "🎤", xp: 5 }
  ];

  var WEEKDAY_NAMES = ["월", "화", "수", "목", "금", "토", "일"];

  var override = null;

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function today() {
    return override || C.dateKey();
  }

  function setToday(key) { override = key || null; }

  function weekdayIndex(key) {
    // 월=0 … 일=6
    var d = C.parseKey(key || today());
    return (d.getDay() + 6) % 7;
  }

  function isWeekend(key) {
    return weekdayIndex(key) >= 5;
  }

  function isWeekday(key) {
    return !isWeekend(key);
  }

  /** 그 주 월요일 */
  function weekStart(key) {
    var k = key || today();
    return C.addDays(k, -weekdayIndex(k));
  }

  function weekKeys(key) {
    var start = weekStart(key);
    var out = [];
    for (var i = 0; i < 7; i++) out.push(C.addDays(start, i));
    return out;
  }

  function weekdayKeys(key) {
    return weekKeys(key).slice(0, 5);
  }

  function prevWeekday(key) {
    var k = C.addDays(key, -1);
    var guard = 0;
    while (isWeekend(k) && guard < 10) { k = C.addDays(k, -1); guard += 1; }
    return k;
  }

  function dayRecord(dayMap, key) {
    var rec = dayMap && dayMap[key];
    return rec && typeof rec === "object" ? rec : {};
  }

  function tasksDone(dayMap, key) {
    var rec = dayRecord(dayMap, key);
    return TASKS.filter(function (t) { return !!rec[t.id]; }).length;
  }

  function allDone(dayMap, key) {
    return tasksDone(dayMap, key) === TASKS.length;
  }

  function tasksFor(dayMap, key) {
    var rec = dayRecord(dayMap, key);
    return TASKS.map(function (t) {
      return {
        id: t.id, title: t.title, sub: t.sub, emoji: t.emoji, xp: t.xp,
        done: !!rec[t.id]
      };
    });
  }

  /** 평일 기준 연속 달성. 오늘이 아직 안 끝났으면 어제(직전 평일)부터 셉니다. */
  function missionStreak(dayMap, key) {
    var k = key || today();
    var count = 0;
    if (isWeekend(k)) k = prevWeekday(k);
    if (!allDone(dayMap, k)) k = prevWeekday(k);
    var guard = 0;
    while (guard < 400 && allDone(dayMap, k)) {
      count += 1;
      k = prevWeekday(k);
      guard += 1;
    }
    return count;
  }

  function weekStamp(dayMap, key) {
    var k = key || today();
    var keys = weekKeys(k);
    return keys.map(function (dayKey, i) {
      return {
        key: dayKey,
        label: WEEKDAY_NAMES[i],
        weekday: i < 5,
        done: i < 5 && allDone(dayMap, dayKey),
        isToday: dayKey === k,
        weekend: i >= 5
      };
    });
  }

  /** 챌린지: 시작일부터 오늘까지 평일 중 3과제를 모두 끝낸 날 수 */
  function challengeProgress(dayMap, challenge, key) {
    if (!challenge || !challenge.start || !challenge.target) return null;
    var end = key || today();
    var done = 0;
    var k = challenge.start;
    var guard = 0;
    while (k <= end && guard < 500) {
      if (isWeekday(k) && allDone(dayMap, k)) done += 1;
      k = C.addDays(k, 1);
      guard += 1;
    }
    done = Math.min(done, challenge.target);
    return {
      target: challenge.target,
      start: challenge.start,
      done: done,
      left: Math.max(0, challenge.target - done),
      pct: C.percent(done, challenge.target)
    };
  }

  function weekStartForChallenge() {
    return weekStart(today());
  }

  /* ---------- 5영역 진단 ---------- */
  function countMastered(state, lang) {
    var prefix = lang + "-";
    return Object.keys(state.mastered || {}).filter(function (k) {
      return k.indexOf(prefix) === 0 && state.mastered[k];
    }).length;
  }

  function countSpeakUnits(state, course) {
    var n = 0;
    course.units.forEach(function (u) {
      var p = state.progress && state.progress[u.id];
      if (p && p["4"] && p["4"].done) n += 1;
    });
    return n;
  }

  function chainStats(state, lang) {
    var sets = (global.KING_CHAIN ? global.KING_CHAIN.byLang(lang) : []);
    var total = sets.length * 3;
    var done = 0;
    sets.forEach(function (s) {
      var rec = state.chain && state.chain[s.id];
      if (rec && rec.done) done += Math.max(1, Math.min(3, Number(rec.stages) || 3));
    });
    return { sets: sets.length, total: total, done: done };
  }

  function examAverage(state, course) {
    var sum = 0;
    var n = 0;
    course.units.forEach(function (u) {
      var r = state.exams && state.exams[u.id];
      if (r && r.tries > 0) { sum += Number(r.best) || 0; n += 1; }
    });
    return n ? Math.round(sum / n) : 0;
  }

  function pronAverage(state, lang) {
    var drills = (global.KING_PRON ? global.KING_PRON.byLang(lang) : []);
    var sum = 0;
    var n = 0;
    drills.forEach(function (d) {
      var r = state.pron && state.pron[d.id];
      if (r && r.tries > 0) { sum += Number(r.best) || 0; n += 1; }
    });
    return { avg: n ? Math.round(sum / n) : 0, tried: n, total: drills.length };
  }

  function dictAverage(state, lang) {
    var items = (global.KING_DICTATION ? global.KING_DICTATION.byLang(lang) : []);
    var sum = 0;
    var n = 0;
    items.forEach(function (d) {
      var r = state.dict && state.dict[d.id];
      if (r && r.tries > 0) { sum += Number(r.best) || 0; n += 1; }
    });
    return { avg: n ? Math.round(sum / n) : 0, tried: n, total: items.length };
  }

  function wordStats(state, lang) {
    var all = (global.KING_WORDS ? global.KING_WORDS.byLang(lang) : []);
    var mastered = 0;
    all.forEach(function (w) {
      if (state.words && state.words.mastered && state.words.mastered[w.id]) mastered += 1;
    });
    return { total: all.length, mastered: mastered };
  }

  /** 진도 탭의 5영역 리포트 */
  function report(state, lang) {
    var course = global.KING_DATA.courses[lang];
    var sentenceTotal = 0;
    course.units.forEach(function (u) { sentenceTotal += u.sentences.length; });
    var mastered = countMastered(state, lang);
    var speakUnits = countSpeakUnits(state, course);
    var shadow = state.shadow && typeof state.shadow.total === "number" ? state.shadow.total : 0;
    var chain = chainStats(state, lang);
    var exam = examAverage(state, course);
    var pron = pronAverage(state, lang);
    var dict = dictAverage(state, lang);
    var words = wordStats(state, lang);

    var speaking = C.clamp(Math.round((mastered / Math.max(1, sentenceTotal)) * 45 +
      Math.min(shadow, 10) * 3 + (speakUnits / Math.max(1, course.units.length)) * 25), 0, 100);
    var grammar = C.clamp(Math.round((chain.done / Math.max(1, chain.total)) * 60 + exam * 0.4), 0, 100);
    var listening = C.clamp(Math.round(exam * 0.4 + pron.avg * 0.3 + dict.avg * 0.3), 0, 100);
    var pronunciation = C.clamp(pron.avg, 0, 100);
    var vocabulary = C.clamp(Math.round((words.mastered / Math.max(1, words.total)) * 100), 0, 100);

    var areas = [
      {
        id: "speaking", name: "말하기", emoji: "🎤", score: speaking, action: "shadow",
        cta: "쉐도잉으로 말하기", sub: "외운 문장 " + mastered + "개 · 쉐도잉 " + shadow + "회"
      },
      {
        id: "grammar", name: "문법·문장확장", emoji: "🔗", score: grammar, action: "chain",
        cta: "사슬훈련 시작", sub: "사슬 " + chain.done + " / " + chain.total + "단계 · 평가 평균 " + exam + "점"
      },
      {
        id: "listening", name: "듣기", emoji: "🎧", score: listening, action: "soritune",
        cta: "소리튠으로 듣기 훈련", sub: "평가 " + exam + "점 · 발음 " + pron.avg + "점 · 딕테이션 " + dict.avg + "점"
      },
      {
        id: "pronunciation", name: "발음", emoji: "👄", score: pronunciation, action: "pron",
        cta: "발음 특강 열기", sub: "특강 " + pron.tried + " / " + pron.total + "개 · 평균 " + pron.avg + "점"
      },
      {
        id: "vocabulary", name: "어휘", emoji: "📚", score: vocabulary, action: "words",
        cta: "단어집 열기", sub: "외운 단어 " + words.mastered + " / " + words.total + "개"
      }
    ];

    var order = ["grammar", "vocabulary", "pronunciation", "listening", "speaking"];
    var weakest = areas[0];
    order.forEach(function (id) {
      var a = areas.filter(function (x) { return x.id === id; })[0];
      if (a && a.score < weakest.score) weakest = a;
    });

    return { areas: areas, weakest: weakest, average: Math.round(areas.reduce(function (s, a) { return s + a.score; }, 0) / areas.length) };
  }

  function challengeLabel(target) {
    return target === 100 ? "100일 챌린지" : "60일 챌린지";
  }

  /* ---------- 학습 플래너 · 오늘의 처방 ---------- */
  /* 5영역 점수에서 가장 약한 영역을 고르고, 그 영역에 맞는 훈련으로 안내합니다. */
  var RX_ACTION = {
    speaking: { action: "shadow", where: "쉐도잉", cta: "쉐도잉으로 바로 연습하기" },
    grammar: { action: "roleplay", where: "1:1 롤플레이", cta: "롤플레이로 바로 연습하기" },
    listening: { action: "ear", where: "음소 귀 구별", cta: "음소 귀 퀴즈로 바로 연습하기" },
    pronunciation: { action: "ear", where: "음소 귀 구별", cta: "음소 귀 퀴즈로 바로 연습하기" },
    vocabulary: { action: "sip", where: "간격 반복 복습", cta: "간격 반복 복습하기" }
  };

  function sipDueCount(state, now) {
    var t = typeof now === "number" && isFinite(now) ? now : Date.now();
    var items = (state && state.sip && state.sip.items) || {};
    var n = 0;
    Object.keys(items).forEach(function (k) {
      var w = items[k];
      if (w && Number(w.nextReviewAt) <= t) n += 1;
    });
    return n;
  }

  function findSentenceById(lang, id) {
    var course = global.KING_DATA && global.KING_DATA.courses ? global.KING_DATA.courses[lang] : null;
    if (!course || !id) return null;
    var hit = null;
    course.units.forEach(function (u) {
      u.sentences.forEach(function (s) { if (s.id === id) hit = s; });
    });
    return hit;
  }

  function recentWrong(state, lang) {
    var wrong = (state && state.wrong) || {};
    var list = Object.keys(wrong).map(function (k) { return wrong[k]; }).filter(function (w) {
      return w && (!lang || w.lang === lang);
    }).sort(function (a, b) {
      return String(b.at || "").localeCompare(String(a.at || ""));
    });
    var top = list[0];
    if (!top) return null;
    var s = findSentenceById(top.lang || lang, top.sentenceId);
    return {
      sentenceId: top.sentenceId,
      text: s ? s.text : "",
      ko: s ? s.ko : "",
      count: top.count || 1,
      at: top.at || null
    };
  }

  /** 홈의 「오늘의 플래너 처방」 카드에 쓰는 값 */
  function prescribe(state, lang, now) {
    var rep = report(state, lang);
    var weak = rep.weakest;
    var plan = RX_ACTION[weak.id] || RX_ACTION.speaking;
    var due = sipDueCount(state, now);
    var action = plan.action;
    var where = plan.where;
    var cta = plan.cta;
    if (weak.id === "vocabulary" && !due) {
      action = "words";
      where = "단어집";
      cta = "단어집으로 바로 연습하기";
    }
    var corrections = ((state && state.roleplay && state.roleplay.corrected) || []).slice(0, 3);
    var latest = corrections[0] || null;
    var wrong = recentWrong(state, lang);
    return {
      area: weak,
      headline: weak.name + " " + weak.score + "점",
      reason: weak.sub,
      action: action,
      where: where,
      cta: cta,
      ctaWhere: where,
      sipDue: due,
      correction: latest,
      corrections: corrections,
      wrong: wrong,
      average: rep.average
    };
  }

  global.KingPlan = {
    TASKS: TASKS,
    WEEKDAY_NAMES: WEEKDAY_NAMES,
    today: today,
    setToday: setToday,
    weekdayIndex: weekdayIndex,
    isWeekend: isWeekend,
    isWeekday: isWeekday,
    weekStart: weekStart,
    weekKeys: weekKeys,
    weekdayKeys: weekdayKeys,
    prevWeekday: prevWeekday,
    tasksDone: tasksDone,
    allDone: allDone,
    tasksFor: tasksFor,
    missionStreak: missionStreak,
    weekStamp: weekStamp,
    challengeProgress: challengeProgress,
    challengeLabel: challengeLabel,
    report: report,
    prescribe: prescribe,
    sipDueCount: sipDueCount,
    weekStartForChallenge: weekStartForChallenge,
    pad2: pad2
  };
})(typeof window !== "undefined" ? window : this);
