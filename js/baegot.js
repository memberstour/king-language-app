/* 킹링고 — 배곳(baegot.com)식 10분 더빙 코스
 * 장면 6개를 「단어 5문항 → 장면 더빙 → 4항목 세부 채점 영작 → 활동 리포트」로 익힙니다.
 * DOM에 의존하지 않아 그대로 시험할 수 있습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  var SCENES = [
    {
      id: "cafe", no: 1, emoji: "☕", title: "카페에서 주문", minutes: 10,
      sub: "아이스 아메리카노를 주문하고 포장·매장을 고르는 10분",
      words: [
        { en: "iced Americano", ko: "아이스 아메리카노", tip: "iced는 '얼음 넣은'이라는 뜻이에요." },
        { en: "for here", ko: "여기서 마실게요", tip: "매장에서 먹을 때는 for here라고 해요." },
        { en: "to go", ko: "포장해 주세요", tip: "to go는 '가지고 가다', 포장 주문이에요." },
        { en: "medium", ko: "중간 사이즈", tip: "사이즈는 small · medium · large 순서예요." },
        { en: "receipt", ko: "영수증", tip: "receipt의 p는 소리 내지 않아요(리시트)." }
      ],
      dub: [
        { who: "점원", en: "Hi! What can I get for you?", ko: "안녕하세요! 뭘 드릴까요?" },
        { who: "나", en: "I'd like an iced Americano, please.", ko: "아이스 아메리카노 하나 주세요." },
        { who: "점원", en: "Sure. Is that for here or to go?", ko: "네. 드시고 가세요, 포장이세요?" },
        { who: "나", en: "For here, please. And a receipt, please.", ko: "여기서 마실게요. 영수증도 주세요." }
      ],
      write: [
        {
          ko: "카페에서 아이스 아메리카노를 주문하고 싶어요.",
          target: "I'd like an iced Americano, please.",
          keys: ["I'd like", "iced Americano"],
          hint: "공손한 주문은 I'd like + 명사, please로 끝내요.",
          words: ["iced Americano", "I'd like", "receipt", "to go"]
        },
        {
          ko: "여기서 마시고 영수증도 받고 싶다고 말해 보세요.",
          target: "I'll have it for here, and could I get a receipt?",
          keys: ["for here", "receipt"],
          hint: "매장에서 먹는다는 for here, 부탁은 Could I get ~?으로 말해요.",
          words: ["for here", "to go", "receipt", "medium"]
        }
      ]
    },
    {
      id: "airport", no: 2, emoji: "✈️", title: "공항 체크인", minutes: 10,
      sub: "여권을 보여 주고 창가 자리와 짐을 말하는 10분",
      words: [
        { en: "passport", ko: "여권", tip: "공항에서 가장 먼저 꺼내는 것이 passport예요." },
        { en: "boarding pass", ko: "탑승권", tip: "탑승은 boarding, 탑승권은 boarding pass예요." },
        { en: "window seat", ko: "창가 자리", tip: "복도 쪽 자리는 aisle seat(아일 시트)예요." },
        { en: "suitcase", ko: "여행 가방", tip: "짐은 luggage, 가방 하나는 suitcase예요." },
        { en: "delayed", ko: "지연된", tip: "비행기가 늦어지면 The flight is delayed라고 해요." }
      ],
      dub: [
        { who: "직원", en: "Good morning. May I see your passport, please?", ko: "안녕하세요. 여권 좀 보여 주시겠어요?" },
        { who: "나", en: "Here you are. I'd like a window seat, please.", ko: "여기 있습니다. 창가 자리로 부탁해요." },
        { who: "직원", en: "Sure. Are you checking any bags?", ko: "네. 부치실 짐이 있나요?" },
        { who: "나", en: "Just one suitcase. What time does boarding start?", ko: "가방 하나만요. 탑승은 몇 시에 시작해요?" }
      ],
      write: [
        {
          ko: "여권을 보여 주고 창가 자리를 부탁하고 싶어요.",
          target: "Here's my passport. Could I have a window seat, please?",
          keys: ["passport", "window seat"],
          hint: "물건을 건넬 때 Here's ~, 부탁은 Could I have ~?예요.",
          words: ["passport", "window seat", "boarding pass", "suitcase"]
        },
        {
          ko: "짐은 하나이고 탑승 시간을 묻고 싶어요.",
          target: "I have one suitcase. What time does boarding start?",
          keys: ["suitcase", "boarding"],
          hint: "시간을 물을 때는 What time does ~ start?를 써요.",
          words: ["suitcase", "boarding", "delayed", "passport"]
        }
      ]
    },
    {
      id: "hotel", no: 3, emoji: "🏨", title: "호텔 프런트", minutes: 10,
      sub: "예약 확인, 체크인, 여분 수건과 늦은 체크아웃까지",
      words: [
        { en: "reservation", ko: "예약", tip: "예약하다는 동사는 reserve, 예약은 reservation이에요." },
        { en: "check in", ko: "체크인하다", tip: "호텔에 들어갈 때 check in, 나올 때 check out이에요." },
        { en: "late checkout", ko: "늦은 체크아웃", tip: "방을 조금 더 쓰고 싶을 때 부탁해요." },
        { en: "extra towel", ko: "여분 수건", tip: "여분·추가는 extra를 붙여요." },
        { en: "key card", ko: "객실 키 카드", tip: "문을 여는 카드는 key card예요." }
      ],
      dub: [
        { who: "직원", en: "Welcome. Do you have a reservation?", ko: "환영합니다. 예약하셨나요?" },
        { who: "나", en: "Yes, under the name Lee. I'd like to check in.", ko: "네, 이승우 이름으로요. 체크인하고 싶어요." },
        { who: "직원", en: "Your room is on the fifth floor.", ko: "객실은 5층에 있습니다." },
        { who: "나", en: "Could I have two extra towels and a late checkout?", ko: "수건 두 장 더 주시고, 늦은 체크아웃도 되나요?" }
      ],
      write: [
        {
          ko: "이름으로 예약했고 체크인하고 싶어요.",
          target: "I have a reservation under the name Lee, and I'd like to check in.",
          keys: ["reservation", "check in"],
          hint: "예약자 이름은 under the name ~으로 말해요.",
          words: ["reservation", "check in", "key card", "late checkout"]
        },
        {
          ko: "여분 수건 두 장과 늦은 체크아웃을 부탁하고 싶어요.",
          target: "Could I get two extra towels and a late checkout?",
          keys: ["extra", "late checkout"],
          hint: "부탁은 Could I get ~?으로 시작하면 공손해요.",
          words: ["extra", "late checkout", "towel", "reservation"]
        }
      ]
    },
    {
      id: "meeting", no: 4, emoji: "🤝", title: "비즈니스 미팅 아이스브레이킹", minutes: 10,
      sub: "첫 만남 인사, 안건 시작, 함께 일하는 기대 표현",
      words: [
        { en: "nice to meet you", ko: "만나서 반갑습니다", tip: "처음 만날 때만 쓰고, 다시 만나면 good to see you예요." },
        { en: "How was your flight?", ko: "비행은 어땠어요?", tip: "상대를 배려하는 첫 질문으로 좋아요." },
        { en: "look forward to", ko: "기대하다", tip: "look forward to 뒤에는 명사나 -ing가 와요." },
        { en: "agenda", ko: "안건", tip: "회의 순서표를 agenda라고 해요." },
        { en: "on time", ko: "정시에", tip: "제시간에 맞춘다는 on time이에요." }
      ],
      dub: [
        { who: "동료", en: "Nice to meet you, Mr. Lee. How was your flight?", ko: "만나서 반갑습니다, 이 부장님. 비행은 어땠어요?" },
        { who: "나", en: "It was long but fine. Nice to meet you, too.", ko: "길었지만 괜찮았어요. 만나서 반갑습니다." },
        { who: "동료", en: "Shall we start with the agenda?", ko: "안건부터 시작할까요?" },
        { who: "나", en: "Yes, I'm looking forward to working with you.", ko: "네, 함께 일하게 되어 기대됩니다." }
      ],
      write: [
        {
          ko: "만나서 반갑고 함께 일하게 되어 기대된다고 말하고 싶어요.",
          target: "It's nice to meet you. I'm looking forward to working with you.",
          keys: ["nice to meet you", "looking forward to"],
          hint: "look forward to 뒤에는 동사 -ing가 와요.",
          words: ["nice to meet you", "looking forward to", "agenda", "on time"]
        },
        {
          ko: "안건부터 시작하자고 제안하고 싶어요.",
          target: "Shall we start with the agenda?",
          keys: ["Shall we", "agenda"],
          hint: "함께 하자고 제안할 때 Shall we ~?를 써요.",
          words: ["Shall we", "agenda", "on time", "flight"]
        }
      ]
    },
    {
      id: "pharmacy", no: 5, emoji: "💊", title: "병원·약국", minutes: 10,
      sub: "증상을 말하고 복용법·부작용을 확인하는 10분",
      words: [
        { en: "headache", ko: "두통", tip: "ache는 '아픔'이라 stomachache는 복통이에요." },
        { en: "prescription", ko: "처방전", tip: "처방전이 있어야 살 수 있는 약은 prescription medicine이에요." },
        { en: "twice a day", ko: "하루 두 번", tip: "하루 두 번은 twice a day, 세 번은 three times a day예요." },
        { en: "side effects", ko: "부작용", tip: "약의 부작용은 side effects라고 해요." },
        { en: "appointment", ko: "진료 예약", tip: "병원 예약은 appointment예요." }
      ],
      dub: [
        { who: "약사", en: "How can I help you today?", ko: "오늘 어떻게 도와드릴까요?" },
        { who: "나", en: "I have a bad headache. Do you have anything for it?", ko: "두통이 심해요. 뭐 먹을 약이 있을까요?" },
        { who: "약사", en: "Take this twice a day after meals.", ko: "이 약을 하루 두 번, 식후에 드세요." },
        { who: "나", en: "Are there any side effects I should know about?", ko: "제가 알아야 할 부작용이 있나요?" }
      ],
      write: [
        {
          ko: "두통이 심해서 약을 찾고 있어요.",
          target: "I have a bad headache. Do you have something for it?",
          keys: ["headache", "something for"],
          hint: "'~에 듣는 약'은 something for ~예요.",
          words: ["headache", "something for", "prescription", "side effects"]
        },
        {
          ko: "하루 두 번 먹는지 물어보고 싶어요.",
          target: "Should I take it twice a day?",
          keys: ["Should I", "twice a day"],
          hint: "내가 어떻게 하면 되는지 물을 때 Should I ~?를 써요.",
          words: ["Should I", "twice a day", "appointment", "headache"]
        }
      ]
    },
    {
      id: "mart", no: 6, emoji: "🛒", title: "동네 마트 계산", minutes: 10,
      sub: "할인 확인, 봉투, 카드 결제까지 계산대에서 쓰는 말",
      words: [
        { en: "paper bag", ko: "종이 봉투", tip: "봉투가 필요하면 a bag, 종이 봉투는 a paper bag이에요." },
        { en: "change", ko: "거스름돈", tip: "동전 거스름돈은 change예요." },
        { en: "pay by card", ko: "카드로 계산하다", tip: "현금은 pay in cash, 카드는 pay by card예요." },
        { en: "on sale", ko: "할인 중인", tip: "할인 판매 중은 on sale, 세일 가격은 sale price예요." },
        { en: "out of stock", ko: "다 떨어진", tip: "물건이 없으면 It's out of stock이라고 해요." }
      ],
      dub: [
        { who: "점원", en: "Did you find everything you need?", ko: "필요한 건 다 찾으셨어요?" },
        { who: "나", en: "Almost. Is this on sale?", ko: "거의요. 이거 할인 중인가요?" },
        { who: "점원", en: "Yes, it's 20 percent off today. Do you need a bag?", ko: "네, 오늘 20퍼센트 할인이에요. 봉투 필요하세요?" },
        { who: "나", en: "Yes, one paper bag, please. Can I pay by card?", ko: "네, 종이 봉투 하나 주세요. 카드로 계산할 수 있나요?" }
      ],
      write: [
        {
          ko: "이게 할인 중인지 물어보고 싶어요.",
          target: "Is this on sale?",
          keys: ["on sale"],
          hint: "할인 중인지 물을 때 Is this on sale?이라고 해요.",
          words: ["on sale", "paper bag", "change", "out of stock"]
        },
        {
          ko: "카드로 계산하고 봉투 하나를 부탁하고 싶어요.",
          target: "Can I pay by card? And could I get one paper bag?",
          keys: ["pay by card", "paper bag"],
          hint: "카드 결제는 pay by card, 봉투 부탁은 Could I get ~?이에요.",
          words: ["pay by card", "paper bag", "change", "on sale"]
        }
      ]
    }
  ];

  var STEPS = [
    { id: "words", no: 1, emoji: "🔑", title: "단어 풀기", short: "단어", desc: "장면 핵심 단어·표현 5문항" },
    { id: "dub", no: 2, emoji: "🎬", title: "장면 더빙 챌린지", short: "더빙", desc: "0.8×·1.0×로 듣고 5초 더빙" },
    { id: "write", no: 3, emoji: "✍️", title: "영작 · 4항목 채점", short: "영작", desc: "표현 30·뜻 30·문법 25·철자 15" },
    { id: "report", no: 4, emoji: "📊", title: "활동 리포트", short: "리포트", desc: "단어·말하기·영작 기록 한눈에" }
  ];

  var FINISH_XP = 25;

  function byId(id) {
    for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[i];
    return null;
  }

  function indexOfId(id) {
    for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return i;
    return -1;
  }

  /** 장면 단어 5문항 4지선다. 보기는 같은 장면의 다른 단어로 채웁니다. */
  function wordQuiz(scene) {
    if (!scene) return [];
    return scene.words.map(function (w, i) {
      var others = scene.words.filter(function (x) { return x.en !== w.en; })
        .map(function (x) { return x.en; });
      var picked = [];
      for (var k = 0; k < others.length && picked.length < 3; k++) {
        picked.push(others[(i + k) % others.length]);
      }
      while (picked.length < 3) picked.push("—");
      var choices = picked.slice(0, 3).concat([w.en]);
      if (C) choices = C.shuffle(choices);
      return { en: w.en, ko: w.ko, tip: w.tip, choices: choices, answer: w.en };
    });
  }

  /* ---------- 영작 4항목 세부 채점 ---------- */
  var STOP = ("a an the i you he she it we they my your his her its our their this that these those " +
    "am is are was were be been do does did have has had will would can could should may might must " +
    "to of in on at for with and or but so if because as not no please just very really").split(" ");

  var GRAMMAR_RULES = [
    { re: /\b(he|she|it)\s+(go|want|need|like|have|do|watch|study)\b/i, msg: "3인칭 단수(he·she·it) 뒤 동사에는 -s를 붙여요.", to: function (m) { return m.replace(/\s(\w+)$/, function (x, v) { return " " + (v === "have" ? "has" : v === "do" ? "does" : v + "s"); }); }, pen: 6 },
    { re: /\bI\s+(goes|wants|needs|likes|has|does)\b/i, msg: "I 뒤에는 동사원형을 써요.", to: function (m) { return "I " + m.split(/\s+/)[1].replace(/es$|s$/, ""); }, pen: 6 },
    { re: /\b(didn't|did not|doesn't|don't)\s+(\w+ed|went|saw|ate|took|made|was|were)\b/i, msg: "didn't·don't 뒤에는 동사원형이 와요.", to: function (m) { return m.split(/\s+/)[0] + " " + baseForm(m.split(/\s+/)[1]); }, pen: 6 },
    { re: /\bwas\s+not\s+\w+ed\b/i, msg: "be동사 과거 부정은 wasn't + 형용사/명사, 일반동사 부정은 didn't + 동사원형이에요.", to: function (m) { return m; }, pen: 3 },
    { re: /\bI'?m\s+agree\b/i, msg: "agree는 동사예요. be동사를 빼고 I agree로 써요.", to: "I agree", pen: 5 },
    { re: /\bvery\s+(like|love|want|enjoy|need)\b/i, msg: "very는 동사를 꾸미지 못해요. really를 써요.", to: function (m) { return m.replace(/very/i, "really"); }, pen: 4 },
    { re: /\bgo\s+to\s+(home|there|here)\b/i, msg: "home·there·here 앞에는 to를 쓰지 않아요.", to: function (m) { return m.replace(/\s+to\s+/i, " "); }, pen: 4 },
    { re: /\bmany\s+(money|time|water|homework|information|advice)\b/i, msg: "money·time·water는 셀 수 없어서 much를 써요.", to: function (m) { return "much " + m.split(/\s+/)[1]; }, pen: 4 },
    { re: /\b(a)\s+([aeiouAEIOU]\w*)/, msg: "모음으로 시작하는 단어 앞에는 an을 써요.", to: function (m) { return "an " + m.split(/\s+/)[1]; }, pen: 3 },
    { re: /\bpeoples\b/i, msg: "people은 이미 복수예요.", to: "people", pen: 4 },
    { re: /\bmore\s+better\b/i, msg: "better는 이미 비교급이라 more를 붙이지 않아요.", to: "better", pen: 4 },
    { re: /\bdiscuss\s+about\b/i, msg: "discuss 뒤에는 about을 붙이지 않아요.", to: "discuss", pen: 4 }
  ];

  var IRREGULAR = {
    went: "go", saw: "see", ate: "eat", took: "take", made: "make", had: "have", came: "come",
    did: "do", got: "get", bought: "buy", read: "read", wrote: "write", said: "say", paid: "pay"
  };

  function baseForm(w) {
    var t = String(w || "").toLowerCase().replace(/[.!?,]/g, "");
    if (IRREGULAR[t]) return IRREGULAR[t];
    if (/ied$/.test(t)) return t.replace(/ied$/, "y");
    if (/(\w)\1ed$/.test(t)) return t.replace(/ed$/, "");
    if (/ed$/.test(t) && t.length > 3) return t.replace(/ed$/, "");
    return t;
  }

  function tokens(s) {
    return String(s || "").toLowerCase().replace(/[.,!?;:'"“”‘’]/g, " ").split(/\s+/).filter(function (w) { return w; });
  }

  function contentWords(s) {
    return tokens(s).filter(function (w) { return STOP.indexOf(w) < 0 && w.length > 1; });
  }

  function hasHangul(s) {
    return /[\u3131-\u318E\uAC00-\uD7A3]/.test(String(s || ""));
  }

  function countWords(s) {
    return tokens(s).length;
  }

  /** 두 낱말이 같은 낱말인지 (활용형·복수형 정도는 같은 것으로 봅니다) */
  function sameWord(a, b) {
    if (a === b) return true;
    var stem = function (w) { return w.replace(/(ing|ed|es|s|ly)$/, ""); };
    var sa = stem(a), sb = stem(b);
    return sa.length >= 4 && (sa === sb || sa.indexOf(sb) === 0 || sb.indexOf(sa) === 0);
  }

  function covered(target, text) {
    var tw = contentWords(target);
    var uw = contentWords(text);
    var hit = 0;
    tw.forEach(function (t) {
      if (uw.some(function (u) { return sameWord(t, u); })) hit += 1;
    });
    return tw.length ? hit / tw.length : 0;
  }

  /**
   * 영작을 표현 활용(30)·뜻 전달(30)·문법(25)·어휘·철자(15)로 나눠 채점합니다.
   * 반환: { ok, total, tone, headline, items:[{key,label,score,max,reason}], fixed, notes }
   */
  function scoreWriting(text, item) {
    var raw = String(text === null || typeof text === "undefined" ? "" : text);
    var s = raw.trim();
    var it = item || {};
    var items = [];
    var notes = [];
    var fixed = s;

    function put(key, label, score, max, reason) {
      items.push({ key: key, label: label, score: C.clamp(Math.round(score), 0, max), max: max, reason: reason });
    }

    if (!s) {
      put("exp", "표현 활용", 0, 30, "まだ 아무것도 쓰지 않았어요. 힌트 단어를 눌러 문장을 만들어 보세요.");
      put("meaning", "뜻 전달", 0, 30, "한국어 상황이 전달되지 않았어요.");
      put("grammar", "문법", 0, 25, "문장이 비어 있어 채점할 수 없어요.");
      put("spelling", "어휘·철자", 0, 15, "문장이 비어 있어 채점할 수 없어요.");
      return { ok: false, total: 0, tone: "again", headline: "먼저 영어로 한 문장 써 볼까요?", items: items, fixed: "", notes: [] };
    }

    /* 1) 표현 활용 30 — 이번 장면의 핵심 표현을 넣었는지 */
    var keys = it.keys || [];
    var low = " " + s.toLowerCase() + " ";
    var found = keys.filter(function (k) { return low.indexOf(String(k).toLowerCase()) >= 0; });
    var sim = it.target && C ? C.similarity(s, it.target) : 0;
    var exp = keys.length ? (30 * found.length) / keys.length : Math.round(30 * Math.max(sim, 0.5));
    if (keys.length && found.length === keys.length) exp = 30;
    if (keys.length && !found.length && sim >= 0.85) exp = 30;
    var expReason = found.length === keys.length && keys.length
      ? "핵심 표현 ‘" + keys.join("’, ‘") + "’를 모두 살렸어요."
      : found.length ? "‘" + found.join("’, ‘") + "’는 좋았어요. ‘" + keys.filter(function (k) { return found.indexOf(k) < 0; }).join("’, ‘") + "’도 넣어 보세요."
        : "이번 장면의 핵심 표현 ‘" + keys.join("’, ‘") + "’가 빠졌어요. " + (it.hint || "");
    put("exp", "표현 활용", exp, 30, expReason);

    /* 2) 뜻 전달 30 — 목표 문장의 내용어를 얼마나 담았는지 */
    var cover = it.target ? covered(it.target, s) : 0;
    var meaning = Math.round(30 * (0.6 * cover + 0.4 * sim));
    var meaningReason = cover >= 0.8 ? "하고 싶은 말이 거의 다 들어갔어요."
      : cover >= 0.5 ? "뜻은 통하지만 설명이 조금 빠졌어요. 목표 문장과 견줘 보세요."
        : "하고 싶은 말의 절반 이상이 빠졌어요. 한국어 상황을 다시 읽어 보세요.";
    if (hasHangul(s)) {
      meaning = Math.min(meaning, 12);
      meaningReason = "한글이 섞여 뜻이 영어로 전달되지 않아요. 영어 단어로 바꿔 써 보세요.";
    }
    put("meaning", "뜻 전달", meaning, 30, meaningReason);

    /* 3) 문법 25 — 문장 모양과 대표 오류 */
    var grammar = 25;
    var gReasons = [];
    if (!/[.!?]$/.test(fixed)) { grammar -= 2; gReasons.push("문장 끝에 마침표(.)를 찍어요."); fixed += "."; }
    if (/^[a-z]/.test(fixed)) { grammar -= 2; gReasons.push("문장은 대문자로 시작해요."); fixed = fixed.charAt(0).toUpperCase() + fixed.slice(1); }
    if (/\s{2,}/.test(fixed)) { grammar -= 1; gReasons.push("띄어쓰기는 한 칸만 해요."); fixed = fixed.replace(/\s{2,}/g, " "); }
    var dup = fixed.match(/\b(\w+)\s+\1\b/i);
    if (dup) { grammar -= 3; gReasons.push("같은 단어가 두 번 나와요: “" + dup[0] + "”"); fixed = fixed.replace(/\b(\w+)\s+\1\b/gi, "$1"); }
    GRAMMAR_RULES.forEach(function (r) {
      var m = fixed.match(r.re);
      if (!m) return;
      var to = typeof r.to === "function" ? r.to(m[0]) : r.to;
      var after = fixed.replace(r.re, to);
      if (after !== fixed) {
        grammar -= r.pen;
        gReasons.push(r.msg + " → " + after);
        fixed = after;
      }
    });
    if (!/[a-zA-Z]{3,}/.test(s)) { grammar = Math.min(grammar, 6); gReasons.push("영어 낱말로 문장을 만들어 주세요."); }
    put("grammar", "문법", grammar, 25, gReasons.length ? gReasons[0] : "문장 모양과 어순이 깔끔해요." + (gReasons.length > 1 ? " " + gReasons.slice(1).join(" ") : ""));
    notes = gReasons.slice(1).concat(notes);

    /* 4) 어휘·철자 15 — 철자가 살짝 틀린 낱말 */
    var spell = 15;
    var spellReasons = [];
    var pool = [];
    (it.words || []).forEach(function (w) { tokens(w).forEach(function (t) { pool.push(t); }); });
    if (it.target) tokens(it.target).forEach(function (t) { pool.push(t); });
    tokens(s).forEach(function (w) {
      if (w.length < 3 || /^\d+$/.test(w)) return;
      if (pool.indexOf(w) >= 0) return;
      var near = pool.filter(function (p) { return p.length > 2 && C && C.levenshtein(w, p) === 1; })[0];
      if (near) {
        spell -= 4;
        if (spellReasons.indexOf(near) < 0) spellReasons.push("‘" + w + "’는 ‘" + near + "’의 철자예요.");
      }
    });
    put("spelling", "어휘·철자", spell, 15, spellReasons.length ? spellReasons.join(" ") : "철자가 정확해요.");

    var total = items.reduce(function (a, x) { return a + x.score; }, 0);
    var tone = total >= 85 ? "great" : total >= 65 ? "good" : "again";
    var headline = tone === "great" ? "바로 쓸 수 있는 문장이에요!" : tone === "good" ? "거의 다 왔어요. 표시한 곳만 고쳐 볼까요?" : "한 번 더! 모범 문장과 비교해 보세요.";
    return {
      ok: true, total: total, tone: tone, headline: headline,
      items: items, fixed: fixed, notes: notes,
      model: it.target || "", modelKo: it.ko || ""
    };
  }

  /* ---------- 말하기 4대 항목 ---------- */
  /**
   * 더빙 점수: 정확성·유창성·완성도·억양 (각 100점).
   * 마이크 인식이 있으면 들린 말과 대사를 비교하고, 없으면 5초 타이머와
   * '직접 더빙했어요' 체크를 바탕으로 자기 점검 값으로 계산합니다.
   */
  function scoreDubbing(input) {
    var d = input || {};
    var line = d.line || {};
    var target = String(line.en || "");
    var transcript = String(d.transcript || "").trim();
    var mic = !!d.mic;
    var seconds = Math.max(0, Number(d.seconds) || 0);
    var words = Math.max(1, countWords(target));
    var targetSec = words / 2.3 + 0.5;

    var acc, flu, comp, into, basis;
    if (transcript) {
      var sim = C ? C.similarity(target, transcript) : 0;
      acc = Math.round(C.clamp(sim * 100, 0, 100));
      into = Math.round(C.clamp(48 + sim * 46 + (/[.!?]$/.test(transcript) ? 4 : 0), 0, 100));
      basis = "mic";
    } else {
      acc = mic ? 66 : 60;
      into = mic ? 64 : 58;
      basis = mic ? "self" : "self";
    }
    if (mic || seconds > 0) {
      var ratio = seconds / targetSec;
      comp = Math.round(C.clamp(100 - Math.abs(1 - ratio) * 55, 40, 100));
      flu = Math.round(C.clamp(100 - Math.abs(1 - ratio) * 70, 35, 100));
    } else {
      comp = 50;
      flu = 45;
    }
    if (!mic && seconds > 0) {
      comp = Math.round(C.clamp(comp + 4, 40, 100));
      flu = Math.round(C.clamp(flu + 4, 35, 100));
    }
    var total = Math.round((acc + flu + comp + into) / 4);
    return {
      acc: Math.round(acc), flu: Math.round(flu), comp: Math.round(comp), into: Math.round(into),
      total: total, mic: mic, basis: basis, heard: transcript,
      targetSec: Math.round(targetSec * 10) / 10,
      labels: [
        { key: "acc", label: "정확성", score: Math.round(acc), desc: "대사와 같은 말을 했는지" },
        { key: "flu", label: "유창성", score: Math.round(flu), desc: "끊김 없이 말한 속도" },
        { key: "comp", label: "완성도", score: Math.round(comp), desc: "대사를 끝까지 말했는지" },
        { key: "into", label: "억양", score: Math.round(into), desc: "문장 흐름과 강세" }
      ]
    };
  }

  /** 틀린 단어·영작 모범 문장을 간격 반복 복습 큐에 넣을 문항으로 만듭니다. */
  function sipItems(scene, opts) {
    if (!scene) return [];
    var only = opts && opts.words ? opts.words : null;
    var out = [];
    scene.words.forEach(function (w, i) {
      if (only && only.indexOf(w.en) < 0) return;
      var distract = scene.words.filter(function (x) { return x.en !== w.en; }).map(function (x) { return x.en; }).slice(0, 3);
      var choices = distract.concat([w.en]);
      if (C) choices = C.shuffle(choices);
      out.push({
        id: "baegot-word-" + scene.id + "-" + i, lang: "en", source: "baegot", kind: "word",
        ask: "이 뜻에 맞는 영어 표현을 고르세요", prompt: w.ko, sub: scene.title,
        answer: w.en, choices: choices, reading: "", note: w.tip, speak: w.en, unitNo: 0
      });
    });
    return out;
  }

  function sipWriting(scene, index) {
    if (!scene) return [];
    var item = scene.write[index || 0];
    if (!item) return [];
    var others = [];
    SCENES.forEach(function (sc) {
      sc.write.forEach(function (w) { if (w.target !== item.target) others.push(w.target); });
    });
    var choices = [others[0], others[3] || others[1], item.target].filter(function (x) { return !!x; });
    if (C) choices = C.shuffle(choices);
    return [{
      id: "baegot-write-" + scene.id + "-" + (index || 0), lang: "en", source: "baegot", kind: "output",
      ask: "이 상황에 맞는 영어 문장을 고르세요", prompt: item.ko, sub: scene.title,
      answer: item.target, choices: choices, reading: "", note: item.hint, speak: item.target, unitNo: 0
    }];
  }

  global.KING_BAEGOT = {
    scenes: SCENES,
    steps: STEPS,
    finishXp: FINISH_XP,
    byId: byId,
    indexOfId: indexOfId,
    wordQuiz: wordQuiz,
    scoreWriting: scoreWriting,
    scoreDubbing: scoreDubbing,
    sipItems: sipItems,
    sipWriting: sipWriting,
    countWords: countWords,
    hasHangul: hasHangul
  };
})(typeof window !== "undefined" ? window : this);
