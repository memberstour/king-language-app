#!/usr/bin/env python3
"""킹한자 급수 확장(한국어문회 7급~3급) 점검 — quickjs에서 실제 화면과 흐름을 눌러 봅니다."""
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
  function rerender() { app.render(); }

  var D = g.APP_DATA;
  var G = g.HANJA_GRADES;
  var app = g.KingApp;
  var store = app.get();
  var ORDER = g.STROKE_ORDER || {};

  /* --- 1. 급수별 자료 무결성 --- */
  check("기본 급수 7급", store.grade === "g7", store.grade);
  var want = { g7: 150, g6: 300, g5: 500, g4: 1000, g3: 1817 };
  G.grades.forEach(function (gr) {
    check("급수 누적 " + gr.name, gr.total === want[gr.code], gr.total);
    check("급수 단원 " + gr.name, gr.unitsAll.length === Math.ceil(gr.total / 10), gr.unitsAll.length);
  });
  check("배정한자 1,817자", G.chars.length === 1817, G.chars.length);
  var seen = {}, dup = [], bad = [], noEx = [], one = [], radicalMissing = [];
  var ex2 = 0;
  G.chars.forEach(function (c) {
    if (seen[c.text]) dup.push(c.text);
    seen[c.text] = 1;
    if (!c.hun || !c.eum || !c.radical || !c.level) bad.push(c.text + ":field");
    if (!(c.strokes >= 1 && c.strokes <= 64)) bad.push(c.text + ":strokes" + c.strokes);
    if (!G.radicalNames[c.radical]) radicalMissing.push(c.radical);
    (c.alts || []).forEach(function (a) { if (!a.e || !a.h) bad.push(c.text + ":alt"); });
    (c.exj || []).forEach(function (w) { if (!w.h || !w.j) bad.push(c.text + ":ex"); });
    if ((c.exj || []).length >= 2) ex2 += 1;
    if ((c.exj || []).length === 0) noEx.push(c.text);
    if ((c.exj || []).length === 1) one.push(c.text);
  });
  check("한자 중복 없음", dup.length === 0, dup.slice(0, 5).join(""));
  check("필수 항목", bad.length === 0, bad.slice(0, 6).join(","));
  check("부수 이름 모두 있음", radicalMissing.length === 0, radicalMissing.join(""));
  check("대표 어휘 2개 이상 95%", ex2 / G.chars.length >= 0.95, Math.round((ex2 / G.chars.length) * 100) + "%");
  // 豈·孰·予는 사전에 낱말이 거의 없는 허사(어조사)라 대표 어휘 없이 훈·음으로 익힙니다.
  var ALLOW_NO_EX = "豈孰予";
  check("대표 어휘 0개 허용 3자", noEx.every(function (ch) { return ALLOW_NO_EX.indexOf(ch) >= 0; }), noEx.join(""));
  function sample(ch, hun, eum, radical, strokes, level) {
    var c = G.byChar[ch];
    return c && c.hun === hun && c.eum === eum && c.radical === radical &&
      c.strokes === strokes && c.level === level;
  }
  check("표본 家", sample("家", "집", "가", "宀", 10, "7급Ⅱ"), JSON.stringify(G.byChar["家"] && [G.byChar["家"].hun, G.byChar["家"].radical, G.byChar["家"].strokes]));
  check("표본 學", sample("學", "배울", "학", "子", 16, "8급"));
  check("표본 讀", sample("讀", "읽을", "독", "言", 22, "6급Ⅱ"));
  check("표본 國", sample("國", "나라", "국", "囗", 11, "8급"));
  check("표본 韓", sample("韓", "한국", "한", "韋", 17, "8급"));
  check("겸용 훈음", (G.byChar["讀"].alts || []).some(function (a) { return a.e === "두" && a.h === "구절"; }),
    JSON.stringify(G.byChar["讀"].alts));

  /* --- 2. 획순 자료 --- */
  var have = 0, mismatch = 0, badPt = 0;
  G.chars.forEach(function (c) {
    var st = ORDER[c.text];
    if (!st) return;
    have += 1;
    if (st.length !== c.strokes) mismatch += 1;
    st.forEach(function (stroke) {
      stroke.forEach(function (p) {
        if (!(p[0] >= -5 && p[0] <= 105 && p[1] >= -5 && p[1] <= 105)) badPt += 1;
      });
    });
  });
  check("획순 자료 99% 이상", have / G.chars.length >= 0.99, have + "/" + G.chars.length);
  check("획순 좌표 범위", badPt === 0, badPt);
  check("획순 수 일치 85% 이상", 1 - mismatch / have >= 0.85, mismatch + "/" + have);
  check("획순 三 위→아래", (function () {
    var st = ORDER["三"];
    if (!st || st.length !== 3) return false;
    function avg(s) { var t = 0; for (var i = 0; i < s.length; i++) t += s[i][1]; return t / s.length; }
    return avg(st[0]) < avg(st[1]) && avg(st[1]) < avg(st[2]);
  })());

  /* --- 3. 급수 선택과 단원 --- */
  check("7급 단원 15개", app.units().length === 15, app.units().length);
  check("7급 누적 150자", app.allItems().length === 150, app.allItems().length);
  check("7급 단원 10자", app.unit().items.length === 10, app.unit().items.length);
  check("급수 버튼 6개", byClass("seg-grade", ids.topbar)[0] && byClass("seg-grade", ids.topbar)[0].children.length === 6,
    byClass("seg-grade", ids.topbar)[0] && byClass("seg-grade", ids.topbar)[0].children.length);
  var toggle = byClass("seg-mini", ids.topbar)[0];
  check("신습·전체 전환", !!toggle && toggle.children.length === 2, toggle && toggle.children.length);
  tap(toggle && toggle.children[1], "신습만");
  check("신습 전환 저장", store.newOnly === true, store.newOnly);
  check("7급 신습 100자", app.allItems().length === 100, app.allItems().length);
  check("7급 신습 10단원", app.units().length === 10, app.units().length);
  rerender();
  tap(byClass("seg-mini", ids.topbar)[0] && byClass("seg-mini", ids.topbar)[0].children[0], "전체 누적");
  check("전체 복귀 150자", app.allItems().length === 150, app.allItems().length);

  // 3급으로 전환
  var g3btn = byClass("seg-grade", ids.topbar)[0].children.filter(function (b) { return txt(b) === "3급"; })[0];
  tap(g3btn, "3급");
  check("3급 전환", store.grade === "g3", store.grade);
  check("3급 1,817자", app.allItems().length === 1817, app.allItems().length);
  check("3급 182단원", app.units().length === 182, app.units().length);
  check("3급 첫 단원 10자", app.unit().items.length === 10, app.unit().items.length);
  check("3급 화면 제목", txt(ids.main).indexOf("3급") >= 0, txt(ids.main).slice(0, 40));
  var jump = first("unit-jump");
  check("3급 단원 찾기", !!jump && jump.children.length === 182, jump && jump.children.length);
  if (jump) {
    jump.value = "120";
    jump.dispatch("change");
    check("단원 120 이동", store.unit === 120 && app.unit().no === 120, store.unit);
    check("이동한 단원 카드", byClass("item-card").length === 10, byClass("item-card").length);
  }
  // 7급으로 복귀
  var g7btn = byClass("seg-grade", ids.topbar)[0].children.filter(function (b) { return txt(b) === "7급"; })[0];
  tap(g7btn, "7급");
  check("7급 복귀", store.grade === "g7" && store.unit === 1, store.grade + "/" + store.unit);
  check("단원 pill 15개", byClass("pill").length === 15, byClass("pill").length);
  check("오늘 카드 10개", byClass("item-card").length === 10, byClass("item-card").length);
  check("급수 표시", txt(ids.topbar).indexOf("7급") >= 0, txt(ids.topbar).slice(0, 60));

  /* --- 4. 단원 학습·퀴즈 --- */
  var xp0 = store.xp;
  tap(findBtn("다 봤어요"), "단원 완료");
  check("단원 완료 XP +10", store.xp === xp0 + 10, store.xp - xp0);
  tap(byClass("tab", ids.tabbar)[4], "퀴즈 탭");
  var guard = 0;
  var wrongOnce = false;
  while (app.__ui.quiz && !app.__ui.quiz.done && guard < 80) {
    guard += 1;
    var q = app.__ui.quiz;
    var cur = q.qs[q.idx];
    if (cur.answered) { tap(findBtn("다음 문제") || findBtn("결과 보기"), "다음"); continue; }
    var opts = byClass("option");
    var correctOpt = cur.options.filter(function (o) { return o.correct; })[0];
    var btn = opts.filter(function (o) { return txt(o) === correctOpt.text; })[0];
    tap(btn, "정답");
  }
  check("퀴즈 종료", app.__ui.quiz && app.__ui.quiz.done);
  check("퀴즈 만점", app.__ui.quiz && app.__ui.quiz.correct === 10, app.__ui.quiz && app.__ui.quiz.correct);
  check("퀴즈가 복습 기록에 쌓임", Object.keys(store.srs).length >= 10, Object.keys(store.srs).length);
  var srsFirst = store.srs[app.unit().items[0].text];
  check("맞힌 한자 다음 복습일", srsFirst && srsFirst.box >= 1 && srsFirst.due > "2026-01-01", JSON.stringify(srsFirst));

  /* --- 5. 실전 모의고사 --- */
  tap(byClass("tab", ids.tabbar)[5], "시험 탭");
  check("모의고사 소개", txt(ids.main).indexOf("실전 모의고사") >= 0, txt(ids.main).slice(0, 30));
  check("합격 기준 안내", txt(ids.main).indexOf("70%") >= 0);
  tap(findBtn("모의고사 시작"), "모의고사 시작");
  var ex = app.__ui.exam;
  check("모의고사 25문항", ex && ex.total === 25, ex && ex.total);
  var types = {};
  (ex ? ex.qs : []).forEach(function (x) { types[x.type] = (types[x.type] || 0) + 1; });
  check("문제 유형 8가지", Object.keys(types).length === 8, JSON.stringify(types));
  check("독음 문제 있음", types.reading >= 4, types.reading);
  check("반의어 문제 있음", types.anton >= 1, types.anton);
  check("직접 쓰기 문제 있음", types.write === 1, types.write);
  var guard2 = 0;
  while (app.__ui.exam && !app.__ui.exam.done && guard2 < 80) {
    guard2 += 1;
    var e = app.__ui.exam;
    var q2 = e.qs[e.idx];
    if (q2.type === "write") {
      if (!q2.reveal) { tap(findBtn("정답 보기"), "정답 보기"); }
      else { tap(findBtn("맞았어요"), "직접 쓰기 맞음"); }
    } else {
      var okText = q2.options.filter(function (o) { return o.correct; })[0].text;
      var ob = byClass("option").filter(function (o) { return txt(o) === okText; })[0];
      tap(ob, "모의고사 정답");
    }
  }
  check("모의고사 종료", app.__ui.exam && app.__ui.exam.done);
  check("모의고사 100%", txt(ids.main).indexOf("100%") >= 0, txt(ids.main).slice(0, 60));
  check("합격 표시", txt(ids.main).indexOf("합격") >= 0, txt(ids.main).slice(0, 40));
  var rec = store.exam["g7"];
  check("시험 기록 저장", rec && rec.best === 100 && rec.last === 100 && rec.total === 25, JSON.stringify(rec));

  /* --- 6. 오답 → 오답노트·복습 --- */
  tap(findBtn("새 모의고사"), "새 모의고사");
  ex = app.__ui.exam;
  var wrongCh = null;
  var guard3 = 0;
  while (app.__ui.exam && !app.__ui.exam.done && guard3 < 40 && !wrongCh) {
    guard3 += 1;
    ex = app.__ui.exam;
    var q3 = ex.qs[ex.idx];
    if (!q3.item) {
      var okTxt = q3.options.filter(function (o) { return o.correct; })[0].text;
      tap(byClass("option").filter(function (o) { return txt(o) === okTxt; })[0], "독음 정답");
      continue;
    }
    wrongCh = q3.item.text;
    if (q3.type === "write") {
      tap(findBtn("정답 보기"), "정답 보기");
      tap(findBtn("틀렸어요"), "직접 쓰기 틀림");
    } else {
      var wrongText = q3.options.filter(function (o) { return !o.correct; })[0].text;
      tap(byClass("option").filter(function (o) { return txt(o) === wrongText; })[0], "틀린 답");
    }
  }
  check("오답 기록", !!wrongCh && !!store.srs[wrongCh] && store.srs[wrongCh].wrong >= 1, wrongCh + " " + JSON.stringify(wrongCh && store.srs[wrongCh]));
  check("오답은 내일 복습", !!wrongCh && store.srs[wrongCh].box === 0 && store.srs[wrongCh].due !== null, JSON.stringify(wrongCh && store.srs[wrongCh]));
  app.__ui.exam = null;
  tap(byClass("tab", ids.tabbar)[6], "복습 탭");
  check("오답노트 표시", txt(ids.main).indexOf("오답노트") >= 0, txt(ids.main).slice(0, 40));
  check("오답 한자 줄", byClass("wrong-row").length >= 1, byClass("wrong-row").length);
  check("오답 집중 버튼", !!findBtn("오답만 집중 복습") || !!findBtn("오늘 복습 시작"), txt(ids.main).slice(0, 60));

  /* --- 7. 복습 세션 --- */
  var wrongCh2 = app.wrongChars()[0];
  tap(findBtn("오답만 집중 복습") || findBtn("오답 다시 보기"), "오답 복습 시작");
  check("복습 카드", !!first("review-card"), !!first("review-card"));
  check("복습 카드 글자", txt(first("review-char")) === wrongCh2, txt(first("review-char")));
  tap(findBtn("훈·음 보기"), "훈·음 보기");
  check("복습 정답 공개", txt(ids.main).indexOf("훈과 음을 확인") >= 0 || !!findBtn("맞았어요"), txt(ids.main).slice(0, 30));
  tap(findBtn("맞았어요"), "복습 맞음");
  check("복습 후 복습일 늘어남", store.srs[wrongCh2].box === 1 && store.srs[wrongCh2].right >= 1, JSON.stringify(store.srs[wrongCh2]));

  /* --- 8. A4 쓰기 연습장·모의시험지 --- */
  app.openWriteSheet();
  check("쓰기 연습장 화면", app.__ui.view === "sheet", app.__ui.view);
  check("단원 연습장 10칸", byClass("ws-item").length === 10, byClass("ws-item").length);
  var sel = first("ws-select");
  sel.value = "gall";
  sel.dispatch("change");
  check("급수 전체 14칸", byClass("ws-item").length === 14, byClass("ws-item").length);
  check("급수 전체 제목", txt(first("ws-title-main")).indexOf("7급") >= 0 && txt(first("ws-title-main")).indexOf("150자") >= 0, txt(first("ws-title-main")));
  var pageSel = first("ws-select", first("ws-options"));
  var selects = byClass("ws-select");
  check("장 고르기", selects.length === 2 && selects[1].children.length === 11, selects.length);
  if (selects.length === 2) {
    selects[1].value = "10";
    selects[1].dispatch("change");
    check("마지막 장 10칸", byClass("ws-item").length === 10, byClass("ws-item").length);
    check("장 표시", txt(first("ws-title-main")).indexOf("11/11장") >= 0, txt(first("ws-title-main")));
  }
  check("인쇄 버튼", !!findBtn("인쇄 / PDF 저장"));

  app.__ui.view = "";
  app.__ui.tab = "exam";
  app.__ui.exam = null;
  rerender();
  tap(findBtn("A4 모의시험지 뽑기"), "A4 시험지");
  check("시험지 화면", app.__ui.view === "paper", app.__ui.view);
  check("시험지 인쇄 표식", g.document.body.getAttribute("data-screen") === "sheet", g.document.body.getAttribute("data-screen"));
  check("시험지 25문항", byClass("paper-q").length === 25, byClass("paper-q").length);
  check("정답지 25줄", byClass("paper-key-row").length === 25, byClass("paper-key-row").length);
  check("정답지 제목", txt(ids.main).indexOf("정답지") >= 0);
  check("시험지 인쇄 버튼", !!findBtn("인쇄 / PDF 저장"));

  /* --- 9. 저장 왕복 --- */
  app.__ui.view = "";
  app.__ui.tab = "today";
  app.get().grade = "g3";
  app.get().unit = 7;
  app.save();
  var raw = JSON.parse(g.localStorage.getItem(D.storageKey));
  check("급수 저장", raw.grade === "g3" && raw.unit === 7, raw.grade + "/" + raw.unit);
  check("복습 기록 저장", !!raw.srs && Object.keys(raw.srs).length > 0, Object.keys(raw.srs || {}).length);
  check("시험 기록 저장(원본)", !!raw.exam && !!raw.exam.g7, Object.keys(raw.exam || {}).join(","));

  var failed = out.filter(function (r) { return !r.ok; });
  return JSON.stringify({ total: out.length, failed: failed.length, results: out });
})(typeof window !== "undefined" ? window : globalThis)
"""


def main():
    files = [SHIM,
             os.path.join(HERE, "hanja", "js", "data.js"),
             os.path.join(HERE, "hanja", "js", "grades.js"),
             os.path.join(HERE, "hanja", "js", "strokes.js")]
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
        print(f"[hanja-grades] [{mark}] {r['name']}" + (f"  ({r['extra']})" if r["extra"] else ""))
    print(f"[hanja-grades] {result['total'] - result['failed']}/{result['total']} passed")
    return 0 if result["failed"] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
