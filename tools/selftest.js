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
    check("함께 쓰는 앱 3개", byClass("app-link").length === 3, byClass("app-link").length);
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

    store.get().streak = { count: 4, best: 7, last: core.addDays(core.dateKey(), -3) };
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
      migrationChecks();
      edgeChecks();
      storageChecks();
      resetChecks();
      corruptedStateChecks();
    } catch (e) {
      results.push({ name: "예외", ok: false, extra: (e && e.message) + " @ " + (e && e.stack ? String(e.stack).split("\n")[1] : "") });
    }
    var failed = results.filter(function (r) { return !r.ok; });
    return JSON.stringify({ total: results.length, failed: failed.length, results: results });
  };
})(typeof window !== "undefined" ? window : globalThis);
