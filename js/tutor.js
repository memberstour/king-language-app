/* 킹링고 — 베더스피크(BetterSpeak)식 3인 AI 튜터 프리토크
 * Clara·Jade·Beak 세 아바타와 자유 주제로 말하고, 매 턴 발음·문법·유창성 3점수와
 * 「더 자연스러운 표현(Better Way to Say)」을 받습니다. DOM에 의존하지 않습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  var TUTORS = [
    {
      id: "clara", name: "Clara", ko: "클라라", emoji: "🧑‍💼", initial: "C",
      role: "비즈니스·문법 코치", tone: "calm", rate: 0.92,
      desc: "차분하고 꼼꼼해요. 문장을 끝까지 말하면 문법까지 짚어 줘요.",
      greet: { en: "Good to see you. Let's practice with clear, complete sentences.", ko: "반가워요. 또렷하고 완전한 문장으로 연습해 봐요." },
      bye: { en: "Well done. Your sentences were clear today. See you next time.", ko: "잘했어요. 오늘 문장이 또렷했어요. 다음에 또 봐요." },
      praise: ["Good. That's a clear sentence.", "Nicely done. I could follow you easily.", "That's well organized. Keep going."],
      nudge: ["Almost. Let me show you a more precise way to say it."],
      tip: "완전한 문장으로 말하는 연습을 해요."
    },
    {
      id: "jade", name: "Jade", ko: "제이드", emoji: "👩‍🦰", initial: "J",
      role: "일상 친구", tone: "bright", rate: 1,
      desc: "밝고 활기차요. 친구와 수다 떨듯 편하게 말해요.",
      greet: { en: "Hey! So good to see you. What's up today?", ko: "안녕! 만나서 반가워. 오늘 뭐 해?" },
      bye: { en: "This was fun! Let's chat again soon. Bye!", ko: "재밌었어! 또 수다 떨자. 안녕!" },
      praise: ["Oh nice! That sounds so fun.", "Love that! Tell me more.", "Haha, I get it!"],
      nudge: ["So close! Here's how a friend would say it."],
      tip: "친구와 수다처럼 편하게 말해요."
    },
    {
      id: "beak", name: "Beak", ko: "비크", emoji: "🦜", initial: "B",
      role: "초보자 친구", tone: "cute", rate: 0.85,
      desc: "귀여운 앵무새예요. 짧고 쉬운 말로 천천히 도와줘요.",
      greet: { en: "Hi hi! Beak here. Let's talk with easy words. Tweet!", ko: "안녕안녕! 나는 앵무새 비크야. 쉬운 말로 이야기하자! 짹짹!" },
      bye: { en: "Good job today! Beak is happy. Tweet tweet!", ko: "오늘 잘했어! 비크는 기뻐. 짹짹!" },
      praise: ["Good job! Beak understood you.", "Tweet tweet! Nice and easy.", "You did it! Beak is proud."],
      nudge: ["Almost! Try this easy sentence. Tweet!"],
      tip: "짧아도 괜찮아요. 쉬운 말부터 말해요."
    }
  ];

  var TOPICS = [
    {
      id: "today", emoji: "🌙", title: "오늘 하루", ko: "오늘 있었던 일",
      turns: [
        {
          q: "How was your day today?", ko: "오늘 하루 어땠어요?",
          chips: ["It was okay.", "It was a busy day.", "It was great, thanks. I finished a lot of work."],
          better: { en: "It was a pretty full day, but I got a lot done.", ko: "꽤 바빴지만 많은 걸 끝냈어요.", why: "busy보다 a full day, got a lot done이 더 자연스러워요." },
          follow: { en: "I see. What was the best part of your day?", ko: "그렇군요. 오늘 가장 좋았던 건 뭐예요?" }
        },
        {
          q: "What was the best part of your day?", ko: "오늘 가장 좋았던 건 뭐예요?",
          chips: ["Lunch with my coworker.", "I finished my work early.", "I had a nice walk after dinner."],
          better: { en: "The best part was a short walk after dinner. It helped me relax.", ko: "저녁 식사 후 산책이 가장 좋았어요. 마음이 편해졌거든요.", why: "The best part was ~로 시작하면 질문에 딱 맞는 답이 돼요." },
          follow: { en: "That sounds nice. What do you usually do in the evening?", ko: "좋네요. 저녁에는 보통 뭐 해요?" }
        },
        {
          q: "What do you usually do in the evening?", ko: "저녁에는 보통 뭐 해요?",
          chips: ["I watch TV.", "I study English every evening.", "I usually study English and go to bed early."],
          better: { en: "I usually study English for about thirty minutes, then go to bed early.", ko: "보통 30분 정도 영어를 공부하고 일찍 자요.", why: "얼마나 하는지(for about thirty minutes)를 넣으면 대화가 풍성해져요." },
          follow: { en: "That's a good habit. Let's talk again tomorrow.", ko: "좋은 습관이에요. 내일 또 이야기해요." }
        }
      ]
    },
    {
      id: "daily", emoji: "🗓", title: "주말·일상", ko: "주말 계획과 일상",
      turns: [
        {
          q: "What are you doing this weekend?", ko: "이번 주말에 뭐 해요?",
          chips: ["I'm staying home.", "I'm going to meet my friends.", "I'm going to visit my parents and relax at home."],
          better: { en: "I'm planning to visit my parents and take it easy at home.", ko: "부모님을 찾아뵙고 집에서 푹 쉴 계획이에요.", why: "be planning to는 정해 둔 계획을 부드럽게 말해요." },
          follow: { en: "Sounds lovely. Do you see your parents often?", ko: "좋겠네요. 부모님을 자주 만나요?" }
        },
        {
          q: "Do you see your parents often?", ko: "부모님을 자주 만나요?",
          chips: ["Not really.", "About once a month.", "I try to see them once or twice a month."],
          better: { en: "I try to see them once or twice a month.", ko: "한 달에 한두 번은 보려고 해요.", why: "try to ~는 '하려고 노력한다'는 뜻으로 자주 써요." },
          follow: { en: "Family time is important. What do you usually eat together?", ko: "가족과의 시간은 소중하죠. 같이 뭐 먹어요?" }
        },
        {
          q: "What do you usually eat together?", ko: "같이 뭐 먹어요?",
          chips: ["We eat Korean food.", "We usually have soup and rice.", "We usually have home-cooked Korean food, like stew and rice."],
          better: { en: "We usually have home-cooked Korean food, like stew and rice.", ko: "보통 찌개랑 밥 같은 집밥을 먹어요.", why: "like ~로 예를 들면 문장이 살아나요." },
          follow: { en: "That sounds delicious. Enjoy your weekend!", ko: "맛있겠네요. 주말 잘 보내요!" }
        }
      ]
    },
    {
      id: "travel", emoji: "✈️", title: "여행", ko: "가고 싶은 여행",
      turns: [
        {
          q: "Where do you want to travel next?", ko: "다음에 어디로 여행 가고 싶어요?",
          chips: ["I want to go to Jeju.", "I'd like to visit Japan.", "I'd love to visit Japan next spring."],
          better: { en: "I'd love to visit Japan next spring.", ko: "내년 봄에 일본에 가 보고 싶어요.", why: "I'd love to는 I want to보다 더 자연스럽고 공손해요." },
          follow: { en: "Nice choice. What would you like to do there?", ko: "좋은 선택이에요. 거기서 뭐 하고 싶어요?" }
        },
        {
          q: "What would you like to do there?", ko: "거기서 뭐 하고 싶어요?",
          chips: ["I want to eat food.", "I'd like to see the old temples.", "I'd like to try local food and see the old temples."],
          better: { en: "I'd like to try local food and see the old temples.", ko: "현지 음식을 먹어 보고 오래된 사찰도 보고 싶어요.", why: "try local food는 여행에서 가장 많이 쓰는 표현이에요." },
          follow: { en: "Great plan. Who would you go with?", ko: "좋은 계획이에요. 누구와 함께 가요?" }
        },
        {
          q: "Who would you go with?", ko: "누구와 함께 가요?",
          chips: ["With my family.", "I'd go with my wife.", "I'd go with my family. We love traveling together."],
          better: { en: "I'd go with my family — we love traveling together.", ko: "가족과 함께 갈 거예요. 우리는 같이 여행 다니는 걸 좋아해요.", why: "이유를 덧붙이면 대화가 이어져요." },
          follow: { en: "That sounds like a great trip. I hope you go soon.", ko: "멋진 여행이 되겠네요. 곧 가길 바라요." }
        }
      ]
    },
    {
      id: "food", emoji: "🍚", title: "음식", ko: "좋아하는 음식",
      turns: [
        {
          q: "What's your favorite food?", ko: "가장 좋아하는 음식이 뭐예요?",
          chips: ["Kimchi stew.", "I like Korean food.", "My favorite is kimchi stew — it's spicy and warm."],
          better: { en: "My favorite is kimchi stew. It's spicy and warm.", ko: "김치찌개를 가장 좋아해요. 맵고 따뜻하거든요.", why: "좋아하는 이유를 한 문장 더 붙여 보세요." },
          follow: { en: "Yum! Can you cook it?", ko: "맛있겠다! 직접 만들 수 있어요?" }
        },
        {
          q: "Can you cook it?", ko: "직접 만들 수 있어요?",
          chips: ["No, I can't.", "A little.", "I can cook simple dishes, but kimchi stew is hard for me."],
          better: { en: "I can cook simple dishes, but kimchi stew is still hard for me.", ko: "간단한 요리는 하는데 김치찌개는 아직 어려워요.", why: "but으로 대조를 넣으면 훨씬 자연스러워요." },
          follow: { en: "That's okay. Where do you usually eat?", ko: "괜찮아요. 보통 어디서 먹어요?" }
        },
        {
          q: "Where do you usually eat?", ko: "보통 어디서 먹어요?",
          chips: ["At home.", "I usually eat at home.", "I usually eat at home, but I go out on weekends."],
          better: { en: "I usually eat at home, but I eat out on weekends.", ko: "보통 집에서 먹지만 주말에는 외식해요.", why: "eat out은 '외식하다'라는 뜻이에요." },
          follow: { en: "Nice balance! Let's talk about food again.", ko: "좋은 균형이에요! 음식 이야기 다음에 또 해요." }
        }
      ]
    },
    {
      id: "hobby", emoji: "🎸", title: "취미", ko: "취미 생활",
      turns: [
        {
          q: "What do you do in your free time?", ko: "시간 날 때 뭐 해요?",
          chips: ["I watch videos.", "I like listening to music.", "I usually listen to music or practice the guitar."],
          better: { en: "I usually listen to music or practice the guitar.", ko: "보통 음악을 듣거나 기타를 연습해요.", why: "or로 두 가지를 이어 말하면 자연스러워요." },
          follow: { en: "The guitar! How long have you played?", ko: "기타요! 얼마나 쳤어요?" }
        },
        {
          q: "How long have you played?", ko: "얼마나 쳤어요?",
          chips: ["One year.", "For about a year.", "I've played for about a year, but I'm still a beginner."],
          better: { en: "I've played for about a year, but I'm still a beginner.", ko: "1년 정도 쳤는데 아직 초보예요.", why: "현재완료 have played는 '지금까지 해 왔다'는 뜻이에요." },
          follow: { en: "That's a good start. What do you want to learn next?", ko: "좋은 시작이에요. 다음에 뭘 배우고 싶어요?" }
        },
        {
          q: "What do you want to learn next?", ko: "다음에 뭘 배우고 싶어요?",
          chips: ["A new song.", "I want to learn a new song.", "I'd like to learn a new song and play it for my family."],
          better: { en: "I'd like to learn a new song and play it for my family.", ko: "새 노래를 배워서 가족에게 들려주고 싶어요.", why: "for my family처럼 대상을 넣으면 문장이 구체적이 돼요." },
          follow: { en: "I'd love to hear it someday. Bye for now!", ko: "언젠가 꼭 듣고 싶어요. 그럼 이만!" }
        }
      ]
    }
  ];

  function tutorById(id) {
    for (var i = 0; i < TUTORS.length; i++) if (TUTORS[i].id === id) return TUTORS[i];
    return null;
  }

  function topicById(id) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i];
    return null;
  }

  function turnOf(topicId, index) {
    var t = topicById(topicId);
    if (!t) return null;
    return t.turns[index] || null;
  }

  /** 튜터 말투로 짧은 반응을 고릅니다. (같은 말이 반복되지 않게 turn 번호로 돌립니다) */
  function reaction(tutor, turnIndex, kind) {
    var t = tutor || TUTORS[0];
    var pool = kind === "nudge" ? (t.nudge || []) : (t.praise || []);
    if (!pool.length) return "";
    return pool[(Number(turnIndex) || 0) % pool.length];
  }

  var GRAMMAR_RULES = [
    { re: /\b(he|she|it)\s+(go|want|need|like|have|do|watch|study|play)\b/i, msg: "he·she·it 뒤 동사에 -s를 붙여요.", pen: 12 },
    { re: /\bI\s+(goes|wants|needs|likes|has|does)\b/i, msg: "I 뒤에는 동사원형을 써요.", pen: 12 },
    { re: /\b(didn't|don't|doesn't)\s+(\w+ed|went|saw|ate|took|made)\b/i, msg: "didn't·don't 뒤에는 동사원형이 와요.", pen: 12 },
    { re: /\bI'?m\s+agree\b/i, msg: "agree는 동사예요. I agree로 써요.", pen: 10 },
    { re: /\bvery\s+(like|love|want|enjoy)\b/i, msg: "very는 동사를 꾸미지 못해요. really를 써요.", pen: 8 },
    { re: /\bgo\s+to\s+(home|there)\b/i, msg: "home·there 앞에는 to를 쓰지 않아요.", pen: 8 },
    { re: /\bmany\s+(money|time|water|homework)\b/i, msg: "셀 수 없는 명사에는 much를 써요.", pen: 8 },
    { re: /\bpeoples\b/i, msg: "people은 이미 복수예요.", pen: 8 },
    { re: /\bmore\s+better\b/i, msg: "better는 이미 비교급이에요.", pen: 8 }
  ];

  function words(s) {
    return String(s || "").trim().split(/\s+/).filter(function (w) { return w.length > 0; });
  }

  /**
   * 프리토크 한 턴을 발음·문법·유창성으로 나눠 채점합니다.
   * 마이크로 말해 들린 말(transcript)이 있으면 기준 문장과 비교하고,
   * 없으면 추천 답변이나 직접 쓴 문장을 바탕으로 자기 점검 값으로 계산합니다.
   */
  function scoreTurn(input) {
    var d = input || {};
    var text = String(d.text || "").trim();
    var transcript = String(d.transcript || "").trim();
    var model = String(d.model || "");
    var mic = !!d.mic;
    var seconds = Math.max(0, Number(d.seconds) || 0);
    var spoken = transcript || text;
    var notes = [];

    var pron = 60;
    if (transcript) {
      pron = Math.round(C ? C.clamp(C.similarity(model || text, transcript) * 100, 0, 100) : 70);
      if (pron < 60) notes.push({ kind: "pron", text: "들린 말과 기준 문장이 조금 달라요. 천천히 한 번 더 말해 보세요." });
    } else if (mic && seconds > 0) {
      pron = 66;
    } else if (text === model) {
      pron = 92;
    } else if (text) {
      pron = Math.round(C ? C.clamp(78 + C.similarity(model || text, text) * 14, 0, 100) : 84);
    }

    var grammar = 100;
    var low = " " + spoken.toLowerCase() + " ";
    GRAMMAR_RULES.forEach(function (r) {
      if (r.re.test(spoken)) {
        grammar -= r.pen;
        notes.push({ kind: "grammar", text: r.msg });
      }
    });
    var n = words(spoken).length;
    if (n < 3) {
      grammar -= 10;
      notes.push({ kind: "grammar", text: "세 단어 이상으로 조금 더 길게 말해 보세요." });
    }
    if (!text) {
      grammar = Math.min(grammar, 40);
      notes.push({ kind: "grammar", text: "먼저 영어로 한 문장 말하거나 추천 답변을 골라요." });
    }
    grammar = Math.round(C.clamp(grammar, 0, 100));

    var fluency = 55;
    if (mic && seconds > 0) {
      var want = Math.max(2, n / 2.2 + 0.6);
      var ratio = seconds / want;
      fluency = Math.round(C.clamp(100 - Math.abs(1 - ratio) * 55, 40, 100));
      if (ratio < 0.6) notes.push({ kind: "fluency", text: "조금 짧았어요. 한 문장을 끝까지 이어 말해 보세요." });
    } else {
      fluency = Math.round(C.clamp(52 + Math.min(n, 12) * 3.1, 45, 95));
    }

    var total = Math.round((pron + grammar + fluency) / 3);
    var better = d.better || null;
    var way = null;
    if (better && text && text !== better.en) {
      way = {
        mine: text,
        better: better.en,
        ko: better.ko || "",
        why: better.why || "",
        sameEnough: C ? C.similarity(text, better.en) >= 0.82 : false
      };
      if (way.sameEnough) {
        notes.push({ kind: "good", text: "이미 자연스러운 문장이에요. 아래 표현도 한 번 소리 내어 읽어 보세요." });
      }
    }
    return {
      pron: pron, grammar: grammar, fluency: fluency, total: total,
      text: text, transcript: transcript, mic: mic, seconds: seconds,
      notes: notes, way: way,
      labels: [
        { key: "pron", label: "발음", score: pron, desc: "들린 말이 또렷했는지" },
        { key: "grammar", label: "문법", score: grammar, desc: "문장이 바른지" },
        { key: "fluency", label: "유창성", score: fluency, desc: "끊기지 않고 이어졌는지" }
      ]
    };
  }

  /** 추천 답변·더 자연스러운 표현을 복습 큐 문항으로 만듭니다. */
  function sipItem(tutor, topic, turnIndex, turn) {
    if (!turn) return null;
    var others = [];
    TOPICS.forEach(function (t) {
      t.turns.forEach(function (x) {
        if (x.better.en !== turn.better.en) others.push(x.better.en);
      });
    });
    var idx = (Number(turnIndex) || 0) + (tutor ? tutor.id.length : 0);
    var choices = [others[idx % others.length], others[(idx + 5) % others.length], turn.better.en]
      .filter(function (x, i, arr) { return x && arr.indexOf(x) === i; });
    if (C && choices.length > 2) choices = C.shuffle(choices);
    return {
      id: "tutor-" + (topic ? topic.id : "talk") + "-" + turnIndex, lang: "en", source: "tutor", kind: "tutor",
      ask: "이 뜻에 더 자연스러운 영어 문장을 고르세요",
      prompt: turn.better.ko || turn.ko, sub: (tutor ? tutor.ko + " 튜터" : "프리토크"),
      answer: turn.better.en, choices: choices, reading: "", note: turn.better.why,
      speak: turn.better.en, unitNo: 0
    };
  }

  global.KING_TUTOR = {
    tutors: TUTORS,
    topics: TOPICS,
    tutorById: tutorById,
    topicById: topicById,
    turnOf: turnOf,
    reaction: reaction,
    scoreTurn: scoreTurn,
    sipItem: sipItem
  };
})(typeof window !== "undefined" ? window : this);
