#!/usr/bin/env python3
"""라이브 킹아카데미 화면을 아이폰 크기(390×844)로 찍습니다.
저장: /workspace/downloads/king-academy/01-home.png, 02-subjects.png, 03-gaebbyeo-report.png (+04~08)
"""
import os
import sys

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

BASE = "https://memberstour.github.io/king-language-app/academy/"
OUT = "/workspace/downloads/king-academy"
os.makedirs(OUT, exist_ok=True)
errors = []


def shot(page, name, full=False):
    page.wait_for_timeout(2600)  # 토스트가 사라진 뒤
    page.screenshot(path=os.path.join(OUT, name), full_page=full)


with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    page.goto(BASE, wait_until="load")
    page.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
    page.wait_for_timeout(600)

    # 01 홈 (오늘의 미션 · D-Day · 약점 클리닉이 보이는 첫 화면)
    page.evaluate("() => window.scrollTo(0, 0)")
    shot(page, "01-home.png")

    # 02 과목
    page.locator(".ac-tab").nth(1).click()
    page.wait_for_timeout(400)
    shot(page, "02-subjects.png")

    # 03 개뼈노트 (완성 화면)
    page.locator(".ac-tab").nth(4).click()
    page.wait_for_timeout(400)
    page.click("#acGaebSub-sci")
    page.wait_for_timeout(300)
    page.fill("#acRecallText", "물은 고체·액체·기체로 상태가 바뀐다. 얼음이 녹고, 물이 증발하며, 수증기가 응결한다.")
    page.click("#acRecallSave")
    page.wait_for_timeout(400)
    page.locator(".ac-key").first.click()
    page.click("#acKeyCheck")
    page.wait_for_timeout(300)
    page.click("#acKeyNext")
    page.wait_for_timeout(300)
    page.fill("#acExplainText", "물은 온도에 따라 상태가 바뀌고, 얼음이 되면 부피가 커진다. 김은 수증기가 아니라 작은 물방울이다.")
    page.locator("#acGaebCheck0").check()
    page.wait_for_timeout(150)
    page.click("#acExplainDone")
    page.wait_for_timeout(500)
    shot(page, "03-gaebbyeo-report.png")

    # 04 문해력 → 05 약점 클리닉 → 06 D-Day → 07 리포트 → 08 A4 학습지
    page.evaluate("() => { window.KingAcademy.__ui.view = 'reading'; window.KingAcademy.render(); }")
    page.wait_for_timeout(400)
    page.click("#acReading-rd-kor-1")
    page.wait_for_timeout(400)
    shot(page, "04-reading.png")

    page.evaluate("""() => {
      const it = window.KingAcademy.items('sci-sci-u1-q1');
      window.KingAcadStore.recordItem(it, false);
      window.KingAcademy.__ui.view = 'home';
      window.KingAcademy.render();
    }""")
    page.wait_for_timeout(400)
    page.evaluate("() => { window.KingAcademy.__ui.clinicFilter = null; window.KingAcademy.__ui.view = 'clinic'; window.KingAcademy.render(); }")
    page.wait_for_timeout(500)
    shot(page, "05-clinic.png")

    page.evaluate("""() => {
      window.KingAcadStore.challengeSave({
        name: '2학기 기말고사', date: window.KingAcadStore.addDays(window.KingAcadStore.dateKey(), 12),
        units: ['sci|sci-u1', 'kor|지문:kor-p1'], concepts: { 'sci|sci-u1': true }, masters: {}, createdAt: new Date().toISOString()
      });
      window.KingAcademy.__ui.view = 'dday';
      window.KingAcademy.render();
    }""")
    page.wait_for_timeout(500)
    shot(page, "06-dday.png")

    page.evaluate("() => { window.KingAcademy.__ui.view = 'report'; window.KingAcademy.render(); }")
    page.wait_for_timeout(600)
    shot(page, "07-report.png")

    page.evaluate("() => { window.KingAcademy.makeSheet(15); window.KingAcademy.__ui.view = 'print'; window.KingAcademy.render(); }")
    page.wait_for_timeout(500)
    page.emulate_media(media="print")
    page.wait_for_timeout(300)
    page.evaluate("() => { window.scrollTo(0, 0); const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
    shot(page, "08-print.png", full=True)
    page.emulate_media(media="screen")

    # 미션 카드 4개 · 스팟 수 확인
    print("mission cards:", page.evaluate("() => window.KingAcademy.todayMission().cards.length"),
          "| spots:", page.evaluate("() => window.KingAcademy.spots().length"),
          "| pool:", page.evaluate("() => window.KingAcademy.pool().length"))
    b.close()

if errors:
    print("콘솔 에러:", errors[:4])
    sys.exit(1)
print("saved:", sorted(os.listdir(OUT)))
