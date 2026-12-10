#!/usr/bin/env python3
"""킹수학 모바일 통합 테스트 — 실제 브라우저(iPhone 390x844)에서 모든 화면을 눌러 봅니다.

사용: python3 tools/math_browser_test.py [--shots]
      MATH_TEST_URL=https://memberstour.github.io/king-language-app/math/ python3 tools/math_browser_test.py
검사 항목
  · 2~6학년 모든 단원과 특별 코스(자연수 집중) 3단원: 개념 노트 → 쪽지시험(OX·빈칸) → 기본/실력 문제 → 단원평가 10문항
  · 3줄 단계별 풀이(무엇을 구할까요 → 식 → 답)가 매 문제에 그려지는가
  · 3분 연산 챌린지·구구단 집중 훈련(타이머·콤보·결과)
  · 오답노트에 쌓이고, 다시 풀어 맞히면 사라지는가
  · 계산 메모장(캔버스에 그리기)
  · 콘솔 에러·페이지 예외 0건, 가로 넘침 0건
"""
import functools
import http.server
import json
import os
import socketserver
import sys
import threading

# 이 환경의 크로미움은 /workspace/.libs 의 공유 라이브러리를 씁니다.
_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT_DIR = os.path.join(os.path.dirname(ROOT), "downloads", os.environ.get("MATH_SHOT_DIR", "math-test"))
PORT = int(os.environ.get("MATH_TEST_PORT", "8731"))
# MATH_TEST_URL 을 주면 라이브 주소를 그대로 점검합니다.
LIVE_URL = os.environ.get("MATH_TEST_URL")

OVERFLOW_JS = """
() => {
  const vw = window.innerWidth;
  const de = document.documentElement;
  const bad = [];
  if (de.scrollWidth > vw + 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > vw + 1) {
        let p = el.parentElement, scrollable = false;
        while (p && p !== document.body) {
          const cs = getComputedStyle(p);
          if (cs.overflowX === 'auto' || cs.overflowX === 'scroll' || cs.overflowX === 'hidden') { scrollable = true; break; }
          p = p.parentElement;
        }
        if (!scrollable) {
          bad.push((el.tagName + '.' + (el.getAttribute('class') || '')).slice(0, 60) +
                   ' right=' + Math.round(r.right));
        }
      }
    }
  }
  return { scrollWidth: de.scrollWidth, vw: vw, bad: bad.slice(0, 6) };
}
"""

PICK_JS = """
(correct) => {
  const KM = window.KingMath, S = KM.session(), p = KM.current();
  if (!p) return { error: 'no current problem' };
  const card = document.querySelector('.quiz-card');
  const btns = [...card.querySelectorAll('.choice')];
  const want = correct
    ? p.answer
    : (btns.map(b => b.getAttribute('data-choice')).find(v => v !== String(p.answer)));
  const target = btns.find(b => b.getAttribute('data-choice') === String(want));
  if (!target) return { error: 'choice not found: ' + want };
  target.click();
  const fresh = document.querySelector('.quiz-card');
  const sol = fresh ? fresh.querySelector('.solution') : null;
  const steps = sol ? sol.querySelectorAll('.sol-step').length : 0;
  const answerText = sol ? (sol.querySelector('.sol-answer') || {}).textContent || '' : '';
  const labels = sol ? [...sol.querySelectorAll('.sol-label')].map(n => n.textContent) : [];
  return {
    q: p.q, answer: p.answer, picked: String(want), kind: p.kind || '',
    choices: btns.length, steps: steps, labels: labels, answerText: answerText,
    banner: fresh && fresh.querySelector('.banner') ? fresh.querySelector('.banner').textContent : '',
    formula: sol ? ((sol.querySelector('.sol-formula') || {}).textContent || '') : '',
    list: sol ? [...sol.querySelectorAll('.sol-list li')].map(n => n.textContent).length : 0
  };
}
"""

GRAPH_JS = """
() => {
  const KM = window.KingMath, p = KM.current();
  if (!p) return { error: 'no current problem' };
  const card = document.querySelector('.quiz-card');
  const svg = card.querySelector('svg.line-graph');
  if (!svg) return { error: 'no svg: ' + p.q };
  if (!p.graph) return { error: 'problem has no graph data: ' + p.q };
  const g = p.graph;
  const dots = [...svg.querySelectorAll('circle.lg-dot')];
  const poly = svg.querySelector('polyline.lg-line');
  const labels = [...svg.querySelectorAll('.lg-xlab')].map(n => n.textContent.trim());
  const ticks = [...svg.querySelectorAll('.lg-tick')].map(n => +n.textContent);
  const unit = svg.querySelector('.lg-unit');
  const box = svg.getBoundingClientRect(), cbox = card.getBoundingClientRect();
  const pts = poly ? poly.getAttribute('points').split(' ').map(s => s.split(',').map(Number)) : [];
  const dotsPos = dots.map(d => [+d.getAttribute('cx'), +d.getAttribute('cy')]);
  return {
    q: p.q, answer: p.answer, kind: p.kind,
    values: g.v, xs: g.x, min: g.min, max: g.max, step: g.step, gu: g.unit,
    dots: dots.length, pts: pts.length, labels: labels, ticks: ticks,
    unitText: unit ? unit.textContent.trim() : '',
    breaks: svg.querySelectorAll('.lg-break').length,
    grids: svg.querySelectorAll('line.lg-grid').length,
    nan: /NaN|undefined/.test(svg.outerHTML),
    svgRight: box.right, cardRight: cbox.right, svgW: box.width,
    dotsPos: dotsPos, ptsPos: pts
  };
}
"""

NEXT_JS = """
() => {
  const b = document.querySelector('.quiz-actions .btn');
  if (!b) return null;
  const label = b.textContent.trim();
  b.click();
  return label;
}
"""


def serve():
    class Quiet(http.server.ThreadingHTTPServer):
        allow_reuse_address = True
        daemon_threads = True

        def log_message(self, *a, **k):
            pass

    httpd = Quiet(("127.0.0.1", PORT), functools.partial(QuietHandler, directory=ROOT))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a, **k):
        pass


class Runner:
    def __init__(self, page):
        self.page = page
        self.fails = []
        self.checks = 0
        self.screens = set()

    def fail(self, msg):
        self.fails.append(msg)

    def check(self, cond, msg):
        self.checks += 1
        if not cond:
            self.fail(msg)
        return cond

    def overflow(self, where):
        r = self.page.evaluate(OVERFLOW_JS)
        self.check(r["scrollWidth"] <= r["vw"] + 1,
                   "%s: 가로 넘침 scrollWidth=%s vw=%s %s" % (where, r["scrollWidth"], r["vw"], r["bad"]))

    def screen(self):
        s = self.page.evaluate("document.body.getAttribute('data-screen')")
        self.screens.add(s)
        return s

    def answer(self, where, correct=True, solution=True):
        """한 문제를 풀고 풀이(3단계)를 검사합니다."""
        info = self.page.evaluate(PICK_JS, correct)
        if info.get("error"):
            self.fail("%s: 보기 클릭 실패 — %s" % (where, info["error"]))
            return None
        self.page.wait_for_timeout(30)
        if info["kind"] == "ox":
            self.check(info["choices"] == 2, "%s: OX 보기가 %d개 — %s" % (where, info["choices"], info["q"]))
        else:
            self.check(info["choices"] == 4, "%s: 보기가 %d개 — %s" % (where, info["choices"], info["q"]))
        if solution:
            self.check(info["steps"] == 3, "%s: 풀이 단계가 %d개 — %s" % (where, info["steps"], info["q"]))
            self.check(info["answerText"].startswith(info["answer"]),
                       "%s: 3단계 답이 '%s' — 기대 '%s' (%s)" % (where, info["answerText"], info["answer"], info["q"]))
            self.check(info["labels"][:1] == ["무엇을 구할까요?"] and "답" in info["labels"],
                       "%s: 풀이 제목이 3줄 구조가 아님 — %s (%s)" % (where, info["labels"], info["q"]))
        if solution and info["kind"] == "word":
            self.check(bool(info["formula"] or info["list"]), "%s: 문장제 풀이에 식이 없음 — %s" % (where, info["q"]))
        if correct:
            self.check("정답" in info["banner"], "%s: 정답인데 칭찬 배너가 없음 — %s" % (where, info["q"]))
        else:
            self.check(info["answer"] in info["banner"], "%s: 오답인데 정답 안내가 없음 — %s" % (where, info["q"]))
        return info

    def next(self, where):
        label = self.page.evaluate(NEXT_JS)
        self.page.wait_for_timeout(30)
        return label


def main():
    shots = "--shots" in sys.argv
    httpd = None if LIVE_URL else serve()
    url = LIVE_URL or "http://127.0.0.1:%d/math/" % PORT
    problems = []
    os.makedirs(SHOT_DIR, exist_ok=True)

    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(
            viewport={"width": 390, "height": 844},
            device_scale_factor=2, is_mobile=True, has_touch=True, locale="ko-KR",
            user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
                       "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        )
        page = ctx.new_page()
        console_errors, page_errors, failed = [], [], []
        page.on("console", lambda m: console_errors.append("%s @ %s" % (m.text, m.location.get("url"))) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.on("requestfailed", lambda r: failed.append("%s %s" % (r.url, r.failure)))

        page.goto(url, wait_until="load")
        page.wait_for_function("window.KingMath && document.querySelector('#main .view')")
        r = Runner(page)

        grades = page.evaluate(
            "() => window.MATH_DATA.grades.map(g => ({g: g.g, label: g.label, "
            "units: g.units.map(u => ({id: u.id, title: u.title, gen: u.gen, "
            "concepts: u.concept.length, words: u.problems.length}))}))")
        quiz_units = page.evaluate("() => Object.keys(window.MATH_QUIZ)")

        r.check(len(grades) == 5, "학년이 %d개" % len(grades))

        # ---------- 홈 ----------
        r.screen()
        r.overflow("홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "01-home.png"))
        home_text = page.inner_text("#main")
        for word in ("킹수학", "오늘의 목표", "연속", "3분 연산", "오답노트"):
            r.check(word in home_text or word in page.inner_text("#topbar"), "홈에 '%s' 없음" % word)

        total_units = sum(len(g["units"]) for g in grades)
        print("학년 %d · 단원 %d개 · 쪽지시험 단원 %d개" % (len(grades), total_units, len(quiz_units)))

        def run_unit(where, u):
            """단원 하나를 개념 노트부터 단원평가까지 끝까지 눌러 봅니다."""
            page.evaluate("(id) => window.KingMath.openUnit(id)", u["id"])
            page.wait_for_timeout(20)
            r.screen()
            r.overflow(where + " 개념")
            body = page.inner_text("#main")
            r.check("개념 암기 노트" in body, "%s: 개념 노트 없음" % where)
            r.check(body.count("예) ") >= u["concepts"], "%s: 개념 예시가 %d개보다 적음" % (where, u["concepts"]))

            # ---- 쪽지시험 ----
            if u["id"] in quiz_units:
                page.evaluate("(id) => window.KingMath.startQuiz(id)", u["id"])
                page.wait_for_timeout(20)
                r.check(r.screen() == "quiz", "%s: 쪽지시험 화면 아님" % where)
                n = page.evaluate("() => { const S = window.KingMath.session(); return S ? S.problems.length : 0; }")
                r.check(n >= 4, "%s: 쪽지시험 문항 %d개" % (where, n))
                for i in range(n):
                    r.overflow("%s 쪽지시험 %d" % (where, i + 1))
                    if not r.answer("%s 쪽지시험 %d/%d" % (where, i + 1, n)):
                        break
                    r.next(where)
                r.check(r.screen() == "quizResult", "%s: 쪽지시험 결과 화면 아님 (%s)" % (where, r.screen()))
                if r.screen() == "quizResult":
                    res = page.inner_text("#main")
                    r.check("/ " in res, "%s: 쪽지시험 점수 표시 없음" % where)

            # ---- 기본 문제 ----
            page.evaluate("(id) => window.KingMath.startPractice(id, 'basic')", u["id"])
            page.wait_for_timeout(20)
            r.check(r.screen() == "solve", "%s: 기본 문제 화면 아님" % where)
            for i in range(3):
                r.overflow("%s 기본문제 %d" % (where, i + 1))
                if not r.answer("%s 기본문제 %d" % (where, i + 1)):
                    break
                r.next(where)

            # ---- 실력 문장제 ----
            page.evaluate("(id) => window.KingMath.startPractice(id, 'adv')", u["id"])
            page.wait_for_timeout(20)
            for i in range(2):
                info = r.answer("%s 실력문장제 %d" % (where, i + 1))
                if info is None:
                    break
                r.check(info["kind"] == "word", "%s: 실력 문제가 문장제가 아님 — %s" % (where, info["q"]))
                r.overflow("%s 실력문장제 %d" % (where, i + 1))
                r.next(where)

            # ---- 단원평가 10문항 ----
            page.evaluate("(id) => window.KingMath.startExam(id)", u["id"])
            page.wait_for_timeout(30)
            r.check(r.screen() == "examRun", "%s: 단원평가 화면 아님" % where)
            n = page.evaluate("() => { const S = window.KingMath.session(); return S ? S.problems.length : 0; }")
            r.check(n == 10, "%s: 단원평가 문항 %d개" % (where, n))
            for i in range(n):
                r.answer("%s 단원평가 %d/%d" % (where, i + 1, n))
                r.next(where)
            r.check(r.screen() == "examResult", "%s: 단원평가 결과 화면 아님 (%s)" % (where, r.screen()))
            if r.screen() == "examResult":
                txt = page.inner_text("#main")
                r.check("100점" in txt, "%s: 만점 결과가 아님 — %s" % (where, txt.split("\n")[1:3]))
                r.check("통과" in txt, "%s: 100점인데 통과 문구 없음" % where)
            r.overflow(where + " 평가결과")

        for g in grades:
            page.evaluate("(g) => window.KingMath.setGrade(g)", g["g"])
            page.wait_for_timeout(20)
            # 학년 탭: 단원 목록
            page.evaluate("() => window.KingMath.go('learn')")
            page.wait_for_timeout(20)
            r.screen()
            r.overflow("%s 단원 목록" % g["label"])
            r.check("단원 학습" in page.inner_text("#main"), "%s: 단원 학습 화면 아님" % g["label"])

            for u in g["units"]:
                run_unit("%s %s(%s)" % (g["label"], u["title"], u["id"]), u)

        # ---------- 특별 코스: 자연수 집중 ----------
        courses = page.evaluate(
            "() => (window.MATH_DATA.courses || []).map(c => ({g: c.g, label: c.label, kicker: c.kicker, "
            "units: c.units.map(u => ({id: u.id, title: u.title, gen: u.gen, "
            "concepts: u.concept.length, words: u.problems.length}))}))")
        r.check(len(courses) == 1, "특별 코스가 %d개" % len(courses))
        pills = page.evaluate("() => document.querySelectorAll('.gradebar .grade-pill').length")
        r.check(pills == 6, "학년·코스 선택이 %d개(5학년 + 코스 1)" % pills)
        print("특별 코스 %s · 단원 %s" % ([c["label"] for c in courses],
                                      [[u["id"] for u in c["units"]] for c in courses]))

        # 홈의 코스 카드로 들어가기
        page.evaluate("(g) => window.KingMath.setGrade(g)", 2)
        page.evaluate("() => window.KingMath.go('home')")
        page.wait_for_timeout(30)
        r.check(page.locator(".course-card").count() >= 1, "홈에 특별 코스 카드가 없음")
        r.overflow("홈(코스 카드)")
        page.locator(".course-card").first.click()
        page.wait_for_timeout(40)
        r.check(r.screen() == "learn", "코스 카드를 누른 화면이 learn이 아님 (%s)" % r.screen())
        course_text = page.inner_text("#main")
        r.check("자연수 집중" in course_text, "코스 화면에 '자연수 집중'이 없음")
        r.check(page.locator(".unit-card").count() == 3, "코스 단원 카드가 %d개" % page.locator(".unit-card").count())
        r.overflow("자연수 집중 코스")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "06-natural-course.png"))

        for c in courses:
            for u in c["units"]:
                run_unit("%s %s(%s)" % (c["label"], u["title"], u["id"]), u)

        # 코스 단원평가 목록에도 3단원이 서는지
        page.evaluate("(g) => window.KingMath.setGrade(g)", courses[0]["g"])
        page.evaluate("() => window.KingMath.go('exam')")
        page.wait_for_timeout(30)
        r.check(page.locator(".exam-row").count() == 3, "코스 단원평가 목록이 %d줄" % page.locator(".exam-row").count())
        r.overflow("코스 단원평가 목록")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "07-natural-quiz.png"))

        # 코스 학년 선택이 새로고침 뒤에도 남는지
        page.reload(wait_until="load")
        page.wait_for_function("window.KingMath")
        page.wait_for_timeout(120)
        r.check(page.evaluate("() => window.KingMath.ui.grade") == courses[0]["g"],
                "새로고침 뒤 코스 선택이 유지되지 않음")
        r.overflow("코스 새로고침")

        # ---------- 일부러 틀려 오답노트 만들고 다시 풀기 ----------
        page.evaluate("(g) => window.KingMath.setGrade(g)", grades[3]["g"])
        unit = grades[3]["units"][0]
        page.evaluate("(id) => window.KingMath.startExam(id)", unit["id"])
        page.wait_for_timeout(20)
        for i in range(10):
            r.answer("오답만들기 %d" % (i + 1), correct=False)
            r.next("오답만들기")
        wrong = page.evaluate("() => window.KingMath.state().wrong.length")
        r.check(wrong >= 6, "오답노트에 %d문제만 쌓임(10문항, 같은 문제 문장은 하나로 합쳐짐)" % wrong)

        page.evaluate("() => window.KingMath.go('progress')")
        page.wait_for_timeout(20)
        r.screen()
        r.overflow("진도·오답노트")
        txt = page.inner_text("#main")
        r.check("오답노트" in txt and "다시 풀기" in txt, "진도 화면에 오답노트 다시 풀기가 없음")

        before = wrong
        page.evaluate("() => window.KingMath.startWrong()")
        page.wait_for_timeout(20)
        r.check(r.screen() == "wrongRun", "오답 다시 풀기 화면 아님 (%s)" % r.screen())
        count = page.evaluate("() => { const S = window.KingMath.session(); return S ? S.problems.length : 0; }")
        for i in range(count):
            if not r.answer("오답 다시풀기 %d/%d" % (i + 1, count)):
                break
            r.next("오답 다시풀기")
        r.check(r.screen() == "wrongResult", "오답 결과 화면 아님 (%s)" % r.screen())
        after = page.evaluate("() => window.KingMath.state().wrong.length")
        r.check(after == before, "오답을 맞혔는데 오답노트가 %d → %d 로 사라짐(간격 반복은 유지)" % (before, after))
        due_after = page.evaluate("() => window.KingMath.review.due().length")
        r.check(due_after == 0, "오답을 모두 맞혔는데 오늘 복습할 문제가 %d개 남음" % due_after)
        staged = page.evaluate("() => window.KingMath.state().wrong.every(w => w.stage >= 1 && w.nextReviewAt > Date.now())")
        r.check(staged, "맞힌 오답의 단계·다음 복습일이 올라가지 않음")

        # ---------- 4학년 6단원 꺾은선그래프: 실제 그림 검사 ----------
        page.evaluate("(g) => window.KingMath.setGrade(g)", 4)
        page.wait_for_timeout(20)
        page.evaluate("() => window.KingMath.openUnit('g4u6')")
        page.wait_for_timeout(30)
        r.screen()
        cg = page.evaluate("() => document.querySelectorAll('.note-card .graph-box svg.line-graph').length")
        r.check(cg >= 2, "g4u6 개념 노트에 꺾은선그래프 그림이 %d개" % cg)
        r.overflow("g4u6 개념 그림")

        def graph_check(where):
            """지금 화면의 문제 카드에 그려진 그래프가 자료와 맞는지 확인합니다."""
            info = page.evaluate(GRAPH_JS)
            if info.get("error"):
                r.fail("%s: %s" % (where, info["error"]))
                return False
            n = len(info["values"])
            ok = True
            ok = r.check(info["dots"] == n, "%s: 찍힌 점 %d개 ≠ 값 %d개 — %s" % (where, info["dots"], n, info["q"])) and ok
            ok = r.check(info["pts"] == n, "%s: 꺾은선 점 %d개 ≠ 값 %d개 — %s" % (where, info["pts"], n, info["q"])) and ok
            ok = r.check(info["labels"] == info["xs"], "%s: 가로축 %s ≠ %s" % (where, info["labels"], info["xs"])) and ok
            ok = r.check(not info["nan"], "%s: 그림에 NaN/undefined — %s" % (where, info["q"])) and ok
            ok = r.check(info["unitText"] == "(" + info["gu"] + ")",
                         "%s: 세로축 단위가 '%s'(기대 '(%s)') — %s" % (where, info["unitText"], info["gu"], info["q"])) and ok
            ok = r.check(info["breaks"] == 1, "%s: 물결선이 %d개 — %s" % (where, info["breaks"], info["q"])) and ok
            want_ticks = int(round((info["max"] - info["min"]) / info["step"])) + 1
            ok = r.check(len(info["ticks"]) == want_ticks and info["grids"] == want_ticks,
                         "%s: 눈금 %d개/눈금선 %d개(기대 %d개) — %s" % (where, len(info["ticks"]), info["grids"], want_ticks, info["q"])) and ok
            ok = r.check(info["svgRight"] <= info["cardRight"] + 0.5 and info["svgW"] > 200,
                         "%s: 그림이 카드 밖으로 나감 (%.1f > %.1f) — %s" % (where, info["svgRight"], info["cardRight"], info["q"])) and ok
            # 값이 높을수록 점이 위(작은 y)에 찍혔는지
            pos = info["dotsPos"]
            if len(pos) == n:
                by_val = sorted(range(n), key=lambda i: -info["values"][i])
                by_y = sorted(range(n), key=lambda i: pos[i][1])
                ok = r.check(by_val == by_y or len(set(info["values"])) < n,
                             "%s: 점 높이가 값과 다름 %s / %s — %s" % (where, info["values"], [p[1] for p in pos], info["q"])) and ok
            return ok

        page.evaluate("() => window.KingMath.startPractice('g4u6', 'basic')")
        page.wait_for_timeout(30)
        for i in range(10):
            graph_check("g4u6 기본 %d" % (i + 1))
            r.overflow("g4u6 기본 %d" % (i + 1))
            if not r.answer("g4u6 기본 %d" % (i + 1)):
                break
            r.next("g4u6 기본")

        page.evaluate("() => window.KingMath.startPractice('g4u6', 'adv')")
        page.wait_for_timeout(30)
        for i in range(4):
            graph_check("g4u6 문장제 %d" % (i + 1))
            r.overflow("g4u6 문장제 %d" % (i + 1))
            if not r.answer("g4u6 문장제 %d" % (i + 1)):
                break
            r.next("g4u6 문장제")

        page.evaluate("() => window.KingMath.startExam('g4u6')")
        page.wait_for_timeout(30)
        for i in range(10):
            graph_check("g4u6 단원평가 %d" % (i + 1))
            if not r.answer("g4u6 단원평가 %d" % (i + 1)):
                break
            r.next("g4u6 단원평가")
        r.check(r.screen() == "examResult", "g4u6 단원평가 결과 화면 아님 (%s)" % r.screen())

        # 일부러 틀려 오답노트에 그래프 문제를 쌓고, 오답노트에서도 그림이 보이는지
        page.evaluate("() => window.KingMath.startExam('g4u6')")
        page.wait_for_timeout(30)
        for i in range(10):
            r.answer("g4u6 오답만들기 %d" % (i + 1), correct=False)
            r.next("g4u6 오답만들기")
        page.evaluate("() => window.KingMath.go('progress')")
        page.wait_for_timeout(30)
        rows = page.evaluate("() => document.querySelectorAll('.wrong-row svg.line-graph').length")
        r.check(rows >= 3, "오답노트 목록에 그래프 그림이 %d개" % rows)
        r.overflow("오답노트 목록(그래프)")
        page.evaluate("() => window.KingMath.startWrong()")
        page.wait_for_timeout(30)
        r.check(r.screen() == "wrongRun", "오답 다시 풀기 화면 아님 (%s)" % r.screen())
        graph_check("오답 다시풀기(그래프)")
        r.overflow("오답 다시풀기(그래프)")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "05-line-graph.png"))

        # ---------- A4 학습지 뽑기 (인쇄 · 빠른 채점) ----------
        page.evaluate("() => window.KingMath.go('home')")
        page.wait_for_timeout(40)
        r.screen()
        r.check(page.locator("#printBanner").count() == 1, "홈에 학습지 뽑기 버튼이 없음")
        r.check("학습지 뽑기" in page.inner_text("#main"), "홈에 '학습지 뽑기' 글자가 없음")
        r.overflow("홈(학습지 버튼)")
        page.click("#printBanner")
        page.wait_for_timeout(120)
        r.check(r.screen() == "sheetView", "학습지 화면이 아님 (%s)" % r.screen())
        r.overflow("학습지 화면")
        sheet = page.evaluate("""() => {
          const s = window.KingMath.sheet();
          return { n: s.items.length, level: s.level, want: s.want, group: String(s.group.g),
                   units: s.items.map(i => i.unit), qs: s.items.map(i => i.q),
                   graphs: s.items.filter(i => i.graph).length };
        }""")
        r.check(sheet["n"] == 10 and sheet["want"] == 10, "기본 학습지가 %d문항(요청 10)" % sheet["n"])
        r.check(len(set(sheet["qs"])) == len(sheet["qs"]), "학습지에 같은 문제가 두 번 나옴")
        r.check(page.locator(".sheet-q").count() == sheet["n"],
                "문제지 문항 %d개 ≠ %d개" % (page.locator(".sheet-q").count(), sheet["n"]))
        r.check(page.locator(".key-row").count() == sheet["n"],
                "정답지가 %d줄 ≠ %d줄" % (page.locator(".key-row").count(), sheet["n"]))
        r.check(page.locator(".sheet-q .sq-choices").count() == sheet["n"], "보기 줄이 빠진 문항이 있음")
        four = page.evaluate("() => [...document.querySelectorAll('.sheet-q')].every(q => q.querySelectorAll('.sq-choice').length === 4)")
        r.check(four, "4지선다가 아닌 문항이 있음")
        r.check(page.locator(".gp-btn").count() == sheet["n"], "빠른 채점 번호가 %d개" % page.locator(".gp-btn").count())
        r.check(page.locator("#sheetPrint").count() == 1, "인쇄 버튼이 없음")

        # 단원·난이도·문항 수 고르기 → 4학년 6단원 꺾은선그래프 20문항
        page.evaluate("() => { const b = [...document.querySelectorAll('.opt-chip')].find(x => x.querySelector('b').textContent.trim() === '4'); b.click(); }")
        page.wait_for_timeout(80)
        page.select_option("#sheetUnit", "g4u6")
        page.wait_for_timeout(80)
        page.evaluate("() => { const b = [...document.querySelectorAll('.seg-btn')].find(x => x.textContent.trim() === '20문항'); b.click(); }")
        page.wait_for_timeout(120)
        gs = page.evaluate("""() => {
          const s = window.KingMath.sheet();
          return { n: s.items.length, unit: s.unitId, group: String(s.group.g),
                   units: [...new Set(s.items.map(i => i.unit))],
                   graphs: s.items.filter(i => i.graph).length,
                   qs: s.items.map(i => i.q) };
        }""")
        r.check(gs["n"] == 20, "20문항을 골랐는데 %d문항" % gs["n"])
        r.check(gs["unit"] == "g4u6" and gs["units"] == ["g4u6"], "고른 단원(g4u6)의 문제만 나오지 않음 %s" % gs["units"])
        r.check(gs["group"] == "4", "4학년 학습지가 아님 (%s)" % gs["group"])
        r.check(len(set(gs["qs"])) == 20, "20문항에 같은 문제가 있음")
        r.check(gs["graphs"] >= 3, "꺾은선그래프 문제가 %d개뿐" % gs["graphs"])
        drawn = page.evaluate("""() => {
          const s = window.KingMath.sheet(), qs = [...document.querySelectorAll('.sheet-q')];
          const bad = [];
          s.items.forEach((p, i) => {
            const svg = qs[i].querySelector('svg.line-graph');
            if (p.graph && (!svg || !svg.querySelectorAll('circle.lg-dot').length))
              bad.push({ i: i + 1, q: p.q });
            if (svg && /NaN|undefined/.test(svg.outerHTML)) bad.push({ i: i + 1, q: p.q, nan: true });
          });
          return bad;
        }""")
        r.check(not drawn, "학습지 그래프가 그려지지 않은 문항: %s" % drawn[:3])
        r.overflow("학습지(그래프 20문항)")

        # 정답지 표기(①~④)가 실제 보기 순서와 맞는가
        keyok = page.evaluate("""() => {
          const s = window.KingMath.sheet(), qs = [...document.querySelectorAll('.sheet-q')],
                keys = [...document.querySelectorAll('.key-row')], C = ['①', '②', '③', '④'];
          const bad = [];
          s.items.forEach((p, i) => {
            const idx = p.choices.indexOf(String(p.answer));
            const spans = [...qs[i].querySelectorAll('.sq-choice b')].map(b => b.textContent);
            const key = keys[i].querySelector('.key-a').textContent.trim();
            const steps = keys[i].querySelector('.key-steps');
            if (spans[idx] !== String(p.answer)) bad.push({ i: i + 1, why: '보기' });
            if (key !== C[idx] + ' ' + p.answer) bad.push({ i: i + 1, why: '정답지 ' + key });
            if (!steps || !steps.textContent.trim()) bad.push({ i: i + 1, why: '풀이 없음' });
          });
          return bad;
        }""")
        r.check(not keyok, "정답지·풀이가 어긋난 문항: %s" % keyok[:3])

        # 인쇄 뷰: 앱 헤더·탭바·버튼·채점판은 숨고 문제지·정답지만 남는가
        page.emulate_media(media="print")
        page.wait_for_timeout(150)
        pr = page.evaluate("""() => {
          const cs = (sel) => { const n = document.querySelector(sel); return n ? getComputedStyle(n).display : 'missing'; };
          const key = document.getElementById('sheetKey');
          return { top: cs('#topbar'), tab: cs('.tabbar'), opt: cs('.sheet-options'), tools: cs('.sheet-tools'),
                   gp: cs('.gp-wrap'), nav: cs('.subbar'), intro: cs('.sheet-intro'),
                   papers: document.querySelectorAll('.sheet-paper').length,
                   breakBefore: getComputedStyle(key).pageBreakBefore,
                   cols: getComputedStyle(document.querySelector('.sheet-list')).columnCount,
                   keyCols: getComputedStyle(document.querySelector('.sheet-key-list')).columnCount,
                   paperVisible: getComputedStyle(document.getElementById('sheetPaper')).display };
        }""")
        r.check(pr["top"] == "none", "인쇄에 상단 헤더가 남음 (%s)" % pr["top"])
        r.check(pr["tab"] == "none", "인쇄에 하단 탭바가 남음 (%s)" % pr["tab"])
        for k, nm in (("opt", "학습지 선택 상자"), ("tools", "인쇄 버튼"), ("gp", "빠른 채점판"), ("nav", "뒤로가기")):
            r.check(pr[k] == "none", "인쇄에 %s가 남음 (%s)" % (nm, pr[k]))
        r.check(pr["papers"] == 2, "인쇄에 실리는 종이가 %d장(문제지+정답지 2장)" % pr["papers"])
        r.check(pr["paperVisible"] != "none", "인쇄에 문제지가 숨겨짐")
        r.check(pr["breakBefore"] == "always", "정답지가 새 장에서 시작하지 않음 (%s)" % pr["breakBefore"])
        r.check(pr["cols"] == "2" and pr["keyCols"] == "2", "A4 두 단 배치가 아님 (%s/%s)" % (pr["cols"], pr["keyCols"]))
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "08-print.png"), full_page=True)
        page.emulate_media(media="screen")
        page.wait_for_timeout(120)
        r.overflow("학습지(화면 복귀)")

        # 인쇄 버튼이 window.print를 부르는가
        page.evaluate("() => { window.__printed = 0; window.print = () => { window.__printed++; }; }")
        page.click("#sheetPrint")
        page.wait_for_timeout(80)
        r.check(page.evaluate("() => window.__printed") == 1, "인쇄 버튼이 window.print를 부르지 않음")

        # ---------- 빠른 채점 → 오답노트·간격 반복 큐 ----------
        wrong_before = page.evaluate("() => window.KingMath.state().wrong.length")
        n_sheet = page.evaluate("() => window.KingMath.sheet().items.length")
        target = [2, 5]
        for no in target:
            page.click(".gp-btn[data-no='%d']" % no)
            page.wait_for_timeout(30)
        r.check(page.locator(".gp-btn.is-wrong").count() == len(target),
                "틀림 표시가 %d개" % page.locator(".gp-btn.is-wrong").count())
        page.click("#gpSave")
        page.wait_for_timeout(120)
        wrong_after = page.evaluate("() => window.KingMath.state().wrong.length")
        r.check(wrong_after >= wrong_before, "채점 저장 뒤 오답노트가 %d → %d 로 줄음" % (wrong_before, wrong_after))
        marked = page.evaluate("""() => {
          const s = window.KingMath.sheet();
          return [s.items[1], s.items[4]].map(p => p.unit + '::' + p.q);
        }""")
        fresh = page.evaluate("""(ids) => ids.map(id => {
          const w = window.KingMath.state().wrong.find(x => x.id === id);
          if (!w) return null;
          return { stage: w.stage, d: (w.nextReviewAt - window.KingMath.debug.now()) / 86400000, id: w.id };
        })""", marked)
        r.check(all(x is not None for x in fresh), "빠른 채점으로 담은 오답이 오답노트에 없음 %s" % fresh)
        r.check(all(x and x["stage"] == 0 for x in fresh), "새 오답의 단계가 0이 아님 %s" % fresh)
        r.check(all(x and 0.9 < x["d"] < 1.1 for x in fresh), "새 오답의 다음 복습일이 내일이 아님 %s" % fresh)
        r.check(page.locator("#gpSave").inner_text().strip() == "다시 저장", "저장 뒤 버튼이 바뀌지 않음")

        # 홈: 아직 오늘 복습할 문제는 없고 '다음 복습' 안내가 뜨는가
        page.evaluate("() => window.KingMath.go('home')")
        page.wait_for_timeout(80)
        r.check(page.locator("#repeatCard").count() == 0, "오늘 복습할 문제가 없는데 복습 카드가 뜸")
        r.check(page.locator("#repeatNext").count() == 1, "홈에 다음 복습 안내가 없음")
        r.check("다음 복습" in page.inner_text("#repeatNext"), "'다음 복습' 문구가 없음")
        r.overflow("홈(다음 복습)")

        # ---------- 간격 반복 복습: 1일 → 3일 → 7일 → 14일 → 30일 ----------
        page.evaluate("() => window.KingMath.debug.shiftClock(86400000)")
        page.evaluate("() => window.KingMath.go('home')")
        page.wait_for_timeout(80)
        due = page.evaluate("() => window.KingMath.review.queue().length")
        r.check(page.locator("#repeatCard").count() == 1, "하루 뒤인데 홈에 복습 카드가 없음")
        card_text = page.inner_text("#repeatCard")
        r.check("오늘의 간격 반복 복습" in card_text, "복습 카드 문구가 없음 — %s" % card_text)
        r.check(due >= 1 and "(%d문제)" % due in card_text, "복습 카드에 문제 수(%d)가 없음 — %s" % (due, card_text))
        r.overflow("홈(복습 카드)")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "09-review-card.png"))
        page.click("#repeatCard")
        page.wait_for_timeout(100)
        r.check(r.screen() == "sipRun", "간격 반복 복습 화면이 아님 (%s)" % r.screen())
        hint = page.inner_text(".sip-hint")
        r.check("복습" in hint and "다음 복습은" in hint, "복습 힌트에 다음 복습일이 없음 — %s" % hint)
        r.check("1일 단계" in page.inner_text(".sip-title"), "1일 단계 표시가 없음")
        r.overflow("간격 반복 복습")

        # 첫 문제 정답 → 3일 뒤
        first_id = page.evaluate("() => { const p = window.KingMath.current(); return p.unit + '::' + p.q; }")
        r.answer("간격 반복 1")
        st = page.evaluate("""(id) => { const w = window.KingMath.state().wrong.find(x => x.id === id);
          return w ? { stage: w.stage, d: (w.nextReviewAt - window.KingMath.debug.now()) / 86400000, found: true } : { found: false }; }""", first_id)
        r.check(st["found"] and st["stage"] == 1, "정답을 맞혔는데 단계가 1이 아님 %s" % st)
        r.check(st["found"] and 2.9 < st["d"] < 3.1, "다음 복습이 3일 뒤가 아님 %s" % st)
        r.next("간격 반복 1")

        # 두 번째 문제 오답 → 1일로 초기화
        second_id = page.evaluate("() => { const p = window.KingMath.current(); return p.unit + '::' + p.q; }")
        r.answer("간격 반복 2", correct=False)
        st2 = page.evaluate("""(id) => { const w = window.KingMath.state().wrong.find(x => x.id === id);
          return w ? { stage: w.stage, d: (w.nextReviewAt - window.KingMath.debug.now()) / 86400000 } : {}; }""", second_id)
        r.check(st2.get("stage") == 0, "틀렸는데 단계가 0으로 돌아가지 않음 %s" % st2)
        r.check(st2.get("d") is not None and 0.9 < st2["d"] < 1.1, "틀린 문제의 다음 복습이 내일이 아님 %s" % st2)

        # 남은 문제도 정답으로 마무리 → 결과 화면
        guard = 0
        while r.screen() != "sipResult" and guard < 40:
            guard += 1
            r.next("간격 반복 마무리")
            if r.screen() == "sipResult":
                break
            r.answer("간격 반복 마무리 %d" % guard)
        r.check(r.screen() == "sipResult", "복습 결과 화면이 아님 (%s)" % r.screen())
        if r.screen() == "sipResult":
            res = page.inner_text("#main")
            r.check("복습 후" in res and "졸업" in res, "복습 결과 화면에 복습 후·졸업 안내가 없음")
            r.overflow("복습 결과")
            if shots:
                page.screenshot(path=os.path.join(SHOT_DIR, "09-spaced-review.png"))

        # 30일 단계를 통과하면 졸업(오답노트에서 사라짐)
        graded = page.evaluate("""() => {
          const st = window.KingMath.state(); if (!st.wrong.length) return null;
          st.wrong.forEach(w => { w.stage = 1; w.nextReviewAt = Date.now() + 86400000; });
          const w = st.wrong[0]; w.stage = 4; w.nextReviewAt = Date.now() - 1000;
          return { id: w.id, q: w.q };
        }""")
        r.check(graded is not None, "졸업 시험에 쓸 오답이 없음")
        if graded:
            page.evaluate("() => window.KingMath.go('home')")
            page.wait_for_timeout(60)
            page.evaluate("() => window.KingMath.startSip()")
            page.wait_for_timeout(80)
            r.check(r.screen() == "sipRun", "30일 단계 복습 화면이 아님 (%s)" % r.screen())
            cur_id = page.evaluate("() => { const p = window.KingMath.current(); return p.unit + '::' + p.q; }")
            r.check(cur_id == graded["id"], "30일 단계 문제가 복습에 나오지 않음")
            r.check("30일 단계" in page.inner_text(".sip-title"), "30일 단계 표시가 없음")
            r.answer("졸업 시험")
            gone = page.evaluate("""(id) => !window.KingMath.state().wrong.some(w => w.id === id)""", graded["id"])
            r.check(gone, "30일 단계를 통과했는데 오답노트에 남음")
            r.check(page.evaluate("() => window.KingMath.state().sipGraduated") >= 1, "졸업 수가 올라가지 않음")
        page.evaluate("() => window.KingMath.debug.shiftClock(0)")

        # ---------- 3분 연산 · 구구단 ----------
        page.evaluate("() => window.KingMath.go('drill')")
        page.wait_for_timeout(20)
        r.screen()
        r.overflow("3분연산 메뉴")
        txt = page.inner_text("#main")
        r.check("3분 연산 챌린지" in txt and "구구단 집중 훈련" in txt, "3분연산 메뉴 문구 없음")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "02-practice.png"))

        page.evaluate("() => window.KingMath.startDrill('challenge', 0)")
        page.wait_for_timeout(120)
        r.check(r.screen() == "drill", "3분 챌린지 화면 아님")
        r.overflow("3분 챌린지")
        # 콤보 확인: 3문제 연속 정답
        for i in range(3):
            r.answer("3분 챌린지 %d" % (i + 1), solution=False)
            page.wait_for_timeout(420)
        combo = page.evaluate("() => { const S = window.KingMath.session(); return [S.correct, S.combo, S.maxCombo]; }")
        r.check(combo[0] >= 3 and combo[2] >= 3, "3분 챌린지 콤보가 쌓이지 않음 %s" % combo)
        timer_text = page.inner_text("#drillTimer")
        r.check(":" in timer_text, "타이머 표시 없음 (%s)" % timer_text)
        page.evaluate("() => { window.KingMath.session().endsAt = Date.now() + 400; }")
        page.wait_for_timeout(1200)
        r.check(r.screen() == "drillResult", "3분 챌린지 결과 화면 아님 (%s)" % r.screen())
        r.overflow("3분 챌린지 결과")

        for dan in (0, 2, 7):
            page.evaluate("(d) => window.KingMath.startDrill('gugu', d)", dan)
            page.wait_for_timeout(60)
            r.check(r.screen() == "drill", "구구단 %s단 화면 아님" % dan)
            info = r.answer("구구단 %s단" % dan, solution=False)
            if info:
                r.check("×" in info["q"], "구구단 문제가 곱셈이 아님 — %s" % info["q"])
                q = info["q"]
                if dan:
                    if "? =" in q:      # '6 × ? = 42' 처럼 고른 단이 빈칸일 때
                        r.check(info["answer"] == str(dan), "구구단 %s단인데 빈칸 답이 '%s' — %s" % (dan, info["answer"], q))
                    else:
                        r.check(q.split(" × ")[0].strip() == str(dan), "구구단 %s단인데 문제가 '%s'" % (dan, q))
            page.evaluate("() => { window.KingMath.session().endsAt = Date.now() + 300; }")
            page.wait_for_timeout(1100)
            r.check(r.screen() == "drillResult", "구구단 %s단 결과 화면 아님 (%s)" % (dan, r.screen()))

        # ---------- 계산 메모장 ----------
        page.evaluate("() => window.KingMath.go('learn')")
        page.wait_for_timeout(20)
        page.evaluate("(id) => window.KingMath.startPractice(id, 'basic')", unit["id"])
        page.wait_for_timeout(30)
        page.evaluate("() => window.KingMath.setMemo(true)")
        page.wait_for_timeout(120)
        r.check(page.is_visible("#memo"), "계산 메모장이 열리지 않음")
        box = page.locator("#memoCanvas").bounding_box()
        if box:
            x, y = box["x"], box["y"]
            page.mouse.move(x + 30, y + 30)
            page.mouse.down()
            page.mouse.move(x + 120, y + 90, steps=8)
            page.mouse.up()
            page.wait_for_timeout(120)
            painted = page.evaluate("""() => {
              const c = document.getElementById('memoCanvas');
              const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
              let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
              return n;
            }""")
            r.check(painted > 200, "메모장에 그린 획이 남지 않음 (%d px)" % painted)
            page.evaluate("() => document.getElementById('memoClear').click()")
            page.wait_for_timeout(80)
            cleared = page.evaluate("""() => {
              const c = document.getElementById('memoCanvas');
              const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
              let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
              return n;
            }""")
            r.check(cleared == 0, "메모장 전체 지우기가 안 됨 (%d px 남음)" % cleared)
        else:
            r.fail("메모장 캔버스를 찾을 수 없음")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "03-memo.png"))
        page.evaluate("() => document.getElementById('memoClose').click()")
        page.wait_for_timeout(60)
        r.check(not page.is_visible("#memo"), "메모장 닫기가 안 됨")

        # ---------- 진도 화면 ----------
        page.evaluate("() => window.KingMath.go('progress')")
        page.wait_for_timeout(30)
        r.overflow("진도")
        txt = page.inner_text("#main")
        r.check("학년별 달성률" in txt and "연속" in txt, "진도 화면 구성이 빠짐")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "04-progress.png"))

        # ---------- 학년 전환 · 새로고침 후 저장 유지 ----------
        page.evaluate("() => window.KingMath.setGrade(6)")
        page.wait_for_timeout(30)
        r.overflow("6학년 전환")
        xp_before = page.evaluate("() => window.KingMath.state().xp")
        page.reload(wait_until="load")
        page.wait_for_function("window.KingMath")
        page.wait_for_timeout(150)
        xp_after = page.evaluate("() => window.KingMath.state().xp")
        r.check(xp_after == xp_before, "새로고침 후 XP가 %s → %s" % (xp_before, xp_after))
        r.check(page.evaluate("() => window.KingMath.ui.grade") == 6, "새로고침 후 학년이 유지되지 않음")

        # ---------- 서비스 워커 ----------
        page.wait_for_timeout(800)
        sw = page.evaluate("() => navigator.serviceWorker.getRegistrations().then(r => r.map(x => x.scope))")
        r.check(any("/math/" in s for s in sw), "서비스 워커가 등록되지 않음 %s" % sw)

        # ---------- 콘솔·네트워크 ----------
        real_failed = [f for f in failed if "favicon" not in f]
        r.check(not console_errors, "콘솔 에러 %d건: %s" % (len(console_errors), console_errors[:5]))
        r.check(not page_errors, "페이지 예외 %d건: %s" % (len(page_errors), page_errors[:5]))
        r.check(not real_failed, "요청 실패 %d건: %s" % (len(real_failed), real_failed[:5]))

        browser.close()

    if httpd:
        httpd.shutdown()

    print("검사 %d개 · 화면 %s" % (r.checks, sorted(x for x in r.screens if x)))
    if r.fails:
        print("실패 %d개" % len(r.fails))
        for f in r.fails[:60]:
            print("  ✗", f)
        if len(r.fails) > 60:
            print("  ... 그 밖에 %d개" % (len(r.fails) - 60))
        return 1
    print("✓ 모바일 통합 테스트 통과 (가로 넘침·콘솔 에러 0건)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
