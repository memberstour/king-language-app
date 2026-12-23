/* 킹아카데미 — 통합 전과목 학습 허브 화면과 흐름
 * 순수 DOM + Web Speech API, 외부 라이브러리 없음.
 */
(function (global) {
  "use strict";

  var ACAD = global.KING_ACADEMY;
  var S = global.KingAcadStore;

  /* ---------------- 아이콘 ---------------- */
  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICONS = {
    home: SVG + '<path d="M4 11 12 4l8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/></svg>',
    grid: SVG + '<rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/></svg>',
    exam: SVG + '<rect x="4.5" y="4.5" width="15" height="16" rx="2.6"/><path d="M9 4.5V3h6v1.5"/><path d="M8.6 12.2l2 2 4-4"/><path d="M8.6 17.2h6.8"/></svg>',
    chart: SVG + '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/></svg>',
    brain: SVG + '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-1 5.2A3 3 0 0 0 8 18a3 3 0 0 0 4 1.6V4.9A2.6 2.6 0 0 0 9 4.5Z"/><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 1 5.2A3 3 0 0 1 16 18a3 3 0 0 1-4 1.6"/></svg>',
    book: SVG + '<path d="M4 4.6h5.4a2.6 2.6 0 0 1 2.6 2.6V20a2.6 2.6 0 0 0-2.6-2.6H4V4.6Z"/><path d="M20 4.6h-5.4A2.6 2.6 0 0 0 12 7.2V20a2.6 2.6 0 0 1 2.6-2.6H20V4.6Z"/></svg>',
    pencil: SVG + '<path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/><path d="M13.5 7.5l3 3"/></svg>',
    check: SVG + '<path d="M5 12.5 10 17l9-10"/></svg>',
    chevron: SVG + '<path d="M9 5l7 7-7 7"/></svg>',
    back: SVG + '<path d="M15 5l-7 7 7 7"/></svg>',
    speaker: SVG + '<path d="M4 10v4h3.5L13 18V6L7.5 10H4Z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/></svg>',
    printer: SVG + '<path d="M7 8V4.5h10V8"/><path d="M7 17H5.4A1.4 1.4 0 0 1 4 15.6v-5.2A1.4 1.4 0 0 1 5.4 9h13.2A1.4 1.4 0 0 1 20 10.4v5.2A1.4 1.4 0 0 1 18.6 17H17"/><path d="M7 13.5h10V21H7z"/></svg>',
    refresh: SVG + '<path d="M4 12a8 8 0 1 1 3 6.2"/><path d="M4 20v-5h5"/></svg>',
    flame: SVG + '<path d="M12 3s5 4.2 5 8.4A5 5 0 0 1 7 11.4C7 7.2 12 3 12 3Z"/><path d="M12 20a2.6 2.6 0 0 0 2.6-2.6c0-1.7-2.6-3.9-2.6-3.9s-2.6 2.2-2.6 3.9A2.6 2.6 0 0 0 12 20Z"/></svg>',
    bolt: SVG + '<path d="M13 3 5 14h5l-1 7 8-11h-5l1-7Z"/></svg>',
    flask: SVG + '<path d="M9 3h6"/><path d="M10 3v6.5L5.6 17a3 3 0 0 0 2.6 4.5h7.6A3 3 0 0 0 18.4 17L14 9.5V3"/><path d="M7.5 14h9"/></svg>',
    map: SVG + '<path d="M9 4 4 6v14l5-2 6 2 5-2V4l-5 2-6-2Z"/><path d="M9 4v14"/><path d="M15 6v14"/></svg>',
    clock: SVG + '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    link: SVG + '<path d="M9.5 14.5 14.5 9.5"/><path d="M7.5 16.5a3.5 3.5 0 0 1 0-5l2-2"/><path d="M16.5 7.5a3.5 3.5 0 0 1 0 5l-2 2"/></svg>',
    close: SVG + '<path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>'
  };

  /* ---------------- 작은 도우미 ---------------- */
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
    appendAll(node, children);
    return node;
  }
  function appendAll(node, children) {
    if (children === null || typeof children === "undefined" || children === false) return;
    if (Array.isArray(children)) { children.forEach(function (c) { appendAll(node, c); }); return; }
    if (typeof children === "string" || typeof children === "number") { node.appendChild(document.createTextNode(String(children))); return; }
    node.appendChild(children);
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function icon(name, cls) { return el("span", { class: "ico " + (cls || ""), html: ICONS[name] || "" }); }
  function bar(pct, tone) {
    var p = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    return el("div", { class: "bar " + (tone || "") }, [el("span", { style: "width:" + p + "%" })]);
  }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(list, n, exclude) {
    return shuffle(list.filter(function (x) { return x !== exclude; })).slice(0, n);
  }
  function pct(n, total) { return total ? Math.round((n / total) * 100) : 0; }
  function subjectOf(id) {
    for (var i = 0; i < ACAD.subjects.length; i++) if (ACAD.subjects[i].id === id) return ACAD.subjects[i];
    return { id: id, name: id, emoji: "📘", tone: id };
  }
  function ownSubjects() { return ACAD.subjects.filter(function (s) { return s.own; }); }
  function mainSubjects() { return ACAD.subjects.filter(function (s) { return !s.extra; }); }

  /* ---------------- 문제 목록 만들기 ---------------- */
  function makeChoice(correct, wrongs) {
    var arr = [correct].concat(wrongs).slice(0, 4);
    arr = shuffle(arr);
    return { choices: arr, answer: arr.indexOf(correct) };
  }

  var POOL = [];
  function buildPool() {
    POOL = [];
    var kor = ACAD.kor;

    kor.passages.forEach(function (p) {
      p.questions.forEach(function (q, i) {
        POOL.push({
          id: "kor-" + p.id + "-q" + i, subject: "kor", unit: "지문:" + p.id, unitTitle: p.title,
          skill: "독해", q: q.q, choices: q.choices, answer: q.answer, why: q.why, passageId: p.id
        });
      });
    });

    var means = kor.words.map(function (w) { return w.mean; });
    kor.words.forEach(function (w, i) {
      var c = makeChoice(w.mean, pick(means, 3, w.mean));
      POOL.push({
        id: "kor-word-" + i, subject: "kor", unit: "어휘", unitTitle: "어휘",
        skill: "어휘", q: "‘" + w.w + "’의 뜻으로 알맞은 것은?", choices: c.choices, answer: c.answer,
        why: "‘" + w.w + "’는 " + w.mean + " — " + w.ex
      });
    });

    var provMeans = kor.proverbs.map(function (p) { return p.mean; });
    kor.proverbs.forEach(function (p, i) {
      var c = makeChoice(p.mean, pick(provMeans, 3, p.mean));
      POOL.push({
        id: "kor-prov-" + i, subject: "kor", unit: "속담", unitTitle: "속담",
        skill: "속담", q: "속담 ‘" + p.s + "’의 뜻으로 알맞은 것은?", choices: c.choices, answer: c.answer,
        why: p.s + " — " + p.mean
      });
    });

    kor.dictation.forEach(function (d, i) {
      var others = kor.dictation.filter(function (x) { return x.id !== d.id; }).map(function (x) { return x.text; });
      var c = makeChoice(d.text, pick(others, 3));
      POOL.push({
        id: "kor-dict-" + i, subject: "kor", unit: "받아쓰기", unitTitle: "받아쓰기",
        skill: "듣기", q: "문장을 듣고 맞게 적은 것을 고르세요.", choices: c.choices, answer: c.answer,
        why: "들은 문장: " + d.text, speak: d.text
      });
    });

    ACAD.sci.units.forEach(function (u) {
      u.quizzes.forEach(function (q, i) {
        POOL.push({
          id: "sci-" + u.id + "-q" + i, subject: "sci", unit: "탐구:" + u.id, unitTitle: u.title,
          skill: "개념", q: q.q, choices: q.choices, answer: q.answer, why: q.why
        });
      });
      u.experiments.forEach(function (q, i) {
        POOL.push({
          id: "sci-" + u.id + "-e" + i, subject: "sci", unit: "실험:" + u.id, unitTitle: u.title,
          skill: "실험 예측", q: q.q, choices: q.choices, answer: q.answer, why: q.why
        });
      });
    });

    ACAD.soc.units.forEach(function (u) {
      u.quizzes.forEach(function (q, i) {
        POOL.push({
          id: "soc-" + u.id + "-q" + i, subject: "soc", unit: "사회:" + u.id, unitTitle: u.title,
          skill: "개념", q: q.q, choices: q.choices, answer: q.answer, why: q.why
        });
      });
      (u.materials || []).forEach(function (m, i) {
        POOL.push({
          id: "soc-" + u.id + "-m" + i, subject: "soc", unit: "자료:" + u.id, unitTitle: u.title,
          skill: "자료 읽기", q: m.q, choices: m.choices, answer: m.answer, why: m.why, material: m.material
        });
      });
    });

    ACAD.hist.eras.forEach(function (e) {
      e.quizzes.forEach(function (q, i) {
        POOL.push({
          id: "hist-" + e.id + "-q" + i, subject: "hist", unit: "시대:" + e.id, unitTitle: e.name,
          skill: "시대 흐름", q: q.q, choices: q.choices, answer: q.answer, why: q.why
        });
      });
    });

    (ACAD.readings || []).forEach(function (r) {
      r.questions.forEach(function (q, i) {
        POOL.push({
          id: "read-" + r.id + "-q" + i, subject: r.subject, unit: "문해:" + r.id, unitTitle: r.title,
          skill: q.skill || "문해력", q: q.q, choices: q.choices, answer: q.answer, why: q.why, readingId: r.id
        });
      });
    });

    ["eng", "math", "hanja"].forEach(function (sid) {
      (ACAD[sid].items || []).forEach(function (q, i) {
        POOL.push({
          id: sid + "-" + i, subject: sid, unit: "확인:" + sid, unitTitle: subjectOf(sid).name + " 확인",
          skill: "확인 문제", q: q.q, choices: q.choices, answer: q.answer, why: q.why
        });
      });
    });

    return POOL;
  }
  function itemById(id) {
    for (var i = 0; i < POOL.length; i++) if (POOL[i].id === id) return POOL[i];
    return null;
  }
  function bySubject(sid) { return POOL.filter(function (it) { return it.subject === sid; }); }
  function byUnit(sid, unit) {
    return POOL.filter(function (it) { return it.subject === sid && it.unit === unit; });
  }

  /* ---------------- 개념 스팟 (약점 클리닉) ---------------- */
  var SPOTS = [];

  function buildSpots() {
    SPOTS = [];
    var map = ACAD.spotMap || {};

    ["sci", "soc"].forEach(function (sid) {
      var units = sid === "sci" ? ACAD.sci.units : ACAD.soc.units;
      var conf = map[sid] || {};
      units.forEach(function (u) {
        var c = conf[u.id] || { quiz: [], exp: [], mat: [] };
        var byConcept = {};
        (u.concepts || []).forEach(function (k, ci) { byConcept[ci] = { keys: [], items: [] }; });
        (c.quiz || []).forEach(function (ci, qi) {
          if (!byConcept[ci]) return;
          byConcept[ci].items.push(sid + "-" + u.id + "-q" + qi);
        });
        (c.exp || []).forEach(function (ci, qi) {
          if (!byConcept[ci]) return;
          byConcept[ci].items.push(sid + "-" + u.id + "-e" + qi);
        });
        (c.mat || []).forEach(function (ci, qi) {
          if (!byConcept[ci]) return;
          byConcept[ci].items.push(sid + "-" + u.id + "-m" + qi);
        });
        Object.keys(byConcept).forEach(function (ci) {
          var k = u.concepts[ci];
          var b = byConcept[ci];
          if (!b.items.length) return;
          SPOTS.push({
            id: sid + "-" + u.id + "-c" + ci, subject: sid, unit: u.id, unitTitle: u.title,
            name: k.key, summary: k.body, items: b.items
          });
        });
      });
    });

    ACAD.hist.eras.forEach(function (e) {
      SPOTS.push({
        id: "spot-" + e.id, subject: "hist", unit: e.id, unitTitle: e.name,
        name: e.name, summary: e.summary + " " + (e.points || []).join(" "),
        items: e.quizzes.map(function (_, i) { return "hist-" + e.id + "-q" + i; })
      });
    });

    ACAD.kor.passages.forEach(function (p) {
      SPOTS.push({
        id: "spot-" + p.id, subject: "kor", unit: "지문:" + p.id, unitTitle: p.title,
        name: p.title, summary: p.intro + " 핵심 낱말: " + p.keywords.join(", ") + ".",
        items: p.questions.map(function (_, i) { return "kor-" + p.id + "-q" + i; })
      });
    });

    (ACAD.korSpots || []).forEach(function (sp) {
      var items = [];
      if (sp.kind === "words") items = sp.idx.map(function (i) { return "kor-word-" + i; });
      else if (sp.kind === "prov") items = sp.idx.map(function (i) { return "kor-prov-" + i; });
      else if (sp.kind === "dict") items = sp.idx.map(function (i) { return "kor-dict-" + i; });
      SPOTS.push({ id: sp.id, subject: "kor", unit: sp.kind, unitTitle: sp.name, name: sp.name, summary: sp.summary, items: items });
    });

    (ACAD.linkedSpots || []).forEach(function (sp) {
      SPOTS.push({
        id: sp.id, subject: sp.subject, unit: "확인:" + sp.subject, unitTitle: sp.name,
        name: sp.name, summary: sp.summary,
        items: sp.idx.map(function (i) { return sp.subject + "-" + i; })
      });
    });

    (ACAD.readings || []).forEach(function (r) {
      SPOTS.push({
        id: "spot-" + r.id, subject: r.subject, unit: "문해:" + r.id, unitTitle: r.title,
        name: r.title, summary: r.intro + " 낱말: " + r.words.map(function (w) { return w.w + "(" + w.mean + ")"; }).join(", "),
        items: r.questions.map(function (_, i) { return "read-" + r.id + "-q" + i; })
      });
    });
    return SPOTS;
  }

  function spotById(id) {
    for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i].id === id) return SPOTS[i];
    return null;
  }

  function spotStats() {
    return SPOTS.map(function (sp) {
      var right = 0, wrong = 0;
      sp.items.forEach(function (id) {
        var r = S.itemRecord(id);
        right += r.right;
        wrong += r.wrong;
      });
      var c = S.clinicOf(sp.id);
      return {
        spot: sp, right: right, wrong: wrong,
        score: (right + wrong) ? Math.round((right / (right + wrong)) * 100) : 0,
        done: c.done, tries: right + wrong
      };
    });
  }

  function weakSpots(n) {
    return spotStats().filter(function (x) { return x.wrong > 0 && !x.done; })
      .sort(function (a, b) { return b.wrong - a.wrong || a.score - b.score; })
      .slice(0, n || 3);
  }

  function unitSpots(subject, unit) {
    return SPOTS.filter(function (sp) { return sp.subject === subject && sp.unit === unit; });
  }

  /* ---------------- 오늘의 미션 (자동 시간표) ---------------- */
  var GRADES = ["초3", "초4", "초5", "초6"];
  var GOALS = [
    { id: "basic", name: "기본" },
    { id: "exam", name: "시험 대비" },
    { id: "reading", name: "문해력" }
  ];

  function missionPlan(grade, goal) {
    var g = grade || "초4";
    var plan = [];
    if (g === "초3") {
      plan = [
        { subject: "kor", min: 5, title: "국어 어휘 5문항", kind: "quiz", unit: "어휘", count: 5 },
        { subject: "eng", min: 5, title: "영어 확인 3문항", kind: "quiz", count: 3 },
        { subject: "math", min: 5, title: "수학 확인 3문항", kind: "quiz", count: 3 },
        { subject: "sci", min: 5, title: "과학 개념 3문항", kind: "quiz", count: 3 }
      ];
    } else if (g === "초5") {
      plan = [
        { subject: "kor", min: 5, title: "국어 지문 1편", kind: "reading", count: 0 },
        { subject: "math", min: 5, title: "수학 확인 5문항", kind: "quiz", count: 5 },
        { subject: "sci", min: 5, title: "과학 5문항", kind: "quiz", count: 5 },
        { subject: "hist", min: 5, title: "한국사 3문항", kind: "quiz", count: 3 }
      ];
    } else if (g === "초6") {
      plan = [
        { subject: "kor", min: 5, title: "국어 독해 5문항", kind: "quiz", unit: "지문", count: 5 },
        { subject: "eng", min: 5, title: "영어 5문항", kind: "quiz", count: 5 },
        { subject: "math", min: 5, title: "수학 5문항", kind: "quiz", count: 5 },
        { subject: "soc", min: 5, title: "사회 5문항", kind: "quiz", count: 5 }
      ];
    } else {
      plan = [
        { subject: "kor", min: 5, title: "국어 어휘 5문항", kind: "quiz", unit: "어휘", count: 5 },
        { subject: "eng", min: 5, title: "영어 확인 5문항", kind: "quiz", count: 5 },
        { subject: "math", min: 5, title: "수학 확인 5문항", kind: "quiz", count: 5 },
        { subject: "sci", min: 5, title: "과학 3문항", kind: "quiz", count: 3 }
      ];
    }
    if (goal === "exam") {
      plan[plan.length - 1] = { subject: "clinic", min: 5, title: "약점 클리닉 1스팟", kind: "clinic", count: 0 };
    } else if (goal === "reading") {
      plan[0] = { subject: "kor", min: 5, title: "교과 문해력 1편", kind: "reading", count: 0 };
    }
    return plan;
  }

  function todayMission() {
    var m = S.missionGet();
    var today = S.dateKey();
    if (m && m.date === today && m.cards && m.cards.length) return m;
    return null;
  }

  function createMission(grade, goal) {
    var prev = S.missionGet();
    var g = grade || (prev && prev.grade) || "초4";
    var gl = goal || (prev && prev.goal) || "basic";
    var plan = missionPlan(g, gl);
    var today = S.dateKey();
    var cards = plan.map(function (p, i) {
      return {
        id: "m-" + today + "-" + i,
        subject: p.subject,
        title: p.title,
        desc: p.kind === "clinic" ? "가장 약한 개념부터" : p.kind === "reading" ? "읽고 3문항" : (p.count || 3) + "문항 · 약 " + p.min + "분",
        kind: p.kind,
        target: p.unit || "",
        count: p.count || 0,
        done: false
      };
    });
    var m = { date: today, grade: g, goal: gl, cards: cards, doneAt: null };
    S.missionSave(m);
    return m;
  }

  function startMissionCard(card) {
    if (!card) return;
    if (card.kind === "clinic") { go("clinic"); return; }
    if (card.kind === "reading") {
      var r = pickReading(card.subject);
      UI.readingId = r.id;
      go("readingDetail");
      return;
    }
    var items = bySubject(card.subject);
    if (card.target) items = items.filter(function (it) { return it.unit === card.target; });
    if (!items.length) items = bySubject(card.subject);
    startQuiz(shuffle(items).slice(0, card.count || 3), card.title, "mission", { missionCard: card.id });
  }

  /* ---------------- D-Day 챌린지 ---------------- */
  function ddayUnitOptions() {
    var out = [];
    ACAD.sci.units.forEach(function (u) { out.push({ key: "sci|" + u.id, subject: "sci", unit: u.id, title: u.title, emoji: u.emoji }); });
    ACAD.soc.units.forEach(function (u) { out.push({ key: "soc|" + u.id, subject: "soc", unit: u.id, title: u.title, emoji: u.emoji }); });
    ACAD.hist.eras.forEach(function (u) { out.push({ key: "hist|" + u.id, subject: "hist", unit: u.id, title: u.name, emoji: u.emoji }); });
    ACAD.kor.passages.forEach(function (u) { out.push({ key: "kor|지문:" + u.id, subject: "kor", unit: "지문:" + u.id, title: u.title, emoji: "📖" }); });
    return out;
  }

  function ddayDays(ch) {
    if (!ch) return null;
    var d = new Date(ch.date + "T12:00:00");
    var today = new Date(S.dateKey() + "T12:00:00");
    return Math.ceil((d.getTime() - today.getTime()) / 86400000);
  }

  function ddayStages(ch) {
    if (!ch) return [];
    var out = [];
    ch.units.forEach(function (key) {
      var parts = String(key).split("|");
      var subject = parts[0], unit = parts[1];
      var spots = unitSpots(subject, unit);
      var clinicDone = spots.length ? spots.every(function (sp) { return S.clinicOf(sp.id).done; }) : false;
      out.push({
        key: key, subject: subject, unit: unit,
        concept: !!ch.concepts[key],
        master: !!ch.masters[key],
        clinic: clinicDone && spots.length > 0
      });
    });
    return out;
  }

  function ddayProgress(ch) {
    var stages = ddayStages(ch);
    if (!stages.length) return { done: 0, total: 0, pct: 0, stages: [] };
    var done = 0;
    stages.forEach(function (s) { done += (s.concept ? 1 : 0) + (s.master ? 1 : 0) + (s.clinic ? 1 : 0); });
    var total = stages.length * 3;
    return { done: done, total: total, pct: Math.round((done / total) * 100), stages: stages };
  }

  function unitTitleOf(subject, unit) {
    var hit = null;
    ddayUnitOptions().forEach(function (o) { if (o.subject === subject && o.unit === unit) hit = o; });
    if (hit) return hit.title;
    var sp = null;
    SPOTS.forEach(function (s) { if (s.subject === subject && s.unit === unit) sp = s; });
    return sp ? sp.unitTitle : unit;
  }

  /* ---------------- 교과 연계 문해력 ---------------- */
  function pickReading(subject) {
    var list = (ACAD.readings || []).filter(function (r) { return !subject || r.subject === subject; });
    if (!list.length) list = ACAD.readings || [];
    var undone = list.filter(function (r) { return !readingDone(r.id); });
    var pool = undone.length ? undone : list;
    return pool[Math.floor(Math.random() * pool.length)] || list[0];
  }

  function readingDone(id) {
    var r = null;
    (ACAD.readings || []).forEach(function (x) { if (x.id === id) r = x; });
    if (!r) return false;
    return r.questions.every(function (_, i) { return S.itemRecord("read-" + r.id + "-q" + i).right > 0; });
  }

  function readingById(id) {
    var hit = null;
    (ACAD.readings || []).forEach(function (r) { if (r.id === id) hit = r; });
    return hit;
  }

  /** 여러 과목에서 고르게 뽑아 통합 평가지를 만듭니다. */
  function pickBalanced(count) {
    var subs = mainSubjects().map(function (s) { return s.id; });
    var buckets = subs.map(function (id) { return shuffle(bySubject(id)); });
    var out = [];
    var i = 0;
    var guard = 0;
    while (out.length < count && guard < 500) {
      guard += 1;
      var b = buckets[i % buckets.length];
      if (b.length) out.push(b.shift());
      i += 1;
      if (buckets.every(function (x) { return !x.length; })) break;
    }
    return shuffle(out);
  }

  /** 오답을 먼저 섞어 복습 세트를 만듭니다. */
  function pickWrong(count) {
    var ids = S.wrongIds();
    var items = ids.map(itemById).filter(Boolean);
    items = shuffle(items);
    return items.slice(0, count || 10);
  }

  /* ---------------- 음성 ---------------- */
  var Speech = (function () {
    var supported = typeof global.speechSynthesis !== "undefined" && typeof global.SpeechSynthesisUtterance !== "undefined";
    function speak(text, rate) {
      if (!supported || !text) return false;
      try {
        global.speechSynthesis.cancel();
        var u = new global.SpeechSynthesisUtterance(text);
        u.lang = "ko-KR";
        u.rate = rate || 0.95;
        global.speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    }
    function stop() {
      if (!supported) return;
      try { global.speechSynthesis.cancel(); } catch (e) { /* noop */ }
    }
    return { supported: supported, speak: speak, stop: stop };
  })();

  function toast(msg) {
    var host = document.getElementById("toast");
    if (!host) return;
    clear(host);
    host.appendChild(el("div", { class: "toast-inner", text: msg }));
    host.classList.add("is-on");
    if (typeof setTimeout === "function") setTimeout(function () { host.classList.remove("is-on"); }, 2200);
  }

  /* ---------------- 상태 ---------------- */
  var UI = {
    view: "home",
    subject: null,
    unit: null,
    korTool: null,
    passageId: null,
    run: null,
    result: null,
    report: { tab: "score" },
    gaeb: { subject: "kor", step: "recall", recall: "", explain: "", picked: {}, checked: false, checklist: [false, false, false] },
    printKind: "sheet",
    printCount: 15,
    sheet: null,
    examCount: 10,
    clinic: null,
    clinicFilter: null,
    dday: { name: "", date: "", units: {} },
    readingId: null,
    plato: { textId: null, readStep: 1, talkInput: "", talkHint: false, writeStep: 1, rubric: null, lastReply: "", reportTextId: null, checks: [false, false, false], step1Fb: null, step2Fb: null, step3Fb: null }
  };
  var roots = { top: null, main: null, tab: null };
  var TABS = [
    { id: "home", label: "홈", icon: "home" },
    { id: "subjects", label: "과목", icon: "grid" },
    { id: "exam", label: "평가", icon: "exam" },
    { id: "report", label: "리포트", icon: "chart" },
    { id: "gaeb", label: "개뼈노트", icon: "brain" }
  ];

  function go(view) {
    Speech.stop();
    UI.view = view;
    render();
  }

  function openSubject(sid) {
    UI.subject = sid;
    UI.unit = null;
    UI.korTool = null;
    go("subject");
  }

  function startQuiz(items, title, mode, extra) {
    if (!items || !items.length) { toast("문제가 없어요."); return; }
    var x = extra || {};
    UI.run = {
      items: items, idx: 0, picked: null, correct: 0, mode: mode || "practice", title: title, answers: [],
      missionCard: x.missionCard || null, ddayUnit: x.ddayUnit || null, readingId: x.readingId || null
    };
    go("quiz");
  }

  function startExam(count) {
    var n = count || UI.examCount || 10;
    startQuiz(pickBalanced(n), "통합 평가 " + n + "문항", "exam");
  }

  /* ---------------- 공통 조각 ---------------- */
  function ring(p, label) {
    var r = 26, circ = 2 * Math.PI * r;
    var len = (circ * Math.max(0, Math.min(100, p))) / 100;
    var svg = '<svg viewBox="0 0 64 64" width="66" height="66" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="7"/>' +
      '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="' +
      len.toFixed(1) + " " + circ.toFixed(1) + '" transform="rotate(-90 32 32)"/></svg>';
    return el("div", { class: "ring", html: svg }, [
      el("span", { class: "ring-num", text: p + "%" }),
      el("span", { class: "ring-cap", text: label || "진도" })
    ]);
  }

  function subjectChip(s) {
    var st = STATS[s.id] || { progress: 0, score: 0, total: 0 };
    return el("button", {
      class: "ac-sub ac-t-" + s.tone, type: "button", id: "acSub-" + s.id,
      on: { click: function () { openSubject(s.id); } }
    }, [
      el("span", { class: "ac-sub-emoji", text: s.emoji }),
      el("div", { class: "ac-sub-copy" }, [
        el("span", { class: "ac-sub-name", text: s.name }),
        el("span", { class: "ac-sub-desc", text: st.tries ? "점수 " + st.score + "점 · 진도 " + st.progress + "%" : s.desc })
      ]),
      el("span", { class: "ac-sub-pct", text: st.progress + "%" })
    ]);
  }

  var STATS = {};

  /* ---------------- 홈 ---------------- */
  function viewHome() {
    var st = S.streakInfo();
    var wrap = el("div", { class: "view ac-home" });
    var totals = mainSubjects().reduce(function (n, s) {
      var x = STATS[s.id];
      return n + (x ? x.seen : 0);
    }, 0);

    wrap.appendChild(el("section", { class: "ac-hero" }, [
      el("div", { class: "ac-hero-top" }, [
        el("div", { class: "ac-hero-copy" }, [
          el("p", { class: "ac-hero-hello", text: "킹아카데미 · 7과목 통합 학습" }),
          el("h1", { class: "ac-hero-title", text: "오늘도 30분, 전과목 골고루" }),
          el("p", { class: "ac-hero-sub", text: "국어·영어·수학·과학·사회·한자·한국사를 한 화면에서 보고, 배운 것은 개뼈노트로 되새깁니다." })
        ]),
        ring(Math.min(100, Math.round((totals / Math.max(1, POOL.length)) * 100)), "전체 진도")
      ]),
      el("div", { class: "ac-hero-meta" }, [
        el("span", {}, [icon("bolt", "ac-ico"), el("span", { text: "오늘 " + S.todayXp() + " XP" })]),
        el("span", {}, [icon("flame", "ac-ico"), el("span", { text: st.count > 0 ? st.count + "일 연속" : "오늘부터" })]),
        el("span", {}, [icon("book", "ac-ico"), el("span", { text: "푼 문항 " + totals + " / " + POOL.length })])
      ])
    ]));

    wrap.appendChild(missionHomeCard());
    wrap.appendChild(ddayHomeCard());
    wrap.appendChild(clinicHomeCard());
    wrap.appendChild(readingHomeCard());
    wrap.appendChild(platoHomeCard());
    wrap.appendChild(classdayHomeCard());
    wrap.appendChild(v4HomeCard());
    wrap.appendChild(liveduHomeCard());

    /* 7과목 대시보드 */
    var head = el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "7과목 진도와 점수" }),
      el("button", { class: "ac-mini-btn", type: "button", on: { click: function () { go("report"); } } }, ["리포트 보기"])
    ]);
    wrap.appendChild(head);
    var grid = el("div", { class: "ac-subgrid", id: "acSubGrid" });
    mainSubjects().forEach(function (s) {
      var stt = STATS[s.id] || { progress: 0, score: 0, total: 0, tries: 0 };
      grid.appendChild(el("button", {
        class: "ac-card ac-t-" + s.tone, type: "button", id: "acDash-" + s.id,
        on: { click: function () { openSubject(s.id); } }
      }, [
        el("div", { class: "ac-card-top" }, [
          el("span", { class: "ac-card-emoji", text: s.emoji }),
          el("span", { class: "ac-card-name", text: s.name }),
          el("span", { class: "ac-card-score", text: stt.tries ? stt.score + "점" : "—" })
        ]),
        bar(stt.progress, "ac-" + s.tone),
        el("div", { class: "ac-card-foot" }, [
          el("span", { text: "진도 " + stt.progress + "%" }),
          el("span", { text: "문항 " + stt.seen + " / " + stt.total })
        ])
      ]));
    });
    wrap.appendChild(grid);

    /* 오늘의 평가 */
    var examCard = el("section", { class: "card ac-examcard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "🧪 전 영역 자동출제" }),
        el("span", { class: "ac-sec-right", text: "7과목 고르게" })
      ]),
      el("p", { class: "ac-note", text: "5·10·15문항을 고르면 과목이 골고루 섞여 나옵니다. 틀린 문제는 오답노트에 쌓여요." })
    ]);
    var examBtns = el("div", { class: "ac-exam-btns" });
    [5, 10, 15].forEach(function (n) {
      examBtns.appendChild(el("button", {
        class: "ac-exam-btn", type: "button", id: "acExam" + n,
        on: { click: function () { UI.examCount = n; startExam(n); } }
      }, [n + "문항"]));
    });
    examCard.appendChild(examBtns);
    wrap.appendChild(examCard);

    /* 함께 쓰는 앱 */
    wrap.appendChild(el("div", { class: "ac-sec-head" }, [el("h2", { text: "함께 쓰는 앱" })]));
    var links = el("div", { class: "ac-links" });
    ACAD.subjects.filter(function (s) { return !!s.link; }).forEach(function (s) {
      links.appendChild(el("a", { class: "ac-link", href: s.link }, [
        el("span", { class: "ac-link-name", text: s.emoji + " " + (s.appName || s.name) }),
        el("span", { class: "ac-link-desc", text: s.name === "입문 3언어" ? "입문 3언어" : s.name + " 학습" })
      ]));
    });
    wrap.appendChild(links);

    return wrap;
  }

  /* ---------------- 과목 목록 ---------------- */
  function viewSubjects() {
    var wrap = el("div", { class: "view ac-subjects" });
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("h1", { class: "ac-vtitle", text: "과목" }),
      el("p", { class: "ac-vsub", text: "국어·과학·사회·한국사는 여기서 직접 배우고, 영어·수학·한자는 각 앱과 함께 씁니다." })
    ]));
    var own = el("div", { class: "ac-subgrid ac-subgrid-wide" });
    ownSubjects().forEach(function (s) {
      var st = STATS[s.id] || { progress: 0, score: 0, total: 0, tries: 0 };
      own.appendChild(el("button", {
        class: "ac-card ac-t-" + s.tone, type: "button", id: "acList-" + s.id,
        on: { click: function () { openSubject(s.id); } }
      }, [
        el("div", { class: "ac-card-top" }, [
          el("span", { class: "ac-card-emoji", text: s.emoji }),
          el("span", { class: "ac-card-name", text: s.name }),
          el("span", { class: "ac-card-score", text: st.tries ? st.score + "점" : "—" })
        ]),
        el("span", { class: "ac-card-desc", text: s.desc }),
        bar(st.progress, "ac-" + s.tone),
        el("div", { class: "ac-card-foot" }, [
          el("span", { text: "진도 " + st.progress + "%" }),
          el("span", { text: "문항 " + st.seen + " / " + st.total })
        ])
      ]));
    });
    wrap.appendChild(own);

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "연동 과목" }),
      el("span", { class: "ac-sec-right", text: "앱과 함께" })
    ]));
    var linked = el("div", { class: "ac-subgrid ac-subgrid-wide" });
    ACAD.subjects.filter(function (s) { return !s.own; }).forEach(function (s) {
      var st = STATS[s.id] || { progress: 0, score: 0, total: 0, tries: 0 };
      linked.appendChild(el("button", {
        class: "ac-card ac-t-" + s.tone, type: "button", id: "acList-" + s.id,
        on: { click: function () { openSubject(s.id); } }
      }, [
        el("div", { class: "ac-card-top" }, [
          el("span", { class: "ac-card-emoji", text: s.emoji }),
          el("span", { class: "ac-card-name", text: s.name }),
          el("span", { class: "ac-card-score", text: st.tries ? st.score + "점" : "—" })
        ]),
        el("span", { class: "ac-card-desc", text: s.desc }),
        bar(st.progress, "ac-" + s.tone),
        el("div", { class: "ac-card-foot" }, [
          el("span", { text: "진도 " + st.progress + "%" }),
          el("span", { text: (s.appName || "") + (s.link ? " · 열기" : "") })
        ])
      ]));
    });
    wrap.appendChild(linked);
    return wrap;
  }

  /* ---------------- 과목 화면 ---------------- */
  function acBack(label, view) {
    return el("div", { class: "ac-nav" }, [
      el("button", {
        class: "ac-back", type: "button", id: "acBack",
        on: { click: function () { go(view || "subjects"); } }
      }, [icon("back", "ac-ico"), el("span", { text: label || "과목" })]),
      el("span", { class: "ac-nav-right", text: "킹아카데미" })
    ]);
  }

  function viewSubject() {
    var s = subjectOf(UI.subject);
    var st = STATS[s.id] || { progress: 0, score: 0, total: 0, seen: 0, tries: 0, right: 0, wrong: 0 };
    var wrap = el("div", { class: "view ac-subject ac-t-" + s.tone });
    wrap.appendChild(acBack("과목", "subjects"));

    wrap.appendChild(el("section", { class: "ac-shero ac-t-" + s.tone }, [
      el("div", { class: "ac-shero-top" }, [
        el("span", { class: "ac-shero-emoji", text: s.emoji }),
        el("div", {}, [
          el("h1", { class: "ac-shero-title", text: s.name }),
          el("p", { class: "ac-shero-sub", text: s.desc })
        ]),
        el("span", { class: "ac-shero-score", text: st.tries ? st.score + "점" : "시작 전" })
      ]),
      bar(st.progress, "ac-white"),
      el("div", { class: "ac-shero-foot" }, [
        el("span", { text: "진도 " + st.progress + "% · 문항 " + st.seen + " / " + st.total }),
        el("span", { text: "맞힌 문제 " + st.right + " · 틀린 문제 " + st.wrong })
      ])
    ]));

    if (s.id === "kor") {
      var tools = el("div", { class: "ac-toolgrid" });
      tools.appendChild(toolCard("📖", "지문 독해", ACAD.kor.passages.filter(function (p) { return S.isRead(p.id); }).length + " / " + ACAD.kor.passages.length + "편 읽음", function () { UI.korTool = "passages"; render(); }));
      tools.appendChild(toolCard("📝", "어휘 퀴즈", ACAD.kor.words.length + "단어 · 최고 " + (S.get().kor.words.best || 0) + "점", function () { startQuiz(shuffle(bySubject("kor").filter(function (it) { return it.unit === "어휘"; })), "국어 어휘", "kor-words"); }));
      tools.appendChild(toolCard("💬", "속담 퀴즈", ACAD.kor.proverbs.length + "속담 · 최고 " + (S.get().kor.proverbs.best || 0) + "점", function () { startQuiz(shuffle(bySubject("kor").filter(function (it) { return it.unit === "속담"; })), "국어 속담", "kor-proverbs"); }));
      tools.appendChild(toolCard("🎧", "받아쓰기", ACAD.kor.dictation.length + "문장 · 듣고 고르기", function () { startQuiz(shuffle(bySubject("kor").filter(function (it) { return it.unit === "받아쓰기"; })), "국어 받아쓰기", "kor-dict"); }));
      tools.appendChild(toolCard("📚", "플라토 독서토론논술", platoDoneCount() + " / " + platoTexts().length + "편 · 세 번 읽기·토론·논술", function () { go("plato"); }));
      wrap.appendChild(tools);

      if (UI.korTool === "passages") {
        wrap.appendChild(el("div", { class: "ac-sec-head" }, [el("h2", { text: "지문 6편" })]));
        var list = el("div", { class: "ac-list" });
        ACAD.kor.passages.forEach(function (p) {
          list.appendChild(el("button", {
            class: "ac-row" + (S.isRead(p.id) ? " is-done" : ""), type: "button", id: "acPassage-" + p.id,
            on: { click: function () { UI.passageId = p.id; go("passage"); } }
          }, [
            el("span", { class: "ac-row-no", text: String(p.no) }),
            el("div", { class: "ac-row-copy" }, [
              el("b", { text: p.title }),
              el("span", { text: p.kind + " · " + p.minutes + "분 · 독해 " + p.questions.length + "문항" + (S.isRead(p.id) ? " · 읽음" : "") })
            ]),
            icon("chevron", "ac-chev")
          ]));
        });
        wrap.appendChild(list);
      } else {
        var preview = el("div", { class: "ac-list" });
        ACAD.kor.passages.slice(0, 3).forEach(function (p) {
          preview.appendChild(el("button", {
            class: "ac-row", type: "button", id: "acPassage-" + p.id,
            on: { click: function () { UI.passageId = p.id; go("passage"); } }
          }, [
            el("span", { class: "ac-row-no", text: String(p.no) }),
            el("div", { class: "ac-row-copy" }, [el("b", { text: p.title }), el("span", { text: p.kind + " · " + p.minutes + "분" })]),
            icon("chevron", "ac-chev")
          ]));
        });
        wrap.appendChild(preview);
        wrap.appendChild(el("button", {
          class: "ac-wide-btn", type: "button", id: "acKorAll",
          on: { click: function () { UI.korTool = "passages"; render(); } }
        }, ["지문 6편 모두 보기"]));
      }
    } else if (s.id === "sci" || s.id === "soc" || s.id === "hist") {
      var unitList = s.id === "sci" ? ACAD.sci.units : s.id === "soc" ? ACAD.soc.units : ACAD.hist.eras;
      var ul = el("div", { class: "ac-list" });
      unitList.forEach(function (u, i) {
        var total = (u.quizzes || []).length + (u.experiments || []).length + (u.materials || []).length;
        ul.appendChild(el("button", {
          class: "ac-row", type: "button", id: "acUnit-" + u.id,
          on: { click: function () { UI.unit = u.id; go("unit"); } }
        }, [
          el("span", { class: "ac-row-no", text: u.emoji || String(i + 1) }),
          el("div", { class: "ac-row-copy" }, [
            el("b", { text: u.title || u.name }),
            el("span", { text: (u.years ? u.years + " · " : "") + (u.concepts ? u.concepts.length + "개념 · " : "") + (total ? "문제 " + total + "개" : "") })
          ]),
          icon("chevron", "ac-chev")
        ]));
      });
      wrap.appendChild(ul);
      wrap.appendChild(el("button", {
        class: "ac-wide-btn", type: "button", id: "acSubQuiz",
        on: { click: function () { startQuiz(shuffle(bySubject(s.id)).slice(0, 10), s.name + " 10문항", "practice"); } }
      }, [s.name + " 문제 10개 풀기"]));
    } else {
      /* 연동 과목 */
      var card = el("section", { class: "card ac-linked" });
      card.appendChild(el("p", { class: "ac-note", text: (s.appName || "앱") + "에서 배운 내용을 여기서도 확인할 수 있어요. 앱을 열면 기록은 그 앱에 따로 저장됩니다." }));
      card.appendChild(el("div", { class: "ac-link-btns" }, [
        el("a", { class: "ac-app-open", href: s.link }, ["📱 " + (s.appName || s.name) + " 열기"]),
        el("button", {
          class: "ac-wide-btn", type: "button", id: "acSubQuiz",
          on: { click: function () { startQuiz(shuffle(bySubject(s.id)).slice(0, 10), s.name + " 확인 10문항", "practice"); } }
        }, ["✏️ 확인 문제 10문항"])
      ]));
      wrap.appendChild(card);
    }

    var subTools = el("div", { class: "ac-toolgrid ac-toolgrid-2" }, [
      toolCard("🧠", "개뼈노트", "떠올리기 → 키워드 → 설명", function () { UI.gaeb = { subject: s.id, step: "recall", recall: "", explain: "", picked: {}, checked: false, checklist: [false, false, false] }; go("gaeb"); }),
      toolCard("📊", "이 과목 리포트", "점수와 오답노트", function () { go("report"); })
    ]);
    var reads = (ACAD.readings || []).filter(function (r) { return r.subject === s.id; });
    if (reads.length) {
      subTools.appendChild(toolCard("📖", "교과 문해력", reads.length + "편 · 3문항", function () { go("reading"); }));
    }
    if (V4X()) {
      subTools.appendChild(toolCard("📖", "말뼈사전", s.name + " 교과 어휘 · 한자어", function () { openWordbook(s.id, null, ""); }));
    }
    wrap.appendChild(subTools);

    return wrap;
  }

  function toolCard(emoji, title, sub, handler) {
    return el("button", { class: "ac-tool", type: "button", on: { click: handler } }, [
      el("span", { class: "ac-tool-emoji", text: emoji }),
      el("b", { class: "ac-tool-title", text: title }),
      el("span", { class: "ac-tool-sub", text: sub })
    ]);
  }

  /* ---------------- 국어 지문 ---------------- */
  function viewPassage() {
    var p = null;
    ACAD.kor.passages.forEach(function (x) { if (x.id === UI.passageId) p = x; });
    if (!p) p = ACAD.kor.passages[0];
    var wrap = el("div", { class: "view ac-passage" });
    wrap.appendChild(acBack("국어", "subject"));

    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: p.kind + " · " + p.minutes + "분" }),
      el("h1", { class: "ac-vtitle", text: p.no + ". " + p.title }),
      el("p", { class: "ac-vsub", text: p.intro })
    ]));

    var body = el("section", { class: "card ac-text", id: "acPassageBody" });
    p.body.forEach(function (para) { body.appendChild(el("p", { text: para })); });
    wrap.appendChild(body);

    var chk = el("section", { class: "card ac-checks", id: "acReadChecks" });
    chk.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "📚 읽기 체크 (글뼈도서관식)" }),
      el("span", { class: "ac-sec-right", text: S.isRead(p.id) ? "읽음" : "읽는 중" })
    ]));
    p.checks.forEach(function (c, i) {
      chk.appendChild(el("div", { class: "ac-check-row" }, [
        el("span", { class: "ac-check-no", text: String(i + 1) }),
        el("span", { text: c.text })
      ]));
    });
    chk.appendChild(el("button", {
      class: "ac-wide-btn", type: "button", id: "acMarkRead",
      on: {
        click: function () {
          S.markRead(p.id);
          S.addXp(3);
          toast("읽기 체크 완료! 독해 문제로 넘어가요.");
          startQuiz(p.questions.map(function (q, i) {
            return {
              id: "kor-" + p.id + "-q" + i, subject: "kor", unit: "지문:" + p.id, unitTitle: p.title,
              skill: "독해", q: q.q, choices: q.choices, answer: q.answer, why: q.why, passageId: p.id
            };
          }), p.title + " 독해", "kor-passage");
        }
      }
    }, ["✓ 읽었어요 · 독해 5문항 풀기"]));
    chk.appendChild(el("button", {
      class: "ac-ghost-btn", type: "button", id: "acReadAloud",
      on: { click: function () { Speech.speak(p.body.join(" "), 0.9); toast("지문을 읽어 드려요."); } }
    }, ["🔊 지문 읽어 주기"]));
    wrap.appendChild(chk);
    return wrap;
  }

  /* ---------------- 단원(과학·사회·한국사) ---------------- */
  function findUnit() {
    var s = UI.subject;
    var list = s === "sci" ? ACAD.sci.units : s === "soc" ? ACAD.soc.units : ACAD.hist.eras;
    var hit = null;
    list.forEach(function (u) { if (u.id === UI.unit) hit = u; });
    return hit || list[0];
  }

  function viewUnit() {
    var s = subjectOf(UI.subject);
    var u = findUnit();
    var wrap = el("div", { class: "view ac-unit ac-t-" + s.tone });
    wrap.appendChild(acBack(s.name, "subject"));

    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: s.name + (u.years ? " · " + u.years : "") }),
      el("h1", { class: "ac-vtitle", text: (u.emoji || "") + " " + (u.title || u.name) }),
      el("p", { class: "ac-vsub", text: u.goal || u.summary || "" })
    ]));

    if (u.concepts) {
      var cwrap = el("section", { class: "card ac-concepts", id: "acConcepts" });
      cwrap.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "🔍 개념 카드" }),
        el("span", { class: "ac-sec-right", text: u.concepts.length + "장" })
      ]));
      u.concepts.forEach(function (c, i) {
        cwrap.appendChild(el("div", { class: "ac-concept", id: "acConcept" + i }, [
          el("div", { class: "ac-concept-top" }, [
            el("span", { class: "ac-concept-no", text: String(i + 1) }),
            el("b", { class: "ac-concept-title", text: c.title })
          ]),
          el("p", { class: "ac-concept-body", text: c.body }),
          el("div", { class: "ac-concept-foot" }, [
            el("span", { class: "ac-tag", text: "🔑 " + c.key }),
            el("button", {
              class: "ac-mini-btn", type: "button", "aria-label": "개념 듣기",
              on: { click: function () { Speech.speak(c.title + ". " + c.body, 0.95); } }
            }, ["🔊 듣기"])
          ])
        ]));
      });
      wrap.appendChild(cwrap);
    }

    var uWords = v4WordHits(((u.concepts || []).map(function (c) { return c.title + " " + c.body; }).join(" ")) + " " + (u.summary || ""), 4);
    if (uWords.length) {
      var uw = el("section", { class: "card v4-unitwords", id: "acUnitWords" }, [
        el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "📖 이 단원 말뼈" }), el("span", { class: "ac-sec-right", text: "말뼈사전" })])
      ]);
      uw.appendChild(v4WordChips(uWords));
      wrap.appendChild(uw);
    }

    if (u.points) {
      var pw = el("section", { class: "card ac-points" }, [
        el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "🧭 시대의 흐름" })])
      ]);
      var olist = el("ol", { class: "ac-pointlist" });
      u.points.forEach(function (t) { olist.appendChild(el("li", { text: t })); });
      pw.appendChild(olist);
      wrap.appendChild(pw);
    }

    var quizBtns = el("div", { class: "ac-quiz-btns" });
    quizBtns.appendChild(el("button", {
      class: "ac-primary-btn", type: "button", id: "acUnitQuiz",
      on: { click: function () { startQuiz(shuffle(byUnit(s.id, "탐구:" + u.id).concat(byUnit(s.id, "사회:" + u.id), byUnit(s.id, "시대:" + u.id))), u.title || u.name, "practice"); } }
    }, ["✏️ 핵심 퀴즈 " + ((u.quizzes || []).length) + "문항"]));
    if ((u.experiments || []).length) {
      quizBtns.appendChild(el("button", {
        class: "ac-ghost-btn", type: "button", id: "acUnitExp",
        on: { click: function () { startQuiz(shuffle(byUnit(s.id, "실험:" + u.id)), u.title + " 실험 예측", "practice"); } }
      }, ["🔬 실험 예측 " + u.experiments.length + "문항"]));
    }
    if ((u.materials || []).length) {
      quizBtns.appendChild(el("button", {
        class: "ac-ghost-btn", type: "button", id: "acUnitMat",
        on: { click: function () { startQuiz(shuffle(byUnit(s.id, "자료:" + u.id)), u.title + " 자료 읽기", "practice"); } }
      }, ["🗺 자료 읽기 " + u.materials.length + "문항"]));
    }
    wrap.appendChild(quizBtns);

    var ch = S.challengeGet();
    var ckey = s.id + "|" + u.id;
    if (ch && (ch.units || []).indexOf(ckey) >= 0) {
      var cdone = !!(ch.concepts || {})[ckey];
      wrap.appendChild(el("button", {
        class: "ac-ghost-btn ac-wide" + (cdone ? " is-checked" : ""), type: "button", id: "acConceptDone",
        on: {
          click: function () {
            if (cdone) { toast("이미 개념 정리를 마쳤어요."); return; }
            S.challengeMarkConcept(ckey);
            toast("개념 정리 완료! D-Day 챌린지에 기록했어요. 별 +2개.");
            render();
          }
        }
      }, [cdone ? "✓ 개념 정리 완료 (D-Day)" : "✓ 이 단원 개념 정리 완료"]));
    }

    /* 실험 예측 미리보기 */
    if ((u.experiments || []).length) {
      var exp = el("section", { class: "card ac-exp" }, [
        el("div", { class: "ac-sec-head ac-tight" }, [
          el("h2", { text: "🔬 실험 예측 문제" }),
          el("span", { class: "ac-sec-right", text: u.experiments.length + "개" })
        ])
      ]);
      u.experiments.forEach(function (e, i) {
        exp.appendChild(el("div", { class: "ac-exp-row" }, [
          el("span", { class: "ac-check-no", text: "Q" + (i + 1) }),
          el("span", { text: e.q })
        ]));
      });
      wrap.appendChild(exp);
    }
    return wrap;
  }

  /* ---------------- 문제 풀이 ---------------- */
  function viewQuiz() {
    var run = UI.run;
    if (!run) return viewHome();
    var it = run.items[run.idx];
    if (!it) return viewHome();
    var wrapped = el("div", { class: "view ac-quiz" });

    wrapped.appendChild(el("div", { class: "ac-quiz-top" }, [
      el("button", {
        class: "ac-back", type: "button", id: "acQuizQuit",
        on: {
          click: function () {
            Speech.stop();
            UI.run = null;
            go(UI.subject ? "subject" : "exam");
          }
        }
      }, [icon("back", "ac-ico"), el("span", { text: "그만두기" })]),
      el("span", { class: "ac-quiz-count", text: (run.idx + 1) + " / " + run.items.length }),
      el("span", { class: "ac-quiz-score", text: "정답 " + run.correct })
    ]));
    wrapped.appendChild(bar(pct(run.idx, run.items.length), "ac-blue"));

    var card = el("section", { class: "card ac-qcard", id: "acQuestion" });
    card.appendChild(el("div", { class: "ac-qtags" }, [
      el("span", { class: "ac-tag ac-tag-subject", text: subjectOf(it.subject).emoji + " " + subjectOf(it.subject).name }),
      el("span", { class: "ac-tag", text: it.skill || "문제" }),
      it.unitTitle ? el("span", { class: "ac-tag", text: it.unitTitle }) : null
    ]));
    if (it.material) {
      card.appendChild(el("pre", { class: "ac-material", id: "acMaterial", text: it.material }));
    }
    card.appendChild(el("p", { class: "ac-q", id: "acQText", text: it.q }));
    var qWords = v4WordHits(it.q + " " + (it.why || ""), 2);
    if (qWords.length) {
      var qrow = el("div", { class: "v4-wchips", id: "acQVoca" });
      qWords.forEach(function (wd, wi) {
        qrow.appendChild(el("button", {
          class: "v4-wchip", type: "button", id: "acQVoca" + wi,
          on: { click: function () { openWordbook(wd.subject, wd.id, ""); } }
        }, ["📖 " + wd.word]));
      });
      card.appendChild(qrow);
    }
    if (it.speak) {
      card.appendChild(el("button", {
        class: "ac-ghost-btn ac-listen", type: "button", id: "acQSpeak",
        on: { click: function () { Speech.speak(it.speak, 0.9); } }
      }, [icon("speaker", "ac-ico"), "문장 듣기"]));
    }

    var opts = el("div", { class: "ac-options", id: "acOptions" });
    var answerIdx = it.answer;
    (it.choices || []).forEach(function (text, i) {
      var cls = "ac-option";
      if (run.picked !== null) {
        if (i === answerIdx) cls += " is-correct";
        else if (i === run.picked) cls += " is-wrong";
      }
      opts.appendChild(el("button", {
        class: cls, type: "button", id: "acOpt" + i, "data-choice": i,
        on: { click: function () { if (run.picked === null) pickChoice(i); } }
      }, [
        el("span", { class: "ac-option-key", text: String(i + 1) }),
        el("span", { class: "ac-option-text", text: text })
      ]));
    });
    card.appendChild(opts);

    if (run.picked !== null) {
      var ok = run.picked === answerIdx;
      card.appendChild(el("div", { class: "ac-verdict " + (ok ? "is-good" : "is-bad"), id: "acVerdict" }, [
        el("b", { text: ok ? "정답이에요!" : "아쉬워요. 정답: " + it.choices[answerIdx] }),
        it.why ? el("span", { text: it.why }) : null
      ]));
      if (!ok) card.appendChild(metaPinBox(it, "Inline", function () {}));
    }
    wrapped.appendChild(card);

    wrapped.appendChild(el("button", {
      class: "ac-primary-btn ac-wide", type: "button", id: "acQuizNext",
      disabled: run.picked === null ? "disabled" : null,
      on: { click: function () { nextQuestion(); } }
    }, [run.idx + 1 >= run.items.length ? "결과 보기" : "다음 문제"]));
    return wrapped;
  }

  function pickChoice(i) {
    var run = UI.run;
    if (!run || run.picked !== null) return;
    var it = run.items[run.idx];
    var ok = i === it.answer;
    run.picked = i;
    if (ok) run.correct += 1;
    run.answers.push({ id: it.id, ok: ok, picked: i });
    S.recordItem(it, ok);
    if (ok) S.addXp(2);
    render();
    var v = document.getElementById("acVerdict");
    if (v && v.scrollIntoView) { try { v.scrollIntoView({ block: "nearest" }); } catch (e) { /* noop */ } }
  }

  function nextQuestion() {
    var run = UI.run;
    if (!run) return;
    if (run.idx + 1 >= run.items.length) { finishRun(); return; }
    run.idx += 1;
    run.picked = null;
    Speech.stop();
    render();
  }

  function finishRun() {
    var run = UI.run;
    if (!run) return;
    var total = run.items.length;
    var correct = run.correct;
    var score = total ? Math.round((correct / total) * 100) : 0;
    var subs = [];
    run.items.forEach(function (it) { if (subs.indexOf(it.subject) < 0) subs.push(it.subject); });
    var wrong = run.answers.filter(function (a) { return !a.ok; }).map(function (a) {
      var it = itemById(a.id);
      return { item: it, picked: a.picked };
    }).filter(function (w) { return !!w.item; });

    UI.result = {
      title: run.title, total: total, correct: correct, score: score, mode: run.mode,
      subjects: subs, wrong: wrong, itemIds: run.items.map(function (it) { return it.id; })
    };
    if (run.mode === "exam") {
      S.saveExam({ count: total, score: correct, total: total, subjects: subs });
    } else if (run.mode === "kor-words") S.saveKorScore("words", score);
    else if (run.mode === "kor-proverbs") S.saveKorScore("proverbs", score);
    else if (run.mode === "kor-dict") S.saveKorScore("dictation", score);
    if (run.missionCard) {
      var mr = S.missionMarkCard(run.missionCard);
      if (mr && mr.first) {
        if (mr.all) toast("오늘 미션 완료! 별을 모두 모았어요.");
        else toast("미션 하나 완료! 별 +1개.");
      }
    }
    if (run.ddayUnit && score >= 80) {
      var firstMaster = S.challengeMarkMaster(run.ddayUnit);
      if (firstMaster) toast("단원 마스터 완료! D-Day 챌린지에 기록했어요.");
    }
    if (run.readingId && score >= 67) S.addStars(1);
    /* 클래스데이: 오늘의 전과목 미션 자동 체크 */
    if (KD() && run.mode !== "cdtwin") {
      if (subs.indexOf("kor") >= 0) S.classdayMissionSet("kor", true);
      if (subs.indexOf("sci") >= 0) S.classdayMissionSet("sci", true);
      if (subs.indexOf("soc") >= 0 || subs.indexOf("hist") >= 0) S.classdayMissionSet("sochist", true);
    }
    S.addXp(5 + Math.round(score / 10));
    UI.run = null;
    UI.view = "result";
    render();
  }

  function viewResult() {
    var res = UI.result;
    if (!res) return viewHome();
    var wrap = el("div", { class: "view ac-result" });
    var tone = res.score >= 80 ? "great" : res.score >= 60 ? "good" : "again";
    var msg = tone === "great" ? "아주 잘했어요! 개념이 단단해졌어요."
      : tone === "good" ? "좋아요. 틀린 문제만 다시 보면 더 좋아요."
        : "괜찮아요. 해설을 읽고 한 번 더 풀어 봐요.";

    wrap.appendChild(el("section", { class: "ac-rhero is-" + tone, id: "acResult" }, [
      el("p", { class: "ac-rhero-label", text: res.title }),
      el("p", { class: "ac-rhero-score", text: res.correct + " / " + res.total }),
      el("p", { class: "ac-rhero-pct", text: res.score + "점" }),
      el("p", { class: "ac-rhero-msg", text: msg })
    ]));

    var bySub = {};
    res.wrong.forEach(function (w) {
      var k = w.item.subject;
      if (!bySub[k]) bySub[k] = 0;
      bySub[k] += 1;
    });
    if (res.subjects.length > 1) {
      var sum = el("div", { class: "ac-subsum" });
      res.subjects.forEach(function (sid) {
        var s = subjectOf(sid);
        sum.appendChild(el("span", { class: "ac-subsum-item ac-t-" + s.tone }, [
          el("b", { text: s.emoji + " " + s.name }),
          el("span", { text: bySub[sid] ? "틀림 " + bySub[sid] : "모두 맞힘" })
        ]));
      });
      wrap.appendChild(sum);
    }

    if (res.wrong.length) {
      wrap.appendChild(el("div", { class: "ac-sec-head" }, [
        el("h2", { text: "틀린 문제 " + res.wrong.length + "개" }),
        el("span", { class: "ac-sec-right", text: "해설을 읽어 보세요" })
      ]));
      var list = el("div", { class: "ac-wrong-list", id: "acWrongList" });
      res.wrong.forEach(function (w, wi) {
        var it = w.item;
        var box = el("div", { class: "ac-wrong" }, [
          el("p", { class: "ac-wrong-q", text: it.q }),
          el("p", { class: "ac-wrong-row is-bad", text: "내 답: " + (it.choices[w.picked] || "—") }),
          el("p", { class: "ac-wrong-row is-good", text: "정답: " + it.choices[it.answer] }),
          it.why ? el("p", { class: "ac-wrong-why", text: "💡 " + it.why }) : null
        ]);
        if (V4X()) box.appendChild(metaPinBox(it, String(wi), function () {}));
        list.appendChild(box);
      });
      wrap.appendChild(list);
    } else {
      wrap.appendChild(el("div", { class: "card ac-allgood" }, [
        el("p", { class: "ac-allgood-emoji", text: "🎉" }),
        el("p", { text: "모두 맞혔어요. 다음 단계로 가 볼까요?" })
      ]));
    }

    var acts = el("div", { class: "ac-result-acts" });
    if (res.wrong.length) {
      acts.appendChild(el("button", {
        class: "ac-primary-btn", type: "button", id: "acRetryWrong",
        on: { click: function () { startQuiz(res.wrong.map(function (w) { return w.item; }), "오답 다시 풀기", "wrong"); } }
      }, ["🔁 틀린 문제 다시 풀기"]));
    }
    if (KD()) {
      var cdIds = res.wrong.length ? res.wrong.map(function (w) { return w.item.id; }) : (res.itemIds || []);
      acts.appendChild(el("button", {
        class: "ac-ghost-btn ac-cd-twinbtn", type: "button", id: "acToTwin",
        on: { click: function () { startCdTwinForIds(cdIds.slice(0, 5), res.wrong.length ? "틀린 문제 쌍둥이 변형" : "이번 문제 쌍둥이 변형"); } }
      }, ["👯 이 문제들 쌍둥이 변형으로 또 풀기"]));
    }
    if (V4X()) {
      acts.appendChild(el("button", {
        class: "ac-ghost-btn", type: "button", id: "acToMeta",
        on: { click: function () { go("meta"); } }
      }, ["🎯 실수 vs 진짜 모름 핀셋 코치"]));
    }
    acts.appendChild(el("button", {
      class: "ac-ghost-btn", type: "button", id: "acToReport",
      on: { click: function () { go("report"); } }
    }, ["📊 리포트 보기"]));
    acts.appendChild(el("button", {
      class: "ac-ghost-btn", type: "button", id: "acToHome",
      on: { click: function () { go("home"); } }
    }, ["홈으로"]));
    wrap.appendChild(acts);
    return wrap;
  }

  /* ---------------- 평가 화면 ---------------- */
  function viewExam() {
    var wrap = el("div", { class: "view ac-exam" });
    var last = S.latestExam();
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("h1", { class: "ac-vtitle", text: "전 영역 평가" }),
      el("p", { class: "ac-vsub", text: "7과목에서 골고루 뽑아 냅니다. 오답은 자동으로 오답노트에 쌓이고 A4로도 뽑을 수 있어요." })
    ]));

    var card = el("section", { class: "card ac-exam-main" });
    card.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "🖨 자동출제" }),
      el("span", { class: "ac-sec-right", text: "5 · 10 · 15문항" })
    ]));
    var btns = el("div", { class: "ac-exam-btns" });
    [5, 10, 15].forEach(function (n) {
      btns.appendChild(el("button", {
        class: "ac-exam-btn", type: "button", id: "acExamGo" + n,
        on: { click: function () { UI.examCount = n; startExam(n); } }
      }, [n + "문항"]));
    });
    card.appendChild(btns);
    card.appendChild(el("p", { class: "ac-note", text: "과목 비중을 고르게 맞추고, 문제 순서는 매번 섞입니다." }));
    wrap.appendChild(card);

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "과목별 확인 문제" }),
      el("span", { class: "ac-sec-right", text: "원하는 과목만" })
    ]));
    var grid = el("div", { class: "ac-toolgrid" });
    mainSubjects().forEach(function (s) {
      grid.appendChild(toolCard(s.emoji, s.name, bySubject(s.id).length + "문항", function () {
        startQuiz(shuffle(bySubject(s.id)).slice(0, 10), s.name + " 10문항", "practice");
      }));
    });
    wrap.appendChild(grid);

    if (S.wrongIds().length) {
      wrap.appendChild(el("button", {
        class: "ac-wide-btn ac-wrong-btn", type: "button", id: "acWrongQuiz",
        on: { click: function () { startQuiz(pickWrong(10), "오답 다시 풀기", "wrong"); } }
      }, ["🔁 오답 " + S.wrongIds().length + "개 다시 풀기"]));
    }

    if (last) {
      wrap.appendChild(el("div", { class: "ac-sec-head" }, [el("h2", { text: "최근 평가" })]));
      var list = el("div", { class: "ac-list" });
      S.exams().slice(-3).reverse().forEach(function (e) {
        list.appendChild(el("div", { class: "ac-row" }, [
          el("span", { class: "ac-row-no", text: e.score + "점" }),
          el("div", { class: "ac-row-copy" }, [
            el("b", { text: e.count + "문항 · " + e.score + " / " + e.total + " 정답" }),
            el("span", { text: e.date + " · " + e.subjects.map(function (x) { return subjectOf(x).name; }).join("·") })
          ])
        ]));
      });
      wrap.appendChild(list);
    }

    wrap.appendChild(el("div", { class: "ac-print-row" }, [
      el("button", {
        class: "ac-ghost-btn", type: "button", id: "acPrintSheet",
        on: { click: function () { makeSheet(15); go("print"); } }
      }, [icon("printer", "ac-ico"), "A4 평가 학습지 뽑기"]),
      el("button", {
        class: "ac-ghost-btn", type: "button", id: "acPrintWrong",
        on: { click: function () { UI.printKind = "wrong"; go("print"); } }
      }, [icon("printer", "ac-ico"), "오답노트 인쇄"])
    ]));
    return wrap;
  }

  /* ---------------- 리포트 ---------------- */
  function viewReport() {
    var wrap = el("div", { class: "view ac-report" });
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("h1", { class: "ac-vtitle", text: "성장 리포트" }),
      el("p", { class: "ac-vsub", text: "과목별 진도와 점수, 최근 평가, 오답노트를 한 화면에서 봅니다." })
    ]));

    var sum = el("section", { class: "card ac-radar-card", id: "acRadarCard" });
    sum.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "과목 밸런스" }),
      el("span", { class: "ac-sec-right", text: "점수 기준" })
    ]));
    sum.appendChild(radarChart());
    var triedCount = mainSubjects().filter(function (x) { return (STATS[x.id] || { tries: 0 }).tries > 0; }).length;
    sum.appendChild(el("p", {
      class: "ac-note",
      text: triedCount < 3
        ? "아직 " + triedCount + "과목만 점수가 있어요. 풀지 않은 과목은 0으로 그려집니다. 평가를 풀면 밸런스가 채워져요."
        : "바깥으로 갈수록 점수가 높습니다. 고르게 퍼질수록 전과목이 탄탄해요."
    }));
    wrap.appendChild(sum);

    var bars = el("section", { class: "card ac-bars", id: "acSubjectBars" });
    bars.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "과목별 진도·점수" })]));
    mainSubjects().forEach(function (s) {
      var st = STATS[s.id] || { progress: 0, score: 0, total: 0, seen: 0, tries: 0 };
      bars.appendChild(el("div", { class: "ac-barrow" }, [
        el("div", { class: "ac-barrow-top" }, [
          el("b", { text: s.emoji + " " + s.name }),
          el("span", { text: "점수 " + (st.tries ? st.score : "—") + " · 진도 " + st.progress + "%" })
        ]),
        bar(st.progress, "ac-" + s.tone),
        el("div", { class: "ac-barrow-foot" }, [
          el("span", { text: "푼 문항 " + st.seen + " / " + st.total }),
          el("span", { text: "맞힘 " + st.right + " · 틀림 " + st.wrong })
        ])
      ]));
    });
    wrap.appendChild(bars);

    var exams = S.exams();
    if (exams.length) {
      var ec = el("section", { class: "card ac-exam-hist" }, [
        el("div", { class: "ac-sec-head ac-tight" }, [
          el("h2", { text: "최근 평가 점수" }),
          el("span", { class: "ac-sec-right", text: exams.length + "회" })
        ])
      ]);
      var trend = el("div", { class: "ac-trend" });
      exams.slice(-8).forEach(function (e) {
        var p = pct(e.score, e.total);
        trend.appendChild(el("div", { class: "ac-trend-item" }, [
          el("span", { class: "ac-trend-bar", style: "height:" + Math.max(8, p) + "%" }),
          el("span", { class: "ac-trend-label", text: p + "" })
        ]));
      });
      ec.appendChild(trend);
      wrap.appendChild(ec);
    }

    var wrong = pickWrong(20);
    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "오답노트 " + S.wrongIds().length + "개" }),
      wrong.length ? el("button", {
        class: "ac-mini-btn", type: "button", id: "acWrongRetry",
        on: { click: function () { startQuiz(wrong, "오답 다시 풀기", "wrong"); } }
      }, ["다시 풀기"]) : null
    ]));
    var wl = el("div", { class: "ac-wrong-list", id: "acReportWrong" });
    if (!wrong.length) {
      wl.appendChild(el("p", { class: "ac-note", text: "아직 오답이 없어요. 평가를 풀면 틀린 문제가 여기에 쌓입니다." }));
    } else {
      wrong.forEach(function (it) {
        wl.appendChild(el("div", { class: "ac-wrong" }, [
          el("div", { class: "ac-qtags" }, [
            el("span", { class: "ac-tag ac-tag-subject", text: subjectOf(it.subject).emoji + " " + subjectOf(it.subject).name }),
            el("span", { class: "ac-tag", text: it.unitTitle })
          ]),
          el("p", { class: "ac-wrong-q", text: it.q }),
          el("p", { class: "ac-wrong-row is-good", text: "정답: " + it.choices[it.answer] }),
          it.why ? el("p", { class: "ac-wrong-why", text: "💡 " + it.why }) : null
        ]));
      });
    }
    wrap.appendChild(wl);

    wrap.appendChild(clinicHomeCard());
    wrap.appendChild(ddayHomeCard());

    wrap.appendChild(el("button", {
      class: "ac-ghost-btn ac-wide", type: "button", id: "acPrintReport",
      on: { click: function () { UI.printKind = "report"; go("print"); } }
    }, [icon("printer", "ac-ico"), "리포트 · 오답 A4 인쇄"]));
    return wrap;
  }

  function radarChart() {
    var subs = mainSubjects();
    var n = subs.length;
    var size = 240, cx = 120, cy = 112, R = 78;
    var pts = subs.map(function (s, i) {
      var st = STATS[s.id] || { score: 0 };
      var v = Math.max(8, Math.min(100, st.score || 0)) / 100;
      var ang = (Math.PI * 2 * i) / n - Math.PI / 2;
      return {
        x: cx + Math.cos(ang) * R * v,
        y: cy + Math.sin(ang) * R * v,
        ax: cx + Math.cos(ang) * R,
        ay: cy + Math.sin(ang) * R
      };
    });
    var rings = [0.34, 0.67, 1].map(function (k) {
      var p = subs.map(function (s, i) {
        var ang = (Math.PI * 2 * i) / n - Math.PI / 2;
        return (cx + Math.cos(ang) * R * k).toFixed(1) + "," + (cy + Math.sin(ang) * R * k).toFixed(1);
      }).join(" ");
      return '<polygon points="' + p + '" fill="none" stroke="#e6ebf1" stroke-width="1"/>';
    }).join("");
    var axes = pts.map(function (p) {
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p.ax.toFixed(1) + '" y2="' + p.ay.toFixed(1) + '" stroke="#e9eef4" stroke-width="1"/>';
    }).join("");
    var poly = pts.map(function (p) { return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
    var dots = pts.map(function (p) {
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3" fill="#2563eb"/>';
    }).join("");
    var svg = '<svg viewBox="0 0 ' + size + ' ' + (cy + 12) + '" width="100%" role="img" aria-label="과목별 점수 레이더">' +
      rings + axes +
      '<polygon points="' + poly + '" fill="rgba(37,99,235,.18)" stroke="#2563eb" stroke-width="2"/>' +
      dots + '</svg>';
    var legend = el("div", { class: "ac-radar-legend" });
    subs.forEach(function (s) {
      var st = STATS[s.id] || { score: 0, tries: 0 };
      legend.appendChild(el("span", { class: "ac-legend-item ac-t-" + s.tone }, [
        el("b", { text: s.emoji + " " + s.name }),
        el("span", { text: st.tries ? st.score + "점" : "—" })
      ]));
    });
    return el("div", { class: "ac-radar" }, [
      el("div", { class: "ac-radar-svg", html: svg }),
      legend
    ]);
  }

  /* ---------------- 개뼈노트 ---------------- */
  var HIST_KEYS = {
    "hist-e1": ["단군왕검", "홍익인간", "8조법", "청동기", "부여·옥저·동예·삼한"],
    "hist-e2": ["광개토대왕", "장수왕", "삼국 통일 676", "가야금", "불교"],
    "hist-e3": ["왕건", "팔만대장경", "고려청자", "직지심체요절", "공민왕"],
    "hist-e4": ["이성계", "훈민정음", "임진왜란", "이순신", "규장각·화성"],
    "hist-e5": ["강화도 조약", "3·1 운동", "임시정부", "광복 1945", "을사늑약"],
    "hist-e6": ["정부 수립 1948", "한국 전쟁", "산업화", "6월 민주 항쟁", "서울 올림픽"]
  };

  function gaebTopics(subjectId) {
    if (subjectId === "kor") return ACAD.kor.passages.map(function (p) { return { id: p.id, name: p.title }; });
    if (subjectId === "sci") return ACAD.sci.units.map(function (u) { return { id: u.id, name: u.title }; });
    if (subjectId === "soc") return ACAD.soc.units.map(function (u) { return { id: u.id, name: u.title }; });
    return ACAD.hist.eras.map(function (e) { return { id: e.id, name: e.name }; });
  }

  function gaebKeywords(subjectId, topicId) {
    if (subjectId === "kor") {
      var p = null;
      ACAD.kor.passages.forEach(function (x) { if (x.id === topicId) p = x; });
      return p ? p.keywords : [];
    }
    if (subjectId === "sci") {
      var u = null;
      ACAD.sci.units.forEach(function (x) { if (x.id === topicId) u = x; });
      return u ? u.concepts.map(function (c) { return c.key; }) : [];
    }
    if (subjectId === "soc") {
      var s = null;
      ACAD.soc.units.forEach(function (x) { if (x.id === topicId) s = x; });
      return s ? s.concepts.map(function (c) { return c.key; }) : [];
    }
    return HIST_KEYS[topicId] || [];
  }

  var NODES = {};

  function gaebTopicName(subjectId, topicId) {
    var list = gaebTopics(subjectId);
    var hit = null;
    list.forEach(function (t) { if (t.id === topicId) hit = t; });
    return hit ? hit.name : "";
  }

  function viewGaeb() {
    var g = UI.gaeb;
    var saved = S.gaebbyeoOf(g.subject);
    var wrap = el("div", { class: "view ac-gaeb" });
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "메타인지 학습" }),
      el("h1", { class: "ac-vtitle", text: "개뼈노트" }),
      el("p", { class: "ac-vsub", text: "① 떠올리기 → ② 핵심 키워드 연결 → ③ 내 말로 설명하기. 배운 것을 내 것으로 만드는 3단계예요." })
    ]));

    var chips = el("div", { class: "ac-chips" });
    ownSubjects().forEach(function (s) {
      chips.appendChild(el("button", {
        class: "ac-chip" + (g.subject === s.id ? " is-active" : ""), type: "button", id: "acGaebSub-" + s.id,
        on: {
          click: function () {
            UI.gaeb.subject = s.id;
            UI.gaeb.topic = gaebTopics(s.id)[0].id;
            UI.gaeb.step = "recall";
            UI.gaeb.recall = "";
            UI.gaeb.explain = "";
            UI.gaeb.picked = {};
            UI.gaeb.checked = false;
            render();
          }
        }
      }, [s.emoji + " " + s.name]));
    });
    wrap.appendChild(chips);

    if (!g.topic) g.topic = gaebTopics(g.subject)[0].id;
    var topics = el("div", { class: "ac-chips ac-chips-sub" });
    gaebTopics(g.subject).forEach(function (t) {
      topics.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (g.topic === t.id ? " is-active" : ""), type: "button", id: "acGaebTopic-" + t.id,
        on: { click: function () { UI.gaeb.topic = t.id; UI.gaeb.picked = {}; UI.gaeb.checked = false; render(); } }
      }, [t.name]));
    });
    wrap.appendChild(topics);

    var steps = el("div", { class: "ac-stepbar" });
    ACAD.steps.forEach(function (st) {
      steps.appendChild(el("button", {
        class: "ac-stepbtn" + (g.step === st.id ? " is-active" : ""), type: "button", id: "acGaebStep-" + st.id,
        on: { click: function () { UI.gaeb.step = st.id; render(); } }
      }, [
        el("span", { class: "ac-stepbtn-emoji", text: st.emoji }),
        el("span", { text: st.no + ". " + st.title })
      ]));
    });
    wrap.appendChild(steps);

    if (g.step === "recall") {
      var box = el("section", { class: "card ac-gaeb-body", id: "acGaebRecall" });
      box.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "🧠 떠올리기 (백지 쓰기)" }),
        el("span", { class: "ac-sec-right", text: gaebTopicName(g.subject, g.topic) })
      ]));
      box.appendChild(el("p", { class: "ac-note", text: "지문이나 개념 카드를 덮고, 기억나는 대로 써 보세요. 2분 동안 써도 좋아요." }));
      var ta = el("textarea", {
        class: "ac-textarea", rows: "6", id: "acRecallText", placeholder: "기억나는 개념, 낱말, 예시를 자유롭게 적어 보세요",
        on: { input: function (ev) { UI.gaeb.recall = ev.target.value; } }
      });
      ta.value = g.recall || (saved.recall && !g.recall ? saved.recall : "");
      NODES.recall = ta;
      box.appendChild(ta);
      box.appendChild(el("div", { class: "ac-gaeb-acts" }, [
        el("button", {
          class: "ac-primary-btn", type: "button", id: "acRecallSave",
          on: {
            click: function () {
              var n = NODES.recall || document.getElementById("acRecallText");
              var text = n ? n.value : "";
              UI.gaeb.recall = text;
              S.saveGaebbyeo(g.subject, { recall: text });
              S.addXp(3);
              UI.gaeb.step = "link";
              toast("떠올린 내용을 저장했어요. 키워드와 연결해 볼까요?");
              render();
            }
          }
        }, ["저장하고 키워드 연결로"]),
        el("button", {
          class: "ac-ghost-btn", type: "button", id: "acRecallTimer",
          on: { click: function () { startGaebTimer(); } }
        }, [icon("clock", "ac-ico"), "2분 타이머"])
      ]));
      var timerNode = el("p", { class: "ac-timer", id: "acGaebTimer", text: "2:00" });
      NODES.timer = timerNode;
      box.appendChild(timerNode);
      wrap.appendChild(box);
    } else if (g.step === "link") {
      var keys = gaebKeywords(g.subject, g.topic);
      var box2 = el("section", { class: "card ac-gaeb-body", id: "acGaebLink" });
      box2.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "🔗 핵심 키워드 연결" }),
        el("span", { class: "ac-sec-right", text: keys.length + "개" })
      ]));
      box2.appendChild(el("p", { class: "ac-note", text: "떠올린 키워드를 먼저 누르고, ‘확인’을 눌러 빠뜨린 키워드를 찾아보세요." }));
      var kw = el("div", { class: "ac-keygrid" });
      keys.forEach(function (k, i) {
        var on = !!g.picked[k];
        var missed = g.checked && !on;
        kw.appendChild(el("button", {
          class: "ac-key" + (on ? " is-on" : "") + (missed ? " is-missed" : ""), type: "button", id: "acKey" + i,
          "aria-pressed": on ? "true" : "false",
          on: {
            click: function () {
              UI.gaeb.picked[k] = !UI.gaeb.picked[k];
              render();
            }
          }
        }, [k]));
      });
      box2.appendChild(kw);
      if (g.checked) {
        var missedList = keys.filter(function (k) { return !g.picked[k]; });
        box2.appendChild(el("div", { class: "ac-missed", id: "acMissed" }, [
          el("b", { text: missedList.length ? "빠뜨린 키워드 " + missedList.length + "개" : "모두 떠올렸어요!" }),
          el("span", { text: missedList.length ? missedList.join(" · ") : "이제 내 말로 설명해 볼까요?" })
        ]));
      }
      box2.appendChild(el("div", { class: "ac-gaeb-acts" }, [
        el("button", {
          class: "ac-primary-btn", type: "button", id: "acKeyCheck",
          on: {
            click: function () {
              UI.gaeb.checked = true;
              S.saveGaebbyeo(g.subject, { keywords: Object.keys(g.picked).filter(function (k) { return g.picked[k]; }) });
              render();
            }
          }
        }, ["확인"]),
        el("button", {
          class: "ac-ghost-btn", type: "button", id: "acKeyNext",
          on: { click: function () { UI.gaeb.step = "explain"; render(); } }
        }, ["내 말로 설명하기 →"])
      ]));
      wrap.appendChild(box2);
    } else {
      var box3 = el("section", { class: "card ac-gaeb-body", id: "acGaebExplain" });
      box3.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "🗣 내 말로 설명하기" }),
        el("span", { class: "ac-sec-right", text: gaebTopicName(g.subject, g.topic) })
      ]));
      var ta3 = el("textarea", {
        class: "ac-textarea", rows: "5", id: "acExplainText", placeholder: "친구에게 설명하듯 내 말로 써 보세요",
        on: { input: function (ev) { UI.gaeb.explain = ev.target.value; } }
      });
      ta3.value = g.explain || (saved.explain && !g.explain ? saved.explain : "");
      NODES.explain = ta3;
      box3.appendChild(ta3);
      var list = ["배운 것을 내 말로 바꿔 썼다", "예를 하나 들어 설명했다", "설명하면서 헷갈린 부분을 찾았다"];
      var cl = el("div", { class: "ac-checklist" });
      list.forEach(function (t, i) {
        var on = !!g.checklist[i];
        cl.appendChild(el("label", { class: "ac-check" }, [
          el("input", {
            type: "checkbox", id: "acGaebCheck" + i, checked: on ? true : null,
            on: { change: function (ev) { UI.gaeb.checklist[i] = !!(ev && ev.target ? ev.target.checked : !UI.gaeb.checklist[i]); } }
          }),
          el("span", { text: t })
        ]));
      });
      box3.appendChild(cl);
      box3.appendChild(el("div", { class: "ac-gaeb-acts" }, [
        el("button", {
          class: "ac-ghost-btn", type: "button", id: "acExplainTts",
          on: {
            click: function () {
              var n = NODES.explain || document.getElementById("acExplainText");
              var text = n && n.value ? n.value : (g.explain || "");
              if (!text) { toast("먼저 설명을 적어 주세요."); return; }
              Speech.speak(text, 0.95);
              toast("내 설명을 읽어 드려요.");
            }
          }
        }, [icon("speaker", "ac-ico"), "내 설명 듣기"]),
        el("button", {
          class: "ac-primary-btn", type: "button", id: "acExplainDone",
          on: {
            click: function () {
              var n = NODES.explain || document.getElementById("acExplainText");
              var text = n ? n.value : "";
              UI.gaeb.explain = text;
              S.saveGaebbyeo(g.subject, {
                recall: UI.gaeb.recall || "",
                explain: text,
                keywords: Object.keys(g.picked).filter(function (k) { return g.picked[k]; }),
                checklist: UI.gaeb.checklist,
                done: true
              });
              S.addXp(8);
              toast("개뼈노트 완성! 내 것으로 만들었어요.");
              render();
            }
          }
        }, ["개뼈노트 완성"])
      ]));
      wrap.appendChild(box3);
    }

    if (saved.at) {
      var savedDay = saved.day || (saved.at ? saved.at.slice(0, 10) : "");
      wrap.appendChild(el("p", { class: "ac-note ac-gaeb-saved", text: "저장된 개뼈노트: " + savedDay + (saved.done ? " · 완성" : " · 작성 중") }));
    }
    return wrap;
  }

  var gaebTimer = null;
  function startGaebTimer() {
    var left = 120;
    var node = NODES.timer || document.getElementById("acGaebTimer");
    if (gaebTimer && typeof clearInterval === "function") clearInterval(gaebTimer);
    function paint() {
      var m = Math.floor(left / 60), s = left % 60;
      if (node) node.textContent = m + ":" + (s < 10 ? "0" + s : s);
    }
    paint();
    if (typeof setInterval !== "function") return;
    gaebTimer = setInterval(function () {
      left -= 1;
      paint();
      if (left <= 0) { clearInterval(gaebTimer); gaebTimer = null; toast("2분이 지났어요. 키워드와 연결해 보세요."); }
    }, 1000);
  }

  /* ---------------- A4 인쇄 ---------------- */
  function makeSheet(count) {
    UI.sheet = { count: count, items: pickBalanced(count) };
    UI.printKind = "sheet";
  }

  function printLine(n) {
    var box = el("div", { class: "ac-plines" });
    for (var i = 0; i < (n || 2); i++) box.appendChild(el("span", { class: "ac-pline" }));
    return box;
  }

  function paper(title, sub, body) {
    return el("section", { class: "ac-paper" }, [
      el("div", { class: "ac-phead" }, [
        el("span", { class: "ac-pbrand", text: "킹아카데미 · 전과목 학습" }),
        el("h1", { class: "ac-ptitle", text: title }),
        el("p", { class: "ac-psub", text: sub }),
        el("div", { class: "ac-pmeta" }, [
          el("span", { text: "이름: " }),
          el("span", { class: "ac-pblank" }),
          el("span", { text: " 날짜: " }),
          el("span", { class: "ac-pblank" }),
          el("span", { text: " 점수: " }),
          el("span", { class: "ac-pblank" })
        ])
      ]),
      body
    ]);
  }

  function viewPrint() {
    var wrap = el("div", { class: "view ac-print" });
    wrap.appendChild(el("div", { class: "ac-nav ac-noprint" }, [
      el("button", {
        class: "ac-back", type: "button", id: "acPrintBack",
        on: { click: function () { go("exam"); } }
      }, [icon("back", "ac-ico"), el("span", { text: "평가" })]),
      el("button", {
        class: "ac-primary-btn ac-small", type: "button", id: "acDoPrint",
        on: { click: function () { if (global.print) global.print(); } }
      }, [icon("printer", "ac-ico"), "인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(el("p", { class: "ac-note ac-noprint", text: "A4로 인쇄하거나 PDF로 저장해 사무실 프린터에서 뽑아 쓰세요." }));

    if (UI.printKind === "wrong" || UI.printKind === "report") {
      var wrong = pickWrong(20);
      var body = el("div", { class: "ac-pbody" });
      body.appendChild(el("div", { class: "ac-pblock" }, [
        el("p", { class: "ac-pblock-title", text: "오답노트 " + wrong.length + "개" }),
        wrong.length ? wrong.map(function (it, i) {
          return el("div", { class: "ac-pq" }, [
            el("p", { class: "ac-pq-text", text: (i + 1) + ". [" + subjectOf(it.subject).name + "] " + it.q }),
            el("p", { class: "ac-pq-answer", text: "정답: " + it.choices[it.answer] + " | 해설: " + it.why })
          ]);
        }) : el("p", { class: "ac-pq-text", text: "오답이 없습니다." })
      ]));
      var stats = el("div", { class: "ac-pblock" }, [
        el("p", { class: "ac-pblock-title", text: "과목별 점수" }),
        mainSubjects().map(function (s) {
          var st = STATS[s.id] || { score: 0, progress: 0 };
          return el("p", { class: "ac-pq-text", text: s.name + ": 점수 " + (st.tries ? st.score : "-") + "점 · 진도 " + st.progress + "%" });
        }),
        printLine(2)
      ]);
      wrap.appendChild(paper(UI.printKind === "report" ? "성장 리포트" : "오답노트", new Date().toLocaleDateString("ko-KR") + " 기준", el("div", { class: "ac-pbody" }, [stats, body])));
      return wrap;
    }

    if (!UI.sheet) makeSheet(UI.printCount || 15);
    var sheet = UI.sheet;
    var qbody = el("div", { class: "ac-pbody ac-p2col" });
    sheet.items.forEach(function (it, i) {
      qbody.appendChild(el("div", { class: "ac-pq" }, [
        el("div", { class: "ac-pq-head" }, [
          el("span", { class: "ac-pq-no", text: String(i + 1) }),
          el("span", { class: "ac-pq-tag", text: subjectOf(it.subject).name })
        ]),
        it.material ? el("p", { class: "ac-pq-mat", text: it.material }) : null,
        el("p", { class: "ac-pq-text", text: it.q }),
        el("p", { class: "ac-pq-choices", text: it.choices.map(function (c, ci) { return (ci + 1) + ") " + c; }).join("   ") }),
        printLine(1)
      ]));
    });
    wrap.appendChild(paper("전과목 평가 학습지", sheet.count + "문항 · 국어·영어·수학·과학·사회·한자·한국사", qbody));

    var kbody = el("div", { class: "ac-pbody ac-p2col ac-pskip" });
    sheet.items.forEach(function (it, i) {
      kbody.appendChild(el("div", { class: "ac-pq ac-pq-key" }, [
        el("p", { class: "ac-pq-text", text: (i + 1) + ". " + it.choices[it.answer] }),
        el("p", { class: "ac-pq-answer", text: it.why })
      ]));
    });
    wrap.appendChild(paper("정답과 해설", "같은 문제의 답과 한 줄 해설", kbody));
    return wrap;
  }


  /* ============================================================
   *  오늘의 미션 · 시험대비 D-Day · 약점 클리닉 · 교과 문해력
   * ============================================================ */

  function starsLine() {
    var st = S.missionStreak();
    return el("div", { class: "ac-starline" }, [
      el("span", { class: "ac-stars", text: "⭐ " + S.starsTotal() + "별" }),
      el("span", { class: "ac-mstreak", text: "🔥 " + (st.count > 0 ? st.count + "일 연속" : "오늘부터") }),
      el("span", { class: "ac-badge-count", text: "🏅 배지 " + badgeList().filter(function (b) { return b.ok; }).length + "개" })
    ]);
  }

  function badgeList() {
    var seen = 0;
    POOL.forEach(function (it) { var r = S.itemRecord(it.id); if (r.right + r.wrong > 0) seen += 1; });
    var ch = S.challengeGet();
    var pct = ch ? ddayProgress(ch).pct : 0;
    var st = S.missionStreak();
    return [
      { id: "first", emoji: "⭐", name: "첫 별", ok: S.starsTotal() >= 1 },
      { id: "m3", emoji: "🔥", name: "3일 연속", ok: st.count >= 3 },
      { id: "m7", emoji: "🔥", name: "7일 연속", ok: st.count >= 7 },
      { id: "m30", emoji: "🏅", name: "30일 연속", ok: st.count >= 30 },
      { id: "q50", emoji: "📘", name: "문항 50개", ok: seen >= 50 },
      { id: "q150", emoji: "📚", name: "문항 150개", ok: seen >= 150 },
      { id: "cl5", emoji: "🎯", name: "클리닉 5스팟", ok: S.clinicDoneCount() >= 5 },
      { id: "dd", emoji: "🏆", name: "D-Day 완주", ok: !!ch && pct >= 100 }
    ];
  }

  /* ---------- 홈: 오늘의 미션 ---------- */
  function missionHomeCard() {
    var m = todayMission();
    if (!m) m = createMission();
    var done = m.cards.filter(function (c) { return c.done; }).length;
    var card = el("section", { class: "card ac-mission", id: "acMission" });
    card.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "🔥 오늘의 미션 · 자동 시간표" }),
      el("span", { class: "ac-sec-right", text: done + " / " + m.cards.length + " 완료" })
    ]));
    card.appendChild(starsLine());
    card.appendChild(bar(pct(done, m.cards.length), "ac-blue"));
    var row = el("div", { class: "ac-mission-cards" });
    m.cards.forEach(function (c, i) {
      row.appendChild(el("button", {
        class: "ac-mcard" + (c.done ? " is-done" : ""), type: "button", id: "acMCard" + i,
        on: { click: function () { if (!c.done) startMissionCard(c); } }
      }, [
        el("span", { class: "ac-mcard-no", text: c.done ? "✓" : String(i + 1) }),
        el("span", { class: "ac-mcard-emoji", text: c.subject === "clinic" ? "🎯" : subjectOf(c.subject).emoji }),
        el("span", { class: "ac-mcard-title", text: c.title }),
        el("span", { class: "ac-mcard-desc", text: c.desc })
      ]));
    });
    card.appendChild(row);
    card.appendChild(el("div", { class: "ac-mission-actions" }, [
      el("button", {
        class: "ac-primary-btn ac-small", type: "button", id: "acMissionStart",
        on: { click: function () { var next = m.cards.filter(function (c) { return !c.done; })[0]; if (next) startMissionCard(next); else toast("오늘 미션을 모두 마쳤어요!"); } }
      }, [done ? (done === m.cards.length ? "오늘 미션 완료 🎉" : "이어서 하기") : "오늘 미션 시작"]),
      el("button", {
        class: "ac-mini-btn", type: "button", id: "acMissionOpen",
        on: { click: function () { go("mission"); } }
      }, ["학년·목표 바꾸기"])
    ]));
    if (done === m.cards.length) {
      card.appendChild(el("p", { class: "ac-note ac-mission-done", text: "오늘 미션 완료! 별 +" + (m.cards.length + 3) + "개를 받았어요." }));
    }
    return card;
  }

  function viewMission() {
    var m = todayMission() || createMission();
    var wrap = el("div", { class: "view ac-mission-view" });
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "웅진 스마트올식 학습 루프" }),
      el("h1", { class: "ac-vtitle", text: "오늘의 미션" }),
      el("p", { class: "ac-vsub", text: "학년과 목표를 고르면 오늘 할 20분 분량을 자동으로 짜 줍니다. 카드를 하나 끝낼 때마다 별이 쌓이고, 미션을 모두 끝내면 연속 학습이 이어집니다." })
    ]));
    wrap.appendChild(starsLine());

    var g = el("div", { class: "ac-chips" });
    GRADES.forEach(function (grade) {
      g.appendChild(el("button", {
        class: "ac-chip" + (m.grade === grade ? " is-active" : ""), type: "button", id: "acGrade-" + grade,
        on: { click: function () { createMission(grade, m.goal); toast(grade + " 시간표로 다시 짰어요."); render(); } }
      }, [grade]));
    });
    wrap.appendChild(el("p", { class: "ac-field-label", text: "학년" }));
    wrap.appendChild(g);
    var gl = el("div", { class: "ac-chips" });
    GOALS.forEach(function (goal) {
      gl.appendChild(el("button", {
        class: "ac-chip" + (m.goal === goal.id ? " is-active" : ""), type: "button", id: "acGoal-" + goal.id,
        on: { click: function () { createMission(m.grade, goal.id); toast(goal.name + " 목표로 다시 짰어요."); render(); } }
      }, [goal.name]));
    });
    wrap.appendChild(el("p", { class: "ac-field-label", text: "목표" }));
    wrap.appendChild(gl);

    var done = m.cards.filter(function (c) { return c.done; }).length;
    var list = el("section", { class: "card ac-mission-list" });
    list.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "오늘의 " + m.cards.length + "미션 · 20분" }),
      el("span", { class: "ac-sec-right", text: done + " / " + m.cards.length })
    ]));
    list.appendChild(bar(pct(done, m.cards.length), "ac-blue"));
    m.cards.forEach(function (c, i) {
      list.appendChild(el("div", { class: "ac-mrow" + (c.done ? " is-done" : "") }, [
        el("span", { class: "ac-mrow-no", text: c.done ? "✓" : String(i + 1) }),
        el("div", { class: "ac-mrow-copy" }, [
          el("b", { text: (c.subject === "clinic" ? "🎯 " : subjectOf(c.subject).emoji + " ") + c.title }),
          el("span", { text: c.desc + (c.done ? " · 완료" : "") })
        ]),
        c.done ? el("span", { class: "ac-tag", text: "완료" }) : el("button", {
          class: "ac-mini-btn", type: "button", id: "acMRowGo" + i,
          on: { click: function () { startMissionCard(c); } }
        }, ["시작"])
      ]));
    });
    wrap.appendChild(list);

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [el("h2", { text: "🏅 배지" })]));
    var badges = el("div", { class: "ac-badges" });
    badgeList().forEach(function (b) {
      badges.appendChild(el("div", { class: "ac-badge" + (b.ok ? " is-on" : "") }, [
        el("span", { class: "ac-badge-emoji", text: b.emoji }),
        el("span", { text: b.name })
      ]));
    });
    wrap.appendChild(badges);

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [el("h2", { text: "⏰ 여유 있을 때 30분 코스" })]));
    var extra = el("section", { class: "card" });
    ACAD.routine.forEach(function (b, i) {
      extra.appendChild(el("button", {
        class: "ac-routine-row", type: "button", id: "acRoutine" + i,
        on: {
          click: function () {
            if (b.subject === "kor" && i === 2) { UI.passageId = ACAD.kor.passages[0].id; go("passage"); return; }
            var items = bySubject(b.subject);
            if (b.subject === "kor") items = items.filter(function (it) { return it.unit === "어휘" || it.unit === "속담"; });
            if (b.subject === "sci") items = items.filter(function (it) { return it.skill === "개념"; });
            if (b.subject === "soc") items = items.filter(function (it) { return it.skill === "자료 읽기"; });
            startQuiz(shuffle(items).slice(0, Math.max(3, Math.round(b.min / 2))), b.title, "practice");
          }
        }
      }, [
        el("span", { class: "ac-routine-time", text: b.min + "분" }),
        el("div", { class: "ac-routine-copy" }, [el("b", { text: subjectOf(b.subject).emoji + " " + b.title }), el("span", { text: b.desc })]),
        icon("chevron", "ac-chev")
      ]));
    });
    wrap.appendChild(extra);
    return wrap;
  }

  /* ---------- 홈: D-Day ---------- */
  function ddayHomeCard() {
    var ch = S.challengeGet();
    var card = el("section", { class: "card ac-dday" + (ch ? "" : " is-empty"), id: "acDday" });
    card.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "⏳ 시험대비 D-Day" }),
      el("span", { class: "ac-sec-right", text: ch ? "D-" + Math.max(0, ddayDays(ch)) : "아직 없음" })
    ]));
    if (ch) {
      var pr = ddayProgress(ch);
      card.appendChild(el("div", { class: "ac-dday-top" }, [
        el("div", { class: "ac-dday-copy" }, [
          el("b", { class: "ac-dday-name", text: ch.name }),
          el("span", { class: "ac-dday-sub", text: ch.date + " · 범위 " + ch.units.length + "단원" })
        ]),
        el("span", { class: "ac-dday-pct", text: pr.pct + "%" })
      ]));
      card.appendChild(bar(pr.pct, "ac-blue"));
      var stages = el("div", { class: "ac-dday-mini" });
      ["개념 정리", "단원 마스터", "약점 클리닉"].forEach(function (label, i) {
        var doneN = 0;
        pr.stages.forEach(function (sg) {
          if (i === 0 && sg.concept) doneN += 1;
          if (i === 1 && sg.master) doneN += 1;
          if (i === 2 && sg.clinic) doneN += 1;
        });
        stages.appendChild(el("span", { class: "ac-dday-step" + (doneN === pr.stages.length ? " is-done" : "") }, [
          el("b", { text: label }),
          el("span", { text: doneN + " / " + pr.stages.length })
        ]));
      });
      card.appendChild(stages);
      card.appendChild(el("button", {
        class: "ac-primary-btn ac-small", type: "button", id: "acDdayOpen",
        on: { click: function () { go("dday"); } }
      }, ["챌린지 이어서"]));
    } else {
      card.appendChild(el("p", { class: "ac-note", text: "시험 이름과 날짜, 범위 단원을 고르면 ‘개념 정리 → 단원 마스터 → 약점 클리닉’ 순서로 오늘 할 일을 만들어 드립니다." }));
      card.appendChild(el("button", {
        class: "ac-primary-btn ac-small", type: "button", id: "acDdayOpen",
        on: { click: function () { go("dday"); } }
      }, ["D-Day 챌린지 만들기"]));
    }
    return card;
  }

  function viewDday() {
    var ch = S.challengeGet();
    var wrap = el("div", { class: "view ac-dday-view" });
    wrap.appendChild(acBack("홈", "home"));

    if (!ch) {
      wrap.appendChild(el("div", { class: "ac-vhead" }, [
        el("p", { class: "ac-kicker", text: "시험대비모드" }),
        el("h1", { class: "ac-vtitle", text: "D-Day 챌린지" }),
        el("p", { class: "ac-vsub", text: "시험 이름과 날짜, 범위 단원을 고르면 챌린지 미션이 자동으로 만들어집니다." })
      ]));
      var form = el("section", { class: "card ac-dday-form" });
      form.appendChild(el("label", { class: "ac-field-label", for: "acDdayName", text: "시험 이름" }));
      var name = el("input", { class: "ac-input", type: "text", id: "acDdayName", placeholder: "예: 2학기 기말고사", maxlength: "40", on: { input: function (ev) { UI.dday.name = ev.target.value; } } });
      name.value = UI.dday.name || "";
      NODES.ddayName = name;
      form.appendChild(name);
      form.appendChild(el("label", { class: "ac-field-label", for: "acDdayDate", text: "시험 날짜" }));
      var date = el("input", { class: "ac-input", type: "date", id: "acDdayDate", on: { input: function (ev) { UI.dday.date = ev.target.value; } } });
      date.value = UI.dday.date || S.addDays(S.dateKey(), 14);
      NODES.ddayDate = date;
      form.appendChild(date);
      form.appendChild(el("p", { class: "ac-field-label", text: "범위 단원 (여러 개 선택)" }));
      var units = el("div", { class: "ac-keygrid" });
      ddayUnitOptions().forEach(function (o) {
        var on = !!UI.dday.units[o.key];
        units.appendChild(el("button", {
          class: "ac-key" + (on ? " is-on" : ""), type: "button", id: "acDUnit-" + o.key,
          on: { click: function () { UI.dday.units[o.key] = !UI.dday.units[o.key]; render(); } }
        }, [o.emoji + " " + o.title]));
      });
      NODES.ddayUnits = units;
      form.appendChild(units);
      var pickedCount = Object.keys(UI.dday.units).filter(function (k) { return UI.dday.units[k]; }).length;
      form.appendChild(el("p", { class: "ac-note", text: pickedCount + "단원 선택됨 · 단원마다 3단계(개념·마스터·클리닉) 미션이 생깁니다." }));
      form.appendChild(el("button", {
        class: "ac-primary-btn ac-wide", type: "button", id: "acDdayCreate",
        on: {
          click: function () {
            var nm = NODES.ddayName ? NODES.ddayName.value.trim() : "";
            var dt = NODES.ddayDate ? NODES.ddayDate.value : "";
            var keys = Object.keys(UI.dday.units).filter(function (k) { return UI.dday.units[k]; });
            if (!nm) { toast("시험 이름을 적어 주세요."); return; }
            if (!dt) { toast("시험 날짜를 골라 주세요."); return; }
            if (!keys.length) { toast("범위 단원을 하나 이상 골라 주세요."); return; }
            S.challengeSave({ name: nm, date: dt, units: keys, concepts: {}, masters: {}, createdAt: new Date().toISOString() });
            UI.dday = { name: "", date: "", units: {} };
            toast("D-Day 챌린지를 만들었어요. 오늘부터 3단계로 달려요!");
            render();
          }
        }
      }, ["챌린지 만들기"]));
      wrap.appendChild(form);
      return wrap;
    }

    var pr = ddayProgress(ch);
    var days = ddayDays(ch);
    wrap.appendChild(el("section", { class: "ac-dhero" }, [
      el("p", { class: "ac-dhero-label", text: ch.name }),
      el("p", { class: "ac-dhero-dday", text: days > 0 ? "D-" + days : days === 0 ? "D-DAY" : "D+" + Math.abs(days) }),
      el("p", { class: "ac-dhero-sub", text: ch.date + " · 범위 " + ch.units.length + "단원 · 3단계 " + pr.total + "미션" }),
      bar(pr.pct, "ac-white"),
      el("p", { class: "ac-dhero-pct", text: "챌린지 진행률 " + pr.pct + "% (" + pr.done + " / " + pr.total + ")" })
    ]));

    var list = el("div", { class: "ac-dday-stages" });
    pr.stages.forEach(function (sg) {
      var title = unitTitleOf(sg.subject, sg.unit);
      var s = subjectOf(sg.subject);
      var card = el("section", { class: "card ac-stage" });
      card.appendChild(el("div", { class: "ac-stage-head" }, [
        el("span", { class: "ac-tag ac-tag-subject", text: s.emoji + " " + s.name }),
        el("b", { class: "ac-stage-name", text: title })
      ]));
      card.appendChild(el("div", { class: "ac-stage-rows" }, [
        el("div", { class: "ac-stage-row" + (sg.concept ? " is-done" : "") }, [
          el("span", { class: "ac-stage-no", text: sg.concept ? "✓" : "1" }),
          el("div", { class: "ac-stage-copy" }, [el("b", { text: "핵심 개념 정리" }), el("span", { text: sg.concept ? "완료" : "개념 카드 읽고 정리" })]),
          sg.concept ? el("span", { class: "ac-tag", text: "완료" }) : el("button", {
            class: "ac-mini-btn", type: "button", id: "acStConcept-" + sg.key,
            on: { click: function () { UI.unit = sg.unit; UI.subject = sg.subject; go("unit"); } }
          }, ["개념 보기"])
        ]),
        el("div", { class: "ac-stage-row" + (sg.master ? " is-done" : "") }, [
          el("span", { class: "ac-stage-no", text: sg.master ? "✓" : "2" }),
          el("div", { class: "ac-stage-copy" }, [el("b", { text: "단원 마스터" }), el("span", { text: sg.master ? "완료 (80점 이상)" : "단원 문제 80점 이상" })]),
          sg.master ? el("span", { class: "ac-tag", text: "완료" }) : el("button", {
            class: "ac-mini-btn", type: "button", id: "acStMaster-" + sg.key,
            on: { click: function () { startUnitMaster(sg); } }
          }, ["도전"])
        ]),
        el("div", { class: "ac-stage-row" + (sg.clinic ? " is-done" : "") }, [
          el("span", { class: "ac-stage-no", text: sg.clinic ? "✓" : "3" }),
          el("div", { class: "ac-stage-copy" }, [el("b", { text: "약점 클리닉" }), el("span", { text: sg.clinic ? "완료" : "이 단원 개념 스팟 극복" })]),
          sg.clinic ? el("span", { class: "ac-tag", text: "완료" }) : el("button", {
            class: "ac-mini-btn", type: "button", id: "acStClinic-" + sg.key,
            on: { click: function () { UI.clinicFilter = { subject: sg.subject, unit: sg.unit }; go("clinic"); } }
          }, ["클리닉"])
        ])
      ]));
      list.appendChild(card);
    });
    wrap.appendChild(list);
    if (pr.pct >= 100) {
      wrap.appendChild(el("div", { class: "card ac-allgood" }, [
        el("p", { class: "ac-allgood-emoji", text: "🏆" }),
        el("p", { text: "D-Day 챌린지 완주! 배지도 받았어요." })
      ]));
    }
    wrap.appendChild(el("button", {
      class: "ac-ghost-btn ac-wide", type: "button", id: "acDdayClear",
      on: {
        click: function () {
          S.challengeClear();
          UI.dday = { name: "", date: "", units: {} };
          toast("챌린지를 지웠어요. 새 시험으로 다시 만들 수 있어요.");
          render();
        }
      }
    }, ["이 챌린지 지우기"]));
    return wrap;
  }

  function startUnitMaster(sg) {
    var items = bySubject(sg.subject).filter(function (it) { return it.unit && it.unit.indexOf(sg.unit) >= 0; });
    if (!items.length) items = bySubject(sg.subject);
    startQuiz(shuffle(items).slice(0, 8), unitTitleOf(sg.subject, sg.unit) + " 단원 마스터", "dday-master", { ddayUnit: sg.key });
  }

  /* ---------- 약점 클리닉 ---------- */
  function clinicHomeCard() {
    var weak = weakSpots(3);
    var done = S.clinicDoneCount();
    var card = el("section", { class: "card ac-clinic-home", id: "acClinicCard" });
    card.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "🎯 약점 클리닉 · 개념 스팟" }),
      el("span", { class: "ac-sec-right", text: "극복 " + done + " / " + SPOTS.length })
    ]));
    if (!weak.length) {
      card.appendChild(el("p", { class: "ac-note", text: "아직 약점 스팟이 없어요. 평가에서 틀린 문제가 생기면 개념 단위로 묶여 여기에 TOP 3가 뜹니다." }));
      card.appendChild(el("button", {
        class: "ac-primary-btn ac-small", type: "button", id: "acClinicTry",
        on: { click: function () { startExam(5); } }
      }, ["전 영역 5문항 풀고 약점 찾기"]));
      return card;
    }
    var list = el("div", { class: "ac-weak-list" });
    weak.forEach(function (w, i) {
      list.appendChild(el("button", {
        class: "ac-weak-row", type: "button", id: "acWeak" + i,
        on: { click: function () { openClinic(w.spot.id); } }
      }, [
        el("span", { class: "ac-weak-rank", text: "TOP" + (i + 1) }),
        el("div", { class: "ac-weak-copy" }, [
          el("b", { text: subjectOf(w.spot.subject).emoji + " " + w.spot.name }),
          el("span", { text: "틀린 문제 " + w.wrong + "개 · " + w.spot.unitTitle })
        ]),
        icon("chevron", "ac-chev")
      ]));
    });
    card.appendChild(list);
    card.appendChild(el("button", {
      class: "ac-ghost-btn ac-wide", type: "button", id: "acClinicAll",
      on: { click: function () { UI.clinicFilter = null; go("clinic"); } }
    }, ["약점 클리닉 전체 보기"]));
    return card;
  }

  function viewClinic() {
    var ui = UI.clinic;
    if (ui && ui.spotId) return viewClinicDetail();

    var filter = UI.clinicFilter;
    var stats = spotStats();
    if (filter) stats = stats.filter(function (x) { return x.spot.subject === filter.subject && x.spot.unit === filter.unit; });
    var weak = stats.filter(function (x) { return x.wrong > 0 && !x.done; })
      .sort(function (a, b) { return b.wrong - a.wrong || a.score - b.score; });
    var rest = stats.filter(function (x) { return weak.indexOf(x) < 0; });
    var done = S.clinicDoneCount();

    var wrap = el("div", { class: "view ac-clinic" });
    wrap.appendChild(el("div", { class: "ac-nav" }, [
      el("button", {
        class: "ac-back", type: "button", id: "acClinicBack",
        on: { click: function () { UI.clinicFilter = null; go("home"); } }
      }, [icon("back", "ac-ico"), el("span", { text: "홈" })]),
      el("span", { class: "ac-nav-right", text: "개념 스팟 " + SPOTS.length + "개" })
    ]));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "대치동식 약점 클리닉" }),
      el("h1", { class: "ac-vtitle", text: "틀린 문제를 개념으로 묶다" }),
      el("p", { class: "ac-vsub", text: "틀린 문항을 문제 번호가 아니라 핵심 개념(스팟)으로 묶었습니다. 스팟을 누르면 짧은 처방 레슨과 확인 문제가 나오고, 다 맞히면 ‘약점 극복 완료’로 체크됩니다." }),
      filter ? el("p", { class: "ac-note", text: "지금은 " + subjectOf(filter.subject).name + " · " + unitTitleOf(filter.subject, filter.unit) + " 단원만 보고 있어요." }) : null
    ]));
    wrap.appendChild(el("div", { class: "ac-clinic-stats" }, [
      el("div", { class: "ac-cstat" }, [el("b", { text: String(done) }), el("span", { text: "극복한 스팟" })]),
      el("div", { class: "ac-cstat" }, [el("b", { text: String(weak.length) }), el("span", { text: "남은 약점" })]),
      el("div", { class: "ac-cstat" }, [el("b", { text: S.starsTotal() + "개" }), el("span", { text: "모은 별" })])
    ]));

    if (weak.length) {
      wrap.appendChild(el("div", { class: "ac-sec-head" }, [
        el("h2", { text: "가장 약한 스팟" }),
        el("span", { class: "ac-sec-right", text: "틀린 문제 많은 순" })
      ]));
      var wl = el("div", { class: "ac-weak-list" });
      weak.forEach(function (w, i) {
        wl.appendChild(clinicRow(w, "TOP" + (i + 1), true));
      });
      wrap.appendChild(wl);
    } else {
      wrap.appendChild(el("div", { class: "card ac-allgood" }, [
        el("p", { class: "ac-allgood-emoji", text: "🎯" }),
        el("p", { text: "이 범위에는 남은 약점이 없어요. 다른 과목을 확인해 보세요." })
      ]));
    }

    if (rest.length) {
      wrap.appendChild(el("div", { class: "ac-sec-head" }, [
        el("h2", { text: "전체 스팟" }),
        el("span", { class: "ac-sec-right", text: rest.length + "개" })
      ]));
      var rl = el("div", { class: "ac-weak-list" });
      rest.slice(0, 30).forEach(function (w) { rl.appendChild(clinicRow(w, w.done ? "완료" : "—", false)); });
      wrap.appendChild(rl);
    }
    return wrap;
  }

  function clinicRow(w, badge, highlight) {
    var s = subjectOf(w.spot.subject);
    return el("button", {
      class: "ac-weak-row" + (w.done ? " is-done" : "") + (highlight ? " is-top" : ""), type: "button",
      id: "acSpot-" + w.spot.id,
      on: { click: function () { openClinic(w.spot.id); } }
    }, [
      el("span", { class: "ac-weak-rank" + (highlight ? " is-top" : ""), text: badge }),
      el("div", { class: "ac-weak-copy" }, [
        el("b", { text: s.emoji + " " + w.spot.name }),
        el("span", { text: w.spot.unitTitle + " · 틀림 " + w.wrong + " · " + (w.tries ? w.score + "점" : "아직 안 풂") })
      ]),
      w.done ? el("span", { class: "ac-tag", text: "극복" }) : icon("chevron", "ac-chev")
    ]);
  }

  function openClinic(spotId) {
    var sp = spotById(spotId);
    if (!sp) return;
    var wrongIds = sp.items.filter(function (id) { return S.itemRecord(id).wrong > 0; });
    var others = sp.items.filter(function (id) { return wrongIds.indexOf(id) < 0; });
    var pool = wrongIds.concat(shuffle(others));
    var items = pool.slice(0, Math.min(2, pool.length)).map(itemById).filter(Boolean);
    UI.clinic = { spotId: spotId, items: items, idx: 0, picked: null, failed: false, done: false, retry: 0 };
    Speech.stop();
    go("clinic");
  }

  function viewClinicDetail() {
    var c = UI.clinic;
    var sp = spotById(c.spotId);
    if (!sp) { UI.clinic = null; return viewClinic(); }
    var wrap = el("div", { class: "view ac-clinic-detail" });
    wrap.appendChild(el("div", { class: "ac-nav" }, [
      el("button", {
        class: "ac-back", type: "button", id: "acClinicBack",
        on: { click: function () { UI.clinic = null; render(); } }
      }, [icon("back", "ac-ico"), el("span", { text: "약점 클리닉" })]),
      el("span", { class: "ac-nav-right", text: subjectOf(sp.subject).name })
    ]));

    var lesson = el("section", { class: "card ac-lesson", id: "acLesson" });
    lesson.appendChild(el("p", { class: "ac-kicker", text: "처방 레슨 · 한눈에 보는 핵심" }));
    lesson.appendChild(el("h1", { class: "ac-lesson-title", text: sp.name }));
    lesson.appendChild(el("p", { class: "ac-lesson-sub", text: sp.unitTitle }));
    lesson.appendChild(el("p", { class: "ac-lesson-body", text: sp.summary }));
    var acts = el("div", { class: "ac-lesson-acts" }, [
      el("button", {
        class: "ac-mini-btn", type: "button", id: "acLessonTts",
        on: { click: function () { Speech.speak(sp.name + ". " + sp.summary, 0.95); } }
      }, [icon("speaker", "ac-ico"), "듣기"]),
      el("button", {
        class: "ac-mini-btn", type: "button", id: "acLessonMore",
        on: { click: function () { UI.unit = sp.unit; UI.subject = sp.subject; go("unit"); } }
      }, ["개념 카드 더 보기"])
    ]);
    lesson.appendChild(acts);
    wrap.appendChild(lesson);

    if (c.done) {
      var doneCard = el("section", { class: "card ac-clinic-done", id: "acClinicDone" }, [
        el("p", { class: "ac-clinic-done-emoji", text: "🎉" }),
        el("b", { class: "ac-clinic-done-title", text: "약점 극복 완료!" }),
        el("p", { class: "ac-note", text: "이 스팟의 확인 문제를 모두 맞혔어요. 별 +1개를 받았습니다." }),
        el("button", {
          class: "ac-primary-btn ac-small", type: "button", id: "acClinicNext",
          on: { click: function () { UI.clinic = null; render(); } }
        }, ["다른 약점 보기"])
      ]);
      wrap.appendChild(doneCard);
      return wrap;
    }

    if (!c.items.length) {
      wrap.appendChild(el("p", { class: "ac-note", text: "이 스팟에 확인 문제가 없어요." }));
      return wrap;
    }
    var it = c.items[c.idx];
    var qcard = el("section", { class: "card ac-qcard ac-clinic-q", id: "acClinicQ" });
    qcard.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "✏️ 확인 문제 " + (c.idx + 1) + " / " + c.items.length }),
      el("span", { class: "ac-sec-right", text: "다 맞히면 극복 완료" })
    ]));
    if (it.material) qcard.appendChild(el("pre", { class: "ac-material", text: it.material }));
    qcard.appendChild(el("p", { class: "ac-q", id: "acClinicQText", text: it.q }));
    if (it.speak) {
      qcard.appendChild(el("button", {
        class: "ac-ghost-btn ac-listen", type: "button", id: "acClinicSpeak",
        on: { click: function () { Speech.speak(it.speak, 0.9); } }
      }, [icon("speaker", "ac-ico"), "문장 듣기"]));
    }
    var opts = el("div", { class: "ac-options" });
    it.choices.forEach(function (text, i) {
      var cls = "ac-option";
      if (c.picked !== null) {
        if (i === it.answer) cls += " is-correct";
        else if (i === c.picked) cls += " is-wrong";
      }
      opts.appendChild(el("button", {
        class: cls, type: "button", id: "acClinicOpt" + i,
        on: { click: function () { if (c.picked === null) clinicPick(i); } }
      }, [
        el("span", { class: "ac-option-key", text: String(i + 1) }),
        el("span", { class: "ac-option-text", text: text })
      ]));
    });
    qcard.appendChild(opts);
    if (c.picked !== null) {
      var ok = c.picked === it.answer;
      qcard.appendChild(el("div", { class: "ac-verdict " + (ok ? "is-good" : "is-bad"), id: "acClinicVerdict" }, [
        el("b", { text: ok ? "정답! 개념을 잡았어요." : "아쉬워요. 정답: " + it.choices[it.answer] }),
        el("span", { text: it.why })
      ]));
    }
    wrap.appendChild(qcard);

    if (c.picked !== null) {
      var last = c.idx + 1 >= c.items.length;
      wrap.appendChild(el("button", {
        class: "ac-primary-btn ac-wide", type: "button", id: "acClinicNext",
        on: { click: function () { clinicNext(); } }
      }, [last ? (c.failed ? "다시 도전" : "약점 극복 완료하기") : "다음 문제"]));
    } else {
      wrap.appendChild(el("p", { class: "ac-note", text: "보기를 고르면 바로 해설이 나옵니다." }));
    }
    if (c.failed && c.picked !== null) {
      wrap.appendChild(el("p", { class: "ac-note", text: "한 문제를 틀렸어요. 마지막에 ‘다시 도전’으로 한 번 더 풀면 완료됩니다." }));
    }
    return wrap;
  }

  function clinicPick(i) {
    var c = UI.clinic;
    if (!c || c.picked !== null) return;
    var it = c.items[c.idx];
    var ok = i === it.answer;
    c.picked = i;
    if (!ok) c.failed = true;
    S.recordItem(it, ok);
    if (ok) S.addXp(2);
    render();
  }

  function clinicNext() {
    var c = UI.clinic;
    if (!c) return;
    if (c.idx + 1 < c.items.length) {
      c.idx += 1;
      c.picked = null;
      render();
      return;
    }
    if (c.failed) {
      /* 같은 스팟의 다른 문제로 한 번 더 */
      var sp = spotById(c.spotId);
      var items = shuffle(sp.items).slice(0, Math.min(2, sp.items.length)).map(itemById).filter(Boolean);
      UI.clinic = { spotId: c.spotId, items: items, idx: 0, picked: null, failed: false, done: false, retry: (c.retry || 0) + 1 };
      toast("다시 도전! 이번엔 개념을 떠올리며 풀어 보세요.");
      render();
      return;
    }
    S.markClinic(c.spotId, true);
    S.addXp(6);
    c.done = true;
    toast("약점 극복 완료! 별 +1개를 받았어요.");
    render();
  }

  /* ---------- 교과 연계 문해력 ---------- */
  function readingHomeCard() {
    var list = ACAD.readings || [];
    var done = list.filter(function (r) { return readingDone(r.id); }).length;
    var next = pickReading(null);
    var card = el("section", { class: "card ac-reading-home", id: "acReadingCard" });
    card.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "📖 교과 연계 문해력" }),
      el("span", { class: "ac-sec-right", text: done + " / " + list.length + "편" })
    ]));
    card.appendChild(el("p", { class: "ac-note", text: "국어·과학·사회·한국사 교과 주제와 이어진 짧은 글을 읽고 주제·어휘·추론을 확인합니다." }));
    if (next) {
      card.appendChild(el("div", { class: "ac-reading-next" }, [
        el("span", { class: "ac-reading-emoji", text: subjectOf(next.subject).emoji }),
        el("div", { class: "ac-reading-copy" }, [
          el("b", { text: next.title }),
          el("span", { text: next.kind + " · " + next.minutes + "분 · 3문항" })
        ])
      ]));
    }
    var acts = el("div", { class: "ac-mission-actions" }, [
      el("button", {
        class: "ac-primary-btn ac-small", type: "button", id: "acReadingStart",
        on: { click: function () { UI.readingId = next.id; go("readingDetail"); } }
      }, ["오늘의 문해력 읽기"]),
      el("button", {
        class: "ac-mini-btn", type: "button", id: "acReadingList",
        on: { click: function () { go("reading"); } }
      }, ["8편 모두 보기"])
    ]);
    card.appendChild(acts);
    return card;
  }

  function viewReading() {
    var wrap = el("div", { class: "view ac-reading" });
    wrap.appendChild(acBack("홈", "home"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "교과 연계 문해력" }),
      el("h1", { class: "ac-vtitle", text: "읽고 생각하는 힘" }),
      el("p", { class: "ac-vsub", text: "짧은 글을 읽고 주제·어휘·추론을 확인합니다. 다 맞히면 별을 받고, 틀린 문제는 약점 클리닉 스팟으로 이어집니다." })
    ]));
    var list = el("div", { class: "ac-list" });
    (ACAD.readings || []).forEach(function (r) {
      var done = readingDone(r.id);
      list.appendChild(el("button", {
        class: "ac-row" + (done ? " is-done" : ""), type: "button", id: "acReading-" + r.id,
        on: { click: function () { UI.readingId = r.id; go("readingDetail"); } }
      }, [
        el("span", { class: "ac-row-no", text: subjectOf(r.subject).emoji }),
        el("div", { class: "ac-row-copy" }, [
          el("b", { text: r.title }),
          el("span", { text: subjectOf(r.subject).name + " · " + r.kind + " · " + r.minutes + "분" + (done ? " · 완료" : "") })
        ]),
        icon("chevron", "ac-chev")
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }

  function viewReadingDetail() {
    var r = readingById(UI.readingId) || (ACAD.readings || [])[0];
    if (!r) return viewReading();
    var wrap = el("div", { class: "view ac-reading-detail" });
    wrap.appendChild(acBack("문해력", "reading"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: subjectOf(r.subject).name + " · " + r.kind + " · " + r.minutes + "분" }),
      el("h1", { class: "ac-vtitle", text: r.title }),
      el("p", { class: "ac-vsub", text: r.intro })
    ]));
    var body = el("section", { class: "card ac-text", id: "acReadingBody" });
    r.body.forEach(function (p) { body.appendChild(el("p", { text: p })); });
    wrap.appendChild(body);

    var words = el("section", { class: "card ac-words" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "🔑 낱말 풀이" })])
    ]);
    r.words.forEach(function (w) {
      words.appendChild(el("p", { class: "ac-word-row" }, [el("b", { text: w.w }), el("span", { text: " — " + w.mean })]));
    });
    wrap.appendChild(words);

    var acts = el("div", { class: "ac-reading-acts" }, [
      el("button", {
        class: "ac-ghost-btn", type: "button", id: "acReadingTts",
        on: { click: function () { Speech.speak(r.body.join(" "), 0.9); toast("글을 읽어 드려요."); } }
      }, [icon("speaker", "ac-ico"), "글 듣기"]),
      el("button", {
        class: "ac-primary-btn", type: "button", id: "acReadingQuiz",
        on: {
          click: function () {
            var items = r.questions.map(function (q, i) {
              return {
                id: "read-" + r.id + "-q" + i, subject: r.subject, unit: "문해:" + r.id, unitTitle: r.title,
                skill: q.skill || "문해력", q: q.q, choices: q.choices, answer: q.answer, why: q.why
              };
            });
            startQuiz(items, r.title + " 문해력", "reading", { readingId: r.id });
          }
        }
      }, ["✏️ 읽었어요 · 3문항 풀기"])
    ]);
    wrap.appendChild(acts);
    return wrap;
  }

  /* ============================================================
   *  플라토 독서토론논술 — 세 번 읽기 → 4단계 질문 토론 → 3단계 글쓰기 + 문해력 리포트
   * ============================================================ */

  function PD() { return global.KingPlato; }
  function platoUI() {
    if (!UI.plato) UI.plato = { textId: null, readStep: 1, talkInput: "", talkHint: false, writeStep: 1, rubric: null, lastReply: "", reportTextId: null, checks: [false, false, false], step1Fb: null, step2Fb: null, step3Fb: null };
    return UI.plato;
  }
  function platoTexts() { return (ACAD.plato && ACAD.plato.texts) || []; }
  function platoText(id) { return PD().textById(id); }
  function platoRec(id) { return S.platoGet(id || platoUI().textId); }
  function platoDoneCount() { return S.platoDoneCount(); }
  function platoBestScore() {
    var reps = S.platoReports();
    if (!reps.length) return null;
    var best = 0;
    reps.forEach(function (r) { if (r.report && r.report.total > best) best = r.report.total; });
    return best;
  }
  function platoScoreTone(n) { return n >= 21 ? "green" : n >= 15 ? "blue" : "orange"; }

  function openPlatoText(id) {
    var st = platoUI();
    st.textId = id;
    st.readStep = 1;
    st.talkInput = "";
    st.talkHint = false;
    st.writeStep = 1;
    st.rubric = null;
    st.lastReply = "";
    st.checks = [false, false, false];
    st.step1Fb = null; st.step2Fb = null; st.step3Fb = null;
    go("platoText");
  }

  function platoSetReadStep(n) {
    var st = platoUI();
    st.readStep = Math.max(1, Math.min(3, Number(n) || 1));
    render();
  }

  function platoReadInput(key, val) {
    var st = platoUI();
    var patch = {};
    patch[key] = String(val || "");
    S.platoSaveRead(st.textId, patch);
  }

  function platoStep1Go() {
    var st = platoUI();
    var t = platoText(st.textId);
    var rec = platoRec(st.textId);
    var res = PD().checkStep1(t, rec.readData.sum);
    st.step1Fb = res;
    if (res.ok) {
      S.platoMarkRead(st.textId, 0);
      S.addXp(3);
      toast("1독 완료! " + res.feedback);
      st.readStep = 2;
    } else {
      toast(res.feedback);
    }
    render();
  }

  function platoEvPick(qi, oi) {
    var st = platoUI();
    var rec = platoRec(st.textId);
    var ev = (rec.readData.ev || []).slice();
    ev[qi] = oi;
    S.platoSaveRead(st.textId, { ev: ev });
    render();
  }

  function platoCheckToggle(i) {
    var st = platoUI();
    st.checks[i] = !st.checks[i];
    render();
  }

  function platoStep2Go() {
    var st = platoUI();
    var t = platoText(st.textId);
    var rec = platoRec(st.textId);
    var res = PD().checkStep2(t, rec.readData.ev, rec.readData.question);
    st.step2Fb = res;
    if (res.ok) {
      S.platoMarkRead(st.textId, 1);
      S.addXp(3);
      toast("2독 완료! " + res.feedback);
      st.readStep = 3;
    } else {
      toast(res.feedback);
    }
    render();
  }

  function platoStancePick(i) {
    var st = platoUI();
    var t = platoText(st.textId);
    var stance = t.reading.step3.stances[i] || "";
    S.platoSaveRead(st.textId, { stance: stance });
    render();
  }

  function platoStep3Go() {
    var st = platoUI();
    var t = platoText(st.textId);
    var rec = platoRec(st.textId);
    var res = PD().checkStep3(t, rec.readData.stance, rec.readData.view);
    st.step3Fb = res;
    if (res.ok) {
      S.platoMarkRead(st.textId, 2);
      S.addXp(3);
      toast("세 번 읽기 완료! " + res.feedback);
    } else {
      toast(res.feedback);
    }
    render();
  }

  function platoTalkHintToggle() {
    var st = platoUI();
    st.talkHint = !st.talkHint;
    render();
  }

  function platoTalkSend() {
    var st = platoUI();
    var t = platoText(st.textId);
    var rec = platoRec(st.textId);
    var text = PD().trim(st.talkInput);
    if (!text) { toast("생각을 한 줄이라도 적어 보세요."); return; }
    var stages = PD().talkStages();
    var idx = Math.min(rec.talk.stage, stages.length - 1);
    var stageId = stages[idx].id;
    var res = PD().tutorReply(t, stageId, text);
    var log = (rec.talk.log || []).slice();
    log.push({ role: "me", text: text, stage: stageId });
    log.push({ role: "tutor", text: res.reply, stage: stageId });
    var newStage = rec.talk.stage;
    var done = rec.talk.done;
    if (res.ok) {
      if (newStage + 1 >= stages.length) done = true;
      else newStage += 1;
      S.addXp(4);
    }
    S.platoSaveTalk(st.textId, { stage: newStage, log: log, done: done });
    st.lastReply = res.reply;
    st.lastOk = res.ok;
    st.talkInput = "";
    st.talkHint = false;
    if (res.ok && done) { S.addStars(2); toast("4단계 질문 토론 완주! 별 +2"); }
    else toast(res.ok ? "좋아요! 다음 질문으로 이어가요." : res.reply);
    render();
  }

  function platoSetWriteStep(n) {
    var st = platoUI();
    st.writeStep = Math.max(1, Math.min(3, Number(n) || 1));
    render();
  }

  function platoKwToggle(i) {
    var st = platoUI();
    var t = platoText(st.textId);
    var rec = platoRec(st.textId);
    var kw = t.writing.keywords[i];
    if (!kw) return;
    var picked = (rec.write.picked || []).slice();
    var at = picked.indexOf(kw);
    if (at >= 0) picked.splice(at, 1); else picked.push(kw);
    S.platoSaveWrite(st.textId, { picked: picked });
    render();
  }

  function platoWriteInput(key, val) {
    var st = platoUI();
    var patch = {};
    patch[key] = String(val || "");
    S.platoSaveWrite(st.textId, patch);
  }

  function platoWrite1Go() {
    var st = platoUI();
    var rec = platoRec(st.textId);
    var brain = PD().trim(rec.write.brain);
    var picked = rec.write.picked || [];
    if (brain.length < 8 && picked.length < 1) { toast("생각·근거 메모를 8자 이상 쓰거나 키워드를 하나 골라 보세요."); return; }
    st.writeStep = 2;
    toast("생각 쓰기 완료! 이제 서론-본론-결론 틀로 옮겨요.");
    render();
  }

  function platoWrite2Go() {
    var st = platoUI();
    var rec = platoRec(st.textId);
    var w = rec.write;
    if (PD().trim(w.intro).length < 4 || PD().trim(w.body).length < 4 || PD().trim(w.conclusion).length < 4) {
      toast("서론·본론·결론 세 칸을 모두 조금씩 채워 주세요.");
      return;
    }
    st.writeStep = 3;
    toast("형식 쓰기 완료! 이제 자기 관점 논술을 완성해요.");
    render();
  }

  function platoBringOutline() {
    var st = platoUI();
    var rec = platoRec(st.textId);
    var w = rec.write;
    var merged = [PD().trim(w.intro), PD().trim(w.body), PD().trim(w.conclusion)].filter(function (x) { return !!x; }).join(" ");
    if (!merged) { toast("서론·본론·결론을 먼저 써 주세요."); return; }
    S.platoSaveWrite(st.textId, { essay: merged });
    toast("틀에서 논술로 불러왔어요. 이제 다듬어 보세요.");
    render();
  }

  function platoWrite3Go() {
    var st = platoUI();
    var t = platoText(st.textId);
    var rec = platoRec(st.textId);
    var w = rec.write;
    var essay = PD().trim(w.essay);
    if (essay.length < 40) { toast("논술을 40자 이상 써 주세요. 지금 " + essay.length + "자예요."); return; }
    var res = PD().evaluateEssay(t, { essay: w.essay, intro: w.intro, body: w.body, conclusion: w.conclusion, brain: w.brain, picked: w.picked });
    res.at = S.dateKey();
    st.rubric = res;
    var wasDone = !!(rec.report);
    S.platoSaveReport(st.textId, res);
    S.addXp(10);
    if (res.total >= 75) S.addStars(2);
    toast("루브릭 첨삭 완료 · " + res.total + "점 (" + res.level + ")");
    render();
  }

  function platoOpenReport(textId) {
    var st = platoUI();
    st.reportTextId = textId || st.textId;
    go("platoReport");
  }

  /* ---------- 홈 카드 ---------- */
  function platoHomeCard() {
    var list = platoTexts();
    if (!list.length) return null;
    var done = platoDoneCount();
    var next = null;
    for (var i = 0; i < list.length; i++) {
      if (!S.platoGet(list[i].id).done) { next = list[i]; break; }
    }
    if (!next) next = list[0];
    var card = el("section", { class: "card ac-reading-home ac-plato-home", id: "acPlatoCard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "📚 플라토 독서토론논술" }),
        el("span", { class: "ac-sec-right", text: done + " / " + list.length + "편" })
      ]),
      el("p", { class: "ac-note", text: "세 번 읽기 → 4단계 플라톤식 질문 토론 → 3단계 전략적 글쓰기와 문해력 리포트. 인문·문학·사회·과학·환경·기술 실전 지문으로 생각하는 힘을 키워요." })
    ]);
    card.appendChild(el("div", { class: "ac-reading-next" }, [
      el("span", { class: "ac-reading-emoji", text: next.emoji }),
      el("div", { class: "ac-reading-copy" }, [
        el("b", { text: next.title }),
        el("span", { text: next.category + " · " + next.kind + " · " + next.minutes + "분 · 6단계 루프" })
      ])
    ]));
    card.appendChild(el("div", { class: "ac-mission-actions" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "acPlatoStart", on: { click: function () { openPlatoText(next.id); } } }, ["오늘의 플라토 시작"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "acPlatoList", on: { click: function () { go("plato"); } } }, [list.length + "편 모두 보기"])
    ]));
    return card;
  }

  /* ---------- 플라토 목록 ---------- */
  function viewPlato() {
    var wrap = el("div", { class: "view ac-plato" });
    wrap.appendChild(acBack("홈", "home"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "독서 · 토론 · 논술" }),
      el("h1", { class: "ac-vtitle", text: "플라토 독서토론논술" }),
      el("p", { class: "ac-vsub", text: "세 번 읽기(줄거리 → 근거·질문 → 내 관점)로 지문을 깊게 읽고, 사실적→해석적→평가적→사색적 4단계 질문 토론을 거쳐, 서론-본론-결론 논술과 문해력 리포트까지 완성해요." })
    ]));
    var list = platoTexts();
    var best = platoBestScore();
    wrap.appendChild(el("section", { class: "card pl-summary" }, [
      el("div", { class: "pl-summary-row" }, [
        el("div", { class: "pl-summary-main" }, [el("b", { text: platoDoneCount() + " / " + list.length }), el("span", { text: "완주한 지문" })]),
        el("div", { class: "pl-summary-side" }, [el("b", { text: best === null ? "—" : best + "점" }), el("span", { text: "최고 문해력 점수" })]),
        el("div", { class: "pl-summary-side" }, [el("b", { text: list.length + "편" }), el("span", { text: "실전 지문" })])
      ])
    ]));
    var rows = el("div", { class: "ac-list pl-list" });
    list.forEach(function (t) {
      var rec = S.platoGet(t.id);
      var readN = rec.read.filter(Boolean).length;
      var status = rec.done && rec.report ? "완료 · " + rec.report.total + "점" : "읽기 " + readN + "/3 · " + (rec.talk.done ? "토론 완료" : "토론 " + Math.min(rec.talk.stage, 4) + "/4");
      rows.appendChild(el("button", {
        class: "ac-row pl-row" + (rec.done ? " is-done" : ""), type: "button", id: "acPlato-" + t.id,
        on: { click: function () { openPlatoText(t.id); } }
      }, [
        el("span", { class: "ac-row-no", text: t.emoji }),
        el("div", { class: "ac-row-copy" }, [
          el("b", { text: t.no + ". " + t.title }),
          el("span", { text: t.category + " · " + t.kind + " · " + t.minutes + "분 · " + status })
        ]),
        icon("chevron", "ac-chev")
      ]));
    });
    wrap.appendChild(rows);
    if (S.platoReports().length) {
      wrap.appendChild(el("button", { class: "ac-wide-btn", type: "button", id: "acPlatoReports", on: { click: function () { platoOpenReport(null); } } }, ["📊 문해력 리포트 보기"]));
    }
    return wrap;
  }

  /* ---------- 플라토 지문 루프 허브 ---------- */
  function platoLoopCard(no, emoji, title, status, done, btnLabel, btnId, handler, extra) {
    var card = el("section", { class: "card pl-loop" + (done ? " is-done" : "") }, [
      el("div", { class: "pl-loop-top" }, [
        el("span", { class: "pl-loop-no", text: String(no) }),
        el("div", { class: "pl-loop-copy" }, [
          el("b", { class: "pl-loop-title", text: emoji + " " + title }),
          el("span", { class: "pl-loop-status", text: status })
        ]),
        el("span", { class: "pl-loop-badge", text: done ? "✓" : "" })
      ])
    ]);
    if (extra) card.appendChild(extra);
    card.appendChild(el("button", { class: "ac-primary-btn ac-small pl-loop-btn", type: "button", id: btnId, on: { click: handler } }, [btnLabel]));
    return card;
  }

  function viewPlatoText() {
    var st = platoUI();
    var t = platoText(st.textId) || platoTexts()[0];
    if (!t) return viewPlato();
    st.textId = t.id;
    var rec = platoRec(t.id);
    var wrap = el("div", { class: "view ac-plato-text" });
    wrap.appendChild(acBack("플라토", "plato"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: t.category + " · " + t.kind + " · " + t.minutes + "분" }),
      el("h1", { class: "ac-vtitle", text: t.no + ". " + t.title }),
      el("p", { class: "ac-vsub", text: t.intro })
    ]));
    var readN = rec.read.filter(Boolean).length;
    wrap.appendChild(platoLoopCard(1, "📖", "세 번 읽기 가이드",
      "1독 줄거리 → 2독 근거·질문 → 3독 내 관점 · " + readN + " / 3 단계",
      readN >= 3, readN >= 3 ? "세 번 읽기 다시 보기" : (readN ? "이어 읽기 (" + (readN + 1) + "독)" : "세 번 읽기 시작"), "plLoopRead",
      function () { st.readStep = Math.min(3, readN + 1); go("platoRead"); }));
    wrap.appendChild(platoLoopCard(2, "🗣️", "4단계 플라톤식 질문 토론",
      rec.talk.done ? "사실적 → 해석적 → 평가적 → 사색적 · 완료" : "사실적 → 해석적 → 평가적 → 사색적 · " + Math.min(rec.talk.stage + 1, 4) + " / 4 단계",
      rec.talk.done, rec.talk.done ? "토론 다시 보기" : (rec.talk.stage ? "토론 이어하기" : "질문 토론 시작"), "plLoopTalk",
      function () { go("platoTalk"); }));
    var writeStatus = rec.report ? "완료 · " + rec.report.total + "점 (" + rec.report.level + ")" : "생각 쓰기 → 서론-본론-결론 → 자기 관점 논술";
    wrap.appendChild(platoLoopCard(3, "✒️", "3단계 전략적 글쓰기 & 문해력 리포트",
      writeStatus, !!rec.report, rec.report ? "글 고쳐 쓰기" : "전략적 글쓰기 시작", "plLoopWrite",
      function () { st.writeStep = rec.report ? 3 : 1; go("platoWrite"); }));

    if (rec.report) {
      wrap.appendChild(el("button", { class: "ac-ghost-btn ac-wide", type: "button", id: "plLoopReport", on: { click: function () { platoOpenReport(t.id); } } }, ["📊 이 글의 문해력 리포트 보기"]));
    }

    var gl = el("section", { class: "card ac-words pl-glossary" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "🔑 낱말 풀이" })])
    ]);
    (t.glossary || []).forEach(function (g) {
      gl.appendChild(el("p", { class: "ac-word-row" }, [el("b", { text: g.w }), el("span", { text: " — " + g.mean })]));
    });
    wrap.appendChild(gl);
    wrap.appendChild(el("p", { class: "ac-note", text: "① 세 번 읽기로 지문을 내 말로 정리하고 ② 4단계 질문 토론으로 생각을 넓힌 뒤 ③ 서론-본론-결론 논술을 쓰면 이해도·논리력·표현력·비판적 사고 4영역 문해력 리포트가 만들어져요. A4 인쇄도 돼요." }));
    return wrap;
  }

  /* ---------- ① 세 번 읽기 가이드 ---------- */
  function platoReadStepTabs(rec, cur) {
    var row = el("div", { class: "pl-steptabs", role: "tablist", "aria-label": "세 번 읽기 단계" });
    PD().readSteps().forEach(function (s, i) {
      var on = cur === s.no;
      row.appendChild(el("button", {
        class: "pl-steptab" + (on ? " is-active" : "") + (rec.read[i] ? " is-done" : ""),
        type: "button", role: "tab", id: "plReadStep-" + s.no,
        "aria-selected": on ? "true" : "false",
        on: { click: function () { platoSetReadStep(s.no); } }
      }, [
        el("span", { class: "pl-steptab-no", text: rec.read[i] ? "✓" : String(s.no) }),
        el("span", { class: "pl-steptab-emoji", text: s.emoji }),
        el("span", { class: "pl-steptab-ko", text: s.title.replace(/\s*\(.*\)/, "") })
      ]));
    });
    return row;
  }

  function viewPlatoRead() {
    var st = platoUI();
    var t = platoText(st.textId) || platoTexts()[0];
    if (!t) return viewPlato();
    var rec = platoRec(t.id);
    var step = Math.max(1, Math.min(3, Number(st.readStep) || 1));
    var wrap = el("div", { class: "view ac-plato-read" });
    wrap.appendChild(acBack("루프", "platoText"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "세 번 읽기 가이드 · " + t.category }),
      el("h1", { class: "ac-vtitle", text: t.title }),
      el("p", { class: "ac-vsub", text: "① 줄거리 파악(1독) → ② 핵심 근거·질문 표시(2독) → ③ 내 관점 정리(3독)" })
    ]));

    var passage = el("section", { class: "card ac-text pl-passage", id: "plPassage" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "📖 지문" }),
        el("button", { class: "ac-mini-btn", type: "button", id: "plPassageTts", on: { click: function () { Speech.speak(t.paragraphs.join(" "), 0.9); toast("지문을 읽어 드려요."); } } }, ["🔊 듣기"])
      ])
    ]);
    t.paragraphs.forEach(function (p) { passage.appendChild(el("p", { class: "pl-para", text: p })); });
    wrap.appendChild(passage);

    wrap.appendChild(platoReadStepTabs(rec, step));

    if (step === 1) {
      var s1 = t.reading.step1;
      var card1 = el("section", { class: "card pl-read-card", id: "plStep1Card" }, [
        el("p", { class: "pl-read-label", text: "① 1독 — 줄거리 파악" }),
        el("p", { class: "pl-read-prompt", text: s1.prompt }),
        el("div", { class: "pl-kw-hints" }, s1.keywords.map(function (k) { return el("span", { class: "pl-kw-hint", text: "#" + k }); }))
      ]);
      card1.appendChild(el("textarea", {
        class: "pl-input", id: "plSum", rows: 3, placeholder: "누가·무엇을·어떻게 했는지 한 문장으로…",
        on: { input: function (e) { platoReadInput("sum", e.target.value); } }
      }, [rec.readData.sum || ""]));
      card1.appendChild(el("div", { class: "pl-read-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "plStep1Go", on: { click: platoStep1Go } }, [rec.read[0] ? "1독 다시 확인" : "1독 완료 →"]),
        rec.read[1] || rec.read[2] ? el("button", { class: "ac-ghost-btn ac-small", type: "button", id: "plStep1Next", on: { click: function () { platoSetReadStep(2); } } }, ["2독으로 →"]) : null
      ]));
      if (st.step1Fb) {
        card1.appendChild(el("p", { class: "pl-fb " + (st.step1Fb.ok ? "is-ok" : "is-more"), id: "plStep1Fb", text: st.step1Fb.feedback }));
      }
      if (rec.read[0]) {
        card1.appendChild(el("div", { class: "pl-model", id: "plSumModel" }, [
          el("b", { text: "모범 줄거리" }),
          el("p", { text: s1.model })
        ]));
      }
      wrap.appendChild(card1);
    } else if (step === 2) {
      var s2 = t.reading.step2;
      var card2 = el("section", { class: "card pl-read-card", id: "plStep2Card" }, [
        el("p", { class: "pl-read-label", text: "② 2독 — 핵심 근거·질문 표시" }),
        el("p", { class: "pl-read-prompt", text: "중심 문장과 근거를 확인하고, 글에게 묻고 싶은 질문을 적어 보세요." })
      ]);
      s2.evidence.forEach(function (q, qi) {
        var picked = rec.readData.ev ? rec.readData.ev[qi] : null;
        var answered = typeof picked === "number";
        var qbox = el("div", { class: "pl-ev" }, [el("p", { class: "pl-ev-q", text: (qi + 1) + ". " + q.q })]);
        var opts = el("div", { class: "pl-ev-opts" });
        q.choices.forEach(function (c, oi) {
          var cls = "pl-ev-opt";
          if (answered && oi === q.answer) cls += " is-correct";
          if (answered && oi === picked && oi !== q.answer) cls += " is-wrong";
          opts.appendChild(el("button", {
            class: cls, type: "button", id: "plEv-" + qi + "-" + oi,
            on: { click: function () { platoEvPick(qi, oi); } }
          }, [el("span", { class: "pl-ev-mark", text: String.fromCharCode(65 + oi) }), el("span", { class: "pl-ev-text", text: c })]));
        });
        qbox.appendChild(opts);
        if (answered) {
          qbox.appendChild(el("p", { class: "pl-ev-why " + (picked === q.answer ? "is-right" : "is-bad"), text: (picked === q.answer ? "✓ " : "✗ 정답은 " + q.choices[q.answer] + " · ") + q.why }));
        }
        card2.appendChild(qbox);
      });
      var chkRow = el("div", { class: "pl-checks" });
      s2.checks.forEach(function (c, i) {
        var on = !!st.checks[i];
        chkRow.appendChild(el("button", {
          class: "pl-check" + (on ? " is-on" : ""), type: "button", id: "plCheck-" + i,
          "aria-pressed": on ? "true" : "false",
          on: { click: function () { platoCheckToggle(i); } }
        }, [(on ? "✓ " : "○ ") + c]));
      });
      card2.appendChild(chkRow);
      card2.appendChild(el("textarea", {
        class: "pl-input", id: "plQuestion", rows: 2, placeholder: "글에게 묻고 싶은 질문을 한 줄로…",
        on: { input: function (e) { platoReadInput("question", e.target.value); } }
      }, [rec.readData.question || ""]));
      card2.appendChild(el("div", { class: "pl-read-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "plStep2Go", on: { click: platoStep2Go } }, [rec.read[1] ? "2독 다시 확인" : "2독 완료 →"]),
        rec.read[2] ? el("button", { class: "ac-ghost-btn ac-small", type: "button", id: "plStep2Next", on: { click: function () { platoSetReadStep(3); } } }, ["3독으로 →"]) : null
      ]));
      if (st.step2Fb) {
        card2.appendChild(el("p", { class: "pl-fb " + (st.step2Fb.ok ? "is-ok" : "is-more"), id: "plStep2Fb", text: st.step2Fb.feedback }));
      }
      wrap.appendChild(card2);
    } else {
      var s3 = t.reading.step3;
      var card3 = el("section", { class: "card pl-read-card", id: "plStep3Card" }, [
        el("p", { class: "pl-read-label", text: "③ 3독 — 내 관점 정리" }),
        el("p", { class: "pl-read-prompt", text: s3.prompt })
      ]);
      var stRow = el("div", { class: "pl-stances" });
      s3.stances.forEach(function (s, i) {
        var on = rec.readData.stance === s;
        stRow.appendChild(el("button", {
          class: "pl-stance" + (on ? " is-active" : ""), type: "button", id: "plStance-" + i,
          "aria-pressed": on ? "true" : "false",
          on: { click: function () { platoStancePick(i); } }
        }, [s]));
      });
      card3.appendChild(stRow);
      card3.appendChild(el("textarea", {
        class: "pl-input", id: "plView", rows: 4, placeholder: "어떤 입장이고, 왜 그렇게 생각하는지 내 말로…",
        on: { input: function (e) { platoReadInput("view", e.target.value); } }
      }, [rec.readData.view || ""]));
      card3.appendChild(el("div", { class: "pl-read-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "plStep3Go", on: { click: platoStep3Go } }, [rec.read[2] ? "3독 다시 확인" : "3독 완료 →"])
      ]));
      if (st.step3Fb) {
        card3.appendChild(el("p", { class: "pl-fb " + (st.step3Fb.ok ? "is-ok" : "is-more"), id: "plStep3Fb", text: st.step3Fb.feedback }));
      }
      if (rec.read[2]) {
        card3.appendChild(el("div", { class: "pl-model", id: "plViewModel" }, [
          el("b", { text: "모범 관점" }),
          el("p", { text: s3.model })
        ]));
      }
      wrap.appendChild(card3);
    }

    if (rec.read[0] && rec.read[1] && rec.read[2]) {
      wrap.appendChild(el("button", { class: "ac-primary-btn ac-wide pl-next", type: "button", id: "plToTalk", on: { click: function () { go("platoTalk"); } } }, ["🗣️ ② 4단계 질문 토론으로 →"]));
    }
    wrap.appendChild(el("p", { class: "ac-note", text: "세 번 읽기는 1독(무슨 내용?) → 2독(무엇이 근거?) → 3독(나는 어떻게 생각?) 순서로 읽는 힘을 기릅니다. 각 단계는 1독 완료 → 2독 완료 → 3독 완료 순서로 열려요." }));
    return wrap;
  }

  /* ---------- ② 4단계 플라톤식 질문 토론 ---------- */
  function viewPlatoTalk() {
    var st = platoUI();
    var t = platoText(st.textId) || platoTexts()[0];
    if (!t) return viewPlato();
    var rec = platoRec(t.id);
    var stages = PD().talkStages();
    var wrap = el("div", { class: "view ac-plato-talk" });
    wrap.appendChild(acBack("루프", "platoText"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "4단계 플라톤식 질문 토론" }),
      el("h1", { class: "ac-vtitle", text: t.title }),
      el("p", { class: "ac-vsub", text: "사실적 질문 → 해석적 질문(답이 여러 개 열려 있어요) → 평가적 질문 → 사색적 질문 순서로 AI 토론 튜터와 생각을 주고받아요." })
    ]));

    var track = el("div", { class: "pl-talk-track" });
    stages.forEach(function (s, i) {
      var cls = "";
      if (rec.talk.done || i < rec.talk.stage) cls = " is-done";
      else if (i === rec.talk.stage) cls = " is-current";
      track.appendChild(el("div", { class: "pl-talk-stage " + cls.trim(), id: "plStage-" + s.id }, [
        el("span", { class: "pl-talk-stage-emoji", text: s.emoji }),
        el("b", { text: s.no }),
        el("span", { class: "pl-talk-stage-ko", text: s.ko.replace(" 질문", "") })
      ]));
    });
    wrap.appendChild(track);

    var chat = el("div", { class: "pl-chat", id: "plChat" });
    (rec.talk.log || []).forEach(function (m, i) {
      chat.appendChild(el("div", { class: "pl-bubble " + (m.role === "me" ? "is-me" : "is-tutor") + " " + (m.role === "me" ? "pl-bubble-me" : "pl-bubble-tutor") }, [
        el("span", { class: "pl-bubble-who", text: m.role === "me" ? "나" : "🤖 플라토 튜터" }),
        el("p", { class: "pl-bubble-text", text: m.text })
      ]));
    });
    if (!(rec.talk.log || []).length) {
      chat.appendChild(el("div", { class: "pl-bubble is-tutor pl-bubble-tutor" }, [
        el("span", { class: "pl-bubble-who", text: "🤖 플라토 튜터" }),
        el("p", { class: "pl-bubble-text", text: "안녕! 오늘은 사실적 질문부터 시작해요. 지문을 떠올리며 자신의 말로 답해 보세요." })
      ]));
    }
    wrap.appendChild(chat);

    if (!rec.talk.done) {
      var cur = stages[Math.min(rec.talk.stage, stages.length - 1)];
      var talk = t.talk[cur.id];
      var qcard = el("section", { class: "card pl-talk-qcard", id: "plTalkCard" }, [
        el("div", { class: "pl-talk-qtop" }, [
          el("span", { class: "pl-talk-type pl-type-" + cur.id, text: cur.emoji + " " + cur.no + "단계 · " + cur.ko }),
          el("span", { class: "pl-talk-prog", id: "plTalkStageNow", text: (Math.min(rec.talk.stage, 3) + 1) + " / " + stages.length })
        ]),
        el("h2", { class: "pl-talk-q", id: "plTalkQ", text: talk.q }),
        el("p", { class: "pl-talk-help", text: cur.desc + " · " + cur.help }),
        el("button", { class: "ac-ghost-btn ac-small", type: "button", id: "plTalkHint", on: { click: platoTalkHintToggle } }, [st.talkHint ? "힌트 숨기기" : "💡 힌트 보기"]),
        st.talkHint ? el("p", { class: "pl-talk-hint", id: "plTalkHintText", text: "힌트: " + talk.hint }) : null
      ]);
      wrap.appendChild(qcard);
      wrap.appendChild(el("textarea", {
        class: "pl-input", id: "plTalkInput", rows: 3, placeholder: "내 생각을 내 말로 적어 보세요…",
        on: { input: function (e) { platoUI().talkInput = e.target.value; } }
      }, [st.talkInput || ""]));
      wrap.appendChild(el("button", { class: "ac-primary-btn ac-wide pl-next", type: "button", id: "plTalkSend", on: { click: platoTalkSend } }, ["🗣️ 대답 보내기"]));
    } else {
      wrap.appendChild(el("section", { class: "card pl-done-card", id: "plTalkDone" }, [
        el("p", { class: "pl-done-emoji", text: "🎉" }),
        el("b", { class: "pl-done-title", text: "4단계 질문 토론 완료!" }),
        el("p", { class: "pl-done-text", text: "사실적 → 해석적 → 평가적 → 사색적 질문을 모두 지나왔어요. 이제 내 관점을 논술로 완성해 봐요." })
      ]));
      wrap.appendChild(el("button", { class: "ac-primary-btn ac-wide pl-next", type: "button", id: "plToWrite", on: { click: function () { platoUI().writeStep = 1; go("platoWrite"); } } }, ["✒️ ③ 3단계 전략적 글쓰기로 →"]));
    }
    wrap.appendChild(el("p", { class: "ac-note", text: "해석적 질문은 답이 2개 이상 열려 있는 핵심 질문이에요. 정답을 맞히는 것이 아니라, 내 생각을 근거와 함께 말하는 연습입니다." }));
    return wrap;
  }

  /* ---------- ③ 3단계 전략적 글쓰기 & 루브릭 ---------- */
  function platoWriteStepTabs(cur, rec) {
    var row = el("div", { class: "pl-steptabs pl-steptabs-3", role: "tablist", "aria-label": "전략적 글쓰기 단계" });
    PD().writeSteps().forEach(function (s) {
      var on = cur === s.no;
      row.appendChild(el("button", {
        class: "pl-steptab" + (on ? " is-active" : ""), type: "button", role: "tab", id: "plWriteStep-" + s.no,
        "aria-selected": on ? "true" : "false",
        on: { click: function () { platoSetWriteStep(s.no); } }
      }, [
        el("span", { class: "pl-steptab-no", text: String(s.no) }),
        el("span", { class: "pl-steptab-emoji", text: s.emoji }),
        el("span", { class: "pl-steptab-ko", text: s.title })
      ]));
    });
    return row;
  }

  function platoRubricCard(res) {
    var box = el("section", { class: "card pl-rubric", id: "plRubric" }, [
      el("div", { class: "pl-rub-head" }, [
        el("div", {}, [
          el("p", { class: "pl-rub-kicker", text: "즉각 루브릭 피드백" }),
          el("b", { class: "pl-rub-level", text: res.level })
        ]),
        el("span", { class: "pl-rub-total", id: "plTotal", text: res.total + "점" })
      ])
    ]);
    (res.rubric || []).forEach(function (r) {
      box.appendChild(el("div", { class: "pl-rub-row" }, [
        el("div", { class: "pl-rub-row-top" }, [
          el("b", { class: "pl-rub-ko", text: r.emoji + " " + r.ko }),
          el("span", { class: "pl-rub-score", text: r.score + " / 25 · " + r.comment })
        ]),
        bar(Math.round((r.score / 25) * 100), platoScoreTone(r.score))
      ]));
    });
    var sBox = el("div", { class: "pl-rub-list" });
    (res.strengths || []).forEach(function (s) { sBox.appendChild(el("p", { class: "pl-strength", text: "👍 " + s })); });
    (res.improvements || []).forEach(function (s) { sBox.appendChild(el("p", { class: "pl-improve", text: "✏️ " + s })); });
    box.appendChild(sBox);
    if (res.chars) box.appendChild(el("p", { class: "pl-rub-meta", text: "문장 " + res.sentences + "개 · " + res.words + "낱말 · " + res.chars + "자" }));
    return box;
  }

  function viewPlatoWrite() {
    var st = platoUI();
    var t = platoText(st.textId) || platoTexts()[0];
    if (!t) return viewPlato();
    var rec = platoRec(t.id);
    var step = Math.max(1, Math.min(3, Number(st.writeStep) || 1));
    var w = rec.write;
    var wrap = el("div", { class: "view ac-plato-write" });
    wrap.appendChild(acBack("루프", "platoText"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "3단계 전략적 글쓰기 · " + t.category }),
      el("h1", { class: "ac-vtitle", text: t.title }),
      el("p", { class: "ac-vsub", text: "① 생각 쓰기(키워드·근거 메모) → ② 형식 쓰기(서론-본론-결론) → ③ 자기 관점 논술 + 즉각 루브릭 피드백" })
    ]));
    wrap.appendChild(platoWriteStepTabs(step, rec));

    if (step === 1) {
      var c1 = el("section", { class: "card pl-write-card", id: "plWrite1Card" }, [
        el("p", { class: "pl-read-label", text: "① 생각 쓰기 — 키워드와 근거 메모" }),
        el("p", { class: "pl-read-prompt", text: "핵심 키워드를 고르고, 내 주장을 뒷받침할 근거를 메모해 보세요." })
      ]);
      var kws = el("div", { class: "pl-kw-picks" });
      t.writing.keywords.forEach(function (k, i) {
        var on = (w.picked || []).indexOf(k) >= 0;
        kws.appendChild(el("button", {
          class: "pl-kw-pick" + (on ? " is-active" : ""), type: "button", id: "plKw-" + i,
          "aria-pressed": on ? "true" : "false",
          on: { click: function () { platoKwToggle(i); } }
        }, [k]));
      });
      c1.appendChild(kws);
      if ((w.picked || []).length) c1.appendChild(el("p", { class: "pl-picked", text: "고른 키워드: " + w.picked.join(", ") }));
      c1.appendChild(el("textarea", {
        class: "pl-input", id: "plBrain", rows: 4, placeholder: "생각·근거 메모 — 왜 그렇게 생각하는지, 어떤 근거가 있는지 자유롭게…",
        on: { input: function (e) { platoWriteInput("brain", e.target.value); } }
      }, [w.brain || ""]));
      c1.appendChild(el("div", { class: "pl-read-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "plWrite1Go", on: { click: platoWrite1Go } }, ["② 형식 쓰기로 →"])
      ]));
      wrap.appendChild(c1);
      var hint = el("section", { class: "card pl-hint-card" }, [
        el("b", { text: "💡 모범 중심 문장 힌트" }),
        el("p", { text: t.writing.thesis })
      ]);
      wrap.appendChild(hint);
    } else if (step === 2) {
      var c2 = el("section", { class: "card pl-write-card", id: "plWrite2Card" }, [
        el("p", { class: "pl-read-label", text: "② 형식 쓰기 — 서론 · 본론 · 결론 틀" }),
        el("p", { class: "pl-read-prompt", text: "서론(주장과 문제 제기) → 본론(근거 2개와 예) → 결론(정리와 제안) 순서로 칸을 채워요." })
      ]);
      function outlineField(label, sub, id, key, val, rows) {
        var f = el("div", { class: "pl-field" }, [
          el("label", { class: "pl-field-label", for: id, text: label + " — " + sub })
        ]);
        f.appendChild(el("textarea", {
          class: "pl-input", id: id, rows: rows || 3,
          on: { input: function (e) { platoWriteInput(key, e.target.value); } }
        }, [val || ""]));
        return f;
      }
      c2.appendChild(outlineField("서론", "주장과 문제 제기", "plIntro", "intro", w.intro, 3));
      c2.appendChild(outlineField("본론", "근거 2개 + 예", "plBody", "body", w.body, 4));
      c2.appendChild(outlineField("결론", "정리 + 내 제안", "plConclusion", "conclusion", w.conclusion, 3));
      if ((w.picked || []).length || PD().trim(w.brain)) {
        c2.appendChild(el("div", { class: "pl-outline-tip" }, [
          el("b", { text: "내 메모에서 힌트" }),
          (w.picked || []).length ? el("p", { text: "키워드: " + w.picked.join(", ") }) : null,
          PD().trim(w.brain) ? el("p", { text: "메모: " + PD().trim(w.brain) }) : null
        ]));
      }
      c2.appendChild(el("div", { class: "pl-read-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "plWrite2Go", on: { click: platoWrite2Go } }, ["③ 논술 쓰기로 →"]),
        el("button", { class: "ac-ghost-btn ac-small", type: "button", id: "plBringOutline", on: { click: platoBringOutline } }, ["틀을 논술로 불러오기"])
      ]));
      wrap.appendChild(c2);
    } else {
      var c3 = el("section", { class: "card pl-write-card", id: "plWrite3Card" }, [
        el("p", { class: "pl-read-label", text: "③ 자기 관점 논술 — 루브릭 첨삭" }),
        el("p", { class: "pl-read-prompt", text: "내 주장과 근거를 한 편의 논술로 완성해 보세요. '루브릭 첨삭 받기'를 누르면 이해도·논리력·표현력·비판적 사고 점수와 코멘트가 바로 나와요." })
      ]);
      c3.appendChild(el("textarea", {
        class: "pl-input pl-essay", id: "plEssay", rows: 8, placeholder: "서론-본론-결론을 갖춘 자기 관점 논술을 써 보세요…",
        on: { input: function (e) { platoWriteInput("essay", e.target.value); } }
      }, [w.essay || ""]));
      c3.appendChild(el("div", { class: "pl-write-acts" }, [
        el("span", { class: "pl-write-count", text: PD().trim(w.essay).length + "자 · 40자 이상" }),
        el("button", { class: "ac-ghost-btn ac-small", type: "button", id: "plBringOutline", on: { click: platoBringOutline } }, ["틀 불러오기"]),
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "plWrite3Go", on: { click: platoWrite3Go } }, ["루브릭 첨삭 받기"])
      ]));
      wrap.appendChild(c3);
      var rub = st.rubric || rec.report;
      if (rub) {
        wrap.appendChild(platoRubricCard(rub));
        wrap.appendChild(el("div", { class: "pl-next-acts" }, [
          el("button", { class: "ac-primary-btn ac-small", type: "button", id: "plToReport", on: { click: function () { platoOpenReport(t.id); } } }, ["📊 문해력 리포트 보기"]),
          el("button", { class: "ac-ghost-btn ac-small", type: "button", id: "plToPrint", on: { click: function () { platoUI().reportTextId = t.id; go("platoPrint"); } } }, ["🖨️ A4 인쇄"])
        ]));
      }
    }
    wrap.appendChild(el("p", { class: "ac-note", text: "전략적 글쓰기는 ① 생각을 꺼내고 → ② 서론-본론-결론 틀에 담고 → ③ 내 관점을 논술로 완성하는 3단계예요. 쓴 글은 저장되어 다시 고쳐 쓸 수 있어요." }));
    return wrap;
  }

  /* ---------- 문해력 리포트 ---------- */
  function platoRadar(scores) {
    var vals = [scores.understand || 0, scores.logic || 0, scores.express || 0, scores.critical || 0];
    var cx = 50, cy = 50, r = 34;
    function pt(i, ratio) {
      var a = -Math.PI / 2 + i * Math.PI / 2;
      return [cx + Math.cos(a) * r * ratio, cy + Math.sin(a) * r * ratio];
    }
    function poly(ratio) {
      return [0, 1, 2, 3].map(function (i) { var p = pt(i, ratio); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    }
    var svg = '<svg viewBox="0 0 100 100" class="pl-radar-svg" aria-hidden="true">';
    [0.34, 0.67, 1].forEach(function (k) { svg += '<polygon points="' + poly(k) + '" fill="none" stroke="#e3e8ee" stroke-width="1"/>'; });
    [0, 1, 2, 3].forEach(function (i) { var e = pt(i, 1); svg += '<line x1="50" y1="50" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '" stroke="#eceff3" stroke-width="1"/>'; });
    var pts = vals.map(function (v, i) { var p = pt(i, Math.max(0.06, v / 25)); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    svg += '<polygon points="' + pts + '" fill="rgba(37,99,235,.2)" stroke="#2563eb" stroke-width="2"/>';
    vals.forEach(function (v, i) { var p = pt(i, Math.max(0.08, v / 25)); svg += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.2" fill="#2563eb"/>'; });
    ["이해", "논리", "표현", "비판"].forEach(function (lb, i) { var p = pt(i, 1.25); svg += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 2.8).toFixed(1) + '" text-anchor="middle" font-size="8.5" font-weight="800" fill="#64748b">' + lb + '</text>'; });
    svg += "</svg>";
    return el("div", { class: "pl-radar", html: svg });
  }

  function viewPlatoReport() {
    var st = platoUI();
    var reps = S.platoReports();
    var rid = st.reportTextId || (reps[0] && reps[0].textId) || null;
    var wrap = el("div", { class: "view ac-plato-report" });
    wrap.appendChild(acBack("플라토", "plato"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "문해력 리포트" }),
      el("h1", { class: "ac-vtitle", text: "나의 독서토론논술 성장" }),
      el("p", { class: "ac-vsub", text: "이해도 · 논리력 · 표현력 · 비판적 사고 4영역 점수와 루브릭 코멘트를 모아 봅니다." })
    ]));
    if (!rid) {
      wrap.appendChild(el("section", { class: "card pl-empty" }, [
        el("b", { text: "아직 문해력 리포트가 없어요" }),
        el("p", { text: "플라토 지문을 골라 세 번 읽기 → 질문 토론 → 논술을 완성하면 여기에 문해력 리포트가 쌓여요." })
      ]));
      wrap.appendChild(el("button", { class: "ac-primary-btn ac-wide", type: "button", id: "plReportGo", on: { click: function () { go("plato"); } } }, ["플라토 지문 고르기"]));
      return wrap;
    }
    var rec = S.platoGet(rid);
    var rep = rec.report;
    var t = platoText(rid);
    if (!rep || !t) { go("plato"); return wrap; }

    wrap.appendChild(el("section", { class: "card pl-report-hero", id: "plReportHero" }, [
      el("div", { class: "pl-report-hero-top" }, [
        el("div", { class: "pl-report-copy" }, [
          el("p", { class: "pl-report-kicker", text: t.category + " · " + t.title }),
          el("b", { class: "pl-report-level", text: rep.level }),
          el("span", { class: "pl-report-date", text: (rep.at || "") + " · 이해 " + rep.scores.understand + " · 논리 " + rep.scores.logic + " · 표현 " + rep.scores.express + " · 비판 " + rep.scores.critical })
        ]),
        platoRadar(rep.scores)
      ]),
      el("div", { class: "pl-report-total" }, [
        el("span", { text: "문해력 총점" }),
        el("b", { id: "plReportTotal", text: rep.total + "점" })
      ]),
      bar(rep.total, rep.total >= 75 ? "green" : rep.total >= 60 ? "blue" : "orange")
    ]));

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [el("h2", { text: "4영역 루브릭" })]));
    var boxes = el("div", { class: "pl-score-grid" });
    (rep.rubric || []).forEach(function (r) {
      boxes.appendChild(el("div", { class: "pl-score-card" }, [
        el("b", { class: "pl-score-ko", text: r.emoji + " " + r.ko }),
        el("span", { class: "pl-score-num", text: r.score + " / 25" }),
        bar(Math.round((r.score / 25) * 100), platoScoreTone(r.score)),
        el("span", { class: "pl-score-comment", text: r.comment })
      ]));
    });
    wrap.appendChild(boxes);

    var fbCard = el("section", { class: "card pl-report-fb" }, [
      el("b", { class: "pl-report-sec", text: "👍 강점" })
    ]);
    (rep.strengths || []).forEach(function (s) { fbCard.appendChild(el("p", { class: "pl-strength", text: s })); });
    fbCard.appendChild(el("b", { class: "pl-report-sec", text: "✏️ 보완할 점" }));
    (rep.improvements || []).forEach(function (s) { fbCard.appendChild(el("p", { class: "pl-improve", text: s })); });
    wrap.appendChild(fbCard);

    if (rec.write && rec.write.essay) {
      wrap.appendChild(el("section", { class: "card pl-essay-view", id: "plReportEssay" }, [
        el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "✒️ 내 논술" }), el("span", { class: "ac-sec-right", text: rep.chars + "자" })]),
        el("p", { class: "pl-essay-text", text: rec.write.essay })
      ]));
    }

    if (reps.length > 1) {
      wrap.appendChild(el("div", { class: "ac-sec-head" }, [el("h2", { text: "지문별 리포트" }), el("span", { class: "ac-sec-right", text: reps.length + "편" })]));
      var hist = el("div", { class: "ac-list pl-hist" });
      reps.forEach(function (r) {
        var tx = platoText(r.textId);
        hist.appendChild(el("button", {
          class: "ac-row pl-hist-row" + (r.textId === rid ? " is-done" : ""), type: "button", id: "plHist-" + r.textId,
          on: { click: function () { st.reportTextId = r.textId; render(); } }
        }, [
          el("span", { class: "ac-row-no", text: tx ? tx.emoji : "📘" }),
          el("div", { class: "ac-row-copy" }, [
            el("b", { text: (tx ? tx.title : r.textId) + " · " + r.report.total + "점" }),
            el("span", { text: (r.report.at || "") + " · " + r.report.level })
          ]),
          icon("chevron", "ac-chev")
        ]));
      });
      wrap.appendChild(hist);
    }

    wrap.appendChild(el("div", { class: "pl-next-acts" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "plReportPrint", on: { click: function () { st.reportTextId = rid; go("platoPrint"); } } }, ["🖨️ A4 인쇄 · PDF"]),
      el("button", { class: "ac-ghost-btn ac-small", type: "button", id: "plReportAgain", on: { click: function () { openPlatoText(rid); platoUI().writeStep = 3; go("platoWrite"); } } }, ["✒️ 이 글 다시 쓰기"]),
      el("button", { class: "ac-ghost-btn ac-small", type: "button", id: "plReportAll", on: { click: function () { go("plato"); } } }, ["다른 글 보기"])
    ]));
    return wrap;
  }

  function viewPlatoPrint() {
    var st = platoUI();
    var rid = st.reportTextId || (S.platoReports()[0] && S.platoReports()[0].textId) || null;
    var rec = rid ? S.platoGet(rid) : null;
    var rep = rec && rec.report;
    var t = rid ? platoText(rid) : null;
    var wrap = el("div", { class: "view ac-print ac-plato-print" });
    wrap.appendChild(el("div", { class: "ac-nav ac-noprint" }, [
      el("button", { class: "ac-back", type: "button", id: "plPrintBack", on: { click: function () { go("platoReport"); } } }, [icon("back", "ac-ico"), el("span", { text: "리포트" })]),
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "plPrintGo", on: { click: function () { if (global.print) global.print(); } } }, [icon("printer", "ac-ico"), "인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(el("p", { class: "ac-note ac-noprint", text: "A4로 인쇄하거나 PDF로 저장해 사무실 프린터에서 뽑아 쓰세요." }));
    if (!rep || !t) {
      wrap.appendChild(el("p", { class: "ac-note", text: "인쇄할 문해력 리포트가 없어요." }));
      return wrap;
    }
    var body = el("div", { class: "ac-pbody pl-print-body" });
    body.appendChild(el("div", { class: "ac-pblock" }, [
      el("p", { class: "ac-pblock-title", text: "1. 문해력 점수 — " + rep.total + "점 (" + rep.level + ")" }),
      (rep.rubric || []).map(function (r) {
        return el("p", { class: "ac-pq-text", text: r.emoji + " " + r.ko + ": " + r.score + " / 25 · " + r.comment + " — " + r.desc });
      })
    ]));
    body.appendChild(el("div", { class: "ac-pblock" }, [
      el("p", { class: "ac-pblock-title", text: "2. 강점" }),
      (rep.strengths || []).map(function (s) { return el("p", { class: "ac-pq-answer", text: "• " + s }); }),
      el("p", { class: "ac-pblock-title", text: "3. 보완할 점" }),
      (rep.improvements || []).map(function (s) { return el("p", { class: "ac-pq-answer", text: "• " + s }); })
    ]));
    body.appendChild(el("div", { class: "ac-pblock" }, [
      el("p", { class: "ac-pblock-title", text: "4. 내 관점 논술 (" + rep.chars + "자)" }),
      el("p", { class: "pl-essay-text", text: (rec.write && rec.write.essay) || "" })
    ]));
    body.appendChild(el("div", { class: "ac-pblock" }, [
      el("p", { class: "ac-pblock-title", text: "5. 다시 쓰기 메모" }),
      printLine(2)
    ]));
    wrap.appendChild(paper("플라토 독서토론논술 문해력 리포트", t.category + " · " + t.title + " · " + (rep.at || "") + " 기준", body));
    return wrap;
  }

  /* ---------------- 렌더 ---------------- */
  function renderTop() {
    var top = roots.top;
    if (!top) return;
    clear(top);
    top.className = "ac-top";
    var st = S.streakInfo();
    top.appendChild(el("div", { class: "ac-top-row" }, [
      el("button", {
        class: "ac-brand", type: "button", id: "acBrand",
        on: { click: function () { go("home"); } }
      }, [
        el("span", { class: "ac-brand-mark", text: "A" }),
        el("span", { class: "ac-brand-name", text: "킹아카데미" })
      ]),
      el("div", { class: "ac-top-chips" }, [
        el("span", { class: "ac-chip-top is-flame" }, [icon("flame", "ac-ico"), el("b", { text: st.count > 0 ? st.count + "일" : "시작" })]),
        el("span", { class: "ac-chip-top is-xp" }, [icon("bolt", "ac-ico"), el("b", { text: String(S.get().xp) })])
      ])
    ]));
    top.appendChild(el("p", { class: "ac-top-sub", text: "국어·영어·수학·과학·사회·한자·한국사" }));
  }

  /* ============================================================
   *  🏫 클래스데이(Classday) 전과목 팩
   *  ① 쌍둥이 문항 & 유사문제 엔진  ② 백지테스트 & 1:1 밀착 코칭 리포트
   *  ③ 온라인 관리형 독서실 타이머 & A4 쌍둥이 오답 학습지
   * ============================================================ */
  function KD() { return global.KingClassday; }

  var CDUI = {
    subject: "all",
    twin: null,
    blank: { sheetId: null, text: "", picked: [], blocks: [], mode: "write", result: null, subject: "all" },
    study: { subject: "kor", goalMin: 25 },
    report: null,
    print: { pairs: [], todayCount: 0, recentCount: 0, total: 0, fallback: false }
  };

  var StudyTimer = {
    running: false, paused: false, subject: "kor", goalMin: 25,
    startedAt: 0, accumulatedMs: 0, intervalId: null, finished: false
  };

  function cdSeedOf(str) {
    var n = 7, s = String(str || "");
    for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 2147483647;
    return n + 1;
  }
  function cdNow() { return (typeof Date !== "undefined" && Date.now) ? Date.now() : 0; }
  function fmtClock(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  /* ---------- 독서실 타이머 ---------- */
  function studyElapsedMs() {
    var t = StudyTimer;
    return t.accumulatedMs + (t.running && !t.paused ? Math.max(0, cdNow() - t.startedAt) : 0);
  }
  function studyRemainingSec() {
    var t = StudyTimer;
    return Math.max(0, t.goalMin * 60 - Math.floor(studyElapsedMs() / 1000));
  }
  function cdTimerPaint() {
    if (typeof document === "undefined" || !document.getElementById) return;
    var clock = document.getElementById("cdTimerClock");
    var fill = document.getElementById("cdTimerFill");
    var status = document.getElementById("cdTimerStatus");
    var t = StudyTimer;
    var rem = studyRemainingSec();
    var el = Math.floor(studyElapsedMs() / 1000);
    if (clock) clock.textContent = fmtClock(t.running ? rem : (t.accumulatedMs > 0 ? rem : t.goalMin * 60));
    if (fill && t.goalMin) fill.style.width = Math.min(100, Math.round((el / (t.goalMin * 60)) * 100)) + "%";
    if (status) status.textContent = t.paused ? "잠시 휴식 중 — 계속을 누르면 이어서 집중해요." : "집중하는 중 — 목표 " + t.goalMin + "분";
  }
  function studyIntervalStart() {
    if (typeof setInterval !== "function") return;
    if (StudyTimer.intervalId && typeof clearInterval === "function") clearInterval(StudyTimer.intervalId);
    StudyTimer.intervalId = setInterval(function () {
      if (studyRemainingSec() <= 0) { cdStudyFinish(true); return; }
      cdTimerPaint();
    }, 500);
  }
  function cdStudyStart(subject, goalMin) {
    var t = StudyTimer;
    if (t.running) return;
    t.subject = subject || CDUI.study.subject || "kor";
    t.goalMin = Math.max(1, Number(goalMin || CDUI.study.goalMin || 25));
    t.startedAt = cdNow();
    t.accumulatedMs = 0;
    t.running = true; t.paused = false; t.finished = false;
    cdTimerPaint();
    studyIntervalStart();
  }
  function cdStudyPauseToggle() {
    var t = StudyTimer;
    if (!t.running) return;
    if (t.paused) { t.startedAt = cdNow(); t.paused = false; }
    else { t.accumulatedMs = studyElapsedMs(); t.paused = true; }
    cdTimerPaint();
  }
  function cdStudyStop() { cdStudyFinish(false); }
  function cdStudyFinish(auto, silent) {
    var t = StudyTimer;
    if (!t.running) return null;
    t.accumulatedMs = studyElapsedMs();
    t.running = false; t.paused = false;
    if (t.intervalId && typeof clearInterval === "function") { clearInterval(t.intervalId); t.intervalId = null; }
    var sec = Math.floor(t.accumulatedMs / 1000);
    var res = KD().studySessionMinutes(sec, t.goalMin);
    var saved = null;
    if (!res.short) {
      saved = S.classdayStudyAdd({
        date: S.dateKey(), subject: t.subject, goalMin: t.goalMin, minutes: res.minutes,
        completed: !!auto || res.completed, startedAt: cdNow() - t.accumulatedMs, endedAt: cdNow()
      });
      S.classdayMissionSet("study", true);
      S.addStars(1);
      S.addXp(3 + Math.min(10, Math.round(res.minutes / 5)));
    }
    t.accumulatedMs = 0; t.finished = true;
    if (!silent) {
      if (res.short) toast("30초 미만은 기록하지 않았어요. 조금 더 집중해 봐요.");
      else if (auto || res.completed) toast("목표 " + t.goalMin + "분 달성! 오늘 공부 " + res.minutes + "분 기록 🎉");
      else toast(res.minutes + "분 집중 기록 완료!");
      if (UI.view === "classdayStudy") render();
    }
    return saved;
  }

  /* ---------- 쌍둥이 문항 훈련 ---------- */
  function startCdTwinRun(list, label) {
    if (!list || !list.length) { toast("쌍둥이 문항을 만들 수 없어요."); return; }
    CDUI.twin = { label: label || "쌍둥이 문항 훈련", list: list.slice(), idx: 0, picked: null, correct: 0, wrong: [], done: false, answered: 0, stamp: 1 };
    go("classdayRun");
  }
  function cdWrongItems(subject) {
    var st = S.get();
    var out = [];
    S.wrongIds().forEach(function (id) {
      var it = itemById(id);
      if (!it) return;
      if (subject && subject !== "all" && it.subject !== subject) return;
      var w = st.wrong[id] || {};
      out.push({ item: it, count: w.count || 1, at: w.at || "" });
    });
    out.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)) || (b.count - a.count); });
    return out;
  }
  function cdUnitGroups(subject) {
    var map = {}, order = [];
    POOL.forEach(function (it) {
      if (subject && subject !== "all" && it.subject !== subject) return;
      var key = it.subject + "|" + it.unitTitle;
      if (!map[key]) { map[key] = { key: key, subject: it.subject, unitTitle: it.unitTitle, count: 0 }; order.push(key); }
      map[key].count += 1;
    });
    return order.map(function (k) { return map[k]; });
  }
  function startCdTwinForWrong(itemId) {
    var src = itemById(itemId);
    if (!src) { toast("원본 문제를 찾지 못했어요."); return; }
    var g = KD().generateForItem(src, { seed: cdSeedOf(src.id) + 11, stamp: "w" });
    var list = g.twins.slice(0, 2).concat(g.similars.slice(0, 1));
    startCdTwinRun(list, subjectOf(src.subject).name + " · " + src.unitTitle + " 쌍둥이");
  }
  function startCdTwinForUnit(subject, unitTitle) {
    var list = KD().generateSet({ subject: subject, unitTitle: unitTitle || null }, { count: 5, seed: cdSeedOf(subject + (unitTitle || "")) + 5 });
    if (!list.length) { toast("이 단원에는 쌍둥이를 만들 문제가 없어요."); return; }
    startCdTwinRun(list, subjectOf(subject).name + " · " + (unitTitle || "전체") + " 쌍둥이 세트");
  }
  function startCdTwinForSubject(subject) {
    var list = KD().generateSet({ subject: subject && subject !== "all" ? subject : null }, { count: 5, seed: Math.floor(Math.random() * 100000) + 3, mix: true });
    if (!list.length) { toast("쌍둥이를 만들 문제가 없어요."); return; }
    startCdTwinRun(list, (subject && subject !== "all" ? subjectOf(subject).name : "7과목") + " 랜덤 쌍둥이 세트");
  }
  function startCdTwinForIds(ids, label) {
    var list = KD().generateForWrongs(ids, { count: 5 });
    if (!list.length) { toast("쌍둥이를 만들 원본 문제가 없어요."); return; }
    startCdTwinRun(list, label || "쌍둥이 문항 훈련");
  }
  function cdStartWrongSet() {
    var wrongs = cdWrongItems(CDUI.subject);
    if (!wrongs.length) { toast("틀린 문제가 없어요. 단원을 골라 쌍둥이를 만들어 보세요."); return; }
    var ids = wrongs.slice(0, 5).map(function (w) { return w.item.id; });
    startCdTwinForIds(ids, "오늘 틀린 문제 쌍둥이 세트");
  }
  function cdTwinPick(i) {
    var run = CDUI.twin;
    if (!run || run.done) return;
    var q = run.list[run.idx];
    if (!q || run.picked !== null) return;
    run.picked = i; run.answered += 1;
    var ok = i === q.answer;
    if (ok) run.correct += 1; else run.wrong.push(run.idx);
    S.classdayTwinAdd({ sourceId: q.sourceId, subject: q.subject, kind: q.cdKind, tag: q.cdTag, ok: ok });
    S.addXp(ok ? 3 : 1);
    render();
  }
  function cdTwinNext() {
    var run = CDUI.twin;
    if (!run) return;
    if (run.idx + 1 >= run.list.length) { finishCdRun(); return; }
    run.idx += 1; run.picked = null;
    render();
  }
  function finishCdRun() {
    var run = CDUI.twin;
    if (!run || run.done) return;
    run.done = true;
    S.classdayMissionSet("twin", true);
    S.addStars(1);
    render();
  }
  function cdTwinRegen() {
    var run = CDUI.twin;
    if (!run || run.done) return;
    var cur = run.list[run.idx];
    if (!cur) return;
    var src = itemById(cur.sourceId);
    if (!src) return;
    run.stamp = (run.stamp || 1) + 1;
    var g = KD().generateForItem(src, { seed: cdSeedOf(src.id + run.stamp), stamp: "r" + run.stamp });
    var poolQ = cur.cdKind === "similar" && g.similars.length ? g.similars : g.twins;
    if (!poolQ.length) return;
    run.list[run.idx] = poolQ[0];
    run.picked = null;
    toast("같은 원본으로 새 변형을 만들었어요.");
    render();
  }

  /* ---------- 백지테스트 ---------- */
  function cdResetBlank(sheetId) {
    var sheet = KD().sheetById(sheetId);
    var b = CDUI.blank;
    b.sheetId = sheetId;
    b.text = ""; b.picked = []; b.mode = "write"; b.result = null;
    b.blocks = sheet ? KD().blockPool(sheet, { seed: cdSeedOf(sheet.id) }) : [];
  }
  function cdOpenBlank(sheetId) {
    cdResetBlank(sheetId);
    go("classdayBlankRun");
  }
  function cdBlankToggleBlock(key) {
    var b = CDUI.blank;
    var i = b.picked.indexOf(key);
    if (i >= 0) b.picked.splice(i, 1); else b.picked.push(key);
    render();
  }
  function cdBlankSubmit() {
    var b = CDUI.blank;
    var sheet = KD().sheetById(b.sheetId);
    if (!sheet) return;
    var res = KD().gradeBlank(sheet, { text: b.text, picked: b.picked, blocks: b.blocks });
    b.result = res;
    S.classdayBlankSave(sheet.id, res);
    S.classdayMissionSet("blank", true);
    S.addStars(1); S.addXp(5 + Math.round(res.score / 10));
    toast(res.level.emoji + " 백지테스트 " + res.score + "점 — " + res.matchedCount + " / " + res.total + " 키워드");
    render();
  }
  function cdBlankAgain() {
    cdResetBlank(CDUI.blank.sheetId);
    render();
  }

  /* ---------- 1:1 밀착 코칭 리포트 ---------- */
  function cdBuildReport(save) {
    var rep = KD().buildReport(S, POOL);
    CDUI.report = rep;
    if (save !== false) S.classdaySaveReport(rep);
    return rep;
  }
  function cdOpenReport() {
    var stored = S.classdayGet().report;
    if (stored && typeof stored.summaryLine === "string") CDUI.report = stored;
    else CDUI.report = cdBuildReport(true);
    go("classdayReport");
  }

  /* ---------- A4 쌍둥이 오답 학습지 ---------- */
  function cdOpenPrint(useRandom) {
    var st = S.get();
    var today = S.dateKey();
    var wrongList = S.wrongIds().map(function (id) { var w = st.wrong[id] || {}; return { id: id, at: w.at || null }; });
    var res = KD().buildWrongPairs(wrongList, { today: today, limit: 5, pool: POOL });
    if (useRandom && !res.pairs.length) {
      var list = KD().generateSet({ subject: null }, { count: 4, seed: 99, pool: POOL });
      var pairs = list.map(function (q) {
        var src = itemById(q.sourceId);
        return src ? { item: src, twin: q, isToday: false, at: null } : null;
      }).filter(Boolean);
      CDUI.print = { pairs: pairs, todayCount: 0, recentCount: 0, total: 0, fallback: true };
    } else {
      CDUI.print = { pairs: res.pairs, todayCount: res.todayCount, recentCount: res.recentCount, total: res.total, fallback: false };
    }
    go("classdayPrint");
  }

  /* ---------- 공통 조각 ---------- */
  function cdStat(emoji, big, small) {
    return el("div", { class: "cd-stat" }, [
      el("span", { class: "cd-stat-emoji", text: emoji }),
      el("b", { class: "cd-stat-big", text: big }),
      el("span", { class: "cd-stat-sub", text: small })
    ]);
  }
  function cdAreaBar(a) {
    var v = a.score !== null ? a.score : 0;
    return bar(v, "ac-" + (a.tone || "blue"));
  }

  /* ---------- 홈 카드 ---------- */
  function classdayHomeCard() {
    if (!KD()) return null;
    var cd = S.classdayGet();
    var sheets = KD().blankSheets();
    var blankDone = Object.keys(cd.blanks || {}).length;
    var sum = S.classdayStudySummary();
    var ts = S.classdayTwinStats();
    var card = el("section", { class: "card cd-home", id: "acClassdayCard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "🏫 클래스데이 전과목 팩" }),
        el("span", { class: "ac-sec-right", text: "7과목 · 쌍둥이·백지·독서실" })
      ]),
      el("p", { class: "ac-note", text: "틀린 문제의 쌍둥이 변형으로 반복 훈련하고, 백지테스트로 이해도를 채점하고, 온라인 독서실 타이머로 공부 시간을 쌓아요." })
    ]);
    card.appendChild(el("div", { class: "cd-hubrow" }, [
      el("button", { class: "cd-hubbtn", type: "button", id: "acCdTwin", on: { click: function () { go("classdayTwin"); } } }, [
        el("span", { class: "cd-hubbtn-emoji", text: "👯" }), el("b", { text: "쌍둥이 문항" }), el("span", { text: "틀린 문제 변형 훈련" })
      ]),
      el("button", { class: "cd-hubbtn", type: "button", id: "acCdBlank", on: { click: function () { go("classdayBlank"); } } }, [
        el("span", { class: "cd-hubbtn-emoji", text: "📝" }), el("b", { text: "백지테스트" }), el("span", { text: blankDone + " / " + sheets.length + " 단원 완료" })
      ]),
      el("button", { class: "cd-hubbtn", type: "button", id: "acCdStudy", on: { click: function () { go("classdayStudy"); } } }, [
        el("span", { class: "cd-hubbtn-emoji", text: "⏱️" }), el("b", { text: "독서실 타이머" }), el("span", { text: "오늘 " + sum.todayMin + "분 · 누적 " + sum.totalMin + "분" })
      ])
    ]));
    card.appendChild(el("p", { class: "cd-homestat", id: "acCdStat", text: "쌍둥이 " + ts.tries + "문항(정답률 " + ts.acc + "%) · 백지 " + blankDone + "/" + sheets.length + " · 오늘 공부 " + sum.todayMin + "분" }));
    card.appendChild(el("div", { class: "cd-mini-acts" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "acClassdayOpen", on: { click: function () { go("classday"); } } }, ["클래스데이 팩 열기"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "acCdReport", on: { click: cdOpenReport } }, ["📊 코칭 리포트"])
    ]));
    return card;
  }

  /* ---------- 클래스데이 허브 ---------- */
  function cdFeatureCard(emoji, title, desc, stat, actions) {
    var card = el("section", { class: "card cd-feature" }, [
      el("div", { class: "cd-feature-head" }, [
        el("span", { class: "cd-feature-emoji", text: emoji }),
        el("div", { class: "cd-feature-copy" }, [ el("b", { class: "cd-feature-title", text: title }), el("span", { class: "cd-feature-stat", text: stat }) ])
      ]),
      el("p", { class: "ac-note", text: desc })
    ]);
    var acts = el("div", { class: "cd-feature-acts" });
    (actions || []).forEach(function (a) {
      acts.appendChild(el("button", { class: a.primary ? "ac-primary-btn ac-small" : "ac-mini-btn", type: "button", id: a.id, on: { click: a.fn } }, [a.label]));
    });
    card.appendChild(acts);
    return card;
  }

  function viewClassday() {
    var cd = S.classdayGet();
    var sheets = KD().blankSheets();
    var blankDone = Object.keys(cd.blanks || {}).length;
    var sum = S.classdayStudySummary();
    var ts = S.classdayTwinStats();
    var wrongN = S.wrongIds().length;
    var wrap = el("div", { class: "view ac-classday" });
    wrap.appendChild(acBack("홈", "home"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "CLASSDAY · 전과목 확장 팩" }),
      el("h1", { class: "ac-vtitle", text: "🏫 클래스데이 전과목 팩" }),
      el("p", { class: "ac-vsub", text: "대치동 문제은행·관리형 독서실에서 가져온 3가지 — 쌍둥이 문항 엔진, 백지테스트 & 1:1 밀착 코칭 리포트, 온라인 독서실 & A4 쌍둥이 오답 학습지. 국어·영어·수학·과학·사회·한자·한국사 7과목 전체가 대상이에요." })
    ]));
    wrap.appendChild(el("section", { class: "card cd-summary", id: "cdSummary" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("👯", ts.tries + "문항", "쌍둥이 정답률 " + ts.acc + "%"),
        cdStat("📝", blankDone + " / " + sheets.length, "백지테스트 완료"),
        cdStat("⏱️", sum.totalMin + "분", "독서실 누적 · 오늘 " + sum.todayMin + "분")
      ])
    ]));
    wrap.appendChild(cdFeatureCard("👯", "전과목 쌍둥이 문항 & 유사문제",
      "국어·영어·수학·과학·사회·한자·한국사 전 과목에서 틀린 문제나 고른 단원의 핵심 개념·풀이 구조는 그대로 두고 숫자·지문·보기·상황만 바꾼 쌍둥이 문항과 유사 문항을 즉시 만들어 반복 훈련해요. 개념·원리·응용 유형 태그와 정답 해설이 붙어요.",
      "틀린 문제 " + wrongN + "개 · 쌍둥이 " + ts.tries + "문항 · 정답률 " + ts.acc + "%",
      [
        { id: "cdHubTwinWrong", label: "👯 틀린 문제 쌍둥이", fn: cdStartWrongSet, primary: true },
        { id: "cdHubTwinPick", label: "단원 골라 쌍둥이", fn: function () { go("classdayTwin"); } }
      ]));
    wrap.appendChild(cdFeatureCard("📝", "백지테스트 이해도 진단",
      "단원마다 빈 백지에 기억나는 개념·공식·키워드를 직접 쓰거나 핵심 키워드 블록을 꺼내 정리하세요. 제출하면 모범 백지 노트와 대조해 맞힌 키워드와 빠진 핵심 개념을 자동 채점하고, 1:1 밀착 코칭 리포트로 정리해 드려요.",
      "완료 " + blankDone + " / " + sheets.length + " 단원",
      [
        { id: "cdHubBlank", label: "📝 백지테스트 시작", fn: function () { go("classdayBlank"); }, primary: true },
        { id: "cdHubReport", label: "📊 밀착 코칭 리포트", fn: cdOpenReport }
      ]));
    wrap.appendChild(cdFeatureCard("⏱️", "온라인 관리형 독서실 & A4 쌍둥이 학습지",
      "과목과 목표 시간을 정해 입실하면 집중 타이머가 돌아가고, 오늘의 전과목 미션 체크리스트와 누적 공부 시간이 기록돼요. 오늘 틀린 문제와 그 쌍둥이 변형을 묶어 A4 1~2장 약점 보완 학습지로 바로 인쇄할 수 있어요.",
      "오늘 " + sum.todayMin + "분 · 최근 7일 " + sum.weekMin + "분 · 누적 " + sum.totalMin + "분",
      [
        { id: "cdHubStudy", label: "⏱️ 독서실 입실", fn: function () { go("classdayStudy"); }, primary: true },
        { id: "cdHubPrint", label: "🖨 A4 쌍둥이 오답 학습지", fn: function () { cdOpenPrint(); } }
      ]));
    wrap.appendChild(el("p", { class: "ac-note", text: "쌍둥이 엔진 적용: 국어 지문·어휘·속담·받아쓰기·문해력 · 영어 확인 20 · 수학 연산·도형·분수·소수 24 · 과학 4단원 · 사회 3단원 · 한국사 6시대 · 한자 20 · 교과 문해력 8편." }));
    return wrap;
  }

  /* ---------- 쌍둥이 문항 선택 화면 ---------- */
  function viewCdTwinSetup() {
    var wrap = el("div", { class: "view ac-cd-twin" });
    wrap.appendChild(acBack("클래스데이", "classday"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "전과목 쌍둥이 문항 & 유사문제" }),
      el("h1", { class: "ac-vtitle", text: "👯 쌍둥이 문항 훈련" }),
      el("p", { class: "ac-vsub", text: "틀린 문제를 고르거나 과목·단원을 고르면, 핵심 개념·풀이 구조는 그대로 두고 숫자·지문·보기·상황만 바꾼 쌍둥이 문항과 유사 문항을 즉시 만들어 드려요." })
    ]));
    var chips = el("div", { class: "ac-chips" });
    [{ id: "all", name: "전체", emoji: "✨" }].concat(mainSubjects()).forEach(function (s) {
      chips.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (CDUI.subject === s.id ? " is-active" : ""), type: "button", id: "cdSub-" + s.id,
        on: { click: function () { CDUI.subject = s.id; render(); } }
      }, [(s.emoji || "✨") + " " + s.name]));
    });
    wrap.appendChild(chips);

    var todayKey = S.dateKey();
    var wrongs = cdWrongItems(CDUI.subject);
    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "오늘 틀린 문제의 쌍둥이" }),
      el("span", { class: "ac-sec-right", text: "틀린 문제 " + wrongs.length + "개" })
    ]));
    if (wrongs.length) {
      var list = el("div", { class: "ac-list cd-wronglist" });
      wrongs.slice(0, 5).forEach(function (w) {
        var s = subjectOf(w.item.subject);
        list.appendChild(el("button", {
          class: "cd-row", type: "button", id: "cdTwinWrong-" + w.item.id,
          on: { click: function () { startCdTwinForWrong(w.item.id); } }
        }, [
          el("span", { class: "cd-row-emoji", text: s.emoji }),
          el("div", { class: "cd-row-copy" }, [
            el("b", { text: w.item.q }),
            el("span", { text: s.name + " · " + w.item.unitTitle + " · " + (w.at === todayKey ? "오늘 틀림" : (w.at || "")) + " · " + w.count + "회" })
          ]),
          icon("chevron", "ac-chev")
        ]));
      });
      wrap.appendChild(list);
      wrap.appendChild(el("button", { class: "ac-primary-btn ac-wide", type: "button", id: "cdTwinWrongSet", on: { click: cdStartWrongSet } }, ["👯 틀린 문제 쌍둥이 세트 풀기 (최대 5문항)"]));
    } else {
      wrap.appendChild(el("p", { class: "ac-note", text: "아직 틀린 문제가 없어요. 아래에서 과목·단원을 골라 쌍둥이를 만들어 보세요." }));
    }

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "원하는 단원 고르기" }),
      el("span", { class: "ac-sec-right", text: CDUI.subject === "all" ? "과목을 고르면 단원이 보여요" : "5문항 세트" })
    ]));
    if (CDUI.subject === "all") {
      wrap.appendChild(el("button", { class: "cd-row", type: "button", id: "cdTwinRandomAll", on: { click: function () { startCdTwinForSubject("all"); } } }, [
        el("span", { class: "cd-row-emoji", text: "✨" }),
        el("div", { class: "cd-row-copy" }, [ el("b", { text: "7과목 랜덤 쌍둥이 5문항" }), el("span", { text: "국어·영어·수학·과학·사회·한자·한국사에서 골고루" }) ]),
        icon("chevron", "ac-chev")
      ]));
    } else {
      var groups = cdUnitGroups(CDUI.subject);
      var glist = el("div", { class: "ac-list cd-unitlist" });
      groups.forEach(function (g, i) {
        glist.appendChild(el("button", { class: "cd-row", type: "button", id: "cdUnitPick-" + i, on: { click: function () { startCdTwinForUnit(g.subject, g.unitTitle); } } }, [
          el("span", { class: "cd-row-emoji", text: subjectOf(g.subject).emoji }),
          el("div", { class: "cd-row-copy" }, [ el("b", { text: g.unitTitle }), el("span", { text: subjectOf(g.subject).name + " · 문항 " + g.count + "개 · 쌍둥이+유사" }) ]),
          icon("chevron", "ac-chev")
        ]));
      });
      wrap.appendChild(glist);
    }
    return wrap;
  }

  /* ---------- 쌍둥이 문항 풀이 ---------- */
  function viewCdRun() {
    var run = CDUI.twin;
    var wrap = el("div", { class: "view ac-cd-run" });
    wrap.appendChild(acBack("쌍둥이 선택", "classdayTwin"));
    if (!run) {
      wrap.appendChild(el("p", { class: "ac-note", text: "쌍둥이 세트를 먼저 만들어 주세요." }));
      return wrap;
    }
    if (run.done) {
      viewCdRunSummary(wrap, run);
      return wrap;
    }
    var q = run.list[run.idx];
    var total = run.list.length;
    var s = subjectOf(q.subject);
    wrap.appendChild(el("div", { class: "ac-vhead cd-runhead" }, [
      el("p", { class: "ac-kicker", text: run.label }),
      el("h1", { class: "ac-vtitle", text: "👯 " + (q.cdKind === "twin" ? "쌍둥이 문항" : "유사 문항") + " " + (run.idx + 1) + " / " + total }),
      el("p", { class: "ac-vsub", text: s.emoji + " " + s.name + " · " + q.unitTitle + " · 맞힌 문항 " + run.correct })
    ]));
    var qcard = el("section", { class: "card ac-qcard cd-qcard", id: "cdRunCard" });
    var tags = el("div", { class: "ac-qtags" });
    tags.appendChild(el("span", { class: "cd-tag cd-kind-" + q.cdKind, id: "cdRunKind", text: q.cdKind === "twin" ? "👯 쌍둥이 문항" : "🔎 유사 문항" }));
    tags.appendChild(el("span", { class: "cd-tag cd-tag-" + q.cdTag, id: "cdRunTag", text: "🏷 " + q.cdTag }));
    tags.appendChild(el("span", { class: "ac-tag ac-tag-subject", text: s.name }));
    qcard.appendChild(tags);
    qcard.appendChild(el("p", { class: "cd-source", id: "cdRunSource", text: "원본: " + String(q.sourceQ || "").slice(0, 70) }));
    if (q.material) qcard.appendChild(el("p", { class: "ac-material", text: q.material }));
    qcard.appendChild(el("p", { class: "ac-q", id: "cdRunQ", text: q.q }));
    var opts = el("div", { class: "ac-options" });
    q.choices.forEach(function (text, i) {
      var cls = "ac-option";
      if (run.picked !== null) {
        if (i === q.answer) cls += " is-correct";
        else if (i === run.picked) cls += " is-wrong";
      }
      opts.appendChild(el("button", {
        class: cls, type: "button", id: "cdRunOpt" + i,
        on: { click: function () { if (run.picked === null) cdTwinPick(i); } }
      }, [
        el("span", { class: "ac-option-key", text: String(i + 1) }),
        el("span", { class: "ac-option-text", text: text })
      ]));
    });
    qcard.appendChild(opts);
    if (run.picked !== null) {
      var ok = run.picked === q.answer;
      qcard.appendChild(el("div", { class: "ac-verdict " + (ok ? "is-good" : "is-bad"), id: "cdRunVerdict" }, [
        el("b", { text: ok ? "정답이에요! 👏" : "아쉬워요. 정답은 ‘" + q.choices[q.answer] + "’" }),
        el("span", { text: "💡 " + q.why }),
        el("span", { class: "cd-note", id: "cdRunNote", text: "🔁 변형 포인트: " + (q.cdNote || "같은 개념으로 변형") + " · 유형 " + q.cdTag })
      ]));
    }
    wrap.appendChild(qcard);
    var acts = el("div", { class: "ac-result-acts" });
    if (run.picked !== null) {
      acts.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdRunRegen", on: { click: cdTwinRegen } }, ["🔄 이 문제 다른 쌍둥이로 또 풀기"]));
      acts.appendChild(el("button", { class: "ac-primary-btn", type: "button", id: "cdRunNext", on: { click: cdTwinNext } }, [run.idx + 1 >= total ? "결과 보기" : "다음 문항 →"]));
    } else {
      wrap.appendChild(el("p", { class: "ac-note", text: "① 보기를 고르면 즉시 정답·해설·변형 포인트가 나와요. ② 같은 원본으로 다른 변형을 계속 만들 수 있어요." }));
    }
    wrap.appendChild(acts);
    return wrap;
  }

  function viewCdRunSummary(wrap, run) {
    var total = run.list.length;
    var correct = run.correct;
    var score = total ? Math.round((correct / total) * 100) : 0;
    var tone = score >= 80 ? "great" : score >= 60 ? "good" : "again";
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: run.label }),
      el("h1", { class: "ac-vtitle", text: "👯 쌍둥이 문항 결과" })
    ]));
    wrap.appendChild(el("section", { class: "ac-rhero is-" + tone, id: "cdRunSummary" }, [
      el("p", { class: "ac-rhero-label", text: run.label }),
      el("p", { class: "ac-rhero-score", text: correct + " / " + total }),
      el("p", { class: "ac-rhero-pct", text: score + "점 · 쌍둥이 정답률" }),
      el("p", { class: "ac-rhero-msg", text: score >= 80 ? "쌍둥이 변형까지 척척! 원리가 잡혔어요." : "틀린 쌍둥이는 다른 변형으로 한 번 더 풀어 봐요." })
    ]));
    if (run.wrong.length) {
      wrap.appendChild(el("div", { class: "ac-sec-head" }, [ el("h2", { text: "틀린 쌍둥이 " + run.wrong.length + "개" }), el("span", { class: "ac-sec-right", text: "해설을 읽어 보세요" }) ]));
      var list = el("div", { class: "ac-wrong-list", id: "cdRunWrongList" });
      run.wrong.forEach(function (idx) {
        var q = run.list[idx];
        if (!q) return;
        list.appendChild(el("div", { class: "ac-wrong" }, [
          el("p", { class: "ac-wrong-q", text: q.q }),
          el("p", { class: "ac-wrong-row is-good", text: "정답: " + q.choices[q.answer] }),
          el("p", { class: "ac-wrong-why", text: "💡 " + q.why + " · 변형 포인트: " + (q.cdNote || "") })
        ]));
      });
      wrap.appendChild(list);
    }
    var acts = el("div", { class: "ac-result-acts" });
    if (run.wrong.length) {
      acts.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdRunRetryWrong", on: { click: function () {
        var ids = [];
        run.wrong.forEach(function (idx) { var q = run.list[idx]; if (q && ids.indexOf(q.sourceId) < 0) ids.push(q.sourceId); });
        startCdTwinForIds(ids, "틀린 쌍둥이 다른 변형으로 다시 도전");
      } } }, ["🔁 틀린 쌍둥이 다른 변형으로 다시 풀기"]));
    }
    acts.appendChild(el("button", { class: "ac-primary-btn", type: "button", id: "cdRunAgain", on: { click: function () { go("classdayTwin"); } } }, ["👯 다른 쌍둥이 세트 만들기"]));
    acts.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdRunPrint", on: { click: function () { cdOpenPrint(); } } }, ["🖨 쌍둥이 오답 A4 학습지"]));
    acts.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdRunReport", on: { click: cdOpenReport } }, ["📊 1:1 밀착 코칭 리포트"]));
    wrap.appendChild(acts);
  }

  /* ---------- 백지테스트 목록 ---------- */
  function viewCdBlankList() {
    var wrap = el("div", { class: "view ac-cd-blank" });
    wrap.appendChild(acBack("클래스데이", "classday"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "백지테스트 · 이해도 정밀 진단" }),
      el("h1", { class: "ac-vtitle", text: "📝 백지테스트" }),
      el("p", { class: "ac-vsub", text: "빈 백지에 기억나는 개념·공식·키워드를 직접 쓰거나 핵심 키워드 블록을 꺼내 정리하세요. 제출하면 모범 백지 노트와 대조해 맞힌 키워드와 빠진 핵심 개념을 자동 채점해요." })
    ]));
    var chips = el("div", { class: "ac-chips" });
    [{ id: "all", name: "전체", emoji: "✨" }].concat(mainSubjects()).forEach(function (s) {
      chips.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (CDUI.blank.subject === s.id ? " is-active" : ""), type: "button", id: "cdBSub-" + s.id,
        on: { click: function () { CDUI.blank.subject = s.id; render(); } }
      }, [(s.emoji || "✨") + " " + s.name]));
    });
    wrap.appendChild(chips);

    var cd = S.classdayGet();
    var all = KD().blankSheets();
    var doneN = 0, sum = 0, best = 0;
    all.forEach(function (sh) {
      var rec = cd.blanks[sh.id];
      if (rec) { doneN++; sum += rec.best || 0; best = Math.max(best, rec.best || 0); }
    });
    wrap.appendChild(el("section", { class: "card cd-summary", id: "cdBlankSummary" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("📝", doneN + " / " + all.length, "완료한 단원"),
        cdStat("📊", (doneN ? Math.round(sum / doneN) : 0) + "점", "평균 백지 점수"),
        cdStat("🏆", best ? best + "점" : "—", "최고 점수")
      ])
    ]));
    var list = KD().sheetsBySubject(CDUI.blank.subject);
    var rows = el("div", { class: "ac-list cd-sheetlist" });
    list.forEach(function (sh) {
      var rec = cd.blanks[sh.id];
      rows.appendChild(el("button", {
        class: "cd-row" + (rec ? " is-done" : ""), type: "button", id: "cdBlank-" + sh.id,
        on: { click: function () { cdOpenBlank(sh.id); } }
      }, [
        el("span", { class: "cd-row-emoji", text: sh.emoji || "📝" }),
        el("div", { class: "cd-row-copy" }, [
          el("b", { text: sh.title }),
          el("span", { text: subjectOf(sh.subject).name + " · 키워드 " + KD().sheetKeywords(sh).length + "개" + (rec ? " · 최고 " + rec.best + "점 · " + rec.tries + "회" : " · 아직 안 봄") })
        ]),
        el("span", { class: "cd-score-badge" + (rec ? "" : " is-none"), text: rec ? rec.best + "점" : "—" })
      ]));
    });
    wrap.appendChild(rows);
    return wrap;
  }

  /* ---------- 백지테스트 풀이 ---------- */
  function viewCdBlankRun() {
    var b = CDUI.blank;
    var sheet = KD().sheetById(b.sheetId) || KD().blankSheets()[0];
    if (!sheet) return viewCdBlankList();
    b.sheetId = sheet.id;
    if (!b.blocks || !b.blocks.length) b.blocks = KD().blockPool(sheet, { seed: cdSeedOf(sheet.id) });
    var wrap = el("div", { class: "view ac-cd-blankrun" });
    wrap.appendChild(acBack("백지테스트 목록", "classdayBlank"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: subjectOf(sheet.subject).name + " · " + sheet.unitTitle + " · 키워드 " + KD().sheetKeywords(sheet).length + "개" }),
      el("h1", { class: "ac-vtitle", text: "📝 " + sheet.title }),
      el("p", { class: "ac-vsub", text: sheet.goal || "책을 덮고 기억나는 대로 적어 보세요." })
    ]));
    wrap.appendChild(el("p", { class: "ac-note", text: "책을 덮고, 기억나는 대로 백지에 적어 보세요. 직접 쓰거나 아래 ‘키워드 블록’을 눌러 붙일 수 있어요." }));

    var ta = el("textarea", {
      class: "ac-textarea cd-blankta", id: "cdBlankInput", rows: "5",
      placeholder: "기억나는 개념·공식·키워드를 자유롭게 적어 보세요",
      on: { input: function (ev) { CDUI.blank.text = ev.target.value; } }
    });
    ta.value = b.text || "";
    wrap.appendChild(el("section", { class: "card cd-blankcard", id: "cdBlankCard" }, [
      el("p", { class: "cd-label", text: "✏️ 내 백지에 직접 쓰기" }), ta
    ]));

    var blockCard = el("section", { class: "card cd-blockcard", id: "cdBlockCard" });
    blockCard.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [
      el("h2", { text: "🧩 핵심 키워드 블록" }),
      el("button", { class: "ac-mini-btn", type: "button", id: "cdBlockToggle", on: { click: function () { b.mode = b.mode === "blocks" ? "write" : "blocks"; render(); } } }, [b.mode === "blocks" ? "블록 숨기기" : "블록 꺼내기"])
    ]));
    if (b.mode === "blocks") {
      blockCard.appendChild(el("p", { class: "ac-note", text: "이 단원에 나온 키워드와 다른 단원의 낱말(방해 블록)이 섞여 있어요. 맞는 것만 골라 내 백지에 붙이세요." }));
      var poolEl = el("div", { class: "cd-blocks", id: "cdBlockPool" });
      b.blocks.forEach(function (blk, i) {
        var on = b.picked.indexOf(blk.key) >= 0;
        poolEl.appendChild(el("button", {
          class: "cd-block" + (on ? " is-picked" : ""), type: "button", id: "cdBlock-" + i,
          on: { click: function () { cdBlankToggleBlock(blk.key); } }
        }, [blk.label]));
      });
      blockCard.appendChild(poolEl);
    }
    var pickedLabels = b.blocks.filter(function (x) { return b.picked.indexOf(x.key) >= 0; }).map(function (x) { return x.label; });
    blockCard.appendChild(el("p", { class: "cd-label", text: "📌 내 백지에 붙인 키워드 (" + pickedLabels.length + ")" }));
    if (pickedLabels.length) {
      var pl = el("div", { class: "cd-picked", id: "cdPicked" });
      pickedLabels.forEach(function (lb) { pl.appendChild(el("span", { class: "cd-picked-chip", text: lb })); });
      blockCard.appendChild(pl);
    } else {
      blockCard.appendChild(el("p", { class: "ac-note", text: "아직 붙인 키워드가 없어요." }));
    }
    wrap.appendChild(blockCard);
    wrap.appendChild(el("button", { class: "ac-primary-btn ac-wide", type: "button", id: "cdBlankSubmit", on: { click: cdBlankSubmit } }, ["✅ 제출하고 자동 채점"]));

    if (b.result) {
      var r = b.result;
      var resCard = el("section", { class: "card cd-blankresult", id: "cdBlankResult" });
      resCard.appendChild(el("div", { class: "cd-resulttop" }, [
        el("span", { class: "cd-resultemoji", text: r.level.emoji }),
        el("div", { class: "cd-resultcopy" }, [
          el("b", { class: "cd-resultnum", id: "cdBlankScore", text: r.score + "점 · " + r.level.label }),
          el("span", { class: "cd-resultlevel", text: "맞힌 키워드 " + r.matchedCount + " / " + r.total })
        ])
      ]));
      resCard.appendChild(bar(r.score, "ac-" + r.level.tone));
      resCard.appendChild(el("p", { class: "cd-label", text: "✅ 맞힌 핵심 키워드" }));
      if (r.matched.length) {
        resCard.appendChild(el("div", { class: "cd-kws", id: "cdBlankMatched" }, r.matched.map(function (k) { return el("span", { class: "cd-kw is-hit", text: k }); })));
      } else {
        resCard.appendChild(el("p", { class: "ac-note", text: "맞힌 키워드가 아직 없어요. 모범 백지 노트를 보고 다시 도전해 봐요." }));
      }
      resCard.appendChild(el("p", { class: "cd-label", text: "❌ 빠진 핵심 개념" }));
      if (r.missedDetails.length) {
        resCard.appendChild(el("div", { class: "cd-kws", id: "cdBlankMissed" }, r.missedDetails.map(function (m) { return el("span", { class: "cd-kw is-miss", text: m.label }); })));
        var hints = el("div", { class: "cd-misshints", id: "cdBlankHints" });
        r.missedDetails.slice(0, 6).forEach(function (m) {
          hints.appendChild(el("p", { class: "cd-misshint" }, [el("b", { text: m.label }), el("span", { text: " — " + m.hint })]));
        });
        resCard.appendChild(hints);
      } else {
        resCard.appendChild(el("p", { class: "ac-note", text: "빠진 핵심 개념이 없어요. 100점!" }));
      }
      if (r.wrongPicked.length) {
        resCard.appendChild(el("p", { class: "cd-wrongpick", id: "cdBlankWrongPick", text: "⚠️ 이 단원에 없는 방해 키워드를 골랐어요: " + r.wrongPicked.join(", ") }));
      }
      resCard.appendChild(el("p", { class: "cd-label", text: "📖 모범 백지 노트" }));
      resCard.appendChild(el("div", { class: "cd-model", id: "cdModelNote" }, (sheet.model || []).map(function (ln) {
        return el("p", { class: "cd-modelline" }, [el("b", { text: ln.head }), el("span", { text: " — " + ln.body })]);
      })));
      wrap.appendChild(resCard);

      var acts = el("div", { class: "ac-result-acts" });
      acts.appendChild(el("button", { class: "ac-primary-btn", type: "button", id: "cdBlankAgain", on: { click: cdBlankAgain } }, ["🔁 백지테스트 다시 도전"]));
      acts.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdBlankTwin", on: { click: function () { startCdTwinForUnit(sheet.subject, sheet.unitTitle || null); } } }, ["👯 이 단원 쌍둥이 문항 풀기"]));
      acts.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdBlankReport", on: { click: cdOpenReport } }, ["📊 1:1 밀착 코칭 리포트"]));
      wrap.appendChild(acts);
    }
    return wrap;
  }

  /* ---------- 1:1 밀착 코칭 리포트 ---------- */
  function viewCdReport() {
    var rep = CDUI.report || S.classdayGet().report;
    if (!rep) rep = cdBuildReport(true);
    CDUI.report = rep;
    var wrap = el("div", { class: "view ac-cd-report" });
    wrap.appendChild(acBack("클래스데이", "classday"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "1:1 밀착 코칭 리포트 · " + rep.date }),
      el("h1", { class: "ac-vtitle", text: "📊 이번 주 밀착 코칭 리포트" }),
      el("p", { class: "ac-vsub", text: "이번 주 한 줄 요약 · 7과목 영역별 성취도 · 백지 이해도를 한 장에 정리했어요." })
    ]));
    wrap.appendChild(el("section", { class: "card cd-coachhero", id: "cdReportSummary" }, [
      el("p", { class: "cd-coachkicker", text: "💬 이번 주 한 줄 요약" }),
      el("p", { class: "cd-coachline", text: rep.summaryLine }),
      el("p", { class: "cd-coachmeta", text: rep.weekRange.from + " ~ " + rep.weekRange.to })
    ]));
    wrap.appendChild(el("section", { class: "card cd-summary", id: "cdReportWeek" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("👯", rep.week.twinTries + "문항", "쌍둥이 정답률 " + rep.week.twinAcc + "%"),
        cdStat("📝", rep.totals.blankDone + " / " + rep.totals.blankTotal, "백지 완료 · 평균 " + rep.totals.blankAvg + "점"),
        cdStat("⏱️", rep.totals.studyMin + "분", "독서실 누적 · 이번 주 " + rep.week.studyMin + "분")
      ])
    ]));

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [ el("h2", { text: "영역별 성취도" }), el("span", { class: "ac-sec-right", text: "7과목" }) ]));
    var areaCard = el("section", { class: "card cd-areas", id: "cdReportAreas" });
    (rep.areas || []).forEach(function (a) {
      var line2 = "진도 " + a.progress + "% · 문항 " + a.seen + "/" + a.total +
        " · 쌍둥이 " + (a.twinTries ? a.twinAcc + "%" : "—") +
        " · 백지 " + (a.blankDone ? a.blankAvg + "점" : "—");
      var comment = a.score !== null ? (a.score >= 80 ? "자신 있는 영역이에요." : a.score >= 60 ? "조금만 더 다지면 좋아요." : "쌍둥이로 보완해 봐요.") : "아직 기록이 없어요.";
      areaCard.appendChild(el("div", { class: "cd-area", id: "cdAreaRow-" + a.id }, [
        el("div", { class: "cd-area-top" }, [
          el("b", { text: a.emoji + " " + a.name }),
          el("span", { text: a.score !== null ? a.score + "점" : "—" })
        ]),
        cdAreaBar(a),
        el("p", { class: "cd-area-line", text: line2 }),
        el("p", { class: "cd-area-comment", text: comment })
      ]));
    });
    wrap.appendChild(areaCard);

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [ el("h2", { text: "백지 이해도" }), el("span", { class: "ac-sec-right", text: (rep.blanks || []).length + " / " + rep.totals.blankTotal + " 단원" }) ]));
    var blankCard = el("section", { class: "card cd-reportblanks", id: "cdReportBlank" });
    if ((rep.blanks || []).length) {
      rep.blanks.forEach(function (b) {
        blankCard.appendChild(el("div", { class: "cd-rb-row" }, [
          el("div", { class: "cd-rb-top" }, [
            el("b", { text: b.title }),
            el("span", { class: "cd-rb-score" + (b.best >= 80 ? " is-good" : b.best >= 50 ? " is-mid" : " is-low"), text: b.best + "점" })
          ]),
          b.missed && b.missed.length ? el("p", { class: "cd-rb-missed", text: "빠진 키워드: " + b.missed.slice(0, 5).join(", ") }) : el("p", { class: "cd-rb-missed", text: "모든 핵심 키워드를 채웠어요!" })
        ]));
      });
    } else {
      blankCard.appendChild(el("p", { class: "ac-note", text: "아직 백지테스트 기록이 없어요. 단원 하나를 골라 백지에 떠올려 보면 여기에 이해도가 쌓여요." }));
    }
    wrap.appendChild(blankCard);

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [ el("h2", { text: "1:1 밀착 코칭" }), el("span", { class: "ac-sec-right", text: "강점 · 보완" }) ]));
    var coach = el("section", { class: "card cd-coach", id: "cdReportCoach" });
    coach.appendChild(el("p", { class: "cd-label", text: "💪 강점" }));
    var sl = el("ul", { class: "cd-coachlist is-good", id: "cdReportStrengths" });
    (rep.strengths || []).forEach(function (s) { sl.appendChild(el("li", { text: s })); });
    coach.appendChild(sl);
    coach.appendChild(el("p", { class: "cd-label", text: "🎯 보완 포인트" }));
    var fl = el("ul", { class: "cd-coachlist is-focus", id: "cdReportFocus" });
    (rep.focus || []).forEach(function (s) { fl.appendChild(el("li", { text: s })); });
    coach.appendChild(fl);
    wrap.appendChild(coach);

    var acts = el("div", { class: "ac-result-acts" });
    acts.appendChild(el("button", { class: "ac-primary-btn", type: "button", id: "cdReportRefresh", on: { click: function () { cdBuildReport(true); toast("코칭 리포트를 새로 만들었어요."); render(); } } }, ["🔄 리포트 새로 생성"]));
    acts.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdReportPrint", on: { click: function () { cdOpenPrint(); } } }, ["🖨 오늘의 쌍둥이 오답 학습지"]));
    acts.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdReportStudy", on: { click: function () { go("classdayStudy"); } } }, ["⏱️ 독서실 가기"]));
    wrap.appendChild(acts);
    return wrap;
  }

  /* ---------- 온라인 관리형 독서실 ---------- */
  function viewCdStudy() {
    var st = CDUI.study;
    var sum = S.classdayStudySummary();
    var missions = KD().studyMissions();
    var mDone = S.classdayMissionGet();
    var t = StudyTimer;
    var running = t.running;
    var subj = running ? t.subject : st.subject;
    var goalMin = running ? t.goalMin : st.goalMin;

    var wrap = el("div", { class: "view ac-cd-study" });
    wrap.appendChild(acBack("클래스데이", "classday"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "온라인 관리형 독서실" }),
      el("h1", { class: "ac-vtitle", text: "⏱️ 독서실 집중 타이머" }),
      el("p", { class: "ac-vsub", text: "과목과 목표 시간을 정해 입실하면 타이머가 돌아가요. 오늘의 전과목 미션 체크리스트와 누적 공부 시간이 함께 기록됩니다." })
    ]));

    var card = el("section", { class: "card cd-timer", id: "cdTimerCard" });
    card.appendChild(el("p", { class: "cd-label", text: "① 공부할 과목" }));
    var subChips = el("div", { class: "ac-chips" });
    mainSubjects().forEach(function (s) {
      var on = subj === s.id;
      subChips.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (on ? " is-active" : ""), type: "button", id: "cdStudySub-" + s.id,
        on: { click: function () { if (!StudyTimer.running) { CDUI.study.subject = s.id; render(); } } }
      }, [s.emoji + " " + s.name]));
    });
    card.appendChild(subChips);
    card.appendChild(el("p", { class: "cd-label", text: "② 목표 시간" }));
    var goalChips = el("div", { class: "ac-chips" });
    KD().studyGoals().forEach(function (g) {
      goalChips.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (goalMin === g ? " is-active" : ""), type: "button", id: "cdGoal-" + g,
        on: { click: function () { if (!StudyTimer.running) { CDUI.study.goalMin = g; render(); } } }
      }, [g + "분"]));
    });
    card.appendChild(goalChips);
    var elapsedSec = Math.floor(studyElapsedMs() / 1000);
    var remSec = running ? studyRemainingSec() : goalMin * 60;
    var pctDone = running && goalMin ? Math.min(100, Math.round((elapsedSec / (goalMin * 60)) * 100)) : 0;
    card.appendChild(el("div", { class: "cd-clockwrap" }, [
      el("p", { class: "cd-clock", id: "cdTimerClock", text: fmtClock(remSec) }),
      el("div", { class: "bar cd-timerbar" }, [el("span", { id: "cdTimerFill", style: "width:" + pctDone + "%" })]),
      el("p", { class: "cd-timerstatus", id: "cdTimerStatus", text: running ? (t.paused ? "잠시 휴식 중 — 계속을 누르면 이어서 집중해요." : "집중하는 중 — 목표 " + goalMin + "분") : subjectOf(subj).name + " · 목표 " + goalMin + "분 · 입실을 누르면 시작해요." })
    ]));
    var acts = el("div", { class: "cd-timer-acts" });
    if (!running) {
      acts.appendChild(el("button", { class: "ac-primary-btn", type: "button", id: "cdTimerStart", on: { click: function () {
        cdStudyStart(CDUI.study.subject, CDUI.study.goalMin);
        toast("입실! " + subjectOf(StudyTimer.subject).name + " " + StudyTimer.goalMin + "분 집중을 시작해요.");
        render();
      } } }, ["🚪 입실 · 집중 시작"]));
    } else {
      acts.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdTimerPause", on: { click: function () { cdStudyPauseToggle(); render(); } } }, [t.paused ? "▶ 계속 집중" : "⏸ 일시정지"]));
      acts.appendChild(el("button", { class: "ac-primary-btn", type: "button", id: "cdTimerStop", on: { click: function () { cdStudyStop(); } } }, ["🚪 퇴실하고 기록"]));
    }
    card.appendChild(acts);
    wrap.appendChild(card);

    wrap.appendChild(el("section", { class: "card cd-summary", id: "cdStudyTotals" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("☀️", sum.todayMin + "분", "오늘 공부"),
        cdStat("📅", sum.weekMin + "분", "최근 7일"),
        cdStat("📚", sum.totalMin + "분", "누적 · 연속 " + sum.streakDays + "일")
      ])
    ]));

    var doneN = missions.filter(function (m) { return mDone[m.key]; }).length;
    var mCard = el("section", { class: "card cd-missions", id: "cdMissionCard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "✅ 오늘의 전과목 미션" }),
        el("span", { class: "ac-sec-right", id: "cdMissionCount", text: doneN + " / " + missions.length })
      ])
    ]);
    missions.forEach(function (m) {
      var on = !!mDone[m.key];
      mCard.appendChild(el("button", {
        class: "cd-mission" + (on ? " is-done" : ""), type: "button", id: "cdMission-" + m.key,
        on: { click: function () { S.classdayMissionToggle(m.key); render(); } }
      }, [
        el("span", { class: "cd-mission-check", text: on ? "✓" : "" }),
        el("span", { class: "cd-mission-emoji", text: m.emoji }),
        el("span", { class: "cd-mission-copy" }, [el("b", { text: m.title }), el("span", { text: m.desc })]),
        el("span", { class: "cd-mission-state", text: on ? "완료" : "하기" })
      ]));
    });
    wrap.appendChild(mCard);

    /* 최근 7일 막대 */
    var week = KD().last7Days(S);
    var maxMin = 1;
    week.forEach(function (d) { maxMin = Math.max(maxMin, sum.days[d.key] || 0); });
    var bars = el("div", { class: "cd-weekbars", id: "cdStudyWeek" });
    week.forEach(function (d) {
      var v = sum.days[d.key] || 0;
      bars.appendChild(el("div", { class: "cd-weekbar" }, [
        el("span", { class: "cd-weekbar-num", text: v ? v + "분" : "" }),
        el("span", { class: "cd-weekbar-fill", text: v ? String(v) : "" }),
        el("b", { text: d.key === S.dateKey() ? "오늘" : d.label }),
        el("div", { class: "cd-weekbar-track" }, [el("span", { style: "height:" + Math.round((v / maxMin) * 100) + "%" })])
      ]));
    });
    wrap.appendChild(el("section", { class: "card cd-weekcard", id: "cdStudyWeekCard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "📊 최근 7일 공부 시간" }), el("span", { class: "ac-sec-right", text: "최고 " + maxMin + "분" })]),
      bars
    ]));

    var todaySessions = (S.classdayGet().study || []).filter(function (x) { return x.date === S.dateKey(); }).slice().reverse();
    var sCard = el("section", { class: "card cd-sessions", id: "cdSessionList" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "🗂 오늘의 입실 기록" }), el("span", { class: "ac-sec-right", text: todaySessions.length + "회" })])
    ]);
    if (todaySessions.length) {
      todaySessions.forEach(function (ss) {
        var so = subjectOf(ss.subject);
        sCard.appendChild(el("p", { class: "cd-session" }, [
          el("b", { text: so.emoji + " " + so.name }),
          el("span", { text: " · " + ss.minutes + "분 집중" + (ss.completed ? " · 목표 " + ss.goalMin + "분 달성 ✓" : "") })
        ]));
      });
    } else {
      sCard.appendChild(el("p", { class: "ac-note", text: "아직 오늘 입실 기록이 없어요. 첫 25분을 시작해 볼까요?" }));
    }
    wrap.appendChild(sCard);

    var endActs = el("div", { class: "ac-result-acts" });
    endActs.appendChild(el("button", { class: "ac-primary-btn", type: "button", id: "cdStudyPrint", on: { click: function () { cdOpenPrint(); } } }, ["🖨 오늘의 쌍둥이 오답 A4 학습지"]));
    endActs.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "cdStudyReport", on: { click: cdOpenReport } }, ["📊 1:1 밀착 코칭 리포트"]));
    wrap.appendChild(endActs);
    return wrap;
  }

  /* ---------- A4 쌍둥이 오답 학습지 ---------- */
  function viewCdPrint() {
    var p = CDUI.print || { pairs: [], todayCount: 0, recentCount: 0, total: 0 };
    var wrap = el("div", { class: "view ac-print ac-cd-print" });
    wrap.appendChild(el("div", { class: "ac-nav ac-noprint" }, [
      el("button", { class: "ac-back", type: "button", id: "cdPrintBack", on: { click: function () { go("classday"); } } }, [icon("back", "ac-ico"), el("span", { text: "클래스데이" })]),
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "cdDoPrint", on: { click: function () { if (global.print) global.print(); } } }, [icon("printer", "ac-ico"), "인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(el("p", { class: "ac-note ac-noprint", text: "오늘 틀린 문제와 그 문제의 쌍둥이 변형을 A4 1~2장 약점 보완 학습지로 묶었어요. 인쇄하거나 PDF로 저장해 사무실 프린터에서 뽑아 쓰세요." }));

    if (!p.pairs.length) {
      var empty = el("section", { class: "card cd-empty", id: "cdPrintEmpty" }, [
        el("b", { text: "🖨 오늘 틀린 문제가 없어요." }),
        el("p", { class: "ac-note", text: "문제를 풀다 틀린 문항이 생기면 그 문제와 쌍둥이 변형이 여기에 자동으로 모여요. 지금은 7과목 랜덤 쌍둥이 4문항으로 예방 학습지를 만들 수 있어요." }),
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "cdPrintRandom", on: { click: function () { cdOpenPrint(true); } } }, ["✨ 랜덤 쌍둥이 4문항 학습지 만들기"])
      ]);
      wrap.appendChild(empty);
      return wrap;
    }

    var today = S.dateKey();
    var dateText = today + " · " + p.pairs.length + "쌍" + (p.fallback ? " · 예방 랜덤 세트" : (p.todayCount ? " · 오늘 틀린 문제 " + Math.min(p.todayCount, p.pairs.length) + "쌍" : " · 최근 오답 기준"));

    var qbody = el("div", { class: "ac-pbody" });
    var partA = el("div", { class: "ac-pblock" }, [el("p", { class: "ac-pblock-title", text: "PART A. 틀린 문제 다시 풀기" })]);
    var gridA = el("div", { class: "ac-p2col cd-pgrid" });
    p.pairs.forEach(function (pair, i) {
      var it = pair.item;
      gridA.appendChild(el("div", { class: "ac-pq" }, [
        el("div", { class: "ac-pq-head" }, [
          el("span", { class: "ac-pq-no", text: String(i + 1) }),
          el("span", { class: "ac-pq-tag", text: subjectOf(it.subject).name + " · " + it.unitTitle })
        ]),
        it.material ? el("p", { class: "ac-pq-mat", text: it.material }) : null,
        el("p", { class: "ac-pq-text", text: it.q }),
        el("p", { class: "ac-pq-choices", text: it.choices.map(function (c, ci) { return (ci + 1) + ") " + c; }).join("   ") }),
        printLine(1)
      ]));
    });
    partA.appendChild(gridA);
    qbody.appendChild(partA);

    var partB = el("div", { class: "ac-pblock" }, [el("p", { class: "ac-pblock-title", text: "PART B. 쌍둥이 변형 문항 — 같은 개념, 바뀐 숫자·지문·보기" })]);
    var gridB = el("div", { class: "ac-p2col cd-pgrid" });
    p.pairs.forEach(function (pair, i) {
      var q = pair.twin;
      if (!q) return;
      gridB.appendChild(el("div", { class: "ac-pq" }, [
        el("div", { class: "ac-pq-head" }, [
          el("span", { class: "ac-pq-no", text: String(i + 1) }),
          el("span", { class: "ac-pq-tag", text: subjectOf(q.subject).name + " · " + (q.cdKind === "twin" ? "쌍둥이 문항" : "유사 문항") + " · " + q.cdTag }),
        ]),
        q.material ? el("p", { class: "ac-pq-mat", text: q.material }) : null,
        el("p", { class: "ac-pq-text", text: q.q }),
        el("p", { class: "ac-pq-choices", text: q.choices.map(function (c, ci) { return (ci + 1) + ") " + c; }).join("   ") }),
        printLine(1)
      ]));
    });
    partB.appendChild(gridB);
    qbody.appendChild(partB);

    wrap.appendChild(paper("쌍둥이 오답 보완 학습지", dateText, qbody));

    /* 두 번째 장: 정답과 해설 */
    var kbody = el("div", { class: "ac-pbody" });
    var kA = el("div", { class: "ac-pblock" }, [el("p", { class: "ac-pblock-title", text: "PART A. 틀린 문제 정답과 해설" })]);
    p.pairs.forEach(function (pair, i) {
      var it = pair.item;
      kA.appendChild(el("div", { class: "ac-pq ac-pq-key" }, [
        el("p", { class: "ac-pq-text", text: (i + 1) + ". " + (it.choices[it.answer] || "") }),
        el("p", { class: "ac-pq-answer", text: "해설: " + (it.why || "") })
      ]));
    });
    kbody.appendChild(kA);
    var kB = el("div", { class: "ac-pblock" }, [el("p", { class: "ac-pblock-title", text: "PART B. 쌍둥이 변형 문항 정답과 해설" })]);
    p.pairs.forEach(function (pair, i) {
      var q = pair.twin;
      if (!q) return;
      kB.appendChild(el("div", { class: "ac-pq ac-pq-key" }, [
        el("p", { class: "ac-pq-text", text: (i + 1) + ". " + (q.choices[q.answer] || "") + "  [" + q.cdTag + " · " + (q.cdKind === "twin" ? "쌍둥이" : "유사") + "]" }),
        el("p", { class: "ac-pq-answer", text: "해설: " + (q.why || "") + " · 변형 포인트: " + (q.cdNote || "") })
      ]));
    });
    kbody.appendChild(kB);
    wrap.appendChild(paper("정답과 해설", "쌍둥이 오답 보완 학습지 · 같은 문제의 답과 변형 포인트", kbody));
    return wrap;
  }

  /* ============================================================
   *  🌟 킹아카데미 v4 통합 팩
   *  ① 라스북 인문·융합 탐구  ② 구몬식 100% 주관식·손글씨 풀이
   *  ③ 온리원 라이브 2026 — 말뼈사전 & 실수/진짜 모름 핀셋 코치
   * ============================================================ */
  function V4X() { return global.KingV4; }

  var V4UI = {
    lbLang: null,
    lbLetterId: null,
    think: { id: null, step: 1, obs: "", qMode: "pick", qPick: null, qWritten: "", qDone: false, pPick: null, pDone: false, aPick: null, aDone: false, errors: 0, finished: false },
    printLetter: null,
    gumonSubject: "all",
    gumon: null,
    printSet: null,
    wb: { subject: "all", query: "", selected: null },
    wbFocus: false
  };

  var LasTimer = {
    running: false, paused: false, startedAt: 0, accumulatedMs: 0,
    goalSec: 420, intervalId: null, finished: false
  };

  function v4Now() { return (typeof Date !== "undefined" && Date.now) ? Date.now() : 0; }
  function v4InputVal(id) {
    if (typeof document === "undefined" || !document.getElementById) return null;
    var n = document.getElementById(id);
    return n && typeof n.value === "string" ? n.value : null;
  }
  function v4Speak(text, lang) {
    if (!text) return false;
    try {
      if (typeof global.speechSynthesis === "undefined" || typeof global.SpeechSynthesisUtterance === "undefined") return false;
      global.speechSynthesis.cancel();
      var u = new global.SpeechSynthesisUtterance(text);
      u.lang = lang === "en" ? "en-US" : "ko-KR";
      u.rate = lang === "en" ? 0.92 : 0.95;
      global.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function v4WordHits(text, limit) {
    if (!V4X() || !V4X().matchWords) return [];
    return V4X().matchWords(text, limit || 3);
  }
  function v4WordChips(hits) {
    var row = el("div", { class: "v4-wchips" });
    (hits || []).forEach(function (wd) {
      row.appendChild(el("button", {
        class: "v4-wchip", type: "button", id: "v4Word-" + wd.id,
        on: { click: function () { openWordbook(wd.subject, wd.id, ""); } }
      }, ["📖 " + wd.word]));
    });
    return row;
  }

  /* ---------- v4 홈 카드 ---------- */
  function v4HomeCard() {
    if (!V4X()) return null;
    var lbs = S.v4LasSummary();
    var letters = V4X().letters();
    var thinkN = V4X().thinking().length;
    var thinkDone = S.v4ThinkDoneCount();
    var gd = S.v4GumonDoneCount();
    var setsTotal = V4X().sets().length;
    var ws = S.v4MetaStats();
    var wcount = V4X().entries().length;
    var card = el("section", { class: "card v4-home", id: "acV4Card" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "🌟 v4 통합 팩" }),
        el("span", { class: "ac-sec-right", text: "라스북 · 구몬식 주관식 · 온리원 2종" })
      ]),
      el("p", { class: "ac-note", text: "자연과 일상의 ‘왜?’를 따라가는 인문·융합 탐구(라스북), 보기 없이 직접 쓰고 손글씨로 푸는 100% 주관식(구몬식), 교과 핵심 어휘 말뼈사전과 실수/진짜 모름 핀셋 코치를 한데 담았어요." })
    ]);
    card.appendChild(el("div", { class: "cd-hubrow" }, [
      el("button", { class: "cd-hubbtn", type: "button", id: "acV4Lasbook", on: { click: function () { go("lasbook"); } } }, [
        el("span", { class: "cd-hubbtn-emoji", text: "📚" }), el("b", { text: "라스북 탐구" }), el("span", { text: "원리 편지 " + lbs.readCount + "/" + letters.length + " · 777 " + lbs.streak + "일" })
      ]),
      el("button", { class: "cd-hubbtn", type: "button", id: "acV4Gumon", on: { click: function () { go("gumon"); } } }, [
        el("span", { class: "cd-hubbtn-emoji", text: "✍️" }), el("b", { text: "구몬식 주관식" }), el("span", { text: "완료 " + gd + "/" + setsTotal + "세트 · 손글씨" })
      ]),
      el("button", { class: "cd-hubbtn", type: "button", id: "acV4Ongri", on: { click: function () { go("ongri"); } } }, [
        el("span", { class: "cd-hubbtn-emoji", text: "🧠" }), el("b", { text: "온리원 2종" }), el("span", { text: "말뼈 " + wcount + "개 · 핀셋 " + ws.total + "건" })
      ])
    ]));
    card.appendChild(el("p", { class: "cd-homestat", id: "acV4Stat", text: "원리 편지 " + lbs.readCount + "/" + letters.length + "편 · 4단계 생각 카드 " + thinkDone + "/" + thinkN + "장 · 777 연속 " + lbs.streak + "일 · 구몬 " + gd + "/" + setsTotal + "세트 · 핀셋 분류 " + ws.total + "건(실수 " + ws.slip + " · 모름 " + ws.unknown + ")" }));
    card.appendChild(el("div", { class: "cd-mini-acts" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "acV4Wordbook", on: { click: function () { openWordbook("all", null, ""); } } }, ["📖 말뼈사전 열기"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "acV4Meta", on: { click: function () { go("meta"); } } }, ["🎯 핀셋 코치"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "acV4Today", on: { click: openTodayLetter } }, ["📚 오늘의 원리 편지"])
    ]));
    return card;
  }

  /* ============================================================
   *  ① 라스북 — 하루 3분 원리 편지 · 4단계 생각 카드 · 777 독서챌린지
   * ============================================================ */
  function v4Lang() { return V4UI.lbLang || S.v4LasLang() || "ko"; }
  function openTodayLetter() {
    var l = V4X().letterOfDay(S.dateKey()) || V4X().letters()[0];
    if (!l) return;
    V4UI.lbLetterId = l.id;
    go("lasLetter");
  }
  function openLetter(id) {
    if (!V4X().letterById(id)) return;
    V4UI.lbLetterId = id;
    go("lasLetter");
  }

  function viewLasbook() {
    var L = V4X();
    var wrap = el("div", { class: "view ac-lasbook" });
    wrap.appendChild(acBack("홈", "home"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "LASBOOK · 인문·융합 탐구 팩" }),
      el("h1", { class: "ac-vtitle", text: "📚 라스북 인문·융합 탐구 팩" }),
      el("p", { class: "ac-vsub", text: "자연·일상 속 ‘왜?’에서 출발해 수학·과학·사회·기술의 원리로 이어지는 하루 3분 원리 편지와 관찰→질문→원리→응용 4단계 생각 카드, 777 독서챌린지까지." })
    ]));
    var lbs = S.v4LasSummary();
    var letters = L.letters();
    var thinkN = L.thinking().length;
    var thinkDone = S.v4ThinkDoneCount();
    wrap.appendChild(el("section", { class: "card cd-summary", id: "lbSummary" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("💌", lbs.readCount + " / " + letters.length, "읽은 원리 편지"),
        cdStat("🧩", thinkDone + " / " + thinkN, "4단계 생각 카드"),
        cdStat("🔥", lbs.streak + "일", "777 연속 · 최고 " + lbs.best + "일")
      ])
    ]));
    wrap.appendChild(el("div", { class: "cd-feature-acts" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lbTo777", on: { click: function () { go("las777"); } } }, ["🔥 777 독서챌린지"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "lbToThink", on: { click: function () { go("lasThink"); } } }, ["🧩 4단계 생각 카드"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "lbToPrint", on: { click: function () { go("lasPrint"); } } }, ["🖨 A4 탐구 활동지"])
    ]));
    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "💌 하루 3분 원리 편지 " + letters.length + "편" }),
      el("span", { class: "ac-sec-right", text: "한글 · English · 듣기" })
    ]));
    var list = el("div", { class: "ac-list lb-list" });
    letters.forEach(function (l) {
      var read = S.v4LasIsRead(l.id);
      list.appendChild(el("button", {
        class: "cd-row" + (read ? " is-done" : ""), type: "button", id: "lbLetter-" + l.id,
        on: { click: function () { openLetter(l.id); } }
      }, [
        el("span", { class: "cd-row-emoji", text: l.emoji }),
        el("div", { class: "cd-row-copy" }, [
          el("b", { text: l.no + ". " + l.ko.title }),
          el("span", { text: l.category + " · " + l.minutes + "분" + (read ? " · 읽음 ✓" : "") })
        ]),
        el("span", { class: "cd-score-badge" + (read ? "" : " is-none"), text: read ? "읽음" : "→" })
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }

  function viewLasLetter() {
    var L = V4X();
    var letter = L.letterById(V4UI.lbLetterId) || L.letterOfDay(S.dateKey()) || L.letters()[0];
    if (!letter) return viewLasbook();
    V4UI.lbLetterId = letter.id;
    var lang = v4Lang();
    var T = lang === "en" ? letter.en : letter.ko;
    var read = S.v4LasIsRead(letter.id);
    var wrap = el("div", { class: "view ac-lasletter" });
    wrap.appendChild(acBack("라스북", "lasbook"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "하루 3분 원리 편지 · " + letter.no + " / " + L.letters().length + " · " + letter.category + " · " + letter.minutes + "분" }),
      el("h1", { class: "ac-vtitle", id: "lbTitle", text: letter.emoji + " " + T.title }),
      el("p", { class: "ac-vsub", text: letter.question })
    ]));
    var lbBar = el("div", { class: "lb-langbar" }, [
      el("button", { class: "lb-langbtn" + (lang === "ko" ? " is-active" : ""), type: "button", id: "lbLangKo", on: { click: function () { V4UI.lbLang = "ko"; S.v4LasLang("ko"); render(); } } }, ["한글"]),
      el("button", { class: "lb-langbtn" + (lang === "en" ? " is-active" : ""), type: "button", id: "lbLangEn", on: { click: function () { V4UI.lbLang = "en"; S.v4LasLang("en"); render(); } } }, ["English"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "lbSpeak", on: { click: function () { var ok = v4Speak(T.title + ". " + T.hook + ". " + T.body.join(" "), lang); if (!ok) toast("이 기기에서는 소리 읽기를 지원하지 않아요."); } } }, [icon("speaker", "ac-ico"), lang === "en" ? "Listen" : "소리 듣기"])
    ]);
    wrap.appendChild(lbBar);

    var body = el("section", { class: "card lb-body", id: "lbBody" });
    body.appendChild(el("p", { class: "lb-hook", text: T.hook }));
    (T.body || []).forEach(function (p) { body.appendChild(el("p", { class: "lb-para", text: p })); });
    var kws = (T.keywords || []).map(function (k) { return k; });
    body.appendChild(el("div", { class: "lb-kwrow" }, kws.map(function (k) { return el("span", { class: "lb-kw", text: "#" + k }); })));
    if (lang === "ko") {
      var hits = v4WordHits(T.title + " " + T.hook + " " + T.body.join(" ") + " " + T.keywords.join(" "), 4);
      if (hits.length) {
        body.appendChild(el("p", { class: "cd-label", text: "📖 말뼈사전에서 더 보기" }));
        body.appendChild(v4WordChips(hits));
      }
    }
    wrap.appendChild(body);

    var pr = el("section", { class: "card lb-principle", id: "lbPrinciple" }, [
      el("p", { class: "ac-kicker", text: lang === "en" ? "KEY PRINCIPLE" : "🔑 핵심 원리 한 줄" }),
      el("p", { class: "lb-principle-text", text: letter.principle }),
      el("p", { class: "cd-label", text: lang === "en" ? "Where it is used" : "🧭 생활·첨단기술 응용" })
    ]);
    var apps = el("div", { class: "lb-apps" });
    (letter.applications || []).forEach(function (a) { apps.appendChild(el("span", { class: "lb-app", text: a })); });
    pr.appendChild(apps);
    wrap.appendChild(pr);

    var acts = el("div", { class: "cd-feature-acts" }, [
      el("button", {
        class: "ac-primary-btn ac-small" + (read ? " is-checked" : ""), type: "button", id: "lbReadDone",
        on: {
          click: function () {
            var r = S.v4LasRead(letter.id);
            if (r.first) toast("다 읽었어요! 원리 편지 +3 XP");
            else toast("이미 읽음 체크한 편지예요.");
            render();
          }
        }
      }, [read ? "✓ 읽음 완료 (+3 XP)" : "✓ 다 읽었어요 (+3 XP)"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "lbTo777FromLetter", on: { click: function () { go("las777"); } } }, ["🔥 7분 읽기 타이머"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "lbToPrintFromLetter", on: { click: function () { V4UI.printLetter = letter.id; go("lasPrint"); } } }, ["🖨 탐구 활동지 인쇄"])
    ]);
    wrap.appendChild(acts);
    if (letter.thinkId && L.thinkById(letter.thinkId)) {
      wrap.appendChild(el("button", { class: "ac-wide-btn", type: "button", id: "lbToThinkCard", on: { click: function () { startThink(letter.thinkId); } } }, ["🧩 이 편지로 4단계 생각 카드 풀기"]));
    }
    return wrap;
  }

  /* ---------- 4단계 생각 카드 ---------- */
  function startThink(id) {
    var card = V4X().thinkById(id);
    if (!card) return;
    var saved = S.v4ThinkGet(id);
    V4UI.think = {
      id: id, step: 1, obs: saved.obs || "", qMode: "pick", qPick: null, qWritten: saved.question || "", qDone: false,
      pPick: null, pDone: false, aPick: null, aDone: false, errors: 0, finished: !!saved.done
    };
    go("lasThinkCard");
  }
  function viewLasThink() {
    var L = V4X();
    var wrap = el("div", { class: "view ac-lasthink" });
    wrap.appendChild(acBack("라스북", "lasbook"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "관찰 → 질문 → 원리 → 응용" }),
      el("h1", { class: "ac-vtitle", text: "🧩 4단계 생각 카드" }),
      el("p", { class: "ac-vsub", text: "정답만 고르는 문제가 아니에요. ① 관찰하고 ② ‘왜 그럴까?’ 질문을 고르거나 직접 쓰고 ③ 핵심 원리를 찾은 뒤 ④ 생활·첨단기술 응용으로 이어 붙여요." })
    ]));
    var list = el("div", { class: "ac-list" });
    L.thinking().forEach(function (c) {
      var rec = S.v4ThinkGet(c.id);
      list.appendChild(el("button", {
        class: "cd-row" + (rec.done ? " is-done" : ""), type: "button", id: "thCard-" + c.id,
        on: { click: function () { startThink(c.id); } }
      }, [
        el("span", { class: "cd-row-emoji", text: c.emoji }),
        el("div", { class: "cd-row-copy" }, [el("b", { text: c.no + ". " + c.title }), el("span", { text: rec.done ? "완료 · " + rec.score + "점" : "관찰 → 질문 → 원리 → 응용" })]),
        el("span", { class: "cd-score-badge" + (rec.done ? "" : " is-none"), text: rec.done ? "완료" : "→" })
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }
  function thNext() { render(); }
  function viewLasThinkCard() {
    var L = V4X();
    var st = V4UI.think;
    var c = L.thinkById(st.id) || L.thinking()[0];
    if (!c) return viewLasThink();
    var wrap = el("div", { class: "view ac-lasthinkcard" });
    wrap.appendChild(acBack("생각 카드 목록", "lasThink"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "4단계 생각 카드 · " + c.no + " / " + L.thinking().length }),
      el("h1", { class: "ac-vtitle", text: c.emoji + " " + c.title })
    ]));
    var steps = ["① 관찰", "② 질문", "③ 원리", "④ 응용"];
    var stepIdx = st.finished ? 4 : st.step;
    wrap.appendChild(el("div", { class: "th-steps", id: "thSteps" }, steps.map(function (t, i) {
      var cls = "th-step" + (i + 1 === stepIdx ? " is-active" : (i + 1 < stepIdx || st.finished ? " is-done" : ""));
      return el("span", { class: cls, text: t });
    })));

    if (st.finished) {
      var doneCard = el("section", { class: "card th-done", id: "thDoneView" }, [
        el("p", { class: "th-done-emoji", text: "🎉" }),
        el("b", { class: "th-done-title", text: "4단계 생각 카드 완성!" }),
        el("p", { class: "ac-note", text: "관찰한 것을 질문으로 바꾸고, 원리와 생활·첨단기술 응용까지 이어 붙였어요. 이 생각의 순서를 다른 ‘왜?’에도 써 보세요." }),
        el("p", { class: "th-done-principle", text: "🔑 " + c.principle.explain })
      ]);
      doneCard.appendChild(el("div", { class: "cd-feature-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "thBackList", on: { click: function () { go("lasThink"); } } }, ["🧩 다른 생각 카드"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "thOpenLetter", on: { click: function () { openLetter(c.letterId); } } }, ["💌 원리 편지 보기"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "thNextCard", on: { click: function () { var list = L.thinking(); var i = list.indexOf(c); startThink(list[(i + 1) % list.length].id); } } }, ["다음 카드 →"])
      ]));
      wrap.appendChild(doneCard);
      return wrap;
    }

    /* ① 관찰 */
    var s1 = el("section", { class: "card th-card" + (st.step === 1 ? " is-active" : ""), id: "thStep1" }, [
      el("p", { class: "ac-kicker", text: "① 관찰" }),
      el("p", { class: "th-observe", id: "thObserve", text: c.observe })
    ]);
    if (st.step === 1) {
      var obsIn = el("input", { class: "ac-input th-input", type: "text", id: "thObsInput", placeholder: "관찰한 것을 한 줄로 적어 보세요 (선택)", on: { input: function (ev) { st.obs = ev.target.value; } } });
      obsIn.value = st.obs || "";
      s1.appendChild(obsIn);
      s1.appendChild(el("button", { class: "ac-primary-btn ac-small", type: "button", id: "thStep1Next", on: { click: function () { var v = v4InputVal("thObsInput"); if (v !== null) st.obs = v; st.step = 2; render(); } } }, ["관찰했어요 → 질문으로"]));
    }
    wrap.appendChild(s1);

    /* ② 질문 */
    if (st.step >= 2) {
      var s2 = el("section", { class: "card th-card" + (st.step === 2 ? " is-active" : ""), id: "thStep2" }, [
        el("p", { class: "ac-kicker", text: "② 왜 그럴까? — 질문 고르기 / 쓰기" }),
        el("p", { class: "th-prompt", text: c.question.prompt })
      ]);
      if (st.step === 2) {
        var qRow = el("div", { class: "th-choices", id: "thQChoices" });
        c.question.choices.forEach(function (t, i) {
          var cls = "th-choice" + (st.qPick === i ? (i === c.question.answer ? " is-correct" : " is-wrong") : "");
          qRow.appendChild(el("button", { class: cls, type: "button", id: "thQChoice" + i, on: { click: function () { st.qPick = i; if (i === c.question.answer) { st.qDone = true; } else { st.errors += 1; } render(); } } }, [String(i + 1) + ". " + t]));
        });
        s2.appendChild(qRow);
        if (st.qPick !== null) {
          s2.appendChild(el("p", { class: "th-fb " + (st.qPick === c.question.answer ? "is-good" : "is-bad"), id: "thQVerdict", text: st.qPick === c.question.answer ? "✓ 좋은 질문이에요! " + c.question.why : "아쉬워요. ‘왜?’에 가장 잘 닿는 질문을 다시 골라 보세요." }));
        }
        if (!st.qDone) {
          var qw = el("input", { class: "ac-input th-input", type: "text", id: "thQWrite", placeholder: "또는 ‘왜 그럴까?’ 질문을 직접 써 보세요", on: { input: function (ev) { st.qWritten = ev.target.value; } } });
          qw.value = st.qWritten || "";
          s2.appendChild(qw);
          s2.appendChild(el("button", { class: "ac-mini-btn", type: "button", id: "thQWriteBtn", on: { click: function () { var v = v4InputVal("thQWrite"); if (v !== null) st.qWritten = v; if (String(st.qWritten || "").trim().length < 5) { toast("질문을 조금 더 길게 써 보세요."); return; } st.qDone = true; render(); } } }, ["✍️ 내 질문으로 쓰기"]));
        }
        if (st.qDone) {
          s2.appendChild(el("button", { class: "ac-primary-btn ac-small", type: "button", id: "thStep2Next", on: { click: function () { st.step = 3; render(); } } }, ["질문 완성 → 원리 찾기"]));
        }
      } else {
        s2.appendChild(el("p", { class: "th-summary", text: st.qPick !== null && st.qPick === c.question.answer ? "✓ " + c.question.choices[c.question.answer] : (st.qWritten ? "✍️ " + st.qWritten : "✓ 질문 완성") }));
      }
      wrap.appendChild(s2);
    }

    /* ③ 원리 */
    if (st.step >= 3) {
      var s3 = el("section", { class: "card th-card" + (st.step === 3 ? " is-active" : ""), id: "thStep3" }, [
        el("p", { class: "ac-kicker", text: "③ 핵심 원리" }),
        el("p", { class: "th-prompt", text: c.principle.prompt })
      ]);
      if (st.step === 3) {
        var pRow = el("div", { class: "th-choices", id: "thPChoices" });
        c.principle.choices.forEach(function (t, i) {
          var cls = "th-choice" + (st.pPick === i ? (i === c.principle.answer ? " is-correct" : " is-wrong") : "");
          pRow.appendChild(el("button", { class: cls, type: "button", id: "thPChoice" + i, on: { click: function () { st.pPick = i; if (i === c.principle.answer) { st.pDone = true; } else { st.errors += 1; } render(); } } }, [String(i + 1) + ". " + t]));
        });
        s3.appendChild(pRow);
        if (st.pPick !== null) s3.appendChild(el("p", { class: "th-fb " + (st.pPick === c.principle.answer ? "is-good" : "is-bad"), id: "thPVerdict", text: st.pPick === c.principle.answer ? "✓ 맞아요! " + c.principle.explain : "다시 생각해 보세요. 관찰과 질문을 떠올리면 답이 보여요." }));
        if (st.pDone) s3.appendChild(el("button", { class: "ac-primary-btn ac-small", type: "button", id: "thStep3Next", on: { click: function () { st.step = 4; render(); } } }, ["원리 확인 → 응용 연결"]));
      } else {
        s3.appendChild(el("p", { class: "th-summary", text: "✓ " + c.principle.explain }));
      }
      wrap.appendChild(s3);
    }

    /* ④ 응용 */
    if (st.step >= 4) {
      var s4 = el("section", { class: "card th-card" + (st.step === 4 ? " is-active" : ""), id: "thStep4" }, [
        el("p", { class: "ac-kicker", text: "④ 생활·첨단기술 응용 연결" }),
        el("p", { class: "th-prompt", text: c.apply.prompt })
      ]);
      var aRow = el("div", { class: "th-choices", id: "thAChoices" });
      c.apply.choices.forEach(function (t, i) {
        var cls = "th-choice" + (st.aPick === i ? (i === c.apply.answer ? " is-correct" : " is-wrong") : "");
        aRow.appendChild(el("button", { class: cls, type: "button", id: "thAChoice" + i, on: { click: function () { st.aPick = i; if (i === c.apply.answer) { st.aDone = true; } else { st.errors += 1; } render(); } } }, [String(i + 1) + ". " + t]));
      });
      s4.appendChild(aRow);
      if (st.aPick !== null) s4.appendChild(el("p", { class: "th-fb " + (st.aPick === c.apply.answer ? "is-good" : "is-bad"), id: "thAVerdict", text: st.aPick === c.apply.answer ? "✓ 연결 완료! " + c.apply.explain : "다시 골라 보세요. 핵심 원리가 쓰인 곳을 떠올려 보세요." }));
      if (st.aDone) {
        s4.appendChild(el("button", {
          class: "ac-primary-btn ac-small", type: "button", id: "thFinish",
          on: {
            click: function () {
              var score = Math.max(40, 100 - st.errors * 15);
              S.v4ThinkSave(c.id, { done: true, score: score, obs: st.obs, question: st.qWritten || (st.qPick !== null ? c.question.choices[st.qPick] : "") });
              st.finished = true;
              toast("4단계 생각 카드 완성! +6 XP");
              render();
            }
          }
        }, ["🎉 카드 완성 (+6 XP)"]));
      }
      wrap.appendChild(s4);
    }
    return wrap;
  }

  /* ---------- 777 독서챌린지 ---------- */
  function fmtMinSec(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }
  function lbElapsedMs() {
    var t = LasTimer;
    return t.accumulatedMs + (t.running && !t.paused ? Math.max(0, v4Now() - t.startedAt) : 0);
  }
  function lbRemainingSec() { return Math.max(0, LasTimer.goalSec - Math.floor(lbElapsedMs() / 1000)); }
  function lbTimerPaint() {
    if (typeof document === "undefined" || !document.getElementById) return;
    var clock = document.getElementById("lb777Clock");
    var fill = document.getElementById("lb777Fill");
    var status = document.getElementById("lb777Status");
    var t = LasTimer;
    var elapsed = Math.floor(lbElapsedMs() / 1000);
    var rem = lbRemainingSec();
    if (clock) clock.textContent = fmtMinSec(t.running ? rem : (t.accumulatedMs > 0 ? rem : t.goalSec));
    if (fill) fill.style.width = Math.min(100, Math.round((elapsed / t.goalSec) * 100)) + "%";
    if (status) status.textContent = t.running ? (t.paused ? "잠시 멈춤 — 계속을 누르면 이어서 읽어요." : "7분 읽는 중… 원리 편지 한 편을 소리 내어 읽어 보세요.") : (t.finished ? "오늘의 7분 읽기 완료!" : "시작을 누르면 7분 타이머가 돌아가요.");
  }
  function lbTimerStart() {
    var t = LasTimer;
    if (t.running) return;
    t.startedAt = v4Now();
    t.accumulatedMs = 0;
    t.running = true; t.paused = false; t.finished = false;
    lbTimerPaint();
    if (typeof setInterval === "function") {
      if (t.intervalId && typeof clearInterval === "function") clearInterval(t.intervalId);
      t.intervalId = setInterval(function () {
        if (lbRemainingSec() <= 0) { lbTimerFinish(true); return; }
        lbTimerPaint();
      }, 500);
    }
  }
  function lbTimerPauseToggle() {
    var t = LasTimer;
    if (!t.running) return;
    if (t.paused) { t.startedAt = v4Now(); t.paused = false; }
    else { t.accumulatedMs = lbElapsedMs(); t.paused = true; }
    lbTimerPaint();
  }
  function lbTimerStop() { lbTimerFinish(false); }
  function lbTimerFinish(auto, silent) {
    var t = LasTimer;
    if (!t.running) return null;
    t.accumulatedMs = lbElapsedMs();
    t.running = false; t.paused = false;
    if (t.intervalId && typeof clearInterval === "function") { clearInterval(t.intervalId); t.intervalId = null; }
    var sec = Math.floor(t.accumulatedMs / 1000);
    var saved = null;
    if (sec >= 60) {
      var mins = (auto && sec >= t.goalSec) ? 7 : Math.max(1, Math.round(sec / 60));
      saved = S.v4LasTimerAdd(mins, S.dateKey(), V4UI.lbLetterId || "");
      if (!silent) toast((auto || sec >= t.goalSec ? "7분 읽기 완료! " : mins + "분 읽기 기록! ") + "오늘 도장과 별을 받았어요.");
    } else if (!silent) toast("1분 이상 읽어야 기록돼요.");
    t.accumulatedMs = 0; t.finished = true;
    if (!silent && UI.view === "las777") render();
    return saved;
  }

  function viewLas777() {
    var L = V4X();
    var sum = S.v4LasSummary();
    var st = S.v4LasStreak();
    var board = L.stampBoard(S.dateKey(), S.addDays, S.v4LasStamps());
    var todayThought = S.v4LasThought(S.dateKey());
    var wrap = el("div", { class: "view ac-las777" });
    wrap.appendChild(acBack("라스북", "lasbook"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "7분 읽기 · 7일 연속 도장 · 7개 한 줄 생각" }),
      el("h1", { class: "ac-vtitle", text: "🔥 777 독서챌린지" }),
      el("p", { class: "ac-vsub", text: "하루 7분 읽기 타이머로 읽고, 7일 연속 도장을 모으고, 매일 한 줄 생각을 남겨요. 7일을 채우면 777 독서 배지가 열려요." })
    ]));

    var t = LasTimer;
    var clockText = fmtMinSec(t.running ? lbRemainingSec() : (t.accumulatedMs > 0 ? lbRemainingSec() : t.goalSec));
    var tCard = el("section", { class: "card lb-777timer", id: "lb777Timer" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "⏱️ 하루 7분 읽기 타이머" }), el("span", { class: "ac-sec-right", text: "오늘 " + sum.todayMin + "분 · 누적 " + sum.totalMin + "분" })]),
      el("p", { class: "lb-777clock", id: "lb777Clock", text: clockText }),
      el("div", { class: "lb-777bar" }, [el("span", { id: "lb777Fill", style: "width:" + Math.min(100, Math.round((lbElapsedMs() / 1000 / LasTimer.goalSec) * 100)) + "%" })]),
      el("p", { class: "ac-note", id: "lb777Status", text: t.running ? (t.paused ? "잠시 멈춤 — 계속을 누르면 이어서 읽어요." : "7분 읽는 중… 원리 편지 한 편을 소리 내어 읽어 보세요.") : (t.finished ? "오늘의 7분 읽기 완료!" : "시작을 누르면 7분 타이머가 돌아가요.") })
    ]);
    var tActs = el("div", { class: "cd-feature-acts" });
    if (t.running) {
      tActs.appendChild(el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lb777Pause", on: { click: function () { lbTimerPauseToggle(); render(); } } }, [t.paused ? "▶ 계속" : "⏸ 잠시 멈춤"]));
      tActs.appendChild(el("button", { class: "ac-ghost-btn", type: "button", id: "lb777Stop", on: { click: function () { lbTimerStop(); } } }, ["⏹ 읽기 마치고 기록"]));
    } else {
      tActs.appendChild(el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lb777Start", on: { click: function () { lbTimerStart(); render(); } } }, ["▶ 7분 읽기 시작"]));
    }
    tCard.appendChild(tActs);
    wrap.appendChild(tCard);

    var stampCard = el("section", { class: "card lb-stampcard", id: "lbStampBoard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "📅 7일 연속 도장판" }), el("span", { class: "ac-sec-right", id: "lb777Streak", text: (st.achieved ? "🏅 777 달성 · " : "") + "연속 " + st.count + "일 · 최고 " + st.best + "일" })])
    ]);
    var stamps = el("div", { class: "lb-stamps" });
    board.forEach(function (d, i) {
      stamps.appendChild(el("div", { class: "lb-stamp" + (d.stamped ? " is-on" : "") + (d.today ? " is-today" : ""), id: "lbStamp-" + i }, [
        el("span", { class: "lb-stamp-mark", text: d.stamped ? "✓" : "·" }),
        el("b", { text: d.today ? "오늘" : d.label })
      ]));
    });
    stampCard.appendChild(stamps);
    stampCard.appendChild(el("p", { class: "lb-777badge" + (st.achieved ? " is-on" : ""), id: "lb777Badge", text: st.achieved ? "🏅 777 독서챌린지 배지 달성! 7일 연속 도장을 모았어요." : "다음 목표: 7일 연속 도장 (지금 " + st.count + "일째)" }));
    wrap.appendChild(stampCard);

    var thCard = el("section", { class: "card lb-thoughtcard", id: "lbThoughtCard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "✍️ 오늘의 한 줄 생각" }), el("span", { class: "ac-sec-right", text: "저장 " + sum.thoughts + "개" })])
    ]);
    var tin = el("textarea", { class: "ac-textarea lb-thoughtin", id: "lbThoughtInput", rows: "2", placeholder: "오늘 원리 편지에서 가장 놀라웠던 점을 한 줄로 적어 보세요", on: { input: function (ev) { V4UI.lbThoughtDraft = ev.target.value; } } });
    tin.value = V4UI.lbThoughtDraft !== undefined && V4UI.lbThoughtDraft !== null ? V4UI.lbThoughtDraft : (todayThought ? todayThought.text : "");
    thCard.appendChild(tin);
    thCard.appendChild(el("div", { class: "cd-feature-acts" }, [
      el("button", {
        class: "ac-primary-btn ac-small", type: "button", id: "lbThoughtSave",
        on: {
          click: function () {
            var v = v4InputVal("lbThoughtInput");
            var r = S.v4LasThoughtSave(S.dateKey(), v !== null ? v : (V4UI.lbThoughtDraft || ""), V4UI.lbLetterId || "");
            if (!r) { toast("한 줄 생각을 먼저 써 보세요."); return; }
            V4UI.lbThoughtDraft = null;
            toast(r.first ? "한 줄 생각 저장! 오늘 도장 + 별" : "오늘의 한 줄 생각을 고쳤어요.");
            render();
          }
        }
      }, [todayThought ? "✎ 한 줄 생각 고치기" : "✍️ 한 줄 생각 저장"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "lb777ReadLetter", on: { click: openTodayLetter } }, ["💌 오늘의 원리 편지 읽기"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "lb777Print", on: { click: function () { go("lasPrint"); } } }, ["🖨 A4 탐구 활동지"])
    ]));
    thCard.appendChild(el("p", { class: "lb-thought-saved", id: "lbThoughtSaved", text: todayThought ? "오늘 저장: " + todayThought.text : "오늘은 아직 한 줄 생각을 쓰지 않았어요." }));
    var slots = el("div", { class: "lb-thoughtslots", id: "lbThoughtSlots" });
    board.forEach(function (d) {
      var th = S.v4LasThought(d.date);
      slots.appendChild(el("div", { class: "lb-thoughtrow" + (th ? " is-on" : "") }, [
        el("b", { class: "lb-thoughtdate", text: d.today ? "오늘" : d.label }),
        el("span", { text: th ? th.text : "—" })
      ]));
    });
    thCard.appendChild(slots);
    wrap.appendChild(thCard);
    return wrap;
  }

  /* ---------- A4 탐구 활동지 (1쪽) ---------- */
  function viewLasPrint() {
    var L = V4X();
    var letters = L.letters();
    var letter = L.letterById(V4UI.printLetter) || L.letterOfDay(S.dateKey()) || letters[0];
    if (!letter) return viewLasbook();
    var wrap = el("div", { class: "view ac-print ac-las-print" });
    wrap.appendChild(el("div", { class: "ac-nav ac-noprint" }, [
      el("button", { class: "ac-back", type: "button", id: "lbPrintBack", on: { click: function () { go("lasbook"); } } }, [icon("back", "ac-ico"), el("span", { text: "라스북" })]),
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lbDoPrint", on: { click: function () { if (global.print) global.print(); } } }, [icon("printer", "ac-ico"), "인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(el("p", { class: "ac-note ac-noprint", text: "A4 1쪽 탐구 활동지 — 원리 편지 요약 + 관찰/질문/원리/응용 빈칸 + 오늘의 한 줄 생각 + 777 체크박스를 담았어요. 아래에서 오늘 읽을 편지를 골라요." }));
    var sel = el("div", { class: "ac-chips ac-noprint lb-pickchips", id: "lbPrintPick" });
    letters.forEach(function (l) {
      sel.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (l.id === letter.id ? " is-active" : ""), type: "button", id: "lbPick-" + l.id,
        on: { click: function () { V4UI.printLetter = l.id; render(); } }
      }, [l.emoji + " " + l.no]));
    });
    wrap.appendChild(sel);

    var body = el("div", { class: "ac-pbody" });
    var b1 = el("div", { class: "ac-pblock" }, [el("p", { class: "ac-pblock-title", text: "1. 오늘의 원리 편지 요약" })]);
    b1.appendChild(el("p", { class: "lb-p-title", text: letter.emoji + " " + letter.ko.title }));
    b1.appendChild(el("p", { class: "lb-p-hook", text: letter.ko.hook }));
    b1.appendChild(el("p", { class: "lb-p-line", text: "주제: " + letter.category + " · 궁금증: " + letter.question }));
    body.appendChild(b1);

    var b2 = el("div", { class: "ac-pblock" }, [el("p", { class: "ac-pblock-title", text: "2. 관찰 → 질문 → 원리 → 응용 — 빈칸을 채워요" })]);
    [
      ["① 관찰", "눈으로 본 것, 들은 것, 궁금한 점", 2],
      ["② 질문 (왜 그럴까?)", "내가 만든 ‘왜?’ 질문", 1],
      ["③ 원리", "핵심 원리를 내 말로", 2],
      ["④ 응용", "생활·첨단기술에서 쓰이는 곳", 1]
    ].forEach(function (row) {
      b2.appendChild(el("div", { class: "lb-p-slot" }, [
        el("b", { class: "lb-p-slot-title", text: row[0] + " — " + row[1] }),
        printLine(row[2])
      ]));
    });
    body.appendChild(b2);

    var b3 = el("div", { class: "ac-pblock" }, [el("p", { class: "ac-pblock-title", text: "3. 오늘의 한 줄 생각" })]);
    b3.appendChild(el("p", { class: "lb-p-hint", text: "‘오늘 알게 된 가장 놀라운 점은 …’" }));
    b3.appendChild(printLine(2));
    body.appendChild(b3);

    var b4 = el("div", { class: "ac-pblock lb-p-777" }, [el("p", { class: "ac-pblock-title", text: "4. 777 독서챌린지 체크" })]);
    ["☐ 7분 읽기", "☐ 한 줄 생각", "☐ 원리 편지 1편", "☐ 4단계 생각 카드"].forEach(function (c) {
      b4.appendChild(el("span", { class: "lb-p-check", text: c }));
    });
    body.appendChild(b4);

    body.appendChild(el("div", { class: "lb-p-fold" }, [
      el("p", { class: "lb-p-fold-cut", text: "✂ 접는 선 — 아래 작은 글씨는 접어서 가린 뒤, 다 쓴 다음 펴서 확인하세요." }),
      el("p", { class: "lb-p-fold-ans", text: "핵심 원리: " + letter.principle + " / 응용: " + letter.applications.join(", ") })
    ]));

    wrap.appendChild(paper("탐구 활동지 — 하루 3분 원리 편지", S.dateKey() + " · " + letter.category + " · " + letter.ko.title, body));
    return wrap;
  }

  /* ============================================================
   *  ② 구몬식(스마트구몬N) 100% 주관식·손글씨 풀이 팩
   * ============================================================ */
  function openGumonPrint(setId) {
    var id = setId || (V4UI.gumon && V4UI.gumon.setId) || (V4X().sets()[0] && V4X().sets()[0].id);
    V4UI.printSet = id;
    go("gumonPrint");
  }
  function startGumon(setId) {
    var set = V4X().setById(setId);
    if (!set) return;
    V4UI.gumon = {
      setId: set.id, items: V4X().setItems(set), idx: 0, input: "", judged: null, fixMode: false, fixedOk: false, fixInput: "",
      firstWrong: 0, corrected: 0, fixTries: 0, fixedIds: [], hint: false, strokes: [], replay: false, replayFrame: 0,
      penW: 4, eraser: false, done: false, score: 0, coach: null
    };
    go("gumonRun");
  }
  function viewGumon() {
    var L = V4X();
    var wrap = el("div", { class: "view ac-gumon" });
    wrap.appendChild(acBack("홈", "home"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "GUMON · 100% 주관식·손글씨 풀이 팩" }),
      el("h1", { class: "ac-vtitle", text: "✍️ 구몬식 주관식·손글씨 풀이 팩" }),
      el("p", { class: "ac-vsub", text: "객관식 보기 없이 직접 숫자·낱말을 쓰거나 손글씨 캔버스에 풀이 과정을 남겨요. 쉬운 A면(기초)에서 B면(응용)으로 올라가고, 틀린 문제는 그 자리에서 다시 고쳐야 세트가 완료돼요." })
    ]));
    var sets = L.sets();
    var totalItems = 0;
    sets.forEach(function (s) { totalItems += s.a.items.length + s.b.items.length; });
    var doneCount = S.v4GumonDoneCount();
    wrap.appendChild(el("section", { class: "card cd-summary", id: "gmSummary" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("✍️", doneCount + " / " + sets.length, "완료 세트"),
        cdStat("📝", totalItems + "문항", "100% 주관식 · 보기 없음"),
        cdStat("⏪", "타임랩스", "손글씨 풀이 다시보기")
      ])
    ]));
    var subs = [];
    sets.forEach(function (s) { if (subs.indexOf(s.subject) < 0) subs.push(s.subject); });
    var chips = el("div", { class: "ac-chips" });
    chips.appendChild(el("button", { class: "ac-chip ac-chip-sm" + (V4UI.gumonSubject === "all" ? " is-active" : ""), type: "button", id: "gmSub-all", on: { click: function () { V4UI.gumonSubject = "all"; render(); } } }, ["✨ 전체"]));
    subs.forEach(function (sid) {
      var so = subjectOf(sid);
      chips.appendChild(el("button", { class: "ac-chip ac-chip-sm" + (V4UI.gumonSubject === sid ? " is-active" : ""), type: "button", id: "gmSub-" + sid, on: { click: function () { V4UI.gumonSubject = sid; render(); } } }, [so.emoji + " " + so.name]));
    });
    wrap.appendChild(chips);
    var list = el("div", { class: "ac-list" });
    sets.filter(function (s) { return V4UI.gumonSubject === "all" || s.subject === V4UI.gumonSubject; }).forEach(function (s) {
      var rec = S.v4GumonGet(s.id);
      var so = subjectOf(s.subject);
      list.appendChild(el("button", {
        class: "cd-row" + (rec.done ? " is-done" : ""), type: "button", id: "gmSet-" + s.id,
        on: { click: function () { startGumon(s.id); } }
      }, [
        el("span", { class: "cd-row-emoji", text: so.emoji }),
        el("div", { class: "cd-row-copy" }, [
          el("b", { text: so.name + " · " + s.title }),
          el("span", { text: s.desc + " · A면 " + s.a.items.length + " + B면 " + s.b.items.length + "문항" + (rec.done ? " · 최고 " + rec.best + "점" : "") })
        ]),
        el("span", { class: "cd-score-badge" + (rec.done ? "" : " is-none"), text: rec.done ? rec.best + "점" : "→" })
      ]));
    });
    wrap.appendChild(list);
    wrap.appendChild(el("div", { class: "cd-feature-acts" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "gmToPrint", on: { click: function () { openGumonPrint(); } } }, ["🖨 보기 없는 A4 주관식 학습지"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "gmTodaySet", on: { click: function () { var ss = L.sets(); if (ss.length) startGumon(ss[0].id); } } }, ["✍️ 첫 세트부터 시작"])
    ]));
    return wrap;
  }

  /* ---------- 손글씨 캔버스 + 타임랩스 다시보기 ---------- */
  function gmSizeCanvas(cv) {
    if (!cv || typeof cv.getContext !== "function") return null;
    var rect = cv.getBoundingClientRect ? cv.getBoundingClientRect() : null;
    var w = rect && rect.width ? Math.round(rect.width) : (cv.width || 340);
    var h = rect && rect.height ? Math.round(rect.height) : (cv.height || 150);
    w = Math.max(200, w); h = Math.max(90, h);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var ctx = null;
    try { ctx = cv.getContext("2d"); } catch (e) { return null; }
    return ctx ? { ctx: ctx, w: w, h: h } : null;
  }
  function gmPaintAll(uptoMs) {
    if (typeof document === "undefined" || !document.getElementById) return;
    var cv = document.getElementById("gmCanvas");
    if (!cv) return;
    var info = gmSizeCanvas(cv);
    if (!info) return;
    var g = V4UI.gumon;
    if (!g) return;
    var ctx = info.ctx;
    ctx.clearRect(0, 0, info.w, info.h);
    var strokes = g.strokes || [];
    var t0 = strokes.length && strokes[0].points.length ? strokes[0].points[0].t : 0;
    strokes.forEach(function (s) {
      var pts = s.points.filter(function (p) { return uptoMs === null || uptoMs === undefined || (p.t - t0) <= uptoMs; });
      if (!pts.length) return;
      ctx.save();
      ctx.globalCompositeOperation = s.erase ? "destination-out" : "source-over";
      ctx.strokeStyle = "#1d4ed8";
      ctx.fillStyle = "#1d4ed8";
      ctx.lineWidth = s.w || 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, Math.max(1, (s.w || 4) / 2), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
      ctx.restore();
    });
    var cnt = document.getElementById("gmStrokeCount");
    if (cnt) cnt.textContent = strokes.length + "획";
  }
  function gmAttachCanvas(cv) {
    if (!cv || !cv.addEventListener) return;
    var drawing = false;
    var cur = null;
    function posOf(ev) {
      var r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : { left: 0, top: 0 };
      return { x: Math.round((ev.clientX || 0) - r.left), y: Math.round((ev.clientY || 0) - r.top), t: v4Now() };
    }
    function down(ev) {
      var g = V4UI.gumon;
      if (!g || g.replay) return;
      if (ev.preventDefault) ev.preventDefault();
      gmSizeCanvas(cv);
      drawing = true;
      cur = { w: g.penW || 4, erase: !!g.eraser, points: [posOf(ev)] };
      g.strokes.push(cur);
      gmPaintAll(null);
    }
    function move(ev) {
      var g = V4UI.gumon;
      if (!drawing || !cur || !g || g.replay) return;
      if (ev.preventDefault) ev.preventDefault();
      var p = posOf(ev);
      var last = cur.points[cur.points.length - 1];
      if (Math.abs(p.x - last.x) + Math.abs(p.y - last.y) < 1) return;
      cur.points.push(p);
      var info = gmSizeCanvas(cv);
      if (!info) return;
      var ctx = info.ctx;
      ctx.save();
      ctx.globalCompositeOperation = cur.erase ? "destination-out" : "source-over";
      ctx.strokeStyle = "#1d4ed8";
      ctx.lineWidth = cur.w;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
    }
    function up() { drawing = false; cur = null; }
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointerleave", up);
    cv.addEventListener("pointercancel", up);
  }
  function gmReplay() {
    var g = V4UI.gumon;
    if (!g || !g.strokes.length || g.replay) { if (g && !g.strokes.length) toast("먼저 캔버스에 손글씨를 써 보세요."); return; }
    if (typeof document === "undefined" || !document.getElementById) return;
    var cv = document.getElementById("gmCanvas");
    if (!cv || typeof cv.getContext !== "function") return;
    var strokes = g.strokes;
    var t0 = strokes[0].points[0].t, tEnd = 0;
    strokes.forEach(function (s) { s.points.forEach(function (p) { if (p.t > tEnd) tEnd = p.t; }); });
    var span = Math.max(400, tEnd - t0);
    var speed = 8;
    var dur = Math.max(300, Math.min(4000, Math.round(span / speed)));
    g.replay = true;
    g.replaySpeed = speed;
    var label = document.getElementById("gmReplayLabel");
    if (label) label.textContent = "⏪ 타임랩스 다시보기 재생 중… (" + g.strokes.length + "획)";
    var start = v4Now();
    var raf = (typeof global.requestAnimationFrame === "function") ? global.requestAnimationFrame : function (fn) { return setTimeout(fn, 16); };
    function step() {
      var gg = V4UI.gumon;
      if (!gg || !gg.replay) { gmPaintAll(null); return; }
      var elMs = v4Now() - start;
      var ratio = Math.min(1, elMs / dur);
      gmPaintAll(ratio * span * speed);
      if (ratio < 1) raf(step);
      else {
        gg.replay = false;
        gg.replayFrame = (gg.replayFrame || 0) + 1;
        gmPaintAll(null);
        var lab = document.getElementById("gmReplayLabel");
        if (lab) lab.textContent = "⏪ 풀이과정 타임랩스 " + gg.replayFrame + "회 다시보기 완료 (" + gg.strokes.length + "획)";
        var cnt = document.getElementById("gmStrokeCount");
        if (cnt) cnt.textContent = gg.strokes.length + "획";
      }
    }
    raf(step);
  }

  /* ---------- 구몬식 풀이 흐름 ---------- */
  function gmReadInput(id, fallback) {
    var v = v4InputVal(id);
    return v !== null ? v : (fallback || "");
  }
  function gmSubmit() {
    var g = V4UI.gumon;
    if (!g || g.judged !== null || g.done) return;
    var entry = g.items[g.idx];
    var raw = gmReadInput("gmAnswer", g.input);
    g.input = raw;
    if (!String(raw).trim()) { toast("답을 먼저 쓰세요. 손글씨 캔버스에 써도 좋아요."); return; }
    if (V4X().gradeItem(entry.item, raw)) {
      g.judged = true;
      S.addXp(3);
      toast("정답! +3 XP");
    } else {
      g.judged = false; g.fixMode = true; g.firstWrong += 1; g.hint = true; g.fixTries = 0; g.fixInput = "";
      if (g.fixedIds.indexOf(g.idx) < 0) g.fixedIds.push(g.idx);
    }
    render();
    gmPaintAll(null);
  }
  function gmFixSubmit() {
    var g = V4UI.gumon;
    if (!g || g.judged !== false || !g.fixMode || g.done) return;
    var entry = g.items[g.idx];
    var raw = gmReadInput("gmFixInput", g.fixInput);
    g.fixInput = raw;
    if (!String(raw).trim()) { toast("정답을 다시 써 보세요."); return; }
    if (V4X().gradeItem(entry.item, raw)) {
      g.judged = true; g.fixMode = false; g.fixedOk = true; g.corrected += 1;
      S.addXp(2);
      toast("고쳤어요! +2 XP");
    } else {
      g.fixTries += 1; g.hint = true;
      toast("아직 달라요. 힌트를 다시 보고 써 보세요.");
    }
    render();
    gmPaintAll(null);
  }
  function gmNext() {
    var g = V4UI.gumon;
    if (!g || g.judged === null || g.done) return;
    if (g.idx + 1 >= g.items.length) { gmFinish(); return; }
    g.idx += 1; g.judged = null; g.fixMode = false; g.fixedOk = false; g.input = ""; g.fixInput = "";
    g.hint = false; g.fixTries = 0; g.strokes = []; g.replay = false;
    render();
  }
  function gmFinish() {
    var g = V4UI.gumon;
    if (!g || g.done) return;
    var total = g.items.length;
    var score = total ? Math.round(((total - g.firstWrong) / total) * 100) : 0;
    g.done = true; g.score = score;
    var res = { score: score, total: total, corrected: g.corrected, firstWrong: g.firstWrong, done: true };
    S.v4GumonSave(g.setId, res);
    var set = V4X().setById(g.setId);
    g.coach = V4X().coachFor(res, set ? set.subject : "");
    toast("세트 완료! " + score + "점 — " + g.coach.line);
    render();
  }

  function viewGumonRun() {
    var L = V4X();
    var g = V4UI.gumon;
    if (!g) return viewGumon();
    var set = L.setById(g.setId);
    if (!set) return viewGumon();
    var so = subjectOf(set.subject);
    var wrap = el("div", { class: "view ac-gumonrun" });

    if (g.done) {
      wrap.appendChild(acBack("구몬식 주관식", "gumon"));
      var c = g.coach || L.coachFor({ score: g.score, total: g.items.length, corrected: g.corrected, firstWrong: g.firstWrong }, set.subject);
      var coach = el("section", { class: "card gm-coach", id: "gmCoach" }, [
        el("p", { class: "ac-kicker", text: "🗣️ 데일리 코치 한 마디" }),
        el("h1", { class: "ac-vtitle", text: so.emoji + " " + set.title + " 완료!" }),
        el("p", { class: "gm-coach-line", id: "gmCoachLine", text: c.line }),
        el("div", { class: "cd-sumgrid", id: "gmCoachStats" }, [
          cdStat("🎯", g.score + "점", "첫 도전 정답률"),
          cdStat("🔁", g.corrected + "문항", "즉시 정정"),
          cdStat("✍️", String(g.strokes ? g.strokes.length : 0), "마지막 문제 획")
        ])
      ]);
      if (g.fixedIds && g.fixedIds.length) {
        var rev = el("div", { class: "gm-fixedlist", id: "gmFixedList" }, [el("p", { class: "cd-label", text: "🔁 오늘 바로 고친 문항" })]);
        g.fixedIds.forEach(function (idx) {
          var it = g.items[idx] && g.items[idx].item;
          if (!it) return;
          rev.appendChild(el("p", { class: "gm-fixedrow", text: "Q" + (idx + 1) + ". " + it.q + " → " + it.answer }));
        });
        coach.appendChild(rev);
      }
      coach.appendChild(el("div", { class: "cd-feature-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "gmToPrint", on: { click: function () { openGumonPrint(set.id); } } }, ["🖨 보기 없는 A4 주관식 학습지"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "gmAgain", on: { click: function () { startGumon(set.id); } } }, ["🔁 이 세트 다시 풀기"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "gmToList", on: { click: function () { go("gumon"); } } }, ["다른 세트 보기"])
      ]));
      wrap.appendChild(coach);
      return wrap;
    }

    var entry = g.items[g.idx];
    var item = entry.item;
    wrap.appendChild(acBack("구몬식 주관식", "gumon"));
    wrap.appendChild(el("div", { class: "ac-quiz-top" }, [
      el("span", { class: "ac-quiz-count", text: so.emoji + " " + set.title + " · " + entry.sideTitle }),
      el("span", { class: "ac-quiz-score", id: "gmProgress", text: (g.idx + 1) + " / " + g.items.length + " · 정정 " + g.corrected })
    ]));
    wrap.appendChild(bar(pct(g.idx, g.items.length), "ac-blue"));

    var card = el("section", { class: "card gm-qcard", id: "gmQCard" }, [
      el("div", { class: "ac-qtags" }, [
        el("span", { class: "ac-tag ac-tag-subject", text: so.emoji + " " + so.name }),
        el("span", { class: "ac-tag", text: entry.sideTitle }),
        el("span", { class: "ac-tag", text: "100% 주관식 · 보기 없음" })
      ]),
      el("p", { class: "ac-q gm-q", id: "gmQText", text: item.q }),
      el("div", { class: "cd-feature-acts" }, [
        el("button", { class: "ac-mini-btn", type: "button", id: "gmHint", on: { click: function () { g.hint = !g.hint; render(); gmPaintAll(null); } } }, [g.hint ? "💡 힌트 숨기기" : "💡 힌트 보기"])
      ])
    ]);
    if (g.hint) card.appendChild(el("p", { class: "cd-misshint", id: "gmHintText", text: "💡 " + item.hint }));
    wrap.appendChild(card);

    var cwrap = el("section", { class: "card gm-canvas-card", id: "gmCanvasCard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "✍️ 손글씨 풀이 캔버스" }),
        el("span", { class: "ac-sec-right", id: "gmStrokeCount", text: (g.strokes || []).length + "획" })
      ]),
      el("p", { class: "ac-note", text: "터치·마우스로 풀이 과정을 직접 써 보세요. 지우개·되돌리기·펜 굵기를 고르고, ‘풀이 과정 다시보기’로 내가 쓴 순서를 타임랩스로 볼 수 있어요." })
    ]);
    var canvas = el("canvas", { class: "gm-canvas", id: "gmCanvas", "aria-label": "손글씨 풀이 캔버스" });
    cwrap.appendChild(canvas);
    cwrap.appendChild(el("div", { class: "gm-tools" }, [
      el("button", { class: "gm-tool" + (g.penW === 2 && !g.eraser ? " is-active" : ""), type: "button", id: "gmPenThin", on: { click: function () { g.penW = 2; g.eraser = false; render(); gmPaintAll(null); } } }, ["얇게"]),
      el("button", { class: "gm-tool" + (g.penW === 4 && !g.eraser ? " is-active" : ""), type: "button", id: "gmPenMed", on: { click: function () { g.penW = 4; g.eraser = false; render(); gmPaintAll(null); } } }, ["보통"]),
      el("button", { class: "gm-tool" + (g.penW === 7 && !g.eraser ? " is-active" : ""), type: "button", id: "gmPenThick", on: { click: function () { g.penW = 7; g.eraser = false; render(); gmPaintAll(null); } } }, ["굵게"]),
      el("button", { class: "gm-tool" + (g.eraser ? " is-active" : ""), type: "button", id: "gmEraser", on: { click: function () { g.eraser = !g.eraser; render(); gmPaintAll(null); } } }, ["🧽 지우개"]),
      el("button", { class: "gm-tool", type: "button", id: "gmUndo", on: { click: function () { if (g.strokes.length) g.strokes.pop(); render(); gmPaintAll(null); } } }, ["↶ 되돌리기"]),
      el("button", { class: "gm-tool", type: "button", id: "gmClear", on: { click: function () { g.strokes = []; render(); gmPaintAll(null); } } }, ["🗑 전체 지우기"]),
      el("button", { class: "gm-tool gm-tool-play", type: "button", id: "gmReplay", on: { click: gmReplay } }, ["⏪ 풀이 과정 다시보기"])
    ]));
    cwrap.appendChild(el("p", { class: "gm-replaylabel", id: "gmReplayLabel", text: g.replay ? "⏪ 타임랩스 다시보기 재생 중…" : (g.replayFrame ? "⏪ 풀이 과정 타임랩스 " + g.replayFrame + "회 다시보기 완료" : "손글씨를 쓴 뒤 눌러 보세요.") }));
    wrap.appendChild(cwrap);
    gmAttachCanvas(canvas);

    var ansCard = el("section", { class: "card gm-anscard", id: "gmAnsCard" });
    if (g.judged === null) {
      ansCard.appendChild(el("label", { class: "cd-label", text: "✏️ 답 쓰기" }));
      var ai = el("input", { class: "ac-input gm-input", type: "text", id: "gmAnswer", placeholder: "답을 직접 쓰세요 (보기 없음)", autocomplete: "off", on: { input: function (ev) { g.input = ev.target.value; } } });
      ai.value = g.input || "";
      ansCard.appendChild(ai);
      ansCard.appendChild(el("button", { class: "ac-primary-btn ac-wide", type: "button", id: "gmSubmit", on: { click: gmSubmit } }, ["채점하기"]));
    } else if (g.judged === false) {
      ansCard.appendChild(el("div", { class: "ac-verdict is-bad", id: "gmVerdict" }, [
        el("b", { text: "아쉬워요! 바로 고쳐 볼까요?" }),
        el("span", { text: "틀린 문제는 그 자리에서 다시 고쳐야 세트가 끝나요." })
      ]));
      ansCard.appendChild(el("label", { class: "cd-label", text: "🔁 즉시 정정 — 정답을 다시 써 보세요" }));
      var fi = el("input", { class: "ac-input gm-input", type: "text", id: "gmFixInput", placeholder: "정답을 다시 쓰세요", autocomplete: "off", on: { input: function (ev) { g.fixInput = ev.target.value; } } });
      fi.value = g.fixInput || "";
      ansCard.appendChild(fi);
      ansCard.appendChild(el("button", { class: "ac-primary-btn ac-wide", type: "button", id: "gmFixSubmit", on: { click: gmFixSubmit } }, ["다시 도전!"]));
      ansCard.appendChild(el("p", { class: "ac-note", id: "gmFixMsg", text: g.fixTries ? "아직 달라요. 힌트를 다시 보고 한 번 더 써 보세요. (시도 " + g.fixTries + "회)" : "힌트를 보고 다시 써 보세요." }));
    } else {
      ansCard.appendChild(el("div", { class: "ac-verdict is-good", id: "gmVerdict" }, [
        el("b", { text: g.fixedOk ? "고쳤어요! 정답이에요." : "정답이에요!" }),
        el("span", { text: "내 답: " + (g.fixedOk ? (g.input + " → " + g.fixInput) : g.input) })
      ]));
      if (g.fixedOk) ansCard.appendChild(el("p", { class: "gm-fixed", id: "gmFixed", text: "✓ 오답을 바로 고쳤어요 (지금까지 " + g.corrected + "문항 정정)" }));
      ansCard.appendChild(el("p", { class: "gm-why", id: "gmWhy", text: "💡 " + item.why }));
      ansCard.appendChild(el("button", { class: "ac-primary-btn ac-wide", type: "button", id: "gmNext", on: { click: gmNext } }, [g.idx + 1 >= g.items.length ? "세트 완료 — 코치 한 마디 보기" : "다음 문제"]));
    }
    wrap.appendChild(ansCard);
    return wrap;
  }

  /* ---------- 구몬식 A4 주관식 드릴 학습지 ---------- */
  function viewGumonPrint() {
    var L = V4X();
    var sets = L.sets();
    var set = L.setById(V4UI.printSet) || (V4UI.gumon && L.setById(V4UI.gumon.setId)) || sets[0];
    if (!set) return viewGumon();
    V4UI.printSet = set.id;
    var so = subjectOf(set.subject);
    var wrap = el("div", { class: "view ac-print ac-gm-print" });
    wrap.appendChild(el("div", { class: "ac-nav ac-noprint" }, [
      el("button", { class: "ac-back", type: "button", id: "gmPrintBack", on: { click: function () { go("gumon"); } } }, [icon("back", "ac-ico"), el("span", { text: "구몬식 주관식" })]),
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "gmDoPrint", on: { click: function () { if (global.print) global.print(); } } }, [icon("printer", "ac-ico"), "인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(el("p", { class: "ac-note ac-noprint", text: "보기 없는 A4 주관식 드릴 학습지 — 한 세트(A면 기초 → B면 응용)를 한 장에 담았어요. 맨 아래 작은 정답은 접는 선을 따라 접어 가릴 수 있어요." }));
    var sel = el("div", { class: "ac-chips ac-noprint", id: "gmPrintPick" });
    sets.forEach(function (s) {
      sel.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (s.id === set.id ? " is-active" : ""), type: "button", id: "gmPick-" + s.id,
        on: { click: function () { V4UI.printSet = s.id; render(); } }
      }, [subjectOf(s.subject).emoji + " " + s.title]));
    });
    wrap.appendChild(sel);

    var body = el("div", { class: "ac-pbody" });
    ["a", "b"].forEach(function (side) {
      var sideObj = set[side];
      var block = el("div", { class: "ac-pblock" }, [el("p", { class: "ac-pblock-title", text: sideObj.title + " — 보기 없이 직접 쓰기" })]);
      var grid = el("div", { class: "ac-p2col gm-pgrid" });
      sideObj.items.forEach(function (it, i) {
        grid.appendChild(el("div", { class: "ac-pq gm-pq" }, [
          el("div", { class: "ac-pq-head" }, [
            el("span", { class: "ac-pq-no", text: (side === "a" ? "A" : "B") + (i + 1) }),
            el("span", { class: "ac-pq-tag", text: so.name + " · " + sideObj.title })
          ]),
          el("p", { class: "ac-pq-text", text: it.q }),
          printLine(2)
        ]));
      });
      block.appendChild(grid);
      body.appendChild(block);
    });
    var ansLines = [];
    ["a", "b"].forEach(function (side) {
      set[side].items.forEach(function (it, i) { ansLines.push((side === "a" ? "A" : "B") + (i + 1) + ". " + it.answer); });
    });
    body.appendChild(el("div", { class: "ac-pblock gm-pfold" }, [
      el("p", { class: "ac-pblock-title", text: "✂ 작은 정답 접어보기 — 접는 선을 따라 접어 가린 뒤, 다 푼 뒤 펴서 확인" }),
      el("p", { class: "gm-pfold-ans", id: "gmFoldAns", text: ansLines.join("   ") })
    ]));
    wrap.appendChild(paper("구몬식 주관식 드릴 학습지 — 보기 없음", S.dateKey() + " · " + so.name + " · " + set.title + " · A면 기초 → B면 응용", body));
    return wrap;
  }

  /* ============================================================
   *  ③ 온리원 라이브 2026 — 말뼈사전 & 메타인지 핀셋 코치
   * ============================================================ */
  function openWordbook(subject, selectedId, query) {
    V4UI.wb = { subject: subject || "all", query: query || "", selected: selectedId || null };
    if (selectedId) S.v4WordViewed(selectedId);
    go("wordbook");
  }
  function wbFillList(host) {
    if (!host) return;
    clear(host);
    var list = V4X().filterWords(V4UI.wb.subject, V4UI.wb.query);
    if (!list.length) {
      host.appendChild(el("p", { class: "ac-note", id: "wbEmpty", text: "검색 결과가 없어요. 다른 낱말이나 과목으로 찾아보세요." }));
      return;
    }
    list.forEach(function (e) {
      var so = subjectOf(e.subject);
      host.appendChild(el("button", {
        class: "cd-row wb-row" + (V4UI.wb.selected === e.id ? " is-done" : ""), type: "button", id: "wbRow-" + e.id,
        on: { click: function () { V4UI.wb.selected = e.id; S.v4WordViewed(e.id); render(); } }
      }, [
        el("span", { class: "cd-row-emoji", text: so.emoji }),
        el("div", { class: "cd-row-copy" }, [
          el("b", { text: e.word + (e.hanja ? " (" + e.hanja + ")" : "") }),
          el("span", { text: so.name + " · " + e.meaning })
        ]),
        icon("chevron", "ac-chev")
      ]));
    });
  }
  function wbRefreshList() {
    if (typeof document === "undefined" || !document.getElementById) return;
    var host = document.getElementById("wbList");
    if (!host) return;
    wbFillList(host);
    var cnt = document.getElementById("wbCount");
    if (cnt) cnt.textContent = V4X().filterWords(V4UI.wb.subject, V4UI.wb.query).length + " / " + V4X().entries().length + "개";
  }
  function wbDetailCard(e) {
    var so = subjectOf(e.subject);
    var card = el("section", { class: "card wb-detail", id: "wbDetail" });
    card.appendChild(el("div", { class: "wb-detail-top" }, [
      el("div", {}, [
        el("p", { class: "ac-kicker", text: so.emoji + " " + so.name + " · 말뼈사전" }),
        el("h2", { class: "wb-word", id: "wbDetailWord", text: e.word }),
        e.hanja ? el("p", { class: "wb-hanja", text: e.hanja }) : null,
        e.parts && e.parts.length ? el("p", { class: "wb-roots", text: e.parts.map(function (p) { return p[0] + "(" + p[1] + ")"; }).join(" + ") }) : el("p", { class: "wb-roots", text: "순우리말" })
      ]),
      el("button", { class: "ac-mini-btn", type: "button", id: "wbSpeak", on: { click: function () { var ok = v4Speak(e.word + ". " + (e.hanja ? e.hanja + ". " : "") + e.meaning + " 예: " + e.example, "ko"); if (!ok) toast("이 기기에서는 소리 듣기를 지원하지 않아요."); } } }, [icon("speaker", "ac-ico"), "뜻 듣기"])
    ]));
    card.appendChild(el("p", { class: "wb-meaning", id: "wbMeaning", text: e.meaning }));
    if (e.parts && e.parts.length) {
      card.appendChild(el("p", { class: "cd-label", text: "🦴 한자 뼈대 — 글자 하나씩 풀어 보기" }));
      var parts = el("div", { class: "wb-parts", id: "wbParts" });
      e.parts.forEach(function (p) {
        parts.appendChild(el("div", { class: "wb-part" }, [
          el("b", { class: "wb-part-ch", text: p[0] }),
          el("div", { class: "wb-part-copy" }, [el("span", { class: "wb-part-name", text: p[1] }), el("span", { class: "wb-part-hint", text: p[2] })])
        ]));
      });
      card.appendChild(parts);
    }
    card.appendChild(el("p", { class: "wb-hint", id: "wbHint", text: "💡 부수·원리 힌트: " + e.hint }));
    card.appendChild(el("p", { class: "wb-example", id: "wbExample", text: "예문: " + e.example }));
    card.appendChild(el("div", { class: "cd-feature-acts" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "wbQuiz", on: { click: function () {
        var items = V4X().wordQuizItems(e, POOL, 5);
        S.v4WordViewed(e.id);
        if (!items.length) { toast("관련 문제를 찾지 못했어요."); return; }
        startQuiz(shuffle(items), e.word + " 관련 문제", "practice");
      } } }, ["✏️ 관련 문제 풀기"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "wbClose", on: { click: function () { V4UI.wb.selected = null; render(); } } }, ["닫기"])
    ]));
    return card;
  }
  function viewWordbook() {
    var L = V4X();
    var w = V4UI.wb;
    var wrap = el("div", { class: "view ac-wordbook" });
    wrap.appendChild(acBack("온리원 2종", "ongri"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "말뼈사전 · 교과 핵심 어휘·한자어" }),
      el("h1", { class: "ac-vtitle", text: "📖 말뼈사전" }),
      el("p", { class: "ac-vsub", text: "국어·수학·과학·사회·한국사 교과서에 자주 나오는 핵심 어휘와 한자어의 뼈대(뜻·한자·부수·원리·예문)를 찾아보고, 뜻을 듣고, 관련 문제로 바로 이어 가요." })
    ]));
    var sel = w.selected ? L.entryById(w.selected) : null;
    if (sel) wrap.appendChild(wbDetailCard(sel));
    var sbox = el("div", { class: "wb-searchrow" }, [
      el("input", { class: "ac-input wb-search", type: "search", id: "wbSearch", placeholder: "낱말·한자·뜻으로 검색 (예: 분수, 分數, 원리)", on: { input: function (ev) { V4UI.wb.query = ev.target.value; wbRefreshList(); } } })
    ]);
    sbox.firstChild.value = w.query || "";
    wrap.appendChild(sbox);
    var chips = el("div", { class: "ac-chips", id: "wbChips" });
    [{ id: "all", name: "전체", emoji: "✨" }].concat(mainSubjects()).forEach(function (s) {
      chips.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (w.subject === s.id ? " is-active" : ""), type: "button", id: "wbSub-" + s.id,
        on: { click: function () { V4UI.wb.subject = s.id; V4UI.wb.selected = null; render(); } }
      }, [(s.emoji || "✨") + " " + s.name]));
    });
    wrap.appendChild(chips);
    var listNow = L.filterWords(w.subject, w.query);
    wrap.appendChild(el("p", { class: "wb-count", id: "wbCount", text: listNow.length + " / " + L.entries().length + "개" }));
    var host = el("div", { class: "ac-list wb-list", id: "wbList" });
    wbFillList(host);
    wrap.appendChild(host);
    return wrap;
  }

  function viewOngri() {
    var L = V4X();
    var wrap = el("div", { class: "view ac-ongri" });
    wrap.appendChild(acBack("홈", "home"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "ONLYONE LIVE 2026 개편 · 신규 2종" }),
      el("h1", { class: "ac-vtitle", text: "🧠 온리원 라이브 2026 신규 2종" }),
      el("p", { class: "ac-vsub", text: "교과 핵심 어휘를 뼈대까지 풀어 보는 말뼈사전과, 오답이 나오면 ‘실수’와 ‘진짜 모름’을 갈라 맞춤 복습 처방을 주는 메타인지 핀셋 코치." })
    ]));
    var ws = S.v4MetaStats();
    wrap.appendChild(el("section", { class: "card cd-summary", id: "ogSummary" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("📖", L.entries().length + "개", "말뼈사전 어휘·한자어"),
        cdStat("🎯", ws.total + "건", "핀셋 분류한 오답"),
        cdStat("❓", ws.unknownRate + "%", "진짜 모름 비율")
      ])
    ]));
    var c1 = el("section", { class: "card cd-feature", id: "ogWordCard" }, [
      el("div", { class: "cd-feature-head" }, [
        el("span", { class: "cd-feature-emoji", text: "📖" }),
        el("div", { class: "cd-feature-copy" }, [el("b", { class: "cd-feature-title", text: "말뼈사전 — 교과 핵심 어휘·한자어" }), el("span", { class: "cd-feature-stat", text: "국어·수학·과학·사회·한국사 " + L.entries().length + "개 · 검색·과목 필터·뜻 듣기·부수 힌트" })])
      ]),
      el("p", { class: "ac-note", text: "‘분수(分數)’, ‘겹눈’, ‘훈민정음(訓民正音)’처럼 교과서에 나오는 낱말을 한자 뼈대와 부수·원리 힌트, 예문까지 한 화면에서 확인해요. 퀴즈·단원 화면의 어휘 칩을 누르면 바로 이 사전으로 이어집니다." }),
      el("div", { class: "cd-feature-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "ogWordbook", on: { click: function () { openWordbook("all", null, ""); } } }, ["📖 말뼈사전 열기"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "ogWordKor", on: { click: function () { openWordbook("kor", null, ""); } } }, ["📖 국어 어휘"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "ogWordMath", on: { click: function () { openWordbook("math", null, ""); } } }, ["📖 수학 어휘"])
      ])
    ]);
    wrap.appendChild(c1);
    var c2 = el("section", { class: "card cd-feature", id: "ogMetaCard" }, [
      el("div", { class: "cd-feature-head" }, [
        el("span", { class: "cd-feature-emoji", text: "🎯" }),
        el("div", { class: "cd-feature-copy" }, [el("b", { class: "cd-feature-title", text: "메타인지 ‘실수 vs 진짜 모름’ 핀셋 코치" }), el("span", { class: "cd-feature-stat", text: "분류 " + ws.total + "건 · 실수 " + ws.slip + " · 진짜 모름 " + ws.unknown + " · 약점 우선순위" })])
      ]),
      el("p", { class: "ac-note", text: "오답이 나오면 오답노트로 보내기 전에 [계산·읽기 실수였어요] / [개념을 진짜 몰랐어요] 중 하나를 고르게 해요. 실수는 집중력·체크리스트 팁으로, 진짜 모름은 개념 카드·개뼈노트·약점 클리닉으로 이어 주지요." }),
      el("div", { class: "cd-feature-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "ogMeta", on: { click: function () { go("meta"); } } }, ["🎯 핀셋 코치 열기"])
      ])
    ]);
    wrap.appendChild(c2);
    return wrap;
  }

  /* ---------- 메타인지 핀셋 코치 ---------- */
  function recordMeta(it, type) {
    if (!it) return;
    var sp = null;
    SPOTS.forEach(function (s) { if (!sp && s.items && s.items.indexOf(it.id) >= 0) sp = s; });
    S.v4MetaAdd({ itemId: it.id, subject: it.subject, unit: it.unit, unitTitle: it.unitTitle || it.unit, spotId: sp ? sp.id : "", type: type });
    toast(type === "slip" ? "✏️ 계산·읽기 실수로 기록했어요." : "❓ 진짜 모름으로 기록했어요. 개념·약점 클리닉으로 이어 갈게요.");
    render();
  }
  function metaPinBox(it, suffix, cb) {
    var cur = S.v4MetaForItem(it.id);
    var box = el("div", { class: "meta-ask" + (cur ? " is-done" : ""), id: "metaAsk" + suffix });
    box.appendChild(el("b", { class: "meta-ask-title", text: "🎯 핀셋 코치 — 왜 틀렸을까요?" }));
    if (!cur) box.appendChild(el("p", { class: "meta-ask-sub", text: "하나를 골라 주면 맞춤 복습 처방을 바로 보여 드려요. 오답노트로만 보내지 않아요." }));
    var row = el("div", { class: "meta-ask-btns" });
    [
      { id: "slip", emoji: "✏️", label: "계산·읽기 실수였어요" },
      { id: "unknown", emoji: "❓", label: "개념을 진짜 몰랐어요" }
    ].forEach(function (t) {
      var on = cur && cur.type === t.id;
      row.appendChild(el("button", {
        class: "meta-btn is-" + t.id + (on ? " is-on" : ""), type: "button", id: "meta" + (t.id === "slip" ? "Slip" : "Unknown") + suffix,
        on: { click: function () { recordMeta(it, t.id); if (cb) cb(); } }
      }, [t.emoji + " " + t.label]));
    });
    box.appendChild(row);
    if (cur) {
      var type = V4X().metaTypeOf(cur.type);
      var M = (ACAD.v4 && ACAD.v4.meta) || {};
      var tipList = cur.type === "slip" ? (M.slipTips || []) : (M.unknownTips || []);
      box.appendChild(el("p", { class: "meta-rx", id: "metaRx" + suffix, text: (type ? type.emoji + " " + type.short + " 처방: " : "") + (tipList[0] || "") }));
      box.appendChild(el("button", { class: "ac-mini-btn", type: "button", id: "metaCoachBtn" + suffix, on: { click: function () { go("meta"); } } }, ["🎯 핀셋 코치에서 자세히 보기"]));
    } else {
      box.appendChild(el("p", { class: "meta-ask-sub", text: "처방 미리보기 — 실수는 집중력·체크리스트 팁, 진짜 모름은 개념·개뼈노트·약점 클리닉으로 이어져요." }));
    }
    return box;
  }
  function viewMeta() {
    var L = V4X();
    var wrap = el("div", { class: "view ac-meta" });
    wrap.appendChild(acBack("홈", "home"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "메타인지 · 실수 vs 진짜 모름" }),
      el("h1", { class: "ac-vtitle", text: "🎯 실수 vs 진짜 모름 핀셋 코치" }),
      el("p", { class: "ac-vsub", text: "틀린 이유를 ‘계산·읽기 실수’와 ‘개념을 진짜 몰랐음’으로 나누어 기록하고, 분류별 통계·약점 우선순위·맞춤 복습 처방을 받아요." })
    ]));
    var st = S.v4MetaStats();
    var M = (ACAD.v4 && ACAD.v4.meta) || {};
    wrap.appendChild(el("section", { class: "card cd-summary", id: "metaSummary" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("🎯", st.total + "건", "분류한 오답"),
        cdStat("✏️", st.slip + "건 · " + st.slipRate + "%", "계산·읽기 실수"),
        cdStat("❓", st.unknown + "건 · " + st.unknownRate + "%", "개념을 진짜 모름")
      ])
    ]));
    if (!st.total) {
      wrap.appendChild(el("p", { class: "ac-note", id: "metaEmpty", text: "아직 분류한 오답이 없어요. 문제를 틀리면 결과 화면이나 문제 바로 아래에서 [계산·읽기 실수] / [개념을 진짜 몰랐어요]를 골라 보세요." }));
    }
    var rx = el("section", { class: "card meta-rxcard", id: "metaRx" });
    rx.appendChild(el("div", { class: "ac-sec-head ac-tight" }, [el("h2", { text: "💊 맞춤 복습 처방" })]));
    var rxSlip = el("div", { class: "meta-rxblock is-slip", id: "metaRxSlip" }, [
      el("p", { class: "meta-rxhead", text: "✏️ 계산·읽기 실수 처방 — 집중력·체크리스트 팁" }),
      el("p", { class: "ac-note", text: (L.metaTypeOf("slip") || {}).desc || "개념은 알지만 계산·조건·단위에서 놓쳤어요." })
    ]);
    var ul1 = el("ul", { class: "meta-tips" });
    (M.slipTips || []).forEach(function (t) { ul1.appendChild(el("li", { text: t })); });
    rxSlip.appendChild(ul1);
    rx.appendChild(rxSlip);
    var rxUnk = el("div", { class: "meta-rxblock is-unknown", id: "metaRxUnknown" }, [
      el("p", { class: "meta-rxhead", text: "❓ 진짜 모름 처방 — 개념·개뼈노트·약점 클리닉" }),
      el("p", { class: "ac-note", text: (L.metaTypeOf("unknown") || {}).desc || "이 개념·원리를 처음부터 다시 익혀야 해요." })
    ]);
    var ul2 = el("ul", { class: "meta-tips" });
    (M.unknownTips || []).forEach(function (t) { ul2.appendChild(el("li", { text: t })); });
    rxUnk.appendChild(ul2);
    var top = st.priority[0] || null;
    rxUnk.appendChild(el("div", { class: "cd-feature-acts" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "metaRxGaeb", on: { click: function () {
        UI.gaeb = { subject: top ? top.subject : "kor", step: "recall", recall: "", explain: "", picked: {}, checked: false, checklist: [false, false, false] };
        go("gaeb");
      } } }, ["🧠 개뼈노트로 정리"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "metaRxClinic", on: { click: function () {
        if (top && top.spotId) openClinic(top.spotId); else go("clinic");
      } } }, ["🏥 약점 클리닉"])
    ]));
    rx.appendChild(rxUnk);
    wrap.appendChild(rx);

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "📊 약점 우선순위" }),
      el("span", { class: "ac-sec-right", text: "진짜 모름 ×3 + 실수 ×1" })
    ]));
    var pri = el("div", { class: "ac-list meta-priority", id: "metaPriority" });
    if (!st.priority.length) {
      pri.appendChild(el("p", { class: "ac-note", text: "오답을 분류하면 여기에 먼저 손댈 단원이 나타나요." }));
    }
    st.priority.slice(0, 5).forEach(function (u, i) {
      var so = subjectOf(u.subject);
      var row = el("div", { class: "meta-pri" + (i === 0 ? " is-top" : ""), id: "metaPri-" + i }, [
        el("div", { class: "meta-pri-head" }, [
          el("span", { class: "ac-weak-rank" + (i === 0 ? " is-top" : ""), text: i + 1 + "순위" }),
          el("div", { class: "meta-pri-copy" }, [el("b", { text: so.emoji + " " + (u.unitTitle || u.unit) }), el("span", { text: "진짜 모름 " + u.unknown + " · 실수 " + u.slip + " · 우선순위 점수 " + u.score })])
        ])
      ]);
      var acts = el("div", { class: "cd-feature-acts" });
      if (u.spotId) {
        acts.appendChild(el("button", { class: "ac-primary-btn ac-small", type: "button", id: "metaPriClinic-" + i, on: { click: function () { openClinic(u.spotId); } } }, ["🏥 약점 클리닉 처방"]));
      }
      acts.appendChild(el("button", { class: "ac-mini-btn", type: "button", id: "metaPriRetry-" + i, on: { click: function () {
        var items = byUnit(u.subject, u.unit);
        if (!items.length) items = bySubject(u.subject);
        if (!items.length) { toast("이 단원 문제를 찾지 못했어요."); return; }
        startQuiz(shuffle(items).slice(0, 5), (u.unitTitle || u.unit) + " 다시 풀기", "practice");
      } } }, ["🔁 같은 단원 다시 풀기"]));
      row.appendChild(acts);
      pri.appendChild(row);
    });
    wrap.appendChild(pri);

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "🗂 최근 분류 기록" }),
      el("span", { class: "ac-sec-right", text: st.total + "건" })
    ]));
    var logHost = el("div", { class: "ac-list meta-log", id: "metaLog" });
    if (!st.recent.length) {
      logHost.appendChild(el("p", { class: "ac-note", text: "아직 기록이 없어요." }));
    }
    st.recent.slice(0, 12).forEach(function (r) {
      var it = itemById(r.itemId);
      var t = L.metaTypeOf(r.type);
      logHost.appendChild(el("div", { class: "meta-logrow" }, [
        el("span", { class: "meta-logbadge is-" + r.type, text: t ? t.emoji + " " + t.short : r.type }),
        el("div", { class: "meta-logcopy" }, [
          el("b", { text: it ? it.q : r.itemId }),
          el("span", { text: subjectOf(r.subject).name + " · " + (r.unitTitle || r.unit) + (r.at ? " · " + r.at : "") })
        ])
      ]));
    });
    wrap.appendChild(logHost);
    return wrap;
  }

  /* ============================================================
   *  🎓 v5 라이브에듀 3종 팩
   *  ① 발문식 "말하는 풀이"(3단계 질문)  ② 공부타입 자가진단 & 1:1 처방
   *  ③ 고교학점제·생기부(비교과) 셀프 점검 보드 & A4 점검표
   * ============================================================ */
  function LVX() { return global.KingLivedu; }

  var LVUI = {
    soSubject: "all",
    soId: null,
    soPhase: null,
    soDraft: null,
    soError: "",
    typePhase: null,
    typeIdx: 0,
    typeAnswers: [],
    typeResult: null,
    recType: "활동",
    recDraft: { title: "", subject: "", memo: "" },
    recError: ""
  };

  var LV_TYPE_SHORT = { skip: "건너뛰기", rush: "실수", essay: "서술형", memo: "암기", focus: "집중", slow: "느림" };

  function lvInputVal(id) {
    if (typeof document === "undefined" || !document.getElementById) return null;
    var n = document.getElementById(id);
    return n && typeof n.value === "string" ? n.value : null;
  }
  function lvSetVal(id, val) {
    if (typeof document === "undefined" || !document.getElementById) return;
    var n = document.getElementById(id);
    if (n && typeof n.value === "string") n.value = val;
  }
  function lvCornerGo(key) {
    if (key === "gaeb") return go("gaeb");
    if (key === "gumon") return go("gumon");
    if (key === "wordbook") return openWordbook("all", null, "");
    if (key === "study") return go("classdayStudy");
    if (key === "socratic") return go("liveduSo");
    if (key === "lasbook") return go("lasbook");
    if (key === "plato") return go("plato");
    if (key === "exam") return go("exam");
    if (key === "clinic") return go("clinic");
    if (key === "report") return go("report");
    if (key === "classdayTwin") return go("classdayTwin");
    if (key === "record") return go("liveduRecord");
    return go("livedu");
  }

  /* ---------- v5 홈 카드 ---------- */
  function liveduHomeCard() {
    if (!LVX()) return null;
    var L = LVX();
    var soMap = S.liveduGet().so || {};
    var soSum = L.soSummary(soMap);
    var tp = S.lvTypeGet();
    var tpType = tp ? L.typeById(tp.type) : null;
    var rs = S.lvRecordSummary();
    var curStage = L.recordStage(rs.currentStage) || L.recordStages()[0];
    var curProg = (rs.stages && rs.stages[curStage.id]) || { done: 0, total: 0, pct: 0 };
    var card = el("section", { class: "card lv-home", id: "acLiveduCard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "🎓 v5 라이브에듀 3종" }),
        el("span", { class: "ac-sec-right", text: "발문식 풀이 · 공부타입 · 생기부 점검" })
      ]),
      el("p", { class: "ac-note", text: "답만 찍지 않고 3단계 발문에 말로 답하는 ‘발문식 말하는 풀이’, 12문항 공부타입 자가진단과 1:1 주간 학습법 처방, 고교학점제·생기부 비교과 셀프 점검 보드(체크·메모·A4 인쇄)를 담았어요." })
    ]);
    card.appendChild(el("div", { class: "cd-hubrow" }, [
      el("button", { class: "cd-hubbtn", type: "button", id: "acLvSocratic", on: { click: function () { go("liveduSo"); } } }, [
        el("span", { class: "cd-hubbtn-emoji", text: "💬" }), el("b", { text: "말하는 풀이" }), el("span", { text: "완료 " + soSum.done + "/" + soSum.total + " · 평균 " + soSum.avg + "점" })
      ]),
      el("button", { class: "cd-hubbtn", type: "button", id: "acLvStudyType", on: { click: function () { go("liveduType"); } } }, [
        el("span", { class: "cd-hubbtn-emoji", text: "🧭" }), el("b", { text: "공부타입 진단" }), el("span", { text: tpType ? tpType.name : "12문항 · 아직 진단 전" })
      ]),
      el("button", { class: "cd-hubbtn", type: "button", id: "acLvRecord", on: { click: function () { go("liveduRecord"); } } }, [
        el("span", { class: "cd-hubbtn-emoji", text: "🗂️" }), el("b", { text: "생기부 점검 보드" }), el("span", { text: curStage.label + " " + curProg.done + "/" + curProg.total + " · " + curProg.pct + "%" })
      ])
    ]));
    card.appendChild(el("p", { class: "cd-homestat", id: "acLvStat", text: "발문식 " + soSum.done + "/" + soSum.total + "문제(평균 " + soSum.avg + "점) · 공부타입 " + (tpType ? tpType.name : "미진단") + " · 점검 보드 완료 " + rs.done + "/" + rs.total + "(" + rs.pct + "%)" }));
    card.appendChild(el("div", { class: "cd-mini-acts" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "acLvOpen", on: { click: function () { go("livedu"); } } }, ["🎓 라이브에듀 허브 열기"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "acLvTypeShort", on: { click: function () { go("liveduType"); } } }, ["🧭 공부타입 진단"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "acLvRecordPrint", on: { click: function () { go("liveduPrint"); } } }, ["🖨 점검표 A4 인쇄"])
    ]));
    return card;
  }

  /* ---------- v5 허브 ---------- */
  function viewLivedu() {
    var L = LVX();
    var soSum = L.soSummary(S.liveduGet().so || {});
    var tp = S.lvTypeGet();
    var tpType = tp ? L.typeById(tp.type) : null;
    var rs = S.lvRecordSummary();
    var curStage = L.recordStage(rs.currentStage) || L.recordStages()[0];
    var curProg = (rs.stages && rs.stages[curStage.id]) || { done: 0, total: 0, pct: 0 };
    var wrap = el("div", { class: "view ac-livedu" });
    wrap.appendChild(acBack("홈", "home"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "LIVEDU · 라이브에듀 핵심 3종 팩" }),
      el("h1", { class: "ac-vtitle", text: "🎓 v5 라이브에듀 3종 팩" }),
      el("p", { class: "ac-vsub", text: "말로 풀이를 설명하는 발문식 3단계 훈련, 공부타입 자가진단과 1:1 주간 학습법 처방, 고교학점제·생기부 비교과 셀프 점검 보드까지 한곳에서." })
    ]));
    wrap.appendChild(el("section", { class: "card cd-summary", id: "lvSummary" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("💬", soSum.done + " / " + soSum.total, "발문식 말하는 풀이 · 평균 " + soSum.avg + "점"),
        cdStat("🧭", tpType ? tpType.emoji + " " + tpType.name : "미진단", tp ? "진단일 " + (tp.at || "—") : "12문항 자가진단"),
        cdStat("🗂️", rs.done + " / " + rs.total, "점검 보드 완료 · " + rs.pct + "%")
      ])
    ]));
    wrap.appendChild(cdFeatureCard("💬", "발문식 ‘말하는 풀이’ 3단계 훈련",
      "대표 문제 19개(수학 7 · 과학 6 · 국어 2 · 사회 2 · 영어 2)를 고르면 답만 찍는 대신 ① 조건·핵심 단서 → ② 원리·근거 → ③ 변형·함정 순서로 3단계 발문 질문이 이어져요. 직접 글로 쓰고, 막히면 예시 힌트 칩을 누르고, 내 설명을 소리로 듣고(TTS), 모범 논리와 비교한 뒤 완료 기록으로 남깁니다.",
      "완료 " + soSum.done + " / " + soSum.total + "문제 · 평균 " + soSum.avg + "점 · 힌트 칩 · TTS · 오답노트/약점 클리닉 연결",
      [
        { id: "lvHubSo", label: "💬 문제 고르고 말하는 풀이", fn: function () { go("liveduSo"); }, primary: true },
        { id: "lvHubSoLast", label: "이어서 풀기", fn: function () { openLvSo("all"); } }
      ]));
    wrap.appendChild(cdFeatureCard("🧭", "공부타입 자가진단 & 1:1 커리큘럼 처방",
      "12문항 자가진단으로 6가지 학습 성향(개념 건너뛰기형 · 시간 부족·실수형 · 서술형 막힘형 · 암기 의존형 · 집중력 분산형 · 완벽주의 느림형) 중 나의 주된 타입을 찾고, 레이더·막대 게이지로 보여 줍니다. 타입별 주간 추천 루틴, 피해야 할 습관, 킹아카데미 바로가기 코너(개뼈노트·구몬식·말뼈사전·독서실 타이머·발문식 풀이 등)를 자동으로 처방해요.",
      tpType ? "지난 진단: " + tpType.emoji + " " + tpType.name + " · " + (tp.at || "") : "아직 진단 전 · 12문항 · 약 2분",
      [
        { id: "lvHubType", label: tp ? "🧭 결과·처방 보기" : "🧭 진단 시작", fn: function () { LVUI.typePhase = "intro"; go("liveduType"); }, primary: true }
      ]));
    wrap.appendChild(cdFeatureCard("🗂️", "고교학점제·생기부(비교과) 셀프 점검 보드",
      "초등 고학년 / 중학생 / 고등학생 단계별로 활동·수행평가·독서·주제 탐구 체크리스트를 직접 체크하고, 제목·과목·활동 유형·느낀 점 한 줄을 추가·메모하며 진행률을 확인해요. A4 활동 기록·점검표로 인쇄해 손으로 써도 좋아요.",
      curStage.emoji + " " + curStage.label + " " + curProg.done + " / " + curProg.total + "(" + curProg.pct + "%) · 세 단계 합계 " + rs.done + "/" + rs.total,
      [
        { id: "lvHubRecord", label: "🗂️ 점검 보드 열기", fn: function () { go("liveduRecord"); }, primary: true },
        { id: "lvHubRecordPrint", label: "🖨 A4 점검표 인쇄", fn: function () { go("liveduPrint"); } }
      ]));
    wrap.appendChild(el("p", { class: "ac-note", id: "lvHonest", text: "안내 · 공부타입 진단은 다른 학생 통계와 비교하지 않는 로컬 자가진단 가이드이고, 점검 보드는 전문가 대입 컨설팅이나 실제 생기부(학교생활기록부) 첨삭을 대신하지 않는 가정용 셀프 점검·기록 도구예요. 모든 기록은 이 기기의 브라우저에만 저장됩니다." }));
    return wrap;
  }

  /* ---------- ① 발문식 말하는 풀이 — 목록 ---------- */
  function openLvSo(subject) {
    if (subject) LVUI.soSubject = subject;
    go("liveduSo");
  }
  function openLvSoTalk(id) {
    var p = LVX().soById(id);
    if (!p) return;
    LVUI.soId = id;
    var rec = S.lvSoGet(id);
    LVUI.soPhase = rec && rec.done ? "compare" : "talk";
    LVUI.soDraft = null;
    LVUI.soError = "";
    go("liveduSoTalk");
  }
  function lvSoStep() {
    var rec = LVUI.soId ? S.lvSoGet(LVUI.soId) : null;
    return rec ? rec.step : 1;
  }
  function lvSoDraftOf(p, rec) {
    if (LVUI.soDraft !== null && typeof LVUI.soDraft === "string") return LVUI.soDraft;
    if (!rec) return "";
    var i = (rec.step || 1) - 1;
    return (rec.answers && rec.answers[i]) || (rec.draft && rec.draft[i]) || "";
  }
  function lvSoHint(i) {
    var p = LVX().soById(LVUI.soId);
    if (!p) return;
    var stepNo = lvSoStep();
    var st = p.steps[stepNo - 1];
    if (!st) return;
    var hint = (st.hints || [])[i];
    if (!hint) return;
    var cur = lvInputVal("soInput");
    if (cur === null) cur = LVUI.soDraft || "";
    if (cur.indexOf(hint) >= 0) return;
    var next = (cur.trim() ? cur.replace(/\s+$/, "") + " " : "") + hint;
    LVUI.soDraft = next;
    LVUI.soError = "";
    lvSetVal("soInput", next);
    var rec = S.lvSoGet(p.id) || { step: 1, draft: ["", "", ""], answers: ["", "", ""], hints: 0 };
    var draft = rec.draft.slice();
    draft[stepNo - 1] = next;
    S.lvSoSave(p.id, { draft: draft, hints: Math.min(9, (rec.hints || 0) + 1) });
    render();
  }
  function lvSoSpeak() {
    var raw = lvInputVal("soInput");
    if (raw === null) raw = LVUI.soDraft || "";
    var text = String(raw || "").trim();
    if (!text) { toast("먼저 내 설명을 써 보세요."); return; }
    var ok = v4Speak(text, "ko");
    if (!ok) toast("이 기기에서는 소리 듣기를 지원하지 않아요.");
  }
  function lvModelSpeak() {
    var p = LVX().soById(LVUI.soId);
    if (!p) return;
    var text = p.steps.map(function (st) { return st.model; }).join(" ");
    var ok = v4Speak(text, "ko");
    if (!ok) toast("이 기기에서는 소리 듣기를 지원하지 않아요.");
  }
  function lvSoCompareWith(p, answers, rec) {
    var res = LVX().soScore(p, answers);
    var first = !(rec && rec.done);
    S.lvSoSave(p.id, { answers: answers, draft: answers.slice(), step: 3, done: true, score: res.score, at: S.dateKey() });
    if (first) S.addXp(8);
    LVUI.soDraft = null;
    LVUI.soError = "";
    LVUI.soPhase = "compare";
    render();
  }
  function lvSoNext() {
    var p = LVX().soById(LVUI.soId);
    if (!p) return;
    var stepNo = lvSoStep();
    var raw = lvInputVal("soInput");
    if (raw === null) raw = LVUI.soDraft || "";
    var text = String(raw || "").trim();
    if (text.length < LVX().soMinLength()) {
      LVUI.soError = "한 문장 이상, 내 말로 써 보세요. 막히면 예시 힌트 칩을 눌러도 좋아요.";
      render();
      return;
    }
    LVUI.soError = "";
    var rec = S.lvSoGet(p.id) || { step: 1, draft: ["", "", ""], answers: ["", "", ""], done: false, score: 0, hints: 0, at: null };
    var answers = rec.answers.slice();
    answers[stepNo - 1] = text;
    var draft = rec.draft.slice();
    draft[stepNo - 1] = text;
    if (stepNo < 3) {
      LVUI.soDraft = null;
      S.lvSoSave(p.id, { answers: answers, draft: draft, step: stepNo + 1 });
      render();
      return;
    }
    lvSoCompareWith(p, answers, rec);
  }
  function lvSoRetry() {
    var p = LVX().soById(LVUI.soId);
    if (!p) return;
    S.lvSoSave(p.id, { step: 1, draft: ["", "", ""], answers: ["", "", ""], done: false, score: 0, hints: 0, at: null });
    LVUI.soPhase = "talk";
    LVUI.soDraft = null;
    LVUI.soError = "";
    render();
  }
  function lvSoNextProblem() {
    var list = LVX().soBySubject(LVUI.soSubject === "all" ? "all" : LVUI.soSubject);
    if (!list.length) list = LVX().socratic();
    var cur = LVUI.soId;
    var at = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === cur) at = i;
    var next = list[(at + 1 + list.length) % list.length];
    if (next) openLvSoTalk(next.id);
  }

  function viewLvSo() {
    var L = LVX();
    var sum = L.soSummary(S.liveduGet().so || {});
    var wrap = el("div", { class: "view ac-lv-so" });
    wrap.appendChild(acBack("라이브에듀", "livedu"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "① 발문식 ‘말하는 풀이’ · Socratic 3단계" }),
      el("h1", { class: "ac-vtitle", text: "💬 말하는 풀이 3단계" }),
      el("p", { class: "ac-vsub", text: "답만 찍는 대신 ① 조건·핵심 단서 → ② 원리·공식 근거 → ③ 반대·변형 확인 순서로 말하며 풀어요. 직접 쓰고, 힌트 칩으로 막힘을 뚫고, 내 설명을 소리로 듣고, 모범 논리와 비교해요." })
    ]));
    wrap.appendChild(el("section", { class: "card cd-summary", id: "lvSoSummary" }, [
      el("div", { class: "cd-sumgrid" }, [
        cdStat("💬", sum.done + " / " + sum.total, "완료 문제"),
        cdStat("📝", sum.avg + "점", "완료 문제 평균"),
        cdStat("📚", L.soSubjects().length + "과목", "수학 7 · 과학 6 · 국어 2 · 사회 2 · 영어 2")
      ])
    ]));
    var chips = el("div", { class: "ac-chips", id: "lvSoFilter" });
    var subs = ["all"].concat(L.soSubjects());
    subs.forEach(function (sid) {
      var nm = sid === "all" ? "전체" : (subjectOf(sid).emoji + " " + subjectOf(sid).name);
      chips.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (LVUI.soSubject === sid ? " is-active" : ""), type: "button", id: "lvSoSub-" + sid,
        on: { click: function () { LVUI.soSubject = sid; render(); } }
      }, [nm]));
    });
    wrap.appendChild(chips);
    var list = L.soBySubject(LVUI.soSubject);
    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "대표 문제 " + list.length + "개" }),
      el("span", { class: "ac-sec-right", id: "lvSoCount", text: "수학·과학 비중 높음 · 서술형" })
    ]));
    var host = el("div", { class: "ac-list lv-so-list", id: "lvSoList" });
    list.forEach(function (p) {
      var rec = S.lvSoGet(p.id);
      var done = !!(rec && rec.done);
      var so = subjectOf(p.subject);
      host.appendChild(el("button", {
        class: "cd-row" + (done ? " is-done" : ""), type: "button", id: "lvSo-" + p.id,
        on: { click: function () { openLvSoTalk(p.id); } }
      }, [
        el("span", { class: "cd-row-emoji", text: p.emoji }),
        el("div", { class: "cd-row-copy" }, [
          el("b", { text: p.title }),
          el("span", { text: so.emoji + " " + so.name + " · " + p.grade + (done ? " · 완료 " + rec.score + "점" : " · 3단계 발문") })
        ]),
        el("span", { class: "cd-score-badge" + (done ? "" : " is-none"), text: done ? rec.score + "점" : "→" })
      ]));
    });
    wrap.appendChild(host);
    wrap.appendChild(el("p", { class: "ac-note", text: "3단계 질문에 내 말로 답하면 모범 논리와 대조해 핵심 낱말을 몇 개 짚었는지 보여 줘요. 정답을 맞히는 시험이 아니라 ‘설명하는 힘’을 기르는 훈련입니다." }));
    return wrap;
  }

  function viewLvSoTalk() {
    var L = LVX();
    var p = L.soById(LVUI.soId);
    if (!p) {
      p = L.socratic()[0];
      if (!p) return viewLvSo();
      LVUI.soId = p.id;
    }
    var rec = S.lvSoGet(p.id) || { step: 1, draft: ["", "", ""], answers: ["", "", ""], done: false, score: 0, hints: 0, at: null };
    if (!LVUI.soPhase) LVUI.soPhase = rec.done ? "compare" : "talk";
    var phase = LVUI.soPhase;
    var so = subjectOf(p.subject);
    var wrap = el("div", { class: "view ac-lv-sotalk" });
    wrap.appendChild(acBack("말하는 풀이", "liveduSo"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "① 발문식 말하는 풀이 · " + so.emoji + " " + so.name + " · " + p.grade }),
      el("h1", { class: "ac-vtitle", id: "lvSoTitle", text: p.emoji + " " + p.title })
    ]));
    var probCard = el("section", { class: "card lv-prob", id: "lvSoProblem" });
    probCard.appendChild(el("div", { class: "ac-qtags" }, [
      el("span", { class: "ac-tag ac-tag-subject", text: so.emoji + " " + so.name }),
      el("span", { class: "ac-tag", text: p.grade }),
      el("span", { class: "ac-tag", text: "3단계 발문" })
    ]));
    probCard.appendChild(el("p", { class: "lv-prob-text", id: "lvSoProblemText", text: p.problem }));
    if (phase === "compare") {
      probCard.appendChild(el("p", { class: "lv-answer", id: "lvSoAnswer", text: "모범 답 · " + p.answer }));
    } else {
      probCard.appendChild(el("p", { class: "ac-note", text: "모범 답은 3단계 발문을 모두 마치면 모범 논리와 함께 보여 줘요." }));
    }
    wrap.appendChild(probCard);

    if (phase === "compare") {
      var res = L.soScore(p, rec.answers);
      var doneCard = el("section", { class: "card lv-donecard", id: "lvSoDoneCard" }, [
        el("p", { class: "ac-kicker", text: "말하는 풀이 완료 · " + (rec.at || S.dateKey()) }),
        el("div", { class: "lv-done-top" }, [
          el("b", { class: "lv-done-score", id: "lvSoScore", text: res.score + "점" }),
          el("span", { class: "lv-done-level", id: "lvSoLevel", text: res.level })
        ]),
        el("div", { class: "lv-done-bar" }, [bar(res.score, "ac-violet")]),
        el("p", { class: "ac-note", text: "모범 논리의 핵심 낱말 " + res.total + "개 중 " + res.hits + "개를 내 설명에 담았어요. 짚은 낱말은 초록, 빠진 낱말은 주황으로 표시했어요." }),
        el("div", { class: "cd-feature-acts" }, [
          el("button", { class: "ac-mini-btn", type: "button", id: "lvModelSpeak", on: { click: lvModelSpeak } }, [icon("speaker", "ac-ico"), "모범 논리 듣기"])
        ])
      ]);
      wrap.appendChild(doneCard);

      p.steps.forEach(function (st, i) {
        var c = res.steps[i];
        var card = el("section", { class: "card lv-cmp", id: "lvCmp-" + (i + 1) }, [
          el("p", { class: "ac-kicker", text: st.label + " · 핵심 낱말 " + c.hits + "/" + c.total }),
          el("p", { class: "lv-cmp-q", text: st.prompt })
        ]);
        card.appendChild(el("div", { class: "lv-cmp-mine" }, [
          el("b", { text: "내 설명" }),
          el("p", { id: "lvCmpMine-" + (i + 1), text: (rec.answers[i] || "(비어 있음)") }),
          el("button", { class: "ac-mini-btn", type: "button", id: "lvCmpSpeak-" + (i + 1), on: { click: function () { var ok = v4Speak(rec.answers[i] || "", "ko"); if (!ok) toast("이 기기에서는 소리 듣기를 지원하지 않아요."); } } }, [icon("speaker", "ac-ico"), "내 설명 듣기"])
        ]));
        card.appendChild(el("div", { class: "lv-cmp-model" }, [
          el("b", { text: "모범 논리" }),
          el("p", { id: "lvCmpModel-" + (i + 1), text: st.model })
        ]));
        var kwRow = el("div", { class: "lv-kwrow", id: "lvCmpKw-" + (i + 1) });
        (c.matched || []).forEach(function (k) { kwRow.appendChild(el("span", { class: "lv-kw is-hit", text: "✓ " + k })); });
        (c.missed || []).forEach(function (k) { kwRow.appendChild(el("span", { class: "lv-kw is-miss", text: "· " + k })); });
        card.appendChild(kwRow);
        wrap.appendChild(card);
      });

      if (p.pitfall) wrap.appendChild(el("p", { class: "lv-pitfall", id: "lvSoPitfall", text: "⚠ 실수하기 쉬운 함정 · " + p.pitfall }));
      if (p.tip) wrap.appendChild(el("p", { class: "lv-tip", id: "lvSoTip", text: "💡 " + p.tip }));

      var acts = el("section", { class: "card lv-acts", id: "lvSoActs" }, [
        el("p", { class: "cd-label", text: "이어서 하기" })
      ]);
      var row1 = el("div", { class: "cd-feature-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lvSoRetry", on: { click: lvSoRetry } }, [icon("refresh", "ac-ico"), "다시 풀기"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "lvSoNextProblem", on: { click: lvSoNextProblem } }, ["다음 문제 →"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "lvSoBackList", on: { click: function () { go("liveduSo"); } } }, ["문제 목록"])
      ]);
      acts.appendChild(row1);
      acts.appendChild(el("p", { class: "cd-label", text: "오답노트·약점과 연결하기" }));
      var row2 = el("div", { class: "cd-feature-acts" }, [
        el("button", { class: "ac-mini-btn", type: "button", id: "lvSoToReport", on: { click: function () { go("report"); } } }, ["📋 오답노트·리포트 보기"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "lvSoToClinic", on: { click: function () { if (p.spotId) openClinic(p.spotId); else go("clinic"); } } }, ["🎯 약점 클리닉으로"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "lvSoToGaeb", on: { click: function () { go("gaeb"); } } }, ["🧠 개뼈노트로 정리"])
      ]);
      acts.appendChild(row2);
      wrap.appendChild(acts);
      return wrap;
    }

    /* 3단계 발문 진행 화면 */
    var stepNo = rec.step || 1;
    if (stepNo < 1) stepNo = 1;
    if (stepNo > 3) stepNo = 3;
    var st = p.steps[stepNo - 1];
    var stepBar = el("div", { class: "lv-stepbar", id: "lvStepBar" });
    p.steps.forEach(function (s, i) {
      var stNo = i + 1;
      var isDone = stNo < stepNo || (stNo === stepNo && false);
      var on = stNo === stepNo;
      stepBar.appendChild(el("button", {
        class: "lv-stepbtn" + (on ? " is-active" : "") + (isDone ? " is-done" : ""), type: "button", id: "lvStep-" + stNo,
        on: { click: function () { if (stNo <= stepNo) { LVUI.soDraft = null; LVUI.soError = ""; S.lvSoSave(p.id, { step: stNo }); render(); } } }
      }, [
        el("span", { class: "lv-stepbtn-no", text: stNo }),
        el("span", { class: "lv-stepbtn-label", text: stNo === 1 ? "조건·단서" : (stNo === 2 ? "원리·근거" : "변형·함정") })
      ]));
    });
    wrap.appendChild(stepBar);

    var card = el("section", { class: "card lv-stepcard", id: "lvSoStepCard" });
    card.appendChild(el("p", { class: "ac-kicker", text: st.label + " · " + stepNo + " / 3" }));
    card.appendChild(el("p", { class: "lv-step-q", id: "lvSoQuestion", text: st.prompt }));
    card.appendChild(el("p", { class: "cd-label", text: "💡 막히면 예시 힌트 칩을 눌러 보세요 (누르면 내 답에 이어 붙어요)" }));
    var draftNow = lvSoDraftOf(p, rec);
    var hintRow = el("div", { class: "lv-hintchips", id: "lvSoHints" });
    (st.hints || []).forEach(function (h, hi) {
      hintRow.appendChild(el("button", {
        class: "lv-hintchip" + (draftNow.indexOf(h) >= 0 ? " is-on" : ""), type: "button", id: "lvHint-" + hi,
        on: { click: function () { lvSoHint(hi); } }
      }, [h]));
    });
    card.appendChild(hintRow);
    var ta = el("textarea", {
      class: "ac-textarea lv-so-input", id: "soInput", rows: "4",
      placeholder: stepNo === 1 ? "이 문제에서 먼저 잡아야 할 조건·단서를 내 말로 적어 보세요." : (stepNo === 2 ? "왜 그 방법·공식을 골랐는지 근거를 한 줄로 적어 보세요." : "조건이 바뀌면 어떻게 되는지, 실수하기 쉬운 함정은 무엇인지 적어 보세요."),
      on: { input: function (ev) { LVUI.soDraft = ev.target.value; } }
    });
    ta.value = draftNow;
    card.appendChild(ta);
    if (LVUI.soError) card.appendChild(el("p", { class: "lv-so-error", id: "lvSoError", text: LVUI.soError }));
    card.appendChild(el("div", { class: "cd-feature-acts" }, [
      el("button", { class: "ac-mini-btn", type: "button", id: "lvSoSpeak", on: { click: lvSoSpeak } }, [icon("speaker", "ac-ico"), "내 설명 듣기"]),
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lvSoNext", on: { click: lvSoNext } }, [stepNo < 3 ? "다음 단계 →" : "모범 논리와 비교 →"])
    ]));
    card.appendChild(el("p", { class: "ac-note", text: stepNo < 3 ? "짧아도 좋아요. 내 말로 한 문장만 써도 다음 단계로 넘어갑니다." : "3단계까지 쓰면 내 설명과 모범 논리를 나란히 비교하고 완료 기록을 저장해요." }));
    wrap.appendChild(card);

    wrap.appendChild(el("div", { class: "cd-feature-acts" }, [
      el("button", { class: "ac-mini-btn", type: "button", id: "lvSoBackList", on: { click: function () { go("liveduSo"); } } }, ["← 문제 목록"])
    ]));

    if (p.spotId) {
      wrap.appendChild(el("div", { class: "cd-feature-acts" }, [
        el("button", { class: "ac-mini-btn", type: "button", id: "lvSoClinicLink", on: { click: function () { openClinic(p.spotId); } } }, ["🎯 관련 약점 클리닉"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "lvSoReportLink", on: { click: function () { go("report"); } } }, ["📋 오답노트"])
      ]));
    }
    return wrap;
  }

  /* ---------- ② 공부타입 자가진단 & 1:1 처방 ---------- */
  function lvTypeStart() {
    LVUI.typePhase = "quiz";
    LVUI.typeIdx = 0;
    LVUI.typeAnswers = [];
    LVUI.typeResult = null;
    LVUI.typeError = "";
    render();
  }
  function lvTypePrev() {
    if (LVUI.typeIdx > 0) { LVUI.typeIdx -= 1; render(); }
  }
  function lvTypePick(i) {
    var qs = LVX().typeQuestions();
    var q = qs[LVUI.typeIdx];
    if (!q) return;
    if (!q.choices || !q.choices[i]) return;
    LVUI.typeAnswers[LVUI.typeIdx] = i;
    if (LVUI.typeIdx < qs.length - 1) { LVUI.typeIdx += 1; render(); return; }
    var res = LVX().typeScore(LVUI.typeAnswers);
    S.lvTypeSave({ type: res.primary, secondary: res.secondary, scores: res.scores, answers: LVUI.typeAnswers });
    S.addXp(5);
    LVUI.typeResult = { type: res.primary, secondary: res.secondary, scores: res.scores, answers: LVUI.typeAnswers.slice() };
    LVUI.typePhase = "result";
    render();
  }
  function lvTypeRetake() { lvTypeStart(); }
  function lvTypeShowSaved() {
    var saved = S.lvTypeGet();
    if (!saved) return;
    LVUI.typeResult = { type: saved.type, secondary: saved.secondary, scores: saved.scores, answers: saved.answers };
    LVUI.typePhase = "result";
    render();
  }
  function lvTypeRadar(scores) {
    var ts = LVX().typeList();
    var n = ts.length || 1;
    var cx = 50, cy = 50, r = 32;
    function pt(i, ratio) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return [cx + Math.cos(a) * r * ratio, cy + Math.sin(a) * r * ratio];
    }
    function poly(ratio) {
      return ts.map(function (t, i) { var p = pt(i, ratio); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
    }
    var svg = '<svg viewBox="-14 -10 128 120" class="lv-radar-svg" aria-hidden="true">';
    [0.34, 0.67, 1].forEach(function (k) { svg += '<polygon points="' + poly(k) + '" fill="none" stroke="#e3e8ee" stroke-width="1"/>'; });
    ts.forEach(function (t, i) {
      var e = pt(i, 1);
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '" stroke="#eceff3" stroke-width="1"/>';
    });
    var pts = ts.map(function (t, i) {
      var v = Math.max(8, Math.min(100, Number(scores && scores[t.id]) || 0));
      var p = pt(i, v / 100);
      return p[0].toFixed(1) + "," + p[1].toFixed(1);
    }).join(" ");
    svg += '<polygon points="' + pts + '" fill="rgba(124,58,237,.18)" stroke="#7c3aed" stroke-width="2"/>';
    ts.forEach(function (t, i) {
      var v = Math.max(8, Math.min(100, Number(scores && scores[t.id]) || 0));
      var p = pt(i, v / 100);
      svg += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.2" fill="#7c3aed"/>';
    });
    ts.forEach(function (t, i) {
      var p = pt(i, 1.42);
      svg += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 2.6).toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="800" fill="#64748b">' + (LV_TYPE_SHORT[t.id] || t.name) + '</text>';
    });
    svg += "</svg>";
    return el("div", { class: "lv-radar", html: svg });
  }

  function viewLvType() {
    var L = LVX();
    var qs = L.typeQuestions();
    var ts = L.typeList();
    var saved = S.lvTypeGet();
    if (!LVUI.typePhase) LVUI.typePhase = "intro";
    var phase = LVUI.typePhase;
    var wrap = el("div", { class: "view ac-lv-type" });
    wrap.appendChild(acBack("라이브에듀", "livedu"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "② 공부타입(학습 성향) 자가진단 · 1:1 커리큘럼 처방" }),
      el("h1", { class: "ac-vtitle", text: "🧭 공부타입 진단 & 1:1 처방" }),
      el("p", { class: "ac-vsub", text: "12문항 자가진단으로 학습 성향 6가지 중 나의 주된 타입을 찾고, 타입별 주간 학습법과 바로가기 코너를 처방해요." })
    ]));
    wrap.appendChild(el("p", { class: "lv-honest", id: "lvTypeHonest", text: "정직 안내 · 이 진단은 다른 학생 통계와의 비교가 아니라, 내 응답만으로 보는 로컬 자가진단 가이드예요. 정답이나 심리검사가 아닌 공부 습관 점검이며, 기록은 이 기기에만 저장됩니다." }));

    if (phase === "quiz") {
      var qi = LVUI.typeIdx;
      if (qi < 0) qi = 0;
      if (qi > qs.length - 1) qi = qs.length - 1;
      LVUI.typeIdx = qi;
      var q = qs[qi];
      var qcard = el("section", { class: "card lv-quizcard", id: "lvTypeCard" }, [
        el("div", { class: "lv-quiz-top" }, [
          el("span", { class: "lv-quiz-count", id: "lvTypeCount", text: "질문 " + (qi + 1) + " / " + qs.length }),
          bar(Math.round(((qi) / qs.length) * 100), "ac-violet")
        ])
      ]);
      qcard.appendChild(el("p", { class: "lv-quiz-q", id: "lvTypeQ", text: q.q }));
      var choices = el("div", { class: "lv-qchoices", id: "lvTypeChoices" });
      q.choices.forEach(function (c, ci) {
        choices.appendChild(el("button", {
          class: "lv-qchoice" + (LVUI.typeAnswers[qi] === ci ? " is-on" : ""), type: "button", id: "lvTypeChoice-" + ci,
          on: { click: function () { lvTypePick(ci); } }
        }, [c.text]));
      });
      qcard.appendChild(choices);
      wrap.appendChild(qcard);
      var nav = el("div", { class: "cd-feature-acts" });
      if (qi > 0) nav.appendChild(el("button", { class: "ac-mini-btn", type: "button", id: "lvTypePrev", on: { click: lvTypePrev } }, ["← 이전 질문"]));
      nav.appendChild(el("button", { class: "ac-mini-btn", type: "button", id: "lvTypeQuit", on: { click: function () { LVUI.typePhase = "intro"; render(); } } }, ["진단 나가기"]));
      wrap.appendChild(nav);
      wrap.appendChild(el("p", { class: "ac-note", text: "문항은 12개까지예요. 한 문항을 고르면 바로 다음 질문으로 넘어가고, 마지막 문항에서는 결과와 처방 카드가 나와요." }));
      return wrap;
    }

    if (phase === "result") {
      var r = LVUI.typeResult;
      if (!r && saved) r = { type: saved.type, secondary: saved.secondary, scores: saved.scores, answers: saved.answers };
      if (!r) { LVUI.typePhase = "intro"; return viewLvType(); }
      var pt = L.typeById(r.type) || ts[0];
      var st2 = r.secondary ? L.typeById(r.secondary) : null;
      var scores = r.scores || {};
      var hero = el("section", { class: "card lv-typeres", id: "lvTypeResult" }, [
        el("div", { class: "lv-typeres-top" }, [
          el("div", { class: "lv-typeres-copy" }, [
            el("p", { class: "ac-kicker", text: "나의 공부타입 진단 결과" }),
            el("h2", { class: "lv-typeres-name", id: "lvTypeName", text: pt.emoji + " " + pt.name }),
            el("p", { class: "lv-typeres-tag", id: "lvTypeTag", text: pt.tagline })
          ]),
          lvTypeRadar(scores)
        ]),
        el("p", { class: "lv-typeres-sum", id: "lvTypeSummary", text: pt.summary }),
        el("p", { class: "ac-note", id: "lvTypeSecondary", text: st2 ? "두 번째 성향: " + st2.emoji + " " + st2.name + " — 주된 타입과 함께 나타날 때는 두 처방의 루틴을 번갈아 써 보세요." : "두 번째 성향은 두드러지지 않았어요." })
      ]);
      hero.appendChild(el("p", { class: "cd-label", text: "6타입 점수 (내 응답 기준)" }));
      var bars = el("div", { class: "lv-typebars", id: "lvTypeBars" });
      ts.forEach(function (t) {
        var v = Number(scores[t.id]) || 0;
        bars.appendChild(el("div", { class: "lv-typebar" + (t.id === pt.id ? " is-top" : ""), id: "lvBar-" + t.id }, [
          el("div", { class: "lv-typebar-top" }, [
            el("b", { text: t.emoji + " " + t.name }),
            el("span", { text: v + "점" })
          ]),
          bar(v, t.id === pt.id ? "ac-violet" : "ac-blue")
        ]));
      });
      hero.appendChild(bars);
      wrap.appendChild(hero);

      var rx = el("section", { class: "card lv-rx", id: "lvTypeRx" }, [
        el("div", { class: "cd-feature-head" }, [
          el("span", { class: "cd-feature-emoji", text: "🩺" }),
          el("div", { class: "cd-feature-copy" }, [
            el("b", { class: "cd-feature-title", text: "1:1 주간 학습법 처방 — " + pt.name }),
            el("span", { class: "cd-feature-stat", text: "추천 루틴 " + pt.routine.length + "개 · 피해야 할 습관 " + pt.avoid.length + "개 · 바로가기 " + pt.corners.length + "곳" })
          ])
        ]),
        el("p", { class: "cd-label", text: "🗓 추천 주간 공부 루틴" })
      ]);
      var routine = el("div", { class: "lv-routine", id: "lvTypeRoutine" });
      (pt.routine || []).forEach(function (it) {
        routine.appendChild(el("div", { class: "lv-routine-row" }, [
          el("span", { class: "lv-routine-when", text: it.when }),
          el("p", { class: "lv-routine-what", text: it.what })
        ]));
      });
      rx.appendChild(routine);
      rx.appendChild(el("p", { class: "cd-label", text: "🚫 피해야 할 습관" }));
      var avoid = el("ul", { class: "lv-avoid", id: "lvTypeAvoid" });
      (pt.avoid || []).forEach(function (a) { avoid.appendChild(el("li", { text: a })); });
      rx.appendChild(avoid);
      rx.appendChild(el("p", { class: "cd-label", text: "💪 이 타입의 강점" }));
      var str = el("div", { class: "lv-strengths", id: "lvTypeStrengths" });
      (pt.strengths || []).forEach(function (a) { str.appendChild(el("span", { class: "lv-strength", text: a })); });
      rx.appendChild(str);
      if ((pt.watch || []).length) {
        rx.appendChild(el("p", { class: "cd-label", text: "👀 잘 나타나는 모습" }));
        rx.appendChild(el("ul", { class: "lv-avoid", id: "lvTypeWatch" }, pt.watch.map(function (w) { return el("li", { text: w }); })));
      }
      rx.appendChild(el("p", { class: "cd-label", text: "🔗 킹아카데미 바로가기 코너" }));
      var corners = el("div", { class: "cd-feature-acts lv-corners", id: "lvTypeCorners" });
      (pt.corners || []).forEach(function (c) {
        corners.appendChild(el("button", {
          class: "ac-mini-btn lv-cornerbtn", type: "button", id: "lvTypeCorner-" + c.key,
          on: { click: function () { lvCornerGo(c.key); } }
        }, [c.emoji + " " + c.label]));
      });
      rx.appendChild(corners);
      var why = el("ul", { class: "lv-cornerwhy", id: "lvTypeCornerWhy" });
      (pt.corners || []).forEach(function (c) { why.appendChild(el("li", { text: c.emoji + " " + c.label + " — " + c.why })); });
      rx.appendChild(why);
      rx.appendChild(el("div", { class: "cd-feature-acts" }, [
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lvTypeRetake", on: { click: lvTypeRetake } }, [icon("refresh", "ac-ico"), "다시 진단"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "lvTypeToSocratic", on: { click: function () { go("liveduSo"); } } }, ["💬 발문식 말하는 풀이로 연습"]),
        el("button", { class: "ac-mini-btn", type: "button", id: "lvTypeToRecord", on: { click: function () { go("liveduRecord"); } } }, ["🗂️ 점검 보드로"])
      ]));
      wrap.appendChild(rx);
      wrap.appendChild(el("p", { class: "ac-note", id: "lvTypeHonest2", text: "정직 안내 · 다른 학생 통계와의 비교가 아닌 로컬 자가진단 가이드예요. 진단 결과는 ‘공부 습관 점검’으로만 써 주세요." }));
      return wrap;
    }

    /* intro */
    var intro = el("section", { class: "card lv-intro", id: "lvTypeIntro" }, [
      el("div", { class: "cd-feature-head" }, [
        el("span", { class: "cd-feature-emoji", text: "🧭" }),
        el("div", { class: "cd-feature-copy" }, [
          el("b", { class: "cd-feature-title", text: "12문항 · 약 2분 · 6가지 공부타입" }),
          el("span", { class: "cd-feature-stat", text: "문항마다 평소 모습에 가장 가까운 보기를 하나 고르세요." })
        ])
      ]),
      el("p", { class: "ac-note", text: "진단을 마치면 6타입 레이더·막대 게이지로 내 성향을 보여 주고, 타입에 맞는 1:1 주간 학습법 처방 카드(추천 루틴 · 피해야 할 습관 · 바로가기 코너)를 만들어 드려요. 언제든 다시 진단할 수 있어요." })
    ]);
    var typerow = el("div", { class: "lv-typechips" });
    ts.forEach(function (t) { typerow.appendChild(el("span", { class: "lv-typechip", text: t.emoji + " " + t.name })); });
    intro.appendChild(typerow);
    var introActs = el("div", { class: "cd-feature-acts" });
    if (saved) {
      var sv = L.typeById(saved.type);
      introActs.appendChild(el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lvTypeShowSaved", on: { click: lvTypeShowSaved } }, ["🧭 결과·처방 보기 (", sv ? sv.name : saved.type, ")"]));
      introActs.appendChild(el("button", { class: "ac-mini-btn", type: "button", id: "lvTypeStart", on: { click: lvTypeStart } }, ["다시 진단"]));
    } else {
      introActs.appendChild(el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lvTypeStart", on: { click: lvTypeStart } }, ["🧭 진단 시작"]));
    }
    intro.appendChild(introActs);
    if (saved) {
      var svt = L.typeById(saved.type);
      intro.appendChild(el("p", { class: "lv-saved", id: "lvTypeSaved", text: "지난 진단: " + (svt ? svt.emoji + " " + svt.name : saved.type) + " · " + (saved.at || "") + " · 이 기기에만 저장됨" }));
    }
    wrap.appendChild(intro);
    return wrap;
  }

  /* ---------- ③ 고교학점제·생기부 셀프 점검 보드 ---------- */
  function lvRecStageCtx() {
    var rec = S.lvRecordGet();
    var stage = LVX().recordStage(rec.stage) || LVX().recordStages()[0];
    var userStage = rec.items[stage.id];
    var items = LVX().recordItems(stage.id, userStage);
    var prog = LVX().recordProgress(items);
    return { stage: stage, items: items, prog: prog };
  }
  function lvRecStage(id) { S.lvRecordStage(id); render(); }
  function lvRecToggle(id) { var st = S.lvRecordGet().stage; S.lvRecordToggle(st, id); render(); }
  function lvRecDel(id) { var st = S.lvRecordGet().stage; S.lvRecordRemove(st, id); toast("직접 추가한 항목을 지웠어요."); render(); }
  function lvRecAdd() {
    var st = S.lvRecordGet().stage;
    var title = lvInputVal("lvRecTitle"); if (title === null) title = LVUI.recDraft.title;
    var subject = lvInputVal("lvRecSubject"); if (subject === null) subject = LVUI.recDraft.subject;
    var memo = lvInputVal("lvRecMemoAdd"); if (memo === null) memo = LVUI.recDraft.memo;
    if (!String(title || "").trim()) {
      LVUI.recError = "추가할 활동·과제 제목을 먼저 적어 주세요.";
      render();
      return;
    }
    S.lvRecordAdd(st, { title: title, subject: subject, type: LVUI.recType, memo: memo });
    LVUI.recDraft = { title: "", subject: "", memo: "" };
    LVUI.recError = "";
    toast("점검 항목을 추가했어요.");
    render();
  }

  function viewLvRecord() {
    var L = LVX();
    var ctx = lvRecStageCtx();
    var stage = ctx.stage, items = ctx.items, prog = ctx.prog;
    var rs = S.lvRecordSummary();
    var wrap = el("div", { class: "view ac-lv-record" });
    wrap.appendChild(acBack("라이브에듀", "livedu"));
    wrap.appendChild(el("div", { class: "ac-vhead" }, [
      el("p", { class: "ac-kicker", text: "③ 고교학점제·생기부(비교과) 셀프 점검 보드" }),
      el("h1", { class: "ac-vtitle", text: "🗂️ 비교과 셀프 점검 보드" }),
      el("p", { class: "ac-vsub", text: "단계별로 활동·수행평가·독서·주제 탐구를 체크하고, 내가 한 활동을 직접 추가해 제목·과목·유형·느낀 점 한 줄을 메모하며 진행률을 봐요." })
    ]));
    wrap.appendChild(el("p", { class: "lv-honest", id: "lvRecHonest", text: "정직 안내 · 전문가 대입 컨설팅이나 실제 생기부(학교생활기록부) 첨삭이 아니라, 가정에서 스스로 활동을 점검·기록하는 셀프 도구예요. 실제 기재 내용과 방식은 학교·선생님 안내와 교육부 지침을 따르세요. 기록은 이 기기에만 저장됩니다." }));

    var tabs = el("div", { class: "ac-chips lv-stagetabs", id: "lvRecStages" });
    L.recordStages().forEach(function (s) {
      var on = s.id === stage.id;
      tabs.appendChild(el("button", {
        class: "ac-chip" + (on ? " is-active" : ""), type: "button", id: "lvRecStage-" + s.id,
        on: { click: function () { lvRecStage(s.id); } }
      }, [s.emoji + " " + s.label + " " + ((rs.stages[s.id] || { done: 0 }).done || 0) + "/" + ((rs.stages[s.id] || { total: 0 }).total || 0)]));
    });
    wrap.appendChild(tabs);
    wrap.appendChild(el("p", { class: "lv-stagehint", id: "lvRecStageHint", text: stage.emoji + " " + stage.label + " · " + stage.hint }));

    var pc = el("section", { class: "card lv-recprog", id: "lvRecProgress" }, [
      el("div", { class: "lv-recprog-top" }, [
        el("div", {}, [
          el("p", { class: "ac-kicker", text: stage.label + " 진행률" }),
          el("b", { class: "lv-recprog-pct", id: "lvRecPct", text: prog.pct + "%" }),
          el("span", { class: "lv-recprog-cnt", id: "lvRecCount", text: "완료 " + prog.done + " / " + prog.total + "개" })
        ]),
        el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lvRecPrint", on: { click: function () { go("liveduPrint"); } } }, [icon("printer", "ac-ico"), "A4 점검표 인쇄"])
      ]),
      bar(prog.pct, "ac-violet")
    ]);
    var tstat = el("div", { class: "lv-rectypes", id: "lvRecTypes" });
    L.recordTypes().forEach(function (t) {
      var b = prog.byType[t.id] || { done: 0, total: 0 };
      tstat.appendChild(el("div", { class: "lv-rectype" + (b.total && b.done === b.total ? " is-done" : ""), id: "lvRecTypeStat-" + t.id }, [
        el("span", { class: "lv-rectype-emoji", text: t.emoji }),
        el("b", { text: t.id }),
        el("span", { text: b.done + " / " + b.total })
      ]));
    });
    pc.appendChild(tstat);
    wrap.appendChild(pc);

    wrap.appendChild(el("div", { class: "ac-sec-head" }, [
      el("h2", { text: "📋 체크리스트 " + items.length + "개" }),
      el("span", { class: "ac-sec-right", text: "체크 · 메모는 자동 저장" })
    ]));
    var listHost = el("div", { class: "ac-list lv-reclist", id: "lvRecList" });
    items.forEach(function (it) {
      var ty = L.recordTypeOf(it.type);
      var row = el("div", { class: "lv-rec-row" + (it.done ? " is-done" : "") + (it.custom ? " is-custom" : ""), id: "lvRecItem-" + it.id }, [
        el("button", {
          class: "lv-check" + (it.done ? " is-on" : ""), type: "button", id: "lvRecCheck-" + it.id,
          "aria-label": (it.done ? "체크 해제: " : "체크: ") + it.title,
          on: { click: function () { lvRecToggle(it.id); } }
        }, [it.done ? "✓" : ""]),
        el("div", { class: "lv-rec-copy" }, [
          el("div", { class: "lv-rec-meta" }, [
            el("span", { class: "lv-rec-type lv-ty-" + String(it.type || "활동").replace(/\s+/g, ""), text: ty.emoji + " " + it.type }),
            it.subject ? el("span", { class: "lv-rec-subject", text: it.subject }) : null,
            it.custom ? el("span", { class: "lv-rec-custom", text: "직접 추가" }) : null
          ]),
          el("div", { class: "lv-rec-title", text: it.title }),
          (function () {
            var mi = el("input", {
              class: "lv-rec-memo-input", id: "lvRecMemo-" + it.id, type: "text",
              placeholder: "느낀 점 한 줄 메모 (예: 발표 연습이 부족했다)", maxlength: "200",
              on: { input: function (ev) { S.lvRecordMemo(stage.id, it.id, ev.target.value); } }
            });
            mi.value = it.memo || "";
            return mi;
          })()
        ]),
        it.custom ? el("button", { class: "lv-rec-del", type: "button", id: "lvRecDel-" + it.id, "aria-label": "항목 삭제", on: { click: function () { lvRecDel(it.id); } } }, ["✕"]) : null
      ]);
      listHost.appendChild(row);
    });
    wrap.appendChild(listHost);

    var addCard = el("section", { class: "card lv-recadd", id: "lvRecAddCard" }, [
      el("div", { class: "ac-sec-head ac-tight" }, [
        el("h2", { text: "➕ 나만의 활동·과제 추가" }),
        el("span", { class: "ac-sec-right", text: stage.label })
      ])
    ]);
    var ti = el("input", { class: "ac-input lv-rec-input", id: "lvRecTitle", type: "text", placeholder: "제목 (예: 과학 탐구 발표하기)", maxlength: "120", on: { input: function (ev) { LVUI.recDraft.title = ev.target.value; } } });
    ti.value = LVUI.recDraft.title || "";
    addCard.appendChild(ti);
    var si = el("input", { class: "ac-input lv-rec-input", id: "lvRecSubject", type: "text", placeholder: "과목 (예: 과학 · 국어 · 창체)", maxlength: "30", on: { input: function (ev) { LVUI.recDraft.subject = ev.target.value; } } });
    si.value = LVUI.recDraft.subject || "";
    addCard.appendChild(si);
    addCard.appendChild(el("p", { class: "cd-label", text: "활동 유형" }));
    var typeRow = el("div", { class: "ac-chips", id: "lvRecTypesAdd" });
    L.recordTypes().forEach(function (t) {
      typeRow.appendChild(el("button", {
        class: "ac-chip ac-chip-sm" + (LVUI.recType === t.id ? " is-active" : ""), type: "button", id: "lvRecType-" + t.id.replace(/\s+/g, ""),
        on: { click: function () { LVUI.recType = t.id; render(); } }
      }, [t.emoji + " " + t.id]));
    });
    addCard.appendChild(typeRow);
    var mi2 = el("input", { class: "ac-input lv-rec-input", id: "lvRecMemoAdd", type: "text", placeholder: "느낀 점 한 줄 (예: 조사하고 발표하며 자신감이 생겼다)", maxlength: "200", on: { input: function (ev) { LVUI.recDraft.memo = ev.target.value; } } });
    mi2.value = LVUI.recDraft.memo || "";
    addCard.appendChild(mi2);
    if (LVUI.recError) addCard.appendChild(el("p", { class: "lv-so-error", id: "lvRecAddError", text: LVUI.recError }));
    addCard.appendChild(el("div", { class: "cd-feature-acts" }, [
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lvRecAdd", on: { click: lvRecAdd } }, ["➕ 항목 추가"]),
      el("button", { class: "ac-mini-btn", type: "button", id: "lvRecPrintBottom", on: { click: function () { go("liveduPrint"); } } }, [icon("printer", "ac-ico"), "A4 점검표 인쇄"])
    ]));
    wrap.appendChild(addCard);
    wrap.appendChild(el("p", { class: "ac-note", text: "체크·메모·직접 추가한 항목은 이 기기의 로컬 저장소에 자동으로 저장돼요. 인쇄를 누르면 지금 단계의 점검표를 A4 한 장으로 뽑거나 PDF로 저장할 수 있어요." }));
    return wrap;
  }

  /* ---------- ③ A4 활동 기록·점검표 ---------- */
  function viewLvRecordPrint() {
    var L = LVX();
    var ctx = lvRecStageCtx();
    var stage = ctx.stage, items = ctx.items, prog = ctx.prog;
    var wrap = el("div", { class: "view ac-print ac-lv-print" });
    wrap.appendChild(el("div", { class: "ac-nav ac-noprint" }, [
      el("button", { class: "ac-back", type: "button", id: "lvRecPrintBack", on: { click: function () { go("liveduRecord"); } } }, [icon("back", "ac-ico"), el("span", { text: "점검 보드" })]),
      el("button", { class: "ac-primary-btn ac-small", type: "button", id: "lvRecDoPrint", on: { click: function () { if (global.print) global.print(); } } }, [icon("printer", "ac-ico"), "인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(el("p", { class: "ac-note ac-noprint", text: "A4 활동 기록·점검표 — 지금 선택한 단계의 체크리스트와 직접 추가한 항목, 빈 기록 줄을 한 장에 담았어요. 인쇄하거나 PDF로 저장해 사무실 프린터로 뽑아 쓰세요." }));

    var body = el("div", { class: "ac-pbody lv-print-body" });
    var summary = el("div", { class: "ac-pblock" }, [
      el("p", { class: "ac-pblock-title", text: "진행률 요약 — " + stage.label + " · 완료 " + prog.done + " / " + prog.total + " (" + prog.pct + "%)" }),
      el("p", { class: "lv-p-sumline", id: "lvPrintSummary", text: L.recordTypes().map(function (t) { var b = prog.byType[t.id] || { done: 0, total: 0 }; return t.id + " " + b.done + "/" + b.total; }).join(" · ") }),
      el("p", { class: "lv-p-hintline", text: "이 점검표는 가정용 셀프 점검·기록 도구예요. 실제 학교생활기록부 기재는 학교·선생님 안내와 교육부 지침을 따르세요." })
    ]);
    body.appendChild(summary);

    var listBlock = el("div", { class: "ac-pblock" }, [
      el("p", { class: "ac-pblock-title", text: "✅ 활동·수행평가·독서·주제 탐구 점검 (완료한 것은 ☑에 ✓)" })
    ]);
    var printItems = items.slice(0, 9);
    printItems.forEach(function (it, i) {
      var ty = L.recordTypeOf(it.type);
      var row = el("div", { class: "lv-p-item" }, [
        el("p", { class: "lv-p-item-top" }, [
          el("span", { class: "lv-p-check", text: it.done ? "☑" : "☐" }),
          el("b", { class: "lv-p-item-title", text: (i + 1) + ". " + it.title }),
          el("span", { class: "lv-p-item-meta", text: " " + ty.emoji + " " + it.type + (it.subject ? " · " + it.subject : "") + (it.custom ? " · 직접 추가" : "") })
        ]),
        it.memo ? el("p", { class: "lv-p-item-memo", text: "느낀 점: " + it.memo }) : el("p", { class: "lv-p-item-memo", text: "느낀 점: " }),
        el("div", { class: "ac-plines lv-p-line" }, [el("span", { class: "ac-pline" })])
      ]);
      listBlock.appendChild(row);
    });
    if (items.length > printItems.length) {
      listBlock.appendChild(el("p", { class: "lv-p-more", text: "그 밖에 " + (items.length - printItems.length) + "개 항목은 앱의 점검 보드에서 확인해요." }));
    }
    body.appendChild(listBlock);

    var blankBlock = el("div", { class: "ac-pblock" }, [
      el("p", { class: "ac-pblock-title", text: "✍ 직접 기록할 활동 (제목 · 과목 · 유형 · 느낀 점 한 줄)" })
    ]);
    for (var bi = 0; bi < 3; bi++) {
      blankBlock.appendChild(el("div", { class: "lv-p-blank" }, [
        el("p", { class: "lv-p-blank-top", text: "☐  제목: ______________________________  과목: __________  유형: 활동 · 수행평가 · 독서 · 주제 탐구" }),
        el("div", { class: "ac-plines lv-p-line" }, [el("span", { class: "ac-pline" })])
      ]));
    }
    body.appendChild(blankBlock);
    wrap.appendChild(paper("고교학점제·생기부 비교과 셀프 점검표", S.dateKey() + " · " + stage.emoji + " " + stage.label + " · " + stage.hint, body));
    return wrap;
  }

  function activeTab() {
    if (UI.view === "quiz" || UI.view === "result" || UI.view === "print") return "exam";
    if (UI.view === "gaeb") return "gaeb";
    if (UI.view === "report") return "report";
    if (UI.view === "subjects" || UI.view === "subject" || UI.view === "unit" || UI.view === "passage") return "subjects";
    if (UI.view === "reading" || UI.view === "readingDetail") return "subjects";
    if (UI.view.indexOf("plato") === 0) return "subjects";
    if (UI.view.indexOf("classday") === 0) return "home";
    if (UI.view.indexOf("las") === 0 || UI.view.indexOf("gumon") === 0 || UI.view === "ongri" || UI.view === "meta") return "home";
    if (UI.view.indexOf("livedu") === 0) return "home";
    if (UI.view === "wordbook") return "subjects";
    return "home";
  }

  function renderTabs() {
    var tab = roots.tab;
    if (!tab) return;
    clear(tab);
    var active = activeTab();
    TABS.forEach(function (t) {
      var on = active === t.id;
      tab.appendChild(el("button", {
        class: "ac-tab" + (on ? " is-active" : ""), type: "button",
        "aria-label": t.label, "aria-current": on ? "page" : "false",
        on: { click: function () { go(t.id === "gaeb" ? "gaeb" : t.id); } }
      }, [
        el("span", { class: "ac-tab-ico" }, [icon(t.icon)]),
        el("span", { class: "ac-tab-label", text: t.label })
      ]));
    });
  }

  function render() {
    if (!roots.main) return;
    STATS = S.subjectStats(POOL);
    if (document.body && document.body.setAttribute) {
      document.body.setAttribute("data-screen", UI.view);
    }
    renderTop();
    clear(roots.main);
    var node = null;
    if (UI.view === "subjects") node = viewSubjects();
    else if (UI.view === "subject") node = viewSubject();
    else if (UI.view === "passage") node = viewPassage();
    else if (UI.view === "unit") node = viewUnit();
    else if (UI.view === "quiz") node = viewQuiz();
    else if (UI.view === "result") node = viewResult();
    else if (UI.view === "exam") node = viewExam();
    else if (UI.view === "report") node = viewReport();
    else if (UI.view === "gaeb") node = viewGaeb();
    else if (UI.view === "print") node = viewPrint();
    else if (UI.view === "mission") node = viewMission();
    else if (UI.view === "dday") node = viewDday();
    else if (UI.view === "clinic") node = viewClinic();
    else if (UI.view === "reading") node = viewReading();
    else if (UI.view === "readingDetail") node = viewReadingDetail();
    else if (UI.view === "plato") node = viewPlato();
    else if (UI.view === "platoText") node = viewPlatoText();
    else if (UI.view === "platoRead") node = viewPlatoRead();
    else if (UI.view === "platoTalk") node = viewPlatoTalk();
    else if (UI.view === "platoWrite") node = viewPlatoWrite();
    else if (UI.view === "platoReport") node = viewPlatoReport();
    else if (UI.view === "platoPrint") node = viewPlatoPrint();
    else if (UI.view === "classday") node = viewClassday();
    else if (UI.view === "classdayTwin") node = viewCdTwinSetup();
    else if (UI.view === "classdayRun") node = viewCdRun();
    else if (UI.view === "classdayBlank") node = viewCdBlankList();
    else if (UI.view === "classdayBlankRun") node = viewCdBlankRun();
    else if (UI.view === "classdayReport") node = viewCdReport();
    else if (UI.view === "classdayStudy") node = viewCdStudy();
    else if (UI.view === "classdayPrint") node = viewCdPrint();
    else if (UI.view === "lasbook") node = viewLasbook();
    else if (UI.view === "lasLetter") node = viewLasLetter();
    else if (UI.view === "lasThink") node = viewLasThink();
    else if (UI.view === "lasThinkCard") node = viewLasThinkCard();
    else if (UI.view === "las777") node = viewLas777();
    else if (UI.view === "lasPrint") node = viewLasPrint();
    else if (UI.view === "gumon") node = viewGumon();
    else if (UI.view === "gumonRun") node = viewGumonRun();
    else if (UI.view === "gumonPrint") node = viewGumonPrint();
    else if (UI.view === "ongri") node = viewOngri();
    else if (UI.view === "wordbook") node = viewWordbook();
    else if (UI.view === "meta") node = viewMeta();
    else if (UI.view === "livedu") node = viewLivedu();
    else if (UI.view === "liveduSo") node = viewLvSo();
    else if (UI.view === "liveduSoTalk") node = viewLvSoTalk();
    else if (UI.view === "liveduType") node = viewLvType();
    else if (UI.view === "liveduRecord") node = viewLvRecord();
    else if (UI.view === "liveduPrint") node = viewLvRecordPrint();
    else node = viewHome();
    if (node) roots.main.appendChild(node);
    renderTabs();
    roots.main.scrollTop = 0;
  }

  function boot() {
    roots.top = document.getElementById("topbar");
    roots.main = document.getElementById("main");
    roots.tab = document.getElementById("tabbar");
    S.load();
    buildPool();
    buildSpots();
    if (!todayMission()) createMission();
    try {
      var hash = global.location && global.location.hash ? String(global.location.hash).replace("#", "") : "";
      if (hash === "subjects" || hash === "exam" || hash === "report" || hash === "gaeb" ||
        hash === "mission" || hash === "dday" || hash === "clinic" || hash === "reading" || hash === "plato" ||
        hash === "classday" || hash === "classdayTwin" || hash === "classdayBlank" || hash === "classdayReport" || hash === "classdayStudy" ||
        hash === "lasbook" || hash === "lasThink" || hash === "las777" || hash === "gumon" || hash === "ongri" || hash === "wordbook" || hash === "meta" ||
        hash === "livedu" || hash === "liveduSo" || hash === "liveduType" || hash === "liveduRecord") UI.view = hash;
    } catch (e) { /* 해시 없어도 괜찮아요 */ }
    render();
    registerSw();
  }

  function registerSw() {
    if (!global.navigator || !global.navigator.serviceWorker) return;
    try {
      var proto = global.location ? global.location.protocol : "";
      if (proto !== "https:" && proto !== "http:") return;
      global.navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(function () { /* 오프라인 캐시는 없어도 동작 */ });
    } catch (e) { /* noop */ }
  }

  global.KingAcademy = {
    boot: boot,
    render: render,
    pool: function () { return POOL; },
    stats: function () { return STATS; },
    items: itemById,
    spots: function () { return SPOTS; },
    spotStats: spotStats,
    weakSpots: weakSpots,
    openClinic: openClinic,
    clinicPick: clinicPick,
    clinicNext: clinicNext,
    clinic: function () { return UI.clinic; },
    todayMission: todayMission,
    createMission: createMission,
    startMissionCard: startMissionCard,
    ddayProgress: ddayProgress,
    ddayStages: ddayStages,
    readings: function () { return ACAD.readings; },
    readingById: readingById,
    readingDone: readingDone,
    openReading: function (id) { UI.readingId = id; go("readingDetail"); },
    pickBalanced: pickBalanced,
    startQuiz: startQuiz,
    startExam: startExam,
    pick: pickChoice,
    next: nextQuestion,
    finish: finishRun,
    run: function () { return UI.run; },
    result: function () { return UI.result; },
    makeSheet: makeSheet,
    platoTexts: platoTexts,
    platoText: platoText,
    platoRec: platoRec,
    platoDoneCount: platoDoneCount,
    openPlato: function () { go("plato"); },
    openPlatoText: openPlatoText,
    platoReadStep: platoSetReadStep,
    platoReadInput: platoReadInput,
    platoStep1Go: platoStep1Go,
    platoEvPick: platoEvPick,
    platoCheckToggle: platoCheckToggle,
    platoStep2Go: platoStep2Go,
    platoStancePick: platoStancePick,
    platoStep3Go: platoStep3Go,
    platoTalkHintToggle: platoTalkHintToggle,
    platoTalkSend: platoTalkSend,
    platoSetWriteStep: platoSetWriteStep,
    platoKwToggle: platoKwToggle,
    platoWriteInput: platoWriteInput,
    platoWrite1Go: platoWrite1Go,
    platoWrite2Go: platoWrite2Go,
    platoBringOutline: platoBringOutline,
    platoWrite3Go: platoWrite3Go,
    platoOpenReport: platoOpenReport,
    platoUI: function () { return platoUI(); },
    /* 클래스데이 전과목 팩 */
    classday: function () { return KD(); },
    classdayUI: function () { return CDUI; },
    classdayTimer: function () { return StudyTimer; },
    openClassday: function () { go("classday"); },
    openClassdayTwin: function () { go("classdayTwin"); },
    openClassdayBlank: function () { go("classdayBlank"); },
    openClassdayStudy: function () { go("classdayStudy"); },
    openClassdayReport: cdOpenReport,
    openClassdayPrint: function (useRandom) { cdOpenPrint(useRandom); },
    startCdTwinForWrong: startCdTwinForWrong,
    startCdTwinForUnit: startCdTwinForUnit,
    startCdTwinForSubject: startCdTwinForSubject,
    startCdTwinForIds: startCdTwinForIds,
    startCdWrongSet: cdStartWrongSet,
    cdTwinPick: cdTwinPick,
    cdTwinNext: cdTwinNext,
    cdTwinRegen: cdTwinRegen,
    cdOpenBlank: cdOpenBlank,
    cdBlankToggleBlock: cdBlankToggleBlock,
    cdBlankSubmit: cdBlankSubmit,
    cdBlankAgain: cdBlankAgain,
    cdWrongItems: cdWrongItems,
    cdUnitGroups: cdUnitGroups,
    cdBuildReport: cdBuildReport,
    cdStudyStart: cdStudyStart,
    cdStudyPauseToggle: cdStudyPauseToggle,
    cdStudyStop: cdStudyStop,
    cdMissionToggle: function (k) { return S.classdayMissionToggle(k); },
    /* v4 통합 팩 — 라스북 · 구몬식 주관식 · 말뼈사전 · 핀셋 코치 */
    v4: function () { return V4UI; },
    v4Timer: function () { return LasTimer; },
    openLasbook: function () { go("lasbook"); },
    openLetter: openLetter,
    openTodayLetter: openTodayLetter,
    openLas777: function () { go("las777"); },
    openLasThink: function () { go("lasThink"); },
    startThink: startThink,
    lbTimerStart: lbTimerStart,
    lbTimerPauseToggle: lbTimerPauseToggle,
    lbTimerStop: lbTimerStop,
    lbSpeech: function () {
      var letter = V4X().letterById(V4UI.lbLetterId) || V4X().letterOfDay(S.dateKey());
      if (!letter) return "";
      return V4X().letterText(letter, v4Lang());
    },
    openGumon: function () { go("gumon"); },
    startGumon: startGumon,
    gumonUI: function () { return V4UI.gumon; },
    gumonSubmit: gmSubmit,
    gumonFixSubmit: gmFixSubmit,
    gumonNext: gmNext,
    gumonReplay: gmReplay,
    gumonPaint: gmPaintAll,
    openGumonPrint: openGumonPrint,
    openOngri: function () { go("ongri"); },
    openWordbook: openWordbook,
    openMeta: function () { go("meta"); },
    recordMeta: recordMeta,
    /* v5 라이브에듀 3종 — 발문식 말하는 풀이 · 공부타입 진단 · 생기부 셀프 점검 보드 */
    livedu: function () { return LVUI; },
    openLivedu: function () { go("livedu"); },
    openLvSo: openLvSo,
    openLvSoTalk: openLvSoTalk,
    lvSoHint: lvSoHint,
    lvSoSpeak: lvSoSpeak,
    lvModelSpeak: lvModelSpeak,
    lvSoNext: lvSoNext,
    lvSoRetry: lvSoRetry,
    lvSoNextProblem: lvSoNextProblem,
    lvTypeStart: lvTypeStart,
    lvTypePick: lvTypePick,
    lvTypePrev: lvTypePrev,
    lvTypeRetake: lvTypeRetake,
    lvTypeShowSaved: lvTypeShowSaved,
    lvCornerGo: lvCornerGo,
    lvRecStage: lvRecStage,
    lvRecToggle: lvRecToggle,
    lvRecDel: lvRecDel,
    lvRecAdd: lvRecAdd,
    openLvRecord: function () { go("liveduRecord"); },
    openLvRecordPrint: function () { go("liveduPrint"); },
    __ui: UI
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }
})(typeof window !== "undefined" ? window : this);
