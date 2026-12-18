/* 킹아카데미 — 플라토 독서토론논술 로직 (DOM에 의존하지 않음)
 *  - 세 번 읽기 점검(1독·2독·3독)
 *  - 4단계 플라톤식 질문 토론 튜터(규칙 기반 · 오프라인)
 *  - 3단계 전략적 글쓰기 루브릭(이해도·논리력·표현력·비판적 사고)
 */
(function (global) {
  "use strict";

  function P() { return global.KING_ACADEMY && global.KING_ACADEMY.plato; }
  function texts() { return (P() && P().texts) || []; }
  function textById(id) {
    var list = texts();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0] || null;
  }
  function readSteps() { return (P() && P().readSteps) || []; }
  function talkStages() { return (P() && P().talkStages) || []; }
  function writeSteps() { return (P() && P().writeSteps) || []; }
  function rubricDefs() { return (P() && P().rubric) || []; }
  function stageById(id) {
    var list = talkStages();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0] || { id: "fact", no: 1, ko: "사실적 질문", emoji: "❓" };
  }
  function stageIndex(id) {
    var list = talkStages();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return i;
    return 0;
  }
  function nextStageId(id) {
    var i = stageIndex(id);
    var list = talkStages();
    return i + 1 < list.length ? list[i + 1].id : null;
  }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function trim(s) { return String(s === null || typeof s === "undefined" ? "" : s).replace(/\s+/g, " ").trim(); }
  function compact(s) { return trim(s).replace(/\s+/g, ""); }
  function hasAny(text, words) {
    var t = String(text || "").toLowerCase();
    var hit = [];
    (words || []).forEach(function (w) {
      if (w && t.indexOf(String(w).toLowerCase()) >= 0) hit.push(w);
    });
    return hit;
  }
  function countAny(text, words) { return hasAny(text, words).length; }
  function splitSentences(text) {
    var t = trim(text);
    if (!t) return [];
    return t.split(/[.!?。！？\n]+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 0; });
  }

  /* ---------------- 세 번 읽기 ---------------- */
  function checkStep1(textInfo, input) {
    var t = trim(input);
    var kws = hasAny(t, textInfo.reading.step1.keywords);
    var ok = t.length >= 10 && (kws.length >= 1 || t.length >= 25);
    var fb;
    if (!t) fb = "줄거리를 먼저 써 보세요. 누가·무엇을·어떻게 했는지 떠올려 봐요.";
    else if (ok) fb = "잘했어요! 핵심 낱말(" + kws.slice(0, 3).join(", ") + ")을 넣어 줄거리를 정리했어요.";
    else if (t.length < 10) fb = "조금 더 길게 — 누가·무엇을·어떻게 했는지 10자 이상으로 써 보세요.";
    else fb = "핵심 낱말(" + textInfo.reading.step1.keywords.slice(0, 2).join(", ") + ")을 하나 넣어 정리해 보세요.";
    return { ok: ok, matched: kws, feedback: fb, model: textInfo.reading.step1.model };
  }

  function checkStep2(textInfo, evidencePicks, question) {
    var qs = textInfo.reading.step2.evidence || [];
    var right = 0;
    qs.forEach(function (q, i) { if (evidencePicks && evidencePicks[i] === q.answer) right += 1; });
    var q = trim(question);
    var qOk = q.length >= 5;
    var ok = right === qs.length && qOk;
    var fb;
    if (ok) fb = "근거를 모두 찾았어요! 직접 적은 질문은 2단계 토론의 해석적 질문과 이어집니다.";
    else if (right < qs.length && !qOk) fb = "근거 문제 " + right + "/" + qs.length + " — 틀린 문제의 해설을 읽고, 묻고 싶은 질문도 한 줄 적어 보세요.";
    else if (right < qs.length) fb = "근거 문제가 " + right + "/" + qs.length + "예요. 표시한 문장을 다시 확인해 보세요.";
    else fb = "근거는 모두 맞혔어요! 이제 글에게 묻고 싶은 질문을 한 줄 이상 적어 보세요.";
    return { ok: ok, right: right, total: qs.length, questionOk: qOk, feedback: fb };
  }

  function checkStep3(textInfo, stance, view) {
    var st = trim(stance);
    var t = trim(view);
    var ok = !!st && t.length >= 15;
    var fb;
    if (ok) fb = "관점 정리 완료! '" + st + "' 입장을 내 말로 정리했어요. 이제 4단계 질문 토론으로 넘어가요.";
    else if (!st) fb = "찬성·반대·부분 동의 중 내 입장을 먼저 골라 보세요.";
    else if (t.length < 15) fb = "왜 그렇게 생각하는지 15자 이상으로 써 보세요.";
    else fb = "관점을 정리해 보세요.";
    return { ok: ok, feedback: fb, model: textInfo.reading.step3.model };
  }

  /* ---------------- 4단계 질문 토론 튜터 ---------------- */
  function tutorReply(textInfo, stageId, userText) {
    var stage = stageById(stageId);
    var t = trim(userText);
    var talk = textInfo.talk[stageId] || {};
    if (!t) return { ok: false, reply: "먼저 생각을 한 줄이라도 적어 보세요.", stage: stageId };
    if (stageId === "fact") {
      var hit = hasAny(t, talk.expected || []);
      var ok = hit.length >= 1 || t.length >= 12;
      var reply = ok
        ? "정확해요! " + (talk.model || "") + " 이제 다음 질문으로 넘어가요."
        : "조금 더 찾아볼까요? 힌트: " + (talk.hint || "지문의 문장을 다시 찾아보세요.") + " 근거가 되는 낱말을 넣어 답해 보세요.";
      return { ok: ok, reply: reply, stage: stageId };
    }
    if (stageId === "interp") {
      var kws = hasAny(t, talk.keywords || []);
      var ok2 = t.length >= 12;
      var takes = talk.takes || [];
      var other = kws.length >= 1 ? (takes[1] || takes[0] || "") : (takes[0] || "");
      var reply2 = ok2
        ? "좋은 해석이에요!" + (kws.length ? " '" + kws.slice(0, 2).join("', '") + "'라는 표현에서 생각이 잘 드러났어요." : "") + (other ? " 또 다른 관점도 있어요: " + other : "")
        : "답이 하나가 아니어도 괜찮아요. " + (talk.hint || "지문의 표현을 근거로 12자 이상 써 보세요.");
      return { ok: ok2, reply: reply2, stage: stageId };
    }
    if (stageId === "eval") {
      var reason = hasAny(t, ["왜냐하면", "때문", "이유", "그러나", "하지만", "반면", "그래서", "따라서"]);
      var ok3 = t.length >= 12;
      var reply3 = ok3
        ? (reason.length ? "입장과 이유가 또렷해요! " : "입장을 잘 말했어요. 다음에는 ‘왜냐하면’으로 이유를 붙여 보아요. ") + (talk.model || "")
        : "찬성·반대 중 내 입장을 정하고 이유를 함께 말해 보세요. " + (talk.hint || "‘왜냐하면’을 붙여 보세요.");
      return { ok: ok3, reply: reply3, stage: stageId };
    }
    var ok4 = t.length >= 8;
    var reply4 = ok4
      ? "내 경험과 연결해 잘 생각했어요! " + (talk.model || "")
      : "내 생활에서 떠오르는 것을 한 줄이라도 적어 보세요. " + (talk.hint || "");
    return { ok: ok4, reply: reply4, stage: stageId };
  }

  /* ---------------- 3단계 전략적 글쓰기 루브릭 ---------------- */
  var CONNECTORS = ["왜냐하면", "때문", "그래서", "따라서", "그러나", "하지만", "반면", "먼저", "첫째", "둘째", "셋째", "예를 들어", "결국", "또한", "그리고"];
  var COUNTER = ["그러나", "하지만", "반면", "다른 관점", "반론", "한계", "우려", "문제점", "비판", "반대"];
  var CLAIM = ["생각한다", "생각해요", "생각합니다", "주장", "동의", "반대", "옳다", "그렇다", "해야 한다", "해야 해요", "필요"];
  var SUGGEST = ["제안", "해야", "필요", "바꿔", "줄여", "노력", "실천", "함께"];

  function commentFor(defId, score) {
    if (score >= 22) return "매우 잘했어요.";
    if (score >= 17) return "좋아요.";
    if (score >= 12) return "조금 더 다듬어요.";
    return "다시 써 봐요.";
  }

  function evaluateEssay(textInfo, input) {
    var inp = input || {};
    var essay = trim(inp.essay || "");
    var intro = trim(inp.intro || "");
    var body = trim(inp.body || "");
    var concl = trim(inp.concl || "");
    var brain = trim(inp.brain || "");
    var picked = Array.isArray(inp.picked) ? inp.picked : [];
    var all = essay || [intro, body, concl].filter(Boolean).join(" ");
    var chars = compact(all).length;
    var sents = splitSentences(all);
    var tokens = all.split(/\s+/).filter(function (w) { return w.length > 0; });
    var uniq = {};
    tokens.forEach(function (w) { uniq[w.replace(/[.,!?'"~…]/g, "")] = true; });
    var uniqRatio = tokens.length ? Object.keys(uniq).length / tokens.length : 0;

    var kwList = (textInfo.writing && textInfo.writing.keywords) || [];
    var kwHit = hasAny(all, kwList);
    var connHit = hasAny(all, CONNECTORS);
    var counterHit = hasAny(all, COUNTER);
    var claimHit = hasAny(all, CLAIM);
    var suggestHit = hasAny(all, SUGGEST);
    var hasAllStructure = !!intro && !!body && !!concl;
    var hasQuestion = /\?/.test(all);
    var hasLayers = hasAny(all, ["첫째", "둘째", "먼저", "예를 들어", "또한"]).length >= 1;

    // 1) 이해도
    var understand = 5;
    understand += Math.min(12, kwHit.length * 3);
    if (picked.length >= 2) understand += 3;
    if (chars >= 120) understand += 5; else if (chars >= 60) understand += 3; else if (chars >= 30) understand += 1;
    understand = clamp(Math.round(understand), 0, 25);

    // 2) 논리력
    var logic = 5;
    logic += Math.min(8, connHit.length * 2);
    if (hasAllStructure) logic += 5; else if (intro || body || concl) logic += 2;
    if (hasLayers) logic += 3;
    if (claimHit.length) logic += 3;
    if (body.length >= 20) logic += 1;
    logic = clamp(Math.round(logic), 0, 25);

    // 3) 표현력
    var express = 5;
    if (chars >= 150) express += 6; else if (chars >= 90) express += 4; else if (chars >= 50) express += 2;
    if (sents.length >= 3) express += 5; else if (sents.length >= 2) express += 3;
    if (uniqRatio >= 0.6) express += 4; else if (uniqRatio >= 0.45) express += 2;
    if (/[.!?]$/.test(all)) express += 2;
    if (picked.length >= 1) express += 2;
    express = clamp(Math.round(express), 0, 25);

    // 4) 비판적 사고
    var critical = 5;
    if (counterHit.length) critical += 7;
    if (hasQuestion) critical += 3;
    if (suggestHit.length) critical += 4;
    if (claimHit.length >= 1) critical += 3;
    if (hasAny(all, ["상대", "다른", "입장", "반면"]).length) critical += 2;
    critical = clamp(Math.round(critical), 0, 25);

    var scores = { understand: understand, logic: logic, express: express, critical: critical };
    var total = understand + logic + express + critical;
    var level = total >= 90 ? "탁월한 논술가" : total >= 75 ? "단단한 논술가" : total >= 60 ? "성장하는 논술가" : "첫걸음 논술가";

    var rubric = rubricDefs().map(function (d) {
      var sc = scores[d.id] || 0;
      return { id: d.id, ko: d.ko, emoji: d.emoji, desc: d.desc, score: sc, max: 25, comment: commentFor(d.id, sc) };
    });

    var strengths = [];
    var improvements = [];
    if (understand >= 17) strengths.push("이해도 — 지문의 핵심 낱말(" + kwHit.slice(0, 3).join(", ") + ")을 살려 주제를 정확히 붙잡았어요.");
    if (logic >= 17) strengths.push("논리력 — " + (connHit.length ? "'" + connHit.slice(0, 3).join("', '") + "'로 " : "") + "주장과 근거를 이어 붙였어요.");
    if (express >= 17) strengths.push("표현력 — " + sents.length + "문장, " + chars + "자로 또렷하게 썼어요.");
    if (critical >= 17) strengths.push("비판적 사고 — 다른 관점을 고려하거나 질문·제안을 넣었어요.");
    if (!strengths.length) strengths.push("끝까지 논술을 완성했어요. 이제 한 가지씩 보강해 봐요.");

    if (understand < 17) improvements.push("이해도 — 핵심 낱말(" + kwList.slice(0, 3).join(", ") + ")을 논술 안에 넣어 주장과 연결해 보세요.");
    if (!kwHit.length) improvements.push("지문의 핵심 낱말을 하나도 쓰지 않았어요. '" + (kwList[0] || "") + "'부터 넣어 봐요.");
    if (logic < 17) improvements.push("논리력 — ‘왜냐하면·따라서·그러나’ 같은 연결어로 근거를 이어 보세요.");
    if (!hasAllStructure) improvements.push("서론-본론-결론 세 칸을 모두 채우면 논리 점수가 올라가요.");
    if (express < 17) improvements.push("표현력 — 문장을 3개 이상으로 나누고 90자 이상으로 써 보세요.");
    if (critical < 17) improvements.push("비판적 사고 — ‘그러나 다른 관점에서는…’처럼 반대 입장을 한 문장 넣어 보세요.");
    if (!suggestHit.length) improvements.push("마지막에 ‘~해야 한다’처럼 내 제안을 한 문장 넣어 보세요.");
    if (!improvements.length) improvements.push("거의 완벽해요! 다른 글에서도 같은 구조로 써 보면 좋아요.");

    return {
      total: total, scores: scores, level: level, rubric: rubric,
      strengths: strengths, improvements: improvements,
      words: tokens.length, chars: chars, sentences: sents.length,
      matchedKeywords: kwHit, connectors: connHit, counter: counterHit,
      textId: textInfo.id, at: null
    };
  }

  global.KingPlato = {
    texts: texts,
    textById: textById,
    readSteps: readSteps,
    talkStages: talkStages,
    writeSteps: writeSteps,
    rubricDefs: rubricDefs,
    stageById: stageById,
    stageIndex: stageIndex,
    nextStageId: nextStageId,
    checkStep1: checkStep1,
    checkStep2: checkStep2,
    checkStep3: checkStep3,
    tutorReply: tutorReply,
    evaluateEssay: evaluateEssay,
    hasAny: hasAny,
    splitSentences: splitSentences,
    trim: trim
  };
})(typeof window !== "undefined" ? window : globalThis);
