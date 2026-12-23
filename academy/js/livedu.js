/* 킹아카데미 v5 — 라이브에듀 3종 로직 (DOM에 의존하지 않음)
 *  ① 발문식 "말하는 풀이" — 3단계 발문 채점(핵심 낱말 짚기) · 모범 논리 비교 점수
 *  ② 공부타입 자가진단 — 12문항 점수 계산 · 6타입 순위
 *  ③ 고교학점제·생기부(비교과) 셀프 점검 보드 — 단계별 항목 합치기 · 진행률
 */
(function (global) {
  "use strict";

  function LV() { var A = global.KING_ACADEMY || {}; return A.livedu || {}; }

  /* ---------------- ① 발문식 말하는 풀이 ---------------- */
  function socratic() { return (LV().socratic && LV().socratic.problems) || []; }
  function soById(id) {
    var list = socratic();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function soBySubject(subject) {
    if (!subject || subject === "all") return socratic();
    return socratic().filter(function (p) { return p.subject === subject; });
  }
  function soSubjects() {
    var seen = {}, out = [];
    socratic().forEach(function (p) {
      if (!seen[p.subject]) { seen[p.subject] = true; out.push(p.subject); }
    });
    return out;
  }
  function normText(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/[.,!?~·'"“”‘’()\-_/]/g, "");
  }
  /** 한 단계 답안에서 핵심 낱말 묶음을 짚었는지 검사 */
  function soStepCheck(step, answer) {
    var raw = String(answer == null ? "" : answer).trim();
    var text = normText(raw);
    var kws = (step && step.keywords) || [];
    var matched = [], missed = [];
    kws.forEach(function (alts) {
      var hit = false;
      for (var i = 0; i < alts.length; i++) {
        var n = normText(alts[i]);
        if (n && text.indexOf(n) >= 0) { hit = true; break; }
      }
      if (hit) matched.push(alts[0]); else missed.push(alts[0]);
    });
    var total = kws.length;
    return {
      matched: matched, missed: missed, hits: matched.length, total: total,
      pct: total ? Math.round((matched.length / total) * 100) : 0,
      empty: text.length === 0, length: raw.length
    };
  }
  /** 세 단계 답안 전체 채점 — 모범 논리와 비교용 */
  function soScore(problem, answers) {
    var arr = answers || [];
    var out = { steps: [], hits: 0, total: 0, score: 0, level: "모범 논리와 다시 비교해 봐요", chars: 0, answered: 0 };
    if (!problem) return out;
    (problem.steps || []).forEach(function (st, i) {
      var c = soStepCheck(st, arr[i] || "");
      out.steps.push(c);
      out.hits += c.hits;
      out.total += c.total;
      out.chars += c.length;
      if (!c.empty) out.answered += 1;
    });
    out.score = out.total ? Math.round((out.hits / out.total) * 100) : 0;
    out.level = out.score >= 80 ? "아주 탄탄해요" : (out.score >= 50 ? "핵심은 잡았어요" : "모범 논리와 다시 비교해 봐요");
    return out;
  }
  function soSummary(recMap) {
    var list = socratic();
    var out = { done: 0, total: list.length, avg: 0, scored: 0 };
    var sum = 0;
    list.forEach(function (p) {
      var r = recMap && recMap[p.id];
      if (r && r.done) {
        out.done += 1;
        if (typeof r.score === "number") { sum += r.score; out.scored += 1; }
      }
    });
    out.avg = out.scored ? Math.round(sum / out.scored) : 0;
    return out;
  }
  /** 3단계 입력을 마치기 위한 최소 글자 수 (너무 짧은 답을 걸러 냅니다) */
  function soMinLength() { return 4; }

  /* ---------------- ② 공부타입 자가진단 ---------------- */
  function typeQuestions() { return (LV().studyType && LV().studyType.questions) || []; }
  function typeList() { return (LV().studyType && LV().studyType.types) || []; }
  function typeById(id) {
    var list = typeList();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function typeAnswered(answers) {
    var qs = typeQuestions();
    var n = 0;
    for (var i = 0; i < qs.length; i++) {
      var a = answers && answers[i];
      if (typeof a === "number" && qs[i].choices[a]) n += 1;
    }
    return n;
  }
  /** 응답(보기 index 배열)으로 6타입 점수 계산 */
  function typeScore(answers) {
    var qs = typeQuestions();
    var ts = typeList();
    var raw = {}, max = {};
    ts.forEach(function (t) { raw[t.id] = 0; max[t.id] = 0; });
    qs.forEach(function (q, qi) {
      var best = {};
      (q.choices || []).forEach(function (c) {
        if (raw[c.t] === undefined) return;
        if (!best[c.t]) best[c.t] = 2;
      });
      Object.keys(best).forEach(function (k) { max[k] += best[k]; });
      var a = answers && answers[qi];
      if (typeof a === "number" && q.choices && q.choices[a]) {
        var t = q.choices[a].t;
        if (raw[t] !== undefined) raw[t] += 2;
      }
    });
    var scores = {};
    ts.forEach(function (t) { scores[t.id] = max[t.id] ? Math.round((raw[t.id] / max[t.id]) * 100) : 0; });
    var ranked = ts.map(function (t) { return { id: t.id, raw: raw[t.id], pct: scores[t.id] }; });
    var order = {};
    ts.forEach(function (t, i) { order[t.id] = i; });
    ranked.sort(function (a, b) { return b.raw - a.raw || order[a.id] - order[b.id]; });
    return {
      raw: raw, max: max, scores: scores, ranked: ranked,
      primary: ranked[0] ? ranked[0].id : null,
      secondary: ranked[1] ? ranked[1].id : null,
      answered: typeAnswered(answers), total: qs.length
    };
  }

  /* ---------------- ③ 고교학점제·생기부 셀프 점검 보드 ---------------- */
  function recordStages() { return (LV().record && LV().record.stages) || []; }
  function recordTypes() { return (LV().record && LV().record.types) || []; }
  function recordStage(id) {
    var list = recordStages();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0] || null;
  }
  function recordTypeOf(id) {
    var list = recordTypes();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return { id: id, emoji: "📌" };
  }
  /** 기본 항목 + 사용자가 추가한 항목을 합쳐 체크·메모를 붙입니다 */
  function recordItems(stageId, userStage) {
    var st = recordStage(stageId);
    if (!st) return [];
    var u = userStage || {};
    var doneMap = u.done || {};
    var memoMap = u.memo || {};
    var out = (st.items || []).map(function (it) {
      return {
        id: it.id, type: it.type, subject: it.subject, title: it.title,
        done: !!doneMap[it.id], memo: typeof memoMap[it.id] === "string" ? memoMap[it.id] : "", custom: false
      };
    });
    (u.custom || []).forEach(function (c) {
      if (!c || !c.id) return;
      out.push({
        id: c.id, type: c.type || "활동", subject: c.subject || "", title: c.title || "",
        done: !!c.done, memo: typeof c.memo === "string" ? c.memo : "", custom: true
      });
    });
    return out;
  }
  function recordProgress(items) {
    var out = { total: 0, done: 0, pct: 0, byType: {} };
    recordTypes().forEach(function (t) { out.byType[t.id] = { done: 0, total: 0 }; });
    (items || []).forEach(function (it) {
      out.total += 1;
      if (it.done) out.done += 1;
      var b = out.byType[it.type] || (out.byType[it.type] = { done: 0, total: 0 });
      b.total += 1;
      if (it.done) b.done += 1;
    });
    out.pct = out.total ? Math.round((out.done / out.total) * 100) : 0;
    return out;
  }
  /** 세 단계 전체 요약(홈 카드용) */
  function recordSummary(recState) {
    var out = { stages: {}, total: 0, done: 0, pct: 0, currentStage: (recState && recState.stage) || "elem" };
    recordStages().forEach(function (st) {
      var u = recState && recState.items && recState.items[st.id];
      var p = recordProgress(recordItems(st.id, u));
      out.stages[st.id] = p;
      out.total += p.total;
      out.done += p.done;
    });
    out.pct = out.total ? Math.round((out.done / out.total) * 100) : 0;
    return out;
  }

  global.KingLivedu = {
    socratic: socratic,
    soById: soById,
    soBySubject: soBySubject,
    soSubjects: soSubjects,
    soMinLength: soMinLength,
    normText: normText,
    soStepCheck: soStepCheck,
    soScore: soScore,
    soSummary: soSummary,
    typeQuestions: typeQuestions,
    typeList: typeList,
    typeById: typeById,
    typeAnswered: typeAnswered,
    typeScore: typeScore,
    recordStages: recordStages,
    recordTypes: recordTypes,
    recordStage: recordStage,
    recordTypeOf: recordTypeOf,
    recordItems: recordItems,
    recordProgress: recordProgress,
    recordSummary: recordSummary
  };
})(typeof window !== "undefined" ? window : this);
