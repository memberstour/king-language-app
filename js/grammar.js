/* 킹링고 — 마이티쳐코리아(myteacherkorea.com)식 서술형 문법 교정
 * 단어 칩에 함정(오답) 칩을 섞어 문장을 조립하고, 틀린 자리를 1:1 한국어 이유로
 * 설명한 뒤 고쳐 쓸 때까지 다시 시도합니다. 구조별 정답률을 진단해 복습 큐로 보냅니다.
 * DOM에 의존하지 않아 그대로 시험할 수 있습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  var STAGES = [
    { id: "foundation", emoji: "🧱", name: "기초 Foundation", sub: "be동사·일반동사 현재/과거, 단복수, 관사, 전치사" },
    { id: "essence", emoji: "⚙️", name: "중급 Essence", sub: "미래·진행·완료, 조동사, to부정사/동명사, 수동태" },
    { id: "master", emoji: "🏛", name: "고급 Master", sub: "관계사, 가정법, 비교급·최상급, 고급 구문" }
  ];

  var STRUCTURES = {
    "be-present": "be동사 현재", "be-past": "be동사 과거", "verb-present": "일반동사 현재",
    "verb-past": "일반동사 과거", "be-negative": "be동사 부정", "verb-negative": "일반동사 부정",
    plural: "단복수", article: "관사", preposition: "전치사",
    future: "미래 (will)", "be-going-to": "미래 (be going to)", progressive: "현재진행",
    perfect: "현재완료", modal: "조동사", infinitive: "to부정사", gerund: "동명사", passive: "수동태",
    relative: "관계사", subjunctive: "가정법", comparative: "비교급", superlative: "최상급",
    "so-that": "so ~ that", "indirect-question": "간접의문문"
  };

  var ITEMS = [
    /* ---------- 기초 Foundation (9) ---------- */
    {
      id: "g-f1", stage: "foundation", structure: "be-present", emoji: "🙋",
      ko: "나는 선생님이에요.", hint: "주어 I에는 be동사 am을 써요.",
      answer: ["I", "am", "a", "teacher"],
      traps: [
        { chip: "is", why: "I 뒤에는 am을 써요. is는 he·she·it에 붙어요." },
        { chip: "are", why: "are는 you·we·they처럼 여러 사람일 때 써요." }
      ],
      rule: "be동사는 주어에 따라 am(I) / is(he·she·it) / are(you·we·they)를 골라요.",
      model: "I am a teacher.", modelKo: "나는 선생님이에요."
    },
    {
      id: "g-f2", stage: "foundation", structure: "be-past", emoji: "🥶",
      ko: "어제는 날씨가 추웠어요.", hint: "지난 일이니 be동사를 과거형으로.",
      answer: ["It", "was", "cold", "yesterday"],
      traps: [
        { chip: "is", why: "어제 일이라 과거 was를 써요. is는 지금 날씨예요." },
        { chip: "were", why: "It은 단수라 was예요. were는 you·we·they에 써요." }
      ],
      rule: "날씨의 주어는 it, 과거는 was예요. (It was cold yesterday.)",
      model: "It was cold yesterday.", modelKo: "어제는 날씨가 추웠어요."
    },
    {
      id: "g-f3", stage: "foundation", structure: "verb-present", emoji: "☕",
      ko: "그녀는 매일 아침 커피를 마셔요.", hint: "she는 3인칭 단수예요.",
      answer: ["She", "drinks", "coffee", "every", "morning"],
      traps: [
        { chip: "drink", why: "she·he·it 뒤 일반동사에는 -s를 붙여 drinks로 써요." },
        { chip: "drinking", why: "매일 하는 습관은 현재형 drinks예요. -ing는 지금 하는 일에 써요." }
      ],
      rule: "3인칭 단수(he·she·it) 현재형 동사에는 -s를 붙여요.",
      model: "She drinks coffee every morning.", modelKo: "그녀는 매일 아침 커피를 마셔요."
    },
    {
      id: "g-f4", stage: "foundation", structure: "verb-past", emoji: "🧑‍🤝‍🧑",
      ko: "나는 어제 친구를 만났어요.", hint: "meet의 과거형은 불규칙이에요.",
      answer: ["I", "met", "my", "friend", "yesterday"],
      traps: [
        { chip: "meet", why: "어제 일이라 과거형 met을 써요." },
        { chip: "meeted", why: "meet은 불규칙 동사라 meeted가 아니라 met이에요." }
      ],
      rule: "meet → met (불규칙). yesterday가 있으면 과거형이에요.",
      model: "I met my friend yesterday.", modelKo: "나는 어제 친구를 만났어요."
    },
    {
      id: "g-f5", stage: "foundation", structure: "be-negative", emoji: "😴",
      ko: "그는 피곤하지 않아요.", hint: "be동사 문장의 부정은 be 뒤에 not.",
      answer: ["He", "is", "not", "tired"],
      traps: [
        { chip: "doesn't", why: "be동사 문장은 doesn't가 아니라 is not(isn't)으로 부정해요." },
        { chip: "don't", why: "주어가 He라서 be동사는 is예요. 부정은 is not이에요." }
      ],
      rule: "be동사 부정은 「be + not」. do/does는 일반동사에만 써요.",
      model: "He is not tired.", modelKo: "그는 피곤하지 않아요."
    },
    {
      id: "g-f6", stage: "foundation", structure: "verb-negative", emoji: "🎬",
      ko: "나는 어제 그 영화를 보지 않았어요.", hint: "일반동사 과거 부정은 didn't + 동사원형.",
      answer: ["I", "didn't", "watch", "the", "movie", "yesterday"],
      traps: [
        { chip: "watched", why: "didn't 뒤에는 과거형이 아니라 동사원형 watch를 써요." },
        { chip: "wasn't", why: "일반동사(watch) 부정은 wasn't가 아니라 didn't예요." }
      ],
      rule: "과거 부정문: didn't + 동사원형. (didn't watch ✅ / didn't watched ❌)",
      model: "I didn't watch the movie yesterday.", modelKo: "나는 어제 그 영화를 보지 않았어요."
    },
    {
      id: "g-f7", stage: "foundation", structure: "plural", emoji: "🍎",
      ko: "거기에는 사과 두 개가 있어요.", hint: "two 뒤에는 복수 명사, There are.",
      answer: ["There", "are", "two", "apples"],
      traps: [
        { chip: "is", why: "two apples는 복수라 There are를 써요." },
        { chip: "apple", why: "two처럼 둘 이상이면 복수형 apples로 써요." }
      ],
      rule: "There is + 단수 / There are + 복수. 숫자가 둘 이상이면 복수 명사예요.",
      model: "There are two apples.", modelKo: "거기에는 사과 두 개가 있어요."
    },
    {
      id: "g-f8", stage: "foundation", structure: "article", emoji: "🍏",
      ko: "나는 사과 하나를 먹었어요.", hint: "apple은 모음 소리로 시작해요.",
      answer: ["I", "ate", "an", "apple"],
      traps: [
        { chip: "a", why: "apple은 모음 소리(a·e·i·o·u)로 시작해 an apple이에요." },
        { chip: "the", why: "처음 말하는 '하나'는 a/an, 이미 아는 것은 the예요." }
      ],
      rule: "모음 소리 앞에는 an, 자음 소리 앞에는 a를 써요. (an apple / a bag)",
      model: "I ate an apple.", modelKo: "나는 사과 하나를 먹었어요."
    },
    {
      id: "g-f9", stage: "foundation", structure: "preposition", emoji: "⏰",
      ko: "나는 아침 일곱 시에 일어나요.", hint: "시각에는 at, 아침에는 in the morning.",
      answer: ["I", "get", "up", "at", "seven", "in", "the", "morning"],
      traps: [
        { chip: "on", why: "시각(seven) 앞에는 at을 써요. on은 요일·날짜에 써요." },
        { chip: "to", why: "아침에는 in the morning이에요. to는 방향을 나타내요." }
      ],
      rule: "at + 시각 / on + 요일·날짜 / in + 아침·오후·계절.",
      model: "I get up at seven in the morning.", modelKo: "나는 아침 일곱 시에 일어나요."
    },

    /* ---------- 중급 Essence (8) ---------- */
    {
      id: "g-e1", stage: "essence", structure: "future", emoji: "🌧",
      ko: "내일 비가 올 거예요.", hint: "will 뒤에는 동사원형.",
      answer: ["It", "will", "rain", "tomorrow"],
      traps: [
        { chip: "rains", why: "will 뒤에는 동사원형 rain을 써요. -s를 붙이지 않아요." },
        { chip: "rained", why: "미래 이야기라 will rain이에요. rained는 과거예요." }
      ],
      rule: "will + 동사원형. 주어가 he·she·it이어도 -s를 붙이지 않아요.",
      model: "It will rain tomorrow.", modelKo: "내일 비가 올 거예요."
    },
    {
      id: "g-e2", stage: "essence", structure: "be-going-to", emoji: "🚄",
      ko: "나는 이번 주말에 부산에 갈 거예요.", hint: "이미 정한 계획은 be going to.",
      answer: ["I'm", "going", "to", "visit", "Busan", "this", "weekend"],
      traps: [
        { chip: "go", why: "be going to 뒤에는 동사원형이 와요. visit Busan처럼 목적어가 있으면 visit을 써요." },
        { chip: "visiting", why: "be going to는 to + 동사원형이에요. -ing가 아니에요." }
      ],
      rule: "be going to + 동사원형: 이미 정해 둔 미래 계획.",
      model: "I'm going to visit Busan this weekend.", modelKo: "나는 이번 주말에 부산에 갈 거예요."
    },
    {
      id: "g-e3", stage: "essence", structure: "progressive", emoji: "💼",
      ko: "그는 지금 회의 중이에요.", hint: "지금 하고 있는 일은 be + -ing.",
      answer: ["He", "is", "having", "a", "meeting", "now"],
      traps: [
        { chip: "have", why: "지금 하고 있는 일이라 is having이에요. have는 현재 습관이에요." },
        { chip: "has", why: "be동사 is와 함께 -ing를 써요. has는 3인칭 현재형이에요." }
      ],
      rule: "현재진행형: be(is/am/are) + 동사-ing. now와 함께 자주 써요.",
      model: "He is having a meeting now.", modelKo: "그는 지금 회의 중이에요."
    },
    {
      id: "g-e4", stage: "essence", structure: "perfect", emoji: "📚",
      ko: "나는 그 책을 이미 읽었어요.", hint: "이미 끝낸 일은 have + 과거분사.",
      answer: ["I", "have", "already", "read", "the", "book"],
      traps: [
        { chip: "readed", why: "read의 과거분사는 read예요. readed는 없어요." },
        { chip: "reading", why: "have 뒤에는 과거분사 read를 써요. -ing가 아니에요." }
      ],
      rule: "현재완료: have/has + 과거분사. already(이미)와 잘 어울려요.",
      model: "I have already read the book.", modelKo: "나는 그 책을 이미 읽었어요."
    },
    {
      id: "g-e5", stage: "essence", structure: "modal", emoji: "🛏",
      ko: "너는 일찍 자야 해요.", hint: "should 뒤에는 동사원형.",
      answer: ["You", "should", "go", "to", "bed", "early"],
      traps: [
        { chip: "to go", why: "should 뒤에는 to 없이 동사원형 go를 써요." },
        { chip: "goes", why: "조동사 should 뒤에는 동사원형이에요. -s를 붙이지 않아요." }
      ],
      rule: "조동사(can·should·must) + 동사원형. to나 -s를 붙이지 않아요.",
      model: "You should go to bed early.", modelKo: "너는 일찍 자야 해요."
    },
    {
      id: "g-e6", stage: "essence", structure: "infinitive", emoji: "🇬🇧",
      ko: "나는 영어를 배우고 싶어요.", hint: "want 뒤에는 to + 동사원형.",
      answer: ["I", "want", "to", "learn", "English"],
      traps: [
        { chip: "learning", why: "want 뒤에는 to부정사 to learn을 써요. -ing가 아니에요." },
        { chip: "learn", why: "want와 동사 사이에 to가 필요해요: want to learn." }
      ],
      rule: "want/hope/decide + to + 동사원형.",
      model: "I want to learn English.", modelKo: "나는 영어를 배우고 싶어요."
    },
    {
      id: "g-e7", stage: "essence", structure: "gerund", emoji: "🎵",
      ko: "나는 음악 듣는 것을 좋아해요.", hint: "enjoy 뒤에는 -ing.",
      answer: ["I", "enjoy", "listening", "to", "music"],
      traps: [
        { chip: "listen", why: "enjoy 뒤에는 동명사 listening을 써요." },
        { chip: "to listen", why: "enjoy는 to부정사가 아니라 동명사(-ing)를 받아요." }
      ],
      rule: "enjoy/finish/mind + 동사-ing. (enjoy listening ✅)",
      model: "I enjoy listening to music.", modelKo: "나는 음악 듣는 것을 좋아해요."
    },
    {
      id: "g-e8", stage: "essence", structure: "passive", emoji: "🌉",
      ko: "이 다리는 1990년에 지어졌어요.", hint: "수동태는 be + 과거분사.",
      answer: ["This", "bridge", "was", "built", "in", "1990"],
      traps: [
        { chip: "build", why: "수동태는 be + 과거분사예요. was build가 아니라 was built예요." },
        { chip: "is", why: "1990년은 과거라 was를 써요." }
      ],
      rule: "수동태: be동사 + 과거분사. build → built.",
      model: "This bridge was built in 1990.", modelKo: "이 다리는 1990년에 지어졌어요."
    },

    /* ---------- 고급 Master (8) ---------- */
    {
      id: "g-m1", stage: "master", structure: "relative", emoji: "🧑‍🏫",
      ko: "영어를 가르치는 남자가 내 선생님이에요.", hint: "사람을 꾸미는 관계대명사는 who.",
      answer: ["The", "man", "who", "teaches", "English", "is", "my", "teacher"],
      traps: [
        { chip: "which", why: "사람(the man)을 꾸밀 때는 who를 써요. which는 사물이에요." },
        { chip: "teach", why: "관계대명사 who는 the man을 받아 3인칭 단수라 teaches예요." }
      ],
      rule: "사람 + who + 동사 / 사물 + which + 동사.",
      model: "The man who teaches English is my teacher.", modelKo: "영어를 가르치는 남자가 내 선생님이에요."
    },
    {
      id: "g-m2", stage: "master", structure: "relative", emoji: "📕",
      ko: "이것은 내가 어제 산 책이에요.", hint: "사물을 꾸미는 관계대명사는 which.",
      answer: ["This", "is", "the", "book", "which", "I", "bought", "yesterday"],
      traps: [
        { chip: "who", why: "사물(the book)에는 who가 아니라 which를 써요." },
        { chip: "buy", why: "어제 산 일이라 과거 bought를 써요." }
      ],
      rule: "사물 + which: the book which I bought.",
      model: "This is the book which I bought yesterday.", modelKo: "이것은 내가 어제 산 책이에요."
    },
    {
      id: "g-m3", stage: "master", structure: "subjunctive", emoji: "🤔",
      ko: "내가 너라면 그렇게 하지 않을 거예요.", hint: "가정법에서는 I were.",
      answer: ["If", "I", "were", "you", "I", "wouldn't", "do", "that"],
      traps: [
        { chip: "was", why: "가정법 과거에서는 주어가 I여도 were를 써요." },
        { chip: "don't", why: "가정의 결과는 would로 말해요: I wouldn't do that." }
      ],
      rule: "가정법 과거: If + 주어 + were/과거형, 주어 + would + 동사원형.",
      model: "If I were you, I wouldn't do that.", modelKo: "내가 너라면 그렇게 하지 않을 거예요."
    },
    {
      id: "g-m4", stage: "master", structure: "subjunctive", emoji: "📏",
      ko: "내가 더 키가 컸으면 좋겠어요.", hint: "이루어지지 않은 소망은 I wish + 과거.",
      answer: ["I", "wish", "I", "were", "taller"],
      traps: [
        { chip: "am", why: "이루어지지 않은 소망이라 I wish I were로 써요." },
        { chip: "was", why: "I wish 뒤에서는 were를 써요. (가정법)" }
      ],
      rule: "I wish + 주어 + were/과거형: 지금과 다른 소망.",
      model: "I wish I were taller.", modelKo: "내가 더 키가 컸으면 좋겠어요."
    },
    {
      id: "g-m5", stage: "master", structure: "comparative", emoji: "🎒",
      ko: "이 가방이 저 가방보다 더 가벼워요.", hint: "비교급 + than.",
      answer: ["This", "bag", "is", "lighter", "than", "that", "one"],
      traps: [
        { chip: "light", why: "비교할 때는 비교급 lighter를 써요." },
        { chip: "then", why: "비교는 than이에요. then은 '그때·그다음'이라는 뜻이에요." }
      ],
      rule: "비교급 + than: lighter than that one.",
      model: "This bag is lighter than that one.", modelKo: "이 가방이 저 가방보다 더 가벼워요."
    },
    {
      id: "g-m6", stage: "master", structure: "superlative", emoji: "📐",
      ko: "그는 우리 반에서 가장 키가 커요.", hint: "셋 이상 중 가장은 the + 최상급.",
      answer: ["He", "is", "the", "tallest", "in", "our", "class"],
      traps: [
        { chip: "taller", why: "우리 반 전체 중 가장은 최상급 tallest예요." },
        { chip: "than", why: "최상급 뒤에는 than이 아니라 범위(in our class)를 써요." }
      ],
      rule: "최상급: the + -est. 범위는 in our class처럼 in을 써요.",
      model: "He is the tallest in our class.", modelKo: "그는 우리 반에서 가장 키가 커요."
    },
    {
      id: "g-m7", stage: "master", structure: "so-that", emoji: "❄️",
      ko: "너무 추워서 나는 밖에 나가지 않았어요.", hint: "so + 형용사 + that + 문장.",
      answer: ["It", "was", "so", "cold", "that", "I", "didn't", "go", "out"],
      traps: [
        { chip: "too", why: "「너무 ~해서 …하다」는 so ~ that 구문이에요. too는 that과 짝이 안 맞아요." },
        { chip: "went", why: "didn't 뒤에는 동사원형 go를 써요." }
      ],
      rule: "so + 형용사 + that + 주어 + 동사: 너무 ~해서 …하다.",
      model: "It was so cold that I didn't go out.", modelKo: "너무 추워서 나는 밖에 나가지 않았어요."
    },
    {
      id: "g-m8", stage: "master", structure: "indirect-question", emoji: "🏠",
      ko: "그가 어디에 사는지 알아요?", hint: "간접의문문은 「의문사 + 주어 + 동사」 순서.",
      answer: ["Do", "you", "know", "where", "he", "lives"],
      traps: [
        { chip: "does", why: "간접의문문에서는 where he lives 어순이라 does를 쓰지 않아요." },
        { chip: "live", why: "he는 3인칭 단수라 lives를 써요." }
      ],
      rule: "의문사 + 주어 + 동사: where he lives (where does he live ❌)",
      model: "Do you know where he lives?", modelKo: "그가 어디에 사는지 알아요?"
    },

    /* ---------- v34 확충 · 기초 Foundation (+6 → 15) ---------- */
    {
      id: "g-f10", stage: "foundation", structure: "be-present", emoji: "👫",
      ko: "우리는 학생이에요.", hint: "주어 We에는 be동사 are를 써요.",
      answer: ["We", "are", "students"],
      traps: [
        { chip: "is", why: "We(우리)는 복수 주어라 are를 써요. is는 단수 주어에 써요." },
        { chip: "student", why: "학생이 여럿이니 복수형 students로 써요." }
      ],
      rule: "복수 주어(we·you·they)에는 are + 복수 명사.",
      model: "We are students.", modelKo: "우리는 학생이에요."
    },
    {
      id: "g-f11", stage: "foundation", structure: "verb-present", emoji: "⚽",
      ko: "그들은 주말마다 축구를 해요.", hint: "They 뒤 일반동사는 원형 그대로예요.",
      answer: ["They", "play", "soccer", "every", "weekend"],
      traps: [
        { chip: "plays", why: "They는 복수 주어라 동사원형 play를 써요. -s는 he·she·it에 붙어요." },
        { chip: "playing", why: "매주 하는 습관은 현재형 play예요. -ing는 지금 하는 일에 써요." }
      ],
      rule: "복수 주어(they) 뒤 현재형은 동사원형. (They play ✅ / They plays ❌)",
      model: "They play soccer every weekend.", modelKo: "그들은 주말마다 축구를 해요."
    },
    {
      id: "g-f12", stage: "foundation", structure: "article", emoji: "👩‍⚕️",
      ko: "그녀는 엔지니어예요.", hint: "engineer는 모음 소리로 시작해요.",
      answer: ["She", "is", "an", "engineer"],
      traps: [
        { chip: "a", why: "engineer는 모음 소리(e)로 시작해 an engineer예요." },
        { chip: "the", why: "직업을 처음 말할 때는 a/an을 써요. the는 이미 아는 대상을 말할 때 써요." }
      ],
      rule: "모음 소리 앞에는 an. (an engineer / a doctor)",
      model: "She is an engineer.", modelKo: "그녀는 엔지니어예요."
    },
    {
      id: "g-f13", stage: "foundation", structure: "preposition", emoji: "🏠",
      ko: "나는 일요일에 할머니 댁에 가요.", hint: "요일에는 on, 가는 방향에는 to.",
      answer: ["I", "go", "to", "my", "grandmother's", "house", "on", "Sunday"],
      traps: [
        { chip: "in", why: "요일(Sunday) 앞에는 on을 써요. in은 달·계절에 써요." },
        { chip: "at", why: "요일 앞에는 at이 아니라 on이에요. at은 시각에 써요." }
      ],
      rule: "on + 요일 / at + 시각 / in + 달·계절.",
      model: "I go to my grandmother's house on Sunday.", modelKo: "나는 일요일에 할머니 댁에 가요."
    },
    {
      id: "g-f14", stage: "foundation", structure: "plural", emoji: "📦",
      ko: "그 상자들은 무거워요.", hint: "box의 복수형은 -es를 붙여요.",
      answer: ["The", "boxes", "are", "heavy"],
      traps: [
        { chip: "boxs", why: "box는 -es를 붙여 boxes가 돼요." },
        { chip: "is", why: "boxes(복수)라 be동사는 are예요." }
      ],
      rule: "s·x·ch·sh로 끝나면 -es: box → boxes.",
      model: "The boxes are heavy.", modelKo: "그 상자들은 무거워요."
    },
    {
      id: "g-f15", stage: "foundation", structure: "be-negative", emoji: "😔",
      ko: "우리는 오늘 바쁘지 않아요.", hint: "We 뒤 be동사는 are, 부정은 are not.",
      answer: ["We", "are", "not", "busy", "today"],
      traps: [
        { chip: "don't", why: "be동사 문장의 부정은 don't가 아니라 are not이에요." },
        { chip: "is", why: "주어 We에는 are를 써요. is는 단수 주어에 붙어요." }
      ],
      rule: "be동사 부정: are not / is not / am not.",
      model: "We are not busy today.", modelKo: "우리는 오늘 바쁘지 않아요."
    },

    /* ---------- v34 확충 · 중급 Essence (+8 → 16) ---------- */
    {
      id: "g-e9", stage: "essence", structure: "future", emoji: "🤝",
      ko: "나는 너를 도와줄 거예요.", hint: "will 뒤에는 동사원형.",
      answer: ["I", "will", "help", "you"],
      traps: [
        { chip: "helps", why: "will 뒤에는 동사원형 help를 써요. -s를 붙이지 않아요." },
        { chip: "helped", why: "미래 일이라 will help예요. helped는 과거예요." }
      ],
      rule: "will + 동사원형.",
      model: "I will help you.", modelKo: "나는 너를 도와줄 거예요."
    },
    {
      id: "g-e10", stage: "essence", structure: "be-going-to", emoji: "🎹",
      ko: "그녀는 이번 주말에 피아노를 배울 거예요.", hint: "be going to 뒤에는 동사원형.",
      answer: ["She", "is", "going", "to", "learn", "the", "piano", "this", "weekend"],
      traps: [
        { chip: "go", why: "be going to 뒤에는 동사원형이 와요. 목적어 the piano가 있으니 learn을 써요." },
        { chip: "learning", why: "be going to는 to + 동사원형이에요. -ing가 아니에요." }
      ],
      rule: "be going to + 동사원형. be동사는 주어에 맞춰 is.",
      model: "She is going to learn the piano this weekend.", modelKo: "그녀는 이번 주말에 피아노를 배울 거예요."
    },
    {
      id: "g-e11", stage: "essence", structure: "progressive", emoji: "🍽",
      ko: "나는 지금 저녁을 먹고 있어요.", hint: "지금 하는 일은 am + -ing.",
      answer: ["I", "am", "eating", "dinner", "now"],
      traps: [
        { chip: "eat", why: "지금 하고 있는 일이라 am eating이에요." },
        { chip: "ate", why: "ate는 과거형이에요. 지금은 be + -ing를 써요." }
      ],
      rule: "현재진행형: be + 동사-ing. now와 함께 자주 써요.",
      model: "I am eating dinner now.", modelKo: "나는 지금 저녁을 먹고 있어요."
    },
    {
      id: "g-e12", stage: "essence", structure: "perfect", emoji: "📝",
      ko: "그는 그의 숙제를 끝냈어요.", hint: "He에는 has, 뒤에는 과거분사.",
      answer: ["He", "has", "finished", "his", "homework"],
      traps: [
        { chip: "have", why: "3인칭 단수 He에는 has를 써요." },
        { chip: "finish", why: "현재완료는 has + 과거분사 finished예요." }
      ],
      rule: "현재완료: has/have + 과거분사.",
      model: "He has finished his homework.", modelKo: "그는 그의 숙제를 끝냈어요."
    },
    {
      id: "g-e13", stage: "essence", structure: "modal", emoji: "📷",
      ko: "너는 여기에서 사진을 찍어도 돼요.", hint: "can 뒤에는 동사원형.",
      answer: ["You", "can", "take", "pictures", "here"],
      traps: [
        { chip: "to take", why: "조동사 can 뒤에는 to 없이 동사원형 take를 써요." },
        { chip: "takes", why: "can 뒤에는 -s를 붙이지 않아요." }
      ],
      rule: "조동사 can + 동사원형. 허가(~해도 돼요)를 나타내요.",
      model: "You can take pictures here.", modelKo: "너는 여기에서 사진을 찍어도 돼요."
    },
    {
      id: "g-e14", stage: "essence", structure: "infinitive", emoji: "✈️",
      ko: "그녀는 우리와 함께 가기로 결정했어요.", hint: "decide 뒤에는 to + 동사원형.",
      answer: ["She", "decided", "to", "go", "with", "us"],
      traps: [
        { chip: "going", why: "decide 뒤에는 to부정사 to go를 써요." },
        { chip: "go", why: "decide와 동사 사이에 to가 필요해요: decided to go." }
      ],
      rule: "decide + to + 동사원형.",
      model: "She decided to go with us.", modelKo: "그녀는 우리와 함께 가기로 결정했어요."
    },
    {
      id: "g-e15", stage: "essence", structure: "gerund", emoji: "🚭",
      ko: "그는 담배를 끊었어요.", hint: "quit 뒤에는 -ing.",
      answer: ["He", "quit", "smoking"],
      traps: [
        { chip: "smoke", why: "quit 뒤에는 동명사 smoking을 써요." },
        { chip: "to smoke", why: "quit는 to부정사가 아니라 동명사(-ing)를 받아요." }
      ],
      rule: "quit/stop/finish + 동사-ing.",
      model: "He quit smoking.", modelKo: "그는 담배를 끊었어요."
    },
    {
      id: "g-e16", stage: "essence", structure: "passive", emoji: "✉️",
      ko: "이 편지는 어제 보내졌어요.", hint: "수동태는 be + 과거분사, letter는 단수.",
      answer: ["This", "letter", "was", "sent", "yesterday"],
      traps: [
        { chip: "send", why: "수동태는 be + 과거분사라 was sent예요." },
        { chip: "were", why: "letter는 단수라 was예요. were는 복수 주어에 써요." }
      ],
      rule: "수동태: be + 과거분사. send → sent.",
      model: "This letter was sent yesterday.", modelKo: "이 편지는 어제 보내졌어요."
    },

    /* ---------- v34 확충 · 고급 Master (+8 → 16) ---------- */
    {
      id: "g-m9", stage: "master", structure: "relative", emoji: "👩‍🦱",
      ko: "저기 서 있는 여자가 내 이모예요.", hint: "사람을 꾸미면 who.",
      answer: ["The", "woman", "who", "is", "standing", "there", "is", "my", "aunt"],
      traps: [
        { chip: "which", why: "사람(the woman)을 꾸밀 때는 who를 써요." },
        { chip: "stand", why: "who는 the woman(단수)을 받아 is standing이에요." }
      ],
      rule: "사람 + who + 동사 / 사물 + which + 동사.",
      model: "The woman who is standing there is my aunt.", modelKo: "저기 서 있는 여자가 내 이모예요."
    },
    {
      id: "g-m10", stage: "master", structure: "relative", emoji: "🎧",
      ko: "이것은 내가 가장 좋아하는 노래예요.", hint: "사물을 꾸미는 관계대명사 which.",
      answer: ["This", "is", "the", "song", "which", "I", "like", "best"],
      traps: [
        { chip: "who", why: "사물(the song)에는 which를 써요." },
        { chip: "liking", why: "관계대명사 뒤에는 완전한 문장이 와요: I like best." }
      ],
      rule: "사물 + which + 주어 + 동사.",
      model: "This is the song which I like best.", modelKo: "이것은 내가 가장 좋아하는 노래예요."
    },
    {
      id: "g-m11", stage: "master", structure: "subjunctive", emoji: "💰",
      ko: "내가 부자라면 세계를 여행할 거예요.", hint: "가정법 과거에는 I were, 결과는 would.",
      answer: ["If", "I", "were", "rich", "I", "would", "travel", "the", "world"],
      traps: [
        { chip: "was", why: "가정법 과거에서는 주어가 I여도 were를 써요." },
        { chip: "will", why: "가정의 결과는 would + 동사원형으로 말해요." }
      ],
      rule: "If + 주어 + were, 주어 + would + 동사원형.",
      model: "If I were rich, I would travel the world.", modelKo: "내가 부자라면 세계를 여행할 거예요."
    },
    {
      id: "g-m12", stage: "master", structure: "subjunctive", emoji: "🌟",
      ko: "나는 네가 거기 있었으면 좋겠어.", hint: "I wish 뒤에는 were.",
      answer: ["I", "wish", "you", "were", "there"],
      traps: [
        { chip: "are", why: "이루어지지 않은 소망이라 I wish you were로 써요." },
        { chip: "is", why: "가정법에서는 you 뒤에도 were를 써요." }
      ],
      rule: "I wish + 주어 + were: 지금과 다른 소망.",
      model: "I wish you were there.", modelKo: "나는 네가 거기 있었으면 좋겠어."
    },
    {
      id: "g-m13", stage: "master", structure: "comparative", emoji: "📚",
      ko: "이 책은 저 책만큼 재미있어요.", hint: "「~만큼 …한」은 as + 원급 + as.",
      answer: ["This", "book", "is", "as", "interesting", "as", "that", "one"],
      traps: [
        { chip: "more", why: "as ~ as 사이에는 원급 interesting을 써요." },
        { chip: "than", why: "as ~ as 구문이에요. than은 비교급과 함께 써요." }
      ],
      rule: "as + 원급 + as: ~만큼 …하다.",
      model: "This book is as interesting as that one.", modelKo: "이 책은 저 책만큼 재미있어요."
    },
    {
      id: "g-m14", stage: "master", structure: "superlative", emoji: "🎬",
      ko: "이것은 내가 본 가장 좋은 영화예요.", hint: "최상급 best + have ever seen.",
      answer: ["This", "is", "the", "best", "movie", "I", "have", "ever", "seen"],
      traps: [
        { chip: "better", why: "여럿 중 가장 좋은 것은 최상급 best예요." },
        { chip: "saw", why: "「지금까지 본」은 have ever seen(현재완료)으로 말해요." }
      ],
      rule: "the + 최상급 + 명사 + I have ever seen.",
      model: "This is the best movie I have ever seen.", modelKo: "이것은 내가 본 가장 좋은 영화예요."
    },
    {
      id: "g-m15", stage: "master", structure: "so-that", emoji: "🧳",
      ko: "너무 무거워서 나는 그것을 들 수 없었어요.", hint: "so + 형용사 + that + 문장.",
      answer: ["It", "was", "so", "heavy", "that", "I", "couldn't", "lift", "it"],
      traps: [
        { chip: "too", why: "「너무 ~해서 …하다」는 so ~ that 구문이에요. too는 that과 짝이 안 맞아요." },
        { chip: "can't", why: "과거 이야기라 could를 써서 couldn't예요." }
      ],
      rule: "so + 형용사 + that + 주어 + 동사: 너무 ~해서 …하다.",
      model: "It was so heavy that I couldn't lift it.", modelKo: "너무 무거워서 나는 그것을 들 수 없었어요."
    },
    {
      id: "g-m16", stage: "master", structure: "indirect-question", emoji: "❓",
      ko: "그녀가 무엇을 원하는지 말해 주세요.", hint: "간접의문문은 「의문사 + 주어 + 동사」 순서.",
      answer: ["Please", "tell", "me", "what", "she", "wants"],
      traps: [
        { chip: "does", why: "간접의문문은 what she wants 어순이라 does를 쓰지 않아요." },
        { chip: "want", why: "she는 3인칭 단수라 wants를 써요." }
      ],
      rule: "의문사 + 주어 + 동사: what she wants.",
      model: "Please tell me what she wants.", modelKo: "그녀가 무엇을 원하는지 말해 주세요."
    }
  ];

  /* ---------- v34: 문법 태그(시제·관사·수일치 …) — 모든 문항에 붙입니다 ---------- */
  var STRUCTURE_TAGS = {
    "be-present": ["be동사", "현재", "수일치"], "be-past": ["be동사", "과거"],
    "verb-present": ["일반동사", "현재", "수일치"], "verb-past": ["일반동사", "과거"],
    "be-negative": ["be동사", "부정"], "verb-negative": ["일반동사", "부정", "과거"],
    plural: ["수일치", "단복수"], article: ["관사"], preposition: ["전치사"],
    future: ["시제", "미래", "조동사"], "be-going-to": ["시제", "미래"], progressive: ["시제", "진행"],
    perfect: ["시제", "완료"], modal: ["조동사"], infinitive: ["to부정사"], gerund: ["동명사"],
    passive: ["수동태", "시제"], relative: ["관계사"], subjunctive: ["가정법"],
    comparative: ["비교"], superlative: ["비교", "최상급"], "so-that": ["접속사", "구문"],
    "indirect-question": ["의문문", "어순"]
  };
  ITEMS.forEach(function (it) {
    if (!it.tags || !it.tags.length) it.tags = (STRUCTURE_TAGS[it.structure] || [STRUCTURES[it.structure] || it.structure]).slice();
  });

  /* ---------- v34: MRI급 서술형 레벨 진단(8영역 · 대표 10문항) ---------- */
  var MRI_DOMAINS = [
    { id: "be", ko: "be동사", emoji: "🙋" },
    { id: "verb", ko: "일반동사", emoji: "🏃" },
    { id: "tense", ko: "시제", emoji: "⏳" },
    { id: "article", ko: "관사", emoji: "🍏" },
    { id: "preposition", ko: "전치사", emoji: "⏰" },
    { id: "passive", ko: "수동태", emoji: "🌉" },
    { id: "relative", ko: "관계사", emoji: "🧑‍🏫" },
    { id: "subjunctive", ko: "가정법", emoji: "🤔" }
  ];
  var MRI_SET = [
    { id: "g-f1", domain: "be" },
    { id: "g-f3", domain: "verb" },
    { id: "g-f6", domain: "verb" },
    { id: "g-e4", domain: "tense" },
    { id: "g-f8", domain: "article" },
    { id: "g-f9", domain: "preposition" },
    { id: "g-e8", domain: "passive" },
    { id: "g-m1", domain: "relative" },
    { id: "g-m2", domain: "relative" },
    { id: "g-m3", domain: "subjunctive" }
  ];
  var DOMAIN_STRUCTURES = {
    be: ["be-present", "be-past", "be-negative"],
    verb: ["verb-present", "verb-past", "verb-negative"],
    tense: ["future", "be-going-to", "progressive", "perfect"],
    article: ["article"],
    preposition: ["preposition"],
    passive: ["passive"],
    relative: ["relative"],
    subjunctive: ["subjunctive"]
  };
  var MRI_LEVELS = [
    { min: 0, max: 3, lv: 1, ko: "Lv.1 기초 다지기", desc: "함정의 절반을 틀렸어요. 기초 9문장부터 차근차근 고쳐 보세요." },
    { min: 4, max: 5, lv: 2, ko: "Lv.2 기초 완성", desc: "기본기는 잡혔어요. 틀린 영역만 집중 훈련하면 금방 올라가요." },
    { min: 6, max: 7, lv: 3, ko: "Lv.3 중급 진입", desc: "함정을 잘 피하고 있어요. 취약 영역 1~2개만 다지면 중급 완성!" },
    { min: 8, max: 9, lv: 4, ko: "Lv.4 중급 완성", desc: "거의 다 맞혔어요. 남은 함정 하나만 잡으면 고급 도전!" },
    { min: 10, max: 10, lv: 5, ko: "Lv.5 고급 도전", desc: "10문항 만점이에요! 고급 문장과 서술형 쓰기로 넓혀 보세요." }
  ];

  function domainById(id) {
    for (var i = 0; i < MRI_DOMAINS.length; i++) if (MRI_DOMAINS[i].id === id) return MRI_DOMAINS[i];
    return null;
  }
  function domainName(id) { var d = domainById(id); return d ? d.ko : String(id || ""); }
  function mriSet() {
    var out = [];
    MRI_SET.forEach(function (e) {
      var it = byId(e.id);
      if (!it) return;
      out.push({ id: it.id, domain: e.domain, domainKo: domainName(e.domain), item: it });
    });
    return out;
  }
  function domainItems(id) {
    var structs = DOMAIN_STRUCTURES[id] || [];
    return ITEMS.filter(function (it) { return structs.indexOf(it.structure) >= 0; });
  }
  function tagsOf(item) { return item && item.tags ? item.tags.slice() : []; }
  /** MRI 진단 결과 요약 — 영역별 정답/문항 수, 점수(0~100), 취약 영역 순 정렬 */
  function mriSummary(answers) {
    var map = {};
    MRI_DOMAINS.forEach(function (d) { map[d.id] = { id: d.id, ko: d.ko, emoji: d.emoji, correct: 0, total: 0 }; });
    var list = Array.isArray(answers) ? answers : [];
    var right = 0;
    list.forEach(function (a) {
      if (!a || !map[a.domain]) return;
      map[a.domain].total += 1;
      if (a.ok) { map[a.domain].correct += 1; right += 1; }
    });
    var domains = MRI_DOMAINS.map(function (d) {
      var r = map[d.id];
      return {
        id: r.id, ko: r.ko, emoji: r.emoji, correct: r.correct, total: r.total,
        accuracy: r.total ? Math.round(r.correct / r.total * 100) : null
      };
    });
    var graded = domains.filter(function (d) { return d.total > 0; });
    var weak = graded.filter(function (d) { return d.accuracy < 100; })
      .sort(function (a, b) { return a.accuracy - b.accuracy || b.total - a.total; })
      .map(function (d) { return d.id; });
    var total = list.length;
    var score = total ? Math.round(right / total * 100) : 0;
    var lv = MRI_LEVELS[0];
    for (var i = 0; i < MRI_LEVELS.length; i++) if (right >= MRI_LEVELS[i].min && right <= MRI_LEVELS[i].max) { lv = MRI_LEVELS[i]; break; }
    return {
      total: total, correct: right, score: score,
      level: lv.lv, levelKo: lv.ko, levelDesc: lv.desc,
      domains: domains, weak: weak,
      graded: graded.length, perfect: graded.filter(function (d) { return d.accuracy === 100; }).length
    };
  }

  function byId(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
    return null;
  }

  function stageById(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i];
    return null;
  }

  function itemsOf(stage) {
    return ITEMS.filter(function (it) { return it.stage === stage; });
  }

  function structureName(sid) {
    return STRUCTURES[sid] || sid;
  }

  /** 정답 칩과 함정 칩을 섞은 보기 목록 (칩마다 고유 번호) */
  function chipsFor(item) {
    if (!item) return [];
    var list = [];
    item.answer.forEach(function (w, i) {
      list.push({ uid: "a" + i, text: w, ok: true });
    });
    (item.traps || []).forEach(function (t, i) {
      list.push({ uid: "t" + i, text: t.chip, ok: false, why: t.why });
    });
    if (C) list = C.shuffle(list);
    return list;
  }

  /**
   * 조립한 칩 배열을 채점합니다. 틀리면 자리별 이유를 돌려주고 다음으로 넘어가지 않습니다.
   * 반환: { ok, firstWrong, slots:[{text, expect, ok, why}], reasons:[...], wrongChips:[...] }
   */
  function check(item, picked) {
    var it = item || {};
    var ans = it.answer || [];
    var got = Array.isArray(picked) ? picked : [];
    var slots = [];
    var reasons = [];
    var wrongChips = [];
    var ok = got.length === ans.length;

    for (var i = 0; i < ans.length; i++) {
      var chip = got[i] || null;
      var text = chip ? String(chip.text) : "";
      var good = !!chip && text === ans[i];
      if (!good) ok = false;
      slots.push({
        text: text,
        expect: ans[i],
        ok: good,
        why: !chip ? "이 자리가 비었어요. ‘" + ans[i] + "’를 넣어 보세요."
          : good ? "" : "이 자리에는 ‘" + ans[i] + "’가 와요."
      });
      if (chip && !good) {
        if (!chip.ok && chip.why) wrongChips.push({ chip: text, why: chip.why });
        else if (!chip.ok) wrongChips.push({ chip: text, why: "이번 문장에는 쓰지 않는 말이에요." });
      }
    }
    got.forEach(function (c, i) {
      if (!c) return;
      if (!c.ok && wrongChips.every(function (w) { return w.chip !== c.text; })) {
        wrongChips.push({ chip: String(c.text), why: c.why || "이번 문장에는 쓰지 않는 말이에요." });
      }
      if (i >= ans.length && c.ok) {
        reasons.push("‘" + c.text + "’는 필요하지만 자리가 조금 달라요. 어순을 확인해 보세요.");
      }
    });

    if (!ok) {
      if (wrongChips.length) {
        wrongChips.forEach(function (w) { reasons.push("‘" + w.chip + "’ — " + w.why); });
      }
      var empty = slots.filter(function (s) { return !s.ok && !s.text; }).length;
      if (empty) reasons.push("빈자리 " + empty + "개를 채워야 문장이 완성돼요.");
      if (!wrongChips.length && !empty) reasons.push("어순이 달라요. 영어는 주어 → 동사 → 나머지 순서로 놓아요.");
    }
    return {
      ok: ok,
      slots: slots,
      reasons: reasons,
      wrongChips: wrongChips,
      model: it.model || ans.join(" "),
      rule: it.rule || ""
    };
  }

  /** 이번 문장을 간격 반복 복습 큐에 넣을 문항으로 만듭니다 (보기는 다른 문장). */
  function sipItem(item) {
    if (!item) return null;
    var others = ITEMS.filter(function (x) { return x.id !== item.id; }).map(function (x) { return x.model; });
    var idx = ITEMS.indexOf(item);
    var choices = [others[(idx * 3 + 1) % others.length], others[(idx * 5 + 4) % others.length], item.model]
      .filter(function (x, i, arr) { return x && arr.indexOf(x) === i; });
    if (C && choices.length > 2) choices = C.shuffle(choices);
    return {
      id: "grammar-" + item.id, lang: "en", source: "grammar", kind: "grammar",
      ask: "이 뜻에 맞는 영어 문장을 고르세요", prompt: item.ko, sub: structureName(item.structure),
      answer: item.model, choices: choices, reading: "", note: item.rule, speak: item.model, unitNo: 0
    };
  }

  /** 취약 구조 상위 n개 */
  function weak(structures, n) {
    var list = (structures || []).filter(function (s) { return s.tries > 0 && s.accuracy < 100; });
    return list.slice(0, n || 3);
  }

  global.KING_GRAMMAR = {
    stages: STAGES,
    items: ITEMS,
    structures: STRUCTURES,
    byId: byId,
    stageById: stageById,
    itemsOf: itemsOf,
    structureName: structureName,
    chipsFor: chipsFor,
    check: check,
    sipItem: sipItem,
    weak: weak,
    /* v34: 문법 태그 · MRI급 서술형 진단 */
    structureTags: STRUCTURE_TAGS,
    tagsOf: tagsOf,
    mriDomains: MRI_DOMAINS,
    mriSet: MRI_SET.slice(),
    mriItems: mriSet,
    mriSummary: mriSummary,
    mriLevels: MRI_LEVELS,
    domainById: domainById,
    domainName: domainName,
    domainItems: domainItems
  };
})(typeof window !== "undefined" ? window : this);
