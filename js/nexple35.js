/* 킹링고 — v35 2문항 2027 영어교육 계획서 (넥플 벤치마킹)
 *  연락처 입력 없이 딱 2문항만 고르면 3·6·12개월 맞춤 영어교육 계획서가 바로 나옵니다.
 *    Q1. 학습자 연령/단계 — 초등 · 중등 · 고등 · 성인
 *    Q2. 2027년 핵심 목표 — 기초·입문(읽기·파닉스) · 말하기·회화 유창성 · 내신·서술형·어휘 강화
 *  · 12개 조합(4×3)마다 다른 3·6·12개월 계획 카드(단계별 추천 루틴 · 하루 권장 시간 · 체크포인트)
 *  · 추천 주간 루틴(월~일) · 핵심 코너 바로가기(12트랙 통합 편성표 · 말해보카 어휘·리그 ·
 *    마이티쳐 서술형 문법 · MRI 진단 · 리얼딜 Z1→S1→S2 · EWA 탭 번역 리더 등 실제 화면으로 이동)
 *  · A4 1쪽 계획서 인쇄(미리보기 → window.print) · 로컬 저장(localStorage) 및 2문항 다시 고르기
 * 데이터(KING_NEXPLE35)와 화면(KingNexple35)을 나누고, DOM에 의존하지 않는 데이터는 그대로 시험합니다.
 */
(function (global) {
  "use strict";

  function str(v) { return typeof v === "string" ? v : ""; }

  /* ============================================================
   * 1) 딱 2문항 — Q1 연령/단계 (4) · Q2 핵심 목표 (3)
   * ============================================================ */
  var STAGES = [
    { id: "elem", ko: "초등", en: "ELEMENTARY", emoji: "🧒", tagline: "소리에서 문장으로 · 하루 25~35분" },
    { id: "middle", ko: "중등", en: "MIDDLE", emoji: "📘", tagline: "문장 골격·어휘·내신 · 하루 40~50분" },
    { id: "high", ko: "고등", en: "HIGH", emoji: "🎓", tagline: "독해·서술형·수능 · 하루 50~70분" },
    { id: "adult", ko: "성인", en: "ADULT", emoji: "💼", tagline: "바로 쓰는 회화·시험 · 하루 20~45분" }
  ];
  var GOALS = [
    { id: "foundation", ko: "기초·입문", sub: "읽기·파닉스", emoji: "🔤", tagline: "글자를 소리로, 짧은 문장부터" },
    { id: "speaking", ko: "말하기·회화 유창성", sub: "입으로 꺼내는 힘", emoji: "🗣️", tagline: "1분을 끊기지 않고 말하기" },
    { id: "exam", ko: "내신·서술형·어휘 강화", sub: "정확한 문장·어휘", emoji: "✍️", tagline: "서술형 문법과 어휘를 숫자로" }
  ];

  function stageById(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i];
    return null;
  }
  function goalById(id) {
    for (var i = 0; i < GOALS.length; i++) if (GOALS[i].id === id) return GOALS[i];
    return null;
  }

  /* ============================================================
   * 2) 코너 — 계획서에서 바로 열 수 있는 기존 킹링고 화면
   * ============================================================ */
  var CORNERS = {
    schedule: { emoji: "🗓️", name: "12트랙 통합 편성표", short: "통합 편성표", desc: "12트랙 · 84일 · 415블록에서 내 트랙 확인" },
    malhae: { emoji: "📚", name: "말해보카 어휘·리그", short: "말해보카 어휘", desc: "20문제 어휘력 측정 · 빈칸 퀴즈 · 주간 리그" },
    grammar: { emoji: "🩺", name: "마이티쳐 서술형 문법", short: "서술형 문법", desc: "서술형 문법 47문장 교정 · 문법 태그" },
    mri: { emoji: "🧪", name: "마이티쳐 MRI 진단", short: "MRI 진단", desc: "8영역 · 10문항 서술형 레벨 진단" },
    habit: { emoji: "📈", name: "학습 습관 코칭 리포트", short: "습관 리포트", desc: "정답률 · 학습 시간 · 힌트 사용 점검" },
    realdeal: { emoji: "🗣️", name: "리얼딜 Z1→S1→S2", short: "리얼딜", desc: "나를 말하는 영어 · 12개월 스피킹 로드맵" },
    ewa: { emoji: "📖", name: "EWA 탭 번역 리더", short: "EWA 리더", desc: "스토리 9편 · 탭 즉시 번역 · 내 단어장" },
    phonics: { emoji: "🔤", name: "합성 파닉스 블렌딩", short: "합성 파닉스", desc: "44음소 블렌딩 c+a+t→cat" },
    steady: { emoji: "💌", name: "Steady365 데일리 드롭", short: "데일리 드롭", desc: "하루 3표현 · 주말 복습 · 28일 도장판" },
    speak26: { emoji: "⚡", name: "스픽 집중 말하기", short: "스픽 말하기", desc: "100문장 발화 카운터 · 맞춤 레슨" },
    crew: { emoji: "🏋️", name: "크루잉글리쉬 영어 PT", short: "영어 PT", desc: "패턴 살 붙이기 6단계 · 12주 트래커" },
    podo: { emoji: "🍇", name: "포도스피킹 더블팩", short: "포도스피킹", desc: "8분 예습 → 1:1 회화 · AI 진단 리포트" },
    elea: { emoji: "🌟", name: "엘리아 AI 튜터", short: "엘리아", desc: "CEFR 8단계 로드맵 · Mapping 독해" },
    kessam: { emoji: "✏️", name: "케쌤 5형식 영작", short: "5형식 영작", desc: "문장 골격 영작 25문장" },
    ringle: { emoji: "💎", name: "링글 CAFP 진단", short: "CAFP 진단", desc: "4대 영역 진단 · 브리핑 토론" },
    chosen: { emoji: "🔄", name: "최선 순환 4스킬", short: "순환 4스킬", desc: "읽기→어휘→듣기→쓰기 순환 학습" },
    egg: { emoji: "🥚", name: "에그 스토리·파닉스", short: "에그 스토리", desc: "터치 스토리북 · 리듬 챈트" },
    output: { emoji: "📝", name: "1일 1아웃풋", short: "1일 1아웃풋", desc: "패턴 영작 → 1분 스피치 → 영어 일기" }
  };
  var CORE_IDS = ["schedule", "malhae", "grammar", "mri", "realdeal", "ewa"];

  /* ============================================================
   * 3) 12개 맞춤 계획서 (4단계 × 3목표)
   *    week[].c · phases[].corners · extras 는 CORNERS의 id
   * ============================================================ */
  var PLANS = {
    "elem-foundation": {
      stage: "elem", goal: "foundation",
      title: "소리에서 첫 문장으로 · 초등 기초 12개월",
      summary: "파닉스로 글자를 소리로 바꾸고, 하루 25분 앉는 습관을 만드는 2027년이에요.",
      daily: "하루 25~30분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "합성 파닉스 블렌딩 10분 + 터치 스토리북 1편", c: "phonics" },
        { d: "화", task: "Steady365 데일리 드롭 3표현 따라 말하기", c: "steady" },
        { d: "수", task: "말해보카 어휘력 측정으로 내 레벨 확인 + 단어 5개", c: "malhae" },
        { d: "목", task: "EWA 리더 Rookie 1편 탭하며 읽기", c: "ewa" },
        { d: "금", task: "이번 주 문장 5개 소리 내어 따라 말하기", c: "grammar" },
        { d: "토", task: "주말 복습 — SRS 오답노트 · 4컷 한자 만화 1편", c: null },
        { d: "일", task: "A4 학습지 1장 인쇄해서 풀고 다음 주 목표 1줄", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "글자를 소리로 바꾸는 3개월",
          focus: "44음소를 듣고 합치는 즐거움 + 매일 앉는 습관",
          tasks: ["합성 파닉스 블렌딩 44음소 한 바퀴", "Steady365 28일 도장판 1바퀴", "말해보카 어휘력 측정으로 내 레벨 저장"],
          corners: ["phonics", "steady", "malhae"], check: "블렌딩 단어 20개 읽기 · 내 레벨 기록" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "짧은 문장 읽고 말하기",
          focus: "터치 스토리북 9편 · 210문장 Unit 1~5",
          tasks: ["EWA Rookie 3편 완독 + 단어장 20개", "210문장 Unit 1~5 따라 말하기", "서술형 문법 기초 15문장 입문"],
          corners: ["ewa", "grammar", "steady"], check: "스토리 1편 소리 내어 읽기" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "첫 문장을 내 말로",
          focus: "읽은 것을 짧게 말하고, 문장을 바르게 고쳐 쓰기",
          tasks: ["210문장 Unit 6~14 완주", "말해보카 빈칸 퀴즈로 레벨 유지", "EWA Skilled 3편 도전 + 단어장 50개"],
          corners: ["ewa", "malhae", "mri", "realdeal"], check: "자기소개 3문장 말하기" }
      ],
      extras: ["phonics", "steady", "egg"],
      tip: "초등 기초는 많이보다 매일 짧게가 이겨요. 10분이라도 매일 앉는 것이 1순위예요."
    },
    "elem-speaking": {
      stage: "elem", goal: "speaking",
      title: "입이 먼저 트이는 초등 회화 12개월",
      summary: "짧은 패턴을 입에 붙여 질문하고 대답하는 흐름을 만들어요.",
      daily: "하루 30분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "리얼딜 Z1 내 스토리 키워드 3개 → 3문장 말하기", c: "realdeal" },
        { d: "화", task: "Steady365 데일리 드롭 3표현 따라 말하기", c: "steady" },
        { d: "수", task: "말해보카 실시간 빈칸 퀴즈 10문제", c: "malhae" },
        { d: "목", task: "포도스피킹 1강좌 8분 예습 → 1분 말하기", c: "podo" },
        { d: "금", task: "리듬 챈트 1편 + 5초 녹음 비교", c: "egg" },
        { d: "토", task: "주말 복습 — 1분 독백 타이머 1회 · 따라 말하기 체크", c: null },
        { d: "일", task: "이번 주 표현으로 가족에게 1분 이야기 · A4 1장", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "첫 마디가 나오는 3개월",
          focus: "짧은 패턴을 입에 붙이고, 말하는 두려움 없애기",
          tasks: ["Steady365 데일리 드롭 28일 (표현 84개)", "크루잉 패턴 살 붙이기 1~2단계", "리얼딜 Z1 스토리 3주제 저장"],
          corners: ["steady", "crew", "realdeal"], check: "자기소개 30초 말하기" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "질문하고 대답하는 6개월",
          focus: "묻고 답하는 회화 흐름을 익히기",
          tasks: ["포도스피킹 영어 4강좌 완주", "리얼딜 Z1 16주제 중 8주제", "스픽 100문장 발화 목표 절반"],
          corners: ["podo", "realdeal", "speak26"], check: "좋아하는 것 3가지를 이유와 함께 말하기" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "1분을 끊기지 않고 말하는 12개월",
          focus: "경험·의견을 3~5문장으로 이어 말하기",
          tasks: ["리얼딜 Z1 16주제 완주 → S1 시작", "1분 독백 타이머 30회 완주", "말해보카 Lv.10 · EWA 단어장 100개"],
          corners: ["realdeal", "malhae", "ewa", "crew"], check: "1분 독백 1회 · 꼬리 질문 3개 답하기" }
      ],
      extras: ["steady", "crew", "podo", "speak26", "egg", "output"],
      tip: "녹음해서 다시 듣는 것이 가장 빠른 회화 교재예요. 주 1회 5초 비교부터 시작하세요."
    },
    "elem-exam": {
      stage: "elem", goal: "exam",
      title: "교과·어휘·서술형 기본기 · 초등 12개월",
      summary: "어휘의 바닥을 넓히고, 문장을 바르게 고쳐 쓰는 습관을 만들어요.",
      daily: "하루 35분 · 주 5일 + 주말 20분",
      week: [
        { d: "월", task: "말해보카 어휘력 측정 + 레벨 빈칸 퀴즈 10문제", c: "malhae" },
        { d: "화", task: "EWA 리더 1편 + 내 단어장 SRS 10단어", c: "ewa" },
        { d: "수", task: "마이티쳐 서술형 문법 기초 15문장 중 3문장", c: "grammar" },
        { d: "목", task: "Steady365 데일리 드롭 3표현 → 받아쓰기", c: "steady" },
        { d: "금", task: "케쌤 5형식 영작 2문장", c: "kessam" },
        { d: "토", task: "주말 복습 — 말해보카 취약 어휘 · SRS 오답노트", c: null },
        { d: "일", task: "A4 학습지 1장 인쇄 · 틀린 문제 다시 풀기", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "어휘의 바닥을 넓히는 3개월",
          focus: "내 어휘 레벨을 정확히 알고, 매일 단어를 SRS로 굳히기",
          tasks: ["말해보카 어휘력 측정 → 내 레벨 확인", "EWA Rookie 3편 + 단어장 30개", "Steady365 28일 도장판 1바퀴"],
          corners: ["malhae", "ewa", "steady"], check: "예상 어휘량 기록 · SRS 단어 30개" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "문장을 바르게 고쳐 쓰는 6개월",
          focus: "서술형 문법 기초 15문장 + 문법 태그로 약점 찾기",
          tasks: ["서술형 문법 기초 15문장 완주", "케쌤 5형식 영작 15문장", "말해보카 빈칸 퀴즈로 레벨 유지"],
          corners: ["grammar", "kessam", "malhae"], check: "틀린 문법 태그 3개 확인" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "스스로 진단하고 채우는 12개월",
          focus: "MRI 진단으로 약점을 찾고 교과 독해·어휘를 마무리",
          tasks: ["MRI급 서술형 진단 1회 + 취약 영역 집중 훈련", "EWA Skilled 3편 + 단어장 100개", "210문장 Unit 1~14 복습"],
          corners: ["mri", "ewa", "malhae", "habit"], check: "MRI 진단 재응시 · 취약 영역 100%" }
      ],
      extras: ["steady", "kessam", "habit"],
      tip: "어휘는 외운 수보다 다시 본 횟수예요. SRS 오답노트를 매주 토요일에 꼭 열어 주세요."
    },
    "middle-foundation": {
      stage: "middle", goal: "foundation",
      title: "중등 영어, 흔들리는 기본기 다시 세우기",
      summary: "파닉스·기초 어휘·문장 골격까지, 구멍 난 곳부터 차근차근 메워요.",
      daily: "하루 40분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "합성 파닉스 블렌딩 복습 + EWA Rookie 1편 읽기", c: "phonics" },
        { d: "화", task: "말해보카 어휘력 측정 → 빈칸 퀴즈 10문제", c: "malhae" },
        { d: "수", task: "마이티쳐 서술형 문법 기초 3문장", c: "grammar" },
        { d: "목", task: "Steady365 데일리 드롭 3표현 + 에그 스토리 1편", c: "steady" },
        { d: "금", task: "EWA 리더 + 내 단어장 10단어", c: "ewa" },
        { d: "토", task: "주말 복습 — SRS 오답노트 · 케쌤 5형식 영작 2문장", c: "kessam" },
        { d: "일", task: "A4 학습지 1장 · 주간 어휘 20개 재시험", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "구멍 난 기초 메우기",
          focus: "파닉스·기초 어휘·be동사/시제부터 차근차근",
          tasks: ["합성 파닉스 44음소 복습", "말해보카 어휘력 측정 → Lv.8 이상", "EWA Rookie 3편 + 단어장 30개"],
          corners: ["phonics", "malhae", "ewa"], check: "기초 어휘 300개 · 내 레벨 기록" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "문장 골격 세우기",
          focus: "5형식 문장과 서술형 문법 기초·중급 31문장",
          tasks: ["서술형 문법 기초 15 + 중급 16문장", "케쌤 5형식 영작 25문장", "Steady365 28일 두 바퀴"],
          corners: ["grammar", "kessam", "steady"], check: "5형식 문장 10개 스스로 쓰기" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "중등 내신 기본 문장 완성",
          focus: "서술형 문법 고급 + MRI 진단으로 취약 영역 완성",
          tasks: ["MRI 진단 → 취약 영역 집중 훈련", "서술형 문법 고급 16문장", "EWA Skilled 3편 + 단어장 100개"],
          corners: ["mri", "grammar", "ewa", "habit"], check: "MRI 진단 재응시 · 서술형 문법 47문장 복습" }
      ],
      extras: ["steady", "egg", "kessam", "habit"],
      tip: "중등 기초는 서술형 문법과 어휘 두 축이면 충분해요. 욕심내지 말고 주 3문장씩."
    },
    "middle-speaking": {
      stage: "middle", goal: "speaking",
      title: "중등 회화, 학교에서 쓰는 영어로",
      summary: "내 이야기를 1분 말하고, 경험과 의견을 3~5문장으로 이어요.",
      daily: "하루 45분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "리얼딜 Z1 스토리 1주제 키워드 → 3~5문장 초안", c: "realdeal" },
        { d: "화", task: "스픽 집중 말하기 20문장 발화", c: "speak26" },
        { d: "수", task: "말해보카 빈칸 퀴즈 10문제", c: "malhae" },
        { d: "목", task: "포도스피킹 1강좌 예습 → 1분 말하기", c: "podo" },
        { d: "금", task: "리얼딜 1분 독백 타이머 + 따라 말하기", c: "realdeal" },
        { d: "토", task: "주말 복습 — 브리핑 토론 1주제 · 꼬리 질문 3개", c: "ringle" },
        { d: "일", task: "이번 주 표현으로 1분 일기 말하기 · A4 1장", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "말문 트이기",
          focus: "리얼딜 Z1로 내 이야기 주제를 고르고 매일 1분 말하기",
          tasks: ["리얼딜 Z1 스토리 4주제 저장", "Steady365 데일리 드롭 28일", "크루잉 패턴 살 붙이기 1~3단계"],
          corners: ["realdeal", "steady", "crew"], check: "1분 독백 4개 저장" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "문장 이어 말하기",
          focus: "경험과 의견을 3~5문장으로 잇고, AI 튜터와 대화",
          tasks: ["포도스피킹 영어 4강좌", "스픽 100문장 발화 목표 2/3", "브리핑 토론 3주제"],
          corners: ["podo", "speak26", "ringle"], check: "1분 독백 10개 · 꼬리 질문 답변" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "유창성 완성",
          focus: "리얼딜 S1·S2로 의견 말하기, CAFP 진단으로 점검",
          tasks: ["리얼딜 Z1 완주 → S1 8주제", "스픽 100문장 3회 완주", "CAFP 4대 진단 1회"],
          corners: ["realdeal", "speak26", "ringle", "elea"], check: "의견 말하기 1분 · CAFP 재진단" }
      ],
      extras: ["steady", "crew", "podo", "speak26", "ringle", "elea", "output"],
      tip: "학교에서 배운 표현을 그날 1분 말해 보는 것이 핵심이에요. 리얼딜 스토리에 저장해 두세요."
    },
    "middle-exam": {
      stage: "middle", goal: "exam",
      title: "중등 내신, 서술형·어휘로 잡는다",
      summary: "단어 레벨을 올리고 문법 태그 통계로 약한 곳만 핀셋으로 다시 풀어요.",
      daily: "하루 50분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "말해보카 어휘력 측정 → 레벨 빈칸 퀴즈 10문제", c: "malhae" },
        { d: "화", task: "마이티쳐 서술형 문법 중급 3문장", c: "grammar" },
        { d: "수", task: "EWA 리더 1편 + 단어장 SRS 10단어", c: "ewa" },
        { d: "목", task: "케쌤 5형식 영작 3문장", c: "kessam" },
        { d: "금", task: "최선 순환 4스킬 — 읽기→어휘→듣기→쓰기 1바퀴", c: "chosen" },
        { d: "토", task: "주말 복습 — MRI 취약 영역 훈련 · 오답 문법 태그", c: "mri" },
        { d: "일", task: "A4 학습지 1장 · 서술형 5문장 다시 쓰기", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "내신 어휘·문법 기초 다지기",
          focus: "단어 레벨을 올리고 서술형 문법 기초·중급에 적응",
          tasks: ["말해보카 레벨 +3 · 빈칸 퀴즈 100문제", "서술형 문법 기초 15 + 중급 16문장", "EWA Rookie 3편 + 단어장 30개"],
          corners: ["malhae", "grammar", "ewa"], check: "빈칸 퀴즈 정확도 70%" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "서술형 문법 마스터",
          focus: "고급 16문장 + MRI 진단으로 8영역 약점 파악",
          tasks: ["서술형 문법 고급 16문장", "MRI급 서술형 진단 1회 + 취약 훈련", "케쌤 5형식 영작 25문장 완주"],
          corners: ["grammar", "mri", "kessam"], check: "MRI 진단 level 4 이상" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "내신 서술형 자신감",
          focus: "취약 영역 100% + 단어장 100개 + 실전 점검",
          tasks: ["MRI 진단 재응시 · 취약 영역 100%", "EWA Skilled 3편 + 단어장 100개", "학습 습관 리포트로 공부 시간 점검"],
          corners: ["mri", "ewa", "habit"], check: "서술형 47문장 중 틀린 문장 0개" }
      ],
      extras: ["kessam", "chosen", "habit", "output"],
      tip: "중등 내신은 문법 태그 통계가 제일 정직해요. 약한 태그만 핀셋으로 다시 풀면 됩니다."
    },
    "high-foundation": {
      stage: "high", goal: "foundation",
      title: "고등, 멈춘 기본기부터 다시",
      summary: "어휘 레벨과 문법 태그를 숫자로 확인하고 출발선을 정해요.",
      daily: "하루 50분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "말해보카 어휘력 측정 → 빈칸 퀴즈 15문제", c: "malhae" },
        { d: "화", task: "마이티쳐 서술형 문법 중급 3문장", c: "grammar" },
        { d: "수", task: "EWA 리더 Skilled 1편 + 단어장 10단어", c: "ewa" },
        { d: "목", task: "케쌤 5형식 영작 3문장", c: "kessam" },
        { d: "금", task: "서술형 문법 기초 복습 + MRI 취약 영역", c: "mri" },
        { d: "토", task: "주말 복습 — 최선 순환 4스킬 1바퀴", c: "chosen" },
        { d: "일", task: "A4 학습지 1장 · 주간 어휘 20개 재시험", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "어휘·문법 구멍 찾기",
          focus: "어휘 레벨 측정과 기초 문법으로 출발선 정하기",
          tasks: ["말해보카 어휘력 측정 → 레벨 기록", "서술형 문법 기초 15문장", "EWA Rookie 3편 + 단어장 30개"],
          corners: ["malhae", "grammar", "ewa"], check: "예상 어휘량 · 문법 태그 3개" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "문장 정확도 끌어올리기",
          focus: "서술형 문법 중·고급 32문장과 5형식 영작",
          tasks: ["서술형 문법 중급 16 + 고급 16문장", "케쌤 5형식 영작 25문장", "MRI급 서술형 진단 1회"],
          corners: ["grammar", "kessam", "mri"], check: "MRI 진단 level 4" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "고등 기본 어휘·독해 완성",
          focus: "어휘 5,000선과 서술형 문법 마무리",
          tasks: ["말해보카 Lv.19 이상 유지", "EWA Skilled 3편 + Advanced 1편", "MRI 진단 재응시 · 학습 습관 리포트"],
          corners: ["malhae", "ewa", "mri", "habit"], check: "서술형 47문장 통과 · 단어장 100개" }
      ],
      extras: ["kessam", "chosen", "habit", "output"],
      tip: "고등 기초는 시간이 아니라 틀린 문장을 다시 쓰는 것이 점수를 올려요."
    },
    "high-speaking": {
      stage: "high", goal: "speaking",
      title: "고등 회화, 1분 스피치로",
      summary: "면접·발표로 이어지는 말하기. 1분 독백을 포트폴리오로 쌓아요.",
      daily: "하루 60분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "리얼딜 S1 스토리 1주제 → 1분 독백 타이머", c: "realdeal" },
        { d: "화", task: "스픽 집중 말하기 20문장", c: "speak26" },
        { d: "수", task: "말해보카 빈칸 퀴즈 10문제", c: "malhae" },
        { d: "목", task: "포도스피킹 1강좌 + 브리핑 토론 1주제", c: "podo" },
        { d: "금", task: "엘리아 AI 튜터 대화 1회", c: "elea" },
        { d: "토", task: "주말 복습 — 1분 독백 2회 · 따라 말하기 체크", c: null },
        { d: "일", task: "이번 주 주제로 영어 일기 3문장 · A4 1장", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "1분 말하기 시작",
          focus: "리얼딜 Z1→S1로 나를 말하는 주제를 확장",
          tasks: ["리얼딜 Z1 16주제 복습 → S1 4주제", "Steady365 데일리 드롭 28일", "스픽 100문장 1회 완주"],
          corners: ["realdeal", "steady", "speak26"], check: "1분 독백 8개 저장" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "토론·의견 말하기",
          focus: "브리핑 토론과 AI 튜터로 의견 말하기 훈련",
          tasks: ["브리핑 토론 6주제", "포도스피킹 영어 4강좌", "말해보카 Lv.15 이상"],
          corners: ["ringle", "podo", "malhae"], check: "찬반 의견 1분 말하기" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "유창성·표현 완성",
          focus: "CAFP 진단과 엘리아 CEFR 로드맵으로 점검",
          tasks: ["리얼딜 S1 16주제 → S2 4주제", "CAFP 4대 진단 · 재진단", "엘리아 CEFR 단계 업데이트"],
          corners: ["realdeal", "ringle", "elea", "speak26"], check: "1분 스피치 3회 · CAFP 등급 기록" }
      ],
      extras: ["steady", "podo", "speak26", "ringle", "elea", "output"],
      tip: "고등 회화는 면접·발표와 이어져요. 리얼딜 스토리 저장본이 곧 말하기 포트폴리오가 돼요."
    },
    "high-exam": {
      stage: "high", goal: "exam",
      title: "고등 내신·수능, 어휘·서술형으로",
      summary: "틀린 문법 태그와 어휘 레벨을 매주 숫자로 보며 실전에 대비해요.",
      daily: "하루 60~70분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "말해보카 어휘력 측정 → 빈칸 퀴즈 20문제", c: "malhae" },
        { d: "화", task: "마이티쳐 서술형 문법 고급 3문장", c: "grammar" },
        { d: "수", task: "EWA 리더 Advanced 1편 + 단어장 15단어", c: "ewa" },
        { d: "목", task: "케쌤 5형식 영작 3문장", c: "kessam" },
        { d: "금", task: "최선 순환 4스킬 1바퀴 + MRI 취약 훈련", c: "chosen" },
        { d: "토", task: "주말 복습 — 정답률·학습 시간 점검", c: "habit" },
        { d: "일", task: "A4 학습지 1장 · 서술형 5문장 다시 쓰기", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "어휘·문법 진단",
          focus: "내 레벨과 취약 문법을 데이터로 확인",
          tasks: ["말해보카 어휘력 측정 → Lv.19 이상", "MRI급 서술형 진단 1회", "서술형 문법 중급 16문장"],
          corners: ["malhae", "mri", "grammar"], check: "MRI 영역별 취약도 저장" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "서술형·독해 완성",
          focus: "고급 16문장 + 원서 독해 + 단어장 확장",
          tasks: ["서술형 문법 고급 16문장", "EWA Skilled·Advanced 완독", "케쌤 5형식 영작 25문장"],
          corners: ["grammar", "ewa", "kessam"], check: "빈칸 퀴즈 정확도 80% · 단어장 100개" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "실전 점검",
          focus: "MRI 재진단 · 습관 리포트 · 어휘 유지로 마무리",
          tasks: ["MRI 진단 재응시 · 전 영역 80%", "말해보카 Lv.22 이상 유지", "학습 습관 리포트 주간 점검"],
          corners: ["mri", "malhae", "habit", "ewa"], check: "서술형 47문장 0오답 · 어휘 8,000선" }
      ],
      extras: ["kessam", "chosen", "habit", "output"],
      tip: "고등 내신은 틀린 문법 태그와 어휘 레벨을 매주 숫자로 보는 것이 답이에요."
    },
    "adult-foundation": {
      stage: "adult", goal: "foundation",
      title: "성인 왕초보, 2027년 12월의 나",
      summary: "하루 20분을 지키며 파닉스·기초 어휘·여행 회화까지 가는 길이에요.",
      daily: "하루 20~25분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "합성 파닉스 블렌딩 10분 + 따라 읽기", c: "phonics" },
        { d: "화", task: "Steady365 데일리 드롭 3표현 → 내 문장 1개", c: "steady" },
        { d: "수", task: "말해보카 어휘력 측정 → 빈칸 퀴즈 10문제", c: "malhae" },
        { d: "목", task: "EWA 리더 Rookie 1편 탭하며 읽기 + 단어장", c: "ewa" },
        { d: "금", task: "마이티쳐 서술형 문법 기초 2문장", c: "grammar" },
        { d: "토", task: "주말 복습 — 터치 스토리북 · 리듬 챈트 1편", c: "egg" },
        { d: "일", task: "A4 1쪽 인쇄 · 이번 주 표현 5개 소리 내어 읽기", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "영어와 다시 친해지기",
          focus: "파닉스·기초 어휘·하루 20분 루틴",
          tasks: ["합성 파닉스 44음소 완주", "Steady365 28일 도장판", "말해보카 어휘력 측정"],
          corners: ["phonics", "steady", "malhae"], check: "표현 84개 · 내 레벨 기록" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "짧은 문장으로 말하기",
          focus: "리얼딜 Z1로 자기소개와 좋아하는 것 말하기",
          tasks: ["리얼딜 Z1 스토리 4주제", "EWA Rookie 3편 + 단어장 30개", "서술형 문법 기초 15문장"],
          corners: ["realdeal", "ewa", "grammar"], check: "자기소개 30초 말하기" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "여행·일상 회화 자신감",
          focus: "일상 상황 말하기와 기본 문법 마무리",
          tasks: ["리얼딜 Z1 16주제 중 8주제", "케쌤 5형식 영작 15문장", "EWA Skilled 3편"],
          corners: ["realdeal", "kessam", "ewa", "malhae"], check: "1분 자기소개 · 스토리 8개" }
      ],
      extras: ["phonics", "steady", "egg", "kessam"],
      tip: "성인 기초는 하루 20분을 지키는 게 전부예요. 바쁜 날은 Steady365 3표현만 해도 성공이에요."
    },
    "adult-speaking": {
      stage: "adult", goal: "speaking",
      title: "성인 회화, 2027년에 유창하게",
      summary: "일·여행·취미 중 하나를 골라 실제로 쓸 상황부터 말해요.",
      daily: "하루 30~40분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "리얼딜 Z1/S1 스토리 1주제 → 1분 독백 타이머", c: "realdeal" },
        { d: "화", task: "스픽 집중 말하기 20문장", c: "speak26" },
        { d: "수", task: "포도스피킹 1강좌 예습 → 1분 말하기", c: "podo" },
        { d: "목", task: "브리핑 토론 1주제", c: "ringle" },
        { d: "금", task: "크루잉 패턴 살 붙이기 1단계", c: "crew" },
        { d: "토", task: "주말 복습 — 말해보카 빈칸 퀴즈 10문제", c: "malhae" },
        { d: "일", task: "이번 주 표현으로 영어 일기 3문장 · A4 1장", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "입 열기",
          focus: "Z1 자기소개·좋아하는 것, 매일 1분 말하기",
          tasks: ["리얼딜 Z1 16주제 중 6주제", "Steady365 28일", "스픽 100문장 1회"],
          corners: ["realdeal", "steady", "speak26"], check: "1분 독백 6개 저장" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "대화 이어가기",
          focus: "포도스피킹·브리핑 토론으로 묻고 답하기",
          tasks: ["포도스피킹 영어 4강좌", "브리핑 토론 6주제", "크루잉 패턴 1~3단계"],
          corners: ["podo", "ringle", "crew"], check: "1분 독백 12개 · 토론 3회" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "유창성 완성",
          focus: "리얼딜 S1·S2와 엘리아 AI 튜터로 마무리",
          tasks: ["리얼딜 S1 16주제 → S2 4주제", "CAFP 4대 진단 1회", "스픽 100문장 3회 완주"],
          corners: ["realdeal", "ringle", "elea", "speak26"], check: "의견 말하기 1분 · CAFP 등급" }
      ],
      extras: ["steady", "crew", "podo", "speak26", "ringle", "elea", "output"],
      tip: "성인 회화는 실제로 쓸 상황을 정하는 게 시작이에요. 일·여행·취미 중 하나를 골라 리얼딜 주제로 잡으세요."
    },
    "adult-exam": {
      stage: "adult", goal: "exam",
      title: "성인 어휘·서술형, 시험·자격 대비",
      summary: "주간 학습 시간을 먼저 고정하고, 어휘 레벨과 MRI 진단으로 점검해요.",
      daily: "하루 35~45분 · 주 5일 + 주말 복습",
      week: [
        { d: "월", task: "말해보카 어휘력 측정 → 빈칸 퀴즈 15문제", c: "malhae" },
        { d: "화", task: "마이티쳐 서술형 문법 중급 3문장", c: "grammar" },
        { d: "수", task: "EWA 리더 Skilled 1편 + 단어장 10단어", c: "ewa" },
        { d: "목", task: "케쌤 5형식 영작 3문장", c: "kessam" },
        { d: "금", task: "최선 순환 4스킬 1바퀴", c: "chosen" },
        { d: "토", task: "주말 복습 — MRI 취약 영역 훈련", c: "mri" },
        { d: "일", task: "A4 학습지 1장 · 서술형 3문장 다시 쓰기", c: null }
      ],
      phases: [
        { id: "m3", label: "3개월", range: "2027.1~3월", title: "어휘 레벨 진단",
          focus: "내 어휘·문법 수준을 숫자로 확인",
          tasks: ["말해보카 어휘력 측정 → 레벨 기록", "서술형 문법 기초 15문장", "EWA Rookie 3편 + 단어장 30개"],
          corners: ["malhae", "grammar", "ewa"], check: "어휘량·문법 태그 기록" },
        { id: "m6", label: "6개월", range: "2027.4~6월", title: "서술형 완성",
          focus: "중·고급 32문장 + 5형식 영작",
          tasks: ["서술형 문법 중급 16 + 고급 16문장", "케쌤 5형식 영작 25문장", "MRI급 서술형 진단 1회"],
          corners: ["grammar", "kessam", "mri"], check: "MRI 진단 level 4" },
        { id: "m12", label: "12개월", range: "2027.7~12월", title: "시험·자격 대비 마무리",
          focus: "어휘 5,000+ · 서술형 47문장 · 습관 리포트",
          tasks: ["말해보카 Lv.19 이상", "MRI 진단 재응시 · 전 영역 80%", "학습 습관 리포트 주간 점검"],
          corners: ["malhae", "mri", "habit", "ewa"], check: "서술형 47문장 0오답" }
      ],
      extras: ["kessam", "chosen", "habit", "output"],
      tip: "성인 시험 대비는 주간 학습 시간을 먼저 고정하세요. 습관 리포트의 오늘 5문항 세트가 기준이 돼요."
    }
  };

  function planKey(stage, goal) { return str(stage) + "-" + str(goal); }
  function planFor(stage, goal) {
    var k = planKey(stage, goal);
    return Object.prototype.hasOwnProperty.call(PLANS, k) ? PLANS[k] : null;
  }
  function allPlanKeys() { return Object.keys(PLANS); }

  /* ============================================================
   * 상태 · DOM helpers
   * ============================================================ */
  var M = { deps: null, root: null, printRoot: null, step: "q1", stage: null, goal: null };

  function D() { return M.deps || {}; }
  function S() { return global.KingStore || null; }
  function storeApi() {
    var s = S();
    return s && s.nexple35 ? s.nexple35 : null;
  }
  function savedState() {
    try {
      var a = storeApi();
      return a && a.get ? a.get() : null;
    } catch (e) { return null; }
  }
  function toast(msg) { if (D().toast) { try { D().toast(msg); } catch (e) { /* noop */ } } }
  function beep(kind) { if (D().beep) { try { D().beep(kind); } catch (e) { /* noop */ } } }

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

  function ensureLoaded() {
    if (M.stage && M.goal && planFor(M.stage, M.goal)) return;
    var st = savedState();
    if (st && st.stage && st.goal && planFor(st.stage, st.goal)) {
      M.stage = st.stage; M.goal = st.goal; M.step = "result";
    }
  }

  /* ============================================================
   * 화면 — 질문 (Q1 · Q2)
   * ============================================================ */
  function heroBlock(kicker, title, sub) {
    return el("section", { class: "nx-hero" }, [
      el("p", { class: "nx-hero-kicker", text: kicker }),
      el("h1", { class: "nx-hero-title", text: title }),
      el("p", { class: "nx-hero-sub", text: sub })
    ]);
  }

  function viewQuestion() {
    var wrap = el("div", { class: "nx-view nx-view-q" });
    wrap.appendChild(heroBlock("2027 ENGLISH PLAN · v35", "2문항 2027 영어교육 계획서",
      "연락처 없이 딱 2개 질문에 답하면 3·6·12개월 맞춤 계획서가 바로 나와요."));

    wrap.appendChild(el("div", { class: "nx-steps" }, [
      el("span", { class: "nx-step" + (M.step === "q1" ? " is-on" : " is-done"), text: "Q1 연령·단계" }),
      el("span", { class: "nx-step-line" }),
      el("span", { class: "nx-step" + (M.step === "q2" ? " is-on" : ""), text: "Q2 핵심 목표" })
    ]));

    wrap.appendChild(el("section", { class: "nx-qcard" + (M.step === "q1" ? " is-on" : " is-done"), id: "n5Q1" }, [
      el("p", { class: "nx-q-no", text: "Q1" }),
      el("h2", { class: "nx-q-title", text: "학습자 연령/단계는요?" }),
      el("p", { class: "nx-q-sub", text: "한 명만 고르면 돼요. 계획서의 하루 분량과 코너가 여기에 맞춰 바뀌어요." }),
      el("div", { class: "nx-opts" }, STAGES.map(function (s) {
        var on = M.stage === s.id;
        return el("button", {
          class: "nx-opt nx-opt-stage" + (on ? " is-on" : ""), id: "n5Stage-" + s.id, type: "button",
          "aria-pressed": on ? "true" : "false",
          on: { click: function () { pickStage(s.id); } }
        }, [
          el("span", { class: "nx-opt-emoji", text: s.emoji }),
          el("span", { class: "nx-opt-copy" }, [
            el("b", { class: "nx-opt-title", text: s.ko }),
            el("span", { class: "nx-opt-sub", text: s.tagline })
          ])
        ]);
      }))
    ]));

    if (M.step === "q2") {
      var st = stageById(M.stage);
      wrap.appendChild(el("section", { class: "nx-qcard is-on", id: "n5Q2" }, [
        el("div", { class: "nx-q-picked" }, [
          el("span", { class: "nx-q-picked-label", text: "Q1 답변" }),
          el("b", { class: "nx-q-picked-val", text: st ? st.emoji + " " + st.ko : "" }),
          el("button", { class: "nx-link-btn", id: "n5BackQ1", type: "button", on: { click: backToQ1 } }, ["바꾸기"])
        ]),
        el("p", { class: "nx-q-no", text: "Q2" }),
        el("h2", { class: "nx-q-title", text: "2027년 핵심 목표는요?" }),
        el("p", { class: "nx-q-sub", text: "가장 중요한 한 가지를 고르세요. 나머지 코너는 계획서에 함께 넣어 드려요." }),
        el("div", { class: "nx-opts nx-opts-goal" }, GOALS.map(function (g) {
          var on = M.goal === g.id;
          return el("button", {
            class: "nx-opt nx-opt-goal" + (on ? " is-on" : ""), id: "n5Goal-" + g.id, type: "button",
            "aria-pressed": on ? "true" : "false",
            on: { click: function () { pickGoal(g.id); } }
          }, [
            el("span", { class: "nx-opt-emoji", text: g.emoji }),
            el("span", { class: "nx-opt-copy" }, [
              el("b", { class: "nx-opt-title", text: g.ko }),
              el("span", { class: "nx-opt-sub", text: g.tagline })
            ]),
            g.sub ? el("span", { class: "nx-goal-sub", text: g.sub }) : null
          ]);
        }))
      ]));
    }

    wrap.appendChild(el("p", { class: "nx-honest", text: "연락처는 받지 않아요. 선택한 2문항과 계획서는 이 기기(localStorage)에만 저장돼요." }));
    return wrap;
  }

  /* ============================================================
   * 화면 — 결과 (3·6·12개월 계획서)
   * ============================================================ */
  function cornerBtn(cid, domId, withDesc) {
    var c = CORNERS[cid];
    if (!c) return null;
    return el("button", { class: "nx-corner", id: domId, type: "button", on: { click: function () { goCorner(cid); } } }, [
      el("span", { class: "nx-corner-emoji", text: c.emoji }),
      el("span", { class: "nx-corner-copy" }, [
        el("b", { class: "nx-corner-name", text: c.name }),
        withDesc === false ? null : el("span", { class: "nx-corner-desc", text: c.desc })
      ]),
      el("span", { class: "nx-corner-go", text: "열기 ›" })
    ]);
  }

  function phaseCard(ph) {
    return el("section", { class: "nx-phase nx-phase-" + ph.id, id: "n5Phase-" + ph.id }, [
      el("div", { class: "nx-phase-top" }, [
        el("span", { class: "nx-phase-badge", text: ph.label }),
        el("span", { class: "nx-phase-range", text: ph.range }),
        el("b", { class: "nx-phase-title", text: ph.title })
      ]),
      el("p", { class: "nx-phase-focus", text: ph.focus }),
      el("ul", { class: "nx-phase-tasks" }, ph.tasks.map(function (t) { return el("li", { text: t }); })),
      el("div", { class: "nx-phase-corners" }, ph.corners.map(function (cid) {
        var c = CORNERS[cid];
        if (!c) return null;
        return el("button", {
          class: "nx-chip-btn", id: "n5PhaseGo-" + ph.id + "-" + cid, type: "button",
          on: { click: function () { goCorner(cid); } }
        }, [c.emoji + " " + c.short]);
      })),
      el("p", { class: "nx-phase-check", text: "✅ " + ph.check })
    ]);
  }

  function viewResult() {
    var plan = planFor(M.stage, M.goal);
    if (!plan) return viewQuestion();
    var stage = stageById(M.stage);
    var goal = goalById(M.goal);
    var saved = savedState();
    var wrap = el("div", { class: "nx-view nx-view-result" });

    wrap.appendChild(el("section", { class: "nx-hero nx-hero-result", id: "n5Result" }, [
      el("p", { class: "nx-hero-kicker", text: "2027 ENGLISH PLAN · 3·6·12개월" }),
      el("h1", { class: "nx-hero-title", id: "n5ResultTitle", text: plan.title }),
      el("p", { class: "nx-hero-sub", id: "n5ResultSub", text: plan.summary }),
      el("div", { class: "nx-tags", id: "n5ResultTags" }, [
        el("span", { class: "nx-tag nx-tag-stage", text: stage.emoji + " " + stage.ko }),
        el("span", { class: "nx-tag nx-tag-goal", text: goal.emoji + " " + goal.ko + (goal.sub ? " · " + goal.sub : "") }),
        el("span", { class: "nx-tag nx-tag-time", text: "⏱ " + plan.daily })
      ]),
      el("p", { class: "nx-saved", id: "n5SavedNote", text: saved && saved.at ? "🔒 이 기기에 저장됨 — 다시 열면 이 계획서가 그대로 나와요" : "🔒 이 기기에만 저장돼요" })
    ]));

    wrap.appendChild(el("div", { class: "nx-sec-head" }, [
      el("h2", { text: "3 · 6 · 12개월 계획서" }),
      el("span", { class: "nx-sec-right", text: stage.ko + " × " + goal.ko })
    ]));
    var phasesBox = el("div", { class: "nx-phases", id: "n5Phases" });
    plan.phases.forEach(function (ph) { phasesBox.appendChild(phaseCard(ph)); });
    wrap.appendChild(phasesBox);

    wrap.appendChild(el("div", { class: "nx-sec-head" }, [
      el("h2", { text: "추천 주간 루틴" }),
      el("span", { class: "nx-sec-right", text: plan.daily })
    ]));
    var weekBox = el("div", { class: "nx-week", id: "n5Week" });
    plan.week.forEach(function (w, i) {
      var c = w.c ? CORNERS[w.c] : null;
      weekBox.appendChild(el("div", { class: "nx-week-row" + (w.d === "토" || w.d === "일" ? " is-weekend" : ""), id: "n5Week-" + i }, [
        el("span", { class: "nx-week-day", text: w.d }),
        el("span", { class: "nx-week-task", text: w.task }),
        c ? el("button", {
          class: "nx-week-go", id: "n5WeekGo-" + i, type: "button", "aria-label": c.name + " 열기",
          on: { click: function () { goCorner(w.c); } }
        }, [c.emoji]) : el("span", { class: "nx-week-go is-empty", text: "·" })
      ]));
    });
    wrap.appendChild(weekBox);

    wrap.appendChild(el("div", { class: "nx-sec-head" }, [
      el("h2", { text: "오늘 바로 열어볼 코너" }),
      el("span", { class: "nx-sec-right", text: "탭하면 실제 화면으로 이동" })
    ]));
    var cornersBox = el("div", { class: "nx-corners", id: "n5Corners" });
    CORE_IDS.forEach(function (cid) { cornersBox.appendChild(cornerBtn(cid, "n5Go-" + cid, true)); });
    plan.extras.forEach(function (cid) { cornersBox.appendChild(cornerBtn(cid, "n5Go-" + cid, true)); });
    wrap.appendChild(cornersBox);

    wrap.appendChild(el("div", { class: "nx-actions no-print" }, [
      el("button", { class: "btn btn-primary btn-wide", id: "n5PrintBtn", type: "button", on: { click: function () { if (D().openPrint) D().openPrint(); } } }, ["🖨️ A4 계획서 인쇄"]),
      el("button", { class: "btn btn-ghost btn-wide", id: "n5Remake", type: "button", on: { click: remake } }, ["🔄 2문항 다시 골라 새 계획서 만들기"])
    ]));
    wrap.appendChild(el("p", { class: "nx-tip", id: "n5Tip", text: "💡 " + plan.tip }));
    wrap.appendChild(el("p", { class: "nx-honest", id: "n5Honest", text: "이 계획서는 선택한 2문항으로 킹링고의 학습 코너를 조합한 참고안이에요. 실제 학습 속도와 효과는 개인에 따라 달라질 수 있어요." }));
    wrap.appendChild(el("p", { class: "nx-foot", text: "킹링고 v35 · 2문항 2027 영어교육 계획서 — 기록은 이 기기에만 저장돼요." }));
    return wrap;
  }

  /* ============================================================
   * A4 1쪽 계획서 인쇄 뷰
   * ============================================================ */
  function printPaper() {
    var plan = planFor(M.stage, M.goal);
    if (!plan) return el("p", { class: "nx-honest", text: "아직 계획서가 없어요. 먼저 2문항을 골라 주세요." });
    var stage = stageById(M.stage);
    var goal = goalById(M.goal);
    var paper = el("section", { class: "nx-paper", id: "n5Paper" });

    paper.appendChild(el("header", { class: "nx-p-head" }, [
      el("p", { class: "nx-p-brand", text: "킹링고 · 2027 ENGLISH PLAN" }),
      el("h1", { class: "nx-p-title", id: "n5PaperTitle", text: "2027 영어교육 계획서" }),
      el("p", { class: "nx-p-sub", id: "n5PaperSub", text: plan.title }),
      el("div", { class: "nx-p-meta", id: "n5PaperMeta" }, [
        el("span", { text: "연령/단계: " + stage.ko }),
        el("span", { text: "핵심 목표: " + goal.ko + (goal.sub ? "(" + goal.sub + ")" : "") }),
        el("span", { text: "하루 분량: " + plan.daily }),
        el("span", { text: "기간: 2027.1 ~ 12월" })
      ])
    ]));

    var pPhases = el("div", { class: "nx-p-phases", id: "n5PPhases" });
    plan.phases.forEach(function (ph) {
      pPhases.appendChild(el("section", { class: "nx-p-phase", id: "n5PPhase-" + ph.id }, [
        el("div", { class: "nx-p-phase-top" }, [
          el("span", { class: "nx-p-phase-badge", text: ph.label }),
          el("span", { class: "nx-p-phase-range", text: ph.range })
        ]),
        el("b", { class: "nx-p-phase-title", text: ph.title }),
        el("p", { class: "nx-p-phase-focus", text: ph.focus }),
        el("ul", { class: "nx-p-tasks" }, ph.tasks.map(function (t) { return el("li", { text: t }); })),
        el("p", { class: "nx-p-corners", text: "코너: " + ph.corners.map(function (cid) { return CORNERS[cid] ? CORNERS[cid].short : cid; }).join(" · ") }),
        el("p", { class: "nx-p-check", text: "☑ " + ph.check })
      ]));
    });
    paper.appendChild(pPhases);

    paper.appendChild(el("h2", { class: "nx-p-h", text: "추천 주간 루틴" }));
    var pWeek = el("div", { class: "nx-p-week", id: "n5PWeek" });
    plan.week.forEach(function (w) {
      pWeek.appendChild(el("div", { class: "nx-p-week-row" }, [
        el("span", { class: "nx-p-week-day", text: w.d }),
        el("span", { class: "nx-p-week-task", text: w.task })
      ]));
    });
    paper.appendChild(pWeek);

    paper.appendChild(el("h2", { class: "nx-p-h", text: "오늘 바로 열어볼 코너 (해 본 날 □ 체크)" }));
    var cornersLine = CORE_IDS.concat(plan.extras).map(function (cid) {
      var c = CORNERS[cid];
      return c ? "□ " + c.emoji + " " + c.name : null;
    }).filter(Boolean);
    paper.appendChild(el("div", { class: "nx-p-corner-list", id: "n5PCorners" }, cornersLine.map(function (t) {
      return el("span", { class: "nx-p-corner", text: t });
    })));

    paper.appendChild(el("h2", { class: "nx-p-h", text: "나만의 기록" }));
    paper.appendChild(el("div", { class: "nx-p-notes" }, [
      el("p", { class: "nx-p-note-line" }, [el("b", { text: "이번 주에 실제로 해 본 것  " }), el("span", { class: "nx-p-blank" })]),
      el("p", { class: "nx-p-note-line" }, [el("b", { text: "다음 달에 바꿀 것  " }), el("span", { class: "nx-p-blank" })]),
      el("p", { class: "nx-p-note-line" }, [el("b", { text: "12개월 뒤 나의 목표  " }), el("span", { class: "nx-p-blank" })])
    ]));

    paper.appendChild(el("p", { class: "nx-p-foot", text: "킹링고 v35 · 2문항 2027 영어교육 계획서 — 선택한 2문항으로 학습 코너를 조합한 참고안이며, 실제 학습 효과는 개인에 따라 다릅니다." }));
    return paper;
  }

  function viewPrint() {
    var wrap = el("div", { class: "nx-view nx-print" });
    wrap.appendChild(el("div", { class: "nx-print-nav no-print" }, [
      el("button", { class: "nx-nav-btn", id: "n5PrintBack", type: "button", on: { click: function () { if (D().backFromPrint) D().backFromPrint(); } } }, ["‹ 계획서로 돌아가기"]),
      el("button", { class: "nx-nav-btn nx-nav-primary", id: "n5PrintDo", type: "button", on: { click: function () { if (global.print) { try { global.print(); } catch (e) { /* noop */ } } } } }, ["🖨️ 인쇄 / PDF 저장"])
    ]));
    wrap.appendChild(printPaper());
    return wrap;
  }

  /* ============================================================
   * 액션
   * ============================================================ */
  function paint() {
    if (!M.root) return;
    clearNode(M.root);
    M.root.appendChild(M.step === "result" ? viewResult() : viewQuestion());
  }
  function paintPrint() {
    if (!M.printRoot) return;
    clearNode(M.printRoot);
    M.printRoot.appendChild(viewPrint());
  }
  function goCorner(cid) {
    if (!CORNERS[cid]) return;
    if (D().openCorner) { try { D().openCorner(cid); } catch (e) { /* noop */ } }
  }
  function pickStage(id) {
    if (!stageById(id)) return;
    M.stage = id; M.goal = null; M.step = "q2";
    paint(); scrollTop();
  }
  function pickGoal(id) {
    if (!goalById(id) || !stageById(M.stage)) return;
    M.goal = id; M.step = "result";
    var a = storeApi();
    if (a && a.savePlan) { try { a.savePlan(M.stage, M.goal); } catch (e) { /* noop */ } }
    beep("correct");
    toast("2027 영어교육 계획서를 저장했어요");
    paint(); scrollTop();
  }
  function backToQ1() {
    M.step = "q1"; M.goal = null;
    paint(); scrollTop();
  }
  function remake() {
    var a = storeApi();
    if (a && a.reset) { try { a.reset(); } catch (e) { /* noop */ } }
    M.stage = null; M.goal = null; M.step = "q1";
    paint(); scrollTop();
  }
  function openHub() {
    var st = savedState();
    if (st && st.stage && st.goal && planFor(st.stage, st.goal)) {
      M.stage = st.stage; M.goal = st.goal; M.step = "result";
    } else {
      M.stage = null; M.goal = null; M.step = "q1";
    }
    paint(); scrollTop();
  }

  /* ---------- 공개 API ---------- */
  function mount(container, deps) {
    if (deps) M.deps = deps;
    M.root = container;
    ensureLoaded();
    paint();
  }
  function mountPrint(container, deps) {
    if (deps) M.deps = deps;
    M.printRoot = container;
    ensureLoaded();
    paintPrint();
  }
  function reset() {
    M.step = "q1"; M.stage = null; M.goal = null;
    if (M.root) paint();
    if (M.printRoot) paintPrint();
  }
  function stats() {
    var st = savedState();
    var has = !!(st && st.stage && st.goal && planFor(st.stage, st.goal));
    var stage = has ? stageById(st.stage) : null;
    var goal = has ? goalById(st.goal) : null;
    return {
      hasPlan: has, stage: has ? st.stage : null, goal: has ? st.goal : null,
      stageKo: stage ? stage.ko : "", goalKo: goal ? goal.ko : "",
      title: has ? planFor(st.stage, st.goal).title : "",
      daily: has ? planFor(st.stage, st.goal).daily : ""
    };
  }
  function debug() {
    ensureLoaded();
    var plan = M.stage && M.goal ? planFor(M.stage, M.goal) : null;
    return {
      step: M.step, stage: M.stage, goal: M.goal,
      planKey: plan ? planKey(plan.stage, plan.goal) : null,
      title: plan ? plan.title : null,
      phases: plan ? plan.phases.length : 0,
      week: plan ? plan.week.length : 0,
      extras: plan ? plan.extras.slice() : [],
      coreCount: CORE_IDS.length,
      saved: savedState()
    };
  }

  global.KING_NEXPLE35 = {
    STAGES: STAGES, GOALS: GOALS, CORNERS: CORNERS, CORE_IDS: CORE_IDS, PLANS: PLANS,
    planKey: planKey, planFor: planFor, allPlanKeys: allPlanKeys,
    stageById: stageById, goalById: goalById
  };
  global.KingNexple35 = {
    mount: mount, mountPrint: mountPrint, reset: reset, debug: debug, stats: stats,
    openHub: openHub, pickStage: pickStage, pickGoal: pickGoal, backToQ1: backToQ1, remake: remake, goCorner: goCorner
  };
})(typeof window !== "undefined" ? window : globalThis);
