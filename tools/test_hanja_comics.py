#!/usr/bin/env python3
"""킹한자 🎬 한자 원리 4컷 만화 56편 점검 — quickjs에서 실제 화면과 흐름을 눌러 봅니다."""
import json
import os
import sys

import quickjs

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHIM = os.path.join(HERE, "tools", "domshim.js")

STUB = r"""
(function (g) {
  g.navigator = { serviceWorker: { register: function (url, opts) {
    g.__sw = g.__sw || [];
    g.__sw.push({ u: url, s: opts && opts.scope });
    return { catch: function () { return this; } };
  } } };
  g.location = { protocol: "https:", href: "https://example.test/hanja/" };
})(typeof window !== "undefined" ? window : globalThis);
"""

TESTS = r"""
(function (g) {
  "use strict";
  var out = [];
  function check(name, ok, extra) {
    out.push({ name: name, ok: !!ok, extra: extra === undefined ? "" : String(extra) });
  }
  var ids = g.__ids;
  function collect(node, acc) {
    acc = acc || [];
    (node.children || []).forEach(function (c) {
      if (typeof c._text !== "undefined") return;
      acc.push(c);
      collect(c, acc);
    });
    return acc;
  }
  function byClass(cls, root) {
    return collect(root || ids.main).filter(function (n) {
      return n.className && (" " + n.className + " ").indexOf(" " + cls + " ") >= 0;
    });
  }
  function first(cls, root) { return byClass(cls, root)[0] || null; }
  function byId(id, root) {
    return collect(root || ids.main).filter(function (n) { return n.getAttribute && n.getAttribute("id") === id; })[0] || null;
  }
  function txt(n) { return n ? n.textContent : ""; }
  function htmlOf(n) { return n ? (n.innerHTML || "") : ""; }
  function svgNodes(root) {
    return collect(root).filter(function (n) { return n.className && (" " + n.className + " ").indexOf(" cm-art ") >= 0 && htmlOf(n).indexOf("<svg") >= 0; });
  }
  function svgCount(root) {
    var n = 0;
    collect(root).forEach(function (x) { if (htmlOf(x).indexOf("<svg") === 0) n += 1; });
    return n;
  }
  function findBtn(word, root) {
    return collect(root || ids.main).filter(function (n) {
      return n.tagName === "BUTTON" && txt(n).indexOf(word) >= 0;
    })[0] || null;
  }
  function tap(node, label) {
    if (!node) { check("요소 찾기: " + label, false); return false; }
    node.click();
    return true;
  }

  var D = g.APP_DATA;
  var C = g.HANJA_COMICS;
  var app = g.KingApp;
  var store = app.get();
  var list = C.comics;

  /* --- 1. 4컷 만화 자료 무결성 --- */
  check("만화 56편", list.length === 56, list.length);
  var chars = {}, dup = [], bad = [], wordBad = [], partBad = [], artBad = [], themes = { picto: 0, combine: 0, sound: 0 };
  var wordSeen = {};
  list.forEach(function (c, i) {
    if (chars[c.ch]) dup.push(c.ch);
    chars[c.ch] = 1;
    if (c.num !== i + 1) bad.push(c.id + ":num");
    if (!c.ch || !c.hun || !c.eum || c.read !== c.hun + " " + c.eum) bad.push(c.id + ":read");
    if (!c.title || !c.origin || !c.grade) bad.push(c.id + ":text");
    if (!themes.hasOwnProperty(c.theme)) bad.push(c.id + ":theme");
    else themes[c.theme] += 1;
    if (!g.HANJA_GRADES.byChar[c.ch]) bad.push(c.id + ":not-in-grades");
    if (c.panels.length !== 2) bad.push(c.id + ":panels" + c.panels.length);
    c.panels.forEach(function (p, pi) {
      if (!p.bubble || !p.caption) bad.push(c.id + ":p" + (pi + 1) + ":text");
      if (["tl", "tr", "bl", "br"].indexOf(p.pos) < 0) bad.push(c.id + ":pos");
      if (!C.palette[p.bg]) bad.push(c.id + ":bg" + p.bg);
      if (!p.art || p.art.length < 60 || p.art.indexOf("<") < 0) artBad.push(c.id + ":p" + (pi + 1));
    });
    if (c.words.length !== 3) wordBad.push(c.id + ":n" + c.words.length);
    var inComic = {};
    c.words.forEach(function (w) {
      if (!w.w || !w.h || !w.m) wordBad.push(c.id + ":field");
      if (w.h.indexOf(c.ch) < 0) wordBad.push(c.id + ":" + w.w + "(" + w.h + ")");
      if (inComic[w.w]) wordBad.push(c.id + ":dupword:" + w.w);
      inComic[w.w] = 1;
    });
    if (c.theme === "picto") {
      if (c.parts.length !== 0) partBad.push(c.id + ":picto-parts");
    } else {
      if (c.parts.length < 2) partBad.push(c.id + ":parts" + c.parts.length);
      c.parts.forEach(function (p) { if (!p.ch || !p.name) partBad.push(c.id + ":part-field"); });
    }
    var svg = C.svgOf(c.panels[0]);
    if (svg.indexOf("<svg") !== 0 || svg.indexOf("viewBox=\"0 0 200 120\"") < 0 || svg.indexOf("<rect") < 0) artBad.push(c.id + ":svg");
  });
  check("한자 중복 없음", dup.length === 0, dup.slice(0, 5).join(""));
  check("필수 항목(훈·음·제목·원리·급수)", bad.length === 0, bad.slice(0, 6).join(","));
  check("원리별 수: 상형 28 · 회의 24 · 형성 4", themes.picto === 28 && themes.combine === 24 && themes.sound === 4, JSON.stringify(themes));
  check("앞 2컷 그림·말풍선·캡션", artBad.length === 0, artBad.slice(0, 5).join(","));
  check("오늘의 단어 3개 · 한자 포함 · 중복 없음", wordBad.length === 0, wordBad.slice(0, 6).join(","));
  check("부품(회의·형성 2개 이상, 상형 0개)", partBad.length === 0, partBad.slice(0, 6).join(","));
  check("休 = 쉴 휴 · 회의자 亻+木", (function () {
    var c = C.byChar["休"];
    return c && c.hun === "쉴" && c.eum === "휴" && c.theme === "combine" &&
      c.parts.length === 2 && c.parts[0].ch === "亻" && c.parts[1].ch === "木" && C.formulaText(c) === "亻 + 木 = 休";
  })());
  check("표본 家 宀+豕 · 江 氵+工 · 山 상형", (function () {
    return C.formulaText(C.byChar["家"]) === "宀 + 豕 = 家" && C.formulaText(C.byChar["江"]) === "氵 + 工 = 江" &&
      C.byChar["山"].theme === "picto" && C.byChar["山"].parts.length === 0;
  })());

  /* --- 2. 오늘 화면 배너 · 탭 --- */
  var tabs = byClass("tab", ids.tabbar);
  check("하단 탭 7개", tabs.length === 7, tabs.length);
  check("둘째 탭 = 만화", txt(tabs[1]).indexOf("만화") >= 0, txt(tabs[1]));
  check("오늘 화면 4컷 만화 배너", !!byId("cmTodayBanner") && txt(byId("cmTodayBanner")).indexOf("한자 원리 4컷 만화 56편") >= 0 &&
    txt(byId("cmTodayBanner")).indexOf("쉴 휴") >= 0, txt(byId("cmTodayBanner")).slice(0, 40));
  check("처음 상태 comics 저장칸", !!store.comics && typeof store.comics.read === "object" && typeof store.comics.quiz === "object");

  /* --- 3. 만화 목록 --- */
  tap(tabs[1], "만화 탭");
  check("만화 탭 → 목록", app.__ui.tab === "comic" && app.__ui.view === "");
  check("만화 카드 56개", byClass("cm-card").length === 56, byClass("cm-card").length);
  check("진행률 0 / 56", txt(first("cm-progress")).indexOf("본 만화 0 / 56편") >= 0, txt(first("cm-progress")).slice(0, 20));
  check("이어 볼 만화 1편 休", !!byId("cmContinue") && txt(byId("cmContinue")).indexOf("休") >= 0 && txt(byId("cmContinue")).indexOf("쉴 휴") >= 0);
  check("원리 필터 4개", byClass("seg-btn", first("cm-filter")).length === 4);
  check("만화 탭에서는 급수 선택줄 숨김", !first("seg-grade", ids.topbar) && !byClass("grade-status", ids.topbar).length);
  tap(byId("cmFilter-picto"), "상형 필터");
  check("상형 필터 → 28편", byClass("cm-card").length === 28, byClass("cm-card").length);
  tap(byId("cmFilter-combine"), "회의 필터");
  check("회의 필터 → 24편", byClass("cm-card").length === 24, byClass("cm-card").length);
  tap(byId("cmFilter-sound"), "형성 필터");
  check("형성 필터 → 4편", byClass("cm-card").length === 4, byClass("cm-card").length);
  tap(byId("cmFilter-all"), "전체 필터");
  check("전체 필터 → 56편", byClass("cm-card").length === 56, byClass("cm-card").length);

  /* --- 4. 休 4컷 만화 보기 --- */
  var xp0 = store.xp;
  tap(byId("cmCard-xiu"), "休 카드");
  check("만화 보기 진입", app.__ui.view === "comic" && app.__ui.comic === "xiu", app.__ui.view);
  check("제목 休 · 쉴 휴", txt(first("cm-head")).indexOf("休 · 쉴 휴") >= 0 && txt(first("cm-head")).indexOf("나무 그늘에서") >= 0);
  check("4컷 패널", first("cm-strip") && byClass("cm-panel", first("cm-strip")).length === 4, byClass("cm-panel", first("cm-strip")).length);
  check("번호 1~4", byClass("cm-no", first("cm-strip")).map(txt).join("") === "1234", byClass("cm-no", first("cm-strip")).map(txt).join(""));
  check("그림 패널(SVG) 2개", svgNodes(first("cm-strip")).length === 2 && svgCount(first("cm-strip")) === 2,
    svgNodes(first("cm-strip")).length + "/" + svgCount(first("cm-strip")));
  var bubbles = byClass("cm-bubble", first("cm-strip")).map(txt);
  check("말풍선 대사 4개", bubbles.length === 4 && bubbles.every(function (b) { return b.length > 0; }), bubbles.join(" / "));
  check("1컷 말풍선", bubbles[0] === "나무 그늘이 딱 좋네!", bubbles[0]);
  check("1컷 캡션", txt(first("cm-cap", byClass("cm-p1", first("cm-strip"))[0])).indexOf("사람(亻)") >= 0);
  var p3 = byClass("cm-p3", first("cm-strip"))[0], p4 = byClass("cm-p4", first("cm-strip"))[0];
  check("3컷 분해 공식 亻 + 木 = 休", txt(p3).indexOf("亻") >= 0 && txt(p3).indexOf("木") >= 0 && txt(p3).indexOf("休") >= 0 &&
    byClass("cm-part", p3).length === 3 && byClass("cm-part-ch", p3).map(txt).join("") === "亻木休", byClass("cm-part-ch", p3).map(txt).join(""));
  check("3컷 말풍선", txt(p3).indexOf("사람(亻) + 나무(木) = 쉴 휴(休)!") >= 0);
  check("4컷 오늘의 단어 3개", byClass("cm-word", p4).length === 3 && txt(p4).indexOf("휴식") >= 0 && txt(p4).indexOf("휴가") >= 0 && txt(p4).indexOf("휴일") >= 0);
  check("아래 분해 카드", byClass("cm-formula", byClass("cm-deco")[0]).length === 1 && txt(byClass("cm-deco")[0]).indexOf("오늘의 한자 분해") >= 0,
    byClass("cm-formula", byClass("cm-deco")[0]).length + " " + txt(byClass("cm-deco")[0]).slice(0, 20));
  check("아래 오늘의 단어 카드 3줄", byClass("cm-wrow").length === 3, byClass("cm-wrow").length);
  check("「이 만화 한자 퀴즈 풀기」", !!byId("cmQuizBtn") && txt(byId("cmQuizBtn")).indexOf("이 만화 한자 퀴즈 풀기") >= 0);
  check("「🖨️ A4 한자 4컷 만화 학습지 인쇄」", !!byId("cmSheetBtn") && txt(byId("cmSheetBtn")).indexOf("A4 한자 4컷 만화 학습지 인쇄") >= 0);
  check("읽음 저장 · XP +2", !!store.comics.read.xiu && store.xp === xp0 + 2, store.xp - xp0);
  app.openComic("xiu");
  check("같은 만화 다시 열면 XP 중복 없음", store.xp === xp0 + 2, store.xp - xp0);

  /* --- 5. 이 만화 한자 퀴즈 풀기 --- */
  tap(byId("cmQuizBtn"), "만화 퀴즈 버튼");
  check("만화 퀴즈 진입", app.__ui.view === "comicquiz" && !!app.__ui.comicQuiz, app.__ui.view);
  var q0 = app.__ui.comicQuiz;
  check("퀴즈 3문항", q0.qs.length === 3, q0.qs.length);
  check("1문항 훈·음 · 한자 休", q0.qs[0].type === "read" && txt(first("quiz-char")) === "休" && byClass("option").length === 4);
  check("1문항 보기 4개 · 정답 1개", q0.qs[0].options.length === 4 && q0.qs[0].options.filter(function (o) { return o.correct; }).length === 1);
  function pickOption(right) {
    var cur = app.__ui.comicQuiz.qs[app.__ui.comicQuiz.idx];
    var ci = -1;
    cur.options.forEach(function (o, i) { if (o.correct) ci = i; });
    var want = cur.options[right ? ci : (ci + 1) % 4];
    var opts = byClass("option");
    var node = opts.filter(function (o) { return txt(o).indexOf(want.text) >= 0; })[0];
    tap(node, "보기 " + want.text);
    return want;
  }
  pickOption(true);
  check("1문항 정답 판정", first("banner") && first("banner").className.indexOf("good") >= 0 && txt(first("banner")).indexOf("정답이에요") >= 0, txt(first("banner")));
  check("1문항 정답 공개", txt(first("reveal")).indexOf("쉴 휴") >= 0, txt(first("reveal")).slice(0, 30));
  tap(findBtn("다음 문제"), "다음 문제");
  check("2문항 원리 亻 + 木 = ?", app.__ui.comicQuiz.idx === 1 && txt(first("cmq-formula")) === "亻 + 木 = ?", txt(first("cmq-formula")));
  check("2문항 보기 4개(한자)", byClass("option").length === 4 && txt(first("option-text")) !== "");
  pickOption(true);
  check("2문항 정답 판정", first("banner") && first("banner").className.indexOf("good") >= 0);
  tap(findBtn("다음 문제"), "다음 문제");
  check("3문항 낱말", app.__ui.comicQuiz.idx === 2 && txt(first("quiz-q")).indexOf("‘休’가 들어 있는 낱말은?") >= 0, txt(first("quiz-q")));
  pickOption(false);
  check("3문항 오답 판정", first("banner") && first("banner").className.indexOf("bad") >= 0 && txt(first("banner")).indexOf("아쉬워요") >= 0, txt(first("banner")));
  check("3문항 정답 공개(休 들어간 낱말)", /휴(식|가|일)/.test(txt(first("reveal"))) && txt(first("reveal")).indexOf("休") >= 0, txt(first("reveal")));
  tap(findBtn("결과 보기"), "결과 보기");
  check("결과 67% · 2 / 3", txt(first("result-score")) === "67%" && txt(first("day-goal")).indexOf("2 / 3 문제를 맞혔어요") >= 0, txt(first("result-score")));
  check("퀴즈 최고 점수 저장", store.comics.quiz.xiu && store.comics.quiz.xiu.best === 67 && store.comics.quiz.xiu.last === 67 && store.comics.quiz.xiu.tries === 1, JSON.stringify(store.comics.quiz.xiu));
  check("SRS 기록 3회", store.srs["休"] && store.srs["休"].right === 2 && store.srs["休"].wrong === 1, JSON.stringify(store.srs["休"]));
  check("오답 → 내일 복습", store.srs["休"].box === 0 && store.srs["休"].due > "2026-01-01", store.srs["休"].due);

  tap(findBtn("다시 풀기"), "다시 풀기");
  check("다시 풀기 → 새 퀴즈", app.__ui.view === "comicquiz" && app.__ui.comicQuiz.idx === 0 && app.__ui.comicQuiz.total === 0);
  pickOption(true);
  tap(findBtn("다음 문제"), "다음");
  pickOption(true);
  tap(findBtn("다음 문제"), "다음");
  pickOption(true);
  tap(findBtn("결과 보기"), "결과");
  check("재도전 만점 100%", txt(first("result-score")) === "100%" && store.comics.quiz.xiu.best === 100 && store.comics.quiz.xiu.tries === 2, JSON.stringify(store.comics.quiz.xiu));
  check("SRS 정답 누적", store.srs["休"].right === 5 && store.srs["休"].box >= 1, JSON.stringify(store.srs["休"]));

  /* --- 6. A4 한자 4컷 만화 학습지 --- */
  tap(byId("cmqSheet"), "결과에서 학습지");
  check("학습지 화면 진입 · data-screen", app.__ui.view === "comicsheet" && g.document.body.getAttribute("data-screen") === "comic-sheet", g.document.body.getAttribute("data-screen"));
  check("학습지 제목 · 만화 56편 선택", txt(byId("cmPaper")).indexOf("休 (쉴 휴) — 나무 그늘에서 한숨 돌려요") >= 0 && byClass("cm-sheet-select").length === 1);
  check("만화 선택지 56개", byId("cmSheetPick").children.length === 56, byId("cmSheetPick").children.length);
  check("학습지 버튼 2개(인쇄 · 돌아가기)", !!byId("cmSheetPrint") && txt(byId("cmSheetPrint")).indexOf("인쇄 / PDF 저장") >= 0 && !!byId("cmSheetBack"));
  var paper = byId("cmPaper");
  check("학습지 4컷 패널·말풍선", byClass("cm-panel", paper).length === 4 && byClass("cm-bubble", paper).length === 4);
  check("① 한자 분해 빈칸 3칸", byClass("cm-blank-box", paper).length === 3, byClass("cm-blank-box", paper).length);
  check("② 따라 쓰기 6칸 · 본보기 休", byClass("ws-cell", paper).length === 6 && txt(first("ws-glyph", paper)) === "休");
  check("③ 오늘의 단어 3줄", byClass("cm-ws-word", paper).length === 3 && txt(paper).indexOf("휴식 (休息)") >= 0);
  check("④ 만화 기억 퀴즈 3문항", byClass("cm-ws-q", paper).length === 3 && txt(paper).indexOf("亻 + 木 = ( ? )") >= 0);
  check("퀴즈 정답 · 오답 공개", txt(first("cm-ws-key", paper)).indexOf("정답(접어서 보세요)") >= 0 && /휴(식|가|일)/.test(txt(first("cm-ws-key", paper))), txt(first("cm-ws-key", paper)).slice(0, 50));
  check("⑤ 다른 낱말 찾기 두 줄", txt(paper).indexOf("다른 낱말을 찾아 써 보세요") >= 0);
  tap(byId("cmSheetBack"), "학습지에서 만화로");
  check("학습지 → 만화 보기 복귀", app.__ui.view === "comic" && app.__ui.comic === "xiu");
  tap(byId("cmBack"), "만화 목록");
  check("만화 목록 복귀 · 진행률 1 / 56", app.__ui.view === "" && app.__ui.tab === "comic" && txt(first("cm-progress")).indexOf("본 만화 1 / 56편") >= 0, txt(first("cm-progress")).slice(0, 20));
  check("읽은 카드 표시", byClass("cm-card").filter(function (n) { return n.className.indexOf("is-read") >= 0; }).length === 1);

  /* --- 7. 상형 만화(山) — 그림→글자 3컷 --- */
  tap(byId("cmCard-shan"), "山 카드");
  var sp3 = byClass("cm-p3", first("cm-strip"))[0];
  check("상형 3컷: 그림 썸네일 → 山", byClass("cm-thumb", sp3).length === 1 && htmlOf(first("cm-thumb", sp3)).indexOf("<svg") === 0 && txt(sp3).indexOf("山") >= 0 && txt(sp3).indexOf("뫼 산") >= 0,
    byClass("cm-thumb", sp3).length);
  check("상형은 부품 공식 없음", byClass("cm-part", sp3).length === 1);
  check("상형 퀴즈 2문항은 그림 보고 한자 고르기", (function () {
    var qs = app.buildComicQuiz(C.byChar["山"]);
    return qs[1].type === "picto" && qs[1].art.indexOf("<svg") === 0 && qs[1].options.filter(function (o) { return o.correct; })[0].text === "山";
  })());
  app.startComicQuiz("shan");
  check("산 만화 퀴즈 1문항", app.__ui.view === "comicquiz" && txt(first("quiz-char")) === "山");
  pickOption(true);
  tap(findBtn("다음 문제"), "다음");
  check("산 만화 퀴즈 2문항 그림", !!first("cmq-art") && htmlOf(first("cmq-art")).indexOf("<svg") === 0 && txt(first("quiz-q")).indexOf("이 그림을 본떠 만든 한자는?") >= 0);
  tap(byId("cmqBack"), "만화로 돌아가기");

  /* --- 8. 56편 전수 --- */
  var bad2 = [], qbad = [];
  list.forEach(function (c) {
    app.openComic(c.id);
    var strip = first("cm-strip");
    var bs = byClass("cm-bubble", strip);
    if (byClass("cm-panel", strip).length !== 4 || bs.length !== 4 || bs.some(function (b) { return !txt(b); }) ||
      byClass("cm-word", strip).length !== 3 || txt(strip).indexOf(c.ch) < 0 || txt(strip).indexOf(c.origin) < 0) bad2.push(c.id);
    var qs = app.buildComicQuiz(c);
    if (qs.length !== 3) qbad.push(c.id + ":n");
    qs.forEach(function (q, qi) {
      var okOpts = q.options.length === 4 && q.options.filter(function (o) { return o.correct; }).length === 1 && q.reveal && q.tag;
      var texts = q.options.map(function (o) { return o.text; });
      var uniq = texts.filter(function (t, i) { return texts.indexOf(t) === i; }).length === 4;
      if (!okOpts || !uniq) qbad.push(c.id + ":q" + (qi + 1));
    });
    var q2 = qs[1];
    var correctChar = q2.options.filter(function (o) { return o.correct; })[0].text;
    if (correctChar !== c.ch) qbad.push(c.id + ":q2ans");
    var q3 = qs[2];
    var cw = q3.options.filter(function (o) { return o.correct; })[0].text;
    var cwObj = c.words.filter(function (w) { return w.w === cw; })[0];
    if (!cwObj || cwObj.h.indexOf(c.ch) < 0) qbad.push(c.id + ":q3ans");
    q3.options.forEach(function (o) {
      if (!o.correct) {
        if (o.text === cw) qbad.push(c.id + ":q3dup");
        // 오답 낱말은 이 한자가 들어가면 안 됩니다.
        var found = null;
        list.forEach(function (x) { x.words.forEach(function (w) { if (w.w === o.text) found = w; }); });
        if (found && found.h.indexOf(c.ch) >= 0) qbad.push(c.id + ":q3wronghaschar:" + o.text);
      }
    });
    app.__ui.view = "comicsheet"; app.__ui.comic = c.id; app.render();
    var pp = byId("cmPaper");
    if (byClass("cm-panel", pp).length !== 4 || byClass("cm-ws-q", pp).length !== 3 || byClass("ws-cell", pp).length !== 6 ||
      txt(pp).indexOf(c.title) < 0 || !first("cm-ws-key", pp) || byClass("cm-blank-box", pp).length !== (c.parts.length ? c.parts.length + 1 : 0)) bad2.push(c.id + ":sheet");
  });
  check("56편 전수 화면(4컷·말풍선·단어·원리)", bad2.length === 0, bad2.slice(0, 6).join(","));
  check("56편 전수 퀴즈(3문항·4보기·정답 1개·오답 안 겹침)", qbad.length === 0, qbad.slice(0, 6).join(","));

  /* --- 9. 저장 · 옛 기록 호환 --- */
  app.openComic("xiu");
  app.save();
  var raw = JSON.parse(g.localStorage.getItem(D.storageKey));
  check("저장: 읽은 만화", !!raw.comics && !!raw.comics.read.xiu && !!raw.comics.read.shan, JSON.stringify(raw.comics.read).slice(0, 40));
  check("저장: 퀴즈 기록", raw.comics.quiz.xiu && raw.comics.quiz.xiu.best === 100 && raw.comics.quiz.xu === undefined && Object.keys(raw.comics.quiz).length >= 1, JSON.stringify(raw.comics.quiz.xiu));
  check("저장: 전체 56편 읽음", Object.keys(raw.comics.read).length === 56, Object.keys(raw.comics.read).length);
  check("서비스 워커 등록", !!(g.__sw && g.__sw.length === 1 && g.__sw[0].u === "./sw.js"));

  var failed = out.filter(function (r) { return !r.ok; });
  return JSON.stringify({ total: out.length, failed: failed.length, results: out });
})(typeof window !== "undefined" ? window : globalThis)
"""


def main():
    files = [SHIM,
             os.path.join(HERE, "hanja", "js", "data.js"),
             os.path.join(HERE, "hanja", "js", "grades.js"),
             os.path.join(HERE, "hanja", "js", "strokes.js"),
             os.path.join(HERE, "hanja", "js", "comics.js"),
             os.path.join(HERE, "hanja", "js", "comics-data.js")]
    ctx = quickjs.Context()
    for path in files:
        with open(path, encoding="utf-8") as f:
            try:
                ctx.eval(f.read())
            except Exception as e:  # noqa: BLE001
                print("EVAL FAIL:", os.path.basename(path), e)
                return 1
    ctx.eval(STUB)
    with open(os.path.join(HERE, "hanja", "js", "app.js"), encoding="utf-8") as f:
        try:
            ctx.eval(f.read())
        except Exception as e:  # noqa: BLE001
            print("EVAL FAIL: app.js", e)
            return 1
    try:
        result = json.loads(ctx.eval(TESTS))
    except Exception as e:  # noqa: BLE001
        print("TEST FAIL:", e)
        return 1
    for r in result["results"]:
        mark = "PASS" if r["ok"] else "FAIL"
        print(f"[hanja-comics] [{mark}] {r['name']}" + (f"  ({r['extra']})" if r["extra"] else ""))
    print(f"[hanja-comics] {result['total'] - result['failed']}/{result['total']} passed")
    return 0 if result["failed"] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
