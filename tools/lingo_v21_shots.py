#!/usr/bin/env python3
"""킹링고 v21(케쌤 5형식 영작 · 영어인바디 진단 · 한 장 중국어 지도) 대표 화면을 아이폰 390×844로 찍습니다.

사용:
  python3 tools/lingo_v21_shots.py                 # 로컬(저장소 루트)에서
  LINGO_BASE=https://memberstour.github.io/king-language-app python3 tools/lingo_v21_shots.py
결과: /workspace/downloads/kinglingo-v21/
  01-kessam-rooms.png  02-kessam-pairs.png  03-twobody-result.png
  04-nodetour-map.png  05-nodetour-print.png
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
OUT = "/workspace/downloads/kinglingo-v21"
PORT = 8795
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

        # 1) 케쌤 5형식 방 채우기 — 정답 순서로 놓은 화면
        page.evaluate("() => window.KingApp.openKessamItem('ks-s2-1')")
        page.wait_for_timeout(400)
        page.evaluate("""() => {
          const run = window.KingApp.__ui.kessam;
          const item = window.KING_KESSAM.byId(run.itemId);
          item.slots.forEach(slot => {
            const i = run.pool.findIndex((w, k) => w === slot.word && run.rooms.indexOf(k) < 0);
            document.querySelector("#ksChip-" + i).click();
          });
        }""")
        page.wait_for_timeout(500)
        shot(page, "01-kessam-rooms.png")

        # 2) 직역 vs 의역 비교
        page.evaluate("() => { window.KingApp.__ui.view='kessam'; window.KingApp.render(); }")
        page.wait_for_timeout(500)
        page.evaluate("""() => {
          const box = document.querySelector('#ksPair-kp-3');
          if (box) box.scrollIntoView({ block: 'center' });
        }""")
        page.wait_for_timeout(600)
        shot(page, "02-kessam-pairs.png", top=False)

        # 3) 영어인바디 진단 결과
        page.evaluate("() => { window.KingStore.resetAll(); window.KingApp.openTwoBody(); }")
        page.wait_for_timeout(400)
        page.evaluate("() => window.KingApp.twoStart()")
        page.wait_for_timeout(300)
        for _ in range(10):
            page.click("#twoOpt-1")
            page.wait_for_timeout(150)
        page.wait_for_timeout(600)
        shot(page, "03-twobody-result.png")

        # 4) 한 장 중국어 지도 — 인사
        page.evaluate("() => { window.KingStore.setLang('zh'); window.KingApp.openNodetourMap('zh-l1-hello'); }")
        page.wait_for_timeout(500)
        shot(page, "04-nodetour-map.png")

        # 5) A4 요약지 (인쇄 화면)
        page.evaluate("() => window.KingApp.openNodetourPrint('zh-l1-hello', 'summary')")
        page.wait_for_timeout(400)
        page.emulate_media(media="print")
        page.wait_for_timeout(300)
        page.screenshot(path=os.path.join(OUT, "05-nodetour-print.png"), full_page=True)
        print("saved", os.path.join(OUT, "05-nodetour-print.png"))
        page.emulate_media(media="screen")
        page.wait_for_timeout(200)

        browser.close()
    if httpd:
        httpd.shutdown()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
