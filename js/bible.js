/* 킹링고 — 정철식 영어성경 암송·쉐도잉 (잠언·시편·복음서 14구절)
 * ① 장면(삽화) 단서 + 문장 끊어 읽기로 듣고 따라 말하기(쉐도잉)
 * ② 핵심 단어 빈칸 채우기로 암송 테스트
 * ③ 내 말로 리텔링 → 암송 인증(스톤·배지 적립, 복습 큐 연동)
 * 영어는 어린이도 읽을 수 있는 쉬운 표현으로 옮긴 것입니다(특정 번역본 인용 아님).
 */
(function (global) {
  "use strict";

  var VERSES = [
    {
      id: "bib-prov-3-5", book: "잠언", ref: "잠언 3:5-6", emoji: "🛤️",
      scene: "갈림길에서 마음을 다해 주님을 바라보는 장면",
      art: { sky: ["#e9f3ff", "#cfe4ff"], hill: "#a8d48a", icon: "🛤️", small: ["❤️", "🙏"] },
      ko: "마음을 다해 주님을 신뢰하고, 네 자신의 판단을 의지하지 말아라.",
      chunks: [
        { en: "Trust in the Lord", ko: "주님을 신뢰하라" },
        { en: "with all your heart.", ko: "마음을 다해" },
        { en: "Do not lean on", ko: "의지하지 말라" },
        { en: "your own understanding.", ko: "네 자신의 판단에" }
      ],
      blanks: [{ word: "heart", ko: "마음" }, { word: "understanding", ko: "판단" }],
      decoys: ["money", "strength"],
      words: [{ en: "trust", ko: "신뢰하다" }, { en: "lean on", ko: "의지하다" }, { en: "understanding", ko: "이해·판단" }],
      retell: {
        ask: "내가 마음을 다해 신뢰하는 대상은 무엇인가요?",
        ask2: "내 판단 대신 무엇을 볼까요?",
        model: "I will trust in the Lord with all my heart, not my own understanding."
      }
    },
    {
      id: "bib-prov-4-23", book: "잠언", ref: "잠언 4:23", emoji: "🫀",
      scene: "무엇보다 소중한 마음을 두 손으로 지키는 장면",
      art: { sky: ["#fff2ea", "#ffe0cf"], hill: "#f0c08a", icon: "🫀", small: ["🛡️", "✨"] },
      ko: "무엇보다 네 마음을 지켜라. 마음이 삶의 샘이기 때문이다.",
      chunks: [
        { en: "Above all else,", ko: "무엇보다" },
        { en: "guard your heart,", ko: "네 마음을 지켜라" },
        { en: "for it is the wellspring of life.", ko: "그것이 삶의 샘이기 때문이다" }
      ],
      blanks: [{ word: "guard", ko: "지키다" }, { word: "wellspring", ko: "샘" }],
      decoys: ["gate", "window"],
      words: [{ en: "above all else", ko: "무엇보다" }, { en: "guard", ko: "지키다" }, { en: "wellspring", ko: "샘" }],
      retell: {
        ask: "무엇보다 지켜야 할 것은 무엇인가요?",
        ask2: "내 마음이 삶의 샘이라는 말은 무슨 뜻일까요?",
        model: "I will guard my heart above all else, because it is the wellspring of life."
      }
    },
    {
      id: "bib-prov-16-3", book: "잠언", ref: "잠언 16:3", emoji: "📝",
      scene: "계획표를 주님께 올려 드리는 장면",
      art: { sky: ["#eef7e7", "#d9efc7"], hill: "#9fd07a", icon: "📝", small: ["🤲", "🌱"] },
      ko: "네가 하는 일을 주님께 맡겨라. 그러면 네 계획이 이루어진다.",
      chunks: [
        { en: "Commit your work", ko: "네 일을 맡겨라" },
        { en: "to the Lord,", ko: "주님께" },
        { en: "and your plans will be established.", ko: "그러면 계획이 이루어진다" }
      ],
      blanks: [{ word: "Commit", ko: "맡기다" }, { word: "established", ko: "이루어지다" }],
      decoys: ["hide", "borrow"],
      words: [{ en: "commit", ko: "맡기다" }, { en: "plan", ko: "계획" }, { en: "establish", ko: "세우다" }],
      retell: {
        ask: "오늘 내 일을 누구에게 맡길까요?",
        ask2: "맡긴 뒤에 내 계획은 어떻게 되나요?",
        model: "I will commit my work to the Lord, and my plans will be established."
      }
    },
    {
      id: "bib-prov-17-22", book: "잠언", ref: "잠언 17:22", emoji: "😊",
      scene: "웃는 얼굴이 약이 되어 몸이 가벼워지는 장면",
      art: { sky: ["#fffbe6", "#ffeeb8"], hill: "#e8cf7a", icon: "😊", small: ["💊", "🌞"] },
      ko: "즐거운 마음은 좋은 약이지만, 눌린 마음은 뼈를 마르게 한다.",
      chunks: [
        { en: "A cheerful heart", ko: "즐거운 마음은" },
        { en: "is good medicine,", ko: "좋은 약이지만" },
        { en: "but a crushed spirit", ko: "눌린 마음은" },
        { en: "dries up the bones.", ko: "뼈를 마르게 한다" }
      ],
      blanks: [{ word: "cheerful", ko: "즐거운" }, { word: "medicine", ko: "약" }],
      decoys: ["heavy", "lesson"],
      words: [{ en: "cheerful", ko: "기쁜" }, { en: "medicine", ko: "약" }, { en: "crushed", ko: "짓눌린" }],
      retell: {
        ask: "기쁜 마음은 무엇과 같나요?",
        ask2: "오늘 내 마음을 가볍게 하는 방법은?",
        model: "A cheerful heart is good medicine, so I will keep my heart light today."
      }
    },
    {
      id: "bib-ps-23-1", book: "시편", ref: "시편 23:1", emoji: "🐑",
      scene: "푸른 풀밭에서 양을 돌보는 목자의 장면",
      art: { sky: ["#e8f6ff", "#c9e8ff"], hill: "#8fcf74", icon: "🐑", small: ["🌿", "☀️"] },
      ko: "주님은 나의 목자시니, 내게 부족함이 없습니다.",
      chunks: [
        { en: "The Lord is my shepherd.", ko: "주님은 나의 목자시니" },
        { en: "I shall not want.", ko: "내게 부족함이 없다" }
      ],
      blanks: [{ word: "shepherd", ko: "목자" }, { word: "want", ko: "부족하다" }],
      decoys: ["teacher", "fail"],
      words: [{ en: "shepherd", ko: "목자" }, { en: "want", ko: "부족하다" }],
      retell: {
        ask: "나를 돌보는 목자는 누구인가요?",
        ask2: "목자가 있으면 무엇이 부족하지 않나요?",
        model: "The Lord is my shepherd, so I shall not want."
      }
    },
    {
      id: "bib-ps-46-1", book: "시편", ref: "시편 46:1", emoji: "🏔️",
      scene: "폭풍 속에서도 든든한 바위 성에 숨는 장면",
      art: { sky: ["#e9edf7", "#c8d2ea"], hill: "#8f9fc0", icon: "🏔️", small: ["🛡️", "💪"] },
      ko: "하나님은 우리의 피난처와 힘이시며, 환난 때 가까이 계신 도움입니다.",
      chunks: [
        { en: "God is our refuge and strength,", ko: "하나님은 피난처와 힘이시며" },
        { en: "a very present help in trouble.", ko: "환난 때 가까이 계신 도움이다" }
      ],
      blanks: [{ word: "refuge", ko: "피난처" }, { word: "strength", ko: "힘" }],
      decoys: ["castle", "silence"],
      words: [{ en: "refuge", ko: "피난처" }, { en: "strength", ko: "힘" }, { en: "trouble", ko: "환난" }],
      retell: {
        ask: "힘들 때 어디로 피할 수 있나요?",
        ask2: "환난 때 하나님은 어디에 계신가요?",
        model: "God is my refuge and strength, and he is very near in trouble."
      }
    },
    {
      id: "bib-ps-119-105", book: "시편", ref: "시편 119:105", emoji: "🕯️",
      scene: "어두운 길을 등불 하나가 환하게 비추는 장면",
      art: { sky: ["#2b3352", "#141a2e"], hill: "#3c4668", icon: "🕯️", small: ["👣", "✨"] },
      ko: "주의 말씀은 내 발의 등불이요, 내 길의 빛입니다.",
      chunks: [
        { en: "Your word is a lamp", ko: "주의 말씀은 등불" },
        { en: "to my feet", ko: "내 발에" },
        { en: "and a light to my path.", ko: "내 길의 빛이다" }
      ],
      blanks: [{ word: "lamp", ko: "등불" }, { word: "path", ko: "길" }],
      decoys: ["rope", "door"],
      words: [{ en: "word", ko: "말씀" }, { en: "lamp", ko: "등불" }, { en: "path", ko: "길" }],
      retell: {
        ask: "오늘 내 길을 밝혀 주는 것은 무엇인가요?",
        ask2: "말씀이 비추는 곳은 발과 어디인가요?",
        model: "Your word is a lamp to my feet and a light to my path."
      }
    },
    {
      id: "bib-ps-118-24", book: "시편", ref: "시편 118:24", emoji: "🌈",
      scene: "새 아침 무지개 아래에서 기뻐하는 장면",
      art: { sky: ["#eaf7ff", "#ffe9d6"], hill: "#9cd47f", icon: "🌈", small: ["🎉", "🐦"] },
      ko: "이 날은 주님이 만드신 날이니, 기뻐하고 즐거워합시다.",
      chunks: [
        { en: "This is the day the Lord has made.", ko: "이 날은 주님이 만드신 날이다" },
        { en: "Let us rejoice", ko: "기뻐하자" },
        { en: "and be glad in it.", ko: "그 날에 즐거워하자" }
      ],
      blanks: [{ word: "rejoice", ko: "기뻐하다" }, { word: "glad", ko: "기쁜" }],
      decoys: ["complain", "hurry"],
      words: [{ en: "rejoice", ko: "기뻐하다" }, { en: "glad", ko: "기쁜" }, { en: "made", ko: "만드시다" }],
      retell: {
        ask: "오늘 이 날은 누가 만드셨나요?",
        ask2: "오늘 하루를 어떤 마음으로 보낼까요?",
        model: "This is the day the Lord has made, so I will rejoice and be glad in it."
      }
    },
    {
      id: "bib-john-3-16", book: "복음서", ref: "요한복음 3:16", emoji: "🎁",
      scene: "세상을 향해 가장 큰 선물을 내미는 장면",
      art: { sky: ["#fff0f4", "#ffd9e4"], hill: "#e5a3b8", icon: "🎁", small: ["🌍", "❤️"] },
      ko: "하나님이 세상을 이처럼 사랑하셔서 외아들을 주셨습니다.",
      chunks: [
        { en: "For God so loved the world", ko: "하나님이 세상을 이처럼 사랑하셔서" },
        { en: "that he gave his only Son.", ko: "외아들을 주셨다" }
      ],
      blanks: [{ word: "loved", ko: "사랑하셨다" }, { word: "Son", ko: "아들" }],
      decoys: ["judged", "servant"],
      words: [{ en: "loved", ko: "사랑하다" }, { en: "world", ko: "세상" }, { en: "only Son", ko: "외아들" }],
      retell: {
        ask: "하나님이 세상에 준 가장 큰 선물은 무엇인가요?",
        ask2: "그 선물은 왜 주신 걸까요?",
        model: "God so loved the world that he gave his only Son."
      }
    },
    {
      id: "bib-john-14-6", book: "복음서", ref: "요한복음 14:6", emoji: "🧭",
      scene: "길과 진리와 생명을 가리키는 나침반 장면",
      art: { sky: ["#eef2ff", "#d6ddfb"], hill: "#94a3d6", icon: "🧭", small: ["🛣️", "🌱"] },
      ko: "나는 길이요 진리요 생명입니다.",
      chunks: [
        { en: "I am the way", ko: "나는 길이며" },
        { en: "and the truth", ko: "진리이며" },
        { en: "and the life.", ko: "생명이다" }
      ],
      blanks: [{ word: "truth", ko: "진리" }, { word: "life", ko: "생명" }],
      decoys: ["proof", "prize"],
      words: [{ en: "way", ko: "길" }, { en: "truth", ko: "진리" }, { en: "life", ko: "생명" }],
      retell: {
        ask: "예수님은 자신을 무엇이라고 하셨나요?",
        ask2: "내가 가는 길이 바르다면 무엇을 보면 알 수 있나요?",
        model: "Jesus is the way, the truth, and the life."
      }
    },
    {
      id: "bib-matt-11-28", book: "복음서", ref: "마태복음 11:28", emoji: "🛋️",
      scene: "무거운 짐을 내려놓고 쉬는 장면",
      art: { sky: ["#f4f1ff", "#e2daf8"], hill: "#b0a3d8", icon: "🛋️", small: ["🎒", "🕊️"] },
      ko: "수고하고 무거운 짐 진 자들아, 다 내게로 오라. 내가 너희를 쉬게 하리라.",
      chunks: [
        { en: "Come to me,", ko: "내게 오라" },
        { en: "all you who are weary and burdened,", ko: "수고하고 짐 진 모든 사람들아" },
        { en: "and I will give you rest.", ko: "내가 너희를 쉬게 하리라" }
      ],
      blanks: [{ word: "weary", ko: "지친" }, { word: "rest", ko: "쉼" }],
      decoys: ["angry", "gold"],
      words: [{ en: "weary", ko: "지친" }, { en: "burdened", ko: "짐 진" }, { en: "rest", ko: "쉼" }],
      retell: {
        ask: "지칠 때 어디로 가면 되나요?",
        ask2: "예수님이 주시는 것은 무엇인가요?",
        model: "When I am weary, I will come to Jesus, and he will give me rest."
      }
    },
    {
      id: "bib-mark-12-30", book: "복음서", ref: "마가복음 12:30", emoji: "❤️‍🔥",
      scene: "마음과 목숨과 힘을 다해 사랑하는 장면",
      art: { sky: ["#fff0e6", "#ffd6bd"], hill: "#e8a679", icon: "❤️‍🔥", small: ["🙌", "🔥"] },
      ko: "마음을 다하고 목숨을 다하고 힘을 다해 주 하나님을 사랑하라.",
      chunks: [
        { en: "Love the Lord your God", ko: "주 하나님을 사랑하라" },
        { en: "with all your heart,", ko: "마음을 다하고" },
        { en: "with all your soul,", ko: "목숨을 다하고" },
        { en: "and with all your strength.", ko: "힘을 다해" }
      ],
      blanks: [{ word: "heart", ko: "마음" }, { word: "soul", ko: "목숨·영혼" }, { word: "strength", ko: "힘" }],
      decoys: ["voice", "money"],
      words: [{ en: "love", ko: "사랑하다" }, { en: "soul", ko: "영혼" }, { en: "strength", ko: "힘" }],
      retell: {
        ask: "하나님을 사랑하는 세 가지 방법은?",
        ask2: "오늘 내 힘을 다해 할 수 있는 일은?",
        model: "I will love the Lord my God with all my heart and with all my strength."
      }
    },
    {
      id: "bib-john-8-12", book: "복음서", ref: "요한복음 8:12", emoji: "💡",
      scene: "어둠 속을 밝히는 큰 빛을 따라 걷는 장면",
      art: { sky: ["#20263f", "#0f1424"], hill: "#39446b", icon: "💡", small: ["🌟", "👣"] },
      ko: "나는 세상의 빛입니다. 나를 따르는 사람은 어둠 속을 걷지 않습니다.",
      chunks: [
        { en: "I am the light of the world.", ko: "나는 세상의 빛이다" },
        { en: "Whoever follows me", ko: "나를 따르는 사람은" },
        { en: "will not walk in darkness.", ko: "어둠 속을 걷지 않는다" }
      ],
      blanks: [{ word: "light", ko: "빛" }, { word: "darkness", ko: "어둠" }],
      decoys: ["shadow", "music"],
      words: [{ en: "light", ko: "빛" }, { en: "follow", ko: "따르다" }, { en: "darkness", ko: "어둠" }],
      retell: {
        ask: "예수님을 따르면 어디를 걷나요?",
        ask2: "오늘 내 주변을 밝힐 작은 빛은 무엇일까요?",
        model: "Jesus is the light of the world, and whoever follows him will not walk in darkness."
      }
    },
    {
      id: "bib-matt-5-16", book: "복음서", ref: "마태복음 5:16", emoji: "🕯️",
      scene: "사람들 앞에서 등불을 밝게 비추는 장면",
      art: { sky: ["#fff9ea", "#ffe9b0"], hill: "#e0c878", icon: "🕯️", small: ["👀", "🤲"] },
      ko: "너희 빛을 사람들 앞에 비추어, 그들이 너희 선한 행실을 보게 하라.",
      chunks: [
        { en: "Let your light shine before others,", ko: "네 빛을 사람들 앞에 비추어" },
        { en: "so that they may see", ko: "그들이 보게 하라" },
        { en: "your good works.", ko: "너의 선한 행실을" }
      ],
      blanks: [{ word: "shine", ko: "비추다" }, { word: "works", ko: "행실" }],
      decoys: ["hide", "words"],
      words: [{ en: "shine", ko: "비추다" }, { en: "good works", ko: "선한 행실" }, { en: "others", ko: "다른 사람들" }],
      retell: {
        ask: "내 빛을 어떻게 보여 줄까요?",
        ask2: "사람들이 내게서 보았으면 하는 것은?",
        model: "I will let my light shine before others, so that they may see my good works."
      }
    }
  ];

  /* ---------- 배지 (책별 · 전체) ---------- */
  var BADGES = [
    { id: "badge-prov", emoji: "🌱", name: "잠언 새싹", book: "잠언", desc: "잠언 구절을 모두 암송했어요" },
    { id: "badge-ps", emoji: "🎵", name: "시편 노래", book: "시편", desc: "시편 구절을 모두 암송했어요" },
    { id: "badge-gospel", emoji: "🕯️", name: "복음서 등불", book: "복음서", desc: "복음서 구절을 모두 암송했어요" },
    { id: "badge-all", emoji: "👑", name: "영어성경 암송왕", book: "", desc: "14구절을 모두 암송했어요" }
  ];

  var BOOKS = ["잠언", "시편", "복음서"];

  function indexBy(list, key) {
    var map = {};
    list.forEach(function (x) { map[x[key]] = x; });
    return map;
  }

  var byIdMap = indexBy(VERSES, "id");

  /** 구절의 영어 문장을 chunk 그대로 이어 붙인 것이 en과 같은지 확인할 때 씁니다. */
  function enOf(v) {
    return v.chunks.map(function (c) { return c.en; }).join(" ");
  }

  /** 영어 문장을 토큰으로 나누고, 빈칸 단어에 번호를 매깁니다. */
  function plan(v) {
    var blanks = v.blanks || [];
    var used = [];
    var tokens = String(enOf(v)).split(/\s+/).map(function (raw) {
      var bare = raw.replace(/[^A-Za-z']/g, "").toLowerCase();
      var idx = -1;
      for (var i = 0; i < blanks.length; i++) {
        if (used.indexOf(i) >= 0) continue;
        if (String(blanks[i].word).toLowerCase() === bare) { idx = i; used.push(i); break; }
      }
      return { text: raw, blank: idx };
    });
    return { tokens: tokens, answers: blanks.map(function (b) { return b.word; }) };
  }

  /** 빈칸 테스트 보기: 정답 단어 + 헷갈리는 단어 1~2개를 섞습니다. */
  function choicesFor(v, blankIdx) {
    var answer = v.blanks[blankIdx].word;
    var out = [answer];
    (v.decoys || []).forEach(function (d) {
      if (out.length < 3 && String(d).toLowerCase() !== String(answer).toLowerCase()) out.push(d);
    });
    return out;
  }

  function bookCount(book) {
    return VERSES.filter(function (v) { return v.book === book; }).length;
  }

  global.KING_BIBLE = {
    version: 1,
    note: "쉬운 영어로 옮긴 암송 구절입니다. ① 듣고 따라 말하기 → ② 빈칸 암송 → ③ 리텔링 순서로 익혀요.",
    verses: VERSES,
    books: BOOKS,
    badges: BADGES,
    count: VERSES.length,
    byId: function (id) { return byIdMap[id] || null; },
    byBook: function (book) {
      return VERSES.filter(function (v) { return !book || v.book === book; });
    },
    bookCount: bookCount,
    en: enOf,
    plan: plan,
    choicesFor: choicesFor,
    firstId: function () { return VERSES[0].id; },
    nextId: function (id) {
      var i = VERSES.map(function (v) { return v.id; }).indexOf(id);
      if (i < 0) return VERSES[0].id;
      return VERSES[(i + 1) % VERSES.length].id;
    },
    /** 완료한 구절 id 목록으로 배지 earned를 계산합니다. */
    badgesFor: function (doneIds) {
      var done = {};
      (doneIds || []).forEach(function (id) { done[id] = true; });
      return BADGES.map(function (b) {
        var need = b.book ? VERSES.filter(function (v) { return v.book === b.book; }) : VERSES;
        var got = need.filter(function (v) { return done[v.id]; }).length;
        return { id: b.id, emoji: b.emoji, name: b.name, desc: b.desc, got: got, need: need.length, earned: need.length > 0 && got === need.length };
      });
    }
  };
})(typeof window !== "undefined" ? window : this);
