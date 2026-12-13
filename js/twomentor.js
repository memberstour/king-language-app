/* 킹링고 — 투멘토잉글리쉬식 영어인바디 진단 & 듀얼 멘토 복습 노트 (순수 로직)
 * ① 9단계 영어인바디: 발음·듣기·속도·어휘·유창성 5개 항목 10문항 약식 진단 → 1~9단계 + 맞춤 코스 처방
 * ② 듀얼 멘토 복습 노트: 최근 학습에서 자주 막힌 표현 3개 + 한국인 멘토의 이번 주 꿀팁·과제
 * DOM에 의존하지 않아 그대로 시험할 수 있습니다.
 */
(function (global) {
  "use strict";

  var AXES = [
    { id: "pron", label: "발음", emoji: "🗣️", desc: "소리를 또박또박 내는 힘" },
    { id: "listen", label: "듣기", emoji: "🎧", desc: "원어민 말을 받아내는 힘" },
    { id: "speed", label: "속도", emoji: "⚡", desc: "생각을 바로 말로 바꾸는 힘" },
    { id: "vocab", label: "어휘", emoji: "📚", desc: "쓸 수 있는 단어의 양" },
    { id: "fluent", label: "유창성", emoji: "💬", desc: "끊기지 않고 이어 가는 힘" }
  ];

  /* 5개 항목 × 2문항 = 10문항, 보기마다 0·1·2점 */
  var QUESTIONS = [
    {
      id: "q1", axis: "pron", q: "긴 영어 문장을 소리 내어 읽을 때 나는?",
      opts: [
        { text: "단어마다 끊겨서 읽어요", score: 0 },
        { text: "아는 단어는 이어서 읽어요", score: 1 },
        { text: "문장을 한 덩어리로 자연스럽게 읽어요", score: 2 }
      ]
    },
    {
      id: "q2", axis: "pron", q: "th · r · l 발음은 어떻게 하나요?",
      opts: [
        { text: "한국어 소리로 대신해요", score: 0 },
        { text: "어떤 소리는 되고 어떤 소리는 안 돼요", score: 1 },
        { text: "혀 위치를 알고 구분해서 말해요", score: 2 }
      ]
    },
    {
      id: "q3", axis: "listen", q: "원어민이 빠르게 말하면?",
      opts: [
        { text: "거의 못 알아들어요", score: 0 },
        { text: "아는 단어만 들려요", score: 1 },
        { text: "대부분 들려요", score: 2 }
      ]
    },
    {
      id: "q4", axis: "listen", q: "미드·유튜브를 자막 없이 보면?",
      opts: [
        { text: "자막이 없으면 포기해요", score: 0 },
        { text: "쉬운 문장은 들려요", score: 1 },
        { text: "자막 없이도 줄거리를 따라가요", score: 2 }
      ]
    },
    {
      id: "q5", axis: "speed", q: "영어로 말할 때 속도는?",
      opts: [
        { text: "생각하느라 자주 멈춰요", score: 0 },
        { text: "준비한 문장은 바로 나와요", score: 1 },
        { text: "질문을 받으면 바로 대답해요", score: 2 }
      ]
    },
    {
      id: "q6", axis: "speed", q: "한국어로 생각하고 영어로 옮기나요?",
      opts: [
        { text: "항상 옮겨요. 시간이 오래 걸려요", score: 0 },
        { text: "짧은 문장은 바로 나와요", score: 1 },
        { text: "영어로 바로 말해요", score: 2 }
      ]
    },
    {
      id: "q7", axis: "vocab", q: "바로 뜻이 떠오르는 영어 단어는?",
      opts: [
        { text: "300개 이하예요", score: 0 },
        { text: "1,000개 정도예요", score: 1 },
        { text: "3,000개 이상이에요", score: 2 }
      ]
    },
    {
      id: "q8", axis: "vocab", q: "모르는 단어가 나오면?",
      opts: [
        { text: "문장 전체를 놓쳐요", score: 0 },
        { text: "뜻을 짐작해 봐요", score: 1 },
        { text: "문맥으로 넘기고 계속 들어요", score: 2 }
      ]
    },
    {
      id: "q9", axis: "fluent", q: "3분 자기소개를 하면?",
      opts: [
        { text: "한 문장도 어려워요", score: 0 },
        { text: "외운 문장으로 겨우 해요", score: 1 },
        { text: "즉석에서 3분을 말해요", score: 2 }
      ]
    },
    {
      id: "q10", axis: "fluent", q: "대화가 끊겼을 때?",
      opts: [
        { text: "어색해서 말을 못 이어요", score: 0 },
        { text: "질문을 되돌려 물어요", score: 1 },
        { text: "되묻고 이어서 설명해요", score: 2 }
      ]
    }
  ];

  var LEVELS = [
    { step: 1, name: "첫걸음", desc: "인사와 알파벳부터. 짧은 소리 내기부터 시작해요.", minutes: 5 },
    { step: 2, name: "단어 씨앗", desc: "자주 쓰는 단어 300개로 짧은 문장을 만들어요.", minutes: 5 },
    { step: 3, name: "짧은 문장", desc: "1~3형식 짧은 문장을 듣고 따라 말해요.", minutes: 7 },
    { step: 4, name: "일상 입문", desc: "카페·식당·길 묻기 같은 생활 문장이 나와요.", minutes: 8 },
    { step: 5, name: "여행 회화", desc: "공항·호텔·쇼핑에서 필요한 말을 스스로 해요.", minutes: 10 },
    { step: 6, name: "일상 대화", desc: "취미·감정·계획을 이어서 말할 수 있어요.", minutes: 10 },
    { step: 7, name: "의견 말하기", desc: "좋아하는 이유와 생각을 근거와 함께 말해요.", minutes: 12 },
    { step: 8, name: "업무 영어", desc: "회의·메일·전화에서 정확하게 말해요.", minutes: 15 },
    { step: 9, name: "자유 대화", desc: "주제를 바꿔 가며 원어민과 자유롭게 이야기해요.", minutes: 15 }
  ];

  var COURSES = [
    {
      id: "starter", name: "왕초보 탈출", emoji: "🌱", steps: 4,
      desc: "알파벳·발음·기초 문장을 하루 5분으로",
      plan: [
        "1주: 인사 10문장 + 발음 5쌍(th·r·l) 소리 내기",
        "2주: 1~3형식 짧은 문장 20개 듣고 따라 말하기",
        "3주: 카페·식당 상황 문장으로 30초 말하기"
      ]
    },
    {
      id: "travel", name: "여행 영어", emoji: "✈️", steps: 5,
      desc: "공항·호텔·식당·길 찾기에서 바로 쓰는 말",
      plan: [
        "1주: 공항·호텔 체크인 대화 2장면",
        "2주: 식당 주문·계산·포장 표현",
        "3주: 길 묻기·교통·문제 생겼을 때 말하기"
      ]
    },
    {
      id: "daily", name: "일상 회화", emoji: "☕", steps: 5,
      desc: "취미·감정·계획을 이어서 말하는 연습",
      plan: [
        "1주: 내 하루·취미 말하기 1분",
        "2주: 감정·의견 표현 + 되묻기",
        "3주: 3턴 대화를 스스로 이어 가기"
      ]
    },
    {
      id: "business", name: "비즈니스 영어", emoji: "💼", steps: 6,
      desc: "회의·메일·전화에서 정확하게 말하기",
      plan: [
        "1주: 회의 시작·진행 표현 10개",
        "2주: 일정·숫자·요청을 정확히 말하기",
        "3주: 메일 낭독과 전화 응대 롤플레이"
      ]
    },
    {
      id: "pron", name: "발음 교정", emoji: "🎙️", steps: 4,
      desc: "한국인이 어려운 소리만 골라 잡기",
      plan: [
        "1주: th · r · l · v/f 최소 대립쌍",
        "2주: 단어 강세와 문장 리듬",
        "3주: 1분 녹음 비교로 억양 다듬기"
      ]
    },
    {
      id: "exam", name: "시험 대비", emoji: "📝", steps: 6,
      desc: "토익·오픽 유형 문장을 정확하게",
      plan: [
        "1주: 파트별 빈출 문장 30개",
        "2주: 오픽 주제별 3문장 답변",
        "3주: 실전 모의 답변 녹음·교정"
      ]
    }
  ];

  /* 자주 막히는 표현이 아직 기록에 없을 때 쓰는 씨앗 3개 */
  var COMMON_ERRORS = [
    {
      wrong: "I very like coffee.", right: "I really like coffee.",
      why: "very는 형용사·부사만 꾸며요. 동사 like를 강조할 때는 really를 써요.", source: "기본"
    },
    {
      wrong: "I am go to home.", right: "I'm going home.",
      why: "be동사와 동사원형을 같이 쓰지 않아요. go home에는 to도 붙이지 않아요.", source: "기본"
    },
    {
      wrong: "He is more taller than me.", right: "He is taller than me.",
      why: "비교급(-er)에 more를 겹쳐 쓰지 않아요.", source: "기본"
    },
    {
      wrong: "I have been here since three years.", right: "I have been here for three years.",
      why: "기간에는 for, 시작점에는 since를 써요.", source: "기본"
    },
    {
      wrong: "Can you explain me this?", right: "Can you explain this to me?",
      why: "explain은 explain + 것 + to + 사람 순서예요.", source: "기본"
    }
  ];

  var TIPS = [
    {
      title: "이번 주 꿀팁 · 소리부터 잡으면 말이 빨라져요",
      body: "문장을 눈으로 읽지 말고, ① 듣기 → ② 따라 말하기 → ③ 안 보고 말하기 순서로 하루 3문장만 하세요. 3일이면 입이 먼저 기억해요."
    },
    {
      title: "이번 주 꿀팁 · '한국어 → 영어'를 끊으세요",
      body: "말하기 전에 한국어로 문장을 만들면 속도가 절반이 돼요. 짧은 표현(30개)을 통째로 외워 두면 바로 튀어나와요."
    },
    {
      title: "이번 주 꿀팁 · 틀린 문장은 하나만 고치세요",
      body: "한 문장에서 고칠 점을 동시에 3개 고치면 다 잊어버려요. 이번 주는 '동사 모양(시제·s)' 하나만 신경 쓰세요."
    },
    {
      title: "이번 주 꿀팁 · 입 밖으로 3번, 손으로 1번",
      body: "말로 3번, 종이에 1번 쓰면 기억이 오래가요. 킹링고 A4 학습지에 그 문장을 적어 두고 다음 날 다시 읽어 보세요."
    },
    {
      title: "이번 주 꿀팁 · 질문을 되돌려 보세요",
      body: "대답이 막히면 같은 질문을 되돌려 물어보세요(How about you?). 대화가 끊기지 않고 시간도 벌 수 있어요."
    }
  ];

  var NATIVE_TIPS = [
    {
      title: "원어민 멘토 · 짧게 끊어 말하기",
      body: "길게 말하려다 틀리기보다 3~5단어로 끊어 또박또박 말하는 편이 자연스러워요. And · so · but으로 이어 붙이면 됩니다."
    },
    {
      title: "원어민 멘토 · 강세가 뜻을 바꿔요",
      body: "I didn't say HE stole it 같은 문장은 강세 위치에 따라 뜻이 달라져요. 녹음해서 강세를 흉내 내 보세요."
    },
    {
      title: "원어민 멘토 · fillers를 써 보세요",
      body: "'음…', '뭐랄까' 대신 Well · You know · Let me think를 넣으면 자연스럽게 시간을 벌 수 있어요."
    }
  ];

  var ASSIGNMENTS = [
    {
      title: "이번 주 과제 · 막힌 표현 3개로 30초 말하기",
      body: "아래 3개 표현을 각각 다른 상황으로 바꿔 30초씩 말해 보고, 녹음해서 한 번 들어 보세요."
    },
    {
      title: "이번 주 과제 · 3문장 일기",
      body: "오늘 있었던 일을 3문장으로 적고 소리 내어 읽어 보세요. 틀린 곳은 하나만 고치면 됩니다."
    },
    {
      title: "이번 주 과제 · 되묻기 5번",
      body: "대화 중에 모르면 Could you say that again?으로 5번 되물어 보세요. 끊기지 않는 연습이 돼요."
    }
  ];

  function axisById(id) {
    for (var i = 0; i < AXES.length; i++) if (AXES[i].id === id) return AXES[i];
    return null;
  }

  function courseById(id) {
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i].id === id) return COURSES[i];
    return COURSES[0];
  }

  function levelOf(step) {
    var n = Math.max(1, Math.min(9, Math.floor(Number(step) || 1)));
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].step === n) return LEVELS[i];
    return LEVELS[0];
  }

  /** answers: 각 문항에서 고른 보기 번호(0·1·2)의 배열 */
  function answersToScores(answers) {
    var out = [];
    QUESTIONS.forEach(function (q, i) {
      var pick = answers && answers[i];
      var idx = Number(pick);
      if (!isFinite(idx) || idx < 0 || idx > 2) idx = 0;
      out.push(q.opts[idx].score);
    });
    return out;
  }

  /** 항목별 점수 (각 4점 만점) */
  function axisScores(answers) {
    var scores = answersToScores(answers);
    return AXES.map(function (ax) {
      var got = 0, max = 0, count = 0;
      QUESTIONS.forEach(function (q, i) {
        if (q.axis !== ax.id) return;
        got += scores[i];
        max += 2;
        count += 1;
      });
      return {
        id: ax.id, label: ax.label, emoji: ax.emoji, desc: ax.desc,
        score: got, max: max, count: count,
        pct: max ? Math.round((got / max) * 100) : 0
      };
    });
  }

  /** 전체 점수 → 1~9단계 */
  function stepOf(pct) {
    var p = Math.max(0, Math.min(100, Number(pct) || 0));
    return Math.max(1, Math.min(9, Math.round((p / 100) * 8) + 1));
  }

  /** 단계와 약한 항목으로 코스를 처방합니다. */
  function prescribe(step, axes) {
    var list = (axes || []).slice().sort(function (a, b) { return a.pct - b.pct || a.score - b.score; });
    var weak = list[0] || { id: "vocab", label: "어휘", pct: 0 };
    var n = Math.max(1, Math.min(9, Math.floor(Number(step) || 1)));
    var course, reason;

    if (n <= 2) {
      course = "starter"; reason = "기초를 세우는 단계예요. 인사와 짧은 문장부터 소리 내어 익혀요.";
    } else if (weak.pct < 50) {
      if (weak.id === "pron") { course = "pron"; reason = "발음이 가장 약해요. 소리를 먼저 잡으면 듣기까지 같이 좋아져요."; }
      else if (weak.id === "vocab") { course = n <= 4 ? "starter" : "daily"; reason = "쓸 수 있는 단어가 적어요. 자주 쓰는 단어부터 늘려요."; }
      else if (weak.id === "listen") { course = "daily"; reason = "듣기가 약해요. 짧은 대화를 듣고 받아쓰는 연습이 필요해요."; }
      else if (weak.id === "speed") { course = "daily"; reason = "생각을 말로 바꾸는 속도가 느려요. 통문장을 외워 바로 말해요."; }
      else { course = "daily"; reason = "대화를 이어 가는 힘이 약해요. 3턴 대화 연습부터 해요."; }
    } else if (n <= 3) {
      course = "starter"; reason = "기초를 다지는 단계예요. 짧은 문장을 소리 내어 익혀요.";
    } else if (n <= 5) {
      course = "travel"; reason = "생활·여행 문장이 딱 맞는 단계예요. 상황별로 말해 봐요.";
    } else if (n <= 7) {
      course = "daily"; reason = "일상 대화를 넓힐 단계예요. 취미·의견을 이어서 말해요.";
    } else {
      course = "business"; reason = "정확하게 말하는 단계예요. 업무 표현과 긴 문장을 다듬어요.";
    }

    var c = courseById(course);
    return {
      courseId: c.id, courseName: c.name, courseEmoji: c.emoji, courseDesc: c.desc,
      reason: reason, plan: c.plan.slice(),
      weakest: { id: weak.id, label: weak.label, pct: weak.pct }
    };
  }

  /** 진단 전체 결과 */
  function diagnose(answers) {
    var axes = axisScores(answers);
    var got = 0, max = 0;
    axes.forEach(function (a) { got += a.score; max += a.max; });
    var pct = max ? Math.round((got / max) * 100) : 0;
    var step = stepOf(pct);
    var level = levelOf(step);
    var sorted = axes.slice().sort(function (a, b) { return b.pct - a.pct; });
    var rx = prescribe(step, axes);
    return {
      answers: answersToScores(answers),
      axes: axes,
      total: got, max: max, pct: pct,
      step: step, level: level,
      strongest: sorted[0] || null,
      weakest: sorted[sorted.length - 1] || null,
      course: courseById(rx.courseId),
      prescription: rx,
      at: new Date().toISOString()
    };
  }

  /* ---------- 듀얼 멘토 복습 노트 ---------- */

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  /** 월~일 주간 범위 (예: 2026-12-13 → 12/7 ~ 12/13) */
  function weekRange(dateKey) {
    var key = String(dateKey || "");
    var m = key.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    var d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date();
    var day = d.getDay();               // 0=일
    var back = day === 0 ? 6 : day - 1; // 월요일까지
    var start = new Date(d.getTime() - back * 86400000);
    var end = new Date(start.getTime() + 6 * 86400000);
    return (start.getMonth() + 1) + "/" + start.getDate() + " ~ " + (end.getMonth() + 1) + "/" + end.getDate();
  }

  /** 주차 번호(연속된 주) — 팁을 돌려 쓰기 위한 씨앗 */
  function weekSeed(dateKey) {
    var key = String(dateKey || "");
    var m = key.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return 0;
    var t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Math.floor(t / (7 * 86400000));
  }

  function pick(list, seed) {
    if (!list.length) return null;
    var i = Math.abs(Math.floor(Number(seed) || 0)) % list.length;
    return list[i];
  }

  /** 최근 학습에서 자주 막힌 표현 (최대 3개) */
  function stuckExpressions(state, sipItems) {
    var out = [], seen = {};
    function add(wrong, right, why, source) {
      var key = String(right || "").toLowerCase();
      if (!right || seen[key] || out.length >= 3) return;
      seen[key] = true;
      out.push({ wrong: String(wrong || ""), right: String(right || ""), why: String(why || ""), source: source || "학습" });
    }

    var rp = (state && state.roleplay && state.roleplay.corrected) || [];
    rp.forEach(function (c) { add(c.mine, c.fix, c.tip, "롤플레이"); });

    (sipItems || []).forEach(function (it) {
      if (!it || !it.answer) return;
      if (it.source === "kessam" || it.source === "grammar" || it.source === "tutor" || it.source === "baegot") {
        add(it.prompt, it.answer, it.note, it.source === "kessam" ? "5형식 영작" : it.source === "grammar" ? "서술형 문법" : it.source === "tutor" ? "프리토크" : "배곳");
      }
    });

    (state && state.grammar && state.grammar.structures ? Object.keys(state.grammar.structures) : []).forEach(function (id) {
      var s = state.grammar.structures[id];
      if (!s || !s.wrongChips) return;
      Object.keys(s.wrongChips).forEach(function (chip) {
        add(chip, "", "", "서술형 문법");
      });
    });

    if (out.length < 3) {
      var seeds = COMMON_ERRORS.slice();
      for (var i = 0; i < seeds.length && out.length < 3; i++) {
        var c = seeds[i];
        add(c.wrong, c.right, c.why, c.source);
      }
    }
    return out.slice(0, 3);
  }

  /** 듀얼 멘토 복습 노트 */
  function mentorNote(state, sipItems, dateKey) {
    var seed = weekSeed(dateKey);
    var kr = pick(TIPS, seed);
    var en = pick(NATIVE_TIPS, seed);
    var as = pick(ASSIGNMENTS, seed + 1);
    return {
      week: weekRange(dateKey),
      expressions: stuckExpressions(state, sipItems),
      krMentor: { name: "한국인 멘토 지니", title: kr.title, body: kr.body },
      nativeMentor: { name: "원어민 멘토 Emma", title: en.title, body: en.body },
      assignment: { title: as.title, body: as.body }
    };
  }

  /** 막힌 표현 하나를 간격 반복 복습 항목으로 만듭니다. others에는 보기로 쓸 다른 문장을 넘깁니다. */
  function sipItemFor(expr, index, others) {
    if (!expr || !expr.right) return null;
    var pool = (others && others.length ? others.slice() : COMMON_ERRORS.map(function (c) { return c.right; }))
      .filter(function (x) { return !!x && String(x).toLowerCase() !== String(expr.right).toLowerCase(); });
    var choices = pool.slice(0, 3).concat([expr.right]);
    return {
      id: "two-mentor-" + (index || 0) + "-" + String(expr.right).replace(/\W+/g, "-").slice(0, 30).toLowerCase(),
      lang: "en", source: "twomentor", kind: "output",
      ask: "원어민은 이렇게 말해요 — 알맞은 문장을 고르세요",
      prompt: expr.wrong || "이 표현을 바르게 고쳐 보세요",
      sub: expr.source || "듀얼 멘토 노트",
      answer: expr.right,
      choices: choices,
      reading: "", note: expr.why || "", speak: expr.right, unitNo: 0
    };
  }

  global.KING_TWOMENTOR = {
    axes: AXES,
    questions: QUESTIONS,
    levels: LEVELS,
    courses: COURSES,
    commonErrors: COMMON_ERRORS,
    tips: TIPS,
    nativeTips: NATIVE_TIPS,
    assignments: ASSIGNMENTS,
    axisById: axisById,
    courseById: courseById,
    levelOf: levelOf,
    answersToScores: answersToScores,
    axisScores: axisScores,
    stepOf: stepOf,
    prescribe: prescribe,
    diagnose: diagnose,
    weekRange: weekRange,
    weekSeed: weekSeed,
    stuckExpressions: stuckExpressions,
    mentorNote: mentorNote,
    sipItemFor: sipItemFor
  };
})(typeof window !== "undefined" ? window : this);
