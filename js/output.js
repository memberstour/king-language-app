/* 킹링고 — 1일 1아웃풋 (영작 + 1분 스피치)
 * 리얼아카데미식 「생각 꺼내기 → 이중 영작 → 1분 스피치·영어 일기」의 주제 자료와
 * 즉시 문법/표현 피드백 규칙, 간격 반복 복습 문항을 담습니다. DOM에 의존하지 않습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  /* ---------- 오늘의 주제 14개 ---------- */
  var TOPICS = [
    {
      id: "weekend", no: 1, emoji: "🗓", title: "주말 계획",
      questions: ["이번 주말에 뭐 할 거예요?", "누구와 함께 하나요?", "가장 기대되는 건 뭐예요?"],
      patterns: [
        {
          id: "weekend-1", kr: "이번 주말에 나는 ~할 거예요.", frame: "I'm going to ~ this weekend.",
          exampleEn: "I'm going to clean my room this weekend.", exampleKo: "이번 주말에 내 방을 청소할 거예요.",
          keys: ["going to"], hint: "I'm going to + 동사원형 (이미 정한 미래 계획)",
          words: ["clean my room", "visit my parents", "meet my friends"],
          tip: "이미 마음먹은 계획은 will보다 be going to가 자연스러워요."
        },
        {
          id: "weekend-2", kr: "주말에는 보통 ~해요.", frame: "On weekends, I usually ~.",
          exampleEn: "On weekends, I usually go hiking with my family.", exampleKo: "주말에는 보통 가족과 등산을 가요.",
          keys: ["On weekends", "usually"], hint: "On weekends, I usually + 동사원형",
          words: ["go hiking", "watch a movie", "rest at home"],
          tip: "usually·often 같은 빈도 표현은 일반동사 앞에 와요."
        },
        {
          id: "weekend-3", kr: "~하는 게 가장 기대돼요.", frame: "I'm looking forward to ~.",
          exampleEn: "I'm looking forward to seeing my friends.", exampleKo: "친구들을 만나는 게 가장 기대돼요.",
          keys: ["looking forward to"], hint: "look forward to + 동사-ing",
          words: ["seeing my friends", "eating out", "the weekend"],
          tip: "to 뒤에는 동사원형이 아니라 -ing가 와요."
        }
      ]
    },
    {
      id: "food", no: 2, emoji: "🍚", title: "좋아하는 음식",
      questions: ["가장 좋아하는 음식은 뭐예요?", "그 음식은 어디서 먹어요?", "직접 만들어 본 적이 있어요?"],
      patterns: [
        {
          id: "food-1", kr: "내가 가장 좋아하는 음식은 ~예요.", frame: "My favorite food is ~.",
          exampleEn: "My favorite food is kimchi stew.", exampleKo: "내가 가장 좋아하는 음식은 김치찌개예요.",
          keys: ["My favorite food is"], hint: "My favorite food is + 명사",
          words: ["kimchi stew", "fried rice", "bibimbap"],
          tip: "food는 셀 수 없는 명사라 foods라고 하지 않아요."
        },
        {
          id: "food-2", kr: "그 음식은 ~해서 좋아요.", frame: "I like it because ~.",
          exampleEn: "I like it because it's spicy and warm.", exampleKo: "그 음식은 맵고 따뜻해서 좋아요.",
          keys: ["because"], hint: "because + 주어 + 동사",
          words: ["it's spicy", "it's cheap", "my mom makes it"],
          tip: "because 뒤에는 주어와 동사가 있는 문장이 와요."
        },
        {
          id: "food-3", kr: "나는 ~을 만들어 먹어 본 적이 있어요.", frame: "I have tried ~.",
          exampleEn: "I have tried making tteokbokki at home.", exampleKo: "나는 집에서 떡볶이를 만들어 먹어 본 적이 있어요.",
          keys: ["have tried"], hint: "have tried + 명사 / 동사-ing (경험)",
          words: ["making tteokbokki", "Japanese food", "cooking ramen"],
          tip: "경험을 말할 때는 have tried를 써요."
        }
      ]
    },
    {
      id: "learned", no: 3, emoji: "📚", title: "최근 배운 것",
      questions: ["요즘 무엇을 배우고 있어요?", "배우면서 어려웠던 점은요?", "배운 걸 어디에 써 보고 싶어요?"],
      patterns: [
        {
          id: "learned-1", kr: "요즘 나는 ~을 배우고 있어요.", frame: "These days, I'm learning ~.",
          exampleEn: "These days, I'm learning English every morning.", exampleKo: "요즘 나는 매일 아침 영어를 배우고 있어요.",
          keys: ["learning"], hint: "I'm learning + 명사/-ing (요즘 계속하는 일)",
          words: ["English", "the guitar", "how to cook"],
          tip: "요즘 이어서 하는 일은 현재진행형으로 말해요."
        },
        {
          id: "learned-2", kr: "처음에는 ~하는 게 어려웠어요.", frame: "At first, it was hard to ~.",
          exampleEn: "At first, it was hard to speak in English.", exampleKo: "처음에는 영어로 말하는 게 어려웠어요.",
          keys: ["hard to"], hint: "It was hard to + 동사원형",
          words: ["speak in English", "remember words", "wake up early"],
          tip: "hard to 뒤에는 동사원형이 와요."
        },
        {
          id: "learned-3", kr: "~할 수 있게 되면 좋겠어요.", frame: "I want to be able to ~.",
          exampleEn: "I want to be able to talk with foreigners.", exampleKo: "외국인과 이야기할 수 있게 되면 좋겠어요.",
          keys: ["be able to"], hint: "be able to + 동사원형 (할 수 있게 되다)",
          words: ["talk with foreigners", "read English books", "play the guitar"],
          tip: "미래에 '할 수 있게 되다'는 can보다 be able to가 자연스러워요."
        }
      ]
    },
    {
      id: "town", no: 4, emoji: "🏘", title: "우리 동네",
      questions: ["우리 동네에 뭐가 있어요?", "자주 가는 곳은 어디예요?", "동네에서 좋아하는 점은요?"],
      patterns: [
        {
          id: "town-1", kr: "우리 동네에는 ~이 있어요.", frame: "There is/are ~ in my neighborhood.",
          exampleEn: "There is a small park in my neighborhood.", exampleKo: "우리 동네에는 작은 공원이 있어요.",
          keys: ["There is"], hint: "There is + 단수 / There are + 복수",
          words: ["a small park", "two markets", "a library"],
          tip: "하나면 is, 둘 이상이면 are를 써요."
        },
        {
          id: "town-2", kr: "나는 자주 ~에 가요.", frame: "I often go to ~.",
          exampleEn: "I often go to the market near my house.", exampleKo: "나는 집 근처 시장에 자주 가요.",
          keys: ["often go to"], hint: "often은 일반동사 앞에, go to + 장소",
          words: ["the market near my house", "the library", "the river"],
          tip: "집·고향은 to를 빼고 go home, go there라고 해요."
        },
        {
          id: "town-3", kr: "우리 동네에서 ~한 점이 좋아요.", frame: "I like ~ in my neighborhood.",
          exampleEn: "I like the quiet streets in my neighborhood.", exampleKo: "우리 동네의 조용한 거리가 좋아요.",
          keys: ["I like"], hint: "I like + 명사",
          words: ["the quiet streets", "the small shops", "the people"],
          tip: "동네 이름을 넣으면 문장이 더 살아나요."
        }
      ]
    },
    {
      id: "family", no: 5, emoji: "👨‍👩‍👧", title: "가족",
      questions: ["우리 가족은 몇 명이에요?", "가족과 함께 뭐 해요?", "가족에게 고마운 점은요?"],
      patterns: [
        {
          id: "family-1", kr: "우리 가족은 ~명이에요.", frame: "There are ~ people in my family.",
          exampleEn: "There are four people in my family.", exampleKo: "우리 가족은 네 명이에요.",
          keys: ["There are"], hint: "There are + 숫자 + people",
          words: ["three", "four", "five"],
          tip: "people은 이미 복수라 peoples라고 하지 않아요."
        },
        {
          id: "family-2", kr: "주말에는 가족과 ~해요.", frame: "I ~ with my family on weekends.",
          exampleEn: "I eat dinner with my family on weekends.", exampleKo: "주말에는 가족과 저녁을 먹어요.",
          keys: ["with my family"], hint: "with my family: 가족과 함께",
          words: ["eat dinner", "watch TV", "go to church"],
          tip: "'~와 함께'는 with를 써요."
        },
        {
          id: "family-3", kr: "가족이 ~해서 고마워요.", frame: "I'm thankful that ~.",
          exampleEn: "I'm thankful that my family always helps me.", exampleKo: "가족이 항상 도와줘서 고마워요.",
          keys: ["thankful"], hint: "I'm thankful that + 문장",
          words: ["my family always helps me", "we are healthy", "they understand me"],
          tip: "thankful은 '고마운'이라는 형용사예요."
        }
      ]
    },
    {
      id: "weather", no: 6, emoji: "☀️", title: "날씨와 계절",
      questions: ["오늘 날씨가 어때요?", "어떤 계절을 좋아해요?", "날씨가 좋으면 뭐 해요?"],
      patterns: [
        {
          id: "weather-1", kr: "오늘은 ~해요.", frame: "It's ~ today.",
          exampleEn: "It's cold and windy today.", exampleKo: "오늘은 춥고 바람이 불어요.",
          keys: ["It's"], hint: "날씨는 It is + 형용사",
          words: ["cold and windy", "warm and sunny", "rainy"],
          tip: "날씨를 말할 때 주어는 it이에요."
        },
        {
          id: "weather-2", kr: "나는 ~계절을 가장 좋아해요.", frame: "I like ~ the most.",
          exampleEn: "I like autumn the most.", exampleKo: "나는 가을을 가장 좋아해요.",
          keys: ["the most"], hint: "the most: 가장",
          words: ["spring", "summer", "autumn"],
          tip: "좋아하는 계절 앞에는 the를 붙여요."
        },
        {
          id: "weather-3", kr: "날씨가 ~하면 나는 ~해요.", frame: "When it's ~, I ~.",
          exampleEn: "When it's sunny, I walk around the park.", exampleKo: "날씨가 화창하면 나는 공원을 산책해요.",
          keys: ["When"], hint: "When + 문장, I + 문장",
          words: ["walk around the park", "stay at home", "drink hot tea"],
          tip: "When 절이 앞에 오면 뒤에 쉼표를 찍어요."
        }
      ]
    },
    {
      id: "routine", no: 7, emoji: "⏰", title: "하루 일과",
      questions: ["아침에 몇 시에 일어나요?", "하루 중 가장 바쁜 때는요?", "잠들기 전에 뭐 해요?"],
      patterns: [
        {
          id: "routine-1", kr: "나는 아침 ~시에 일어나요.", frame: "I get up at ~ in the morning.",
          exampleEn: "I get up at six in the morning.", exampleKo: "나는 아침 여섯 시에 일어나요.",
          keys: ["get up at"], hint: "시각 앞에는 at, 일어나다는 get up",
          words: ["six", "seven", "eight"],
          tip: "시간 앞에는 in이 아니라 at을 써요."
        },
        {
          id: "routine-2", kr: "그리고 나서 ~해요.", frame: "After that, I ~.",
          exampleEn: "After that, I check my phone and eat breakfast.", exampleKo: "그리고 나서 휴대폰을 보고 아침을 먹어요.",
          keys: ["After that"], hint: "After that: 그다음에",
          words: ["eat breakfast", "go to work", "study English"],
          tip: "두 가지 일은 and로 이어 말해 보세요."
        },
        {
          id: "routine-3", kr: "잠들기 전에 나는 ~해요.", frame: "Before I go to bed, I ~.",
          exampleEn: "Before I go to bed, I read a book for ten minutes.", exampleKo: "잠들기 전에 나는 십 분 동안 책을 읽어요.",
          keys: ["Before"], hint: "Before + 문장, I + 문장",
          words: ["read a book", "listen to music", "pray"],
          tip: "'십 분 동안'은 for ten minutes예요."
        }
      ]
    },
    {
      id: "movie", no: 8, emoji: "🎬", title: "영화·드라마",
      questions: ["최근에 본 영화나 드라마는요?", "무슨 내용이었어요?", "누구에게 추천하고 싶어요?"],
      patterns: [
        {
          id: "movie-1", kr: "최근에 ~을 봤어요.", frame: "I watched ~ recently.",
          exampleEn: "I watched a Korean drama recently.", exampleKo: "최근에 한국 드라마를 봤어요.",
          keys: ["watched"], hint: "과거 일은 동사 + -ed",
          words: ["a Korean drama", "a movie with my family", "a documentary"],
          tip: "recently는 과거 시제와 함께 써요."
        },
        {
          id: "movie-2", kr: "그건 ~에 대한 이야기예요.", frame: "It's a story about ~.",
          exampleEn: "It's a story about a family that moves to the countryside.", exampleKo: "시골로 이사 간 가족에 대한 이야기예요.",
          keys: ["story about"], hint: "a story about + 명사",
          words: ["a family", "a brave girl", "true events"],
          tip: "about 뒤에는 명사가 와요."
        },
        {
          id: "movie-3", kr: "~에게 추천하고 싶어요.", frame: "I'd recommend it to ~.",
          exampleEn: "I'd recommend it to my friends.", exampleKo: "친구들에게 추천하고 싶어요.",
          keys: ["recommend"], hint: "recommend A to B: B에게 A를 추천하다",
          words: ["my friends", "my parents", "anyone who likes music"],
          tip: "'~에게'는 to를 써요."
        }
      ]
    },
    {
      id: "health", no: 9, emoji: "💪", title: "운동과 건강",
      questions: ["요즘 무슨 운동을 해요?", "얼마나 자주 해요?", "건강을 위해 바꾸고 싶은 습관은요?"],
      patterns: [
        {
          id: "health-1", kr: "요즘 나는 ~해요.", frame: "These days, I ~.",
          exampleEn: "These days, I walk for thirty minutes every day.", exampleKo: "요즘 나는 매일 삼십 분씩 걸어요.",
          keys: ["These days"], hint: "These days는 현재 시제와 함께",
          words: ["walk for thirty minutes", "do home training", "stretch in the morning"],
          tip: "every day는 '매일'이라는 부사예요."
        },
        {
          id: "health-2", kr: "일주일에 ~번 해요.", frame: "I ~ three times a week.",
          exampleEn: "I do home training three times a week.", exampleKo: "일주일에 세 번 홈트를 해요.",
          keys: ["times a week"], hint: "횟수 + times a week",
          words: ["two", "three", "five"],
          tip: "한 번은 once, 두 번은 twice예요."
        },
        {
          id: "health-3", kr: "건강을 위해 ~하려고 해요.", frame: "I'm trying to ~ for my health.",
          exampleEn: "I'm trying to sleep before eleven for my health.", exampleKo: "건강을 위해 열한 시 전에 자려고 해요.",
          keys: ["trying to"], hint: "try to + 동사원형: ~하려고 노력하다",
          words: ["sleep before eleven", "eat more vegetables", "drink more water"],
          tip: "try to는 '해 보다·노력하다'예요."
        }
      ]
    },
    {
      id: "travel", no: 10, emoji: "✈️", title: "여행 계획",
      questions: ["가 보고 싶은 곳은 어디예요?", "거기서 뭘 하고 싶어요?", "언제쯤 가고 싶어요?"],
      patterns: [
        {
          id: "travel-1", kr: "나는 ~에 가 보고 싶어요.", frame: "I want to visit ~.",
          exampleEn: "I want to visit Jeju Island next spring.", exampleKo: "내년 봄에 제주도에 가 보고 싶어요.",
          keys: ["want to visit"], hint: "want to + 동사원형",
          words: ["Jeju Island", "Busan", "Japan"],
          tip: "가고 싶다는 want to go / want to visit으로 말해요."
        },
        {
          id: "travel-2", kr: "거기서 ~하고 싶어요.", frame: "I'd like to ~ there.",
          exampleEn: "I'd like to walk along the beach there.", exampleKo: "거기서 해변을 걷고 싶어요.",
          keys: ["I'd like to"], hint: "I'd like to = I would like to (공손한 표현)",
          words: ["walk along the beach", "try local food", "take many pictures"],
          tip: "I'd like to가 I want to보다 공손해요."
        },
        {
          id: "travel-3", kr: "~에 가면 ~할 거예요.", frame: "When I go to ~, I'll ~.",
          exampleEn: "When I go to Jeju, I'll ride a bike near the sea.", exampleKo: "제주에 가면 바닷가에서 자전거를 탈 거예요.",
          keys: ["I'll"], hint: "I'll = I will",
          words: ["ride a bike", "eat seafood", "see the sunrise"],
          tip: "그때 할 일은 I'll로 말해요."
        }
      ]
    },
    {
      id: "friends", no: 11, emoji: "🤝", title: "친구와 약속",
      questions: ["가장 친한 친구는 어떤 사람이에요?", "친구와 만나면 뭐 해요?", "친구에게 고마운 점은요?"],
      patterns: [
        {
          id: "friends-1", kr: "내 친구는 ~한 사람이에요.", frame: "My friend is a person who ~.",
          exampleEn: "My friend is a person who always listens to me.", exampleKo: "내 친구는 항상 내 말을 들어 주는 사람이에요.",
          keys: ["who"], hint: "a person who + 문장: ~하는 사람",
          words: ["always listens to me", "makes me laugh", "works hard"],
          tip: "사람을 설명할 때는 who를 써요."
        },
        {
          id: "friends-2", kr: "우리는 자주 함께 ~해요.", frame: "We often ~ together.",
          exampleEn: "We often drink coffee together.", exampleKo: "우리는 자주 함께 커피를 마셔요.",
          keys: ["often", "together"], hint: "often + 동사, together는 문장 끝에",
          words: ["drink coffee", "watch movies", "play badminton"],
          tip: "함께 한다는 말은 together로 끝을 맺어요."
        },
        {
          id: "friends-3", kr: "우리는 ~로 만나기로 했어요.", frame: "We decided to meet ~.",
          exampleEn: "We decided to meet at the station at seven.", exampleKo: "우리는 일곱 시에 역에서 만나기로 했어요.",
          keys: ["decided to"], hint: "decide to + 동사원형",
          words: ["at the station", "infront of the cafe", "at seven"],
          tip: "약속을 정했다는 decide to meet이에요."
        }
      ]
    },
    {
      id: "home", no: 12, emoji: "🏠", title: "내 방·우리 집",
      questions: ["우리 집은 어때요?", "내 방에서 가장 좋아하는 물건은요?", "집에서 주로 뭐 해요?"],
      patterns: [
        {
          id: "home-1", kr: "우리 집은 ~ 근처에 있어요.", frame: "My house is near ~.",
          exampleEn: "My house is near a small mountain.", exampleKo: "우리 집은 작은 산 근처에 있어요.",
          keys: ["near"], hint: "near + 장소: ~ 근처",
          words: ["a small mountain", "the subway station", "a park"],
          tip: "near에는 to를 붙이지 않아요."
        },
        {
          id: "home-2", kr: "내 방에는 ~이 있어요.", frame: "There is ~ in my room.",
          exampleEn: "There is a big window in my room.", exampleKo: "내 방에는 큰 창문이 있어요.",
          keys: ["There is"], hint: "There is + 단수",
          words: ["a big window", "a desk", "a bookshelf"],
          tip: "여러 개면 There are books로 써요."
        },
        {
          id: "home-3", kr: "나는 집에서 주로 ~해요.", frame: "I usually ~ at home.",
          exampleEn: "I usually listen to music at home.", exampleKo: "나는 집에서 주로 음악을 들어요.",
          keys: ["usually"], hint: "usually: 보통",
          words: ["listen to music", "study English", "watch videos"],
          tip: "음악을 듣다는 listen to music이에요."
        }
      ]
    },
    {
      id: "work", no: 13, emoji: "💼", title: "일과 공부",
      questions: ["무슨 일을 하세요?", "일하면서 가장 보람 있는 건요?", "앞으로 해 보고 싶은 일은요?"],
      patterns: [
        {
          id: "work-1", kr: "나는 ~로 일해요.", frame: "I work as ~.",
          exampleEn: "I work as a website designer.", exampleKo: "나는 웹사이트 디자이너로 일해요.",
          keys: ["work as"], hint: "work as + 직업",
          words: ["a website designer", "a driver", "a small business owner"],
          tip: "직업 앞에는 a를 붙여요."
        },
        {
          id: "work-2", kr: "내 일에서 ~하는 부분이 좋아요.", frame: "I like ~ in my work.",
          exampleEn: "I like meeting new people in my work.", exampleKo: "내 일에서 새로운 사람을 만나는 부분이 좋아요.",
          keys: ["I like"], hint: "I like + 동사-ing",
          words: ["meeting new people", "making things", "solving problems"],
          tip: "동사를 주어처럼 쓸 때는 -ing로 써요."
        },
        {
          id: "work-3", kr: "앞으로 ~하고 싶어요.", frame: "In the future, I want to ~.",
          exampleEn: "In the future, I want to run my own shop.", exampleKo: "앞으로 내 가게를 운영하고 싶어요.",
          keys: ["In the future"], hint: "In the future: 앞으로",
          words: ["run my own shop", "teach children", "work with my family"],
          tip: "want to 뒤에는 동사원형이 와요."
        }
      ]
    },
    {
      id: "thanks", no: 14, emoji: "🙏", title: "감사한 일",
      questions: ["오늘 감사했던 일은요?", "누구에게 고맙다고 말하고 싶어요?", "그 일이 왜 좋았어요?"],
      patterns: [
        {
          id: "thanks-1", kr: "오늘 나는 ~에 감사했어요.", frame: "Today, I was thankful for ~.",
          exampleEn: "Today, I was thankful for my family's dinner.", exampleKo: "오늘은 가족과 먹은 저녁에 감사했어요.",
          keys: ["thankful for"], hint: "be thankful for + 명사",
          words: ["my family's dinner", "a phone call from a friend", "the warm weather"],
          tip: "고마운 대상에는 for를 써요."
        },
        {
          id: "thanks-2", kr: "~에게 고맙다고 말하고 싶어요.", frame: "I want to say thank you to ~.",
          exampleEn: "I want to say thank you to my old friend.", exampleKo: "오랜 친구에게 고맙다고 말하고 싶어요.",
          keys: ["thank you to"], hint: "say thank you to + 사람",
          words: ["my old friend", "my teacher", "my parents"],
          tip: "thank you to 뒤에는 사람이 와요."
        },
        {
          id: "thanks-3", kr: "~ 덕분에 나는 ~했어요.", frame: "Thanks to ~, I ~.",
          exampleEn: "Thanks to my friend, I didn't give up.", exampleKo: "친구 덕분에 포기하지 않았어요.",
          keys: ["Thanks to"], hint: "Thanks to + 명사, 주어 + 동사",
          words: ["my friend", "my family", "your advice"],
          tip: "Thanks to는 '~ 덕분에'라는 뜻이에요."
        }
      ]
    }
  ];

  /* ---------- 즉시 문법·표현 피드백 규칙 ---------- */
  var RULES = [
    { re: /\bvery\s+(like|love|want|enjoy|hope)\b/i, msg: "very는 동사를 꾸미지 못해요. really를 써 보세요.", to: "really $1" },
    { re: /\bI'?m\s+boring\b/i, msg: "'지루하다'는 I'm bored예요. boring은 '지루하게 만드는'이라는 뜻이에요.", to: "I'm bored" },
    { re: /\bmany\s+(money|time|water|homework|rain|food)\b/i, msg: "money·time·water는 셀 수 없어서 much를 써요.", to: "much $1" },
    { re: /\bgo\s+to\s+(home|there|here)\b/i, msg: "home·there·here 앞에는 to를 쓰지 않아요.", to: "go $1" },
    { re: /\b(?:am|is|are|was|were)\s+agree\b/i, msg: "agree는 동사예요. be동사를 빼고 I agree로 써요.", to: "agree" },
    { re: /\bdiscuss\s+about\b/i, msg: "discuss 뒤에는 about을 붙이지 않아요.", to: "discuss" },
    { re: /\binterest(ed)?\s+in\b/i, msg: "'관심이 있다'는 be interested in이에요.", to: "interested in" },
    { re: /\bhow\s+do\s+you\s+think\b/i, msg: "의견을 물을 때는 What do you think가 맞아요.", to: "what do you think" },
    { re: /\bmore\s+better\b/i, msg: "better는 이미 비교급이라 more를 붙이지 않아요.", to: "better" },
    { re: /\b(informations|advices|furnitures|homeworks)\b/i, msg: "information·advice는 셀 수 없어서 -s를 붙이지 않아요.", to: function (m) { return m.replace(/s$/, ""); } },
    { re: /\bin\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i, msg: "요일 앞에는 on을 써요.", to: "on $1" },
    { re: /\bplay\s+(the\s+)?smartphone\b/i, msg: "휴대폰은 '쓴다'고 해요. use my phone이 자연스러워요.", to: "use my phone" },
    { re: /\beveryday\b(?=\s|$)/i, msg: "'매일'이라는 부사는 every day로 띄어 써요.", to: "every day" },
    { re: /\bdon'?t\s+have\s+no\b/i, msg: "영어는 부정을 두 번 쓰지 않아요. any를 써요.", to: "don't have any" },
    { re: /\bI\s+am\s+go\b/i, msg: "be동사와 일반동사는 함께 쓰지 않아요. I go로 써요.", to: "I go" },
    { re: /\bpeoples\b/i, msg: "people은 이미 복수예요.", to: "people" }
  ];

  function byId(id) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i];
    return null;
  }

  function indexOfId(id) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return i;
    return -1;
  }

  function patternById(topicId, pid) {
    var t = byId(topicId);
    if (!t) return null;
    for (var i = 0; i < t.patterns.length; i++) if (t.patterns[i].id === pid) return t.patterns[i];
    return null;
  }

  /** 날짜마다 주제가 하루씩 넘어갑니다. (14일 주기) */
  function topicForDate(key) {
    var k = key || (C ? C.dateKey() : "");
    var d = C ? C.parseKey(k) : new Date();
    var days = Math.floor(d.getTime() / 86400000);
    var i = ((days % TOPICS.length) + TOPICS.length) % TOPICS.length;
    return TOPICS[i];
  }

  /** 오늘 주제 다음 순서의 주제 (이어서 하기용) */
  function nextTopic(id) {
    var i = indexOfId(id);
    if (i < 0) return TOPICS[0];
    return TOPICS[(i + 1) % TOPICS.length];
  }

  function hasHangul(s) {
    return /[\u3131-\u318E\uAC00-\uD7A3]/.test(String(s || ""));
  }

  function countWords(s) {
    var t = String(s || "").trim();
    if (!t) return 0;
    return t.split(/\s+/).filter(function (w) { return w.length > 0; }).length;
  }

  /**
   * 내가 쓴 영어 문장을 바로 채점합니다.
   * 반환: { ok, score, tone, headline, notes:[{kind,text}], fixed, words, similarity }
   */
  function check(text, pattern) {
    var raw = String(text === null || typeof text === "undefined" ? "" : text);
    var s = raw.trim();
    var notes = [];
    var fixed = s;
    var score = 100;
    var words = countWords(s);
    var similarity = 0;
    var p = pattern || null;

    if (!s) {
      return {
        ok: false, score: 0, tone: "again", headline: "먼저 영어로 한 문장 써 볼까요?",
        notes: [{ kind: "tip", text: "힌트 단어를 눌러 문장에 넣을 수 있어요." }],
        fixed: "", words: 0, similarity: 0
      };
    }

    if (hasHangul(s)) {
      notes.push({ kind: "fix", text: "한글이 섞여 있어요. 영어 문장으로 써 보세요." });
      score -= 25;
    }
    if (!/[.!?]$/.test(fixed)) {
      notes.push({ kind: "tip", text: "문장 끝에는 마침표(.)를 찍어요. " + (fixed + ".") });
      fixed += ".";
      score -= 5;
    }
    if (/^[a-z]/.test(fixed)) {
      notes.push({ kind: "fix", text: "문장은 대문자로 시작해요. → " + fixed.charAt(0).toUpperCase() + fixed.slice(1) });
      fixed = fixed.charAt(0).toUpperCase() + fixed.slice(1);
      score -= 10;
    }
    if (/\s{2,}/.test(fixed)) {
      notes.push({ kind: "fix", text: "띄어쓰기가 두 칸이에요. 한 칸으로 고쳐요." });
      fixed = fixed.replace(/\s{2,}/g, " ");
      score -= 5;
    }
    if (/\s([.,!?])/.test(fixed)) {
      notes.push({ kind: "fix", text: "마침표·쉼표 앞에는 띄어쓰기를 하지 않아요." });
      fixed = fixed.replace(/\s([.,!?])/g, "$1");
      score -= 5;
    }
    var dup = fixed.match(/\b(\w+)\s+\1\b/i);
    if (dup) {
      notes.push({ kind: "fix", text: "같은 단어가 두 번 나와요: “" + dup[0] + "” 중 하나를 지워요." });
      fixed = fixed.replace(/\b(\w+)\s+\1\b/gi, "$1");
      score -= 10;
    }

    RULES.forEach(function (r) {
      var m = fixed.match(r.re);
      if (!m) return;
      var to = typeof r.to === "function" ? r.to(m[0]) : r.to.replace("$1", m[1] || "");
      var after = fixed.replace(r.re, to);
      if (after !== fixed) {
        notes.push({ kind: "fix", text: r.msg + " → " + after });
        fixed = after;
        score -= 12;
      }
    });

    if (p && p.keys && p.keys.length) {
      var lower = " " + fixed.toLowerCase() + " ";
      var found = p.keys.some(function (k) { return lower.indexOf(String(k).toLowerCase()) >= 0; });
      if (!found) {
        notes.push({ kind: "tip", text: "이번 패턴의 뼈대는 ‘" + p.frame + "’예요. " + p.hint });
        score -= 8;
      }
    }

    if (words < 3) {
      notes.push({ kind: "tip", text: "세 단어 이상으로 조금 더 길게 써 보면 좋아요." });
      score -= 8;
    }

    if (p && p.exampleEn && C) {
      similarity = C.similarity(fixed, p.exampleEn);
    }

    score = Math.max(30, Math.min(100, Math.round(score)));
    var tone = score >= 85 ? "great" : score >= 65 ? "good" : "again";
    var headline = tone === "great" ? "좋아요! 바로 쓸 수 있는 문장이에요."
      : tone === "good" ? "거의 다 왔어요. 표시한 곳만 고쳐 볼까요?"
        : "한 번 더 고쳐 써 볼까요? 아래 모범 예문과 비교해 보세요.";
    var good = [];
    var lowerFixed = " " + fixed.toLowerCase() + " ";
    if (similarity >= 0.7) good.push({ kind: "good", text: "모범 예문과 표현이 아주 비슷해요 (" + Math.round(similarity * 100) + "%)." });
    else if (p && p.keys && p.keys.length && lowerFixed.indexOf(String(p.keys[0]).toLowerCase()) >= 0) good.push({ kind: "good", text: "패턴 뼈대를 잘 살렸어요." });
    if (!notes.length) good.push({ kind: "good", text: "문법·표현 모두 깔끔해요!" });
    notes = good.concat(notes);

    return { ok: true, score: score, tone: tone, headline: headline, notes: notes, fixed: fixed, words: words, similarity: similarity };
  }

  /** 다 쓴 문장을 듣고 스피치·일기에 쓰도록 문장 배열을 만듭니다. */
  function sentencesOf(topic, records) {
    if (!topic) return [];
    return topic.patterns.map(function (p) {
      var rec = records && records[p.id] ? records[p.id] : null;
      return {
        id: p.id, kr: p.kr, frame: p.frame,
        text: (rec && rec.final) || p.exampleEn,
        mine: !!(rec && rec.final)
      };
    });
  }

  /** 패턴의 모범 예문을 간격 반복 복습 큐(1·3·7·14·30일)에 넣을 문항으로 만듭니다. */
  function sipItems(topic) {
    if (!topic) return [];
    var others = [];
    TOPICS.forEach(function (t) {
      if (t.id === topic.id) return;
      t.patterns.forEach(function (p) { others.push(p.exampleEn); });
    });
    return topic.patterns.map(function (p, i) {
      var distract = [others[(i * 7 + 3) % others.length], others[(i * 11 + 5) % others.length], others[(i * 13 + 9) % others.length]]
        .filter(function (x, idx, arr) { return x && x !== p.exampleEn && arr.indexOf(x) === idx; })
        .slice(0, 2);
      var choices = distract.concat([p.exampleEn]);
      if (C) choices = C.shuffle(choices);
      else choices = choices.sort();
      return {
        id: "output-" + p.id, lang: "en", source: "output", kind: "output",
        ask: "이 뜻에 맞는 영어 문장을 고르세요", prompt: p.exampleKo, sub: p.frame,
        answer: p.exampleEn, choices: choices, reading: "", note: p.tip,
        speak: p.exampleEn, unitNo: 0
      };
    });
  }

  var STEPS = [
    { id: "think", no: 1, emoji: "🧠", title: "생각 꺼내기", desc: "한국어 질문 3개로 글감을 먼저 떠올려요" },
    { id: "write", no: 2, emoji: "✍️", title: "이중 영작 훈련", desc: "패턴으로 쓰고 → 피드백 → 모범 예문 보고 다시 쓰기" },
    { id: "speak", no: 3, emoji: "🗣", title: "1분 스피치 & 영어 일기", desc: "내 문장을 듣고 5초~1분 말한 뒤 일기장에 저장" }
  ];

  global.KING_OUTPUT = {
    topics: TOPICS,
    steps: STEPS,
    rules: RULES,
    byId: byId,
    indexOfId: indexOfId,
    patternById: patternById,
    topicForDate: topicForDate,
    nextTopic: nextTopic,
    check: check,
    countWords: countWords,
    hasHangul: hasHangul,
    sentencesOf: sentencesOf,
    sipItems: sipItems
  };
})(typeof window !== "undefined" ? window : this);
