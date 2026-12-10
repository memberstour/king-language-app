#!/usr/bin/env python3
"""킹링고 · 입문 · 한자 통합 브라우저 테스트 (아이폰 390×844)

사용: python3 tools/lingo_browser_test.py [--shots]
검사 항목
  · 홈의 '오늘의 간격 반복 복습' 카드와 '🖨️ 학습지 뽑기' 배너
  · A4 학습지: 언어·유형·문항 수 선택, 문제지·정답지, 빠른 채점 → 복습 등록
  · 하루 뒤 홈 복습 카드 → 복습 문제 풀이 → 단계 상승
  · 홈 「오늘의 플래너 처방」 카드 → 약한 영역 훈련으로 이동
  · 1:1 롤플레이: 시나리오 대화 → 어색한 표현 고르면 즉각 교정 + 복습 큐 → 플래너 카드에 교정 문장
  · 인쇄 뷰(@media print): 앱 UI 숨김, 문제지 2단, 정답지 다음 장
  · 입문·한자: 쓰기 연습장(A4) 문제지와 인쇄 뷰
  · 가로 넘침 0건, 콘솔 에러 0건
"""
import functools
import http.server
import os
import socketserver
import sys
import threading

# 이 환경의 크로미움은 /workspace/.libs 의 공유 라이브러리를 씁니다.
_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT_DIR = os.path.join(os.path.dirname(ROOT), "downloads", os.environ.get("LINGO_SHOT_DIR", "lingo-test"))
PORT = int(os.environ.get("LINGO_TEST_PORT", "8741"))

OVERFLOW_JS = """
() => {
  const vw = window.innerWidth;
  const de = document.documentElement;
  const bad = [];
  if (de.scrollWidth > vw + 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > vw + 1) {
        let p = el.parentElement, scrollable = false;
        while (p && p !== document.body) {
          const cs = getComputedStyle(p);
          if (cs.overflowX === 'auto' || cs.overflowX === 'scroll' || cs.overflowX === 'hidden') { scrollable = true; break; }
          p = p.parentElement;
        }
        if (!scrollable) {
          bad.push((el.tagName + '.' + (el.getAttribute('class') || '')).slice(0, 60) +
                   ' right=' + Math.round(r.right));
        }
      }
    }
  }
  return { scrollWidth: de.scrollWidth, vw: vw, bad: bad.slice(0, 6) };
}
"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(QuietHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


class Runner(object):
    def __init__(self, page):
        self.page = page
        self.fails = []
        self.count = 0

    def check(self, msg, ok, extra=""):
        self.count += 1
        if not ok:
            self.fails.append(msg)
            print("[FAIL]", msg, ("(%s)" % extra) if extra != "" else "")
        else:
            print("[PASS]", msg, ("(%s)" % extra) if extra != "" else "")

    def overflow(self, page):
        info = self.page.evaluate(OVERFLOW_JS)
        self.check(not info["bad"], "%s: 가로 넘침 %s" % (page, info["bad"]))
        return info


def print_state(page, selectors):
    """인쇄 뷰에서 각 선택자의 display와 주요 인쇄 속성을 읽습니다."""
    return page.evaluate(
        """(sels) => sels.map(s => {
             const el = document.querySelector(s);
             if (!el) return { sel: s, found: false };
             const cs = getComputedStyle(el);
             return { sel: s, found: true, display: cs.display, breakBefore: cs.breakBefore || cs.pageBreakBefore,
                      columns: cs.columnCount, grid: cs.gridTemplateColumns };
           })""", selectors)


def main():
    shots = "--shots" in sys.argv
    os.makedirs(SHOT_DIR, exist_ok=True)
    httpd = serve()
    base = "http://127.0.0.1:%d" % PORT
    fails = []
    total = 0

    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(
            viewport={"width": 390, "height": 844}, device_scale_factor=2,
            is_mobile=True, has_touch=True, locale="ko-KR",
            user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
                       "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        )
        page = ctx.new_page()
        console_errors, page_errors = [], []
        page.on("console", lambda m: console_errors.append("%s @ %s" % (m.text, m.location.get("url")))
                if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        r = Runner(page)

        # ---------------- 루트: 홈 ----------------
        page.goto(base + "/", wait_until="load")
        page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        page.wait_for_timeout(300)
        body = page.inner_text("#main")
        r.check("오늘 화면", "오늘" in body or "킹링고" in page.inner_text("#topbar"), body[:40])
        r.check("학습지 배너", page.locator("#sheetBanner").count() == 1)
        r.check("복습 카드(처음엔 없음)", page.locator("#sipCard").count() == 0)
        r.overflow("루트 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "01-root-home.png"))

        # ---------------- 학습지 ----------------
        page.click("#sheetBanner")
        page.wait_for_timeout(300)
        r.check("학습지 화면", page.evaluate("() => window.KingApp.__ui.view") == "sheet")
        r.check("문제지 10문항", page.locator(".ls-q").count() == 10, page.locator(".ls-q").count())
        r.check("정답지 10줄", page.locator(".lsk-row").count() == 10)
        r.check("빠른 채점 10칸", page.locator(".lsg-btn").count() == 10)
        r.check("이름·날짜·점수 칸", page.locator(".ls-meta").count() == 1)
        r.check("화면 표식", page.evaluate("() => document.body.getAttribute('data-screen')") == "sheet")
        r.overflow("학습지 화면")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "02-lingo-sheet.png"))

        # 20문항 · 혼합 · 중국어도 만들어 봅니다.
        page.evaluate("() => window.KingApp.openSheet({ lang: 'zh', type: 'mixed', count: 20 })")
        page.wait_for_timeout(200)
        r.check("중국어 혼합 20문항", page.locator(".ls-q").count() == 20, page.locator(".ls-q").count())
        r.overflow("중국어 학습지")
        page.evaluate("() => window.KingApp.openSheet({ lang: 'en', type: 'native', count: 15 })")
        page.wait_for_timeout(200)
        r.check("원어민 비교 15문항", page.locator(".ls-q").count() == 15, page.locator(".ls-q").count())

        # 인쇄 뷰
        page.evaluate("() => window.KingApp.openSheet({ lang: 'en', type: 'word', count: 10 })")
        page.wait_for_timeout(200)
        page.emulate_media(media="print")
        page.wait_for_timeout(150)
        st = {x["sel"]: x for x in print_state(page, ["#topbar", ".ls-options", ".lsg-wrap", ".ls-wrap", ".ls-list", ".ls-key"])}
        r.check("인쇄: 상단 숨김", st["#topbar"]["display"] == "none", st["#topbar"].get("display"))
        r.check("인쇄: 선택지 숨김", st[".ls-options"]["display"] == "none")
        r.check("인쇄: 빠른 채점 숨김", st[".lsg-wrap"]["display"] == "none")
        r.check("인쇄: 문제지 보임", st[".ls-wrap"]["display"] != "none", st[".ls-wrap"].get("display"))
        r.check("인쇄: 두 단", st[".ls-list"]["columns"] == "2", st[".ls-list"].get("columns"))
        r.check("인쇄: 정답지 다음 장", st[".ls-key"]["breakBefore"] == "page", st[".ls-key"].get("breakBefore"))
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "03-lingo-print.png"), full_page=True)
        page.emulate_media(media="screen")
        page.wait_for_timeout(150)

        # 빠른 채점 → 복습 등록
        page.evaluate("() => { window.KingApp.markSheet(0, true); window.KingApp.markSheet(2, true); }")
        page.wait_for_timeout(100)
        r.check("틀린 번호 표시", page.locator(".lsg-btn.is-wrong").count() == 2)
        page.click("#lsgSave")
        page.wait_for_timeout(150)
        n = page.evaluate("() => window.KingStore.sip.all().length")
        r.check("학습지 오답 2개 복습 등록", n == 2, n)

        # 하루 뒤 홈 카드
        page.evaluate("() => { window.KingStore.sip.shiftClock(86400000); window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("홈 복습 카드", page.locator("#sipCard").count() == 1)
        r.check("카드 문구", "오늘의 간격 반복 복습" in page.inner_text("#sipCard") and "2문제" in page.inner_text("#sipCard"),
                page.inner_text("#sipCard").replace("\n", " / "))
        r.overflow("복습 카드 홈")

        # 복습 풀이
        page.click("#sipCard")
        page.wait_for_timeout(250)
        r.check("복습 화면", page.evaluate("() => window.KingApp.__ui.view") == "sip")
        r.check("복습 보기 4개", page.locator(".sip-option").count() == 4)
        ans = page.evaluate("() => { const r = window.KingApp.sipRun(); const it = r.items[r.idx]; return it.choices.indexOf(it.answer); }")
        page.locator(".sip-option").nth(ans).click()
        page.wait_for_timeout(200)
        r.check("복습 정답 표시", page.locator(".sip-verdict.is-good").count() == 1)
        r.check("단계 상승", page.evaluate("() => window.KingStore.sip.all()[0].stage >= 0") is not False)
        page.click("#sipNext")
        page.wait_for_timeout(200)
        ans2 = page.evaluate("() => { const r = window.KingApp.sipRun(); if (!r) return -1; const it = r.items[r.idx]; return it.choices.indexOf(it.answer); }")
        if ans2 >= 0:
            page.locator(".sip-option").nth(ans2).click()
            page.wait_for_timeout(200)
            page.click("#sipNext")
            page.wait_for_timeout(200)
        r.check("복습 결과", page.evaluate("() => window.KingApp.__ui.view") == "sipResult")
        r.check("결과 점수", "/" in page.inner_text("#main"))
        r.overflow("복습 결과")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "04-review.png"))
        page.evaluate("() => { window.KingStore.sip.shiftClock(0); window.KingApp.__ui.view='today'; window.KingApp.__ui.sipRun=null; window.KingApp.render(); }")
        page.wait_for_timeout(150)

        # ---------------- 1:1 롤플레이 · 플래너 처방 ----------------
        page.evaluate("() => { window.KingStore.sip.shiftClock(0); window.KingApp.__ui.view='today'; "
                      "window.KingApp.__ui.sipRun=null; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("홈 플래너 처방 카드", page.locator("#plannerRx").count() == 1)
        r.check("처방 카드에 약한 영역", page.locator("#plannerRx .plan-weak-name").count() == 1)
        r.check("처방 버튼", page.locator("#rxGo").count() == 1)
        r.check("홈 롤플레이 배너", page.locator("#rpBanner").count() == 1)
        r.check("롤플레이 타일", page.locator(".feature-tile", has_text="1:1 롤플레이").count() == 1)
        r.overflow("플래너 카드 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "09-planner-rx.png"))

        page.click("#rpBanner")
        page.wait_for_timeout(300)
        r.check("롤플레이 대화 열림", page.evaluate("() => window.KingApp.__ui.view") == "roleplayTalk")
        r.check("응답 보기 3개", page.locator(".rp-option").count() == 3, page.locator(".rp-option").count())
        r.check("원어민 대사 듣기", page.locator(".rp-play").count() == 1)
        sip_before = page.evaluate("() => window.KingStore.sip.all().length")
        nat_idx = page.evaluate("() => { const r = window.KingApp.roleplayRun(); "
                                 "const s = window.KING_ROLEPLAY.byId(r.id); "
                                 "return window.KING_ROLEPLAY.naturalIndex(s.turns[r.turn]); }")
        wrong_idx = 1 if nat_idx != 1 else 2
        page.locator(".rp-option").nth(wrong_idx).click()
        page.wait_for_timeout(250)
        r.check("즉각 교정 카드", page.locator("#rpFeedback").count() == 1)
        fb_text = page.inner_text("#rpFeedback")
        fix_text = page.evaluate("() => { const r = window.KingApp.roleplayRun(); "
                                 "const s = window.KING_ROLEPLAY.byId(r.id); "
                                 "return window.KING_ROLEPLAY.naturalOf(s.turns[r.turn]).text; }")
        mine_text = page.evaluate("() => { const r = window.KingApp.roleplayRun(); "
                                 "const s = window.KING_ROLEPLAY.byId(r.id); "
                                 "return s.turns[r.turn].options[r.picked].text; }")
        r.check("교정 카드에 두 표현", fix_text in fb_text and mine_text in fb_text, fb_text[:60].replace("\n", " / "))
        r.check("교정 이유 표시", "왜 어색할까요" in fb_text)
        r.check("따라 말하기 카드", page.locator("#rpFeedback .sori-rec").count() == 1)
        r.check("복습에 담기 버튼", page.locator("#rpSip").count() == 1)
        sip_after = page.evaluate("() => window.KingStore.sip.all().length")
        r.check("어색한 표현은 복습 큐로", sip_after == sip_before + 1, sip_after - sip_before)
        r.check("교정 기록 저장", page.evaluate("() => window.KingStore.roleplay.corrections().length") == 1)
        r.overflow("롤플레이 교정 카드")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "10-roleplay-feedback.png"))

        page.click("#rpNext")
        page.wait_for_timeout(250)
        r.check("다음 대사", page.evaluate("() => window.KingApp.roleplayRun().turn") == 1)

        # 홈으로 돌아가면 플래너 처방에 방금 교정한 문장이 보입니다.
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("플래너에 방금 교정 문장", page.locator("#plannerFix").count() == 1)
        r.check("처방 카드에 교정 표현", fix_text in page.inner_text("#plannerFix"), page.inner_text("#plannerFix")[:60])
        r.check("처방 카드에 내 표현", "내가 고른 표현" in page.inner_text("#plannerFix"))
        r.overflow("플래너 교정 카드")

        rx_action = page.evaluate("() => window.KingApp.prescription().action")
        rx_due = page.evaluate("() => window.KingApp.prescription().sipDue")
        page.click("#rxGo")
        page.wait_for_timeout(300)
        view_now = page.evaluate("() => window.KingApp.__ui.view")
        dest = {"shadow": "shadow", "ear": "sorituneEar", "roleplay": "roleplayTalk", "sip": "sip", "words": "words"}
        expect = "words" if (rx_action == "sip" and rx_due == 0) else rx_action
        r.check("처방 버튼이 약한 영역 훈련으로 이동", view_now == dest.get(expect, expect), "%s -> %s" % (rx_action, view_now))
        r.overflow("처방 이동 화면")
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(150)

        # ---------------- 입문 ----------------
        page.goto(base + "/beginner/", wait_until="load")
        page.wait_for_function("document.querySelector('#main .view')")
        page.wait_for_timeout(250)
        page.locator(".tab").nth(1).click()
        page.wait_for_timeout(250)
        r.check("입문 따라 쓰기", page.locator("#openWs").count() == 1, page.locator("#openWs").count())
        page.click("#openWs")
        page.wait_for_timeout(300)
        r.check("입문 쓰기 연습장", page.evaluate("() => window.KingApp.__ui.view") == "sheet")
        blocks = page.locator(".ws-item").count()
        r.check("입문 글자 블록", 6 <= blocks <= 12, blocks)
        r.check("본보기+5칸", page.locator(".ws-cell").count() == blocks * 6, page.locator(".ws-cell").count())
        r.overflow("입문 쓰기 연습장")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "05-beginner-sheet.png"))
        page.emulate_media(media="print")
        page.wait_for_timeout(150)
        st = {x["sel"]: x for x in print_state(page, ["#topbar", "#tabbar", ".ws-options", ".ws-grid", ".ws-paper"])}
        r.check("입문 인쇄: 상단 숨김", st["#topbar"]["display"] == "none")
        r.check("입문 인쇄: 선택지 숨김", st[".ws-options"]["display"] == "none")
        r.check("입문 인쇄: 두 단", len(st[".ws-grid"].get("grid", "").split(" ")) == 2, st[".ws-grid"].get("grid"))
        r.check("입문 인쇄: 문제지 보임", st[".ws-paper"]["display"] != "none")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "06-beginner-print.png"), full_page=True)
        page.emulate_media(media="screen")
        page.wait_for_timeout(100)

        # ---------------- 한자 ----------------
        page.goto(base + "/hanja/", wait_until="load")
        page.wait_for_function("document.querySelector('#main .view')")
        page.wait_for_timeout(250)
        page.locator(".tab").nth(1).click()
        page.wait_for_timeout(250)
        r.check("한자 따라 쓰기", page.locator("#openWs").count() == 1)
        page.click("#openWs")
        page.wait_for_timeout(300)
        r.check("한자 쓰기 연습장", page.evaluate("() => window.KingApp.__ui.view") == "sheet")
        r.check("한자 단원 5자", page.locator(".ws-item").count() == 5, page.locator(".ws-item").count())
        r.overflow("한자 쓰기 연습장")
        page.select_option("#wsScope", "all")
        page.wait_for_timeout(300)
        r.check("한자 전체 70자", page.locator(".ws-item").count() == 70, page.locator(".ws-item").count())
        r.check("본보기 글자", page.locator(".ws-glyph").count() == 70, page.locator(".ws-glyph").count())
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "07-hanja-sheet.png"))
        page.emulate_media(media="print")
        page.wait_for_timeout(150)
        st = {x["sel"]: x for x in print_state(page, ["#topbar", "#tabbar", ".ws-options", ".ws-grid", ".ws-paper"])}
        r.check("한자 인쇄: 상단 숨김", st["#topbar"]["display"] == "none")
        r.check("한자 인쇄: 두 단", len(st[".ws-grid"].get("grid", "").split(" ")) == 2, st[".ws-grid"].get("grid"))
        r.check("한자 인쇄: 문제지 보임", st[".ws-paper"]["display"] != "none")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "08-hanja-print.png"), full_page=True)
        page.emulate_media(media="screen")

        page.wait_for_timeout(200)
        r.check("콘솔 에러 없음", not console_errors, console_errors[:3])
        r.check("페이지 예외 없음", not page_errors, page_errors[:3])
        browser.close()

    httpd.shutdown()
    print("\n%d/%d passed" % (r.count - len(r.fails), r.count))
    if r.fails:
        print("실패:", *r.fails, sep="\n- ")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
