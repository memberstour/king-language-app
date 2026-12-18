/* 킹링고 — v25 최선어학원식 3종
 *  1) 순환 통합 코스(Circular 4-Skill) — 공통 주제 안에서
 *     ① 어원 기반 어휘(접두사·어근·접미사 분해) → ② 읽기·듣기(TTS+이해 퀴즈)
 *     → ③ 말하기 → ④ 에세이 쓰기로 4대 영역을 한 바퀴 도는 코스
 *  2) 어원 GRAVOCA — 접두사·어근·접미사 카드
 *  3) 2중 에세이 첨삭 — ① 문법 단위 교정(시제·관사·수일치…) + ② 의미·원어민 자연스러움 첨삭
 *     + 강점/약점 코멘트
 * DOM에 의존하지 않습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  function clamp(n, lo, hi) {
    if (C && C.clamp) return C.clamp(n, lo, hi);
    return Math.max(lo, Math.min(hi, n));
  }
  function trim(s) { return String(s === null || typeof s === "undefined" ? "" : s).replace(/\s+/g, " ").trim(); }
  function words(s) { var t = trim(s); return t ? t.split(" ") : []; }
  function sentences(s) {
    var t = trim(s);
    if (!t) return [];
    return t.split(/[.!?]+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 0; });
  }
  function hasWord(text, w) {
    var t = " " + String(text || "").toLowerCase().replace(/[^a-z' -]/g, " ") + " ";
    return t.indexOf(" " + String(w).toLowerCase() + " ") >= 0;
  }

  var PART_KO = { prefix: "접두사", root: "어근", suffix: "접미사", word: "낱말" };

  /* ============================================================
   * 주제 6개 — 환경 · AI · 여행 · 경제 · 건강 · 미디어
   * 각 주제: 어원 어휘 6개 → 읽기 → 듣기 → 말하기 → 에세이 프롬프트
   * ============================================================ */
  var TOPICS = [
    {
      id: "env", no: 1, ko: "환경", en: "Environment", emoji: "🌱", tint: "green",
      summary: "우리가 매일 쓰는 말로 지구를 지키는 표현을 익혀요.",
      vocab: [
        {
          word: "environment", pos: "명사", ko: "환경",
          parts: [{ t: "root", x: "environ", m: "둘러싸다" }, { t: "suffix", x: "-ment", m: "명사(상태·결과)" }],
          note: "en(둘러) + viron(돌다) → 나를 둘러싼 모든 것.",
          ex: "We should protect the environment.", exKo: "우리는 환경을 보호해야 해요."
        },
        {
          word: "protect", pos: "동사", ko: "보호하다",
          parts: [{ t: "prefix", x: "pro-", m: "앞에·위해" }, { t: "root", x: "tect", m: "덮다" }],
          note: "앞에서 덮어 가려 주다 → 보호하다.",
          ex: "We must protect the forest.", exKo: "우리는 숲을 보호해야 해요."
        },
        {
          word: "recycle", pos: "동사", ko: "재활용하다",
          parts: [{ t: "prefix", x: "re-", m: "다시" }, { t: "root", x: "cycle", m: "순환·자전거" }],
          note: "다시 한 바퀴 돌리다 → 재활용하다.",
          ex: "I recycle paper and bottles.", exKo: "나는 종이와 병을 재활용해요."
        },
        {
          word: "pollution", pos: "명사", ko: "오염",
          parts: [{ t: "root", x: "pollut", m: "더럽히다" }, { t: "suffix", x: "-ion", m: "명사(행동·상태)" }],
          note: "더럽히는 일 → 오염.",
          ex: "Air pollution is getting worse.", exKo: "대기 오염이 점점 심해지고 있어요."
        },
        {
          word: "sustainable", pos: "형용사", ko: "지속 가능한",
          parts: [{ t: "root", x: "sustain", m: "유지하다" }, { t: "suffix", x: "-able", m: "~할 수 있는" }],
          note: "계속 유지할 수 있는 → 지속 가능한.",
          ex: "We need sustainable energy.", exKo: "우리는 지속 가능한 에너지가 필요해요."
        },
        {
          word: "reduce", pos: "동사", ko: "줄이다",
          parts: [{ t: "prefix", x: "re-", m: "뒤로" }, { t: "root", x: "duce", m: "이끌다" }],
          note: "뒤로 끌어당기다 → 줄이다.",
          ex: "Reduce, reuse, and recycle.", exKo: "줄이고, 다시 쓰고, 재활용해요."
        }
      ],
      reading: {
        title: "A Small Habit for the Earth",
        paragraphs: [
          "Every morning, Jina turns off the tap while she brushes her teeth. It seems like a small thing, but she saves about six liters of water each time.",
          "Her family also uses cloth bags instead of plastic bags. Last year, they used more than five hundred plastic bags. This year, they have used none.",
          "Small habits do not change the world in one day. But when millions of people do them together, the environment becomes cleaner and healthier."
        ],
        questions: [
          { q: "What is the main idea of this passage?", choices: ["Small daily habits can help the environment.", "Plastic bags are stronger than cloth bags.", "Brushing teeth takes six minutes.", "Jina's family moved to a new house."], answer: 0, why: "The last paragraph says small habits together make the environment cleaner and healthier." },
          { q: "How did Jina save water?", choices: ["She stopped drinking water.", "She turned off the tap while brushing her teeth.", "She bought a new water bottle.", "She watered the plants at night."], answer: 1, why: "The first sentence says she turns off the tap while she brushes her teeth." },
          { q: "How many plastic bags did Jina's family use this year?", choices: ["Five hundred", "Six", "None", "One hundred"], answer: 2, why: "The passage says they have used none this year." }
        ]
      },
      listening: {
        title: "River Clean-up Day",
        script: "Last Saturday, my family joined a clean-up at the river. We picked up thirty plastic bottles in one hour. My little brother found an old shoe! Next time, I will bring my own bag and gloves.",
        questions: [
          { q: "When did the family clean the river?", choices: ["Last Sunday", "Last Saturday", "This morning", "Last month"], answer: 1, why: "The speaker says 'Last Saturday'." },
          { q: "How many bottles did they pick up?", choices: ["Thirteen", "Thirty", "Three", "One hundred"], answer: 1, why: "They picked up thirty plastic bottles." }
        ]
      },
      speaking: [
        { q: "What do you do to save energy at home?", model: "I turn off the lights when I leave a room.", hints: ["turn off the lights", "when I leave"] },
        { q: "Why is recycling important?", model: "Recycling is important because it reduces pollution and saves resources.", hints: ["because", "reduces pollution"] },
        { q: "What is one thing we can change at school?", model: "We can use cloth bags and recycle paper at school.", hints: ["We can", "recycle paper"] }
      ],
      essay: {
        prompt: "What can we do to protect the environment? Write 3 to 5 sentences.",
        ko: "환경을 보호하기 위해 우리가 할 수 있는 일을 3~5문장으로 쓰세요.",
        minWords: 25,
        model: "The environment is important because we live in it. First, we should reduce plastic waste by using cloth bags. Second, we can save energy by turning off the lights when we leave. If everyone makes small habits, we can protect the Earth together."
      }
    },
    {
      id: "ai", no: 2, ko: "AI", en: "Artificial Intelligence", emoji: "🤖", tint: "blue",
      summary: "AI를 설명하는 어원 낱말과 함께 찬반 생각을 영어로 펼쳐요.",
      vocab: [
        {
          word: "artificial", pos: "형용사", ko: "인공의",
          parts: [{ t: "root", x: "art", m: "기술·재주" }, { t: "root", x: "fic", m: "만들다" }, { t: "suffix", x: "-ial", m: "형용사" }],
          note: "사람의 재주로 만들어진 → 인공의.",
          ex: "Artificial intelligence is changing our lives.", exKo: "인공지능이 우리 삶을 바꾸고 있어요."
        },
        {
          word: "intelligence", pos: "명사", ko: "지능",
          parts: [{ t: "prefix", x: "intel-", m: "사이에" }, { t: "root", x: "lig", m: "고르다" }, { t: "suffix", x: "-ence", m: "명사(상태)" }],
          note: "여러 정보 사이에서 고르는 힘 → 지능.",
          ex: "Her intelligence helps her solve problems.", exKo: "그녀의 지능이 문제 해결을 도와요."
        },
        {
          word: "predict", pos: "동사", ko: "예측하다",
          parts: [{ t: "prefix", x: "pre-", m: "앞에" }, { t: "root", x: "dict", m: "말하다" }],
          note: "미리 말하다 → 예측하다.",
          ex: "The app can predict the weather.", exKo: "그 앱은 날씨를 예측할 수 있어요."
        },
        {
          word: "automatic", pos: "형용사", ko: "자동의",
          parts: [{ t: "prefix", x: "auto-", m: "스스로" }, { t: "root", x: "mat", m: "생각·움직임" }, { t: "suffix", x: "-ic", m: "형용사" }],
          note: "스스로 움직이는 → 자동의.",
          ex: "The automatic door opened by itself.", exKo: "자동문이 저절로 열렸어요."
        },
        {
          word: "innovate", pos: "동사", ko: "혁신하다",
          parts: [{ t: "prefix", x: "in-", m: "안에" }, { t: "root", x: "nov", m: "새롭다" }, { t: "suffix", x: "-ate", m: "동사" }],
          note: "안에 새것을 들이다 → 혁신하다.",
          ex: "Students should learn to innovate.", exKo: "학생들은 혁신하는 법을 배워야 해요."
        },
        {
          word: "digital", pos: "형용사", ko: "디지털의",
          parts: [{ t: "root", x: "digit", m: "손가락·숫자" }, { t: "suffix", x: "-al", m: "형용사" }],
          note: "손가락으로 세는 숫자와 관련된 → 디지털의.",
          ex: "We live in a digital world.", exKo: "우리는 디지털 세상에 살고 있어요."
        }
      ],
      reading: {
        title: "How AI Learns",
        paragraphs: [
          "A child learns to tell a cat from a dog by seeing many animals. AI learns in a similar way. It looks at thousands of examples and finds patterns.",
          "For example, an AI program read a million photos to learn what a traffic light looks like. Now it can recognize one in a second.",
          "However, AI can make mistakes. That is why people must check its answers, especially in medicine or law."
        ],
        questions: [
          { q: "How does AI learn?", choices: ["It reads one book.", "It looks at many examples and finds patterns.", "A teacher tells it every answer.", "It sleeps for a long time."], answer: 1, why: "The first paragraph says AI looks at thousands of examples and finds patterns." },
          { q: "Why must people check AI's answers?", choices: ["Because AI is always right.", "Because AI can make mistakes.", "Because AI is too slow.", "Because AI cannot read."], answer: 1, why: "The last paragraph says AI can make mistakes and people must check." }
        ]
      },
      listening: {
        title: "My Robot Helper",
        script: "Our class has a small robot. It can answer questions and read books aloud. Yesterday it helped me study English words for twenty minutes. I think it is a useful helper, not a teacher.",
        questions: [
          { q: "What did the robot do yesterday?", choices: ["It cleaned the classroom.", "It helped the speaker study English words.", "It played music.", "It fixed a computer."], answer: 1, why: "The speaker says it helped me study English words." },
          { q: "What does the speaker think the robot is?", choices: ["A teacher", "A useful helper", "A toy", "A friend from space"], answer: 1, why: "The speaker says 'a useful helper, not a teacher'." }
        ]
      },
      speaking: [
        { q: "What is AI good at?", model: "AI is good at finding patterns and saving time.", hints: ["good at", "finding patterns"] },
        { q: "How did you use AI today?", model: "I used AI to check my English sentences.", hints: ["I used AI to", "check"] },
        { q: "Can AI replace teachers? Why?", model: "I do not think AI can replace teachers because teachers care about students.", hints: ["I do not think", "because"] }
      ],
      essay: {
        prompt: "Do you think AI makes our lives better? Write 3 to 5 sentences with your reasons.",
        ko: "AI가 우리 삶을 더 낫게 만드는지 이유와 함께 3~5문장으로 쓰세요.",
        minWords: 25,
        model: "I think AI makes our lives better. First, it saves time because it can find information quickly. Second, it helps students study English with instant feedback. However, we should check its answers because AI can make mistakes."
      }
    },
    {
      id: "travel", no: 3, ko: "여행", en: "Travel", emoji: "✈️", tint: "orange",
      summary: "여행의 설렘을 어원 낱말로 배우고, 여행 경험을 영어로 남겨요.",
      vocab: [
        {
          word: "journey", pos: "명사", ko: "여행·여정",
          parts: [{ t: "root", x: "journ", m: "하루·날" }, { t: "suffix", x: "-ey", m: "명사" }],
          note: "하루치 길 → 하루의 여정.",
          ex: "The journey took three days.", exKo: "그 여정은 사흘이 걸렸어요."
        },
        {
          word: "transport", pos: "명사·동사", ko: "수송·수송하다",
          parts: [{ t: "prefix", x: "trans-", m: "건너" }, { t: "root", x: "port", m: "나르다" }],
          note: "건너편으로 나르다 → 수송.",
          ex: "Public transport is cheap in this city.", exKo: "이 도시는 대중교통이 싸요."
        },
        {
          word: "destination", pos: "명사", ko: "목적지",
          parts: [{ t: "prefix", x: "de-", m: "완전히" }, { t: "root", x: "stin", m: "서다·정하다" }, { t: "suffix", x: "-ation", m: "명사" }],
          note: "도착하도록 정해 둔 곳 → 목적지.",
          ex: "Our destination is Jeju Island.", exKo: "우리 목적지는 제주도예요."
        },
        {
          word: "explore", pos: "동사", ko: "탐험하다",
          parts: [{ t: "prefix", x: "ex-", m: "밖으로" }, { t: "root", x: "plore", m: "찾아 다니다" }],
          note: "밖으로 찾아 나서다 → 탐험하다.",
          ex: "We explored the old town on foot.", exKo: "우리는 걸어서 옛 마을을 탐험했어요."
        },
        {
          word: "arrive", pos: "동사", ko: "도착하다",
          parts: [{ t: "prefix", x: "ar-", m: "~로(ad-)" }, { t: "root", x: "rive", m: "강둑" }],
          note: "배가 강둑에 닿다 → 도착하다.",
          ex: "We arrived at the station at noon.", exKo: "우리는 정오에 역에 도착했어요."
        },
        {
          word: "itinerary", pos: "명사", ko: "여행 일정표",
          parts: [{ t: "root", x: "itiner", m: "길·여행" }, { t: "suffix", x: "-ary", m: "명사(것)" }],
          note: "길을 적어 둔 것 → 여행 일정표.",
          ex: "I made an itinerary for our trip.", exKo: "나는 우리 여행 일정표를 만들었어요."
        }
      ],
      reading: {
        title: "A Weekend in Busan",
        paragraphs: [
          "Last month, Mina and her father took a train to Busan. The trip took two hours and forty minutes. They arrived at noon and ate fresh fish at a market near the station.",
          "In the afternoon, they walked along Haeundae Beach. The sea was blue and the wind was cool. Mina took many photos of the waves.",
          "On Sunday, they visited a small village with colorful houses. Mina said, 'The best part of travel is meeting new places with someone you love.'"
        ],
        questions: [
          { q: "How did Mina and her father go to Busan?", choices: ["By bus", "By train", "By plane", "By car"], answer: 1, why: "The first sentence says they took a train to Busan." },
          { q: "What did they do at Haeundae Beach?", choices: ["They ate fresh fish.", "They walked along the beach and took photos.", "They visited a museum.", "They rode bicycles."], answer: 1, why: "The second paragraph says they walked along Haeundae Beach and Mina took many photos." }
        ]
      },
      listening: {
        title: "Train Announcement",
        script: "Good morning, passengers. The train to Daegu will leave from platform four at nine thirty. Please have your tickets ready. The journey takes about one hour and fifty minutes.",
        questions: [
          { q: "Which platform does the train leave from?", choices: ["Three", "Four", "Five", "Nine"], answer: 1, why: "The announcement says platform four." },
          { q: "How long does the journey take?", choices: ["One hour", "One hour and fifty minutes", "Two hours", "Nine hours"], answer: 1, why: "The announcement says about one hour and fifty minutes." }
        ]
      },
      speaking: [
        { q: "What is the best place you have visited?", model: "The best place I have visited is Gyeongju because it has many old temples.", hints: ["The best place", "because"] },
        { q: "How do you plan a trip?", model: "I make an itinerary and check the transport first.", hints: ["itinerary", "transport"] },
        { q: "What do you always bring on a trip?", model: "I always bring my camera and a small map.", hints: ["I always bring"] }
      ],
      essay: {
        prompt: "Describe the best trip you have ever taken. Write 3 to 5 sentences.",
        ko: "가장 좋았던 여행을 3~5문장으로 묘사해 보세요.",
        minWords: 25,
        model: "The best trip I have ever taken was to Gyeongju with my family. We arrived in the morning and explored old temples on foot. My favorite part was eating lunch near the lake. I want to go back because the city was peaceful and beautiful."
      }
    },
    {
      id: "economy", no: 4, ko: "경제", en: "Economy", emoji: "💰", tint: "yellow",
      summary: "경제의 기본 낱말을 어원으로 풀고, 용돈과 저축 이야기를 써요.",
      vocab: [
        {
          word: "economy", pos: "명사", ko: "경제",
          parts: [{ t: "root", x: "eco", m: "집" }, { t: "root", x: "nom", m: "관리·법칙" }, { t: "suffix", x: "-y", m: "명사" }],
          note: "집을 관리하는 법 → 살림 → 경제.",
          ex: "The economy is growing slowly.", exKo: "경제가 천천히 자라고 있어요."
        },
        {
          word: "budget", pos: "명사", ko: "예산",
          parts: [{ t: "root", x: "bouge", m: "가죽 가방" }, { t: "suffix", x: "-et", m: "작은" }],
          note: "작은 가죽 가방에 돈을 넣어 두다 → 예산.",
          ex: "We have a small budget for the trip.", exKo: "우리는 여행에 쓸 예산이 적어요."
        },
        {
          word: "invest", pos: "동사", ko: "투자하다",
          parts: [{ t: "prefix", x: "in-", m: "안에" }, { t: "root", x: "vest", m: "옷 입다" }],
          note: "돈에 옷을 입혀 안에 넣다 → 투자하다.",
          ex: "They invest money in new ideas.", exKo: "그들은 새 아이디어에 돈을 투자해요."
        },
        {
          word: "profit", pos: "명사", ko: "이익",
          parts: [{ t: "prefix", x: "pro-", m: "앞에·위해" }, { t: "root", x: "fit", m: "만들다" }],
          note: "앞으로 더 만들어 내는 것 → 이익.",
          ex: "The shop makes a small profit.", exKo: "그 가게는 작은 이익을 내요."
        },
        {
          word: "value", pos: "명사", ko: "가치",
          parts: [{ t: "root", x: "val", m: "값어치" }, { t: "suffix", x: "-ue", m: "명사" }],
          note: "물건이 지닌 값어치 → 가치.",
          ex: "This coin has great value.", exKo: "이 동전은 큰 가치가 있어요."
        },
        {
          word: "consume", pos: "동사", ko: "소비하다",
          parts: [{ t: "prefix", x: "con-", m: "함께·완전히" }, { t: "root", x: "sume", m: "취하다" }],
          note: "완전히 가져다 쓰다 → 소비하다.",
          ex: "We consume too much electricity.", exKo: "우리는 전기를 너무 많이 소비해요."
        }
      ],
      reading: {
        title: "Needs and Wants",
        paragraphs: [
          "Every week, Jun receives ten dollars for helping at home. At first, he spent all of it on candy and games. Now he writes a budget before he buys anything.",
          "He puts half of his money in a piggy bank. That money is for things he needs, like pencils and bus fare. The other half is for things he wants, like a movie ticket.",
          "Jun says, 'A budget is not about saying no to everything. It is about knowing what has real value.'"
        ],
        questions: [
          { q: "What does Jun do before he buys anything?", choices: ["He writes a budget.", "He asks his teacher.", "He borrows money.", "He visits the bank."], answer: 0, why: "The first paragraph says he writes a budget before he buys anything." },
          { q: "What does Jun think a budget is about?", choices: ["Saying no to everything", "Knowing what has real value", "Getting more candy", "Saving every dollar"], answer: 1, why: "The last sentence says a budget is about knowing what has real value." }
        ]
      },
      listening: {
        title: "Piggy Bank Story",
        script: "My grandmother gave me a piggy bank when I was seven. Every week, I put a coin inside. I am saving for a bicycle. So far, I have fifty thousand won. I think I need three more months.",
        questions: [
          { q: "What is the speaker saving for?", choices: ["A piggy bank", "A bicycle", "A book", "A trip"], answer: 1, why: "The speaker says 'I am saving for a bicycle'." },
          { q: "How much has the speaker saved?", choices: ["Fifty dollars", "Fifty thousand won", "Three dollars", "Seven thousand won"], answer: 1, why: "The speaker says 'I have fifty thousand won'." }
        ]
      },
      speaking: [
        { q: "How do you spend your pocket money?", model: "I spend half of my pocket money on snacks and save the rest.", hints: ["half of", "save the rest"] },
        { q: "Why is saving money important?", model: "Saving money is important because it helps us prepare for the future.", hints: ["because", "prepare for"] },
        { q: "What is the difference between a need and a want?", model: "A need is something we must have, and a want is something nice to have.", hints: ["must have", "nice to have"] }
      ],
      essay: {
        prompt: "Should students learn how to save money at school? Write 3 to 5 sentences.",
        ko: "학교에서 돈을 모으는 법을 배워야 하는지 3~5문장으로 쓰세요.",
        minWords: 25,
        model: "I think students should learn how to save money at school. First, we need to know the value of money before we spend it. Second, a small budget helps us prepare for the future. If we start early, saving becomes a good habit."
      }
    },
    {
      id: "health", no: 5, ko: "건강", en: "Health", emoji: "🫀", tint: "rose",
      summary: "몸과 마음의 건강을 어원 낱말로 배우고, 내 건강 습관을 써요.",
      vocab: [
        {
          word: "health", pos: "명사", ko: "건강",
          parts: [{ t: "root", x: "heal", m: "온전하게 하다" }, { t: "suffix", x: "-th", m: "명사(상태)" }],
          note: "온전한 상태 → 건강.",
          ex: "Good sleep is important for your health.", exKo: "좋은 잠은 건강에 중요해요."
        },
        {
          word: "exercise", pos: "명사·동사", ko: "운동",
          parts: [{ t: "prefix", x: "ex-", m: "밖으로" }, { t: "root", x: "ercise", m: "안에 두다 → 꺼내 움직이다" }],
          note: "힘을 밖으로 꺼내 움직이다 → 운동.",
          ex: "I exercise for thirty minutes every day.", exKo: "나는 매일 30분씩 운동해요."
        },
        {
          word: "nutrition", pos: "명사", ko: "영양",
          parts: [{ t: "root", x: "nutri", m: "먹여 키우다" }, { t: "suffix", x: "-tion", m: "명사" }],
          note: "몸을 먹여 키우는 일 → 영양.",
          ex: "Vegetables give us good nutrition.", exKo: "채소는 우리에게 좋은 영양을 줘요."
        },
        {
          word: "relax", pos: "동사", ko: "긴장을 풀다",
          parts: [{ t: "prefix", x: "re-", m: "다시" }, { t: "root", x: "lax", m: "느슨한" }],
          note: "다시 느슨하게 하다 → 긴장을 풀다.",
          ex: "I relax by listening to music.", exKo: "나는 음악을 들으며 긴장을 풀어요."
        },
        {
          word: "prevent", pos: "동사", ko: "예방하다",
          parts: [{ t: "prefix", x: "pre-", m: "앞에" }, { t: "root", x: "vent", m: "오다" }],
          note: "병이 오기 전에 막다 → 예방하다.",
          ex: "Washing hands can prevent colds.", exKo: "손을 씻으면 감기를 예방할 수 있어요."
        },
        {
          word: "recover", pos: "동사", ko: "회복하다",
          parts: [{ t: "prefix", x: "re-", m: "다시" }, { t: "root", x: "cover", m: "덮다·되찾다" }],
          note: "다시 건강을 되찾다 → 회복하다.",
          ex: "She will recover in a few days.", exKo: "그녀는 며칠 안에 회복할 거예요."
        }
      ],
      reading: {
        title: "Sleep Is Your Superpower",
        paragraphs: [
          "When we sleep, our bodies repair themselves. That is why we feel tired after a late night. For students, eight to ten hours of sleep is enough to stay healthy.",
          "Screens are a common problem. The blue light from a phone tells our brain that it is still daytime. If you want to sleep well, turn off your phone an hour before bed.",
          "Sleep also helps us remember what we studied. A short sleep after a test is not a waste of time. It is a part of learning."
        ],
        questions: [
          { q: "Why is sleep called a superpower?", choices: ["It lets us fly.", "It helps our bodies repair and helps us remember.", "It makes homework easy.", "It stops time."], answer: 1, why: "The passage says our bodies repair themselves during sleep and it helps us remember." },
          { q: "What should you do an hour before bed?", choices: ["Drink coffee", "Turn off your phone", "Watch a movie", "Study all night"], answer: 1, why: "The second paragraph says to turn off your phone an hour before bed." }
        ]
      },
      listening: {
        title: "Doctor's Advice",
        script: "You have a light cold, so you do not need medicine. Drink warm water and sleep eight hours. Try to exercise a little tomorrow. If you still feel bad on Friday, please come back.",
        questions: [
          { q: "What does the doctor tell the patient to drink?", choices: ["Cold juice", "Warm water", "Milk", "Tea"], answer: 1, why: "The doctor says 'Drink warm water'." },
          { q: "When should the patient come back if not better?", choices: ["Tomorrow", "On Friday", "Next month", "Never"], answer: 1, why: "The doctor says 'If you still feel bad on Friday, please come back'." }
        ]
      },
      speaking: [
        { q: "What is your healthiest habit?", model: "My healthiest habit is walking for thirty minutes every evening.", hints: ["My healthiest habit"] },
        { q: "How do you relax after school or work?", model: "I relax by listening to music and stretching.", hints: ["I relax by"] },
        { q: "What can we do to prevent colds in winter?", model: "We can wash our hands often and sleep enough to prevent colds.", hints: ["We can", "to prevent"] }
      ],
      essay: {
        prompt: "What is the healthiest habit you have? How does it help you? Write 3 to 5 sentences.",
        ko: "가장 건강한 습관과 그것이 나를 어떻게 돕는지 3~5문장으로 쓰세요.",
        minWords: 25,
        model: "The healthiest habit I have is sleeping eight hours every night. It helps me concentrate in class because I do not feel tired. I also exercise for twenty minutes after school. These small habits protect my health and make me happier."
      }
    },
    {
      id: "media", no: 6, ko: "미디어", en: "Media", emoji: "📱", tint: "purple",
      summary: "소식과 정보를 어원으로 풀고, 뉴스를 바르게 읽는 힘을 길러요.",
      vocab: [
        {
          word: "communicate", pos: "동사", ko: "소통하다",
          parts: [{ t: "prefix", x: "com-", m: "함께" }, { t: "root", x: "munic", m: "나누다·공유하다" }, { t: "suffix", x: "-ate", m: "동사" }],
          note: "함께 나누다 → 소통하다.",
          ex: "We communicate with friends by text.", exKo: "우리는 문자로 친구와 소통해요."
        },
        {
          word: "information", pos: "명사", ko: "정보",
          parts: [{ t: "prefix", x: "in-", m: "안에" }, { t: "root", x: "form", m: "형태" }, { t: "suffix", x: "-ation", m: "명사" }],
          note: "머릿속에 형태를 갖추다 → 정보.",
          ex: "The internet gives us much information.", exKo: "인터넷은 우리에게 많은 정보를 줘요."
        },
        {
          word: "media", pos: "명사", ko: "미디어·매체",
          parts: [{ t: "root", x: "medi", m: "중간" }, { t: "suffix", x: "-a", m: "복수 명사" }],
          note: "사이에서 전하는 것 → 매체.",
          ex: "Social media spreads news quickly.", exKo: "소셜 미디어는 소식을 빠르게 퍼뜨려요."
        },
        {
          word: "advertise", pos: "동사", ko: "광고하다",
          parts: [{ t: "prefix", x: "ad-", m: "~을 향해" }, { t: "root", x: "vert", m: "돌다" }, { t: "suffix", x: "-ise", m: "동사" }],
          note: "사람 쪽으로 돌리다 → 눈을 돌리게 하다 → 광고하다.",
          ex: "They advertise the new phone on TV.", exKo: "그들은 새 휴대폰을 TV에 광고해요."
        },
        {
          word: "express", pos: "동사", ko: "표현하다",
          parts: [{ t: "prefix", x: "ex-", m: "밖으로" }, { t: "root", x: "press", m: "누르다" }],
          note: "안에 있는 생각을 밖으로 누르듯 내보내다 → 표현하다.",
          ex: "It is good to express your opinion.", exKo: "의견을 표현하는 것은 좋아요."
        },
        {
          word: "audience", pos: "명사", ko: "청중·시청자",
          parts: [{ t: "root", x: "audi", m: "듣다" }, { t: "suffix", x: "-ence", m: "명사" }],
          note: "듣는 사람들 → 청중.",
          ex: "The audience clapped loudly.", exKo: "청중이 크게 박수쳤어요."
        }
      ],
      reading: {
        title: "News You Can Trust",
        paragraphs: [
          "Every day, we see hundreds of short messages online. Some are true, and some are not. Most of them were written quickly to get our attention.",
          "Before you share a post, ask three questions. Who wrote it? What is the evidence? Is another news site reporting the same thing?",
          "A good reader does not believe everything at once. Instead, a good reader checks the information and then expresses an opinion with reasons."
        ],
        questions: [
          { q: "What should you do before you share a post?", choices: ["Ask three questions about it.", "Share it quickly.", "Delete all your messages.", "Believe it at once."], answer: 0, why: "The second paragraph says to ask three questions before you share a post." },
          { q: "What does a good reader do?", choices: ["Believes everything", "Checks the information and gives reasons", "Never reads news", "Writes many posts"], answer: 1, why: "The last paragraph says a good reader checks the information and expresses an opinion with reasons." }
        ]
      },
      listening: {
        title: "School Broadcast",
        script: "Good afternoon, everyone. This is the school broadcast. Tomorrow the library will close at two o'clock for cleaning. Books can be returned next Monday. Thank you for listening.",
        questions: [
          { q: "Why will the library close early tomorrow?", choices: ["For a test", "For cleaning", "For a holiday", "For a new book show"], answer: 1, why: "The broadcast says the library will close at two for cleaning." },
          { q: "When can books be returned?", choices: ["Tomorrow", "Next Monday", "At two o'clock", "Never"], answer: 1, why: "The broadcast says books can be returned next Monday." }
        ]
      },
      speaking: [
        { q: "What is your favorite way to get information?", model: "My favorite way to get information is reading a newspaper online.", hints: ["My favorite way", "is"] },
        { q: "How can we tell real news from fake news?", model: "We can tell real news from fake news by checking who wrote it and looking for evidence.", hints: ["by checking", "evidence"] },
        { q: "Why is it important to express your opinion?", model: "It is important to express my opinion because others can understand my ideas.", hints: ["because", "my ideas"] }
      ],
      essay: {
        prompt: "How can we tell real news from fake news? Write 3 to 5 sentences.",
        ko: "진짜 뉴스와 가짜 뉴스를 어떻게 구별할지 3~5문장으로 쓰세요.",
        minWords: 25,
        model: "We can tell real news from fake news in three ways. First, we should check who wrote it and what evidence they have. Second, we can compare the story with other news sites. Finally, if we express an opinion, we must give reasons instead of just believing a post."
      }
    }
  ];

  function topicById(id) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i];
    return TOPICS[0];
  }

  /* ============================================================
   * 어원 분해 카드
   * ============================================================ */
  function partLabel(part) {
    return PART_KO[part && part.t] || "낱말";
  }
  function partsOf(vocabItem) {
    return (vocabItem && vocabItem.parts) || [];
  }
  /** 어원 분해를 "environ(둘러싸다) + -ment(명사)"처럼 한 줄로 */
  function breakdown(vocabItem) {
    return partsOf(vocabItem).map(function (p) {
      return p.x + "(" + p.m + ")";
    }).join(" + ");
  }
  /** 낱말의 첫 조각(접두사·어근)을 강조해 보여 줄 때 쓰는 라벨 */
  function partsText(vocabItem) {
    return partsOf(vocabItem).map(function (p) {
      return partLabel(p) + " " + p.x + " = " + p.m;
    });
  }

  /* ============================================================
   * 2중 에세이 첨삭
   *  1단계: 문법 단위 교정 (시제·관사·수일치·대소문자·철자·문장부호)
   *  2단계: 의미·원어민 자연스러움 첨삭 + 강점/약점 코멘트
   * ============================================================ */
  var VOWEL_SOUND_EXCEPTIONS = /^(uni|use|user|usual|euro|eu|one|once)/i;

  var IRREGULAR_PAST = {
    go: "went", come: "came", eat: "ate", see: "saw", meet: "met", take: "took",
    make: "made", buy: "bought", get: "got", have: "had", do: "did"
  };
  var BASE_VERB = {
    went: "go", ate: "eat", saw: "see", came: "come", took: "take", made: "make",
    bought: "buy", got: "get", had: "have", did: "do", met: "meet"
  };
  var THIRD_SINGULAR = {
    go: "goes", do: "does", have: "has", study: "studies", watch: "watches",
    play: "plays", say: "says", carry: "carries", try: "tries", wash: "washes",
    teach: "teaches", fix: "fixes"
  };
  var PLURALS = {
    book: "books", apple: "apples", student: "students", friend: "friends", tree: "trees",
    person: "people", car: "cars", bottle: "bottles", bag: "bags", day: "days", thing: "things"
  };
  function thirdS(v) { return THIRD_SINGULAR[v] || (v + "s"); }
  function pluralOf(w) { return PLURALS[w] || (w + "s"); }

  var GRAMMAR_RULES = [
    {
      re: /\bi\b/g, to: "I", tag: "대소문자",
      why: "'나'를 뜻하는 I는 언제나 대문자로 써요."
    },
    {
      re: /\bcan\s+not\b/gi, to: "cannot", tag: "조동사",
      why: "can not은 cannot 또는 can't로 한 낱말로 써요."
    },
    {
      re: /\b(can|should|must|will|would|may)\s+to\s+([a-z]+)/gi, to: "$1 $2", tag: "조동사",
      why: "조동사(can, should, must) 뒤에는 to를 붙이지 않아요."
    },
    {
      re: /\b(he|she|it)\s+don't\b/gi, to: "$1 doesn't", tag: "수일치",
      why: "he·she·it 뒤에는 doesn't를 써요."
    },
    {
      re: /\b(he|she|it)\s+(go|do|have|make|like|want|need|take|come|play|study|watch|eat|live|get|say|help|work|start|stop|open|close|read|write|run|sit|stand|think|know|feel|look|love|hate|give|tell|show|use|find|keep|leave|call|ask|try|put|bring|buy|sell|send|teach|mean)\b/gi,
      to: function (m, s, v) { return s + " " + thirdS(v.toLowerCase()); }, tag: "수일치",
      why: "3인칭 단수 주어(he·she·it) 뒤 동사에는 -s를 붙여요 (goes, has, likes…)."
    },
    {
      re: /\bdoesn't\s+(has|goes|likes|wants|needs|makes|takes|plays|eats|lives|studies|watches)\b/gi,
      to: function (m, v) {
        var map = { has: "have", goes: "go", likes: "like", wants: "want", needs: "need", makes: "make", takes: "take", plays: "play", eats: "eat", lives: "live", studies: "study", watches: "watch" };
        return "doesn't " + (map[v.toLowerCase()] || v);
      }, tag: "수일치",
      why: "doesn't 뒤에는 동사원형을 써요."
    },
    {
      re: /\b(i)\s+(is|are)\b/g, to: "I am", tag: "수일치",
      why: "I 뒤에는 am을 써요."
    },
    {
      re: /\b(we|they|you)\s+is\b/gi, to: "$1 are", tag: "수일치",
      why: "we·they·you 뒤에는 are를 써요."
    },
    {
      re: /\b(he|she|it)\s+are\b/gi, to: "$1 is", tag: "수일치",
      why: "he·she·it 뒤에는 is를 써요."
    },
    {
      re: /\bpeople\s+is\b/gi, to: "people are", tag: "수일치",
      why: "people은 복수라서 are를 써요."
    },
    {
      re: /\beveryone\s+are\b/gi, to: "everyone is", tag: "수일치",
      why: "everyone은 단수로 취급해서 is를 써요."
    },
    {
      re: /\bthere\s+is\s+(many|a lot of|several|some|\d+)\b/gi, to: "there are $1", tag: "수일치",
      why: "여럿을 가리키는 말 뒤에는 there are를 써요."
    },
    {
      re: /\b(i|we|they|you)\s+was\b/gi, to: function (m, s) { return s === "i" ? "I was" : s + " were"; }, tag: "시제",
      why: "I was · we were · they were · you were로 맞춰요."
    },
    {
      re: /\b(he|she|it)\s+were\b/gi, to: "$1 was", tag: "시제",
      why: "he·she·it 뒤에는 was를 써요."
    },
    {
      re: /\b(yesterday|last night|last week|last year|last month)\s+(i|we|they|he|she|it|you)\s+(go|come|eat|see|meet|take|make|buy|get|have|do)\b/gi,
      to: function (m, t, s, v) { return t + " " + s + " " + (IRREGULAR_PAST[v.toLowerCase()] || v); }, tag: "시제",
      why: "yesterday·last week처럼 지난 일을 말할 때는 동사를 과거형으로 써요 (went, ate, saw…)."
    },
    {
      re: /\bdidn't\s+(went|ate|saw|came|took|made|bought|got|had)\b/gi,
      to: function (m, v) { return "didn't " + (BASE_VERB[v.toLowerCase()] || v); }, tag: "시제",
      why: "didn't 뒤에는 동사원형을 써요 (didn't go, didn't eat…)."
    },
    {
      re: /\b(i)\s+am\s+agree\b/g, to: "I agree", tag: "동사",
      why: "agree는 동사예요. I agree 또는 I'm with you로 써요."
    },
    {
      re: /\bi\s+very\s+(like|love|enjoy|want)\b/gi, to: "I really $1", tag: "부사",
      why: "동사 앞에는 very 대신 really를 써요 (I really like…)."
    },
    {
      re: /\bi\s+very\s+(good|happy|tired|busy|sad|hungry|nice|kind)\b/gi, to: "I am very $1", tag: "be동사",
      why: "형용사 앞에는 be동사를 넣어요 (I am very happy)."
    },
    {
      re: /\b(i|he|she|we|they)\s+(have|has)\s+(\d+)\s+years?\s+old\b/gi,
      to: function (m, s) { var be = s.toLowerCase() === "i" ? "am" : s.toLowerCase() === "we" || s.toLowerCase() === "they" ? "are" : "is"; return s + " " + be + " " + m.match(/(\d+)/)[1] + " years old"; },
      tag: "시제",
      why: "나이는 I am 13 years old처럼 be동사로 말해요."
    },
    {
      re: /\b(more)\s+(better|easier|bigger|faster|worse)\b/gi, to: "$2", tag: "비교급",
      why: "more와 -er은 함께 쓰지 않아요. better 하나면 충분해요."
    },
    {
      re: /\bdiscuss\s+about\b/gi, to: "discuss", tag: "어휘",
      why: "discuss 뒤에는 about을 쓰지 않아요. discuss the plan."
    },
    {
      re: /\bexplain\s+me\b/gi, to: "explain to me", tag: "어휘",
      why: "explain to me 또는 tell me로 써요."
    },
    {
      re: /\b(i|we|they|you)\s+go\s+to\s+home\b/gi, to: "$1 go home", tag: "전치사",
      why: "home 앞에는 to를 쓰지 않아요 (go home)."
    },
    {
      re: /\b(save|protect|love|clean|help|keep)\s+(environment|earth|nature)\b/gi, to: "$1 the $2", tag: "관사",
      why: "environment·earth·nature 앞에는 the를 붙여요 (the environment)."
    },
    {
      re: /\bmany\s+(book|apple|student|friend|tree|person|car|bottle|bag|day|thing)\b/gi,
      to: function (m, w) { return "many " + pluralOf(w.toLowerCase()); }, tag: "수일치",
      why: "many 뒤에는 복수형을 써요 (many books, many people)."
    },
    {
      re: /\bdont\b/gi, to: "don't", tag: "철자",
      why: "dont가 아니라 don't로 아포스트로피를 넣어요."
    },
    {
      re: /\bdoesnt\b/gi, to: "doesn't", tag: "철자",
      why: "doesnt가 아니라 doesn't로 써요."
    },
    {
      re: /\bwont\b/gi, to: "won't", tag: "철자",
      why: "wont가 아니라 won't로 써요."
    },
    {
      re: /\bcant\b/gi, to: "can't", tag: "철자",
      why: "cant가 아니라 can't로 써요."
    },
    {
      re: /\bdidnt\b/gi, to: "didn't", tag: "철자",
      why: "didnt가 아니라 didn't로 써요."
    },
    {
      re: /\balot\b/gi, to: "a lot", tag: "철자",
      why: "alot은 두 낱말 a lot으로 띄어 써요."
    },
    {
      re: /\bbecuase\b/gi, to: "because", tag: "철자",
      why: "because의 철자를 확인해요 (b-e-c-a-u-s-e)."
    },
    {
      re: /\benviroment\b/gi, to: "environment", tag: "철자",
      why: "environment에는 n이 들어가요 (en-vi-ron-ment)."
    },
    {
      re: /\brecyle\b/gi, to: "recycle", tag: "철자",
      why: "recycle의 철자를 확인해요 (re-cy-cle)."
    },
    {
      re: /\bimportent\b/gi, to: "important", tag: "철자",
      why: "important는 -ant로 끝나요."
    },
    {
      re: /\ba\s+(hour|honest)\b/gi, to: "an $1", tag: "관사",
      why: "hour·honest는 h를 소리 내지 않아 an을 써요."
    },
    {
      re: /\ban\s+(university|uniform|user|european)\b/gi, to: "a $1", tag: "관사",
      why: "university·uniform은 '유' 소리로 시작해 a를 써요."
    },
    {
      re: /\ban\s+(?!hour|honest|honor|heir)([b-df-hj-np-tv-z][a-z]*)\b/gi, to: "a $1", tag: "관사",
      why: "자음 소리 앞에는 a를 써요."
    },
    {
      re: /\ba\s+([aeiou][a-z]*)\b/gi,
      to: function (m, w) { return VOWEL_SOUND_EXCEPTIONS.test(w) ? m : "an " + w; }, tag: "관사",
      why: "모음 소리 앞에는 an을 써요 (an apple, an idea)."
    },
    {
      re: /\b([a-z]+)\s+\1\b/gi, to: "$1", tag: "중복",
      why: "같은 낱말이 두 번 겹쳤어요."
    }
  ];

  function fixSentenceCase(s) {
    var t = trim(s);
    if (!t) return t;
    t = t.replace(/(^|[.!?]\s+)([a-z])/g, function (m, p, c) { return p + c.toUpperCase(); });
    return t;
  }
  function splitSentencesRaw(s) { return sentences(s); }

  /** 1단계 — 문법 단위 교정 */
  function grammarCheck(text) {
    var raw = trim(text);
    var issues = [];
    var cur = raw;
    if (!raw) return { issues: [], corrected: "", changed: 0, words: 0, sentences: 0 };

    // 문장 시작 대소문자
    if (/(^|[.!?]\s+)([a-z])/.test(cur)) {
      issues.push({ tag: "대소문자", wrong: "문장 첫 글자 소문자", right: "문장 첫 글자는 대문자", why: "영어 문장은 대문자로 시작해요.", count: 1 });
      cur = fixSentenceCase(cur);
    }
    // 문장부호
    if (!/[.!?]$/.test(cur)) {
      issues.push({ tag: "문장부호", wrong: cur.slice(-14), right: cur.slice(-14) + ".", why: "문장 끝에는 마침표(.)를 찍어요.", count: 1 });
      cur += ".";
    }
    GRAMMAR_RULES.forEach(function (rule) {
      rule.re.lastIndex = 0;
      var m = rule.re.exec(cur);
      if (!m) return;
      var wrong = m[0];
      var right;
      if (typeof rule.to === "function") {
        rule.re.lastIndex = 0;
        right = m[0].replace(new RegExp(rule.re.source, rule.re.flags.replace("g", "")), rule.to);
        rule.re.lastIndex = 0;
        cur = cur.replace(rule.re, rule.to);
      } else {
        rule.re.lastIndex = 0;
        right = wrong.replace(new RegExp(rule.re.source, rule.re.flags.replace("g", "")), rule.to);
        rule.re.lastIndex = 0;
        cur = cur.replace(rule.re, rule.to);
      }
      var count = 0;
      var testRe = new RegExp(rule.re.source, rule.re.flags.replace("g", ""));
      var before = wrong;
      issues.push({ tag: rule.tag, wrong: trim(before), right: trim(right), why: rule.why, count: 1 });
      count = testRe.test(wrong) ? 1 : 0;
      if (!count) { /* 첫 일치를 기준으로 */ }
    });
    // 교정 뒤 다시 대소문자·마침표 정리
    var beforeFix = cur;
    cur = fixSentenceCase(cur);
    if (!/[.!?]$/.test(cur)) cur += ".";
    if (cur !== beforeFix && !issues.some(function (i) { return i.tag === "대소문자"; })) {
      issues.push({ tag: "대소문자", wrong: beforeFix.slice(0, 18), right: cur.slice(0, 18), why: "문장 첫 글자는 대문자로 써요.", count: 1 });
    }
    return {
      issues: issues,
      corrected: cur,
      changed: issues.length,
      words: words(raw).length,
      sentences: sentences(raw).length
    };
  }

  /* 2단계 — 의미·원어민 자연스러움 업그레이드 규칙 */
  var NATURAL_RULES = [
    { re: /\bvery good\b/gi, to: "excellent", why: "'very good'보다 excellent가 더 자연스럽고 힘이 있어요." },
    { re: /\bvery bad\b/gi, to: "terrible", why: "'very bad' 대신 terrible을 써요." },
    { re: /\bvery big\b/gi, to: "huge", why: "'very big' 대신 huge를 써요." },
    { re: /\bvery small\b/gi, to: "tiny", why: "'very small' 대신 tiny를 써요." },
    { re: /\bvery important\b/gi, to: "essential", why: "'very important' 대신 essential이 회화에서 또렷해요." },
    { re: /\bvery tired\b/gi, to: "exhausted", why: "'very tired' 대신 exhausted를 써요." },
    { re: /\bvery happy\b/gi, to: "delighted", why: "'very happy' 대신 delighted를 써요." },
    { re: /\bvery busy\b/gi, to: "swamped", why: "'very busy' 대신 swamped가 원어민다워요." },
    { re: /\bvery interesting\b/gi, to: "fascinating", why: "'very interesting' 대신 fascinating을 써요." },
    { re: /\bvery much\b/gi, to: "greatly", why: "'very much' 대신 greatly를 써요." },
    { re: /\ba lot of\b/gi, to: "plenty of", why: "'a lot of' 대신 plenty of도 자연스러워요." },
    { re: /\bI think\b/g, to: "I believe", why: "'I think'보다 I believe가 조금 더 자신 있는 말이에요." },
    { re: /\bIn my opinion\b/gi, to: "From my point of view", why: "'In my opinion' 대신 From my point of view를 써 봐요." },
    { re: /\bgood for\b/gi, to: "beneficial to", why: "'good for' 대신 beneficial to를 써요." },
    { re: /\bbad for\b/gi, to: "harmful to", why: "'bad for' 대신 harmful to를 써요." },
    { re: /\bmore and more\b/gi, to: "increasingly", why: "'more and more' 대신 increasingly가 세련돼요." },
    { re: /\bI want to\b/g, to: "I'd like to", why: "'I want to'보다 I'd like to가 부드러워요." },
    { re: /\bmake better\b/gi, to: "improve", why: "'make better' 대신 improve 동사 하나로 충분해요." },
    { re: /\bget better\b/gi, to: "improve", why: "'get better' 대신 improve를 써요." },
    { re: /\bat last\b/gi, to: "finally", why: "'at last' 대신 finally가 글에서 자연스러워요." },
    { re: /\bNowadays\b/g, to: "Today", why: "'Nowadays' 대신 Today가 더 가볍게 읽혀요." },
    { re: /\bWe should\b/g, to: "It is important to", why: "'We should' 대신 It is important to… 구조도 세련돼요." }
  ];

  var CONNECTOR_LIST = [
    "because", "so", "if", "when", "first", "second", "third", "finally", "also",
    "however", "but", "and", "for example", "for instance", "therefore", "although", "then"
  ];

  /** 2단계 — 의미·원어민 자연스러움 첨삭 (문법 교정문을 바탕으로) */
  function naturalUpgrade(corrected, topic) {
    var cur = trim(corrected);
    var notes = [];
    NATURAL_RULES.forEach(function (r) {
      r.re.lastIndex = 0;
      var m = r.re.exec(cur);
      if (!m) return;
      var from = m[0];
      r.re.lastIndex = 0;
      var to = from.replace(new RegExp(r.re.source, r.re.flags.replace("g", "")), r.to);
      cur = cur.replace(r.re, r.to);
      notes.push({ from: from, to: to, why: r.why });
    });
    return { text: cur, notes: notes, changed: notes.length };
  }

  var PRESENT_CONNECTORS = [
    "because", "so", "if", "when", "first", "second", "third", "finally", "also",
    "however", "but", "for example", "therefore", "although"
  ];

  function connectorsIn(text) {
    var low = " " + String(text || "").toLowerCase() + " ";
    var hit = [];
    PRESENT_CONNECTORS.forEach(function (c) {
      if (low.indexOf(" " + c + " ") >= 0 || low.indexOf(" " + c + ",") >= 0) hit.push(c);
    });
    return hit;
  }

  /** 2중 첨삭 전체 — 1단계 문법 + 2단계 자연스러움 + 강점/약점 + 점수 */
  function essayCheck(text, topicOrId) {
    var topic = typeof topicOrId === "string" ? topicById(topicOrId) : (topicOrId || TOPICS[0]);
    var raw = trim(text);
    var wc = words(raw).length;
    var sent = sentences(raw).length;
    var g = grammarCheck(raw);
    var n = naturalUpgrade(g.corrected, topic);
    var low = " " + raw.toLowerCase().replace(/[^a-z' -]/g, " ") + " ";
    var vocabUsed = [];
    (topic.vocab || []).forEach(function (v) {
      if (low.indexOf(" " + v.word.toLowerCase() + " ") >= 0) vocabUsed.push(v.word);
    });
    var conns = connectorsIn(raw);
    var minWords = (topic.essay && topic.essay.minWords) || 25;

    var strengths = [];
    var weaknesses = [];
    if (g.issues.length === 0) strengths.push("문법 규칙을 모두 지켰어요 (시제·관사·수일치).");
    if (vocabUsed.length) strengths.push("주제 어휘 '" + vocabUsed.slice(0, 3).join("', '") + "'를 바르게 썼어요.");
    if (conns.length) strengths.push("'" + conns.slice(0, 3).join("', '") + "'로 생각을 이어 붙였어요.");
    if (sent.length >= 3) strengths.push("문장을 " + sent + "개로 나눠 또렷하게 썼어요.");
    if (wc >= minWords) strengths.push(minWords + "단어 이상으로 충분히 채웠어요 (" + wc + "단어).");
    if (n.notes.length) strengths.push("더 자연스러운 표현 " + n.notes.length + "가지를 찾았어요 — 아래 첨삭을 봐요.");
    if (!strengths.length) strengths.push("끝까지 써 냈어요. 이제 한 문장씩 다듬어 봐요.");

    if (g.issues.length) {
      var tags = [];
      g.issues.forEach(function (i) { if (tags.indexOf(i.tag) < 0) tags.push(i.tag); });
      weaknesses.push(tags.join("·") + " 교정이 " + g.issues.length + "곳 있어요 — 1단계 첨삭을 따라 고쳐 써요.");
    }
    if (wc < minWords) weaknesses.push("조금 짧아요 (" + wc + "단어). because로 이유를 붙여 " + minWords + "단어 이상 써 봐요.");
    if (!conns.length) weaknesses.push("접속사(because, so, if, first)로 문장을 이어 보세요.");
    if (!vocabUsed.length) weaknesses.push("주제 어휘(" + (topic.vocab || []).slice(0, 2).map(function (v) { return v.word; }).join(", ") + ")를 한두 개 넣어 보세요.");
    if (sent.length < 3 && wc >= 8) weaknesses.push("문장을 3개 이상으로 나눠 보세요.");
    if (!weaknesses.length) weaknesses.push("거의 완벽해요! 2단계 업그레이드 표현을 하나 골라 더 써 봐요.");

    var score = 52;
    score += wc >= minWords ? 16 : Math.round(wc * (16 / Math.max(1, minWords)));
    score += sent >= 3 ? 10 : sent * 3;
    score += Math.min(12, vocabUsed.length * 4);
    score += conns.length >= 2 ? 8 : conns.length * 4;
    score -= g.issues.length * 6;
    score = clamp(Math.round(score), 0, 100);

    var grade = score >= 85 ? "훌륭해요" : score >= 70 ? "좋아요" : score >= 50 ? "조금 더 다듬어요" : "다시 써 봐요";

    return {
      raw: raw,
      topicId: topic.id,
      words: wc,
      sentences: sent,
      minWords: minWords,
      vocabUsed: vocabUsed,
      connectors: conns,
      grammar: g,
      natural: n,
      strengths: strengths,
      weaknesses: weaknesses,
      comments: { strengths: strengths, weaknesses: weaknesses },
      score: score,
      grade: grade,
      level: grade,
      at: null
    };
  }

  global.KING_CHOSEN = {
    TOPICS: TOPICS,
    PART_KO: PART_KO,
    topicById: topicById,
    partLabel: partLabel,
    partsOf: partsOf,
    breakdown: breakdown,
    partsText: partsText,
    grammarCheck: grammarCheck,
    naturalUpgrade: naturalUpgrade,
    essayCheck: essayCheck,
    connectorsIn: connectorsIn,
    words: words,
    sentences: sentences,
    NATURAL_RULES: NATURAL_RULES,
    GRAMMAR_RULES: GRAMMAR_RULES,
    CONNECTOR_LIST: CONNECTOR_LIST
  };
})(typeof window !== "undefined" ? window : globalThis);
