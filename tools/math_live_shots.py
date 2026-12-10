#!/usr/bin/env python3
"""라이브(깃허브 페이지) 킹수학 화면을 아이폰 크기로 찍습니다."""
import os
import sys

# 이 환경의 크로미움은 /workspace/.libs 의 공유 라이브러리를 씁니다.
_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

URL = "https://memberstour.github.io/king-language-app/math/"
OUT = "/workspace/downloads/king-math"

os.makedirs(OUT, exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL, wait_until="load")
    page.wait_for_function("window.KingMath && document.querySelector('#main .view')")
    page.wait_for_timeout(700)
    page.screenshot(path=os.path.join(OUT, "01-home.png"))
    print("01 home:", page.inner_text(".day-head").replace("\n", " / "))

    # 기본 문제 한 문제를 풀어 3줄 풀이가 보이는 화면
    page.evaluate("() => window.KingMath.openUnit('g4u2')")
    page.wait_for_timeout(300)
    page.evaluate("() => window.KingMath.startPractice('g4u2', 'basic')")
    page.wait_for_timeout(300)
    page.evaluate("""() => {
      const p = window.KingMath.current();
      const b = [...document.querySelectorAll('.quiz-card .choice')]
        .find(x => x.getAttribute('data-choice') === String(p.answer));
      b.click();
    }""")
    page.wait_for_timeout(400)
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(200)
    page.screenshot(path=os.path.join(OUT, "02-practice.png"))
    print("02 practice:", page.inner_text(".quiz-card .quiz-q"))

    # 일부러 틀려 오답노트를 만든 뒤 진도 화면
    page.evaluate("() => window.KingMath.go('exam')")
    page.wait_for_timeout(200)
    page.evaluate("() => window.KingMath.startExam('g4u2')")
    page.wait_for_timeout(300)
    for i in range(10):
        page.evaluate("""() => {
          const p = window.KingMath.current();
          const b = [...document.querySelectorAll('.quiz-card .choice')]
            .find(x => x.getAttribute('data-choice') !== String(p.answer));
          b.click();
        }""")
        page.wait_for_timeout(120)
        page.evaluate("""() => { const b = document.querySelector('.quiz-actions .btn'); if (b) b.click(); }""")
        page.wait_for_timeout(120)
    # 단원평가 목록(보너스)
    page.evaluate("() => window.KingMath.go('exam')")
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT, "06-exam.png"))

    page.evaluate("() => window.KingMath.go('progress')")
    page.wait_for_timeout(500)
    y = page.evaluate("""() => {
      const t = [...document.querySelectorAll('.section-title')]
        .find(n => n.textContent.indexOf('오답노트') >= 0);
      if (!t) return 0;
      return Math.max(0, t.getBoundingClientRect().top + window.scrollY - 120);
    }""")
    page.evaluate("(y) => window.scrollTo(0, y)", y)
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT, "03-exam-or-progress.png"))
    print("03 progress:", page.inner_text(".stat-card").replace("\n", " "), "| 오답",
          page.evaluate("() => window.KingMath.state().wrong.length"))

    # 보너스: 3분 연산 화면
    page.evaluate("() => window.KingMath.startDrill('challenge', 0)")
    page.wait_for_timeout(600)
    page.screenshot(path=os.path.join(OUT, "04-drill.png"))

    # 보너스: 단원 개념 노트
    page.evaluate("() => { window.KingMath.go('learn'); window.KingMath.openUnit('g6u4'); }")
    page.wait_for_timeout(500)
    page.screenshot(path=os.path.join(OUT, "05-concept.png"))

    # 08: A4 학습지 뽑기 (4학년 꺾은선그래프 20문항)
    page.evaluate("() => window.KingMath.openSheet({unitId: 'g4u6'})")
    page.wait_for_timeout(400)
    page.evaluate("() => { const b = [...document.querySelectorAll('.seg-btn')].find(x => x.textContent.trim() === '20문항'); if (b) b.click(); }")
    page.wait_for_timeout(500)
    os.makedirs(OUT, exist_ok=True)
    page.evaluate("""() => {
      const bar = document.getElementById('topbar');
      const h = bar ? bar.getBoundingClientRect().height : 0;
      const y = document.getElementById('sheetPaper').getBoundingClientRect().top + scrollY - h - 10;
      window.scrollTo(0, Math.max(0, y));
    }""")
    page.wait_for_timeout(300)
    page.screenshot(path=os.path.join(OUT, "08-printable-sheet.png"))
    print("08 sheet:", page.evaluate("() => { const s = window.KingMath.sheet(); return s.items.length + '문항 · 그래프 ' + s.items.filter(p => p.graph).length + '개'; }"))

    # 09: 하루 뒤 홈의 간격 반복 복습 카드
    page.evaluate("() => { window.KingMath.debug.shiftClock(86400000); window.KingMath.go('home'); window.scrollTo(0, 0); }")
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT, "09-spaced-review.png"))
    print("09 review card:", page.inner_text("#repeatCard") if page.locator("#repeatCard").count() else "없음")

    # 보너스: 간격 반복 복습 화면
    if page.locator("#repeatCard").count():
        page.click("#repeatCard")
        page.wait_for_timeout(500)
        page.screenshot(path=os.path.join(OUT, "10-spaced-review-run.png"))
        print("10 review run:", page.inner_text(".sip-head").replace("\n", " / "))
    page.evaluate("() => window.KingMath.debug.shiftClock(0)")

    print("콘솔 에러:", errors[:5] if errors else "없음")
    print("가로 넘침:", page.evaluate("({d: document.documentElement.scrollWidth, w: innerWidth})"))
    b.close()
