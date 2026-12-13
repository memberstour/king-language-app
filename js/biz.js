/* 킹링고 — 비즈니스·실무 사슬영어 (랭스쿨식 사슬 훈련)
 * 실무에서 바로 쓰는 문장을 3~4단계로 이어 붙이며 길게 말합니다.
 * 단계마다 blocks를 순서대로 조립하고, 듣기(TTS)와 따라 말하기 체크를 합니다.
 */
(function (global) {
  "use strict";

  var TOPICS = [
    {
      id: "biz-meeting", emoji: "🤝", title: "해외 미팅 시작", sub: "인사 → 안건 → 목표 → 순서 확인",
      stages: [
        {
          label: "1단계 · 인사", ko: "오늘 다들 참석해 주셔서 감사합니다.",
          text: "Thank you all for joining today.",
          blocks: ["Thank you all", "for joining today."],
          tip: "화상회의 첫 문장은 짧게. 'Thank you all for joining'만으로도 충분해요."
        },
        {
          label: "2단계 · 안건", ko: "안건은 세 가지입니다.",
          text: "We have three items on the agenda.",
          blocks: ["We have three items", "on the agenda."],
          tip: "agenda(안건)를 붙이면 회의 시작 문장이 완성돼요."
        },
        {
          label: "3단계 · 목표", ko: "오늘 목표는 출시일을 정하는 것입니다.",
          text: "Our goal today is to agree on the launch date.",
          blocks: ["Our goal today is", "to agree on the launch date."],
          tip: "Our goal today is to + 동사원형 — 목표를 한 문장으로 말해요."
        },
        {
          label: "4단계 · 순서 확인", ko: "다들 괜찮으시면 일정부터 짚고 넘어가겠습니다.",
          text: "Let's go over the schedule first, if that works for everyone.",
          blocks: ["Let's go over the schedule first,", "if that works for everyone."],
          tip: "if that works for everyone — 상대 배려를 한 마디 붙이는 표현이에요."
        }
      ]
    },
    {
      id: "biz-price", emoji: "💰", title: "가격·조건 협상", sub: "가격 묻기 → 수량 조건 → 제안 → 마무리",
      stages: [
        {
          label: "1단계 · 가격 묻기", ko: "최저가를 알려 주시겠어요?",
          text: "Could you tell me your best price?",
          blocks: ["Could you tell me", "your best price?"],
          tip: "Could you tell me ~? 로 물으면 정중하고 자연스러워요."
        },
        {
          label: "2단계 · 조건 말하기", ko: "이 수량에는 가격이 조금 높습니다.",
          text: "The price is a bit high for this quantity.",
          blocks: ["The price is a bit high", "for this quantity."],
          tip: "a bit high — '조금 높다'로 부드럽게 시작해요."
        },
        {
          label: "3단계 · 제안", ko: "50개를 주문하면 가격을 낮춰 주실 수 있나요?",
          text: "If we order fifty units, can you lower the price?",
          blocks: ["If we order fifty units,", "can you lower the price?"],
          tip: "If we order ~, can you ~? — 조건을 붙여 제안하는 틀입니다."
        },
        {
          label: "4단계 · 마무리 조건", ko: "배송비를 부담해 주시면 이번 주에 계약할 수 있습니다.",
          text: "We can sign this week if you cover the shipping.",
          blocks: ["We can sign this week", "if you cover the shipping."],
          tip: "cover the shipping — '배송비를 부담하다'. 계약 직전에 쓰는 문장이에요."
        }
      ]
    },
    {
      id: "biz-schedule", emoji: "📅", title: "일정 조율", sub: "가능한 때 → 내 일정 → 시차 → 확정",
      stages: [
        {
          label: "1단계 · 가능한 때", ko: "언제가 좋으실까요?",
          text: "When would be a good time for you?",
          blocks: ["When would be", "a good time for you?"],
          tip: "When is good for you?보다 한 단계 정중한 표현이에요."
        },
        {
          label: "2단계 · 내 일정", ko: "저는 화요일 오후 세 시 이후가 괜찮습니다.",
          text: "I'm free on Tuesday afternoon, after three.",
          blocks: ["I'm free on Tuesday afternoon,", "after three."],
          tip: "I'm free on + 요일 — 내 빈 시간을 먼저 말하면 빨라요."
        },
        {
          label: "3단계 · 시차", ko: "제 시간으로는 밤 아홉 시지만 들어갈 수 있습니다.",
          text: "That's nine in the evening for me, but I can join.",
          blocks: ["That's nine in the evening for me,", "but I can join."],
          tip: "for me를 붙이면 '내 시간대에서는'이라는 뜻이 돼요."
        },
        {
          label: "4단계 · 확정", ko: "귀하 시간 화요일 세 시에 통화로 정하겠습니다.",
          text: "Let's set the call for Tuesday at three your time.",
          blocks: ["Let's set the call", "for Tuesday at three your time."],
          tip: "your time — 상대 시간대 기준임을 꼭 밝혀요."
        }
      ]
    },
    {
      id: "biz-present", emoji: "📊", title: "프레젠테이션 핵심", sub: "시작 → 핵심 → 근거 → 요청",
      stages: [
        {
          label: "1단계 · 시작", ko: "오늘은 새 계획을 보여 드리려 합니다.",
          text: "Today I'd like to show you our new plan.",
          blocks: ["Today I'd like to show you", "our new plan."],
          tip: "I'd like to + 동사원형 — 발표 첫 문장의 기본형이에요."
        },
        {
          label: "2단계 · 핵심 먼저", ko: "핵심은 간단합니다. 더 빨리 움직여야 합니다.",
          text: "The main point is simple: we need to move faster.",
          blocks: ["The main point is simple:", "we need to move faster."],
          tip: "결론을 먼저 말하면 듣는 사람이 편해요."
        },
        {
          label: "3단계 · 근거", ko: "테스트 사용자는 작업을 두 배 빠르게 끝냈습니다.",
          text: "Our test users finished the task twice as fast.",
          blocks: ["Our test users", "finished the task twice as fast."],
          tip: "twice as fast — '두 배 빠르게'. 숫자로 말하면 힘이 생겨요."
        },
        {
          label: "4단계 · 요청", ko: "그래서 시작할 작은 예산을 요청드리고 싶습니다.",
          text: "So I'd like to ask for a small budget to start.",
          blocks: ["So I'd like to ask", "for a small budget to start."],
          tip: "ask for + 명사 — 발표 끝에 요청을 분명히 남겨요."
        }
      ]
    },
    {
      id: "biz-email", emoji: "✉️", title: "영문 이메일 회신", sub: "회신 시작 → 확인 → 요청 → 맺음",
      stages: [
        {
          label: "1단계 · 회신 시작", ko: "새 주문에 대한 메일 감사합니다.",
          text: "Thank you for your email about the new order.",
          blocks: ["Thank you for your email", "about the new order."],
          tip: "Thank you for your email about ~ — 회신 첫 줄 공식이에요."
        },
        {
          label: "2단계 · 확인", ko: "내용을 확인했고 모두 맞습니다.",
          text: "I've checked the details, and everything looks correct.",
          blocks: ["I've checked the details,", "and everything looks correct."],
          tip: "I've checked ~ — 확인했다는 사실을 먼저 알려요."
        },
        {
          label: "3단계 · 요청", ko: "금요일까지 인보이스를 보내 주시겠어요?",
          text: "Could you send the invoice by Friday?",
          blocks: ["Could you send", "the invoice by Friday?"],
          tip: "by Friday — '금요일까지'(그때까지 완료)라는 뜻이에요."
        },
        {
          label: "4단계 · 맺음", ko: "곧 답장 기다리겠습니다.",
          text: "I look forward to hearing from you soon.",
          blocks: ["I look forward to", "hearing from you soon."],
          tip: "look forward to + -ing — to 뒤에는 동명사가 와요."
        }
      ]
    },
    {
      id: "biz-call", emoji: "📞", title: "전화·화상 회의 마무리", sub: "정리 → 할 일 → 다음 회의 → 인사",
      stages: [
        {
          label: "1단계 · 정리", ko: "오늘 합의한 내용을 짚어 보겠습니다.",
          text: "Let me go over what we agreed today.",
          blocks: ["Let me go over", "what we agreed today."],
          tip: "go over — '짚어 보다'. 회의 마무리의 첫 문장이에요."
        },
        {
          label: "2단계 · 할 일 나누기", ko: "제가 파일을 보내고, 그쪽에서 숫자를 확인해 주세요.",
          text: "I'll send the file, and you'll check the numbers.",
          blocks: ["I'll send the file,", "and you'll check the numbers."],
          tip: "I'll ~ and you'll ~ — 역할을 나눠 말하면 오해가 없어요."
        },
        {
          label: "3단계 · 다음 회의", ko: "다음 주 월요일 같은 시간에 다시 만나요.",
          text: "Let's meet again next Monday at the same time.",
          blocks: ["Let's meet again", "next Monday at the same time."],
          tip: "at the same time — 같은 시간에 또 만나자는 약속 표현이에요."
        },
        {
          label: "4단계 · 마무리 인사", ko: "감사합니다 여러분. 좋은 하루 보내세요.",
          text: "Thank you, everyone. Have a great day.",
          blocks: ["Thank you, everyone.", "Have a great day."],
          tip: "Have a great day — 전화를 끊기 전 마지막 한마디로 좋아요."
        }
      ]
    },
    {
      id: "biz-quote", emoji: "🧾", title: "견적·납기 확인", sub: "견적 문의 → 납기 → 포함 조건 → 결정",
      stages: [
        {
          label: "1단계 · 견적 문의", ko: "웹 페이지 열 장 견적을 받고 싶습니다.",
          text: "We'd like a quote for ten web pages.",
          blocks: ["We'd like a quote", "for ten web pages."],
          tip: "a quote for ~ — 견적을 요청하는 가장 간단한 틀이에요."
        },
        {
          label: "2단계 · 납기", ko: "완성까지 얼마나 걸릴까요?",
          text: "How long would it take to finish?",
          blocks: ["How long would it take", "to finish?"],
          tip: "How long would it take to + 동사원형 — 기간을 물어요."
        },
        {
          label: "3단계 · 포함 조건", ko: "견적에는 호스팅과 지원이 포함되어야 합니다.",
          text: "The quote should include hosting and support.",
          blocks: ["The quote should include", "hosting and support."],
          tip: "should include ~ — 빠지면 안 되는 조건을 못 박아요."
        },
        {
          label: "4단계 · 결정", ko: "가격이 맞으면 다음 달에 시작할 수 있습니다.",
          text: "If the price is right, we can start next month.",
          blocks: ["If the price is right,", "we can start next month."],
          tip: "If the price is right — 조건부로 결정을 내리는 표현이에요."
        }
      ]
    }
  ];

  function indexBy(list, key) {
    var map = {};
    list.forEach(function (x) { map[x[key]] = x; });
    return map;
  }

  var byId = indexBy(TOPICS, "id");

  function stagesOf(topic) { return (topic && topic.stages) || []; }

  function totalStages() {
    var n = 0;
    TOPICS.forEach(function (t) { n += t.stages.length; });
    return n;
  }

  global.KING_BIZ = {
    version: 1,
    topics: TOPICS,
    /** 주제 6개 이상 · 주제마다 3~4단계 */
    count: TOPICS.length,
    totalStages: totalStages,
    byId: function (id) { return byId[id] || null; },
    firstId: function () { return TOPICS[0].id; },
    nextId: function (id) {
      var i = TOPICS.map(function (t) { return t.id; }).indexOf(id);
      if (i < 0) return TOPICS[0].id;
      return TOPICS[(i + 1) % TOPICS.length].id;
    },
    stageText: function (stage, picked) {
      return picked.map(function (bi) { return stage.blocks[bi]; }).join(" ");
    }
  };
})(typeof window !== "undefined" ? window : this);
