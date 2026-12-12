#!/usr/bin/env python3
"""라이브 킹링고 「1일 1아웃풋」 화면을 아이폰 크기(390×844)로 찍습니다."""
import os
import sys

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

BASE = "https://memberstour.github.io/king-language-app"
OUT = "/workspace/downloads/kinglingo-output"
os.makedirs(OUT, exist_ok=True)
errors = []

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    page.goto(BASE + "/", wait_until="load")
    page.wait_for_function("window.KingApp && window.KING_OUTPUT")
    page.wait_for_timeout(400)

    # 배너가 있는 오늘 화면
    page.screenshot(path=os.path.join(OUT, "00-today-banner.png"))

    # 오늘의 주제 화면에서 한 문장을 실제로 써 봅니다.
    page.click("#outBanner")
    page.wait_for_timeout(350)
    page.fill("#outAnswer0", "이번 주말에는 집에서 쉬면서 영어 공부를 할 거예요.")
    page.click("#outToWrite")
    page.wait_for_timeout(350)
    topic = page.evaluate("() => window.KING_OUTPUT.topicForDate()")
    pid = topic["patterns"][0]["id"]
    page.click("#outHint-" + pid)
    page.wait_for_timeout(200)
    page.fill("#outMine-" + pid, "i am go to home this weekend")
    page.wait_for_timeout(900)
    page.click("#outCheckBtn-" + pid)
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT, "02-write-feedback.png"))

    page.fill("#outFinal-" + pid, "I'm going to stay home this weekend.")
    page.click("#outSaveBtn-" + pid)
    page.wait_for_timeout(400)
    page.click("#outToSpeak")
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT, "03-speak-diary.png"))

    # 아웃풋 홈 (요청한 01-output.png)
    page.evaluate("() => { window.KingApp.__ui.view = 'output'; window.KingApp.render(); }")
    page.wait_for_timeout(2800)
    page.screenshot(path=os.path.join(OUT, "01-output.png"))
    print("view:", page.evaluate("() => window.KingApp.__ui.view"),
          "| topics:", page.locator(".out-topic").count(),
          "| stats:", page.inner_text("#outStats").replace("\n", " "))
    b.close()

if errors:
    print("콘솔 에러:", errors[:3])
    sys.exit(1)
print("saved:", os.listdir(OUT))
