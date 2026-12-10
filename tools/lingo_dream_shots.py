#!/usr/bin/env python3
"""라이브(깃허브 페이지) 킹링고 1:1 롤플레이·플래너 처방 화면을 아이폰 크기로 찍습니다.

사용: python3 tools/lingo_dream_shots.py
결과: /workspace/downloads/kinglingo-dream/01-roleplay-feedback.png, 02-planner-rx.png
"""
import os
import sys

# 이 환경의 크로미움은 /workspace/.libs 의 공유 라이브러리를 씁니다.
_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

BASE = "https://memberstour.github.io/king-language-app"
OUT = "/workspace/downloads/kinglingo-dream"

# 상단바 바로 아래에 대상 요소를 두고 찍습니다.
SCROLL_JS = """(sel) => {
  const m = document.getElementById('main');
  const p = document.querySelector(sel);
  const th = document.getElementById('topbar').getBoundingClientRect().height;
  if (!p) return false;
  if (m) m.style.scrollBehavior = 'auto';
  const contentTop = p.getBoundingClientRect().top + (m ? m.scrollTop : 0);
  if (m) m.scrollTop = Math.max(0, contentTop - th - 6);
  window.scrollTo(0, Math.max(0, p.getBoundingClientRect().top + window.scrollY - th - 6));
  return true;
}"""

os.makedirs(OUT, exist_ok=True)
errors = []

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # 1) 롤플레이: 추천 시나리오 → 어색한 표현 고르기 → 즉각 교정 카드
    page.goto(BASE + "/", wait_until="load")
    page.wait_for_function("window.KingApp && window.KING_ROLEPLAY && document.querySelector('#rpBanner')")
    print("플래너 처방 카드:", page.locator("#plannerRx").count(), "· 롤플레이 배너:", page.locator("#rpBanner").count())
    page.click("#rpBanner")
    page.wait_for_timeout(500)
    nat = page.evaluate("() => { const r = window.KingApp.roleplayRun(); "
                        "const s = window.KING_ROLEPLAY.byId(r.id); "
                        "return window.KING_ROLEPLAY.naturalIndex(s.turns[r.turn]); }")
    page.locator(".rp-option").nth(1 if nat != 1 else 2).click()
    page.wait_for_timeout(500)
    print("교정 카드:", page.locator("#rpFeedback").count(),
          "·", page.evaluate("() => window.KingApp.roleplayRun().id"))
    page.evaluate(SCROLL_JS, "#rpFeedback")
    page.wait_for_timeout(600)
    page.screenshot(path=os.path.join(OUT, "01-roleplay-feedback.png"))

    # 2) 홈: 방금 교정한 문장이 들어간 오늘의 플래너 처방
    page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
    page.wait_for_timeout(500)
    print("플래너에 교정 문장:", page.locator("#plannerFix").count())
    page.evaluate(SCROLL_JS, "#plannerRx")
    page.wait_for_timeout(600)
    page.screenshot(path=os.path.join(OUT, "02-planner-rx.png"))

    # 넘침 점검 (보고용)
    for name, sel in (("롤플레이", None), ("플래너", "#plannerRx")):
        info = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, vw: window.innerWidth })")
        print("%s 가로: %s / %s" % (name, info["sw"], info["vw"]))

    print("콘솔 에러:", errors[:5] if errors else "없음")
    b.close()
