/* 킹링고 — v24 링글(Ringle)식 3종
 *  1) CAFP 4대 정량 진단 — 복잡성(C)·정확성(A)·유창성(F)·발음/리듬(P)
 *     레벨 1~9, 예상 OPIc·토익스피킹 등급, Ringle's Tip 3가지
 *  2) 원어민식 문장 업그레이드(패러프레이징) — 문법 교정과 나란히 비교
 *  3) 시사·비즈니스·일상 브리핑 토론 — 아티클 6편, 핵심 어휘, 질문 3개
 * DOM에 의존하지 않습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  function clamp(n, lo, hi) {
    if (C && C.clamp) return C.clamp(n, lo, hi);
    return Math.max(lo, Math.min(hi, n));
  }
  function words(s) {
    return String(s || "").trim().split(/\s+/).filter(function (w) { return w.length > 0; });
  }
  function sentences(s) {
    var t = String(s || "").trim();
    if (!t) return [];
    return t.split(/[.!?。！？]+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 0; });
  }
  function num(v) {
    if (v === null || typeof v === "undefined" || v === "") return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }
  function round1(n) { return Math.round(Number(n) * 10) / 10; }
  function trunc(s, n) {
    var t = String(s || "").replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n - 1) + "…" : t;
  }
  function cap(s) {
    var t = String(s || "");
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  }

  /* ============================================================
   * 1) CAFP 4대 정량 진단
   * ============================================================ */

  var AREAS = [
    { id: "C", ko: "복잡성", en: "Complexity", emoji: "🧩", tint: "violet", desc: "문장 길이·연결어·어휘의 폭" },
    { id: "A", ko: "정확성", en: "Accuracy", emoji: "🎯", tint: "blue", desc: "문법과 어휘를 바르게 썼는지" },
    { id: "F", ko: "유창성", en: "Fluency", emoji: "🌊", tint: "green", desc: "끊기지 않고 이어서 말했는지" },
    { id: "P", ko: "발음·리듬", en: "Pronunciation", emoji: "🎵", tint: "orange", desc: "들린 말이 또렷하고 리듬이 맞는지" }
  ];

  function areaById(id) {
    for (var i = 0; i < AREAS.length; i++) if (AREAS[i].id === id) return AREAS[i];
    return AREAS[0];
  }

  var CONNECTORS = [
    "because", "although", "though", "however", "while", "since", "unless", "if", "so that",
    "even if", "even though", "as long as", "in case", "which", "who", "that", "when", "before",
    "after", "until", "instead", "therefore", "but", "and then", "actually", "honestly",
    "on the other hand", "in my opinion", "for example", "in fact"
  ];

  var ADVANCED = [
    "opportunity", "experience", "prefer", "recommend", "challenge", "improve", "consider",
    "manage", "suggest", "concern", "benefit", "afford", "realize", "responsible", "efficient",
    "convenient", "available", "decision", "situation", "environment", "especially", "instead",
    "probably", "definitely", "actually", "reasonable", "productive", "flexible", "deadline",
    "schedule", "budget", "deadline", "colleague", "customer", "quality", "comfortable",
    "interesting", "difficult", "necessary", "particular", "advantage", "disadvantage",
    "solution", "problem", "issue", "process", "result", "reason", "amount", "prepare",
    "reduce", "increase", "compare", "explain", "describe", "imagine", "surprised",
    "disappointed", "satisfied", "confident", "nervous", "exhausted", "swamped", "crowded"
  ];

  var FILLERS = ["um", "uh", "erm", "ah", "like", "you know", "i mean", "well", "so", "just"];

  var GRAMMAR_CHECKS = [
    { re: /\b(he|she|it)\s+(go|do|have|make|like|want|need|take|come)\b/i, pen: 9, ko: "3인칭 단수 주어 뒤에는 goes·does·has·likes처럼 -s를 붙여요." },
    { re: /\bi\s+(am|is)\s+agree\b/i, pen: 10, ko: "agree는 동사예요. 'I agree' 또는 'I'm with you'로 말해요." },
    { re: /\bpeople\s+(is|was)\b/i, pen: 9, ko: "people은 복수예요. 'people are'로 써요." },
    { re: /\bmore\s+(better|easier|bigger|faster)\b/i, pen: 9, ko: "more와 -er은 함께 쓰지 않아요. 'better' 하나면 충분해요." },
    { re: /\bdiscuss\s+about\b/i, pen: 9, ko: "discuss 뒤에는 about을 쓰지 않아요. 'discuss the plan'." },
    { re: /\bexplain\s+me\b/i, pen: 8, ko: "'explain to me' 또는 'tell me'로 말해요." },
    { re: /\b(i|we)\s+(go|come|arrive)\s+to\s+home\b/i, pen: 8, ko: "home 앞에는 to를 쓰지 않아요. 'I go home'." },
    { re: /\bi\s+have\s+\d+\s+years?\b/i, pen: 8, ko: "나이는 'I'm 30 years old'로 말해요." },
    { re: /\bi\s+very\s+\w+/i, pen: 10, ko: "'I very good' 대신 'I'm very good'처럼 be동사를 넣어요." },
    { re: /\b(i|we|they|you)\s+is\b/i, pen: 8, ko: "주어에 맞는 be동사를 골라요. I am · we are · they are." },
    { re: /\bi\s+am\s+boring\b/i, pen: 8, ko: "내가 지루한 게 아니라면 'I'm bored'예요." },
    { re: /\byesterday\s+i\s+(go|see|eat|meet|take)\b/i, pen: 9, ko: "yesterday에는 과거형(went·saw·ate)을 써요." },
    { re: /\bwant\s+that\b/i, pen: 7, ko: "'want that' 대신 'want you to'나 'want to'로 말해요." },
    { re: /\bvery\s+much\s+(like|enjoy)\b/i, pen: 7, ko: "'like it very much' 또는 'really enjoy it'이 자연스러워요." },
    { re: /\bhow\s+about\s+you\s+are\b/i, pen: 6, ko: "'How about you?'가 맞아요." }
  ];

  /** 문장 묶음의 통계를 냅니다. */
  function textStats(texts) {
    var all = (texts || []).join(" ");
    var w = words(all);
    var sent = sentences(all);
    var lower = " " + String(all).toLowerCase() + " ";
    var uniq = {};
    var adv = 0;
    var conn = 0;
    var fill = 0;
    w.forEach(function (raw) {
      var t = raw.toLowerCase().replace(/[^a-z']/g, "");
      if (!t) return;
      uniq[t] = 1;
      if (ADVANCED.indexOf(t) >= 0) adv += 1;
      if (FILLERS.indexOf(t) >= 0) fill += 1;
    });
    CONNECTORS.forEach(function (c) {
      var re = new RegExp("\\b" + c.replace(/ /g, "\\s+") + "\\b", "g");
      var m = lower.match(re);
      if (m) conn += m.length;
    });
    return {
      words: w.length,
      sentences: Math.max(1, sent.length),
      avgLen: w.length / Math.max(1, sent.length),
      unique: Object.keys(uniq).length,
      uniqueRatio: w.length ? Object.keys(uniq).length / w.length : 0,
      connectors: conn,
      advanced: adv,
      fillers: fill,
      chars: all.replace(/\s+/g, " ").length
    };
  }

  /** 턴 배열 → CAFP 4영역 점수·레벨·예상 등급·팁 */
  function analyze(input) {
    var d = input || {};
    var raw = Array.isArray(d.turns) ? d.turns : [];
    var turns = raw.map(function (t, i) {
      var text = String((t && t.text) || "").trim();
      return {
        idx: i,
        text: text,
        pron: num(t && t.pron),
        grammar: num(t && t.grammar),
        fluency: num(t && t.fluency),
        seconds: Math.max(0, Number(t && t.seconds) || 0),
        better: (t && t.better) || null
      };
    }).filter(function (t) { return t.text || t.seconds > 0; });

    var texts = turns.map(function (t) { return t.text; }).filter(Boolean);
    var st = textStats(texts);
    var notes = [];
    turns.forEach(function (t) {
      if (!t.text) return;
      GRAMMAR_CHECKS.forEach(function (g) {
        if (g.re.test(t.text)) notes.push({ turn: t.idx, ko: g.ko, pen: g.pen });
      });
    });

    // --- C 복잡성 ---
    var cScore = 16 +
      Math.min(36, st.avgLen * 3.6) +
      Math.min(16, Math.max(0, st.uniqueRatio - 0.38) * 80) +
      Math.min(10, st.connectors * 3.3) +
      Math.min(12, st.advanced * 3);
    cScore = Math.round(clamp(cScore, 5, 100));

    // --- A 정확성 ---
    var gramScores = turns.map(function (t) { return t.grammar; }).filter(function (v) { return v !== null; });
    var penalty = notes.reduce(function (s, n) { return s + n.pen; }, 0);
    var aScore;
    if (gramScores.length) {
      var avgG = gramScores.reduce(function (s, v) { return s + v; }, 0) / gramScores.length;
      aScore = Math.round(clamp(avgG - notes.length * 2.2, 5, 100));
    } else {
      aScore = Math.round(clamp(97 - penalty * 1.1 - Math.max(0, turns.length - 3) * 1.5, 5, 100));
    }

    // --- F 유창성 ---
    var fluScores = turns.map(function (t) { return t.fluency; }).filter(function (v) { return v !== null; });
    var fScore;
    if (fluScores.length) {
      fScore = Math.round(clamp(fluScores.reduce(function (s, v) { return s + v; }, 0) / fluScores.length - st.fillers * 1.5, 5, 100));
    } else {
      var avgTurn = st.words / Math.max(1, turns.length);
      fScore = Math.round(clamp(46 + Math.min(30, avgTurn * 2.4) + Math.min(8, st.connectors * 2) - st.fillers * 4, 5, 100));
    }

    // --- P 발음·리듬 ---
    var pronScores = turns.map(function (t) { return t.pron; }).filter(function (v) { return v !== null; });
    var estimated = {};
    var pScore;
    if (pronScores.length) {
      pScore = Math.round(clamp(pronScores.reduce(function (s, v) { return s + v; }, 0) / pronScores.length, 5, 100));
    } else {
      pScore = 62;
      estimated.P = true;
    }

    // 마이크로 말하지 않은(텍스트) 답은 말하기 증거가 없으므로 점수를 깎고 등급 상한을 둡니다.
    var speechEvidence = pronScores.length > 0;
    if (!speechEvidence) {
      fScore = Math.round(clamp(fScore - 10, 5, 100));
      aScore = Math.round(clamp(aScore - 3, 5, 100));
    }

    var byScore = { C: cScore, A: aScore, F: fScore, P: pScore };
    if (!gramScores.length) estimated.A = true;
    if (!fluScores.length || !speechEvidence) estimated.F = true;

    var areas = AREAS.map(function (a) {
      var sc = byScore[a.id];
      return {
        id: a.id, ko: a.ko, en: a.en, emoji: a.emoji, tint: a.tint, desc: a.desc,
        score: sc, level: round1(1 + sc / 100 * 8), estimated: !!estimated[a.id]
      };
    });

    var overall = Math.round(cScore * 0.24 + aScore * 0.28 + fScore * 0.28 + pScore * 0.20);
    if (!speechEvidence) overall = Math.min(overall, 80);
    var level = round1(1 + overall / 100 * 8);
    var band = bandOf(level);
    var grades = {
      opic: predictOpiC(overall),
      toeic: predictToeic(overall)
    };
    if (!speechEvidence) {
      // 발음·리듬을 재지 못했으면 말하기 등급을 단정하지 않습니다.
      if (grades.opic.grade === "AL" || grades.opic.grade === "IH") {
        grades.opic = { grade: "IM3", range: "IM2~IM3" };
      } else if (grades.opic.grade === "IM3") {
        grades.opic.range = "IM2~IM3";
      }
      if (grades.toeic.grade > 6) grades.toeic = { grade: 6, range: "6급" };
      grades.note = "텍스트 답변 기준 · 발음 미측정";
    }

    return {
      id: String((typeof Date !== "undefined" && Date.now) ? Date.now() : Math.floor(Math.random() * 1e9)),
      at: (C && C.dateKey) ? C.dateKey() : "",
      mode: d.mode || "tutor",
      title: d.title || "프리토크 CAFP 진단",
      turns: turns,
      stats: st,
      areas: areas,
      overall: overall,
      level: level,
      band: band,
      grades: grades,
      tips: tipsFor(areas, st, notes, turns),
      notes: notes.map(function (n) { return n.ko; })
    };
  }

  function bandOf(level) {
    if (level < 3) return { id: "novice", ko: "입문", en: "Novice" };
    if (level < 5) return { id: "low", ko: "초급", en: "Low Intermediate" };
    if (level < 6.5) return { id: "mid", ko: "중급", en: "Intermediate" };
    if (level < 8) return { id: "high", ko: "중상급", en: "Upper Intermediate" };
    return { id: "adv", ko: "고급", en: "Advanced" };
  }

  function predictOpiC(score) {
    var table = [
      { min: 90, grade: "AL" }, { min: 83, grade: "IH" }, { min: 75, grade: "IM3" },
      { min: 67, grade: "IM2" }, { min: 58, grade: "IM1" }, { min: 48, grade: "IL" },
      { min: 38, grade: "NH" }, { min: 28, grade: "NM" }, { min: 0, grade: "NL" }
    ];
    var g = "NL";
    for (var i = 0; i < table.length; i++) { if (score >= table[i].min) { g = table[i].grade; break; } }
    return { grade: g, range: opicRange(score) };
  }

  function opicRange(score) {
    var lo = predictRaw(score - 6);
    var hi = predictRaw(score + 6);
    if (lo === hi) return lo;
    return lo + "~" + hi;
  }

  function predictRaw(score) {
    var table = [
      { min: 90, grade: "AL" }, { min: 83, grade: "IH" }, { min: 75, grade: "IM3" },
      { min: 67, grade: "IM2" }, { min: 58, grade: "IM1" }, { min: 48, grade: "IL" },
      { min: 38, grade: "NH" }, { min: 28, grade: "NM" }, { min: 0, grade: "NL" }
    ];
    for (var i = 0; i < table.length; i++) { if (score >= table[i].min) return table[i].grade; }
    return "NL";
  }

  function predictToeic(score) {
    var g = 1;
    if (score >= 90) g = 8;
    else if (score >= 82) g = 7;
    else if (score >= 72) g = 6;
    else if (score >= 62) g = 5;
    else if (score >= 50) g = 4;
    else if (score >= 38) g = 3;
    else if (score >= 25) g = 2;
    return { grade: g, range: g + "급" };
  }

  /** 가장 급한 개선 포인트 3가지 — 실제 숫자와 내 문장을 인용합니다. */
  function tipsFor(areas, st, notes, turns) {
    var sorted = areas.slice().sort(function (a, b) { return a.score - b.score; });
    var out = [];
    var used = {};

    sorted.forEach(function (a) {
      if (out.length >= 3) return;
      if (used[a.id]) return;
      used[a.id] = 1;
      out.push(tipOne(a, st, notes, turns));
    });
    return out.filter(Boolean);
  }

  function tipOne(a, st, notes, turns) {
    var base = { id: a.id, emoji: a.emoji, title: a.ko + " " + a.score + "점 · 레벨 " + a.level };
    if (a.id === "C") {
      if (st.avgLen < 9) {
        return merge(base, {
          text: "문장 평균 " + round1(st.avgLen) + "단어예요. because·although·so that으로 이유와 양보를 붙여 10단어 이상 문장을 하루 3개 만들어 보세요."
        });
      }
      return merge(base, {
        text: "문장은 충분히 길어요(평균 " + round1(st.avgLen) + "단어). however·on the other hand로 두 문장을 이어 비교하는 말하기를 더해 보세요."
      });
    }
    if (a.id === "A") {
      if (notes && notes.length) {
        var seen = {};
        var uniq = [];
        notes.forEach(function (n) {
          if (!seen[n.ko]) { seen[n.ko] = 1; uniq.push(n.ko); }
        });
        return merge(base, {
          text: "이번 대화에서 " + uniq.length + "가지 문법이 눈에 띄었어요. " + trunc(uniq[0], 70) + (uniq[1] ? " " + trunc(uniq[1], 60) : "")
        });
      }
      return merge(base, {
        text: "문법 실수는 거의 없었어요. 시제를 하나 더 섞어(과거 → 현재완료) 말하는 연습으로 정확성을 지켜 보세요."
      });
    }
    if (a.id === "F") {
      var avgTurn = st.words / Math.max(1, turns.length);
      if (avgTurn < 9) {
        return merge(base, {
          text: "한 턴 평균 " + round1(avgTurn) + "단어예요. 결론 한 문장 + 이유 한 문장(20초 분량)으로 답하는 연습을 해 보세요."
        });
      }
      return merge(base, {
        text: "필러(" + (st.fillers ? st.fillers + "회" : "거의 없음") + ")를 줄이고, 문장 사이를 'That's why…'로 이어 끊김을 없애 보세요."
      });
    }
    // P
    var low = null;
    (turns || []).forEach(function (t) {
      if (t.pron === null) return;
      if (!low || t.pron < low.pron) low = t;
    });
    if (low) {
      return merge(base, {
        text: "‘" + trunc(low.text, 46) + "’ 발음이 " + Math.round(low.pron) + "점으로 가장 낮았어요. 단어 끝 자음을 살려 3번 따라 말해 보세요."
      });
    }
    return merge(base, {
      text: "텍스트로만 답해 발음을 재지 못했어요. 마이크로 3턴만 말하면 발음·리듬 점수가 함께 나와요."
    });
  }

  function merge(a, b) {
    var o = {};
    Object.keys(a).forEach(function (k) { o[k] = a[k]; });
    Object.keys(b).forEach(function (k) { o[k] = b[k]; });
    return o;
  }

  /* ============================================================
   * 2) 원어민식 문장 업그레이드 (패러프레이징)
   * ============================================================ */

  /** 통문장 업그레이드 사전 — 내 문장과 85% 이상 비슷하면 이 답을 씁니다. */
  var PHRASES = [
    { mine: "I think this is very good.", native: "I'd say it's excellent.", ko: "제 생각엔 아주 좋아요.", why: "very good보다 excellent가 한 단어로 더 강하게 전해져요." },
    { mine: "I want to ask you something.", native: "Could I ask you something?", ko: "뭐 좀 여쭤봐도 될까요?", why: "정중한 요청에는 Could I~가 자연스러워요." },
    { mine: "Please give me the file.", native: "Could you send me the file?", ko: "파일 좀 보내 주실래요?", why: "명령형 대신 Could you~로 부탁해요." },
    { mine: "I will do it tomorrow.", native: "I'll get it done by tomorrow.", ko: "내일까지 끝낼게요.", why: "get it done은 끝내겠다는 약속이 담겨요." },
    { mine: "I'm very busy these days.", native: "I've been swamped lately.", ko: "요즘 정신없이 바빠요.", why: "swamped가 원어민이 실제로 쓰는 말이에요." },
    { mine: "It is very difficult.", native: "It's a bit of a challenge.", ko: "조금 어렵네요.", why: "a bit of a challenge가 부드럽게 어려움을 전해요." },
    { mine: "I agree with you.", native: "That's a fair point. I couldn't agree more.", ko: "맞는 말이에요. 전적으로 동의해요.", why: "동의를 두 문장으로 나누면 더 자연스러워요." },
    { mine: "I don't know.", native: "I'm not sure, to be honest.", ko: "솔직히 잘 모르겠어요.", why: "모른다고 할 때 not sure가 부드러워요." },
    { mine: "Wait a minute.", native: "Just a second.", ko: "잠깐만요.", why: "원어민은 Just a second를 더 자주 써요." },
    { mine: "I'm sorry I'm late.", native: "Sorry I'm running late.", ko: "늦어서 미안해요.", why: "가는 중이면 running late가 정확해요." },
    { mine: "I forgot it.", native: "It slipped my mind.", ko: "깜빡했어요.", why: "실수로 잊었을 때 쓰는 관용 표현이에요." },
    { mine: "Can you help me?", native: "Could you give me a hand?", ko: "좀 도와줄 수 있어요?", why: "give me a hand가 훨씬 자연스러워요." },
    { mine: "It's delicious.", native: "This is amazing.", ko: "이거 정말 맛있어요.", why: "맛 표현은 amazing·incredible을 많이 써요." },
    { mine: "I'm tired.", native: "I'm worn out.", ko: "완전 지쳤어요.", why: "worn out이 피곤함을 더 생생하게 전해요." },
    { mine: "Let's meet tomorrow.", native: "Let's get together tomorrow.", ko: "내일 만나요.", why: "친한 사이에서는 get together를 써요." },
    { mine: "What do you think?", native: "What's your take on this?", ko: "이거 어떻게 생각해요?", why: "회의에서는 take가 자주 쓰여요." },
    { mine: "I have no time.", native: "I'm tied up right now.", ko: "지금 시간이 없어요.", why: "tied up은 일로 묶여 있다는 뜻이에요." },
    { mine: "The meeting is delayed.", native: "The meeting's been pushed back.", ko: "회의가 미뤄졌어요.", why: "일정이 밀릴 때 pushed back을 써요." },
    { mine: "Please understand.", native: "I hope you understand.", ko: "양해 부탁드려요.", why: "Please understand는 직역투예요." },
    { mine: "I'll think about it.", native: "Let me sleep on it.", ko: "생각해 볼게요.", why: "하루 자고 결정할 때 쓰는 표현이에요." },
    { mine: "It's okay.", native: "That works for me.", ko: "저는 괜찮아요.", why: "일정·제안을 받아들일 때 자연스러워요." },
    { mine: "I'm going to go now.", native: "I'd better get going.", ko: "이제 가 볼게요.", why: "자리에서 일어날 때 쓰는 인사예요." },
    { mine: "That's a big problem.", native: "That's a major issue.", ko: "그건 큰 문제예요.", why: "major issue가 업무에서 더 자연스러워요." },
    { mine: "I remember it.", native: "I'll keep that in mind.", ko: "기억해 둘게요.", why: "keep in mind가 앞으로의 약속을 담아요." },
    { mine: "Thank you for your help.", native: "Thanks for your help — I really appreciate it.", ko: "도와주셔서 정말 감사해요.", why: "감사에 한 문장을 더하면 마음이 전해져요." },
    { mine: "I'm hungry.", native: "I'm starving.", ko: "배고파 죽겠어요.", why: "starving이 일상에서 흔해요." },
    { mine: "It's very cold.", native: "It's freezing.", ko: "엄청 추워요.", why: "very cold 대신 freezing." },
    { mine: "I will send it.", native: "I'll send it over.", ko: "보내 드릴게요.", why: "send it over가 구어에서 자연스러워요." },
    { mine: "Can we talk?", native: "Do you have a minute?", ko: "잠깐 얘기할 수 있어요?", why: "짧은 대화를 청할 때 이렇게 물어요." },
    { mine: "I'm happy.", native: "I'm thrilled.", ko: "정말 기뻐요.", why: "기쁨이 클 때 thrilled." }
  ];

  /** 낱말·구 단위 업그레이드 규칙 */
  var RULES = [
    { re: /\bvery good\b/gi, to: "excellent", ko: "아주 좋은", why: "very good보다 excellent가 힘이 있어요." },
    { re: /\bvery bad\b/gi, to: "terrible", ko: "아주 나쁜", why: "very bad 대신 terrible." },
    { re: /\bvery big\b/gi, to: "huge", ko: "아주 큰", why: "very big 대신 huge." },
    { re: /\bvery small\b/gi, to: "tiny", ko: "아주 작은", why: "very small 대신 tiny." },
    { re: /\bvery tired\b/gi, to: "exhausted", ko: "아주 지친", why: "very tired 대신 exhausted." },
    { re: /\bvery busy\b/gi, to: "swamped", ko: "정신없이 바쁜", why: "업무에서 swamped를 많이 써요." },
    { re: /\bvery happy\b/gi, to: "thrilled", ko: "아주 기쁜", why: "very happy 대신 thrilled." },
    { re: /\bvery important\b/gi, to: "crucial", ko: "아주 중요한", why: "very important 대신 crucial." },
    { re: /\bvery cold\b/gi, to: "freezing", ko: "몹시 추운", why: "very cold 대신 freezing." },
    { re: /\bvery hot\b/gi, to: "boiling", ko: "몹시 더운", why: "very hot 대신 boiling." },
    { re: /\bvery hungry\b/gi, to: "starving", ko: "배고파 죽을 것 같은", why: "very hungry 대신 starving." },
    { re: /\bvery difficult\b/gi, to: "challenging", ko: "어려운", why: "very difficult 대신 challenging." },
    { re: /\bvery beautiful\b/gi, to: "stunning", ko: "아주 아름다운", why: "very beautiful 대신 stunning." },
    { re: /\ba lot of\b/gi, to: "plenty of", ko: "많은", why: "일상 대화에서는 plenty of가 가벼워요." },
    { re: /\bI think\b/gi, to: "I'd say", ko: "내가 보기엔", why: "I'd say가 더 부드럽고 자연스러워요." },
    { re: /\bI want to\b/gi, to: "I'd like to", ko: "~하고 싶어요", why: "정중한 자리에서는 I'd like to." },
    { re: /\bcan you\b/gi, to: "could you", ko: "~해 줄 수 있나요", why: "부탁은 could you가 정중해요." },
    { re: /\bI don't know\b/gi, to: "I'm not sure", ko: "잘 모르겠어요", why: "모른다는 말은 not sure가 부드러워요." },
    { re: /\bI'm sorry but\b/gi, to: "I'm afraid", ko: "죄송하지만", why: "거절은 I'm afraid로 시작하면 부드러워요." },
    { re: /\bin order to\b/gi, to: "to", ko: "~하기 위해", why: "in order to는 길어요. to만 써도 돼요." },
    { re: /\bdue to the fact that\b/gi, to: "because", ko: "~때문에", why: "due to the fact that은 너무 길어요." },
    { re: /\bat this point in time\b/gi, to: "right now", ko: "지금", why: "at this point in time 대신 right now." },
    { re: /\bmake a decision\b/gi, to: "decide", ko: "결정하다", why: "make a decision보다 decide가 간결해요." },
    { re: /\bAnd also\b/gi, to: "On top of that", ko: "게다가", why: "And also보다 On top of that가 세련돼요." },
    { re: /\bI like it\b/gi, to: "I'm a big fan of it", ko: "아주 좋아해요", why: "I'm a big fan of it이 더 생생해요." },
    { re: /\bno problem\b/gi, to: "happy to help", ko: "기꺼이 도와드릴게요", why: "no problem보다 happy to help가 따뜻해요." },
    { re: /\bthank you\b/gi, to: "thanks a lot", ko: "정말 고마워요", why: "일상에서는 thanks a lot이 자연스러워요." },
    { re: /\bI'm bored\b/gi, to: "I'm killing time", ko: "심심해요", why: "상황에 따라 I'm killing time이 더 자연스러워요." },
    { re: /\bWhat?\b/g, to: "Sorry, could you say that again?", ko: "다시 말해 줄래요?", why: "What?만 쓰면 퉁명스러워요." },
    { re: /\bGive me\b/gi, to: "Could you send me", ko: "보내 주실래요", why: "Give me는 명령처럼 들려요." },
    { re: /\bI'm full\b/gi, to: "I'm stuffed", ko: "배불러요", why: "식사 자리에서는 I'm stuffed가 흔해요." }
  ];

  function applyRules(text) {
    var out = String(text || "");
    var changes = [];
    RULES.forEach(function (r) {
      out = out.replace(r.re, function (m, offset, whole) {
        var repl = r.to;
        var before = String(whole || "").slice(0, offset);
        var atStart = !before.trim() || /[.!?]\s*$/.test(before);
        if (atStart && /^[a-z]/.test(repl)) repl = cap(repl);
        if (m !== repl) {
          changes.push({ mine: m, better: repl, ko: r.ko, why: r.why });
        }
        return repl;
      });
    });
    out = out.replace(/\s+/g, " ").trim();
    return { text: out, changes: changes };
  }

  function bestPhrase(text) {
    var t = String(text || "").trim();
    if (!t || !C || !C.similarity) return null;
    var best = null;
    var bestScore = 0;
    PHRASES.forEach(function (p) {
      var s = C.similarity(p.mine, t, "en");
      if (s > bestScore) { bestScore = s; best = p; }
    });
    return bestScore >= 0.84 ? { phrase: best, score: bestScore } : null;
  }

  /** 내 문장 → 원어민식 업그레이드 */
  function upgrade(text) {
    var t = String(text || "").trim();
    if (!t) return null;
    var hit = bestPhrase(t);
    if (hit) {
      return {
        mine: t,
        text: hit.phrase.native,
        ko: hit.phrase.ko,
        changes: [{ mine: hit.phrase.mine, better: hit.phrase.native, ko: hit.phrase.ko, why: hit.phrase.why }],
        note: "",
        source: "phrase"
      };
    }
    // 문법을 먼저 바로잡은 문장 위에 원어민식 표현을 얹습니다.
    var fixed = grammarFix(t);
    var applied = applyRules(fixed.text);
    var finalText = applied.text;
    if (finalText && !/[.!?]$/.test(finalText)) finalText += ".";
    finalText = cap(finalText);
    var note = "";
    if (!applied.changes.length) {
      note = fixed.notes.length
        ? "문법만 다듬었어요. 표현은 이미 자연스러워요. 억양과 속도를 바꿔 말해 보세요."
        : "문장이 이미 자연스러워요. 억양과 속도만 다듬으면 더 좋아요.";
    }
    return {
      mine: t,
      text: finalText,
      ko: "",
      changes: applied.changes,
      grammarNotes: fixed.notes,
      note: note,
      source: applied.changes.length ? "rules" : "clean"
    };
  }

  var FIX_RULES = [
    { re: /\bi\b/g, to: "I", why: "1인칭 대명사 I는 항상 대문자예요." },
    { re: /\bi'm\b/gi, to: "I'm", why: "I'm으로 써요." },
    { re: /\bim\b/gi, to: "I'm", why: "I'm으로 써요." },
    { re: /\bdont\b/gi, to: "don't", why: "don't에 아포스트로피를 넣어요." },
    { re: /\bdoesnt\b/gi, to: "doesn't", why: "doesn't에 아포스트로피를 넣어요." },
    { re: /\bcant\b/gi, to: "can't", why: "can't에 아포스트로피를 넣어요." },
    { re: /\bwont\b/gi, to: "won't", why: "won't에 아포스트로피를 넣어요." },
    { re: /\bisnt\b/gi, to: "isn't", why: "isn't에 아포스트로피를 넣어요." },
    { re: /\barent\b/gi, to: "aren't", why: "aren't에 아포스트로피를 넣어요." },
    { re: /\bdidnt\b/gi, to: "didn't", why: "didn't에 아포스트로피를 넣어요." },
    { re: /\bthats\b/gi, to: "that's", why: "that's에 아포스트로피를 넣어요." }
  ];

  /** 문법 교정 — 고칠 수 있는 것은 고치고, 고친 이유를 남깁니다. */
  function grammarFix(text) {
    var t = String(text || "").trim();
    var notes = [];
    if (!t) return { text: t, notes: notes };
    var out = t;
    FIX_RULES.forEach(function (r) {
      var before = out;
      out = out.replace(r.re, r.to);
      if (before !== out) notes.push({ kind: "fix", ko: r.why });
    });
    // 같은 단어가 두 번
    var dup = out.match(/\b([A-Za-z']+)\s+\1\b/i);
    if (dup) {
      out = out.replace(/\b([A-Za-z']+)\s+\1\b/gi, "$1");
      notes.push({ kind: "fix", ko: "같은 단어를 두 번 말해 하나를 지웠어요." });
    }
    // a/an
    var beforeAn = out;
    out = out.replace(/\ba\s+([aeiouAEIOU])/g, "an $1").replace(/\ban\s+([bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ])/g, "a $1");
    if (beforeAn !== out) notes.push({ kind: "fix", ko: "모음 앞에는 a 대신 an을 써요." });
    // 고칠 수 없는 문법
    GRAMMAR_CHECKS.forEach(function (g) {
      if (g.re.test(out)) notes.push({ kind: "note", ko: g.ko });
    });
    if (!/[.!?]$/.test(out)) {
      out += ".";
      notes.push({ kind: "fix", ko: "문장 끝에 마침표를 찍었어요." });
    }
    out = cap(out);
    return { text: out, notes: notes };
  }

  /** 문법 교정과 원어민식 업그레이드를 나란히 */
  function compare(text) {
    var t = String(text || "").trim();
    if (!t) return null;
    var g = grammarFix(t);
    var n = upgrade(t);
    return {
      mine: t,
      grammar: g,
      native: n
    };
  }

  /* ============================================================
   * 3) 시사·비즈니스·일상 브리핑 토론
   * ============================================================ */

  var CATS = [
    { id: "all", ko: "전체", emoji: "📚" },
    { id: "business", ko: "비즈니스", emoji: "💼" },
    { id: "news", ko: "시사", emoji: "🌏" },
    { id: "daily", ko: "일상", emoji: "☕" }
  ];

  var BRIEFS = [
    {
      id: "ai-office",
      cat: "business",
      emoji: "🤖",
      level: 3,
      minutes: 4,
      title: "AI 비서와 함께 일하기",
      titleEn: "Working with an AI assistant",
      summary: "회의록 정리, 일정 조율, 초안 작성까지 AI 비서가 맡는 회사가 늘고 있어요. 시간을 아끼는 대신 무엇을 맡기고 무엇을 남길지가 새로운 업무 규칙이 됐어요.",
      body: [
        "More companies now let an AI assistant take notes, schedule meetings, and write first drafts.",
        "Managers say the tool saves hours of routine work every week.",
        "But some worry that people may stop checking the details.",
        "The new rule is simple: let AI do the boring part, but keep the final decision human."
      ],
      vocab: [
        { en: "delegate", ko: "위임하다", ex: "I delegate routine tasks to the tool." },
        { en: "routine", ko: "일상적인, 정형의", ex: "It handles routine work." },
        { en: "oversight", ko: "감독, 관리", ex: "Human oversight is still needed." },
        { en: "double-check", ko: "다시 확인하다", ex: "Always double-check the numbers." },
        { en: "accountable", ko: "책임이 있는", ex: "A person is accountable for the result." },
        { en: "draft", ko: "초안", ex: "It writes the first draft." }
      ],
      questions: [
        {
          en: "Which task would you hand over to an AI assistant first, and why?",
          ko: "어떤 일을 AI 비서에게 가장 먼저 맡기고 싶나요?",
          hints: ["I'd start with scheduling.", "It saves me about an hour a day.", "I'd never hand over a decision."],
          model: { en: "I'd start with scheduling and note-taking, because they eat up my morning. I'd still make the final decision myself.", ko: "일정 조율과 회의록부터 맡길 거예요. 아침 시간을 다 잡아먹거든요. 결정은 제가 할 거고요." }
        },
        {
          en: "What should never be delegated to AI, in your opinion?",
          ko: "AI에게 절대 맡기면 안 되는 일은 무엇이라고 생각하나요?",
          hints: ["Anything that affects people.", "A final call on a person.", "Pay and promotion decisions."],
          model: { en: "Anything that affects people, like pay or promotion. A person should be accountable for that call.", ko: "사람에게 영향을 주는 일이요. 급여나 승진 같은 결정은 사람이 책임져야 해요." }
        },
        {
          en: "Has AI changed the way you work? Tell me one small example.",
          ko: "AI가 당신의 일하는 방식을 바꿨나요? 작은 예를 하나 들어 주세요.",
          hints: ["I use it to summarize long emails.", "My reports start as an AI draft.", "Honestly, not yet."],
          model: { en: "It has. Long emails used to take ten minutes; now I get a summary in seconds and only read the important part.", ko: "바뀌었어요. 긴 메일이 10분씩 걸렸는데 이제 몇 초면 요약이 나와서 중요한 부분만 읽어요." }
        }
      ]
    },
    {
      id: "hybrid-work",
      cat: "business",
      emoji: "🏢",
      level: 3,
      minutes: 4,
      title: "사무실로 돌아온 사람들, 그러나 반만",
      titleEn: "Back to the office — halfway",
      summary: "많은 회사가 완전 재택 대신 주 2~3일 출근을 택했어요. 출근일은 회의와 협업에, 재택일은 집중 업무에 쓰는 방식이 자리 잡고 있어요.",
      body: [
        "Many companies have dropped full remote work, but they have not gone back to five days in the office.",
        "Most teams now come in two or three days a week.",
        "Employees say they save commute time and still meet colleagues face to face.",
        "The hard part is making sure the people at home are not left out of the room."
      ],
      vocab: [
        { en: "hybrid", ko: "혼합형의", ex: "We work on a hybrid schedule." },
        { en: "commute", ko: "통근", ex: "My commute takes an hour." },
        { en: "collaborate", ko: "협업하다", ex: "We collaborate on Mondays." },
        { en: "in person", ko: "직접 만나서", ex: "Let's meet in person." },
        { en: "left out", ko: "소외된", ex: "No one should feel left out." },
        { en: "focus time", ko: "집중 시간", ex: "I block focus time at home." }
      ],
      questions: [
        {
          en: "Do you work better at home or at the office? Why?",
          ko: "집에서 일할 때 잘 되나요, 사무실에서 잘 되나요? 왜죠?",
          hints: ["At home, because there are fewer interruptions.", "At the office, because I feed off people.", "It depends on the task."],
          model: { en: "At home, because there are fewer interruptions. But for brainstorming, the office is much better.", ko: "방해가 적어서 집이 좋아요. 다만 아이디어 회의는 사무실이 훨씬 나아요." }
        },
        {
          en: "How do you keep remote colleagues in the loop?",
          ko: "재택하는 동료들과 어떻게 소식을 나누나요?",
          hints: ["We write short daily updates.", "Every meeting has a video link.", "We share notes in one place."],
          model: { en: "We post a short update every morning, and every meeting has a video link so nobody is left out.", ko: "매일 아침 짧은 업데이트를 올리고, 모든 회의에 화상 링크를 걸어 아무도 빠지지 않게 해요." }
        },
        {
          en: "What is one rule your team should add for hybrid work?",
          ko: "우리 팀에 꼭 필요하다고 생각하는 혼합근무 규칙 하나는?",
          hints: ["No meetings on focus days.", "Cameras on for check-ins.", "Decisions are written down."],
          model: { en: "No meetings on focus days. If it can be an email, it should be an email.", ko: "집중하는 날에는 회의를 잡지 않는 거요. 메일로 될 일은 메일로 해야죠." }
        }
      ]
    },
    {
      id: "subscription",
      cat: "daily",
      emoji: "🧾",
      level: 2,
      minutes: 3,
      title: "구독의 시대, 매달 빠져나가는 작은 돈",
      titleEn: "The subscription economy",
      summary: "영상, 음악, 커피, 배달까지 월 구독이 생활 전반으로 번졌어요. 작아 보이는 결제가 쌓이면 한 달 고정지출이 꽤 커집니다.",
      body: [
        "From movies to coffee, more services now charge a monthly fee.",
        "Each subscription looks cheap on its own, so people sign up without thinking.",
        "A year later, the small payments add up to a large fixed cost.",
        "Financial coaches suggest listing every subscription once a year and cutting two."
      ],
      vocab: [
        { en: "subscription", ko: "구독", ex: "I have too many subscriptions." },
        { en: "monthly fee", ko: "월 요금", ex: "The monthly fee is small." },
        { en: "add up", ko: "쌓이다", ex: "Small costs add up fast." },
        { en: "cancel", ko: "해지하다", ex: "I canceled two services." },
        { en: "fixed cost", ko: "고정비", ex: "Rent is a fixed cost." },
        { en: "free trial", ko: "무료 체험", ex: "The free trial ends Friday." }
      ],
      questions: [
        {
          en: "How many subscriptions do you pay for, and which one is worth it?",
          ko: "구독을 몇 개 하고 있고, 그중 가장 값어치 있는 것은?",
          hints: ["I pay for three.", "The music one is worth it.", "I forgot I had that one."],
          model: { en: "I pay for three, and the music one is worth it because I use it every day. The others, not so much.", ko: "세 개를 내고 있고, 매일 쓰는 음악 구독은 값어치가 있어요. 나머지는 글쎄요." }
        },
        {
          en: "What makes you keep a subscription and what makes you cancel?",
          ko: "구독을 계속하게 하는 것과 해지하게 하는 것은?",
          hints: ["I keep it if I use it weekly.", "I cancel when the price goes up.", "I cancel if I forget it exists."],
          model: { en: "I keep it if I use it every week. I cancel when the price goes up and I don't use it enough.", ko: "매주 쓰면 유지해요. 가격이 오르는데 충분히 안 쓰면 해지해요." }
        },
        {
          en: "Should companies make cancellation easier? Why?",
          ko: "기업이 해지를 더 쉽게 만들어야 할까요? 왜죠?",
          hints: ["Yes, it builds trust.", "Hidden steps are unfair.", "A reminder before renewal would help."],
          model: { en: "Yes. If cancellation is hard, people feel tricked, and that hurts trust in the long run.", ko: "네. 해지가 어려우면 속았다는 느낌이 들어서 결국 신뢰를 잃어요." }
        }
      ]
    },
    {
      id: "ev-road",
      cat: "news",
      emoji: "🔌",
      level: 3,
      minutes: 4,
      title: "전기차는 정말 준비됐을까",
      titleEn: "Is the world ready for electric cars?",
      summary: "전기차 판매는 늘었지만 충전소, 수리, 배터리 가격 같은 숙제가 남아 있어요. 도시와 시골의 격차도 이야깃거리입니다.",
      body: [
        "Electric cars are quieter and cheaper to run, and sales keep growing.",
        "The problem is not the car but the charger: in many cities, finding a free one is still hard.",
        "Drivers also worry about battery life and repair costs.",
        "Governments are building more chargers, but the gap between cities and rural areas remains."
      ],
      vocab: [
        { en: "charger", ko: "충전기", ex: "I couldn't find a free charger." },
        { en: "range", ko: "주행 거리", ex: "The range is 400 km." },
        { en: "battery", ko: "배터리", ex: "Battery life matters." },
        { en: "rural", ko: "시골의", ex: "Rural areas have fewer chargers." },
        { en: "afford", ko: "감당하다", ex: "Many people can't afford one yet." },
        { en: "upfront cost", ko: "초기 비용", ex: "The upfront cost is high." }
      ],
      questions: [
        {
          en: "Would you buy an electric car now? What is stopping you?",
          ko: "지금 전기차를 살 생각이 있나요? 망설이는 이유는?",
          hints: ["Charging at home would be fine.", "I worry about long trips.", "The price is still high."],
          model: { en: "I would, if I could charge at home. My only worry is long trips, because chargers outside the city are still rare.", ko: "집에서 충전할 수 있다면 살 거예요. 유일한 걱정은 장거리인데, 도시 밖 충전기가 아직 드물거든요." }
        },
        {
          en: "What should come first: more chargers or cheaper cars?",
          ko: "충전기를 늘리는 것과 차값을 낮추는 것, 무엇이 먼저일까요?",
          hints: ["Chargers first.", "Cheaper cars help more people.", "Both, but start with apartments."],
          model: { en: "Chargers first. A cheap car is useless if you can't charge it where you live.", ko: "충전기가 먼저예요. 사는 곳에서 충전할 수 없으면 싼 차도 소용없죠." }
        },
        {
          en: "How could cities make electric cars easier to use?",
          ko: "도시가 전기차를 더 쓰기 쉽게 하려면 어떻게 해야 할까요?",
          hints: ["Chargers in every parking lot.", "Cheaper parking for EVs.", "One card for every charger."],
          model: { en: "Put a charger in every apartment parking lot, and let one card pay for all of them.", ko: "아파트 주차장마다 충전기를 두고, 카드 하나로 모든 충전기를 결제하게 하면 좋겠어요." }
        }
      ]
    },
    {
      id: "overtourism",
      cat: "news",
      emoji: "🌏",
      level: 3,
      minutes: 3,
      title: "여행이 돌아오자 도시가 신음한다",
      titleEn: "When tourism comes back too fast",
      summary: "여행이 다시 늘면서 유명 관광지에는 주민과 관광객이 부딪히는 일이 생겼어요. 예약제, 분산 관광, 체류형 여행이 대안으로 나옵니다.",
      body: [
        "Travel is back, and some famous cities now receive more visitors than they can host.",
        "Residents complain about noise, rent, and crowded buses.",
        "Some cities are trying timed tickets and opening new districts to spread visitors out.",
        "Travelers can help by staying longer and going beyond the famous street."
      ],
      vocab: [
        { en: "crowded", ko: "붐비는", ex: "The old town is always crowded." },
        { en: "resident", ko: "주민", ex: "Residents want quieter streets." },
        { en: "spread out", ko: "분산시키다", ex: "They spread visitors out." },
        { en: "timed ticket", ko: "시간 지정 입장권", ex: "You need a timed ticket." },
        { en: "overtourism", ko: "과잉 관광", ex: "Overtourism is a real problem." },
        { en: "stay longer", ko: "더 오래 머물다", ex: "Stay longer and go deeper." }
      ],
      questions: [
        {
          en: "Have you ever been to a place that felt too crowded? What happened?",
          ko: "너무 붐빈다고 느낀 곳에 가 본 적 있나요? 어땠나요?",
          hints: ["We waited two hours.", "We couldn't even walk.", "We left and found a quiet street."],
          model: { en: "Yes, last summer. We waited two hours to get in, and in the end we left and found a quiet street nearby.", ko: "네, 지난여름이요. 들어가려고 두 시간을 기다렸는데 결국 나와서 근처 조용한 골목을 찾았어요." }
        },
        {
          en: "Should famous cities limit the number of visitors? How?",
          ko: "유명 도시가 관광객 수를 제한해야 할까요? 어떻게요?",
          hints: ["Yes, with timed tickets.", "Limit tour buses first.", "Raise the price in peak season."],
          model: { en: "Yes, with timed tickets in the busiest areas. It protects residents and makes the visit better too.", ko: "네, 가장 붐비는 구역에 시간 지정 입장권을 쓰는 게 좋아요. 주민도 보호하고 여행도 더 좋아져요." }
        },
        {
          en: "How do you travel so that local people benefit?",
          ko: "지역 주민에게 도움이 되는 방식으로 여행하려면?",
          hints: ["I eat at small local places.", "I stay two or three nights.", "I buy from local shops."],
          model: { en: "I stay a few nights, eat at small local places, and buy from local shops instead of big chains.", ko: "며칠 머물고, 작은 식당에서 먹고, 큰 체인 대신 동네 가게에서 사요." }
        }
      ]
    },
    {
      id: "sleep-debt",
      cat: "daily",
      emoji: "😴",
      level: 2,
      minutes: 3,
      title: "잠이 모자라면 일도 무너진다",
      titleEn: "Sleep debt at work",
      summary: "수면 부족은 집중력과 기분을 떨어뜨리고 실수를 늘려요. 전문가들은 주말 몰아 자기보다 매일 같은 시간에 자는 습관을 권합니다.",
      body: [
        "Short sleep does not just make you tired; it makes you slower and more likely to make mistakes.",
        "Sleeping extra on the weekend does not fully pay back the debt.",
        "Experts suggest a fixed bedtime, less screen time at night, and a cool, dark room.",
        "Some companies now teach sleep as part of health programs."
      ],
      vocab: [
        { en: "sleep debt", ko: "수면 부족", ex: "Sleep debt builds up over weeks." },
        { en: "focus", ko: "집중", ex: "I can't focus after a short night." },
        { en: "habit", ko: "습관", ex: "A fixed bedtime is a good habit." },
        { en: "make a mistake", ko: "실수하다", ex: "Tired people make more mistakes." },
        { en: "screen time", ko: "화면 보는 시간", ex: "Cut screen time at night." },
        { en: "pay back", ko: "갚다", ex: "You can't pay back sleep in one day." }
      ],
      questions: [
        {
          en: "How many hours do you sleep, and how do you feel in the morning?",
          ko: "몇 시간 자나요? 아침에 기분은 어떤가요?",
          hints: ["About six hours.", "I feel fine after coffee.", "I wake up tired."],
          model: { en: "About six hours on weekdays. I feel okay after coffee, but by three o'clock I'm done.", ko: "평일엔 6시간 정도요. 커피 마시면 괜찮은데 3시만 되면 끝이에요." }
        },
        {
          en: "What helps you sleep better?",
          ko: "잠을 더 잘 자게 해 주는 것은?",
          hints: ["No phone before bed.", "A walk after dinner.", "The same bedtime every day."],
          model: { en: "Leaving my phone outside the bedroom. That one change made the biggest difference.", ko: "휴대폰을 침실 밖에 두는 거요. 그 한 가지가 제일 효과가 컸어요." }
        },
        {
          en: "Should companies care about how much their employees sleep?",
          ko: "회사가 직원의 수면까지 신경 써야 할까요?",
          hints: ["Yes, tired people make mistakes.", "Flexible hours help.", "It's personal, but it affects work."],
          model: { en: "They should, because tired people make mistakes. Flexible start times would help more than a lecture.", ko: "신경 써야 해요. 피곤한 사람은 실수를 하니까요. 강의보다 출근 시간 유연제가 더 도움이 될 거예요." }
    }
      ]
    }
  ];

  function briefById(id) {
    for (var i = 0; i < BRIEFS.length; i++) if (BRIEFS[i].id === id) return BRIEFS[i];
    return null;
  }

  function briefsByCat(cat) {
    if (!cat || cat === "all") return BRIEFS.slice();
    return BRIEFS.filter(function (b) { return b.cat === cat; });
  }

  var CAT_KO = { business: "비즈니스", news: "시사", daily: "일상" };

  global.KING_RINGLE = {
    AREAS: AREAS,
    areaById: areaById,
    CATS: CATS,
    CAT_KO: CAT_KO,
    analyze: analyze,
    bandOf: bandOf,
    levelOf: function (score) { return round1(1 + clamp(score, 0, 100) / 100 * 8); },
    predictOpiC: predictOpiC,
    predictToeic: predictToeic,
    tipsFor: tipsFor,
    textStats: textStats,
    PHRASES: PHRASES,
    RULES: RULES,
    upgrade: upgrade,
    grammarFix: grammarFix,
    compare: compare,
    BRIEFS: BRIEFS,
    briefById: briefById,
    briefsByCat: briefsByCat,
    trunc: trunc,
    words: words
  };
})(typeof window !== "undefined" ? window : this);
