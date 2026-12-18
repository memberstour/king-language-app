/* 킹링고 — v25 정이조주니어식 3종
 *  1) 3분 Review Test 관문 — 이전 학습 핵심 표현·문법 5문항을 180초 타이머로 점검
 *  2) 약점 클리닉(Clinic) — 틀린 유형(어휘·문법·독해·쓰기)을 자동 분류해 보완 문제로 통과
 *  3) WING 4단계 성장 배지 — Wind → Island → Nation → Globe
 * DOM에 의존하지 않습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;
  function clamp(n, lo, hi) {
    if (C && C.clamp) return C.clamp(n, lo, hi);
    return Math.max(lo, Math.min(hi, n));
  }

  var TIME_LIMIT = 180;   /* 3분 */
  var PASS_SCORE = 80;

  var TYPES = [
    { id: "vocab", ko: "어휘", emoji: "🔤", tint: "blue", desc: "낱말의 뜻과 쓰임" },
    { id: "grammar", ko: "문법", emoji: "🧩", tint: "green", desc: "시제·수일치·조동사" },
    { id: "reading", ko: "독해", emoji: "📖", tint: "orange", desc: "짧은 글의 핵심 찾기" },
    { id: "writing", ko: "쓰기", emoji: "✍️", tint: "purple", desc: "문장을 바르게 고쳐 쓰기" }
  ];
  function typeById(id) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i];
    return TYPES[0];
  }

  /* WING 4단계 — 포인트(리뷰 통과·클리닉 통과)로 자란다 */
  var STAGES = [
    { id: "wind", name: "Wind", ko: "바람", emoji: "🌬️", need: 0, desc: "첫 발견 — 작은 바람이 불기 시작해요." },
    { id: "island", name: "Island", ko: "섬", emoji: "🏝️", need: 4, desc: "바람이 섬을 찾았어요. 이제 내 자리가 생겨요." },
    { id: "nation", name: "Nation", ko: "나라", emoji: "🏙️", need: 10, desc: "섬이 나라로 자라요. 문법과 어휘가 단단해져요." },
    { id: "globe", name: "Globe", ko: "지구", emoji: "🌍", need: 18, desc: "지구 전체 — 영어로 생각을 넓게 펼쳐요." }
  ];

  function stageIndexFor(points) {
    var p = Math.max(0, Number(points) || 0);
    var idx = 0;
    for (var i = 0; i < STAGES.length; i++) if (p >= STAGES[i].need) idx = i;
    return idx;
  }
  function stageFor(points) {
    var p = Math.max(0, Number(points) || 0);
    var idx = stageIndexFor(p);
    var cur = STAGES[idx];
    var next = STAGES[idx + 1] || null;
    var pct;
    if (next) {
      var span = Math.max(1, next.need - cur.need);
      pct = clamp(Math.round(((p - cur.need) / span) * 100), 0, 99);
    } else {
      pct = 100;
    }
    return {
      index: idx, stage: cur, next: next,
      points: p, toNext: next ? Math.max(0, next.need - p) : 0,
      pct: pct, name: cur.name, ko: cur.ko, emoji: cur.emoji
    };
  }

  /* ------------------------------------------------------------
   * 3분 Review Test — 세트 3개 × 5문항 (어휘·문법·독해·쓰기 고루)
   * ------------------------------------------------------------ */
  var REVIEW_SETS = [
    {
      id: "r1", no: 1, title: "Review 1 · 일상 표현과 현재시제",
      desc: "추천·좋아함 표현, 3인칭 단수 -s, 짧은 글 독해, 문장 고치기",
      questions: [
        {
          id: "r1q1", type: "vocab",
          q: "‘추천하다’에 맞는 낱말은?",
          choices: ["recommend", "refuse", "repair", "repeat"], answer: 0,
          why: "recommend는 ‘추천하다’, refuse는 ‘거절하다’예요."
        },
        {
          id: "r1q2", type: "grammar",
          q: "She ___ to school every day.",
          choices: ["go", "goes", "going", "went"], answer: 1,
          why: "She는 3인칭 단수라서 동사에 -es를 붙여 goes로 써요. every day는 현재시제예요."
        },
        {
          id: "r1q3", type: "reading",
          q: "민지는 일곱 시에 일어나 아침을 먹고 학교에 걸어간다. 민지는 어떻게 학교에 가는가?",
          choices: ["She takes a bus.", "She walks to school.", "Her father drives her.", "She rides a bike."], answer: 1,
          why: "‘학교에 걸어간다’고 했으므로 walks to school이에요."
        },
        {
          id: "r1q4", type: "writing",
          q: "다음 문장에서 틀린 곳은?  ‘I very like apples.’",
          choices: ["I", "very", "like", "apples"], answer: 1,
          why: "동사 앞에는 very 대신 really를 써요. ‘I really like apples.’"
        },
        {
          id: "r1q5", type: "grammar",
          q: "There ___ many books on the desk.",
          choices: ["is", "are", "was", "be"], answer: 1,
          why: "books가 복수라서 There are many books가 맞아요."
        }
      ]
    },
    {
      id: "r2", no: 2, title: "Review 2 · 과거시제와 조동사",
      desc: "yesterday 과거형, can 뒤 동사원형, 관사 a/an, 의견 쓰기",
      questions: [
        {
          id: "r2q1", type: "grammar",
          q: "Yesterday I ___ to the park with my dog.",
          choices: ["go", "goes", "went", "going"], answer: 2,
          why: "yesterday(어제)는 지난 일이라 go의 과거형 went를 써요."
        },
        {
          id: "r2q2", type: "vocab",
          q: "‘환경’에 맞는 낱말은?",
          choices: ["environment", "experiment", "equipment", "entrance"], answer: 0,
          why: "environment는 ‘환경’, experiment는 ‘실험’이에요."
        },
        {
          id: "r2q3", type: "grammar",
          q: "We can ___ the environment by recycling.",
          choices: ["to protect", "protect", "protects", "protecting"], answer: 1,
          why: "조동사 can 뒤에는 동사원형을 써요. can to protect는 틀려요."
        },
        {
          id: "r2q4", type: "reading",
          q: "준이는 지난 주말 할머니 댁에 갔다. 할머니는 준에게 사과를 주셨다. 준은 무엇을 받았는가?",
          choices: ["a book", "an apple", "a bicycle", "some money"], answer: 1,
          why: "할머니가 사과를 주셨다고 했어요. apple은 모음 소리로 시작해 an apple이에요."
        },
        {
          id: "r2q5", type: "writing",
          q: "다음 중 바르게 쓴 문장은?",
          choices: ["I have a apple.", "I have an apple.", "I have an book.", "I am have apple."], answer: 1,
          why: "apple은 모음 소리로 시작해서 an apple, book은 자음이라 a book이에요."
        }
      ]
    },
    {
      id: "r3", no: 3, title: "Review 3 · 비교급과 전치사",
      desc: "더 자연스러운 비교급, 장소 전치사 in/on/at, 이유 붙여 쓰기",
      questions: [
        {
          id: "r3q1", type: "grammar",
          q: "This book is ___ than that one.",
          choices: ["more better", "better", "more good", "best"], answer: 1,
          why: "better는 이미 비교급이라 more를 붙이지 않아요."
        },
        {
          id: "r3q2", type: "vocab",
          q: "‘목적지’에 맞는 낱말은?",
          choices: ["destination", "direction", "decision", "distance"], answer: 0,
          why: "destination은 ‘목적지’, direction은 ‘방향’이에요."
        },
        {
          id: "r3q3", type: "grammar",
          q: "The cat is ___ the box. (상자 안에)",
          choices: ["on", "in", "at", "over"], answer: 1,
          why: "안에 있을 때는 in을 써요. on은 위에 닿아 있을 때예요."
        },
        {
          id: "r3q4", type: "reading",
          q: "미나는 아침마다 우유를 마시고, 저녁에는 따뜻한 물을 마신다. 미나가 아침에 마시는 것은?",
          choices: ["milk", "warm water", "juice", "tea"], answer: 0,
          why: "아침마다 우유를 마신다고 했어요."
        },
        {
          id: "r3q5", type: "writing",
          q: "‘I'm very tired.’를 더 자연스럽게 바꾼 것은?",
          choices: ["I'm very very tired.", "I'm exhausted.", "I'm more tired.", "I'm tire."], answer: 1,
          why: "very tired보다 exhausted가 원어민다운 표현이에요."
        }
      ]
    }
  ];

  function setById(id) {
    for (var i = 0; i < REVIEW_SETS.length; i++) if (REVIEW_SETS[i].id === id) return REVIEW_SETS[i];
    return REVIEW_SETS[0];
  }

  /* ------------------------------------------------------------
   * 약점 클리닉 보완 문제 — 유형별 4문항씩
   * ------------------------------------------------------------ */
  var CLINIC_ITEMS = [
    /* 어휘 */
    { id: "cv1", type: "vocab", q: "‘지속 가능한’에 맞는 낱말은?", choices: ["sustainable", "suitable", "simple", "sudden"], answer: 0, why: "sustainable은 sustain(유지하다)+able(할 수 있는) → 지속 가능한이에요." },
    { id: "cv2", type: "vocab", q: "‘예측하다’에 맞는 낱말은?", choices: ["protect", "predict", "prepare", "prevent"], answer: 1, why: "pre(앞에)+dict(말하다) → predict(예측하다)." },
    { id: "cv3", type: "vocab", q: "‘예산’에 맞는 낱말은?", choices: ["benefit", "budget", "bottle", "balance"], answer: 1, why: "budget은 ‘예산’, benefit은 ‘이익’이에요." },
    { id: "cv4", type: "vocab", q: "‘표현하다’에 맞는 낱말은?", choices: ["express", "explore", "expect", "expand"], answer: 0, why: "ex(밖으로)+press(누르다) → express(표현하다)." },
    /* 문법 */
    { id: "cg1", type: "grammar", q: "He ___ breakfast at seven every morning.", choices: ["eat", "eats", "eating", "ate"], answer: 1, why: "He는 3인칭 단수라서 eats를 써요." },
    { id: "cg2", type: "grammar", q: "There ___ a lot of people in the park.", choices: ["is", "are", "was", "be"], answer: 1, why: "people은 복수라서 are를 써요." },
    { id: "cg3", type: "grammar", q: "You should ___ your homework before dinner.", choices: ["to do", "do", "does", "doing"], answer: 1, why: "should 뒤에는 동사원형을 써요." },
    { id: "cg4", type: "grammar", q: "We ___ to Busan last summer.", choices: ["go", "goes", "went", "going"], answer: 2, why: "last summer는 지난 일이라 과거형 went를 써요." },
    /* 독해 */
    { id: "cr1", type: "reading", q: "지수는 매일 저녁 음악을 들으며 긴장을 푼다. 지수가 음악을 듣는 때는?", choices: ["아침", "점심", "매일 저녁", "주말 오전"], answer: 2, why: "‘매일 저녁’이라고 했어요." },
    { id: "cr2", type: "reading", q: "토니는 비 오는 날에도 우산을 쓰지 않았다. 그 이유는 아주 작은 비였기 때문이다. 토니가 우산을 쓰지 않은 까닭은?", choices: ["우산이 없어서", "비가 아주 작아서", "집이 가까워서", "우산을 잃어버려서"], answer: 1, why: "‘아주 작은 비였기 때문’이라고 했어요." },
    { id: "cr3", type: "reading", q: "수지는 휴대폰으로 뉴스를 본다. 그러나 친구와 이야기할 때는 휴대폰을 내려놓는다. 수지가 이야기할 때 휴대폰을 내려놓는 까닭은?", choices: ["배터리가 없어서", "친구에게 집중하려고", "뉴스가 끝나서", "선생님이 시켜서"], answer: 1, why: "대화에 집중하려는 태도로 읽을 수 있어요." },
    { id: "cr4", type: "reading", q: "민호는 물을 아끼려고 양치할 때 수도꼭지를 잠근다. 민호가 아끼는 것은?", choices: ["전기", "물", "종이", "시간"], answer: 1, why: "수도꼭지를 잠가 물을 아낀다고 했어요." },
    /* 쓰기 */
    { id: "cw1", type: "writing", q: "틀린 곳을 고르세요: ‘She go to school.’", choices: ["She", "go", "to", "school"], answer: 1, why: "She 뒤에는 goes를 써요." },
    { id: "cw2", type: "writing", q: "틀린 곳을 고르세요: ‘I am agree with you.’", choices: ["I", "am", "agree", "with"], answer: 1, why: "agree는 동사라서 ‘I agree with you.’가 맞아요." },
    { id: "cw3", type: "writing", q: "다음 중 바른 문장은?", choices: ["We should to protect the earth.", "We should protect the Earth.", "We should protects the Earth.", "We should protecting Earth."], answer: 1, why: "should 뒤 동사원형, Earth 앞에는 the를 붙여요." },
    { id: "cw4", type: "writing", q: "‘many book’을 바르게 고친 것은?", choices: ["many books", "many bookes", "much book", "many a book"], answer: 0, why: "many 뒤에는 복수형 books를 써요." }
  ];

  function clinicPool(type) {
    return CLINIC_ITEMS.filter(function (it) { return it.type === type; });
  }

  /** 틀린 유형 목록(많이 틀린 순)으로 보완 문제를 고릅니다. 약한 유형마다 2문항씩. */
  function clinicItems(weakTypes) {
    var weak = (weakTypes || []).filter(function (t) { return !!typeById(t) && typeById(t).id === t; });
    if (!weak.length) weak = ["vocab", "grammar"];
    var out = [];
    weak.slice(0, 2).forEach(function (t) {
      clinicPool(t).slice(0, 2).forEach(function (it, i) { out.push(it); });
    });
    if (!out.length) out = CLINIC_ITEMS.slice(0, 2);
    return out.slice(0, 4);
  }

  /* ------------------------------------------------------------
   * 채점
   * ------------------------------------------------------------ */
  function gradeReview(questions, answers) {
    var qs = questions || [];
    var ans = answers || [];
    var right = 0;
    var typeCount = {};
    TYPES.forEach(function (t) { typeCount[t.id] = 0; });
    var wrong = [];
    qs.forEach(function (q, i) {
      var pick = ans[i];
      if (pick === q.answer) right += 1;
      else {
        typeCount[q.type] = (typeCount[q.type] || 0) + 1;
        wrong.push({ q: q, picked: pick, type: q.type });
      }
    });
    var total = qs.length;
    var score = total ? Math.round((right / total) * 100) : 0;
    var weak = TYPES.filter(function (t) { return typeCount[t.id] > 0; })
      .sort(function (a, b) { return typeCount[b.id] - typeCount[a.id]; })
      .map(function (t) { return t.id; });
    return {
      total: total, right: right, score: score, wrong: wrong,
      types: typeCount, weak: weak, passed: score >= PASS_SCORE,
      reward: score >= PASS_SCORE ? 3 : 1
    };
  }

  function gradeClinic(items, answers) {
    var list = items || [];
    var ans = answers || [];
    var right = 0;
    var wrongTypes = [];
    list.forEach(function (it, i) {
      if (ans[i] === it.answer) right += 1;
      else if (wrongTypes.indexOf(it.type) < 0) wrongTypes.push(it.type);
    });
    var total = list.length;
    return { total: total, right: right, passed: total > 0 && right === total, wrongTypes: wrongTypes };
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" + r : String(r));
  }

  function typeSummary(weak) {
    return (weak || []).map(function (id) { var t = typeById(id); return t.emoji + " " + t.ko; }).join(" · ") || "없음";
  }

  global.KING_JEONGIJO = {
    TIME_LIMIT: TIME_LIMIT,
    PASS_SCORE: PASS_SCORE,
    TYPES: TYPES,
    STAGES: STAGES,
    REVIEW_SETS: REVIEW_SETS,
    CLINIC_ITEMS: CLINIC_ITEMS,
    typeById: typeById,
    setById: setById,
    clinicPool: clinicPool,
    clinicItems: clinicItems,
    gradeReview: gradeReview,
    gradeClinic: gradeClinic,
    stageFor: stageFor,
    stageIndexFor: stageIndexFor,
    formatTime: formatTime,
    typeSummary: typeSummary
  };
})(typeof window !== "undefined" ? window : globalThis);
