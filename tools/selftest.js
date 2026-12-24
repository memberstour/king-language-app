/* 킹링고 자체 점검 — 화면과 수업 흐름을 실제로 눌러 봅니다.
 * 실행: python3 tools/run_selftest.py
 */
(function (g) {
  "use strict";

  var ids = g.__ids;
  var results = [];

  function check(name, ok, extra) {
    results.push({ name: name, ok: !!ok, extra: extra === undefined ? "" : String(extra) });
  }
  function note(name, extra) {
    results.push({ name: name, ok: true, extra: extra === undefined ? "" : String(extra) });
  }

  function collect(node, out) {
    out = out || [];
    (node.children || []).forEach(function (c) {
      if (typeof c._text !== "undefined") return;
      out.push(c);
      collect(c, out);
    });
    return out;
  }
  function byClass(cls, root) {
    return collect(root || ids.main).filter(function (n) {
      return n.className && (" " + n.className + " ").indexOf(" " + cls + " ") >= 0;
    });
  }
  function first(cls, root) { return byClass(cls, root)[0] || null; }
  function byId(id, root) {
    return collect(root || ids.main).filter(function (n) {
      return n.getAttribute && n.getAttribute("id") === id;
    })[0] || null;
  }
  function txt(node) { return node ? node.textContent : ""; }
  function clickNode(node, label) {
    if (!node) { check("요소 찾기: " + label, false); return false; }
    node.click();
    return true;
  }
  function goTab(i) {
    var tabs = byClass("tab", ids.tabbar);
    if (!tabs[i]) { check("탭 찾기 " + i, false); return; }
    tabs[i].click();
  }
  function goTabId(label) {
    var tabs = byClass("tab", ids.tabbar);
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute("aria-label") === label) { tabs[i].click(); return; }
    }
    check("탭 찾기: " + label, false);
  }
  function tapText(word, root) {
    var btn = collect(root || ids.main).filter(function (n) {
      return n.tagName === "BUTTON" && txt(n).indexOf(word) >= 0;
    })[0];
    if (!btn) { check("버튼 찾기: " + word, false); return null; }
    btn.click();
    return btn;
  }
  function openCards() {
    goTabId("오늘");
    tapText("문장 카드로 복습");
  }
  function openSpeak() {
    goTabId("오늘");
    tapText("따라 말하기 연습");
  }
  function runFootBtn() {
    var f = first("run-foot");
    if (!f) return null;
    var kids = f.children.filter(function (c) {
      return typeof c._text === "undefined" && c.className && c.className.indexOf("btn") >= 0;
    });
    return kids[0] || null;
  }
  function footBtn() {
    var f = first("lesson-foot");
    if (!f) return null;
    var kids = f.children.filter(function (c) {
      return typeof c._text === "undefined" && c.className && c.className.indexOf("btn") >= 0;
    });
    return kids[0] || null;
  }

  /* ---------- 1. 첫 화면 ---------- */
  function bootChecks() {
    check("상단 브랜드", txt(ids.topbar).indexOf("킹링고") >= 0);
    check("오늘 히어로", txt(ids.main).indexOf("오늘도 5분") >= 0);
    check("14일 코스", byClass("day-pill").length === 14, byClass("day-pill").length);
    check("수업 4개", byClass("lesson-row").length === 4, byClass("lesson-row").length);
    check("오늘의 한 문장", txt(ids.main).indexOf("오늘의 한 문장") >= 0);
    check("하단 탭 5개", byClass("tab", ids.tabbar).length === 5, byClass("tab", ids.tabbar).length);
    check("설치 안내", byClass("install-strip").length === 1);
  }

  /* ---------- 2. 문장 암기 ---------- */
  function cardChecks() {
    openCards();
    check("카드 화면", byClass("flash").length === 1);
    check("카드 앞면 뜻", txt(first("flash")).length > 0);
    var before = Object.keys(g.KingStore.get().mastered).length;
    var flash = first("flash");
    if (flash) flash.click();
    check("카드 뒤집힘", !!(first("flash") && first("flash").classList.contains("is-flipped")));
    var acts = first("flash-actions");
    clickNode(acts ? acts.children[1] : null, "외웠어요");
    check("외운 문장 저장", Object.keys(g.KingStore.get().mastered).length === before + 1);
    check("카드 진행 표시", txt(first("card-progress-text")).indexOf("2 / 5") === 0, txt(first("card-progress-text")));
    var nav = first("flash-nav");
    if (nav) nav.children[0].click();
    check("이전 카드 이동", txt(first("card-progress-text")).indexOf("1 / 5") === 0, txt(first("card-progress-text")));
  }

  function cardsFinishChecks() {
    openCards();
    var chips = byClass("unit-chip");
    clickNode(chips[0], "Day 1 카드");
    for (var i = 0; i < 5; i++) {
      var card = first("flash");
      if (card) card.click();
      var acts = first("flash-actions");
      if (acts) acts.children[1].click();
    }
    check("카드 완주 시트", ids.modal.classList.contains("is-open"));
    check("카드 완주 문구", txt(ids.modal).indexOf("모두 봤어요") >= 0);
    var close = byClass("btn-ghost", ids.modal)[0];
    clickNode(close, "카드 시트 닫기");
    check("카드 시트 닫힘", !ids.modal.classList.contains("is-open"));
  }

  function installSheetChecks() {
    goTab(0);
    var btn = byClass("btn-blue").filter(function (b) { return txt(b).indexOf("방법 보기") >= 0; })[0];
    clickNode(btn, "설치 안내 열기");
    check("설치 안내 시트", ids.modal.classList.contains("is-open") && txt(ids.modal).indexOf("홈 화면에 추가") >= 0);
    clickNode(byClass("btn-ghost", ids.modal)[0], "설치 안내 닫기");
    check("설치 안내 닫힘", !ids.modal.classList.contains("is-open"));
  }

  /* ---------- 3. 말하기 ---------- */
  function speakChecks() {
    openSpeak();
    check("말하기 화면", byClass("voice-card").length === 1);
    check("속도 버튼", byClass("speed-btn").length >= 2);
    clickNode(first("fallback-btn"), "직접 말해봤어요");
    check("말하기 피드백", byClass("fb").length === 1);
    var nav = first("speak-nav");
    if (nav) nav.children[2].click();
    check("다음 문장 이동", txt(first("speak-count")).indexOf("2 / 5") === 0, txt(first("speak-count")));
  }

  /* ---------- 4. 진도 ---------- */
  function progressChecks() {
    goTabId("진도");
    check("통계 카드 4개", byClass("stat").length === 4, byClass("stat").length);
    check("이번 주 7일", byClass("week-day").length === 7);
    check("코스 목록 14개", byClass("course-row").length === 14, byClass("course-row").length);
    check("함께 쓰는 앱 4개(아카데미 포함)", byClass("app-link").length === 4, byClass("app-link").length);
    var before = g.KingStore.get().prefs.sound;
    clickNode(first("switch"), "소리 토글");
    check("소리 설정 저장", g.KingStore.get().prefs.sound === !before);
    clickNode(first("btn-danger-ghost"), "초기화 열기");
    check("초기화 시트 열림", ids.modal.classList.contains("is-open"));
    var cancel = byClass("btn-ghost", ids.modal).filter(function (b) { return txt(b).indexOf("그대로") >= 0; })[0];
    clickNode(cancel, "그대로 두기");
    check("시트 닫힘", !ids.modal.classList.contains("is-open"));
  }

  /* ---------- 5. 언어 전환 ---------- */
  function langChecks() {
    var segs = byClass("seg-btn", ids.topbar);
    check("언어 스위치 3개", segs.length === 3, segs.length);
    clickNode(segs[1], "중국어");
    check("중국어 전환", g.KingStore.get().lang === "zh");
    goTab(0);
    check("중국어 오늘 화면", txt(ids.main).indexOf("중국어") >= 0);
    check("중국어 병음", byClass("pinyin").length >= 1);
    var segs2 = byClass("seg-btn", ids.topbar);
    clickNode(segs2[2], "일본어");
    check("일본어 전환", g.KingStore.get().lang === "ja");
    goTab(0);
    check("일본어 오늘 화면", txt(ids.main).indexOf("일본어") >= 0);
    check("일본어 읽기 데이터", g.KING_DATA.courses.ja.units.every(function (u) {
      return u.sentences.every(function (s) { return !!s.read; });
    }));
    check("일본어 첫 단원", txt(ids.main).indexOf("こんにちは") >= 0);
    check("일본어 중복 읽기 숨김", byClass("pinyin").filter(function (p) { return txt(p) === "こんにちは！はじめまして。"; }).length === 0);
    var segs3 = byClass("seg-btn", ids.topbar);
    clickNode(segs3[0], "영어 복귀");
    check("영어 복귀", g.KingStore.get().lang === "en");
  }

  /* ---------- 6. 수업 진행 ---------- */
  function driveLesson(unitNo, lessonNo) {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    g.KingApp.startLesson(unitNo, lessonNo);
    check("수업 시작 (" + unitNo + "-" + lessonNo + ")", byClass("view-lesson").length === 1);

    var guard = 0;
    while (ui.view === "lesson" && ui.lesson && !ui.lesson.finished) {
      guard += 1;
      if (guard > 60) { check("수업 무한 반복 방지", false, "step " + ui.lesson.idx); break; }
      var step = ui.lesson.steps[ui.lesson.idx];

      if (step.type === "learn") {
        clickNode(footBtn(), "익히기 다음");
      } else if (step.type === "build") {
        step.tokens.forEach(function (tok) {
          var bank = first("bank");
          var tile = bank && bank.children.filter(function (c) {
            return c.className && c.className.indexOf("tile") >= 0 && c.textContent === tok;
          })[0];
          if (tile) tile.click();
          else check("블록 찾기: " + tok, false);
        });
        var checkBtn = footBtn();
        if (checkBtn && checkBtn.disabled) check("확인 버튼 활성화", false);
        clickNode(checkBtn, "만들기 확인");
        check("만들기 정답 처리", byClass("banner-good").length === 1, byClass("banner-bad").length ? "bad" : "");
        clickNode(footBtn(), "만들기 계속");
      } else if (step.type === "quiz") {
        var correct = step.q.options.filter(function (o) { return o.correct; })[0];
        var opts = byClass("option-btn");
        check("퀴즈 보기 4개", opts.length === 4, opts.length);
        var target2 = opts.filter(function (o) { return o.textContent.indexOf(correct.text) >= 0; })[0];
        clickNode(target2, "퀴즈 정답");
        check("퀴즈 정답 표시", byClass("option-btn").some(function (o) {
          return o.className.indexOf("is-correct") >= 0;
        }));
        clickNode(footBtn(), "퀴즈 다음");
      } else {
        clickNode(first("fallback-btn"), "말하기 대체");
        clickNode(footBtn(), "말하기 다음");
      }
    }

    var unit = store.unitOf(store.get().lang, unitNo);
    check("수업 완료 기록 (" + unit.id + " #" + lessonNo + ")", store.isLessonDone(unit.id, lessonNo));
    check("결과 화면", byClass("view-result").length === 1);
    var actions = first("result-actions");
    var back = actions && actions.children[1];
    clickNode(back, "오늘 화면으로");
    check("오늘 화면 복귀", g.KingApp.__ui.view === "today");
  }

  function lessonChecks() {
    var store = g.KingStore;
    var startXp = store.totalXp();
    driveLesson(1, 1);
    driveLesson(1, 2);
    driveLesson(1, 3);
    driveLesson(1, 4);
    var unit = store.unitOf("en", 1);
    check("Day 1 완료", store.isUnitDone(unit.id));
    check("XP 증가", store.totalXp() > startXp, store.totalXp() - startXp);
    check("오늘 XP 목표", store.todayXp() >= 30, store.todayXp());
    check("스트릭 시작", store.streakInfo().count === 1, store.streakInfo().count);
    check("다음 날 안내", store.currentDayNo("en") === 2, store.currentDayNo("en"));

    goTabId("진도");
    var daysStat = byClass("stat")[3];
    check("완료한 날 1", txt(daysStat).indexOf("1 / 14") >= 0, txt(daysStat));
  }

  /* ---------- 7. 중국어 수업 ---------- */
  function zhLessonChecks() {
    var segs = byClass("seg-btn", ids.topbar);
    clickNode(segs[1], "중국어 전환");
    driveLesson(1, 1);
    driveLesson(1, 2);
    driveLesson(1, 3);
    var unit = g.KingStore.unitOf("zh", 1);
    check("중국어 Day 1 진행", g.KingStore.doneLessons(unit.id) >= 3, g.KingStore.doneLessons(unit.id));
    check("중국어 외운 문장", g.KingStore.masteredCount("zh") >= 0);
    var segs2 = byClass("seg-btn", ids.topbar);
    clickNode(segs2[0], "영어 복귀");
  }

  /* ---------- 8. 오답 · 복습 · 스트릭 ---------- */
  function playButtonChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;

    // 복습은 XP를 또 주지 않습니다.
    var before = store.totalXp();
    g.KingApp.startLesson(1, 1);
    var guard = 0;
    while (ui.view === "lesson" && ui.lesson && !ui.lesson.finished && guard < 12) {
      guard += 1;
      clickNode(footBtn(), "복습 다음");
    }
    check("복습 XP 중복 없음", store.totalXp() === before, store.totalXp() - before);
    var actions = first("result-actions");
    if (actions) actions.children[1].click();

    // 퀴즈 오답 표시
    g.KingApp.startLesson(2, 3);
    var step = ui.lesson.steps[0];
    var wrong = step.q.options.filter(function (o) { return !o.correct; })[0];
    var wrongBtn = byClass("option-btn").filter(function (o) { return o.textContent.indexOf(wrong.text) >= 0; })[0];
    clickNode(wrongBtn, "퀴즈 오답");
    check("오답 표시", byClass("option-btn").some(function (o) { return o.className.indexOf("is-wrong") >= 0; }));
    var wrongXp = store.todayXp();
    clickNode(footBtn(), "오답 후 다음");
    check("오답 후 다음 단계", ui.lesson.idx === 1, ui.lesson.idx);
    clickNode(first("close-btn", ids.topbar), "수업 닫기");
    check("수업 닫기", ui.view === "today");

    // 문장 만들기 틀린 순서
    g.KingApp.startLesson(2, 2);
    var buildStep = ui.lesson.steps[0];
    var reversed = buildStep.tokens.slice().reverse();
    reversed.forEach(function (tok) {
      var bank = first("bank");
      var tile = bank && bank.children.filter(function (c) {
        return c.className && c.className.indexOf("tile") >= 0 && c.textContent === tok;
      })[0];
      if (tile) tile.click();
    });
    clickNode(footBtn(), "틀린 순서 확인");
    check("틀린 순서 안내", byClass("banner-bad").length === 1);
    clickNode(footBtn(), "다시 하기");
    check("다시 하기 후 초기화", byClass("slots-empty").length === 1);
    clickNode(first("close-btn", ids.topbar), "수업 닫기2");
  }

  function edgeChecks() {
    var store = g.KingStore;
    var core = g.KingCore;

    store.get().streak = { count: 5, best: 7, last: core.addDays(core.dateKey(), -1) };
    store.save();
    store.addXp(1);
    check("어제 이어서 스트릭 +1", store.streakInfo().count === 6, store.streakInfo().count);

    // 주말은 연속 기록이 끊기지 않으므로, 주말만 낀 경우에는 하루 더 앞선 날로 시험합니다. (월요일 등)
    var restDay = core.addDays(core.dateKey(), -3);
    if (store.weekendGap && store.weekendGap(restDay, core.dateKey())) restDay = core.addDays(restDay, -1);
    store.get().streak = { count: 4, best: 7, last: restDay };
    store.save();
    store.addXp(1);
    check("3일 쉬면 스트릭 1", store.streakInfo().count === 1, store.streakInfo().count);
    check("최고 기록 유지", store.streakInfo().best === 7, store.streakInfo().best);
  }

  function resetChecks() {
    var store = g.KingStore;
    goTabId("진도");
    clickNode(first("btn-danger-ghost"), "초기화 열기");
    var wipe = byClass("btn-danger", ids.modal).filter(function (b) { return txt(b).indexOf("모두 지우기") >= 0; })[0];
    clickNode(wipe, "모두 지우기");
    check("초기화 시트 닫힘", !ids.modal.classList.contains("is-open"));
    check("초기화 후 XP 0", store.totalXp() === 0);
    check("초기화 후 스트릭 0", store.streakInfo().count === 0);
    check("초기화 후 외운 문장 0", store.masteredCount("en") === 0 && store.masteredCount("zh") === 0);
    check("초기화 후 언어 영어", store.get().lang === "en");
    check("초기화 후 평가 기록 0", Object.keys(store.get().exams).length === 0);
    check("초기화 후 오답노트 0", Object.keys(store.get().wrong).length === 0);
    check("초기화 후 도서관 비움", Object.keys(store.get().library).length === 0);
  }

  function corruptedStateChecks() {
    var store = g.KingStore;
    g.localStorage.setItem("kinglingo.state.v1", "{not json");
    store.load();
    check("깨진 저장 복구", store.totalXp() === 0 && store.get().lang === "en");
    g.localStorage.setItem("kinglingo.state.v1", JSON.stringify({
      lang: "zz", xp: -5, streak: { count: "x", best: null, last: 3 },
      progress: null, mastered: [], daily: { "nope": 4 }, prefs: { sound: "no" }
    }));
    store.load();
    var st = store.get();
    check("잘못된 값 정리", st.lang === "en" && st.xp === 0 && st.streak.count === 0 && !!st.progress,
      st.lang + "/" + st.xp + "/" + st.streak.count);
  }

  /* ---------- 9. 저장 ---------- */
  function storageChecks() {
    var raw = g.localStorage.getItem("kinglingo.state.v1");
    check("localStorage 저장", !!raw && raw.length > 50);
    var parsed = raw ? JSON.parse(raw) : {};
    check("저장된 XP", parsed.xp > 0, parsed.xp);
    check("저장된 스트릭", parsed.streak && parsed.streak.count === 1, parsed.streak && parsed.streak.count);
    g.KingStore.load();
    check("다시 불러오기", g.KingStore.totalXp() > 0 && g.KingStore.get().lang === "en");
  }

  /* ---------- 0. 데이터 무결성 ---------- */
  function dataChecks() {
    var D = g.KING_DATA;
    var codes = Object.keys(D.courses);
    check("코스 3개", codes.length === 3, codes.join(","));
    var ids = {};
    var dup = 0;
    var total = 0;
    var badJoin = [];
    codes.forEach(function (code) {
      var c = D.courses[code];
      check("단원 14개 (" + code + ")", c.units.length === 14, c.units.length);
      c.units.forEach(function (u, i) {
        if (u.no !== i + 1) check("단원 번호 (" + u.id + ")", false);
        if (u.id.indexOf(code + "-") !== 0) check("단원 접두어 (" + u.id + ")", false);
        if (u.sentences.length !== 5) check("문장 5개 (" + u.id + ")", false, u.sentences.length);
        u.sentences.forEach(function (s) {
          total += 1;
          if (ids[s.id]) dup += 1;
          ids[s.id] = true;
          if (!s.text || !s.ko || !s.tip) check("필수 필드 (" + s.id + ")", false);
          if (code !== "en" && !s.read && !s.pinyin) check("읽기 안내 (" + s.id + ")", false);
          var toks = s.w && s.w.length ? s.w : s.text.split(/\s+/);
          var joined = toks.join(c.space ? " " : "");
          if (joined !== s.text) badJoin.push(s.id);
        });
      });
    });
    check("중복 ID 없음", dup === 0, dup);
    check("문장 합계 210", total === 210, total);
    check("블록 연결 = 문장", badJoin.length === 0, badJoin.join(","));
  }

  /* ---------- 10. 단원평가 · 문제은행 · 도서관 ---------- */
  function answerRun(correctly) {
    var ui = g.KingApp.__ui;
    var guard = 0;
    while (ui.view === "run" && guard < 50) {
      guard += 1;
      var run = ui.run;
      if (!run) break;
      var q = run.questions[run.idx];
      if (q.tokens) {
        var seq = correctly ? q.tokens.slice() : q.tokens.slice().reverse();
        seq.forEach(function (tok) {
          var bank = first("bank");
          var tile = bank && bank.children.filter(function (c) {
            return c.className && c.className.indexOf("tile") >= 0 && c.textContent === tok;
          })[0];
          if (tile) tile.click();
        });
      } else {
        var want = -1;
        q.options.forEach(function (o, i) { if (o.correct === correctly && want < 0) want = i; });
        var opts = byClass("option-btn");
        if (opts[want]) opts[want].click();
        else check("보기 클릭: " + q.key, false);
      }
      if (ui.view !== "run") break;
      var btn = runFootBtn();
      if (!btn) { check("문제 풀기 버튼", false, q.type); break; }
      if (btn.disabled) { check("문제 풀기 버튼 활성화", false, q.type + "/" + q.key); break; }
      btn.click();
    }
    if (guard >= 50) check("문제 풀기 무한 반복 방지", false);
  }

  function examDataChecks() {
    var D = g.KING_DATA;
    var B = g.KingBank;
    var bad = [];
    Object.keys(D.courses).forEach(function (code) {
      var c = D.courses[code];
      c.units.forEach(function (u) {
        var qs = B.buildUnitExam(c, u);
        if (qs.length !== 10) bad.push(u.id + ":count=" + qs.length);
        var keys = {};
        qs.forEach(function (q) {
          if (!q.tokens) {
            if (!q.options || q.options.length !== 4) bad.push(q.key + ":opt");
            var correct = q.options.filter(function (o) { return o.correct; }).length;
            if (correct !== 1) bad.push(q.key + ":correct=" + correct);
            var texts = q.options.map(function (o) { return o.text; });
            if (texts.filter(function (t, i) { return texts.indexOf(t) !== i; }).length) bad.push(q.key + ":dupopt");
          }
          if (q.type === "blank") {
            var blanks = (q.parts || []).filter(function (p) { return p.blank; }).length;
            if (blanks !== 1) bad.push(q.key + ":blank");
          }
          if (q.tokens) {
            var joined = q.tokens.join(c.space ? " " : "");
            if (joined !== q.text) bad.push(q.key + ":tokens");
          }
          if (keys[q.key]) bad.push(q.key + ":dupkey");
          keys[q.key] = true;
        });
      });
      var bank10 = B.buildBank(c, { count: 10 });
      if (bank10.length !== 10) bad.push(code + ":bank=" + bank10.length);
      var mock = B.mockExam(c, 10);
      if (mock.length !== 10) bad.push(code + ":mock=" + mock.length);
    });
    check("단원평가 10문항·보기 점검", bad.length === 0, bad.slice(0, 6).join(","));
  }

  function readerDataChecks() {
    var R = g.KING_READERS;
    check("원서 6권 이상", R.books.length >= 6, R.books.length);
    var ids = {};
    var bad = [];
    var total = 0;
    R.books.forEach(function (b) {
      if (ids[b.id]) bad.push(b.id + ":dup");
      ids[b.id] = true;
      if (!b.title || !b.ko || !b.emoji || !b.level) bad.push(b.id + ":field");
      if (!(b.pages || []).length || b.pages.length < 6) bad.push(b.id + ":pages");
      total += (b.pages || []).length;
      b.pages.forEach(function (p) {
        if (!p.lines || !p.lines.length || !p.ko) bad.push(b.id + ":page");
        p.lines.forEach(function (l) {
          if (!l || /[\uac00-\ud7a3]/.test(l)) bad.push(b.id + ":en");
        });
      });
      if ((b.quiz || []).length < 3) bad.push(b.id + ":quiz");
      b.quiz.forEach(function (q) {
        if (!q.q || !q.ko || !q.why) bad.push(b.id + ":quizfield");
        if (!q.options || q.options.length !== 4) bad.push(b.id + ":opt");
        if (!(q.answer >= 0 && q.answer < 4)) bad.push(b.id + ":answer");
      });
    });
    check("원서 데이터 점검", bad.length === 0, bad.slice(0, 6).join(","));
    check("원서 총 페이지 60 이상", total >= 60, total);
  }

  function examChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    goTabId("단원평가");
    check("단원평가 화면", byClass("view-exam").length === 1);
    check("평가 단원 14개", byClass("exam-row").length === 14, byClass("exam-row").length);
    var xpBefore = store.totalXp();

    byClass("exam-row")[1].click();
    check("평가 시작", ui.view === "run");
    var run = ui.run;
    check("평가 10문항", run && run.questions.length === 10, run && run.questions.length);
    var types = {};
    (run ? run.questions : []).forEach(function (q) { types[q.type] = true; });
    check("평가 유형 4가지 이상", Object.keys(types).length >= 4, Object.keys(types).join(","));
    check("평가 도중 채점 숨김", !!run && run.reveal === false);

    answerRun(true);
    check("평가 결과 화면", ui.view === "report");
    var rep = ui.report;
    check("평가 만점", !!rep && rep.result.score === 100, rep && rep.result.score);
    check("평가 통과 판정", !!rep && rep.result.passed === true);
    var unit = store.unitOf("en", 2);
    var rec = store.examRecord(unit.id);
    check("평가 최고 점수 저장", rec.best === 100 && rec.passed === true, rec.best);
    check("평가 XP 지급", store.totalXp() > xpBefore, store.totalXp() - xpBefore);
    check("만점이면 해설 없음", byClass("explain-card").length === 0, byClass("explain-card").length);

    tapText("단원평가 목록");
    check("평가 목록 복귀", ui.view === "exam");
    check("통과 단원 표시", byClass("exam-row")[1].className.indexOf("is-passed") >= 0);
    check("통과 수 표시", txt(first("exam-summary")).indexOf("1 / 14") >= 0, txt(first("exam-summary")));

    byClass("exam-row")[2].click();
    answerRun(false);
    check("오답 응시 결과 화면", ui.view === "report");
    var rep2 = ui.report;
    check("오답 점수", !!rep2 && rep2.result.score < 80, rep2 && rep2.result.score);
    check("오답 해설 개수", byClass("explain-card").length === rep2.result.wrong.length, byClass("explain-card").length);
    check("오답노트 저장", store.wrongCount("en") === rep2.result.wrong.length, store.wrongCount("en"));
    tapText("단원평가 목록");
    goTabId("문제은행");
    tapText("오답노트");
    check("오답노트 화면", ui.view === "bank" && ui.bank.tab === "wrong");
  }

  function bankChecks() {
    var ui = g.KingApp.__ui;
    goTabId("문제은행");
    tapText("문제은행");
    check("문제은행 화면", byClass("view-bank").length === 1);
    check("모의고사 카드", byClass("mock-card").length === 1);
    tapText("듣기");
    tapText("5문항");
    var go = collect(ids.main).filter(function (n) {
      return n.tagName === "BUTTON" && txt(n).indexOf("5문항 풀기") >= 0;
    })[0];
    check("문항 풀기 버튼", !!go);
    if (go) go.click();
    check("문제은행 시작", ui.view === "run");
    check("고른 문항 수", !!ui.run && ui.run.questions.length === 5, ui.run && ui.run.questions.length);
    check("듣기만 출제", !!ui.run && ui.run.questions.every(function (q) { return q.type === "listen"; }));
    answerRun(true);
    check("문제은행 결과", ui.view === "report");
    tapText("문제은행으로");
    check("문제은행 복귀", ui.view === "bank");

    tapText("시작");
    check("모의고사 시작", ui.view === "run");
    check("모의고사 10문항", !!ui.run && ui.run.questions.length === 10, ui.run && ui.run.questions.length);
    answerRun(true);
    check("모의고사 결과", ui.view === "report");
    tapText("문제은행으로");
  }

  function wrongNoteChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    goTabId("문제은행");
    tapText("오답노트");
    check("오답노트 탭", ui.bank.tab === "wrong");
    var before = store.wrongCount("en");
    check("오답노트 목록", byClass("wrong-row").length === before, byClass("wrong-row").length + "/" + before);
    if (!before) { check("오답 재풀이 준비", false, "오답 없음"); return; }
    tapText("모두 다시 풀기");
    check("오답 재풀이 시작", ui.view === "run");
    answerRun(true);
    check("오답 정리", store.wrongCount("en") < before, before + " -> " + store.wrongCount("en"));
    tapText("오답노트 보기");
    check("오답노트 복귀", ui.view === "bank" && ui.bank.tab === "wrong");
  }

  function libraryChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    goTabId("도서관");
    check("도서관 화면", byClass("view-library").length === 1);
    var cards = byClass("book-card");
    check("원서 카드", cards.length === g.KING_READERS.books.length, cards.length);
    cards[0].click();
    check("원서 열기", ui.view === "reader");
    var b = g.KING_READERS.books[0];
    check("첫 쪽 문장", byClass("reader-line").length === b.pages[0].lines.length, byClass("reader-line").length);
    tapText("해석 보기");
    check("해석 보기 토글", byClass("reader-ko").length === 1);
    tapText("해석 숨기기");
    check("해석 숨기기 토글", byClass("reader-ko").length === 0);

    var guard = 0;
    while (ui.view === "reader" && ui.reader.page < b.pages.length - 1 && guard < 30) {
      guard += 1;
      var nextPage = collect(ids.main).filter(function (n) {
        return n.tagName === "BUTTON" && txt(n).indexOf("다음 쪽") >= 0;
      })[0];
      if (!nextPage) { check("다음 쪽 버튼", false, "page " + ui.reader.page); break; }
      nextPage.click();
    }
    check("마지막 쪽 도달", ui.reader.page === b.pages.length - 1, ui.reader.page);
    check("쪽 기록 저장", store.libraryOf(b.id).page === b.pages.length - 1, store.libraryOf(b.id).page);

    tapText("독후 퀴즈");
    check("독후 퀴즈 열림", ui.view === "readerQuiz");
    var qz = ui.readerQuiz;
    var guard2 = 0;
    while (ui.view === "readerQuiz" && qz && !qz.done && guard2 < 20) {
      guard2 += 1;
      var item = b.quiz[qz.idx];
      var opts = byClass("option-btn");
      if (opts[item.answer]) opts[item.answer].click();
      else check("퀴즈 보기 클릭", false);
      var next = collect(ids.main).filter(function (n) {
        return n.tagName === "BUTTON" && (txt(n).indexOf("다음 문제") >= 0 || txt(n).indexOf("결과 보기") >= 0);
      })[0];
      if (next) next.click();
    }
    check("퀴즈 결과 화면", byClass("report-score").length === 1, byClass("report-score").length);
    var lib = store.libraryOf(b.id);
    check("완독 기록 저장", lib.done === true && lib.quizBest === 100, lib.quizBest);
    tapText("도서관으로");
    check("도서관 복귀", ui.view === "library");
  }

  /* ---------- 새 기능: 데이터 ---------- */
  function newDataChecks() {
    var chain = g.KING_CHAIN;
    var words = g.KING_WORDS;
    var pron = g.KING_PRON;
    var dict = g.KING_DICTATION;
    var nat = g.KING_NATIVE;

    check("사슬 영어 15세트 이상", chain.byLang("en").length >= 15, chain.byLang("en").length);
    check("사슬 중국어 8세트 이상", chain.byLang("zh").length >= 8, chain.byLang("zh").length);
    check("사슬 일본어 8세트 이상", chain.byLang("ja").length >= 8, chain.byLang("ja").length);
    check("목표 트랙 3개", (g.KING_TRACKS || []).length === 3, (g.KING_TRACKS || []).length);

    function norm(x) {
      return String(x).toLowerCase().replace(/[\s.,!?;:'"，。？！、]/g, "");
    }
    var bad = [];
    chain.sets.forEach(function (s) {
      if (!s.stages || s.stages.length !== 3) bad.push(s.id + ":stages");
      if (!s.track) bad.push(s.id + ":track");
      (s.stages || []).forEach(function (st, i) {
        if (!st.text || !st.ko || !(st.blocks || []).length) bad.push(s.id + ":" + i);
        var joined = st.blocks.join(s.lang === "en" ? " " : "");
        if (norm(joined) !== norm(st.text)) bad.push(s.id + ":" + i + ":join");
      });
    });
    check("사슬 단계·블록 정합", bad.length === 0, bad.slice(0, 4).join(","));

    check("단어 영어 50개 이상", words.byLang("en").length >= 50, words.byLang("en").length);
    check("단어 중국어 30개 이상", words.byLang("zh").length >= 30, words.byLang("zh").length);
    check("단어 일본어 30개 이상", words.byLang("ja").length >= 30, words.byLang("ja").length);
    var wbad = [];
    var wids = {};
    var dup = 0;
    words.words.forEach(function (w) {
      if (!w.text || !w.read || !w.ko || !w.ex || !w.exKo || !w.tag || !w.track) wbad.push(w.id);
      if (wids[w.id]) dup += 1;
      wids[w.id] = true;
    });
    check("단어 필수 필드", wbad.length === 0, wbad.slice(0, 4).join(","));
    check("단어 ID 중복 없음", dup === 0, dup);

    check("발음 특강 영어 10개 이상", pron.byLang("en").length >= 10, pron.byLang("en").length);
    check("발음 특강 중국어·일본어", pron.byLang("zh").length >= 2 && pron.byLang("ja").length >= 1,
      pron.byLang("zh").length + "/" + pron.byLang("ja").length);
    var pbad = [];
    pron.drills.forEach(function (d) {
      if (!d.tip || !(d.pairs || []).length) pbad.push(d.id);
    });
    check("발음 특강 필수 필드", pbad.length === 0, pbad.slice(0, 4).join(","));

    check("딕테이션 영어 6문장 이상", dict.byLang("en").length >= 6, dict.byLang("en").length);
    var dbad = [];
    dict.items.forEach(function (d) {
      if (String(d.text).indexOf(d.blank) < 0 || d.options.indexOf(d.blank) < 0) dbad.push(d.id);
    });
    check("딕테이션 빈칸·보기 정합", dbad.length === 0, dbad.slice(0, 4).join(","));

    check("원어민 표현 12세트 이상", nat.sets.length >= 12, nat.sets.length);
    var nbad = [];
    nat.sets.forEach(function (n) {
      if (!n.ko || !n.textbook || !n.native || !n.note) nbad.push(n.id);
    });
    check("원어민 표현 필수 필드", nbad.length === 0, nbad.slice(0, 4).join(","));
  }

  /* ---------- 새 기능: 평일/주말 로직 ---------- */
  function planChecks() {
    var P = g.KingPlan;
    check("토요일은 주말", P.isWeekend("2026-12-05") === true);
    check("일요일은 주말", P.isWeekend("2026-12-06") === true);
    check("월요일은 평일", P.isWeekend("2026-12-07") === false);
    check("월요일 인덱스 0", P.weekdayIndex("2026-12-07") === 0, P.weekdayIndex("2026-12-07"));
    check("금요일 인덱스 4", P.weekdayIndex("2026-12-04") === 4, P.weekdayIndex("2026-12-04"));
    var week = P.weekdayKeys("2026-12-09");
    check("주중 5일 (월~금)", week.length === 5 && week[0] === "2026-12-07" && week[4] === "2026-12-11", week.join(","));

    var ok = { chain: true, words: true, speak: true };
    var dayMap = { "2026-12-03": ok, "2026-12-04": ok };
    check("주말 건너뛴 평일 연속 2일", P.missionStreak(dayMap, "2026-12-07") === 2, P.missionStreak(dayMap, "2026-12-07"));
    dayMap["2026-12-07"] = ok;
    check("오늘까지 3일", P.missionStreak(dayMap, "2026-12-07") === 3, P.missionStreak(dayMap, "2026-12-07"));
    var d2 = { "2026-12-04": ok, "2026-12-07": { chain: true } };
    check("오늘 미완료면 어제까지", P.missionStreak(d2, "2026-12-07") === 1, P.missionStreak(d2, "2026-12-07"));

    var stamp = P.weekStamp(dayMap, "2026-12-07");
    check("주간 스탬프 7칸", stamp.length === 7 && stamp[5].weekend && stamp[0].done, stamp.length);
    var prog = P.challengeProgress(dayMap, { target: 60, start: "2026-12-01" }, "2026-12-07");
    check("챌린지 평일만 카운트", !!prog && prog.done === 3, prog && prog.done);
    check("금→월 스트릭 유지", g.KingStore.weekendGap("2026-12-04", "2026-12-07") === true);
    check("목→월은 끊김", g.KingStore.weekendGap("2026-12-03", "2026-12-07") === false);

    var sorted = g.KING_CHAIN.sortForTrack(g.KING_CHAIN.byLang("en"), "business");
    check("사슬 트랙 우선 정렬", sorted[0].track === "business", sorted[0].id);
    var ws = g.KING_WORDS.sortForTrack(g.KING_WORDS.byLang("en"), "travel");
    check("단어 트랙 우선 정렬", ws[0].track === "travel", ws[0].id);
  }

  /* ---------- 새 기능: 화면 ---------- */
  function wordbookChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    g.KingPlan.setToday("2026-12-07");
    ui.view = "today";
    g.KingApp.render();
    tapText("단어집");
    check("단어집 화면", ui.view === "words");
    check("단어 카드 렌더", byClass("word-card").length > 0, byClass("word-card").length);

    var lang = store.get().lang;
    var ordered = g.KING_WORDS.sortForTrack(g.KING_WORDS.byLang(lang), store.get().prefs.track);
    var w0 = ordered[0];

    clickNode(first("word-star"), "별표");
    check("별표 저장", store.isWordStarred(w0.id) === true, w0.id);
    tapText("외웠어요");
    check("단어 외움 저장", store.isWordMastered(w0.id) === true, w0.id);
    var saved = JSON.parse(g.localStorage.getItem(store.KEY) || "{}");
    check("단어 상태 localStorage 저장", !!(saved.words && saved.words.starred && saved.words.starred[w0.id] && saved.words.mastered[w0.id]));

    clickNode(first("word-mode"), "뜻 가리기");
    check("암기 모드 뜻 가리기", byClass("word-ko").filter(function (n) { return n.className.indexOf("is-hidden") >= 0; }).length > 0);

    tapText("⭐ 별표");
    check("별표 필터 1개", byClass("word-card").length === 1, byClass("word-card").length);
    tapText("외웠음");
    check("외웠음 필터 1개", byClass("word-card").length === 1, byClass("word-card").length);
    tapText("안 외움");
    var expectCards = Math.min(15, ordered.length - 1);
    check("안 외움 필터", byClass("word-card").length === expectCards, byClass("word-card").length + "/" + expectCards);

    tapText("5개 다 봤어요");
    check("오늘 단어 과제 완료", store.missionDay("2026-12-07").words === true);

    ui.words.tag = "";
    ui.words.state = "all";
    ui.words.hideKo = false;
    g.KingApp.render();
  }

  function chainChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    g.KingPlan.setToday("2026-12-07");
    ui.view = "chain";
    g.KingApp.render();
    check("사슬 목록", byClass("chain-row").length === g.KING_CHAIN.byLang(store.get().lang).length, byClass("chain-row").length);
    var rows = byClass("chain-row");
    clickNode(rows[0], "사슬 세트");
    check("사슬 훈련 열림", ui.view === "chainDrill");
    var set = g.KING_CHAIN.byId(ui.chainDrill.id);
    var xpBefore = store.totalXp();

    for (var stage = 0; stage < 3; stage++) {
      var blocks = set.stages[stage].blocks;
      for (var i = 0; i < blocks.length; i++) {
        var btn = byClass("chain-block").filter(function (n) { return txt(n) === blocks[i]; })[0];
        if (!btn) { check("블록 찾기 " + stage + "-" + i, false, blocks[i]); break; }
        btn.click();
      }
      check("사슬 " + (stage + 1) + "단계 조립", ui.chainDrill.solved === true);
      var next = collect(ids.main).filter(function (n) {
        return n.tagName === "BUTTON" && (txt(n).indexOf("다음 단계") >= 0 || txt(n).indexOf("사슬 완성") >= 0);
      })[0];
      if (next) next.click();
      else check("다음 단계 버튼 " + stage, false);
    }
    check("사슬 완료 기록", store.chainRecord(set.id).done === true);
    check("사슬 XP 지급", store.totalXp() > xpBefore, store.totalXp() - xpBefore);
    check("사슬 과제 완료", store.missionDay("2026-12-07").chain === true);
    tapText("목록으로");
    check("사슬 목록 복귀", ui.view === "chain");
  }

  function pronChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    g.KingPlan.setToday("2026-12-07");
    ui.view = "pron";
    g.KingApp.render();
    check("발음 특강 목록", byClass("pron-row").length >= 10, byClass("pron-row").length);
    clickNode(byClass("pron-row")[0], "발음 특강 열기");
    check("발음 퀴즈 열림", ui.view === "pronDrill");
    var drillId = ui.pron.drillId;
    var guard = 0;
    while (!ui.pron.done && guard < 20) {
      guard += 1;
      var q = ui.pron.items[ui.pron.idx];
      var opts = byClass("pron-option");
      if (!opts[q.answer]) { check("발음 보기 찾기", false); break; }
      opts[q.answer].click();
      var next = collect(ids.main).filter(function (n) {
        return n.tagName === "BUTTON" && (txt(n).indexOf("다음 문제") >= 0 || txt(n).indexOf("결과 보기") >= 0);
      })[0];
      if (next) next.click();
    }
    check("발음 퀴즈 완주", ui.pron.done === true);
    check("발음 100점", ui.pron.score === 100, ui.pron.score);
    check("발음 점수 저장", store.pronRecord(drillId).tries === 1 && store.pronRecord(drillId).best === 100);
    check("스피킹 과제 완료", store.missionDay("2026-12-07").speak === true);
    tapText("목록으로");
    check("발음 목록 복귀", ui.view === "pron");

    /* 딕테이션 */
    clickNode(byClass("pron-entry").filter(function (n) { return txt(n).indexOf("딕테이션") >= 0; })[0], "딕테이션 열기");
    check("딕테이션 열림", ui.view === "dictation");
    var d = ui.dict;
    var guard2 = 0;
    while (!d.done && guard2 < 20) {
      guard2 += 1;
      var q2 = d.items[d.idx];
      var opts2 = byClass("pron-option");
      if (!opts2[q2.answer]) { check("딕테이션 보기 찾기", false); break; }
      opts2[q2.answer].click();
      var next2 = collect(ids.main).filter(function (n) {
        return n.tagName === "BUTTON" && (txt(n).indexOf("다음 문제") >= 0 || txt(n).indexOf("결과 보기") >= 0);
      })[0];
      if (next2) next2.click();
    }
    check("딕테이션 완주", d.done === true);
    check("딕테이션 100점", d.score === 100, d.score);
    var rec = store.dictRecord(d.items[0].item.id);
    check("딕테이션 기록 저장", rec.tries === 1 && rec.best === 100, rec.best);
    tapText("목록으로");
  }

  function shadowChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    g.KingPlan.setToday("2026-12-07");
    ui.view = "today";
    g.KingApp.render();
    var before = store.shadowTotal();
    var xpBefore = store.totalXp();
    var shadowTile = byClass("feature-tile").filter(function (n) { return txt(n).indexOf("쉐도잉") >= 0; })[0];
    clickNode(shadowTile, "쉐도잉 타일");
    check("쉐도잉 열림", ui.view === "shadow");
    tapText("1.0× 원어민");
    check("쉐도잉 1.0배속", ui.shadow.rate === 1, ui.shadow.rate);
    tapText("0.8× 천천히");
    check("쉐도잉 0.8배속", ui.shadow.rate === 0.8, ui.shadow.rate);
    var count = ui.shadow.queue.length;
    var guard = 0;
    while (!ui.shadow.done && guard < 10) {
      guard += 1;
      tapText("따라 말했어요");
    }
    check("쉐도잉 완료", ui.shadow.done === true);
    check("쉐도잉 기록 저장", store.shadowTotal() === before + count, store.shadowTotal() - before);
    check("쉐도잉 XP 지급", store.totalXp() > xpBefore, store.totalXp() - xpBefore);
    tapText("오늘로");
    check("오늘로 복귀", ui.view === "today");
  }

  function nativeChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    ui.view = "native";
    g.KingApp.render();
    check("원어민 표현 카드", byClass("native-card").length === g.KING_NATIVE.sets.length, byClass("native-card").length);
    var before = store.nativeSeenCount();
    var btns = byClass("round-btn-blue");
    clickNode(btns[0], "원어민 표현 듣기");
    check("원어민 표현 들음 기록", store.nativeSeenCount() === before + 1, store.nativeSeenCount() - before);
    ui.view = "today";
    g.KingApp.render();
  }

  function weekdayUiChecks() {
    var ui = g.KingApp.__ui;
    g.KingPlan.setToday("2026-12-06");
    ui.view = "today";
    g.KingApp.render();
    check("주말 안내 문구", txt(ids.main).indexOf("오늘은 주말이라 과제가 없어요") >= 0);
    check("주말엔 과제 체크 없음", byClass("daily-task").length === 0, byClass("daily-task").length);
    check("주말 스탬프", byClass("stamp").length === 7, byClass("stamp").length);

    g.KingPlan.setToday("2026-12-07");
    g.KingApp.render();
    check("평일 과제 3개", byClass("daily-task").length === 3, byClass("daily-task").length);
    check("평일 과제 모두 완료 표시", byClass("daily-task").filter(function (n) { return n.className.indexOf("is-done") >= 0; }).length === 3,
      byClass("daily-task").filter(function (n) { return n.className.indexOf("is-done") >= 0; }).length);

    var uncheck = byClass("daily-check")[0];
    clickNode(uncheck, "과제 체크 해제");
    check("과제 체크 토글", g.KingStore.missionDoneCount("2026-12-07") === 2, g.KingStore.missionDoneCount("2026-12-07"));
    clickNode(byClass("daily-check")[0], "과제 체크");
    check("과제 다시 체크", g.KingStore.missionDoneCount("2026-12-07") === 3);

    goTabId("진도");
    check("5영역 진단", byClass("area-row").length === 5, byClass("area-row").length);
    check("보완 영역 추천", byClass("weak-card").length === 1);
    var rep = g.KingPlan.report(g.KingStore.get(), g.KingStore.get().lang);
    check("진단 점수 0~100", rep.areas.every(function (a) { return a.score >= 0 && a.score <= 100; }));
    check("가장 약한 영역 선택", !!rep.weakest && rep.areas.every(function (a) { return a.score >= rep.weakest.score; }));
    g.KingPlan.setToday(null);
  }

  function sorituneChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var SR = g.KING_SORITUNE;
    g.KingPlan.setToday("2026-12-07");

    /* --- 자료 --- */
    check("소리블록 10개", SR.blocks.length === 10, SR.blocks.length);
    check("음소 짝 12쌍 이상", SR.earPairs.length >= 12, SR.earPairs.length);
    var bad = [];
    var seen = {};
    SR.blocks.forEach(function (b) {
      if (seen[b.id]) bad.push(b.id + ":dup");
      seen[b.id] = true;
      if (!b.topic || !b.emoji || !b.ko || !b.blocks || b.blocks.length < 2) bad.push(b.id + ":shape");
      var comp = SR.compose(b, {});
      (b.stress || []).forEach(function (w) {
        if (comp.text.toLowerCase().indexOf(String(w).toLowerCase()) < 0) bad.push(b.id + ":stress-" + w);
      });
      (b.breakAfter || []).forEach(function (i) {
        if (i < 0 || i >= b.blocks.length) bad.push(b.id + ":break");
      });
      (b.focus || []).forEach(function (f) {
        if (!f.text || comp.text.toLowerCase().indexOf(String(f.word).toLowerCase()) < 0) bad.push(b.id + ":focus-" + f.word);
      });
      b.blocks.forEach(function (bl) {
        if (!bl.text || !bl.ko) bad.push(b.id + ":block");
        (bl.alts || []).forEach(function (a) { if (!a.text || !a.ko) bad.push(b.id + ":alt"); });
      });
    });
    check("소리블록 자료 정합", bad.length === 0, bad.slice(0, 5).join(","));

    var earBad = [];
    var earIds = {};
    SR.earPairs.forEach(function (p) {
      if (earIds[p.id]) earBad.push(p.id + ":dup");
      earIds[p.id] = true;
      if (!p.a || !p.b || p.a === p.b) earBad.push(p.id + ":pair");
      if (!p.labelA || !p.labelB || !p.koA || !p.koB || !p.tip) earBad.push(p.id + ":field");
    });
    check("음소 짝 자료 정합", earBad.length === 0, earBad.slice(0, 5).join(","));

    var quiz = SR.buildEarQuiz(6);
    check("음소 퀴즈 6문제 생성", quiz.length === 6, quiz.length);
    check("음소 퀴즈 정답 정합", quiz.every(function (q) {
      var p = SR.earPairById(q.pairId);
      return !!p && (q.answer === 0 || q.answer === 1) && q.say === (q.answer === 0 ? p.a : p.b) &&
        q.options[0] === p.labelA && q.options[1] === p.labelB;
    }));

    var block = SR.blocks[0];
    var p1 = {};
    p1[1] = SR.nextPick(block, 1, p1);
    var firstB = SR.compose(block, p1).text;
    p1[1] = SR.nextPick(block, 1, p1);
    var secondB = SR.compose(block, p1).text;
    check("블록 교체 계산", firstB.indexOf("some tea") >= 0 && secondB.indexOf("some water") >= 0,
      firstB + " / " + secondB);
    check("블록 교체 개수", SR.changedCount({ 1: 1, 2: 0 }) === 1, SR.changedCount({ 1: 1, 2: 0 }));
    check("강세 낱말 표시", SR.tokens("I want to drink some coffee", ["want", "coffee"])
      .filter(function (t) { return t.stress; }).length === 2);

    /* --- 메뉴 --- */
    ui.view = "today";
    ui.sori = null;
    g.KingApp.render();
    var tile = byClass("sori-banner")[0];
    check("오늘 화면 소리튠 카드", !!tile && txt(tile).indexOf("소리튠") >= 0);
    clickNode(tile, "소리튠 카드");
    check("소리튠 메뉴 열림", ui.view === "soritune", ui.view);
    check("소리튠 메뉴 항목 3개", byClass("sori-entry").length === 3, byClass("sori-entry").length);
    check("소리튠 3단계 안내", byClass("sori-step-list").length === 1 && txt(first("sori-step-list")).indexOf("가려 듣기") >= 0);

    /* --- 1단계: 블라인드 리스닝 --- */
    var xpStart = store.totalXp();
    clickNode(byClass("sori-entry")[0], "블라인드 리스닝");
    check("블라인드 리스닝 열림", ui.view === "sorituneListen", ui.view);
    check("처음엔 자막 가림", byClass("sori-blind").length === 1 && ui.sori.listen.revealed === false);
    var locked = collect(ids.main).filter(function (n) {
      return n.tagName === "BUTTON" && txt(n).indexOf("스크립트 열기") >= 0;
    })[0];
    check("2번 전 스크립트 잠금", !!locked && locked.disabled === true);
    tapText("소리 듣기");
    tapText("소리 듣기");
    check("두 번 들은 기록", ui.sori.listen.plays === 2, ui.sori.listen.plays);
    tapText("스크립트 열기");
    check("스크립트 열림", ui.sori.listen.revealed === true);
    var scriptText = first("sori-script");
    var curSentence = store.unitOf("en", ui.sori.listen.unit).sentences[0];
    check("스크립트 문장 표시", txt(scriptText).indexOf(curSentence.text) >= 0);
    var missChips = byClass("sori-miss-chip");
    check("놓친 소리 3가지", missChips.length === 3, missChips.length);
    missChips[0].click();
    missChips[1].click();
    check("놓친 소리 기록", Object.keys(ui.sori.listen.misses).length === 2, Object.keys(ui.sori.listen.misses).length);
    check("놓친 소리 안내", txt(first("sori-miss-hint")).indexOf("집중") >= 0);
    tapText("다시 듣기");
    check("다시 듣기 기록", ui.sori.listen.again === 1, ui.sori.listen.again);

    var recButton = collect(ids.main).filter(function (n) {
      return n.tagName === "BUTTON" && txt(n).indexOf("녹음 시작") >= 0;
    })[0];
    check("내 목소리 녹음 버튼", !!recButton);
    if (recButton) recButton.click();
    check("녹음 미지원 안내", ui.soriRec && ui.soriRec.status === "unsupported", ui.soriRec && ui.soriRec.status);
    check("녹음 폴백 문구", !!first("sori-rec-note"));

    var guard = 0;
    while (ui.view === "sorituneListen" && !ui.sori.listen.done && guard < 30) {
      guard += 1;
      if (!ui.sori.listen.revealed) {
        tapText("소리 듣기");
        tapText("소리 듣기");
        tapText("스크립트 열기");
      }
      var nxt = collect(ids.main).filter(function (n) {
        return n.tagName === "BUTTON" && (txt(n).indexOf("다음 문장") >= 0 || txt(n).indexOf("마치기") >= 0);
      })[0];
      if (!nxt) { check("다음 문장 버튼", false); break; }
      nxt.click();
    }
    check("블라인드 리스닝 완주", ui.sori.listen.done === true);
    check("블라인드 완료 XP +10", store.totalXp() === xpStart + 10, store.totalXp() - xpStart);
    check("블라인드 5문장 기록", store.soriListenDoneCount("en") === 5, store.soriListenDoneCount("en"));
    check("블라인드 결과 화면", txt(ids.main).indexOf("소리튜닝 완료") >= 0);

    /* --- 2단계: 소리블록 --- */
    tapText("소리튠으로");
    check("소리튠 메뉴 복귀", ui.view === "soritune", ui.view);
    clickNode(byClass("sori-entry")[1], "소리블록");
    check("소리블록 열림", ui.view === "sorituneBlock", ui.view);
    check("블록 칩 10개", byClass("sori-item-chip").length === 10, byClass("sori-item-chip").length);
    check("블록 3개 조립", byClass("sori-block").length === 3, byClass("sori-block").length);
    check("강세 표시", byClass("sori-token").filter(function (n) { return n.className.indexOf("is-stress") >= 0; }).length === 2);
    check("숨 쉬기 표시", byClass("sori-breath").length === 1);
    var lineBefore = txt(first("sori-line"));
    var swap = byClass("sori-block").filter(function (n) { return n.className.indexOf("is-swap") >= 0; })[0];
    clickNode(swap, "블록 교체");
    var lineAfter = txt(first("sori-line"));
    check("블록 교체 반영", lineBefore !== lineAfter && lineAfter.indexOf("some tea") >= 0, lineBefore + " → " + lineAfter);
    check("바뀐 블록 표시", byClass("sori-block").some(function (n) { return n.className.indexOf("is-changed") >= 0; }));
    var xpBlock = store.totalXp();
    tapText("새 문장 듣기");
    check("소리블록 첫 재생 XP +5", store.totalXp() === xpBlock + 5, store.totalXp() - xpBlock);
    check("소리블록 완료 기록", store.soriBlockDoneCount() === 1, store.soriBlockDoneCount());
    tapText("새 문장 듣기");
    check("소리블록 XP 중복 없음", store.totalXp() === xpBlock + 5, store.totalXp() - xpBlock);
    var focusChip = byClass("sori-focus-chip")[0];
    clickNode(focusChip, "강조 위치");
    check("강조 위치 표시", byClass("sori-token").some(function (n) { return n.className.indexOf("is-focus") >= 0; }));
    check("강조 뉘앙스 팁", txt(first("sori-focus-text")).length > 10);
    var resetBtn = byClass("sori-reset")[0];
    clickNode(resetBtn, "블록 초기화");
    check("블록 초기화", txt(first("sori-line")) === lineBefore, txt(first("sori-line")));

    /* --- 3단계: 음소 귀 구별 --- */
    ui.view = "soritune";
    g.KingApp.render();
    clickNode(byClass("sori-entry")[2], "음소 퀴즈");
    check("음소 퀴즈 안내", ui.view === "sorituneEar" && !ui.sori.ear.quiz);
    check("연습할 소리 짝 목록", byClass("sori-pair").length === SR.earPairs.length, byClass("sori-pair").length);
    check("짝마다 듣기 버튼", byClass("sori-pair-play").length === SR.earPairs.length * 2, byClass("sori-pair-play").length);
    tapText("6문제 시작");
    check("음소 퀴즈 시작", !!ui.sori.ear.quiz && ui.sori.ear.quiz.length === 6, ui.sori.ear.quiz && ui.sori.ear.quiz.length);
    check("글자 가림 안내", txt(ids.main).indexOf("글자 가림") >= 0);
    check("보기 2개", byClass("sori-ear-option").length === 2, byClass("sori-ear-option").length);
    var guard2 = 0;
    while (!ui.sori.ear.done && guard2 < 20) {
      guard2 += 1;
      var q = ui.sori.ear.quiz[ui.sori.ear.idx];
      var opts = byClass("sori-ear-option");
      if (!opts[q.answer]) { check("음소 보기 찾기", false); break; }
      opts[q.answer].click();
      check("음소 정답 표시", byClass("sori-ear-option").some(function (n) { return n.className.indexOf("is-correct") >= 0; }));
      check("음소 듣는 법 팁", txt(first("sori-ear-tip")).length > 10);
      var nextBtn = collect(ids.main).filter(function (n) {
        return n.tagName === "BUTTON" && (txt(n).indexOf("다음 문제") >= 0 || txt(n).indexOf("결과 보기") >= 0);
      })[0];
      if (!nextBtn) { check("음소 다음 버튼", false); break; }
      nextBtn.click();
    }
    check("음소 퀴즈 완주", ui.sori.ear.done === true);
    check("음소 100점", ui.sori.ear.score === 100, ui.sori.ear.score);
    check("음소 최고점 저장", store.soriEarRecord().best === 100 && store.soriEarRecord().tries === 1,
      store.soriEarRecord().best + "/" + store.soriEarRecord().tries);
    check("음소 결과 화면", txt(ids.main).indexOf("음소 귀 구별 완료") >= 0);

    /* --- 통합 --- */
    var listeningArea = g.KingPlan.report(store.get(), "en").areas.filter(function (a) { return a.id === "listening"; })[0];
    check("진단 듣기 추천이 소리튠", listeningArea && listeningArea.action === "soritune", listeningArea && listeningArea.action);
    ui.view = "pron";
    g.KingApp.render();
    check("발음 특강에 소리튠 카드", byClass("pron-entry").some(function (n) { return txt(n).indexOf("소리튠") >= 0; }));
    ui.view = "today";
    ui.sori = null;
    g.KingApp.render();
    check("기존 탭 그대로", byClass("tab", ids.tabbar).length === 5, byClass("tab", ids.tabbar).length);
    g.KingPlan.setToday(null);
  }

  function sheetSipChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    var SH = g.KING_SHEET;

    /* --- 생성기 --- */
    var mix = SH.build("en", "mixed", 20);
    check("학습지 혼합 20문항", mix.items.length === 20, mix.items.length);
    var kinds = {};
    mix.items.forEach(function (it) { kinds[it.kind] = (kinds[it.kind] || 0) + 1; });
    check("혼합에 단어·빈칸·원어민", !!kinds.word && !!kinds.blank && !!kinds.native, JSON.stringify(kinds));
    var bad = mix.items.filter(function (it) {
      return !it.answer || !it.choices || it.choices.length !== 4 || it.choices.indexOf(it.answer) < 0;
    });
    check("모든 문항 정답·보기 4개", bad.length === 0, bad.length);
    var zhMix = SH.build("zh", "native", 10);
    check("중국어 원어민 유형은 혼합으로", zhMix.type === "mixed" && zhMix.items.length === 10, zhMix.type);
    var jaBlank = SH.build("ja", "blank", 15);
    check("일본어 빈칸 15문항", jaBlank.items.length === 15 &&
      jaBlank.items.every(function (it) { return it.prompt.indexOf("______") >= 0; }), jaBlank.items.length);
    var enWord = SH.build("en", "word", 15);
    check("영어 단어 15문항", enWord.items.length === 15 &&
      enWord.items.every(function (it) { return it.kind === "word" && it.writing; }), enWord.items.length);
    var nat = SH.build("en", "native", 12);
    check("원어민 비교 12문항", nat.items.length === 12, nat.items.length);

    /* --- 학습지 화면 --- */
    g.KingApp.openSheet({ lang: "en", type: "word", count: 10 });
    check("학습지 화면 열림", ui.view === "sheet");
    check("문제지 10문항", byClass("ls-q").length === 10, byClass("ls-q").length);
    check("정답지 10줄", byClass("lsk-row").length === 10, byClass("lsk-row").length);
    check("빠른 채점 10칸", byClass("lsg-btn").length === 10, byClass("lsg-btn").length);
    check("이름·날짜·점수 칸", byClass("ls-meta").length === 1);
    check("인쇄 버튼", txt(ids.main).indexOf("인쇄 / PDF 저장") >= 0);
    check("정답지는 따로 한 장", byClass("ls-key").length === 1);

    var before = store.sip.all().length;
    g.KingApp.markSheet(0, true);
    g.KingApp.markSheet(3, true);
    check("틀린 번호 표시", byClass("lsg-btn").filter(function (n) {
      return String(n.className).indexOf("is-wrong") >= 0;
    }).length === 2);
    g.KingApp.saveSheetGrade();
    check("학습지 오답 2개 복습 등록", store.sip.all().length === before + 2, store.sip.all().length - before);
    var added = store.sip.all().filter(function (w) { return w.source === "sheet"; });
    check("복습 1일 단계로 시작", added.every(function (w) { return w.stage === 0; }));
    check("다음 복습은 내일", added.every(function (w) {
      return Math.round((w.nextReviewAt - store.sip.now()) / 86400000) === 1;
    }), added.map(function (w) { return Math.round((w.nextReviewAt - store.sip.now()) / 86400000); }).join(","));
    check("앱 퀴즈·학습지 복습 항목 모양", added.every(function (w) {
      return !!w.id && !!w.answer && w.choices.length === 4 && w.choices.indexOf(w.answer) >= 0;
    }));

    /* --- 하루 뒤 홈 카드 --- */
    store.sip.shiftClock(86400000);
    ui.view = "today";
    g.KingApp.render();
    check("홈에 간격 반복 카드", byClass("sip-card").length === 1);
    check("카드 제목에 문제 수", txt(first("sip-card")).indexOf("오늘의 간격 반복 복습") >= 0 &&
      txt(first("sip-card")).indexOf("문제") >= 0, txt(first("sip-card")));
    check("홈에 학습지 뽑기 배너", byClass("print-banner").length === 1);

    /* --- 복습 화면: 맞히면 3일 단계 --- */
    var due = store.sip.allDue(20);
    check("오늘 복습할 문제", due.length >= 2, due.length);
    var target = due[0];
    g.KingApp.startSip();
    check("복습 화면 열림", ui.view === "sip");
    check("복습 보기 4개", byClass("sip-option").length === 4, byClass("sip-option").length);
    var run = g.KingApp.sipRun();
    var ansIdx = run.items[0].choices.indexOf(run.items[0].answer);
    var opts = byClass("sip-option");
    if (opts[ansIdx]) opts[ansIdx].click();
    check("맞히면 정답 표시", byClass("sip-verdict").length === 1 &&
      String(first("sip-verdict").className).indexOf("is-good") >= 0);
    var after = store.sip.all().filter(function (w) { return w.id === target.id; })[0];
    check("정답이면 3일 단계", !!after && after.stage === 1, after && after.stage);
    check("다음 복습 3일 뒤", !!after &&
      Math.round((after.nextReviewAt - store.sip.now()) / 86400000) === 3,
      after && Math.round((after.nextReviewAt - store.sip.now()) / 86400000));

    var guard = 0;
    while (ui.view === "sip" && guard < 30) {
      guard += 1;
      var rr = g.KingApp.sipRun();
      if (!rr) break;
      var item = rr.items[rr.idx];
      var os = byClass("sip-option");
      var ai = item.choices.indexOf(item.answer);
      if (os[ai]) os[ai].click();
      var nb = collect(ids.main).filter(function (n) {
        return n.tagName === "BUTTON" &&
          (txt(n).indexOf("다음 문제") >= 0 || txt(n).indexOf("결과 보기") >= 0);
      })[0];
      if (!nb) { check("복습 다음 버튼", false); break; }
      nb.click();
    }
    check("복습 완주", ui.view === "sipResult", ui.view);

    /* --- 틀리면 1일로 --- */
    store.sip.shiftClock(4 * 86400000);
    ui.view = "today";
    g.KingApp.render();
    var due2 = store.sip.allDue(20);
    if (!due2.length) {
      check("복습 다시 열림", false, "대기 없음");
    } else {
      var victim = due2[0];
      g.KingApp.startSip();
      var r2 = g.KingApp.sipRun();
      var it2 = r2.items[0];
      var o2 = byClass("sip-option");
      var wi = -1;
      it2.choices.forEach(function (c, i) { if (wi < 0 && String(c) !== String(it2.answer)) wi = i; });
      if (o2[wi]) o2[wi].click();
      var after2 = store.sip.all().filter(function (w) { return w.id === victim.id; })[0];
      check("틀리면 1일로 초기화", !!after2 && after2.stage === 0 && after2.lapses >= 1,
        after2 && (after2.stage + "/" + after2.lapses));
      check("틀린 문제는 내일 다시", !!after2 &&
        Math.round((after2.nextReviewAt - store.sip.now()) / 86400000) === 1,
        after2 && Math.round((after2.nextReviewAt - store.sip.now()) / 86400000));
      ui.view = "today";
      ui.sipRun = null;
      g.KingApp.render();
    }

    /* --- 30일 단계 통과 = 졸업 --- */
    var any = store.sip.all()[0];
    if (any) {
      any.stage = 4;
      any.nextReviewAt = store.sip.now() - 1000;
      store.save();
      var gradBefore = store.sip.graduated();
      var res = store.sip.apply(any.id, true);
      check("30일 단계 맞히면 졸업", !!res && res.graduated === true && !store.get().sip.items[any.id]);
      check("졸업 수 기록", store.sip.graduated() === gradBefore + 1, store.sip.graduated());
    }

    /* --- 앱 퀴즈 오답도 복습에 --- */
    store.sip.shiftClock(0);
    goTabId("문제은행");
    tapText("문제은행");
    var goBtn = collect(ids.main).filter(function (n) {
      return n.tagName === "BUTTON" && txt(n).indexOf("문항 풀기") >= 0;
    })[0];
    check("문제은행 풀기 버튼", !!goBtn);
    var quizBefore = store.sip.all().filter(function (w) { return w.source === "quiz"; }).length;
    if (goBtn) {
      goBtn.click();
      var qrun = ui.run;
      var q0 = qrun && qrun.questions[0];
      if (q0 && q0.options) {
        var oi = -1;
        q0.options.forEach(function (o, i) { if (!o.correct && oi < 0) oi = i; });
        var ob = byClass("option-btn");
        if (ob[oi]) ob[oi].click();
        var fb = runFootBtn();
        if (fb) fb.click();
      }
      check("앱 퀴즈 오답도 복습 등록",
        store.sip.all().filter(function (w) { return w.source === "quiz"; }).length > quizBefore,
        store.sip.all().filter(function (w) { return w.source === "quiz"; }).length - quizBefore);
      answerRun(true);
      tapText("문제은행으로");
    }
    store.sip.shiftClock(0);
  }

  /* ---------- 11. 1:1 롤플레이 · 즉각 교정 · 복습 큐 ---------- */
  function roleplayDataChecks() {
    var R = g.KING_ROLEPLAY;
    check("롤플레이 시나리오 9개 이상", R.scenarios.length >= 9, R.scenarios.length);
    var bad = [];
    var ids = {};
    var tracks = {};
    R.scenarios.forEach(function (s) {
      if (ids[s.id]) bad.push(s.id + ":dup");
      ids[s.id] = true;
      if (!s.track || !s.emoji || !s.title || !s.place || !s.goal || !s.level) bad.push(s.id + ":field");
      tracks[s.track] = true;
      if (!s.turns || s.turns.length < 3 || s.turns.length > 4) bad.push(s.id + ":turns=" + (s.turns || []).length);
      (s.turns || []).forEach(function (t, ti) {
        if (!t.npc || !t.npcKo || !t.tip) bad.push(s.id + ":" + ti + ":field");
        if (!t.options || t.options.length !== 3) bad.push(s.id + ":" + ti + ":opt=" + (t.options || []).length);
        var okCount = 0;
        var seen = {};
        (t.options || []).forEach(function (o) {
          if (!o.text || !o.ko) bad.push(s.id + ":" + ti + ":option");
          if (o.ok) okCount += 1;
          else if (!o.why) bad.push(s.id + ":" + ti + ":why");
          if (seen[o.text]) bad.push(s.id + ":" + ti + ":dupopt");
          seen[o.text] = true;
        });
        if (okCount !== 1) bad.push(s.id + ":" + ti + ":ok=" + okCount);
      });
    });
    check("롤플레이 자료 정합", bad.length === 0, bad.slice(0, 6).join(","));
    check("일상·여행·비즈니스 세 트랙", Object.keys(tracks).length === 3 && !!tracks.daily && !!tracks.travel && !!tracks.business,
      Object.keys(tracks).join(","));
    check("트랙마다 3개 이상", R.byTrack("daily").length >= 3 && R.byTrack("travel").length >= 3 && R.byTrack("business").length >= 3,
      R.byTrack("daily").length + "/" + R.byTrack("travel").length + "/" + R.byTrack("business").length);
    check("자연스러운 표현 하나", R.naturalOf(R.scenarios[0].turns[0]).ok === true);
    check("트랙 추천 시나리오", R.recommended("travel", {}).track === "travel" && R.recommended("business", {}).track === "business");
    check("영어 전용 안내", typeof R.note === "string" && R.note.indexOf("영어") >= 0, R.note);
  }

  function roleplayUiChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    var R = g.KING_ROLEPLAY;
    g.KingPlan.setToday("2026-12-07");
    ui.view = "today";
    g.KingApp.render();

    var tile = byClass("feature-tile").filter(function (n) { return txt(n).indexOf("1:1 롤플레이") >= 0; })[0];
    check("오늘 화면 롤플레이 타일", !!tile);
    check("오늘 화면 롤플레이 배너", byClass("rp-banner").length === 2 && !!byId("rpBanner") && !!byId("mateBanner"),
      byClass("rp-banner").length);
    check("배너에 추천 시나리오", !!byId("rpBanner") && txt(byId("rpBanner")).indexOf("추천:") >= 0, txt(byId("rpBanner")).slice(0, 40));
    clickNode(tile, "롤플레이 타일");
    check("롤플레이 목록", ui.view === "roleplay", ui.view);
    check("시나리오 목록 전체", byClass("rp-row").length === R.scenarios.length, byClass("rp-row").length);

    g.KingApp.startRoleplay("rp-daily-cafe");
    check("롤플레이 대화 열림", ui.view === "roleplayTalk", ui.view);
    check("상단 제목", txt(ids.topbar).indexOf("1:1 롤플레이") >= 0);
    var run = g.KingApp.roleplayRun();
    check("첫 턴 시작", !!run && run.turn === 0 && run.locked === false);
    var s = R.byId("rp-daily-cafe");
    var t0 = s.turns[0];
    var nat0 = R.naturalOf(t0);
    var natIdx = R.naturalIndex(t0);
    check("원어민 대사·뜻", txt(first("rp-line")).indexOf(t0.npc) >= 0 && txt(first("rp-line")).indexOf(t0.npcKo) >= 0);
    check("응답 보기 3개", byClass("rp-option").length === 3, byClass("rp-option").length);

    /* 어색한 표현 → 즉각 교정 + 복습 큐 자동 등록 */
    var wrongIdx = natIdx === 0 ? 1 : 0;
    var wrongOpt = t0.options[wrongIdx];
    var sipBefore = store.sip.all().length;
    var corrBefore = store.roleplay.corrections().length;
    byClass("rp-option")[wrongIdx].click();
    check("즉각 교정 카드", byClass("rp-feedback").length === 1, byClass("rp-feedback").length);
    var fb = first("rp-feedback");
    check("교정 카드 = 내 표현 vs 교정 표현", !!fb && txt(fb).indexOf(wrongOpt.text) >= 0 && txt(fb).indexOf(nat0.text) >= 0);
    check("어색한 이유 한 줄", !!fb && txt(fb).indexOf("왜 어색할까요") >= 0);
    check("교정 카드에 원어민 듣기", !!byId("rpListenFix", fb));
    check("교정 카드에 따라 말하기·녹음", !!first("sori-rec", fb));
    check("어색한 표현은 복습 큐로", store.sip.all().length === sipBefore + 1 &&
      store.sip.all().some(function (w) { return w.source === "roleplay" && w.answer === nat0.text; }),
      store.sip.all().length - sipBefore);
    var sipItem = store.sip.items("en").filter(function (w) { return w.id === "rp-daily-cafe-t0"; })[0];
    check("복습 항목 = 3개 보기·내일부터", !!sipItem && sipItem.choices.length === 3 &&
      sipItem.choices.indexOf(nat0.text) >= 0 && sipItem.stage === 0 &&
      Math.round((sipItem.nextReviewAt - store.sip.now()) / 86400000) === 1,
      sipItem && sipItem.stage);
    check("교정 기록 저장", store.roleplay.corrections().length === corrBefore + 1 &&
      store.roleplay.corrections()[0].fix === nat0.text && store.roleplay.corrections()[0].mine === wrongOpt.text);

    clickNode(byId("rpNext", fb), "다음 대사로");
    check("다음 턴으로", g.KingApp.roleplayRun().turn === 1, g.KingApp.roleplayRun().turn);

    /* 자연스러운 표현 → 칭찬 카드, 저절로는 복습에 안 들어감 */
    var t1 = s.turns[1];
    var n1 = R.naturalIndex(t1);
    var sipBefore2 = store.sip.all().length;
    byClass("rp-option")[n1].click();
    var fb2 = first("rp-feedback");
    check("자연스러운 표현 고르면 칭찬 카드", !!fb2 && String(fb2.className).indexOf("is-good") >= 0);
    check("맞히면 복습 자동 등록 없음", store.sip.all().length === sipBefore2, store.sip.all().length - sipBefore2);

    /* 복습에 담기 토글 */
    clickNode(byId("rpSip", fb2), "복습에 담기");
    check("복습에 담기", store.sip.items("en").some(function (w) { return w.id === "rp-daily-cafe-t1"; }));
    var fb3 = first("rp-feedback");
    check("담김 표시", !!fb3 && txt(byId("rpSip", fb3)).indexOf("담김") >= 0, txt(byId("rpSip", fb3)));
    clickNode(byId("rpSip", fb3), "복습에서 빼기");
    check("복습에서 빼기", !store.sip.items("en").some(function (w) { return w.id === "rp-daily-cafe-t1"; }));

    /* 끝까지 완주 → 완료 기록 + XP */
    var xpBefore = store.totalXp();
    var guard = 0;
    while (!g.KingApp.roleplayRun().done && guard < 12) {
      guard += 1;
      var rr = g.KingApp.roleplayRun();
      if (!rr.locked) {
        var turn = s.turns[rr.turn];
        var ni = R.naturalIndex(turn);
        var opts = byClass("rp-option");
        if (!opts[ni]) { check("롤플레이 보기 찾기", false, rr.turn); break; }
        opts[ni].click();
      }
      var nb = byId("rpNext");
      if (!nb) { check("롤플레이 다음 버튼", false, rr.turn); break; }
      nb.click();
    }
    check("시나리오 완주", g.KingApp.roleplayRun().done === true);
    check("완료 기록 저장", store.roleplay.run("rp-daily-cafe").done === true);
    check("완료 XP +10", store.totalXp() === xpBefore + 10, store.totalXp() - xpBefore);
    check("결과 카드", byClass("rp-result").length === 1);
    check("완료 시나리오 수", store.roleplay.doneCount() === 1, store.roleplay.doneCount());
    tapText("오늘로");
    check("오늘 화면 복귀", ui.view === "today", ui.view);
    check("타일에 완료 수", txt(byClass("feature-tile").filter(function (n) { return txt(n).indexOf("1:1 롤플레이") >= 0; })[0]).indexOf("1 /") >= 0);

    /* 저장·복구 */
    var saved = JSON.parse(g.localStorage.getItem(store.KEY) || "{}");
    check("롤플레이 상태 저장", !!(saved.roleplay && saved.roleplay.runs["rp-daily-cafe"] && saved.roleplay.runs["rp-daily-cafe"].done &&
      saved.roleplay.corrected.length >= 1));
    store.load();
    check("롤플레이 기록 다시 불러오기", store.roleplay.run("rp-daily-cafe").done === true && store.roleplay.corrections().length >= 1);
    var snap = g.localStorage.getItem(store.KEY);
    var obj = JSON.parse(snap);
    obj.roleplay = {
      runs: { bad: { done: "yes", turns: "x", correct: -3, total: "z" } },
      corrected: [{ fix: "" }, { fix: "Could I get a large Americano, please?", mine: "Give me.", tip: "t", scenario: "카페 주문", turn: 2 }],
      last: 7
    };
    g.localStorage.setItem(store.KEY, JSON.stringify(obj));
    store.load();
    check("롤플레이 저장 정리", store.roleplay.run("bad").done === true && store.roleplay.run("bad").turns === 0 &&
      store.roleplay.corrections().length === 1 && store.get().roleplay.last === null,
      store.roleplay.corrections().length + "/" + store.roleplay.run("bad").turns);
    g.localStorage.setItem(store.KEY, snap);
    store.load();
  }

  /* ---------- 12. 플래너 오늘의 처방 ---------- */
  function plannerRxChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    g.KingPlan.setToday("2026-12-07");
    ui.view = "today";
    g.KingApp.render();

    check("플래너 처방 카드", byClass("planner-card").length === 1, byClass("planner-card").length);
    var rx = g.KingApp.prescription();
    var weakest = g.KingPlan.report(store.get(), store.get().lang).weakest;
    check("처방 = 가장 약한 영역", rx.area.id === weakest.id && rx.headline.indexOf(weakest.name) === 0, rx.area.id);
    check("처방 동작", ["shadow", "ear", "roleplay", "sip", "words"].indexOf(rx.action) >= 0, rx.action);
    check("바로 처방 연습하기 버튼", !!byId("rxGo") && txt(byId("rxGo")).indexOf("바로 처방 연습하기") >= 0);
    check("방금 교정 문장 표시", !!byId("plannerFix") && txt(byId("plannerFix")).indexOf("방금 교정한 문장") >= 0);
    check("처방 카드에 내 표현도", !!byId("plannerFix") && txt(byId("plannerFix")).indexOf("내가 고른 표현") >= 0);

    var dest = { shadow: "shadow", ear: "sorituneEar", roleplay: "roleplayTalk", sip: "sip", words: "words" };
    var expect = rx.action === "sip" && rx.sipDue === 0 ? "words" : rx.action;
    clickNode(byId("rxGo"), "바로 처방 연습하기");
    check("처방 버튼이 약한 영역 훈련으로 이동", ui.view === (dest[expect] || expect), rx.action + " -> " + ui.view);
    if (ui.view === "sorituneEar") {
      check("처방이 음소 퀴즈를 시작", !!g.KingApp.__ui.sori && !!g.KingApp.__ui.sori.ear.quiz);
    }

    ui.view = "today";
    ui.sori = null;
    g.KingApp.render();

    /* 순수 로직: 교정·복습 대기·오답을 읽는지 */
    var now = Date.now();
    var fake = {
      mastered: {}, progress: {}, exams: {}, chain: {}, shadow: { total: 0 }, pron: {}, dict: {},
      words: { mastered: {} }, sip: { items: {}, graduated: 0 }, wrong: {}, roleplay: { corrected: [], runs: {} }
    };
    var p1 = g.KingPlan.prescribe(fake, "en", now);
    check("점수 없는 상태도 처방", !!p1.area && p1.headline.length > 2 && ["shadow", "ear", "roleplay", "sip", "words"].indexOf(p1.action) >= 0, p1.action);
    fake.sip.items = { x: { id: "x", lang: "en", answer: "a", choices: ["a", "b"], nextReviewAt: now - 1000 } };
    check("복습 대기 세기", g.KingPlan.sipDueCount(fake, now) === 1, g.KingPlan.sipDueCount(fake, now));
    fake.roleplay.corrected = [{ id: "c1", fix: "Could I get a large Americano?", mine: "Give me a large Americano.", tip: "주문은 Could I get", at: "2026-12-07T09:00:00.000Z" }];
    var p2 = g.KingPlan.prescribe(fake, "en", now);
    check("처방이 교정 문장을 읽음", !!p2.correction && p2.correction.fix.indexOf("Could I get") === 0, p2.correction && p2.correction.fix);
    fake.wrong = { k: { key: "k", lang: "en", unitId: "en-01", unitNo: 1, sentenceId: "en-01-1", type: "quiz", count: 2, at: "2026-12-07T10:00:00.000Z" } };
    var p3 = g.KingPlan.prescribe(fake, "en", now);
    check("처방이 최근 오답을 읽음", !!p3.wrong && p3.wrong.sentenceId === "en-01-1" && p3.wrong.text.length > 0, p3.wrong && p3.wrong.text);
  }

  /* ---------- 13. 메아리 코칭 · 1분 수업 리포트 ---------- */
  function echoCoachingChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    var R = g.KING_ROLEPLAY;
    g.KingPlan.setToday("2026-12-07");

    store.setPref("rpMode", "instant");
    g.KingApp.openRoleplay();
    check("롤플레이 화면 모드 전환", !!byId("rpModeInstant") && !!byId("rpModeEcho"));
    check("기본은 바로 코칭", g.KingApp.roleplayMode() === "instant" && txt(byId("rpModeInstant")).indexOf("바로 코칭") >= 0);
    clickNode(byId("rpModeEcho"), "메아리 코칭");
    check("메아리 코칭 선택", g.KingApp.roleplayMode() === "echo" && store.get().prefs.rpMode === "echo");
    check("모드 선택 저장", JSON.parse(g.localStorage.getItem(store.KEY)).prefs.rpMode === "echo");

    /* 어색한 표현 → 교정 카드 없이 코치가 되받아치고 다음 턴으로 */
    g.KingApp.startRoleplay("rp-daily-store");
    check("메아리 모드로 시작", ui.view === "roleplayTalk" && g.KingApp.roleplayRun().mode === "echo", g.KingApp.roleplayRun().mode);
    check("대화 화면에 모드 표시", !!byId("rpModes") && txt(byId("rpModeEcho")).indexOf("메아리 코칭") >= 0);
    var s = R.byId("rp-daily-store");
    var t0 = s.turns[0];
    var nat0 = R.naturalOf(t0);
    var wrongIdx = R.naturalIndex(t0) === 0 ? 1 : 0;
    var corrBefore = store.roleplay.corrections().length;
    byClass("rp-option")[wrongIdx].click();
    check("메아리: 교정 카드로 멈추지 않음", byClass("rp-feedback").length === 0, byClass("rp-feedback").length);
    check("메아리: 바로 다음 턴", g.KingApp.roleplayRun().turn === 1, g.KingApp.roleplayRun().turn);
    var coachLine = byClass("rp-line").filter(function (n) { return n.className.indexOf("is-coach") >= 0; })[0];
    check("메아리: 코치가 되받아침", !!coachLine && txt(coachLine).indexOf("You mean") >= 0, coachLine && txt(coachLine).slice(0, 50));
    var echoSay = first("rp-echo-say");
    check("메아리: 자연스러운 문장 포함", !!echoSay && txt(echoSay).indexOf(nat0.text.replace(/[.!?]+$/, "")) >= 0, echoSay && txt(echoSay));
    check("메아리: 교정 기록 저장", store.roleplay.corrections().length === corrBefore + 1 &&
      store.roleplay.corrections()[0].fix === nat0.text && store.roleplay.corrections()[0].fixKo === nat0.ko,
      store.roleplay.corrections()[0] && store.roleplay.corrections()[0].fixKo);
    check("메아리: 복습 큐 자동 등록", store.sip.items("en").some(function (w) { return w.id === "rp-daily-store-t0"; }));
    check("메아리: 턴이 바뀌면 힌트 닫힘", ui.rpHint === null);

    /* 맞힌 턴도 흐름을 끊지 않고 칭찬 메아리로 */
    var t1 = s.turns[1];
    byClass("rp-option")[R.naturalIndex(t1)].click();
    check("메아리: 맞힌 턴도 다음 턴으로", byClass("rp-feedback").length === 0 && g.KingApp.roleplayRun().turn === 2,
      g.KingApp.roleplayRun().turn);
    check("메아리: 칭찬 메아리", byClass("rp-line").filter(function (n) { return n.className.indexOf("is-coach") >= 0; }).length === 2);

    var guard = 0;
    while (!g.KingApp.roleplayRun().done && guard < 12) {
      guard += 1;
      var rr = g.KingApp.roleplayRun();
      var opts = byClass("rp-option");
      var ni = R.naturalIndex(s.turns[rr.turn]);
      if (!opts[ni]) { check("메아리 보기 찾기", false, rr.turn); break; }
      opts[ni].click();
    }
    check("메아리: 시나리오 완주", g.KingApp.roleplayRun().done === true);
    check("메아리: 완료 기록 저장", store.roleplay.run("rp-daily-store").done === true);

    /* 📋 1분 수업 리포트 */
    check("수업 리포트 화면", !!byId("rpReport") && txt(byId("rpReport")).indexOf("1분 수업 리포트") >= 0);
    check("리포트: 점수", !!byId("rpReportScore") && txt(byId("rpReportScore")).indexOf("/") >= 0, txt(byId("rpReportScore")));
    check("리포트: 교정된 문장 목록", byClass("rp-report-fix").length === 1 &&
      txt(first("rp-report-fix")).indexOf(nat0.text) >= 0, byClass("rp-report-fix").length);
    check("리포트: 내가 고른 표현도", txt(first("rp-report-fix")).indexOf("내 표현") >= 0);
    check("리포트: 핵심 팁", byClass("rp-report-tip").length >= 1, byClass("rp-report-tip").length);
    check("리포트: 원어민 TTS 듣기", !!byId("rpReportListen") && byClass("rp-play").length >= 1);
    check("리포트: 한국어 힌트 사용 수", txt(byId("rpReport")).indexOf("한국어 힌트") >= 0);
    store.sip.remove("rp-daily-store-t0");
    g.KingApp.render();
    check("리포트: 교정 문장 모두 복습에 담기 버튼", !!byId("rpAddAll") && txt(byId("rpAddAll")).indexOf("모두 복습에 담기") >= 0,
      txt(byId("rpAddAll")));
    clickNode(byId("rpAddAll"), "교정 문장 모두 복습에 담기");
    check("리포트에서 모두 복습에 담기", store.sip.items("en").some(function (w) { return w.id === "rp-daily-store-t0"; }));
    check("담김 표시", txt(byId("rpAddAll")).indexOf("담김") >= 0, txt(byId("rpAddAll")));

    tapText("오늘로");
    check("리포트에서 오늘로", ui.view === "today", ui.view);

    /* 바로 코칭으로 돌아가면 기존 카드 */
    store.setPref("rpMode", "instant");
    g.KingApp.startRoleplay("rp-daily-directions");
    var d = R.byId("rp-daily-directions");
    var w2 = R.naturalIndex(d.turns[0]) === 0 ? 1 : 0;
    byClass("rp-option")[w2].click();
    check("바로 코칭: 교정 카드", byClass("rp-feedback").length === 1);
    check("바로 코칭: 다음 버튼 기다림", g.KingApp.roleplayRun().locked === true);
    ui.rpRun = null;
    ui.view = "today";
    g.KingApp.render();
  }

  /* ---------- 14. 💬 한국어 힌트 도우미 ---------- */
  function koreanHintChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    var R = g.KING_ROLEPLAY;
    var bad = [];
    R.scenarios.forEach(function (s) {
      s.turns.forEach(function (t, i) {
        var h = t.hints || [];
        if (h.length < 2 || h.length > 3) bad.push(s.id + ":" + i + ":" + h.length);
        var seen = {};
        h.forEach(function (x) {
          if (!x.ko || !x.en || !x.mean) bad.push(s.id + ":" + i + ":field");
          if (seen[x.en]) bad.push(s.id + ":" + i + ":dup");
          seen[x.en] = true;
        });
      });
    });
    check("턴마다 한국어 힌트 2~3개", bad.length === 0, bad.slice(0, 5).join(","));
    check("메이트 대본도 힌트 포함", R.buildMate("jeremy", { roleplay: { runs: {}, corrected: [] } }, "daily").turns.every(function (t) {
      return t.hints && t.hints.length >= 2;
    }));

    UI_MODE_ECHO(store);
    g.KingApp.startRoleplay("rp-travel-hotel");
    var s = R.byId("rp-travel-hotel");
    var t0 = s.turns[0];
    check("힌트 버튼", !!byId("rpHintBtn") && txt(byId("rpHintBtn")).indexOf("이거 영어로") >= 0, txt(byId("rpHintBtn")));
    check("힌트는 접혀 있음", !byId("rpHintList"));
    clickNode(byId("rpHintBtn"), "힌트 열기");
    check("힌트 2~3개", byClass("rp-hint-opt").length === t0.hints.length && byClass("rp-hint-opt").length >= 2,
      byClass("rp-hint-opt").length);
    check("힌트에 한국어 의도", txt(byClass("rp-hint-opt")[0]).indexOf(t0.hints[0].ko) >= 0);
    clickNode(byId("rpHintBtn"), "힌트 접기");
    check("힌트 접기", !byId("rpHintList"));
    clickNode(byId("rpHintBtn"), "힌트 다시 열기");
    clickNode(byClass("rp-hint-opt")[0], "첫 힌트");
    var card = byId("rpHintCard");
    check("힌트 카드: 영어 표현", !!card && txt(card).indexOf(t0.hints[0].en) >= 0, card && txt(card).slice(0, 40));
    check("힌트 카드: 뜻", !!card && txt(card).indexOf(t0.hints[0].mean) >= 0);
    check("힌트 카드: 원어민 듣기", !!byId("rpHintListen"));
    check("힌트 카드: 이 표현으로 답하기", !!byId("rpHintAnswer"));
    check("힌트 사용 수 기록", g.KingApp.roleplayRun().hints === 1, g.KingApp.roleplayRun().hints);
    clickNode(byId("rpHintAnswer"), "이 표현으로 답하기");
    check("힌트로 답하면 다음 턴", g.KingApp.roleplayRun().turn === 1, g.KingApp.roleplayRun().turn);
    check("답한 뒤 힌트 닫힘", ui.rpHint === null && !byId("rpHintCard"));

    /* 바로 코칭에서도 힌트를 쓸 수 있음 */
    store.setPref("rpMode", "instant");
    g.KingApp.startRoleplay("rp-travel-taxi");
    check("바로 코칭에도 힌트 버튼", !!byId("rpHintBtn"));
    clickNode(byId("rpHintBtn"), "바로 코칭 힌트");
    check("바로 코칭 힌트 목록", byClass("rp-hint-opt").length >= 2);
    ui.rpRun = null;
    ui.view = "today";
    g.KingApp.render();
  }

  function UI_MODE_ECHO(store) { store.setPref("rpMode", "echo"); }

  /* ---------- 15. 🤝 원어민 메이트 수다 ---------- */
  function mateChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    var R = g.KING_ROLEPLAY;
    check("메이트 2명 (Jeremy·Linda)", R.mates.length === 2 && R.mates[0].id === "jeremy" && R.mates[1].id === "linda");
    check("메이트마다 발음", R.mates[0].locale === "en-US" && R.mates[1].locale === "en-GB");

    var emptyState = { roleplay: { runs: {}, corrected: [] } };
    var sc0 = R.buildMate("jeremy", emptyState, "travel");
    var firstTrip = R.recommended("travel", {});
    check("기록이 없으면 목표 트랙 첫인사", sc0.turns.length === 3 && sc0.turns[0].npcKo.indexOf(firstTrip.title) >= 0, sc0.turns[0].npcKo);
    var corrOnly = { roleplay: { runs: {}, corrected: [{
      scenarioId: "rp-daily-cafe", scenario: "카페 주문", turn: 0,
      mine: "Give me a large Americano.", fix: "Could I get a large Americano, please?",
      fixKo: "큰 아메리카노 한 잔 주시겠어요?", tip: "주문은 Could I get" }] } };
    var scCorr = R.buildMate("linda", corrOnly, "daily");
    check("완료 기록 없이 교정만 있어도 기억 첫인사",
      scCorr.turns[0].npc.indexOf("Give me a large Americano") >= 0 && scCorr.turns[0].npcKo.indexOf("교정") >= 0,
      scCorr.turns[0].npc);
    var mateBad = [];
    sc0.turns.forEach(function (t, i) {
      if (!t.npc || !t.npcKo || !t.tip) mateBad.push("t" + i + ":field");
      if (!t.options || t.options.length !== 3) mateBad.push("t" + i + ":opt");
      if ((t.options || []).filter(function (o) { return o.ok; }).length !== 1) mateBad.push("t" + i + ":ok");
      if (!t.hints || t.hints.length < 2) mateBad.push("t" + i + ":hints");
    });
    check("메이트 대본 정합", mateBad.length === 0, mateBad.join(","));

    var brief = R.mateBrief(store.get(), "daily");
    check("기억 요약에 지난 시나리오", brief.recentTitle.length > 0 && brief.line.indexOf(brief.recentTitle) >= 0, brief.line);
    check("기억 요약에 교정 문장", brief.correctionFix.length > 0 &&
      brief.line.indexOf(brief.correctionFix.replace(/[.!?]+$/, "")) >= 0, brief.line);
    var sc = R.buildMate("linda", store.get(), "daily");
    check("메이트가 지난 시나리오를 기억", sc.turns[0].npcKo.indexOf(brief.recentTitle) >= 0, sc.turns[0].npcKo);
    check("메이트가 지난 교정 문장을 기억", sc.turns[1].npc.indexOf(brief.correctionMine.replace(/[.!?]+$/, "")) >= 0 &&
      sc.turns[1].options.some(function (o) { return o.ok && o.text === brief.correctionFix; }), sc.turns[1].npc);
    check("메이트가 다음 학습으로 이어감", sc.turns[2].npcKo.indexOf(brief.nextTitle) >= 0, sc.turns[2].npcKo);

    ui.view = "today";
    g.KingApp.render();
    check("홈 메이트 배너", !!byId("mateBanner") && txt(byId("mateBanner")).indexOf("원어민 메이트") >= 0);
    check("홈 배너에 기억 한 줄", txt(byId("mateBanner")).indexOf(brief.line) >= 0);
    clickNode(byId("mateBanner"), "메이트 배너");
    check("메이트 화면", ui.view === "mate" && byClass("mate-card").length === 2, ui.view);
    check("메이트 카드에 기억", byClass("mate-card").some(function (n) { return txt(n).indexOf(brief.line) >= 0; }));
    check("롤플레이 목록에도 메이트 입구", (function () {
      g.KingApp.openRoleplay();
      var ok = !!byId("mateOpen");
      ui.view = "mate";
      g.KingApp.render();
      return ok;
    })());

    var doneBefore = store.roleplay.doneCount();
    var xpBefore = store.totalXp();
    clickNode(byId("mateJeremy"), "Jeremy");
    check("메이트 수다 시작", ui.view === "roleplayTalk" && g.KingApp.roleplayRun().mate === true, ui.view);
    check("메이트는 메아리 코칭", g.KingApp.roleplayRun().mode === "echo");
    check("메이트 표시", !!byId("rpModeNote") && txt(byId("rpModeNote")).indexOf("Jeremy") >= 0);
    check("메이트는 모드 전환 대신 안내", !byId("rpModes"));
    var ms = R.byId("mate-jeremy");
    check("메이트 첫인사가 기억을 말함", txt(byClass("rp-line is-npc")[0]).indexOf(brief.nextEn || brief.recentEn) >= 0 ||
      txt(byClass("rp-line is-npc")[0]).indexOf(brief.recentEn) >= 0, txt(byClass("rp-line is-npc")[0]).slice(0, 60));
    check("메이트 3턴", ms.turns.length === 3, ms.turns.length);

    var guard = 0;
    while (!g.KingApp.roleplayRun().done && guard < 12) {
      guard += 1;
      var rr = g.KingApp.roleplayRun();
      var opts = byClass("rp-option");
      var turnNow = ms.turns[rr.turn];
      var ni = R.naturalIndex(turnNow);
      /* 첫 턴은 일부러 어색한 표현을 골라 메아리 교정이 리포트까지 가는지 봅니다. */
      var pick = rr.turn === 0 ? (ni === 1 ? 2 : 1) : ni;
      if (!opts[pick]) { check("메이트 보기 찾기", false, rr.turn); break; }
      opts[pick].click();
    }
    check("메이트 수다 완주", g.KingApp.roleplayRun().done === true && store.roleplay.run("mate-jeremy").done === true);
    check("메이트도 1분 수업 리포트", !!byId("rpReport") && txt(byId("rpReport")).indexOf("Jeremy와의 수다") >= 0);
    check("메이트 리포트에 교정 문장", byClass("rp-report-fix").length >= 1, byClass("rp-report-fix").length);
    check("메이트 리포트에 기억 남김", !!byId("rpMemory") && txt(byId("rpMemory")).indexOf(brief.recentTitle) >= 0, txt(byId("rpMemory")));
    check("메이트 리포트에 다른 메이트 버튼", txt(byId("rpReport")).indexOf("다른 메이트") >= 0);
    check("메이트는 시나리오 완료 수에 영향 없음", store.roleplay.doneCount() === doneBefore,
      store.roleplay.doneCount() + "/" + doneBefore);
    check("첫 메이트 수다 XP", store.totalXp() >= xpBefore + 10, store.totalXp() - xpBefore);
    ui.rpRun = null;
    ui.view = "today";
    g.KingApp.render();
  }

  function migrationChecks() {
    var store = g.KingStore;
    var snapshot = JSON.stringify(store.get());
    g.localStorage.setItem(store.KEY, JSON.stringify({
      version: 1, lang: "en", xp: 42,
      streak: { count: 2, best: 3, last: "2026-12-04" },
      progress: {}, mastered: {}, daily: {},
      prefs: { sound: true, slow: false, installDismissed: true, readerRate: 0.9, readerKo: false }
    }));
    var st = store.load();
    check("옛 저장 유지 (XP)", st.xp === 42, st.xp);
    check("옛 저장에 새 칸 생성", !!st.words && !!st.chain && !!st.missions && !!st.challenge && !!st.shadow && !!st.soritune && st.prefs.track === "daily");
    g.localStorage.setItem(store.KEY, snapshot);
    store.load();
  }

  /* ---------- 1일 1아웃풋 (v18) ---------- */
  function typeIn(id, text) {
    var n = byId(id);
    if (!n) { check("입력칸 찾기: " + id, false); return null; }
    n.value = text;
    n.dispatch("input", { target: n });
    return n;
  }

  function outputChecks() {
    var store = g.KingStore;
    var ui = g.KingApp.__ui;
    var O = g.KING_OUTPUT;

    check("아웃풋 주제 14개", O.topics.length === 14, O.topics.length);
    var badQ = [], badP = [], seen = {};
    O.topics.forEach(function (t) {
      if (!t.id || seen[t.id]) badQ.push(t.id);
      seen[t.id] = 1;
      if (!t.questions || t.questions.length !== 3) badQ.push(t.id + ":q");
      if (!t.patterns || t.patterns.length < 2 || t.patterns.length > 3) badP.push(t.id + ":n");
      (t.patterns || []).forEach(function (p) {
        if (!p.id || seen[p.id]) badP.push(p.id);
        seen[p.id] = 1;
        if (!p.kr || !p.frame || !p.exampleEn || !p.exampleKo || !p.hint || !p.tip || !p.keys || !p.keys.length || !p.words || p.words.length < 2) badP.push(p.id + ":field");
      });
    });
    check("주제마다 한국어 질문 3개", badQ.length === 0, badQ.join(","));
    check("패턴 2~3개·필드 채움", badP.length === 0, badP.join(","));
    var total = O.topics.reduce(function (n, t) { return n + t.patterns.length; }, 0);
    check("패턴 합계 42", total === 42, total);

    var days = {};
    for (var i = 0; i < 14; i++) {
      days[O.topicForDate(g.KingCore.addDays("2026-12-13", i)).id] = 1;
    }
    check("14일 동안 주제 14개 순환", Object.keys(days).length === 14, Object.keys(days).length);

    var p1 = O.topics[0].patterns[0];
    check("빈 문장은 시작 안내", O.check("", p1).ok === false);
    var r1 = O.check("i go to home yesterday", p1);
    check("소문자 시작 · go home 교정", r1.fixed.indexOf("I go home") === 0, r1.fixed);
    var r2 = O.check("I very like this food.", O.topics[1].patterns[0]);
    check("very like → really like", r2.fixed.indexOf("really like") >= 0, r2.fixed);
    var r3 = O.check("The movie is very exciting. I'm boring.", O.topics[7].patterns[0]);
    check("I'm boring → I'm bored", r3.fixed.indexOf("I'm bored") >= 0, r3.fixed);
    var r4 = O.check("I'm going to visit my parents this weekend", p1);
    check("마침표 보충", /\.$/.test(r4.fixed), r4.fixed);
    check("모범 문장은 높은 점수", O.check(p1.exampleEn, p1).score >= 85, O.check(p1.exampleEn, p1).score);
    var r5 = O.check("I like apples.", p1);
    check("패턴 뼈대 빠짐 안내", r5.notes.some(function (n) { return n.kind === "tip" && n.text.indexOf("뼈대") >= 0; }));
    var r6 = O.check("나는 주말에 등산을 가요", p1);
    check("한글 섞임 안내", r6.notes.some(function (n) { return n.text.indexOf("한글") >= 0; }));

    var items = O.sipItems(O.topics[0]);
    check("패턴마다 복습 문항", items.length === 3, items.length);
    check("복습 정답이 보기에 있음", items.every(function (it) { return it.choices.indexOf(it.answer) >= 0 && it.choices.length >= 2; }));
    check("복습 보기 = 모범 예문", items[0].answer === O.topics[0].patterns[0].exampleEn && items[0].prompt === O.topics[0].patterns[0].exampleKo);

    store.resetAll();
    ui.view = "today";
    g.KingApp.render();
    check("오늘 화면에 아웃풋 배너", !!byId("outBanner") && txt(byId("outBanner")).indexOf("1일 1아웃풋") >= 0, txt(byId("outBanner")));
    check("상단 모드 탭", !!byId("modeOutput", ids.topbar) && !!byId("modeLearn", ids.topbar), txt(byId("modeOutput", ids.topbar)));
    check("하단 탭은 5개 그대로", byClass("tab", ids.tabbar).length === 5, byClass("tab", ids.tabbar).length);

    clickNode(byId("outBanner"), "아웃풋 배너");
    check("배너는 오늘 주제를 연다", ui.view === "outputTopic", ui.view);
    clickNode(byId("outBack"), "아웃풋으로");
    check("배너 뒤로 가면 홈", ui.view === "output", ui.view);
    check("오늘의 주제 카드", !!byId("outToday"), txt(byId("outToday")).slice(0, 30));
    check("주제 14개 버튼", byClass("out-topic").length === 14, byClass("out-topic").length);
    check("3단계 안내", byClass("out-step").length === 3, byClass("out-step").length);
    check("아웃풋 기록 카드", txt(byId("outStats")).indexOf("내 아웃풋 기록") >= 0);

    var topic = O.topicForDate();
    clickNode(byId("outStart"), "오늘의 아웃풋 시작");
    check("주제 화면 열림", ui.view === "outputTopic", ui.view);
    check("생각 꺼내기 질문 3개", byClass("out-q").length === 3, byClass("out-q").length);
    check("단어 힌트 칩", byClass("out-word").length >= 6, byClass("out-word").length);
    typeIn("outAnswer0", "이번 주말에는 집에서 쉴 거예요.");
    check("생각 답 저장", (store.output.topic(topic.id).answers || [])[0] === "이번 주말에는 집에서 쉴 거예요.", (store.output.topic(topic.id).answers || [])[0]);
    clickNode(byId("outToWrite"), "이중 영작으로");
    check("영작 카드 3개", byClass("out-wcard").length === topic.patterns.length, byClass("out-wcard").length);
    check("힌트 보기 버튼", !!byId("outHint-" + topic.patterns[0].id));
    clickNode(byId("outHint-" + topic.patterns[0].id), "힌트 보기");
    check("힌트 펼침", txt(byId("outHintBox-" + topic.patterns[0].id)).indexOf("동사원형") >= 0 || txt(byId("outHintBox-" + topic.patterns[0].id)).length > 5);
    clickNode(byId("outModel-" + topic.patterns[0].id), "모범 예문");
    check("모범 예문 보기", txt(byId("outModelBox-" + topic.patterns[0].id)).indexOf(topic.patterns[0].exampleEn) >= 0);

    typeIn("outMine-" + topic.patterns[0].id, "i go to home this weekend");
    check("작성 중 즉시 피드백", byClass("out-fb").length >= 1, byClass("out-fb").length);
    clickNode(byId("outCheckBtn-" + topic.patterns[0].id), "피드백 받기");
    var pat = store.output.topic(topic.id).patterns[topic.patterns[0].id] || {};
    check("첫 문장 저장·검사됨", pat.mine === "i go to home this weekend" && pat.checked === true, pat.mine);
    check("고쳐 쓰기 칸 열림", !!byId("outFinal-" + topic.patterns[0].id));
    typeIn("outFinal-" + topic.patterns[0].id, "I'm going to stay home this weekend.");
    clickNode(byId("outSaveBtn-" + topic.patterns[0].id), "이 문장으로 저장");
    pat = store.output.topic(topic.id).patterns[topic.patterns[0].id] || {};
    check("이중 영작 저장", pat.final === "I'm going to stay home this weekend.", pat.final);
    check("쓴 문장 수 1", store.output.sentenceCount() === 1, store.output.sentenceCount());

    clickNode(byId("outToSpeak"), "1분 스피치로");
    check("스피치·일기 화면", ui.view === "outputTopic" && ui.output.step === "speak");
    check("내 문장이 목록에", txt(byClass("out-sentences")[0]).indexOf("stay home this weekend") >= 0);
    check("말하기 길이 4개", byClass("out-len").length === 4, byClass("out-len").length);
    check("스피치 타이머", !!byId("outTimer") && txt(byId("outTimer")).length > 0, txt(byId("outTimer")));
    typeIn("outDiaryNote", "오늘은 be going to를 연습했다.");
    clickNode(byId("outSaveDiary"), "일기장에 저장");
    var diary = store.output.diary();
    check("영어 일기 저장", diary.length === 1 && diary[0].sentences.indexOf("I'm going to stay home this weekend.") >= 0, diary.length);
    check("일기 메모 저장", diary.length === 1 && diary[0].note.indexOf("be going to") >= 0);
    check("일기 화면으로 이동", ui.view === "outputDiary", ui.view);
    check("일기 카드 표시", byClass("out-diary").length === 1, byClass("out-diary").length);
    check("주제 완료 기록", store.output.topic(topic.id).done === true);
    check("모범 예문이 복습 큐에", store.sip.all().filter(function (it) { return it.source === "output"; }).length === 3, store.sip.all().filter(function (it) { return it.source === "output"; }).length);
    check("아웃풋 XP", store.totalXp() >= 16, store.totalXp());

    ui.view = "output";
    g.KingApp.render();
    check("아웃풋 기록 반영", txt(byId("outStats")).indexOf("1 / 14") >= 0, txt(byId("outStats")).slice(0, 80));
    check("아웃풋 통계 일기 1편", store.output.stats().diary === 1, store.output.stats().diary);
    check("완료 주제 체크", (byId("outTopic-" + topic.id) || { className: "" }).className.indexOf("is-done") >= 0);

    ui.output.printDiary = null;
    ui.output.printTopic = topic.id;
    ui.view = "outputPrint";
    g.KingApp.render();
    check("A4 학습지 두 장", byClass("op-paper").length === 2, byClass("op-paper").length);
    check("필기 줄 있음", byClass("op-line").length >= 12, byClass("op-line").length);
    check("정답지에 모범 예문", txt(ids.main).indexOf(topic.patterns[0].exampleEn) >= 0);
    check("내가 쓴 문장 인쇄", txt(ids.main).indexOf("stay home this weekend") >= 0);

    ui.output.printDiary = "all";
    g.KingApp.render();
    check("일기장 A4 인쇄", byClass("op-paper").length === 1 && txt(ids.main).indexOf("내 영어 일기장") >= 0);
    ui.output.printDiary = null;

    ui.view = "today";
    g.KingApp.render();
    check("배너에 완료 표시", txt(byId("outBanner")).indexOf("오늘 완성") >= 0, txt(byId("outBanner")));

    store.resetAll();
  }

  /* ---------- v19: 비즈니스 사슬영어 ---------- */
  function bizChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var B = g.KING_BIZ;

    check("비즈니스 주제 6개 이상", B.topics.length >= 6, B.topics.length);
    var badStages = 0, badJoin = 0;
    B.topics.forEach(function (t) {
      if (t.stages.length < 3 || t.stages.length > 4) badStages++;
      t.stages.forEach(function (s) {
        if (s.blocks.join(" ") !== s.text) badJoin++;
        if (!s.ko || !s.label) badJoin++;
      });
    });
    check("주제마댤 3~4단계", badStages === 0, badStages);
    check("블록을 이으면 그 문장", badJoin === 0, badJoin);
    check("실무 주제 이름", B.topics.map(function (t) { return t.title; }).join(",").indexOf("해외 미팅 시작") >= 0 &&
      B.topics.map(function (t) { return t.title; }).join(",").indexOf("영문 이메일 회신") >= 0);

    ui.view = "biz";
    g.KingApp.render();
    check("비즈니스 사슬 목록", byClass("biz-row").length === B.topics.length, byClass("biz-row").length);
    var xp0 = store.totalXp();
    var topic = B.topics[0];
    clickNode(byId("bizTopic-" + topic.id), "첫 비즈니스 주제");
    check("비즈니스 훈련 열림", ui.view === "bizDrill", ui.view);

    for (var st = 0; st < topic.stages.length; st++) {
      var blocks = topic.stages[st].blocks;
      for (var i = 0; i < blocks.length; i++) {
        var btn = byClass("biz-block").filter(function (n) { return txt(n) === blocks[i]; })[0];
        if (!btn) { check("비즈니스 블록 " + st + "-" + i, false, blocks[i]); break; }
        btn.click();
      }
      check("비즈니스 " + (st + 1) + "단계 조립", ui.biz.solved === true);
      clickNode(byId("bizSpeak"), "따라 말했어요");
      check("따라 말하기 체크 " + (st + 1), ui.biz.spoke[st] === true);
      clickNode(byId("bizNext"), "다음 단계");
    }

    check("비즈니스 완료 기록", store.biz.record(topic.id).done === true);
    check("따라 말한 문장 저장", store.biz.record(topic.id).spoke === topic.stages.length, store.biz.record(topic.id).spoke);
    check("비즈니스 XP 지급", store.totalXp() > xp0, store.totalXp() - xp0);
    check("비즈니스 완료 카드", byClass("biz-done-card").length === 1);
    clickNode(byId("bizToList"), "목록으로");
    check("비즈니스 목록 복귀", ui.view === "biz");
    check("주제 완료 표시", (byId("bizTopic-" + topic.id) || { className: "" }).className.indexOf("is-done") >= 0);

    ui.view = "chain";
    g.KingApp.render();
    check("사슬 화면 비즈니스 진입", !!byId("bizEntry"));
    ui.view = "today";
    g.KingApp.render();
    check("오늘 더 배우기에 비즈니스 타일", byClass("feature-tile").some(function (n) { return txt(n).indexOf("비즈니스 사슬") >= 0; }));
  }

  /* ---------- v19: 영어성경 암송·쉐도잉 ---------- */
  function bibleChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var Bib = g.KING_BIBLE;

    check("암송 구절 12~15개", Bib.count >= 12 && Bib.count <= 15, Bib.count);
    var books = {};
    var badChunk = 0, badArt = 0, badBlank = 0;
    Bib.verses.forEach(function (v) {
      books[v.book] = true;
      if (v.chunks.map(function (c) { return c.en; }).join(" ") !== Bib.en(v)) badChunk++;
      if (!v.art || !v.art.icon || !v.scene) badArt++;
      var p = Bib.plan(v);
      var found = p.tokens.filter(function (tk) { return tk.blank >= 0; }).length;
      if (found !== v.blanks.length) badBlank++;
      if (!v.ko || !v.retell || !v.retell.model || !v.retell.ask) badBlank++;
    });
    check("잠언·시편·복음서", !!books["잠언"] && !!books["시편"] && !!books["복음서"]);
    check("끊어 읽기 = 영어 원문", badChunk === 0, badChunk);
    check("장면 삽화·뜻·리텔링", badArt === 0 && badBlank === 0, badArt + "/" + badBlank);

    ui.view = "bible";
    g.KingApp.render();
    check("암송 목록", byClass("bible-row").length === Bib.count, byClass("bible-row").length);
    check("배지 4개", byClass("bible-badge").length === Bib.badges.length, byClass("bible-badge").length);
    check("잠언·시편·복음서 칩 4개", byClass("filter-chip").length === Bib.books.length + 1, byClass("filter-chip").length);

    var v = Bib.verses[0];
    clickNode(byId("bibleVerse-" + v.id), "첫 암송 구절");
    check("암송 학습 열림", ui.view === "bibleLearn" && ui.bibleRun.step === 1, ui.view);
    check("장면 삽화 SVG", byClass("bible-art").length === 1 && !!byId("bibleArt"));
    check("끊어 읽기 조각", byClass("bible-chunk").length === v.chunks.length, byClass("bible-chunk").length);
    check("듣기·천천히 버튼", !!byId("bibleListen") && !!byId("bibleSlow"));
    check("1단계 3단계 탭", byClass("bible-step").length === 3, byClass("bible-step").length);

    var xp0 = store.totalXp();
    clickNode(byId("bibleShadowDone"), "따라 말했어요");
    check("쉐도잉 완료 저장", store.bible.record(v.id).shadow === true);
    check("2단계로 이동", ui.bibleRun.step === 2);
    check("빈칸 침(정답+헷갈리는 말)", byClass("bible-chip").length === v.blanks.length + v.decoys.length, byClass("bible-chip").length);

    for (var i = 0; i < v.blanks.length; i++) {
      var w = v.blanks[i].word;
      var chip = byClass("bible-chip").filter(function (n) { return n.getAttribute("data-word") === w; })[0];
      if (!chip) { check("빈칸 침 찾기 " + w, false); break; }
      chip.click();
    }
    check("빈칸 모두 채움", ui.bibleRun.test.filled.length === v.blanks.length, ui.bibleRun.test.filled.length);
    clickNode(byId("bibleCheck"), "확인");
    check("암송 테스트 통과", ui.bibleRun.test.pass === true);
    check("테스트 기록 저장", store.bible.record(v.id).test === true);
    check("정답 칸 표시", byClass("bible-blank").filter(function (n) { return n.className.indexOf("is-correct") >= 0; }).length === v.blanks.length);

    clickNode(byId("bibleNext2"), "리텔링으로");
    check("3단계 이동", ui.bibleRun.step === 3);
    check("리텔링 질문 2개", byClass("bible-ask").length === 2, byClass("bible-ask").length);
    check("모범 리텔링 듣기", !!byId("bibleModelListen"));

    var sip0 = store.sip.all().length;
    clickNode(byId("bibleCert"), "암송 인증");
    check("암송 인증 완료", store.bible.record(v.id).done === true);
    check("암송 스토니 적립", store.bible.stones() >= 1, store.bible.stones());
    check("복습 큐에 구절", store.sip.all().length === sip0 + 1 && store.sip.all().some(function (it) { return it.source === "bible"; }));
    check("인증 XP", store.totalXp() > xp0, store.totalXp() - xp0);
    check("인증 카드", byClass("bible-done-card").length === 1);

    clickNode(byId("bibleToList"), "목록으로");
    check("암송 목록 복귀", ui.view === "bible");
    check("완료 표시", (byId("bibleVerse-" + v.id) || { className: "" }).className.indexOf("is-done") >= 0);
    check("완료 1 / 14", txt(first("bible-summary-num")).indexOf("1 / ") === 0, txt(first("bible-summary-num")));

    // 이미 인증한 구절을 다시 열어 인증해도 스토니·XP가 늘지 않습니다.
    var stones0 = store.bible.stones();
    var xpAgain = store.totalXp();
    g.KingApp.startBible(v.id);
    ui.bibleRun.step = 3;
    g.KingApp.render();
    clickNode(byId("bibleCert"), "다시 인증");
    check("재인증은 스토니 그대로", store.bible.stones() === stones0, store.bible.stones());
    check("재인증은 XP 그대로", store.totalXp() === xpAgain, store.totalXp() - xpAgain);
    check("재인증 안내", ui.bibleRun.again === true);
    clickNode(byId("bibleToList"), "목록으로");

    ui.view = "library";
    g.KingApp.render();
    check("도서관에 암송 진입", !!byId("bibleEntry"));
    ui.view = "today";
    g.KingApp.render();
    check("오늘 더 배우기에 암송 타일", byClass("feature-tile").some(function (n) { return txt(n).indexOf("영어성경 암송") >= 0; }));
  }

  /* ---------- v20: 배곳 10분 코스 · 서술형 문법 · AI 튜터 프리토크 ---------- */
  function v20BaegotChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var B = g.KING_BAEGOT;

    goTabId("오늘");
    check("배곳 타일", byClass("feature-tile").some(function (n) { return txt(n).indexOf("배곳 10분 코스") >= 0; }));
    tapText("배곳 10분 코스");
    check("배곳 홈", ui.view === "baegot");
    check("장면 6개", byClass("v20-scene").length === B.scenes.length, byClass("v20-scene").length);
    check("장면 데이터 6개 이상", B.scenes.length >= 6, B.scenes.length);

    B.scenes.forEach(function (sc) {
      if (sc.words.length !== 5) check("장면 단어 5개 " + sc.id, false, sc.words.length);
      if (sc.dub.length < 3 || sc.dub.length > 4) check("더빙 대사 3~4줄 " + sc.id, false, sc.dub.length);
      if (sc.write.length < 2) check("영작 2문장 이상 " + sc.id, false, sc.write.length);
    });
    check("모든 장면 구성 점검", true);

    clickNode(byId("bgScene-cafe"), "카페 장면");
    check("코스 화면 열림", ui.view === "baegotScene" && ui.baegot.step === "words");
    check("단계 4개", byClass("v20-step").length === 4, byClass("v20-step").length);

    var q = g.KING_BAEGOT.wordQuiz(B.byId("cafe"));
    for (var qi = 0; qi < q.length; qi++) {
      var opts = byClass("bg-opt");
      var hit = null;
      for (var oi = qi * 4; oi < opts.length && !hit; oi++) {
        if (txt(opts[oi]).trim() === q[qi].answer) hit = opts[oi];
      }
      if (!hit) { check("단어 보기 찾기 " + qi, false); break; }
      hit.click();
    }
    var quiz = ui.baegot.quiz;
    check("단어 5문항 모두 답", quiz && quiz.done === true);
    check("단어 정답률 100%", quiz && quiz.pct === 100, quiz && quiz.pct);
    check("단어 기록 저장", store.baegot.record("cafe").words.pct === 100, store.baegot.record("cafe").words.pct);
    check("틀린 단어 없음", store.baegot.record("cafe").words.wrong.length === 0);

    clickNode(byId("bgToDub"), "더빙으로");
    check("더빙 단계", ui.baegot.step === "dub");
    check("속도 1.0x·0.8x 버튼", !!byId("bgRate1") && !!byId("bgRate08"));
    clickNode(byId("bgRate08"), "0.8배속");
    check("0.8배속 선택", ui.baegot.dub.rate === 0.8, ui.baegot.dub.rate);
    clickNode(byId("bgRate1"), "1.0배속");

    clickNode(byId("bgDubStart-0"), "5초 더빙");
    check("마이크 없으면 타이머", ui.baegot.dub.status === "tap" || ui.baegot.dub.status === "recording", ui.baegot.dub.status);
    if (ui.baegot.dub.status === "tap") {
      clickNode(byId("bgDubSelf-0"), "직접 더빙했어요");
      var line0 = store.baegot.record("cafe").speak.lines["0"];
      check("더빙 점수 저장", !!line0 && line0.total > 0, line0 && line0.total);
      check("말하기 4항목", !!line0 && [line0.acc, line0.flu, line0.comp, line0.into].every(function (v) { return typeof v === "number" && v >= 0 && v <= 100; }));
    }
    clickNode(byId("bgDubStart-1"), "2번째 대사 더빙");
    if (ui.baegot.dub.status === "tap") clickNode(byId("bgDubSelf-1"), "직접 더빙했어요");
    check("더빙 2줄 기록", Object.keys(store.baegot.record("cafe").speak.lines).length >= 2, Object.keys(store.baegot.record("cafe").speak.lines).length);

    clickNode(byId("bgToWrite"), "영작으로");
    check("영작 단계", ui.baegot.step === "write");
    clickNode(byId("bgGrade0"), "채점(빈칸)");
    check("빈칸 채점 0점", store.baegot.record("cafe").write.items["0"] === undefined);

    var cards = B.byId("cafe").write;
    for (var wi = 0; wi < cards.length; wi++) {
      var ta = byId("bgWrite" + wi);
      if (!ta) { check("영작 칸 " + wi, false); break; }
      ta.value = cards[wi].target;
      ta.dispatch("input");
      clickNode(byId("bgGrade" + wi), "채점 " + wi);
    }
    var w0 = store.baegot.record("cafe").write.items["0"];
    check("영작 4항목 저장", !!w0 && typeof w0.exp === "number" && typeof w0.meaning === "number" && typeof w0.grammar === "number" && typeof w0.spelling === "number");
    check("영작 만점 합계", w0 && w0.total === w0.exp + w0.meaning + w0.grammar + w0.spelling, w0 && w0.total);
    check("모범 문장이면 85점 이상", w0 && w0.total >= 85, w0 && w0.total);
    check("표현 활용 30점 만점", w0 && w0.exp === 30, w0 && w0.exp);

    var xp0 = store.totalXp();
    tapText("활동 리포트");
    check("리포트 단계", ui.baegot.step === "report");
    check("코스 완료 저장", store.baegot.record("cafe").done === true);
    check("코스 완료 +25 XP", store.totalXp() === xp0 + 25, store.totalXp() - xp0);
    check("리포트 카드", byClass("bg-rep-card").length === 3, byClass("bg-rep-card").length);

    clickNode(byId("bgAgain"), "장면 다시 하기");
    var xp1 = store.totalXp();
    ui.baegot.step = "report";
    g.KingApp.render();
    check("재완주는 XP 그대로", store.totalXp() === xp1, store.totalXp() - xp1);

    ui.view = "today";
    g.KingApp.render();
    check("도서관 배곳 카드", (function () {
      goTabId("도서관");
      var ok = !!byId("baegotEntry");
      goTabId("오늘");
      return ok;
    })());
    ui.view = "mission";
    g.KingApp.render();
    check("실전미션 배곳 카드", !!byId("baegotEntryMission"));
    ui.view = "today";
    g.KingApp.render();
  }

  function v20GrammarChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var Gm = g.KING_GRAMMAR;

    check("문법 3단계", Gm.stages.length === 3, Gm.stages.length);
    check("문법 20문항 이상", Gm.items.length >= 20, Gm.items.length);
    Gm.stages.forEach(function (st) {
      var n = Gm.itemsOf(st.id).length;
      if (n < 6) check("단계 문항 6개 이상 " + st.id, false, n);
    });

    goTabId("오늘");
    tapText("서술형 문법");
    check("문법 홈", ui.view === "grammar");
    check("문법 홈 문항 25개", byClass("gm-row").length === Gm.items.length, byClass("gm-row").length);

    var item = Gm.byId("g-f6");
    clickNode(byId("gmItem-g-f6"), "일반동사 과거 부정");
    check("문법 문항 열림", ui.view === "grammarItem" && ui.grammar.itemId === "g-f6");
    check("함정 칩 포함", ui.grammar.chips.length === item.answer.length + item.traps.length, ui.grammar.chips.length);

    function chip(text) {
      return byClass("gm-chip").filter(function (n) { return txt(n).trim() === text; })[0] || null;
    }
    // "I didn't [watched] the movie yesterday" — 함정 칩을 일부러 고릅니다.
    ["I", "didn't", "watched", "the", "movie", "yesterday"].forEach(function (w) {
      var c = chip(w);
      if (c) c.click();
    });
    check("칩 6개 놓음", ui.grammar.slots.filter(function (x) { return !!x; }).length === 6, ui.grammar.slots.filter(function (x) { return !!x; }).length);
    clickNode(byId("gmCheck"), "확인(오답)");
    check("오답 판정", ui.grammar.result && ui.grammar.result.ok === false);
    check("틀린 칸 빨강", byClass("gm-slot").some(function (n) { return n.className.indexOf("is-wrong") >= 0; }));
    var reasons = byClass("gm-reason").map(txt).join(" ");
    check("1:1 한국어 이유", reasons.indexOf("didn't 뒤에는") >= 0, reasons.slice(0, 60));
    check("다음으로 못 넘어감", !byId("gmNext"));
    check("구조 오답 저장", (function () {
      var s = store.grammar.structures().filter(function (x) { return x.id === "verb-negative"; })[0];
      return !!s && s.tries >= 1 && s.correct === 0 && (s.wrongChips.watched || 0) >= 1;
    })());

    // 함정 칩을 눌러 지우고 동사원형 watch로 고쳐 씁니다.
    var wrongSlot = byClass("gm-slot").filter(function (n) { return txt(n).trim() === "watched"; })[0];
    if (wrongSlot) wrongSlot.click();
    var watch = chip("watch");
    if (watch) watch.click();
    clickNode(byId("gmCheck"), "확인(정답)");
    check("정답 판정", ui.grammar.result && ui.grammar.result.ok === true);
    check("정답 안내", byClass("gm-fb").some(function (n) { return n.className.indexOf("is-ok") >= 0; }));
    check("모범 문장 보임", txt(first("gm-fb")).indexOf("didn't watch") >= 0, txt(first("gm-fb")).slice(0, 60));
    check("정답 구조 기록", (function () {
      var s = store.grammar.structures().filter(function (x) { return x.id === "verb-negative"; })[0];
      return !!s && s.correct === 1 && s.accuracy === 50;
    })(), (function () {
      var s = store.grammar.structures().filter(function (x) { return x.id === "verb-negative"; })[0];
      return s ? s.accuracy : "none";
    })());
    check("복습 큐에 문법", store.sip.all().some(function (it) { return it.source === "grammar"; }));
    check("다음 문장 버튼", !!byId("gmNext"));

    clickNode(byId("gmNext"), "다음 문장");
    check("다음 문항 이동", ui.grammar.itemId === "g-f7", ui.grammar.itemId);

    clickNode(byId("gmBack"), "문법 목록");
    check("문법 홈 복귀", ui.view === "grammar");
    check("취약 영역 표시", byClass("gm-weak-row").length >= 1, byClass("gm-weak-row").length);

    // 한 번에 맞힌 문장은 firstTry로 남습니다.
    clickNode(byId("gmItem-g-f1"), "be동사 문장");
    ["I", "am", "a", "teacher"].forEach(function (w) {
      var c = byClass("gm-chip").filter(function (n) { return txt(n).trim() === w; })[0];
      if (c) c.click();
    });
    clickNode(byId("gmCheck"), "확인(정답)");
    check("한 번에 통과 기록", store.grammar.record("g-f1").firstTry === true);
    clickNode(byId("gmBack"), "문법 목록");
    check("완료 2문항", store.grammar.doneCount() === 2, store.grammar.doneCount());

    ui.view = "output";
    g.KingApp.render();
    check("아웃풋에서 문법 진입", !!byId("outGrammarBtn"));
    ui.view = "today";
    g.KingApp.render();
  }

  function v20TutorChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var T = g.KING_TUTOR;

    check("튜터 3명", T.tutors.length === 3);
    check("튜터 이름", T.tutors.map(function (t) { return t.name; }).join(",") === "Clara,Jade,Beak");
    check("주제 5개", T.topics.length >= 5, T.topics.length);
    T.topics.forEach(function (tp) {
      if (tp.turns.length !== 3) check("주제 3턴 " + tp.id, false, tp.turns.length);
    });

    goTabId("오늘");
    tapText("베더스피크 프리토크");
    check("튜터 홈", ui.view === "tutor");
    check("튜터 카드 3개", byClass("tt-tutor").length === 3, byClass("tt-tutor").length);
    check("상단 프리토크 탭", !!byId("modeTutor", ids.topbar));

    clickNode(byId("ttTutor-clara"), "클라라 선택");
    check("클라라 선택됨", ui.tutorCfg.tutorId === "clara");
    tapText("여행");
    check("여행 주제 선택", ui.tutorCfg.topicId === "travel", ui.tutorCfg.topicId);
    clickNode(byId("ttStart"), "대화 시작");
    check("대화 화면", ui.view === "tutorTalk");
    check("인사 + 첫 질문", ui.tutor.log.length === 1 && ui.tutor.turn === 0);
    check("주제 질문 표시", txt(first("tt-q-en")).indexOf("Where do you want to travel") >= 0, txt(first("tt-q-en")));
    check("추천 답변 3개", byClass("tt-chip").length === 3, byClass("tt-chip").length);

    var sip0 = store.sip.all().length;
    clickNode(byId("ttChip-0"), "힌트 칩 1");
    check("힌트 칩이 입력창으로", ui.tutor.input === "I want to go to Jeju.", ui.tutor.input);
    check("힌트만으로는 채점 전", ui.tutor.phase === "ask");
    clickNode(byId("ttSend"), "힌트 그대로 보내기");
    check("채점 결과", ui.tutor.phase === "result" && !!ui.tutor.result);
    var r = ui.tutor.result;
    check("3개 점수", typeof r.pron === "number" && typeof r.grammar === "number" && typeof r.fluency === "number");
    check("Better Way 비교", !!r.way && r.way.better === T.topicById("travel").turns[0].better.en);
    check("더 자연스러운 표현 보임", txt(first("tt-way")).indexOf("I'd love to visit Japan") >= 0, txt(first("tt-way")).slice(0, 60));
    check("튜터 기록 저장", store.get().tutor.turns >= 1 && store.get().tutor.log.length >= 1);
    check("복습 큐에 표현", store.sip.all().length === sip0 + 1);
    check("튜터 평균 기록", store.get().tutor.tutors.clara.turns === 1);

    clickNode(byId("ttNext"), "다음 턴");
    check("2턴째 질문", ui.tutor.turn === 1 && ui.tutor.phase === "ask");

    var input = byId("ttInput");
    input.value = "I want to eat food and see temples.";
    input.dispatch("input");
    clickNode(byId("ttSend"), "직접 입력 보내기");
    check("직접 입력 채점", ui.tutor.phase === "result");
    check("내 말이 대화에 남음", ui.tutor.log.some(function (m) { return m.who === "me"; }));
    clickNode(byId("ttNext"), "다음 턴");
    clickNode(byId("ttChip-1"), "힌트 칩 2");
    clickNode(byId("ttSend"), "힌트 그대로 보내기 2");
    check("3턴째 채점", ui.tutor.phase === "result");

    var xp0 = store.totalXp();
    clickNode(byId("ttNext"), "대화 마치기");
    check("대화 리포트", ui.tutor.phase === "done" && !!byId("ttReport"));
    check("리포트 3턴 평균", byClass("v20-axis").length === 3, byClass("v20-axis").length);
    check("대화 +10 XP", store.totalXp() === xp0 + 10, store.totalXp() - xp0);
    check("세션 기록", store.get().tutor.sessions >= 1);

    clickNode(byId("ttOther"), "다른 튜터");
    check("튜터 홈 복귀", ui.view === "tutor");
    check("최근 대화 표시", byClass("tt-log-row").length >= 1);
    ui.view = "today";
    g.KingApp.render();
  }


  /* ---------- v21: 케쌤 5형식 영작 · 영어인바디 진단 · 한 장 중국어 지도 ---------- */
  function v21KessamChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var K = g.KING_KESSAM;

    check("케쌤 구조 10개 이상", K.structures.length >= 10, K.structures.length);
    check("케쌤 영작 10문장 이상", K.items.length >= 10, K.items.length);
    check("케쌤 방 5종", K.rooms.join(",") === "주어방,동사방,목적어방,보어방,수식어방", K.rooms.join(","));
    var bad = [];
    K.items.forEach(function (it) {
      if (!it.ko || !it.slots.length || !it.hint || !it.note) bad.push(it.id);
      it.slots.forEach(function (s) {
        if (K.rooms.indexOf(s.room) < 0) bad.push(it.id + ":" + s.room);
      });
      if (!(it.extras || []).length) bad.push(it.id + ":함정없음");
      if (K.answerOf(it).slice(-1) !== ".") bad.push(it.id + ":마침표");
    });
    check("케쌤 문장 구성 점검", bad.length === 0, bad.slice(0, 4).join(","));
    check("케쌤 칩 = 방 + 함정", K.items.every(function (it) {
      return K.poolOf(it).length === it.slots.length + it.extras.length;
    }));
    check("케쌤 직역vs의역 10쌍 이상", K.pairs.length >= 10, K.pairs.length);
    check("케쌤 의역 쌍 필수 필드", K.pairs.every(function (p) {
      return p.ko && p.straight && p.native && p.why && p.straight !== p.native;
    }));

    goTabId("오늘");
    check("오늘 더 배우기에 케쌤 타일", byClass("feature-tile").some(function (n) { return txt(n).indexOf("케쌤 5형식 영작") >= 0; }));
    tapText("케쌤 5형식 영작");
    check("케쌤 홈", ui.view === "kessam");
    check("케쌤 구조 행 12개", byClass("ks-row").length === K.structures.length, byClass("ks-row").length);
    check("케쌤 의역 카드", byClass("ks-pair").length === K.pairs.length, byClass("ks-pair").length);

    // 1부: 주어방부터 차례로 놓으면 정답
    clickNode(byId("ksSt-s1"), "1형식 열기");
    check("케쌤 문장 열림", ui.view === "kessamItem" && ui.kessam.itemId === "ks-s1-1", ui.kessam && ui.kessam.itemId);
    var item = K.byId(ui.kessam.itemId);
    check("방 3개", byClass("ks-room").length === item.slots.length, byClass("ks-room").length);
    check("단어 칩 4개(함정 포함)", byClass("ks-chip").length === item.slots.length + item.extras.length, byClass("ks-chip").length);
    check("확인 버튼 잠김", !!byId("ksCheck") && byId("ksCheck").getAttribute("disabled") !== null);

    var xp0 = store.totalXp();
    item.slots.forEach(function (slot) {
      var run = ui.kessam;
      var hit = -1;
      run.pool.forEach(function (w, i) {
        if (hit < 0 && w === slot.word && run.rooms.indexOf(i) < 0) hit = i;
      });
      if (hit < 0) { check("칩 찾기 " + slot.word, false); return; }
      clickNode(byId("ksChip-" + hit), "칩 " + slot.word);
    });
    check("방 모두 채움", ui.kessam.rooms.filter(function (x) { return x !== null; }).length === item.slots.length);
    clickNode(byId("ksCheck"), "확인");
    check("정답 판정", ui.kessam.result && ui.kessam.result.ok === true);
    check("정답 안내", byClass("ks-fb").some(function (n) { return n.className.indexOf("is-ok") >= 0; }));
    check("정답 문장 표시", txt(first("ks-fb")).indexOf("Birds fly in the sky") >= 0, txt(first("ks-fb")).slice(0, 50));
    check("케쌤 기록 저장", store.kessam.record("ks-s1-1").done === true);
    check("첫 정답 표시", store.kessam.record("ks-s1-1").firstTry === true);
    check("영작 +6 XP", store.totalXp() === xp0 + 6, store.totalXp() - xp0);

    clickNode(byId("ksNext"), "다음 문장");
    check("다음 문장 이동", ui.kessam.itemId === "ks-s1-2", ui.kessam.itemId);

    // 틀린 순서로 놓으면 오답 + 복습 큐
    var item2 = K.byId("ks-s1-2");
    for (var si = item2.slots.length - 1; si >= 0; si--) {
      var run2 = ui.kessam;
      var hit2 = -1;
      run2.pool.forEach(function (w, i) {
        if (hit2 < 0 && w === item2.slots[si].word && run2.rooms.indexOf(i) < 0) hit2 = i;
      });
      if (hit2 >= 0) clickNode(byId("ksChip-" + hit2), "칩 " + item2.slots[si].word);
    }
    clickNode(byId("ksCheck"), "확인(오답)");
    check("오답 판정", ui.kessam.result && ui.kessam.result.ok === false);
    check("틀린 방 표시", byClass("ks-room").some(function (n) { return n.className.indexOf("is-wrong") >= 0; }));
    check("복습 큐에 케쌤", store.sip.all().some(function (it) { return it.source === "kessam"; }));
    check("오답 문장은 미완료", store.kessam.record("ks-s1-2").done === false);
    clickNode(byId("ksReset"), "다시 놓기");
    check("다시 놓기 후 빈 방", ui.kessam.rooms.every(function (x) { return x === null; }));
    check("확인 버튼 다시 잠김", byId("ksCheck").getAttribute("disabled") !== null);

    clickNode(byId("ksBack"), "케쌤 목록");
    check("케쌤 홈 복귀", ui.view === "kessam");
    check("구조 진행 1/2", txt(byId("ksSt-s1")).indexOf("1/2") >= 0, txt(byId("ksSt-s1")));
    clickNode(byId("ksPlayS-kp-1"), "정석 듣기");
    check("의역 카드 들음 표시", byId("ksPair-kp-1").className.indexOf("is-heard") >= 0);
    check("들은 의역 기록", store.kessam.pairsHeard() >= 1, store.kessam.pairsHeard());

    ui.view = "output";
    g.KingApp.render();
    check("아웃풋에서 케쌤 진입", !!byId("outKessamBtn"));
    ui.view = "today";
    g.KingApp.render();
  }

  function v21TwoBodyChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var T = g.KING_TWOMENTOR;

    check("영어인바디 5항목", T.axes.length === 5, T.axes.length);
    check("영어인바디 10문항", T.questions.length === 10, T.questions.length);
    check("항목마다 2문항", T.axes.every(function (a) {
      return T.questions.filter(function (q) { return q.axis === a.id; }).length === 2;
    }));
    check("9단계 레벨", T.levels.length === 9 && T.levels[8].step === 9);
    check("추천 코스 5개 이상", T.courses.length >= 5, T.courses.length);

    var low = T.diagnose([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    check("올 0점 = 1단계", low.step === 1, low.step);
    check("올 0점 = 0점", low.pct === 0, low.pct);
    check("1단계는 왕초보 코스", low.course.id === "starter", low.course.id);
    var high = T.diagnose([2, 2, 2, 2, 2, 2, 2, 2, 2, 2]);
    check("올 만점 = 9단계", high.step === 9, high.step);
    check("올 만점 = 100점", high.pct === 100, high.pct);
    var mixed = T.diagnose([0, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
    check("발음 약하면 발음 코스", mixed.prescription.courseId === "pron", mixed.prescription.courseId);
    check("처방에 약점 표시", mixed.prescription.weakest.id === "pron", mixed.prescription.weakest.id);
    check("처방 3단계 계획", mixed.prescription.plan.length === 3);

    var note = T.mentorNote({}, [], "2026-12-13");
    check("멘토 노트 표현 3개", note.expressions.length === 3, note.expressions.length);
    check("주간 범위 표시", note.week === "12/7 ~ 12/13", note.week);
    check("한국인 멘토 꿀팁", !!note.krMentor.title && !!note.krMentor.body);
    check("원어민 멘토 꿀팁", !!note.nativeMentor.title && !!note.nativeMentor.body);
    check("이번 주 과제", !!note.assignment.title && !!note.assignment.body);

    goTabId("오늘");
    check("홈 상단 배너", !!byId("twoBodyBanner", ids.topbar) || !!byId("twoBodyBanner"));
    check("오늘 듀얼 멘토 카드", !!byId("twoNoteHome"));
    check("멘토 카드 표현 3개", byClass("two-expr", byId("twoNoteHome")).length === 3, byClass("two-expr", byId("twoNoteHome")).length);
    check("오늘 영어인바디 타일", byClass("feature-tile").some(function (n) { return txt(n).indexOf("영어인바디 진단") >= 0; }));
    tapText("영어인바디 진단");
    check("영어인바디 홈", ui.view === "twobody" && ui.two.phase === "intro");
    check("5항목 카드", byClass("two-axis-card").length === 5, byClass("two-axis-card").length);

    var xp0 = store.totalXp();
    clickNode(byId("twoStart"), "진단 시작");
    check("진단 시작", ui.two.phase === "quiz" && ui.two.idx === 0);
    check("첫 문항", txt(byId("twoQ")).indexOf("긴 영어 문장") >= 0, txt(byId("twoQ")).slice(0, 40));
    check("보기 3개", byClass("two-opt").length === 3, byClass("two-opt").length);

    for (var qi = 0; qi < T.questions.length; qi++) {
      var opt = byId("twoOpt-0");
      if (!opt) { check("문항 보기 " + qi, false); break; }
      opt.click();
    }
    check("진단 결과 화면", ui.two.phase === "result" && !!ui.two.result);
    check("1단계 결과", ui.two.result.step === 1, ui.two.result.step);
    check("9단계 게이지", byClass("two-step").length === 9, byClass("two-step").length);
    check("현재 단계 표시", byClass("two-step").filter(function (n) { return n.className.indexOf("is-on") >= 0; }).length === 1);
    check("5축 점수 막대", byClass("v20-axis").length >= 5, byClass("v20-axis").length);
    check("추천 코스 카드", !!byId("twoRx") && txt(byId("twoRx")).indexOf("추천 코스") >= 0);
    check("결과 듀얼 멘토 카드", !!byId("twoNoteResult"));
    check("진단 저장", !!store.two.last() && store.two.last().step === 1);
    check("진단 +10 XP", store.totalXp() === xp0 + 10, store.totalXp() - xp0);

    var sip0 = store.sip.all().filter(function (it) { return it.source === "twomentor"; }).length;
    clickNode(byId("twoNoteResult-sip-0"), "복습 담기");
    check("멘토 표현 복습 담기", store.sip.all().filter(function (it) { return it.source === "twomentor"; }).length === sip0 + 1);

    clickNode(byId("twoRedo"), "다시 진단");
    check("다시 진단 시작", ui.two.phase === "quiz" && ui.two.idx === 0);
    ui.two.phase = "intro";
    g.KingApp.render();
    check("지난 진단 카드", !!byId("twoLastCard") && txt(byId("twoLastCard")).indexOf("1단계") >= 0);
    clickNode(byId("twoLastCard"), "지난 결과");
    check("지난 결과 다시 보기", ui.two.phase === "result" && !!ui.two.result);
    clickNode(byId("twoHome"), "오늘로");
    check("오늘 복귀", ui.view === "today");
  }

  function v21NodetourChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var NT = g.KING_NODETOUR;

    check("중국어 지도 20장 이상", NT.maps.length >= 20, NT.maps.length);
    check("성조·발음 4장", NT.byLevel("tone").length === 4, NT.byLevel("tone").length);
    check("1급 8장", NT.byLevel("1").length === 8, NT.byLevel("1").length);
    check("2급 8장 이상", NT.byLevel("2").length >= 8, NT.byLevel("2").length);
    var bad = [];
    NT.maps.forEach(function (m) {
      if (!m.title || !m.sub || m.lines.length < 4) bad.push(m.id + ":문장");
      if (!(m.mistakes || []).length) bad.push(m.id + ":실수");
      m.lines.forEach(function (l) {
        if (!l.zh || !l.pinyin || !l.ko || !l.note) bad.push(m.id + ":필드");
      });
      m.mistakes.forEach(function (k) {
        if (!k.wrong || !k.right || !k.why) bad.push(m.id + ":실수필드");
      });
    });
    check("지도 구성 점검", bad.length === 0, bad.slice(0, 4).join(","));
    check("지도 번호 중복 없음", (function () {
      var seen = {};
      var dup = 0;
      NT.maps.forEach(function (m) { if (seen[m.id]) dup += 1; seen[m.id] = true; });
      return dup === 0;
    })());
    var model = NT.printModel(NT.byId("zh-l1-hello"), "quiz");
    check("문제지 모델", model.mode === "quiz" && model.rows.length === 6 && model.mistakes.length >= 1);
    check("복습 항목 4보기", NT.sipItem(NT.byId("zh-l1-hello"), 0).choices.length === 4);

    // 영어 모드에서는 지도 타일이 없습니다.
    check("영어 모드엔 지도 타일 없음", !byClass("feature-tile").some(function (n) { return txt(n).indexOf("한 장 중국어 지도") >= 0; }));

    var segs = byClass("seg-btn", ids.topbar);
    clickNode(segs[1], "중국어 전환");
    check("중국어 전환", store.get().lang === "zh");
    goTabId("오늘");
    check("중국어 오늘에 지도 타일", byClass("feature-tile").some(function (n) { return txt(n).indexOf("한 장 중국어 지도") >= 0; }));
    goTabId("도서관");
    check("도서관에 지도 카드", !!byId("nodetourEntry"));
    goTabId("오늘");

    tapText("한 장 중국어 지도");
    check("지도 목록", ui.view === "nodetour");
    check("지도 행 22개", byClass("nd-row").length === NT.maps.length, byClass("nd-row").length);

    clickNode(byId("ndMap-zh-l1-hello"), "인사 지도");
    check("지도 열림", ui.view === "nodetourMap" && ui.nodetour.mapId === "zh-l1-hello");
    var hello = NT.byId("zh-l1-hello");
    check("문장 6개", byClass("nd-line").length === hello.lines.length, byClass("nd-line").length);
    check("병음 표시", txt(first("nd-line")).indexOf("nǐ hǎo") >= 0, txt(first("nd-line")).slice(0, 40));
    check("단골 실수 표시", byClass("nd-mistake").length === hello.mistakes.length, byClass("nd-mistake").length);
    check("✕/✓ 비교", txt(byClass("nd-mistake")[0]).indexOf("我是很忙") >= 0 && txt(byClass("nd-mistake")[0]).indexOf("我很忙") >= 0);
    check("TTS·따라말하기 버튼", !!byId("ndPlay-0") && !!byId("ndPlaySlow-0") && !!byId("ndSpoke-0"));
    clickNode(byId("ndSpoke-0"), "따라 말했어요");
    check("따라 말하기 기록", (store.nodetour.record("zh-l1-hello").spoke & 1) === 1, store.nodetour.record("zh-l1-hello").spoke);
    check("따라 말함 표시", byClass("nd-line").some(function (n) { return n.className.indexOf("is-spoke") >= 0; }));

    var sip0 = store.sip.all().filter(function (it) { return it.source === "nodetour"; }).length;
    clickNode(byId("ndSip-0"), "실수 복습 담기");
    check("단골 실수 복습 담기", store.sip.all().filter(function (it) { return it.source === "nodetour"; }).length === sip0 + 1);

    var xp0 = store.totalXp();
    clickNode(byId("ndDone"), "학습 완료");
    check("지도 완료 저장", store.nodetour.record("zh-l1-hello").done === true);
    check("지도 +8 XP", store.totalXp() === xp0 + 8, store.totalXp() - xp0);
    check("완료 버튼 문구", txt(byId("ndDone")).indexOf("완료한 지도") >= 0);

    clickNode(byId("ndPrintSummary"), "A4 요약지");
    check("A4 요약지 화면", ui.view === "nodetourPrint" && ui.nodetour.printMode === "summary");
    check("요약지 병음 보임", txt(byId("ndPaper")).indexOf("nǐ hǎo") >= 0);
    check("요약지 단골 실수", txt(byId("ndPaper")).indexOf("我是很忙") >= 0);
    check("인쇄 버튼", !!byId("ndPrint"));
    clickNode(byId("ndPrintQuiz"), "A4 문제지");
    check("A4 문제지 화면", ui.nodetour.printMode === "quiz");
    check("문제지 병음 가림", txt(byId("ndPaper")).indexOf("nǐ hǎo") < 0);
    check("문제지 빈칸", byClass("is-blank").length >= hello.lines.length);

    clickNode(byId("ndPrintBack"), "지도로");
    check("지도 복귀", ui.view === "nodetourMap");
    var next = NT.nextOf("zh-l1-hello");
    check("다음 지도 버튼", !!byId("ndNextMap") && txt(byId("ndNextMap")).indexOf(next.title) >= 0);
    clickNode(byId("ndNextMap"), "다음 지도");
    check("다음 지도 열림", ui.view === "nodetourMap" && ui.nodetour.mapId === next.id);
    clickNode(byId("ndBack"), "지도 목록");
    check("목록 복귀·학습 1장", ui.view === "nodetour" && store.nodetour.doneCount() === 1, store.nodetour.doneCount());

    var segs2 = byClass("seg-btn", ids.topbar);
    clickNode(segs2[0], "영어 복귀");
    goTabId("오늘");
    check("영어로 복귀", store.get().lang === "en");
  }

  /* ---------- v22: 🥚 에그 스토리 · 드라마 파닉스 · 그림 단어 ---------- */
  function v22EggChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var E = g.KING_EGG;

    check("에그 스토리 6편 이상", E.STORIES.length >= 6, E.STORIES.length);
    var bad = [];
    E.STORIES.forEach(function (st) {
      if (st.lines.length < 4 || st.lines.length > 5) bad.push(st.id + ":장면수");
      if (!st.title || !st.titleEn || !st.sub) bad.push(st.id + ":제목");
      if (!st.bpm || st.bpm < 60 || st.bpm > 160) bad.push(st.id + ":BPM");
      st.lines.forEach(function (l) {
        if (!l.en || !l.ko || !l.who) bad.push(st.id + ":문장필드");
        if (!/[.!?]$/.test(l.en)) bad.push(st.id + ":문장부호");
      });
      if (E.promptsOf(st).length < 2) bad.push(st.id + ":확장질문");
      E.promptsOf(st).forEach(function (pr) {
        if (!pr.ask || !pr.askKo) bad.push(st.id + ":질문필드");
        if (pr.kind === "swap") {
          if (!pr.base || !(pr.swaps || []).length) bad.push(st.id + ":바꾸기");
          pr.swaps.forEach(function (sw) { if (!sw.from || !sw.to) bad.push(st.id + ":바꾸기필드"); });
        } else if (pr.kind === "why") {
          if (!(pr.options || []).length) bad.push(st.id + ":보기");
          if (!pr.model) bad.push(st.id + ":모범답");
        } else bad.push(st.id + ":질문종류");
      });
    });
    check("스토리 구성 점검", bad.length === 0, bad.slice(0, 4).join(","));
    check("확장 질문 14개 이상", E.expandCount() >= 14, E.expandCount());
    check("파닉스 4세트", E.PHONICS.length === 4, E.PHONICS.length);
    var phBad = [];
    E.PHONICS.forEach(function (set) {
      if (!set.a.ip || !set.b.ip || !set.a.ip || !set.b.ip) phBad.push(set.id + ":소리");
      if ((set.a.words || []).length < 4 || (set.b.words || []).length < 4) phBad.push(set.id + ":낱말");
      if ((set.pairs || []).length < 4) phBad.push(set.id + ":최소대립쌍");
      if ((set.story || []).length < 4) phBad.push(set.id + ":미니대화");
      if (!set.note) phBad.push(set.id + ":설명");
      set.pairs.forEach(function (p) { if (!p.a || !p.b || !p.koA || !p.koB) phBad.push(set.id + ":쌍필드"); });
    });
    check("파닉스 구성 점검", phBad.length === 0, phBad.slice(0, 4).join(","));
    check("그림 단어 12장", E.PICTURES.length === 12, E.PICTURES.length);
    check("그림마다 문장", E.PICTURES.every(function (p) { return /^(a|an) /.test(p.a) && p.ko && p.emoji; }));

    // 문장 바꾸기 · 채점
    var swap = E.promptById(E.storyById("wakeup"), "wakeup-swap1");
    var vars = E.variants(swap.base, swap.swaps);
    check("바꾸기 조합 4가지", vars.length === 4, vars.length);
    check("엄마→아빠 바꾸기", vars.some(function (v) { return v.text.indexOf("Dad") >= 0 && v.text.indexOf("Mom") < 0; }));
    check("우유→주스 바꾸기", E.replaceWord(swap.base, "milk", "juice").indexOf("juice") >= 0);
    check("낱말 일부는 안 바뀜", E.replaceWord("Good morning, Mom!", "Mom", "Dad") === "Good morning, Dad!");
    var full = vars[vars.length - 1].text;
    check("모범 문장 채점 만점", E.checkAnswer(full, swap, "en").ok === true, E.checkAnswer(full, swap, "en").score);
    check("기본 문장도 통과", E.checkAnswer(swap.base, swap, "en").ok === true, E.checkAnswer(swap.base, swap, "en").score);
    check("엉뚱한 문장은 다시", E.checkAnswer("I like apples.", swap, "en").ok === false, E.checkAnswer("I like apples.", swap, "en").score);
    check("빈 답 empty", E.checkAnswer("   ", swap, "en").tone === "empty");
    check("복습용 문장은 완성형", E.sipSentence(swap) === full, E.sipSentence(swap));

    // 리듬 챈트 계획
    var plan = E.chantPlan(E.storyById("wakeup"));
    check("챈트 4박자 × 5문장", plan.steps.length === 20, plan.steps.length);
    check("챈트 시작·끝 시각", plan.totalMs === 20 * plan.beatMs && plan.steps[0].atMs === 0, plan.totalMs);
    check("한 문장씩 강박", plan.steps.filter(function (st) { return st.strong; }).length === 5);
    check("챈트 멜로디 있음", plan.steps.every(function (st) { return st.freq > 200 && st.durMs > 0; }));

    // 파닉스 퀴즈 · 그림 퀴즈
    var set0 = E.phonicsById("ae");
    var sq = E.soundQuiz(set0);
    check("소리 퀴즈 8문항", sq.length === 8, sq.length);
    check("소리 퀴즈 보기 2개", sq.every(function (q) { return q.options.length === 2; }));
    check("소리 퀴즈 정답 소리", sq[0].options[sq[0].answer === "a" ? 0 : 1] === set0.a.ip, sq[0].options.join("/"));
    var pq = E.pictureQuiz(8);
    check("그림 퀴즈 8문항", pq.length === 8, pq.length);
    check("그림 퀴즈 보기 4개", pq.every(function (q) { return q.options.length === 4; }));
    check("그림 퀴즈 정답 포함", pq.every(function (q) { return q.options.indexOf(q.answer) >= 0; }));
    check("그림 복습 항목 4보기", E.pictureSip(E.PICTURES[0]).choices.length === 4);
    check("파닉스 복습 항목 2보기", E.phonicsSip(set0, "cat", "a").choices.length === 2);

    // 화면: 오늘 타일 → 에그 홈
    goTabId("오늘");
    check("에그 스토리 타일", byClass("feature-tile").some(function (n) { return txt(n).indexOf("에그 스토리") >= 0; }));
    tapText("🥚 에그 스토리");
    check("에그 홈 열림", ui.view === "egg");
    check("3분할 탭", byClass("egg-seg-btn").length === 3, byClass("egg-seg-btn").length);
    check("스토리 목록 7편", byClass("egg-story").length === E.STORIES.length, byClass("egg-story").length);

    clickNode(byId("eggStory-wakeup"), "일어나서 아침");
    check("스토리 화면", ui.view === "eggStory" && ui.egg.storyId === "wakeup");
    check("문장 카드 5장", byClass("egg-line").length === 5, byClass("egg-line").length);
    check("챈트 버튼", !!byId("eggChant") && txt(byId("eggChant")).indexOf("챈트") >= 0);

    clickNode(byId("eggLine-0"), "첫 문장 콕");
    var rec0 = store.egg.story("wakeup");
    check("들은 문장 기록", rec0.heard["0"] === 1, rec0.heard["0"]);
    check("한국어 뜻 펼침", (byId("eggLine-0").className || "").indexOf("is-open") >= 0);
    check("뜻 텍스트 있음", txt(byId("eggLine-0")).indexOf("좋은 아침") >= 0, txt(byId("eggLine-0")).slice(0, 30));
    clickNode(byId("eggLine-2"), "세 번째 문장");
    check("두 문장 들음", Object.keys(store.egg.story("wakeup").heard).length === 2);

    clickNode(byId("eggChant"), "챈트 시작");
    check("챈트 켜짐", !!ui.egg.chant && ui.egg.chant.on === true);
    check("첫 문장 강조", ui.egg.chant && ui.egg.chant.line === 0, ui.egg.chant && ui.egg.chant.line);
    check("문장에 리듬 표시", (byId("eggLine-0").className || "").indexOf("is-rhythm") >= 0);
    clickNode(byId("eggChant"), "챈트 멈추기");
    check("챈트 꺼짐", !ui.egg.chant || ui.egg.chant.on === false);
    check("리듬 표시 사라짐", (byId("eggLine-0").className || "").indexOf("is-rhythm") < 0);

    var xp0 = store.totalXp();
    clickNode(byId("eggStoryDone"), "이야기 완료");
    check("스토리 완료 저장", store.egg.story("wakeup").done === true);
    check("스토리 +6 XP", store.totalXp() === xp0 + E.storyXp, store.totalXp() - xp0);
    check("스토리 완료 1편", store.egg.doneCount() === 1, store.egg.doneCount());

    // 「나라면?」 바꾸기
    var swapInput = byId("eggExpIn-wakeup-swap1");
    check("바꾸기 칸 있음", !!swapInput && swapInput.value === swap.base, swapInput && swapInput.value);
    clickNode(byId("eggSwap-wakeup-swap1-1"), "우유→주스 칩");
    check("칩으로 문장 바뀜", byId("eggExpIn-wakeup-swap1").value.indexOf("juice") >= 0, byId("eggExpIn-wakeup-swap1").value);
    clickNode(byId("eggSwap-wakeup-swap1-0"), "엄마→아빠 칩");
    check("칩 두 개 반영", byId("eggExpIn-wakeup-swap1").value === full, byId("eggExpIn-wakeup-swap1").value);
    clickNode(byId("eggExpGo-wakeup-swap1"), "확인");
    check("채점 통과", ui.egg.expFb["wakeup-swap1"] && ui.egg.expFb["wakeup-swap1"].ok === true);
    check("피드백 칸", !!byId("eggExpFb-wakeup-swap1"));

    var sip0 = store.sip.all().filter(function (it) { return it.source === "egg"; }).length;
    clickNode(byId("eggExpSave-wakeup-swap1"), "복습 담기");
    var sipEgg = store.sip.all().filter(function (it) { return it.source === "egg"; });
    check("확장 문장 복습 담기", sipEgg.length === sip0 + 1, sipEgg.length);
    check("복습 항목 4보기", !!sipEgg[0] && sipEgg[0].choices.length === 4, sipEgg[0] && sipEgg[0].choices.length);
    check("복습 답은 완성 문장", !!sipEgg[0] && sipEgg[0].answer === full);

    // 「나라면?」 열린 질문
    clickNode(byId("eggWhyOpt-wakeup-why1-0"), "모범 답 고르기");
    check("열린 질문 기록", store.egg.story("wakeup").answers["wakeup-why1"] && store.egg.story("wakeup").answers["wakeup-why1"].ok === true);
    check("모범 답 보임", txt(byId("eggExp-wakeup-why1")).indexOf("brush my teeth") >= 0);

    // 파닉스
    clickNode(byId("eggBackHome"), "에그 홈으로");
    clickNode(byId("eggTab-phonics"), "파닉스 탭");
    check("파닉스 목록 4세트", byClass("egg-phset").length === 4, byClass("egg-phset").length);
    clickNode(byId("eggPhSet-ae"), "/ae/ 세트");
    check("파닉스 세트 화면", ui.view === "eggPhonicsSet" && ui.egg.phonicsId === "ae");
    check("소리 카드 2개", byClass("egg-sound").length === 2, byClass("egg-sound").length);
    check("소리 낱말 8개", byClass("egg-sound-word").length === 8, byClass("egg-sound-word").length);
    check("미니 대화 4문장", byClass("egg-line", byClass("view-egg-phonics-set")[0]).length === 4);
    check("최소대립쌍 4쌍", byClass("egg-pair").length === 4, byClass("egg-pair").length);
    check("소리 퀴즈 8문항", byClass("egg-ph-q").length === 8, byClass("egg-ph-q").length);

    clickNode(byId("eggSW-ae-a-0"), "cat 듣기");
    check("낱말 들음 기록", store.egg.phonicsSet("ae").heard["cat"] === 1, store.egg.phonicsSet("ae").heard["cat"]);
    check("들은 낱말 표시", (byId("eggSW-ae-a-0").className || "").indexOf("is-heard") >= 0);
    clickNode(byId("eggPair-ae-0-b"), "cake 듣기");
    check("최소대립쌍 듣기", store.egg.phonicsSet("ae").heard["cake"] === 1);

    var sipPh0 = store.sip.all().filter(function (it) { return it.kind === "sound"; }).length;
    var right0 = sq[0].answer === "a" ? 0 : 1;
    clickNode(byId("eggPhOpt-0-" + (right0 === 0 ? 1 : 0)), "일부러 틀리기");
    check("틀린 소리 복습 담기", store.sip.all().filter(function (it) { return it.kind === "sound"; }).length === sipPh0 + 1);
    check("틀린 문항 표시", (byId("eggPhQ-0").className || "").indexOf("is-wrong") >= 0);
    check("정답 표시", (byId("eggPhOpt-0-" + right0).className || "").indexOf("is-answer") >= 0);
    clickNode(byId("eggPhOpt-1-" + (sq[1].answer === "a" ? 0 : 1)), "맞히기");
    check("맞힌 문항 표시", (byId("eggPhQ-1").className || "").indexOf("is-right") >= 0);
    check("퀴즈 채점 기록", store.egg.phonicsSet("ae").tries === 2 && store.egg.phonicsSet("ae").right === 1,
      store.egg.phonicsSet("ae").tries + "/" + store.egg.phonicsSet("ae").right);

    var xp1 = store.totalXp();
    clickNode(byId("eggPhDone"), "세트 완료");
    check("파닉스 완료 저장", store.egg.phonicsSet("ae").done === true);
    check("파닉스 +5 XP", store.totalXp() === xp1 + E.phonicsXp, store.totalXp() - xp1);
    clickNode(byId("eggPhBack"), "파닉스 목록");
    check("파닉스 목록 복귀", ui.view === "egg" && ui.egg.tab === "phonics");

    // 그림 단어
    clickNode(byId("eggTab-pic"), "그림 단어 탭");
    check("그림 카드 12장", byClass("egg-pic").length === 12, byClass("egg-pic").length);
    clickNode(byId("eggPic-cat"), "고양이 카드");
    check("그림 본 기록", store.egg.pictureSeenCount() === 1, store.egg.pictureSeenCount());
    check("답 펼침", (byId("eggPic-cat").className || "").indexOf("is-open") >= 0);
    check("답 문장 있음", txt(byId("eggPic-cat")).indexOf("It's a cat.") >= 0, txt(byId("eggPic-cat")).slice(0, 30));
    clickNode(byId("eggPicSip-cat"), "그림 복습 담기");
    check("그림 복습 담기", store.sip.all().filter(function (it) { return it.id === "egg-pic-cat"; }).length === 1);

    clickNode(byId("eggPicQuiz"), "그림 퀴즈");
    check("그림 퀴즈 화면", ui.view === "eggPicQuiz" && !!ui.egg.picQuiz);
    check("퀴즈 8문항", ui.egg.picQuiz.items.length === 8, ui.egg.picQuiz.items.length);
    check("보기 4개", byClass("egg-pq-opt").length === 4, byClass("egg-pq-opt").length);
    var firstQ = ui.egg.picQuiz.items[0];
    var wrongOpt = firstQ.options.filter(function (o) { return o !== firstQ.answer; })[0];
    var wrongIdx = firstQ.options.indexOf(wrongOpt);
    clickNode(byId("eggPqOpt-" + wrongIdx), "틀린 보기");
    check("틀린 그림 복습 담기", store.sip.all().filter(function (it) { return it.id === "egg-pic-" + firstQ.id; }).length === 1);
    check("정답 보기 표시", (byId("eggPqOpt-" + firstQ.options.indexOf(firstQ.answer)).className || "").indexOf("is-answer") >= 0);
    check("다음 문제 버튼", !!byId("eggPqNext"));
    clickNode(byId("eggPqNext"), "다음 그림");
    check("두 번째 문제", ui.egg.picQuiz.idx === 1);
    for (var qi = 1; qi < 8; qi++) {
      var it = ui.egg.picQuiz.items[ui.egg.picQuiz.idx];
      clickNode(byId("eggPqOpt-" + it.options.indexOf(it.answer)), "정답 " + qi);
      if (byId("eggPqNext")) clickNode(byId("eggPqNext"), "다음 " + qi);
    }
    check("퀴즈 결과", ui.egg.picQuiz.phase === "result", ui.egg.picQuiz.phase);
    check("결과 점수", txt(byId("eggPqScore")).indexOf("7 / 8") >= 0, txt(byId("eggPqScore")));
    check("퀴즈 기록 저장", store.egg.quizStats().tries === 1 && store.egg.quizStats().best === 88, store.egg.quizStats().best);
    var xp2 = store.totalXp();
    clickNode(byId("eggPqBoard"), "그림 카드로");
    check("그림 카드 복귀", ui.view === "egg" && ui.egg.tab === "pic");
    check("퀴즈 보상은 한 번", xp2 === store.totalXp(), store.totalXp() - xp2);

    check("에그 저장 정리", store.get().egg && typeof store.get().egg.chant.plays === "number");
    goTabId("오늘");
    check("오늘로 복귀", ui.view === "today");
  }

  /* ---------- v23: 프락티카 3종 — 교정 톤 · 한국어 보조/힌트 칩 · 내 사진·주제 + 단어 담기 ---------- */
  function v23PraktikaChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var P = g.KING_PRAKTIKA;

    function wordNode(w) {
      return collect(ids.main).filter(function (n) {
        return n.className && (" " + n.className + " ").indexOf(" tt-word ") >= 0 &&
          n.getAttribute("data-word") === w;
      })[0] || null;
    }

    check("교정 톤 3단계", P.tones.length === 3 &&
      P.tones.map(function (t) { return t.id; }).join(",") === "soft,balanced,strict");
    check("기본 톤은 균형", store.tutor.prefs().tone === "balanced", store.tutor.prefs().tone);
    check("상황 사진 8장", P.scenes.length === 8, P.scenes.length);
    var badScene = 0;
    P.scenes.forEach(function (sc) { if (!sc.turns || sc.turns.length !== 3) badScene += 1; });
    check("장면마다 3턴", badScene === 0, badScene);
    check("단어 사전 150개 이상", Object.keys(P.glossary).length >= 150, Object.keys(P.glossary).length);
    check("단어 뜻", (P.wordInfo("coffee") || {}).ko === "커피");
    check("단어 활용형", (P.wordInfo("meetings") || {}).base === "meeting");
    check("메모 분류 여행", (P.classify("제주도 여행") || {}).id === "trip", (P.classify("제주도 여행") || {}).id);
    check("메모 분류 회사", (P.classify("회사 발표 준비") || {}).id === "office");
    check("빈 메모는 시작 안 함", P.buildCustom({ memo: "   " }) === null);
    check("낱말이 안 걸리는 메모는 내 주제 회화", (P.buildCustom({ memo: "오늘 기분이 좋아요" }) || {}).sceneId === "memo",
      (P.buildCustom({ memo: "오늘 기분이 좋아요" }) || {}).sceneId);
    check("내 주제 회화도 3턴", ((P.buildCustom({ memo: "오늘 기분이 좋아요" }) || {}).turns || []).length === 3);

    var bad = {
      text: "i very good", total: 40, pron: 55, grammar: 60, fluency: 55,
      notes: [{ kind: "grammar", text: "I 뒤에는 동사원형을 써요." }],
      way: { mine: "i very good", better: "I'm doing really well.", ko: "저는 아주 잘 지내요.", why: "be동사를 써요." }
    };
    var fSoft = P.feedback(bad, "soft");
    var fBal = P.feedback(bad, "balanced");
    var fStr = P.feedback(bad, "strict");
    check("부드럽게는 교정이 적음", fSoft.lines.length < fStr.lines.length, fSoft.lines.length + " / " + fStr.lines.length);
    check("엄격은 문장부호·어휘까지", fStr.lines.some(function (l) { return l.kind === "punct"; }) &&
      fStr.lines.some(function (l) { return l.kind === "vocab"; }));
    check("톤마다 첫말이 다름", fSoft.head !== fBal.head && fBal.head !== fStr.head);
    check("깔끔한 문장은 통과", P.feedback({ text: "I had a busy day at work.", total: 90, notes: [] }, "strict").lines[0].kind === "good");

    goTabId("오늘");
    tapText("베더스피크 프리토크");
    check("튜터 홈(v23)", ui.view === "tutor");
    check("교정 톤 버튼 3개", byClass("pk-tone").length === 3, byClass("pk-tone").length);
    check("한국어 설명 기본 ON", byId("pkKo").getAttribute("aria-pressed") === "true");
    clickNode(byId("pkTone-strict"), "엄격 톤 고르기");
    check("고른 톤 저장", store.tutor.prefs().tone === "strict");
    check("고른 톤 표시", byId("pkTone-strict").getAttribute("aria-pressed") === "true" &&
      byId("pkTone-balanced").getAttribute("aria-pressed") === "false");
    clickNode(byId("pkKo"), "한국어 설명 끄기");
    check("한국어 OFF 저장", store.tutor.prefs().ko === false);
    clickNode(byId("pkKo"), "한국어 설명 켜기");
    check("한국어 ON 저장", store.tutor.prefs().ko === true);

    check("내 사진·주제 카드", !!byId("pkCustom") && byClass("pk-scene").length === 8, byClass("pk-scene").length);
    var memo = byId("pkMemo");
    memo.value = "제주도 여행";
    memo.dispatch("input");
    clickNode(byId("pkStart"), "내 주제로 시작");
    check("내 주제 회화 시작", ui.view === "tutorTalk" && !!ui.tutor.topic, ui.view);
    check("메모가 주제로", ui.tutor.topic.memo === "제주도 여행", ui.tutor.topic.memo);
    check("여행 장면으로 분류", ui.tutor.topic.sceneId === "trip", ui.tutor.topic.sceneId);
    check("내 주제 카드 보임", !!byId("pkRunTopic"));
    check("장면에 맞는 첫 질문", txt(first("tt-q-en")).indexOf("How long are you staying") >= 0, txt(first("tt-q-en")));
    check("힌트 칩 3개 + 그대로 보내기", byClass("tt-chip").length === 3 && byClass("tt-chip-go").length === 3);
    check("누를 수 있는 단어", byClass("tt-word").length >= 5, byClass("tt-word").length);

    var input = byId("ttInput");
    input.value = "i very good";
    input.dispatch("input");
    clickNode(byId("ttSend"), "엄격 모드 채점");
    check("엄격 교정 카드", byClass("pk-fb").length === 1 && byClass("pk-fb-line").length >= 3, byClass("pk-fb-line").length);
    check("엄격 톤 표시", byClass("pk-fb").length === 1 && byClass("pk-fb")[0].className.indexOf("is-strict") >= 0);
    clickNode(byId("pkTalkTone-soft"), "대화 중 부드럽게");
    check("대화 중 톤 바꿈", store.tutor.prefs().tone === "soft" && byClass("pk-fb-line").length < 3, byClass("pk-fb-line").length);

    var wn = wordNode("good");
    clickNode(wn, "문장 속 단어 누르기");
    check("단어장에 담김", store.sip.all().some(function (w) { return w.id === "tt-word-good"; }));
    check("담긴 배지", !!wn && wn.className.indexOf("is-saved") >= 0, wn ? wn.className : "none");
    check("단어가 복습 문제로", (function () {
      var it = store.sip.all().filter(function (w) { return w.id === "tt-word-good"; })[0];
      return !!it && it.answer === "good" && it.prompt === "좋은" && it.choices.length === 3 && it.source === "tutor";
    })());
    check("한국어 해석 있음", byClass("pk-fb-ko").length >= 1);
    clickNode(byId("pkTalkKo"), "대화 중 한국어 끄기");
    check("한국어 끄면 해석 사라짐", byClass("pk-fb-ko").length === 0 && byClass("pk-fb-why").length === 0);

    clickNode(byId("ttBack"), "프리토크로");
    check("프리토크 홈 복귀", ui.view === "tutor");
    g.KingApp.setTutorCustom({ memo: "" });
    clickNode(byId("pkScene-cafe"), "카페 상황 고르기");
    check("상황 사진 선택됨", ui.tutorCustom.sceneId === "cafe", ui.tutorCustom.sceneId);
    clickNode(byId("pkStart"), "카페로 시작");
    check("상황 사진 회화", ui.tutor.topic.sceneId === "cafe" && ui.tutor.topic.title === "카페에서", ui.tutor.topic.title);
    check("카페 첫 질문", txt(first("tt-q-en")).indexOf("What can I get for you") >= 0, txt(first("tt-q-en")));
    check("한국어 OFF면 질문 해석 숨김", !first("tt-q-ko") && !!byId("pkQKo"));
    clickNode(byId("pkQKo"), "뜻 보기");
    check("뜻 보기는 이번만", !!first("tt-q-ko") && store.tutor.prefs().ko === false);
    clickNode(byId("pkTalkKo"), "한국어 켜기");
    check("한국어 ON이면 질문 해석", !!first("tt-q-ko") && store.tutor.prefs().ko === true);
    clickNode(byId("ttChip-0"), "힌트 칩");
    check("힌트가 입력창으로", ui.tutor.input === "A latte, please.", ui.tutor.input);
    check("힌트만으로는 채점 전", ui.tutor.phase === "ask");
    clickNode(byId("ttChipGo-1"), "힌트 그대로 보내기");
    check("힌트 바로 보내기 채점", ui.tutor.phase === "result" &&
      ui.tutor.log.some(function (m) { return m.who === "me"; }));

    clickNode(byId("ttBack"), "프리토크로");
    g.KingApp.setTutorCustom({ memo: "", sceneId: "", photo: "data:image/png;base64,iVBORw0KGgo=" });
    g.KingApp.render();
    check("사진 미리보기", !!first("pk-photo-img"));
    clickNode(byId("pkStart"), "사진으로 시작");
    check("사진 회화 시작", ui.tutor.topic.sceneId === "photo" && !!ui.tutor.topic.photo, ui.tutor.topic.sceneId);
    check("사진이 회화에 보임", !!first("pk-run-photo"));
    check("사진 장면 질문", txt(first("tt-q-en")).indexOf("What do you see in this picture") >= 0, txt(first("tt-q-en")));

    g.KingApp.setTutorCustom({ memo: "", sceneId: "", photo: "" });
    store.tutor.setPrefs({ tone: "balanced", ko: true });
    ui.view = "today";
    g.KingApp.render();
    check("v23 뒤 오늘로 복귀", ui.view === "today");
  }


  /* ============================================================
   * v24 — 링글식 CAFP 진단 · 패러프레이징 · 브리핑 토론 · 3초 스피드 입트기
   * ============================================================ */

  function v24RingleChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var R = g.KING_RINGLE;
    var SU = g.KING_SPEAKUP;

    check("CAFP 4영역", R.AREAS.length === 4 && R.AREAS.map(function (a) { return a.id; }).join("") === "CAFP");
    check("브리핑 6편", R.BRIEFS.length === 6, R.BRIEFS.length);
    var badBrief = 0;
    R.BRIEFS.forEach(function (b) {
      if (b.questions.length !== 3 || b.vocab.length < 5 || !b.body.length || !b.summary) badBrief += 1;
    });
    check("브리핑마다 질문 3개·어휘 5개 이상·요약", badBrief === 0, badBrief);
    check("브리핑 카테고리 3종", R.CATS.length === 4 &&
      R.briefsByCat("business").length >= 2 && R.briefsByCat("news").length >= 2 && R.briefsByCat("daily").length >= 2);
    check("브리핑 질문에 모범 답안", R.BRIEFS.every(function (b) {
      return b.questions.every(function (q) { return q.model && q.model.en && q.ko && q.hints.length === 3; });
    }));
    check("패러프레이징 통문장 30개", R.PHRASES.length === 30, R.PHRASES.length);
    check("업그레이드 규칙 30개 이상", R.RULES.length >= 30, R.RULES.length);
    check("스피드 문장 60개", SU.ITEMS.length === 60, SU.ITEMS.length);
    check("스피드 주제 8종", SU.TAGS.length === 9, SU.TAGS.length);
    var badItem = 0;
    SU.ITEMS.forEach(function (it) {
      if (!it.ko || !it.en || !it.alt || !it.tip || !SU.tagById(it.tag) || it.level < 1 || it.level > 3) badItem += 1;
    });
    check("스피드 문장마다 한국어·영어·다른 말·팁", badItem === 0, badItem);
    var ids = {};
    SU.ITEMS.forEach(function (it) { ids[it.id] = 1; });
    check("스피드 문장 id 중복 없음", Object.keys(ids).length === SU.ITEMS.length);

    // --- CAFP 분석 ---
    var rep = R.analyze({
      turns: [
        { text: "I think this is very good.", pron: 80, grammar: 85, fluency: 70, seconds: 4 },
        { text: "I go to home yesterday.", pron: 65, grammar: 60, fluency: 60, seconds: 5 },
        { text: "Because it is very important for my job, I want to improve my English.", pron: 72, grammar: 88, fluency: 75, seconds: 8 }
      ],
      mode: "tutor", title: "테스트"
    });
    check("CAFP 영역 4개 점수", rep.areas.length === 4 && rep.areas.every(function (a) { return a.score > 0 && a.level >= 1 && a.level <= 9; }));
    check("CAFP 종합 레벨 1~9", rep.level >= 1 && rep.level <= 9, rep.level);
    check("예상 OPIc 등급", /^(NL|NM|NH|IL|IM1|IM2|IM3|IH|AL)$/.test(rep.grades.opic.grade), rep.grades.opic.grade);
    check("예상 토익스피킹 1~8급", rep.grades.toeic.grade >= 1 && rep.grades.toeic.grade <= 8, rep.grades.toeic.grade);
    check("Ringle's Tip 3가지", rep.tips.length === 3, rep.tips.length);
    check("팁이 내 문장·숫자를 인용", rep.tips.some(function (t) { return /단어|점|발음/.test(t.text); }));
    check("문법 문제를 짚음", rep.notes.some(function (n) { return n.indexOf("home") >= 0; }), rep.notes.join(" | "));
    var noMic = R.analyze({ turns: [{ text: "I like coffee and tea." }] });
    check("마이크 없으면 발음은 추정", noMic.areas[3].estimated === true && noMic.areas[1].estimated === true);
    var shortRep = R.analyze({ turns: [{ text: "I like it." }] });
    check("짧은 문장은 복잡성 점수가 낮음", shortRep.areas[0].score < rep.areas[0].score, shortRep.areas[0].score + " < " + rep.areas[0].score);

    // --- 패러프레이징 ---
    var up1 = R.upgrade("I think this is very good.");
    check("통문장 업그레이드", up1.text === "I'd say it's excellent." && up1.ko, up1.text);
    var up2 = R.upgrade("i dont like very busy days");
    check("규칙 업그레이드 + 문법 교정", up2.text.indexOf("swamped") >= 0 && up2.text.indexOf("don't") >= 0, up2.text);
    check("바뀐 이유를 남김", up2.changes.length >= 1 && !!up2.changes[0].why);
    var cmp = R.compare("i dont like very busy days");
    check("문법 교정안", cmp.grammar.text === "I don't like very busy days.", cmp.grammar.text);
    check("문법 교정 이유", cmp.grammar.notes.length >= 2, cmp.grammar.notes.length);
    check("이미 자연스러운 문장", R.upgrade("I had a busy day at work.").changes.length === 0);

    // --- 스피드 덱 ---
    var deck = SU.buildDeck({ tag: "food", count: 5 });
    check("주제별 덱", deck.length === 5 && deck.every(function (it) { return it.tag === "food"; }), deck.length);
    check("속도 단계 2·3·5초", SU.SPEEDS.map(function (s) { return s.id; }).join(",") === "2,3,5");
    check("카운트다운 3단계", SU.countdown(3).join("") === "321");
    var gradeGood = SU.grade(SU.itemById("d01"), "I've got to run");
    check("따라 말하기 채점", gradeGood.ok === true, gradeGood.ratio);
    var gradeBad = SU.grade(SU.itemById("d01"), "completely different words here");
    check("다른 말은 다시", gradeBad.ok === false);
    var sum = SU.summary([{ ok: true }, { ok: true }, { ok: false, again: true }, { ok: false, skipped: true }]);
    check("드릴 요약", sum.total === 4 && sum.good === 2 && sum.again === 1 && sum.skipped === 1 && sum.hit === 50, JSON.stringify(sum));

    // --- UI: 오늘 타일 → 링글 홈 ---
    ui.view = "today";
    g.KingApp.render();
    check("링글 타일 3개", byClass("feature-tile").filter(function (n) {
      var t = n.textContent || "";
      return t.indexOf("링글") >= 0 || t.indexOf("브리핑") >= 0 || t.indexOf("스피드 입트기") >= 0;
    }).length === 3);
    tapText("링글 CAFP");
    check("링글 홈 열림", ui.view === "ringle", ui.view);
    check("진단 코스 4개", byClass("rn-act").length === 4, byClass("rn-act").length);

    // --- 패러프레이징 화면 (교정 모드 3단계) ---
    tapText("패러프레이징 노트");
    check("패러프레이징 열림", ui.view === "ringlePara", ui.view);
    check("교정 모드 버튼 3개", byClass("rn-mode").length === 3, byClass("rn-mode").length);
    clickNode(byId("rnMode-grammar"), "문법 교정 모드");
    check("모드 저장", store.ringle.prefs().mode === "grammar", store.ringle.prefs().mode);
    clickNode(byId("rnMode-native"), "원어민식 모드");
    check("원어민식 모드 저장", store.ringle.prefs().mode === "native");
    clickNode(byId("rnMode-both"), "둘 다 보기");
    check("둘 다 모드 저장", store.ringle.prefs().mode === "both");
    var inp = byId("rnParaInput");
    inp.value = "Please give me the file.";
    inp.dispatch("input");
    clickNode(byId("rnParaGo"), "비교하기");
    check("비교 결과 문법 카드", !!byId("rnParaUpGrammar") || byClass("rn-g").length >= 1, byClass("rn-g").length);
    check("비교 결과 원어민 카드", byClass("rn-up").length === 1, byClass("rn-up").length);
    var sipBefore = store.sip.count("en");
    clickNode(byId("rnParaUpSave"), "복습 큐에 담기");
    check("패러프레이징 복습 큐", store.sip.count("en") === sipBefore + 1, store.sip.count("en") - sipBefore);

    // --- 프리토크 → CAFP 리포트 ---
    ui.view = "today";
    g.KingApp.render();
    tapText("베더스피크 프리토크");
    check("튜터 홈(v24)", ui.view === "tutor");
    check("튜터 교정 방식 카드", !!byId("rnSetting"));
    clickNode(byId("ttStart"), "프리토크 시작");
    check("프리토크 시작(v24)", ui.view === "tutorTalk");
    g.KingApp.setRingleMode("native");
    var input = byId("ttInput");
    input.value = "I think this is very good.";
    input.dispatch("input");
    clickNode(byId("ttSend"), "1턴 보내기");
    check("1턴 원어민식 카드", byClass("rn-up").length === 1, byClass("rn-up").length);
    check("원어민식 모드에서는 문법 카드 숨김", byClass("pk-fb").length === 0, byClass("pk-fb").length);
    clickNode(byId("ttNext"), "2턴으로");
    g.KingApp.setRingleMode("grammar");
    var input2 = byId("ttInput");
    input2.value = "i go to home yesterday and i very tired";
    input2.dispatch("input");
    clickNode(byId("ttSend"), "2턴 보내기");
    check("문법 모드에서 문법 카드", byClass("pk-fb").length === 1, byClass("pk-fb").length);
    check("문법 모드에서 원어민 카드 숨김", byClass("rn-up").length === 0, byClass("rn-up").length);
    clickNode(byId("ttNext"), "3턴으로");
    g.KingApp.setRingleMode("both");
    var input3 = byId("ttInput");
    input3.value = "Because it is very important for my job, I want to improve my English.";
    input3.dispatch("input");
    clickNode(byId("ttSend"), "3턴 보내기");
    check("둘 다 모드에서 문법 카드", byClass("pk-fb").length === 1, byClass("pk-fb").length);
    check("둘 다 모드에서 원어민 카드", byClass("rn-up").length === 1, byClass("rn-up").length);
    clickNode(byId("ttNext"), "대화 마치기");
    check("튜터 대화 완료", ui.tutor.phase === "done");
    check("CAFP 미리보기", !!byId("rnCafpPreview"));
    check("CAFP 리포트 저장", !!store.ringle.last() && !!ui.tutor.cafpId, ui.tutor.cafpId);
    clickNode(byId("rnOpenReport"), "CAFP 리포트 열기");
    check("리포트 화면", ui.view === "ringleReport", ui.view);
    check("리포트 레벨", /Ringle Level/.test(txt(byId("rnReportLevel"))), txt(byId("rnReportLevel")));
    check("리포트 영역 막대 4개", byClass("rn-area").length >= 4, byClass("rn-area").length);
    check("리포트 팁 3개", byClass("rn-tip").length === 3, byClass("rn-tip").length);
    check("리포트 문장 비교", byClass("rn-turn").length >= 3, byClass("rn-turn").length);

    // --- 브리핑 토론 ---
    clickNode(byId("rnAgainBrief"), "브리핑으로");
    check("브리핑 목록", ui.view === "briefing", ui.view);
    check("브리핑 카드 6개", byClass("rn-brief").length === 6, byClass("rn-brief").length);
    clickNode(byId("rnBrief-ai-office"), "AI 사무실 아티클");
    check("아티클 화면", ui.view === "briefingArticle", ui.view);
    check("핵심 어휘 6개", byClass("rn-vocab-row").length === 6, byClass("rn-vocab-row").length);
    check("질문 3개", byClass("rn-question").length === 3, byClass("rn-question").length);
    clickNode(byId("rnBriefStart"), "토론 시작");
    check("토론 화면", ui.view === "briefingTalk", ui.view);
    check("힌트 3개", byClass("rn-hint").length === 3, byClass("rn-hint").length);
    var ti = byId("rnTalkInput");
    ti.value = "I would delegate scheduling, because it takes my morning.";
    ti.dispatch("input");
    clickNode(byId("rnTalkSend"), "1번 답");
    check("토론 답 결과", !!byId("rnTalkResult"));
    check("토론 원어민 업그레이드", byClass("rn-up").length === 1, byClass("rn-up").length);
    check("모범 답안", byClass("rn-talk-model").length === 1);
    clickNode(byId("rnTalkNext"), "2번 질문");
    check("2번 질문", ui.briefRun.i === 1, ui.briefRun.i);
    var ti2 = byId("rnTalkInput");
    ti2.value = "Pay decisions should never be delegated to AI.";
    ti2.dispatch("input");
    clickNode(byId("rnTalkSend"), "2번 답");
    clickNode(byId("rnTalkNext"), "3번 질문");
    var ti3 = byId("rnTalkInput");
    ti3.value = "It has. Long emails used to take ten minutes, now I get a summary in seconds.";
    ti3.dispatch("input");
    clickNode(byId("rnTalkSend"), "3번 답");
    clickNode(byId("rnTalkNext"), "토론 마치기");
    check("브리핑 토론 리포트", ui.view === "ringleReport", ui.view);
    check("브리핑 완료 저장", store.ringle.brief("ai-office").done === true &&
      store.ringle.brief("ai-office").answers.length === 3);
    check("브리핑 완료 수 1", store.ringle.briefCount() === 1, store.ringle.briefCount());

    // --- 3초 스피드 입트기 ---
    ui.view = "speakup";
    g.KingApp.render();
    check("스피드 설정 화면", ui.view === "speakup");
    check("주제 칩 9개", byClass("rn-su-tag").length === 9, byClass("rn-su-tag").length);
    check("스피드 통계 4칸", byClass("rn-su-stat").length === 4);
    clickNode(byId("rnSuTag-food"), "식당 주제");
    check("주제 선택", ui.su.tag === "food");
    clickNode(byId("rnSuSpeed-2"), "2초 속도");
    check("속도 선택", ui.su.speed === 2 && byId("rnSuSpeed-2").getAttribute("aria-pressed") === "true");
    ui.su.count = 3;
    g.KingApp.render();
    clickNode(byId("rnSuStart"), "드릴 시작");
    check("드릴 화면", ui.view === "speakupRun", ui.view);
    check("탭바 숨김", ui.view === "speakupRun" && first("tabbar") === null);
    check("한국어 카드", !!byId("suKo") && txt(byId("suKo")).length > 0, txt(byId("suKo")));
    check("카운트다운 숫자", txt(byId("suCount")) === "2", txt(byId("suCount")));
    g.KingApp.speakTick();
    check("카운트다운 감소", ui.suRun.count === 1, ui.suRun.count);
    clickNode(byId("suShow"), "답 보기");
    check("답 공개", ui.suRun.phase === "reveal" && !!byId("suEn"), ui.suRun.phase);
    check("다른 말·팁", byClass("rn-su-alt").length === 1 && byClass("rn-su-tip").length === 1);
    check("마이크 따라 말하기 버튼", !!byId("suMic"));
    clickNode(byId("suMic"), "마이크 따라 말하기");
    check("마이크가 없으면 그대로 답 공개", ui.suRun.phase === "reveal", ui.suRun.phase);
    clickNode(byId("suPlay"), "발음 듣기");
    clickNode(byId("suGood"), "따라 말했어요");
    check("다음 문장 카운트다운", ui.suRun.i === 1 && ui.suRun.phase === "count", ui.suRun.i + "/" + ui.suRun.phase);
    clickNode(byId("suPause"), "일시정지");
    check("일시정지", ui.suRun.paused === true && txt(byId("suCount")) === "❚❚");
    clickNode(byId("suPause"), "계속");
    check("계속", ui.suRun.paused === false);
    clickNode(byId("suShow"), "답 보기2");
    clickNode(byId("suAgain"), "한 번 더");
    clickNode(byId("suShow"), "답 보기3");
    clickNode(byId("suGood"), "마지막 따라 말하기");
    check("드릴 끝", ui.suRun && ui.suRun.finished === true, ui.suRun ? ui.suRun.phase : "none");
    check("드릴 결과 카드", !!byId("suDone") && /%/.test(txt(first("rn-su-done-hit"))), txt(first("rn-su-done-hit")));
    check("스피드 기록 저장", store.ringle.speakStats().runs === 1 && store.ringle.speakStats().done === 3,
      store.ringle.speakStats().runs + "/" + store.ringle.speakStats().done);
    check("어려웠던 표현 저장", Object.keys(store.ringle.speakStats().wrong).length === 1);
    clickNode(byId("suAgainRound"), "한 번 더 라운드");
    check("새 드릴 시작", ui.view === "speakupRun" && ui.suRun && ui.suRun.finished === false);
    clickNode(byId("suQuit"), "드릴 그만두기");
    check("드릴에서 나옴", ui.view === "speakup", ui.view);

    // --- 홈 타일 요약 ---
    ui.view = "today";
    g.KingApp.render();
    check("v24 뒤 오늘로 복귀", ui.view === "today");
    check("오늘 타일에 진단 레벨", byClass("feature-tile").some(function (n) { return (n.textContent || "").indexOf("레벨") >= 0; }));
  }

  /* ---------- v25: 최선(순환 4스킬 · 어원 · 2중 첨삭) / 정이조(3분 리뷰 · 클리닉 · WING) / 뇌새김(그림 · 파형 · 120조합) ---------- */
  function v25Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var CS = g.KING_CHOSEN;
    var JI = g.KING_JEONGIJO;
    var NS = g.KING_NOESEGIM;

    // --- 최선 데이터 ---
    check("최선 주제 6개", CS.TOPICS.length === 6, CS.TOPICS.length);
    var badTopic = 0, partTypes = { prefix: 0, root: 0, suffix: 0 };
    CS.TOPICS.forEach(function (t) {
      if (t.vocab.length !== 6 || t.reading.questions.length < 2 || t.listening.questions.length !== 2 ||
          t.speaking.length !== 3 || !t.essay.prompt || !t.essay.model || t.essay.minWords < 10) badTopic += 1;
      t.vocab.forEach(function (v) {
        if (!v.word || !v.ko || !v.ex || !v.exKo || !v.parts || v.parts.length < 2) badTopic += 1;
        (v.parts || []).forEach(function (p) { if (partTypes[p.t] !== undefined) partTypes[p.t] += 1; });
      });
      t.reading.questions.forEach(function (q) { if (q.choices.length !== 4 || q.answer < 0 || q.answer > 3 || !q.why) badTopic += 1; });
      t.listening.questions.forEach(function (q) { if (q.choices.length !== 4 || q.answer < 0 || q.answer > 3) badTopic += 1; });
    });
    check("주제마다 어원 어휘 6·읽기 3·듣기 2·말하기 3·에세이", badTopic === 0, badTopic);
    check("접두사·어근·접미사 모두 수록", partTypes.prefix >= 5 && partTypes.root >= 10 && partTypes.suffix >= 10,
      partTypes.prefix + "/" + partTypes.root + "/" + partTypes.suffix);
    check("어원 분해 문자열", CS.breakdown(CS.TOPICS[0].vocab[0]).indexOf("environ(둘러싸다)") >= 0, CS.breakdown(CS.TOPICS[0].vocab[0]));
    check("어원 GRAVOCA 조각 이름", CS.partLabel({ t: "prefix" }) === "접두사" && CS.partLabel({ t: "suffix" }) === "접미사");

    // --- 2중 에세이 첨삭 ---
    var badEssay = "i think environment is very good. yesterday i go to school. it help people because it is important. we should to protect a environment";
    var fb = CS.essayCheck(badEssay, "env");
    var tags = fb.grammar.issues.map(function (i) { return i.tag; });
    check("1단계 문법 교정 — 대소문자", tags.indexOf("대소문자") >= 0, tags.join(","));
    check("1단계 문법 교정 — 시제(yesterday i go→went)", fb.grammar.corrected.indexOf("went") >= 0, fb.grammar.corrected);
    check("1단계 문법 교정 — 수일치(it help→helps)", fb.grammar.corrected.indexOf("helps") >= 0, fb.grammar.corrected);
    check("1단계 문법 교정 — 조동사(should to→should)", fb.grammar.corrected.indexOf("should protect") >= 0 && fb.grammar.corrected.indexOf("should to") < 0, fb.grammar.corrected);
    check("1단계 문법 교정 — 관사(a environment→an environment)", fb.grammar.corrected.indexOf("an environment") >= 0, fb.grammar.corrected);
    check("1단계 문법 교정 — 환경 앞 the", tags.indexOf("관사") >= 0, tags.join(","));
    check("1단계 문법 교정 — 이유 설명", fb.grammar.issues.every(function (i) { return !!i.why && !!i.tag; }));
    check("2단계 자연스러움 첨삭 — very good→excellent", fb.natural.text.indexOf("excellent") >= 0 && fb.natural.notes.length >= 1, fb.natural.text);
    check("2단계 자연스러움 첨삭 — 이유", fb.natural.notes.some(function (n) { return n.from && n.to && n.why; }));
    check("강점·약점 코멘트 2단계", fb.strengths.length >= 1 && fb.weaknesses.length >= 1, fb.strengths.length + "/" + fb.weaknesses.length);
    check("에세이 점수·등급", fb.score > 0 && fb.score <= 100 && !!fb.grade && !!fb.level, fb.score);

    var goodEssay = CS.TOPICS[0].essay.model;
    var gf = CS.essayCheck(goodEssay, "env");
    check("모범 에세이는 문법 오류 0", gf.grammar.issues.length === 0, JSON.stringify(gf.grammar.issues.map(function (i) { return i.wrong; })));
    check("모범 에세이는 높은 점수", gf.score >= 85, gf.score + " " + gf.grade);
    check("짧은 에세이는 약점 코멘트", CS.essayCheck("I like trees.", "env").weaknesses.some(function (w) { return w.indexOf("짧") >= 0; }));

    // --- 정이조 데이터 ---
    check("WING 4단계", JI.STAGES.map(function (s) { return s.name; }).join(",") === "Wind,Island,Nation,Globe");
    check("WING 단계 경계", JI.stageFor(0).name === "Wind" && JI.stageFor(4).name === "Island" && JI.stageFor(10).name === "Nation" && JI.stageFor(18).name === "Globe");
    check("WING 다음 단계까지 남은 포인트", JI.stageFor(2).toNext === 2 && JI.stageFor(2).next.name === "Island", JI.stageFor(2).toNext);
    check("리뷰 세트 3개 × 5문항", JI.REVIEW_SETS.length === 3 && JI.REVIEW_SETS.every(function (s) { return s.questions.length === 5; }));
    var badJ = 0;
    JI.REVIEW_SETS.forEach(function (s) {
      s.questions.forEach(function (q) {
        if (!JI.typeById(q.type) || q.choices.length !== 4 || q.answer < 0 || q.answer > 3 || !q.why) badJ += 1;
      });
    });
    check("리뷰 문항 유형·보기·해설", badJ === 0, badJ);
    var typeCounts = {};
    JI.CLINIC_ITEMS.forEach(function (it) { typeCounts[it.type] = (typeCounts[it.type] || 0) + 1; });
    check("약점 클리닉 유형별 4문항(16문항)", JI.CLINIC_ITEMS.length === 16 && typeCounts.vocab === 4 && typeCounts.grammar === 4 && typeCounts.reading === 4 && typeCounts.writing === 4);
    check("리뷰 유형 4종", JI.TYPES.map(function (t) { return t.id; }).join(",") === "vocab,grammar,reading,writing");
    check("3분 타이머 180초", JI.TIME_LIMIT === 180 && JI.formatTime(180) === "3:00" && JI.formatTime(59) === "0:59");

    // --- 정이조 채점 ---
    var set1 = JI.REVIEW_SETS[0];
    var allRight = set1.questions.map(function (q) { return q.answer; });
    var rAll = JI.gradeReview(set1.questions, allRight);
    check("리뷰 만점 통과", rAll.score === 100 && rAll.passed === true && rAll.weak.length === 0 && rAll.reward === 3, rAll.score);
    var mixed = allRight.slice();
    mixed[0] = (allRight[0] + 1) % 4;  // vocab
    mixed[1] = (allRight[1] + 1) % 4;  // grammar
    mixed[4] = (allRight[4] + 1) % 4;  // grammar
    var rMix = JI.gradeReview(set1.questions, mixed);
    check("리뷰 2/5=40점·미통과·+1", rMix.score === 40 && rMix.passed === false && rMix.reward === 1, rMix.score);
    check("약점 유형 자동 분류(문법 2·어휘 1)", rMix.types.grammar === 2 && rMix.types.vocab === 1 && rMix.weak[0] === "grammar" && rMix.weak.indexOf("vocab") >= 0,
      JSON.stringify(rMix.types));
    var cItems = JI.clinicItems(rMix.weak);
    check("약점 유형 보완 문제 2유형 × 2문항}", cItems.length === 4 && cItems.filter(function (it) { return it.type === "grammar"; }).length === 2 && cItems.filter(function (it) { return it.type === "vocab"; }).length === 2);
    var cAns = cItems.map(function (it) { return it.answer; });
    var cPass = JI.gradeClinic(cItems, cAns);
    check("클리닉 모두 맞히면 통과", cPass.passed === true && cPass.right === 4, cPass.right);
    var cWrong = cAns.slice(); cWrong[0] = (cWrong[0] + 1) % 4;
    var cFail = JI.gradeClinic(cItems, cWrong);
    check("클리닉 하나라도 틀리면 다시", cFail.passed === false && cFail.wrongTypes.length === 1);

    // --- 뇌새김 데이터 ---
    check("그림 연상 카드 10장", NS.CARDS.length === 10, NS.CARDS.length);
    check("카드마다 SVG 장면·문장·뜻", NS.CARDS.every(function (c) {
      return c.svg.indexOf("<svg") === 0 && c.svg.indexOf("viewBox") >= 0 && c.svg.indexOf("</svg>") > 0 &&
        !!c.word && !!c.sentence && !!c.sentenceKo && !!c.cue;
    }));
    var mq = NS.matchQuiz(4);
    check("그림↔문장 짝맞추기 4문항", mq.length === 4 && mq.every(function (q) {
      return q.options.length === 4 && q.answer >= 0 && q.answer < 4 && q.options[q.answer].id === q.cardId && q.svg.indexOf("<svg") === 0;
    }));
    check("짝맞추기 채점", NS.checkMatch(mq[0], mq[0].answer) === true && NS.checkMatch(mq[0], (mq[0].answer + 1) % 4) === false);
    check("파형 비교 문장 6개", NS.WAVE_ITEMS.length === 6 && NS.WAVE_ITEMS.every(function (w) { return !!w.text && !!w.ko && !!w.tip; }));
    check("동사 12개", NS.VERBS.map(function (v) { return v.id; }).join(",") === "get,take,make,put,give,go,come,keep,turn,look,bring,set");
    check("전치사 10개", NS.PREPS.map(function (p) { return p.id; }).join(",") === "in,on,up,out,off,over,down,away,back,through");
    check("12×10=120조합 모두 수록", NS.COMBOS_LIST.length === 120 && Object.keys(NS.COMBOS).length === 120, NS.COMBOS_LIST.length);
    var badCombo = 0;
    NS.COMBOS_LIST.forEach(function (c) { if (!c.ko || !c.en || !c.exKo || !c.label) badCombo += 1; });
    check("조합마다 뜻·예문·예문 뜻", badCombo === 0, badCombo);
    check("조합 조회", NS.combo("get", "up").ko === "일어나다" && NS.combo("take", "off").en === "The plane took off.");
    check("동사별 10조합", NS.combosForVerb("take").length === 10 && NS.combosForPrep("through").length === 12);

    // --- 파형 비교 ---
    var wtext = "I really appreciate your help.";
    var nw = NS.nativeWave(wtext);
    check("원어민 기준 파형 48샘플", nw.length === 48 && nw.every(function (v) { return v >= 0 && v <= 1; }));
    check("원어민 파형은 결정적", NS.nativeWave(wtext).join(",") === nw.join(","));
    var sim1 = NS.simulateMine(wtext, 2);
    check("시뮬레이션 파형은 결정적", sim1.length === 48 && sim1.join(",") === NS.simulateMine(wtext, 2).join(","));
    var pat = NS.stressPattern(wtext);
    check("강세 낱말 표시", pat.some(function (p) { return p.strong && p.w === "appreciate"; }) && pat.some(function (p) { return !p.strong && p.w === "I"; }),
      pat.map(function (p) { return p.w + (p.strong ? "!" : ""); }).join(" "));
    var cmpSame = NS.compareWaves(nw, nw, NS.nativeSeconds(wtext), wtext);
    check("같은 파형은 높은 점수", cmpSame.overall >= 95 && cmpSame.stress >= 95 && cmpSame.rhythm >= 95, cmpSame.overall);
    var flat = []; for (var fi = 0; fi < 48; fi++) flat.push(0.5);
    var cmpFlat = NS.compareWaves(nw, flat, 9, wtext);
    check("평평한 파형은 낮은 점수", cmpFlat.overall < cmpSame.overall - 20, cmpFlat.overall);
    check("파형 비교 코칭 팁", cmpFlat.tips.length >= 1 && cmpSame.tips[0].indexOf("좋아요") >= 0, cmpSame.tips[0]);
    var svgWave = NS.waveSvg(nw, { tone: "#1cb0f6", label: "기준" });
    check("파형 SVG 막대 48개", svgWave.indexOf("<svg") === 0 && (svgWave.match(/<rect/g) || []).length === 48);
    var qd = NS.quizDeck(5, { verb: "get" });
    check("말하기 퀴즈 5문항(동사별)", qd.length === 5 && qd.every(function (q) {
      return q.options.length === 4 && q.answer >= 0 && q.answer < 4 && q.options[q.answer].label.indexOf("get ") === 0 && !!q.ko;
    }));

    // ================= UI 흐름 =================
    ui.view = "today";
    g.KingApp.render();
    check("v25 타일 3개", byClass("feature-tile").filter(function (n) {
      var t = n.textContent || "";
      return t.indexOf("최선 순환") >= 0 || t.indexOf("정이조 3분") >= 0 || t.indexOf("뇌새김 그림") >= 0;
    }).length === 3);

    // --- 최선: 주제 → 어원 → 읽기 → 듣기 → 말하기 → 에세이 2중 첨삭 ---
    tapText("최선 순환");
    check("최선 홈 열림", ui.view === "chosen", ui.view);
    check("최선 주제 카드 6개", byClass("ch-topic").length === 6, byClass("ch-topic").length);
    clickNode(byId("chTopic-env"), "환경 주제");
    check("최선 주제 화면", ui.view === "chosenTopic" && ui.chosen.topicId === "env", ui.view);
    check("어원 어휘 카드 환경", txt(byId("chVocabWord")) === "environment", txt(byId("chVocabWord")));
    check("어원 분해 조각 2개", byClass("ch-part").length === 2, byClass("ch-part").length);
    check("어원 카드에 접두사/어근/접미사 이름", txt(byId("chVocabParts")).indexOf("어근") >= 0);
    check("순환 5단계 탭", byClass("ch-loop-btn").length === 5, byClass("ch-loop-btn").length);
    // 6낱말 외우기
    var envT = CS.topicById("env");
    for (var vi = 0; vi < envT.vocab.length; vi++) {
      clickNode(byId("chVocabLearn"), "낱말 외웠어요 " + vi);
      if (vi < envT.vocab.length - 1) {
        clickNode(byId("chVocabNext"), "다음 낱말 " + vi);
      }
    }
    check("어원 낱말 6개 완료", store.chosen.progress("env").vocabDone === 6 && store.chosen.progress("env").vocabAll === true);
    check("어원 완료 → 읽기 버튼", !!byId("chStepNext"));
    clickNode(byId("chStepNext"), "읽기로");
    check("읽기 단계", ui.chosen.step === 2, ui.chosen.step);
    check("지문 문단 3개", byClass("ch-passage-p").length === 3, byClass("ch-passage-p").length);
    envT.reading.questions.forEach(function (q, qi) {
      clickNode(byId("chReadOpt-" + qi + "-" + q.answer), "읽기 정답 " + qi);
    });
    check("읽기 퀴즈 통과 표시", !!byId("chReadResult") && txt(byId("chReadResult")).indexOf("통과") >= 0, txt(byId("chReadResult")));
    check("읽기 저장", store.chosen.record("env").read.done === true && store.chosen.record("env").read.score === 100);
    clickNode(byId("chQuizNextStep"), "듣기로");
    check("듣기 단계", ui.chosen.step === 3, ui.chosen.step);
    check("스크립트는 처음엔 숨김", !byId("chScript"));
    clickNode(byId("chScriptToggle"), "스크립트 보기");
    check("스크립트 보기", !!byId("chScript") && txt(byId("chScript")).indexOf("river") >= 0);
    envT.listening.questions.forEach(function (q, qi) {
      clickNode(byId("chListenOpt-" + qi + "-" + q.answer), "듣기 정답 " + qi);
    });
    check("듣기 저장", store.chosen.record("env").listen.done === true && store.chosen.record("env").listen.score === 100);
    clickNode(byId("chQuizNextStep"), "말하기로");
    check("말하기 단계", ui.chosen.step === 4, ui.chosen.step);
    check("말하기 질문 3개", byClass("ch-speak").length === 3, byClass("ch-speak").length);
    clickNode(byId("chSpeakShow-0"), "모범 답안 보기");
    check("모범 답안 표시", byClass("ch-speak-model").length >= 1);
    for (var si = 0; si < 3; si++) clickNode(byId("chSpeakDone-" + si), "따라 말했어요 " + si);
    check("말하기 3개 완료", store.chosen.progress("env").speakAll === true);
    clickNode(byId("chStepNext"), "에세이로");
    check("에세이 단계", ui.chosen.step === 5, ui.chosen.step);
    var eIn = byId("chEssayInput");
    eIn.value = badEssay;
    eIn.dispatch("input");
    clickNode(byId("chEssayGo"), "2중 첨삭 받기");
    check("2중 첨삭 결과 카드", !!byId("chEssayFb") && !!byId("chEssayGrammar") && !!byId("chEssayNatural") && !!byId("chEssayComments"));
    check("1단계 교정문 표시", txt(byId("chGrammarText")).indexOf("an environment") >= 0, txt(byId("chGrammarText")));
    check("2단계 자연스러움 표시", txt(byId("chNaturalText")).indexOf("excellent") >= 0, txt(byId("chNaturalText")));
    check("문법 이슈 카드", byClass("ch-issue").length >= 3, byClass("ch-issue").length);
    check("자연스러움 노트", byClass("ch-note").length >= 1, byClass("ch-note").length);
    check("강점·약점 코멘트", byClass("ch-strength").length >= 1 && byClass("ch-weak").length >= 1);
    check("에세이 점수 표시", /\d+점/.test(txt(byId("chEssayScore"))), txt(byId("chEssayScore")));
    check("에세이 저장", store.chosen.record("env").essay.done === true && store.chosen.essays().length >= 1, store.chosen.essays().length);
    check("환경 주제 순환 완주", store.chosen.progress("env").done === true && store.chosen.doneCount() >= 1, store.chosen.progress("env").pct);
    check("최선 에세이 다시 쓰기", !!byId("chEssayAgain") && !!byId("chEssayNextTopic"));

    // --- 정이조: 3분 리뷰 → 결과 → 약점 클리닉 → WING 성장 ---
    ui.view = "today";
    g.KingApp.render();
    tapText("정이조 3분");
    check("정이조 홈 열림", ui.view === "jeongijo", ui.view);
    check("WING 카드 Wind", txt(byId("jgWingName")).indexOf("Wind") >= 0, txt(byId("jgWingName")));
    check("WING 노드 4개", byClass("jg-wing-node").length === 4);
    check("리뷰 세트 3개", byClass("jg-set-card").length === 3, byClass("jg-set-card").length);
    clickNode(byId("jgStart-r1"), "3분 리뷰 시작");
    check("3분 리뷰 화면", ui.view === "jeongijoReview" && ui.jeongijo.phase === "review", ui.view);
    check("타이머 3:00", txt(byId("jgTimer")) === "3:00", txt(byId("jgTimer")));
    check("문항 1/5", txt(byId("jgQ")) === set1.questions[0].q, txt(byId("jgQ")));
    g.KingApp.jgTick();
    check("타이머 1초 감소", ui.jeongijo.left === 179, ui.jeongijo.left);
    ui.jeongijo.left = 180;
    var wrong1 = (set1.questions[0].answer + 1) % 4;
    clickNode(byId("jgOpt-" + wrong1), "1번 오답");
    check("오답 즉시 판정", !!byId("jgVerdict") && txt(byId("jgVerdict")).indexOf("정답") >= 0);
    clickNode(byId("jgNext"), "다음 문제");
    for (var jq = 1; jq < set1.questions.length; jq++) {
      clickNode(byId("jgOpt-" + set1.questions[jq].answer), "정답 " + jq);
      clickNode(byId("jgNext"), "다음 " + jq);
    }
    check("리뷰 결과 화면", ui.jeongijo.phase === "result" && !!byId("jgResult"), ui.jeongijo.phase);
    check("리뷰 점수 80점", txt(byId("jgResultScore")) === "80점", txt(byId("jgResultScore")));
    check("틀린 유형 어휘 표시", byClass("jg-weak-chip").length === 1 && byClass("jg-weak-chip")[0].textContent.indexOf("어휘") >= 0, byClass("jg-weak-chip")[0] && byClass("jg-weak-chip")[0].textContent);
    check("리뷰 기록·포인트", store.jeongijo.reviews().runs === 1 && store.jeongijo.reviews().best === 80 && store.jeongijo.points() === 3,
      store.jeongijo.points());
    clickNode(byId("jgResultClinic"), "틀린 유형 클리닉");
    check("약점 클리닉 화면", ui.view === "jeongijoClinic" && ui.jeongijo.clinic && ui.jeongijo.clinic.items.length === 2, ui.view);
    check("클리닉 문항은 어휘 보완", ui.jeongijo.clinic.items.every(function (it) { return it.type === "vocab"; }));
    var cl0 = ui.jeongijo.clinic;
    // 하나 틀려 실패 → 다시 도전 → 통과
    clickNode(byId("jgClinicOpt-" + ((cl0.items[0].answer + 1) % 4)), "클리닉 오답");
    clickNode(byId("jgClinicNext"), "클리닉 다음1");
    clickNode(byId("jgClinicOpt-" + cl0.items[1].answer), "클리닉 정답2");
    clickNode(byId("jgClinicNext"), "클리닉 채점(실패)");
    check("클리닉 실패 화면", !!ui.jeongijo.clinic.result && ui.jeongijo.clinic.result.passed === false && !!byId("jgClinicRetry"));
    clickNode(byId("jgClinicRetry"), "클리닉 다시 도전");
    for (var ci2 = 0; ci2 < 4 && !ui.jeongijo.clinic.result; ci2++) {
      var c2 = ui.jeongijo.clinic;
      clickNode(byId("jgClinicOpt-" + c2.items[c2.idx].answer), "클리닉 정답 " + ci2);
      clickNode(byId("jgClinicNext"), "클리닉 다음 " + ci2);
    }
    check("클리닉 통과", ui.jeongijo.clinic.result && ui.jeongijo.clinic.result.passed === true && !!byId("jgClinicDone"));
    check("약점 유형 극복 저장", store.jeongijo.cleared().vocab && store.jeongijo.cleared().vocab.count === 1, JSON.stringify(store.jeongijo.cleared()));
    check("포인트 +3+2=5 → Island", store.jeongijo.points() === 5 && store.jeongijo.stage().name === "Island", store.jeongijo.points() + " " + store.jeongijo.stage().name);
    clickNode(byId("jgClinicHome"), "정이조 홈");
    check("정이조 홈 WING Island", ui.view === "jeongijo" && txt(byId("jgWingName")).indexOf("Island") >= 0, txt(byId("jgWingName")));

    // --- 뇌새김: 그림 카드 → 짝맞추기 → 파형 비교 → 12×10 엔진 → 말하기 퀴즈 ---
    ui.view = "today";
    g.KingApp.render();
    tapText("뇌새김 그림");
    check("뇌새김 홈 열림", ui.view === "noesegim" && ui.noesegim.tab === "cards", ui.view);
    check("그림 카드 SVG 장면", byId("nsScene").innerHTML.indexOf("<svg") === 0 && byId("nsScene").innerHTML.indexOf("viewBox") >= 0);
    check("그림 카드 낱말·문장", txt(byId("nsCardWord")) === "protect" && txt(byId("nsCardSentence")).indexOf("protect") >= 0);
    check("뇌새김 탭 3개", byClass("ns-tab").length === 3);
    clickNode(byId("nsCardNext"), "다음 그림 카드");
    check("카드 이동·본 카드 저장", ui.noesegim.cardIdx === 1 && txt(byId("nsCardWord")) === "journey" && store.noesegim.cardSeenCount() >= 2,
      store.noesegim.cardSeenCount());
    clickNode(byId("nsMatchStart"), "짝맞추기 시작");
    check("짝맞추기 화면", ui.view === "noesegimMatch" && ui.noesegim.match && ui.noesegim.match.qs.length === 4);
    check("짝맞추기 그림 SVG", byId("nsMatchScene").innerHTML.indexOf("<svg") === 0);
    for (var mi = 0; mi < 4; mi++) {
      var mqNow = ui.noesegim.match;
      clickNode(byId("nsMatchOpt-" + mqNow.qs[mqNow.idx].answer), "짝맞추기 정답 " + mi);
      check("짝맞추기 판정 " + mi, !!byId("nsMatchVerdict") && txt(byId("nsMatchVerdict")).indexOf("맞았") >= 0);
      clickNode(byId("nsMatchNext"), "짝맞추기 다음 " + mi);
    }
    check("짝맞추기 완료", !!byId("nsMatchDone") && txt(byId("nsMatchDone")).indexOf("4 / 4") >= 0, txt(byId("nsMatchDone")));
    check("짝맞추기 기록 저장", store.noesegim.matchStats().tries === 1 && store.noesegim.matchStats().best === 4, JSON.stringify(store.noesegim.matchStats()));
    clickNode(byId("nsMatchBack"), "그림 카드로");
    check("그림 카드 복귀", ui.view === "noesegim");

    // 파형 비교
    tapText("발음 파형 비교");
    check("파형 탭", ui.noesegim.tab === "wave" && ui.view === "noesegim", ui.noesegim.tab);
    check("원어민 기준 파형 SVG", byId("nsNativeWave").innerHTML.indexOf("<svg") === 0 && byId("nsNativeWave").innerHTML.indexOf("<rect") > 0);
    check("강세 표시 칩", byClass("ns-syl").length >= 4 && byClass("ns-syl").filter(function (n) { return n.classList.contains("is-strong"); }).length >= 1);
    check("내 파형은 처음엔 비어 있음", byId("nsMineWave").innerHTML.indexOf("<svg") < 0);
    clickNode(byId("nsWaveSim"), "시뮬레이션 파형 비교");
    check("파형 비교 결과 카드", !!byId("nsWaveResult") && /\d+점/.test(txt(byId("nsWaveOverall"))), txt(byId("nsWaveOverall")));
    check("내 파형 SVG 표시", byId("nsMineWave").innerHTML.indexOf("<svg") === 0);
    check("강세·억양·속도 3행", byClass("ns-wr-row").length === 3, byClass("ns-wr-row").length);
    check("코칭 팁 표시", byClass("ns-wave-tip").length >= 2, byClass("ns-wave-tip").length);
    check("파형 기록 저장", store.noesegim.waveStats().tries === 1 && store.noesegim.waveStats().best > 0, JSON.stringify(store.noesegim.waveStats()));
    clickNode(byId("nsWaveItem-1"), "두 번째 문장");
    check("문장 바꾸면 파형 초기화", ui.noesegim.waveIdx === 1 && ui.noesegim.waveResult === null && !byId("nsWaveResult"));

    // 12×10 엔진
    tapText("동사×전치사 엔진");
    check("엔진 탭", ui.noesegim.tab === "engine");
    check("동사 12버튼", byClass("ns-verb").length === 12, byClass("ns-verb").length);
    check("전치사 10버튼", byClass("ns-prep").length === 10, byClass("ns-prep").length);
    check("기본 조합 get up", txt(byId("nsComboLabel")) === "get up" && txt(byId("nsComboKo")) === "일어나다", txt(byId("nsComboLabel")));
    clickNode(byId("nsVerb-take"), "take");
    clickNode(byId("nsPrep-off"), "off");
    check("조합 바뀜 take off", txt(byId("nsComboLabel")) === "take off" && txt(byId("nsComboKo")).indexOf("이륙") >= 0 && txt(byId("nsComboEn")).indexOf("took off") >= 0,
      txt(byId("nsComboLabel")) + " " + txt(byId("nsComboKo")));
    clickNode(byId("nsComboLearn"), "학습함에 담기");
    check("조합 학습 저장", store.noesegim.learnedCount() === 1 && store.noesegim.comboLearned("take off") === true);
    clickNode(byId("nsQuizStart"), "말하기 퀴즈 시작");
    check("말하기 퀴즈 화면", ui.view === "noesegimQuiz" && ui.noesegim.quiz && ui.noesegim.quiz.qs.length === 5);
    check("퀴즈 보기 4개", byClass("ns-quiz-opt").length === 4);
    for (var qi2 = 0; qi2 < 5; qi2++) {
      var qq = ui.noesegim.quiz;
      var qCur = qq.qs[qq.idx];
      clickNode(byId("nsQuizOpt-" + qCur.answer), "퀴즈 정답 " + qi2);
      check("퀴즈 정답 판정 " + qi2, !!byId("nsQuizVerdict") && txt(byId("nsQuizVerdict")).indexOf("맞았") >= 0);
      if (qi2 === 0) check("정답 예문 듣기 버튼", !!byId("nsQuizPlay"));
      clickNode(byId("nsQuizNext"), "퀴즈 다음 " + qi2);
    }
    check("퀴즈 완료 5/5", !!byId("nsQuizDone") && txt(byId("nsQuizDone")).indexOf("5 / 5") >= 0, txt(byId("nsQuizDone")));
    var eq = store.get().noesegim.engine.quiz;
    check("퀴즈 기록 저장", eq.tries === 5 && eq.right === 5, eq.tries + "/" + eq.right);
    clickNode(byId("nsQuizBack"), "엔진으로");
    check("엔진 복귀", ui.view === "noesegim" && ui.noesegim.tab === "engine");

    // 오늘 복귀
    ui.view = "today";
    g.KingApp.render();
    check("v25 뒤 오늘로 복귀", ui.view === "today");
    check("오늘 타일에 v25 요약", byClass("feature-tile").some(function (n) { return (n.textContent || "").indexOf("정이조 3분") >= 0; }));
  }

  function v26Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var M = g.KING_SPEAK26;
    ui.speak26 = null;

    // --- 스픽 데이터: 레벨 ---
    check("스픽 100문장 목표", M.DAILY_GOAL === 100, M.DAILY_GOAL);
    check("스픽 레벨 5단계 이름", M.LEVELS.map(function (l) { return l.name; }).join(",") === "단어·인사,짧은 요청,일상 대화,상황 대처,업무·토론",
      M.LEVELS.map(function (l) { return l.name; }).join(","));
    check("레벨 경계 Lv.1→Lv.5", M.levelFor(0).level === 1 && M.levelFor(15).level === 2 && M.levelFor(40).level === 3 &&
      M.levelFor(80).level === 4 && M.levelFor(140).level === 5);
    check("레벨 진행 바·남은 점수", M.levelFor(10).pct === 67 && M.levelFor(10).toNext === 5 && M.levelFor(10).next.level === 2,
      M.levelFor(10).pct + "/" + M.levelFor(10).toNext);
    check("레벨 최고 단계 100%", M.levelFor(200).pct === 100 && M.levelFor(200).next === null);
    check("레벨 포인트 조합(발화+맞춤8+퀘스트6+드릴10+리프레셔4)",
      M.levelPoints({ totalSpoken: 10, customDone: 1, questDone: 1, drillDone: 1, refDone: 1 }) === 38,
      M.levelPoints({ totalSpoken: 10, customDone: 1, questDone: 1, drillDone: 1, refDone: 1 }));
    check("레벨 사다리 5단계·현재 표시", M.levelFor(20).ladder.length === 5 && M.levelFor(20).ladder[1].current === true && M.levelFor(20).ladder[0].reached === true && M.levelFor(20).ladder[4].reached === false);

    // --- 폭풍 발화 드릴 8주제 ---
    check("발화 드릴 6주제 이상(8주제)", M.DRILLS.length === 8, M.DRILLS.length);
    var badD = 0, subTotal = 0;
    M.DRILLS.forEach(function (d) {
      if (!d.id || !d.ko || !d.en || !d.emoji || !d.summary) badD += 1;
      if (String(d.pattern).indexOf("___") < 0 || !d.patternKo) badD += 1;
      if (!d.learn || !d.learn.model || !d.learn.modelKo || !d.learn.note) badD += 1;
      if (!d.subs || d.subs.length !== 5) badD += 1;
      (d.subs || []).forEach(function (s) { if (!s.val || !s.ko) badD += 1; });
      if (!d.apply || !d.apply.situation || !d.apply.model || !d.apply.modelKo || !d.apply.guide || d.apply.guide.length < 2) badD += 1;
      if (M.drillSentence(d, d.subs[0].val) !== String(d.pattern).replace("___", d.subs[0].val)) badD += 1;
      subTotal += (d.subs || []).length;
    });
    check("드릴마다 패턴·Learn·바꿔 말하기 5·Apply", badD === 0, badD);
    check("드릴 바꿔 말하기 총 40문장", subTotal === 40, subTotal);
    check("드릴 문장 끼워 넣기(카페)", M.drillSentence(M.drillById("cafe"), "a hot latte") === "I'd like a hot latte, please.",
      M.drillSentence(M.drillById("cafe"), "a hot latte"));
    check("드릴 문장 끼워 넣기(하루)", M.drillSentence(M.drillById("daily"), "hiking") === "I'm really into hiking these days.",
      M.drillSentence(M.drillById("daily"), "hiking"));
    check("드릴 기본 문장(첫 표현)", M.drillSentence(M.drillById("transit")) === "How do I get to the subway station?",
      M.drillSentence(M.drillById("transit")));
    check("Learn→Practice→Apply 단계 문구", M.DRILLS[0].apply.guide[0].indexOf("I'd like") >= 0);

    // --- 1분 사이드 퀘스트 3세트 ---
    check("사이드 퀘스트 3세트 × 4문항", M.QUEST_SETS.length === 3 && M.QUEST_SETS.every(function (s) { return s.questions.length === 4; }));
    check("퀘스트 1분 제한 60초", M.QUEST_TIME === 60);
    var badQ = 0;
    M.QUEST_SETS.forEach(function (s) {
      if (!s.id || !s.title || !s.emoji || !s.desc) badQ += 1;
      s.questions.forEach(function (q) {
        if (!q.q || !Array.isArray(q.choices) || q.choices.length !== 4 || q.answer < 0 || q.answer > 3 || !q.why) badQ += 1;
      });
    });
    check("퀘스트 문항 보기 4개·정답·해설", badQ === 0, badQ);
    var qs1 = M.QUEST_SETS[0];
    var qAll = qs1.questions.map(function (q) { return q.answer; });
    var gAll = M.gradeQuest(qAll, qs1.id);
    check("퀘스트 만점 100점·통과", gAll.score === 100 && gAll.right === 4 && gAll.passed === true, gAll.score);
    var qTwo = qAll.slice(); qTwo[0] = (qAll[0] + 1) % 4; qTwo[1] = (qAll[1] + 1) % 4;
    var gTwo = M.gradeQuest(qTwo, qs1.id);
    check("퀘스트 2/4=50점·미통과", gTwo.score === 50 && gTwo.right === 2 && gTwo.passed === false, gTwo.score);
    var qThree = qAll.slice(); qThree[3] = (qAll[3] + 1) % 4;
    var gThree = M.gradeQuest(qThree, qs1.id);
    check("퀘스트 3/4=75점·통과", gThree.score === 75 && gThree.right === 3 && gThree.passed === true, gThree.score);

    // --- 맞춤 레슨 생성기 ---
    check("추천 주제 칩 8개", M.CUSTOM_CHIPS.length === 8, M.CUSTOM_CHIPS.length);
    check("맞춤 템플릿 카테고리 15종 이상", M.CUSTOM_CATS.length >= 15, M.CUSTOM_CATS.length);
    var badCat = 0;
    M.CUSTOM_CATS.forEach(function (c) {
      if (!c.id || !c.name || !c.emoji || !c.tint) badCat += 1;
      if (!c.expressions || c.expressions.length !== 5) badCat += 1;
      (c.expressions || []).forEach(function (e) { if (!e.en || !e.ko || !e.tip) badCat += 1; });
      if (!c.drills || c.drills.length !== 3) badCat += 1;
      (c.drills || []).forEach(function (d) {
        if (!d.q || !Array.isArray(d.choices) || d.choices.length !== 4 || d.answer < 0 || d.answer > 3 || !d.why) badCat += 1;
      });
      if (!c.mission || !c.mission.situation || !Array.isArray(c.mission.turns) || c.mission.turns.length !== 3) badCat += 1;
      (c.mission && c.mission.turns || []).forEach(function (t) { if (!t.partner || !t.partnerKo || !t.my || !t.myKo) badCat += 1; });
    });
    check("템플릿마다 표현 5·드릴 3·대화 3턴", badCat === 0, badCat);
    var catMap = [
      ["해외 바이어 단가 협상", "negotiation"],
      ["카페 환불 요청", "refund"],
      ["공항 짐 분실 신고", "airport"],
      ["호텔 체크인", "hotel"],
      ["식당 예약", "restaurant"],
      ["택시 타고 호텔까지", "taxi"],
      ["병원에서 증상 말하기", "hospital"],
      ["회의에서 일정 조율", "meeting"]
    ];
    var catBad = 0;
    catMap.forEach(function (p) { if (M.matchCategory(p[0]).cat.id !== p[1]) catBad += 1; });
    check("주제 8종 키워드 매칭", catBad === 0, catBad);
    check("낯선 주제는 기본 템플릿", M.matchCategory("우주 정거장 가는 법").cat.id === "generic");
    var cl = M.buildCustomLesson("해외 바이어 단가 협상");
    check("맞춤 레슨 생성 — 표현 5·드릴 3·미션 3턴", cl && cl.expressions.length === 5 && cl.drills.length === 3 && cl.mission.turns.length === 3 && cl.catId === "negotiation");
    check("맞춤 레슨 제목·주제 유지", cl.topic === "해외 바이어 단가 협상" && cl.title === "해외 바이어 단가 협상" && cl.mission.situation.indexOf("해외 바이어 단가 협상") >= 0);
    check("맞춤 레슨 빈 주제는 거절", M.buildCustomLesson("   ") === null);
    var gen = M.buildCustomLesson("우주 정거장 가는 법");
    check("낯선 주제도 기본 5·3·3으로 생성", gen && gen.catId === "generic" && gen.expressions.length === 5 && gen.drills.length === 3 && gen.mission.turns.length === 3);

    // --- 유닛 리프레셔 ---
    var packs = M.refresherPacks(g.KING_DATA);
    check("리프레셔 팩 4개", packs.length === 4, packs.length);
    check("리프레셔 카드 수 5·5·4·6", packs.map(function (p) { return p.cards.length; }).join(",") === "5,5,4,6",
      packs.map(function (p) { return p.cards.length; }).join(","));
    var badCard = 0;
    packs.forEach(function (p) {
      if (!p.id || !p.title || !p.emoji || !p.desc) badCard += 1;
      p.cards.forEach(function (c) { if (!c.text || !c.ko || !c.unitNo || !c.unitTitle) badCard += 1; });
    });
    check("리프레셔 카드 내용", badCard === 0, badCard);
    check("리프레셔 첫 카드(인사)", packs[0].cards[0].text === "Hello! Nice to meet you." && packs[0].cards[0].unitNo === 1);

    // --- 저장고: 발화 카운터 · 날짜 초기화 ---
    store.resetAll(); ui.speak26 = null;
    var c0 = store.speak26.counter();
    check("발화 카운터 초기 0 / 100", c0.today === 0 && c0.goal === 100 && c0.total === 0 && c0.pct === 0 && /^\d{4}-\d{2}-\d{2}$/.test(c0.todayKey), JSON.stringify(c0));
    check("addSpoken 1 → 오늘 1·누적 1", store.speak26.addSpoken() === 1 && store.speak26.counter().today === 1 && store.speak26.counter().total === 1);
    store.speak26.addSpoken(4);
    check("addSpoken 4 → 오늘 5·누적 5", store.speak26.counter().today === 5 && store.speak26.counter().total === 5 && store.speak26.counter().pct === 5);
    // 날짜가 바뀌면 오늘 수만 0으로, 총 누적은 유지
    var yest = g.KingCore.addDays(g.KingCore.dateKey(), -1);
    store.get().speak26.todayKey = yest; store.get().speak26.todaySpoken = 7; store.get().speak26.totalSpoken = 50;
    var cReset = store.speak26.counter();
    check("날짜 바뀜 → 오늘 0·총 누적 유지", cReset.today === 0 && cReset.total === 50 && cReset.todayKey === g.KingCore.dateKey(), JSON.stringify(cReset));
    check("어제 발화 기록은 history에 보관", store.get().speak26.history[yest] === 7);
    store.speak26.addSpoken(2);
    check("새 날 발화 누적", store.speak26.counter().today === 2 && store.speak26.counter().total === 52);

    // --- 무음 모드 ---
    check("무음 모드 기본 꺼짐", store.speak26.silent() === false);
    store.speak26.setSilent(true);
    check("무음 모드 켜기·저장", store.speak26.silent() === true && JSON.parse(g.localStorage.getItem(store.KEY)).speak26.silent === true);
    store.speak26.setSilent(false);
    check("무음 모드 끄기", store.speak26.silent() === false);

    // --- 드릴 저장 ---
    var dr = store.speak26.drill("cafe");
    check("드릴 기록 초기", dr.learn === false && dr.done === false && Object.keys(dr.practice).length === 0);
    store.speak26.markLearn("cafe");
    for (var pi = 0; pi < 5; pi++) store.speak26.markPractice("cafe", pi);
    store.speak26.finishDrill("cafe");
    var dr2 = store.speak26.drill("cafe");
    check("드릴 Learn·Practice 5·Apply 저장", dr2.learn === true && Object.keys(dr2.practice).length === 5 && dr2.apply === true && dr2.done === true && !!dr2.at);
    check("드릴 완주 수 1", store.speak26.drillDoneCount() === 1, store.speak26.drillDoneCount());

    // --- 맞춤 레슨 저장 ---
    var saved1 = store.speak26.addCustom(M.buildCustomLesson("해외 바이어 단가 협상"));
    check("맞춤 레슨 저장(id·날짜·미완료)", saved1.id === "cus1" && saved1.done === false && saved1.topic === "해외 바이어 단가 협상" && !!saved1.at && saved1.expressions.length === 5);
    check("맞춤 레슨 목록 1개", store.speak26.customList().length === 1 && store.speak26.customGet("cus1").catId === "negotiation");
    check("같은 주제 찾기", store.speak26.findCustom("  해외  바이어 단가 협상 ") !== null && store.speak26.findCustom("없는 주제") === null);
    store.speak26.markCustomDone(saved1.id);
    check("맞춤 레슨 완료 저장", store.speak26.customGet("cus1").done === true && store.speak26.customDoneCount() === 1);
    var saved2 = store.speak26.addCustom(M.buildCustomLesson("카페 환불 요청"));
    check("맞춤 레슨 두 번째 id", saved2.id === "cus2" && store.speak26.customList().length === 2);
    check("맞춤 레슨 삭제", store.speak26.deleteCustom("cus2") === true && store.speak26.customList().length === 1 && store.speak26.deleteCustom("없음") === false);
    check("삭제 후에도 시퀀스 유지", store.speak26.addCustom(M.buildCustomLesson("호텔 체크인")).id === "cus3");

    // --- 퀘스트·리프레셔 저장 ---
    var qr = store.speak26.recordQuest("idiom1", { right: 4, total: 4, sec: 42 });
    check("퀘스트 기록", qr.score === 100 && qr.sec === 42 && store.speak26.questDoneCount() === 1 && store.get().speak26.quest.sets.idiom1.done === true);
    store.speak26.recordQuest("blank2", { right: 1, total: 4, sec: 30 });
    check("퀘스트 미통과 기록", store.get().speak26.quest.sets.blank2.done === false && store.speak26.questDoneCount() === 1 && store.get().speak26.quest.tries === 2);
    store.speak26.recordRefresher("ref1", 55, 5);
    check("리프레셔 기록", store.speak26.refDoneCount() === 1 && store.get().speak26.refresher.runs === 1 && store.get().speak26.refresher.packs.ref1.done === true);

    // --- 레벨 계산 ---
    var lvNow = store.speak26.level();
    check("레벨은 누적 발화+레슨+퀘스트+드릴+리프레셔 합산", lvNow.stats && lvNow.points === lvNow.stats.totalSpoken + lvNow.stats.customDone * 8 + lvNow.stats.questDone * 6 + lvNow.stats.drillDone * 10 + lvNow.stats.refDone * 4,
      JSON.stringify(lvNow.stats) + " pts=" + lvNow.points);

    // --- 깨진 저장값 정규화 ---
    var rawState = JSON.parse(g.localStorage.getItem(store.KEY));
    rawState.speak26 = {
      todayKey: "bad", todaySpoken: -10, totalSpoken: "abc",
      history: { "2026-01-01": 5, bad: 9 }, silent: "yes",
      drills: { cafe: { learn: 1, practice: { "0": true, "1": 0 } } },
      custom: [{ id: "cx", topic: "카페", expressions: [], drills: [], mission: {} }],
      customSeq: -3,
      quest: { sets: { idiom1: { best: 90 }, bad: {} } },
      refresher: { packs: { ref1: { done: true, sec: 30 } } }
    };
    g.localStorage.setItem(store.KEY, JSON.stringify(rawState));
    store.load();
    var norm = store.get().speak26;
    check("깨진 speak26 정규화", norm.todaySpoken === 0 && norm.totalSpoken === 0 && norm.silent === true &&
      norm.drills.cafe.learn === true && norm.drills.cafe.practice["0"] === true && !norm.drills.cafe.practice["1"] &&
      norm.custom.length === 1 && norm.custom[0].id === "cx" && norm.quest.sets.idiom1.done === true &&
      norm.history["2026-01-01"] === 5 && norm.history.bad === undefined);
    check("정규화 뒤 날짜 롤백·오늘 0", store.speak26.counter().today === 0 && store.speak26.counter().total === 0);

    // ================= 화면 흐름 =================
    store.resetAll(); ui.speak26 = null;
    ui.view = "today"; g.KingApp.render();
    var bn = byId("skTodayBanner");
    check("오늘 화면 스픽 배너", !!bn && txt(bn).indexOf("스픽 집중 말하기") >= 0 && txt(bn).indexOf("오늘 0 / 100문장") >= 0 && txt(bn).indexOf("Lv.1") >= 0, txt(bn));
    check("더 배우기에 스픽 타일", byClass("feature-tile").some(function (n) { return (n.textContent || "").indexOf("⚡ 스픽 집중 말하기") >= 0; }));

    clickNode(bn, "스픽 배너");
    check("스픽 허브 열림", ui.view === "speak26");
    check("허브 카운터 0 / 100", txt(byId("skTodayCount")) === "0" && txt(byId("skTotalCount")) === "0" && txt(byId("skRemainText")).indexOf("100문장 남았어요") >= 0);
    check("허브 레벨 Lv.1 단어·인사", txt(byId("skLevelBadge")) === "Lv.1" && txt(byId("skLevelName")).indexOf("단어·인사") >= 0 && byClass("sk-ladder-step").length === 5);
    check("허브 드릴 8타일", byClass("sk-drill").length === 8, byClass("sk-drill").length);
    check("허브 추천 칩 8개", byClass("sk-chip").length === 8, byClass("sk-chip").length);
    check("허브 무음 모드 토글 꺼짐", byId("skSilentToggle").getAttribute("aria-pressed") === "false");
    check("허브 퀘스트·리프레셔 입구", !!byId("skQuestOpen") && !!byId("skRefreshOpen"));

    // 무음 모드 켜기
    clickNode(byId("skSilentToggle"), "무음 모드");
    check("무음 모드 켜짐 · 저장", store.speak26.silent() === true && byId("skSilentToggle").getAttribute("aria-pressed") === "true");

    // 드릴: Learn → Practice(무음) → Apply
    clickNode(byId("skDrill-cafe"), "카페 드릴");
    check("카페 드릴 열림·Learn", ui.view === "speak26Drill" && ui.speak26.stage === 1 && txt(byId("skPatternText")) === "I'd like ___, please.");
    check("Learn 모범 문장", txt(byId("skLearnModel")).indexOf("iced Americano") >= 0 && !!byId("skLearnModel"));
    clickNode(byId("skPlayPattern"), "패턴 듣기");
    check("Learn 단계 표시", byId("skStage-1").className.indexOf("is-active") >= 0);
    clickNode(byId("skLearnNext"), "Practice로");
    check("Practice 단계 이동·Learn 저장", ui.speak26.stage === 2 && store.speak26.drill("cafe").learn === true);
    check("Practice 첫 문장", txt(byId("skPracticeLine")) === "I'd like an iced Americano, please.", txt(byId("skPracticeLine")));
    check("무음 모드 Practice: 리듬 안내 있고 마이크 없음", !!byId("skSilentNote") && !!byId("skSilentBeat") && !byId("skRecBtn") && !!byId("skPlayRhythm"));
    clickNode(byId("skSpeakDone"), "무음 속말 1");
    check("무음 속말 1 → 카운트 1·다음 표현", store.speak26.counter().today === 1 && ui.speak26.subIdx === 1 && txt(byId("skPracticeLine")) === "I'd like a hot latte, please.",
      txt(byId("skPracticeLine")));
    clickNode(byId("skPlayRhythm"), "리듬 카운트다운");
    for (var si = 1; si < 5; si++) {
      clickNode(byId("skSpeakDone"), "무음 속말 " + (si + 1));
    }
    check("Practice 5문장 완료·카운트 5", Object.keys(store.speak26.drill("cafe").practice).length === 5 && store.speak26.counter().today === 5 && store.speak26.counter().total === 5,
      store.speak26.counter().today + " / " + JSON.stringify(store.speak26.drill("cafe").practice));
    check("연습 완료 후 Apply 버튼 열림", !!byId("skPracticeNext"));
    clickNode(byId("skPracticeNext"), "Apply로");
    check("Apply 단계", ui.speak26.stage === 3 && txt(byId("skApplySituation")).indexOf("카페") >= 0 && !!byId("skApplyDone"));
    clickNode(byId("skApplyDone"), "Apply 말했어요");
    check("Apply 완료 → 카운트 6·드릴 완주", store.speak26.counter().today === 6 && store.speak26.drill("cafe").done === true && store.speak26.drillDoneCount() === 1 && ui.speak26.applied === true);
    check("Apply 모범 답안 결과 카드", !!byId("skDrillDone") && txt(byId("skApplyModel")).indexOf("large iced latte") >= 0);
    clickNode(byId("skDrillNext"), "다음 주제");
    check("다음 주제(길 묻기) 열림", ui.speak26.drillId === "transit" && ui.speak26.stage === 1 && ui.speak26.applied === false);
    clickNode(byId("skDrillHome"), "스픽 허브로");
    check("허브 복귀·카운터 6", ui.view === "speak26" && txt(byId("skTodayCount")) === "6" && txt(byId("skTotalCount")) === "6");
    check("드릴 완주로 레벨 Lv.2 성장", txt(byId("skLevelBadge")) === "Lv.2" && txt(byId("skLevelName")).indexOf("짧은 요청") >= 0,
      txt(byId("skLevelBadge")) + " " + txt(byId("skLevelName")));

    // 일반 모드(무음 끄기)에서는 마이크 버튼
    clickNode(byId("skSilentToggle"), "무음 모드 끄기");
    check("무음 모드 꺼짐", store.speak26.silent() === false);
    clickNode(byId("skDrill-transit"), "길 묻기 드릴");
    clickNode(byId("skStage-2"), "Practice 탭");
    check("일반 모드 Practice: 마이크·직접 말함 버튼", !!byId("skRecBtn") && !!byId("skSpeakDone") && !byId("skSilentBeat"));
    clickNode(byId("skStage-1"), "Learn 탭");
    clickNode(byId("skDrillHome"), "허브로");

    // 맞춤 레슨 만들기
    ui.speak26.customInput = "해외 바이어 단가 협상";
    clickNode(byId("skCustomGo"), "맞춤 레슨 만들기");
    check("맞춤 레슨 화면 열림", ui.view === "speak26Custom" && store.speak26.customList().length === 1);
    check("맞춤 레슨 제목·표현 5", txt(byId("skCustomTitle")) === "해외 바이어 단가 협상" && byClass("sk-expr").length === 5, byClass("sk-expr").length);
    check("맞춤 레슨 드릴 3문항", byClass("sk-cus-drill").length === 3, byClass("sk-cus-drill").length);
    var cusRec = store.speak26.customList()[0];
    check("맞춤 레슨 카테고리 단가 협상", cusRec.catId === "negotiation" && cusRec.id === "cus1");
    check("맞춤 첫 표현", txt(byClass("sk-expr-en")[0]).indexOf("Thank you for your interest") >= 0);
    for (var cq = 0; cq < 3; cq++) {
      clickNode(byId("skCusOpt-" + cq + "-" + cusRec.drills[cq].answer), "드릴 정답 " + (cq + 1));
    }
    check("드릴 3문항 정답 → 결과 카드", !!byId("skCusDrillResult") && txt(byId("skCusDrillResult")).indexOf("3 / 3") >= 0, txt(byId("skCusDrillResult")));
    check("드릴 정답 해설 표시", byClass("sk-cus-why").length === 3 && txt(byId("skCusOpt-0-0")).length > 0);

    var spBefore = store.speak26.counter().today;
    var xpBefore = store.totalXp();
    for (var ti = 0; ti < 3; ti++) {
      clickNode(byId("skCusSay"), "대화 말해봤어요 " + (ti + 1));
      if (ti === 0) check("모범 답안 공개", !!byId("skCusModel") && txt(byId("skCusModel")).length > 0);
      clickNode(byId("skCusNext"), ti === 2 ? "미션 완료" : "다음 턴");
    }
    check("1:1 대화 3턴 발화 +3", store.speak26.counter().today === spBefore + 3, spBefore + "→" + store.speak26.counter().today);
    check("맞춤 레슨 완료·보상", !!byId("skCustomDone") && store.speak26.customGet("cus1").done === true && store.speak26.customDoneCount() === 1 && store.totalXp() === xpBefore + 15,
      store.totalXp() - xpBefore);
    clickNode(byId("skCustomAgain"), "한 번 더");
    check("한 번 더 → 턴 1로 초기화", ui.speak26.turn === 0 && Object.keys(ui.speak26.customAns).length === 0 && ui.speak26.customFb === null);
    clickNode(byId("skCustomHome2") || byId("skCustomHome"), "허브로");
    check("맞춤 레슨 목록에 저장됨", ui.view === "speak26" && byClass("sk-custom-item").length === 1 && !!byId("skCustom-cus1"));

    // 추천 칩으로 새 레슨
    clickNode(byId("skChip-1"), "추천 칩(카페 환불 요청)");
    check("칩으로 맞춤 레슨 생성", ui.view === "speak26Custom" && store.speak26.customList().length === 2 && store.speak26.customList()[0].catId === "refund" && store.speak26.customList()[0].topic === "카페 환불 요청",
      JSON.stringify(store.speak26.customList().map(function (c) { return c.id + ":" + c.catId; })));
    clickNode(byId("skCustomHome"), "허브로");
    check("맞춤 레슨 2개 표시", byClass("sk-custom-item").length === 2);
    clickNode(byId("skCustomDel-cus2"), "맞춤 레슨 삭제");
    check("맞춤 레슨 삭제 → 1개", store.speak26.customList().length === 1 && byClass("sk-custom-item").length === 1 && !!byId("skCustom-cus1"));
    // 같은 주제는 새로 만들지 않고 기존 레슨을 엶
    ui.speak26.customInput = "해외 바이어 단가 협상";
    clickNode(byId("skCustomGo"), "같은 주제로 다시 만들기");
    check("같은 주제는 새로 만들지 않고 기존 레슨 열기", ui.view === "speak26Custom" && store.speak26.customList().length === 1 && ui.speak26.customId === "cus1");
    clickNode(byId("skCustomHome"), "허브로");
    // 추천 칩으로 새 레슨 → 삭제
    clickNode(byId("skChip-1"), "추천 칩(카페 환불 요청)");
    check("칩으로 새 맞춤 레슨", ui.view === "speak26Custom" && store.speak26.customList().length === 2 && store.speak26.customList()[0].catId === "refund" && store.speak26.customList()[0].id === "cus3");
    clickNode(byId("skCustomHome"), "허브로");
    clickNode(byId("skCustomDel-cus3"), "새 레슨 삭제");
    check("완료된 맞춤 레슨 1개 남음", store.speak26.customList().length === 1 && store.speak26.customList()[0].id === "cus1");

    // 1분 사이드 퀘스트
    clickNode(byId("skQuestOpen"), "사이드 퀘스트 열기");
    check("퀘스트 세트 목록 3개", ui.view === "speak26Quest" && byClass("sk-quest-set").length === 3);
    clickNode(byId("skQuestStart-idiom1"), "숙어 세트 시작");
    check("퀘스트 진행 화면·타이머", ui.speak26.running === true && /^⏱ \d:\d\d$/.test(txt(byId("skQuestTimer"))) && !!byId("skQuestQ"), txt(byId("skQuestTimer")));
    var qset = M.QUEST_SETS[0];
    for (var qi = 0; qi < 4; qi++) {
      var ansQi = qset.questions[qi].answer;
      clickNode(byId("skQuestOpt-" + ansQi), "퀘스트 정답 " + (qi + 1));
      check("퀘스트 정답 판정 " + (qi + 1), !!byId("skQuestVerdict") && txt(byId("skQuestVerdict")).indexOf("정답") >= 0);
      clickNode(byId("skQuestNext"), "퀘스트 다음 " + (qi + 1));
    }
    check("퀘스트 결과 만점", !!byId("skQuestResult") && txt(byId("skQuestScore")) === "100점 · 4 / 4" && txt(byId("skQuestTime")).indexOf("초 소요") >= 0,
      txt(byId("skQuestScore")) + " / " + txt(byId("skQuestTime")));
    check("퀘스트 기록 저장", store.get().speak26.quest.tries === 1 && store.get().speak26.quest.sets.idiom1.done === true && store.speak26.questDoneCount() === 1);
    clickNode(byId("skQuestAgain"), "한 번 더");
    check("퀘스트 다시 시작", ui.speak26.running === true && ui.speak26.questIdx === 0 && ui.speak26.questResult === null);
    clickNode(byId("skQuestHome"), "허브로");

    // 퀘스트 오답 세트(미통과)
    clickNode(byId("skQuestOpen"), "사이드 퀘스트 다시");
    clickNode(byId("skQuestStart-blank2"), "빈칸 세트 시작");
    var qset2 = M.QUEST_SETS[1];
    for (var qj = 0; qj < 4; qj++) {
      var wrongOi = (qset2.questions[qj].answer + 1) % 4;
      clickNode(byId("skQuestOpt-" + wrongOi), "퀘스트 오답 " + (qj + 1));
      check("퀘스트 오답 판정 " + (qj + 1), !!byId("skQuestVerdict") && txt(byId("skQuestVerdict")).indexOf("정답은") >= 0);
      clickNode(byId("skQuestNext"), "퀘스트 다음 " + (qj + 1));
    }
    check("퀘스트 0점·미통과", txt(byId("skQuestScore")) === "0점 · 0 / 4" && store.get().speak26.quest.sets.blank2.done === false && store.speak26.questDoneCount() === 1,
      txt(byId("skQuestScore")));
    clickNode(byId("skQuestBack"), "다른 세트");
    check("퀘스트 세트 목록 복귀·통과 표시", ui.view === "speak26Quest" && byClass("sk-quest-set").length === 3 && byClass("sk-quest-set").filter(function (n) { return n.className.indexOf("is-done") >= 0; }).length === 1);
    clickNode(byId("skQuestHome"), "허브로");

    // 유닛 리프레셔
    clickNode(byId("skRefreshOpen"), "리프레셔 열기");
    check("리프레셔 팩 4개", ui.view === "speak26Refresh" && byClass("sk-ref-pack").length === 4);
    clickNode(byId("skRefPack-ref1"), "Day 1–5 팩");
    check("리프레셔 첫 카드(한국어 뜻)", txt(byId("skRefKo")) === packs[0].cards[0].ko && !byId("skRefAnswer") && !!byId("skRefReveal"));
    var refSpBefore = store.speak26.counter().today;
    for (var ri = 0; ri < 5; ri++) {
      clickNode(byId("skRefReveal"), "정답 보기 " + (ri + 1));
      if (ri === 0) check("리프레셔 정답·원어민 발음", txt(byId("skRefEn")) === packs[0].cards[0].text && !!byId("skRefPlay"));
      clickNode(byId("skRefSpeak"), "말했어요 " + (ri + 1));
    }
    check("리프레셔 5문장 완주·발화 +5", !!byId("skRefDone") && txt(byId("skRefDone")).indexOf("5문장 완주") >= 0 && store.speak26.counter().today === refSpBefore + 5,
      store.speak26.counter().today - refSpBefore);
    check("리프레셔 기록 저장", store.get().speak26.refresher.runs === 1 && store.get().speak26.refresher.packs.ref1.done === true && store.speak26.refDoneCount() === 1);
    clickNode(byId("skRefBack"), "다른 팩");
    check("완료 팩 표시", byClass("sk-ref-pack").filter(function (n) { return n.className.indexOf("is-done") >= 0; }).length === 1);
    clickNode(byId("skRefHome"), "허브로");

    // 최종: 성장한 레벨·카운터가 오늘 배너에 반영
    check("허브 최종 카운터 14문장", txt(byId("skTodayCount")) === "14" && txt(byId("skTotalCount")) === "14", txt(byId("skTodayCount")) + "/" + txt(byId("skTotalCount")));
    var lvFinal = store.speak26.level();
    check("최종 레벨 Lv.3 일상 대화", lvFinal.level === 3 && lvFinal.name === "일상 대화" && txt(byId("skLevelBadge")) === "Lv.3", lvFinal.level + " " + lvFinal.points + "점");
    ui.view = "today"; g.KingApp.render();
    check("오늘 배너 갱신(14 / 100 · Lv.3)", txt(byId("skTodayBanner")).indexOf("오늘 14 / 100문장") >= 0 && txt(byId("skTodayBanner")).indexOf("Lv.3 일상 대화") >= 0,
      txt(byId("skTodayBanner")));
    check("스픽 타일 갱신", byClass("feature-tile").some(function (n) { return (n.textContent || "").indexOf("오늘 14 / 100문장 · Lv.3") >= 0; }));
  }


  /* ---------------- v27: 🍇 포도스피킹(Podo Speaking) 더블팩 3종 ---------------- */
  function v27Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var M = g.KING_PODO27;
    var P = g.KingPodo27;

    // --- 데이터: 더블팩 8강좌 ---
    check("포도 더블팩 일본어·영어 팩", M.PACKS.ja.name === "일본어 집중" && M.PACKS.en.name === "영어 집중" && M.PACKS.ja.locale === "ja-JP" && M.PACKS.en.locale === "en-US");
    check("포도 강좌 8개(일본어 4·영어 4)", M.COURSES.length === 8 && M.coursesOf("ja").length === 4 && M.coursesOf("en").length === 4);
    check("일본어 4강좌 구성", M.coursesOf("ja").map(function (c) { return c.id; }).join(",") === "ja-travel,ja-workholiday,ja-daily,ja-business");
    check("영어 4강좌 구성", M.coursesOf("en").map(function (c) { return c.id; }).join(",") === "en-travel,en-business,en-daily,en-news");
    var badC = 0, exprTotal = 0, turnTotal = 0;
    M.COURSES.forEach(function (c) {
      if (!c.id || !c.emoji || !c.title || !c.sub || !c.level || !c.tint) badC += 1;
      if (!c.expressions || c.expressions.length !== 6) badC += 1;
      (c.expressions || []).forEach(function (e) {
        exprTotal += 1;
        if (!e.id || !e.text || !e.ko || !e.tip) badC += 1;
        if (c.lang === "ja" && (!e.kana || !e.romaji)) badC += 1;
      });
      if (!c.scenario || c.scenario.length !== 5) badC += 1;
      (c.scenario || []).forEach(function (t) {
        turnTotal += 1;
        if (!t.id || !t.tutor || !t.tutor.text || !t.tutor.ko || !t.promptKo) badC += 1;
        if (!t.model || !t.model.text || !t.model.ko || !t.model.tip) badC += 1;
        if (c.lang === "ja" && (!t.tutor.kana || !t.model.romaji)) badC += 1;
        if (!t.accept || t.accept.length < 1) badC += 1;
        if (!t.corrections || t.corrections.length < 1 || !t.corrections[0].wrong || !t.corrections[0].right || !t.corrections[0].why) badC += 1;
      });
    });
    check("포도 8강좌 데이터 완결(표현 48·회화 40턴)", badC === 0 && exprTotal === 48 && turnTotal === 40, "bad=" + badC + " expr=" + exprTotal + " turns=" + turnTotal);

    // --- 예습 게이지 ---
    var jt = M.courseById("ja-travel");
    check("8분 정석 예습 과제 18개(6표현×3)", M.prepTasks(jt, "8").length === 18);
    check("1분 요약 예습 과제 3개", M.prepTasks(jt, "1").length === 3);
    var pNone = M.prepProgress(jt, "8", {});
    check("예습 0% · 잠김", pNone.pct === 0 && pNone.done === 0 && pNone.complete === false);
    var d8 = {};
    M.prepTasks(jt, "8").forEach(function (t) { d8[t.key] = true; });
    var pFull = M.prepProgress(jt, "8", d8);
    check("8분 예습 18개 → 100% 열림", pFull.pct === 100 && pFull.done === 18 && pFull.complete === true);
    var d1 = {};
    M.prepTasks(jt, "1").forEach(function (t) { d1[t.key] = true; });
    check("1분 예습 3개 → 100% 열림", M.prepProgress(jt, "1", d1).complete === true && M.prepProgress(jt, "1", d1).pct === 100);
    var qz = M.prepQuizOptions(jt, 2);
    check("예습 뜻 확인 4지선다·정답 위치", qz.options.length === 4 && qz.options[qz.answer] === jt.expressions[2].ko && qz.correct === jt.expressions[2].ko);

    // --- 답변 채점(한국어 → 현지어 · 교정 · 자연스러움) ---
    var t1 = jt.scenario[0], t3 = jt.scenario[2];
    var rKo = M.evaluateReply(jt, t1, "신주쿠 가고 싶어요");
    check("한국어 답변 → kind ko·현지 표현 변환", rKo.kind === "ko" && rKo.ok === false && rKo.model === "新宿まで行きたいです。" && rKo.ko === "신주쿠까지 가고 싶어요." && rKo.tip.indexOf("한국어 그대로도 OK") === 0, rKo.kind);
    var rOk = M.evaluateReply(jt, t1, "新宿まで行きたいです");
    check("현지어 자연스러운 답변 → ok", rOk.kind === "ok" && rOk.ok === true && rOk.reaction.ko.indexOf("그대로") >= 0);
    var rKana = M.evaluateReply(jt, t1, "しんじゅくまで いきたいです");
    check("가나 표기 답변도 허용", rKana.kind === "ok");
    var rFix = M.evaluateReply(jt, t3, "カードを払います");
    check("자주 하는 실수 → fixed·교정 카드", rFix.kind === "fixed" && rFix.correction && rFix.correction.right === "カードでお願いします" && rFix.correction.why.indexOf("결제 수단") >= 0);
    var rOther = M.evaluateReply(jt, t3, "カードを使います");
    check("모범과 다른 현지어 → 교정 카드", rOther.kind === "fixed" && rOther.correction && rOther.correction.right === "カードでお願いします。");
    var et = M.courseById("en-travel");
    var rEn = M.evaluateReply(et, et.scenario[0], "I'd like to check in.");
    check("영어 답변 → ok", rEn.kind === "ok" && rEn.ok === true);
    var rEnKo = M.evaluateReply(et, et.scenario[1], "창가 자리로 주세요");
    check("영어 강좌 한국어 답변 → ko", rEnKo.kind === "ko" && rEnKo.model === "A window seat, please.");
    check("한글 판별", M.isHangul("신주쿠") === true && M.isHangul("Shinjuku") === false && M.isHangul("新宿") === false);

    // --- AI 진단 리포트 · 자막 다시보기 · 맞춤 복습 퀴즈 ---
    var sess = { lang: "ja", courseId: "ja-travel", at: "2026-12-19", turns: [
      { turnId: t1.id, tutor: t1.tutor, promptKo: t1.promptKo, my: "신주쿠 가고 싶어요", kind: "ko", ok: false, model: t1.model, correction: null },
      { turnId: jt.scenario[1].id, tutor: jt.scenario[1].tutor, promptKo: jt.scenario[1].promptKo, my: "往復でお願いします", kind: "ok", ok: true, model: jt.scenario[1].model, correction: null },
      { turnId: jt.scenario[2].id, tutor: jt.scenario[2].tutor, promptKo: jt.scenario[2].promptKo, my: "カードを払います", kind: "fixed", ok: false, model: jt.scenario[2].model, correction: rFix.correction },
      { turnId: jt.scenario[3].id, tutor: jt.scenario[3].tutor, promptKo: jt.scenario[3].promptKo, my: "ホテルはどこですか", kind: "fixed", ok: false, model: jt.scenario[3].model, correction: { wrong: "ホテルはどこですか", right: "ホテルはどこにありますか", why: "위치" } },
      { turnId: jt.scenario[4].id, tutor: jt.scenario[4].tutor, promptKo: jt.scenario[4].promptKo, my: "ありがとうございます", kind: "ok", ok: true, model: jt.scenario[4].model, correction: null }
    ] };
    var A = M.analyze(sess, jt);
    check("AI 리포트 3지표(유창성·어휘·복잡성)", A.fluency >= 0 && A.fluency <= 100 && A.vocab >= 0 && A.vocab <= 100 && A.complexity >= 0 && A.complexity <= 100 && A.overall === Math.round((A.fluency + A.vocab + A.complexity) / 3), JSON.stringify(A));
    check("AI 리포트 턴 집계(5턴·자연 2·교정 2·한국어 1)", A.turns === 5 && A.ok === 2 && A.fixed === 2 && A.ko === 1 && A.grade.length > 0);
    var goodSess = { lang: "ja", courseId: "ja-travel", at: "2026-12-19", turns: jt.scenario.map(function (t) { return { turnId: t.id, tutor: t.tutor, promptKo: t.promptKo, my: t.model.text, kind: "ok", ok: true, model: t.model, correction: null }; }) };
    var AGood = M.analyze(goodSess, jt), ABad = A;
    check("모두 자연스러우면 유창성 100·점수 상승", AGood.fluency === 100 && AGood.overall > ABad.overall, AGood.overall + " > " + ABad.overall);
    var quiz = M.buildQuiz(sess, jt);
    check("맞춤 복습 퀴즈 — 교정·한국어 3문항", quiz.length === 3 && quiz.every(function (q) { return q.options.length === 4 && q.options[q.answer] === q.correct; }), quiz.length);
    check("퀴즈 1번 — 한국어 문장을 일본어로", quiz[0].prompt.indexOf("신주쿠 가고 싶어요") >= 0 && quiz[0].correct === "新宿まで行きたいです。");
    check("퀴즈 2번 — 내 표현 고치기", quiz[1].prompt.indexOf("カードを払います") >= 0 && quiz[1].options.indexOf("カードを払います") >= 0 && quiz[1].correct === "カードでお願いします。");
    var quizGood = M.buildQuiz(goodSess, jt);
    check("교정이 없으면 핵심 3문장으로 퀴즈", quizGood.length === 3 && quizGood.every(function (q) { return q.options[q.answer] === q.correct; }));

    // --- 저장고 ---
    store.resetAll();
    P.reset();
    check("포도 기본 언어 ja·첫 강좌", store.podo27.lang() === "ja" && store.podo27.courseId("ja") === "ja-travel" && store.podo27.courseId("en") === "en-travel" && store.podo27.prepMode() === "8");
    store.podo27.setLang("en");
    store.podo27.setCourse("en", "en-news");
    store.podo27.setPrepMode("1");
    check("포도 언어·강좌·예습 모드 저장", store.podo27.lang() === "en" && store.podo27.courseId("en") === "en-news" && store.podo27.prepMode() === "1");
    check("포도 예습 체크 저장", store.podo27.prepMark("en-news", "l:en-news-e1") === true && store.podo27.prepMark("en-news", "l:en-news-e1") === false && store.podo27.prepMap("en-news")["l:en-news-e1"] === true);
    var saved = store.podo27.saveSession(sess);
    check("포도 세션 저장·통계", saved && store.podo27.last().turns.length === 5 && store.podo27.stats().sessions === 1 && store.podo27.stats().ko === 1 && store.podo27.history().length === 1);
    var added = store.podo27.addSrs(quiz.map(function (q) { return { id: q.turnId, lang: "ja", courseId: "ja-travel", text: q.correct, ko: q.ko, tip: q.tip, wrong: q.my }; }));
    check("포도 복습 큐 저장·중복 방지", added === 3 && store.podo27.srsCount() === 3 && store.podo27.addSrs([{ id: quiz[0].turnId, lang: "ja", courseId: "ja-travel", text: quiz[0].correct }]) === 0);
    store.podo27.quizAnswer(true); store.podo27.quizAnswer(false);
    check("포도 퀴즈 정답 집계", store.podo27.stats().quizRight === 1 && store.podo27.stats().quizWrong === 1);
    check("포도 상태 localStorage 저장", JSON.parse(g.localStorage.getItem(store.KEY)).podo27.lang === "en" && JSON.parse(g.localStorage.getItem(store.KEY)).podo27.srsOrder.length === 3);

    // --- 화면: 오늘 배너 → 포도 허브 ---
    store.resetAll();
    P.reset();
    ui.view = "today";
    g.KingApp.render();
    check("v27 오늘 포도 배너", !!byId("poTodayBanner") && txt(byId("poTodayBanner")).indexOf("포도스피킹 더블팩") >= 0 && txt(byId("poTodayBanner")).indexOf("일본어 집중") >= 0, txt(byId("poTodayBanner")));
    check("v27 포도 타일", collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("포도스피킹 더블팩") >= 0; }).length === 1);
    clickNode(byId("poTodayBanner"), "포도 배너");
    check("포도 허브 열림", ui.view === "podo27" && !!byId("poHero") && P.debug().view === "hub");
    check("허브 더블팩 일본어 활성", byId("poPackJa").getAttribute("aria-pressed") === "true" && byId("poPackEn").getAttribute("aria-pressed") === "false");
    check("허브 일본어 강좌 4개", byClass("po-course").length === 4 && !!byId("poCourse-ja-travel") && !!byId("poCourse-ja-business"));
    check("허브 핵심 표현 6개", byClass("po-expr").length === 6 && txt(byId("poCourseTitle")).indexOf("여행 생존 일본어") >= 0);
    check("허브 예습 게이지 0%·잠김", txt(byId("poPrepPct")) === "0%" && txt(byId("poPrepCount")) === "0 / 18 예습 과제" && byId("poEnterPractice").disabled === true, txt(byId("poPrepCount")));
    check("허브 8분 예습 과제 6줄", byClass("po-prep-task").length === 6 && !!byId("poPrepListen-0") && !!byId("poPrepSay-0") && !!byId("poPrepOpt-0-0"));

    // 더블팩 영어 전환 → 강좌 선택
    clickNode(byId("poPackEn"), "영어 집중");
    check("영어 팩 전환", byId("poPackEn").getAttribute("aria-pressed") === "true" && byClass("po-course").length === 4 && !!byId("poCourse-en-news") && txt(byId("poCourseTitle")).indexOf("여행 영어") >= 0);
    clickNode(byId("poCourse-en-news"), "시사·토론 영어");
    check("영어 강좌 선택", store.podo27.courseId("en") === "en-news" && txt(byId("poCourseTitle")).indexOf("시사·토론 영어") >= 0 && byClass("po-expr").length === 6);
    clickNode(byId("poPackJa"), "일본어 집중으로 복귀");
    check("일본어 팩 복귀", store.podo27.lang() === "ja" && txt(byId("poCourseTitle")).indexOf("여행 생존 일본어") >= 0);

    // ⚡ 1분 요약 예습 → 게이지 100% → 실전 열림
    clickNode(byId("poMode1"), "1분 요약 예습");
    check("1분 요약 예습 모드", store.podo27.prepMode() === "1" && byClass("po-prep-task").length === 3 && txt(byId("poPrepCount")) === "0 / 3 핵심 문장", txt(byId("poPrepCount")));
    for (var qi = 0; qi < 3; qi++) clickNode(byId("poPrepQuick-" + qi), "1분 예습 " + (qi + 1));
    check("1분 예습 완료 → 100%·열림", txt(byId("poPrepPct")) === "100%" && byId("poEnterPractice").disabled !== true && txt(byId("poEnterPractice")).indexOf("실전 1:1 회화 입장") >= 0, txt(byId("poEnterPractice")));

    // 8분 정석 예습: 듣기·따라 말하기·뜻 확인(오답 → 정답)
    clickNode(byId("poMode8"), "8분 정석 예습");
    check("8분 모드로 전환(1분 완료분은 남음)", byClass("po-prep-task").length === 6 && txt(byId("poPrepCount")) === "3 / 18 예습 과제", txt(byId("poPrepCount")));
    clickNode(byId("poPrepListen-0"), "듣기 0");
    clickNode(byId("poPrepSay-0"), "따라 말하기 0");
    var q0 = M.prepQuizOptions(jt, 0);
    var wrongIdx = (q0.answer + 1) % 4;
    clickNode(byId("poPrepOpt-0-" + wrongIdx), "뜻 확인 오답");
    check("뜻 확인 오답 → 진행 안 됨·다시 가능", store.podo27.prepMap("ja-travel")["q:ja-travel-e1"] !== true && !!byId("poPrepOpt-0-" + q0.answer));
    clickNode(byId("poPrepOpt-0-" + q0.answer), "뜻 확인 정답");
    check("뜻 확인 정답 → 체크", store.podo27.prepMap("ja-travel")["q:ja-travel-e1"] === true && txt(byId("poPrepCount")) === "5 / 18 예습 과제", txt(byId("poPrepCount")));
    for (var ei = 1; ei < 6; ei++) {
      clickNode(byId("poPrepListen-" + ei), "듣기 " + ei);
      clickNode(byId("poPrepSay-" + ei), "따라 말하기 " + ei);
      var qq = M.prepQuizOptions(jt, ei);
      clickNode(byId("poPrepOpt-" + ei + "-" + qq.answer), "뜻 확인 정답 " + ei);
    }
    check("8분 예습 18개 완주 → 100%", txt(byId("poPrepPct")) === "100%" && txt(byId("poPrepState")).indexOf("예습 완료") >= 0 && byId("poEnterPractice").disabled !== true);

    // --- 1:1 실전 회화 + 한국어 튜터·실시간 화이트보드 ---
    var xp0 = store.totalXp();
    clickNode(byId("poEnterPractice"), "실전 1:1 회화 입장");
    check("실전 회화 화면", P.debug().view === "practice" && txt(byId("poTurnCount")) === "1 / 5" && !!byId("poTutorBubble") && txt(byId("poWbEmpty")).length > 0);
    check("튜터 첫 문장·한국어 뜻·입력창", txt(byId("poTutorBubble")).indexOf("どちらへ行きますか") >= 0 && txt(byId("poTutorKo")).indexOf("어디로 가시나요") >= 0 && !!byId("poInput") && !!byId("poMicBtn") && !!byId("poSendBtn"));
    byId("poInput").value = "신주쿠 가고 싶어요";
    clickNode(byId("poSendBtn"), "한국어로 답하기");
    check("한국어 답변 → 화이트보드 실시간 변환", !!byId("poWbCard") && txt(byId("poWbBadge")).indexOf("한국어") >= 0 && txt(byId("poWbMine")) === "신주쿠 가고 싶어요" && txt(byId("poWbModel")) === "新宿まで行きたいです。" && txt(byId("poWbRead")).indexOf("しんじゅく") >= 0 && txt(byId("poWbTip")).indexOf("핵심 포인트") >= 0, txt(byId("poWbBadge")));
    check("튜터 반응·다음 대화 버튼", !!byId("poReact") && txt(byId("poReact")).indexOf("韓国語でも大丈夫") >= 0 && !!byId("poNextTurn") && !byId("poInput"));
    clickNode(byId("poNextTurn"), "다음 대화 1");
    check("2턴 진행", txt(byId("poTurnCount")) === "2 / 5" && !!byId("poWbEmpty") && !byId("poWbCard"));
    byId("poInput").value = "往復でお願いします。";
    clickNode(byId("poSendBtn"), "2턴 자연스러운 일본어");
    check("자연스러운 일본어 → ✓ 배지", txt(byId("poWbBadge")).indexOf("자연스러워요") >= 0 && !byId("poWbCorrection"), txt(byId("poWbBadge")));
    clickNode(byId("poNextTurn"), "다음 대화 2");
    byId("poInput").value = "カードを払います";
    clickNode(byId("poSendBtn"), "3턴 자주 하는 실수");
    check("교정 카드 ✕→✓·이유", txt(byId("poWbBadge")).indexOf("교정") >= 0 && !!byId("poWbCorrection") && txt(byId("poWbCorrection")).indexOf("カードでお願いします") >= 0 && txt(byId("poWbCorrection")).indexOf("결제 수단") >= 0 && txt(byId("poWbModel")) === "カードでお願いします。");
    clickNode(byId("poNextTurn"), "다음 대화 3");
    byId("poInput").value = "ホテルはどこですか";
    clickNode(byId("poSendBtn"), "4턴 교정");
    check("4턴 교정 → ホテルはどこにありますか", txt(byId("poWbModel")) === "ホテルはどこにありますか。" && !!byId("poWbCorrection"));
    clickNode(byId("poNextTurn"), "다음 대화 4");
    byId("poInput").value = "ありがとうございます";
    clickNode(byId("poSendBtn"), "5턴 자연스러운 일본어");
    check("마지막 턴 → 레슨 마치기 버튼", !!byId("poFinish") && !byId("poNextTurn"));
    clickNode(byId("poFinish"), "레슨 마치고 리포트");
    var D = P.debug();
    check("레슨 완료 → 리포트 전환·+10 XP·저장", D.view === "report" && store.totalXp() === xp0 + 10 && store.podo27.stats().sessions === 1 && store.podo27.last().turns.length === 5, store.totalXp() - xp0);

    // --- AI 진단 리포트 · 자막 다시보기 · 맞춤 복습 퀴즈 ---
    check("AI 리포트 카드 3지표", !!byId("poReportCard") && txt(byId("poOverallScore")).indexOf("점") >= 0 && txt(byId("poOverallGrade")).length > 0 && !!byId("poValFluency") && !!byId("poValVocab") && !!byId("poValComplexity") && !!byId("poStatTurns"));
    check("리포트 집계 5턴·자연 2·교정 2·한국어 1", txt(byId("poStatTurns")) === "5" && txt(byId("poStatOk")) === "2" && txt(byId("poStatFixed")) === "2" && txt(byId("poStatKo")) === "1", [txt(byId("poStatOk")), txt(byId("poStatFixed")), txt(byId("poStatKo"))].join("/"));
    check("자막 다시보기 10줄(튜터 5·내 말 5)", byClass("po-sub").length === 10 && byClass("po-sub-tutor").length === 5 && byClass("po-sub-my").length === 5 && !!byId("poReplayPlay-t-0") && !!byId("poReplayPlay-m-4"));
    check("자막 다시보기 교정 표시", txt(byId("poReplay")).indexOf("✕ カードを払います") >= 0 && txt(byId("poReplay")).indexOf("✕ 신주쿠 가고 싶어요") >= 0);
    check("맞춤 복습 퀴즈 3문항 시작", !!byId("poQuizBox") && txt(byId("poQuizCount")) === "1 / 3" && byClass("po-quiz-opt").length === 4 && txt(byId("poQuizQ")).indexOf("신주쿠 가고 싶어요") >= 0);
    var uz = D.report.quiz;
    for (var ki = 0; ki < uz.length; ki++) {
      clickNode(byId("poQuizOpt-" + uz[ki].answer), "퀴즈 정답 " + (ki + 1));
      if (ki === 0) check("퀴즈 정답 피드백", !!byId("poQuizFb") && txt(byId("poQuizFb")).indexOf("정답") >= 0 && byClass("po-quiz-opt").length === 4);
      clickNode(byId("poQuizNext"), "퀴즈 다음 " + (ki + 1));
    }
    check("퀴즈 결과 3 / 3", !!byId("poQuizResult") && txt(byId("poQuizScore")) === "3 / 3" && store.podo27.stats().quizRight === 3);
    clickNode(byId("poSrsSave"), "복습 큐에 저장");
    check("복습 큐 저장 메시지·카운트", !!byId("poSrsSaved") && txt(byId("poSrsSaved")).indexOf("3개") >= 0 && store.podo27.srsCount() === 3, txt(byId("poSrsSaved")));
    clickNode(byId("poReportHub2"), "포도 허브로");
    check("허브 복귀 → 지난 레슨·복습 큐 표시", P.debug().view === "hub" && !!byId("poLastReplay") && !!byId("poSrsCard") && txt(byId("poSrsCount")) === "3개" && txt(byId("poHeroSessions")).indexOf("1회") >= 0, txt(byId("poHeroSessions")));
    clickNode(byId("poLastReplay"), "지난 레슨 다시보기");
    check("지난 레슨 다시보기 → 리포트·자막 복원", P.debug().view === "report" && txt(byId("poStatTurns")) === "5" && byClass("po-sub").length === 10 && txt(byId("poQuizCount")) === "1 / 3");
    clickNode(byId("poReportHub"), "허브로");
    ui.view = "today";
    g.KingApp.render();
    check("오늘 배너 갱신(완료 1회)", txt(byId("poTodayBanner")).indexOf("완료 1회") >= 0, txt(byId("poTodayBanner")));

    // --- A4 핵심 표현 카드 인쇄 뷰 ---
    ui.view = "podo27Print";
    g.KingApp.render();
    check("A4 인쇄 뷰 — 핵심 표현 카드+따라 말하기", ui.view === "podo27Print" && !!byId("poPaper") && !!byId("poPaperQuiz") && byClass("po-tr").length === 7 && byClass("po-qrow").length === 6, byClass("po-tr").length + "/" + byClass("po-qrow").length);
    check("A4 인쇄 뷰 — 인쇄 버튼·허브 복귀", !!byId("poPrintNow") && !!byId("poPrintBack") && txt(byId("poPaper")).indexOf("すみません、駅はどこですか。") >= 0);
    clickNode(byId("poPrintBack"), "포도 허브로 복귀");
    check("인쇄 뷰에서 허브 복귀", ui.view === "podo27" && P.debug().view === "hub");

    ui.view = "today";
    g.KingApp.render();
  }

  /* ---------------- v28: 🌟 엘리아 팩 (ELEA English) 3종 ---------------- */
  function v28Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var M = g.KING_ELEA28;
    var P = g.KingElea28;
    function setVal(id, val) {
      var n = byId(id);
      if (!n) return false;
      n.value = val;
      n.dispatch("input", { target: n });
      return true;
    }

    // --- 1) CEFR 8단계 데이터 무결성 ---
    check("엘리아 CEFR 8단계 로드맵", M.LEVELS.length === 8 && M.LEVELS.map(function (l) { return l.id; }).join(",") === "a0-beginner,a0-starter,a1-explorer,a1-builder,a2-navigator,a2-communicator,b1-presenter,b1-leader");
    check("CEFR 8단계 코드 A0~B1", M.LEVELS.map(function (l) { return l.code; }).join(",") === "A0,A0+,A1,A1+,A2,A2+,B1,B1+");
    check("CEFR 8단계 이름 Beginner~Leader", M.LEVELS.map(function (l) { return l.name; }).join(",") === "Beginner,Starter,Explorer,Builder,Navigator,Communicator,Presenter,Leader");
    check("6대 영역 정의(듣기·말하기·읽기·쓰기·어휘·문법)", M.AREAS.map(function (a) { return a.id; }).join(",") === "listening,speaking,reading,writing,voca,grammar" && M.AREAS.map(function (a) { return a.ko; }).join(",") === "듣기,말하기,읽기,쓰기,어휘,문법");
    var bad = 0, vocabN = 0, speakN = 0, gramN = 0, fieldN = 0, writeN = 0;
    M.LEVELS.forEach(function (lv) {
      if (!lv.theme || !lv.goal || !lv.cefr) bad += 1;
      if (!lv.vocab || lv.vocab.length !== 6) bad += 1;
      (lv.vocab || []).forEach(function (w) { vocabN += 1; if (!w.id || !w.en || !w.ko || !w.ex) bad += 1; });
      if (!lv.speaking || lv.speaking.length !== 3) bad += 1;
      (lv.speaking || []).forEach(function (t) {
        speakN += 1;
        if (!t.id || !t.tutor || !t.tutorKo || !t.promptKo || !t.model || !t.ko || !t.why) bad += 1;
        if (!t.hints || t.hints.length < 2 || !t.accept || !t.accept.length || !t.traps || !t.traps.length || !t.pron || !t.pron.length) bad += 1;
        (t.traps || []).forEach(function (tr) { if (!tr.wrong || !tr.right || !tr.why) bad += 1; });
      });
      if (!lv.grammar || !lv.grammar.point || !lv.grammar.explain || !lv.grammar.quiz || lv.grammar.quiz.length !== 3 || lv.grammar.examples.length < 2) bad += 1;
      (lv.grammar.quiz || []).forEach(function (q) {
        gramN += 1;
        if (!q.q || !q.why || !q.options || q.options.length !== 4 || q.answer < 0 || q.answer > 3) bad += 1;
      });
      var rd = lv.reading || {};
      if (!rd.title || !rd.text || rd.text.length < 80 || !rd.ko || !rd.fields || rd.fields.length !== 5) bad += 1;
      var keys = (rd.fields || []).map(function (f) { return f.key; }).join(",");
      if (keys !== "topic,cause,effect,detail1,detail2") bad += 1;
      (rd.fields || []).forEach(function (f) {
        fieldN += 1;
        if (!f.label || !f.prompt || !f.note || !f.options || f.options.length !== 4 || f.answer < 0 || f.answer > 3) bad += 1;
      });
      var wr = lv.writing || {};
      if (!wr.title || !wr.prompts || wr.prompts.length !== 4) bad += 1;
      (wr.prompts || []).forEach(function (p) {
        writeN += 1;
        if (!p.id || !p.q || !p.chips || p.chips.length < 2 || !p.placeholder) bad += 1;
      });
    });
    check("엘리아 8단계 콘텐츠 완결(단어 48·회화 24·문법 24·독해 40·작문 32)", bad === 0 && vocabN === 48 && speakN === 24 && gramN === 24 && fieldN === 40 && writeN === 32, "bad=" + bad + " " + vocabN + "/" + speakN + "/" + gramN + "/" + fieldN + "/" + writeN);

    // --- 2) 순수 로직: 튜터 채점 · Mapping · Guided Writing · 조립 ---
    var lv0 = M.LEVELS[0];
    var turn1 = lv0.speaking[0];
    var rOk = M.evaluateTurn(turn1, "My name is Minji.");
    check("튜터 채점 — 모범 답변 ok", rOk.ok === true && rOk.kind === "ok" && rOk.title.indexOf("좋아요") >= 0);
    var rTrap = M.evaluateTurn(turn1, "I name is Minji");
    check("튜터 채점 — 자주 하는 실수 교정 카드", rTrap.ok === false && rTrap.kind === "fix" && rTrap.correction.right === "My name is Minji." && rTrap.correction.why.indexOf("My name is") >= 0);
    var rKo = M.evaluateTurn(turn1, "내 이름은 민지야");
    check("튜터 채점 — 한국어 답변 → 영어 교정", rKo.ok === false && rKo.kind === "ko" && rKo.correction.right === "My name is Minji." && rKo.hint.indexOf("My name is") >= 0);
    var rEmpty = M.evaluateTurn(turn1, "   ");
    check("튜터 채점 — 빈 답변 안내", rEmpty.ok === false && rEmpty.kind === "empty" && rEmpty.hints.length === 2);
    var rWrong = M.evaluateTurn(turn1, "Minji is name");
    check("튜터 채점 — 다른 답변 → 모범 문장 교정", rWrong.ok === false && rWrong.kind === "fix" && rWrong.correction.right === turn1.model);
    var rClose = M.evaluateTurn(turn1, "My name is Minji");
    check("튜터 채점 — 마침표 없는 거의 같은 답도 ok", rClose.ok === true);

    var lv2 = M.levelById("a1-builder");
    var pt = M.evaluateTurn(lv2.speaking[0], "I'd like a chicken salad, please.");
    check("튜터 채점 — 축약 표현(I'd like) 허용", pt.ok === true);
    var pt2 = M.evaluateTurn(lv2.speaking[0], "I like a chicken salad");
    check("튜터 채점 — I like 오답을 주문 표현으로 교정", pt2.ok === false && pt2.correction.right.indexOf("I'd like") >= 0);

    var f0 = lv0.reading.fields[1];
    check("Mapping 채점 — 원인 카드 정답/오답", M.checkMappingField(f0, 0) === true && M.checkMappingField(f0, 1) === false);

    var ans = {};
    lv0.writing.prompts.forEach(function (p) { ans[p.id] = p.chips[0]; });
    var draft = M.buildDraft(lv0, ans);
    check("Guided Writing — 4답변 → 연결어 문단 조립", draft.sentences.length === 4 && draft.draft === "My name is Minji. Also, I like apples. Next, I live in Seoul. Finally, I am happy today.", draft.draft);
    var fb = M.feedbackDraft(lv0, ans, draft);
    check("Guided Writing — 만점 피드백(100점·체크 6/6)", fb.score === 100 && fb.checks.length === 6 && fb.checks.every(function (c) { return c.ok; }) && fb.words === 18, fb.score + "점/" + fb.words + "단어");
    var ansKo = JSON.parse(JSON.stringify(ans));
    ansKo[lv0.writing.prompts[3].id] = "오늘 기분이 좋아요";
    var draftKo = M.buildDraft(lv0, ansKo);
    var fbKo = M.feedbackDraft(lv0, ansKo, draftKo);
    check("Guided Writing — 한국어 답은 초안에서 빼고 피드백", draftKo.sentences.length === 3 && draftKo.korean.length === 1 && fbKo.checks.filter(function (c) { return !c.ok; }).length >= 2 && fbKo.score < 100, fbKo.score);
    var ansEmpty = {};
    var fbEmpty = M.feedbackDraft(lv0, ansEmpty);
    check("Guided Writing — 빈 답변 피드백", fbEmpty.score === 0 && fbEmpty.draft === "" && fbEmpty.tips.length === 6);

    var lp0 = M.levelProgress(lv0, {});
    check("단계 진도 — 빈 기록 0%·5단계", lp0.pct === 0 && lp0.totalSteps === 5 && lp0.doneSteps === 0 && lp0.steps.length === 5);

    // --- 6대 영역 점수 집계 (localStorage 학습 기록 기반) ---
    var zero = M.areaScores({});
    check("6대 영역 — 빈 기록은 모두 0점", M.AREAS.every(function (a) { return zero[a.id] === 0; }));
    var fake = {
      soritune: { ear: { best: 80, tries: 3 } },
      library: { b1: { done: true }, b2: { done: true } },
      dict: { d1: { best: 70, tries: 2 } },
      podo27: { stats: { ok: 4, fixed: 2 } },
      speak26: { totalSpoken: 50 },
      roleplay: { runs: { s1: { done: true }, s2: { done: true } } },
      tutor: { turns: 10 },
      ringle: { briefs: { x1: { done: true } } },
      output: { topics: { t1: { done: true }, t2: { done: true } } },
      chosen: { essays: [{ text: "a" }] },
      kessam: { items: { k1: { done: true }, k2: { done: true } } },
      words: { mastered: { "en-1": true, "en-2": true, "en-3": true } },
      noesegim: { cards: { seen: { c1: true, c2: true } } },
      grammar: { items: { g1: { done: true } } },
      two: { last: { pct: 60, step: 5 } },
      elea28: {
        progress: { "a0-beginner": { vocab: { w1: true, w2: true }, speak: { t1: { done: true } }, grammar: { answers: { 0: true, 1: true } }, mapping: { done: true, fields: {} }, writing: { done: true, draft: "x" } } },
        activity: { listening: 10, speaking: 20, reading: 10, writing: 10, voca: 10, grammar: 4 }
      }
    };
    var sc = M.areaScores(fake);
    check("6대 영역 — 기록에서 0~100점 집계", M.AREAS.every(function (a) { return sc[a.id] > 0 && sc[a.id] <= 100; }) && sc.speaking > 0 && sc.grammar > 0, JSON.stringify(sc));
    var weakFake = {
      elea28: { progress: {}, activity: { listening: 40, speaking: 40, reading: 40, writing: 40, voca: 40, grammar: 0 } }
    };
    var scWeak = M.areaScores(weakFake);
    var low = M.lowestAreas(scWeak, 2);
    check("약점 1~2개 영역 자동 판별 — 문법이 가장 낮음", low[0] === "grammar" && low.length >= 1 && low.length <= 2 && low.indexOf("listening") >= 0, low.join(",") + " " + JSON.stringify(scWeak));
    var lowZero = M.lowestAreas(M.areaScores({}), 2);
    check("빈 기록 약점 — 듣기·말하기 2개", lowZero.join(",") === "listening,speaking");
    var lowOne = M.lowestAreas({ listening: 90, speaking: 95, reading: 92, writing: 88, voca: 91, grammar: 40 }, 2);
    check("한 영역만 낮으면 1개만 배정", lowOne.length === 1 && lowOne[0] === "grammar");

    // --- 맞춤 보충 과제 생성 ---
    var tGrammar = M.buildTask("grammar", "a0-beginner");
    check("보충 과제 — 문법 3문제 4지선다", tGrammar.area === "grammar" && tGrammar.questions.length === 3 && tGrammar.questions.every(function (q) { return q.options.length === 4 && q.answer >= 0 && q.answer < 4 && q.note; }));
    var tListen = M.buildTask("listening", "a0-beginner");
    check("보충 과제 — 듣기 3문제(소리 포함)", tListen.questions.length === 3 && tListen.questions.every(function (q) { return !!q.speak && q.options.length === 4; }));
    var tSpeak = M.buildTask("speaking", "a0-beginner");
    check("보충 과제 — 말하기 3문장(따라 말하기)", tSpeak.questions.length === 3 && tSpeak.questions.every(function (q) { return q.type === "speak" && !!q.model && !!q.hint; }));
    var tVoca = M.buildTask("voca", "a0-beginner");
    var tRead = M.buildTask("reading", "a0-beginner");
    var tWrite = M.buildTask("writing", "a0-beginner");
    check("보충 과제 — 어휘 4 · 읽기 3 · 쓰기 3문제", tVoca.questions.length === 4 && tRead.questions.length === 3 && tWrite.questions.length === 3 && [tVoca, tRead, tWrite].every(function (t) { return t.questions.every(function (q) { return q.options.length === 4 && q.answer >= 0 && q.answer < 4; }); }));
    var supAll = M.buildSupplement(["grammar", "listening"], "a0-beginner");
    check("보충 과제 묶음 — 약점 2영역", supAll.length === 2 && supAll[0].area === "grammar" && supAll[1].area === "listening");

    // --- SVG 차트 ---
    var radar = M.radarSvg(sc);
    check("SVG 레이더 차트 — 6축·폴리곤", radar.indexOf("<svg") >= 0 && radar.indexOf("ea-radar-poly") >= 0 && (radar.match(/<text /g) || []).length === 6 && (radar.match(/<circle /g) || []).length === 6);
    var bars = M.barsSvg(sc);
    check("SVG 막대 그래프 — 6개 막대", bars.indexOf("<svg") >= 0 && (bars.match(/class="ea-bar-fill"/g) || []).length === 6 && bars.indexOf('data-area="grammar"') >= 0);
    var ms = M.monthlySummary({ daily: { "2026-12-01": 30, "2026-12-19": 50, "2026-11-30": 99 }, elea28: { monthly: { "2026-12": { areas: { speaking: 10 }, days: { "2026-12-01": 2, "2026-12-19": 3 } } } } }, "2026-12");
    check("월간 요약 — 학습 일수·XP 집계", ms.days === 2 && ms.xp === 80 && ms.areas.speaking === 10 && ms.areas.grammar === 0);

    // --- 3) 화면 흐름 ---
    store.resetAll();
    P.reset();
    ui.view = "today";
    g.KingApp.render();
    check("v28 오늘 화면 엘리아 배너", !!byId("eaTodayBanner") && txt(byId("eaTodayBanner")).indexOf("엘리아 AI 튜터 & CEFR 8단계") >= 0 && txt(byId("eaTodayBanner")).indexOf("A0 Beginner") >= 0, txt(byId("eaTodayBanner")));
    check("v28 더 배우기 엘리아 타일", collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("엘리아 AI 튜터 & CEFR 8단계") >= 0; }).length === 1);

    clickNode(byId("eaTodayBanner"), "엘리아 배너");
    check("엘리아 허브 열림", ui.view === "elea28" && P.debug().view === "hub" && !!byId("eaHero") && !!byId("eaLevelRoad"));
    check("허브 — CEFR 8단계 레벨 버튼 8개", byClass("ea-level").length === 8 && !!byId("eaLevel-a0-beginner") && !!byId("eaLevel-b1-leader"));
    check("허브 — 연계 5단계 세트 버튼", ["vocab", "tutor", "grammar", "mapping", "writing"].every(function (s) { return !!byId("eaStep-" + s); }) && byClass("ea-step").length === 5);
    clickNode(byId("eaLevel-a1-builder"), "A1+ Builder 선택");
    check("허브 — 단계 선택 저장·허브 갱신", store.elea28.level() === "a1-builder" && txt(byId("eaLevelTitle")).indexOf("Builder") >= 0 && txt(byId("eaHeroLevel")) === "A1+ Builder");
    clickNode(byId("eaLevel-a0-beginner"), "A0 Beginner로 복귀");
    check("허브 — A0 Beginner 복귀", store.elea28.level() === "a0-beginner" && txt(byId("eaLevelTitle")).indexOf("Beginner") >= 0);

    // 빈 기록 상태에서 리포트 → 약점 2개 자동 배정
    clickNode(byId("eaHubReport"), "월간 리포트 열기");
    check("리포트 — 빈 기록 약점 듣기·말하기 자동 배정", P.debug().view === "report" && P.debug().report.weak.join(",") === "listening,speaking" && P.debug().report.tasks.length === 2 && byClass("ea-task").length === 2, P.debug().report.weak.join(","));
    check("리포트 — SVG 레이더·막대 렌더", byId("eaRadar").innerHTML.indexOf("ea-radar-poly") >= 0 && (byId("eaBars").innerHTML.match(/ea-bar-fill/g) || []).length === 6 && byClass("ea-area-row").length === 6);
    check("리포트 — 자동 배정 과제에 바로 풀기 버튼", !!byId("eaTaskGo-0") && !!byId("eaTaskGo-1"));
    clickNode(byId("eaReportToHub"), "리포트에서 허브로");
    check("리포트 → 허브 복귀", P.debug().view === "hub");

    // 어휘 6개
    clickNode(byId("eaStep-vocab"), "어휘 열기");
    check("어휘 화면 — 6단어", P.debug().view === "vocab" && byClass("ea-vocab").length === 6 && byClass("ea-vocab-btn").length === 6);
    byClass("ea-vocab-btn").slice().forEach(function (b) { b.click(); });
    check("어휘 6 / 6 완료·진도 반영", txt(byId("eaVocabCount")) === "6 / 6 외웠어요" && !!byId("eaVocabDone") && P.debug().progress.vocab.done === 6 && store.elea28.stats().vocab === 6 && store.get().elea28.activity.voca === 24, store.get().elea28.activity.voca);
    clickNode(byId("eaVocabNext"), "어휘 → 튜터");
    check("어휘 완료 → AI 튜터 진입", ui.view === "elea28" && P.debug().view === "tutor" && P.debug().session.idx === 0);

    // 디지털 휴먼 튜터
    var avNode = byId("eaAvatarWrap");
    var avHtml = avNode ? avNode.innerHTML : "";
    check("튜터 — 디지털 휴먼 아바타 SVG", !!avNode && avHtml.indexOf('id="eaAvatar"') >= 0 && avHtml.indexOf('data-mouth="rest"') >= 0 && avHtml.indexOf('data-expression="idle"') >= 0 && (avHtml.match(/class="ea-eye /g) || []).length === 2 && (avHtml.match(/class="ea-brow /g) || []).length === 2 && (avHtml.match(/class="ea-mouth"/g) || []).length === 1 && avHtml.indexOf("ea-sound") >= 0, avHtml.length);
    check("튜터 — 입모양 순환 6단계·눈깜빡임 클래스", M.mouthCycle.length === 6 && M.mouthCycle.indexOf("wide") >= 0 && byId("eaHuman") && txt(byId("eaTurnCount")) === "턴 1 / 3");
    check("튜터 — 질문 말풍선·한국어 뜻·힌트 칩", txt(byId("eaTutorText")) === turn1.tutor && txt(byId("eaTutorKo")) === turn1.tutorKo && byClass("ea-hint-chip").length === 2 && !!byId("eaSpeakTutor") && !!byId("eaSpeakSlow"));
    // 힌트 칩 → 입력창 채우기
    clickNode(byId("eaHintChip-0"), "힌트 칩 1");
    check("튜터 — 힌트 칩이 입력창에 문장 시작 채움", (byId("eaReplyInput").getAttribute("value") || "").indexOf("My name is") >= 0, byId("eaReplyInput").getAttribute("value"));
    // 녹음 미지원 환경 폴백 (quickjs)
    clickNode(byId("eaMicBtn"), "녹음 버튼");
    check("튜터 — 녹음 미지원 폴백 안내", P.debug().rec.status === "unsupported" && !!byId("eaRecFallback") && !!byId("eaRecFallbackSpeak"), P.debug().rec.status);
    clickNode(byId("eaRecFallbackSpeak"), "폴백 모범 발음 듣기");
    // 오답 → 교정 카드 + 힌트 칩 + 발음 팁
    setVal("eaReplyInput", "I name is Minji");
    clickNode(byId("eaSend"), "오답 보내기");
    check("튜터 — 오답 → 교정 카드(내 답 → 모범)", P.debug().fb && P.debug().fb.ok === false && P.debug().fb.kind === "fix" && !!byId("eaFbCard") && txt(byId("eaFbWrong")).indexOf("I name is Minji") >= 0 && txt(byId("eaFbRight")).indexOf("My name is Minji.") >= 0 && txt(byId("eaFbWhy")).indexOf("My name is") >= 0);
    check("튜터 — 교정 루프에 힌트 칩·발음 팁·다시 말하기", byClass("ea-hint-chip").length === 2 && byClass("ea-pron").length === 1 && !!byId("eaRetry") && !!byId("eaSpeakModel") && P.debug().session.attempts === 1);
    clickNode(byId("eaRetry"), "다시 말해 보기");
    check("튜터 — 다시 말하기 → 입력창 초기화", P.debug().fb === null && byId("eaFbCard") === null && byId("eaReplyInput") !== null);
    // 정답 → 성공 카드 → 다음 질문
    setVal("eaReplyInput", "My name is Minji.");
    clickNode(byId("eaSend"), "정답 보내기");
    check("튜터 — 정답 → 성공 카드·다음 질문 버튼", P.debug().fb.ok === true && txt(byId("eaFbTitle")).indexOf("좋아요") >= 0 && !!byId("eaNextTurn") && P.debug().progress.speaking.done === 1 && store.elea28.progress("a0-beginner").speak["a0b-t1"].corrected === true, JSON.stringify(P.debug().fb.title));
    clickNode(byId("eaNextTurn"), "다음 질문");
    check("튜터 — 2번째 질문으로 이동", P.debug().session.idx === 1 && txt(byId("eaTurnCount")) === "턴 2 / 3" && txt(byId("eaTutorText")) === lv0.speaking[1].tutor);
    // 한국어 답 → 영어 교정 → 다시 말해 정답
    setVal("eaReplyInput", "잘 지내 고마워");
    clickNode(byId("eaSend"), "한국어 답변");
    check("튜터 — 한국어 답변 → 영어 교정 카드", P.debug().fb.kind === "ko" && txt(byId("eaFbRight")).indexOf("I'm fine, thank you.") >= 0);
    clickNode(byId("eaRetry"), "다시 말하기");
    setVal("eaReplyInput", "I'm fine, thank you.");
    clickNode(byId("eaSend"), "정답 보내기");
    check("튜터 — 재시도 정답 → 교정 완료 기록", P.debug().fb.ok === true && store.elea28.progress("a0-beginner").speak["a0b-t2"].done === true && store.elea28.progress("a0-beginner").speak["a0b-t2"].corrected === true);
    clickNode(byId("eaNextTurn"), "다음 질문");
    setVal("eaReplyInput", "I like apples.");
    clickNode(byId("eaSend"), "정답 보내기");
    check("튜터 — 마지막 턴 → 세션 마치기 버튼", txt(byId("eaNextTurn")).indexOf("세션 마치기") >= 0);
    clickNode(byId("eaNextTurn"), "세션 마치기");
    check("튜터 — 세션 완료 화면·통계", !!byId("eaTutorDone") && P.debug().session.finished === true && store.elea28.stats().tutor.sessions === 1 && store.elea28.stats().tutor.turns === 3 && store.elea28.stats().tutor.corrected === 2 && P.debug().progress.speaking.complete === true, JSON.stringify(store.elea28.stats().tutor));
    clickNode(byId("eaTutorNextStep"), "문법으로 이동");
    check("튜터 완료 → 문법 화면", P.debug().view === "grammar");

    // 문법 3문항
    check("문법 화면 — 포인트·예문·3문항", !!byId("eaGramPoint") && txt(byId("eaGramPoint")).indexOf("am / is / are") >= 0 && byClass("ea-gram-q").length === 3 && byClass("ea-ex-line").length === 3);
    // 1번: 오답 → 힌트 후 정답
    var q0 = lv0.grammar.quiz[0];
    var wrongOpt0 = (q0.answer + 1) % 4;
    clickNode(byId("eaGramOpt-0-" + wrongOpt0), "문법 1번 오답");
    check("문법 — 오답 시 다시 고르기 안내", byClass("ea-gram-why").length === 1 && byId("eaGramOpt-0-" + q0.answer).className.indexOf("is-right") < 0);
    clickNode(byId("eaGramOpt-0-" + q0.answer), "문법 1번 정답");
    check("문법 — 1번 정답 처리", byId("eaGramOpt-0-" + q0.answer).className.indexOf("is-right") >= 0 && store.elea28.progress("a0-beginner").grammar.answers["0"] === true);
    var q1 = lv0.grammar.quiz[1];
    clickNode(byId("eaGramOpt-1-" + q1.answer), "문법 2번 정답");
    var q2 = lv0.grammar.quiz[2];
    clickNode(byId("eaGramOpt-2-" + q2.answer), "문법 3번 정답");
    check("문법 — 3문항 완료", !!byId("eaGramDone") && store.elea28.progress("a0-beginner").grammar.done === true && store.elea28.stats().grammar === 3 && txt(byId("eaGramCount")) === "3 / 3 풀었어요");
    clickNode(byId("eaGramNext"), "Mapping 독해로 이동");
    check("문법 완료 → Mapping 독해", P.debug().view === "mapping");

    // Mapping 독해
    check("Mapping 독해 — 지문·5카드", !!byId("eaMapText") && txt(byId("eaMapText")).indexOf("Minji is a new student.") >= 0 && byClass("ea-map-field").length === 5 && txt(byId("eaMapCount")) === "0 / 5 카드");
    clickNode(byId("eaMapSpeak"), "지문 듣기");
    var f0 = lv0.reading.fields[0];
    clickNode(byId("eaMapOpt-topic-" + ((f0.answer + 1) % 4)), "주제 카드 오답");
    check("Mapping — 오답 카드 표시·다시 고르기", byClass("ea-map-opt").filter(function (n) { return n.className.indexOf("is-wrong") >= 0; }).length === 1 && byId("eaMapCount").textContent === "0 / 5 카드" && txt(byId("eaMapFields")).indexOf("다시 지문을") >= 0);
    lv0.reading.fields.forEach(function (f) {
      clickNode(byId("eaMapOpt-" + f.key + "-" + ((f.answer + 1) % 4)), f.label + " 오답");
      clickNode(byId("eaMapOpt-" + f.key + "-" + f.answer), f.label + " 정답");
    });
    check("Mapping — 5카드 완료·마인드맵·구조화 표", txt(byId("eaMapCount")) === "5 / 5 카드" && !!byId("eaMindMap") && !!byId("eaMapTable") && byClass("ea-map-answer").length === 5 && byClass("ea-ms-branch").length === 4 && P.debug().mapping.complete === true && store.elea28.stats().stats.mappings === 1, JSON.stringify(P.debug().mapping));
    setVal("eaMapSummary", "Minji becomes happy after making a new friend.");
    clickNode(byId("eaMapSaveSummary"), "한 줄 요약 저장");
    check("Mapping — 한 줄 요약 저장", P.debug().mapping.summary === "Minji becomes happy after making a new friend.");
    clickNode(byId("eaMapToWriting"), "Guided Writing 이동");
    check("Mapping → Guided Writing", P.debug().view === "writing");

    // Guided Writing
    check("Guided Writing — 가이드 질문 4개", byClass("ea-wq").length === 4 && byClass("ea-wchip").length === 8 && !!byId("eaWriteInput-0") && !!byId("eaWriteInput-3"));
    lv0.writing.prompts.forEach(function (p, i) {
      var chips = byClass("ea-wchip").filter(function (n) { return n.getAttribute("data-prompt") === p.id; });
      clickNode(chips[0], "가이드 칩 " + (i + 1));
    });
    check("Guided Writing — 칩 선택이 입력창에 반영", byId("eaWriteInput-0").getAttribute("value") === "My name is Minji." && byId("eaWriteInput-2").getAttribute("value") === "I live in Seoul.");
    clickNode(byId("eaWriteBuild"), "문단 조립 & 피드백");
    check("Guided Writing — 문단 초안 조립", txt(byId("eaWriteDraft")) === "My name is Minji. Also, I like apples. Next, I live in Seoul. Finally, I am happy today." && txt(byId("eaWriteScore")) === "100점 · 18단어", txt(byId("eaWriteDraft")));
    check("Guided Writing — 체크리스트 6개 통과·저장", byClass("ea-wf-check").length === 6 && byClass("ea-wf-check").filter(function (n) { return n.className.indexOf("is-ok") >= 0; }).length === 6 && store.elea28.progress("a0-beginner").writing.done === true && store.elea28.stats().stats.writings === 1, byClass("ea-wf-check").length);
    // 한국어 입력은 초안에서 제외되고 피드백
    setVal("eaWriteInput-3", "오늘 기분이 좋아요");
    clickNode(byId("eaWriteBuild"), "한국어 답으로 다시 조립");
    check("Guided Writing — 한국어 답은 초안에서 제외·피드백", txt(byId("eaWriteDraft")).indexOf("오늘 기분") < 0 && txt(byId("eaWriteDraft")).indexOf("Finally") < 0 && byClass("ea-wf-check").filter(function (n) { return n.className.indexOf("is-no") >= 0; }).length >= 2 && !!byId("eaWriteTips"));
    // 다시 영어로 복원
    clickNode(byClass("ea-wchip").filter(function (n) { return n.getAttribute("data-prompt") === lv0.writing.prompts[3].id; })[0], "4번 칩 복원");
    clickNode(byId("eaWriteBuild"), "문단 다시 조립");
    check("Guided Writing — 복원 후 다시 100점", txt(byId("eaWriteScore")) === "100점 · 18단어" && P.debug().progress.writing.complete === true);
    // A4 학습지 인쇄 뷰
    clickNode(byId("eaWritePrint"), "A4 학습지 인쇄");
    check("A4 Guided Writing 인쇄 뷰", ui.view === "elea28Print" && !!byId("eaPaper1") && !!byId("eaPaper2") && byClass("ea-paper-q").length === 4 && byClass("ea-line").length === 18 && !!byId("eaPrintDo") && !!byId("eaPrintBack"), byClass("ea-line").length);
    check("A4 학습지 — 낱말 은행·Self-check·모범 예시", txt(byId("eaPaper1")).indexOf("낱말 은행") >= 0 && txt(byId("eaPaper2")).indexOf("Self-check") >= 0 && txt(byId("eaPaper2")).indexOf("My name is Minji. Also, I like apples.") >= 0);
    clickNode(byId("eaPrintBack"), "인쇄 뷰에서 허브 복귀");
    check("인쇄 뷰 → 허브 복귀", ui.view === "elea28" && P.debug().view === "hub");

    // --- 월간 리포트 & 보충 과제 ---
    clickNode(byId("eaHubReport"), "성장 리포트 열기");
    var rep = P.debug().report;
    check("성장 리포트 — 6대 영역 점수·성장(기준선 대비)", rep && M.AREAS.every(function (a) { return typeof rep.scores[a.id] === "number"; }) && rep.scores.speaking > rep.base.speaking && rep.scores.voca > rep.base.voca && rep.scores.grammar > rep.base.grammar, JSON.stringify(rep && rep.scores));
    check("성장 리포트 — 막대 폭이 점수와 비례", byId("eaBars").innerHTML.indexOf('data-area="speaking"') >= 0 && Number((byId("eaBars").innerHTML.match(/data-area="speaking" x="52" y="\d+" width="(\d+)"/) || [0, 0])[1]) > 0);
    // 다시 배정 → 현재 가장 낮은 영역 1~2개
    clickNode(byId("eaReassign"), "보충 과제 다시 배정");
    var rep2 = P.debug().report;
    check("성장 리포트 — 약점 영역 자동 재판별", rep2.weak.join(",") === M.lowestAreas(rep2.scores, 2).join(",") && rep2.tasks.length === rep2.weak.length && txt(byId("eaWeakNames")).length > 0, rep2.weak.join(",") + " / " + JSON.stringify(rep2.scores));
    // 1번 보충 과제 바로 풀기
    var taskIdx = 0;
    var taskSlim = store.elea28.assigned().tasks[taskIdx];
    var taskFull = M.buildTask(taskSlim.area, taskSlim.levelId);
    var beforeAct = store.get().elea28.activity[taskSlim.area];
    clickNode(byId("eaTaskGo-" + taskIdx), "보충 과제 바로 풀기");
    check("보충 과제 — 클릭 한 번으로 진입", P.debug().view === "supplement" && P.debug().sup && P.debug().sup.taskId === taskSlim.id && txt(byId("eaSupCount")) === "1 / " + taskFull.questions.length, txt(byId("eaSupCount")));
    var guard = 0;
    while (!P.debug().sup.done && guard < 12) {
      guard += 1;
      var sp = P.debug().sup;
      var q = taskFull.questions[sp.idx];
      if (q.type === "speak") {
        if (!byId("eaSupModel")) clickNode(byId("eaSupReveal"), "모범 문장 보기");
        if (sp.idx === 0) check("보충 과제 — 말하기 유형 모범 문장·발음", !!byId("eaSupModel") && !!byId("eaSupSpeak") && txt(byId("eaSupModel")).indexOf(q.model) >= 0);
        clickNode(byId("eaSupSaid"), "말했어요");
      } else {
        if (sp.idx === 0) {
          var wo = (q.answer + 1) % 4;
          clickNode(byId("eaSupOpt-" + wo), "보충 1번 오답");
          check("보충 과제 — 오답 시 안내·다음 잠김", !!byId("eaSupFb") && byId("eaSupFb").className.indexOf("is-no") >= 0 && byId("eaSupNext").disabled === true);
        }
        clickNode(byId("eaSupOpt-" + q.answer), "보충 정답");
      }
      if (!byId("eaSupNext")) { check("보충 과제 — 정답 후 다음 버튼", false); break; }
      clickNode(byId("eaSupNext"), "다음 문제");
    }
    check("보충 과제 — 완료 화면·영역 활동 반영", P.debug().sup.done === true && !!byId("eaSupDone") && store.elea28.stats().stats.supplements === 1 && store.get().elea28.activity[taskSlim.area] === beforeAct + 15 && txt(byId("eaSupScore")).indexOf("첫 시도 정답") >= 0, txt(byId("eaSupScore")));
    clickNode(byId("eaSupToReport"), "리포트로 돌아가기");
    var rep3 = P.debug().report;
    check("보충 완료 → 리포트 완료 표시·과제 수 갱신", P.debug().view === "report" && byClass("ea-task-done").length === 1 && rep3.done.indexOf(taskSlim.id) >= 0 && rep3.scores[taskSlim.area] >= rep2.scores[taskSlim.area], JSON.stringify(rep3.done));
    check("보충 완료 후 영역 점수 상승(활동 반영)", rep3.scores[taskSlim.area] >= rep2.scores[taskSlim.area]);

    // 오늘 화면 배너 진행률 갱신
    ui.view = "today";
    g.KingApp.render();
    check("v28 오늘 배너 진행률 갱신", txt(byId("eaTodayBanner")).indexOf("진행 100%") >= 0, txt(byId("eaTodayBanner")));
    P.reset();
  }

  /* ---------- v29: 🏋️ 크루잉글리쉬 영어 PT 팩 ---------- */
  function v29Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var M = g.KING_CREW29;
    var P = g.KingCrew29;
    function setVal(id, val) {
      var n = byId(id);
      if (!n) return false;
      n.value = val;
      n.dispatch("input", { target: n });
      return true;
    }
    function typeIn(id, val) {
      if (!byId("crAnswerInput")) clickNode(byId("crInputMode"), "직접 입력 전환");
      return setVal(id, val);
    }
    function clickTokens(step) {
      var tokens = step.answer.split(/\s+/);
      tokens.forEach(function (tok) {
        var chips = byClass("cr-chip");
        var hit = null;
        for (var i = 0; i < chips.length; i++) {
          if (chips[i].getAttribute("data-chip") === tok) { hit = chips[i]; break; }
        }
        if (hit) hit.click();
      });
    }

    // --- 1) 패턴 16개 × 6단계 데이터 무결성 ---
    check("크루잉 패턴 16개", M.PATTERNS.length === 16 && M.PATTERNS.map(function (p) { return p.id; }).join(",").split(",").length === 16);
    var needPats = ["I'm sick of ~", "I'm cool with ~", "It turns out ~", "I ended up ~", "I feel like ~", "What if ~?"];
    check("필수 핵심 패턴 6종 포함", needPats.every(function (pt) { return M.PATTERNS.some(function (p) { return p.pattern === pt; }); }));
    var bad = 0, stepTotal = 0, chunkBad = 0;
    var patIds = {};
    M.PATTERNS.forEach(function (p) {
      if (!p.id || patIds[p.id] || !p.pattern || !p.base || !p.ko || !p.tip || !p.emotion || !M.emotionById(p.emotion)) bad += 1;
      patIds[p.id] = true;
      if (!p.steps || p.steps.length !== 6) bad += 1;
      if (p.pattern.indexOf(p.base) < 0) bad += 1;
      (p.steps || []).forEach(function (s, i) {
        stepTotal += 1;
        if (s.n !== i + 1 || !s.label || !s.answer || !s.ko || !s.chunks || !s.chunks.length) bad += 1;
        if (s.chunks.slice().sort().join(" ") !== s.answer.split(/\s+/).slice().sort().join(" ")) chunkBad += 1;
        if (s.answer.split(/\s+/).length > 1 && s.chunks.join(" ") === s.answer) chunkBad += 1;
        if (i === 5 && (!s.line || !s.lineKo || !s.scene)) bad += 1;
      });
    });
    check("16패턴 × 6단계 = 96단계 콘텐츠 완결", stepTotal === 96 && bad === 0, "steps=" + stepTotal + " bad=" + bad);
    check("단어 칩은 모두 섞여 있고 정답 단어를 빠짐없이 포함", chunkBad === 0, chunkBad);
    check("6단계 라벨 — 뼈대→대상→행동→시간·장소→이유·감정→실전 응답", M.STEP_DEFS.map(function (d) { return d.label; }).join(",") === "핵심 뼈대,대상·명사,행동(동명사·구),시간·장소,이유·감정,실전 상황 대화 응답");
    var progressionBad = 0;
    M.PATTERNS.forEach(function (p) {
      for (var i = 1; i < 6; i++) { if (p.steps[i].answer.length <= p.steps[i - 1].answer.length) progressionBad += 1; }
      var w0 = p.steps[0].answer.split(/\s+/).length, w4 = p.steps[4].answer.split(/\s+/).length, w5 = p.steps[5].answer.split(/\s+/).length;
      if (!(w0 < w4 && w5 >= w4)) progressionBad += 1;
    });
    check("한 단계씩 살이 붙는다 — 6단계까지 문장이 점점 길어짐", progressionBad === 0, progressionBad);

    // 감정·스몰톡 데이터
    check("감정 테마 6개 — 짜증·질림/괜찮음·동의/기대·설렘/당황·실수/안도/망설임", M.EMOTIONS.length === 6 && M.EMOTIONS.map(function (e) { return e.ko; }).join(",") === "짜증·질림,괜찮음·동의,기대·설렘,당황·실수,안도,망설임");
    check("감정 테마마다 핵심 표현 5개", M.EMOTIONS.every(function (e) { return e.phrases.length === 5 && e.phrases.every(function (ph) { return ph.en && ph.ko && ph.tip; }); }));
    var sitBad = 0;
    M.EMOTIONS.forEach(function (e) {
      var sits = M.themeSituations(e.id);
      if (sits.length !== 3) sitBad += 1;
      sits.forEach(function (s) {
        if (!s.situation || !s.scene || !s.npc || !s.npcKo || !s.pick || s.pick.options.length !== 3 || s.pick.answer !== 0 || !s.pick.why) sitBad += 1;
        if (!s.say || !s.say.model || !s.say.modelKo || !s.say.key || !s.say.hints || s.say.hints.length < 2) sitBad += 1;
        if (!s.follow || s.follow.options.length !== 3 || s.follow.answer !== 0 || !s.follow.why) sitBad += 1;
        if (!s.coach || !s.coach.strength || !s.coach.fix || !s.coach.tip) sitBad += 1;
      });
    });
    check("감정 PT 18상황(6테마×3) 데이터 완결", M.SITUATIONS.length === 18 && sitBad === 0, "bad=" + sitBad);
    check("스몰톡 세트 4개 × 3턴", M.SMALLTALK.length === 4 && M.SMALLTALK.every(function (s) { return s.turns.length === 3 && s.turns.every(function (t) { return t.npc && t.options.length === 3 && t.answer === 0 && t.why; }); }));

    // --- 2) 순수 로직 ---
    var st1 = M.patternById("sick-of").steps[0];
    check("checkStep — 대소문자·문장부호·아포스트로피 무시", M.checkStep(st1, "im sick of").ok === true && M.checkStep(st1, "I'm sick of!").ok === true);
    var cr1 = M.checkStep(M.patternById("sick-of").steps[4], "I'm sick of");
    check("checkStep — 단어가 모자르면 힌트", cr1.ok === false && cr1.hint.indexOf("단어가") >= 0, cr1.hint);
    var cr2 = M.checkStep(st1, "sick of I'm");
    check("checkStep — 순서가 틀리면 순서 힌트", cr2.ok === false && cr2.hint.indexOf("순서") >= 0, cr2.hint);
    check("stepHint — 첫 단어와 단어 수", M.stepHint(st1).indexOf("I'm") >= 0 && M.stepHint(st1).indexOf("3단어") >= 0);
    var themeA = M.emotionById("annoyed");
    var sitA = M.situationById("annoyed-1");
    var sayOk = M.evaluateSay(themeA, sitA, sitA.say.model, false);
    check("evaluateSay — 모범 문장 그대로면 100점·3체크", sayOk.score === 100 && sayOk.checks.every(function (c) { return c.ok; }));
    var sayMid = M.evaluateSay(themeA, sitA, "I want to go home", false);
    check("evaluateSay — 패턴 없이 말하면 교정 안내", sayMid.score < 100 && sayMid.fix.indexOf("I'm sick of ~") >= 0, sayMid.score + " / " + sayMid.fix);
    var saySpoke = M.evaluateSay(themeA, sitA, "", true);
    check("evaluateSay — 말했어요만으로도 통과", saySpoke.score === 100 && saySpoke.checks[0].label.indexOf("말로") >= 0);
    var emoOk = M.evaluateEmotion(themeA, sitA, { pickOk: true, pickTries: 1, sayResult: sayOk, followOk: true, followTries: 1 });
    check("evaluateEmotion — 첫 시도 만점이면 100점·3항목", emoOk.score === 100 && emoOk.items.length === 3 && emoOk.items.every(function (it) { return it.ok; }));
    var emoRetry = M.evaluateEmotion(themeA, sitA, { pickOk: true, pickTries: 2, sayResult: sayMid, followOk: true, followTries: 1 });
    check("evaluateEmotion — 재시도·부족한 말하기는 점수 반영", emoRetry.score < 100 && emoRetry.items[0].ok === false && emoRetry.items[1].ok === false);
    var stDef = M.smalltalkById("st-weekend");
    check("evaluateSmalltalk — 첫 시도 정답 집계", M.evaluateSmalltalk(stDef, [true, true, true]).score === 100 && M.evaluateSmalltalk(stDef, [true, false, true]).right === 2);
    var blankBad = 0;
    M.PATTERNS.forEach(function (p, i) {
      var b = M.buildBlank(p, i + 1);
      if (b.sentence.indexOf("________") < 0 || b.answer !== p.base || b.full.indexOf(p.base) < 0 || !b.ko) blankBad += 1;
    });
    check("빈칸 복습 테스트 — 16패턴 모두 빈칸 생성", blankBad === 0, blankBad);
    var tr = M.trackerFrom("2026-12-15", { "2026-12-15": 2, "2026-12-16": 1, "2026-12-18": 1, "2026-12-21": 2 }, "2026-12-21", 0);
    check("trackerFrom — 84칸·오늘 세트·출석일·게이지", tr.cells.length === 84 && tr.todaySets === 2 && tr.totalSets === 6 && tr.attendanceDays === 4 && tr.windowStamped === 4 && tr.dayIdx === 6 && tr.weekOfDay === 1 && tr.pct === Math.round(4 / 84 * 100), JSON.stringify({ t: tr.todaySets, d: tr.attendanceDays, p: tr.pct }));
    check("trackerFrom — 오늘 출석·셀 표시", tr.cells[6].isToday === true && tr.cells[6].isToday === true && tr.cells[0].stamped === true && tr.cells[2].stamped === false && tr.cells[7].isFuture === true && tr.streak === 1);
    var tr2 = M.trackerFrom("2026-12-19", { "2026-12-19": 1, "2026-12-20": 1, "2026-12-21": 3 }, "2026-12-21", 0);
    check("trackerFrom — 3일 연속 기록·최고 연속", tr2.streak === 3 && tr2.best === 3 && tr2.dayIdx === 2 && tr2.weekOfDay === 1);
    check("trackerFrom — 이전 최고 기록 유지", M.trackerFrom("2026-12-21", {}, "2026-12-21", 9).best === 9);
    var picked = M.pickTodayPatterns(M.PATTERNS, { "cool-with": { done: false, steps: { "1": { done: true } }, lastAt: "2026-12-21" }, "turns-out": { done: true, doneAt: "2026-12-21" } }, "2026-12-21");
    check("오늘의 패턴 10개 — 오늘 완주·진행 우선 후 일반 패턴으로 충족", picked.length === 10 && picked[0].id === "turns-out" && picked[1].id === "cool-with" && picked.indexOf(M.patternById("sick-of")) >= 0);

    // --- 3) 저장고 로직 ---
    store.resetAll(); P.reset();
    var t0 = store.crew29.tracker();
    check("초기 트래커 0세트·0%·목표 3세트", t0.todaySets === 0 && t0.totalSets === 0 && t0.streak === 0 && t0.pct === 0 && t0.goal === 3 && store.crew29.todayPatterns().length === 10);
    var p1p = M.patternById("sick-of");
    var recMid = null;
    for (var i = 0; i < 5; i++) recMid = store.crew29.stepRecord("sick-of", i + 1, { spoken: i === 0, tries: 1 });
    check("단계 기록 — 5단계까지는 완주 아직", recMid.done === false && recMid.patternDone === false && store.crew29.patternProgress("sick-of").done === 5 && store.crew29.patternProgress("sick-of").pct === 83 && store.crew29.tracker().todaySets === 0);
    check("단계 기록 — spoken·tries 저장", store.crew29.pattern("sick-of").steps["1"].spoken === true && store.crew29.pattern("sick-of").steps["2"].spoken === false && store.crew29.pattern("sick-of").steps["1"].tries === 1);
    var recLast = store.crew29.stepRecord("sick-of", 6, { spoken: true, tries: 1 });
    var trNow = store.crew29.tracker();
    check("6단계 완주 → 패턴 완료·1세트·출석 도장", recLast.patternDone === true && recLast.done === true && store.crew29.pattern("sick-of").done === true && trNow.todaySets === 1 && trNow.attendanceDays === 1 && trNow.windowStamped === 1 && trNow.pct === 1 && trNow.streak === 1 && store.crew29.stats().patterns === 1 && store.crew29.stats().sets === 1);
    check("세트 기록 — 히스토리·시작일", store.crew29.history(5)[0].kind === "pattern" && store.crew29.history(5)[0].id === "sick-of" && trNow.startDate === trNow.today && store.get().crew29.startDate === trNow.today);
    var recAgain = store.crew29.stepRecord("sick-of", 6, { spoken: true, tries: 1 });
    check("이미 완주한 패턴 재기록 — 새 세트 없음", recAgain.patternDone === false && recAgain.first === false && store.crew29.tracker().todaySets === 1);
    // 다른 패턴 완주 → 같은 날 2세트
    var p2 = M.patternById("cool-with");
    for (var j = 0; j < 6; j++) store.crew29.stepRecord("cool-with", j + 1, {});
    check("같은 날 두 번째 세트 · 출석일은 1일", store.crew29.tracker().todaySets === 2 && store.crew29.tracker().attendanceDays === 1 && store.crew29.stats().patterns === 2);
    // 어제·그제 세트를 더하면 연속 3일
    var today = M.PATTERNS[0].steps[0] && store.crew29.tracker().today;
    var dt = g.KingCore;
    store.get().crew29.sets[dt.addDays(today, -1)] = 1;
    store.get().crew29.sets[dt.addDays(today, -2)] = 1;
    store.save();
    check("연속 기록 — 오늘·어제·그제 3일", store.crew29.tracker().streak === 3 && store.crew29.tracker().best === 3, store.crew29.tracker().streak);
    delete store.get().crew29.sets[dt.addDays(today, -1)];
    delete store.get().crew29.sets[dt.addDays(today, -2)];
    store.get().crew29.streak.best = 3;
    store.save();
    // 감정 PT 완주
    var e1 = store.crew29.emotionRecord("annoyed", "annoyed-1", { score: 80 });
    var e2 = store.crew29.emotionRecord("annoyed", "annoyed-2", { score: 100 });
    var e3 = store.crew29.emotionRecord("annoyed", "annoyed-3", { score: 100 });
    var e4 = store.crew29.emotionRecord("annoyed", "annoyed-1", { score: 100 });
    check("감정 PT 3상황 완주 → 테마 완료·세트 1회", e1.themeDone === false && e2.themeDone === false && e3.themeDone === true && e3.firstThemeDone === true && e4.firstThemeDone === false && store.crew29.emotion("annoyed").doneAt === today && store.crew29.stats().emotion === 1 && store.crew29.tracker().todaySets === 3);
    var s1 = store.crew29.smalltalkRecord("st-weekend", 2, 3);
    var s2 = store.crew29.smalltalkRecord("st-weekend", 3, 3);
    check("스몰톡 기록 — 첫 완주만 세트·최고 정답 갱신", s1.first === true && s2.first === false && s2.best === 3 && store.crew29.smalltalk("st-weekend").done === true && store.crew29.smalltalk("st-weekend").tries === 2 && store.crew29.stats().smalltalk === 1 && store.crew29.tracker().todaySets === 4);
    var tp = store.crew29.todayPatterns();
    check("오늘의 패턴 10개 — 오늘 완주한 패턴이 맨 앞", tp.length === 10 && tp[0].id === "sick-of" && tp[1].id === "cool-with");
    var hist = store.crew29.history(10);
    check("최근 기록 — 스몰톡·감정 PT·패턴 순", hist.length >= 4 && hist[0].kind === "smalltalk" && hist[0].id === "st-weekend" && hist.some(function (h) { return h.kind === "emotion" && h.id === "annoyed"; }));

    // --- 깨진 저장값 정규화 ---
    var snap = g.localStorage.getItem(store.KEY);
    var rawState = JSON.parse(snap);
    rawState.crew29 = {
      startDate: "bad", sets: { "2026-01-02": "x", "2026-01-03": 2, "bad": 3 },
      patterns: { "sick-of": { steps: { "1": { done: 1, spoken: "yes", tries: -3 }, "9": { done: true } }, done: true, doneAt: "bad" }, bad: 5 },
      emotion: { annoyed: { done: { "annoyed-1": { score: 999, at: "bad" } } } },
      smalltalk: { "st-weekend": { best: 99, tries: -1, done: 1 } },
      streak: { count: -1, best: "x", last: 5 },
      history: [{ at: "bad", kind: "hack", id: 3 }, 5],
      stats: { sets: -2, patterns: "x" }
    };
    g.localStorage.setItem(store.KEY, JSON.stringify(rawState));
    store.load();
    var nc = store.get().crew29;
    check("깨진 crew29 정규화 — 세트·패턴·단계", nc.startDate === null && Object.keys(nc.sets).join(",") === "2026-01-03" && nc.sets["2026-01-03"] === 2 && Object.keys(nc.patterns).join(",") === "sick-of" && nc.patterns["sick-of"].steps["1"].done === true && nc.patterns["sick-of"].steps["1"].tries === 0 && nc.patterns["sick-of"].steps["9"] === undefined && nc.patterns["sick-of"].doneAt === null, JSON.stringify(nc.sets));
    check("깨진 crew29 정규화 — 감정·스몰톡·연속·히스토리·통계", nc.emotion.annoyed.done["annoyed-1"].score === 100 && nc.emotion.annoyed.done["annoyed-1"].at === null && nc.smalltalk["st-weekend"].best === 9 && nc.smalltalk["st-weekend"].tries === 0 && nc.smalltalk["st-weekend"].done === true && nc.streak.count === 0 && nc.streak.best === 0 && nc.streak.last === null && nc.history.length === 1 && nc.history[0].kind === "pattern" && nc.history[0].id === "3" && nc.stats.sets === 0 && nc.stats.patterns === 0);
    g.localStorage.setItem(store.KEY, snap);
    store.load();

    // --- 4) 화면 흐름 ---
    store.resetAll(); P.reset();
    ui.view = "today";
    g.KingApp.render();
    check("v29 오늘 화면 크루잉 배너", !!byId("crTodayBanner") && txt(byId("crTodayBanner")).indexOf("크루잉글리쉬 10분 영어 PT") >= 0 && txt(byId("crTodayBanner")).indexOf("오늘 0세트") >= 0 && txt(byId("crTodayBanner")).indexOf("84일 0%") >= 0, txt(byId("crTodayBanner")));
    check("v29 더 배우기 크루잉 타일", collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("크루잉글리쉬 영어 PT") >= 0; }).length === 1);

    clickNode(byId("crTodayBanner"), "크루잉 배너");
    check("크루잉 허브 열림", ui.view === "crew29" && P.debug().view === "hub" && !!byId("crHero") && !!byId("crTodayCard"));
    check("허브 — 패턴 16개·감정 테마 6개·스몰톡 4개", byClass("cr-pattern").length === 16 && byClass("cr-emo-card").length === 6 && byClass("cr-st-card").length === 4 && !!byId("crPattern-sick-of") && !!byId("crEmotion-annoyed") && !!byId("crSmalltalk-st-weekend"));
    check("허브 — 오늘의 패턴 카드·6단계 표시", txt(byId("crTodayPattern")) === "I'm sick of ~" && byClass("cr-dot").length === 6 && txt(byId("crTodayPct")).indexOf("0 / 6") >= 0 && txt(byId("crHeroSets")) === "오늘 0 / 3세트");

    // 드릴 1: sick-of — 1단계는 칩 조립, 2~6단계는 직접 입력
    clickNode(byId("crStartDrill"), "오늘의 드릴 시작");
    var d0 = P.debug();
    check("드릴 화면 — sick-of 1단계", d0.view === "drill" && d0.patternId === "sick-of" && d0.stepNo === 1 && txt(byId("crStepLabel")).indexOf("핵심 뼈대") >= 0 && byClass("cr-stepchip").length === 6 && byClass("cr-chip").length === 3);
    clickNode(byId("crListenNormal"), "보통 속도 듣기");
    clickNode(byId("crListenSlow"), "천천히 듣기");
    clickNode(byId("crHint"), "힌트");
    check("드릴 — 힌트 표시", txt(byId("crHintText")).indexOf("I'm") >= 0);
    var stp0 = M.patternById("sick-of").steps[0];
    clickNode(byClass("cr-chip")[0], "첫 단어 칩");
    check("드릴 — 단어 칩 클릭 → 슬롯 채움", byClass("cr-slot").length === 1 && byClass("cr-chip").length === 2);
    clickNode(byId("crSlot-0"), "슬롯 단어 빼기");
    check("드릴 — 슬롯 클릭 → 칩으로 되돌림", byClass("cr-slot").length === 0 && byClass("cr-chip").length === 3);
    clickTokens(stp0);
    check("드릴 — 칩 3개 조립 완성", byClass("cr-slot").length === 3 && P.debug().placedText === "I'm sick of");
    clickNode(byId("crCheck"), "확인(정답)");
    check("드릴 — 정답 피드백·문장·뜻", !!byId("crResult") && txt(byId("crResultSentence")) === "I'm sick of" && byId("crResult").className.indexOf("is-ok") >= 0 && !!byId("crShadow") && !!byId("crNextStep"));
    clickNode(byId("crShadow"), "따라 말하기 체크");
    check("드릴 — 따라 말하기 체크 저장", P.debug().shadow === true && byId("crShadow").getAttribute("aria-pressed") === "true");
    clickNode(byId("crNextStep"), "다음 단계");
    check("드릴 — 2단계로 이동·1단계 완료 저장(spoken)", P.debug().stepNo === 2 && store.crew29.pattern("sick-of").steps["1"].done === true && store.crew29.pattern("sick-of").steps["1"].spoken === true && byId("crStepChip-1").className.indexOf("is-done") >= 0);
    // 2단계 — 오답 후 정답
    var stp1 = M.patternById("sick-of").steps[1];
    clickNode(byId("crInputMode"), "직접 입력 전환");
    setVal("crAnswerInput", "I'm sick");
    clickNode(byId("crCheck"), "확인(오답)");
    check("드릴 — 오답 → 안내·다음 잠김", !!byId("crResultNo") && byId("crResultNo").className.indexOf("is-no") >= 0 && txt(byId("crResultMsg")).indexOf("단어가") >= 0 && !byId("crNextStep") && P.debug().result.ok === false, txt(byId("crResultMsg")));
    setVal("crAnswerInput", stp1.answer);
    clickNode(byId("crCheck"), "확인(정답)");
    check("드릴 — 직접 입력 정답·문장 표시", P.debug().result.ok === true && txt(byId("crResultSentence")) === stp1.answer && txt(byId("crResultKo")) === stp1.ko);
    clickNode(byId("crNextStep"), "3단계로");
    // 3~5단계 반복
    var stepOk = true;
    for (var k = 2; k <= 4; k++) {
      var sk = M.patternById("sick-of").steps[k];
      if (P.debug().stepNo !== k + 1) stepOk = false;
      if (!byId("crAnswerInput")) clickNode(byId("crInputMode"), "직접 입력");
      setVal("crAnswerInput", sk.answer);
      clickNode(byId("crCheck"), "확인");
      if (!P.debug().result.ok) stepOk = false;
      clickNode(byId("crNextStep"), "다음");
    }
    check("드릴 — 3~5단계 직접 입력으로 진행", stepOk && P.debug().stepNo === 6 && store.crew29.pattern("sick-of").steps["5"].done === true);
    // 6단계 실전 대화 응답
    var stp5 = M.patternById("sick-of").steps[5];
    check("6단계 — 실전 상황 대화 말풍선", !!byId("crDialogue") && txt(byId("crDlgLine")) === stp5.line && txt(byId("crDlgScene")).indexOf(stp5.scene) >= 0 && !!byId("crDlgListen"));
    if (!byId("crAnswerInput")) clickNode(byId("crInputMode"), "직접 입력");
    setVal("crAnswerInput", stp5.answer);
    clickNode(byId("crCheck"), "확인");
    clickNode(byId("crShadow"), "따라 말하기");
    clickNode(byId("crNextStep"), "6단계 완주");
    var dDone = P.debug();
    check("6단계 완주 → 완주 화면·1세트·출석 도장", dDone.done && dDone.done.first === true && dDone.done.complete === true && !!byId("crDone") && txt(byId("crDoneTitle")).indexOf("6단계 완주") >= 0 && txt(byId("crDoneSets")) === "1" && txt(byId("crDoneStreak")) === "1일" && txt(byId("crDoneStamp")).indexOf("출석 도장") >= 0);
    check("6단계 완주 — 저장고 반영", store.crew29.pattern("sick-of").done === true && store.crew29.tracker().todaySets === 1 && store.crew29.tracker().streak === 1 && store.crew29.stats().patterns === 1 && store.crew29.history(1)[0].kind === "pattern");
    clickNode(byId("crNextPattern"), "다음 패턴");
    check("다음 패턴 — cool-with 1단계", P.debug().patternId === "cool-with" && P.debug().stepNo === 1);
    // 단계 건너뛰기 → 6단계만 완료하면 미완주 안내
    clickNode(byId("crStepChip-2"), "2단계부터");
    check("드릴 — 단계 칩으로 이동", P.debug().stepNo === 2);
    clickNode(byId("crStepChip-6"), "6단계로");
    var cw5 = M.patternById("cool-with").steps[5];
    if (!byId("crAnswerInput")) clickNode(byId("crInputMode"), "직접 입력");
    setVal("crAnswerInput", cw5.answer);
    clickNode(byId("crCheck"), "확인");
    clickNode(byId("crNextStep"), "6단계 완료");
    check("6단계만 완료 — 아직 미완주 안내·세트 없음", P.debug().done && P.debug().done.complete === false && txt(byId("crDoneSub")).indexOf("남은 단계가 5개") >= 0 && store.crew29.tracker().todaySets === 1 && !!byId("crDoneNextIncomplete"));
    clickNode(byId("crDoneNextIncomplete"), "남은 단계 이어서");
    check("남은 단계 이어서 — 1단계(미완료)로 이동", P.debug().patternId === "cool-with" && P.debug().stepNo === 1);
    clickNode(byId("crDrillBack"), "드릴에서 홈트북으로");
    check("드릴 → 허브 복귀·진행 표시", P.debug().view === "hub" && txt(byId("crTodayPct")).indexOf("1 / 6") >= 0 && txt(byId("crPattern-sick-of")).indexOf("완주") >= 0);

    // --- 감정 표현 & 스몰톡 PT ---
    clickNode(byId("crEmotion-annoyed"), "짜증·질림 테마");
    check("감정 PT 테마 화면", P.debug().view === "emotion" && txt(byId("crEmoTitle")) === "짜증·질림" && byClass("cr-phrase").length === 5 && byClass("cr-sit").length === 3 && !!byId("crEmoStart"));
    clickNode(byId("crSit-annoyed-1"), "상황 1 시작");
    check("감정 PT 상황 화면 — 상황·원어민 첫 마디", P.debug().view === "emotionRun" && P.debug().emo.sitId === "annoyed-1" && txt(byId("crSitName")) === "야근이 계속될 때" && txt(byId("crEmoNpc")) === sitA.npc && !!byId("crNpcListen") && !!byId("crNpcSlow"));
    clickNode(byId("crPick-1"), "패턴 오답");
    check("감정 PT — 오답이면 다시 고르기 안내", byId("crPickFb").className.indexOf("is-no") >= 0 && P.debug().emo.pickDone === false && P.debug().emo.pickWrongIdx.join(",") === "1" && txt(byId("crPickFb")).indexOf(sitA.pick.why) >= 0);
    clickNode(byId("crPick-0"), "패턴 정답");
    check("감정 PT — 정답 표시·다음 버튼", byId("crPickFb").className.indexOf("is-ok") >= 0 && P.debug().emo.pickDone === true && P.debug().emo.pickFirst === false && !!byId("crPickNext"));
    clickNode(byId("crPickNext"), "말하기로");
    check("감정 PT — 내 문장으로 말하기 화면", P.debug().emo.step === 1 && byClass("cr-hintchip").length === 2 && !!byId("crSayInput") && !!byId("crSaid"));
    clickNode(byId("crSayCheck"), "빈 말하기 확인");
    check("감정 PT — 빈 입력이면 안내만", !!byId("crSayMsg") && P.debug().emo.saidResult === null);
    setVal("crSayInput", sitA.say.model);
    clickNode(byId("crSayCheck"), "내 문장 확인");
    check("감정 PT — 말하기 100점·체크 3개·모범 문장", txt(byId("crSayScore")) === "말하기 점수 100점" && byClass("cr-say-check").length === 3 && byClass("cr-say-check").filter(function (n) { return n.className.indexOf("is-ok") >= 0; }).length === 3 && txt(byId("crModelEn")) === sitA.say.model && !!byId("crModelListen") && !!byId("crModelSlow"));
    clickNode(byId("crSayShadow"), "따라 말하기");
    clickNode(byId("crSayNext"), "스몰톡 이어가기로");
    check("감정 PT — 스몰톡 이어가기 화면", P.debug().emo.step === 2 && txt(byId("crFollowNpc")) === sitA.follow.npc && !!byId("crFollowListen"));
    clickNode(byId("crFollow-1"), "이어가기 오답");
    check("감정 PT — 이어가기 오답 안내", byId("crFollowFb").className.indexOf("is-no") >= 0 && P.debug().emo.followDone === false);
    clickNode(byId("crFollow-0"), "이어가기 정답");
    clickNode(byId("crFollowNext"), "PT 코칭 피드백");
    var coach = P.debug().emo; 
    check("감정 PT — PT 코칭 피드백 카드", P.debug().emo.step === 3 && !!byId("crCoachCard") && byClass("cr-coach-item").length === 3 && txt(byId("crCoachScore")).indexOf("PT 점수") >= 0 && txt(byId("crCoachStrength")).length > 8 && txt(byId("crCoachFix")).length > 8 && txt(byId("crCoachTip")).length > 8, txt(byId("crCoachScore")));
    check("감정 PT — 1상황 완료 저장(아직 테마 미완주)", store.crew29.emotion("annoyed").done["annoyed-1"].score === 33 && P.debug().tracker.todaySets === 1 && !!byId("crEmoNextSit"));
    clickNode(byId("crEmoNextSit"), "다음 상황");
    check("감정 PT — 상황 2로 이동", P.debug().emo.sitIdx === 1 && P.debug().emo.sitId === "annoyed-2" && P.debug().emo.step === 0 && txt(byId("crSitName")) === "매일 아침 지각할 때");
    var sit2 = M.situationById("annoyed-2");
    clickNode(byId("crPick-0"), "상황2 패턴 정답");
    clickNode(byId("crPickNext"), "말하기로");
    setVal("crSayInput", sit2.say.model);
    clickNode(byId("crSayCheck"), "확인");
    clickNode(byId("crSayNext"), "이어가기로");
    clickNode(byId("crFollow-0"), "이어가기 정답");
    clickNode(byId("crFollowNext"), "코칭");
    check("감정 PT — 첫 시도 만점 100점", P.debug().emo.coach.score === 100 && txt(byId("crCoachScore")) === "PT 점수 100점" && P.debug().emo.themeDone === false);
    clickNode(byId("crEmoNextSit"), "상황 3으로");
    var sit3 = M.situationById("annoyed-3");
    check("감정 PT — 상황 3 진입", P.debug().emo.sitId === "annoyed-3");
    clickNode(byId("crPick-0"), "상황3 패턴 정답");
    clickNode(byId("crPickNext"), "말하기로");
    clickNode(byId("crSaid"), "말했어요(말로만)");
    check("감정 PT — 🎤 말했어요만으로 말하기 통과", P.debug().emo.spoke === true && P.debug().emo.saidResult.score === 100 && byId("crSaid").getAttribute("aria-pressed") === "true");
    clickNode(byId("crSayNext"), "이어가기로");
    clickNode(byId("crFollow-0"), "이어가기 정답");
    clickNode(byId("crFollowNext"), "코칭");
    check("감정 PT — 3상황 완주·테마 완료·세트 1회·출석 도장", P.debug().emo.themeDone === true && P.debug().emo.firstThemeDone === true && !!byId("crEmoThemeDone") && txt(byId("crEmoDoneTitle")).indexOf("3 / 3 상황 완주") >= 0 && txt(byId("crEmoDoneNote")).indexOf("출석 도장") >= 0 && store.crew29.tracker().todaySets === 2 && store.crew29.stats().emotion === 1);
    clickNode(byId("crEmoToTracker"), "트래커로");

    // --- 12주 트래커 ---
    var td = P.debug();
    check("트래커 화면 — 12주 84칸 도장판", td.view === "tracker" && byClass("cr-week").length === 12 && byClass("cr-cell").length === 84 && byId("crCell-1").className.indexOf("is-stamped") >= 0 && byId("crCell-1").className.indexOf("is-today") >= 0 && txt(byId("crCell-1")) === "✓" && byId("crCell-2").className.indexOf("is-future") >= 0, byClass("cr-cell").length);
    check("트래커 — 성장 게이지·세트·연속·주차", txt(byId("crGrowthPct")) === "1%" && txt(byId("crStatToday")) === "2 / 3세트" && txt(byId("crStatDays")) === "1일" && txt(byId("crStatStreak")) === "1일" && txt(byId("crStatBest")) === "1일" && txt(byId("crStatWeek")) === "1주차" && txt(byId("crStatPatterns")) === "1 / 16" && byClass("cr-hist-row").length === 2, txt(byId("crStatToday")) + " / " + txt(byId("crGrowthPct")));
    check("트래커 — 최근 세트 기록에 감정 PT·패턴 세트", txt(byId("crHist")).indexOf("감정 PT") >= 0 && txt(byId("crHist")).indexOf("I'm sick of ~") >= 0);
    clickNode(byId("crTrackerBack"), "트래커에서 홈트북으로");
    check("트래커 → 허브 복귀", P.debug().view === "hub" && txt(byId("crHeroSets")) === "오늘 2 / 3세트");

    // --- 일상 스몰톡 ---
    clickNode(byId("crSmalltalk-st-weekend"), "주말 근황 스몰톡");
    check("스몰톡 화면 — 대화 1 / 3", P.debug().view === "smalltalk" && txt(byId("crStPct")) === "대화 1 / 3" && txt(byId("crStNpc")) === "Any plans for the weekend?" && !!byId("crStListen"));
    clickNode(byId("crSt-1"), "스몰톡 오답");
    check("스몰톡 — 오답 안내·다시 고르기", byId("crStFb").className.indexOf("is-no") >= 0 && P.debug().st.turnIdx === 0);
    clickNode(byId("crSt-0"), "스몰톡 정답");
    check("스몰톡 — 정답 안내·이유", byId("crStFb").className.indexOf("is-ok") >= 0 && txt(byId("crStFb")).indexOf("Nothing much") >= 0 && !!byId("crStNext"));
    clickNode(byId("crStNext"), "다음 대화");
    check("스몰톡 — 대화 2로", P.debug().st.turnIdx === 1 && txt(byId("crStPct")) === "대화 2 / 3");
    clickNode(byId("crSt-0"), "턴2 정답");
    clickNode(byId("crStNext"), "다음");
    clickNode(byId("crSt-0"), "턴3 정답");
    clickNode(byId("crStNext"), "스몰톡 완주");
    check("스몰톡 완주 — 첫 시도 정답 2 / 3·코칭", !!byId("crStDone") && txt(byId("crStScore")).indexOf("첫 시도 정답 2 / 3") >= 0 && byClass("cr-st-tip").length === 3 && store.crew29.stats().smalltalk === 1 && store.crew29.tracker().todaySets === 3 && store.crew29.history(1)[0].kind === "smalltalk", txt(byId("crStScore")));
    clickNode(byId("crStToHub"), "스몰톡에서 홈트북으로");
    check("스몰톡 → 허브 복귀", P.debug().view === "hub");

    // --- A4 영어 홈트북 인쇄 ---
    clickNode(byId("crHubPrint"), "A4 홈트북 열기");
    check("A4 홈트북 인쇄 뷰", ui.view === "crew29Print" && g.document.body.getAttribute("data-screen") === "crew29Print" && !!byId("crPaper1") && !!byId("crPaper2") && !!byId("crPrintDo") && !!byId("crPrintBack"));
    check("A4 1장 — 오늘의 패턴 10개·단계별 예문 60줄", byClass("cr-paper-pat").length === 10 && byClass("cr-pstep").length === 60 && txt(byId("crPaperPatterns")).indexOf("I'm sick of ~") >= 0 && txt(byId("crPaperMeta")).indexOf("오늘 3세트") >= 0 && txt(byId("crPaperMeta")).indexOf("연속 1일") >= 0, byClass("cr-pstep").length);
    check("A4 2장 — 빈칸 복습 테스트 10문항·정답 10개", byClass("cr-blank").length === 10 && byClass("cr-key-item").length === 10 && txt(byId("crBlankList")).indexOf("________") >= 0 && txt(byId("crBlankKey")).indexOf("I'm sick of") >= 0);
    clickNode(byId("crPrintBack"), "홈트북으로 복귀");
    check("인쇄 뷰 → 홈트북 복귀", ui.view === "crew29" && P.debug().view === "hub");

    // 오늘 화면 배너 갱신
    ui.view = "today";
    g.KingApp.render();
    check("v29 오늘 배너 갱신 — 오늘 3세트·연속 1일", txt(byId("crTodayBanner")).indexOf("오늘 3세트") >= 0 && txt(byId("crTodayBanner")).indexOf("연속 1일") >= 0 && txt(byId("crTodayBanner")).indexOf("84일 1%") >= 0, txt(byId("crTodayBanner")));
    P.reset();
    store.resetAll();
    check("v29 초기화 후 트래커 0으로", store.crew29.tracker().todaySets === 0 && store.crew29.tracker().pct === 0 && P.debug().view === "hub");
  }


  /* ---------- v31 💌 Steady365 데일리 드롭 ---------- */
  function v31Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var M = g.KING_STEADY31;
    var P = g.KingSteady31;
    var dt = g.KingCore;
    function setVal(id, val) {
      var n = byId(id);
      if (!n) return false;
      n.value = val;
      n.dispatch("input", { target: n });
      return true;
    }

    // --- 1) 데이터 ---
    check("v31 트랙 4개 · 28일 × 핵심 표현 3개", M.TRACKS.length === 4 && M.TRACK_IDS.join(",") === "en,ja,zh,es" && M.TRACK_IDS.every(function (t) { return M.dropsFor(t).length === 28 && M.dropsFor(t).every(function (d) { return d.expressions.length === 3 && d.title && d.summary && d.expressions.every(function (e) { return e.text && e.reading && e.ko && e.example && e.exampleKo; }); }); }));
    var allTextOK = M.TRACK_IDS.every(function (t) {
      var seen = {}, dup = 0, bad = 0;
      M.dropsFor(t).forEach(function (d) { d.expressions.forEach(function (e) { if (seen[e.text]) dup += 1; seen[e.text] = 1; if (!M.buildBlank(e.example, e.text)) bad += 1; }); });
      return dup === 0 && bad === 0;
    });
    check("v31 표현 중복 0 · 빈칸 100% 생성", allTextOK);
    var qAllOK = M.TRACK_IDS.every(function (t) {
      return [1, 2, 3, 4].every(function (w) {
        var qs = M.quizForWeek(t, w);
        return qs.length === 5 && qs.every(function (q, i) { return q.no === i + 1 && q.options.length === 4 && q.options.indexOf(q.answerText) === q.answer && q.explain && q.day >= (w - 1) * 7 + 1 && q.day <= w * 7; });
      });
    });
    check("v31 주말 복습 — 4트랙×4주 × 5문항 · 4지선다 정답", qAllOK);
    var dayQs = M.quizForDay("en", 1);
    check("v31 오늘의 드롭 — 3문항 빈칸 테스트", dayQs.length === 3 && dayQs[0].type === "blank" && dayQs[0].prompt.indexOf("_____") >= 0 && dayQs[0].options.length === 4);
    var gr = M.gradeQuiz(M.quizForWeek("en", 1), { 1: 0, 2: 1, 3: 2, 4: 3, 5: 0 });
    var expG = M.quizForWeek("en", 1).reduce(function (n, q) { return n + (q.answer === { 1: 0, 2: 1, 3: 2, 4: 3, 5: 0 }[q.no] ? 1 : 0); }, 0);
    check("v31 채점 — 점수·백분율·오답 확인", gr.score === expG && gr.total === 5 && gr.results.length === 5 && gr.results.every(function (r, i) { return r.no === i + 1 && typeof r.explain === "string" && r.explain.length > 5; }), gr.score);

    // --- 2) 트래커 순수 계산 ---
    var today = dt.dateKey();
    var start3 = dt.addDays(today, -2);
    var tr0 = M.trackerFrom({ startDate: start3, done: {}, sentences: {}, shadow: {}, reviews: {} }, "en", today, 0);
    check("v31 trackerFrom — Day 3 · 도장 28칸 · 오늘/미래 구분", tr0.dayIdx === 3 && tr0.weekOfDay === 1 && tr0.cells.length === 28 && tr0.cells[2].isToday === true && tr0.cells[0].unlocked === true && tr0.cells[3].isFuture === true && tr0.cells[3].unlocked === false && tr0.doneCount === 0 && tr0.pct === 0);
    var tr1 = M.trackerFrom({ startDate: start3, done: { "1": { at: dt.addDays(today, -2), xp: 10 }, "2": { at: dt.addDays(today, -1), xp: 10 } }, sentences: { "1": { text: "hi", at: today } }, shadow: {}, reviews: { "1": { tries: 1, best: 4, total: 5, last: today } } }, "en", today, 0);
    check("v31 trackerFrom — 출석 2일·연속 3일·달성률 9%·복습 1/4", tr1.doneCount === 2 && tr1.streak === 3 && tr1.best === 3 && tr1.sentenceCount === 1 && tr1.reviewSubmitted === 1 && tr1.pct === Math.round(3 / 32 * 100) && tr1.todayDone === false, JSON.stringify({ s: tr1.streak, p: tr1.pct }));
    check("v31 streakFrom — 어제까지 연속 유지", M.streakFrom({ "2026-12-20": true, "2026-12-21": true }, "2026-12-22").streak === 2);

    // --- 3) 저장고 ---
    store.resetAll(); P.reset();
    var s0 = store.steady31.stats();
    check("v31 초기 상태 — 영어·Day 1·완료 0·달성 0%", store.steady31.track() === "en" && s0.dayIdx === 1 && s0.doneCount === 0 && s0.pct === 0 && s0.streak === 0 && s0.reviewSubmitted === 0);
    store.steady31.setTrack("ja");
    check("v31 트랙 전환 저장", store.steady31.track() === "ja" && store.steady31.state().startDate === null);
    store.steady31.setTrack("en");
    store.steady31.sentence("en", 1, "I'm a big fan of morning walks.");
    var sh1 = store.steady31.shadow("en", 1, 0);
    var sh2 = store.steady31.shadow("en", 1, 1);
    var sh3 = store.steady31.shadow("en", 1, 2);
    check("v31 내 문장 저장 · 따라 말하기 토글", store.steady31.state("en").sentences["1"].text === "I'm a big fan of morning walks." && sh1[0] === true && sh2[1] === true && sh3[2] === true && store.steady31.state("en").shadow["1"].join(",") === "true,true,true");
    var c1 = store.steady31.complete("en", 1);
    check("v31 완료 도장 — 첫 완료 +10XP·연속 1일·달성 3%", c1.first === true && c1.xp === 10 && c1.doneCount === 1 && c1.streak === 1 && c1.pct === Math.round(1 / 32 * 100) && store.steady31.state("en").done["1"].at === today && store.steady31.state("en").startDate === today);
    var c2 = store.steady31.complete("en", 1);
    check("v31 같은 드롭 재완료 — XP 없음", c2.first === false && c2.xp === 0 && c2.doneCount === 1);
    var rv1 = store.steady31.saveReview("en", 1, { score: 4, total: 5 });
    var rv2 = store.steady31.saveReview("en", 1, { score: 3, total: 5 });
    check("v31 복습 저장 — 최고점 유지·응시 횟수", rv1.first === true && rv1.best === 4 && rv2.first === false && rv2.best === 4 && rv2.tries === 2 && rv2.reviewSubmitted === 1 && rv2.pct === Math.round(2 / 32 * 100));
    store.steady31.setStart("en", start3);
    check("v31 시작일 조정 — Day 3으로", store.steady31.tracker("en").dayIdx === 3 && store.steady31.tracker("en").cells[2].isToday === true);
    store.steady31.setStart("en", today);

    // 깨진 저장값 정규화
    var snap31 = g.localStorage.getItem(store.KEY);
    var raw31 = JSON.parse(snap31);
    raw31.steady31 = {
      track: "bad",
      tracks: {
        en: {
          startDate: "bad",
          done: { "1": { at: "bad", xp: "x" }, "29": { at: today }, "bad": { at: today } },
          sentences: { "1": { text: "  hello  ", at: "bad" }, "99": { text: "x" }, "2": { text: "   " } },
          shadow: { "1": [1, 0, "yes"], "2": "x" },
          reviews: { "1": { tries: -2, best: 99, total: 99, last: "bad" }, "9": { tries: 1 } },
          history: [{ at: "bad", kind: "hack", id: 3, xp: -5 }, 5]
        },
        ja: 5
      }
    };
    g.localStorage.setItem(store.KEY, JSON.stringify(raw31));
    store.load();
    var ns = store.get().steady31;
    var ne = ns.tracks.en;
    check("v31 깨진 상태 정규화 — 트랙·완료·문장·그림자·복습·이력", ns.track === "en" && ne.startDate === null && Object.keys(ne.done).join(",") === "1" && ne.done["1"].at === null && ne.done["1"].xp === 10 && ne.sentences["1"].text === "  hello  " && ne.sentences["1"].at === null && ne.sentences["99"] === undefined && ne.sentences["2"] === undefined && ne.shadow["1"].join(",") === "true,false,true" && ne.shadow["2"] === undefined && ne.reviews["1"].tries === 0 && ne.reviews["1"].best === 5 && ne.reviews["1"].total === 10 && ne.reviews["1"].last === null && ne.reviews["9"] === undefined && ne.history.length === 1 && ne.history[0].kind === "drop" && ne.history[0].id === "3" && ne.history[0].xp === 0 && ns.tracks.ja.startDate === null, JSON.stringify(ne.done));
    g.localStorage.setItem(store.KEY, snap31);
    store.load();

    // --- 4) 화면 흐름 ---
    store.resetAll(); P.reset();
    ui.view = "today";
    g.KingApp.render();
    var bn31 = byId("stTodayBanner");
    check("v31 오늘 화면 💌 배너", !!bn31 && txt(bn31).indexOf("오늘의 10분 데일리 드롭") >= 0 && txt(bn31).indexOf("오늘 Day 1") >= 0 && txt(bn31).indexOf("완료 0/28") >= 0, txt(bn31));
    check("v31 더 배우기 Steady365 타일", collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("Steady365 데일리 드롭") >= 0; }).length === 1);

    clickNode(byId("stTodayBanner"), "Steady365 배너");
    check("v31 허브 열림 — 히어로·오늘의 드롭·트랙 4개·피드 28일", ui.view === "steady31" && P.debug().view === "hub" && !!byId("stHero") && !!byId("stTodayCard") && byClass("st-track").length === 4 && byClass("st-feed-card").length === 28 && txt(byId("stTodayTitle")).length > 4 && byClass("st-today-exp").length === 3);
    check("v31 허브 — 기본 영어 트랙·오늘 Day 1", P.debug().track === "en" && byId("stTrack-en").className.indexOf("is-active") >= 0 && txt(byId("stHeroDay")) === "오늘 Day 1" && txt(byId("stHeroDone")) === "완료 0 / 28");

    // 트랙 필터
    var trackTitles = { ja: "일드", zh: "일상", es: "인사" };
    clickNode(byId("stTrack-ja"), "일본어 트랙");
    check("v31 트랙 필터 — 일본어", P.debug().track === "ja" && store.steady31.track() === "ja" && byId("stTrack-ja").className.indexOf("is-active") >= 0 && txt(byId("stTodayTitle")).indexOf("일드") >= 0 && txt(byId("stFeed-1")).indexOf("일드") >= 0);
    clickNode(byId("stTrack-zh"), "중국어 트랙");
    check("v31 트랙 필터 — 중국어", P.debug().track === "zh" && txt(byId("stTodayTitle")).indexOf("일상") >= 0 && txt(byId("stFeed-1")).indexOf("일상 ①") >= 0);
    clickNode(byId("stTrack-es"), "스페인어 트랙");
    check("v31 트랙 필터 — 스페인어", P.debug().track === "es" && txt(byId("stTodayTitle")).indexOf("인사") >= 0 && txt(byId("stFeed-1")).indexOf("인사 ①") >= 0);
    clickNode(byId("stTrack-en"), "영어 트랙 복귀");
    check("v31 트랙 필터 — 영어 복귀", P.debug().track === "en" && txt(byId("stFeed-1")).indexOf("뉴스 헤드라인") >= 0);

    // 오늘의 드롭 열기
    clickNode(byId("stStartToday"), "오늘의 드롭 열기");
    check("v31 드롭 상세 — 표현 3개·발음·뜻·예문", P.debug().view === "drop" && P.debug().day === 1 && byClass("st-exp").length === 3 && txt(byId("stExpText-0")) === "ahead of" && txt(byId("stExpReading-0")) === "어헤드 어브" && txt(byId("stExpKo-0")) === "~를 앞두고" && txt(byId("stExpEx-0")).indexOf("ahead of") >= 0 && !!byId("stListen-0") && !!byId("stRateSlow") && !!byId("stRateNormal"));
    clickNode(byId("stRateSlow"), "천천히 토글");
    check("v31 TTS 속도 토글 — 천천히", P.debug().rate === "slow" && byId("stRateSlow").className.indexOf("is-on") >= 0);
    clickNode(byId("stRateNormal"), "보통 토글");
    check("v31 TTS 속도 토글 — 보통", P.debug().rate === "normal" && byId("stRateNormal").className.indexOf("is-on") >= 0);

    // 완료 전 빈 상태 → 안내
    clickNode(byId("stComplete"), "빈 완료 시도");
    check("v31 따라 말하기·내 문장 없이 완료 → 안내만", !!byId("stDoneMsg") && store.steady31.state("en").done["1"] === undefined);

    // 따라 말하기 3개 + 내 문장 저장 + 완료
    clickNode(byId("stShadow-0"), "따라 말하기 1");
    clickNode(byId("stShadow-1"), "따라 말하기 2");
    clickNode(byId("stShadow-2"), "따라 말하기 3");
    check("v31 따라 말하기 3개 체크", store.steady31.state("en").shadow["1"].join(",") === "true,true,true" && byId("stShadow-2").getAttribute("aria-pressed") === "true");
    setVal("stSentenceInput", "Ahead of the meeting, I checked my notes.");
    clickNode(byId("stSentenceSave"), "내 문장 저장");
    check("v31 내 문장 저장 — 저장 문구", store.steady31.state("en").sentences["1"].text === "Ahead of the meeting, I checked my notes." && txt(byId("stSentenceSaved")).indexOf("Ahead of the meeting") >= 0);
    var xpBefore = store.get().xp;
    clickNode(byId("stComplete"), "완료 체크");
    check("v31 완료 도장 — +10XP·연속 1일·완료 1/28", !!byId("stDoneStamp") && txt(byId("stDoneStamp")).indexOf("완료 도장") >= 0 && txt(byId("stDoneNote")).indexOf("연속 1일") >= 0 && txt(byId("stDoneNote")).indexOf("완료 1 / 28일") >= 0 && store.get().xp === xpBefore + 10 && store.steady31.state("en").done["1"].at === today);
    clickNode(byId("stDoneFeed"), "드롭 피드로");
    check("v31 피드 갱신 — Day 1 완료 도장", P.debug().view === "hub" && byId("stFeed-1").className.indexOf("is-done") >= 0 && txt(byId("stFeed-1")).indexOf("✓ 완료") >= 0 && txt(byId("stTodayMeta")).indexOf("오늘 완료 ✓") >= 0 && txt(byId("stHeroDone")) === "완료 1 / 28");
    ui.view = "today";
    g.KingApp.render();
    check("v31 오늘 배너 갱신 — 완료 1/28·연속 1일", txt(byId("stTodayBanner")).indexOf("완료 1/28") >= 0 && txt(byId("stTodayBanner")).indexOf("연속 1일") >= 0, txt(byId("stTodayBanner")));

    // 이전 드롭 소급 열람 — 시작일을 3일 전으로
    store.steady31.setStart("en", start3);
    g.KingApp.openSteady31();
    check("v31 시작 3일 전 — Day 3·이전 드롭 열람 가능·미래 잠김", P.debug().tracker.dayIdx === 3 && byId("stFeed-2").disabled !== true && byId("stFeed-4").className.indexOf("is-locked") >= 0 && txt(byId("stFeed-4")).indexOf("🔒 D-1") >= 0 && txt(byId("stHeroDay")) === "오늘 Day 3");
    clickNode(byId("stFeed-2"), "이전 드롭 Day 2");
    check("v31 이전 드롭 소급 열람 — Day 2", P.debug().view === "drop" && P.debug().day === 2 && txt(byId("stDropTitle")).indexOf("경제 뉴스") >= 0 && txt(byId("stExpText-0")) === "keep pace with");
    // 앞 드롭(오늘 Day 3) 열기 → 완료
    P.openDrop(3);
    clickNode(byId("stShadow-0"), "Day 3 따라 말하기 1");
    clickNode(byId("stShadow-1"), "Day 3 따라 말하기 2");
    clickNode(byId("stShadow-2"), "Day 3 따라 말하기 3");
    clickNode(byId("stComplete"), "Day 3 완료");
    check("v31 오늘(Day 3) 드롭 완료 — 도장 2일", store.steady31.state("en").done["3"] && store.steady31.tracker("en").doneCount === 2 && txt(byId("stDoneNote")).indexOf("연속 1일") >= 0 && txt(byId("stDoneNote")).indexOf("완료 2 / 28일") >= 0, txt(byId("stDoneNote")));

    // 주말 복습 과제
    P.openReview(1);
    var q1 = M.quizForWeek("en", 1);
    check("v31 주말 복습 화면 — 4주 탭·5문항·4지선다", P.debug().view === "review" && byClass("st-revweek").length === 4 && byClass("st-q").length === 5 && byClass("st-opt").length === 20 && txt(byId("stQPrompt-1")) === q1[0].prompt);
    clickNode(byId("stRevSubmit"), "빈 제출");
    check("v31 복습 빈 제출 → 안내", !!byId("stRevMsg") && txt(byId("stRevMsg")).indexOf("5문항") >= 0 && P.debug().result === null);
    for (var qi = 0; qi < q1.length; qi++) clickNode(byId("stOpt-" + (qi + 1) + "-" + q1[qi].answer), "정답 " + (qi + 1));
    check("v31 복습 선택 표시", byClass("st-opt").filter(function (n) { return n.className.indexOf("is-picked") >= 0; }).length === 5);
    clickNode(byId("stRevSubmit"), "복습 제출");
    check("v31 복습 채점 — 5/5·100%·제출 저장", !!byId("stRevResult") && txt(byId("stRevScore")) === "5 / 5" && txt(byId("stRevPct")) === "100%" && byClass("st-qfb").length === 5 && byClass("st-qfb").filter(function (n) { return n.className.indexOf("is-ok") >= 0; }).length === 5 && store.steady31.tracker("en").reviewSubmitted === 1 && store.steady31.state("en").reviews["1"].best === 5 && store.steady31.state("en").reviews["1"].tries === 1);
    // 다시 풀기 — 한 문제 일부러 틀리기
    clickNode(byId("stRevRetry"), "다시 풀기");
    check("v31 다시 풀기 — 선택 초기화", P.debug().result === null && byClass("st-opt").filter(function (n) { return n.className.indexOf("is-picked") >= 0; }).length === 0 && !byId("stRevResult"));
    var wrongIdx = (q1[0].answer + 1) % 4;
    clickNode(byId("stOpt-1-" + wrongIdx), "1번 오답");
    for (var qj = 1; qj < q1.length; qj++) clickNode(byId("stOpt-" + (qj + 1) + "-" + q1[qj].answer), "정답 " + (qj + 1));
    clickNode(byId("stRevSubmit"), "재제출");
    check("v31 복습 오답 즉시 확인 — 4/5·정답 표시·해설", txt(byId("stRevScore")) === "4 / 5" && byId("stQFb-1").className.indexOf("is-no") >= 0 && txt(byId("stQFb-1")).indexOf(q1[0].answerText) >= 0 && txt(byId("stQFb-1")).indexOf("Day") >= 0 && byId("stOpt-1-" + wrongIdx).className.indexOf("is-wrong") >= 0 && byId("stOpt-1-" + q1[0].answer).className.indexOf("is-right") >= 0 && store.steady31.state("en").reviews["1"].best === 5 && store.steady31.state("en").reviews["1"].tries === 2);
    clickNode(byId("stRevWeek-2"), "2주차 탭");
    check("v31 복습 2주차 전환", P.debug().reviewWeek === 2 && txt(byId("stRevTitle")).indexOf("2주차") >= 0 && txt(byId("stQPrompt-2")) === M.quizForWeek("en", 2)[1].prompt);

    // 4주 완주 챌린지 보드
    P.openBoard();
    check("v31 챌린지 보드 — 28칸·출석 2일·복습 1/4·오늘 Day 3", P.debug().view === "board" && byClass("st-cell").length === 28 && byId("stCell-1").className.indexOf("is-stamped") >= 0 && byId("stCell-3").className.indexOf("is-today") >= 0 && byId("stCell-4").disabled === true && txt(byId("stStatDone")) === "2 / 28일" && txt(byId("stStatReviews")) === "1 / 4주" && txt(byId("stStatToday")) === "Day 3" && byId("stWRow-1").className.indexOf("is-done") >= 0 && byId("stWRow-2").className.indexOf("is-done") < 0 && txt(byId("stWRow-1")).indexOf("✓ 제출") >= 0 && byId("stRefundPct").textContent.indexOf("환급 도전") >= 0 && byClass("st-badge").length === 4);
    var pctNow = store.steady31.tracker("en").pct;
    check("v31 보드 달성률 — (출석 2 + 복습 1) / 32", txt(byId("stBoardPct")) === pctNow + "%" && pctNow === Math.round(3 / 32 * 100), txt(byId("stBoardPct")));
    // 전부 완주 → 100%·완주 배지
    for (var dd = 1; dd <= 28; dd++) store.steady31.complete("en", dd);
    for (var ww = 1; ww <= 4; ww++) store.steady31.saveReview("en", ww, { score: 5, total: 5 });
    P.openBoard();
    check("v31 28일+복습 4주 완주 — 100%·환급 배지·배지 4개", txt(byId("stBoardPct")) === "100%" && txt(byId("stRefundBadge")).indexOf("완주 배지") >= 0 && byClass("st-badge").filter(function (n) { return n.className.indexOf("is-on") >= 0; }).length === 4 && byClass("st-cell").filter(function (n) { return n.className.indexOf("is-stamped") >= 0; }).length === 28 && P.debug().tracker.badge === true);

    // A4 학습지 인쇄 뷰 (1쪽)
    ui.view = "steady31Print";
    g.KingApp.render();
    check("v31 A4 인쇄 뷰 — 오늘의 드롭: 표현 3·따라쓰기 6줄·테스트 3·정답 3", ui.view === "steady31Print" && document.body.getAttribute("data-screen") === "steady31Print" && !!byId("stPaper") && byClass("st-p-exp").length === 3 && byClass("st-p-write").length === 3 && byClass("st-p-line").length === 6 && byClass("st-p-q").length === 3 && byClass("st-p-key-item").length === 3 && !!byId("stPrintDo") && !!byId("stPrintBack"));
    clickNode(byId("stPrintWeek-1"), "1주차 학습지");
    check("v31 A4 인쇄 뷰 — 1주차: 표현 7·테스트 5·정답 5", byClass("st-p-exp").length === 7 && byClass("st-p-q").length === 5 && byClass("st-p-key-item").length === 5 && txt(byId("stPaperTitle")).indexOf("1주차 주말 복습") >= 0);
    clickNode(byId("stPrintModeDay"), "오늘의 드롭 모드");
    check("v31 A4 인쇄 뷰 — 오늘 모드 복귀", byClass("st-p-exp").length === 3 && byClass("st-p-q").length === 3);
    clickNode(byId("stPrintBack"), "인쇄에서 허브로");
    check("v31 인쇄 뷰 → 허브 복귀", ui.view === "steady31" && P.debug().view === "hub");

    P.reset();
    store.resetAll();
    ui.view = "today";
    g.KingApp.render();
    check("v31 초기화 후 오늘 배너 0으로", txt(byId("stTodayBanner")).indexOf("완료 0/28") >= 0 && txt(byId("stTodayBanner")).indexOf("오늘 Day 1") >= 0);
  }

  /* ---------- 🏫 클래스데이 전과목 팩 진입(오늘 배너 · 더 배우기 타일) ---------- */
  function classdayEntryChecks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    store.resetAll();
    ui.view = "today";
    g.KingApp.render();
    var bn = byId("cdTodayBanner");
    check("클래스데이 오늘 화면 배너", !!bn && txt(bn).indexOf("클래스데이 전과목 팩") >= 0 && txt(bn).indexOf("킹아카데미") >= 0, txt(bn));
    check("클래스데이 더 배우기 타일", collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("클래스데이 전과목 팩") >= 0; }).length === 1);
    var st = g.KingApp.classdayPackStats();
    check("클래스데이 진입 통계 기본값", st.todayMin === 0 && st.twin === 0 && st.blanks === 0, JSON.stringify(st));
    var d = new Date();
    var key = d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate();
    g.localStorage.setItem("kingacademy.state.v1", JSON.stringify({ version: 1, classday: {
      blanks: { "cd-b-sci-u1": { best: 80 }, "cd-b-kor-p1": { best: 60 } },
      twinLog: [{ at: key, ok: true }, { at: key, ok: false }],
      study: [{ date: key, minutes: 25 }, { date: "2026-01-01", minutes: 50 }]
    } }));
    var st2 = g.KingApp.classdayPackStats();
    check("클래스데이 진입 통계(오늘·백지·쌍둥이)", st2.todayMin === 25 && st2.blanks === 2 && st2.twin === 2 && st2.acc === 50, JSON.stringify(st2));
    g.KingApp.render();
    check("배너에 오늘 시간 반영", txt(byId("cdTodayBanner")).indexOf("오늘 25분") >= 0 && txt(byId("cdTodayBanner")).indexOf("백지 2") >= 0 && txt(byId("cdTodayBanner")).indexOf("쌍둥이 2문항") >= 0, txt(byId("cdTodayBanner")));
    var okClick = true;
    try { clickNode(byId("cdTodayBanner"), "클래스데이 배너"); } catch (e) { okClick = false; }
    check("클래스데이 배너 클릭 예외 없음", okClick);
    g.localStorage.removeItem("kingacademy.state.v1");
    store.resetAll();
    ui.view = "today";
    g.KingApp.render();
  }

  /* ---------- v32 EWA 팩 + April α 팩 ---------- */
  function v32Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var EW = g.KING_EWA32;
    var AP = g.KING_APRIL32;
    var PE = g.KingEwa32;
    var PA = g.KingApril32;

    // --- 1) EWA 데이터 ---
    check("v32 EWA 스토리 9편 · 3수준 × 3편", EW.STORIES.length === 9 && EW.LEVEL_IDS.join(",") === "Rookie,Skilled,Advanced" && EW.LEVEL_IDS.every(function (lv) { return EW.storiesForLevel(lv).length === 3; }));
    var storyTokens = {};
    EW.STORIES.forEach(function (s) { (s.paragraphs || []).forEach(function (p) { (String(p).match(/[A-Za-z']+/g) || []).forEach(function (w) { storyTokens[EW.normWord(w)] = 1; }); }); });
    var missDict = Object.keys(storyTokens).filter(function (w) { return !EW.DICT[w]; });
    check("v32 EWA 사전 — 스토리 모든 단어 포함(커버리지 100%)", missDict.length === 0 && Object.keys(EW.DICT).length >= 400 && Object.keys(storyTokens).length >= 300 && EW.STORIES.every(function (s) { return s.id && s.title && s.ko && s.blurb && s.emoji && s.minutes > 0 && s.paragraphs.length >= 3; }), missDict.slice(0, 5).join(","));
    var dictOK = Object.keys(EW.DICT).every(function (k) { var r = EW.DICT[k]; return r && r[0] && r[1] && r[2]; });
    check("v32 EWA 사전 — 품사·뜻·IPA 457개 모두 채움", dictOK && EW.lookupWord("Market").ko === "시장" && EW.lookupWord("market").pos === "명사" && EW.lookupWord("MARKET").ipa === "/ˈmɑːrkɪt/");
    check("v32 EWA Wordcraft 12단어 · 타일은 철자 재배열", EW.WORDCRAFT_WORDS.length === 12 && EW.WORDCRAFT_WORDS.every(function (w) { var t = EW.wordcraftTiles(w.w, 0); return w.w.length >= 5 && t.length === w.w.length && t.slice().sort().join("") === w.w.split("").sort().join("") && t.join("") !== w.w; }) && EW.WORDCRAFT_WORDS[0].w === "journey");
    var mdE = EW.mementoDeck("easy"), mdH = EW.mementoDeck("hard");
    var pairsE = {}, pairsH = {};
    mdE.forEach(function (c) { pairsE[c.pair] = (pairsE[c.pair] || 0) + 1; });
    mdH.forEach(function (c) { pairsH[c.pair] = (pairsH[c.pair] || 0) + 1; });
    check("v32 EWA Memento — 쉬움 4쌍(8장)·어려움 6쌍(12장) · en/ko 짝", mdE.length === 8 && mdH.length === 12 && Object.keys(pairsE).length === 4 && Object.keys(pairsH).length === 6 && Object.keys(pairsE).every(function (k) { return pairsE[k] === 2; }) && Object.keys(pairsH).every(function (k) { return pairsH[k] === 2; }) && mdE.every(function (c) { return c.kind === "en" || c.kind === "ko"; }));
    var cinOK = EW.CINEMA_SETS.length === 8 && EW.CINEMA_SETS.every(function (s) {
      var hasA = s.lines.some(function (l) { return l.who === "A"; }), hasB = s.lines.some(function (l) { return l.who === "B"; });
      var qOK = s.quiz.length >= 2 && s.quiz.every(function (q) { return q.prompt.indexOf("____") >= 0 && q.options.length === 4 && q.answer >= 0 && q.answer < 4 && q.expr; });
      return s.id && s.title && s.ko && s.emoji && s.lines.length >= 6 && hasA && hasB && qOK && s.expressions.length >= 2 && s.lines.every(function (l) { return l.en && l.ko; });
    });
    check("v32 EWA 시네마 — 8세트 · A/B 대화 6줄+ · 빈칸 퀴즈 2+ · 핵심 표현", cinOK);

    // --- 2) EWA 저장고 ---
    store.resetAll();
    var a1 = store.ewa32.addWord({ key: "market", word: "market", pos: "명사", ko: "시장", ipa: "/ˈmɑːrkɪt/", sentence: "She walks to the small market.", storyId: "morning-market" });
    var a2 = store.ewa32.addWord({ key: "market", word: "market", pos: "명사", ko: "시장" });
    check("v32 EWA 단어장 담기 — 중복 0 · 개수", a1.added === true && a1.count === 1 && a2.added === false && store.ewa32.wordbookCount() === 1 && store.ewa32.hasWord("market") && store.ewa32.dueCount() === 1 && store.ewa32.storyWordCount("morning-market") === 1);
    var rw1 = store.ewa32.reviewWord("market", true); var b1 = rw1.box;
    var rw2 = store.ewa32.reviewWord("market", true); var b2 = rw2.box;
    var rw3 = store.ewa32.reviewWord("market", false);
    check("v32 EWA SRS — 알았어요 박스↑(0→1→2)·몰랐어요 박스 0", b1 === 1 && b2 === 2 && rw3.box === 0 && rw3.reviews === 3 && rw3.right === 2 && rw3.last === g.KingCore.dateKey() && store.ewa32.dueCount() === 0, JSON.stringify([b1, b2, rw3.box]));
    var rd1 = store.ewa32.markRead("morning-market");
    var rd2 = store.ewa32.markRead("morning-market");
    check("v32 EWA 읽음 기록 — 첫 읽음 1편·중복 0", rd1.first === true && rd1.readCount === 1 && rd2.first === false && store.ewa32.readCount() === 1 && store.ewa32.isRead("morning-market") && !store.ewa32.isRead("lost-kitten"));
    var wcr1 = store.ewa32.wordcraftRecord(100), wcr2 = store.ewa32.wordcraftRecord(80);
    check("v32 EWA Wordcraft 최고점 유지", wcr1.best === 100 && wcr1.newBest === true && wcr2.best === 100 && wcr2.newBest === false && store.ewa32.wordcraftBest() === 100 && wcr2.plays === 2);
    var mr1 = store.ewa32.mementoRecord("easy", 10, 30), mr2 = store.ewa32.mementoRecord("easy", 8, 25), mr3 = store.ewa32.mementoRecord("hard", 12, 40);
    check("v32 EWA Memento 기록 — 난이도별 최고 시도·시간", mr1.newBest === true && mr2.newBest === true && mr2.bestMoves === 8 && mr2.bestSeconds === 25 && mr3.bestMoves === 12 && store.ewa32.mementoBest("easy").moves === 8 && store.ewa32.mementoBest("easy").seconds === 25 && store.ewa32.mementoBest("hard").moves === 12);
    var ca1 = store.ewa32.cinemaAnswer("coffee", 0, true, 2);
    var ca2 = store.ewa32.cinemaAnswer("coffee", 1, true, 2);
    store.ewa32.cinemaShadow("coffee", 0);
    store.ewa32.cinemaShadow("coffee", 2);
    check("v32 EWA 시네마 — 빈칸 2문항 정답 → 완료 · 따라 말하기 체크", ca1.done === false && ca2.done === true && ca2.firstDone === true && store.ewa32.cinemaDoneCount() === 1 && store.ewa32.cinema("coffee").shadow["0"] === true && store.ewa32.cinema("coffee").shadow["2"] === true && store.ewa32.cinema("coffee").done === true);

    // --- 3) April α 데이터 ---
    check("v32 April CTP — 융합 주제 6개 · 형식 4종 · 체크리스트 6", AP.CTP_TOPICS.length === 6 && AP.CTP_TOPICS.every(function (t) { return t.id && t.title && t.question && t.keywords.length >= 4 && t.emoji; }) && AP.CTP_TOPICS.map(function (t) { return t.id; }).join(",") === "climate,energy,digitalpet,invention,space,classroom" && AP.CTP_FORMATS.length === 4 && AP.CTP_FORMATS.map(function (f) { return f.id; }).join(",") === "script,news,poster,cf" && AP.CTP_FORMATS.every(function (f) { return f.tpl.indexOf("{topic}") >= 0 && f.label; }) && AP.CTP_CHECKLIST.length === 6);
    var phOK = AP.PHONEMES.length === 44 && AP.PHONEMES.every(function (p) { return p.id && p.g && p.ipa && p.ex && p.kind && p.emoji; });
    var kinds = {};
    AP.PHONEMES.forEach(function (p) { kinds[p.kind] = (kinds[p.kind] || 0) + 1; });
    check("v32 April 합성 파닉스 — 44음소(자음 21·단모음 5·장모음 5·이중자음 8·이중자모 5)", phOK && kinds["자음"] === 21 && kinds["단모음"] === 5 && kinds["장모음"] === 5 && kinds["이중자음"] === 8 && kinds["이중자모"] === 5, JSON.stringify(kinds));
    var pwOK = AP.PHONICS_WORDS.length >= 12 && AP.PHONICS_WORDS.every(function (w) {
      var parts = AP.phonicsWordParts(w);
      return w.word && w.ko && w.emoji && w.parts.length >= 2 && parts.every(function (p) { return p && p.g && p.ipa; }) && AP.phonicsFormula(w).indexOf("→ " + w.word) >= 0;
    });
    var catWord = AP.PHONICS_WORDS[0];
    check("v32 April 블렌딩 — c + a + t → cat · 모든 단어 음소 존재", pwOK && AP.phonicsFormula(catWord) === "c + a + t → cat" && AP.phonicsWordParts(catWord).length === 3);
    var qz = AP.phonicsQuizOptions(0);
    check("v32 April 단어 퀴즈 — 보기 4개 · 정답 포함", qz.options.length === 4 && qz.options[qz.answer] === qz.word.word && new Set(qz.options).size === 4);
    check("v32 April 청크 — 6단계 배지 × 3문장 = 18문장", AP.CHUNK_LEVELS.length === 6 && AP.CHUNK_LEVELS.map(function (l) { return l.label; }).join(",") === "Spring,Summer,Fall,Winter,Junior,Junior Master" && AP.CHUNK_DRILLS.length === 18 && AP.CHUNK_LEVELS.every(function (lv) { var ds = AP.chunkDrillsFor(lv.id); return ds.length === 3 && ds.every(function (d) { return d.ko && d.chunks.length >= 3 && AP.chunkSentence(d) && AP.chunkShuffle(d).length === d.chunks.length; }); }));
    check("v32 April 노트테이킹 — 미니 강의 7편(과학·사회·역사) · 키워드·3줄 모범 요약", AP.NOTE_DOCS.length === 7 && AP.NOTE_DOCS.every(function (d) { return d.id && d.subject && d.emoji && d.title && d.script.length >= 3 && d.keywords.length >= 4 && d.model.length === 3 && d.model.every(function (l) { return l.length > 5; }); }) && ["과학", "사회", "역사"].every(function (s) { return AP.NOTE_DOCS.some(function (d) { return d.subject === s; }); }));

    // --- 4) 깨진 상태 정규화 ---
    var snap32 = g.localStorage.getItem(store.KEY);
    var raw32 = JSON.parse(snap32);
    raw32.ewa32 = {
      reader: { last: 5, read: { "x": 1, "morning-market": { at: "bad", words: -3 } } },
      wordbook: { list: { " Market ": { key: "MARKET", word: "Market", pos: 3, ko: "시장", box: 99, reviews: -2, right: "x", at: "bad", last: "bad", sentence: 5 }, bad: null }, order: ["missing", "MARKET"] },
      wordcraft: { best: -50, plays: "x" }, memento: { easy: { bestMoves: -2, bestSeconds: 5 }, hard: 7 },
      cinema: { sets: { coffee: { answers: { "0": true, "1": "yes" }, shadow: { "0": 1 }, done: 1, at: "bad" }, x: null } }, taps: { market: -1 }
    };
    raw32.april32 = {
      ctp: { last: "climate", topics: { climate: { tool: "hack", ideas: [{ text: "아이디어", c: 99, f: -1, e: "x" }, 5], branches: ["a", 3], format: "hack", title: "제목", body: 5, checklist: [true, 1, "x"], updatedAt: "bad" }, bad: null } },
      phonics: { heard: { sh: 1 }, blended: { cat: 1 }, quiz: { tries: -5, right: "x", best: 80 }, done: { cat: true } },
      chunks: { level: "hack", done: { sp1: "bad" } },
      notes: { docs: { sky: { keywords: 5, lines: ["a"], compared: 1, at: "bad" } }, done: { sky: "bad" } }
    };
    g.localStorage.setItem(store.KEY, JSON.stringify(raw32));
    store.load();
    var ne = store.get().ewa32, na = store.get().april32;
    check("v32 깨진 EWA 상태 정규화 — 단어장·박스·기록·시네마", Object.keys(ne.wordbook.list).length === 1 && ne.wordbook.list.market && ne.wordbook.list.market.key === "market" && ne.wordbook.list.market.box === 3 && ne.wordbook.list.market.reviews === 0 && ne.wordbook.list.market.at === null && ne.wordbook.list.market.last === null && ne.wordbook.order.join(",") === "market" && ne.reader.read["morning-market"].at === null && ne.reader.read["morning-market"].words === 0 && ne.wordcraft.best === 0 && ne.memento.easy.bestMoves === 0 && ne.memento.easy.bestSeconds === 5 && ne.cinema.sets.coffee.answers["0"] === true && ne.cinema.sets.coffee.answers["1"] === false && ne.cinema.sets.coffee.shadow["0"] === true && ne.cinema.sets.coffee.done === true && ne.cinema.sets.coffee.at === null, JSON.stringify(ne.wordbook.list.market));
    check("v32 깨진 April 상태 정규화 — CTP·파닉스·청크·노트", na.ctp.topics.climate.tool === "choice" && na.ctp.topics.climate.format === "script" && na.ctp.topics.climate.ideas.length === 2 && na.ctp.topics.climate.ideas[0].c === 5 && na.ctp.topics.climate.ideas[0].f === 1 && na.ctp.topics.climate.ideas[0].e === 3 && na.ctp.topics.climate.ideas[1].text === "" && na.ctp.topics.climate.branches.join(",") === "a," && na.ctp.topics.climate.checklist.join(",") === "true,true,true" && na.ctp.topics.climate.updatedAt === null && na.ctp.topics.climate.title === "제목" && na.ctp.topics.climate.body === "" && na.phonics.heard.sh === true && na.phonics.quiz.tries === 0 && na.phonics.quiz.right === 0 && na.phonics.quiz.best === 80 && na.chunks.level === "spring" && !!na.chunks.done.sp1 && na.notes.docs.sky.keywords === "" && na.notes.docs.sky.lines.length === 3 && na.notes.docs.sky.compared === true && na.notes.docs.sky.at === null, JSON.stringify(na.ctp.topics.climate.checklist));
    g.localStorage.setItem(store.KEY, snap32);
    store.load();

    // --- 5) EWA 화면 흐름 ---
    store.resetAll(); PE.reset();
    ui.view = "today"; g.KingApp.render();
    check("v32 오늘 화면 — EWA 배너 · April α 배너", !!byId("ewTodayBanner") && txt(byId("ewTodayBanner")).indexOf("EWA 팩") >= 0 && txt(byId("ewTodayBanner")).indexOf("단어장 0개") >= 0 && !!byId("apTodayBanner") && txt(byId("apTodayBanner")).indexOf("April α 팩") >= 0 && txt(byId("apTodayBanner")).indexOf("CTP 0/6") >= 0, txt(byId("ewTodayBanner")) + " | " + txt(byId("apTodayBanner")));
    check("v32 더 배우기 — EWA·April α 타일 각 1개", collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("EWA 탭 번역 리더") >= 0; }).length === 1 && collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("April α 창의·파닉스") >= 0; }).length === 1);

    clickNode(byId("ewTodayBanner"), "EWA 배너");
    check("v32 EWA 허브 열림 — 히어로·카드 4개", ui.view === "ewa32" && !!byId("ewHero") && byClass("ew-hub-card").length === 4 && txt(byId("ewHeroWords")).indexOf("0개") >= 0);
    clickNode(byId("ewOpenReader"), "번역 리더 열기");
    check("v32 EWA 리더 — Rookie 3편 · 수준 탭 3개", PE.debug().view === "reader" && byClass("ew-story-card").length === 3 && byClass("ew-level").length === 3 && byId("ewLevel-Rookie").className.indexOf("is-active") >= 0);
    clickNode(byId("ewLevel-Skilled"), "Skilled 수준");
    check("v32 EWA 리더 — Skilled 3편", PE.debug().level === "Skilled" && byClass("ew-story-card").length === 3 && byId("ewLevel-Skilled").className.indexOf("is-active") >= 0 && txt(byClass("ew-story-card")[0]).indexOf("Robot Chef") >= 0);
    clickNode(byId("ewLevel-Advanced"), "Advanced 수준");
    check("v32 EWA 리더 — Advanced 3편", PE.debug().level === "Advanced" && byClass("ew-story-card").length === 3 && txt(byClass("ew-story-card")[0]).indexOf("Breathes") >= 0);
    clickNode(byId("ewLevel-Rookie"), "Rookie 수준 복귀");
    clickNode(byId("ewStory-morning-market"), "아침 시장 열기");
    check("v32 EWA 스토리 — 본문 단어 탭 버튼 · 단어 수 80+", PE.debug().view === "reader" && PE.debug().storyId === "morning-market" && byClass("ew-word").length >= 80 && !!byId("ewWord-0-0") && txt(byId("ewStoryTitle")) === "The Morning Market");
    clickNode(byId("ewWord-0-0"), "단어 탭 (Mina)");
    check("v32 EWA 탭 번역 팝오버 — 뜻·품사·IPA·TTS 버튼", !!byId("ewPopover") && txt(byId("ewPopWord")) === "mina" && txt(byId("ewPopPos")) === "고유명사" && txt(byId("ewPopKo")).indexOf("미나") >= 0 && !!byId("ewPopSpeak") && !!byId("ewPopAdd") && PE.debug().selected.key === "mina");
    clickNode(byId("ewPopAdd"), "내 단어장 담기");
    check("v32 EWA 단어장 담기 — 1개 저장 · 버튼 상태 변경", store.ewa32.wordbookCount() === 1 && store.ewa32.hasWord("mina") && byId("ewPopAdd").className.indexOf("is-saved") >= 0 && txt(byId("ewPopAdd")).indexOf("있음") >= 0 && txt(byId("ewMsg")).indexOf("mina") >= 0);
    clickNode(byId("ewPopClose"), "팝오버 닫기");
    check("v32 EWA 팝오버 닫힘", !byId("ewPopover"));
    // 다른 단어(시장) 탭 → 담기
    var marketNode = collect(ids.main).filter(function (n) { return n.tagName === "BUTTON" && n.getAttribute && n.getAttribute("data-word") === "market"; })[0];
    clickNode(marketNode, "시장 단어 탭");
    check("v32 EWA 시장 단어 팝오버 — 명사 · 시장", PE.debug().selected.key === "market" && txt(byId("ewPopPos")) === "명사" && txt(byId("ewPopKo")) === "시장" && txt(byId("ewPopIpa")) === "/ˈmɑːrkɪt/" && txt(byId("ewPopSentence")).indexOf("market") >= 0, txt(byId("ewPopKo")));
    clickNode(byId("ewPopAdd"), "시장 담기");
    var xpBefore32 = store.get().xp;
    clickNode(byId("ewReadDone"), "다 읽었어요");
    check("v32 EWA 다 읽었어요 — +10 XP · 읽음 1편", store.ewa32.readCount() === 1 && store.ewa32.isRead("morning-market") && store.get().xp === xpBefore32 + 10 && txt(byId("ewMsg")).indexOf("+10 XP") >= 0 && byId("ewReadDone").className.indexOf("is-done") >= 0, txt(byId("ewMsg")));

    // 단어장 SRS 복습
    clickNode(byId("ewStoryWordbook"), "내 단어장 열기");
    check("v32 EWA 단어장 — 담은 단어 2개", PE.debug().view === "wordbook" && byClass("ew-wb-item").length === 2 && !!byId("ewWbStart") && txt(byId("ewWbStart")).indexOf("2") >= 0);
    clickNode(byId("ewWbStart"), "SRS 복습 시작");
    check("v32 EWA SRS 복습 카드 — 단어·뜻 보기", !byId("ewWbAnswer") && (txt(byId("ewWbWord")) === "mina" || txt(byId("ewWbWord")) === "market") && !!byId("ewWbReveal"));
    clickNode(byId("ewWbReveal"), "뜻 보기");
    check("v32 EWA SRS 답 공개 — 뜻·평가 버튼", !!byId("ewWbAnswer") && !!byId("ewWbKnow") && !!byId("ewWbAgain"));
    var firstKey = PE.debug().wb.key;
    clickNode(byId("ewWbKnow"), "알았어요");
    check("v32 EWA SRS 알았어요 — 박스 1 · 다음 카드", store.ewa32.word(firstKey).box === 1 && store.ewa32.word(firstKey).reviews === 1 && PE.debug().wb.key !== firstKey);
    clickNode(byId("ewWbReveal"), "뜻 보기 2");
    clickNode(byId("ewWbAgain"), "몰랐어요");
    check("v32 EWA SRS 몰랐어요 — 박스 0 유지 · 안내", store.ewa32.word(PE.debug().wb.key).box === 0 && txt(byId("ewWbMsg")).indexOf("박스 0") >= 0);
    clickNode(byId("ewWbReveal"), "뜻 보기 3");
    clickNode(byId("ewWbKnow"), "알았어요 2");
    check("v32 EWA SRS 복습 완료 — 문구 표시", txt(byId("ewWbMsg")).indexOf("복습") >= 0 || txt(byId("ewWbMsg")).indexOf("완료") >= 0 || !byId("ewWbCard"), txt(byId("ewWbMsg")));

    // Wordcraft
    PE.openGames();
    check("v32 EWA 게임 허브 — Wordcraft·Memento 2단계", PE.debug().view === "games" && !!byId("ewGoWordcraft") && !!byId("ewGoMementoEasy") && !!byId("ewGoMementoHard"));
    clickNode(byId("ewGoWordcraft"), "Wordcraft 열기");
    var wcTarget = PE.debug().wc.target;
    check("v32 EWA Wordcraft — 타일·슬롯·힌트·듣기", PE.debug().view === "wordcraft" && wcTarget === "journey" && byClass("ew-wc-tile").length === 7 && byClass("ew-wc-slot").length === 7 && !!byId("ewWcHint") && !!byId("ewWcListen") && txt(byId("ewWcClue")) === "여행, 여정");
    var wcTiles = collect(byId("ewWcTiles")).filter(function (n) { return n.tagName === "BUTTON"; });
    var used = {};
    wcTarget.split("").forEach(function (ch) {
      for (var ti = 0; ti < wcTiles.length; ti++) {
        if (!used[ti] && wcTiles[ti].getAttribute("data-letter") === ch) { used[ti] = 1; wcTiles[ti].click(); break; }
      }
      wcTiles = collect(byId("ewWcTiles")).filter(function (n) { return n.tagName === "BUTTON"; });
    });
    check("v32 EWA Wordcraft 정답 — +100점·최고 기록·다음 버튼", PE.debug().wc.solved === true && store.ewa32.wordcraftBest() === 100 && txt(byId("ewWcScore")) === "100" && txt(byId("ewWcBest")) === "100" && !!byId("ewWcNext") && txt(byId("ewWcMsg")).indexOf("정답") >= 0, txt(byId("ewWcMsg")));
    clickNode(byId("ewWcNext"), "다음 단어");
    check("v32 EWA Wordcraft 다음 문제 — library", PE.debug().wc.target === "library" && PE.debug().wc.solved === false && byClass("ew-wc-tile").length === 7);

    // Memento
    PE.openMemento("easy");
    var memDeck = PE.debug().mem.deck;
    var memPairs = {};
    memDeck.forEach(function (c, i) { (memPairs[c.pair] = memPairs[c.pair] || []).push(i); });
    check("v32 EWA Memento 쉬움 — 카드 8장", PE.debug().view === "memento" && byClass("ew-mem-card").length === 8 && PE.debug().mem.level === "easy");
    Object.keys(memPairs).forEach(function (p) {
      memPairs[p].forEach(function (i) { var n = byId("ewMemCard-" + i); if (n && !n.disabled) n.click(); });
    });
    check("v32 EWA Memento 완료 — 시도 4번·최고 기록 저장", PE.debug().mem.done === true && PE.debug().mem.moves === 4 && store.ewa32.mementoBest("easy").moves === 4 && !!byId("ewMemDone") && txt(byId("ewMemDoneSub")).indexOf("시도 4번") >= 0, txt(byId("ewMemDoneSub")));
    PE.openMemento("hard");
    check("v32 EWA Memento 어려움 — 카드 12장", byClass("ew-mem-card").length === 12 && PE.debug().mem.level === "hard");
    var hardDeck = PE.debug().mem.deck;
    check("v32 EWA Memento 두 난이도 — 어려움 6쌍", Object.keys(hardDeck.reduce(function (a, c) { a[c.pair] = 1; return a; }, {})).length === 6);

    // 시네마
    PE.openCinema();
    check("v32 EWA 시네마 목록 — 8세트", PE.debug().view === "cinema" && byClass("ew-cin-card").length === 8 && !!byId("ewCinSet-coffee"));
    clickNode(byId("ewCinSet-coffee"), "카페 세트");
    check("v32 EWA 시네마 상세 — 대사 6줄·자막·표현 2", PE.debug().view === "cinemaSet" && byClass("ew-cin-line").length === 6 && !!byId("ewCinKo-0") && byClass("ew-cin-expr").length === 2 && PE.debug().cin.subs === true);
    clickNode(byId("ewCinSubToggle"), "자막 숨기기");
    check("v32 EWA 시네마 자막 토글 — 한글 자막 숨김", !byId("ewCinKo-0") && PE.debug().cin.subs === false);
    clickNode(byId("ewCinSubToggle"), "자막 보기");
    check("v32 EWA 시네마 자막 복귀", !!byId("ewCinKo-0") && PE.debug().cin.subs === true);
    clickNode(byId("ewCinShadow-0"), "따라 말하기 1");
    clickNode(byId("ewCinShadow-1"), "따라 말하기 2");
    check("v32 EWA 시네마 따라 말하기 체크", store.ewa32.cinema("coffee").shadow["0"] === true && store.ewa32.cinema("coffee").shadow["1"] === true && byId("ewCinShadow-0").getAttribute("aria-pressed") === "true");
    clickNode(byId("ewCinOpt-0-0"), "빈칸 1 정답");
    check("v32 EWA 시네마 빈칸 피드백 — 정답 표시", !!byId("ewCinFb-0") && txt(byId("ewCinFb-0")).indexOf("정답") >= 0 && byId("ewCinOpt-0-0").className.indexOf("is-right") >= 0);
    clickNode(byId("ewCinOpt-1-1"), "빈칸 2 정답");
    check("v32 EWA 시네마 세트 완료 — 완료 배지", PE.debug().cin.msg.indexOf("마쳤") >= 0 && !!byId("ewCinDone") && store.ewa32.cinemaDoneCount() === 1, PE.debug().cin.msg);

    // 오늘 배너 갱신
    ui.view = "today"; g.KingApp.render();
    check("v32 오늘 EWA 배너 갱신 — 읽음 1 · 단어장 2 · 시네마 1/8", txt(byId("ewTodayBanner")).indexOf("읽음 1") >= 0 && txt(byId("ewTodayBanner")).indexOf("단어장 2개") >= 0 && txt(byId("ewTodayBanner")).indexOf("시네마 1/8") >= 0, txt(byId("ewTodayBanner")));

    // --- 6) April α 화면 흐름 ---
    PA.reset();
    clickNode(byId("apTodayBanner"), "April α 배너");
    check("v32 April α 허브 열림 — 히어로·카드 4개", ui.view === "april32" && !!byId("apHero") && byClass("ap-hub-card").length === 4);
    clickNode(byId("apOpenCtp"), "CTP 열기");
    check("v32 CTP 주제 목록 — 6주제", PA.debug().view === "ctp" && byClass("ap-ctp-topic").length === 6 && !!byId("apCtpTopic-climate") && PA.debug().ctp.topicId === null);
    clickNode(byId("apCtpTopic-climate"), "기후변화 주제");
    check("v32 CTP 스튜디오 — 3단계 워크플로 · 사고도구 탭 2개", PA.debug().ctp.topicId === "climate" && !!byId("apCtpStepBox-1") && !!byId("apCtpStepBox-2") && !!byId("apCtpStepBox-3") && byClass("ap-step").length === 3 && !!byId("apCtpTool-choice") && !!byId("apCtpTool-map") && byClass("ap-idea-row").length === 4 && byClass("ap-score-select").length === 12, byClass("ap-step").length);
    var idea0 = byId("apCtpIdea-0"); idea0.value = "나무 그늘을 늘려요"; idea0.dispatch("input", { target: idea0 });
    var idea1 = byId("apCtpIdea-1"); idea1.value = "쿨링 로드를 깔아요"; idea1.dispatch("input", { target: idea1 });
    var sc0 = byId("apCtpScore-0-c"); sc0.value = "5"; sc0.dispatch("change", { target: sc0 });
    var sc0f = byId("apCtpScore-0-f"); sc0f.value = "5"; sc0f.dispatch("change", { target: sc0f });
    var sc0e = byId("apCtpScore-0-e"); sc0e.value = "5"; sc0e.dispatch("change", { target: sc0e });
    check("v32 CTP 베스트 초이스 — 점수 합계·베스트 표시", !!byId("apCtpBest") && byClass("ap-idea-row").filter(function (n) { return n.className.indexOf("is-best") >= 0; }).length === 1 && txt(byId("apCtpIdeaTotal-0")) === "합계 15" && txt(byId("apCtpBestNote")).indexOf("나무 그늘") >= 0, txt(byId("apCtpBestNote")));
    clickNode(byId("apCtpTool-map"), "마인드맵 도구");
    check("v32 CTP 마인드맵 — 가지 4개·주제 중심", !!byId("apCtpMindmap") && byClass("ap-mm-input").length === 4 && txt(byId("apCtpMindmap")).indexOf("기후변화") >= 0);
    var br0 = byId("apCtpBranch-0"); br0.value = "나무 심기 캠페인"; br0.dispatch("input", { target: br0 });
    clickNode(byId("apCtpAddBranch"), "가지 추가");
    check("v32 CTP 마인드맵 — 가지 추가 5개", byClass("ap-mm-input").length === 5);
    clickNode(byId("apCtpTool-choice"), "베스트 초이스 복귀");
    clickNode(byId("apCtpFmt-news"), "뉴스 형식");
    check("v32 CTP 형식 — 뉴스 선택", PA.debug().view === "ctp" && !!byId("apCtpBody") && !!byId("apCtpTpl") && byId("apCtpFmt-news").className.indexOf("is-active") >= 0);
    clickNode(byId("apCtpTpl"), "예시 템플릿 불러오기");
    var tplBody = txt(byId("apCtpBody"));
    check("v32 CTP 예시 템플릿 — 뉴스 골격·주제 제목 반영", tplBody.indexOf("[뉴스 제목]") >= 0 && tplBody.indexOf("기후변화") >= 0 && String(byId("apCtpTitle").getAttribute("value")).indexOf("기후변화") >= 0 && txt(byId("apCtpMsg")).indexOf("템플릿") >= 0, tplBody.slice(0, 30));
    var bodyEl = byId("apCtpBody"); bodyEl.value = "최근 기후변화가 큰 화제입니다. 우리는 나무를 심습니다."; bodyEl.dispatch("input", { target: bodyEl });
    clickNode(byId("apCtpChk-0"), "체크리스트 1");
    clickNode(byId("apCtpChk-1"), "체크리스트 2");
    check("v32 CTP 1분 발표 체크리스트 — 6항목·2개 체크", byClass("ap-check").length === 6 && byClass("ap-check").filter(function (n) { return n.className.indexOf("is-on") >= 0; }).length === 2 && txt(byId("apCtpChkCount")).indexOf("체크 2 / 6") >= 0, txt(byId("apCtpChkCount")));
    clickNode(byId("apCtpPrint"), "A4 프로젝트 시트 인쇄");
    check("v32 CTP A4 인쇄 뷰 — 프로젝트 시트·체크 6·본문", ui.view === "april32Print" && !!byId("apPaperCtp") && txt(byId("apPaperTitle")).indexOf("기후변화") >= 0 && byClass("ap-p-idea-row").length >= 2 && byClass("ap-p-check").length === 6 && byClass("ap-p-draft-line").length >= 1 && !!byId("apPrintMode-ctp") && !!byId("apPrintMode-notes") && !!byId("apPrintDo") && !!byId("apPrintBack") && !!byId("apPrintMode-ctp").className.match(/is-on/));
    clickNode(byId("apPrintMode-notes"), "노트 학습지 모드");
    check("v32 A4 인쇄 뷰 — 노트테이킹 학습지 전환", !!byId("apPaperNotes") && byClass("ap-p-model-line").length === 3 && !!byId("apPaperNotesTitle"));
    clickNode(byId("apPrintMode-ctp"), "CTP 시트로 복귀");
    clickNode(byId("apPrintBack"), "인쇄에서 돌아가기");
    check("v32 A4 인쇄 뷰 → CTP 스튜디오 복귀", ui.view === "april32" && PA.debug().view === "ctp" && PA.debug().ctp.topicId === "climate" && !!byId("apCtpStepBox-3"));

    // 파닉스
    clickNode(byId("apBack") || byId("apCtpBack"), "CTP 뒤로");
    PA.openHub();
    clickNode(byId("apOpenPhonics"), "합성 파닉스 열기");
    check("v32 합성 파닉스 — 블렌딩 카드·음소 3개(c+a+t)", PA.debug().view === "phonics" && PA.debug().pho.tab === "blend" && !!byId("apPhoBlendCard") && byClass("ap-pho-part").length === 3 && txt(byId("apPhoFormula")) === "cat" && txt(byId("apPhoFormulaNote")) === "c + a + t → cat" && txt(byId("apPhoWord")) === "cat" && txt(byId("apPhoWordCount")) === "1 / " + AP.PHONICS_WORDS.length);
    clickNode(byId("apPhoNext"), "다음 단어");
    check("v32 파닉스 블렌딩 — 다음 단어 map (m+a+p)", txt(byId("apPhoWord")) === "map" && txt(byId("apPhoFormulaNote")) === "m + a + p → map" && byClass("ap-pho-part").length === 3);
    clickNode(byId("apPhoPrev"), "이전 단어");
    check("v32 파닉스 블렌딩 — 이전 단어 cat", txt(byId("apPhoWord")) === "cat");
    clickNode(byId("apPhonicsTab-board"), "음소 44 보드");
    check("v32 파닉스 음소 보드 — 44타일", byClass("ap-pho-tile").length === 44 && !!byId("apPhoTile-sh") && !!byId("apPhoTile-a_e") && !!byId("apPhoTile-st"));
    clickNode(byId("apPhoTile-sh"), "sh 음소 탭");
    check("v32 파닉스 음소 상세 — sh · ship · 들은 음소 1", !!byId("apPhoDetail") && txt(byId("apPhoDetail")).indexOf("ship") >= 0 && txt(byId("apPhoHeardCount")).indexOf("1 / 44") >= 0 && store.april32.get().phonics.heard.sh === true);
    clickNode(byId("apPhonicsTab-quiz"), "단어 퀴즈 탭");
    var q0 = AP.phonicsQuizOptions(PA.debug().pho.quizIdx);
    check("v32 파닉스 단어 퀴즈 — 보기 4개·듣기 버튼", !!byId("apPhoQuizCard") && byClass("ap-pho-quiz-opt").length === 4 && !!byId("apPhoQuizPlay"));
    clickNode(byId("apPhoQuizOpt-" + q0.answer), "퀴즈 정답 선택");
    check("v32 파닉스 퀴즈 정답 — 피드백·기록", !!byId("apPhoQuizFb") && txt(byId("apPhoQuizFb")).indexOf("정답") >= 0 && txt(byId("apPhoQuizFb")).indexOf(q0.word.word) >= 0 && store.april32.get().phonics.quiz.right === 1 && store.april32.get().phonics.quiz.best === 1);

    // 청크
    PA.openHub();
    clickNode(byId("apOpenChunks"), "청크 문장 쓰기 열기");
    check("v32 청크 — 6단계 배지·6단계 탭·현재 Spring", PA.debug().view === "chunks" && byClass("ap-ch-badge").length === 6 && byClass("ap-ch-level").length === 6 && byId("apChLevel-spring").className.indexOf("is-active") >= 0 && byClass("ap-ch-chip").length === 3 && txt(byId("apChKo")) === AP.chunkDrillsFor("spring")[0].ko);
    var drill = AP.chunkDrillById(PA.debug().ch.drillId);
    var cOrder = AP.chunkShuffle(drill);
    drill.chunks.forEach(function (_chunk, origIdx) {
      for (var ci = 0; ci < cOrder.length; ci++) { if (cOrder[ci] === origIdx) { var chip = byId("apChChip-" + ci); if (chip && !chip.disabled) chip.click(); } }
    });
    check("v32 청크 조립 정답 — 완성·저장·다음 문장", PA.debug().ch.solved === true && store.april32.get().chunks.done[drill.id] === g.KingCore.dateKey() && !!byId("apChDone") && txt(byId("apChMsg")).indexOf("정답") >= 0 && txt(byId("apChDone")).indexOf(AP.chunkSentence(drill)) >= 0, txt(byId("apChMsg")));
    clickNode(byId("apChNext"), "다음 문장");
    check("v32 청크 다음 문장 — Spring 2번째", PA.debug().ch.idx === 1 && PA.debug().ch.solved === false && txt(byId("apChKo")) === AP.chunkDrillsFor("spring")[1].ko);
    clickNode(byId("apChLevel-junior-master"), "Junior Master 단계");
    check("v32 청크 단계 전환 — Junior Master", PA.debug().ch.level === "junior-master" && byId("apChLevel-junior-master").className.indexOf("is-active") >= 0 && txt(byId("apChKo")) === AP.chunkDrillsFor("junior-master")[0].ko && byClass("ap-ch-chip").length === 3);

    // 노트테이킹
    PA.openHub();
    clickNode(byId("apOpenNotes"), "노트테이킹 열기");
    check("v32 노트테이킹 — 강의 7편", PA.debug().view === "notes" && byClass("ap-note-card").length === 7 && !!byId("apNote-sky") && !!byId("apNote-moon"));
    clickNode(byId("apNote-sky"), "하늘이 파란 이유");
    check("v32 노트 강의 화면 — 듣기·키워드·3줄 요약", PA.debug().view === "noteDoc" && PA.debug().note.id === "sky" && !!byId("apNotePlay") && !!byId("apNoteKeywords") && byClass("ap-note-line").length === 3 && !!byId("apNoteCompare") && !!byId("apNotePrint") && !byId("apNoteModel"));
    var kwInput = byId("apNoteKeywords"); kwInput.value = "햇빛, 공기 입자"; kwInput.dispatch("input", { target: kwInput });
    var kwChips = collect(ids.main).filter(function (n) { return n.tagName === "BUTTON" && n.className && n.className.indexOf("ap-kw-chip") >= 0 && txt(n).indexOf("산란") >= 0; });
    clickNode(kwChips[0], "키워드 칩 산란");
    check("v32 노트 키워드 메모 — 입력 + 칩 추가", store.april32.get().notes.docs.sky.keywords === "햇빛, 공기 입자, 산란" && String(byId("apNoteKeywords").getAttribute("value")).indexOf("산란") >= 0);
    clickNode(byId("apNoteCompare"), "빈 요약 비교 시도");
    check("v32 노트 빈 요약 → 안내만", !byId("apNoteModel") && txt(byId("apNoteMsg")).indexOf("3줄 요약") >= 0);
    var s0 = byId("apNoteSum-0"); s0.value = "햇빛은 여러 색이 섞여 있다."; s0.dispatch("input", { target: s0 });
    var s1 = byId("apNoteSum-1"); s1.value = "공기 입자가 파란 빛을 흩뿌린다."; s1.dispatch("input", { target: s1 });
    clickNode(byId("apNoteCompare"), "모범 요약과 비교");
    check("v32 노트 모범 요약 비교 — 3줄 표시·완료 저장", !!byId("apNoteModel") && byClass("ap-note-model-line").length === 3 && txt(byId("apNoteModelLine-0")).indexOf("햇빛") >= 0 && store.april32.get().notes.done.sky === g.KingCore.dateKey() && store.april32.get().notes.docs.sky.compared === true, txt(byId("apNoteMsg")));
    clickNode(byId("apNotePrint"), "노트 A4 학습지 인쇄");
    check("v32 노트 A4 학습지 인쇄 뷰 — 키워드·3줄·모범", ui.view === "april32Print" && !!byId("apPaperNotes") && byClass("ap-p-model-line").length === 3 && byClass("ap-p-sum-line").length === 3 && txt(byId("apPaperNotes")).indexOf("공기 입자") >= 0 && !!byId("apPrintBack"));
    clickNode(byId("apPrintBack"), "인쇄에서 노트로 복귀");
    check("v32 인쇄 뷰 → 노트 강의 복귀", ui.view === "april32" && PA.debug().view === "noteDoc" && PA.debug().note.id === "sky");

    // 오늘 배너 갱신 + 초기화
    ui.view = "today"; g.KingApp.render();
    check("v32 오늘 April α 배너 갱신 — 청크 1/18 · 노트 1/7", txt(byId("apTodayBanner")).indexOf("청크 1/18") >= 0 && txt(byId("apTodayBanner")).indexOf("노트 1/7") >= 0 && txt(byId("apTodayBanner")).indexOf("블렌딩 0/18") >= 0, txt(byId("apTodayBanner")));
    store.resetAll(); PE.reset(); PA.reset();
    ui.view = "today"; g.KingApp.render();
    check("v32 초기화 후 배너 0으로", txt(byId("ewTodayBanner")).indexOf("단어장 0개") >= 0 && txt(byId("apTodayBanner")).indexOf("CTP 0/6") >= 0 && txt(byId("apTodayBanner")).indexOf("청크 0/18") >= 0);
  }

  /* ---------- v33 리얼딜 클라쓰 팩 + 12트랙 통합 학습 편성표 ---------- */
  function v33Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var dt = g.KingCore;
    var SD = g.KING_SCHED33;
    var SC = g.KingSchedule33;
    var RD = g.KING_REALDEAL33;
    var PR = g.KingRealDeal33;
    var P31 = g.KingSteady31;
    var PA = g.KingApril32;

    function setCheck(id, on) {
      var n = byId(id);
      if (!n) return false;
      n.checked = !!on;
      n.dispatch("change", { target: n });
      return true;
    }
    function setInput(id, val) {
      var n = byId(id);
      if (!n) return false;
      n.value = val;
      n.dispatch("input", { target: n });
      return true;
    }

    // --- 1) 편성표 데이터 ---
    check("v33 편성표 데이터 — 12트랙 · 84일 · 415블록", SD.TRACKS.length === 12 && SD.counts.tracks === 12 && SD.counts.days === 84 && SD.counts.blocks === 415 && SD.TRACKS.every(function (t) { return t.days.length === 7 && t.id === t.part + "-" + t.level; }) && SD.MATRIX.length === 12 && SD.SUMMARY.length === 4);
    var xt = SD.TRACKS.map(function (t) { return t.id; }).join(",");
    check("v33 편성표 12트랙 ID — 초·중·고·성인 × 초·중·고급", xt === "elem-beginner,elem-intermediate,elem-advanced,middle-beginner,middle-intermediate,middle-advanced,high-beginner,high-intermediate,high-advanced,adult-beginner,adult-intermediate,adult-advanced", xt);
    var MODES = ["listen", "speak", "read", "write", "quiz", "a4"];
    var blockBad = 0, dayTotalBad = 0;
    SD.TRACKS.forEach(function (t) {
      if (!t.title || !t.sub || !t.goal || t.metrics.length !== 4 || t.mix.length !== 6 || t.features.length < 4) blockBad += 1;
      t.days.forEach(function (d) {
        var min = 0;
        d.blocks.forEach(function (b) {
          if (!b.dur || !b.title || MODES.indexOf(b.mode) < 0 || !b.src || !b.modeLabel) blockBad += 1;
          min += parseInt(b.dur, 10) || 0;
        });
        if (d.total !== min + "분") dayTotalBad += 1;
      });
    });
    check("v33 편성표 블록 무결성 — 제목·시간·방식·출처 · 일일 합계 일치", blockBad === 0 && dayTotalBad === 0, blockBad + " / " + dayTotalBad);
    check("v33 편성표 — 배포예정 배지·pending 표기 없음", JSON.stringify(SD.DATA).indexOf("배포예정") < 0 && JSON.stringify(SD.DATA).indexOf("pending") < 0 && JSON.stringify(SD.HERO).indexOf("예정") < 0);
    var srcSet = {};
    SD.TRACKS.forEach(function (t) { t.days.forEach(function (d) { d.blocks.forEach(function (b) { srcSet[b.src] = 1; }); }); });
    check("v33 편성표 출처 앱 — 킹링고·킹한자·킹수학·킹아카데미·통합", Object.keys(srcSet).sort().join(",") === ["킹링고", "킹한자", "킹수학", "킹아카데미", "통합"].sort().join(",") && !!srcSet["킹링고"] && !!srcSet["킹한자"] && !!srcSet["킹수학"] && !!srcSet["킹아카데미"] && !!srcSet["통합"], Object.keys(srcSet).join(","));

    // --- 2) 리얼딜 데이터 ---
    check("v33 리얼딜 주제 16개 — 개인화 주제", RD.TOPICS.length >= 14 && RD.TOPICS.length === 16 && RD.TOPICS.every(function (t) { return t.id && t.emoji && t.title && t.en && t.prompt && t.sample; }));
    var tids = {};
    RD.TOPICS.forEach(function (t) { tids[t.id] = 1; });
    var topicBad = RD.TOPICS.filter(function (t) {
      var tplOK = t.templates.length === 5 && t.templates.every(function (tpl, i) { return tpl.indexOf("{" + i + "}") >= 0; });
      return !tplOK || t.hints.length < 5 || t.followUps.length !== 3 || !t.followUps.every(function (q) { return q.indexOf("?") >= 0; });
    });
    check("v33 리얼딜 주제 — 템플릿 5(빈칸)·키워드 예시 5·꼬리 질문 3(물음표)", Object.keys(tids).length === 16 && topicBad.length === 0, topicBad.map(function (t) { return t.id; }).join(","));
    check("v33 리얼딜 초안 빌더 — 3키워드→3문장 · 5키워드→5문장 · 1키워드→3문장", RD.buildDraft("my-day", ["6시 기상", "커피", "회사"]).length === 3 && RD.buildDraft("my-day", ["하나", "둘", "셋", "넷", "다섯"]).length === 5 && RD.buildDraft("my-day", ["하나"]).length === 3 && RD.buildDraft("my-day", ["하나"])[1].indexOf("커피 한 잔") >= 0 && RD.buildDraft("my-day", []).length === 0);
    check("v33 리얼딜 키워드 파싱 — 쉼표·줄바꿈·최대 5개", RD.parseKeywords(" 6시, 커피\n회사 , , 산책").join("|") === "6시|커피|회사|산책" && RD.parseKeywords("1,2,3,4,5,6,7").length === 5);
    check("v33 로드맵 3단계 — Z1 50강·S1 80강·S2 80강 · 44주 · 210강", RD.ROADMAP.length === 3 && RD.ROADMAP[0].id === "z1" && RD.ROADMAP[0].weeks === 12 && RD.ROADMAP[0].lessons === 50 && RD.ROADMAP[1].weeks === 16 && RD.ROADMAP[1].lessons === 80 && RD.ROADMAP[2].weeks === 16 && RD.ROADMAP[2].lessons === 80 && RD.ROAD_WEEKS_TOTAL === 44 && RD.ROAD_LESSONS_TOTAL === 210 && RD.ROADMAP[0].weekly.reduce(function (a, b) { return a + b; }, 0) === 50 && RD.ROADMAP[1].weekly.reduce(function (a, b) { return a + b; }, 0) === 80 && RD.ROADMAP[2].weekly.reduce(function (a, b) { return a + b; }, 0) === 80);
    check("v33 로드맵 주차별 복습 마커 — 4주마다(합 11개)", RD.ROADMAP[0].reviews.join(",") === "4,8,12" && RD.ROADMAP[1].reviews.join(",") === "4,8,12,16" && RD.ROADMAP[2].reviews.join(",") === "4,8,12,16");

    // --- 3) 오늘 화면 진입 ---
    store.resetAll(); SC.reset(); PR.reset();
    ui.view = "today"; g.KingApp.render();
    var entry = byId("ssTodayCard");
    check("v33 오늘 화면 — 통합 편성표 메인 진입 카드", !!entry && txt(entry).indexOf("12트랙 통합 학습 편성표") >= 0 && txt(entry).indexOf("84일") >= 0 && txt(entry).indexOf("415개 학습 블록") >= 0 && txt(entry).indexOf("완료 0/84일") >= 0, txt(entry));
    var rb = byId("rdTodayBanner");
    check("v33 오늘 화면 — 리얼딜 팩 배너", !!rb && txt(rb).indexOf("리얼딜 팩") >= 0 && txt(rb).indexOf("내 스토리 0/16 주제") >= 0 && txt(rb).indexOf("로드맵 0% (0/44주)") >= 0, txt(rb));
    check("v33 더 배우기 타일 — 리얼딜·통합 편성표", collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("나를 말하는 영어 · 리얼딜") >= 0; }).length === 1 && collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("통합 편성표") >= 0; }).length === 1);
    check("v33 진입 통계 — 편성표 415블록 · 리얼딜 16주제", g.KingApp.schedule33Stats().blocks === 415 && g.KingApp.schedule33Stats().days === 84 && g.KingApp.realdeal33Stats().topics === 16 && g.KingApp.realdeal33Stats().roadTotal === 44, JSON.stringify(g.KingApp.schedule33Stats()));

    // --- 4) 편성표: 전체 한눈에 보기 ---
    clickNode(entry, "통합 편성표 카드");
    check("v33 편성표 열림 — 전체 한눈에 보기 · 매트릭스 12행 · 요약 카드 4", ui.view === "schedule33" && SC.debug().view === "overview" && byClass("ss-matrix-row").length === 12 && byClass("ss-sum-card").length === 4 && !!byId("ssOverviewTitle") && txt(byId("ssOverallLine")).indexOf("0 / 84일") >= 0 && byId("ssOverviewBtn").className.indexOf("is-active") >= 0);
    check("v33 편성표 — 배포예정 배지 없음 · 출처 앱 열기 버튼", byClass("badge").length === 0 && byClass("ss-matrix-go").length === 12 && !!byId("ssGo-elem-beginner") && !!byId("ssGo-adult-advanced"));

    // --- 5) 편성표: 트랙 · 체크 · 전환 ---
    clickNode(byId("ssGo-elem-beginner"), "초등 초급 편성표 보기");
    check("v33 트랙 열림 — 제목·7일 카드·26블록·핵심 기능 5", SC.debug().view === "track" && SC.debug().trackId === "elem-beginner" && txt(byId("ssTrackTitle")) === "첫 소리와 첫 문장" && byClass("ss-day-card").length === 7 && byClass("ss-block").length === 26 && byClass("ss-feature-card").length === 5 && txt(byClass("ss-metric")[0]).indexOf("하루 35~40분") >= 0);
    var todayIdx = SC.todayIndex();
    check("v33 오늘 요일 강조 — 오늘 칩 1개 · is-today 1개 · 오늘 완료 체크박스", byClass("ss-today-chip").length === 1 && byClass("is-today").length === 1 && byId("ssDayCard-" + todayIdx).className.indexOf("is-today") >= 0 && !!byId("ssTodayCheck") && txt(byId("ssTodayFocus")) === SD.TRACKS[0].days[todayIdx].focus);
    check("v33 블록마다 출처 앱 열기 버튼 — 26개", byClass("ss-block-go").length === 26 && !!byId("ssGoBlock-0-0") && txt(byId("ssGoBlock-0-0")).indexOf("킹링고") >= 0 && txt(byId("ssGoBlock-0-3")).indexOf("킹한자") >= 0);
    setCheck("ssDayCheck-2", true);
    check("v33 요일 완료 체크 — 1/7일 · 14% · 저장", txt(byId("ssProgressPct")) === "14%" && txt(byId("ssProgressCount")) === "1 / 7일 완료" && store.schedule33.get().checks["elem-beginner"].join(",") === "2" && byId("ssDayCard-2").className.indexOf("is-done") >= 0);
    setCheck("ssDayCheck-2", false);
    check("v33 요일 체크 해제 — 0/7일 · 0%", txt(byId("ssProgressPct")) === "0%" && store.schedule33.get().checks["elem-beginner"].length === 0);
    setCheck("ssTodayCheck", true);
    check("v33 오늘 완료 체크 — 오늘 요일 저장 · 1/7일", store.schedule33.get().checks["elem-beginner"].indexOf(todayIdx) >= 0 && txt(byId("ssProgressCount")) === "1 / 7일 완료", JSON.stringify(store.schedule33.get().checks));
    clickNode(byId("ssResetBtn"), "이번 주 체크 초기화");
    check("v33 체크 초기화 — 0/7일", txt(byId("ssProgressPct")) === "0%" && store.schedule33.get().checks["elem-beginner"].length === 0);
    clickNode(byId("ssPart-adult"), "성인 파트 탭");
    check("v33 파트 전환 — 성인 초급", SC.debug().trackId === "adult-beginner" && byId("ssPart-adult").className.indexOf("is-active") >= 0 && SC.debug().view === "track");
    clickNode(byId("ssLevel-advanced"), "고급 레벨 탭");
    check("v33 레벨 전환 — 성인 고급", SC.debug().trackId === "adult-advanced" && byId("ssLevel-advanced").className.indexOf("is-active") >= 0 && byClass("ss-day-card").length === 7 && txt(byId("ssTrackTitle")) === SD.trackById("adult-advanced").title);
    clickNode(byId("ssOverviewBtn"), "전체 한눈에 보기");
    check("v33 전체 보기 복귀 — 매트릭스 12행", SC.debug().view === "overview" && byClass("ss-matrix-row").length === 12);

    // --- 6) 편성표: 블록 → 출처 모듈 이동 ---
    clickNode(byId("ssGo-elem-beginner"), "초등 초급 다시 열기");
    clickNode(byId("ssGoBlock-0-0"), "합성 파닉스 블록 열기");
    check("v33 블록 이동 — 합성 파닉스 → April α 파닉스", ui.view === "april32" && PA.debug().view === "phonics");
    g.KingApp.openSchedule33();
    check("v33 편성표 재진입 — 전체 보기", ui.view === "schedule33" && SC.debug().view === "overview");
    SC.openTrack("elem-beginner");
    clickNode(byId("ssGoBlock-3-0"), "Steady365 블록 열기");
    check("v33 블록 이동 — Steady365 → Steady365 허브", ui.view === "steady31" && P31.debug().view === "hub");
    g.KingApp.openSchedule33();
    SC.openTrack("elem-advanced");
    clickNode(byId("ssGoBlock-4-1"), "리얼딜 블록 열기");
    check("v33 블록 이동 — 리얼딜 Z1 → 리얼딜 허브", ui.view === "realdeal33" && g.KingRealDeal33.debug().view === "hub");
    g.KingApp.openSchedule33();
    SC.openTrack("elem-intermediate");
    clickNode(byId("ssFeat-0"), "핵심 기능 카드 (원서 탭 즉시 번역 리더)");
    check("v33 핵심 기능 이동 — 원서 탭 번역 리더 → EWA 리더", ui.view === "ewa32" && g.KingEwa32.debug().view === "reader");

    // --- 7) 리얼딜: 허브 → 주제 → 스튜디오 ---
    g.KingApp.render();
    ui.view = "today"; g.KingApp.render();
    clickNode(byId("rdTodayBanner"), "리얼딜 배너");
    check("v33 리얼딜 허브 열림 — 히어로·카드 3", ui.view === "realdeal33" && PR.debug().view === "hub" && !!byId("rdHero") && byClass("rd-hub-card").length === 3 && txt(byId("rdHeroStories")).indexOf("0 / 16") >= 0 && txt(byId("rdHeroRoad")).indexOf("0 / 44주") >= 0);
    clickNode(byId("rdOpenBuilder"), "프리토킹 빌더 열기");
    check("v33 주제 목록 — 16개 카드", PR.debug().view === "topics" && byClass("rd-topic-card").length === 16 && !!byId("rdTopic-my-day") && !!byId("rdTopic-my-future"));
    clickNode(byId("rdTopic-my-day"), "내 하루 주제");
    check("v33 스튜디오 열림 — 4단계·템플릿 5·꼬리 질문 3", PR.debug().view === "studio" && PR.debug().topicId === "my-day" && byClass("rd-step").length === 4 && byClass("rd-template").length === 5 && byClass("rd-follow").length === 3 && !!byId("rdKeywords") && !!byId("rdDraft") && store.realdeal33.get().activeTopic === "my-day");
    clickNode(byId("rdBuild"), "빈 키워드로 초안 시도");
    check("v33 빈 키워드 → 안내만", txt(byId("rdBuildMsg")).indexOf("키워드") >= 0 && String(byId("rdDraft").value) === "");
    clickNode(byId("rdExampleFill"), "예시 키워드로 채우기");
    check("v33 예시 키워드 5개 채움", String(byId("rdKeywords").value).indexOf("6시 기상") >= 0 && store.realdeal33.get().stories["my-day"].keywords === "6시 기상, 커피 한 잔, 회사 업무, 저녁 산책, 가족과 저녁");
    clickNode(byId("rdBuild"), "초안 만들기 (5개 키워드)");
    var d5 = store.realdeal33.get().stories["my-day"].draft.split("\n");
    check("v33 초안 빌더 — 5키워드 → 5문장 · 템플릿 반영", d5.length === 5 && d5[0] === "My day usually starts with 6시 기상." && d5[4] === "My favorite moment of the day is 가족과 저녁." && txt(byId("rdBuildMsg")).indexOf("5문장") >= 0 && String(byId("rdDraft").value).indexOf("My day usually starts with") >= 0 && txt(byId("rdDraftCount")).indexOf("5문장") >= 0);
    setInput("rdKeywords", "6시 기상, 커피 한 잔, 회사 업무");
    clickNode(byId("rdBuild"), "3키워드로 초안 만들기");
    var d3 = store.realdeal33.get().stories["my-day"].draft.split("\n");
    check("v33 초안 빌더 — 3키워드 → 3문장", d3.length === 3 && d3[2] === "Most of my daytime goes to 회사 업무." && txt(byId("rdDraftCount")).indexOf("3문장") >= 0 && byId("rdStep-1").className.indexOf("is-on") >= 0);
    clickNode(byId("rdSampleBtn"), "예시 답안 보기");
    check("v33 예시 답안 토글", !!byId("rdSample") && txt(byId("rdSample")).indexOf("6 a.m. alarm") >= 0);
    clickNode(byId("rdSampleBtn"), "예시 답안 숨기기");
    check("v33 예시 답안 숨김", !byId("rdSample"));

    // --- 8) 1분 독백 타이머 · 따라 말하기 · 꼬리 질문 ---
    var xpBeforeTimer = store.get().xp;
    clickNode(byId("rdTimerStart"), "1분 타이머 시작");
    check("v33 1분 타이머 시작 — 60초", PR.debug().timer.running === true && PR.debug().timer.remaining === 60 && txt(byId("rdTimer")) === "01:00");
    PR.advanceTimer(20);
    check("v33 타이머 진행 — 40초 · 남은 시간 안내", PR.debug().timer.remaining === 40 && txt(byId("rdTimer")) === "00:40" && txt(byId("rdTimerMsg")).indexOf("40초") >= 0);
    PR.advanceTimer(40);
    check("v33 1분 독백 완료 — 기록·+10XP·단계 완료", PR.debug().timer.finished === true && store.realdeal33.get().stories["my-day"].monoDone === true && store.realdeal33.get().stories["my-day"].monoSeconds === 60 && store.get().xp === xpBeforeTimer + 10 && !!byId("rdMonoDone") && byId("rdStep-2").className.indexOf("is-on") >= 0, JSON.stringify(PR.debug().timer));
    clickNode(byId("rdShadow-0"), "따라 말하기 1");
    clickNode(byId("rdShadow-1"), "따라 말하기 2");
    check("v33 따라 말하기 2/3 — 아직 단계 전", txt(byId("rdShadowCount")) === "따라 말하기 2 / 3" && byId("rdShadow-0").getAttribute("aria-pressed") === "true" && byId("rdStep-3").className.indexOf("is-on") < 0 && store.realdeal33.get().stories["my-day"].shadow["1"] === true);
    clickNode(byId("rdShadow-2"), "따라 말하기 3");
    check("v33 따라 말하기 3/3 — 단계 완료", txt(byId("rdShadowCount")) === "따라 말하기 3 / 3" && byId("rdStep-3").className.indexOf("is-on") >= 0);
    clickNode(byId("rdShadow-1"), "따라 말하기 2 해제");
    check("v33 따라 말하기 해제 — 2/3", txt(byId("rdShadowCount")) === "따라 말하기 2 / 3" && byId("rdStep-3").className.indexOf("is-on") < 0);
    clickNode(byId("rdShadow-1"), "따라 말하기 2 다시 체크");
    setInput("rdAns-0", "I feel most energetic in the morning.");
    setInput("rdAns-1", "I want more time in the evening.");
    check("v33 꼬리 질문 답변 2/3 — 자동 저장", txt(byId("rdAnsCount")) === "꼬리 질문 답변 2 / 3" && store.realdeal33.get().stories["my-day"].answers["0"].indexOf("energetic") >= 0 && byId("rdStep-4").className.indexOf("is-on") < 0);
    setInput("rdAns-2", "On weekends I sleep a little longer.");
    check("v33 꼬리 질문 3/3 — 4단계 모두 완료", txt(byId("rdAnsCount")) === "꼬리 질문 답변 3 / 3" && byId("rdStep-4").className.indexOf("is-on") >= 0 && byClass("rd-step").filter(function (n) { return n.className.indexOf("is-on") >= 0; }).length === 4 && txt(byId("rdStatus")).indexOf("꼬리 답변 3/3") >= 0);

    // --- 9) 내 스토리 저장 · 보관함 ---
    var xpBeforeSave = store.get().xp;
    clickNode(byId("rdSaveStory"), "내 스토리 저장");
    check("v33 내 스토리 저장 — savedAt·+10XP·메시지", store.realdeal33.get().stories["my-day"].savedAt === dt.dateKey() && store.get().xp === xpBeforeSave + 10 && txt(byId("rdSaveMsg")).indexOf("내 스토리에 저장") >= 0);
    clickNode(byId("rdStudioStories"), "내 스토리 보관함");
    check("v33 내 스토리 보관함 — 1편", PR.debug().view === "stories" && byClass("rd-story-card").length === 1 && !!byId("rdStory-my-day") && txt(byId("rdStoriesCount")) === "1편 저장됨" && txt(byId("rdStory-my-day")).indexOf("따라 말하기 3/3") >= 0);
    clickNode(byId("rdStoriesBack"), "허브로");
    check("v33 허브 통계 갱신 — 내 스토리 1/16", txt(byId("rdHeroStories")) === "내 스토리 1 / 16 주제");
    clickNode(byId("rdOpenStories"), "보관함 다시 열기");
    clickNode(byId("rdStoryDel-my-day"), "스토리 삭제");
    check("v33 스토리 삭제 — 빈 보관함", store.realdeal33.get().stories["my-day"] === undefined && !!byId("rdStoriesEmpty") && txt(byId("rdStoriesCount")) === "0편 저장됨");
    clickNode(byId("rdStoriesBack"), "허브로");

    // --- 10) 12개월 로드맵 ---
    clickNode(byId("rdOpenRoadmap"), "로드맵 열기");
    check("v33 로드맵 — 3단계·44주·복습 마커 11개", PR.debug().view === "roadmap" && byClass("rd-stage").length === 3 && byClass("rd-week").length === 44 && byClass("rd-review-mark").length === 11 && txt(byId("rdRoadPct")) === "0%" && txt(byId("rdRoadCount")).indexOf("0 / 44주") >= 0 && txt(byId("rdStageMeta-z1")).indexOf("3개월") >= 0 && txt(byId("rdStageMeta-z1")).indexOf("50강") >= 0 && txt(byId("rdStageMeta-s2")).indexOf("80강") >= 0);
    check("v33 로드맵 단계 이름 — ZERO TO ONE · SPEAKING 1.0 · SPEAKING 2.0", txt(byId("rdStage-z1")).indexOf("ZERO TO ONE") >= 0 && txt(byId("rdStage-s1")).indexOf("SPEAKING 1.0") >= 0 && txt(byId("rdStage-s2")).indexOf("SPEAKING 2.0") >= 0 && byId("rdWeek-z1-1").className.indexOf("is-next") >= 0);
    clickNode(byId("rdWeek-z1-1"), "Z1 1주차 체크");
    check("v33 주차 체크 — 2%·1/44주·4/210강·저장", store.realdeal33.get().roadmap.z1["1"] === dt.dateKey() && txt(byId("rdRoadPct")) === "2%" && txt(byId("rdRoadCount")).indexOf("1 / 44주") >= 0 && txt(byId("rdRoadCount")).indexOf("4 / 210강") >= 0 && txt(byId("rdStageCount-z1")) === "1 / 12주" && byId("rdWeek-z1-1").className.indexOf("is-done") >= 0 && byId("rdWeek-z1-2").className.indexOf("is-next") >= 0);
    clickNode(byId("rdWeek-z1-4"), "Z1 4주차(복습) 체크");
    check("v33 복습 주차 체크 — 5%·2/12주·8강", txt(byId("rdRoadPct")) === "5%" && txt(byId("rdStageCount-z1")) === "2 / 12주" && txt(byId("rdStagePct-z1")) === "17%" && txt(byId("rdRoadCount")).indexOf("8 / 210강") >= 0 && txt(byId("rdStageLessons-z1")).indexOf("8 / 50강") >= 0 && byId("rdWeek-z1-4").className.indexOf("is-review") >= 0 && byId("rdWeek-z1-4").className.indexOf("is-done") >= 0);
    check("v33 로드맵 통계 — 2주·8강", PR.stats().roadDone === 2 && PR.stats().lessonsDone === 8 && PR.stats().roadTotal === 44 && PR.stats().roadPct === 5);
    clickNode(byId("rdStageReset-z1"), "Z1 단계 초기화");
    check("v33 단계 초기화 — 0주", txt(byId("rdRoadPct")) === "0%" && Object.keys(store.realdeal33.get().roadmap.z1).length === 0);
    clickNode(byId("rdWeek-s1-1"), "S1 1주차 체크");
    clickNode(byId("rdWeek-s2-16"), "S2 16주차 체크");
    check("v33 S1·S2 주차 체크 — 5%·10/210강", txt(byId("rdRoadPct")) === "5%" && txt(byId("rdRoadCount")).indexOf("10 / 210강") >= 0 && txt(byId("rdStageCount-s1")) === "1 / 16주" && txt(byId("rdStageCount-s2")) === "1 / 16주");

    // --- 11) A4 나의 학습 로드맵 인쇄 ---
    clickNode(byId("rdRoadPrint"), "A4 로드맵 인쇄");
    check("v33 A4 로드맵 인쇄 뷰 — 3단계·44주·요약·완료 표시", ui.view === "realdeal33Print" && document.body.getAttribute("data-screen") === "realdeal33Print" && !!byId("rdPaper") && byClass("rd-p-stage").length === 3 && byClass("rd-p-week").length === 44 && txt(byId("rdPaperTitle")).indexOf("12개월 학습 로드맵") >= 0 && txt(byId("rdPaperSummary")).indexOf("5%") >= 0 && !!byId("rdPWeek-s2-16") && byId("rdPWeek-s2-16").className.indexOf("is-done") >= 0 && byClass("rd-p-week").filter(function (n) { return n.className.indexOf("is-review") >= 0; }).length === 11 && !!byId("rdPrintDo") && !!byId("rdPrintBack"));
    clickNode(byId("rdPrintBack"), "로드맵으로 복귀");
    check("v33 인쇄 뷰 → 로드맵 복귀", ui.view === "realdeal33" && PR.debug().view === "roadmap");

    // --- 12) A4 편성표 인쇄 ---
    g.KingApp.openSchedule33();
    SC.openTrack("elem-beginner");
    clickNode(byId("ssPrintBtn"), "A4 편성표 인쇄");
    check("v33 A4 편성표 인쇄 뷰 — 7일·26블록·트랙 선택", ui.view === "schedule33Print" && document.body.getAttribute("data-screen") === "schedule33Print" && !!byId("ssPaper") && byClass("ss-p-day").length === 7 && byClass("ss-p-block").length === 26 && txt(byId("ssPaperTitle")).indexOf("초등 · 초급") >= 0 && txt(byId("ssPaperGoal")).indexOf("합성 파닉스") >= 0 && !!byId("ssPrintTrack") && !!byId("ssPrintDo") && !!byId("ssPrintBack"));
    var sel = byId("ssPrintTrack"); sel.value = "adult-advanced"; sel.dispatch("change", { target: sel });
    check("v33 인쇄 트랙 전환 — 성인 고급 · 37블록", SC.debug().printTrack === "adult-advanced" && txt(byId("ssPaperTitle")).indexOf("성인 · 고급") >= 0 && byClass("ss-p-day").length === 7 && byClass("ss-p-block").length === 37);
    clickNode(byId("ssPrintBack"), "편성표로 복귀");
    check("v33 인쇄 뷰 → 편성표 복귀", ui.view === "schedule33" && SC.debug().view === "track" && SC.debug().trackId === "elem-beginner");

    // --- 13) 깨진 저장값 정규화 ---
    g.localStorage.setItem("kinglingo.state.v1", JSON.stringify({
      realdeal33: {
        stories: { "my-day": { keywords: 5, draft: "hi", shadow: { "0": true, "9": true, "x": true }, answers: { "0": "ok", "5": "no" }, monoDone: 1, monoSeconds: -3, savedAt: "bad" } },
        roadmap: { z1: { "1": "2026-01-02", "99": "2026-01-02", "x": "y" }, s2: { "16": "bad" } }
      },
      schedule33: { checks: { "elem-beginner": [2, 2, 9, "x", -1], "": [1] }, lastTrack: 123 }
    }));
    store.load();
    var nst = store.get();
    check("v33 깨진 리얼딜 상태 정규화 — 스토리·로드맵", nst.realdeal33.stories["my-day"].draft === "hi" && nst.realdeal33.stories["my-day"].keywords === "" && Object.keys(nst.realdeal33.stories["my-day"].shadow).join(",") === "0" && Object.keys(nst.realdeal33.stories["my-day"].answers).join(",") === "0" && nst.realdeal33.stories["my-day"].savedAt === null && nst.realdeal33.stories["my-day"].monoSeconds === 0 && nst.realdeal33.roadmap.z1["1"] === "2026-01-02" && nst.realdeal33.roadmap.z1["99"] === undefined && nst.realdeal33.roadmap.s2["16"] === null, JSON.stringify(nst.realdeal33.stories["my-day"]));
    check("v33 깨진 편성표 상태 정규화 — 체크 정렬·중복 제거·빈 키 제외", nst.schedule33.checks["elem-beginner"].join(",") === "2" && nst.schedule33.checks[""] === undefined && nst.schedule33.lastTrack === null, JSON.stringify(nst.schedule33.checks));
    store.resetAll(); SC.reset(); PR.reset();
    ui.view = "today"; g.KingApp.render();
    check("v33 초기화 후 배너·카드 0으로", txt(byId("rdTodayBanner")).indexOf("내 스토리 0/16") >= 0 && txt(byId("rdTodayBanner")).indexOf("로드맵 0%") >= 0 && txt(byId("ssTodayCard")).indexOf("완료 0/84일") >= 0);
  }


  /* ---------- v34 말해보카 팩 + 마이티쳐 심화 (MRI급 서술형 진단 · 학습 습관 데이터 코칭) ---------- */
  function v34Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var dt = g.KingCore;
    var Gm = g.KING_GRAMMAR;
    var MH = g.KING_MALHAE34;
    var MA = g.KingMalhae34;

    // --- 1) 서술형 문법 문항 확충 (25 → 47) ---
    check("v34 서술형 문법 40문장 이상 — 47문장(기초 15·중급 16·고급 16)", Gm.items.length === 47 && Gm.itemsOf("foundation").length === 15 && Gm.itemsOf("essence").length === 16 && Gm.itemsOf("master").length === 16, Gm.items.length);
    var badItems = Gm.items.filter(function (it) {
      return !it.id || !it.ko || !it.hint || !it.rule || !it.model || !it.modelKo ||
        !Array.isArray(it.answer) || it.answer.length < 3 ||
        !Array.isArray(it.traps) || it.traps.length < 1 || !it.traps.every(function (t) { return t.chip && t.why; }) ||
        !Array.isArray(it.tags) || !it.tags.length;
    });
    check("v34 문항마다 함정 칩·1:1 이유·문법 태그", badItems.length === 0, badItems.map(function (it) { return it.id; }).join(","));
    var itIds = {}, dup = 0;
    Gm.items.forEach(function (it) { if (itIds[it.id]) dup += 1; itIds[it.id] = 1; });
    check("v34 문항 ID 중복 0 · 새 문항 22개(g-f10~15·g-e9~16·g-m9~16)", dup === 0 && ["g-f10", "g-f15", "g-e9", "g-e16", "g-m9", "g-m16"].every(function (id) { return !!Gm.byId(id); }) && Gm.byId("g-f10").stage === "foundation" && Gm.byId("g-e16").stage === "essence" && Gm.byId("g-m16").stage === "master");
    var tagSet = {};
    Gm.items.forEach(function (it) { it.tags.forEach(function (t) { tagSet[t] = 1; }); });
    check("v34 문법 태그 — 시제·관사·수일치·전치사·조동사·to부정사 포함", ["시제", "관사", "수일치", "전치사", "조동사", "to부정사", "부정", "가정법", "관계사", "수동태"].every(function (t) { return !!tagSet[t]; }), Object.keys(tagSet).join(","));
    check("v34 새 문항 함정 이유 확인 — g-e16(passive) · g-m11(subjunctive)", Gm.byId("g-e16").traps.some(function (t) { return t.chip === "were" && t.why.indexOf("단수") >= 0; }) && Gm.byId("g-m11").traps.some(function (t) { return t.chip === "was" && t.why.indexOf("were") >= 0; }));

    // --- 2) MRI급 서술형 진단 데이터 ---
    check("v34 MRI 진단 — 8영역 · 대표 10문항", Gm.mriDomains.length === 8 && Gm.mriItems().length === 10 && Gm.mriItems().every(function (e) { return !!e.item && !!e.domain && !!e.domainKo; }));
    var domCov = {};
    Gm.mriItems().forEach(function (e) { domCov[e.domain] = (domCov[e.domain] || 0) + 1; });
    check("v34 MRI 진단 10문항이 8영역 모두 포함", Gm.mriDomains.every(function (d) { return domCov[d.id] >= 1; }), JSON.stringify(domCov));
    check("v34 영역별 집중 훈련 문장 — 영역마다 2문장 이상", Gm.mriDomains.every(function (d) { return Gm.domainItems(d.id).length >= 2; }), Gm.mriDomains.map(function (d) { return d.id + ":" + Gm.domainItems(d.id).length; }).join(","));
    var sumAll = Gm.mriSummary(Gm.mriItems().map(function (e) { return { domain: e.domain, ok: true }; }));
    var sumBad = Gm.mriSummary(Gm.mriItems().map(function (e) { return { domain: e.domain, ok: e.id !== "g-f1" }; }));
    check("v34 MRI 요약 — 만점 100점 Lv.5 / 1개 틀리면 90점 Lv.4 · 취약 be동사", sumAll.score === 100 && sumAll.level === 5 && sumAll.weak.length === 0 && sumBad.correct === 9 && sumBad.score === 90 && sumBad.level === 4 && sumBad.weak[0] === "be" && sumBad.domains.filter(function (d) { return d.id === "be"; })[0].accuracy === 0 && sumBad.domains.filter(function (d) { return d.id === "verb"; })[0].accuracy === 100, JSON.stringify({ score: sumBad.score, level: sumBad.level, weak: sumBad.weak }));

    // --- 3) 말해보카 데이터 ---
    check("v34 CEFR 5밴드(1~30) — A1/A2/B1/B2/C1", MH.CEFR_BANDS.length === 5 && MH.CEFR_BANDS[0].cefr === "A1" && MH.CEFR_BANDS[4].cefr === "C1" && MH.cefrOf(1) === "A1" && MH.cefrOf(4) === "A1" && MH.cefrOf(5) === "A2" && MH.cefrOf(10) === "A2" && MH.cefrOf(11) === "B1" && MH.cefrOf(18) === "B1" && MH.cefrOf(19) === "B2" && MH.cefrOf(25) === "B2" && MH.cefrOf(26) === "C1" && MH.cefrOf(30) === "C1");
    check("v34 예상 어휘량 — 레벨 오르면 단조 증가(300~12,000)", MH.vocabEstimate(1) === 300 && MH.vocabEstimate(30) === 12000 && MH.vocabEstimate(15) > MH.vocabEstimate(10) && MH.vocabEstimate(24) > MH.vocabEstimate(18) && MH.vocabEstimate(14) === 3550, MH.vocabEstimate(14));
    var vbBands = {};
    MH.VOCAB_BANK.forEach(function (w) { vbBands[w.level] = (vbBands[w.level] || 0) + 1; });
    check("v34 어휘 측정 문제 은행 — 60단어(10밴드×6) · 보기 3개", MH.VOCAB_BANK.length === 60 && Object.keys(vbBands).length === 10 && Object.keys(vbBands).every(function (k) { return vbBands[k] === 6; }) && MH.VOCAB_BANK.every(function (w) { return w.id && w.word && w.ko && w.level >= 1 && w.level <= 30 && w.cefr === MH.cefrOf(w.level) && Array.isArray(w.wrong) && w.wrong.length === 3 && w.wrong.indexOf(w.ko) < 0; }));
    var cbLevels = {};
    MH.CLOZE_BANK.forEach(function (c) { cbLevels[c.level] = (cbLevels[c.level] || 0) + 1; });
    check("v34 빈칸 퀴즈 문제 은행 — 40문장 · 보기 4개 중복 0", MH.CLOZE_BANK.length === 40 && Object.keys(cbLevels).length === 10 && Object.keys(cbLevels).every(function (k) { return cbLevels[k] === 4; }) && MH.CLOZE_BANK.every(function (c) { return c.id && c.word && c.ko && c.sentence.indexOf("___") >= 0 && c.cefr === MH.cefrOf(c.level) && c.wrong.length === 3 && c.wrong.indexOf(c.word) < 0 && c.wrong.filter(function (x, i, a) { return a.indexOf(x) === i; }).length === 3; }));
    var wqTags = {};
    MH.WORD_QUIZ.forEach(function (q) { wqTags[q.tag] = (wqTags[q.tag] || 0) + 1; });
    check("v34 카드 배열 문법 — 24문항 · 12태그 × 2문항", MH.WORD_QUIZ.length === 24 && Object.keys(MH.GRAMMAR_TAGS).length === 12 && Object.keys(wqTags).length === 12 && Object.keys(wqTags).every(function (k) { return wqTags[k] === 2; }) && MH.WORD_QUIZ.every(function (q) { return q.answer.length >= 3 && q.traps.length >= 1 && q.rule && q.ko && q.traps.every(function (t) { return t.chip && t.why && q.answer.indexOf(t.chip) < 0; }); }));
    check("v34 카드 배열 12태그 — 시제·관사·수일치·전치사·조동사·to부정사 포함", ["시제", "관사", "수일치", "전치사", "조동사", "to부정사", "동명사", "수동태", "관계사", "가정법", "비교", "의문문 어순"].every(function (t) { return Object.keys(MH.GRAMMAR_TAGS).some(function (k) { return MH.GRAMMAR_TAGS[k] === t; }); }));
    check("v34 주간 리그 티어 — 브론즈→실버→골드→다이아→마스터", MH.LEAGUES.map(function (l) { return l.name; }).join(",") === "브론즈,실버,골드,다이아,마스터" && MH.leagueOf(0).name === "브론즈" && MH.leagueOf(199).name === "브론즈" && MH.leagueOf(200).name === "실버" && MH.leagueOf(500).name === "골드" && MH.leagueOf(1000).name === "다이아" && MH.leagueOf(1800).name === "마스터" && MH.leagueOf(1800).next === null && MH.leagueOf(1800).pct === 100 && MH.leagueOf(200).toNext === 300 && MH.leagueOf(200).pct === 0 && MH.leagueOf(500).idx === 2);
    check("v34 캐릭터 성장 — 알→병아리→탐험가→챔프→전설", MH.CHARACTERS.map(function (c) { return c.name; }).join(",") === "알,병아리,탐험가,챔프,전설" && MH.characterOf(0).name === "알" && MH.characterOf(99).name === "알" && MH.characterOf(100).name === "병아리" && MH.characterOf(300).name === "탐험가" && MH.characterOf(700).name === "챔프" && MH.characterOf(1500).name === "전설" && MH.characterOf(1500).next === null && MH.characterOf(1500).pct === 100 && MH.characterOf(200).toNext === 100 && MH.characterOf(200).pct === 50);
    var wk = MH.weekInfo();
    check("v34 주간 XP — 월요일 시작 7일 · 오늘 표시 1일", wk.days.length === 7 && new Date(wk.weekStart + "T00:00:00").getDay() === 1 && wk.days.filter(function (d) { return d.today; }).length === 1 && wk.days[wk.dow].today === true && wk.xp === wk.days.reduce(function (a, b) { return a + b.xp; }, 0) && wk.goal === 300);
    var pace = MH.virtualLeague({ dow: 3, xp: 120, goal: 300, days: wk.days });
    var meRow = pace.rows.filter(function (r) { return r.me; })[0];
    check("v34 가상 리그 페이스메이커 — 6명(가상 5+나)·정직 표기", pace.rows.length === 6 && pace.total === 6 && !!meRow && meRow.name.indexOf("나") >= 0 && pace.rows.filter(function (r) { return r.virtual; }).length === 5 && pace.rows.filter(function (r) { return r.virtual; }).every(function (r) { return r.name.indexOf("가상") >= 0; }) && pace.virtual === true && pace.rank >= 1 && pace.rank <= 6 && pace.topPct >= 1 && pace.topPct <= 100 && meRow.goal === 300 && pace.rows[0].xp >= pace.rows[1].xp, JSON.stringify(pace.rows.map(function (r) { return r.xp; })));

    // --- 4) 오늘 화면 진입 → 말해보카 허브 ---
    store.resetAll();
    MA.reset();
    ui.view = "today"; g.KingApp.render();
    var tile = collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("말해보카 어휘·리그") >= 0; })[0];
    check("v34 더 배우기 타일 — 말해보카 어휘·리그", !!tile && txt(tile).indexOf("Lv.8 A2") >= 0 && txt(tile).indexOf("이번 주 0 XP") >= 0 && txt(tile).indexOf("브론즈") >= 0 && txt(tile).indexOf("알") >= 0, txt(tile));
    check("v34 진입 통계 — Lv.8 A2 · 브론즈 · 알", g.KingApp.malhae34Stats().level === 8 && g.KingApp.malhae34Stats().cefr === "A2" && g.KingApp.malhae34Stats().tier === "브론즈" && g.KingApp.malhae34Stats().charName === "알");
    clickNode(tile, "말해보카 타일");
    check("v34 말해보카 허브 열림 — 히어로·탭 4", ui.view === "malhae34" && !!byId("mhHero") && byClass("mh-tab").length === 4 && byId("mhTab-vocab").className.indexOf("is-active") >= 0 && txt(byId("mhHeroLevel")).indexOf("Lv.8 · A2") >= 0 && !!byId("mhVocabIntro") && byClass("mh-cefr-seg").length === 5 && byClass("mh-cefr-seg").filter(function (n) { return n.className.indexOf("is-on") >= 0; }).length === 1);

    // --- 5) 20문제 어휘력 측정 (적응형) ---
    var xp0 = store.get().xp;
    clickNode(byId("mhVocabStart"), "20문제 측정 시작");
    check("v34 어휘 측정 시작 — 1/20 · Lv.8 · 보기 4", MA.debug().vocab.phase === "run" && MA.debug().vocab.idx === 0 && txt(byId("mhVocabCount")) === "1 / 20" && txt(byId("mhVocabLevel")).indexOf("Lv.8") >= 0 && byClass("mh-opt").length === 4, txt(byId("mhVocabLevel")));
    var askedIds = {}, okCount = 0, badStep = false, sawAdapt = false, lastEst = 8;
    for (var qi = 0; qi < 20; qi++) {
      var vd = MA.debug().vocab;
      var cur = vd.current;
      var okWant = cur.level <= 13;
      var pick = -1;
      for (var oi = 0; oi < vd.choices.length; oi++) {
        if ((vd.choices[oi] === cur.ko) === okWant) { pick = oi; break; }
      }
      if (askedIds[cur.id]) badStep = true;
      askedIds[cur.id] = 1;
      clickNode(byId("mhVocabOpt-" + pick), "보기 " + pick);
      if (byId("mhVocabOpt-" + pick).disabled !== true) badStep = true;
      if (!byId("mhVocabFb")) badStep = true;
      var estNow = MA.debug().vocab.est;
      if (estNow !== lastEst) sawAdapt = true;
      if (okWant && estNow !== Math.min(30, lastEst + 3)) badStep = true;
      if (!okWant && estNow !== Math.max(1, lastEst - 3)) badStep = true;
      lastEst = estNow;
      if (okWant) okCount += 1;
      clickNode(byId("mhVocabNext"), qi === 19 ? "결과 보기" : "다음 문제");
    }
    var vr = MA.debug().vocab.result;
    check("v34 어휘 측정 20문제 — 중복 0 · 매 문제 피드백 · 적응형 ±3", badStep === false && sawAdapt === true && Object.keys(askedIds).length === 20 && byId("mhVocabRun") === null && byId("mhVocabResult") !== null);
    check("v34 어휘 측정 결과 — Lv.14 · B1 · 예상 3,750단어 · 저장", !!vr && vr.asked === 20 && vr.correct === okCount && vr.level === 14 && vr.cefr === "B1" && vr.estimate === 3550 && vr.accuracy === Math.round(okCount / 20 * 100) && store.malhae34.get().level === 14 && store.malhae34.get().vocabTest.level === 14 && store.malhae34.get().vocabTest.cefr === "B1" && store.malhae34.get().vocabHistory.length === 1 && store.get().xp === xp0 + 20, JSON.stringify(vr));
    check("v34 CEFR 게이지 — 레벨 30칸 중 14칸 · CEFR 1칸 활성 · 라벨", txt(byId("mhVocabLevelNum")) === "Lv.14" && txt(byId("mhVocabCefr")).indexOf("B1") >= 0 && txt(byId("mhVocabEstimate")).indexOf("3,550") >= 0 && txt(byId("mhVocabAcc")).indexOf(" / 20") >= 0 && byClass("mh-gauge-tick").length === 30 && byClass("mh-gauge-tick").filter(function (n) { return n.className.indexOf("is-on") >= 0; }).length === 14 && byClass("mh-cefr-seg").filter(function (n) { return n.className.indexOf("is-on") >= 0; }).length === 1 && txt(byClass("mh-cefr-seg").filter(function (n) { return n.className.indexOf("is-on") >= 0; })[0]).indexOf("B1") >= 0 && txt(byId("mhHeroLevel")).indexOf("Lv.14 · B1") >= 0, txt(byId("mhVocabLevelNum")));

    // --- 6) 실시간 레벨 조절 빈칸 퀴즈 ---
    clickNode(byId("mhVocabToCloze"), "빈칸 퀴즈로 이동");
    var cd0 = MA.debug().cloze;
    var lv0 = store.malhae34.get().level;
    check("v34 빈칸 퀴즈 열림 — 현재 레벨 표시 · 보기 4", ui.view === "malhae34" && MA.debug().tab === "cloze" && !!byId("mhCloze") && !!cd0.current && byClass("mh-opt").length === 4 && txt(byId("mhClozeLevel")).indexOf("Lv." + lv0) >= 0 && txt(byId("mhClozeKo")).indexOf(cd0.current.ko) >= 0, txt(byId("mhClozeLevel")));
    var wrongIdx = -1;
    cd0.choices.forEach(function (c, i) { if (c !== cd0.current.word && wrongIdx < 0) wrongIdx = i; });
    clickNode(byId("mhClozeOpt-" + wrongIdx), "빈칸 퀴즈 오답");
    check("v34 빈칸 퀴즈 오답 — 레벨 −1 · 복습 큐 자동 등록", store.malhae34.get().level === lv0 - 1 && MA.debug().cloze.result.ok === false && txt(byId("mhClozeFb")).indexOf("복습 큐에 담았어요") >= 0 && txt(byId("mhClozeLevel")).indexOf("Lv." + (lv0 - 1)) >= 0 && store.sip.all().some(function (it) { return it.source === "malhae34" && it.id === "mh-cloze-" + cd0.current.id; }) && byId("mhClozeOpt-" + wrongIdx).className.indexOf("is-wrong") >= 0);
    clickNode(byId("mhClozeNext"), "다음 빈칸 문제");
    var cd1 = MA.debug().cloze;
    var rightIdx = -1;
    cd1.choices.forEach(function (c, i) { if (c === cd1.current.word && rightIdx < 0) rightIdx = i; });
    var xpC = store.get().xp;
    clickNode(byId("mhClozeOpt-" + rightIdx), "빈칸 퀴즈 정답");
    check("v34 빈칸 퀴즈 정답 — 레벨 +1 원복 · +2 XP", store.malhae34.get().level === lv0 && MA.debug().cloze.result.ok === true && txt(byId("mhClozeFb")).indexOf("정답") >= 0 && store.get().xp === xpC + 2 && store.malhae34.get().cloze.asked === 2 && store.malhae34.get().cloze.right === 1 && txt(byId("mhClozeStat")).indexOf("2문제 · 1정답") >= 0, txt(byId("mhClozeStat")));
    check("v34 빈칸 퀴즈 — 레벨 밴드 CEFR 표시", txt(byId("mhClozeLevel")).indexOf("Lv." + lv0 + " · " + MH.cefrOf(lv0)) >= 0, txt(byId("mhClozeLevel")));

    // --- 7) 단어 카드 배열 문법 퀴즈 + 핀셋 재출제 ---
    clickNode(byId("mhTab-word"), "카드 배열 문법 탭");
    check("v34 카드 배열 문법 허브 — 빈 기록 안내 · 시작/핀셋/서술형 문법 버튼", MA.debug().tab === "word" && !!byId("mhWordHub") && !!byId("mhWordEmpty") && !!byId("mhWordStart") && !!byId("mhWordPin") && !!byId("mhWordToGrammar"));
    var xpW = store.get().xp;
    clickNode(byId("mhWordStart"), "카드 배열 5문항 시작");
    check("v34 카드 배열 시작 — 1/5 · 태그 칩 · 카드 더미", MA.debug().word.phase === "run" && MA.debug().word.setIds.length === 5 && txt(byId("mhWqCount")) === "1 / 5" && txt(byId("mhWqTag")).indexOf("문법 태그") >= 0 && byClass("mh-wq-chip").length >= 4, txt(byId("mhWqTag")));

    function tapWqChip(text) {
      var c = byClass("mh-wq-chip").filter(function (n) { return txt(n).trim() === text; })[0];
      if (c) c.click();
      return !!c;
    }
    function placeWordAnswers(exceptLast) {
      var w = MA.debug().word;
      var arr = w.item.answer;
      var n = exceptLast ? arr.length - 1 : arr.length;
      for (var i = 0; i < n; i++) tapWqChip(arr[i]);
    }
    var wBad = 0;
    for (var wi = 0; wi < 5; wi++) {
      var wd = MA.debug().word;
      if (wi === 0) {
        var trap = wd.order.filter(function (c) { return !c.ok; })[0];
        tapWqChip(trap.text);
        placeWordAnswers(true);
        clickNode(byId("mhWqCheck"), "카드 배열 오답 확인");
        var tagId0 = wd.item.tag;
        var wrongRec = store.malhae34.get().wordquiz.tags[tagId0];
        check("v34 카드 배열 오답 — 문법 태그 오답 집계 · 이유 표시", MA.debug().word.result.ok === false && !!wrongRec && wrongRec.wrong === 1 && txt(byId("mhWqFb")).indexOf("아직 안 맞아요") >= 0 && byClass("mh-reasons").length === 1 && txt(byId("mhWqFb")).indexOf("—") >= 0 && byId("mhWqNext") === null && wrongRec.right === 0, txt(byId("mhWqFb")).slice(0, 80));
        clickNode(byId("mhWqReset"), "다시 놓기");
        check("v34 카드 배열 다시 놓기 — 슬롯 비움 · 카드 복귀", MA.debug().word.slots.filter(function (s) { return !!s; }).length === 0 && byClass("mh-wq-chip").length === wd.order.length);
      }
      placeWordAnswers(false);
      clickNode(byId("mhWqCheck"), "카드 배열 확인");
      if (!MA.debug().word.result || !MA.debug().word.result.ok) wBad += 1;
      clickNode(byId("mhWqNext"), wi === 4 ? "세트 결과 보기" : "다음 문장");
    }
    check("v34 카드 배열 5문항 — 모두 정답 · 세트 결과", wBad === 0 && MA.debug().word.phase === "result" && !!byId("mhWqResult") && txt(byId("mhWqScore")).indexOf("4 / 5") >= 0 && MA.debug().word.sessionRight === 4 && MA.debug().word.sessionTotal === 5 && byClass("mh-wq-tag").length >= 1 && byId("mhWqPin") !== null && txt(byId("mhWqWeakNote")).indexOf("취약 문법 태그") >= 0, txt(byId("mhWqScore")));
    check("v34 카드 배열 기록 — 시도 6 · 정답 5 · XP +15 · 세트 1회", store.malhae34.get().wordquiz.asked === 6 && store.malhae34.get().wordquiz.right === 5 && store.malhae34.get().wordquiz.runs === 1 && store.get().xp === xpW + 15 && store.malhae34.weakTags(3)[0].wrong === 1, JSON.stringify(store.malhae34.get().wordquiz));
    var weakTag = store.malhae34.weakTags(3)[0].id;
    clickNode(byId("mhWqPin"), "취약 문법 핀셋 재출제");
    var pinDbg = MA.debug().word;
    var pinTags = {};
    pinDbg.setIds.forEach(function (id) { pinTags[MH.wordItemById(id).tag] = 1; });
    check("v34 취약 문법 핀셋 재출제 — 약한 태그만 출제", pinDbg.phase === "run" && pinDbg.pin === true && pinTags[weakTag] === 1 && Object.keys(pinTags).every(function (t) { return store.malhae34.get().wordquiz.tags[t] && store.malhae34.get().wordquiz.tags[t].wrong > 0; }) && txt(byId("mhWqCount")) === "1 / " + pinDbg.setIds.length, JSON.stringify(pinTags) + " " + pinDbg.setIds.join(","));
    MA.openTab("word");
    check("v34 카드 배열 허브 — 취약 태그 목록 표시", !!byId("mhWordHub") && byClass("mh-tag-row").length >= 1 && txt(byId("mhTagList")).indexOf(MH.tagName(weakTag)) >= 0);
    clickNode(byId("mhWordToGrammar"), "서술형 문법으로 이동");
    check("v34 카드 배열 → 서술형 문법 연결", ui.view === "grammar" && byClass("gm-row").length === 47 && byClass("gm-tab").length === 3 && !byId("gmFocusBanner"));

    // --- 8) 주간 리그 & 캐릭터 성장 보드 ---
    g.KingApp.openMalhae34();
    clickNode(byId("mhTab-league"), "주간 리그 탭");
    var wk2 = MH.weekInfo();
    var tier2 = MH.leagueOf(wk2.xp);
    var ch2 = MH.characterOf(store.get().xp);
    check("v34 주간 리그 보드 — 티어·이번 주 XP 37·주간 목표 300", MA.debug().tab === "league" && !!byId("mhLeague") && txt(byId("mhLeagueTier")) === tier2.name && txt(byId("mhLeagueXp")) === wk2.xp + " XP" && txt(byId("mhLeagueGoal")) === wk2.xp + " / 300 XP (" + Math.min(100, Math.round(wk2.xp / 300 * 100)) + "%)" && byClass("mh-tier").length === 5 && byClass("mh-tier").filter(function (n) { return n.className.indexOf("is-on") >= 0; }).length === 1 && byClass("mh-day-bar").length === 7 && wk2.xp === 37 && tier2.name === "브론즈", "xp=" + wk2.xp + " tier=" + tier2.name);
    check("v34 가상 리그 — 6행(가상 5+나) · 가상 표기 · 정직 안내", byClass("mh-pace-row").length === 6 && !!byId("mhPaceMe") && txt(byId("mhPaceNote")).indexOf("실제 다른 사용자") >= 0 && txt(byId("mhPaceNote")).indexOf("가상") >= 0 && txt(byId("mhPaceRank")).indexOf("가상") >= 0 && txt(byId("mhPaceRank")).indexOf("상위") >= 0 && byClass("mh-pace-row").filter(function (n) { return txt(n).indexOf("(가상)") >= 0; }).length === 5 && txt(byId("mhPaceRank")).indexOf("가상 리그 6명 중") >= 0, txt(byId("mhPaceRank")));
    check("v34 캐릭터 성장 보드 — 단계·진행 바·누적 XP·연속 학습", txt(byId("mhCharEmoji")) === ch2.emoji && txt(byId("mhCharName")) === ch2.name && byClass("mh-char-stage").length === 5 && byClass("mh-char-stage").filter(function (n) { return n.className.indexOf("is-on") >= 0; }).length === 1 && txt(byId("mhCharTotalXp")).indexOf("누적 학습 XP " + store.get().xp) >= 0 && txt(byId("mhCharStreak")).indexOf("연속 학습") >= 0 && byId("mhCharFill").getAttribute("style").indexOf("width:" + ch2.pct + "%") >= 0 && ch2.stage === 0 && txt(byId("mhCharNext")).indexOf("XP 남음") >= 0, JSON.stringify(ch2));

    // --- 9) 서술형 문법 학습 습관 기록 (힌트·시간·간격) ---
    ui.view = "grammar"; ui.grammarFocus = null; g.KingApp.render();
    check("v34 서술형 문법 탭 3종", byClass("gm-tab").length === 3 && !!byId("gmTab-learn") && !!byId("gmTab-mri") && !!byId("gmTab-habit") && byId("gmTab-learn").className.indexOf("is-active") >= 0);
    clickNode(byId("gmItem-g-f6"), "문장 g-f6 열기");
    check("v34 힌트 버튼 — 힌트는 눌러야 보임 · 문법 태그 칩", ui.view === "grammarItem" && !!byId("gmHintBtn") && !byId("gmHint") && byClass("gm-tag").length >= 2 && byClass("gm-tag").some(function (n) { return txt(n) === "부정"; }), byClass("gm-tag").map(txt).join(","));
    check("v34 문항 열기 기록 — 오늘 세트 시작", (function () { var r = store.grammar.habitReport(); return r.today.setStarted === true && r.today.attempts === 0; })());
    clickNode(byId("gmHintBtn"), "힌트 보기");
    check("v34 힌트 사용 기록 — 1회 · 힌트 표시", !!byId("gmHint") && txt(byId("gmHint")).indexOf("didn't") >= 0 && store.grammar.habit().hints === 1 && store.grammar.habit().daily[dt.dateKey()].hints === 1 && !byId("gmHintBtn"));
    ["I", "didn't", "watched", "the", "movie", "yesterday"].forEach(function (w) {
      var c = byClass("gm-chip").filter(function (n) { return txt(n).trim() === w; })[0];
      if (c) c.click();
    });
    clickNode(byId("gmCheck"), "확인(오답)");
    var hWrong = store.grammar.habitReport();
    check("v34 습관 기록 — 오답 시도 1 · 정답 0", hWrong.today.attempts === 1 && hWrong.today.correct === 0 && hWrong.today.accuracy === 0 && hWrong.today.itemsDone === 0);
    var wrongSlot = byClass("gm-slot").filter(function (n) { return txt(n).trim() === "watched"; })[0];
    if (wrongSlot) wrongSlot.click();
    var watch = byClass("gm-chip").filter(function (n) { return txt(n).trim() === "watch"; })[0];
    if (watch) watch.click();
    store.sip.shiftClock(25000);
    clickNode(byId("gmCheck"), "확인(정답)");
    store.sip.shiftClock(0);
    var hOk = store.grammar.habitReport();
    check("v34 습관 기록 — 정답 시도 2/정답 1 · 풀이 시간 기록", hOk.today.attempts === 2 && hOk.today.correct === 1 && hOk.today.accuracy === 50 && hOk.today.itemsDone === 1 && hOk.today.ms >= 24000 && hOk.totals.solveCount === 1 && hOk.totals.avgSolveSec >= 24 && hOk.totals.avgSolveSec <= 30, JSON.stringify(hOk.today));
    store.sip.shiftClock(40000);
    clickNode(byId("gmNext"), "다음 문장");
    store.sip.shiftClock(0);
    check("v34 습관 기록 — 문항 간 휴식 간격 기록", store.grammar.habit().gapCount === 1 && store.grammar.habit().gapMs >= 14000 && store.grammar.habit().gapMs <= 17000 && ui.grammar.itemId === "g-f7", JSON.stringify({ gapCount: store.grammar.habit().gapCount, gapMs: store.grammar.habit().gapMs }));
    clickNode(byId("gmBack"), "문법 목록");
    check("v34 문법 홈 복귀", ui.view === "grammar");

    // --- 10) 학습 습관 데이터 코칭 리포트 ---
    clickNode(byId("gmTab-habit"), "학습 습관 코칭 탭");
    check("v34 학습 습관 리포트 — 오늘 시간·정답률·힌트·세트", ui.view === "grammarHabit" && !!byId("gmHabitToday") && txt(byId("gmHabitHints")) === "1회" && txt(byId("gmHabitAcc")) === "50%" && txt(byId("gmHabitAttempts")) === "2 / 1" && txt(byId("gmHabitSet")) === "1 / 5 문항" && txt(byId("gmHabitSetState")) === "세트 진행 중" && txt(byId("gmHabitMin")).indexOf("분") >= 0, txt(byId("gmHabitAttempts")));
    var bIds = ["accuracy", "minutes", "hints", "pace", "gap", "set"];
    check("v34 권장 목표 대비 배지 6종 — 기준 가이드 라벨", byClass("gm-habit-badge").length === 6 && bIds.every(function (id) { return !!byId("gmHabitBadge-" + id) && !!byId("gmCoach-" + id); }) && txt(byId("gmHabitBadge-accuracy")).indexOf("권장 목표 80% 이상") >= 0 && txt(byId("gmHabitBadge-minutes")).indexOf("권장 목표 10분") >= 0 && txt(byId("gmHabitBadge-hints")).indexOf("문항당 0.5회 이하") >= 0 && txt(byId("gmHabitBadge-set")).indexOf("오늘 5문항 완주") >= 0 && txt(byId("gmHabitBadge-gap")).indexOf("권장 목표 10~120초") >= 0);
    check("v34 정직 표기 — 다른 사람 통계와 비교하지 않음", txt(byId("gmHabitHonest")).indexOf("권장 학습 목표") >= 0 && txt(byId("gmHabitHonest")).indexOf("다른 사람") >= 0);
    check("v34 누적 데이터 5행 — 평균 풀이/간격 포함", byClass("gm-habit-total-row").length === 5 && txt(byId("gmHabitTotals")).indexOf("평균 풀이 시간") >= 0 && txt(byId("gmHabitTotals")).indexOf("문항 간 평균 간격") >= 0 && txt(byId("gmHabitTotals")).indexOf("초") >= 0 && txt(byId("gmHabitTotals")).indexOf("0.5회") >= 0);
    var rep = store.grammar.habitReport();
    var accBadge = rep.badges.filter(function (b) { return b.id === "accuracy"; })[0];
    check("v34 코칭 메시지 — 정답률 보완 필요(50% < 80%)", accBadge.status === "warn" && txt(byId("gmCoach-accuracy")).indexOf("80%보다 30%p") >= 0 && rep.badges.filter(function (b) { return b.id === "hints"; })[0].status === "good" && rep.badges.filter(function (b) { return b.id === "set"; })[0].status === "warn", txt(byId("gmCoach-accuracy")));
    clickNode(byId("gmHabitGo"), "문장 학습으로");
    check("v34 습관 리포트 → 문장 학습 복귀", ui.view === "grammar" && byId("gmTab-learn").className.indexOf("is-active") >= 0);

    // --- 11) MRI급 서술형 레벨 진단 ---
    clickNode(byId("gmTab-mri"), "MRI급 서술형 진단 탭");
    check("v34 MRI 진단 열림 — 8영역 칩 · 10문항 안내", ui.view === "grammarMri" && !!byId("gmMriIntro") && byClass("gm-mri-dom-chip").length === 8 && txt(byClass("gm-mri-dom-chip")[0]).indexOf("be동사") >= 0 && !!byId("gmMriStart") && byId("gmTab-mri").className.indexOf("is-active") >= 0);
    clickNode(byId("gmMriStart"), "MRI 진단 시작");
    check("v34 MRI 진단 1/10 — be동사 영역", ui.view === "grammarMri" && ui.gmMri.step === "quiz" && ui.gmMri.idx === 0 && txt(byId("gmMriCount")).indexOf("진단 1 / 10") >= 0 && txt(byId("gmMriCount")).indexOf("be동사") >= 0 && !!byId("gmMriKo") && byClass("gm-chip").length >= 5, txt(byId("gmMriCount")));

    function tapMriChip(text) {
      var c = byClass("gm-chip").filter(function (n) { return txt(n).trim() === text; })[0];
      if (c) c.click();
    }
    var mriBad = 0;
    for (var mi = 0; mi < 10; mi++) {
      var m = ui.gmMri;
      var it = m.set[m.idx].item;
      if (mi === 0) {
        var trap0 = m.chips.filter(function (c) { return !c.ok; })[0];
        tapMriChip(trap0.text);
        for (var k = 0; k < it.answer.length - 1; k++) tapMriChip(it.answer[k]);
        clickNode(byId("gmMriCheck"), "MRI 1번 오답 확인");
        check("v34 MRI 오답 — 정답 vs 대표 오답 비교", ui.gmMri.result.ok === false && !!byId("gmMriFb") && txt(byId("gmMriMine")).indexOf("내 답") >= 0 && txt(byId("gmMriModel")).indexOf("정답") >= 0 && txt(byId("gmMriModel")).indexOf(it.model) >= 0 && txt(byId("gmMriFb")).indexOf(trap0.text) >= 0 && byClass("gm-reason").length >= 1 && byClass("gm-slot").some(function (n) { return n.className.indexOf("is-wrong") >= 0; }), txt(byId("gmMriMine")));
        clickNode(byId("gmMriNext"), "다음 MRI 문항");
      } else {
        for (var a = 0; a < it.answer.length; a++) tapMriChip(it.answer[a]);
        clickNode(byId("gmMriCheck"), "MRI " + (mi + 1) + "번 확인");
        if (!ui.gmMri.result || !ui.gmMri.result.ok) mriBad += 1;
        clickNode(byId("gmMriNext"), mi === 9 ? "진단 결과 보기" : "다음 MRI 문항");
      }
    }
    check("v34 MRI 진단 결과 — 9/10 · 90점 · Lv.4 중급 완성", ui.view === "grammarMri" && ui.gmMri.step === "result" && mriBad === 0 && !!byId("gmMriResult") && txt(byId("gmMriScore")) === "9 / 10 · 90점" && txt(byId("gmMriLevel")) === "Lv.4 중급 완성" && byClass("gm-mri-domain").length === 8 && txt(byId("gmMriWeak")) === "취약 영역: be동사" && byClass("gm-mri-compare-row").length === 1 && byClass("gm-mri-domain").filter(function (n) { return n.className.indexOf("is-weak") >= 0; }).length === 1 && txt(byId("gmMriLevelDesc")).indexOf("남은 함정 하나") >= 0, txt(byId("gmMriScore")));
    var ml = store.grammar.mriLast();
    check("v34 MRI 결과 저장 — 점수·레벨·영역·취약", !!ml && ml.correct === 9 && ml.total === 10 && ml.score === 90 && ml.level === 4 && ml.levelKo === "Lv.4 중급 완성" && ml.weak.join(",") === "be" && ml.domains.be.accuracy === 0 && ml.domains.verb.accuracy === 100 && ml.domains.tense.correct === 1 && store.grammar.mriHistory().length === 1, JSON.stringify(ml && ml.domains));
    clickNode(byId("gmMriTrain"), "취약 영역 집중 훈련");
    check("v34 취약 영역 집중 훈련 — be동사 영역 5문장만", ui.view === "grammar" && ui.grammarFocus && ui.grammarFocus.join(",") === "be" && !!byId("gmFocusBanner") && txt(byId("gmFocusBanner")).indexOf("be동사") >= 0 && byClass("gm-row").length === 5 && !!byId("gmItem-g-f1") && !!byId("gmItem-g-f2") && !!byId("gmItem-g-f5") && !!byId("gmItem-g-f10") && !!byId("gmItem-g-f15") && !byId("gmItem-g-f3"), byClass("gm-row").length);
    clickNode(byId("gmFocusClear"), "전체 문장 보기");
    check("v34 집중 훈련 해제 — 47문장 전체", !byId("gmFocusBanner") && byClass("gm-row").length === 47 && ui.grammarFocus === null);

    // --- 12) 깨진 저장값 정규화 ---
    g.localStorage.setItem("kinglingo.state.v1", JSON.stringify({
      malhae34: {
        level: 99,
        vocabTest: { level: -4, cefr: 12, estimate: -10, accuracy: 500, asked: 20, correct: 3 },
        vocabHistory: [{ level: 500, cefr: "B1", correct: 2, asked: 20 }, "x"],
        cloze: { asked: 2, right: 9, lastAt: 5 },
        wordquiz: { asked: 1, right: 5, runs: -2, tags: { tense: { wrong: -1, right: 3 }, "": { wrong: 2 } } }
      },
      grammar: {
        mri: {
          last: { total: 10, correct: 12, score: 300, level: 9, levelKo: "x", domains: [{ id: "be", correct: 1, total: 1, accuracy: 150 }, { id: "", total: 1 }], weak: ["be", 5, "verb"] },
          history: [{ score: 50, level: 2 }, "bad"]
        },
        habit: {
          totalMs: -5, hints: 3, attempts: 4, correct: 9, gapMs: 1000, gapCount: 2, lastItemStartAt: -1,
          daily: { "2026-01-02": { ms: -3, hints: 1, attempts: 2, correct: 1, items: { "g-f1": true, "": true, "x": 0 }, setStarted: 1 }, bad: { ms: 1 } }
        }
      }
    }));
    store.load();
    var nd = store.get();
    check("v34 깨진 말해보카 상태 정규화 — 레벨 1~30·단어장·집계", nd.malhae34.level === 30 && nd.malhae34.vocabTest.level === 1 && nd.malhae34.vocabTest.accuracy === 100 && nd.malhae34.vocabTest.estimate === 0 && nd.malhae34.vocabTest.cefr === "" && nd.malhae34.vocabHistory.length === 1 && nd.malhae34.vocabHistory[0].level === 30 && nd.malhae34.cloze.right === 2 && nd.malhae34.wordquiz.right === 1 && nd.malhae34.wordquiz.runs === 0 && nd.malhae34.wordquiz.tags.tense.right === 3 && nd.malhae34.wordquiz.tags.tense.wrong === 0 && nd.malhae34.wordquiz.tags[""] === undefined, JSON.stringify(nd.malhae34));
    check("v34 깨진 MRI·습관 상태 정규화", nd.grammar.mri.last.score === 100 && nd.grammar.mri.last.level === 5 && nd.grammar.mri.last.weak.join(",") === "be,verb" && nd.grammar.mri.last.domains.be.accuracy === 100 && nd.grammar.mri.last.domains[""] === undefined && nd.grammar.mri.history.length === 1 && nd.grammar.habit.totalMs === 0 && nd.grammar.habit.correct === 9 && nd.grammar.habit.daily["2026-01-02"].ms === 0 && nd.grammar.habit.daily["2026-01-02"].items["g-f1"] === true && nd.grammar.habit.daily["2026-01-02"].items[""] === undefined && nd.grammar.habit.daily["2026-01-02"].setStarted === true && nd.grammar.habit.daily.bad === undefined && nd.grammar.habit.lastItemStartAt === null, JSON.stringify(nd.grammar.mri.last));
    store.resetAll();
    MA.reset();
    ui.view = "today"; ui.grammarFocus = null; ui.gmMri = null; g.KingApp.render();
    check("v34 초기화 후 타일 0으로", txt(collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("말해보카 어휘·리그") >= 0; })[0]).indexOf("이번 주 0 XP") >= 0);
  }

  /* ---------- v35 2문항 2027 영어교육 계획서 ---------- */
  function v35Checks() {
    var ui = g.KingApp.__ui;
    var store = g.KingStore;
    var KN = g.KING_NEXPLE35;
    var NX = g.KingNexple35;

    function tileNx() {
      return collect(ids.main).filter(function (n) {
        return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("2문항 2027 영어교육 계획서") >= 0;
      })[0] || null;
    }

    // --- 1) 데이터: 2문항 · 4×3 = 12개 계획서 ---
    check("v35 2문항 데이터 — Q1 4단계 · Q2 3목표 = 12조합", KN.STAGES.length === 4 && KN.GOALS.length === 3 && KN.allPlanKeys().length === 12
      && KN.STAGES.map(function (s) { return s.id; }).join(",") === "elem,middle,high,adult"
      && KN.STAGES.map(function (s) { return s.ko; }).join(",") === "초등,중등,고등,성인"
      && KN.GOALS.map(function (go) { return go.id; }).join(",") === "foundation,speaking,exam"
      && KN.GOALS.map(function (go) { return go.ko + (go.sub ? "(" + go.sub + ")" : ""); }).join(",") === "기초·입문(읽기·파닉스),말하기·회화 유창성(입으로 꺼내는 힘),내신·서술형·어휘 강화(정확한 문장·어휘)");
    check("v35 핵심 코너 6 — 통합 편성표·말해보카·서술형 문법·MRI 진단·리얼딜·EWA 리더", KN.CORE_IDS.join(",") === "schedule,malhae,grammar,mri,realdeal,ewa"
      && KN.CORE_IDS.every(function (id) { return !!KN.CORNERS[id] && !!KN.CORNERS[id].name && !!KN.CORNERS[id].desc && !!KN.CORNERS[id].emoji; })
      && KN.CORNERS.schedule.name.indexOf("12트랙") >= 0 && KN.CORNERS.malhae.name.indexOf("말해보카") >= 0
      && KN.CORNERS.grammar.name.indexOf("마이티쳐 서술형 문법") >= 0 && KN.CORNERS.mri.name.indexOf("MRI") >= 0
      && KN.CORNERS.realdeal.name.indexOf("리얼딜") >= 0 && KN.CORNERS.ewa.name.indexOf("EWA") >= 0);
    var badPlan = [], titles = {}, titleDup = 0, extrasBad = [];
    KN.STAGES.forEach(function (s) {
      KN.GOALS.forEach(function (go) {
        var p = KN.planFor(s.id, go.id);
        var k = s.id + "-" + go.id;
        if (!p || p.stage !== s.id || p.goal !== go.id || !p.title || !p.summary || !p.daily || !p.tip) { badPlan.push(k); return; }
        if (titles[p.title]) titleDup += 1; titles[p.title] = 1;
        if (p.phases.length !== 3 || p.phases.map(function (ph) { return ph.label; }).join(",") !== "3개월,6개월,12개월") badPlan.push(k + ":phases");
        p.phases.forEach(function (ph) {
          if (!ph.id || !ph.range || !ph.title || !ph.focus || !ph.check || ph.tasks.length !== 3 || !ph.corners.length) badPlan.push(k + ":" + ph.id);
          ph.corners.forEach(function (c) { if (!KN.CORNERS[c]) badPlan.push(k + ":" + c); });
        });
        if (p.week.length !== 7 || p.week.map(function (w) { return w.d; }).join("") !== "월화수목금토일" || p.week.some(function (w) { return !w.task || (w.c && !KN.CORNERS[w.c]); })) badPlan.push(k + ":week");
        if (!p.extras.length) extrasBad.push(k);
        p.extras.forEach(function (c) { if (!KN.CORNERS[c] || KN.CORE_IDS.indexOf(c) >= 0) extrasBad.push(k + ":" + c); });
        if (p.extras.filter(function (c, i2, a) { return a.indexOf(c) === i2; }).length !== p.extras.length) extrasBad.push(k + ":dup");
        if (p.daily.indexOf("하루") !== 0) badPlan.push(k + ":daily");
      });
    });
    check("v35 12개 계획서 — 3단계(m3·m6·m12)·과제 3·주간 7일·체크포인트", badPlan.length === 0 && titleDup === 0, badPlan.join(","));
    check("v35 계획서 12개 제목 모두 다름 · 조합별 추가 코너 유효", Object.keys(titles).length === 12 && extrasBad.length === 0, extrasBad.join(","));
    check("v35 잘못된 조합은 null", KN.planFor("elem", "nope") === null && KN.planFor("", "exam") === null && KN.planFor("elem", "") === null);

    // --- 2) 홈 진입 카드 (v34 보존 · 영수증 계산기 없음) ---
    store.resetAll(); NX.reset(); ui.view = "today"; g.KingApp.render();
    check("v35 오늘 홈 — v35 단독 배너 카드", !!byId("nx35TodayBanner") && txt(byId("nx35TodayBanner")).indexOf("2문항 2027 영어교육 계획서") >= 0 && txt(byId("nx35TodayBanner")).indexOf("2문항만 고르면") >= 0 && txt(byId("nx35TodayBanner")).indexOf("영수증") < 0, txt(byId("nx35TodayBanner")));
    check("v35 더 배우기 타일 — 기존 v34 타일과 함께 표시", !!tileNx() && txt(tileNx()).indexOf("연락처 없이 2문항") >= 0 && collect(ids.main).filter(function (n) { return n.className && n.className.indexOf("feature-tile") >= 0 && txt(n).indexOf("말해보카 어휘·리그") >= 0; }).length === 1);
    check("v35 진입 통계 — 저장 전 hasPlan false", g.KingApp.nexple35Stats().hasPlan === false && g.KingApp.nexple35Stats().title === "");
    check("v35 화면에 영수증 계산기 없음", txt(ids.main).indexOf("영수증") < 0);

    // --- 3) Q1 → Q2 → 결과 ---
    clickNode(byId("nx35TodayBanner"), "v35 홈 배너");
    check("v35 진입 — Q1 4선택지 · Q2는 아직 숨김", ui.view === "nexple35" && NX.debug().step === "q1" && !!byId("n5Q1") && !byId("n5Q2")
      && byClass("nx-opt-stage").length === 4 && !!byId("n5Stage-elem") && !!byId("n5Stage-middle") && !!byId("n5Stage-high") && !!byId("n5Stage-adult")
      && byClass("nx-opt-goal").length === 0 && txt(byClass("nx-honest")[0]).indexOf("연락처") >= 0 && txt(byClass("nx-honest")[0]).indexOf("localStorage") >= 0);
    clickNode(byId("n5Stage-elem"), "Q1 초등");
    check("v35 Q1 선택 → Q2 열림 — 목표 3선택지 · Q1 답변 표시", NX.debug().step === "q2" && NX.debug().stage === "elem" && !!byId("n5Q2")
      && byClass("nx-opt-goal").length === 3 && !!byId("n5Goal-foundation") && !!byId("n5Goal-speaking") && !!byId("n5Goal-exam")
      && txt(byId("n5Q2")).indexOf("초등") >= 0 && !!byId("n5BackQ1") && store.nexple35.get().stage === null);
    clickNode(byId("n5BackQ1"), "Q1로 돌아가기");
    check("v35 Q1로 돌아가기 — Q2 닫힘", NX.debug().step === "q1" && !byId("n5Q2") && !!byId("n5Q1"));
    clickNode(byId("n5Stage-elem"), "Q1 초등 다시");
    clickNode(byId("n5Goal-foundation"), "Q2 기초·입문");
    var pf = KN.planFor("elem", "foundation");
    var sf = store.nexple35.get();
    check("v35 결과 — 3·6·12개월 계획 카드 3장 · 제목·태그", NX.debug().step === "result" && ui.view === "nexple35" && txt(byId("n5ResultTitle")) === pf.title
      && txt(byId("n5ResultSub")) === pf.summary && byClass("nx-phase").length === 3 && !!byId("n5Phase-m3") && !!byId("n5Phase-m6") && !!byId("n5Phase-m12")
      && txt(byId("n5Phase-m3")).indexOf("3개월") >= 0 && txt(byId("n5Phase-m6")).indexOf("6개월") >= 0 && txt(byId("n5Phase-m12")).indexOf("12개월") >= 0
      && txt(byId("n5ResultTags")).indexOf("초등") >= 0 && txt(byId("n5ResultTags")).indexOf("기초·입문") >= 0 && txt(byId("n5ResultTags")).indexOf(pf.daily) >= 0);
    check("v35 결과 — 추천 주간 루틴 7일 · 핵심 코너 6 + 추가 3 · 인쇄/다시 만들기 버튼", byClass("nx-week-row").length === 7 && txt(byId("n5Week")).indexOf(pf.week[0].task) >= 0
      && byClass("nx-corner").length === 6 + pf.extras.length && KN.CORE_IDS.every(function (id) { return !!byId("n5Go-" + id); }) && !!byId("n5Go-phonics") && !!byId("n5Go-steady") && !!byId("n5Go-egg")
      && !!byId("n5PrintBtn") && !!byId("n5Remake") && !!byId("n5Tip") && txt(byId("n5Tip")).indexOf(pf.tip) >= 0
      && txt(byId("n5Honest")).indexOf("참고안") >= 0 && txt(byId("n5Honest")).indexOf("개인에 따라") >= 0);
    check("v35 결과 저장 — localStorage nexple35 stage/goal/at · 역사 1건 · 저장 표시", sf.stage === "elem" && sf.goal === "foundation" && !!sf.at && sf.history.length === 1 && sf.history[0].stage === "elem"
      && txt(byId("n5SavedNote")).indexOf("저장됨") >= 0 && g.KingApp.nexple35Stats().hasPlan === true && g.KingApp.nexple35Stats().title === pf.title);
    check("v35 단계 카드에 코너 바로가기 칩 · 체크포인트", byClass("nx-chip-btn").length >= 3 && !!byId("n5PhaseGo-m3-phonics") && !!byId("n5PhaseGo-m12-mri")
      && txt(byId("n5Phase-m3")).indexOf(pf.phases[0].check) >= 0 && txt(byId("n5Phase-m3")).indexOf(pf.phases[0].tasks[0]) >= 0);

    // --- 4) 4×3 = 12개 조합 모두 맞춤 계획서 ---
    var comboBad = [], seenTitles = {};
    KN.STAGES.forEach(function (s) {
      KN.GOALS.forEach(function (go) {
        NX.pickStage(s.id);
        NX.pickGoal(go.id);
        var p = KN.planFor(s.id, go.id);
        var d = NX.debug();
        var row = byClass("nx-week-row").length;
        if (!(d.step === "result" && d.planKey === s.id + "-" + go.id && txt(byId("n5ResultTitle")) === p.title
          && byClass("nx-phase").length === 3 && row === 7 && byClass("nx-corner").length === 6 + p.extras.length
          && store.nexple35.get().stage === s.id && store.nexple35.get().goal === go.id
          && txt(byId("n5ResultTags")).indexOf(s.ko) >= 0 && txt(byId("n5ResultTags")).indexOf(go.ko) >= 0)) {
          comboBad.push(s.id + "-" + go.id);
        }
        seenTitles[p.title] = 1;
      });
    });
    check("v35 4×3=12개 조합 모두 계획서 생성·저장 — 조합마다 다른 제목", comboBad.length === 0 && Object.keys(seenTitles).length === 12, comboBad.join(","));
    check("v35 저장 역사 — 최근 10건까지만 유지", store.nexple35.get().history.length === 10 && store.nexple35.get().stage === "adult" && store.nexple35.get().goal === "exam");

    // --- 5) 실제 코너 이동 ---
    var navBad = [];
    function tryNav(fn, label, viewWant, modName, key, val) {
      g.KingApp.openNexple35();
      if (fn) fn();
      var btnFound = true;
      if (typeof label === "string") {
        var b = byId(label);
        if (!b) { navBad.push(label + ":missing"); return; }
        b.click();
      }
      if (ui.view !== viewWant) { navBad.push(label + ":" + ui.view); return; }
      if (modName) {
        var md = g[modName] && g[modName].debug ? g[modName].debug() : null;
        if (!md || md[key] !== val) navBad.push(label + ":dbg:" + JSON.stringify(md && md[key]));
      }
    }
    NX.pickStage("elem"); NX.pickGoal("foundation");
    tryNav(null, "n5Go-schedule", "schedule33", "KingSchedule33", "view", "overview");
    tryNav(null, "n5Go-malhae", "malhae34", "KingMalhae34", "tab", "vocab");
    tryNav(null, "n5Go-grammar", "grammar");
    tryNav(null, "n5Go-mri", "grammarMri");
    tryNav(null, "n5Go-realdeal", "realdeal33", "KingRealDeal33", "view", "hub");
    tryNav(null, "n5Go-ewa", "ewa32", "KingEwa32", "view", "reader");
    tryNav(null, "n5Go-phonics", "april32", "KingApril32", "view", "phonics");
    tryNav(null, "n5Go-steady", "steady31", "KingSteady31", "view", "hub");
    tryNav(null, "n5Go-egg", "egg");
    tryNav(null, "n5PhaseGo-m3-malhae", "malhae34");
    tryNav(null, "n5WeekGo-0", "april32", "KingApril32", "view", "phonics");
    NX.pickStage("elem"); NX.pickGoal("exam");
    tryNav(null, "n5Go-kessam", "kessam");
    tryNav(null, "n5Go-habit", "grammarHabit");
    NX.pickStage("middle"); NX.pickGoal("speaking");
    tryNav(null, "n5Go-output", "output");
    tryNav(null, "n5Go-crew", "crew29", "KingCrew29", "view", "hub");
    tryNav(null, "n5Go-podo", "podo27", "KingPodo27", "view", "hub");
    tryNav(null, "n5Go-speak26", "speak26");
    tryNav(null, "n5Go-ringle", "ringle");
    tryNav(null, "n5Go-elea", "elea28", "KingElea28", "view", "hub");
    check("v35 코너 바로가기 — 6개 핵심 + 추가 + 단계 칩 + 주간 버튼이 실제 화면으로 이동", navBad.length === 0, navBad.join(" / "));

    // --- 6) A4 1쪽 계획서 인쇄 ---
    NX.pickStage("elem"); NX.pickGoal("foundation");
    g.KingApp.openNexple35();
    clickNode(byId("n5PrintBtn"), "A4 계획서 인쇄");
    check("v35 A4 인쇄 뷰 — 3단계·주간 7일·코너 체크리스트·나만의 기록", ui.view === "nexple35Print" && g.document.body.getAttribute("data-screen") === "nexple35Print"
      && !!byId("n5Paper") && txt(byId("n5PaperTitle")) === "2027 영어교육 계획서" && txt(byId("n5PaperSub")) === pf.title
      && txt(byId("n5PaperMeta")).indexOf("초등") >= 0 && txt(byId("n5PaperMeta")).indexOf("기초·입문") >= 0
      && byClass("nx-p-phase").length === 3 && byClass("nx-p-week-row").length === 7 && byClass("nx-p-corner").length === 6 + pf.extras.length
      && byClass("nx-p-note-line").length === 3 && !!byId("n5PrintDo") && !!byId("n5PrintBack")
      && collect(ids.main).some(function (n) { return n.className && n.className.indexOf("no-print") >= 0; }), txt(byId("n5PaperSub")));
    clickNode(byId("n5PrintBack"), "계획서로 돌아가기");
    check("v35 인쇄 뷰 → 계획서 복귀", ui.view === "nexple35" && !!byId("n5Result") && txt(byId("n5ResultTitle")) === pf.title);

    // --- 7) 다시 불러오기(저장 복원) · 다시 만들기 ---
    store.load(); NX.reset(); ui.view = "today"; g.KingApp.render();
    check("v35 홈 배너 저장 상태 반영", txt(byId("nx35TodayBanner")).indexOf("초등 · 기초·입문") >= 0 && txt(byId("nx35TodayBanner")).indexOf("저장됨") >= 0
      && txt(tileNx()).indexOf("초등 · 기초·입문") >= 0);
    clickNode(byId("nx35TodayBanner"), "저장된 계획서 열기");
    check("v35 저장 복원 — 다시 열면 결과 화면 그대로", ui.view === "nexple35" && NX.debug().step === "result" && NX.debug().stage === "elem" && NX.debug().goal === "foundation"
      && txt(byId("n5ResultTitle")) === pf.title && byClass("nx-phase").length === 3);
    clickNode(byId("n5Remake"), "2문항 다시 고르기");
    check("v35 다시 만들기 — 질문 Q1로 · 저장 지움", NX.debug().step === "q1" && !byId("n5Q2") && !!byId("n5Q1") && store.nexple35.get().stage === null && store.nexple35.get().goal === null && store.nexple35.get().at === null);
    check("v35 다시 만들기 후 홈 통계 0", g.KingApp.nexple35Stats().hasPlan === false);

    // --- 8) 깨진 저장값 정규화 ---
    g.localStorage.setItem("kinglingo.state.v1", JSON.stringify({
      nexple35: {
        stage: "bad", goal: 5, at: 3,
        history: [{ stage: "elem", goal: "exam", at: "2026-12-01T00:00:00Z" }, { stage: "elem", goal: "nope" }, "x", { stage: "adult", goal: "speaking", at: 7 }]
      }
    }));
    store.load();
    var nd = store.get();
    check("v35 깨진 저장값 정규화 — 잘못된 조합 제거 · 기록 정리", nd.nexple35.stage === null && nd.nexple35.goal === null && nd.nexple35.at === null
      && nd.nexple35.history.length === 2 && nd.nexple35.history[0].stage === "elem" && nd.nexple35.history[0].goal === "exam"
      && nd.nexple35.history[1].stage === "adult" && nd.nexple35.history[1].goal === "speaking" && nd.nexple35.history[1].at === null, JSON.stringify(nd.nexple35));
    check("v35 잘못된 조합 저장 거부", store.nexple35.savePlan("elem", "nope") === null && store.nexple35.savePlan("", "exam") === null && store.nexple35.get().stage === null);

    store.resetAll(); NX.reset(); ui.view = "today"; g.KingApp.render();
    check("v35 초기화 후 홈 카드 0 상태", txt(byId("nx35TodayBanner")).indexOf("2문항만 고르면") >= 0 && txt(tileNx()).indexOf("연락처 없이 2문항") >= 0);
  }

  g.__run = function () {
    try {
      dataChecks();
      bootChecks();
      cardChecks();
      cardsFinishChecks();
      installSheetChecks();
      speakChecks();
      progressChecks();
      langChecks();
      lessonChecks();
      zhLessonChecks();
      playButtonChecks();
      examDataChecks();
      readerDataChecks();
      examChecks();
      bankChecks();
      wrongNoteChecks();
      libraryChecks();
      newDataChecks();
      planChecks();
      wordbookChecks();
      chainChecks();
      pronChecks();
      shadowChecks();
      nativeChecks();
      weekdayUiChecks();
      sorituneChecks();
      sheetSipChecks();
      roleplayDataChecks();
      roleplayUiChecks();
      plannerRxChecks();
      echoCoachingChecks();
      koreanHintChecks();
      mateChecks();
      migrationChecks();
      edgeChecks();
      storageChecks();
      resetChecks();
      corruptedStateChecks();
      outputChecks();
      bizChecks();
      bibleChecks();
      v20BaegotChecks();
      v20GrammarChecks();
      v20TutorChecks();
      v21KessamChecks();
      v21TwoBodyChecks();
      v21NodetourChecks();
      v22EggChecks();
      v23PraktikaChecks();
      v24RingleChecks();
      v25Checks();
      v26Checks();
      v27Checks();
      v28Checks();
      v29Checks();
      classdayEntryChecks();
      v31Checks();
      v32Checks();
      v33Checks();
      v34Checks();
      v35Checks();
    } catch (e) {
      results.push({ name: "예외", ok: false, extra: (e && e.message) + " @ " + (e && e.stack ? String(e.stack).split("\n")[1] : "") });
    }
    var failed = results.filter(function (r) { return !r.ok; });
    return JSON.stringify({ total: results.length, failed: failed.length, results: results });
  };
})(typeof window !== "undefined" ? window : globalThis);
