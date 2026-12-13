/* 킹링고 — 케쌤영어식 5형식 방 채우기 & 직역 vs 의역 (순수 로직)
 * 1부: 주어방 / 동사방 / 목적어방 / 보어방 / 수식어방에 단어를 올바른 순서로 넣어 영작합니다.
 * 2부: 같은 한국어 뜻을 ① 정석 영작(토익·문어체) ② 원어민 일상 의역으로 나란히 비교합니다.
 * DOM에 의존하지 않아 그대로 시험할 수 있습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  var ROOMS = ["주어방", "동사방", "목적어방", "보어방", "수식어방"];

  var STRUCTURES = [
    {
      id: "s1", no: 1, name: "1형식", pattern: "주어 + 동사", emoji: "①",
      sub: "주어와 동사만으로 문장이 완결돼요",
      tip: "go · come · sleep · fly처럼 혼자 쓰는 동사(완전자동사)는 목적어가 없어요."
    },
    {
      id: "s2", no: 2, name: "2형식", pattern: "주어 + 동사 + 보어", emoji: "②",
      sub: "동사 뒤에 주어를 설명하는 보어가 와요",
      tip: "be · become · look · taste · feel 뒤에는 명사나 형용사(보어)가 와요. 부사는 안 돼요."
    },
    {
      id: "s3", no: 3, name: "3형식", pattern: "주어 + 동사 + 목적어", emoji: "③",
      sub: "동사가 목적어 하나를 데리고 가요",
      tip: "like · watch · study처럼 목적어가 꼭 필요한 동사(타동사)예요."
    },
    {
      id: "s4", no: 4, name: "4형식", pattern: "주어 + 동사 + 목적어(사람) + 목적어(것)", emoji: "④",
      sub: "give · send · show처럼 '~에게 ~을' 두 개를 받아요",
      tip: "사람 목적어가 먼저, 것 목적어가 뒤예요. 순서를 바꾸면 to/for를 붙여요."
    },
    {
      id: "s5", no: 5, name: "5형식", pattern: "주어 + 동사 + 목적어 + 목적격보어", emoji: "⑤",
      sub: "'~을 …하게 만들다/부르다'처럼 목적어를 설명해요",
      tip: "make · call · elect · keep 뒤에서 목적어의 상태를 보어가 설명해요."
    },
    {
      id: "s5b", no: 6, name: "5형식 사역·지각", pattern: "make/let/see + 목적어 + 동사원형", emoji: "⑤′",
      sub: "시키는 것(make)과 보는 것(see)은 동사원형을 써요",
      tip: "사역·지각동사 뒤 목적격보어는 to 없는 동사원형이에요. (make him go)"
    },
    {
      id: "toinf", no: 7, name: "to부정사", pattern: "want/decide + to + 동사원형", emoji: "→",
      sub: "'~하고 싶다/하기로 했다'는 to + 동사원형",
      tip: "want · hope · decide · plan 뒤에는 to부정사가 와요."
    },
    {
      id: "gerund", no: 8, name: "동명사", pattern: "enjoy/finish/quit + ~ing", emoji: "~ing",
      sub: "동사에 ing를 붙여 명사처럼 써요",
      tip: "enjoy · finish · quit · avoid 뒤에는 동명사(~ing)가 와요. to부정사는 안 돼요."
    },
    {
      id: "prepo", no: 9, name: "짝꿍 전치사", pattern: "be interested in / depend on", emoji: "↔",
      sub: "동사·형용사마다 전치사 짝이 정해져 있어요",
      tip: "interested in · good at · depend on · listen to처럼 한 덩어리로 외워요."
    },
    {
      id: "vit", no: 10, name: "자동사 vs 타동사", pattern: "hear the news / listen to the news", emoji: "⇄",
      sub: "목적어를 바로 받는 동사와 전치사가 필요한 동사",
      tip: "hear·reach는 목적어를 바로 받고, listen·arrive는 to/at이 필요해요."
    },
    {
      id: "tofor", no: 11, name: "to / for 바꾸기", pattern: "gave the book to me / bought a bike for me", emoji: "⇢",
      sub: "4형식을 3형식으로 바꿀 때 전치사를 골라요",
      tip: "주는 느낌(give·send·show)은 to, 대신 사 주는 느낌(buy·make)은 for예요."
    },
    {
      id: "passive", no: 12, name: "수동태", pattern: "be + 과거분사 (+ by)", emoji: "⟲",
      sub: "'~되었다/~해졌다'는 be + p.p.",
      tip: "수동태는 be동사 + 과거분사(p.p.)이고, 행동한 사람은 by로 붙여요."
    }
  ];

  /* 1부 — 5형식 방 채우기 (구조마다 2문장) */
  var ITEMS = [
    {
      id: "ks-s1-1", structureId: "s1", ko: "새들이 하늘을 날아요.",
      slots: [
        { room: "주어방", word: "Birds" },
        { room: "동사방", word: "fly" },
        { room: "수식어방", word: "in the sky" }
      ],
      extras: ["flies"],
      hint: "주어 Birds가 복수라 동사에 -s를 붙이지 않아요.",
      note: "1형식은 목적어가 없어요. in the sky는 '어디서'를 더하는 수식어예요."
    },
    {
      id: "ks-s1-2", structureId: "s1", ko: "나는 매일 아침 일찍 일어나요.",
      slots: [
        { room: "주어방", word: "I" },
        { room: "동사방", word: "get up" },
        { room: "수식어방", word: "early every morning" }
      ],
      extras: ["gets up"],
      hint: "I 뒤 동사는 원형이에요. get up은 '일어나다' 한 덩어리예요.",
      note: "get up처럼 두 낱말이 한 동사인 경우도 1형식이에요."
    },
    {
      id: "ks-s2-1", structureId: "s2", ko: "그 수프는 맛이 좋아요.",
      slots: [
        { room: "주어방", word: "The soup" },
        { room: "동사방", word: "tastes" },
        { room: "보어방", word: "good" }
      ],
      extras: ["goodly", "taste"],
      hint: "감각동사 taste 뒤에는 형용사 good이 와요. goodly는 쓰지 않아요.",
      note: "2형식 보어 자리에 부사(goodly)를 넣으면 틀려요. 형용사 good."
    },
    {
      id: "ks-s2-2", structureId: "s2", ko: "그녀는 훌륭한 선생님이 되었어요.",
      slots: [
        { room: "주어방", word: "She" },
        { room: "동사방", word: "became" },
        { room: "보어방", word: "a great teacher" }
      ],
      extras: ["becomes"],
      hint: "이야기가 과거라 became(과거형)을 써요.",
      note: "become 뒤 명사 보어에는 관사 a를 붙여요."
    },
    {
      id: "ks-s3-1", structureId: "s3", ko: "나는 커피를 좋아해요.",
      slots: [
        { room: "주어방", word: "I" },
        { room: "동사방", word: "like" },
        { room: "목적어방", word: "coffee" }
      ],
      extras: ["likes"],
      hint: "주어가 I라 동사는 원형 like예요.",
      note: "3형식은 동사 뒤에 목적어 하나. like coffee."
    },
    {
      id: "ks-s3-2", structureId: "s3", ko: "그는 어제 그 영화를 봤어요.",
      slots: [
        { room: "주어방", word: "He" },
        { room: "동사방", word: "watched" },
        { room: "목적어방", word: "the movie" },
        { room: "수식어방", word: "yesterday" }
      ],
      extras: ["looked"],
      hint: "영화를 '보다'는 watch예요. look은 '눈을 돌리다'라서 movie를 못 받아요.",
      note: "look at the movie라고 해야 하니, 목적어를 바로 받으려면 watch."
    },
    {
      id: "ks-s4-1", structureId: "s4", ko: "그는 나에게 책 한 권을 주었어요.",
      slots: [
        { room: "주어방", word: "He" },
        { room: "동사방", word: "gave" },
        { room: "목적어방", word: "me", tag: "사람" },
        { room: "목적어방", word: "a book", tag: "것" }
      ],
      extras: ["to me"],
      hint: "사람(me)이 먼저, 것(a book)이 뒤예요.",
      note: "사람 목적어에는 to를 붙이지 않아요. gave me a book."
    },
    {
      id: "ks-s4-2", structureId: "s4", ko: "엄마가 나에게 편지를 보내셨어요.",
      slots: [
        { room: "주어방", word: "My mom" },
        { room: "동사방", word: "sent" },
        { room: "목적어방", word: "me", tag: "사람" },
        { room: "목적어방", word: "a letter", tag: "것" }
      ],
      extras: ["a letter to me"],
      hint: "sent도 give처럼 사람 + 것 순서예요.",
      note: "to me를 따로 넣지 않아요. sent me a letter."
    },
    {
      id: "ks-s5-1", structureId: "s5", ko: "그 소식이 나를 행복하게 했어요.",
      slots: [
        { room: "주어방", word: "The news" },
        { room: "동사방", word: "made" },
        { room: "목적어방", word: "me" },
        { room: "보어방", word: "happy" }
      ],
      extras: ["happily"],
      hint: "목적어 me를 설명하는 보어는 형용사 happy예요.",
      note: "make + 목적어 + 형용사 = '~을 …하게 만들다'."
    },
    {
      id: "ks-s5-2", structureId: "s5", ko: "우리는 그를 우리 반장으로 뽑았어요.",
      slots: [
        { room: "주어방", word: "We" },
        { room: "동사방", word: "elected" },
        { room: "목적어방", word: "him" },
        { room: "보어방", word: "our class president" }
      ],
      extras: ["to be him"],
      hint: "elect는 '뽑다'. 뽑힌 사람의 역할이 보어로 와요.",
      note: "elect + 목적어 + 명사(역할). him은 목적격이에요."
    },
    {
      id: "ks-s5b-1", structureId: "s5b", ko: "엄마는 내가 방을 청소하게 했어요.",
      slots: [
        { room: "주어방", word: "My mom" },
        { room: "동사방", word: "made" },
        { room: "목적어방", word: "me" },
        { room: "보어방", word: "clean my room" }
      ],
      extras: ["to clean"],
      hint: "사역동사 make 뒤 목적격보어는 to 없는 동사원형이에요.",
      note: "made me clean (to clean ✕). 시키는 느낌은 to를 뺍니다."
    },
    {
      id: "ks-s5b-2", structureId: "s5b", ko: "나는 그가 노래 부르는 것을 들었어요.",
      slots: [
        { room: "주어방", word: "I" },
        { room: "동사방", word: "heard" },
        { room: "목적어방", word: "him" },
        { room: "보어방", word: "sing a song" }
      ],
      extras: ["to sing", "sang"],
      hint: "지각동사 hear 뒤에도 동사원형 sing을 써요.",
      note: "heard him sing (to sing·sang ✕). 처음부터 끝까지 들은 느낌이에요."
    },
    {
      id: "ks-toinf-1", structureId: "toinf", ko: "나는 집에 가고 싶어요.",
      slots: [
        { room: "주어방", word: "I" },
        { room: "동사방", word: "want" },
        { room: "목적어방", word: "to go home" }
      ],
      extras: ["to go to home"],
      hint: "home 앞에는 to를 붙이지 않아요. go home.",
      note: "want + to부정사. go home은 한 덩어리로 외워요."
    },
    {
      id: "ks-toinf-2", structureId: "toinf", ko: "그녀는 그 책을 읽기로 결정했어요.",
      slots: [
        { room: "주어방", word: "She" },
        { room: "동사방", word: "decided" },
        { room: "목적어방", word: "to read the book" }
      ],
      extras: ["reading"],
      hint: "decide는 to부정사를 데리고 가요.",
      note: "decided to read (reading ✕)."
    },
    {
      id: "ks-gerund-1", structureId: "gerund", ko: "나는 책 읽는 것을 즐겨요.",
      slots: [
        { room: "주어방", word: "I" },
        { room: "동사방", word: "enjoy" },
        { room: "목적어방", word: "reading books" }
      ],
      extras: ["to read books"],
      hint: "enjoy 뒤에는 동명사(~ing)만 와요.",
      note: "enjoy reading (to read ✕)."
    },
    {
      id: "ks-gerund-2", structureId: "gerund", ko: "그는 커피 마시는 것을 그만뒀어요.",
      slots: [
        { room: "주어방", word: "He" },
        { room: "동사방", word: "quit" },
        { room: "목적어방", word: "drinking coffee" }
      ],
      extras: ["to drink coffee"],
      hint: "quit도 동명사를 써요. quit drinking.",
      note: "quit + ~ing = '~을 끊다/그만두다'."
    },
    {
      id: "ks-prepo-1", structureId: "prepo", ko: "나는 음악에 관심이 많아요.",
      slots: [
        { room: "주어방", word: "I" },
        { room: "동사방", word: "am interested" },
        { room: "수식어방", word: "in music" }
      ],
      extras: ["on music", "at music"],
      hint: "interested의 짝꿍 전치사는 in이에요.",
      note: "be interested in — in을 on으로 바꾸면 틀려요."
    },
    {
      id: "ks-prepo-2", structureId: "prepo", ko: "그건 네 결정에 달려 있어요.",
      slots: [
        { room: "주어방", word: "It" },
        { room: "동사방", word: "depends" },
        { room: "수식어방", word: "on your decision" }
      ],
      extras: ["of your decision"],
      hint: "depend의 짝꿍은 on이에요.",
      note: "depend on = '~에 달려 있다'. of를 쓰지 않아요."
    },
    {
      id: "ks-vit-1", structureId: "vit", ko: "나는 어제 그 소식을 들었어요.",
      slots: [
        { room: "주어방", word: "I" },
        { room: "동사방", word: "heard" },
        { room: "목적어방", word: "the news" },
        { room: "수식어방", word: "yesterday" }
      ],
      extras: ["listened", "to the news"],
      hint: "hear는 목적어를 바로 받아요. listen은 listen to가 되어야 해요.",
      note: "heard the news ✓ / listened to the news ✓ — 섞으면 listened the news ✕."
    },
    {
      id: "ks-vit-2", structureId: "vit", ko: "우리는 그 역에 도착했어요.",
      slots: [
        { room: "주어방", word: "We" },
        { room: "동사방", word: "arrived" },
        { room: "수식어방", word: "at the station" }
      ],
      extras: ["to the station"],
      hint: "arrive의 짝꿍은 at(작은 장소)·in(도시·나라)이에요.",
      note: "arrived at the station ✓ / arrived to ✕."
    },
    {
      id: "ks-tofor-1", structureId: "tofor", ko: "그는 그 책을 나에게 주었어요.",
      slots: [
        { room: "주어방", word: "He" },
        { room: "동사방", word: "gave" },
        { room: "목적어방", word: "the book" },
        { room: "수식어방", word: "to me" }
      ],
      extras: ["for me"],
      hint: "give는 '주는' 동사라 to를 써요.",
      note: "gave the book to me ✓ (for me ✕)."
    },
    {
      id: "ks-tofor-2", structureId: "tofor", ko: "아빠가 나를 위해 자전거를 사 주셨어요.",
      slots: [
        { room: "주어방", word: "My dad" },
        { room: "동사방", word: "bought" },
        { room: "목적어방", word: "a bike" },
        { room: "수식어방", word: "for me" }
      ],
      extras: ["to me"],
      hint: "buy는 '대신 사 주는' 동사라 for를 써요.",
      note: "bought a bike for me ✓ (to me ✕)."
    },
    {
      id: "ks-passive-1", structureId: "passive", ko: "그 편지는 그가 썼어요.",
      slots: [
        { room: "주어방", word: "The letter" },
        { room: "동사방", word: "was written" },
        { room: "수식어방", word: "by him" }
      ],
      extras: ["wrote", "by he"],
      hint: "수동태는 was + 과거분사 written. by 뒤에는 목적격 him.",
      note: "was written by him ✓ / wrote by he ✕."
    },
    {
      id: "ks-passive-2", structureId: "passive", ko: "이 다리는 1990년에 지어졌어요.",
      slots: [
        { room: "주어방", word: "This bridge" },
        { room: "동사방", word: "was built" },
        { room: "수식어방", word: "in 1990" }
      ],
      extras: ["built", "was build"],
      hint: "build의 과거분사는 built예요.",
      note: "was built ✓ / was build ✕."
    }
  ];

  /* 2부 — 정석 영작 vs 원어민 의역 */
  var PAIRS = [
    {
      id: "kp-1", ko: "이거 얼마예요?", straight: "What is the price of this?",
      native: "How much is it?",
      why: "한국어 '가격'을 price로 옮기면 딱딱해요. 일상에서는 How much is it? 한마디면 끝나요."
    },
    {
      id: "kp-2", ko: "물 좀 주시겠어요?", straight: "Would you give me some water?",
      native: "Could I get some water?",
      why: "부탁은 Would you give ~보다 Could I get ~?이 더 부드럽게 들려요."
    },
    {
      id: "kp-3", ko: "저는 커피를 좋아해요.", straight: "I like coffee.",
      native: "I'm a coffee person.",
      why: "취향을 '사람'으로 표현하면 원어민처럼 자연스러워요."
    },
    {
      id: "kp-4", ko: "그거 완전 대박이었어.", straight: "It was a complete big hit.",
      native: "It was amazing!",
      why: "'대박'을 big hit으로 옮기면 어색해요. 감탄은 amazing · awesome."
    },
    {
      id: "kp-5", ko: "너무 피곤해 죽겠어.", straight: "I am tired to death.",
      native: "I'm exhausted.",
      why: "'죽겠다'를 to death로 옮기기보다 형용사 하나(exhausted)가 자연스러워요."
    },
    {
      id: "kp-6", ko: "시간 있어?", straight: "Do you have time?",
      native: "Got a minute?",
      why: "짧게 물을 때는 Got a minute?이 훨씬 편해요."
    },
    {
      id: "kp-7", ko: "다시 한 번 말해 줄래?", straight: "Would you say it again?",
      native: "Could you say that again?",
      why: "못 들었을 때 가장 무난한 표현은 Could you say that again?이에요."
    },
    {
      id: "kp-8", ko: "그 사람 어때?", straight: "How is that person?",
      native: "What's he like?",
      why: "성격·인상을 물을 때는 What's he like?예요. How is he?는 안부예요."
    },
    {
      id: "kp-9", ko: "저 지금 퇴근해요.", straight: "I get off work now.",
      native: "I'm heading home from work.",
      why: "지금 하는 일은 현재진행형으로, '퇴근길'은 heading home from work가 자연스러워요."
    },
    {
      id: "kp-10", ko: "모르겠어요.", straight: "I do not know.",
      native: "I have no idea.",
      why: "회화에서는 I have no idea.를 훨씬 자주 써요."
    },
    {
      id: "kp-11", ko: "천천히 말해 주세요.", straight: "Please speak slowly.",
      native: "Could you slow down?",
      why: "부탁에는 Could you ~?가 공손해요. slow down은 '속도를 늦추다'."
    },
    {
      id: "kp-12", ko: "밥 먹었어?", straight: "Did you eat a meal?",
      native: "Have you eaten?",
      why: "식사 여부는 Have you eaten?으로 가볍게 물어요."
    }
  ];

  function norm(s) {
    return String(s == null ? "" : s)
      .replace(/[’‘`]/g, "'")
      .replace(/[.!?]+$/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function structureById(id) {
    for (var i = 0; i < STRUCTURES.length; i++) if (STRUCTURES[i].id === id) return STRUCTURES[i];
    return null;
  }

  function byId(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
    return null;
  }

  function itemsOf(structureId) {
    return ITEMS.filter(function (it) { return it.structureId === structureId; });
  }

  function pairById(id) {
    for (var i = 0; i < PAIRS.length; i++) if (PAIRS[i].id === id) return PAIRS[i];
    return null;
  }

  /** 방 이름 목록 (주어방 → 동사방 → 목적어방 …) */
  function roomsOf(item) {
    return (item && item.slots ? item.slots : []).map(function (s) { return s.room; });
  }

  /** 정답 문장 */
  function answerOf(item) {
    if (!item) return "";
    return item.slots.map(function (s) { return s.word; }).join(" ") + ".";
  }

  /** 방에 넣을 단어 칩 (정답 단어 + 함정 단어를 섞어서) */
  function poolOf(item) {
    if (!item) return [];
    var chips = item.slots.map(function (s, i) { return { text: s.word, slot: i }; });
    (item.extras || []).forEach(function (w) { chips.push({ text: w, slot: -1 }); });
    return C ? C.shuffle(chips) : chips;
  }

  /** 배치 결과를 채점합니다. placed[i]는 i번 방에 놓인 단어(없으면 빈 문자열). */
  function check(item, placed) {
    if (!item) return { ok: false, wrong: [], answer: "" };
    var wrong = [];
    item.slots.forEach(function (s, i) {
      if (norm(placed && placed[i]) !== norm(s.word)) wrong.push(i);
    });
    return {
      ok: wrong.length === 0,
      wrong: wrong,
      answer: answerOf(item),
      filled: (placed || []).filter(function (x) { return !!x; }).length
    };
  }

  /** 틀린 문장을 간격 반복 복습 항목으로 만듭니다. */
  function sipItem(item) {
    if (!item) return null;
    var answer = answerOf(item);
    var others = [];
    ITEMS.forEach(function (it) {
      if (it.id === item.id) return;
      others.push(answerOf(it));
    });
    var bag = C ? C.shuffle(others) : others;
    var choices = bag.slice(0, 3).concat([answer]);
    if (C) choices = C.shuffle(choices);
    return {
      id: "kessam-" + item.id, lang: "en", source: "kessam", kind: "output",
      ask: "이 뜻에 맞는 영어 문장을 고르세요", prompt: item.ko,
      sub: (structureById(item.structureId) || {}).name || "케쌤 5형식",
      answer: answer, choices: choices, reading: "", note: item.note || "",
      speak: answer, unitNo: 0
    };
  }

  /** 구조별 진행 (완료 수 / 시도 수) */
  function progressOf(records) {
    var rec = records || {};
    return STRUCTURES.map(function (st) {
      var list = itemsOf(st.id);
      var done = 0;
      list.forEach(function (it) { if (rec[it.id] && rec[it.id].done) done += 1; });
      return { id: st.id, total: list.length, done: done };
    });
  }

  global.KING_KESSAM = {
    rooms: ROOMS,
    structures: STRUCTURES,
    items: ITEMS,
    pairs: PAIRS,
    structureById: structureById,
    byId: byId,
    itemsOf: itemsOf,
    pairById: pairById,
    roomsOf: roomsOf,
    answerOf: answerOf,
    poolOf: poolOf,
    check: check,
    sipItem: sipItem,
    progressOf: progressOf
  };
})(typeof window !== "undefined" ? window : this);
