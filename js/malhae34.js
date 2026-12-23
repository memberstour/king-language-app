/* 킹링고 — v34 말해보카(epop.ai/ko) 팩 3종 + 주간 리그 & 캐릭터 성장 보드
 *  1) 📊 어휘력 측정 & CEFR 등급 게이지
 *     - 빠른 20문제 진단(적응형: 맞히면 레벨↑, 틀리면 레벨↓) → 레벨 1~30 · CEFR(A1/A2/B1/B2/C1) ·
 *       예상 어휘량을 게이지로 시각화하고 localStorage에 저장.
 *     - 이어서 실시간 레벨 조절 빈칸 퀴즈(한국어 뜻 + 문맥 빈칸). 정답/오답에 따라 레벨을 ±1 조정하고,
 *       틀린 단어는 간격 반복 복습 큐(KingStore.sip)에 자동 등록.
 *  2) 🧩 단어 카드 배열 문법 퀴즈 + 틀린 문법 핀셋 출제
 *     - 한국어 문장을 보고 섞인 단어 카드를 탭/배열해 영어 문장 완성. 틀린 문법 태그(시제·관사·수일치·전치사·
 *       조동사·to부정사·동명사·수동태·관계사·가정법·비교·의문문 어순)를 집계해 '취약 문법 핀셋 재출제' 제공.
 *       기존 서술형 문법(js/grammar.js) 화면으로 바로 이동하는 버튼도 연결.
 *  3) 🏆 주간 리그 & 캐릭터 성장 보드
 *     - 학습 XP(퀴즈·어휘 측정·서술형 문법·기존 코너 완료 시 적립되는 앱 XP)로 주간 리그 티어
 *       (브론즈→실버→골드→다이아→마스터) 진행도와 로컬 캐릭터 성장 단계(알→병아리→탐험가→챔프→전설) 표시.
 *     - 주간 목표 XP·연속 학습일·상위 % 가상 페이스메이커는 로컬 전용이며 실제 타 사용자 랭킹이 아님을
 *       화면에 명확히 표기합니다.
 * 데이터(KING_MALHAE34)와 화면(KingMalhae34)을 나누고, DOM에 의존하지 않는 계산은 그대로 시험할 수 있습니다.
 */
(function (global) {
  "use strict";

  function str(v) { return typeof v === "string" ? v : ""; }
  function numComma(n) {
    var s = String(Math.round(Number(n) || 0));
    var out = "";
    for (var i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += ",";
      out += s.charAt(i);
    }
    return out;
  }
  function clamp(n, a, b) { n = Number(n); if (!isFinite(n)) n = a; return Math.max(a, Math.min(b, n)); }
  function shuffle(list) {
    var arr = (list || []).slice();
    if (global.KingCore && global.KingCore.shuffle) return global.KingCore.shuffle(arr);
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function todayKey() {
    var C = global.KingCore;
    if (C && C.dateKey) return C.dateKey();
    try { return new Date().toISOString().slice(0, 10); } catch (e) { return "2026-01-01"; }
  }

  /* ============================================================
   * 1) 레벨 1~30 · CEFR 등급 밴드 · 예상 어휘량
   * ============================================================ */
  var LEVEL_MAX = 30;
  var CEFR_BANDS = [
    { cefr: "A1", name: "입문", from: 1, to: 4, desc: "기초 단어와 짧은 문장을 읽고 뜻을 잡아요.", vocabFrom: 300, vocabTo: 1000 },
    { cefr: "A2", name: "초급", from: 5, to: 10, desc: "일상 어휘와 기본 문장을 편하게 알아들어요.", vocabFrom: 1000, vocabTo: 2500 },
    { cefr: "B1", name: "중급", from: 11, to: 18, desc: "일상·업무 어휘를 문맥 속에서 추론해요.", vocabFrom: 2500, vocabTo: 5000 },
    { cefr: "B2", name: "중상급", from: 19, to: 25, desc: "뉴스·추상 개념 어휘까지 폭넓게 이해해요.", vocabFrom: 5000, vocabTo: 8000 },
    { cefr: "C1", name: "고급", from: 26, to: 30, desc: "학술·관용 표현과 미묘한 뉘앙스를 구분해요.", vocabFrom: 8000, vocabTo: 12000 }
  ];
  function bandOf(level) {
    var lv = clamp(Math.round(Number(level) || 1), 1, LEVEL_MAX);
    for (var i = 0; i < CEFR_BANDS.length; i++) if (lv >= CEFR_BANDS[i].from && lv <= CEFR_BANDS[i].to) return CEFR_BANDS[i];
    return CEFR_BANDS[CEFR_BANDS.length - 1];
  }
  function cefrOf(level) { return bandOf(level).cefr; }
  function vocabEstimate(level) {
    var lv = clamp(Math.round(Number(level) || 1), 1, LEVEL_MAX);
    var b = bandOf(lv);
    var span = Math.max(1, b.to - b.from);
    var v = b.vocabFrom + (b.vocabTo - b.vocabFrom) * ((lv - b.from) / span);
    return Math.round(v / 50) * 50;
  }
  function levelPct(level) { return Math.round(clamp(level, 1, LEVEL_MAX) / LEVEL_MAX * 100); }

  /* ---------- 어휘력 측정 문제 은행 — 10밴드 × 6단어 = 60단어 ---------- */
  var VOCAB_BANK = [
    { id: "v01", word: "apple", ko: "사과", level: 3, wrong: ["바나나", "포도", "우유"] },
    { id: "v02", word: "water", ko: "물", level: 3, wrong: ["불", "빵", "종이"] },
    { id: "v03", word: "happy", ko: "행복한", level: 3, wrong: ["슬픈", "화난", "배고픈"] },
    { id: "v04", word: "school", ko: "학교", level: 3, wrong: ["병원", "시장", "공원"] },
    { id: "v05", word: "family", ko: "가족", level: 3, wrong: ["친구", "이웃", "손님"] },
    { id: "v06", word: "dog", ko: "개", level: 3, wrong: ["고양이", "새", "물고기"] },

    { id: "v07", word: "morning", ko: "아침", level: 6, wrong: ["저녁", "점심", "새벽"] },
    { id: "v08", word: "hungry", ko: "배고픈", level: 6, wrong: ["목마른", "피곤한", "졸린"] },
    { id: "v09", word: "quiet", ko: "조용한", level: 6, wrong: ["시끄러운", "빠른", "넓은"] },
    { id: "v10", word: "street", ko: "거리", level: 6, wrong: ["계단", "지붕", "주머니"] },
    { id: "v11", word: "invite", ko: "초대하다", level: 6, wrong: ["거절하다", "약속하다", "방문하다"] },
    { id: "v12", word: "answer", ko: "대답하다", level: 6, wrong: ["질문하다", "숨다", "웃다"] },

    { id: "v13", word: "arrive", ko: "도착하다", level: 9, wrong: ["출발하다", "출장 가다", "기다리다"] },
    { id: "v14", word: "decide", ko: "결정하다", level: 9, wrong: ["거절하다", "설명하다", "빌리다"] },
    { id: "v15", word: "enjoy", ko: "즐기다", level: 9, wrong: ["참다", "그만두다", "잊다"] },
    { id: "v16", word: "advice", ko: "조언", level: 9, wrong: ["소문", "부탁", "칭찬"] },
    { id: "v17", word: "improve", ko: "향상시키다", level: 9, wrong: ["악화시키다", "줄이다", "복사하다"] },
    { id: "v18", word: "borrow", ko: "빌리다", level: 9, wrong: ["갚다", "사다", "팔다"] },

    { id: "v19", word: "habit", ko: "습관", level: 12, wrong: ["취미", "재능", "운동"] },
    { id: "v20", word: "polite", ko: "예의 바른", level: 12, wrong: ["무례한", "게으른", "정직한"] },
    { id: "v21", word: "repair", ko: "수리하다", level: 12, wrong: ["망가뜨리다", "버리다", "청소하다"] },
    { id: "v22", word: "journey", ko: "여정·여행", level: 12, wrong: ["지도", "짐", "티켓"] },
    { id: "v23", word: "comfortable", ko: "편안한", level: 12, wrong: ["불편한", "위험한", "급한"] },
    { id: "v24", word: "suggest", ko: "제안하다", level: 12, wrong: ["명령하다", "사과하다", "약속하다"] },

    { id: "v25", word: "achieve", ko: "성취하다", level: 15, wrong: ["포기하다", "회피하다", "지연하다"] },
    { id: "v26", word: "reduce", ko: "줄이다", level: 15, wrong: ["늘리다", "측정하다", "나누다"] },
    { id: "v27", word: "opportunity", ko: "기회", level: 15, wrong: ["위험", "의무", "책임"] },
    { id: "v28", word: "environment", ko: "환경", level: 15, wrong: ["장비", "실험", "경기"] },
    { id: "v29", word: "available", ko: "이용 가능한", level: 15, wrong: ["불가능한", "필수적인", "오래된"] },
    { id: "v30", word: "experience", ko: "경험", level: 15, wrong: ["증거", "결론", "소망"] },

    { id: "v31", word: "influence", ko: "영향을 주다", level: 18, wrong: ["무시하다", "측정하다", "숨기다"] },
    { id: "v32", word: "participate", ko: "참여하다", level: 18, wrong: ["탈퇴하다", "거부하다", "관찰하다"] },
    { id: "v33", word: "responsible", ko: "책임이 있는", level: 18, wrong: ["무관한", "부정확한", "충분한"] },
    { id: "v34", word: "recommend", ko: "추천하다", level: 18, wrong: ["금지하다", "의심하다", "취소하다"] },
    { id: "v35", word: "evidence", ko: "증거", level: 18, wrong: ["의견", "소문", "약속"] },
    { id: "v36", word: "convenient", ko: "편리한", level: 18, wrong: ["번거로운", "위험한", "정확한"] },

    { id: "v37", word: "inevitable", ko: "불가피한", level: 21, wrong: ["예상 밖의", "자발적인", "일시적인"] },
    { id: "v38", word: "controversial", ko: "논란의 여지가 있는", level: 21, wrong: ["만장일치인", "평범한", "오래된"] },
    { id: "v39", word: "plausible", ko: "그럴듯한", level: 21, wrong: ["터무니없는", "확실한", "무관한"] },
    { id: "v40", word: "substantial", ko: "상당한", level: 21, wrong: ["미미한", "일시적인", "부정적인"] },
    { id: "v41", word: "reluctant", ko: "꺼리는", level: 21, wrong: ["열정적인", "즉각적인", "우연한"] },
    { id: "v42", word: "emphasize", ko: "강조하다", level: 21, wrong: ["축소하다", "모호하게 하다", "무시하다"] },

    { id: "v43", word: "compelling", ko: "설득력 있는", level: 24, wrong: ["지루한", "애매한", "불친절한"] },
    { id: "v44", word: "versatile", ko: "다재다능한", level: 24, wrong: ["단조로운", "고집스러운", "서투른"] },
    { id: "v45", word: "meticulous", ko: "꼼꼼한", level: 24, wrong: ["대충하는", "충동적인", "느긋한"] },
    { id: "v46", word: "deteriorate", ko: "악화되다", level: 24, wrong: ["개선되다", "안정되다", "확대되다"] },
    { id: "v47", word: "accommodate", ko: "수용하다", level: 24, wrong: ["거부하다", "축소하다", "지연하다"] },
    { id: "v48", word: "ambiguous", ko: "모호한", level: 24, wrong: ["명백한", "구체적인", "일관된"] },

    { id: "v49", word: "ubiquitous", ko: "어디에나 있는", level: 27, wrong: ["극히 드문", "일시적인", "인위적인"] },
    { id: "v50", word: "pragmatic", ko: "실용적인", level: 27, wrong: ["이론적인", "감상적인", "충동적인"] },
    { id: "v51", word: "scrutinize", ko: "면밀히 조사하다", level: 27, wrong: ["대충 넘기다", "칭찬하다", "미루다"] },
    { id: "v52", word: "alleviate", ko: "완화하다", level: 27, wrong: ["악화시키다", "유발하다", "방치하다"] },
    { id: "v53", word: "coherent", ko: "일관성 있는", level: 27, wrong: ["산만한", "모순된", "단편적인"] },
    { id: "v54", word: "disseminate", ko: "널리 퍼뜨리다", level: 27, wrong: ["비밀로 하다", "거두어들이다", "왜곡하다"] },

    { id: "v55", word: "ephemeral", ko: "덧없이 짧은", level: 30, wrong: ["영원한", "반복적인", "현실적인"] },
    { id: "v56", word: "quintessential", ko: "전형적인", level: 30, wrong: ["예외적인", "부차적인", "불규칙한"] },
    { id: "v57", word: "exacerbate", ko: "악화시키다", level: 30, wrong: ["완화하다", "해결하다", "중재하다"] },
    { id: "v58", word: "acquiesce", ko: "마지못해 동의하다", level: 30, wrong: ["강하게 반대하다", "먼저 제안하다", "오해하다"] },
    { id: "v59", word: "corroborate", ko: "뒷받침하다", level: 30, wrong: ["반박하다", "과장하다", "숨기다"] },
    { id: "v60", word: "nuance", ko: "미묘한 차이", level: 30, wrong: ["커다란 오류", "직접적인 명령", "단순한 규칙"] }
  ];
  VOCAB_BANK.forEach(function (w) { w.cefr = cefrOf(w.level); });

  /* ---------- 빈칸 퀴즈 — 10밴드 × 4문장 = 40문장 ---------- */
  var CLOZE_BANK = [
    { id: "c01", level: 3, word: "water", ko: "물", sentence: "I drink ___ every morning.", wrong: ["bread", "fire", "paper"] },
    { id: "c02", level: 3, word: "friend", ko: "친구", sentence: "She is my best ___.", wrong: ["school", "price", "noise"] },
    { id: "c03", level: 3, word: "school", ko: "학교", sentence: "My sister goes to ___ by bus.", wrong: ["market", "hospital", "park"] },
    { id: "c04", level: 3, word: "hungry", ko: "배고픈", sentence: "I am ___ because I didn't eat lunch.", wrong: ["sleepy", "angry", "busy"] },

    { id: "c05", level: 6, word: "quiet", ko: "조용한", sentence: "Please be ___ in the library.", wrong: ["fast", "wide", "hungry"] },
    { id: "c06", level: 6, word: "invite", ko: "초대하다", sentence: "Can I ___ you to my birthday party?", wrong: ["answer", "borrow", "arrive"] },
    { id: "c07", level: 6, word: "street", ko: "거리", sentence: "I walk along this ___ every evening.", wrong: ["roof", "pocket", "stair"] },
    { id: "c08", level: 6, word: "morning", ko: "아침", sentence: "It is cold in the ___.", wrong: ["answer", "advice", "journey"] },

    { id: "c09", level: 9, word: "arrive", ko: "도착하다", sentence: "The train will ___ at 9 a.m.", wrong: ["decide", "borrow", "improve"] },
    { id: "c10", level: 9, word: "decide", ko: "결정하다", sentence: "We need to ___ where to go.", wrong: ["arrive", "borrow", "repair"] },
    { id: "c11", level: 9, word: "enjoy", ko: "즐기다", sentence: "I ___ reading comic books.", wrong: ["borrow", "arrive", "suggest"] },
    { id: "c12", level: 9, word: "advice", ko: "조언", sentence: "My teacher gave me good ___.", wrong: ["street", "habit", "journey"] },

    { id: "c13", level: 12, word: "habit", ko: "습관", sentence: "Reading every night is a good ___.", wrong: ["journey", "advice", "repair"] },
    { id: "c14", level: 12, word: "polite", ko: "예의 바른", sentence: "It is ___ to say thank you.", wrong: ["hungry", "quiet", "comfortable"] },
    { id: "c15", level: 12, word: "repair", ko: "수리하다", sentence: "My bike is broken. I need to ___ it.", wrong: ["invite", "borrow", "suggest"] },
    { id: "c16", level: 12, word: "journey", ko: "여정", sentence: "It was a long ___ from Seoul to Busan.", wrong: ["habit", "street", "advice"] },

    { id: "c17", level: 15, word: "achieve", ko: "성취하다", sentence: "She worked hard to ___ her goal.", wrong: ["reduce", "borrow", "repair"] },
    { id: "c18", level: 15, word: "reduce", ko: "줄이다", sentence: "We should ___ the use of plastic bags.", wrong: ["achieve", "suggest", "invite"] },
    { id: "c19", level: 15, word: "opportunity", ko: "기회", sentence: "This is a great ___ to learn English.", wrong: ["evidence", "habit", "street"] },
    { id: "c20", level: 15, word: "environment", ko: "환경", sentence: "We need to protect the ___.", wrong: ["journey", "advice", "answer"] },

    { id: "c21", level: 18, word: "available", ko: "이용 가능한", sentence: "Is this seat still ___?", wrong: ["polite", "quiet", "hungry"] },
    { id: "c22", level: 18, word: "experience", ko: "경험", sentence: "She has a lot of ___ in teaching.", wrong: ["evidence", "answer", "journey"] },
    { id: "c23", level: 18, word: "influence", ko: "영향을 주다", sentence: "Parents ___ children in many ways.", wrong: ["participate", "borrow", "repair"] },
    { id: "c24", level: 18, word: "participate", ko: "참여하다", sentence: "Everyone can ___ in the school festival.", wrong: ["influence", "invite", "suggest"] },

    { id: "c25", level: 21, word: "recommend", ko: "추천하다", sentence: "You should ___ a doctor you trust.", wrong: ["influence", "participate", "achieve"] },
    { id: "c26", level: 21, word: "evidence", ko: "증거", sentence: "There is clear ___ that he was at home.", wrong: ["influence", "opportunity", "journey"] },
    { id: "c27", level: 21, word: "convenient", ko: "편리한", sentence: "The new app is very ___ to use.", wrong: ["responsible", "available", "substantial"] },
    { id: "c28", level: 21, word: "responsible", ko: "책임이 있는", sentence: "Everyone is ___ for keeping the classroom clean.", wrong: ["convenient", "available", "polite"] },

    { id: "c29", level: 24, word: "exacerbate", ko: "악화시키다", sentence: "Delaying the decision will only ___ the problem.", wrong: ["alleviate", "accommodate", "corroborate"] },
    { id: "c30", level: 24, word: "compelling", ko: "설득력 있는", sentence: "She gave a ___ argument that convinced everyone.", wrong: ["ambiguous", "versatile", "reluctant"] },
    { id: "c31", level: 24, word: "meticulous", ko: "꼼꼼한", sentence: "He checked every detail in a ___ way.", wrong: ["ambiguous", "reluctant", "controversial"] },
    { id: "c32", level: 24, word: "accommodate", ko: "수용하다", sentence: "The hotel can ___ up to 500 guests.", wrong: ["deteriorate", "emphasize", "scrutinize"] },

    { id: "c33", level: 27, word: "ubiquitous", ko: "어디에나 있는", sentence: "Smartphones are ___ in modern life.", wrong: ["ephemeral", "ambiguous", "reluctant"] },
    { id: "c34", level: 27, word: "pragmatic", ko: "실용적인", sentence: "We need a ___ solution, not a perfect one.", wrong: ["coherent", "versatile", "meticulous"] },
    { id: "c35", level: 27, word: "alleviate", ko: "완화하다", sentence: "The medicine helped ___ her pain.", wrong: ["exacerbate", "scrutinize", "disseminate"] },
    { id: "c36", level: 27, word: "coherent", ko: "일관성 있는", sentence: "Please give me a ___ explanation.", wrong: ["ambiguous", "controversial", "reluctant"] },

    { id: "c37", level: 30, word: "ephemeral", ko: "덧없이 짧은", sentence: "The fame of online trends is often ___.", wrong: ["ubiquitous", "pragmatic", "coherent"] },
    { id: "c38", level: 30, word: "quintessential", ko: "전형적인", sentence: "This dish is the ___ taste of Korea.", wrong: ["ephemeral", "ambiguous", "reluctant"] },
    { id: "c39", level: 30, word: "exacerbate", ko: "악화시키다", sentence: "Poor sleep can ___ stress.", wrong: ["alleviate", "corroborate", "disseminate"] },
    { id: "c40", level: 30, word: "acquiesce", ko: "마지못해 동의하다", sentence: "He seemed to ___ to the plan without protest.", wrong: ["corroborate", "scrutinize", "emphasize"] }
  ];
  CLOZE_BANK.forEach(function (c) { c.cefr = cefrOf(c.level); });

  /* ============================================================
   * 2) 단어 카드 배열 문법 퀴즈 — 12태그 × 2문항 = 24문항
   * ============================================================ */
  var GRAMMAR_TAGS = {
    tense: "시제", article: "관사", agreement: "수일치", preposition: "전치사", modal: "조동사", infinitive: "to부정사",
    gerund: "동명사", passive: "수동태", relative: "관계사", subjunctive: "가정법", comparative: "비교", question: "의문문 어순"
  };
  var WORD_QUIZ = [
    {
      id: "wq-t1", tag: "tense", ko: "나는 어제 그 영화를 봤어요.",
      answer: ["I", "watched", "the", "movie", "yesterday"],
      traps: [{ chip: "watch", why: "어제 일이라 과거형 watched를 써요." }],
      rule: "yesterday가 있으면 동사를 과거형으로 써요."
    },
    {
      id: "wq-t2", tag: "tense", ko: "그녀는 지금 음악을 듣고 있어요.",
      answer: ["She", "is", "listening", "to", "music", "now"],
      traps: [{ chip: "listens", why: "지금 하고 있는 일이라 is listening이에요. listens는 습관이에요." }],
      rule: "지금 하는 일: be + 동사-ing (now)."
    },
    {
      id: "wq-a1", tag: "article", ko: "나는 사과 하나를 샀어요.",
      answer: ["I", "bought", "an", "apple"],
      traps: [{ chip: "a", why: "apple은 모음 소리로 시작해 an apple이에요." }],
      rule: "모음 소리 앞에는 an. (an apple / a pear)"
    },
    {
      id: "wq-a2", tag: "article", ko: "그 소년은 훌륭한 선수예요.",
      answer: ["The", "boy", "is", "a", "great", "player"],
      traps: [{ chip: "an", why: "great은 자음 소리로 시작해 a great player예요." }],
      rule: "자음 소리 앞에는 a, 모음 소리 앞에는 an."
    },
    {
      id: "wq-s1", tag: "agreement", ko: "그 학생들은 버스를 타요.",
      answer: ["The", "students", "take", "the", "bus"],
      traps: [{ chip: "takes", why: "students는 복수라 동사원형 take를 써요." }],
      rule: "복수 주어 + 동사원형. (The students take)"
    },
    {
      id: "wq-s2", tag: "agreement", ko: "내 동생은 매일 우유를 마셔요.",
      answer: ["My", "brother", "drinks", "milk", "every", "day"],
      traps: [{ chip: "drink", why: "brother는 3인칭 단수라 drinks예요." }],
      rule: "3인칭 단수(he·she·it) 현재형에는 -s."
    },
    {
      id: "wq-p1", tag: "preposition", ko: "나는 월요일에 도서관에 가요.",
      answer: ["I", "go", "to", "the", "library", "on", "Monday"],
      traps: [{ chip: "in", why: "요일 앞에는 on을 써요. in은 달·계절에 써요." }],
      rule: "on + 요일 / in + 달·계절."
    },
    {
      id: "wq-p2", tag: "preposition", ko: "그는 밤 아홉 시에 자요.",
      answer: ["He", "sleeps", "at", "nine", "at", "night"],
      traps: [{ chip: "on", why: "시각 앞에는 at을 써요. on은 요일·날짜에 써요." }],
      rule: "at + 시각 / at night."
    },
    {
      id: "wq-m1", tag: "modal", ko: "너는 교실에서 뛰면 안 돼요.",
      answer: ["You", "must", "not", "run", "in", "the", "classroom"],
      traps: [{ chip: "to run", why: "조동사 must 뒤에는 to 없이 동사원형이에요." }],
      rule: "조동사(must·can·should) + 동사원형."
    },
    {
      id: "wq-m2", tag: "modal", ko: "그녀는 피아노를 칠 수 있어요.",
      answer: ["She", "can", "play", "the", "piano"],
      traps: [{ chip: "plays", why: "can 뒤에는 동사원형 play를 써요." }],
      rule: "can + 동사원형 (−s를 붙이지 않아요)."
    },
    {
      id: "wq-i1", tag: "infinitive", ko: "나는 그녀를 돕고 싶어요.",
      answer: ["I", "want", "to", "help", "her"],
      traps: [{ chip: "helping", why: "want 뒤에는 to부정사 to help를 써요." }],
      rule: "want + to + 동사원형."
    },
    {
      id: "wq-i2", tag: "infinitive", ko: "우리는 내일 떠나기로 계획했어요.",
      answer: ["We", "plan", "to", "leave", "tomorrow"],
      traps: [{ chip: "leaving", why: "plan 뒤에는 to부정사 to leave를 써요." }],
      rule: "plan + to + 동사원형."
    },
    {
      id: "wq-g1", tag: "gerund", ko: "그는 수영을 끝냈어요.",
      answer: ["He", "finished", "swimming"],
      traps: [{ chip: "to swim", why: "finish 뒤에는 동명사(-ing)를 써요." }],
      rule: "finish/enjoy/quit + 동사-ing."
    },
    {
      id: "wq-g2", tag: "gerund", ko: "그녀는 그림 그리기를 즐겨요.",
      answer: ["She", "enjoys", "drawing", "pictures"],
      traps: [{ chip: "to draw", why: "enjoy 뒤에는 동명사 drawing을 써요." }],
      rule: "enjoy + 동사-ing."
    },
    {
      id: "wq-v1", tag: "passive", ko: "이 집은 1980년에 지어졌어요.",
      answer: ["This", "house", "was", "built", "in", "1980"],
      traps: [{ chip: "build", why: "수동태는 be + 과거분사라 was built예요." }],
      rule: "수동태: be + 과거분사 (build → built)."
    },
    {
      id: "wq-v2", tag: "passive", ko: "그 노래는 많은 사람들에게 사랑받아요.",
      answer: ["The", "song", "is", "loved", "by", "many", "people"],
      traps: [{ chip: "loves", why: "수동태는 be + 과거분사 is loved예요." }],
      rule: "수동태: be + 과거분사 + by ~."
    },
    {
      id: "wq-r1", tag: "relative", ko: "책을 쓰는 작가가 유명해요.",
      answer: ["The", "writer", "who", "writes", "books", "is", "famous"],
      traps: [{ chip: "which", why: "사람(writer)을 꾸밀 때는 who를 써요." }],
      rule: "사람 + who + 동사 / 사물 + which + 동사."
    },
    {
      id: "wq-r2", tag: "relative", ko: "이것은 내가 어제 산 카메라예요.",
      answer: ["This", "is", "the", "camera", "which", "I", "bought", "yesterday"],
      traps: [{ chip: "who", why: "사물(camera)에는 which를 써요." }],
      rule: "사물 + which + 주어 + 동사."
    },
    {
      id: "wq-j1", tag: "subjunctive", ko: "내가 새라면 너에게 날아갈 거예요.",
      answer: ["If", "I", "were", "a", "bird", "I", "would", "fly", "to", "you"],
      traps: [{ chip: "was", why: "가정법 과거에서는 I여도 were를 써요." }, { chip: "will", why: "가정의 결과는 would + 동사원형으로 말해요." }],
      rule: "If + 주어 + were, 주어 + would + 동사원형."
    },
    {
      id: "wq-j2", tag: "subjunctive", ko: "나는 더 많은 시간이 있었으면 좋겠어요.",
      answer: ["I", "wish", "I", "had", "more", "time"],
      traps: [{ chip: "have", why: "I wish 뒤에는 과거형 had를 써요." }],
      rule: "I wish + 주어 + 과거형: 지금과 다른 소망."
    },
    {
      id: "wq-c1", tag: "comparative", ko: "이 커피는 저 커피보다 뜨거워요.",
      answer: ["This", "coffee", "is", "hotter", "than", "that", "coffee"],
      traps: [{ chip: "hot", why: "비교할 때는 비교급 hotter를 써요." }],
      rule: "비교급 + than. (hot → hotter)"
    },
    {
      id: "wq-c2", tag: "comparative", ko: "오늘은 어제만큼 바빠요.",
      answer: ["Today", "is", "as", "busy", "as", "yesterday"],
      traps: [{ chip: "busier", why: "as ~ as 사이에는 원급 busy를 써요." }],
      rule: "as + 원급 + as: ~만큼 …하다."
    },
    {
      id: "wq-q1", tag: "question", ko: "너는 어디에 사니?",
      answer: ["Where", "do", "you", "live"],
      traps: [{ chip: "lives", why: "의문문에서 do 뒤에는 동사원형 live를 써요." }],
      rule: "의문사 + do/does + 주어 + 동사원형."
    },
    {
      id: "wq-q2", tag: "question", ko: "그녀는 무엇을 좋아해?",
      answer: ["What", "does", "she", "like"],
      traps: [{ chip: "likes", why: "does 뒤에는 동사원형 like를 써요." }],
      rule: "의문사 + does + 주어 + 동사원형."
    }
  ];
  var WQ_BY_ID = {};
  WORD_QUIZ.forEach(function (q) { q.tagKo = GRAMMAR_TAGS[q.tag] || q.tag; WQ_BY_ID[q.id] = q; });

  /* ============================================================
   * 3) 주간 리그 티어 · 캐릭터 성장 단계
   * ============================================================ */
  var LEAGUES = [
    { id: "bronze", name: "브론즈", emoji: "🥉", min: 0, max: 199 },
    { id: "silver", name: "실버", emoji: "🥈", min: 200, max: 499 },
    { id: "gold", name: "골드", emoji: "🥇", min: 500, max: 999 },
    { id: "diamond", name: "다이아", emoji: "💎", min: 1000, max: 1799 },
    { id: "master", name: "마스터", emoji: "👑", min: 1800, max: null }
  ];
  var WEEK_GOAL = 300;
  var CHARACTERS = [
    { stage: 0, emoji: "🥚", name: "알", minXp: 0, desc: "학습을 시작한 새싹 알" },
    { stage: 1, emoji: "🐣", name: "병아리", minXp: 100, desc: "XP 100을 모아 껍질을 깼어요" },
    { stage: 2, emoji: "🐥", name: "탐험가", minXp: 300, desc: "XP 300 · 어휘의 세계로 탐험" },
    { stage: 3, emoji: "🦅", name: "챔프", minXp: 700, desc: "XP 700 · 날개를 단 챔프" },
    { stage: 4, emoji: "👑", name: "전설", minXp: 1500, desc: "XP 1500 · 리그의 전설" }
  ];
  function leagueOf(xp) {
    var v = Math.max(0, Math.floor(Number(xp) || 0));
    var idx = 0;
    for (var i = 0; i < LEAGUES.length; i++) if (v >= LEAGUES[i].min) idx = i;
    var cur = LEAGUES[idx], next = LEAGUES[idx + 1] || null;
    var pct = cur.max == null ? 100 : clamp(Math.round((v - cur.min) / (cur.max + 1 - cur.min) * 100), 0, 100);
    return {
      idx: idx, id: cur.id, name: cur.name, emoji: cur.emoji, min: cur.min, max: cur.max,
      xp: v, pct: pct,
      next: next ? { id: next.id, name: next.name, emoji: next.emoji, min: next.min } : null,
      toNext: next ? Math.max(0, next.min - v) : 0
    };
  }
  function characterOf(totalXp) {
    var xp = Math.max(0, Math.floor(Number(totalXp) || 0));
    var idx = 0;
    for (var i = 0; i < CHARACTERS.length; i++) if (xp >= CHARACTERS[i].minXp) idx = i;
    var cur = CHARACTERS[idx], next = CHARACTERS[idx + 1] || null;
    var pct = next ? clamp(Math.round((xp - cur.minXp) / (next.minXp - cur.minXp) * 100), 0, 100) : 100;
    return {
      stage: cur.stage, emoji: cur.emoji, name: cur.name, desc: cur.desc, minXp: cur.minXp,
      xp: xp, pct: pct,
      next: next ? { stage: next.stage, emoji: next.emoji, name: next.name, minXp: next.minXp } : null,
      toNext: next ? Math.max(0, next.minXp - xp) : 0
    };
  }
  /** 이번 주(월~일) XP — 앱의 일별 XP 기록(KingStore.get().daily)에서 합산합니다. */
  function weekInfo() {
    var C = global.KingCore;
    var today = todayKey();
    var dow = 0;
    try { dow = (new Date(today + "T00:00:00").getDay() + 6) % 7; } catch (e) { dow = 0; }
    var mon = C && C.addDays ? C.addDays(today, -dow) : today;
    var st = global.KingStore && global.KingStore.get ? global.KingStore.get() : { daily: {} };
    var days = [], sum = 0;
    for (var i = 0; i < 7; i++) {
      var key = C && C.addDays ? C.addDays(mon, i) : today;
      var xp = Math.max(0, Math.floor(Number(st.daily && st.daily[key]) || 0));
      days.push({ key: key, wd: i, xp: xp, future: key > today, today: key === today });
      sum += xp;
    }
    return { weekStart: mon, today: today, dow: dow, days: days, xp: sum, goal: WEEK_GOAL };
  }
  var PACE_PARTICIPANTS = [
    { name: "가상 학습자 하나", goal: 520 },
    { name: "가상 학습자 둘", goal: 380 },
    { name: "가상 학습자 셋", goal: 300 },
    { name: "가상 학습자 넷", goal: 180 },
    { name: "가상 학습자 다섯", goal: 90 }
  ];
  /** 로컬 전용 가상 리그 — 실제 타 사용자 랭킹이 아니에요. 권장 목표 기준의 가상 페이스메이커와만 비교합니다. */
  function virtualLeague(week) {
    var w = week || weekInfo();
    var elapsed = clamp((w.dow + 0.6) / 7, 0, 1);
    var rows = PACE_PARTICIPANTS.map(function (p) {
      return { name: p.name, virtual: true, goal: p.goal, xp: Math.round(p.goal * elapsed) };
    });
    rows.push({ name: "나 (실제 기록)", virtual: false, goal: w.goal, xp: w.xp, me: true });
    rows.sort(function (a, b) { return b.xp - a.xp || (a.me ? -1 : 1); });
    var rank = 1;
    rows.forEach(function (r, i) { if (r.me) rank = i + 1; });
    var topPct = Math.max(1, Math.round(rank / rows.length * 100));
    return { rows: rows, rank: rank, total: rows.length, topPct: topPct, virtual: true };
  }

  /* ============================================================
   * 상태
   * ============================================================ */
  var VOCAB_TEST_SIZE = 20;
  var VOCAB_START_LEVEL = 8;
  var WQ_SET_SIZE = 5;
  var M = { deps: null, root: null, tab: "vocab" };
  var V = { phase: "intro", idx: 0, est: VOCAB_START_LEVEL, used: {}, current: null, choices: [], chosen: null, correct: 0, lastDelta: null, result: null, answers: [] };
  var CL = { asked: 0, right: 0, used: {}, current: null, choices: [], chosen: null, result: null };
  var WQ = { phase: "hub", setIds: [], idx: 0, order: [], slots: [], result: null, msg: "", sessionRight: 0, sessionTotal: 0, sessionTags: {}, pin: false, hadWrong: false };

  function S() { return global.KingStore || null; }
  function store() { return S() && S().malhae34 ? S().malhae34 : null; }
  function data() {
    var st = store();
    if (st && st.get) { try { return st.get(); } catch (e) { /* noop */ } }
    return null;
  }
  function D() { return M.deps || {}; }
  function toast(msg) { if (D().toast) { try { D().toast(msg); } catch (e) { /* noop */ } } }
  function beep(kind) { if (D().beep) { try { D().beep(kind); } catch (e) { /* noop */ } } }
  function confetti() { if (D().confetti) { try { D().confetti(); } catch (e) { /* noop */ } } }
  function addXp(n) { if (D().addXp) { try { D().addXp(n); } catch (e) { /* noop */ } } }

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
        } else if (k === "style") node.setAttribute("style", String(v));
        else if (k === "disabled") { node.disabled = !!v; if (v) node.setAttribute("disabled", ""); }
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
  function scrollTop() {
    try {
      var m = global.document.getElementById ? global.document.getElementById("main") : null;
      if (m) m.scrollTop = 0;
    } catch (e) { /* noop */ }
  }

  /* ============================================================
   * 어휘력 측정 (적응형 20문제)
   * ============================================================ */
  function nearestUnused(bank, level, used) {
    var best = null, bestD = Infinity;
    for (var i = 0; i < bank.length; i++) {
      var it = bank[i];
      if (used && used[it.id]) continue;
      var d = Math.abs(it.level - level);
      if (d < bestD) { bestD = d; best = it; }
    }
    return best;
  }
  function vocabChoices(it) { return shuffle([it.ko].concat(it.wrong || [])); }
  function nextVocabQuestion() {
    var it = nearestUnused(VOCAB_BANK, V.est, V.used);
    if (!it) { V.used = {}; it = nearestUnused(VOCAB_BANK, V.est, V.used); }
    V.used[it.id] = true;
    V.current = it;
    V.choices = vocabChoices(it);
    V.chosen = null;
    V.lastDelta = null;
  }
  function startVocab() {
    V = { phase: "run", idx: 0, est: VOCAB_START_LEVEL, used: {}, current: null, choices: [], chosen: null, correct: 0, lastDelta: null, result: null, answers: [] };
    nextVocabQuestion();
    M.tab = "vocab";
    paint(); scrollTop();
  }
  function vocabAnswer(i) {
    if (V.phase !== "run" || !V.current || V.chosen != null) return;
    var idx = Math.floor(Number(i));
    if (!isFinite(idx) || idx < 0 || idx >= V.choices.length) return;
    var ok = V.choices[idx] === V.current.ko;
    V.chosen = idx;
    if (ok) V.correct += 1;
    V.answers.push({ id: V.current.id, ok: ok });
    var before = V.est;
    V.est = clamp(V.est + (ok ? 3 : -3), 1, LEVEL_MAX);
    V.lastDelta = { ok: ok, before: before, after: V.est };
    beep(ok ? "correct" : "wrong");
    paint();
  }
  function vocabNext() {
    if (V.phase !== "run") return;
    if (V.idx >= VOCAB_TEST_SIZE - 1) { finishVocab(); return; }
    V.idx += 1;
    nextVocabQuestion();
    paint(); scrollTop();
  }
  function finishVocab() {
    var level = clamp(V.est, 1, LEVEL_MAX);
    var band = bandOf(level);
    var res = {
      asked: VOCAB_TEST_SIZE, correct: V.correct, level: level, cefr: band.cefr,
      estimate: vocabEstimate(level), accuracy: Math.round(V.correct / VOCAB_TEST_SIZE * 100)
    };
    if (store() && store().saveVocab) { try { store().saveVocab(res); } catch (e) { /* noop */ } }
    V.result = res;
    V.phase = "result";
    addXp(20);
    confetti();
    beep("win");
    paint(); scrollTop();
  }

  /* ============================================================
   * 실시간 레벨 조절 빈칸 퀴즈
   * ============================================================ */
  function startClozeQuestion() {
    var d = data();
    var level = d ? d.level : VOCAB_START_LEVEL;
    var it = nearestUnused(CLOZE_BANK, level, CL.used);
    if (!it) { CL.used = {}; it = nearestUnused(CLOZE_BANK, level, CL.used); }
    CL.used[it.id] = true;
    CL.current = it;
    CL.choices = shuffle([it.word].concat(it.wrong));
    CL.chosen = null;
    CL.result = null;
  }
  function ensureCloze() { if (!CL.current) startClozeQuestion(); }
  function resetClozeSession() { CL.asked = 0; CL.right = 0; CL.used = {}; CL.current = null; CL.choices = []; CL.chosen = null; CL.result = null; startClozeQuestion(); }
  function clozeAnswer(i) {
    if (!CL.current || CL.chosen != null) return;
    var idx = Math.floor(Number(i));
    if (!isFinite(idx) || idx < 0 || idx >= CL.choices.length) return;
    var word = CL.choices[idx];
    var ok = word === CL.current.word;
    CL.chosen = idx;
    var res = store() && store().cloze ? store().cloze(ok) : { ok: ok, before: 0, level: 0, delta: 0 };
    CL.asked += 1;
    if (ok) CL.right += 1;
    CL.result = { ok: ok, word: word, answer: CL.current.word, before: res.before, level: res.level, delta: res.delta };
    if (!ok) {
      var full = CL.current.sentence.replace("___", CL.current.word);
      if (S() && S().sip && S().sip.add) {
        try {
          S().sip.add({
            id: "mh-cloze-" + CL.current.id, lang: "en", source: "malhae34", kind: "word",
            ask: "빈칸에 알맞은 단어를 고르세요", prompt: CL.current.sentence.replace("___", "____"),
            sub: CL.current.ko, answer: CL.current.word, choices: CL.choices.slice(),
            note: full + " — " + CL.current.ko, speak: full, unitNo: 0
          });
        } catch (e) { /* noop */ }
      }
    } else { addXp(2); }
    beep(ok ? "correct" : "wrong");
    paint();
  }
  function clozeNext() { startClozeQuestion(); paint(); scrollTop(); }

  /* ============================================================
   * 단어 카드 배열 문법 퀴즈
   * ============================================================ */
  function wordItemById(id) { return WQ_BY_ID[str(id)] || null; }
  function wqOrderFor(item) {
    var list = [];
    item.answer.forEach(function (w, i) { list.push({ uid: "a" + i, text: w, ok: true }); });
    (item.traps || []).forEach(function (t, j) { list.push({ uid: "t" + j, text: t.chip, ok: false, why: t.why }); });
    return shuffle(list);
  }
  function setupWordQuestion() {
    var item = wordItemById(WQ.setIds[WQ.idx]);
    if (!item) { WQ.phase = "result"; return; }
    WQ.order = wqOrderFor(item);
    WQ.slots = new Array(item.answer.length).fill(null);
    WQ.result = null;
    WQ.hadWrong = false;
  }
  function startWordSet(mode) {
    var weak = store() && store().weakTags ? store().weakTags(3) : [];
    var weakIds = weak.map(function (t) { return t.id; });
    var pin = WORD_QUIZ.filter(function (it) { return weakIds.indexOf(it.tag) >= 0; });
    var items = [];
    if (mode === "pin") {
      if (!pin.length) {
        WQ.msg = "아직 취약 문법 태그가 없어요. 카드 배열을 먼저 풀어 보세요.";
        WQ.phase = "hub"; paint(); return;
      }
      items = shuffle(pin).slice(0, WQ_SET_SIZE);
    } else {
      var first = shuffle(pin);
      var rest = shuffle(WORD_QUIZ.filter(function (it) { return weakIds.indexOf(it.tag) < 0; }));
      items = first.concat(rest).slice(0, WQ_SET_SIZE);
    }
    WQ.phase = "run"; WQ.pin = mode === "pin"; WQ.msg = "";
    WQ.setIds = items.map(function (it) { return it.id; });
    WQ.idx = 0; WQ.sessionRight = 0; WQ.sessionTotal = 0; WQ.sessionTags = {};
    if (store() && store().wordRun) { try { store().wordRun(); } catch (e) { /* noop */ } }
    setupWordQuestion();
    paint(); scrollTop();
  }
  function wqPick(uid) {
    if (WQ.phase !== "run" || !WQ.slots) return;
    if (WQ.result && WQ.result.ok) return;
    if (WQ.slots.indexOf(uid) >= 0) return;
    var hole = WQ.slots.indexOf(null);
    if (hole < 0) { toast("자리가 다 찼어요. 빨간 칸을 눌러 지우고 다시 놓아 보세요."); return; }
    WQ.slots[hole] = uid;
    WQ.result = null;
    paint();
  }
  function wqUnpickAt(index) {
    if (WQ.phase !== "run" || !WQ.slots) return;
    if (WQ.result && WQ.result.ok) return;
    var i = Math.floor(Number(index));
    if (!isFinite(i) || i < 0 || i >= WQ.slots.length) return;
    WQ.slots[i] = null;
    WQ.result = null;
    paint();
  }
  function wqReset() {
    if (WQ.phase !== "run" || !WQ.slots) return;
    if (WQ.result && WQ.result.ok) return;
    WQ.slots = new Array(WQ.slots.length).fill(null);
    WQ.result = null;
    paint();
  }
  function wqMap() {
    var map = {};
    (WQ.order || []).forEach(function (c) { map[c.uid] = c; });
    return map;
  }
  function wqCheck() {
    if (WQ.phase !== "run") return;
    var item = wordItemById(WQ.setIds[WQ.idx]);
    if (!item) return;
    var map = wqMap();
    var picked = WQ.slots.map(function (uid) { return uid ? map[uid] : null; });
    var ans = item.answer;
    var slots = [], reasons = [], wrongChips = [], ok = picked.length === ans.length;
    for (var i = 0; i < ans.length; i++) {
      var chip = picked[i] || null;
      var text = chip ? chip.text : "";
      var good = !!chip && text === ans[i];
      if (!good) ok = false;
      slots.push({
        text: text, expect: ans[i], ok: good,
        why: !chip ? "이 자리가 비었어요. ‘" + ans[i] + "’를 넣어 보세요." : good ? "" : "이 자리에는 ‘" + ans[i] + "’가 와요."
      });
      if (chip && !good && !chip.ok && chip.why) wrongChips.push({ chip: text, why: chip.why });
    }
    picked.forEach(function (c) {
      if (c && !c.ok && wrongChips.every(function (w) { return w.chip !== c.text; })) {
        wrongChips.push({ chip: c.text, why: c.why || "이번 문장에는 쓰지 않는 말이에요." });
      }
    });
    if (!ok) {
      wrongChips.forEach(function (w) { reasons.push("‘" + w.chip + "’ — " + w.why); });
      var empty = slots.filter(function (s) { return !s.ok && !s.text; }).length;
      if (empty) reasons.push("빈자리 " + empty + "개를 채워야 문장이 완성돼요.");
      if (!wrongChips.length && !empty) reasons.push("어순이 달라요. 영어는 주어 → 동사 → 나머지 순서예요.");
    }
    var res = { ok: ok, slots: slots, reasons: reasons, wrongChips: wrongChips, model: item.answer.join(" "), rule: item.rule || "" };
    var tagCount = store() && store().word ? store().word(item.tag, ok) : null;
    WQ.sessionTags[item.tag] = true;
    WQ.result = res;
    if (ok) {
      if (!WQ.hadWrong) WQ.sessionRight += 1;
      WQ.sessionTotal += 1;
      addXp(3);
      beep("correct");
    } else {
      WQ.hadWrong = true;
      beep("wrong");
    }
    paint();
  }
  function wqNext() {
    if (WQ.phase !== "run") return;
    if (!(WQ.result && WQ.result.ok)) return;
    if (WQ.idx >= WQ.setIds.length - 1) { WQ.phase = "result"; paint(); scrollTop(); return; }
    WQ.idx += 1;
    setupWordQuestion();
    paint(); scrollTop();
  }
  function openWordPin() {
    var weak = store() && store().weakTags ? store().weakTags(3) : [];
    if (!weak.length) { WQ.msg = "아직 취약 문법 태그가 없어요. 카드 배열을 먼저 풀어 보세요."; WQ.phase = "hub"; paint(); return; }
    startWordSet("pin");
  }

  /* ============================================================
   * 화면
   * ============================================================ */
  function openHub() {
    M.tab = "vocab";
    V.phase = "intro"; V.result = null;
    resetClozeSession();
    WQ.phase = "hub"; WQ.msg = ""; WQ.setIds = []; WQ.idx = 0; WQ.slots = []; WQ.result = null;
    paint(); scrollTop();
  }
  function openTab(tab) {
    if (["vocab", "cloze", "word", "league"].indexOf(tab) < 0) tab = "vocab";
    M.tab = tab;
    if (tab === "cloze") ensureCloze();
    if (tab === "word" && WQ.phase === "run") WQ.phase = "hub";
    paint(); scrollTop();
  }
  function paint() {
    if (!M.root) return;
    clearNode(M.root);
    var wrap = el("div", { class: "mh-view mh-tab-" + M.tab, id: "mhView" });
    wrap.appendChild(viewHero());
    wrap.appendChild(tabBar());
    if (M.tab === "vocab") wrap.appendChild(viewVocab());
    else if (M.tab === "cloze") wrap.appendChild(viewCloze());
    else if (M.tab === "word") wrap.appendChild(viewWord());
    else wrap.appendChild(viewLeague());
    wrap.appendChild(el("p", { class: "mh-foot", text: "킹링고 v34 · 말해보카 어휘·리그 팩 — 모든 기록은 이 기기(localStorage)에만 저장돼요." }));
    M.root.appendChild(wrap);
  }

  function viewHero() {
    var d = data() || { level: VOCAB_START_LEVEL };
    var week = weekInfo();
    var tier = leagueOf(week.xp);
    var band = bandOf(d.level);
    return el("section", { class: "mh-hero", id: "mhHero" }, [
      el("div", { class: "mh-hero-top" }, [
        el("span", { class: "mh-eyebrow", text: "MALHAE VOCA PACK · v34" }),
        el("h2", { class: "mh-hero-title", text: "📚 말해보카 어휘·리그" }),
        el("p", { class: "mh-hero-sub", text: "20문제 어휘력 측정 → CEFR 등급 · 실시간 레벨 빈칸 퀴즈 → 단어 카드 배열 문법 핀셋 → 주간 리그 & 캐릭터 성장" })
      ]),
      el("div", { class: "mh-hero-stats" }, [
        el("div", { class: "mh-hero-stat", id: "mhHeroLevel" }, [
          el("span", { text: "현재 레벨" }), el("strong", { text: "Lv." + d.level + " · " + band.cefr + " " + band.name })
        ]),
        el("div", { class: "mh-hero-stat", id: "mhHeroWeek" }, [
          el("span", { text: "이번 주 학습 XP" }), el("strong", { text: week.xp + " XP" })
        ]),
        el("div", { class: "mh-hero-stat", id: "mhHeroTier" }, [
          el("span", { text: "주간 리그" }), el("strong", { text: tier.emoji + " " + tier.name })
        ])
      ])
    ]);
  }

  var TABS = [
    { id: "vocab", label: "📊 어휘력 측정" },
    { id: "cloze", label: "✍️ 빈칸 퀴즈" },
    { id: "word", label: "🧩 카드 배열 문법" },
    { id: "league", label: "🏆 주간 리그" }
  ];
  function tabBar() {
    var bar = el("div", { class: "mh-tabs", role: "tablist", "aria-label": "말해보카 팩 메뉴" });
    TABS.forEach(function (t) {
      var on = M.tab === t.id;
      bar.appendChild(el("button", {
        class: "mh-tab" + (on ? " is-active" : ""), type: "button", role: "tab", id: "mhTab-" + t.id,
        "aria-selected": on ? "true" : "false",
        on: { click: function () { openTab(t.id); } }
      }, [t.label]));
    });
    return bar;
  }

  /* ---------- 어휘력 측정 화면 ---------- */
  function cefrStrip(level) {
    var cur = bandOf(level);
    var strip = el("div", { class: "mh-cefr-strip", id: "mhCefrStrip" });
    CEFR_BANDS.forEach(function (b) {
      var on = b.cefr === cur.cefr;
      var passed = b.from < cur.from;
      strip.appendChild(el("div", { class: "mh-cefr-seg" + (on ? " is-on" : "") + (passed ? " is-passed" : "") }, [
        el("b", { text: b.cefr }),
        el("span", { text: b.name })
      ]));
    });
    return strip;
  }
  function gauge(level, idPrefix) {
    var pct = levelPct(level);
    var ticks = el("div", { class: "mh-gauge-ticks" });
    for (var i = 1; i <= LEVEL_MAX; i++) {
      ticks.appendChild(el("i", { class: "mh-gauge-tick" + (i <= level ? " is-on" : "") }));
    }
    return el("div", { class: "mh-gauge", id: idPrefix }, [
      el("div", { class: "mh-gauge-track" }, [
        el("i", { class: "mh-gauge-fill", id: "mhVocabGaugeFill", style: "width:" + pct + "%" }),
        el("span", { class: "mh-gauge-dot", style: "left:" + pct + "%" })
      ]),
      ticks,
      el("div", { class: "mh-gauge-scale" }, [el("span", { text: "Lv.1" }), el("span", { text: "Lv.30" })])
    ]);
  }
  function viewVocab() {
    if (V.phase === "run") return viewVocabRun();
    if (V.phase === "result" && V.result) return viewVocabResult(V.result);
    return viewVocabIntro();
  }
  function viewVocabIntro() {
    var d = data() || {};
    var last = d.vocabTest;
    var lv = last ? last.level : d.level;
    var band = bandOf(lv);
    var card = el("section", { class: "mh-card mh-vocab-intro", id: "mhVocabIntro" });
    card.appendChild(el("div", { class: "mh-card-head" }, [
      el("h3", { text: "📊 20문제 어휘력 측정 · CEFR 등급 게이지" }),
      el("span", { class: "mh-pill", text: "적응형 출제" })
    ]));
    card.appendChild(el("p", { class: "mh-desc", text: "초등 기초~고급 단어 20문제를 풀면 맞히면 레벨이 오르고 틀리면 내려가는 적응형 출제로 내 어휘 레벨(1~30)과 CEFR 등급(A1~C1), 예상 어휘량을 보여 줘요." }));
    card.appendChild(cefrStrip(lv));
    if (last) {
      card.appendChild(el("div", { class: "mh-last", id: "mhVocabLast" }, [
        el("span", { class: "mh-last-k", text: "최근 측정 결과" }),
        el("strong", { class: "mh-last-v", text: "Lv." + last.level + " · " + last.cefr + " · 약 " + numComma(last.estimate) + "단어" }),
        el("span", { class: "mh-last-s", text: last.correct + " / " + last.asked + " 정답 (" + last.accuracy + "%) · " + band.desc })
      ]));
    } else {
      card.appendChild(el("p", { class: "mh-muted", id: "mhVocabLast", text: "아직 측정 기록이 없어요. 지금 시작 레벨은 Lv." + d.level + " (" + band.cefr + ") 기준이에요." }));
    }
    var acts = el("div", { class: "mh-actions" });
    acts.appendChild(el("button", { class: "btn btn-primary mh-btn", type: "button", id: "mhVocabStart", on: { click: startVocab } }, [last ? "20문제 다시 측정" : "20문제 측정 시작"]));
    acts.appendChild(el("button", { class: "btn btn-ghost mh-btn", type: "button", id: "mhVocabToCloze", on: { click: function () { openTab("cloze"); } } }, ["✍️ 빈칸 퀴즈로 이어서 풀기 →"]));
    card.appendChild(acts);
    card.appendChild(el("p", { class: "mh-note", text: "측정 결과는 어휘 레벨(1~30)에 저장되고, 빈칸 퀴즈가 이 레벨을 기준으로 출제돼요." }));
    return card;
  }
  function viewVocabRun() {
    var it = V.current;
    if (!it) return el("section", { class: "mh-card" }, [el("p", { text: "문제를 준비 중이에요." })]);
    var band = bandOf(V.est);
    var card = el("section", { class: "mh-card mh-vocab-run", id: "mhVocabRun" });
    card.appendChild(el("div", { class: "mh-qtop" }, [
      el("span", { class: "mh-count", id: "mhVocabCount", text: (V.idx + 1) + " / " + VOCAB_TEST_SIZE }),
      el("span", { class: "mh-pill mh-pill-blue", id: "mhVocabLevel", text: "Lv." + V.est + " · " + band.cefr })
    ]));
    card.appendChild(el("div", { class: "mh-bar-line" }, [el("span", { style: "width:" + Math.round(V.idx / VOCAB_TEST_SIZE * 100) + "%" })]));
    card.appendChild(el("p", { class: "mh-qask", text: "이 단어의 뜻은?" }));
    card.appendChild(el("p", { class: "mh-word", id: "mhVocabWord", lang: "en", text: it.word }));
    var grid = el("div", { class: "mh-opt-grid" });
    V.choices.forEach(function (c, i) {
      var cls = "mh-opt";
      if (V.chosen != null) {
        if (c === it.ko) cls += " is-right";
        else if (V.chosen === i) cls += " is-wrong";
        else cls += " is-dim";
      }
      grid.appendChild(el("button", {
        class: cls, type: "button", id: "mhVocabOpt-" + i,
        disabled: V.chosen != null,
        on: { click: function () { vocabAnswer(i); } }
      }, [el("span", { class: "mh-opt-key", text: String.fromCharCode(65 + i) }), el("span", { text: c })]));
    });
    card.appendChild(grid);
    if (V.chosen != null && V.lastDelta) {
      var ok = V.lastDelta.ok;
      card.appendChild(el("div", { class: "mh-fb " + (ok ? "is-ok" : "is-bad"), id: "mhVocabFb" }, [
        el("b", { text: ok ? "정답! 🎉 " : "아쉬워요. " }),
        el("span", { text: (ok ? "" : "정답은 “" + it.ko + "” · ") + "레벨 " + V.lastDelta.before + " → " + V.lastDelta.after + " (" + bandOf(V.lastDelta.after).cefr + ")" })
      ]));
      card.appendChild(el("button", {
        class: "btn btn-primary btn-wide mh-btn", type: "button", id: "mhVocabNext",
        on: { click: vocabNext }
      }, [V.idx >= VOCAB_TEST_SIZE - 1 ? "결과 보기 →" : "다음 문제 →"]));
    }
    return card;
  }
  function viewVocabResult(res) {
    var band = bandOf(res.level);
    var card = el("section", { class: "mh-card mh-vocab-result", id: "mhVocabResult" });
    card.appendChild(el("div", { class: "mh-card-head" }, [
      el("h3", { text: "🎯 어휘력 측정 결과" }),
      el("span", { class: "mh-pill", text: "+20 XP" })
    ]));
    card.appendChild(el("div", { class: "mh-result-top" }, [
      el("div", { class: "mh-result-level" }, [
        el("span", { text: "나의 어휘 레벨" }),
        el("strong", { id: "mhVocabLevelNum", text: "Lv." + res.level }),
        el("span", { class: "mh-result-cefr", id: "mhVocabCefr", text: res.cefr + " · " + band.name })
      ]),
      el("div", { class: "mh-result-est" }, [
        el("span", { text: "예상 어휘량" }),
        el("strong", { id: "mhVocabEstimate", text: "약 " + numComma(res.estimate) + "단어" }),
        el("span", { id: "mhVocabAcc", text: res.correct + " / " + res.asked + " 정답 (" + res.accuracy + "%)" })
      ])
    ]));
    card.appendChild(gauge(res.level, "mhVocabGauge"));
    card.appendChild(cefrStrip(res.level));
    card.appendChild(el("p", { class: "mh-band-desc", id: "mhVocabBandDesc", text: res.cefr + " " + band.name + " — " + band.desc + " 이 구간은 레벨 " + band.from + "~" + band.to + ", 예상 어휘량 " + numComma(band.vocabFrom) + "~" + numComma(band.vocabTo) + "단어예요." }));
    var acts = el("div", { class: "mh-actions" });
    acts.appendChild(el("button", { class: "btn btn-primary mh-btn", type: "button", id: "mhVocabToCloze", on: { click: function () { openTab("cloze"); } } }, ["✍️ 이 레벨로 빈칸 퀴즈 시작 →"]));
    acts.appendChild(el("button", { class: "btn btn-ghost mh-btn", type: "button", id: "mhVocabAgain", on: { click: startVocab } }, ["다시 측정"]));
    card.appendChild(acts);
    card.appendChild(el("p", { class: "mh-note", text: "결과는 저장됐어요. 다음 빈칸 퀴즈는 Lv." + res.level + " (" + res.cefr + ") 기준으로 출제되고, 정답/오답에 따라 레벨이 실시간으로 ±1 조정돼요." }));
    return card;
  }

  /* ---------- 빈칸 퀴즈 화면 ---------- */
  function blankSentence(sentence) {
    var parts = String(sentence).split("___");
    var p = el("p", { class: "mh-sentence", id: "mhClozeSentence", lang: "en" });
    parts.forEach(function (seg, i) {
      if (i > 0) p.appendChild(el("span", { class: "mh-blank", text: CL.result && CL.result.ok ? CL.result.answer : "＿＿＿" }));
      if (seg) p.appendChild(global.document.createTextNode(seg));
    });
    return p;
  }
  function viewCloze() {
    ensureCloze();
    var d = data() || { level: VOCAB_START_LEVEL };
    var it = CL.current;
    var band = bandOf(d.level);
    var card = el("section", { class: "mh-card mh-cloze", id: "mhCloze" });
    card.appendChild(el("div", { class: "mh-card-head" }, [
      el("h3", { text: "✍️ 실시간 레벨 조절 빈칸 퀴즈" }),
      el("span", { class: "mh-pill mh-pill-blue", id: "mhClozeLevel", text: "Lv." + d.level + " · " + band.cefr })
    ]));
    card.appendChild(el("p", { class: "mh-desc", text: "한국어 뜻과 문맥을 보고 빈칸에 알맞은 단어를 고르세요. 정답이면 레벨 +1, 틀리면 −1 로 조정되고 틀린 단어는 간격 반복 복습 큐에 자동 등록돼요." }));
    card.appendChild(el("p", { class: "mh-stat-line", id: "mhClozeStat", text: "이번 세션 " + CL.asked + "문제 · " + CL.right + "정답" + (CL.asked ? " (" + Math.round(CL.right / CL.asked * 100) + "%)" : "") }));
    if (!it) { card.appendChild(el("p", { text: "문제를 준비 중이에요." })); return card; }
    card.appendChild(el("p", { class: "mh-ko", id: "mhClozeKo", text: "뜻: " + it.ko }));
    card.appendChild(blankSentence(it.sentence));
    var grid = el("div", { class: "mh-opt-grid" });
    CL.choices.forEach(function (c, i) {
      var cls = "mh-opt";
      if (CL.chosen != null) {
        if (c === it.word) cls += " is-right";
        else if (CL.chosen === i) cls += " is-wrong";
        else cls += " is-dim";
      }
      grid.appendChild(el("button", {
        class: cls, type: "button", id: "mhClozeOpt-" + i, lang: "en", disabled: CL.chosen != null,
        on: { click: function () { clozeAnswer(i); } }
      }, [c]));
    });
    card.appendChild(grid);
    if (CL.chosen != null && CL.result) {
      var r = CL.result;
      card.appendChild(el("div", { class: "mh-fb " + (r.ok ? "is-ok" : "is-bad"), id: "mhClozeFb" }, [
        el("b", { text: r.ok ? "정답! 🎉 " : "아쉬워요. " }),
        el("span", {
          text: (r.ok ? "" : "정답은 “" + it.word + "”(" + it.ko + ") · ") +
            "레벨 " + r.before + " → " + r.level + " (" + bandOf(r.level).cefr + ")" +
            (r.ok ? "" : " · 복습 큐에 담았어요")
        })
      ]));
      card.appendChild(el("p", { class: "mh-model-line", lang: "en", text: it.sentence.replace("___", it.word) }));
      card.appendChild(el("button", { class: "btn btn-primary btn-wide mh-btn", type: "button", id: "mhClozeNext", on: { click: clozeNext } }, ["다음 문제 →"]));
    }
    card.appendChild(el("p", { class: "mh-note", text: "현재 레벨 근처의 문제가 나와요. 맞히면 Lv." + Math.min(30, d.level + 1) + ", 틀리면 Lv." + Math.max(1, d.level - 1) + " 로 바뀝니다." }));
    return card;
  }

  /* ---------- 카드 배열 문법 화면 ---------- */
  function tagName(id) { return GRAMMAR_TAGS[id] || id; }
  function tagStatsRows() {
    var weak = store() && store().weakTags ? store().weakTags(8) : [];
    var rows = el("div", { class: "mh-tag-list", id: "mhTagList" });
    if (!weak.length) {
      rows.appendChild(el("p", { class: "mh-muted", id: "mhWordEmpty", text: "아직 카드 배열 문법 기록이 없어요. 5문항 세트로 시작해 보세요." }));
      return rows;
    }
    weak.forEach(function (t) {
      rows.appendChild(el("div", { class: "mh-tag-row", dataset: { tag: t.id } }, [
        el("span", { class: "mh-tag-name", text: tagName(t.id) }),
        el("span", { class: "mh-tag-stat", text: "오답 " + t.wrong + " · 정답 " + t.right }),
        el("div", { class: "mh-tag-bar" }, [el("i", { style: "width:" + t.accuracy + "%" })]),
        el("span", { class: "mh-tag-pct" + (t.accuracy < 60 ? " is-low" : ""), text: t.accuracy + "%" })
      ]));
    });
    return rows;
  }
  function viewWord() {
    if (WQ.phase === "run") return viewWordRun();
    if (WQ.phase === "result") return viewWordResult();
    return viewWordHub();
  }
  function viewWordHub() {
    var card = el("section", { class: "mh-card mh-word-hub", id: "mhWordHub" });
    card.appendChild(el("div", { class: "mh-card-head" }, [
      el("h3", { text: "🧩 단어 카드 배열 문법 퀴즈" }),
      el("span", { class: "mh-pill", text: "틀린 문법 핀셋" })
    ]));
    card.appendChild(el("p", { class: "mh-desc", text: "한국어 문장을 보고 섞인 단어 카드를 탭해 영어 문장을 완성하세요. 틀린 문법 태그(시제·관사·수일치·전치사·조동사·to부정사 등)를 집계해 취약 문법만 다시 출제해요." }));
    card.appendChild(el("h4", { class: "mh-sub-title", text: "내 문법 태그 취약도" }));
    card.appendChild(tagStatsRows());
    if (WQ.msg) card.appendChild(el("p", { class: "mh-msg", id: "mhWordMsg", text: WQ.msg }));
    var acts = el("div", { class: "mh-actions" });
    acts.appendChild(el("button", { class: "btn btn-primary mh-btn", type: "button", id: "mhWordStart", on: { click: function () { startWordSet("normal"); } } }, ["🧩 카드 배열 문법 5문항 시작"]));
    acts.appendChild(el("button", { class: "btn btn-ghost mh-btn", type: "button", id: "mhWordPin", on: { click: openWordPin } }, ["🎯 취약 문법 핀셋 재출제"]));
    acts.appendChild(el("button", { class: "btn btn-ghost mh-btn", type: "button", id: "mhWordToGrammar", on: { click: function () { if (D().openGrammar) D().openGrammar(); } } }, ["✍️ 서술형 문법에서 더 풀기 →"]));
    card.appendChild(acts);
    card.appendChild(el("p", { class: "mh-note", text: "서술형 문법(마이티쳐 팩)의 47문장과 같은 문법 개념을 카드 배열로 먼저 몸으로 익히는 코너예요." }));
    return card;
  }
  function viewWordRun() {
    var item = wordItemById(WQ.setIds[WQ.idx]);
    if (!item) return el("section", { class: "mh-card" }, [el("p", { text: "문제를 준비 중이에요." })]);
    var res = WQ.result;
    var map = wqMap();
    var card = el("section", { class: "mh-card mh-word-run", id: "mhWordRun" });
    card.appendChild(el("div", { class: "mh-qtop" }, [
      el("span", { class: "mh-count", id: "mhWqCount", text: (WQ.idx + 1) + " / " + WQ.setIds.length }),
      el("span", { class: "mh-pill mh-pill-purple", id: "mhWqTag", text: "문법 태그 · " + tagName(item.tag) })
    ]));
    card.appendChild(el("p", { class: "mh-ko-big", id: "mhWqKo", text: item.ko }));
    var slots = el("div", { class: "mh-wq-slots" + (res && res.ok ? " is-ok" : res ? " is-bad" : "") });
    item.answer.forEach(function (expect, i) {
      var uid = WQ.slots[i];
      var chip = uid ? map[uid] : null;
      var cls = "mh-wq-slot";
      if (!chip) cls += " is-empty";
      else if (!res) cls += chip.ok ? "" : " is-trap";
      else cls += res.slots[i] && res.slots[i].ok ? " is-ok" : " is-wrong";
      slots.appendChild(el("button", {
        class: cls, type: "button", id: "mhWqSlot-" + i,
        on: { click: function () { if (chip) wqUnpickAt(i); } }
      }, [el("span", { lang: "en", text: chip ? chip.text : "＿＿" })]));
    });
    card.appendChild(slots);
    var tray = el("div", { class: "mh-wq-tray" });
    (WQ.order || []).forEach(function (c) {
      if (WQ.slots.indexOf(c.uid) >= 0) return;
      tray.appendChild(el("button", {
        class: "mh-wq-chip" + (res && !res.ok && !c.ok ? " is-trap" : ""), type: "button",
        id: "mhWqChip-" + c.uid, dataset: { uid: c.uid },
        on: { click: function () { wqPick(c.uid); } }
      }, [el("span", { lang: "en", text: c.text })]));
    });
    if (!tray.children.length) tray.appendChild(el("p", { class: "mh-muted", text: "카드를 모두 놓았어요. 확인을 눌러 채점해 보세요." }));
    card.appendChild(tray);
    var acts = el("div", { class: "mh-actions mh-actions-tight" });
    if (!(res && res.ok)) {
      acts.appendChild(el("button", { class: "btn btn-primary mh-btn", type: "button", id: "mhWqCheck", on: { click: wqCheck } }, ["확인"]));
      acts.appendChild(el("button", { class: "btn btn-ghost mh-btn", type: "button", id: "mhWqReset", on: { click: wqReset } }, ["다시 놓기"]));
    }
    card.appendChild(acts);
    if (res) {
      var fb = el("div", { class: "mh-fb mh-wq-fb " + (res.ok ? "is-ok" : "is-bad"), id: "mhWqFb" });
      if (res.ok) {
        fb.appendChild(el("b", { text: "정답이에요! 🎉 " }));
        fb.appendChild(el("span", { lang: "en", text: item.answer.join(" ") }));
        fb.appendChild(el("p", { class: "mh-rule", text: "규칙: " + item.rule }));
        fb.appendChild(el("p", { class: "mh-note", text: "이 문장은 태그 ‘" + tagName(item.tag) + "’에 기록됐어요." }));
        card.appendChild(fb);
        card.appendChild(el("button", { class: "btn btn-primary btn-wide mh-btn", type: "button", id: "mhWqNext", on: { click: wqNext } }, [WQ.idx >= WQ.setIds.length - 1 ? "세트 결과 보기 →" : "다음 문장 →"]));
      } else {
        fb.appendChild(el("b", { text: "아직 안 맞아요. 이유를 보면서 고쳐 보세요." }));
        var ul = el("ul", { class: "mh-reasons" });
        (res.reasons || []).forEach(function (r) { ul.appendChild(el("li", { text: r })); });
        if (!(res.reasons || []).length) ul.appendChild(el("li", { text: "어순을 다시 확인해 보세요." }));
        fb.appendChild(ul);
        fb.appendChild(el("p", { class: "mh-note", text: "정답으로 고칠 때까지 다음 문장으로 넘어가지 않아요." }));
        card.appendChild(fb);
      }
    }
    return card;
  }
  function viewWordResult() {
    var card = el("section", { class: "mh-card mh-word-result", id: "mhWqResult" });
    card.appendChild(el("div", { class: "mh-card-head" }, [
      el("h3", { text: "🧩 카드 배열 세트 결과" }),
      el("span", { class: "mh-pill mh-pill-purple", text: WQ.pin ? "취약 문법 핀셋" : "5문항 세트" })
    ]));
    card.appendChild(el("p", { class: "mh-score-big", id: "mhWqScore", text: WQ.sessionRight + " / " + WQ.sessionTotal + " 한 번에 정답 (" + (WQ.sessionTotal ? Math.round(WQ.sessionRight / WQ.sessionTotal * 100) : 0) + "%)" }));
    card.appendChild(el("h4", { class: "mh-sub-title", text: "이번 세트에서 다룬 문법 태그" }));
    var list = el("div", { class: "mh-tag-list", id: "mhWqTags" });
    var tagsTried = Object.keys(WQ.sessionTags || {});
    var stats = (data() && data().wordquiz && data().wordquiz.tags) || {};
    tagsTried.forEach(function (tid) {
      var t = stats[tid] || { wrong: 0, right: 0 };
      var total = t.wrong + t.right;
      var acc = total ? Math.round(t.right / total * 100) : 0;
      list.appendChild(el("div", { class: "mh-tag-row mh-wq-tag", dataset: { tag: tid } }, [
        el("span", { class: "mh-tag-name", text: tagName(tid) }),
        el("span", { class: "mh-tag-stat", text: "오답 " + t.wrong + " · 정답 " + t.right }),
        el("div", { class: "mh-tag-bar" }, [el("i", { style: "width:" + acc + "%" })]),
        el("span", { class: "mh-tag-pct" + (acc < 60 ? " is-low" : ""), text: acc + "%" })
      ]));
    });
    card.appendChild(list);
    var weak = store() && store().weakTags ? store().weakTags(3) : [];
    card.appendChild(el("p", { class: "mh-note", id: "mhWqWeakNote", text: weak.length ? "취약 문법 태그: " + weak.map(function (w) { return tagName(w.id); }).join(" · ") : "틀린 문법 태그가 없어요. 아주 깔끔해요!" }));
    var acts = el("div", { class: "mh-actions" });
    if (weak.length) acts.appendChild(el("button", { class: "btn btn-primary mh-btn", type: "button", id: "mhWqPin", on: { click: openWordPin } }, ["🎯 취약 문법 핀셋 재출제"]));
    acts.appendChild(el("button", { class: "btn btn-ghost mh-btn", type: "button", id: "mhWqAgain", on: { click: function () { startWordSet("normal"); } } }, ["새 5문항 세트"]));
    acts.appendChild(el("button", { class: "btn btn-ghost mh-btn", type: "button", id: "mhWqToGrammar", on: { click: function () { if (D().openGrammar) D().openGrammar(); } } }, ["✍️ 서술형 문법으로 →"]));
    card.appendChild(acts);
    return card;
  }

  /* ---------- 주간 리그 & 캐릭터 성장 보드 ---------- */
  function viewLeague() {
    var week = weekInfo();
    var tier = leagueOf(week.xp);
    var goalPct = clamp(Math.round(week.xp / WEEK_GOAL * 100), 0, 100);
    var pace = virtualLeague(week);
    var totalXp = S() && S().totalXp ? S().totalXp() : ((data() && data().xp) || 0);
    var ch = characterOf(totalXp);
    var streak = S() && S().streakInfo ? S().streakInfo() : { count: 0, best: 0 };
    var wrap = el("div", { class: "mh-league", id: "mhLeague" });

    /* 1) 주간 리그 티어 */
    var card = el("section", { class: "mh-card mh-league-card", id: "mhLeagueCard" });
    card.appendChild(el("div", { class: "mh-league-top" }, [
      el("div", { class: "mh-league-tier" }, [
        el("span", { class: "mh-tier-emoji", text: tier.emoji }),
        el("div", {}, [
          el("span", { class: "mh-k", text: "이번 주 리그 티어" }),
          el("strong", { class: "mh-tier-name", id: "mhLeagueTier", text: tier.name })
        ])
      ]),
      el("div", { class: "mh-league-xp" }, [
        el("span", { class: "mh-k", text: "이번 주 학습 XP" }),
        el("strong", { id: "mhLeagueXp", text: week.xp + " XP" })
      ])
    ]));
    card.appendChild(el("div", { class: "mh-progress-block" }, [
      el("div", { class: "mh-progress-head" }, [
        el("span", { text: tier.next ? tier.next.emoji + " " + tier.next.name + "까지" : "최고 티어" }),
        el("b", { id: "mhLeagueNext", text: tier.next ? tier.toNext + " XP 남음" : "마스터 달성!" })
      ]),
      el("div", { class: "mh-bar mh-bar-gold" }, [el("i", { id: "mhLeagueBarFill", style: "width:" + tier.pct + "%" })])
    ]));
    card.appendChild(el("div", { class: "mh-progress-block" }, [
      el("div", { class: "mh-progress-head" }, [
        el("span", { text: "주간 목표 XP" }),
        el("b", { id: "mhLeagueGoal", text: week.xp + " / " + WEEK_GOAL + " XP (" + goalPct + "%)" })
      ]),
      el("div", { class: "mh-bar mh-bar-green" }, [el("i", { id: "mhLeagueGoalFill", style: "width:" + goalPct + "%" })])
    ]));
    var ladder = el("div", { class: "mh-tier-ladder" });
    LEAGUES.forEach(function (lg) {
      var state = lg.id === tier.id ? " is-on" : (lg.min < tier.min ? " is-passed" : "");
      ladder.appendChild(el("div", { class: "mh-tier mh-tier-" + lg.id + state, dataset: { tier: lg.id } }, [
        el("span", { class: "mh-tier-ico", text: lg.emoji }),
        el("b", { text: lg.name }),
        el("span", { text: lg.min + " XP" + (lg.max != null ? "~" : "+") })
      ]));
    });
    card.appendChild(ladder);
    wrap.appendChild(card);

    /* 2) 이번 주 일별 XP */
    var dcard = el("section", { class: "mh-card mh-week-card", id: "mhWeekCard" });
    dcard.appendChild(el("div", { class: "mh-card-head" }, [
      el("h3", { text: "📊 이번 주 일별 학습 XP" }),
      el("span", { class: "mh-pill", text: "월~일" })
    ]));
    var maxXp = 10;
    week.days.forEach(function (d) { if (d.xp > maxXp) maxXp = d.xp; });
    var bars = el("div", { class: "mh-week-bars", id: "mhWeekBars" });
    var WD = ["월", "화", "수", "목", "금", "토", "일"];
    week.days.forEach(function (d) {
      var h = Math.round(Math.max(4, d.xp / maxXp * 100));
      bars.appendChild(el("div", { class: "mh-day" + (d.today ? " is-today" : "") + (d.future ? " is-future" : ""), title: d.key + " · " + d.xp + " XP" }, [
        el("span", { class: "mh-day-xp", text: String(d.xp) }),
        el("div", { class: "mh-day-bar-wrap" }, [el("i", { class: "mh-day-bar", style: "height:" + h + "%" })]),
        el("span", { class: "mh-day-label", text: WD[d.wd] })
      ]));
    });
    dcard.appendChild(bars);
    dcard.appendChild(el("p", { class: "mh-note", text: "어휘 측정(+20) · 빈칸 퀴즈(+2) · 카드 배열(+3) · 서술형 문법(+2) · 기존 코너 완료에서 쌓인 앱 XP를 그대로 합산해요." }));
    wrap.appendChild(dcard);

    /* 3) 가상 리그 페이스메이커 */
    var pcard = el("section", { class: "mh-card mh-pace-card", id: "mhPaceCard" });
    pcard.appendChild(el("div", { class: "mh-card-head" }, [
      el("h3", { text: "🏁 가상 리그 페이스메이커" }),
      el("span", { class: "mh-pill mh-pill-amber", text: "가상 · 로컬 전용" })
    ]));
    pcard.appendChild(el("p", { class: "mh-honest", id: "mhPaceNote", text: "※ 실제 다른 사용자와 겨루는 랭킹이 아니에요. 혼자 쓰는 로컬 앱이라, 권장 주간 목표를 기준으로 만든 가상 참가자 5명과 내 속도만 비교합니다." }));
    pcard.appendChild(el("p", { class: "mh-pace-rank", id: "mhPaceRank", text: "가상 리그 " + pace.total + "명 중 " + pace.rank + "위 · 상위 " + pace.topPct + "% (가상 페이스메이커)" }));
    var table = el("div", { class: "mh-pace-table", id: "mhPaceTable" });
    var maxPace = 10;
    pace.rows.forEach(function (r) { if (r.xp > maxPace) maxPace = r.xp; });
    pace.rows.forEach(function (r, i) {
      table.appendChild(el("div", { class: "mh-pace-row" + (r.me ? " is-me" : ""), id: r.me ? "mhPaceMe" : null }, [
        el("span", { class: "mh-pace-rankn", text: String(i + 1) }),
        el("span", { class: "mh-pace-name", text: r.name + (r.virtual ? " (가상)" : "") }),
        el("div", { class: "mh-pace-bar" }, [el("i", { style: "width:" + Math.round(r.xp / maxPace * 100) + "%" })]),
        el("span", { class: "mh-pace-xp", text: r.xp + " XP" })
      ]));
    });
    pcard.appendChild(table);
    wrap.appendChild(pcard);

    /* 4) 캐릭터 성장 보드 */
    var ccard = el("section", { class: "mh-card mh-char-card", id: "mhCharCard" });
    ccard.appendChild(el("div", { class: "mh-card-head" }, [
      el("h3", { text: "🐣 캐릭터 성장 보드" }),
      el("span", { class: "mh-pill mh-pill-green", id: "mhCharStreak", text: "연속 학습 " + streak.count + "일 · 최고 " + streak.best + "일" })
    ]));
    ccard.appendChild(el("div", { class: "mh-char-hero" }, [
      el("div", { class: "mh-char-badge" }, [
        el("span", { class: "mh-char-emoji", id: "mhCharEmoji", text: ch.emoji }),
        el("b", { class: "mh-char-name", id: "mhCharName", text: ch.name }),
        el("span", { class: "mh-char-stage-label", text: "STAGE " + (ch.stage + 1) + " / " + CHARACTERS.length })
      ]),
      el("div", { class: "mh-char-info" }, [
        el("p", { class: "mh-char-desc", id: "mhCharDesc", text: ch.desc }),
        el("div", { class: "mh-progress-head" }, [
          el("span", { text: ch.next ? ch.next.emoji + " " + ch.next.name + "까지" : "최종 단계" }),
          el("b", { id: "mhCharNext", text: ch.next ? ch.toNext + " XP 남음" : "완성!" })
        ]),
        el("div", { class: "mh-bar mh-bar-purple" }, [el("i", { id: "mhCharFill", style: "width:" + ch.pct + "%" })]),
        el("p", { class: "mh-char-xp", id: "mhCharTotalXp", text: "누적 학습 XP " + totalXp + " · " + ch.pct + "%" })
      ])
    ]));
    var stages = el("div", { class: "mh-char-stages" });
    CHARACTERS.forEach(function (c) {
      var on = c.stage === ch.stage, done = c.stage < ch.stage;
      stages.appendChild(el("div", { class: "mh-char-stage" + (on ? " is-on" : "") + (done ? " is-done" : "") + (c.stage > ch.stage ? " is-locked" : ""), dataset: { stage: String(c.stage) } }, [
        el("span", { class: "mh-char-stage-emoji", text: c.emoji }),
        el("b", { text: c.name }),
        el("span", { text: c.minXp + " XP" })
      ]));
    });
    ccard.appendChild(stages);
    ccard.appendChild(el("p", { class: "mh-note", text: "학습 XP는 어휘 측정·빈칸 퀴즈·카드 배열 문법·서술형 문법·기존 코너 완료에서 쌓여요. 캐릭터는 이 기기에서만 자라요." }));
    wrap.appendChild(ccard);
    return wrap;
  }

  /* ============================================================
   * 공개 API
   * ============================================================ */
  function mount(container, deps) {
    if (deps) M.deps = deps;
    M.root = container;
    paint();
  }
  function reset() {
    M.tab = "vocab"; V.phase = "intro"; V.result = null;
    resetClozeSession();
    WQ.phase = "hub"; WQ.msg = ""; WQ.setIds = []; WQ.idx = 0; WQ.slots = []; WQ.result = null;
    if (M.root) paint();
  }
  function stats() {
    var d = data() || { level: VOCAB_START_LEVEL, cloze: { asked: 0 }, wordquiz: { asked: 0 }, vocabTest: null };
    var week = weekInfo();
    var tier = leagueOf(week.xp);
    var totalXp = S() && S().totalXp ? S().totalXp() : 0;
    var ch = characterOf(totalXp);
    var band = bandOf(d.level);
    return {
      level: d.level, cefr: band.cefr, bandName: band.name, estimate: vocabEstimate(d.level),
      weekXp: week.xp, tier: tier.name, tierEmoji: tier.emoji, tierId: tier.id,
      charStage: ch.stage, charName: ch.name, charEmoji: ch.emoji,
      vocabDone: !!(d.vocabTest), clozeAsked: d.cloze.asked || 0, wordAsked: d.wordquiz.asked || 0
    };
  }
  function debug() {
    var d = data();
    var it = V.current;
    var wqItem = WQ.phase === "run" ? wordItemById(WQ.setIds[WQ.idx]) : null;
    return {
      tab: M.tab,
      vocab: {
        phase: V.phase, idx: V.idx, est: V.est, correct: V.correct,
        current: it ? { id: it.id, word: it.word, ko: it.ko, level: it.level } : null,
        choices: V.choices.slice(), chosen: V.chosen, lastDelta: V.lastDelta, result: V.result
      },
      cloze: {
        asked: CL.asked, right: CL.right,
        current: CL.current ? { id: CL.current.id, word: CL.current.word, ko: CL.current.ko, level: CL.current.level } : null,
        choices: CL.choices.slice(), chosen: CL.chosen, result: CL.result,
        level: d ? d.level : null
      },
      word: {
        phase: WQ.phase, idx: WQ.idx, setIds: WQ.setIds.slice(), pin: WQ.pin, msg: WQ.msg,
        item: wqItem ? { id: wqItem.id, tag: wqItem.tag, tagKo: wqItem.tagKo, ko: wqItem.ko, answer: wqItem.answer.slice(), traps: wqItem.traps.slice() } : null,
        order: (WQ.order || []).map(function (c) { return { uid: c.uid, text: c.text, ok: c.ok }; }),
        slots: (WQ.slots || []).slice(), result: WQ.result,
        sessionRight: WQ.sessionRight, sessionTotal: WQ.sessionTotal
      },
      league: weekInfo(),
      tier: leagueOf(weekInfo().xp),
      pace: virtualLeague(weekInfo()),
      character: characterOf(S() && S().totalXp ? S().totalXp() : 0),
      stats: stats()
    };
  }

  global.KING_MALHAE34 = {
    LEVEL_MAX: LEVEL_MAX, VOCAB_TEST_SIZE: VOCAB_TEST_SIZE, VOCAB_START_LEVEL: VOCAB_START_LEVEL, WQ_SET_SIZE: WQ_SET_SIZE,
    CEFR_BANDS: CEFR_BANDS, VOCAB_BANK: VOCAB_BANK, CLOZE_BANK: CLOZE_BANK, WORD_QUIZ: WORD_QUIZ, GRAMMAR_TAGS: GRAMMAR_TAGS,
    LEAGUES: LEAGUES, CHARACTERS: CHARACTERS, WEEK_GOAL: WEEK_GOAL, PACE_PARTICIPANTS: PACE_PARTICIPANTS,
    bandOf: bandOf, cefrOf: cefrOf, vocabEstimate: vocabEstimate, levelPct: levelPct,
    leagueOf: leagueOf, characterOf: characterOf, weekInfo: weekInfo, virtualLeague: virtualLeague,
    nearestUnused: nearestUnused, wordItemById: wordItemById, tagName: tagName
  };
  global.KingMalhae34 = {
    mount: mount, reset: reset, paint: paint, debug: debug, stats: stats,
    openHub: openHub, openTab: openTab,
    startVocab: startVocab, vocabAnswer: vocabAnswer, vocabNext: vocabNext,
    startClozeQuestion: startClozeQuestion, clozeAnswer: clozeAnswer, clozeNext: clozeNext,
    startWordSet: startWordSet, wqPick: wqPick, wqUnpickAt: wqUnpickAt, wqCheck: wqCheck, wqNext: wqNext, wqReset: wqReset, openWordPin: openWordPin
  };
})(typeof window !== "undefined" ? window : globalThis);
