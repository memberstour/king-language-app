/* 킹링고 — v25 뇌새김식 3종
 *  1) 듀얼 코딩 그림 연상 카드 — 낱말·문장마다 SVG 장면 카드 + 그림↔문장 짝맞추기 퀴즈
 *  2) 실시간 발음 파형 비교 — 원어민 기준 파형 vs 내 파형(마이크/Web Audio 또는 시뮬레이션)
 *     강세·억양·속도 코칭 (헤드리스·모바일에서도 폴백)
 *  3) 12동사 × 10전치사 문장 엔진 — 120조합 즉석 뜻·예문·TTS + 말하기 퀴즈
 * DOM에 의존하지 않습니다.
 */
(function (global) {
  "use strict";

  var C = global.KingCore;
  function clamp(n, lo, hi) {
    if (C && C.clamp) return C.clamp(n, lo, hi);
    return Math.max(lo, Math.min(hi, n));
  }
  function round3(n) { return Math.round(Number(n) * 1000) / 1000; }
  function hashStr(s) {
    var h = 2166136261;
    var t = String(s || "");
    for (var i = 0; i < t.length; i++) {
      h ^= t.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ============================================================
   * 1) 듀얼 코딩 그림 연상 카드 (SVG 장면 10장)
   * ============================================================ */
  var SVG_OPEN = '<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="';
  var CARDS = [
    {
      id: "nc1", word: "protect", ko: "보호하다",
      sentence: "We must protect the forest.", sentenceKo: "우리는 숲을 보호해야 해요.",
      cue: "나무와 방패 — 숲을 지키는 장면",
      svg: SVG_OPEN + '숲을 보호하는 장면"><rect width="120" height="80" rx="10" fill="#eafaf0"/><circle cx="98" cy="18" r="10" fill="#ffd166"/><path d="M0 66 Q30 50 60 62 T120 58 V80 H0Z" fill="#86efac"/><rect x="30" y="46" width="6" height="20" rx="2" fill="#92400e"/><path d="M33 24 L20 50 H46 Z" fill="#16a34a"/><path d="M33 34 L23 56 H43 Z" fill="#22c55e"/><rect x="66" y="50" width="5" height="16" rx="2" fill="#92400e"/><circle cx="68.5" cy="44" r="11" fill="#16a34a"/><path d="M88 54 l8 -6 8 6 v8 a8 8 0 0 1 -16 0 z" fill="#3b82f6" opacity=".9"/></svg>'
    },
    {
      id: "nc2", word: "journey", ko: "여정",
      sentence: "The journey begins at dawn.", sentenceKo: "여정은 동이 틀 때 시작돼요.",
      cue: "새벽 해와 이어지는 길",
      svg: SVG_OPEN + '새벽 길"><rect width="120" height="80" rx="10" fill="#fff7ed"/><circle cx="60" cy="48" r="14" fill="#fb923c"/><path d="M0 50 Q30 40 60 50 T120 46 V80 H0Z" fill="#fed7aa"/><path d="M46 80 L56 48 H64 L74 80 Z" fill="#6b7280"/><path d="M59 74 v-5 M58 64 v-5 M57 55 v-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'
    },
    {
      id: "nc3", word: "balance", ko: "균형",
      sentence: "Keep your balance on the bike.", sentenceKo: "자전거에서 균형을 잡으세요.",
      cue: "두 바퀴 자전거",
      svg: SVG_OPEN + '자전거"><rect width="120" height="80" rx="10" fill="#eff6ff"/><circle cx="34" cy="56" r="14" fill="none" stroke="#1d4ed8" stroke-width="3"/><circle cx="86" cy="56" r="14" fill="none" stroke="#1d4ed8" stroke-width="3"/><path d="M34 56 L54 34 H76 L86 56 M54 34 L64 56 H34 M76 34 L72 26 H64" stroke="#1d4ed8" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="58" cy="22" r="6" fill="#fbbf24"/><path d="M58 28 L54 38" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/></svg>'
    },
    {
      id: "nc4", word: "grow", ko: "자라다",
      sentence: "Plants grow toward the light.", sentenceKo: "식물은 빛을 향해 자라요.",
      cue: "햇빛을 향한 새싹",
      svg: SVG_OPEN + '새싹과 해"><rect width="120" height="80" rx="10" fill="#f0fdf4"/><circle cx="92" cy="20" r="12" fill="#fbbf24"/><path d="M92 4 v6 M92 30 v6 M76 20 h6 M102 20 h6 M81 9 l4 4 M103 31 l-4 -4 M103 9 l-4 4 M81 31 l4 -4" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/><path d="M0 62 Q60 52 120 62 V80 H0Z" fill="#bbf7d0"/><path d="M60 66 V42" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/><path d="M60 46 C46 46 40 36 40 30 C52 30 60 36 60 46Z" fill="#22c55e"/><path d="M60 50 C74 50 80 40 80 34 C68 34 60 40 60 50Z" fill="#16a34a"/></svg>'
    },
    {
      id: "nc5", word: "gather", ko: "모이다",
      sentence: "Let's gather around the table.", sentenceKo: "탁자 주위에 모여요.",
      cue: "탁자에 둘러앉은 사람들",
      svg: SVG_OPEN + '탁자에 모인 사람들"><rect width="120" height="80" rx="10" fill="#fefce8"/><rect x="30" y="44" width="60" height="8" rx="3" fill="#b45309"/><rect x="36" y="52" width="5" height="18" fill="#92400e"/><rect x="79" y="52" width="5" height="18" fill="#92400e"/><circle cx="20" cy="32" r="7" fill="#60a5fa"/><rect x="14" y="40" width="12" height="10" rx="4" fill="#60a5fa"/><circle cx="100" cy="32" r="7" fill="#f472b6"/><rect x="94" y="40" width="12" height="10" rx="4" fill="#f472b6"/><circle cx="60" cy="24" r="7" fill="#34d399"/><rect x="54" y="32" width="12" height="10" rx="4" fill="#34d399"/><circle cx="60" cy="46" r="3" fill="#fff"/><circle cx="44" cy="46" r="3" fill="#fff"/><circle cx="76" cy="46" r="3" fill="#fff"/></svg>'
    },
    {
      id: "nc6", word: "imagine", ko: "상상하다",
      sentence: "Imagine a city in the clouds.", sentenceKo: "구름 위의 도시를 상상해 보세요.",
      cue: "구름 위 빌딩 도시",
      svg: SVG_OPEN + '구름 위 도시"><rect width="120" height="80" rx="10" fill="#f5f3ff"/><path d="M18 52 a12 12 0 0 1 12 -12 a14 14 0 0 1 27 -5 a11 11 0 0 1 18 8 a10 10 0 0 1 2 20 H22 a10 10 0 0 1 -4 -11z" fill="#ddd6fe"/><rect x="36" y="30" width="10" height="22" fill="#8b5cf6"/><rect x="52" y="22" width="12" height="30" fill="#7c3aed"/><rect x="70" y="34" width="10" height="18" fill="#8b5cf6"/><rect x="56" y="28" width="3" height="4" fill="#fff"/><rect x="62" y="28" width="3" height="4" fill="#fff"/><rect x="56" y="36" width="3" height="4" fill="#fff"/><rect x="62" y="36" width="3" height="4" fill="#fff"/><circle cx="95" cy="16" r="6" fill="#fbbf24"/></svg>'
    },
    {
      id: "nc7", word: "repair", ko: "고치다",
      sentence: "He will repair the broken kite.", sentenceKo: "그는 망가진 연을 고칠 거예요.",
      cue: "연과 공구",
      svg: SVG_OPEN + '연과 공구"><rect width="120" height="80" rx="10" fill="#fff1f2"/><path d="M40 8 L66 28 L40 54 L14 28 Z" fill="#fb7185" stroke="#e11d48" stroke-width="2"/><path d="M40 8 V54 M14 28 H66" stroke="#e11d48" stroke-width="1.5"/><path d="M40 54 Q46 64 40 74 Q34 64 40 54" fill="none" stroke="#e11d48" stroke-width="2"/><path d="M98 18 a8 8 0 0 0 -10 12 l-16 16 a4 4 0 0 0 6 6 l16 -16 a8 8 0 0 0 12 -10 l-5 5 -5 -5 z" fill="#64748b"/></svg>'
    },
    {
      id: "nc8", word: "deliver", ko: "배달하다",
      sentence: "The robot can deliver the box.", sentenceKo: "로봇이 상자를 배달할 수 있어요.",
      cue: "로봇과 택배 상자",
      svg: SVG_OPEN + '로봇과 상자"><rect width="120" height="80" rx="10" fill="#ecfeff"/><rect x="22" y="24" width="30" height="24" rx="6" fill="#22d3ee"/><circle cx="30" cy="34" r="3" fill="#fff"/><circle cx="44" cy="34" r="3" fill="#fff"/><path d="M32 42 h10" stroke="#0e7490" stroke-width="2" stroke-linecap="round"/><path d="M37 24 V16" stroke="#0e7490" stroke-width="2"/><circle cx="37" cy="14" r="3" fill="#f59e0b"/><rect x="28" y="48" width="6" height="12" fill="#0e7490"/><rect x="40" y="48" width="6" height="12" fill="#0e7490"/><rect x="64" y="34" width="30" height="26" rx="3" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><path d="M79 34 V60 M64 46 H94" stroke="#b45309" stroke-width="2"/></svg>'
    },
    {
      id: "nc9", word: "explore", ko: "탐험하다",
      sentence: "They explore the deep ocean.", sentenceKo: "그들은 깊은 바다를 탐험해요.",
      cue: "바다 속 물고기와 물방울",
      svg: SVG_OPEN + '깊은 바다"><rect width="120" height="80" rx="10" fill="#e0f2fe"/><path d="M0 24 Q15 16 30 24 T60 24 T90 24 T120 24 V80 H0Z" fill="#7dd3fc"/><path d="M0 34 Q15 26 30 34 T60 34 T90 34 T120 34" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><ellipse cx="42" cy="50" rx="16" ry="9" fill="#fde047"/><path d="M58 50 l10 -7 v14 z" fill="#fde047"/><circle cx="36" cy="48" r="2" fill="#1e293b"/><circle cx="84" cy="58" r="5" fill="#fda4af"/><path d="M92 58 l7 -5 v10 z" fill="#fda4af"/><circle cx="86" cy="36" r="3" fill="#fff"/><circle cx="96" cy="44" r="2" fill="#fff"/></svg>'
    },
    {
      id: "nc10", word: "share", ko: "함께 쓰다·나누다",
      sentence: "She will share her umbrella.", sentenceKo: "그녀는 우산을 함께 쓸 거예요.",
      cue: "빗속 우산과 두 사람",
      svg: SVG_OPEN + '빗속의 우산"><rect width="120" height="80" rx="10" fill="#eef2ff"/><path d="M22 10 l2 8 M50 6 l2 8 M78 12 l2 8 M100 8 l2 8 M36 26 l2 8 M92 28 l2 8 M14 28 l2 8 M64 22 l2 8" stroke="#93c5fd" stroke-width="2" stroke-linecap="round"/><path d="M30 46 A30 30 0 0 1 90 46 Z" fill="#6366f1"/><path d="M30 46 Q40 38 50 46 Q60 38 70 46 Q80 38 90 46" fill="none" stroke="#4338ca" stroke-width="2"/><path d="M60 46 V66 a6 6 0 0 1 -12 0" fill="none" stroke="#4338ca" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="60" r="5" fill="#fbbf24"/><circle cx="72" cy="64" r="5" fill="#f472b6"/></svg>'
    }
  ];

  function cardById(id) {
    for (var i = 0; i < CARDS.length; i++) if (CARDS[i].id === id) return CARDS[i];
    return CARDS[0];
  }

  /** 그림↔문장 짝맞추기 퀴즈 — 카드의 그림을 보고 맞는 문장을 4개 중에서 고릅니다. */
  function matchQuiz(count) {
    var n = Math.max(1, Math.min(CARDS.length, Number(count) || 4));
    var picked = shuffle(CARDS).slice(0, n);
    return picked.map(function (c) {
      var others = shuffle(CARDS.filter(function (x) { return x.id !== c.id; })).slice(0, 3);
      var opts = shuffle([c].concat(others));
      return {
        cardId: c.id, word: c.word, svg: c.svg, cue: c.cue,
        prompt: "이 그림에 맞는 문장은?",
        options: opts.map(function (o) { return { id: o.id, sentence: o.sentence }; }),
        answer: opts.indexOf(c)
      };
    });
  }
  function checkMatch(q, pickIndex) {
    return !!q && pickIndex === q.answer;
  }

  /* ============================================================
   * 2) 실시간 발음 파형 비교
   * ============================================================ */
  var WAVE_LEN = 48;
  var STOPWORDS = {
    a: 1, an: 1, the: 1, to: 1, of: 1, in: 1, on: 1, at: 1, and: 1, or: 1, but: 1,
    is: 1, am: 1, are: 1, was: 1, were: 1, be: 1, i: 1, my: 1, me: 1, we: 1, our: 1,
    you: 1, your: 1, it: 1, its: 1, he: 1, she: 1, they: 1, their: 1, her: 1, his: 1,
    can: 1, will: 1, must: 1, should: 1, do: 1, does: 1, for: 1, with: 1, from: 1, as: 1, that: 1, this: 1
  };

  var WAVE_ITEMS = [
    { id: "w1", text: "I really appreciate your help.", ko: "정말 도와줘서 고마워요.", tip: "ap-PRE-ci-ate — 가운데 음절을 세게, 끝은 부드럽게 내려요." },
    { id: "w2", text: "Could you send me the file?", ko: "그 파일 좀 보내 줄 수 있어요?", tip: "SEND와 FILE을 세게 — 의문문은 끝을 살짝 올려요." },
    { id: "w3", text: "We must protect the environment.", ko: "우리는 환경을 보호해야 해요.", tip: "pro-TECT과 en-VI-ron-ment — 긴 낱말의 강세 음절을 또렷하게." },
    { id: "w4", text: "The journey begins at dawn.", ko: "여정은 동이 틀 때 시작돼요.", tip: "JOUR-ney와 DAWN을 세게 — 짧은 문장은 리듬이 또렷해야 해요." },
    { id: "w5", text: "I'd like to make a reservation.", ko: "예약하고 싶어요.", tip: "MAKE와 res-er-VA-tion — 마지막 강세를 살려요." },
    { id: "w6", text: "Thank you for your patience.", ko: "기다려 주셔서 감사합니다.", tip: "THANK와 PA-tience — thank의 th 소리를 살려요." }
  ];

  function waveItemById(id) {
    for (var i = 0; i < WAVE_ITEMS.length; i++) if (WAVE_ITEMS[i].id === id) return WAVE_ITEMS[i];
    return WAVE_ITEMS[0];
  }
  function wordTokens(text) {
    return String(text || "").replace(/[^A-Za-z' ]+/g, " ").split(/\s+/).filter(function (w) { return w.length > 0; });
  }
  /** 낱말별 강세 표시 — 마지막 낱말·내용어(길이 4 이상)에 강세 */
  function stressPattern(text) {
    var ws = wordTokens(text);
    return ws.map(function (w, i) {
      var low = w.toLowerCase().replace(/[^a-z']/g, "");
      var s = 0.42;
      if (!STOPWORDS[low] && low.length >= 6) s = 1;
      else if (!STOPWORDS[low] && low.length >= 3) s = 0.82;
      if (i === ws.length - 1 && !/^\?$/.test(w)) s = Math.max(s, 0.9);
      return { w: w, stress: s, strong: s >= 0.8 };
    });
  }

  /** 원어민 기준 파형(0~1, 48개) — 낱말 길이와 강세로 만드는 결정적 기준선 */
  function nativeWave(text) {
    var ws = wordTokens(text);
    if (!ws.length) return new Array(WAVE_LEN).fill(0);
    var pat = stressPattern(text);
    var weights = ws.map(function (w) { return Math.max(1.5, w.replace(/[^A-Za-z]/g, "").length); });
    var total = weights.reduce(function (a, b) { return a + b; }, 0);
    var out = [];
    var seed = hashStr(text);
    for (var i = 0; i < WAVE_LEN; i++) {
      var pos = (i / WAVE_LEN) * total;
      var acc = 0;
      var wi = 0;
      for (var k = 0; k < ws.length; k++) {
        if (pos < acc + weights[k]) { wi = k; break; }
        acc += weights[k];
        wi = Math.min(k + 1, ws.length - 1);
      }
      var local = clamp((pos - acc) / weights[wi], 0, 1);
      var env = Math.pow(Math.sin(Math.PI * local), 0.8);
      var jitter = 0.88 + (((seed >> (i % 16)) & 7) / 100);
      var v = pat[wi].stress * env * jitter + 0.04;
      out.push(round3(clamp(v, 0, 1)));
    }
    return out;
  }

  /** 시뮬레이션 파형 — 마이크를 못 쓸 때(헤드리스·아이폰 홈 화면 앱) 쓰는 결정적 대체 파형 */
  function simulateMine(text, variant) {
    var base = nativeWave(text);
    var v = Math.abs(Math.floor(Number(variant) || 0));
    var seed = hashStr(text + "|" + v);
    var shift = ((seed & 7) - 3) * (v % 2 === 0 ? 1 : -1);
    var scale = 0.78 + ((seed >> 4) & 15) / 100;
    var out = [];
    for (var i = 0; i < base.length; i++) {
      var j = (i + shift + base.length) % base.length;
      var w = base[j] * scale;
      var noise = (((seed >> (i % 20)) & 15) / 15 - 0.5) * 0.12;
      out.push(round3(clamp(w + noise + 0.03, 0.02, 1)));
    }
    return out;
  }
  function nativeSeconds(text) {
    var n = wordTokens(text).length;
    return Math.round((n * 0.45 + 0.6) * 10) / 10;
  }
  function simulateSeconds(text, variant) {
    var nat = nativeSeconds(text);
    var seed = hashStr(text + "|sec|" + Math.abs(Math.floor(Number(variant) || 0)));
    var r = 0.82 + ((seed & 31) / 100);  /* 0.82 ~ 1.13 */
    return Math.round(nat * r * 10) / 10;
  }

  /** 파형을 SVG 막대로 그립니다 (원어민 기준 / 내 파형 나란히 비교용) */
  function waveSvg(values, opts) {
    var o = opts || {};
    var w = o.w || 240;
    var h = o.h || 72;
    var tone = o.tone || "#22c55e";
    var vals = (values || []);
    if (!vals.length) vals = new Array(WAVE_LEN).fill(0.02);
    var gap = 1;
    var bw = Math.max(1, (w - gap * (vals.length - 1)) / vals.length);
    var rects = "";
    for (var i = 0; i < vals.length; i++) {
      var v = clamp(Number(vals[i]) || 0, 0, 1);
      var bh = Math.max(2, v * (h - 6));
      var x = i * (bw + gap);
      var y = (h - bh) / 2;
      var op = v >= 0.78 ? "1" : v >= 0.5 ? ".82" : ".55";
      rects += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) +
        '" rx="1.4" fill="' + tone + '" opacity="' + op + '"/>';
    }
    return '<svg viewBox="0 0 ' + w + " " + h + '" class="ns-wave-svg" preserveAspectRatio="none" role="img" aria-label="' +
      String(o.label || "발음 파형") + '">' + rects + "</svg>";
  }

  function resample(values, n) {
    var src = values || [];
    var out = [];
    if (!src.length) return new Array(n).fill(0);
    for (var i = 0; i < n; i++) {
      var p = (i / (n - 1 || 1)) * (src.length - 1);
      var lo = Math.floor(p), hi = Math.min(src.length - 1, lo + 1);
      var f = p - lo;
      out.push(src[lo] * (1 - f) + src[hi] * f);
    }
    return out;
  }
  function peakIndex(values) {
    var idx = 0, best = -1;
    for (var i = 0; i < values.length; i++) if (values[i] > best) { best = values[i]; idx = i; }
    return idx;
  }

  /** 원어민 파형과 내 파형을 비교해 강세·억양·속도 점수와 코칭을 냅니다. */
  function compareWaves(native, mine, seconds, text) {
    var a = resample(native || [], 40).map(function (x) { return Math.max(0, Number(x) || 0); });
    var b = resample(mine || [], 40).map(function (x) { return Math.max(0, Number(x) || 0); });
    var maxA = Math.max.apply(null, a.concat([0.0001]));
    var maxB = Math.max.apply(null, b.concat([0.0001]));
    var an = a.map(function (x) { return x / maxA; });
    var bn = b.map(function (x) { return x / maxB; });
    var dot = 0, na = 0, nb = 0, diff = 0;
    for (var i = 0; i < an.length; i++) {
      dot += an[i] * bn[i];
      na += an[i] * an[i];
      nb += bn[i] * bn[i];
      diff += Math.abs(an[i] - bn[i]);
    }
    var cos = (na > 0 && nb > 0) ? dot / Math.sqrt(na * nb) : 0;
    var stress = clamp(Math.round(cos * 100), 0, 100);
    var meanDiff = diff / Math.max(1, an.length);
    var pa = peakIndex(an), pb = peakIndex(bn);
    var peakDist = Math.abs(pa - pb) / an.length;
    var rhythm = clamp(Math.round(100 - peakDist * 200 - meanDiff * 80), 0, 100);
    var natSec = text ? nativeSeconds(text) : 2;
    var sec = Number(seconds);
    var speed;
    if (!isFinite(sec) || sec <= 0) speed = 100;
    else {
      var ratio = natSec / sec;
      speed = clamp(Math.round(100 - Math.abs(1 - ratio) * 130), 0, 100);
    }
    var overall = clamp(Math.round(stress * 0.45 + rhythm * 0.35 + speed * 0.2), 0, 100);
    var tips = [];
    var pat = text ? stressPattern(text) : [];
    var strongWords = pat.filter(function (p) { return p.strong; }).map(function (p) { return p.w; });
    if (stress < 82) tips.push("강세가 원어민과 달라요 — " + (strongWords.length ? "'" + strongWords[0] + "'" : "핵심 낱말") + "을 더 세게 발음해 보세요.");
    if (rhythm < 82) tips.push("억양 흐름이 조금 어긋났어요 — 문장 끝을 자연스럽게 내려 주세요.");
    if (speed < 82) {
      var ratio2 = isFinite(sec) && sec > 0 ? natSec / sec : 1;
      if (ratio2 < 1) tips.push("속도가 조금 빨라요 — 낱말 사이를 살짝 끊어 또박또박 말해 보세요.");
      else tips.push("속도가 조금 느려요 — 한 호흡에 이어 말해 보세요. (기준 " + natSec + "초)");
    }
    if (!tips.length) tips.push("강세·억양·속도가 모두 좋아요! 원어민 리듬과 거의 같아요.");
    var grade = overall >= 88 ? "원어민 같아요" : overall >= 75 ? "아주 좋아요" : overall >= 60 ? "조금만 더!" : "천천히 다시";
    return {
      stress: stress, rhythm: rhythm, speed: speed, overall: overall, grade: grade,
      tips: tips, nativeSeconds: natSec, seconds: isFinite(sec) && sec > 0 ? sec : natSec
    };
  }

  /* ============================================================
   * 3) 12동사 × 10전치사 문장 엔진 (120조합)
   * ============================================================ */
  var VERBS = [
    { id: "get", ko: "얻다·가다", emoji: "🎯" },
    { id: "take", ko: "잡다·가지다", emoji: "✋" },
    { id: "make", ko: "만들다", emoji: "🛠️" },
    { id: "put", ko: "놓다", emoji: "📦" },
    { id: "give", ko: "주다", emoji: "🎁" },
    { id: "go", ko: "가다", emoji: "🚶" },
    { id: "come", ko: "오다", emoji: "🏃" },
    { id: "keep", ko: "유지하다", emoji: "🔒" },
    { id: "turn", ko: "돌다", emoji: "🔄" },
    { id: "look", ko: "보다", emoji: "👀" },
    { id: "bring", ko: "가져오다", emoji: "👜" },
    { id: "set", ko: "놓다·정하다", emoji: "🧭" }
  ];
  var PREPS = [
    { id: "in", ko: "안에", emoji: "📥" },
    { id: "on", ko: "위에·접촉", emoji: "🔝" },
    { id: "up", ko: "위로", emoji: "⬆️" },
    { id: "out", ko: "밖으로", emoji: "📤" },
    { id: "off", ko: "떨어져", emoji: "✂️" },
    { id: "over", ko: "너머·위로", emoji: "🌉" },
    { id: "down", ko: "아래로", emoji: "⬇️" },
    { id: "away", ko: "멀리", emoji: "🏃‍♂️" },
    { id: "back", ko: "뒤로·돌아", emoji: "🔙" },
    { id: "through", ko: "통과하여", emoji: "🚪" }
  ];

  /* "동사+전치사": [뜻, 예문, 예문 뜻, (선택) 드문 조합 메모] */
  var RAW = {
    "get in": ["들어가다·도착하다", "What time does the train get in?", "기차는 몇 시에 도착해?"],
    "get on": ["타다", "Get on the bus.", "버스에 타."],
    "get up": ["일어나다", "I get up at seven.", "나는 일곱 시에 일어나."],
    "get out": ["나가다", "Get out of the car.", "차에서 내려."],
    "get off": ["내리다", "Get off at the next stop.", "다음 정류장에서 내려."],
    "get over": ["극복하다", "She got over her cold.", "그녀는 감기를 극복했어."],
    "get down": ["내려가다·몸을 낮추다", "Get down from the tree.", "나무에서 내려와."],
    "get away": ["도망가다·벗어나다", "The bird got away.", "새가 도망갔어."],
    "get back": ["돌아오다", "I'll get back by six.", "여섯 시까지 돌아올게."],
    "get through": ["통과하다·전화가 연결되다", "I couldn't get through to him.", "그에게 전화가 연결되지 않았어."],

    "take in": ["받아들이다·흡수하다", "Plants take in water.", "식물은 물을 흡수해."],
    "take on": ["떠맡다", "She will take on the new project.", "그녀가 새 프로젝트를 맡을 거야."],
    "take up": ["시작하다·차지하다", "He took up swimming.", "그는 수영을 시작했어."],
    "take out": ["꺼내다", "Take out your notebook.", "공책을 꺼내."],
    "take off": ["이륙하다·벗다", "The plane took off.", "비행기가 이륙했어."],
    "take over": ["인수하다", "A new manager took over.", "새 관리자가 인수했어."],
    "take down": ["내리다·기록하다", "Take down the poster.", "포스터를 내려."],
    "take away": ["가져가다·빼앗다", "Please take away the dishes.", "접시를 좀 치워 주세요."],
    "take back": ["되돌려 주다·철회하다", "I take back what I said.", "내가 한 말을 철회할게."],
    "take through": ["차근차근 안내하다", "Let me take you through the steps.", "단계별로 안내해 줄게."],

    "make in": ["~에서 만들다", "This toy is made in Korea.", "이 장난감은 한국에서 만들어져."],
    "make on": ["~에서 이익을 얻다", "They made a profit on the sale.", "그들은 판매에서 이익을 얻었어."],
    "make up": ["만들다·지어내다·화해하다", "She made up a story.", "그녀는 이야기를 지어냈어."],
    "make out": ["알아보다·이해하다", "I couldn't make out the sign.", "표지판을 알아볼 수 없었어."],
    "make off": ["달아나다", "The thief made off with the bag.", "도둑이 가방을 들고 달아났어."],
    "make over": ["새로 바꾸다·개조하다", "They made over the old room.", "그들은 낡은 방을 새로 꾸몄어."],
    "make down": ["잠자리를 펴다", "We made down a bed on the floor.", "우리는 바닥에 잠자리를 폈어.", "원어민은 보통 'make up a bed'도 써요."],
    "make away": ["가지고 달아나다", "They made away with the money.", "그들은 돈을 가지고 달아났어."],
    "make back": ["되찾다·만회하다", "I hope to make back my money.", "나는 돈을 만회하길 바라."],
    "make through": ["견디어 내다", "They made it through the storm.", "그들은 폭풍을 견뎌 냈어."],

    "put in": ["넣다·투자하다", "Put in the key.", "열쇠를 넣어."],
    "put on": ["입다·신다", "Put on your coat.", "코트를 입어."],
    "put up": ["올리다·세우다", "Put up the tent.", "텐트를 세워."],
    "put out": ["끄다", "Put out the fire.", "불을 꺼."],
    "put off": ["미루다", "Don't put off your homework.", "숙제를 미루지 마."],
    "put over": ["설명하다·전달하다", "He put his idea over well.", "그는 생각을 잘 전달했어."],
    "put down": ["내려놓다", "Put down the box.", "상자를 내려놓아."],
    "put away": ["치워 놓다", "Put away your toys.", "장난감을 치워."],
    "put back": ["제자리에 돌려놓다", "Put back the book.", "책을 제자리에 놔."],
    "put through": ["연결해 주다", "Please put me through to the manager.", "매니저에게 연결해 주세요."],

    "give in": ["굴복하다", "Don't give in so easily.", "그렇게 쉽게 굴복하지 마."],
    "give on": ["~을 향해 있다", "The balcony gives on the garden.", "발코니는 정원을 향해 있어."],
    "give up": ["포기하다", "Never give up.", "절대 포기하지 마."],
    "give out": ["나눠 주다·다 떨어지다", "They gave out free water.", "그들은 무료 물을 나눠 줬어."],
    "give off": ["내뿜다", "The flower gives off a sweet smell.", "그 꽃은 달콤한 냄새를 내뿜어."],
    "give over": ["넘겨주다·그만두다", "Give over the key to me.", "열쇠를 나에게 넘겨줘."],
    "give down": ["물려주다 (드묾)", "She gave down her old coat to her sister.", "그녀는 낡은 코트를 동생에게 물려줬어.", "원어민은 보통 'hand down'을 써요."],
    "give away": ["거저 주다·누설하다", "He gave away his old books.", "그는 낡은 책을 거저 줬어."],
    "give back": ["돌려주다", "Give back my pen.", "내 펜 돌려줘."],
    "give through": ["~을 통해 기부하다", "They gave through a local charity.", "그들은 지역 자선단체를 통해 기부했어."],

    "go in": ["들어가다", "Go in and sit down.", "들어가서 앉아."],
    "go on": ["계속하다·일어나다", "Please go on.", "계속해 주세요."],
    "go up": ["올라가다·오르다", "Prices go up every year.", "물가는 해마다 올라."],
    "go out": ["나가다·꺼지다", "The lights went out.", "불이 꺼졌어."],
    "go off": ["울리다·폭발하다", "My alarm went off.", "알람이 울렸어."],
    "go over": ["넘어가다·검토하다", "Let's go over the plan.", "계획을 검토하자."],
    "go down": ["내려가다·줄다", "The sun goes down.", "해가 져."],
    "go away": ["떠나다", "Go away and leave me alone.", "저리 가서 나 좀 혼자 두세요."],
    "go back": ["돌아가다", "Let's go back home.", "집으로 돌아가자."],
    "go through": ["통과하다·겪다", "She went through a hard time.", "그녀는 힘든 시기를 겪었어."],

    "come in": ["들어오다", "Come in, please.", "들어오세요."],
    "come on": ["어서·전원이 켜지다", "Come on, we're late!", "어서, 늦었어!"],
    "come up": ["올라오다·일어나다", "A problem came up.", "문제가 생겼어."],
    "come out": ["나오다·출간되다", "The moon came out.", "달이 나왔어."],
    "come off": ["떨어지다·성사되다", "The handle came off.", "손잡이가 떨어졌어."],
    "come over": ["들르다·건너오다", "Come over for dinner.", "저녁 먹으러 들러."],
    "come down": ["내려오다", "Come down from there.", "거기서 내려와."],
    "come away": ["떨어져 나오다", "The label came away easily.", "라벨이 쉽게 떨어져 나왔어."],
    "come back": ["돌아오다", "Come back soon.", "빨리 돌아와."],
    "come through": ["해내다·연락이 오다", "He came through with the money.", "그가 돈을 갖고 왔어."],

    "keep in": ["마음에 두다", "Keep in mind that practice makes perfect.", "연습이 완벽을 만든다는 걸 마음에 둬."],
    "keep on": ["계속하다", "Keep on trying.", "계속 노력해."],
    "keep up": ["따라가다·유지하다", "Keep up with the class.", "수업을 따라가."],
    "keep out": ["들어오지 못하게 하다", "Keep out of the garden.", "정원에 들어오지 마."],
    "keep off": ["멀리하다·피하다", "Keep off the grass.", "잔디를 밟지 마."],
    "keep over": ["남겨 두다", "Keep over some soup for tomorrow.", "내일 먹을 수프를 좀 남겨 둬."],
    "keep down": ["억제하다·낮추다", "Keep your voice down.", "목소리를 낮춰."],
    "keep away": ["떨어져 있게 하다", "Keep away from the fire.", "불에서 떨어져 있어."],
    "keep back": ["막다·숨기다", "Keep back the crowd.", "사람들을 막아."],
    "keep through": ["~동안 계속 유지하다", "Keep the fire through the night.", "밤새 불을 유지해.", "보통 'keep ... through' 꼴로 써요."],

    "turn in": ["제출하다", "Turn in your homework.", "숙제를 내."],
    "turn on": ["켜다", "Turn on the light.", "불을 켜."],
    "turn up": ["소리를 높이다·나타나다", "Turn up the music.", "음악 소리를 키워."],
    "turn out": ["밝혀지다", "It turned out to be true.", "그것은 사실로 밝혀졌어."],
    "turn off": ["끄다", "Turn off the TV.", "TV를 꺼."],
    "turn over": ["뒤집다·넘기다", "Turn over the page.", "페이지를 넘겨."],
    "turn down": ["낮추다·거절하다", "Turn down the radio.", "라디오 소리를 줄여."],
    "turn away": ["돌아서다·외면하다", "She turned away in tears.", "그녀는 눈물을 흘리며 돌아섰어."],
    "turn back": ["되돌아가다", "Turn back, the road is closed.", "되돌아가, 길이 막혔어."],
    "turn through": ["책장을 넘기며 읽다", "He turned through the magazine.", "그는 잡지를 넘기며 읽었어.", "보통 'turn the pages'로 써요."],

    "look in": ["들르다·안을 들여다보다", "Look in on your grandma.", "할머니를 들러 봐."],
    "look on": ["지켜보다", "They looked on as the game went on.", "그들은 경기를 지켜봤어."],
    "look up": ["찾아보다·올려다보다", "Look up the word.", "그 단어를 찾아봐."],
    "look out": ["조심하다·밖을 보다", "Look out! A car is coming.", "조심해! 차가 와."],
    "look off": ["눈을 돌리다", "He looked off to the side.", "그는 옆으로 눈을 돌렸어."],
    "look over": ["검토하다", "Look over the report.", "보고서를 검토해."],
    "look down": ["내려다보다·경시하다", "Don't look down on others.", "남을 깔보지 마."],
    "look away": ["눈을 돌리다", "Look away from the screen.", "화면에서 눈을 떼."],
    "look back": ["돌아보다", "Look back on your childhood.", "어린 시절을 돌아봐."],
    "look through": ["훑어보다·통해 보다", "Look through the window.", "창문으로 들여다봐."],

    "bring in": ["들여오다·데려오다", "Bring in the boxes.", "상자들을 들여와."],
    "bring on": ["일으키다·불러오다", "Stress can bring on a headache.", "스트레스는 두통을 일으킬 수 있어."],
    "bring up": ["키우다·화제를 꺼내다", "She brought up three children.", "그녀는 세 아이를 키웠어."],
    "bring out": ["꺼내다·끌어내다", "Bring out the best in you.", "네 안의 최고를 끌어내."],
    "bring off": ["해내다", "He brought off a great victory.", "그는 큰 승리를 해냈어."],
    "bring over": ["데려오다·가져오다", "Bring over your friend.", "친구를 데려와."],
    "bring down": ["내리다·무너뜨리다", "Bring down the price.", "가격을 낮춰."],
    "bring away": ["가지고 가다 (드묾)", "Bring away the cup when you leave.", "나갈 때 컵을 가지고 가.", "보통 'take away'를 써요."],
    "bring back": ["가져오다·되살리다", "Bring back my book.", "내 책 가져와."],
    "bring through": ["무사히 돕다", "The doctor brought him through.", "의사가 그를 무사히 살려 냈어."],

    "set in": ["시작되다·들어서다", "Winter set in early.", "겨울이 일찍 시작됐어."],
    "set on": ["공격하다·결심하게 하다", "The dog set on the stranger.", "개가 낯선 사람에게 달려들었어."],
    "set up": ["세우다·설치하다", "Set up the tent.", "텐트를 설치해."],
    "set out": ["출발하다·시작하다", "We set out at dawn.", "우리는 새벽에 출발했어."],
    "set off": ["출발하다·폭발시키다", "They set off early.", "그들은 일찍 출발했어."],
    "set over": ["관리하도록 맡기다", "She set a coach over the new players.", "그녀는 새 선수들 위에 코치를 두었어."],
    "set down": ["내려놓다·기록하다", "Set down your bag.", "가방을 내려놔."],
    "set away": ["따로 떼어 두다 (드묾)", "Set away some money for the trip.", "여행을 위해 돈을 좀 떼어 둬.", "보통 'set aside'를 써요."],
    "set back": ["지연시키다", "The rain set back the game.", "비가 경기를 늦췄어."],
    "set through": ["끝까지 밀고 나가다 (드묾)", "She set the plan through the final check.", "그녀는 계획을 마지막 점검까지 밀고 나갔어.", "보통 'carry through'를 써요."]
  };

  var COMBOS = {};
  var COMBOS_LIST = [];
  VERBS.forEach(function (v) {
    PREPS.forEach(function (p) {
      var key = v.id + " " + p.id;
      var row = RAW[key];
      if (!row) return;
      var item = {
        key: key, verb: v.id, prep: p.id, label: v.id + " " + p.id,
        ko: row[0], en: row[1], exKo: row[2], note: row[3] || "",
        rare: !!row[3]
      };
      COMBOS[key] = item;
      COMBOS_LIST.push(item);
    });
  });

  function combo(verb, prep) {
    var v = typeof verb === "string" ? verb : (verb && verb.verb);
    var p = typeof prep === "string" ? prep : (prep && prep.prep);
    return COMBOS[v + " " + p] || COMBOS_LIST[0];
  }
  function comboByKey(key) { return COMBOS[key] || COMBOS_LIST[0]; }
  function combosForVerb(v) { return COMBOS_LIST.filter(function (c) { return c.verb === v; }); }
  function combosForPrep(p) { return COMBOS_LIST.filter(function (c) { return c.prep === p; }); }

  /** 말하기 퀴즈 덱 — 한국어 뜻을 보고 12×10 조합 중 알맞은 것을 고릅니다. */
  function quizDeck(count, opts) {
    var o = opts || {};
    var n = Math.max(1, Math.min(20, Number(count) || 5));
    var pool = COMBOS_LIST.filter(function (c) {
      if (o.verb && c.verb !== o.verb) return false;
      if (o.prep && c.prep !== o.prep) return false;
      return true;
    });
    if (!pool.length) pool = COMBOS_LIST.slice();
    var picked = shuffle(pool).slice(0, n);
    return picked.map(function (c) {
      var others = shuffle(COMBOS_LIST.filter(function (x) { return x.key !== c.key; })).slice(0, 3);
      var opts4 = shuffle([c].concat(others));
      return {
        key: c.key, ko: c.ko, en: c.en, exKo: c.exKo,
        prompt: "‘" + c.ko + "’에 맞는 조합은?",
        options: opts4.map(function (x) { return { key: x.key, label: x.label }; }),
        answer: opts4.indexOf(c)
      };
    });
  }
  function checkQuiz(q, pickIndex) {
    return !!q && pickIndex === q.answer;
  }

  global.KING_NOESEGIM = {
    CARDS: CARDS,
    cardById: cardById,
    matchQuiz: matchQuiz,
    checkMatch: checkMatch,
    WAVE_LEN: WAVE_LEN,
    WAVE_ITEMS: WAVE_ITEMS,
    waveItemById: waveItemById,
    wordTokens: wordTokens,
    stressPattern: stressPattern,
    nativeWave: nativeWave,
    simulateMine: simulateMine,
    nativeSeconds: nativeSeconds,
    simulateSeconds: simulateSeconds,
    waveSvg: waveSvg,
    compareWaves: compareWaves,
    VERBS: VERBS,
    PREPS: PREPS,
    COMBOS: COMBOS,
    COMBOS_LIST: COMBOS_LIST,
    combo: combo,
    comboByKey: comboByKey,
    combosForVerb: combosForVerb,
    combosForPrep: combosForPrep,
    quizDeck: quizDeck,
    checkQuiz: checkQuiz
  };
})(typeof window !== "undefined" ? window : globalThis);
