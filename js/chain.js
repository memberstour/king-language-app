/* 킹링고 — 사슬 문장 잇기 · 발음 특강 · 실전 미션 데이터
 * 사슬 훈련: 짧은 기본 문장에 꼬리(that/who/because/when/if …)를 하나씩 붙여
 *           3단계로 길게 말하는 연습입니다. 단계마다 블록을 순서대로 조립합니다.
 * 발음 특강: 한국인이 헷갈리는 소리 쌍을 듣고 골라요.
 * 실전 미션: 월~금 하루 한 가지 롤플레이 미션.
 */
(function (global) {
  "use strict";

  /* ---------- 사슬 문장 세트 ---------- */
  var CHAIN_SETS = [
    /* ===== 영어 16세트 ===== */
    {
      id: "en-c01", lang: "en", topic: "카페", unit: 3, emoji: "☕",
      stages: [
        { label: "기본 문장", text: "I want an iced Americano.", ko: "아이스 아메리카노 한 잔 주세요.",
          blocks: ["I want an iced Americano."] },
        { label: "꼬리 1개 · 어떤 커피?", text: "I want an iced Americano that is not too sweet.", ko: "너무 달지 않은 아이스 아메리카노를 원해요.",
          blocks: ["I want an iced Americano", "that is not too sweet."] },
        { label: "꼬리 2개 · 왜?", text: "I want an iced Americano that is not too sweet because it is hot today.", ko: "오늘 더워서, 너무 달지 않은 아이스 아메리카노를 원해요.",
          blocks: ["I want an iced Americano", "that is not too sweet", "because it is hot today."] }
      ]
    },
    {
      id: "en-c02", lang: "en", topic: "식당", unit: 4, emoji: "🍜",
      stages: [
        { label: "기본 문장", text: "I'd like the chicken.", ko: "치킨으로 주세요.", blocks: ["I'd like the chicken."] },
        { label: "꼬리 1개 · 어떤 치킨?", text: "I'd like the chicken that comes with rice.", ko: "밥이 함께 나오는 치킨으로 주세요.",
          blocks: ["I'd like the chicken", "that comes with rice."] },
        { label: "꼬리 2개 · 그리고 하나 더", text: "I'd like the chicken that comes with rice, and a glass of water.", ko: "밥이 함께 나오는 치킨과 물 한 잔 주세요.",
          blocks: ["I'd like the chicken", "that comes with rice", "and a glass of water."] }
      ]
    },
    {
      id: "en-c03", lang: "en", topic: "호텔", unit: 13, emoji: "🏨",
      stages: [
        { label: "기본 문장", text: "I need a room.", ko: "방 하나가 필요해요.", blocks: ["I need a room."] },
        { label: "꼬리 1개 · 며칠?", text: "I need a room for two nights.", ko: "이틀 묵을 방이 필요해요.",
          blocks: ["I need a room", "for two nights."] },
        { label: "꼬리 2개 · 조건 붙이기", text: "I need a room for two nights if you have one with a view.", ko: "전망 좋은 방이 있으면 이틀 묵을 방이 필요해요.",
          blocks: ["I need a room", "for two nights", "if you have one with a view."] }
      ]
    },
    {
      id: "en-c04", lang: "en", topic: "여행", unit: 13, emoji: "✈️",
      stages: [
        { label: "기본 문장", text: "Can you tell me where the gate is?", ko: "게이트가 어디인지 알려 주시겠어요?", blocks: ["Can you tell me", "where the gate is?"] },
        { label: "꼬리 1개 · 어느 편?", text: "Can you tell me where the gate for flight 302 is?", ko: "302편 게이트가 어디인지 알려 주시겠어요?",
          blocks: ["Can you tell me", "where the gate for flight 302 is?"] },
        { label: "꼬리 2개 · 왜?", text: "Can you tell me where the gate for flight 302 is, because my flight leaves in an hour?", ko: "제 비행기가 한 시간 뒤에 출발해서요.",
          blocks: ["Can you tell me", "where the gate for flight 302 is", "because my flight leaves in an hour?"] }
      ]
    },
    {
      id: "en-c05", lang: "en", topic: "길찾기", unit: 5, emoji: "🗺️",
      stages: [
        { label: "기본 문장", text: "Is this the way to the station?", ko: "이 길이 역으로 가는 길인가요?", blocks: ["Is this the way to the station?"] },
        { label: "꼬리 1개 · 어떻게?", text: "Is this the way to the station on foot?", ko: "걸어서 역에 가는 길인가요?",
          blocks: ["Is this the way to the station", "on foot?"] },
        { label: "꼬리 2개 · 아니면?", text: "Is this the way to the station on foot, or should I take a taxi?", ko: "걸어서 가는 길인가요, 아니면 택시를 타야 할까요?",
          blocks: ["Is this the way to the station", "on foot", "or should I take a taxi?"] }
      ]
    },
    {
      id: "en-c06", lang: "en", topic: "쇼핑", unit: 6, emoji: "🛍️",
      stages: [
        { label: "기본 문장", text: "I'm looking for a jacket.", ko: "재킷을 찾고 있어요.", blocks: ["I'm looking for a jacket."] },
        { label: "꼬리 1개 · 어떤 재킷?", text: "I'm looking for a jacket which is light and warm.", ko: "가볍고 따뜻한 재킷을 찾고 있어요.",
          blocks: ["I'm looking for a jacket", "which is light and warm."] },
        { label: "꼬리 2개 · 왜?", text: "I'm looking for a jacket which is light and warm, so I can wear it in spring.", ko: "봄에 입으려고 가볍고 따뜻한 재킷을 찾고 있어요.",
          blocks: ["I'm looking for a jacket", "which is light and warm", "so I can wear it in spring."] }
      ]
    },
    {
      id: "en-c07", lang: "en", topic: "일상", unit: 7, emoji: "⏰",
      stages: [
        { label: "기본 문장", text: "I usually drink coffee.", ko: "저는 보통 커피를 마셔요.", blocks: ["I usually drink coffee."] },
        { label: "꼬리 1개 · 언제?", text: "I usually drink coffee when I wake up.", ko: "일어나면 보통 커피를 마셔요.",
          blocks: ["I usually drink coffee", "when I wake up."] },
        { label: "꼬리 2개 · 그래서?", text: "I usually drink coffee when I wake up, so I can start my day.", ko: "하루를 시작하려고 일어나면 커피를 마셔요.",
          blocks: ["I usually drink coffee", "when I wake up", "so I can start my day."] }
      ]
    },
    {
      id: "en-c08", lang: "en", topic: "날씨", unit: 8, emoji: "🌤️",
      stages: [
        { label: "기본 문장", text: "It's cold today.", ko: "오늘 추워요.", blocks: ["It's cold today."] },
        { label: "꼬리 1개 · 어제보다?", text: "It's colder today than yesterday.", ko: "오늘이 어제보다 더 추워요.",
          blocks: ["It's colder today", "than yesterday."] },
        { label: "꼬리 2개 · 그러니", text: "It's colder today than yesterday, so please wear a warm coat.", ko: "오늘이 어제보다 추우니 따뜻한 코트를 입으세요.",
          blocks: ["It's colder today", "than yesterday", "so please wear a warm coat."] }
      ]
    },
    {
      id: "en-c09", lang: "en", topic: "취미", unit: 9, emoji: "🎸",
      stages: [
        { label: "기본 문장", text: "I play the guitar.", ko: "저는 기타를 쳐요.", blocks: ["I play the guitar."] },
        { label: "꼬리 1개 · 언제?", text: "I play the guitar when I have free time.", ko: "시간이 날 때 기타를 쳐요.",
          blocks: ["I play the guitar", "when I have free time."] },
        { label: "꼬리 2개 · 왜?", text: "I play the guitar when I have free time, because it helps me relax.", ko: "긴장이 풀려서 시간이 날 때 기타를 쳐요.",
          blocks: ["I play the guitar", "when I have free time", "because it helps me relax."] }
      ]
    },
    {
      id: "en-c10", lang: "en", topic: "전화", unit: 10, emoji: "📞",
      stages: [
        { label: "기본 문장", text: "Can you hear me?", ko: "제 목소리 들리나요?", blocks: ["Can you hear me?"] },
        { label: "꼬리 1개 · 언제?", text: "Can you hear me when I speak slowly?", ko: "천천히 말하면 들리나요?",
          blocks: ["Can you hear me", "when I speak slowly?"] },
        { label: "꼬리 2개 · 왜?", text: "Can you hear me when I speak slowly, because the line is not good?", ko: "전화 상태가 안 좋아서요. 천천히 말하면 들리나요?",
          blocks: ["Can you hear me", "when I speak slowly", "because the line is not good?"] }
      ]
    },
    {
      id: "en-c11", lang: "en", topic: "감정", unit: 11, emoji: "😊",
      stages: [
        { label: "기본 문장", text: "I'm a little tired.", ko: "조금 피곤해요.", blocks: ["I'm a little tired."] },
        { label: "꼬리 1개 · 왜?", text: "I'm a little tired because I worked late.", ko: "늦게까지 일해서 조금 피곤해요.",
          blocks: ["I'm a little tired", "because I worked late."] },
        { label: "꼬리 2개 · 그래서", text: "I'm a little tired because I worked late, so I want to go home early.", ko: "늦게까지 일해서 피곤하니 일찍 집에 가고 싶어요.",
          blocks: ["I'm a little tired", "because I worked late", "so I want to go home early."] }
      ]
    },
    {
      id: "en-c12", lang: "en", topic: "가족", unit: 12, emoji: "👨‍👩‍👧",
      stages: [
        { label: "기본 문장", text: "This is my friend.", ko: "이쪽은 제 친구예요.", blocks: ["This is my friend."] },
        { label: "꼬리 1개 · 누구?", text: "This is my friend who lives in Busan.", ko: "부산에 사는 제 친구예요.",
          blocks: ["This is my friend", "who lives in Busan."] },
        { label: "꼬리 2개 · 그리고", text: "This is my friend who lives in Busan, and she can speak English well.", ko: "부산에 사는 제 친구인데 영어를 잘해요.",
          blocks: ["This is my friend", "who lives in Busan", "and she can speak English well."] }
      ]
    },
    {
      id: "en-c13", lang: "en", topic: "의견", unit: 9, emoji: "🎬",
      stages: [
        { label: "기본 문장", text: "I liked the movie.", ko: "그 영화 좋았어요.", blocks: ["I liked the movie."] },
        { label: "꼬리 1개 · 어떤 영화?", text: "I liked the movie that we saw last night.", ko: "어젯밤에 본 영화가 좋았어요.",
          blocks: ["I liked the movie", "that we saw last night."] },
        { label: "꼬리 2개 · 다만", text: "I liked the movie that we saw last night, although the ending was sad.", ko: "결말이 슬펐지만 어젯밤에 본 영화가 좋았어요.",
          blocks: ["I liked the movie", "that we saw last night", "although the ending was sad."] }
      ]
    },
    {
      id: "en-c14", lang: "en", topic: "의견", unit: 9, emoji: "🚶",
      stages: [
        { label: "기본 문장", text: "Walking is good for you.", ko: "걷기는 몸에 좋아요.", blocks: ["Walking is good for you."] },
        { label: "꼬리 1개 · 조건", text: "Walking is good for you if you do it every day.", ko: "매일 하면 걷기가 몸에 좋아요.",
          blocks: ["Walking is good for you", "if you do it every day."] },
        { label: "꼬리 2개 · 그래서", text: "Walking is good for you if you do it every day, so I walk for thirty minutes.", ko: "그래서 저는 30분씩 걸어요.",
          blocks: ["Walking is good for you", "if you do it every day", "so I walk for thirty minutes."] }
      ]
    },
    {
      id: "en-c15", lang: "en", topic: "자기소개", unit: 2, emoji: "🙋",
      stages: [
        { label: "기본 문장", text: "I'm Seungwoo.", ko: "저는 승우예요.", blocks: ["I'm Seungwoo."] },
        { label: "꼬리 1개 · 누구?", text: "I'm Seungwoo, who works at a small company.", ko: "작은 회사에서 일하는 승우예요.",
          blocks: ["I'm Seungwoo", "who works at a small company."] },
        { label: "꼬리 2개 · 그리고", text: "I'm Seungwoo, who works at a small company, and I'm learning English every morning.", ko: "작은 회사에서 일하고 매일 아침 영어를 배우는 승우예요.",
          blocks: ["I'm Seungwoo", "who works at a small company", "and I'm learning English every morning."] }
      ]
    },
    {
      id: "en-c16", lang: "en", topic: "숫자", unit: 14, emoji: "🔢",
      stages: [
        { label: "기본 문장", text: "The meeting is at three.", ko: "회의는 3시예요.", blocks: ["The meeting is at", "three."] },
        { label: "꼬리 1개 · 몇 시?", text: "The meeting is at three thirty.", ko: "회의는 3시 30분이에요.",
          blocks: ["The meeting is at", "three thirty."] },
        { label: "꼬리 2개 · 그래서", text: "The meeting is at three thirty, so I need to leave by three.", ko: "3시 30분 회의라서 3시까지 출발해야 해요.",
          blocks: ["The meeting is at", "three thirty", "so I need to leave by three."] }
      ]
    },

    /* ===== 중국어 8세트 ===== */
    {
      id: "zh-c01", lang: "zh", topic: "카페", unit: 3, emoji: "☕",
      stages: [
        { label: "기본 문장", text: "我想喝一杯拿铁。", read: "wǒ xiǎng hē yī bēi nátiě.", ko: "라테 한 잔 마시고 싶어요.",
          blocks: ["我想喝一杯", "拿铁。"] },
        { label: "꼬리 1개 · 어떤 라테?", text: "我想喝一杯不太甜的拿铁。", read: "wǒ xiǎng hē yī bēi bù tài tián de nátiě.", ko: "너무 달지 않은 라테를 마시고 싶어요.",
          blocks: ["我想喝一杯", "不太甜的", "拿铁。"] },
        { label: "꼬리 2개 · 왜?", text: "我想喝一杯不太甜的拿铁，因为我今天不想吃太多糖。", read: "wǒ xiǎng hē yī bēi bù tài tián de nátiě, yīnwèi wǒ jīntiān bù xiǎng chī tài duō táng.", ko: "오늘은 단 걸 많이 먹고 싶지 않아서, 너무 달지 않은 라테를 마시고 싶어요.",
          blocks: ["我想喝一杯", "不太甜的", "拿铁", "，因为我今天不想吃太多糖。"] }
      ]
    },
    {
      id: "zh-c02", lang: "zh", topic: "식당", unit: 4, emoji: "🍜",
      stages: [
        { label: "기본 문장", text: "请给我一份炒饭。", read: "qǐng gěi wǒ yī fèn chǎofàn.", ko: "볶음밥 하나 주세요.", blocks: ["请给我一份", "炒饭。"] },
        { label: "꼬리 1개 · 어떤 볶음밥?", text: "请给我一份不放辣的炒饭。", read: "qǐng gěi wǒ yī fèn bù fàng là de chǎofàn.", ko: "맵지 않은 볶음밥 하나 주세요.",
          blocks: ["请给我一份", "不放辣的", "炒饭。"] },
        { label: "꼬리 2개 · 왜?", text: "请给我一份不放辣的炒饭，因为我吃不了辣。", read: "qǐng gěi wǒ yī fèn bù fàng là de chǎofàn, yīnwèi wǒ chī bù liǎo là.", ko: "매운 걸 못 먹어서 맵지 않은 볶음밥 하나 주세요.",
          blocks: ["请给我一份", "不放辣的", "炒饭", "，因为我吃不了辣。"] }
      ]
    },
    {
      id: "zh-c03", lang: "zh", topic: "길찾기", unit: 5, emoji: "🗺️",
      stages: [
        { label: "기본 문장", text: "请问地铁站怎么走？", read: "qǐngwèn dìtiězhàn zěnme zǒu?", ko: "지하철역에 어떻게 가요?", blocks: ["请问", "地铁站", "怎么走？"] },
        { label: "꼬리 1개 · 얼마나?", text: "请问走路到地铁站要多久？", read: "qǐngwèn zǒulù dào dìtiězhàn yào duōjiǔ?", ko: "걸어서 지하철역까지 얼마나 걸려요?",
          blocks: ["请问", "走路到地铁站", "要多久？"] },
        { label: "꼬리 2개 · 아니면", text: "请问走路到地铁站要多久？如果太远我就坐出租车。", read: "qǐngwèn zǒulù dào dìtiězhàn yào duōjiǔ? rúguǒ tài yuǎn wǒ jiù zuò chūzūchē.", ko: "걸어서 얼마나 걸려요? 너무 멀면 택시를 탈게요.",
          blocks: ["请问", "走路到地铁站", "要多久？", "如果太远我就坐出租车。"] }
      ]
    },
    {
      id: "zh-c04", lang: "zh", topic: "호텔", unit: 13, emoji: "🏨",
      stages: [
        { label: "기본 문장", text: "我订了一个房间。", read: "wǒ dìngle yī gè fángjiān.", ko: "방을 하나 예약했어요.", blocks: ["我订了", "一个", "房间。"] },
        { label: "꼬리 1개 · 며칠?", text: "我订了两个晚上的房间。", read: "wǒ dìngle liǎng gè wǎnshang de fángjiān.", ko: "이틀 밤 묵을 방을 예약했어요.",
          blocks: ["我订了", "两个晚上的", "房间。"] },
        { label: "꼬리 2개 · 그리고", text: "我订了两个晚上的房间，明天早上退房。", read: "wǒ dìngle liǎng gè wǎnshang de fángjiān, míngtiān zǎoshang tuìfáng.", ko: "이틀 밤 방을 예약했고 내일 아침에 체크아웃해요.",
          blocks: ["我订了", "两个晚上的", "房间", "，明天早上退房。"] }
      ]
    },
    {
      id: "zh-c05", lang: "zh", topic: "쇼핑", unit: 6, emoji: "🛍️",
      stages: [
        { label: "기본 문장", text: "这件衣服很好看。", read: "zhè jiàn yīfu hěn hǎokàn.", ko: "이 옷 예뻐요.", blocks: ["这件衣服", "很好看。"] },
        { label: "꼬리 1개 · 다만", text: "这件衣服很好看，但是有点贵。", read: "zhè jiàn yīfu hěn hǎokàn, dànshì yǒudiǎn guì.", ko: "이 옷 예쁜데 조금 비싸요.",
          blocks: ["这件衣服", "很好看", "，但是有点贵。"] },
        { label: "꼬리 2개 · 조건", text: "这件衣服很好看，但是有点贵，如果有折扣我就买。", read: "zhè jiàn yīfu hěn hǎokàn, dànshì yǒudiǎn guì, rúguǒ yǒu zhékòu wǒ jiù mǎi.", ko: "예쁘지만 비싸서, 할인하면 살게요.",
          blocks: ["这件衣服", "很好看", "，但是有点贵", "，如果有折扣我就买。"] }
      ]
    },
    {
      id: "zh-c06", lang: "zh", topic: "일상", unit: 7, emoji: "⏰",
      stages: [
        { label: "기본 문장", text: "我每天早上喝咖啡。", read: "wǒ měitiān zǎoshang hē kāfēi.", ko: "저는 매일 아침 커피를 마셔요.", blocks: ["我每天早上", "喝咖啡。"] },
        { label: "꼬리 1개 · 어디서?", text: "我每天早上在车站的咖啡店喝咖啡。", read: "wǒ měitiān zǎoshang zài chēzhàn de kāfēidiàn hē kāfēi.", ko: "매일 아침 역 커피숍에서 커피를 마셔요.",
          blocks: ["我每天早上", "在车站的咖啡店", "喝咖啡。"] },
        { label: "꼬리 2개 · 왜?", text: "我每天早上在车站的咖啡店喝咖啡，因为上班前需要清醒。", read: "wǒ měitiān zǎoshang zài chēzhàn de kāfēidiàn hē kāfēi, yīnwèi shàngbān qián xūyào qīngxǐng.", ko: "출근 전에 정신 차리려고 매일 아침 역 커피숍에서 커피를 마셔요.",
          blocks: ["我每天早上", "在车站的咖啡店", "喝咖啡", "因为上班前需要清醒。"] }
      ]
    },
    {
      id: "zh-c07", lang: "zh", topic: "의견", unit: 11, emoji: "🎬",
      stages: [
        { label: "기본 문장", text: "我觉得这部电影很好看。", read: "wǒ juéde zhè bù diànyǐng hěn hǎokàn.", ko: "이 영화 재미있다고 생각해요.", blocks: ["我觉得", "这部电影", "很好看。"] },
        { label: "꼬리 1개 · 다만", text: "我觉得这部电影很好看，虽然结尾有点难过。", read: "wǒ juéde zhè bù diànyǐng hěn hǎokàn, suīrán jiéwěi yǒudiǎn nánguò.", ko: "결말이 조금 슬프지만 이 영화 재미있다고 생각해요.",
          blocks: ["我觉得", "这部电影", "很好看", "，虽然结尾有点难过。"] },
        { label: "꼬리 2개 · 그러나", text: "我觉得这部电影很好看，虽然结尾有点难过，但是音乐非常好。", read: "wǒ juéde zhè bù diànyǐng hěn hǎokàn, suīrán jiéwěi yǒudiǎn nánguò, dànshì yīnyuè fēicháng hǎo.", ko: "결말은 슬펐지만 음악이 아주 좋아서 이 영화가 좋아요.",
          blocks: ["我觉得", "这部电影", "很好看", "，虽然结尾有点难过", "，但是音乐非常好。"] }
      ]
    },
    {
      id: "zh-c08", lang: "zh", topic: "날씨", unit: 8, emoji: "🌤️",
      stages: [
        { label: "기본 문장", text: "今天很冷。", read: "jīntiān hěn lěng.", ko: "오늘 추워요.", blocks: ["今天", "很冷。"] },
        { label: "꼬리 1개 · 어제보다?", text: "今天比昨天冷多了。", read: "jīntiān bǐ zuótiān lěng duō le.", ko: "오늘이 어제보다 훨씬 추워요.",
          blocks: ["今天", "比昨天", "冷多了。"] },
        { label: "꼬리 2개 · 그러니", text: "今天比昨天冷多了，所以请多穿一点。", read: "jīntiān bǐ zuótiān lěng duō le, suǒyǐ qǐng duō chuān yīdiǎn.", ko: "오늘이 어제보다 훨씬 추우니 옷을 더 입으세요.",
          blocks: ["今天", "比昨天", "冷多了", "，所以请多穿一点。"] }
      ]
    },

    /* ===== 일본어 8세트 ===== */
    {
      id: "ja-c01", lang: "ja", topic: "카페", unit: 3, emoji: "☕",
      stages: [
        { label: "기본 문장", text: "コーヒーをください。", read: "こーひーをください。", ko: "커피 주세요.", blocks: ["コーヒーを", "ください。"] },
        { label: "꼬리 1개 · 어떤 커피?", text: "甘くないコーヒーをください。", read: "あまくないこーひーをください。", ko: "달지 않은 커피 주세요.",
          blocks: ["甘くない", "コーヒーを", "ください。"] },
        { label: "꼬리 2개 · 왜?", text: "甘くないコーヒーをください。今日は暑いからです。", read: "あまくないこーひーをください。きょーはあついからです。", ko: "오늘 더워서 달지 않은 커피를 주세요.",
          blocks: ["甘くない", "コーヒーを", "ください。", "今日は暑いからです。"] }
      ]
    },
    {
      id: "ja-c02", lang: "ja", topic: "식당", unit: 4, emoji: "🍜",
      stages: [
        { label: "기본 문장", text: "これは何ですか。", read: "これはなんですか。", ko: "이건 뭐예요?", blocks: ["これは", "何ですか。"] },
        { label: "꼬리 1개 · 추천?", text: "おすすめは何ですか。", read: "おすすめはなんですか。", ko: "추천 메뉴는 뭐예요?",
          blocks: ["おすすめは", "何ですか。"] },
        { label: "꼬리 2개 · 조건", text: "辛くないおすすめは何ですか。", read: "からくないおすすめはなんですか。", ko: "맵지 않은 추천 메뉴는 뭐예요?",
          blocks: ["辛くない", "おすすめは", "何ですか。"] }
      ]
    },
    {
      id: "ja-c03", lang: "ja", topic: "길찾기", unit: 5, emoji: "🗺️",
      stages: [
        { label: "기본 문장", text: "駅はどこですか。", read: "えきはどこですか。", ko: "역은 어디예요?", blocks: ["駅は", "どこですか。"] },
        { label: "꼬리 1개 · 걸어서?", text: "駅まで歩いて行けますか。", read: "えきまであるいていけますか。", ko: "역까지 걸어갈 수 있어요?",
          blocks: ["駅まで", "歩いて", "行けますか。"] },
        { label: "꼬리 2개 · 아니면", text: "駅まで歩いて行けますか。バスのほうが速いですか。", read: "えきまであるいていけますか。ばすのほーがはやいですか。", ko: "역까지 걸어갈 수 있어요? 버스가 더 빨라요?",
          blocks: ["駅まで", "歩いて", "行けますか。", "バスのほうが速いですか。"] }
      ]
    },
    {
      id: "ja-c04", lang: "ja", topic: "호텔", unit: 13, emoji: "🏨",
      stages: [
        { label: "기본 문장", text: "部屋を予約したいです。", read: "へやをよやくしたいです。", ko: "방을 예약하고 싶어요.", blocks: ["部屋を", "予約したいです。"] },
        { label: "꼬리 1개 · 며칠?", text: "二泊したいです。", read: "にはくしたいです。", ko: "이틀 묵고 싶어요.",
          blocks: ["二泊", "したいです。"] },
        { label: "꼬리 2개 · 그리고", text: "二泊したいです。朝ごはんもお願いします。", read: "にはくしたいです。あさごはんもおねがいします。", ko: "이틀 묵고 싶어요. 조식도 부탁해요.",
          blocks: ["二泊", "したいです。", "朝ごはんもお願いします。"] }
      ]
    },
    {
      id: "ja-c05", lang: "ja", topic: "쇼핑", unit: 6, emoji: "🛍️",
      stages: [
        { label: "기본 문장", text: "このかばんはいくらですか。", read: "このかばんはいくらですか。", ko: "이 가방 얼마예요?", blocks: ["このかばんは", "いくらですか。"] },
        { label: "꼬리 1개 · 더 싼 것?", text: "もう少し安いものはありますか。", read: "もーすこしやすいものはありますか。", ko: "조금 더 싼 것 있어요?",
          blocks: ["もう少し", "安いものは", "ありますか。"] },
        { label: "꼬리 2개 · 그리고", text: "もう少し安いものはありますか。カードで払えますか。", read: "もーすこしやすいものはありますか。かーどではらえますか。", ko: "조금 더 싼 것 있어요? 카드로 결제할 수 있어요?",
          blocks: ["もう少し", "安いものは", "ありますか。", "カードで払えますか。"] }
      ]
    },
    {
      id: "ja-c06", lang: "ja", topic: "일상", unit: 7, emoji: "⏰",
      stages: [
        { label: "기본 문장", text: "私は毎朝コーヒーを飲みます。", read: "わたしはまいあさこーひーをのみます。", ko: "저는 매일 아침 커피를 마셔요.",
          blocks: ["私は毎朝", "コーヒーを飲みます。"] },
        { label: "꼬리 1개 · 어디서?", text: "私は毎朝駅のカフェでコーヒーを飲みます。", read: "わたしはまいあさえきのかふぇでこーひーをのみます。", ko: "매일 아침 역 카페에서 커피를 마셔요.",
          blocks: ["私は毎朝", "駅のカフェで", "コーヒーを飲みます。"] },
        { label: "꼬리 2개 · 왜?", text: "私は毎朝駅のカフェでコーヒーを飲みます。仕事の前だからです。", read: "わたしはまいあさえきのかふぇでこーひーをのみます。しごとのまえだからです。", ko: "일하기 전이라서 매일 아침 역 카페에서 커피를 마셔요.",
          blocks: ["私は毎朝", "駅のカフェで", "コーヒーを飲みます。", "仕事の前だからです。"] }
      ]
    },
    {
      id: "ja-c07", lang: "ja", topic: "의견", unit: 11, emoji: "🎬",
      stages: [
        { label: "기본 문장", text: "この映画はとてもよかったです。", read: "このえいがはとてもよかったです。", ko: "이 영화 아주 좋았어요.",
          blocks: ["この映画は", "とてもよかったです。"] },
        { label: "꼬리 1개 · 다만", text: "この映画は少し長かったけど、とてもよかったです。", read: "このえいがはすこしながかったけど、とてもよかったです。", ko: "조금 길었지만 아주 좋았어요.",
          blocks: ["この映画は", "少し長かったけど", "とてもよかったです。"] },
        { label: "꼬리 2개 · 그리고", text: "この映画は少し長かったけど、とてもよかったです。音楽がきれいでした。", read: "このえいがはすこしながかったけど、とてもよかったです。おんがくがきれいでした。", ko: "조금 길었지만 아주 좋았어요. 음악이 아름다웠어요.",
          blocks: ["この映画は", "少し長かったけど", "とてもよかったです。", "音楽がきれいでした。"] }
      ]
    },
    {
      id: "ja-c08", lang: "ja", topic: "감정", unit: 11, emoji: "😊",
      stages: [
        { label: "기본 문장", text: "今日はとてもうれしいです。", read: "きょーはとてもうれしいです。", ko: "오늘 정말 행복해요.",
          blocks: ["今日は", "とてもうれしいです。"] },
        { label: "꼬리 1개 · 왜?", text: "友だちに会えるので、今日はとてもうれしいです。", read: "ともだちにあえるので、きょーはとてもうれしいです。", ko: "친구를 만나서 오늘 정말 행복해요.",
          blocks: ["友だちに会えるので", "今日は", "とてもうれしいです。"] },
        { label: "꼬리 2개 · 그리고", text: "友だちに会えるので、今日はとてもうれしいです。一緒にごはんを食べます。", read: "ともだちにあえるので、きょーはとてもうれしいです。いっしょにごはんをたべます。", ko: "친구를 만나서 행복해요. 같이 밥을 먹어요.",
          blocks: ["友だちに会えるので", "今日は", "とてもうれしいです。", "一緒にごはんを食べます。"] }
      ]
    },

    /* ===== 비즈니스 트랙 추가 세트 ===== */
    {
      id: "en-c17", lang: "en", topic: "직장", unit: 10, emoji: "💼",
      stages: [
        { label: "기본 문장", text: "I'll send you the file.", ko: "파일을 보내 드릴게요.", blocks: ["I'll send you the file."] },
        { label: "꼬리 1개 · 어떤 파일?", text: "I'll send you the file that we discussed yesterday.", ko: "어제 이야기한 파일을 보내 드릴게요.",
          blocks: ["I'll send you the file", "that we discussed yesterday."] },
        { label: "꼬리 2개 · 언제까지", text: "I'll send you the file that we discussed yesterday by the end of the day.", ko: "어제 이야기한 파일을 오늘 안으로 보내 드릴게요.",
          blocks: ["I'll send you the file", "that we discussed yesterday", "by the end of the day."] }
      ]
    },
    {
      id: "en-c18", lang: "en", topic: "회의", unit: 10, emoji: "📅",
      stages: [
        { label: "기본 문장", text: "Can we move the meeting?", ko: "회의 시간을 옮길 수 있을까요?", blocks: ["Can we move the meeting?"] },
        { label: "꼬리 1개 · 언제로?", text: "Can we move the meeting to Friday afternoon?", ko: "회의를 금요일 오후로 옮길 수 있을까요?",
          blocks: ["Can we move the meeting", "to Friday afternoon?"] },
        { label: "꼬리 2개 · 왜?", text: "Can we move the meeting to Friday afternoon, because I have another appointment in the morning?", ko: "오전에 다른 약속이 있어서 회의를 금요일 오후로 옮길 수 있을까요?",
          blocks: ["Can we move the meeting", "to Friday afternoon", "because I have another appointment in the morning?"] }
      ]
    },
    {
      id: "en-c19", lang: "en", topic: "이메일", unit: 10, emoji: "📧",
      stages: [
        { label: "기본 문장", text: "Thank you for your email.", ko: "메일 고마워요.", blocks: ["Thank you for your email."] },
        { label: "꼬리 1개 · 어떤 메일?", text: "Thank you for your email about the new project.", ko: "새 프로젝트에 대한 메일 고마워요.",
          blocks: ["Thank you for your email", "about the new project."] },
        { label: "꼬리 2개 · 그리고", text: "Thank you for your email about the new project, and I'll reply with the details tomorrow.", ko: "새 프로젝트 메일 고마워요. 내일 자세히 답장할게요.",
          blocks: ["Thank you for your email", "about the new project", "and I'll reply with the details tomorrow."] }
      ]
    },
    {
      id: "zh-c09", lang: "zh", topic: "직장", unit: 10, emoji: "💼",
      stages: [
        { label: "기본 문장", text: "我明天给你发邮件。", read: "wǒ míngtiān gěi nǐ fā yóujiàn.", ko: "내일 메일을 보내 드릴게요.", blocks: ["我明天", "给你发邮件。"] },
        { label: "꼬리 1개 · 언제?", text: "我明天上午给你发邮件。", read: "wǒ míngtiān shàngwǔ gěi nǐ fā yóujiàn.", ko: "내일 오전에 메일을 보내 드릴게요.",
          blocks: ["我明天上午", "给你发邮件。"] },
        { label: "꼬리 2개 · 왜?", text: "我明天上午给你发邮件，因为今天还有会议。", read: "wǒ míngtiān shàngwǔ gěi nǐ fā yóujiàn, yīnwèi jīntiān hái yǒu huìyì.", ko: "오늘 회의가 있어서 내일 오전에 메일을 보내 드릴게요.",
          blocks: ["我明天上午", "给你发邮件", "，因为今天还有会议。"] }
      ]
    },
    {
      id: "ja-c09", lang: "ja", topic: "직장", unit: 10, emoji: "💼",
      stages: [
        { label: "기본 문장", text: "メールを送ります。", read: "めーるをおくります。", ko: "메일을 보내겠습니다.", blocks: ["メールを", "送ります。"] },
        { label: "꼬리 1개 · 언제?", text: "明日の午前中にメールを送ります。", read: "あしたのごぜんちゅーにめーるをおくります。", ko: "내일 오전에 메일을 보내겠습니다.",
          blocks: ["明日の午前中に", "メールを送ります。"] },
        { label: "꼬리 2개 · 왜?", text: "明日の午前中にメールを送ります。今日は会議があるからです。", read: "あしたのごぜんちゅーにめーるをおくります。きょーはかいぎがあるからです。", ko: "오늘 회의가 있어서 내일 오전에 메일을 보내겠습니다.",
          blocks: ["明日の午前中に", "メールを送ります。", "今日は会議があるからです。"] }
      ]
    }
  ];

  /* ---------- 발음·연음 특강 ---------- */
  var PRON_DRILLS = [
    {
      id: "pron-13-30", lang: "en", title: "13 vs 30", emoji: "🔢",
      tip: "teen은 끝을 길고 강하게 '틴', ty는 첫 음절에 힘을 주고 끝을 짧게 '티'. 숫자를 말할 때 가장 자주 틀리는 소리예요.",
      pairs: [
        { a: "thirteen", b: "thirty", koA: "13", koB: "30" },
        { a: "fourteen", b: "forty", koA: "14", koB: "40" },
        { a: "nineteen", b: "ninety", koA: "19", koB: "90" }
      ]
    },
    {
      id: "pron-15-50", lang: "en", title: "15 vs 50", emoji: "🔢",
      tip: "fifteen은 '피프틴'으로 끝을 올리고, fifty는 '피프티'로 첫 음절을 세게. 가격을 말할 때 꼭 구분해요.",
      pairs: [
        { a: "fifteen", b: "fifty", koA: "15", koB: "50" },
        { a: "sixteen", b: "sixty", koA: "16", koB: "60" },
        { a: "seventeen", b: "seventy", koA: "17", koB: "70" },
        { a: "eighteen", b: "eighty", koA: "18", koB: "80" }
      ]
    },
    {
      id: "pron-can-cant", lang: "en", title: "can vs can't", emoji: "✅",
      tip: "can은 약하게 '큰', can't는 짧고 세게 '캔트'. 부정은 끝의 t를 살리고 목소리를 살짝 내려요.",
      pairs: [
        { a: "I can go.", b: "I can't go.", koA: "갈 수 있어요", koB: "갈 수 없어요" },
        { a: "I can do it.", b: "I can't do it.", koA: "할 수 있어요", koB: "할 수 없어요" }
      ]
    },
    {
      id: "pron-r-l", lang: "en", title: "R vs L", emoji: "👅",
      tip: "R은 혀를 입천장에 닿지 않게 말고, L은 혀끝을 윗니 뒤에 붙여요. right/light를 천천히 번갈아 말해 보세요.",
      pairs: [
        { a: "right", b: "light", koA: "오른쪽", koB: "빛" },
        { a: "rice", b: "lice", koA: "쌀", koB: "이(벌레)" },
        { a: "red", b: "led", koA: "빨간", koB: "이끌었다" }
      ]
    },
    {
      id: "pron-f-p", lang: "en", title: "F vs P", emoji: "💨",
      tip: "F는 윗니를 아랫입술에 붙여 바람을 내보내고, P는 두 입술을 붙였다가 터뜨려요. fan/pan을 손바닥에 대고 해보세요.",
      pairs: [
        { a: "fan", b: "pan", koA: "선풍기", koB: "팬" },
        { a: "fine", b: "pine", koA: "좋은", koB: "소나무" },
        { a: "fork", b: "pork", koA: "포크", koB: "돼지고기" }
      ]
    },
    {
      id: "pron-th-s", lang: "en", title: "TH vs S", emoji: "🦷",
      tip: "TH는 혀끝을 윗니 사이에 살짝 내밀고 바람을, S는 이 사이로 '스'. think/sink를 구분해 보세요.",
      pairs: [
        { a: "think", b: "sink", koA: "생각하다", koB: "싱크대" },
        { a: "three", b: "see", koA: "셋", koB: "보다" },
        { a: "thank", b: "sank", koA: "고마워하다", koB: "가라앉았다" }
      ]
    },
    {
      id: "pron-b-v", lang: "en", title: "B vs V", emoji: "👄",
      tip: "B는 두 입술을 붙였다 터뜨리고, V는 윗니를 아랫입술에 붙여 소리 내요. berry/very로 연습해요.",
      pairs: [
        { a: "berry", b: "very", koA: "베리", koB: "아주" },
        { a: "boat", b: "vote", koA: "배", koB: "투표" },
        { a: "best", b: "vest", koA: "최고", koB: "조끼" }
      ]
    },
    {
      id: "pron-ed", lang: "en", title: "과거 -ed 끝소리", emoji: "⏪",
      tip: "worked처럼 무성음 뒤는 /t/, played처럼 유성음 뒤는 /d/, wanted처럼 t·d 뒤는 /id/. 끝소리만 다르게 들려요.",
      mode: "sound",
      tipOptions: ["/t/", "/d/", "/id/"],
      items: [
        { say: "worked", ko: "일했다", answer: 0 },
        { say: "played", ko: "놀았다", answer: 1 },
        { say: "wanted", ko: "원했다", answer: 2 },
        { say: "watched", ko: "봤다", answer: 0 },
        { say: "needed", ko: "필요했다", answer: 2 },
        { say: "called", ko: "전화했다", answer: 1 }
      ],
      pairs: [
        { a: "worked", b: "played", koA: "/t/ 소리", koB: "/d/ 소리" }
      ]
    },
    {
      id: "pron-iam-im", lang: "en", title: "I am vs I'm", emoji: "🗣️",
      tip: "일상 대화에서는 I'm으로 줄여 말하는 게 자연스러워요. I am은 강조하거나 아주 또박또박 말할 때 씁니다.",
      mode: "style",
      pairs: [
        { a: "I am a student.", b: "I'm a student.", koA: "나는 학생이에요", koB: "나는 학생이에요" },
        { a: "I am fine.", b: "I'm fine.", koA: "괜찮아요", koB: "괜찮아요" }
      ]
    },
    {
      id: "pron-want-wanna", lang: "en", title: "want to vs wanna", emoji: "🗣️",
      tip: "want to는 또박또박, wanna는 '워너'처럼 붙여서 편하게. 친구와 말할 때는 wanna가 자연스러워요.",
      mode: "style",
      pairs: [
        { a: "I want to go.", b: "I wanna go.", koA: "가고 싶어요", koB: "가고 싶어요" },
        { a: "Do you want to eat?", b: "Do you wanna eat?", koA: "먹고 싶어요?", koB: "먹고 싶어요?" }
      ]
    },
    {
      id: "pron-going-gonna", lang: "en", title: "going to vs gonna", emoji: "🗣️",
      tip: "going to는 격식 있는 자리, gonna는 일상 대화. '고잉투'를 다 발음하지 말고 '거너'처럼 가볍게.",
      mode: "style",
      pairs: [
        { a: "I am going to call you.", b: "I'm gonna call you.", koA: "전화할 거예요", koB: "전화할 거예요" },
        { a: "We are going to leave.", b: "We're gonna leave.", koA: "떠날 거예요", koB: "떠날 거예요" }
      ]
    },
    {
      id: "pron-zh-shi-si", lang: "zh", title: "sh vs s (是 vs 四)", emoji: "🀄",
      tip: "shì는 혀를 살짝 말아 '쓰-', sì는 이 사이로 '쓰'. 성조는 둘 다 4성이에요.",
      pairs: [
        { a: "是", b: "四", koA: "~이다", koB: "넷" },
        { a: "树", b: "素", koA: "나무", koB: "채소" }
      ]
    },
    {
      id: "pron-zh-tone", lang: "zh", title: "성조 1성 vs 4성", emoji: "🎵",
      tip: "1성은 높게 쭉, 4성은 위에서 아래로 힘 있게. 妈(mā, 엄마)와 骂(mà, 꾸짖다)를 구분해요.",
      pairs: [
        { a: "妈", b: "骂", koA: "엄마", koB: "꾸짖다" },
        { a: "汤", b: "烫", koA: "국", koB: "뜨겁다" }
      ]
    },
    {
      id: "pron-ja-long", lang: "ja", title: "장음 (おばさん vs おばあさん)", emoji: "🇯🇵",
      tip: "장음은 한 박자 더 길게. おばさん(아주머니)과 おばあさん(할머니)처럼 길이만 다르고 뜻이 달라져요.",
      pairs: [
        { a: "おばさん", b: "おばあさん", koA: "아주머니", koB: "할머니" },
        { a: "ゆき", b: "ゆうき", koA: "눈", koB: "용기" },
        { a: "ここ", b: "こうこう", koA: "여기", koB: "고등학교" }
      ]
    }
  ];

  /* ---------- 실전 미션 (월~금) ---------- */
  var MISSIONS = [
    {
      id: "m-cafe", weekday: 0, emoji: "☕", title: "카페에서 옵션 주문하기",
      ko: "아이스 아메리카노 한 잔을 사이즈와 함께 주문해 보세요.",
      models: {
        en: { text: "I'd like a large iced Americano, please.", ko: "큰 아이스 아메리카노 한 잔 주세요." },
        zh: { text: "请给我一杯大杯冰美式。", read: "qǐng gěi wǒ yī bēi dà bēi bīng měishì.", ko: "큰 아이스 아메리카노 한 잔 주세요." },
        ja: { text: "アイスアメリカーノのラージをください。", read: "あいすあめりかーののらーじをください。", ko: "큰 아이스 아메리카노 주세요." }
      }
    },
    {
      id: "m-yesterday", weekday: 1, emoji: "🗓️", title: "어제 한 일 2문장 연결",
      ko: "어제 한 일을 because나 so로 이어 두 문장으로 말해 보세요.",
      models: {
        en: { text: "I went to the market yesterday, and I bought some fruit.", ko: "어제 시장에 가서 과일을 샀어요." },
        zh: { text: "我昨天去了市场，买了水果。", read: "wǒ zuótiān qùle shìchǎng, mǎile shuǐguǒ.", ko: "어제 시장에 가서 과일을 샀어요." },
        ja: { text: "昨日は市場に行きました。それから果物を買いました。", read: "きのーはいちばにいきました。それからくだものをかいました。", ko: "어제 시장에 갔어요. 그리고 과일을 샀어요." }
      }
    },
    {
      id: "m-recommend", weekday: 2, emoji: "🍜", title: "식당에서 추천 요청하기",
      ko: "추천 메뉴를 물어보고, 매운 음식은 못 먹는다고 말해 보세요.",
      models: {
        en: { text: "What do you recommend? I don't like spicy food.", ko: "추천 메뉴가 뭐예요? 매운 음식은 못 먹어요." },
        zh: { text: "你推荐什么？我不能吃辣的。", read: "nǐ tuījiàn shénme? wǒ bù néng chī là de.", ko: "추천 메뉴가 뭐예요? 매운 건 못 먹어요." },
        ja: { text: "おすすめは何ですか。辛いものは苦手です。", read: "おすすめはなんですか。からいものはにがてです。", ko: "추천 메뉴가 뭐예요? 매운 건 못 먹어요." }
      }
    },
    {
      id: "m-hotel", weekday: 3, emoji: "🏨", title: "호텔 체크인하기",
      ko: "예약한 이름과 묵는 날짜를 말하며 체크인해 보세요.",
      models: {
        en: { text: "Hello, I have a reservation for two nights under the name Lee.", ko: "안녕하세요, 이 이름으로 이틀 예약했어요." },
        zh: { text: "你好，我用李的名字订了两个晚上。", read: "nǐ hǎo, wǒ yòng lǐ de míngzi dìngle liǎng gè wǎnshang.", ko: "안녕하세요, 이 이름으로 이틀 예약했어요." },
        ja: { text: "こんにちは、イーで二泊予約しています。", read: "こんにちは、いーでにはくよやくしています。", ko: "안녕하세요, 이 이름으로 이틀 예약했어요." }
      }
    },
    {
      id: "m-opinion", weekday: 4, emoji: "🎬", title: "내 의견을 이유와 함께",
      ko: "영화나 음식에 대한 생각을 because로 이어 말해 보세요.",
      models: {
        en: { text: "I liked the movie because the music was beautiful.", ko: "음악이 아름다워서 그 영화가 좋았어요." },
        zh: { text: "我喜欢这部电影，因为音乐很好听。", read: "wǒ xǐhuan zhè bù diànyǐng, yīnwèi yīnyuè hěn hǎotīng.", ko: "음악이 좋아서 이 영화를 좋아해요." },
        ja: { text: "この映画が好きです。音楽がきれいだからです。", read: "このえいががすきです。おんがくがきれいだからです。", ko: "음악이 아름다워서 이 영화를 좋아해요." }
      }
    }
  ];

  /* ---------- 목표 트랙 (영어드림 스타일) ---------- */
  var TRACKS = [
    { id: "daily", name: "왕초보 일상", emoji: "🏠", desc: "인사·카페·하루 일과부터" },
    { id: "travel", name: "여행·해외생활", emoji: "✈️", desc: "공항·호텔·길찾기 중심" },
    { id: "business", name: "비즈니스", emoji: "💼", desc: "회의·메일·일정 말하기" }
  ];

  var TRACK_OF_TOPIC = {
    "인사": "daily", "자기소개": "daily", "카페": "daily", "식당": "daily",
    "일상": "daily", "하루 일과": "daily", "날씨": "daily", "감정": "daily",
    "취미": "daily", "가족": "daily", "쇼핑": "daily", "전화": "daily",
    "여행": "travel", "호텔": "travel", "길찾기": "travel", "숫자": "travel",
    "직장": "business", "회의": "business", "이메일": "business", "비즈니스": "business"
  };

  CHAIN_SETS.forEach(function (s) {
    if (!s.track) s.track = TRACK_OF_TOPIC[s.topic] || "daily";
  });

  function indexBy(list, key) {
    var map = {};
    list.forEach(function (x) { map[x[key]] = x; });
    return map;
  }

  var chainById = indexBy(CHAIN_SETS, "id");
  var pronById = indexBy(PRON_DRILLS, "id");
  var missionById = indexBy(MISSIONS, "id");

  global.KING_TRACKS = TRACKS;

  global.KING_CHAIN = {
    version: 1,
    sets: CHAIN_SETS,
    tracks: TRACKS,
    trackOfTopic: function (topic) { return TRACK_OF_TOPIC[topic] || "daily"; },
    sortForTrack: function (list, track) {
      if (!track) return list.slice();
      var first = list.filter(function (s) { return s.track === track; });
      var rest = list.filter(function (s) { return s.track !== track; });
      return first.concat(rest);
    },
    byLang: function (lang) {
      return CHAIN_SETS.filter(function (s) { return s.lang === lang; });
    },
    byId: function (id) { return chainById[id] || null; },
    topics: function (lang) {
      var seen = {};
      var out = [];
      CHAIN_SETS.forEach(function (s) {
        if (s.lang !== lang || seen[s.topic]) return;
        seen[s.topic] = true;
        out.push(s.topic);
      });
      return out;
    }
  };

  global.KING_PRON = {
    version: 1,
    drills: PRON_DRILLS,
    byLang: function (lang) {
      return PRON_DRILLS.filter(function (d) { return d.lang === lang; });
    },
    byId: function (id) { return pronById[id] || null; }
  };

  global.KING_MISSIONS = {
    version: 1,
    missions: MISSIONS,
    byWeekday: function (idx) {
      for (var i = 0; i < MISSIONS.length; i++) {
        if (MISSIONS[i].weekday === idx) return MISSIONS[i];
      }
      return null;
    },
    byId: function (id) { return missionById[id] || null; },
    weekendNote: "오늘은 주말이라 과제가 없어요! 쉬거나 가볍게 복습만 해보세요."
  };
})(typeof window !== "undefined" ? window : this);
