#!/usr/bin/env python3
"""v21 인쇄 화면 빠른 점검 — A4 인쇄 뷰의 가로 넘침과 지면 폭을 확인합니다.
사용: python3 tools/nd_print_check.py [--shots]
"""
import functools
import http.server
import os
import socketserver
import sys
import threading

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT_DIR = "/workspace/downloads/lingo-test"
PORT = 8751


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    shots = "--shots" in sys.argv
    os.makedirs(SHOT_DIR, exist_ok=True)
    handler = functools.partial(QuietHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d" % PORT
    fails = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR")
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(base + "/", wait_until="load")
        page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        page.evaluate("() => window.KingStore.setLang('zh')")
        page.evaluate("() => window.KingApp.openNodetourPrint('zh-l1-hello', 'summary')")
        page.wait_for_timeout(300)
        page.emulate_media(media="print")
        page.wait_for_timeout(200)
        info = page.evaluate("""() => {
          const de = document.documentElement;
          const paper = document.querySelector('#ndPaper').getBoundingClientRect();
          const rows = [...document.querySelectorAll('.nd-tr')].map(r => Math.round(r.getBoundingClientRect().right));
          return { scrollWidth: de.scrollWidth, vw: window.innerWidth, paperRight: Math.round(paper.right),
                   rowMax: Math.max.apply(null, rows), bodyW: Math.round(document.body.getBoundingClientRect().width) };
        }""")
        print(info)
        if info["scrollWidth"] > info["vw"] + 1:
            fails.append("인쇄 넘침")
        if info["rowMax"] > info["vw"] + 1:
            fails.append("표 넘침")
        page.pdf(path=os.path.join(SHOT_DIR, "nd-print.pdf"), format="A4", print_background=True)
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "34-nodetour-print.png"), full_page=True)
        page.emulate_media(media="screen")
        page.evaluate("() => window.KingApp.openNodetourPrint('zh-l1-hello', 'quiz')")
        page.wait_for_timeout(250)
        page.emulate_media(media="print")
        page.wait_for_timeout(200)
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "35-nodetour-quiz.png"), full_page=True)
        page.emulate_media(media="screen")
        page.evaluate("() => window.KingApp.openNodetourPrint('zh-l1-hello', 'quiz')")
        page.wait_for_timeout(250)
        page.emulate_media(media="print")
        page.wait_for_timeout(200)
        page.pdf(path=os.path.join(SHOT_DIR, "nd-quiz.pdf"), format="A4", print_background=True)
        page.emulate_media(media="screen")
        print("pageerrors:", errs[:3])
        browser.close()
    httpd.shutdown()
    print("FAILS:", fails if fails else "none")
    return 1 if fails or errs else 0


if __name__ == "__main__":
    sys.exit(main())
