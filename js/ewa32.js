/* 킹링고 — v32 EWA 팩 (탭 즉시 번역 리더 · 두뇌 어휘 게임 · 시네마 상황 대사)
 *  1) 📖 원서·스토리 '탭 한 번' 즉시 번역 + 단어장 담기
 *     Rookie(루키) · Skilled(스킬드) · Advanced(어드밴스드) 3수준 × 3편 = 자체 제작 영어 스토리 9편.
 *     본문의 단어를 탭하면 뜻·품사·발음(TTS) 팝오버가 뜨고, [+ 내 단어장에 담기]로
 *     SRS 단어장에 저장해 박스(box) 단계별로 복습합니다.
 *  2) 🧩 두뇌 어휘 게임 2종
 *     · Wordcraft — 흩어진 알파벳 타일을 눌러 뜻에 맞는 단어를 조립(힌트·TTS·점수·최고 기록)
 *     · Memento — 영어 단어 ↔ 한국어 뜻 카드 짝 맞추기(2단계 난이도 · 시도 횟수 · 시간 기록)
 *  3) 🎬 시네마 상황 대사 클립 — 저작권 안전 자체 제작 2인 대화 8세트
 *     한글 자막 토글 · 문장별 TTS 듣기 · 핵심 표현 빈칸 퀴즈 · 따라 말하기 체크.
 * 데이터·채점 로직(KING_EWA32)과 화면(KingEwa32)을 나누고, 오프라인에서도 동작합니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;
  function str(v) { return typeof v === "string" ? v : ""; }
  function clamp(n, lo, hi) {
    if (C && C.clamp) return C.clamp(n, lo, hi);
    return Math.max(lo, Math.min(hi, n));
  }
  function hashSeed(s) {
    var h = 2166136261;
    var t = String(s || "");
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function shuffleWith(list, seed) {
    var arr = list.slice();
    var s = (seed >>> 0) || 1;
    for (var i = arr.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      var j = s % (i + 1);
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  function todayKey() {
    if (C && C.dateKey) return C.dateKey();
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return "2026-01-01"; }
  }

  /* ============================================================
   * 1) 원서·스토리 — 3수준 × 3편 (자체 제작)
   * ============================================================ */
  var LEVELS = [
    { id: "Rookie", ko: "루키", label: "Rookie", desc: "짧고 쉬운 문장 · 입문", tint: "green" },
    { id: "Skilled", ko: "스킬드", label: "Skilled", desc: "이야기 흐름 · 중급", tint: "blue" },
    { id: "Advanced", ko: "어드밴스드", label: "Advanced", desc: "긴 문장 · 고급", tint: "purple" }
  ];
  var LEVEL_IDS = ["Rookie", "Skilled", "Advanced"];

  var STORIES = [
    {
      id: "morning-market", level: "Rookie", emoji: "🧺", minutes: 3,
      title: "The Morning Market", ko: "아침 시장",
      blurb: "토요일 아침, 미나는 동네 시장에서 신선한 사과와 따뜻한 빵을 사요.",
      paragraphs: [
        "Mina wakes up early on Saturday. She walks to the small market near her house. The air smells like warm bread.",
        "An old man sells fresh apples from his farm. Mina buys three red apples and a loaf of bread. She smiles and says thank you.",
        "At home, her little brother is still sleepy. Mina makes breakfast for both of them. The apples are sweet and crisp.",
        "Later, she writes in her notebook: A simple morning can be a happy one."
      ]
    },
    {
      id: "lost-kitten", level: "Rookie", emoji: "🐱", minutes: 3,
      title: "The Lost Kitten", ko: "길 잃은 아기 고양이",
      blurb: "공원 벤치 아래 울고 있던 아기 고양이를 지나가 찾아요.",
      paragraphs: [
        "Under the bench in the park, a tiny kitten is crying. It is cold and lost. A girl named Jina hears the sound.",
        "She looks under the bench and finds two bright eyes. Don't worry, she says softly. I will help you.",
        "Jina carries the kitten to a nearby animal shelter. The kind workers give it milk and a soft towel. The kitten stops crying.",
        "Two weeks later, a family adopts the kitten. Jina visits it often. The kitten now has a warm home and a name: Lucky."
      ]
    },
    {
      id: "rainy-day", level: "Rookie", emoji: "🌧", minutes: 3,
      title: "A Rainy Day", ko: "비 오는 날",
      blurb: "비 오는 날 집에서 엄마와 옛 사진을 보고 그림을 그리는 톰.",
      paragraphs: [
        "It rains all day. Tom cannot go outside, so he watches the drops race down the window.",
        "His mother brings a box of old photos. They look at pictures from her childhood. Tom laughs at a photo of his mother on a bicycle.",
        "Then Tom has an idea. He paints the rain on paper with blue and gray colors. He adds a big yellow umbrella.",
        "When the sun comes out, Tom puts his painting on the wall. Rain can be beautiful, he says."
      ]
    },
    {
      id: "robot-chef", level: "Skilled", emoji: "🤖", minutes: 4,
      title: "The Robot Chef", ko: "로봇 요리사",
      blurb: "2040년, 맛을 못 느끼는 로봇 요리사와 박 사장의 특별한 팀워크.",
      paragraphs: [
        "In 2040, a small restaurant hires a robot chef. The robot can chop vegetables faster than any human. But it cannot taste the food.",
        "The owner, Mr. Park, tastes every dish and gives the robot notes. This soup needs a little salt, he says. The robot records the feedback and adjusts its recipe.",
        "One evening, a customer asks for a dish that is not on the menu. The robot searches its memory but finds no answer. It turns to Mr. Park with a question mark on its screen.",
        "Together, they invent a new dish. The customer loves it. Mr. Park realizes that a robot and a human make a better team than either one alone."
      ]
    },
    {
      id: "seed-library", level: "Skilled", emoji: "🌱", minutes: 4,
      title: "The Seed Library", ko: "씨앗 도서관",
      blurb: "책 대신 씨앗을 빌려주는 마을 도서관과 나누는 기쁨.",
      paragraphs: [
        "In a small town, there is a library that lends seeds instead of books. People borrow tomato, sunflower, and bean seeds in spring.",
        "At the end of summer, they return new seeds from their own plants. This way, the collection keeps growing every year.",
        "The library also holds free classes about gardening. Beginners learn how to prepare soil, plant seeds, and save water.",
        "Many families join the program. Children watch their seeds grow into tall flowers. They learn that sharing can create something bigger than one person can make."
      ]
    },
    {
      id: "night-train", level: "Skilled", emoji: "🚆", minutes: 4,
      title: "The Night Train", ko: "밤 기차",
      blurb: "새 도시로 일하러 가는 밤 기차에서 나눈 낯선 할머니와의 대화.",
      paragraphs: [
        "Daniel boards the night train with a heavy bag and a tired heart. He is moving to a new city for work.",
        "Across the aisle, an elderly woman offers him a rice cake. My grandmother always said food helps strangers become friends, she smiles.",
        "They talk for hours about their lives. She tells him about the village where she grew up. He tells her about his dream to open a small bookstore.",
        "When the train arrives, Daniel feels lighter. He thanks the woman and steps onto the platform with hope."
      ]
    },
    {
      id: "breathing-city", level: "Advanced", emoji: "🌳", minutes: 5,
      title: "The City That Breathes", ko: "숨 쉬는 도시",
      blurb: "공장을 공원으로, 도로를 자전거길로 바꾼 도시의 10년.",
      paragraphs: [
        "A decade ago, the city struggled with heat waves and dirty air. Then the government decided to rethink its design.",
        "They replaced concrete roofs with gardens and planted thousands of trees along the streets. Old factories became parks, and narrow roads turned into bike paths.",
        "The changes reduced summer temperatures by two degrees. Residents reported better health and a stronger sense of community.",
        "Critics argued that the project cost too much. However, supporters believe the city is investing in its most valuable resource: the people who live and breathe within it."
      ]
    },
    {
      id: "deep-ocean", level: "Advanced", emoji: "🐋", minutes: 5,
      title: "The Deep Ocean Message", ko: "심해의 메시지",
      blurb: "해구 깊은 곳에서 포착된 고래들의 노래와 지역 사투리.",
      paragraphs: [
        "For centuries, sailors spoke of mysterious songs rising from the deep ocean. Scientists now understand that these sounds come from whales.",
        "A research team lowered microphones into a trench two kilometers below the surface. They recorded a pattern of clicks and hums that repeated every evening.",
        "The team believes the whales are sharing information about food and dangerous currents. Each group has its own special rhythm, much like a regional accent.",
        "Protecting these voices has become a new goal for conservation. If the ocean were silent, we would lose a story that began long before we built our first ship."
      ]
    },
    {
      id: "memory-shop", level: "Advanced", emoji: "🧠", minutes: 5,
      title: "The Memory Shop", ko: "기억 가게",
      blurb: "잊힌 기억을 되찾아 주는 골목 가게의 단순한 비밀.",
      paragraphs: [
        "On a quiet corner of the old town, a shop sells memories. Customers bring a forgotten moment, and the owner helps them bring it back.",
        "A tired businessman brings the smell of his grandmother's kitchen. The owner gives him a jar of cinnamon and a recipe written in a fading hand.",
        "A young student brings the sound of her school bell. Suddenly, she remembers friends who laughed with her every morning.",
        "The owner's secret is simple: memories never disappear. They only wait for the right clue to return to us."
      ]
    }
  ];

  /* 단어 사전 — 모든 스토리 단어를 포함(457개). [품사, 뜻, IPA] */
  var DICT = {
    "a": ["관사", "하나의", "/ə/"],
    "about": ["전치사", "~에 대해", "/əˈbaʊt/"],
    "accent": ["명사", "억양, 사투리", "/ˈæksent/"],
    "across": ["전치사", "~을 가로질러", "/əˈkrɔːs/"],
    "adds": ["동사", "더하다", "/ædz/"],
    "adjusts": ["동사", "조정하다", "/əˈdʒʌsts/"],
    "adopts": ["동사", "입양하다", "/əˈdɑːpts/"],
    "again": ["부사", "다시", "/əˈɡen/"],
    "ago": ["부사", "~ 전에", "/əˈɡoʊ/"],
    "air": ["명사", "공기", "/er/"],
    "aisle": ["명사", "통로", "/aɪl/"],
    "all": ["한정사", "모든", "/ɔːl/"],
    "alone": ["부사", "혼자서", "/əˈloʊn/"],
    "along": ["전치사", "~을 따라", "/əˈlɔːŋ/"],
    "also": ["부사", "또한", "/ˈɔːlsoʊ/"],
    "always": ["부사", "항상", "/ˈɔːlweɪz/"],
    "an": ["관사", "하나의 (모음 앞)", "/ən/"],
    "and": ["접속사", "그리고", "/ænd/"],
    "animal": ["명사", "동물", "/ˈænɪml/"],
    "answer": ["명사", "대답, 답", "/ˈænsər/"],
    "any": ["한정사", "어떤, 아무", "/ˈeni/"],
    "apples": ["명사", "사과들", "/ˈæplz/"],
    "are": ["동사", "~이다 (복수·2인칭)", "/ɑːr/"],
    "argued": ["동사", "주장했다", "/ˈɑːrɡjuːd/"],
    "arrives": ["동사", "도착하다", "/əˈraɪvz/"],
    "as": ["부사/접속사", "~만큼, ~로서", "/æz/"],
    "asks": ["동사", "묻다, 요청하다", "/æsks/"],
    "at": ["전치사", "~에", "/æt/"],
    "back": ["부사/명사", "뒤로, 등", "/bæk/"],
    "bag": ["명사", "가방", "/bæɡ/"],
    "be": ["동사", "~이다, 있다", "/biː/"],
    "bean": ["명사", "콩", "/biːn/"],
    "beautiful": ["형용사", "아름다운", "/ˈbjuːtɪfl/"],
    "became": ["동사", "~이 되었다", "/bɪˈkeɪm/"],
    "become": ["동사", "~이 되다", "/bɪˈkʌm/"],
    "before": ["전치사", "~전에", "/bɪˈfɔːr/"],
    "began": ["동사", "시작되었다", "/bɪˈɡæn/"],
    "beginners": ["명사", "초보자들", "/bɪˈɡɪnərz/"],
    "believe": ["동사", "믿다", "/bɪˈliːv/"],
    "believes": ["동사", "믿다 (3인칭)", "/bɪˈliːvz/"],
    "bell": ["명사", "종, 벨", "/bel/"],
    "below": ["전치사", "~아래에", "/bɪˈloʊ/"],
    "bench": ["명사", "벤치, 긴 의자", "/bentʃ/"],
    "better": ["형용사", "더 나은", "/ˈbetər/"],
    "bicycle": ["명사", "자전거", "/ˈbaɪsɪkl/"],
    "big": ["형용사", "큰", "/bɪɡ/"],
    "bigger": ["형용사", "더 큰", "/ˈbɪɡər/"],
    "bike": ["명사", "자전거", "/baɪk/"],
    "blue": ["형용사", "파란", "/bluː/"],
    "boards": ["동사", "타다, 탑승하다", "/bɔːrdz/"],
    "books": ["명사", "책들", "/bʊks/"],
    "bookstore": ["명사", "서점", "/ˈbʊkstɔːr/"],
    "borrow": ["동사", "빌리다", "/ˈbɑːroʊ/"],
    "both": ["한정사", "둘 다", "/boʊθ/"],
    "box": ["명사", "상자", "/bɑːks/"],
    "bread": ["명사", "빵", "/bred/"],
    "breakfast": ["명사", "아침 식사", "/ˈbrekfəst/"],
    "breathe": ["동사", "숨 쉬다", "/briːð/"],
    "bright": ["형용사", "밝은, 빛나는", "/braɪt/"],
    "bring": ["동사", "가져오다", "/brɪŋ/"],
    "brings": ["동사", "가져오다", "/brɪŋz/"],
    "brother": ["명사", "형제, 오빠·남동생", "/ˈbrʌðər/"],
    "built": ["동사", "지었다", "/bɪlt/"],
    "businessman": ["명사", "사업가", "/ˈbɪznəsmæn/"],
    "but": ["접속사", "그러나", "/bʌt/"],
    "buys": ["동사", "사다", "/baɪz/"],
    "by": ["전치사", "~옆에, ~에 의해", "/baɪ/"],
    "cake": ["명사", "케이크, 떡", "/keɪk/"],
    "can": ["조동사", "~할 수 있다", "/kæn/"],
    "cannot": ["조동사", "~할 수 없다", "/ˈkænɑːt/"],
    "carries": ["동사", "나르다, 데려가다", "/ˈkæriz/"],
    "centuries": ["명사", "세기들, 수백 년", "/ˈsentʃəriz/"],
    "changes": ["명사", "변화들", "/ˈtʃeɪndʒɪz/"],
    "chef": ["명사", "요리사", "/ʃef/"],
    "childhood": ["명사", "어린 시절", "/ˈtʃaɪldhʊd/"],
    "children": ["명사", "아이들", "/ˈtʃɪldrən/"],
    "chop": ["동사", "썰다, 자르다", "/tʃɑːp/"],
    "cinnamon": ["명사", "시나몬, 계피", "/ˈsɪnəmən/"],
    "city": ["명사", "도시", "/ˈsɪti/"],
    "classes": ["명사", "수업들, 강좌들", "/ˈklæsɪz/"],
    "clicks": ["명사", "딸깍 소리들", "/klɪks/"],
    "clue": ["명사", "단서, 실마리", "/kluː/"],
    "cold": ["형용사", "추운", "/koʊld/"],
    "collection": ["명사", "소장품, 모음", "/kəˈlekʃn/"],
    "colors": ["명사", "색깔들", "/ˈkʌlərz/"],
    "come": ["동사", "오다", "/kʌm/"],
    "comes": ["동사", "오다", "/kʌmz/"],
    "community": ["명사", "공동체, 지역사회", "/kəˈmjuːnəti/"],
    "concrete": ["명사/형용사", "콘크리트, 구체적인", "/ˈkɑːnkriːt/"],
    "conservation": ["명사", "보전, 보호", "/ˌkɑːnsərˈveɪʃn/"],
    "corner": ["명사", "모퉁이, 구석", "/ˈkɔːrnər/"],
    "cost": ["동사", "비용이 들다", "/kɔːst/"],
    "create": ["동사", "창조하다, 만들다", "/kriˈeɪt/"],
    "crisp": ["형용사", "아삭한", "/krɪsp/"],
    "critics": ["명사", "비평가들", "/ˈkrɪtɪks/"],
    "crying": ["동사", "울고 있다", "/ˈkraɪɪŋ/"],
    "currents": ["명사", "해류들", "/ˈkɜːrənts/"],
    "customer": ["명사", "손님, 고객", "/ˈkʌstəmər/"],
    "customers": ["명사", "손님들", "/ˈkʌstəmərz/"],
    "dangerous": ["형용사", "위험한", "/ˈdeɪndʒərəs/"],
    "daniel": ["고유명사", "대니얼 (이름)", "/ˈdænjəl/"],
    "day": ["명사", "날, 하루", "/deɪ/"],
    "decade": ["명사", "10년", "/ˈdekeɪd/"],
    "decided": ["동사", "결정했다", "/dɪˈsaɪdɪd/"],
    "deep": ["형용사", "깊은", "/diːp/"],
    "degrees": ["명사", "도(°), 정도", "/dɪˈɡriːz/"],
    "design": ["명사", "설계, 디자인", "/dɪˈzaɪn/"],
    "dirty": ["형용사", "더러운", "/ˈdɜːrti/"],
    "disappear": ["동사", "사라지다", "/ˌdɪsəˈpɪr/"],
    "dish": ["명사", "요리", "/dɪʃ/"],
    "do": ["동사", "하다", "/duː/"],
    "don't": ["축약형", "~하지 마라 / ~하지 않는다", "/doʊnt/"],
    "down": ["부사", "아래로", "/daʊn/"],
    "dream": ["명사", "꿈", "/driːm/"],
    "drops": ["명사", "방울들", "/drɑːps/"],
    "each": ["한정사", "각각의", "/iːtʃ/"],
    "early": ["부사", "일찍", "/ˈɜːrli/"],
    "either": ["한정사", "둘 중 하나의", "/ˈiːðər/"],
    "elderly": ["형용사", "나이 드신", "/ˈeldərli/"],
    "end": ["명사", "끝", "/end/"],
    "evening": ["명사", "저녁", "/ˈiːvnɪŋ/"],
    "every": ["한정사", "매, 모든", "/ˈevri/"],
    "everything": ["대명사", "모든 것", "/ˈevriθɪŋ/"],
    "eyes": ["명사", "눈들", "/aɪz/"],
    "factories": ["명사", "공장들", "/ˈfæktəriz/"],
    "fading": ["동사", "희미해지는", "/ˈfeɪdɪŋ/"],
    "families": ["명사", "가족들", "/ˈfæməliz/"],
    "family": ["명사", "가족", "/ˈfæməli/"],
    "farm": ["명사", "농장", "/fɑːrm/"],
    "faster": ["부사", "더 빠르게", "/ˈfæstər/"],
    "feedback": ["명사", "피드백, 반응", "/ˈfiːdbæk/"],
    "feels": ["동사", "느끼다", "/fiːlz/"],
    "finds": ["동사", "찾다", "/faɪndz/"],
    "first": ["형용사", "첫 번째의", "/fɜːrst/"],
    "flowers": ["명사", "꽃들", "/ˈflaʊərz/"],
    "food": ["명사", "음식", "/fuːd/"],
    "for": ["전치사", "~를 위해", "/fɔːr/"],
    "forgotten": ["형용사", "잊힌", "/fərˈɡɑːtn/"],
    "free": ["형용사", "무료의, 자유로운", "/friː/"],
    "fresh": ["형용사", "신선한", "/freʃ/"],
    "friends": ["명사", "친구들", "/frendz/"],
    "from": ["전치사", "~로부터", "/frʌm/"],
    "gardening": ["명사", "정원 가꾸기", "/ˈɡɑːrdnɪŋ/"],
    "gardens": ["명사", "정원들", "/ˈɡɑːrdnz/"],
    "girl": ["명사", "소녀, 여자아이", "/ɡɜːrl/"],
    "give": ["동사", "주다", "/ɡɪv/"],
    "gives": ["동사", "주다", "/ɡɪvz/"],
    "go": ["동사", "가다", "/ɡoʊ/"],
    "goal": ["명사", "목표", "/ɡoʊl/"],
    "government": ["명사", "정부", "/ˈɡʌvərnmənt/"],
    "grandmother": ["명사", "할머니", "/ˈɡrænmʌðər/"],
    "grandmother's": ["명사", "할머니의", "/ˈɡrænmʌðərz/"],
    "gray": ["형용사", "회색의", "/ɡreɪ/"],
    "grew": ["동사", "자랐다 (grow의 과거)", "/ɡruː/"],
    "group": ["명사", "무리, 그룹", "/ɡruːp/"],
    "grow": ["동사", "자라다, 기르다", "/ɡroʊ/"],
    "growing": ["동사", "자라다, 늘다", "/ˈɡroʊɪŋ/"],
    "had": ["동사", "가졌다 (과거)", "/hæd/"],
    "hand": ["명사", "손, 필체", "/hænd/"],
    "happy": ["형용사", "행복한", "/ˈhæpi/"],
    "has": ["동사", "가지다 (3인칭)", "/hæz/"],
    "he": ["대명사", "그", "/hiː/"],
    "health": ["명사", "건강", "/helθ/"],
    "hears": ["동사", "듣다", "/hɪrz/"],
    "heart": ["명사", "심장, 마음", "/hɑːrt/"],
    "heat": ["명사", "열, 더위", "/hiːt/"],
    "heavy": ["형용사", "무거운", "/ˈhevi/"],
    "help": ["동사", "돕다", "/help/"],
    "helps": ["동사", "돕다", "/helps/"],
    "her": ["대명사", "그녀의, 그녀를", "/hɜːr/"],
    "him": ["대명사", "그를, 그에게", "/hɪm/"],
    "hires": ["동사", "고용하다", "/ˈhaɪərz/"],
    "his": ["대명사", "그의", "/hɪz/"],
    "holds": ["동사", "열다, 개최하다", "/hoʊldz/"],
    "home": ["명사", "집, 가정", "/hoʊm/"],
    "hope": ["명사", "희망, 기대", "/hoʊp/"],
    "hours": ["명사", "시간들", "/ˈaʊərz/"],
    "house": ["명사", "집", "/haʊs/"],
    "how": ["부사", "어떻게", "/haʊ/"],
    "however": ["부사", "그러나", "/haʊˈevər/"],
    "human": ["명사", "인간", "/ˈhjuːmən/"],
    "hums": ["명사", "윙윙거리는 소리", "/hʌmz/"],
    "i": ["대명사", "나", "/aɪ/"],
    "idea": ["명사", "생각, 아이디어", "/aɪˈdiːə/"],
    "if": ["접속사", "만약 ~라면", "/ɪf/"],
    "in": ["전치사", "~안에", "/ɪn/"],
    "information": ["명사", "정보", "/ˌɪnfərˈmeɪʃn/"],
    "instead": ["부사", "대신에", "/ɪnˈsted/"],
    "into": ["전치사", "~안으로", "/ˈɪntuː/"],
    "invent": ["동사", "발명하다", "/ɪnˈvent/"],
    "investing": ["동사", "투자하고 있다", "/ɪnˈvestɪŋ/"],
    "is": ["동사", "~이다", "/ɪz/"],
    "it": ["대명사", "그것", "/ɪt/"],
    "its": ["대명사", "그것의", "/ɪts/"],
    "jar": ["명사", "단지, 병", "/dʒɑːr/"],
    "jina": ["고유명사", "지나 (이름)", "/ˈdʒiːnə/"],
    "join": ["동사", "참여하다", "/dʒɔɪn/"],
    "keeps": ["동사", "계속하다, 유지하다", "/kiːps/"],
    "kilometers": ["명사", "킬로미터", "/kɪˈlɑːmɪtərz/"],
    "kind": ["형용사", "친절한", "/kaɪnd/"],
    "kitchen": ["명사", "부엌", "/ˈkɪtʃɪn/"],
    "kitten": ["명사", "아기 고양이", "/ˈkɪtn/"],
    "later": ["부사", "나중에", "/ˈleɪtər/"],
    "laughed": ["동사", "웃었다", "/læft/"],
    "laughs": ["동사", "웃다", "/læfs/"],
    "learn": ["동사", "배우다", "/lɜːrn/"],
    "lends": ["동사", "빌려주다", "/lendz/"],
    "library": ["명사", "도서관", "/ˈlaɪbreri/"],
    "lighter": ["형용사", "더 가벼운", "/ˈlaɪtər/"],
    "like": ["전치사", "~처럼, ~같은", "/laɪk/"],
    "little": ["형용사", "작은, 어린", "/ˈlɪtl/"],
    "live": ["동사", "살다", "/lɪv/"],
    "lives": ["명사", "삶들, 인생", "/laɪvz/"],
    "loaf": ["명사", "덩어리 (빵 한 덩이)", "/loʊf/"],
    "long": ["형용사", "긴, 오래된", "/lɔːŋ/"],
    "look": ["동사", "보다", "/lʊk/"],
    "looks": ["동사", "보다", "/lʊks/"],
    "lose": ["동사", "잃다", "/luːz/"],
    "lost": ["형용사", "길을 잃은", "/lɔːst/"],
    "loves": ["동사", "사랑하다, 아주 좋아하다", "/lʌvz/"],
    "lowered": ["동사", "내렸다, 낮췄다", "/ˈloʊərd/"],
    "lucky": ["형용사", "운이 좋은", "/ˈlʌki/"],
    "make": ["동사", "만들다", "/meɪk/"],
    "makes": ["동사", "만들다", "/meɪks/"],
    "man": ["명사", "남자", "/mæn/"],
    "many": ["한정사", "많은", "/ˈmeni/"],
    "mark": ["명사", "표시, 점", "/mɑːrk/"],
    "market": ["명사", "시장", "/ˈmɑːrkɪt/"],
    "memories": ["명사", "기억들, 추억들", "/ˈmeməriz/"],
    "memory": ["명사", "기억, 메모리", "/ˈmeməri/"],
    "menu": ["명사", "메뉴판", "/ˈmenjuː/"],
    "microphones": ["명사", "마이크들", "/ˈmaɪkrəfoʊnz/"],
    "milk": ["명사", "우유", "/mɪlk/"],
    "mina": ["고유명사", "미나 (이름)", "/ˈmiːnə/"],
    "moment": ["명사", "순간, 때", "/ˈmoʊmənt/"],
    "morning": ["명사", "아침", "/ˈmɔːrnɪŋ/"],
    "most": ["한정사", "가장 많은", "/moʊst/"],
    "mother": ["명사", "어머니", "/ˈmʌðər/"],
    "moving": ["동사", "이사하다, 움직이다", "/ˈmuːvɪŋ/"],
    "mr": ["호칭", "씨", "/ˈmɪstər/"],
    "much": ["부사", "많이, 매우", "/mʌtʃ/"],
    "my": ["대명사", "나의", "/maɪ/"],
    "mysterious": ["형용사", "신비로운", "/mɪˈstɪriəs/"],
    "name": ["명사", "이름", "/neɪm/"],
    "named": ["동사", "~라는 이름의", "/neɪmd/"],
    "narrow": ["형용사", "좁은", "/ˈnæroʊ/"],
    "near": ["전치사", "~근처에", "/nɪr/"],
    "nearby": ["형용사", "근처의", "/ˌnɪrˈbaɪ/"],
    "needs": ["동사", "필요로 하다", "/niːdz/"],
    "never": ["부사", "결코 ~않다", "/ˈnevər/"],
    "new": ["형용사", "새로운", "/nuː/"],
    "night": ["명사", "밤", "/naɪt/"],
    "no": ["한정사", "아니오, 없는", "/noʊ/"],
    "not": ["부사", "~않다", "/nɑːt/"],
    "notebook": ["명사", "공책", "/ˈnoʊtbʊk/"],
    "notes": ["명사", "메모들", "/noʊts/"],
    "now": ["부사", "지금", "/naʊ/"],
    "ocean": ["명사", "바다, 대양", "/ˈoʊʃn/"],
    "of": ["전치사", "~의", "/ʌv/"],
    "offers": ["동사", "제공하다, 권하다", "/ˈɔːfərz/"],
    "often": ["부사", "자주", "/ˈɔːfn/"],
    "old": ["형용사", "오래된, 나이 든", "/oʊld/"],
    "on": ["전치사", "~위에", "/ɑːn/"],
    "one": ["수사", "하나, 한 사람", "/wʌn/"],
    "only": ["부사", "오직", "/ˈoʊnli/"],
    "onto": ["전치사", "~위로", "/ˈɑːntuː/"],
    "open": ["동사", "열다, 개업하다", "/ˈoʊpən/"],
    "our": ["대명사", "우리의", "/ˈaʊər/"],
    "out": ["부사", "밖으로", "/aʊt/"],
    "outside": ["부사", "밖에", "/ˌaʊtˈsaɪd/"],
    "own": ["형용사", "자기 자신의", "/oʊn/"],
    "owner": ["명사", "주인, 사장", "/ˈoʊnər/"],
    "owner's": ["명사", "주인의", "/ˈoʊnərz/"],
    "painting": ["명사", "그림", "/ˈpeɪntɪŋ/"],
    "paints": ["동사", "그리다, 칠하다", "/peɪnts/"],
    "paper": ["명사", "종이", "/ˈpeɪpər/"],
    "park": ["명사", "공원", "/pɑːrk/"],
    "parks": ["명사", "공원들", "/pɑːrks/"],
    "paths": ["명사", "길들, 오솔길", "/pæðz/"],
    "pattern": ["명사", "패턴, 양식", "/ˈpætərn/"],
    "people": ["명사", "사람들", "/ˈpiːpl/"],
    "person": ["명사", "사람", "/ˈpɜːrsn/"],
    "photo": ["명사", "사진", "/ˈfoʊtoʊ/"],
    "photos": ["명사", "사진들", "/ˈfoʊtoʊz/"],
    "pictures": ["명사", "그림들, 사진들", "/ˈpɪktʃərz/"],
    "plant": ["동사", "심다", "/plænt/"],
    "planted": ["동사", "심었다", "/ˈplæntɪd/"],
    "plants": ["명사", "식물들", "/plænts/"],
    "platform": ["명사", "승강장, 플랫폼", "/ˈplætfɔːrm/"],
    "prepare": ["동사", "준비하다", "/prɪˈper/"],
    "program": ["명사", "프로그램", "/ˈproʊɡræm/"],
    "project": ["명사", "프로젝트, 사업", "/ˈprɑːdʒekt/"],
    "protecting": ["동사", "보호하는 것", "/prəˈtektɪŋ/"],
    "puts": ["동사", "놓다", "/pʊts/"],
    "question": ["명사", "질문", "/ˈkwestʃən/"],
    "quiet": ["형용사", "조용한", "/ˈkwaɪət/"],
    "race": ["동사", "경주하다, 달리다", "/reɪs/"],
    "rain": ["명사", "비", "/reɪn/"],
    "rains": ["동사", "비가 오다", "/reɪnz/"],
    "realizes": ["동사", "깨닫다", "/ˈriːəlaɪzɪz/"],
    "recipe": ["명사", "조리법, 레시피", "/ˈresəpi/"],
    "recorded": ["동사", "기록했다", "/rɪˈkɔːrdɪd/"],
    "records": ["동사", "기록하다", "/rɪˈkɔːrdz/"],
    "red": ["형용사", "빨간", "/red/"],
    "reduced": ["동사", "줄였다", "/rɪˈduːst/"],
    "regional": ["형용사", "지역의", "/ˈriːdʒənl/"],
    "remembers": ["동사", "기억하다", "/rɪˈmembərz/"],
    "repeated": ["동사", "반복했다", "/rɪˈpiːtɪd/"],
    "replaced": ["동사", "교체했다", "/rɪˈpleɪst/"],
    "reported": ["동사", "보고했다", "/rɪˈpɔːrtɪd/"],
    "research": ["명사", "연구", "/rɪˈsɜːrtʃ/"],
    "residents": ["명사", "주민들", "/ˈrezɪdənts/"],
    "resource": ["명사", "자원", "/ˈriːsɔːrs/"],
    "restaurant": ["명사", "식당", "/ˈrestərɑːnt/"],
    "rethink": ["동사", "다시 생각하다", "/riːˈθɪŋk/"],
    "return": ["동사", "돌려주다, 돌아오다", "/rɪˈtɜːrn/"],
    "rhythm": ["명사", "리듬", "/ˈrɪðəm/"],
    "rice": ["명사", "쌀, 밥", "/raɪs/"],
    "right": ["형용사", "알맞은, 오른쪽의", "/raɪt/"],
    "rising": ["동사", "떠오르는, 솟아오르는", "/ˈraɪzɪŋ/"],
    "roads": ["명사", "도로들", "/roʊdz/"],
    "robot": ["명사", "로봇", "/ˈroʊbɑːt/"],
    "roofs": ["명사", "지붕들", "/ruːfs/"],
    "said": ["동사", "말했다", "/sed/"],
    "sailors": ["명사", "선원들", "/ˈseɪlərz/"],
    "salt": ["명사", "소금", "/sɔːlt/"],
    "saturday": ["명사", "토요일", "/ˈsætərdeɪ/"],
    "save": ["동사", "절약하다, 구하다", "/seɪv/"],
    "says": ["동사", "말하다", "/sez/"],
    "school": ["명사", "학교", "/skuːl/"],
    "scientists": ["명사", "과학자들", "/ˈsaɪəntɪsts/"],
    "screen": ["명사", "화면", "/skriːn/"],
    "searches": ["동사", "검색하다", "/ˈsɜːrtʃɪz/"],
    "secret": ["명사", "비밀", "/ˈsiːkrət/"],
    "seeds": ["명사", "씨앗들", "/siːdz/"],
    "sells": ["동사", "팔다", "/selz/"],
    "sense": ["명사", "느낌, 감각", "/sens/"],
    "sharing": ["명사", "나누기, 공유", "/ˈʃerɪŋ/"],
    "she": ["대명사", "그녀", "/ʃiː/"],
    "shelter": ["명사", "보호소, 대피소", "/ˈʃeltər/"],
    "ship": ["명사", "배, 선박", "/ʃɪp/"],
    "shop": ["명사", "가게", "/ʃɑːp/"],
    "silent": ["형용사", "조용한, 침묵의", "/ˈsaɪlənt/"],
    "simple": ["형용사", "단순한", "/ˈsɪmpl/"],
    "sleepy": ["형용사", "졸린", "/ˈsliːpi/"],
    "small": ["형용사", "작은", "/smɔːl/"],
    "smell": ["명사", "냄새", "/smel/"],
    "smells": ["동사", "냄새가 나다", "/smelz/"],
    "smiles": ["동사", "미소 짓다", "/smaɪlz/"],
    "so": ["접속사/부사", "그래서, 그렇게", "/soʊ/"],
    "soft": ["형용사", "부드러운", "/sɔːft/"],
    "softly": ["부사", "부드럽게, 조용히", "/ˈsɔːftli/"],
    "soil": ["명사", "흙, 토양", "/sɔɪl/"],
    "something": ["대명사", "무언가", "/ˈsʌmθɪŋ/"],
    "songs": ["명사", "노래들", "/sɔːŋz/"],
    "sound": ["명사", "소리", "/saʊnd/"],
    "sounds": ["명사", "소리들", "/saʊndz/"],
    "soup": ["명사", "수프", "/suːp/"],
    "special": ["형용사", "특별한", "/ˈspeʃl/"],
    "spoke": ["동사", "말했다 (speak의 과거)", "/spoʊk/"],
    "spring": ["명사", "봄", "/sprɪŋ/"],
    "steps": ["동사", "걸음을 내딛다", "/steps/"],
    "still": ["부사", "여전히", "/stɪl/"],
    "stops": ["동사", "멈추다", "/stɑːps/"],
    "story": ["명사", "이야기", "/ˈstɔːri/"],
    "strangers": ["명사", "낯선 사람들", "/ˈstreɪndʒərz/"],
    "streets": ["명사", "거리들", "/striːts/"],
    "stronger": ["형용사", "더 강한", "/ˈstrɔːŋɡər/"],
    "struggled": ["동사", "고생했다, 씨름했다", "/ˈstrʌɡld/"],
    "student": ["명사", "학생", "/ˈstuːdnt/"],
    "suddenly": ["부사", "갑자기", "/ˈsʌdənli/"],
    "summer": ["명사", "여름", "/ˈsʌmər/"],
    "sun": ["명사", "해", "/sʌn/"],
    "sunflower": ["명사", "해바라기", "/ˈsʌnflaʊər/"],
    "supporters": ["명사", "지지자들", "/səˈpɔːrtərz/"],
    "surface": ["명사", "표면, 수면", "/ˈsɜːrfɪs/"],
    "sweet": ["형용사", "달콤한", "/swiːt/"],
    "talk": ["동사", "이야기하다", "/tɔːk/"],
    "tall": ["형용사", "키가 큰, 높은", "/tɔːl/"],
    "taste": ["동사", "맛보다", "/teɪst/"],
    "tastes": ["동사", "맛보다", "/teɪsts/"],
    "team": ["명사", "팀", "/tiːm/"],
    "tells": ["동사", "말하다, 알려주다", "/telz/"],
    "temperatures": ["명사", "기온들", "/ˈtemprətʃərz/"],
    "than": ["접속사", "~보다", "/ðæn/"],
    "thank": ["동사", "감사하다", "/θæŋk/"],
    "thanks": ["명사", "감사", "/θæŋks/"],
    "that": ["접속사/한정사", "그것, ~라는 것", "/ðæt/"],
    "the": ["관사", "그", "/ðə/"],
    "their": ["대명사", "그들의", "/ðer/"],
    "them": ["대명사", "그들을", "/ðem/"],
    "then": ["부사", "그때, 그다음", "/ðen/"],
    "there": ["부사", "거기에", "/ðer/"],
    "these": ["한정사", "이것들", "/ðiːz/"],
    "they": ["대명사", "그들", "/ðeɪ/"],
    "this": ["한정사", "이것", "/ðɪs/"],
    "thousands": ["수사", "수천", "/ˈθaʊzndz/"],
    "three": ["수사", "셋", "/θriː/"],
    "tiny": ["형용사", "아주 작은", "/ˈtaɪni/"],
    "tired": ["형용사", "피곤한", "/ˈtaɪərd/"],
    "to": ["전치사", "~로, ~하기 위해", "/tuː/"],
    "together": ["부사", "함께", "/təˈɡeðər/"],
    "tom": ["고유명사", "톰 (이름)", "/tɑːm/"],
    "tomato": ["명사", "토마토", "/təˈmeɪtoʊ/"],
    "too": ["부사", "너무, 또한", "/tuː/"],
    "towel": ["명사", "수건", "/ˈtaʊəl/"],
    "town": ["명사", "마을, 동네", "/taʊn/"],
    "train": ["명사", "기차", "/treɪn/"],
    "trees": ["명사", "나무들", "/triːz/"],
    "trench": ["명사", "해구, 깊은 골", "/trentʃ/"],
    "turned": ["동사", "변했다, 바뀌었다", "/tɜːrnd/"],
    "turns": ["동사", "돌다, 향하다", "/tɜːrnz/"],
    "two": ["수사", "둘", "/tuː/"],
    "umbrella": ["명사", "우산", "/ʌmˈbrelə/"],
    "under": ["전치사", "~아래에", "/ˈʌndər/"],
    "understand": ["동사", "이해하다", "/ˌʌndərˈstænd/"],
    "up": ["부사", "위로", "/ʌp/"],
    "us": ["대명사", "우리를", "/ʌs/"],
    "valuable": ["형용사", "귀중한", "/ˈvæljuəbl/"],
    "vegetables": ["명사", "채소들", "/ˈvedʒtəblz/"],
    "village": ["명사", "마을", "/ˈvɪlɪdʒ/"],
    "visits": ["동사", "방문하다", "/ˈvɪzɪts/"],
    "voices": ["명사", "목소리들", "/ˈvɔɪsɪz/"],
    "wait": ["동사", "기다리다", "/weɪt/"],
    "wakes": ["동사", "일어나다, 깨다", "/weɪks/"],
    "walks": ["동사", "걷다", "/wɔːks/"],
    "wall": ["명사", "벽", "/wɔːl/"],
    "warm": ["형용사", "따뜻한", "/wɔːrm/"],
    "was": ["동사", "~이었다", "/wʌz/"],
    "watch": ["동사", "지켜보다", "/wɑːtʃ/"],
    "watches": ["동사", "지켜보다", "/ˈwɑːtʃɪz/"],
    "water": ["명사", "물", "/ˈwɔːtər/"],
    "waves": ["명사", "파도들", "/weɪvz/"],
    "way": ["명사", "방법, 길", "/weɪ/"],
    "we": ["대명사", "우리", "/wiː/"],
    "weeks": ["명사", "주들", "/wiːks/"],
    "were": ["동사", "~이었다 (복수·2인칭)", "/wɜːr/"],
    "whales": ["명사", "고래들", "/weɪlz/"],
    "when": ["접속사", "~할 때", "/wen/"],
    "where": ["부사", "어디에", "/wer/"],
    "who": ["대명사", "누구", "/huː/"],
    "will": ["조동사", "~할 것이다", "/wɪl/"],
    "window": ["명사", "창문", "/ˈwɪndoʊ/"],
    "with": ["전치사", "~와 함께", "/wɪð/"],
    "within": ["전치사", "~안에", "/wɪˈðɪn/"],
    "woman": ["명사", "여자, 여성", "/ˈwʊmən/"],
    "work": ["명사", "일, 직장", "/wɜːrk/"],
    "workers": ["명사", "일꾼들, 직원들", "/ˈwɜːrkərz/"],
    "worry": ["동사", "걱정하다", "/ˈwɜːri/"],
    "would": ["조동사", "~할 것이다 (과거)", "/wʊd/"],
    "writes": ["동사", "쓰다", "/raɪts/"],
    "written": ["동사", "쓰였다 (write의 과거분사)", "/ˈrɪtn/"],
    "year": ["명사", "해, 년", "/jɪr/"],
    "yellow": ["형용사", "노란", "/ˈjeloʊ/"],
    "you": ["대명사", "너, 당신", "/juː/"],
    "young": ["형용사", "어린, 젊은", "/jʌŋ/"],
    "your": ["대명사", "너의", "/jɔːr/"]
  };

  function normWord(w) {
    return String(w || "").toLowerCase().replace(/^['’]+|['’]+$/g, "");
  }
  function lookupWord(w) {
    var key = normWord(w);
    var row = DICT[key];
    if (!row) return null;
    return { key: key, word: key, pos: row[0], ko: row[1], ipa: row[2] };
  }
  function storyById(id) {
    for (var i = 0; i < STORIES.length; i++) if (STORIES[i].id === id) return STORIES[i];
    return null;
  }
  function storiesForLevel(level) {
    return STORIES.filter(function (s) { return s.level === level; });
  }
  function storyWordCount(story) {
    var n = 0;
    (story.paragraphs || []).forEach(function (p) {
      var m = String(p).match(/[A-Za-z']+/g);
      if (m) n += m.length;
    });
    return n;
  }
  function levelById(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return LEVELS[0];
  }
  function storySentenceAround(story, key) {
    var ps = story.paragraphs || [];
    for (var i = 0; i < ps.length; i++) {
      var sentences = String(ps[i]).split(/(?<=[.!?:])\s+/);
      if (sentences.length === 1) sentences = [ps[i]];
      for (var j = 0; j < sentences.length; j++) {
        var re = new RegExp("(^|[^A-Za-z])" + key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^A-Za-z]|$)", "i");
        if (re.test(sentences[j])) return sentences[j];
      }
    }
    return "";
  }

  /* ============================================================
   * 2) 두뇌 어휘 게임 — Wordcraft / Memento
   * ============================================================ */
  var WORDCRAFT_WORDS = [
    { w: "journey", ko: "여행, 여정", hint: "먼 곳으로 떠나는 긴 여행" },
    { w: "library", ko: "도서관", hint: "책을 빌려 읽는 곳" },
    { w: "rainbow", ko: "무지개", hint: "비가 그친 뒤 하늘에 뜨는 일곱 빛깔" },
    { w: "kitchen", ko: "부엌", hint: "요리하는 집 안의 공간" },
    { w: "whisper", ko: "속삭이다", hint: "아주 작은 소리로 말하기" },
    { w: "planet", ko: "행성", hint: "별 주위를 도는 큰 천체" },
    { w: "garden", ko: "정원", hint: "꽃과 나무를 가꾸는 곳" },
    { w: "curious", ko: "호기심 많은", hint: "무엇이든 알고 싶어 하는" },
    { w: "bridge", ko: "다리", hint: "강 위에 놓여 건너게 하는 것" },
    { w: "ocean", ko: "바다", hint: "지구의 넓은 바닷물" },
    { w: "puzzle", ko: "퍼즐", hint: "조각을 맞춰 완성하는 문제" },
    { w: "morning", ko: "아침", hint: "하루가 시작되는 때" }
  ];

  var MEMENTO_WORDS = [
    { en: "apple", ko: "사과" }, { en: "ocean", ko: "바다" }, { en: "dream", ko: "꿈" },
    { en: "garden", ko: "정원" }, { en: "silver", ko: "은빛" }, { en: "winter", ko: "겨울" },
    { en: "travel", ko: "여행하다" }, { en: "friend", ko: "친구" }, { en: "pencil", ko: "연필" },
    { en: "rabbit", ko: "토끼" }, { en: "window", ko: "창문" }, { en: "bridge", ko: "다리" }
  ];
  var MEMENTO_LEVELS = {
    easy: { id: "easy", ko: "쉬움", pairs: 4, label: "쉬움 · 4쌍 (8장)" },
    hard: { id: "hard", ko: "어려움", pairs: 6, label: "어려움 · 6쌍 (12장)" }
  };

  function wordcraftOrder() {
    return WORDCRAFT_WORDS.map(function (x, i) { return i; });
  }
  function wordcraftTiles(word, roundIdx) {
    var letters = String(word).split("");
    var out = shuffleWith(letters, hashSeed(word + "#" + roundIdx));
    if (out.join("") === String(word) && out.length > 1) {
      // 섞어도 원래 철자 순서면 한 칸 회전시켜 진짜 섞습니다.
      var first = out.shift();
      out.push(first);
    }
    return out;
  }
  function mementoDeck(level) {
    var lv = MEMENTO_LEVELS[level] ? MEMENTO_LEVELS[level] : MEMENTO_LEVELS.easy;
    var cards = [];
    for (var i = 0; i < lv.pairs; i++) {
      var w = MEMENTO_WORDS[i];
      cards.push({ pair: i, kind: "en", text: w.en });
      cards.push({ pair: i, kind: "ko", text: w.ko });
    }
    return shuffleWith(cards, hashSeed("memento-" + lv.id + "-" + cards.length));
  }

  /* ============================================================
   * 3) 시네마 상황 대사 클립 — 자체 제작 8세트
   * ============================================================ */
  var CINEMA_SETS = [
    {
      id: "coffee", emoji: "☕", level: "입문", title: "At the Coffee Shop", ko: "카페에서",
      blurb: "주문하고 오랜만에 만난 친구와 반가움을 나누는 장면.",
      expressions: [
        { expr: "What can I get you?", ko: "뭐 드릴까요?" },
        { expr: "It's on me", ko: "내가 살게" }
      ],
      lines: [
        { who: "A", en: "Hi! What can I get you today?", ko: "안녕하세요! 오늘 뭐 드릴까요?" },
        { who: "B", en: "I'll have an iced latte, please.", ko: "아이스 라테 한 잔 주세요." },
        { who: "A", en: "Sure. Anything else?", ko: "네. 더 필요하신 건 없으세요?" },
        { who: "B", en: "Wait... Daniel? It's been ages!", ko: "잠깐... 대니얼? 정말 오랜만이네!" },
        { who: "A", en: "Jina! No way! Let me pay for your coffee. It's on me.", ko: "지나! 세상에! 커피는 내가 낼게." },
        { who: "B", en: "Thanks! Let's catch up sometime.", ko: "고마워! 언제 시간 내서 이야기하자." }
      ],
      quiz: [
        { prompt: "Hi! What can I ____ you today?", options: ["get", "give", "take", "make"], answer: 0, expr: "What can I get you?" },
        { prompt: "Let me pay for your coffee. It's ____ me.", options: ["for", "on", "to", "with"], answer: 1, expr: "It's on me" }
      ]
    },
    {
      id: "late", emoji: "⏰", level: "입문", title: "Running Late", ko: "늦어서 미안해",
      blurb: "약속에 늦은 친구에게 이유를 말하고 사과하는 장면.",
      expressions: [
        { expr: "I'm running late", ko: "지금 늦어지고 있어" },
        { expr: "My bad", ko: "내 잘못이야 · 미안" }
      ],
      lines: [
        { who: "A", en: "Hey, where are you? The movie starts in ten minutes.", ko: "어이, 어디 있어? 영화가 10분 뒤에 시작해." },
        { who: "B", en: "I'm so sorry. I'm running late because of traffic.", ko: "정말 미안해. 교통 때문에 지금 늦어지고 있어." },
        { who: "A", en: "Again? You're always late!", ko: "또? 넌 항상 늦잖아!" },
        { who: "B", en: "My bad. I'll buy the popcorn.", ko: "내 잘못이야. 팝콘은 내가 살게." },
        { who: "A", en: "Okay, but hurry up. I'll save you a seat.", ko: "알았어, 서두르기만 해. 자리 맡아 둘게." },
        { who: "B", en: "I'll be there in five minutes. Promise!", ko: "5분 안에 갈게. 약속!" }
      ],
      quiz: [
        { prompt: "I'm so sorry. I'm ____ late because of traffic.", options: ["walking", "running", "moving", "riding"], answer: 1, expr: "I'm running late" },
        { prompt: "____ bad. I'll buy the popcorn.", options: ["Your", "My", "His", "Its"], answer: 1, expr: "My bad" }
      ]
    },
    {
      id: "office", emoji: "🏢", level: "초급", title: "Small Talk at the Office", ko: "사무실 스몰토크",
      blurb: "월요일 아침, 동료와 주말 이야기를 나누는 장면.",
      expressions: [
        { expr: "How did your weekend go?", ko: "주말 어떻게 보냈어?" },
        { expr: "I'm swamped", ko: "일이 너무 많아" }
      ],
      lines: [
        { who: "A", en: "Morning, Sam. How did your weekend go?", ko: "좋은 아침, 샘. 주말 어떻게 보냈어?" },
        { who: "B", en: "Pretty relaxing. I went hiking with my family.", ko: "꽤 편안했어. 가족이랑 등산을 갔어." },
        { who: "A", en: "That sounds nice. I stayed home and watched a drama.", ko: "좋았겠다. 나는 집에서 드라마를 봤어." },
        { who: "B", en: "By the way, do you have time to help me with the report?", ko: "그런데, 보고서 좀 도와줄 시간 있어?" },
        { who: "A", en: "Sorry, I'm swamped this morning. Maybe after lunch?", ko: "미안, 오전에는 일이 너무 많아. 점심 후에는 어때?" },
        { who: "B", en: "After lunch works for me. Thanks.", ko: "점심 후면 괜찮아. 고마워." }
      ],
      quiz: [
        { prompt: "How did your weekend ____?", options: ["go", "make", "take", "look"], answer: 0, expr: "How did your weekend go?" },
        { prompt: "Sorry, I'm ____ this morning. Maybe after lunch?", options: ["swimmed", "swamped", "swept", "swapped"], answer: 1, expr: "I'm swamped" }
      ]
    },
    {
      id: "directions", emoji: "🗺", level: "초급", title: "Asking for Directions", ko: "길 묻기",
      blurb: "낯선 도시에서 역으로 가는 길을 묻는 장면.",
      expressions: [
        { expr: "How do I get to ~?", ko: "~에는 어떻게 가요?" },
        { expr: "It's a five-minute walk", ko: "걸어서 5분 거리예요" }
      ],
      lines: [
        { who: "A", en: "Excuse me, how do I get to the central station?", ko: "실례합니다, 중앙역에는 어떻게 가요?" },
        { who: "B", en: "Go straight and turn left at the bank.", ko: "곧장 가다가 은행에서 왼쪽으로 도세요." },
        { who: "A", en: "Is it far from here?", ko: "여기서 먼가요?" },
        { who: "B", en: "No, it's a five-minute walk. You can't miss it.", ko: "아니요, 걸어서 5분 거리예요. 바로 보일 거예요." },
        { who: "A", en: "Thank you so much!", ko: "정말 감사합니다!" },
        { who: "B", en: "No problem. Have a nice day!", ko: "별말씀을요. 좋은 하루 보내세요!" }
      ],
      quiz: [
        { prompt: "Excuse me, how do I ____ to the central station?", options: ["go", "get", "take", "have"], answer: 1, expr: "How do I get to ~?" },
        { prompt: "It's a five-minute ____. You can't miss it.", options: ["walk", "drive", "ride", "run"], answer: 0, expr: "It's a five-minute walk" }
      ]
    },
    {
      id: "restaurant", emoji: "🍽", level: "초급", title: "At the Restaurant", ko: "식당에서",
      blurb: "주문하고 음식에 대한 요청을 정중하게 말하는 장면.",
      expressions: [
        { expr: "Could I get ~?", ko: "~ 주시겠어요?" },
        { expr: "Could we get the check?", ko: "계산서 주시겠어요?" }
      ],
      lines: [
        { who: "A", en: "Are you ready to order?", ko: "주문하시겠어요?" },
        { who: "B", en: "Yes, could I get the grilled fish, please?", ko: "네, 생선구이 주시겠어요?" },
        { who: "A", en: "Sure. Would you like a side salad?", ko: "네. 곁들임 샐러드 드릴까요?" },
        { who: "B", en: "Yes, please. And less sauce, if possible.", ko: "네, 부탁해요. 소스는 적게 해 주실 수 있으면요." },
        { who: "A", en: "Of course. Anything to drink?", ko: "물론이죠. 드실 것 있으세요?" },
        { who: "B", en: "Just water. Could we get the check after the meal?", ko: "물만요. 식사 후에 계산서 주시겠어요?" }
      ],
      quiz: [
        { prompt: "Yes, ____ I get the grilled fish, please?", options: ["could", "do", "will", "am"], answer: 0, expr: "Could I get ~?" },
        { prompt: "Could we get the ____ after the meal?", options: ["cash", "check", "chair", "chef"], answer: 1, expr: "Could we get the check?" }
      ]
    },
    {
      id: "moving", emoji: "📦", level: "초급", title: "Moving Out", ko: "이사하는 날",
      blurb: "친구가 이사를 돕고 짐을 나르며 농담을 주고받는 장면.",
      expressions: [
        { expr: "Give me a hand", ko: "손 좀 보태 줘" },
        { expr: "This box weighs a ton", ko: "이 상자 진짜 무거워" }
      ],
      lines: [
        { who: "A", en: "Thanks for helping me move today.", ko: "오늘 이사 도와줘서 고마워." },
        { who: "B", en: "No problem. So, where do these boxes go?", ko: "별말씀을. 그래, 이 상자들은 어디에 둘까?" },
        { who: "A", en: "In the living room, please. Could you give me a hand with this one?", ko: "거실에 부탁해. 이것 좀 같이 들어 줄 수 있어?" },
        { who: "B", en: "Wow, this box weighs a ton! What's inside?", ko: "와, 이 상자 진짜 무거워! 뭐가 들었어?" },
        { who: "A", en: "Just my books. I have too many.", ko: "책일 뿐이야. 내가 책을 너무 많이 가졌네." },
        { who: "B", en: "Let's take a break after this. I'm starving.", ko: "이것만 옮기고 좀 쉬자. 배고파 죽겠어." }
      ],
      quiz: [
        { prompt: "Could you give me a ____ with this one?", options: ["head", "hand", "foot", "heart"], answer: 1, expr: "Give me a hand" },
        { prompt: "Wow, this box ____ a ton!", options: ["weighs", "walks", "waits", "wears"], answer: 0, expr: "This box weighs a ton" }
      ]
    },
    {
      id: "doctor", emoji: "🩺", level: "중급", title: "Doctor's Visit", ko: "병원 진료",
      blurb: "감기 증상을 설명하고 의사의 권고를 듣는 장면.",
      expressions: [
        { expr: "I've been feeling under the weather", ko: "몸 상태가 별로 안 좋아요" },
        { expr: "Take it easy for a few days", ko: "며칠은 푹 쉬세요" }
      ],
      lines: [
        { who: "A", en: "What brings you in today?", ko: "오늘 어떤 증상 때문에 오셨나요?" },
        { who: "B", en: "I've been feeling under the weather for three days.", ko: "3일 동안 몸 상태가 별로 안 좋았어요." },
        { who: "A", en: "Any fever or sore throat?", ko: "열이나 인후통이 있나요?" },
        { who: "B", en: "A little fever and a runny nose.", ko: "약간의 열과 콧물이 있어요." },
        { who: "A", en: "It looks like a common cold. Drink plenty of water.", ko: "일반 감기 같네요. 물을 많이 마시세요." },
        { who: "B", en: "Should I stay home from work?", ko: "직장을 쉬고 집에 있어야 할까요?" },
        { who: "A", en: "Yes. Take it easy for a few days.", ko: "네. 며칠은 푹 쉬세요." }
      ],
      quiz: [
        { prompt: "I've been feeling under the ____ for three days.", options: ["water", "weather", "cloud", "season"], answer: 1, expr: "I've been feeling under the weather" },
        { prompt: "Yes. ____ it easy for a few days.", options: ["Take", "Get", "Make", "Give"], answer: 0, expr: "Take it easy for a few days" }
      ]
    },
    {
      id: "interview", emoji: "💼", level: "중급", title: "Job Interview", ko: "면접 첫 장면",
      blurb: "면접관과 지원자가 첫인사와 강점을 이야기하는 장면.",
      expressions: [
        { expr: "Tell me about yourself", ko: "자기소개를 해 주세요" },
        { expr: "I'm good at ~", ko: "저는 ~을 잘해요" }
      ],
      lines: [
        { who: "A", en: "Thank you for coming. Please have a seat.", ko: "와 주셔서 감사합니다. 앉으세요." },
        { who: "B", en: "Thank you. It's a pleasure to meet you.", ko: "감사합니다. 만나 뵙게 되어 영광입니다." },
        { who: "A", en: "To start, tell me about yourself.", ko: "먼저 자기소개를 해 주세요." },
        { who: "B", en: "I'm a designer who loves solving problems for people.", ko: "저는 사람들의 문제를 푸는 것을 좋아하는 디자이너입니다." },
        { who: "A", en: "What is your biggest strength?", ko: "가장 큰 강점은 무엇인가요?" },
        { who: "B", en: "I'm good at listening carefully and working with a team.", ko: "저는 꼼꼼히 듣고 팀과 함께 일하는 것을 잘해요." },
        { who: "A", en: "Great. We'll be in touch by Friday.", ko: "좋아요. 금요일까지 연락드리겠습니다." }
      ],
      quiz: [
        { prompt: "To start, ____ me about yourself.", options: ["say", "tell", "speak", "talk"], answer: 1, expr: "Tell me about yourself" },
        { prompt: "I'm good ____ listening carefully and working with a team.", options: ["in", "at", "on", "for"], answer: 1, expr: "I'm good at ~" }
      ]
    }
  ];

  function cinemaById(id) {
    for (var i = 0; i < CINEMA_SETS.length; i++) if (CINEMA_SETS[i].id === id) return CINEMA_SETS[i];
    return null;
  }
  function cinemaQuizCount() {
    var n = 0;
    CINEMA_SETS.forEach(function (s) { n += s.quiz.length; });
    return n;
  }

  /* ============================================================
   * 데이터 공개 (KINGS_EWA32)
   * ============================================================ */
  global.KING_EWA32 = {
    LEVELS: LEVELS, LEVEL_IDS: LEVEL_IDS, STORIES: STORIES, DICT: DICT,
    WORDCRAFT_WORDS: WORDCRAFT_WORDS, MEMENTO_WORDS: MEMENTO_WORDS, MEMENTO_LEVELS: MEMENTO_LEVELS,
    CINEMA_SETS: CINEMA_SETS,
    storyById: storyById, storiesForLevel: storiesForLevel, storyWordCount: storyWordCount,
    levelById: levelById, lookupWord: lookupWord, normWord: normWord,
    storySentenceAround: storySentenceAround,
    wordcraftTiles: wordcraftTiles, wordcraftOrder: wordcraftOrder,
    mementoDeck: mementoDeck, cinemaById: cinemaById, cinemaQuizCount: cinemaQuizCount
  };

  /* ============================================================
   * 화면 (KingEwa32)
   * ============================================================ */
  var EW = {
    deps: null, root: null, view: "hub",
    level: "Rookie", storyId: null, selected: null, msg: "",
    wc: { idx: 0, placed: [], hints: 0, score: 0, solved: false, msg: "" },
    mem: { level: "easy", deck: [], open: [], matched: {}, moves: 0, startAt: 0, elapsed: 0, done: false, timer: null, msg: "", result: null },
    cin: { setId: null, subs: true, msg: "", feedback: {}, answers: {} },
    wb: { reviewing: false, key: null, revealed: false, msg: "", done: 0, total: 0 },
    wcOrder: wordcraftOrder()
  };

  function S() { return global.KingStore; }
  function store() { return S() && S().ewa32 ? S().ewa32 : null; }
  function el(tag, props, children) {
    var node = global.document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === null || typeof v === "undefined" || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = String(v);
        else if (k === "html") node.innerHTML = v;
        else if (k === "on") {
          Object.keys(v).forEach(function (ev) { node.addEventListener(ev, v[ev]); });
        } else if (k === "style") node.setAttribute("style", v);
        else node.setAttribute(k, v === true ? "" : String(v));
      });
    }
    if (children !== null && typeof children !== "undefined" && children !== false) {
      (Array.isArray(children) ? children : [children]).forEach(function append(c) {
        if (c === null || typeof c === "undefined" || c === false) return;
        if (Array.isArray(c)) { c.forEach(append); return; }
        if (typeof c === "string" || typeof c === "number") node.appendChild(global.document.createTextNode(String(c)));
        else node.appendChild(c);
      });
    }
    return node;
  }
  function clearNode(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function toast(msg) { if (EW.deps && EW.deps.toast) EW.deps.toast(msg); }
  function addXp(n) { if (EW.deps && EW.deps.addXp) { try { EW.deps.addXp(n); } catch (e) { /* noop */ } } }
  function speak(text, rate) {
    if (EW.deps && EW.deps.speak) {
      try { EW.deps.speak(text, "en-US", rate || 0.95); return; } catch (e) { /* noop */ }
    }
  }
  function stopAudio() { if (EW.deps && EW.deps.stopSpeak) { try { EW.deps.stopSpeak(); } catch (e) { /* noop */ } } }
  function scrollTop() {
    try {
      var m = global.document.getElementById ? global.document.getElementById("main") : null;
      if (m) m.scrollTop = 0;
    } catch (e) { /* noop */ }
  }
  function paint() {
    if (!EW.root) return;
    clearNode(EW.root);
    var node;
    if (EW.view === "reader") node = EW.storyId ? viewStory() : viewReader();
    else if (EW.view === "games") node = viewGames();
    else if (EW.view === "wordcraft") node = viewWordcraft();
    else if (EW.view === "memento") node = viewMemento();
    else if (EW.view === "cinema") node = viewCinema();
    else if (EW.view === "cinemaSet") node = viewCinemaSet();
    else if (EW.view === "wordbook") node = viewWordbook();
    else { EW.view = "hub"; node = viewHub(); }
    EW.root.appendChild(node);
  }
  function headBar(title, sub, backId, backLabel, backFn) {
    return el("div", { class: "ew-head" }, [
      el("button", { class: "ew-back", type: "button", id: backId, on: { click: backFn } }, ["‹ " + backLabel]),
      el("div", { class: "ew-head-copy" }, [
        el("h2", { class: "ew-head-title", text: title }),
        sub ? el("p", { class: "ew-head-sub", text: sub }) : null
      ])
    ]);
  }

  /* ---------- 허브 ---------- */
  function openHub() {
    stopAudio();
    clearMemTimer();
    EW.view = "hub"; EW.msg = ""; EW.selected = null; EW.storyId = null;
    paint(); scrollTop();
  }
  function openReader() { stopAudio(); EW.view = "reader"; EW.storyId = null; EW.selected = null; EW.msg = ""; paint(); scrollTop(); }
  function openStory(id) {
    stopAudio();
    var s = storyById(id);
    if (!s) return;
    EW.storyId = id; EW.level = s.level; EW.selected = null; EW.msg = "";
    paint(); scrollTop();
  }
  function openGames() { stopAudio(); EW.view = "games"; EW.msg = ""; paint(); scrollTop(); }
  function openWordcraft() {
    stopAudio();
    EW.view = "wordcraft";
    var st = store();
    var best = st ? st.wordcraftBest() : 0;
    if (EW.wc.idx >= EW.wcOrder.length || EW.wc.solved) {
      EW.wc.idx = 0; EW.wc.placed = []; EW.wc.hints = 0; EW.wc.solved = false;
    }
    EW.wc.msg = "";
    if (EW.wc.score > best) EW.wc.score = best;
    paint(); scrollTop();
  }
  function openMemento(level) {
    stopAudio();
    clearMemTimer();
    EW.view = "memento";
    startMemento(level || EW.mem.level || "easy");
    paint(); scrollTop();
  }
  function openCinema() { stopAudio(); EW.view = "cinema"; EW.msg = ""; paint(); scrollTop(); }
  function openCinemaSet(id) {
    stopAudio();
    var s = cinemaById(id);
    if (!s) return;
    EW.cin.setId = id; EW.cin.subs = true; EW.cin.msg = ""; EW.cin.feedback = {};
    EW.cin.answers = {};
    var st = store();
    if (st) {
      var rec = st.cinema(id);
      if (rec && rec.answers) {
        EW.cin.answers = rec.answers;
        Object.keys(rec.answers).forEach(function (k) {
          EW.cin.feedback[k] = rec.answers[k] === true ? "ok" : "no";
        });
      }
    }
    EW.view = "cinemaSet";
    paint(); scrollTop();
  }
  function setIdOr(id) { return id; }
  function openWordbook() {
    stopAudio();
    EW.view = "wordbook"; EW.wb.reviewing = false; EW.wb.key = null; EW.wb.revealed = false; EW.wb.msg = "";
    paint(); scrollTop();
  }

  function goHubView() { openHub(); if (EW.deps && EW.deps.goHub) EW.deps.goHub(); }
  function viewHub() {
    var st = store();
    var wbCount = st ? st.wordbookCount() : 0;
    var storiesRead = st ? st.readCount() : 0;
    var wcBest = st ? st.wordcraftBest() : 0;
    var memBest = st ? st.mementoBest("easy") : { moves: 0, seconds: 0 };
    var cinDone = st ? st.cinemaDoneCount() : 0;
    var wrap = el("div", { class: "ew-view ew-view-hub" });

    wrap.appendChild(el("section", { class: "ew-hero", id: "ewHero" }, [
      el("div", { class: "ew-hero-top" }, [
        el("div", { class: "ew-hero-copy" }, [
          el("p", { class: "ew-hero-kicker", text: "EWA PACK · English with Awareness" }),
          el("h1", { class: "ew-hero-title", text: "📖 EWA 팩 — 탭 번역·어휘 게임·시네마" }),
          el("p", { class: "ew-hero-sub", text: "모르는 단어는 탭 한 번, 게임으로 뇌를 깨우고, 상황 대사로 말해요." })
        ]),
        el("button", { class: "ew-home-btn", type: "button", id: "ewHeroHome", on: { click: function () { if (EW.deps && EW.deps.goHome) EW.deps.goHome(); } } }, ["오늘로 ›"])
      ]),
      el("div", { class: "ew-hero-stats" }, [
        el("span", { class: "ew-hero-stat", id: "ewHeroStories", text: "읽은 스토리 " + storiesRead + " / " + STORIES.length }),
        el("span", { class: "ew-hero-stat", id: "ewHeroWords", text: "내 단어장 " + wbCount + "개" }),
        el("span", { class: "ew-hero-stat", id: "ewHeroCinema", text: "시네마 완료 " + cinDone + " / " + CINEMA_SETS.length })
      ])
    ]));

    var grid = el("div", { class: "ew-hub-grid" });
    grid.appendChild(el("button", { class: "ew-hub-card ew-tint-orange", type: "button", id: "ewOpenReader", on: { click: openReader } }, [
      el("span", { class: "ew-hub-emoji", text: "📖" }),
      el("span", { class: "ew-hub-copy" }, [
        el("b", { class: "ew-hub-title", text: "탭 한 번 즉시 번역 리더" }),
        el("span", { class: "ew-hub-sub", text: "스토리 " + STORIES.length + "편 · 3수준 · 읽은 " + storiesRead + "편" }),
        el("span", { class: "ew-hub-tags" }, [el("i", { text: "탭하면 뜻 팝오버" }), el("i", { text: "단어장 담기" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "ew-hub-card ew-tint-blue", type: "button", id: "ewOpenGames", on: { click: openGames } }, [
      el("span", { class: "ew-hub-emoji", text: "🧩" }),
      el("span", { class: "ew-hub-copy" }, [
        el("b", { class: "ew-hub-title", text: "두뇌 어휘 게임 2종" }),
        el("span", { class: "ew-hub-sub", text: "Wordcraft 최고 " + wcBest + "점 · Memento " + (memBest.moves ? memBest.moves + "번" : "기록 전") }),
        el("span", { class: "ew-hub-tags" }, [el("i", { text: "Wordcraft" }), el("i", { text: "Memento" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "ew-hub-card ew-tint-purple", type: "button", id: "ewOpenCinema", on: { click: openCinema } }, [
      el("span", { class: "ew-hub-emoji", text: "🎬" }),
      el("span", { class: "ew-hub-copy" }, [
        el("b", { class: "ew-hub-title", text: "시네마 상황 대사 클립" }),
        el("span", { class: "ew-hub-sub", text: "2인 대화 " + CINEMA_SETS.length + "세트 · 완료 " + cinDone + "/" + CINEMA_SETS.length }),
        el("span", { class: "ew-hub-tags" }, [el("i", { text: "자막 토글" }), el("i", { text: "빈칸 퀴즈" }), el("i", { text: "따라 말하기" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "ew-hub-card ew-tint-green", type: "button", id: "ewOpenWordbook", on: { click: openWordbook } }, [
      el("span", { class: "ew-hub-emoji", text: "🗂" }),
      el("span", { class: "ew-hub-copy" }, [
        el("b", { class: "ew-hub-title", text: "내 단어장 · SRS 복습" }),
        el("span", { class: "ew-hub-sub", text: "담은 단어 " + wbCount + "개 · 밀린 복습 " + (st ? st.dueCount() : 0) + "개" }),
        el("span", { class: "ew-hub-tags" }, [el("i", { text: "박스 0→3" }), el("i", { text: "알았어요/몰랐어요" })])
      ])
    ]));
    wrap.appendChild(grid);
    wrap.appendChild(el("p", { class: "ew-foot-note", text: "스토리·대화는 모두 직접 쓴 자체 제작 콘텐츠라 저작권 걱정 없이 써요." }));
    return wrap;
  }

  /* ---------- 1) 리더 ---------- */
  function viewReader() {
    var st = store();
    var wrap = el("div", { class: "ew-view ew-view-reader" });
    wrap.appendChild(headBar("📖 탭 한 번 즉시 번역 리더", "본문의 모르는 단어를 탭하면 뜻·품사·발음이 바로 떠요", "ewReaderBack", "EWA 허브", goHubView));

    var lvTabs = el("div", { class: "ew-levels", id: "ewLevels", role: "tablist", "aria-label": "스토리 수준" });
    LEVELS.forEach(function (lv) {
      var active = lv.id === EW.level;
      lvTabs.appendChild(el("button", {
        class: "ew-level ew-tint-" + lv.tint + (active ? " is-active" : ""),
        type: "button", id: "ewLevel-" + lv.id, role: "tab", "aria-selected": active ? "true" : "false",
        on: { click: function () { EW.level = lv.id; EW.msg = ""; paint(); } }
      }, [
        el("b", { class: "ew-level-label", text: lv.label }),
        el("span", { class: "ew-level-ko", text: lv.ko + " · " + lv.desc })
      ]));
    });
    wrap.appendChild(lvTabs);

    var list = el("div", { class: "ew-story-list", id: "ewStoryList" });
    storiesForLevel(EW.level).forEach(function (s) {
      var read = st ? st.isRead(s.id) : false;
      var saved = st ? st.storyWordCount(s.id) : 0;
      list.appendChild(el("button", {
        class: "ew-story-card ew-tint-" + levelById(s.level).tint + (read ? " is-read" : ""),
        type: "button", id: "ewStory-" + s.id,
        on: { click: function () { openStory(s.id); } }
      }, [
        el("span", { class: "ew-story-emoji", text: s.emoji }),
        el("span", { class: "ew-story-copy" }, [
          el("span", { class: "ew-story-kicker", text: s.level + " · " + s.minutes + "분 · " + storyWordCount(s) + "단어" + (saved ? " · 담은 단어 " + saved : "") }),
          el("b", { class: "ew-story-title", text: s.title }),
          el("span", { class: "ew-story-ko", text: s.ko }),
          el("span", { class: "ew-story-blurb", text: s.blurb })
        ]),
        el("span", { class: "ew-story-state", text: read ? "✓ 읽음" : "읽기 ›" })
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }

  function viewStory() {
    var story = storyById(EW.storyId);
    var st = store();
    var wrap = el("div", { class: "ew-view ew-view-story" });
    wrap.appendChild(headBar(story.title, story.ko + " · " + story.level + " · " + story.minutes + "분", "ewStoryBack", "스토리 목록", function () { EW.storyId = null; EW.selected = null; EW.msg = ""; paint(); scrollTop(); }));

    var read = st ? st.isRead(story.id) : false;
    var head = el("div", { class: "ew-story-head" }, [
      el("span", { class: "ew-story-head-emoji", text: story.emoji }),
      el("div", { class: "ew-story-head-copy" }, [
        el("p", { class: "ew-story-head-kicker", text: story.level.toUpperCase() + " · " + story.minutes + " MIN" }),
        el("h1", { class: "ew-story-head-title", id: "ewStoryTitle", text: story.title }),
        el("p", { class: "ew-story-head-ko", text: story.ko + " — " + story.blurb })
      ])
    ]);
    wrap.appendChild(head);
    wrap.appendChild(el("p", { class: "ew-tap-hint", text: "👉 단어를 탭해 보세요. 뜻·품사·발음을 바로 보여 줘요." }));

    var body = el("div", { class: "ew-story-body", id: "ewStoryBody" });
    story.paragraphs.forEach(function (para, pi) {
      var p = el("p", { class: "ew-para", id: "ewPara-" + pi });
      var parts = String(para).split(/([A-Za-z']+)/);
      var wi = 0;
      parts.forEach(function (part) {
        if (/^[A-Za-z']+$/.test(part)) {
          var key = normWord(part);
          var entry = lookupWord(part);
          var savedWord = st && st.hasWord(key);
          var classes = "ew-word" + (entry ? "" : " is-plain") + (savedWord ? " is-saved" : "") +
            (EW.selected && EW.selected.key === key ? " is-active" : "");
          p.appendChild(el("button", {
            class: classes, type: "button", id: "ewWord-" + pi + "-" + wi,
            "data-word": key, "aria-label": part + (entry ? " — " + entry.ko : ""),
            text: part,
            on: { click: function () { tapWord(key, pi, wi); } }
          }));
          wi += 1;
        } else if (part) {
          p.appendChild(global.document.createTextNode(part));
        }
      });
      body.appendChild(p);
    });
    wrap.appendChild(body);

    if (EW.selected) {
      var sel = EW.selected;
      var savedNow = st && st.hasWord(sel.key);
      var pop = el("div", { class: "ew-popover", id: "ewPopover", role: "dialog", "aria-label": sel.word + " 뜻" }, [
        el("div", { class: "ew-pop-head" }, [
          el("div", { class: "ew-pop-wordwrap" }, [
            el("b", { class: "ew-pop-word", id: "ewPopWord", text: sel.word }),
            el("span", { class: "ew-pop-pos", id: "ewPopPos", text: sel.pos }),
            sel.ipa ? el("span", { class: "ew-pop-ipa", id: "ewPopIpa", text: sel.ipa }) : null
          ]),
          el("button", { class: "ew-pop-close", type: "button", id: "ewPopClose", "aria-label": "팝오버 닫기", on: { click: function () { EW.selected = null; paint(); } } }, ["✕"])
        ]),
        el("p", { class: "ew-pop-ko", id: "ewPopKo", text: sel.ko }),
        el("p", { class: "ew-pop-sentence", id: "ewPopSentence", text: "“" + sel.sentence + "”" }),
        el("div", { class: "ew-pop-actions" }, [
          el("button", { class: "ew-pop-speak", type: "button", id: "ewPopSpeak", on: { click: function () { speak(sel.word, 0.9); } } }, ["🔊 발음 듣기"]),
          el("button", {
            class: "ew-pop-add" + (savedNow ? " is-saved" : ""), type: "button", id: "ewPopAdd",
            on: { click: function () { addSelectedToWordbook(); } }
          }, [savedNow ? "✓ 내 단어장에 있음" : "＋ 내 단어장에 담기"])
        ])
      ]);
      wrap.appendChild(pop);
    }

    wrap.appendChild(el("div", { class: "ew-story-actions" }, [
      el("button", {
        class: "ew-btn ew-btn-green" + (read ? " is-done" : ""), type: "button", id: "ewReadDone",
        on: { click: function () { finishReading(); } }
      }, [read ? "✓ 다 읽었어요" : "✅ 다 읽었어요 (+10 XP)"]),
      el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewStoryWordbook", on: { click: openWordbook } }, ["🗂 내 단어장 보기 (" + (st ? st.wordbookCount() : 0) + ")"])
    ]));
    if (EW.msg) wrap.appendChild(el("p", { class: "ew-msg", id: "ewMsg", text: EW.msg }));
    return wrap;
  }

  function tapWord(key, pi, wi) {
    var story = storyById(EW.storyId);
    var entry = lookupWord(key) || { key: key, word: key, pos: "—", ko: "사전에 없는 단어예요. 발음만 들어 보세요.", ipa: "" };
    var sentence = "";
    if (story && story.paragraphs[pi]) {
      var p = story.paragraphs[pi];
      var words = p.match(/[^.!?:]+[.!?:]?/g) || [p];
      sentence = words[0] || p;
      for (var i = 0; i < words.length; i++) {
        if (new RegExp("(^|[^A-Za-z])" + key + "([^A-Za-z]|$)", "i").test(words[i])) { sentence = words[i].trim(); break; }
      }
    }
    EW.selected = {
      key: key, word: key, pos: entry.pos, ko: entry.ko, ipa: entry.ipa || "",
      sentence: sentence, pi: pi, wi: wi
    };
    EW.msg = "";
    var st = store();
    if (st) st.markTap(key, EW.storyId);
    paint();
  }

  function addSelectedToWordbook() {
    if (!EW.selected) return;
    var st = store();
    if (!st) return;
    var sel = EW.selected;
    if (st.hasWord(sel.key)) {
      EW.msg = "이미 내 단어장에 있어요 · 복습할 때 다시 만나요";
      paint();
      return;
    }
    st.addWord({
      key: sel.key, word: sel.word, pos: sel.pos, ko: sel.ko, ipa: sel.ipa,
      sentence: sel.sentence, storyId: EW.storyId
    });
    EW.msg = "＋ '" + sel.word + "'를 내 단어장에 담았어요";
    toast("내 단어장에 담았어요");
    paint();
  }

  function finishReading() {
    var story = storyById(EW.storyId);
    var st = store();
    if (!story || !st) return;
    var r = st.markRead(story.id);
    if (r && r.first) { addXp(10); EW.msg = "✅ 다 읽었어요! 읽은 스토리 " + r.readCount + " / " + STORIES.length + " · +10 XP"; if (EW.deps && EW.deps.confetti) { try { EW.deps.confetti(); } catch (e) { /* noop */ } } }
    else EW.msg = "이미 읽은 스토리예요 · 단어를 더 탭해 단어장에 담아 보세요";
    paint();
  }

  /* ---------- 2) 게임 허브 ---------- */
  function viewGames() {
    var st = store();
    var wrap = el("div", { class: "ew-view ew-view-games" });
    wrap.appendChild(headBar("🧩 두뇌 어휘 게임", "Wordcraft 글자 조합 · Memento 카드 짝 맞추기", "ewGamesBack", "EWA 허브", goHubView));
    var wcBest = st ? st.wordcraftBest() : 0;
    var memEasy = st ? st.mementoBest("easy") : { moves: 0, seconds: 0 };
    var memHard = st ? st.mementoBest("hard") : { moves: 0, seconds: 0 };
    var grid = el("div", { class: "ew-hub-grid" });
    grid.appendChild(el("button", { class: "ew-hub-card ew-tint-blue", type: "button", id: "ewGoWordcraft", on: { click: openWordcraft } }, [
      el("span", { class: "ew-hub-emoji", text: "🔤" }),
      el("span", { class: "ew-hub-copy" }, [
        el("b", { class: "ew-hub-title", text: "Wordcraft — 글자 조합" }),
        el("span", { class: "ew-hub-sub", text: "단어 " + WORDCRAFT_WORDS.length + "개 · 최고 " + wcBest + "점" }),
        el("span", { class: "ew-hub-tags" }, [el("i", { text: "힌트" }), el("i", { text: "TTS" }), el("i", { text: "점수 저장" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "ew-hub-card ew-tint-purple", type: "button", id: "ewGoMementoEasy", on: { click: function () { openMemento("easy"); } } }, [
      el("span", { class: "ew-hub-emoji", text: "🃏" }),
      el("span", { class: "ew-hub-copy" }, [
        el("b", { class: "ew-hub-title", text: "Memento — 쉬움 (4쌍)" }),
        el("span", { class: "ew-hub-sub", text: memEasy.moves ? "최고 " + memEasy.moves + "번 · " + memEasy.seconds + "초" : "아직 기록이 없어요" }),
        el("span", { class: "ew-hub-tags" }, [el("i", { text: "8장" }), el("i", { text: "시도·시간 기록" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "ew-hub-card ew-tint-orange", type: "button", id: "ewGoMementoHard", on: { click: function () { openMemento("hard"); } } }, [
      el("span", { class: "ew-hub-emoji", text: "🎴" }),
      el("span", { class: "ew-hub-copy" }, [
        el("b", { class: "ew-hub-title", text: "Memento — 어려움 (6쌍)" }),
        el("span", { class: "ew-hub-sub", text: memHard.moves ? "최고 " + memHard.moves + "번 · " + memHard.seconds + "초" : "아직 기록이 없어요" }),
        el("span", { class: "ew-hub-tags" }, [el("i", { text: "12장" }), el("i", { text: "난이도 2단계" })])
      ])
    ]));
    wrap.appendChild(grid);
    return wrap;
  }

  /* ---------- 2-a) Wordcraft ---------- */
  function curWordcraft() {
    return WORDCRAFT_WORDS[EW.wc.idx % WORDCRAFT_WORDS.length];
  }
  function wcTiles() {
    return wordcraftTiles(curWordcraft().w, EW.wc.idx);
  }
  function wcAnswer() {
    return EW.wc.placed.map(function (i) { return wcTiles()[i]; }).join("");
  }
  function wcClickTile(i) {
    if (EW.wc.solved) return;
    if (EW.wc.placed.indexOf(i) >= 0) return;
    EW.wc.placed.push(i);
    var target = curWordcraft().w;
    if (EW.wc.placed.length === target.length) {
      var guess = wcAnswer();
      if (guess === target) {
        var gain = Math.max(10, 100 - EW.wc.hints * 25);
        EW.wc.score += gain;
        EW.wc.solved = true;
        var st = store();
        var best = st ? st.wordcraftRecord(EW.wc.score) : { best: EW.wc.score };
        EW.wc.msg = "🎉 정답! '" + target + "' +" + gain + "점 · 최고 " + best.best + "점";
        speak(target, 0.9);
        if (EW.deps && EW.deps.confetti) { try { EW.deps.confetti(); } catch (e) { /* noop */ } }
      } else {
        EW.wc.msg = "아쉬워요! '" + guess + "' — 철자를 다시 확인해 보세요. 지우고 다시 도전!";
      }
    } else {
      EW.wc.msg = "";
    }
    paint();
  }
  function wcUndo() {
    if (EW.wc.solved) return;
    EW.wc.placed.pop();
    EW.wc.msg = "";
    paint();
  }
  function wcClear() {
    if (EW.wc.solved) return;
    EW.wc.placed = []; EW.wc.msg = "";
    paint();
  }
  function wcHint() {
    if (EW.wc.solved) return;
    var target = curWordcraft().w;
    var pos = EW.wc.placed.length;
    if (pos >= target.length) return;
    var need = target.charAt(pos);
    var tiles = wcTiles();
    for (var i = 0; i < tiles.length; i++) {
      if (tiles[i] === need && EW.wc.placed.indexOf(i) < 0) {
        EW.wc.placed.push(i);
        EW.wc.hints += 1;
        break;
      }
    }
    EW.wc.msg = "💡 힌트: " + EW.wc.placed.length + "번째 글자는 '" + need + "' (-25점)";
    if (EW.wc.placed.length === target.length) {
      var guess = wcAnswer();
      if (guess === target) {
        var gain = Math.max(10, 100 - EW.wc.hints * 25);
        EW.wc.score += gain; EW.wc.solved = true;
        var st = store();
        var best = st ? st.wordcraftRecord(EW.wc.score) : { best: EW.wc.score };
        EW.wc.msg = "🎉 정답! '" + target + "' +" + gain + "점 · 최고 " + best.best + "점";
        speak(target, 0.9);
      }
    }
    paint();
  }
  function wcNext() {
    EW.wc.idx = (EW.wc.idx + 1) % EW.wcOrder.length;
    EW.wc.placed = []; EW.wc.hints = 0; EW.wc.solved = false; EW.wc.msg = "";
    paint(); scrollTop();
  }
  function wcRestart() {
    EW.wc = { idx: 0, placed: [], hints: 0, score: 0, solved: false, msg: "" };
    paint(); scrollTop();
  }
  function viewWordcraft() {
    var w = curWordcraft();
    var tiles = wcTiles();
    var st = store();
    var wrap = el("div", { class: "ew-view ew-view-wordcraft" });
    wrap.appendChild(headBar("🔤 Wordcraft", "뜻에 맞는 단어를 알파벳 타일로 조립해요", "ewWcBack", "게임", function () { openGames(); }));

    wrap.appendChild(el("div", { class: "ew-wc-stats" }, [
      el("span", { class: "ew-wc-stat" }, [el("i", { text: "점수" }), el("b", { id: "ewWcScore", text: String(EW.wc.score) })]),
      el("span", { class: "ew-wc-stat" }, [el("i", { text: "최고" }), el("b", { id: "ewWcBest", text: String(st ? st.wordcraftBest() : 0) })]),
      el("span", { class: "ew-wc-stat" }, [el("i", { text: "문제" }), el("b", { id: "ewWcRound", text: (EW.wc.idx % WORDCRAFT_WORDS.length + 1) + " / " + WORDCRAFT_WORDS.length })])
    ]));

    var card = el("section", { class: "ew-wc-card", id: "ewWcCard" });
    card.appendChild(el("p", { class: "ew-wc-kicker", text: "뜻을 보고 단어를 완성하세요" }));
    card.appendChild(el("h2", { class: "ew-wc-clue", id: "ewWcClue", text: w.ko }));
    card.appendChild(el("p", { class: "ew-wc-hint", id: "ewWcHintText", text: "힌트: " + w.hint + " · " + w.w.length + "글자" }));

    var slots = el("div", { class: "ew-wc-slots", id: "ewWcSlots" });
    for (var s = 0; s < w.w.length; s++) {
      var letter = EW.wc.placed[s] !== undefined ? tiles[EW.wc.placed[s]] : "";
      slots.appendChild(el("span", {
        class: "ew-wc-slot" + (letter ? " is-filled" : "") + (EW.wc.solved ? " is-solved" : ""),
        id: "ewWcSlot-" + s, text: letter || "·"
      }));
    }
    card.appendChild(slots);

    var tileRow = el("div", { class: "ew-wc-tiles", id: "ewWcTiles" });
    tiles.forEach(function (ch, i) {
      var used = EW.wc.placed.indexOf(i) >= 0;
      tileRow.appendChild(el("button", {
        class: "ew-wc-tile" + (used ? " is-used" : ""), type: "button", id: "ewWcTile-" + i,
        "data-letter": ch, disabled: used || EW.wc.solved,
        on: { click: function () { wcClickTile(i); } }, text: ch
      }));
    });
    card.appendChild(tileRow);

    card.appendChild(el("div", { class: "ew-wc-actions" }, [
      el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewWcHint", disabled: EW.wc.solved, on: { click: wcHint } }, ["💡 힌트"]),
      el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewWcListen", on: { click: function () { speak(w.w, 0.9); } } }, ["🔊 듣기"]),
      el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewWcUndo", disabled: EW.wc.solved || !EW.wc.placed.length, on: { click: wcUndo } }, ["↩ 한 글자"]),
      el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewWcClear", disabled: EW.wc.solved || !EW.wc.placed.length, on: { click: wcClear } }, ["지우기"])
    ]));
    if (EW.wc.msg) card.appendChild(el("p", { class: "ew-wc-msg" + (EW.wc.solved ? " is-good" : ""), id: "ewWcMsg", text: EW.wc.msg }));
    if (EW.wc.solved) {
      card.appendChild(el("div", { class: "ew-wc-done", id: "ewWcDone" }, [
        el("b", { text: "✅ '" + w.w + "' 완성! " + w.ko }),
        el("button", { class: "ew-btn ew-btn-blue", type: "button", id: "ewWcNext", on: { click: wcNext } }, ["다음 단어 ›"])
      ]));
    }
    wrap.appendChild(card);
    wrap.appendChild(el("div", { class: "ew-wc-foot" }, [
      el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewWcRestart", on: { click: wcRestart } }, ["처음부터 다시 · 점수 0"])
    ]));
    return wrap;
  }

  /* ---------- 2-b) Memento ---------- */
  function clearMemTimer() {
    if (EW.mem.timer) { try { global.clearInterval(EW.mem.timer); } catch (e) { /* noop */ } EW.mem.timer = null; }
  }
  function startMemento(level) {
    clearMemTimer();
    var lv = MEMENTO_LEVELS[level] ? MEMENTO_LEVELS[level] : MEMENTO_LEVELS.easy;
    EW.mem = { level: lv.id, deck: mementoDeck(lv.id), open: [], matched: {}, moves: 0, startAt: 0, elapsed: 0, done: false, timer: null, msg: "", result: null };
    EW.mem.startAt = Date.now();
    if (global.setInterval) {
      EW.mem.timer = global.setInterval(function () {
        if (EW.mem.done || !EW.mem.startAt) return;
        EW.mem.elapsed = Math.max(0, Math.floor((Date.now() - EW.mem.startAt) / 1000));
        try {
          var t = global.document.getElementById ? global.document.getElementById("ewMemTime") : null;
          if (t) t.textContent = EW.mem.elapsed + "초";
        } catch (e) { /* noop */ }
      }, 1000);
    }
  }
  function memFlip(i) {
    var m = EW.mem;
    if (m.done) return;
    if (m.matched[i]) return;
    if (m.open.indexOf(i) >= 0) return;
    if (m.open.length >= 2) return;
    m.open.push(i);
    if (m.open.length === 2) {
      m.moves += 1;
      var a = m.deck[m.open[0]], b = m.deck[m.open[1]];
      if (a.pair === b.pair) {
        m.matched[m.open[0]] = true; m.matched[m.open[1]] = true;
        m.open = [];
        m.msg = "짝! " + MEMENTO_WORDS[a.pair].en + " = " + MEMENTO_WORDS[a.pair].ko;
        speak(MEMENTO_WORDS[a.pair].en, 0.9);
        if (Object.keys(m.matched).length === m.deck.length) finishMemento();
      } else {
        m.msg = "다시 기억해 보세요 · 시도 " + m.moves + "번";
        var pairIdx = m.open.slice();
        if (global.setTimeout) global.setTimeout(function () {
          if (EW.mem !== m) return;
          if (EW.mem.open.length === 2 && EW.mem.open[0] === pairIdx[0] && EW.mem.open[1] === pairIdx[1]) {
            EW.mem.open = [];
            if (EW.view === "memento") paint();
          }
        }, 650);
      }
    }
    paint();
  }
  function finishMemento() {
    var m = EW.mem;
    m.done = true;
    m.elapsed = Math.max(1, Math.floor((Date.now() - m.startAt) / 1000));
    clearMemTimer();
    var st = store();
    var rec = st ? st.mementoRecord(m.level, m.moves, m.elapsed) : { bestMoves: m.moves, bestSeconds: m.elapsed, newBest: true };
    m.result = rec;
    m.msg = "🎉 완성! 시도 " + m.moves + "번 · " + m.elapsed + "초";
    if (EW.deps && EW.deps.confetti) { try { EW.deps.confetti(); } catch (e) { /* noop */ } }
  }
  function viewMemento() {
    var m = EW.mem;
    var st = store();
    var lv = MEMENTO_LEVELS[m.level] || MEMENTO_LEVELS.easy;
    var best = st ? st.mementoBest(lv.id) : { moves: 0, seconds: 0 };
    var wrap = el("div", { class: "ew-view ew-view-memento" });
    wrap.appendChild(headBar("🃏 Memento", "영어 단어 ↔ 한국어 뜻 카드를 짝지어 뒤집어요", "ewMemBack", "게임", function () { clearMemTimer(); openGames(); }));

    wrap.appendChild(el("div", { class: "ew-mem-levels", role: "tablist" }, [
      el("button", { class: "ew-mem-level" + (lv.id === "easy" ? " is-active" : ""), type: "button", id: "ewMemStart-easy", on: { click: function () { openMemento("easy"); } } }, ["쉬움 · 4쌍"]),
      el("button", { class: "ew-mem-level" + (lv.id === "hard" ? " is-active" : ""), type: "button", id: "ewMemStart-hard", on: { click: function () { openMemento("hard"); } } }, ["어려움 · 6쌍"])
    ]));
    wrap.appendChild(el("div", { class: "ew-mem-stats" }, [
      el("span", { class: "ew-mem-stat" }, [el("i", { text: "시도" }), el("b", { id: "ewMemMoves", text: m.moves + "번" })]),
      el("span", { class: "ew-mem-stat" }, [el("i", { text: "시간" }), el("b", { id: "ewMemTime", text: m.elapsed + "초" })]),
      el("span", { class: "ew-mem-stat" }, [el("i", { text: "최고 기록" }), el("b", { id: "ewMemBest", text: best.moves ? best.moves + "번 · " + best.seconds + "초" : "—" })])
    ]));

    var grid = el("div", { class: "ew-mem-grid is-" + lv.id, id: "ewMemGrid" });
    m.deck.forEach(function (card, i) {
      var openNow = m.open.indexOf(i) >= 0 || m.matched[i];
      var face = openNow ? card.text : "?";
      grid.appendChild(el("button", {
        class: "ew-mem-card" + (openNow ? " is-open" : "") + (m.matched[i] ? " is-matched" : "") + (card.kind === "ko" ? " is-ko" : " is-en"),
        type: "button", id: "ewMemCard-" + i, "data-pair": card.pair, "data-kind": card.kind,
        "aria-label": openNow ? card.text : "뒤집힌 카드 " + (i + 1),
        on: { click: function () { memFlip(i); } }, text: face
      }));
    });
    wrap.appendChild(grid);

    if (m.msg) wrap.appendChild(el("p", { class: "ew-msg" + (m.done ? " is-good" : ""), id: "ewMemMsg", text: m.msg }));
    if (m.done) {
      var res = m.result || {};
      wrap.appendChild(el("div", { class: "ew-mem-done", id: "ewMemDone" }, [
        el("b", { class: "ew-mem-done-title", text: "🎉 모든 짝을 맞췄어요!" }),
        el("p", { class: "ew-mem-done-sub", id: "ewMemDoneSub", text: "시도 " + m.moves + "번 · " + m.elapsed + "초" + (res.newBest ? " · 🏆 새 최고 기록!" : "") }),
        el("div", { class: "ew-mem-done-actions" }, [
          el("button", { class: "ew-btn ew-btn-blue", type: "button", id: "ewMemRestart", on: { click: function () { openMemento(lv.id); } } }, ["다시 도전"]),
          el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewMemOther", on: { click: function () { openMemento(lv.id === "easy" ? "hard" : "easy"); } } }, [lv.id === "easy" ? "어려움 도전 ›" : "쉬움으로 ›"])
        ])
      ]));
    } else {
      wrap.appendChild(el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewMemRestart", on: { click: function () { openMemento(lv.id); } } }, ["🔄 카드 다시 섞기"]));
    }
    return wrap;
  }

  /* ---------- 3) 시네마 ---------- */
  function viewCinema() {
    var st = store();
    var wrap = el("div", { class: "ew-view ew-view-cinema" });
    wrap.appendChild(headBar("🎬 시네마 상황 대사 클립", "영화·미드식 구어체 2인 대화 " + CINEMA_SETS.length + "세트 · 직접 쓴 자체 제작", "ewCinBack", "EWA 허브", goHubView));
    var list = el("div", { class: "ew-cin-list", id: "ewCinList" });
    CINEMA_SETS.forEach(function (s) {
      var rec = st ? st.cinema(s.id) : null;
      var done = rec && rec.done;
      list.appendChild(el("button", {
        class: "ew-cin-card" + (done ? " is-done" : ""), type: "button", id: "ewCinSet-" + s.id,
        on: { click: function () { openCinemaSet(s.id); } }
      }, [
        el("span", { class: "ew-cin-emoji", text: s.emoji }),
        el("span", { class: "ew-cin-copy" }, [
          el("span", { class: "ew-cin-kicker", text: s.level + " · 대사 " + s.lines.length + "줄 · 빈칸 " + s.quiz.length + "문항" }),
          el("b", { class: "ew-cin-title", text: s.title }),
          el("span", { class: "ew-cin-ko", text: s.ko + " — " + s.blurb })
        ]),
        el("span", { class: "ew-cin-state", text: done ? "✓ 완료" : "보기 ›" })
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }
  function viewCinemaSet() {
    var s = cinemaById(EW.cin.setId);
    if (!s) return viewCinema();
    var st = store();
    var rec = st ? st.cinema(s.id) : null;
    var wrap = el("div", { class: "ew-view ew-view-cinema-set" });
    wrap.appendChild(headBar(s.emoji + " " + s.title, s.ko + " · " + s.level + " · 대사 " + s.lines.length + "줄", "ewCinSetBack", "시네마 목록", function () { openCinema(); }));

    var toggles = el("div", { class: "ew-cin-toolbar" }, [
      el("button", { class: "ew-cin-tool" + (EW.cin.subs ? " is-on" : ""), type: "button", id: "ewCinSubToggle", "aria-pressed": EW.cin.subs ? "true" : "false", on: { click: function () { EW.cin.subs = !EW.cin.subs; paint(); } } }, [EW.cin.subs ? "자막 숨기기" : "자막 보기"]),
      el("button", { class: "ew-cin-tool", type: "button", id: "ewCinPlayAll", on: { click: function () { playCinemaAll(s); } } }, ["▶ 전체 듣기"]),
      el("button", { class: "ew-cin-tool", type: "button", id: "ewCinShadowAll", on: { click: function () { shadowAll(s); } } }, ["🎙 따라 말하기 전체 체크"])
    ]);
    wrap.appendChild(toggles);

    var stage = el("section", { class: "ew-cin-stage", id: "ewCinStage" });
    s.lines.forEach(function (ln, i) {
      var isA = ln.who === "A";
      var shadowed = rec && rec.shadow && rec.shadow[String(i)];
      stage.appendChild(el("div", { class: "ew-cin-line" + (isA ? " is-a" : " is-b") }, [
        el("span", { class: "ew-cin-who", text: ln.who }),
        el("div", { class: "ew-cin-bubble" }, [
          el("div", { class: "ew-cin-en-row" }, [
            el("b", { class: "ew-cin-en", id: "ewCinEn-" + i, text: ln.en }),
            el("button", { class: "ew-cin-listen", type: "button", id: "ewCinListen-" + i, "aria-label": "듣기", on: { click: function () { speak(ln.en, 0.95); } } }, ["🔊"])
          ]),
          EW.cin.subs ? el("span", { class: "ew-cin-ko", id: "ewCinKo-" + i, text: ln.ko }) : null,
          el("button", {
            class: "ew-cin-shadow" + (shadowed ? " is-on" : ""), type: "button", id: "ewCinShadow-" + i,
            "aria-pressed": shadowed ? "true" : "false",
            on: { click: function () { toggleCinShadow(s.id, i); } }
          }, [shadowed ? "✓ 따라 말하기 완료" : "🎙 따라 말하기 체크"])
        ])
      ]));
    });
    wrap.appendChild(stage);

    var exprs = el("div", { class: "ew-cin-exprs" });
    s.expressions.forEach(function (x) {
      exprs.appendChild(el("div", { class: "ew-cin-expr" }, [
        el("b", { text: "💡 " + x.expr }),
        el("span", { text: x.ko }),
        el("button", { class: "ew-cin-listen", type: "button", on: { click: function () { speak(x.expr, 0.95); } } }, ["🔊"])
      ]));
    });
    wrap.appendChild(exprs);

    var quizBox = el("section", { class: "ew-cin-quiz", id: "ewCinQuiz" });
    quizBox.appendChild(el("h3", { class: "ew-cin-quiz-title", text: "✏️ 핵심 표현 빈칸 퀴즈" }));
    s.quiz.forEach(function (q, qi) {
      var fb = EW.cin.feedback[qi];
      var ans = EW.cin.answers[String(qi)];
      var qEl = el("div", { class: "ew-cin-q", id: "ewCinQ-" + qi }, [
        el("p", { class: "ew-cin-q-prompt", text: q.prompt })
      ]);
      var opts = el("div", { class: "ew-cin-opts" });
      q.options.forEach(function (opt, oi) {
        var cls = "ew-cin-opt";
        if (fb) {
          if (oi === q.answer) cls += " is-right";
          else if (String(ans) === String(oi)) cls += " is-wrong";
        }
        opts.appendChild(el("button", {
          class: cls, type: "button", id: "ewCinOpt-" + qi + "-" + oi,
          on: { click: function () { answerCinema(s.id, qi, oi); } }, text: opt
        }));
      });
      qEl.appendChild(opts);
      if (fb) {
        qEl.appendChild(el("p", { class: "ew-cin-fb" + (fb === "ok" ? " is-good" : " is-no"), id: "ewCinFb-" + qi, text: fb === "ok" ? "✅ 정답! " + q.expr : "❌ 다시: " + q.expr }));
      }
      quizBox.appendChild(qEl);
    });
    wrap.appendChild(quizBox);

    if (rec && rec.done) {
      wrap.appendChild(el("p", { class: "ew-cin-done-note", id: "ewCinDone", text: "🏁 이 세트를 모두 마쳤어요 · 빈칸 " + s.quiz.length + "문항 · 따라 말하기 " + s.lines.length + "줄" }));
    }
    if (EW.cin.msg) wrap.appendChild(el("p", { class: "ew-msg", id: "ewCinMsg", text: EW.cin.msg }));
    return wrap;
  }
  function playCinemaAll(s) {
    stopAudio();
    s.lines.forEach(function (ln, i) {
      if (global.setTimeout) global.setTimeout(function () { if (EW.view === "cinemaSet" && EW.cin.setId === s.id) speak(ln.en, 0.95); }, i * 1800);
    });
  }
  function toggleCinShadow(setId, i) {
    var st = store();
    if (!st) return;
    st.cinemaShadow(setId, i);
    paint();
  }
  function shadowAll(s) {
    var st = store();
    if (!st) return;
    for (var i = 0; i < s.lines.length; i++) st.cinemaShadow(s.id, i);
    EW.cin.msg = "모든 대사를 따라 말하기 완료로 체크했어요";
    paint();
  }
  function answerCinema(setId, qi, oi) {
    var s = cinemaById(setId);
    if (!s) return;
    var q = s.quiz[qi];
    var ok = oi === q.answer;
    EW.cin.answers[String(qi)] = oi;
    EW.cin.feedback[qi] = ok ? "ok" : "no";
    var st = store();
    if (st) {
      var rec = st.cinemaAnswer(setId, qi, ok, s.quiz.length);
      if (ok) speak(q.expr, 0.95);
      if (rec && rec.done) {
        EW.cin.msg = "🏁 이 세트를 모두 마쳤어요!";
        addXp(10);
      }
    }
    paint();
  }

  /* ---------- 4) 단어장 (SRS) ---------- */
  function wbNextKey() {
    var st = store();
    if (!st) return null;
    var words = st.wordList();
    if (!words.length) return null;
    var sorted = words.slice().sort(function (a, b) {
      if ((a.box || 0) !== (b.box || 0)) return (a.box || 0) - (b.box || 0);
      var la = a.last || "", lb = b.last || "";
      if (la < lb) return -1; if (la > lb) return 1;
      return String(a.key).localeCompare(String(b.key));
    });
    return sorted[0].key;
  }
  function startWbReview() {
    var st = store();
    if (!st || !st.wordbookCount()) { EW.wb.msg = "아직 담은 단어가 없어요. 스토리에서 단어를 탭해 담아 보세요."; paint(); return; }
    EW.wb.reviewing = true; EW.wb.key = wbNextKey(); EW.wb.revealed = false; EW.wb.msg = "";
    EW.wb.total = st.wordbookCount(); EW.wb.done = 0;
    paint(); scrollTop();
  }
  function wbAnswer(ok) {
    var st = store();
    if (!st || !EW.wb.key) return;
    if (ok) {
      st.reviewWord(EW.wb.key, true);
      EW.wb.done += 1;
      var next = wbNextKey();
      if (!next || EW.wb.done >= EW.wb.total) {
        EW.wb.reviewing = false; EW.wb.key = null; EW.wb.revealed = false;
        EW.wb.msg = "🎉 오늘 복습 " + EW.wb.done + "개 완료!";
        if (EW.wb.done > 0) addXp(5);
      } else {
        EW.wb.key = next; EW.wb.revealed = false;
      }
    } else {
      st.reviewWord(EW.wb.key, false);
      EW.wb.revealed = false;
      EW.wb.msg = "괜찮아요! 다시 한 번 기억해 봐요 · 박스 0으로 내려갔어요";
    }
    paint();
  }
  function viewWordbook() {
    var st = store();
    var words = st ? st.wordList() : [];
    var wrap = el("div", { class: "ew-view ew-view-wordbook" });
    wrap.appendChild(headBar("🗂 내 단어장 · SRS 복습", "담은 단어 " + words.length + "개 · 박스 0→3 단계 반복", "ewWbBack", "EWA 허브", goHubView));

    if (EW.wb.reviewing && EW.wb.key) {
      var w = st.word(EW.wb.key);
      var card = el("section", { class: "ew-wb-card", id: "ewWbCard" }, [
        el("p", { class: "ew-wb-kicker", text: "복습 " + (EW.wb.done + 1) + " / " + EW.wb.total + " · 박스 " + ((w && w.box) || 0) }),
        el("b", { class: "ew-wb-word", id: "ewWbWord", text: w ? w.word : "" }),
        el("div", { class: "ew-wb-actions" }, [
          el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewWbSpeak", on: { click: function () { if (w) speak(w.word, 0.9); } } }, ["🔊 발음"]),
          el("button", { class: "ew-btn ew-btn-blue", type: "button", id: "ewWbReveal", on: { click: function () { EW.wb.revealed = true; paint(); } } }, ["뜻 보기"])
        ])
      ]);
      if (EW.wb.revealed && w) {
        card.appendChild(el("div", { class: "ew-wb-answer", id: "ewWbAnswer" }, [
          el("p", { class: "ew-wb-ko", text: (w.pos ? "[" + w.pos + "] " : "") + w.ko }),
          w.ipa ? el("p", { class: "ew-wb-ipa", text: w.ipa }) : null,
          w.sentence ? el("p", { class: "ew-wb-sentence", text: "“" + w.sentence + "”" }) : null,
          el("div", { class: "ew-wb-rate" }, [
            el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewWbAgain", on: { click: function () { wbAnswer(false); } } }, ["😥 몰랐어요"]),
            el("button", { class: "ew-btn ew-btn-green", type: "button", id: "ewWbKnow", on: { click: function () { wbAnswer(true); } } }, ["😎 알았어요"])
          ])
        ]));
      }
      wrap.appendChild(card);
    } else {
      if (EW.wb.msg) wrap.appendChild(el("p", { class: "ew-msg is-good", id: "ewWbMsg", text: EW.wb.msg }));
      wrap.appendChild(el("div", { class: "ew-wb-toolbar" }, [
        el("button", { class: "ew-btn ew-btn-green", type: "button", id: "ewWbStart", disabled: !words.length, on: { click: startWbReview } }, ["🔁 SRS 복습 시작 (" + words.length + ")"]),
        el("button", { class: "ew-btn ew-btn-ghost", type: "button", id: "ewWbGoReader", on: { click: openReader } }, ["📖 스토리에서 더 담기"])
      ]));
      if (!words.length) {
        wrap.appendChild(el("p", { class: "ew-empty", id: "ewWbEmpty", text: "아직 담은 단어가 없어요. 스토리를 읽다가 모르는 단어를 탭하고 [＋ 내 단어장에 담기]를 눌러 보세요." }));
      } else {
        var list = el("div", { class: "ew-wb-list", id: "ewWbList" });
        words.forEach(function (w) {
          list.appendChild(el("div", { class: "ew-wb-item", id: "ewWbItem-" + w.key }, [
            el("div", { class: "ew-wb-item-main" }, [
              el("b", { class: "ew-wb-item-word", text: w.word }),
              el("span", { class: "ew-wb-item-ko", text: (w.pos ? "[" + w.pos + "] " : "") + w.ko }),
              w.sentence ? el("i", { class: "ew-wb-item-ex", text: w.sentence }) : null
            ]),
            el("span", { class: "ew-wb-box", text: "박스 " + (w.box || 0) + " · " + (w.reviews || 0) + "회" }),
            el("button", { class: "ew-wb-speak", type: "button", "aria-label": "발음 듣기", on: { click: function () { speak(w.word, 0.9); } } }, ["🔊"]),
            el("button", { class: "ew-wb-del", type: "button", id: "ewWbDel-" + w.key, "aria-label": "삭제", on: { click: function () { st.removeWord(w.key); paint(); } } }, ["✕"])
          ]));
        });
        wrap.appendChild(list);
      }
    }
    if (EW.wb.msg && EW.wb.reviewing) wrap.appendChild(el("p", { class: "ew-msg", id: "ewWbMsg", text: EW.wb.msg }));
    return wrap;
  }

  /* ---------- 공개 API ---------- */
  function mount(container, deps) {
    if (deps) EW.deps = deps;
    EW.root = container;
    paint();
  }
  function reset() {
    stopAudio(); clearMemTimer();
    EW.view = "hub"; EW.storyId = null; EW.selected = null; EW.msg = "";
    EW.wc = { idx: 0, placed: [], hints: 0, score: 0, solved: false, msg: "" };
    EW.mem = { level: "easy", deck: [], open: [], matched: {}, moves: 0, startAt: 0, elapsed: 0, done: false, timer: null, msg: "", result: null };
    EW.cin = { setId: null, subs: true, msg: "", feedback: {}, answers: {} };
    EW.wb = { reviewing: false, key: null, revealed: false, msg: "", done: 0, total: 0 };
    if (EW.root) paint();
  }
  function debug() {
    var st = store();
    return {
      view: EW.view, level: EW.level, storyId: EW.storyId,
      selected: EW.selected ? { key: EW.selected.key, ko: EW.selected.ko, pos: EW.selected.pos } : null,
      wc: { idx: EW.wc.idx, placed: EW.wc.placed.slice(), hints: EW.wc.hints, score: EW.wc.score, solved: EW.wc.solved, target: curWordcraft().w, msg: EW.wc.msg },
      mem: { level: EW.mem.level, moves: EW.mem.moves, elapsed: EW.mem.elapsed, done: EW.mem.done, open: EW.mem.open.slice(), matched: Object.keys(EW.mem.matched).length, deck: EW.mem.deck.map(function (c) { return { pair: c.pair, kind: c.kind, text: c.text }; }) },
      cin: { setId: EW.cin.setId, subs: EW.cin.subs, msg: EW.cin.msg, feedback: EW.cin.feedback },
      wb: { reviewing: EW.wb.reviewing, key: EW.wb.key, revealed: EW.wb.revealed, msg: EW.wb.msg, done: EW.wb.done, count: st ? st.wordbookCount() : 0 }
    };
  }

  global.KingEwa32 = {
    mount: mount, reset: reset, stopAudio: stopAudio, debug: debug,
    openHub: openHub, openReader: openReader, openStory: openStory,
    openGames: openGames, openWordcraft: openWordcraft, openMemento: openMemento,
    openCinema: openCinema, openCinemaSet: openCinemaSet, openWordbook: openWordbook
  };
})(typeof window !== "undefined" ? window : globalThis);
