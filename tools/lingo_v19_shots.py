#!/usr/bin/env python3
"""킹링고 v19(비즈니스 사슬영어 · 영어성경 암송) 대표 화면을 아이폰 390×844로 찍습니다.

사용:
  python3 tools/lingo_v19_shots.py                 # 로컬(저장소 루트)에서
  LINGO_BASE=https://memberstour.github.io/king-language-app python3 tools/lingo_v19_shots.py
결과: /workspace/downloads/kinglingo-v19/01-biz-chain.png, 02-bible-memorize.png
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
OUT = "/workspace/downloads/kinglingo-v19"
PORT = 8791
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
        b = pw.chromium.launch()
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True, locale="ko-KR")
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        page.goto(base + "/", wait_until="load")
        page.wait_for_function("window.KingApp && window.KING_BIZ && window.KING_BIBLE")
        page.evaluate("() => { window.KingStore.resetAll(); window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(300)

        # 1) 비즈니스 사슬영어 — 1단계를 끝내고 2단계에서 블록을 고르는 화면
        page.evaluate("() => window.KingApp.openBiz()")
        page.wait_for_timeout(300)
        page.evaluate("() => window.KingApp.startBiz('biz-price')")
        page.wait_for_timeout(300)
        first = page.evaluate("() => window.KING_BIZ.byId('biz-price').stages[0]")
        for blk in first["blocks"]:
            page.evaluate("(t) => { const n=[...document.querySelectorAll('.biz-block')].find(x=>x.textContent.trim()===t); if(n) n.click(); }", blk)
            page.wait_for_timeout(120)
        page.click("#bizSpeak")
        page.wait_for_timeout(150)
        page.click("#bizNext")
        page.wait_for_timeout(200)
        stage = page.evaluate("() => window.KING_BIZ.byId('biz-price').stages[1]")
        for blk in stage["blocks"][:1]:
            page.evaluate("(t) => { const n=[...document.querySelectorAll('.biz-block')].find(x=>x.textContent.trim()===t); if(n) n.click(); }", blk)
            page.wait_for_timeout(150)
        shot(page, "01-biz-chain.png")
        print("biz:", page.evaluate("() => window.KingApp.__ui.view"),
              page.evaluate("() => window.KingApp.__ui.biz.stage"), "stage,",
              page.locator(".biz-block").count(), "블록 남음")

        # 2) 영어성경 암송 — 빈칸을 모두 맞혀 확인까지 (정답 상태)
        page.evaluate("() => window.KingApp.startBible('bib-ps-23-1')")
        page.wait_for_timeout(300)
        page.click("#bibleShadowDone")
        page.wait_for_timeout(300)
        v = page.evaluate("() => window.KING_BIBLE.byId('bib-ps-23-1')")
        for b_ in v["blanks"]:
            page.evaluate("(w) => { const n=[...document.querySelectorAll('.bible-chip')].find(x=>x.getAttribute('data-word')===w); if(n) n.click(); }", b_["word"])
            page.wait_for_timeout(120)
        page.click("#bibleCheck")
        page.wait_for_timeout(600)
        page.evaluate("() => { const m=document.getElementById('main'); if(m) m.scrollTop=0; }")
        shot(page, "02-bible-memorize.png")
        print("bible:", page.evaluate("() => window.KingApp.__ui.bibleRun.step"),
              "step, pass:", page.evaluate("() => window.KingApp.__ui.bibleRun.test.pass"))

        print("console errors:", errors[:3])
        b.close()

    if httpd:
        httpd.shutdown()


if __name__ == "__main__":
    main()
