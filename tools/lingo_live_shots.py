#!/usr/bin/env python3
"""라이브(깃허브 페이지) 킹링고·킹한자 학습지 화면을 아이폰 크기로 찍습니다."""
import os
import sys

# 이 환경의 크로미움은 /workspace/.libs 의 공유 라이브러리를 씁니다.
_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

BASE = "https://memberstour.github.io/king-language-app"
OUT = "/workspace/downloads/kinglingo-sheet"

# 종이를 상단바 바로 아래에 두고 찍습니다. (앱마다 스크롤 컨테이너가 달라 둘 다 맞춥니다)
SCROLL_JS = """(sel) => {
  const m = document.getElementById('main');
  const p = document.querySelector(sel);
  const th = document.getElementById('topbar').getBoundingClientRect().height;
  if (m) m.style.scrollBehavior = 'auto';
  const contentTop = p.getBoundingClientRect().top + (m ? m.scrollTop : 0);
  if (m) m.scrollTop = Math.max(0, contentTop - th - 8);
  window.scrollTo(0, Math.max(0, p.getBoundingClientRect().top + window.scrollY - th - 8));
}"""

os.makedirs(OUT, exist_ok=True)
errors = []


def frame(page, sel, path):
    page.evaluate(SCROLL_JS, sel)
    page.wait_for_timeout(700)
    page.screenshot(path=path)


with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # 1) 킹링고 A4 학습지 (영어 · 혼합 15문항)
    page.goto(BASE + "/", wait_until="load")
    page.wait_for_function("window.KingApp && window.KING_SHEET")
    page.evaluate("() => window.KingApp.openSheet({ lang: 'en', type: 'mixed', count: 15 })")
    page.wait_for_timeout(500)
    frame(page, "#sheetPaper", os.path.join(OUT, "01-lingo-sheet.png"))
    print("01:", page.evaluate("() => window.KingApp.sheet().title"),
          page.locator(".ls-q").count(), "문항")

    # 2) 킹한자 쓰기 연습장 (DAY 1 · 5자)
    page.goto(BASE + "/hanja/", wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.locator(".tab").nth(1).click()
    page.wait_for_timeout(300)
    page.click("#openWs")
    page.wait_for_timeout(500)
    frame(page, ".ws-paper", os.path.join(OUT, "02-hanja-sheet.png"))
    print("02:", page.evaluate("() => window.KingApp.sheetTitle()"),
          page.locator(".ws-item").count(), "칸")

    # 보너스: 입문 쓰기 연습장
    page.goto(BASE + "/beginner/", wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.locator(".tab").nth(1).click()
    page.wait_for_timeout(300)
    page.click("#openWs")
    page.wait_for_timeout(500)
    frame(page, ".ws-paper", os.path.join(OUT, "03-beginner-sheet.png"))
    print("03:", page.evaluate("() => window.KingApp.sheetTitle()"),
          page.locator(".ws-item").count(), "칸")

    print("콘솔 에러:", errors[:5] if errors else "없음")
    b.close()
