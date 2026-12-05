/* 킹링고 — 단어집 (영어 · 중국어 · 일본어 핵심 단어)
 * 단어마다 표기 · 발음(발음기호/병음/후리가나) · 뜻 · 예문을 가집니다.
 * tag는 단원 주제, track은 목표 트랙(왕초보 일상 · 여행 · 비즈니스)입니다.
 */
(function (global) {
  "use strict";

  var WORDS = [
    /* ===== 영어 ===== */
    { id: "en-w01", text: "hello", read: "həˈloʊ", ko: "안녕하세요", unit: 1, tag: "인사", ex: "Hello! Nice to meet you.", exKo: "안녕하세요! 만나서 반가워요." },
    { id: "en-w02", text: "thank you", read: "ˈθæŋk juː", ko: "고마워요", unit: 1, tag: "인사", ex: "Thank you for your help.", exKo: "도와주셔서 고마워요." },
    { id: "en-w03", text: "sorry", read: "ˈsɑːri", ko: "미안해요", unit: 1, tag: "인사", ex: "Sorry, I'm late.", exKo: "미안해요, 늦었어요." },
    { id: "en-w04", text: "welcome", read: "ˈwelkəm", ko: "환영해요", unit: 1, tag: "인사", ex: "Welcome to Korea!", exKo: "한국에 오신 걸 환영해요!" },
    { id: "en-w05", text: "name", read: "neɪm", ko: "이름", unit: 2, tag: "자기소개", ex: "My name is Seungwoo.", exKo: "제 이름은 승우예요." },
    { id: "en-w06", text: "company", read: "ˈkʌmpəni", ko: "회사", unit: 2, tag: "자기소개", ex: "I work at a small company.", exKo: "저는 작은 회사에서 일해요." },
    { id: "en-w07", text: "live", read: "lɪv", ko: "살다", unit: 2, tag: "자기소개", ex: "I live in Busan.", exKo: "저는 부산에 살아요." },
    { id: "en-w08", text: "meet", read: "miːt", ko: "만나다", unit: 2, tag: "자기소개", ex: "Nice to meet you.", exKo: "만나서 반가워요." },
    { id: "en-w09", text: "coffee", read: "ˈkɔːfi", ko: "커피", unit: 3, tag: "카페", ex: "I drink coffee every morning.", exKo: "저는 매일 아침 커피를 마셔요." },
    { id: "en-w10", text: "iced", read: "aɪst", ko: "얼음 넣은", unit: 3, tag: "카페", ex: "One iced Americano, please.", exKo: "아이스 아메리카노 하나 주세요." },
    { id: "en-w11", text: "receipt", read: "rɪˈsiːt", ko: "영수증", unit: 3, tag: "카페", ex: "Can I have a receipt?", exKo: "영수증 주시겠어요?" },
    { id: "en-w12", text: "large", read: "lɑːrdʒ", ko: "큰", unit: 3, tag: "카페", ex: "I'd like a large latte.", exKo: "큰 라테로 주세요." },
    { id: "en-w13", text: "menu", read: "ˈmenjuː", ko: "메뉴판", unit: 4, tag: "식당", ex: "Can I see the menu?", exKo: "메뉴판 볼 수 있을까요?" },
    { id: "en-w14", text: "spicy", read: "ˈspaɪsi", ko: "매운", unit: 4, tag: "식당", ex: "Not too spicy, please.", exKo: "너무 맵지 않게 해주세요." },
    { id: "en-w15", text: "table", read: "ˈteɪbl", ko: "식탁, 자리", unit: 4, tag: "식당", ex: "A table for two, please.", exKo: "두 명 자리 주세요." },
    { id: "en-w16", text: "delicious", read: "dɪˈlɪʃəs", ko: "맛있는", unit: 4, tag: "식당", ex: "This soup is delicious.", exKo: "이 수프 맛있어요." },
    { id: "en-w17", text: "station", read: "ˈsteɪʃn", ko: "역", unit: 5, tag: "길찾기", ex: "Where is the station?", exKo: "역이 어디예요?" },
    { id: "en-w18", text: "left", read: "left", ko: "왼쪽", unit: 5, tag: "길찾기", ex: "Turn left at the corner.", exKo: "모퉁이에서 왼쪽으로 도세요." },
    { id: "en-w19", text: "right", read: "raɪt", ko: "오른쪽", unit: 5, tag: "길찾기", ex: "It's on your right.", exKo: "오른쪽에 있어요." },
    { id: "en-w20", text: "near", read: "nɪr", ko: "가까운", unit: 5, tag: "길찾기", ex: "Is it near here?", exKo: "여기서 가까워요?" },
    { id: "en-w21", text: "price", read: "praɪs", ko: "가격", unit: 6, tag: "쇼핑", ex: "What is the price?", exKo: "가격이 얼마예요?" },
    { id: "en-w22", text: "size", read: "saɪz", ko: "크기", unit: 6, tag: "쇼핑", ex: "Do you have a bigger size?", exKo: "더 큰 사이즈 있어요?" },
    { id: "en-w23", text: "discount", read: "ˈdɪskaʊnt", ko: "할인", unit: 6, tag: "쇼핑", ex: "Is there a discount today?", exKo: "오늘 할인해요?" },
    { id: "en-w24", text: "cheap", read: "tʃiːp", ko: "싼", unit: 6, tag: "쇼핑", ex: "This one is cheap and good.", exKo: "이건 싸고 좋아요." },
    { id: "en-w25", text: "usually", read: "ˈjuːʒuəli", ko: "보통", unit: 7, tag: "하루 일과", ex: "I usually get up at seven.", exKo: "저는 보통 7시에 일어나요." },
    { id: "en-w26", text: "wake up", read: "weɪk ʌp", ko: "일어나다", unit: 7, tag: "하루 일과", ex: "I wake up early.", exKo: "저는 일찍 일어나요." },
    { id: "en-w27", text: "breakfast", read: "ˈbrekfəst", ko: "아침 식사", unit: 7, tag: "하루 일과", ex: "I eat breakfast at home.", exKo: "저는 집에서 아침을 먹어요." },
    { id: "en-w28", text: "busy", read: "ˈbɪzi", ko: "바쁜", unit: 7, tag: "하루 일과", ex: "I'm busy this afternoon.", exKo: "오늘 오후에는 바빠요." },
    { id: "en-w29", text: "weather", read: "ˈweðər", ko: "날씨", unit: 8, tag: "날씨", ex: "The weather is nice today.", exKo: "오늘 날씨가 좋아요." },
    { id: "en-w30", text: "cold", read: "koʊld", ko: "추운", unit: 8, tag: "날씨", ex: "It's cold outside.", exKo: "밖이 추워요." },
    { id: "en-w31", text: "rain", read: "reɪn", ko: "비", unit: 8, tag: "날씨", ex: "It will rain tonight.", exKo: "오늘 밤 비가 올 거예요." },
    { id: "en-w32", text: "sunny", read: "ˈsʌni", ko: "맑은", unit: 8, tag: "날씨", ex: "It's sunny and warm.", exKo: "맑고 따뜻해요." },
    { id: "en-w33", text: "hobby", read: "ˈhɑːbi", ko: "취미", unit: 9, tag: "취미", ex: "My hobby is playing the guitar.", exKo: "제 취미는 기타 치기예요." },
    { id: "en-w34", text: "guitar", read: "ɡɪˈtɑːr", ko: "기타", unit: 9, tag: "취미", ex: "I play the guitar on weekends.", exKo: "주말에 기타를 쳐요." },
    { id: "en-w35", text: "movie", read: "ˈmuːvi", ko: "영화", unit: 9, tag: "취미", ex: "Let's watch a movie.", exKo: "영화 보러 가요." },
    { id: "en-w36", text: "enjoy", read: "ɪnˈdʒɔɪ", ko: "즐기다", unit: 9, tag: "취미", ex: "I enjoy walking.", exKo: "저는 걷는 걸 즐겨요." },
    { id: "en-w37", text: "call", read: "kɔːl", ko: "전화하다", unit: 10, tag: "전화", ex: "I'll call you later.", exKo: "나중에 전화할게요." },
    { id: "en-w38", text: "message", read: "ˈmesɪdʒ", ko: "메시지", unit: 10, tag: "전화", ex: "I sent you a message.", exKo: "메시지 보냈어요." },
    { id: "en-w39", text: "later", read: "ˈleɪtər", ko: "나중에", unit: 10, tag: "전화", ex: "See you later!", exKo: "나중에 봐요!" },
    { id: "en-w40", text: "hear", read: "hɪr", ko: "듣다", unit: 10, tag: "전화", ex: "Can you hear me?", exKo: "제 말 들리나요?" },
    { id: "en-w41", text: "tired", read: "ˈtaɪərd", ko: "피곤한", unit: 11, tag: "감정", ex: "I'm tired today.", exKo: "오늘 피곤해요." },
    { id: "en-w42", text: "happy", read: "ˈhæpi", ko: "행복한", unit: 11, tag: "감정", ex: "I'm happy to see you.", exKo: "만나서 기뻐요." },
    { id: "en-w43", text: "worried", read: "ˈwɜːrid", ko: "걱정하는", unit: 11, tag: "감정", ex: "Don't be worried.", exKo: "걱정하지 마세요." },
    { id: "en-w44", text: "fine", read: "faɪn", ko: "괜찮은", unit: 11, tag: "감정", ex: "I'm fine, thank you.", exKo: "잘 지내요, 고마워요." },
    { id: "en-w45", text: "flight", read: "flaɪt", ko: "항공편", unit: 13, tag: "여행", ex: "My flight leaves at nine.", exKo: "제 비행기는 9시에 출발해요." },
    { id: "en-w46", text: "hotel", read: "hoʊˈtel", ko: "호텔", unit: 13, tag: "여행", ex: "I booked a hotel near the beach.", exKo: "해변 근처 호텔을 예약했어요." },
    { id: "en-w47", text: "passport", read: "ˈpæspɔːrt", ko: "여권", unit: 13, tag: "여행", ex: "Here is my passport.", exKo: "여권 여기 있어요." },
    { id: "en-w48", text: "ticket", read: "ˈtɪkɪt", ko: "표", unit: 13, tag: "여행", ex: "I lost my ticket.", exKo: "표를 잃어버렸어요." },
    { id: "en-w49", text: "time", read: "taɪm", ko: "시간", unit: 14, tag: "숫자", ex: "What time is it now?", exKo: "지금 몇 시예요?" },
    { id: "en-w50", text: "half", read: "hæf", ko: "반", unit: 14, tag: "숫자", ex: "It's half past three.", exKo: "3시 30분이에요." },
    { id: "en-w51", text: "thirty", read: "ˈθɜːrti", ko: "서른", unit: 14, tag: "숫자", ex: "The meeting is at three thirty.", exKo: "회의는 3시 30분이에요." },
    { id: "en-w52", text: "minute", read: "ˈmɪnɪt", ko: "분", unit: 14, tag: "숫자", ex: "Wait a minute, please.", exKo: "잠시만 기다려 주세요." },
    { id: "en-w53", text: "meeting", read: "ˈmiːtɪŋ", ko: "회의", unit: 10, tag: "비즈니스", ex: "The meeting starts at ten.", exKo: "회의는 10시에 시작해요." },
    { id: "en-w54", text: "schedule", read: "ˈskedʒuːl", ko: "일정", unit: 10, tag: "비즈니스", ex: "Let me check my schedule.", exKo: "일정을 확인해 볼게요." },
    { id: "en-w55", text: "project", read: "ˈprɑːdʒekt", ko: "프로젝트", unit: 10, tag: "비즈니스", ex: "The project is going well.", exKo: "프로젝트가 잘 진행되고 있어요." },
    { id: "en-w56", text: "deadline", read: "ˈdedlaɪn", ko: "마감", unit: 10, tag: "비즈니스", ex: "The deadline is Friday.", exKo: "마감은 금요일이에요." },
    { id: "en-w57", text: "report", read: "rɪˈpɔːrt", ko: "보고서", unit: 10, tag: "비즈니스", ex: "I sent the report this morning.", exKo: "오늘 아침에 보고서를 보냈어요." },
    { id: "en-w58", text: "client", read: "ˈklaɪənt", ko: "고객", unit: 10, tag: "비즈니스", ex: "The client will visit tomorrow.", exKo: "고객이 내일 방문해요." },
    { id: "en-w59", text: "email", read: "ˈiːmeɪl", ko: "이메일", unit: 10, tag: "비즈니스", ex: "Thank you for your email.", exKo: "메일 고마워요." },
    { id: "en-w60", text: "confirm", read: "kənˈfɜːrm", ko: "확인하다", unit: 10, tag: "비즈니스", ex: "Please confirm the date.", exKo: "날짜를 확인해 주세요." },

    /* ===== 중국어 ===== */
    { id: "zh-w01", text: "你好", read: "nǐ hǎo", ko: "안녕하세요", unit: 1, tag: "인사", ex: "你好，很高兴认识你。", exKo: "안녕하세요, 만나서 반가워요." },
    { id: "zh-w02", text: "谢谢", read: "xièxie", ko: "고마워요", unit: 1, tag: "인사", ex: "谢谢你的帮助。", exKo: "도와줘서 고마워요." },
    { id: "zh-w03", text: "对不起", read: "duìbuqǐ", ko: "미안해요", unit: 1, tag: "인사", ex: "对不起，我迟到了。", exKo: "미안해요, 늦었어요." },
    { id: "zh-w04", text: "再见", read: "zàijiàn", ko: "안녕히 가세요", unit: 1, tag: "인사", ex: "明天再见！", exKo: "내일 또 봐요!" },
    { id: "zh-w05", text: "咖啡", read: "kāfēi", ko: "커피", unit: 3, tag: "카페", ex: "我想喝咖啡。", exKo: "커피 마시고 싶어요." },
    { id: "zh-w06", text: "冰", read: "bīng", ko: "얼음, 차가운", unit: 3, tag: "카페", ex: "请给我一杯冰美式。", exKo: "아이스 아메리카노 한 잔 주세요." },
    { id: "zh-w07", text: "大杯", read: "dà bēi", ko: "큰 컵", unit: 3, tag: "카페", ex: "我要大杯的。", exKo: "큰 컵으로 할게요." },
    { id: "zh-w08", text: "多少钱", read: "duōshao qián", ko: "얼마예요", unit: 3, tag: "카페", ex: "这个多少钱？", exKo: "이거 얼마예요?" },
    { id: "zh-w09", text: "菜单", read: "càidān", ko: "메뉴판", unit: 4, tag: "식당", ex: "请给我菜单。", exKo: "메뉴판 주세요." },
    { id: "zh-w10", text: "辣", read: "là", ko: "맵다", unit: 4, tag: "식당", ex: "这个菜很辣。", exKo: "이 음식은 아주 매워요." },
    { id: "zh-w11", text: "好吃", read: "hǎochī", ko: "맛있다", unit: 4, tag: "식당", ex: "这个炒饭很好吃。", exKo: "이 볶음밥 맛있어요." },
    { id: "zh-w12", text: "水", read: "shuǐ", ko: "물", unit: 4, tag: "식당", ex: "请给我一杯水。", exKo: "물 한 잔 주세요." },
    { id: "zh-w13", text: "地铁", read: "dìtiě", ko: "지하철", unit: 5, tag: "길찾기", ex: "地铁站怎么走？", exKo: "지하철역에 어떻게 가요?" },
    { id: "zh-w14", text: "左", read: "zuǒ", ko: "왼쪽", unit: 5, tag: "길찾기", ex: "在前面左转。", exKo: "앞에서 왼쪽으로 도세요." },
    { id: "zh-w15", text: "右", read: "yòu", ko: "오른쪽", unit: 5, tag: "길찾기", ex: "银行在右边。", exKo: "은행은 오른쪽에 있어요." },
    { id: "zh-w16", text: "远", read: "yuǎn", ko: "멀다", unit: 5, tag: "길찾기", ex: "离这里远吗？", exKo: "여기서 멀어요?" },
    { id: "zh-w17", text: "便宜", read: "piányi", ko: "싸다", unit: 6, tag: "쇼핑", ex: "这个很便宜。", exKo: "이건 아주 싸요." },
    { id: "zh-w18", text: "贵", read: "guì", ko: "비싸다", unit: 6, tag: "쇼핑", ex: "有点贵。", exKo: "조금 비싸요." },
    { id: "zh-w19", text: "打折", read: "dǎzhé", ko: "할인하다", unit: 6, tag: "쇼핑", ex: "今天打折吗？", exKo: "오늘 할인해요?" },
    { id: "zh-w20", text: "衣服", read: "yīfu", ko: "옷", unit: 6, tag: "쇼핑", ex: "这件衣服很好看。", exKo: "이 옷 예뻐요." },
    { id: "zh-w21", text: "早上", read: "zǎoshang", ko: "아침", unit: 7, tag: "하루 일과", ex: "我早上喝咖啡。", exKo: "아침에 커피를 마셔요." },
    { id: "zh-w22", text: "上班", read: "shàngbān", ko: "출근하다", unit: 7, tag: "하루 일과", ex: "我八点上班。", exKo: "8시에 출근해요." },
    { id: "zh-w23", text: "下班", read: "xiàbān", ko: "퇴근하다", unit: 7, tag: "하루 일과", ex: "你几点下班？", exKo: "몇 시에 퇴근해요?" },
    { id: "zh-w24", text: "咖啡店", read: "kāfēidiàn", ko: "커피숍", unit: 7, tag: "하루 일과", ex: "我在咖啡店等你。", exKo: "커피숍에서 기다릴게요." },
    { id: "zh-w25", text: "高兴", read: "gāoxìng", ko: "기쁘다", unit: 11, tag: "감정", ex: "很高兴见到你。", exKo: "만나서 기뻐요." },
    { id: "zh-w26", text: "累", read: "lèi", ko: "피곤하다", unit: 11, tag: "감정", ex: "今天有点累。", exKo: "오늘 조금 피곤해요." },
    { id: "zh-w27", text: "担心", read: "dānxīn", ko: "걱정하다", unit: 11, tag: "감정", ex: "别担心。", exKo: "걱정하지 마세요." },
    { id: "zh-w28", text: "舒服", read: "shūfu", ko: "편안하다", unit: 11, tag: "감정", ex: "今天很舒服。", exKo: "오늘 아주 편안해요." },
    { id: "zh-w29", text: "飞机", read: "fēijī", ko: "비행기", unit: 13, tag: "여행", ex: "飞机几点出发？", exKo: "비행기 몇 시에 출발해요?" },
    { id: "zh-w30", text: "酒店", read: "jiǔdiàn", ko: "호텔", unit: 13, tag: "여행", ex: "我订了酒店。", exKo: "호텔을 예약했어요." },
    { id: "zh-w31", text: "护照", read: "hùzhào", ko: "여권", unit: 13, tag: "여행", ex: "这是我的护照。", exKo: "이건 제 여권이에요." },
    { id: "zh-w32", text: "票", read: "piào", ko: "표", unit: 13, tag: "여행", ex: "我买了两张票。", exKo: "표 두 장을 샀어요." },
    { id: "zh-w33", text: "会议", read: "huìyì", ko: "회의", unit: 10, tag: "비즈니스", ex: "下午有会议。", exKo: "오후에 회의가 있어요." },
    { id: "zh-w34", text: "邮件", read: "yóujiàn", ko: "메일", unit: 10, tag: "비즈니스", ex: "我明天发邮件给你。", exKo: "내일 메일을 보낼게요." },
    { id: "zh-w35", text: "时间", read: "shíjiān", ko: "시간", unit: 10, tag: "비즈니스", ex: "你有时间吗？", exKo: "시간 있어요?" },
    { id: "zh-w36", text: "报告", read: "bàogào", ko: "보고서", unit: 10, tag: "비즈니스", ex: "报告写好了。", exKo: "보고서를 다 썼어요." },

    /* ===== 일본어 ===== */
    { id: "ja-w01", text: "こんにちは", read: "konnichiwa", ko: "안녕하세요", unit: 1, tag: "인사", ex: "こんにちは、はじめまして。", exKo: "안녕하세요, 처음 뵙겠습니다." },
    { id: "ja-w02", text: "ありがとう", read: "arigatō", ko: "고마워요", unit: 1, tag: "인사", ex: "手伝ってくれてありがとう。", exKo: "도와줘서 고마워요." },
    { id: "ja-w03", text: "すみません", read: "sumimasen", ko: "죄송합니다", unit: 1, tag: "인사", ex: "すみません、遅れました。", exKo: "죄송합니다, 늦었어요." },
    { id: "ja-w04", text: "さようなら", read: "sayōnara", ko: "안녕히 가세요", unit: 1, tag: "인사", ex: "また明日、さようなら。", exKo: "내일 또 봐요, 안녕." },
    { id: "ja-w05", text: "コーヒー", read: "kōhī", ko: "커피", unit: 3, tag: "카페", ex: "コーヒーをください。", exKo: "커피 주세요." },
    { id: "ja-w06", text: "アイス", read: "aisu", ko: "아이스", unit: 3, tag: "카페", ex: "アイスコーヒーをください。", exKo: "아이스 커피 주세요." },
    { id: "ja-w07", text: "大きい", read: "ōkii", ko: "큰", unit: 3, tag: "카페", ex: "大きいサイズでお願いします。", exKo: "큰 사이즈로 부탁해요." },
    { id: "ja-w08", text: "いくら", read: "ikura", ko: "얼마", unit: 3, tag: "카페", ex: "これはいくらですか。", exKo: "이거 얼마예요?" },
    { id: "ja-w09", text: "メニュー", read: "menyū", ko: "메뉴", unit: 4, tag: "식당", ex: "メニューをください。", exKo: "메뉴판 주세요." },
    { id: "ja-w10", text: "辛い", read: "karai", ko: "맵다", unit: 4, tag: "식당", ex: "この料理は辛いです。", exKo: "이 음식은 매워요." },
    { id: "ja-w11", text: "おいしい", read: "oishii", ko: "맛있다", unit: 4, tag: "식당", ex: "とてもおいしいです。", exKo: "아주 맛있어요." },
    { id: "ja-w12", text: "おすすめ", read: "osusume", ko: "추천", unit: 4, tag: "식당", ex: "おすすめは何ですか。", exKo: "추천 메뉴는 뭐예요?" },
    { id: "ja-w13", text: "駅", read: "eki", ko: "역", unit: 5, tag: "길찾기", ex: "駅はどこですか。", exKo: "역은 어디예요?" },
    { id: "ja-w14", text: "左", read: "hidari", ko: "왼쪽", unit: 5, tag: "길찾기", ex: "左に曲がってください。", exKo: "왼쪽으로 도세요." },
    { id: "ja-w15", text: "右", read: "migi", ko: "오른쪽", unit: 5, tag: "길찾기", ex: "右にあります。", exKo: "오른쪽에 있어요." },
    { id: "ja-w16", text: "遠い", read: "tōi", ko: "멀다", unit: 5, tag: "길찾기", ex: "ここから遠いですか。", exKo: "여기서 멀어요?" },
    { id: "ja-w17", text: "安い", read: "yasui", ko: "싸다", unit: 6, tag: "쇼핑", ex: "これは安いです。", exKo: "이건 싸요." },
    { id: "ja-w18", text: "高い", read: "takai", ko: "비싸다", unit: 6, tag: "쇼핑", ex: "少し高いです。", exKo: "조금 비싸요." },
    { id: "ja-w19", text: "かばん", read: "kaban", ko: "가방", unit: 6, tag: "쇼핑", ex: "このかばんを見せてください。", exKo: "이 가방을 보여 주세요." },
    { id: "ja-w20", text: "カード", read: "kādo", ko: "카드", unit: 6, tag: "쇼핑", ex: "カードで払えますか。", exKo: "카드로 결제할 수 있어요?" },
    { id: "ja-w21", text: "朝", read: "asa", ko: "아침", unit: 7, tag: "하루 일과", ex: "朝はコーヒーを飲みます。", exKo: "아침에는 커피를 마셔요." },
    { id: "ja-w22", text: "仕事", read: "shigoto", ko: "일", unit: 7, tag: "하루 일과", ex: "仕事は九時からです。", exKo: "일은 9시부터예요." },
    { id: "ja-w23", text: "飲む", read: "nomu", ko: "마시다", unit: 7, tag: "하루 일과", ex: "毎朝コーヒーを飲みます。", exKo: "매일 아침 커피를 마셔요." },
    { id: "ja-w24", text: "カフェ", read: "kafe", ko: "카페", unit: 7, tag: "하루 일과", ex: "駅のカフェで待っています。", exKo: "역 카페에서 기다릴게요." },
    { id: "ja-w25", text: "うれしい", read: "ureshii", ko: "기쁘다", unit: 11, tag: "감정", ex: "会えてうれしいです。", exKo: "만나서 기뻐요." },
    { id: "ja-w26", text: "疲れた", read: "tsukareta", ko: "피곤하다", unit: 11, tag: "감정", ex: "今日は少し疲れました。", exKo: "오늘 조금 피곤해요." },
    { id: "ja-w27", text: "心配", read: "shinpai", ko: "걱정", unit: 11, tag: "감정", ex: "心配しないでください。", exKo: "걱정하지 마세요." },
    { id: "ja-w28", text: "元気", read: "genki", ko: "건강, 기운", unit: 11, tag: "감정", ex: "元気ですか。", exKo: "잘 지내요?" },
    { id: "ja-w29", text: "飛行機", read: "hikōki", ko: "비행기", unit: 13, tag: "여행", ex: "飛行機は九時に出ます。", exKo: "비행기는 9시에 출발해요." },
    { id: "ja-w30", text: "ホテル", read: "hoteru", ko: "호텔", unit: 13, tag: "여행", ex: "ホテルを予約しました。", exKo: "호텔을 예약했어요." },
    { id: "ja-w31", text: "パスポート", read: "pasupōto", ko: "여권", unit: 13, tag: "여행", ex: "これは私のパスポートです。", exKo: "이건 제 여권이에요." },
    { id: "ja-w32", text: "切符", read: "kippu", ko: "표", unit: 13, tag: "여행", ex: "切符を二枚買いました。", exKo: "표 두 장을 샀어요." },
    { id: "ja-w33", text: "会議", read: "kaigi", ko: "회의", unit: 10, tag: "비즈니스", ex: "午後に会議があります。", exKo: "오후에 회의가 있어요." },
    { id: "ja-w34", text: "メール", read: "mēru", ko: "메일", unit: 10, tag: "비즈니스", ex: "明日メールを送ります。", exKo: "내일 메일을 보내겠습니다." },
    { id: "ja-w35", text: "予定", read: "yotei", ko: "예정, 일정", unit: 10, tag: "비즈니스", ex: "明日の予定を教えてください。", exKo: "내일 일정을 알려 주세요." },
    { id: "ja-w36", text: "報告", read: "hōkoku", ko: "보고", unit: 10, tag: "비즈니스", ex: "報告はもう送りました。", exKo: "보고서는 이미 보냈어요." }
  ];

  var TRACK_OF_TAG = {
    "인사": "daily", "자기소개": "daily", "카페": "daily", "식당": "daily",
    "하루 일과": "daily", "날씨": "daily", "감정": "daily", "취미": "daily",
    "가족": "daily", "쇼핑": "daily", "전화": "daily",
    "여행": "travel", "호텔": "travel", "길찾기": "travel", "숫자": "travel",
    "비즈니스": "business", "직장": "business", "회의": "business", "이메일": "business"
  };

  WORDS.forEach(function (w) {
    w.lang = String(w.id).split("-")[0];
    if (!w.track) w.track = TRACK_OF_TAG[w.tag] || "daily";
  });

  var byId = {};
  WORDS.forEach(function (w) { byId[w.id] = w; });

  /** 날짜에 따라 매일 같은 5개가 나오도록 단순 해시로 시작 위치를 정합니다. */
  function daily(lang, key, count, track) {
    var pool = WORDS.filter(function (w) { return w.lang === lang; });
    if (!pool.length) return [];
    var n = count || 5;
    var seed = 0;
    String(key || "").split("").forEach(function (ch) { seed = (seed * 31 + ch.charCodeAt(0)) % 9973; });
    var rotated;
    if (track) {
      var first = pool.filter(function (w) { return w.track === track; });
      var rest = pool.filter(function (w) { return w.track !== track; });
      rotated = first.concat(rest);
    } else {
      rotated = pool;
    }
    var start = seed % rotated.length;
    var out = [];
    for (var i = 0; i < rotated.length && out.length < n; i++) {
      out.push(rotated[(start + i) % rotated.length]);
    }
    return out;
  }

  global.KING_WORDS = {
    version: 1,
    words: WORDS,
    byLang: function (lang) {
      return WORDS.filter(function (w) { return w.lang === lang; });
    },
    byId: function (id) { return byId[id] || null; },
    topics: function (lang) {
      var seen = {};
      var out = [];
      WORDS.forEach(function (w) {
        if (w.lang !== lang || seen[w.tag]) return;
        seen[w.tag] = true;
        out.push(w.tag);
      });
      return out;
    },
    trackOfTag: function (tag) { return TRACK_OF_TAG[tag] || "daily"; },
    sortForTrack: function (list, track) {
      if (!track) return list.slice();
      return list.filter(function (w) { return w.track === track; })
        .concat(list.filter(function (w) { return w.track !== track; }));
    },
    daily: daily
  };
})(typeof window !== "undefined" ? window : this);
