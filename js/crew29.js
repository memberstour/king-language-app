/* 킹링고 — v29 크루잉글리쉬(CREW English) 영어 PT 팩 (핵심 3종)
 *  1) 6단계 '패턴 살 붙이기' 확장 드릴 (10분 영어 홈트)
 *     핵심 회화 패턴 16개: 1단계 핵심 뼈대 → 2단계 대상/명사 → 3단계 행동(동명사·구) → 4단계 시간·장소
 *     → 5단계 이유·감정 → 6단계 실전 상황 대화 응답. 단계마다 TTS(보통/천천히)·청크 조립/직접 입력·따라 말하기 체크.
 *  2) '감정 표현 & 스몰톡' 집중 PT 트랙
 *     6개 감정 테마(짜증·질림 / 괜찮음·동의 / 기대·설렘 / 당황·실수 / 안도 / 망설임) × 3상황:
 *     상황 제시 → 내 감정 패턴 고르기 → 내 문장으로 말하기 → 원어민 스몰톡 이어가기 → PT 코칭 피드백.
 *     + 일상 스몰톡 이어가기 세트 4개(주말·날씨·음식·일).
 *  3) 3개월(12주) PT 세트 트래커 & A4 영어 홈트북 인쇄
 *     완주 시 세트·출석 도장·연속 기록·84일 성장 게이지를 localStorage에 기록·시각화.
 *     오늘의 패턴 10개·단계별 확장 예문(1장) + 빈칸 복습 테스트(2장)를 A4로 인쇄.
 * 데이터·채점 로직(KING_CREW29)과 화면(KingCrew29)으로 나뉘고, 오프라인에서 그대로 동작합니다.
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
  function addDays(key, n) {
    if (C && C.addDays) return C.addDays(key, n);
    var p = String(key || dateKey()).split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0, 0);
    d.setDate(d.getDate() + n);
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (dd < 10 ? "0" + dd : dd);
  }
  function diffDays(a, b) {
    if (C && C.diffDays) return C.diffDays(a, b);
    return 0;
  }

  /* ============================================================
   * 6단계 '패턴 살 붙이기' 단계 정의
   * ============================================================ */
  var STEP_DEFS = [
    { n: 1, key: "bone", label: "핵심 뼈대", short: "뼈대", emoji: "🦴", hint: "패턴의 뼈대만 먼저 말해요." },
    { n: 2, key: "target", label: "대상·명사", short: "대상", emoji: "🎯", hint: "뼈대에 대상(명사)을 붙여요." },
    { n: 3, key: "action", label: "행동(동명사·구)", short: "행동", emoji: "🏃", hint: "행동을 동명사·구로 이어 붙여요." },
    { n: 4, key: "time", label: "시간·장소", short: "시간·장소", emoji: "🕒", hint: "언제, 어디서인지 살을 붙여요." },
    { n: 5, key: "reason", label: "이유·감정", short: "이유·감정", emoji: "💭", hint: "because / so로 이유·감정을 붙여요." },
    { n: 6, key: "scene", label: "실전 상황 대화 응답", short: "실전 응답", emoji: "💬", hint: "실전 대화에서 상대 말에 응답해요." }
  ];
  var TOTAL_STEPS = 6;
  var WEEKS = 12;
  var DAYS = 84;

  /* ============================================================
   * 감정 테마 6개
   * ============================================================ */
  var EMOTIONS = [
    {
      id: "annoyed", ko: "짜증·질림", en: "Annoyed & Fed Up", emoji: "😤", tint: "rose",
      desc: "야근·지각·반복되는 일에 질릴 때",
      phrases: [
        { en: "I'm sick of ~", ko: "~에 질렸어요", tip: "동명사(-ing)와 함께 자주 써요." },
        { en: "I'm so tired of ~", ko: "~에 지쳤어요", tip: "sick of보다 조금 부드러워요." },
        { en: "That really bugs me.", ko: "그거 정말 신경 쓰여요.", tip: "가벼운 짜증을 표현해요." },
        { en: "It drives me crazy.", ko: "미치겠어요.", tip: "반복되는 소음·상황에 써요." },
        { en: "I've had enough.", ko: "이제 지긋지긋해요.", tip: "더 이상 안 된다는 단호한 표현이에요." }
      ]
    },
    {
      id: "agree", ko: "괜찮음·동의", en: "Okay & Agree", emoji: "🤝", tint: "green",
      desc: "친구 제안을 흔쾌히 수락하거나 일정이 괜찮을 때",
      phrases: [
        { en: "I'm cool with ~", ko: "~는 괜찮아요/좋아요", tip: "명사·동명사와 함께 써요." },
        { en: "That works for me.", ko: "저는 괜찮아요.", tip: "시간·일정을 수락할 때 좋아요." },
        { en: "I'm totally fine with ~", ko: "~ 정말 괜찮아요.", tip: "totally로 강조해요." },
        { en: "Sounds good to me.", ko: "저도 좋아요.", tip: "가볍게 동의할 때 써요." },
        { en: "I'm on board.", ko: "찬성이에요/좋아요.", tip: "계획에 함께하겠다는 뜻이에요." }
      ]
    },
    {
      id: "excited", ko: "기대·설렘", en: "Excited & Looking Forward", emoji: "🤩", tint: "amber",
      desc: "여행·콘서트·맛있는 약속이 기대될 때",
      phrases: [
        { en: "I can't wait to ~", ko: "~하는 게 너무 기대돼요", tip: "to 다음엔 동사원형이 와요." },
        { en: "I'm looking forward to ~", ko: "~가 기다려져요", tip: "to 다음엔 명사·동명사예요." },
        { en: "I'm so excited about ~", ko: "~가 너무 기대돼요", tip: "기대되는 대상에는 about을 써요." },
        { en: "I'm in the mood for ~", ko: "~하고 싶은 기분이에요", tip: "먹고 싶은 것이나 하고 싶은 것에 써요." },
        { en: "I'm pumped!", ko: "완전 신나요!", tip: "친구 사이에서 쓰는 신나는 표현이에요." }
      ]
    },
    {
      id: "embarrassed", ko: "당황·실수", en: "Embarrassed & Oops", emoji: "😅", tint: "purple",
      desc: "엉뚱한 방에 들어갔거나 메시지를 잘못 보냈을 때",
      phrases: [
        { en: "It turns out ~", ko: "알고 보니 ~더라고요", tip: "뒤에 완전한 문장이 와요." },
        { en: "I didn't mean to ~", ko: "~할 의도가 아니었어요", tip: "실수로 그랬을 때 써요." },
        { en: "I ended up ~", ko: "결국 ~하게 됐어요", tip: "예상과 다른 결과를 말해요." },
        { en: "That was so awkward.", ko: "정말 어색했어요.", tip: "당황스러운 순간을 표현해요." },
        { en: "My bad!", ko: "내 실수야!", tip: "친한 사이에서 가볍게 사과해요." }
      ]
    },
    {
      id: "relieved", ko: "안도", en: "Relieved", emoji: "😮‍💨", tint: "teal",
      desc: "시험 합격·지갑 발견·간신히 마감을 지켰을 때",
      phrases: [
        { en: "I'm so relieved.", ko: "정말 다행이에요/안심이 돼요.", tip: "most는 부사로 '정말'이에요." },
        { en: "That's a relief.", ko: "한시름 놨어요.", tip: "한 문장으로 안도를 표현해요." },
        { en: "Thank goodness ~", ko: "~라서 정말 다행이에요", tip: "뒤에 문장이 와도 돼요." },
        { en: "I was worried sick.", ko: "엄청 걱정했어요.", tip: "worried sick은 '몹시 걱정한'이에요." },
        { en: "What a load off my mind!", ko: "한시름 놨어요!", tip: "burden이 사라진 느낌을 표현해요." }
      ]
    },
    {
      id: "hesitant", ko: "망설임", en: "Hesitant & Unsure", emoji: "🤔", tint: "indigo",
      desc: "살지 말지 고민되거나, 날씨가 걱정되거나, 약속을 거절해야 할 때",
      phrases: [
        { en: "I'm not sure if ~", ko: "~인지 잘 모르겠어요", tip: "뒤에 주어+동사가 와요." },
        { en: "What if ~?", ko: "~하면 어떡하지?", tip: "걱정되는 상황을 질문으로 말해요." },
        { en: "I'm afraid ~", ko: "아쉽지만 ~예요", tip: "정중하게 거절·부정을 말할 때 써요." },
        { en: "I'm still thinking about ~", ko: "아직 ~를 고민 중이에요", tip: "about 다음엔 명사·동명사예요." },
        { en: "I'm on the fence.", ko: "아직 갈팡질팡이에요.", tip: "찬반 사이에서 고민 중이라는 뜻이에요." }
      ]
    }
  ];
  function emotionById(id) {
    for (var i = 0; i < EMOTIONS.length; i++) if (EMOTIONS[i].id === id) return EMOTIONS[i];
    return EMOTIONS[0];
  }
  function emotionTint(id) { return emotionById(id).tint; }

  /* ============================================================
   * 패턴 16개 × 6단계 데이터
   * ============================================================ */
  function chunkify(text, seed) {
    var tokens = String(text).split(/\s+/).filter(function (t) { return t.length > 0; });
    var n = tokens.length;
    if (n <= 1) return tokens;
    var shift = (Math.abs(Number(seed) || 1) % n) || 1;
    var out = [];
    for (var i = 0; i < n; i++) out.push(tokens[(i + shift) % n]);
    if (out.join(" ") === tokens.join(" ")) out = out.slice().reverse();
    return out;
  }
  function seedOf(id, n) {
    var s = n * 7 + 3;
    for (var i = 0; i < id.length; i++) s += id.charCodeAt(i) * (i + 1);
    return s;
  }

  function P(id, pattern, base, ko, emotion, tip, rows, dlg) {
    var steps = rows.map(function (row, i) {
      var n = i + 1;
      var d = STEP_DEFS[i];
      return {
        n: n, key: d.key, label: d.label, short: d.short, emoji: d.emoji,
        answer: row[0], ko: row[1], tip: row[2] || "",
        chunks: chunkify(row[0], seedOf(id, n)),
        scene: "", line: "", lineKo: ""
      };
    });
    if (dlg) {
      var d6 = STEP_DEFS[5];
      steps.push({
        n: 6, key: d6.key, label: d6.label, short: d6.short, emoji: d6.emoji,
        answer: dlg.answer, ko: dlg.ko, tip: dlg.tip || "",
        chunks: chunkify(dlg.answer, seedOf(id, 6)),
        scene: dlg.scene, line: dlg.line, lineKo: dlg.lineKo
      });
    }
    return {
      id: id, pattern: pattern, base: base, ko: ko, emotion: emotion, tint: emotionTint(emotion),
      tip: tip, steps: steps,
      scene: dlg ? dlg.scene : "", line: dlg ? dlg.line : "", lineKo: dlg ? dlg.lineKo : "",
      dlgTip: dlg ? (dlg.tip || "") : ""
    };
  }

  var PATTERNS = [
    P("sick-of", "I'm sick of ~", "I'm sick of", "~에 질렸어요 / ~가 지긋지긋해요", "annoyed",
      "sick of 다음에는 명사나 동명사(-ing)가 와요.", [
        ["I'm sick of", "~에 질렸어요", "I'm sick of는 '지긋지긋하다'는 뜻의 패턴이에요."],
        ["I'm sick of this traffic", "이 교통체증에 질렸어요", "of 다음에 대상 명사 this traffic을 붙여요."],
        ["I'm sick of sitting in traffic", "차 안에 갇혀 있는 것에 질렸어요", "행동은 동명사 sitting으로 이어요."],
        ["I'm sick of sitting in traffic every morning", "매일 아침 차 안에 갇혀 있는 것에 질렸어요", "시간은 문장 끝에 붙여요."],
        ["I'm sick of sitting in traffic every morning because it wastes my time", "시간을 다 잡아먹어서 질렸어요", "because로 이유를 붙여요."],
      ], { answer: "I'm sick of sitting in traffic every morning because it wastes my time.", ko: "매일 아침 차 안에 갇히는 것에 질렸어요. 시간을 다 잡아먹거든요.", scene: "출근길, 지각 직전에 동료가 다가와요.", line: "You're late again. Rough commute?", lineKo: "또 늦었네. 출근길 힘들었어?", tip: "질문에 바로 대답하며 패턴 문장을 통째로 말해요." }),

    P("cool-with", "I'm cool with ~", "I'm cool with", "~는 괜찮아요 / 좋아요", "agree",
      "cool with 다음에는 명사·동명사가 와요. 흔쾌히 수락하는 느낌이에요.", [
        ["I'm cool with", "~는 괜찮아요", "I'm cool with는 '나는 ~도 좋아요'라는 뜻이에요."],
        ["I'm cool with pizza", "피자 좋아요", "대상 명사 pizza를 붙여요."],
        ["I'm cool with ordering pizza", "피자 시키는 거 괜찮아요", "행동은 동명사 ordering으로 이어요."],
        ["I'm cool with ordering pizza for dinner tonight", "오늘 저녁 피자 시키는 거 괜찮아요", "시간 for dinner tonight을 붙여요."],
        ["I'm cool with ordering pizza for dinner tonight because I'm too tired to cook", "요리하기 너무 힘들어서 괜찮아요", "because로 이유를 붙여요."],
      ], { answer: "I'm cool with ordering pizza for dinner tonight because I'm too tired to cook.", ko: "요리하기 너무 힘들어서 오늘 저녁 피자 시키는 거 괜찮아요.", scene: "저녁 메뉴를 정하는 중이에요.", line: "Should we order pizza for dinner?", lineKo: "저녁으로 피자 시킬까?", tip: "상대 제안을 흔쾌히 받아들이는 톤으로 말해요." }),

    P("turns-out", "It turns out ~", "It turns out", "알고 보니 ~더라고요", "embarrassed",
      "It turns out 다음에는 완전한 문장(주어+동사)이 와요.", [
        ["It turns out", "알고 보니 ~더라고요", "It turns out은 '알고 보니'라는 뜻이에요."],
        ["It turns out the date was wrong", "알고 보니 날짜가 틀렸더라고요", "대상·사실 the date was wrong을 붙여요."],
        ["It turns out I went to the wrong room", "알고 보니 엉뚱한 방에 갔더라고요", "행동 I went to the wrong room을 붙여요."],
        ["It turns out I went to the wrong room this morning", "오늘 아침 알고 보니 엉뚱한 방에 갔더라고요", "시간 this morning을 붙여요."],
        ["It turns out I went to the wrong room this morning because I misread the email", "이메일을 잘못 읽어서 엉뚱한 방에 갔더라고요", "because로 이유를 붙여요."],
      ], { answer: "It turns out I went to the wrong room this morning because I misread the email.", ko: "이메일을 잘못 읽어서 오늘 아침 엉뚱한 방에 갔더라고요.", scene: "회의실 문을 열었는데 모르는 사람들만 있어요.", line: "Why were you in the wrong room?", lineKo: "왜 엉뚱한 방에 있었어?", tip: "실수 이야기를 담담하게 풀어내요." }),

    P("ended-up", "I ended up ~", "I ended up", "결국 ~하게 됐어요", "embarrassed",
      "I ended up 다음에는 명사·동명사(-ing)가 와요. 예상과 다른 결과를 말해요.", [
        ["I ended up", "결국 ~하게 됐어요", "I ended up은 '결국 ~하게 됐다'는 뜻이에요."],
        ["I ended up at a cafe", "결국 카페에 들렀어요", "장소 at a cafe를 붙여요."],
        ["I ended up taking a taxi", "결국 택시를 탔어요", "행동은 동명사 taking으로 이어요."],
        ["I ended up taking a taxi to the airport", "공항까지 결국 택시를 탔어요", "장소 to the airport를 붙여요."],
        ["I ended up taking a taxi to the airport because I missed the bus", "버스를 놓쳐서 공항까지 택시를 탔어요", "because로 이유를 붙여요."],
      ], { answer: "I ended up taking a taxi to the airport because I missed the bus.", ko: "버스를 놓쳐서 공항까지 결국 택시를 탔어요.", scene: "인터뷰 질문을 받았어요.", line: "How did you get to the airport?", lineKo: "공항에는 어떻게 갔어요?", tip: "질문 시제에 맞춰 과거형으로 대답해요." }),

    P("feel-like", "I feel like ~", "I feel like", "~인 것 같아요 / ~하고 싶어요", "hesitant",
      "I feel like 다음에 명사(~가 땡겨요)나 동명사(~하고 싶어요)가 와요.", [
        ["I feel like", "~인 것 같아요 / ~하고 싶어요", "I feel like는 두 가지 뜻으로 쓰여요."],
        ["I feel like some ramen", "라면이 땡겨요", "명사 some ramen을 붙이면 '땡겨요'가 돼요."],
        ["I feel like watching a movie", "영화 보고 싶어요", "동명사 watching으로 '~하고 싶어요'를 만들어요."],
        ["I feel like watching a movie at home tonight", "오늘 밤 집에서 영화 보고 싶어요", "장소·시간 at home tonight을 붙여요."],
        ["I feel like watching a movie at home tonight because I need to relax", "좀 쉬어야 해서 오늘 밤 집에서 영화 보고 싶어요", "because로 이유를 붙여요."],
      ], { answer: "I feel like watching a movie at home tonight because I need to relax.", ko: "좀 쉬어야 해서 오늘 밤 집에서 영화 보고 싶어요.", scene: "퇴근길, 아내가 저녁 계획을 물어요.", line: "Any plans for tonight?", lineKo: "오늘 밤 계획 있어?", tip: "패턴 뒤에 동명사를 붙여 부드럽게 제안해요." }),

    P("what-if", "What if ~?", "What if", "~하면 어떡하지? / ~하면 어때요?", "hesitant",
      "What if 다음에는 주어+동사가 와요. 걱정을 질문으로 던져요.", [
        ["What if", "~하면 어떡하지?", "What if로 걱정되는 상황을 질문해요."],
        ["What if it rains", "비가 오면 어떡하지?", "상황 it rains를 붙여요."],
        ["What if it rains during the picnic", "피크닉 때 비가 오면 어떡하지?", "장소·시간 during the picnic을 붙여요."],
        ["What if it rains during the picnic this Saturday", "이번 토요일 피크닉 때 비가 오면 어떡하지?", "시간 this Saturday를 붙여요."],
        ["What if it rains during the picnic this Saturday and we get soaked", "이번 토요일 피크닉 때 비 맞아 흠뻑 젖으면 어떡하지?", "and로 결과·감정을 붙여요."],
      ], { answer: "What if it rains during the picnic this Saturday and we get soaked?", ko: "이번 토요일 피크닉 때 비를 맞아 흠뻑 젖으면 어떡하지?", scene: "토요일 피크닉을 예약했는데 비 예보가 있어요.", line: "I'm worried about the weather this Saturday.", lineKo: "이번 토요일 날씨가 걱정돼.", tip: "걱정을 'What if ~?' 질문으로 바꿔 말해요." }),

    P("cant-wait", "I can't wait to ~", "I can't wait to", "~하는 게 너무 기대돼요", "excited",
      "can't wait to 다음에는 동사원형이 와요.", [
        ["I can't wait to", "~하는 게 너무 기대돼요", "I can't wait to는 '너무 기대돼요'라는 뜻이에요."],
        ["I can't wait to go to Jeju", "제주에 가는 게 너무 기대돼요", "대상 go to Jeju를 붙여요."],
        ["I can't wait to go swimming in Jeju", "제주에서 수영하는 게 너무 기대돼요", "행동 go swimming을 이어 붙여요."],
        ["I can't wait to go swimming in Jeju this summer", "이번 여름 제주에서 수영하는 게 너무 기대돼요", "시간 this summer를 붙여요."],
        ["I can't wait to go swimming in Jeju this summer because I love the sea", "바다를 좋아해서 이번 여름 제주에서 수영하는 게 너무 기대돼요", "because로 이유·감정을 붙여요."],
      ], { answer: "I can't wait to go swimming in Jeju this summer because I love the sea.", ko: "바다를 좋아해서 이번 여름 제주에서 수영하는 게 너무 기대돼요.", scene: "점심시간, 여행 예약이 확정된 날이에요.", line: "You look happy. Any good news?", lineKo: "기뻐 보이네. 좋은 일 있어?", tip: "기대감을 표정과 목소리로 살려 말해요." }),

    P("about-to", "I'm about to ~", "I'm about to", "막 ~하려는 참이에요", "excited",
      "I'm about to 다음에는 동사원형이 와요. 곧 일어날 일을 말해요.", [
        ["I'm about to", "막 ~하려는 참이에요", "I'm about to는 '곧 ~하려고요'라는 뜻이에요."],
        ["I'm about to leave work", "막 퇴근하려는 참이에요", "대상·행동 leave work를 붙여요."],
        ["I'm about to leave work and meet a friend", "친구를 만나러 퇴근하려는 참이에요", "and로 이어지는 행동을 붙여요."],
        ["I'm about to leave work and meet a friend in Gangnam", "강남에서 친구를 만나러 퇴근하려는 참이에요", "장소 in Gangnam을 붙여요."],
        ["I'm about to leave work and meet a friend in Gangnam because she is moving abroad", "그녀가 해외로 이사 가서 강남에서 친구를 만나러 퇴근하려는 참이에요", "because로 이유를 붙여요."],
      ], { answer: "I'm about to leave work and meet a friend in Gangnam because she is moving abroad.", ko: "그녀가 해외로 이사 가서 강남에서 친구를 만나러 퇴근하려는 참이에요.", scene: "오후 6시, 전화가 울려요.", line: "Can you talk now?", lineKo: "지금 통화 가능해?", tip: "지금 이 순간 하려는 일을 about to로 말해요." }),

    P("not-sure-if", "I'm not sure if ~", "I'm not sure if", "~인지 잘 모르겠어요", "hesitant",
      "I'm not sure if 다음에는 주어+동사가 와요.", [
        ["I'm not sure if", "~인지 잘 모르겠어요", "I'm not sure if로 망설임을 표현해요."],
        ["I'm not sure if the store is open", "가게가 열었는지 잘 모르겠어요", "확실하지 않은 내용 the store is open을 붙여요."],
        ["I'm not sure if I should buy the ticket", "티켓을 사야 할지 잘 모르겠어요", "행동 I should buy the ticket을 붙여요."],
        ["I'm not sure if I should buy the ticket today", "오늘 티켓을 사야 할지 잘 모르겠어요", "시간 today를 붙여요."],
        ["I'm not sure if I should buy the ticket today because the price keeps changing", "가격이 계속 바뀌어서 오늘 티켓을 사야 할지 잘 모르겠어요", "because로 이유를 붙여요."],
      ], { answer: "I'm not sure if I should buy the ticket today because the price keeps changing.", ko: "가격이 계속 바뀌어서 오늘 티켓을 사야 할지 잘 모르겠어요.", scene: "콘서트 티켓 결제 버튼 앞에서 망설여요.", line: "Are you going to the concert?", lineKo: "콘서트 갈 거야?", tip: "고민되는 이유를 because로 덧붙여 말해요." }),

    P("should-have", "I should have ~", "I should have", "~했어야 했는데", "embarrassed",
      "should have 다음에는 과거분사(p.p.)가 와요. 후회를 표현해요.", [
        ["I should have", "~했어야 했는데", "I should have는 '~했어야 했어'라는 후회의 패턴이에요."],
        ["I should have set an alarm", "알람을 맞췄어야 했는데", "대상·행동 set an alarm을 붙여요."],
        ["I should have set an alarm and woken up early", "알람을 맞추고 일찍 일어났어야 했어", "and로 두 번째 행동을 붙여요."],
        ["I should have set an alarm and woken up early this morning", "오늘 아침 알람을 맞추고 일찍 일어났어야 했어", "시간 this morning을 붙여요."],
        ["I should have set an alarm and woken up early this morning because I missed my bus", "버스를 놓쳐서 오늘 아침 알람을 맞추고 일찍 일어났어야 했어", "because로 이유를 붙여요."],
      ], { answer: "I should have set an alarm and woken up early this morning because I missed my bus.", ko: "버스를 놓쳐서 오늘 아침 알람을 맞추고 일찍 일어났어야 했어.", scene: "오전 9시 10분, 회사에 막 도착했어요.", line: "You were late this morning?", lineKo: "오늘 아침 늦었어?", tip: "should have + 과거분사로 변해야 해요(set, woken)." }),

    P("so-relieved", "I'm so relieved ~", "I'm so relieved", "~해서 정말 다행이에요 / 안심이 돼요", "relieved",
      "relieved 다음에는 to+동사원형(~해서 다행)이나 about+명사가 와요.", [
        ["I'm so relieved", "정말 다행이에요 / 안심이 돼요", "I'm so relieved는 '정말 안심이 돼요'예요."],
        ["I'm so relieved about the exam", "시험 결과가 정말 다행이에요", "대상 about the exam을 붙여요."],
        ["I'm so relieved to pass the exam", "시험에 붙어서 정말 다행이에요", "행동 to pass the exam을 붙여요."],
        ["I'm so relieved to pass the exam this semester", "이번 학기 시험에 붙어서 정말 다행이에요", "시간 this semester를 붙여요."],
        ["I'm so relieved to pass the exam this semester because I studied so hard", "열심히 공부해서 시험에 붙어서 정말 다행이에요", "because로 이유를 붙여요."],
      ], { answer: "I'm so relieved to pass the exam this semester because I studied so hard.", ko: "열심히 공부해서 이번 학기 시험에 붙어서 정말 다행이에요.", scene: "시험 결과를 확인한 직후 친구가 전화를 해요.", line: "How did your exam go?", lineKo: "시험 어떻게 됐어?", tip: "relieved 다음에 to+동사원형으로 이유를 말해요." }),

    P("nervous-about", "I'm nervous about ~", "I'm nervous about", "~가 긴장돼요", "hesitant",
      "nervous about 다음에는 명사·동명사(-ing)가 와요.", [
        ["I'm nervous about", "~가 긴장돼요", "I'm nervous about으로 긴장을 표현해요."],
        ["I'm nervous about the interview", "면접이 긴장돼요", "대상 the interview를 붙여요."],
        ["I'm nervous about speaking in front of the team", "팀 앞에서 말하는 게 긴장돼요", "행동은 동명사 speaking으로 이어요."],
        ["I'm nervous about speaking in front of the team at the meeting", "회의에서 팀 앞에서 말하는 게 긴장돼요", "장소 at the meeting을 붙여요."],
        ["I'm nervous about speaking in front of the team at the meeting because my English is still weak", "영어가 아직 약해서 회의에서 팀 앞에서 말하는 게 긴장돼요", "because로 이유를 붙여요."],
      ], { answer: "I'm nervous about speaking in front of the team at the meeting because my English is still weak.", ko: "영어가 아직 약해서 회의에서 팀 앞에서 말하는 게 긴장돼요.", scene: "월요일 오전 회의 전, 동료가 다가와요.", line: "You look nervous. Are you okay?", lineKo: "긴장해 보여. 괜찮아?", tip: "긴장되는 이유를 because로 솔직하게 말해요." }),

    P("so-awkward-when", "It was so awkward when ~", "It was so awkward when", "~했을 때 정말 어색했어요", "embarrassed",
      "It was so awkward when 다음에는 과거 상황 문장이 와요.", [
        ["It was so awkward when", "~했을 때 정말 어색했어요", "It was so awkward when으로 어색한 순간을 말해요."],
        ["It was so awkward when I forgot her name", "그녀의 이름을 잊어버렸을 때 정말 어색했어요", "상황 I forgot her name을 붙여요."],
        ["It was so awkward when I forgot her name in front of everyone", "모두 앞에서 그녀의 이름을 잊었을 때 정말 어색했어요", "장소 in front of everyone을 붙여요."],
        ["It was so awkward when I forgot her name in front of everyone at the party", "파티에서 모두 앞에서 그녀의 이름을 잊었을 때 정말 어색했어요", "장소 at the party를 붙여요."],
        ["It was so awkward when I forgot her name in front of everyone at the party because she looked hurt", "그녀가 상처받아 보여서 파티에서 모두 앞에서 그녀의 이름을 잊었을 때 정말 어색했어요", "because로 이유·감정을 붙여요."],
      ], { answer: "It was so awkward when I forgot her name in front of everyone at the party because she looked hurt.", ko: "그녀가 상처받아 보여서 파티에서 모두 앞에서 그녀의 이름을 잊었을 때 정말 어색했어요.", scene: "다음 날, 친구가 어제 파티 이야기를 꺼내요.", line: "You left the party early. Why?", lineKo: "파티에서 일찍 갔네. 왜?", tip: "어색했던 순간을 과거형으로 이어 말해요." }),

    P("in-the-mood-for", "I'm in the mood for ~", "I'm in the mood for", "~하고 싶은 기분이에요", "excited",
      "in the mood for 다음에는 명사·동명사(-ing)가 와요.", [
        ["I'm in the mood for", "~하고 싶은 기분이에요", "I'm in the mood for는 '~가 땡겨요'라는 뜻이에요."],
        ["I'm in the mood for something spicy", "매운 게 땡겨요", "대상 something spicy를 붙여요."],
        ["I'm in the mood for trying a new restaurant", "새 식당에 가 보고 싶어요", "행동은 동명사 trying으로 이어요."],
        ["I'm in the mood for trying a new restaurant near my office", "회사 근처 새 식당에 가 보고 싶어요", "장소 near my office를 붙여요."],
        ["I'm in the mood for trying a new restaurant near my office because I'm bored with the same lunch", "같은 점심에 질려서 회사 근처 새 식당에 가 보고 싶어요", "because로 이유를 붙여요."],
      ], { answer: "I'm in the mood for trying a new restaurant near my office because I'm bored with the same lunch.", ko: "같은 점심에 질려서 회사 근처 새 식당에 가 보고 싶어요.", scene: "점심시간 직전, 동료가 뭘 먹을지 물어요.", line: "What do you want to eat today?", lineKo: "오늘 뭐 먹고 싶어?", tip: "먹고 싶은 기분을 in the mood for로 말해요." }),

    P("afraid", "I'm afraid ~", "I'm afraid", "아쉽지만 ~예요 / ~일 것 같아요", "hesitant",
      "I'm afraid 다음에는 완전한 문장이 와요. 정중하게 거절·부정을 말해요.", [
        ["I'm afraid", "아쉽지만 ~예요", "I'm afraid는 '유감이지만'이라는 정중한 표현이에요."],
        ["I'm afraid I can't make it", "아쉽지만 못 갈 것 같아요", "내용 I can't make it을 붙여요."],
        ["I'm afraid I can't make it to the dinner", "아쉽지만 저녁 식사에 못 갈 것 같아요", "대상 to the dinner를 붙여요."],
        ["I'm afraid I can't make it to the dinner on Friday", "아쉽지만 금요일 저녁 식사에 못 갈 것 같아요", "시간 on Friday를 붙여요."],
        ["I'm afraid I can't make it to the dinner on Friday because I have to work late", "야근해야 해서 아쉽지만 금요일 저녁 식사에 못 갈 것 같아요", "because로 이유를 붙여요."],
      ], { answer: "I'm afraid I can't make it to the dinner on Friday because I have to work late.", ko: "야근해야 해서 아쉽지만 금요일 저녁 식사에 못 갈 것 같아요.", scene: "금요일 저녁 약속을 묻는 전화가 왔어요.", line: "Are you coming to dinner on Friday?", lineKo: "금요일 저녁 식사에 올 거야?", tip: "I'm afraid를 먼저 말하면 거절이 부드러워져요." }),

    P("tired-of", "I'm tired of ~", "I'm tired of", "~에 지쳤어요", "annoyed",
      "tired of 다음에는 명사·동명사(-ing)가 와요. 반복되는 일에 지쳤을 때 써요.", [
        ["I'm tired of", "~에 지쳤어요", "I'm tired of는 '~에 지쳤어요'라는 패턴이에요."],
        ["I'm tired of Mondays", "월요일이 지겨워요", "대상 명사 Mondays를 붙여요."],
        ["I'm tired of waking up early", "일찍 일어나는 것에 지쳤어요", "행동은 동명사 waking으로 이어요."],
        ["I'm tired of waking up early every weekday", "평일마다 일찍 일어나는 것에 지쳤어요", "시간 every weekday를 붙여요."],
        ["I'm tired of waking up early every weekday because I never get enough sleep", "잠을 충분히 못 자서 평일마다 일찍 일어나는 것에 지쳤어요", "because로 이유를 붙여요."],
      ], { answer: "I'm tired of waking up early every weekday because I never get enough sleep.", ko: "잠을 충분히 못 자서 평일마다 일찍 일어나는 것에 질렸어요.", scene: "월요일 아침, 커피를 마시며 동료가 말을 걸어요.", line: "You look exhausted.", lineKo: "완전 지쳐 보여.", tip: "tired of + 동명사로 반복되는 일을 표현해요." })
  ];

  function patternById(id) {
    for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i].id === id) return PATTERNS[i];
    return null;
  }
  function patternsByEmotion(emotionId) {
    return PATTERNS.filter(function (p) { return p.emotion === emotionId; });
  }

  /* ============================================================
   * '감정 표현 & 스몰톡' 집중 PT 트랙 — 테마별 3상황
   * ============================================================ */
  var SITUATIONS = [
    /* ---------- 😤 짜증·질림 ---------- */
    {
      id: "annoyed-1", theme: "annoyed", situation: "야근이 계속될 때", scene: "저녁 9시, 또 야근 공지가 떴어요.",
      npc: "You look tired. Rough day?", npcKo: "피곤해 보이네. 힘든 하루였어?",
      pick: {
        prompt: "지금 기분(짜증·질림)에 맞는 표현을 골라요.",
        options: ["I'm sick of working late.", "I'm cool with working late.", "I can't wait to work late."], answer: 0,
        why: "질림에는 I'm sick of ~ (…에 질렸어요)가 맞아요."
      },
      say: {
        key: "sick of", keyDisplay: "I'm sick of ~",
        model: "I'm sick of working late. I just want to go home.", modelKo: "야근에 질렸어요. 그냥 집에 가고 싶어요.",
        hints: ["I'm sick of ~", "I just want to ~"]
      },
      follow: {
        npc: "Oh no. How long have you been working late?", npcKo: "아이고. 야근 계속 한 게 얼마나 됐어?",
        options: ["For three weeks now. I really need a break.", "I'm cool with it, thanks.", "It turns out I love overtime."], answer: 0,
        why: "기간을 묻는 질문에는 기간 + 감정을 이어 말해요."
      },
      coach: { strength: "내 기분을 패턴으로 바로 말했어요.", fix: "I'm sick of + 동명사(working late) — 동명사로 연결해요.", tip: "because I need some rest까지 붙여 두 문장으로 말해 보세요." }
    },
    {
      id: "annoyed-2", theme: "annoyed", situation: "매일 아침 지각할 때", scene: "또 버스를 놓쳐 지각 직전이에요.",
      npc: "You're late again. What happened?", npcKo: "또 늦었네. 무슨 일이야?",
      pick: {
        prompt: "반복되는 지각에 지쳤어요. 어떤 표현이 맞을까요?",
        options: ["I'm tired of running every morning.", "I'm in the mood for running every morning.", "I'm so relieved to run every morning."], answer: 0,
        why: "반복되는 일에 지쳤을 때는 I'm tired of + 동명사예요."
      },
      say: {
        key: "tired of", keyDisplay: "I'm tired of ~",
        model: "I'm tired of running every morning. It's exhausting.", modelKo: "매일 아침 뛰는 것에 지쳤어요. 너무 힘들어요.",
        hints: ["I'm tired of ~", "It's exhausting."]
      },
      follow: {
        npc: "Have you tried taking the earlier bus?", npcKo: "더 이른 버스를 타 봤어?",
        options: ["Yeah, but it drives me crazy that the bus is always late.", "I'm cool with being late every day.", "It turns out I don't take the bus."], answer: 0,
        why: "조언을 받으면 경험 + 감정으로 이어가요."
      },
      coach: { strength: "반복 상황을 감정 패턴으로 잘 표현했어요.", fix: "tired of + 동명사(running) — to run이 아니라 running이에요.", tip: "It drives me crazy that ~ 처럼 짜증의 이유를 덧붙여 보세요." }
    },
    {
      id: "annoyed-3", theme: "annoyed", situation: "옆자리 통화 소리 때문에 일이 안 될 때", scene: "옆자리 동료의 통화 소리가 너무 커요.",
      npc: "You can't focus? Should I ask him to be quiet?", npcKo: "집중이 안 돼? 조용히 해 달라고 해 줄까?",
      pick: {
        prompt: "가벼운 짜증을 표현하는 말은?",
        options: ["That really bugs me, so yes please.", "That works for me, so yes please.", "I'm so relieved, so yes please."], answer: 0,
        why: "'그거 정말 신경 쓰여요'는 That really bugs me예요."
      },
      say: {
        key: "bugs me", keyDisplay: "That really bugs me.",
        model: "That really bugs me. Could you ask him to be quiet?", modelKo: "그게 정말 신경 쓰여요. 조용히 해 달라고 해 줄래요?",
        hints: ["That really bugs me.", "Could you ~?"]
      },
      follow: {
        npc: "Sure. Anything else?", npcKo: "그럴게. 다른 것도 있어?",
        options: ["No, that's all. I've had enough noise for one day.", "I'm afraid I'm not sure what you mean.", "I can't wait to hear more noise."], answer: 0,
        why: "부탁을 들어주면 감사 + 남은 감정을 짧게 말해요."
      },
      coach: { strength: "부탁을 자연스럽게 이어 말했어요.", fix: "bugs me는 '짜증 나게 하다' — 사람이 아니라 상황을 주어로 써요.", tip: "Could you ask him ~? 처럼 정중한 부탁을 함께 쓰면 좋아요." }
    },

    /* ---------- 🤝 괜찮음·동의 ---------- */
    {
      id: "agree-1", theme: "agree", situation: "친구가 저녁으로 피자를 제안할 때", scene: "저녁 메뉴를 정하는 중이에요.",
      npc: "Should we order pizza for dinner?", npcKo: "저녁으로 피자 시킬까?",
      pick: {
        prompt: "흔쾌히 수락할 때 맞는 표현을 골라요.",
        options: ["I'm cool with ordering pizza.", "I'm sick of ordering pizza.", "I'm afraid I can't order pizza."], answer: 0,
        why: "흔쾌히 수락할 때는 I'm cool with + 동명사예요."
      },
      say: {
        key: "cool with", keyDisplay: "I'm cool with ~",
        model: "I'm cool with ordering pizza. Sounds good!", modelKo: "피자 시키는 거 괜찮아요. 좋아요!",
        hints: ["I'm cool with ~", "Sounds good!"]
      },
      follow: {
        npc: "Great. What toppings do you want?", npcKo: "좋아. 어떤 토핑 원해?",
        options: ["I'm fine with anything. Let's get cheese.", "I'm sick of cheese.", "What if you are a pizza?"], answer: 0,
        why: "동의할 때는 I'm fine with anything처럼 선택을 맡길 수 있어요."
      },
      coach: { strength: "흔쾌히 동의하는 톤이 자연스러워요.", fix: "cool with 다음은 명사·동명사(ordering)예요.", tip: "Sounds good to me.도 같은 뜻이에요." }
    },
    {
      id: "agree-2", theme: "agree", situation: "회의 시간이 30분 미뤄질 때", scene: "팀장이 회의를 30분 늦추자고 해요.",
      npc: "Can we move the meeting to three o'clock?", npcKo: "회의를 3시로 옮겨도 될까?",
      pick: {
        prompt: "일정이 괜찮다고 할 때 맞는 표현은?",
        options: ["That works for me.", "That drives me crazy.", "I'm not sure if three o'clock."], answer: 0,
        why: "일정이 괜찮다고 할 때는 That works for me.예요."
      },
      say: {
        key: "works for me", keyDisplay: "That works for me.",
        model: "That works for me. I'm free after three.", modelKo: "저는 괜찮아요. 3시 이후로는 시간이 돼요.",
        hints: ["That works for me.", "I'm free after ~"]
      },
      follow: {
        npc: "Perfect. Do you need anything before then?", npcKo: "좋아. 그 전에 필요한 거 있어?",
        options: ["No, I'm all set. Thanks for checking.", "Yes, I'm sick of this meeting.", "I can't wait to say nothing."], answer: 0,
        why: "필요 없다고 할 때는 I'm all set.이라고 해요."
      },
      coach: { strength: "일정 동의 표현을 정확히 썼어요.", fix: "'3시가 괜찮아요'는 Three works for me예요. 사람이 아니면 works예요.", tip: "I'm on board도 '좋아요, 찬성이에요'라는 뜻이에요." }
    },
    {
      id: "agree-3", theme: "agree", situation: "친구가 주말 등산을 가자고 할 때", scene: "토요일 아침 등산 제안이 왔어요.",
      npc: "Want to go hiking this Saturday?", npcKo: "이번 토요일에 등산 갈래?",
      pick: {
        prompt: "찬성할 때 맞는 표현은?",
        options: ["I'm on board. Let's go!", "I'm afraid I can't go hiking.", "It was so awkward when hiking."], answer: 0,
        why: "찬성할 때는 I'm on board.예요."
      },
      say: {
        key: "on board", keyDisplay: "I'm on board.",
        model: "I'm on board. I'd love to go hiking.", modelKo: "좋아요. 등산 가고 싶어요.",
        hints: ["I'm on board.", "I'd love to ~"]
      },
      follow: {
        npc: "Awesome! What time should we meet?", npcKo: "좋아! 몇 시에 만날까?",
        options: ["How about nine in the morning?", "I'm sick of nine in the morning.", "It turns out nine."], answer: 0,
        why: "How about ~?으로 시간을 제안해요."
      },
      coach: { strength: "찬성 표현을 자신 있게 말했어요.", fix: "board 다음에는 to go를 쓰지 않고 그냥 I'm on board.로 문장을 끝내요.", tip: "How about ~?은 가볍게 시간을 정할 때 좋아요." }
    },

    /* ---------- 🤩 기대·설렘 ---------- */
    {
      id: "excited-1", theme: "excited", situation: "다음 주 제주 여행이 기대될 때", scene: "여행 예약이 확정됐어요.",
      npc: "You look happy. Any good news?", npcKo: "기뻐 보이네. 좋은 일 있어?",
      pick: {
        prompt: "기대·설렘에 맞는 표현을 골라요.",
        options: ["I can't wait to go to Jeju!", "I'm sick of going to Jeju.", "I'm afraid to go to Jeju."], answer: 0,
        why: "기대·설렘에는 I can't wait to + 동사예요."
      },
      say: {
        key: "can't wait", keyDisplay: "I can't wait to ~",
        model: "I can't wait to go to Jeju next week!", modelKo: "다음 주 제주에 가는 게 너무 기대돼요!",
        hints: ["I can't wait to ~", "next week"]
      },
      follow: {
        npc: "That sounds amazing. What will you do there?", npcKo: "좋겠다. 거기서 뭐 할 거야?",
        options: ["I'm going to swim and try local food.", "I'm sick of the sea.", "It turns out I don't like travel."], answer: 0,
        why: "계획을 물으면 be going to로 할 일을 말해요."
      },
      coach: { strength: "기대감이 문장에 그대로 담겼어요.", fix: "can't wait to 다음에는 동사원형(go)을 써요.", tip: "I'm so excited about ~으로 명사도 이어 말할 수 있어요." }
    },
    {
      id: "excited-2", theme: "excited", situation: "좋아하는 가수의 콘서트 티켓을 잡았을 때", scene: "티켓 예매에 성공했어요.",
      npc: "Is that a concert ticket? You must be thrilled!", npcKo: "콘서트 티켓이야? 엄청 신나겠다!",
      pick: {
        prompt: "기대되는 대상에 맞는 표현은?",
        options: ["I'm so excited about the concert!", "I'm tired of the concert.", "I'm not sure if the concert."], answer: 0,
        why: "기대되는 대상에는 excited about + 명사예요."
      },
      say: {
        key: "excited about", keyDisplay: "I'm so excited about ~",
        model: "I'm so excited about the concert. I'm looking forward to it!", modelKo: "콘서트가 너무 기대돼요. 기다려져요!",
        hints: ["I'm so excited about ~", "I'm looking forward to ~"]
      },
      follow: {
        npc: "Nice! When is the concert?", npcKo: "좋았겠다! 콘서트는 언제야?",
        options: ["It's next Friday night. I'm counting the days.", "I'm afraid it's never.", "I'm sick of Friday."], answer: 0,
        why: "날짜를 말하고 기대감을 한 줄 더해요."
      },
      coach: { strength: "기대 표현 두 가지를 잘 이어 썼어요.", fix: "looking forward to 다음에는 동명사·명사(it)예요.", tip: "I'm counting the days.는 '손꼽아 기다려요'라는 뜻이에요." }
    },
    {
      id: "excited-3", theme: "excited", situation: "오늘 밤 친구들과 맛있는 걸 먹으러 갈 때", scene: "퇴근 직전, 저녁 약속이 있어요.",
      npc: "Any plans for tonight?", npcKo: "오늘 밤 계획 있어?",
      pick: {
        prompt: "~하고 싶은 기분을 표현하는 말은?",
        options: ["I'm in the mood for something spicy!", "I'm tired of something spicy.", "I'm afraid of tonight."], answer: 0,
        why: "~하고 싶은 기분일 때는 I'm in the mood for + 명사예요."
      },
      say: {
        key: "in the mood for", keyDisplay: "I'm in the mood for ~",
        model: "I'm in the mood for something spicy. Let's try the new place!", modelKo: "매운 게 땡겨요. 새 가게에 가 봐요!",
        hints: ["I'm in the mood for ~", "Let's try ~"]
      },
      follow: {
        npc: "Ooh, where are you going?", npcKo: "오, 어디 가는데?",
        options: ["A new Korean restaurant near my office.", "I'm cool with nothing.", "What if the restaurant is spicy?"], answer: 0,
        why: "장소를 묻는 질문에는 장소를 짧게 답해요."
      },
      coach: { strength: "설레는 기분을 메뉴 제안과 함께 말했어요.", fix: "in the mood for 다음에는 명사·동명사예요.", tip: "I'm pumped!도 '완전 신나요!'라는 뜻이에요." }
    },

    /* ---------- 😅 당황·실수 ---------- */
    {
      id: "embarrassed-1", theme: "embarrassed", situation: "엉뚱한 회의실에 들어갔을 때", scene: "문을 열었는데 모르는 사람들만 있어요.",
      npc: "Why were you in the wrong room?", npcKo: "왜 엉뚱한 방에 있었어?",
      pick: {
        prompt: "알고 보니 실수였다는 표현을 골라요.",
        options: ["It turns out I went to the wrong room.", "I'm cool with the wrong room.", "I can't wait to the wrong room."], answer: 0,
        why: "알고 보니 ~였다는 It turns out ~으로 말해요."
      },
      say: {
        key: "turns out", keyDisplay: "It turns out ~",
        model: "It turns out I went to the wrong room because I misread the email.", modelKo: "이메일을 잘못 읽어서 엉뚱한 방에 갔더라고요.",
        hints: ["It turns out ~", "because ~"]
      },
      follow: {
        npc: "Oh no! What did you do?", npcKo: "아이고! 어떡했어?",
        options: ["I just said sorry and ran out.", "I'm sick of saying sorry.", "I'm in the mood for a wrong room."], answer: 0,
        why: "당황했을 때 한 행동을 과거형으로 이어 말해요."
      },
      coach: { strength: "실수 상황을 It turns out으로 잘 풀었어요.", fix: "It turns out 다음에는 완전한 문장(I went ~)이 와요.", tip: "I misread the email처럼 원인을 덧붙이면 더 자연스러워요." }
    },
    {
      id: "embarrassed-2", theme: "embarrassed", situation: "친구에게 보낼 메시지를 잘못 보냈을 때", scene: "메시지를 보내고 나서 발신자를 보고 깜짝 놀랐어요.",
      npc: "That was so awkward! Did you send it to the wrong person?", npcKo: "정말 어색했겠다! 다른 사람한테 보낸 거야?",
      pick: {
        prompt: "실수로 그런 게 아니라고 말하는 표현은?",
        options: ["I didn't mean to send it to her.", "I'm relieved to send it to her.", "I'm in the mood for sending it."], answer: 0,
        why: "실수로 ~할 의도가 아니었다는 I didn't mean to + 동사예요."
      },
      say: {
        key: "didn't mean to", keyDisplay: "I didn't mean to ~",
        model: "I didn't mean to send it to her. My bad!", modelKo: "그녀에게 보낼 의도가 아니었어요. 내 실수예요!",
        hints: ["I didn't mean to ~", "My bad!"]
      },
      follow: {
        npc: "Did she reply?", npcKo: "그녀가 답장했어?",
        options: ["Yeah, she laughed and said it was fine.", "I'm sick of her reply.", "I can't wait to reply nothing."], answer: 0,
        why: "결과를 간단히 과거형으로 답해요."
      },
      coach: { strength: "Oops 상황을 가볍게 인정했어요.", fix: "mean to 다음에는 동사원형(send)을 써요.", tip: "My bad!은 친한 사이에서 '내 실수야'로 가볍게 써요." }
    },
    {
      id: "embarrassed-3", theme: "embarrassed", situation: "발표하다가 말을 잃어버렸을 때", scene: "앞에 사람들이 있는데 다음 문장이 생각이 안 나요.",
      npc: "You froze during the presentation. Are you okay?", npcKo: "발표하다가 멈췄잖아. 괜찮아?",
      pick: {
        prompt: "어색했던 상황을 말하는 표현은?",
        options: ["It was so awkward. I forgot my lines.", "I'm cool with forgetting my lines.", "I can't wait to forget my lines."], answer: 0,
        why: "어색했던 상황에는 It was so awkward.예요."
      },
      say: {
        key: "awkward", keyDisplay: "It was so awkward.",
        model: "It was so awkward. I blanked out in front of everyone.", modelKo: "정말 어색했어요. 모두 앞에서 머리가 하얘졌어요.",
        hints: ["It was so awkward.", "blank out"]
      },
      follow: {
        npc: "Don't worry. Everyone understood.", npcKo: "걱정 마. 다들 이해했어.",
        options: ["Thanks. I feel much better now.", "I'm sick of your kindness.", "What if everyone understands?"], answer: 0,
        why: "위로에는 감사 + 기분 회복을 말해요."
      },
      coach: { strength: "어색한 상황을 솔직하게 표현했어요.", fix: "blank out은 '머리가 하얘지다'라는 구동사예요.", tip: "I feel much better now.로 마무리하면 좋아요." }
    },

    /* ---------- 😮‍💨 안도 ---------- */
    {
      id: "relieved-1", theme: "relieved", situation: "시험에 합격했다는 결과가 나왔을 때", scene: "떨리는 마음으로 결과를 확인했어요.",
      npc: "How did your exam go?", npcKo: "시험 어떻게 됐어?",
      pick: {
        prompt: "안도감을 표현하는 패턴을 골라요.",
        options: ["I'm so relieved to pass the exam!", "I'm sick of passing the exam.", "What if I pass the exam?"], answer: 0,
        why: "안도에는 I'm so relieved ~예요."
      },
      say: {
        key: "relieved", keyDisplay: "I'm so relieved ~",
        model: "I'm so relieved to pass the exam. What a relief!", modelKo: "시험에 붙어서 정말 다행이에요. 한시름 놨어요!",
        hints: ["I'm so relieved ~", "What a relief!"]
      },
      follow: {
        npc: "Congratulations! Were you worried?", npcKo: "축하해! 걱정했었어?",
        options: ["Yes, I was worried sick, but now I'm fine.", "I'm sick of congratulations.", "It turns out I didn't take the exam."], answer: 0,
        why: "걱정했다는 말은 worried sick으로 강조해요."
      },
      coach: { strength: "안도감이 짧고 또렷하게 전해졌어요.", fix: "relieved 다음에는 to + 동사원형(pass)예요.", tip: "What a relief!는 한 문장으로 안도를 표현해요." }
    },
    {
      id: "relieved-2", theme: "relieved", situation: "잃어버린 지갑을 찾았을 때", scene: "어제 잃어버린 지갑을 카페에서 찾았어요.",
      npc: "You look relieved. Did you find your wallet?", npcKo: "안심한 표정이네. 지갑 찾았어?",
      pick: {
        prompt: "안도할 때 바로 쓰는 말은?",
        options: ["Yes! What a relief! I found it at the cafe.", "I'm afraid I found it.", "I'm in the mood for a wallet."], answer: 0,
        why: "안도할 때 What a relief!를 바로 써요."
      },
      say: {
        key: "what a relief", keyDisplay: "What a relief!",
        model: "Yes! What a relief! I thought I lost it for good.", modelKo: "응! 정말 다행이야! 영영 잃어버린 줄 알았어.",
        hints: ["What a relief!", "I thought ~"]
      },
      follow: {
        npc: "That's good news. Was everything inside?", npcKo: "다행이다. 안에 내용물 다 있었어?",
        options: ["Everything was there. Thank goodness!", "I'm sick of my wallet.", "I'm not sure if I have a wallet."], answer: 0,
        why: "Thank goodness!로 안도를 한 번 더 표현해요."
      },
      coach: { strength: "안도한 상황을 생생하게 말했어요.", fix: "for good은 '영영'이라는 뜻이에요.", tip: "I was worried sick.로 얼마나 걱정했는지도 말해 보세요." }
    },
    {
      id: "relieved-3", theme: "relieved", situation: "중요한 이메일을 제시간에 보냈을 때", scene: "마감 5분 전에 간신히 전송 버튼을 눌렀어요.",
      npc: "Did you send the email on time?", npcKo: "이메일 제시간에 보냈어?",
      pick: {
        prompt: "간신히 해냈다는 표현은?",
        options: ["I'm so relieved. I just made it!", "I'm tired of sending it.", "What if I send it?"], answer: 0,
        why: "간신히 해냈다는 표현은 I just made it!이에요."
      },
      say: {
        key: "made it", keyDisplay: "I just made it!",
        model: "I'm so relieved. I just made it before the deadline.", modelKo: "정말 다행이에요. 마감 직전에 간신히 보냈어요.",
        hints: ["I just made it", "before the deadline"]
      },
      follow: {
        npc: "Phew! That was close.", npcKo: "휴! 아슬아슬했네.",
        options: ["Tell me about it. I need a cup of tea now.", "I'm afraid of tea.", "It turns out I hate email."], answer: 0,
        why: "Tell me about it.은 '내 말이'라는 공감 표현이에요."
      },
      coach: { strength: "아슬아슬했던 상황을 잘 전했어요.", fix: "make it은 '겨우 해내다·도착하다'라는 뜻이에요.", tip: "That was close!도 '아슬아슬했어!'라는 뜻이에요." }
    },

    /* ---------- 🤔 망설임 ---------- */
    {
      id: "hesitant-1", theme: "hesitant", situation: "콘서트 티켓을 살지 망설여질 때", scene: "가격이 계속 바뀌어서 결제 버튼 앞에서 멈췄어요.",
      npc: "Are you going to the concert?", npcKo: "콘서트 갈 거야?",
      pick: {
        prompt: "망설임을 표현하는 패턴을 골라요.",
        options: ["I'm not sure if I should buy the ticket.", "I'm cool with buying the ticket.", "I can't wait to buy the ticket."], answer: 0,
        why: "망설임에는 I'm not sure if ~예요."
      },
      say: {
        key: "not sure if", keyDisplay: "I'm not sure if ~",
        model: "I'm not sure if I should buy the ticket today because the price keeps changing.", modelKo: "가격이 계속 바뀌어서 오늘 티켓을 사야 할지 모르겠어요.",
        hints: ["I'm not sure if ~", "because ~"]
      },
      follow: {
        npc: "Maybe wait a day and check again?", npcKo: "하루 기다렸다 다시 확인해 볼래?",
        options: ["That sounds smart. I'll think about it.", "I'm sick of thinking.", "It turns out I bought it."], answer: 0,
        why: "제안에 동의할 때 That sounds smart.라고 해요."
      },
      coach: { strength: "망설임을 부드럽게 표현했어요.", fix: "should 다음에는 동사원형(buy)을 써요.", tip: "I'm on the fence.도 '아직 고민 중이에요'라는 뜻이에요." }
    },
    {
      id: "hesitant-2", theme: "hesitant", situation: "주말 피크닉 날씨가 걱정될 때", scene: "토요일 피크닉을 예약했는데 비 예보가 있어요.",
      npc: "I'm worried about the weather this Saturday.", npcKo: "이번 토요일 날씨가 걱정돼.",
      pick: {
        prompt: "'비가 오면 어떡하지?'는 어떤 패턴일까요?",
        options: ["What if it rains during the picnic?", "I'm relieved it rains.", "I'm in the mood for rain."], answer: 0,
        why: "~하면 어떡하지?는 What if ~?예요."
      },
      say: {
        key: "what if", keyDisplay: "What if ~?",
        model: "What if it rains during the picnic this Saturday? Do we have a backup plan?", modelKo: "이번 토요일 피크닉 때 비가 오면 어떡하지? 대비책 있어?",
        hints: ["What if ~?", "backup plan"]
      },
      follow: {
        npc: "Good point. Maybe we can move it indoors.", npcKo: "맞아. 실내로 옮길까?",
        options: ["That works for me. Let's check a cafe near the park.", "I'm afraid of cafes.", "I can't wait to cancel."], answer: 0,
        why: "대안에 동의하며 장소를 제안해요."
      },
      coach: { strength: "걱정을 질문으로 바꿔 잘 말했어요.", fix: "What if 다음에는 주어+동사(it rains)가 와요.", tip: "Do we have a backup plan?처럼 대비책을 묻는 말도 함께 써요." }
    },
    {
      id: "hesitant-3", theme: "hesitant", situation: "금요일 저녁 약속에 못 갈 것 같을 때", scene: "금요일 퇴근이 늦어질 예정이에요.",
      npc: "Are you coming to dinner on Friday?", npcKo: "금요일 저녁 식사에 올 거야?",
      pick: {
        prompt: "아쉽게 거절할 때 찾는 표현은?",
        options: ["I'm afraid I can't make it to dinner.", "I can't wait to miss dinner.", "I'm sick of coming to dinner."], answer: 0,
        why: "아쉽게 거절할 때 I'm afraid ~를 먼저 써요."
      },
      say: {
        key: "afraid", keyDisplay: "I'm afraid ~",
        model: "I'm afraid I can't make it to the dinner on Friday because I have to work late.", modelKo: "금요일에 야근해야 해서 저녁 식사에 못 갈 것 같아요.",
        hints: ["I'm afraid ~", "because I have to ~"]
      },
      follow: {
        npc: "Oh, that's a shame. Maybe next time?", npcKo: "아, 아쉽다. 다음에 볼까?",
        options: ["Sounds good. Sorry about that, and thanks for understanding.", "I'm sick of understanding.", "What if you work late?"], answer: 0,
        why: "거절 후에는 사과와 감사를 짧게 더해요."
      },
      coach: { strength: "정중하게 거절하는 톤을 잘 살렸어요.", fix: "make it to + 명사는 '~에 갈 수 있다'라는 뜻이에요.", tip: "That's a shame.은 '아쉽다'는 위로·공감 표현이에요." }
    }
  ];

  function situationById(id) {
    for (var i = 0; i < SITUATIONS.length; i++) if (SITUATIONS[i].id === id) return SITUATIONS[i];
    return null;
  }
  function themeSituations(themeId) {
    return SITUATIONS.filter(function (s) { return s.theme === themeId; });
  }

  /* ============================================================
   * 일상 스몰톡 이어가기 세트 4개
   * ============================================================ */
  var SMALLTALK = [
    {
      id: "st-weekend", title: "주말 근황", emoji: "☕", theme: "agree", tint: "green",
      desc: "가볍게 주말 계획을 묻고 이어가요.",
      turns: [
        { npc: "Any plans for the weekend?", npcKo: "주말에 계획 있어?", options: ["Nothing much. I'll just relax at home.", "I'm sick of the weekend.", "What if the weekend?"], answer: 0, why: "가볍게 '별거 없어'는 Nothing much.로 시작해요." },
        { npc: "That sounds nice. Do you like watching movies?", npcKo: "좋겠다. 영화 보는 거 좋아해?", options: ["Yeah, I'm into crime dramas these days.", "I'm afraid of movies.", "It turns out movies are busy."], answer: 0, why: "요즘 빠져 있는 것은 I'm into ~예요." },
        { npc: "Cool! Any recommendations?", npcKo: "멋지다! 추천할 거 있어?", options: ["You should try a short series. It's perfect for the weekend.", "I'm tired of recommending.", "I can't wait to recommend nothing."], answer: 0, why: "추천에는 You should try ~가 자연스러워요." }
      ]
    },
    {
      id: "st-weather", title: "날씨 인사", emoji: "🌤️", theme: "relieved", tint: "teal",
      desc: "날씨로 시작해 계절 취향까지 이어가요.",
      turns: [
        { npc: "It's really cold today, isn't it?", npcKo: "오늘 진짜 춥지?", options: ["Tell me about it. I should have worn a thicker coat.", "I'm in the mood for a coat.", "It turns out it's hot."], answer: 0, why: "동감에는 Tell me about it. + I should have p.p.예요." },
        { npc: "At least it's sunny. Do you prefer winter or summer?", npcKo: "그래도 맑잖아. 겨울이 좋아 여름이 좋아?", options: ["I prefer spring, actually. It's neither too cold nor too hot.", "I'm sick of spring.", "What if spring?"], answer: 0, why: "prefer A를 쓰고 이유를 덧붙여요." },
        { npc: "Good choice. Spring is short here, though.", npcKo: "좋은 선택이야. 그래도 여기 봄은 짧지.", options: ["That's true, so I try to enjoy it while it lasts.", "I'm afraid it lasts.", "I can't wait to miss spring."], answer: 0, why: "동의 후 계획을 말할 때 while it lasts를 써요." }
      ]
    },
    {
      id: "st-food", title: "음식 취향", emoji: "🍜", theme: "excited", tint: "amber",
      desc: "좋아하는 음식과 요리 이야기로 이어가요.",
      turns: [
        { npc: "What kind of food do you like?", npcKo: "어떤 음식 좋아해?", options: ["I'm really into Korean soups, especially kimchi stew.", "I'm tired of food.", "What if I like food?"], answer: 0, why: "좋아하는 음식은 I'm really into ~예요." },
        { npc: "Yum. Do you cook at home?", npcKo: "맛있겠다. 집에서 요리해?", options: ["Sometimes. I'm not a great cook, but I can make simple dishes.", "I'm sick of cooking.", "It was so awkward when I cooked."], answer: 0, why: "겸손하게 Sometimes. + 솔직한 실력으로 답해요." },
        { npc: "Nice! Maybe we can cook together sometime.", npcKo: "좋지! 언젠가 같이 해 먹자.", options: ["I'd love to. I can't wait to learn from you.", "I'm afraid I can't eat.", "I'm tired of you."], answer: 0, why: "수락에는 I'd love to. + 기대 표현이 좋아요." }
      ]
    },
    {
      id: "st-work", title: "일·직장", emoji: "💼", theme: "hesitant", tint: "indigo",
      desc: "요즘 일 이야기로 공감하고 마무리해요.",
      turns: [
        { npc: "How's work going these days?", npcKo: "요즘 일은 어때?", options: ["It's busy, but I'm getting used to it.", "I'm sick of my face.", "What if work goes nothing?"], answer: 0, why: "'바빠지고 익숙해져요'는 busy, but I'm getting used to it이에요." },
        { npc: "Anything new at the office?", npcKo: "회사에 새로운 거 있어?", options: ["We moved to a new floor. It's nice, but the coffee machine is far.", "I'm cool with nothing.", "It turns out the office is closed forever."], answer: 0, why: "새 소식은 긍정 + 아쉬운 점을 함께 말해요." },
        { npc: "Ha! Now you have to walk more.", npcKo: "하! 이제 더 걷겠네.", options: ["Haha, that's true. I'm taking it as a good exercise.", "I'm afraid of walking.", "I can't wait to be lazy."], answer: 0, why: "유머에는 Haha, that's true.로 받아치고 한 줄 더해요." }
      ]
    }
  ];
  function smalltalkById(id) {
    for (var i = 0; i < SMALLTALK.length; i++) if (SMALLTALK[i].id === id) return SMALLTALK[i];
    return null;
  }

  /* ============================================================
   * 채점·피드백 로직 (순수 함수)
   * ============================================================ */
  function normAnswer(s) {
    return String(s || "").toLowerCase()
      .replace(/[’‘`]/g, "'")
      .replace(/[']/g, "")
      .replace(/[.,!?;:"“”()\-—]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function splitWords(s) {
    return String(s || "").trim().split(/\s+/).filter(function (t) { return t.length > 0; });
  }
  function checkStep(step, attempt) {
    var exp = normAnswer(step && step.answer);
    var got = normAnswer(attempt);
    var ok = !!exp && exp === got;
    var out = { ok: ok, expected: step ? step.answer : "", attempt: String(attempt || "").trim(), hint: "" };
    if (!ok) {
      var words = splitWords(attempt);
      if (!words.length) out.hint = "단어 칩을 누르거나 문장을 적어 보세요.";
      else if (!got) out.hint = "단어를 다시 확인해 보세요.";
      else {
        var expWords = splitWords(step ? step.answer : "");
        var gotNorm = got.split(" ");
        var expNorm = expWords.map(normAnswer);
        var sameSet = gotNorm.slice().sort().join(" ") === expNorm.slice().sort().join(" ");
        if (sameSet) out.hint = "단어는 다 맞아요! 순서를 다시 확인해 보세요.";
        else if (gotNorm.length < expNorm.length) out.hint = "단어가 " + (expNorm.length - gotNorm.length) + "개 더 필요해요. 💡 힌트를 눌러 보세요.";
        else if (gotNorm.length > expNorm.length) out.hint = "단어가 " + (gotNorm.length - expNorm.length) + "개 많아요.";
        else out.hint = "빠진 단어나 바뀐 단어가 있어요. 💡 힌트를 눌러 보세요.";
      }
    }
    return out;
  }
  function stepHint(step) {
    if (!step) return "";
    var words = splitWords(step.answer);
    if (!words.length) return "";
    return "첫 단어는 '" + words[0] + "' · " + words.length + "단어" + (step.tip ? " — " + step.tip : "");
  }

  function evaluateSay(theme, sit, reply, spoke) {
    var raw = String(reply || "").trim();
    var norm = normAnswer(raw);
    var words = norm ? norm.split(" ").length : 0;
    var key = normAnswer(sit.say.key || "");
    var usedKey = key ? norm.indexOf(key) >= 0 : false;
    var sim = raw && C && C.similarity ? C.similarity(raw, sit.say.model, "en") : 0;
    var checks = [
      { id: "words", label: "3단어 이상으로 말했어요", ok: words >= 3, tip: "모범 문장을 참고해 3단어 이상으로 말해 보세요." },
      { id: "pattern", label: theme.ko + " 패턴을 썼어요", ok: usedKey, tip: "'" + (sit.say.keyDisplay || sit.say.key) + "' 표현을 넣어 보세요." },
      { id: "natural", label: "모범 문장과 자연스럽게 가까워요", ok: sim >= 0.55, tip: "모범 문장을 듣고 따라 말한 뒤 다시 적어 보세요." }
    ];
    if (spoke && !raw) {
      checks[0].label = "🎤 말로 표현했어요"; checks[0].ok = true;
      checks[1].ok = true; checks[1].label = theme.ko + " 패턴을 소리 내어 말했어요";
      checks[2].label = "모범 문장으로 따라 말했어요"; checks[2].ok = true;
    } else if (spoke && raw) {
      checks[0].ok = true;
    }
    var passed = checks.filter(function (c) { return c.ok; }).length;
    var score = Math.round((passed / checks.length) * 100);
    var strengths = checks.filter(function (c) { return c.ok; }).map(function (c) { return c.label; });
    var fails = checks.filter(function (c) { return !c.ok; });
    return {
      score: score, words: words, similarity: Math.round(sim * 100), checks: checks, passed: passed,
      headline: score >= 100 ? "완벽해요! 원어민처럼 말했어요." : score >= 67 ? "좋아요! 조금만 더 다듬으면 돼요." : "괜찮아요. 모범 문장을 듣고 한 번 더 말해 봐요.",
      strength: strengths.length ? (strengths[0] + " — 잘했어요.") : "먼저 모범 문장을 듣고 따라 말해 보세요.",
      fix: fails.length ? fails[0].tip : sit.coach.fix,
      tip: sit.coach.tip
    };
  }

  function evaluateEmotion(theme, sit, state) {
    state = state || {};
    var pickOk = !!state.pickOk;
    var pickTries = Math.max(1, Math.floor(Number(state.pickTries) || 1));
    var followOk = !!state.followOk;
    var followTries = Math.max(1, Math.floor(Number(state.followTries) || 1));
    var sayRes = state.sayResult || evaluateSay(theme, sit, state.said || "", !!state.spoke);
    var items = [
      { id: "pick", label: "감정 패턴 고르기", ok: pickOk && pickTries === 1, note: pickOk ? (pickTries === 1 ? "첫 시도에 정답!" : pickTries + "번 만에 정답") : "다시 확인해요" },
      { id: "say", label: "내 문장으로 말하기", ok: sayRes.score >= 67, note: sayRes.score + "점" },
      { id: "follow", label: "스몰톡 이어가기", ok: followOk && followTries === 1, note: followOk ? (followTries === 1 ? "첫 시도에 정답!" : followTries + "번 만에 정답") : "다시 확인해요" }
    ];
    var passed = items.filter(function (i) { return i.ok; }).length;
    var score = Math.round((passed / items.length) * 100);
    return {
      score: score,
      headline: score >= 100 ? "PT 완주! 완벽한 세트예요." : score >= 67 ? "PT 완주! 좋은 페이스예요." : "PT 완주! 한 번 더 하면 더 자연스러워져요.",
      items: items, say: sayRes,
      strength: sayRes.strength, fix: sayRes.fix, tip: sit.coach.tip
    };
  }

  function evaluateSmalltalk(setDef, firstTryFlags) {
    var flags = firstTryFlags || [];
    var right = flags.filter(function (f) { return !!f; }).length;
    var total = setDef.turns.length;
    var score = total ? Math.round((right / total) * 100) : 0;
    return {
      right: right, total: total, score: score,
      headline: right === total ? "스몰톡 완주! 모든 턴을 한 번에 이어 갔어요." : right >= total - 1 ? "스몰톡 완주! 거의 다 자연스러웠어요." : "스몰톡 완주! 표현을 다시 들으며 복습해요.",
      tips: setDef.turns.map(function (t, i) { return { no: i + 1, ok: !!flags[i], why: t.why, model: t.options[t.answer] }; })
    };
  }

  /* ---------- 빈칸 복습 테스트 만들기 ---------- */
  function escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function buildBlank(pattern, no) {
    var step = pattern.steps[4] || pattern.steps[pattern.steps.length - 1];
    var sentence = step.answer;
    var base = pattern.base;
    var re = new RegExp(escapeRe(base).replace(/\s+/g, "\\s+"), "i");
    var blanked;
    if (re.test(sentence)) blanked = sentence.replace(re, "________");
    else {
      var words = sentence.split(/\s+/);
      var n = Math.min(words.length, 3);
      words.splice(0, n, "________");
      blanked = words.join(" ");
    }
    return {
      no: no || 1, patternId: pattern.id, pattern: pattern.pattern,
      sentence: blanked, full: sentence, answer: base, ko: step.ko
    };
  }

  /* ---------- 트래커 셀(순수) ---------- */
  function trackerFrom(startDate, setsByDate, today, bestStored) {
    var start = startDate || today;
    var dayIdx = diffDays(start, today);
    if (dayIdx === null || !isFinite(dayIdx)) dayIdx = 0;
    dayIdx = clamp(Math.floor(dayIdx), 0, DAYS - 1);
    var cells = [];
    var windowStamped = 0;
    var totalSets = 0;
    Object.keys(setsByDate || {}).forEach(function (k) { totalSets += Math.max(0, Math.floor(Number(setsByDate[k]) || 0)); });
    for (var i = 0; i < DAYS; i++) {
      var dk = addDays(start, i);
      var n = Math.max(0, Math.floor(Number((setsByDate || {})[dk]) || 0));
      if (n > 0) windowStamped += 1;
      cells.push({
        day: i + 1, date: dk, week: Math.floor(i / 7) + 1, sets: n,
        stamped: n > 0, isToday: dk === today, isFuture: dk > today
      });
    }
    var weekOfDay = Math.floor(dayIdx / 7) + 1;
    var streak = 0;
    var d = today;
    if (!(Number((setsByDate || {})[today]) > 0)) d = addDays(today, -1);
    var guard = 0;
    while (Number((setsByDate || {})[d]) > 0 && guard < 400) { streak += 1; d = addDays(d, -1); guard += 1; }
    var attendanceDays = Object.keys(setsByDate || {}).filter(function (k) { return Number(setsByDate[k]) > 0; }).length;
    var best = Math.max(Math.max(0, Math.floor(Number(bestStored) || 0)), streak);
    var pct = Math.round((windowStamped / DAYS) * 100);
    if (pct < 0) pct = 0; if (pct > 100) pct = 100;
    return {
      startDate: start, today: today, dayIdx: dayIdx, weekOfDay: weekOfDay,
      todaySets: Math.max(0, Math.floor(Number((setsByDate || {})[today]) || 0)),
      totalSets: totalSets, windowStamped: windowStamped, attendanceDays: attendanceDays,
      streak: streak, best: best, pct: pct, cells: cells, goal: 3
    };
  }

  /* ---------- 오늘의 10개 패턴 고르기(순수) ---------- */
  function pickTodayPatterns(patterns, recs, today) {
    var out = [], seen = {};
    function push(p) { if (p && !seen[p.id] && out.length < 10) { seen[p.id] = true; out.push(p); } }
    patterns.forEach(function (p) {
      var r = recs && recs[p.id];
      if (r && r.doneAt === today) push(p);
    });
    patterns.forEach(function (p) {
      var r = recs && recs[p.id];
      if (r && r.doneAt !== today && r.lastAt === today) push(p);
    });
    patterns.forEach(function (p) {
      var r = recs && recs[p.id];
      if (r && !r.done) {
        var any = false;
        Object.keys(r.steps || {}).forEach(function (k) { if (r.steps[k] && r.steps[k].done) any = true; });
        if (any) push(p);
      }
    });
    patterns.forEach(push);
    return out;
  }

  /* ---------- 공개 API (데이터·로직) ---------- */
  var KING = {
    STEP_DEFS: STEP_DEFS, TOTAL_STEPS: TOTAL_STEPS, WEEKS: WEEKS, DAYS: DAYS,
    EMOTIONS: EMOTIONS, PATTERNS: PATTERNS, SITUATIONS: SITUATIONS, SMALLTALK: SMALLTALK,
    emotionById: emotionById, patternById: patternById, patternsByEmotion: patternsByEmotion,
    situationById: situationById, themeSituations: themeSituations, smalltalkById: smalltalkById,
    chunkify: chunkify, normAnswer: normAnswer, splitWords: splitWords,
    checkStep: checkStep, stepHint: stepHint,
    evaluateSay: evaluateSay, evaluateEmotion: evaluateEmotion, evaluateSmalltalk: evaluateSmalltalk,
    buildBlank: buildBlank, trackerFrom: trackerFrom, pickTodayPatterns: pickTodayPatterns
  };

  /* ============================================================
   * 화면 (KingCrew29)
   * ============================================================ */
  var CR = {
    deps: null, root: null, view: "hub", themeId: "annoyed",
    patternId: null, stepIdx: 0,
    placed: [], inputMode: false, text: "", result: null, shadow: false, tries: 0, hint: false,
    done: null, emo: null, st: null
  };

  function S() { return global.KingStore; }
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
  function toast(msg) { if (CR.deps && CR.deps.toast) CR.deps.toast(msg); }
  function beep(kind) { if (CR.deps && CR.deps.beep) { try { CR.deps.beep(kind); } catch (e) { /* noop */ } } }
  function confetti() { if (CR.deps && CR.deps.confetti) { try { CR.deps.confetti(); } catch (e) { /* noop */ } } }
  function addXp(n) { if (CR.deps && CR.deps.addXp) { try { CR.deps.addXp(n); } catch (e) { /* noop */ } } }
  function scrollTop() {
    try {
      var m = global.document.getElementById ? global.document.getElementById("main") : null;
      if (m) m.scrollTop = 0;
    } catch (e) { /* noop */ }
  }
  function stopAudio() {
    if (CR.deps && CR.deps.stopSpeak) { try { CR.deps.stopSpeak(); } catch (e) { /* noop */ } }
  }
  function speakLine(text, rate) {
    if (!text) return;
    if (CR.deps && CR.deps.speakCue) {
      try { CR.deps.speakCue(text, "en-US", rate || 0.95, function () {}); return; } catch (e) { /* noop */ }
    }
    if (CR.deps && CR.deps.speak) { try { CR.deps.speak(text, "en-US", rate || 0.95); } catch (e) { /* noop */ } }
  }
  function todayKey() { return dateKey(); }
  function recOf(patternId) {
    var st = S() && S().crew29;
    return st ? st.pattern(patternId) : { steps: {}, done: false, doneAt: null, lastAt: null };
  }
  function stepDoneIn(patternId, stepNo) {
    var r = recOf(patternId);
    return !!(r && r.steps && r.steps[String(stepNo)] && r.steps[String(stepNo)].done);
  }
  function countStepsDone(patternId) {
    var n = 0;
    for (var i = 1; i <= TOTAL_STEPS; i++) if (stepDoneIn(patternId, i)) n += 1;
    return n;
  }
  function firstIncompleteIdx(patternId) {
    for (var i = 1; i <= TOTAL_STEPS; i++) if (!stepDoneIn(patternId, i)) return i - 1;
    return 0;
  }
  function nextPattern() {
    for (var i = 0; i < PATTERNS.length; i++) {
      if (!recOf(PATTERNS[i].id).done) return PATTERNS[i];
    }
    return PATTERNS[0];
  }
  function emotionDoneCount(themeId) {
    var st = S() && S().crew29;
    if (!st) return 0;
    var rec = st.emotion(themeId);
    var sits = themeSituations(themeId);
    var n = 0;
    sits.forEach(function (s) { if (rec && rec.done && rec.done[s.id]) n += 1; });
    return n;
  }
  function headBar(title, sub, backId, backLabel, backFn) {
    return el("div", { class: "ea-head cr-head" }, [
      el("button", { class: "ea-back", type: "button", id: backId, on: { click: backFn } }, ["‹ " + backLabel]),
      el("div", { class: "ea-head-copy" }, [
        el("h2", { class: "ea-head-title", text: title }),
        sub ? el("p", { class: "ea-head-sub", text: sub }) : null
      ])
    ]);
  }

  function paint() {
    if (!CR.root) return;
    clearNode(CR.root);
    var node;
    if (CR.view === "drill" && CR.patternId) node = viewDrill();
    else if (CR.view === "emotion") node = viewEmotion();
    else if (CR.view === "emotionRun" && CR.emo) node = viewEmotionRun();
    else if (CR.view === "smalltalk" && CR.st) node = viewSmalltalk();
    else if (CR.view === "tracker") node = viewTracker();
    else { CR.view = "hub"; node = viewHub(); }
    CR.root.appendChild(node);
  }

  /* ============================================================
   * 허브
   * ============================================================ */
  function viewHub() {
    var t = S().crew29.tracker();
    var recP = nextPattern();
    var recPct = S().crew29.patternProgress(recP.id);
    var wrap = el("div", { class: "cr-view cr-view-hub" });

    wrap.appendChild(el("section", { class: "cr-hero", id: "crHero" }, [
      el("div", { class: "cr-hero-top" }, [
        el("div", { class: "cr-hero-copy" }, [
          el("p", { class: "cr-hero-kicker", text: "CREW English · 크루잉글리쉬 영어 PT" }),
          el("h1", { class: "cr-hero-title", text: "🏋️ 크루잉글리쉬 10분 영어 PT" }),
          el("p", { class: "cr-hero-sub", text: "패턴 살 붙이기 6단계 · 감정 표현 & 스몰톡 · 3개월 PT 트래커" })
        ]),
        el("button", { class: "cr-home-btn", type: "button", id: "crHeroHome", on: { click: function () { if (CR.deps && CR.deps.goHome) CR.deps.goHome(); } } }, ["오늘로 ›"])
      ]),
      el("div", { class: "cr-hero-stats" }, [
        el("span", { class: "cr-hero-stat", id: "crHeroSets", text: "오늘 " + t.todaySets + " / " + t.goal + "세트" }),
        el("span", { class: "cr-hero-stat", id: "crHeroStreak", text: "연속 " + t.streak + "일" }),
        el("span", { class: "cr-hero-stat", id: "crHeroPct", text: "84일 " + t.pct + "%" })
      ])
    ]));

    /* 오늘의 10분 영어 홈트 */
    var now = el("section", { class: "cr-card cr-now", id: "crTodayCard" });
    now.appendChild(el("p", { class: "cr-now-kicker", text: "오늘의 10분 영어 홈트 · 6단계 패턴 살 붙이기" }));
    now.appendChild(el("h2", { class: "cr-now-title", id: "crTodayPattern", text: recP.pattern }));
    now.appendChild(el("p", { class: "cr-now-sub", id: "crTodayKo", text: recP.ko }));
    var dots = el("div", { class: "cr-dots" });
    recP.steps.forEach(function (s, i) {
      dots.appendChild(el("span", { class: "cr-dot" + (stepDoneIn(recP.id, i + 1) ? " is-done" : "") + (i === recPct.nextIdx ? " is-next" : ""), text: String(i + 1) }));
    });
    now.appendChild(dots);
    now.appendChild(el("div", { class: "cr-now-meta" }, [
      el("span", { id: "crTodayPct", text: recPct.done + " / 6 단계 · " + recPct.pct + "%" }),
      el("span", { text: "완주하면 1세트 · 출석 도장" })
    ]));
    now.appendChild(el("button", {
      class: "btn btn-primary btn-wide cr-start-btn", type: "button", id: "crStartDrill",
      on: { click: function () { openPattern(recP.id); } }
    }, ["▶ 오늘의 6단계 드릴 시작"]));
    wrap.appendChild(now);

    /* 빠른 이동 */
    wrap.appendChild(el("div", { class: "cr-quick-row" }, [
      el("button", { class: "cr-quick", type: "button", id: "crOpenTracker", on: { click: openTracker } }, [
        el("span", { class: "cr-quick-ico", text: "📅" }),
        el("span", { class: "cr-quick-copy" }, [el("b", { text: "12주 PT 세트 트래커" }), el("span", { text: "출석 도장 · 연속 · 84일 게이지" })]),
        el("span", { class: "cr-quick-go", text: "›" })
      ]),
      el("button", { class: "cr-quick", type: "button", id: "crHubPrint", on: { click: function () { if (CR.deps && CR.deps.openPrint) CR.deps.openPrint(); } } }, [
        el("span", { class: "cr-quick-ico", text: "🖨️" }),
        el("span", { class: "cr-quick-copy" }, [el("b", { text: "A4 영어 홈트북 인쇄" }), el("span", { text: "오늘의 패턴 10개 + 빈칸 테스트" })]),
        el("span", { class: "cr-quick-go", text: "›" })
      ])
    ]));

    /* 패턴 살 붙이기 16개 */
    wrap.appendChild(el("div", { class: "cr-section-head" }, [
      el("h2", { text: "🧩 6단계 패턴 살 붙이기" }),
      el("span", { text: "16패턴 · 뼈대 → 실전 응답" })
    ]));
    var plist = el("div", { class: "cr-plist", id: "crPatternList" });
    PATTERNS.forEach(function (p) {
      var pr = S().crew29.patternProgress(p.id);
      var rec = recOf(p.id);
      var emo = emotionById(p.emotion);
      plist.appendChild(el("button", {
        class: "cr-pattern" + (rec.done ? " is-done" : ""), type: "button", id: "crPattern-" + p.id,
        on: { click: function () { openPattern(p.id); } }
      }, [
        el("span", { class: "cr-pattern-emo", text: emo.emoji }),
        el("span", { class: "cr-pattern-copy" }, [
          el("b", { class: "cr-pattern-en", text: p.pattern }),
          el("span", { class: "cr-pattern-ko", text: p.ko }),
          el("span", { class: "cr-pattern-bar" }, [el("span", { style: "width:" + pr.pct + "%" })])
        ]),
        el("span", { class: "cr-pattern-right" }, [
          el("b", { text: rec.done ? "✓ 완주" : pr.done + "/6" }),
          el("i", { text: emo.ko })
        ])
      ]));
    });
    wrap.appendChild(plist);

    /* 감정 표현 & 스몰톡 PT */
    wrap.appendChild(el("div", { class: "cr-section-head" }, [
      el("h2", { text: "🗣️ 감정 표현 & 스몰톡 PT" }),
      el("span", { text: "6가지 감정 테마 × 3상황" })
    ]));
    var elist = el("div", { class: "cr-emolist", id: "crEmoList" });
    EMOTIONS.forEach(function (e) {
      var doneN = emotionDoneCount(e.id);
      elist.appendChild(el("button", {
        class: "cr-emo-card cr-tint-" + e.tint + (doneN >= 3 ? " is-done" : ""), type: "button", id: "crEmotion-" + e.id,
        on: { click: function () { openEmotion(e.id); } }
      }, [
        el("span", { class: "cr-emo-face", text: e.emoji }),
        el("span", { class: "cr-emo-copy" }, [
          el("b", { class: "cr-emo-name", text: e.ko }),
          el("i", { class: "cr-emo-en", text: e.en }),
          el("span", { class: "cr-emo-desc", text: e.desc })
        ]),
        el("span", { class: "cr-emo-right", text: (doneN >= 3 ? "✓ 완주" : doneN + " / 3") })
      ]));
    });
    wrap.appendChild(elist);

    wrap.appendChild(el("div", { class: "cr-section-head" }, [
      el("h2", { text: "☕ 일상 스몰톡 이어가기" }),
      el("span", { text: "4세트 × 3턴" })
    ]));
    var slist = el("div", { class: "cr-stlist", id: "crStList" });
    SMALLTALK.forEach(function (sdef) {
      var srec = S().crew29.smalltalk(sdef.id);
      slist.appendChild(el("button", {
        class: "cr-st-card cr-tint-" + sdef.tint + (srec && srec.done ? " is-done" : ""), type: "button", id: "crSmalltalk-" + sdef.id,
        on: { click: function () { openSmalltalk(sdef.id); } }
      }, [
        el("span", { class: "cr-st-emo", text: sdef.emoji }),
        el("span", { class: "cr-st-copy" }, [
          el("b", { class: "cr-st-name", text: sdef.title }),
          el("span", { class: "cr-st-desc", text: sdef.desc })
        ]),
        el("span", { class: "cr-st-right", text: (srec && srec.done ? "✓ " + srec.best + "/3" : "3턴") })
      ]));
    });
    wrap.appendChild(slist);

    wrap.appendChild(el("p", { class: "cr-foot", text: "킹링고 · 크루잉글리쉬 영어 PT v29 — 오늘의 10분 영어 홈트로 12주 동안 매일 한 세트" }));
    return wrap;
  }

  /* ============================================================
   * 1) 6단계 패턴 살 붙이기 드릴
   * ============================================================ */
  function currentPattern() {
    return patternById(CR.patternId) || PATTERNS[0];
  }
  function currentStep() {
    var p = currentPattern();
    return p.steps[clamp(CR.stepIdx, 0, p.steps.length - 1)];
  }
  function placedText() {
    var step = currentStep();
    return CR.placed.map(function (i) { return step.chunks[i]; }).join(" ");
  }
  function openPattern(id, stepIdx) {
    var p = patternById(id) || PATTERNS[0];
    var rec = recOf(p.id);
    var startIdx = 0;
    if (typeof stepIdx === "number") startIdx = clamp(stepIdx, 0, TOTAL_STEPS - 1);
    else if (!rec.done) startIdx = firstIncompleteIdx(p.id);
    CR.patternId = p.id; CR.stepIdx = startIdx;
    CR.placed = []; CR.inputMode = false; CR.text = ""; CR.result = null;
    CR.shadow = false; CR.tries = 0; CR.hint = false; CR.done = null;
    CR.emo = null; CR.st = null;
    CR.view = "drill";
    paint(); scrollTop();
  }
  function resetStepTemp() {
    CR.placed = []; CR.inputMode = false; CR.text = ""; CR.result = null;
    CR.shadow = false; CR.tries = 0; CR.hint = false;
  }
  function jumpStep(idx) {
    stopAudio();
    CR.stepIdx = clamp(idx, 0, TOTAL_STEPS - 1);
    CR.done = null;
    resetStepTemp();
    paint(); scrollTop();
  }
  function pickChip(idx) {
    if (CR.result && CR.result.ok) return;
    var step = currentStep();
    if (idx < 0 || idx >= step.chunks.length) return;
    if (CR.placed.indexOf(idx) >= 0) return;
    CR.placed.push(idx);
    CR.result = null;
    beep("tick");
    paint();
  }
  function removeSlot(k) {
    if (CR.result && CR.result.ok) return;
    if (k < 0 || k >= CR.placed.length) return;
    CR.placed.splice(k, 1);
    CR.result = null;
    paint();
  }
  function toggleInputMode() {
    if (CR.result && CR.result.ok) return;
    if (!CR.inputMode) {
      CR.text = placedText() || CR.text;
      CR.inputMode = true;
    } else {
      CR.inputMode = false;
      CR.placed = [];
    }
    CR.result = null;
    paint();
  }
  function checkDrill() {
    if (CR.result && CR.result.ok) return;
    var step = currentStep();
    var attempt = CR.inputMode ? CR.text : placedText();
    var res = checkStep(step, attempt);
    CR.tries += 1;
    if (res.ok) {
      CR.result = { ok: true, answer: step.answer };
      CR.hint = false;
      beep("ok");
    } else {
      CR.result = { ok: false, msg: res.hint };
      beep("no");
    }
    paint();
  }
  function toggleShadow() {
    CR.shadow = !CR.shadow;
    if (CR.shadow) beep("ok");
    paint();
  }
  function advanceDrill() {
    if (!(CR.result && CR.result.ok)) return;
    var p = currentPattern();
    var stepNo = CR.stepIdx + 1;
    var res = S().crew29.stepRecord(p.id, stepNo, { spoken: CR.shadow, tries: CR.tries });
    stopAudio();
    if (stepNo >= TOTAL_STEPS) {
      var t = S().crew29.tracker();
      if (res.patternDone) {
        addXp(15); confetti(); beep("win");
        toast("🏆 6단계 완주! +15 XP · 오늘 " + t.todaySets + "세트 · 연속 " + t.streak + "일");
      } else if (res.done && !res.first) {
        toast("6단계 복습 완주! 이미 기록된 세트예요");
      }
      CR.done = {
        pattern: p, first: !!res.patternDone, complete: !!res.done,
        alreadyDone: !!(res.done && !res.patternDone && !res.first),
        todaySets: t.todaySets, streak: t.streak, pct: t.pct,
        firstIncomplete: firstIncompleteIdx(p.id), stepsDone: countStepsDone(p.id)
      };
      paint(); scrollTop();
    } else {
      CR.stepIdx = stepNo;
      resetStepTemp();
      paint(); scrollTop();
    }
  }
  function drillDoneNode(p) {
    var d = CR.done;
    var wrap = el("div", { class: "cr-view cr-view-done cr-tint-" + p.tint, id: "crDone" });
    var emo = emotionById(p.emotion);
    wrap.appendChild(headBar(p.pattern, emo.emoji + " " + emo.ko + " · 6단계 패턴 살 붙이기", "crDoneBack", "홈트북", openHub));
    if (d.complete) {
      wrap.appendChild(el("section", { class: "cr-done-card" }, [
        el("div", { class: "cr-done-emo", text: d.first ? "🏆" : "✅" }),
        el("h2", { class: "cr-done-title", id: "crDoneTitle", text: d.first ? "6단계 완주! 1세트 완료" : "6단계 복습 완주!" }),
        el("p", { class: "cr-done-sub", id: "crDoneSub", text: p.pattern + " — " + p.ko }),
        el("div", { class: "cr-done-stats" }, [
          el("div", { class: "cr-done-stat" }, [el("b", { id: "crDoneSets", text: String(d.todaySets) }), el("span", { text: "오늘 세트" })]),
          el("div", { class: "cr-done-stat" }, [el("b", { id: "crDoneStreak", text: d.streak + "일" }), el("span", { text: "연속 기록" })]),
          el("div", { class: "cr-done-stat" }, [el("b", { id: "crDonePct", text: d.pct + "%" }), el("span", { text: "84일 게이지" })])
        ]),
        el("p", { class: "cr-done-note", id: "crDoneStamp", text: d.first ? "📅 오늘 출석 도장을 찍었어요! 12주 트래커에서 성장 게이지를 확인해요." : "이미 완주한 패턴이라 새 세트는 추가되지 않아요. 가볍게 복습했어요." })
      ]));
    } else {
      wrap.appendChild(el("section", { class: "cr-done-card" }, [
        el("div", { class: "cr-done-emo", text: "💪" }),
        el("h2", { class: "cr-done-title", id: "crDoneTitle", text: "STEP 6 완료!" }),
        el("p", { class: "cr-done-sub", text: p.pattern + " — " + p.ko }),
        el("p", { class: "cr-done-note", id: "crDoneSub", text: "아직 남은 단계가 " + (TOTAL_STEPS - d.stepsDone) + "개 있어요. 6단계를 모두 마치면 1세트·출석 도장이 기록돼요." })
      ]));
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide cr-start-btn", type: "button", id: "crDoneNextIncomplete", on: { click: function () { openPattern(p.id, d.firstIncomplete); } } }, ["남은 단계 이어서 하기"]));
    }
    if (d.complete) {
      wrap.appendChild(el("button", { class: "btn btn-primary btn-wide cr-start-btn", type: "button", id: "crNextPattern", on: { click: function () { openPattern(nextPattern().id); } } }, ["다음 패턴 이어서 하기 ›"]));
    }
    var row = el("div", { class: "cr-done-btns" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crDrillToTracker", on: { click: openTracker } }, ["📅 트래커 보기"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crDrillPrint", on: { click: function () { if (CR.deps && CR.deps.openPrint) CR.deps.openPrint(); } } }, ["🖨️ A4 홈트북 인쇄"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crDrillHome", on: { click: openHub } }, ["홈트북으로"])
    ]);
    wrap.appendChild(row);
    return wrap;
  }

  function viewDrill() {
    var p = currentPattern();
    if (CR.done) return drillDoneNode(p);
    var step = currentStep();
    var emo = emotionById(p.emotion);
    var doneN = countStepsDone(p.id);
    var wrap = el("div", { class: "cr-view cr-view-drill cr-tint-" + p.tint });
    wrap.appendChild(headBar(p.pattern, "CREW English · " + emo.emoji + " " + emo.ko + " · " + p.ko, "crDrillBack", "홈트북", openHub));

    /* 단계 칩 + 진행 */
    var chips = el("div", { class: "cr-stepchips", id: "crStepChips" });
    p.steps.forEach(function (s, i) {
      var done = stepDoneIn(p.id, i + 1);
      chips.appendChild(el("button", {
        class: "cr-stepchip" + (i === CR.stepIdx ? " is-now" : "") + (done ? " is-done" : ""),
        type: "button", id: "crStepChip-" + (i + 1), "aria-label": (i + 1) + "단계 " + s.label,
        on: { click: function () { jumpStep(i); } }
      }, [
        el("b", { text: String(i + 1) }),
        el("span", { text: s.short }),
        done ? el("i", { class: "cr-stepchip-ok", text: "✓" }) : null
      ]));
    });
    wrap.appendChild(chips);
    wrap.appendChild(el("div", { class: "cr-prog-row" }, [
      el("span", { class: "cr-prog", text: doneN + " / " + TOTAL_STEPS + " 단계" }),
      el("span", { class: "cr-prog", id: "crDrillPct", text: "진행 " + Math.round(doneN / TOTAL_STEPS * 100) + "%" })
    ]));
    wrap.appendChild(el("div", { class: "cr-progbar" }, [el("span", { style: "width:" + Math.round(doneN / TOTAL_STEPS * 100) + "%" })]));

    /* 현재 단계 카드 */
    var card = el("section", { class: "cr-card cr-stepcard", id: "crStepCard" });
    card.appendChild(el("p", { class: "cr-step-kicker", id: "crStepNo", text: "STEP " + (CR.stepIdx + 1) + " / " + TOTAL_STEPS }));
    card.appendChild(el("h2", { class: "cr-step-title", id: "crStepLabel", text: step.emoji + " " + step.label }));
    card.appendChild(el("p", { class: "cr-step-ko", id: "crStepKo", text: step.ko }));

    if (step.n === TOTAL_STEPS && step.line) {
      card.appendChild(el("div", { class: "cr-dialogue", id: "crDialogue" }, [
        el("p", { class: "cr-dlg-scene", id: "crDlgScene", text: "💬 " + step.scene }),
        el("div", { class: "cr-bubble-row" }, [
          el("span", { class: "cr-bubble-face", text: "🧑‍🏫" }),
          el("div", { class: "cr-bubble" }, [
            el("b", { class: "cr-bubble-line", id: "crDlgLine", text: step.line }),
            el("span", { class: "cr-bubble-ko", id: "crDlgLineKo", text: step.lineKo })
          ]),
          el("button", { class: "cr-mini-btn", type: "button", id: "crDlgListen", "aria-label": "상대 말 듣기", on: { click: function () { speakLine(step.line, 0.95); } } }, ["🔊"])
        ])
      ]));
    }

    card.appendChild(el("div", { class: "cr-listen-row" }, [
      el("button", { class: "cr-listen", type: "button", id: "crListenNormal", on: { click: function () { speakLine(step.answer, 0.95); } } }, ["🔊 보통 속도로 듣기"]),
      el("button", { class: "cr-listen", type: "button", id: "crListenSlow", on: { click: function () { speakLine(step.answer, 0.7); } } }, ["🐢 천천히 듣기"])
    ]));

    /* 조립 영역 */
    if (CR.inputMode) {
      card.appendChild(el("input", {
        class: "cr-input", type: "text", id: "crAnswerInput", value: CR.text,
        placeholder: "영어 문장을 직접 입력해 보세요", autocomplete: "off", autocapitalize: "off", spellcheck: "false",
        on: { input: function (e) { CR.text = e && e.target ? String(e.target.value || "") : CR.text; } }
      }));
    } else {
      card.appendChild(el("div", { class: "cr-slots" + (CR.placed.length ? "" : " is-empty"), id: "crSlots" }, CR.placed.length ? CR.placed.map(function (ci, k) {
        return el("button", { class: "cr-slot", type: "button", id: "crSlot-" + k, "aria-label": step.chunks[ci] + " 빼기", on: { click: function () { removeSlot(k); } } }, [step.chunks[ci]]);
      }) : [el("span", { class: "cr-slots-ph", text: "단어 칩을 순서대로 눌러 문장을 만들어요." })]));
      var chipRow = el("div", { class: "cr-chips", id: "crChips" });
      step.chunks.forEach(function (tok, idx) {
        if (CR.placed.indexOf(idx) >= 0) return;
        chipRow.appendChild(el("button", {
          class: "cr-chip", type: "button", id: "crChip-" + idx, "data-chip": tok,
          on: { click: function () { pickChip(idx); } }
        }, [tok]));
      });
      card.appendChild(chipRow);
    }

    card.appendChild(el("div", { class: "cr-tools" }, [
      el("button", { class: "cr-tool", type: "button", id: "crInputMode", on: { click: toggleInputMode } }, [CR.inputMode ? "🧩 단어 칩으로 조립" : "⌨️ 직접 입력"]),
      el("button", { class: "cr-tool", type: "button", id: "crHint", on: { click: function () { CR.hint = !CR.hint; paint(); } } }, ["💡 힌트"])
    ]));
    if (CR.hint) card.appendChild(el("p", { class: "cr-hinttext", id: "crHintText", text: stepHint(step) }));

    card.appendChild(el("button", { class: "btn btn-primary btn-wide cr-check-btn", type: "button", id: "crCheck", on: { click: checkDrill } }, ["확인"]));

    if (CR.result && !CR.result.ok) {
      card.appendChild(el("div", { class: "cr-fb is-no", id: "crResultNo", role: "status" }, [
        el("b", { text: "아직이에요 — " }),
        el("span", { id: "crResultMsg", text: CR.result.msg || "다시 확인해 보세요." })
      ]));
    }
    if (CR.result && CR.result.ok) {
      card.appendChild(el("div", { class: "cr-fb is-ok", id: "crResult", role: "status" }, [
        el("b", { text: "정답이에요! " }),
        el("span", { class: "cr-result-sentence", id: "crResultSentence", text: step.answer }),
        el("p", { class: "cr-result-ko", id: "crResultKo", text: step.ko }),
        step.tip ? el("p", { class: "cr-result-tip", text: "💡 " + step.tip }) : null
      ]));
      card.appendChild(el("div", { class: "cr-shadow-row" }, [
        el("button", {
          class: "cr-shadow-btn" + (CR.shadow ? " is-on" : ""), type: "button", id: "crShadow", "aria-pressed": CR.shadow ? "true" : "false",
          on: { click: toggleShadow }
        }, [CR.shadow ? "✅ 따라 말하기 완료" : "🎤 따라 말하기 체크"]),
        el("button", { class: "cr-listen", type: "button", id: "crListenModel", on: { click: function () { speakLine(step.answer, 0.95); } } }, ["🔊 다시 듣기"])
      ]));
      card.appendChild(el("button", {
        class: "btn btn-primary btn-wide cr-next-btn", type: "button", id: "crNextStep", on: { click: advanceDrill }
      }, [stepNoText(CR.stepIdx)]));
    }
    wrap.appendChild(card);
    return wrap;
  }
  function stepNoText(idx) {
    return idx >= TOTAL_STEPS - 1 ? "6단계 완주하기 🏆" : "다음 단계 ›";
  }

  /* ============================================================
   * 2) 감정 표현 & 스몰톡 집중 PT 트랙
   * ============================================================ */
  function openEmotion(themeId) {
    stopAudio();
    CR.themeId = emotionById(themeId).id;
    CR.emo = null; CR.done = null; CR.st = null;
    CR.view = "emotion";
    paint(); scrollTop();
  }
  function viewEmotion() {
    var theme = emotionById(CR.themeId);
    var sits = themeSituations(theme.id);
    var wrap = el("div", { class: "cr-view cr-view-emotion cr-tint-" + theme.tint });
    wrap.appendChild(headBar(theme.emoji + " " + theme.ko + " PT", theme.en + " · " + theme.desc, "crEmoBack", "홈트북", openHub));

    var hero = el("section", { class: "cr-card cr-emo-hero" }, [
      el("div", { class: "cr-emo-hero-top" }, [
        el("span", { class: "cr-emo-hero-face", text: theme.emoji }),
        el("div", {}, [
          el("h2", { class: "cr-emo-hero-title", id: "crEmoTitle", text: theme.ko }),
          el("p", { class: "cr-emo-hero-sub", text: theme.desc })
        ])
      ]),
      el("button", {
        class: "btn btn-primary btn-wide cr-start-btn", type: "button", id: "crEmoStart",
        on: {
          click: function () {
            var idx = 0;
            var rec = S().crew29.emotion(theme.id);
            for (var i = 0; i < sits.length; i++) { if (!(rec && rec.done && rec.done[sits[i].id])) { idx = i; break; } }
            startEmotion(theme.id, idx);
          }
        }
      }, ["▶ 감정 PT 시작 (" + sits.length + "상황)"])
    ]);
    wrap.appendChild(hero);

    wrap.appendChild(el("div", { class: "cr-section-head" }, [el("h2", { text: "핵심 표현 " + theme.phrases.length + "개" }), el("span", { text: "눌러서 듣기" })]));
    var plist = el("div", { class: "cr-phraselist", id: "crPhraseList" });
    theme.phrases.forEach(function (ph, i) {
      plist.appendChild(el("div", { class: "cr-phrase" }, [
        el("div", { class: "cr-phrase-copy" }, [
          el("b", { class: "cr-phrase-en", text: ph.en }),
          el("span", { class: "cr-phrase-ko", text: ph.ko }),
          el("i", { class: "cr-phrase-tip", text: ph.tip })
        ]),
        el("button", { class: "cr-mini-btn", type: "button", id: "crPhraseSay-" + i, "aria-label": ph.en + " 듣기", on: { click: function () { speakLine(ph.en.replace(/~/g, "something").replace(/\?/g, ""), 0.92); } } }, ["🔊"])
      ]));
    });
    wrap.appendChild(plist);

    wrap.appendChild(el("div", { class: "cr-section-head" }, [el("h2", { text: "상황별 PT " + sits.length + "개" }), el("span", { text: "상황 → 패턴 → 말하기 → 스몰톡" })]));
    var slist = el("div", { class: "cr-sitlist", id: "crSitList" });
    sits.forEach(function (sit, i) {
      var rec = S().crew29.emotion(theme.id);
      var done = !!(rec && rec.done && rec.done[sit.id]);
      slist.appendChild(el("button", {
        class: "cr-sit" + (done ? " is-done" : ""), type: "button", id: "crSit-" + sit.id,
        on: { click: function () { startEmotion(theme.id, i); } }
      }, [
        el("span", { class: "cr-sit-no", text: String(i + 1) }),
        el("span", { class: "cr-sit-copy" }, [
          el("b", { class: "cr-sit-name", text: sit.situation }),
          el("span", { class: "cr-sit-scene", text: sit.scene })
        ]),
        el("span", { class: "cr-sit-right", text: done ? "✓ 완료" : "시작 ›" })
      ]));
    });
    wrap.appendChild(slist);
    wrap.appendChild(el("p", { class: "cr-foot", text: "킹링고 · 크루잉글리쉬 감정 PT — " + theme.ko + " " + sits.length + "상황" }));
    return wrap;
  }

  function startEmotion(themeId, sitIdx) {
    stopAudio();
    var sits = themeSituations(themeId);
    var idx = clamp(Number(sitIdx) || 0, 0, sits.length - 1);
    CR.themeId = emotionById(themeId).id;
    CR.emo = {
      themeId: CR.themeId, sitIdx: idx, step: 0,
      pickWrongIdx: [], pickTries: 0, pickDone: false, pickFirst: false,
      said: "", saidResult: null, saidMsg: "", spoke: false, shadow: false,
      followWrongIdx: [], followTries: 0, followDone: false, followFirst: false,
      coach: null, themeDone: false, firstThemeDone: false
    };
    CR.done = null;
    CR.view = "emotionRun";
    paint(); scrollTop();
  }
  function emoContext() {
    var emo = CR.emo;
    var theme = emotionById(emo.themeId);
    var sits = themeSituations(theme.id);
    return { theme: theme, sits: sits, sit: sits[emo.sitIdx], emo: emo };
  }
  function emoPick(i) {
    var ctx = emoContext();
    var emo = ctx.emo, sit = ctx.sit;
    if (emo.pickDone) return;
    emo.pickTries += 1;
    if (i === sit.pick.answer) {
      emo.pickDone = true;
      emo.pickFirst = emo.pickTries === 1;
      beep("ok");
    } else {
      if (emo.pickWrongIdx.indexOf(i) < 0) emo.pickWrongIdx.push(i);
      beep("no");
    }
    paint();
  }
  function emoSaidToggle() {
    var ctx = emoContext();
    var emo = ctx.emo;
    emo.spoke = !emo.spoke;
    if (emo.spoke) {
      emo.saidMsg = "";
      emo.saidResult = evaluateSay(ctx.theme, ctx.sit, emo.said, true);
      beep("ok");
    } else {
      emo.saidResult = null;
    }
    paint();
  }
  function emoSayCheck() {
    var ctx = emoContext();
    var emo = ctx.emo;
    if (!emo.spoke && !String(emo.said || "").trim()) {
      emo.saidMsg = "문장을 적거나 🎤 말했어요를 눌러 주세요.";
      paint();
      return;
    }
    emo.saidMsg = "";
    emo.saidResult = evaluateSay(ctx.theme, ctx.sit, emo.said, emo.spoke);
    beep(emo.saidResult.score >= 67 ? "ok" : "no");
    paint();
  }
  function emoFollowPick(i) {
    var ctx = emoContext();
    var emo = ctx.emo, sit = ctx.sit;
    if (emo.followDone) return;
    emo.followTries += 1;
    if (i === sit.follow.answer) {
      emo.followDone = true;
      emo.followFirst = emo.followTries === 1;
      beep("ok");
    } else {
      if (emo.followWrongIdx.indexOf(i) < 0) emo.followWrongIdx.push(i);
      beep("no");
    }
    paint();
  }
  function emoFinishSituation() {
    var ctx = emoContext();
    var emo = ctx.emo, theme = ctx.theme, sit = ctx.sit;
    var res = evaluateEmotion(theme, sit, {
      pickOk: emo.pickDone, pickTries: emo.pickTries,
      sayResult: emo.saidResult, said: emo.said, spoke: emo.spoke,
      followOk: emo.followDone, followTries: emo.followTries
    });
    emo.coach = res;
    emo.step = 3;
    var rec = S().crew29.emotionRecord(theme.id, sit.id, { score: res.score, pickFirst: emo.pickFirst, followFirst: emo.followFirst, at: todayKey() });
    emo.themeDone = !!rec.themeDone;
    emo.firstThemeDone = !!rec.firstThemeDone;
    if (rec.firstThemeDone) {
      var t = S().crew29.tracker();
      addXp(12); confetti(); beep("win");
      toast("🏆 " + theme.ko + " PT 완주! +12 XP · 오늘 " + t.todaySets + "세트");
    }
    paint();
    scrollTop();
  }
  function emoNextSituation() {
    var ctx = emoContext();
    var emo = ctx.emo;
    if (emo.sitIdx >= ctx.sits.length - 1) return;
    startEmotion(emo.themeId, emo.sitIdx + 1);
  }

  function viewEmotionRun() {
    var ctx = emoContext();
    var theme = ctx.theme, sits = ctx.sits, sit = ctx.sit, emo = ctx.emo;
    var wrap = el("div", { class: "cr-view cr-view-emo-run cr-tint-" + theme.tint });
    wrap.appendChild(headBar(theme.emoji + " " + theme.ko + " PT", "감정 표현 & 스몰톡 집중 PT", "crEmoRunBack", theme.ko, function () { openEmotion(theme.id); }));
    wrap.appendChild(el("div", { class: "cr-prog-row" }, [
      el("span", { class: "cr-prog", id: "crEmoRunPct", text: "상황 " + (emo.sitIdx + 1) + " / " + sits.length }),
      el("span", { class: "cr-prog", text: "PT 단계 " + (Math.min(emo.step, 3) + 1) + " / 4" })
    ]));
    wrap.appendChild(el("div", { class: "cr-progbar" }, [el("span", { style: "width:" + Math.round((emo.sitIdx + (emo.step + 1) / 4) / sits.length * 100) + "%" })]));

    /* 상황 카드 + 원어민 첫 마디 */
    var scene = el("section", { class: "cr-card cr-sit-hero" }, [
      el("p", { class: "cr-step-kicker", text: "오늘의 상황" }),
      el("h2", { class: "cr-sit-title", id: "crSitName", text: sit.situation }),
      el("p", { class: "cr-sit-sub", id: "crSitScene", text: sit.scene }),
      el("div", { class: "cr-bubble-row" }, [
        el("span", { class: "cr-bubble-face", text: "🧑‍🏫" }),
        el("div", { class: "cr-bubble" }, [
          el("b", { class: "cr-bubble-line", id: "crEmoNpc", text: sit.npc }),
          el("span", { class: "cr-bubble-ko", id: "crEmoNpcKo", text: sit.npcKo })
        ]),
        el("button", { class: "cr-mini-btn", type: "button", id: "crNpcListen", "aria-label": "원어민 말 듣기", on: { click: function () { speakLine(sit.npc, 0.95); } } }, ["🔊"]),
        el("button", { class: "cr-mini-btn", type: "button", id: "crNpcSlow", "aria-label": "천천히 듣기", on: { click: function () { speakLine(sit.npc, 0.7); } } }, ["🐢"])
      ])
    ]);
    wrap.appendChild(scene);

    /* STEP 0: 내 감정 패턴 고르기 */
    if (emo.step === 0) {
      var c0 = el("section", { class: "cr-card cr-emostep", id: "crPickCard" });
      c0.appendChild(el("h3", { class: "cr-step-h", text: "1. 내 감정 패턴 고르기" }));
      c0.appendChild(el("p", { class: "cr-step-p", id: "crPickPrompt", text: sit.pick.prompt }));
      sit.pick.options.forEach(function (opt, i) {
        var wrong = emo.pickWrongIdx.indexOf(i) >= 0;
        c0.appendChild(el("button", {
          class: "cr-opt" + (wrong ? " is-wrong" : "") + (emo.pickDone && i === sit.pick.answer ? " is-right" : ""),
          type: "button", id: "crPick-" + i, disabled: emo.pickDone ? true : false,
          on: { click: function () { emoPick(i); } }
        }, [el("span", { class: "cr-opt-mark", text: wrong ? "✕" : (emo.pickDone && i === sit.pick.answer ? "✓" : String.fromCharCode(65 + i)) }), el("span", { text: opt })]));
      });
      if (emo.pickWrongIdx.length && !emo.pickDone) {
        c0.appendChild(el("div", { class: "cr-fb is-no", id: "crPickFb", role: "status" }, [el("b", { text: "다시 골라 봐요 — " }), el("span", { text: sit.pick.why })]));
      }
      if (emo.pickDone) {
        c0.appendChild(el("div", { class: "cr-fb is-ok", id: "crPickFb", role: "status" }, [
          el("b", { text: "정답! " }), el("span", { text: sit.pick.options[sit.pick.answer] }),
          el("p", { class: "cr-fb-note", text: sit.pick.why + (emo.pickFirst ? " 첫 시도에 맞혔어요!" : "") })
        ]));
        c0.appendChild(el("button", { class: "btn btn-primary btn-wide cr-next-btn", type: "button", id: "crPickNext", on: { click: function () { emo.step = 1; paint(); scrollTop(); } } }, ["내 문장으로 말하기 ›"]));
      }
      wrap.appendChild(c0);
    }

    /* STEP 1: 내 문장으로 말하기 */
    if (emo.step === 1) {
      var c1 = el("section", { class: "cr-card cr-emostep", id: "crSayCard" });
      c1.appendChild(el("h3", { class: "cr-step-h", text: "2. 내 문장으로 말하기" }));
      var hints = el("div", { class: "cr-hintchips" });
      sit.say.hints.forEach(function (h) { hints.appendChild(el("span", { class: "cr-hintchip", text: h })); });
      c1.appendChild(hints);
      c1.appendChild(el("input", {
        class: "cr-input", type: "text", id: "crSayInput", value: emo.said,
        placeholder: "내 문장을 영어로 적어 보세요 (예: " + sit.say.model + ")", autocomplete: "off", autocapitalize: "off", spellcheck: "false",
        on: { input: function (e) { emo.said = e && e.target ? String(e.target.value || "") : emo.said; } }
      }));
      c1.appendChild(el("div", { class: "cr-tools" }, [
        el("button", { class: "cr-tool cr-tool-main", type: "button", id: "crSayCheck", on: { click: emoSayCheck } }, ["✓ 확인"]),
        el("button", { class: "cr-shadow-btn" + (emo.spoke ? " is-on" : ""), type: "button", id: "crSaid", "aria-pressed": emo.spoke ? "true" : "false", on: { click: emoSaidToggle } }, [emo.spoke ? "🎤 말했어요 ✓" : "🎤 말했어요"])
      ]));
      if (emo.saidMsg) c1.appendChild(el("p", { class: "cr-msg", id: "crSayMsg", text: emo.saidMsg }));
      if (emo.saidResult) {
        var sr = emo.saidResult;
        var fb = el("div", { class: "cr-fb " + (sr.score >= 67 ? "is-ok" : "is-no"), id: "crSayFb", role: "status" }, [
          el("b", { id: "crSayScore", text: "말하기 점수 " + sr.score + "점" }),
          el("p", { class: "cr-fb-head", text: sr.headline })
        ]);
        sr.checks.forEach(function (c) {
          fb.appendChild(el("p", { class: "cr-say-check" + (c.ok ? " is-ok" : ""), text: (c.ok ? "✓ " : "· ") + c.label + (c.ok ? "" : " — " + c.tip) }));
        });
        c1.appendChild(fb);
        c1.appendChild(el("div", { class: "cr-model", id: "crModel" }, [
          el("p", { class: "cr-model-kicker", text: "모범 문장" }),
          el("b", { class: "cr-model-en", id: "crModelEn", text: sit.say.model }),
          el("span", { class: "cr-model-ko", id: "crModelKo", text: sit.say.modelKo }),
          el("div", { class: "cr-listen-row" }, [
            el("button", { class: "cr-listen", type: "button", id: "crModelListen", on: { click: function () { speakLine(sit.say.model, 0.95); } } }, ["🔊 보통 속도"]),
            el("button", { class: "cr-listen", type: "button", id: "crModelSlow", on: { click: function () { speakLine(sit.say.model, 0.7); } } }, ["🐢 천천히"])
          ]),
          el("button", { class: "cr-shadow-btn" + (emo.shadow ? " is-on" : ""), type: "button", id: "crSayShadow", "aria-pressed": emo.shadow ? "true" : "false", on: { click: function () { emo.shadow = !emo.shadow; if (emo.shadow) beep("ok"); paint(); } } }, [emo.shadow ? "✅ 따라 말하기 완료" : "🎤 따라 말하기 체크"]),
          el("div", { class: "cr-coach-mini" }, [
            el("p", { text: "강점 — " + sr.strength }),
            el("p", { text: "교정 — " + sr.fix })
          ])
        ]));
        c1.appendChild(el("button", { class: "btn btn-primary btn-wide cr-next-btn", type: "button", id: "crSayNext", on: { click: function () { emo.step = 2; paint(); scrollTop(); } } }, ["원어민 스몰톡 이어가기 ›"]));
      }
      wrap.appendChild(c1);
    }

    /* STEP 2: 원어민 스몰톡 이어가기 */
    if (emo.step === 2) {
      var c2 = el("section", { class: "cr-card cr-emostep", id: "crFollowCard" });
      c2.appendChild(el("h3", { class: "cr-step-h", text: "3. 원어민 스몰톡 이어가기" }));
      c2.appendChild(el("div", { class: "cr-bubble-row" }, [
        el("span", { class: "cr-bubble-face", text: "🧑‍🏫" }),
        el("div", { class: "cr-bubble" }, [
          el("b", { class: "cr-bubble-line", id: "crFollowNpc", text: sit.follow.npc }),
          el("span", { class: "cr-bubble-ko", id: "crFollowNpcKo", text: sit.follow.npcKo })
        ]),
        el("button", { class: "cr-mini-btn", type: "button", id: "crFollowListen", "aria-label": "이어가기 질문 듣기", on: { click: function () { speakLine(sit.follow.npc, 0.95); } } }, ["🔊"])
      ]));
      sit.follow.options.forEach(function (opt, i) {
        var wrong = emo.followWrongIdx.indexOf(i) >= 0;
        c2.appendChild(el("button", {
          class: "cr-opt" + (wrong ? " is-wrong" : "") + (emo.followDone && i === sit.follow.answer ? " is-right" : ""),
          type: "button", id: "crFollow-" + i, disabled: emo.followDone ? true : false,
          on: { click: function () { emoFollowPick(i); } }
        }, [el("span", { class: "cr-opt-mark", text: wrong ? "✕" : (emo.followDone && i === sit.follow.answer ? "✓" : String.fromCharCode(65 + i)) }), el("span", { text: opt })]));
      });
      if (emo.followWrongIdx.length && !emo.followDone) {
        c2.appendChild(el("div", { class: "cr-fb is-no", id: "crFollowFb", role: "status" }, [el("b", { text: "다시 골라 봐요 — " }), el("span", { text: sit.follow.why })]));
      }
      if (emo.followDone) {
        c2.appendChild(el("div", { class: "cr-fb is-ok", id: "crFollowFb", role: "status" }, [
          el("b", { text: "정답! " }), el("span", { text: sit.follow.options[sit.follow.answer] }),
          el("p", { class: "cr-fb-note", text: sit.follow.why + (emo.followFirst ? " 첫 시도에 맞혔어요!" : "") })
        ]));
        c2.appendChild(el("button", { class: "btn btn-primary btn-wide cr-next-btn", type: "button", id: "crFollowNext", on: { click: emoFinishSituation } }, ["PT 코칭 피드백 보기 ›"]));
      }
      wrap.appendChild(c2);
    }

    /* STEP 3: PT 코칭 피드백 */
    if (emo.step === 3 && emo.coach) {
      var co = emo.coach;
      var c3 = el("section", { class: "cr-card cr-coach", id: "crCoachCard" });
      c3.appendChild(el("p", { class: "cr-step-kicker", text: "🏋️ PT 코칭 피드백 · 상황 " + (emo.sitIdx + 1) + " / " + sits.length }));
      c3.appendChild(el("h3", { class: "cr-coach-title", id: "crCoachHeadline", text: co.headline }));
      c3.appendChild(el("p", { class: "cr-coach-score", id: "crCoachScore", text: "PT 점수 " + co.score + "점" }));
      var items = el("div", { class: "cr-coach-list" });
      co.items.forEach(function (it) {
        items.appendChild(el("div", { class: "cr-coach-item" + (it.ok ? " is-ok" : "") }, [
          el("span", { class: "cr-coach-ico", text: it.ok ? "✓" : "△" }),
          el("span", { class: "cr-coach-copy" }, [el("b", { text: it.label }), el("i", { text: it.note })])
        ]));
      });
      c3.appendChild(items);
      c3.appendChild(el("div", { class: "cr-coach-notes" }, [
        el("p", { id: "crCoachStrength" }, [el("b", { text: "강점 · " }), el("span", { text: co.strength })]),
        el("p", { id: "crCoachFix" }, [el("b", { text: "교정 · " }), el("span", { text: co.fix })]),
        el("p", { id: "crCoachTip" }, [el("b", { text: "다음 레프 · " }), el("span", { text: co.tip })])
      ]));
      if (emo.sitIdx < sits.length - 1) {
        c3.appendChild(el("button", { class: "btn btn-primary btn-wide cr-next-btn", type: "button", id: "crEmoNextSit", on: { click: emoNextSituation } }, ["다음 상황 ›"]));
      } else {
        c3.appendChild(el("div", { class: "cr-theme-done", id: "crEmoThemeDone" }, [
          el("b", { id: "crEmoDoneTitle", text: "🏆 " + theme.ko + " PT " + sits.length + " / " + sits.length + " 상황 완주!" }),
          el("span", { id: "crEmoDoneNote", text: emo.firstThemeDone ? "오늘 세트 1회 · 출석 도장을 찍었어요! 12주 트래커에서 확인해요." : "이미 기록된 테마예요. 다시 완주해 가볍게 복습했어요." })
        ]));
        var btnRow = el("div", { class: "cr-done-btns" }, [
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crEmoToHub", on: { click: function () { openEmotion(theme.id); } } }, [theme.emoji + " " + theme.ko + " PT로"]),
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crEmoToTracker", on: { click: openTracker } }, ["📅 트래커 보기"]),
          el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crEmoToHubAll", on: { click: openHub } }, ["홈트북으로"])
        ]);
        c3.appendChild(btnRow);
      }
      wrap.appendChild(c3);
    }
    return wrap;
  }

  /* ---------- 일상 스몰톡 이어가기 ---------- */
  function openSmalltalk(setId) {
    stopAudio();
    var def = smalltalkById(setId) || SMALLTALK[0];
    CR.st = { setId: def.id, turnIdx: 0, wrongIdx: [], tries: 0, right: 0, firstTry: [], result: null, done: null };
    CR.emo = null; CR.done = null;
    CR.view = "smalltalk";
    paint(); scrollTop();
  }
  function stPick(i) {
    var def = smalltalkById(CR.st.setId);
    var st = CR.st;
    if (st.result && st.result.ok) return;
    var turn = def.turns[st.turnIdx];
    st.tries += 1;
    if (i === turn.answer) {
      var first = st.tries === 1;
      st.firstTry[st.turnIdx] = first;
      if (first) st.right += 1;
      st.result = { ok: true, why: turn.why, model: turn.options[turn.answer], first: first };
      beep("ok");
    } else {
      if (st.wrongIdx.indexOf(i) < 0) st.wrongIdx.push(i);
      st.result = { ok: false, msg: "더 자연스러운 답이 있어요. 다시 골라 봐요." };
      beep("no");
    }
    paint();
  }
  function stNext() {
    var def = smalltalkById(CR.st.setId);
    var st = CR.st;
    if (!(st.result && st.result.ok)) return;
    if (st.turnIdx >= def.turns.length - 1) {
      var res = evaluateSmalltalk(def, st.firstTry);
      st.done = res;
      var rec = S().crew29.smalltalkRecord(def.id, res.right, res.total);
      st.result = null;
      if (rec.first) {
        var t = S().crew29.tracker();
        addXp(10); confetti(); beep("win");
        toast("☕ 스몰톡 완주! +10 XP · 오늘 " + t.todaySets + "세트");
      }
      paint(); scrollTop();
    } else {
      st.turnIdx += 1;
      st.wrongIdx = []; st.tries = 0; st.result = null;
      paint(); scrollTop();
    }
  }
  function viewSmalltalk() {
    var def = smalltalkById(CR.st.setId) || SMALLTALK[0];
    var st = CR.st;
    var wrap = el("div", { class: "cr-view cr-view-smalltalk cr-tint-" + def.tint });
    wrap.appendChild(headBar(def.emoji + " " + def.title, "일상 스몰톡 이어가기 · " + def.desc, "crStBack", "홈트북", openHub));

    if (st.done) {
      var res = st.done;
      var doneBox = el("section", { class: "cr-card cr-st-done", id: "crStDone" }, [
        el("div", { class: "cr-done-emo", text: "🏆" }),
        el("h2", { class: "cr-done-title", id: "crStDoneTitle", text: "스몰톡 완주!" }),
        el("p", { class: "cr-coach-score", id: "crStScore", text: "첫 시도 정답 " + res.right + " / " + res.total + " · " + res.score + "점" }),
        el("p", { class: "cr-fb-note", id: "crStHeadline", text: res.headline })
      ]);
      res.tips.forEach(function (tp) {
        doneBox.appendChild(el("div", { class: "cr-st-tip" + (tp.ok ? " is-ok" : "") }, [
          el("b", { text: (tp.ok ? "✓ " : "△ ") + tp.no + "턴 · " + tp.model }),
          el("span", { text: tp.why })
        ]));
      });
      wrap.appendChild(doneBox);
      wrap.appendChild(el("div", { class: "cr-done-btns" }, [
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crStToHub", on: { click: openHub } }, ["홈트북으로"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crStToTracker", on: { click: openTracker } }, ["📅 트래커 보기"]),
        el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crStToPrint", on: { click: function () { if (CR.deps && CR.deps.openPrint) CR.deps.openPrint(); } } }, ["🖨️ A4 홈트북"])
      ]));
      return wrap;
    }

    var turn = def.turns[st.turnIdx];
    wrap.appendChild(el("div", { class: "cr-prog-row" }, [
      el("span", { class: "cr-prog", id: "crStPct", text: "대화 " + (st.turnIdx + 1) + " / " + def.turns.length }),
      el("span", { class: "cr-prog", text: "첫 시도 정답 " + st.right })
    ]));
    wrap.appendChild(el("div", { class: "cr-progbar" }, [el("span", { style: "width:" + Math.round(st.turnIdx / def.turns.length * 100) + "%" })]));

    var card = el("section", { class: "cr-card cr-st-panel", id: "crStCard" });
    card.appendChild(el("div", { class: "cr-bubble-row" }, [
      el("span", { class: "cr-bubble-face", text: "🧑‍🏫" }),
      el("div", { class: "cr-bubble" }, [
        el("b", { class: "cr-bubble-line", id: "crStNpc", text: turn.npc }),
        el("span", { class: "cr-bubble-ko", id: "crStNpcKo", text: turn.npcKo })
      ]),
      el("button", { class: "cr-mini-btn", type: "button", id: "crStListen", "aria-label": "대화 듣기", on: { click: function () { speakLine(turn.npc, 0.95); } } }, ["🔊"]),
      el("button", { class: "cr-mini-btn", type: "button", id: "crStListenSlow", "aria-label": "천천히 듣기", on: { click: function () { speakLine(turn.npc, 0.7); } } }, ["🐢"])
    ]));
    var answered = !!(st.result && st.result.ok);
    turn.options.forEach(function (opt, i) {
      var wrong = st.wrongIdx.indexOf(i) >= 0;
      card.appendChild(el("button", {
        class: "cr-opt" + (wrong ? " is-wrong" : "") + (answered && i === turn.answer ? " is-right" : ""),
        type: "button", id: "crSt-" + i, disabled: answered ? true : false,
        on: { click: function () { stPick(i); } }
      }, [el("span", { class: "cr-opt-mark", text: wrong ? "✕" : (answered && i === turn.answer ? "✓" : String.fromCharCode(65 + i)) }), el("span", { text: opt })]));
    });
    if (st.result && !st.result.ok) {
      card.appendChild(el("div", { class: "cr-fb is-no", id: "crStFb", role: "status" }, [el("b", { text: "아직이에요 — " }), el("span", { text: st.result.msg })]));
    }
    if (st.result && st.result.ok) {
      card.appendChild(el("div", { class: "cr-fb is-ok", id: "crStFb", role: "status" }, [
        el("b", { text: st.result.first ? "정답! 첫 시도에 이어 갔어요. " : "정답! " }),
        el("p", { class: "cr-fb-note", text: st.result.why })
      ]));
      card.appendChild(el("button", { class: "btn btn-primary btn-wide cr-next-btn", type: "button", id: "crStNext", on: { click: stNext } }, [st.turnIdx >= def.turns.length - 1 ? "스몰톡 완주 🏆" : "다음 대화 ›"]));
    }
    wrap.appendChild(card);
    wrap.appendChild(el("p", { class: "cr-foot", text: "킹링고 · 크루잉글리쉬 스몰톡 — 자연스럽게 이어 말하기" }));
    return wrap;
  }

  /* ============================================================
   * 3) 3개월(12주) PT 세트 트래커
   * ============================================================ */
  function openTracker() {
    stopAudio();
    CR.done = null; CR.emo = null; CR.st = null;
    CR.view = "tracker";
    paint(); scrollTop();
  }
  function viewTracker() {
    var t = S().crew29.tracker();
    var stRec = S().crew29.stats();
    var wrap = el("div", { class: "cr-view cr-view-tracker" });
    wrap.appendChild(headBar("3개월(12주) PT 세트 트래커", "하루 1세트 = 출석 도장 · 84일 성장 게이지", "crTrackerBack", "홈트북", openHub));

    wrap.appendChild(el("section", { class: "cr-card cr-track-hero", id: "crTrackHero" }, [
      el("div", { class: "cr-track-top" }, [
        el("div", {}, [
          el("p", { class: "cr-step-kicker", text: "12주(84일) 성장 게이지" }),
          el("b", { class: "cr-growth-pct", id: "crGrowthPct", text: t.pct + "%" }),
          el("p", { class: "cr-growth-sub", id: "crGrowthSub", text: "84일 중 " + t.windowStamped + "일 출석 · 총 " + t.totalSets + "세트 · " + t.weekOfDay + "주차 / 12주" })
        ]),
        el("span", { class: "cr-track-emo", text: "🏋️" })
      ]),
      el("div", { class: "cr-growth-bar", id: "crGrowthBar" }, [el("span", { style: "width:" + t.pct + "%" })])
    ]));

    var stats = el("div", { class: "cr-stat-grid" }, [
      el("div", { class: "cr-stat" }, [el("b", { id: "crStatToday", text: t.todaySets + " / " + t.goal + "세트" }), el("span", { text: "오늘 세트" })]),
      el("div", { class: "cr-stat" }, [el("b", { id: "crStatDays", text: t.attendanceDays + "일" }), el("span", { text: "출석일" })]),
      el("div", { class: "cr-stat" }, [el("b", { id: "crStatStreak", text: t.streak + "일" }), el("span", { text: "연속 기록" })]),
      el("div", { class: "cr-stat" }, [el("b", { id: "crStatBest", text: t.best + "일" }), el("span", { text: "최고 연속" })]),
      el("div", { class: "cr-stat" }, [el("b", { id: "crStatWeek", text: t.weekOfDay + "주차" }), el("span", { text: "/ 12주" })]),
      el("div", { class: "cr-stat" }, [el("b", { id: "crStatPatterns", text: stRec.patterns + " / " + PATTERNS.length }), el("span", { text: "완주 패턴" })])
    ]);
    wrap.appendChild(stats);

    wrap.appendChild(el("div", { class: "cr-today-row" }, [
      el("span", { id: "crTrackTodayNote", text: t.todaySets > 0 ? "오늘 " + t.todaySets + "세트 완료! 출석 도장을 찍었어요." : "아직 오늘 세트 전이에요. 10분 한 세트로 도장을 찍어요." }),
      el("button", { class: "btn btn-primary btn-small", type: "button", id: "crTrackerStart", on: { click: function () { openPattern(nextPattern().id); } } }, ["▶ 10분 홈트 시작"])
    ]));

    /* 12주 × 7일 = 84칸 출석 도장 */
    wrap.appendChild(el("div", { class: "cr-section-head" }, [el("h2", { text: "🗓️ 12주 출석 도장판" }), el("span", { text: t.windowStamped + " / 84일 · 시작 " + t.startDate })]));
    var grid = el("div", { class: "cr-grid", id: "crGrid" });
    for (var w = 1; w <= WEEKS; w++) {
      var row = el("div", { class: "cr-week" + (w === t.weekOfDay ? " is-now" : "") }, [el("span", { class: "cr-week-label", text: w + "주" })]);
      var cells = el("div", { class: "cr-week-cells" });
      for (var d = 0; d < 7; d++) {
        var cell = t.cells[(w - 1) * 7 + d];
        cells.appendChild(el("div", {
          class: "cr-cell" + (cell.stamped ? " is-stamped" : "") + (cell.isToday ? " is-today" : "") + (cell.isFuture ? " is-future" : ""),
          id: "crCell-" + cell.day,
          title: cell.date + (cell.stamped ? " · " + cell.sets + "세트" : ""),
          "aria-label": cell.date + (cell.stamped ? " 출석" : "")
        }, [cell.stamped ? "✓" : String(cell.day)]));
      }
      row.appendChild(cells);
      grid.appendChild(row);
    }
    wrap.appendChild(grid);

    wrap.appendChild(el("div", { class: "cr-done-btns" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crTrackerPrint", on: { click: function () { if (CR.deps && CR.deps.openPrint) CR.deps.openPrint(); } } }, ["🖨️ A4 영어 홈트북 인쇄"]),
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crTrackerEmotion", on: { click: function () { openEmotion("annoyed"); } } }, ["🗣️ 감정 PT 하러 가기"])
    ]));

    /* 최근 기록 */
    var hist = S().crew29.history();
    wrap.appendChild(el("div", { class: "cr-section-head" }, [el("h2", { text: "최근 세트 기록" }), el("span", { text: "최근 " + hist.length + "개" })]));
    var hlist = el("div", { class: "cr-hist", id: "crHist" });
    if (!hist.length) hlist.appendChild(el("p", { class: "cr-hist-empty", text: "아직 기록이 없어요 — 첫 세트를 시작해 보세요." }));
    hist.forEach(function (h) {
      var label = h.kind === "pattern" ? ((patternById(h.id) || {}).pattern || h.id)
        : h.kind === "emotion" ? (emotionById(h.id).emoji + " " + emotionById(h.id).ko + " PT")
        : h.kind === "smalltalk" ? ((smalltalkById(h.id) || {}).title || h.id) + " 스몰톡" : h.id;
      var kindKo = h.kind === "pattern" ? "패턴 세트" : h.kind === "emotion" ? "감정 PT" : "스몰톡";
      hlist.appendChild(el("div", { class: "cr-hist-row" }, [
        el("span", { class: "cr-hist-date", text: h.at }),
        el("span", { class: "cr-hist-kind", text: kindKo }),
        el("b", { class: "cr-hist-label", text: label })
      ]));
    });
    wrap.appendChild(hlist);
    wrap.appendChild(el("p", { class: "cr-foot", text: "킹링고 · 크루잉글리쉬 영어 PT — 12주 · 84일 · 매일 10분 한 세트" }));
    return wrap;
  }

  /* ============================================================
   * A4 영어 홈트북 인쇄 (2장)
   * ============================================================ */
  function buildPrint() {
    var t = S().crew29.tracker();
    var patterns = S().crew29.todayPatterns();
    var today = dateKey();
    var wrap = el("div", { class: "cr-print" });
    wrap.appendChild(el("div", { class: "sheet-nav cr-print-nav" }, [
      el("button", { class: "btn btn-ghost btn-small", type: "button", id: "crPrintBack", on: { click: function () { if (CR.deps && CR.deps.goHub) CR.deps.goHub(); } } }, ["‹ 홈트북으로"]),
      el("button", { class: "btn btn-primary btn-small", type: "button", id: "crPrintDo", on: { click: function () { if (CR.deps && CR.deps.print) CR.deps.print(); } } }, ["🖨️ 인쇄 / PDF 저장"])
    ]));

    /* 1장 — 오늘의 패턴 10개 · 단계별 확장 예문 */
    var p1 = el("section", { class: "cr-paper", id: "crPaper1" });
    p1.appendChild(el("div", { class: "cr-paper-head" }, [
      el("p", { class: "cr-paper-brand", text: "킹링고 · 🏋️ 크루잉글리쉬 영어 PT · A4 영어 홈트북" }),
      el("h2", { class: "cr-paper-title", text: "오늘의 패턴 10개 — 단계별 확장 예문" }),
      el("p", { class: "cr-paper-sub", text: "1단계 뼈대에서 6단계 실전 응답까지 한 단계씩 살을 붙여요. 소리 내어 따라 말한 뒤 체크하세요." }),
      el("div", { class: "cr-paper-meta" }, [
        el("span", { text: "날짜: " + (C && C.fmtDateKo ? C.fmtDateKo(today) : today) }),
        el("span", { text: "이름: ______________" }),
        el("span", { id: "crPaperMeta", text: "12주 " + t.weekOfDay + "주차 · 오늘 " + t.todaySets + "세트 · 연속 " + t.streak + "일 · 84일 " + t.pct + "%" })
      ])
    ]));
    var list = el("div", { class: "cr-paper-list", id: "crPaperPatterns" });
    patterns.forEach(function (p, i) {
      var emo = emotionById(p.emotion);
      var card = el("div", { class: "cr-paper-pat" });
      card.appendChild(el("div", { class: "cr-pp-head" }, [
        el("span", { class: "cr-pp-no", text: String(i + 1) }),
        el("b", { class: "cr-pp-pattern", text: p.pattern }),
        el("span", { class: "cr-pp-emo", text: emo.emoji }),
        el("span", { class: "cr-pp-ko", text: p.ko })
      ]));
      p.steps.forEach(function (s) {
        card.appendChild(el("p", { class: "cr-pstep" }, [
          el("b", { text: s.n + " " + s.short + ": " }),
          el("span", { text: s.answer })
        ]));
      });
      list.appendChild(card);
    });
    p1.appendChild(list);
    p1.appendChild(el("p", { class: "cr-paper-foot", text: "킹링고 · 크루잉글리쉬 영어 PT v29 — 패턴 살 붙이기 6단계 × 16패턴" }));

    /* 2장 — 빈칸 복습 테스트 */
    var p2 = el("section", { class: "cr-paper cr-paper-test", id: "crPaper2" });
    p2.appendChild(el("div", { class: "cr-paper-head" }, [
      el("p", { class: "cr-paper-brand", text: "킹링고 · 🏋️ 크루잉글리쉬 영어 PT · A4 영어 홈트북" }),
      el("h2", { class: "cr-paper-title", text: "빈칸 복습 테스트" }),
      el("p", { class: "cr-paper-sub", text: "빈칸에 알맞은 패턴을 써 보세요. (10문항) 다 쓴 뒤 아래 정답으로 스스로 채점해요." })
    ]));
    var blanks = el("div", { class: "cr-blank-list", id: "crBlankList" });
    patterns.forEach(function (p, i) {
      var b = buildBlank(p, i + 1);
      blanks.appendChild(el("div", { class: "cr-blank" }, [
        el("div", { class: "cr-blank-top" }, [
          el("b", { class: "cr-blank-no", text: "Q" + b.no }),
          el("p", { class: "cr-blank-sent", text: b.sentence })
        ]),
        el("p", { class: "cr-blank-ko", text: b.ko }),
        el("div", { class: "cr-blank-line" })
      ]));
    });
    p2.appendChild(blanks);
    var key = el("div", { class: "cr-blank-key", id: "crBlankKey" });
    key.appendChild(el("b", { class: "cr-blank-key-title", text: "정답" }));
    patterns.forEach(function (p, i) {
      var b = buildBlank(p, i + 1);
      key.appendChild(el("span", { class: "cr-key-item", text: b.no + ". " + b.answer }));
    });
    p2.appendChild(key);
    p2.appendChild(el("p", { class: "cr-paper-self", text: "Self-check: ☐ 오늘의 패턴 10개를 소리 내어 말했어요  ☐ 빈칸 10문제를 모두 채웠어요  ☐ 한 단계씩 살을 붙여 다시 말해 봤어요" }));
    p2.appendChild(el("p", { class: "cr-paper-foot", text: "킹링고 · 크루잉글리쉬 영어 PT v29 — 빈칸 복습 테스트" }));

    wrap.appendChild(p1);
    wrap.appendChild(p2);
    return wrap;
  }
  function mountPrint(container, deps) {
    if (deps) CR.deps = deps;
    clearNode(container);
    container.appendChild(buildPrint());
  }

  /* ---------- 공개 API ---------- */
  function mount(container, deps) {
    if (deps) CR.deps = deps;
    CR.root = container;
    paint();
  }
  function openHub() {
    stopAudio();
    CR.view = "hub"; CR.done = null; CR.emo = null; CR.st = null;
    paint(); scrollTop();
  }
  function reset() {
    stopAudio();
    CR.view = "hub"; CR.themeId = "annoyed"; CR.patternId = null; CR.stepIdx = 0;
    resetStepTemp(); CR.done = null; CR.emo = null; CR.st = null;
    if (CR.root) paint();
  }
  function debug() {
    var t = S() && S().crew29 ? S().crew29.tracker() : null;
    var step = CR.patternId && CR.view === "drill" && !CR.done ? currentStep() : null;
    return {
      view: CR.view,
      patternId: CR.patternId, stepIdx: CR.stepIdx, stepNo: CR.stepIdx + 1,
      answer: step ? step.answer : null,
      placed: CR.placed.slice(), placedText: placedText(), inputMode: CR.inputMode, text: CR.text,
      result: CR.result ? { ok: !!CR.result.ok, msg: CR.result.msg || "" } : null,
      shadow: CR.shadow, tries: CR.tries, hint: CR.hint,
      done: CR.done ? { patternId: CR.done.pattern.id, first: !!CR.done.first, complete: !!CR.done.complete, alreadyDone: !!CR.done.alreadyDone, todaySets: CR.done.todaySets, streak: CR.done.streak, pct: CR.done.pct } : null,
      themeId: CR.themeId,
      emo: CR.emo ? {
        themeId: CR.emo.themeId, sitIdx: CR.emo.sitIdx, sitId: themeSituations(CR.emo.themeId)[CR.emo.sitIdx].id,
        step: CR.emo.step, pickDone: CR.emo.pickDone, pickTries: CR.emo.pickTries, pickFirst: CR.emo.pickFirst,
        pickWrongIdx: CR.emo.pickWrongIdx.slice(),
        said: CR.emo.said, saidResult: CR.emo.saidResult ? { score: CR.emo.saidResult.score, checks: CR.emo.saidResult.checks } : null,
        spoke: CR.emo.spoke, shadow: CR.emo.shadow,
        followDone: CR.emo.followDone, followTries: CR.emo.followTries, followFirst: CR.emo.followFirst,
        coach: CR.emo.coach ? { score: CR.emo.coach.score, headline: CR.emo.coach.headline, items: CR.emo.coach.items } : null,
        themeDone: CR.emo.themeDone, firstThemeDone: CR.emo.firstThemeDone
      } : null,
      st: CR.st ? { setId: CR.st.setId, turnIdx: CR.st.turnIdx, right: CR.st.right, firstTry: CR.st.firstTry.slice(), done: CR.st.done ? { right: CR.st.done.right, total: CR.st.done.total, score: CR.st.done.score } : null } : null,
      tracker: t ? { todaySets: t.todaySets, totalSets: t.totalSets, attendanceDays: t.attendanceDays, windowStamped: t.windowStamped, streak: t.streak, best: t.best, pct: t.pct, weekOfDay: t.weekOfDay, dayIdx: t.dayIdx, startDate: t.startDate } : null
    };
  }

  global.KingCrew29 = {
    mount: mount,
    mountPrint: mountPrint,
    openHub: openHub,
    openPattern: openPattern,
    openEmotion: openEmotion,
    startEmotion: startEmotion,
    openSmalltalk: openSmalltalk,
    openTracker: openTracker,
    reset: reset,
    stopAudio: stopAudio,
    debug: debug
  };

  global.KING_CREW29 = KING;
})(typeof window !== "undefined" ? window : globalThis);
