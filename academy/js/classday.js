/* 킹아카데미 — 🏫 클래스데이(Classday) 전과목 팩 로직 (DOM에 의존하지 않음)
 *  1) 전과목 '쌍둥이 문항 & 유사문제' 자동 생성 엔진
 *  2) '백지테스트' 자동 채점(키워드 대조) & 1:1 밀착 코칭 리포트
 *  3) '온라인 관리형 독서실' 공부 시간 계산 · A4 쌍둥이 오답 학습지 묶음
 */
(function (global) {
  "use strict";

  function ACAD() { return global.KING_ACADEMY || {}; }
  function CD() { return ACAD().classday || {}; }
  function fixMap() { return CD().fix || {}; }
  function poolOf(opts) {
    if (opts && opts.pool) return opts.pool;
    if (global.KingAcademy && typeof global.KingAcademy.pool === "function") return global.KingAcademy.pool();
    return [];
  }

  /* ---------------- 작은 도우미 ---------------- */
  function rngOf(seed) {
    if (typeof seed === "number" && isFinite(seed)) {
      var s = Math.floor(seed) % 2147483647;
      if (s <= 0) s += 2147483646;
      return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    }
    return Math.random;
  }
  function ri(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
  function pickOne(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffleR(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function fmt(n) { return String(Math.round(n * 1000) / 1000); }
  function fmt2(n) { return String(Math.round(n * 100) / 100); }
  function uniq(list) {
    var out = [];
    list.forEach(function (x) { if (x !== null && x !== undefined && out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  function shuffleChoices(rng, choices, answer) {
    var correct = choices[answer];
    var arr = shuffleR(rng, choices);
    return { choices: arr, answer: arr.indexOf(correct) };
  }
  /** 정답 1개 + 오답 3개를 섞어 4지선다를 만듭니다. */
  function mcq(rng, correct, wrongs) {
    var cs = uniq((wrongs || []).filter(function (w) { return String(w) !== String(correct); }));
    var arr = shuffleR(rng, [correct].concat(cs.slice(0, 3)));
    return { choices: arr, answer: arr.indexOf(correct) };
  }

  /* ---------------- 자료 접근 ---------------- */
  function blankSheets() { return CD().blankSheets || []; }
  function sheetById(id) {
    var list = blankSheets();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function sheetsBySubject(sid) {
    if (!sid || sid === "all") return blankSheets();
    return blankSheets().filter(function (s) { return s.subject === sid; });
  }
  function studyMissions() { return CD().studyMissions || []; }
  function studyGoals() { return CD().studyGoals || [15, 25, 50, 90]; }
  function typeTags() { return CD().typeTags || []; }

  /* ---------------- 유형 태그 (개념·원리·응용) ---------------- */
  function typeTagOf(item, spec) {
    if (spec && spec.tag) return spec.tag;
    if (!item) return "개념";
    if (item.subject === "math") {
      if (/넓이|둘레|배는|큰 수|시간|시계|지름|약수가/.test(item.q || "")) return "응용";
      return "원리";
    }
    if (item.subject === "eng") {
      return /뜻은\?|뜻으로|영어로|언제|무엇/.test(item.q || "") ? "개념" : "원리";
    }
    if (item.skill === "실험 예측" || item.skill === "자료 읽기") return "응용";
    if (item.skill === "개념" || item.skill === "어휘" || item.skill === "속담" || item.skill === "독해") return "개념";
    if (item.skill === "시대 흐름") return "원리";
    return "개념";
  }

  /* ---------------- 수학 숫자 변형 ---------------- */
  function suffixOf(str) {
    var m = /(\d+(?:\.\d+)?)([^\d]*)$/.exec(String(str || ""));
    return m ? m[2] : "";
  }
  function numSpec(qText, ans, cands, suffix, why, tag, note) {
    var correct = fmt(ans) + (suffix || "");
    var wrongs = [];
    (cands || []).forEach(function (c) {
      if (!isFinite(c) || c < 0) return;
      var t = fmt(c) + (suffix || "");
      if (t !== correct && wrongs.indexOf(t) < 0) wrongs.push(t);
    });
    var k = 1;
    while (wrongs.length < 3) {
      var v = ans + (k % 2 ? 1 : -1) * Math.ceil(k / 2);
      k++;
      if (v < 0) continue;
      var t2 = fmt(v) + (suffix || "");
      if (t2 !== correct && wrongs.indexOf(t2) < 0) wrongs.push(t2);
    }
    return { q: qText, correct: correct, wrong: wrongs.slice(0, 3), why: why, tag: tag || "원리", note: note || "" };
  }

  function mathOne(q, rng) {
    var m, a, b, c, d, ans, suffix, cands, correct, wrongs, p, qq, k, n, sum, total;
    /* 덧셈: 345 + 278 = ? */
    m = /^(\d+)\s*\+\s*(\d+)\s*=\s*\?$/.exec(q);
    if (m) {
      a = ri(rng, 120, 880); b = ri(rng, 120, 880); ans = a + b;
      cands = [ans + 10, ans - 10, ans + 100, ans - 100, ans + 1];
      var carry = ((a % 10) + (b % 10)) >= 10 || ((Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10)) >= 10;
      return numSpec(a + " + " + b + " = ?", ans, cands, "", a + " + " + b + " = " + ans + "입니다." + (carry ? " 받아올림에 주의해요." : " 각 자리를 맞추어 더했어요."), "원리", "같은 덧셈 구조, 숫자만 바꾼 쌍둥이");
    }
    /* 뺄셈: 900 - 468 = ? */
    m = /^(\d+)\s*[-−]\s*(\d+)\s*=\s*\?$/.exec(q);
    if (m) {
      a = ri(rng, 320, 980); b = ri(rng, 110, a - 60); ans = a - b;
      cands = [ans + 10, ans - 10, ans + 100, ans - 100, ans + 1];
      return numSpec(a + " − " + b + " = ?", ans, cands, "", a + " − " + b + " = " + ans + "입니다. 자리끼리 맞추어 빼요.", "원리", "같은 뺄셈 구조, 숫자만 바꾼 쌍둥이");
    }
    /* 곱셈: 23 × 4 = ? */
    m = /^(\d+)\s*[×x]\s*(\d+)\s*=\s*\?$/.exec(q);
    if (m) {
      a = ri(rng, 11, 49); b = ri(rng, 2, 9); ans = a * b;
      cands = [a * b + a, a * b - a, a * b + 10, a * b - 10, a * b + 1];
      return numSpec(a + " × " + b + " = ?", ans, cands, "", a + " × " + b + " = " + ans + "입니다. " + Math.floor(a / 10) + "0×" + b + "=" + (Math.floor(a / 10) * 10 * b) + ", " + (a % 10) + "×" + b + "=" + ((a % 10) * b) + "을 더했어요.", "원리", "같은 곱셈 구조, 숫자만 바꾼 쌍둥이");
    }
    /* 나눗셈: 96 ÷ 8 = ? */
    m = /^(\d+)\s*÷\s*(\d+)\s*=\s*\?$/.exec(q);
    if (m) {
      b = ri(rng, 2, 9); k = ri(rng, 11, 19); a = b * k; ans = k;
      cands = [k + 1, k - 1, k + 2, k - 2, k + 10];
      return numSpec(a + " ÷ " + b + " = ?", ans, cands, "", b + "×" + k + "=" + a + "이므로 " + a + "÷" + b + "=" + k + "입니다.", "원리", "같은 나눗셈 구조, 숫자만 바꾼 쌍둥이");
    }
    /* 같은 크기의 분수: 1/2과 같은 크기의 분수는? */
    m = /^(\d+)\/(\d+)과 같은 크기의 분수는\?$/.exec(q);
    if (m) {
      var bases = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]];
      var base = pickOne(rng, bases); p = base[0]; qq = base[1];
      var mult = ri(rng, 2, 3);
      correct = (p * mult) + "/" + (qq * mult);
      wrongs = [];
      var wp = [[p + 1, qq], [p, qq + 1], [p + 1, qq + 1], [p * mult + 1, qq * mult], [p, qq - 1], [p + 2, qq]];
      wp.forEach(function (f) {
        if (f[0] <= 0 || f[1] <= 1 || f[0] >= f[1]) return;
        if (f[0] * qq === p * f[1]) return;
        var t = f[0] + "/" + f[1];
        if (t !== correct && wrongs.indexOf(t) < 0) wrongs.push(t);
      });
      return { q: p + "/" + qq + "과 같은 크기의 분수는?", correct: correct, wrong: wrongs.slice(0, 3), why: "분모와 분자에 같은 " + mult + "을 곱하면 " + correct + "입니다.", tag: "원리", note: "기준 분수와 곱한 수를 바꾼 쌍둥이" };
    }
    /* 소수 덧셈: 0.7 + 0.25 = ? */
    if (/^\d+\.\d+\s*\+\s*\d+\.\d+\s*=\s*\?$/.test(q)) {
      var a10 = ri(rng, 2, 9) * 10; var bh = ri(rng, 1, 18) * 5;
      total = a10 + bh; correct = fmt2(total / 100);
      var mis = fmt2((a10 / 10 + bh) / 100);
      wrongs = uniq([mis, fmt2((total + 10) / 100), fmt2((total - 10) / 100), fmt2((total + 5) / 100), fmt2((total - 5) / 100)])
        .filter(function (x) { return Number(x) > 0 && x !== correct; });
      return { q: fmt2(a10 / 100) + " + " + fmt2(bh / 100) + " = ?", correct: correct, wrong: wrongs.slice(0, 3), why: fmt2(a10 / 100) + " + " + fmt2(bh / 100) + " = " + correct + "입니다. 소수점 자리를 맞추어 같은 자리끼리 더해요.", tag: "원리", note: "소수 자리만 바꾼 쌍둥이" };
    }
    /* 규칙 찾기: 2, 5, 8, 11, □ */
    m = /^(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*□/.exec(q);
    if (m) {
      var s0 = ri(rng, 1, 9), dd = ri(rng, 2, 6);
      var terms = [s0, s0 + dd, s0 + 2 * dd, s0 + 3 * dd];
      ans = s0 + 4 * dd;
      cands = [ans + 1, ans - 1, ans + dd, ans - dd, ans + 2];
      return numSpec(terms.join(", ") + ", □ 에 들어갈 수는?", ans, cands, "", dd + "씩 커지는 규칙이므로 " + ans + "입니다.", "원리", "시작 수와 규칙을 바꾼 쌍둥이");
    }
    /* 둘레 → 한 변 */
    m = /^둘레가 (\d+)cm인 정사각형의 한 변은\?$/.exec(q);
    if (m) {
      var side = ri(rng, 4, 15); a = side * 4; ans = side; suffix = "cm";
      cands = [side * 2, a, side + 1, side - 1, a + 4];
      return numSpec("둘레가 " + a + "cm인 정사각형의 한 변은?", ans, cands, suffix, a + "÷4=" + side + "cm입니다.", "응용", "둘레 숫자만 바꾼 쌍둥이");
    }
    /* 직사각형 넓이 */
    m = /^가로 (\d+)cm, 세로 (\d+)cm인 직사각형의 넓이는\?$/.exec(q);
    if (m) {
      var w = ri(rng, 4, 12), h = ri(rng, 3, 9);
      if (w === h) h = h >= 9 ? h - 1 : h + 1;
      ans = w * h; suffix = "cm²";
      cands = [2 * (w + h), w + h, ans + w, Math.round(ans / 2), ans + 2];
      return numSpec("가로 " + w + "cm, 세로 " + h + "cm인 직사각형의 넓이는?", ans, cands, suffix, "넓이는 가로×세로이므로 " + w + "×" + h + "=" + ans + "cm²입니다.", "응용", "가로·세로 숫자만 바꾼 쌍둥이");
    }
    /* 배 */
    m = /^(\d+)의 (\d+)배는\?$/.exec(q);
    if (m) {
      a = ri(rng, 2, 9); b = ri(rng, 2, 9); ans = a * b;
      cands = [a + b, ans + a, ans - b, ans + 10, ans - 1];
      return numSpec(a + "의 " + b + "배는?", ans, cands, "", a + "×" + b + "=" + ans + "입니다.", "원리", "숫자만 바꾼 쌍둥이");
    }
    /* ~보다 큰 수 */
    m = /^(\d+)보다 (\d+) 큰 수는\?$/.exec(q);
    if (m) {
      a = ri(rng, 25, 90); b = ri(rng, 11, 40); ans = a + b;
      cands = [a - b, ans + 10, ans - 10, ans + 1, a + b + 9];
      return numSpec(a + "보다 " + b + " 큰 수는?", ans, cands, "", a + "+" + b + "=" + ans + "입니다.", "원리", "숫자만 바꾼 쌍둥이");
    }
    /* 시간 → 분 */
    m = /^(\d+)시간 (\d+)분은 몇 분인가요\?$/.exec(q);
    if (m) {
      var hh = ri(rng, 1, 4), mm = ri(rng, 1, 10) * 5; ans = hh * 60 + mm;
      cands = [hh * 100 + mm, ans + 60, ans - 60, ans + 10, ans - 10];
      return numSpec(hh + "시간 " + mm + "분은 몇 분인가요?", ans, cands, "분", hh + "×60+" + mm + "=" + ans + "분입니다.", "응용", "시간·분 숫자만 바꾼 쌍둥이");
    }
    /* 가장 큰 수 */
    if (/^다음 중 가장 큰 수는\?$/.test(q)) {
      var big = ri(rng, 6, 9) / 10;
      var smalls = [ri(rng, 1, 9) / 100, (10 + ri(rng, 1, 9)) / 100, ri(rng, 10, 99) / 1000];
      var nums = uniq([big, smalls[0], smalls[1], smalls[2]]).filter(function (x) { return x < big; });
      var picked = [big].concat(shuffleR(rng, nums).slice(0, 3));
      correct = fmt(big);
      wrongs = picked.slice(1).map(fmt);
      return { q: "다음 중 가장 큰 수는?", correct: correct, wrong: wrongs, why: correct + "가 가장 큽니다. 자릿수를 맞추어 비교해요.", tag: "원리", note: "비교할 소수들을 새로 만든 쌍둥이" };
    }
    /* 분수 → 소수 */
    m = /^분수 (\d+)\/(\d+)을 소수로 나타내면\?$/.exec(q);
    if (m) {
      var fr = [[1, 2, 0.5], [1, 4, 0.25], [3, 4, 0.75], [1, 5, 0.2], [2, 5, 0.4], [3, 5, 0.6], [4, 5, 0.8]];
      var f = pickOne(rng, fr); p = f[0]; qq = f[1]; var dec = f[2];
      correct = fmt(dec);
      wrongs = uniq([fmt("0." + p + "" + qq), fmt(dec + 0.1), fmt(dec - 0.1), fmt(dec + 0.05), fmt(dec - 0.05)])
        .filter(function (x) { return Number(x) > 0 && x !== correct; });
      return { q: "분수 " + p + "/" + qq + "을 소수로 나타내면?", correct: correct, wrong: wrongs.slice(0, 3), why: p + "÷" + qq + "=" + correct + "입니다.", tag: "원리", note: "분수만 바꾼 쌍둥이" };
    }
    /* 약수가 2개뿐인 수 (소수) */
    if (/약수가 2개뿐인 수를 무엇이라고 하나요\?/.test(q)) {
      var primes = [7, 11, 13, 17, 19];
      var comps = [9, 12, 15, 21, 25, 27, 49];
      var pr = pickOne(rng, primes);
      return { q: "다음 중 약수가 2개뿐인 수는?", correct: String(pr), wrong: shuffleR(rng, comps).slice(0, 3).map(String), why: pr + "는 1과 자기 자신만 약수로 가지므로 소수입니다.", tag: "응용", note: "개념을 숫자 고르기로 바꾼 쌍둥이" };
    }
    /* 원 지름 → 반지름 */
    m = /^원의 지름이 (\d+)cm일 때 반지름은\?$/.exec(q);
    if (m) {
      d = ri(rng, 3, 10) * 2; ans = d / 2; suffix = "cm";
      cands = [d, d * 2, ans / 2, ans + 1, ans - 1];
      return numSpec("원의 지름이 " + d + "cm일 때 반지름은?", ans, cands, suffix, "반지름은 지름의 절반이므로 " + d + "÷2=" + ans + "cm입니다.", "응용", "지름 숫자만 바꾼 쌍둥이");
    }
    /* a × b − c */
    m = /^(\d+)\s*×\s*(\d+)\s*[-−]\s*(\d+)\s*=\s*\?$/.exec(q);
    if (m) {
      a = ri(rng, 3, 9); b = ri(rng, 3, 9); c = ri(rng, 2, 9); ans = a * b - c;
      if (ans <= 0) { c = 2; ans = a * b - c; }
      cands = [a * b + c, a * b, ans + 1, ans - 1, ans + a];
      return numSpec(a + " × " + b + " − " + c + " = ?", ans, cands, "", "곱셈을 먼저 해서 " + (a * b) + "−" + c + "=" + ans + "입니다.", "원리", "숫자만 바꾼 쌍둥이");
    }
    /* (a + b) ÷ c */
    m = /^\((\d+) \+ (\d+)\) ÷ (\d+) = \?$/.exec(q);
    if (m) {
      c = ri(rng, 2, 9); k = ri(rng, 3, 9); b = ri(rng, 2, 9); a = c * k - b;
      if (a < 2) { a = c * k + b; }
      sum = a + b; ans = sum / c;
      cands = [sum, ans + 1, ans - 1, ans + 2, a + b / c];
      return numSpec("(" + a + " + " + b + ") ÷ " + c + " = ?", ans, cands, "", "괄호 안을 먼저 계산하면 " + sum + "÷" + c + "=" + ans + "입니다.", "원리", "숫자만 바꾼 쌍둥이");
    }
    /* 같은 분모 분수 덧셈 */
    m = /^(\d+)\/(\d+) \+ (\d+)\/(\d+) = \?$/.exec(q);
    if (m) {
      qq = ri(rng, 3, 8); p = ri(rng, 1, qq - 2); var p2 = ri(rng, 1, Math.max(1, qq - p - 1));
      if (p + p2 >= qq) p2 = Math.max(1, qq - p - 1);
      ans = p + p2; correct = ans + "/" + qq;
      wrongs = uniq([ans + "/" + (qq * 2), (ans + 1) + "/" + qq, (p * p2) + "/" + qq, ans + "/" + (qq + 1)])
        .filter(function (x) { return x !== correct; });
      return { q: p + "/" + qq + " + " + p2 + "/" + qq + " = ?", correct: correct, wrong: wrongs.slice(0, 3), why: "분모가 같을 때는 분자끼리 더해요. " + p + "+" + p2 + "=" + ans + "이므로 " + correct + "입니다.", tag: "원리", note: "분수 숫자만 바꾼 쌍둥이" };
    }
    /* 시계 긴바늘 */
    m = /^시계가 (\d+)시 (\d+)분일 때 긴바늘이 가리키는 수는\?$/.exec(q);
    if (m) {
      var hour = ri(rng, 1, 12); var minute = ri(rng, 1, 11) * 5; ans = minute / 5;
      cands = [hour, 12, ans + 3 > 12 ? ans - 9 : ans + 3, ans + 1, ans - 1];
      return numSpec("시계가 " + hour + "시 " + minute + "분일 때 긴바늘이 가리키는 수는?", ans, cands, "", minute + "분이면 긴바늘이 " + ans + "을 가리킵니다. (5분에 1칸)", "응용", "시각만 바꾼 쌍둥이");
    }
    return null;
  }

  function mathSpecs(item, rng, res, fix) {
    if (fix) return; /* 고정 사실 문항은 보정 자료로 충분 */
    var q0 = String(item.q || "");
    var t = null, s = null;
    for (var i = 0; i < 6; i++) { var g = mathOne(q0, rng); if (g && g.q !== q0) { t = g; break; } }
    if (!t) t = mathOne(q0, rng);
    if (t) res.twins.push(t);
    for (var j = 0; j < 6; j++) { var g2 = mathOne(q0, rng); if (g2 && g2.q !== q0 && (!t || g2.q !== t.q)) { s = g2; break; } }
    if (!s) s = mathOne(q0, rng);
    if (s) {
      s.note = "같은 풀이 구조를 다른 숫자로 한 번 더 (유사 문항)";
      res.similars.push(s);
    }
  }

  /* ---------------- 국어 ---------------- */
  function korSpecs(item, rng, res, fix) {
    if (item.readingId) return; /* 문해력은 readingSpecs에서 */
    var id = item.id || "";
    var kor = ACAD().kor || {};

    /* 어휘: kor-word-N */
    var mw = /^kor-word-(\d+)$/.exec(id);
    if (mw) {
      var wi = Number(mw[1]);
      var word = (kor.words || [])[wi];
      if (word) {
        var allWords = kor.words || [];
        var otherMean = shuffleR(rng, allWords.filter(function (w) { return w.w !== word.w; })).slice(0, 3).map(function (w) { return w.mean; });
        res.twins.push({
          q: "뜻이 ‘" + word.mean + "’인 낱말은?", correct: word.w, wrong: shuffleR(rng, allWords.filter(function (w) { return w.w !== word.w; })).slice(0, 3).map(function (w) { return w.w; }),
          why: "‘" + word.w + "’는 " + word.mean + " — " + word.ex, tag: "개념", note: "뜻 → 낱말 방향으로 뒤집은 쌍둥이"
        });
        var otherEx = shuffleR(rng, allWords.filter(function (w) { return w.w !== word.w; })).slice(0, 3).map(function (w) { return w.ex; });
        res.twins.push({
          q: "‘" + word.w + "’가 쓰인 문장으로 알맞은 것은?", correct: word.ex, wrong: otherEx,
          why: "‘" + word.w + "’는 " + word.mean + ". 예: " + word.ex, tag: "응용", note: "예문 상황으로 바꾼 쌍둥이"
        });
        if (!res.similars.length) {
          var sim = similarFromPool(item, rng, "kor-word-");
          if (sim) res.similars.push(sim);
        }
      }
      return;
    }

    /* 속담: kor-prov-N */
    var mp = /^kor-prov-(\d+)$/.exec(id);
    if (mp) {
      var pi = Number(mp[1]);
      var prov = (kor.proverbs || [])[pi];
      if (prov) {
        var allP = kor.proverbs || [];
        res.twins.push({
          q: "뜻이 ‘" + prov.mean + "’인 속담은?", correct: prov.s, wrong: shuffleR(rng, allP.filter(function (p) { return p.s !== prov.s; })).slice(0, 3).map(function (p) { return p.s; }),
          why: "‘" + prov.s + "’ — " + prov.mean, tag: "개념", note: "뜻 → 속담 방향으로 뒤집은 쌍둥이"
        });
        var pMeans = allP.filter(function (p) { return p.s !== prov.s; }).map(function (p) { return p.mean; });
        res.twins.push({
          q: "속담 ‘" + prov.s + "’의 뜻으로 알맞은 것은?", correct: prov.mean, wrong: shuffleR(rng, pMeans).slice(0, 3),
          why: prov.s + " — " + prov.mean, tag: "개념", note: "발문과 보기를 새로 섞은 쌍둥이"
        });
        if (!res.similars.length) {
          var simP = similarFromPool(item, rng, "kor-prov-");
          if (simP) res.similars.push(simP);
        }
      }
      return;
    }

    /* 받아쓰기: kor-dict-N → 보정 twin + 다른 문장 similar */
    var md = /^kor-dict-(\d+)$/.exec(id);
    if (md && fix && fix.twin) {
      var other = (kor.dictation || []).filter(function (d) { return "kor-dict-" + (kor.dictation || []).indexOf(d) !== id; });
      var others = (kor.dictation || []).filter(function (d, i) { return "kor-dict-" + i !== id; });
      if (others.length) {
        var dd = pickOne(rng, others);
        var otherTexts = shuffleR(rng, (kor.dictation || []).filter(function (d) { return d.text !== dd.text; })).slice(0, 3).map(function (d) { return d.text; });
        res.similars.push({
          q: "문장을 듣고 맞게 적은 것을 고르세요.", correct: dd.text, wrong: otherTexts,
          why: "들은 문장: " + dd.text, tag: "개념", note: "같은 받아쓰기 유형, 다른 문장"
        });
      }
      return;
    }

    /* 지문 독해: kor-kor-pN-qM */
    var mg = /^kor-kor-(p\d+)-q(\d+)$/.exec(id);
    if (mg && item.passageId) {
      var p = null;
      (kor.passages || []).forEach(function (x) { if (x.id === item.passageId) p = x; });
      if (p) {
        var others1 = (kor.passages || []).filter(function (x) { return x.id !== p.id; });
        var foreignKw = [];
        others1.forEach(function (x) { (x.keywords || []).forEach(function (k) { if ((p.keywords || []).indexOf(k) < 0) foreignKw.push(k); }); });
        var fk = pickOne(rng, foreignKw);
        var ownKws = shuffleR(rng, p.keywords || []).slice(0, 3);
        res.twins.push({
          q: "‘" + p.title + "’ 글에 나오지 않는 낱말은?", correct: fk, wrong: ownKws,
          why: "‘" + p.title + "’의 핵심 낱말은 " + (p.keywords || []).join(", ") + "입니다.", tag: "개념", note: "지문 핵심 낱말로 만든 쌍둥이"
        });
        res.twins.push({
          q: "‘" + p.title + "’ 글의 중심 내용으로 가장 알맞은 것은?", correct: p.intro, wrong: shuffleR(rng, others1.map(function (x) { return x.intro; })).slice(0, 3),
          why: "이 글은 " + p.intro + "을(를) 담은 " + (p.kind || "글") + "입니다.", tag: "개념", note: "지문 요약으로 만든 쌍둥이"
        });
        /* 유사: 같은 지문의 다른 문항 */
        var othersQ = (p.questions || []).map(function (q, i) { return { q: q.q, choices: q.choices, answer: q.answer, why: q.why, idx: i }; })
          .filter(function (x) { return "kor-" + p.id + "-q" + x.idx !== id; });
        if (othersQ.length) {
          var oq = pickOne(rng, othersQ);
          res.similars.push({ q: oq.q, correct: oq.choices[oq.answer], wrong: oq.choices.filter(function (c, ci) { return ci !== oq.answer; }), why: oq.why, tag: "개념", note: "같은 지문의 다른 문항으로 한 번 더 확인" });
        }
      }
    }
  }

  /* ---------------- 문해력 읽기 (read-rd-...) ---------------- */
  function readingSpecs(item, rng, res, fix) {
    var readings = ACAD().readings || [];
    var r = null;
    readings.forEach(function (x) { if (x.id === item.readingId) r = x; });
    if (!r) return;
    var allWords = [];
    readings.forEach(function (x) { (x.words || []).forEach(function (w) { if (w.w !== "") allWords.push(w); }); });
    var words = r.words || [];
    if (words.length) {
      var w = pickOne(rng, words);
      var wrongMeans = shuffleR(rng, allWords.filter(function (x) { return x.mean !== w.mean; })).slice(0, 3).map(function (x) { return x.mean; });
      res.twins.push({
        q: "‘" + r.title + "’ 글에 나온 ‘" + w.w + "’의 뜻으로 알맞은 것은?", correct: w.mean, wrong: wrongMeans,
        why: "‘" + w.w + "’는 " + w.mean + "입니다.", tag: "개념", note: "글의 낱말 풀이로 만든 쌍둥이"
      });
    }
    var others = readings.filter(function (x) { return x.id !== r.id; });
    res.twins.push({
      q: "‘" + r.title + "’ 글의 주제로 가장 알맞은 것은?", correct: r.intro, wrong: shuffleR(rng, others.map(function (x) { return x.intro; })).slice(0, 3),
      why: "이 글은 " + r.intro + "을(를) 다룬 " + (r.kind || "글") + "입니다.", tag: "개념", note: "글의 주제로 만든 쌍둥이"
    });
    var oqs = (r.questions || []).map(function (q, i) { return { q: q.q, choices: q.choices, answer: q.answer, why: q.why, idx: i }; })
      .filter(function (x) { return "read-" + r.id + "-q" + x.idx !== item.id; });
    if (oqs.length) {
      var oq = pickOne(rng, oqs);
      res.similars.push({ q: oq.q, correct: oq.choices[oq.answer], wrong: oq.choices.filter(function (c, ci) { return ci !== oq.answer; }), why: oq.why, tag: "개념", note: "같은 글의 다른 문항으로 한 번 더 확인" });
    }
  }

  /* ---------------- 과학·사회 (개념 카드 → 쌍둥이) ---------------- */
  function unitAndConcept(item) {
    var A = ACAD();
    var isSci = item.subject === "sci";
    var isSoc = item.subject === "soc";
    if (!isSci && !isSoc) return null;
    var units = (isSci ? (A.sci && A.sci.units) : (A.soc && A.soc.units)) || [];
    var id = item.id || "";
    var m = /^(sci|soc)-(.+?)-(q|e|m)(\d+)$/.exec(id);
    if (!m) return null;
    var unitId = m[2]; var kind = m[3]; var idx = Number(m[4]);
    var unit = null;
    units.forEach(function (u) { if (u.id === unitId) unit = u; });
    if (!unit) return null;
    var sm = ((A.spotMap || {})[item.subject] || {})[unitId] || {};
    var mapArr = kind === "q" ? sm.quiz : (kind === "e" ? sm.exp : sm.mat);
    var ci = mapArr && mapArr.length ? mapArr[idx] : null;
    if (ci === null || ci === undefined) return null;
    var concept = (unit.concepts || [])[ci];
    if (!concept) return null;
    return { unit: unit, units: units, concept: concept, ci: ci };
  }

  function sciSocSpecs(item, rng, res, fix) {
    var uc = unitAndConcept(item);
    if (!uc) return;
    var A = ACAD();
    var isSci = item.subject === "sci";
    var allUnits = (isSci ? (A.sci && A.sci.units) : (A.soc && A.soc.units)) || [];
    var concepts = [];
    /* 같은 단원의 다른 개념 먼저, 모자라면 다른 단원 개념도 */
    (uc.unit.concepts || []).forEach(function (c, i) { if (i !== uc.ci) concepts.push(c); });
    allUnits.forEach(function (u) { if (u.id === uc.unit.id) return; (u.concepts || []).forEach(function (c) { concepts.push(c); }); });
    var c = uc.concept;
    var wrongTitles = shuffleR(rng, uniq(concepts.map(function (x) { return x.title; }))).slice(0, 3);
    var wrongBodies = shuffleR(rng, uniq(concepts.map(function (x) { return x.body; }))).slice(0, 3);
    res.twins.push({
      q: "다음 설명에 해당하는 개념은? " + c.body, correct: c.title, wrong: wrongTitles,
      why: c.title + " — " + c.body, tag: "개념", note: "개념 카드 설명 → 개념 이름으로 뒤집은 쌍둥이"
    });
    res.twins.push({
      q: "‘" + c.title + "’에 대한 설명으로 알맞은 것은?", correct: c.body, wrong: wrongBodies,
      why: c.title + " — " + c.body, tag: "개념", note: "개념 이름은 그대로, 보기 설명을 새로 구성한 쌍둥이"
    });
    /* 유사: 같은 단원의 다른 문항 */
    if (!res.similars.length) {
      var sim = similarFromPool(item, rng, (isSci ? "sci-" + uc.unit.id + "-" : "soc-" + uc.unit.id + "-"));
      if (sim) res.similars.push(sim);
    }
  }

  /* ---------------- 한국사 (시대별) ---------------- */
  function histSpecs(item, rng, res, fix) {
    var eras = (ACAD().hist && ACAD().hist.eras) || [];
    var id = item.id || "";
    var m = /^hist-(hist-e\d+)-q(\d+)$/.exec(id);
    if (!m) return;
    var era = null;
    eras.forEach(function (e) { if (e.id === m[1]) era = e; });
    if (!era) return;
    var others = eras.filter(function (e) { return e.id !== era.id; });
    res.twins.push({
      q: "다음 설명에 해당하는 시대는? " + era.summary, correct: era.name, wrong: shuffleR(rng, others.map(function (e) { return e.name; })).slice(0, 3),
      why: era.name + " (" + era.years + ") — " + era.summary, tag: "개념", note: "시대 요약 → 시대 이름으로 뒤집은 쌍둥이"
    });
    var myPoint = pickOne(rng, era.points || [" "]);
    var otherPoints = [];
    others.forEach(function (e) { (e.points || []).forEach(function (p) { otherPoints.push(p); }); });
    res.twins.push({
      q: "‘" + era.name + "’ 시대의 사실로 알맞은 것은?", correct: myPoint, wrong: shuffleR(rng, otherPoints).slice(0, 3),
      why: era.name + " (" + era.years + "): " + myPoint, tag: "원리", note: "시대 핵심 사실로 만든 쌍둥이"
    });
    if (!res.similars.length) {
      var sim = similarFromPool(item, rng, "hist-" + era.id + "-");
      if (sim) res.similars.push(sim);
    }
  }

  /* ---------------- 한자 ---------------- */
  function hanjaSpecs(item, rng, res, fix) {
    var id = item.id || "";
    var m = /^hanja-(\d+)$/.exec(id);
    if (!m || fix) return;
    var items = (ACAD().hanja && ACAD().hanja.items) || [];
    var chars = [];
    items.forEach(function (it) {
      var mm = /^(.+?)의 훈과 음은\?$/.exec(it.q || "");
      if (mm) chars.push({ ch: mm[1], mean: it.choices[it.answer] });
    });
    var cur = null;
    chars.forEach(function (c) { if (c.mean === item.choices[item.answer]) cur = c; });
    if (!cur) return;
    var others = chars.filter(function (c) { return c.ch !== cur.ch; });
    res.twins.push({
      q: "‘" + cur.mean + "’에 해당하는 한자는?", correct: cur.ch, wrong: shuffleR(rng, others.map(function (c) { return c.ch; })).slice(0, 3),
      why: cur.ch + "는 ‘" + cur.mean + "’입니다.", tag: "개념", note: "훈·음 → 한자 방향으로 뒤집은 쌍둥이"
    });
    var pairWrong = shuffleR(rng, others).slice(0, 3).map(function (c) { return c.ch + " — " + cur.mean; });
    res.twins.push({
      q: "다음 한자와 훈·음이 바르게 짝지어진 것은?", correct: cur.ch + " — " + cur.mean, wrong: pairWrong,
      why: cur.ch + "는 ‘" + cur.mean + "’입니다.", tag: "개념", note: "짝지은 보기로 만든 쌍둥이"
    });
    /* 유사: 다른 한자의 같은 유형 문항 */
    if (!res.similars.length) {
      var oth = pickOne(rng, others);
      var oItem = null;
      items.forEach(function (it) { if ((it.q || "").indexOf(oth.ch + "의 훈과 음은") === 0) oItem = it; });
      if (oItem) {
        res.similars.push({
          q: oItem.q, correct: oItem.choices[oItem.answer], wrong: oItem.choices.filter(function (c, ci) { return ci !== oItem.answer; }),
          why: oItem.why, tag: "개념", note: "같은 유형, 다른 한자로 한 번 더 확인"
        });
      }
    }
  }

  /* ---------------- 공통 유사 문항 · 일반 쌍둥이 ---------------- */
  function similarFromPool(item, rng, prefix) {
    var all = poolOf();
    var same;
    if (prefix) same = all.filter(function (x) { return x.id !== item.id && x.id.indexOf(prefix) === 0; });
    else same = all.filter(function (x) { return x.id !== item.id && x.subject === item.subject && (x.unit === item.unit || x.unitTitle === item.unitTitle); });
    if (!same.length) same = all.filter(function (x) { return x.id !== item.id && x.subject === item.subject; });
    if (!same.length) return null;
    var s = pickOne(rng, same);
    return {
      q: s.q, correct: s.choices[s.answer], wrong: s.choices.filter(function (c, ci) { return ci !== s.answer; }),
      why: s.why, tag: typeTagOf(s), note: "같은 단원의 다른 문항으로 한 번 더 확인", material: s.material || null, fromItemId: s.id
    };
  }

  function genericTwinSpec(item, rng) {
    var q = String(item.q || "");
    var q2 = q;
    if (/무엇인가요\?$/.test(q)) q2 = q.replace(/무엇인가요\?$/, "어느 것인가요?");
    else if (/무엇이라고 하나요\?$/.test(q)) q2 = q.replace(/무엇이라고 하나요\?$/, "무엇인지 고르세요.");
    else if (/알맞은 것은\?$/.test(q)) q2 = q.replace(/알맞은 것은\?$/, "알맞은 것을 고르세요.");
    else if (/알맞지 않은 것은\?$/.test(q)) q2 = q.replace(/알맞지 않은 것은\?$/, "알맞지 않은 것을 고르세요.");
    else if (/은\?$/.test(q)) q2 = q.replace(/은\?$/, "고르세요.");
    return {
      q: q2, correct: item.choices[item.answer], wrong: item.choices.filter(function (c, ci) { return ci !== item.answer; }),
      why: item.why, tag: typeTagOf(item), note: "발문을 다듬고 보기 순서를 바꾼 같은 개념 문항", material: item.material || null
    };
  }

  /* ---------------- 생성 결과 조립 ---------------- */
  function buildQ(item, spec, kind, idx, rng, stamp) {
    var choices, answer;
    if (typeof spec.correct !== "undefined") {
      var c = mcq(rng, spec.correct, spec.wrong || []);
      choices = c.choices; answer = c.answer;
    } else {
      var sh = shuffleChoices(rng, spec.choices || [], spec.answer || 0);
      choices = sh.choices; answer = sh.answer;
    }
    return {
      id: "cd-" + kind + "-" + item.id + (stamp ? "-" + stamp : "") + "-" + idx,
      subject: item.subject, unit: item.unit, unitTitle: item.unitTitle, skill: item.skill,
      q: spec.q, choices: choices, answer: answer, why: spec.why, material: spec.material || null,
      cdKind: kind, cdTag: spec.tag || typeTagOf(item),
      cdNote: spec.note || "", sourceId: item.id, sourceQ: item.q,
      sourceSubject: item.subject, sourceUnitTitle: item.unitTitle, fromItemId: spec.fromItemId || null
    };
  }

  function specsFor(item, rng, opts) {
    var res = { twins: [], similars: [] };
    var fix = fixMap()[item.id];
    if (fix) {
      if (fix.twin) res.twins.push(fix.twin);
      if (fix.similar) res.similars.push(fix.similar);
    }
    if (item.readingId) readingSpecs(item, rng, res, fix);
    else if (item.subject === "math") mathSpecs(item, rng, res, fix);
    else if (item.subject === "kor") korSpecs(item, rng, res, fix);
    else if (item.subject === "sci" || item.subject === "soc") sciSocSpecs(item, rng, res, fix);
    else if (item.subject === "hist") histSpecs(item, rng, res, fix);
    else if (item.subject === "hanja") hanjaSpecs(item, rng, res, fix);
    /* eng은 보정 자료(fix) 전부 보유 */
    if (!res.twins.length) res.twins.push(genericTwinSpec(item, rng));
    if (!res.similars.length) {
      var s = similarFromPool(item, rng);
      if (s) res.similars.push(s);
    }
    return res;
  }

  /** 한 문항 → 쌍둥이 문항 + 유사 문항 */
  function generateForItem(item, opts) {
    if (!item) return { item: null, twins: [], similars: [], all: [] };
    opts = opts || {};
    var rng = rngOf(opts.seed);
    var res = specsFor(item, rng, opts);
    var stamp = opts.stamp || "";
    var twins = res.twins.map(function (s, i) { return buildQ(item, s, "twin", i, rng, stamp); });
    var similars = res.similars.map(function (s, i) { return buildQ(item, s, "similar", i, rng, stamp); });
    return { item: item, twins: twins, similars: similars, all: twins.concat(similars) };
  }

  /** 틀린 문제 id 목록 → 쌍둥이 세트 */
  function generateForWrongs(ids, opts) {
    opts = opts || {};
    var rng = rngOf(opts.seed);
    var all = poolOf(opts);
    var byId = {};
    all.forEach(function (it) { byId[it.id] = it; });
    var out = [];
    (ids || []).forEach(function (id) {
      var it = byId[id];
      if (!it) return;
      var g = generateForItem(it, { seed: opts.seed, stamp: opts.stamp, pool: opts.pool });
      var pickIdx = Math.floor(rng() * Math.max(1, g.twins.length));
      if (g.twins[pickIdx]) out.push(g.twins[pickIdx]);
      if (g.similars[0] && out.length < (opts.count || 99)) out.push(g.similars[0]);
    });
    if (opts.count) out = out.slice(0, opts.count);
    return out;
  }

  /** 단원/과목에서 쌍둥이 세트 만들기 */
  function generateSet(spec, opts) {
    spec = spec || {}; opts = opts || {};
    var rng = rngOf(opts.seed);
    var all = poolOf(opts);
    var items = all.filter(function (it) {
      if (spec.sourceIds && spec.sourceIds.length) return spec.sourceIds.indexOf(it.id) >= 0;
      if (spec.subject && spec.subject !== "all" && it.subject !== spec.subject) return false;
      if (spec.unitTitle && it.unitTitle !== spec.unitTitle) return false;
      if (spec.unit && it.unit !== spec.unit) return false;
      if (spec.ids && spec.ids.length) return spec.ids.indexOf(it.id) >= 0;
      return true;
    });
    if (!items.length) return [];
    items = shuffleR(rng, items);
    var count = opts.count || 5;
    var out = [];
    for (var i = 0; i < items.length && out.length < count; i++) {
      var g = generateForItem(items[i], { seed: Math.floor(rng() * 1e9) + 1, stamp: opts.stamp, pool: opts.pool });
      var poolQ = [];
      if (spec.mix) poolQ = g.twins.concat(g.similars); else poolQ = g.twins.length ? g.twins : g.similars;
      if (!poolQ.length) continue;
      out.push(poolQ[Math.floor(rng() * poolQ.length)]);
    }
    return out;
  }

  /** 원본 → (쌍둥이 1개 + 유사 1개) */
  function pairFor(item, opts) {
    opts = opts || {};
    var g = generateForItem(item, opts);
    var twin = g.twins[0] || null;
    var sim = g.similars[0] || (g.twins[1] || null);
    return { item: item, twin: twin, similar: sim };
  }

  /* ---------------- 백지테스트 채점 ---------------- */
  function norm(s) {
    return String(s === null || typeof s === "undefined" ? "" : s).toLowerCase()
      .replace(/[\s\u00a0·.,!?'"“”‘’()\[\]{}~…:;\-–—_]/g, "");
  }
  function parseKw(raw) {
    var parts = String(raw).split("|").map(function (x) { return x.trim(); }).filter(Boolean);
    return { label: parts[0] || String(raw), alts: parts, norms: parts.map(norm).filter(Boolean) };
  }
  function sheetKeywords(sheet) { return ((sheet && sheet.keywords) || []).map(parseKw); }

  function blankLevel(score) {
    if (score >= 90) return { emoji: "🏆", label: "백지 완성!", tone: "green" };
    if (score >= 70) return { emoji: "🌟", label: "핵심은 잡았어요", tone: "blue" };
    if (score >= 45) return { emoji: "🌱", label: "절반쯤 기억했어요", tone: "amber" };
    if (score > 0) return { emoji: "🧩", label: "조금 더 채워 봐요", tone: "orange" };
    return { emoji: "📝", label: "모범 노트를 보고 다시 도전!", tone: "rose" };
  }

  function hintFor(sheet, label) {
    var kws = sheetKeywords(sheet);
    var alts = [];
    kws.forEach(function (k) { if (k.label === label) alts = k.norms.slice(); });
    var model = (sheet && sheet.model) || [];
    for (var i = 0; i < model.length; i++) {
      var text = norm((model[i].head || "") + " " + (model[i].body || ""));
      for (var a = 0; a < alts.length; a++) if (alts[a] && text.indexOf(alts[a]) >= 0) return model[i].body || model[i].head;
    }
    return (model[0] && model[0].body) || "";
  }

  /** 키워드 블록: 이 단원 키워드 + 다른 단원에서 뽑은 방해 블록 */
  function blockPool(sheet, opts) {
    opts = opts || {};
    var rng = rngOf(opts.seed);
    var kws = sheetKeywords(sheet);
    var targets = kws.map(function (k, i) { return { key: "k" + i, kw: i, label: k.label, target: true }; });
    var others = [];
    blankSheets().forEach(function (sh) {
      if (!sheet || sh.id === sheet.id) return;
      sheetKeywords(sh).forEach(function (k) {
        if (kws.every(function (t) { return t.label !== k.label; })) others.push(k.label);
      });
    });
    others = shuffleR(rng, uniq(others)).slice(0, opts.distractors || 5);
    var blocks = targets.concat(others.map(function (label, i) { return { key: "d" + i, kw: -1, label: label, target: false }; }));
    return shuffleR(rng, blocks);
  }

  function gradeBlank(sheet, input) {
    input = input || {};
    if (!sheet) return { sheetId: null, matched: [], missed: [], missedDetails: [], wrongPicked: [], total: 0, matchedCount: 0, score: 0, level: blankLevel(0) };
    var kws = sheetKeywords(sheet);
    var textNorm = norm(input.text || "");
    var blocks = input.blocks || [];
    var picked = input.picked || [];
    var pickedTargets = {};
    var wrongPicked = [];
    blocks.forEach(function (b) {
      if (picked.indexOf(b.key) < 0) return;
      if (b.target) pickedTargets[b.kw] = true;
      else if (wrongPicked.indexOf(b.label) < 0) wrongPicked.push(b.label);
    });
    var matched = [], missed = [];
    kws.forEach(function (k, i) {
      var hit = false;
      for (var a = 0; a < k.norms.length; a++) if (k.norms[a] && textNorm.indexOf(k.norms[a]) >= 0) { hit = true; break; }
      if (hit || pickedTargets[i]) matched.push(k.label);
      else missed.push(k.label);
    });
    var total = kws.length;
    var score = total ? Math.round((matched.length / total) * 100) : 0;
    var missedDetails = missed.map(function (label) { return { label: label, hint: hintFor(sheet, label) }; });
    return {
      sheetId: sheet.id, matched: matched, missed: missed, missedDetails: missedDetails,
      wrongPicked: wrongPicked, total: total, matchedCount: matched.length, score: score, level: blankLevel(score)
    };
  }

  /* ---------------- 쌍둥이 오답 학습지 묶음 ---------------- */
  /**
   * wrongIds: [{ id, at }] (at = 마지막으로 틀린 날짜 key)
   * today: "YYYY-MM-DD"
   */
  function buildWrongPairs(wrongList, opts) {
    opts = opts || {};
    var all = poolOf(opts);
    var byId = {};
    all.forEach(function (it) { byId[it.id] = it; });
    var today = opts.today || "";
    var list = (wrongList || []).filter(function (w) { return w && byId[w.id]; });
    var todayList = list.filter(function (w) { return w.at === today; });
    var recentList = list.filter(function (w) { return w.at !== today; }).sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
    var ordered = todayList.concat(recentList);
    var limit = opts.limit || 5;
    var pairs = [];
    ordered.slice(0, limit).forEach(function (w, i) {
      var p = pairFor(byId[w.id], { seed: opts.seed ? opts.seed + i * 17 : undefined, pool: opts.pool, stamp: "print" });
      if (p.twin) pairs.push({ item: p.item, twin: p.twin, isToday: w.at === today, at: w.at });
    });
    return { pairs: pairs, todayCount: todayList.length, recentCount: recentList.length, total: list.length };
  }

  /* ---------------- 온라인 관리형 독서실 시간 계산 ---------------- */
  function studySessionMinutes(elapsedSec, goalMin) {
    var sec = Math.max(0, Number(elapsedSec) || 0);
    if (sec < 30) return { minutes: 0, short: true, completed: false };
    var min = Math.max(1, Math.round(sec / 60));
    var goal = Math.max(1, Number(goalMin) || 25);
    return { minutes: min, short: false, completed: min >= goal };
  }

  /** 최근 7일(오늘 포함)의 날짜 키 목록 — 오래된 날부터 */
  function last7Days(S) {
    var out = [];
    var today = S.dateKey();
    for (var i = 6; i >= 0; i--) out.push({ key: S.addDays(today, -i), label: ["일", "월", "화", "수", "목", "금", "토"][new Date(S.addDays(today, -i) + "T12:00:00").getDay()] });
    return out;
  }

  /* ---------------- 1:1 밀착 코칭 리포트 ---------------- */
  function buildReport(S, allPool, opts) {
    opts = opts || {};
    var A = ACAD();
    var subjects = (A.subjects || []).filter(function (s) { return !s.extra; });
    var st = S.get();
    var cd = S.classdayGet();
    var today = S.dateKey();
    var week = last7Days(S);
    var weekStart = week[0].key;
    var stats = S.subjectStats(allPool || []);
    var twinStats = S.classdayTwinStats();
    var studySum = S.classdayStudySummary();
    var kws = sheetKeywords;

    var areas = subjects.map(function (s) {
      var ss = stats[s.id] || { total: 0, seen: 0, tries: 0, score: 0, progress: 0 };
      var ts = twinStats.bySubject[s.id] || { tries: 0, right: 0, acc: 0 };
      var doneSheets = blankSheets().filter(function (sh) { return sh.subject === s.id && cd.blanks[sh.id]; });
      var blankAvg = null;
      if (doneSheets.length) {
        var sum = 0;
        doneSheets.forEach(function (sh) { sum += (cd.blanks[sh.id].best || 0); });
        blankAvg = Math.round(sum / doneSheets.length);
      }
      return {
        id: s.id, name: s.name, emoji: s.emoji, tone: s.tone,
        total: ss.total, seen: ss.seen, tries: ss.tries, score: ss.tries ? ss.score : null, progress: ss.progress,
        twinTries: ts.tries, twinAcc: ts.tries ? ts.acc : null,
        blankDone: doneSheets.length, blankTotal: blankSheets().filter(function (sh) { return sh.subject === s.id; }).length, blankAvg: blankAvg
      };
    });

    /* 백지 이해도 목록 */
    var blankRows = blankSheets().map(function (sh) {
      var rec = cd.blanks[sh.id];
      if (!rec) return null;
      return {
        id: sh.id, title: sh.title, subject: sh.subject, subjectName: (function (sid) {
          for (var i = 0; i < subjects.length; i++) if (subjects[i].id === sid) return subjects[i].name;
          return sid;
        })(sh.subject),
        best: rec.best, last: rec.last, tries: rec.tries, total: rec.total, missed: rec.missed || [], at: rec.at
      };
    }).filter(Boolean).sort(function (a, b) { return b.best - a.best; });

    var blankDoneCount = blankRows.length;
    var blankAvgAll = blankDoneCount ? Math.round(blankRows.reduce(function (n, r) { return n + r.best; }, 0) / blankDoneCount) : 0;

    /* 이번 주 활동 */
    var weekTwinLog = (cd.twinLog || []).filter(function (t) { return t.at >= weekStart && t.at <= today; });
    var weekTwinRight = weekTwinLog.filter(function (t) { return t.ok; }).length;
    var weekSessions = (cd.study || []).filter(function (x) { return x.date >= weekStart && x.date <= today; });
    var weekStudyMin = weekSessions.reduce(function (n, x) { return n + (x.minutes || 0); }, 0);
    var weekBlanks = blankRows.filter(function (r) { return r.at >= weekStart && r.at <= today; }).length;
    var weekQuizTries = 0;
    subjects.forEach(function (s) {
      /* items 마지막 날짜가 이번 주인 문항의 맞음/틀림 수는 전체 기록에서 근사치로 계산 */
    });
    /* 주간 XP: days 기록 합 */
    var weekXp = 0;
    week.forEach(function (d) { weekXp += Number(st.days[d.key] || 0); });

    /* 자신 있는 영역 / 보완 영역 */
    function strengthOf(a) {
      if (a.score === null && a.twinAcc === null && a.blankAvg === null) return null;
      var parts = [];
      if (a.score !== null) parts.push(a.score);
      if (a.twinAcc !== null) parts.push(a.twinAcc);
      if (a.blankAvg !== null) parts.push(a.blankAvg);
      var sum = parts.reduce(function (n, x) { return n + x; }, 0);
      return sum / parts.length;
    }
    var ranked = areas.map(function (a) { return { a: a, v: strengthOf(a) }; }).filter(function (x) { return x.v !== null; })
      .sort(function (x, y) { return y.v - x.v; });
    var bestArea = ranked[0] ? ranked[0].a : null;
    var weakArea = ranked.length > 1 ? ranked[ranked.length - 1].a : null;

    /* 한 줄 요약 */
    var summaryLine;
    var activity = weekTwinLog.length + weekStudyMin + weekBlanks + weekXp;
    if (!activity) {
      summaryLine = "이번 주는 아직 기록이 없어요. 독서실 25분 집중과 백지테스트 1회로 가볍게 시작해 볼까요?";
    } else {
      var bits = [];
      bits.push("이번 주는 쌍둥이 " + weekTwinLog.length + "문항(정답률 " + (weekTwinLog.length ? Math.round((weekTwinRight / weekTwinLog.length) * 100) : 0) + "%)");
      bits.push("백지테스트 " + weekBlanks + "회");
      bits.push("독서실 " + weekStudyMin + "분");
      var tail = "";
      if (bestArea) tail += " 가장 자신 있는 영역은 " + bestArea.name;
      if (weakArea && weakArea.id !== (bestArea && bestArea.id)) tail += (tail ? ", " : " ") + "보완이 필요한 영역은 " + weakArea.name + "이에요.";
      else if (bestArea) tail += "이에요.";
      summaryLine = bits.join(" · ") + " —" + (tail || " 차근차근 쌓고 있어요.");
    }

    /* 밀착 코칭 코멘트 */
    var strengths = [];
    var focus = [];
    areas.forEach(function (a) {
      if (a.twinAcc !== null && a.twinAcc >= 80) strengths.push(a.emoji + " " + a.name + " 쌍둥이 정답률 " + a.twinAcc + "% — 핵심 원리를 잘 잡고 있어요.");
      if (a.blankAvg !== null && a.blankAvg >= 80) strengths.push(a.emoji + " " + a.name + " 백지테스트 " + a.blankAvg + "점 — 스스로 설명할 수 있어요.");
      if (a.score !== null && a.score >= 80) strengths.push(a.emoji + " " + a.name + " 문제 풀이 정답률 " + a.score + "% — 꾸준히 맞히고 있어요.");
      if (a.tries > 0 && a.score !== null && a.score < 60) focus.push(a.emoji + " " + a.name + " 정답률 " + a.score + "% — 틀린 문제 쌍둥이로 반복 훈련해 보세요.");
      if (a.twinTries >= 2 && a.twinAcc !== null && a.twinAcc < 60) focus.push(a.emoji + " " + a.name + " 쌍둥이 정답률 " + a.twinAcc + "% — 해설을 읽고 다른 변형으로 한 번 더 풀어 보세요.");
      if (a.blankDone > 0 && a.blankAvg !== null && a.blankAvg < 70) focus.push(a.emoji + " " + a.name + " 백지 " + a.blankAvg + "점 — 빠진 키워드를 모범 노트와 비교해 다시 도전해 보세요.");
    });
    /* 백지에서 많이 빠진 키워드 */
    var missCount = {};
    blankRows.forEach(function (r) { (r.missed || []).forEach(function (k) { missCount[k] = (missCount[k] || 0) + 1; }); });
    var topMissed = Object.keys(missCount).sort(function (x, y) { return missCount[y] - missCount[x]; }).slice(0, 4);
    if (topMissed.length) focus.push("📝 백지에서 자주 빠진 키워드: " + topMissed.join(", "));
    /* 아직 기록이 없는 영역 */
    var untouched = areas.filter(function (a) { return a.tries === 0 && a.twinTries === 0 && a.blankDone === 0; });
    if (untouched.length) focus.push("🌱 아직 기록이 없는 영역: " + untouched.map(function (a) { return a.name; }).join(" · ") + " — 오늘의 미션으로 하나씩 시작해 보세요.");
    if (!strengths.length) strengths.push("시작한 것만으로도 좋아요. 첫 쌍둥이 문항과 백지테스트를 끝까지 해 보면 성장이 보여요.");
    if (!focus.length) focus.push("약점이 거의 보이지 않아요! 백지테스트 난이도를 높이거나 다른 단원으로 넓혀 보세요.");

    /* 오답 TOP */
    var wrongTop = (S.wrongIds() || []).map(function (id) {
      var it = null;
      (allPool || []).forEach(function (x) { if (x.id === id) it = x; });
      var w = st.wrong[id] || { count: 0, at: null };
      return it ? { id: id, subject: it.subject, q: it.q, count: w.count || 0, at: w.at } : null;
    }).filter(Boolean).sort(function (a, b) { return b.count - a.count; }).slice(0, 5);

    var report = {
      generatedAt: new Date().toISOString(),
      date: today,
      weekRange: { from: weekStart, to: today },
      summaryLine: summaryLine,
      week: {
        xp: weekXp, studyMin: weekStudyMin, studySessions: weekSessions.length,
        twinTries: weekTwinLog.length, twinAcc: weekTwinLog.length ? Math.round((weekTwinRight / weekTwinLog.length) * 100) : 0,
        blankCount: weekBlanks,
        wrongCount: wrongTop.length
      },
      totals: {
        twinTries: twinStats.tries, twinAcc: twinStats.tries ? twinStats.acc : 0,
        blankDone: blankDoneCount, blankTotal: blankSheets().length, blankAvg: blankAvgAll,
        studyMin: studySum.totalMin, studyTodayMin: studySum.todayMin, studyWeekMin: studySum.weekMin, studyStreak: studySum.streakDays,
        wrongTotal: (S.wrongIds() || []).length
      },
      areas: areas,
      blanks: blankRows,
      study: studySum,
      strengths: strengths.slice(0, 4),
      focus: focus.slice(0, 5),
      wrongTop: wrongTop
    };
    return report;
  }

  global.KingClassday = {
    /* 자료 */
    data: CD,
    blankSheets: blankSheets,
    sheetById: sheetById,
    sheetsBySubject: sheetsBySubject,
    sheetKeywords: sheetKeywords,
    studyMissions: studyMissions,
    studyGoals: studyGoals,
    typeTags: typeTags,
    typeTagOf: typeTagOf,
    /* 쌍둥이 엔진 */
    generateForItem: generateForItem,
    generateForWrongs: generateForWrongs,
    generateSet: generateSet,
    pairFor: pairFor,
    buildWrongPairs: buildWrongPairs,
    /* 백지테스트 */
    blockPool: blockPool,
    gradeBlank: gradeBlank,
    blankLevel: blankLevel,
    norm: norm,
    /* 리포트 · 독서실 */
    buildReport: buildReport,
    studySessionMinutes: studySessionMinutes,
    last7Days: last7Days
  };
})(typeof window !== "undefined" ? window : globalThis);
