/* 킹링고 — v32 April α 팩 (CTP 창의 프로젝트 · 합성 파닉스 블렌딩 · 청크 문장 쓰기 & 노트테이킹)
 *  1) 🎨 CTP (Creative Thinking Project) 창의 프로젝트 스튜디오
 *     융합 주제 6개(기후변화·재생에너지·디지털 펫·미래 발명·우주 탐사·미래 교실).
 *     3단계 워크플로: ① 사고도구(베스트 초이스 점수표 / 마인드맵)로 아이디어 짜기 →
 *     ② 대본·뉴스·포스터·CF 예시 템플릿으로 초안 작성 → ③ 1분 발표 체크리스트 + A4 프로젝트 시트 인쇄.
 *  2) 🔤 합성 파닉스(Synthetic Phonics) 블렌딩 드릴
 *     44음소(자음 21 · 단모음 5 · 장모음 5 · 이중자음 8 · 이중자모 5)를 하나씩 듣고,
 *     c + a + t → cat 처럼 합쳐 읽는 블렌딩 연습 + 처음 보는 단어 맞추기 퀴즈(TTS).
 *  3) 🧩 청크(Chunk) 문장 쓰기 & 노트테이킹
 *     미국 공교육 K~6 난이도 6단계 배지(Spring~Junior Master)에 맞춘 청크 조립 영작 드릴 18문장.
 *     과학·사회·역사 융합 지식 미니 강의 7편을 TTS로 듣고 핵심 키워드 메모 + 3줄 요약 → 모범 요약 비교 + A4 인쇄.
 * 데이터·채점 로직(KING_APRIL32)과 화면(KingApril32)으로 나뉘고, 오프라인에서도 동작합니다.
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
    var h = 2166136261, t = String(s || "");
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function shuffleWith(list, seed) {
    var arr = list.slice(), s = (seed >>> 0) || 1;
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
   * 1) CTP 창의 프로젝트
   * ============================================================ */
  var CTP_TOPICS = [
    {
      id: "climate", emoji: "🌍", title: "기후변화", tint: "green",
      question: "지구가 점점 뜨거워지고 있어요. 우리 동네를 시원하고 안전하게 지킬 방법은 무엇일까요?",
      keywords: ["폭염", "탄소", "나무 심기", "쿨링 로드", "절전", "그린 스쿨"]
    },
    {
      id: "energy", emoji: "⚡", title: "재생에너지", tint: "amber",
      question: "햇빛·바람·물로 전기를 만드는 방법을 새롭게 상상해 볼까요?",
      keywords: ["태양광", "풍력", "수소", "에너지 절약", "발전소", "배터리"]
    },
    {
      id: "digitalpet", emoji: "🐾", title: "디지털 펫", tint: "purple",
      question: "함께 자라고 감정을 나누는 가상 반려동물을 설계한다면 어떤 모습일까요?",
      keywords: ["감정", "돌봄", "AI", "성장", "놀이", "책임"]
    },
    {
      id: "invention", emoji: "💡", title: "미래 발명", tint: "blue",
      question: "10년 뒤 우리 집에 꼭 있었으면 하는 발명품은 무엇인가요?",
      keywords: ["로봇", "자동화", "친환경", "편리함", "안전", "재활용"]
    },
    {
      id: "space", emoji: "🚀", title: "우주 탐사", tint: "rose",
      question: "사람이 화성에 오래 살려면 무엇이 필요할까요?",
      keywords: ["산소", "물", "온실", "태양전지", "로켓", "식량"]
    },
    {
      id: "classroom", emoji: "🏫", title: "미래 교실", tint: "orange",
      question: "로봇 선생님이 있다면 수업은 어떻게 바뀔까요?",
      keywords: ["AI 튜터", "맞춤 학습", "협동", "질문", "놀이", "기술"]
    }
  ];
  var CTP_FORMATS = [
    {
      id: "script", emoji: "🎭", label: "대본",
      tpl: "[장면] 우리 동네 광장, 낮\n[인물] 해나(기자), 준(학생)\n\n해나: 여러분, 오늘은 {topic}에 대해 이야기해 볼까요?\n준: 네! 가장 큰 문제는 _____라고 생각해요.\n해나: 그렇다면 해결 방법은 _____일 거예요.\n준: 오늘부터 우리가 할 수 있는 일은 _____입니다.\n해나: 함께 실천해요!"
    },
    {
      id: "news", emoji: "📰", label: "뉴스",
      tpl: "[뉴스 제목] {topic}: 우리가 바꿀 수 있는 내일\n[리포트] 안녕하세요, ○○뉴스 기자입니다.\n[첫 문장] 최근 {topic}이(가) 큰 화제입니다.\n[근거] 전문가들은 _____라고 말합니다.\n[마무리] 시민들의 작은 실천이 _____을(를) 만들 것입니다."
    },
    {
      id: "poster", emoji: "🖼", label: "포스터",
      tpl: "[포스터 제목] {topic} — 지금 시작해요!\n[한 줄 슬로건] _____\n[핵심 그림] _____\n[꼭 기억할 3가지] 1) _____  2) _____  3) _____\n[함께해요] 우리 동네 ○○에서 ○○에 만나요!"
    },
    {
      id: "cf", emoji: "📺", label: "CF",
      tpl: "[30초 CF 콘셉트] {topic}\n[장면 1 · 0~10초] _____\n[장면 2 · 10~20초] _____\n[장면 3 · 20~30초] _____\n[내레이션] \"지금, 당신의 한 가지 행동이 _____을(를) 바꿉니다.\"\n[로고 멘트] 함께해요, {topic}!"
    }
  ];
  var CTP_CHECKLIST = [
    "① 인사하며 주제를 소개했어요",
    "② 왜 중요한지 근거 1을 말했어요",
    "③ 근거 2를 예시와 함께 말했어요",
    "④ 우리의 아이디어를 한 문장으로 정리했어요",
    "⑤ 1분 안에 끝냈어요",
    "⑥ 마무리 인사와 질문을 받았어요"
  ];
  var CTP_IDEAS_DEFAULT = 4;
  var CTP_BRANCHES_DEFAULT = 4;

  function ctpTopic(id) {
    for (var i = 0; i < CTP_TOPICS.length; i++) if (CTP_TOPICS[i].id === id) return CTP_TOPICS[i];
    return null;
  }
  function ctpFormat(id) {
    for (var i = 0; i < CTP_FORMATS.length; i++) if (CTP_FORMATS[i].id === id) return CTP_FORMATS[i];
    return CTP_FORMATS[0];
  }
  function blankCtp() {
    var ideas = [];
    for (var i = 0; i < CTP_IDEAS_DEFAULT; i++) ideas.push({ text: "", c: 3, f: 3, e: 3 });
    var branches = [];
    for (var j = 0; j < CTP_BRANCHES_DEFAULT; j++) branches.push("");
    var checklist = [];
    for (var k = 0; k < CTP_CHECKLIST.length; k++) checklist.push(false);
    return { tool: "choice", ideas: ideas, branches: branches, format: "script", title: "", body: "", checklist: checklist, updatedAt: null };
  }
  function ctpStateFor(id) {
    var store = global.KingStore && global.KingStore.april32 ? global.KingStore.april32 : null;
    if (!store) return blankCtp();
    var data = store.get();
    if (!data.ctp || typeof data.ctp.topics !== "object") data.ctp = { last: null, topics: {} };
    if (!data.ctp.topics[id]) data.ctp.topics[id] = blankCtp();
    return data.ctp.topics[id];
  }
  function ideaScore(it) { return (Number(it.c) || 0) + (Number(it.f) || 0) + (Number(it.e) || 0); }
  function bestIdeaIndex(topic) {
    var best = -1, bestScore = -1;
    (topic.ideas || []).forEach(function (it, i) {
      if (!str(it.text).trim()) return;
      var sc = ideaScore(it);
      if (sc > bestScore) { bestScore = sc; best = i; }
    });
    return best;
  }
  function ctpStepDone(topic, step) {
    if (step === 1) {
      return (topic.ideas || []).some(function (it) { return str(it.text).trim(); }) ||
        (topic.branches || []).some(function (b) { return str(b).trim(); });
    }
    if (step === 2) return !!(str(topic.title).trim() || str(topic.body).trim());
    return (topic.checklist || []).some(function (v) { return !!v; });
  }
  function ctpDoneCount() {
    var store = global.KingStore && global.KingStore.april32 ? global.KingStore.april32 : null;
    if (!store) return 0;
    var data = store.get();
    var topics = (data.ctp && data.ctp.topics) || {};
    var n = 0;
    CTP_TOPICS.forEach(function (t) {
      var s = topics[t.id];
      if (s && ctpStepDone(s, 3)) n += 1;
    });
    return n;
  }

  /* ============================================================
   * 2) 합성 파닉스 — 44음소 + 블렌딩 단어 + 퀴즈
   * ============================================================ */
  var PHONEMES = [
    /* 자음 21 */
    { id: "b", g: "b", ipa: "/b/", ex: "ball", ko: "공", emoji: "⚽", kind: "자음" },
    { id: "c", g: "c", ipa: "/k/", ex: "cat", ko: "고양이", emoji: "🐱", kind: "자음" },
    { id: "d", g: "d", ipa: "/d/", ex: "dog", ko: "강아지", emoji: "🐶", kind: "자음" },
    { id: "f", g: "f", ipa: "/f/", ex: "fish", ko: "물고기", emoji: "🐟", kind: "자음" },
    { id: "g", g: "g", ipa: "/ɡ/", ex: "goat", ko: "염소", emoji: "🐐", kind: "자음" },
    { id: "h", g: "h", ipa: "/h/", ex: "hat", ko: "모자", emoji: "👒", kind: "자음" },
    { id: "j", g: "j", ipa: "/dʒ/", ex: "jam", ko: "잼", emoji: "🍓", kind: "자음" },
    { id: "k", g: "k", ipa: "/k/", ex: "kite", ko: "연", emoji: "🪁", kind: "자음" },
    { id: "l", g: "l", ipa: "/l/", ex: "lion", ko: "사자", emoji: "🦁", kind: "자음" },
    { id: "m", g: "m", ipa: "/m/", ex: "moon", ko: "달", emoji: "🌙", kind: "자음" },
    { id: "n", g: "n", ipa: "/n/", ex: "nest", ko: "둥지", emoji: "🪺", kind: "자음" },
    { id: "p", g: "p", ipa: "/p/", ex: "pen", ko: "펜", emoji: "🖊", kind: "자음" },
    { id: "q", g: "q", ipa: "/kw/", ex: "queen", ko: "여왕", emoji: "👑", kind: "자음" },
    { id: "r", g: "r", ipa: "/r/", ex: "rain", ko: "비", emoji: "🌧", kind: "자음" },
    { id: "s", g: "s", ipa: "/s/", ex: "sun", ko: "해", emoji: "☀️", kind: "자음" },
    { id: "t", g: "t", ipa: "/t/", ex: "top", ko: "꼭대기", emoji: "🔝", kind: "자음" },
    { id: "v", g: "v", ipa: "/v/", ex: "van", ko: "밴", emoji: "🚐", kind: "자음" },
    { id: "w", g: "w", ipa: "/w/", ex: "water", ko: "물", emoji: "💧", kind: "자음" },
    { id: "x", g: "x", ipa: "/ks/", ex: "box", ko: "상자", emoji: "📦", kind: "자음" },
    { id: "y", g: "y", ipa: "/j/", ex: "yellow", ko: "노란색", emoji: "💛", kind: "자음" },
    { id: "z", g: "z", ipa: "/z/", ex: "zebra", ko: "얼룩말", emoji: "🦓", kind: "자음" },
    /* 단모음 5 */
    { id: "a", g: "a", ipa: "/æ/", ex: "apple", ko: "사과", emoji: "🍎", kind: "단모음" },
    { id: "e", g: "e", ipa: "/e/", ex: "egg", ko: "달걀", emoji: "🥚", kind: "단모음" },
    { id: "i", g: "i", ipa: "/ɪ/", ex: "igloo", ko: "이글루", emoji: "🧊", kind: "단모음" },
    { id: "o", g: "o", ipa: "/ɒ/", ex: "octopus", ko: "문어", emoji: "🐙", kind: "단모음" },
    { id: "u", g: "u", ipa: "/ʌ/", ex: "umbrella", ko: "우산", emoji: "☂️", kind: "단모음" },
    /* 장모음 5 (magic e) */
    { id: "a_e", g: "a_e", ipa: "/eɪ/", ex: "cake", ko: "케이크", emoji: "🎂", kind: "장모음" },
    { id: "e_e", g: "e_e", ipa: "/iː/", ex: "these", ko: "이것들", emoji: "👉", kind: "장모음" },
    { id: "i_e", g: "i_e", ipa: "/aɪ/", ex: "bike", ko: "자전거", emoji: "🚲", kind: "장모음" },
    { id: "o_e", g: "o_e", ipa: "/oʊ/", ex: "bone", ko: "뼈", emoji: "🦴", kind: "장모음" },
    { id: "u_e", g: "u_e", ipa: "/juː/", ex: "cute", ko: "귀여운", emoji: "😊", kind: "장모음" },
    /* 이중자음 8 */
    { id: "sh", g: "sh", ipa: "/ʃ/", ex: "ship", ko: "배", emoji: "🚢", kind: "이중자음" },
    { id: "ch", g: "ch", ipa: "/tʃ/", ex: "chair", ko: "의자", emoji: "🪑", kind: "이중자음" },
    { id: "th", g: "th", ipa: "/θ/", ex: "thumb", ko: "엄지", emoji: "👍", kind: "이중자음" },
    { id: "wh", g: "wh", ipa: "/w/", ex: "whale", ko: "고래", emoji: "🐋", kind: "이중자음" },
    { id: "ph", g: "ph", ipa: "/f/", ex: "phone", ko: "전화기", emoji: "📱", kind: "이중자음" },
    { id: "ck", g: "ck", ipa: "/k/", ex: "duck", ko: "오리", emoji: "🦆", kind: "이중자음" },
    { id: "ng", g: "ng", ipa: "/ŋ/", ex: "ring", ko: "반지", emoji: "💍", kind: "이중자음" },
    { id: "qu", g: "qu", ipa: "/kw/", ex: "queen", ko: "여왕", emoji: "👑", kind: "이중자음" },
    /* 이중자모 5 */
    { id: "bl", g: "bl", ipa: "/bl/", ex: "blocks", ko: "블록", emoji: "🧱", kind: "이중자모" },
    { id: "cl", g: "cl", ipa: "/kl/", ex: "clock", ko: "시계", emoji: "⏰", kind: "이중자모" },
    { id: "fl", g: "fl", ipa: "/fl/", ex: "flag", ko: "깃발", emoji: "🚩", kind: "이중자모" },
    { id: "gr", g: "gr", ipa: "/ɡr/", ex: "grass", ko: "풀", emoji: "🌱", kind: "이중자모" },
    { id: "st", g: "st", ipa: "/st/", ex: "star", ko: "별", emoji: "⭐", kind: "이중자모" }
  ];
  var PHONICS_WORDS = [
    { word: "cat", ko: "고양이", emoji: "🐱", parts: ["c", "a", "t"] },
    { word: "map", ko: "지도", emoji: "🗺", parts: ["m", "a", "p"] },
    { word: "sun", ko: "해", emoji: "☀️", parts: ["s", "u", "n"] },
    { word: "bed", ko: "침대", emoji: "🛏", parts: ["b", "e", "d"] },
    { word: "fish", ko: "물고기", emoji: "🐟", parts: ["f", "i", "sh"] },
    { word: "ship", ko: "배", emoji: "🚢", parts: ["sh", "i", "p"] },
    { word: "cake", ko: "케이크", emoji: "🎂", parts: ["c", "a_e", "k"] },
    { word: "bike", ko: "자전거", emoji: "🚲", parts: ["b", "i_e", "k"] },
    { word: "bone", ko: "뼈", emoji: "🦴", parts: ["b", "o_e", "n"] },
    { word: "cute", ko: "귀여운", emoji: "😊", parts: ["c", "u_e", "t"] },
    { word: "duck", ko: "오리", emoji: "🦆", parts: ["d", "u", "ck"] },
    { word: "ring", ko: "반지", emoji: "💍", parts: ["r", "i", "ng"] },
    { word: "clock", ko: "시계", emoji: "⏰", parts: ["cl", "o", "ck"] },
    { word: "star", ko: "별", emoji: "⭐", parts: ["st", "a", "r"] },
    { word: "phone", ko: "전화기", emoji: "📱", parts: ["ph", "o_e", "n"] },
    { word: "whale", ko: "고래", emoji: "🐋", parts: ["wh", "a_e", "l"] },
    { word: "flag", ko: "깃발", emoji: "🚩", parts: ["fl", "a", "g"] },
    { word: "grass", ko: "풀", emoji: "🌱", parts: ["gr", "a", "s"] }
  ];
  function phonemeById(id) {
    for (var i = 0; i < PHONEMES.length; i++) if (PHONEMES[i].id === id) return PHONEMES[i];
    return null;
  }
  function phonicsWordParts(word) {
    return (word.parts || []).map(function (pid) { return phonemeById(pid) || { g: pid, ex: word.word, ipa: "" }; });
  }
  function phonicsFormula(word) {
    return word.parts.map(function (pid) { var p = phonemeById(pid); return p ? p.g : pid; }).join(" + ") + " → " + word.word;
  }
  function phonicsQuizOptions(idx) {
    var w = PHONICS_WORDS[idx % PHONICS_WORDS.length];
    var others = PHONICS_WORDS.filter(function (x) { return x.word !== w.word; }).map(function (x) { return x.word; });
    var picks = shuffleWith(others, hashSeed("phquiz-" + idx)).slice(0, 3);
    var opts = shuffleWith([w.word].concat(picks), hashSeed("phquiz-opt-" + idx));
    return { word: w, options: opts, answer: opts.indexOf(w.word) };
  }

  /* ============================================================
   * 3-a) 청크 문장 쓰기 — 6단계 × 3문장
   * ============================================================ */
  var CHUNK_LEVELS = [
    { id: "spring", emoji: "🌱", label: "Spring", ko: "봄 · 시작", desc: "K~1학년 · 짧은 기본 문장" },
    { id: "summer", emoji: "☀️", label: "Summer", ko: "여름 · 성장", desc: "2~3학년 · 조동사·목적어" },
    { id: "fall", emoji: "🍂", label: "Fall", ko: "가을 · 심화", desc: "3~4학년 · there is·의무·과거" },
    { id: "winter", emoji: "❄️", label: "Winter", ko: "겨울 · 완성", desc: "4~5학년 · 조건·관계대명사" },
    { id: "junior", emoji: "🎓", label: "Junior", ko: "주니어 · 도전", desc: "5~6학년 · 양보·목적·간접화법" },
    { id: "junior-master", emoji: "🏆", label: "Junior Master", ko: "주니어 마스터", desc: "6학년+ · 상관접속·가정법" }
  ];
  var CHUNK_DRILLS = [
    /* spring */
    { id: "sp1", level: "spring", ko: "나는 강아지와 노는 것을 좋아해요.", chunks: ["I like", "to play", "with my dog."] },
    { id: "sp2", level: "spring", ko: "그녀는 책을 읽고 있어요.", chunks: ["She is", "reading", "a book."] },
    { id: "sp3", level: "spring", ko: "우리는 매일 아침 학교에 가요.", chunks: ["We go", "to school", "every morning."] },
    /* summer */
    { id: "su1", level: "summer", ko: "내 남동생은 자전거를 탈 수 있어요.", chunks: ["My brother", "can ride", "a bicycle."] },
    { id: "su2", level: "summer", ko: "오늘 날씨는 화창해요.", chunks: ["The weather", "is sunny", "today."] },
    { id: "su3", level: "summer", ko: "나는 과학관에 가고 싶어요.", chunks: ["I want", "to visit", "the science museum."] },
    /* fall */
    { id: "fa1", level: "fall", ko: "정원에는 꽃이 많이 있어요.", chunks: ["There are", "many flowers", "in the garden."] },
    { id: "fa2", level: "fall", ko: "우리는 미래를 위해 물을 아껴야 해요.", chunks: ["We should", "save water", "for the future."] },
    { id: "fa3", level: "fall", ko: "기차는 제시간에 도착했어요.", chunks: ["The train", "arrived", "on time."] },
    /* winter */
    { id: "wi1", level: "winter", ko: "비가 오면 우리는 집에 있을 거예요.", chunks: ["If it rains,", "we will stay", "at home."] },
    { id: "wi2", level: "winter", ko: "내가 빌린 그 책은 아주 흥미로웠어요.", chunks: ["The book", "that I borrowed", "was very interesting."] },
    { id: "wi3", level: "winter", ko: "선생님은 우리에게 신중하게 생각하라고 말했어요.", chunks: ["My teacher", "told us", "to think carefully."] },
    /* junior */
    { id: "ju1", level: "junior", ko: "추웠지만 우리는 등산을 가기로 했어요.", chunks: ["Although it was cold,", "we decided", "to go hiking."] },
    { id: "ju2", level: "junior", ko: "그 도시는 플라스틱 쓰레기를 줄이려고 노력하고 있어요.", chunks: ["The city", "is trying", "to reduce plastic waste."] },
    { id: "ju3", level: "junior", ko: "과학자들은 지구가 따뜻해지고 있다고 믿어요.", chunks: ["Scientists believe", "that the earth", "is getting warmer."] },
    /* junior master */
    { id: "jm1", level: "junior-master", ko: "학생들뿐 아니라 선생님들도 그 프로젝트에 참여했어요.", chunks: ["Not only the students", "but also the teachers", "joined the project."] },
    { id: "jm2", level: "junior-master", ko: "우리가 더 많이 나눌수록 서로에게서 더 많이 배워요.", chunks: ["The more we share,", "the more", "we learn from each other."] },
    { id: "jm3", level: "junior-master", ko: "더 일찍 시작했더라면 우리는 해 지기 전에 끝낼 수 있었을 거예요.", chunks: ["If we had started earlier,", "we could have finished", "before sunset."] }
  ];
  function chunkLevel(id) {
    for (var i = 0; i < CHUNK_LEVELS.length; i++) if (CHUNK_LEVELS[i].id === id) return CHUNK_LEVELS[i];
    return CHUNK_LEVELS[0];
  }
  function chunkDrillsFor(levelId) {
    return CHUNK_DRILLS.filter(function (d) { return d.level === levelId; });
  }
  function chunkDrillById(id) {
    for (var i = 0; i < CHUNK_DRILLS.length; i++) if (CHUNK_DRILLS[i].id === id) return CHUNK_DRILLS[i];
    return null;
  }
  function chunkShuffle(drill) {
    var idx = drill.chunks.map(function (c, i) { return i; });
    var out = shuffleWith(idx, hashSeed("chunk-" + drill.id));
    if (out.length > 1 && out.join(",") === idx.join(",")) { out.push(out.shift()); }
    return out;
  }
  function chunkSentence(drill) { return drill.chunks.join(" "); }

  /* ============================================================
   * 3-b) 노트테이킹 미니 강의 7편
   * ============================================================ */
  var NOTE_DOCS = [
    {
      id: "sky", subject: "과학", emoji: "🔵", title: "하늘이 파란 이유", ko: "Why the Sky Is Blue",
      script: [
        "Sunlight looks white, but it is made of many colors.",
        "When sunlight enters the air, small gas particles scatter the blue light more than the red light.",
        "That is why the sky looks blue to our eyes.",
        "At sunset, the light travels farther, so we see more red and orange."
      ],
      keywords: ["햇빛", "공기 입자", "파란 빛", "산란", "노을"],
      model: [
        "햇빛은 여러 색이 섞인 흰색 빛이다.",
        "공기 입자가 파란 빛을 다른 색보다 더 많이 흩뿌린다.",
        "그래서 낮 하늘은 파랗고, 해 질 녘에는 붉은 빛이 더 눈에 띈다."
      ]
    },
    {
      id: "seed", subject: "과학", emoji: "🌳", title: "씨앗이 숲이 되기까지", ko: "How Seeds Become Forests",
      script: [
        "A tiny seed holds the beginning of a tall tree.",
        "It needs water, air, and sunlight to wake up and grow.",
        "First a root pushes down into the soil, and then a green shoot reaches up toward the light.",
        "Over many years, the young tree makes new seeds, and the forest grows."
      ],
      keywords: ["씨앗", "뿌리", "햇빛", "새싹", "숲"],
      model: [
        "작은 씨앗은 물·공기·햇빛을 만나 싹이 튼다.",
        "먼저 뿌리가 흙으로 내려가고, 다음에 새싹이 빛을 향해 자란다.",
        "어린나무가 다시 씨앗을 만들며 숲이 넓어진다."
      ]
    },
    {
      id: "water", subject: "과학", emoji: "💧", title: "물의 순환", ko: "The Water Cycle",
      script: [
        "The sun heats water in oceans and lakes, and the water turns into vapor.",
        "The vapor rises, cools, and forms clouds.",
        "When the clouds become heavy, water falls as rain or snow.",
        "The water then flows back to rivers and oceans, and the cycle begins again."
      ],
      keywords: ["증발", "구름", "비", "강", "순환"],
      model: [
        "해가 바다와 호수의 물을 데우면 수증기가 된다.",
        "수증기가 올라가 식으면 구름이 되고, 비나 눈으로 내린다.",
        "물은 강을 따라 바다로 돌아가며 같은 순환을 반복한다."
      ]
    },
    {
      id: "law", subject: "사회", emoji: "🏛", title: "법이 만들어지는 과정", ko: "How a Bill Becomes a Law",
      script: [
        "A new rule begins as an idea from people or leaders.",
        "The idea is written as a bill and discussed by lawmakers.",
        "They vote on it, and if most agree, the bill passes.",
        "Finally, the head of government signs it, and it becomes a law that everyone must follow."
      ],
      keywords: ["법안", "국회", "토론", "투표", "서명"],
      model: [
        "새 규칙은 사람들의 아이디어에서 시작된다.",
        "법안을 토론하고 투표해 다수가 동의하면 통과된다.",
        "최종 서명을 거치면 모두가 지켜야 할 법이 된다."
      ]
    },
    {
      id: "compass", subject: "사회", emoji: "🧭", title: "지도와 나침반의 네 방향", ko: "Maps and Four Directions",
      script: [
        "Long ago, sailors used the sun and stars to find their way.",
        "Later, people learned that a magnetic stone always points north and south.",
        "A compass uses this stone to show direction.",
        "With a compass and a map, travelers can find four directions: north, south, east, and west."
      ],
      keywords: ["나침반", "자석", "북쪽", "지도", "방향"],
      model: [
        "옛 선원들은 해와 별로 길을 찾았다.",
        "자석이 북쪽과 남쪽을 가리키는 성질로 나침반이 만들어졌다.",
        "지도와 나침반을 함께 쓰면 동·서·남·북을 알 수 있다."
      ]
    },
    {
      id: "printing", subject: "역사", emoji: "📜", title: "인쇄술이 바꾼 세상", ko: "The Printing Press Changes the World",
      script: [
        "Before printing, every book was copied by hand, so books were rare and expensive.",
        "About 600 years ago, a printing press with movable metal letters made copies much faster.",
        "More people could read and share new ideas.",
        "Printing helped science, art, and freedom of thought spread across the world."
      ],
      keywords: ["금속 활자", "인쇄기", "책", "지식", "확산"],
      model: [
        "인쇄술 이전에는 책을 손으로 베껴 써서 책이 귀했다.",
        "금속 활자 인쇄기는 책을 훨씬 빠르게 만들었다.",
        "책을 더 많이 읽게 되면서 새로운 생각이 널리 퍼졌다."
      ]
    },
    {
      id: "moon", subject: "역사", emoji: "🌕", title: "첫 달 착륙", ko: "The First Moon Landing",
      script: [
        "In July 1969, people from many countries watched a spacecraft land on the moon.",
        "Two astronauts stepped onto the dusty surface and collected rocks.",
        "They planted a flag and spoke to people on Earth.",
        "Their journey showed how teamwork and courage can turn a huge dream into reality."
      ],
      keywords: ["우주선", "우주인", "달 표면", "깃발", "1969년"],
      model: [
        "1969년 7월 우주선이 달에 착륙했다.",
        "두 우주인이 달 표면을 걸으며 돌을 모으고 깃발을 꽂았다.",
        "그 여정은 팀워크와 용기가 큰 꿈을 현실로 만든다는 것을 보여 주었다."
      ]
    }
  ];
  function noteDoc(id) {
    for (var i = 0; i < NOTE_DOCS.length; i++) if (NOTE_DOCS[i].id === id) return NOTE_DOCS[i];
    return null;
  }
  function noteStateFor(id) {
    var store = global.KingStore && global.KingStore.april32 ? global.KingStore.april32 : null;
    if (!store) return { keywords: "", lines: ["", "", ""], compared: false, at: null };
    var data = store.get();
    if (!data.notes || typeof data.notes.docs !== "object") data.notes = { docs: {}, done: {} };
    if (!data.notes.docs[id]) data.notes.docs[id] = { keywords: "", lines: ["", "", ""], compared: false, at: null };
    return data.notes.docs[id];
  }

  /* ============================================================
   * 데이터 공개 (KING_APRIL32)
   * ============================================================ */
  global.KING_APRIL32 = {
    CTP_TOPICS: CTP_TOPICS, CTP_FORMATS: CTP_FORMATS, CTP_CHECKLIST: CTP_CHECKLIST,
    PHONEMES: PHONEMES, PHONICS_WORDS: PHONICS_WORDS,
    CHUNK_LEVELS: CHUNK_LEVELS, CHUNK_DRILLS: CHUNK_DRILLS,
    NOTE_DOCS: NOTE_DOCS,
    ctpTopic: ctpTopic, ctpFormat: ctpFormat, blankCtp: blankCtp,
    ideaScore: ideaScore, bestIdeaIndex: bestIdeaIndex, ctpStepDone: ctpStepDone, ctpDoneCount: ctpDoneCount,
    phonemeById: phonemeById, phonicsWordParts: phonicsWordParts, phonicsFormula: phonicsFormula,
    phonicsQuizOptions: phonicsQuizOptions,
    chunkLevel: chunkLevel, chunkDrillsFor: chunkDrillsFor, chunkDrillById: chunkDrillById,
    chunkShuffle: chunkShuffle, chunkSentence: chunkSentence,
    noteDoc: noteDoc
  };

  /* ============================================================
   * 화면 (KingApril32)
   * ============================================================ */
  var AP = {
    deps: null, root: null, printRoot: null, view: "hub", printMode: "ctp",
    ctp: { topicId: null },
    pho: { tab: "blend", phoneme: null, wordIdx: 0, quizIdx: 0, quizPicked: null, feed: "", msg: "", quizStreak: 0, quizBest: 0 },
    ch: { level: "spring", idx: 0, placed: [], solved: false, msg: "" },
    note: { id: null, keywords: "", lines: ["", "", ""], compared: false, msg: "" }
  };

  function S() { return global.KingStore; }
  function aStore() { return S() && S().april32 ? S().april32 : null; }
  function aData() {
    var st = aStore();
    if (!st) return null;
    return st.get();
  }
  function aSave() { var st = aStore(); if (st && st.save) st.save(); }
  function storeName() { return aStore(); }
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
  function toast(msg) { if (AP.deps && AP.deps.toast) AP.deps.toast(msg); }
  function addXp(n) { if (AP.deps && AP.deps.addXp) { try { AP.deps.addXp(n); } catch (e) { /* noop */ } } }
  function confetti() { if (AP.deps && AP.deps.confetti) { try { AP.deps.confetti(); } catch (e) { /* noop */ } } }
  function stopAudio() { if (AP.deps && AP.deps.stopSpeak) { try { AP.deps.stopSpeak(); } catch (e) { /* noop */ } } }
  function speak(text, loc, rate) {
    if (AP.deps && AP.deps.speak) {
      try { AP.deps.speak(text, loc || "en-US", rate || 0.95); return; } catch (e) { /* noop */ }
    }
  }
  function scrollTop() {
    try {
      var m = global.document.getElementById ? global.document.getElementById("main") : null;
      if (m) m.scrollTop = 0;
    } catch (e) { /* noop */ }
  }
  function paint() {
    if (!AP.root) return;
    clearNode(AP.root);
    var node;
    if (AP.view === "ctp") node = viewCtp();
    else if (AP.view === "phonics") node = viewPhonics();
    else if (AP.view === "chunks") node = viewChunks();
    else if (AP.view === "notes") node = viewNotes();
    else if (AP.view === "noteDoc") node = viewNoteDoc();
    else { AP.view = "hub"; node = viewHub(); }
    AP.root.appendChild(node);
  }
  function headBar(title, sub, backId, backLabel, backFn) {
    return el("div", { class: "ap-head" }, [
      el("button", { class: "ap-back", type: "button", id: backId, on: { click: backFn } }, ["‹ " + backLabel]),
      el("div", { class: "ap-head-copy" }, [
        el("h2", { class: "ap-head-title", text: title }),
        sub ? el("p", { class: "ap-head-sub", text: sub }) : null
      ])
    ]);
  }

  /* ---------- 허브 ---------- */
  function openHub() { stopAudio(); AP.view = "hub"; paint(); scrollTop(); }
  function openCtp() { stopAudio(); AP.view = "ctp"; if (!AP.ctp.topicId) { var d = aData(); if (d && d.ctp && d.ctp.last) AP.ctp.topicId = d.ctp.last; } paint(); scrollTop(); }
  function openPhonics() { stopAudio(); AP.view = "phonics"; AP.pho.msg = ""; paint(); scrollTop(); }
  function openChunks() { stopAudio(); AP.view = "chunks"; paint(); scrollTop(); }
  function openNotes() { stopAudio(); AP.view = "notes"; paint(); scrollTop(); }
  function goHubView() { openHub(); if (AP.deps && AP.deps.goHub) AP.deps.goHub(); }

  function stats() {
    var d = aData();
    var wb = { ctpDone: ctpDoneCount(), phoHeard: 0, phoBlended: 0, chDone: 0, notesDone: 0 };
    if (d) {
      wb.phoHeard = Object.keys((d.phonics && d.phonics.heard) || {}).length;
      wb.phoBlended = Object.keys((d.phonics && d.phonics.blended) || {}).length;
      wb.chDone = Object.keys((d.chunks && d.chunks.done) || {}).length;
      wb.notesDone = Object.keys((d.notes && d.notes.done) || {}).length;
    }
    return wb;
  }

  function viewHub() {
    var st = stats();
    var d = aData();
    var curLevel = chunkLevel((d && d.chunks && d.chunks.level) || "spring");
    var wrap = el("div", { class: "ap-view ap-view-hub" });
    wrap.appendChild(el("section", { class: "ap-hero", id: "apHero" }, [
      el("div", { class: "ap-hero-top" }, [
        el("div", { class: "ap-hero-copy" }, [
          el("p", { class: "ap-hero-kicker", text: "APRIL α PACK · Creative & Phonics" }),
          el("h1", { class: "ap-hero-title", text: "🎨 April α 팩 — 창의 프로젝트·파닉스·노트테이킹" }),
          el("p", { class: "ap-hero-sub", text: "생각을 키우는 CTP, 소리를 합치는 파닉스, 듣고 요약하는 노트테이킹." })
        ]),
        el("button", { class: "ap-home-btn", type: "button", id: "apHeroHome", on: { click: function () { if (AP.deps && AP.deps.goHome) AP.deps.goHome(); } } }, ["오늘로 ›"])
      ]),
      el("div", { class: "ap-hero-stats" }, [
        el("span", { class: "ap-hero-stat", id: "apHeroCtp", text: "CTP " + st.ctpDone + " / " + CTP_TOPICS.length + " 주제" }),
        el("span", { class: "ap-hero-stat", id: "apHeroPho", text: "블렌딩 " + st.phoBlended + " / " + PHONICS_WORDS.length }),
        el("span", { class: "ap-hero-stat", id: "apHeroNotes", text: "노트 " + st.notesDone + " / " + NOTE_DOCS.length })
      ])
    ]));
    var grid = el("div", { class: "ap-hub-grid" });
    grid.appendChild(el("button", { class: "ap-hub-card ap-tint-purple", type: "button", id: "apOpenCtp", on: { click: openCtp } }, [
      el("span", { class: "ap-hub-emoji", text: "🎨" }),
      el("span", { class: "ap-hub-copy" }, [
        el("b", { class: "ap-hub-title", text: "CTP 창의 프로젝트 스튜디오" }),
        el("span", { class: "ap-hub-sub", text: "융합 주제 " + CTP_TOPICS.length + "개 · ① 사고도구 → ② 초안 → ③ 1분 발표" }),
        el("span", { class: "ap-hub-tags" }, [el("i", { text: "베스트 초이스" }), el("i", { text: "마인드맵" }), el("i", { text: "A4 시트" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "ap-hub-card ap-tint-blue", type: "button", id: "apOpenPhonics", on: { click: openPhonics } }, [
      el("span", { class: "ap-hub-emoji", text: "🔤" }),
      el("span", { class: "ap-hub-copy" }, [
        el("b", { class: "ap-hub-title", text: "합성 파닉스 블렌딩 드릴" }),
        el("span", { class: "ap-hub-sub", text: "44음소 · 블렌딩 " + PHONICS_WORDS.length + "단어 · 들은 음소 " + st.phoHeard + " / " + PHONEMES.length }),
        el("span", { class: "ap-hub-tags" }, [el("i", { text: "c + a + t → cat" }), el("i", { text: "TTS" }), el("i", { text: "단어 퀴즈" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "ap-hub-card ap-tint-green", type: "button", id: "apOpenChunks", on: { click: openChunks } }, [
      el("span", { class: "ap-hub-emoji", text: "🧩" }),
      el("span", { class: "ap-hub-copy" }, [
        el("b", { class: "ap-hub-title", text: "청크 문장 쓰기" }),
        el("span", { class: "ap-hub-sub", text: "6단계 배지 · 완료 " + st.chDone + " / " + CHUNK_DRILLS.length + "문장 · 지금 " + curLevel.emoji + " " + curLevel.label }),
        el("span", { class: "ap-hub-tags" }, [el("i", { text: "Spring~Junior Master" }), el("i", { text: "청크 조립" })])
      ])
    ]));
    grid.appendChild(el("button", { class: "ap-hub-card ap-tint-orange", type: "button", id: "apOpenNotes", on: { click: openNotes } }, [
      el("span", { class: "ap-hub-emoji", text: "📝" }),
      el("span", { class: "ap-hub-copy" }, [
        el("b", { class: "ap-hub-title", text: "노트테이킹 · 듣고 3줄 요약" }),
        el("span", { class: "ap-hub-sub", text: "미니 강의 " + NOTE_DOCS.length + "편 · 완료 " + st.notesDone + "편 · 과학·사회·역사" }),
        el("span", { class: "ap-hub-tags" }, [el("i", { text: "TTS 강의" }), el("i", { text: "키워드 메모" }), el("i", { text: "A4 학습지" })])
      ])
    ]));
    wrap.appendChild(grid);
    wrap.appendChild(el("p", { class: "ap-foot-note", text: "미국 공교육 K~6 기준 난이도에 맞춘 직접 만든 활동 자료로 연습해요." }));
    return wrap;
  }

  /* ---------- 1) CTP ---------- */
  function openCtpTopic(id) {
    stopAudio();
    AP.ctp.topicId = id;
    var d = aData();
    if (d) { if (!d.ctp) d.ctp = { last: null, topics: {} }; d.ctp.last = id; ctpStateFor(id); aSave(); }
    paint(); scrollTop();
  }
  function viewCtp() {
    var wrap = el("div", { class: "ap-view ap-view-ctp" });
    if (!AP.ctp.topicId) {
      wrap.appendChild(headBar("🎨 CTP 창의 프로젝트 스튜디오", "주제를 고르고 ① 사고도구 → ② 초안 → ③ 1분 발표 순서로 완성해요", "apCtpBack", "April α 허브", goHubView));
      var grid = el("div", { class: "ap-ctp-topics", id: "apCtpTopics" });
      CTP_TOPICS.forEach(function (t) {
        var st = ctpStateFor(t.id);
        var done = ctpStepDone(st, 3);
        grid.appendChild(el("button", {
          class: "ap-ctp-topic ap-tint-" + t.tint + (done ? " is-done" : ""),
          type: "button", id: "apCtpTopic-" + t.id, on: { click: function () { openCtpTopic(t.id); } }
        }, [
          el("span", { class: "ap-ctp-topic-emoji", text: t.emoji }),
          el("span", { class: "ap-ctp-topic-copy" }, [
            el("b", { class: "ap-ctp-topic-title", text: t.title }),
            el("span", { class: "ap-ctp-topic-q", text: t.question })
          ]),
          el("span", { class: "ap-ctp-topic-state", text: done ? "✓ 완료" : "시작 ›" })
        ]));
      });
      wrap.appendChild(grid);
      return wrap;
    }

    var topic = ctpTopic(AP.ctp.topicId);
    if (!topic) { AP.ctp.topicId = null; return viewCtp(); }
    var state = ctpStateFor(topic.id);
    wrap.appendChild(headBar(topic.emoji + " CTP · " + topic.title, "① 사고도구 → ② 초안 작성 → ③ 1분 발표 체크리스트", "apCtpBack", "주제 목록", function () { AP.ctp.topicId = null; paint(); scrollTop(); }));

    wrap.appendChild(el("section", { class: "ap-ctp-question", id: "apCtpQuestion" }, [
      el("p", { class: "ap-ctp-q-kicker", text: "융합 주제 · " + topic.title }),
      el("h1", { class: "ap-ctp-q-title", text: topic.question })
    ]));

    var steps = el("div", { class: "ap-steps", id: "apCtpSteps" });
    [1, 2, 3].forEach(function (n) {
      steps.appendChild(el("span", {
        class: "ap-step" + (ctpStepDone(state, n) ? " is-done" : "") + (n === 1 ? " is-current" : ""),
        id: "apCtpStep-" + n,
        text: "① ② ③".split(" ")[n - 1] + " " + ["사고도구", "초안 작성", "1분 발표"][n - 1]
      }));
    });
    wrap.appendChild(steps);

    /* ① 사고도구 */
    var s1 = el("section", { class: "ap-card ap-ctp-step", id: "apCtpStepBox-1" });
    s1.appendChild(el("h3", { class: "ap-card-title", text: "① 사고도구로 아이디어 짜기" }));
    s1.appendChild(el("div", { class: "ap-tool-tabs", role: "tablist" }, [
      el("button", { class: "ap-tool-tab" + (state.tool === "choice" ? " is-active" : ""), type: "button", id: "apCtpTool-choice", "aria-selected": state.tool === "choice" ? "true" : "false", on: { click: function () { state.tool = "choice"; aSave(); paint(); } } }, ["🏆 베스트 초이스"]),
      el("button", { class: "ap-tool-tab" + (state.tool === "map" ? " is-active" : ""), type: "button", id: "apCtpTool-map", "aria-selected": state.tool === "map" ? "true" : "false", on: { click: function () { state.tool = "map"; aSave(); paint(); } } }, ["🕸 마인드맵"])
    ]));

    if (state.tool === "choice") {
      var bestIdx = bestIdeaIndex(state);
      s1.appendChild(el("p", { class: "ap-tool-hint", text: "아이디어를 적고 기준(창의성·실현성·효과)에 1~5점을 매겨 베스트를 골라요." }));
      var ideaBox = el("div", { class: "ap-ideas", id: "apCtpIdeas" });
      state.ideas.forEach(function (it, i) {
        var total = ideaScore(it);
        var isBest = i === bestIdx;
        var row = el("div", { class: "ap-idea-row" + (isBest ? " is-best" : ""), id: "apCtpIdeaRow-" + i }, [
          el("div", { class: "ap-idea-top" }, [
            el("span", { class: "ap-idea-no", text: String(i + 1) }),
            el("input", {
              class: "ap-idea-input", id: "apCtpIdea-" + i, type: "text", inputmode: "text",
              placeholder: "아이디어 " + (i + 1) + "을 적어 보세요", value: it.text,
              on: {
                input: function (e) { it.text = e.target.value; aSave(); }
              }
            }),
            isBest ? el("span", { class: "ap-idea-best", id: "apCtpBest", text: "⭐ 베스트" }) : null
          ]),
          el("div", { class: "ap-idea-scores" }, [
            scoreSelect("창의성", i, "c", it.c),
            scoreSelect("실현성", i, "f", it.f),
            scoreSelect("효과", i, "e", it.e),
            el("span", { class: "ap-idea-total", id: "apCtpIdeaTotal-" + i, text: "합계 " + total })
          ])
        ]);
        ideaBox.appendChild(row);
      });
      s1.appendChild(ideaBox);
      s1.appendChild(el("div", { class: "ap-row-actions" }, [
        el("button", { class: "ap-btn ap-btn-ghost", type: "button", id: "apCtpAddIdea", on: { click: function () { state.ideas.push({ text: "", c: 3, f: 3, e: 3 }); aSave(); paint(); } } }, ["＋ 아이디어 추가"]),
        bestIdx >= 0 ? el("span", { class: "ap-best-note", id: "apCtpBestNote", text: "베스트: " + state.ideas[bestIdx].text + " (합계 " + ideaScore(state.ideas[bestIdx]) + "점)" }) : null
      ]));
    } else {
      s1.appendChild(el("p", { class: "ap-tool-hint", text: "가운데 주제에서 가지를 뻗듯 떠오르는 단어와 생각을 적어요." }));
      var map = el("div", { class: "ap-mindmap", id: "apCtpMindmap" }, [
        el("div", { class: "ap-mm-center" }, [el("span", { text: topic.emoji }), el("b", { text: topic.title })])
      ]);
      var branchBox = el("div", { class: "ap-mm-branches" });
      state.branches.forEach(function (b, i) {
        branchBox.appendChild(el("div", { class: "ap-mm-branch" }, [
          el("span", { class: "ap-mm-no", text: "🌿" }),
          el("input", {
            class: "ap-mm-input", id: "apCtpBranch-" + i, type: "text",
            placeholder: "가지 " + (i + 1) + " · 떠오르는 생각", value: b,
            on: { input: function (e) { state.branches[i] = e.target.value; aSave(); } }
          })
        ]));
      });
      s1.appendChild(map);
      s1.appendChild(branchBox);
      s1.appendChild(el("div", { class: "ap-row-actions" }, [
        el("button", { class: "ap-btn ap-btn-ghost", type: "button", id: "apCtpAddBranch", on: { click: function () { state.branches.push(""); aSave(); paint(); } } }, ["＋ 가지 추가"])
      ]));
      var kwHint = el("div", { class: "ap-kw-chips" }, (topic.keywords || []).map(function (k) {
        return el("button", { class: "ap-kw-chip", type: "button", on: { click: function () { state.branches.push(k); aSave(); paint(); } }, text: "+ " + k });
      }));
      s1.appendChild(el("p", { class: "ap-tool-hint", text: "이런 낱말로 시작해도 좋아요:" }));
      s1.appendChild(kwHint);
    }
    wrap.appendChild(s1);

    /* ② 초안 작성 */
    var s2 = el("section", { class: "ap-card ap-ctp-step", id: "apCtpStepBox-2" });
    s2.appendChild(el("h3", { class: "ap-card-title", text: "② 대본·뉴스·포스터·CF 초안 작성" }));
    var fmtRow = el("div", { class: "ap-fmt-tabs", role: "tablist" });
    CTP_FORMATS.forEach(function (f) {
      fmtRow.appendChild(el("button", {
        class: "ap-fmt-tab" + (state.format === f.id ? " is-active" : ""), type: "button", id: "apCtpFmt-" + f.id,
        on: { click: function () { state.format = f.id; aSave(); paint(); } }
      }, [f.emoji + " " + f.label]));
    });
    s2.appendChild(fmtRow);
    s2.appendChild(el("label", { class: "ap-field-label", for: "apCtpTitle", text: "제목" }));
    s2.appendChild(el("input", {
      class: "ap-input", id: "apCtpTitle", type: "text", placeholder: "우리 프로젝트 제목", value: state.title,
      on: { input: function (e) { state.title = e.target.value; aSave(); } }
    }));
    var fmt = ctpFormat(state.format);
    s2.appendChild(el("div", { class: "ap-field-head" }, [
      el("label", { class: "ap-field-label", for: "apCtpBody", text: fmt.emoji + " " + fmt.label + " 초안" }),
      el("button", { class: "ap-btn ap-btn-ghost ap-btn-small", type: "button", id: "apCtpTpl", on: { click: function () { loadCtpTemplate(state, topic); } } }, ["📋 예시 템플릿 불러오기"])
    ]));
    s2.appendChild(el("textarea", {
      class: "ap-textarea", id: "apCtpBody", rows: "7",
      placeholder: "예시 템플릿을 불러와 빈칸을 채워 보세요.", text: state.body,
      on: { input: function (e) { state.body = e.target.value; aSave(); } }
    }));
    if (AP.ctp.msg) s2.appendChild(el("p", { class: "ap-msg", id: "apCtpMsg", text: AP.ctp.msg }));
    wrap.appendChild(s2);

    /* ③ 1분 발표 + 인쇄 */
    var s3 = el("section", { class: "ap-card ap-ctp-step", id: "apCtpStepBox-3" });
    s3.appendChild(el("h3", { class: "ap-card-title", text: "③ 1분 발표 체크리스트" }));
    var chkWrap = el("div", { class: "ap-checklist", id: "apCtpChecklist" });
    CTP_CHECKLIST.forEach(function (label, i) {
      var on = !!state.checklist[i];
      chkWrap.appendChild(el("button", {
        class: "ap-check" + (on ? " is-on" : ""), type: "button", id: "apCtpChk-" + i,
        "aria-pressed": on ? "true" : "false",
        on: { click: function () { state.checklist[i] = !state.checklist[i]; aSave(); paint(); } }
      }, [el("span", { class: "ap-check-box", text: on ? "☑" : "☐" }), el("span", { class: "ap-check-label", text: label })]));
    });
    s3.appendChild(chkWrap);
    var chkCount = state.checklist.filter(function (v) { return !!v; }).length;
    s3.appendChild(el("p", { class: "ap-check-count", id: "apCtpChkCount", text: "체크 " + chkCount + " / " + CTP_CHECKLIST.length + " · 1분(60초) 안에 말해 보세요" }));
    s3.appendChild(el("div", { class: "ap-row-actions" }, [
      el("button", { class: "ap-btn ap-btn-green", type: "button", id: "apCtpPrint", on: { click: function () { AP.printMode = "ctp"; if (AP.deps && AP.deps.openPrint) AP.deps.openPrint("ctp"); } } }, ["🖨️ A4 프로젝트 시트 인쇄"])
    ]));
    s3.appendChild(el("p", { class: "ap-tool-hint", text: "인쇄 화면에서 PDF로 저장하거나 종이에 뽑아 프로젝트 시트로 써요." }));
    wrap.appendChild(s3);
    return wrap;
  }
  function scoreSelect(label, ideaIdx, key, val) {
    var sel = el("select", { class: "ap-score-select", id: "apCtpScore-" + ideaIdx + "-" + key, "aria-label": label });
    for (var n = 1; n <= 5; n++) {
      var opt = el("option", { value: String(n), text: label + " " + n });
      if (Number(val) === n) opt.setAttribute("selected", "selected");
      sel.appendChild(opt);
    }
    sel.value = String(val || 3);
    sel.addEventListener("change", function (e) {
      var topicId = AP.ctp.topicId;
      var state = ctpStateFor(topicId);
      state.ideas[ideaIdx][key] = Number(e.target.value) || 1;
      aSave();
      paint();
    });
    return sel;
  }
  function loadCtpTemplate(state, topic) {
    var fmt = ctpFormat(state.format);
    var body = fmt.tpl.replace(/\{topic\}/g, topic.title);
    state.body = body;
    if (!str(state.title).trim()) state.title = topic.title + " — " + fmt.label + " 초안";
    state.updatedAt = todayKey();
    aSave();
    AP.ctp.msg = "📋 " + fmt.label + " 예시 템플릿을 불러왔어요. 빈칸을 채워 보세요.";
    paint();
  }

  /* ---------- 2) 파닉스 ---------- */
  function phoSetTab(tab) { stopAudio(); AP.pho.tab = tab; AP.pho.msg = ""; AP.pho.feed = ""; paint(); scrollTop(); }
  function phoClickPhoneme(id) {
    var p = phonemeById(id);
    if (!p) return;
    AP.pho.phoneme = id;
    var d = aData();
    if (d) { if (!d.phonics) d.phonics = { heard: {}, blended: {}, quiz: { tries: 0, right: 0, best: 0 }, done: {} }; d.phonics.heard[id] = true; aSave(); }
    speak(p.g.replace("_e", "") + ", " + p.ex, "en-US", 0.85);
    paint();
  }
  function phoClickPart(word, idx) {
    var parts = phonicsWordParts(word);
    var p = parts[idx];
    if (!p) return;
    speak(p.ex || p.g, "en-US", 0.85);
  }
  function phoBlendAll(word) {
    stopAudio();
    var parts = phonicsWordParts(word);
    var delay = 0;
    parts.forEach(function (p) {
      (function (ph, t) {
        if (global.setTimeout) global.setTimeout(function () { if (AP.view === "phonics") speak(ph.ex || ph.g, "en-US", 0.85); }, t);
      })(p, delay);
      delay += 950;
    });
    if (global.setTimeout) global.setTimeout(function () {
      if (AP.view !== "phonics") return;
      speak(word.word, "en-US", 0.85);
      var d = aData();
      if (d) { if (!d.phonics) d.phonics = { heard: {}, blended: {}, quiz: { tries: 0, right: 0, best: 0 }, done: {} }; d.phonics.blended[word.word] = true; aSave(); }
      AP.pho.msg = "✅ " + phonicsFormula(word) + " — 합쳐서 읽었어요!";
      if (AP.root) paint();
    }, delay + 200);
    AP.pho.feed = phonicsFormula(word);
    paint();
  }
  function phoWordStep(delta) {
    AP.pho.wordIdx = (AP.pho.wordIdx + delta + PHONICS_WORDS.length) % PHONICS_WORDS.length;
    AP.pho.msg = ""; AP.pho.feed = "";
    paint();
  }
  function phoQuizStart() {
    AP.pho.quizPicked = null; AP.pho.feed = "";
    AP.pho.quizIdx = (AP.pho.quizIdx + 1) % PHONICS_WORDS.length;
    paint();
  }
  function phoQuizPick(oi) {
    var q = phonicsQuizOptions(AP.pho.quizIdx);
    AP.pho.quizPicked = oi;
    var ok = oi === q.answer;
    var d = aData();
    if (d) {
      if (!d.phonics) d.phonics = { heard: {}, blended: {}, quiz: { tries: 0, right: 0, best: 0 }, done: {} };
      var qz = d.phonics.quiz;
      qz.tries += 1;
      if (ok) { qz.right += 1; AP.pho.quizStreak += 1; } else { AP.pho.quizStreak = 0; }
      if (AP.pho.quizStreak > (qz.best || 0)) qz.best = AP.pho.quizStreak;
      AP.pho.quizBest = qz.best;
      d.phonics.done[q.word] = todayKey();
      aSave();
    }
    if (ok) speak(q.word.word, "en-US", 0.85);
    paint();
  }
  function viewPhonics() {
    var d = aData();
    var ph = (d && d.phonics) || { heard: {}, blended: {}, quiz: { tries: 0, right: 0, best: 0 } };
    var heardCount = Object.keys(ph.heard || {}).length;
    var blendedCount = Object.keys(ph.blended || {}).length;
    var wrap = el("div", { class: "ap-view ap-view-phonics" });
    wrap.appendChild(headBar("🔤 합성 파닉스 블렌딩", "44음소를 하나씩 듣고 c + a + t → cat 처럼 합쳐 읽어요", "apPhoBack", "April α 허브", goHubView));
    wrap.appendChild(el("div", { class: "ap-pho-stats" }, [
      el("span", { class: "ap-pho-stat", id: "apPhoHeardCount", text: "들은 음소 " + heardCount + " / " + PHONEMES.length }),
      el("span", { class: "ap-pho-stat", id: "apPhoBlendedCount", text: "블렌딩 " + blendedCount + " / " + PHONICS_WORDS.length }),
      el("span", { class: "ap-pho-stat", id: "apPhoQuizBest", text: "퀴즈 최고 연속 " + (ph.quiz.best || 0) })
    ]));
    wrap.appendChild(el("div", { class: "ap-pho-tabs", role: "tablist" }, [
      el("button", { class: "ap-pho-tab" + (AP.pho.tab === "blend" ? " is-active" : ""), type: "button", id: "apPhonicsTab-blend", on: { click: function () { phoSetTab("blend"); } } }, ["🧩 블렌딩 드릴"]),
      el("button", { class: "ap-pho-tab" + (AP.pho.tab === "board" ? " is-active" : ""), type: "button", id: "apPhonicsTab-board", on: { click: function () { phoSetTab("board"); } } }, ["🔤 음소 44"]),
      el("button", { class: "ap-pho-tab" + (AP.pho.tab === "quiz" ? " is-active" : ""), type: "button", id: "apPhonicsTab-quiz", on: { click: function () { phoSetTab("quiz"); } } }, ["🎯 단어 퀴즈"])
    ]));

    if (AP.pho.tab === "board") {
      var board = el("div", { class: "ap-pho-board", id: "apPhoBoard" });
      PHONEMES.forEach(function (p) {
        var heard = !!(ph.heard && ph.heard[p.id]);
        board.appendChild(el("button", {
          class: "ap-pho-tile" + (heard ? " is-heard" : "") + (AP.pho.phoneme === p.id ? " is-active" : ""),
          type: "button", id: "apPhoTile-" + p.id, "data-id": p.id,
          on: { click: function () { phoClickPhoneme(p.id); } }
        }, [
          el("b", { class: "ap-pho-g", text: p.g }),
          el("span", { class: "ap-pho-ipa", text: p.ipa })
        ]));
      });
      wrap.appendChild(board);
      if (AP.pho.phoneme) {
        var p = phonemeById(AP.pho.phoneme);
        wrap.appendChild(el("div", { class: "ap-pho-detail", id: "apPhoDetail" }, [
          el("span", { class: "ap-pho-detail-emoji", text: p.emoji }),
          el("div", null, [
            el("b", { class: "ap-pho-detail-g", text: p.g + "  " + p.ipa }),
            el("p", { class: "ap-pho-detail-ex", text: p.ex + " (" + p.ko + ") · " + p.kind }),
            el("button", { class: "ap-btn ap-btn-blue ap-btn-small", type: "button", id: "apPhoDetailPlay", on: { click: function () { speak(p.g.replace("_e", "") + ", " + p.ex, "en-US", 0.85); } } }, ["🔊 다시 듣기"])
          ])
        ]));
      }
      return wrap;
    }

    if (AP.pho.tab === "quiz") {
      var q = phonicsQuizOptions(AP.pho.quizIdx);
      var picked = AP.pho.quizPicked;
      var qBox = el("section", { class: "ap-pho-card", id: "apPhoQuizCard" });
      qBox.appendChild(el("p", { class: "ap-pho-kicker", text: "🎧 원어민 발음을 듣고 알맞은 단어를 고르세요 (처음 보는 단어 퀴즈)" }));
      qBox.appendChild(el("button", { class: "ap-btn ap-btn-blue ap-btn-wide", type: "button", id: "apPhoQuizPlay", on: { click: function () { speak(q.word.word, "en-US", 0.8); } } }, ["🔊 단어 듣기"]));
      var opts = el("div", { class: "ap-pho-quiz-opts" });
      q.options.forEach(function (opt, oi) {
        var cls = "ap-pho-quiz-opt";
        if (picked !== null) {
          if (oi === q.answer) cls += " is-right";
          else if (oi === picked) cls += " is-wrong";
        }
        opts.appendChild(el("button", {
          class: cls, type: "button", id: "apPhoQuizOpt-" + oi, on: { click: function () { phoQuizPick(oi); } }, text: opt
        }));
      });
      qBox.appendChild(opts);
      if (picked !== null) {
        var ok = picked === q.answer;
        qBox.appendChild(el("p", { class: "ap-pho-fb" + (ok ? " is-good" : " is-no"), id: "apPhoQuizFb", text: ok ? "✅ 정답! " + q.word.word + " (" + q.word.ko + ") · " + phonicsFormula(q.word) : "❌ 다시! 정답은 " + q.word.word + " (" + q.word.ko + ")" }));
      }
      qBox.appendChild(el("div", { class: "ap-row-actions" }, [
        el("button", { class: "ap-btn ap-btn-green", type: "button", id: "apPhoQuizNext", on: { click: phoQuizStart } }, ["다음 단어 ›"]),
        el("span", { class: "ap-pho-quiz-stat", id: "apPhoQuizStat", text: "시도 " + ph.quiz.tries + " · 정답 " + ph.quiz.right })
      ]));
      wrap.appendChild(qBox);
      return wrap;
    }

    /* 블렌딩 드릴 */
    var w = PHONICS_WORDS[AP.pho.wordIdx % PHONICS_WORDS.length];
    var parts = phonicsWordParts(w);
    var card = el("section", { class: "ap-pho-card", id: "apPhoBlendCard" });
    card.appendChild(el("p", { class: "ap-pho-kicker", text: "① 음소를 하나씩 누르고 → ② 합쳐서 읽어요" }));
    card.appendChild(el("div", { class: "ap-pho-word-clue" }, [
      el("span", { class: "ap-pho-emoji", id: "apPhoEmoji", text: w.emoji }),
      el("span", { class: "ap-pho-clue-copy" }, [
        el("b", { class: "ap-pho-word", id: "apPhoWord", text: w.word }),
        el("span", { class: "ap-pho-ko", id: "apPhoKo", text: w.ko })
      ]),
      el("span", { class: "ap-pho-blended-count", id: "apPhoWordCount", text: (AP.pho.wordIdx % PHONICS_WORDS.length + 1) + " / " + PHONICS_WORDS.length })
    ]));
    var chain = el("div", { class: "ap-pho-chain", id: "apPhoChain" });
    parts.forEach(function (p, i) {
      chain.appendChild(el("button", {
        class: "ap-pho-part", type: "button", id: "apPhoPart-" + i,
        on: { click: function () { phoClickPart(w, i); } }
      }, [el("b", { text: p.g }), el("span", { text: p.ipa })]));
      if (i < parts.length - 1) chain.appendChild(el("span", { class: "ap-pho-plus", text: "+" }));
    });
    chain.appendChild(el("span", { class: "ap-pho-arrow", text: "→" }));
    chain.appendChild(el("span", { class: "ap-pho-result", id: "apPhoFormula", text: w.word }));
    card.appendChild(chain);
    card.appendChild(el("p", { class: "ap-pho-formula-note", id: "apPhoFormulaNote", text: phonicsFormula(w) }));
    card.appendChild(el("div", { class: "ap-row-actions" }, [
      el("button", { class: "ap-btn ap-btn-blue", type: "button", id: "apPhoBlendAll", on: { click: function () { phoBlendAll(w); } } }, ["▶ 합쳐서 읽기"]),
      el("button", { class: "ap-btn ap-btn-ghost", type: "button", id: "apPhoPrev", on: { click: function () { phoWordStep(-1); } } }, ["‹ 이전"]),
      el("button", { class: "ap-btn ap-btn-ghost", type: "button", id: "apPhoNext", on: { click: function () { phoWordStep(1); } } }, ["다음 ›"])
    ]));
    if (AP.pho.msg) card.appendChild(el("p", { class: "ap-msg is-good", id: "apPhoMsg", text: AP.pho.msg }));
    wrap.appendChild(card);
    wrap.appendChild(el("div", { class: "ap-pho-tiplist" }, [
      el("b", { text: "🔊 직접 해 보기" }),
      el("p", { text: "각 음소 버튼은 그 음소가 들어간 대표 단어를 읽어 줘요. 예: c → 'c, cat', sh → 'sh, ship'." })
    ]));
    return wrap;
  }

  /* ---------- 3-a) 청크 문장 쓰기 ---------- */
  function chSetLevel(id) {
    stopAudio();
    AP.ch.level = id; AP.ch.idx = 0; AP.ch.placed = []; AP.ch.solved = false; AP.ch.msg = "";
    var d = aData();
    if (d) { if (!d.chunks) d.chunks = { level: "spring", idx: 0, done: {} }; d.chunks.level = id; aSave(); }
    paint(); scrollTop();
  }
  function chDrill() {
    var list = chunkDrillsFor(AP.ch.level);
    return list[AP.ch.idx % Math.max(1, list.length)];
  }
  function chClickChip(ci) {
    if (AP.ch.solved) return;
    var drill = chDrill();
    if (AP.ch.placed.indexOf(ci) >= 0) return;
    AP.ch.placed.push(ci);
    if (AP.ch.placed.length === drill.chunks.length) {
      var order = chunkShuffle(drill);
      var guess = AP.ch.placed.map(function (k) { return drill.chunks[order[k]]; }).join(" ");
      if (guess === chunkSentence(drill)) {
        AP.ch.solved = true;
        var d = aData();
        if (d) { if (!d.chunks) d.chunks = { level: AP.ch.level, idx: 0, done: {} }; d.chunks.done[drill.id] = todayKey(); aSave(); }
        AP.ch.msg = "🎉 정답! " + chunkSentence(drill);
        speak(chunkSentence(drill), "en-US", 0.9);
        confetti();
      } else {
        AP.ch.msg = "아쉬워요! 청크 순서를 다시 확인해 보세요. ↶ 되돌리기로 고칠 수 있어요.";
      }
    } else {
      AP.ch.msg = "";
    }
    paint();
  }
  function chUndo() { if (AP.ch.solved) return; AP.ch.placed.pop(); AP.ch.msg = ""; paint(); }
  function chClear() { if (AP.ch.solved) return; AP.ch.placed = []; AP.ch.msg = ""; paint(); }
  function chNext() {
    var list = chunkDrillsFor(AP.ch.level);
    AP.ch.idx = (AP.ch.idx + 1) % list.length;
    AP.ch.placed = []; AP.ch.solved = false; AP.ch.msg = "";
    paint(); scrollTop();
  }
  function chLevelDoneCount(levelId, d) {
    var done = (d && d.chunks && d.chunks.done) || {};
    return chunkDrillsFor(levelId).filter(function (x) { return !!done[x.id]; }).length;
  }
  function viewChunks() {
    var d = aData();
    var drill = chDrill();
    var order = chunkShuffle(drill);
    var wrap = el("div", { class: "ap-view ap-view-chunks" });
    wrap.appendChild(headBar("🧩 청크 문장 쓰기", "청크를 순서대로 눌러 문장을 완성해요 · 6단계 배지", "apChBack", "April α 허브", goHubView));

    var badges = el("div", { class: "ap-ch-badges", id: "apChBadges" });
    CHUNK_LEVELS.forEach(function (lv) {
      var cnt = chLevelDoneCount(lv.id, d);
      var isOn = cnt >= 3;
      badges.appendChild(el("span", { class: "ap-ch-badge" + (isOn ? " is-on" : ""), id: "apChBadge-" + lv.id }, [
        el("b", { text: lv.emoji + " " + lv.label }),
        el("i", { text: cnt + " / 3" })
      ]));
    });
    wrap.appendChild(badges);

    var lvTabs = el("div", { class: "ap-ch-levels", role: "tablist" });
    CHUNK_LEVELS.forEach(function (lv) {
      lvTabs.appendChild(el("button", {
        class: "ap-ch-level" + (lv.id === AP.ch.level ? " is-active" : ""), type: "button", id: "apChLevel-" + lv.id,
        "aria-selected": lv.id === AP.ch.level ? "true" : "false",
        on: { click: function () { chSetLevel(lv.id); } }
      }, [el("b", { text: lv.label }), el("span", { text: lv.ko })]));
    });
    wrap.appendChild(lvTabs);
    wrap.appendChild(el("p", { class: "ap-ch-level-desc", id: "apChLevelDesc", text: chunkLevel(AP.ch.level).desc }));

    var card = el("section", { class: "ap-ch-card", id: "apChCard" });
    card.appendChild(el("p", { class: "ap-ch-kicker", text: "우리말 뜻을 보고 청크를 순서대로 조립하세요 · " + (AP.ch.idx % 3 + 1) + " / 3" }));
    card.appendChild(el("h2", { class: "ap-ch-ko", id: "apChKo", text: drill.ko }));

    var placedBox = el("div", { class: "ap-ch-placed", id: "apChPlaced" });
    for (var s = 0; s < drill.chunks.length; s++) {
      var ci = AP.ch.placed[s];
      var txt = ci !== undefined ? drill.chunks[order[ci]] : "_____";
      placedBox.appendChild(el("span", {
        class: "ap-ch-slot" + (ci !== undefined ? " is-filled" : "") + (AP.ch.solved ? " is-solved" : ""),
        id: "apChSlot-" + s, text: txt
      }));
    }
    card.appendChild(placedBox);

    var chips = el("div", { class: "ap-ch-chips", id: "apChChips" });
    order.forEach(function (origIdx, ci) {
      var used = AP.ch.placed.indexOf(ci) >= 0;
      chips.appendChild(el("button", {
        class: "ap-ch-chip" + (used ? " is-used" : ""), type: "button", id: "apChChip-" + ci,
        disabled: used || AP.ch.solved, "data-chunk": drill.chunks[origIdx],
        on: { click: function () { chClickChip(ci); } }, text: drill.chunks[origIdx]
      }));
    });
    card.appendChild(chips);

    card.appendChild(el("div", { class: "ap-row-actions" }, [
      el("button", { class: "ap-btn ap-btn-ghost", type: "button", id: "apChUndo", disabled: AP.ch.solved || !AP.ch.placed.length, on: { click: chUndo } }, ["↶ 되돌리기"]),
      el("button", { class: "ap-btn ap-btn-ghost", type: "button", id: "apChClear", disabled: AP.ch.solved || !AP.ch.placed.length, on: { click: chClear } }, ["지우기"]),
      el("button", { class: "ap-btn ap-btn-ghost", type: "button", id: "apChListen", on: { click: function () { speak(chunkSentence(drill), "en-US", 0.9); } } }, ["🔊 문장 듣기"])
    ]));
    if (AP.ch.msg) card.appendChild(el("p", { class: "ap-ch-msg" + (AP.ch.solved ? " is-good" : ""), id: "apChMsg", text: AP.ch.msg }));
    if (AP.ch.solved) {
      card.appendChild(el("div", { class: "ap-ch-done", id: "apChDone" }, [
        el("b", { text: "✅ 완성! " + chunkSentence(drill) }),
        el("button", { class: "ap-btn ap-btn-blue", type: "button", id: "apChNext", on: { click: chNext } }, ["다음 문장 ›"])
      ]));
    }
    wrap.appendChild(card);
    return wrap;
  }

  /* ---------- 3-b) 노트테이킹 ---------- */
  function openNoteDoc(id) {
    stopAudio();
    var doc = noteDoc(id);
    if (!doc) return;
    var st = noteStateFor(id);
    AP.note = { id: id, keywords: st.keywords || "", lines: (st.lines || ["", "", ""]).slice(), compared: !!st.compared, msg: "" };
    AP.view = "noteDoc";
    paint(); scrollTop();
  }
  function notePlay(doc) {
    stopAudio();
    var delay = 0;
    (doc.script || []).forEach(function (sentence) {
      (function (s, t) {
        if (global.setTimeout) global.setTimeout(function () { if (AP.view === "noteDoc" && AP.note.id === doc.id) speak(s, "en-US", 0.9); }, t);
      })(sentence, delay);
      delay += 4200;
    });
    AP.note.msg = "🎧 강의를 듣고 핵심 키워드와 3줄 요약을 적어 보세요.";
    paint();
  }
  function noteKeywordClick(word) {
    var cur = str(AP.note.keywords);
    if (cur.indexOf(word) >= 0) return;
    AP.note.keywords = cur ? cur + ", " + word : word;
    saveNote();
    paint();
  }
  function saveNote() {
    if (!AP.note.id) return;
    var st = noteStateFor(AP.note.id);
    st.keywords = AP.note.keywords;
    st.lines = AP.note.lines.slice();
    st.compared = AP.note.compared;
    st.at = AP.note.compared ? todayKey() : st.at;
    if (AP.note.compared) {
      var d = aData();
      if (d) { if (!d.notes) d.notes = { docs: {}, done: {} }; d.notes.done[AP.note.id] = todayKey(); }
    }
    aSave();
  }
  function noteCompare() {
    var doc = noteDoc(AP.note.id);
    if (!doc) return;
    if (!str(AP.note.lines.join("")).trim()) {
      AP.note.msg = "3줄 요약을 먼저 적고 모범 요약과 비교해 보세요.";
      paint(); return;
    }
    AP.note.compared = true;
    saveNote();
    AP.note.msg = "✅ 모범 요약과 비교했어요. 빠진 키워드를 내 요약에 더해 보세요.";
    addXp(5);
    paint();
  }
  function viewNotes() {
    var d = aData();
    var done = (d && d.notes && d.notes.done) || {};
    var wrap = el("div", { class: "ap-view ap-view-notes" });
    wrap.appendChild(headBar("📝 노트테이킹 — 듣고 3줄 요약", "과학·사회·역사 미니 강의를 TTS로 듣고 키워드 메모 + 3줄 요약", "apNotesBack", "April α 허브", goHubView));
    var list = el("div", { class: "ap-note-list", id: "apNoteList" });
    NOTE_DOCS.forEach(function (doc) {
      var isDone = !!done[doc.id];
      list.appendChild(el("button", {
        class: "ap-note-card" + (isDone ? " is-done" : ""), type: "button", id: "apNote-" + doc.id,
        on: { click: function () { openNoteDoc(doc.id); } }
      }, [
        el("span", { class: "ap-note-emoji", text: doc.emoji }),
        el("span", { class: "ap-note-copy" }, [
          el("span", { class: "ap-note-kicker", text: doc.subject + " · " + doc.script.length + "문장 강의" }),
          el("b", { class: "ap-note-title", text: doc.title }),
          el("span", { class: "ap-note-ko", text: doc.ko })
        ]),
        el("span", { class: "ap-note-state", text: isDone ? "✓ 요약 완료" : "듣기 ›" })
      ]));
    });
    wrap.appendChild(list);
    return wrap;
  }
  function viewNoteDoc() {
    var doc = noteDoc(AP.note.id);
    if (!doc) { AP.view = "notes"; return viewNotes(); }
    var wrap = el("div", { class: "ap-view ap-view-note-doc" });
    wrap.appendChild(headBar(doc.emoji + " " + doc.title, doc.subject + " · " + doc.ko + " · " + doc.script.length + "문장", "apNoteBack", "강의 목록", function () { stopAudio(); AP.view = "notes"; paint(); scrollTop(); }));

    var player = el("section", { class: "ap-note-player", id: "apNotePlayer" }, [
      el("div", { class: "ap-note-player-head" }, [
        el("b", { text: "🎧 미니 강의 듣기" }),
        el("button", { class: "ap-btn ap-btn-blue ap-btn-small", type: "button", id: "apNotePlay", on: { click: function () { notePlay(doc); } } }, ["▶ 강의 듣기"])
      ]),
      el("p", { class: "ap-note-player-sub", text: "문장마다 차례로 읽어 줘요. 들으면서 아래에 메모하세요." }),
      el("details", { class: "ap-note-script", id: "apNoteScript" }, [
        el("summary", { text: "강의 스크립트 보기" }),
        el("p", { text: doc.script.join(" ") })
      ])
    ]);
    wrap.appendChild(player);

    var kwBox = el("section", { class: "ap-card" }, [
      el("h3", { class: "ap-card-title", text: "① 핵심 키워드 메모" }),
      el("input", {
        class: "ap-input", id: "apNoteKeywords", type: "text", placeholder: "들리는 핵심 낱말을 적어 보세요", value: AP.note.keywords,
        on: { input: function (e) { AP.note.keywords = e.target.value; saveNote(); } }
      }),
      el("div", { class: "ap-kw-chips", id: "apNoteKwChips" }, (doc.keywords || []).map(function (k) {
        return el("button", { class: "ap-kw-chip", type: "button", on: { click: function () { noteKeywordClick(k); } }, text: "+ " + k });
      }))
    ]);
    wrap.appendChild(kwBox);

    var sumBox = el("section", { class: "ap-card" }, [
      el("h3", { class: "ap-card-title", text: "② 3줄 요약 쓰기" })
    ]);
    for (var i = 0; i < 3; i++) {
      (function (idx) {
        sumBox.appendChild(el("input", {
          class: "ap-input ap-note-line", id: "apNoteSum-" + idx, type: "text",
          placeholder: (idx + 1) + "번째 줄 — 핵심 내용을 한 문장으로",
          value: AP.note.lines[idx] || "",
          on: { input: function (e) { AP.note.lines[idx] = e.target.value; saveNote(); } }
        }));
      })(i);
    }
    sumBox.appendChild(el("div", { class: "ap-row-actions" }, [
      el("button", { class: "ap-btn ap-btn-green", type: "button", id: "apNoteCompare", on: { click: noteCompare } }, ["📊 모범 요약과 비교"]),
      el("button", { class: "ap-btn ap-btn-ghost", type: "button", id: "apNotePrint", on: { click: function () { AP.printMode = "notes"; if (AP.deps && AP.deps.openPrint) AP.deps.openPrint("notes"); } } }, ["🖨️ A4 학습지 인쇄"])
    ]));
    if (AP.note.msg) sumBox.appendChild(el("p", { class: "ap-msg" + (AP.note.compared ? " is-good" : ""), id: "apNoteMsg", text: AP.note.msg }));
    wrap.appendChild(sumBox);

    if (AP.note.compared) {
      var model = el("section", { class: "ap-card ap-note-model", id: "apNoteModel" });
      model.appendChild(el("h3", { class: "ap-card-title", text: "③ 모범 3줄 요약" }));
      (doc.model || []).forEach(function (line, i) {
        model.appendChild(el("p", { class: "ap-note-model-line", id: "apNoteModelLine-" + i, text: (i + 1) + ". " + line }));
      });
      wrap.appendChild(model);
    }
    return wrap;
  }

  /* ---------- 인쇄 뷰 (A4 1쪽) ---------- */
  function printCtpTopic() {
    var d = aData();
    var id = AP.ctp.topicId || (d && d.ctp && d.ctp.last) || CTP_TOPICS[0].id;
    var topic = ctpTopic(id) || CTP_TOPICS[0];
    return { topic: topic, state: ctpStateFor(topic.id) };
  }
  function buildCtpPaper() {
    var pt = printCtpTopic();
    var topic = pt.topic, state = pt.state;
    var paper = el("div", { class: "ap-paper", id: "apPaperCtp" });
    paper.appendChild(el("div", { class: "ap-p-head" }, [
      el("p", { class: "ap-p-brand", text: "킹링고 · April α CTP 창의 프로젝트 시트 · A4 1쪽" }),
      el("h1", { class: "ap-p-title", id: "apPaperTitle", text: topic.emoji + " " + topic.title + " — 창의 프로젝트" }),
      el("p", { class: "ap-p-question", text: topic.question }),
      el("div", { class: "ap-p-meta" }, [
        el("span", { text: "이름: ______________________" }),
        el("span", { text: "날짜: ____. ____. ____." }),
        el("span", { text: "사고도구: " + (state.tool === "map" ? "마인드맵" : "베스트 초이스") })
      ])
    ]));

    paper.appendChild(el("h2", { class: "ap-p-h", text: "① 사고도구로 아이디어 짜기" }));
    if (state.tool === "map") {
      var mm = el("div", { class: "ap-p-map", id: "apPaperMap" });
      mm.appendChild(el("div", { class: "ap-p-map-center", text: topic.title }));
      (state.branches || []).forEach(function (b, i) {
        mm.appendChild(el("div", { class: "ap-p-map-branch", text: "🌿 " + (str(b).trim() || ("가지 " + (i + 1) + " —________________________________")) }));
      });
      paper.appendChild(mm);
    } else {
      var tb = el("div", { class: "ap-p-ideas", id: "apPaperIdeas" });
      (state.ideas || []).forEach(function (it, i) {
        if (!str(it.text).trim() && i >= 4) return;
        tb.appendChild(el("div", { class: "ap-p-idea-row" }, [
          el("span", { class: "ap-p-idea-text", text: (i + 1) + ". " + (str(it.text).trim() || "_____________________________________________") }),
          el("span", { class: "ap-p-idea-score", text: "창의성 " + (it.c || "-") + " · 실현성 " + (it.f || "-") + " · 효과 " + (it.e || "-") + " = " + (str(it.text).trim() ? ideaScore(it) : "-") })
        ]));
      });
      paper.appendChild(tb);
    }

    paper.appendChild(el("h2", { class: "ap-p-h", text: "② 초안 — " + ctpFormat(state.format).emoji + " " + ctpFormat(state.format).label }));
    paper.appendChild(el("p", { class: "ap-p-draft-title", id: "apPaperDraftTitle", text: "제목: " + (str(state.title).trim() || "_____________________________________________") }));
    var bodyLines = String(state.body || "").trim();
    if (bodyLines) {
      var bodyBox = el("div", { class: "ap-p-draft", id: "apPaperDraft" });
      bodyLines.split(/\n/).forEach(function (line) {
        bodyBox.appendChild(el("p", { class: "ap-p-draft-line", text: line || " " }));
      });
      paper.appendChild(bodyBox);
    } else {
      for (var k = 0; k < 6; k++) paper.appendChild(el("div", { class: "ap-p-write-line" }));
    }

    paper.appendChild(el("h2", { class: "ap-p-h", text: "③ 1분 발표 체크리스트" }));
    var chk = el("div", { class: "ap-p-checks", id: "apPaperChecks" });
    CTP_CHECKLIST.forEach(function (label, i) {
      chk.appendChild(el("span", { class: "ap-p-check" + (state.checklist[i] ? " is-on" : ""), text: (state.checklist[i] ? "☑ " : "☐ ") + label }));
    });
    paper.appendChild(chk);
    paper.appendChild(el("p", { class: "ap-p-foot", text: "킹링고 v32 · April α CTP — ① 사고도구 → ② 초안 → ③ 1분 발표 · 직접 쓴 자체 제작 활동지" }));
    return paper;
  }
  function buildNotePaper() {
    var d = aData();
    var id = AP.note.id || ((d && d.notes && Object.keys(d.notes.done || {})[0]) || NOTE_DOCS[0].id);
    var doc = noteDoc(id) || NOTE_DOCS[0];
    var st = noteStateFor(doc.id);
    var paper = el("div", { class: "ap-paper", id: "apPaperNotes" });
    paper.appendChild(el("div", { class: "ap-p-head" }, [
      el("p", { class: "ap-p-brand", text: "킹링고 · April α 노트테이킹 학습지 · A4 1쪽" }),
      el("h1", { class: "ap-p-title", id: "apPaperNotesTitle", text: doc.emoji + " " + doc.title + " — 듣고 3줄 요약" }),
      el("p", { class: "ap-p-question", text: doc.subject + " · " + doc.ko }),
      el("div", { class: "ap-p-meta" }, [
        el("span", { text: "이름: ______________________" }),
        el("span", { text: "날짜: ____. ____. ____." })
      ])
    ]));
    paper.appendChild(el("h2", { class: "ap-p-h", text: "① 핵심 키워드 메모" }));
    paper.appendChild(el("div", { class: "ap-p-kwbox", text: str(st.keywords).trim() || "" }));
    for (var a = 0; a < 2; a++) paper.appendChild(el("div", { class: "ap-p-write-line" }));
    paper.appendChild(el("h2", { class: "ap-p-h", text: "② 3줄 요약 쓰기" }));
    for (var i = 0; i < 3; i++) {
      paper.appendChild(el("div", { class: "ap-p-sum-line" }, [
        el("b", { text: (i + 1) + "." }),
        el("span", { text: str((st.lines || [])[i]).trim() || "" })
      ]));
      paper.appendChild(el("div", { class: "ap-p-write-line" }));
    }
    paper.appendChild(el("h2", { class: "ap-p-h", text: "③ 모범 3줄 요약 (접어서 비교)" }));
    (doc.model || []).forEach(function (line, i) {
      paper.appendChild(el("p", { class: "ap-p-model-line", text: (i + 1) + ". " + line }));
    });
    paper.appendChild(el("p", { class: "ap-p-foot", text: "킹링고 v32 · April α 노트테이킹 — 듣고 → 키워드 → 3줄 요약 → 비교" }));
    return paper;
  }
  function paintPrint() {
    if (!AP.printRoot) return;
    clearNode(AP.printRoot);
    var wrap = el("div", { class: "ap-print", id: "apPrint" });
    wrap.appendChild(el("div", { class: "ap-print-nav" }, [
      el("div", { class: "ap-print-modes" }, [
        el("button", { class: "ap-pmode" + (AP.printMode === "ctp" ? " is-on" : ""), type: "button", id: "apPrintMode-ctp", on: { click: function () { AP.printMode = "ctp"; paintPrint(); } } }, ["🎨 CTP 프로젝트 시트"]),
        el("button", { class: "ap-pmode" + (AP.printMode === "notes" ? " is-on" : ""), type: "button", id: "apPrintMode-notes", on: { click: function () { AP.printMode = "notes"; paintPrint(); } } }, ["📝 노트테이킹 학습지"])
      ]),
      el("div", { class: "ap-print-actions" }, [
        el("button", { class: "ap-btn ap-btn-ghost ap-btn-small", type: "button", id: "apPrintBack", on: { click: function () { if (AP.deps && AP.deps.backFromPrint) AP.deps.backFromPrint(); } } }, ["‹ 돌아가기"]),
        el("button", { class: "ap-btn ap-btn-blue ap-btn-small", type: "button", id: "apPrintDo", on: { click: function () { if (global.print) { try { global.print(); } catch (e) { /* noop */ } } } } }, ["🖨️ 인쇄 / PDF 저장"])
      ])
    ]));
    wrap.appendChild(AP.printMode === "notes" ? buildNotePaper() : buildCtpPaper());
    AP.printRoot.appendChild(wrap);
  }

  /* ---------- 공개 API ---------- */
  function mount(container, deps) {
    if (deps) AP.deps = deps;
    AP.root = container;
    paint();
  }
  function mountPrint(container, deps) {
    if (deps) AP.deps = deps;
    AP.printRoot = container;
    paintPrint();
  }
  function reset() {
    stopAudio();
    AP.view = "hub"; AP.ctp = { topicId: null };
    AP.pho = { tab: "blend", phoneme: null, wordIdx: 0, quizIdx: 0, quizPicked: null, feed: "", msg: "", quizStreak: 0, quizBest: 0 };
    AP.ch = { level: "spring", idx: 0, placed: [], solved: false, msg: "" };
    AP.note = { id: null, keywords: "", lines: ["", "", ""], compared: false, msg: "" };
    if (AP.root) paint();
  }
  function debug() {
    return {
      view: AP.view, printMode: AP.printMode,
      ctp: { topicId: AP.ctp.topicId },
      pho: { tab: AP.pho.tab, wordIdx: AP.pho.wordIdx, quizIdx: AP.pho.quizIdx, quizPicked: AP.pho.quizPicked, phoneme: AP.pho.phoneme, msg: AP.pho.msg },
      ch: { level: AP.ch.level, idx: AP.ch.idx, placed: AP.ch.placed.slice(), solved: AP.ch.solved, drillId: chDrill().id },
      note: { id: AP.note.id, compared: AP.note.compared },
      stats: stats()
    };
  }

  function setPrintMode(mode) { AP.printMode = mode === "notes" ? "notes" : "ctp"; }

  global.KingApril32 = {
    mount: mount, mountPrint: mountPrint, reset: reset, stopAudio: stopAudio, debug: debug,
    openHub: openHub, openCtp: openCtp, openCtpTopic: openCtpTopic, openPhonics: openPhonics,
    openChunks: openChunks, openNotes: openNotes, openNoteDoc: openNoteDoc,
    chSetLevel: chSetLevel, phoSetTab: phoSetTab, setPrintMode: setPrintMode
  };
})(typeof window !== "undefined" ? window : globalThis);
