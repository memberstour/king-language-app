#!/usr/bin/env python3
"""라이브 킹링고에서 맥스AI 기능 3종 화면을 아이폰 크기로 찍습니다.

1) 01-echo-korean-hint.png — 🔁메아리 코칭이 되받아친 대화 + 💬한국어 힌트 카드
2) 02-mate-and-report.png   — 🤝원어민 메이트(Jeremy) 3턴 수다 + 📋1분 수업 리포트

실행: python3 tools/lingo_maxai_shots.py
"""
import os

# 이 환경의 크로미움은 /workspace/.libs 의 공유 라이브러리를 씁니다.
_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

BASE = "https://memberstour.github.io/king-language-app"
OUT = os.environ.get("LINGO_SHOT_DIR", "/workspace/downloads/kinglingo-maxai")

SHOT_H_JS = "() => document.querySelector('#main').scrollHeight + 40"
NAT_JS = ("() => { const r = window.KingApp.roleplayRun();"
          " const s = window.KING_ROLEPLAY.byId(r.id);"
          " return window.KING_ROLEPLAY.naturalIndex(s.turns[r.turn]); }")
DONE_JS = "() => window.KingApp.roleplayRun().done"

os.makedirs(OUT, exist_ok=True)
errors = []
shots = []


def tall_shot(page, path, cap):
    """스크롤 컨테이너 안쪽 내용이 잘리지 않도록 화면을 잠시 길게 만들어 찍습니다."""
    h = min(cap, int(page.evaluate(SHOT_H_JS)))
    page.set_viewport_size({"width": 390, "height": h})
    page.wait_for_timeout(300)
    page.evaluate("() => { const m = document.querySelector('#main'); m.style.scrollBehavior = 'auto'; m.scrollTop = 0; }")
    page.wait_for_timeout(250)
    page.screenshot(path=path)
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(200)
    shots.append((path, h))


with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    page.goto(BASE + "/", wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(400)
    print("라이브 캐시:", page.evaluate("() => navigator.serviceWorker.getRegistrations().then(rs => rs.length)"))

    # ---------------- 1) 메아리 코칭 + 한국어 힌트 ----------------
    page.evaluate("() => { window.KingStore.setPref('rpMode', 'echo'); window.KingApp.startRoleplay('rp-daily-store'); }")
    page.wait_for_timeout(300)
    idx = page.evaluate(NAT_JS)
    wrong = 2 if idx == 1 else 1
    page.locator(".rp-option").nth(wrong).click()
    page.wait_for_timeout(400)
    print("메아리 코칭:", page.inner_text(".rp-line.is-coach")[:70].replace("\n", " / "))

    page.click("#rpHintBtn")
    page.wait_for_timeout(250)
    hint = page.evaluate("() => { const r = window.KingApp.roleplayRun();"
                         " const s = window.KING_ROLEPLAY.byId(r.id);"
                         " const hs = s.turns[r.turn].hints;"
                         " for (let i = 0; i < hs.length; i++) {"
                         "   if (window.KingApp.hintAnswerIndex(hs[i].en) >= 0) return Object.assign({ idx: i }, hs[i]); }"
                         " return Object.assign({ idx: 0 }, hs[0]); }")
    page.locator(".rp-hint-opt").nth(hint["idx"]).click()
    page.wait_for_timeout(2800)
    tall_shot(page, os.path.join(OUT, "01-echo-korean-hint.png"), 1600)
    print("01 힌트:", hint["ko"], "→", hint["en"])

    # ---------------- 2) 원어민 메이트 수다 + 1분 수업 리포트 ----------------
    page.evaluate("() => { window.KingApp.__ui.rpRun = null; window.KingApp.openMate(); }")
    page.wait_for_timeout(300)
    page.click("#mateJeremy")
    page.wait_for_timeout(400)
    print("메이트 첫인사:", page.inner_text(".rp-line.is-npc")[:90].replace("\n", " / "))
    for n in range(12):
        if page.evaluate(DONE_JS):
            break
        turn = page.evaluate("() => window.KingApp.roleplayRun().turn")
        idx = page.evaluate(NAT_JS)
        pick = (2 if idx == 1 else 1) if turn == 0 else idx
        page.locator(".rp-option").nth(pick).click()
        page.wait_for_timeout(280)
    page.wait_for_timeout(2700)
    tall_shot(page, os.path.join(OUT, "02-mate-and-report.png"), 2400)
    print("02 리포트:", page.inner_text("#rpReport")[:120].replace("\n", " / "))

    print("콘솔 에러:", errors[:5] if errors else "없음")
    b.close()

for path, h in shots:
    print("wrote", path, "height", h)
