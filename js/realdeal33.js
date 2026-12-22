/* 킹링고 — v33 리얼딜 클라쓰 팩 ("나를 말하는 영어" 프리토킹 빌더 + Z1→S1→S2 12개월 로드맵)
 *  1) 🗣 나를 말하는 영어 — 매일 프리토킹 빌더
 *     내 일상·직업·가족·관심사·사업·목표 등 개인화 주제 16개.
 *     주제별 ① 내 키워드 입력 → ② 3~5문장 초안 빌더(예시 템플릿·예시 답안 포함) →
 *     ③ 1분 독백 타이머 + 문장별 따라 말하기 체크 → ④ 꼬리 질문 3개 자문자답 → 내 스토리 저장(localStorage).
 *  2) 🗺 Z1 → S1 → S2 (12개월) 올인원 진도 로드맵
 *     ZERO TO ONE(왕초보 3개월·50강) → SPEAKING 1.0(일상 프리토킹 4개월·80강) →
 *     SPEAKING 2.0(원어민급 시사·고급 4개월·80강). 3단계 주차 트래커 · 주차별 복습 마커 ·
 *     전체 진행률 바 · A4 나의 학습 로드맵 인쇄.
 * 데이터(KING_REALDEAL33)와 화면(KingRealDeal33)을 나누고, 오프라인에서도 동작합니다.
 */
(function (global) {
  "use strict";

  function str(v) { return typeof v === "string" ? v : ""; }
  function todayKey() {
    var C = global.KingCore;
    if (C && C.dateKey) return C.dateKey();
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return "2026-01-01"; }
  }

  /* ============================================================
   * 1) 개인화 주제 16개 — 나를 말하는 영어
   * ============================================================ */
  var TOPICS = [
    {
      id: "my-day", emoji: "🌅", title: "내 하루", en: "My Day",
      prompt: "보통 하루가 어떻게 흘러가나요? 아침부터 밤까지 순서대로 떠올려 보세요.",
      hints: ["6시 기상", "커피 한 잔", "회사 업무", "저녁 산책", "가족과 저녁"],
      templates: [
        "My day usually starts with {0}.",
        "The first thing I do after waking up is {1}.",
        "Most of my daytime goes to {2}.",
        "In the evening, I enjoy {3}.",
        "My favorite moment of the day is {4}."
      ],
      sample: "My day usually starts with a 6 a.m. alarm. The first thing I do after waking up is making a cup of coffee. Most of my daytime goes to office work and meetings. In the evening, I enjoy a short walk near my home. My favorite moment of the day is dinner with my family.",
      followUps: [
        "What time of day do you feel most energetic?",
        "Which part of your day would you like to change?",
        "How is your weekend different from a weekday?"
      ]
    },
    {
      id: "my-work", emoji: "💼", title: "내 직업·일", en: "My Work",
      prompt: "무슨 일을 하고 있나요? 하루 중 맡은 일과 일하는 방식을 이야기해 보세요.",
      hints: ["회사원", "사업 운영", "고객 상담", "팀 회의", "보고서 작성"],
      templates: [
        "I work as {0}.",
        "My main job is {1}.",
        "Every day I spend time on {2}.",
        "The part of my work I enjoy most is {3}.",
        "A skill I want to improve at work is {4}."
      ],
      sample: "I work as a small business owner. My main job is planning services and meeting clients. Every day I spend time on email and phone calls. The part of my work I enjoy most is solving problems for customers. A skill I want to improve at work is speaking English with confidence.",
      followUps: [
        "What made you choose this line of work?",
        "What is the hardest part of your job?",
        "What would you do if you changed careers?"
      ]
    },
    {
      id: "my-family", emoji: "👨‍👩‍👧‍👦", title: "우리 가족", en: "My Family",
      prompt: "우리 가족은 누가 있나요? 함께 사는 사람과 자주 하는 일을 떠올려 보세요.",
      hints: ["아내", "딸과 아들", "함께 저녁", "주말 나들이", "할머니 댁"],
      templates: [
        "My family is made up of {0}.",
        "At home, I usually spend time with {1}.",
        "One thing we always do together is {2}.",
        "On weekends, my family enjoys {3}.",
        "What I love most about my family is {4}."
      ],
      sample: "My family is made up of my wife, my daughter, and my son. At home, I usually spend time with all of them after dinner. One thing we always do together is watching a movie on Friday night. On weekends, my family enjoys going out for a short walk or a picnic. What I love most about my family is that we laugh a lot together.",
      followUps: [
        "Who are you closest to in your family?",
        "What family tradition do you want to keep?",
        "How has your family shaped who you are?"
      ]
    },
    {
      id: "my-hobby", emoji: "🎣", title: "취미·관심사", en: "My Hobbies",
      prompt: "시간이 남을 때 무엇을 하나요? 요즘 빠져 있는 것도 좋아요.",
      hints: ["등산", "영화 보기", "음악 듣기", "독서", "낚시"],
      templates: [
        "In my free time, I enjoy {0}.",
        "I started getting into {1} a few years ago.",
        "I usually do it with {2}.",
        "The reason I like it is {3}.",
        "Lately, I have been curious about {4}."
      ],
      sample: "In my free time, I enjoy hiking on nearby mountains. I started getting into it a few years ago. I usually do it with a close friend. The reason I like it is that I can clear my head and get fresh air. Lately, I have been curious about learning the guitar.",
      followUps: [
        "How did you get into that hobby?",
        "How often do you make time for it?",
        "Would you recommend it to a friend?"
      ]
    },
    {
      id: "my-business", emoji: "🏢", title: "내 사업", en: "My Business",
      prompt: "사업이나 일터에서 어떤 가치를 만들고 있나요? 고객과 아이디어를 떠올려 보세요.",
      hints: ["여행 플랫폼", "홈페이지 제작", "중소기업 고객", "새 서비스 기획", "온라인 마케팅"],
      templates: [
        "I run a business in {0}.",
        "Our main customers are {1}.",
        "Right now, I am working on {2}.",
        "What makes us different is {3}.",
        "In five years, I want our business to {4}."
      ],
      sample: "I run a business in the travel and web service field. Our main customers are small and medium-sized companies. Right now, I am working on a new online platform. What makes us different is that we offer everything in one place. In five years, I want our business to grow into a trusted global brand.",
      followUps: [
        "What problem does your business solve?",
        "What was your biggest challenge so far?",
        "Who would you love to work with next?"
      ]
    },
    {
      id: "my-goals", emoji: "🎯", title: "목표와 꿈", en: "My Goals",
      prompt: "올해 또는 앞으로 이루고 싶은 것이 있나요? 크기와 상관없이 적어 보세요.",
      hints: ["영어 프리토킹", "대학 편입", "사업 확장", "건강 관리", "가족 여행"],
      templates: [
        "One goal I have is {0}.",
        "I want to achieve it because {1}.",
        "My first step will be {2}.",
        "I plan to work on it for {3}.",
        "When I reach it, I will feel {4}."
      ],
      sample: "One goal I have is speaking English freely in daily life. I want to achieve it because I want to travel and work with people from other countries. My first step will be practicing one minute of English speaking every day. I plan to work on it for the next twelve months. When I reach it, I will feel proud of myself.",
      followUps: [
        "What is stopping you from starting today?",
        "How will you know you have succeeded?",
        "Who can help you reach this goal?"
      ]
    },
    {
      id: "my-travel", emoji: "✈️", title: "여행", en: "Travel",
      prompt: "기억에 남는 여행이나 다시 가 보고 싶은 곳이 있나요?",
      hints: ["다낭", "일본", "가족 여행", "바다", "현지 음식"],
      templates: [
        "My favorite trip was to {0}.",
        "I went there with {1}.",
        "The best thing I did was {2}.",
        "I will never forget {3}.",
        "Next time, I would like to visit {4}."
      ],
      sample: "My favorite trip was to Da Nang in Vietnam. I went there with my family for a short holiday. The best thing I did was swimming in the warm sea in the morning. I will never forget the local food we ate by the night market. Next time, I would like to visit a quiet island with my wife.",
      followUps: [
        "What do you always pack for a trip?",
        "Do you prefer planning or going with the flow?",
        "Which place changed your mind about travel?"
      ]
    },
    {
      id: "my-food", emoji: "🍜", title: "좋아하는 음식", en: "Food",
      prompt: "요즘 자주 먹거나 특히 좋아하는 음식은 무엇인가요?",
      hints: ["김치찌개", "커피", "회", "매운 음식", "집밥"],
      templates: [
        "One food I could eat every day is {0}.",
        "I usually eat it when {1}.",
        "My favorite place to eat it is {2}.",
        "I like it because {3}.",
        "A dish I want to try making is {4}."
      ],
      sample: "One food I could eat every day is home-made kimchi stew. I usually eat it when I come home after a long day. My favorite place to eat it is my own kitchen on Sunday evening. I like it because it tastes warm and familiar. A dish I want to try making is a simple pasta for my family.",
      followUps: [
        "What food do you miss when you travel?",
        "Who cooks the best meal in your family?",
        "Is there any food you will never eat?"
      ]
    },
    {
      id: "my-health", emoji: "💪", title: "건강과 운동", en: "Health & Exercise",
      prompt: "요즘 몸을 위해 하고 있는 일이 있나요? 걷기·운동·수면 습관을 떠올려 보세요.",
      hints: ["아침 산책", "홈트레이닝", "물 마시기", "일찍 자기", "스트레칭"],
      templates: [
        "To stay healthy, I try to {0}.",
        "My favorite kind of exercise is {1}.",
        "I usually do it with {2}.",
        "The habit I find hardest is {3}.",
        "I want to feel {4} this year."
      ],
      sample: "To stay healthy, I try to walk for thirty minutes every morning. My favorite kind of exercise is light stretching at home. I usually do it with an exercise video on my phone. The habit I find hardest is going to bed early. I want to feel lighter and stronger this year.",
      followUps: [
        "How does exercise affect your mood?",
        "What health habit are you proud of?",
        "What is one small change you could make this week?"
      ]
    },
    {
      id: "my-tech", emoji: "🤖", title: "기술과 AI", en: "Tech & AI",
      prompt: "요즘 자주 쓰는 앱이나 기술이 있나요? AI를 어떻게 쓰고 있는지도 이야기해 보세요.",
      hints: ["스마트폰", "AI 비서", "유튜브", "온라인 회의", "전자 결제"],
      templates: [
        "The technology I use most is {0}.",
        "I started using it for {1}.",
        "It helps me to {2}.",
        "What I find useful is {3}.",
        "I am curious about {4} in the future."
      ],
      sample: "The technology I use most is my smartphone. I started using it for work and for learning English. It helps me to check messages and practice speaking every day. What I find useful is that everything is in one small screen. I am curious about how AI will help people learn languages in the future.",
      followUps: [
        "How has technology changed your daily life?",
        "What kind of AI tool would you like to have?",
        "Is there any technology you avoid?"
      ]
    },
    {
      id: "my-friends", emoji: "🤝", title: "친구와 관계", en: "Friends & People",
      prompt: "요즘 가장 자주 연락하는 사람은 누구인가요? 나를 힘나게 하는 관계를 떠올려 보세요.",
      hints: ["초등 친구", "회사 동료", "합창단 단원", "가족", "오랜 친구"],
      templates: [
        "Someone I often talk to is {0}.",
        "We usually meet when {1}.",
        "What I like about them is {2}.",
        "A memory we share is {3}.",
        "A person I want to thank is {4}."
      ],
      sample: "Someone I often talk to is an old friend from elementary school. We usually meet when we both have free time on the weekend. What I like about them is that they always listen without judging me. A memory we share is a summer trip we took in our twenties. A person I want to thank is my wife, who supports me every day.",
      followUps: [
        "What makes a good friend for you?",
        "How do you keep in touch with old friends?",
        "Who would you call at midnight?"
      ]
    },
    {
      id: "my-memory", emoji: "📸", title: "기억에 남는 순간", en: "A Memorable Moment",
      prompt: "지금도 떠오르는 가장 기억에 남는 순간은 언제인가요?",
      hints: ["결혼식", "아이의 첫걸음", "첫 해외여행", "합창 발표", "가족 식사"],
      templates: [
        "A moment I will never forget is {0}.",
        "It happened when {1}.",
        "I was with {2}.",
        "What surprised me was {3}.",
        "When I think of it now, I feel {4}."
      ],
      sample: "A moment I will never forget is my daughter's first step. It happened when she was about one year old. I was with my wife in our living room. What surprised me was how quickly she walked toward me. When I think of it now, I feel warm and grateful.",
      followUps: [
        "Why does that memory stay with you?",
        "Would you like to relive that day?",
        "What memory do you want to make next?"
      ]
    },
    {
      id: "my-worry", emoji: "😥", title: "요즘 고민", en: "My Concerns",
      prompt: "요즘 마음에 걸리는 것이 있나요? 돈·일·가족·시간 중에 골라 보세요.",
      hints: ["시간 관리", "사업 자금", "건강", "아이 교육", "잠"],
      templates: [
        "These days I worry about {0}.",
        "It starts when {1}.",
        "I try to deal with it by {2}.",
        "What helps me calm down is {3}.",
        "I hope to solve it with {4}."
      ],
      sample: "These days I worry about managing my time between work and family. It starts when I look at my long to-do list on Monday morning. I try to deal with it by choosing three important tasks first. What helps me calm down is a short walk without my phone. I hope to solve it with a simple weekly plan.",
      followUps: [
        "Who do you usually talk to about worries?",
        "What did you learn from a past problem?",
        "What is one thing that made you smile this week?"
      ]
    },
    {
      id: "my-strength", emoji: "🌟", title: "나의 강점", en: "My Strengths",
      prompt: "다른 사람이 나에게 자주 말하는 장점은 무엇인가요?",
      hints: ["책임감", "기획력", "사람을 챙기는 마음", "꾸준함", "도전 정신"],
      templates: [
        "One of my strengths is {0}.",
        "I show this when {1}.",
        "People around me say {2}.",
        "It helped me most when {3}.",
        "I want to use this strength to {4}."
      ],
      sample: "One of my strengths is a strong sense of responsibility. I show this when I keep a promise even if it is not easy. People around me say that they can trust me with important work. It helped me most when I started my own business. I want to use this strength to build a service that many people rely on.",
      followUps: [
        "Can you tell me about a time your strength helped a team?",
        "Which strength do you want to develop more?",
        "How would a close friend describe you?"
      ]
    },
    {
      id: "my-home", emoji: "🏡", title: "살고 싶은 곳", en: "My Dream Place",
      prompt: "살고 싶은 집이나 동네가 있나요? 그곳에서의 하루를 상상해 보세요.",
      hints: ["조용한 동네", "마당 있는 집", "바다 근처", "도시 아파트", "산 가까이"],
      templates: [
        "I would love to live in {0}.",
        "It has {1}.",
        "On a normal morning there, I would {2}.",
        "The best part would be {3}.",
        "If I moved there with {4}, it would be perfect."
      ],
      sample: "I would love to live in a quiet town near the sea. It has a small market and a long walking path by the water. On a normal morning there, I would drink coffee on the balcony and read a book. The best part would be the calm view of the ocean every day. If I moved there with my family, it would be perfect.",
      followUps: [
        "What does home mean to you?",
        "City life or country life — why?",
        "What would you change about your current home?"
      ]
    },
    {
      id: "my-future", emoji: "🌱", title: "10년 후의 나", en: "Ten Years Later",
      prompt: "10년 뒤의 나는 어떤 모습일까요? 일·가족·배움에 대해 상상해 보세요.",
      hints: ["사업가", "대학생", "건강한 50대", "가족과 여행", "새로운 언어"],
      templates: [
        "In ten years, I see myself {0}.",
        "I will probably be {1}.",
        "One thing I want to have done by then is {2}.",
        "I will spend more time on {3}.",
        "Ten years from now, I hope to be {4}."
      ],
      sample: "In ten years, I see myself running a growing travel business. I will probably be a healthier and calmer person than I am today. One thing I want to have done by then is visiting more than twenty countries. I will spend more time on learning new languages and helping my children find their dreams. Ten years from now, I hope to be someone my family is proud of.",
      followUps: [
        "What are you doing today for your future self?",
        "What would you tell your younger self?",
        "What kind of person do you want to become?"
      ]
    }
  ];
  var TOPIC_BY_ID = {};
  TOPICS.forEach(function (t) { TOPIC_BY_ID[t.id] = t; });
  function topicById(id) { return TOPIC_BY_ID[str(id)] || null; }

  /* ============================================================
   * 2) Z1 → S1 → S2 (12개월) 올인원 로드맵
   * ============================================================ */
  var ROADMAP = [
    {
      id: "z1", code: "Z1", title: "ZERO TO ONE", ko: "왕초보 3개월", months: 3, weeks: 12, lessons: 50,
      weekly: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5], reviews: [4, 8, 12],
      emoji: "🌱", tint: "green",
      desc: "인사·기초 문장·자기소개를 입으로 꺼내는 첫 3개월. 4주마다 복습 주간이 들어가요."
    },
    {
      id: "s1", code: "S1", title: "SPEAKING 1.0", ko: "일상 프리토킹 4개월", months: 4, weeks: 16, lessons: 80,
      weekly: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], reviews: [4, 8, 12, 16],
      emoji: "💬", tint: "blue",
      desc: "일상 주제로 1분 독백과 꼬리 질문에 답하는 4개월. 내 이야기로 말하는 힘을 길러요."
    },
    {
      id: "s2", code: "S2", title: "SPEAKING 2.0", ko: "원어민급 시사·고급 4개월", months: 4, weeks: 16, lessons: 80,
      weekly: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], reviews: [4, 8, 12, 16],
      emoji: "🚀", tint: "purple",
      desc: "시사·토론·면접·발표까지 확장하는 마지막 4개월. 원어민과 겨뤄도 흔들리지 않게."
    }
  ];
  var ROAD_BY_ID = {};
  ROADMAP.forEach(function (r) { ROAD_BY_ID[r.id] = r; });
  function roadById(id) { return ROAD_BY_ID[str(id)] || null; }
  function roadTotalWeeks() { var n = 0; ROADMAP.forEach(function (r) { n += r.weeks; }); return n; }
  function roadTotalLessons() { var n = 0; ROADMAP.forEach(function (r) { n += r.lessons; }); return n; }
  var ROAD_WEEKS_TOTAL = roadTotalWeeks();
  var ROAD_LESSONS_TOTAL = roadTotalLessons();
  var MONO_TOTAL = 60;

  /* ============================================================
   * 3) 초안 빌더 로직
   * ============================================================ */
  function parseKeywords(text) {
    return String(text || "").split(/[,，\n;·]/).map(function (s) { return s.trim(); }).filter(function (s) { return !!s; }).slice(0, 5);
  }
  function buildDraft(topicId, keywords) {
    var t = topicById(topicId);
    if (!t) return [];
    var kws = (keywords || []).filter(function (k) { return !!k; }).slice(0, 5);
    if (!kws.length) return [];
    var n = Math.max(3, Math.min(5, kws.length));
    var out = [];
    for (var i = 0; i < n; i++) {
      var kw = kws[i] || t.hints[i] || "my own idea";
      out.push(t.templates[i].replace("{" + i + "}", kw));
    }
    return out;
  }
  function draftSentences(text) {
    return String(text || "").split(/\n+/).map(function (s) { return s.trim(); }).filter(function (s) { return !!s; });
  }
  function templatePreview(t) {
    return t.templates.map(function (tpl, i) { return tpl.replace("{" + i + "}", "___"); });
  }

  /* ============================================================
   * 상태 (KingStore.realdeal33)
   * ============================================================ */
  var RD = {
    deps: null, root: null, printRoot: null,
    view: "hub", topicId: null, showSample: false, msg: "", savedMsg: "",
    timer: { running: false, remaining: MONO_TOTAL, startAt: 0, handle: null, finished: false },
    timerUi: null, liveUi: null
  };
  function S() { return global.KingStore; }
  function store() { return S() && S().realdeal33 ? S().realdeal33 : null; }
  function data() {
    var st = store();
    if (st && st.get) { try { return st.get(); } catch (e) { /* noop */ } }
    return { activeTopic: null, last: null, stories: {}, roadmap: { z1: {}, s1: {}, s2: {} } };
  }
  function save() { var st = store(); if (st && st.save) { try { st.save(); } catch (e) { /* noop */ } } }
  function blankStory() {
    return { keywords: "", draft: "", shadow: {}, answers: {}, monoDone: false, monoSeconds: 0, savedAt: null, at: null };
  }
  function rec(id, create) {
    var d = data();
    if (!d.stories) d.stories = {};
    if (!d.stories[id]) {
      if (!create) return null;
      d.stories[id] = blankStory();
    }
    var s = d.stories[id];
    if (!s.shadow) s.shadow = {};
    if (!s.answers) s.answers = {};
    return s;
  }
  function answersCount(s) {
    var n = 0;
    for (var i = 0; i < 3; i++) { if (str(s.answers && s.answers[String(i)]).trim()) n += 1; }
    return n;
  }
  function shadowCount(s, sentences) {
    var n = 0;
    for (var i = 0; i < sentences.length; i++) { if (s.shadow && s.shadow[String(i)]) n += 1; }
    return n;
  }
  function roadState() {
    var d = data();
    if (!d.roadmap) d.roadmap = { z1: {}, s1: {}, s2: {} };
    return d.roadmap;
  }
  function roadStats() {
    var rm = roadState();
    var out = { weeksDone: 0, weeksTotal: ROAD_WEEKS_TOTAL, lessonsDone: 0, lessonsTotal: ROAD_LESSONS_TOTAL, pct: 0, stages: {} };
    ROADMAP.forEach(function (sg) {
      var done = 0, lessons = 0;
      for (var w = 1; w <= sg.weeks; w++) {
        if (rm[sg.id] && rm[sg.id][String(w)]) { done += 1; lessons += sg.weekly[w - 1] || 0; }
      }
      out.stages[sg.id] = { done: done, total: sg.weeks, pct: Math.round(done / sg.weeks * 100), lessonsDone: lessons, lessonsTotal: sg.lessons };
      out.weeksDone += done;
      out.lessonsDone += lessons;
    });
    out.pct = ROAD_WEEKS_TOTAL ? Math.round(out.weeksDone / ROAD_WEEKS_TOTAL * 100) : 0;
    return out;
  }
  function nextWeek() {
    var rm = roadState();
    for (var si = 0; si < ROADMAP.length; si++) {
      var sg = ROADMAP[si];
      for (var w = 1; w <= sg.weeks; w++) {
        if (!(rm[sg.id] && rm[sg.id][String(w)])) return { stage: sg, week: w };
      }
    }
    return null;
  }
  function storyStats() {
    var d = data();
    var saved = 0, drafted = 0, mono = 0;
    TOPICS.forEach(function (t) {
      var s = d.stories && d.stories[t.id];
      if (!s) return;
      if (s.savedAt) saved += 1;
      if (draftSentences(s.draft).length) drafted += 1;
      if (s.monoDone) mono += 1;
    });
    return { topics: TOPICS.length, saved: saved, drafted: drafted, mono: mono };
  }
  function stats() {
    var ss = storyStats();
    var rs = roadStats();
    return {
      topics: TOPICS.length, stories: ss.saved, drafted: ss.drafted, mono: ss.mono,
      roadPct: rs.pct, roadDone: rs.weeksDone, roadTotal: rs.weeksTotal,
      lessonsDone: rs.lessonsDone, lessonsTotal: rs.lessonsTotal
    };
  }

  /* ---------- DOM helpers ---------- */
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
        } else if (k === "value") {
          node.setAttribute("value", String(v));
          try { node.value = String(v); } catch (e) { /* noop */ }
        } else if (k === "style") node.setAttribute("style", String(v));
        else if (k === "checked" || k === "disabled" || k === "selected") {
          node[k] = !!v;
          if (v) node.setAttribute(k, "");
        } else node.setAttribute(k, v === true ? "" : String(v));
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
  function toast(msg) { if (RD.deps && RD.deps.toast) { try { RD.deps.toast(msg); } catch (e) { /* noop */ } } }
  function addXp(n) { if (RD.deps && RD.deps.addXp) { try { RD.deps.addXp(n); } catch (e) { /* noop */ } } }
  function beep() { if (RD.deps && RD.deps.beep) { try { RD.deps.beep(); } catch (e) { /* noop */ } } }
  function confetti() { if (RD.deps && RD.deps.confetti) { try { RD.deps.confetti(); } catch (e) { /* noop */ } } }
  function stopAudio() { if (RD.deps && RD.deps.stopSpeak) { try { RD.deps.stopSpeak(); } catch (e) { /* noop */ } } }
  function speak(text, rate) {
    if (RD.deps && RD.deps.speak) { try { RD.deps.speak(text, "en-US", rate || 0.95); } catch (e) { /* noop */ } }
  }
  function scrollTop() {
    try {
      var m = global.document.getElementById ? global.document.getElementById("main") : null;
      if (m) m.scrollTop = 0;
    } catch (e) { /* noop */ }
  }

  /* ---------- 1분 독백 타이머 ---------- */
  function clearTimerHandle() {
    if (RD.timer.handle) {
      try { if (global.clearInterval) global.clearInterval(RD.timer.handle); } catch (e) { /* noop */ }
      RD.timer.handle = null;
    }
  }
  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }
  function timerReset(paintIt) {
    clearTimerHandle();
    RD.timer.running = false; RD.timer.finished = false; RD.timer.remaining = MONO_TOTAL; RD.timer.startAt = 0;
    if (paintIt !== false) paint();
  }
  function timerStart() {
    if (RD.timer.running) return;
    RD.timer.running = true;
    RD.timer.finished = false;
    if (RD.timer.remaining <= 0) RD.timer.remaining = MONO_TOTAL;
    RD.timer.startAt = Date.now() - (MONO_TOTAL - RD.timer.remaining) * 1000;
    if (global.setInterval) {
      RD.timer.handle = global.setInterval(function () { timerTick(); }, 250);
    }
    paint();
  }
  function timerPause() {
    if (!RD.timer.running) return;
    timerTick();
    RD.timer.running = false;
    clearTimerHandle();
    var ui = RD.timerUi;
    if (ui && ui.msg) ui.msg.textContent = "일시정지했어요. 이어서 말해도 좋아요.";
    paint();
  }
  function timerFinish() {
    RD.timer.running = false;
    RD.timer.remaining = 0;
    RD.timer.finished = true;
    clearTimerHandle();
    if (RD.view === "studio" && RD.topicId) {
      var r = rec(RD.topicId, true);
      if (r && !r.monoDone) {
        r.monoDone = true;
        r.monoSeconds = MONO_TOTAL;
        r.at = todayKey();
        save();
        addXp(10);
        toast("1분 독백 완료! 🎉");
        beep();
        confetti();
      }
    }
    paint();
  }
  function timerTick() {
    if (!RD.timer.running) return;
    var elapsed = Math.floor((Date.now() - RD.timer.startAt) / 1000);
    RD.timer.remaining = Math.max(0, MONO_TOTAL - elapsed);
    if (RD.timer.remaining <= 0) { timerFinish(); return; }
    // 화면 전체를 다시 그리지 않고 타이머 부분만 갱신합니다.
    var ui = RD.timerUi;
    if (ui) {
      if (ui.display) ui.display.textContent = fmtTime(RD.timer.remaining);
      if (ui.fill) { try { ui.fill.style.width = Math.round(RD.timer.remaining / MONO_TOTAL * 100) + "%"; } catch (e) { /* noop */ } }
      if (ui.msg) ui.msg.textContent = "말하고 있어요… 남은 시간 " + RD.timer.remaining + "초";
    }
  }
  function advanceTimer(sec) {
    if (!RD.timer.running) timerStart();
    RD.timer.startAt -= (Number(sec) || 0) * 1000;
    timerTick();
  }

  /* ---------- 화면 이동 ---------- */
  function openHub() { stopAudio(); clearTimerHandle(); RD.timer.running = false; if (RD.timer.remaining === 0) { RD.timer.remaining = MONO_TOTAL; RD.timer.finished = false; } RD.view = "hub"; paint(); scrollTop(); }
  function openTopics() { stopAudio(); clearTimerHandle(); RD.timer.running = false; RD.view = "topics"; RD.msg = ""; paint(); scrollTop(); }
  function openStories() { stopAudio(); clearTimerHandle(); RD.timer.running = false; RD.view = "stories"; paint(); scrollTop(); }
  function openRoadmap() { stopAudio(); clearTimerHandle(); RD.timer.running = false; RD.view = "roadmap"; paint(); scrollTop(); }
  function openTopic(id) {
    var t = topicById(id);
    if (!t) return;
    stopAudio(); clearTimerHandle(); RD.timer.running = false;
    RD.topicId = t.id; RD.view = "studio"; RD.msg = ""; RD.showSample = false;
    RD.timer = { running: false, remaining: MONO_TOTAL, startAt: 0, handle: null, finished: false };
    var r = rec(t.id, true);
    var d = data();
    if (d && d.activeTopic !== t.id) d.activeTopic = t.id;
    if (d && d.last !== t.id) d.last = t.id;
    if (r && r.at !== todayKey() && !r.savedAt) r.at = todayKey();
    save();
    paint(); scrollTop();
  }
  function openPrint() { stopAudio(); if (RD.deps && RD.deps.openPrint) { try { RD.deps.openPrint(); } catch (e) { /* noop */ } } }

  function paint() {
    if (!RD.root) return;
    clearNode(RD.root);
    RD.timerUi = null;
    RD.liveUi = null;
    var node;
    if (RD.view === "topics") node = viewTopics();
    else if (RD.view === "studio") node = viewStudio();
    else if (RD.view === "stories") node = viewStories();
    else if (RD.view === "roadmap") node = viewRoadmap();
    else { RD.view = "hub"; node = viewHub(); }
    RD.root.appendChild(node);
  }

  function headBar(title, sub, backId, backLabel, backFn, rightNode) {
    return el("div", { class: "rd-head" }, [
      el("button", { class: "rd-back", type: "button", id: backId, on: { click: backFn } }, ["‹ " + backLabel]),
      el("div", { class: "rd-head-copy" }, [
        el("h2", { class: "rd-head-title", text: title }),
        sub ? el("p", { class: "rd-head-sub", text: sub }) : null
      ]),
      rightNode || null
    ]);
  }

  /* ---------- 허브 ---------- */
  function viewHub() {
    var st = stats();
    var wrap = el("div", { class: "rd-view rd-view-hub" });
    wrap.appendChild(el("section", { class: "rd-hero", id: "rdHero" }, [
      el("div", { class: "rd-hero-top" }, [
        el("div", { class: "rd-hero-copy" }, [
          el("p", { class: "rd-hero-kicker", text: "REAL DEAL CLASS PACK · Speak About You" }),
          el("h1", { class: "rd-hero-title", text: "🗣 리얼딜 클라쓰 팩 — 나를 말하는 영어" }),
          el("p", { class: "rd-hero-sub", text: "남의 문장을 외우는 대신, 내 하루·직업·가족·목표를 내 말로 1분씩 이야기해요." })
        ]),
        el("button", { class: "rd-home-btn", type: "button", id: "rdHeroHome", on: { click: function () { if (RD.deps && RD.deps.goHome) RD.deps.goHome(); } } }, ["오늘로 ›"])
      ]),
      el("div", { class: "rd-hero-stats" }, [
        el("span", { class: "rd-hero-stat", id: "rdHeroStories", text: "내 스토리 " + st.stories + " / " + st.topics + " 주제" }),
        el("span", { class: "rd-hero-stat", id: "rdHeroRoad", text: "로드맵 " + st.roadPct + "% · " + st.roadDone + " / " + st.roadTotal + "주" }),
        el("span", { class: "rd-hero-stat", id: "rdHeroLessons", text: "완료 강의 " + st.lessonsDone + " / " + st.lessonsTotal + "강" })
      ])
    ]));

    var grid = el("div", { class: "rd-hub-grid" });
    grid.appendChild(el("button", { class: "rd-hub-card rd-tint-blue", type: "button", id: "rdOpenBuilder", on: { click: openTopics } }, [
      el("span", { class: "rd-hub-emoji", text: "🗣" }),
      el("span", { class: "rd-hub-copy" }, [
        el("b", { class: "rd-hub-title", text: "나를 말하는 영어 — 매일 프리토킹 빌더" }),
        el("span", { class: "rd-hub-sub", text: "개인화 주제 " + TOPICS.length + "개 · 키워드 → 3~5문장 초안 → 1분 독백 → 꼬리 질문 3개" }),
        el("span", { class: "rd-hub-tags" }, [el("i", { text: "내 키워드" }), el("i", { text: "1분 타이머" }), el("i", { text: "자문자답" }), el("i", { text: "내 스토리 저장" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "rd-hub-card rd-tint-green", type: "button", id: "rdOpenRoadmap", on: { click: openRoadmap } }, [
      el("span", { class: "rd-hub-emoji", text: "🗺" }),
      el("span", { class: "rd-hub-copy" }, [
        el("b", { class: "rd-hub-title", text: "Z1 → S1 → S2 12개월 올인원 로드맵" }),
        el("span", { class: "rd-hub-sub", text: "ZERO TO ONE 3개월·50강 → SPEAKING 1.0 4개월·80강 → SPEAKING 2.0 4개월·80강" }),
        el("span", { class: "rd-hub-tags" }, [el("i", { text: "3단계 트래커" }), el("i", { text: "주차별 복습 마커" }), el("i", { text: "A4 로드맵" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "rd-hub-card rd-tint-purple", type: "button", id: "rdOpenStories", on: { click: openStories } }, [
      el("span", { class: "rd-hub-emoji", text: "🗂" }),
      el("span", { class: "rd-hub-copy" }, [
        el("b", { class: "rd-hub-title", text: "내 스토리 보관함" }),
        el("span", { class: "rd-hub-sub", text: "저장한 내 이야기 " + st.stories + "편 다시 보고 고치기" }),
        el("span", { class: "rd-hub-tags" }, [el("i", { text: "저장본 열기" }), el("i", { text: "다시 말하기" })])
      ])
    ]));
    wrap.appendChild(grid);
    wrap.appendChild(el("p", { class: "rd-foot-note", id: "rdFootNote", text: "리얼딜 클라쓰(Real Deal Class)의 핵심 2가지 — '나를 말하는 영어'와 Z1→S1→S2 12개월 로드맵 — 을 킹링고식으로 옮겼어요." }));
    return wrap;
  }

  /* ---------- 주제 목록 ---------- */
  function viewTopics() {
    var d = data();
    var wrap = el("div", { class: "rd-view rd-view-topics" });
    wrap.appendChild(headBar("나를 말하는 영어 — 주제 고르기", "주제 " + TOPICS.length + "개 중 하나를 골라 내 키워드로 이야기 초안을 만들어 보세요.", "rdTopicsBack", "리얼딜 허브", openHub));
    var grid = el("div", { class: "rd-topic-grid" });
    TOPICS.forEach(function (t) {
      var s = d.stories && d.stories[t.id];
      var saved = !!(s && s.savedAt);
      var hasDraft = !!(s && draftSentences(s.draft).length);
      grid.appendChild(el("button", {
        class: "rd-topic-card" + (saved ? " is-saved" : "") + (hasDraft ? " is-draft" : ""),
        type: "button", id: "rdTopic-" + t.id,
        on: { click: function () { openTopic(t.id); } }
      }, [
        el("span", { class: "rd-topic-top" }, [
          el("span", { class: "rd-topic-emoji", text: t.emoji }),
          el("span", { class: "rd-topic-badge", text: saved ? "✓ 저장됨" : (hasDraft ? "초안 있음" : "") })
        ]),
        el("b", { class: "rd-topic-title", text: t.title }),
        el("span", { class: "rd-topic-en", text: t.en }),
        el("span", { class: "rd-topic-hints", text: t.hints.slice(0, 2).join(" · ") })
      ]));
    });
    wrap.appendChild(grid);
    return wrap;
  }

  /* ---------- 스튜디오 (빌더) ---------- */
  function viewStudio() {
    var t = topicById(RD.topicId) || TOPICS[0];
    var r = rec(t.id, true);
    var lines = draftSentences(r.draft);
    var shadowN = shadowCount(r, lines);
    var ansN = answersCount(r);
    var stepOn = [lines.length > 0, !!r.monoDone, lines.length > 0 && shadowN >= lines.length, ansN >= 3];

    var wrap = el("div", { class: "rd-view rd-view-studio" });
    wrap.appendChild(headBar(t.emoji + " " + t.title + " · " + t.en, "내 키워드 → 3~5문장 초안 → 1분 독백 → 꼬리 질문 3개", "rdStudioBack", "주제 목록", openTopics,
      el("button", { class: "rd-head-link", type: "button", id: "rdStudioStories", on: { click: openStories } }, ["내 스토리"])));

    wrap.appendChild(el("p", { class: "rd-prompt", id: "rdPrompt", text: t.prompt }));

    var steps = el("div", { class: "rd-steps" });
    var stepNodes = [];
    ["초안", "1분 독백", "따라 말하기", "꼬리 질문"].forEach(function (label, i) {
      var sn = el("span", { class: "rd-step rd-step-" + (i + 1) + (stepOn[i] ? " is-on" : ""), id: "rdStep-" + (i + 1) }, [
        el("b", { text: String(i + 1) }), el("span", { text: label })
      ]);
      stepNodes.push(sn);
      steps.appendChild(sn);
    });
    wrap.appendChild(steps);

    /* ① 키워드 → 초안 */
    var c1 = el("section", { class: "rd-card", id: "rdStep1Card" });
    c1.appendChild(el("h3", { class: "rd-card-title", text: "① 내 키워드로 3~5문장 초안 만들기" }));
    c1.appendChild(el("p", { class: "rd-card-sub", text: "쉼표로 구분해 최대 5개까지 적어 보세요. 키워드가 3개면 3문장, 5개면 5문장 초안이 만들어져요." }));
    var hintWrap = el("div", { class: "rd-hint-chips" });
    t.hints.forEach(function (h, i) {
      hintWrap.appendChild(el("button", {
        class: "rd-hint-chip", type: "button", id: "rdHint-" + i,
        on: { click: function () { addHintKeyword(h); } }
      }, [h]));
    });
    c1.appendChild(hintWrap);
    c1.appendChild(el("input", {
      class: "rd-input", type: "text", id: "rdKeywords", value: r.keywords || "",
      placeholder: "예: " + t.hints.join(", "), "aria-label": "내 키워드",
      on: { input: function (ev) { var v = ev && ev.target ? ev.target.value : ""; var rr = rec(t.id, true); rr.keywords = str(v); save(); } }
    }));
    c1.appendChild(el("div", { class: "rd-btn-row" }, [
      el("button", { class: "rd-btn rd-btn-blue", type: "button", id: "rdBuild", on: { click: doBuild } }, ["✨ 초안 만들기"]),
      el("button", { class: "rd-btn rd-btn-ghost", type: "button", id: "rdExampleFill", on: { click: doExampleFill } }, ["예시 키워드로 채우기"]),
      el("button", { class: "rd-btn rd-btn-ghost", type: "button", id: "rdSampleBtn", on: { click: function () { RD.showSample = !RD.showSample; paint(); } } }, [RD.showSample ? "예시 답안 숨기기" : "예시 답안 보기"])
    ]));
    if (RD.msg) c1.appendChild(el("p", { class: "rd-msg is-good", id: "rdBuildMsg", text: RD.msg }));
    else if (RD.savedMsg) c1.appendChild(el("p", { class: "rd-msg is-good", id: "rdBuildMsg", text: RD.savedMsg }));

    var tplBox = el("div", { class: "rd-tpl-box", id: "rdTemplates" });
    tplBox.appendChild(el("b", { class: "rd-tpl-title", text: "예시 템플릿 (빈칸을 내 키워드로)" }));
    templatePreview(t).forEach(function (line, i) {
      tplBox.appendChild(el("p", { class: "rd-template", text: (i + 1) + ". " + line }));
    });
    c1.appendChild(tplBox);
    if (RD.showSample) {
      c1.appendChild(el("div", { class: "rd-sample", id: "rdSample" }, [el("b", { text: "예시 답안 · " }), t.sample]));
    }

    c1.appendChild(el("label", { class: "rd-label", for: "rdDraft", text: "내 초안 (자유롭게 고쳐 쓰세요)" }));
    var ta = el("textarea", {
      class: "rd-textarea", id: "rdDraft", rows: "5",
      placeholder: "만든 초안이 여기에 나와요. 내 이야기에 맞게 고쳐 보세요.",
      on: { input: function (ev) {
        var v = ev && ev.target ? ev.target.value : "";
        var rr = rec(t.id, true); rr.draft = str(v); rr.at = todayKey(); save();
        if (countNode) countNode.textContent = draftSentences(v).length + "문장 · 3~5문장 목표";
        liveRefresh(t.id);
      } }
    });
    ta.value = r.draft || "";
    c1.appendChild(ta);
    var countNode = el("p", { class: "rd-draft-count", id: "rdDraftCount", text: lines.length + "문장 · 3~5문장 목표" });
    c1.appendChild(countNode);
    wrap.appendChild(c1);

    /* ② 1분 독백 타이머 */
    var c2 = el("section", { class: "rd-card", id: "rdMonoCard" });
    c2.appendChild(el("h3", { class: "rd-card-title", text: "② 1분 독백 타이머" }));
    c2.appendChild(el("p", { class: "rd-card-sub", text: "초안을 보고 1분 동안 소리 내어 혼자 말해 보세요. 멈추지 않고 끝까지 말하는 게 목표예요." }));
    var timerDisplay = el("div", { class: "rd-timer-display", id: "rdTimer", text: fmtTime(RD.timer.remaining) });
    var timerFill = el("i", { class: "rd-timer-fill", id: "rdTimerFill", style: "width:" + Math.round(RD.timer.remaining / MONO_TOTAL * 100) + "%" });
    var timerMsg = el("p", { class: "rd-timer-msg", id: "rdTimerMsg", text: r.monoDone ? "✅ 1분 독백 완료! 오늘의 이야기를 입으로 다 말했어요." : (RD.timer.running ? "말하고 있어요… 남은 시간 " + RD.timer.remaining + "초" : "▶ 시작을 누르고 1분 동안 말해 보세요.") });
    c2.appendChild(timerDisplay);
    c2.appendChild(el("div", { class: "rd-timer-bar" }, [timerFill]));
    c2.appendChild(timerMsg);
    c2.appendChild(el("div", { class: "rd-btn-row" }, [
      el("button", { class: "rd-btn rd-btn-blue", type: "button", id: "rdTimerStart", on: { click: timerStart } }, ["▶ 1분 시작"]),
      el("button", { class: "rd-btn rd-btn-ghost", type: "button", id: "rdTimerPause", on: { click: timerPause } }, ["⏸ 일시정지"]),
      el("button", { class: "rd-btn rd-btn-ghost", type: "button", id: "rdTimerReset", on: { click: function () { timerReset(true); } } }, ["↺ 다시"])
    ]));
    if (r.monoDone) c2.appendChild(el("p", { class: "rd-done-badge", id: "rdMonoDone", text: "✅ 1분 독백 완료 (+10 XP)" }));
    RD.timerUi = { display: timerDisplay, fill: timerFill, msg: timerMsg };
    wrap.appendChild(c2);

    /* ③ 따라 말하기 체크 */
    var c3 = el("section", { class: "rd-card", id: "rdShadowCard" });
    c3.appendChild(el("h3", { class: "rd-card-title", text: "③ 듣고 따라 말하기 체크" }));
    c3.appendChild(el("p", { class: "rd-card-sub", text: "문장을 듣고 한 번씩 따라 말한 뒤 체크해요. 다 체크하면 이 단계 완료!" }));
    if (!lines.length) {
      c3.appendChild(el("p", { class: "rd-empty", id: "rdSentEmpty", text: "초안을 먼저 만들면 문장별로 따라 말하기 체크가 나타나요." }));
    } else {
      c3.appendChild(el("div", { class: "rd-btn-row" }, [
        el("button", { class: "rd-btn rd-btn-ghost", type: "button", id: "rdListenAll", on: { click: function () { speak(lines.join(" ")); } } }, ["🔊 초안 전체 듣기"])
      ]));
      var list = el("div", { class: "rd-sent-list", id: "rdSentList" });
      lines.forEach(function (line, i) {
        var on = !!(r.shadow && r.shadow[String(i)]);
        list.appendChild(el("div", { class: "rd-sent-row" + (on ? " is-on" : ""), id: "rdSent-" + i }, [
          el("span", { class: "rd-sent-num", text: String(i + 1) }),
          el("span", { class: "rd-sent-text", text: line }),
          el("button", { class: "rd-icon-btn", type: "button", id: "rdSay-" + i, "aria-label": "문장 " + (i + 1) + " 듣기", on: { click: function () { speak(line); } } }, ["🔊"]),
          el("button", {
            class: "rd-shadow-btn" + (on ? " is-on" : ""), type: "button", id: "rdShadow-" + i,
            "aria-pressed": on ? "true" : "false",
            on: { click: function () { toggleShadow(t.id, i); } }
          }, [on ? "🗣 따라 말했어요 ✓" : "🗣 따라 말했어요"])
        ]));
      });
      c3.appendChild(list);
      c3.appendChild(el("p", { class: "rd-count-line", id: "rdShadowCount", text: "따라 말하기 " + shadowN + " / " + lines.length }));
    }
    wrap.appendChild(c3);

    /* ④ 꼬리 질문 3개 */
    var c4 = el("section", { class: "rd-card", id: "rdFollowCard" });
    c4.appendChild(el("h3", { class: "rd-card-title", text: "④ 꼬리 질문 3개 — 자문자답" }));
    c4.appendChild(el("p", { class: "rd-card-sub", text: "질문을 듣고 내 대답을 한두 문장으로 적어 보세요. (영어로 못 쓰면 한국어로 메모해도 좋아요.)" }));
    t.followUps.forEach(function (q, i) {
      var ans = str(r.answers && r.answers[String(i)]);
      var at = el("textarea", {
        class: "rd-textarea rd-ans", id: "rdAns-" + i, rows: "3", placeholder: "내 대답을 적어 보세요",
        on: { input: function (ev) { var v = ev && ev.target ? ev.target.value : ""; saveAnswer(t.id, i, v); } }
      });
      at.value = ans;
      c4.appendChild(el("div", { class: "rd-follow", id: "rdFollowCard-" + i }, [
        el("div", { class: "rd-follow-head" }, [
          el("span", { class: "rd-follow-q", id: "rdFollow-" + i, text: "Q" + (i + 1) + ". " + q }),
          el("button", { class: "rd-icon-btn", type: "button", id: "rdFollowSay-" + i, "aria-label": "질문 " + (i + 1) + " 듣기", on: { click: function () { speak(q); } } }, ["🔊"])
        ]),
        at
      ]));
    });
    var ansCountEl = el("p", { class: "rd-count-line", id: "rdAnsCount", text: "꼬리 질문 답변 " + ansN + " / 3" });
    c4.appendChild(ansCountEl);
    wrap.appendChild(c4);

    /* 저장 */
    var statusEl = el("p", { class: "rd-status", id: "rdStatus", text: "초안 " + lines.length + "문장 · 독백 " + (r.monoDone ? "완료" : "전") + " · 따라 말하기 " + shadowN + "/" + lines.length + " · 꼬리 답변 " + ansN + "/3" });
    var save1 = el("section", { class: "rd-card rd-save-card", id: "rdSaveCard" }, [
      statusEl,
      el("button", { class: "rd-btn rd-btn-green rd-btn-wide", type: "button", id: "rdSaveStory", on: { click: doSaveStory } }, ["💾 내 스토리 저장"]),
      RD.savedMsg ? el("p", { class: "rd-msg is-good", id: "rdSaveMsg", text: RD.savedMsg }) : el("p", { class: "rd-msg", id: "rdSaveMsg", text: "" })
    ]);
    wrap.appendChild(save1);
    RD.liveUi = { steps: stepNodes, ansCount: ansCountEl, status: statusEl, countNode: countNode };
    return wrap;
  }

  function liveRefresh(topicId) {
    if (!RD.liveUi || RD.view !== "studio") return;
    var r = rec(topicId, true);
    var lines = draftSentences(r.draft);
    var sh = shadowCount(r, lines);
    var an = answersCount(r);
    if (RD.liveUi.ansCount) RD.liveUi.ansCount.textContent = "꼬리 질문 답변 " + an + " / 3";
    if (RD.liveUi.countNode) RD.liveUi.countNode.textContent = lines.length + "문장 · 3~5문장 목표";
    if (RD.liveUi.status) RD.liveUi.status.textContent = "초안 " + lines.length + "문장 · 독백 " + (r.monoDone ? "완료" : "전") + " · 따라 말하기 " + sh + "/" + lines.length + " · 꼬리 답변 " + an + "/3";
    var on = [lines.length > 0, !!r.monoDone, lines.length > 0 && sh >= lines.length, an >= 3];
    for (var i = 0; i < 4; i++) {
      var node = RD.liveUi.steps && RD.liveUi.steps[i];
      if (node) node.className = "rd-step rd-step-" + (i + 1) + (on[i] ? " is-on" : "");
    }
  }

  function addHintKeyword(h) {
    var r = rec(RD.topicId, true);
    var kws = parseKeywords(r.keywords);
    if (kws.indexOf(h) < 0 && kws.length < 5) kws.push(h);
    r.keywords = kws.join(", ");
    save();
    RD.msg = "";
    paint();
  }
  function doBuild() {
    var r = rec(RD.topicId, true);
    var kws = parseKeywords(r.keywords);
    if (!kws.length) {
      RD.msg = "키워드를 하나 이상 입력해 주세요. (쉼표로 구분)";
      RD.savedMsg = "";
      paint();
      return;
    }
    var lines = buildDraft(RD.topicId, kws);
    r.draft = lines.join("\n");
    r.at = todayKey();
    save();
    RD.msg = lines.length + "문장 초안을 만들었어요. 내 이야기에 맞게 고쳐 보세요.";
    RD.savedMsg = "";
    paint();
  }
  function doExampleFill() {
    var t = topicById(RD.topicId);
    if (!t) return;
    var r = rec(RD.topicId, true);
    r.keywords = t.hints.join(", ");
    save();
    RD.msg = "예시 키워드 5개를 채웠어요. [✨ 초안 만들기]를 눌러 보세요.";
    RD.savedMsg = "";
    paint();
  }
  function toggleShadow(topicId, idx) {
    var r = rec(topicId, true);
    var key = String(idx);
    if (r.shadow[key]) delete r.shadow[key]; else r.shadow[key] = true;
    r.at = todayKey();
    save();
    paint();
  }
  function saveAnswer(topicId, idx, value) {
    var r = rec(topicId, true);
    r.answers[String(idx)] = str(value).slice(0, 1000);
    r.at = todayKey();
    save();
    liveRefresh(topicId);
  }
  function doSaveStory() {
    var r = rec(RD.topicId, true);
    var lines = draftSentences(r.draft);
    if (!lines.length) {
      RD.savedMsg = "초안을 먼저 만들어 보세요. 키워드를 넣고 [✨ 초안 만들기]를 누르면 돼요.";
      paint();
      return;
    }
    var first = !r.savedAt;
    r.savedAt = todayKey();
    r.at = todayKey();
    save();
    RD.msg = "";
    RD.savedMsg = "✅ 내 스토리에 저장했어요 · " + r.savedAt + (first ? " (+10 XP)" : " (덮어쓰기)");
    if (first) addXp(10);
    paint();
  }

  /* ---------- 내 스토리 ---------- */
  function viewStories() {
    var d = data();
    var savedTopics = TOPICS.filter(function (t) { return d.stories && d.stories[t.id] && d.stories[t.id].savedAt; });
    var wrap = el("div", { class: "rd-view rd-view-stories" });
    wrap.appendChild(headBar("내 스토리 보관함", "저장한 내 이야기를 다시 열어 듣고 고칠 수 있어요.", "rdStoriesBack", "리얼딜 허브", openHub));
    wrap.appendChild(el("p", { class: "rd-count-line", id: "rdStoriesCount", text: savedTopics.length + "편 저장됨" }));
    if (!savedTopics.length) {
      wrap.appendChild(el("p", { class: "rd-empty", id: "rdStoriesEmpty", text: "아직 저장한 스토리가 없어요. [나를 말하는 영어]에서 주제를 골라 첫 이야기를 만들어 보세요." }));
      return wrap;
    }
    var list = el("div", { class: "rd-story-list" });
    savedTopics.forEach(function (t) {
      var s = d.stories[t.id];
      var lines = draftSentences(s.draft);
      var preview = lines.slice(0, 2).join(" ");
      var shN = shadowCount(s, lines);
      var anN = answersCount(s);
      list.appendChild(el("div", { class: "rd-story-card", id: "rdStory-" + t.id }, [
        el("div", { class: "rd-story-head" }, [
          el("span", { class: "rd-story-emoji", text: t.emoji }),
          el("div", { class: "rd-story-copy" }, [
            el("b", { class: "rd-story-title", text: t.title + " · " + t.en }),
            el("span", { class: "rd-story-date", text: "저장 " + s.savedAt })
          ])
        ]),
        el("p", { class: "rd-story-preview", text: preview }),
        el("p", { class: "rd-story-meta", text: "초안 " + lines.length + "문장 · 따라 말하기 " + shN + "/" + lines.length + " · 독백 " + (s.monoDone ? "완료" : "전") + " · 꼬리 답변 " + anN + "/3" }),
        el("div", { class: "rd-btn-row" }, [
          el("button", { class: "rd-btn rd-btn-blue", type: "button", id: "rdStoryOpen-" + t.id, on: { click: function () { openTopic(t.id); } } }, ["✏️ 다시 열기"]),
          el("button", { class: "rd-btn rd-btn-ghost", type: "button", id: "rdStoryDel-" + t.id, on: { click: function () { deleteStory(t.id); } } }, ["🗑 삭제"])
        ])
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }
  function deleteStory(id) {
    var d = data();
    if (d.stories && d.stories[id]) { delete d.stories[id]; save(); }
    if (RD.topicId === id) RD.topicId = null;
    toast("스토리를 삭제했어요");
    paint();
  }

  /* ---------- 로드맵 ---------- */
  function viewRoadmap() {
    var rs = roadStats();
    var nw = nextWeek();
    var wrap = el("div", { class: "rd-view rd-view-roadmap" });
    wrap.appendChild(headBar("Z1 → S1 → S2 12개월 올인원 로드맵", "왕초보 3개월 → 일상 프리토킹 4개월 → 원어민급 시사·고급 4개월 · 44주 · 210강", "rdRoadBack", "리얼딜 허브", openHub));

    wrap.appendChild(el("section", { class: "rd-road-hero", id: "rdRoadHero" }, [
      el("div", { class: "rd-road-hero-head" }, [
        el("span", { class: "rd-road-label", text: "전체 진행률" }),
        el("strong", { class: "rd-road-pct", id: "rdRoadPct", text: rs.pct + "%" })
      ]),
      el("div", { class: "rd-road-bar" }, [el("i", { class: "rd-road-fill", id: "rdRoadFill", style: "width:" + rs.pct + "%" })]),
      el("div", { class: "rd-road-meta" }, [
        el("span", { class: "rd-road-count", id: "rdRoadCount", text: rs.weeksDone + " / " + rs.weeksTotal + "주 완료 · " + rs.lessonsDone + " / " + rs.lessonsTotal + "강" }),
        el("span", { class: "rd-road-next", id: "rdRoadNext", text: nw ? "다음 도전: " + nw.stage.code + " " + nw.week + "주차" : "🎉 12개월 로드맵 완주!" })
      ])
    ]));

    ROADMAP.forEach(function (sg) {
      var stg = rs.stages[sg.id];
      var rm = roadState()[sg.id] || {};
      var card = el("section", { class: "rd-stage rd-tint-" + sg.tint, id: "rdStage-" + sg.id, "data-stage": sg.id });
      card.appendChild(el("div", { class: "rd-stage-head" }, [
        el("span", { class: "rd-stage-emoji", text: sg.emoji }),
        el("div", { class: "rd-stage-copy" }, [
          el("div", { class: "rd-stage-crumbs" }, [
            el("span", { class: "rd-stage-code", text: sg.code }),
            el("b", { class: "rd-stage-title", text: sg.title })
          ]),
          el("span", { class: "rd-stage-ko", text: sg.ko }),
          el("span", { class: "rd-stage-meta", id: "rdStageMeta-" + sg.id, text: sg.months + "개월 · " + sg.weeks + "주 · " + sg.lessons + "강" })
        ]),
        el("div", { class: "rd-stage-pctbox" }, [
          el("strong", { id: "rdStagePct-" + sg.id, text: stg.pct + "%" }),
          el("span", { id: "rdStageCount-" + sg.id, text: stg.done + " / " + sg.weeks + "주" })
        ])
      ]));
      card.appendChild(el("p", { class: "rd-stage-desc", text: sg.desc }));
      card.appendChild(el("div", { class: "rd-stage-bar" }, [el("i", { class: "rd-stage-fill", id: "rdStageFill-" + sg.id, style: "width:" + stg.pct + "%" })]));

      var wgrid = el("div", { class: "rd-week-grid" });
      var isNextStage = nw && nw.stage.id === sg.id;
      for (var w = 1; w <= sg.weeks; w++) {
        var done = !!rm[String(w)];
        var isReview = sg.reviews.indexOf(w) >= 0;
        var isNext = isNextStage && nw.week === w;
        wgrid.appendChild(el("button", {
          class: "rd-week" + (done ? " is-done" : "") + (isReview ? " is-review" : "") + (isNext ? " is-next" : ""),
          type: "button", id: "rdWeek-" + sg.id + "-" + w,
          "aria-pressed": done ? "true" : "false",
          "aria-label": sg.code + " " + w + "주차" + (isReview ? " (복습)" : "") + (done ? " 완료" : ""),
          on: { click: function (sgId, wk) { return function () { toggleWeek(sgId, wk); }; }(sg.id, w) }
        }, [
          el("span", { class: "rd-week-n", text: w + "주" }),
          el("span", { class: "rd-week-l", text: (sg.weekly[w - 1] || 0) + "강" }),
          isReview ? el("span", { class: "rd-review-mark", text: "🔁 복습" }) : el("span", { class: "rd-week-state", text: done ? "✓" : "" })
        ]));
      }
      card.appendChild(wgrid);
      card.appendChild(el("div", { class: "rd-stage-foot" }, [
        el("span", { class: "rd-stage-lessons", id: "rdStageLessons-" + sg.id, text: "완료 강의 " + stg.lessonsDone + " / " + stg.lessonsTotal + "강 · 복습 주차 " + sg.reviews.length + "개" }),
        el("button", { class: "rd-reset-btn", type: "button", id: "rdStageReset-" + sg.id, on: { click: function (id) { return function () { resetStage(id); }; }(sg.id) } }, ["단계 체크 초기화"])
      ]));
      wrap.appendChild(card);
    });

    wrap.appendChild(el("div", { class: "rd-road-actions" }, [
      el("button", { class: "rd-btn rd-btn-green rd-btn-wide", type: "button", id: "rdRoadPrint", on: { click: openPrint } }, ["🖨️ A4 나의 학습 로드맵 인쇄"]),
      el("p", { class: "rd-foot-note", text: "주차를 누르면 완료 체크가 저장돼요. 🔁 복습 주차는 4주마다 들어갑니다. (A4는 세로 1장)" })
    ]));
    return wrap;
  }
  function toggleWeek(stageId, w) {
    var st = store();
    var on;
    if (st && st.toggleWeek) on = st.toggleWeek(stageId, w);
    else {
      var rm = roadState();
      if (!rm[stageId]) rm[stageId] = {};
      on = !rm[stageId][String(w)];
      if (on) rm[stageId][String(w)] = todayKey(); else delete rm[stageId][String(w)];
      save();
    }
    toast(on ? "완료! " + w + "주차를 체크했어요" : w + "주차 체크를 해제했어요");
    paint();
  }
  function resetStage(stageId) {
    var st = store();
    if (st && st.resetStage) st.resetStage(stageId);
    else { roadState()[stageId] = {}; save(); }
    toast("단계 체크를 초기화했어요");
    paint();
  }

  /* ---------- A4 나의 학습 로드맵 인쇄 뷰 ---------- */
  function printPaper() {
    var rs = roadStats();
    var nw = nextWeek();
    var paper = el("div", { class: "rd-paper", id: "rdPaper" });
    paper.appendChild(el("div", { class: "rd-p-head" }, [
      el("div", { class: "rd-p-brand", text: "킹링고 · 리얼딜 클라쓰 팩 · v33" }),
      el("h1", { class: "rd-p-title", id: "rdPaperTitle", text: "나의 12개월 학습 로드맵 — Z1 → S1 → S2" }),
      el("div", { class: "rd-p-meta" }, [
        el("span", { text: "이름: 킹" }),
        el("span", { text: "기준일: " + todayKey() }),
        el("span", { id: "rdPaperSummary", text: "전체 진행률 " + rs.pct + "% · " + rs.weeksDone + " / " + rs.weeksTotal + "주 · " + rs.lessonsDone + " / " + rs.lessonsTotal + "강" })
      ])
    ]));
    paper.appendChild(el("p", { class: "rd-p-next", id: "rdPaperNext", text: nw ? "다음 도전: " + nw.stage.code + " · " + nw.stage.title + " " + nw.week + "주차" : "12개월 로드맵 완주! 🎉" }));

    ROADMAP.forEach(function (sg) {
      var stg = rs.stages[sg.id];
      var rm = roadState()[sg.id] || {};
      var box = el("section", { class: "rd-p-stage", id: "rdPStage-" + sg.id });
      box.appendChild(el("div", { class: "rd-p-stage-head" }, [
        el("b", { text: sg.code + " · " + sg.title }),
        el("span", { text: " — " + sg.ko + " · " + sg.weeks + "주 · " + sg.lessons + "강 · 완료 " + stg.done + " / " + sg.weeks + "주 (" + stg.pct + "%)" })
      ]));
      var weeks = el("div", { class: "rd-p-weeks" });
      for (var w = 1; w <= sg.weeks; w++) {
        var done = !!rm[String(w)];
        var isReview = sg.reviews.indexOf(w) >= 0;
        weeks.appendChild(el("div", {
          class: "rd-p-week" + (done ? " is-done" : "") + (isReview ? " is-review" : ""),
          id: "rdPWeek-" + sg.id + "-" + w
        }, [
          el("span", { class: "rd-p-wn", text: w + "주" }),
          el("span", { class: "rd-p-wl", text: (sg.weekly[w - 1] || 0) + "강" + (isReview ? " 🔁" : "") }),
          el("span", { class: "rd-p-wc", text: done ? "✓" : "□" })
        ]));
      }
      box.appendChild(weeks);
      box.appendChild(el("p", { class: "rd-p-goalline", text: "이번 달 나의 목표: ________________________________________________" }));
      paper.appendChild(box);
    });

    paper.appendChild(el("div", { class: "rd-p-notes" }, [
      el("b", { text: "나를 말하는 영어 — 내 스토리 요약" }),
      el("p", { text: "1. 가장 자신 있는 주제: ____________  2. 다음에 말해 볼 주제: ____________  3. 12개월 뒤 나의 모습: ____________" })
    ]));
    paper.appendChild(el("p", { class: "rd-p-foot", text: "킹링고 king-language-app · 리얼딜 클라쓰 Z1 → S1 → S2 12개월 올인원 로드맵 — 주차마다 □에 직접 체크해 보세요." }));
    return paper;
  }

  function viewPrint() {
    var wrap = el("div", { class: "rd-view rd-print" });
    wrap.appendChild(el("div", { class: "rd-print-nav no-print" }, [
      el("button", { class: "rd-nav-btn", type: "button", id: "rdPrintBack", on: { click: function () { if (RD.deps && RD.deps.backFromPrint) RD.deps.backFromPrint(); } } }, ["‹ 로드맵으로 돌아가기"]),
      el("button", { class: "rd-nav-btn rd-nav-primary", type: "button", id: "rdPrintDo", on: { click: function () { if (global.print) { try { global.print(); } catch (e) { /* noop */ } } } } }, ["🖨️ 인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(printPaper());
    return wrap;
  }
  function paintPrint() {
    if (!RD.printRoot) return;
    clearNode(RD.printRoot);
    RD.printRoot.appendChild(viewPrint());
  }

  /* ---------- 공개 API ---------- */
  function mount(container, deps) {
    if (deps) RD.deps = deps;
    RD.root = container;
    paint();
  }
  function mountPrint(container, deps) {
    if (deps) RD.deps = deps;
    RD.printRoot = container;
    paintPrint();
  }
  function reset() {
    clearTimerHandle(); stopAudio();
    RD.view = "hub"; RD.topicId = null; RD.showSample = false; RD.msg = ""; RD.savedMsg = "";
    RD.timer = { running: false, remaining: MONO_TOTAL, startAt: 0, handle: null, finished: false };
    RD.timerUi = null;
    RD.liveUi = null;
    if (RD.root) paint();
    if (RD.printRoot) paintPrint();
  }
  function debug() {
    return {
      view: RD.view, topicId: RD.topicId, showSample: !!RD.showSample,
      msg: RD.msg || "", savedMsg: RD.savedMsg || "",
      timer: { running: RD.timer.running, remaining: RD.timer.remaining, finished: RD.timer.finished },
      stats: stats()
    };
  }

  global.KING_REALDEAL33 = {
    TOPICS: TOPICS, ROADMAP: ROADMAP, MONO_TOTAL: MONO_TOTAL,
    topicById: topicById, roadById: roadById,
    parseKeywords: parseKeywords, buildDraft: buildDraft, draftSentences: draftSentences,
    templatePreview: templatePreview,
    ROAD_WEEKS_TOTAL: ROAD_WEEKS_TOTAL, ROAD_LESSONS_TOTAL: ROAD_LESSONS_TOTAL
  };
  global.KingRealDeal33 = {
    mount: mount, mountPrint: mountPrint, reset: reset, debug: debug, stats: stats,
    openHub: openHub, openTopics: openTopics, openTopic: openTopic, openStories: openStories, openRoadmap: openRoadmap,
    advanceTimer: advanceTimer, stopAudio: stopAudio, roadStats: roadStats
  };
})(typeof window !== "undefined" ? window : globalThis);
