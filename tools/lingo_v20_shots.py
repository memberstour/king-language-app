#!/usr/bin/env python3
"""킹링고 v20(배곳 10분 더빙 코스 · 서술형 문법 · 3인 AI 튜터) 대표 화면을 아이폰 390×844로 찍습니다.

사용:
  python3 tools/lingo_v20_shots.py                 # 로컬(저장소 루트)에서
  LINGO_BASE=https://memberstour.github.io/king-language-app python3 tools/lingo_v20_shots.py
결과: /workspace/downloads/kinglingo-v20/
  01-baegot-dubbing.png  02-baegot-writing.png  03-grammar-trap.png  04-tutor-betterway.png
"""
import functools
import http.server
import os
import socketserver
import threading

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = "/workspace/downloads/kinglingo-v20"
PORT = 8793
BASE = os.environ.get("LINGO_BASE", "")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_server():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def shot(page, name):
    page.wait_for_timeout(2600)  # 안내 토스트가 사라진 뒤에 찍습니다.
    page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
    page.wait_for_timeout(150)
    path = os.path.join(OUT, name)
    page.screenshot(path=path)
    print("saved", path)


def main():
    os.makedirs(OUT, exist_ok=True)
    httpd = None
    base = BASE
    if not base:
        httpd = start_server()
        base = "http://127.0.0.1:%d" % PORT
    print("base:", base)

    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True, locale="ko-KR")
        try:
            ctx.grant_permissions(["microphone"])
        except Exception:  # noqa: BLE001
            pass
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        page.goto(base + "/", wait_until="load")
        page.wait_for_function("window.KingApp && window.KING_BAEGOT && window.KING_GRAMMAR && window.KING_TUTOR")
        page.evaluate("() => { window.KingStore.resetAll(); window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(400)

        # 1) 배곳 — 단어를 다 맞히고 1번 대사를 더빙한 장면
        page.evaluate("() => window.KingApp.startBaegot('cafe')")
        page.wait_for_timeout(300)
        quiz = page.evaluate("() => window.KingApp.__ui.baegot.quiz.qs")
        for i, q in enumerate(quiz):
            page.click("#bgOpt-%d-%d" % (i, q["choices"].index(q["answer"])))
            page.wait_for_timeout(120)
        page.click("#bgToDub")
        page.wait_for_timeout(250)
        page.click("#bgDubStart-0")
        page.wait_for_timeout(1200)
        if page.locator("#bgDubSelf-0").count():
            page.click("#bgDubSelf-0")
        try:
            page.wait_for_function("() => window.KingStore.baegot.record('cafe').speak.lines['0']", timeout=9000)
        except Exception:  # noqa: BLE001
            pass
        page.wait_for_timeout(300)
        print("dub:", page.evaluate("() => window.KingStore.baegot.record('cafe').speak.total"))
        shot(page, "01-baegot-dubbing.png")

        # 2) 배곳 — 영작 4항목 채점
        page.click("#bgToWrite")
        page.wait_for_timeout(250)
        words = page.evaluate("() => window.KING_BAEGOT.byId('cafe').write")
        page.fill("#bgWrite0", words[0]["target"])
        page.click("#bgGrade0")
        page.wait_for_timeout(300)
        page.evaluate("() => { const m = document.getElementById('main'); const c = document.querySelector('.bg-fb'); if (m && c) m.scrollTop = c.offsetTop - 90; }")
        page.wait_for_timeout(250)
        shot(page, "02-baegot-writing.png")

        # 3) 서술형 문법 — 함정 칩(didn't + watched)을 고른 오답 화면
        page.evaluate("() => window.KingApp.startGrammarItem('g-f6')")
        page.wait_for_timeout(300)
        for w in ["I", "didn't", "watched", "the", "movie", "yesterday"]:
            page.evaluate("""(t) => { const n=[...document.querySelectorAll('.gm-chip')]
              .find(x=>x.textContent.trim()===t); if (n) n.click(); }""", w)
            page.wait_for_timeout(90)
        page.click("#gmCheck")
        page.wait_for_timeout(400)
        print("grammar ok:", page.evaluate("() => window.KingApp.__ui.grammar.result.ok"))
        shot(page, "03-grammar-trap.png")

        # 4) AI 튜터 — 추천 답변을 고른 직후 Better Way to Say
        page.evaluate("() => window.KingApp.startTutor('jade', 'travel')")
        page.wait_for_timeout(350)
        page.click("#ttChip-0")
        page.wait_for_timeout(500)
        page.evaluate("() => { const m = document.getElementById('main'); const c = document.querySelector('.tt-result'); if (m && c) m.scrollTop = c.offsetTop - 80; }")
        page.wait_for_timeout(250)
        shot(page, "04-tutor-betterway.png")

        print("console errors:", errors[:3])
        b.close()

    if httpd:
        httpd.shutdown()


if __name__ == "__main__":
    main()
