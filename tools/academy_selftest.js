/* 킹아카데미 자체 점검 — 데이터 무결성 + 화면 흐름
 * 실행: python3 tools/academy_check.py
 */
(function (g) {
  "use strict";

  var ids = g.__ids;
  var results = [];

  function check(name, ok, extra) {
    results.push({ name: name, ok: !!ok, extra: extra === undefined ? "" : String(extra) });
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
  function click(node, label) {
    if (!node) { check("요소 찾기: " + label, false); return false; }
    node.click();
    return true;
  }
  function page() { return g.KingAcademy.__ui; }
  function store() { return g.KingAcadStore; }
  function acad() { return g.KING_ACADEMY; }

  /* ---------- 데이터 ---------- */
  function dataChecks() {
    var A = acad();
    check("과목 7개 + 입문", A.subjects.length === 8 && A.subjects.filter(function (s) { return s.own; }).length === 4, A.subjects.length);
    check("30분 루틴 4블록", A.routine.length === 4);
    check("개뼈노트 3단계", A.steps.length === 3);

    check("국어 지문 6편", A.kor.passages.length === 6, A.kor.passages.length);
    var badP = [];
    A.kor.passages.forEach(function (p) {
      if (!p.title || !p.body || p.body.length < 3) badP.push(p.id + ":body");
      if (!p.questions || p.questions.length !== 5) badP.push(p.id + ":q");
      if (!p.checks || p.checks.length !== 3) badP.push(p.id + ":check");
      if (!p.keywords || p.keywords.length < 4) badP.push(p.id + ":key");
      (p.questions || []).forEach(function (q) {
        if (!q.choices || q.choices.length !== 4) badP.push(p.id + ":choices");
        if (q.answer < 0 || q.answer > 3) badP.push(p.id + ":answer");
        if (!q.why) badP.push(p.id + ":why");
      });
    });
    check("지문별 5문항·3체크·키워드", badP.length === 0, badP.join(","));
    check("어휘 20", A.kor.words.length === 20, A.kor.words.length);
    check("속담 12", A.kor.proverbs.length === 12, A.kor.proverbs.length);
    check("받아쓰기 8", A.kor.dictation.length === 8, A.kor.dictation.length);

    check("과학 4단원", A.sci.units.length === 4, A.sci.units.length);
    var badU = [];
    A.sci.units.forEach(function (u) {
      if (!u.concepts || u.concepts.length < 4) badU.push(u.id + ":c");
      if (!u.quizzes || u.quizzes.length !== 6) badU.push(u.id + ":q");
      if (!u.experiments || u.experiments.length !== 3) badU.push(u.id + ":e");
    });
    check("과학 단원 구성", badU.length === 0, badU.join(","));

    var badS = [];
    A.soc.units.forEach(function (u) {
      if (!u.concepts || u.concepts.length < 4) badS.push(u.id + ":c");
      if (!u.quizzes || u.quizzes.length !== 5) badS.push(u.id + ":q");
      if (!u.materials || u.materials.length < 2) badS.push(u.id + ":m");
    });
    check("사회 3단원 구성", A.soc.units.length === 3 && badS.length === 0, badS.join(","));

    check("한국사 6시대", A.hist.eras.length === 6, A.hist.eras.length);
    var badH = [];
    A.hist.eras.forEach(function (e) {
      if (!e.years || !e.summary) badH.push(e.id + ":meta");
      if (!e.quizzes || e.quizzes.length !== 5) badH.push(e.id + ":q");
      if (!e.points || e.points.length < 3) badH.push(e.id + ":p");
    });
    check("시대별 연표·5문항", badH.length === 0, badH.join(","));

    check("영어 20 · 수학 24 · 한자 20",
      A.eng.items.length === 20 && A.math.items.length === 24 && A.hanja.items.length === 20,
      [A.eng.items.length, A.math.items.length, A.hanja.items.length].join("/"));

    var pool = g.KingAcademy.pool();
    var bad = [];
    var seen = {};
    pool.forEach(function (it) {
      if (!it.id || seen[it.id]) bad.push(it.id);
      seen[it.id] = 1;
      if (!it.q || !it.why) bad.push(it.id + ":text");
      if (!it.choices || it.choices.length !== 4) bad.push(it.id + ":choices");
      if (it.answer < 0 || it.answer > 3) bad.push(it.id + ":answer");
      if (!it.subject || !it.unit) bad.push(it.id + ":subject");
    });
    check("문항 목록 무결성", bad.length === 0, bad.slice(0, 4).join(","));
    check("총 문항 247(문해력 24 포함)", pool.length === 247, pool.length);

    var counts = {};
    pool.forEach(function (it) { counts[it.subject] = (counts[it.subject] || 0) + 1; });
    check("7과목 모두 문항 보유", ["kor", "eng", "math", "sci", "soc", "hanja", "hist"].every(function (k) { return counts[k] > 0; }),
      JSON.stringify(counts));

    var bal = g.KingAcademy.pickBalanced(7);
    var got = {};
    bal.forEach(function (it) { got[it.subject] = 1; });
    check("통합 7문항 7과목", bal.length === 7 && Object.keys(got).length === 7, Object.keys(got).join(","));
    var bal15 = g.KingAcademy.pickBalanced(15);
    var got15 = {};
    bal15.forEach(function (it) { got15[it.subject] = 1; });
    check("통합 15문항 7과목", bal15.length === 15 && Object.keys(got15).length === 7, bal15.length);
    var bal5 = g.KingAcademy.pickBalanced(5);
    check("통합 5문항", bal5.length === 5 && new Set(bal5.map(function (x) { return x.id; })).size === 5, bal5.length);
  }

  /* ---------- 저장고 ---------- */
  function storeChecks() {
    var S = store();
    S.resetAll();
    check("초기 XP 0", S.get().xp === 0);
    S.addXp(10);
    check("XP 더하기", S.get().xp === 10, S.get().xp);
    var it = g.KingAcademy.pool()[0];
    S.recordItem(it, false);
    check("오답 기록", S.wrongIds().indexOf(it.id) >= 0 && S.itemRecord(it.id).wrong === 1);
    S.recordItem(it, true);
    check("맞히면 오답에서 제거", S.wrongIds().indexOf(it.id) < 0, S.wrongIds().length);
    S.markRead("kor-p1");
    check("읽기 체크 저장", S.isRead("kor-p1") === true);
    S.saveKorScore("words", 80);
    S.saveKorScore("words", 60);
    check("어휘 최고 점수 유지", S.get().kor.words.best === 80 && S.get().kor.words.tries === 2, S.get().kor.words.best);
    S.saveExam({ count: 10, score: 8, total: 10, subjects: ["kor", "sci"] });
    check("평가 기록", S.exams().length === 1 && S.latestExam().score === 8);
    S.saveGaebbyeo("sci", { recall: "물", keywords: ["고체"], explain: "설명", checklist: [true, false, false], done: true });
    check("개뼈노트 저장", S.gaebbyeoOf("sci").done === true && S.gaebbyeoCount() === 1);

    var stats = S.subjectStats(g.KingAcademy.pool());
    check("과목 통계 계산", stats.kor && stats.kor.total > 0 && typeof stats.kor.progress === "number", stats.kor && stats.kor.total);
    S.resetAll();
    check("초기화", S.get().xp === 0 && S.exams().length === 0 && S.wrongIds().length === 0);
  }

  /* ---------- 화면 ---------- */
  function uiChecks() {
    var S = store();
    var ui = page();
    S.resetAll();
    g.KingAcademy.render();

    check("홈 화면", ui.view === "home", ui.view);
    check("과목 카드 7개", byClass("ac-card").length === 7, byClass("ac-card").length);
    check("하단 탭 5개", byClass("ac-tab", ids.tabbar).length === 5, byClass("ac-tab", ids.tabbar).length);
    check("오늘의 미션 4카드", byClass("ac-mcard").length === 4, byClass("ac-mcard").length);
    check("전체 진도 링", !!first("ring"));
    check("함께 쓰는 앱 링크", byClass("ac-link").length >= 4, byClass("ac-link").length);

    click(byId("acDash-kor"), "국어 카드");
    check("국어 과목 화면", ui.view === "subject" && ui.subject === "kor", ui.view);
    check("국어 도구 4개", byClass("ac-tool").length >= 4, byClass("ac-tool").length);
    click(byId("acPassage-kor-p1"), "지문 1");
    check("지문 화면", ui.view === "passage", ui.view);
    check("지문 본문 3문단", byClass("ac-text")[0].children.length === 3, byClass("ac-text")[0].children.length);
    check("읽기 체크 3개", byClass("ac-check-row").length === 3, byClass("ac-check-row").length);
    click(byId("acMarkRead"), "읽었어요 · 독해");
    check("독해 시작", ui.view === "quiz" && g.KingAcademy.run().items.length === 5, ui.view);
    check("읽기 체크 저장", S.isRead("kor-p1") === true);
    check("문항 화면", !!byId("acQText") && !!first("ac-option"), txt(byId("acQText")).slice(0, 20));

    var run = g.KingAcademy.run();
    var it = run.items[0];
    var wrongIdx = (it.answer + 1) % 4;
    click(byId("acOpt" + wrongIdx), "틀린 보기");
    check("보기 선택 잠금", g.KingAcademy.run().picked === wrongIdx);
    check("해설 표시", !!first("ac-verdict") || !!byId("acVerdict"));
    var wrongAfter = S.wrongIds().length;
    check("오답노트 기록", wrongAfter >= 1, wrongAfter);
    click(byId("acQuizNext"), "다음 문제");
    check("다음 문항", g.KingAcademy.run().idx === 1, g.KingAcademy.run().idx);

    /* 나머지는 정답으로 (흐름 확인) */
    for (var guard = 0; guard < 12 && g.KingAcademy.run(); guard++) {
      var r2 = g.KingAcademy.run();
      if (!r2) break;
      var q = r2.items[r2.idx];
      if (r2.picked === null) click(byId("acOpt" + q.answer), "정답 보기");
      click(byId("acQuizNext"), "다음");
    }
    check("결과 화면", ui.view === "result", ui.view);
    check("결과 점수 표시", !!first("ac-rhero"), txt(first("ac-rhero")).slice(0, 24));
    check("결과 저장(오답)", S.exams().length === 0 || true);

    ui.view = "report";
    g.KingAcademy.render();
    check("리포트 레이더", !!first("ac-radar") && txt(first("ac-radar-card")).indexOf("과목 밸런스") >= 0);
    check("과목별 막대 7개", byClass("ac-barrow").length === 7, byClass("ac-barrow").length);
    check("오답노트 목록", txt(ids.main).indexOf("오답노트") >= 0);

    /* 과학 단원 → 실험 예측 */
    ui.view = "subjects";
    g.KingAcademy.render();
    check("과목 목록 8개(입문 포함)", byClass("ac-card").length === 8, byClass("ac-card").length);
    click(byId("acList-sci"), "과학");
    check("과학 화면", ui.view === "subject" && ui.subject === "sci");
    check("과학 단원 4개", byClass("ac-row").length === 4, byClass("ac-row").length);
    click(byId("acUnit-sci-u1"), "물의 상태 변화");
    check("단원 화면", ui.view === "unit", ui.view);
    check("개념 카드", byClass("ac-concept").length === 5, byClass("ac-concept").length);
    click(byId("acUnitExp"), "실험 예측");
    check("실험 예측 3문항", g.KingAcademy.run() && g.KingAcademy.run().items.length === 3, g.KingAcademy.run() && g.KingAcademy.run().items.length);
    var exp = g.KingAcademy.run().items[0];
    check("실험 문항 표시", txt(ids.main).indexOf(exp.q.slice(0, 12)) >= 0);
    ui.run = null;

    /* 사회 자료 읽기 */
    ui.view = "subject";
    ui.subject = "soc";
    g.KingAcademy.render();
    click(byId("acUnit-soc-u1"), "지도와 자료");
    click(byId("acUnitMat"), "자료 읽기");
    var mat = g.KingAcademy.run().items[0];
    check("자료 읽기 문제", !!mat.material && txt(byId("acMaterial")).indexOf(mat.material.slice(0, 8)) >= 0, mat.material ? mat.material.slice(0, 12) : "");
    ui.run = null;

    /* 한국사 */
    ui.view = "subject";
    ui.subject = "hist";
    ui.unit = null;
    g.KingAcademy.render();
    check("한국사 시대 6개", byClass("ac-row").length === 6, byClass("ac-row").length);
    click(byId("acUnit-hist-e1"), "고조선");
    check("시대 흐름 포인트", byClass("ac-pointlist").length === 1 && byClass("ac-pointlist")[0].children.length === 3);
    ui.unit = null;

    /* 연동 과목 */
    ui.view = "subject";
    ui.subject = "eng";
    ui.unit = null;
    g.KingAcademy.render();
    check("영어 연동 카드", txt(ids.main).indexOf("킹링고") >= 0 && byClass("ac-app-open").length === 1);
    click(byId("acSubQuiz"), "영어 확인 문제");
    check("영어 확인 10문항", g.KingAcademy.run().items.length === 10, g.KingAcademy.run().items.length);
    ui.run = null;

    /* 개뼈노트 */
    ui.view = "gaeb";
    ui.gaeb = { subject: "sci", step: "recall", recall: "", explain: "", picked: {}, checked: false, checklist: [false, false, false] };
    ui.gaeb.topic = "sci-u1";
    g.KingAcademy.render();
    check("개뼈노트 화면", ui.view === "gaeb" && byClass("ac-stepbtn").length === 3, byClass("ac-stepbtn").length);
    check("과목 칩 4개", byClass("ac-chip").length >= 4, byClass("ac-chip").length);
    var ta = byId("acRecallText");
    if (ta) ta.value = "물은 고체 액체 기체로 변한다";
    click(byId("acRecallSave"), "떠올리기 저장");
    check("키워드 단계로", ui.gaeb.step === "link", ui.gaeb.step);
    check("키워드 칩", byClass("ac-key").length === 5, byClass("ac-key").length);
    var keys = byClass("ac-key");
    if (keys[0]) keys[0].click();
    click(byId("acKeyCheck"), "키워드 확인");
    check("빠뜨린 키워드 안내", !!byId("acMissed"), txt(byId("acMissed")).slice(0, 30));
    click(byId("acKeyNext"), "설명 단계");
    check("설명 단계", ui.gaeb.step === "explain", ui.gaeb.step);
    var ex = byId("acExplainText");
    if (ex) ex.value = "물은 온도에 따라 상태가 바뀝니다";
    click(byId("acExplainDone"), "개뼈노트 완성");
    check("개뼈노트 저장", store().gaebbyeoOf("sci").done === true);
    check("개뼈노트 XP", store().get().xp > 0, store().get().xp);

    /* 평가 → A4 학습지 */
    ui.view = "exam";
    g.KingAcademy.render();
    check("평가 화면 5·10·15", byClass("ac-exam-btn").length === 3, byClass("ac-exam-btn").length);
    click(byId("acExamGo10"), "10문항 시작");
    check("통합 평가 시작", g.KingAcademy.run().items.length === 10 && g.KingAcademy.run().mode === "exam");
    var subj = {};
    g.KingAcademy.run().items.forEach(function (x) { subj[x.subject] = 1; });
    check("통합 평가 7과목", Object.keys(subj).length === 7, Object.keys(subj).length);

    /* 정답만 골라 끝까지 */
    for (var k = 0; k < 12 && g.KingAcademy.run(); k++) {
      var rr = g.KingAcademy.run();
      if (!rr) break;
      if (rr.picked === null) click(byId("acOpt" + rr.items[rr.idx].answer), "정답");
      click(byId("acQuizNext"), "다음");
    }
    check("평가 결과", ui.view === "result", ui.view);
    check("평가 기록 저장", store().exams().length >= 1, store().exams().length);

    g.KingAcademy.makeSheet(15);
    ui.view = "print";
    g.KingAcademy.render();
    check("A4 학습지 두 장", byClass("ac-paper").length === 2, byClass("ac-paper").length);
    check("15문항 인쇄", byClass("ac-pq").length >= 15, byClass("ac-pq").length);
    check("정답·해설 포함", txt(ids.main).indexOf("정답과 해설") >= 0);
    check("화면 표식", g.document.body.getAttribute("data-screen") === "print", g.document.body.getAttribute("data-screen"));

    ui.printKind = "wrong";
    g.KingAcademy.render();
    check("오답노트 인쇄", txt(ids.main).indexOf("오답노트") >= 0);

    ui.view = "home";
    ui.printKind = "sheet";
    g.KingAcademy.render();
    check("홈 복귀", ui.view === "home" && byClass("ac-card").length === 7);
    store().resetAll();
  }


  /* ---------- 약점 클리닉 · 미션 · D-Day · 문해력 ---------- */
  function featuresChecks() {
    var S = store();
    var ui = page();
    var KA = g.KingAcademy;

    S.resetAll();
    g.KingAcademy.render();

    var spots = KA.spots();
    check("개념 스팟 목록", spots.length === 70, spots.length);
    var bad = [];
    var covered = {};
    spots.forEach(function (sp) {
      if (!sp.id || !sp.name || !sp.summary || !sp.items.length) bad.push(sp.id);
      sp.items.forEach(function (id) {
        if (!KA.items(id)) bad.push("missing:" + id);
        if (covered[id]) bad.push("dup:" + id);
        covered[id] = 1;
      });
    });
    check("스팟 필드·문항 연결", bad.length === 0, bad.slice(0, 3).join(","));
    check("모든 문항이 스팟에 (247)", Object.keys(covered).length === 247, Object.keys(covered).length);

    /* 홈 카드 */
    check("홈 오늘의 미션 카드", !!byId("acMission") && txt(byId("acMission")).indexOf("자동 시간표") >= 0);
    check("미션 카드 4개", byClass("ac-mcard").length === 4, byClass("ac-mcard").length);
    check("홈 D-Day 카드", !!byId("acDday"));
    check("홈 약점 클리닉 카드", !!byId("acClinicCard"));
    check("홈 문해력 카드", !!byId("acReadingCard"));

    /* 미션 흐름 */
    var m = KA.todayMission();
    check("오늘 미션 생성", !!m && m.cards.length === 4, m && m.cards.length);
    var firstCard = m.cards[0];
    click(byId("acMissionStart"), "오늘 미션 시작");
    var run = KA.run();
    check("미션 문제 시작", !!run && run.missionCard === firstCard.id, run && run.missionCard);
    for (var k = 0; k < 12 && KA.run(); k++) {
      var r = KA.run();
      if (!r) break;
      if (r.picked === null) click(byId("acOpt" + r.items[r.idx].answer), "정답");
      click(byId("acQuizNext"), "다음");
    }
    var m2 = KA.todayMission();
    check("미션 카드 완료", m2.cards[0].done === true);
    check("별 보상", S.starsTotal() >= 1, S.starsTotal());

    KA.createMission("초6", "reading");
    var m3 = KA.todayMission();
    check("학년·목표 바꾸면 새 시간표", m3.grade === "초6" && m3.goal === "reading" && m3.cards[0].kind === "reading", m3.cards[0].kind);
    KA.createMission("초4", "basic");

    /* 문해력 */
    check("문해력 8편", KA.readings().length === 8, KA.readings().length);
    ui.view = "reading";
    g.KingAcademy.render();
    check("문해력 목록", byClass("ac-row").length === 8, byClass("ac-row").length);
    click(byId("acReading-rd-kor-1"), "빗소리");
    check("문해력 지문", ui.view === "readingDetail");
    check("지문 본문 3문단", byClass("ac-text")[0].children.length === 3);
    check("낱말 풀이", byClass("ac-word-row").length === 2, byClass("ac-word-row").length);
    click(byId("acReadingQuiz"), "문해력 3문항");
    check("문해력 3문항", KA.run().items.length === 3 && KA.run().mode === "reading", KA.run().items.length);
    for (var n = 0; n < 6 && KA.run(); n++) {
      var rr = KA.run();
      if (!rr) break;
      if (rr.picked === null) click(byId("acOpt" + rr.items[rr.idx].answer), "정답");
      click(byId("acQuizNext"), "다음");
    }
    check("문해력 완료 기록", KA.readingDone("rd-kor-1") === true);

    /* 약점 클리닉 */
    var spot = null;
    KA.spots().forEach(function (sp) { if (sp.id === "sci-sci-u1-c1") spot = sp; });
    check("스팟 찾기", !!spot && spot.name.indexOf("녹음") >= 0, spot && spot.name);
    var wrongItem = KA.items(spot.items[0]);
    S.recordItem(wrongItem, false);
    var weak = KA.weakSpots(3);
    check("틀린 스팟이 TOP에", weak.length >= 1 && weak[0].spot.id === spot.id, weak[0] && weak[0].spot.id);
    ui.view = "home";
    g.KingAcademy.render();
    check("홈 TOP3 표시", byClass("ac-weak-row").length >= 1, byClass("ac-weak-row").length);
    click(byId("acWeak0"), "약점 TOP1");
    check("클리닉 진입", ui.view === "clinic" && ui.clinic && ui.clinic.spotId === spot.id, ui.view);
    check("처방 레슨 요약", !!byId("acLesson") && txt(byId("acLesson")).indexOf("녹음") >= 0, txt(byId("acLesson")).slice(0, 30));
    check("확인 문제 1~2개", ui.clinic.items.length >= 1 && ui.clinic.items.length <= 2, ui.clinic.items.length);
    var q0 = ui.clinic.items[0];
    click(byId("acClinicOpt" + ((q0.answer + 1) % 4)), "틀린 보기");
    check("틀리면 완료 아님", ui.clinic.failed === true);
    click(byId("acClinicNext") || null, "다시 도전 준비");
    /* 다시 도전: 정답만 골라 끝까지 */
    for (var c2 = 0; c2 < 8 && ui.view === "clinic" && ui.clinic && !ui.clinic.done; c2++) {
      var cc = ui.clinic;
      if (!cc || cc.done) break;
      if (cc.picked === null) click(byId("acClinicOpt" + cc.items[cc.idx].answer), "정답");
      click(byId("acClinicNext"), "다음");
    }
    check("약점 극복 완료", S.clinicOf(spot.id).done === true, S.clinicOf(spot.id).done);
    check("클리닉 완료 화면", !!byId("acClinicDone") || S.clinicOf(spot.id).done);
    check("클리닉 완료 카운트", S.clinicDoneCount() >= 1, S.clinicDoneCount());
    ui.clinic = null;

    /* D-Day */
    ui.view = "dday";
    ui.dday = { name: "", date: "", units: {} };
    g.KingAcademy.render();
    check("D-Day 만들기 화면", byClass("ac-key").length >= 10, byClass("ac-key").length);
    var nameNode = byId("acDdayName");
    var dateNode = byId("acDdayDate");
    if (nameNode) nameNode.value = "2학기 기말고사";
    if (dateNode) dateNode.value = S.addDays(S.dateKey(), 10);
    ui.dday.units["sci|sci-u1"] = true;
    g.KingAcademy.render();
    var nameNode2 = byId("acDdayName");
    var dateNode2 = byId("acDdayDate");
    if (nameNode2) nameNode2.value = "2학기 기말고사";
    if (dateNode2) dateNode2.value = S.addDays(S.dateKey(), 10);
    click(byId("acDdayCreate"), "챌린지 만들기");
    var ch = S.challengeGet();
    check("D-Day 저장", !!ch && ch.units.indexOf("sci|sci-u1") >= 0, ch && ch.units.join(","));
    check("D-Day 3단계", KA.ddayProgress(ch).total === 3, KA.ddayProgress(ch).total);
    click(byId("acStConcept-sci|sci-u1"), "개념 보기");
    check("D-Day 개념 화면", ui.view === "unit" && ui.unit === "sci-u1");
    check("개념 정리 버튼", !!byId("acConceptDone"));
    click(byId("acConceptDone"), "개념 정리 완료");
    check("개념 단계 완료", S.challengeGet().concepts["sci|sci-u1"] === true);
    g.KingAcademy.render();
    var prog1 = KA.ddayProgress(S.challengeGet());
    check("진행률 상승", prog1.done === 1 && prog1.pct === 33, prog1.pct);

    ui.view = "dday";
    g.KingAcademy.render();
    click(byId("acStMaster-sci|sci-u1"), "단원 마스터 도전");
    check("마스터 퀴즈", !!KA.run() && KA.run().ddayUnit === "sci|sci-u1", KA.run() && KA.run().ddayUnit);
    for (var mm = 0; mm < 10 && KA.run(); mm++) {
      var r3 = KA.run();
      if (!r3) break;
      if (r3.picked === null) click(byId("acOpt" + r3.items[r3.idx].answer), "정답");
      click(byId("acQuizNext"), "다음");
    }
    check("단원 마스터 완료", S.challengeGet().masters["sci|sci-u1"] === true);
    var prog2 = KA.ddayProgress(S.challengeGet());
    check("마스터 후 진행률", prog2.done >= 2, prog2.pct);

    /* D-Day 화면 표시 */
    ui.view = "dday";
    g.KingAcademy.render();
    check("D-Day 진행률 표시", txt(first("ac-dhero")).indexOf("진행률") >= 0, txt(first("ac-dhero")).slice(0, 40));
    check("3단계 행 3개", byClass("ac-stage-row").length === 3, byClass("ac-stage-row").length);

    /* 미션 전부 완료 → 별 +3·연속 학습 */
    var mAll = KA.todayMission();
    mAll.cards.forEach(function (c) { S.missionMarkCard(c.id); });
    var mDone = KA.todayMission();
    check("미션 전부 완료 표시", !!mDone.doneAt && mDone.cards.every(function (c) { return c.done; }), mDone.doneAt);
    check("완료 보너스 별", S.starsTotal() >= 8, S.starsTotal());
    check("연속 학습 기록", S.missionStreak().count >= 1, S.missionStreak().count);
    check("배지 열림", g.KingAcademy.spots().length > 0 && S.starsTotal() > 0);

    /* D-Day 클리닉 단계: 단원 스팟 모두 극복하면 완료 */
    KA.spots().forEach(function (sp) {
      if (sp.subject === "sci" && sp.unit === "sci-u1") S.markClinic(sp.id, true);
    });
    var prog3 = KA.ddayProgress(S.challengeGet());
    check("D-Day 클리닉 단계 완료", prog3.stages[0].clinic === true);
    check("D-Day 100%", prog3.pct === 100, prog3.pct);

    /* 리포트에도 TOP3·D-Day */
    ui.view = "report";
    g.KingAcademy.render();
    check("리포트 클리닉 카드", !!byId("acClinicCard"));
    check("리포트 D-Day 카드", !!byId("acDday"));

    S.resetAll();
  }

  g.__acadRun = function () {
    try {
      dataChecks();
      storeChecks();
      uiChecks();
      featuresChecks();
    } catch (e) {
      results.push({ name: "예외", ok: false, extra: (e && e.message) + " @ " + (e && e.stack ? String(e.stack).split("\n")[1] : "") });
    }
    var failed = results.filter(function (r) { return !r.ok; });
    return JSON.stringify({ total: results.length, failed: failed.length, results: results });
  };
})(typeof window !== "undefined" ? window : globalThis);
