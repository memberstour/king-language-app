/* 킹링고 — v23 프락티카(Praktika)식 3종
 *  1) 교정 톤 3단계 (부드럽게 · 균형 · 엄격하게) — 대화를 끊지 않고 매 턴 교정
 *  2) 한국어 설명 ON/OFF 보조 + 막힐 때 답변 힌트 칩
 *  3) 내 주제·사진 즉석 회화 + 문장 속 단어를 눌러 내 단어장(복습 큐)에 담기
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

  function trunc(s, n) {
    var t = String(s || "").replace(/\s+/g, " ").trim();
    return t.length > n ? t.slice(0, n - 1) + "…" : t;
  }

  /* ============================================================
   * 1) 교정 톤 3단계
   * ============================================================ */

  var TONES = [
    {
      id: "soft", ko: "부드럽게", en: "Soft", emoji: "🌤",
      desc: "칭찬이 먼저예요. 고칠 점은 한 가지만 살짝 짚어요.",
      short: "칭찬 먼저 · 고칠 점 1개"
    },
    {
      id: "balanced", ko: "균형", en: "Balanced", emoji: "⚖️",
      desc: "더 자연스러운 표현과 문법 1~2개를 짚어요.",
      short: "표현 + 문법 1~2개"
    },
    {
      id: "strict", ko: "엄격하게", en: "Strict", emoji: "🎯",
      desc: "문법·어휘·문장부호까지 모두 짚고 길이도 봐요.",
      short: "실수 모두 짚기"
    }
  ];

  function toneById(id) {
    for (var i = 0; i < TONES.length; i++) if (TONES[i].id === id) return TONES[i];
    return TONES[1];
  }

  var VOCAB_TIPS = [
    { re: /\bvery\s+good\b/i, msg: "very good보다 great·excellent가 더 자연스러워요." },
    { re: /(^|[^a-z])good([^a-z]|$)/i, msg: "good 대신 great·helpful·fun처럼 구체적인 형용사를 써 보세요." },
    { re: /(^|[^a-z])nice([^a-z]|$)/i, msg: "nice보다 lovely·pleasant처럼 느낌이 살아나는 말이 좋아요." },
    { re: /(^|[^a-z])things?([^a-z]|$)/i, msg: "thing 대신 무엇인지 구체적인 명사를 써 보세요." },
    { re: /\ba lot of\b/i, msg: "a lot of도 좋아요. 글에서는 many·much도 써 보세요." },
    { re: /\bvery\s+(big|small|happy|tired)\b/i, msg: "very big → huge, very tired → exhausted처럼 한 단어로 바꿔 보세요." }
  ];

  /** 문장 자체에서 찾는 엄격 모드 점검 (문장부호·대문자·반복·길이) */
  function strictIssues(text) {
    var out = [];
    var t = String(text || "").trim();
    if (!t) return out;
    if (/^[a-z]/.test(t)) out.push({ kind: "punct", text: "문장 첫 글자는 대문자로 시작해요." });
    if (!/[.!?]$/.test(t)) out.push({ kind: "punct", text: "문장 끝에는 마침표(. ? !)를 찍어요." });
    if (/(\b[a-z']+\b)\s+\1\b/i.test(t)) out.push({ kind: "punct", text: "같은 단어를 두 번 말했어요. 하나는 지워요." });
    var n = words(t).length;
    if (n > 0 && n < 5) out.push({ kind: "length", text: "5단어 이상으로 조금 더 길게 말해 보세요." });
    if (n >= 16) out.push({ kind: "length", text: "한 문장이 길어요. 두 문장으로 나눠 말하면 더 또렷해요." });
    // 같은 낱말에 대한 잔소리가 겹치지 않게 한 번만 짚습니다.
    var said = {};
    VOCAB_TIPS.forEach(function (v, i) {
      if (!v.re.test(t)) return;
      if (i > 0 && said[0] && /good/i.test(t)) return;
      said[i] = 1;
      out.push({ kind: "vocab", text: v.msg });
    });
    return out;
  }

  /**
   * 한 턴의 채점 결과(KING_TUTOR.scoreTurn)를 선택한 톤의 교정 피드백으로 바꿉니다.
   * 반환: { tone, head, lines:[{label, kind, text, ko, why}], reveal }
   */
  function feedback(res, toneId) {
    var tone = toneById(toneId);
    var r = res || {};
    var text = String(r.text || "").trim();
    var notes = Array.isArray(r.notes) ? r.notes : [];
    var grammar = notes.filter(function (n) { return n && n.kind === "grammar"; });
    var speak = notes.filter(function (n) { return n && (n.kind === "pron" || n.kind === "fluency"); });
    var good = notes.filter(function (n) { return n && n.kind === "good"; });
    var way = r.way || null;
    var total = Number(r.total) || 0;
    var lines = [];
    var head = "";

    if (tone.id === "soft") {
      head = total >= 70 ? "좋아요! 아주 잘 말했어요 👍" : "좋아요, 말해 본 것부터 칭찬이에요 👍";
      if (grammar.length) {
        lines.push({ label: "한 가지만", kind: "grammar", text: "조금만 더 정확히 하면 — " + grammar[0].text });
      } else if (speak.length) {
        lines.push({ label: "한 가지만", kind: "speak", text: speak[0].text });
      } else if (way) {
        lines.push({ label: "이렇게도 말해요", kind: "way", text: "아래 추천 표현이 조금 더 자연스러워요. 한 번 소리 내어 읽어 보세요.", ko: way.ko });
      } else {
        lines.push({ label: "칭찬", kind: "good", text: "문장이 깔끔해요. 이대로 계속 말해 봐요." });
      }
    } else if (tone.id === "balanced") {
      head = "잘 말했어요. 한두 군데만 다듬어 볼게요.";
      grammar.slice(0, 2).forEach(function (g) {
        lines.push({ label: "문법", kind: "grammar", text: g.text });
      });
      speak.slice(0, 1).forEach(function (s) {
        lines.push({ label: "말하기", kind: "speak", text: s.text });
      });
      if (!lines.length && way) {
        lines.push({ label: "더 자연스러운 표현", kind: "way", text: "아래 추천 표현이 조금 더 자연스러워요.", ko: way.ko, why: way.why });
      }
      if (!lines.length) {
        lines.push({ label: "통과", kind: "good", text: "고칠 곳이 없었어요. 문장이 자연스러워요." });
      }
      good.slice(0, 1).forEach(function (g) {
        lines.push({ label: "좋아요", kind: "good", text: g.text });
      });
    } else {
      head = "엄격 모드 — 고칠 점을 모두 짚어요.";
      grammar.forEach(function (g) {
        lines.push({ label: "문법", kind: "grammar", text: g.text });
      });
      strictIssues(text).forEach(function (s) {
        lines.push({ label: s.kind === "vocab" ? "어휘" : s.kind === "punct" ? "문장부호" : "길이", kind: s.kind, text: s.text });
      });
      speak.forEach(function (s) {
        lines.push({ label: "말하기", kind: "speak", text: s.text });
      });
      if (way) {
        lines.push({
          label: "표현", kind: "way",
          text: "아래 ‘추천 표현’이 더 자연스러워요. 내 문장과 나란히 비교해 보세요.",
          ko: way.ko, why: way.why
        });
      }
      if (!lines.length) {
        lines.push({ label: "통과", kind: "good", text: "문법·어휘·문장부호 모두 통과예요. 이 정도면 충분해요." });
      }
    }

    // 같은 문장을 이미 최댓값으로 말했을 때의 칭찬은 항상 붙입니다.
    if (!lines.length && good.length) lines.push({ label: "좋아요", kind: "good", text: good[0].text });

    return {
      tone: tone,
      toneId: tone.id,
      head: head,
      lines: lines,
      count: lines.length,
      strictCount: tone.id === "strict" ? lines.length : 0
    };
  }

  /** 톤에 따라 튜터의 한마디 반응 강도를 바꿉니다. */
  function reactionKind(toneId, total) {
    var t = Number(total) || 0;
    if (toneId === "soft") return t >= 50 ? "praise" : "nudge";
    if (toneId === "strict") return t >= 85 ? "praise" : "nudge";
    return t >= 70 ? "praise" : "nudge";
  }

  /* ============================================================
   * 2) 막힐 때 답변 힌트 칩
   * ============================================================ */

  /**
   * 한 턴의 힌트 칩을 2~3개 돌려줍니다.
   * - hint: 입력창에 그대로 넣어 고쳐 쓸 수 있는 문장
   * - start: 첫 단어만 (아주 막혔을 때)
   */
  function hintChips(turn, opts) {
    var o = opts || {};
    var t = turn || {};
    var chips = (Array.isArray(t.chips) ? t.chips : []).filter(function (c) { return c; });
    var out = [];
    chips.slice(0, o.max || 3).forEach(function (c, i) {
      out.push({ id: "h" + i, hint: c, label: c, kind: "full" });
    });
    if (out.length < 2 && t.better && t.better.en) {
      out.push({ id: "h" + out.length, hint: t.better.en, label: t.better.en, kind: "better" });
    }
    return out;
  }

  /* ============================================================
   * 3) 내 사진·주제 즉석 회화
   * ============================================================ */

  function turn(q, ko, chips, betterEn, betterKo, why, followEn, followKo) {
    return {
      q: q, ko: ko, chips: chips,
      better: { en: betterEn, ko: betterKo, why: why },
      follow: { en: followEn, ko: followKo }
    };
  }

  var SCENES = [
    {
      id: "cafe", emoji: "☕", title: "카페에서", ko: "주문하고 자리 잡기", tint: "amber",
      keywords: ["카페", "커피", "라떼", "아메리카노", "디저트", "빵", "스타벅스", "cafe", "coffee"],
      greet: { en: "Let's practice this cafe scene. I'm the barista — answer in English.", ko: "카페 장면으로 연습해요. 제가 점원이에요. 영어로 답해 보세요." },
      turns: [
        turn("What can I get for you today?", "오늘 뭐 드릴까요?",
          ["A latte, please.", "I'd like an iced Americano.", "Could I get an iced Americano and a croissant?"],
          "Could I get an iced Americano and a croissant, please?", "아이스 아메리카노와 크루아상 하나 주세요.",
          "주문할 때는 Could I get ~, please?가 가장 공손하고 자연스러워요.",
          "Sure. Is that for here or to go?", "네. 드시고 가세요, 포장이세요?"),
        turn("Is that for here or to go?", "드시고 가세요, 포장이세요?",
          ["For here, please.", "To go, please.", "To go, please — I have a meeting soon."],
          "To go, please. I have a meeting in ten minutes.", "포장이요. 10분 뒤에 회의가 있어서요.",
          "이유를 한 문장 붙이면 대화가 훨씬 자연스럽게 이어져요.",
          "Got it. Would you like anything else?", "알겠습니다. 더 필요한 건 없으세요?"),
        turn("Would you like anything else?", "더 필요한 건 없으세요?",
          ["No, that's all.", "No, thank you.", "No, that's all. Thanks for asking."],
          "No, that's all. Thank you.", "아니요, 그게 다예요. 감사합니다.",
          "No, that's all.은 카페·식당에서 가장 많이 쓰는 마무리예요.",
          "Great. It'll be ready in a minute.", "네, 금방 준비해 드릴게요.")
      ]
    },
    {
      id: "airport", emoji: "✈️", title: "공항에서", ko: "체크인하고 탑승", tint: "blue",
      keywords: ["공항", "비행기", "항공", "출장", "여권", "수하물", "입국", "airport", "flight"],
      greet: { en: "This is the check-in counter. Let's do the airport conversation.", ko: "체크인 카운터예요. 공항 대화를 해 봐요." },
      turns: [
        turn("Where are you flying today?", "오늘 어디로 가세요?",
          ["I'm flying to Tokyo.", "I'm going to Tokyo.", "I'm flying to Tokyo for a short business trip."],
          "I'm flying to Tokyo for a short business trip.", "짧은 출장으로 도쿄에 가요.",
          "for + 목적을 붙이면 왜 가는지가 분명해져요.",
          "How many bags are you checking in?", "부칠 짐은 몇 개세요?"),
        turn("How many bags are you checking in?", "부칠 짐은 몇 개세요?",
          ["Just one.", "One bag, please.", "Just this one bag, and I have a carry-on."],
          "Just this one bag, and I have a carry-on.", "이 가방 하나만 부치고, 기내 가방도 있어요.",
          "carry-on(기내 가방)을 넣으면 실제 대화처럼 들려요.",
          "Did you pack your bag yourself?", "가방은 직접 싸셨나요?"),
        turn("Did you pack your bag yourself?", "가방은 직접 싸셨나요?",
          ["Yes, I did.", "Yes, I packed it myself.", "Yes, I did. I packed it myself this morning."],
          "Yes, I did. I packed it myself this morning.", "네. 오늘 아침에 직접 쌌어요.",
          "Yes, I did.로 받고 한 문장 더 붙이면 자연스러워요.",
          "You're all set. Have a nice flight!", "모두 끝났습니다. 좋은 여행 되세요!")
      ]
    },
    {
      id: "office", emoji: "🏢", title: "회사·업무", ko: "회의·보고·일정", tint: "navy",
      keywords: ["회사", "업무", "회의", "발표", "상사", "동료", "보고서", "출근", "야근", "팀", "office", "meeting"],
      greet: { en: "Let's talk about work. Answer like you're at the office.", ko: "회사 이야기예요. 사무실에서처럼 답해 보세요." },
      turns: [
        turn("How was your meeting today?", "오늘 회의 어땠어요?",
          ["It was okay.", "It went well.", "It went well — we agreed on the new schedule."],
          "It went well. We agreed on the new schedule.", "잘 끝났어요. 새 일정에 다 같이 동의했어요.",
          "It went well. 뒤에 결과를 붙이면 보고처럼 들려요.",
          "Good to hear. Could you send me the report by Friday?", "다행이네요. 금요일까지 보고서를 보내 줄 수 있어요?"),
        turn("Could you send me the report by Friday?", "금요일까지 보고서를 보내 줄 수 있어요?",
          ["Sure.", "Yes, I can.", "Sure, I'll send it by Friday afternoon."],
          "Sure, I'll send it by Friday afternoon.", "네, 금요일 오후까지 보내 드릴게요.",
          "Sure, I'll ~ by + 시간으로 답하면 약속이 분명해져요.",
          "Thanks. Do you have time for a quick call?", "고마워요. 잠깐 통화할 시간 있어요?"),
        turn("Do you have time for a quick call?", "잠깐 통화할 시간 있어요?",
          ["Yes, now is fine.", "I'm free in ten minutes.", "I'm in a meeting now. Can we talk in twenty minutes?"],
          "I'm in a meeting now. Can we talk in twenty minutes?", "지금 회의 중이라서요. 20분 뒤에 통화해도 될까요?",
          "지금 안 되면 언제 되는지 시간을 제안해요.",
          "Perfect. Talk to you in twenty minutes.", "좋아요. 20분 뒤에 통화해요.")
      ]
    },
    {
      id: "restaurant", emoji: "🍽", title: "식당에서", ko: "주문하고 계산", tint: "rose",
      keywords: ["식당", "저녁", "점심", "외식", "메뉴", "예약", "밥", "맛집", "restaurant", "dinner"],
      greet: { en: "Welcome to the restaurant. I'll take your order.", ko: "식당에 오신 걸 환영해요. 주문을 받을게요." },
      turns: [
        turn("Are you ready to order?", "주문하시겠어요?",
          ["Yes, please.", "I'll have the bulgogi.", "I'll have the bulgogi and a bowl of rice, please."],
          "I'll have the bulgogi and a bowl of rice, please.", "불고기랑 밥 한 그릇 주세요.",
          "I'll have ~는 식당에서 가장 많이 쓰는 주문 표현이에요.",
          "Would you like anything to drink?", "마실 것은 필요하세요?"),
        turn("Would you like anything to drink?", "마실 것은 필요하세요?",
          ["Water, please.", "Just water, please.", "Just water, please, and could we get more side dishes?"],
          "Just water, please. Could we also get more side dishes?", "물만 주세요. 반찬도 조금 더 주시겠어요?",
          "Could we also ~?로 부탁을 하나 더 붙여 보세요.",
          "Of course. Did you enjoy your meal?", "물론이죠. 식사는 맛있으셨나요?"),
        turn("Did you enjoy your meal?", "식사는 맛있으셨나요?",
          ["Yes, it was great.", "It was delicious.", "It was delicious. The soup was especially good."],
          "It was delicious. The soup was especially good.", "아주 맛있었어요. 특히 수프가 좋았어요.",
          "especially로 가장 좋았던 것을 짚으면 칭찬이 살아나요.",
          "Thank you. Please come again!", "감사합니다. 또 오세요!")
      ]
    },
    {
      id: "trip", emoji: "🏖", title: "여행지에서", ko: "숙소·관광지에서", tint: "teal",
      keywords: ["여행", "제주", "관광", "숙소", "호텔", "바다", "부산", "해외", "휴가", "trip", "travel"],
      greet: { en: "You're at your hotel in a new city. Let's talk about your trip.", ko: "새 도시의 호텔이에요. 여행 이야기를 해 봐요." },
      turns: [
        turn("How long are you staying here?", "여기 얼마나 계세요?",
          ["For three days.", "Three days.", "I'm staying for three days, until Sunday."],
          "I'm staying for three days, until Sunday.", "일요일까지 사흘 동안 머물러요.",
          "for + 기간, until + 끝나는 날을 함께 쓰면 정확해요.",
          "Nice. Is this your first time here?", "좋네요. 여기 처음 오셨어요?"),
        turn("Is this your first time here?", "여기 처음 오셨어요?",
          ["Yes, it is.", "No, I came last year.", "No, I came last year, and I liked it so much that I came back."],
          "No, I came last year. I liked it so much that I came back.", "작년에도 왔는데 너무 좋아서 다시 왔어요.",
          "so ~ that …으로 이유와 결과를 이어 말해 보세요.",
          "That's great. What do you want to see most?", "멋지네요. 가장 보고 싶은 건 뭐예요?"),
        turn("What do you want to see most?", "가장 보고 싶은 건 뭐예요?",
          ["The beach.", "I want to see the beach.", "I'd like to see the beach and try the local food."],
          "I'd like to see the beach and try the local food.", "바다를 보고 현지 음식도 먹어 보고 싶어요.",
          "I'd like to는 I want to보다 부드럽고 자연스러워요.",
          "Sounds like a perfect trip. Enjoy!", "완벽한 여행이 되겠네요. 즐기세요!")
      ]
    },
    {
      id: "home", emoji: "🏠", title: "집·가족", ko: "집안일과 가족", tint: "green",
      keywords: ["집", "가족", "아내", "아이", "딸", "아들", "집안일", "청소", "빨래", "부모님", "home", "family"],
      greet: { en: "Let's talk about home and family. Easy and slow is fine.", ko: "집과 가족 이야기예요. 천천히 쉬운 말로 해도 괜찮아요." },
      turns: [
        turn("What are you doing at home now?", "지금 집에서 뭐 해요?",
          ["I'm cleaning.", "I'm cleaning the kitchen.", "I'm cleaning the kitchen and doing the laundry."],
          "I'm cleaning the kitchen and doing the laundry.", "부엌을 청소하고 빨래도 하고 있어요.",
          "지금 하는 일은 I'm ~ing로 말해요.",
          "You're busy! Who does the cooking in your family?", "바쁘시네요! 집에서 요리는 누가 해요?"),
        turn("Who does the cooking in your family?", "집에서 요리는 누가 해요?",
          ["My wife does.", "My wife usually cooks.", "My wife usually cooks, but I make breakfast on weekends."],
          "My wife usually cooks, but I make breakfast on weekends.", "아내가 보통 요리하는데, 주말에는 제가 아침을 해요.",
          "but으로 내가 하는 일을 덧붙이면 대화가 풍성해져요.",
          "That's a nice team. What time do you go to bed?", "좋은 팀이네요. 보통 몇 시에 자요?"),
        turn("What time do you go to bed?", "보통 몇 시에 자요?",
          ["Around eleven.", "I go to bed around eleven.", "I usually go to bed around eleven, but last night was late."],
          "I usually go to bed around eleven, but last night was late.", "보통 11시쯤 자는데 어젯밤에는 늦게 잤어요.",
          "usually와 last night을 함께 쓰면 습관과 어제 일을 구분해요.",
          "Get some rest tonight. Good night!", "오늘은 푹 쉬세요. 잘 자요!")
      ]
    },
    {
      id: "study", emoji: "📚", title: "공부·시험", ko: "공부 계획과 시험", tint: "violet",
      keywords: ["공부", "시험", "영어", "학원", "숙제", "자격증", "학습", "단어", "study", "exam"],
      greet: { en: "Let's talk about studying. Tell me your plan in English.", ko: "공부 이야기예요. 계획을 영어로 말해 보세요." },
      turns: [
        turn("What are you studying these days?", "요즘 뭐 공부해요?",
          ["English.", "I'm studying English.", "I'm studying English and preparing for a test."],
          "I'm studying English and preparing for a test.", "영어를 공부하고 시험도 준비하고 있어요.",
          "두 가지를 and로 이어 말하면 계획이 잘 보여요.",
          "Good for you. How long do you study every day?", "대단해요. 하루에 얼마나 공부해요?"),
        turn("How long do you study every day?", "하루에 얼마나 공부해요?",
          ["Thirty minutes.", "About thirty minutes.", "I study for about thirty minutes every evening."],
          "I study for about thirty minutes every evening.", "매일 저녁 30분 정도 공부해요.",
          "for about + 시간으로 얼마나 하는지 말해요.",
          "That's a good habit. What's the hardest part?", "좋은 습관이네요. 가장 어려운 건 뭐예요?"),
        turn("What's the hardest part?", "가장 어려운 건 뭐예요?",
          ["Listening.", "Listening is hard.", "Listening is the hardest part for me, so I practice every day."],
          "Listening is the hardest part for me, so I practice every day.", "듣기가 제일 어려워서 매일 연습해요.",
          "so로 어떻게 하고 있는지까지 말하면 완성도가 올라가요.",
          "Keep going. You're doing great!", "계속해요. 정말 잘하고 있어요!")
      ]
    },
    {
      id: "photo", emoji: "📷", title: "사진 속 장면", ko: "사진을 영어로 묘사", tint: "gray",
      keywords: ["사진", "그림", "photo", "picture"],
      greet: { en: "I'll show your photo on screen. Let's describe it in English.", ko: "사진을 화면에 띄워 둘게요. 영어로 묘사해 봐요." },
      turns: [
        turn("What do you see in this picture?", "이 사진에 뭐가 보여요?",
          ["I see a cup and a table.", "I see a table with a cup on it.", "I see a table with a cup and a notebook on it."],
          "I see a table with a cup and a notebook on it.", "테이블 위에 컵과 공책이 있어요.",
          "I see ~ with ~ on it으로 장면을 자세히 그려 보세요.",
          "Where do you think this photo was taken?", "이 사진은 어디서 찍은 것 같아요?"),
        turn("Where do you think this photo was taken?", "이 사진은 어디서 찍은 것 같아요?",
          ["At a cafe.", "I think it was taken at a cafe.", "I think it was taken at a small cafe near my office."],
          "I think it was taken at a small cafe near my office.", "회사 근처 작은 카페에서 찍은 것 같아요.",
          "I think ~ / near my office처럼 추측과 위치를 붙여요.",
          "What would you say in this situation?", "이 상황에서 뭐라고 말하겠어요?"),
        turn("What would you say in this situation?", "이 상황에서 뭐라고 말하겠어요?",
          ["Can I have a coffee?", "I'd like a coffee, please.", "I'd like a warm coffee, please."],
          "I'd like a warm coffee, please.", "따뜻한 커피 한 잔 주세요.",
          "I'd like ~, please.는 어떤 상황에서도 공손한 한마디예요.",
          "Nice. Your English described the picture well.", "좋아요. 사진을 영어로 잘 그려 냈어요.")
      ]
    }
  ];

  /* 메모의 낱말이 어느 장면에도 걸리지 않을 때 — 내가 쓴 주제 그대로 이야기하는 3턴 */
  var MEMO_SCENE = {
    id: "memo", emoji: "🗒", title: "내 주제", ko: "내가 쓴 주제로 이야기", tint: "gray",
    keywords: [],
    greet: { en: "You picked a topic today. Let's talk about it in English.", ko: "오늘 주제를 골랐어요. 영어로 이야기해 봐요." },
    turns: [
      turn("Let's start with your topic. What happened?", "주제부터 시작해요. 무슨 일이 있었어요?",
        ["Something happened today.", "I want to talk about my day.", "Something happened today, and I want to tell you about it."],
        "Something happened today, and I want to tell you about it.", "오늘 있었던 일을 이야기하고 싶어요.",
        "말문을 여는 한 문장이에요. 뒤에 무엇을 말할지 붙이면 좋아요.",
        "I see. How did you feel about it?", "그렇군요. 그 일에 대해 어떻게 느꼈어요?"),
      turn("How did you feel about it?", "그 일에 대해 어떻게 느꼈어요?",
        ["I felt good.", "It was a little hard.", "I felt good at first, but it was harder than I thought."],
        "I felt good at first, but it was harder than I thought.", "처음엔 좋았는데 생각보다 어려웠어요.",
        "but으로 감정이 바뀐 지점을 말하면 훨씬 자연스러워요.",
        "Thanks for sharing. What do you want to say about it in English?", "말해 줘서 고마워요. 이 일을 영어로 어떻게 말하고 싶어요?"),
      turn("What do you want to do next time?", "다음에는 어떻게 하고 싶어요?",
        ["I want to try again.", "I'll prepare more next time.", "I'll prepare more next time, so it goes better."],
        "I'll prepare more next time, so it goes better.", "다음에는 더 준비해서 더 잘 되게 하고 싶어요.",
        "다음 계획을 so로 이어 말하면 문장이 완성돼요.",
        "That sounds like a good plan. Well done today!", "좋은 계획이에요. 오늘 잘했어요!")
    ]
  };

  function sceneById(id) {
    for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[i];
    return null;
  }

  /** 메모의 한국어 낱말로 장면을 고릅니다. 못 찾으면 null. */
  function classify(memo) {
    var m = String(memo || "").toLowerCase();
    if (!m) return null;
    var best = null, bestScore = 0;
    SCENES.forEach(function (sc) {
      var score = 0;
      (sc.keywords || []).forEach(function (k) {
        if (m.indexOf(String(k).toLowerCase()) >= 0) score += 1;
      });
      if (score > bestScore) { bestScore = score; best = sc; }
    });
    return best;
  }

  function cloneTurns(sc) {
    return sc.turns.map(function (t) {
      return {
        q: t.q, ko: t.ko, chips: t.chips.slice(),
        better: { en: t.better.en, ko: t.better.ko, why: t.better.why },
        follow: { en: t.follow.en, ko: t.follow.ko }
      };
    });
  }

  /**
   * 내 주제·사진으로 만든 3턴 회화를 돌려줍니다.
   * memo만 있으면 낱말로 장면을 고르고, 사진만 있으면 '사진 속 장면'으로 시작해요.
   */
  function buildCustom(opts) {
    var o = opts || {};
    var memo = trunc(String(o.memo || ""), 40);
    var photo = String(o.photo || "");
    var sc = sceneById(o.sceneId);
    // 골고른 상황이 있으면 그것, 사진이 있으면 사진 묘사, 아니면 메모 낱말로 장면을 고릅니다.
    // 내가 쓴 메모가 먼저, 사진만 있으면 사진 묘사, 어느 장면에도 안 걸리는 메모는 '내 주제'.
    if (!sc && memo) sc = classify(memo);
    if (!sc && photo) sc = sceneById("photo");
    if (!sc && memo) sc = MEMO_SCENE;
    if (!sc && !memo) return null;
    if (!sc) sc = sceneById("photo");
    return {
      id: "custom-" + sc.id,
      sceneId: sc.id,
      emoji: photo ? "📷" : sc.emoji,
      title: memo || sc.title,
      ko: sc.ko,
      memo: memo,
      photo: photo,
      tint: sc.tint,
      greet: sc.greet,
      turns: cloneTurns(sc)
    };
  }

  /* ============================================================
   * 문장 속 단어 → 내 단어장(복습 큐)
   * ============================================================ */

  var RAW =
    "coffee=커피|latte=라떼|tea=차|water=물|cup=컵|table=탁자|chair=의자|menu=메뉴|order=주문하다|" +
    "croissant=크루아상|bread=빵|cake=케이크|soup=수프|rice=밥|stew=찌개|kimchi=김치|bulgogi=불고기|" +
    "food=음식|meal=식사|lunch=점심|dinner=저녁 식사|breakfast=아침 식사|restaurant=식당|cafe=카페|" +
    "side=곁들임|dish=요리|spicy=매운|delicious=맛있는|warm=따뜻한|cold=추운|hot=뜨거운|" +
    "meeting=회의|work=일|office=사무실|company=회사|report=보고서|schedule=일정|business=업무|" +
    "trip=여행|travel=여행하다|airport=공항|flight=비행(편)|plane=비행기|bag=가방|carry-on=기내 가방|" +
    "passport=여권|ticket=표|hotel=호텔|beach=바다·해변|sea=바다|temple=사찰|city=도시|country=나라|" +
    "home=집|house=집|family=가족|wife=아내|husband=남편|son=아들|daughter=딸|parents=부모님|" +
    "kitchen=부엌|room=방|laundry=빨래|cleaning=청소|cooking=요리|" +
    "English=영어|test=시험|exam=시험|study=공부하다|homework=숙제|class=수업|school=학교|book=책|" +
    "word=단어|sentence=문장|language=언어|grammar=문법|practice=연습하다|listening=듣기|speaking=말하기|" +
    "reading=읽기|writing=쓰기|score=점수|lesson=수업|teacher=선생님|" +
    "day=날|night=밤|morning=아침|evening=저녁|afternoon=오후|weekend=주말|week=주|month=달|year=해|" +
    "time=시간|minute=분|hour=시간(시)|today=오늘|tomorrow=내일|yesterday=어제|" +
    "friend=친구|family=가족|people=사람들|coworker=동료|boss=상사|team=팀|" +
    "guitar=기타|song=노래|music=음악|movie=영화|video=영상|picture=사진·그림|photo=사진|" +
    "phone=전화기|money=돈|price=가격|question=질문|answer=대답|problem=문제|" +
    "bus=버스|subway=지하철|taxi=택시|car=자동차|train=기차|station=역|walk=걷다·산책|" +
    "doctor=의사|hospital=병원|medicine=약|head=머리|hand=손|foot=발|health=건강|" +
    "birthday=생일|holiday=휴일|gift=선물|letter=편지|email=이메일|message=메시지|news=소식|story=이야기|" +
    "go=가다|come=오다|get=받다·얻다|give=주다|take=잡다·데려가다|make=만들다|do=하다|have=가지다·먹다|" +
    "see=보다|look=보이다·바라보다|watch=시청하다|listen=듣다|hear=들리다|speak=말하다|say=말하다|" +
    "tell=말해 주다|talk=이야기하다|ask=묻다|answer=대답하다|walk=걷다|run=달리다|eat=먹다|drink=마시다|" +
    "cook=요리하다|learn=배우다|teach=가르치다|play=놀다·연주하다|try=해 보다|want=원하다|need=필요하다|" +
    "like=좋아하다|love=사랑하다·아주 좋아하다|enjoy=즐기다|help=돕다|meet=만나다|visit=방문하다|" +
    "stay=머물다|live=살다|buy=사다|sell=팔다|pay=지불하다|send=보내다|call=전화하다|start=시작하다|" +
    "finish=끝내다|wait=기다리다|relax=쉬다|rest=쉬다|sleep=자다|read=읽다|write=쓰다|clean=청소하다|" +
    "wash=씻다|drive=운전하다|fly=날다·비행기로 가다|move=움직이다·이사하다|change=바꾸다|agree=동의하다|" +
    "think=생각하다|know=알다|feel=느끼다|find=찾다|bring=가져오다|put=놓다|turn=돌다·바꾸다|" +
    "open=열다|close=닫다|pick=고르다|choose=고르다|plan=계획하다|prepare=준비하다|repeat=반복하다|" +
    "remember=기억하다|forget=잊다|busy=바쁜|tired=피곤한|happy=행복한|ready=준비된|free=한가한|" +
    "good=좋은|great=아주 좋은|nice=좋은|bad=나쁜|big=큰|small=작은|long=긴|short=짧은|easy=쉬운|" +
    "hard=어려운·힘든|fast=빠른|slow=느린|new=새로운|old=오래된|fun=재미있는|usually=보통|" +
    "often=자주|always=항상|never=절대·한 번도|sometimes=가끔|soon=곧|early=일찍|late=늦게|" +
    "especially=특히|about=약·대략|around=쯤|until=까지|because=왜냐하면|so=그래서|but=그러나|also=또한";

  var GLOSS = {};
  RAW.split("|").forEach(function (pair) {
    var i = pair.indexOf("=");
    if (i <= 0) return;
    var k = pair.slice(0, i).trim().toLowerCase();
    var v = pair.slice(i + 1).trim();
    if (k && v && !GLOSS[k]) GLOSS[k] = v;
  });

  var GLOSS_KEYS = Object.keys(GLOSS).sort();

  function norm(word) {
    var w = String(word || "").toLowerCase().replace(/^[^a-z']+/, "").replace(/[^a-z']+$/, "");
    w = w.replace(/'s$/, "");
    return w;
  }

  /** tapped 단어 → { base, ko } 또는 null */
  function wordInfo(word) {
    var w = norm(word);
    if (!w) return null;
    var cands = [w];
    if (/n't$/.test(w)) return null;
    if (/ies$/.test(w)) cands.push(w.slice(0, -3) + "y");
    if (/es$/.test(w)) cands.push(w.slice(0, -2));
    if (/s$/.test(w)) cands.push(w.slice(0, -1));
    if (/ed$/.test(w)) { cands.push(w.slice(0, -2)); cands.push(w.slice(0, -1)); }
    if (/ing$/.test(w)) { cands.push(w.slice(0, -3)); cands.push(w.slice(0, -3) + "e"); }
    if (/er$/.test(w)) cands.push(w.slice(0, -2));
    for (var i = 0; i < cands.length; i++) {
      if (GLOSS[cands[i]]) return { base: cands[i], ko: GLOSS[cands[i]] };
    }
    return null;
  }

  function hashOf(s) {
    var h = 7;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003;
    return h;
  }

  /** 눌러서 담은 단어를 복습 큐 문항으로 만듭니다. 사전에 없으면 null. */
  function wordItem(word, sentence) {
    var info = wordInfo(word);
    if (!info) return null;
    var i0 = hashOf(info.base) % GLOSS_KEYS.length;
    var d1 = GLOSS_KEYS[i0];
    var d2 = GLOSS_KEYS[(i0 + 37) % GLOSS_KEYS.length];
    if (d1 === info.base) d1 = GLOSS_KEYS[(i0 + 1) % GLOSS_KEYS.length];
    if (d2 === info.base || d2 === d1) d2 = GLOSS_KEYS[(i0 + 2) % GLOSS_KEYS.length];
    var choices = [info.base, d1, d2];
    if (C && C.shuffle) choices = C.shuffle(choices);
    return {
      id: "tt-word-" + info.base,
      lang: "en",
      source: "tutor",
      kind: "word",
      ask: "대화에서 만난 단어 — 뜻에 맞는 영어를 고르세요",
      prompt: info.ko,
      sub: sentence ? "“" + trunc(sentence, 46) + "”" : "프리토크에서 담은 단어",
      answer: info.base,
      choices: choices,
      reading: "",
      note: "대화 중에 눌러서 담은 단어예요.",
      speak: info.base,
      unitNo: 0
    };
  }

  /** 영어 문장을 누를 수 있는 낱말 조각으로 나눕니다. */
  function tokenize(text) {
    var s = String(text || "");
    var out = [];
    var re = /[A-Za-z][A-Za-z']*|[^A-Za-z]+/g;
    var m;
    while ((m = re.exec(s)) !== null) {
      var t = m[0];
      out.push({ text: t, word: /^[A-Za-z]/.test(t) });
      if (m.index > 1000) break;
    }
    return out;
  }

  global.KING_PRAKTIKA = {
    tones: TONES,
    toneById: toneById,
    feedback: feedback,
    reactionKind: reactionKind,
    strictIssues: strictIssues,
    hintChips: hintChips,
    scenes: SCENES,
    memoScene: MEMO_SCENE,
    sceneById: sceneById,
    classify: classify,
    buildCustom: buildCustom,
    glossary: GLOSS,
    wordInfo: wordInfo,
    wordItem: wordItem,
    tokenize: tokenize,
    trunc: trunc,
    clamp: clamp
  };
})(typeof window !== "undefined" ? window : this);
