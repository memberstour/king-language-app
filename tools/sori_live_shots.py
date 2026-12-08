#!/usr/bin/env python3
"""킹링고 소리튠 훈련 화면을 아이폰 크기(390×844)로 찍습니다.

사용:
  python3 tools/sori_live_shots.py                     # 라이브(깃허브 페이지)
  python3 tools/sori_live_shots.py http://127.0.0.1:8000/   # 로컬 미리보기
"""
import os
import sys

from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "https://memberstour.github.io/king-language-app/"
if not BASE.endswith("/"):
    BASE += "/"
OUT = "/workspace/downloads/kinglingo-soritune"
os.makedirs(OUT, exist_ok=True)


def lib_env():
    env = dict(os.environ)
    libs = "/workspace/.libs"
    if os.path.isdir(libs):
        env["LD_LIBRARY_PATH"] = libs + ((":" + env["LD_LIBRARY_PATH"]) if env.get("LD_LIBRARY_PATH") else "")
    return env


errors = []
with sync_playwright() as pw:
    b = pw.chromium.launch(env=lib_env())
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE, wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view-today')")
    page.wait_for_timeout(800)

    banner = page.locator(".sori-banner").first
    banner.scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    page.screenshot(path=os.path.join(OUT, "00-today.png"))
    print("00 today:", banner.inner_text().replace("\n", " / "))

    banner.click()
    page.wait_for_selector(".view-sori")
    page.wait_for_timeout(500)
    page.screenshot(path=os.path.join(OUT, "01-menu.png"))
    print("01 menu:", page.locator(".sori-entry").count(), "entries")

    # 2단계 소리블록 — 블록 하나를 바꾼 화면
    page.locator(".sori-entry").nth(1).click()
    page.wait_for_selector(".view-sori-block")
    page.wait_for_timeout(400)
    page.locator("button.sori-block.is-swap").first.click()
    page.wait_for_timeout(300)
    page.locator("button:has-text('새 문장 듣기')").first.click()
    page.wait_for_timeout(2800)  # +5 XP 알림이 사라진 뒤에 찍습니다.
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(200)
    page.screenshot(path=os.path.join(OUT, "02-block-tuning.png"))
    print("02 block:", page.locator(".sori-line").inner_text())

    # 3단계 음소 귀 구별 — 한 문제 풀고 정답 표시된 화면
    page.locator(".drill-top-row .icon-btn").first.click()
    page.wait_for_selector(".view-sori")
    page.wait_for_timeout(300)
    page.locator(".sori-entry").nth(2).click()
    page.wait_for_selector(".view-sori-ear")
    page.wait_for_timeout(300)
    page.locator("button:has-text('6문제 시작')").first.click()
    page.wait_for_timeout(500)
    answer = page.evaluate("window.KingApp.__ui.sori.ear.quiz[window.KingApp.__ui.sori.ear.idx].answer")
    page.locator(".sori-ear-option").nth(answer).click()
    page.wait_for_timeout(500)
    page.screenshot(path=os.path.join(OUT, "03-ear-quiz.png"))
    print("03 ear:", page.locator(".sori-ear-tip").inner_text())

    # 보너스: 1단계 가려 듣기 확인 화면
    page.locator(".drill-top-row .icon-btn").first.click()
    page.wait_for_selector(".view-sori")
    page.wait_for_timeout(300)
    page.locator(".sori-entry").nth(0).click()
    page.wait_for_selector(".view-sori-listen")
    page.wait_for_timeout(300)
    page.locator("button:has-text('소리 듣기')").first.click()
    page.wait_for_timeout(250)
    page.locator("button:has-text('소리 듣기')").first.click()
    page.wait_for_timeout(300)
    page.locator("button:has-text('스크립트 열기')").first.click()
    page.wait_for_selector(".sori-script")
    page.wait_for_timeout(500)
    page.screenshot(path=os.path.join(OUT, "04-blind-listening.png"))
    print("04 listen:", page.locator(".sori-script .target").inner_text())

    print("콘솔 에러:", errors[:5] if errors else "없음")
    print("가로 넘침:", page.evaluate("({d: document.documentElement.scrollWidth, w: innerWidth})"))
    b.close()
