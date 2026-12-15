/* 킹링고 — 잉글리시에그식 🥚 에그 스토리 · 드라마 파닉스 · 그림 단어
 * ① 터치 스토리북 + 리듬 챈트: 생활 장면 스토리 7편, 문장 카드를 콕 누르면 원어민 TTS + 한국어 뜻.
 * ② 스토리텔링 확장 질문 「나라면?」: 단어 칩을 바꿔 말하기(아빠 → 엄마, 우유 → 주스), 열린 질문.
 * ③ 드라마 파닉스: 최소대립쌍 4세트(/æ/·/eɪ/, /θ/·/s/, /p/·/f/, /r/·/l/)의 소리 쪼개기 미니 대화.
 * ④ 그림 단어 Q&A: 그림을 보고 "What is this?" → "It's a ..." 로 답하기.
 * DOM에 의존하지 않아 그대로 시험할 수 있습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;

  /* ---------- ① 터치 스토리북 ---------- */

  var STORIES = [
    {
      id: "wakeup", no: 1, emoji: "🌅", title: "일어나서 아침", titleEn: "Wake Up & Morning",
      sub: "엄마와 주고받는 아침 인사·세수·아침밥", bpm: 100,
      lines: [
        { who: "Mom", emoji: "👩", en: "Good morning, sweetie. Time to wake up!", ko: "좋은 아침이야. 일어날 시간이야!" },
        { who: "Me", emoji: "🧒", en: "Five more minutes, Mom. I'm still sleepy.", ko: "5분만 더요, 엄마. 아직 졸려요." },
        { who: "Mom", emoji: "👩", en: "Okay, but brush your teeth first.", ko: "그래, 그런데 먼저 이를 닦아." },
        { who: "Me", emoji: "🧒", en: "Can I have eggs and milk for breakfast?", ko: "아침으로 달걀이랑 우유 먹어도 돼요?" },
        { who: "Mom", emoji: "👩", en: "Sure. Wash your face and come to the table.", ko: "그럼. 세수하고 식탁으로 와." }
      ],
      expand: [
        {
          id: "wakeup-swap1", kind: "swap",
          ask: "Say good morning to Dad and ask for juice.",
          askKo: "아빠에게 아침 인사를 하고 주스를 달라고 해 보세요.",
          base: "Good morning, Mom! I want some milk.",
          swaps: [
            { from: "Mom", to: "Dad", label: "엄마 → 아빠" },
            { from: "milk", to: "juice", label: "우유 → 주스" }
          ]
        },
        {
          id: "wakeup-why1", kind: "why",
          ask: "Why did Mom say \u201cbrush your teeth first\u201d?",
          askKo: "엄마는 왜 \u201c먼저 이를 닦아\u201d라고 했을까요?",
          options: [
            { en: "Because I should clean my teeth before I eat.", ko: "먹기 전에 이를 닦아야 해서", good: true },
            { en: "Because my toothbrush is new.", ko: "칫솔이 새것이라서", good: false },
            { en: "Because I brush my teeth at night.", ko: "밤에 이를 닦아서", good: false }
          ],
          model: "I should brush my teeth before breakfast.",
          modelKo: "아침 먹기 전에 이를 닦아야 해요."
        },
        {
          id: "wakeup-swap2", kind: "swap",
          ask: "You are hungry, not sleepy. Ask for ten more minutes.",
          askKo: "졸린 게 아니라 배고파요. 10분만 더 달라고 해 보세요.",
          base: "I'm still sleepy. Five more minutes, please.",
          swaps: [
            { from: "sleepy", to: "hungry", label: "졸려 → 배고파" },
            { from: "Five", to: "Ten", label: "5분 → 10분" }
          ]
        }
      ]
    },
    {
      id: "mart", no: 2, emoji: "🛒", title: "동네 마트에서", titleEn: "At the Mart",
      sub: "장보기 목록을 확인하고 무게를 묻는 말", bpm: 104,
      lines: [
        { who: "Dad", emoji: "👨", en: "We need apples and milk. Can you help me?", ko: "사과랑 우유가 필요해. 도와줄래?" },
        { who: "Me", emoji: "🧒", en: "Sure, Dad. How many apples do we need?", ko: "그래요, 아빠. 사과 몇 개 필요해요?" },
        { who: "Dad", emoji: "👨", en: "Six, please. And get a bag of rice, too.", ko: "여섯 개. 쌀 한 봉지도 가져와." },
        { who: "Me", emoji: "🧒", en: "Okay. Is this bag too heavy?", ko: "알겠어요. 이 봉지 너무 무거워요?" },
        { who: "Dad", emoji: "👨", en: "Let me carry it. You hold the eggs.", ko: "내가 들게. 너는 달걀을 들어." }
      ],
      expand: [
        {
          id: "mart-swap1", kind: "swap",
          ask: "Mom needs bananas. Say it to Mom instead of Dad.",
          askKo: "엄마는 바나나가 필요해요. 아빠 대신 엄마에게 말해 보세요.",
          base: "Sure, Dad. I want some apples.",
          swaps: [
            { from: "Dad", to: "Mom", label: "아빠 → 엄마" },
            { from: "apples", to: "bananas", label: "사과 → 바나나" }
          ]
        },
        {
          id: "mart-why1", kind: "why",
          ask: "Why did Dad say \u201cLet me carry it\u201d?",
          askKo: "아빠는 왜 \u201c내가 들게\u201d라고 했을까요?",
          options: [
            { en: "Because the bag is heavy for me.", ko: "내게는 봉지가 무거워서", good: true },
            { en: "Because he wants the eggs.", ko: "아빠가 달걀을 갖고 싶어서", good: false },
            { en: "Because we are at home.", ko: "우리가 집에 있어서", good: false }
          ],
          model: "The bag is heavy, so Dad carries it.",
          modelKo: "봉지가 무거워서 아빠가 들어요."
        },
        {
          id: "mart-swap2", kind: "swap",
          ask: "Ask the price of the milk, not the apple.",
          askKo: "사과가 아니라 우유 값을 물어보세요.",
          base: "How much is this apple?",
          swaps: [
            { from: "apple", to: "milk", label: "사과 → 우유" }
          ]
        }
      ]
    },
    {
      id: "playground", no: 3, emoji: "🛝", title: "놀이터에서", titleEn: "Playground Fun",
      sub: "친구에게 같이 놀자고 말하고 기다려 달라고 하기", bpm: 108,
      lines: [
        { who: "Jin", emoji: "🧑", en: "Hi! Do you want to play with us?", ko: "안녕! 우리랑 같이 놀래?" },
        { who: "Me", emoji: "🧒", en: "Yes! What game are we playing?", ko: "응! 무슨 게임 해?" },
        { who: "Jin", emoji: "🧑", en: "Let's play tag. You're it!", ko: "술래잡기 하자. 네가 술래야!" },
        { who: "Me", emoji: "🧒", en: "Wait! My shoes are untied.", ko: "잠깐! 내 신발 끈 풀렸어." },
        { who: "Jin", emoji: "🧑", en: "No problem. I'll wait for you.", ko: "괜찮아. 기다릴게." }
      ],
      expand: [
        {
          id: "playground-swap1", kind: "swap",
          ask: "Your friend wants soccer, not tag.",
          askKo: "친구는 술래잡기가 아니라 축구를 하고 싶어요.",
          base: "Yes! Let's play tag.",
          swaps: [
            { from: "tag", to: "soccer", label: "술래잡기 → 축구" }
          ]
        },
        {
          id: "playground-why1", kind: "why",
          ask: "Why did Jin say \u201cI'll wait for you\u201d?",
          askKo: "진이는 왜 \u201c기다릴게\u201d라고 했을까요?",
          options: [
            { en: "Because my shoes are untied.", ko: "내 신발 끈이 풀려서", good: true },
            { en: "Because he has to go home.", ko: "집에 가야 해서", good: false },
            { en: "Because the game is over.", ko: "게임이 끝나서", good: false }
          ],
          model: "I have to tie my shoes, so Jin waits.",
          modelKo: "내가 신발 끈을 묶어야 해서 진이가 기다려요."
        },
        {
          id: "playground-swap2", kind: "swap",
          ask: "Your shoelaces are untied, not your shoes.",
          askKo: "신발이 아니라 신발 끈이 풀렸어요.",
          base: "Wait! My shoes are untied.",
          swaps: [
            { from: "shoes", to: "shoelaces", label: "신발 → 신발 끈" }
          ]
        }
      ]
    },
    {
      id: "rainy", no: 4, emoji: "☔", title: "비 오는 날", titleEn: "Rainy Day",
      sub: "비 오는 날 허락을 구하고 우산을 찾는 말", bpm: 96,
      lines: [
        { who: "Me", emoji: "🧒", en: "Mom, it's raining. Can I play outside?", ko: "엄마, 비 와요. 밖에 나가서 놀아도 돼요?" },
        { who: "Mom", emoji: "👩", en: "Not now. You need a raincoat and an umbrella.", ko: "지금은 안 돼. 우비랑 우산이 필요해." },
        { who: "Me", emoji: "🧒", en: "Okay. Where is my yellow umbrella?", ko: "알겠어요. 내 노란 우산 어디 있어요?" },
        { who: "Mom", emoji: "👩", en: "It's next to the door. Don't jump in the puddles.", ko: "문 옆에 있어. 물웅덩이에서 뛰면 안 돼." },
        { who: "Me", emoji: "🧒", en: "I won't. I'll just walk slowly.", ko: "안 그럴게요. 그냥 천천히 걸을게요." }
      ],
      expand: [
        {
          id: "rainy-swap1", kind: "swap",
          ask: "It is snowing today, and you want to play in the yard.",
          askKo: "오늘은 눈이 와요. 마당에서 놀고 싶어요.",
          base: "Mom, it's raining. Can I play outside?",
          swaps: [
            { from: "raining", to: "snowing", label: "비 → 눈" },
            { from: "outside", to: "in the yard", label: "밖 → 마당" }
          ]
        },
        {
          id: "rainy-why1", kind: "why",
          ask: "Why did Mom say \u201cDon't jump in the puddles\u201d?",
          askKo: "엄마는 왜 \u201c물웅덩이에서 뛰면 안 돼\u201d라고 했을까요?",
          options: [
            { en: "Because my clothes will get wet.", ko: "옷이 젖어서", good: true },
            { en: "Because the puddles are new.", ko: "물웅덩이가 새것이라서", good: false },
            { en: "Because the umbrella is yellow.", ko: "우산이 노래서", good: false }
          ],
          model: "I will get wet if I jump in the puddles.",
          modelKo: "물웅덩이에서 뛰면 옷이 젖어요."
        },
        {
          id: "rainy-swap2", kind: "swap",
          ask: "Your umbrella is blue, not yellow.",
          askKo: "우산은 노란색이 아니라 파란색이에요.",
          base: "Okay. Where is my yellow umbrella?",
          swaps: [
            { from: "yellow", to: "blue", label: "노랑 → 파랑" }
          ]
        }
      ]
    },
    {
      id: "bedtime", no: 5, emoji: "🌙", title: "잠자리 이야기", titleEn: "Bedtime Story",
      sub: "책을 읽어 달라고 하고 잠자리에 드는 말", bpm: 88,
      lines: [
        { who: "Dad", emoji: "👨", en: "It's nine o'clock. Time for bed.", ko: "9시야. 잘 시간이야." },
        { who: "Me", emoji: "🧒", en: "Can you read me a story first?", ko: "먼저 책 읽어 주실 수 있어요?" },
        { who: "Dad", emoji: "👨", en: "Sure. Which book do you want?", ko: "그래. 어떤 책 읽어 줄까?" },
        { who: "Me", emoji: "🧒", en: "The one about the brave lion.", ko: "용감한 사자 이야기요." },
        { who: "Dad", emoji: "👨", en: "Okay. After the story, close your eyes.", ko: "좋아. 이야기가 끝나면 눈 감아." }
      ],
      expand: [
        {
          id: "bedtime-swap1", kind: "swap",
          ask: "Ask for two stories, not one.",
          askKo: "한 편이 아니라 두 편 읽어 달라고 해 보세요.",
          base: "Can you read me a story first?",
          swaps: [
            { from: "a story", to: "two stories", label: "한 편 → 두 편" }
          ]
        },
        {
          id: "bedtime-swap2", kind: "swap",
          ask: "You want the story about the rabbit.",
          askKo: "사자가 아니라 토끼 이야기를 읽고 싶어요.",
          base: "The one about the brave lion.",
          swaps: [
            { from: "lion", to: "rabbit", label: "사자 → 토끼" }
          ]
        },
        {
          id: "bedtime-why1", kind: "why",
          ask: "Why did Dad say \u201cclose your eyes\u201d?",
          askKo: "아빠는 왜 \u201c눈 감아\u201d라고 했을까요?",
          options: [
            { en: "Because it is time to sleep.", ko: "잘 시간이라서", good: true },
            { en: "Because the book is closed.", ko: "책을 덮어서", good: false },
            { en: "Because it is morning.", ko: "아침이라서", good: false }
          ],
          model: "It is bedtime, so I close my eyes.",
          modelKo: "잘 시간이라서 눈을 감아요."
        }
      ]
    },
    {
      id: "zoo", no: 6, emoji: "🦁", title: "동물원 나들이", titleEn: "Zoo Adventure",
      sub: "동물을 보며 묻고 사진을 찍는 말", bpm: 104,
      lines: [
        { who: "Me", emoji: "🧒", en: "Dad, look! The lion is sleeping.", ko: "아빠, 봐요! 사자가 자고 있어요." },
        { who: "Dad", emoji: "👨", en: "Yes. Lions sleep a lot during the day.", ko: "그래. 사자는 낮에 많이 자." },
        { who: "Me", emoji: "🧒", en: "What do they eat?", ko: "사자는 뭐 먹어요?" },
        { who: "Dad", emoji: "👨", en: "They eat meat. Let's go see the monkeys.", ko: "고기를 먹어. 원숭이 보러 가자." },
        { who: "Me", emoji: "🧒", en: "Wait! I want to take a picture first.", ko: "잠깐! 먼저 사진 찍고 싶어요." }
      ],
      expand: [
        {
          id: "zoo-swap1", kind: "swap",
          ask: "Now the monkey is eating.",
          askKo: "이번에는 원숭이가 먹고 있어요.",
          base: "Dad, look! The lion is sleeping.",
          swaps: [
            { from: "lion", to: "monkey", label: "사자 → 원숭이" },
            { from: "sleeping", to: "eating", label: "자고 → 먹고" }
          ]
        },
        {
          id: "zoo-why1", kind: "why",
          ask: "Why do lions sleep a lot during the day?",
          askKo: "사자는 왜 낮에 많이 잘까요?",
          options: [
            { en: "Because they hunt at night.", ko: "밤에 사냥을 해서", good: true },
            { en: "Because they like the zoo.", ko: "동물원이 좋아서", good: false },
            { en: "Because they are cold.", ko: "추워서", good: false }
          ],
          model: "Lions hunt at night, so they sleep in the day.",
          modelKo: "사자는 밤에 사냥해서 낮에 자요."
        },
        {
          id: "zoo-swap2", kind: "swap",
          ask: "Ask what monkeys eat.",
          askKo: "원숭이가 뭘 먹는지 물어보세요.",
          base: "What do they eat?",
          swaps: [
            { from: "they", to: "monkeys", label: "사자 → 원숭이" }
          ]
        }
      ]
    },
    {
      id: "birthday", no: 7, emoji: "🎂", title: "생일 파티", titleEn: "Birthday Party",
      sub: "선물을 받고 케이크를 자르는 생일날 대화", bpm: 112,
      lines: [
        { who: "Sujin", emoji: "🧑", en: "Happy birthday! This present is for you.", ko: "생일 축하해! 이 선물은 네 거야." },
        { who: "Me", emoji: "🧒", en: "Thank you! Can I open it now?", ko: "고마워! 지금 열어 봐도 돼?" },
        { who: "Sujin", emoji: "🧑", en: "Sure. I hope you like it.", ko: "그래. 마음에 들면 좋겠다." },
        { who: "Me", emoji: "🧒", en: "Wow, a soccer ball! Let's play together later.", ko: "와, 축구공이다! 나중에 같이 하자." },
        { who: "Sujin", emoji: "🧑", en: "Deal! Now let's cut the cake.", ko: "좋아! 이제 케이크 자르자." }
      ],
      expand: [
        {
          id: "birthday-swap1", kind: "swap",
          ask: "The present is a robot, not a soccer ball.",
          askKo: "선물은 축구공이 아니라 로봇이에요.",
          base: "Wow, a soccer ball! Let's play together later.",
          swaps: [
            { from: "soccer ball", to: "robot", label: "축구공 → 로봇" }
          ]
        },
        {
          id: "birthday-why1", kind: "why",
          ask: "Why did Sujin say \u201cI hope you like it\u201d?",
          askKo: "수진이는 왜 \u201c마음에 들면 좋겠다\u201d라고 했을까요?",
          options: [
            { en: "Because it is a present for me.", ko: "내 선물이라서", good: true },
            { en: "Because the cake is small.", ko: "케이크가 작아서", good: false },
            { en: "Because it is her birthday.", ko: "수진이 생일이라서", good: false }
          ],
          model: "It is my present, so she hopes I like it.",
          modelKo: "내 선물이라서 마음에 들기를 바라요."
        },
        {
          id: "birthday-swap2", kind: "swap",
          ask: "Ask if you can eat it now.",
          askKo: "지금 먹어 봐도 되는지 물어보세요.",
          base: "Thank you! Can I open it now?",
          swaps: [
            { from: "open", to: "eat", label: "열다 → 먹다" }
          ]
        }
      ]
    }
  ];

  /* ---------- ② 문장 바꾸기 (단어 칩) ---------- */

  function escapeRe(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /** 문장에서 낱말 하나를 (대소문자 그대로 살려) 바꿉니다. */
  function replaceWord(text, from, to) {
    var re = new RegExp("(^|[^A-Za-z])(" + escapeRe(from) + ")(?=[^A-Za-z]|$)", "g");
    return String(text).replace(re, function (m, lead) { return lead + to; });
  }

  /** 바꾸기 칩을 0개~전부 고른 모든 문장을 만듭니다. (마지막이 전부 바꾼 문장) */
  function variants(base, swaps) {
    var out = [{ text: String(base), labels: [] }];
    (swaps || []).forEach(function (sw) {
      var add = out.map(function (v) {
        return {
          text: replaceWord(v.text, sw.from, sw.to),
          labels: v.labels.concat([sw.label || (sw.from + " → " + sw.to)])
        };
      });
      out = out.concat(add);
    });
    var seen = {};
    return out.filter(function (v) {
      if (seen[v.text]) return false;
      seen[v.text] = true;
      return true;
    });
  }

  function promptsOf(story) { return (story && story.expand) || []; }
  function promptById(story, id) {
    var list = promptsOf(story);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /** 「나라면?」 답을 채점합니다. 바꾸기 조합 중 가장 비슷한 문장과 비교해요. */
  function checkAnswer(text, prompt, lang) {
    var typed = String(text || "").trim();
    if (!typed) return { score: 0, best: null, tone: "empty", ok: false };
    var pool = prompt && prompt.kind === "swap"
      ? variants(prompt.base, prompt.swaps).map(function (v) { return v.text; })
      : [(prompt && prompt.model) || ""];
    var best = null;
    var score = 0;
    pool.forEach(function (cand) {
      if (!cand) return;
      var s = C.similarity(cand, typed, lang || "en");
      if (s > score) { score = s; best = cand; }
    });
    var tone = score >= 0.92 ? "great" : score >= 0.78 ? "good" : score >= 0.55 ? "close" : "again";
    return { score: Math.round(score * 100), best: best, tone: tone, ok: score >= 0.78 };
  }

  /** 복습 큐에 담을 문장(가장 자연스러운 완성형)을 고릅니다. */
  function sipSentence(prompt) {
    if (!prompt) return "";
    if (prompt.kind === "swap") {
      var list = variants(prompt.base, prompt.swaps);
      return list[list.length - 1].text;
    }
    return prompt.model || "";
  }

  function sipPromptKo(prompt) {
    if (!prompt) return "";
    if (prompt.kind === "swap") return prompt.askKo || "";
    return prompt.askKo || "";
  }

  /* ---------- ③ 드라마 파닉스 ---------- */

  var PHONICS = [
    {
      id: "ae", emoji: "🍰", title: "/æ/ vs /eɪ/", sub: "cat과 cake — 짧은 '애'와 미끄러지는 '에이'", bpm: 100,
      a: { ip: "/æ/", ko: "짧고 납작한 '애'", tip: "입을 크게 벌리고 짧게 '애'. 한국어 '애'보다 입이 더 벌어져요.", words: ["cat", "hat", "man", "bag"] },
      b: { ip: "/eɪ/", ko: "미끄러지는 '에이'", tip: "'에'에서 '이'로 미끄러지듯 두 소리를 이어요. 길게!", words: ["cake", "name", "game", "rain"] },
      pairs: [
        { a: "cat", b: "cake", koA: "고양이", koB: "케이크" },
        { a: "plan", b: "plane", koA: "계획", koB: "비행기" },
        { a: "man", b: "main", koA: "남자", koB: "주요한" },
        { a: "cap", b: "cape", koA: "모자", koB: "망토" }
      ],
      story: [
        { who: "Ann", emoji: "👩", en: "My cat is on the table.", ko: "우리 고양이가 식탁 위에 있어." },
        { who: "Ben", emoji: "🧒", en: "Is that a cake?", ko: "저거 케이크야?" },
        { who: "Ann", emoji: "👩", en: "Yes. The cat wants a taste.", ko: "응. 고양이가 맛을 보고 싶어 해." },
        { who: "Ben", emoji: "🧒", en: "Cats can't eat cake!", ko: "고양이는 케이크를 먹으면 안 돼!" }
      ],
      note: "한국인은 cat도 cake처럼 '케이'로 발음하기 쉬워요. cat은 입을 옆으로 벌려 짧게, cake는 '에이'로 늘려 보세요."
    },
    {
      id: "th", emoji: "🦷", title: "/θ/ vs /s/", sub: "think와 sink — 혀를 내민 '쓰'와 이빨 뒤 '스'", bpm: 96,
      a: { ip: "/θ/", ko: "혀를 내미는 '쓰'", tip: "혀끝을 윗니와 아랫니 사이에 살짝 내밀고 바람을 내보내요.", words: ["think", "three", "mouth", "thick"] },
      b: { ip: "/s/", ko: "이빨 뒤 '스'", tip: "혀끝을 아랫니 뒤에 대고 '스'. 혀는 이빨 밖으로 나오지 않아요.", words: ["sink", "see", "mouse", "sick"] },
      pairs: [
        { a: "think", b: "sink", koA: "생각하다", koB: "싱크대" },
        { a: "three", b: "tree", koA: "셋", koB: "나무" },
        { a: "mouth", b: "mouse", koA: "입", koB: "쥐" },
        { a: "thick", b: "sick", koA: "두꺼운", koB: "아픈" }
      ],
      story: [
        { who: "Mom", emoji: "👩", en: "I think the sink is full.", ko: "싱크대가 가득 찬 것 같아." },
        { who: "Me", emoji: "🧒", en: "Three mugs are in it.", ko: "머그컵 세 개가 들어 있어요." },
        { who: "Mom", emoji: "👩", en: "And a mouse is on the sink!", ko: "그리고 싱크대 위에 쥐가 있어!" },
        { who: "Me", emoji: "🧒", en: "Shoo! Go out, little mouse!", ko: "저리 가! 나가, 꼬마 쥐야!" }
      ],
      note: "think의 th는 혀를 살짝 내밀어요. sink의 s는 이빨 뒤에서 나는 소리예요. 손을 입 앞에 대면 th는 바람이 따뜻해요."
    },
    {
      id: "pf", emoji: "🍳", title: "/p/ vs /f/", sub: "pan과 fan — 입술을 터뜨리는 '프'와 이빨로 미는 '프'", bpm: 104,
      a: { ip: "/p/", ko: "입술을 터뜨리는 '프'", tip: "두 입술을 꽉 붙였다가 바람을 터뜨려요. 목은 울리지 않아요.", words: ["pan", "pig", "pull", "copy"] },
      b: { ip: "/f/", ko: "이빨로 미는 '프'", tip: "윗니를 아랫입술에 살짝 대고 바람만 내보내요. 입술은 붙이지 않아요.", words: ["fan", "fig", "full", "coffee"] },
      pairs: [
        { a: "pan", b: "fan", koA: "냄비", koB: "선풍기" },
        { a: "pig", b: "fig", koA: "돼지", koB: "무화과" },
        { a: "pull", b: "full", koA: "당기다", koB: "가득한" },
        { a: "copy", b: "coffee", koA: "베끼다", koB: "커피" }
      ],
      story: [
        { who: "Mom", emoji: "👩", en: "Please buy a pan and a fan.", ko: "냄비 하나랑 선풍기 하나 사 와." },
        { who: "Me", emoji: "🧒", en: "A pan and a fan? That's funny.", ko: "냄비랑 선풍기? 웃기네요." },
        { who: "Mom", emoji: "👩", en: "And a bag of coffee, please.", ko: "그리고 커피 한 봉지도." },
        { who: "Me", emoji: "🧒", en: "Fine. I'll fill the cart.", ko: "알겠어요. 카트를 가득 채울게요." }
      ],
      note: "pan은 입술을 붙였다 터뜨리고, fan은 윗니로 아랫입술을 물고 바람을 밀어요. 종이를 입 앞에 대면 fan만 종이가 흔들려요."
    },
    {
      id: "rl", emoji: "🦁", title: "/r/ vs /l/", sub: "right와 light — 혀를 마는 '르'와 붙이는 '을'", bpm: 100,
      a: { ip: "/r/", ko: "혀를 마는 '르'", tip: "혀끝을 입천장에 닿지 않게 뒤로 말고 '르'. 입술은 살짝 오므려요.", words: ["rice", "red", "right", "road"] },
      b: { ip: "/l/", ko: "혀를 붙이는 '을ㄹ'", tip: "혀끝을 윗니 뒤 잇몸에 딱 붙이고 '을ㄹ'.", words: ["light", "lion", "leaf", "load"] },
      pairs: [
        { a: "rice", b: "lice", koA: "쌀", koB: "이(벌레)" },
        { a: "right", b: "light", koA: "맞는·오른쪽", koB: "빛" },
        { a: "road", b: "load", koA: "길", koB: "짐·싣다" },
        { a: "rock", b: "lock", koA: "바위", koB: "자물쇠" }
      ],
      story: [
        { who: "Me", emoji: "🧒", en: "Look at the light on the road.", ko: "길 위의 불빛을 봐요." },
        { who: "Mom", emoji: "👩", en: "Right. Let's walk on the left side.", ko: "맞아. 왼쪽으로 걸어요." },
        { who: "Me", emoji: "🧒", en: "Is the rice shop far?", ko: "쌀 가게가 멀어요?" },
        { who: "Mom", emoji: "👩", en: "No, it's next to the lake.", ko: "아니, 호수 옆에 있어." }
      ],
      note: "right는 혀를 뒤로 말아 '륄', light는 혀끝을 잇몸에 붙여 '을라잇'. r은 입술을 오므리고, l은 입을 옆으로 벌려요."
    }
  ];

  function phonicsById(id) {
    for (var i = 0; i < PHONICS.length; i++) if (PHONICS[i].id === id) return PHONICS[i];
    return null;
  }

  /** 최소대립쌍을 듣고 소리를 고르는 8문항을 만듭니다. */
  function soundQuiz(set) {
    var out = [];
    (set.pairs || []).forEach(function (p) {
      out.push({ word: p.a, ko: p.koA, answer: "a", options: [set.a.ip, set.b.ip] });
      out.push({ word: p.b, ko: p.koB, answer: "b", options: [set.a.ip, set.b.ip] });
    });
    return out;
  }

  function soundOf(set, which) { return which === "b" ? set.b : set.a; }

  function phonicsDone(set, heard) {
    var all = (set.a.words || []).concat(set.b.words || []);
    var n = 0;
    all.forEach(function (w) { if (heard && heard[w]) n += 1; });
    return { heard: n, total: all.length, all: n === all.length };
  }

  /** 파닉스 낱말 하나를 복습 항목으로. */
  function phonicsSip(set, word, which) {
    var s = soundOf(set, which);
    return {
      id: "egg-ph-" + set.id + "-" + word,
      lang: "en",
      source: "egg",
      kind: "sound",
      ask: "이 단어의 첫소리는?",
      prompt: word,
      sub: set.title + " · " + s.ko,
      answer: s.ip,
      choices: [set.a.ip, set.b.ip],
      speak: word,
      note: s.tip
    };
  }

  /* ---------- ④ 그림 단어 Q&A ---------- */

  var PICTURES = [
    { id: "cat", emoji: "🐱", word: "cat", a: "a cat", ko: "고양이", hint: "야옹 하고 우는 동물" },
    { id: "apple", emoji: "🍎", word: "apple", a: "an apple", ko: "사과", hint: "빨갛고 아삭한 과일" },
    { id: "bus", emoji: "🚌", word: "bus", a: "a bus", ko: "버스", hint: "사람을 많이 태우고 다녀요" },
    { id: "umbrella", emoji: "☂️", word: "umbrella", a: "an umbrella", ko: "우산", hint: "비 올 때 펴요" },
    { id: "dog", emoji: "🐶", word: "dog", a: "a dog", ko: "강아지", hint: "멍멍 하고 짖는 동물" },
    { id: "chair", emoji: "🪑", word: "chair", a: "a chair", ko: "의자", hint: "앉는 것" },
    { id: "book", emoji: "📚", word: "book", a: "a book", ko: "책", hint: "읽는 것" },
    { id: "ball", emoji: "⚽", word: "ball", a: "a ball", ko: "공", hint: "차고 던지는 것" },
    { id: "banana", emoji: "🍌", word: "banana", a: "a banana", ko: "바나나", hint: "노랗고 길쭉한 과일" },
    { id: "fish", emoji: "🐟", word: "fish", a: "a fish", ko: "물고기", hint: "물에서 사는 동물" },
    { id: "tree", emoji: "🌳", word: "tree", a: "a tree", ko: "나무", hint: "잎이 많고 키가 커요" },
    { id: "car", emoji: "🚗", word: "car", a: "a car", ko: "자동차", hint: "도로를 달려요" }
  ];

  function pictureById(id) {
    for (var i = 0; i < PICTURES.length; i++) if (PICTURES[i].id === id) return PICTURES[i];
    return null;
  }

  /** 그림 단어 4지선다 (n문항). 보기 순서는 매번 섞입니다. */
  function pictureQuiz(count) {
    var picked = C.shuffle(PICTURES).slice(0, Math.max(1, Math.min(count || 8, PICTURES.length)));
    return picked.map(function (p) {
      var wrong = C.sample(PICTURES, 3, function (x) { return x.id === p.id; }).map(function (x) { return x.a; });
      return {
        id: p.id,
        emoji: p.emoji,
        ask: "What is this?",
        answer: p.a,
        ko: p.ko,
        options: C.shuffle([p.a].concat(wrong))
      };
    });
  }

  function pictureSip(p) {
    return {
      id: "egg-pic-" + p.id,
      lang: "en",
      source: "egg",
      kind: "sentence",
      ask: "이것을 영어로 하면?",
      prompt: p.ko + " " + p.emoji,
      sub: "그림 단어",
      answer: "It's " + p.a + ".",
      choices: C.sample(PICTURES, 3, function (x) { return x.id === p.id; })
        .map(function (x) { return "It's " + x.a + "."; }).concat(["It's " + p.a + "."]),
      speak: "It's " + p.a + ".",
      note: p.hint
    };
  }

  /* ---------- 리듬 챈트 ---------- */

  var SCALE = [523.25, 587.33, 659.25, 783.99]; // C5 D5 E5 G5

  /** 스토리를 4박자씩 끊어 멜로디·타임라인으로 만듭니다. (소리 없이도 시험할 수 있어요) */
  function chantPlan(story) {
    var bpm = (story && story.bpm) || 100;
    var beatMs = Math.round(60000 / bpm);
    var lines = (story && story.lines) || [];
    var steps = [];
    lines.forEach(function (line, li) {
      for (var beat = 0; beat < 4; beat++) {
        steps.push({
          lineIndex: li,
          beat: beat,
          atMs: (li * 4 + beat) * beatMs,
          durMs: Math.round(beatMs * 0.55),
          freq: SCALE[(li + beat) % SCALE.length],
          strong: beat === 0
        });
      }
    });
    return {
      bpm: bpm,
      beatMs: beatMs,
      steps: steps,
      lineStartMs: lines.map(function (l, i) { return i * 4 * beatMs; }),
      totalMs: steps.length * beatMs
    };
  }

  function storyById(id) {
    for (var i = 0; i < STORIES.length; i++) if (STORIES[i].id === id) return STORIES[i];
    return null;
  }

  function expandCount() {
    var n = 0;
    STORIES.forEach(function (s) { n += promptsOf(s).length; });
    return n;
  }

  global.KING_EGG = {
    version: 1,
    STORIES: STORIES,
    PHONICS: PHONICS,
    PICTURES: PICTURES,
    storyById: storyById,
    phonicsById: phonicsById,
    pictureById: pictureById,
    promptsOf: promptsOf,
    promptById: promptById,
    expandCount: expandCount,
    variants: variants,
    replaceWord: replaceWord,
    checkAnswer: checkAnswer,
    sipSentence: sipSentence,
    sipPromptKo: sipPromptKo,
    soundQuiz: soundQuiz,
    soundOf: soundOf,
    phonicsDone: phonicsDone,
    phonicsSip: phonicsSip,
    pictureQuiz: pictureQuiz,
    pictureSip: pictureSip,
    chantPlan: chantPlan,
    storyXp: 6,
    phonicsXp: 5,
    pictureXp: 8
  };
})(typeof window !== "undefined" ? window : this);
