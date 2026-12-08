#!/usr/bin/env python3
"""라이브(깃허브 페이지) 킹수학 '자연수 집중 코스' 화면을 찍습니다.

사용: python3 tools/math_natural_shots.py
결과: downloads/king-math/06-natural-course.png, downloads/king-math/07-natural-quiz.png
검사: 코스 3단원이 라이브에 있는지, 학년·코스 선택 6개, 문제 카드의 보기 4개와 3단계 풀이,
      가로 넘침, 콘솔 에러, 서비스 워커 캐시 이름(kinglingo-math-v4)
"""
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
CACHE = "kinglingo-math-v4"


def tall(page, limit=2400):
    """아래 탭바에 내용이 가리지 않도록 화면 높이를 내용만큼 늘립니다."""
    for _ in range(3):
        page.wait_for_timeout(200)
        h = page.evaluate("() => Math.ceil(document.documentElement.scrollHeight)")
        if h <= 844 or page.evaluate("() => window.innerHeight") >= limit:
            break
        page.set_viewport_size({"width": 390, "height": min(h, limit)})
    page.wait_for_timeout(250)


def main():
    os.makedirs(OUT, exist_ok=True)
    pw_ctx = sync_playwright().start()
    browser = pw_ctx.chromium.launch()
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL, wait_until="load")
    page.wait_for_function("window.KingMath && document.querySelector('#main .view')")
    page.wait_for_timeout(800)

    course = page.evaluate("""() => {
      const c = (window.MATH_DATA.courses || [])[0];
      return c ? {g: c.g, label: c.label, units: c.units.map(u => u.id + ':' + u.title)} : null;
    }""")
    pills = page.evaluate("() => document.querySelectorAll('.gradebar .grade-pill').length")
    print("특별 코스:", course)
    print("학년·코스 선택:", pills)
    if not course or len(course["units"]) != 3 or pills != 6:
        print("✗ 라이브에 자연수 집중 코스가 없습니다.", file=sys.stderr)
        browser.close()
        pw_ctx.stop()
        return 1

    # 1) 자연수 집중 코스 화면 (3단원 카드)
    page.evaluate("() => window.KingMath.openCourse('nat')")
    page.wait_for_timeout(1800)          # '개념 노트 +10 XP' 알림이 사라진 뒤에 찍어요.
    page.evaluate("() => window.scrollTo(0, 0)")
    units = page.locator(".unit-card").count()
    print("코스 단원 카드:", units)
    tall(page, 1400)
    page.screenshot(path=os.path.join(OUT, "06-natural-course.png"))
    print("  06-natural-course.png ·", page.inner_text(".day-head").replace("\n", " / "))
    page.set_viewport_size({"width": 390, "height": 844})

    # 2) 자연수 2단원 문제를 하나 풀어 3단계 풀이까지 보이는 화면
    page.evaluate("() => window.KingMath.startPractice('nat2', 'basic')")
    page.wait_for_timeout(400)
    info = page.evaluate("""() => {
      const p = window.KingMath.current();
      const btns = [...document.querySelectorAll('.quiz-card .choice')];
      const target = btns.find(b => b.getAttribute('data-choice') === String(p.answer));
      if (target) target.click();
      const sol = document.querySelector('.quiz-card .solution');
      return {
        q: p.q, answer: p.answer, kind: p.kind,
        choices: btns.length,
        steps: sol ? sol.querySelectorAll('.sol-step').length : 0,
        banner: (document.querySelector('.quiz-card .banner') || {}).textContent || '',
        overflow: {d: document.documentElement.scrollWidth, w: window.innerWidth}
      };
    }""")
    print("문제:", info["q"], "→", info["answer"], "· 보기", info["choices"], "· 풀이", info["steps"], "단계")
    page.evaluate("() => window.scrollTo(0, 0)")
    tall(page, 1600)
    page.screenshot(path=os.path.join(OUT, "07-natural-quiz.png"))
    print("  07-natural-quiz.png (%s px 세로)" % page.evaluate("() => window.innerHeight"))

    page.wait_for_timeout(900)
    caches = page.evaluate("() => (window.caches ? caches.keys() : Promise.resolve([]))")
    print("서비스 워커 캐시:", caches)
    print("콘솔 에러:", errors[:3] if errors else "없음")
    ok = (units == 3 and info["choices"] == 4 and info["steps"] == 3
          and "정답" in info["banner"] and not errors and CACHE in caches
          and info["overflow"]["d"] <= info["overflow"]["w"] + 1)
    browser.close()
    pw_ctx.stop()
    print("✓ 라이브 확인 통과" if ok else "✗ 라이브 확인 실패")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
