#!/usr/bin/env python3
"""킹링고 v23(프락티카 3종) 대표 화면을 아이폰 390×844로 찍습니다.

사용:
  python3 tools/lingo_v23_shots.py                 # 로컬(저장소 루트)에서
  LINGO_BASE=https://memberstour.github.io/king-language-app python3 tools/lingo_v23_shots.py
결과: /workspace/downloads/kinglingo-v23/
  01-tutor-settings.png   교정 톤 3단계 + 한국어 설명 ON/OFF
  02-custom-topic.png     내 사진·주제 카드 (메모 + 상황 사진 + 내 사진)
  03-ask-hints.png        질문 + 링크된 단어 + 답변 힌트 칩
  04-strict-feedback.png  엄격 모드 교정 + 3점수
  05-soft-feedback.png    부드럽게 모드 교정
  06-photo-talk.png       내 사진으로 하는 회화 + 단어 담기 배지
  07-report.png           3턴 리포트 (교정 방식 · 담은 단어)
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
OUT = os.environ.get("LINGO_SHOT_OUT", "/workspace/downloads/kinglingo-v23")
PORT = int(os.environ.get("LINGO_SHOT_PORT", "8798"))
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


def snap(page, name):
    path = os.path.join(OUT, name)
    page.screenshot(path=path)
    print("saved", path)


def shot(page, name, scroll=None, wait=2600):
    """안내 토스트가 사라진 뒤 화면을 찍습니다. scroll=CSS 선택자면 그 요소를 위쪽에 맞춥니다."""
    page.wait_for_timeout(wait)
    if scroll:
        page.evaluate("""(sel) => {
          const m = document.getElementById('main');
          const n = document.querySelector(sel);
          if (m && n) m.scrollTop = Math.max(0, n.offsetTop - 78);
        }""", scroll)
        page.wait_for_timeout(200)
    else:
        page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
        page.wait_for_timeout(150)
    snap(page, name)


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
                      "window.KingStore.tutor.setPrefs({ tone: 'balanced', ko: true }); "
                      "window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(400)

        # 1) 튜터 홈 — 교정 톤 3단계 + 한국어 설명
        page.evaluate("() => window.KingApp.openTutor()")
        page.wait_for_timeout(400)
        shot(page, "01-tutor-settings.png", scroll=".pk-settings")

        # 2) 내 사진·주제 카드 — 메모 + 상황 사진 + 내 사진 미리보기
        page.fill("#pkMemo", "제주도 여행")
        page.wait_for_timeout(200)
        page.click("#pkScene-trip")
        page.wait_for_timeout(300)
        page.set_input_files("#pkPhoto", os.path.join(ROOT, "icon-192.png"))
        page.wait_for_timeout(500)
        shot(page, "02-custom-topic.png", scroll="#pkCustom")

        # 3) 힌트 칩 + 누를 수 있는 단어 (메모만으로 시작한 회화)
        page.click("#pkPhotoClear")
        page.wait_for_timeout(300)
        page.click("#pkStart")
        page.wait_for_timeout(400)
        shot(page, "03-ask-hints.png", scroll=".tt-question")

        # 4) 엄격 모드 교정
        page.click("#pkTalkTone-strict")
        page.wait_for_timeout(250)
        page.fill("#ttInput", "i very good")
        page.click("#ttSend")
        page.wait_for_timeout(600)
        shot(page, "04-strict-feedback.png", scroll="#pkFb")

        # 5) 부드럽게 모드 교정 + 단어 담기
        page.click("#pkTalkTone-soft")
        page.wait_for_timeout(250)
        page.locator('.tt-word[data-word="good"]').first.click()
        page.wait_for_timeout(400)
        shot(page, "05-soft-feedback.png", scroll="#pkFb")

        # 6) 내 사진으로 하는 회화
        page.click("#ttBack")
        page.wait_for_timeout(350)
        page.fill("#pkMemo", "")
        page.wait_for_timeout(150)
        page.set_input_files("#pkPhoto", os.path.join(ROOT, "icon-192.png"))
        page.wait_for_timeout(500)
        page.click("#pkStart")
        page.wait_for_timeout(400)
        page.locator('.tt-word[data-word="picture"]').first.click()
        page.wait_for_timeout(400)
        shot(page, "06-photo-talk.png", scroll=".tt-chat")

        # 7) 3턴 리포트
        for _ in range(3):
            page.click(".tt-chip-go")
            page.wait_for_timeout(320)
            page.click("#ttNext")
            page.wait_for_timeout(300)
        shot(page, "07-report.png", scroll=".tt-report")

        print("console errors:", errors[:3])
        page.evaluate("() => { window.KingStore.tutor.setPrefs({ tone: 'balanced', ko: true }); }")
        browser.close()

    if httpd:
        httpd.shutdown()
    print("done")


if __name__ == "__main__":
    main()
