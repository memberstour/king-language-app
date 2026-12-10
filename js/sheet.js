/* 킹링고 — A4 학습지 만들기 (순수 로직)
 * 화면 없이 문제만 만듭니다. 앱(app.js)이 이 결과를 종이 모양으로 그립니다.
 *   build(lang, type, count) →
 *   { lang, langName, type, typeName, title, count, items: [item], at }
 * item 하나는 다음 모양입니다.
 *   { no, kind, ask, prompt, sub, writing, reading, note, speak,
 *     choices: [4개], sipId, unitNo }
 * kind: word(단어) · blank(문장 빈칸) · native(한국식 vs 원어민)
 */
(function (global) {
  "use strict";

  var D = global.KING_DATA;
  var WD = global.KING_WORDS;
  var NT = global.KING_NATIVE;

  var TYPES = [
    { id: "word", name: "단어 시험지", tag: "단어", ask: "뜻에 맞는 단어를 쓰세요" },
    { id: "blank", name: "핵심 문장 빈칸", tag: "빈칸", ask: "빈칸에 알맞은 말을 쓰세요" },
    { id: "native", name: "한국식 vs 원어민", tag: "원어민", ask: "원어민은 이렇게 말해요" },
    { id: "mixed", name: "혼합 학습지", tag: "혼합", ask: "" }
  ];

  /** 한글·영문·키릴·한자·가나·숫자만 남길 때 쓰는 글자 범위 */
  var WORD_CH = "[0-9A-Za-z\\u00c0-\\u024f\\u0400-\\u04ff\\u4e00-\\u9fff\\u3040-\\u30ff\\uac00-\\ud7af]";
  var CORE_RE = new RegExp(WORD_CH + "+", "g");

  function shuffle(list) {
    var arr = (list || []).slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function typeOf(id) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i];
    return TYPES[0];
  }

  function langName(lang) {
    var c = D.courses[lang];
    return c ? c.name : lang;
  }

  /** 이 언어에서 고를 수 있는 유형 (원어민 비교는 영어만) */
  function typesFor(lang) {
    return TYPES.filter(function (t) {
      return t.id !== "native" || lang === "en";
    });
  }

  function newId(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function allSentences(lang) {
    var out = [];
    var course = D.courses[lang];
    if (!course) return out;
    course.units.forEach(function (u) {
      u.sentences.forEach(function (s) { out.push({ s: s, unit: u }); });
    });
    return out;
  }

  function tokensOf(s) {
    if (s.w && s.w.length) return s.w.slice();
    return String(s.text || "").split(/\s+/).filter(function (x) { return x.length > 0; });
  }

  /** 빈칸으로 낼 토큰 하나를 고릅니다. 글자가 가장 많은 토큰을 씁니다.
   *  space는 영어처럼 낱말 사이에 띄어쓰기가 있는 언어인지입니다. */
  function blankOf(s, space) {
    var toks = tokensOf(s);
    if (toks.length < 2) return null;
    var best = -1, bestLen = -1;
    toks.forEach(function (t, i) {
      var m = String(t).match(CORE_RE);
      var len = m ? m.join("").length : 0;
      if (len > bestLen) { bestLen = len; best = i; }
    });
    if (best < 0 || bestLen < 1) return null;
    var tok = String(toks[best]);
    var core = (tok.match(CORE_RE) || [tok])[0];
    var maskedTok = tok.replace(core, "______");
    return { index: best, text: core, masked: maskedTok, tokens: toks, joins: space ? " " : "" };
  }

  /** 빈칸이 뚫린 문장 전체를 만듭니다. */
  function maskedSentence(b) {
    var out = [];
    b.tokens.forEach(function (t, i) { out.push(i === b.index ? b.masked : t); });
    return out.join(b.joins);
  }

  /** 보기 4개: 정답 + 같은 종류의 다른 것 3개 */
  function choicesFor(correct, pool) {
    var seen = {};
    seen[String(correct)] = true;
    var wrong = [];
    var bag = shuffle(pool);
    for (var i = 0; i < bag.length && wrong.length < 3; i++) {
      var v = bag[i];
      if (v === null || typeof v === "undefined" || v === "") continue;
      v = String(v);
      if (seen[v]) continue;
      seen[v] = true;
      wrong.push(v);
    }
    return shuffle(wrong.concat([String(correct)]));
  }

  function wordPool(lang) {
    return WD ? WD.byLang(lang) : [];
  }

  function blankPool(lang) {
    var out = [];
    var space = !!(D.courses[lang] && D.courses[lang].space);
    allSentences(lang).forEach(function (row) {
      var b = blankOf(row.s, space);
      if (b && b.text) out.push({ s: row.s, unit: row.unit, blank: b });
    });
    return out;
  }

  function nativePool(lang) {
    if (lang !== "en" || !NT) return [];
    return NT.sets.slice();
  }

  function takenChoices(pool) {
    return pool.map(function (x) { return String(x); });
  }

  function makeWordItem(lang, w, no, poolTexts) {
    return {
      no: no, kind: "word", unitNo: w.unit || 0,
      ask: "뜻에 맞는 단어를 쓰세요",
      prompt: w.ko,
      sub: w.tag || "",
      writing: w.text,
      answer: w.text,
      reading: w.read || "",
      note: (w.ex ? w.ex + (w.exKo ? " — " + w.exKo : "") : ""),
      speak: w.text,
      choices: choicesFor(w.text, poolTexts),
      sipId: "sheet-" + lang + "-word-" + w.id
    };
  }

  function makeBlankItem(lang, row, no, poolTexts) {
    var s = row.s, b = row.blank;
    var read = s.read || s.pinyin || "";
    return {
      no: no, kind: "blank", unitNo: row.unit ? row.unit.no : 0,
      ask: "빈칸에 알맞은 말을 쓰세요",
      prompt: maskedSentence(b),
      sub: s.ko,
      writing: b.text,
      answer: b.text,
      reading: read,
      note: s.text + (read && read !== s.text ? "  [" + read + "]" : ""),
      speak: s.text,
      choices: choicesFor(b.text, poolTexts),
      sipId: "sheet-" + lang + "-blank-" + s.id
    };
  }

  function makeNativeItem(lang, n, no, poolTexts) {
    return {
      no: no, kind: "native", unitNo: 0,
      ask: "원어민은 이렇게 말해요",
      prompt: n.ko,
      sub: "교과서: " + n.textbook,
      writing: n.native,
      answer: n.native,
      reading: "",
      note: n.note,
      speak: n.native.split(" / ")[0],
      choices: choicesFor(n.native, poolTexts),
      sipId: "sheet-" + lang + "-native-" + n.id
    };
  }

  /** 한 유형의 문제 목록을 count개 만듭니다 (보기까지 함께). */
  function buildKind(lang, kind, count) {
    var out = [];
    if (kind === "word") {
      var words = shuffle(wordPool(lang));
      var texts = takenChoices(wordPool(lang).map(function (w) { return w.text; }));
      words.slice(0, count).forEach(function (w) { out.push(makeWordItem(lang, w, 0, texts)); });
    } else if (kind === "blank") {
      var rows = shuffle(blankPool(lang));
      var words = [];
      blankPool(lang).forEach(function (r) { words.push(r.blank.text); });
      var texts = takenChoices(words);
      rows.slice(0, count).forEach(function (r) { out.push(makeBlankItem(lang, r, 0, texts)); });
    } else if (kind === "native") {
      var sets = shuffle(nativePool(lang));
      var texts = takenChoices(nativePool(lang).map(function (n) { return n.native; }));
      sets.slice(0, count).forEach(function (n) { out.push(makeNativeItem(lang, n, 0, texts)); });
    }
    return out;
  }

  function available(lang) {
    return {
      word: wordPool(lang).length,
      blank: blankPool(lang).length,
      native: nativePool(lang).length,
      mixed: wordPool(lang).length + blankPool(lang).length + nativePool(lang).length
    };
  }

  /** 학습지를 만듭니다. type이 그 언어에서 안 되면 혼합으로 바꿉니다. */
  function build(lang, type, count) {
    if (!D.courses[lang]) lang = "en";
    var n = Math.max(1, Math.min(30, Math.floor(Number(count) || 10)));
    var kinds = typesFor(lang).filter(function (t) { return t.id !== "mixed"; });
    var want = typeOf(type).id;
    if (want === "native" && lang !== "en") want = "mixed";
    if (want === "mixed") {
      var picks = [];
      var usable = kinds.map(function (k) { return k.id; });
      var prepared = {};
      usable.forEach(function (k) { prepared[k] = buildKind(lang, k, n); });
      var cursor = {};
      usable.forEach(function (k) { cursor[k] = 0; });
      var guard = 0;
      while (picks.length < n && guard < n * 6) {
        guard += 1;
        var got = false;
        for (var i = 0; i < usable.length && picks.length < n; i++) {
          var k = usable[i];
          var list = prepared[k];
          if (cursor[k] < list.length) {
            picks.push(list[cursor[k]]);
            cursor[k] += 1;
            got = true;
          }
        }
        if (!got) break;
      }
      // 섞어서 유형이 번갈아 나오게 합니다.
      picks = shuffle(picks).slice(0, n);
      picks.forEach(function (p, i) { p.no = i + 1; });
      return {
        lang: lang, langName: langName(lang), type: "mixed",
        typeName: typeOf("mixed").name,
        title: langName(lang) + " · " + typeOf("mixed").name,
        count: picks.length, items: picks, at: new Date().toISOString()
      };
    }
    var items = buildKind(lang, want, n).slice(0, n);
    items.forEach(function (p, i) { p.no = i + 1; });
    return {
      lang: lang, langName: langName(lang), type: want,
      typeName: typeOf(want).name,
      title: langName(lang) + " · " + typeOf(want).name,
      count: items.length, items: items, at: new Date().toISOString()
    };
  }

  /** 학습지 문제 하나를 간격 반복 복습 항목으로 바꿉니다. */
  function toSip(item, lang) {
    return {
      id: item.sipId || newId("sheet"),
      lang: lang || "en",
      source: "sheet",
      kind: item.kind,
      ask: item.ask,
      prompt: item.prompt,
      sub: item.sub || "",
      answer: item.answer || item.writing,
      choices: (item.choices || []).slice(),
      reading: item.reading || "",
      note: item.note || "",
      speak: item.speak || "",
      unitNo: item.unitNo || 0
    };
  }

  global.KING_SHEET = {
    version: 1,
    TYPES: TYPES,
    typesFor: typesFor,
    available: available,
    build: build,
    toSip: toSip,
    blankOf: blankOf,
    maskedSentence: maskedSentence,
    shuffle: shuffle
  };
})(typeof window !== "undefined" ? window : this);
