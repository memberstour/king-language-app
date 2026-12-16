/* 킹링고 — v24 3초 스피드 입트기 (SpeakUp 드릴)
 * 한국어 한마디 → 3초 카운트다운 → 원어민 답 공개 + TTS → 바로 따라 말하기.
 * DOM에 의존하지 않습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  function clamp(n, lo, hi) {
    if (C && C.clamp) return C.clamp(n, lo, hi);
    return Math.max(lo, Math.min(hi, n));
  }

  var TAGS = [
    { id: "all", ko: "전체", emoji: "⚡" },
    { id: "daily", ko: "일상", emoji: "🏠" },
    { id: "reaction", ko: "반응", emoji: "😮" },
    { id: "time", ko: "시간·약속", emoji: "⏰" },
    { id: "food", ko: "식당·카페", emoji: "☕" },
    { id: "work", ko: "직장", emoji: "💼" },
    { id: "travel", ko: "여행", emoji: "✈️" },
    { id: "phone", ko: "전화·문자", emoji: "📱" },
    { id: "feeling", ko: "기분", emoji: "💬" }
  ];

  var SPEEDS = [
    { id: 2, ko: "2초", desc: "숨 막히게 빠르게" },
    { id: 3, ko: "3초", desc: "기본 스피드" },
    { id: 5, ko: "5초", desc: "조금 여유 있게" }
  ];

  var ITEMS = [
    /* --- 일상 --- */
    { id: "d01", tag: "daily", level: 1, ko: "나가 봐야 돼", en: "I've got to run.", alt: "I need to head out.", tip: "자리에서 일어날 때 'run'이 '뛰다'가 아니에요." },
    { id: "d02", tag: "daily", level: 1, ko: "잠깐만", en: "Just a second.", alt: "Hang on a sec.", tip: "전화·대화 어디에나 쓰는 만능 표현이에요." },
    { id: "d03", tag: "daily", level: 1, ko: "금방 갈게", en: "I'll be right there.", alt: "I'm on my way.", tip: "'right there'는 곧 도착한다는 뜻이에요." },
    { id: "d04", tag: "daily", level: 1, ko: "이따 봐", en: "See you later.", alt: "Catch you later.", tip: "친한 사이에서는 'Catch you later'를 써요." },
    { id: "d05", tag: "daily", level: 1, ko: "잘 자", en: "Sleep tight.", alt: "Good night!", tip: "'Sleep tight'는 가족·친구에게 잘 어울려요." },
    { id: "d06", tag: "daily", level: 1, ko: "배고파 죽겠어", en: "I'm starving.", alt: "I'm so hungry.", tip: "'starving'이 일상에서 훨씬 흔해요." },
    { id: "d07", tag: "daily", level: 1, ko: "화장실 어디야?", en: "Where's the restroom?", alt: "Where can I find the bathroom?", tip: "미국은 restroom, 영국은 toilet을 써요." },
    { id: "d08", tag: "daily", level: 1, ko: "얼마예요?", en: "How much is it?", alt: "How much does it cost?", tip: "시장에서는 'How much?'만으로도 통해요." },
    { id: "d09", tag: "daily", level: 1, ko: "그거 뭐야?", en: "What's that?", alt: "What is that thing?", tip: "짧게 던지는 말이라 'What's that?'가 자연스러워요." },
    { id: "d10", tag: "daily", level: 1, ko: "도와줄까?", en: "Need a hand?", alt: "Want me to help?", tip: "'a hand'는 도움이라는 뜻이에요." },

    /* --- 반응 --- */
    { id: "r01", tag: "reaction", level: 1, ko: "진짜?", en: "Are you serious?", alt: "Really?", tip: "놀랐을 때는 'Are you serious?'가 더 생생해요." },
    { id: "r02", tag: "reaction", level: 1, ko: "말도 안 돼", en: "No way.", alt: "That's unbelievable.", tip: "'No way'는 좋은 소식에도 나쁜 소식에도 써요." },
    { id: "r03", tag: "reaction", level: 1, ko: "대박", en: "That's awesome.", alt: "That's amazing!", tip: "좋은 일에 쓰는 감탄이에요." },
    { id: "r04", tag: "reaction", level: 2, ko: "그럴 만해", en: "Fair enough.", alt: "That makes sense.", tip: "상대의 판단을 인정할 때 딱이에요." },
    { id: "r05", tag: "reaction", level: 2, ko: "이해돼", en: "I get it.", alt: "I see what you mean.", tip: "'I get it'은 짧고 편한 말이에요." },
    { id: "r06", tag: "reaction", level: 2, ko: "몰랐어", en: "I had no idea.", alt: "I didn't know that.", tip: "'I had no idea'가 더 놀란 느낌을 담아요." },
    { id: "r07", tag: "reaction", level: 1, ko: "당연하지", en: "Of course.", alt: "Absolutely.", tip: "강하게 맞장구칠 때는 'Absolutely'." },
    { id: "r08", tag: "reaction", level: 2, ko: "상관없어", en: "I don't mind.", alt: "Either way works for me.", tip: "선택을 맡길 때 'Either way works for me'." },
    { id: "r09", tag: "reaction", level: 2, ko: "좋은 생각이야", en: "Good call.", alt: "That's a great idea.", tip: "'Good call'은 결정을 칭찬하는 말이에요." },
    { id: "r10", tag: "reaction", level: 2, ko: "미안, 못 들었어", en: "Sorry, I didn't catch that.", alt: "Could you say that again?", tip: "'catch'는 알아듣는다는 뜻이에요." },

    /* --- 시간·약속 --- */
    { id: "t01", tag: "time", level: 1, ko: "몇 시에 만날까?", en: "What time should we meet?", alt: "When works for you?", tip: "'When works for you?'가 더 부드러워요." },
    { id: "t02", tag: "time", level: 2, ko: "나 늦을 것 같아", en: "I'm running late.", alt: "I might be a bit late.", tip: "가는 중에 늦으면 'running late'." },
    { id: "t03", tag: "time", level: 1, ko: "금요일 어때?", en: "How about Friday?", alt: "Does Friday work?", tip: "일정을 물을 때 'Does Friday work?'를 써요." },
    { id: "t04", tag: "time", level: 2, ko: "다음에 하자", en: "Let's do it another time.", alt: "Rain check?", tip: "'Rain check'은 다음으로 미루자는 가벼운 말이에요." },
    { id: "t05", tag: "time", level: 1, ko: "시간 있어?", en: "Do you have a minute?", alt: "Got a sec?", tip: "짧은 대화를 청할 때 이렇게 물어요." },
    { id: "t06", tag: "time", level: 1, ko: "바로 갈게", en: "I'll be right over.", alt: "I'm coming now.", tip: "'right over'는 상대 쪽으로 간다는 뜻이에요." },
    { id: "t07", tag: "time", level: 2, ko: "내일까지 될까?", en: "Can you get it done by tomorrow?", alt: "Is tomorrow doable?", tip: "'doable'은 해낼 수 있다는 뜻이에요." },
    { id: "t08", tag: "time", level: 2, ko: "약속 잡았어", en: "I've got plans.", alt: "I'm already booked.", tip: "'I've got plans'가 자연스러운 거절이에요." },

    /* --- 식당·카페 --- */
    { id: "f01", tag: "food", level: 1, ko: "메뉴 좀 주세요", en: "Could I see the menu?", alt: "Can I get a menu?", tip: "부탁은 'Could I~'가 정중해요." },
    { id: "f02", tag: "food", level: 1, ko: "이거 추천해 줘", en: "What do you recommend?", alt: "What's good here?", tip: "카페에서는 'What's good here?'가 편해요." },
    { id: "f03", tag: "food", level: 2, ko: "덜 맵게 해 주세요", en: "Could you make it less spicy?", alt: "Not too spicy, please.", tip: "'less spicy'가 정확한 부탁이에요." },
    { id: "f04", tag: "food", level: 2, ko: "포장해 주세요", en: "Could I get this to go?", alt: "Takeout, please.", tip: "미국은 'to go', 영국은 'takeaway'." },
    { id: "f05", tag: "food", level: 2, ko: "계산서 주세요", en: "Could I get the check?", alt: "Can we pay, please?", tip: "미국은 check, 영국은 bill." },
    { id: "f06", tag: "food", level: 1, ko: "물 좀 주세요", en: "Could I have some water?", alt: "Water, please.", tip: "식당에서는 'Could I have~'로 시작해요." },
    { id: "f07", tag: "food", level: 1, ko: "배불러", en: "I'm stuffed.", alt: "I'm full.", tip: "'stuffed'가 식사 자리에서 흔해요." },
    { id: "f08", tag: "food", level: 1, ko: "맛있어", en: "This is delicious.", alt: "This is amazing.", tip: "한 끼에 감탄할 때 'amazing'도 좋아요." },

    /* --- 직장 --- */
    { id: "w01", tag: "work", level: 1, ko: "회의 몇 시예요?", en: "What time's the meeting?", alt: "When's the meeting again?", tip: "이미 정해진 걸 다시 물을 때 'again'을 붙여요." },
    { id: "w02", tag: "work", level: 2, ko: "확인해 볼게요", en: "Let me double-check.", alt: "I'll look into it.", tip: "'look into it'은 조사해 보겠다는 말이에요." },
    { id: "w03", tag: "work", level: 2, ko: "제가 할게요", en: "I'll take care of it.", alt: "I'm on it.", tip: "'I'm on it'은 바로 시작한다는 뜻이에요." },
    { id: "w04", tag: "work", level: 1, ko: "마감이 언제인가요?", en: "When's the deadline?", alt: "What's the due date?", tip: "'due date'도 같은 뜻이에요." },
    { id: "w05", tag: "work", level: 2, ko: "메일로 보내 주세요", en: "Could you send it by email?", alt: "Could you email it to me?", tip: "둘 다 자연스러워요." },
    { id: "w06", tag: "work", level: 2, ko: "잠깐 상의할 수 있을까요?", en: "Can we talk for a second?", alt: "Do you have a quick minute?", tip: "짧게 이야기하자는 뜻이에요." },
    { id: "w07", tag: "work", level: 3, ko: "일정이 꼬였어요", en: "My schedule's a mess.", alt: "Things got backed up.", tip: "'backed up'은 일이 밀렸다는 뜻이에요." },
    { id: "w08", tag: "work", level: 1, ko: "퇴근할게요", en: "I'm heading out.", alt: "I'm calling it a day.", tip: "'call it a day'는 오늘은 여기까지라는 말이에요." },

    /* --- 여행 --- */
    { id: "v01", tag: "travel", level: 2, ko: "공항까지 얼마나 걸려?", en: "How long does it take to the airport?", alt: "How far is the airport?", tip: "시간을 물으면 'how long'이에요." },
    { id: "v02", tag: "travel", level: 2, ko: "짐 맡길 수 있어?", en: "Can I leave my bag here?", alt: "Do you have luggage storage?", tip: "호텔·카페에서 자주 물어요." },
    { id: "v03", tag: "travel", level: 2, ko: "이 근처에 맛집 있어?", en: "Any good places to eat around here?", alt: "Where's a good local spot?", tip: "'local spot'은 현지인 가게라는 뜻이에요." },
    { id: "v04", tag: "travel", level: 1, ko: "길 잃었어", en: "I'm lost.", alt: "I think I took a wrong turn.", tip: "'wrong turn'은 길을 잘못 들었다는 말이에요." },
    { id: "v05", tag: "travel", level: 2, ko: "사진 찍어 줄 수 있어?", en: "Could you take a picture for me?", alt: "Would you mind taking our photo?", tip: "'Would you mind~'가 더 정중해요." },
    { id: "v06", tag: "travel", level: 2, ko: "예약했어요", en: "I have a reservation.", alt: "It's booked under Kim.", tip: "예약자 이름을 말할 때 'under'를 써요." },
    { id: "v07", tag: "travel", level: 2, ko: "한 번 더 말해 주세요", en: "Could you say that again?", alt: "Sorry, one more time?", tip: "천천히 부탁할 땐 'a little slower, please'." },

    /* --- 전화·문자 --- */
    { id: "p01", tag: "phone", level: 2, ko: "지금 통화 괜찮아?", en: "Is now a good time to talk?", alt: "Are you free to talk?", tip: "전화 시작에 딱 맞는 표현이에요." },
    { id: "p02", tag: "phone", level: 2, ko: "나중에 다시 걸게", en: "I'll call you back.", alt: "Let me call you later.", tip: "'call back'이 정확해요." },
    { id: "p03", tag: "phone", level: 1, ko: "문자로 보내 줄래?", en: "Can you text me?", alt: "Send me a text.", tip: "'text'는 동사로도 써요." },
    { id: "p04", tag: "phone", level: 1, ko: "받았어", en: "Got it.", alt: "I got your message.", tip: "메시지를 확인했다는 짧은 답이에요." },
    { id: "p05", tag: "phone", level: 2, ko: "연락할게", en: "I'll be in touch.", alt: "I'll get back to you.", tip: "업무 메일에서 자주 쓰는 맺음말이에요." },

    /* --- 기분 --- */
    { id: "e01", tag: "feeling", level: 1, ko: "좀 피곤해", en: "I'm a bit worn out.", alt: "I'm pretty tired.", tip: "'worn out'은 기운이 빠진 느낌이에요." },
    { id: "e02", tag: "feeling", level: 1, ko: "신나", en: "I'm pumped.", alt: "I'm excited!", tip: "'pumped'는 기대에 부푼 느낌이에요." },
    { id: "e03", tag: "feeling", level: 2, ko: "긴장돼", en: "I'm nervous.", alt: "I've got butterflies.", tip: "'butterflies'는 배가 간질간질한 긴장이에요." },
    { id: "e04", tag: "feeling", level: 1, ko: "다행이다", en: "That's a relief.", alt: "Thank goodness.", tip: "안도할 때 짧게 던지는 말이에요." }
  ];

  function tagById(id) {
    for (var i = 0; i < TAGS.length; i++) if (TAGS[i].id === id) return TAGS[i];
    return TAGS[0];
  }

  function itemById(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
    return null;
  }

  function itemsByTag(tag) {
    if (!tag || tag === "all") return ITEMS.slice();
    return ITEMS.filter(function (it) { return it.tag === tag; });
  }

  /** 태그·개수로 드릴 큐를 만듭니다. 최근에 틀린 표현을 앞에 둡니다. */
  function buildDeck(opts) {
    var o = opts || {};
    var pool = itemsByTag(o.tag);
    var wrong = o.wrong || {};
    var bag = pool.slice();
    // 섞기 (Fisher-Yates) — 같은 순서가 반복되지 않게
    for (var i = bag.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = bag[i]; bag[i] = bag[j]; bag[j] = t;
    }
    bag.sort(function (a, b) {
      var wa = wrong[a.id] ? 1 : 0;
      var wb = wrong[b.id] ? 1 : 0;
      return wb - wa;
    });
    var n = Math.max(1, Math.min(pool.length, Number(o.count) || 10));
    return bag.slice(0, n);
  }

  /** 3-2-1 카운트다운 단계 */
  function countdown(speed) {
    var s = Math.max(2, Math.min(5, Number(speed) || 3));
    var steps = [];
    for (var i = s; i >= 1; i--) steps.push(i);
    return steps;
  }

  /** 따라 말하기 채점 — 마이크가 없으면 '따라 말했어요' 체크로 대신합니다. */
  function grade(item, said) {
    var text = String(said || "").trim();
    if (!item) return { ok: false, ratio: 0 };
    if (!text) return { ok: true, ratio: null, self: true };
    var ratio = 0;
    if (C && C.similarity) ratio = C.similarity(item.en, text, "en");
    return { ok: ratio >= 0.72, ratio: ratio, self: false };
  }

  /** 드릴 결과 요약 */
  function summary(results) {
    var list = results || [];
    var good = list.filter(function (r) { return r.ok && !r.skipped; }).length;
    var again = list.filter(function (r) { return r.again; }).length;
    var skipped = list.filter(function (r) { return r.skipped; }).length;
    var total = list.length;
    var hit = total ? Math.round((good / total) * 100) : 0;
    var title = hit >= 90 ? "입이 트였어요! 🎉" : hit >= 70 ? "좋아요, 거의 다 왔어요" : hit >= 40 ? "한 번 더 돌려 볼까요?" : "천천히, 다시 시작해요";
    return { total: total, good: good, again: again, skipped: skipped, hit: hit, title: title };
  }

  global.KING_SPEAKUP = {
    TAGS: TAGS,
    SPEEDS: SPEEDS,
    ITEMS: ITEMS,
    tagById: tagById,
    itemById: itemById,
    itemsByTag: itemsByTag,
    buildDeck: buildDeck,
    countdown: countdown,
    grade: grade,
    summary: summary,
    clamp: clamp
  };
})(typeof window !== "undefined" ? window : this);
