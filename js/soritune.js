/* 킹링고 — 소리튠 훈련 (소리튜닝 블라인드 리스닝 · 소리블록 · 음소 귀 구별)
 * 소리튠영어(soritunenglish.com)의 학습법을 킹링고 흐름에 맞게 옮긴 자료입니다.
 *  - 블라인드 리스닝: 교재 문장을 자막 없이 2~3번 듣고 스크립트로 확인한 뒤 다시 듣기
 *  - 소리블록: 문장을 의미·소리 덩어리로 나누고 블록을 다른 표현으로 바꿔 새 문장 리듬 익히기
 *  - 음소 귀 구별: 글자를 가리고 소리만 듣고 두 단어 구별하기
 * 화면은 js/app.js가 그립니다. 여기에는 자료와 계산만 둡니다.
 */
(function (global) {
  "use strict";

  /* ---------- 소리블록 ---------- */
  /* blocks[].alts 를 누르면 그 블록이 다음 표현으로 바뀝니다.
   * stress: 세게 읽는 단어 (문장 안에서 굵게 표시)
   * breakAfter: 숨을 끊는 블록 번호 (0부터). 슬래시(/)로 보여 줍니다.
   * focus: 강조 위치별 뉘앙스 팁
   */
  var BLOCKS = [
    {
      id: "sb-01", topic: "카페에서", emoji: "☕",
      ko: "나는 집에서 커피를 좀 마시고 싶어요.",
      blocks: [
        { text: "I want to", ko: "나는 ~하고 싶어" },
        {
          text: "drink some coffee", ko: "커피를 좀 마셔",
          alts: [
            { text: "drink some tea", ko: "차를 좀 마셔" },
            { text: "have some water", ko: "물을 좀 마셔" }
          ]
        },
        {
          text: "at home", ko: "집에서",
          alts: [
            { text: "at the office", ko: "사무실에서" },
            { text: "in the park", ko: "공원에서" }
          ]
        }
      ],
      stress: ["want", "coffee"],
      breakAfter: [0],
      focus: [
        { word: "coffee", text: "‘coffee’를 세게 말하면 마시고 싶은 것이 커피라는 점이 강조돼요. 차로 바꾸면 ‘drink some tea’가 돼요." },
        { word: "home", text: "‘home’을 세게 말하면 장소가 포인트예요. ‘at the office’로 바꾸면 ‘사무실에서 마시고 싶다’가 돼요." }
      ],
      tip: "want to는 ‘워너’처럼 붙여요. some은 ‘썸’보다 힘을 뺀 ‘섬’에 가깝게."
    },
    {
      id: "sb-02", topic: "카페 주문", emoji: "🥤",
      ko: "아이스 아메리카노 한 잔 포장해 주시겠어요?",
      blocks: [
        { text: "Can I get", ko: "~ 주시겠어요?" },
        {
          text: "an iced Americano", ko: "아이스 아메리카노",
          alts: [
            { text: "a hot latte", ko: "따뜻한 라떼" },
            { text: "a bottle of water", ko: "물 한 병" }
          ]
        },
        {
          text: "to go", ko: "포장으로",
          alts: [
            { text: "for here", ko: "여기서 마실게요" },
            { text: "with less ice", ko: "얼음 적게" }
          ]
        }
      ],
      stress: ["iced"],
      breakAfter: [1],
      focus: [
        { word: "iced", text: "‘iced’를 세게 말하면 차가운 음료가 포인트예요. ‘a hot latte’로 바꾸면 온도가 바뀌어요." },
        { word: "go", text: "‘to go’를 또렷하게 말하면 포장이라는 뜻이 분명해져요. 매장에서 마시려면 ‘for here’." }
      ],
      tip: "Can I는 ‘캐나이’로 붙이고, get은 ‘겟’보다 ‘걷’처럼 가볍게."
    },
    {
      id: "sb-03", topic: "식당에서", emoji: "🍜",
      ko: "지금 두 명 자리 있나요?",
      blocks: [
        { text: "Do you have", ko: "~ 있나요?" },
        {
          text: "a table for two", ko: "두 명 자리",
          alts: [
            { text: "a table for four", ko: "네 명 자리" },
            { text: "a seat by the window", ko: "창가 자리" }
          ]
        },
        {
          text: "right now", ko: "지금",
          alts: [
            { text: "at seven", ko: "7시에" },
            { text: "in ten minutes", ko: "10분 뒤에" }
          ]
        }
      ],
      stress: ["two"],
      breakAfter: [1],
      focus: [
        { word: "two", text: "‘two’를 세게 말하면 인원수가 핵심이에요. ‘for four’로 바꾸면 네 명으로 바뀌어요." },
        { word: "now", text: "‘right now’를 세게 말하면 ‘바로 지금’이라는 뜻이 살아요. ‘at seven’이면 예약 시간이 돼요." }
      ],
      tip: "Do you는 ‘두유’로 붙여요. table for two는 ‘테이블퍼투’처럼 for를 약하게."
    },
    {
      id: "sb-04", topic: "길 묻기", emoji: "🗺️",
      ko: "역이 어디인지 알려 주시겠어요?",
      blocks: [
        { text: "Could you tell me", ko: "~ 알려 주시겠어요?" },
        {
          text: "where the station is", ko: "역이 어디인지",
          alts: [
            { text: "where the bathroom is", ko: "화장실이 어디인지" },
            { text: "how to get to the airport", ko: "공항까지 가는 방법" }
          ]
        }
      ],
      stress: ["station"],
      breakAfter: [0],
      focus: [
        { word: "station", text: "‘station’을 세게 말하면 역이 궁금한 곳이에요. ‘bathroom’으로 바꾸면 화장실을 묻는 문장이 돼요." }
      ],
      tip: "Could you는 ‘쿠쥬’로 부드럽게. tell me where는 ‘텔미웨어’로 이어요."
    },
    {
      id: "sb-05", topic: "쇼핑", emoji: "🛍️",
      ko: "더 큰 사이즈로 이걸 입어 보고 싶어요.",
      blocks: [
        { text: "I'd like to", ko: "저는 ~하고 싶어요" },
        {
          text: "try this on", ko: "이걸 입어 보다",
          alts: [
            { text: "try that on", ko: "저걸 입어 보다" },
            { text: "buy this one", ko: "이걸 사다" }
          ]
        },
        {
          text: "in a bigger size", ko: "더 큰 사이즈로",
          alts: [
            { text: "in a smaller size", ko: "더 작은 사이즈로" },
            { text: "in black", ko: "검은색으로" }
          ]
        }
      ],
      stress: ["bigger"],
      breakAfter: [1],
      focus: [
        { word: "bigger", text: "‘bigger’를 세게 말하면 사이즈가 문제라는 뜻이에요. ‘in black’으로 바꾸면 색을 묻는 말이 돼요." }
      ],
      tip: "I'd like to는 ‘아이드라이크투’로 붙여요. try this on은 ‘트라이디슨’처럼 이어져요."
    },
    {
      id: "sb-06", topic: "자기소개", emoji: "🏢",
      ko: "저는 역 근처 회사에서 일해요.",
      blocks: [
        {
          text: "I work", ko: "저는 일해요",
          alts: [
            { text: "I study", ko: "저는 공부해요" }
          ]
        },
        {
          text: "at a company", ko: "회사에서",
          alts: [
            { text: "at a bank", ko: "은행에서" },
            { text: "at a school", ko: "학교에서" }
          ]
        },
        {
          text: "near the station", ko: "역 근처에서",
          alts: [
            { text: "in Seoul", ko: "서울에서" },
            { text: "near my home", ko: "우리 집 근처에서" }
          ]
        }
      ],
      stress: ["work", "near"],
      breakAfter: [1],
      focus: [
        { word: "work", text: "‘work’를 세게 말하면 하는 일이 포인트예요. ‘study’로 바꾸면 학생이 되는 문장이에요." },
        { word: "near", text: "‘near’를 세게 말하면 위치가 핵심이에요. ‘in Seoul’이면 도시가 바뀌어요." }
      ],
      tip: "work at a는 ‘워커러’처럼 붙어요. near the는 ‘니어더’로 이어요."
    },
    {
      id: "sb-07", topic: "전화 통화", emoji: "📞",
      ko: "죄송해요, 잘 안 들려요.",
      blocks: [
        { text: "I'm sorry", ko: "죄송해요" },
        {
          text: "I can't hear you", ko: "당신 말이 안 들려요",
          alts: [
            { text: "I can't see you", ko: "당신이 안 보여요" },
            { text: "I can't follow you", ko: "당신 말을 못 따라가겠어요" }
          ]
        },
        {
          text: "very well", ko: "잘",
          alts: [
            { text: "right now", ko: "지금은" },
            { text: "on this phone", ko: "이 전화로는" }
          ]
        }
      ],
      stress: ["can't"],
      breakAfter: [0],
      focus: [
        { word: "can't", text: "‘can’t’를 세게 끊어 말하면 부정이 분명해져요. can은 힘을 빼서 ‘큰’처럼 지나가요." }
      ],
      tip: "can't는 끝의 t를 살짝 터뜨려 can과 구별해요. hear you는 ‘히어유’로 붙여요."
    },
    {
      id: "sb-08", topic: "감사 인사", emoji: "🙏",
      ko: "숙제를 도와줘서 고마워요.",
      blocks: [
        { text: "Thank you", ko: "고마워요" },
        {
          text: "for helping me", ko: "도와줘서",
          alts: [
            { text: "for waiting for me", ko: "기다려 줘서" },
            { text: "for calling me", ko: "전화해 줘서" }
          ]
        },
        {
          text: "with my homework", ko: "숙제를",
          alts: [
            { text: "this morning", ko: "오늘 아침에" },
            { text: "today", ko: "오늘" }
          ]
        }
      ],
      stress: ["thank"],
      breakAfter: [0],
      focus: [
        { word: "thank", text: "‘Thank’을 세게 시작하면 고마움이 진하게 들려요. 뒤의 for는 힘을 빼요." }
      ],
      tip: "Thank you의 th는 혀끝을 살짝 물고. for는 약하게 ‘퍼’."
    },
    {
      id: "sb-09", topic: "날씨", emoji: "🌦️",
      ko: "오늘 오후에 비가 올 것 같아요.",
      blocks: [
        { text: "It looks like", ko: "~인 것 같아요" },
        {
          text: "it's going to rain", ko: "비가 올 것 같아요",
          alts: [
            { text: "it's going to snow", ko: "눈이 올 것 같아요" },
            { text: "it's going to be sunny", ko: "맑을 것 같아요" }
          ]
        },
        {
          text: "this afternoon", ko: "오늘 오후에",
          alts: [
            { text: "tomorrow morning", ko: "내일 아침에" },
            { text: "tonight", ko: "오늘 밤에" }
          ]
        }
      ],
      stress: ["rain"],
      breakAfter: [0],
      focus: [
        { word: "rain", text: "‘rain’을 세게 말하면 날씨가 핵심이에요. ‘snow’로 바꾸면 눈이 오는 문장이 돼요." },
        { word: "afternoon", text: "‘afternoon’을 세게 말하면 언제인지가 포인트예요. ‘tonight’이면 밤으로 바뀌어요." }
      ],
      tip: "It looks like는 ‘잇룩스라이크’로 붙여요. going to는 ‘고나’처럼 빠르게."
    },
    {
      id: "sb-10", topic: "주말 계획", emoji: "🎬",
      ko: "나는 집에 있으면서 영화를 볼 거예요.",
      blocks: [
        { text: "I'm going to", ko: "나는 ~할 거예요" },
        {
          text: "stay home", ko: "집에 있으면서",
          alts: [
            { text: "go out", ko: "밖에 나가서" },
            { text: "meet a friend", ko: "친구를 만나서" }
          ]
        },
        {
          text: "and watch a movie", ko: "영화를 볼 거예요",
          alts: [
            { text: "and read a book", ko: "책을 읽을 거예요" },
            { text: "and cook something", ko: "뭔가 요리할 거예요" }
          ]
        }
      ],
      stress: ["stay"],
      breakAfter: [1],
      focus: [
        { word: "home", text: "‘home’을 세게 말하면 집에서 쉬는 게 포인트예요. ‘go out’으로 바꾸면 외출 계획이 돼요." },
        { word: "movie", text: "‘movie’를 세게 말하면 무엇을 할지가 핵심이에요. ‘read a book’으로 바꾸면 독서 계획이 돼요." }
      ],
      tip: "I'm going to는 ‘암고나’처럼 붙여요. and는 ‘앤’보다 ‘언’에 가깝게 약하게."
    }
  ];

  /* ---------- 음소 귀 구별 짝 ---------- */
  /* a·b는 실제로 들려줄 말, labelA·labelB는 화면에 보여 줄 글자입니다. */
  var EAR_PAIRS = [
    { id: "ep-01", a: "light", b: "right", labelA: "light", labelB: "right", koA: "빛", koB: "오른쪽", tip: "l은 혀끝을 윗니 뒤에 붙이고, r은 입술을 살짝 둥글게 해요." },
    { id: "ep-02", a: "thirteen", b: "thirty", labelA: "13", labelB: "30", koA: "13", koB: "30", tip: "teen은 끝을 세게, thirty는 앞 ‘thir’를 세게." },
    { id: "ep-03", a: "live", b: "leave", labelA: "live", labelB: "leave", koA: "살다", koB: "떠나다", tip: "live는 짧은 ‘이’, leave는 길게 늘인 ‘이-’." },
    { id: "ep-04", a: "ship", b: "sheep", labelA: "ship", labelB: "sheep", koA: "배", koB: "양", tip: "ship은 짧게 ‘십’, sheep은 길게 ‘쉬-입’." },
    { id: "ep-05", a: "can", b: "can't", labelA: "can", labelB: "can't", koA: "할 수 있어", koB: "할 수 없어", tip: "can't는 끝의 t를 살짝 터뜨려 끊어 줘요." },
    { id: "ep-06", a: "work", b: "walk", labelA: "work", labelB: "walk", koA: "일하다", koB: "걷다", tip: "work는 ‘워-크’, walk는 입을 크게 벌려 ‘워-억’." },
    { id: "ep-07", a: "bed", b: "bad", labelA: "bed", labelB: "bad", koA: "침대", koB: "나쁜", tip: "bed는 입을 조금 벌리고, bad는 ‘애’처럼 크게 벌려요." },
    { id: "ep-08", a: "pen", b: "pan", labelA: "pen", labelB: "pan", koA: "펜", koB: "냄비", tip: "pen은 ‘에’, pan은 ‘애’. 입 모양이 달라요." },
    { id: "ep-09", a: "full", b: "fool", labelA: "full", labelB: "fool", koA: "가득 찬", koB: "바보", tip: "full은 짧게 ‘풀’, fool은 길게 ‘푸-울’." },
    { id: "ep-10", a: "cut", b: "cat", labelA: "cut", labelB: "cat", koA: "자르다", koB: "고양이", tip: "cut은 ‘커’, cat은 ‘캐’. 입을 벌리는 정도가 달라요." },
    { id: "ep-11", a: "think", b: "sink", labelA: "think", labelB: "sink", koA: "생각하다", koB: "싱크대", tip: "think의 th는 혀끝을 이 사이에 살짝 내밀어요." },
    { id: "ep-12", a: "very", b: "berry", labelA: "very", labelB: "berry", koA: "아주", koB: "베리", tip: "very의 v는 윗니를 아랫입술에 붙여 진동시켜요." },
    { id: "ep-13", a: "mouth", b: "mouse", labelA: "mouth", labelB: "mouse", koA: "입", koB: "쥐", tip: "mouth는 끝이 th, mouse는 ‘스’ 소리예요." },
    { id: "ep-14", a: "cheap", b: "jeep", labelA: "cheap", labelB: "jeep", koA: "싼", koB: "지프", tip: "cheap은 ‘츄’, jeep은 ‘쥬’. 성대가 울리는지 들어 보세요." },
    { id: "ep-15", a: "west", b: "vest", labelA: "west", labelB: "vest", koA: "서쪽", koB: "조끼", tip: "west의 w는 입술을 둥글게, vest의 v는 이로 아랫입술을 물어요." },
    { id: "ep-16", a: "rice", b: "lice", labelA: "rice", labelB: "lice", koA: "쌀", koB: "이(벌레)", tip: "rice의 r은 혀가 어디에도 닿지 않게, lice의 l은 혀끝을 붙여요." },
    { id: "ep-17", a: "born", b: "barn", labelA: "born", labelB: "barn", koA: "태어난", koB: "헛간", tip: "born은 입술을 동그랗게 오므려 ‘본’, barn은 입을 크게 벌려 ‘반’." },
    { id: "ep-18", a: "cord", b: "card", labelA: "cord", labelB: "card", koA: "줄", koB: "카드", tip: "cord는 입술을 오므려 ‘코-드’, card는 입을 크게 벌려 ‘카-드’." },
    { id: "ep-19", a: "port", b: "part", labelA: "port", labelB: "part", koA: "항구", koB: "부분", tip: "port는 ‘포-트’처럼 입술을 동그랗게, part는 ‘파-트’처럼 입을 크게 벌려요." }
  ];

  /* ---------- 도우미 ---------- */
  function shuffle(list, rand) {
    var arr = list.slice();
    var r = rand || Math.random;
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function blocks() { return BLOCKS; }

  function blockById(id) {
    for (var i = 0; i < BLOCKS.length; i++) if (BLOCKS[i].id === id) return BLOCKS[i];
    return null;
  }

  function blockIndex(id) {
    for (var i = 0; i < BLOCKS.length; i++) if (BLOCKS[i].id === id) return i;
    return -1;
  }

  function earPairs() { return EAR_PAIRS; }

  function earPairById(id) {
    for (var i = 0; i < EAR_PAIRS.length; i++) if (EAR_PAIRS[i].id === id) return EAR_PAIRS[i];
    return null;
  }

  /** 블록 하나가 가질 수 있는 표현들 (원래 표현이 0번) */
  function optionsFor(block) {
    return [{ text: block.text, ko: block.ko }].concat(block.alts || []);
  }

  /** picks[i] = 그 블록에서 고른 표현 번호(0이면 원래 표현) */
  function compose(item, picks) {
    if (!item) return { text: "", parts: [] };
    var parts = [];
    item.blocks.forEach(function (b, i) {
      var opts = optionsFor(b);
      var k = picks && typeof picks[i] === "number" ? picks[i] : 0;
      if (!(k >= 0 && k < opts.length)) k = 0;
      parts.push({ text: opts[k].text, ko: opts[k].ko, blockIndex: i, pick: k });
    });
    return { text: parts.map(function (p) { return p.text; }).join(" "), parts: parts };
  }

  /** 블록을 누를 때 다음 표현으로 (마지막이면 원래 표현으로) */
  function nextPick(item, i, picks) {
    var b = item.blocks[i];
    if (!b || !(b.alts && b.alts.length)) return 0;
    var cur = picks && typeof picks[i] === "number" ? picks[i] : 0;
    return (cur + 1) % (b.alts.length + 1);
  }

  function changedCount(picks) {
    var n = 0;
    if (!picks) return 0;
    Object.keys(picks).forEach(function (k) { if (picks[k] > 0) n += 1; });
    return n;
  }

  /** 강세 단어를 굵게 표시할 수 있도록 낱말로 나눕니다. */
  function tokens(text, stress) {
    var list = String(text || "").split(/\s+/).filter(Boolean);
    var set = {};
    (stress || []).forEach(function (w) { set[String(w).toLowerCase()] = true; });
    return list.map(function (w) {
      var clean = w.toLowerCase().replace(/[^a-z0-9']/g, "");
      return { text: w, stress: !!set[clean] };
    });
  }

  /** 6문제: 짝 하나를 골라 a 또는 b 중 하나를 들려주는 문제 */
  function buildEarQuiz(count, rand) {
    var r = rand || Math.random;
    var pairs = shuffle(EAR_PAIRS, r).slice(0, Math.min(count || 6, EAR_PAIRS.length));
    return pairs.map(function (p) {
      var answer = r() < 0.5 ? 0 : 1;
      return {
        pairId: p.id,
        say: answer === 0 ? p.a : p.b,
        answer: answer,
        options: [p.labelA, p.labelB],
        kos: [p.koA, p.koB],
        tip: p.tip
      };
    });
  }

  global.KING_SORITUNE = {
    blocks: BLOCKS,
    earPairs: EAR_PAIRS,
    blockById: blockById,
    blockIndex: blockIndex,
    earPairById: earPairById,
    optionsFor: optionsFor,
    compose: compose,
    nextPick: nextPick,
    changedCount: changedCount,
    tokens: tokens,
    buildEarQuiz: buildEarQuiz
  };
})(typeof window !== "undefined" ? window : this);
