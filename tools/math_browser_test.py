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
        r.check(after < before, "오답을 모두 맞혔는데 오답노트가 %d → %d 로 줄지 않음" % (before, after))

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
