#!/usr/bin/env python3
"""킹링고 소리튠 훈련 — 아이폰 크기(390×844) 브라우저 점검.

로컬에서 앱을 띄워 실제로 눌러 보고, 콘솔 에러 0건과 가로 넘침 0건을 확인합니다.
실행: python3 tools/sori_browser_test.py
"""
import functools
import http.server
import os
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8137

failures = []
notes = []


def lib_env():
    """이 작업 환경에는 브라우저가 쓰는 라이브러리가 /workspace/.libs 에 모여 있습니다."""
    env = dict(os.environ)
    libs = "/workspace/.libs"
    if os.path.isdir(libs):
        env["LD_LIBRARY_PATH"] = libs + ((":" + env["LD_LIBRARY_PATH"]) if env.get("LD_LIBRARY_PATH") else "")
    return env


def check(name, ok, extra=""):
    mark = "PASS" if ok else "FAIL"
    print(f"[{mark}] {name}" + (f"  ({extra})" if extra else ""))
    if not ok:
        failures.append(name + (f" ({extra})" if extra else ""))


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd


def overflow(page, label):
    """페이지 전체와 #main이 가로로 넘치지 않는지."""
    m = page.evaluate("""() => {
      const main = document.getElementById('main');
      const doc = document.documentElement;
      return {
        doc: doc.scrollWidth, win: window.innerWidth,
        mainW: main ? main.scrollWidth : 0, mainC: main ? main.clientWidth : 0,
        wide: [...document.querySelectorAll('#main *')].filter(el => {
          const s = getComputedStyle(el);
          if (s.position === 'fixed' || s.position === 'absolute') return false;
          // 가로로 스크롤하도록 만든 줄(.days, .chips, .sori-item-chips) 안의 요소는 넘침이 아닙니다.
          for (let p = el.parentElement; p && p.id !== 'main'; p = p.parentElement) {
            const ps = getComputedStyle(p);
            if (ps.overflowX === 'auto' || ps.overflowX === 'scroll') return false;
          }
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.right > window.innerWidth + 1.5 || r.left < -1.5);
        }).slice(0, 4).map(el => (el.className || el.tagName) + ':' + Math.round(el.getBoundingClientRect().right))
      };
    }""")
    ok = m["doc"] <= m["win"] + 1 and (m["mainC"] == 0 or m["mainW"] <= m["mainC"] + 1) and not m["wide"]
    check(f"가로 넘침 없음 · {label}", ok, str(m))
    return ok


def click_text(page, text, scope="#main"):
    loc = page.locator(f"{scope} button:has-text('{text}')").first
    loc.click()
    page.wait_for_timeout(160)


def main():
    """기본은 로컬 폴더, 인자로 주소를 주면 그 주소(라이브)를 점검합니다."""
    live = sys.argv[1] if len(sys.argv) > 1 else None
    httpd = None if live else serve()
    base = (live if live else f"http://127.0.0.1:{PORT}/")
    if not base.endswith("/"):
        base += "/"
    errors = []
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=[
                "--use-fake-device-for-media-stream",
                "--use-fake-ui-for-media-stream",
                "--autoplay-policy=no-user-gesture-required",
            ], env=lib_env())
            ctx = browser.new_context(
                viewport={"width": 390, "height": 844}, device_scale_factor=2,
                is_mobile=True, has_touch=True, locale="ko-KR",
                permissions=["microphone"],
            )
            page = ctx.new_page()
            page.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))

            page.goto(base, wait_until="load")
            page.wait_for_function("window.KingApp && document.querySelector('#main .view-today')")
            page.wait_for_timeout(500)
            check("오늘 화면", page.locator(".view-today").count() == 1)
            check("서비스 워커 v13", "kinglingo-v13" in open(os.path.join(HERE, "sw.js"), encoding="utf-8").read())
            overflow(page, "오늘")

            # 오늘 화면의 소리튠 카드
            tile = page.locator(".sori-banner").first
            tile.scroll_into_view_if_needed()
            check("오늘 소리튠 카드", tile.count() == 1)
            tile.click()
            page.wait_for_selector(".view-sori")
            page.wait_for_timeout(250)
            check("소리튠 메뉴", page.locator(".sori-entry").count() == 3, page.locator(".sori-entry").count())
            overflow(page, "소리튠 메뉴")

            # 1단계 블라인드 리스닝
            page.locator(".sori-entry").nth(0).click()
            page.wait_for_selector(".view-sori-listen")
            page.wait_for_timeout(250)
            check("가림 화면", page.locator(".sori-blind").count() == 1)
            reveal = page.locator("button:has-text('스크립트 열기')").first
            check("2번 전 잠금", reveal.is_disabled(), str(reveal.is_disabled()))
            overflow(page, "블라인드 가림")

            page.locator("button:has-text('소리 듣기')").first.click()
            page.wait_for_timeout(200)
            page.locator("button:has-text('소리 듣기')").first.click()
            page.wait_for_timeout(250)
            check("두 번 들음", page.evaluate("window.KingApp.__ui.sori.listen.plays") == 2)
            check("스크립트 열기 활성", not page.locator("button:has-text('스크립트 열기')").first.is_disabled())
            page.locator("button:has-text('스크립트 열기')").first.click()
            page.wait_for_selector(".sori-script")
            page.wait_for_timeout(250)
            check("스크립트 표시", page.locator(".sori-script .target").count() == 1)
            overflow(page, "블라인드 확인")

            # 놓친 소리 + 녹음
            page.locator(".sori-miss-chip").nth(0).click()
            page.wait_for_timeout(200)
            check("놓친 소리 선택", page.locator(".sori-miss-chip.is-on").count() == 1)
            page.locator("button:has-text('녹음 시작')").first.click()
            page.wait_for_timeout(900)
            rec_status = page.evaluate("window.KingApp.__ui.soriRec.status")
            check("녹음 시작됨", rec_status in ("recording", "ready", "unsupported", "denied"), rec_status)
            stop_btn = page.locator("button:has-text('그만 녹음')").first
            if stop_btn.count():
                stop_btn.click()
            page.wait_for_timeout(1200)
            rec_status = page.evaluate("window.KingApp.__ui.soriRec.status")
            check("녹음 정리됨", rec_status in ("ready", "unsupported", "denied"), rec_status)
            if rec_status == "ready":
                check("내 목소리 듣기 버튼", page.locator("button:has-text('내 목소리 듣기')").count() == 1)
                page.locator("button:has-text('내 목소리 듣기')").first.click()
                page.wait_for_timeout(600)
            else:
                check("녹음 안내 문구", page.locator(".sori-rec-note").count() >= 1)

            # 다음 문장으로
            page.locator("button:has-text('다음 문장')").first.click()
            page.wait_for_timeout(300)
            check("다음 문장 이동", page.evaluate("window.KingApp.__ui.sori.listen.idx") == 1)
            overflow(page, "블라인드 다음 문장")

            # 뒤로 → 메뉴
            page.locator(".drill-top-row .icon-btn").first.click()
            page.wait_for_selector(".view-sori")
            page.wait_for_timeout(250)

            # 2단계 소리블록
            page.locator(".sori-entry").nth(1).click()
            page.wait_for_selector(".view-sori-block")
            page.wait_for_timeout(300)
            check("블록 칩", page.locator(".sori-item-chip").count() == 10, page.locator(".sori-item-chip").count())
            check("블록 3개", page.locator(".sori-block").count() == 3, page.locator(".sori-block").count())
            check("강세 표시", page.locator(".sori-token.is-stress").count() == 2)
            check("숨 쉬기", page.locator(".sori-breath").count() == 1)
            before = page.locator(".sori-line").inner_text()
            page.locator("button.sori-block.is-swap").first.click()
            page.wait_for_timeout(250)
            after = page.locator(".sori-line").inner_text()
            check("블록 교체", before != after and "tea" in after, f"{before} → {after}")
            overflow(page, "소리블록")
            page.locator("button:has-text('새 문장 듣기')").first.click()
            page.wait_for_timeout(500)
            check("블록 재생 기록", page.evaluate("window.KingStore.soriBlockDoneCount()") == 1,
                  page.evaluate("window.KingStore.soriBlockDoneCount()"))
            page.locator(".sori-focus-chip").first.click()
            page.wait_for_timeout(250)
            check("강조 위치 표시", page.locator(".sori-token.is-focus").count() == 1)
            check("뉘앙스 팁", len(page.locator(".sori-focus-text").inner_text()) > 10)
            overflow(page, "소리블록 강조")

            # 다른 주제로 바꿔 보기
            page.locator(".sori-item-chip").nth(2).click()
            page.wait_for_timeout(250)
            check("주제 전환", page.evaluate("window.KingApp.__ui.sori.block.id") == "sb-03",
                  page.evaluate("window.KingApp.__ui.sori.block.id"))
            overflow(page, "소리블록 주제 전환")

            # 뒤로 → 메뉴
            page.locator(".drill-top-row .icon-btn").first.click()
            page.wait_for_selector(".view-sori")
            page.wait_for_timeout(200)

            # 3단계 음소 귀 구별
            page.locator(".sori-entry").nth(2).click()
            page.wait_for_selector(".view-sori-ear")
            page.wait_for_timeout(250)
            check("소리 짝 16개", page.locator(".sori-pair").count() == 16, page.locator(".sori-pair").count())
            overflow(page, "음소 안내")
            click_text(page, "6문제 시작")
            page.wait_for_selector(".sori-ear-card")
            page.wait_for_timeout(250)
            check("퀴즈 보기 2개", page.locator(".sori-ear-option").count() == 2)
            overflow(page, "음소 퀴즈")

            for _ in range(6):
                answer = page.evaluate("window.KingApp.__ui.sori.ear.quiz[window.KingApp.__ui.sori.ear.idx].answer")
                page.locator(".sori-ear-option").nth(answer).click()
                page.wait_for_timeout(220)
                if page.locator(".sori-ear-tip").count() == 0:
                    check("듣는 법 팁", False)
                    break
                nxt = page.locator("button:has-text('다음 문제'), button:has-text('결과 보기')").first
                nxt.click()
                page.wait_for_timeout(220)
            page.wait_for_timeout(300)
            check("음소 완주", page.evaluate("window.KingApp.__ui.sori.ear.done") is True)
            check("음소 100점", page.evaluate("window.KingApp.__ui.sori.ear.score") == 100,
                  page.evaluate("window.KingApp.__ui.sori.ear.score"))
            check("음소 최고점 저장", page.evaluate("window.KingStore.soriEarRecord().best") == 100)
            overflow(page, "음소 결과")

            # 기존 탭 회귀 확인
            page.locator(".drill-top-row .icon-btn").first.click()
            page.wait_for_selector(".view-sori")
            page.wait_for_timeout(200)
            page.locator("button:has-text('오늘로')").first.click()
            page.wait_for_selector(".view-today")
            page.wait_for_timeout(250)
            for label, sel in (("단원평가", ".view-exam"), ("문제은행", ".view-bank"),
                               ("도서관", ".view-library"), ("진도", ".view-progress")):
                page.locator(f".tab:has-text('{label}')").first.click()
                page.wait_for_selector(sel, timeout=4000)
                page.wait_for_timeout(250)
                overflow(page, "탭 " + label)

            # 중국어에서도 열리는지
            page.locator(".tab:has-text('오늘')").first.click()
            page.wait_for_selector(".view-today")
            page.locator(".seg-btn").nth(1).click()
            page.wait_for_timeout(400)
            page.locator(".sori-banner").first.scroll_into_view_if_needed()
            page.locator(".sori-banner").first.click()
            page.wait_for_selector(".view-sori")
            page.wait_for_timeout(250)
            overflow(page, "중국어 소리튠 메뉴")
            page.locator(".sori-entry").nth(0).click()
            page.wait_for_selector(".view-sori-listen")
            page.wait_for_timeout(250)
            check("중국어 가려 듣기", page.locator(".sori-blind").count() == 1)
            overflow(page, "중국어 블라인드")
            page.locator(".drill-top-row .icon-btn").first.click()
            page.wait_for_selector(".view-sori")
            page.locator(".sori-entry").nth(1).click()
            page.wait_for_selector(".view-sori-block")
            page.wait_for_timeout(250)
            overflow(page, "중국어 소리블록")

            # 저장 확인
            saved = page.evaluate("JSON.parse(localStorage.getItem('kinglingo.state.v1')).soritune")
            check("소리튠 기록 저장", bool(saved) and saved["ear"]["best"] == 100, str(saved)[:120])

            check("콘솔 에러 0건", len(errors) == 0, " | ".join(errors[:4]))
            browser.close()
    finally:
        if httpd:
            httpd.shutdown()

    print()
    if failures:
        print(f"{len(failures)} FAILED")
        for f in failures:
            print(" -", f)
        return 1
    print("ALL PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
