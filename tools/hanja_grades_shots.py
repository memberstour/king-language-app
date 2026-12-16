#!/usr/bin/env python3
"""킹한자 급수 확장(7급~3급) 대표 화면을 아이폰 390×844로 찍고 인쇄물 PDF를 만듭니다.

사용:
  python3 tools/hanja_grades_shots.py                    # 로컬 저장소 루트에서
  HANJA_BASE=https://memberstour.github.io/king-language-app python3 tools/hanja_grades_shots.py
결과: /workspace/downloads/kinghanja-grades/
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
OUT = os.environ.get("HANJA_SHOT_OUT", "/workspace/downloads/kinghanja-grades")
PORT = int(os.environ.get("HANJA_SHOT_PORT", "8799"))
BASE = os.environ.get("HANJA_BASE", "")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_server():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def overflow(page):
    return page.evaluate("""() => {
      const app = document.querySelector('.app');
      const bad = [];
      document.querySelectorAll('.app *').forEach(el => {
        if (el.closest('.pills')) return;  // 단원 pill은 가로로 넘겨 보는 목록입니다.
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > 391.5 || r.left < -1.5)) bad.push(el.className + ':' + Math.round(r.right));
      });
      return { sw: document.documentElement.scrollWidth, app: app ? app.scrollWidth : 0, bad: bad.slice(0, 5) };
    }""")


def answer_all(page):
    """정답 보기를 눌러 모의고사를 끝까지 풉니다."""
    for _ in range(60):
        state = page.evaluate("""() => {
          const ex = window.KingApp.__ui.exam;
          if (!ex || ex.done) return { done: true };
          const q = ex.qs[ex.idx];
          return { done: false, type: q.type, reveal: !!q.reveal,
                   correct: (q.options || []).filter(o => o.correct).map(o => o.text)[0] || '' };
        }""")
        if state.get("done"):
            return
        if state["type"] == "write":
            if not state["reveal"]:
                page.get_by_role("button", name="정답 보기").click()
            else:
                page.get_by_role("button", name="맞았어요").first.click()
        else:
            page.locator(".option", has_text=state["correct"]).first.click()
        page.wait_for_timeout(120)


def main():
    os.makedirs(OUT, exist_ok=True)
    httpd = None
    base = BASE or "http://127.0.0.1:%d" % PORT
    if not BASE:
        httpd = start_server()
    print("base:", base)

    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR",
                                  user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
                                             "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 "
                                             "Mobile/15E148 Safari/604.1")
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
        page.goto(base + "/hanja/", wait_until="load")
        page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        page.evaluate("() => { localStorage.clear(); location.reload(); }")
        page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        page.wait_for_timeout(500)

        print("overflow home:", overflow(page))
        page.screenshot(path=os.path.join(OUT, "01-grade-home.png"))
        print("saved 01-grade-home.png")

        # 3급으로 바꾼 화면
        page.locator(".seg-grade .seg-btn", has_text="3급").click()
        page.wait_for_timeout(500)
        print("overflow g3:", overflow(page))
        page.screenshot(path=os.path.join(OUT, "02-grade-3.png"))
        print("saved 02-grade-3.png")
        page.locator(".seg-grade .seg-btn", has_text="7급").click()
        page.wait_for_timeout(400)

        # 모의고사 문제
        page.locator(".tab", has_text="시험").click()
        page.wait_for_timeout(300)
        page.get_by_role("button", name="모의고사 시작").click()
        page.wait_for_timeout(600)
        print("overflow exam:", overflow(page))
        page.screenshot(path=os.path.join(OUT, "03-exam-question.png"))
        print("saved 03-exam-question.png")

        answer_all(page)
        page.wait_for_timeout(400)
        print("overflow result:", overflow(page))
        page.screenshot(path=os.path.join(OUT, "04-exam-result.png"))
        print("saved 04-exam-result.png")

        # 복습·오답노트
        page.locator(".tab", has_text="복습").click()
        page.wait_for_timeout(400)
        print("overflow review:", overflow(page))
        page.screenshot(path=os.path.join(OUT, "05-review.png"))
        print("saved 05-review.png")

        # A4 쓰기 연습장
        page.evaluate("() => { window.KingApp.openWriteSheet(); }")
        page.wait_for_timeout(500)
        sel = page.locator("#wsScope")
        sel.select_option("gall")
        page.wait_for_timeout(400)
        print("overflow sheet:", overflow(page))
        page.screenshot(path=os.path.join(OUT, "06-a4-sheet.png"), full_page=True)
        print("saved 06-a4-sheet.png")

        # A4 모의시험지 화면 + PDF
        page.evaluate("() => { const a = window.KingApp; a.__ui.view=''; a.__ui.tab='exam'; a.__ui.exam=null; a.render(); }")
        page.wait_for_timeout(300)
        page.get_by_role("button", name="A4 모의시험지 뽑기").click()
        page.wait_for_timeout(500)
        page.screenshot(path=os.path.join(OUT, "07-exam-paper.png"), full_page=True)
        print("saved 07-exam-paper.png")
        page.emulate_media(media="print")
        page.pdf(path=os.path.join(OUT, "08-exam-paper.pdf"), format="A4", print_background=True)
        print("saved 08-exam-paper.pdf")
        page.emulate_media(media="screen")

        # A4 쓰기 연습장 PDF
        page.evaluate("() => { const a = window.KingApp; a.__ui.view=''; a.openWriteSheet(); }")
        page.wait_for_timeout(300)
        page.locator("#wsScope").select_option("gall")
        page.wait_for_timeout(400)
        page.emulate_media(media="print")
        page.pdf(path=os.path.join(OUT, "09-a4-sheet.pdf"), format="A4", print_background=True)
        print("saved 09-a4-sheet.pdf")
        page.emulate_media(media="screen")

        ctx.close()
        browser.close()
    if httpd:
        httpd.shutdown()
    print("console errors:", errors)
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
