#!/usr/bin/env python3
"""킹링고 v22(🥚 에그 스토리 · 드라마 파닉스 · 그림 단어) 대표 화면을 아이폰 390×844로 찍습니다.

사용:
  python3 tools/lingo_v22_shots.py                 # 로컬(저장소 루트)에서
  LINGO_BASE=https://memberstour.github.io/king-language-app python3 tools/lingo_v22_shots.py
결과: /workspace/downloads/kinglingo-v22/
  01-egg-home.png   02-egg-chant.png   03-egg-expand.png
  04-egg-phonics.png  05-egg-pictures.png  06-egg-picture-quiz.png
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
OUT = os.environ.get("LINGO_SHOT_OUT", "/workspace/downloads/kinglingo-v22")
PORT = int(os.environ.get("LINGO_SHOT_PORT", "8797"))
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


def shot(page, name, top=True):
    page.wait_for_timeout(2600)  # 안내 토스트가 사라진 뒤에 찍습니다.
    if top:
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
        browser = pw.chromium.launch(args=[
            "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR",
                                  user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
                                             "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 "
                                             "Mobile/15E148 Safari/604.1")
        page = ctx.new_page()
        page.goto(base + "/", wait_until="load")
        page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        page.wait_for_timeout(600)
        page.evaluate("() => { window.KingStore.resetAll(); window.KingStore.setLang('en'); "
                      "window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(400)

        # 1) 에그 스토리 홈
        page.locator(".feature-tile", has_text="에그 스토리").click()
        page.wait_for_timeout(500)
        shot(page, "01-egg-home.png")

        # 2) 스토리 + 리듬 챈트 (2번째 문장이 켜진 순간)
        page.click("#eggStory-wakeup")
        page.wait_for_timeout(400)
        page.click("#eggLine-0")
        page.wait_for_timeout(300)
        page.click("#eggLine-1")
        page.wait_for_timeout(300)
        page.click("#eggChant")
        page.wait_for_timeout(1600)
        shot(page, "02-egg-chant.png")
        page.click("#eggChant")
        page.wait_for_timeout(300)

        # 3) 「나라면?」 — 단어 칩으로 바꾼 문장 + 즉시 채점 피드백
        page.click("#eggSwap-wakeup-swap1-0")
        page.wait_for_timeout(200)
        page.click("#eggSwap-wakeup-swap1-1")
        page.wait_for_timeout(200)
        page.click("#eggExpGo-wakeup-swap1")
        page.wait_for_timeout(400)
        page.evaluate("() => { const m = document.getElementById('main'); "
                      "const n = document.getElementById('eggExp-wakeup-swap1'); "
                      "if (m && n) m.scrollTop = n.offsetTop - 90; }")
        page.wait_for_timeout(2600)
        page.screenshot(path=os.path.join(OUT, "03-egg-expand.png"))
        print("saved", os.path.join(OUT, "03-egg-expand.png"))

        # 4) 드라마 파닉스 /æ/ vs /eɪ/ — 소리 쪼개기 · 최소대립쌍
        page.click("#eggBackHome")
        page.wait_for_timeout(300)
        page.click("#eggTab-phonics")
        page.wait_for_timeout(300)
        page.click("#eggPhSet-ae")
        page.wait_for_timeout(400)
        page.click("#eggSW-ae-a-0")
        page.wait_for_timeout(250)
        page.click("#eggSW-ae-b-0")
        page.wait_for_timeout(250)
        page.click("#eggPair-ae-1-b")
        page.wait_for_timeout(250)
        shot(page, "04-egg-phonics.png")

        # 5) 그림 단어 Q&A 카드
        page.click("#eggPhBack")
        page.wait_for_timeout(300)
        page.click("#eggTab-pic")
        page.wait_for_timeout(400)
        page.locator("#eggPic-cat").click()
        page.wait_for_timeout(400)
        page.locator("#eggPic-banana").click()
        page.wait_for_timeout(400)
        shot(page, "05-egg-pictures.png")

        # 6) 그림 단어 4지선다
        page.click("#eggPicQuiz")
        page.wait_for_timeout(400)
        wrong = page.evaluate("""() => {
          const run = window.KingApp.__ui.egg.picQuiz;
          const it = run.items[run.idx];
          return it.options.findIndex(o => o !== it.answer);
        }""")
        page.locator(".egg-pq-opt").nth(wrong).click()
        page.wait_for_timeout(500)
        shot(page, "06-egg-picture-quiz.png")

        browser.close()
    if httpd:
        httpd.shutdown()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
