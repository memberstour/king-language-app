#!/usr/bin/env python3
"""킹링고 v24(링글식 CAFP · 브리핑 토론 · 3초 스피드 입트기) 대표 화면을 아이폰 390×844로 찍습니다.

사용:
  python3 tools/lingo_v24_shots.py                 # 로컬(저장소 루트)에서
  LINGO_BASE=https://memberstour.github.io/king-language-app python3 tools/lingo_v24_shots.py
결과: /workspace/downloads/kinglingo-v24/
  01-ringle-home.png      링글 진단 홈 (내 CAFP 카드 + 진단 코스)
  02-cafp-report.png      CAFP 리포트 (레이더·레벨·예상 등급·Tip 3)
  03-briefing-article.png 브리핑 아티클 (요약·본문·핵심 어휘·질문 3개)
  04-brief-talk.png       브리핑 토론 답변 (문법 교정 + 원어민식 + 모범 답안)
  05-speakup-reveal.png   3초 드릴 답 공개 (한국어 → 영어 + 따라 말하기)
  06-paraphrase.png       패러프레이징 노트 (문법 교정 vs 원어민식)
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
OUT = os.environ.get("LINGO_SHOT_OUT", "/workspace/downloads/kinglingo-v24")
PORT = int(os.environ.get("LINGO_SHOT_PORT", "8796"))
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


def shot(page, name, scroll=None, wait=2600):
    page.wait_for_timeout(wait)
    if scroll:
        page.evaluate("""(sel) => {
          const m = document.getElementById('main');
          const n = document.querySelector(sel);
          if (m && n) m.scrollTop = Math.max(0, n.offsetTop - 78);
        }""", scroll)
        page.wait_for_timeout(220)
    else:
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
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(base + "/", wait_until="load")
        page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        page.wait_for_timeout(600)
        page.evaluate("() => { window.KingStore.resetAll(); window.KingStore.setLang('en'); "
                      "window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(400)

        # 1) 브리핑 토론 3문항으로 CAFP 리포트 만들기
        page.evaluate("() => window.KingApp.openBriefing()")
        page.wait_for_timeout(400)
        page.click("#rnBrief-ai-office")
        page.wait_for_timeout(400)
        shot(page, "03-briefing-article.png", scroll=".rn-article")
        page.evaluate("() => { document.getElementById('main').scrollTop = 0; }")
        page.wait_for_timeout(200)
        page.click("#rnBriefStart")
        page.wait_for_timeout(400)
        answers = [
            "I would delegate scheduling and note-taking, because they take up my whole morning. I'd still make the final decision myself.",
            "Anything that affects people, like pay or promotion. A person should be accountable for that call.",
            "It has. Long emails used to take ten minutes, now I get a summary in seconds and only read the important part.",
        ]
        for i, ans in enumerate(answers):
            page.fill("#rnTalkInput", ans)
            page.click("#rnTalkSend")
            page.wait_for_timeout(450)
            if i == 0:
                shot(page, "04-brief-talk.png", scroll="#rnTalkResult")
            page.click("#rnTalkNext")
            page.wait_for_timeout(350)
        page.wait_for_timeout(400)
        page.evaluate("() => { document.getElementById('main').scrollTop = 0; }")
        shot(page, "02-cafp-report.png")

        # 2) 링글 진단 홈 (진단 카드 + 코스)
        page.evaluate("() => window.KingApp.openRingle()")
        page.wait_for_timeout(400)
        shot(page, "01-ringle-home.png")

        # 3) 패러프레이징 노트
        page.evaluate("() => window.KingApp.openRinglePara()")
        page.wait_for_timeout(300)
        page.fill("#rnParaInput", "I think this is very good.")
        page.click("#rnParaGo")
        page.wait_for_timeout(400)
        shot(page, "06-paraphrase.png", scroll=".rn-para-result")

        # 4) 3초 스피드 입트기 (답 공개 화면)
        page.evaluate("() => window.KingApp.openSpeakUp()")
        page.wait_for_timeout(300)
        page.evaluate("() => { window.KingApp.__ui.su.tag = 'daily'; "
                      "window.KingApp.__ui.su.speed = 3; window.KingApp.__ui.su.count = 10; "
                      "window.KingApp.render(); }")
        page.wait_for_timeout(200)
        page.click("#rnSuStart")
        page.wait_for_timeout(250)
        page.click("#suShow")
        page.wait_for_timeout(400)
        shot(page, "05-speakup-reveal.png")

        print("console errors:", errors[:3])
        browser.close()

    if httpd:
        httpd.shutdown()
    print("done")


if __name__ == "__main__":
    main()
