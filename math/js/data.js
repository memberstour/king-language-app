/* 킹수학 — 초등 2~6학년 커리큘럼·개념 카드·문제 생성기
 * 화면 코드(app.js)와 시험(tools/math_selftest.py)이 함께 씁니다.
 * 규칙: 문제의 정답은 언제나 계산으로 만들어 내고(손으로 적지 않고), 오답 보기는
 *       흔한 실수에서 만들어 4지선다가 서로 다른 보기 4개가 되게 합니다.
 */
(function (global) {
  "use strict";

  /* ---------- 작은 도구들 ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
  function divisors(n) {
    var out = [];
    for (var i = 1; i * i <= n; i++) {
      if (n % i === 0) { out.push(i); if (i !== n / i) out.push(n / i); }
    }
    return out.sort(function (x, y) { return x - y; });
  }
  function countDivisors(n) { return divisors(n).length; }
  /** 분수를 약분해 '3/4', '1 1/6', '2' 처럼 적습니다. */
  function fstr(n, d) {
    if (!d) return "0";
    var g = gcd(n, d);
    n = n / g; d = d / g;
    if (d === 1) return String(n);
    if (d < 0) { n = -n; d = -d; }
    if (Math.abs(n) > d) {
      var w = (n < 0 ? -1 : 1) * Math.floor(Math.abs(n) / d);
      var r = Math.abs(n) - Math.abs(w) * d;
      return w + " " + r + "/" + d;
    }
    return n + "/" + d;
  }
  /** 소수를 보기 좋게: 3.75, 0.8, 12 */
  function dstr(x) {
    var v = Math.round(x * 10000) / 10000;
    return String(v);
  }
  var KOR = ["영", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
  /** 숫자 뒤에 붙는 조사: 0·1·3·6·7·8은 '과', 2·4·5·9는 '와' */
  function waGwa(n) {
    var d = Math.abs(Math.floor(n)) % 10;
    return ["과", "과", "와", "과", "와", "와", "과", "과", "과", "와"][d];
  }

  /** 숫자 뒤에 붙는 조사: 받침이 있으면(0·1·3·6·7·8) 앞의 것, 없으면 뒤의 것 */
  function josa(n, withB, withoutB) {
    var d = Math.abs(Math.floor(Number(n))) % 10;
    return [withB, withB, withoutB, withB, withoutB, withoutB, withB, withB, withB, withoutB][d];
  }

  /** 같은 값이 겹치지 않도록 분 단위 숫자에서 보기 후보를 고릅니다. */
  function distinctVals(right, cands, want) {
    var used = [right], out = [];
    for (var i = 0; i < cands.length && out.length < want; i++) {
      var v = cands[i];
      if (v > 0 && used.indexOf(v) < 0) { used.push(v); out.push(v); }
    }
    return out;
  }

  /* ---------- 문제 뼈대 ---------- */
  function make(q, sub, answer, wrongs, steps) {
    var ans = String(answer);
    var ch = [ans];
    for (var i = 0; i < (wrongs || []).length && ch.length < 4; i++) {
      var w = String(wrongs[i]);
      if (w && w !== ans && ch.indexOf(w) < 0) ch.push(w);
    }
    if (ch.length < 4) return null;
    var fm = /^(.*?)\s*=\s*\?/.exec(q);
    return {
      q: q, sub: sub || "", answer: ans, choices: shuffle(ch.slice(0, 4)), steps: steps || [],
      formula: fm ? fm[1].trim() : ""
    };
  }
  /** 숫자 답에 흔한 실수 보기를 채워 넣습니다. */
  function numWrongs(n, step, extra) {
    var out = [];
    var dec = step < 1;
    function add(v) {
      if (!isFinite(v)) return;
      var s = dec ? String(Math.round(v * 100) / 100) : String(Math.round(v));
      if (out.indexOf(s) < 0) out.push(s);
    }
    (extra || []).forEach(function (v) { add(v); });
    var k = 1;
    while (out.length < 4 && k < 60) {
      add(n + step * k); add(n - step * k); k++;
    }
    return out.slice(0, 4);
  }
  function tk(n) { return n < 10 ? "0" + n : String(n); }

  /* =====================================================================
   * 문제 생성기 — 단원마다 gen 이름으로 연결합니다.
   * ===================================================================== */
  var GEN = {};

  /* ---------- 2학년 ---------- */
  GEN.addSub2 = function () {
    var plus = Math.random() < 0.55;
    if (plus) {
      var a = ri(12, 87), b = ri(11, 99 - a);
      var ones = a % 10, os = b % 10, carry = Math.floor((ones + os) / 10);
      return make(a + " + " + b + " = ?", "두 자리 수의 덧셈",
        a + b, numWrongs(a + b, 1, [a + b - 10, a + b + 10, (Math.floor(a / 10) + Math.floor(b / 10)) * 10 + ((ones + os) % 10)]),
        [
          "일의 자리부터: " + ones + " + " + os + " = " + (ones + os) + (carry ? " → " + ((ones + os) % 10) + "을 쓰고 1을 십의 자리로 올려요." : " → " + (ones + os) + "을 그대로 써요."),
          "십의 자리: " + Math.floor(a / 10) + " + " + Math.floor(b / 10) + (carry ? " + 올린 1" : "") + " = " + (Math.floor(a / 10) + Math.floor(b / 10) + carry),
          "그래서 답은 " + (a + b) + "이에요."
        ]);
    }
    var x = ri(31, 99), y = ri(11, x - 10);
    var borrow = (x % 10) < (y % 10);
    return make(x + " - " + y + " = ?", "두 자리 수의 뺄셈",
      x - y, numWrongs(x - y, 1, [x - y + 10, x - y - 10]),
      [
        "일의 자리: " + (x % 10) + " - " + (y % 10) + (borrow
          ? " → 뺄 수 없어요. 십의 자리에서 10을 빌려 " + (x % 10 + 10) + " - " + (y % 10) + " = " + (x % 10 + 10 - y % 10) + "."
          : " = " + (x % 10 - y % 10) + "."),
        "십의 자리: " + Math.floor(x / 10) + (borrow ? " - 1" : "") + " - " + Math.floor(y / 10) + " = " + (Math.floor(x / 10) - borrow - Math.floor(y / 10)) + ".",
        "그래서 답은 " + (x - y) + "이에요."
      ]);
  };

  GEN.addSub3 = function () {
    var plus = Math.random() < 0.5;
    if (plus) {
      var a = ri(101, 780), b = ri(105, 999 - a);
      return make(a + " + " + b + " = ?", "세 자리 수의 덧셈",
        a + b, numWrongs(a + b, 10, [a + b + 100, a + b - 100]),
        [
          "일의 자리부터 차례로 더해요. " + (a % 10) + " + " + (b % 10) + " = " + (a % 10 + b % 10) + (a % 10 + b % 10 >= 10 ? " → 10을 십의 자리로 올려요." : "."),
          "십의 자리, 백의 자리로 올라가며 같은 방법으로 계산해요.",
          "그래서 답은 " + (a + b) + "이에요."
        ]);
    }
    var x = ri(210, 999), y = ri(110, x - 50);
    return make(x + " - " + y + " = ?", "세 자리 수의 뺄셈",
      x - y, numWrongs(x - y, 10, [x - y + 100, x - y - 100]),
      [
        "일의 자리: " + (x % 10) + " - " + (y % 10) + ((x % 10) < (y % 10) ? " → 10을 빌려 와서 " + (x % 10 + 10 - y % 10) + "." : " = " + (x % 10 - y % 10) + "."),
        "십의 자리, 백의 자리도 차례로 계산해요.",
        "그래서 답은 " + (x - y) + "이에요."
      ]);
  };

  GEN.gugudan = function () {
    var dan = ri(2, 9), n = ri(1, 9);
    if (Math.random() < 0.25) {
      return make(n + " × ? = " + (dan * n) + "  ( ? 에 들어갈 수 )", "곱셈구구 거꾸로",
        dan, numWrongs(dan, 1, [n, dan + 1, dan - 1]),
        [n + "씩 " + dan + "번 더하면 " + (dan * n) + "이에요.", "곱셈구구에서 " + n + " × " + dan + " = " + (dan * n) + ", 그래서 ?는 " + dan + "이에요."]);
    }
    return make(dan + " × " + n + " = ?", dan + "단",
      dan * n, numWrongs(dan * n, dan, [dan * (n + 1), dan * (n - 1) || dan * 2, dan + n]),
      [
        dan + " × " + n + "은 " + dan + "을 " + n + "번 더한 것과 같아요.",
        n > 1 ? dan + " × " + (n - 1) + " = " + (dan * (n - 1)) + "에 " + dan + "을 한 번 더하면 " + (dan * n) + "이에요." : dan + " × 1 = " + dan + "이에요.",
        "그래서 답은 " + (dan * n) + "이에요."
      ]);
  };

  GEN.clock = function () {
    var type = ri(1, 3);
    if (type === 1) {
      var h = ri(1, 9), m = pick([10, 20, 30, 40, 50]), add = pick([10, 20, 25, 30, 40, 50]);
      var total = h * 60 + m + add, nh = Math.floor(total / 60), nm = total % 60;
      var ans = nh + "시" + (nm ? " " + nm + "분" : "");
      var wrongs = [
        (nh) + "시 " + ((nm + 10) % 60) + "분",
        (nh - 1) + "시 " + nm + "분",
        nh + "시 " + ((nm + 30) % 60) + "분"
      ];
      if (nm === 0) wrongs[0] = nh + "시 10분";
      return make("오후 " + h + "시 " + m + "분에서 " + add + "분 뒤는 몇 시 몇 분일까요?", "몇 분 뒤의 시각",
        ans, wrongs,
        [
          m + "분 + " + add + "분 = " + (m + add) + "분",
          (m + add) >= 60 ? (m + add) + "분은 1시간 " + ((m + add) - 60) + "분이에요." : "아직 1시간이 안 되었어요.",
          "그래서 " + ans + "이에요."
        ]);
    }
    if (type === 2) {
      var h1 = ri(1, 8), m1 = pick([5, 15, 25, 35, 45]);
      var mins = pick([25, 30, 40, 45, 50, 60, 75, 90]);
      var total = h1 * 60 + m1 + mins;
      var h2 = Math.floor(total / 60), m2 = total % 60;
      var endTxt = h2 + "시" + (m2 ? " " + m2 + "분" : "");
      return make("오전 " + h1 + "시 " + m1 + "분부터 " + endTxt + "까지는 몇 분일까요?", "걸린 시간",
        mins + "분",
        distinctVals(mins, [mins + 10, mins - 10, (h2 - h1) * 60, mins + 5, mins + 20, mins - 5, mins + 30], 3)
          .map(function (v) { return v % 60 === 0 && v === (h2 - h1) * 60 ? (v / 60) + "시간" : v + "분"; }),
        [
          h1 + "시 " + m1 + "분에서 " + h2 + "시까지는 " + ((h2 * 60) - (h1 * 60 + m1)) + "분이에요.",
          "거기에 " + m2 + "분을 더하면 " + mins + "분이에요."
        ]);
    }
    var hh = ri(1, 6), mm = pick([10, 20, 30]);
    var mins2 = hh * 60 + mm;
    return make(hh + "시간 " + mm + "분은 몇 분일까요?", "시간을 분으로",
      mins2 + "분", [(mins2 + 60) + "분", (hh * 10 + mm) + "분", (mins2 - 50) + "분"],
      ["1시간은 60분이에요.", hh + "시간은 " + (hh * 60) + "분이에요.", "여기에 " + mm + "분을 더하면 " + mins2 + "분이에요."]);
  };

  GEN.length = function () {
    var type = ri(1, 3);
    if (type === 1) {
      var m = ri(1, 8), cm = pick([10, 20, 30, 40, 50, 60, 70, 80, 90]);
      var total = m * 100 + cm;
      return make(m + "m " + cm + "cm는 몇 cm일까요?", "m를 cm로",
        total + "cm", [String(m * 100) + "cm", String(m * 10 + cm) + "cm", String(m) + "cm"],
        ["1m는 100cm예요.", m + "m = " + (m * 100) + "cm예요.", (m * 100) + "cm + " + cm + "cm = " + total + "cm예요."]);
    }
    if (type === 2) {
      var cm2 = ri(1, 3) * 100 + pick([10, 20, 30, 40, 50, 60, 70, 80, 90]);
      var mm2 = Math.floor(cm2 / 100), cc = cm2 % 100;
      return make(cm2 + "cm는 몇 m 몇 cm일까요?", "cm를 m로",
        mm2 + "m " + cc + "cm", [mm2 + "m " + (cc / 10) + "cm", (mm2 + 1) + "m " + cc + "cm", cc + "m " + mm2 + "cm"],
        ["100cm가 1m예요.", cm2 + "cm 안에 100cm가 " + mm2 + "번 들어가요.", "그래서 " + mm2 + "m " + cc + "cm예요."]);
    }
    var a = ri(1, 2) * 100 + ri(10, 80), b = ri(10, 90);
    var tot = a + b, tm = Math.floor(tot / 100), tc = tot % 100;
    return make("줄 " + Math.floor(a / 100) + "m " + (a % 100) + "cm와 " + b + "cm를 이어 붙이면 몇 m 몇 cm일까요?", "길이의 합",
      tm + "m " + tc + "cm", [tm + "m " + (tc + 10) + "cm", (tm + 1) + "m " + tc + "cm", (tot) + "m"],
      ["cm끼리 더해요: " + (a % 100) + "cm + " + b + "cm = " + (a % 100 + b) + "cm", "100cm가 넘으면 1m로 바꿔요.", "그래서 " + tm + "m " + tc + "cm예요."]);
  };

  /* ---------- 3학년 ---------- */
  GEN.addSub3mix = function () {
    var a = ri(150, 620), b = ri(120, 280), c = ri(100, 240);
    var ans = a + b - c;
    return make(a + " + " + b + " - " + c + " = ?", "덧셈과 뺄셈이 섞인 식",
      ans, numWrongs(ans, 10, [a + b + c, a - b + c]),
      ["앞에서부터 차례로 계산해요.", a + " + " + b + " = " + (a + b), (a + b) + " - " + c + " = " + ans + "이에요."]);
  };

  GEN.divBasic = function () {
    var b = ri(2, 9), q = ri(2, 9), r = ri(0, b - 1);
    var a = b * q + r;
    if (r === 0) {
      return make(a + " ÷ " + b + " = ?", "나누어떨어지는 나눗셈",
        q, numWrongs(q, 1, [a - b, q + 1]),
        [b + " × " + q + " = " + a + "예요.", "그래서 " + a + " ÷ " + b + " = " + q + "예요."]);
    }
    return make(a + " ÷ " + b + " = ? (몫과 나머지)", "나머지가 있는 나눗셈",
      "몫 " + q + ", 나머지 " + r,
      ["몫 " + (q + 1) + ", 나머지 " + r, "몫 " + q + ", 나머지 " + (r + 1), "몫 " + (q - 1) + ", 나머지 " + (r + b)],
      [b + " × " + q + " = " + (b * q) + "이고 " + a + " - " + (b * q) + " = " + r + "이에요.",
        "나머지는 나누는 수 " + b + "보다 작아야 해요. " + r + " < " + b + " 맞아요.",
        "그래서 몫은 " + q + ", 나머지는 " + r + "이에요."]);
  };

  GEN.mul2x1 = function () {
    var a = ri(12, 98), b = ri(2, 9);
    var t = Math.floor(a / 10) * 10, o = a % 10;
    return make(a + " × " + b + " = ?", "두 자리 수 × 한 자리 수",
      a * b, numWrongs(a * b, b * 10, [a * b + b, a * b - 10, (Math.floor(a / 10) + o) * b]),
      [t + " × " + b + " = " + (t * b), o + " × " + b + " = " + (o * b), (t * b) + " + " + (o * b) + " = " + (a * b) + "이에요."]);
  };

  GEN.fracBasic = function () {
    var type = ri(1, 3);
    if (type === 1) {
      var d = ri(2, 9), n = ri(1, d - 1);
      var read = KOR[d] + "분의 " + KOR[n];
      return make("분수 " + n + "/" + d + "은 어떻게 읽을까요?", "분수 읽기",
        read, [KOR[n] + "분의 " + KOR[d], KOR[d] + "분의 " + KOR[n + 1] || read, KOR[n] + "분의 " + KOR[d + 1] || read],
        ["분모 " + d + "을 먼저 ' " + KOR[d] + "분의'라고 읽어요.", "분자 " + n + "을 뒤에 붙여 '" + read + "'라고 읽어요."]);
    }
    if (type === 2) {
      var dd = ri(3, 9), n1 = ri(1, dd - 1), n2 = ri(1, dd - 1);
      while (n1 === n2) n2 = ri(1, dd - 1);
      var big = Math.max(n1, n2);
      return make(n1 + "/" + dd + waGwa(n1) + " " + n2 + "/" + dd + " 중 더 큰 분수는?", "분모가 같은 분수 비교",
        big + "/" + dd, [Math.min(n1, n2) + "/" + dd, (big + 1) + "/" + (dd + 1), "1/" + dd],
        ["분모가 같으면 분자가 큰 분수가 더 커요.", big + " > " + Math.min(n1, n2) + "이므로 " + big + "/" + dd + "이 더 커요."]);
    }
    var d3 = ri(3, 9), unit = "1/" + d3, k = ri(2, d3 - 1);
    return make("1/" + d3 + "이 " + k + "개 있으면 얼마일까요?", "단위분수의 몇 개",
      k + "/" + d3, [k + "/" + (d3 + 1), "1/" + (d3 * k), (k + 1) + "/" + d3],
      ["1/" + d3 + "이 " + k + "개면 분자가 " + k + "인 분수예요.", "그래서 " + k + "/" + d3 + "이에요."]);
  };

  GEN.decBasic = function () {
    var type = ri(1, 3);
    if (type === 1) {
      var n = ri(2, 9), k = ri(2, 9);
      return make("0.1이 " + k + "개 있으면 얼마일까요?", "소수의 뜻",
        dstr(k / 10), [dstr(k), dstr(k / 100), dstr((k + 1) / 10)],
        ["0.1이 " + k + "개면 " + k + "/10이에요.", k + "/10 = " + dstr(k / 10) + "이에요."]);
    }
    if (type === 2) {
      var a = ri(2, 8), b = ri(1, 9 - a);
      var s = a + b;
      return make("0." + a + " + 0." + b + " = ?", "소수의 덧셈",
        dstr(s / 10), [dstr(s / 100), dstr((s + 1) / 10), dstr(s)],
        ["0." + a + "은 0.1이 " + a + "개, 0." + b + "은 0.1이 " + b + "개예요.", a + " + " + b + " = " + s + "이므로 0.1이 " + s + "개, 곧 " + dstr(s / 10) + "이에요."]);
    }
    var big = ri(5, 9), small = ri(1, big - 1);
    var res = (big - small) / 10;
    return make("0." + big + " - 0." + small + " = ?", "소수의 뺄셈",
      dstr(res), [dstr(res + 1), dstr(res / 10), dstr(res + 0.09)],
      ["0.1이 " + big + "개에서 " + small + "개를 빼면 " + (big - small) + "개예요.", "그래서 " + dstr(res) + "이에요."]);
  };

  /* ---------- 4학년 ---------- */
  GEN.bigNum = function () {
    var type = ri(1, 3);
    if (type === 1) {
      var eok = ri(2, 9), man = ri(1, 9) * 1000;
      var val = eok * 100000000 + man * 10000;
      return make(eok + "억 " + man + "만을 숫자로 쓰면?", "억과 만",
        String(val), [String(eok * 10000000 + man * 10000), String(eok * 100000000 + man * 1000), String(eok * 1000000000 + man * 10000)],
        ["1억은 100000000(0이 8개)이에요.", "1만은 10000(0이 4개)이에요.", "그래서 " + val + "이에요."]);
    }
    if (type === 2) {
      var eok2 = ri(2, 9), man2 = ri(1, 9) * 1000;
      return make("숫자 " + (eok2 * 100000000 + man2 * 10000) + "은 몇 억 몇 만일까요?", "큰 수 읽기",
        eok2 + "억 " + man2 + "만", [eok2 + "억 " + (man2 / 10) + "만", (eok2 + 1) + "억 " + man2 + "만", man2 + "억 " + eok2 + "만"],
        ["0이 8개 붙은 자리부터 억, 4개 붙은 자리부터 만이에요.", "억 자리 숫자는 " + eok2 + ", 만 자리 숫자는 " + man2 + "이에요."]);
    }
    var base = pick([10000000, 100000000, 1000000000]);
    var times = pick([10, 100]);
    var v = base * times;
    var names = { 10000000: "1000만", 100000000: "1억", 1000000000: "10억", 10000000000: "100억", 100000000000: "1000억", 1000000000000: "1조" };
    return make(names[base] + "의 " + times + "배는?", "큰 수의 자릿값",
      names[v] || String(v), [names[base * 10] || String(base * 10), names[base] || String(base), String(v * 10)],
      [names[base] + "에 0을 " + String(times).length + "개 붙이면 돼요.", "그래서 " + (names[v] || v) + "이에요."]);
  };

  GEN.mul3x2 = function () {
    var a = ri(112, 894), b = ri(12, 89);
    var o = b % 10, t = Math.floor(b / 10);
    return make(a + " × " + b + " = ?", "세 자리 수 × 두 자리 수",
      a * b, numWrongs(a * b, 100, [a * o + a * t, a * (b + 1), a * b + 1000]),
      [a + " × " + o + " = " + (a * o) + " (일의 자리 부분)", a + " × " + t + "0 = " + (a * t * 10) + " (십의 자리 부분)", (a * o) + " + " + (a * t * 10) + " = " + (a * b) + "이에요."]);
  };

  GEN.div3x2 = function () {
    // 세 자리 수가 되려면 몫이 100 ÷ b 이상이어야 해요. (예전에는 이 조건이 맞지 않아 멈추지 않았습니다.)
    var q = ri(3, 9), b = ri(Math.ceil(100 / q), 48), r = ri(0, b - 1);
    var a = b * q + r;
    if (a > 999) { r = 0; a = b * q; }
    if (r === 0) {
      return make(a + " ÷ " + b + " = ?", "세 자리 수 ÷ 두 자리 수",
        q, numWrongs(q, 1, [q + 2, q - 1]),
        [b + " × " + q + " = " + a + "예요.", "그래서 몫은 " + q + "이에요."]);
    }
    return make(a + " ÷ " + b + " = ? (몫과 나머지)", "나머지가 있는 나눗셈",
      "몫 " + q + ", 나머지 " + r,
      ["몫 " + q + ", 나머지 " + (r + 1), "몫 " + (q + 1) + ", 나머지 " + r, "몫 " + q + ", 나머지 " + (r + b)],
      [b + " × " + q + " = " + (b * q) + ", " + a + " - " + (b * q) + " = " + r + "이에요.", "나머지 " + r + "은 나누는 수 " + b + "보다 작아요.", "그래서 몫 " + q + ", 나머지 " + r + "이에요."]);
  };

  GEN.angle = function () {
    var type = ri(1, 3);
    if (type === 1) {
      var a = ri(30, 80), b = ri(30, 80);
      var c = 180 - a - b;
      return make("삼각형의 두 각이 " + a + "°, " + b + "°일 때 나머지 한 각은?", "삼각형 세 각의 합 180°",
        c + "°", [(c + 10) + "°", (180 - a) + "°", (c - 10) + "°"],
        ["삼각형 세 각의 합은 180°예요.", a + " + " + b + " = " + (a + b) + "°", "180 - " + (a + b) + " = " + c + "°예요."]);
    }
    if (type === 2) {
      var a2 = ri(50, 120), b2 = ri(50, 120), c2 = ri(50, 120);
      if (a2 + b2 + c2 >= 340) c2 = 340 - a2 - b2;
      var d = 360 - a2 - b2 - c2;
      return make("사각형의 세 각이 " + a2 + "°, " + b2 + "°, " + c2 + "°일 때 나머지 각은?", "사각형 네 각의 합 360°",
        d + "°", [(d + 10) + "°", (d - 10) + "°", (360 - a2 - b2) + "°"],
        ["사각형 네 각의 합은 360°예요.", a2 + " + " + b2 + " + " + c2 + " = " + (a2 + b2 + c2) + "°", "360 - " + (a2 + b2 + c2) + " = " + d + "°예요."]);
    }
    var ang = pick([25, 35, 45, 55, 65, 75, 85, 95, 105, 115, 125, 135, 145, 155]);
    var kind = ang < 90 ? "예각" : (ang === 90 ? "직각" : "둔각");
    return make("각도 " + ang + "°는 어떤 각일까요?", "예각·직각·둔각",
      kind, kind === "예각" ? ["둔각", "직각", "평각"] : (kind === "직각" ? ["예각", "둔각", "평각"] : ["예각", "직각", "평각"]),
      ["직각은 90°예요.", ang + "°는 90°보다 " + (ang < 90 ? "작아요" : "커요") + ".", "그래서 " + kind + "이에요."]);
  };

  GEN.fracDecAS = function () {
    if (Math.random() < 0.5) {
      var d = ri(5, 12), n1 = ri(1, 3), n2 = ri(1, Math.min(3, d - 1));
      if (n1 + n2 >= d) n2 = d - 1 - n1 > 0 ? ri(1, d - 1 - n1) : 1;
      if (Math.random() < 0.5) {
        return make(n1 + "/" + d + " + " + n2 + "/" + d + " = ?", "분모가 같은 분수의 덧셈",
          fstr(n1 + n2, d), [fstr(n1 + n2, d * 2), fstr(n1 * n2, d), fstr(n1 + n2 + 1, d)],
          ["분모는 그대로 두고 분자끼리 더해요.", n1 + " + " + n2 + " = " + (n1 + n2) + "이므로 " + fstr(n1 + n2, d) + "이에요."]);
      }
      var m1 = Math.max(n1, n2) + 1, m2 = Math.min(n1, n2);
      if (m1 >= d) m1 = d - 1;
      return make(m1 + "/" + d + " - " + m2 + "/" + d + " = ?", "분모가 같은 분수의 뺄셈",
        fstr(m1 - m2, d), [fstr(m1 - m2, d * 2), fstr(m1 + m2, d), fstr(m1 - m2 + 1, d)],
        ["분모는 그대로 두고 분자끼리 빼요.", m1 + " - " + m2 + " = " + (m1 - m2) + "이므로 " + fstr(m1 - m2, d) + "이에요."]);
    }
    var a1 = ri(10, 89), a2 = ri(10, 99), b1 = ri(1, 9), b2 = ri(1, 9);
    var v1 = a1 * 10 + b1, v2 = a2 * 10 + b2;
    if (Math.random() < 0.5) {
      var sum = (v1 + v2) / 100;
      return make(dstr((a1 * 10 + b1) / 100) + " + " + dstr((a2 * 10 + b2) / 100) + " = ?", "소수의 덧셈 (자리 맞추기)",
        dstr(sum), [dstr((v1 + v2) / 10), String(v1 + v2), dstr(sum + 0.1)],
        ["소수점을 세로로 맞추고 계산해요.", (a1 * 10 + b1) + " + " + (a2 * 10 + b2) + " = " + (v1 + v2) + " (0.01이 " + (v1 + v2) + "개)", "그래서 " + dstr(sum) + "이에요."]);
    }
    var big = Math.max(v1, v2), small = Math.min(v1, v2);
    var diff = (big - small) / 100;
    return make(dstr(big / 100) + " - " + dstr(small / 100) + " = ?", "소수의 뺄셈 (자리 맞추기)",
      dstr(diff), [dstr((big - small) / 10), String(big - small), dstr(diff + 1)],
      ["소수점을 세로로 맞춰요.", big + " - " + small + " = " + (big - small) + " (0.01이 " + (big - small) + "개)", "그래서 " + dstr(diff) + "이에요."]);
  };

  /* ---------- 5학년 ---------- */
  GEN.factorMultiple = function () {
    var type = ri(1, 3);
    if (type === 1) {
      var n = pick([12, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45]);
      var c = countDivisors(n);
      return make(n + "의 약수는 모두 몇 개일까요?", "약수의 개수",
        c + "개", [(c + 1) + "개", (c - 1) + "개", (c + 2) + "개"],
        ["약수는 " + n + "을 나누어떨어지게 하는 수예요.", n + "의 약수: " + divisors(n).join(", "), "모두 " + c + "개예요."]);
    }
    if (type === 2) {
      var a = ri(6, 40), b = ri(6, 40);
      while (a === b) b = ri(6, 40);
      var g = gcd(a, b);
      return make(a + waGwa(a) + " " + b + "의 최대공약수는?", "최대공약수",
        g, numWrongs(g, 1, [gcd(a * 2, b) || g, lcm(a, b), g * 2]),
        [a + "의 약수: " + divisors(a).join(", "), b + "의 약수: " + divisors(b).join(", "), "공통인 약수 중 가장 큰 수는 " + g + "이에요."]);
    }
    var x = ri(3, 9), y = ri(3, 9);
    while (x === y) y = ri(3, 9);
    var l = lcm(x, y);
    return make(x + waGwa(x) + " " + y + "의 최소공배수는?", "최소공배수",
      l, numWrongs(l, x, [x * y * 2, l / x, gcd(x, y) * 2]),
      [x + "의 배수: " + [x, x * 2, x * 3, x * 4, x * 5, x * 6].join(", ") + " …", y + "의 배수: " + [y, y * 2, y * 3, y * 4, y * 5, y * 6].join(", ") + " …", "처음 같이 나오는 수는 " + l + "이에요."]);
  };

  GEN.reduceCommon = function () {
    var type = ri(1, 3);
    if (type === 1) {
      var g = pick([2, 3, 4, 5, 6]), n = ri(1, 5), d = n + ri(1, 4);
      var N = n * g, D = d * g;
      while (gcd(n, d) !== 1) { n = ri(1, 5); d = n + ri(1, 4); N = n * g; D = d * g; }
      return make(N + "/" + D + "을 기약분수로 나타내면?", "약분",
        fstr(N, D), [fstr(N, D + 1), fstr(N + 1, D), fstr(N, D * 2)],
        [N + "과 " + D + "의 최대공약수는 " + g + "예요.", "분자와 분모를 " + g + "로 나누면 " + N + "÷" + g + " = " + n + ", " + D + "÷" + g + " = " + d + "예요.", "그래서 " + fstr(N, D) + "이에요."]);
    }
    if (type === 2) {
      var d1 = pick([2, 3, 4, 5, 6]), d2 = pick([4, 6, 8, 9, 10, 12]);
      if (d1 === d2) d2 = d1 * 2;
      var l = lcm(d1, d2);
      // 약분하지 않고 공통분모 l로 맞춘 모양 그대로 적어야 '통분'이 됩니다.
      var A = l / d1, B = l / d2;
      var pair = function (x, y, den) { return x + "/" + den + "와 " + y + "/" + den; };
      return make("1/" + d1 + "과 1/" + d2 + "을 통분하면?", "통분",
        pair(A, B, l),
        [pair(A, B, l * 2), pair(1, 1, l), pair(A + 1, B, l), pair(A, B + 1, l)],
        ["분모 " + d1 + "과 " + d2 + "의 최소공배수는 " + l + "이에요.", "분모를 " + l + "로 맞추어요.", "그래서 " + pair(A, B, l) + "이에요."]);
    }
    var den = pick([12, 15, 18, 20, 24]);
    var bases = divisors(den).filter(function (x) { return x > 1 && x < den; });
    var base = pick(bases);
    var num = ri(1, base - 1);
    var mult = den / base;
    var answer = num * mult;
    return make(num + "/" + base + " = □/" + den + "  ( □ 에 들어갈 수 )", "분모를 바꾼 같은 크기 분수",
      answer, numWrongs(answer, 2, [den, num + base]),
      ["분모가 " + base + "에서 " + den + "로 " + mult + "배가 되었어요.", "분자도 " + mult + "배: " + num + " × " + mult + " = " + answer + ".", "그래서 □는 " + answer + "이에요."]);
  };

  GEN.fracAS = function () {
    var d1 = pick([2, 3, 4, 5, 6, 8]), d2 = pick([2, 3, 4, 5, 6, 8, 10, 12]);
    if (d1 === d2) d2 = d1 === 12 ? 8 : d1 + 1;
    var l = lcm(d1, d2);
    var n1 = ri(1, d1 - 1), n2 = ri(1, d2 - 1);
    var plus = Math.random() < 0.6;
    var N = plus ? n1 * (l / d1) + n2 * (l / d2) : n1 * (l / d1) - n2 * (l / d2);
    if (N <= 0) { plus = true; N = n1 * (l / d1) + n2 * (l / d2); }
    var ans = fstr(N, l);
    var other = plus ? fstr(n2 * (l / d1) + n1 * (l / d2), l) : fstr(n2 * (l / d1) + n1 * (l / d2), l);
    return make(n1 + "/" + d1 + (plus ? " + " : " - ") + n2 + "/" + d2 + " = ?", "분모가 다른 분수의 " + (plus ? "덧셈" : "뺄셈"),
      ans, [other, fstr(N + 1, l), fstr(N, l * 2)],
      ["분모 " + d1 + "과 " + d2 + "의 최소공배수 " + l + "로 통분해요.", n1 + "/" + d1 + " = " + (n1 * l / d1) + "/" + l + ", " + n2 + "/" + d2 + " = " + (n2 * l / d2) + "/" + l, "분자끼리 " + (plus ? "더하면 " : "빼면 ") + N + "/" + l + ", 곧 " + ans + "이에요."]);
  };

  GEN.fracMul = function () {
    if (Math.random() < 0.65) {
      var a = ri(1, 5), b = ri(2, 7), c = ri(1, 5), d = ri(2, 7);
      while (a >= b) b = a + ri(1, 3);
      while (c >= d) d = c + ri(1, 3);
      return make(a + "/" + b + " × " + c + "/" + d + " = ?", "분수의 곱셈",
        fstr(a * c, b * d), [fstr(a * c, b + d), fstr(a + c, b * d), fstr(a * d, b * c)],
        ["분자는 분자끼리, 분모는 분모끼리 곱해요.", a + " × " + c + " = " + (a * c) + ", " + b + " × " + d + " = " + (b * d), (a * c) + "/" + (b * d) + "을 약분하면 " + fstr(a * c, b * d) + "이에요."]);
    }
    var w = ri(2, 6), n = ri(1, 4), d = ri(3, 7);
    while (n >= d) d = n + 1;
    return make(w + " × " + n + "/" + d + " = ?", "자연수 × 분수",
      fstr(w * n, d), [fstr(w * n, d * w), fstr(w + n, d), fstr(w * n, d + w)],
      ["자연수는 분모가 1인 분수예요: " + w + " = " + w + "/1", "분자는 " + w + " × " + n + " = " + (w * n) + ", 분모는 그대로 " + d + "예요.", "그래서 " + fstr(w * n, d) + "이에요."]);
  };

  GEN.areaPeri = function () {
    var type = ri(1, 5);
    if (type === 1) {
      var a = ri(3, 15), b = ri(2, 20);
      return make("가로 " + a + "cm, 세로 " + b + "cm인 직사각형의 넓이는?", "직사각형의 넓이",
        (a * b) + "cm²", [(2 * (a + b)) + "cm²", (a * b + a) + "cm²", (a + b) + "cm²"],
        ["직사각형의 넓이 = 가로 × 세로예요.", a + " × " + b + " = " + (a * b) + "이에요.", "그래서 " + (a * b) + "cm²예요."]);
    }
    if (type === 2) {
      var s = ri(3, 12);
      return make("한 변이 " + s + "cm인 정사각형의 둘레는?", "정사각형의 둘레",
        (4 * s) + "cm", [(s * s) + "cm", (2 * s) + "cm", (3 * s) + "cm"],
        ["정사각형은 네 변의 길이가 모두 같아요.", "둘레 = " + s + " × 4 = " + (4 * s) + "cm예요."]);
    }
    if (type === 3) {
      var base = ri(4, 12) * 2, h = ri(3, 10);
      return make("밑변이 " + base + "cm, 높이가 " + h + "cm인 삼각형의 넓이는?", "삼각형의 넓이",
        (base * h / 2) + "cm²", [(base * h) + "cm²", (base + h) + "cm²", (base * h / 2 + 2) + "cm²"],
        ["삼각형의 넓이 = 밑변 × 높이 ÷ 2예요.", base + " × " + h + " = " + (base * h), (base * h) + " ÷ 2 = " + (base * h / 2) + "이에요."]);
    }
    if (type === 4) {
      var b2 = ri(4, 12), h2 = ri(3, 9);
      return make("밑변이 " + b2 + "cm, 높이가 " + h2 + "cm인 평행사변형의 넓이는?", "평행사변형의 넓이",
        (b2 * h2) + "cm²", [(b2 * h2 / 2) + "cm²", (2 * (b2 + h2)) + "cm²", (b2 + h2) + "cm²"],
        ["평행사변형의 넓이 = 밑변 × 높이예요.", b2 + " × " + h2 + " = " + (b2 * h2) + "이에요."]);
    }
    var top = ri(3, 9), bottom = top + ri(2, 8), height = ri(2, 8) * 2;
    return make("윗변이 " + top + "cm, 아랫변이 " + bottom + "cm, 높이가 " + height + "cm인 사다리꼴의 넓이는?", "사다리꼴의 넓이",
      ((top + bottom) * height / 2) + "cm²", [(top * bottom) + "cm²", ((top + bottom) * height) + "cm²", ((top + bottom) + height) + "cm²"],
      ["사다리꼴의 넓이 = (윗변 + 아랫변) × 높이 ÷ 2예요.", "(" + top + " + " + bottom + ") × " + height + " ÷ 2 = " + ((top + bottom) * height / 2) + "이에요."]);
  };

  /* ---------- 6학년 ---------- */
  GEN.fracDiv = function () {
    if (Math.random() < 0.65) {
      var a = ri(1, 5), b = ri(2, 6), c = ri(1, 5), d = ri(2, 6);
      while (a >= b) b = a + 1;
      while (c >= d) d = c + 1;
      var n = a * d, m = b * c;
      return make(a + "/" + b + " ÷ " + c + "/" + d + " = ?", "분수의 나눗셈",
        fstr(n, m), [fstr(a * c, b * d), fstr(b * c, a * d), fstr(n, m * 2)],
        ["나누기는 나누는 수의 역수를 곱하는 것과 같아요.", a + "/" + b + " × " + d + "/" + c + " = " + (a * d) + "/" + (b * c), "약분하면 " + fstr(n, m) + "이에요."]);
    }
    var q = ri(2, 9), dd = ri(2, 9);
    var dividend = q * dd / 10;
    return make(dstr(dividend) + " ÷ " + dstr(dd / 10) + " = ?", "소수의 나눗셈",
      String(q), [String(q + 1), String(q - 1), dstr(dividend / dd * 10 * 10)],
      ["나누는 수 " + dstr(dd / 10) + "을 자연수로 만들려고 둘 다 10배 해요.", dstr(dividend * 10) + " ÷ " + dd + " = " + q, "그래서 " + q + "이에요."]);
  };

  GEN.percent = function () {
    var type = ri(1, 4);
    if (type === 1) {
      var T = pick([20, 25, 40, 50, 80]), pct = pick([10, 20, 25, 30, 40, 50, 60, 75]);
      for (var gd = 0; gd < 40 && (T * pct) % 100 !== 0; gd++) pct = pick([10, 20, 25, 30, 40, 50, 60, 75]);
      if ((T * pct) % 100 !== 0) pct = 50;
      var P = T * pct / 100;
      return make("전체 " + T + "명 중 " + P + "명이 참가했어요. 참가한 사람의 비율은 몇 %일까요?", "백분율",
        pct + "%", [(pct + 10) + "%", (pct - 5) + "%", (100 - pct) + "%"],
        ["(비교하는 양) ÷ (기준량) × 100을 해요.", P + " ÷ " + T + " = " + dstr(P / T), dstr(P / T) + " × 100 = " + pct + "이므로 " + pct + "%예요."]);
    }
    if (type === 2) {
      var p = pick([0.35, 0.4, 0.12, 0.6, 0.75, 0.05, 0.8]);
      return make("비율이 " + dstr(p) + "일 때 백분율은?", "비율과 백분율",
        dstr(p * 100) + "%", [dstr(p) + "%", dstr(p * 10) + "%", dstr(p * 1000) + "%"],
        ["백분율은 비율에 100을 곱해 %를 붙인 수예요.", dstr(p) + " × 100 = " + dstr(p * 100) + "이에요."]);
    }
    if (type === 3) {
      var a = ri(1, 5), b = ri(a + 1, 9);
      return make(a + " : " + b + "의 비율을 소수로 나타내면?", "비율",
        dstr(a / b), [dstr(b / a), dstr(a / b / 10), dstr((a + 1) / b)],
        ["비율 = (앞의 수) ÷ (뒤의 수)예요.", a + " ÷ " + b + " = " + dstr(a / b) + "이에요."]);
    }
    var whole = pick([20, 30, 40, 50, 60]), pc = pick([10, 20, 25, 30, 40, 50]);
    var part = whole * pc / 100;
    return make(whole + "의 " + pc + "%는 얼마일까요?", "백분율 구하기",
      String(part), [String(part + 1), String(whole * pc / 1000), String(whole - part)],
      [whole + " × " + pc + "/100을 해요.", whole + " × " + pc + " = " + (whole * pc) + ", " + (whole * pc) + " ÷ 100 = " + part + "이에요."]);
  };

  GEN.proportion = function () {
    var type = ri(1, 2);
    var a = ri(1, 5), b = ri(2, 7), k = ri(2, 6);
    if (type === 1) {
      return make(a + " : " + b + " = " + (a * k) + " : □  ( □ 에 들어갈 수 )", "비례식",
        b * k, numWrongs(b * k, b, [a * k + b, b * k + a, k]),
        ["비례식에서 양쪽의 비율이 같아요.", "앞의 수가 " + a + "에서 " + (a * k) + "로 " + k + "배가 되었어요.", "뒤의 수도 " + k + "배: " + b + " × " + k + " = " + (b * k) + "이에요."]);
    }
    return make("□ : " + b + " = " + (a * k) + " : " + (b * k) + "  ( □ 에 들어갈 수 )", "비례식",
      a, numWrongs(a, 1, [a * k, b * k, k]),
      ["뒤의 수가 " + b + "에서 " + (b * k) + "로 " + k + "배가 되었어요.", "앞의 수도 " + k + "배이어야 하므로 □ = " + a + "예요."]);
  };

  GEN.circle = function () {
    if (Math.random() < 0.5) {
      var d = ri(2, 20);
      var circ = Math.round(2 * 3.14 * (d / 2) * 100) / 100;
      var isDia = Math.random() < 0.5;
      if (isDia) {
        var c1 = Math.round(3.14 * d * 100) / 100;
        return make("지름이 " + d + "cm인 원의 둘레는? (원주율 3.14)", "원의 둘레",
          dstr(c1) + "cm", [dstr(c1 / 2) + "cm", dstr(c1 * 2) + "cm", dstr(d * d * 3.14) + "cm"],
          ["원의 둘레 = 지름 × 원주율이에요.", d + " × 3.14 = " + dstr(c1) + "이에요."]);
      }
      var r = ri(1, 10);
      var c2 = Math.round(2 * 3.14 * r * 100) / 100;
      return make("반지름이 " + r + "cm인 원의 둘레는? (원주율 3.14)", "원의 둘레",
        dstr(c2) + "cm", [dstr(c2 / 2) + "cm", dstr(3.14 * r * r) + "cm", dstr(c2 + 6.28) + "cm"],
        ["원의 둘레 = 반지름 × 2 × 원주율이에요.", r + " × 2 = " + (r * 2) + ", " + (r * 2) + " × 3.14 = " + dstr(c2) + "이에요."]);
    }
    var rr = ri(1, 10);
    var area = Math.round(3.14 * rr * rr * 100) / 100;
    return make("반지름이 " + rr + "cm인 원의 넓이는? (원주율 3.14)", "원의 넓이",
      dstr(area) + "cm²", [dstr(2 * 3.14 * rr) + "cm²", dstr(area * 2) + "cm²", dstr(3.14 * rr) + "cm²"],
      ["원의 넓이 = 반지름 × 반지름 × 원주율이에요.", rr + " × " + rr + " = " + (rr * rr), (rr * rr) + " × 3.14 = " + dstr(area) + "이에요."]);
  };

  GEN.boxSolid = function () {
    var a = ri(2, 9), b = ri(2, 9), c = ri(2, 9);
    if (Math.random() < 0.5) {
      return make("가로 " + a + "cm, 세로 " + b + "cm, 높이 " + c + "cm인 직육면체의 부피는?", "직육면체의 부피",
        (a * b * c) + "cm³", [(2 * (a * b + b * c + a * c)) + "cm³", (a * b + c) + "cm³", (a + b + c) + "cm³"],
        ["직육면체의 부피 = 가로 × 세로 × 높이예요.", a + " × " + b + " = " + (a * b), (a * b) + " × " + c + " = " + (a * b * c) + "이에요."]);
    }
    return make("가로 " + a + "cm, 세로 " + b + "cm, 높이 " + c + "cm인 직육면체의 겉넓이는?", "직육면체의 겉넓이",
      (2 * (a * b + b * c + a * c)) + "cm²", [(a * b * c) + "cm²", (a * b + b * c + a * c) + "cm²", (4 * (a + b + c)) + "cm²"],
      ["겉넓이는 여섯 면의 넓이를 모두 더한 것이에요.", "(" + a + "×" + b + ") + (" + b + "×" + c + ") + (" + a + "×" + c + ") = " + (a * b + b * c + a * c), "이것이 두 벌 있으므로 × 2 = " + (2 * (a * b + b * c + a * c)) + "이에요."]);
  };

  /* =====================================================================
   * 꺾은선그래프 — 자료를 그대로 SVG로 그립니다.
   * 문제의 정답은 그래프에 찍힌 값 배열에서 계산하고, 같은 배열로 그림을 그려
   * '보이는 그래프'와 '정답'이 언제나 같게 합니다.
   * ===================================================================== */
  var LG_W = 320, LG_H = 200, LG_PL = 38, LG_PR = 12, LG_PT = 14, LG_PB = 30;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function r1(x) { return Math.round(x * 10) / 10; }
  function clampInt(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /** 그래프 눈금 값 목록 (min부터 step씩 max까지) */
  function lgGrid(c) {
    var out = [];
    for (var v = c.min; v <= c.max + 1e-9; v += c.step) out.push(Math.round(v));
    return out;
  }
  function lgPoint(g, i) {
    var n = g.v.length;
    var pw = LG_W - LG_PL - LG_PR, ph = LG_H - LG_PT - LG_PB;
    var cx = LG_PL + (n > 1 ? (pw * i) / (n - 1) : pw / 2);
    var cy = LG_PT + ph * (1 - (g.v[i] - g.min) / (g.max - g.min));
    return { x: r1(cx), y: r1(cy) };
  }
  function lgTicks(g) {
    var out = [], k = Math.round((g.max - g.min) / g.step);
    for (var i = 0; i <= k; i++) out.push(Math.round(g.min + g.step * i));
    return out;
  }

  /** 꺾은선그래프 SVG 문자열. 눈금선·축 이름·물결선·점·꺾은선을 모두 그립니다. */
  function graphSVG(g) {
    if (!g || !g.v || !g.v.length) return "";
    var base = LG_H - LG_PB, plotH = LG_H - LG_PT - LG_PB, plotW = LG_W - LG_PL - LG_PR;
    var p = [];
    var ty = (LG_PT + base) / 2;
    var alt = g.alt || (g.x[0] + "부터 " + g.x[g.x.length - 1] + "까지의 값을 나타낸 꺾은선그래프");

    p.push('<svg class="line-graph" viewBox="0 0 ' + LG_W + ' ' + LG_H + '" width="100%" role="img" aria-label="' + esc(alt) + '">');

    // 세로축 눈금선과 눈금 숫자
    lgTicks(g).forEach(function (t) {
      var y = r1(LG_PT + plotH * (1 - (t - g.min) / (g.max - g.min)));
      p.push('<line class="lg-grid" x1="' + LG_PL + '" y1="' + y + '" x2="' + (LG_W - LG_PR) + '" y2="' + y + '"/>');
      p.push('<text class="lg-tick" x="' + (LG_PL - 6) + '" y="' + r1(y + 3.4) + '" text-anchor="end">' + t + '</text>');
    });

    // 축
    p.push('<line class="lg-axis" x1="' + LG_PL + '" y1="' + LG_PT + '" x2="' + LG_PL + '" y2="' + base + '"/>');
    p.push('<line class="lg-axis" x1="' + LG_PL + '" y1="' + base + '" x2="' + (LG_W - LG_PR) + '" y2="' + base + '"/>');

    // 물결선 (0부터 시작하지 않을 때 변화가 잘 보이도록 축을 끊은 표시)
    if (g.breakAxis) {
      p.push('<rect x="' + (LG_PL - 7) + '" y="' + (base - 14) + '" width="14" height="15" fill="#fff"/>');
      p.push('<path class="lg-break" d="M' + (LG_PL - 5) + ',' + (base - 5) + ' l10,-7 M' + (LG_PL - 5) + ',' + (base - 11) + ' l10,-7"/>');
    }

    // 가로축 이름
    g.x.forEach(function (lab, i) {
      var pt = lgPoint(g, i);
      p.push('<text class="lg-xlab" x="' + pt.x + '" y="' + (base + 15) + '" text-anchor="middle">' + esc(lab) + '</text>');
    });

    // 꺾은선과 점
    var pts = [];
    for (var i = 0; i < g.v.length; i++) { var q = lgPoint(g, i); pts.push(q.x + "," + q.y); }
    p.push('<polyline class="lg-line" points="' + pts.join(" ") + '" fill="none"/>');
    g.v.forEach(function (val, i) {
      var pt = lgPoint(g, i);
      p.push('<circle class="lg-dot" cx="' + pt.x + '" cy="' + pt.y + '" r="3.4"/>');
      if (g.showValues) {
        // 첫 점·끝 점의 숫자는 축 눈금과 겹치지 않도록 안쪽으로 붙여요.
        var ach = pt.x < LG_PL + 14 ? "start" : (pt.x > LG_W - LG_PR - 14 ? "end" : "middle");
        var tx = ach === "start" ? pt.x + 5 : (ach === "end" ? pt.x - 5 : pt.x);
        p.push('<text class="lg-val" x="' + tx + '" y="' + r1(pt.y - 7) + '" text-anchor="' + ach + '">' + val + '</text>');
      }
    });

    // 세로축 단위 이름
    if (g.yTitle) {
      p.push('<text class="lg-unit" x="' + 11 + '" y="' + r1(ty) + '" text-anchor="middle" transform="rotate(-90 11 ' + r1(ty) + ')">' + esc(g.yTitle) + '</text>');
    }

    p.push('</svg>');
    return p.join("");
  }

  var LGC = [
    {
      key: "temp", x: ["1시", "2시", "3시", "4시", "5시", "6시"], nextX: "7시",
      unit: "°C", topic: "기온은", name: "기온", alt: "시각에 따른 기온을 나타낸 꺾은선그래프",
      up: "올랐나요", down: "내렸나요", trend: "올라간다면", trendDown: "내려간다면",
      min: 14, max: 28, step: 2
    },
    {
      key: "height", x: ["3월", "4월", "5월", "6월", "7월", "8월"], nextX: "9월",
      unit: "cm", topic: "키는", name: "키", alt: "월에 따른 지우의 키를 나타낸 꺾은선그래프",
      up: "자랐나요", down: "줄었나요", trend: "자란다면",
      min: 110, max: 140, step: 5, rising: true
    },
    {
      key: "sales", x: ["월요일", "화요일", "수요일", "목요일", "금요일"], nextX: "토요일",
      unit: "개", topic: "판매량은", name: "판매량", alt: "요일에 따른 판매량을 나타낸 꺾은선그래프",
      up: "늘었나요", down: "줄었나요", trend: "늘어난다면", trendDown: "줄어든다면",
      min: 20, max: 70, step: 10
    },
    {
      key: "reading", x: ["1일", "2일", "3일", "4일", "5일", "6일"], nextX: "7일",
      unit: "분", topic: "독서 시간은", name: "독서 시간", alt: "날짜에 따른 독서 시간을 나타낸 꺾은선그래프",
      up: "늘었나요", down: "줄었나요", trend: "늘어난다면", trendDown: "줄어든다면",
      min: 20, max: 80, step: 10
    }
  ];

  /** 단원 문제에 붙는 그래프 자료 (눈금 위의 값만 씁니다) */
  function lgGraph(c, v) {
    return {
      kind: "line", x: c.x.slice(), v: v.slice(),
      min: c.min, max: c.max, step: c.step, unit: c.unit,
      yTitle: "(" + c.unit + ")", breakAxis: c.min > 0,
      alt: c.alt, showValues: false
    };
  }
  /** 눈금 위를 오르내리는 자료 만들기 */
  function lgSeries(c, n) {
    var lv = lgGrid(c), out = [], k = ri(0, lv.length - 1);
    for (var i = 0; i < n; i++) {
      if (i) {
        var d = c.rising ? ri(0, 1) : ri(-2, 2);
        if (k + d < 0 || k + d > lv.length - 1) d = -d;     // 위아래 끝에서는 방향을 바꿔요.
        k = clampInt(k + d, 0, lv.length - 1);
      }
      out.push(lv[k]);
    }
    return out;
  }
  /** 정답과 겹치지 않는 오답 값 3~4개 */
  function lgWrongVals(right, step, extra) {
    var used = [right], out = [];
    function add(x) {
      if (!isFinite(x) || x <= 0 || used.indexOf(x) >= 0 || out.length >= 4) return;
      used.push(x); out.push(x);
    }
    (extra || []).forEach(add);
    for (var k = 1; out.length < 4 && k < 40; k++) { add(right + step * k); add(right - step * k); }
    return out.slice(0, 4);
  }
  /** 단원 문제에 직접 붙이는 그래프 (검증 정보 check 포함) */
  function lgG(x, v, min, max, step, unit, alt, check) {
    return {
      kind: "line", x: x.slice(), v: v.slice(), min: min, max: max, step: step, unit: unit,
      yTitle: "(" + unit + ")", breakAxis: min > 0, alt: alt, showValues: false, check: check
    };
  }
  function withGraph(p, g, check) {
    if (!p) return null;
    if (check) g.check = check;
    p.graph = g;
    return p;
  }

  GEN.lineGraph = function () {
    var c = pick(LGC), n = c.x.length;
    var types = c.rising
      ? ["read", "high", "low", "up", "steep", "same", "next"]
      : ["read", "high", "low", "up", "down", "steep", "same", "next"];
    var type = pick(types), v, i, j, k, g, ans, wrongs, steps, q, t, best;

    if (type === "read") {
      v = lgSeries(c, n);
      i = ri(0, n - 1);
      g = lgGraph(c, v);
      ans = v[i] + c.unit;
      wrongs = lgWrongVals(v[i], c.step, [v[(i + 1) % n], v[(i + 2) % n], v[(i + n - 1) % n]])
        .map(function (x) { return x + c.unit; });
      steps = [
        "가로축에서 " + c.x[i] + " 자리를 찾아요.",
        "그 자리의 점에서 세로축 눈금을 읽어요.",
        c.x[i] + "의 " + c.topic + " " + ans + "이에요."
      ];
      return withGraph(make(c.x[i] + "의 " + c.topic + " 몇 " + c.unit + "인가요?", "꺾은선그래프 · 값 읽기", ans, wrongs, steps), g, { k: "read", i: i });
    }

    if (type === "high" || type === "low") {
      v = lgSeries(c, n);
      best = type === "high" ? Math.max.apply(null, v) : Math.min.apply(null, v);
      if (v.filter(function (x) { return x === best; }).length !== 1) return null;
      i = v.indexOf(best);
      g = lgGraph(c, v);
      ans = c.x[i];
      wrongs = c.x.filter(function (x) { return x !== ans; }).slice(0, 3);
      steps = [
        "그래프에서 가장 " + (type === "high" ? "높은" : "낮은") + " 점을 찾아요.",
        c.x[i] + "의 점이 가장 " + (type === "high" ? "위" : "아래") + "에 있어요.",
        "그래서 가장 " + (type === "high" ? "높은" : "낮은") + " 때는 " + ans + "이에요."
      ];
      return withGraph(make("가장 " + (type === "high" ? "높은" : "낮은") + " 때는 언제인가요?", "꺾은선그래프 · 가장 큰 값", ans, wrongs, steps), g, { k: type });
    }

    if (type === "up" || type === "down") {
      v = lgSeries(c, n);
      var pairs = [];
      for (i = 0; i < n; i++) {
        for (j = i + 1; j < n; j++) {
          var ok = true;
          for (k = i; k < j; k++) {
            if (type === "up" ? v[k + 1] < v[k] : v[k + 1] > v[k]) { ok = false; break; }
          }
          if (ok && (type === "up" ? v[j] > v[i] : v[j] < v[i])) pairs.push([i, j]);
        }
      }
      if (!pairs.length) return null;
      var pr = pick(pairs);
      i = pr[0]; j = pr[1];
      var diff = type === "up" ? v[j] - v[i] : v[i] - v[j];
      g = lgGraph(c, v);
      ans = diff + c.unit;
      wrongs = lgWrongVals(diff, c.step, [diff + c.step, diff + 2 * c.step, v[j]]).map(function (x) { return x + c.unit; });
      steps = [
        c.x[i] + "의 값은 " + v[i] + c.unit + ", " + c.x[j] + "의 값은 " + v[j] + c.unit + "예요.",
        (type === "up" ? v[j] + " - " + v[i] : v[i] + " - " + v[j]) + " = " + diff + "이에요.",
        "그래서 " + c.x[i] + "부터 " + c.x[j] + "까지 " + diff + c.unit + (type === "up" ? " 올랐어요." : " 내렸어요.")
      ];
      return withGraph(make(c.x[i] + "부터 " + c.x[j] + "까지 " + c.topic + " 몇 " + c.unit + " " + (type === "up" ? c.up : c.down) + "?",
        type === "up" ? "꺾은선그래프 · 늘어난 정도" : "꺾은선그래프 · 줄어든 정도", ans, wrongs, steps), g, { k: "diff", i: i, j: j });
    }

    if (type === "steep") {
      v = lgSeries(c, n);
      var diffs = [], bv = 0;
      for (i = 0; i < n - 1; i++) { diffs.push(Math.abs(v[i + 1] - v[i])); }
      bv = Math.max.apply(null, diffs);
      if (!bv || diffs.filter(function (x) { return x === bv; }).length !== 1) return null;
      i = diffs.indexOf(bv);
      g = lgGraph(c, v);
      ans = c.x[i] + "~" + c.x[i + 1];
      var otherIv = [];
      for (t = 0; t < n - 1; t++) if (t !== i) otherIv.push(c.x[t] + "~" + c.x[t + 1]);
      wrongs = otherIv.slice(0, 3);
      steps = [
        "이웃한 두 점 사이가 얼마나 변했는지 살펴봐요.",
        c.x[i] + " " + v[i] + c.unit + " → " + c.x[i + 1] + " " + v[i + 1] + c.unit + "로 " + bv + c.unit + " 변했어요.",
        "그래프가 가장 가파른 구간은 " + ans + "예요."
      ];
      return withGraph(make("값이 가장 많이 변한 구간은 어디인가요?", "꺾은선그래프 · 기울기", ans, wrongs, steps), g, { k: "steep" });
    }

    if (type === "same") {
      v = lgSeries(c, n);
      var eq = [];
      for (i = 0; i < n - 1; i++) if (v[i] === v[i + 1]) eq.push(i);
      if (eq.length !== 1) return null;
      i = eq[0];
      g = lgGraph(c, v);
      ans = c.x[i] + "~" + c.x[i + 1];
      var diffIv = [];
      for (t = 0; t < n - 1; t++) if (t !== i) diffIv.push(c.x[t] + "~" + c.x[t + 1]);
      wrongs = diffIv.slice(0, 3);
      steps = [
        "값이 같은 두 점을 찾아요.",
        c.x[i] + "와 " + c.x[i + 1] + "가 모두 " + v[i] + c.unit + "로 같아요.",
        "그래서 " + ans + "에는 값이 변하지 않았어요."
      ];
      return withGraph(make("값이 변하지 않은 구간은 어디인가요?", "꺾은선그래프 · 변화 없는 구간", ans, wrongs, steps), g, { k: "same" });
    }

    // next — 마지막 세 점이 같은 폭으로 변할 때 다음 값 예상
    var lv = lgGrid(c), d = (c.rising ? 1 : pick([1, -1])) * c.step;
    var last = pick(lv);
    if (lv.indexOf(last + d) < 0 || lv.indexOf(last - 2 * d) < 0) return null;
    v = lgSeries(c, n - 3).concat([last - 2 * d, last - d, last]);
    g = lgGraph(c, v);
    ans = (last + d) + c.unit;
    wrongs = lgWrongVals(last + d, c.step, [last, last + 2 * d, last - d]).map(function (x) { return x + c.unit; });
    steps = [
      "마지막 두 눈금이 얼마씩 변했는지 봐요.",
      c.x[n - 2] + " " + v[n - 2] + c.unit + " → " + c.x[n - 1] + " " + v[n - 1] + c.unit + "처럼 " + Math.abs(d) + c.unit + "씩 " + (d > 0 ? "커져요." : "작아져요."),
      "그래서 " + c.nextX + "은 " + ans + "이에요."
    ];
    return withGraph(make("이와 같이 계속 " + (d > 0 ? c.trend : c.trendDown) + " " + c.nextX + "의 " + c.topic + " 몇 " + c.unit + "일까요?", "꺾은선그래프 · 값 예상", ans, wrongs, steps), g, { k: "next" });
  };

  /* =====================================================================
   * 커리큘럼 — 학년별 단원(개념 카드 + 엄선 문장제)
   * ===================================================================== */
  var GRADES = [
    {
      g: 2, label: "2학년", short: "2", color: "#0d9488",
      units: [
        {
          id: "g2u1", no: 1, title: "두 자리 수 덧셈과 뺄셈", emoji: "➕", gen: "addSub2",
          concept: [
            { t: "자리끼리 계산해요", d: "일의 자리는 일의 자리끼리, 십의 자리는 십의 자리끼리 더하고 빼요.", ex: "34 + 27 → 4+7=11, 30+20=50 → 61" },
            { t: "받아올림", d: "일의 자리 합이 10보다 크면 10을 묶어 십의 자리로 올려요.", ex: "38 + 25 → 8+5=13, 3+2+1=6 → 63" },
            { t: "받아내림", d: "일의 자리에서 뺄 수 없으면 십의 자리에서 10을 빌려 와요.", ex: "52 - 27 → 12-7=5, 4-2=2 → 25" }
          ],
          tip: "계산 메모장에 세로셈으로 써 보면 훨씬 쉬워요.",
          problems: [
            { q: "지우는 딱지 38장을 가지고 있었어요. 친구에게 15장을 더 받았습니다. 모두 몇 장일까요?", a: "53장", opts: ["43장", "52장", "63장"], steps: ["38 + 15를 계산해요.", "8+5=13 → 3을 쓰고 1을 올려요.", "3+1+1=5 → 53장이에요."] },
            { q: "버스에 47명이 타고 있었는데 19명이 내렸어요. 버스에 남은 사람은 몇 명일까요?", a: "28명", opts: ["32명", "38명", "27명"], steps: ["47 - 19를 계산해요.", "7에서 9를 뺄 수 없어 10을 빌려 와요: 17-9=8.", "3-1=2 → 28명이에요."] },
            { q: "사과가 26개, 배가 35개 있어요. 배는 사과보다 몇 개 더 많을까요?", a: "9개", opts: ["11개", "8개", "61개"], steps: ["더 많은 수에서 적은 수를 빼요.", "35 - 26 = 9예요."] }
          ]
        },
        {
          id: "g2u2", no: 2, title: "세 자리 수 덧셈과 뺄셈", emoji: "🔢", gen: "addSub3",
          concept: [
            { t: "백의 자리까지", d: "일 → 십 → 백의 자리 순서로 계산해요.", ex: "356 + 128 → 6+8=14, 5+2+1=8, 3+1=4 → 484" },
            { t: "0이 있는 수", d: "0이 있어도 자리를 비우지 않고 그 자리에 0을 써요.", ex: "305 + 120 = 425" },
            { t: "받아내림 두 번", d: "십의 자리가 0이면 백의 자리에서 빌려 와요.", ex: "402 - 178 → 12-8=4, 9-7=2, 3-1=2 → 224" }
          ],
          tip: "자리를 맞춰 쓰는 것이 첫걸음이에요.",
          problems: [
            { q: "도서관에 책이 356권 있었어요. 128권을 더 들여왔습니다. 모두 몇 권일까요?", a: "484권", opts: ["474권", "494권", "224권"], steps: ["356 + 128을 계산해요.", "6+8=14 → 4를 쓰고 1을 올려요.", "5+2+1=8, 3+1=4 → 484권이에요."] },
            { q: "운동장에 725명이 있었는데 268명이 집에 갔어요. 남은 사람은 몇 명일까요?", a: "457명", opts: ["463명", "447명", "993명"], steps: ["725 - 268을 계산해요.", "5에서 8을 뺄 수 없어 빌려 와요: 15-8=7.", "11-6=5, 6-2=4 → 457명이에요."] },
            { q: "한 상자에 340개, 다른 상자에 275개가 들어 있어요. 모두 몇 개일까요?", a: "615개", opts: ["515개", "625개", "605개"], steps: ["340 + 275를 계산해요.", "0+5=5, 4+7=11 → 1을 쓰고 1을 올려요.", "3+2+1=6 → 615개예요."] }
          ]
        },
        {
          id: "g2u3", no: 3, title: "곱셈구구 (2~9단)", emoji: "✖️", gen: "gugudan",
          concept: [
            { t: "같은 수를 여러 번", d: "곱셈은 같은 수를 여러 번 더한 것을 짧게 쓴 거예요.", ex: "4 × 3 = 4+4+4 = 12" },
            { t: "하나씩 늘어나요", d: "한 단에서 곱하는 수가 1 커지면 답은 그 단만큼 커져요.", ex: "7×5=35 → 7×6=42" },
            { t: "순서를 바꿔도 같아요", d: "3 × 8과 8 × 3은 답이 같아요.", ex: "3×8 = 8×3 = 24" }
          ],
          tip: "2·5단부터 익히면 나머지 단이 쉬워져요.",
          problems: [
            { q: "한 봉지에 사탕이 7개씩 들어 있어요. 6봉지에는 사탕이 모두 몇 개일까요?", a: "42개", opts: ["36개", "48개", "13개"], steps: ["7개씩 6봉지 → 7 × 6이에요.", "7 × 5 = 35, 35 + 7 = 42예요."] },
            { q: "친구 8명이 연필을 9자루씩 받았어요. 모두 몇 자루일까요?", a: "72자루", opts: ["63자루", "81자루", "17자루"], steps: ["9자루씩 8명 → 9 × 8이에요.", "9 × 8 = 72예요."] },
            { q: "상자 6개에 귤을 8개씩 담았어요. 귤은 모두 몇 개일까요?", a: "48개", opts: ["42개", "54개", "14개"], steps: ["8개씩 6상자 → 8 × 6이에요.", "8 × 6 = 48이에요."] }
          ]
        },
        {
          id: "g2u4", no: 4, title: "시각과 시간", emoji: "🕒", gen: "clock",
          concept: [
            { t: "1시간 = 60분", d: "긴바늘이 한 바퀴 도는 동안 60분, 곧 1시간이 지나요.", ex: "3시 → 3시 30분은 30분 뒤" },
            { t: "몇 분 뒤", d: "분끼리 더해 60분이 넘으면 1시간으로 바꿔요.", ex: "2시 40분 + 30분 → 3시 10분" },
            { t: "걸린 시간", d: "끝난 시각에서 시작한 시각을 빼면 걸린 시간이 돼요.", ex: "9시 20분 ~ 10시 5분 = 45분" }
          ],
          tip: "시계 그림을 떠올리며 긴바늘이 움직이는 만큼 세어 보세요.",
          problems: [
            { q: "오후 1시 50분에 영화가 시작해서 40분 동안 했어요. 끝난 시각은 몇 시 몇 분일까요?", a: "2시 30분", opts: ["2시 40분", "1시 90분", "3시 30분"], steps: ["50분 + 40분 = 90분이에요.", "90분은 1시간 30분이에요.", "1시 + 1시간 = 2시, 그래서 2시 30분이에요."] },
            { q: "오전 8시 15분에 집을 나서 35분 걸려 학교에 도착했어요. 도착한 시각은?", a: "8시 50분", opts: ["8시 40분", "9시 50분", "7시 40분"], steps: ["15분 + 35분 = 50분이에요.", "아직 1시간이 되지 않았어요.", "그래서 8시 50분이에요."] },
            { q: "숙제를 4시 20분에 시작해 5시까지 했어요. 숙제에 걸린 시간은 몇 분일까요?", a: "40분", opts: ["30분", "20분", "1시간 20분"], steps: ["4시 20분부터 5시까지는 40분이에요.", "5시 - 4시 20분 = 40분이에요."] }
          ]
        },
        {
          id: "g2u5", no: 5, title: "길이 재기 (cm·m)", emoji: "📏", gen: "length",
          concept: [
            { t: "1m = 100cm", d: "1미터는 100센티미터예요.", ex: "2m = 200cm" },
            { t: "m와 cm 함께 쓰기", d: "1m보다 길면 '몇 m 몇 cm'로 나타내요.", ex: "250cm = 2m 50cm" },
            { t: "단위를 맞춰 계산", d: "더할 때는 cm끼리, m끼리 맞춰 계산해요.", ex: "1m 20cm + 60cm = 1m 80cm" }
          ],
          tip: "자로 재어 본 물건을 떠올리면 길이가 몸에 익어요.",
          problems: [
            { q: "책상의 길이가 120cm예요. 이것은 몇 m 몇 cm일까요?", a: "1m 20cm", opts: ["1m 2cm", "12m", "1m 200cm"], steps: ["100cm가 1m예요.", "120cm = 100cm + 20cm", "그래서 1m 20cm예요."] },
            { q: "줄넘기 2m 50cm와 1m 70cm를 이어 붙이면 모두 몇 m 몇 cm일까요?", a: "4m 20cm", opts: ["4m 12cm", "3m 20cm", "3m 120cm"], steps: ["50cm + 70cm = 120cm예요.", "120cm = 1m 20cm예요.", "2m + 1m + 1m = 4m → 4m 20cm예요."] },
            { q: "3m 80cm는 몇 cm일까요?", a: "380cm", opts: ["38cm", "308cm", "3800cm"], steps: ["3m = 300cm예요.", "300cm + 80cm = 380cm예요."] }
          ]
        }
      ]
    },
    {
      g: 3, label: "3학년", short: "3", color: "#2563eb",
      units: [
        {
          id: "g3u1", no: 1, title: "세 자리 수 덧셈·뺄셈", emoji: "🧮", gen: "addSub3mix",
          concept: [
            { t: "차례대로 계산", d: "덧셈과 뺄셈이 섞이면 앞에서부터 차례로 계산해요.", ex: "300 + 250 - 180 = 370" },
            { t: "받아올림·받아내림", d: "자리끼리 계산하며 10이 넘으면 올리고, 모자라면 빌려 와요.", ex: "468 + 259 = 727" },
            { t: "어림하기", d: "계산 전에 백 단위로 어림하면 답이 맞는지 금방 알 수 있어요.", ex: "468+259 ≈ 500+300 = 800" }
          ],
          tip: "답을 구한 뒤 어림한 값과 비교해 보세요.",
          problems: [
            { q: "어제는 468개, 오늘은 259개를 팔았어요. 이틀 동안 판 것은 모두 몇 개일까요?", a: "727개", opts: ["717개", "627개", "737개"], steps: ["468 + 259를 계산해요.", "8+9=17 → 7을 쓰고 1을 올리고, 6+5+1=12 → 2를 쓰고 1을 올려요.", "4+2+1=7 → 727개예요."] },
            { q: "1000원을 내고 375원짜리 공책을 샀어요. 거스름돈은 얼마일까요?", a: "625원", opts: ["725원", "635원", "375원"], steps: ["1000 - 375를 계산해요.", "1000 - 300 = 700, 700 - 75 = 625예요."] },
            { q: "482 + 219 - 156 = ?", a: "545", opts: ["555", "857", "445"], steps: ["앞에서부터 계산해요.", "482 + 219 = 701", "701 - 156 = 545예요."] }
          ]
        },
        {
          id: "g3u2", no: 2, title: "나눗셈 기초", emoji: "➗", gen: "divBasic",
          concept: [
            { t: "똑같이 나누기", d: "나눗셈은 똑같이 나눈 몫을 구하는 계산이에요.", ex: "12 ÷ 3 = 4" },
            { t: "몫과 나머지", d: "딱 나누어떨어지지 않으면 남는 수가 나머지예요.", ex: "17 ÷ 5 = 몫 3, 나머지 2" },
            { t: "나머지는 나누는 수보다 작아요", d: "나머지가 나누는 수보다 크면 더 나눌 수 있다는 뜻이에요.", ex: "나머지 2 < 5" }
          ],
          tip: "곱셈구구를 거꾸로 생각하면 몫을 빨리 찾을 수 있어요.",
          problems: [
            { q: "사탕 47개를 6명이 똑같이 나누면 한 명에 몇 개씩이고, 몇 개가 남을까요?", a: "몫 7, 나머지 5", opts: ["몫 6, 나머지 11", "몫 8, 나머지 1", "몫 7, 나머지 6"], steps: ["6 × 7 = 42, 6 × 8 = 48이에요.", "48은 47보다 커서 7이 몫이에요.", "47 - 42 = 5 → 몫 7, 나머지 5예요."] },
            { q: "학생 38명이 4명씩 한 조가 되면 몇 조가 되고, 몇 명이 남을까요?", a: "몫 9, 나머지 2", opts: ["몫 10, 나머지 2", "몫 9, 나머지 3", "몫 8, 나머지 6"], steps: ["4 × 9 = 36, 4 × 10 = 40이에요.", "38 - 36 = 2 → 몫 9, 나머지 2예요.", "2는 4보다 작으니 맞아요."] },
            { q: "72 ÷ 8 = ?", a: "9", opts: ["8", "7", "6"], steps: ["8 × 9 = 72예요.", "그래서 72 ÷ 8 = 9예요."] }
          ]
        },
        {
          id: "g3u3", no: 3, title: "곱셈 (두 자리 × 한 자리)", emoji: "✳️", gen: "mul2x1",
          concept: [
            { t: "나누어 곱해요", d: "십의 자리와 일의 자리를 나누어 곱한 뒤 더해요.", ex: "23 × 4 = 80 + 12 = 92" },
            { t: "자리 올림", d: "일의 자리 곱이 10이 넘으면 십의 자리로 올려요.", ex: "27 × 3 → 21 → 1을 쓰고 2를 올림" },
            { t: "0 더해 주기", d: "십의 자리끼리 곱할 때는 0을 하나 붙여요.", ex: "40 × 3 = 120" }
          ],
          tip: "십의 자리부터 곱하면 답이 얼마쯤인지 먼저 알 수 있어요.",
          problems: [
            { q: "한 상자에 귤이 24개씩 들어 있어요. 7상자에는 몇 개일까요?", a: "168개", opts: ["158개", "178개", "128개"], steps: ["24 × 7을 계산해요.", "20 × 7 = 140, 4 × 7 = 28", "140 + 28 = 168개예요."] },
            { q: "학생 43명이 색종이를 3장씩 받으려면 몇 장이 필요할까요?", a: "129장", opts: ["139장", "119장", "46장"], steps: ["43 × 3을 계산해요.", "40 × 3 = 120, 3 × 3 = 9", "120 + 9 = 129장이에요."] },
            { q: "56 × 8 = ?", a: "448", opts: ["438", "408", "484"], steps: ["50 × 8 = 400, 6 × 8 = 48", "400 + 48 = 448이에요."] }
          ]
        },
        {
          id: "g3u4", no: 4, title: "분수 기초", emoji: "🥧", gen: "fracBasic",
          concept: [
            { t: "분모와 분자", d: "분모는 똑같이 나눈 전체 수, 분자는 그중 몇 개인지를 나타내요.", ex: "3/4 → 4로 나눈 것 중 3개" },
            { t: "분수 읽기", d: "분모를 '몇 분의'로 먼저 읽고 분자를 뒤에 붙여요.", ex: "2/5 = 오분의 이" },
            { t: "분모가 같으면", d: "분모가 같을 때는 분자가 큰 분수가 더 커요.", ex: "3/7 < 5/7" }
          ],
          tip: "피자나 사탕을 똑같이 나눠 보면 분수가 눈에 보여요.",
          problems: [
            { q: "피자 1판을 똑같이 8조각으로 나눴어요. 3조각은 전체의 몇 분의 몇일까요?", a: "3/8", opts: ["8/3", "1/3", "3/5"], steps: ["전체를 8로 똑같이 나눴으니 분모는 8이에요.", "그중 3조각이니 분자는 3이에요.", "그래서 3/8이에요."] },
            { q: "2/7과 4/7 중 더 큰 분수는?", a: "4/7", opts: ["2/7", "4/2", "같아요"], steps: ["분모가 같으면 분자가 큰 분수가 커요.", "4 > 2이므로 4/7이 더 커요."] },
            { q: "1/5이 3개 있으면 얼마일까요?", a: "3/5", opts: ["1/15", "5/3", "3/8"], steps: ["1/5이 3개면 분자가 3인 분수예요.", "그래서 3/5이에요."] }
          ]
        },
        {
          id: "g3u5", no: 5, title: "소수 기초", emoji: "🔟", gen: "decBasic",
          concept: [
            { t: "0.1이 기본", d: "0.1은 1을 똑같이 10으로 나눈 하나예요.", ex: "0.7 = 0.1이 7개" },
            { t: "소수점 아래 자리는 왼쪽부터", d: "소수 첫째 자리는 0.1 자리, 둘째 자리는 0.01 자리예요.", ex: "3.25 → 3 + 0.2 + 0.05" },
            { t: "크기 비교", d: "소수점 앞의 수부터 비교하고, 같으면 소수점 아래를 차례로 비교해요.", ex: "0.6 > 0.58" }
          ],
          tip: "'0.1이 몇 개인가'로 생각하면 덧셈이 쉬워요.",
          problems: [
            { q: "우유 0.1L씩 6잔은 모두 몇 L일까요?", a: "0.6L", opts: ["6L", "0.06L", "1.6L"], steps: ["0.1이 6개면 0.6이에요.", "그래서 0.6L예요."] },
            { q: "0.7 - 0.3 = ?", a: "0.4", opts: ["0.3", "0.04", "1.0"], steps: ["0.1이 7개에서 3개를 빼면 4개예요.", "그래서 0.4예요."] },
            { q: "1.5와 1.45 중 더 큰 수는?", a: "1.5", opts: ["1.45", "같아요", "비교할 수 없어요"], steps: ["소수점 앞은 모두 1로 같아요.", "소수 첫째 자리: 5 > 4", "그래서 1.5가 더 커요."] }
          ]
        }
      ]
    },
    {
      g: 4, label: "4학년", short: "4", color: "#7c3aed",
      units: [
        {
          id: "g4u1", no: 1, title: "큰 수 (만·억·조)", emoji: "🪙", gen: "bigNum",
          concept: [
            { t: "네 자리씩 묶어요", d: "오른쪽부터 네 자리씩 묶으면 만, 억, 조가 돼요.", ex: "3 5000 0000 → 3억 5000만" },
            { t: "0의 개수", d: "만은 0이 4개, 억은 8개, 조는 12개 붙어요.", ex: "1조 = 0이 12개" },
            { t: "몇 배 하기", d: "10배, 100배는 0을 1개, 2개 붙이는 것과 같아요.", ex: "1000만 × 10 = 1억" }
          ],
          tip: "숫자를 네 자리씩 끊어 읽으면 큰 수도 어렵지 않아요.",
          problems: [
            { q: "우리나라 인구는 약 5200만 명이에요. 숫자로 쓰면?", a: "52000000", opts: ["5200000", "520000000", "520000"], steps: ["1만은 0이 4개 붙은 수예요.", "5200만 = 5200 × 10000", "그래서 52000000이에요."] },
            { q: "3억의 10배는 얼마일까요?", a: "30억", opts: ["3조", "300억", "3000만"], steps: ["10배는 0을 하나 붙이는 것과 같아요.", "3억 × 10 = 30억이에요."] },
            { q: "1000만이 100개 모이면 얼마일까요?", a: "10억", opts: ["1억", "100억", "1000억"], steps: ["1000만 × 100을 해요.", "1000만 × 10 = 1억, 다시 × 10 = 10억이에요."] }
          ]
        },
        {
          id: "g4u2", no: 2, title: "세 자리 × 두 자리 곱셈", emoji: "✖️", gen: "mul3x2",
          concept: [
            { t: "두 번 곱해서 더해요", d: "일의 자리를 곱한 값과 십의 자리를 곱한 값을 더해요.", ex: "234 × 35 = 1170 + 7020 = 8190" },
            { t: "십의 자리는 0을 붙여요", d: "십의 자리끼리 곱한 값은 열 배가 되므로 0을 하나 붙여요.", ex: "234 × 30 = 7020" },
            { t: "자리 올림 주의", d: "곱한 값이 10이 넘으면 윗자리로 올려요.", ex: "8 × 7 = 56 → 6을 쓰고 5를 올림" }
          ],
          tip: "두 줄로 나누어 쓰고 마지막에 더하면 실수가 줄어요.",
          problems: [
            { q: "한 상자에 125개씩 24상자에 들어 있어요. 모두 몇 개일까요?", a: "3000개", opts: ["2975개", "3050개", "1500개"], steps: ["125 × 24를 계산해요.", "125 × 4 = 500, 125 × 20 = 2500", "500 + 2500 = 3000개예요."] },
            { q: "234 × 35 = ?", a: "8190", opts: ["7020", "819", "8910"], steps: ["234 × 5 = 1170", "234 × 30 = 7020", "1170 + 7020 = 8190이에요."] },
            { q: "한 사람이 320원씩 내면 45명일 때 모두 얼마일까요?", a: "14400원", opts: ["13400원", "1440원", "15400원"], steps: ["320 × 45를 계산해요.", "320 × 40 = 12800, 320 × 5 = 1600", "12800 + 1600 = 14400원이에요."] }
          ]
        },
        {
          id: "g4u3", no: 3, title: "세 자리 ÷ 두 자리 나눗셈", emoji: "➗", gen: "div3x2",
          concept: [
            { t: "몫을 어림해요", d: "나누는 수를 몇십으로 보고 몫이 얼마쯤인지 먼저 어림해요.", ex: "765 ÷ 15 → 15×50=750" },
            { t: "곱해서 확인해요", d: "나누는 수 × 몫 + 나머지 = 나누어지는 수인지 확인해요.", ex: "15 × 51 = 765" },
            { t: "나머지 점검", d: "나머지는 언제나 나누는 수보다 작아야 해요.", ex: "500 ÷ 23 = 몫 21, 나머지 17" }
          ],
          tip: "답이 맞는지 곱셈으로 되돌려 확인하는 습관을 들이세요.",
          problems: [
            { q: "765 ÷ 15 = ?", a: "51", opts: ["41", "61", "15"], steps: ["15 × 50 = 750이에요.", "765 - 750 = 15이므로 1을 더해요.", "그래서 몫은 51이에요."] },
            { q: "사과 840개를 24개씩 상자에 담으면 상자는 몇 개 필요할까요?", a: "35개", opts: ["30개", "40개", "34개"], steps: ["840 ÷ 24를 계산해요.", "24 × 35 = 840이에요.", "그래서 35개예요."] },
            { q: "500 ÷ 23 = ? (몫과 나머지)", a: "몫 21, 나머지 17", opts: ["몫 22, 나머지 6", "몫 21, 나머지 7", "몫 20, 나머지 40"], steps: ["23 × 21 = 483이에요.", "500 - 483 = 17이고 17 < 23이에요.", "그래서 몫 21, 나머지 17이에요."] }
          ]
        },
        {
          id: "g4u4", no: 4, title: "각도·삼각형·사각형", emoji: "📐", gen: "angle",
          concept: [
            { t: "삼각형의 세 각 = 180°", d: "어떤 삼각형이든 세 각을 더하면 180°예요.", ex: "60° + 60° + 60° = 180°" },
            { t: "사각형의 네 각 = 360°", d: "사각형은 삼각형 두 개로 나눌 수 있어 360°예요.", ex: "90° + 90° + 90° + 90° = 360°" },
            { t: "각의 종류", d: "90°보다 작으면 예각, 90°이면 직각, 크면 둔각이에요.", ex: "45°는 예각, 120°는 둔각" }
          ],
          tip: "모르는 각은 '전체 합 − 아는 각'으로 구해요.",
          problems: [
            { q: "삼각형의 두 각이 50°, 70°일 때 나머지 한 각은?", a: "60°", opts: ["70°", "50°", "120°"], steps: ["삼각형 세 각의 합은 180°예요.", "50 + 70 = 120°", "180 - 120 = 60°예요."] },
            { q: "사각형의 세 각이 90°, 100°, 80°일 때 나머지 한 각은?", a: "90°", opts: ["100°", "80°", "270°"], steps: ["사각형 네 각의 합은 360°예요.", "90 + 100 + 80 = 270°", "360 - 270 = 90°예요."] },
            { q: "시계가 3시를 가리킬 때, 시침과 분침이 이루는 각은?", a: "90°", opts: ["180°", "60°", "120°"], steps: ["3시에는 분침이 12, 시침이 3을 가리켜요.", "시계 한 칸은 30°이고 세 칸이에요.", "30 × 3 = 90°예요."] }
          ]
        },
        {
          id: "g4u5", no: 5, title: "분모가 같은 분수·소수 덧셈과 뺄셈", emoji: "🧁", gen: "fracDecAS",
          concept: [
            { t: "분모는 그대로", d: "분모가 같으면 분모는 그대로 두고 분자만 더하거나 빼요.", ex: "3/8 + 2/8 = 5/8" },
            { t: "소수점을 맞춰요", d: "소수는 소수점 자리를 세로로 맞춰 계산해요.", ex: "1.25 + 2.40 = 3.65" },
            { t: "자리수가 다를 때", d: "1.5는 1.50으로 생각하면 자리를 맞추기 쉬워요.", ex: "5.60 - 2.35 = 3.25" }
          ],
          tip: "분수는 분자만, 소수는 소수점만 신경 쓰면 돼요.",
          problems: [
            { q: "우유 3/8 L와 2/8 L를 합치면 모두 몇 L일까요?", a: "5/8 L", opts: ["5/16 L", "6/8 L", "1/8 L"], steps: ["분모가 같으니 분자끼리 더해요.", "3 + 2 = 5", "그래서 5/8 L예요."] },
            { q: "1.25 + 2.4 = ?", a: "3.65", opts: ["3.29", "4.65", "3.56"], steps: ["2.4를 2.40으로 맞춰 써요.", "1.25 + 2.40 = 3.65예요."] },
            { q: "5.6 - 2.35 = ?", a: "3.25", opts: ["3.35", "3.15", "2.25"], steps: ["5.6을 5.60으로 맞춰 써요.", "5.60 - 2.35 = 3.25예요."] }
          ]
        },
        {
          id: "g4u6", no: 6, title: "꺾은선그래프", emoji: "📈", gen: "lineGraph",
          concept: [
            {
              t: "꺾은선그래프란",
              d: "시간에 따라 변하는 양을 점으로 찍고 선분으로 이어서, 변화를 한눈에 보는 그래프예요.",
              ex: "1시 18°C → 2시 20°C처럼 점을 차례로 이어요",
              g: {
                kind: "line", x: ["1시", "2시", "3시", "4시", "5시", "6시"],
                v: [18, 20, 24, 24, 28, 22], min: 14, max: 28, step: 2, unit: "°C",
                yTitle: "(°C)", breakAxis: true, showValues: true,
                alt: "1시부터 6시까지 기온을 나타낸 꺾은선그래프"
              }
            },
            {
              t: "가로축과 세로축",
              d: "가로축에는 시간(시각·날짜·월)을 적고, 세로축에는 변하는 양의 눈금과 단위를 적어요.",
              ex: "가로축 1시~6시, 세로축은 기온(°C) 눈금"
            },
            {
              t: "물결선의 역할",
              d: "세로축을 0부터 그리면 변화가 작아 보여요. 물결선으로 아랫부분을 줄이면 변화가 뚜렷해져요.",
              ex: "기온 14~28°C만 보이도록 축 아래를 물결선으로 끊어요",
              g: {
                kind: "line", x: ["1시", "2시", "3시", "4시", "5시", "6시"],
                v: [18, 20, 24, 24, 28, 22], min: 14, max: 28, step: 2, unit: "°C",
                yTitle: "(°C)", breakAxis: true, showValues: false,
                alt: "물결선으로 세로축 아랫부분을 줄인 꺾은선그래프"
              }
            },
            {
              t: "기울기 = 변한 정도",
              d: "선분이 가파를수록 그 사이에 값이 많이 변한 것이고, 평평하면 변하지 않은 것이에요.",
              ex: "3시 20°C → 4시 24°C는 4°C 올라 가장 가팔라요"
            }
          ],
          tip: "가로축에서 시간을, 세로축에서 눈금을 읽고, 선이 얼마나 가파른지 살펴보세요.",
          problems: [
            {
              q: "지우가 3월부터 8월까지 잰 키를 꺾은선그래프로 나타냈어요. 3월보다 8월에 키가 몇 cm 더 자랐나요?",
              a: "20cm", opts: ["15cm", "25cm", "10cm"],
              steps: ["3월의 키는 115cm, 8월의 키는 135cm예요.", "135 - 115 = 20", "그래서 20cm 더 자랐어요."],
              g: lgG(["3월", "4월", "5월", "6월", "7월", "8월"], [115, 120, 120, 125, 130, 135], 110, 140, 5, "cm",
                "3월부터 8월까지 지우의 키를 나타낸 꺾은선그래프", { k: "diff", i: 0, j: 5 })
            },
            {
              q: "어느 날 1시부터 6시까지의 기온을 꺾은선그래프로 나타냈어요. 기온이 가장 많이 오른 구간은 어디인가요?",
              a: "3시~4시", opts: ["4시~5시", "5시~6시", "1시~2시"],
              steps: ["이웃한 두 점 사이의 변화를 살펴봐요.", "3시 20°C → 4시 24°C로 4°C 올랐어요.", "그래프가 가장 가파른 구간은 3시~4시예요."],
              g: lgG(["1시", "2시", "3시", "4시", "5시", "6시"], [16, 18, 20, 24, 22, 20], 14, 28, 2, "°C",
                "1시부터 6시까지의 기온을 나타낸 꺾은선그래프", { k: "steep" })
            },
            {
              q: "문구점의 요일별 판매량을 꺾은선그래프로 나타냈어요. 월요일부터 목요일까지 판매량은 모두 몇 개 늘었나요?",
              a: "30개", opts: ["20개", "40개", "60개"],
              steps: ["월요일은 30개, 목요일은 60개예요.", "60 - 30 = 30", "그래서 30개 늘었어요."],
              g: lgG(["월", "화", "수", "목", "금"], [30, 30, 40, 60, 50], 20, 70, 10, "개",
                "요일별 판매량을 나타낸 꺾은선그래프", { k: "diff", i: 0, j: 3 })
            },
            {
              q: "민서가 1일부터 6일까지 책을 읽은 시간을 꺾은선그래프로 나타냈어요. 이와 같이 계속 늘어난다면 7일에는 몇 분 읽을까요?",
              a: "80분", opts: ["75분", "90분", "70분"],
              steps: ["5일 60분 → 6일 70분처럼 10분씩 늘고 있어요.", "70 + 10 = 80", "그래서 7일에는 80분 읽을 거예요."],
              g: lgG(["1일", "2일", "3일", "4일", "5일", "6일"], [30, 40, 50, 50, 60, 70], 20, 80, 10, "분",
                "날짜별 독서 시간을 나타낸 꺾은선그래프", { k: "next" })
            }
          ]
        }
      ]
    },
    {
      g: 5, label: "5학년", short: "5", color: "#c2410c",
      units: [
        {
          id: "g5u1", no: 1, title: "약수와 배수", emoji: "🔍", gen: "factorMultiple",
          concept: [
            { t: "약수", d: "어떤 수를 나누어떨어지게 하는 수예요.", ex: "12의 약수: 1, 2, 3, 4, 6, 12" },
            { t: "최대공약수", d: "두 수의 약수 중 가장 큰 수예요.", ex: "18과 24 → 6" },
            { t: "최소공배수", d: "두 수의 배수 중 가장 작은 수예요.", ex: "6과 8 → 24" }
          ],
          tip: "작은 수의 약수부터 차례로 찾으면 빠뜨리지 않아요.",
          problems: [
            { q: "18과 27의 최대공약수는?", a: "9", opts: ["3", "54", "6"], steps: ["18의 약수: 1, 2, 3, 6, 9, 18", "27의 약수: 1, 3, 9, 27", "공통인 약수 중 가장 큰 수는 9예요."] },
            { q: "8과 12의 최소공배수는?", a: "24", opts: ["4", "48", "96"], steps: ["8의 배수: 8, 16, 24, 32 …", "12의 배수: 12, 24, 36 …", "처음 같이 나오는 수는 24예요."] },
            { q: "30의 약수는 모두 몇 개일까요?", a: "8개", opts: ["6개", "4개", "10개"], steps: ["30 = 1×30 = 2×15 = 3×10 = 5×6", "약수: 1, 2, 3, 5, 6, 10, 15, 30", "모두 8개예요."] }
          ]
        },
        {
          id: "g5u2", no: 2, title: "약분과 통분", emoji: "⚖️", gen: "reduceCommon",
          concept: [
            { t: "약분", d: "분자와 분모를 같은 수로 나눠 더 간단히 만드는 거예요.", ex: "8/12 = 2/3" },
            { t: "기약분수", d: "더는 약분되지 않는 분수예요.", ex: "3/4, 2/5" },
            { t: "통분", d: "분모가 다른 분수를 분모가 같은 분수로 바꾸는 거예요.", ex: "1/2, 1/3 → 3/6, 2/6" }
          ],
          tip: "통분할 때는 두 분모의 최소공배수를 찾아요.",
          problems: [
            { q: "15/20을 기약분수로 나타내면?", a: "3/4", opts: ["5/6", "3/5", "1/4"], steps: ["15와 20의 최대공약수는 5예요.", "분자와 분모를 5로 나눠요.", "15÷5=3, 20÷5=4 → 3/4이에요."] },
            { q: "1/3과 1/4을 통분하면?", a: "4/12와 3/12", opts: ["1/12와 1/12", "2/12와 3/12", "4/7과 3/7"], steps: ["3과 4의 최소공배수는 12예요.", "1/3 = 4/12, 1/4 = 3/12", "그래서 4/12와 3/12예요."] },
            { q: "2/5 = □/20  ( □ 에 들어갈 수 )", a: "8", opts: ["10", "4", "20"], steps: ["분모가 5에서 20으로 4배가 되었어요.", "분자도 4배: 2 × 4 = 8", "그래서 □는 8이에요."] }
          ]
        },
        {
          id: "g5u3", no: 3, title: "분수의 덧셈과 뺄셈", emoji: "🥣", gen: "fracAS",
          concept: [
            { t: "먼저 통분해요", d: "분모가 다르면 통분한 뒤 분자끼리 계산해요.", ex: "1/2 + 1/3 = 3/6 + 2/6 = 5/6" },
            { t: "답도 약분해요", d: "계산한 뒤 기약분수로 나타내요.", ex: "5/10 → 1/2" },
            { t: "대분수는 자연수끼리", d: "대분수는 자연수 부분과 분수 부분을 따로 계산해요.", ex: "1 1/3 + 2 1/3 = 3 2/3" }
          ],
          tip: "분모의 최소공배수를 먼저 찾는 것이 열쇠예요.",
          problems: [
            { q: "1/2 + 1/4 = ?", a: "3/4", opts: ["2/6", "2/4", "1/8"], steps: ["2와 4의 최소공배수 4로 통분해요.", "1/2 = 2/4", "2/4 + 1/4 = 3/4이에요."] },
            { q: "5/6 - 1/3 = ?", a: "1/2", opts: ["4/3", "4/6", "1/3"], steps: ["6과 3의 최소공배수 6으로 통분해요.", "1/3 = 2/6", "5/6 - 2/6 = 3/6 = 1/2이에요."] },
            { q: "빵 3/4개를 먹고 1/6개를 더 먹었어요. 모두 몇 개를 먹었을까요?", a: "11/12개", opts: ["4/10개", "9/12개", "3/24개"], steps: ["4와 6의 최소공배수 12로 통분해요.", "3/4 = 9/12, 1/6 = 2/12", "9/12 + 2/12 = 11/12개예요."] }
          ]
        },
        {
          id: "g5u4", no: 4, title: "분수의 곱셈", emoji: "✳️", gen: "fracMul",
          concept: [
            { t: "분자끼리, 분모끼리", d: "곱셈은 분자끼리 곱하고 분모끼리 곱해요.", ex: "2/3 × 4/5 = 8/15" },
            { t: "먼저 약분하면 쉬워요", d: "곱하기 전에 약분하면 계산이 간단해져요.", ex: "2/3 × 3/4 → 1/3 × 3/2 = 1/2" },
            { t: "'의'는 곱셈", d: "어떤 수의 몇 분의 몇은 곱셈이에요.", ex: "12의 1/3 = 4" }
          ],
          tip: "곱하기 전에 가로·세로로 약분해 보세요.",
          problems: [
            { q: "2/3 × 3/5 = ?", a: "2/5", opts: ["1/5", "5/8", "2/15"], steps: ["3과 3을 먼저 약분해요.", "2/1 × 1/5 = 2/5", "그래서 2/5예요."] },
            { q: "3/4의 2/3은 얼마일까요?", a: "1/2", opts: ["5/7", "6/7", "1/12"], steps: ["'의'는 곱셈이에요: 3/4 × 2/3", "가로세로 약분하면 1/2 × 1/1", "그래서 1/2이에요."] },
            { q: "한 변이 3/5m인 정사각형의 둘레는?", a: "2 2/5m", opts: ["3/20m", "1 1/5m", "12/20m"], steps: ["정사각형의 둘레 = 한 변 × 4", "3/5 × 4 = 12/5", "12/5 = 2 2/5m예요."] }
          ]
        },
        {
          id: "g5u5", no: 5, title: "다각형의 둘레와 넓이", emoji: "🔷", gen: "areaPeri",
          concept: [
            { t: "직사각형 넓이", d: "가로 × 세로예요.", ex: "5cm × 3cm = 15cm²" },
            { t: "삼각형은 ÷2", d: "삼각형의 넓이는 밑변 × 높이 ÷ 2예요.", ex: "6 × 4 ÷ 2 = 12cm²" },
            { t: "사다리꼴", d: "(윗변 + 아랫변) × 높이 ÷ 2예요.", ex: "(3+7) × 4 ÷ 2 = 20cm²" }
          ],
          tip: "넓이는 cm², 둘레는 cm로 단위가 달라요.",
          problems: [
            { q: "가로 8cm, 세로 5cm인 직사각형의 넓이는?", a: "40cm²", opts: ["26cm²", "13cm²", "80cm²"], steps: ["넓이 = 가로 × 세로", "8 × 5 = 40", "그래서 40cm²예요."] },
            { q: "밑변 12cm, 높이 7cm인 평행사변형의 넓이는?", a: "84cm²", opts: ["42cm²", "19cm²", "38cm²"], steps: ["평행사변형의 넓이 = 밑변 × 높이", "12 × 7 = 84", "그래서 84cm²예요."] },
            { q: "윗변 6cm, 아랫변 10cm, 높이 5cm인 사다리꼴의 넓이는?", a: "40cm²", opts: ["80cm²", "30cm²", "60cm²"], steps: ["(윗변 + 아랫변) × 높이 ÷ 2", "(6 + 10) × 5 ÷ 2", "16 × 5 = 80, 80 ÷ 2 = 40cm²예요."] }
          ]
        }
      ]
    },
    {
      g: 6, label: "6학년", short: "6", color: "#be123c",
      units: [
        {
          id: "g6u1", no: 1, title: "분수·소수의 나눗셈", emoji: "➗", gen: "fracDiv",
          concept: [
            { t: "역수를 곱해요", d: "분수로 나누는 것은 그 분수의 역수를 곱하는 것과 같아요.", ex: "3/4 ÷ 1/2 = 3/4 × 2/1 = 3/2" },
            { t: "역수 만들기", d: "분자와 분모를 바꾼 수가 역수예요.", ex: "2/5의 역수는 5/2" },
            { t: "소수 나눗셈", d: "나누는 수를 자연수로 만들려고 둘 다 10배, 100배 해요.", ex: "2.4 ÷ 0.6 = 24 ÷ 6 = 4" }
          ],
          tip: "나누는 수의 역수를 곱한다는 것만 기억하세요.",
          problems: [
            { q: "3/4 ÷ 1/8 = ?", a: "6", opts: ["3/32", "4/3", "3/2"], steps: ["1/8의 역수는 8/1이에요.", "3/4 × 8/1 = 24/4", "24/4 = 6이에요."] },
            { q: "2/5 ÷ 4/15 = ?", a: "1 1/2", opts: ["8/75", "2/3", "3"], steps: ["4/15의 역수는 15/4예요.", "2/5 × 15/4 = 30/20", "30/20 = 3/2 = 1 1/2이에요."] },
            { q: "1.8 ÷ 0.6 = ?", a: "3", opts: ["0.3", "30", "1.2"], steps: ["둘 다 10배 해서 18 ÷ 6으로 바꿔요.", "18 ÷ 6 = 3이에요."] }
          ]
        },
        {
          id: "g6u2", no: 2, title: "비와 비율 (백분율)", emoji: "📊", gen: "percent",
          concept: [
            { t: "비율 = 앞 ÷ 뒤", d: "비율은 비교하는 양을 기준량으로 나눈 값이에요.", ex: "3 : 5 → 3 ÷ 5 = 0.6" },
            { t: "백분율", d: "비율에 100을 곱하고 %를 붙여요.", ex: "0.6 → 60%" },
            { t: "몇 %인지 구하기", d: "(비교하는 양) ÷ (기준량) × 100이에요.", ex: "20명 중 5명 → 25%" }
          ],
          tip: "기준이 되는 양이 무엇인지 먼저 찾으세요.",
          problems: [
            { q: "전체 25명 중 10명이 안경을 썼어요. 안경 쓴 사람의 비율을 기약분수로?", a: "2/5", opts: ["5/2", "10/25", "2/25"], steps: ["비율 = 10 ÷ 25 = 10/25", "10과 25를 5로 약분해요.", "그래서 2/5예요."] },
            { q: "40명 중 12명이 찬성했어요. 찬성한 비율은 몇 %일까요?", a: "30%", opts: ["12%", "40%", "3%"], steps: ["12 ÷ 40 = 0.3", "0.3 × 100 = 30", "그래서 30%예요."] },
            { q: "0.35를 백분율로 나타내면?", a: "35%", opts: ["3.5%", "0.35%", "350%"], steps: ["비율에 100을 곱해요.", "0.35 × 100 = 35", "그래서 35%예요."] }
          ]
        },
        {
          id: "g6u3", no: 3, title: "비례식", emoji: "🔗", gen: "proportion",
          concept: [
            { t: "비율이 같아요", d: "비례식은 두 비의 비율이 같은 식이에요.", ex: "2 : 3 = 4 : 6" },
            { t: "같은 배수", d: "앞의 수가 몇 배가 되면 뒤의 수도 같은 배가 돼요.", ex: "2:3 = 8:12 (×4)" },
            { t: "모르는 항 구하기", d: "한쪽의 배수를 구해 다른 쪽에 똑같이 적용해요.", ex: "□:5 = 6:15 → 5가 3배 → □ = 2" }
          ],
          tip: "양쪽에 같은 수를 곱해도 비율은 그대로예요.",
          problems: [
            { q: "3 : 5 = 12 : □  ( □ 에 들어갈 수 )", a: "20", opts: ["15", "17", "25"], steps: ["앞의 수가 3에서 12로 4배가 되었어요.", "뒤의 수도 4배: 5 × 4 = 20", "그래서 □는 20이에요."] },
            { q: "□ : 8 = 3 : 4  ( □ 에 들어갈 수 )", a: "6", opts: ["4", "12", "24"], steps: ["뒤의 수가 4에서 8로 2배가 되었어요.", "앞의 수도 2배: 3 × 2 = 6", "그래서 □는 6이에요."] },
            { q: "물 2컵에 주스 3컵을 섞어요. 물 6컵을 넣으면 주스는 몇 컵 넣어야 할까요?", a: "9컵", opts: ["7컵", "8컵", "12컵"], steps: ["물이 2컵에서 6컵으로 3배가 되었어요.", "주스도 3배: 3 × 3 = 9", "그래서 9컵이에요."] }
          ]
        },
        {
          id: "g6u4", no: 4, title: "원의 둘레와 넓이", emoji: "⭕", gen: "circle",
          concept: [
            { t: "원주율 3.14", d: "원의 둘레가 지름의 몇 배인지를 나타낸 수예요.", ex: "지름 10cm → 둘레 31.4cm" },
            { t: "둘레 = 지름 × 3.14", d: "반지름이 주어지면 2배 해서 지름으로 바꿔요.", ex: "반지름 5cm → 10 × 3.14 = 31.4cm" },
            { t: "넓이 = 반지름 × 반지름 × 3.14", d: "반지름을 두 번 곱한 뒤 원주율을 곱해요.", ex: "5 × 5 × 3.14 = 78.5cm²" }
          ],
          tip: "둘레는 cm, 넓이는 cm²! 단위를 꼭 확인하세요.",
          problems: [
            { q: "지름이 10cm인 원의 둘레는? (원주율 3.14)", a: "31.4cm", opts: ["15.7cm", "78.5cm", "62.8cm"], steps: ["원의 둘레 = 지름 × 원주율", "10 × 3.14 = 31.4", "그래서 31.4cm예요."] },
            { q: "반지름이 4cm인 원의 넓이는? (원주율 3.14)", a: "50.24cm²", opts: ["25.12cm²", "12.56cm²", "16cm²"], steps: ["넓이 = 반지름 × 반지름 × 원주율", "4 × 4 = 16", "16 × 3.14 = 50.24cm²예요."] },
            { q: "반지름이 6cm인 원의 둘레는? (원주율 3.14)", a: "37.68cm", opts: ["18.84cm", "113.04cm", "75.36cm"], steps: ["반지름 6cm → 지름 12cm", "12 × 3.14 = 37.68", "그래서 37.68cm예요."] }
          ]
        },
        {
          id: "g6u5", no: 5, title: "직육면체의 겉넓이와 부피", emoji: "📦", gen: "boxSolid",
          concept: [
            { t: "부피 = 가로×세로×높이", d: "직육면체가 차지하는 공간의 크기예요.", ex: "5×4×3 = 60cm³" },
            { t: "겉넓이 = 여섯 면의 합", d: "같은 면이 두 개씩 있으니 (가로×세로 + 세로×높이 + 가로×높이) × 2예요.", ex: "2(20+12+15) = 94cm²" },
            { t: "정육면체", d: "모든 모서리가 같아서 한 모서리 × 한 모서리 × 한 모서리예요.", ex: "3×3×3 = 27cm³" }
          ],
          tip: "부피는 cm³, 겉넓이는 cm²예요.",
          problems: [
            { q: "가로 5cm, 세로 4cm, 높이 3cm인 직육면체의 부피는?", a: "60cm³", opts: ["94cm³", "12cm³", "20cm³"], steps: ["부피 = 가로 × 세로 × 높이", "5 × 4 = 20", "20 × 3 = 60cm³예요."] },
            { q: "가로 6cm, 세로 5cm, 높이 4cm인 직육면체의 겉넓이는?", a: "148cm²", opts: ["120cm²", "74cm²", "60cm²"], steps: ["(가로×세로) + (세로×높이) + (가로×높이)", "30 + 20 + 24 = 74", "같은 면이 두 벌이므로 74 × 2 = 148cm²예요."] },
            { q: "한 모서리가 3cm인 정육면체의 겉넓이는?", a: "54cm²", opts: ["27cm²", "36cm²", "9cm²"], steps: ["한 면의 넓이는 3 × 3 = 9cm²예요.", "정육면체는 같은 면이 6개예요.", "9 × 6 = 54cm²예요."] }
          ]
        }
      ]
    }
  ];

  /* =====================================================================
   * 자연수 집중 코스 — NE능률 《수능까지 이어지는 초등 고학년 수학 · 자연수 편》
   *   1단원 구조 · 2단원 계산과 법칙 · 3단원 성질과 어림
   *   문제는 모두 계산으로 만들어 내고, 검증 도구(tools/math_check.py)가 문제 문장에서
   *   다시 계산할 수 있도록 문장 모양을 일정하게 맞춥니다.
   * ===================================================================== */
  var PLACE_K = { "만": 4, "천": 3, "백": 2, "십": 1 };
  function isPrime(n) {
    if (n < 2) return false;
    for (var i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  }
  function primeFactors(n) {
    var out = [], x = n;
    for (var p = 2; p * p <= x; p++) {
      while (x % p === 0) { out.push(p); x = x / p; }
    }
    if (x > 1) out.push(x);
    return out;
  }
  function uniq(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) if (out.indexOf(list[i]) < 0) out.push(list[i]);
    return out;
  }
  /** 서로 다른 숫자 카드 네 장으로 만드는 네 자리 수 전부 (맨 앞 0은 빼요) */
  function fourPerms(cards) {
    var out = [];
    for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) for (var c = 0; c < 4; c++) for (var d = 0; d < 4; d++) {
      if (a === b || a === c || a === d || b === c || b === d || c === d) continue;
      if (cards[a] === 0) continue;
      out.push(cards[a] * 1000 + cards[b] * 100 + cards[c] * 10 + cards[d]);
    }
    return out.sort(function (x, y) { return x - y; });
  }

  /* ---------- 자연수 1단원: 자연수의 구조 ---------- */
  GEN.natStructure = function () {
    var type = ri(1, 6), i;

    if (type === 1) {
      // 자릿값: '35400에서 천의 자리 숫자가 나타내는 값은?'
      var pname = pick(["만", "천", "백", "십"]);
      var k = PLACE_K[pname], pos = 4 - k, d = ri(1, 9), arr = [];
      var pool = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== d; }));
      var pi = 0;
      for (i = 0; i < 5; i++) arr.push(i === pos ? d : pool[pi++]);
      if (arr[0] === 0) {
        for (i = 1; i < 5; i++) if (i !== pos && arr[i] !== 0) { arr[0] = arr[i]; arr[i] = 0; break; }
      }
      var n = arr[0] * 10000 + arr[1] * 1000 + arr[2] * 100 + arr[3] * 10 + arr[4];
      var pow = Math.pow(10, k), val = d * pow;
      return make(n + "에서 " + pname + "의 자리 숫자가 나타내는 값은 얼마일까요?", "자연수의 구조 · 자릿값",
        val, uniq([d * pow * 10, k > 0 ? d * pow / 10 : d * pow * 100, (d + 1) * pow]),
        [
          n + "에서 " + pname + "의 자리 숫자는 " + d + "예요.",
          pname + "의 자리는 " + pow + "씩 세는 자리예요.",
          "그래서 " + d + " × " + pow + " = " + val + "이에요."
        ]);
    }

    if (type === 2) {
      // 10의 거듭제곱의 합: 3 × 10000 + 5 × 1000 + 4 × 100 = ?
      var e = pick([2, 3, 4]), terms = [], sum = 0;
      for (i = e; i >= 0; i--) {
        var dg = i === e ? ri(1, 9) : ri(0, 9);
        if (!dg) continue;
        var u = Math.pow(10, i);
        terms.push(i === 0 ? String(dg) : dg + " × " + u);
        sum += dg * u;
      }
      if (terms.length < 3) return null;
      var big = Math.pow(10, e);
      return make(terms.join(" + ") + " = ?", "자연수의 구조 · 자릿값의 합",
        sum, numWrongs(sum, big / 10, [sum + big, sum * 10]),
        [
          "자릿값은 1, 10, 100, 1000, 10000처럼 열 배씩 커져요.",
          "각 자리의 숫자에 자릿값을 곱해 더하면 " + terms.join(" + ") + "예요.",
          "그래서 답은 " + sum + "이에요."
        ]);
    }

    if (type === 3) {
      // 크기 비교: 네 수 중 가장 큰 수 / 가장 작은 수
      var base = ri(1, 7) * 10000, nums = [], guard = 0;
      while (nums.length < 4 && guard++ < 300) {
        var v = base + ri(0, 9999);
        if (v >= 10000 && v < 100000 && nums.indexOf(v) < 0) nums.push(v);
      }
      if (nums.length < 4) return null;
      var wantBig = Math.random() < 0.55;
      var want = wantBig ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
      var others = nums.filter(function (x) { return x !== want; });
      if (others.length !== 3) return null;
      var hi = Math.floor(want / 10000), lo = Math.floor((want % 10000) / 1000);
      return make(nums.join(", ") + " 중 가장 " + (wantBig ? "큰" : "작은") + " 수는?", "자연수의 구조 · 크기 비교",
        want, others,
        [
          "자릿수가 같으면 가장 높은 자리부터 차례로 비교해요.",
          "만의 자리를 보면 " + nums.map(function (x) { return Math.floor(x / 10000); }).join(", ") + "예요.",
          "그래서 가장 " + (wantBig ? "큰" : "작은") + " 수는 " + want + "이에요."
        ]);
    }

    if (type === 4) {
      // □가 있는 수 비교: 3□50 > 3550
      var a = ri(2, 7), tail = ri(10, 89), t2 = ri(0, 9), tail2 = tail, g2 = 0;
      while (tail2 === tail && g2++ < 60) tail2 = ri(10, 89);
      var target = a * 1000 + t2 * 100 + tail2;
      var cmp = Math.random() < 0.5 ? ">" : "<";
      var ok = [], x;
      for (x = 0; x <= 9; x++) {
        var nx = a * 1000 + x * 100 + tail;
        if (cmp === ">" ? nx > target : nx < target) ok.push(x);
      }
      if (ok.length < 1) return null;
      var needSmall = cmp === ">";
      var ans = needSmall ? ok[0] : ok[ok.length - 1];
      if (ans <= 0 || ans >= 9) return null;
      var wrongs = uniq([ans + 1, ans - 1, ans + 2, ans - 2]).filter(function (qq) { return qq >= 0 && qq <= 9; });
      if (wrongs.length < 3) return null;
      return make(a + "□" + tail + " " + cmp + " " + target + "을 만족하는 □ 안에 들어갈 수 있는 수 중 가장 " +
        (needSmall ? "작은" : "큰") + " 수는?", "자연수의 구조 · □가 있는 수 비교",
        ans, wrongs,
        [
          "□에 0부터 9까지 차례로 넣어 봐요.",
          "조건을 만족하는 □는 " + ok.join(", ") + "예요.",
          "그중 가장 " + (needSmall ? "작은" : "큰") + " 수는 " + ans + "이에요."
        ]);
    }

    if (type === 5) {
      // 수 카드로 가장 큰 수 / 가장 작은 수 만들기
      var cards = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
      var perms = uniq(fourPerms(cards));
      if (perms.length < 5) return null;
      var makeBig = Math.random() < 0.6;
      var got = makeBig ? perms[perms.length - 1] : perms[0];
      var bad = makeBig
        ? [perms[perms.length - 2], perms[perms.length - 3], perms[perms.length - 4]]
        : [perms[1], perms[2], perms[3]];
      var order;
      if (makeBig) {
        order = cards.slice().sort(function (x, y) { return y - x; });
      } else {
        var asc = cards.slice().sort(function (x, y) { return x - y; });
        order = asc[0] === 0 ? [asc[1], asc[0]].concat(asc.slice(2)) : asc;
      }
      return make(cards.join(", ") + " 네 장의 수 카드를 한 번씩 모두 써서 만든 네 자리 수 중 가장 " +
        (makeBig ? "큰" : "작은") + " 수는?", "자연수의 구조 · 수 카드",
        got, bad,
        [
          makeBig ? "가장 큰 수는 큰 숫자부터 차례로 놓아요." : "가장 작은 수는 작은 숫자부터 놓되 맨 앞에는 0이 올 수 없어요.",
          order.join("") + " 순서로 놓으면 " + got + "이에요.",
          "그래서 가장 " + (makeBig ? "큰" : "작은") + " 수는 " + got + "이에요."
        ]);
    }

    // 뛰어 세기
    var step = pick([10, 100, 1000]);
    var start = ri(12, 98) * step, nth = ri(3, 8);
    var answer = start + (nth - 1) * step;
    return make(start + "부터 " + step + "씩 뛰어 세어 " + nth + "번째 수는 얼마일까요?", "자연수의 구조 · 뛰어 세기",
      answer, numWrongs(answer, step, [start + nth * step, start + (nth - 2) * step]),
      [
        "1번째 수가 " + start + "이고, 한 번에 " + step + "씩 커져요.",
        nth + "번째 수는 " + start + " + " + step + " × " + (nth - 1) + " = " + answer + "이에요.",
        "그래서 " + answer + "이에요."
      ]);
  };

  /* ---------- 자연수 2단원: 자연수의 계산과 법칙 ---------- */
  GEN.natCalc = function () {
    var type = ri(1, 4);

    if (type === 1) {
      var u = pick([10, 100, 1000]), a = ri(2, 99), zeros = String(u).length - 1;
      if (Math.random() < 0.5) {
        var p = a * u;
        return make(a + " × " + u + " = ?", "자연수의 계산 · 10·100·1000의 곱",
          p, numWrongs(p, u, [p * 10, a + u]),
          [
            u + "을 곱하면 " + a + " 뒤에 0을 " + zeros + "개 붙여요.",
            a + " 뒤에 0을 " + zeros + "개 붙이면 " + p + "이에요.",
            "그래서 답은 " + p + "이에요."
          ]);
      }
      var bigN = ri(2, 99) * u, quote = bigN / u;
      return make(bigN + " ÷ " + u + " = ?", "자연수의 계산 · 10·100·1000의 나눗셈",
        quote, numWrongs(quote, 1, [quote * 10, quote * u]),
        [
          u + "으로 나누면 0을 " + zeros + "개 지워요.",
          bigN + "에서 0을 " + zeros + "개 지우면 " + quote + "이에요.",
          "그래서 답은 " + quote + "이에요."
        ]);
    }

    if (type === 2) {
      var kind = ri(1, 3), a2 = ri(3, 9), b2 = ri(3, 9), c2 = ri(2, 9), total, body, steps;
      if (kind === 1) {
        total = a2 + b2 * c2;
        body = a2 + " + " + b2 + " × " + c2;
        steps = [
          "곱셈을 먼저 계산해요: " + b2 + " × " + c2 + " = " + (b2 * c2) + ".",
          "이제 더해요: " + a2 + " + " + (b2 * c2) + " = " + total + ".",
          "그래서 답은 " + total + "이에요."
        ];
      } else if (kind === 2) {
        total = (a2 + b2) * c2;
        body = "(" + a2 + " + " + b2 + ") × " + c2;
        steps = [
          "괄호 안을 먼저 계산해요: " + a2 + " + " + b2 + " = " + (a2 + b2) + ".",
          "그다음 곱해요: " + (a2 + b2) + " × " + c2 + " = " + total + ".",
          "그래서 답은 " + total + "이에요."
        ];
      } else {
        var d2 = ri(2, 9), q2 = ri(2, 9), cc = d2 * q2;
        total = a2 * b2 - q2;
        if (total <= 0) return null;
        body = a2 + " × " + b2 + " - " + cc + " ÷ " + d2;
        steps = [
          "곱셈과 나눗셈을 먼저 계산해요: " + a2 + " × " + b2 + " = " + (a2 * b2) + ", " + cc + " ÷ " + d2 + " = " + q2 + ".",
          "이제 빼요: " + (a2 * b2) + " - " + q2 + " = " + total + ".",
          "그래서 답은 " + total + "이에요."
        ];
      }
      return make(body + " = ?", "자연수의 계산 · 혼합 계산",
        total, numWrongs(total, 1, [total + 10, total - 10]), steps);
    }

    if (type === 3) {
      var law = ri(1, 3);
      if (law === 1) {
        var pair = pick([[25, 4], [4, 25], [5, 2], [2, 5], [50, 2], [2, 50], [125, 8], [8, 125], [20, 5], [5, 20]]);
        var m = ri(11, 19), val = pair[0] * m * pair[1];
        return make(pair[0] + " × " + m + " × " + pair[1] + " = ?", "자연수의 계산 · 교환·결합법칙",
          val, numWrongs(val, pair[1], [pair[0] * m, val * 10]),
          [
            "곱하는 순서를 바꾸어도 답은 같아요.",
            pair[0] + " × " + pair[1] + " = " + (pair[0] * pair[1]) + "을 먼저 계산하면 쉬워요. " +
              (pair[0] * pair[1]) + " × " + m + " = " + val + ".",
            "그래서 답은 " + val + "이에요."
          ]);
      }
      if (law === 2) {
        var a3 = ri(11, 39), b3 = ri(3, 9), c3 = ri(2, 9);
        if (b3 + c3 > 10) return null;
        var val3 = a3 * (b3 + c3);
        return make(a3 + " × " + b3 + " + " + a3 + " × " + c3 + " = ?", "자연수의 계산 · 분배법칙",
          val3, numWrongs(val3, a3, [a3 * b3 + c3, a3 * b3 * c3]),
          [
            "같은 수 " + a3 + "을 두 번 곱하고 있으니 " + a3 + "으로 묶어요.",
            a3 + " × (" + b3 + " + " + c3 + ") = " + a3 + " × " + (b3 + c3) + " = " + val3 + ".",
            "그래서 답은 " + val3 + "이에요."
          ]);
      }
      var base2 = pick([99, 101, 98, 102]), m3 = ri(11, 29);
      var val4 = base2 * m3, diff = Math.abs(base2 - 100);
      return make(base2 + " × " + m3 + " = ?", "자연수의 계산 · 분배법칙",
        val4, numWrongs(val4, m3, [100 * m3, val4 + m3]),
        [
          "100 × " + m3 + " = " + (100 * m3) + "을 먼저 생각해요.",
          base2 + "은 100보다 " + diff + "만큼 " + (base2 > 100 ? "커요" : "작아요") + ". 그래서 " +
            (100 * m3) + " " + (base2 > 100 ? "+" : "-") + " " + diff + " × " + m3 + " = " + val4 + ".",
          "그래서 답은 " + val4 + "이에요."
        ]);
    }

    // 나눗셈의 몫·나머지와 검산
    var b4 = ri(3, 9), q4 = ri(11, 29), r4 = ri(1, b4 - 1), a4 = b4 * q4 + r4;
    var form = ri(1, 3);
    if (form === 1) {
      return make(a4 + " ÷ " + b4 + " = ? (몫과 나머지)", "자연수의 계산 · 몫과 나머지",
        "몫 " + q4 + ", 나머지 " + r4,
        ["몫 " + (q4 + 1) + ", 나머지 " + r4, "몫 " + (q4 - 1) + ", 나머지 " + (r4 + b4), "몫 " + q4 + ", 나머지 " + (r4 + b4)],
        [
          b4 + " × " + q4 + " = " + (b4 * q4) + "이고 " + a4 + "까지 " + r4 + josa(r4, "이", "가") + " 남아요.",
          "나머지 " + r4 + josa(r4, "는", "은") + " 나누는 수 " + b4 + "보다 작아요.",
          "그래서 몫은 " + q4 + ", 나머지는 " + r4 + "예요."
        ]);
    }
    if (form === 2) {
      return make("어떤 수를 " + b4 + josa(b4, "으로", "로") + " 나누었더니 몫이 " + q4 + ", 나머지가 " + r4 +
        josa(r4, "이었어요", "였어요") + ". 어떤 수는 얼마일까요?",
        "자연수의 계산 · 검산식",
        a4, numWrongs(a4, 1, [b4 * q4, a4 + b4]),
        [
          "나누어지는 수 = 나누는 수 × 몫 + 나머지예요.",
          b4 + " × " + q4 + " + " + r4 + " = " + (b4 * q4) + " + " + r4 + " = " + a4 + ".",
          "그래서 어떤 수는 " + a4 + "이에요."
        ]);
    }
    return make(b4 + " × □ + " + r4 + " = " + a4 + "에서 □에 들어갈 수는?", "자연수의 계산 · 검산식",
      q4, uniq([q4 + 1, q4 - 1, b4]),
      [
        "검산식에서 □는 몫이에요.",
        "□ = (" + a4 + " - " + r4 + ") ÷ " + b4 + " = " + (b4 * q4) + " ÷ " + b4 + " = " + q4 + ".",
        "그래서 □는 " + q4 + "예요."
      ]);
  };

  /* ---------- 자연수 3단원: 자연수의 성질과 어림 ---------- */
  GEN.natProperty = function () {
    var type = ri(1, 6), i;

    if (type === 1) {
      var n1 = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 72]);
      var cnt = countDivisors(n1), ds = divisors(n1);
      return make(n1 + "의 약수는 모두 몇 개일까요?", "자연수의 성질 · 약수",
        cnt + "개", [(cnt + 1) + "개", (cnt - 1) + "개", (cnt + 2) + "개"],
        [
          "1부터 차례로 나누어 보며 약수를 짝지어 찾아요.",
          n1 + "의 약수는 " + ds.join(", ") + "이에요.",
          "모두 " + cnt + "개예요."
        ]);
    }

    if (type === 2) {
      var pr = pick([[12, 18], [16, 24], [18, 27], [20, 30], [24, 36], [15, 25], [21, 28], [30, 45], [32, 48], [36, 54], [8, 12], [9, 15], [14, 21], [40, 60]]);
      var aa = pr[0], bb = pr[1];
      var which = Math.random() < 0.5 ? "최대공약수" : "최소공배수";
      var want = which === "최대공약수" ? gcd(aa, bb) : lcm(aa, bb);
      var other = which === "최대공약수" ? lcm(aa, bb) : gcd(aa, bb);
      return make(aa + waGwa(aa) + " " + bb + "의 " + which + "는?", "자연수의 성질 · " + which,
        want, uniq([other, want * 2, want + 1, want - 1]).filter(function (x) { return x > 0; }),
        [
          which === "최대공약수" ? "두 수를 모두 나누어떨어지게 하는 수 중 가장 큰 수예요." : "두 수의 배수 중 가장 작은 수예요.",
          aa + " = " + primeFactors(aa).join(" × ") + ", " + bb + " = " + primeFactors(bb).join(" × ") + "로 나누어 봐요.",
          "그래서 " + which + "는 " + want + "이에요."
        ]);
    }

    if (type === 3) {
      var primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
      var comps = [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63];
      var p1 = pick(primes), list = [p1], g3 = 0;
      while (list.length < 4 && g3++ < 80) {
        var cand = pick(comps);
        if (list.indexOf(cand) < 0) list.push(cand);
      }
      if (list.length < 4) return null;
      list = shuffle(list);
      return make(list.join(", ") + " 중 소수는?", "자연수의 성질 · 소수",
        p1, list.filter(function (x) { return x !== p1; }),
        [
          "소수는 1과 자기 자신만을 약수로 갖는 수예요.",
          "1과 자기 자신 말고 다른 약수가 있는 수는 소수가 아니에요.",
          "그래서 소수는 " + p1 + josa(p1, "이에요", "예요")
        ]);
    }

    if (type === 4) {
      var n4 = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 70, 72, 75, 80, 84, 90, 96, 98, 100]);
      var pf = primeFactors(n4), top = Math.max.apply(null, pf);
      var rest = uniq(pf).filter(function (x) { return x !== top; });
      return make(n4 + "의 소인수 중 가장 큰 수는?", "자연수의 성질 · 소인수분해",
        top, rest.concat([n4, top + 1, top - 1]).filter(function (x) { return x > 0; }),
        [
          "소인수는 소수인 약수예요.",
          n4 + " = " + pf.join(" × ") + "로 소인수분해돼요.",
          "소인수 " + uniq(pf).join(", ") + " 중 가장 큰 수는 " + top + "이에요."
        ]);
    }

    if (type === 5) {
      var k5 = pick([2, 3, 5, 9]);
      var mult = k5 * ri(4, 9), nums5 = [mult], g5 = 0;
      while (nums5.length < 4 && g5++ < 200) {
        var c5 = ri(11, 99);
        if (c5 % k5 !== 0 && nums5.indexOf(c5) < 0) nums5.push(c5);
      }
      if (nums5.length < 4) return null;
      nums5 = shuffle(nums5);
      return make(nums5.join(", ") + " 중 " + k5 + "의 배수는?", "자연수의 성질 · 배수 판정",
        mult, nums5.filter(function (x) { return x !== mult; }),
        [
          k5 === 2 ? "일의 자리 숫자가 0, 2, 4, 6, 8이면 2의 배수예요." :
            k5 === 5 ? "일의 자리 숫자가 0이나 5이면 5의 배수예요." :
              k5 === 3 ? "각 자리 숫자의 합이 3의 배수이면 3의 배수예요." : "각 자리 숫자의 합이 9의 배수이면 9의 배수예요.",
          "네 수를 하나씩 판정법으로 확인해요.",
          "그래서 " + k5 + "의 배수는 " + mult + "이에요."
        ]);
    }

    if (type === 6) {
      var n6 = ri(1234, 9876);
      var place = pick([["십", 1], ["백", 2], ["천", 3]]);
      var u6 = Math.pow(10, place[1]);
      var method = pick(["올림", "버림", "반올림"]);
      var low = Math.floor(n6 / u6) * u6, high = Math.ceil(n6 / u6) * u6, rem = n6 % u6;
      if (rem === 0) return null;
      var got6 = method === "버림" ? low : method === "올림" ? high : (rem * 2 >= u6 ? high : low);
      var wrongs6 = uniq([low, high, got6 + u6, got6 - u6]).filter(function (x) { return x !== got6 && x > 0; });
      return make(n6 + "을 " + place[0] + "의 자리에서 " + method + "하면 얼마일까요?", "자연수의 성질 · 어림",
        got6, wrongs6,
        [
          method === "올림" ? "구하려는 자리 아래를 모두 올려요." : method === "버림" ? "구하려는 자리 아래를 모두 버려요." : "구하려는 자리 바로 아래 숫자가 5 이상이면 올리고, 5보다 작으면 버려요.",
          n6 + "에서 " + place[0] + "의 자리 아래는 " + rem + "예요.",
          "그래서 " + method + "한 값은 " + got6 + "이에요."
        ]);
    }

    // 규칙 있는 수열
    if (Math.random() < 0.55) {
      var a7 = ri(1, 20), d7 = ri(2, 9), terms = [];
      for (i = 0; i < 4; i++) terms.push(a7 + i * d7);
      var next = a7 + 4 * d7;
      return make(terms.join(", ") + ", □와 같이 이웃한 두 수의 차가 일정한 수열이에요. □에 알맞은 수는?",
        "자연수의 성질 · 규칙 있는 수열",
        next, numWrongs(next, d7, [next + d7, next - d7]),
        [
          "이웃한 두 수의 차를 구해요: " + terms[0] + "에서 " + terms[1] + "로 " + d7 + "만큼 커져요.",
          "네 수 모두 " + d7 + "씩 커지고 있어요.",
          "그래서 다음 수는 " + terms[3] + " + " + d7 + " = " + next + "이에요."
        ]);
    }
    var a8 = ri(1, 4), r8 = pick([2, 3]), geo = [];
    for (i = 0; i < 4; i++) geo.push(a8 * Math.pow(r8, i));
    var nextG = a8 * Math.pow(r8, 4);
    return make(geo.join(", ") + ", □와 같이 이웃한 두 수의 비가 일정한 수열이에요. □에 알맞은 수는?",
      "자연수의 성질 · 규칙 있는 수열",
      nextG, numWrongs(nextG, nextG / r8, [nextG * 2, nextG + r8]),
      [
        "이웃한 두 수가 몇 배인지 봐요: " + geo[0] + "에서 " + geo[1] + "로 " + r8 + "배예요.",
        "네 수 모두 " + r8 + "배씩 커지고 있어요.",
        "그래서 다음 수는 " + geo[3] + " × " + r8 + " = " + nextG + "이에요."
      ]);
  };

  /* ---------- 자연수 집중 코스 단원 ---------- */
  var NAT_UNITS = [
    {
      id: "nat1", no: 1, title: "자연수의 구조", emoji: "🧱", gen: "natStructure",
      concept: [
        { t: "자리에 따라 값이 달라져요", d: "같은 숫자라도 어느 자리에 있느냐에 따라 나타내는 값이 달라져요.", ex: "35400에서 5는 5000, 35040에서 5는 50" },
        { t: "10의 거듭제곱의 합", d: "모든 자연수는 10000, 1000, 100, 10, 1이 몇 개씩 모인 수로 볼 수 있어요.", ex: "35400 = 3×10000 + 5×1000 + 4×100" },
        { t: "큰 수 크기 비교", d: "자릿수가 많을수록 큰 수이고, 자릿수가 같으면 높은 자리부터 차례로 비교해요.", ex: "35200 > 35022 (만의 자리는 같고 천의 자리 5 > 0)" },
        { t: "수 카드로 수 만들기", d: "가장 큰 수는 큰 숫자부터, 가장 작은 수는 0을 뺀 작은 숫자부터 차례로 놓아요.", ex: "0, 4, 6, 9 → 9640 / 4069" },
        { t: "뛰어 세기", d: "같은 수씩 커지는 규칙으로 세는 것이에요.", ex: "38000 → 39000 → 40000 (1000씩)" }
      ],
      tip: "수를 네 자리씩 끊어 '만'을 기준으로 읽으면 큰 수도 어렵지 않아요.",
      problems: [
        {
          q: "지우네 학교 도서관에 책이 35400권 있어요. 35400에서 천의 자리 숫자가 나타내는 값은 얼마일까요?",
          a: "5000", opts: ["500", "50000", "4000"],
          steps: ["35400의 천의 자리 숫자는 5예요.", "천의 자리는 1000씩 세는 자리예요.", "5 × 1000 = 5000이에요."]
        },
        {
          q: "수 카드 0, 4, 6, 9를 한 장씩 모두 써서 가장 큰 네 자리 수를 만들면 얼마일까요?",
          a: "9640", opts: ["9460", "9604", "4069"],
          steps: ["가장 큰 수는 큰 숫자부터 차례로 놓아요.", "9, 6, 4, 0 순서로 놓으면 9640이에요.", "그래서 가장 큰 수는 9640이에요."]
        },
        {
          q: "지호는 12000부터 1000씩 뛰어 세어 6번째 수를 말했어요. 그 수는 얼마일까요?",
          a: "17000", opts: ["18000", "16000", "22000"],
          steps: ["1번째 수가 12000이고 1000씩 커져요.", "6번째 수는 12000 + 1000 × 5예요.", "12000 + 5000 = 17000이에요."]
        },
        {
          q: "네 마을의 인구는 35200명, 35120명, 35002명, 35020명이에요. 인구가 가장 많은 마을의 인구는 몇 명일까요?",
          a: "35200명", opts: ["35120명", "35020명", "35002명"],
          steps: ["만의 자리는 모두 3, 천의 자리는 모두 5로 같아요.", "백의 자리는 2, 1, 0, 0이에요.", "그래서 인구가 가장 많은 마을은 35200명이에요."]
        }
      ]
    },
    {
      id: "nat2", no: 2, title: "자연수의 계산과 법칙", emoji: "⚙️", gen: "natCalc",
      concept: [
        { t: "10·100·1000의 곱과 나눗셈", d: "곱할 때는 0을 붙이고, 나눌 때는 0을 지워요.", ex: "47 × 100 = 4700, 4700 ÷ 100 = 47" },
        { t: "혼합 계산 순서", d: "괄호가 있으면 괄호 안부터, 없으면 곱셈·나눗셈을 덧셈·뺄셈보다 먼저 계산해요.", ex: "12 + 8 × 5 = 12 + 40 = 52" },
        { t: "교환법칙·결합법칙", d: "곱하는 순서를 바꾸거나 묶어도 답은 같아요. 계산이 쉬운 짝을 먼저 만들어요.", ex: "25 × 17 × 4 = (25 × 4) × 17 = 1700" },
        { t: "분배법칙", d: "같은 수를 묶으면 곱셈 두 번을 한 번으로 줄일 수 있어요.", ex: "37 × 6 + 37 × 4 = 37 × 10 = 370, 99 × 13 = 1300 - 13 = 1287" },
        { t: "나눗셈의 검산", d: "나누어지는 수 = 나누는 수 × 몫 + 나머지예요.", ex: "500 = 23 × 21 + 17" }
      ],
      tip: "큰 수를 만나는 순간 '계산이 쉬운 짝'이 있는지 먼저 살펴보세요.",
      problems: [
        {
          q: "한 상자에 귤이 37개씩 들어 있어요. 6상자와 4상자를 합치면 귤은 모두 몇 개일까요? 37 × 6 + 37 × 4로 계산해요.",
          a: "370개", opts: ["3700개", "74개", "222개"],
          steps: ["37 × 6 + 37 × 4는 37로 묶을 수 있어요.", "37 × (6 + 4) = 37 × 10이에요.", "37 × 10 = 370개예요."]
        },
        {
          q: "1권에 99쪽인 책이 13권 있어요. 모두 몇 쪽일까요?",
          a: "1287쪽", opts: ["1187쪽", "1300쪽", "198쪽"],
          steps: ["100 × 13 = 1300을 먼저 생각해요.", "99는 100보다 1 작으니 1300 - 13을 해요.", "1300 - 13 = 1287쪽이에요."]
        },
        {
          q: "사탕 500개를 23명이 똑같이 나누면 한 명에 몇 개씩이고 몇 개가 남을까요?",
          a: "몫 21, 나머지 17", opts: ["몫 22, 나머지 6", "몫 21, 나머지 7", "몫 20, 나머지 40"],
          steps: ["23 × 21 = 483이에요.", "500 - 483 = 17이고 17 < 23이에요.", "그래서 몫 21, 나머지 17이에요."]
        },
        {
          q: "어떤 수를 7로 나누었더니 몫이 12, 나머지가 5였어요. 어떤 수는 얼마일까요?",
          a: "89", opts: ["84", "79", "91"],
          steps: ["나누어지는 수 = 나누는 수 × 몫 + 나머지예요.", "7 × 12 + 5 = 84 + 5", "84 + 5 = 89예요."]
        }
      ]
    },
    {
      id: "nat3", no: 3, title: "자연수의 성질과 어림", emoji: "🔬", gen: "natProperty",
      concept: [
        { t: "약수와 배수", d: "약수는 나누어떨어지게 하는 수, 배수는 그 수를 몇 배 한 수예요.", ex: "12의 약수: 1, 2, 3, 4, 6, 12 / 12의 배수: 12, 24, 36 …" },
        { t: "소수와 소인수분해", d: "1과 자기 자신만을 약수로 갖는 수가 소수이고, 소인수의 곱으로 나타내는 것이 소인수분해예요.", ex: "60 = 2 × 2 × 3 × 5" },
        { t: "배수 판정법", d: "나누지 않고도 배수인지 알 수 있어요.", ex: "2의 배수: 끝자리 0·2·4·6·8 / 3의 배수: 각 자리 합이 3의 배수 / 5의 배수: 끝자리 0·5 / 9의 배수: 각 자리 합이 9의 배수" },
        { t: "최대공약수·최소공배수 활용", d: "똑같이 나누는 문제는 최대공약수, 다시 함께 만나는 문제는 최소공배수로 풀어요.", ex: "24와 36의 최대공약수 12 / 8과 12의 최소공배수 24" },
        { t: "어림하기", d: "올림·버림·반올림으로 구하려는 자리 아래를 정리해요.", ex: "4382를 백의 자리에서 올림 4400, 버림 4300, 반올림 4400" },
        { t: "규칙 있는 수열", d: "이웃한 두 수의 차가 일정하거나 비가 일정한 수열이 있어요.", ex: "3, 7, 11, 15, 19 (차 4) / 2, 6, 18, 54, 162 (비 3)" }
      ],
      tip: "약수는 짝지어, 배수는 끝자리와 자리 합으로 빠르게 확인해 보세요.",
      problems: [
        {
          q: "사과 24개와 귤 36개를 남김없이 똑같이 나누어 상자에 담으려고 해요. 상자는 가장 많이 몇 개까지 만들 수 있을까요?",
          a: "12개", opts: ["6개", "72개", "4개"],
          steps: ["두 수를 모두 나누어떨어지게 하는 수를 찾아요.", "24와 36의 최대공약수는 12예요.", "그래서 상자는 12개까지 만들 수 있어요."]
        },
        {
          q: "버스는 8분마다, 지하철은 12분마다 와요. 두 차가 동시에 출발한 뒤 다시 동시에 오는 것은 몇 분 뒤일까요?",
          a: "24분", opts: ["4분", "20분", "36분"],
          steps: ["8의 배수와 12의 배수가 처음 만나는 수를 찾아요.", "8과 12의 최소공배수는 24예요.", "그래서 24분 뒤에 다시 동시에 와요."]
        },
        {
          q: "1부터 100까지의 수 중에서 3의 배수는 모두 몇 개일까요?",
          a: "33개", opts: ["30개", "34개", "50개"],
          steps: ["3, 6, 9, …, 99까지예요.", "100 ÷ 3 = 33 … 1", "그래서 3의 배수는 33개예요."]
        },
        {
          q: "4382원을 백의 자리에서 올림하면 얼마일까요?",
          a: "4400원", opts: ["4300원", "4000원", "4500원"],
          steps: ["올림은 구하려는 자리 아래를 모두 올려요.", "4382의 백의 자리 아래는 82예요.", "그래서 4400원이에요."]
        }
      ]
    }
  ];

  var COURSES = [
    {
      id: "nat", g: "nat", label: "자연수 집중", short: "자연", color: "#0f766e", course: true,
      kicker: "수능까지 이어지는 초등 고학년 수학 · 자연수 편",
      desc: "자릿값부터 약수·배수·어림까지, 중고등 수학의 바탕이 되는 자연수를 3개 단원으로 탄탄하게 잡아요.",
      units: NAT_UNITS
    }
  ];

  /* ---------- 3분 연산 챌린지·구구단 집중용 빠른 문제 ---------- */
  GEN.mul3x1 = function () {
    var a = ri(102, 897), b = ri(2, 9);
    return make(a + " × " + b + " = ?", "세 자리 수 × 한 자리 수",
      a * b, numWrongs(a * b, b * 10, [a * b + b, a * b - 10]),
      [a + " × " + b + "을 계산해요.", "답은 " + (a * b) + "이에요."]);
  };
  GEN.fracSame = function () {
    var d = pick([4, 5, 6, 7, 8, 9, 10, 12]);
    var n1 = ri(1, d - 2), n2 = ri(1, d - n1 - 1);
    if (Math.random() < 0.5) {
      return make(n1 + "/" + d + " + " + n2 + "/" + d + " = ?", "분모가 같은 분수의 덧셈",
        fstr(n1 + n2, d), [fstr(n1 + n2, d * 2), fstr(n1 * n2, d), fstr(n1 + n2 + 1, d)],
        ["분모는 그대로, 분자만 더해요.", (n1 + n2) + "/" + d + " = " + fstr(n1 + n2, d)]);
    }
    var m1 = n1 + n2;
    return make(m1 + "/" + d + " - " + n2 + "/" + d + " = ?", "분모가 같은 분수의 뺄셈",
      fstr(m1 - n2, d), [fstr(m1 + n2, d), fstr(m1 - n2, d * 2), fstr(m1 - n2 + 1, d)],
      ["분모는 그대로, 분자만 빼요.", (m1 - n2) + "/" + d + " = " + fstr(m1 - n2, d)]);
  };
  GEN.decAdd = function () {
    var a = ri(11, 79), b = ri(11, 99);
    if (Math.random() < 0.5) {
      var s = (a + b) / 10;
      return make(dstr(a / 10) + " + " + dstr(b / 10) + " = ?", "소수의 덧셈",
        dstr(s), [dstr((a + b) / 100), dstr(s + 1), String(a + b)],
        ["0.1이 몇 개인지 세어 더해요.", a + " + " + b + " = " + (a + b) + " → " + dstr(s)]);
    }
    var big = Math.max(a, b), small = Math.min(a, b);
    return make(dstr(big / 10) + " - " + dstr(small / 10) + " = ?", "소수의 뺄셈",
      dstr((big - small) / 10), [dstr((big - small) / 100), dstr((big - small) / 10 + 1), String(big - small)],
      ["소수점을 맞춰 빼요.", big + " - " + small + " = " + (big - small) + " → " + dstr((big - small) / 10)]);
  };
  GEN.percentQuick = function () {
    var whole = pick([20, 40, 60, 80, 100, 200]);
    var pct = pick([10, 20, 25, 50, 75]);
    var part = whole * pct / 100;
    return make(whole + "의 " + pct + "%는?", "백분율",
      String(part), numWrongs(part, 5, [whole - part]),
      [whole + " × " + pct + " ÷ 100을 해요.", part + "이에요."]);
  };
  GEN.decdiv = function () {
    var q = ri(2, 9), d = ri(2, 9);
    var dividend = q * d / 10;
    return make(dstr(dividend) + " ÷ " + dstr(d / 10) + " = ?", "소수의 나눗셈",
      String(q), [String(q + 1), String(q - 1), dstr(q / 10)],
      ["둘 다 10배 해서 " + (q * d) + " ÷ " + d + "로 바꿔요.", "답은 " + q + "이에요."]);
  };

  var DRILL = {
    2: ["addSub2", "addSub2", "gugudan"],
    3: ["mul2x1", "divBasic", "decBasic"],
    4: ["mul3x1", "addSub3mix", "div3x2"],
    5: ["fracSame", "decAdd", "fracMul", "factorMultiple"],
    6: ["percentQuick", "fracDiv", "decdiv", "percent"],
    nat: ["natCalc", "natStructure", "natProperty"]
  };

  /* ---------- 문제 만들기 ---------- */
  var GROUPS = GRADES.concat(COURSES);
  /** 학년(2~6)이나 특별 코스('nat')를 같은 모양으로 돌려줍니다. */
  function groupOf(g) {
    var s = String(g);
    for (var i = 0; i < GROUPS.length; i++) if (String(GROUPS[i].g) === s) return GROUPS[i];
    return GRADES[0];
  }
  function gradeOf(g) { return groupOf(g); }
  function unitOf(id) {
    for (var i = 0; i < GROUPS.length; i++) {
      for (var j = 0; j < GROUPS[i].units.length; j++) {
        if (GROUPS[i].units[j].id === id) return { grade: GROUPS[i], unit: GROUPS[i].units[j] };
      }
    }
    return null;
  }
  /** 생성기 문제 하나. 4지선다가 안 만들어지면 몇 번 다시 시도합니다. */
  function makeOne(unit) {
    var fn = GEN[unit.gen];
    if (!fn) return null;
    for (var i = 0; i < 40; i++) {
      var p = null;
      try { p = fn(); } catch (e) { p = null; }
      if (p && p.choices && p.choices.length === 4 && p.choices.indexOf(p.answer) >= 0) {
        p.kind = "gen"; p.unit = unit.id;
        return p;
      }
    }
    return null;
  }
  function curatedAt(unit, i) {
    var p = unit.problems[i];
    return {
      q: p.q, sub: unit.title + " · 문장제", answer: String(p.a),
      choices: shuffle([String(p.a)].concat(p.opts.filter(function (o) { return String(o) !== String(p.a); }).slice(0, 3))),
      steps: p.steps, kind: "word", unit: unit.id, graph: p.g || null
    };
  }
  function curated(unit) { return curatedAt(unit, Math.floor(Math.random() * unit.problems.length)); }
  /** 문제 묶음: 7문제 생성 + 3문제 문장제 */
  function set(unit, n) {
    n = n || 10;
    var out = [], i;
    var words = Math.min(3, unit.problems.length);
    for (i = 0; i < words; i++) out.push(curated(unit));
    var guard = 0;
    while (out.length < n && guard++ < n * 40) {
      var p = makeOne(unit);
      if (p) out.push(p);
    }
    return shuffle(out).slice(0, n);
  }

  /**
   * A4 학습지에 담을 문제 묶음.
   *  · unitId 가 'mix' 면 그 학년·코스의 모든 단원에서 골고루,
   *  · level 은 'basic'(생성 연산 문제) / 'adv'(엄선 문장제 먼저) / 'mixed'(번갈아),
   *  · 같은 문제 문장이 한 장에 두 번 나오지 않게 합니다.
   */
  function makeSheet(groupG, unitId, level, count) {
    var gd = groupOf(groupG);
    var units = [];
    if (unitId && unitId !== "mix") {
      var f = unitOf(unitId);
      if (f && String(f.grade.g) === String(gd.g)) units = [f.unit];
    }
    if (!units.length) units = gd.units.slice();
    count = clampInt(Number(count) || 10, 1, 30);
    level = (level === "basic" || level === "adv") ? level : "mixed";

    // 실력·혼합은 엄선 문장제를 먼저 섞어 둡니다. (다 쓰면 생성 문제로 채움)
    var words = [];
    if (level !== "basic") {
      units.forEach(function (u) {
        for (var i = 0; i < u.problems.length; i++) words.push({ u: u, i: i });
      });
      words = shuffle(words);
    }

    var items = [], seen = {}, w = 0, turn = 0, guard = 0, bag = [];
    function nextUnit() {
      if (!bag.length) bag = shuffle(units.slice());
      return bag.pop();
    }
    while (items.length < count && guard++ < count * 240) {
      var useWord = level === "adv" ? w < words.length
        : (level === "mixed" && turn % 2 === 0 && w < words.length);
      var p = null, un = null;
      if (useWord) {
        var wp = words[w++];
        un = wp.u;
        p = curatedAt(wp.u, wp.i);
      } else {
        un = nextUnit();
        p = makeOne(un) || curated(un);
      }
      if (!p || seen[p.q]) continue;
      seen[p.q] = 1;
      p.unit = un.id;
      items.push(p);
      turn++;
    }
    return { group: gd, unitId: unitId || "mix", level: level, want: count, items: items };
  }

  global.MATH_DATA = {
    grades: GRADES, courses: COURSES, groups: GROUPS,
    gradeOf: gradeOf, groupOf: groupOf, unitOf: unitOf,
    makeOne: makeOne, curated: curated, set: set, sheet: makeSheet, gens: GEN,
    /** 엄선 문장제를 순서대로 (점검 도구가 전부 검사할 수 있게) */
    words: function (unit) { return unit.problems.map(function (_, i) { return curatedAt(unit, i); }); },
    graphSVG: graphSVG,
    /** 3분 연산 챌린지: 학년에 맞는 빠른 문제 하나 */
    drill: function (g) {
      var list = DRILL[String(g)] || DRILL[Number(g)] || DRILL[2];
      for (var i = 0; i < 30; i++) {
        var fn = GEN[pick(list)];
        var p = fn && fn();
        if (p && p.choices.length === 4) { p.kind = "drill"; return p; }
      }
      return null;
    },
    /** 구구단 집중: 단(dan)을 고르면 그 단만, 0이면 2~9단 섞어서 */
    gugudan: function (dan) {
      var d = dan ? Number(dan) : ri(2, 9), n = ri(1, 9);
      if (Math.random() < 0.2) {
        return make(n + " × ? = " + (d * n), "곱셈구구", String(d),
          numWrongs(d, 1, [n, d + 1]), [n + " × " + d + " = " + (d * n) + "이에요."]);
      }
      return make(d + " × " + n + " = ?", d + "단", String(d * n),
        numWrongs(d * n, d, [d * (n + 1), d * (n - 1) || d * 2]),
        [d + " × " + n + " = " + (d * n) + "이에요."]);
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
