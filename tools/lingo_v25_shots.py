#!/usr/bin/env python3
"""킹링고 v25(최선 순환 4스킬 · 정이조 3분 리뷰 · 뇌새김 그림·파형) 대표 화면을 아이폰 390×844로 찍습니다.

사용:
  python3 tools/lingo_v25_shots.py                    # 라이브(깃허브 페이지)
  LINGO_BASE=http://127.0.0.1:8797 python3 tools/lingo_v25_shots.py   # 로컬
결과: /workspace/downloads/kinglingo-v25/
  01-chosen-essay.png       최선 — 에세이 2중 첨삭(① 문법 교정 + ② 자연스러움 + 강점/약점)
  02-jeongijo-review.png    정이조 — 3분 Review Test(180초 타이머·5문항)
  03-noesegim-wave.png      뇌새김 — 원어민↔내 발음 파형 비교 + 강세·억양·속도 코칭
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
OUT = os.environ.get("LINGO_SHOT_OUT", "/workspace/downloads/kinglingo-v25")
PORT = int(os.environ.get("LINGO_SHOT_PORT", "8797"))
BASE = os.environ.get("LINGO_BASE", "https://memberstour.github.io/king-language-app")
HOME = "http://127.0.0.1:%d" % PORT


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_server():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def shot(page, name, scroll=None, wait=2400, top=False, pad=210):
    page.wait_for_timeout(wait)
    if scroll:
        page.evaluate("""([sel, pad]) => {
          const m = document.getElementById('main');
          const n = document.querySelector(sel);
          if (m && n) m.scrollTop = Math.max(0, n.offsetTop - pad);
        }""", [scroll, pad])
        page.wait_for_timeout(250)
    elif top:
        page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
        page.wait_for_timeout(150)
    path = os.path.join(OUT, name)
    page.screenshot(path=path)
    print("saved", path)


def main():
    os.makedirs(OUT, exist_ok=True)
    global BASE
    httpd = None
    if BASE.startswith("http://127.0.0.1"):
        httpd = start_server()
        BASE = HOME
    print("base:", BASE)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=[
            "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR",
                                  user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
                                             "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 "
                                             "Mobile/15E148 Safari/604.1")
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(BASE + "/", wait_until="load")
        page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        page.wait_for_timeout(600)
        page.evaluate("() => { window.KingStore.resetAll(); window.KingStore.setLang('en'); }")
        page.wait_for_timeout(300)

        # 1) 최선 — 에세이 2중 첨삭
        page.evaluate("() => { window.KingApp.openChosenTopic('env', 5); }")
        page.wait_for_timeout(400)
        page.fill("#chEssayInput",
                  "i think the environment is very important. We should to protect our environment because it gives us clean air and water. "
                  "First, we can recycle bottles and paper every day. Second, we turn off the lights when we leave a room. "
                  "If everyone makes small habits, we can protect the Earth together.")
        page.click("#chEssayGo")
        page.wait_for_timeout(500)
        shot(page, "01-chosen-essay.png", scroll="#chEssayFb", pad=205)

        # 2) 정이조 — 3분 리뷰 화면 (타이머 3:00)
        page.evaluate("() => { window.KingApp.openJeongijo(); }")
        page.wait_for_timeout(400)
        page.click("#jgStart-r1")
        page.wait_for_timeout(500)
        shot(page, "02-jeongijo-review.png", top=True)

        # 3) 뇌새김 — 발음 파형 비교
        page.evaluate("() => { window.KingApp.openNoesegim('wave'); }")
        page.wait_for_timeout(500)
        page.evaluate("() => { window.KingApp.__ui.noesegim.waveIdx = 2; window.KingApp.render(); }")
        page.wait_for_timeout(300)
        page.click("#nsWaveSim")
        page.wait_for_timeout(500)
        shot(page, "03-noesegim-wave.png", scroll=".ns-waves", pad=205)

        print("console errors:", errors[:5])
        browser.close()

    if httpd:
        httpd.shutdown()
    print("done")


if __name__ == "__main__":
    main()
