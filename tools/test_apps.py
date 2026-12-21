#!/usr/bin/env python3
"""킹링고 입문 · 킹한자 자체 점검 — quickjs에서 화면과 흐름을 실제로 눌러 봅니다."""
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
  g.location = { protocol: "https:", href: "https://example.test/app/" };
})(typeof window !== "undefined" ? window : globalThis);
"""

SEED = r"""
(function (g) {
  // 예전 버전이 저장해 둔 모양(회차·도구 설정이 없는 상태)을 넣어 두고, 새 버전이
  // 기존 기록을 지키면서 새 설정을 더하는지 확인합니다.
  var key = g.APP_DATA.storageKey;
  g.localStorage.setItem(key, JSON.stringify({
    version: 1,
    lang: g.APP_DATA.courses[0].code,
    grade: "basic",
    unit: 1,
    xp: 42,
    daily: {},
    streak: { count: 3, best: 5, last: null },
    progress: {},
    mastered: { "keep-me": true },
    prefs: { sound: true, slow: false, guide: true, gridMode: "ta", pen: { width: 9, color: "#1f2937" }, letter: 2, char: 1, tone: -1 }
  }));
})(typeof window !== "undefined" ? window : globalThis)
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
  function txt(n) { return n ? n.textContent : ""; }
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
  var app = g.KingApp;
  var store = app.get();

  /* --- 0. 예전 저장 데이터 보존 --- */
  check("예전 저장 XP 보존", store.xp === 42, store.xp);
  check("예전 저장 mastered 보존", !!store.mastered["keep-me"]);
  check("예전 글자 위치 보존", store.prefs.letter === 2 && store.prefs.char === 1,
    store.prefs.letter + "," + store.prefs.char);
  check("새 설정 기본값(회차·도구·순서번호)",
    !!store.prefs.rounds && typeof store.prefs.rounds === "object" &&
    store.prefs.pen.tool === "pen" && store.prefs.orderNums === true,
    JSON.stringify({ r: typeof store.prefs.rounds, t: store.prefs.pen.tool, n: store.prefs.orderNums }));

  /* --- 1. 데이터 --- */
  var units = 0, items = 0;
  var idsSeen = {}, dup = 0, bad = [];
  D.courses.forEach(function (c) {
    check("단원 14개 (" + c.code + ")", c.units.length === 14, c.units.length);
    c.units.forEach(function (u, i) {
      units += 1;
      if (u.no !== i + 1) bad.push(u.id + ":no");
      if (u.id.indexOf(c.code + "-") !== 0) bad.push(u.id + ":prefix");
      if (u.items.length !== 5) bad.push(u.id + ":count");
      u.items.forEach(function (it) {
        items += 1;
        if (idsSeen[it.id]) dup += 1;
        idsSeen[it.id] = true;
        if (!it.text || !it.read || !it.ko || !it.tip) bad.push(it.id + ":field");
        if (D.mode === "hanja") {
          if (!it.hun || !it.eum || !it.radical || !it.strokes || !(it.ex || []).length) bad.push(it.id + ":hanja");
        } else {
          if (!(it.w === undefined || (it.w || []).join("") === it.text)) bad.push(it.id + ":w");
        }
      });
    });
  });
  check("항목 합계", items === D.courses.length * 70, items);
  check("중복 ID 없음", dup === 0, dup);
  check("필수 필드", bad.length === 0, bad.slice(0, 5).join(","));

  if (D.mode === "beginner") {
    var total = 0;
    Object.keys(D.writing).forEach(function (code) {
      var n = 0;
      D.writing[code].groups.forEach(function (gr) { n += gr.letters.length; });
      total += n;
      var want = code === "ru" ? 33 : code === "es" ? 27 : 29;
      check("문자 수 (" + code + ")", n === want, n);
      check("발음 규칙 (" + code + ")", (D.writing[code].rules || []).length >= 4, (D.writing[code].rules || []).length);
    });
    check("문자 합계 89", total === 89, total);
    check("베트남어 성조 규칙", D.writing.vi.rules[0].body.indexOf("sắc") >= 0);
  } else {
    var exOk = true;
    D.courses[0].units.forEach(function (u) {
      u.items.forEach(function (it) { if ((it.ex || []).length < 2) exOk = false; });
    });
    check("예시 낱말 2개 이상", exOk);
  }

  /* --- 1-1. 획순 자료 --- */
  var ORDER = g.STROKE_ORDER || {};
  var noOrder = [];
  function needOrder(ch) { if (ch && ch !== " " && ch !== "\u00a0" && !ORDER[ch]) noOrder.push(ch); }
  if (D.mode === "beginner") {
    Object.keys(D.writing).forEach(function (code) {
      D.writing[code].groups.forEach(function (gr) {
        gr.letters.forEach(function (l) { for (var i = 0; i < l.ch.length; i++) needOrder(l.ch[i]); });
      });
      (D.writing[code].tones || []).forEach(function (t) { for (var i = 0; i < t.ex.length; i++) needOrder(t.ex[i]); });
    });
  } else {
    D.courses.forEach(function (c) {
      c.units.forEach(function (u) {
        u.items.forEach(function (it) { for (var i = 0; i < it.text.length; i++) needOrder(it.text[i]); });
      });
    });
  }
  check("획순 자료 모든 글자", noOrder.length === 0, noOrder.slice(0, 8).join(""));
  check("획순 자료 좌표 범위", (function () {
    var ok = true;
    var keys = Object.keys(ORDER);
    if (!keys.length) return false;
    keys.forEach(function (k) {
      if (!ORDER[k].length) ok = false;
      ORDER[k].forEach(function (st) {
        if (st.length < 1) ok = false;
        st.forEach(function (p) {
          if (!(p[0] >= -5 && p[0] <= 105 && p[1] >= -5 && p[1] <= 105)) ok = false;
        });
      });
    });
    return ok;
  })(), Object.keys(ORDER).length + "자");
  if (D.mode === "hanja") {
    var badCount = [];
    D.courses[0].units.forEach(function (u) {
      u.items.forEach(function (it) {
        if (it.text.length === 1 && ORDER[it.text] && ORDER[it.text].length !== it.strokes) {
          badCount.push(it.text + ":" + ORDER[it.text].length + "≠" + it.strokes);
        }
      });
    });
    check("한자 획수 자료 일치", badCount.length === 0, badCount.join(","));
    // Make Me a Hanzi 좌표는 Y축이 위로 증가하므로 캔버스용으로 뒤집어 저장합니다.
    // 三은 1획이 맨 위, 3획이 맨 아래이므로 획 순서대로 y좌표가 커져야 합니다.
    check("획순 Y 방향(三: 1획 위→3획 아래)", (function () {
      var st = ORDER["三"];
      if (!st || st.length !== 3) return false;
      function avgY(stroke) {
        var sum = 0;
        for (var i = 0; i < stroke.length; i++) sum += stroke[i][1];
        return sum / stroke.length;
      }
      return avgY(st[0]) < avgY(st[1]) && avgY(st[1]) < avgY(st[2]);
    })(), (function () {
      var st = ORDER["三"] || [];
      return st.map(function (stroke) {
        var sum = 0;
        for (var i = 0; i < stroke.length; i++) sum += stroke[i][1];
        return Math.round(sum / (stroke.length || 1));
      }).join("<");
    })());
  }

  /* --- 2. 첫 화면 --- */
  check("브랜드", txt(ids.topbar).indexOf(D.name) >= 0, txt(ids.topbar).slice(0, 40));
  var TAB_OFF = D.mode === "hanja" ? 1 : 0; // 한자 앱은 「만화」 탭이 둘째 자리에 있음
  check("탭 수", byClass("tab", ids.tabbar).length === (D.mode === "hanja" ? 7 : 4), byClass("tab", ids.tabbar).length);
  var icons = byClass("ico");
  check("아이콘 렌더", icons.length > 0 && icons.some(function (n) { return (n.innerHTML || "").indexOf("<svg") >= 0; }), icons.length);
  check("단원 pill", byClass("pill").length === 14, byClass("pill").length);
  var cards = byClass("item-card");
  check("오늘 항목 5개", cards.length === 5, cards.length);
  check("첫 항목 내용", txt(cards[0]).indexOf(D.courses[0].units[0].items[0].text) >= 0);

  /* --- 3. 단원 완료 --- */
  var xpBefore = store.xp;
  tap(findBtn("다 봤어요"), "단원 완료");
  check("완료 XP +10", store.xp === xpBefore + 10, store.xp - xpBefore);
  check("완료 표시", byClass("pill").filter(function (p) { return p.className.indexOf("is-done") >= 0; }).length === 1);

  /* --- 4. 언어 전환 (입문) --- */
  if (D.courses.length > 1) {
    var segs = byClass("seg-btn", ids.topbar);
    check("언어 스위치 3개", segs.length === 3, segs.length);
    tap(segs[2], "세 번째 언어");
    check("언어 전환", store.lang === D.courses[2].code, store.lang);
    check("전환 후 단원 1", store.unit === 1, store.unit);
    check("전환 후 화면", txt(ids.main).indexOf(D.courses[2].units[0].items[0].text) >= 0);
  }

  /* --- 5. 읽기·쓰기 --- */
  var tabs = byClass("tab", ids.tabbar);
  tap(tabs[1 + TAB_OFF], "쓰기 탭");
  if (D.mode === "beginner") {
    var letters = byClass("letter");
    check("문자 버튼", letters.length >= 25, letters.length);
    var before = txt(first("focus-ch"));
    tap(letters[letters.length - 1], "마지막 문자");
    check("문자 선택 반영", txt(first("focus-ch")) !== before, txt(first("focus-ch")));
    var toneBtns = byClass("tone");
    if (D.writing[D.courses[2].code] && D.writing[D.courses[2].code].tones) {
      check("성조 버튼 6개", toneBtns.length === 6, toneBtns.length);
      tap(toneBtns[1], "성조 선택");
      check("성조 선택 반영", txt(first("focus-ch")) === "á", txt(first("focus-ch")));
      tap(byClass("tone")[1], "성조 해제");
    }
  } else {
    check("한자 칩 5개", byClass("char-chip").length === 5, byClass("char-chip").length);
    var chips = byClass("char-chip");
    tap(chips[2], "세 번째 한자");
    check("한자 선택 반영", txt(first("focus-ch")) === D.courses[0].units[0].items[2].text);
  }
  check("연습장 있음", byClass("pad-canvas").length === 1);
  check("연습장 도구", byClass("pad-tools").length === 1);

  /* --- 5-1. 쓰기 도구: 지우개·한 획 지우기·전체 지우기 --- */
  var padEl = first("pad");
  var pad = padEl && padEl.__pad;
  check("연습장 손잡이", !!pad);
  var canvas = first("pad-canvas");
  check("지우개 토글 버튼", !!findBtn("지우개"));
  check("한 획 지우기 버튼", !!findBtn("한 획 지우기"));
  check("전체 지우기 버튼", !!findBtn("전체 지우기"));
  check("지우개 기본값 펜", pad.tool() === "pen", pad.tool());

  function drawLine(x1, y1, x2, y2) {
    canvas.dispatch("pointerdown", { clientX: x1, clientY: y1 });
    canvas.dispatch("pointermove", { clientX: (x1 + x2) / 2, clientY: (y1 + y2) / 2 });
    canvas.dispatch("pointermove", { clientX: x2, clientY: y2 });
    canvas.dispatch("pointerup", { clientX: x2, clientY: y2 });
  }
  drawLine(40, 40, 160, 40);
  drawLine(40, 200, 160, 200);
  check("획 2개 그리기", pad.count() === 2, pad.count());
  var rawAfterDraw = JSON.parse(g.localStorage.getItem(D.storageKey) || "{}");
  check("그린 획 저장", !!rawAfterDraw.prefs && !!rawAfterDraw.prefs.rounds, "ok");

  tap(findBtn("지우개"), "지우개");
  check("지우개 모드 전환", pad.tool() === "eraser", pad.tool());
  canvas.dispatch("pointerdown", { clientX: 100, clientY: 40 });
  canvas.dispatch("pointermove", { clientX: 104, clientY: 41 });
  canvas.dispatch("pointerup", { clientX: 104, clientY: 41 });
  check("지우개가 닿은 획만 삭제", pad.count() === 1, pad.count());
  tap(findBtn("펜"), "펜");
  check("펜 모드 복귀", pad.tool() === "pen", pad.tool());
  check("지우개 모드 저장", JSON.parse(g.localStorage.getItem(D.storageKey)).prefs.pen.tool === "pen");

  drawLine(40, 120, 160, 120);
  check("다시 그리기", pad.count() === 2, pad.count());
  tap(findBtn("한 획 지우기"), "한 획 지우기");
  check("한 획 지우기", pad.count() === 1, pad.count());
  tap(findBtn("전체 지우기"), "전체 지우기");
  check("전체 지우기", pad.count() === 0, pad.count());

  /* --- 5-2. 5회 반복 쓰기 --- */
  check("회차 칸 5개", byClass("rdot").length === 5, byClass("rdot").length);
  check("회차 배지 1/5", txt(first("round-badge")) === "1 / 5회", txt(first("round-badge")));
  check("다음 회차 버튼", !!findBtn("다음 회차 (1/5 완료)"));
  var xpBeforeRound = store.xp;
  tap(findBtn("다음 회차 (1/5 완료)"), "빈 연습장으로 다음 회차");
  check("빈 연습장은 넘어가지 않음", pad.round() === 0, pad.round());
  check("빈 연습장 안내", txt(first("pad-hint")).indexOf("먼저") === 0, txt(first("pad-hint")));

  drawLine(60, 60, 140, 140);
  tap(findBtn("다음 회차 (1/5 완료)"), "1회차 완료");
  check("1회차 저장", pad.round() === 1, pad.round());
  check("회차 후 연습장 비움", pad.count() === 0, pad.count());
  check("회차 배지 2/5", txt(first("round-badge")) === "2 / 5회", txt(first("round-badge")));
  check("회차 점 1개 채움", byClass("rdot").filter(function (d) { return d.className.indexOf("is-done") >= 0; }).length === 1);
  check("2회차 버튼", !!findBtn("다음 회차 (2/5 완료)"));
  var savedRound = JSON.parse(g.localStorage.getItem(D.storageKey)).prefs.rounds[pad.glyph()];
  check("회차 저장값", savedRound && savedRound.n === 1, JSON.stringify(savedRound));

  var guard2 = 0;
  while (pad.round() < 4 && guard2 < 10) {
    guard2 += 1;
    drawLine(60, 60, 140, 140);
    var label = pad.round() === 4 ? "5회 완료!" : "다음 회차 (" + (pad.round() + 1) + "/5 완료)";
    tap(findBtn(label), label);
  }
  check("4회차까지 진행", pad.round() === 4, pad.round());
  check("5회차 버튼 이름", !!findBtn("5회 완료!"), txt(first("round-next")));
  drawLine(60, 60, 140, 140);
  tap(findBtn("5회 완료!"), "5회 완료");
  check("5회 완료", pad.round() === 5, pad.round());
  check("5/5 배지", txt(first("round-badge")) === "5 / 5회", txt(first("round-badge")));
  check("완료 표시", txt(first("round-next")).indexOf("5회 완료") === 0, txt(first("round-next")));
  check("완료 XP +5", store.xp === xpBeforeRound + 5, store.xp - xpBeforeRound);
  check("완료 뱃지 점 5개", byClass("rdot").filter(function (d) { return d.className.indexOf("is-done") >= 0; }).length === 5);
  check("다음 글자 버튼", !!findBtn("다음 글자") || !!findBtn("다음 한자"));

  tap(findBtn("다시 1/5부터"), "다시 1/5부터");
  check("다시 1회차", pad.round() === 0, pad.round());
  check("다시 1/5 배지", txt(first("round-badge")) === "1 / 5회", txt(first("round-badge")));

  /* --- 5-3. 획순 보기·순서 번호 --- */
  check("획순 자료 있음", pad.order() > 0, pad.order());
  check("쓰기 순서 보기 버튼", !!findBtn("쓰기 순서 보기"));
  check("순서 번호 기본 켜짐", pad.numbers() === true);
  tap(findBtn("쓰기 순서 보기"), "쓰기 순서 보기");
  var anim = pad.anim();
  check("획순 재생 시작", !!anim && anim.active === true && anim.total > 0, JSON.stringify(anim));
  var stepped = pad.advance(1);
  check("획순 재생 진행", !!stepped && stepped.elapsed === 1, JSON.stringify(stepped));
  var gone = pad.advance(999999);
  check("획순 재생 끝", !!gone && gone.done === true && gone.active === false, JSON.stringify(gone));
  check("획순 다시 보기 이름", !!findBtn("다시 보기"), txt(first("order-row")));
  tap(findBtn("다시 보기"), "다시 보기");
  check("획순 다시 재생", pad.anim().active === true);
  pad.advance(999999);
  tap(findBtn("순서 번호"), "순서 번호 끄기");
  check("순서 번호 끔", pad.numbers() === false);
  tap(findBtn("순서 번호"), "순서 번호 켜기");
  check("순서 번호 켬", pad.numbers() === true);
  check("필순 팁", txt(ids.main).indexOf("필순") >= 0);
  check("획 수 표시", txt(first("order-count")) === pad.order() + "획", txt(first("order-count")));

  /* --- 5-4. A4 쓰기 연습장 --- */
  check("쓰기 연습장 입구", !!findBtn("쓰기 연습장 뽑기"));
  tap(findBtn("쓰기 연습장 뽑기"), "쓰기 연습장");
  check("쓰기 연습장 화면", app.__ui.view === "sheet", app.__ui.view);
  check("화면 표식", g.document.body.getAttribute("data-screen") === "sheet", g.document.body.getAttribute("data-screen"));
  var wsBlocks = byClass("ws-item");
  var wsExpect = D.mode === "hanja" ? 5 : D.writing[store.lang].groups[0].letters.length;
  check("연습 칸 블록", wsBlocks.length === wsExpect, wsBlocks.length + "/" + wsExpect);
  check("블록마다 본보기+5칸", byClass("ws-cell").length === wsBlocks.length * 6, byClass("ws-cell").length);
  check("본보기 칸", byClass("ws-cell").filter(function (c) {
    return c.className.indexOf("is-model") >= 0;
  }).length === wsBlocks.length);
  check("쓰기 연습장 인쇄 버튼", !!findBtn("인쇄 / PDF 저장"));
  check("연습장 제목", txt(first("ws-title-main")).length > 0, txt(first("ws-title-main")));
  check("이름·날짜 칸", byClass("ws-blank").length >= 2, byClass("ws-blank").length);
  var wsSel = first("ws-select");
  check("연습 범위 고르기", !!wsSel);
  if (wsSel) {
    if (D.mode === "hanja") {
      wsSel.value = "gall";
      wsSel.dispatch("change");
      check("전체 한자 연습장", byClass("ws-item").length === 70, byClass("ws-item").length);
      check("전체 제목", txt(first("ws-title-main")).indexOf("전체") >= 0, txt(first("ws-title-main")));
    } else {
      wsSel.value = "u1";
      wsSel.dispatch("change");
      check("단원 낱말 연습장", byClass("ws-item").length === 5, byClass("ws-item").length);
      check("낱말 본보기", txt(first("ws-glyph")).length > 0, txt(first("ws-glyph")));
      wsSel.value = "g0";
      wsSel.dispatch("change");
      check("글자 세트 복귀", byClass("ws-item").length === wsExpect, byClass("ws-item").length);
    }
  }
  tap(findBtn("따라 쓰기"), "연습장 닫기");
  check("따라 쓰기로 복귀", app.__ui.view === "" && app.__ui.tab === "write",
    app.__ui.view + "/" + app.__ui.tab);
  check("화면 표식 복귀", g.document.body.getAttribute("data-screen") === "tab",
    g.document.body.getAttribute("data-screen"));

  /* --- 6. 카드 --- */
  var tabs2 = byClass("tab", ids.tabbar);
  tap(tabs2[2 + TAB_OFF], "카드 탭");
  check("카드 있음", byClass("flash").length === 1);
  var flash = first("flash");
  tap(flash, "카드 뒤집기");
  check("카드 뒤집힘", first("flash").classList.contains("is-flipped"));
  var masteredBefore = Object.keys(store.mastered).length;
  tap(findBtn("외웠어요"), "외웠어요");
  check("외운 항목 저장", Object.keys(store.mastered).length === masteredBefore + 1);
  check("카드 다음으로", txt(first("day-goal")).indexOf("2 / 5") === 0, txt(first("day-goal")));

  /* --- 7. 퀴즈 --- */
  var tabs3 = byClass("tab", ids.tabbar);
  tap(tabs3[3 + TAB_OFF], "퀴즈 탭");
  check("퀴즈 옵션 4개", byClass("option").length === 4, byClass("option").length);
  var guard = 0;
  while (app.__ui.quiz && !app.__ui.quiz.done && guard < 20) {
    guard += 1;
    var q = app.__ui.quiz;
    var cur = q.qs[q.idx];
    if (!cur.answered) {
      var want = cur.options.filter(function (o) { return o.correct; })[0].text;
      var btn = byClass("option").filter(function (o) { return o.textContent.indexOf(want) >= 0; })[0];
      tap(btn, "정답 고르기");
      check("퀴즈 정답 표시", byClass("option").some(function (o) { return o.className.indexOf("is-correct") >= 0; }));
      tap(findBtn("다음 문제") || findBtn("결과 보기"), "다음 문제");
    } else {
      tap(findBtn("다음 문제") || findBtn("결과 보기"), "다음 문제");
    }
  }
  check("퀴즈 종료", app.__ui.quiz && app.__ui.quiz.done);
  check("퀴즈 만점", app.__ui.quiz && app.__ui.quiz.correct === 5, app.__ui.quiz && app.__ui.quiz.correct);
  check("결과 화면", txt(ids.main).indexOf("100%") >= 0, txt(ids.main).slice(0, 40));

  /* --- 8. 저장 --- */
  check("서비스 워커 등록", !!(g.__sw && g.__sw.length === 1 && g.__sw[0].u === "./sw.js"), JSON.stringify(g.__sw || []));
  var raw = g.localStorage.getItem(D.storageKey);
  check("저장 키 분리", !!raw, D.storageKey);
  var parsed = raw ? JSON.parse(raw) : {};
  check("저장된 XP", parsed.xp > 0, parsed.xp);
  check("깨진 저장 복구", (function () {
    g.localStorage.setItem(D.storageKey, "{broken");
    var ok = true;
    try { g.KingApp.get(); } catch (e) { ok = false; }
    return ok;
  })());

  var failed = out.filter(function (r) { return !r.ok; });
  return JSON.stringify({ total: out.length, failed: failed.length, results: out });
})(typeof window !== "undefined" ? window : globalThis)
"""


def run(folder):
    files = [SHIM,
             os.path.join(HERE, folder, "js", "data.js"),
             os.path.join(HERE, folder, "js", "strokes.js")]
    ctx = quickjs.Context()
    for path in files:
        with open(path, encoding="utf-8") as f:
            try:
                ctx.eval(f.read())
            except Exception as e:  # noqa: BLE001
                print("EVAL FAIL:", folder, os.path.basename(path), e)
                return 1
    ctx.eval(STUB)
    ctx.eval(SEED)
    with open(os.path.join(HERE, folder, "js", "app.js"), encoding="utf-8") as f:
        try:
            ctx.eval(f.read())
        except Exception as e:  # noqa: BLE001
            print("EVAL FAIL:", folder, "app.js", e)
            return 1
    try:
        result = json.loads(ctx.eval(TESTS))
    except Exception as e:  # noqa: BLE001
        print("TEST FAIL:", folder, e)
        return 1
    for r in result["results"]:
        mark = "PASS" if r["ok"] else "FAIL"
        print(f"[{folder}] [{mark}] {r['name']}" + (f"  ({r['extra']})" if r["extra"] else ""))
    print(f"[{folder}] {result['total'] - result['failed']}/{result['total']} passed\n")
    return 0 if result["failed"] == 0 else 1


def main():
    code = 0
    for folder in ("beginner", "hanja"):
        code |= run(folder)
    return code


if __name__ == "__main__":
    sys.exit(main())
