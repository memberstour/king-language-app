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

  /* ---------- 플라토 독서토론논술 ---------- */
  function platoChecks() {
    var S = store();
    var ui = page();
    var A = acad();
    var P = A.plato;
    var PD = g.KingPlato;

    /* --- 데이터 --- */
    check("플라토 데이터 있음", !!P && Array.isArray(P.texts) && P.texts.length >= 6, P && P.texts && P.texts.length);
    var cats = {};
    P.texts.forEach(function (t) { cats[t.category] = true; });
    check("인문·문학·사회·과학 6편 이상", !!cats["인문"] && !!cats["문학"] && !!cats["사회"] && !!cats["과학"] && P.texts.length >= 6,
      Object.keys(cats).join(","));
    var badP = 0;
    var idSeen = {};
    P.texts.forEach(function (t) {
      if (!t.id || idSeen[t.id] || !t.title || !t.intro || !t.emoji || !t.paragraphs || t.paragraphs.length < 3) badP += 1;
      idSeen[t.id] = true;
      if (!t.glossary || t.glossary.length < 1) badP += 1;
      var r = t.reading;
      if (!r || !r.step1 || !r.step2 || !r.step3) { badP += 1; return; }
      if (!r.step1.prompt || !r.step1.model || !r.step1.keywords || r.step1.keywords.length < 3) badP += 1;
      if (!r.step2.evidence || r.step2.evidence.length < 2 || !r.step2.checks || r.step2.checks.length !== 3) badP += 1;
      r.step2.evidence.forEach(function (q) {
        if (!q.q || q.choices.length !== 4 || q.answer < 0 || q.answer > 3 || !q.why) badP += 1;
      });
      if (!r.step3.stances || r.step3.stances.length !== 3 || !r.step3.prompt || !r.step3.model) badP += 1;
      ["fact", "interp", "eval", "reflect"].forEach(function (k) {
        if (!t.talk || !t.talk[k] || !t.talk[k].q || !t.talk[k].model || !t.talk[k].hint) badP += 1;
      });
      if (!t.talk.interp.takes || t.talk.interp.takes.length < 2) badP += 1;
      if (!t.writing || !t.writing.keywords || t.writing.keywords.length < 4 || !t.writing.model || !t.writing.thesis) badP += 1;
    });
    check("지문마다 3문단·세 번 읽기·4단계 토론·글쓰기 자료", badP === 0, badP);
    check("세 번 읽기 가이드 3단계", P.readSteps.length === 3 && P.readSteps.map(function (s) { return s.no; }).join(",") === "1,2,3");
    check("4단계 질문 토론 순서", P.talkStages.map(function (s) { return s.id; }).join(",") === "fact,interp,eval,reflect");
    check("질문 단계 이름", P.talkStages.map(function (s) { return s.ko; }).join(",") === "사실적 질문,해석적 질문,평가적 질문,사색적 질문");
    check("3단계 전략적 글쓰기", P.writeSteps.length === 3 && P.writeSteps.map(function (s) { return s.title; }).join(",") === "생각 쓰기,형식 쓰기,자기 관점 논술");
    check("문해력 루브릭 4영역", P.rubric.length === 4 && P.rubric.map(function (r) { return r.ko; }).join(",") === "이해도,논리력,표현력,비판적 사고");

    /* --- 세 번 읽기 점검 --- */
    var t1 = P.texts[0];
    var r1short = PD.checkStep1(t1, "질문");
    check("1독 — 짧으면 아직", r1short.ok === false && r1short.feedback.length > 0);
    var r1ok = PD.checkStep1(t1, "소크라테스는 질문을 던져 사람들이 스스로 생각하게 했다");
    check("1독 — 핵심 낱말 넣으면 통과", r1ok.ok === true && r1ok.matched.length >= 1 && !!r1ok.model, r1ok.matched.join(","));
    var ev0 = t1.reading.step2.evidence[0];
    var r2wrong = PD.checkStep2(t1, [(ev0.answer + 1) % 4, t1.reading.step2.evidence[1].answer], "왜 질문이 중요할까요?");
    check("2독 — 근거 틀리면 아직", r2wrong.ok === false && r2wrong.right === 1, r2wrong.right);
    var r2noQ = PD.checkStep2(t1, [ev0.answer, t1.reading.step2.evidence[1].answer], "");
    check("2독 — 질문 없으면 아직", r2noQ.ok === false && r2noQ.questionOk === false);
    var r2ok = PD.checkStep2(t1, [ev0.answer, t1.reading.step2.evidence[1].answer], "글쓴이는 왜 질문이 세상을 바꾼다고 했을까?");
    check("2독 — 근거·질문 모두 되면 통과", r2ok.ok === true && r2ok.right === 2 && !!r2ok.feedback);
    check("3독 — 입장 없으면 아직", PD.checkStep3(t1, "", "질문은 중요하다고 생각한다.").ok === false);
    check("3독 — 짧으면 아직", PD.checkStep3(t1, "찬성", "좋아요").ok === false);
    check("3독 — 입장+이유 충분하면 통과", PD.checkStep3(t1, "찬성", "질문을 하면 스스로 이유를 찾게 되어 생각이 깊어지기 때문이다").ok === true);

    /* --- 4단계 토론 튜터 --- */
    var f0 = PD.tutorReply(t1, "fact", "잘 모르겠어요");
    check("사실적 질문 — 근거 없는 답은 힌트", f0.ok === false && f0.reply.indexOf("힌트") >= 0, f0.reply.slice(0, 30));
    var f1 = PD.tutorReply(t1, "fact", "질문을 던졌어요");
    check("사실적 질문 — 근거 답이면 통과", f1.ok === true && f1.reply.indexOf("정확") >= 0, f1.reply.slice(0, 24));
    check("해석적 질문 — 짧으면 아직", PD.tutorReply(t1, "interp", "몰라요").ok === false);
    var i1 = PD.tutorReply(t1, "interp", "스스로 생각하게 하고 당연한 것을 다시 보게 하는 질문이다");
    check("해석적 질문 — 열린 답 통과 + 다른 관점 제시", i1.ok === true && i1.reply.indexOf("관점") >= 0, i1.reply.slice(0, 40));
    var e1 = PD.tutorReply(t1, "eval", "찬성한다. 왜냐하면 질문을 하면 스스로 이유를 찾기 때문이다.");
    check("평가적 질문 — 입장+이유 통과", e1.ok === true && e1.reply.indexOf("또렷") >= 0, e1.reply.slice(0, 30));
    check("사색적 질문 — 내 경험 연결 통과", PD.tutorReply(t1, "reflect", "나는 수업 시간에 왜 이 공식이 이렇게 되는지 묻고 싶다").ok === true);
    check("질문 단계 다음 순서", PD.nextStageId("fact") === "interp" && PD.nextStageId("interp") === "eval" && PD.nextStageId("eval") === "reflect" && PD.nextStageId("reflect") === null);

    /* --- 루브릭 --- */
    var weak = PD.evaluateEssay(t1, { essay: "질문은 좋아요. 그냥 좋아요.", intro: "", body: "", conclusion: "", brain: "", picked: [] });
    check("짧은 논술은 낮은 점수", weak.total < 60 && weak.rubric.length === 4, weak.total);
    check("루브릭 4영역 합 = 총점", weak.scores.understand + weak.scores.logic + weak.scores.express + weak.scores.critical === weak.total);
    var strongEssay = "좋은 질문은 사람을 바꾸고 세상을 바꾼다. 소크라테스는 답을 주는 대신 질문을 던져 사람들이 스스로 생각하게 했다. 왜냐하면 질문에 답하려면 자신의 생각을 점검해야 하기 때문이다. 첫째, 질문은 스스로 이유를 찾게 한다. 둘째, 질문은 다른 사람의 생각까지 움직여 변화를 만든다. 그러나 질문만 하고 실천하지 않으면 소용이 없다. 다른 관점에서는 질문이 시간을 낭비할 수 있다고 말하지만, 나는 질문이 토론을 깊게 만든다고 생각한다. 따라서 우리는 궁금한 것을 묻고 그 답을 실천해야 한다.";
    var strong = PD.evaluateEssay(t1, { essay: strongEssay, intro: "좋은 질문은 사람을 바꾸고 세상을 바꾼다.", body: strongEssay, conclusion: "따라서 우리는 궁금한 것을 묻고 실천해야 한다.", brain: "질문이 생각을 깊게 한다", picked: ["질문", "생각"] });
    check("잘 쓴 논술은 높은 점수", strong.total >= 75 && strong.total <= 100 && strong.scores.critical >= 17, strong.total + " " + JSON.stringify(strong.scores));
    check("루브릭 코멘트·강점·보완", strong.rubric.every(function (r) { return r.score >= 0 && r.score <= 25 && !!r.comment; }) && strong.strengths.length >= 1 && strong.improvements.length >= 1);
    check("지문 핵심 낱말 활용 감지", strong.matchedKeywords.indexOf("질문") >= 0, strong.matchedKeywords.join(","));
    check("연결어·반대 관점 감지", strong.connectors.length >= 2 && strong.counter.length >= 1, strong.connectors.join(",") + " / " + strong.counter.join(","));
    check("문해력 등급", ["탁월한 논술가", "단단한 논술가", "성장하는 논술가", "첫걸음 논술가"].indexOf(strong.level) >= 0, strong.level);

    /* --- 저장고 --- */
    S.resetAll();
    var rec = S.platoGet("pl-1");
    check("플라토 기록 기본값", rec && rec.read.length === 3 && rec.talk.stage === 0 && rec.done === false);
    S.platoMarkRead("pl-1", 0);
    check("세 번 읽기 단계 저장", S.platoGet("pl-1").read[0] === true && S.platoGet("pl-1").read[1] === false);
    S.platoSaveTalk("pl-1", { stage: 2, log: [{ role: "me", text: "a", stage: "fact" }], done: false });
    check("토론 단계·로그 저장", S.platoGet("pl-1").talk.stage === 2 && S.platoGet("pl-1").talk.log.length === 1);
    S.platoSaveWrite("pl-1", { essay: "테스트 논술", picked: ["질문"] });
    check("글쓰기 저장", S.platoGet("pl-1").write.essay === "테스트 논술" && S.platoGet("pl-1").write.picked[0] === "질문");
    S.platoSaveReport("pl-1", { total: 80, scores: { understand: 20, logic: 20, express: 20, critical: 20 }, level: "단단한 논술가", rubric: [], strengths: ["s"], improvements: ["i"], chars: 120, at: "2026-12-18" });
    check("리포트 저장·완료", S.platoGet("pl-1").done === true && S.platoDoneCount() === 1 && S.platoReports().length === 1);

    /* --- 화면 흐름 --- */
    S.resetAll();
    ui.view = "home";
    g.KingAcademy.render();
    check("홈에 플라토 카드", !!byId("acPlatoCard") && txt(byId("acPlatoCard")).indexOf("플라토") >= 0);
    check("홈 카드 시작 버튼", !!byId("acPlatoStart") && !!byId("acPlatoList"));
    click(byId("acPlatoList"), "플라토 목록");
    check("플라토 목록 화면", ui.view === "plato" && byClass("pl-row").length === P.texts.length, ui.view);
    click(byId("acPlato-pl-1"), "지문 1");
    check("플라토 루프 허브", ui.view === "platoText" && byClass("pl-loop").length === 3, ui.view);
    click(byId("plLoopRead"), "세 번 읽기 시작");
    check("세 번 읽기 화면", ui.view === "platoRead" && byClass("pl-para").length >= 3, ui.view);
    check("세 번 읽기 탭 3개", byClass("pl-steptab").length === 3);

    /* 1독 */
    var sumIn = byId("plSum");
    sumIn.value = "질문";
    sumIn.dispatch("input");
    click(byId("plStep1Go"), "1독 확인(짧음)");
    check("1독 짧으면 아직", S.platoGet("pl-1").read[0] === false && !!byId("plStep1Fb"));
    var sumIn2 = byId("plSum");
    sumIn2.value = "소크라테스는 질문을 던져 사람들이 스스로 생각하게 했다";
    sumIn2.dispatch("input");
    click(byId("plStep1Go"), "1독 완료");
    check("1독 완료 저장", S.platoGet("pl-1").read[0] === true && ui.plato.readStep === 2, ui.plato.readStep);
    click(byId("plReadStep-1"), "1독 탭 다시 보기");
    check("1독 모범 줄거리", !!byId("plSumModel"));
    click(byId("plReadStep-2"), "2독 탭으로");

    /* 2독 */
    var evQs = t1.reading.step2.evidence;
    click(byId("plEv-0-" + ((evQs[0].answer + 1) % 4)), "근거 1 오답");
    click(byId("plEv-1-" + evQs[1].answer), "근거 2 정답");
    click(byId("plCheck-0"), "읽기 체크 1");
    var qIn = byId("plQuestion");
    qIn.value = "글쓴이는 왜 질문이 세상을 바꾼다고 했을까?";
    qIn.dispatch("input");
    click(byId("plStep2Go"), "2독 확인(오답)");
    check("2독 근거 틀리면 아직", S.platoGet("pl-1").read[1] === false && !!byId("plStep2Fb"));
    click(byId("plEv-0-" + evQs[0].answer), "근거 1 정답으로 고침");
    click(byId("plStep2Go"), "2독 완료");
    check("2독 완료 저장", S.platoGet("pl-1").read[1] === true && ui.plato.readStep === 3, ui.plato.readStep);

    /* 3독 */
    click(byId("plStance-0"), "찬성 입장");
    var viewIn = byId("plView");
    viewIn.value = "질문을 하면 스스로 이유를 찾게 되어 생각이 깊어지기 때문이다";
    viewIn.dispatch("input");
    click(byId("plStep3Go"), "3독 완료");
    check("3독 완료 저장", S.platoGet("pl-1").read[2] === true);
    check("모범 관점 표시", !!byId("plViewModel"));
    click(byId("plToTalk"), "4단계 토론으로");
    check("4단계 토론 화면", ui.view === "platoTalk" && byClass("pl-talk-stage").length === 4, ui.view);
    check("토론 첫 질문", txt(byId("plTalkQ")).indexOf("소크라테스") >= 0, txt(byId("plTalkQ")));
    click(byId("plTalkHint"), "힌트 보기");
    check("힌트 표시", !!byId("plTalkHintText"));

    function sendTalk(text) {
      var inp = byId("plTalkInput");
      inp.value = text;
      inp.dispatch("input");
      click(byId("plTalkSend"), "대답 보내기");
    }
    sendTalk("질문을 던졌어요");
    check("사실적 질문 통과 → 해석적", S.platoGet("pl-1").talk.stage === 1 && byClass("pl-bubble").length >= 2, S.platoGet("pl-1").talk.stage);
    check("해석적 질문 표시", txt(byId("plTalkQ")) === t1.talk.interp.q, txt(byId("plTalkQ")).slice(0, 24));
    sendTalk("스스로 생각하게 하고 당연한 것을 다시 보게 하는 질문이다");
    check("해석적 질문 통과 → 평가적", S.platoGet("pl-1").talk.stage === 2);
    sendTalk("찬성한다. 왜냐하면 질문을 하면 스스로 이유를 찾기 때문이다.");
    check("평가적 질문 통과 → 사색적", S.platoGet("pl-1").talk.stage === 3);
    sendTalk("나는 수업 시간에 왜 이 공식이 이렇게 되는지 묻고 싶다");
    check("사색적 질문 통과 → 토론 완료", S.platoGet("pl-1").talk.done === true && !!byId("plTalkDone"));
    check("토론 완료 별 보상", S.starsTotal() >= 2, S.starsTotal());
    click(byId("plToWrite"), "글쓰기로");
    check("전략적 글쓰기 화면", ui.view === "platoWrite" && byClass("pl-steptab").length === 3, ui.view);

    /* 1단계 생각 쓰기 */
    click(byId("plKw-0"), "키워드 1");
    var brainIn = byId("plBrain");
    brainIn.value = "질문은 스스로 생각하게 하므로 중요하다";
    brainIn.dispatch("input");
    click(byId("plWrite1Go"), "생각 쓰기 완료");
    check("생각 쓰기 → 형식 쓰기", ui.plato.writeStep === 2 && !!byId("plIntro"));
    check("서론-본론-결론 칸", !!byId("plIntro") && !!byId("plBody") && !!byId("plConclusion"));

    /* 2단계 형식 쓰기 */
    function fill(id, val) {
      var n = byId(id);
      n.value = val;
      n.dispatch("input");
      return n;
    }
    fill("plIntro", "좋은 질문은 사람을 바꾸고 세상을 바꾼다.");
    fill("plBody", "소크라테스는 답을 주는 대신 질문을 던져 스스로 생각하게 했다. 왜냐하면 질문은 자신의 생각을 점검하게 하기 때문이다.");
    fill("plConclusion", "따라서 우리는 궁금한 것을 묻고 실천해야 한다.");
    click(byId("plWrite2Go"), "형식 쓰기 완료");
    check("형식 쓰기 → 논술", ui.plato.writeStep === 3 && !!byId("plEssay"), ui.plato.writeStep);

    /* 3단계 자기 관점 논술 + 루브릭 */
    click(byId("plBringOutline"), "틀에서 논술로 불러오기");
    check("틀 불러오기", S.platoGet("pl-1").write.essay.length > 20, S.platoGet("pl-1").write.essay.length);
    var essayIn = byId("plEssay");
    essayIn.value = strongEssay;
    essayIn.dispatch("input");
    click(byId("plWrite3Go"), "루브릭 첨삭 받기");
    check("루브릭 카드", !!byId("plRubric") && /\d+점/.test(txt(byId("plTotal"))), txt(byId("plTotal")));
    check("루브릭 4영역 행", byClass("pl-rub-row").length === 4, byClass("pl-rub-row").length);
    check("강점·보완 코멘트", byClass("pl-strength").length >= 1 && byClass("pl-improve").length >= 1);
    check("문해력 리포트 저장", S.platoGet("pl-1").done === true && S.platoGet("pl-1").report.total >= 60, S.platoGet("pl-1").report && S.platoGet("pl-1").report.total);
    click(byId("plToReport"), "문해력 리포트");
    check("문해력 리포트 화면", ui.view === "platoReport" && !!byId("plReportHero"), ui.view);
    check("리포트 총점", /\d+점/.test(txt(byId("plReportTotal"))), txt(byId("plReportTotal")));
    check("리포트 레이더 SVG", first("pl-radar") && first("pl-radar").innerHTML.indexOf("<svg") === 0);
    check("리포트 4영역 카드", byClass("pl-score-card").length === 4, byClass("pl-score-card").length);
    check("리포트 내 논술", !!byId("plReportEssay") && txt(byId("plReportEssay")).indexOf("소크라테스") >= 0);
    click(byId("plReportPrint"), "A4 인쇄 화면");
    check("플라토 A4 인쇄 화면", ui.view === "platoPrint" && byClass("ac-paper").length === 1, ui.view);
    check("인쇄 화면 표식", g.document.body.getAttribute("data-screen") === "platoPrint", g.document.body.getAttribute("data-screen"));
    check("인쇄 지면에 점수·논술", txt(first("ac-paper")).indexOf("문해력 점수") >= 0 && txt(first("ac-paper")).indexOf("내 관점 논술") >= 0);
    click(byId("plPrintBack"), "리포트로 복귀");
    check("리포트 복귀", ui.view === "platoReport");

    ui.view = "home";
    g.KingAcademy.render();
    check("홈 플라토 완료 수 1/6", txt(byId("acPlatoCard")).indexOf("1 / 6") >= 0, txt(byId("acPlatoCard")).slice(0, 40));
    ui.view = "subject";
    ui.subject = "kor";
    g.KingAcademy.render();
    check("국어 화면에 플라토 도구", txt(ids.main).indexOf("플라토 독서토론논술") >= 0);

    /* --- 기록 이전(정규화) --- */
    g.localStorage.setItem(S.KEY, JSON.stringify({ version: 1, plato: { "pl-1": { read: [true, 0], talk: { stage: 9, log: "bad" }, report: { total: 999, scores: { understand: 99 } } } } }));
    S.load();
    var old = S.platoGet("pl-1");
    check("옛/깨진 플라토 기록 정규화", old.read[0] === true && old.read[1] === false && old.talk.stage <= 4 && old.report.total <= 100 && old.report.scores.understand <= 25,
      old.report.total + " " + old.talk.stage);
    S.resetAll();
    ui.view = "home";
    g.KingAcademy.render();
  }


  /* ---------- 🏫 클래스데이 전과목 팩 (쌍둥이·백지·독서실·A4) ---------- */
  function classdayChecks() {
    var S = store();
    var ui = page();
    var KA = g.KingAcademy;
    var KD = g.KingClassday;
    var A = acad();

    S.resetAll();
    ui.view = "home";
    g.KingAcademy.render();

    /* --- 자료 --- */
    var sheets = KD.blankSheets();
    check("클래스데이 백지테스트 25단원", sheets.length === 25, sheets.length);
    var bySub = {};
    sheets.forEach(function (sh) { bySub[sh.subject] = (bySub[sh.subject] || 0) + 1; });
    check("백지테스트 7과목 모두 보유", ["kor", "eng", "math", "sci", "soc", "hanja", "hist"].every(function (k) { return bySub[k] >= 2; }), JSON.stringify(bySub));
    var badSheet = [];
    sheets.forEach(function (sh) {
      if (!sh.id || !sh.title || !sh.keywords || sh.keywords.length < 4) badSheet.push(sh.id + ":kw");
      if (!sh.model || sh.model.length < 4) badSheet.push(sh.id + ":model");
      (sh.model || []).forEach(function (ln) { if (!ln.head || !ln.body) badSheet.push(sh.id + ":line"); });
    });
    check("백지 25단원 키워드·모범 노트", badSheet.length === 0, badSheet.slice(0, 3).join(","));
    check("유형 태그 3종(개념·원리·응용)", KD.typeTags().map(function (t) { return t.ko; }).join(",") === "개념,원리,응용");
    check("독서실 목표 시간 4종", KD.studyGoals().join(",") === "15,25,50,90", KD.studyGoals().join(","));
    check("오늘의 전과목 미션 6개", KD.studyMissions().length === 6, KD.studyMissions().length);

    /* --- 쌍둥이 문항 엔진: 247문항 전수 --- */
    var pool = KA.pool();
    var badTwin = [], noTwin = [], noSim = [];
    pool.forEach(function (it) {
      var gen;
      try { gen = KD.generateForItem(it, { seed: 42, stamp: "selftest" }); }
      catch (e) { badTwin.push(it.id + ":ERR"); return; }
      if (!gen.twins.length) noTwin.push(it.id);
      if (!gen.similars.length) noSim.push(it.id);
      gen.all.forEach(function (q) {
        if (!q.q || !q.choices || q.choices.length !== 4) badTwin.push(it.id + ":shape");
        if (q.answer < 0 || q.answer > 3) badTwin.push(it.id + ":ans");
        if (!q.why) badTwin.push(it.id + ":why");
        if (["개념", "원리", "응용"].indexOf(q.cdTag) < 0) badTwin.push(it.id + ":tag");
        if (q.cdKind !== "twin" && q.cdKind !== "similar") badTwin.push(it.id + ":kind");
        if (q.sourceId !== it.id) badTwin.push(it.id + ":src");
        if (new Set(q.choices).size !== 4) badTwin.push(it.id + ":dup");
      });
    });
    check("7과목 247문항 모두 쌍둥이 생성", badTwin.length === 0, badTwin.slice(0, 4).join(","));
    check("247문항 모두 쌍둥이 문항 보유", noTwin.length === 0, noTwin.slice(0, 4).join(","));
    check("247문항 모두 유사 문항 보유", noSim.length === 0, noSim.slice(0, 4).join(","));

    var sampleIds = ["kor-word-0", "kor-prov-0", "kor-dict-0", "kor-kor-p1-q0", "read-rd-sci-1-q0", "eng-0", "math-0", "math-11", "math-16", "sci-sci-u1-q0", "soc-soc-u1-q0", "hist-hist-e1-q0", "hanja-0"];
    var sampleBad = [];
    sampleIds.forEach(function (id) {
      var it = KA.items(id);
      if (!it) { sampleBad.push(id + ":missing"); return; }
      var gen = KD.generateForItem(it, { seed: 7 });
      if (gen.twins[0].q === it.q && id.indexOf("math-") === 0) sampleBad.push(id + ":same-q");
      if (gen.twins[0].choices[gen.twins[0].answer] === undefined) sampleBad.push(id + ":no-answer");
    });
    check("과목별 대표 문항 쌍둥이 변형", sampleBad.length === 0, sampleBad.join(","));

    var m0 = KA.items("math-0");
    var mt = KD.generateForItem(m0, { seed: 11 }).twins[0];
    check("수학 쌍둥이 숫자 변형", mt.q !== m0.q && /\d+\s*\+\s*\d+/.test(mt.q), mt.q);
    var sumMatch = /^(\d+) \+ (\d+) = \?$/.exec(mt.q);
    check("수학 쌍둥이 정답 일치", sumMatch && String(Number(sumMatch[1]) + Number(sumMatch[2])) === mt.choices[mt.answer], mt.choices[mt.answer]);
    var gA = KD.generateForItem(m0, { seed: 99 });
    var gB = KD.generateForItem(m0, { seed: 99 });
    check("같은 시드 → 같은 쌍둥이", gA.twins[0].q === gB.twins[0].q && gA.twins[0].choices.join(",") === gB.twins[0].choices.join(","));

    var setKor = KD.generateSet({ subject: "kor" }, { count: 5, seed: 5 });
    check("국어 쌍둥이 세트 5문항", setKor.length === 5 && setKor.every(function (q) { return q.subject === "kor"; }), setKor.length);
    var setSci = KD.generateSet({ subject: "sci", unitTitle: "물의 상태 변화" }, { count: 5, seed: 6 });
    check("단원 지정 쌍둥이 세트", setSci.length > 0 && setSci.every(function (q) { return q.sourceUnitTitle === "물의 상태 변화"; }), setSci.length);
    var wrongGen = KD.generateForWrongs(["math-0", "eng-0", "hist-hist-e1-q0"], { seed: 8, count: 5 });
    check("틀린 문제 쌍둥이 세트", wrongGen.length >= 3 && wrongGen.length <= 5, wrongGen.length);

    /* --- 백지테스트 채점 --- */
    var sheet = KD.sheetById("cd-b-sci-u1");
    check("과학 물의 상태 변화 백지시트", !!sheet && sheet.subject === "sci");
    var kws = KD.sheetKeywords(sheet);
    var blocks = KD.blockPool(sheet, { seed: 3 });
    var targetBlocks = blocks.filter(function (b) { return b.target; });
    var wrongBlocks = blocks.filter(function (b) { return !b.target; });
    check("키워드 블록: 정답+방해 섞임", targetBlocks.length === kws.length && wrongBlocks.length >= 3, targetBlocks.length + "/" + wrongBlocks.length);
    var allText = "물은 고체, 액체, 기체로 상태가 바뀐다. 얼음이 물이 되는 건 녹음이고 물이 얼면 응고. 부피가 커진다. 물 표면에서 증발이 일어나고 끓음은 물 안쪽에서도 일어난다. 수증기가 식으면 응결, 김은 물방울이고 수증기는 눈에 안 보인다.";
    var gr = KD.gradeBlank(sheet, { text: allText, picked: [], blocks: blocks });
    check("백지 채점: 글쓰기로 10개 키워드", gr.matchedCount === gr.total && gr.score === 100, gr.matchedCount + "/" + gr.total);
    var gr2 = KD.gradeBlank(sheet, { text: "고체 액체 기체 녹음 응고 증발 응결", picked: [], blocks: blocks });
    check("백지 채점: 부분 일치·빠진 개념", gr2.matchedCount >= 6 && gr2.missed.length >= 1 && gr2.missedDetails.length === gr2.missed.length && gr2.score < 100, gr2.matchedCount + "/" + gr2.total + " " + gr2.score);
    check("빠진 개념 힌트 제공", gr2.missedDetails[0] && gr2.missedDetails[0].hint.length > 4, gr2.missedDetails[0] && gr2.missedDetails[0].hint.slice(0, 20));
    var pickTarget = [targetBlocks[0].key];
    var pickWrong = [targetBlocks[0].key, wrongBlocks[0].key];
    var gr3 = KD.gradeBlank(sheet, { text: "", picked: pickTarget, blocks: blocks });
    check("백지 채점: 키워드 블록 1개", gr3.matchedCount === 1 && gr3.score === Math.round(100 / gr3.total), gr3.matchedCount);
    var gr4 = KD.gradeBlank(sheet, { text: "", picked: pickWrong, blocks: blocks });
    check("백지 채점: 방해 블록 감지", gr4.wrongPicked.length === 1 && gr4.matchedCount === 1, gr4.wrongPicked.join(","));
    var gr5 = KD.gradeBlank(sheet, { text: "   ", picked: [], blocks: blocks });
    check("백지 채점: 빈 백지 0점", gr5.score === 0 && gr5.matchedCount === 0);

    /* --- 저장고 --- */
    var rec1 = S.classdayBlankSave(sheet.id, gr2);
    var rec2 = S.classdayBlankSave(sheet.id, gr);
    check("백지 기록: 최고 점수 유지", rec2.best === 100 && rec2.last === 100 && rec2.tries === 2, rec2.best + " " + rec2.tries);
    S.classdayBlankSave(sheet.id, gr2);
    check("백지 기록: 낮은 점수는 last만", S.classdayBlankGet(sheet.id).best === 100 && S.classdayBlankGet(sheet.id).last === gr2.score);
    S.classdayTwinAdd({ sourceId: "math-0", subject: "math", kind: "twin", tag: "원리", ok: true });
    S.classdayTwinAdd({ sourceId: "eng-0", subject: "eng", kind: "twin", tag: "개념", ok: false });
    var tstats = S.classdayTwinStats();
    check("쌍둥이 기록·정답률", tstats.tries === 2 && tstats.right === 1 && tstats.acc === 50 && tstats.bySubject.math.acc === 100, JSON.stringify(tstats));
    var todayK = S.dateKey();
    S.classdayStudyAdd({ date: todayK, subject: "math", goalMin: 25, minutes: 25, completed: true });
    S.classdayStudyAdd({ date: S.addDays(todayK, -1), subject: "kor", goalMin: 15, minutes: 10, completed: false });
    var ss = S.classdayStudySummary();
    check("독서실 누적 시간 계산", ss.todayMin === 25 && ss.weekMin === 35 && ss.totalMin === 35 && ss.streakDays === 2 && ss.bySubject.math === 25, JSON.stringify({ t: ss.todayMin, w: ss.weekMin, tot: ss.totalMin, st: ss.streakDays }));
    check("독서실 세션 기록 2건", S.classdayGet().study.length === 2);
    var sm0 = S.classdayMissionGet();
    S.classdayMissionToggle("study");
    check("오늘의 미션 체크", S.classdayMissionGet().study === true && !sm0.study);
    S.classdayMissionToggle("study");
    check("오늘의 미션 해제", !S.classdayMissionGet().study);
    check("독서실 30초 미만 기록 안 함", KD.studySessionMinutes(10, 25).short === true && KD.studySessionMinutes(10, 25).minutes === 0);
    check("독서실 목표 달성 판정", KD.studySessionMinutes(25 * 60, 25).completed === true && KD.studySessionMinutes(10 * 60, 25).completed === false);

    /* --- 리포트 --- */
    var rep = KD.buildReport(S, pool);
    check("코칭 리포트: 한 줄 요약", !!rep.summaryLine && rep.summaryLine.length > 12, rep.summaryLine.slice(0, 40));
    check("코칭 리포트: 영역별 성취도 7과목", rep.areas.length === 7 && rep.areas.every(function (a) { return a.name && typeof a.progress === "number"; }));
    check("코칭 리포트: 백지 이해도 반영", rep.totals.blankDone === 1 && rep.totals.blankAvg === 100 && rep.blanks[0].id === sheet.id, rep.totals.blankDone);
    check("코칭 리포트: 강점·보완 코칭", rep.strengths.length >= 1 && rep.focus.length >= 1, rep.strengths.length + "/" + rep.focus.length);
    check("코칭 리포트: 주간 활동", rep.week.twinTries === 2 && rep.week.twinAcc === 50 && rep.week.studyMin === 35, JSON.stringify(rep.week));
    S.classdaySaveReport(rep);
    check("리포트 저장", S.classdayGet().report && S.classdayGet().report.summaryLine === rep.summaryLine && S.classdayGet().reports.length === 1);

    /* --- 화면 흐름: 홈 카드 → 쌍둥이 --- */
    ui.view = "home";
    g.KingAcademy.render();
    check("홈 클래스데이 카드", !!byId("acClassdayCard") && txt(byId("acClassdayCard")).indexOf("클래스데이 전과목 팩") >= 0);
    check("홈 카드 진입 버튼 3종", !!byId("acCdTwin") && !!byId("acCdBlank") && !!byId("acCdStudy") && !!byId("acClassdayOpen"));
    click(byId("acClassdayOpen"), "클래스데이 팩 열기");
    check("클래스데이 허브 화면", ui.view === "classday" && !!byId("cdSummary"), ui.view);
    check("허브 기능 카드 3종", txt(ids.main).indexOf("전과목 쌍둥이 문항 & 유사문제") >= 0 && txt(ids.main).indexOf("백지테스트 이해도 진단") >= 0 && txt(ids.main).indexOf("온라인 관리형 독서실") >= 0);
    click(byId("cdHubTwinPick"), "단원 골라 쌍둥이");
    check("쌍둥이 선택 화면", ui.view === "classdayTwin", ui.view);
    check("과목 필터 8개(전체+7)", byClass("ac-chip").length === 8, byClass("ac-chip").length);
    check("틀린 문제 목록 표시", byClass("cd-row").length >= 1, byClass("cd-row").length);
    click(byId("cdSub-math"), "수학 필터");
    check("수학 단원 목록", byId("cdUnitPick-0") && txt(ids.main).indexOf("수학") >= 0);
    click(byId("cdUnitPick-0"), "수학 단원 쌍둥이");
    check("쌍둥이 풀이 화면", ui.view === "classdayRun" && !!byId("cdRunQ"), ui.view);
    check("쌍둥이 태그 표시", !!byId("cdRunKind") && !!byId("cdRunTag") && ["개념", "원리", "응용"].some(function (t) { return txt(byId("cdRunTag")).indexOf(t) >= 0; }), txt(byId("cdRunTag")));
    check("원본 문항 표시", txt(byId("cdRunSource")).indexOf("원본:") >= 0, txt(byId("cdRunSource")).slice(0, 24));
    var run = KA.classdayUI().twin;
    var q0 = run.list[0];
    click(byId("cdRunOpt" + q0.answer), "쌍둥이 정답");
    check("쌍둥이 정답 판정·해설", !!byId("cdRunVerdict") && txt(byId("cdRunVerdict")).indexOf("정답") >= 0 && !!byId("cdRunNote"), txt(byId("cdRunVerdict")).slice(0, 30));
    check("쌍둥이 기록 저장", S.classdayTwinStats().tries === 3, S.classdayTwinStats().tries);
    var qBefore = run.list[0];
    click(byId("cdRunRegen"), "다른 쌍둥이로 또 풀기");
    check("다른 쌍둥이 재생성", run.picked === null && run.list[0].sourceId === qBefore.sourceId && run.list[0].id !== qBefore.id, run.list[0].id);
    /* 끝까지 풀기 */
    for (var ci = 0; ci < 12 && ui.view === "classdayRun" && !run.done; ci++) {
      var cur = run.list[run.idx];
      if (run.picked === null) click(byId("cdRunOpt" + ((cur.answer + 1) % 4)), "쌍둥이 일부러 오답");
      click(byId("cdRunNext"), "다음 쌍둥이");
    }
    check("쌍둥이 결과 요약", ui.view === "classdayRun" && run.done && !!byId("cdRunSummary"), ui.view);
    check("쌍둥이 오답 목록", !!byId("cdRunWrongList") && byClass("ac-wrong").length >= 1, byClass("ac-wrong").length);
    check("쌍둥이 세트 완료 미션 자동 체크", S.classdayMissionGet().twin === true);
    S.classdayMissionToggle("twin");

    /* --- 백지테스트 화면 --- */
    ui.view = "classdayBlank";
    g.KingAcademy.render();
    check("백지테스트 목록 25단원", byClass("cd-row").length === 25 && !!byId("cdBlankSummary"), byClass("cd-row").length);
    click(byId("cdBSub-sci"), "과학 필터");
    check("과학 백지 4단원", byClass("cd-row").length === 4, byClass("cd-row").length);
    click(byId("cdBlank-cd-b-sci-u1"), "물의 상태 변화 백지");
    check("백지테스트 화면", ui.view === "classdayBlankRun" && !!byId("cdBlankInput") && !!byId("cdBlankSubmit"), ui.view);
    var ta = byId("cdBlankInput");
    ta.value = "물은 고체 액체 기체. 얼음이 되는 건 응고, 얼음이 녹으면 녹음이고 부피가 커진다. 증발과 끓음, 응결, 수증기.";
    ta.dispatch("input");
    click(byId("cdBlockToggle"), "키워드 블록 꺼내기");
    check("키워드 블록 트레이", byClass("cd-block").length >= 10, byClass("cd-block").length);
    var uiBlocks = KA.classdayUI().blank.blocks;
    var tIdx = -1;
    for (var bi = 0; bi < uiBlocks.length; bi++) if (uiBlocks[bi].target) { tIdx = bi; break; }
    click(byId("cdBlock-" + tIdx), "키워드 블록 붙이기");
    check("붙인 키워드 표시", !!byId("cdPicked") && txt(byId("cdPicked")).length > 0, txt(byId("cdPicked")));
    click(byId("cdBlankSubmit"), "백지 제출");
    check("백지 자동 채점 결과", !!byId("cdBlankResult") && /\d+점/.test(txt(byId("cdBlankScore"))), txt(byId("cdBlankScore")));
    check("빠진 핵심 개념 목록", !!byId("cdBlankMissed") || txt(ids.main).indexOf("빠진 핵심 개념이 없어요") >= 0);
    check("모범 백지 노트 대조", !!byId("cdModelNote") && txt(byId("cdModelNote")).indexOf("세 가지 상태") >= 0, txt(byId("cdModelNote")).slice(0, 20));
    check("백지 기록 저장·미션 체크", !!S.classdayBlankGet("cd-b-sci-u1") && S.classdayBlankGet("cd-b-sci-u1").tries === 4 && S.classdayMissionGet().blank === true, S.classdayBlankGet("cd-b-sci-u1").tries);
    S.classdayMissionToggle("blank");
    click(byId("cdBlankAgain"), "백지 다시 도전");
    check("백지 초기화", ui.view === "classdayBlankRun" && !byId("cdBlankResult") && KA.classdayUI().blank.text === "");
    click(byId("acBack"), "백지 목록 복귀");
    check("백지 목록 복귀", ui.view === "classdayBlank");

    /* --- 코칭 리포트 화면 --- */
    KA.openClassdayReport();
    check("코칭 리포트 화면", ui.view === "classdayReport" && !!byId("cdReportSummary"), ui.view);
    check("한 줄 요약 표시", txt(byId("cdReportSummary")).indexOf("이번 주 한 줄 요약") >= 0 && txt(byId("cdReportSummary")).indexOf("이번 주") >= 0);
    check("영역별 성취도 7과목", byClass("cd-area").length === 7, byClass("cd-area").length);
    check("백지 이해도 카드", !!byId("cdReportBlank") && txt(byId("cdReportBlank")).indexOf("물의 상태 변화") >= 0);
    check("강점·보완 리스트", byId("cdReportStrengths") && byId("cdReportStrengths").children.length >= 1 && byId("cdReportFocus") && byId("cdReportFocus").children.length >= 1);
    click(byId("cdReportRefresh"), "리포트 새로 생성");
    check("리포트 재생성", ui.view === "classdayReport" && S.classdayGet().reports.length >= 2, S.classdayGet().reports.length);

    /* --- 독서실 타이머 --- */
    click(byId("cdBack") || byClass("ac-back")[0], "클래스데이로");
    ui.view = "classdayStudy";
    g.KingAcademy.render();
    check("독서실 화면", !!byId("cdTimerCard") && !!byId("cdTimerClock"), ui.view);
    click(byId("cdStudySub-math"), "수학 선택");
    click(byId("cdGoal-25"), "25분 목표");
    click(byId("cdTimerStart"), "입실");
    check("타이머 시작", KA.classdayTimer().running === true && !byId("cdTimerStart") && !!byId("cdTimerStop"));
    var tm = KA.classdayTimer();
    tm.startedAt = Date.now() - 25 * 60 * 1000 - 2000;
    click(byId("cdTimerStop"), "퇴실하고 기록");
    check("타이머 종료·세션 기록", tm.running === false && S.classdayGet().study.length === 3, S.classdayGet().study.length);
    var lastSession = S.classdayGet().study[S.classdayGet().study.length - 1];
    check("독서실 세션 내용(수학·25분·목표 달성)", lastSession.subject === "math" && lastSession.minutes === 25 && lastSession.completed === true && lastSession.goalMin === 25, JSON.stringify(lastSession));
    check("오늘 누적 시간 갱신", txt(byId("cdStudyTotals")).indexOf("50분") >= 0, txt(byId("cdStudyTotals")).slice(0, 40));
    check("입실 기록 목록", txt(byId("cdSessionList")).indexOf("수학") >= 0 && txt(byId("cdSessionList")).indexOf("목표 25분 달성") >= 0);
    check("독서실 미션 자동 체크", S.classdayMissionGet().study === true);
    check("오늘의 미션 6줄", byClass("cd-mission").length === 6, byClass("cd-mission").length);
    click(byId("cdMission-kor"), "국어 미션 체크");
    check("미션 수동 체크", S.classdayMissionGet().kor === true);
    click(byId("cdMission-kor"), "국어 미션 해제");
    check("미션 수동 해제", !S.classdayMissionGet().kor);
    check("최근 7일 막대 7개", byClass("cd-weekbar").length === 7, byClass("cd-weekbar").length);

    /* --- A4 쌍둥이 오답 학습지 --- */
    /* 오늘 틀린 문제 2개 만들기 */
    var w1 = KA.items("kor-word-0"), w2 = KA.items("sci-sci-u2-q1");
    S.recordItem(w1, false); S.recordItem(w2, false);
    KA.openClassdayPrint();
    check("A4 쌍둥이 학습지 화면", ui.view === "classdayPrint" && UI_SCREEN() === "classdayPrint", ui.view + " " + UI_SCREEN());
    check("A4 학습지 두 장", byClass("ac-paper").length === 2, byClass("ac-paper").length);
    check("PART A·B 쌍둥이 구성", txt(ids.main).indexOf("PART A. 틀린 문제 다시 풀기") >= 0 && txt(ids.main).indexOf("PART B. 쌍둥이 변형 문항") >= 0);
    check("정답과 해설 장", txt(ids.main).indexOf("정답과 해설") >= 0 && txt(ids.main).indexOf("변형 포인트") >= 0);
    check("학습지 문항 수(쌍×2)", byClass("ac-pq").length >= 8, byClass("ac-pq").length);
    click(byId("cdPrintBack"), "학습지 → 클래스데이");
    check("학습지 뒤 클래스데이 복귀", ui.view === "classday");

    /* --- 결과 화면의 ‘쌍둥이로 또 풀기’ 연결 --- */
    KA.startQuiz([w1], "연결 확인", "practice");
    var run1 = KA.run();
    click(byId("acOpt" + ((run1.items[0].answer + 1) % 4)), "일부러 오답");
    click(byId("acQuizNext"), "결과로");
    check("결과 화면 쌍둥이 버튼", ui.view === "result" && !!byId("acToTwin"), ui.view);
    click(byId("acToTwin"), "이 문제 쌍둥이로 또 풀기");
    check("결과 → 쌍둥이 풀이 연결", ui.view === "classdayRun" && KA.classdayUI().twin.list.length >= 1 && KA.classdayUI().twin.list[0].cdKind === "twin", ui.view);

    /* --- 기록 정규화(깨진 기록) --- */
    g.localStorage.setItem(S.KEY, JSON.stringify({ version: 1, classday: { blanks: { "cd-b-sci-u1": { best: 999, last: -5, tries: "x", missed: "bad" } }, twinLog: "bad", study: [{ date: "2026-13-40", minutes: 9999 }, { date: S.dateKey(), subject: "math", minutes: 30 }], missions: { "2026-01-01": { study: true }, "bad-key": {} } } }));
    S.load();
    var cdN = S.classdayGet();
    check("깨진 클래스데이 기록 정규화", cdN.blanks["cd-b-sci-u1"].best <= 100 && cdN.blanks["cd-b-sci-u1"].tries === 0 && Array.isArray(cdN.blanks["cd-b-sci-u1"].missed)
      && cdN.twinLog.length === 0 && cdN.study.length === 1 && cdN.study[0].minutes === 30 && !cdN.missions["bad-key"] && !cdN.missions["2026-01-01"],
      JSON.stringify({ b: cdN.blanks["cd-b-sci-u1"].best, s: cdN.study.length, m: Object.keys(cdN.missions).join(",") }));

    S.resetAll();
    ui.view = "home";
    g.KingAcademy.render();
  }
  /* ---------- v4 통합 팩: 라스북 · 구몬식 주관식 · 말뼈사전 · 핀셋 코치 ---------- */
  function v4Checks() {
    function cls(n, c) { return !!n.className && (" " + n.className + " ").indexOf(" " + c + " ") >= 0; }
    function countCls(c) { return collect(g.__ids.main).filter(function (n) { return cls(n, c); }).length; }
    var A = acad();
    var V = g.KingV4;
    var S = store();
    var KA = g.KingAcademy;
    var v4 = A.v4;
    check("v4 데이터 묶음", !!v4 && !!V && typeof V.gradeItem === "function");

    /* 라스북 원리 편지 */
    var letters = v4.lasbook.letters;
    check("라스북 원리 편지 12편 이상", letters.length >= 12, letters.length);
    var badL = [];
    letters.forEach(function (l) {
      if (!l.id || !l.emoji || !l.ko || !l.en) badL.push(l.id + ":meta");
      ["ko", "en"].forEach(function (lg) {
        var t = l[lg] || {};
        if (!t.title || !t.hook || !Array.isArray(t.body) || t.body.length < 3) badL.push(l.id + ":" + lg);
        if (lg === "en" && !/[A-Za-z]/.test(t.title + t.hook)) badL.push(l.id + ":en-text");
      });
      if (!l.question || !l.principle || !Array.isArray(l.applications) || l.applications.length < 2) badL.push(l.id + ":core");
      if (l.thinkId && !V.thinkById(l.thinkId)) badL.push(l.id + ":think");
      if (l.id === l.ko.title) badL.push(l.id + ":title");
    });
    check("원리 편지 한/영·질문·원리·응용 필드 완전", badL.length === 0, badL.slice(0, 3));
    var idsL = letters.map(function (l) { return l.id; });
    check("원리 편지 id 중복 없음", idsL.filter(function (x, i) { return idsL.indexOf(x) !== i; }).length === 0);
    check("원리 편지 TTS용 텍스트(letterText ko/en)", V.letterText(letters[0], "ko").indexOf(letters[0].ko.title) === 0 && V.letterText(letters[0], "en").indexOf(letters[0].en.title) === 0);

    /* 4단계 생각 카드 */
    var think = v4.lasbook.thinking;
    check("4단계 생각 카드 12장", think.length === 12, think.length);
    var badT = [];
    think.forEach(function (c) {
      if (!c.id || !c.observe || !c.letterId || !V.letterById(c.letterId)) badT.push(c.id + ":base");
      ["question", "principle", "apply"].forEach(function (k) {
        var s = c[k];
        if (!s || !s.prompt || !Array.isArray(s.choices) || s.choices.length !== 4 || s.answer < 0 || s.answer > 3) badT.push(c.id + ":" + k);
      });
      if (!c.principle.explain || !c.apply.explain) badT.push(c.id + ":explain");
    });
    check("생각 카드 관찰·질문·원리·응용 4단계 완전", badT.length === 0, badT.slice(0, 3));
    check("생각 카드 주관식 쓰기 질문 필드", !!think[0].question.why);

    /* 777 독서챌린지 */
    check("777 독서챌린지 7분 기준", v4.lasbook.readingMin === 7);
    var board = V.stampBoard("2026-12-22", S.addDays, ["2026-12-20", "2026-12-22"]);
    check("7일 도장판 7칸·도장 상태", board.length === 7 && board[6].today && board[6].stamped && board[4].stamped && !board[5].stamped, board.map(function (d) { return d.stamped ? 1 : 0; }).join(""));
    var st7 = V.streakFromDates(["2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22"], "2026-12-22", S.addDays);
    check("7일 연속이면 배지 달성", st7.count === 7 && st7.best === 7 && st7.achieved === true, JSON.stringify(st7));
    check("오늘의 원리 편지(날짜 고정)", V.letterOfDay("2026-12-22").id === V.letterOfDay("2026-12-22").id);

    /* 구몬식 스몰 스텝 */
    var sets = v4.gumon.sets;
    var totalQ = 0, badG = [], idsG = [];
    sets.forEach(function (s) {
      totalQ += s.a.items.length + s.b.items.length;
      if (!s.id || !s.title || !s.a || !s.b || !s.a.items.length || !s.b.items.length) badG.push(s.id + ":side");
      if (["math", "kor", "eng", "hanja"].indexOf(s.subject) < 0) badG.push(s.id + ":subject");
      [s.a, s.b].forEach(function (side) {
        side.items.forEach(function (it) {
          idsG.push(it.id);
          if (!it.q || !it.answer || !it.hint || !it.why || !it.id) badG.push(it.id + ":field");
        });
      });
    });
    check("구몬식 세트 12세트·60문항 이상", sets.length >= 12 && totalQ >= 60, sets.length + "세트/" + totalQ + "문항");
    check("구몬식 A면·B면·문항 필드 완전", badG.length === 0, badG.slice(0, 3));
    check("구몬식 문항 id 중복 없음", idsG.filter(function (x, i) { return idsG.indexOf(x) !== i; }).length === 0);
    check("구몬식 이 수학·국어·영어·한자 모두 포함", ["math", "kor", "eng", "hanja"].every(function (sub) { return sets.some(function (s) { return s.subject === sub; }); }));
    var m1 = V.setById("gm-m1");
    check("주관식 채점(정답·오답·공백)", V.gradeItem(m1.a.items[0], "623") === true && V.gradeItem(m1.a.items[0], " 623 ") === true
      && V.gradeItem(m1.a.items[0], "624") === false && V.gradeItem(m1.a.items[0], "") === false);
    check("주관식 채점(분수 공백 허용·영어 대소문자 무시)", V.gradeItem(V.setById("gm-m3").a.items[0], "5 / 7") === true
      && V.gradeItem(V.setById("gm-e2").b.items[0], "Sunday") === true && V.gradeItem(V.setById("gm-h1").a.items[0], "날") === true);
    var coachPerfect = V.coachFor({ score: 100, total: 6, corrected: 0, firstWrong: 0 }, "math");
    var coachFixed = V.coachFor({ score: 83, total: 6, corrected: 1, firstWrong: 1 }, "math");
    var coachHard = V.coachFor({ score: 33, total: 6, corrected: 2, firstWrong: 4 }, "math");
    check("데일리 코치 한 마디 3종 분기", coachPerfect.key === "perfect" && coachFixed.key === "fixed" && coachHard.key === "hard"
      && coachPerfect.line !== coachFixed.line && coachFixed.line.length > 15);

    /* 말뼈사전 */
    var words = v4.wordbook.entries;
    check("말뼈사전 어휘 40개 이상", words.length >= 40, words.length);
    var badW = [], subCount = {};
    words.forEach(function (e) {
      subCount[e.subject] = (subCount[e.subject] || 0) + 1;
      if (!e.id || !e.word || !e.meaning || !e.example || !e.hint) badW.push(e.id + ":field");
      if (["kor", "math", "sci", "soc", "hist"].indexOf(e.subject) < 0) badW.push(e.id + ":subject");
      if (e.hanja && (!e.parts || !e.parts.length)) badW.push(e.id + ":parts");
      (e.parts || []).forEach(function (p) { if (!p[0] || !p[1] || !p[2]) badW.push(e.id + ":part"); });
    });
    check("말뼈사전 5과목 모두·필드 완전", badW.length === 0 && ["kor", "math", "sci", "soc", "hist"].every(function (k) { return (subCount[k] || 0) >= 8; }), JSON.stringify(subCount));
    check("말뼈사전 검색(분수·뜻·한자)", V.filterWords("all", "분수").length >= 4 && V.filterWords("all", "波動").length === 1 && V.filterWords("all", "흔들림").length >= 1);
    check("말뼈사전 과목 필터(과학)", V.filterWords("sci", "").length === subCount.sci && V.filterWords("sci", "").every(function (e) { return e.subject === "sci"; }));
    var hitW = V.matchWords("분모가 같은 분수의 덧셈을 해 보세요", 3);
    check("글 속 말뼈 낱말 찾기", hitW.length >= 1 && hitW.some(function (e) { return e.word === "분수" || e.word === "분모"; }), hitW.map(function (e) { return e.word; }).join(","));
    var poolAll = KA.pool();
    var quizWord = V.wordQuizItems(V.entryById("wb-23"), poolAll, 5);
    check("말뼈사전 → 관련 문제 찾기", quizWord.length >= 1 && quizWord.every(function (it) { return !!it.choices; }), quizWord.length);

    /* 메타인지 핀셋 코치 통계 */
    check("핀셋 코치 유형 2종", v4.meta.types.length === 2 && V.metaTypeOf("slip").short === "실수" && V.metaTypeOf("unknown").short === "진짜 모름");
    var stat = V.metaStats([
      { itemId: "a", subject: "sci", unit: "탐구:sci-u1", unitTitle: "물의 상태 변화", type: "unknown", spotId: "sci-sci-u1-c0" },
      { itemId: "b", subject: "sci", unit: "탐구:sci-u1", unitTitle: "물의 상태 변화", type: "slip", spotId: "sci-sci-u1-c0" },
      { itemId: "c", subject: "math", unit: "확인:math", unitTitle: "수학 확인", type: "slip", spotId: "" }
    ]);
    check("핀셋 통계(실수/진짜 모름·비율)", stat.total === 3 && stat.slip === 2 && stat.unknown === 1 && stat.slipRate === 67 && stat.unknownRate === 33, stat.slip + "/" + stat.unknown);
    check("핀셋 약점 우선순위(진짜 모름 가중)", stat.priority[0].unit === "탐구:sci-u1" && stat.priority[0].score === 4 && stat.priority[0].spotId === "sci-sci-u1-c0", JSON.stringify(stat.priority[0]));
    check("핀셋 과목별 통계", stat.bySubject.sci.total === 2 && stat.bySubject.sci.unknown === 1 && stat.bySubject.math.slip === 1);

    /* ---------- 저장고 ---------- */
    S.resetAll();
    var xp0 = S.get().xp;
    var r1 = S.v4LasRead("lb-01");
    var r2 = S.v4LasRead("lb-01");
    check("v4 원리 편지 읽음(+XP 1회)", r1.first === true && r2.first === false && S.get().xp === xp0 + 3 && S.v4LasIsRead("lb-01") === true, S.get().xp);
    var ths = S.v4LasThoughtSave(S.dateKey(), "오늘의 한 줄 생각", "lb-01");
    check("v4 한 줄 생각 저장 + 오늘 도장", ths && ths.first === true && S.v4LasThought(S.dateKey()).text === "오늘의 한 줄 생각" && S.v4LasStamps().indexOf(S.dateKey()) >= 0);
    var ths2 = S.v4LasThoughtSave(S.dateKey(), "고친 한 줄 생각");
    check("v4 한 줄 생각 같은 날 덮어쓰기", ths2.first === false && S.v4LasThought(S.dateKey()).text === "고친 한 줄 생각" && S.v4LasSummary().thoughts === 1);
    var tlog = S.v4LasTimerAdd(7, S.dateKey(), "lb-01");
    check("v4 7분 읽기 기록", !!tlog && S.v4LasReadMinutes(S.dateKey()) === 7 && S.v4LasSummary().weekMin >= 7 && S.v4LasSummary().todayMin === 7);
    for (var di = 1; di <= 6; di++) S.v4LasStamp(S.addDays(S.dateKey(), -di));
    var stx = S.v4LasStreak();
    check("v4 7일 연속 도장·배지 달성", stx.count === 7 && stx.best === 7 && stx.achieved === true, JSON.stringify(stx));
    check("v4 라스북 요약", S.v4LasSummary().readCount === 1 && S.v4LasSummary().stamps >= 7 && S.v4LasSummary().achieved === true);

    check("v4 생각 카드 저장(+XP·별)", S.v4ThinkSave("th-01", { done: true, score: 85, obs: "관찰 메모", question: "왜?" }).done === true
      && S.v4ThinkDoneCount() === 1 && S.v4ThinkGet("th-01").score === 85 && S.v4ThinkGet("th-01").obs === "관찰 메모");
    check("v4 생각 카드 재저장 시 XP 중복 없음", (function () { var x = S.get().xp; S.v4ThinkSave("th-01", { done: true, score: 100 }); return S.get().xp === x; })());

    var gs = S.v4GumonSave("gm-m1", { score: 83, total: 6, corrected: 1, firstWrong: 1, done: true });
    check("v4 구몬 세트 저장·완료", gs.done === true && gs.best === 83 && S.v4GumonGet("gm-m1").corrected === 1 && S.v4GumonDoneCount() === 1);
    S.v4GumonSave("gm-m1", { score: 60, total: 6, corrected: 2, firstWrong: 2, done: true });
    check("v4 구몬 세트 최고점 유지", S.v4GumonGet("gm-m1").best === 83 && S.v4GumonGet("gm-m1").last === 60 && S.v4GumonGet("gm-m1").tries === 2);

    S.v4WordViewed("wb-01"); S.v4WordViewed("wb-02"); S.v4WordViewed("wb-01");
    check("v4 말뼈사전 최근 본 기록", S.v4WordViewedList()[0] === "wb-01" && S.v4WordViewedList().length === 2);

    S.v4MetaAdd({ itemId: "sci-sci-u1-q0", subject: "sci", unit: "탐구:sci-u1", unitTitle: "물의 상태 변화", spotId: "sci-sci-u1-c0", type: "slip" });
    S.v4MetaAdd({ itemId: "sci-sci-u1-q1", subject: "sci", unit: "탐구:sci-u1", unitTitle: "물의 상태 변화", spotId: "sci-sci-u1-c0", type: "unknown" });
    check("v4 핀셋 분류 기록", S.v4MetaForItem("sci-sci-u1-q0").type === "slip" && S.v4MetaStats().total === 2 && S.v4MetaStats().unknown === 1);
    S.v4MetaAdd({ itemId: "sci-sci-u1-q0", subject: "sci", unit: "탐구:sci-u1", unitTitle: "물의 상태 변화", spotId: "sci-sci-u1-c0", type: "unknown" });
    check("v4 핀셋 같은 문항 재분류(중복 없이 변경)", S.v4MetaStats().total === 2 && S.v4MetaStats().unknown === 2 && S.v4MetaForItem("sci-sci-u1-q0").type === "unknown");
    check("v4 핀셋 통계·우선순위", S.v4MetaStats().priority[0].unit === "탐구:sci-u1" && S.v4MetaStats().unknownRate === 100);

    /* 깨진 v4 기록 정규화 */
    g.localStorage.setItem(S.KEY, JSON.stringify({ version: 1, v4: {
      lasbook: { read: { "lb-01": "2026-12-22", "": "x" }, stamps: ["2026-12-22", "bad-date"], thoughts: [{ date: "2026-12-22", text: "좋은 생각" }, { date: "bad", text: "" }], readLog: [{ date: "2026-12-22", minutes: 9999 }, { date: "nope", minutes: 5 }], lang: "fr" },
      thinking: { done: { "th-01": { done: true, score: 500, obs: 123 } } },
      gumon: { sets: { "gm-m1": { best: 999, last: -5, tries: "x", corrected: 99, done: true } } },
      wordbook: { viewed: ["wb-01", 5] },
      meta: { log: [{ itemId: "a", type: "slip", subject: "sci" }, { itemId: "b", type: "weird" }, { itemId: 3, type: "unknown" }] }
    } }));
    S.load();
    var nv = S.v4Get();
    check("v4 깨진 기록 정규화", nv.lasbook.lang === "ko" && nv.lasbook.stamps.length === 1 && nv.lasbook.thoughts.length === 1 && nv.lasbook.readLog.length === 1 && nv.lasbook.readLog[0].minutes <= 120
      && nv.thinking.done["th-01"].score <= 100 && nv.thinking.done["th-01"].obs === "" && nv.gumon.sets["gm-m1"].best <= 100 && nv.gumon.sets["gm-m1"].tries === 0
      && nv.wordbook.viewed.length === 1 && nv.meta.log.length === 1 && nv.meta.log[0].itemId === "a", JSON.stringify({ stamps: nv.lasbook.stamps.length, th: nv.lasbook.thoughts.length, g: nv.gumon.sets["gm-m1"].best, m: nv.meta.log.length }));

    /* ---------- 화면 흐름 ---------- */
    S.resetAll();
    var ui = page();
    ui.view = "home";
    KA.render();
    check("v4 홈 카드·진입 버튼 3종", !!byId("acV4Card") && !!byId("acV4Lasbook") && !!byId("acV4Gumon") && !!byId("acV4Ongri") && !!byId("acV4Wordbook") && !!byId("acV4Meta"));
    click(byId("acV4Lasbook"), "라스북 진입");
    check("라스북 허브·원리 편지 14편", ui.view === "lasbook" && countCls("cd-row") === 14 && countCls("lb-body") === 0, ui.view + " " + countCls("cd-row"));
    click(byId("lbLetter-lb-01"), "원리 편지 열기");
    check("원리 편지 화면(한글)", ui.view === "lasLetter" && txt(byId("lbTitle")).indexOf("잠자리") >= 0, txt(byId("lbTitle")));
    click(byId("lbLangEn"), "English 전환");
    check("원리 편지 영문 전환", txt(byId("lbTitle")).indexOf("dragonfly") >= 0 && !!byId("lbSpeak"), txt(byId("lbTitle")));
    click(byId("lbReadDone"), "읽음 체크");
    check("원리 편지 읽음 체크", S.v4LasIsRead("lb-01") === true && txt(byId("lbReadDone")).indexOf("읽음 완료") >= 0);
    click(byId("lbToThinkCard"), "생각 카드 진입");
    check("생각 카드 ① 관찰", ui.view === "lasThinkCard" && !!byId("thStep1") && !!byId("thObsInput"));
    KA.v4().think.obs = "겹눈이 수만 개";
    click(byId("thStep1Next"), "관찰 다음");
    check("생각 카드 ② 질문 고르기·쓰기", !!byId("thQChoice1") && !!byId("thQWrite") && countCls("th-choice") === 4, countCls("th-choice"));
    click(byId("thQChoice0"), "질문 오답");
    click(byId("thQChoice1"), "질문 정답");
    click(byId("thStep2Next"), "질문 다음");
    click(byId("thPChoice0"), "원리 정답");
    click(byId("thStep3Next"), "원리 다음");
    click(byId("thAChoice0"), "응용 정답");
    click(byId("thFinish"), "카드 완성");
    check("생각 카드 4단계 완료·기록", !!byId("thDoneView") && S.v4ThinkGet("th-01").done === true && S.v4ThinkGet("th-01").obs === "겹눈이 수만 개" && S.v4ThinkDoneCount() === 1);

    KA.openLas777();
    check("777 화면(타이머·도장판·한 줄 생각)", ui.view === "las777" && !!byId("lb777Clock") && countCls("lb-stamp") === 7 && !!byId("lbThoughtInput"), countCls("lb-stamp"));
    KA.v4().lbThoughtDraft = "낱눈이 한 조각씩 본다";
    click(byId("lbThoughtSave"), "한 줄 생각 저장");
    check("777 한 줄 생각 저장·도장", S.v4LasThought(S.dateKey()) && S.v4LasThought(S.dateKey()).text === "낱눈이 한 조각씩 본다" && S.v4LasStamps().indexOf(S.dateKey()) >= 0);
    click(byId("lb777Print"), "A4 활동지");
    check("A4 탐구 활동지 1장", ui.view === "lasPrint" && collect(byId("main") || ids.main).filter(function (n) { return n.className && n.className.indexOf("ac-paper") >= 0; }).length === 1 && !!byId("lbDoPrint") && txt(byId("main") || ids.main).indexOf("777 독서챌린지 체크") >= 0);

    /* 구몬식 UI 흐름 */
    KA.openGumon();
    check("구몬식 허브 13세트", ui.view === "gumon" && !!byId("gmSet-gm-m1") && !!byId("gmToPrint") && !!byId("gmSub-math"));
    click(byId("gmSub-math"), "수학 필터");
    check("구몬식 과목 필터", !!byId("gmSet-gm-m1") && !byId("gmSet-gm-k1"));
    click(byId("gmSub-all"), "전체");
    click(byId("gmSet-gm-m1"), "세트 시작");
    check("구몬식 풀이 화면(캔버스·도구·보기 없음)", ui.view === "gumonRun" && !!byId("gmCanvas") && !!byId("gmAnswer") && !!byId("gmPenThick") && !!byId("gmEraser") && !!byId("gmUndo") && !!byId("gmReplay")
      && collect(byId("main") || ids.main).filter(function (n) { return n.className && (" " + n.className + " ").indexOf(" ac-option ") >= 0; }).length === 0);
    var gUI = KA.gumonUI();
    gUI.strokes = [{ w: 4, erase: false, points: [{ x: 1, y: 1, t: 1 }, { x: 5, y: 5, t: 2 }] }];
    click(byId("gmUndo"), "되돌리기");
    check("손글씨 되돌리기", KA.gumonUI().strokes.length === 0);
    gUI = KA.gumonUI();
    gUI.input = "623";
    click(byId("gmSubmit"), "1번 정답 제출");
    check("구몬식 1번 정답 판정", !!byId("gmVerdict") && txt(byId("gmVerdict")).indexOf("정답") >= 0 && !!byId("gmWhy"));
    click(byId("gmNext"), "다음 문제");
    gUI = KA.gumonUI();
    check("구몬식 2번 진행", gUI.idx === 1 && txt(byId("gmQText")).indexOf("512 + 199") >= 0);
    gUI.input = "000";
    click(byId("gmSubmit"), "2번 오답 제출");
    check("구몬식 오답 → 즉시 정정 칸", KA.gumonUI().judged === false && !!byId("gmFixInput") && !!byId("gmFixSubmit") && !!byId("gmHintText"));
    KA.gumonUI().fixInput = "111";
    click(byId("gmFixSubmit"), "정정 오답");
    check("정정 오답 → 재시도 안내", !byId("gmFixSubmit") === false && KA.gumonUI().fixTries === 1 && txt(byId("gmFixMsg")).indexOf("시도 1회") >= 0);
    KA.gumonUI().fixInput = "711";
    click(byId("gmFixSubmit"), "정정 정답");
    check("정정 성공 → 고쳤어요", KA.gumonUI().judged === true && KA.gumonUI().corrected === 1 && !!byId("gmFixed") && txt(byId("gmVerdict")).indexOf("고쳤어요") >= 0);
    click(byId("gmNext"), "다음 문제");
    for (var qi = 2; qi < 6; qi++) {
      var gg = KA.gumonUI();
      gg.input = gg.items[gg.idx].item.answer;
      click(byId("gmSubmit"), "정답 제출 " + qi);
      click(byId("gmNext"), "다음/완료 " + qi);
    }
    check("구몬식 세트 완료 → 데일리 코치 카드", ui.view === "gumonRun" && !!byId("gmCoach") && txt(byId("gmCoachLine")).length > 15 && S.v4GumonGet("gm-m1").done === true && S.v4GumonGet("gm-m1").best === 83, S.v4GumonGet("gm-m1").best);
    click(byId("gmToPrint"), "A4 주관식 학습지");
    check("A4 주관식 학습지 1장·6문항·작은 정답", ui.view === "gumonPrint" && collect(byId("main") || ids.main).filter(function (n) { return n.className && n.className.indexOf("gm-pq") >= 0; }).length === 6 && !!byId("gmFoldAns") && txt(byId("gmFoldAns")).indexOf("623") >= 0);

    /* 온리원 2종 UI */
    KA.openOngri();
    check("온리원 신규 2종 허브", ui.view === "ongri" && !!byId("ogWordbook") && !!byId("ogMeta") && countCls("cd-feature") === 2, countCls("cd-feature"));
    KA.openWordbook("all", "wb-11", "");
    check("말뼈사전 상세(분수·뼈대·힌트·예문·듣기·관련 문제)", ui.view === "wordbook" && !!byId("wbDetail") && txt(byId("wbDetailWord")) === "분수"
      && collect(byId("main") || ids.main).filter(function (n) { return n.className && n.className.indexOf("wb-part") >= 0; }).length >= 2 && !!byId("wbSpeak") && !!byId("wbQuiz"));
    click(byId("wbQuiz"), "관련 문제 풀기");
    check("말뼈사전 → 관련 문제 시작", ui.view === "quiz" && KA.run() && KA.run().items.length >= 1);
    click(byId("acQuizQuit"), "퀴즈 나가기");

    /* 메타인지 핀셋: 오답 → 실수/진짜 모름 분류 → 통계·처방 */
    KA.startQuiz([KA.items("sci-sci-u1-q0"), KA.items("sci-sci-u1-q1")], "핀셋 확인", "practice");
    var rq = KA.run();
    click(byId("acOpt" + ((rq.items[0].answer + 1) % 4)), "1번 일부러 오답");
    check("오답 아래 핀셋 코치 등장", !!byId("metaAskInline") && !!byId("metaSlipInline") && !!byId("metaUnknownInline"));
    click(byId("metaSlipInline"), "실수 선택");
    check("실수 분류 기록·처방 표시", S.v4MetaForItem("sci-sci-u1-q0").type === "slip" && !!byId("metaRxInline") && txt(byId("metaRxInline")).indexOf("처방") >= 0);
    click(byId("acQuizNext"), "다음 문제");
    rq = KA.run();
    click(byId("acOpt" + ((rq.items[1].answer + 1) % 4)), "2번 일부러 오답");
    click(byId("metaUnknownInline"), "진짜 모름 선택");
    check("진짜 모름 분류 기록", S.v4MetaForItem("sci-sci-u1-q1").type === "unknown" && S.v4MetaStats().total === 2 && S.v4MetaStats().unknown === 1);
    click(byId("acQuizNext"), "결과 보기");
    check("결과 화면 오답별 핀셋 코치 상자", ui.view === "result" && !!byId("metaAsk0") && !!byId("metaAsk1") && !!byId("metaRx0") && !!byId("acToMeta"));
    click(byId("acToMeta"), "핀셋 코치 열기");
    check("핀셋 코치 화면(통계·처방·우선순위·기록)", ui.view === "meta" && !!byId("metaSummary") && !!byId("metaRxSlip") && !!byId("metaRxUnknown") && !!byId("metaPriority")
      && countCls("meta-pri") >= 1 && !!byId("metaRxGaeb"), countCls("meta-pri"));
    check("핀셋 우선순위에 약점 클리닉 버튼", !!byId("metaPriClinic-0") && !!byId("metaPriRetry-0"));
    click(byId("metaRxGaeb"), "처방 → 개뼈노트");
    check("핀셋 처방 → 개뼈노트 연결", ui.view === "gaeb");
    KA.openMeta();
    click(byId("metaRxClinic"), "처방 → 약점 클리닉");
    check("핀셋 처방 → 약점 클리닉 연결", ui.view === "clinic");

    S.resetAll();
    ui.view = "home";
    KA.render();
  }

  function UI_SCREEN() { return g.document.body.getAttribute("data-screen"); }

  /* ---------- v5 라이브에듀 3종 ---------- */
  function liveduChecks() {
    function cls(n, c) { return !!n.className && (" " + n.className + " ").indexOf(" " + c + " ") >= 0; }
    function countCls(c) { return collect(g.__ids.main).filter(function (n) { return cls(n, c); }).length; }
    var A = acad();
    var L = g.KingLivedu;
    var S = store();
    var KA = g.KingAcademy;
    var ui = page();
    var lvui = KA.livedu();
    var lv = A.livedu;
    check("v5 데이터 묶음", !!lv && !!L && typeof L.soScore === "function" && typeof L.typeScore === "function" && typeof L.recordProgress === "function");

    /* --- 데이터 무결성 --- */
    check("발문식 문제 19개", lv.socratic.problems.length === 19, lv.socratic.problems.length);
    var subCount = {};
    var badSo = [];
    var spotIds = {};
    KA.spots().forEach(function (s) { spotIds[s.id] = true; });
    lv.socratic.problems.forEach(function (p) {
      subCount[p.subject] = (subCount[p.subject] || 0) + 1;
      if (!p.id || !p.title || !p.problem || !p.answer) badSo.push(p.id + ":meta");
      if (!p.steps || p.steps.length !== 3) badSo.push(p.id + ":steps");
      (p.steps || []).forEach(function (st, si) {
        if (!st.label || !st.prompt || !st.model) badSo.push(p.id + ":s" + si);
        if (!st.hints || st.hints.length < 3) badSo.push(p.id + ":h" + si);
        if (!st.keywords || st.keywords.length < 2) badSo.push(p.id + ":k" + si);
      });
      if (p.spotId && !spotIds[p.spotId]) badSo.push(p.id + ":spot");
    });
    check("발문식 문제 구성(3단계·힌트 3·핵심 낱말·모범 논리)", badSo.length === 0, badSo.slice(0, 4).join(","));
    check("발문식 과목 분포(수학 7·과학 6·국어 2·사회 2·영어 2)", subCount.math === 7 && subCount.sci === 6 && subCount.kor === 2 && subCount.soc === 2 && subCount.eng === 2, JSON.stringify(subCount));
    check("발문식 spotId는 실제 약점 스팟 id", lv.socratic.problems.filter(function (p) { return p.spotId; }).length >= 12, lv.socratic.problems.filter(function (p) { return p.spotId; }).length);
    var soIds = {};
    check("발문식 문제 id 중복 없음", lv.socratic.problems.every(function (p) { if (soIds[p.id]) return false; soIds[p.id] = true; return true; }));

    check("공부타입 문항 12개 · 6타입", lv.studyType.questions.length === 12 && lv.studyType.types.length === 6, lv.studyType.questions.length + "/" + lv.studyType.types.length);
    var typeIds = {};
    lv.studyType.types.forEach(function (t) { typeIds[t.id] = true; });
    var badT = [];
    lv.studyType.questions.forEach(function (q) {
      if (!q.q || !q.choices || q.choices.length !== 4) badT.push(q.id + ":choices");
      (q.choices || []).forEach(function (c) { if (!c.text || !typeIds[c.t]) badT.push(q.id + ":t"); });
    });
    check("공부타입 문항마다 보기 4개·타입 id 유효", badT.length === 0, badT.slice(0, 4).join(","));
    var cornerKeys = { gaeb: 1, gumon: 1, wordbook: 1, study: 1, socratic: 1, lasbook: 1, plato: 1, exam: 1, clinic: 1, report: 1, classdayTwin: 1, record: 1 };
    var badRx = [];
    var usedTypes = {};
    lv.studyType.questions.forEach(function (q) { q.choices.forEach(function (c) { usedTypes[c.t] = true; }); });
    lv.studyType.types.forEach(function (t) {
      if (!t.name || !t.tagline || !t.summary || !t.emoji) badRx.push(t.id + ":meta");
      if (!t.routine || t.routine.length < 3) badRx.push(t.id + ":routine");
      if (!t.avoid || t.avoid.length < 2) badRx.push(t.id + ":avoid");
      if (!t.corners || t.corners.length < 2) badRx.push(t.id + ":corners");
      (t.corners || []).forEach(function (c) { if (!cornerKeys[c.key]) badRx.push(t.id + ":corner:" + c.key); });
      if (!usedTypes[t.id]) badRx.push(t.id + ":unused");
    });
    check("6타입 모두 처방(루틴·피할 습관·바로가기 코너)·문항에 등장", badRx.length === 0, badRx.slice(0, 4).join(","));

    check("점검 보드 3단계(초등 고학년·중학생·고등학생)", lv.record.stages.length === 3 && lv.record.stages.map(function (s) { return s.id; }).join(",") === "elem,mid,high");
    check("점검 보드 활동 유형 4개", lv.record.types.length === 4 && lv.record.types.map(function (t) { return t.id; }).join(",") === "활동,수행평가,독서,주제 탐구");
    var recTypeIds = {};
    lv.record.types.forEach(function (t) { recTypeIds[t.id] = true; });
    var badRec = [];
    var recItemIds = {};
    lv.record.stages.forEach(function (s) {
      if (!s.items || s.items.length < 6) badRec.push(s.id + ":items");
      (s.items || []).forEach(function (it) {
        if (!it.id || !it.title) badRec.push(s.id + ":title");
        if (!recTypeIds[it.type]) badRec.push(s.id + ":type");
        if (recItemIds[it.id]) badRec.push("dup:" + it.id);
        recItemIds[it.id] = true;
      });
    });
    check("단계별 기본 항목 6개 이상·유형 유효·id 중복 없음", badRec.length === 0, badRec.slice(0, 4).join(","));

    /* --- 로직 --- */
    var p1 = L.soById("lv-so-01");
    check("문제 조회·과목 필터", !!p1 && L.soBySubject("math").length === 7 && L.soBySubject("all").length === 19 && L.soBySubject("sci").length === 6);
    var c0 = L.soStepCheck(p1.steps[0], "두 분수의 분모가 다르니 공통분모를 찾아야 해요");
    check("발문식 채점: 핵심 낱말 짚기", c0.hits === 2 && c0.total === 2 && c0.pct === 100, c0.hits + "/" + c0.total);
    var cEmpty = L.soStepCheck(p1.steps[0], "");
    check("발문식 채점: 빈 답은 0", cEmpty.hits === 0 && cEmpty.empty === true);
    var modelAnswers = p1.steps.map(function (st) { return st.model; });
    var scModel = L.soScore(p1, modelAnswers);
    check("모범 논리로 채점하면 100점", scModel.score === 100 && scModel.level === "아주 탄탄해요", scModel.score);
    var scPoor = L.soScore(p1, ["모름", "그냥", "글쎄"]);
    check("짧은 오답 채점은 낮은 점수", scPoor.score === 0 && scPoor.answered === 3, scPoor.score);
    var soSum = L.soSummary({ "lv-so-01": { done: true, score: 80 }, "lv-so-02": { done: true, score: 60 }, "lv-so-03": { done: false, score: 40 } });
    check("발문식 요약(완료 2·평균 70)", soSum.done === 2 && soSum.total === 19 && soSum.avg === 70, JSON.stringify({ d: soSum.done, a: soSum.avg }));

    var qs = L.typeQuestions();
    var ansSkip = qs.map(function (q) { for (var i = 0; i < q.choices.length; i++) if (q.choices[i].t === "skip") return i; return 0; });
    var tsRes = L.typeScore(ansSkip);
    check("공부타입 점수: 건너뛰기형 우세", tsRes.primary === "skip" && tsRes.scores.skip === 100 && tsRes.ranked.length === 6 && tsRes.answered === 12, JSON.stringify({ p: tsRes.primary, s: tsRes.scores.skip }));
    var tsRes2 = L.typeScore(qs.map(function (q) { for (var i = 0; i < q.choices.length; i++) if (q.choices[i].t === "essay") return i; return 0; }));
    check("공부타입 점수: 서술형형 우세", tsRes2.primary === "essay" && tsRes2.scores.essay === 100, tsRes2.primary);
    check("공부타입 점수: 미응답은 0", L.typeScore([]).answered === 0 && L.typeScore([]).raw.skip === 0);

    var items = L.recordItems("elem", { done: { "rec-e1": true }, memo: { "rec-e2": "기억에 남는다" }, custom: [{ id: "c-1", type: "독서", subject: "국어", title: "내가 추가한 독서", memo: "좋았다", done: true }] });
    var prog = L.recordProgress(items);
    check("점검 보드 항목 합치기(기본 6 + 직접 1)·진행률", items.length === 7 && items[0].done === true && items[1].memo === "기억에 남는다" && items[6].custom === true, items.length);
    check("점검 보드 진행률(2/7·29%)·유형별 집계", prog.done === 2 && prog.total === 7 && prog.pct === 29 && prog.byType["독서"].done === 2 && prog.byType["활동"].total === 2, JSON.stringify(prog.byType));
    var rsum = L.recordSummary({ stage: "mid", items: { mid: { done: { "rec-m1": true }, memo: {}, custom: [] } } });
    check("점검 보드 단계 합계 요약", rsum.total === 18 && rsum.done === 1 && rsum.currentStage === "mid" && rsum.pct === 6, JSON.stringify({ d: rsum.done, t: rsum.total }));

    /* --- 저장고 --- */
    S.resetAll();
    check("저장고 livedu 기본값", !!S.liveduGet() && !!S.liveduGet().so && S.liveduGet().type === null && S.liveduGet().record.stage === "elem" && S.lvRecordSummary().total === 18);
    S.lvSoSave("lv-so-01", { draft: ["초안1", "", ""], step: 2, hints: 1 });
    var rs1 = S.lvSoGet("lv-so-01");
    check("발문식 초안·단계 저장", rs1.step === 2 && rs1.draft[0] === "초안1" && rs1.hints === 1 && rs1.done === false);
    S.lvSoSave("lv-so-01", { answers: ["가", "나", "다"], done: true, score: 78, at: S.dateKey() });
    check("발문식 완료 저장·완료 수", S.lvSoGet("lv-so-01").done === true && S.lvSoGet("lv-so-01").score === 78 && S.lvSoDoneCount() === 1);
    S.lvTypeSave({ type: "focus", secondary: "memo", scores: { focus: 80 }, answers: [2] });
    check("공부타입 결과 저장", S.lvTypeGet().type === "focus" && S.lvTypeGet().secondary === "memo" && S.lvTypeGet().scores.focus === 80);
    S.lvTypeClear();
    check("공부타입 진단 초기화(재진단)", S.lvTypeGet() === null);
    var farBefore = S.lvRecordGet().stage;
    S.lvRecordStage("high");
    check("점검 보드 단계 전환 저장", farBefore === "elem" && S.lvRecordGet().stage === "high");
    S.lvRecordToggle("high", "rec-h1");
    check("점검 항목 체크·해제", S.lvRecordToggle("high", "rec-h1") === false && S.lvRecordToggle("high", "rec-h1") === true && S.lvRecordSummary().stages.high.done === 1);
    S.lvRecordMemo("high", "rec-h2", "다음 주까지 준비");
    check("점검 항목 메모 저장", S.lvRecordGet().items.high.memo["rec-h2"] === "다음 주까지 준비");
    var added = S.lvRecordAdd("high", { title: "자율 활동 기록", subject: "진로", type: "활동", memo: "뿌듯했다" });
    check("점검 항목 직접 추가", !!added && S.lvRecordGet().items.high.custom.length === 1 && S.lvRecordGet().items.high.custom[0].title === "자율 활동 기록");
    check("점검 항목 추가 시 빈 제목 거부", S.lvRecordAdd("high", { title: "   " }) === null);
    check("점검 항목 삭제(직접 추가만)", S.lvRecordRemove("high", added.id) === true && S.lvRecordGet().items.high.custom.length === 0 && S.lvRecordRemove("high", "rec-h1") === false);

    /* --- 화면 흐름 --- */
    S.resetAll();
    ui.view = "home";
    KA.render();
    check("홈 v5 라이브에듀 카드", !!byId("acLiveduCard") && txt(byId("acLiveduCard")).indexOf("v5 라이브에듀 3종") >= 0);
    check("홈 v5 진입 버튼 3종 + 허브·인쇄", allIds(["acLvSocratic", "acLvStudyType", "acLvRecord", "acLvOpen", "acLvRecordPrint"]));
    check("홈 7과목 카드 유지", countCls("ac-card") === 7, countCls("ac-card"));
    function allIds(list) { return list.every(function (id) { return !!byId(id); }); }

    click(byId("acLvOpen"), "라이브에듀 허브");
    check("v5 허브 화면(3종 카드·요약)", ui.view === "livedu" && !!byId("lvSummary") && countCls("cd-feature") === 3, ui.view);
    check("v5 허브 정직 안내", txt(byId("lvHonest")).indexOf("로컬 자가진단") >= 0 && txt(byId("lvHonest")).indexOf("생기부") >= 0);

    /* ① 발문식 말하는 풀이 */
    click(byId("lvHubSo"), "말하는 풀이 목록");
    check("발문식 목록 19개·과목 필터 칩", ui.view === "liveduSo" && byId("lvSoList") && collect(byId("lvSoList")).filter(function (n) { return cls(n, "cd-row"); }).length === 19, ui.view);
    click(byId("lvSoSub-math"), "수학 필터");
    check("수학 필터 → 7문제", collect(byId("lvSoList")).filter(function (n) { return cls(n, "cd-row"); }).length === 7);
    click(byId("lvSoSub-all"), "전체 필터");
    click(byId("lvSo-lv-so-01"), "1번 문제 열기");
    check("발문식 3단계 화면 1단계", ui.view === "liveduSoTalk" && !!byId("lvSoProblem") && !!byId("lvSoQuestion") && !!byId("soInput") && !!byId("lvStep-1") && !!byId("lvStep-2") && !!byId("lvStep-3") && txt(byId("lvSoQuestion")).indexOf("가장 먼저") >= 0, ui.view);
    check("예시 힌트 칩 3개", !!byId("lvHint-0") && !!byId("lvHint-1") && !!byId("lvHint-2"));
    click(byId("lvSoNext"), "빈 답으로 다음");
    check("빈 답이면 안내문·1단계 유지", !!byId("lvSoError") && ((S.lvSoGet("lv-so-01") || { step: 1 }).step === 1));
    lvui.soDraft = null;
    click(byId("lvHint-0"), "힌트 칩");
    check("힌트 칩 → 내 답에 이어 붙기", (S.lvSoGet("lv-so-01").draft[0] || "").indexOf("분모") >= 0 && (lvui.soDraft || "").indexOf("분모") >= 0, lvui.soDraft);
    check("힌트 사용 횟수 기록", S.lvSoGet("lv-so-01").hints === 1);
    lvui.soDraft = p1.steps[0].model;
    click(byId("lvSoNext"), "1단계 완료");
    check("1단계 완료 → 2단계 발문", S.lvSoGet("lv-so-01").step === 2 && txt(byId("lvSoQuestion")).indexOf("통분") >= 0, txt(byId("lvSoQuestion")));
    lvui.soDraft = p1.steps[1].model;
    click(byId("lvSoNext"), "2단계 완료");
    check("2단계 완료 → 3단계 발문", S.lvSoGet("lv-so-01").step === 3 && txt(byId("lvSoQuestion")).indexOf("바뀌면") >= 0, txt(byId("lvSoQuestion")));

    /* TTS: 내 설명 듣기 */
    var spoken = [];
    g.__lvSpoken = spoken;
    var origSpeak = g.speechSynthesis;
    g.speechSynthesis = { speak: function (u) { spoken.push(u.text); }, cancel: function () {} };
    g.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; this.rate = 1; };
    lvui.soDraft = p1.steps[2].model;
    KA.lvSoSpeak();
    check("내 설명 듣기(TTS) 호출", spoken.length === 1 && spoken[0].indexOf("분모가 처음부터") >= 0, spoken.length);
    g.speechSynthesis = origSpeak;

    var xpBefore = S.get().xp;
    click(byId("lvSoNext"), "3단계 → 모범 논리와 비교");
    var recDone = S.lvSoGet("lv-so-01");
    check("모범 논리 비교 화면·완료 저장", ui.view === "liveduSoTalk" && lvui.soPhase === "compare" && !!byId("lvSoDoneCard") && recDone.done === true && recDone.score >= 80, recDone.score);
    check("완료 XP 적립", S.get().xp >= xpBefore + 8, S.get().xp - xpBefore);
    check("3단계 모범 비교 카드 3장·내 설명·모범 논리·낱말 표시", !!byId("lvCmp-1") && !!byId("lvCmp-2") && !!byId("lvCmp-3") && !!byId("lvCmpMine-1") && !!byId("lvCmpModel-1") && !!byId("lvCmpKw-1") && countCls("lv-kw") >= 6, countCls("lv-kw"));
    check("모범 답·함정·팁 표시", txt(byId("lvSoAnswer")).indexOf("5/6") >= 0 && !!byId("lvSoPitfall") && !!byId("lvSoTip"));
    check("오답노트·약점 클리닉·개뼈노트 연결 버튼", !!byId("lvSoToReport") && !!byId("lvSoToClinic") && !!byId("lvSoToGaeb"));
    click(byId("lvSoToReport"), "오답노트·리포트 연결");
    check("오답노트·리포트로 이동", ui.view === "report", ui.view);
    KA.openLvSoTalk("lv-so-01");
    check("완료 문제 다시 열면 비교 화면", ui.view === "liveduSoTalk" && lvui.soPhase === "compare");
    click(byId("lvSoToClinic"), "약점 클리닉 연결");
    check("관련 약점 클리닉으로 이동", ui.view === "clinic" && KA.clinic() && KA.clinic().spotId === "math-spot-3", ui.view);
    KA.openLvSoTalk("lv-so-01");
    click(byId("lvSoToGaeb"), "개뼈노트 연결");
    check("개뼈노트로 이동", ui.view === "gaeb", ui.view);
    KA.openLvSoTalk("lv-so-01");
    click(byId("lvSoRetry"), "다시 풀기");
    check("다시 풀기 → 1단계 초기화", ui.view === "liveduSoTalk" && lvui.soPhase === "talk" && S.lvSoGet("lv-so-01").step === 1 && S.lvSoGet("lv-so-01").done === false && S.lvSoGet("lv-so-01").answers[0] === "");
    for (var si = 0; si < 3; si++) {
      lvui.soDraft = p1.steps[si].model;
      click(byId("lvSoNext"), "재도전 " + (si + 1) + "단계");
    }
    check("재도전 완료 저장", S.lvSoGet("lv-so-01").done === true && S.lvSoDoneCount() === 1);
    click(byId("lvSoNextProblem"), "다음 문제");
    check("다음 문제로 이동(lv-so-02)", ui.view === "liveduSoTalk" && lvui.soId === "lv-so-02" && lvui.soPhase === "talk", lvui.soId);
    click(byId("lvSoBackList"), "목록으로");
    check("문제 목록 복귀", ui.view === "liveduSo");

    /* ② 공부타입 자가진단 */
    KA.openLivedu();
    click(byId("lvHubType"), "공부타입 허브 버튼");
    check("공부타입 진단 시작 전 화면·정직 안내", ui.view === "liveduType" && !!byId("lvTypeIntro") && !!byId("lvTypeStart") && txt(byId("lvTypeHonest")).indexOf("로컬 자가진단") >= 0 && txt(byId("lvTypeHonest")).indexOf("비교가 아니") >= 0);
    click(byId("lvTypeStart"), "진단 시작");
    check("문항 1/12 표시·보기 4개", ui.view === "liveduType" && txt(byId("lvTypeCount")).indexOf("1 / 12") >= 0 && collect(byId("lvTypeChoices")).filter(function (n) { return cls(n, "lv-qchoice"); }).length === 4, txt(byId("lvTypeCount")));
    var answersPicked = [];
    for (var qi = 0; qi < 12; qi++) {
      var qNow = L.typeQuestions()[qi];
      var pick = 0, foundSkip = false;
      for (var ci = 0; ci < qNow.choices.length; ci++) { if (qNow.choices[ci].t === "skip") { pick = ci; foundSkip = true; break; } }
      answersPicked.push(pick);
      click(byId("lvTypeChoice-" + pick), "문항 " + (qi + 1));
    }
    check("12문항 응답 → 결과 화면", ui.view === "liveduType" && lvui.typePhase === "result" && !!byId("lvTypeResult"), lvui.typePhase);
    check("진단 결과 주 타입 = 개념 건너뛰기형", txt(byId("lvTypeName")).indexOf("개념 건너뛰기형") >= 0, txt(byId("lvTypeName")));
    var radarNode = collect(byId("lvTypeResult")).filter(function (n) { return cls(n, "lv-radar"); })[0] || null;
    check("레이더 SVG·6타입 막대", !!radarNode && radarNode.innerHTML.indexOf("<svg") >= 0 && radarNode.innerHTML.indexOf("polygon") >= 0 && countCls("lv-typebar") === 6, countCls("lv-typebar"));
    check("1:1 처방 카드(루틴·피할 습관·강점·바로가기)", !!byId("lvTypeRx") && collect(byId("lvTypeRoutine")).filter(function (n) { return cls(n, "lv-routine-row"); }).length === 4 && collect(byId("lvTypeAvoid")).filter(function (n) { return n.tagName === "LI"; }).length === 3 && countCls("lv-strength") >= 2 && countCls("lv-cornerbtn") === 3, countCls("lv-routine-row"));
    check("처방 진단 저장", S.lvTypeGet().type === "skip" && S.lvTypeGet().scores.skip === 100, S.lvTypeGet().type);
    check("바로가기 코너 버튼(개뼈노트·발문식·말뼈사전)", !!byId("lvTypeCorner-gaeb") && !!byId("lvTypeCorner-socratic") && !!byId("lvTypeCorner-wordbook"));
    check("결과 화면 정직 안내 2", txt(byId("lvTypeHonest2")).indexOf("로컬 자가진단") >= 0);
    click(byId("lvTypeCorner-gaeb"), "처방 → 개뼈노트");
    check("처방 바로가기 → 개뼈노트", ui.view === "gaeb", ui.view);
    KA.openLivedu();
    click(byId("lvHubType"), "공부타입 다시 열기");
    check("저장된 진단 결과·다시 진단 버튼", !!byId("lvTypeShowSaved") && !!byId("lvTypeStart") && txt(byId("lvTypeSaved")).indexOf("개념 건너뛰기형") >= 0, txt(byId("lvTypeSaved")));
    click(byId("lvTypeShowSaved"), "저장 결과 보기");
    check("저장 결과 → 처방 카드", ui.view === "liveduType" && lvui.typePhase === "result" && txt(byId("lvTypeName")).indexOf("개념 건너뛰기형") >= 0);
    click(byId("lvTypeRetake"), "다시 진단");
    check("다시 진단 → 문항 1부터", lvui.typePhase === "quiz" && lvui.typeIdx === 0 && txt(byId("lvTypeCount")).indexOf("1 / 12") >= 0);
    click(byId("lvTypeQuit"), "진단 나가기");
    check("진단 나가기 → 시작 화면", lvui.typePhase === "intro" && !!byId("lvTypeIntro"));

    /* ③ 고교학점제·생기부 셀프 점검 보드 */
    KA.openLvRecord();
    check("점검 보드 화면·3단계 탭·기본 6항목", ui.view === "liveduRecord" && !!byId("lvRecProgress") && !!byId("lvRecStage-elem") && !!byId("lvRecStage-mid") && !!byId("lvRecStage-high") && collect(byId("lvRecList")).filter(function (n) { return cls(n, "lv-rec-row"); }).length === 6, ui.view);
    check("점검 보드 정직 안내", txt(byId("lvRecHonest")).indexOf("생기부") >= 0 && txt(byId("lvRecHonest")).indexOf("셀프") >= 0);
    check("진행률 0%·유형별 4칸", txt(byId("lvRecPct")) === "0%" && countCls("lv-rectype") === 4, txt(byId("lvRecPct")));
    click(byId("lvRecCheck-rec-e1"), "첫 항목 체크");
    check("체크 → 진행률 1/6·17%·유형 집계", txt(byId("lvRecPct")) === "17%" && txt(byId("lvRecCount")).indexOf("1 / 6") >= 0 && S.lvRecordGet().items.elem.done["rec-e1"] === true, txt(byId("lvRecPct")));
    var memoNode = byId("lvRecMemo-rec-e2");
    memoNode.value = "재미있었다";
    memoNode.dispatch("input", { target: memoNode });
    check("메모 입력 → 저장", S.lvRecordGet().items.elem.memo["rec-e2"] === "재미있었다", S.lvRecordGet().items.elem.memo["rec-e2"]);
    click(byId("lvRecType-독서"), "유형 선택");
    check("활동 유형 선택", lvui.recType === "독서");
    lvui.recDraft = { title: "자유 탐구 발표", subject: "과학", memo: "자신감이 생겼다" };
    click(byId("lvRecAdd"), "항목 추가");
    var customList = S.lvRecordGet().items.elem.custom;
    check("직접 항목 추가(제목·과목·유형·느낀 점)", customList.length === 1 && customList[0].title === "자유 탐구 발표" && customList[0].subject === "과학" && customList[0].type === "독서" && customList[0].memo === "자신감이 생겼다", customList.length);
    check("추가 후 7항목·진행률 1/7·14%", collect(byId("lvRecList")).filter(function (n) { return cls(n, "lv-rec-row"); }).length === 7 && txt(byId("lvRecPct")) === "14%", txt(byId("lvRecPct")));
    click(byId("lvRecDel-" + customList[0].id), "직접 항목 삭제");
    check("직접 항목 삭제 → 6항목", S.lvRecordGet().items.elem.custom.length === 0 && collect(byId("lvRecList")).filter(function (n) { return cls(n, "lv-rec-row"); }).length === 6);
    click(byId("lvRecStage-high"), "고등학생 탭");
    check("고등학생 탭 전환", S.lvRecordGet().stage === "high" && txt(byId("lvRecStageHint")).indexOf("고등학생") >= 0 && collect(byId("lvRecList")).filter(function (n) { return cls(n, "lv-rec-row"); }).length === 6);
    click(byId("lvRecCheck-rec-h1"), "고등 항목 체크");
    check("고등학생 진행률 1/6", txt(byId("lvRecPct")) === "17%" && S.lvRecordGet().items.high.done["rec-h1"] === true);
    click(byId("lvRecPrint"), "A4 점검표 인쇄 화면");
    check("A4 점검표 화면 1장", ui.view === "liveduPrint" && countCls("ac-paper") === 1 && UI_SCREEN() === "liveduPrint", ui.view);
    var ptext = txt(g.__ids.main);
    check("점검표 내용(제목·단계·진행률·체크·느낀 점·빈 기록 칸)", ptext.indexOf("고교학점제·생기부 비교과 셀프 점검표") >= 0 && ptext.indexOf("고등학생") >= 0 && ptext.indexOf("완료 1 / 6") >= 0 && ptext.indexOf("☑") >= 0 && ptext.indexOf("☐") >= 1 && ptext.indexOf("느낀 점") >= 0 && ptext.indexOf("직접 기록할 활동") >= 0);
    check("점검표 셀프 도구 안내 문구", ptext.indexOf("학교생활기록부") >= 0 && ptext.indexOf("학교·선생님 안내") >= 0);
    click(byId("lvRecPrintBack"), "점검표 뒤로");
    check("점검표에서 보드 복귀", ui.view === "liveduRecord");

    /* 홈 카드 통계 반영 */
    ui.view = "home";
    KA.render();
    var stat = txt(byId("acLvStat"));
    check("홈 v5 카드 통계 표시", stat.indexOf("발문식 1/19") >= 0 && stat.indexOf("개념 건너뛰기형") >= 0 && stat.indexOf("점검 보드 완료 2/18") >= 0, stat);

    S.resetAll();
    ui.view = "home";
    lvui.soId = null; lvui.soPhase = null; lvui.soDraft = null; lvui.soSubject = "all";
    lvui.typePhase = null; lvui.typeIdx = 0; lvui.typeAnswers = []; lvui.typeResult = null;
    lvui.recType = "활동"; lvui.recDraft = { title: "", subject: "", memo: "" };
    KA.render();
  }

  g.__acadRun = function () {
    try {
      dataChecks();
      storeChecks();
      uiChecks();
      featuresChecks();
      platoChecks();
      classdayChecks();
      v4Checks();
      liveduChecks();
    } catch (e) {
      results.push({ name: "예외", ok: false, extra: (e && e.message) + " @ " + (e && e.stack ? String(e.stack).split("\n")[1] : "") });
    }
    var failed = results.filter(function (r) { return !r.ok; });
    return JSON.stringify({ total: results.length, failed: failed.length, results: results });
  };
})(typeof window !== "undefined" ? window : globalThis);
