/* 킹링고 — v26 스픽(Speak) 핵심 3종
 *  1) 100문장 발화 카운터 & 지하철(무음) 모드 + Learn→Practice→Apply 폭풍 발화 드릴 8주제
 *  2) 나만의 맞춤 레슨 생성기 — 키워드 매칭 스마트 템플릿 + 조합 엔진(오프라인 동작)
 *  3) 1분 사이드 퀘스트 · 유닛 리프레셔 · 성장형 말하기 레벨(Speak Level) 5단계
 * DOM에 의존하지 않습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  function clamp(n, lo, hi) {
    if (C && C.clamp) return C.clamp(n, lo, hi);
    return Math.max(lo, Math.min(hi, n));
  }
  function str(v) { return typeof v === "string" ? v : ""; }
  function normTopic(s) {
    return String(s === null || typeof s === "undefined" ? "" : s).replace(/\s+/g, " ").trim().slice(0, 60);
  }

  /* ============================================================
   * 100문장 목표 · 성장형 말하기 레벨 (Speak Level)
   *   누적 말한 문장 + 완료한 맞춤 레슨·드릴·사이드 퀘스트·리프레셔로 자랍니다.
   * ============================================================ */
  var DAILY_GOAL = 100;

  var LEVELS = [
    { level: 1, id: "words", name: "단어·인사", emoji: "🌱", need: 0,
      can: "hello, thank you, 이름·좋아하는 것 한두 마디",
      desc: "단어와 짧은 인사로 첫걸음을 떼요." },
    { level: 2, id: "request", name: "짧은 요청", emoji: "🙋", need: 15,
      can: "카페 주문·쇼핑 요청·길 묻기 한 문장",
      desc: "필요한 것을 짧은 문장으로 바로 요청해요." },
    { level: 3, id: "daily", name: "일상 대화", emoji: "💬", need: 40,
      can: "하루 일과·취미·감정을 주고받기",
      desc: "일상 질문에 두세 문장으로 답해요." },
    { level: 4, id: "situation", name: "상황 대처", emoji: "🧭", need: 80,
      can: "환불·분실·예약 변경 같은 돌발 상황 대처",
      desc: "예상 밖 상황에서도 내가 원하는 말을 해요." },
    { level: 5, id: "work", name: "업무·토론", emoji: "🏆", need: 140,
      can: "단가 협상·발표·의견 주장과 반박",
      desc: "업무와 토론에서 논리적으로 내 생각을 말해요." }
  ];

  /** 레벨 포인트 = 누적 발화 + 맞춤 레슨×8 + 사이드 퀘스트×6 + 드릴×10 + 리프레셔×4 */
  function levelPoints(stats) {
    var s = stats || {};
    return Math.max(0, Math.floor(Number(s.totalSpoken) || 0)) +
      Math.max(0, Math.floor(Number(s.customDone) || 0)) * 8 +
      Math.max(0, Math.floor(Number(s.questDone) || 0)) * 6 +
      Math.max(0, Math.floor(Number(s.drillDone) || 0)) * 10 +
      Math.max(0, Math.floor(Number(s.refDone) || 0)) * 4;
  }

  function levelFor(points) {
    var p = Math.max(0, Math.floor(Number(points) || 0));
    var idx = 0;
    for (var i = 0; i < LEVELS.length; i++) if (p >= LEVELS[i].need) idx = i;
    var cur = LEVELS[idx];
    var next = LEVELS[idx + 1] || null;
    var pct;
    var toNext;
    if (next) {
      var span = Math.max(1, next.need - cur.need);
      pct = clamp(Math.round(((p - cur.need) / span) * 100), 0, 99);
      toNext = Math.max(0, next.need - p);
    } else {
      pct = 100;
      toNext = 0;
    }
    return {
      index: idx, level: cur.level, id: cur.id, name: cur.name, emoji: cur.emoji,
      can: cur.can, desc: cur.desc, need: cur.need, next: next,
      points: p, pct: pct, toNext: toNext,
      ladder: LEVELS.map(function (l, i) {
        return { level: l.level, name: l.name, emoji: l.emoji, need: l.need, reached: i <= idx, current: i === idx };
      })
    };
  }

  /* ============================================================
   * 1) 폭풍 발화 드릴 8주제 — Learn(패턴 듣기) → Practice(바꿔 말하기 5) → Apply(즉석 응용)
   * ============================================================ */
  var DRILLS = [
    {
      id: "cafe", ko: "카페 주문", en: "Ordering at a Cafe", emoji: "☕", tint: "orange",
      summary: "음료를 사이즈·옵션까지 붙여 주문해요.",
      pattern: "I'd like ___, please.",
      patternKo: "… 부탁드려요.",
      learn: {
        model: "I'd like an iced Americano, please.",
        modelKo: "아이스 아메리카노 한 잔 부탁드려요.",
        note: "I'd like = I would like. '주세요'를 부드럽게 만드는 주문 공식이에요."
      },
      subs: [
        { val: "an iced Americano", ko: "아이스 아메리카노", emoji: "🧊" },
        { val: "a hot latte", ko: "따뜻한 라떼", emoji: "☕" },
        { val: "a large iced tea", ko: "큰 아이스티", emoji: "🍹" },
        { val: "a vanilla latte", ko: "바닐라 라떼", emoji: "🍦" },
        { val: "a bottle of water", ko: "생수 한 병", emoji: "💧" }
      ],
      apply: {
        situation: "카페 카운터에서 오늘 마실 음료를 사이즈까지 말해 보세요.",
        guide: ["I'd like ___, please.", "사이즈를 앞에 붙여요 (a large …)", "마지막에 Thank you."],
        model: "I'd like a large iced latte, please. Thank you.",
        modelKo: "큰 아이스 라떼 한 잔 부탁드려요. 고마워요."
      }
    },
    {
      id: "transit", ko: "길 묻기", en: "Asking for Directions", emoji: "🚇", tint: "blue",
      summary: "목적지를 바꿔 끼우며 길을 물어요.",
      pattern: "How do I get to ___?",
      patternKo: "…에는 어떻게 가요?",
      learn: {
        model: "How do I get to the subway station?",
        modelKo: "지하철역에는 어떻게 가요?",
        note: "get to = ~에 도착하다. 목적지 앞에는 보통 the를 붙여요."
      },
      subs: [
        { val: "the subway station", ko: "지하철역", emoji: "🚇" },
        { val: "the airport", ko: "공항", emoji: "✈️" },
        { val: "the bus stop", ko: "버스 정류장", emoji: "🚌" },
        { val: "City Hall", ko: "시청", emoji: "🏛️" },
        { val: "the train station", ko: "기차역", emoji: "🚆" }
      ],
      apply: {
        situation: "호텔에서 나와 처음 가는 곳까지 길을 물어보세요.",
        guide: ["How do I get to ___?", "걸어서 갈 수 있는지 Is it walkable? 덧붙이기"],
        model: "Excuse me, how do I get to the subway station? Is it walkable?",
        modelKo: "실례지만 지하철역에는 어떻게 가요? 걸어서 갈 수 있나요?"
      }
    },
    {
      id: "shopping", ko: "쇼핑·환불", en: "Shopping & Refunds", emoji: "🛍️", tint: "rose",
      summary: "물건을 바꿔 끼우며 환불을 요청해요.",
      pattern: "Could I get a refund for ___?",
      patternKo: "… 환불받을 수 있을까요?",
      learn: {
        model: "Could I get a refund for this shirt?",
        modelKo: "이 셔츠 환불받을 수 있을까요?",
        note: "Could I get ~?은 '~해도 될까요?'라는 가장 공손한 요청이에요."
      },
      subs: [
        { val: "this shirt", ko: "이 셔츠", emoji: "👕" },
        { val: "these shoes", ko: "이 신발", emoji: "👟" },
        { val: "that bag", ko: "저 가방", emoji: "👜" },
        { val: "this jacket", ko: "이 재킷", emoji: "🧥" },
        { val: "these jeans", ko: "이 청바지", emoji: "👖" }
      ],
      apply: {
        situation: "산 옷이 마음에 안 들어 가게에 환불을 요청해 보세요.",
        guide: ["Could I get a refund for ___?", "영수증이 있다면 Here's the receipt."],
        model: "Hi, could I get a refund for this shirt? Here's the receipt.",
        modelKo: "안녕하세요, 이 셔츠 환불받을 수 있을까요? 영수증 여기 있어요."
      }
    },
    {
      id: "work", ko: "업무 요청", en: "Work Requests", emoji: "💼", tint: "purple",
      summary: "거래처에 서류와 마감 기한을 정중히 요청해요.",
      pattern: "Could you send me ___ by Friday?",
      patternKo: "금요일까지 …를 보내 주실 수 있나요?",
      learn: {
        model: "Could you send me the price list by Friday?",
        modelKo: "금요일까지 가격표를 보내 주실 수 있나요?",
        note: "by + 요일 = 늦어도 그때까지(기한). until과 달라요."
      },
      subs: [
        { val: "the price list", ko: "가격표", emoji: "📋" },
        { val: "the contract", ko: "계약서", emoji: "📄" },
        { val: "the meeting notes", ko: "회의록", emoji: "📝" },
        { val: "the invoice", ko: "인보이스", emoji: "🧾" },
        { val: "the final draft", ko: "최종 초안", emoji: "📑" }
      ],
      apply: {
        situation: "거래처에 이번 주 안에 받아야 할 서류를 정중히 요청해 보세요.",
        guide: ["Could you send me ___ by ___?", "급하면 if possible을 덧붙여요"],
        model: "Could you send me the invoice by Friday if possible? Thank you.",
        modelKo: "가능하면 금요일까지 인보이스를 보내 주실 수 있을까요? 감사합니다."
      }
    },
    {
      id: "travel", ko: "호텔 예약", en: "Booking a Hotel", emoji: "🏨", tint: "green",
      summary: "박 수를 바꿔 끼우며 호텔을 예약해요.",
      pattern: "I'd like to book a room for ___ nights.",
      patternKo: "…박으로 방 하나 예약하고 싶어요.",
      learn: {
        model: "I'd like to book a room for two nights.",
        modelKo: "2박으로 방 하나 예약하고 싶어요.",
        note: "book = 예약하다. for + 기간 = 그 기간 동안."
      },
      subs: [
        { val: "two", ko: "2박", emoji: "2️⃣" },
        { val: "three", ko: "3박", emoji: "3️⃣" },
        { val: "four", ko: "4박", emoji: "4️⃣" },
        { val: "five", ko: "5박", emoji: "5️⃣" },
        { val: "seven", ko: "7박", emoji: "7️⃣" }
      ],
      apply: {
        situation: "호텔 프런트에 묵을 날짜와 인원까지 말하며 예약해 보세요.",
        guide: ["I'd like to book a room for ___ nights.", "인원: for two people"],
        model: "I'd like to book a room for three nights, from Friday. For two people, please.",
        modelKo: "금요일부터 3박 묵을 방을 예약하고 싶어요. 2명이요."
      }
    },
    {
      id: "daily", ko: "하루 이야기", en: "Daily Talk", emoji: "💬", tint: "yellow",
      summary: "요즘 빠진 것을 친구에게 소개해요.",
      pattern: "I'm really into ___ these days.",
      patternKo: "요즘 …에 푹 빠졌어요.",
      learn: {
        model: "I'm really into Korean food these days.",
        modelKo: "요즘 한국 음식에 푹 빠졌어요.",
        note: "be into ~ = ~에 관심이 많다·빠져 있다. these days = 요즘."
      },
      subs: [
        { val: "Korean food", ko: "한국 음식", emoji: "🍚" },
        { val: "hiking", ko: "등산", emoji: "🥾" },
        { val: "photography", ko: "사진", emoji: "📷" },
        { val: "yoga", ko: "요가", emoji: "🧘" },
        { val: "old movies", ko: "옛날 영화", emoji: "🎬" }
      ],
      apply: {
        situation: "오랜만에 만난 친구에게 요즘 빠진 것을 소개해 보세요.",
        guide: ["I'm really into ___ these days.", "왜 좋은지 because로 이유 붙이기"],
        model: "I'm really into hiking these days because it helps me clear my head.",
        modelKo: "요즘 등산에 푹 빠졌어요. 머리를 비우는 데 도움이 되거든요."
      }
    },
    {
      id: "phone", ko: "전화·예약 변경", en: "Phone Calls", emoji: "📞", tint: "blue",
      summary: "전화를 건 첫 문장으로 용건을 말해요.",
      pattern: "I'm calling to ___.",
      patternKo: "…하려고 전화드렸어요.",
      learn: {
        model: "I'm calling to make a reservation.",
        modelKo: "예약하려고 전화드렸어요.",
        note: "I'm calling to + 동사원형 = ~하려고 전화했어요. 전화 첫 문장 공식!"
      },
      subs: [
        { val: "make a reservation", ko: "예약하다", emoji: "📅" },
        { val: "reschedule my appointment", ko: "예약 일정을 바꾸다", emoji: "🔁" },
        { val: "ask about the price", ko: "가격을 묻다", emoji: "💰" },
        { val: "confirm my booking", ko: "예약을 확인하다", emoji: "✅" },
        { val: "cancel my order", ko: "주문을 취소하다", emoji: "❌" }
      ],
      apply: {
        situation: "내일 예약을 다음 주로 미루려고 가게에 전화를 걸어 보세요.",
        guide: ["I'm calling to reschedule ___.", "새 날짜: to next Tuesday"],
        model: "Hi, I'm calling to reschedule my appointment to next Tuesday. Is that possible?",
        modelKo: "안녕하세요, 예약을 다음 주 화요일로 바꾸려고 전화드렸어요. 가능할까요?"
      }
    },
    {
      id: "health", ko: "병원·증상", en: "Health & Symptoms", emoji: "🩺", tint: "green",
      summary: "증상과 얼마나 됐는지 말해요.",
      pattern: "I've had a ___ for three days.",
      patternKo: "3일째 …가 있어요.",
      learn: {
        model: "I've had a sore throat for three days.",
        modelKo: "3일째 목이 아파요.",
        note: "I've had ~ for + 기간 = 기간 동안 ~가 계속됐어요. (현재완료)"
      },
      subs: [
        { val: "headache", ko: "두통", emoji: "🤕" },
        { val: "sore throat", ko: "목 통증", emoji: "😷" },
        { val: "fever", ko: "열", emoji: "🌡️" },
        { val: "cough", ko: "기침", emoji: "😮‍💨" },
        { val: "stomachache", ko: "복통", emoji: "🤢" }
      ],
      apply: {
        situation: "약국이나 병원에서 증상과 얼마나 됐는지 말해 보세요.",
        guide: ["I've had a ___ for ___ days.", "덧붙임: I need some medicine."],
        model: "I've had a headache for two days. I need some medicine, please.",
        modelKo: "이틀째 두통이 있어요. 약이 좀 필요해요."
      }
    }
  ];

  function drillById(id) {
    for (var i = 0; i < DRILLS.length; i++) if (DRILLS[i].id === id) return DRILLS[i];
    return DRILLS[0];
  }
  /** 패턴의 ___ 자리에 표현을 끼워 넣습니다. sub를 생략하면 첫 번째 표현을 씁니다. */
  function drillSentence(drill, sub) {
    var d = drill || DRILLS[0];
    var val = typeof sub === "string" ? sub : (d.subs[0] ? d.subs[0].val : "");
    return String(d.pattern || "").replace("___", val);
  }

  /* ============================================================
   * 3-a) 1분 사이드 퀘스트 — 원어민 숙어·빈칸 채우기 4문항 세트 3개
   * ============================================================ */
  var QUEST_TIME = 60;

  var QUEST_SETS = [
    {
      id: "idiom1", title: "원어민 숙어 ①", emoji: "⚡", desc: "응원·부탁·취향에 쓰는 숙어 4문항",
      questions: [
        { q: "시험을 앞둔 친구에게 '행운을 빌어!'라고 할 때 원어민이 쓰는 말은?",
          choices: ["Break a leg!", "Bite your leg!", "Bend a leg!", "Blow a leg!"], answer: 0,
          why: "break a leg = 행운을 빌어! (공연·시험 앞두고)" },
        { q: "'무슨 일이 있어도 네 편이야'를 영어로 하면? I'll have your ___.",
          choices: ["front", "back", "hand", "heart"], answer: 1,
          why: "have someone's back = ~의 편을 들다, 뒤를 봐 주다" },
        { q: "'그건 내 취향이 아니야'를 영어로 하면? It's not my cup of ___.",
          choices: ["coffee", "water", "tea", "milk"], answer: 2,
          why: "not my cup of tea = 내 취향이 아니다" },
        { q: "힘들어하는 친구에게 '조금만 참아, 힘내!'라고 할 때? ___ in there!",
          choices: ["Hold", "Stand", "Hang", "Keep"], answer: 2,
          why: "hang in there = 조금만 버텨, 힘내" }
      ]
    },
    {
      id: "blank2", title: "빈칸 채우기 ②", emoji: "🧩", desc: "전치사·동사 빈칸 4문항",
      questions: [
        { q: "I'm looking ___ to seeing you.",
          choices: ["forward", "for", "after", "up"], answer: 0,
          why: "look forward to = 기대하다 (+ 동명사 seeing)" },
        { q: "Could you ___ me a favor?",
          choices: ["make", "give", "do", "take"], answer: 2,
          why: "do someone a favor = 부탁을 들어주다" },
        { q: "I ran ___ of milk this morning.",
          choices: ["off", "out", "on", "down"], answer: 1,
          why: "run out of = 다 떨어지다" },
        { q: "She's good ___ playing the piano.",
          choices: ["at", "in", "on", "with"], answer: 0,
          why: "be good at + 동명사 = ~을 잘하다" }
      ]
    },
    {
      id: "work3", title: "출근길 한 줄 ③", emoji: "💼", desc: "업무·실전 표현 4문항",
      questions: [
        { q: "회의 시간을 바꿀 때: Let's ___ the meeting for next Monday.",
          choices: ["rewrite", "reschedule", "reopen", "remove"], answer: 1,
          why: "reschedule = 일정을 다시 잡다" },
        { q: "새 프로젝트를 간단히 알려 줄 때: Could you ___ me in on the new project?",
          choices: ["put", "make", "fill", "take"], answer: 2,
          why: "fill someone in = 상황을 귀띔해 주다" },
        { q: "나중에 다시 연락하겠다고 할 때: I'll get ___ to you by tomorrow.",
          choices: ["back", "out", "over", "up"], answer: 0,
          why: "get back to someone = ~에게 다시 연락하다" },
        { q: "점심 후에 잠깐 얘기하자고 할 때: Let's touch ___ after lunch.",
          choices: ["back", "base", "down", "off"], answer: 1,
          why: "touch base = 잠깐 만나/연락해 얘기하다" }
      ]
    }
  ];

  function questSetById(id) {
    for (var i = 0; i < QUEST_SETS.length; i++) if (QUEST_SETS[i].id === id) return QUEST_SETS[i];
    return QUEST_SETS[0];
  }
  /** 사이드 퀘스트 채점 — 4문항, 통과 기준 3문항(75점) 이상 */
  function gradeQuest(answers, setId) {
    var set = questSetById(setId);
    var ans = answers || [];
    var right = 0;
    set.questions.forEach(function (q, i) { if (ans[i] === q.answer) right += 1; });
    var total = set.questions.length;
    var score = Math.round((right / total) * 100);
    return { right: right, total: total, score: score, passed: right >= 3 };
  }

  /* ============================================================
   * 2) 나만의 맞춤 레슨 생성기
   *   주제 한 줄 → 키워드 매칭으로 카테고리를 고르고
   *   핵심 표현 5 + 패턴 드릴 3 + 1:1 실전 대화 미션(3턴)을 조립합니다.
   * ============================================================ */
  var CUSTOM_CHIPS = [
    "해외 바이어 단가 협상",
    "카페 환불 요청",
    "공항 짐 분실 신고",
    "호텔 체크인",
    "식당 예약",
    "택시 타고 호텔까지",
    "병원에서 증상 말하기",
    "회의에서 일정 조율"
  ];

  var CUSTOM_CATS = [
    {
      id: "negotiation", name: "단가 협상", emoji: "🤝", tint: "blue",
      keywords: ["협상", "단가", "바이어", "견적", "계약", "납기", "가격", "인하", "인상", "할인", "수출", "거래처", "구매", "주문량", "negotiat", "buyer", "price", "discount", "quote", "contract", "deal", "supplier", "moq"],
      expressions: [
        { en: "Thank you for your interest in our products.", ko: "저희 제품에 관심 가져 주셔서 감사합니다.", tip: "첫 메일·첫 대화를 여는 정중한 문장" },
        { en: "Our best price for this item is $12 per unit.", ko: "이 제품의 최저가는 개당 12달러입니다.", tip: "best price = 최저가, per unit = 개당" },
        { en: "If you order more than 1,000 units, we can offer a 5% discount.", ko: "1,000개 이상 주문하시면 5% 할인을 드릴 수 있어요.", tip: "조건은 If + 현재형" },
        { en: "Could you meet us halfway on the price?", ko: "가격을 서로 조금씩 양보하는 건 어떨까요?", tip: "meet halfway = 중간에서 만나다(타협)" },
        { en: "We can't go lower than that, but we can cover the shipping.", ko: "그보다 낮출 수는 없지만 배송비는 부담해 드릴 수 있어요.", tip: "대안을 제시할 때 but we can ~" }
      ],
      drills: [
        { q: "바이어에게 '1,000개 이상 주문하시면 5% 할인해 드릴 수 있어요'를 가장 자연스럽게 말한 것은?",
          choices: ["If you order more than 1,000 units, we can offer a 5% discount.", "If you ordering 1,000 units, we give 5% discount you.", "You order 1,000 units more, we discount 5% can.", "More than 1,000 units order, 5% discount offering."], answer: 0,
          why: "If + 현재형, 주절 can + 동사원형 — 조건문 기본형" },
        { q: "빈칸: Could you ___ us halfway on the price? (가격을 중간에서 만나 주실 수 있나요?)",
          choices: ["meet", "take", "make", "hit"], answer: 0,
          why: "meet someone halfway = 서로 양보해 타협하다" },
        { q: "빈칸: Our best price for this item is $12 ___ unit.",
          choices: ["per", "by", "each", "for"], answer: 0,
          why: "per unit = 개당" }
      ],
      mission: {
        situation: "해외 바이어가 단가를 20% 낮춰 달라고 합니다. 조건을 지키며 3턴으로 협상해 보세요.",
        turns: [
          { partner: "Your price is too high. Can you give us a 20% discount?", partnerKo: "가격이 너무 비싸요. 20% 할인해 주실 수 있나요?", my: "I understand, but 20% is too much. If you order 1,000 units, we can offer a 5% discount.", myKo: "이해합니다만 20%는 무리예요. 1,000개 주문하시면 5% 할인은 가능합니다." },
          { partner: "5% is still not enough. Could you meet us halfway?", partnerKo: "5%로는 부족해요. 중간에서 만나 주실 수 없나요?", my: "We can't go lower on the price, but we can cover the shipping cost for you.", myKo: "단가를 더 낮추기는 어렵지만 배송비는 저희가 부담해 드릴 수 있어요." },
          { partner: "That works for us. Please send me the final quote by Friday.", partnerKo: "그 정도면 괜찮네요. 금요일까지 최종 견적서를 보내 주세요.", my: "Sure. I'll send the final quote with the updated terms by Friday. Thank you for your patience.", myKo: "물론이죠. 수정된 조건으로 금요일까지 최종 견적서를 보내 드릴게요. 기다려 주셔서 감사합니다." }
        ]
      }
    },
    {
      id: "refund", name: "환불·교환", emoji: "🔁", tint: "rose",
      keywords: ["환불", "환불 요청", "교환", "반품", "영수증", "돈 돌려", "돌려", "불량", "파손", "refund", "exchange", "return", "receipt", "broken", "defective"],
      expressions: [
        { en: "Hi, I'd like to return this item.", ko: "안녕하세요, 이 물건을 반품하고 싶어요.", tip: "return = 반품하다" },
        { en: "Could I get a refund for this?", ko: "이거 환불받을 수 있을까요?", tip: "가장 무난한 환불 요청" },
        { en: "Here's the receipt. I bought it yesterday.", ko: "영수증 여기 있어요. 어제 샀어요.", tip: "영수증을 건네며" },
        { en: "It's defective. The lid doesn't close properly.", ko: "불량이에요. 뚜껑이 제대로 닫히지 않아요.", tip: "defective = 결함이 있는" },
        { en: "Could I exchange it for a new one instead?", ko: "대신 새것으로 교환해 주실 수 있나요?", tip: "exchange A for B = A를 B로 바꾸다" }
      ],
      drills: [
        { q: "가게에서 '이거 환불받을 수 있을까요?'로 가장 알맞은 말은?",
          choices: ["Could I get a refund for this?", "Could I refund this to you?", "Can you money back me?", "Do you refunding this?"], answer: 0,
          why: "get a refund for + 물건" },
        { q: "빈칸: It's ___ — the lid doesn't close properly. (불량이에요)",
          choices: ["defect", "defecting", "defective", "defective to"], answer: 2,
          why: "defective = 결함이 있는 (형용사)" },
        { q: "빈칸: Could I exchange it ___ a new one?",
          choices: ["to", "with", "for", "by"], answer: 2,
          why: "exchange A for B = A를 B로 교환하다" }
      ],
      mission: {
        situation: "어제 산 물건에 문제가 있어 환불을 요청합니다. 카운터 직원과 3턴 대화예요.",
        turns: [
          { partner: "Hi, how can I help you?", partnerKo: "안녕하세요, 무엇을 도와드릴까요?", my: "Hi, I'd like to get a refund for this. Here's the receipt.", myKo: "안녕하세요, 이거 환불받고 싶어요. 영수증 여기 있어요." },
          { partner: "May I ask what the problem is?", partnerKo: "어떤 문제인지 여쭤봐도 될까요?", my: "It's defective. The lid doesn't close properly.", myKo: "불량이에요. 뚜껑이 제대로 닫히지 않아요." },
          { partner: "I'm sorry about that. Would you like a refund or an exchange?", partnerKo: "죄송합니다. 환불과 교환 중 어느 쪽을 원하세요?", my: "I'd prefer a refund, please. Could you process it on my card?", myKo: "환불로 부탁드려요. 카드로 처리해 주실 수 있나요?" }
        ]
      }
    },
    {
      id: "airport", name: "공항·분실", emoji: "✈️", tint: "blue",
      keywords: ["공항", "비행기", "항공", "짐", "수하물", "가방", "분실", "분실 신고", "잃어버", "탑승", "출국", "입국", "세관", "airport", "luggage", "baggage", "lost", "flight", "boarding", "customs", "suitcase"],
      expressions: [
        { en: "Excuse me, I can't find my luggage.", ko: "실례지만 제 짐을 찾을 수 없어요.", tip: "can't find = 찾지 못하다" },
        { en: "My suitcase didn't arrive on the flight.", ko: "제 가방이 비행기에서 나오지 않았어요.", tip: "didn't arrive = 도착하지 않다" },
        { en: "Could you check where it is?", ko: "어디 있는지 확인해 주실 수 있나요?", tip: "check where ~ = 어디 있는지 확인하다" },
        { en: "It's a black hard case with a red tag.", ko: "빨간 태그가 달린 검은색 하드 캐리어예요.", tip: "묘사: 색 + 재질 + 표식" },
        { en: "Here's my baggage claim ticket.", ko: "제 수하물 표 여기 있어요.", tip: "baggage claim ticket = 수하물 인도 표" }
      ],
      drills: [
        { q: "수하물이 나오지 않았을 때 가장 자연스러운 말은?",
          choices: ["My suitcase didn't arrive on the flight.", "My suitcase didn't arrived the flight.", "My suitcase no arrive flight.", "My suitcase not arrived on flight."], answer: 0,
          why: "didn't + 동사원형 arrive" },
        { q: "빈칸: It's a black case ___ a red tag.",
          choices: ["on", "with", "of", "by"], answer: 1,
          why: "with + 특징 = ~가 달린" },
        { q: "빈칸: Could you ___ where it is?",
          choices: ["look", "find", "check", "watch"], answer: 2,
          why: "check where it is = 어디 있는지 확인해 주다" }
      ],
      mission: {
        situation: "공항 수하물 데스크에서 도착하지 않은 가방을 신고합니다.",
        turns: [
          { partner: "Hello, how can I help you?", partnerKo: "안녕하세요, 어떻게 도와드릴까요?", my: "Hi, I can't find my luggage. My suitcase didn't arrive on the flight.", myKo: "안녕하세요, 짐을 찾을 수 없어요. 가방이 비행기에서 나오지 않았어요." },
          { partner: "I see. Can you describe it for me?", partnerKo: "알겠습니다. 어떤 가방인지 설명해 주시겠어요?", my: "It's a black hard case with a red tag. Here's my baggage claim ticket.", myKo: "빨간 태그가 달린 검은색 하드 캐리어예요. 수하물 표 여기 있어요." },
          { partner: "Thank you. Could you give me your flight number and contact number?", partnerKo: "감사합니다. 항공편 번호와 연락처를 알려 주시겠어요?", my: "Sure. My flight is KE 081, and my number is here. When will you find it?", myKo: "네. 항공편은 KE 081이고 번호는 여기 있어요. 언제 찾을 수 있을까요?" }
        ]
      }
    },
    {
      id: "taxi", name: "택시·길", emoji: "🚕", tint: "orange",
      keywords: ["택시", "길", "지하철", "버스", "기차", "역", "어디로", "가는 길", "길 묻기", "길 찾기", "노선", "환승", "taxi", "subway", "bus", "train", "station", "direction", "how do i get", "airport bus"],
      expressions: [
        { en: "Could you take me to this address?", ko: "이 주소로 가 주실 수 있나요?", tip: "주소를 보여 주며" },
        { en: "How long does it take?", ko: "얼마나 걸려요?", tip: "How long does it take (to ~)?" },
        { en: "How do I get to the station?", ko: "역에는 어떻게 가요?", tip: "get to = 도착하다" },
        { en: "Please drop me off here.", ko: "여기서 내려 주세요.", tip: "drop off = 내려 주다" },
        { en: "Is this the right bus for the airport?", ko: "공항 가는 버스가 맞나요?", tip: "the right bus for ~" }
      ],
      drills: [
        { q: "'여기서 내려 주세요'는?",
          choices: ["Please drop me off here.", "Please drop off me here.", "Please get me down here.", "Please falling me here."], answer: 0,
          why: "drop someone off = ~를 내려 주다" },
        { q: "빈칸: How long does it ___ to the airport?",
          choices: ["get", "take", "go", "need"], answer: 1,
          why: "How long does it take to ~? = ~까지 얼마나 걸려요?" },
        { q: "빈칸: Is this the right bus ___ the airport?",
          choices: ["for", "to", "at", "of"], answer: 0,
          why: "the right bus for + 목적지" }
      ],
      mission: {
        situation: "택시를 타고 목적지까지 가며 걸리는 시간과 하차 장소를 확인합니다.",
        turns: [
          { partner: "Where to?", partnerKo: "어디로 모실까요?", my: "Hi, could you take me to this address? How long does it take?", myKo: "안녕하세요, 이 주소로 가 주실 수 있나요? 얼마나 걸려요?" },
          { partner: "About 20 minutes if there's no traffic.", partnerKo: "막히지 않으면 20분 정도 걸려요.", my: "Great. Please drop me off at the main entrance.", myKo: "좋아요. 정문 앞에서 내려 주세요." },
          { partner: "That'll be 15 dollars.", partnerKo: "15달러입니다.", my: "Here you go. Could I get a receipt?", myKo: "여기요. 영수증 받을 수 있을까요?" }
        ]
      }
    },
    {
      id: "hotel", name: "호텔", emoji: "🏨", tint: "green",
      keywords: ["호텔", "체크인", "체크아웃", "숙소", "모텔", "리조트", "방", "묵을", "hotel", "check-in", "checkout", "check out", "room", "stay", "resort"],
      expressions: [
        { en: "Hi, I have a reservation under the name Lee.", ko: "안녕하세요, 이 이름으로 예약했어요.", tip: "under the name ~ = ~ 이름으로" },
        { en: "I'd like to check in.", ko: "체크인하고 싶어요.", tip: "check in은 동사로" },
        { en: "Could I have a room with a view?", ko: "전망 좋은 방으로 부탁드릴 수 있나요?", tip: "with a view = 전망이 좋은" },
        { en: "What time is breakfast served?", ko: "아침 식사는 몇 시에 나오나요?", tip: "be served = 제공되다" },
        { en: "Could I leave my bags here after check-out?", ko: "체크아웃 후에 짐을 맡길 수 있나요?", tip: "leave bags = 짐을 맡기다" }
      ],
      drills: [
        { q: "호텔 프런트에서 '이 이름으로 예약했어요'는?",
          choices: ["I have a reservation under the name Lee.", "I have reservation on name Lee.", "I booked name Lee under here.", "Reservation is Lee name for me."], answer: 0,
          why: "under the name ~ = ~ 이름으로 예약" },
        { q: "빈칸: Could I ___ my bags here after check-out?",
          choices: ["put", "stay", "leave", "take"], answer: 2,
          why: "leave my bags = 짐을 맡기다/두고 가다" },
        { q: "빈칸: What time is breakfast ___?",
          choices: ["serve", "served", "serving", "serves"], answer: 1,
          why: "be served = 제공되다 (수동태)" }
      ],
      mission: {
        situation: "예약한 이름으로 체크인하고 추가 요청을 합니다.",
        turns: [
          { partner: "Good evening. How can I help you?", partnerKo: "안녕하세요. 무엇을 도와드릴까요?", my: "Hi, I have a reservation under the name Lee. I'd like to check in.", myKo: "안녕하세요, 이 이름으로 예약했어요. 체크인하고 싶어요." },
          { partner: "Welcome, Mr. Lee. Would you like a room on a high floor?", partnerKo: "환영합니다, 이 고객님. 높은 층 방으로 드릴까요?", my: "Yes, please. Could I also leave my bags here after check-out?", myKo: "네, 부탁드려요. 체크아웃 후에 짐도 맡길 수 있나요?" },
          { partner: "Of course. Breakfast is from 7 to 10 a.m.", partnerKo: "물론이죠. 조식은 오전 7시부터 10시까지입니다.", my: "Great. What time is breakfast served on weekends?", myKo: "좋아요. 주말에는 조식이 몇 시에 나오나요?" }
        ]
      }
    },
    {
      id: "restaurant", name: "식당", emoji: "🍽️", tint: "orange",
      keywords: ["식당", "레스토랑", "음식점", "메뉴", "예약", "자리", "테이블", "음식", "저녁", "점심", "restaurant", "table", "menu", "reservation", "dinner", "lunch", "book a table"],
      expressions: [
        { en: "Do you have a table for two?", ko: "두 명 자리 있나요?", tip: "table for + 인원" },
        { en: "Could we see the menu, please?", ko: "메뉴판 좀 볼 수 있을까요?", tip: "see the menu" },
        { en: "What do you recommend?", ko: "뭐가 맛있어요?", tip: "추천을 물을 때 가장 쉬운 문장" },
        { en: "I'm allergic to nuts.", ko: "견과류 알레르기가 있어요.", tip: "be allergic to ~" },
        { en: "Could we get the check, please?", ko: "계산서 좀 주시겠어요?", tip: "check(미) / bill(영)" }
      ],
      drills: [
        { q: "식당에서 '두 명 자리 있나요?'는?",
          choices: ["Do you have a table for two?", "Do you have two table people?", "Is there table two persons?", "You have a table two?"], answer: 0,
          why: "a table for + 인원" },
        { q: "빈칸: I'm allergic ___ nuts.",
          choices: ["to", "with", "at", "on"], answer: 0,
          why: "be allergic to ~ = ~에 알레르기가 있다" },
        { q: "빈칸: Could we get the ___, please? (계산서)",
          choices: ["paper", "check", "count", "money"], answer: 1,
          why: "get the check = 계산서를 받다" }
      ],
      mission: {
        situation: "저녁에 두 명 예약하고 주문합니다.",
        turns: [
          { partner: "Good evening. Do you have a reservation?", partnerKo: "안녕하세요. 예약하셨나요?", my: "Yes, a table for two at 7 p.m. under the name Lee.", myKo: "네, 7시에 두 명, 이 이름으로 예약했어요." },
          { partner: "Right this way. Here's the menu.", partnerKo: "이쪽으로 오세요. 메뉴판입니다.", my: "Thank you. What do you recommend?", myKo: "감사합니다. 뭐가 맛있어요?" },
          { partner: "Our grilled fish is very popular.", partnerKo: "구운 생선이 아주 인기예요.", my: "Sounds good. I'll have that, and I'm allergic to nuts.", myKo: "좋네요. 그걸로 할게요. 그리고 견과류 알레르기가 있어요." }
        ]
      }
    },
    {
      id: "cafe", name: "카페 주문", emoji: "☕", tint: "orange",
      keywords: ["카페", "커피", "라떼", "아메리카노", "음료", "음료수", "테이크아웃", "포장", "cafe", "coffee", "latte", "americano", "drink", "takeout", "iced"],
      expressions: [
        { en: "Could I get an iced Americano?", ko: "아이스 아메리카노 한 잔 주세요.", tip: "Could I get ~ = 가장 무난한 주문" },
        { en: "Can I get that with less ice?", ko: "얼음 적게 넣어 주실 수 있나요?", tip: "with less ice = 얼음 적게" },
        { en: "For here, please.", ko: "매장에서 마실게요.", tip: "반대는 To go, please." },
        { en: "What size is that?", ko: "그건 어떤 사이즈인가요?", tip: "메뉴판을 못 봤을 때" },
        { en: "Could you warm this up?", ko: "이거 데워 주실 수 있나요?", tip: "warm up = 데우다" }
      ],
      drills: [
        { q: "카페에서 '얼음 적게 넣어 주세요'에 가장 가까운 말은?",
          choices: ["Can I get that with less ice?", "Can I get that with no ice more?", "Could you ice less for that?", "I want little ice in that please?"], answer: 0,
          why: "with less ice = 얼음 적게" },
        { q: "빈칸: ___ here, please. (매장에서 마실게요)",
          choices: ["For", "At", "In", "On"], answer: 0,
          why: "For here, please. = 매장에서 먹을게요" },
        { q: "빈칸: Could I ___ a hot latte?",
          choices: ["make", "get", "give", "buy"], answer: 1,
          why: "Could I get ~? = ~ 주세요" }
      ],
      mission: {
        situation: "카운터에서 음료와 옵션을 말하고 결제합니다.",
        turns: [
          { partner: "Hi, what can I get for you?", partnerKo: "안녕하세요, 무엇을 드릴까요?", my: "Hi, could I get a large iced latte with less ice?", myKo: "안녕하세요, 큰 아이스 라떼를 얼음 적게 해서 주실 수 있나요?" },
          { partner: "Sure. For here or to go?", partnerKo: "네. 매장에서 드시나요, 포장인가요?", my: "For here, please. And could you warm up a croissant?", myKo: "매장에서 마실게요. 그리고 크루아상 하나 데워 주실 수 있나요?" },
          { partner: "Of course. That'll be $7.50.", partnerKo: "물론이죠. 7달러 50센트입니다.", my: "Here's my card. Thank you!", myKo: "카드 여기 있어요. 감사합니다!" }
        ]
      }
    },
    {
      id: "shopping", name: "쇼핑", emoji: "🛍️", tint: "rose",
      keywords: ["쇼핑", "옷", "사이즈", "입어", "얼마", "시장", "면세점", "백화점", "가게", "shopping", "size", "try on", "how much", "store", "mall", "shirt", "shoes"],
      expressions: [
        { en: "How much is this?", ko: "이거 얼마예요?", tip: "가격 묻기 기본" },
        { en: "Do you have this in a larger size?", ko: "이거 더 큰 사이즈 있나요?", tip: "in a larger/smaller size" },
        { en: "Could I try this on?", ko: "이거 입어 봐도 될까요?", tip: "try on = 입어 보다" },
        { en: "It's too tight. Do you have another one?", ko: "너무 껴요. 다른 거 있나요?", tip: "too tight / too loose" },
        { en: "I'll take it.", ko: "이걸로 할게요.", tip: "사겠다고 할 때 한 마디" }
      ],
      drills: [
        { q: "'이거 입어 봐도 될까요?'는?",
          choices: ["Could I try this on?", "Could I try on this to you?", "Can I wearing this?", "May I try this wearing?"], answer: 0,
          why: "try on + 옷 = 입어 보다" },
        { q: "빈칸: Do you have this ___ a larger size?",
          choices: ["in", "at", "on", "of"], answer: 0,
          why: "in a larger size = 더 큰 사이즈로" },
        { q: "빈칸: It's too ___. Do you have a larger one? (너무 껴요)",
          choices: ["tight", "loose", "long", "short"], answer: 0,
          why: "too tight = 너무 끼다" }
      ],
      mission: {
        situation: "옷을 사러 가서 사이즈를 바꿔 달라고 합니다.",
        turns: [
          { partner: "Hi, can I help you find something?", partnerKo: "안녕하세요, 찾으시는 거 있으세요?", my: "Hi, how much is this shirt? And do you have it in a larger size?", myKo: "안녕하세요, 이 셔츠 얼마예요? 더 큰 사이즈도 있나요?" },
          { partner: "This one is $25. Let me check the back for a large.", partnerKo: "이건 25달러예요. 큰 사이즈 있는지 창고 확인해 볼게요.", my: "Thank you. Could I try it on when it's here?", myKo: "감사합니다. 오면 입어 봐도 될까요?" },
          { partner: "Sure. The fitting room is over there.", partnerKo: "네. 피팅룸은 저쪽에 있어요.", my: "It's too tight. Could I try the next size up instead? I'll take it if it fits.", myKo: "너무 껴요. 한 사이즈 위로 입어 봐도 될까요? 맞으면 이걸로 할게요." }
        ]
      }
    },
    {
      id: "hospital", name: "병원·약국", emoji: "🏥", tint: "green",
      keywords: ["병원", "의사", "약국", "약", "아파", "증상", "감기", "두통", "열", "진료", "아픈", "hospital", "doctor", "pharmacy", "sick", "pain", "medicine", "clinic", "hurt"],
      expressions: [
        { en: "I'd like to make an appointment.", ko: "진료 예약을 하고 싶어요.", tip: "make an appointment = 예약하다" },
        { en: "I've had a headache for two days.", ko: "이틀째 두통이 있어요.", tip: "have had ~ for + 기간" },
        { en: "It hurts when I swallow.", ko: "삼킬 때 아파요.", tip: "It hurts when ~ = ~할 때 아파요" },
        { en: "Do I need a prescription for this?", ko: "이거 처방전이 필요한가요?", tip: "prescription = 처방전" },
        { en: "How often should I take this medicine?", ko: "이 약은 얼마나 자주 먹어야 하나요?", tip: "how often = 얼마나 자주" }
      ],
      drills: [
        { q: "의사에게 증상을 말할 때 가장 자연스러운 문장은?",
          choices: ["I've had a headache for two days.", "I have headache two days have.", "I am headache since two days.", "I had headache for two days ago."], answer: 0,
          why: "I've had ~ for + 기간 = 기간째 계속" },
        { q: "빈칸: It hurts ___ I swallow.",
          choices: ["when", "what", "which", "who"], answer: 0,
          why: "when = ~할 때" },
        { q: "빈칸: Do I need a ___ for this medicine?",
          choices: ["receipt", "recipe", "prescription", "description"], answer: 2,
          why: "prescription = 처방전" }
      ],
      mission: {
        situation: "접수처에서 예약하고 의사에게 증상을 말합니다.",
        turns: [
          { partner: "Hello, do you have an appointment?", partnerKo: "안녕하세요, 예약하셨나요?", my: "Not yet. I'd like to make an appointment. I've had a sore throat for three days.", myKo: "아직요. 진료 예약을 하고 싶어요. 3일째 목이 아파요." },
          { partner: "Do you have a fever or a cough?", partnerKo: "열이나 기침은 있으세요?", my: "I have a slight fever, and it hurts when I swallow.", myKo: "약간의 열이 있고, 삼킬 때 아파요." },
          { partner: "I'll prescribe some medicine. Take it twice a day after meals.", partnerKo: "약을 처방해 드릴게요. 하루 두 번 식후에 드세요.", my: "How often should I take this medicine? And do I need a prescription for it?", myKo: "이 약은 얼마나 자주 먹어야 하나요? 그리고 처방전이 필요한가요?" }
        ]
      }
    },
    {
      id: "phone", name: "전화·메일", emoji: "📱", tint: "blue",
      keywords: ["전화", "이메일", "메일", "문자", "약속", "통화", "예약 변경", "일정 변경", "phone", "call", "email", "text", "message", "appointment"],
      expressions: [
        { en: "Hello, this is Seungwoo calling.", ko: "안녕하세요, 승우입니다.", tip: "전화 첫 인사" },
        { en: "I'm calling about my reservation.", ko: "예약 건으로 전화드렸어요.", tip: "be calling about ~" },
        { en: "Would it be possible to change the date?", ko: "날짜를 바꿀 수 있을까요?", tip: "Would it be possible to ~" },
        { en: "Could you say that again, please?", ko: "다시 한 번 말씀해 주시겠어요?", tip: "못 들었을 때" },
        { en: "I'll send you an email with the details.", ko: "자세한 내용은 이메일로 보내 드릴게요.", tip: "with the details" }
      ],
      drills: [
        { q: "전화를 받았을 때 '안녕하세요, 승우입니다'는?",
          choices: ["Hello, this is Seungwoo calling.", "Hello, I am Seungwoo calling you.", "Hello, here is calling Seungwoo.", "Hello, Seungwoo is call."], answer: 0,
          why: "This is ~ calling. = 전화한 사람은 ~입니다" },
        { q: "빈칸: I'm calling ___ my reservation.",
          choices: ["about", "for", "to", "on"], answer: 0,
          why: "call about ~ = ~ 건으로 전화하다" },
        { q: "빈칸: Would it be ___ to change the date?",
          choices: ["able", "can", "possible", "maybe"], answer: 2,
          why: "Would it be possible to + 동사원형" }
      ],
      mission: {
        situation: "가게에 전화를 걸어 예약 날짜를 바꿉니다.",
        turns: [
          { partner: "Good morning, Green Clinic. How can I help you?", partnerKo: "안녕하세요, 그린의원입니다. 무엇을 도와드릴까요?", my: "Hi, this is Seungwoo calling. I'm calling about my appointment.", myKo: "안녕하세요, 승우입니다. 예약 건으로 전화드렸어요." },
          { partner: "Sure. When is your appointment now?", partnerKo: "네. 지금 예약이 언제세요?", my: "It's tomorrow at 2 p.m. Would it be possible to change the date to Friday?", myKo: "내일 2시인데요. 날짜를 금요일로 바꿀 수 있을까요?" },
          { partner: "We have 10 a.m. on Friday. Does that work?", partnerKo: "금요일 오전 10시가 가능해요. 괜찮으세요?", my: "Yes, that works. Could you say that again to confirm? So Friday at 10 a.m.", myKo: "네, 괜찮아요. 확인차 다시 한 번 말씀해 주시겠어요? 금요일 오전 10시죠." }
        ]
      }
    },
    {
      id: "meeting", name: "회의·발표", emoji: "📊", tint: "purple",
      keywords: ["회의", "미팅", "발표", "프레젠테이션", "팀", "보고", "프로젝트", "마감", "일정", "meeting", "presentation", "project", "schedule", "deadline", "report", "team"],
      expressions: [
        { en: "Let's get started.", ko: "시작해 볼까요?", tip: "회의 시작 신호" },
        { en: "I'd like to share our progress.", ko: "진행 상황을 공유하고 싶습니다.", tip: "share progress" },
        { en: "Could we push the deadline to next Friday?", ko: "마감을 다음 주 금요일로 미룰 수 있을까요?", tip: "push the deadline = 마감을 미루다" },
        { en: "What do you think about this plan?", ko: "이 계획 어떻게 생각하세요?", tip: "의견 묻기" },
        { en: "Let's follow up next week.", ko: "다음 주에 후속 논의하죠.", tip: "follow up = 후속 조치하다" }
      ],
      drills: [
        { q: "회의에서 '이 계획 어떻게 생각하세요?'는?",
          choices: ["What do you think about this plan?", "What is your think about this plan?", "How do you thinking this plan?", "What you think this plan?"], answer: 0,
          why: "What do you think about ~?" },
        { q: "빈칸: Could we push the ___ to next Friday?",
          choices: ["deadline", "dateline", "dead end", "due time"], answer: 0,
          why: "push the deadline = 마감을 미루다" },
        { q: "빈칸: Let's follow ___ next week.",
          choices: ["on", "up", "over", "to"], answer: 1,
          why: "follow up = 후속 조치하다" }
      ],
      mission: {
        situation: "팀 회의에서 일정과 마감을 조율합니다.",
        turns: [
          { partner: "Let's get started. Could you share your progress first?", partnerKo: "시작하죠. 먼저 진행 상황을 공유해 주시겠어요?", my: "Sure. I'd like to share our progress. The design is done, and the report is almost ready.", myKo: "네. 진행 상황을 공유하겠습니다. 디자인은 끝났고 보고서는 거의 준비됐어요." },
          { partner: "We might need more time for testing.", partnerKo: "테스트에 시간이 좀 더 필요할 것 같아요.", my: "I agree. Could we push the deadline to next Friday?", myKo: "동의해요. 마감을 다음 주 금요일로 미룰 수 있을까요?" },
          { partner: "That works. Any other questions?", partnerKo: "괜찮아요. 다른 질문 있나요?", my: "What do you think about this plan? Let's follow up next week to confirm.", myKo: "이 계획 어떻게 생각하세요? 확정을 위해 다음 주에 후속 논의하죠." }
        ]
      }
    },
    {
      id: "smalltalk", name: "자기소개·잡담", emoji: "💬", tint: "yellow",
      keywords: ["자기소개", "취미", "주말", "안부", "날씨", "처음", "친구", "인사", "이름", "small talk", "hobby", "weekend", "weather", "introduce", "friend", "name"],
      expressions: [
        { en: "Nice to meet you. I'm Seungwoo.", ko: "만나서 반가워요. 승우입니다.", tip: "첫인사 기본" },
        { en: "I'm from Seoul, Korea.", ko: "한국 서울에서 왔어요.", tip: "be from ~" },
        { en: "I'm into hiking these days.", ko: "요즘 등산에 빠졌어요.", tip: "be into ~" },
        { en: "How was your weekend?", ko: "주말 어떻게 보냈어요?", tip: "스몰토크 질문 1순위" },
        { en: "What do you do in your free time?", ko: "여가 시간에 뭐 해요?", tip: "in your free time" }
      ],
      drills: [
        { q: "'만나서 반가워요'로 알맞은 말은?",
          choices: ["Nice to meet you.", "Nice to see your face.", "Good to meet for you.", "Nice meeting your."], answer: 0,
          why: "Nice to meet you. = 첫 만남 인사" },
        { q: "빈칸: I'm ___ Seoul, Korea.",
          choices: ["at", "from", "of", "on"], answer: 1,
          why: "be from + 고향" },
        { q: "빈칸: I'm ___ hiking these days.",
          choices: ["into", "on", "at", "for"], answer: 0,
          why: "be into ~ = ~에 빠져 있다" }
      ],
      mission: {
        situation: "모임에서 처음 만난 사람과 3턴 스몰토크를 합니다.",
        turns: [
          { partner: "Hi, I don't think we've met. I'm Minji.", partnerKo: "안녕하세요, 처음 뵙겠어요. 민지예요.", my: "Nice to meet you, Minji. I'm Seungwoo. I'm from Seoul, Korea.", myKo: "만나서 반가워요, 민지 씨. 승우입니다. 한국 서울에서 왔어요." },
          { partner: "Nice to meet you too. What do you do in your free time?", partnerKo: "저도 반가워요. 여가 시간에 뭐 하세요?", my: "I'm into hiking these days. How was your weekend?", myKo: "요즘 등산에 빠졌어요. 주말은 어떻게 보내셨어요?" },
          { partner: "I went to a small concert with friends.", partnerKo: "친구들이랑 작은 공연에 다녀왔어요.", my: "That sounds fun! I like listening to music too. What kind of music do you like?", myKo: "재미있었겠네요! 저도 음악 듣는 걸 좋아해요. 어떤 음악 좋아하세요?" }
        ]
      }
    },
    {
      id: "delivery", name: "배달·주소", emoji: "📦", tint: "orange",
      keywords: ["배달", "주소", "포장", "픽업", "패키지", "택배", "도착", "delivery", "address", "pickup", "takeout", "package", "order"],
      expressions: [
        { en: "I'd like to order for delivery.", ko: "배달 주문하고 싶어요.", tip: "for delivery" },
        { en: "Could you leave it at the door?", ko: "문 앞에 놓아 주실 수 있나요?", tip: "leave it at the door" },
        { en: "Here's my address.", ko: "제 주소 여기 있어요.", tip: "주소를 건넬 때" },
        { en: "How long will it take to arrive?", ko: "도착까지 얼마나 걸려요?", tip: "take to arrive" },
        { en: "I'm calling about my missing order.", ko: "주문이 안 와서 전화드렸어요.", tip: "missing order" }
      ],
      drills: [
        { q: "'문 앞에 놓아 주세요'는?",
          choices: ["Could you leave it at the door?", "Could you put it on the door?", "Can you leaving it at door?", "Do you leave it the door?"], answer: 0,
          why: "leave it at the door = 문 앞에 두다" },
        { q: "빈칸: How long will it take to ___?",
          choices: ["arrive", "arriving", "arrival", "arrived"], answer: 0,
          why: "take to + 동사원형" },
        { q: "빈칸: I'm calling about my ___ order. (안 온 주문)",
          choices: ["missed", "missing", "losted", "gone"], answer: 1,
          why: "missing order = 오지 않은 주문" }
      ],
      mission: {
        situation: "전화로 배달을 주문하고 요청을 전달합니다.",
        turns: [
          { partner: "Thank you for calling. What would you like to order?", partnerKo: "전화 주셔서 감사해요. 무엇을 주문하시겠어요?", my: "Hi, I'd like to order for delivery. One kimchi fried rice, please.", myKo: "안녕하세요, 배달 주문하고 싶어요. 김치볶음밥 하나요." },
          { partner: "Sure. What's your address?", partnerKo: "네. 주소가 어떻게 되세요?", my: "It's 12 Sinchon-ro. Could you leave it at the door?", myKo: "신촌로 12번지예요. 문 앞에 놓아 주실 수 있나요?" },
          { partner: "No problem. It'll take about 30 minutes.", partnerKo: "문제없어요. 30분 정도 걸려요.", my: "Great. How long will it take to arrive if it's raining?", myKo: "좋아요. 비가 오면 도착까지 얼마나 걸려요?" }
        ]
      }
    },
    {
      id: "travel", name: "여행·관광", emoji: "🧳", tint: "green",
      keywords: ["여행", "관광", "투어", "표", "티켓", "sightseeing", "travel", "tour", "ticket", "trip", "itinerary", "museum"],
      expressions: [
        { en: "Two tickets for the city tour, please.", ko: "시티 투어 표 두 장 주세요.", tip: "표는 tickets" },
        { en: "What time does the tour start?", ko: "투어는 몇 시에 시작해요?", tip: "start" },
        { en: "Is there a discount for students?", ko: "학생 할인 있나요?", tip: "discount for ~" },
        { en: "Could you take a photo of us?", ko: "저희 사진 좀 찍어 주시겠어요?", tip: "take a photo of ~" },
        { en: "Where is the best place to see the sunset?", ko: "일몰 보기 가장 좋은 곳이 어디예요?", tip: "the best place to + 동사" }
      ],
      drills: [
        { q: "'저희 사진 좀 찍어 주시겠어요?'는?",
          choices: ["Could you take a photo of us?", "Could you take photo for us you?", "Can you photographing us?", "Would you take us a photo?"], answer: 0,
          why: "take a photo of + 사람" },
        { q: "빈칸: Is there a discount ___ students?",
          choices: ["for", "to", "of", "with"], answer: 0,
          why: "a discount for + 대상" },
        { q: "빈칸: What time does the tour ___?",
          choices: ["starting", "start", "starts", "started"], answer: 1,
          why: "does + 동사원형 start" }
      ],
      mission: {
        situation: "관광 안내소에서 투어 표를 사고 일정을 묻습니다.",
        turns: [
          { partner: "Hi, welcome to the city tour desk. How can I help you?", partnerKo: "안녕하세요, 시티 투어 데스크입니다. 무엇을 도와드릴까요?", my: "Hi, two tickets for the city tour, please. What time does the tour start?", myKo: "안녕하세요, 시티 투어 표 두 장 주세요. 투어는 몇 시에 시작해요?" },
          { partner: "The next tour is at 2 p.m. and it takes two hours.", partnerKo: "다음 투어는 오후 2시이고 두 시간 걸려요.", my: "Great. Is there a discount for students?", myKo: "좋아요. 학생 할인 있나요?" },
          { partner: "Yes, 10% off with a student ID.", partnerKo: "네, 학생증이 있으면 10% 할인돼요.", my: "Perfect. Where is the best place to see the sunset after the tour?", myKo: "완벽해요. 투어 후에 일몰 보기 가장 좋은 곳이 어디예요?" }
        ]
      }
    },
    {
      id: "tech", name: "와이파이·앱", emoji: "📶", tint: "purple",
      keywords: ["와이파이", "비밀번호", "인터넷", "앱", "로그인", "고장", "수리", "충전", "wifi", "password", "internet", "app", "login", "broken", "charge", "support"],
      expressions: [
        { en: "Excuse me, what's the Wi-Fi password?", ko: "실례지만 와이파이 비밀번호가 뭐예요?", tip: "Wi-Fi password" },
        { en: "The internet isn't working.", ko: "인터넷이 안 돼요.", tip: "isn't working" },
        { en: "Could you help me log in?", ko: "로그인 도와주실 수 있나요?", tip: "help me + 동사" },
        { en: "My phone won't charge.", ko: "휴대폰이 충전되지 않아요.", tip: "won't + 동사 = ~되지 않아요" },
        { en: "Is there an outlet I can use?", ko: "쓸 수 있는 콘센트가 있나요?", tip: "outlet = 콘센트" }
      ],
      drills: [
        { q: "'인터넷이 안 돼요'는?",
          choices: ["The internet isn't working.", "Internet is not work.", "The internet doesn't working.", "Internet no working."], answer: 0,
          why: "isn't working = 작동하지 않는다" },
        { q: "빈칸: Could you help me ___ in?",
          choices: ["log", "logging", "to log", "logs"], answer: 0,
          why: "help me + 동사원형 log in" },
        { q: "빈칸: My phone won't ___. (충전되지 않아요)",
          choices: ["charge", "charging", "charged", "charger"], answer: 0,
          why: "won't + 동사원형 charge" }
      ],
      mission: {
        situation: "노트북이 인터넷에 연결되지 않아 직원에게 도움을 요청합니다.",
        turns: [
          { partner: "Hi, is everything okay?", partnerKo: "안녕하세요, 뭐 불편하신 거 있으세요?", my: "Excuse me, what's the Wi-Fi password? The internet isn't working.", myKo: "실례지만 와이파이 비밀번호가 뭐예요? 인터넷이 안 돼요." },
          { partner: "It's 'coffee1234'. Do you need help logging in?", partnerKo: "'coffee1234'예요. 로그인 도와드릴까요?", my: "Yes, please. Could you help me log in on my laptop?", myKo: "네, 부탁드려요. 노트북에 로그인하는 것 좀 도와주실 수 있나요?" },
          { partner: "Sure. Also, is your phone charging?", partnerKo: "물론이죠. 혹시 휴대폰은 충전되고 있나요?", my: "No, my phone won't charge. Is there an outlet I can use?", myKo: "아니요, 휴대폰이 충전되지 않아요. 쓸 수 있는 콘센트가 있나요?" }
        ]
      }
    },
    {
      id: "generic", name: "맞춤 표현", emoji: "✨", tint: "yellow",
      keywords: [],
      expressions: [
        { en: "I'm not sure how to say this, but I need help with this.", ko: "어떻게 말할지 모르겠지만, 이 일로 도움이 필요해요.", tip: "막힐 때 시간을 버는 문장" },
        { en: "Could you say that more slowly, please?", ko: "조금 더 천천히 말씀해 주시겠어요?", tip: "못 알아들었을 때" },
        { en: "Could you write that down for me?", ko: "종이에 적어 주실 수 있나요?", tip: "말이 막힐 때" },
        { en: "I'm sorry, I don't understand. Could you explain it again?", ko: "죄송하지만 이해가 안 됐어요. 다시 설명해 주시겠어요?", tip: "다시 묻기" },
        { en: "Would it be possible to get some help with this?", ko: "이 일 좀 도와주실 수 있을까요?", tip: "도움 요청" }
      ],
      drills: [
        { q: "못 알아들었을 때 가장 공손한 말은?",
          choices: ["Could you say that more slowly, please?", "Say slow please to me.", "You speak more slower.", "Can you speaking slowly?"], answer: 0,
          why: "Could you + 동사원형, please? = 가장 공손한 요청" },
        { q: "빈칸: Could you write that ___ for me?",
          choices: ["down", "in", "on", "up"], answer: 0,
          why: "write down = 적어 두다" },
        { q: "빈칸: I'm looking ___ someone who can help me.",
          choices: ["at", "for", "to", "after"], answer: 1,
          why: "look for = 찾다" }
      ],
      mission: {
        situation: "상대에게 상황을 설명하고 도움을 요청합니다.",
        turns: [
          { partner: "Hi, do you need some help?", partnerKo: "안녕하세요, 도움이 필요하세요?", my: "Yes, please. I'm not sure how to say this, but I need help with this.", myKo: "네, 부탁드려요. 어떻게 말할지 모르겠지만, 이 일로 도움이 필요해요." },
          { partner: "Sure. Could you tell me a bit more?", partnerKo: "네. 조금 더 설명해 주시겠어요?", my: "Sorry, I don't understand. Could you say that more slowly, please?", myKo: "죄송하지만 이해가 안 됐어요. 조금 더 천천히 말씀해 주시겠어요?" },
          { partner: "Of course. Tell me what you need.", partnerKo: "물론이죠. 뭘 원하시는지 말씀해 주세요.", my: "Would it be possible to get some help with this? Could you write that down for me?", myKo: "이 일 좀 도와주실 수 있을까요? 종이에 적어 주실 수 있나요?" }
        ]
      }
    }
  ];

  function catById(id) {
    for (var i = 0; i < CUSTOM_CATS.length; i++) if (CUSTOM_CATS[i].id === id) return CUSTOM_CATS[i];
    return CUSTOM_CATS[CUSTOM_CATS.length - 1];
  }
  /** 주제 문자열에서 카테고리 키워드를 찾아 점수를 매깁니다. (긴 키워드일수록 높은 점수) */
  function matchCategory(topic) {
    var t = String(topic || "").toLowerCase();
    var best = null;
    var bestScore = 0;
    var bestHits = [];
    CUSTOM_CATS.forEach(function (cat) {
      if (!cat.keywords.length) return;
      var hits = [];
      var score = 0;
      cat.keywords.forEach(function (k) {
        if (k && t.indexOf(String(k).toLowerCase()) >= 0) {
          hits.push(k);
          score += String(k).length;
        }
      });
      if (score > bestScore) {
        bestScore = score;
        best = cat;
        bestHits = hits;
      }
    });
    if (!best) {
      var g = catById("generic");
      return { cat: g, score: 0, hits: [] };
    }
    return { cat: best, score: bestScore, hits: bestHits };
  }

  /** 한 줄 주제 → 맞춤 레슨(핵심 표현 5 + 패턴 드릴 3 + 1:1 실전 대화 3턴) */
  function buildCustomLesson(rawTopic) {
    var topic = normTopic(rawTopic);
    if (!topic) return null;
    var m = matchCategory(topic);
    var cat = m.cat;
    var shortTitle = topic.length > 26 ? topic.slice(0, 26) + "…" : topic;
    return {
      topic: topic,
      title: shortTitle,
      emoji: cat.emoji,
      tint: cat.tint,
      catId: cat.id,
      catName: cat.name,
      matched: m.hits.slice(),
      expressions: cat.expressions.map(function (e) { return { en: e.en, ko: e.ko, tip: e.tip }; }),
      drills: cat.drills.map(function (d) { return { q: d.q, choices: d.choices.slice(), answer: d.answer, why: d.why }; }),
      mission: {
        title: "1:1 실전 대화 · " + shortTitle,
        situation: "주제 '" + shortTitle + "' — " + cat.mission.situation,
        turns: cat.mission.turns.map(function (t) {
          return { partner: t.partner, partnerKo: t.partnerKo, my: t.my, myKo: t.myKo };
        })
      }
    };
  }

  /* ============================================================
   * 3-b) 유닛 리프레셔 — 킹링고 단원 핵심 문장을 1~2분에 압축 복습
   * ============================================================ */
  function refresherPacks(data) {
    var D = data || global.KING_DATA;
    var course = D && D.courses && (D.courses.en || D.courses[Object.keys(D.courses)[0]]);
    var units = (course && course.units) || [];
    if (!units.length) return [];
    function cardOf(u, si) {
      if (!u || !u.sentences || !u.sentences.length) return null;
      var s = u.sentences[si % u.sentences.length];
      if (!s) return null;
      return { unitNo: u.no, unitTitle: u.title, emoji: u.emoji || "📘", text: s.text, ko: s.ko, tip: s.tip || "" };
    }
    function packFrom(id, title, emoji, desc, specs, si) {
      var cards = [];
      specs.forEach(function (ui) {
        var u = units[ui];
        var c = cardOf(u, typeof si === "function" ? si(ui) : (si || 0));
        if (c) cards.push(c);
      });
      if (!cards.length) return null;
      return { id: id, title: title, emoji: emoji, desc: desc, cards: cards };
    }
    var packs = [];
    var p1 = packFrom("ref1", "Day 1–5 · 인사~길 묻기", "👋", "첫 만남부터 길 묻기까지 핵심 5문장", [0, 1, 2, 3, 4], 0);
    var p2 = packFrom("ref2", "Day 6–10 · 쇼핑~전화와 약속", "🛍️", "쇼핑·일과·날씨·취미·전화 표현 5문장", [5, 6, 7, 8, 9], 0);
    var p3 = packFrom("ref3", "Day 11–14 · 감정~숫자와 시간", "🕰️", "감정·가족·여행·시간 표현 4문장", [10, 11, 12, 13], 0);
    var p4 = packFrom("ref4", "전체 핵심 6문장", "⭐", "14단원에서 고른 두 번째 문장 6개", [1, 3, 5, 7, 9, 12], 1);
    [p1, p2, p3, p4].forEach(function (p) { if (p) packs.push(p); });
    return packs;
  }

  global.KING_SPEAK26 = {
    DAILY_GOAL: DAILY_GOAL,
    LEVELS: LEVELS,
    levelPoints: levelPoints,
    levelFor: levelFor,
    DRILLS: DRILLS,
    drillById: drillById,
    drillSentence: drillSentence,
    QUEST_TIME: QUEST_TIME,
    QUEST_SETS: QUEST_SETS,
    questSetById: questSetById,
    gradeQuest: gradeQuest,
    CUSTOM_CHIPS: CUSTOM_CHIPS,
    CUSTOM_CATS: CUSTOM_CATS,
    catById: catById,
    matchCategory: matchCategory,
    buildCustomLesson: buildCustomLesson,
    refresherPacks: refresherPacks,
    normTopic: normTopic
  };
})(typeof window !== "undefined" ? window : globalThis);
