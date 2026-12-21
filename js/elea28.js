/* 킹링고 — v28 엘리아 팩 (엘리아영어 ELEA English 핵심 3종)
 *  1) 표정·입모양이 움직이는 AI 디지털 휴먼 튜터 — TTS 발화에 맞춰 입모양·표정·눈깜빡임,
 *     튜터 질문 → 마이크/텍스트 응답 → 내 녹음 다시 듣기 → 힌트 칩 → 오답·발음 반복 교정 루프
 *  2) CEFR 8단계 로드맵(A0~B1, Beginner~Leader) + 단계별 주제 세트(어휘→스피킹→문법→Mapping 독해→Guided Writing)
 *     · Mapping 독해: 지문의 주제·원인·결과·세부사항을 카드·표·마인드맵으로 구조화
 *     · Guided Writing: 4개 가이드 질문 → 영어 문단 초안 자동 조립·피드백 + A4 학습지 인쇄
 *  3) 월간 6대 영역(듣기·말하기·읽기·쓰기·어휘·문법) 성장 리포트(SVG 레이더·막대) + 약점 1~2개 영역 자동 판별·맞춤 보충 과제 자동 배정
 * 데이터·채점 로직(KING_ELEA28)과 화면(KingElea28)으로 나뉘고, 오프라인에서 그대로 동작합니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  function clamp(n, lo, hi) {
    if (C && C.clamp) return C.clamp(n, lo, hi);
    return Math.max(lo, Math.min(hi, n));
  }
  function str(v) { return typeof v === "string" ? v : ""; }
  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }
  function dateKey() {
    if (C && C.dateKey) return C.dateKey();
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return "2026-01-01"; }
  }
  function monthKeyOf(key) { return String(key || dateKey()).slice(0, 7); }
  function hasTimer() { return typeof setTimeout === "function"; }
  function hasInterval() { return typeof setInterval === "function"; }

  /* ============================================================
   * 6대 영역
   * ============================================================ */
  var AREAS = [
    { id: "listening", ko: "듣기", en: "Listening", emoji: "🎧", color: "#3b82f6" },
    { id: "speaking", ko: "말하기", en: "Speaking", emoji: "🗣️", color: "#f59e0b" },
    { id: "reading", ko: "읽기", en: "Reading", emoji: "📖", color: "#10b981" },
    { id: "writing", ko: "쓰기", en: "Writing", emoji: "✍️", color: "#8b5cf6" },
    { id: "voca", ko: "어휘", en: "Voca", emoji: "🔤", color: "#ec4899" },
    { id: "grammar", ko: "문법", en: "Grammar", emoji: "📐", color: "#14b8a6" }
  ];
  function areaById(id) {
    for (var i = 0; i < AREAS.length; i++) if (AREAS[i].id === id) return AREAS[i];
    return AREAS[0];
  }

  /* ============================================================
   * CEFR 8단계 로드맵 (A0 ~ B1)
   *   단계마다: 어휘 6 → 스피킹 3 → 문법 3 → Mapping 독해 → Guided Writing
   * ============================================================ */
  var LEVELS = [
    /* ---------- 1. A0 Beginner ---------- */
    {
      id: "a0-beginner", code: "A0", cefr: "Pre-A1", name: "Beginner", ko: "비기너", emoji: "🌱", tint: "green",
      theme: "인사와 나", themeEn: "Greetings & All About Me",
      goal: "영어로 내 이름과 기분을 말할 수 있어요.",
      vocab: [
        { id: "a0b-w1", en: "name", ko: "이름", ex: "My name is Minji." },
        { id: "a0b-w2", en: "friend", ko: "친구", ex: "She is my friend." },
        { id: "a0b-w3", en: "happy", ko: "행복한", ex: "I am happy today." },
        { id: "a0b-w4", en: "school", ko: "학교", ex: "This is my school." },
        { id: "a0b-w5", en: "like", ko: "좋아하다", ex: "I like apples." },
        { id: "a0b-w6", en: "family", ko: "가족", ex: "I love my family." }
      ],
      speaking: [
        {
          id: "a0b-t1", tutor: "Hi! What's your name?", tutorKo: "안녕! 이름이 뭐야?",
          promptKo: "영어로 이름을 말해 보세요.", model: "My name is Minji.", ko: "내 이름은 민지야.",
          hints: ["My name is …", "I'm …"], accept: ["my name is", "i'm", "i am", "name's"],
          traps: [
            { wrong: "I name is Minji", right: "My name is Minji.", why: "'내 이름은'은 My name is ~예요. I name is는 문법에 맞지 않아요." },
            { wrong: "My name Minji", right: "My name is Minji.", why: "이름 앞에는 be동사 is가 꼭 필요해요." }
          ],
          pron: [{ text: "My name is", tip: "'마이네임'처럼 세 단어를 붙여서 부드럽게 말해요." }],
          why: "'내 이름은 ~'은 My name is ~로 말해요."
        },
        {
          id: "a0b-t2", tutor: "Nice to meet you! How are you?", tutorKo: "만나서 반가워! 기분은 어때?",
          promptKo: "지금 기분을 영어로 말해 보세요.", model: "I'm fine, thank you.", ko: "잘 지내, 고마워.",
          hints: ["I'm fine, …", "I am …"], accept: ["i'm fine", "i am fine", "i'm good", "i am good", "fine thank you", "pretty good"],
          traps: [
            { wrong: "I'm fine, thanks you", right: "I'm fine, thank you.", why: "'고마워'는 thank you. thanks you라고 쓰지 않아요." },
            { wrong: "I fine", right: "I'm fine.", why: "I 뒤에는 be동사 am(I'm)이 필요해요." }
          ],
          pron: [{ text: "Nice to meet you", tip: "'나이스 투 미츄'처럼 meet you를 이어서 말해요." }],
          why: "기분을 말할 때는 I'm fine / I'm good을 써요."
        },
        {
          id: "a0b-t3", tutor: "What do you like?", tutorKo: "무엇을 좋아해?",
          promptKo: "좋아하는 것을 영어로 말해 보세요.", model: "I like apples.", ko: "나는 사과를 좋아해.",
          hints: ["I like …", "I love …"], accept: ["i like", "i love"],
          traps: [
            { wrong: "I likes apples", right: "I like apples.", why: "I(나) 뒤에는 동사원형 like를 써요. likes는 he·she 뒤에만 붙어요." },
            { wrong: "I like apple", right: "I like apples.", why: "좋아하는 것을 셀 수 있으면 복수형 apples로 말해요." }
          ],
          pron: [{ text: "I like apples", tip: "like와 apples 사이를 자연스럽게 이어요." }],
          why: "좋아하는 것은 I like + 명사로 말해요."
        }
      ],
      grammar: {
        point: "be동사 am / is / are",
        explain: "주어가 I면 am, he·she·it이나 한 명·하나면 is, you·we·they나 여럿이면 are를 써요.",
        examples: ["I am happy.", "She is my friend.", "They are students."],
        quiz: [
          { q: "I ___ a student.", options: ["am", "is", "are", "be"], answer: 0, why: "주어 I 뒤에는 am을 써요." },
          { q: "She ___ my friend.", options: ["am", "is", "are", "be"], answer: 1, why: "she(그녀)처럼 한 사람 뒤에는 is를 써요." },
          { q: "They ___ happy.", options: ["am", "is", "are", "be"], answer: 2, why: "they(그들)처럼 여럿 뒤에는 are를 써요." }
        ]
      },
      reading: {
        title: "Minji's First Day",
        text: "Minji is a new student. She is nervous because she has no friends. She says hello to a girl next to her. The girl smiles, and they become friends. Now Minji is happy at school.",
        ko: "민지는 새 학생이에요. 친구가 없어서 긴장했어요. 옆자리 소녀에게 인사를 했어요. 소녀가 미소를 지었고, 둘은 친구가 되었어요. 이제 민지는 학교가 행복해요.",
        fields: [
          { key: "topic", label: "주제", icon: "🎯", prompt: "이 글의 주제는 무엇일까요?", options: ["Minji's first day at school", "A birthday party at home", "Minji's favorite food", "A trip to the zoo"], answer: 0, note: "글 전체가 민지의 학교 첫날 이야기예요." },
          { key: "cause", label: "원인", icon: "❓", prompt: "민지가 긴장한 원인은 무엇일까요?", options: ["She has no friends.", "She is late for school.", "She lost her bag.", "Her teacher is angry."], answer: 0, note: "because(왜냐하면) 뒤에 원인이 나와요." },
          { key: "effect", label: "결과", icon: "➡️", prompt: "이야기의 결과는 무엇일까요?", options: ["Minji is happy at school.", "Minji goes home early.", "The girl says goodbye.", "Minji finds a new bag."], answer: 0, note: "Now(이제)가 결과를 알려 줘요." },
          { key: "detail1", label: "세부 1", icon: "🔍", prompt: "민지가 먼저 한 행동은 무엇일까요?", options: ["She says hello to a girl next to her.", "She sits alone at lunch.", "She calls her mom.", "She runs to the playground."], answer: 0, note: "세 번째 문장에 나와요." },
          { key: "detail2", label: "세부 2", icon: "🔎", prompt: "그 소녀는 어떻게 반응했나요?", options: ["The girl smiles and they become friends.", "The girl walks away.", "The girl gives her a book.", "The girl tells the teacher."], answer: 0, note: "네 번째 문장에 나와요." }
        ],
        summaryPrompt: "이 글을 한 문장으로 요약해 보세요. (예: Minji becomes happy after making a new friend.)",
        summarySample: "Minji is nervous on her first day, but she becomes happy after making a new friend."
      },
      writing: {
        title: "All About Me",
        prompts: [
          { id: "a0b-wp1", q: "이름이 무엇인가요?", chips: ["My name is Minji.", "I am Minji."], placeholder: "My name is ..." },
          { id: "a0b-wp2", q: "무엇을 좋아하나요?", chips: ["I like apples.", "I like music and books."], placeholder: "I like ..." },
          { id: "a0b-wp3", q: "어디에 사나요?", chips: ["I live in Seoul.", "I live with my family."], placeholder: "I live ..." },
          { id: "a0b-wp4", q: "지금 기분은 어떤가요?", chips: ["I am happy today.", "I feel excited today."], placeholder: "I am ..." }
        ]
      }
    },
    /* ---------- 2. A0+ Starter ---------- */
    {
      id: "a0-starter", code: "A0+", cefr: "A0+", name: "Starter", ko: "스타터", emoji: "🚶", tint: "sky",
      theme: "매일의 루틴", themeEn: "My Day",
      goal: "하루 일과를 순서대로 말할 수 있어요.",
      vocab: [
        { id: "a0s-w1", en: "wake up", ko: "일어나다", ex: "I wake up at seven." },
        { id: "a0s-w2", en: "breakfast", ko: "아침 식사", ex: "I eat breakfast at seven." },
        { id: "a0s-w3", en: "always", ko: "항상", ex: "I always brush my teeth." },
        { id: "a0s-w4", en: "brush", ko: "닦다", ex: "I brush my teeth." },
        { id: "a0s-w5", en: "work", ko: "일하다", ex: "I work at a bank." },
        { id: "a0s-w6", en: "evening", ko: "저녁", ex: "I read a book in the evening." }
      ],
      speaking: [
        {
          id: "a0s-t1", tutor: "What time do you get up?", tutorKo: "몇 시에 일어나?",
          promptKo: "'7시에 일어나요'라고 말해 보세요.", model: "I get up at seven.", ko: "7시에 일어나요.",
          hints: ["I get up at …", "I wake up at …"], accept: ["get up at", "wake up at", "get up", "at seven"],
          traps: [{ wrong: "I get up in seven", right: "I get up at seven.", why: "시간 앞에는 at을 써요. in은 달·계절에 써요." }],
          pron: [{ text: "get up at", tip: "'게럽앳'처럼 get up을 이어서 말해요." }],
          why: "몇 시에 ~해요는 I get up at + 시각이에요."
        },
        {
          id: "a0s-t2", tutor: "What do you eat for breakfast?", tutorKo: "아침으로 뭐 먹어?",
          promptKo: "아침 식사를 영어로 말해 보세요.", model: "I eat bread and eggs.", ko: "빵과 달걀을 먹어.",
          hints: ["I eat …", "I have … for breakfast"], accept: ["i eat", "i have", "bread", "eggs", "for breakfast"],
          traps: [{ wrong: "I eat bread and egg", right: "I eat bread and eggs.", why: "달걀을 여러 개 먹으면 복수형 eggs로 말해요." }],
          pron: [{ text: "bread and eggs", tip: "bread의 d와 and의 a를 이어 '브레던에그즈'처럼 말해요." }],
          why: "아침으로 무엇을 먹는지는 I eat + 음식으로 말해요."
        },
        {
          id: "a0s-t3", tutor: "What do you do in the evening?", tutorKo: "저녁에 뭐 해?",
          promptKo: "저녁에 하는 일을 영어로 말해 보세요.", model: "I watch TV in the evening.", ko: "저녁에 TV를 봐.",
          hints: ["I … in the evening", "I watch …"], accept: ["in the evening", "i watch", "i read", "i study", "i play"],
          traps: [{ wrong: "I watch TV on the evening", right: "I watch TV in the evening.", why: "'저녁에'는 in the evening. on은 요일에 써요." }],
          pron: [{ text: "watch TV", tip: "watch의 ch는 'ㅊ' 소리로 짧게 내요." }],
          why: "저녁에 하는 일은 I + 동사 + in the evening으로 말해요."
        }
      ],
      grammar: {
        point: "현재시제와 빈도부사 always",
        explain: "매일 반복하는 일은 동사원형(he·she 뒤에는 -s)으로 말하고, always(항상)·usually(보통)는 보통 동사 앞에 넣어요.",
        examples: ["I get up at seven every day.", "He always eats breakfast.", "She takes the bus to work."],
        quiz: [
          { q: "He always ___ breakfast.", options: ["eat", "eats", "eating", "ate"], answer: 1, why: "he(3인칭 단수) 뒤 동사에는 -s를 붙여요: eats." },
          { q: "I ___ get up at six.", options: ["always", "is always", "are always", "always am"], answer: 0, why: "빈도부사 always는 보통 동사 get up 앞에 와요." },
          { q: "She ___ the bus to work.", options: ["take", "takes", "taking", "took"], answer: 1, why: "she 뒤 현재시제 동사에는 -s를 붙여요: takes." }
        ]
      },
      reading: {
        title: "Tom's Busy Day",
        text: "Tom gets up at six every morning. His office starts at eight, so he leaves home early. He always eats breakfast before work. After work, he walks in the park with his dog. This makes him feel relaxed. In the evening, he reads a book and goes to bed early.",
        ko: "톰은 매일 아침 6시에 일어나요. 사무실이 8시에 시작해서 집을 일찍 나서요. 일하기 전에 항상 아침을 먹어요. 퇴근 후에는 반려견과 공원을 산책해요. 그래서 마음이 편안해져요. 저녁에는 책을 읽고 일찍 잠자리에 들어요.",
        fields: [
          { key: "topic", label: "주제", icon: "🎯", prompt: "이 글의 주제는 무엇일까요?", options: ["Tom's busy day", "Tom's summer vacation", "A new dog at the park", "How to cook breakfast"], answer: 0, note: "아침부터 저녁까지 톰의 하루를 설명해요." },
          { key: "cause", label: "원인", icon: "❓", prompt: "톰이 집을 일찍 나서는 원인은 무엇일까요?", options: ["His office starts at eight.", "He has a new dog.", "He wants to read a book.", "The park is closed."], answer: 0, note: "so 앞의 이유: 'His office starts at eight.'" },
          { key: "effect", label: "결과", icon: "➡️", prompt: "공원 산책으로 생기는 결과는 무엇일까요?", options: ["He feels relaxed.", "He feels sleepy at work.", "He gets up late at night.", "He misses the bus."], answer: 0, note: "This makes him feel relaxed: 산책 덕분에 편안해져요." },
          { key: "detail1", label: "세부 1", icon: "🔍", prompt: "톰이 일하기 전에 하는 일은 무엇일까요?", options: ["He always eats breakfast before work.", "He eats breakfast at the office.", "He skips breakfast every day.", "He makes breakfast for his dog."], answer: 0, note: "always eats breakfast before work." },
          { key: "detail2", label: "세부 2", icon: "🔎", prompt: "톰이 저녁에 하는 일은 무엇일까요?", options: ["He reads a book in the evening.", "He runs in the park at night.", "He works late every evening.", "He watches TV with his dog."], answer: 0, note: "In the evening, he reads a book..." }
        ],
        summaryPrompt: "이 글을 한 문장으로 요약해 보세요. (예: Tom has a busy but healthy day.)",
        summarySample: "Tom has a busy but healthy day from morning to evening."
      },
      writing: {
        title: "My Day",
        prompts: [
          { id: "a0s-wp1", q: "몇 시에 일어나나요?", chips: ["I get up at seven.", "I wake up at six thirty."], placeholder: "I get up at ..." },
          { id: "a0s-wp2", q: "아침으로 무엇을 먹나요?", chips: ["I eat toast and milk for breakfast.", "I have rice and eggs for breakfast."], placeholder: "I eat ..." },
          { id: "a0s-wp3", q: "오후에 무엇을 하나요?", chips: ["I study English in the afternoon.", "I play with my friends after school."], placeholder: "I ... in the afternoon." },
          { id: "a0s-wp4", q: "저녁에는 무엇을 하나요?", chips: ["I watch TV in the evening.", "I read a book before bed."], placeholder: "I ... in the evening." }
        ]
      }
    },
    /* ---------- 3. A1 Explorer ---------- */
    {
      id: "a1-explorer", code: "A1", cefr: "A1", name: "Explorer", ko: "익스플로러", emoji: "🧭", tint: "teal",
      theme: "여행과 길 찾기", themeEn: "Travel & Directions",
      goal: "여행지에서 길을 묻고 대답할 수 있어요.",
      vocab: [
        { id: "a1e-w1", en: "station", ko: "역", ex: "The station is near my house." },
        { id: "a1e-w2", en: "ticket", ko: "표", ex: "I bought a ticket." },
        { id: "a1e-w3", en: "straight", ko: "곧장", ex: "Go straight and turn left." },
        { id: "a1e-w4", en: "turn", ko: "돌다", ex: "Turn right at the bank." },
        { id: "a1e-w5", en: "map", ko: "지도", ex: "She looked at a map." },
        { id: "a1e-w6", en: "arrive", ko: "도착하다", ex: "We arrived in Busan." }
      ],
      speaking: [
        {
          id: "a1e-t1", tutor: "Excuse me, how do I get to the station?", tutorKo: "실례합니다, 역에 어떻게 가나요?",
          promptKo: "'곧장 가서 왼쪽으로 도세요'라고 대답해 보세요.", model: "Go straight and turn left.", ko: "곧장 가서 왼쪽으로 도세요.",
          hints: ["Go straight and …", "Turn left at …"], accept: ["go straight", "turn left", "straight and turn"],
          traps: [{ wrong: "Go straight and turn to left", right: "Go straight and turn left.", why: "'왼쪽으로 도세요'는 turn left. to를 넣지 않아요." }],
          pron: [{ text: "Go straight", tip: "straight의 gh는 소리 나지 않아요: '스트레이트'." }],
          why: "길 안내는 명령문으로 Go straight / Turn left라고 말해요."
        },
        {
          id: "a1e-t2", tutor: "How much is a ticket?", tutorKo: "표는 얼마예요?",
          promptKo: "'3달러예요'라고 대답해 보세요.", model: "It is three dollars.", ko: "3달러예요.",
          hints: ["It is … dollars.", "It's …"], accept: ["it is", "it's", "dollars", "three"],
          traps: [{ wrong: "It is three dollar", right: "It is three dollars.", why: "3처럼 여럿이면 dollar에 -s를 붙여요." }],
          pron: [{ text: "three dollars", tip: "three의 th는 혀끝을 살짝 내밀어 소리 내요." }],
          why: "가격은 It is + 금액으로 대답해요."
        },
        {
          id: "a1e-t3", tutor: "Where is the bathroom?", tutorKo: "화장실이 어디예요?",
          promptKo: "'커피숍 옆에 있어요'라고 대답해 보세요.", model: "It is next to the coffee shop.", ko: "커피숍 옆에 있어요.",
          hints: ["It is next to …", "It's near …"], accept: ["next to", "near", "coffee shop", "it is"],
          traps: [{ wrong: "It is next the coffee shop", right: "It is next to the coffee shop.", why: "'~ 옆에'는 next to. to를 빼면 안 돼요." }],
          pron: [{ text: "next to", tip: "next to를 '넥스투'처럼 이어서 말해요." }],
          why: "위치는 It is next to / near + 장소로 말해요."
        }
      ],
      grammar: {
        point: "명령문과 There is / There are",
        explain: "길을 안내할 때는 동사원형으로 시작하는 명령문(Go, Turn)을 쓰고, '~이 있다'는 하나면 There is, 여럿이면 There are를 써요.",
        examples: ["Go straight and turn right.", "There is a bank on the corner.", "There are many shops near the station."],
        quiz: [
          { q: "___ straight and turn left.", options: ["Go", "Goes", "Going", "Went"], answer: 0, why: "명령문은 동사원형으로 시작해요: Go." },
          { q: "___ a bank near the station.", options: ["There is", "There are", "There have", "It has"], answer: 0, why: "하나(a bank)이므로 There is를 써요." },
          { q: "___ many shops on this street.", options: ["There is", "There are", "There has", "It is"], answer: 1, why: "여럿(many shops)이므로 There are를 써요." }
        ]
      },
      reading: {
        title: "A Trip to Busan",
        text: "Last weekend, Jisu went to Busan by train. She bought a ticket at the station. When she arrived, she could not find her hotel, so she looked at a map. A kind man showed her the way. Finally, she found the hotel and smiled.",
        ko: "지난 주말 지수는 기차로 부산에 갔어요. 역에서 표를 샀어요. 도착했을 때 호텔을 찾지 못해서 지도를 봤어요. 친절한 남자가 길을 알려 주었어요. 마침내 호텔을 찾고 미소를 지었어요.",
        fields: [
          { key: "topic", label: "주제", icon: "🎯", prompt: "이 글의 주제는 무엇일까요?", options: ["Jisu's trip to Busan", "A new train station", "How to buy a map", "Jisu's favorite hotel"], answer: 0, note: "지수의 부산 여행 이야기예요." },
          { key: "cause", label: "원인", icon: "❓", prompt: "지수가 지도를 본 원인은 무엇일까요?", options: ["She could not find her hotel.", "She lost her train ticket.", "The train arrived late.", "She was hungry."], answer: 0, note: "so 앞의 이유: 'she could not find her hotel.'" },
          { key: "effect", label: "결과", icon: "➡️", prompt: "이야기의 결과는 무엇일까요?", options: ["She found the hotel and smiled.", "She missed her train.", "She bought a new map.", "She stayed at the station."], answer: 0, note: "Finally, she found the hotel and smiled." },
          { key: "detail1", label: "세부 1", icon: "🔍", prompt: "지수가 역에서 한 일은 무엇일까요?", options: ["She bought a ticket at the station.", "She bought a ticket on the train.", "She bought a map at the station.", "She met her friend at the station."], answer: 0, note: "She bought a ticket at the station." },
          { key: "detail2", label: "세부 2", icon: "🔎", prompt: "누가 지수에게 길을 알려 주었나요?", options: ["A kind man showed her the way.", "A kind man carried her bag.", "A taxi driver took her to the station.", "Her friend showed her the way."], answer: 0, note: "A kind man showed her the way." }
        ],
        summaryPrompt: "이 글을 한 문장으로 요약해 보세요. (예: Jisu found her hotel with the help of a kind man.)",
        summarySample: "Jisu found her hotel in Busan with the help of a kind man."
      },
      writing: {
        title: "My Trip",
        prompts: [
          { id: "a1e-wp1", q: "어디에 갔나요?", chips: ["I went to Busan last summer.", "I visited Jeju Island last month."], placeholder: "I went to ..." },
          { id: "a1e-wp2", q: "어떻게 갔나요?", chips: ["I went there by train.", "We went there by plane."], placeholder: "I went there by ..." },
          { id: "a1e-wp3", q: "거기서 무엇을 했나요?", chips: ["I walked on the beach and took photos.", "I visited a museum and tried local food."], placeholder: "I ..." },
          { id: "a1e-wp4", q: "기분이 어땠나요?", chips: ["It was a wonderful trip.", "I felt happy and excited."], placeholder: "It was ..." }
        ]
      }
    },
    /* ---------- 4. A1+ Builder ---------- */
    {
      id: "a1-builder", code: "A1+", cefr: "A1+", name: "Builder", ko: "빌더", emoji: "🍽️", tint: "amber",
      theme: "음식과 주문", themeEn: "Food & Ordering",
      goal: "식당에서 주문하고 맛을 표현할 수 있어요.",
      vocab: [
        { id: "a1b-w1", en: "menu", ko: "메뉴", ex: "Can I see the menu, please?" },
        { id: "a1b-w2", en: "order", ko: "주문하다", ex: "Are you ready to order?" },
        { id: "a1b-w3", en: "spicy", ko: "매운", ex: "Is it spicy?" },
        { id: "a1b-w4", en: "delicious", ko: "맛있는", ex: "The soup is delicious." },
        { id: "a1b-w5", en: "waiter", ko: "종업원", ex: "The waiter brought our food." },
        { id: "a1b-w6", en: "bill", ko: "계산서", ex: "Can I have the bill, please?" }
      ],
      speaking: [
        {
          id: "a1b-t1", tutor: "Welcome! What would you like to order?", tutorKo: "어서 오세요! 무엇을 주문하시겠어요?",
          promptKo: "'치킨 샐러드 하나 주세요'라고 말해 보세요.", model: "I'd like a chicken salad, please.", ko: "치킨 샐러드 하나 주세요.",
          hints: ["I'd like …", "Can I have …?"], accept: ["i'd like", "i would like", "can i have", "chicken salad"],
          traps: [{ wrong: "I like a chicken salad", right: "I'd like a chicken salad, please.", why: "주문할 때는 'I'd like'(원합니다). 'I like'(좋아한다)와 달라요." }],
          pron: [{ text: "I'd like", tip: "'아이드 라이크'처럼 I'd와 like를 붙여요." }],
          why: "주문은 I'd like + 음식, please로 말해요."
        },
        {
          id: "a1b-t2", tutor: "Is it spicy?", tutorKo: "매워요?",
          promptKo: "'아니요, 전혀 안 매워요'라고 대답해 보세요.", model: "No, it isn't spicy at all.", ko: "아니요, 전혀 안 매워요.",
          hints: ["No, it isn't …", "It's not spicy."], accept: ["it isn't spicy", "not spicy", "isn't spicy", "no it isn't"],
          traps: [{ wrong: "No, it is not spicy very", right: "No, it isn't spicy at all.", why: "'전혀 ~않다'는 not ~ at all로 말해요." }],
          pron: [{ text: "isn't spicy", tip: "isn't의 t를 살짝 끊어 '이즌트 스파이시'." }],
          why: "매운지 대답할 때는 It's spicy / It isn't spicy로 말해요."
        },
        {
          id: "a1b-t3", tutor: "Anything to drink?", tutorKo: "마실 것은요?",
          promptKo: "'물만 주세요, 고마워요'라고 말해 보세요.", model: "Just water, thank you.", ko: "물만 주세요, 고마워요.",
          hints: ["Just …, thank you.", "Water, please."], accept: ["just water", "water please", "water thank you"],
          traps: [{ wrong: "Only water, thanks you", right: "Just water, thank you.", why: "'물만'은 Just water, '고마워요'는 thank you예요." }],
          pron: [{ text: "Just water", tip: "Just의 t를 부드럽게 '저스트 워터'." }],
          why: "음료 주문은 Just + 음료, thank you로 짧게 말해요."
        }
      ],
      grammar: {
        point: "Would like / some·any",
        explain: "정중히 원하는 것은 I'd like(=I would like)로 말하고, some은 긍정문, any는 부정문·의문문에 쓰여요.",
        examples: ["I'd like some water.", "Do you have any soup?", "There isn't any milk."],
        quiz: [
          { q: "I'd like ___ water, please.", options: ["some", "any", "a", "many"], answer: 0, why: "긍정문에서 셀 수 없는 명사에는 some을 써요." },
          { q: "Do you have ___ soup?", options: ["some", "any", "many", "a"], answer: 1, why: "의문문에는 some 대신 any를 써요." },
          { q: "There isn't ___ milk in the fridge.", options: ["some", "any", "a", "many"], answer: 1, why: "부정문에는 any를 써요." }
        ]
      },
      reading: {
        title: "The Best Pizza in Town",
        text: "Daniel loves pizza, so he opened a small pizza shop. At first, few people came because the shop was new. Daniel gave free samples to people on the street. People loved the taste, and soon the shop became very busy. Now Daniel's shop is famous in the town.",
        ko: "다니엘은 피자를 좋아해서 작은 피자 가게를 열었어요. 처음에는 가게가 새로워서 손님이 적게 왔어요. 다니엘은 길거리 사람들에게 무료 시식 조각을 나눠 주었어요. 사람들이 맛을 좋아했고, 곧 가게는 아주 바빠졌어요. 이제 다니엘의 가게는 동네에서 유명해요.",
        fields: [
          { key: "topic", label: "주제", icon: "🎯", prompt: "이 글의 주제는 무엇일까요?", options: ["Daniel's pizza shop", "A famous street in town", "Daniel's favorite recipe", "How to make free samples"], answer: 0, note: "다니엘의 피자 가게가 유명해진 이야기예요." },
          { key: "cause", label: "원인", icon: "❓", prompt: "처음에 손님이 적게 온 원인은 무엇일까요?", options: ["The shop was new.", "The pizza was too expensive.", "Daniel was too busy.", "People did not like pizza."], answer: 0, note: "because 뒤에 원인이 나와요: 'the shop was new.'" },
          { key: "effect", label: "결과", icon: "➡️", prompt: "무료 시식 후 가게는 어떻게 되었나요?", options: ["The shop became very busy.", "The shop closed early.", "Daniel stopped making pizza.", "People forgot the shop."], answer: 0, note: "soon the shop became very busy." },
          { key: "detail1", label: "세부 1", icon: "🔍", prompt: "다니엘이 길거리에서 한 일은 무엇일까요?", options: ["He gave free samples to people on the street.", "He gave free pizza to his family.", "He sold samples on the street.", "He put a big sign in the shop."], answer: 0, note: "Daniel gave free samples to people on the street." },
          { key: "detail2", label: "세부 2", icon: "🔎", prompt: "지금 다니엘의 가게는 어떤가요?", options: ["Now Daniel's shop is famous in the town.", "Now Daniel's shop is quiet.", "Now Daniel works at a school.", "Now the shop sells street food."], answer: 0, note: "Now Daniel's shop is famous in the town." }
        ],
        summaryPrompt: "이 글을 한 문장으로 요약해 보세요. (예: Daniel's shop became famous after he gave free samples.)",
        summarySample: "Daniel's new pizza shop became famous after he gave free samples on the street."
      },
      writing: {
        title: "My Favorite Food",
        prompts: [
          { id: "a1b-wp1", q: "가장 좋아하는 음식은 무엇인가요?", chips: ["My favorite food is pizza.", "I love chicken soup the most."], placeholder: "My favorite food is ..." },
          { id: "a1b-wp2", q: "그 음식은 어떤 맛인가요?", chips: ["It is hot, cheesy, and delicious.", "It tastes spicy and rich."], placeholder: "It is ..." },
          { id: "a1b-wp3", q: "언제 그 음식을 먹나요?", chips: ["I eat it with my family on weekends.", "I order it when I watch a movie at home."], placeholder: "I eat it ..." },
          { id: "a1b-wp4", q: "왜 좋아하나요?", chips: ["I like it because it makes me happy.", "It is cheap and easy to share with friends."], placeholder: "I like it because ..." }
        ]
      }
    },
    /* ---------- 5. A2 Navigator ---------- */
    {
      id: "a2-navigator", code: "A2", cefr: "A2", name: "Navigator", ko: "내비게이터", emoji: "🛍️", tint: "rose",
      theme: "쇼핑과 비교", themeEn: "Shopping & Comparisons",
      goal: "물건을 비교하고 더 나은 선택을 설명할 수 있어요.",
      vocab: [
        { id: "a2n-w1", en: "cheaper", ko: "더 싼", ex: "This bag is cheaper than that one." },
        { id: "a2n-w2", en: "size", ko: "사이즈", ex: "Do you have a bigger size?" },
        { id: "a2n-w3", en: "receipt", ko: "영수증", ex: "Please keep the receipt." },
        { id: "a2n-w4", en: "discount", ko: "할인", ex: "There is a 20% discount today." },
        { id: "a2n-w5", en: "choose", ko: "고르다", ex: "It is hard to choose." },
        { id: "a2n-w6", en: "return", ko: "반품하다", ex: "Can I return this bag?" }
      ],
      speaking: [
        {
          id: "a2n-t1", tutor: "Hello! Can I help you?", tutorKo: "안녕하세요! 도와드릴까요?",
          promptKo: "'재킷을 찾고 있어요'라고 말해 보세요.", model: "I'm looking for a jacket.", ko: "재킷을 찾고 있어요.",
          hints: ["I'm looking for …", "I want to buy …"], accept: ["looking for", "i'm looking for", "i am looking for", "i want to buy"],
          traps: [{ wrong: "I'm looking a jacket", right: "I'm looking for a jacket.", why: "'~을 찾다'는 look for. for를 꼭 붙여요." }],
          pron: [{ text: "looking for", tip: "look for의 k와 f를 또렷하게 '루킹 포'." }],
          why: "무엇을 찾는지는 I'm looking for + 물건으로 말해요."
        },
        {
          id: "a2n-t2", tutor: "How about this one?", tutorKo: "이건 어때요?",
          promptKo: "'더 큰 사이즈 있나요?'라고 물어보세요.", model: "Do you have a bigger size?", ko: "더 큰 사이즈 있나요?",
          hints: ["Do you have a bigger …?", "Do you have this in a larger …?"], accept: ["bigger size", "larger size", "do you have a bigger", "do you have a larger"],
          traps: [{ wrong: "Do you have big size?", right: "Do you have a bigger size?", why: "'더 큰'은 비교급 bigger / larger를 써요." }],
          pron: [{ text: "bigger size", tip: "bigger의 dd 소리를 살짝 '비거 사이즈'." }],
          why: "더 큰 사이즈를 물을 때는 비교급 bigger / larger를 써요."
        },
        {
          id: "a2n-t3", tutor: "How was the price?", tutorKo: "가격은 어땠어요?",
          promptKo: "'다른 가게보다 쌌어요'라고 말해 보세요.", model: "It was cheaper than the other store.", ko: "다른 가게보다 쌌어요.",
          hints: ["It was cheaper than …", "It was more expensive than …"], accept: ["cheaper than", "more expensive than", "was cheaper"],
          traps: [{ wrong: "It was cheap than the other store", right: "It was cheaper than the other store.", why: "'~보다 더 싼'은 비교급 cheaper than이에요." }],
          pron: [{ text: "cheaper than", tip: "cheaper than을 '치퍼 던'처럼 이어요." }],
          why: "두 가게를 비교할 때는 비교급 + than을 써요."
        }
      ],
      grammar: {
        point: "비교급·최상급",
        explain: "짧은 형용사는 -er/-est(cheaper, cheapest), 긴 형용사는 more/most(expensive → more expensive → most expensive)를 써요. 비교 대상 앞에는 than을 붙여요.",
        examples: ["This bag is cheaper than that one.", "It is the best shop in town.", "This jacket is more expensive than mine."],
        quiz: [
          { q: "This bag is ___ than that one.", options: ["cheap", "cheaper", "cheapest", "more cheap"], answer: 1, why: "than 앞에는 비교급 cheaper를 써요." },
          { q: "It is ___ bag in the store.", options: ["the most expensive", "more expensive", "expensive than", "expensiver"], answer: 0, why: "여럿 중 가장 ~한 것은 최상급 the most expensive예요." },
          { q: "Today is ___ than yesterday.", options: ["hot", "hotter", "hottest", "more hot"], answer: 1, why: "hot은 자음 하나+모음+자음이라 t를 겹쳐 hotter로 써요." }
        ]
      },
      reading: {
        title: "The Smart Shopper",
        text: "Sora wanted to buy a new backpack, so she compared three stores. The first bag was pretty but too expensive. The second one was cheaper, but it had a broken zipper. The third one was the best because it was strong and affordable. Sora bought it and kept the receipt.",
        ko: "소라는 새 배낭을 사고 싶어서 세 가게를 비교했어요. 첫 번째 가방은 예뻤지만 너무 비쌌어요. 두 번째 가방은 더 쌌지만 지퍼가 고장 나 있었어요. 세 번째 가방은 튼튼하고 값이 알맞아서 가장 좋았어요. 소라는 그것을 사고 영수증을 보관했어요.",
        fields: [
          { key: "topic", label: "주제", icon: "🎯", prompt: "이 글의 주제는 무엇일까요?", options: ["Sora's backpack shopping", "How to fix a broken zipper", "Sora's favorite store", "A trip to the shopping mall"], answer: 0, note: "소라가 배낭을 사기 위해 비교한 이야기예요." },
          { key: "cause", label: "원인", icon: "❓", prompt: "소라가 세 번째 가방을 고른 이유는 무엇일까요?", options: ["She wanted a strong and affordable backpack.", "Her old backpack was pretty.", "She wanted to return a jacket.", "The first bag was cheap."], answer: 0, note: "because 뒤: 'it was strong and affordable.'" },
          { key: "effect", label: "결과", icon: "➡️", prompt: "이야기의 결과는 무엇일까요?", options: ["She bought the third backpack.", "She bought the first bag.", "She fixed the second bag.", "She left the store without a bag."], answer: 0, note: "Sora bought it and kept the receipt." },
          { key: "detail1", label: "세부 1", icon: "🔍", prompt: "첫 번째 가방의 단점은 무엇이었나요?", options: ["The first bag was too expensive.", "The first bag was cheap and strong.", "The first bag had a broken zipper.", "The first bag was the best."], answer: 0, note: "The first bag was pretty but too expensive." },
          { key: "detail2", label: "세부 2", icon: "🔎", prompt: "두 번째 가방의 문제는 무엇이었나요?", options: ["It had a broken zipper.", "It was too expensive.", "It was too heavy.", "It was the best one."], answer: 0, note: "cheaper, but it had a broken zipper." }
        ],
        summaryPrompt: "이 글을 한 문장으로 요약해 보세요. (예: Sora compared three backpacks and chose the strong, affordable one.)",
        summarySample: "Sora compared three backpacks and chose the strong, affordable one."
      },
      writing: {
        title: "My Shopping Experience",
        prompts: [
          { id: "a2n-wp1", q: "무엇을 샀나요?", chips: ["I bought a new pair of shoes.", "I bought a school backpack."], placeholder: "I bought ..." },
          { id: "a2n-wp2", q: "어디서 샀나요?", chips: ["I bought them at a store near my school.", "I bought it at a small shop in the mall."], placeholder: "I bought ... at ..." },
          { id: "a2n-wp3", q: "무엇과 비교했나요?", chips: ["It was cheaper than the other stores.", "I compared three different bags."], placeholder: "It was cheaper than ..." },
          { id: "a2n-wp4", q: "어땠나요?", chips: ["I was happy because it was a good deal.", "It was the best choice I made."], placeholder: "I was happy because ..." }
        ]
      }
    },
    /* ---------- 6. A2+ Communicator ---------- */
    {
      id: "a2-communicator", code: "A2+", cefr: "A2+", name: "Communicator", ko: "커뮤니케이터", emoji: "🤝", tint: "indigo",
      theme: "이웃과 공동체", themeEn: "Community & Plans",
      goal: "이웃과 함께하는 계획과 이유를 말할 수 있어요.",
      vocab: [
        { id: "a2c-w1", en: "neighbor", ko: "이웃", ex: "My neighbor is very kind." },
        { id: "a2c-w2", en: "volunteer", ko: "자원봉사하다", ex: "I volunteer at the library." },
        { id: "a2c-w3", en: "plan", ko: "계획", ex: "What is your plan for Saturday?" },
        { id: "a2c-w4", en: "together", ko: "함께", ex: "Let's clean the street together." },
        { id: "a2c-w5", en: "borrow", ko: "빌리다", ex: "Can I borrow your gloves?" },
        { id: "a2c-w6", en: "improve", ko: "개선하다", ex: "We want to improve our street." }
      ],
      speaking: [
        {
          id: "a2c-t1", tutor: "What are you doing this weekend?", tutorKo: "이번 주말에 뭐 해요?",
          promptKo: "'도서관에서 자원봉사할 거예요'라고 말해 보세요.", model: "I'm going to volunteer at the library.", ko: "도서관에서 자원봉사할 거예요.",
          hints: ["I'm going to …", "I will …"], accept: ["going to volunteer", "will volunteer", "volunteer at the library", "i'm going to"],
          traps: [{ wrong: "I'm go to volunteer", right: "I'm going to volunteer.", why: "미래 계획은 be going to + 동사원형이에요." }],
          pron: [{ text: "going to", tip: "회화에서는 '고잉 투'보다 '거너'처럼 가볍게 말하기도 해요." }],
          why: "주말 계획은 I'm going to + 동사로 말해요."
        },
        {
          id: "a2c-t2", tutor: "Why do you want to help?", tutorKo: "왜 돕고 싶어요?",
          promptKo: "'이웃을 돕고 싶기 때문이에요'라고 대답해 보세요.", model: "Because I want to help my neighbors.", ko: "이웃을 돕고 싶기 때문이에요.",
          hints: ["Because I want to …", "I want to help …"], accept: ["because", "i want to help", "help my neighbors"],
          traps: [{ wrong: "Because I want help my neighbors", right: "Because I want to help my neighbors.", why: "want 뒤에는 to + 동사원형을 써요." }],
          pron: [{ text: "want to help", tip: "want to를 '워너'처럼 이어 말해요." }],
          why: "이유는 Because + 문장으로 말해요."
        },
        {
          id: "a2c-t3", tutor: "Can I join you?", tutorKo: "저도 같이해도 돼요?",
          promptKo: "'그럼요, 같이 가요'라고 대답해 보세요.", model: "Sure, let's go together.", ko: "그럼요, 같이 가요.",
          hints: ["Sure, let's … together.", "Of course, let's …"], accept: ["sure", "of course", "together", "let's go"],
          traps: [{ wrong: "Sure, let's going together", right: "Sure, let's go together.", why: "let's 뒤에는 동사원형 go를 써요." }],
          pron: [{ text: "let's go together", tip: "let's의 ts를 짧게 '렛츠 고 투게더'." }],
          why: "함께 하자고 할 때는 Let's + 동사원형을 써요."
        }
      ],
      grammar: {
        point: "be going to / will 계획",
        explain: "이미 정해진 계획은 be going to + 동사원형, 그 자리에서 정한 일이나 약속은 will + 동사원형으로 말해요.",
        examples: ["I'm going to clean the park on Saturday.", "We will help our neighbors.", "She is going to join us."],
        quiz: [
          { q: "I ___ going to clean the park.", options: ["am", "is", "are", "be"], answer: 0, why: "주어 I 뒤에는 am: I am going to." },
          { q: "Let's ___ together.", options: ["go", "going", "to go", "goes"], answer: 0, why: "let's 뒤에는 동사원형을 써요." },
          { q: "She wants ___ her neighbors.", options: ["help", "to help", "helping", "helps"], answer: 1, why: "want 뒤에는 to + 동사원형: wants to help." }
        ]
      },
      reading: {
        title: "The Cleanest Street",
        text: "Mr. Kim noticed that his street was dirty, so he asked his neighbors for help. They planned a clean-up day for Saturday. Many people brought bags and gloves. After three hours, the street was clean and beautiful. The neighbors decided to meet every month to keep it clean.",
        ko: "김 씨는 자기 골목이 더럽다는 걸 알았고, 이웃들에게 도움을 청했어요. 그들은 토요일에 대청소의 날을 계획했어요. 많은 사람이 봉투와 장갑을 가져왔어요. 세 시간 후 골목은 깨끗하고 아름다워졌어요. 이웃들은 깨끗하게 유지하려고 매달 모이기로 했어요.",
        fields: [
          { key: "topic", label: "주제", icon: "🎯", prompt: "이 글의 주제는 무엇일까요?", options: ["A neighborhood clean-up day", "How to buy gloves", "Mr. Kim's new house", "A busy Saturday market"], answer: 0, note: "이웃이 함께 골목을 청소한 이야기예요." },
          { key: "cause", label: "원인", icon: "❓", prompt: "김 씨가 이웃에게 도움을 청한 원인은 무엇일까요?", options: ["His street was dirty.", "The neighbors were too busy.", "Saturday was a holiday.", "Mr. Kim lost his gloves."], answer: 0, note: "so 앞: 'his street was dirty.'" },
          { key: "effect", label: "결과", icon: "➡️", prompt: "청소 후 골목은 어떻게 되었나요?", options: ["The street became clean and beautiful.", "The street became busier.", "The neighbors left the town.", "They decided to stop meeting."], answer: 0, note: "the street was clean and beautiful." },
          { key: "detail1", label: "세부 1", icon: "🔍", prompt: "이웃들은 언제 청소하기로 했나요?", options: ["They planned a clean-up day for Saturday.", "They planned a party on Saturday.", "They cleaned the street on Monday.", "They met at a restaurant on Saturday."], answer: 0, note: "They planned a clean-up day for Saturday." },
          { key: "detail2", label: "세부 2", icon: "🔎", prompt: "이웃들은 앞으로 어떻게 하기로 했나요?", options: ["They decided to meet every month.", "They decided to meet every week.", "They decided to meet only once.", "They decided to clean the park every month."], answer: 0, note: "decided to meet every month to keep it clean." }
        ],
        summaryPrompt: "이 글을 한 문장으로 요약해 보세요. (예: Mr. Kim and his neighbors cleaned their street together.)",
        summarySample: "Mr. Kim and his neighbors cleaned their street together and decided to keep it clean every month."
      },
      writing: {
        title: "My Weekend Plan",
        prompts: [
          { id: "a2c-wp1", q: "이번 주말에 무엇을 할 계획인가요?", chips: ["I'm going to volunteer at the library this Saturday.", "I will clean the park with my neighbors this Sunday."], placeholder: "I'm going to ..." },
          { id: "a2c-wp2", q: "누구와 함께 하나요?", chips: ["I'm going to do it with my family.", "I will go there with my friends."], placeholder: "I'm going to do it with ..." },
          { id: "a2c-wp3", q: "왜 그것을 하나요?", chips: ["I want to help my neighbors and improve our town.", "Because I believe small actions can make a big difference."], placeholder: "I want to ..." },
          { id: "a2c-wp4", q: "어떤 기분이 들 것 같나요?", chips: ["I will feel proud and happy.", "It will be a meaningful weekend."], placeholder: "I will feel ..." }
        ]
      }
    },
    /* ---------- 7. B1 Presenter ---------- */
    {
      id: "b1-presenter", code: "B1", cefr: "B1", name: "Presenter", ko: "프레젠터", emoji: "🎤", tint: "purple",
      theme: "발표와 의견", themeEn: "Presentation & Opinions",
      goal: "주제를 정하고 근거를 들어 의견을 발표할 수 있어요.",
      vocab: [
        { id: "b1p-w1", en: "opinion", ko: "의견", ex: "In my opinion, this is the best plan." },
        { id: "b1p-w2", en: "explain", ko: "설명하다", ex: "Can you explain the reason?" },
        { id: "b1p-w3", en: "research", ko: "조사", ex: "I did some research on this topic." },
        { id: "b1p-w4", en: "audience", ko: "청중", ex: "The audience listened carefully." },
        { id: "b1p-w5", en: "confident", ko: "자신감 있는", ex: "She feels confident when she speaks." },
        { id: "b1p-w6", en: "conclusion", ko: "결론", ex: "Let me finish with a short conclusion." }
      ],
      speaking: [
        {
          id: "b1p-t1", tutor: "What is your topic today?", tutorKo: "오늘 발표 주제가 뭐예요?",
          promptKo: "'온라인 학습에 대해 이야기하겠다'고 말해 보세요.", model: "I'm going to talk about online learning.", ko: "온라인 학습에 대해 이야기하겠어요.",
          hints: ["I'm going to talk about …", "My topic is …"], accept: ["talk about", "topic is", "online learning", "going to talk"],
          traps: [{ wrong: "I'm going to talking about online learning", right: "I'm going to talk about online learning.", why: "be going to 뒤에는 동사원형 talk를 써요." }],
          pron: [{ text: "talk about", tip: "talk about을 '토크 어바웃'처럼 자연스럽게 이어요." }],
          why: "발표 주제는 I'm going to talk about + 주제로 말해요."
        },
        {
          id: "b1p-t2", tutor: "Why is this topic important?", tutorKo: "왜 이 주제가 중요한가요?",
          promptKo: "'요즘 많은 학생이 온라인으로 배우기 때문이에요'라고 말해 보세요.", model: "It is important because many students learn online now.", ko: "요즘 많은 학생이 온라인으로 배우기 때문에 중요해요.",
          hints: ["It is important because …", "It matters because …"], accept: ["important because", "because many students", "learn online"],
          traps: [{ wrong: "It is important because many students learns online", right: "It is important because many students learn online now.", why: "many students(복수) 뒤 동사에는 -s를 붙이지 않아요." }],
          pron: [{ text: "important because", tip: "important의 t를 살짝 끊고 because를 이어요." }],
          why: "이유를 말할 때는 It is important because + 문장을 써요."
        },
        {
          id: "b1p-t3", tutor: "How will you end your talk?", tutorKo: "발표를 어떻게 끝낼 거예요?",
          promptKo: "'짧은 결론으로 마무리하겠다'고 말해 보세요.", model: "I'll finish with a short conclusion.", ko: "짧은 결론으로 마무리하겠어요.",
          hints: ["I'll finish with …", "I will end with …"], accept: ["finish with", "end with", "conclusion", "i'll finish"],
          traps: [{ wrong: "I'll finish a short conclusion", right: "I'll finish with a short conclusion.", why: "'~로 끝내다'는 finish with + 명사예요." }],
          pron: [{ text: "finish with", tip: "finish with를 '피니쉬 위드'처럼 부드럽게." }],
          why: "발표 마무리는 I'll finish with + 내용으로 말해요."
        }
      ],
      grammar: {
        point: "의견 표현과 접속사 because / however",
        explain: "의견은 In my opinion, I think (that)으로 말하고, 이유는 because, 반대 흐름은 However로 이어요. however 뒤에는 보통 쉼표를 찍어요.",
        examples: ["In my opinion, online learning is useful.", "I think reading aloud helps your memory.", "Some students feel shy. However, practice makes them confident."],
        quiz: [
          { q: "___ my opinion, this is the best way.", options: ["In", "On", "At", "For"], answer: 0, why: "'내 의견으로는'은 In my opinion이에요." },
          { q: "Some students feel shy. ___, they become confident later.", options: ["Because", "However", "So that", "For example"], answer: 1, why: "반대 흐름을 이어 줄 때는 However를 써요." },
          { q: "I'll finish ___ a short conclusion.", options: ["with", "in", "on", "by"], answer: 0, why: "'~로 끝내다'는 finish with예요." }
        ]
      },
      reading: {
        title: "The Power of Reading Aloud",
        text: "Many students learn faster when they read aloud. When you read aloud, your brain works on sound, meaning, and rhythm at the same time. This helps you remember new words more easily. Some students feel shy at first. However, after a few weeks, they become more confident speakers. Teachers say reading aloud also improves writing.",
        ko: "많은 학생은 소리 내어 읽을 때 더 빨리 배워요. 소리 내어 읽으면 뇌가 소리·뜻·리듬을 동시에 처리해요. 그래서 새 단어를 더 쉽게 기억해요. 처음에는 부끄러워하는 학생도 있어요. 하지만 몇 주 후에는 더 자신감 있는 말하기가 되어요. 교사들은 소리 내어 읽기가 쓰기 실력도 높여 준다고 해요.",
        fields: [
          { key: "topic", label: "주제", icon: "🎯", prompt: "이 글의 주제는 무엇일까요?", options: ["The benefits of reading aloud", "How to write a good essay", "Why students feel shy", "The history of reading"], answer: 0, note: "소리 내어 읽기의 이점을 설명해요." },
          { key: "cause", label: "원인", icon: "❓", prompt: "소리 내어 읽으면 새 단어를 더 쉽게 기억하는 이유는 무엇일까요?", options: ["Your brain works on sound, meaning, and rhythm at the same time.", "Students read silently at home.", "Teachers give too much homework.", "New words are very easy."], answer: 0, note: "This helps you remember... 앞의 이유예요." },
          { key: "effect", label: "결과", icon: "➡️", prompt: "소리 내어 읽으면 생기는 결과는 무엇일까요?", options: ["You remember new words more easily.", "You read more slowly.", "You forget your own words.", "You feel shy for a long time."], answer: 0, note: "This helps you remember new words more easily." },
          { key: "detail1", label: "세부 1", icon: "🔍", prompt: "처음에 학생들이 느끼는 감정은 무엇인가요?", options: ["Some students feel shy at first.", "All students feel confident at first.", "Teachers feel shy at first.", "Students stop reading after a week."], answer: 0, note: "Some students feel shy at first." },
          { key: "detail2", label: "세부 2", icon: "🔎", prompt: "교사들은 소리 내어 읽기가 무엇도 높여 준다고 하나요?", options: ["Reading aloud also improves writing.", "Reading aloud replaces writing.", "Reading aloud makes writing harder.", "Reading aloud only helps speaking."], answer: 0, note: "Teachers say reading aloud also improves writing." }
        ],
        summaryPrompt: "이 글을 한 문장으로 요약해 보세요. (예: Reading aloud helps students understand, remember, and write better.)",
        summarySample: "Reading aloud helps students understand, remember, speak, and write better."
      },
      writing: {
        title: "Why I Learn English",
        prompts: [
          { id: "b1p-wp1", q: "왜 영어를 배우나요?", chips: ["I learn English because it opens many doors for me.", "I study English so that I can communicate with people around the world."], placeholder: "I learn English because ..." },
          { id: "b1p-wp2", q: "영어를 어떻게 공부하나요?", chips: ["I practice speaking and reading aloud every day.", "I listen to short conversations and write down new words."], placeholder: "I practice ..." },
          { id: "b1p-wp3", q: "어려운 점은 무엇이고 어떻게 극복하나요?", chips: ["Speaking is hard, but I keep practicing without fear of mistakes.", "Some words are difficult, so I review them often and use them in sentences."], placeholder: "Speaking is hard, but ..." },
          { id: "b1p-wp4", q: "앞으로 어떤 목표가 있나요?", chips: ["My goal is to give a confident presentation in English.", "I hope to travel and make friends using English."], placeholder: "My goal is to ..." }
        ]
      }
    },
    /* ---------- 8. B1+ Leader ---------- */
    {
      id: "b1-leader", code: "B1+", cefr: "B1+", name: "Leader", ko: "리더", emoji: "🏆", tint: "gold",
      theme: "리더십과 문제 해결", themeEn: "Leadership & Problem Solving",
      goal: "문제를 나누어 해결하고 팀을 이끄는 과정을 설명할 수 있어요.",
      vocab: [
        { id: "b1l-w1", en: "leader", ko: "지도자", ex: "A good leader listens to others." },
        { id: "b1l-w2", en: "challenge", ko: "과제", ex: "Our team faced a difficult challenge." },
        { id: "b1l-w3", en: "solve", ko: "해결하다", ex: "We worked together to solve the problem." },
        { id: "b1l-w4", en: "team", ko: "팀", ex: "Our team finished the project early." },
        { id: "b1l-w5", en: "decision", ko: "결정", ex: "She made a fair decision." },
        { id: "b1l-w6", en: "support", ko: "지원하다", ex: "Good leaders support their team." }
      ],
      speaking: [
        {
          id: "b1l-t1", tutor: "What makes a good leader?", tutorKo: "좋은 지도자는 어떤 사람인가요?",
          promptKo: "'팀의 말을 듣고 공정하게 결정한다'고 말해 보세요.", model: "A good leader listens to the team and makes fair decisions.", ko: "좋은 지도자는 팀의 말을 듣고 공정하게 결정해요.",
          hints: ["A good leader listens to …", "A good leader is someone who …"], accept: ["listens to", "fair decision", "good leader", "makes fair"],
          traps: [{ wrong: "A good leader listen to the team and make fair decision", right: "A good leader listens to the team and makes fair decisions.", why: "A good leader(3인칭 단수) 뒤 동사에는 -s를 붙여요: listens, makes." }],
          pron: [{ text: "listens to", tip: "listens의 t를 살짝 '리슨즈 투'." }],
          why: "지도자 설명은 A good leader + 동사(-s)로 말해요."
        },
        {
          id: "b1l-t2", tutor: "How do you solve a hard problem?", tutorKo: "어려운 문제를 어떻게 해결하나요?",
          promptKo: "'작은 단계로 나눠서 하나씩 해결한다'고 말해 보세요.", model: "I break it into smaller steps and solve them one by one.", ko: "작은 단계로 나눠서 하나씩 해결해요.",
          hints: ["I break it into …", "I solve them one by one"], accept: ["break it into", "smaller steps", "one by one", "solve them"],
          traps: [{ wrong: "I break it to smaller steps", right: "I break it into smaller steps.", why: "'~로 나누다'는 break into. to는 목적·방향이에요." }],
          pron: [{ text: "break it into", tip: "break it into를 '브레이킷 인투'처럼 이어요." }],
          why: "문제 해결은 I break it into smaller steps로 설명해요."
        },
        {
          id: "b1l-t3", tutor: "What do you do when your team disagrees?", tutorKo: "팀이 의견이 다를 때 어떻게 하나요?",
          promptKo: "'모두의 말을 듣고 중간점을 찾는다'고 말해 보세요.", model: "I listen to everyone and find a middle ground.", ko: "모두의 말을 듣고 중간점을 찾아요.",
          hints: ["I listen to everyone and …", "I try to find a middle ground"], accept: ["listen to everyone", "middle ground", "find a middle"],
          traps: [{ wrong: "I listen everyone and find middle ground", right: "I listen to everyone and find a middle ground.", why: "'~의 말을 듣다'는 listen to + 사람이에요." }],
          pron: [{ text: "middle ground", tip: "middle ground를 '미들 그라운드'처럼." }],
          why: "의견 충돌 해결은 listen to everyone / find a middle ground로 말해요."
        }
      ],
      grammar: {
        point: "관계대명사와 조건문 If",
        explain: "사람·것을 꾸며 줄 때는 who(사람)·that을 쓰고(예: a leader who listens), 조건은 If + 현재시제, 결과는 현재/미래시제로 말해요.",
        examples: ["A good leader is someone who listens to the team.", "If you practice every day, you will improve.", "If it rains, we will stay home."],
        quiz: [
          { q: "A good leader is someone ___ listens to the team.", options: ["who", "which", "what", "where"], answer: 0, why: "사람(someone)을 꾸며 줄 때는 who를 써요." },
          { q: "If you practice every day, you ___ improve.", options: ["will", "are", "were", "would have"], answer: 0, why: "If 조건문은 현재시제로 조건을, will로 결과를 말해요." },
          { q: "The project ___ everyone liked got the best grade.", options: ["that", "who", "what", "whose"], answer: 0, why: "사물(project)을 꾸며 줄 때는 that을 써요." }
        ]
      },
      reading: {
        title: "Mina's Team Project",
        text: "Mina's team had a big project, but the members could not agree on a topic. Mina listened to everyone's ideas and put them on the board. Then she asked the team to vote. The group chose a topic that everyone liked. Because they worked together, the project finished early and got the best grade. Mina learned that good leaders support their team.",
        ko: "미나의 팀은 큰 프로젝트가 있었지만, 팀원들은 주제에 동의하지 못했어요. 미나는 모두의 아이디어를 듣고 칠판에 적었어요. 그리고 팀에게 투표하자고 했어요. 팀은 모두가 좋아하는 주제를 골랐어요. 함께 일한 덕분에 프로젝트는 일찍 끝났고 최고 점수를 받았어요. 미나는 좋은 리더는 팀을 지원한다는 것을 배웠어요.",
        fields: [
          { key: "topic", label: "주제", icon: "🎯", prompt: "이 글의 주제는 무엇일까요?", options: ["How Mina led her team project", "How to vote in class", "Mina's favorite subject", "A new school project rule"], answer: 0, note: "미나가 팀 프로젝트를 이끈 이야기예요." },
          { key: "cause", label: "원인", icon: "❓", prompt: "팀에 문제가 생긴 원인은 무엇이었나요?", options: ["The members could not agree on a topic.", "The project was too easy.", "Mina wanted to work alone.", "The teacher chose the topic."], answer: 0, note: "but 앞: 'the members could not agree on a topic.'" },
          { key: "effect", label: "결과", icon: "➡️", prompt: "이야기의 결과는 무엇일까요?", options: ["The project finished early and got the best grade.", "The project failed.", "The team changed the teacher.", "Mina left the team."], answer: 0, note: "the project finished early and got the best grade." },
          { key: "detail1", label: "세부 1", icon: "🔍", prompt: "미나가 팀원들의 의견을 듣고 한 일은 무엇일까요?", options: ["She asked the team to vote.", "She chose the topic alone.", "She put her own idea first.", "She asked the teacher to vote."], answer: 0, note: "Then she asked the team to vote." },
          { key: "detail2", label: "세부 2", icon: "🔎", prompt: "미나가 이 경험에서 배운 것은 무엇인가요?", options: ["Mina learned that good leaders support their team.", "Mina learned that voting is always wrong.", "Mina learned that leaders work alone.", "Mina learned that projects are easy."], answer: 0, note: "마지막 문장: good leaders support their team." }
        ],
        summaryPrompt: "이 글을 한 문장으로 요약해 보세요. (예: Mina led her team to a good result by listening and voting.)",
        summarySample: "Mina led her team to a great result by listening, voting, and supporting each other."
      },
      writing: {
        title: "A Good Leader",
        prompts: [
          { id: "b1l-wp1", q: "좋은 리더는 어떤 사람인가요?", chips: ["A good leader listens to everyone and supports the team.", "Good leaders stay calm and make fair decisions."], placeholder: "A good leader ..." },
          { id: "b1l-wp2", q: "리더가 해결해야 할 문제는 무엇인가요?", chips: ["A leader must solve disagreements inside the team.", "Leaders often face difficult challenges under pressure."], placeholder: "A leader must ..." },
          { id: "b1l-wp3", q: "어떻게 해결하나요?", chips: ["They break the problem into smaller steps and find a middle ground.", "A good leader asks for opinions and votes on the best idea."], placeholder: "They ..." },
          { id: "b1l-wp4", q: "나의 리더십 목표는 무엇인가요?", chips: ["My goal is to become a leader who supports my team.", "I want to practice listening and making fair decisions."], placeholder: "My goal is to ..." }
        ]
      }
    }
  ];

  function levelById(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return null;
  }
  function defaultLevelId() { return LEVELS[0].id; }

  /* ============================================================
   * 채점·조립·집계 (순수 함수)
   * ============================================================ */
  function hasHangul(s) {
    return /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(String(s || ""));
  }

  /** 소문자·구두점 정리(어퍼스트로피는 남겨 I'm / I'd를 살립니다). */
  function normReply(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[.,!?;:"()[\]{}\u2026\-\u2014]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function hasPhrase(norm, phrase) {
    var p = normReply(phrase);
    if (!p) return false;
    return (" " + norm + " ").indexOf(" " + p + " ") >= 0;
  }
  function sim(a, b) {
    if (C && C.similarity) { try { return C.similarity(a, b, "en"); } catch (e) { /* noop */ } }
    return 0;
  }

  /** 튜터 한 턴 채점 — ok / fix / ko / empty */
  function evaluateTurn(turn, reply) {
    var raw = String(reply == null ? "" : reply).trim();
    var pron = (turn && turn.pron) || [];
    var hints = (turn && turn.hints) || [];
    if (!raw) {
      return {
        kind: "empty", ok: false, title: "아직 답이 비어 있어요",
        feedback: "답을 입력하거나 🎙 녹음 버튼으로 말해 보세요.", hint: hints[0] || "",
        hints: hints, correction: null, pron: pron
      };
    }
    if (hasHangul(raw)) {
      return {
        kind: "ko", ok: false, title: "한국어로 적었어요",
        feedback: "영어로 말해 보세요. 힌트 칩을 누르면 시작 문장이 채워져요.",
        hint: hints[0] || "", hints: hints,
        correction: { wrong: raw, right: turn.model, why: turn.why || "이렇게 영어로 말해 보세요." },
        pron: pron
      };
    }
    var n = normReply(raw);
    var traps = turn.traps || [];
    for (var ti = 0; ti < traps.length; ti++) {
      var tr = traps[ti];
      var tn = normReply(tr.wrong);
      if (tn && (n === tn || hasPhrase(n, tr.wrong))) {
        return {
          kind: "fix", ok: false, title: "거의 맞았어요! 한 군데만 고쳐요",
          feedback: tr.why, hint: hints[0] || "", hints: hints,
          correction: { wrong: raw, right: tr.right || turn.model, why: tr.why },
          pron: pron
        };
      }
    }
    var accept = turn.accept || [];
    for (var ai = 0; ai < accept.length; ai++) {
      if (hasPhrase(n, accept[ai])) {
        return { kind: "ok", ok: true, title: "좋아요! 자연스러워요 🎉", feedback: "모범 문장과 아주 비슷해요. 원어민 발음도 들어 보세요.", hint: "", hints: [], correction: null, pron: pron };
      }
    }
    if (sim(raw, turn.model) >= 0.88) {
      return { kind: "ok", ok: true, title: "좋아요! 자연스러워요 🎉", feedback: "모범 문장과 아주 비슷해요. 원어민 발음도 들어 보세요.", hint: "", hints: [], correction: null, pron: pron };
    }
    return {
      kind: "fix", ok: false, title: "조금 달라요. 이렇게 말해 보세요",
      feedback: turn.why || "모범 문장을 보고 다시 말해 보세요.", hint: hints[0] || "", hints: hints,
      correction: { wrong: raw, right: turn.model, why: turn.why || "이렇게 영어로 말해 보세요." },
      pron: pron
    };
  }

  function checkMappingField(field, idx) { return !!field && idx === field.answer; }

  /** Guided Writing — 가이드 질문 답을 하나의 영어 문단 초안으로 조립 */
  function buildDraft(level, answers) {
    var prompts = (level && level.writing && level.writing.prompts) || [];
    var connectors = ["", "Also, ", "Next, ", "Finally, "];
    var sentences = [];
    var korean = [];
    prompts.forEach(function (p, i) {
      var a = String((answers && answers[p.id]) || "").trim();
      if (!a) return;
      if (hasHangul(a)) { korean.push(i); return; }
      var s = a.replace(/\s+/g, " ").replace(/^[\-\u2022\s]+/, "");
      if (!/[.!?]$/.test(s)) s += ".";
      var hasConn = /^(also|next|finally|first|then|however|in addition|because|so|after|but|and)\b/i.test(s);
      if (i > 0 && !hasConn) {
        var conn = connectors[Math.min(i, connectors.length - 1)];
        s = conn + s.charAt(0).toLowerCase() + s.slice(1);
      }
      s = s.replace(/\bi\b/g, "I").replace(/^(\w)/, function (m) { return m.toUpperCase(); });
      sentences.push(s);
    });
    return { draft: sentences.join(" "), sentences: sentences, korean: korean };
  }

  /** Guided Writing 피드백 — 6가지 체크리스트와 점수 */
  function feedbackDraft(level, answers, draftInfo) {
    var prompts = (level && level.writing && level.writing.prompts) || [];
    var d = draftInfo || buildDraft(level, answers);
    var answered = prompts.filter(function (p) { return String((answers && answers[p.id]) || "").trim().length > 0; }).length;
    var words = d.draft ? d.draft.split(/\s+/).filter(Boolean).length : 0;
    var linkCount = (d.draft.match(/\b(also|next|finally|first|then|however|because|so|in addition|after|but)\b/gi) || []).length;
    var punctOk = d.sentences.length > 0 && d.sentences.every(function (s) { return /[.!?]$/.test(s); });
    var vocabUsed = 0;
    (level.vocab || []).forEach(function (w) {
      var esc = String(w.en || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (esc && new RegExp("\\b" + esc + "\\b", "i").test(d.draft)) vocabUsed += 1;
    });
    var checks = [
      { id: "answers", label: prompts.length + "개 가이드 질문에 모두 답했어요", ok: prompts.length > 0 && answered === prompts.length, tip: "아직 " + (prompts.length - answered) + "개 질문에 답하지 않았어요." },
      { id: "english", label: "모두 영어 문장으로 썼어요", ok: d.sentences.length > 0 && d.korean.length === 0, tip: "한국어로 쓴 답을 영어로 바꿔 보세요." },
      { id: "length", label: "14단어 이상 문단이에요", ok: words >= 14, tip: "문장을 조금 더 길게 써 보세요. (지금 " + words + "단어)" },
      { id: "links", label: "연결어(Also, Next, Finally)로 문단을 이었어요", ok: linkCount >= 2, tip: "문장 앞에 Also, Next, Finally를 넣어 보세요." },
      { id: "punct", label: "문장마다 대문자로 시작하고 마침표로 끝나요", ok: punctOk, tip: "첫 글자는 대문자, 끝에는 마침표(.)를 찍어요." },
      { id: "voca", label: "이번 단계 어휘를 1개 이상 썼어요", ok: vocabUsed >= 1, tip: "이번 단계 단어(" + (level.vocab || []).slice(0, 3).map(function (w) { return w.en; }).join(", ") + " 등)를 넣어 보세요." }
    ];
    var passed = checks.filter(function (c) { return c.ok; }).length;
    var score = Math.round(passed / checks.length * 100);
    var grade = score >= 85 ? "훌륭해요! 🎉" : score >= 60 ? "좋아요! 조금만 다듬으면 완벽해요" : "초안을 만들었어요. 아래 팁대로 고쳐 보세요.";
    var tips = checks.filter(function (c) { return !c.ok; }).map(function (c) { return c.tip; });
    return { score: score, grade: grade, words: words, checks: checks, tips: tips, draft: d.draft, sentences: d.sentences, korean: d.korean, vocabUsed: vocabUsed, linkCount: linkCount };
  }

  /** 단계 진도 (level, 저장된 progress) → 5단계 진행 */
  function levelProgress(level, prog) {
    level = level || LEVELS[0];
    prog = prog || {};
    var pVocab = prog.vocab || {};
    var pSpeak = prog.speak || {};
    var pGram = (prog.grammar && prog.grammar.answers) || {};
    var pMap = prog.mapping || {};
    var pWrite = prog.writing || {};
    var vocabDone = level.vocab.filter(function (w) { return !!pVocab[w.id]; }).length;
    var speakDone = level.speaking.filter(function (t) { return pSpeak[t.id] && pSpeak[t.id].done; }).length;
    var gramDone = level.grammar.quiz.filter(function (q, i) { return !!pGram[i]; }).length;
    var mapDone = pMap.done === true;
    var fieldsDone = level.reading.fields.filter(function (f) { return pMap.fields && pMap.fields[f.key]; }).length;
    var writeDone = pWrite.done === true;
    var steps = [];
    steps.push({ id: "vocab", done: vocabDone >= level.vocab.length, count: vocabDone, total: level.vocab.length });
    steps.push({ id: "tutor", done: speakDone >= level.speaking.length, count: speakDone, total: level.speaking.length });
    steps.push({ id: "grammar", done: gramDone >= level.grammar.quiz.length, count: gramDone, total: level.grammar.quiz.length });
    steps.push({ id: "mapping", done: mapDone, count: fieldsDone, total: level.reading.fields.length });
    steps.push({ id: "writing", done: writeDone, count: writeDone ? 1 : 0, total: 1 });
    var doneSteps = steps.filter(function (s) { return s.done; }).length;
    return {
      vocab: { done: vocabDone, total: level.vocab.length, complete: vocabDone >= level.vocab.length },
      speaking: { done: speakDone, total: level.speaking.length, complete: speakDone >= level.speaking.length },
      grammar: { done: gramDone, total: level.grammar.quiz.length, complete: gramDone >= level.grammar.quiz.length },
      mapping: { done: fieldsDone, total: level.reading.fields.length, complete: mapDone },
      writing: { done: writeDone ? 1 : 0, total: 1, complete: writeDone },
      steps: steps, doneSteps: doneSteps, totalSteps: steps.length,
      pct: Math.round(doneSteps / steps.length * 100),
      complete: doneSteps === steps.length
    };
  }

  /* ---------- 6대 영역 점수 (localStorage 학습 기록 기반) ---------- */
  function countWhere(obj, fn) {
    if (!isObj(obj)) return 0;
    var n = 0;
    Object.keys(obj).forEach(function (k) { if (fn(obj[k], k)) n += 1; });
    return n;
  }
  function cap100(n, max) {
    if (!max || max <= 0) return 0;
    return clamp(Math.round((Number(n) || 0) / max * 100), 0, 100);
  }
  function scoreArr(st, el) {
    var act = (el && isObj(el.activity)) ? el.activity : {};
    function A(k) { return Math.max(0, Number(act[k]) || 0); }
    var prog = (el && isObj(el.progress)) ? el.progress : {};
    var elVocab = 0, elGram = 0, elMap = 0, elWrite = 0;
    Object.keys(prog).forEach(function (lid) {
      var p = prog[lid] || {};
      elVocab += Object.keys(p.vocab || {}).length;
      elGram += Object.keys((p.grammar && p.grammar.answers) || {}).length;
      if (p.mapping && p.mapping.done) elMap += 1;
      if (p.writing && p.writing.done) elWrite += 1;
    });
    var booksTotal = (global.KING_READERS && global.KING_READERS.books) ? global.KING_READERS.books.length : 8;
    var briefsTotal = (global.KING_RINGLE && global.KING_RINGLE.BRIEFS) ? global.KING_RINGLE.BRIEFS.length : 8;
    var outTotal = (global.KING_OUTPUT && global.KING_OUTPUT.topics) ? global.KING_OUTPUT.topics.length : 14;
    var gramTotal = (global.KING_GRAMMAR && global.KING_GRAMMAR.items) ? global.KING_GRAMMAR.items.length : 25;
    var kessamTotal = (global.KING_KESSAM && global.KING_KESSAM.items) ? global.KING_KESSAM.items.length : 25;
    var nsTotal = (global.KING_NOESEGIM && global.KING_NOESEGIM.CARDS) ? global.KING_NOESEGIM.CARDS.length : 24;
    var rpTotal = (global.KING_ROLEPLAY && global.KING_ROLEPLAY.scenarios) ? global.KING_ROLEPLAY.scenarios.length : 10;
    var speechTotal = (global.KING_SPEAK26 && global.KING_SPEAK26.DAILY_GOAL) ? global.KING_SPEAK26.DAILY_GOAL : 100;

    // 듣기 — 소리튠 귀 퀴즈 최고점 · 도서관 완독 · 받아쓰기 · 포도 회화 턴 · 엘리아 듣기 활동
    var earBest = (st.soritune && st.soritune.ear) ? clamp(Number(st.soritune.ear.best) || 0, 0, 100) : 0;
    var libDone = countWhere(st.library, function (r) { return r && r.done; });
    var dictDone = countWhere(st.dict, function (r) { return r && ((Number(r.tries) || 0) > 0 || (Number(r.best) || 0) > 0); });
    var podoTurns = (st.podo27 && st.podo27.stats) ? (Number(st.podo27.stats.ok) || 0) + (Number(st.podo27.stats.fixed) || 0) : 0;
    var listening = Math.round(
      0.30 * earBest +
      0.22 * cap100(libDone, booksTotal) +
      0.16 * cap100(dictDone, 20) +
      0.12 * cap100(podoTurns, 12) +
      0.20 * cap100(A("listening"), 40)
    );

    // 말하기 — 스픽 누적 발화 · 롤플레이 완료 · 포도 회화 · 프리토크 턴 · 엘리아 말하기 활동
    var spoken = (st.speak26 && Number(st.speak26.totalSpoken)) || 0;
    var rpDone = countWhere(st.roleplay && st.roleplay.runs, function (r) { return r && r.done; });
    var tutorTurns = (st.tutor && Number(st.tutor.turns)) || 0;
    var speaking = Math.round(
      0.24 * cap100(spoken, speechTotal) +
      0.20 * cap100(rpDone, rpTotal) +
      0.16 * cap100(podoTurns, 12) +
      0.14 * cap100(tutorTurns, 30) +
      0.26 * cap100(A("speaking"), 40)
    );

    // 읽기 — 도서관 완독 · 링글 브리핑 · 촛불? 초이스 독해 · 엘리아 독해(Mapping)
    var briefs = countWhere(st.ringle && st.ringle.briefs, function (r) { return r && (r.done || r.read || r.doneAt || r === true); });
    var reading = Math.round(
      0.28 * cap100(libDone, booksTotal) +
      0.22 * cap100(briefs, briefsTotal) +
      0.24 * cap100(elMap, 8) +
      0.26 * cap100(A("reading"), 40)
    );

    // 쓰기 — 1일 1아웃풋 · 최선 에세이 · 케쌤 영작 · 엘리아 Guided Writing
    var outDone = countWhere(st.output && st.output.topics, function (t) { return t && t.done; });
    var essays = (st.chosen && Array.isArray(st.chosen.essays)) ? st.chosen.essays.length : 0;
    var kessamDone = countWhere(st.kessam && st.kessam.items, function (r) { return r && r.done; });
    var writing = Math.round(
      0.22 * cap100(outDone, outTotal) +
      0.14 * cap100(essays, 6) +
      0.14 * cap100(kessamDone, kessamTotal) +
      0.22 * cap100(elWrite, 8) +
      0.28 * cap100(A("writing"), 40)
    );

    // 어휘 — 단어집 외운 단어 · 뇌새김 그림 카드 · 엘리아 단어 · 엘리아 어휘 활동
    var wordsMastered = Object.keys((st.words && st.words.mastered) || {}).length;
    var nsSeen = Object.keys(((st.noesegim && st.noesegim.cards) || {}).seen || {}).length;
    var voca = Math.round(
      0.24 * cap100(wordsMastered, 30) +
      0.18 * cap100(nsSeen, nsTotal) +
      0.26 * cap100(elVocab, 24) +
      0.32 * cap100(A("voca"), 40)
    );

    // 문법 — 서술형 문법 · 케쌤 영작 · 영어인바디 진단 · 엘리아 문법
    var gramDone = countWhere(st.grammar && st.grammar.items, function (r) { return r && r.done; });
    var twoPct = (st.two && st.two.last && Number(st.two.last.pct)) || 0;
    var grammar = Math.round(
      0.24 * cap100(gramDone, gramTotal) +
      0.16 * cap100(kessamDone, kessamTotal) +
      0.12 * cap100(twoPct, 100) +
      0.20 * cap100(elGram, 24) +
      0.28 * cap100(A("grammar"), 40)
    );

    return {
      listening: clamp(listening, 0, 100),
      speaking: clamp(speaking, 0, 100),
      reading: clamp(reading, 0, 100),
      writing: clamp(writing, 0, 100),
      voca: clamp(voca, 0, 100),
      grammar: clamp(grammar, 0, 100)
    };
  }
  function areaScores(state) {
    var st = isObj(state) ? state : {};
    return scoreArr(st, st.elea28 || {});
  }

  /** 가장 점수가 낮은 1~2개 영역 (동점이면 AREAS 순서, 12점 이내거나 70 이하면 2개) */
  function lowestAreas(scores, max) {
    max = max || 2;
    var list = AREAS.map(function (a, i) {
      return { id: a.id, score: clamp(Math.round(Number(scores && scores[a.id]) || 0), 0, 100), order: i };
    });
    list.sort(function (x, y) { return x.score - y.score || x.order - y.order; });
    var out = [list[0].id];
    if (max >= 2 && list.length > 1) {
      if (list[1].score <= 70 || list[1].score - list[0].score <= 12) out.push(list[1].id);
    }
    return out;
  }

  function rotateOptions(correct, distractors, pos) {
    var opts = [];
    var di = 0;
    for (var i = 0; i < distractors.length + 1; i++) {
      if (i === pos) opts.push(correct);
      else opts.push(distractors[di++]);
    }
    return opts;
  }

  /** 영역별 맞춤 보충 과제 (현재 단계 콘텐츠에서 자동 생성) */
  function buildTask(area, levelId) {
    var lv = levelById(levelId) || LEVELS[0];
    var a = areaById(area);
    var questions = [];
    var title = "", desc = "";
    if (area === "voca") {
      title = "어휘 보충 · 단어 뜻 4지선다";
      desc = "이번 단계 단어 6개 중 4개의 뜻을 확인해요.";
      for (var i = 0; i < 4; i++) {
        var w = lv.vocab[i];
        var dist = [];
        for (var k = 0; k < 3; k++) dist.push(lv.vocab[(i + k + 1) % lv.vocab.length].ko);
        var pos = i % 4;
        questions.push({
          type: "mc", prompt: "다음 단어의 뜻은? '" + w.en + "'",
          options: rotateOptions(w.ko, dist, pos), answer: pos, note: w.en + " = " + w.ko + " · " + w.ex
        });
      }
    } else if (area === "listening") {
      title = "듣기 보충 · 듣고 뜻 고르기";
      desc = "원어민 발음을 듣고 알맞은 뜻을 고르세요.";
      for (var j = 0; j < 3; j++) {
        var wl = lv.vocab[j];
        var dl = [];
        for (var kl = 0; kl < 3; kl++) dl.push(lv.vocab[(j + kl + 1) % lv.vocab.length].ko);
        var pl = j % 4;
        questions.push({
          type: "mc", prompt: "🔊 들리는 단어의 뜻을 고르세요", speak: wl.en,
          options: rotateOptions(wl.ko, dl, pl), answer: pl, note: wl.en + " = " + wl.ko
        });
      }
    } else if (area === "reading") {
      title = "읽기 보충 · 지문 핵심 정보";
      desc = "지문의 원인·결과·세부사항을 다시 확인해요.";
      var flds = lv.reading.fields.slice(1, 4);
      for (var r = 0; r < flds.length; r++) {
        var f = flds[r];
        questions.push({ type: "mc", prompt: f.prompt, options: f.options.slice(), answer: f.answer, note: f.note });
      }
    } else if (area === "writing") {
      title = "쓰기 보충 · 뜻에 맞는 영어 문장";
      desc = "한국어 뜻에 맞는 영어 문장을 고르세요.";
      for (var wi = 0; wi < 3; wi++) {
        var p = lv.writing.prompts[wi];
        var dw = [];
        for (var kw = 1; kw < 4; kw++) dw.push(lv.writing.prompts[(wi + kw) % 4].chips[0]);
        var pw = wi % 4;
        questions.push({
          type: "mc", prompt: "다음 뜻에 맞는 영어 문장을 고르세요: '" + p.q + "'",
          options: rotateOptions(p.chips[0], dw, pw), answer: pw, note: "예: " + p.chips.join(" / ")
        });
      }
    } else if (area === "grammar") {
      title = "문법 보충 · 핵심 문법 3문제";
      desc = "이번 단계 문법 포인트(" + lv.grammar.point + ")를 다시 풀어요.";
      for (var gi = 0; gi < lv.grammar.quiz.length; gi++) {
        var g = lv.grammar.quiz[gi];
        questions.push({ type: "mc", prompt: "빈칸에 알맞은 말을 고르세요: " + g.q, options: g.options.slice(), answer: g.answer, note: g.why });
      }
    } else {
      title = "말하기 보충 · 핵심 문장 따라 말하기";
      desc = "한국어 뜻을 보고 영어로 말한 뒤 모범 문장과 비교하세요.";
      for (var si = 0; si < lv.speaking.length; si++) {
        var t = lv.speaking[si];
        questions.push({ type: "speak", prompt: t.promptKo, model: t.model, ko: t.ko, hint: t.hints[0] || "" });
      }
    }
    return {
      id: (area || "listening") + ":" + lv.id, area: a.id, areaKo: a.ko, areaEn: a.en, emoji: a.emoji,
      title: title, desc: desc, levelId: lv.id, questions: questions
    };
  }

  function buildSupplement(areas, levelId) {
    return (areas || []).map(function (id) { return buildTask(id, levelId); });
  }

  /* ---------- SVG 차트 ---------- */
  function radarSvg(scores) {
    var cx = 150, cy = 118, R = 78;
    var pts = AREAS.map(function (a, i) {
      var ang = (-90 + i * 60) * Math.PI / 180;
      var v = clamp(Math.round(Number(scores && scores[a.id]) || 0), 0, 100) / 100;
      return {
        a: a, v: v, ang: ang,
        x: cx + Math.cos(ang) * R * v, y: cy + Math.sin(ang) * R * v,
        ax: cx + Math.cos(ang) * R, ay: cy + Math.sin(ang) * R
      };
    });
    var rings = "";
    [0.25, 0.5, 0.75, 1].forEach(function (k) {
      rings += '<polygon points="' + pts.map(function (p) {
        return (cx + Math.cos(p.ang) * R * k).toFixed(1) + "," + (cy + Math.sin(p.ang) * R * k).toFixed(1);
      }).join(" ") + '" fill="none" stroke="#e5e7eb" stroke-width="1"/>';
    });
    var axes = pts.map(function (p) {
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p.ax.toFixed(1) + '" y2="' + p.ay.toFixed(1) + '" stroke="#e5e7eb" stroke-width="1"/>';
    }).join("");
    var poly = pts.map(function (p) { return p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
    var dots = pts.map(function (p) {
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.2" fill="' + p.a.color + '" stroke="#fff" stroke-width="1.5"/>';
    }).join("");
    var labels = pts.map(function (p) {
      var lx = cx + Math.cos(p.ang) * (R + 24);
      var ly = cy + Math.sin(p.ang) * (R + 24);
      var coarse = Math.cos(p.ang);
      var anchor = Math.abs(coarse) < 0.25 ? "middle" : (coarse > 0 ? "start" : "end");
      var dy = Math.sin(p.ang) < -0.5 ? -2 : (Math.sin(p.ang) > 0.5 ? 10 : 4);
      return '<text x="' + lx.toFixed(1) + '" y="' + (ly + dy).toFixed(1) + '" text-anchor="' + anchor + '" font-size="11" font-weight="800" fill="#374151">' + p.a.ko + ' ' + Math.round(p.v * 100) + '</text>';
    }).join("");
    return '<svg viewBox="0 0 300 244" class="ea-radar-svg" role="img" aria-label="6대 영역 레이더 차트" xmlns="http://www.w3.org/2000/svg">' +
      rings + axes +
      '<polygon class="ea-radar-poly" points="' + poly + '" fill="rgba(245,158,11,.28)" stroke="#f59e0b" stroke-width="2.5" stroke-linejoin="round"/>' +
      dots + labels +
      '</svg>';
  }

  function barsSvg(scores) {
    var rowH = 30, top = 8, W = 320;
    var H = top * 2 + AREAS.length * rowH;
    var parts = "";
    AREAS.forEach(function (a, i) {
      var v = clamp(Math.round(Number(scores && scores[a.id]) || 0), 0, 100);
      var y = top + i * rowH;
      var bw = Math.round(190 * v / 100);
      parts += '<text x="0" y="' + (y + 15) + '" font-size="11" font-weight="800" fill="#374151">' + a.ko + '</text>';
      parts += '<rect x="52" y="' + (y + 3) + '" width="190" height="14" rx="7" fill="#f3f4f6"/>';
      parts += '<rect class="ea-bar-fill" data-area="' + a.id + '" x="52" y="' + (y + 3) + '" width="' + bw + '" height="14" rx="7" fill="' + a.color + '"/>';
      parts += '<text x="' + (W - 4) + '" y="' + (y + 15) + '" text-anchor="end" font-size="11" font-weight="900" fill="#111827">' + v + '</text>';
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="ea-bars-svg" role="img" aria-label="6대 영역 막대 그래프" xmlns="http://www.w3.org/2000/svg">' + parts + '</svg>';
  }

  function monthlySummary(state, month) {
    var st = isObj(state) ? state : {};
    var el = isObj(st.elea28) ? st.elea28 : {};
    var m = (el.monthly && isObj(el.monthly[month])) ? el.monthly[month] : { areas: {}, days: {} };
    var days = Object.keys(m.days || {}).length;
    var xp = 0;
    Object.keys(st.daily || {}).forEach(function (k) {
      if (k.indexOf(month) === 0) xp += Math.max(0, Number(st.daily[k]) || 0);
    });
    var areas = {};
    AREAS.forEach(function (a) { areas[a.id] = Math.max(0, Number((m.areas || {})[a.id]) || 0); });
    return { month: month, days: days, xp: xp, areas: areas };
  }

  /* ============================================================
   * 화면 — KingElea28
   * ============================================================ */
  function S() { return global.KingStore; }
  function M() { return global.KING_ELEA28; }

  var EA = {
    deps: null, root: null, view: "hub",
    session: null, fb: null, replyText: "",
    rec: { status: "idle", url: null, startedAt: 0, duration: 0, played: 0, playedMode: "", err: "" },
    speaking: false, mouth: "rest", expression: "idle", talkTicks: 0,
    talkTimer: null, talkTimeout: null, talkToken: 0, talkExpr: "idle",
    mapWrong: null, mapKo: false, mapSummaryDraft: "",
    gramPicked: {}, gramSolved: {}, gramWrong: null,
    writeAnswers: {}, lastFeedback: null, lastDraft: null,
    report: null, sup: null,
    recTimer: null, recMedia: null, recStream: null, recChunks: []
  };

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
  function toast(msg) { if (EA.deps && EA.deps.toast) EA.deps.toast(msg); }
  function beep(kind) { if (EA.deps && EA.deps.beep) { try { EA.deps.beep(kind); } catch (e) { /* noop */ } } }
  function confetti() { if (EA.deps && EA.deps.confetti) { try { EA.deps.confetti(); } catch (e) { /* noop */ } } }
  function addXp(n) { if (EA.deps && EA.deps.addXp) { try { EA.deps.addXp(n); } catch (e) { /* noop */ } } }
  function scrollTop() {
    try {
      var m = global.document.getElementById ? global.document.getElementById("main") : null;
      if (m) m.scrollTop = 0;
    } catch (e) { /* noop */ }
  }
  function wordKey(i) { return "eaW" + i; }

  /* ---------- 소리·디지털 휴먼(입모양·표정) ---------- */
  var MOUTH_CYCLE = ["small", "wide", "round", "wide", "small", "rest"];

  function liveAvatar() {
    try { return global.document.getElementById ? global.document.getElementById("eaAvatar") : null; } catch (e) { return null; }
  }
  function syncAvatarAttrs() {
    var a = liveAvatar();
    if (a && a.setAttribute) {
      a.setAttribute("data-mouth", EA.mouth);
      a.setAttribute("data-expression", EA.expression);
      a.setAttribute("class", "ea-avatar-svg" + (EA.speaking ? " is-speaking" : ""));
    }
    var st = global.document.getElementById ? global.document.getElementById("eaAvatarStatus") : null;
    if (st) st.textContent = EA.speaking ? "말하는 중…" : (EA.expression === "happy" ? "좋아요! 😊" : EA.expression === "encourage" ? "다시 해 봐요!" : "질문을 들어 보세요");
  }
  function clearTalkTimers() {
    if (EA.talkTimer && typeof clearInterval === "function") { try { clearInterval(EA.talkTimer); } catch (e) { /* noop */ } }
    if (EA.talkTimeout && typeof clearTimeout === "function") { try { clearTimeout(EA.talkTimeout); } catch (e) { /* noop */ } }
    EA.talkTimer = null; EA.talkTimeout = null;
  }
  function startTalk() {
    clearTalkTimers();
    EA.speaking = true;
    EA.expression = "speaking";
    EA.talkTicks = 0;
    EA.mouth = "small";
    syncAvatarAttrs();
    if (hasInterval()) {
      EA.talkTimer = setInterval(function () {
        if (!EA.speaking) return;
        EA.talkTicks += 1;
        EA.mouth = MOUTH_CYCLE[EA.talkTicks % MOUTH_CYCLE.length];
        syncAvatarAttrs();
      }, 110);
    }
  }
  function stopTalk(expr) {
    clearTalkTimers();
    EA.speaking = false;
    EA.mouth = "rest";
    EA.expression = expr || "idle";
    syncAvatarAttrs();
  }
  function stopAudio() {
    EA.talkToken += 1;
    stopTalk("idle");
    if (EA.deps && EA.deps.stopSpeak) { try { EA.deps.stopSpeak(); } catch (e) { /* noop */ } }
  }

  /** TTS 발화 + 입모양·표정 애니메이션. 끝나면(또는 최대 시간 뒤) 입을 닫습니다. */
  function speakLine(text, rate, expr) {
    if (!text) return false;
    stopAudio();
    var token = ++EA.talkToken;
    var finished = false;
    var dur = clamp(900 + String(text).length * 65, 900, 6500);
    function finish() {
      if (finished) return;
      finished = true;
      if (EA.talkToken !== token) return;
      stopTalk(expr || "idle");
    }
    var ok = false;
    try {
      if (EA.deps && EA.deps.speakCue) ok = EA.deps.speakCue(text, "en-US", rate || 0.95, finish);
      else if (EA.deps && EA.deps.speak) ok = EA.deps.speak(text, "en-US", rate || 0.95);
    } catch (e) { ok = false; }
    if (!ok) { finish(); return false; }
    if (!finished) {
      startTalk();
      if (hasTimer()) {
        EA.talkTimeout = setTimeout(finish, dur + 500);
      }
    }
    return true;
  }

  /* ---------- 녹음 (MediaRecorder + 폴백) ---------- */
  function recSupported() {
    try {
      return !!(global.navigator && global.navigator.mediaDevices &&
        typeof global.navigator.mediaDevices.getUserMedia === "function" &&
        typeof global.MediaRecorder !== "undefined");
    } catch (e) { return false; }
  }
  function releaseRec() {
    if (EA.recStream) {
      try { EA.recStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* noop */ }
    }
    EA.recStream = null; EA.recMedia = null;
    if (EA.recTimer && typeof clearTimeout === "function") { try { clearTimeout(EA.recTimer); } catch (e) { /* noop */ } }
    EA.recTimer = null;
  }
  function resetRec() {
    releaseRec();
    if (EA.rec.url && global.URL && global.URL.revokeObjectURL) {
      try { global.URL.revokeObjectURL(EA.rec.url); } catch (e) { /* noop */ }
    }
    EA.rec = { status: "idle", url: null, startedAt: 0, duration: 0, played: 0, playedMode: "", err: "" };
  }
  function startRec() {
    if (EA.rec.status === "recording") return;
    if (EA.rec.url && global.URL && global.URL.revokeObjectURL) { try { global.URL.revokeObjectURL(EA.rec.url); } catch (e) { /* noop */ } }
    EA.rec = { status: "starting", url: null, startedAt: Date.now ? Date.now() : 0, duration: 0, played: 0, playedMode: "", err: "" };
    if (!recSupported()) {
      EA.rec.status = "unsupported";
      paint();
      return;
    }
    paint();
    try {
      global.navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        EA.recStream = stream;
        EA.recChunks = [];
        var rec;
        try {
          rec = new global.MediaRecorder(stream);
        } catch (e) {
          releaseRec();
          EA.rec.status = "unsupported";
          paint();
          return;
        }
        EA.recMedia = rec;
        rec.ondataavailable = function (ev) { if (ev && ev.data && ev.data.size) EA.recChunks.push(ev.data); };
        rec.onstop = function () {
          var made = null;
          try {
            if (EA.recChunks.length && global.Blob && global.URL && global.URL.createObjectURL) {
              made = global.URL.createObjectURL(new global.Blob(EA.recChunks, { type: EA.recChunks[0].type || "audio/webm" }));
            }
          } catch (e) { made = null; }
          var endAt = Date.now ? Date.now() : 0;
          var durMs = Math.max(0, endAt - (EA.rec.startedAt || endAt));
          releaseRec();
          EA.rec.url = made || null;
          EA.rec.duration = durMs;
          EA.rec.status = made ? "ready" : "unsupported";
          paint();
        };
        rec.start();
        EA.rec.status = "recording";
        EA.rec.startedAt = Date.now ? Date.now() : 0;
        if (hasTimer()) EA.recTimer = setTimeout(function () { stopRec(); }, 8000);
        paint();
      }).catch(function (err) {
        releaseRec();
        EA.rec.status = "denied";
        EA.rec.err = (err && err.name) ? String(err.name) : "";
        paint();
      });
    } catch (e) {
      releaseRec();
      EA.rec.status = "unsupported";
      paint();
    }
  }
  function stopRec() {
    if (EA.recMedia && EA.recMedia.state !== "inactive") {
      try { EA.recMedia.stop(); return; } catch (e) { /* 아래 정리 */ }
    }
    releaseRec();
    if (EA.rec.status === "recording" || EA.rec.status === "starting") {
      EA.rec.status = "unsupported";
      paint();
    }
  }
  function toggleRec() {
    if (EA.rec.status === "recording" || EA.rec.status === "starting") stopRec();
    else startRec();
  }
  function playRec() {
    if (!EA.rec.url) {
      EA.rec.playedMode = "fallback";
      EA.rec.played += 1;
      if (EA.deps && EA.deps.speakCue) {
        try { EA.deps.speakCue(currentTurn().model, "en-US", 0.9, function () { stopTalk("idle"); }); } catch (e) { /* noop */ }
      }
      toast("녹음을 재생할 수 없어 원어민 모범 발음을 들려줬어요.");
      paint();
      return false;
    }
    try {
      var a = new global.Audio(EA.rec.url);
      var p = a.play();
      if (p && p.catch) p.catch(function () { /* 재생 실패는 조용히 넘어감 */ });
      EA.rec.playedMode = "audio";
      EA.rec.played += 1;
      paint();
      return true;
    } catch (e) {
      EA.rec.playedMode = "fallback";
      EA.rec.played += 1;
      paint();
      return false;
    }
  }

  /* ---------- 공통 ---------- */
  function currentLevelId() {
    var id = (S() && S().elea28) ? S().elea28.level() : defaultLevelId();
    return levelById(id) ? id : defaultLevelId();
  }
  function currentLevel() {
    return levelById(currentLevelId()) || LEVELS[0];
  }
  function currentProg(levelId) {
    var s = S();
    if (!s || !s.elea28) return {};
    return s.elea28.progress(levelId || currentLevelId());
  }
  function currentSession() { return EA.session; }
  function currentTurn() {
    var lv = currentLevel();
    if (!EA.session) return lv.speaking[0];
    return lv.speaking[EA.session.idx] || lv.speaking[0];
  }

  function paint() {
    if (!EA.root) return;
    clearNode(EA.root);
    var node;
    if (EA.view === "tutor" && EA.session) node = viewTutor();
    else if (EA.view === "vocab") node = viewVocab();
    else if (EA.view === "grammar") node = viewGrammar();
    else if (EA.view === "mapping") node = viewMapping();
    else if (EA.view === "writing") node = viewWriting();
    else if (EA.view === "report") node = viewReport();
    else if (EA.view === "supplement" && EA.sup) node = viewSupplement();
    else { EA.view = "hub"; node = viewHub(); }
    EA.root.appendChild(node);
  }

  function setView(v) {
    stopAudio();
    EA.view = v;
    if (v !== "tutor") { resetRec(); EA.fb = null; }
    if (v === "report") prepareReport();
    paint();
    scrollTop();
  }

  function headBar(title, sub, backTo, backLabel) {
    return el("div", { class: "ea-head" }, [
      el("button", {
        class: "ea-back", type: "button", id: "eaHeadBack",
        on: { click: function () { openViewFromHead(backTo); } }
      }, ["‹ " + (backLabel || "허브")]),
      el("div", { class: "ea-head-copy" }, [
        el("h2", { class: "ea-head-title", text: title }),
        sub ? el("p", { class: "ea-head-sub", text: sub }) : null
      ])
    ]);
  }
  function openViewFromHead(backTo) {
    if (backTo === "today") { if (EA.deps && EA.deps.goHome) EA.deps.goHome(); return; }
    if (backTo === "report") { setView("report"); return; }
    openHub(); paint();
  }

  /* ============================================================
   * 아바타 SVG (입모양·표정·눈깜빡임)
   * ============================================================ */
  function avatarSvg() {
    var cls = "ea-avatar-svg" + (EA.speaking ? " is-speaking" : "");
    var svg =
      '<svg id="eaAvatar" class="' + cls + '" data-mouth="' + EA.mouth + '" data-expression="' + EA.expression + '" viewBox="0 0 240 240" role="img" aria-label="AI 디지털 휴먼 튜터 엠마">' +
      '<circle cx="120" cy="120" r="116" fill="#fff7e0"/>' +
      '<circle cx="120" cy="120" r="104" fill="#fde68a" opacity=".55"/>' +
      '<circle cx="120" cy="120" r="104" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 8" opacity=".55"/>' +
      // 어깨 · 옷
      '<path d="M32 240 C36 196 78 176 120 176 C162 176 204 196 208 240 Z" fill="#4f46e5"/>' +
      '<path d="M100 178 L120 206 L140 178 Z" fill="#e0e7ff"/>' +
      '<path d="M110 196 L120 240 L130 196 Z" fill="#fbbf24"/>' +
      // 목
      '<rect x="102" y="150" width="36" height="34" rx="14" fill="#e8b48f"/>' +
      // 뒤 머리
      '<path d="M48 126 C42 62 80 30 120 30 C160 30 198 62 192 126 C194 158 186 180 174 190 L66 190 C54 180 46 158 48 126 Z" fill="#3d2b56"/>' +
      // 귀
      '<ellipse cx="58" cy="126" rx="9" ry="13" fill="#f1c19f"/>' +
      '<ellipse cx="182" cy="126" rx="9" ry="13" fill="#f1c19f"/>' +
      '<circle cx="58" cy="141" r="4.2" fill="#f59e0b"/>' +
      '<circle cx="182" cy="141" r="4.2" fill="#f59e0b"/>' +
      // 얼굴
      '<ellipse cx="120" cy="120" rx="58" ry="62" fill="#f8d5b8"/>' +
      // 앞 머리(가르마)
      '<path d="M60 104 C62 60 88 40 120 40 C154 40 182 62 180 106 C166 80 146 70 124 78 C104 70 76 78 60 104 Z" fill="#3d2b56"/>' +
      '<path d="M120 40 C132 56 150 66 168 68 C156 56 140 44 120 40 Z" fill="#4b3670"/>' +
      // 눈썹
      '<path class="ea-brow ea-brow-l" d="M82 96 Q96 88 112 94" fill="none" stroke="#3d2b56" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path class="ea-brow ea-brow-r" d="M128 94 Q144 88 158 96" fill="none" stroke="#3d2b56" stroke-width="4.5" stroke-linecap="round"/>' +
      // 눈 (깜빡임)
      '<g class="ea-eye ea-eye-l"><ellipse cx="97" cy="116" rx="10" ry="11" fill="#ffffff"/>' +
      '<circle cx="97" cy="117" r="6" fill="#2e1f45"/><circle cx="99" cy="115" r="2" fill="#ffffff"/></g>' +
      '<g class="ea-eye ea-eye-r"><ellipse cx="143" cy="116" rx="10" ry="11" fill="#ffffff"/>' +
      '<circle cx="143" cy="117" r="6" fill="#2e1f45"/><circle cx="145" cy="115" r="2" fill="#ffffff"/></g>' +
      // 볼
      '<ellipse class="ea-cheek" cx="78" cy="140" rx="11" ry="6" fill="#f9a8d4"/>' +
      '<ellipse class="ea-cheek" cx="162" cy="140" rx="11" ry="6" fill="#f9a8d4"/>' +
      // 코
      '<path d="M120 124 Q117 136 123 138" fill="none" stroke="#d99b72" stroke-width="3" stroke-linecap="round"/>' +
      // 입 (data-mouth로 모양이 바뀜)
      '<g class="ea-mouth-wrap">' +
      '<ellipse class="ea-mouth" cx="120" cy="154" rx="15" ry="4.2" fill="#b4405a"/>' +
      '<ellipse class="ea-mouth-shine" cx="120" cy="155" rx="6" ry="2" fill="#e47a92" opacity=".8"/>' +
      '</g>' +
      // 말할 때 소리 물결
      '<g class="ea-sound">' +
      '<path d="M200 104 Q208 120 200 136" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M212 94 Q224 120 212 146" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>' +
      '</g>' +
      '</svg>';
    return el("div", { class: "ea-avatar", id: "eaAvatarWrap", html: svg });
  }

  /* ============================================================
   * 허브 — 엘리아 AI 튜터 & CEFR 8단계
   * ============================================================ */
  function openHub() {
    stopAudio();
    resetRec();
    EA.session = null; EA.fb = null; EA.sup = null;
    EA.view = "hub";
  }

  function stepRows(level, prog) {
    var lp = levelProgress(level, prog);
    var rows = [
      { id: "vocab", icon: "📚", title: "어휘", sub: level.vocab.length + "개 단어 — 뜻·예문·발음", st: lp.vocab },
      { id: "tutor", icon: "🎤", title: "AI 튜터 스피킹", sub: "디지털 휴먼 엠마와 3문장 회화 · 녹음·교정", st: lp.speaking },
      { id: "grammar", icon: "📐", title: "문법", sub: level.grammar.point, st: lp.grammar },
      { id: "mapping", icon: "🗺️", title: "Mapping 독해", sub: level.reading.title + " · 핵심 정보 카드 정리", st: lp.mapping },
      { id: "writing", icon: "✍️", title: "Guided Writing", sub: level.writing.title + " · 문단 초안 조립 + A4", st: lp.writing }
    ];
    var box = el("div", { class: "ea-steps", id: "eaSteps" });
    rows.forEach(function (r) {
      var count = r.st.done + " / " + r.st.total;
      if (r.id === "writing") count = r.st.complete ? "완료" : "시작 전";
      box.appendChild(el("button", {
        class: "ea-step" + (r.st.complete ? " is-done" : ""), type: "button", id: "eaStep-" + r.id,
        on: { click: function () { openStep(r.id); } }
      }, [
        el("span", { class: "ea-step-ico", text: r.st.complete ? "✅" : r.icon }),
        el("span", { class: "ea-step-copy" }, [
          el("b", { text: r.title }),
          el("span", { text: r.sub })
        ]),
        el("span", { class: "ea-step-count", text: count })
      ]));
    });
    return box;
  }

  function openStep(id) {
    if (id === "vocab") setView("vocab");
    else if (id === "tutor") startTutor(currentLevelId());
    else if (id === "grammar") { EA.gramPicked = {}; EA.gramWrong = null; setView("grammar"); }
    else if (id === "mapping") { EA.mapWrong = null; setView("mapping"); }
    else if (id === "writing") setView("writing");
  }

  function viewHub() {
    var lv = currentLevel();
    var prog = currentProg(lv.id);
    var lp = levelProgress(lv, prog);
    var wrap = el("div", { class: "ea-view ea-view-hub" });

    wrap.appendChild(el("section", { class: "ea-hero", id: "eaHero" }, [
      el("div", { class: "ea-hero-top" }, [
        el("div", { class: "ea-hero-copy" }, [
          el("p", { class: "ea-hero-kicker", text: "ELEA 28 · 엘리아 팩" }),
          el("h1", { class: "ea-hero-title", text: "🌟 엘리아 AI 튜터 & CEFR 8단계" }),
          el("p", { class: "ea-hero-sub", text: "디지털 휴먼 튜터 · Mapping 독해 · Guided Writing · 6대 영역 성장 리포트" })
        ]),
        el("button", { class: "ea-home-btn", type: "button", id: "eaHubHome", on: { click: function () { if (EA.deps && EA.deps.goHome) EA.deps.goHome(); } } }, ["오늘로 ›"])
      ]),
      el("div", { class: "ea-hero-stats" }, [
        el("span", { class: "ea-hero-stat", text: "CEFR 8단계 A0~B1" }),
        el("span", { class: "ea-hero-stat", id: "eaHeroLevel", text: lv.code + " " + lv.name }),
        el("span", { class: "ea-hero-stat", id: "eaHeroPct", text: "진행 " + lp.pct + "%" })
      ])
    ]));

    /* 지금 내 단계 — 연계 5단계 세트 */
    var card = el("section", { class: "ea-card ea-now", id: "eaNowCard" });
    card.appendChild(el("div", { class: "ea-now-head" }, [
      el("div", { class: "ea-now-copy" }, [
        el("p", { class: "ea-now-kicker", text: "지금 내 단계 · " + lv.cefr + " " + lv.ko }),
        el("h2", { class: "ea-now-title", id: "eaLevelTitle", text: lv.emoji + " " + lv.name + " — " + lv.theme }),
        el("p", { class: "ea-now-goal", text: lv.goal })
      ]),
      el("div", { class: "ea-now-pct" }, [
        el("b", { id: "eaNowPct", text: lp.pct + "%" }),
        el("span", { text: lp.doneSteps + " / " + lp.totalSteps + " 완료" })
      ])
    ]));
    card.appendChild(el("div", { class: "ea-progress" }, [
      el("span", { style: "width:" + lp.pct + "%" })
    ]));
    card.appendChild(stepRows(lv, prog));
    card.appendChild(el("div", { class: "ea-quick-row" }, [
      el("button", { class: "ea-quick ea-quick-report", type: "button", id: "eaHubReport", on: { click: function () { setView("report"); } } }, [
        el("span", { class: "ea-quick-ico", text: "📊" }),
        el("span", { class: "ea-quick-copy" }, [el("b", { text: "월간 6대 영역 리포트" }), el("span", { text: "레이더·막대 차트 + 자동 보충 과제" })]),
        el("span", { class: "ea-quick-go", text: "›" })
      ]),
      el("button", { class: "ea-quick ea-quick-print", type: "button", id: "eaHubPrint", on: { click: function () { if (EA.deps && EA.deps.openPrint) EA.deps.openPrint(); } } }, [
        el("span", { class: "ea-quick-ico", text: "🖨️" }),
        el("span", { class: "ea-quick-copy" }, [el("b", { text: "A4 Guided Writing 학습지" }), el("span", { text: lv.writing.title + " 질문·작문 칸 인쇄" })]),
        el("span", { class: "ea-quick-go", text: "›" })
      ])
    ]));
    wrap.appendChild(card);

    /* CEFR 8단계 로드맵 */
    wrap.appendChild(el("div", { class: "ea-section-head" }, [
      el("h2", { text: "CEFR 8단계 로드맵" }),
      el("span", { text: "A0 Beginner → B1+ Leader" })
    ]));
    var road = el("div", { class: "ea-road", id: "eaLevelRoad" });
    LEVELS.forEach(function (item, i) {
      var p = currentProg(item.id);
      var lpi = levelProgress(item, p);
      var on = item.id === lv.id;
      road.appendChild(el("button", {
        class: "ea-level ea-tint-" + item.tint + (on ? " is-active" : "") + (lpi.complete ? " is-complete" : ""),
        type: "button", id: "eaLevel-" + item.id, "aria-pressed": on ? "true" : "false",
        on: {
          click: function () {
            S().elea28.setLevel(item.id);
            EA.fb = null; EA.gramPicked = {}; EA.gramWrong = null; EA.mapWrong = null; EA.writeAnswers = {}; EA.lastFeedback = null;
            paint();
          }
        }
      }, [
        el("span", { class: "ea-level-no", text: String(i + 1) }),
        el("span", { class: "ea-level-badge", text: item.emoji }),
        el("span", { class: "ea-level-copy" }, [
          el("span", { class: "ea-level-top" }, [
            el("b", { class: "ea-level-name", text: item.name }),
            el("i", { class: "ea-level-code", text: item.code + " · " + item.ko })
          ]),
          el("span", { class: "ea-level-theme", text: item.theme + " · " + item.themeEn }),
          el("span", { class: "ea-level-bar" }, [el("span", { style: "width:" + lpi.pct + "%" })])
        ]),
        el("span", { class: "ea-level-pct", text: lpi.pct + "%" })
      ]));
    });
    wrap.appendChild(road);
    wrap.appendChild(el("p", { class: "ea-foot", text: "킹링고 · 엘리아 팩 v28 — 어휘 → 스피킹 → 문법 → Mapping 독해 → Guided Writing" }));
    return wrap;
  }

  /* ============================================================
   * 어휘
   * ============================================================ */
  function viewVocab() {
    var lv = currentLevel();
    var prog = currentProg(lv.id);
    var lp = levelProgress(lv, prog);
    var wrap = el("div", { class: "ea-view ea-view-vocab" });
    wrap.appendChild(headBar("📚 " + lv.name + " 어휘", lv.code + " · " + lv.theme + " · 핵심 단어 " + lv.vocab.length + "개", "hub"));
    var card = el("section", { class: "ea-card" });
    card.appendChild(el("div", { class: "ea-row-head" }, [
      el("b", { text: "단어를 듣고 따라 말해요" }),
      el("span", { id: "eaVocabCount", text: lp.vocab.done + " / " + lp.vocab.total + " 외웠어요" })
    ]));
    var list = el("div", { class: "ea-vocab-list", id: "eaVocabList" });
    lv.vocab.forEach(function (w) {
      var done = !!(prog.vocab && prog.vocab[w.id]);
      list.appendChild(el("div", { class: "ea-vocab" + (done ? " is-done" : "") }, [
        el("div", { class: "ea-vocab-main" }, [
          el("b", { class: "ea-vocab-en", text: w.en }),
          el("span", { class: "ea-vocab-ko", text: w.ko }),
          el("span", { class: "ea-vocab-ex", text: w.ex })
        ]),
        el("div", { class: "ea-vocab-btns" }, [
          el("button", { class: "ea-mini-btn", type: "button", "data-w": w.id, "aria-label": w.en + " 듣기", on: { click: function () { speakLine(w.ex, 0.9, "happy"); } } }, ["🔊"]),
          el("button", {
            class: "ea-mini-btn ea-vocab-btn" + (done ? " is-done" : ""), type: "button", id: "eaVocab-" + w.id,
            on: {
              click: function () {
                var r = S().elea28.vocabMark(lv.id, w.id);
                if (r && r.first) { beep("correct"); addXp(3); toast("'" + w.en + "' 외웠어요!"); }
                paint();
              }
            }
          }, [done ? "✓ 외웠어요" : "외웠어요"])
        ])
      ]));
    });
    card.appendChild(list);
    if (lp.vocab.complete) {
      card.appendChild(el("div", { class: "ea-done-note", id: "eaVocabDone" }, [
        el("b", { text: "🎉 어휘 " + lp.vocab.total + " / " + lp.vocab.total + " 완료!" }),
        el("p", { text: "이제 AI 디지털 휴먼 튜터 엠마와 말해 볼까요?" })
      ]));
      card.appendChild(el("button", { class: "btn btn-primary btn-wide ea-wide", type: "button", id: "eaVocabNext", on: { click: function () { startTutor(lv.id); } } }, ["🎤 AI 튜터 스피킹으로 넘어가기"]));
    } else {
      card.appendChild(el("p", { class: "ea-note", text: "단어를 다 외우면 다음 단계(스피킹)로 이어서 갈 수 있어요." }));
    }
    wrap.appendChild(card);
    return wrap;
  }

  /* ============================================================
   * 문법
   * ============================================================ */
  function viewGrammar() {
    var lv = currentLevel();
    var prog = currentProg(lv.id);
    var solved = (prog.grammar && prog.grammar.answers) || {};
    var lp = levelProgress(lv, prog);
    var wrap = el("div", { class: "ea-view ea-view-grammar" });
    wrap.appendChild(headBar("📐 " + lv.name + " 문법", lv.grammar.point, "hub"));
    var point = el("section", { class: "ea-card ea-point", id: "eaGramPoint" });
    point.appendChild(el("p", { class: "ea-point-kicker", text: "문법 포인트" }));
    point.appendChild(el("h3", { class: "ea-point-title", text: lv.grammar.point }));
    point.appendChild(el("p", { class: "ea-point-explain", id: "eaGramExplain", text: lv.grammar.explain }));
    var exs = el("div", { class: "ea-point-exs" });
    lv.grammar.examples.forEach(function (ex) {
      exs.appendChild(el("button", { class: "ea-ex-line", type: "button", on: { click: function () { speakLine(ex, 0.9, "happy"); } } }, [
        el("span", { class: "ea-ex-play", text: "🔊" }), el("span", { text: ex })
      ]));
    });
    point.appendChild(exs);
    wrap.appendChild(point);

    var quizCard = el("section", { class: "ea-card" });
    quizCard.appendChild(el("div", { class: "ea-row-head" }, [
      el("b", { text: "확인 문제 " + lv.grammar.quiz.length + "문항" }),
      el("span", { id: "eaGramCount", text: lp.grammar.done + " / " + lp.grammar.total + " 풀었어요" })
    ]));
    lv.grammar.quiz.forEach(function (q, qi) {
      var done = !!solved[qi];
      var picked = EA.gramPicked[qi];
      var box = el("div", { class: "ea-gram-q" + (done ? " is-done" : "") });
      box.appendChild(el("p", { class: "ea-gram-prompt", text: (qi + 1) + ". " + q.q }));
      var opts = el("div", { class: "ea-gram-opts" });
      q.options.forEach(function (op, oi) {
        var cls = "ea-gram-opt";
        if (done || (picked === oi && oi === q.answer)) cls += " is-right";
        else if (picked === oi && oi !== q.answer) cls += " is-wrong";
        if (picked === oi && oi === q.answer) cls += " is-right";
        opts.appendChild(el("button", {
          class: cls, type: "button", "data-qi": qi, "data-oi": oi, id: "eaGramOpt-" + qi + "-" + oi,
          on: {
            click: function () {
              if (done) return;
              var ok = oi === q.answer;
              var res = S().elea28.grammar(lv.id, qi, ok, lv.grammar.quiz.length);
              if (ok) {
                EA.gramPicked[qi] = oi;
                beep("correct");
                if (res && res.first) addXp(4);
                if (res && res.allDone) { confetti(); toast("문법 " + lv.grammar.quiz.length + "문항 완료! 🎉"); }
              } else {
                EA.gramWrong = { qi: qi, oi: oi };
                beep("wrong");
              }
              paint();
            }
          }
        }, [op]));
      });
      box.appendChild(opts);
      if (done) {
        box.appendChild(el("p", { class: "ea-gram-why", text: "✓ " + q.why }));
      } else if (EA.gramWrong && EA.gramWrong.qi === qi) {
        box.appendChild(el("p", { class: "ea-gram-why is-hint", text: "아쉬워요! 다시 골라 보세요. 💡 " + q.why.split(".")[0] + "." }));
      }
      quizCard.appendChild(box);
    });
    if (lp.grammar.complete) {
      quizCard.appendChild(el("div", { class: "ea-done-note", id: "eaGramDone" }, [
        el("b", { text: "🎉 문법 " + lp.grammar.total + " / " + lp.grammar.total + " 완료!" }),
        el("p", { text: "Mapping 독해로 넘어가 볼까요?" })
      ]));
      quizCard.appendChild(el("button", { class: "btn btn-primary btn-wide ea-wide", type: "button", id: "eaGramNext", on: { click: function () { EA.mapWrong = null; setView("mapping"); } } }, ["🗺️ Mapping 독해로 넘어가기"]));
    }
    wrap.appendChild(quizCard);
    return wrap;
  }

  /* ============================================================
   * AI 디지털 휴먼 튜터
   * ============================================================ */
  function startTutor(levelId) {
    stopAudio();
    var lv = levelById(levelId) || currentLevel();
    var prog = currentProg(lv.id);
    var idx = 0;
    for (var i = 0; i < lv.speaking.length; i++) {
      var r = prog.speak && prog.speak[lv.speaking[i].id];
      if (!r || !r.done) { idx = i; break; }
    }
    EA.session = { levelId: lv.id, idx: idx, attempts: 0, corrected: false, results: [], finished: false };
    EA.fb = null; EA.replyText = ""; EA.expression = "idle"; EA.mouth = "rest"; EA.speaking = false;
    clearTalkTimers();
    resetRec();
    EA.view = "tutor";
    paint();
    scrollTop();
  }

  function onTurnFailed(res, myText) {
    if (!EA.session) return;
    EA.session.attempts += 1;
    res.my = myText;
    EA.fb = res;
    EA.expression = "encourage";
    syncAvatarAttrs();
    S().elea28.speak(EA.session.levelId, currentTurn().id, { done: false, attempts: EA.session.attempts });
    beep("wrong");
    paint();
  }

  function onTurnDone(res, myText) {
    if (!EA.session) return;
    var lv = currentLevel();
    var turn = currentTurn();
    var wasCorrected = EA.session.attempts > 0;
    res.my = myText || "";
    res.turnId = turn.id;
    res.corrected = wasCorrected;
    var out = S().elea28.speak(lv.id, turn.id, { done: true, corrected: wasCorrected, attempts: EA.session.attempts + 1, spoken: res.kind === "spoken" });
    EA.session.results.push({ turnId: turn.id, kind: res.kind, corrected: wasCorrected });
    EA.fb = res;
    EA.expression = "happy";
    if (out && out.first) { addXp(8); confetti(); }
    beep("correct");
    stopTalk("happy");
    paint();
  }

  function sendReply() {
    if (!EA.session || EA.session.finished) return;
    var input = global.document.getElementById ? global.document.getElementById("eaReplyInput") : null;
    var text = input && typeof input.value === "string" ? input.value : EA.replyText;
    var turn = currentTurn();
    var res = M().evaluateTurn(turn, text);
    if (res.ok) { onTurnDone(res, String(text).trim()); return; }
    onTurnFailed(res, String(text).trim());
  }

  function submitRecording() {
    if (!EA.session || EA.session.finished) return;
    if (EA.rec.status !== "ready") { toast("먼저 녹음해 주세요."); return; }
    var turn = currentTurn();
    if (EA.rec.duration < 120) {
      toast("녹음이 너무 짧아요. 문장을 끝까지 말해 보세요.");
      return;
    }
    var sec = Math.max(1, Math.round(EA.rec.duration / 1000));
    var res = {
      kind: "spoken", ok: true, title: "녹음으로 답했어요! 🎙",
      feedback: "내 녹음을 다시 듣고 원어민 모범 발음과 비교해 보세요.",
      my: "내 녹음 · " + sec + "초", correction: null, hints: [], pron: turn.pron || []
    };
    onTurnDone(res, "");
  }

  function nextTurn() {
    if (!EA.session) return;
    var lv = currentLevel();
    if (EA.session.idx + 1 < lv.speaking.length) {
      EA.session.idx += 1;
      EA.session.attempts = 0;
      EA.fb = null; EA.replyText = ""; EA.expression = "idle";
      resetRec();
      stopTalk("idle");
      paint();
      scrollTop();
      return;
    }
    EA.session.finished = true;
    resetRec();
    stopTalk("idle");
    var corrected = EA.session.results.filter(function (r) { return r.corrected; }).length;
    var spoken = EA.session.results.filter(function (r) { return r.kind === "spoken"; }).length;
    S().elea28.tutorSession({ levelId: lv.id, turns: EA.session.results.length, corrected: corrected, spoken: spoken });
    addXp(10);
    confetti();
    beep("correct");
    paint();
    scrollTop();
  }

  function retryTurn() {
    if (!EA.session) return;
    EA.fb = null; EA.replyText = ""; EA.expression = "idle";
    resetRec();
    stopTalk("idle");
    paint();
    try {
      var input = global.document.getElementById ? global.document.getElementById("eaReplyInput") : null;
      if (input && input.focus) input.focus();
    } catch (e) { /* noop */ }
  }

  function fillHint(i) {
    if (!EA.session) return;
    var turn = currentTurn();
    var hint = (turn.hints || [])[i] || "";
    var filled = hint.replace(/\u2026|\.{3}|_{2,}/g, "").replace(/\s+$/, "");
    if (filled) filled += " ";
    EA.replyText = filled;
    var input = global.document.getElementById ? global.document.getElementById("eaReplyInput") : null;
    if (input) { input.value = filled; }
    paint();
    try {
      var input2 = global.document.getElementById ? global.document.getElementById("eaReplyInput") : null;
      if (input2 && input2.focus) input2.focus();
    } catch (e) { /* noop */ }
  }

  function viewTutor() {
    var lv = currentLevel();
    var sess = EA.session;
    var wrap = el("div", { class: "ea-view ea-view-tutor" });
    wrap.appendChild(headBar("🎤 AI 디지털 휴먼 튜터", lv.code + " " + lv.name + " · " + lv.theme, "hub"));

    if (sess.finished) {
      var corrected = sess.results.filter(function (r) { return r.corrected; }).length;
      var spokenCnt = sess.results.filter(function (r) { return r.kind === "spoken"; }).length;
      var done = el("section", { class: "ea-card ea-tutor-done", id: "eaTutorDone" });
      done.appendChild(el("div", { class: "ea-done-emoji", text: "🎉" }));
      done.appendChild(el("h3", { class: "ea-done-title", text: "디지털 휴먼 튜터 세션 완료!" }));
      done.appendChild(el("p", { class: "ea-done-sub", text: lv.name + " 스피킹 " + sess.results.length + " / " + lv.speaking.length + "문장을 말했어요. (+10 XP)" }));
      var stats = el("div", { class: "ea-done-stats" });
      stats.appendChild(el("span", { class: "ea-dstat" }, [el("b", { text: String(sess.results.length) }), el("i", { text: "완료 문장" })]));
      stats.appendChild(el("span", { class: "ea-dstat" }, [el("b", { text: String(corrected) }), el("i", { text: "교정 후 정답" })]));
      stats.appendChild(el("span", { class: "ea-dstat" }, [el("b", { text: String(spokenCnt) }), el("i", { text: "녹음 답변" })]));
      done.appendChild(stats);
      done.appendChild(el("div", { class: "ea-done-actions" }, [
        el("button", { class: "btn btn-primary btn-wide ea-wide", type: "button", id: "eaTutorAgain", on: { click: function () { startTutor(lv.id); } } }, ["🔁 한 번 더 연습"]),
        el("button", { class: "ea-mini-btn ea-mini-wide", type: "button", id: "eaTutorNextStep", on: { click: function () { openStep("grammar"); } } }, ["📐 문법으로 넘어가기"]),
        el("button", { class: "ea-mini-btn ea-mini-wide", type: "button", id: "eaTutorHub", on: { click: function () { openHub(); paint(); } } }, ["🏠 허브로"])
      ]));
      wrap.appendChild(done);
      return wrap;
    }

    var turn = currentTurn();
    var idx = sess.idx;
    var total = lv.speaking.length;

    /* 디지털 휴먼 카드 */
    var human = el("section", { class: "ea-human", id: "eaHuman" });
    human.appendChild(el("div", { class: "ea-human-ava" }, [avatarSvg()]));
    var info = el("div", { class: "ea-human-info" });
    info.appendChild(el("p", { class: "ea-human-kicker", text: "AI 디지털 휴먼 튜터" }));
    info.appendChild(el("h2", { class: "ea-human-name", text: "EMMA · 엠마" }));
    info.appendChild(el("p", { class: "ea-human-sub", text: lv.code + " " + lv.name + " · " + lv.theme }));
    info.appendChild(el("div", { class: "ea-human-chips" }, [
      el("span", { class: "ea-turn-chip", id: "eaTurnCount", text: "턴 " + (idx + 1) + " / " + total }),
      el("span", { class: "ea-avatar-status", id: "eaAvatarStatus", text: EA.speaking ? "말하는 중…" : "질문을 들어 보세요" })
    ]));
    info.appendChild(el("div", { class: "ea-human-btns" }, [
      el("button", { class: "ea-mini-btn ea-mini-solid", type: "button", id: "eaSpeakTutor", on: { click: function () { speakLine(turn.tutor, 0.95, "idle"); paint(); } } }, ["🔊 질문 듣기"]),
      el("button", { class: "ea-mini-btn", type: "button", id: "eaSpeakSlow", on: { click: function () { speakLine(turn.tutor, 0.68, "idle"); paint(); } } }, ["🐢 천천히"])
    ]));
    human.appendChild(info);
    wrap.appendChild(human);

    /* 튜터 말풍선 */
    var bubble = el("section", { class: "ea-bubble", id: "eaTutorBubble" });
    bubble.appendChild(el("span", { class: "ea-bubble-ava", text: "👩‍🏫" }));
    bubble.appendChild(el("div", { class: "ea-bubble-copy" }, [
      el("p", { class: "ea-bubble-text", id: "eaTutorText", text: turn.tutor }),
      el("p", { class: "ea-bubble-ko", id: "eaTutorKo", text: turn.tutorKo })
    ]));
    wrap.appendChild(bubble);

    wrap.appendChild(el("p", { class: "ea-prompt", id: "eaPromptKo", text: "👉 " + turn.promptKo }));

    /* 피드백 카드 */
    if (EA.fb) wrap.appendChild(feedbackCard(turn));

    var showReply = !EA.fb || !EA.fb.ok;

    /* 내 녹음 패널 */
    if (showReply) {
      var recCard = el("section", { class: "ea-rec", id: "eaRecCard" });
      var status = EA.rec.status;
      var recLabel = status === "recording" || status === "starting" ? "● 녹음 중… 말한 뒤 멈추기를 눌러요"
        : status === "ready" ? "녹음 완료 · " + Math.max(1, Math.round((EA.rec.duration || 0) / 1000)) + "초"
          : status === "denied" ? "마이크 권한이 필요해요"
            : status === "unsupported" ? "이 브라우저는 녹음을 지원하지 않아요"
              : "🎙 버튼을 누르고 답을 말해 보세요 (최대 8초)";
      recCard.appendChild(el("div", { class: "ea-rec-head" }, [
        el("span", { class: "ea-rec-ico", text: "🎙" }),
        el("span", { class: "ea-rec-title", text: "내 목소리로 답하기" }),
        el("span", { class: "ea-rec-state" + (status === "recording" ? " is-live" : ""), id: "eaRecState", text: recLabel })
      ]));

      if (status === "ready") {
        recCard.appendChild(el("div", { class: "ea-rec-actions" }, [
          el("button", { class: "ea-mini-btn ea-mini-solid", type: "button", id: "eaRecPlay", on: { click: function () { playRec(); } } }, ["▶ 내 녹음 다시 듣기"]),
          el("button", { class: "ea-mini-btn", type: "button", id: "eaRecSubmit", on: { click: function () { submitRecording(); } } }, ["🗣 이 녹음으로 답 제출"]),
          el("button", { class: "ea-mini-btn", type: "button", id: "eaRecAgain", on: { click: function () { resetRec(); startRec(); } } }, ["↺ 다시 녹음"])
        ]));
        if (EA.rec.played > 0) {
          recCard.appendChild(el("p", { class: "ea-rec-note", id: "eaRecPlayed", text: EA.rec.playedMode === "audio" ? "내 녹음을 재생했어요. 원어민 모범 발음과 비교해 보세요!" : "녹음 재생 대신 원어민 모범 발음을 들려줬어요." }));
        }
        recCard.appendChild(el("p", { class: "ea-rec-note", text: "녹음으로 답한 뒤 '이 녹음으로 답 제출'을 누르면 모범 문장·발음 팁과 비교할 수 있어요." }));
      } else if (status === "unsupported" || status === "denied") {
        recCard.appendChild(el("div", { class: "ea-rec-fallback", id: "eaRecFallback" }, [
          el("p", { class: "ea-rec-note", text: status === "denied" ? "마이크 권한이 막혀 있어요. 아래 모범 발음을 듣고 따라 말하거나 텍스트로 답해 보세요." : "녹음이 지원되지 않는 환경이에요. 원어민 모범 발음을 듣고 따라 말하거나 텍스트로 답해 보세요." }),
          el("button", { class: "ea-mini-btn", type: "button", id: "eaRecFallbackSpeak", on: { click: function () { speakLine(turn.model, 0.85, "happy"); paint(); } } }, ["🔊 원어민 모범 발음 듣고 따라 말하기"])
        ]));
      }
      wrap.appendChild(recCard);
    }

    /* 힌트 칩 */
    if (showReply) {
      var hintBox = el("section", { class: "ea-hints", id: "eaHintChips" });
      hintBox.appendChild(el("p", { class: "ea-hints-title", text: "💡 힌트 칩 — 누르면 입력창에 채워져요" }));
      var chips = el("div", { class: "ea-hint-row" });
      (turn.hints || []).forEach(function (h, hi) {
        chips.appendChild(el("button", { class: "ea-hint-chip", type: "button", "data-hint": hi, id: "eaHintChip-" + hi, on: { click: function () { fillHint(hi); } } }, [h]));
      });
      hintBox.appendChild(chips);
      wrap.appendChild(hintBox);

      /* 입력 + 보내기 */
      var row = el("div", { class: "ea-input-row" });
      var input = el("input", {
        class: "ea-input", id: "eaReplyInput", type: "text", autocomplete: "off", autocapitalize: "sentences",
        placeholder: "영어로 답을 입력하세요…", value: EA.replyText,
        on: {
          input: function (e) { EA.replyText = e && e.target ? String(e.target.value || "") : EA.replyText; },
          keydown: function (e) { if (e && (e.key === "Enter" || e.keyCode === 13)) sendReply(); }
        }
      });
      row.appendChild(input);
      row.appendChild(el("button", { class: "btn btn-primary ea-send", type: "button", id: "eaSend", on: { click: function () { sendReply(); } } }, ["보내기"]));
      wrap.appendChild(row);
      wrap.appendChild(el("div", { class: "ea-input-sub" }, [
        el("button", { class: "ea-mini-btn", type: "button", id: "eaMicBtn", on: { click: function () { toggleRec(); } } }, [EA.rec.status === "recording" || EA.rec.status === "starting" ? "■ 녹음 멈추기" : "🎙 녹음하며 말하기"]),
        el("span", { class: "ea-input-tip", text: "텍스트로 답해도 되고, 🎙로 말한 뒤 내 녹음 다시 듣기를 해 보세요." })
      ]));
    }

    return wrap;
  }

  function feedbackCard(turn) {
    var fb = EA.fb;
    var ok = !!fb.ok;
    var card = el("section", { class: "ea-fb" + (ok ? " is-ok" : " is-fix"), id: "eaFbCard" });
    card.appendChild(el("div", { class: "ea-fb-head" }, [
      el("span", { class: "ea-fb-badge", text: ok ? (fb.kind === "spoken" ? "🎙 녹음 답변" : "✓ 정답") : (fb.kind === "ko" ? "🇰🇷 한국어" : fb.kind === "empty" ? "✏️ 빈 답" : "✎ 교정") }),
      el("b", { class: "ea-fb-title", id: "eaFbTitle", text: fb.title })
    ]));
    if (fb.feedback) card.appendChild(el("p", { class: "ea-fb-text", text: fb.feedback }));
    if (fb.correction) {
      card.appendChild(el("div", { class: "ea-fb-corr" }, [
        el("p", { class: "ea-fb-wrong", id: "eaFbWrong", text: "내 답: " + fb.correction.wrong }),
        el("p", { class: "ea-fb-right", id: "eaFbRight", text: "✓ " + fb.correction.right }),
        el("p", { class: "ea-fb-why", id: "eaFbWhy", text: "💡 " + fb.correction.why })
      ]));
    } else if (ok) {
      card.appendChild(el("div", { class: "ea-fb-corr is-model" }, [
        el("p", { class: "ea-fb-my", id: "eaFbMy", text: (fb.my ? "내 답: " + fb.my : "") }),
        el("p", { class: "ea-fb-right", id: "eaFbRight", text: "✓ 모범 문장: " + turn.model }),
        el("p", { class: "ea-fb-why", id: "eaFbWhy", text: turn.ko })
      ]));
    }
    var pron = fb.pron || turn.pron || [];
    if (pron.length) {
      var plist = el("div", { class: "ea-pron-list", id: "eaPronList" });
      pron.forEach(function (p) {
        plist.appendChild(el("div", { class: "ea-pron" }, [
          el("span", { class: "ea-pron-ico", text: "🗣" }),
          el("div", { class: "ea-pron-copy" }, [
            el("b", { text: p.text }),
            el("span", { text: p.tip })
          ]),
          el("button", { class: "ea-mini-btn", type: "button", on: { click: function () { speakLine(p.text, 0.72, "idle"); paint(); } } }, ["🐢"])
        ]));
      });
      card.appendChild(plist);
    }
    if (ok) {
      card.appendChild(el("div", { class: "ea-fb-actions" }, [
        el("button", { class: "ea-mini-btn", type: "button", id: "eaTutorSpeakModel", on: { click: function () { speakLine(turn.model, 0.95, "happy"); paint(); } } }, ["🔊 모범 문장 듣기"]),
        el("button", { class: "ea-mini-btn", type: "button", id: "eaTutorSpeakSlow", on: { click: function () { speakLine(turn.model, 0.68, "happy"); paint(); } } }, ["🐢 천천히"]),
        el("button", { class: "btn btn-primary ea-next", type: "button", id: "eaNextTurn", on: { click: function () { nextTurn(); } } }, [EA.session && EA.session.idx + 1 < currentLevel().speaking.length ? "다음 질문 →" : "세션 마치기 →"])
      ]));
      if (fb.kind === "spoken" && EA.rec.url) {
        card.appendChild(el("button", { class: "ea-mini-btn ea-mini-wide", type: "button", id: "eaFbRecPlay", on: { click: function () { playRec(); } } }, ["▶ 내 녹음 다시 듣기"]));
      }
    } else {
      card.appendChild(el("div", { class: "ea-fb-actions" }, [
        el("button", { class: "btn btn-primary ea-retry", type: "button", id: "eaRetry", on: { click: function () { retryTurn(); } } }, ["↺ 다시 말해 보기"]),
        el("button", { class: "ea-mini-btn", type: "button", id: "eaSpeakModel", on: { click: function () { speakLine(turn.model, 0.95, "encourage"); paint(); } } }, ["🔊 모범 발음 듣기"]),
        el("button", { class: "ea-mini-btn", type: "button", id: "eaSpeakModelSlow", on: { click: function () { speakLine(turn.model, 0.68, "encourage"); paint(); } } }, ["🐢 천천히"])
      ]));
    }
    return card;
  }

  /* ============================================================
   * Mapping 독해
   * ============================================================ */
  function viewMapping() {
    var lv = currentLevel();
    var rd = lv.reading;
    var prog = currentProg(lv.id);
    var mapProg = (prog.mapping && prog.mapping.fields) || {};
    var lp = levelProgress(lv, prog);
    var wrap = el("div", { class: "ea-view ea-view-mapping" });
    wrap.appendChild(headBar("🗺️ Mapping 독해", lv.code + " " + lv.name + " · " + rd.title, "hub"));

    var card = el("section", { class: "ea-card ea-passage", id: "eaPassage" });
    card.appendChild(el("div", { class: "ea-row-head" }, [
      el("b", { id: "eaMapTitle", text: rd.title }),
      el("span", { class: "ea-map-count", id: "eaMapCount", text: lp.mapping.done + " / " + lp.mapping.total + " 카드" })
    ]));
    card.appendChild(el("p", { class: "ea-passage-text", id: "eaMapText", text: rd.text }));
    card.appendChild(el("div", { class: "ea-passage-btns" }, [
      el("button", { class: "ea-mini-btn", type: "button", id: "eaMapSpeak", on: { click: function () { speakLine(rd.text, 0.9, "idle"); paint(); } } }, ["🔊 지문 듣기"]),
      el("button", { class: "ea-mini-btn", type: "button", id: "eaMapKoBtn", on: { click: function () { EA.mapKo = !EA.mapKo; paint(); } } }, [EA.mapKo ? "🙈 해석 숨기기" : "👀 해석 보기"])
    ]));
    if (EA.mapKo) card.appendChild(el("p", { class: "ea-passage-ko", id: "eaMapKo", text: rd.ko }));
    wrap.appendChild(card);

    /* 구조화 표/마인드맵 카드 */
    var flds = el("section", { class: "ea-card ea-map-fields", id: "eaMapFields" });
    flds.appendChild(el("div", { class: "ea-row-head" }, [
      el("b", { text: "핵심 정보를 카드에 정리해요" }),
      el("span", { text: "주제 · 원인 · 결과 · 세부사항" })
    ]));
    rd.fields.forEach(function (f) {
      var done = !!mapProg[f.key];
      var wrong = EA.mapWrong && EA.mapWrong.key === f.key ? EA.mapWrong.idx : -1;
      var fcard = el("div", { class: "ea-map-field" + (done ? " is-done" : ""), "data-field": f.key });
      fcard.appendChild(el("p", { class: "ea-map-prompt" }, [
        el("span", { class: "ea-map-label", text: f.icon + " " + f.label }),
        el("span", { text: f.prompt })
      ]));
      if (done) {
        fcard.appendChild(el("div", { class: "ea-map-answer" }, [
          el("span", { class: "ea-map-check", text: "✓" }),
          el("b", { text: f.options[f.answer] }),
          el("p", { class: "ea-map-note", text: "💡 " + f.note })
        ]));
      } else {
        var opts = el("div", { class: "ea-map-opts" });
        f.options.forEach(function (op, oi) {
          opts.appendChild(el("button", {
            class: "ea-map-opt" + (wrong === oi ? " is-wrong" : ""), type: "button",
            id: "eaMapOpt-" + f.key + "-" + oi, "data-field": f.key, "data-idx": oi,
            on: {
              click: function () {
                if (checkMappingField(f, oi)) {
                  EA.mapWrong = null;
                  var out = S().elea28.mapField(lv.id, f.key, rd.fields.length);
                  beep("correct");
                  if (out && out.allDone) {
                    S().elea28.mapComplete(lv.id);
                    addXp(12); confetti(); beep("correct");
                    toast("Mapping 독해 완료! 핵심 정보 카드를 모두 채웠어요 🎉");
                  }
                  paint();
                } else {
                  EA.mapWrong = { key: f.key, idx: oi };
                  beep("wrong");
                  paint();
                }
              }
            }
          }, [op]));
        });
        fcard.appendChild(opts);
        if (wrong >= 0) fcard.appendChild(el("p", { class: "ea-map-hint", text: "다시 지문을 읽어 보고 골라 보세요. (원인은 because·so, 결과는 now·finally 뒤에 자주 나와요)" }));
      }
      flds.appendChild(fcard);
    });
    wrap.appendChild(flds);

    /* 마인드맵 + 구조화 표 */
    if (lp.mapping.complete) {
      var mm = el("section", { class: "ea-card ea-mindmap", id: "eaMindMap" });
      mm.appendChild(el("p", { class: "ea-ms-kicker", text: "🧠 마인드맵 카드" }));
      var center = el("div", { class: "ea-ms-center" }, [el("span", { text: "🎯 주제" }), el("b", { text: rd.fields[0].options[rd.fields[0].answer] })]);
      var branches = el("div", { class: "ea-ms-branches" });
      rd.fields.slice(1).forEach(function (f) {
        branches.appendChild(el("div", { class: "ea-ms-branch" }, [
          el("span", { class: "ea-ms-branch-label", text: f.icon + " " + f.label }),
          el("span", { class: "ea-ms-branch-text", text: f.options[f.answer] })
        ]));
      });
      mm.appendChild(center);
      mm.appendChild(branches);
      wrap.appendChild(mm);

      var table = el("section", { class: "ea-card ea-maptable", id: "eaMapTable" });
      table.appendChild(el("p", { class: "ea-ms-kicker", text: "🗂 구조화 표" }));
      rd.fields.forEach(function (f) {
        table.appendChild(el("div", { class: "ea-tr" }, [
          el("span", { class: "ea-th", text: f.icon + " " + f.label }),
          el("span", { class: "ea-td", text: f.options[f.answer] })
        ]));
      });
      wrap.appendChild(table);

      var sum = el("section", { class: "ea-card ea-summary" });
      sum.appendChild(el("p", { class: "ea-ms-kicker", text: "✍️ 한 줄 요약 (선택)" }));
      sum.appendChild(el("p", { class: "ea-summary-prompt", text: rd.summaryPrompt }));
      var saved = (prog.mapping && prog.mapping.summary) || "";
      sum.appendChild(el("input", {
        class: "ea-input", id: "eaMapSummary", type: "text", placeholder: rd.summarySample, value: EA.mapSummaryDraft || saved,
        on: { input: function (e) { EA.mapSummaryDraft = e && e.target ? String(e.target.value || "") : EA.mapSummaryDraft; } }
      }));
      sum.appendChild(el("div", { class: "ea-summary-row" }, [
        el("button", {
          class: "ea-mini-btn", type: "button", id: "eaMapSaveSummary",
          on: {
            click: function () {
              var inp = global.document.getElementById ? global.document.getElementById("eaMapSummary") : null;
              var v = inp && typeof inp.value === "string" ? inp.value : (EA.mapSummaryDraft || "");
              S().elea28.mappingSummary(lv.id, v);
              addXp(3);
              toast("한 줄 요약을 저장했어요.");
              paint();
            }
          }
        }, ["💾 요약 저장"]),
        el("button", { class: "ea-mini-btn", type: "button", id: "eaMapToWriting", on: { click: function () { setView("writing"); } } }, ["✍️ Guided Writing으로 →"]),
        el("button", { class: "ea-mini-btn", type: "button", id: "eaMapToTutor", on: { click: function () { startTutor(lv.id); } } }, ["🎤 스피킹 복습"])
      ]));
      if (saved) sum.appendChild(el("p", { class: "ea-note", text: "저장한 요약: " + saved }));
      wrap.appendChild(sum);
    } else {
      wrap.appendChild(el("p", { class: "ea-note ea-note-center", id: "eaMapDoneNote", text: "카드 " + lp.mapping.done + " / " + lp.mapping.total + " 완료 — 모두 채우면 마인드맵과 구조화 표가 열려요." }));
    }
    return wrap;
  }

  /* ============================================================
   * Guided Writing
   * ============================================================ */
  function viewWriting() {
    var lv = currentLevel();
    var wr = lv.writing;
    var prog = currentProg(lv.id);
    var savedW = (prog.writing && prog.writing.answers) || {};
    if (!Object.keys(EA.writeAnswers).length && savedW) EA.writeAnswers = JSON.parse(JSON.stringify(savedW));
    var lp = levelProgress(lv, prog);
    var wrap = el("div", { class: "ea-view ea-view-writing" });
    wrap.appendChild(headBar("✍️ Guided Writing", lv.code + " " + lv.name + " · " + wr.title, "hub"));

    var guide = el("section", { class: "ea-card ea-write-guide" });
    guide.appendChild(el("div", { class: "ea-row-head" }, [
      el("b", { id: "eaWriteTitle", text: "가이드 질문 " + wr.prompts.length + "개에 답해 보세요" }),
      el("span", { text: lp.writing.complete ? "초안 완성 ✓" : "답을 고르거나 직접 써요" })
    ]));
    wr.prompts.forEach(function (p, i) {
      var val = String(EA.writeAnswers[p.id] || "");
      var qbox = el("div", { class: "ea-wq" });
      qbox.appendChild(el("p", { class: "ea-wq-q", text: (i + 1) + ". " + p.q }));
      var chipRow = el("div", { class: "ea-wchips" });
      (p.chips || []).forEach(function (c, ci) {
        chipRow.appendChild(el("button", {
          class: "ea-wchip" + (val === c ? " is-on" : ""), type: "button", "data-prompt": p.id, "data-chip": ci,
          id: "eaWChip-" + i + "-" + ci,
          on: {
            click: function () {
              EA.writeAnswers[p.id] = c;
              paint();
            }
          }
        }, [c]));
      });
      qbox.appendChild(chipRow);
      qbox.appendChild(el("input", {
        class: "ea-input ea-winput", id: "eaWriteInput-" + i, type: "text", autocomplete: "off",
        placeholder: p.placeholder, value: val,
        on: {
          input: function (e) {
            EA.writeAnswers[p.id] = e && e.target ? String(e.target.value || "") : EA.writeAnswers[p.id];
          }
        }
      }));
      guide.appendChild(qbox);
    });
    guide.appendChild(el("div", { class: "ea-write-btns" }, [
      el("button", { class: "btn btn-primary ea-wide", type: "button", id: "eaWriteBuild", on: { click: function () { buildWriting(); } } }, ["🧩 문단 조립 & 피드백"]),
      el("button", { class: "ea-mini-btn", type: "button", id: "eaWriteReset", on: { click: function () { EA.writeAnswers = {}; EA.lastFeedback = null; paint(); } } }, ["↺ 답 비우기"]),
      el("button", { class: "ea-mini-btn", type: "button", id: "eaWritePrint", on: { click: function () { if (EA.deps && EA.deps.openPrint) EA.deps.openPrint(); } } }, ["🖨️ A4 학습지 인쇄"])
    ]));
    wrap.appendChild(guide);

    var fb = EA.lastFeedback || (prog.writing && prog.writing.draft ? { draft: prog.writing.draft, score: prog.writing.score || 0, grade: "", checks: [], tips: [], words: prog.writing.draft.split(/\s+/).length } : null);
    if (fb) {
      var outCard = el("section", { class: "ea-card ea-write-out", id: "eaWriteOut" });
      outCard.appendChild(el("div", { class: "ea-row-head" }, [
        el("b", { text: "📝 완성된 영어 문단 초안" }),
        el("span", { class: "ea-write-score", id: "eaWriteScore", text: fb.score + "점 · " + fb.words + "단어" })
      ]));
      outCard.appendChild(el("p", { class: "ea-write-draft", id: "eaWriteDraft", text: fb.draft || "(아직 초안이 비어 있어요)" }));
      if (fb.grade) outCard.appendChild(el("p", { class: "ea-write-grade", text: fb.grade }));
      if (fb.checks && fb.checks.length) {
        var list = el("div", { class: "ea-wf-list" });
        fb.checks.forEach(function (c) {
          list.appendChild(el("div", { class: "ea-wf-check" + (c.ok ? " is-ok" : " is-no") }, [
            el("span", { class: "ea-wf-mark", text: c.ok ? "✓" : "!" }),
            el("span", { text: c.label })
          ]));
        });
        outCard.appendChild(list);
      }
      if (fb.tips && fb.tips.length) {
        var tips = el("div", { class: "ea-write-tips", id: "eaWriteTips" });
        tips.appendChild(el("b", { text: "다듬기 팁" }));
        fb.tips.forEach(function (t) { tips.appendChild(el("p", { text: "• " + t })); });
        outCard.appendChild(tips);
      }
      outCard.appendChild(el("div", { class: "ea-write-btns" }, [
        el("button", { class: "ea-mini-btn", type: "button", id: "eaWriteSpeak", on: { click: function () { speakLine(fb.draft, 0.9, "happy"); paint(); } } }, ["🔊 내 초안 듣기"]),
        el("button", { class: "ea-mini-btn", type: "button", id: "eaWritePrint2", on: { click: function () { if (EA.deps && EA.deps.openPrint) EA.deps.openPrint(); } } }, ["🖨️ A4 학습지 인쇄"]),
        el("button", { class: "ea-mini-btn", type: "button", id: "eaWriteToReport", on: { click: function () { setView("report"); } } }, ["📊 월간 리포트 →"])
      ]));
      wrap.appendChild(outCard);
    }
    return wrap;
  }

  function buildWriting() {
    var lv = currentLevel();
    var inputVals = {};
    for (var i = 0; i < lv.writing.prompts.length; i++) {
      var p = lv.writing.prompts[i];
      var node = global.document.getElementById ? global.document.getElementById("eaWriteInput-" + i) : null;
      inputVals[p.id] = (node && typeof node.value === "string" && node.value !== "") ? node.value : String(EA.writeAnswers[p.id] || "");
    }
    EA.writeAnswers = inputVals;
    var info = buildDraft(lv, inputVals);
    var fb = feedbackDraft(lv, inputVals, info);
    EA.lastDraft = info;
    EA.lastFeedback = fb;
    var saved = S().elea28.writeSave(lv.id, inputVals, info.draft, fb.score);
    if (saved && saved.first) { addXp(15); confetti(); }
    beep(fb.score >= 60 ? "correct" : "tap");
    toast(fb.score >= 85 ? "Guided Writing 완성! " + fb.score + "점 🎉" : "초안을 조립했어요 · " + fb.score + "점");
    paint();
    scrollTop();
  }

  /* ============================================================
   * 월간 6대 영역 성장 리포트 & 보충 과제
   * ============================================================ */
  function prepareReport() {
    var month = monthKeyOf(dateKey());
    var state = S().get();
    var scores = areaScores(state);
    var base = S().elea28.baseline(month, scores);
    var asg = S().elea28.assigned();
    if (!asg || asg.month !== month || !asg.tasks || !asg.tasks.length) {
      var weak = lowestAreas(scores, 2);
      var tasks = buildSupplement(weak, currentLevelId());
      S().elea28.assign(month, weak, tasks);
      asg = S().elea28.assigned();
    }
    EA.report = { month: month, scores: scores, base: base || scores, assigned: asg };
    return EA.report;
  }

  function monthLabel(month) {
    var p = String(month || "").split("-");
    if (p.length < 2) return String(month || "");
    return p[0] + "년 " + Number(p[1]) + "월";
  }

  function viewReport() {
    var rep = EA.report || prepareReport();
    var month = rep.month;
    var scores = rep.scores;
    var base = rep.base || scores;
    var asg = rep.assigned;
    var sum = monthlySummary(S().get(), month);
    var lv = currentLevel();
    var wrap = el("div", { class: "ea-view ea-view-report" });
    wrap.appendChild(headBar("📊 월간 6대 영역 성장 리포트", monthLabel(month) + " · localStorage 학습 기록 집계", "hub"));

    var hero = el("section", { class: "ea-card ea-report-hero" });
    hero.appendChild(el("div", { class: "ea-report-top" }, [
      el("div", {}, [
        el("p", { class: "ea-ms-kicker", text: "MONTHLY GROWTH REPORT" }),
        el("h3", { class: "ea-report-month", id: "eaReportMonth", text: monthLabel(month) }),
        el("p", { class: "ea-report-sub", text: "듣기·말하기·읽기·쓰기·어휘·문법 6대 영역 점수를 쌓인 학습 기록에서 자동 집계했어요." })
      ]),
      el("span", { class: "ea-report-lv", text: lv.code + " " + lv.name })
    ]));
    var chips = el("div", { class: "ea-report-chips", id: "eaReportChips" });
    chips.appendChild(el("span", { class: "ea-rc" }, [el("b", { id: "eaStatDays", text: String(sum.days) }), el("i", { text: "학습 일수" })]));
    chips.appendChild(el("span", { class: "ea-rc" }, [el("b", { id: "eaStatXp", text: String(sum.xp) }), el("i", { text: "이번 달 XP" })]));
    chips.appendChild(el("span", { class: "ea-rc" }, [el("b", { id: "eaStatTasks", text: String(Object.keys(asg.done || {}).length) + " / " + asg.tasks.length }), el("i", { text: "보충 과제" })]));
    hero.appendChild(chips);
    wrap.appendChild(hero);

    /* SVG 레이더 */
    var radarCard = el("section", { class: "ea-card ea-chart-card" });
    radarCard.appendChild(el("p", { class: "ea-ms-kicker", text: "🕸 6대 영역 레이더 차트" }));
    radarCard.appendChild(el("div", { class: "ea-chart", id: "eaRadar", html: radarSvg(scores) }));
    wrap.appendChild(radarCard);

    /* 영역별 점수 + 성장 */
    var areaCard = el("section", { class: "ea-card ea-area-card" });
    areaCard.appendChild(el("p", { class: "ea-ms-kicker", text: "📈 영역별 점수와 이번 달 성장" }));
    var rows = el("div", { class: "ea-area-rows", id: "eaAreaRows" });
    AREAS.forEach(function (a) {
      var sc = scores[a.id];
      var delta = Math.round((Number(sc) || 0) - (Number(base[a.id]) || 0));
      var act = sum.areas[a.id] || 0;
      var low = asg.areas.indexOf(a.id) >= 0;
      rows.appendChild(el("div", { class: "ea-area-row" + (low ? " is-weak" : ""), "data-area": a.id }, [
        el("span", { class: "ea-area-emoji", text: a.emoji }),
        el("div", { class: "ea-area-copy" }, [
          el("div", { class: "ea-area-line" }, [
            el("b", { class: "ea-area-name", text: a.ko + " " + a.en }),
            el("span", { class: "ea-area-score", text: String(sc) + "점" }),
            delta !== 0 ? el("span", { class: "ea-area-delta" + (delta > 0 ? " is-up" : " is-down"), text: (delta > 0 ? "▲ +" : "▼ ") + delta }) : el("span", { class: "ea-area-delta", text: "—" }),
            el("span", { class: "ea-area-act", text: "이번 달 +" + act })
          ]),
          el("span", { class: "ea-area-track" }, [el("span", { style: "width:" + sc + "%;background:" + a.color })])
        ])
      ]));
    });
    areaCard.appendChild(rows);
    wrap.appendChild(areaCard);

    /* SVG 막대 */
    var barCard = el("section", { class: "ea-card ea-chart-card" });
    barCard.appendChild(el("p", { class: "ea-ms-kicker", text: "📊 영역별 막대 그래프" }));
    barCard.appendChild(el("div", { class: "ea-chart ea-chart-bars", id: "eaBars", html: barsSvg(scores) }));
    wrap.appendChild(barCard);

    /* 약점 영역 + 자동 배정 보충 과제 */
    var weakBox = el("section", { class: "ea-card ea-weak", id: "eaWeakBox" });
    weakBox.appendChild(el("p", { class: "ea-ms-kicker", text: "🎯 가장 점수가 낮은 영역 — 자동 보충 과제 배정" }));
    var weakNames = el("p", { class: "ea-weak-names", id: "eaWeakNames", text: asg.areas.map(function (id) {
      var a = areaById(id);
      return a.emoji + " " + a.ko + " " + scores[id] + "점";
    }).join(" · ") });
    weakBox.appendChild(weakNames);
    weakBox.appendChild(el("p", { class: "ea-weak-sub", text: "다음 보충 과제를 자동으로 만들었어요. 버튼 한 번으로 바로 풀 수 있어요." }));
    var taskList = el("div", { class: "ea-tasks", id: "eaTaskList" });
    (asg.tasks || []).forEach(function (t, i) {
      var full = buildTask(t.area, t.levelId || currentLevelId());
      var done = !!(asg.done && asg.done[t.id]);
      var card = el("div", { class: "ea-task" + (done ? " is-done" : ""), "data-task": t.id });
      card.appendChild(el("div", { class: "ea-task-head" }, [
        el("span", { class: "ea-task-emoji", text: full.emoji }),
        el("div", { class: "ea-task-copy" }, [
          el("b", { text: full.title }),
          el("span", { text: full.desc })
        ]),
        el("span", { class: "ea-task-badge", text: done ? "✓ 완료" : full.areaKo })
      ]));
      if (done) {
        var dn = asg.done[t.id];
        card.appendChild(el("p", { class: "ea-task-done", text: "완료 · " + (dn.correct || 0) + " / " + (dn.total || 0) + " · " + full.areaKo + " 활동 +15 반영" }));
      } else {
        card.appendChild(el("button", {
          class: "btn btn-primary btn-wide ea-task-go", type: "button", id: "eaTaskGo-" + i,
          on: { click: function () { openSupplement(i); } }
        }, ["▶ 바로 풀기 · " + full.questions.length + "문제"]));
      }
      taskList.appendChild(card);
    });
    weakBox.appendChild(taskList);
    weakBox.appendChild(el("div", { class: "ea-weak-actions" }, [
      el("button", {
        class: "ea-mini-btn", type: "button", id: "eaReassign",
        on: {
          click: function () {
            var m = rep.month;
            var weak = lowestAreas(areaScores(S().get()), 2);
            S().elea28.assign(m, weak, buildSupplement(weak, currentLevelId()));
            prepareReport();
            toast("약점 영역를 다시 골라 보충 과제를 배정했어요.");
            paint();
          }
        }
      }, ["🔄 보충 과제 다시 배정"]),
      el("button", { class: "ea-mini-btn", type: "button", id: "eaReportToHub", on: { click: function () { openHub(); paint(); } } }, ["🏠 허브로"])
    ]));
    wrap.appendChild(weakBox);
    return wrap;
  }

  /* ============================================================
   * 맞춤 보충 과제 풀이
   * ============================================================ */
  function openSupplement(taskIndex) {
    var asg = S().elea28.assigned();
    if (!asg || !asg.tasks || !asg.tasks[taskIndex]) { setView("report"); return; }
    var slim = asg.tasks[taskIndex];
    var full = buildTask(slim.area, slim.levelId || currentLevelId());
    EA.sup = {
      taskId: slim.id, area: slim.area, levelId: slim.levelId || currentLevelId(),
      task: full, idx: 0, picked: null, answered: false, firstWrong: false,
      right: 0, firstTryRight: 0, results: [], revealed: false, done: false
    };
    EA.view = "supplement";
    // 이미 완료된 과제를 다시 열면 연습 모드(완료 표시는 바뀌지 않음)
    var doneMap = asg.done || {};
    EA.sup.alreadyDone = !!doneMap[slim.id];
    paint();
    scrollTop();
  }

  function supNext() {
    var sp = EA.sup;
    if (!sp) return;
    if (!sp.answered) { toast("답을 고르거나 '말했어요'를 눌러 주세요."); return; }
    if (sp.idx + 1 < sp.task.questions.length) {
      sp.idx += 1; sp.picked = null; sp.answered = false; sp.firstWrong = false; sp.revealed = false;
      paint();
      scrollTop();
      return;
    }
    sp.done = true;
    var out = S().elea28.completeTask(sp.taskId, sp.firstTryRight, sp.task.questions.length, sp.area);
    if (out && out.first) { addXp(10); confetti(); beep("correct"); }
    paint();
    scrollTop();
  }

  function viewSupplement() {
    var sp = EA.sup;
    var wrap = el("div", { class: "ea-view ea-view-supplement" });
    var title = sp.task.title;
    wrap.appendChild(headBar("🎯 맞춤 보충 과제", sp.task.areaKo + " · " + title, "report"));

    if (sp.done) {
      var done = el("section", { class: "ea-card ea-sup-done", id: "eaSupDone" });
      done.appendChild(el("div", { class: "ea-done-emoji", text: "✅" }));
      done.appendChild(el("h3", { class: "ea-done-title", text: sp.task.areaKo + " 보충 과제 완료!" }));
      done.appendChild(el("p", { class: "ea-done-sub", id: "eaSupScore", text: "첫 시도 정답 " + sp.firstTryRight + " / " + sp.task.questions.length + " · " + sp.task.areaKo + " 영역 활동 +15 반영" }));
      done.appendChild(el("p", { class: "ea-note ea-note-center", text: (sp.alreadyDone ? "이미 완료한 과제를 한 번 더 연습했어요." : "월간 리포트의 " + sp.task.areaKo + " 점수와 보충 과제 완료 표시가 업데이트됐어요.") }));
      done.appendChild(el("div", { class: "ea-done-actions" }, [
        el("button", { class: "btn btn-primary btn-wide ea-wide", type: "button", id: "eaSupToReport", on: { click: function () { setView("report"); } } }, ["📊 리포트로 돌아가기"]),
        el("button", { class: "ea-mini-btn ea-mini-wide", type: "button", id: "eaSupToHub", on: { click: function () { openHub(); paint(); } } }, ["🏠 허브로"])
      ]));
      wrap.appendChild(done);
      return wrap;
    }

    var q = sp.task.questions[sp.idx];
    var total = sp.task.questions.length;
    var card = el("section", { class: "ea-card ea-sup-card" });
    card.appendChild(el("div", { class: "ea-sup-top" }, [
      el("span", { class: "ea-sup-badge", text: sp.task.emoji + " " + sp.task.areaKo }),
      el("span", { class: "ea-sup-count", id: "eaSupCount", text: (sp.idx + 1) + " / " + total }),
      el("span", { class: "ea-sup-title", id: "eaSupTitle", text: sp.task.title })
    ]));
    card.appendChild(el("p", { class: "ea-sup-q", id: "eaSupQ", text: q.prompt }));

    if (q.type === "speak") {
      card.appendChild(el("p", { class: "ea-sup-hint", text: "💡 힌트: " + q.hint }));
      if (sp.revealed || sp.answered) {
        card.appendChild(el("p", { class: "ea-sup-model", id: "eaSupModel", text: "✓ " + q.model + " (" + q.ko + ")" }));
      }
      card.appendChild(el("div", { class: "ea-sup-actions" }, [
        el("button", { class: "ea-mini-btn ea-mini-solid", type: "button", id: "eaSupSpeak", on: { click: function () { speakLine(q.model, 0.9, "happy"); paint(); } } }, ["🔊 모범 발음 듣기"]),
        el("button", { class: "ea-mini-btn", type: "button", id: "eaSupReveal", on: { click: function () { sp.revealed = true; paint(); } } }, ["👀 모범 문장 보기"]),
        el("button", {
          class: "btn btn-primary", type: "button", id: "eaSupSaid",
          on: {
            click: function () {
              if (sp.answered) return;
              sp.answered = true; sp.right += 1; sp.firstTryRight += sp.firstWrong ? 0 : 1;
              sp.results.push({ ok: true, firstTry: !sp.firstWrong });
              beep("correct");
              paint();
            }
          }
        }, ["✓ 말했어요"])
      ]));
    } else {
      if (q.speak) {
        card.appendChild(el("div", { class: "ea-sup-listen" }, [
          el("button", { class: "ea-mini-btn ea-mini-solid", type: "button", id: "eaSupListen", on: { click: function () { speakLine(q.speak, 0.85, "idle"); paint(); } } }, ["🔊 소리 듣기"]),
          el("span", { class: "ea-sup-hint", text: "잘 안 들리면 여러 번 들어 보세요." })
        ]));
      }
      var opts = el("div", { class: "ea-sup-opts" });
      q.options.forEach(function (op, oi) {
        var cls = "ea-sup-opt";
        if (sp.answered) { if (oi === q.answer) cls += " is-right"; }
        else if (sp.picked === oi) cls += (oi === q.answer ? " is-right" : " is-wrong");
        opts.appendChild(el("button", {
          class: cls, type: "button", id: "eaSupOpt-" + oi, "data-oi": oi,
          on: {
            click: function () {
              if (sp.answered) return;
              if (oi === q.answer) {
                sp.picked = oi; sp.answered = true; sp.right += 1;
                if (!sp.firstWrong) sp.firstTryRight += 1;
                sp.results.push({ ok: true, firstTry: !sp.firstWrong });
                beep("correct");
              } else {
                sp.picked = oi; sp.firstWrong = true;
                beep("wrong");
              }
              paint();
            }
          }
        }, [op]));
      });
      card.appendChild(opts);
      if (sp.answered) {
        card.appendChild(el("div", { class: "ea-sup-fb is-ok", id: "eaSupFb" }, [
          el("b", { text: "정답이에요! ✓" }),
          el("p", { text: "💡 " + q.note })
        ]));
      } else if (sp.picked !== null && sp.picked !== q.answer) {
        card.appendChild(el("div", { class: "ea-sup-fb is-no", id: "eaSupFb" }, [
          el("b", { text: "아쉬워요, 다시 골라 보세요!" }),
          el("p", { text: sp.task.areaKo + " 보충 — 지문/단어를 떠올리며 다시 골라 보세요." })
        ]));
      }
      card.appendChild(el("button", {
        class: "btn btn-primary btn-wide ea-wide ea-sup-next" + (sp.answered ? "" : " is-off"),
        type: "button", id: "eaSupNext", disabled: sp.answered ? null : "disabled",
        on: { click: function () { supNext(); } }
      }, [sp.idx + 1 < total ? "다음 문제 →" : "보충 과제 완료 →"]));
    }

    if (q.type === "speak" && sp.answered) {
      card.appendChild(el("div", { class: "ea-sup-fb is-ok", id: "eaSupFb" }, [
        el("b", { text: "말했어요! ✓" }),
        el("p", { text: "모범 문장: " + q.model })
      ]));
      card.appendChild(el("button", {
        class: "btn btn-primary btn-wide ea-wide ea-sup-next", type: "button", id: "eaSupNext",
        on: { click: function () { supNext(); } }
      }, [sp.idx + 1 < total ? "다음 문제 →" : "보충 과제 완료 →"]));
    }
    wrap.appendChild(card);
    return wrap;
  }

  /* ============================================================
   * A4 Guided Writing 학습지 인쇄 뷰
   * ============================================================ */
  function mountPrint(container, deps) {
    if (deps) EA.deps = deps;
    var lv = currentLevel();
    var wr = lv.writing;
    var wrap = el("div", { class: "ea-print" });
    wrap.appendChild(el("div", { class: "sheet-nav ea-print-nav" }, [
      el("button", { class: "btn btn-ghost ea-print-back", type: "button", id: "eaPrintBack", on: { click: function () { if (EA.deps && EA.deps.goHub) EA.deps.goHub(); } } }, ["‹ 허브로"]),
      el("span", { class: "sheet-nav-sum", text: "A4 Guided Writing 학습지" }),
      el("button", { class: "btn btn-primary btn-small", type: "button", id: "eaPrintDo", on: { click: function () { if (EA.deps && EA.deps.print) EA.deps.print(); } } }, ["🖨️ 인쇄 / PDF 저장"])
    ]));

    /* 1장 — 가이드 질문 + 낱말 은행 */
    var p1 = el("section", { class: "ea-paper", id: "eaPaper1" });
    p1.appendChild(el("div", { class: "ea-paper-head" }, [
      el("p", { class: "ea-paper-brand", text: "킹링고 · 🌟 엘리아 팩 · Guided Writing A4 학습지" }),
      el("h2", { class: "ea-paper-title", text: lv.code + " " + lv.name + " — " + wr.title }),
      el("p", { class: "ea-paper-sub", text: lv.theme + " (" + lv.themeEn + ") · 가이드 질문에 답하고 한 문단으로 이어 써요." }),
      el("div", { class: "ea-paper-meta" }, [
        el("span", {}, [el("i", { text: "이름" }), el("b", { class: "ea-blank" })]),
        el("span", {}, [el("i", { text: "날짜" }), el("b", { class: "ea-blank is-short" })]),
        el("span", {}, [el("i", { text: "점수" }), el("b", { class: "ea-blank is-short" }), el("i", { text: "/ 100" })])
      ])
    ]));
    var ql = el("div", { class: "ea-paper-qs" });
    wr.prompts.forEach(function (p, i) {
      ql.appendChild(el("div", { class: "ea-wq" }, [
        el("p", { class: "ea-paper-q", text: (i + 1) + ". " + p.q }),
        el("p", { class: "ea-paper-chip", text: "보기: " + (p.chips || []).join(" / ") }),
        el("div", { class: "ea-lines" }, [el("span", { class: "ea-line" }), el("span", { class: "ea-line" })])
      ]));
    });
    p1.appendChild(ql);
    var bank = el("div", { class: "ea-paper-bank" });
    bank.appendChild(el("b", { text: "낱말 은행" }));
    var words = lv.vocab.map(function (w) { return w.en + " (" + w.ko + ")"; }).join(" · ");
    bank.appendChild(el("p", { text: words }));
    bank.appendChild(el("p", { text: "연결어: Also, · Next, · Finally, · Because · However" }));
    p1.appendChild(bank);
    p1.appendChild(el("p", { class: "ea-paper-foot", text: "킹링고 · 엘리아 AI 튜터 & CEFR 8단계 — 어휘 → 스피킹 → 문법 → Mapping 독해 → Guided Writing" }));
    wrap.appendChild(p1);

    /* 2장 — 완성 문단 쓰기 */
    var p2 = el("section", { class: "ea-paper ea-paper-draft", id: "eaPaper2" });
    p2.appendChild(el("div", { class: "ea-paper-head" }, [
      el("p", { class: "ea-paper-brand", text: "킹링고 · 🌟 엘리아 팩 · Guided Writing A4 학습지" }),
      el("h2", { class: "ea-paper-title", text: "Final Draft — " + wr.title }),
      el("p", { class: "ea-paper-sub", text: "1장의 답을 연결어로 이어 하나의 문단으로 완성해 보세요. (14단어 이상)" })
    ]));
    var lines = el("div", { class: "ea-lines ea-lines-tall" });
    for (var i = 0; i < 10; i++) lines.appendChild(el("span", { class: "ea-line" }));
    p2.appendChild(lines);
    var self = el("div", { class: "ea-paper-self" });
    self.appendChild(el("b", { text: "Self-check" }));
    ["4개 질문에 모두 답했다", "문장이 대문자로 시작하고 마침표로 끝난다", "Also / Next / Finally로 문단을 이었다", "이번 단계 단어를 1개 이상 썼다"].forEach(function (t) {
      self.appendChild(el("p", { text: "□ " + t }));
    });
    p2.appendChild(self);
    var cb = el("p", { class: "ea-paper-sample", text: "모범 예시: " + buildDraft(lv, wr.prompts.reduce(function (acc, p) { acc[p.id] = p.chips[0]; return acc; }, {})).draft });
    p2.appendChild(cb);
    p2.appendChild(el("p", { class: "ea-paper-foot", text: "킹링고 · 엘리아 AI 튜터 & CEFR 8단계 — Guided Writing" }));
    wrap.appendChild(p2);
    container.appendChild(wrap);
    return wrap;
  }

  /* ---------- 공개 API ---------- */
  function mount(container, deps) {
    if (deps) EA.deps = deps;
    EA.root = container;
    if (EA.view === "report") { EA.report = prepareReport(); }
    paint();
  }
  function reset() {
    stopAudio();
    resetRec();
    EA.view = "hub"; EA.session = null; EA.fb = null; EA.replyText = "";
    EA.mapWrong = null; EA.mapKo = false; EA.gramPicked = {}; EA.gramWrong = null;
    EA.writeAnswers = {}; EA.lastFeedback = null; EA.lastDraft = null;
    EA.report = null; EA.sup = null;
    EA.speaking = false; EA.mouth = "rest"; EA.expression = "idle";
  }
  function debug() {
    var lv = currentLevel();
    var prog = currentProg(lv.id);
    var lp = levelProgress(lv, prog);
    return {
      view: EA.view,
      levelId: lv.id,
      levelName: lv.name,
      speaking: EA.speaking, mouth: EA.mouth, expression: EA.expression, talkTicks: EA.talkTicks,
      session: EA.session ? { levelId: EA.session.levelId, idx: EA.session.idx, attempts: EA.session.attempts, finished: EA.session.finished, results: EA.session.results.length } : null,
      fb: EA.fb ? { kind: EA.fb.kind, ok: EA.fb.ok, title: EA.fb.title, correction: EA.fb.correction || null, hint: EA.fb.hint || "" } : null,
      rec: { status: EA.rec.status, duration: EA.rec.duration, played: EA.rec.played, playedMode: EA.rec.playedMode, hasUrl: !!EA.rec.url },
      progress: lp,
      mapping: { fieldsDone: lp.mapping.done, total: lp.mapping.total, complete: lp.mapping.complete, summary: (prog.mapping && prog.mapping.summary) || "" },
      write: { answers: EA.writeAnswers, feedback: EA.lastFeedback ? { score: EA.lastFeedback.score, draft: EA.lastFeedback.draft, words: EA.lastFeedback.words, checks: EA.lastFeedback.checks } : null, saved: prog.writing || null },
      report: EA.report ? {
        month: EA.report.month, scores: EA.report.scores, base: EA.report.base,
        weak: EA.report.assigned.areas, tasks: (EA.report.assigned.tasks || []).map(function (t) { return t.id; }),
        done: Object.keys(EA.report.assigned.done || {})
      } : null,
      sup: EA.sup ? { taskId: EA.sup.taskId, area: EA.sup.area, idx: EA.sup.idx, total: EA.sup.task.questions.length, answered: EA.sup.answered, firstTryRight: EA.sup.firstTryRight, done: EA.sup.done } : null
    };
  }

  global.KING_ELEA28 = {
    AREAS: AREAS,
    LEVELS: LEVELS,
    levelById: levelById,
    defaultLevelId: defaultLevelId,
    areaById: areaById,
    hasHangul: hasHangul,
    normalizeReply: normReply,
    evaluateTurn: evaluateTurn,
    checkMappingField: checkMappingField,
    buildDraft: buildDraft,
    feedbackDraft: feedbackDraft,
    levelProgress: levelProgress,
    areaScores: areaScores,
    lowestAreas: lowestAreas,
    buildTask: buildTask,
    buildSupplement: buildSupplement,
    radarSvg: radarSvg,
    barsSvg: barsSvg,
    monthlySummary: monthlySummary,
    monthKeyOf: monthKeyOf,
    mouthCycle: MOUTH_CYCLE
  };

  global.KingElea28 = {
    mount: mount,
    mountPrint: mountPrint,
    openHub: openHub,
    openStep: openStep,
    openSupplement: openSupplement,
    openReport: function () { setView("report"); },
    startTutor: startTutor,
    setView: setView,
    reset: reset,
    stopAudio: stopAudio,
    resetRec: resetRec,
    debug: debug
  };
})(typeof window !== "undefined" ? window : globalThis);
