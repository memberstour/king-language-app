/* 킹링고 — 딕테이션(빈칸 듣기) · 한국식 vs 원어민 표현
 * 딕테이션: TTS로 문장을 듣고 빈칸에 들어갈 말을 보기에서 고릅니다.
 * 원어민 표현: 교과서에서 배운 표현과 실제로 쓰는 표현을 나란히 비교합니다.
 */
(function (global) {
  "use strict";

  var DICTATION = [
    /* 영어 */
    { id: "dict-en-01", lang: "en", text: "I'd like a large iced Americano.", ko: "큰 아이스 아메리카노 한 잔 주세요.", blank: "large", options: ["large", "small", "hot", "sweet"] },
    { id: "dict-en-02", lang: "en", text: "Do you have a table for two?", ko: "두 명 자리 있나요?", blank: "table", options: ["table", "room", "ticket", "menu"] },
    { id: "dict-en-03", lang: "en", text: "How much is this jacket?", ko: "이 재킷 얼마예요?", blank: "jacket", options: ["jacket", "coffee", "ticket", "apple"] },
    { id: "dict-en-04", lang: "en", text: "I usually get up at seven.", ko: "저는 보통 7시에 일어나요.", blank: "usually", options: ["usually", "never", "sorry", "ready"] },
    { id: "dict-en-05", lang: "en", text: "It's colder today than yesterday.", ko: "오늘이 어제보다 더 추워요.", blank: "colder", options: ["colder", "hotter", "cheaper", "easier"] },
    { id: "dict-en-06", lang: "en", text: "Can you hear me when I speak slowly?", ko: "천천히 말하면 들리나요?", blank: "slowly", options: ["slowly", "loudly", "early", "again"] },
    { id: "dict-en-07", lang: "en", text: "I'm looking for a jacket which is light and warm.", ko: "가볍고 따뜻한 재킷을 찾고 있어요.", blank: "light", options: ["light", "heavy", "dark", "long"] },
    { id: "dict-en-08", lang: "en", text: "My flight leaves in an hour.", ko: "제 비행기가 한 시간 뒤에 출발해요.", blank: "flight", options: ["flight", "bus", "train", "boat"] },
    { id: "dict-en-09", lang: "en", text: "Could you send me the report by Friday?", ko: "금요일까지 보고서를 보내 주시겠어요?", blank: "report", options: ["report", "receipt", "letter", "ticket"] },
    { id: "dict-en-10", lang: "en", text: "I have a meeting at three thirty.", ko: "3시 30분에 회의가 있어요.", blank: "meeting", options: ["meeting", "lunch", "movie", "class"] },
    { id: "dict-en-11", lang: "en", text: "This soup is really delicious.", ko: "이 수프 정말 맛있어요.", blank: "delicious", options: ["delicious", "dangerous", "different", "difficult"] },
    { id: "dict-en-12", lang: "en", text: "Please confirm the date and time.", ko: "날짜와 시간을 확인해 주세요.", blank: "confirm", options: ["confirm", "cancel", "cook", "count"] },

    /* 중국어 */
    { id: "dict-zh-01", lang: "zh", text: "我想喝一杯不太甜的拿铁。", ko: "너무 달지 않은 라테를 마시고 싶어요.", blank: "不太甜", options: ["不太甜", "太热", "很大", "很贵"] },
    { id: "dict-zh-02", lang: "zh", text: "请给我一份不放辣的炒饭。", ko: "맵지 않은 볶음밥 하나 주세요.", blank: "不放辣", options: ["不放辣", "不放盐", "很快", "很小"] },
    { id: "dict-zh-03", lang: "zh", text: "请问地铁站怎么走？", ko: "지하철역에 어떻게 가요?", blank: "地铁站", options: ["地铁站", "咖啡店", "洗手间", "酒店"] },
    { id: "dict-zh-04", lang: "zh", text: "这个多少钱？", ko: "이거 얼마예요?", blank: "多少钱", options: ["多少钱", "几点", "什么", "谁"] },
    { id: "dict-zh-05", lang: "zh", text: "我订了两个晚上的房间。", ko: "이틀 밤 묵을 방을 예약했어요.", blank: "两个晚上", options: ["两个晚上", "三个人", "明天早上", "一张票"] },
    { id: "dict-zh-06", lang: "zh", text: "今天比昨天冷多了。", ko: "오늘이 어제보다 훨씬 추워요.", blank: "冷", options: ["冷", "热", "忙", "贵"] },

    /* 일본어 */
    { id: "dict-ja-01", lang: "ja", text: "甘くないコーヒーをください。", ko: "달지 않은 커피 주세요.", blank: "甘くない", options: ["甘くない", "熱い", "大きい", "安い"] },
    { id: "dict-ja-02", lang: "ja", text: "駅まで歩いて行けますか。", ko: "역까지 걸어갈 수 있어요?", blank: "歩いて", options: ["歩いて", "走って", "車で", "電車で"] },
    { id: "dict-ja-03", lang: "ja", text: "おすすめは何ですか。", ko: "추천 메뉴는 뭐예요?", blank: "おすすめ", options: ["おすすめ", "メニュー", "会計", "水"] },
    { id: "dict-ja-04", lang: "ja", text: "二泊したいです。", ko: "이틀 묵고 싶어요.", blank: "二泊", options: ["二泊", "一泊", "三日", "二人"] },
    { id: "dict-ja-05", lang: "ja", text: "この映画はとてもよかったです。", ko: "이 영화 아주 좋았어요.", blank: "とても", options: ["とても", "あまり", "少し", "まだ"] },
    { id: "dict-ja-06", lang: "ja", text: "明日の午前中にメールを送ります。", ko: "내일 오전에 메일을 보내겠습니다.", blank: "午前中", options: ["午前中", "午後", "夜", "週末"] }
  ];

  var NATIVE = [
    { id: "nat-01", ko: "취미가 뭐예요?", textbook: "What's your hobby?", native: "What do you do for fun?", note: "hobby는 조금 딱딱해요. 원어민은 'for fun'으로 편하게 물어요." },
    { id: "nat-02", ko: "직업이 뭐예요?", textbook: "What's your job?", native: "What do you do?", note: "What do you do?가 가장 흔한 직업 질문이에요." },
    { id: "nat-03", ko: "그녀는 요리를 잘해요.", textbook: "She cooks well.", native: "She's a good cook.", note: "사람 됨됨이를 말할 때 'She's a good cook'처럼 명사로 말해요." },
    { id: "nat-04", ko: "잘 지내요.", textbook: "I'm fine, thank you.", native: "I'm doing great. / Not bad.", note: "I'm fine은 괜찮다는 뜻도 있어서, 기분 좋을 땐 doing great이 자연스러워요." },
    { id: "nat-05", ko: "어떻게 지내세요?", textbook: "How are you?", native: "How's it going? / How have you been?", note: "가까운 사이에는 How's it going?을 많이 써요." },
    { id: "nat-06", ko: "집에 갈 거예요.", textbook: "I'm going to go home.", native: "I'm gonna head home.", note: "head home은 '집 쪽으로 간다'는 편한 표현이에요." },
    { id: "nat-07", ko: "커피 한 잔 주세요.", textbook: "Give me a cup of coffee.", native: "Could I get a coffee?", note: "주문할 때 Give me보다 Could I get이 부드러워요." },
    { id: "nat-08", ko: "그건 잘 모르겠어요.", textbook: "I don't know about that.", native: "I'm not sure about that.", note: "확신이 없을 때 I'm not sure가 자연스러워요." },
    { id: "nat-09", ko: "정말 맛있어요.", textbook: "It's very delicious.", native: "It's really good.", note: "delicious 앞에는 very보다 really가 잘 어울려요." },
    { id: "nat-10", ko: "시간이 없어요.", textbook: "I have no time.", native: "I'm swamped. / I'm short on time.", note: "바쁘다는 뜻으로 swamped를 자주 써요." },
    { id: "nat-11", ko: "부탁 하나 들어줄래요?", textbook: "Please do me a favor.", native: "Could you do me a favor?", note: "부탁은 명령처럼 들리지 않게 Could you로 시작해요." },
    { id: "nat-12", ko: "나는 지루해요.", textbook: "I'm boring.", native: "I'm bored.", note: "boring은 '지루하게 만드는', bored는 '지루한'이에요." },
    { id: "nat-13", ko: "3시에 만나요.", textbook: "Let's meet at 3 o'clock.", native: "Let's meet at three.", note: "o'clock은 자주 생략해요." },
    { id: "nat-14", ko: "자러 갈게요.", textbook: "I want to sleep.", native: "I'm gonna hit the sack.", note: "hit the sack은 '잠자리에 들다'는 구어 표현이에요." },
    { id: "nat-15", ko: "좋아하는 음식이 뭐예요?", textbook: "What's your favorite food?", native: "What kind of food do you like?", note: "원어민은 '어떤 음식을 좋아해?'라고 더 자주 물어요." },
    { id: "nat-16", ko: "동의해요.", textbook: "I agree with you.", native: "That makes sense. / I'm with you.", note: "대화 중에는 That makes sense가 자연스러워요." }
  ];

  var dictById = {};
  DICTATION.forEach(function (d) { dictById[d.id] = d; });

  global.KING_DICTATION = {
    version: 1,
    items: DICTATION,
    byLang: function (lang) {
      return DICTATION.filter(function (d) { return d.lang === lang; });
    },
    byId: function (id) { return dictById[id] || null; },
    masked: function (item) {
      if (!item || !item.blank) return item ? item.text : "";
      return String(item.text).replace(item.blank, "______");
    },
    buildQuiz: function (lang, count) {
      var pool = DICTATION.filter(function (d) { return d.lang === lang; });
      var picked = [];
      var bag = pool.slice();
      // 간단한 섞기 + 앞에서 count개
      for (var i = bag.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = bag[i]; bag[i] = bag[j]; bag[j] = t;
      }
      for (var k = 0; k < bag.length && picked.length < (count || 6); k++) picked.push(bag[k]);
      return picked;
    }
  };

  global.KING_NATIVE = {
    version: 1,
    sets: NATIVE,
    byId: function (id) {
      for (var i = 0; i < NATIVE.length; i++) if (NATIVE[i].id === id) return NATIVE[i];
      return null;
    }
  };
})(typeof window !== "undefined" ? window : this);
