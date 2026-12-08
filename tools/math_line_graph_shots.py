#!/usr/bin/env python3
"""라이브(깃허브 페이지) 킹수학 4학년 6단원 꺾은선그래프 화면을 찍습니다.

사용: python3 tools/math_line_graph_shots.py
결과: downloads/king-math/04-line-graph-concept.png, downloads/king-math/05-line-graph-quiz.png
검사: 개념 노트 그림 수, 문제 카드의 SVG(점 개수), 가로 넘침, 콘솔 에러, 서비스 워커 캐시 이름
"""
import os
import sys

from playwright.sync_api import sync_playwright

URL = "https://memberstour.github.io/king-language-app/math/"
OUT = "/workspace/downloads/king-math"
CACHE = "kinglingo-math-v3"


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
    page.wait_for_timeout(600)

    units = page.evaluate("() => window.MATH_DATA.gradeOf(4).units.map(u => u.id)")
    print("4학년 단원:", units)
    if "g4u6" not in units:
        print("✗ 라이브에 g4u6이 없습니다.", file=sys.stderr)
        return 1

    # 1) 개념 노트 (첫 개념 + 실제 그래프 그림)
    page.evaluate("() => { window.KingMath.setGrade(4); window.KingMath.openUnit('g4u6'); }")
    page.wait_for_timeout(2000)          # '개념 노트 +10 XP' 알림이 사라진 뒤에 찍어요.
    concept_svgs = page.evaluate("() => document.querySelectorAll('.note-card svg.line-graph').length")
    print("개념 노트 그림:", concept_svgs)
    page.screenshot(path=os.path.join(OUT, "04-line-graph-concept.png"))
    print("  04-line-graph-concept.png ·", page.inner_text(".day-head").replace("\n", " / "))

    # 2) 문제 카드 (실제 그래프 + 네 보기, 전체 카드가 보이도록 전체 페이지)
    page.evaluate("() => window.KingMath.startPractice('g4u6', 'basic')")
    page.wait_for_timeout(500)
    info = page.evaluate("""() => {
      const p = window.KingMath.current();
      const svg = document.querySelector('.quiz-card svg.line-graph');
      return {
        q: p.q, answer: p.answer, kind: p.kind,
        svg: !!svg,
        dots: svg ? svg.querySelectorAll('circle.lg-dot').length : 0,
        values: p.graph ? p.graph.v.length : 0,
        labels: svg ? [...svg.querySelectorAll('.lg-xlab')].map(n => n.textContent) : [],
        choices: document.querySelectorAll('.quiz-card .choice').length,
        overflow: {d: document.documentElement.scrollWidth, w: window.innerWidth}
      };
    }""")
    print("문제:", info["q"], "→", info["answer"])
    print("  그림 점:", info["dots"], "/ 값:", info["values"], "· 보기:", info["choices"], "· 넘침:", info["overflow"])
    # 아래 탭바에 마지막 보기가 가리지 않도록, 내용 높이만큼 세로를 늘려 찍어요.
    for _ in range(2):
        page.wait_for_timeout(200)
        h = page.evaluate("() => Math.ceil(document.documentElement.scrollHeight)")
        if h <= 844:
            break
        page.set_viewport_size({"width": 390, "height": min(h, 2400)})
    page.wait_for_timeout(300)
    page.screenshot(path=os.path.join(OUT, "05-line-graph-quiz.png"))
    print("  05-line-graph-quiz.png (%s px 세로)" % page.evaluate("() => window.innerHeight"))

    page.wait_for_timeout(900)
    caches = page.evaluate("() => (window.caches ? caches.keys() : Promise.resolve([]))")
    print("서비스 워커 캐시:", caches)
    print("콘솔 에러:", errors[:3] if errors else "없음")
    ok = (concept_svgs >= 2 and info["svg"] and info["dots"] == info["values"]
          and info["choices"] == 4 and not errors
          and info["overflow"]["d"] <= info["overflow"]["w"] + 1)
    browser.close()
    pw_ctx.stop()
    print("✓ 라이브 확인 통과" if ok else "✗ 라이브 확인 실패")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
