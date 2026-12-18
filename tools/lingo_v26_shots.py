#!/usr/bin/env python3
"""킹링고 v26(스픽 집중 말하기 — 100문장·무음 모드 드릴·맞춤 레슨·퀘스트·레벨) 대표 화면 3장을 아이폰 390×844로 찍습니다.

사용:
  python3 tools/lingo_v26_shots.py                    # 라이브(깃허브 페이지)
  LINGO_BASE=http://127.0.0.1:8797 python3 tools/lingo_v26_shots.py   # 로컬
결과: /workspace/downloads/kinglingo-v26/
  01-speak26-hub.png            스픽 허브 — 오늘 14 / 100문장·Lv.3 일상 대화·무음 모드·드릴·맞춤 레슨·퀘스트
  02-speak26-drill-silent.png   지하철(무음) 모드 Practice — 빈칸 바꿔 말하기·리듬 카운트다운·속말 체크
  03-speak26-custom-lesson.png  나만의 맞춤 레슨 — '해외 바이어 단가 협상' 핵심 표현 5 + 패턴 드릴 + 1:1 미션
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
OUT = os.environ.get("LINGO_SHOT_OUT", "/workspace/downloads/kinglingo-v26")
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
        page.evaluate("() => { window.KingStore.resetAll(); window.KingStore.setLang('en'); window.KingApp.__ui.speak26 = null; window.KingApp.openSpeak26(); }")
        page.wait_for_timeout(300)

        # --- 3) 맞춤 레슨을 먼저 만들어 둔다 (허브에 저장 목록이 보이도록) ---
        page.fill("#skCustomInput", "해외 바이어 단가 협상")
        page.click("#skCustomGo")
        page.wait_for_timeout(350)
        c_ans = page.evaluate("() => window.KingStore.speak26.customList()[0].drills.map(d => d.answer)")
        for qi in range(len(c_ans)):
            page.click("#skCusOpt-%d-%d" % (qi, c_ans[qi]))
            page.wait_for_timeout(120)
        page.click("#skCusSay")
        page.wait_for_timeout(150)
        page.click("#skCusNext")
        page.wait_for_timeout(150)
        shot(page, "03-speak26-custom-lesson.png", top=True, wait=600)

        # --- 무음 모드 + 카페 드릴 완주 → 카운터·레벨 성장 ---
        page.evaluate("() => { window.KingApp.openSpeak26(); }")
        page.wait_for_timeout(250)
        page.click("#skSilentToggle")
        page.wait_for_timeout(200)
        # 2) 무음 모드 Practice 화면을 먼저 찍는다
        page.click("#skDrill-cafe")
        page.wait_for_timeout(250)
        page.click("#skLearnNext")
        page.wait_for_timeout(250)
        page.click("#skSpeakDone")
        page.wait_for_timeout(200)
        page.click("#skPlayRhythm")
        page.wait_for_timeout(350)
        shot(page, "02-speak26-drill-silent.png", top=True, wait=600)
        # 남은 연습·응용 완주
        for _ in range(4):
            page.click("#skSpeakDone")
            page.wait_for_timeout(130)
        page.click("#skPracticeNext")
        page.wait_for_timeout(200)
        page.click("#skApplyDone")
        page.wait_for_timeout(220)
        page.click("#skDrillHome")
        page.wait_for_timeout(220)

        # 맞춤 레슨 마저 완료(열면 처음부터 — 드릴 3문항 + 3턴)
        page.click("#skCustom-cus1")
        page.wait_for_timeout(250)
        # 드릴 3문항을 맞히고 3턴 모두 말한다
        c_ans = page.evaluate("() => window.KingStore.speak26.customList()[0].drills.map(d => d.answer)")
        for qi in range(len(c_ans)):
            page.click("#skCusOpt-%d-%d" % (qi, c_ans[qi]))
            page.wait_for_timeout(100)
        for _ in range(3):
            page.click("#skCusSay")
            page.wait_for_timeout(130)
            page.click("#skCusNext")
            page.wait_for_timeout(140)
        page.click("#skCustomHome2")
        page.wait_for_timeout(220)

        # 1분 사이드 퀘스트 1세트 통과
        page.click("#skQuestOpen")
        page.wait_for_timeout(220)
        page.click("#skQuestStart-idiom1")
        page.wait_for_timeout(250)
        q_ans = page.evaluate("() => window.KING_SPEAK26.QUEST_SETS[0].questions.map(q => q.answer)")
        for qi in range(4):
            page.click("#skQuestOpt-%d" % q_ans[qi])
            page.wait_for_timeout(100)
            page.click("#skQuestNext")
            page.wait_for_timeout(130)
        page.click("#skQuestBack")
        page.wait_for_timeout(180)
        page.click("#skQuestHome")
        page.wait_for_timeout(220)

        # 유닛 리프레셔 1팩
        page.click("#skRefreshOpen")
        page.wait_for_timeout(220)
        page.click("#skRefPack-ref1")
        page.wait_for_timeout(220)
        for _ in range(5):
            page.click("#skRefReveal")
            page.wait_for_timeout(100)
            page.click("#skRefSpeak")
            page.wait_for_timeout(120)
        page.click("#skRefHome")
        page.wait_for_timeout(250)

        # 1) 허브 화면 (색종이 사라질 때까지 잠시 기다린 뒤)
        shot(page, "01-speak26-hub.png", top=True, wait=3200)

        print("console errors:", errors[:5])
        browser.close()

    if httpd:
        httpd.shutdown()
    print("done")


if __name__ == "__main__":
    main()
