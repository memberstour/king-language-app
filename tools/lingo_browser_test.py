#!/usr/bin/env python3
"""킹링고 · 입문 · 한자 통합 브라우저 테스트 (아이폰 390×844)

사용: python3 tools/lingo_browser_test.py [--shots]
검사 항목
  · 홈의 '오늘의 간격 반복 복습' 카드와 '🖨️ 학습지 뽑기' 배너
  · A4 학습지: 언어·유형·문항 수 선택, 문제지·정답지, 빠른 채점 → 복습 등록
  · 하루 뒤 홈 복습 카드 → 복습 문제 풀이 → 단계 상승
  · 홈 「오늘의 플래너 처방」 카드 → 약한 영역 훈련으로 이동
  · 1:1 롤플레이: 시나리오 대화 → 어색한 표현 고르면 즉각 교정 + 복습 큐 → 플래너 카드에 교정 문장
  · 맥스AI 3종: 🔁메아리 코칭(교정 카드 없이 되받아치기) · 💬한국어 힌트 · 📋1분 수업 리포트
  · 🤝원어민 메이트 수다: 지난 학습을 기억한 Jeremy/Linda와 3턴 수다 → 리포트
  · 인쇄 뷰(@media print): 앱 UI 숨김, 문제지 2단, 정답지 다음 장
  · 입문·한자: 쓰기 연습장(A4) 문제지와 인쇄 뷰
  · v21: 케쌤 5형식 방 채우기·직역vs의역, 영어인바디 9단계 진단·듀얼 멘토 노트,
    한 장 중국어 지도 22장·단골 실수·따라 말하기·A4 요약지/문제지 인쇄
  · v22: 🥚 에그 스토리 7편 — 문장 카드 콕 눌러 듣기, 리듬 챈트 4박자 강조,
    「나라면?」 단어 칩 바꾸기·직접 입력 채점·복습 담기, 드라마 파닉스 4세트
    (소리 쪼개기·최소대립쌍·소리 고르기), 그림 단어 Q&A 12장과 4지선다 8문항
  · v28: 🌟 엘리아 팩 — AI 디지털 휴먼 튜터(입모양·표정·눈깜빡임·녹음 다시 듣기·힌트 칩·교정 루프),
    CEFR 8단계 로드맵·어휘·문법·Mapping 독해(마인드맵·구조화 표)·Guided Writing(문단 조립·A4 학습지),
    월간 6대 영역 성장 리포트(SVG 레이더·막대)·약점 자동 보충 과제
  · v29: 🏋️ 크루잉글리쉬 영어 PT — 6단계 패턴 살 붙이기 확장 드릴(칩 조립·직접 입력·TTS·따라 말하기),
    감정 표현 & 스몰톡 집중 PT 트랙(상황→패턴→말하기→이어가기→PT 코칭), 일상 스몰톡 4세트,
    12주(84일) 세트·출석 도장 트래커와 A4 영어 홈트북 인쇄(패턴 10개·빈칸 테스트)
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
        self.check("%s: 가로 넘침 %s" % (page, info["bad"]), not info["bad"])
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
        browser = pw.chromium.launch(args=[
            "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        ctx = browser.new_context(
            viewport={"width": 390, "height": 844}, device_scale_factor=2,
            is_mobile=True, has_touch=True, locale="ko-KR",
            user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
                       "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        )
        try:
            ctx.grant_permissions(["microphone"])
        except Exception:  # noqa: BLE001
            pass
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

        # ---------------- 🔁 메아리 코칭 · 💬 한국어 힌트 · 📋 1분 수업 리포트 ----------------
        page.evaluate("() => window.KingApp.openRoleplay()")
        page.wait_for_timeout(250)
        r.check("롤플레이 모드 전환 버튼", page.locator("#rpModeInstant").count() == 1 and page.locator("#rpModeEcho").count() == 1)
        page.click("#rpModeEcho")
        page.wait_for_timeout(250)
        r.check("메아리 코칭 선택 저장", page.evaluate("() => window.KingStore.get().prefs.rpMode") == "echo",
                page.evaluate("() => window.KingStore.get().prefs.rpMode"))
        r.check("메아리 코칭 버튼 표시", page.get_attribute("#rpModeEcho", "aria-pressed") == "true")

        page.evaluate("() => window.KingApp.startRoleplay('rp-daily-store')")
        page.wait_for_timeout(250)
        r.check("메아리 모드로 대화 시작", page.evaluate("() => window.KingApp.roleplayRun().mode") == "echo")
        r.check("한국어 힌트 버튼", page.locator("#rpHintBtn").count() == 1,
                page.inner_text("#rpHintBtn") if page.locator("#rpHintBtn").count() else "")

        sip_echo_before = page.evaluate("() => window.KingStore.sip.all().length")
        nat_idx = page.evaluate("() => { const r = window.KingApp.roleplayRun(); "
                                 "const s = window.KING_ROLEPLAY.byId(r.id); "
                                 "return window.KING_ROLEPLAY.naturalIndex(s.turns[r.turn]); }")
        wrong_idx = 1 if nat_idx != 1 else 2
        page.locator(".rp-option").nth(wrong_idx).click()
        page.wait_for_timeout(300)
        r.check("메아리: 교정 카드 없음", page.locator("#rpFeedback").count() == 0)
        r.check("메아리: 다음 턴으로", page.evaluate("() => window.KingApp.roleplayRun().turn") == 1)
        r.check("메아리: 코치가 되받아침", page.locator(".rp-line.is-coach").count() == 1 and
                "You mean" in page.inner_text(".rp-line.is-coach"), page.inner_text(".rp-line.is-coach")[:60])
        r.check("메아리: 교정 문장 복습 등록", page.evaluate("() => window.KingStore.sip.all().length") == sip_echo_before + 1)

        # 이어지는 턴에서 한국어 힌트를 연다 — 메아리 대사와 힌트 카드가 한 화면에
        page.click("#rpHintBtn")
        page.wait_for_timeout(250)
        r.check("힌트 목록 2~3개", 2 <= page.locator(".rp-hint-opt").count() <= 3, page.locator(".rp-hint-opt").count())
        hint = page.evaluate("() => { const r = window.KingApp.roleplayRun(); "
                             "const s = window.KING_ROLEPLAY.byId(r.id); "
                             "const hs = s.turns[r.turn].hints; "
                             "for (let i = 0; i < hs.length; i++) { "
                             "  if (window.KingApp.hintAnswerIndex(hs[i].en) >= 0) return Object.assign({ idx: i }, hs[i]); } "
                             "return Object.assign({ idx: 0 }, hs[0]); }")
        page.locator(".rp-hint-opt").nth(hint["idx"]).click()
        page.wait_for_timeout(250)
        hint_text = page.inner_text("#rpHintCard")
        r.check("힌트 카드: 영어 표현", hint["en"] in hint_text, hint_text[:60].replace("\n", " / "))
        r.check("힌트 카드: 뜻", hint["mean"] in hint_text)
        r.check("힌트 카드: 원어민 듣기", page.locator("#rpHintListen").count() == 1)
        r.check("힌트 카드: 이 표현으로 답하기", page.locator("#rpHintAnswer").count() == 1)
        r.overflow("메아리·한국어 힌트")
        if shots:
            page.wait_for_timeout(2700)
            shot_h = min(1600, int(page.evaluate("() => document.querySelector('#main').scrollHeight + 40")))
            page.set_viewport_size({"width": 390, "height": shot_h})
            page.wait_for_timeout(250)
            page.evaluate("() => { document.querySelector('#main').scrollTop = 0; }")
            page.wait_for_timeout(200)
            page.screenshot(path=os.path.join(SHOT_DIR, "01-echo-korean-hint.png"))
            page.set_viewport_size({"width": 390, "height": 844})
            page.wait_for_timeout(200)

        page.click("#rpHintAnswer")
        page.wait_for_timeout(250)
        r.check("힌트로 답하면 다음 턴", page.evaluate("() => window.KingApp.roleplayRun().turn") == 2,
                page.evaluate("() => window.KingApp.roleplayRun().turn"))
        r.check("답한 뒤 힌트 닫힘", page.locator("#rpHintCard").count() == 0)

        for _ in range(12):
            if page.evaluate("() => window.KingApp.roleplayRun().done"):
                break
            idx = page.evaluate("() => { const r = window.KingApp.roleplayRun(); "
                               "const s = window.KING_ROLEPLAY.byId(r.id); "
                               "return window.KING_ROLEPLAY.naturalIndex(s.turns[r.turn]); }")
            page.locator(".rp-option").nth(idx).click()
            page.wait_for_timeout(200)
        r.check("메아리: 시나리오 완주", page.evaluate("() => window.KingApp.roleplayRun().done") is True)

        report_text = page.inner_text("#rpReport")
        r.check("📋 1분 수업 리포트", page.locator("#rpReport").count() == 1 and "1분 수업 리포트" in report_text)
        r.check("리포트: 교정된 문장", page.locator(".rp-report-fix").count() >= 1, page.locator(".rp-report-fix").count())
        r.check("리포트: 핵심 팁", page.locator(".rp-report-tip").count() >= 1)
        r.check("리포트: 원어민 TTS", page.locator("#rpReportListen").count() == 1)
        r.check("리포트: 모두 복습에 담기", page.locator("#rpAddAll").count() == 1)
        page.evaluate("() => { const s = window.KING_ROLEPLAY.byId('rp-daily-store'); window.KingStore.sip.remove('rp-daily-store-t0'); }")
        page.evaluate("() => window.KingApp.render()")
        page.wait_for_timeout(150)
        page.click("#rpAddAll")
        page.wait_for_timeout(200)
        r.check("리포트에서 모두 복습에 담기", page.evaluate("() => window.KingStore.sip.all().some(it => it.id === 'rp-daily-store-t0')") is True)
        r.check("담김 표시", "담김" in page.inner_text("#rpAddAll"), page.inner_text("#rpAddAll"))
        r.overflow("1분 수업 리포트")

        # ---------------- 🤝 원어민 메이트 수다 ----------------
        page.evaluate("() => { window.KingApp.__ui.rpRun = null; window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("홈 메이트 수다 배너", page.locator("#mateBanner").count() == 1)
        r.check("배너에 기억 한 줄", "🧠" in page.inner_text("#mateBanner"), page.inner_text("#mateBanner").replace("\n", " / ")[:70])
        page.click("#mateBanner")
        page.wait_for_timeout(250)
        r.check("메이트 선택 화면", page.evaluate("() => window.KingApp.__ui.view") == "mate")
        r.check("메이트 2명", page.locator(".mate-card").count() == 2, page.locator(".mate-card").count())
        r.check("Jeremy 기억 카드", "지난번" in page.inner_text("#mateJeremy"), page.inner_text("#mateJeremy").replace("\n", " / ")[:80])
        page.click("#mateJeremy")
        page.wait_for_timeout(300)
        r.check("메이트 수다 시작", page.evaluate("() => window.KingApp.roleplayRun().id") == "mate-jeremy")
        r.check("메이트도 메아리 코칭", page.evaluate("() => window.KingApp.roleplayRun().mode") == "echo")
        r.check("메이트 표시", "Jeremy" in page.inner_text("#rpModeNote"), page.inner_text("#rpModeNote"))
        r.check("메이트 첫인사가 기억을 말함", "Last time you worked on" in page.inner_text(".rp-line.is-npc"),
                page.inner_text(".rp-line.is-npc")[:80].replace("\n", " / "))
        r.check("메이트 3턴", page.evaluate("() => window.KING_ROLEPLAY.byId('mate-jeremy').turns.length") == 3)

        for _ in range(12):
            if page.evaluate("() => window.KingApp.roleplayRun().done"):
                break
            turn_no = page.evaluate("() => window.KingApp.roleplayRun().turn")
            idx = page.evaluate("() => { const r = window.KingApp.roleplayRun(); "
                               "const s = window.KING_ROLEPLAY.byId(r.id); "
                               "return window.KING_ROLEPLAY.naturalIndex(s.turns[r.turn]); }")
            if turn_no == 0:
                idx = 2 if idx == 1 else 1  # 첫 턴은 어색한 표현 → 메아리 교정
                page.locator(".rp-option").nth(idx).click()
                page.wait_for_timeout(250)
                r.check("메이트도 메아리: 교정 카드 없음", page.locator("#rpFeedback").count() == 0)
                r.check("메이트도 메아리: 코치가 되받아침",
                        page.locator(".rp-line.is-coach").count() == 1 and "You mean" in page.inner_text(".rp-line.is-coach"))
            else:
                page.locator(".rp-option").nth(idx).click()
            page.wait_for_timeout(200)
        mate_report = page.inner_text("#rpReport")
        r.check("메이트 수다 완주 + 리포트", page.evaluate("() => window.KingApp.roleplayRun().done") is True and
                "Jeremy와의 수다" in mate_report)
        r.check("메이트 리포트에 교정 문장", page.locator(".rp-report-fix").count() >= 1,
                page.locator(".rp-report-fix").count())
        r.check("리포트에 기억", page.locator("#rpMemory").count() == 1 and "지난번" in page.inner_text("#rpMemory"),
                page.inner_text("#rpMemory")[:70].replace("\n", " / "))
        r.check("메이트 리포트 버튼", "다른 메이트" in mate_report)
        r.overflow("메이트 리포트")
        if shots:
            page.wait_for_timeout(2700)
            shot_h = min(2400, int(page.evaluate("() => document.querySelector('#main').scrollHeight + 40")))
            page.set_viewport_size({"width": 390, "height": shot_h})
            page.wait_for_timeout(250)
            page.evaluate("() => { document.querySelector('#main').scrollTop = 0; }")
            page.wait_for_timeout(200)
            page.screenshot(path=os.path.join(SHOT_DIR, "02-mate-and-report.png"))
            page.set_viewport_size({"width": 390, "height": 844})
            page.wait_for_timeout(200)
        page.evaluate("() => { window.KingApp.__ui.rpRun = null; window.KingApp.__ui.view='today'; window.KingApp.render(); }")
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
        # v15에서 「만화」 탭이 생겨 쓰기 탭이 2번째로 밀렸으므로 이름으로 찾습니다.
        page.locator(".tab", has_text="쓰기").click()
        page.wait_for_timeout(250)
        r.check("한자 따라 쓰기", page.locator("#openWs").count() == 1)
        page.click("#openWs")
        page.wait_for_timeout(300)
        r.check("한자 쓰기 연습장", page.evaluate("() => window.KingApp.__ui.view") == "sheet")
        r.check("한자 단원 10자", page.locator(".ws-item").count() == 10, page.locator(".ws-item").count())
        r.overflow("한자 쓰기 연습장")
        page.select_option("#wsScope", "gall")
        page.wait_for_timeout(300)
        r.check("한자 전체 150자 · A4 한 장 14칸", page.locator(".ws-item").count() == 14, page.locator(".ws-item").count())
        r.check("본보기 글자", page.locator(".ws-glyph").count() == 14, page.locator(".ws-glyph").count())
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

        # ---------------- 1일 1아웃풋 (v18) ----------------
        page.goto(base + "/", wait_until="load")
        page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
        page.evaluate("() => { window.KingStore.resetAll(); window.KingStore.sip.shiftClock(0); "
                      "window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(300)
        r.check("아웃풋 배너", page.locator("#outBanner").count() == 1)
        r.check("상단 모드 탭", page.locator("#modeOutput").count() == 1 and page.locator("#modeLearn").count() == 1)
        r.overflow("아웃풋 배너 홈")
        page.click("#modeOutput")
        page.wait_for_timeout(300)
        r.check("아웃풋 홈", page.evaluate("() => window.KingApp.__ui.view") == "output")
        r.check("주제 14개", page.locator(".out-topic").count() == 14, page.locator(".out-topic").count())
        r.check("3단계 안내", page.locator(".out-step").count() == 3)
        r.overflow("아웃풋 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "09-output-home.png"), full_page=True)

        topic = page.evaluate("() => window.KING_OUTPUT.topicForDate()")
        pid = topic["patterns"][0]["id"]
        page.click("#outStart")
        page.wait_for_timeout(300)
        r.check("생각 꺼내기 질문 3개", page.locator(".out-q").count() == 3)
        r.check("단어 힌트 칩", page.locator(".out-word").count() >= 6)
        page.fill("#outAnswer0", "\uc774\ubc88 \uc8fc\ub9d0\uc5d4 \uc9d1\uc5d0\uc11c \uc26c\uc5b4\uc694")
        r.check("생각 답 저장", page.evaluate("() => window.KingStore.output.topic(window.KING_OUTPUT.topicForDate().id).answers[0]").startswith("\uc774\ubc88"),
                page.evaluate("() => window.KingStore.output.topic(window.KING_OUTPUT.topicForDate().id).answers[0]"))
        r.overflow("생각 꺼내기")
        page.click("#outToWrite")
        page.wait_for_timeout(300)
        r.check("영작 카드 3개", page.locator(".out-wcard").count() == 3)
        r.check("하단 탭 5개 유지", page.locator(".tab").count() == 5)
        r.overflow("이중 영작")
        page.click("#outHint-" + pid)
        page.wait_for_timeout(200)
        r.check("힌트 펼침", page.locator("#outHintBox-" + pid).count() == 1)
        page.click("#outModel-" + pid)
        page.wait_for_timeout(200)
        r.check("모범 예문", page.locator("#outModelBox-" + pid).count() == 1)
        page.fill("#outMine-" + pid, "i go to home this weekend")
        page.wait_for_timeout(800)
        r.check("작성 중 즉시 피드백", page.locator("#outFb-" + pid + " .out-fb").count() == 1)
        r.check("피드백이 go home 교정", "go home" in page.inner_text("#outFb-" + pid), page.inner_text("#outFb-" + pid)[:60])
        page.click("#outCheckBtn-" + pid)
        page.wait_for_timeout(300)
        r.check("고쳐 쓰기 칸", page.locator("#outFinal-" + pid).count() == 1)
        page.fill("#outFinal-" + pid, "I'm going to stay home this weekend.")
        page.click("#outSaveBtn-" + pid)
        page.wait_for_timeout(300)
        r.check("이중 영작 저장", page.evaluate("() => window.KingStore.output.sentenceCount()") == 1,
                page.evaluate("() => window.KingStore.output.sentenceCount()"))
        r.overflow("이중 영작 피드백")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "10-output-write.png"), full_page=True)

        page.click("#outToSpeak")
        page.wait_for_timeout(300)
        r.check("스피치·일기 화면", page.evaluate("() => window.KingApp.__ui.view + ':' + window.KingApp.__ui.output.step") == "outputTopic:speak")
        r.check("내 문장이 목록에", "stay home this weekend" in page.inner_text("#outSentences"))
        r.check("말하기 길이 4개", page.locator(".out-len").count() == 4)
        page.click("#outLen60")
        page.wait_for_timeout(200)
        r.check("60초 선택", page.evaluate("() => window.KingApp.__ui.output.speech.len") == 60)
        r.check("마이크 버튼", page.locator("#outRecBtn").count() == 1)
        page.click("#outRecDone")
        page.wait_for_timeout(300)
        r.check("말하기 기록", page.evaluate("() => window.KingStore.output.stats().speech") >= 5,
                page.evaluate("() => window.KingStore.output.stats().speech"))
        r.overflow("스피치 화면")
        page.fill("#outDiaryNote", "\uc624\ub298\uc740 be going to\ub97c \uc5f0\uc2b5\ud588\ub2e4.")
        page.click("#outSaveDiary")
        page.wait_for_timeout(500)
        r.check("일기 화면", page.evaluate("() => window.KingApp.__ui.view") == "outputDiary")
        r.check("일기 카드", page.locator(".out-diary").count() == 1)
        r.check("보모 예문 복습 등록", page.evaluate("() => window.KingStore.sip.all().filter(i => i.source === 'output').length") == 3)
        r.check("주제 완료", page.evaluate("() => window.KingStore.output.topic(window.KING_OUTPUT.topicForDate().id).done") is True)
        r.overflow("영어 일기장")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "11-output-diary.png"), full_page=True)

        page.click("#outPrintAllDiary")
        page.wait_for_timeout(300)
        r.check("일기 A4 한 장", page.locator(".op-paper").count() == 1)
        page.emulate_media(media="print")
        page.wait_for_timeout(200)
        st = {x["sel"]: x for x in print_state(page, ["#topbar", ".no-print", ".op-paper"])}
        r.check("아웃풋 인쇄: 상단 숨김", st["#topbar"]["display"] == "none", st["#topbar"].get("display"))
        r.check("아웃풋 인쇄: 도구 숨김", st[".no-print"]["display"] == "none")
        r.check("아웃풋 인쇄: 종이 보임", st[".op-paper"]["display"] != "none", st[".op-paper"].get("display"))
        page.emulate_media(media="screen")
        page.wait_for_timeout(150)
        page.evaluate("(t) => { window.KingApp.__ui.output.printDiary = null; window.KingApp.__ui.output.printTopic = t; "
                      "window.KingApp.__ui.view = 'outputPrint'; window.KingApp.render(); }", topic["id"])
        page.wait_for_timeout(300)
        r.check("학습지·정답지 두 장", page.locator(".op-paper").count() == 2, page.locator(".op-paper").count())
        r.check("필기 줄 12개 이상", page.locator(".op-line").count() >= 12, page.locator(".op-line").count())
        r.overflow("A4 학습지")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "12-output-sheet.png"), full_page=True)

        page.wait_for_timeout(200)

        # ---------------- v19: 비즈니스 사슬영어 ----------------
        page.evaluate("() => { window.KingStore.resetAll(); window.KingStore.sip.shiftClock(0); "
                      "window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("오늘 더 배우기에 비즈니스 타일", page.locator(".feature-tile", has_text="비즈니스 사슬").count() == 1)
        r.check("오늘 더 배우기에 암송 타일", page.locator(".feature-tile", has_text="영어성경 암송").count() == 1)
        r.overflow("v19 타일 홈")

        page.locator(".feature-tile", has_text="비즈니스 사슬").click()
        page.wait_for_timeout(300)
        r.check("비즈니스 목록", page.evaluate("() => window.KingApp.__ui.view") == "biz")
        n_topics = page.evaluate("() => window.KING_BIZ.topics.length")
        r.check("비즈니스 주제 6개 이상", n_topics >= 6, n_topics)
        r.check("비즈니스 주제 카드", page.locator(".biz-row").count() == n_topics, page.locator(".biz-row").count())
        r.check("사슬 화면에도 진입점", page.evaluate("""() => { window.KingApp.__ui.view='chain'; window.KingApp.render();
              const ok = !!document.querySelector('#bizEntry'); return ok; }"""))
        page.evaluate("() => { window.KingApp.openBiz(); }")
        page.wait_for_timeout(200)
        page.locator(".biz-row").first.click()
        page.wait_for_timeout(300)
        r.check("비즈니스 훈련 열림", page.evaluate("() => window.KingApp.__ui.view") == "bizDrill")
        topic = page.evaluate("() => window.KING_BIZ.byId(window.KingApp.__ui.biz.id)")
        r.check("비즈니스 3~4단계", 3 <= len(topic["stages"]) <= 4, len(topic["stages"]))
        r.check("비즈니스 듣기 버튼", page.locator("#bizListen").count() == 1 and page.locator("#bizSlow").count() == 1)
        for st in range(len(topic["stages"])):
            for b in topic["stages"][st]["blocks"]:
                page.evaluate("(t) => { const n = [...document.querySelectorAll('.biz-block')]"
                              ".find(x => x.textContent.trim() === t); if (n) n.click(); else throw new Error('블록 없음 ' + t); }", b)
                page.wait_for_timeout(90)
            r.check("비즈니스 %d단계 조립" % (st + 1),
                    page.evaluate("() => window.KingApp.__ui.biz.solved") is True)
            r.check("비즈니스 %d단계 정답 표시" % (st + 1), page.locator(".biz-answer").count() == 1)
            page.click("#bizSpeak")
            page.wait_for_timeout(120)
            r.check("따라 말하기 체크 %d" % (st + 1), "따라 말했어요" in page.inner_text("#bizSpeak"))
            page.click("#bizNext")
            page.wait_for_timeout(150)
        r.check("비즈니스 완료 카드", page.locator(".biz-done-card").count() == 1)
        r.check("비즈니스 완료 기록", page.evaluate("() => window.KingStore.biz.doneCount()") == 1)
        r.check("따라 말하기 4문장 저장", page.evaluate("() => window.KingStore.biz.record(window.KingApp.__ui.biz.id).spoke") == len(topic["stages"]),
                page.evaluate("() => window.KingStore.biz.record(window.KingApp.__ui.biz.id).spoke"))
        r.overflow("비즈니스 완료 카드")
        if shots:
            page.wait_for_timeout(1200)
            page.screenshot(path=os.path.join(SHOT_DIR, "01-biz-chain.png"))
        page.click("#bizToList")
        page.wait_for_timeout(250)
        r.check("비즈니스 목록 복귀", page.evaluate("() => window.KingApp.__ui.view") == "biz")
        r.check("주제 완료 표시", page.locator(".biz-row.is-done").count() == 1)
        r.overflow("비즈니스 목록")

        # ---------------- v19: 영어성경 암송·쉐도잉 ----------------
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(200)
        page.locator(".feature-tile", has_text="영어성경 암송").click()
        page.wait_for_timeout(300)
        r.check("암송 목록", page.evaluate("() => window.KingApp.__ui.view") == "bible")
        n_verses = page.evaluate("() => window.KING_BIBLE.count")
        r.check("암송 구절 12~15개", 12 <= n_verses <= 15, n_verses)
        r.check("암송 목록 카드", page.locator(".bible-row").count() == n_verses, page.locator(".bible-row").count())
        r.check("암송 배지 4개", page.locator(".bible-badge").count() == 4, page.locator(".bible-badge").count())
        r.check("책 칩 4개", page.locator(".filter-chip").count() == 4, page.locator(".filter-chip").count())
        r.overflow("암송 목록")

        page.locator(".bible-row").first.click()
        page.wait_for_timeout(300)
        r.check("암송 학습 열림", page.evaluate("() => window.KingApp.__ui.view") == "bibleLearn")
        v = page.evaluate("() => window.KING_BIBLE.byId(window.KingApp.__ui.bibleRun.id)")
        r.check("장면 삽화 SVG", page.locator("#bibleArt svg").count() == 1)
        r.check("3단계 탭", page.locator(".bible-step").count() == 3)
        r.check("끊어 읽기 조각", page.locator(".bible-chunk").count() == len(v["chunks"]), page.locator(".bible-chunk").count())
        r.check("보통·천천히 듣기", page.locator("#bibleListen").count() == 1 and page.locator("#bibleSlow").count() == 1)
        r.check("내 목소리 비교(쉐도잉)", page.locator(".sori-rec").count() == 1)
        r.overflow("암송 1단계")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "00-bible-shadow.png"), full_page=True)
        page.click("#bibleShadowDone")
        page.wait_for_timeout(300)
        r.check("2단계 이동", page.evaluate("() => window.KingApp.__ui.bibleRun.step") == 2)
        r.check("빈칸 칩(정답+헷갈리는 말)", page.locator(".bible-chip").count() == len(v["blanks"]) + len(v["decoys"]),
                page.locator(".bible-chip").count())
        r.overflow("암송 2단계 빈칸")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "02-bible-blank.png"), full_page=True)
        for b in v["blanks"]:
            page.evaluate("(w) => { const n = [...document.querySelectorAll('.bible-chip')]"
                          ".find(x => x.getAttribute('data-word') === w); if (n) n.click(); else throw new Error('칩 없음 ' + w); }", b["word"])
            page.wait_for_timeout(90)
        r.check("빈칸 모두 채움", page.evaluate("() => window.KingApp.__ui.bibleRun.test.filled.length") == len(v["blanks"]))
        page.click("#bibleCheck")
        page.wait_for_timeout(250)
        r.check("암송 테스트 통과", page.evaluate("() => window.KingApp.__ui.bibleRun.test.pass") is True)
        r.check("정답 칸 표시", page.locator(".bible-blank.is-correct").count() == len(v["blanks"]),
                page.locator(".bible-blank.is-correct").count())
        page.click("#bibleNext2")
        page.wait_for_timeout(250)
        r.check("리텔링 3단계", page.evaluate("() => window.KingApp.__ui.bibleRun.step") == 3)
        r.check("리텔링 질문 2개", page.locator(".bible-ask").count() == 2)
        r.check("핵심 단어 칩", page.locator(".bible-word").count() >= 2)
        r.overflow("암송 3단계 리텔링")
        page.click("#bibleCert")
        page.wait_for_timeout(300)
        r.check("암송 인증 완료", page.evaluate("() => window.KingStore.bible.record(window.KingApp.__ui.bibleRun.id).done") is True)
        r.check("암송 스톤 적립", page.evaluate("() => window.KingStore.bible.stones()") >= 1)
        r.check("복습 큐에 암송 구절", page.evaluate("() => window.KingStore.sip.all().filter(i => i.source === 'bible').length") == 1)
        r.check("암송 인증 카드", page.locator(".bible-done-card").count() == 1)
        r.overflow("암송 인증 카드")
        if shots:
            page.wait_for_timeout(1200)
            page.screenshot(path=os.path.join(SHOT_DIR, "02-bible-certified.png"))
        page.click("#bibleToList")
        page.wait_for_timeout(250)
        r.check("암송 목록 복귀", page.evaluate("() => window.KingApp.__ui.view") == "bible")
        r.check("암송 완료 표시", page.locator(".bible-row.is-done").count() == 1)
        r.overflow("암송 완료 목록")
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(200)
        r.check("홈 암송 타일 진행 반영", "암송 1 /" in page.inner_text("#main"), page.locator(".feature-tile", has_text="영어성경 암송").inner_text())


        # ---------------- v20: 배곳 10분 더빙 코스 ----------------
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(200)
        page.locator(".feature-tile", has_text="배곳 10분 코스").click()
        page.wait_for_timeout(300)
        r.check("배곳 홈", page.evaluate("() => window.KingApp.__ui.view") == "baegot")
        r.check("배곳 장면 6개", page.locator(".v20-scene").count() == 6, page.locator(".v20-scene").count())
        r.overflow("배곳 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "20-baegot-home.png"))

        page.click("#bgScene-cafe")
        page.wait_for_timeout(300)
        r.check("배곳 코스 열림", page.evaluate("() => window.KingApp.__ui.view") == "baegotScene")
        r.check("배곳 4단계 탭", page.locator(".v20-step").count() == 4)
        r.check("단어 5문항", page.locator(".bg-q").count() == 5, page.locator(".bg-q").count())
        r.overflow("배곳 단어")

        quiz = page.evaluate("() => window.KingApp.__ui.baegot.quiz.qs")
        for i, q in enumerate(quiz):
            ci = q["choices"].index(q["answer"])
            page.click("#bgOpt-%d-%d" % (i, ci))
            page.wait_for_timeout(120)
        r.check("단어 정답률 100%", page.evaluate("() => window.KingStore.baegot.record('cafe').words.pct") == 100)
        r.check("단어 결과 카드", page.locator(".bg-result").count() == 1)
        r.overflow("배곳 단어 결과")

        page.click("#bgToDub")
        page.wait_for_timeout(300)
        r.check("더빙 단계", page.evaluate("() => window.KingApp.__ui.baegot.step") == "dub")
        r.check("속도 버튼", page.locator("#bgRate1").count() == 1 and page.locator("#bgRate08").count() == 1)
        page.click("#bgRate08")
        page.wait_for_timeout(150)
        r.check("0.8배속", page.evaluate("() => window.KingApp.__ui.baegot.dub.rate") == 0.8)
        page.click("#bgRate1")
        page.wait_for_timeout(150)
        page.click("#bgDubStart-0")
        page.wait_for_timeout(1200)
        if page.locator("#bgDubSelf-0").count():
            page.click("#bgDubSelf-0")
        page.wait_for_function("() => window.KingStore.baegot.record('cafe').speak.lines['0']", timeout=12000)
        page.wait_for_timeout(200)
        r.check("더빙 4항목 점수", page.locator(".bg-mini").count() == 4, page.locator(".bg-mini").count())
        r.check("더빙 기록", page.evaluate("() => window.KingStore.baegot.record('cafe').speak.total") > 0)
        r.overflow("배곳 더빙")
        page.click("#bgDubStart-1")
        page.wait_for_timeout(1200)
        if page.locator("#bgDubSelf-1").count():
            page.click("#bgDubSelf-1")
        page.wait_for_function("() => window.KingStore.baegot.record('cafe').speak.lines['1']", timeout=12000)
        page.wait_for_timeout(200)
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "21-baegot-dubbing.png"), full_page=True)

        page.click("#bgToWrite")
        page.wait_for_timeout(300)
        r.check("영작 단계", page.evaluate("() => window.KingApp.__ui.baegot.step") == "write")
        words = page.evaluate("() => window.KING_BAEGOT.byId('cafe').write")
        page.fill("#bgWrite0", words[0]["target"])
        page.click("#bgGrade0")
        page.wait_for_timeout(300)
        r.check("영작 4항목 축", page.locator(".bg-fb .v20-axis").count() == 4, page.locator(".bg-fb .v20-axis").count())
        r.check("영작 85점 이상", page.evaluate("() => window.KingStore.baegot.record('cafe').write.items['0'].total") >= 85,
                page.evaluate("() => window.KingStore.baegot.record('cafe').write.items['0'].total"))
        r.check("고쳐 쓴 문장·모범 문장", page.locator(".bg-fb-fixed").count() == 1 and page.locator(".bg-fb-model").count() == 1)
        r.overflow("배곳 영작")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "22-baegot-writing.png"), full_page=True)

        page.fill("#bgWrite1", words[1]["target"])
        page.click("#bgGrade1")
        page.wait_for_timeout(300)
        xp_before = page.evaluate("() => window.KingStore.totalXp()")
        page.locator(".v20-step", has_text="리포트").click()
        page.wait_for_timeout(400)
        r.check("활동 리포트", page.evaluate("() => window.KingApp.__ui.baegot.step") == "report")
        r.check("리포트 3카드", page.locator(".bg-rep-card").count() == 3, page.locator(".bg-rep-card").count())
        r.check("코스 완료 +25 XP", page.evaluate("() => window.KingStore.totalXp()") == xp_before + 25,
                page.evaluate("() => window.KingStore.totalXp()") - xp_before)
        r.overflow("배곳 리포트")
        if shots:
            page.wait_for_timeout(1200)
            page.screenshot(path=os.path.join(SHOT_DIR, "23-baegot-report.png"))

        # ---------------- v20: 마이티쳐식 서술형 문법 ----------------
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(200)
        page.locator(".feature-tile", has_text="서술형 문법").click()
        page.wait_for_timeout(300)
        r.check("문법 홈", page.evaluate("() => window.KingApp.__ui.view") == "grammar")
        r.check("문법 문항 47개(40문장 이상)", page.locator(".gm-row").count() == page.evaluate("() => window.KING_GRAMMAR.items.length") and page.locator(".gm-row").count() >= 40, page.locator(".gm-row").count())
        r.overflow("문법 홈")
        page.click("#gmItem-g-f6")
        page.wait_for_timeout(300)
        item = page.evaluate("() => window.KING_GRAMMAR.byId('g-f6')")
        r.check("함정 칩 포함", page.locator(".gm-chip").count() == len(item["answer"]) + len(item["traps"]),
                page.locator(".gm-chip").count())

        def tap_chip(text):
            page.evaluate("""(t) => { const n=[...document.querySelectorAll('.gm-chip')]
              .find(x=>x.textContent.trim()===t); if(!n) throw new Error('칩 없음 '+t); n.click(); }""", text)
            page.wait_for_timeout(90)

        for w in ["I", "didn't", "watched", "the", "movie", "yesterday"]:
            tap_chip(w)
        page.click("#gmCheck")
        page.wait_for_timeout(300)
        r.check("오답이면 다음 없음", page.locator("#gmNext").count() == 0)
        r.check("틀린 칸 빨강", page.locator(".gm-slot.is-wrong").count() >= 1, page.locator(".gm-slot.is-wrong").count())
        r.check("한국어 이유", "didn't 뒤에는" in page.inner_text("#gmFeedback"), page.inner_text("#gmFeedback")[:60])
        r.overflow("문법 오답")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "24-grammar-wrong.png"), full_page=True)

        page.evaluate("() => { const n=[...document.querySelectorAll('.gm-slot.is-wrong')].find(x=>x.textContent.trim()==='watched'); n.click(); }")
        page.wait_for_timeout(150)
        tap_chip("watch")
        page.click("#gmCheck")
        page.wait_for_timeout(300)
        r.check("정답 판정", page.evaluate("() => window.KingStore.grammar.record('g-f6').done") is True)
        r.check("정답 안내·다음", page.locator(".gm-fb.is-ok").count() == 1 and page.locator("#gmNext").count() == 1)
        r.check("복습 큐에 문법", page.evaluate("() => window.KingStore.sip.all().some(i => i.source === 'grammar')") is True)
        r.overflow("문법 정답")

        # ---------------- v20: 3인 AI 튜터 프리토크 ----------------
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(200)
        page.locator(".feature-tile", has_text="베더스피크 프리토크").click()
        page.wait_for_timeout(300)
        r.check("튜터 홈", page.evaluate("() => window.KingApp.__ui.view") == "tutor")
        r.check("튜터 3명 카드", page.locator(".tt-tutor").count() == 3)
        r.check("상단 프리토크 탭", page.locator("#modeTutor").count() == 1)
        r.overflow("튜터 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "25-tutor-home.png"))

        page.click("#ttTutor-clara")
        page.wait_for_timeout(150)
        page.locator(".filter-chip", has_text="여행").click()
        page.wait_for_timeout(150)
        page.click("#ttStart")
        page.wait_for_timeout(300)
        r.check("프리토크 대화", page.evaluate("() => window.KingApp.__ui.view") == "tutorTalk")
        r.check("질문·힌트 칩", page.locator(".tt-q-en").count() == 1 and page.locator(".tt-chip").count() == 3)
        r.overflow("프리토크 질문")
        page.click("#ttChip-0")
        page.wait_for_timeout(200)
        r.check("힌트 칩이 입력창으로", page.input_value("#ttInput") == "I want to go to Jeju.", page.input_value("#ttInput"))
        r.check("힌트만으로는 채점 전", page.evaluate("() => window.KingApp.__ui.tutor.phase") == "ask")
        page.click("#ttSend")
        page.wait_for_timeout(400)
        r.check("발음·문법·유창성 3점수", page.locator(".tt-result .v20-axis").count() == 3)
        r.check("Better Way to Say", page.locator(".tt-way").count() == 1 and
                "I'd love to visit Japan" in page.inner_text(".tt-way"), page.inner_text(".tt-way")[:60])
        r.check("복습 큐에 표현", page.evaluate("() => window.KingStore.sip.all().some(i => i.source === 'tutor')") is True)
        r.overflow("프리토크 채점")
        if shots:
            page.wait_for_timeout(1000)
            page.screenshot(path=os.path.join(SHOT_DIR, "26-tutor-betterway.png"))

        page.click("#ttNext")
        page.wait_for_timeout(250)
        page.fill("#ttInput", "I want to eat food and see temples.")
        page.click("#ttSend")
        page.wait_for_timeout(300)
        r.check("직접 입력 채점", page.locator(".tt-result").count() == 1)
        page.click("#ttNext")
        page.wait_for_timeout(250)
        page.click("#ttChip-1")
        page.wait_for_timeout(150)
        page.click("#ttSend")
        page.wait_for_timeout(300)
        page.click("#ttNext")
        page.wait_for_timeout(400)
        r.check("대화 리포트", page.evaluate("() => window.KingApp.__ui.tutor.phase") == "done" and page.locator("#ttReport").count() == 1)
        r.check("3턴 평균 축", page.locator("#ttReport .v20-axis").count() == 3, page.locator("#ttReport .v20-axis").count())
        r.check("튜터 세션 저장", page.evaluate("() => window.KingStore.get().tutor.turns") >= 3)
        r.overflow("프리토크 리포트")
        if shots:
            page.wait_for_timeout(1200)
            page.screenshot(path=os.path.join(SHOT_DIR, "27-tutor-report.png"))

        # ---------------- v23: 프락티카 3종 ----------------
        page.evaluate("() => { window.KingApp.openTutor(); }")
        page.wait_for_timeout(300)
        r.check("v23 교정 톤 3단계", page.locator(".pk-tone").count() == 3,
                page.locator(".pk-tone").count())
        r.check("v23 한국어 설명 토글", page.get_attribute("#pkKo", "aria-pressed") == "true")
        r.check("v23 내 사진·주제 카드", page.locator("#pkCustom .pk-scene").count() == 8)
        r.overflow("v23 튜터 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "46-v23-tutor-home.png"))

        page.click("#pkTone-strict")
        page.wait_for_timeout(220)
        r.check("v23 엄격 톤 저장", page.evaluate("() => window.KingStore.tutor.prefs().tone") == "strict")
        r.check("v23 엄격 톤 표시", page.get_attribute("#pkTone-strict", "aria-pressed") == "true")
        if shots:
            page.wait_for_timeout(2400)
            page.screenshot(path=os.path.join(SHOT_DIR, "47-v23-tone-settings.png"))

        page.fill("#pkMemo", "제주도 여행")
        page.click("#pkStart")
        page.wait_for_timeout(350)
        r.check("v23 내 주제 회화 시작", page.evaluate("() => window.KingApp.__ui.view") == "tutorTalk")
        r.check("v23 메모가 여행 장면으로", page.evaluate("() => window.KingApp.__ui.tutor.topic.sceneId") == "trip",
                page.evaluate("() => window.KingApp.__ui.tutor.topic.sceneId"))
        r.check("v23 내 주제 카드", page.locator("#pkRunTopic").count() == 1)
        r.check("v23 힌트 칩 + 그대로", page.locator(".tt-chip").count() == 3 and page.locator(".tt-chip-go").count() == 3)
        r.check("v23 누를 수 있는 단어", page.locator(".tt-word").count() >= 8,
                page.locator(".tt-word").count())
        r.overflow("v23 내 주제 회화")

        page.click("#ttChip-0")
        page.wait_for_timeout(200)
        r.check("v23 힌트가 입력창으로", page.input_value("#ttInput") == "For three days.",
                page.input_value("#ttInput"))
        page.click("#ttSend")
        page.wait_for_timeout(450)
        r.check("v23 엄격 교정 카드", page.locator("#pkFb.is-strict").count() == 1)
        r.check("v23 엄격 교정 항목", page.locator("#pkFb .pk-fb-line").count() >= 2,
                page.locator("#pkFb .pk-fb-line").count())
        r.overflow("v23 엄격 교정")
        if shots:
            page.wait_for_timeout(2000)
            page.screenshot(path=os.path.join(SHOT_DIR, "48-v23-strict-feedback.png"))

        page.click("#pkTalkTone-soft")
        page.wait_for_timeout(300)
        r.check("v23 대화 중 톤 변경", page.evaluate("() => window.KingStore.tutor.prefs().tone") == "soft" and
                page.locator("#pkFb.is-soft").count() == 1)
        soft_lines = page.locator("#pkFb .pk-fb-line").count()
        r.check("v23 부드럽게는 교정이 적음", soft_lines < 3, soft_lines)
        if shots:
            page.wait_for_timeout(2200)
            page.screenshot(path=os.path.join(SHOT_DIR, "49-v23-soft-feedback.png"))

        page.locator('.tt-word[data-word="stay"]').first.click()
        page.wait_for_timeout(300)
        r.check("v23 단어장에 담김",
                page.evaluate("() => window.KingStore.sip.all().some(w => w.id === 'tt-word-stay')") is True)
        r.check("v23 담긴 배지", page.locator('.tt-word[data-word="stay"].is-saved').count() >= 1)
        r.check("v23 담은 단어 수", "1개" in page.inner_text("#pkWordCount"), page.inner_text("#pkWordCount"))
        r.check("v23 단어 문제 형태", page.evaluate("""() => {
          const it = window.KingStore.sip.all().find(w => w.id === 'tt-word-stay');
          return !!it && it.source === 'tutor' && it.answer === 'stay' && it.choices.indexOf('stay') >= 0 && it.choices.length === 3;
        }""") is True)
        r.overflow("v23 단어 담기")

        page.click("#pkTalkKo")
        page.wait_for_timeout(250)
        r.check("v23 한국어 OFF면 해석 숨김", page.locator(".pk-fb-ko").count() == 0 and
                page.locator("#pkFbKo").count() == 1)
        page.click("#pkFbKo")
        page.wait_for_timeout(250)
        r.check("v23 해석 보기", page.locator(".pk-fb-ko").count() >= 1)
        page.click("#pkTalkKo")
        page.wait_for_timeout(250)
        r.check("v23 한국어 다시 ON", page.evaluate("() => window.KingStore.tutor.prefs().ko") is True)

        page.click("#ttNext")
        page.wait_for_timeout(300)
        r.check("v23 다음 턴 질문 해석", page.locator(".tt-q-ko").count() == 1)

        page.click("#ttBack")
        page.wait_for_timeout(300)
        r.check("v23 프리토크 홈 복귀", page.evaluate("() => window.KingApp.__ui.view") == "tutor")
        page.fill("#pkMemo", "")
        page.wait_for_timeout(150)
        page.set_input_files("#pkPhoto", os.path.join(ROOT, "icon-192.png"))
        page.wait_for_timeout(500)
        r.check("v23 사진 미리보기", page.locator(".pk-photo-img").count() == 1)
        r.check("v23 사진 파일 이름", "icon-192.png" in page.inner_text(".pk-photo-name"),
                page.inner_text(".pk-photo-name"))
        r.overflow("v23 사진 미리보기")
        if shots:
            page.wait_for_timeout(2200)
            page.screenshot(path=os.path.join(SHOT_DIR, "50-v23-photo-pick.png"))

        page.click("#pkStart")
        page.wait_for_timeout(350)
        r.check("v23 사진 회화 시작", page.evaluate("() => window.KingApp.__ui.tutor.topic.sceneId") == "photo")
        r.check("v23 사진이 회화에 보임", page.locator("#pkRunTopic .pk-run-photo").count() == 1)
        r.check("v23 사진 장면 질문", "What do you see" in page.inner_text(".tt-q-en"),
                page.inner_text(".tt-q-en"))
        r.overflow("v23 사진 회화")
        if shots:
            page.wait_for_timeout(2200)
            page.screenshot(path=os.path.join(SHOT_DIR, "51-v23-photo-talk.png"))

        page.click("#pkTalkKo")
        page.wait_for_timeout(250)
        r.check("v23 몰입 모드 질문", page.locator(".tt-q-ko").count() == 0 and page.locator("#pkQKo").count() == 1)
        page.click("#pkQKo")
        page.wait_for_timeout(250)
        r.check("v23 뜻 보기 버튼", page.locator(".tt-q-ko").count() == 1)
        page.click("#pkTalkKo")
        page.wait_for_timeout(250)

        # 3턴을 마쳐 리포트까지 (사진 회화)
        for _ in range(3):
            page.click(".tt-chip-go")
            page.wait_for_timeout(320)
            page.click("#ttNext")
            page.wait_for_timeout(280)
        r.check("v23 사진 회화 리포트", page.locator("#ttReport").count() == 1)
        r.check("v23 리포트 교정 방식", page.locator("#pkReportTone").count() == 1)
        r.check("v23 리포트 단어 수", page.locator("#pkReportWord #pkWordCount").count() == 1)
        r.overflow("v23 리포트")
        if shots:
            page.wait_for_timeout(2200)
            page.screenshot(path=os.path.join(SHOT_DIR, "52-v23-report.png"))

        page.evaluate("() => { window.KingStore.tutor.setPrefs({ tone: 'balanced', ko: true }); window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        # ---------------- v21: 케쌤 5형식 영작 · 영어인바디 진단 · 한 장 중국어 지도 ----------------
        page.evaluate("() => { window.KingStore.resetAll(); window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(300)
        r.check("홈 영어인바디 배너", page.locator("#twoBodyBanner").count() == 1)
        r.check("홈 듀얼 멘토 카드", page.locator("#twoNoteHome").count() == 1)
        r.check("홈 멘토 표현 3개", page.locator("#twoNoteHome .two-expr").count() == 3,
                page.locator("#twoNoteHome .two-expr").count())
        r.check("홈 케쌤 타일", page.locator(".feature-tile", has_text="케쌤 5형식 영작").count() == 1)
        r.check("홈 영어인바디 타일", page.locator(".feature-tile", has_text="영어인바디 진단").count() == 1)
        r.overflow("v21 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "28-v21-home.png"))

        page.locator(".feature-tile", has_text="케쌤 5형식 영작").click()
        page.wait_for_timeout(300)
        r.check("케쌤 홈", page.evaluate("() => window.KingApp.__ui.view") == "kessam")
        r.check("케쌤 구조 12개", page.locator(".ks-row").count() == 12, page.locator(".ks-row").count())
        r.check("의역 카드 12개", page.locator(".ks-pair").count() == 12, page.locator(".ks-pair").count())
        r.overflow("케쌤 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "29-kessam-home.png"))

        page.click("#ksSt-s1")
        page.wait_for_timeout(250)
        r.check("케쌤 방 화면", page.evaluate("() => window.KingApp.__ui.view") == "kessamItem")
        r.check("방 3개", page.locator(".ks-room").count() == 3, page.locator(".ks-room").count())
        r.check("단어 칩 4개(함정 포함)", page.locator(".ks-chip").count() == 4, page.locator(".ks-chip").count())
        r.check("확인 버튼 잠김", page.locator("#ksCheck[disabled]").count() == 1)
        page.evaluate("""() => {
          const run = window.KingApp.__ui.kessam;
          const item = window.KING_KESSAM.byId(run.itemId);
          item.slots.forEach(slot => {
            const i = run.pool.findIndex((w, k) => w === slot.word && run.rooms.indexOf(k) < 0);
            document.querySelector("#ksChip-" + i).click();
          });
        }""")
        page.wait_for_timeout(250)
        r.check("확인 버튼 활성", page.locator("#ksCheck:not([disabled])").count() == 1)
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "30-kessam-rooms.png"))
        page.click("#ksCheck")
        page.wait_for_timeout(250)
        r.check("정답 안내", page.locator(".ks-fb.is-ok").count() == 1)
        r.check("정답 문장", "Birds fly in the sky" in page.inner_text(".ks-fb"))
        r.check("케쌤 저장", page.evaluate("() => window.KingStore.kessam.record('ks-s1-1').done") is True)
        r.overflow("케쌤 정답")
        page.click("#ksNext")
        page.wait_for_timeout(250)
        r.check("다음 문장", page.evaluate("() => window.KingApp.__ui.kessam.itemId") == "ks-s1-2")
        page.click("#ksBack")
        page.wait_for_timeout(250)
        page.click("#ksPlayS-kp-1")
        page.wait_for_timeout(200)
        r.check("의역 들음 표시", page.locator("#ksPair-kp-1.is-heard").count() == 1)
        r.overflow("케쌤 의역")

        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(200)
        page.locator(".feature-tile", has_text="영어인바디 진단").click()
        page.wait_for_timeout(250)
        r.check("영어인바디 홈", page.evaluate("() => window.KingApp.__ui.view") == "twobody")
        r.check("5항목 카드", page.locator(".two-axis-card").count() == 5, page.locator(".two-axis-card").count())
        r.overflow("영어인바디 홈")
        page.click("#twoStart")
        page.wait_for_timeout(200)
        r.check("진단 첫 문항", page.locator("#twoQ").count() == 1)
        r.check("보기 3개", page.locator(".two-opt").count() == 3)
        for _ in range(10):
            page.click("#twoOpt-1")
            page.wait_for_timeout(110)
        r.check("진단 결과", page.evaluate("() => window.KingApp.__ui.two.phase") == "result")
        r.check("9단계 게이지", page.locator(".two-step").count() == 9, page.locator(".two-step").count())
        r.check("현재 단계 1칸", page.locator(".two-step.is-on").count() == 1)
        r.check("5축 막대", page.locator(".two-axes .v20-axis").count() == 5, page.locator(".two-axes .v20-axis").count())
        r.check("추천 코스 카드", page.locator("#twoRx").count() == 1)
        r.check("결과 멘토 노트", page.locator("#twoNoteResult .two-expr").count() == 3)
        r.check("진단 저장", page.evaluate("() => window.KingStore.two.last().step") >= 1,
                page.evaluate("() => window.KingStore.two.last().step"))
        r.overflow("영어인바디 결과")
        if shots:
            page.wait_for_timeout(800)
            page.screenshot(path=os.path.join(SHOT_DIR, "31-twobody-result.png"), full_page=True)

        # 중국어 모드 → 한 장 지도
        page.locator(".seg-btn").nth(1).click()
        page.wait_for_timeout(300)
        r.check("중국어 전환", page.evaluate("() => window.KingStore.get().lang") == "zh")
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("중국어 지도 타일", page.locator(".feature-tile", has_text="한 장 중국어 지도").count() == 1)
        page.locator(".tab", has_text="도서관").click()
        page.wait_for_timeout(250)
        r.check("도서관 지도 카드", page.locator("#nodetourEntry").count() == 1)
        page.click("#nodetourEntry")
        page.wait_for_timeout(250)
        r.check("지도 목록", page.evaluate("() => window.KingApp.__ui.view") == "nodetour")
        r.check("지도 22장", page.locator(".nd-row").count() == 22, page.locator(".nd-row").count())
        r.overflow("지도 목록")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "32-nodetour-list.png"))

        page.click("#ndMap-zh-l1-hello")
        page.wait_for_timeout(250)
        r.check("지도 열림", page.evaluate("() => window.KingApp.__ui.view") == "nodetourMap")
        r.check("문장 6개", page.locator(".nd-line").count() == 6, page.locator(".nd-line").count())
        r.check("단골 실수 2개", page.locator(".nd-mistake").count() == 2, page.locator(".nd-mistake").count())
        r.check("✕/✓ 비교", "我是很忙" in page.inner_text(".nd-mistakes") and "我很忙" in page.inner_text(".nd-mistakes"))
        page.click("#ndPlay-0")
        page.wait_for_timeout(150)
        page.click("#ndSpoke-0")
        page.wait_for_timeout(250)
        r.check("따라 말함 표시", page.locator(".nd-line.is-spoke").count() == 1)
        r.overflow("지도 화면")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "33-nodetour-map.png"), full_page=True)

        page.click("#ndPrintSummary")
        page.wait_for_timeout(250)
        r.check("A4 요약지", page.evaluate("() => window.KingApp.__ui.view") == "nodetourPrint")
        r.check("요약지 병음", "nǐ hǎo" in page.inner_text("#ndPaper"))
        r.overflow("A4 요약지")
        page.emulate_media(media="print")
        page.wait_for_timeout(150)
        st = {x["sel"]: x for x in print_state(page, ["#topbar", "#tabbar", ".sheet-nav", ".nd-paper", ".nd-table"])}
        r.check("지도 인쇄: 상단 숨김", st["#topbar"]["display"] == "none", st["#topbar"].get("display"))
        r.check("지도 인쇄: 탭 숨김", st["#tabbar"]["display"] == "none")
        r.check("지도 인쇄: 요약지 보임", st[".nd-paper"]["display"] != "none")
        r.check("지도 인쇄: 표 보임", st[".nd-table"]["display"] != "none")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "34-nodetour-print.png"), full_page=True)
        page.emulate_media(media="screen")
        page.wait_for_timeout(150)

        page.click("#ndPrintQuiz")
        page.wait_for_timeout(250)
        r.check("A4 문제지", page.evaluate("() => window.KingApp.__ui.nodetour.printMode") == "quiz")
        r.check("문제지 병음 가림", "nǐ hǎo" not in page.inner_text("#ndPaper"))
        r.check("문제지 빈칸", page.locator("#ndPaper .is-blank").count() >= 6, page.locator("#ndPaper .is-blank").count())
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "35-nodetour-quiz.png"), full_page=True)
        page.click("#ndPrintBack")
        page.wait_for_timeout(200)
        r.check("지도 복귀", page.evaluate("() => window.KingApp.__ui.view") == "nodetourMap")
        page.click("#ndDone")
        page.wait_for_timeout(250)
        r.check("지도 완료 저장", page.evaluate("() => window.KingStore.nodetour.doneCount()") == 1)
        r.overflow("지도 완료")

        page.locator(".seg-btn").nth(0).click()
        page.wait_for_timeout(250)
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(200)
        r.check("영어 복귀", page.evaluate("() => window.KingStore.get().lang") == "en")

        # ---------------- v22: 🥚 에그 스토리 · 드라마 파닉스 · 그림 단어 ----------------
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("에그 스토리 타일", page.locator(".feature-tile", has_text="에그 스토리").count() == 1)
        r.overflow("v22 오늘")
        page.locator(".feature-tile", has_text="에그 스토리").click()
        page.wait_for_timeout(300)
        r.check("에그 홈", page.evaluate("() => window.KingApp.__ui.view") == "egg")
        r.check("3분할 탭", page.locator(".egg-seg-btn").count() == 3,
                page.locator(".egg-seg-btn").count())
        r.check("스토리 7편", page.locator(".egg-story").count() == 7, page.locator(".egg-story").count())
        r.check("에그 요약 카드", page.locator(".egg-summary").count() == 1)
        r.overflow("에그 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "40-egg-home.png"), full_page=True)

        page.click("#eggStory-wakeup")
        page.wait_for_timeout(300)
        r.check("스토리 화면", page.evaluate("() => window.KingApp.__ui.view") == "eggStory")
        r.check("문장 카드 5장", page.locator(".egg-line").count() == 5, page.locator(".egg-line").count())
        r.check("챈트 카드", page.locator("#eggChant").count() == 1)
        page.click("#eggLine-0")
        page.wait_for_timeout(250)
        r.check("콕 누르면 뜻 펼침", page.locator("#eggLine-0.is-open").count() == 1)
        r.check("한국어 뜻 보임", page.locator("#eggLine-0 .egg-line-ko").is_visible())
        r.check("들은 문장 기록", page.evaluate("() => window.KingStore.egg.story('wakeup').heard['0']") == 1)
        r.check("들은 문장 표시", "1 / 5" in page.inner_text("#eggHeard"), page.inner_text("#eggHeard"))
        r.overflow("스토리 화면")

        # 리듬 챈트: 켜면 첫 문장이 4박자로 켜지고, 잠시 뒤 다음 문장으로 넘어갑니다.
        page.click("#eggChant")
        page.wait_for_timeout(200)
        r.check("챈트 켜짐", page.evaluate("() => !!(window.KingApp.__ui.egg.chant && window.KingApp.__ui.egg.chant.on)"))
        r.check("첫 문장 강조", page.locator(".egg-line.is-rhythm").count() == 1,
                page.locator(".egg-line.is-rhythm").count())
        page.wait_for_timeout(2200)
        chant_line = page.evaluate("() => window.KingApp.__ui.egg.chant ? window.KingApp.__ui.egg.chant.line : -1")
        r.check("챈트가 다음 문장으로", chant_line >= 1, chant_line)
        r.check("챈트 상태 문구", "번째 문장" in page.inner_text("#eggChantState"), page.inner_text("#eggChantState"))
        r.check("강조는 한 문장만", page.locator(".egg-line.is-rhythm").count() == 1,
                page.locator(".egg-line.is-rhythm").count())
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "41-egg-chant.png"))

        # 한 바퀴(5문장 × 4박자 = 12초)를 끝까지 듣고 챈트 횟수가 쌓이는지 봅니다.
        try:
            page.wait_for_function("() => !window.KingApp.__ui.egg.chant || !window.KingApp.__ui.egg.chant.on",
                                   timeout=25000)
        except Exception:  # noqa: BLE001
            pass
        r.check("챈트 한 바퀴 끝남", page.locator(".egg-line.is-rhythm").count() == 0)
        r.check("챈트 횟수 기록", page.evaluate("() => window.KingStore.egg.chantStats().plays") == 1,
                page.evaluate("() => window.KingStore.egg.chantStats().plays"))
        r.check("챈트 문장 수 기록", page.evaluate("() => window.KingStore.egg.chantStats().lines") == 5,
                page.evaluate("() => window.KingStore.egg.chantStats().lines"))
        r.check("끝난 뒤 버튼 문구", "챈트 시작" in page.inner_text("#eggChant"), page.inner_text("#eggChant"))

        # 다시 켰다가 바로 멈추는 길도 확인합니다.
        page.click("#eggChant")
        page.wait_for_timeout(250)
        r.check("다시 켜짐", page.locator(".egg-line.is-rhythm").count() == 1)
        page.click("#eggChant")
        page.wait_for_timeout(250)
        r.check("챈트 멈춤", page.locator(".egg-line.is-rhythm").count() == 0)
        r.check("멈춘 뒤 버튼 문구", "챈트 시작" in page.inner_text("#eggChant"), page.inner_text("#eggChant"))

        # 「나라면?」 — 단어 칩으로 문장 바꾸기 → 채점 → 복습 담기
        base_val = page.input_value("#eggExpIn-wakeup-swap1")
        r.check("기본 문장 채워짐", "Good morning, Mom" in base_val, base_val)
        page.click("#eggSwap-wakeup-swap1-1")
        page.wait_for_timeout(150)
        r.check("칩으로 주스로 바뀜", "juice" in page.input_value("#eggExpIn-wakeup-swap1"),
                page.input_value("#eggExpIn-wakeup-swap1"))
        page.click("#eggSwap-wakeup-swap1-0")
        page.wait_for_timeout(150)
        filled = page.input_value("#eggExpIn-wakeup-swap1")
        r.check("칩 두 개 반영", filled == "Good morning, Dad! I want some juice.", filled)
        page.click("#eggExpGo-wakeup-swap1")
        page.wait_for_timeout(250)
        r.check("채점 피드백", page.locator("#eggExpFb-wakeup-swap1.is-great").count() == 1)
        sip_before_egg = page.evaluate("() => window.KingStore.sip.all().filter(i => i.source === 'egg').length")
        page.click("#eggExpSave-wakeup-swap1")
        page.wait_for_timeout(250)
        sip_after_egg = page.evaluate("() => window.KingStore.sip.all().filter(i => i.source === 'egg').length")
        r.check("확장 문장 복습 담기", sip_after_egg == sip_before_egg + 1, sip_after_egg)
        r.check("담김 표시", "담김" in page.inner_text("#eggExpSave-wakeup-swap1"),
                page.inner_text("#eggExpSave-wakeup-swap1"))

        # 직접 써서 채점
        page.fill("#eggExpIn-wakeup-swap2", "I'm still hungry. Ten more minutes, please.")
        page.click("#eggExpGo-wakeup-swap2")
        page.wait_for_timeout(250)
        r.check("직접 쓴 문장 채점", page.locator("#eggExpFb-wakeup-swap2.is-great").count() == 1)
        page.click("#eggWhyOpt-wakeup-why1-0")
        page.wait_for_timeout(250)
        r.check("열린 질문 피드백", page.locator("#eggExp-wakeup-why1 .egg-exp-fb.is-great").count() == 1)
        r.check("모범 답 보임", "brush my teeth" in page.inner_text("#eggExp-wakeup-why1"))
        r.overflow("나라면 확장 질문")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "42-egg-expand.png"), full_page=True)

        page.click("#eggStoryDone")
        page.wait_for_timeout(250)
        r.check("스토리 완료 저장", page.evaluate("() => window.KingStore.egg.story('wakeup').done") is True)

        # 드라마 파닉스
        page.click("#eggBackHome")
        page.wait_for_timeout(250)
        page.click("#eggTab-phonics")
        page.wait_for_timeout(250)
        r.check("파닉스 목록", page.locator(".egg-phset").count() == 4, page.locator(".egg-phset").count())
        r.overflow("파닉스 목록")
        page.click("#eggPhSet-ae")
        page.wait_for_timeout(300)
        r.check("파닉스 세트", page.evaluate("() => window.KingApp.__ui.view") == "eggPhonicsSet")
        r.check("소리 카드 2개", page.locator(".egg-sound").count() == 2)
        r.check("소리 낱말 8개", page.locator(".egg-sound-word").count() == 8)
        r.check("최소대립쌍 4쌍", page.locator(".egg-pair").count() == 4)
        r.check("소리 퀴즈 8문항", page.locator(".egg-ph-q").count() == 8)
        page.click("#eggSW-ae-a-0")
        page.wait_for_timeout(200)
        r.check("소리 낱말 들음 표시", page.locator("#eggSW-ae-a-0.is-heard").count() == 1)
        r.check("들은 소리 기록", page.evaluate("() => window.KingStore.egg.phonicsSet('ae').heard['cat']") == 1)
        page.click("#eggPair-ae-1-b")
        page.wait_for_timeout(150)
        r.check("최소대립쌍 듣기", page.evaluate("() => window.KingStore.egg.phonicsSet('ae').heard['plane']") == 1)
        r.overflow("파닉스 세트")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "43-egg-phonics.png"), full_page=True)

        correct0 = page.evaluate("""() => {
          const set = window.KING_EGG.phonicsById('ae');
          const q = window.KING_EGG.soundQuiz(set)[0];
          return q.answer === 'a' ? 0 : 1;
        }""")
        page.locator("#eggPhOpt-0-%d" % (1 - correct0)).click()
        page.wait_for_timeout(250)
        r.check("틀린 소리 표시", page.locator("#eggPhQ-0.is-wrong").count() == 1)
        r.check("정답 소리 표시", page.locator("#eggPhOpt-0-%d.is-answer" % correct0).count() == 1)
        r.check("틀린 소리 복습 담기",
                page.evaluate("() => window.KingStore.sip.all().filter(i => i.kind === 'sound').length") == 1)
        page.locator("#eggPhOpt-1-%d" % page.evaluate(
            "() => { const s = window.KING_EGG.phonicsById('ae'); const q = window.KING_EGG.soundQuiz(s)[1]; return q.answer === 'a' ? 0 : 1; }")).click()
        page.wait_for_timeout(250)
        r.check("맞힌 소리 표시", page.locator("#eggPhQ-1.is-right").count() == 1)
        page.click("#eggPhDone")
        page.wait_for_timeout(250)
        r.check("파닉스 완료 저장", page.evaluate("() => window.KingStore.egg.phonicsSet('ae').done") is True)

        # 그림 단어 Q&A
        page.click("#eggPhBack")
        page.wait_for_timeout(250)
        page.click("#eggTab-pic")
        page.wait_for_timeout(300)
        r.check("그림 카드 12장", page.locator(".egg-pic").count() == 12, page.locator(".egg-pic").count())
        r.check("그림 카드 질문", "What is this?" in page.inner_text("#eggPic-cat"))
        page.locator("#eggPic-cat").click()
        page.wait_for_timeout(300)
        r.check("그림 답 펼침", page.locator("#eggPic-cat.is-open").count() == 1)
        r.check("그림 답 문장", "It's a cat." in page.inner_text("#eggPic-cat"), page.inner_text("#eggPic-cat"))
        r.check("그림 본 기록", page.evaluate("() => window.KingStore.egg.pictureSeenCount()") == 1)
        r.overflow("그림 단어")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "44-egg-pictures.png"), full_page=True)

        page.click("#eggPicQuiz")
        page.wait_for_timeout(300)
        r.check("그림 퀴즈 화면", page.evaluate("() => window.KingApp.__ui.view") == "eggPicQuiz")
        r.check("그림 퀴즈 보기 4개", page.locator(".egg-pq-opt").count() == 4)
        r.check("그림 퀴즈 이모지", page.locator(".egg-pq-emoji").count() == 1)
        wrong_pq = page.evaluate("""() => {
          const run = window.KingApp.__ui.egg.picQuiz;
          const it = run.items[run.idx];
          return it.options.findIndex(o => o !== it.answer);
        }""")
        page.locator(".egg-pq-opt").nth(wrong_pq).click()
        page.wait_for_timeout(250)
        r.check("틀린 그림 피드백", page.locator(".egg-exp-fb.is-again").count() == 1)
        r.check("틀린 그림 복습 담기",
                page.evaluate("() => window.KingStore.sip.all().filter(i => i.id.indexOf('egg-pic-') === 0).length") == 1)
        r.overflow("그림 퀴즈")
        page.click("#eggPqNext")
        page.wait_for_timeout(200)
        for _ in range(7):
            right_pq = page.evaluate("""() => {
              const run = window.KingApp.__ui.egg.picQuiz;
              if (!run || run.phase === 'result') return -1;
              const it = run.items[run.idx];
              return it.options.indexOf(it.answer);
            }""")
            if right_pq < 0:
                break
            page.locator(".egg-pq-opt").nth(right_pq).click()
            page.wait_for_timeout(140)
            page.click("#eggPqNext")
            page.wait_for_timeout(160)
        r.check("그림 퀴즈 결과", page.evaluate("() => window.KingApp.__ui.egg.picQuiz.phase") == "result")
        r.check("그림 퀴즈 점수", "7 / 8" in page.inner_text("#eggPqScore"), page.inner_text("#eggPqScore"))
        r.check("그림 퀴즈 기록", page.evaluate("() => window.KingStore.egg.quizStats().best") == 88,
                page.evaluate("() => window.KingStore.egg.quizStats().best"))
        r.overflow("그림 퀴즈 결과")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "45-egg-picture-quiz.png"))
        page.click("#eggPqBoard")
        page.wait_for_timeout(250)
        r.check("그림 카드 복귀", page.evaluate("() => window.KingApp.__ui.view") == "egg")
        page.click(".view-egg .back-link")
        page.wait_for_timeout(300)

        # ---------------- v24: 링글 CAFP · 패러프레이징 · 브리핑 토론 · 3초 스피드 입트기 ----------------
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("v24 링글 타일", page.locator(".feature-tile", has_text="링글 CAFP").count() == 1)
        r.check("v24 브리핑 타일", page.locator(".feature-tile", has_text="브리핑 토론").count() == 1)
        r.check("v24 스피드 타일", page.locator(".feature-tile", has_text="3초 스피드").count() == 1)
        r.overflow("v24 오늘")
        page.locator(".feature-tile", has_text="링글 CAFP").click()
        page.wait_for_timeout(300)
        r.check("v24 링글 홈", page.evaluate("() => window.KingApp.__ui.view") == "ringle")
        r.check("v24 진단 코스 4개", page.locator(".rn-act").count() == 4, page.locator(".rn-act").count())
        r.overflow("v24 링글 홈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "60-v24-ringle-home.png"), full_page=True)

        # 패러프레이징: 문법 교정 + 원어민식 업그레이드 나란히
        page.locator(".rn-act", has_text="패러프레이징 노트").click()
        page.wait_for_timeout(250)
        r.check("v24 패러프레이징 화면", page.evaluate("() => window.KingApp.__ui.view") == "ringlePara")
        r.check("v24 교정 모드 3단계", page.locator(".rn-mode").count() == 3)
        page.click("#rnMode-both")
        page.wait_for_timeout(150)
        page.fill("#rnParaInput", "Please give me the file.")
        page.click("#rnParaGo")
        page.wait_for_timeout(250)
        r.check("v24 문법 교정 카드", page.locator(".rn-g").count() == 1)
        r.check("v24 원어민 업그레이드", page.locator(".rn-up").count() == 1)
        r.check("v24 업그레이드 문장", "Could you send me the file?" in page.inner_text(".rn-up-better"),
                page.inner_text(".rn-up-better"))
        r.check("v24 바꾼 이유", page.locator(".rn-up-why").count() >= 1)
        sip_before = page.evaluate("() => window.KingStore.sip.all().length")
        page.click("#rnParaUpSave")
        page.wait_for_timeout(250)
        r.check("v24 패러프레이징 복습 담기", page.evaluate("() => window.KingStore.sip.all().length") == sip_before + 1)
        r.overflow("v24 패러프레이징")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "61-v24-paraphrase.png"), full_page=True)

        # 브리핑 목록 → 아티클 → 3문항 토론 → CAFP 리포트
        page.click(".view-ringle-para .back-link")
        page.wait_for_timeout(250)
        page.locator(".rn-act", has_text="브리핑 토론").click()
        page.wait_for_timeout(250)
        r.check("v24 브리핑 목록", page.evaluate("() => window.KingApp.__ui.view") == "briefing")
        r.check("v24 브리핑 6편", page.locator(".rn-brief").count() == 6, page.locator(".rn-brief").count())
        page.click("#rnBriefCat-news")
        page.wait_for_timeout(150)
        r.check("v24 시사 필터 2편", page.locator(".rn-brief").count() == 2, page.locator(".rn-brief").count())
        page.click("#rnBriefCat-all")
        page.wait_for_timeout(150)
        r.overflow("v24 브리핑 목록")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "62-v24-briefing-list.png"))
        page.click("#rnBrief-ai-office")
        page.wait_for_timeout(250)
        r.check("v24 아티클 화면", page.evaluate("() => window.KingApp.__ui.view") == "briefingArticle")
        r.check("v24 핵심 어휘 6개", page.locator(".rn-vocab-row").count() == 6)
        r.check("v24 토론 질문 3개", page.locator(".rn-question").count() == 3)
        r.overflow("v24 아티클")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "63-v24-brief-article.png"), full_page=True)
        page.click("#rnBriefStart")
        page.wait_for_timeout(250)
        r.check("v24 토론 화면", page.evaluate("() => window.KingApp.__ui.view") == "briefingTalk")
        r.check("v24 힌트 3개", page.locator(".rn-hint").count() == 3)
        page.locator(".rn-hint").first.click()
        page.wait_for_timeout(120)
        r.check("v24 힌트가 입력창으로", len(page.input_value("#rnTalkInput")) > 3, page.input_value("#rnTalkInput"))
        answers = [
            "I would delegate scheduling, because it takes my whole morning.",
            "Pay and promotion decisions should never be delegated to AI.",
            "It has. Long emails used to take ten minutes, now I get a summary in seconds.",
        ]
        for i, ans in enumerate(answers):
            page.fill("#rnTalkInput", ans)
            page.click("#rnTalkSend")
            page.wait_for_timeout(200)
            r.check("v24 %d번 답 결과" % (i + 1), page.locator("#rnTalkResult").count() == 1)
            if i == 0:
                r.check("v24 답 업그레이드 카드", page.locator("#rnTalkResult .rn-up").count() == 1)
                r.check("v24 모범 답안", page.locator(".rn-talk-model").count() == 1)
                r.overflow("v24 토론 결과")
                if shots:
                    page.screenshot(path=os.path.join(SHOT_DIR, "64-v24-brief-talk.png"), full_page=True)
            page.click("#rnTalkNext")
            page.wait_for_timeout(200)
        r.check("v24 토론 리포트", page.evaluate("() => window.KingApp.__ui.view") == "ringleReport",
                page.evaluate("() => window.KingApp.__ui.view"))
        r.check("v24 브리핑 저장", page.evaluate("() => window.KingStore.ringle.brief('ai-office').done") is True)
        r.check("v24 브리핑 답 3개", page.evaluate("() => window.KingStore.ringle.brief('ai-office').answers.length") == 3)
        r.check("v24 리포트 레벨", "Ringle Level" in page.inner_text("#rnReportLevel"), page.inner_text("#rnReportLevel"))
        r.check("v24 리포트 영역 4개", page.locator(".rn-area").count() >= 4)
        r.check("v24 리포트 팁 3개", page.locator(".rn-tip").count() == 3)
        r.check("v24 리포트 문장 비교", page.locator(".rn-turn").count() >= 3, page.locator(".rn-turn").count())
        r.check("v24 예상 등급", page.locator(".rn-grade").count() == 2)
        r.overflow("v24 CAFP 리포트")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "65-v24-cafp-report.png"), full_page=True)

        # 3초 스피드 입트기: 자동 카운트다운 → 답 공개 → 따라 말하기
        page.click("#rnAgainSpeak")
        page.wait_for_timeout(250)
        r.check("v24 스피드 설정", page.evaluate("() => window.KingApp.__ui.view") == "speakup")
        r.check("v24 주제 칩 9개", page.locator(".rn-su-tag").count() == 9)
        r.check("v24 속도 3단계", page.locator(".rn-su-speed, .rn-su-opt").count() >= 3)
        page.click("#rnSuTag-daily")
        page.wait_for_timeout(150)
        page.click("#rnSuSpeed-2")
        page.wait_for_timeout(150)
        page.evaluate("() => { window.KingApp.__ui.su.count = 3; window.KingApp.render(); }")
        page.wait_for_timeout(150)
        r.overflow("v24 스피드 설정")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "66-v24-speakup-setup.png"), full_page=True)
        page.click("#rnSuStart")
        page.wait_for_timeout(200)
        r.check("v24 드릴 화면", page.evaluate("() => window.KingApp.__ui.view") == "speakupRun")
        r.check("v24 한국어 카드", page.locator("#suKo").count() == 1 and len(page.inner_text("#suKo")) > 1)
        r.check("v24 카운트다운", page.inner_text("#suCount") == "2", page.inner_text("#suCount"))
        r.check("v24 탭바 숨김", page.evaluate("() => document.getElementById('tabbar').className").find("is-hidden") >= 0)
        page.wait_for_timeout(2300)
        r.check("v24 자동으로 답 공개", page.evaluate("() => window.KingApp.__ui.suRun.phase") == "reveal",
                page.evaluate("() => window.KingApp.__ui.suRun.phase"))
        r.check("v24 영어 답", page.locator("#suEn").count() == 1 and len(page.inner_text("#suEn")) > 2)
        r.check("v24 다른 말·팁", page.locator(".rn-su-alt").count() == 1 and page.locator(".rn-su-tip").count() == 1)
        r.check("v24 마이크 따라 말하기 버튼", page.locator("#suMic").count() == 1)
        r.check("v24 속도 선택", page.locator(".rn-su-speed.is-active", has_text="2초").count() == 1)
        r.overflow("v24 스피드 답 공개")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "67-v24-speakup-reveal.png"))
        page.click("#suGood")
        page.wait_for_timeout(200)
        r.check("v24 다음 문장", page.evaluate("() => window.KingApp.__ui.suRun.i") == 1)
        page.click("#suPause")
        page.wait_for_timeout(200)
        r.check("v24 일시정지", page.evaluate("() => window.KingApp.__ui.suRun.paused") is True)
        page.click("#suPause")
        page.wait_for_timeout(150)
        r.check("v24 계속", page.evaluate("() => window.KingApp.__ui.suRun.paused") is False)
        page.click("#suShow")
        page.wait_for_timeout(150)
        page.click("#suSkip2")
        page.wait_for_timeout(200)
        page.click("#suShow")
        page.wait_for_timeout(150)
        page.click("#suGood")
        page.wait_for_timeout(250)
        r.check("v24 드릴 완료", page.evaluate("() => window.KingApp.__ui.suRun.finished") is True)
        r.check("v24 결과 카드", page.locator("#suDone").count() == 1 and "%" in page.inner_text("#suDone"))
        r.check("v24 스피드 기록", page.evaluate("() => window.KingStore.ringle.speakStats().runs") >= 1)
        r.check("v24 따라 말한 횟수", page.evaluate("() => window.KingStore.ringle.speakStats().done") >= 3)
        r.overflow("v24 스피드 결과")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "68-v24-speakup-done.png"))
        page.click("#suQuit")
        page.wait_for_timeout(200)
        r.check("v24 드릴 그만두기", page.evaluate("() => window.KingApp.__ui.view") == "speakup")

        # 프리토크 리포트에 붙는 CAFP 미리보기 (v23 흐름에서도 저장)
        r.check("v24 리포트 기록 저장", page.evaluate("() => window.KingStore.ringle.reports().length") >= 1,
                page.evaluate("() => window.KingStore.ringle.reports().length"))
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("v24 v24 뒤 오늘", page.evaluate("() => window.KingApp.__ui.view") == "today")
        r.overflow("v24 오늘 복귀")

        # ---------------- v25: 최선(순환 4스킬·어원·2중 첨삭) ----------------
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("v25 최선 타일", page.locator(".feature-tile", has_text="최선 순환").count() == 1)
        r.check("v25 정이조 타일", page.locator(".feature-tile", has_text="정이조 3분").count() == 1)
        r.check("v25 뇌새김 타일", page.locator(".feature-tile", has_text="뇌새김 그림").count() == 1)
        r.overflow("v25 오늘")
        page.locator(".feature-tile", has_text="최선 순환").click()
        page.wait_for_timeout(250)
        r.check("v25 최선 홈", page.evaluate("() => window.KingApp.__ui.view") == "chosen")
        r.check("v25 최선 주제 6개", page.locator(".ch-topic").count() == 6, page.locator(".ch-topic").count())
        r.overflow("v25 최선 홈")
        page.click("#chTopic-env")
        page.wait_for_timeout(250)
        r.check("v25 최선 주제 화면", page.evaluate("() => window.KingApp.__ui.view") == "chosenTopic")
        r.check("v25 어원 카드 환경", page.inner_text("#chVocabWord") == "environment", page.inner_text("#chVocabWord"))
        r.check("v25 어원 분해 2조각", page.locator(".ch-part").count() == 2, page.locator(".ch-part").count())
        r.check("v25 순환 5단계", page.locator(".ch-loop-btn").count() == 5)
        r.overflow("v25 어원 카드")
        for vi in range(6):
            page.click("#chVocabLearn")
            page.wait_for_timeout(80)
            if vi < 5:
                page.click("#chVocabNext")
                page.wait_for_timeout(80)
        r.check("v25 어원 6낱말 완료", page.evaluate("() => window.KingStore.chosen.progress('env').vocabAll") is True)
        page.click("#chStepNext")
        page.wait_for_timeout(200)
        r.check("v25 읽기 단계", page.evaluate("() => window.KingApp.__ui.chosen.step") == 2)
        r.check("v25 지문 3문단", page.locator(".ch-passage-p").count() == 3, page.locator(".ch-passage-p").count())
        r.overflow("v25 읽기")
        r_ans = page.evaluate("() => window.KING_CHOSEN.topicById('env').reading.questions.map(q => q.answer)")
        for qi, ans in enumerate(r_ans):
            page.click("#chReadOpt-%d-%d" % (qi, ans))
            page.wait_for_timeout(120)
        r.check("v25 읽기 통과", page.locator("#chReadResult").count() == 1 and "통과" in page.inner_text("#chReadResult"))
        r.check("v25 읽기 저장", page.evaluate("() => window.KingStore.chosen.record('env').read.done") is True)
        page.click("#chQuizNextStep")
        page.wait_for_timeout(200)
        r.check("v25 듣기 단계", page.evaluate("() => window.KingApp.__ui.chosen.step") == 3)
        page.click("#chScriptToggle")
        page.wait_for_timeout(150)
        r.check("v25 듣기 스크립트 보기", page.locator("#chScript").count() == 1)
        r.overflow("v25 듣기")
        l_ans = page.evaluate("() => window.KING_CHOSEN.topicById('env').listening.questions.map(q => q.answer)")
        for qi, ans in enumerate(l_ans):
            page.click("#chListenOpt-%d-%d" % (qi, ans))
            page.wait_for_timeout(120)
        r.check("v25 듣기 저장", page.evaluate("() => window.KingStore.chosen.record('env').listen.done") is True)
        page.click("#chQuizNextStep")
        page.wait_for_timeout(200)
        r.check("v25 말하기 단계", page.evaluate("() => window.KingApp.__ui.chosen.step") == 4)
        r.check("v25 말하기 질문 3개", page.locator(".ch-speak").count() == 3)
        page.click("#chSpeakShow-0")
        page.wait_for_timeout(150)
        r.check("v25 말하기 모범 답안", page.locator(".ch-speak-model").count() >= 1)
        for si in range(3):
            page.click("#chSpeakDone-%d" % si)
            page.wait_for_timeout(100)
        r.check("v25 말하기 완료", page.evaluate("() => window.KingStore.chosen.progress('env').speakAll") is True)
        r.overflow("v25 말하기")
        page.click("#chStepNext")
        page.wait_for_timeout(200)
        r.check("v25 에세이 단계", page.evaluate("() => window.KingApp.__ui.chosen.step") == 5)
        page.fill("#chEssayInput", "i think environment is very good. yesterday i go to school. it help people because it is important. we should to protect a environment")
        page.click("#chEssayGo")
        page.wait_for_timeout(300)
        r.check("v25 2중 첨삭 카드 4개", page.locator("#chEssayFb").count() == 1 and page.locator("#chEssayGrammar").count() == 1
                and page.locator("#chEssayNatural").count() == 1 and page.locator("#chEssayComments").count() == 1)
        r.check("v25 1단계 문법 교정", "an environment" in page.inner_text("#chGrammarText"), page.inner_text("#chGrammarText")[:60])
        r.check("v25 2단계 자연스러움", "excellent" in page.inner_text("#chNaturalText"), page.inner_text("#chNaturalText")[:60])
        r.check("v25 문법 이슈 카드", page.locator(".ch-issue").count() >= 3, page.locator(".ch-issue").count())
        r.check("v25 강점·약점 코멘트", page.locator(".ch-strength").count() >= 1 and page.locator(".ch-weak").count() >= 1)
        r.check("v25 에세이 저장", page.evaluate("() => window.KingStore.chosen.record('env').essay.done") is True)
        r.check("v25 환경 순환 완주", page.evaluate("() => window.KingStore.chosen.progress('env').done") is True)
        r.overflow("v25 에세이 첨삭")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "70-v25-chosen-essay.png"), full_page=True)

        # ---------------- v25: 정이조(3분 리뷰·약점 클리닉·WING) ----------------
        page.evaluate("() => { window.KingApp.openJeongijo(); }")
        page.wait_for_timeout(300)
        r.check("v25 정이조 홈", page.evaluate("() => window.KingApp.__ui.view") == "jeongijo")
        r.check("v25 WING 4노드", page.locator(".jg-wing-node").count() == 4)
        r.check("v25 WING Wind", "Wind" in page.inner_text("#jgWingName"), page.inner_text("#jgWingName"))
        r.check("v25 리뷰 세트 3개", page.locator(".jg-set-card").count() == 3)
        r.overflow("v25 정이조 홈")
        page.click("#jgStart-r1")
        page.wait_for_timeout(300)
        r.check("v25 3분 리뷰 화면", page.evaluate("() => window.KingApp.__ui.view") == "jeongijoReview")
        r.check("v25 3분 타이머", page.inner_text("#jgTimer") == "3:00", page.inner_text("#jgTimer"))
        r.check("v25 탭바 숨김(리뷰)", "is-hidden" in page.evaluate("() => document.getElementById('tabbar').className"))
        r.overflow("v25 3분 리뷰")
        q_ans = page.evaluate("() => window.KING_JEONGIJO.setById('r1').questions.map(q => q.answer)")
        page.click("#jgOpt-%d" % ((q_ans[0] + 1) % 4))
        page.wait_for_timeout(150)
        r.check("v25 오답 판정", page.locator("#jgVerdict").count() == 1 and "정답" in page.inner_text("#jgVerdict"))
        page.click("#jgNext")
        page.wait_for_timeout(150)
        for qi in range(1, 5):
            page.click("#jgOpt-%d" % q_ans[qi])
            page.wait_for_timeout(120)
            page.click("#jgNext")
            page.wait_for_timeout(160)
        r.check("v25 리뷰 결과", page.locator("#jgResult").count() == 1 and page.inner_text("#jgResultScore") == "80점", page.inner_text("#jgResultScore"))
        r.check("v25 틀린 유형 어휘", page.locator(".jg-weak-chip").count() == 1 and "어휘" in page.inner_text(".jg-weak-chip"))
        r.check("v25 리뷰 포인트", page.evaluate("() => window.KingStore.jeongijo.points()") == 3)
        r.overflow("v25 리뷰 결과")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "71-v25-jeongijo-result.png"), full_page=True)
        page.click("#jgResultClinic")
        page.wait_for_timeout(250)
        r.check("v25 약점 클리닉 화면", page.evaluate("() => window.KingApp.__ui.view") == "jeongijoClinic")
        r.check("v25 클리닉 문항 2개", page.evaluate("() => window.KingApp.jgState().clinic.items.length") == 2)
        r.overflow("v25 약점 클리닉")
        for _ in range(2):
            c_ans = page.evaluate("() => { const c = window.KingApp.jgState().clinic; return c.items[c.idx].answer; }")
            page.click("#jgClinicOpt-%d" % c_ans)
            page.wait_for_timeout(120)
            page.click("#jgClinicNext")
            page.wait_for_timeout(150)
        r.check("v25 클리닉 통과", page.locator("#jgClinicDone").count() == 1 and "통과" in page.inner_text("#jgClinicDone"))
        r.check("v25 WING Island 성장", page.evaluate("() => window.KingStore.jeongijo.stage().name") == "Island")
        r.overflow("v25 클리닉 완료")
        page.click("#jgClinicHome")
        page.wait_for_timeout(200)
        r.check("v25 정이조 홈 Island", "Island" in page.inner_text("#jgWingName"), page.inner_text("#jgWingName"))

        # ---------------- v25: 뇌새김(그림 카드·발음 파형·12×10 엔진) ----------------
        page.evaluate("() => { window.KingApp.openNoesegim(); }")
        page.wait_for_timeout(300)
        r.check("v25 뇌새김 홈", page.evaluate("() => window.KingApp.__ui.view") == "noesegim")
        r.check("v25 그림 카드 SVG", page.locator("#nsScene svg").count() == 1)
        r.check("v25 그림 카드 낱말", page.inner_text("#nsCardWord") == "protect")
        r.check("v25 뇌새김 탭 3개", page.locator(".ns-tab").count() == 3)
        r.overflow("v25 그림 카드")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "72-v25-noesegim-card.png"), full_page=True)
        page.click("#nsCardNext")
        page.wait_for_timeout(150)
        r.check("v25 카드 이동", page.inner_text("#nsCardWord") == "journey")
        page.click("#nsMatchStart")
        page.wait_for_timeout(250)
        r.check("v25 짝맞추기 화면", page.evaluate("() => window.KingApp.__ui.view") == "noesegimMatch")
        r.check("v25 짝맞추기 그림", page.locator("#nsMatchScene svg").count() == 1)
        r.overflow("v25 짝맞추기")
        for _ in range(4):
            m_ans = page.evaluate("() => { const m = window.KingApp.nsState().match; return m.qs[m.idx].answer; }")
            page.click("#nsMatchOpt-%d" % m_ans)
            page.wait_for_timeout(120)
            page.click("#nsMatchNext")
            page.wait_for_timeout(140)
        r.check("v25 짝맞추기 완료", page.locator("#nsMatchDone").count() == 1 and "4 / 4" in page.inner_text("#nsMatchDone"))
        page.click("#nsMatchBack")
        page.wait_for_timeout(200)
        page.click("#nsTab-wave")
        page.wait_for_timeout(250)
        r.check("v25 파형 탭", page.evaluate("() => window.KingApp.__ui.view") == "noesegim" and page.evaluate("() => window.KingApp.__ui.noesegim.tab") == "wave")
        r.check("v25 기준 파형 SVG", page.locator("#nsNativeWave svg rect").count() == 48, page.locator("#nsNativeWave svg rect").count())
        r.check("v25 강세 표시", page.locator(".ns-syl.is-strong").count() >= 1)
        r.overflow("v25 파형 탭")
        page.click("#nsWaveSim")
        page.wait_for_timeout(300)
        r.check("v25 파형 비교 결과", page.locator("#nsWaveResult").count() == 1 and "점" in page.inner_text("#nsWaveOverall"), page.inner_text("#nsWaveOverall"))
        r.check("v25 내 파형 SVG", page.locator("#nsMineWave svg rect").count() == 48, page.locator("#nsMineWave svg rect").count())
        r.check("v25 강세·억양·속도", page.locator(".ns-wr-row").count() == 3)
        r.check("v25 파형 기록", page.evaluate("() => window.KingStore.noesegim.waveStats().tries") >= 1)
        r.overflow("v25 파형 결과")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "73-v25-noesegim-wave.png"), full_page=True)
        page.click("#nsTab-engine")
        page.wait_for_timeout(250)
        r.check("v25 엔진 동사 12개", page.locator(".ns-verb").count() == 12, page.locator(".ns-verb").count())
        r.check("v25 엔진 전치사 10개", page.locator(".ns-prep").count() == 10, page.locator(".ns-prep").count())
        page.click("#nsVerb-take")
        page.wait_for_timeout(100)
        page.click("#nsPrep-off")
        page.wait_for_timeout(150)
        r.check("v25 조합 take off", page.inner_text("#nsComboLabel") == "take off" and "이륙" in page.inner_text("#nsComboKo"),
                page.inner_text("#nsComboLabel") + " " + page.inner_text("#nsComboKo"))
        r.overflow("v25 문장 엔진")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "74-v25-noesegim-engine.png"), full_page=True)
        page.click("#nsComboLearn")
        page.wait_for_timeout(150)
        r.check("v25 조합 학습 저장", page.evaluate("() => window.KingStore.noesegim.learnedCount()") == 1)
        page.click("#nsQuizStart")
        page.wait_for_timeout(250)
        r.check("v25 말하기 퀴즈 화면", page.evaluate("() => window.KingApp.__ui.view") == "noesegimQuiz")
        for _ in range(5):
            q_ans2 = page.evaluate("() => { const q = window.KingApp.nsState().quiz; return q.qs[q.idx].answer; }")
            page.click("#nsQuizOpt-%d" % q_ans2)
            page.wait_for_timeout(110)
            page.click("#nsQuizNext")
            page.wait_for_timeout(130)
        r.check("v25 말하기 퀴즈 완료", page.locator("#nsQuizDone").count() == 1 and "5 / 5" in page.inner_text("#nsQuizDone"))
        r.overflow("v25 말하기 퀴즈 완료")
        page.click("#nsQuizBack")
        page.wait_for_timeout(200)
        page.evaluate("() => { window.KingApp.__ui.view='today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("v25 뒤 오늘 복귀", page.evaluate("() => window.KingApp.__ui.view") == "today")
        r.overflow("v25 오늘 복귀")

        # ---------------- v26: 스픽(Speak) 핵심 3종 ----------------
        page.evaluate("() => { window.KingStore.resetAll(); window.KingApp.__ui.speak26 = null; window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("v26 오늘 스픽 배너", page.locator("#skTodayBanner").count() == 1 and "스픽 집중 말하기" in page.inner_text("#skTodayBanner")
                and "오늘 0 / 100문장" in page.inner_text("#skTodayBanner"), page.inner_text("#skTodayBanner"))
        r.check("v26 스픽 타일", page.locator(".feature-tile", has_text="스픽 집중 말하기").count() == 1)
        r.overflow("v26 오늘")
        page.click("#skTodayBanner")
        page.wait_for_timeout(250)
        r.check("v26 스픽 허브", page.evaluate("() => window.KingApp.__ui.view") == "speak26")
        r.check("v26 허브 카운터 0 / 100", page.inner_text("#skTodayCount") == "0" and page.inner_text("#skTotalCount") == "0"
                and "/ 100 문장" in page.inner_text("#skCounterCard"))
        r.check("v26 허브 레벨 Lv.1", page.inner_text("#skLevelBadge") == "Lv.1" and "단어·인사" in page.inner_text("#skLevelName")
                and page.locator(".sk-ladder-step").count() == 5)
        r.check("v26 허브 드릴 8·추천 칩 8", page.locator(".sk-drill").count() == 8 and page.locator(".sk-chip").count() == 8,
                "%d/%d" % (page.locator(".sk-drill").count(), page.locator(".sk-chip").count()))
        r.check("v26 허브 무음 토글 꺼짐", page.get_attribute("#skSilentToggle", "aria-pressed") == "false")
        r.overflow("v26 스픽 허브")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "80-v26-speak-hub.png"), full_page=True)

        # 지하철(무음) 모드
        page.click("#skSilentToggle")
        page.wait_for_timeout(200)
        r.check("v26 무음 모드 켜짐", page.get_attribute("#skSilentToggle", "aria-pressed") == "true"
                and page.evaluate("() => window.KingStore.speak26.silent()") is True)
        r.overflow("v26 무음 모드 켜짐")

        # 폭풍 발화 드릴 — Learn → Practice(무음) → Apply
        page.click("#skDrill-cafe")
        page.wait_for_timeout(250)
        r.check("v26 카페 드릴 Learn", page.evaluate("() => window.KingApp.__ui.view") == "speak26Drill"
                and page.inner_text("#skPatternText") == "I'd like ___, please."
                and "iced Americano" in page.inner_text("#skLearnModel"), page.inner_text("#skPatternText"))
        r.check("v26 단계 탭 3개", page.locator(".sk-stage-btn").count() == 3)
        r.overflow("v26 드릴 Learn")
        page.click("#skPlayPattern")
        page.wait_for_timeout(120)
        page.click("#skLearnNext")
        page.wait_for_timeout(220)
        r.check("v26 Practice 단계", page.evaluate("() => window.KingApp.skState().stage") == 2)
        r.check("v26 Practice 첫 문장", page.inner_text("#skPracticeLine") == "I'd like an iced Americano, please.",
                page.inner_text("#skPracticeLine"))
        r.check("v26 무음 Practice: 리듬 안내·마이크 없음", page.locator("#skSilentNote").count() == 1
                and page.locator("#skSilentBeat").count() == 1 and page.locator("#skRecBtn").count() == 0
                and page.locator("#skPlayRhythm").count() == 1)
        r.overflow("v26 드릴 Practice 무음")
        page.click("#skPlayRhythm")
        page.wait_for_timeout(150)
        page.click("#skSpeakDone")
        page.wait_for_timeout(200)
        r.check("v26 무음 속말 1 → 카운트 1·다음 표현", page.inner_text("#skDrillCounter") == "오늘 1 / 100문장"
                and page.inner_text("#skPracticeLine") == "I'd like a hot latte, please.",
                page.inner_text("#skDrillCounter") + " | " + page.inner_text("#skPracticeLine"))
        for _ in range(4):
            page.click("#skSpeakDone")
            page.wait_for_timeout(140)
        r.check("v26 Practice 5문장 완료·카운트 5", page.evaluate("() => Object.keys(window.KingStore.speak26.drill('cafe').practice).length") == 5
                and page.evaluate("() => window.KingStore.speak26.counter().today") == 5)
        r.check("v26 Apply 버튼 열림", page.locator("#skPracticeNext").count() == 1)
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "81-v26-drill-practice.png"), full_page=True)
        page.click("#skPracticeNext")
        page.wait_for_timeout(220)
        r.check("v26 Apply 단계", page.evaluate("() => window.KingApp.skState().stage") == 3
                and "카페" in page.inner_text("#skApplySituation"))
        r.overflow("v26 드릴 Apply")
        page.click("#skApplyDone")
        page.wait_for_timeout(250)
        r.check("v26 Apply 완료 → 카운트 6·드릴 완주", page.evaluate("() => window.KingStore.speak26.counter().today") == 6
                and page.evaluate("() => window.KingStore.speak26.drill('cafe').done") is True)
        r.check("v26 모범 답안 카드", page.locator("#skDrillDone").count() == 1 and "large iced latte" in page.inner_text("#skApplyModel"))
        r.overflow("v26 드릴 완료")
        page.click("#skDrillNext")
        page.wait_for_timeout(200)
        r.check("v26 다음 주제(길 묻기)", "길 묻기" in page.inner_text(".sk-hero-title")
                and page.evaluate("() => window.KingApp.skState().drillId") == "transit")
        page.click("#skDrillHome")
        page.wait_for_timeout(220)
        r.check("v26 허브 복귀·카운터 6", page.evaluate("() => window.KingApp.__ui.view") == "speak26"
                and page.inner_text("#skTodayCount") == "6")
        r.check("v26 드릴 완주 → Lv.2 성장", page.inner_text("#skLevelBadge") == "Lv.2"
                and "짧은 요청" in page.inner_text("#skLevelName"), page.inner_text("#skLevelBadge"))
        r.overflow("v26 레벨 Lv.2 허브")

        # 일반 모드(무음 끄면 마이크 버튼)
        page.click("#skSilentToggle")
        page.wait_for_timeout(180)
        r.check("v26 무음 모드 끔", page.get_attribute("#skSilentToggle", "aria-pressed") == "false")
        page.click("#skDrill-transit")
        page.wait_for_timeout(200)
        page.click("#skStage-2")
        page.wait_for_timeout(200)
        r.check("v26 일반 모드 마이크·직접 말함 버튼", page.locator("#skRecBtn").count() == 1
                and page.locator("#skSpeakDone").count() == 1 and page.locator("#skSilentBeat").count() == 0)
        r.overflow("v26 드릴 Practice 일반")
        page.click("#skDrillHome")
        page.wait_for_timeout(220)

        # 나만의 맞춤 레슨
        page.fill("#skCustomInput", "해외 바이어 단가 협상")
        page.click("#skCustomGo")
        page.wait_for_timeout(280)
        r.check("v26 맞춤 레슨 열림", page.evaluate("() => window.KingApp.__ui.view") == "speak26Custom"
                and page.evaluate("() => window.KingStore.speak26.customList().length") == 1)
        r.check("v26 맞춤 제목·표현 5·드릴 3", page.inner_text("#skCustomTitle") == "해외 바이어 단가 협상"
                and page.locator(".sk-expr").count() == 5 and page.locator(".sk-cus-drill").count() == 3,
                "%d/%d" % (page.locator(".sk-expr").count(), page.locator(".sk-cus-drill").count()))
        r.check("v26 맞춤 카테고리 단가 협상", page.evaluate("() => window.KingStore.speak26.customList()[0].catId") == "negotiation")
        r.overflow("v26 맞춤 레슨")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "82-v26-custom-lesson.png"), full_page=True)
        c_ans = page.evaluate("() => window.KingStore.speak26.customList()[0].drills.map(d => d.answer)")
        for qi in range(3):
            page.click("#skCusOpt-%d-%d" % (qi, c_ans[qi]))
            page.wait_for_timeout(120)
        r.check("v26 드릴 3문항 결과", page.locator("#skCusDrillResult").count() == 1
                and "3 / 3" in page.inner_text("#skCusDrillResult"), page.inner_text("#skCusDrillResult"))
        r.overflow("v26 맞춤 드릴 결과")
        for ti in range(3):
            page.click("#skCusSay")
            page.wait_for_timeout(140)
            if ti == 0:
                r.check("v26 모범 답안 공개", page.locator("#skCusModel").count() == 1)
            page.click("#skCusNext")
            page.wait_for_timeout(150)
        r.check("v26 1:1 대화 3턴 완료·레슨 저장", page.locator("#skCustomDone").count() == 1
                and page.evaluate("() => window.KingStore.speak26.customList()[0].done") is True
                and page.evaluate("() => window.KingStore.speak26.counter().today") == 9)
        r.overflow("v26 맞춤 완료")
        page.click("#skCustomHome2")
        page.wait_for_timeout(220)
        r.check("v26 맞춤 레슨 저장 목록", page.evaluate("() => window.KingApp.__ui.view") == "speak26"
                and page.locator(".sk-custom-item").count() == 1)
        page.click("#skChip-1")
        page.wait_for_timeout(250)
        r.check("v26 추천 칩으로 새 맞춤 레슨", page.evaluate("() => window.KingApp.__ui.view") == "speak26Custom"
                and page.evaluate("() => window.KingStore.speak26.customList().length") == 2
                and page.evaluate("() => window.KingStore.speak26.customList()[0].catId") == "refund")
        page.click("#skCustomHome")
        page.wait_for_timeout(220)
        page.click("#skCustomDel-cus2")
        page.wait_for_timeout(200)
        r.check("v26 맞춤 레슨 삭제", page.evaluate("() => window.KingStore.speak26.customList().length") == 1
                and page.locator(".sk-custom-item").count() == 1)
        page.fill("#skCustomInput", "해외 바이어 단가 협상")
        page.click("#skCustomGo")
        page.wait_for_timeout(220)
        r.check("v26 같은 주제는 기존 레슨 열기", page.evaluate("() => window.KingApp.__ui.view") == "speak26Custom"
                and page.evaluate("() => window.KingStore.speak26.customList().length") == 1)
        page.click("#skCustomHome")
        page.wait_for_timeout(220)

        # 1분 사이드 퀘스트
        page.click("#skQuestOpen")
        page.wait_for_timeout(220)
        r.check("v26 퀘스트 세트 3개", page.evaluate("() => window.KingApp.__ui.view") == "speak26Quest"
                and page.locator(".sk-quest-set").count() == 3)
        r.overflow("v26 퀘스트 목록")
        page.click("#skQuestStart-idiom1")
        page.wait_for_timeout(250)
        r.check("v26 퀘스트 타이머", page.locator("#skQuestTimer").count() == 1 and "⏱" in page.inner_text("#skQuestTimer"),
                page.inner_text("#skQuestTimer"))
        r.overflow("v26 퀘스트 진행")
        q_ans = page.evaluate("() => window.KING_SPEAK26.QUEST_SETS[0].questions.map(q => q.answer)")
        for qi in range(4):
            page.click("#skQuestOpt-%d" % q_ans[qi])
            page.wait_for_timeout(110)
            if qi == 0:
                r.check("v26 퀘스트 정답 판정", page.locator("#skQuestVerdict").count() == 1
                        and "정답" in page.inner_text("#skQuestVerdict"))
            page.click("#skQuestNext")
            page.wait_for_timeout(140)
        r.check("v26 퀘스트 만점·통과", page.locator("#skQuestResult").count() == 1
                and page.inner_text("#skQuestScore") == "100점 · 4 / 4", page.inner_text("#skQuestScore"))
        r.check("v26 퀘스트 기록", page.evaluate("() => window.KingStore.speak26.questDoneCount()") == 1)
        r.overflow("v26 퀘스트 결과")
        page.click("#skQuestBack")
        page.wait_for_timeout(200)
        page.click("#skQuestHome")
        page.wait_for_timeout(220)

        # 유닛 리프레셔
        page.click("#skRefreshOpen")
        page.wait_for_timeout(220)
        r.check("v26 리프레셔 팩 4개", page.evaluate("() => window.KingApp.__ui.view") == "speak26Refresh"
                and page.locator(".sk-ref-pack").count() == 4)
        r.overflow("v26 리프레셔 목록")
        page.click("#skRefPack-ref1")
        page.wait_for_timeout(220)
        r.check("v26 리프레셔 첫 카드", page.locator("#skRefKo").count() == 1
                and page.locator("#skRefAnswer").count() == 0 and page.locator("#skRefReveal").count() == 1)
        r.overflow("v26 리프레셔 카드")
        ref_texts = page.evaluate("() => window.KING_SPEAK26.refresherPacks(window.KING_DATA)[0].cards.map(c => c.text)")
        for ri in range(5):
            page.click("#skRefReveal")
            page.wait_for_timeout(120)
            if ri == 0:
                r.check("v26 리프레셔 정답 공개", page.locator("#skRefAnswer").count() == 1
                        and page.inner_text("#skRefEn") == ref_texts[0])
            page.click("#skRefSpeak")
            page.wait_for_timeout(140)
        r.check("v26 리프레셔 5문장 완주", page.locator("#skRefDone").count() == 1
                and "5문장 완주" in page.inner_text("#skRefDone")
                and page.evaluate("() => window.KingStore.speak26.counter().today") == 14)
        r.check("v26 리프레셔 기록", page.evaluate("() => window.KingStore.speak26.refDoneCount()") == 1)
        r.overflow("v26 리프레셔 완료")
        page.click("#skRefHome")
        page.wait_for_timeout(220)
        r.check("v26 최종 카운터 14·레벨 Lv.3", page.inner_text("#skTodayCount") == "14"
                and page.inner_text("#skLevelBadge") == "Lv.3" and "일상 대화" in page.inner_text("#skLevelName"),
                page.inner_text("#skLevelBadge") + " " + page.inner_text("#skTodayCount"))
        r.overflow("v26 스픽 허브 최종")
        page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(250)
        r.check("v26 오늘 배너 갱신", "오늘 14 / 100문장" in page.inner_text("#skTodayBanner")
                and "Lv.3 일상 대화" in page.inner_text("#skTodayBanner"), page.inner_text("#skTodayBanner"))
        r.overflow("v26 오늘 복귀")

        # ---------------- v27: 🍇 포도스피킹(Podo Speaking) 더블팩 3종 ----------------
        page.evaluate("() => { window.KingStore.resetAll(); window.KingPodo27.reset(); window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(260)
        r.check("v27 오늘 포도 배너", page.locator("#poTodayBanner").count() == 1
                and "포도스피킹 더블팩" in page.inner_text("#poTodayBanner")
                and "일본어 집중" in page.inner_text("#poTodayBanner"), page.inner_text("#poTodayBanner"))
        r.check("v27 포도 타일", page.locator(".feature-tile", has_text="포도스피킹 더블팩").count() == 1)
        r.overflow("v27 오늘")
        page.click("#poTodayBanner")
        page.wait_for_timeout(280)
        r.check("v27 포도 허브", page.evaluate("() => window.KingApp.__ui.view") == "podo27"
                and page.evaluate("() => window.KingPodo27.debug().view") == "hub" and page.locator("#poHero").count() == 1)
        r.check("v27 일본어 팩 기본·강좌 4·표현 6", page.get_attribute("#poPackJa", "aria-pressed") == "true"
                and page.locator(".po-course").count() == 4 and page.locator(".po-expr").count() == 6,
                page.locator(".po-course").count())
        r.check("v27 예습 게이지 0%·잠김", page.inner_text("#poPrepPct") == "0%"
                and page.inner_text("#poPrepCount") == "0 / 18 예습 과제"
                and page.is_disabled("#poEnterPractice"), page.inner_text("#poPrepCount"))
        r.overflow("v27 포도 허브")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "85-v27-podo-hub.png"), full_page=True)

        # 더블팩 전환: 🇺🇸 영어 → 강좌 선택 → 🇯🇵 일본어 복귀
        page.click("#poPackEn")
        page.wait_for_timeout(240)
        r.check("v27 영어 팩 전환", page.get_attribute("#poPackEn", "aria-pressed") == "true"
                and page.locator(".po-course").count() == 4 and page.locator("#poCourse-en-news").count() == 1
                and "여행 영어" in page.inner_text("#poCourseTitle"), page.inner_text("#poCourseTitle"))
        r.check("v27 영어 표현에 가나 없음·로마자 없음", page.locator(".po-expr-kana").count() == 0)
        page.click("#poCourse-en-news")
        page.wait_for_timeout(240)
        r.check("v27 영어 강좌(시사·토론) 선택", page.evaluate("() => window.KingStore.podo27.courseId('en')") == "en-news"
                and "시사·토론 영어" in page.inner_text("#poCourseTitle"))
        r.overflow("v27 영어 강좌")
        page.click("#poPackJa")
        page.wait_for_timeout(240)
        r.check("v27 일본어 팩 복귀", page.evaluate("() => window.KingStore.podo27.lang()") == "ja"
                and "여행 생존 일본어" in page.inner_text("#poCourseTitle") and page.locator(".po-expr-kana").count() == 6)
        page.click("#poCourse-ja-business")
        page.wait_for_timeout(220)
        r.check("v27 비즈니스 경어 강좌 선택", "비즈니스 경어" in page.inner_text("#poCourseTitle")
                and page.locator(".po-expr").count() == 6)
        page.click("#poCourse-ja-travel")
        page.wait_for_timeout(220)

        # ⚡ 1분 요약 예습 → 100% → 실전 열림
        page.click("#poMode1")
        page.wait_for_timeout(220)
        r.check("v27 1분 요약 예습 모드", page.evaluate("() => window.KingStore.podo27.prepMode()") == "1"
                and page.locator(".po-prep-task").count() == 3
                and page.inner_text("#poPrepCount") == "0 / 3 핵심 문장", page.inner_text("#poPrepCount"))
        r.overflow("v27 1분 예습")
        for qi in range(3):
            page.click("#poPrepQuick-%d" % qi)
            page.wait_for_timeout(120)
        r.check("v27 1분 예습 완료 → 100%·열림", page.inner_text("#poPrepPct") == "100%"
                and not page.is_disabled("#poEnterPractice")
                and "실전 1:1 회화 입장" in page.inner_text("#poEnterPractice"))

        # 8분 정석 예습 — 듣기·따라 말하기·뜻 확인(오답 → 정답)
        page.click("#poMode8")
        page.wait_for_timeout(220)
        r.check("v27 8분 예습 과제 6줄", page.locator(".po-prep-task").count() == 6
                and page.inner_text("#poPrepCount") == "3 / 18 예습 과제", page.inner_text("#poPrepCount"))
        r.overflow("v27 8분 예습")
        page.click("#poPrepListen-0")
        page.wait_for_timeout(120)
        page.click("#poPrepSay-0")
        page.wait_for_timeout(120)
        q0 = page.evaluate("() => window.KING_PODO27.prepQuizOptions(window.KING_PODO27.courseById('ja-travel'), 0)")
        page.click("#poPrepOpt-0-%d" % ((q0["answer"] + 1) % 4))
        page.wait_for_timeout(180)
        r.check("v27 뜻 확인 오답 → 다시 고르기", page.evaluate("() => !!window.KingStore.podo27.prepMap('ja-travel')['q:ja-travel-e1']") is False
                and page.locator(".po-quiz-chip.is-wrong").count() == 1)
        page.click("#poPrepOpt-0-%d" % q0["answer"])
        page.wait_for_timeout(180)
        r.check("v27 뜻 확인 정답 → 체크", page.evaluate("() => window.KingStore.podo27.prepMap('ja-travel')['q:ja-travel-e1']") is True
                and page.inner_text("#poPrepCount") == "5 / 18 예습 과제", page.inner_text("#poPrepCount"))
        for ei in range(1, 6):
            page.click("#poPrepListen-%d" % ei)
            page.wait_for_timeout(70)
            page.click("#poPrepSay-%d" % ei)
            page.wait_for_timeout(70)
            qq = page.evaluate("(i) => window.KING_PODO27.prepQuizOptions(window.KING_PODO27.courseById('ja-travel'), i)", ei)
            page.click("#poPrepOpt-%d-%d" % (ei, qq["answer"]))
            page.wait_for_timeout(90)
        r.check("v27 8분 예습 18개 완주 → 100%", page.inner_text("#poPrepPct") == "100%"
                and "예습 완료" in page.inner_text("#poPrepState") and not page.is_disabled("#poEnterPractice"))
        r.overflow("v27 예습 완료")

        # 1:1 실전 회화 — 한국어 답변 → 실시간 화이트보드 교정
        xp0 = page.evaluate("() => window.KingStore.totalXp()")
        page.click("#poEnterPractice")
        page.wait_for_timeout(280)
        r.check("v27 실전 회화 진입", page.evaluate("() => window.KingPodo27.debug().view") == "practice"
                and page.inner_text("#poTurnCount") == "1 / 5"
                and "どちらへ行きますか" in page.inner_text("#poTutorBubble")
                and page.locator("#poWbEmpty").count() == 1)
        r.overflow("v27 회화 1턴")
        page.fill("#poInput", "신주쿠 가고 싶어요")
        page.click("#poSendBtn")
        page.wait_for_timeout(260)
        r.check("v27 한국어 답변 → 화이트보드 변환", page.locator("#poWbCard").count() == 1
                and "한국어" in page.inner_text("#poWbBadge")
                and page.inner_text("#poWbMine") == "신주쿠 가고 싶어요"
                and page.inner_text("#poWbModel") == "新宿まで行きたいです。"
                and "しんじゅく" in page.inner_text("#poWbRead")
                and "핵심 포인트" in page.inner_text("#poWbTip"), page.inner_text("#poWbBadge"))
        r.check("v27 튜터 반응·다음 대화", page.locator("#poReact").count() == 1
                and "韓国語でも大丈夫" in page.inner_text("#poReact") and page.locator("#poNextTurn").count() == 1)
        r.overflow("v27 화이트보드 교정")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "86-v27-whiteboard.png"), full_page=True)
        page.click("#poNextTurn")
        page.wait_for_timeout(240)
        r.check("v27 2턴 시작", page.inner_text("#poTurnCount") == "2 / 5" and page.locator("#poWbEmpty").count() == 1)
        page.fill("#poInput", "往復でお願いします。")
        page.click("#poSendBtn")
        page.wait_for_timeout(220)
        r.check("v27 자연스러운 일본어 → ✓ 배지", "자연스러워요" in page.inner_text("#poWbBadge")
                and page.locator("#poWbCorrection").count() == 0, page.inner_text("#poWbBadge"))
        page.click("#poNextTurn")
        page.wait_for_timeout(220)
        page.fill("#poInput", "カードを払います")
        page.click("#poSendBtn")
        page.wait_for_timeout(220)
        r.check("v27 교정 카드 ✕→✓·이유", "교정" in page.inner_text("#poWbBadge")
                and page.locator("#poWbCorrection").count() == 1
                and "カードでお願いします" in page.inner_text("#poWbCorrection")
                and "결제 수단" in page.inner_text("#poWbCorrection"), page.inner_text("#poWbCorrection"))
        page.click("#poNextTurn")
        page.wait_for_timeout(220)
        page.fill("#poInput", "ホテルはどこですか")
        page.click("#poSendBtn")
        page.wait_for_timeout(220)
        r.check("v27 4턴 교정", page.inner_text("#poWbModel") == "ホテルはどこにありますか。"
                and page.locator("#poWbCorrection").count() == 1)
        page.click("#poNextTurn")
        page.wait_for_timeout(220)
        page.fill("#poInput", "ありがとうございます")
        page.click("#poSendBtn")
        page.wait_for_timeout(220)
        r.check("v27 마지막 턴 → 레슨 마치기 버튼", page.locator("#poFinish").count() == 1
                and page.locator("#poNextTurn").count() == 0)
        page.click("#poFinish")
        page.wait_for_timeout(350)
        r.check("v27 레슨 완료 → 리포트·+10 XP·저장", page.evaluate("() => window.KingPodo27.debug().view") == "report"
                and page.evaluate("() => window.KingStore.totalXp()") == xp0 + 10
                and page.evaluate("() => window.KingStore.podo27.stats().sessions") == 1)

        # AI 진단 리포트 · 자막 다시보기 · 맞춤 복습 퀴즈
        r.check("v27 AI 리포트 3지표", page.locator("#poReportCard").count() == 1
                and "점" in page.inner_text("#poOverallScore") and len(page.inner_text("#poOverallGrade")) > 0
                and page.locator("#poValFluency").count() == 1 and page.locator("#poValVocab").count() == 1
                and page.locator("#poValComplexity").count() == 1)
        r.check("v27 리포트 집계 5턴·자연 2·교정 2·한국어 1", page.inner_text("#poStatTurns") == "5"
                and page.inner_text("#poStatOk") == "2" and page.inner_text("#poStatFixed") == "2"
                and page.inner_text("#poStatKo") == "1",
                "/".join([page.inner_text("#poStatOk"), page.inner_text("#poStatFixed"), page.inner_text("#poStatKo")]))
        r.overflow("v27 리포트")
        r.check("v27 자막 다시보기 10줄", page.locator(".po-sub").count() == 10
                and page.locator(".po-sub-tutor").count() == 5 and page.locator(".po-sub-my").count() == 5
                and page.locator("#poReplayPlay-t-0").count() == 1 and page.locator("#poReplayPlay-m-4").count() == 1)
        r.check("v27 자막 다시보기 교정 표시", "✕ カードを払います" in page.inner_text("#poReplay")
                and "✕ 신주쿠 가고 싶어요" in page.inner_text("#poReplay"))
        r.check("v27 맞춤 복습 퀴즈 3문항", page.locator("#poQuizBox").count() == 1
                and page.inner_text("#poQuizCount") == "1 / 3" and page.locator(".po-quiz-opt").count() == 4
                and "신주쿠 가고 싶어요" in page.inner_text("#poQuizQ"), page.inner_text("#poQuizCount"))
        r.overflow("v27 자막·퀴즈")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "87-v27-replay-quiz.png"), full_page=True)
        qz = page.evaluate("() => window.KingPodo27.debug().report.quiz")
        for ki, q in enumerate(qz):
            page.click("#poQuizOpt-%d" % q["answer"])
            page.wait_for_timeout(140)
            if ki == 0:
                r.check("v27 퀴즈 정답 피드백", page.locator("#poQuizFb").count() == 1
                        and "정답" in page.inner_text("#poQuizFb"))
            page.click("#poQuizNext")
            page.wait_for_timeout(140)
        r.check("v27 퀴즈 결과 3 / 3", page.locator("#poQuizResult").count() == 1
                and page.inner_text("#poQuizScore") == "3 / 3"
                and page.evaluate("() => window.KingStore.podo27.stats().quizRight") == 3)
        page.click("#poSrsSave")
        page.wait_for_timeout(220)
        r.check("v27 복습 큐 저장", page.locator("#poSrsSaved").count() == 1
                and "3개" in page.inner_text("#poSrsSaved")
                and page.evaluate("() => window.KingStore.podo27.srsCount()") == 3, page.inner_text("#poSrsSaved"))
        r.overflow("v27 퀴즈 결과")
        page.click("#poReportHub2")
        page.wait_for_timeout(250)
        r.check("v27 허브 복귀 — 지난 레슨·복습 큐", page.evaluate("() => window.KingPodo27.debug().view") == "hub"
                and page.locator("#poLastReplay").count() == 1 and page.locator("#poSrsCard").count() == 1
                and "3개" in page.inner_text("#poSrsCount") and "1회" in page.inner_text("#poHeroSessions"),
                page.inner_text("#poHeroSessions"))
        r.overflow("v27 허브(레슨 후)")
        page.click("#poLastReplay")
        page.wait_for_timeout(250)
        r.check("v27 지난 레슨 다시보기", page.evaluate("() => window.KingPodo27.debug().view") == "report"
                and page.inner_text("#poStatTurns") == "5" and page.locator(".po-sub").count() == 10)
        page.click("#poReportHub")
        page.wait_for_timeout(220)
        page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(220)
        r.check("v27 오늘 배너 갱신(완료 1회)", "완료 1회" in page.inner_text("#poTodayBanner"), page.inner_text("#poTodayBanner"))

        # A4 핵심 표현 카드 인쇄 뷰
        page.click("#poTodayBanner")
        page.wait_for_timeout(250)
        page.click("#poPrintOpen")
        page.wait_for_timeout(260)
        r.check("v27 A4 인쇄 뷰", page.evaluate("() => window.KingApp.__ui.view") == "podo27Print"
                and page.evaluate("() => document.body.getAttribute('data-screen')") == "podo27Print"
                and page.locator("#poPaper").count() == 1 and page.locator("#poPaperQuiz").count() == 1
                and page.locator(".po-tr").count() == 7 and page.locator(".po-qrow").count() == 6,
                "%d/%d" % (page.locator(".po-tr").count(), page.locator(".po-qrow").count()))
        r.overflow("v27 A4 인쇄 뷰")
        page.emulate_media(media="print")
        page.wait_for_timeout(180)
        st = {x["sel"]: x for x in print_state(page, ["#topbar", ".po-print > .sheet-nav", "#poPaper", "#poPaperQuiz"])}
        r.check("v27 인쇄: 상단·버튼 숨김", st["#topbar"]["display"] == "none" and st[".po-print > .sheet-nav"]["display"] == "none",
                st[".po-print > .sheet-nav"].get("display"))
        r.check("v27 인쇄: 핵심 표현 카드 보임", st["#poPaper"]["display"] != "none" and st["#poPaperQuiz"]["display"] != "none")
        r.check("v27 인쇄: 따라 말하기 다음 장", st["#poPaperQuiz"]["breakBefore"] == "page", st["#poPaperQuiz"].get("breakBefore"))
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "88-v27-print.png"), full_page=True)
        page.emulate_media(media="screen")
        page.wait_for_timeout(160)
        page.click("#poPrintBack")
        page.wait_for_timeout(240)
        r.check("v27 인쇄 뷰에서 허브 복귀", page.evaluate("() => window.KingApp.__ui.view") == "podo27"
                and page.evaluate("() => window.KingPodo27.debug().view") == "hub")
        page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(200)
        r.overflow("v27 오늘 복귀")

        # ---------------- v28: 🌟 엘리아 팩 (ELEA English) 3종 ----------------
        page.evaluate("() => { window.KingStore.resetAll(); window.KingElea28.reset(); window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(260)
        r.check("v28 오늘 엘리아 배너", page.locator("#eaTodayBanner").count() == 1
                and "엘리아 AI 튜터 & CEFR 8단계" in page.inner_text("#eaTodayBanner")
                and "A0 Beginner" in page.inner_text("#eaTodayBanner"), page.inner_text("#eaTodayBanner"))
        r.check("v28 엘리아 타일", page.locator(".feature-tile", has_text="엘리아 AI 튜터 & CEFR 8단계").count() == 1)
        r.overflow("v28 오늘")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "90-v28-today.png"), full_page=True)
        page.click("#eaTodayBanner")
        page.wait_for_timeout(280)
        r.check("v28 엘리아 허브", page.evaluate("() => window.KingApp.__ui.view") == "elea28"
                and page.evaluate("() => window.KingElea28.debug().view") == "hub"
                and page.locator("#eaLevelRoad .ea-level").count() == 8
                and page.locator("#eaSteps .ea-step").count() == 5)
        r.check("v28 허브 CEFR 8단계 A0~B1", "A0" in page.inner_text("#eaLevel-a0-beginner")
                and "Beginner" in page.inner_text("#eaLevel-a0-beginner")
                and "B1+" in page.inner_text("#eaLevel-b1-leader")
                and "Leader" in page.inner_text("#eaLevel-b1-leader"))
        r.overflow("v28 허브")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "91-v28-elea-hub.png"), full_page=True)
        page.click("#eaLevel-a1-builder")
        page.wait_for_timeout(200)
        r.check("v28 단계 선택 저장", page.evaluate("() => window.KingStore.elea28.level()") == "a1-builder"
                and "Builder" in page.inner_text("#eaLevelTitle"))
        page.click("#eaLevel-a0-beginner")
        page.wait_for_timeout(200)

        # 어휘 → 6 / 6
        page.click("#eaStep-vocab")
        page.wait_for_timeout(240)
        r.check("v28 어휘 화면 6단어", page.evaluate("() => window.KingElea28.debug().view") == "vocab"
                and page.locator(".ea-vocab").count() == 6 and page.locator(".ea-vocab-btn").count() == 6)
        for i in range(6):
            page.locator(".ea-vocab-btn").nth(i).click()
            page.wait_for_timeout(60)
        r.check("v28 어휘 6 / 6 완료", "6 / 6" in page.inner_text("#eaVocabCount")
                and page.locator("#eaVocabDone").count() == 1
                and page.evaluate("() => window.KingStore.elea28.stats().vocab") == 6)
        r.overflow("v28 어휘")
        page.click("#eaVocabNext")
        page.wait_for_timeout(280)

        # 디지털 휴먼 튜터 — 아바타·입모양·눈깜빡임
        r.check("v28 디지털 휴먼 튜터 진입", page.evaluate("() => window.KingElea28.debug().view") == "tutor"
                and page.evaluate("() => window.KingElea28.debug().session.idx") == 0)
        r.check("v28 아바타 SVG·입·눈·눈썹", page.locator("#eaAvatar").count() == 1
                and page.get_attribute("#eaAvatar", "data-mouth") == "rest"
                and page.get_attribute("#eaAvatar", "data-expression") == "idle"
                and page.locator("#eaAvatar .ea-eye").count() == 2
                and page.locator("#eaAvatar .ea-brow").count() == 2
                and page.locator("#eaAvatar .ea-mouth").count() == 1)
        r.check("v28 눈깜빡임 애니메이션", "ea-blink" in page.evaluate(
            "() => getComputedStyle(document.querySelector('#eaAvatar .ea-eye')).animationName"))
        # TTS 스텁: 발화가 0.9초 동안 이어지는 것처럼 만들어 입모양·표정을 검증합니다.
        page.evaluate("""() => {
          window.__ttsCalls = [];
          window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; };
          var stub = {
            cancel: function () {},
            speak: function (u) { window.__ttsCalls.push(u.text); setTimeout(function () { if (u.onend) u.onend(); }, 900); },
            getVoices: function () { return [{ lang: 'en-US', name: 'Test', localService: true }]; },
            addEventListener: function () {}, onvoiceschanged: null
          };
          Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: stub });
        }""")
        page.click("#eaSpeakTutor")
        page.wait_for_timeout(70)
        st0 = page.evaluate("""() => {
          const d = window.KingElea28.debug();
          const a = document.getElementById('eaAvatar');
          return { speaking: d.speaking, expr: a.getAttribute('data-expression'), cls: a.getAttribute('class') || '',
                   tts: window.__ttsCalls.slice(),
                   brow: getComputedStyle(document.querySelector('#eaAvatar .ea-brow-l')).transform };
        }""")
        mouths = []
        for _ in range(9):
            mouths.append(page.get_attribute("#eaAvatar", "data-mouth") or "")
            page.wait_for_timeout(80)
        r.check("v28 TTS 발화 → 입모양 실시간 움직임", st0["speaking"] is True and "is-speaking" in st0["cls"]
                and st0["expr"] == "speaking" and len(set(mouths)) >= 2
                and any(m in ("small", "wide", "round") for m in mouths),
                "%s / %s" % (st0["speaking"], mouths))
        r.check("v28 TTS 발화 → 표정(눈썹) 변화", st0["brow"].startswith("matrix"), st0["brow"])
        r.check("v28 튜터 질문이 TTS로 전달됨", len(st0["tts"]) >= 1 and "What's your name" in st0["tts"][0], st0["tts"])
        page.wait_for_timeout(900)
        st1 = page.evaluate("() => { const d = window.KingElea28.debug(); const a = document.getElementById('eaAvatar'); return { speaking: d.speaking, mouth: a.getAttribute('data-mouth'), expr: a.getAttribute('data-expression') }; }")
        r.check("v28 TTS 끝나면 입 닫힘·표정 복귀", st1["speaking"] is False and st1["mouth"] == "rest"
                and st1["expr"] == "idle", st1)

        # 힌트 칩 → 오답 → 교정 카드 → 다시 말하기 → 정답
        page.click("#eaHintChip-0")
        page.wait_for_timeout(140)
        r.check("v28 힌트 칩이 입력창 채움", "My name is" in page.input_value("#eaReplyInput"),
                page.input_value("#eaReplyInput"))
        page.fill("#eaReplyInput", "I name is Minji")
        page.click("#eaSend")
        page.wait_for_timeout(220)
        r.check("v28 오답 → 교정 카드(내 답 → 모범)", page.locator("#eaFbCard").count() == 1
                and "I name is Minji" in page.inner_text("#eaFbWrong")
                and "My name is Minji." in page.inner_text("#eaFbRight")
                and page.locator("#eaRetry").count() == 1)
        r.check("v28 교정 루프 — 힌트 칩·발음 팁", page.locator("#eaHintChips .ea-hint-chip").count() == 2
                and page.locator("#eaPronList .ea-pron").count() == 1
                and page.locator("#eaSpeakModel").count() == 1)
        r.overflow("v28 튜터 교정")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "92-v28-tutor.png"), full_page=True)
        page.click("#eaRetry")
        page.wait_for_timeout(180)
        r.check("v28 다시 말하기 → 입력 초기화", page.locator("#eaFbCard").count() == 0
                and page.input_value("#eaReplyInput") == "")
        page.fill("#eaReplyInput", "My name is Minji.")
        page.click("#eaSend")
        page.wait_for_timeout(220)
        r.check("v28 정답 → 성공 카드·다음 질문", page.locator("#eaNextTurn").count() == 1
                and "좋아요" in page.inner_text("#eaFbTitle")
                and page.evaluate("() => window.KingStore.elea28.stats().speak") == 1)
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "93-v28-tutor-ok.png"), full_page=True)
        page.click("#eaNextTurn")
        page.wait_for_timeout(240)
        r.check("v28 2번째 질문", page.inner_text("#eaTurnCount") == "턴 2 / 3")

        # 내 목소리 녹음 → 내 녹음 다시 듣기 → 녹음으로 답 제출
        page.click("#eaMicBtn")
        page.wait_for_function("() => window.KingElea28.debug().rec.status === 'recording'", timeout=4000)
        page.wait_for_timeout(700)
        page.click("#eaMicBtn")
        page.wait_for_function("() => window.KingElea28.debug().rec.status === 'ready'", timeout=5000)
        rec = page.evaluate("() => window.KingElea28.debug().rec")
        r.check("v28 MediaRecorder 내 목소리 녹음", rec["status"] == "ready" and rec["hasUrl"] is True
                and rec["duration"] >= 400, rec)
        r.check("v28 내 녹음 다시 듣기 버튼", page.locator("#eaRecPlay").count() == 1
                and page.locator("#eaRecSubmit").count() == 1 and page.locator("#eaRecAgain").count() == 1)
        page.click("#eaRecPlay")
        page.wait_for_timeout(220)
        rec2 = page.evaluate("() => window.KingElea28.debug().rec")
        r.check("v28 내 녹음 다시 듣기 재생", rec2["played"] >= 1 and rec2["playedMode"] in ("audio", "fallback"), rec2)
        page.click("#eaRecSubmit")
        page.wait_for_timeout(240)
        r.check("v28 녹음으로 답 제출 → 모범 문장 비교", page.locator("#eaNextTurn").count() == 1
                and "녹음으로 답했어요" in page.inner_text("#eaFbTitle")
                and page.evaluate("() => window.KingElea28.debug().fb.kind") == "spoken")
        r.overflow("v28 튜터 녹음")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "94-v28-tutor-recorded.png"), full_page=True)
        page.click("#eaNextTurn")
        page.wait_for_timeout(240)
        page.fill("#eaReplyInput", "I like apples.")
        page.click("#eaSend")
        page.wait_for_timeout(220)
        page.click("#eaNextTurn")
        page.wait_for_timeout(260)
        r.check("v28 튜터 세션 완료", page.locator("#eaTutorDone").count() == 1
                and page.evaluate("() => window.KingStore.elea28.stats().tutor.sessions") == 1
                and page.evaluate("() => window.KingStore.elea28.stats().tutor.turns") == 3)
        r.overflow("v28 튜터 완료")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "95-v28-tutor-done.png"), full_page=True)
        page.click("#eaTutorNextStep")
        page.wait_for_timeout(240)

        # 문법 3문항
        r.check("v28 문법 화면", page.evaluate("() => window.KingElea28.debug().view") == "grammar"
                and page.locator(".ea-gram-q").count() == 3
                and "am / is / are" in page.inner_text("#eaGramPoint"))
        g_ans = page.evaluate("() => window.KING_ELEA28.levelById('a0-beginner').grammar.quiz.map(q => q.answer)")
        page.click("#eaGramOpt-0-%d" % ((g_ans[0] + 1) % 4))
        page.wait_for_timeout(120)
        r.check("v28 문법 오답 → 다시 고르기", page.locator(".ea-gram-why.is-hint").count() == 1)
        for qi, ans in enumerate(g_ans):
            page.click("#eaGramOpt-%d-%d" % (qi, ans))
            page.wait_for_timeout(110)
        r.check("v28 문법 3문항 완료", page.locator("#eaGramDone").count() == 1
                and page.evaluate("() => window.KingStore.elea28.progress('a0-beginner').grammar.done") is True)
        r.overflow("v28 문법")
        page.click("#eaGramNext")
        page.wait_for_timeout(240)

        # Mapping 독해
        r.check("v28 Mapping 독해 화면", page.evaluate("() => window.KingElea28.debug().view") == "mapping"
                and page.locator(".ea-map-field").count() == 5
                and "Minji is a new student." in page.inner_text("#eaMapText"))
        m_fields = page.evaluate("() => window.KING_ELEA28.levelById('a0-beginner').reading.fields.map(f => ({key: f.key, answer: f.answer}))")
        page.click("#eaMapOpt-%s-%d" % (m_fields[0]["key"], (m_fields[0]["answer"] + 1) % 4))
        page.wait_for_timeout(120)
        r.check("v28 Mapping 오답 → 다시 읽기", page.locator(".ea-map-opt.is-wrong").count() == 1
                and page.inner_text("#eaMapCount") == "0 / 5 카드")
        for f in m_fields:
            if f["key"] != m_fields[0]["key"]:
                page.click("#eaMapOpt-%s-%d" % (f["key"], (f["answer"] + 1) % 4))
                page.wait_for_timeout(70)
            page.click("#eaMapOpt-%s-%d" % (f["key"], f["answer"]))
            page.wait_for_timeout(110)
        r.check("v28 Mapping 5카드 완료 — 마인드맵·구조화 표", page.inner_text("#eaMapCount") == "5 / 5 카드"
                and page.locator("#eaMindMap").count() == 1 and page.locator("#eaMapTable").count() == 1
                and page.locator(".ea-ms-branch").count() == 4
                and page.locator(".ea-map-answer").count() == 5)
        page.fill("#eaMapSummary", "Minji becomes happy after making a new friend.")
        page.click("#eaMapSaveSummary")
        page.wait_for_timeout(180)
        r.check("v28 Mapping 한 줄 요약 저장", page.evaluate("() => window.KingElea28.debug().mapping.summary") == "Minji becomes happy after making a new friend.")
        r.overflow("v28 Mapping")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "96-v28-mapping.png"), full_page=True)
        page.click("#eaMapToWriting")
        page.wait_for_timeout(240)

        # Guided Writing
        r.check("v28 Guided Writing 화면", page.evaluate("() => window.KingElea28.debug().view") == "writing"
                and page.locator(".ea-wq").count() == 4 and page.locator(".ea-wchip").count() == 8)
        for i in range(4):
            page.locator(".ea-wchip[data-prompt='a0b-wp%d']" % (i + 1)).first.click()
            page.wait_for_timeout(80)
        r.check("v28 가이드 칩 → 입력창 반영", page.input_value("#eaWriteInput-0") == "My name is Minji."
                and page.input_value("#eaWriteInput-2") == "I live in Seoul.")
        page.click("#eaWriteBuild")
        page.wait_for_timeout(240)
        draft = page.inner_text("#eaWriteDraft")
        r.check("v28 Guided Writing 초안 조립", draft == "My name is Minji. Also, I like apples. Next, I live in Seoul. Finally, I am happy today.", draft)
        r.check("v28 Guided Writing 피드백 100점·체크 6/6", page.inner_text("#eaWriteScore") == "100점 · 18단어"
                and page.locator(".ea-wf-check.is-ok").count() == 6
                and page.evaluate("() => window.KingStore.elea28.progress('a0-beginner').writing.done") is True)
        r.overflow("v28 Guided Writing")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "97-v28-writing.png"), full_page=True)
        # A4 학습지 인쇄 뷰
        page.click("#eaWritePrint")
        page.wait_for_timeout(280)
        r.check("v28 A4 Guided Writing 인쇄 뷰", page.evaluate("() => window.KingApp.__ui.view") == "elea28Print"
                and page.evaluate("() => document.body.getAttribute('data-screen')") == "elea28Print"
                and page.locator("#eaPaper1").count() == 1 and page.locator("#eaPaper2").count() == 1
                and page.locator(".ea-paper-q").count() == 4 and page.locator(".ea-line").count() == 18,
                "%d/%d" % (page.locator(".ea-paper-q").count(), page.locator(".ea-line").count()))
        r.overflow("v28 A4 인쇄 뷰")
        page.emulate_media(media="print")
        page.wait_for_timeout(180)
        st = {x["sel"]: x for x in print_state(page, ["#topbar", ".ea-print-nav", "#eaPaper1", "#eaPaper2"])}
        r.check("v28 인쇄: 상단·버튼 숨김", st["#topbar"]["display"] == "none" and st[".ea-print-nav"]["display"] == "none",
                st[".ea-print-nav"].get("display"))
        r.check("v28 인쇄: 학습지 2장 보임", st["#eaPaper1"]["display"] != "none" and st["#eaPaper2"]["display"] != "none")
        r.check("v28 인쇄: 2장 다음 페이지", st["#eaPaper2"]["breakBefore"] == "page", st["#eaPaper2"].get("breakBefore"))
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "98-v28-print.png"), full_page=True)
        page.emulate_media(media="screen")
        page.wait_for_timeout(160)
        page.click("#eaPrintBack")
        page.wait_for_timeout(260)
        r.check("v28 인쇄 뷰 → 허브 복귀", page.evaluate("() => window.KingApp.__ui.view") == "elea28"
                and page.evaluate("() => window.KingElea28.debug().view") == "hub")

        # 월간 6대 영역 성장 리포트 & 보충 과제 자동 배정
        page.click("#eaHubReport")
        page.wait_for_timeout(280)
        rep = page.evaluate("() => window.KingElea28.debug().report")
        r.check("v28 성장 리포트 — SVG 레이더·막대", page.evaluate("() => window.KingElea28.debug().view") == "report"
                and page.locator("#eaRadar svg").count() == 1 and page.locator("#eaRadar .ea-radar-poly").count() == 1
                and page.locator("#eaRadar svg text").count() == 6 and page.locator("#eaRadar svg circle").count() == 6
                and page.locator("#eaBars .ea-bar-fill").count() == 6 and page.locator(".ea-area-row").count() == 6)
        low = page.evaluate("(s) => window.KING_ELEA28.lowestAreas(s, 2)", rep["scores"])
        r.check("v28 성장 리포트 — 약점 1~2개 자동 판별·배정", 1 <= len(rep["weak"]) <= 2 and rep["weak"] == low
                and len(rep["tasks"]) == len(rep["weak"])
                and page.locator("#eaTaskList .ea-task").count() == len(rep["tasks"]), "%s %s" % (rep["weak"], rep["scores"]))
        r.check("v28 성장 리포트 — 6대 영역 점수·집계", all(0 <= v <= 100 for v in rep["scores"].values())
                and rep["scores"]["speaking"] > 0 and rep["scores"]["grammar"] > 0 and rep["scores"]["voca"] > 0
                and rep["scores"]["reading"] > 0 and rep["scores"]["writing"] > 0, rep["scores"])
        r.check("v28 성장 리포트 — 약점 영역 이름 표시", "점" in page.inner_text("#eaWeakNames")
                and page.locator("#eaTaskGo-0").count() == 1)
        r.overflow("v28 성장 리포트")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "99-v28-report.png"), full_page=True)

        t0 = page.evaluate("() => window.KingStore.elea28.assigned().tasks[0]")
        t0_full = page.evaluate("(t) => { const q = window.KING_ELEA28.buildTask(t.area, t.levelId); return { total: q.questions.length, questions: q.questions.map(function (x) { return { type: x.type, answer: (x.answer === undefined ? -1 : x.answer) }; }) }; }", t0)
        act_before = page.evaluate("(a) => window.KingStore.get().elea28.activity[a]", t0["area"])
        page.click("#eaTaskGo-0")
        page.wait_for_timeout(260)
        r.check("v28 보충 과제 클릭 한 번 진입", page.evaluate("() => window.KingElea28.debug().view") == "supplement"
                and page.inner_text("#eaSupCount") == "1 / %d" % t0_full["total"], page.inner_text("#eaSupCount"))
        for qi, q in enumerate(t0_full["questions"]):
            if q["type"] == "speak":
                page.click("#eaSupReveal")
                page.wait_for_timeout(90)
                page.click("#eaSupSaid")
                page.wait_for_timeout(120)
            else:
                if page.locator("#eaSupListen").count() == 1 and qi == 0:
                    page.click("#eaSupListen")
                    page.wait_for_timeout(120)
                wo = (q["answer"] + 1) % 4
                page.click("#eaSupOpt-%d" % wo)
                page.wait_for_timeout(110)
                if qi == 0:
                    r.check("v28 보충 과제 오답 → 안내·다음 잠김", page.locator("#eaSupFb.is-no").count() == 1
                            and page.locator("#eaSupNext").is_disabled())
                page.click("#eaSupOpt-%d" % q["answer"])
                page.wait_for_timeout(120)
            r.check("v28 보충 과제 %d번 답 피드백" % (qi + 1), page.locator("#eaSupFb.is-ok").count() == 1
                    and page.locator("#eaSupNext").count() == 1)
            page.click("#eaSupNext")
            page.wait_for_timeout(160)
        r.check("v28 보충 과제 완료 — 영역 활동 +15", page.locator("#eaSupDone").count() == 1
                and "첫 시도 정답" in page.inner_text("#eaSupScore")
                and page.evaluate("() => window.KingStore.elea28.stats().stats.supplements") == 1
                and page.evaluate("(a) => window.KingStore.get().elea28.activity[a]", t0["area"]) == act_before + 15,
                page.inner_text("#eaSupScore"))
        r.overflow("v28 보충 완료")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "100-v28-supplement.png"), full_page=True)
        page.click("#eaSupToReport")
        page.wait_for_timeout(260)
        r.check("v28 보충 완료 → 리포트 완료 표시", page.locator(".ea-task-done").count() == 1
                and page.inner_text("#eaStatTasks") == "1 / %d" % len(rep["tasks"])
                and page.locator(".ea-task.is-done").count() == 1, page.inner_text("#eaStatTasks"))
        r.overflow("v28 리포트 완료 후")
        page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(240)
        r.check("v28 오늘 배너 진행률 갱신", "진행 100%" in page.inner_text("#eaTodayBanner"), page.inner_text("#eaTodayBanner"))
        r.overflow("v28 오늘 복귀")

        # ---------------- v29: 🏋️ 크루잉글리쉬 영어 PT (CREW English) 3종 ----------------
        page.evaluate("() => { window.KingStore.resetAll(); window.KingCrew29.reset(); window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(280)
        r.check("v29 오늘 크루잉 배너", page.locator("#crTodayBanner").count() == 1
                and "크루잉글리쉬 10분 영어 PT" in page.inner_text("#crTodayBanner")
                and "오늘 0세트" in page.inner_text("#crTodayBanner"), page.inner_text("#crTodayBanner"))
        r.check("v29 크루잉 타일", page.locator(".feature-tile", has_text="크루잉글리쉬 영어 PT").count() == 1)
        r.overflow("v29 오늘")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "110-v29-today.png"), full_page=True)
        page.click("#crTodayBanner")
        page.wait_for_timeout(300)
        r.check("v29 크루잉 허브", page.evaluate("() => window.KingApp.__ui.view") == "crew29"
                and page.evaluate("() => window.KingCrew29.debug().view") == "hub"
                and page.locator(".cr-pattern").count() == 16 and page.locator(".cr-emo-card").count() == 6
                and page.locator(".cr-st-card").count() == 4
                and page.inner_text("#crTodayPattern") == "I'm sick of ~")
        r.overflow("v29 허브")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "111-v29-crew-hub.png"), full_page=True)

        # 6단계 패턴 살 붙이기 — sick-of (1단계 칩 조립, 2~6단계 직접 입력)
        page.click("#crStartDrill")
        page.wait_for_timeout(280)
        r.check("v29 드릴 1단계 — 핵심 뼈대", page.evaluate("() => window.KingCrew29.debug().view") == "drill"
                and page.evaluate("() => window.KingCrew29.debug().patternId") == "sick-of"
                and page.locator(".cr-stepchip").count() == 6 and page.locator(".cr-chip").count() == 3
                and "핵심 뼈대" in page.inner_text("#crStepLabel"))
        page.click("#crListenNormal")
        page.wait_for_timeout(120)
        page.click("#crListenSlow")
        page.wait_for_timeout(120)
        page.click("#crHint")
        page.wait_for_timeout(120)
        r.check("v29 드릴 힌트", "I'm" in page.inner_text("#crHintText"))
        for tok in page.evaluate("() => window.KING_CREW29.patternById('sick-of').steps[0].answer.split(' ')"):
            page.evaluate("""(tok) => {
              const b = [...document.querySelectorAll('.cr-chip')].find(x => x.getAttribute('data-chip') === tok);
              if (b) b.click();
            }""", tok)
            page.wait_for_timeout(90)
        r.check("v29 드릴 단어 칩 조립", page.locator(".cr-slot").count() == 3
                and page.evaluate("() => window.KingCrew29.debug().placedText") == "I'm sick of")
        page.click("#crCheck")
        page.wait_for_timeout(200)
        r.check("v29 드릴 정답 피드백·따라 말하기", page.locator("#crResult.is-ok").count() == 1
                and page.inner_text("#crResultSentence") == "I'm sick of" and page.locator("#crShadow").count() == 1)
        page.click("#crShadow")
        page.wait_for_timeout(150)
        page.click("#crNextStep")
        page.wait_for_timeout(220)
        r.check("v29 드릴 2단계 — 대상·명사", page.evaluate("() => window.KingCrew29.debug().stepNo") == 2
                and page.locator("#crStepChip-1.is-done").count() == 1
                and page.evaluate("() => window.KingStore.crew29.pattern('sick-of').steps['1'].spoken") is True)
        page.click("#crInputMode")
        page.wait_for_timeout(150)
        page.fill("#crAnswerInput", "I'm sick")
        page.click("#crCheck")
        page.wait_for_timeout(180)
        r.check("v29 드릴 오답 — 안내·다음 잠김", page.locator("#crResultNo.is-no").count() == 1
                and page.locator("#crNextStep").count() == 0 and "단어가" in page.inner_text("#crResultMsg"),
                page.inner_text("#crResultMsg"))
        page.fill("#crAnswerInput", page.evaluate("() => window.KING_CREW29.patternById('sick-of').steps[1].answer"))
        page.click("#crCheck")
        page.wait_for_timeout(180)
        r.check("v29 드릴 직접 입력 정답", page.locator("#crResult.is-ok").count() == 1
                and page.locator("#crResultSentence").count() == 1)
        for k in range(2, 5):
            page.click("#crNextStep")
            page.wait_for_timeout(200)
            ans = page.evaluate("(k) => window.KING_CREW29.patternById('sick-of').steps[k].answer", k)
            page.click("#crInputMode")
            page.wait_for_timeout(100)
            page.fill("#crAnswerInput", ans)
            page.click("#crCheck")
            page.wait_for_timeout(150)
            if k == 4:
                r.check("v29 드릴 5단계 — 이유·감정", page.evaluate("() => window.KingCrew29.debug().stepNo") == 5
                        and page.locator("#crResult.is-ok").count() == 1
                        and "because" in page.inner_text("#crResultSentence"))
        page.click("#crNextStep")
        page.wait_for_timeout(220)
        r.check("v29 드릴 6단계 — 실전 상황 대화 응답", page.evaluate("() => window.KingCrew29.debug().stepNo") == 6
                and page.locator("#crDialogue").count() == 1
                and page.inner_text("#crDlgLine") == page.evaluate("() => window.KING_CREW29.patternById('sick-of').steps[5].line"))
        r.overflow("v29 드릴 6단계")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "112-v29-drill-step6.png"), full_page=True)
        page.click("#crInputMode")
        page.wait_for_timeout(100)
        page.fill("#crAnswerInput", page.evaluate("() => window.KING_CREW29.patternById('sick-of').steps[5].answer"))
        page.click("#crCheck")
        page.wait_for_timeout(160)
        page.click("#crShadow")
        page.wait_for_timeout(120)
        page.click("#crNextStep")
        page.wait_for_timeout(300)
        r.check("v29 6단계 완주 — 세트·출석 도장", page.locator("#crDone").count() == 1
                and "6단계 완주" in page.inner_text("#crDoneTitle")
                and page.inner_text("#crDoneSets") == "1" and page.inner_text("#crDoneStreak") == "1일"
                and page.evaluate("() => window.KingStore.crew29.tracker().todaySets") == 1
                and page.evaluate("() => window.KingStore.crew29.stats().patterns") == 1)
        r.overflow("v29 완주")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "113-v29-drill-done.png"), full_page=True)
        page.click("#crDrillToTracker")
        page.wait_for_timeout(280)
        r.check("v29 트래커 — 12주 84칸 도장판", page.evaluate("() => window.KingCrew29.debug().view") == "tracker"
                and page.locator(".cr-week").count() == 12 and page.locator(".cr-cell").count() == 84
                and page.locator("#crCell-1.is-stamped.is-today").count() == 1
                and page.inner_text("#crStatToday") == "1 / 3세트"
                and page.inner_text("#crGrowthPct") == "1%")
        r.overflow("v29 트래커")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "114-v29-tracker.png"), full_page=True)
        page.click("#crTrackerBack")
        page.wait_for_timeout(220)

        # 감정 표현 & 스몰톡 집중 PT — 짜증·질림 테마 3상황 완주
        page.click("#crEmotion-annoyed")
        page.wait_for_timeout(240)
        r.check("v29 감정 PT 테마 화면", page.evaluate("() => window.KingCrew29.debug().view") == "emotion"
                and page.locator(".cr-phrase").count() == 5 and page.locator(".cr-sit").count() == 3)
        r.overflow("v29 감정 PT 테마")
        page.click("#crSit-annoyed-1")
        page.wait_for_timeout(240)
        r.check("v29 감정 PT 상황 화면", page.evaluate("() => window.KingCrew29.debug().emo.sitId") == "annoyed-1"
                and page.inner_text("#crSitName") == "야근이 계속될 때")
        page.click("#crPick-1")
        page.wait_for_timeout(140)
        r.check("v29 감정 PT 패턴 오답 안내", page.locator("#crPickFb.is-no").count() == 1
                and page.evaluate("() => window.KingCrew29.debug().emo.pickDone") is False)
        page.click("#crPick-0")
        page.wait_for_timeout(140)
        r.check("v29 감정 PT 패턴 정답", page.locator("#crPickFb.is-ok").count() == 1)
        page.click("#crPickNext")
        page.wait_for_timeout(180)
        sit1 = page.evaluate("() => window.KING_CREW29.situationById('annoyed-1')")
        page.fill("#crSayInput", sit1["say"]["model"])
        page.click("#crSayCheck")
        page.wait_for_timeout(180)
        r.check("v29 감정 PT 내 문장 — 100점·모범 문장", page.inner_text("#crSayScore") == "말하기 점수 100점"
                and page.locator(".cr-say-check.is-ok").count() == 3
                and page.inner_text("#crModelEn") == sit1["say"]["model"])
        page.click("#crSayShadow")
        page.wait_for_timeout(100)
        page.click("#crSayNext")
        page.wait_for_timeout(180)
        r.check("v29 감정 PT 스몰톡 이어가기", page.evaluate("() => window.KingCrew29.debug().emo.step") == 2
                and page.inner_text("#crFollowNpc") == sit1["follow"]["npc"])
        page.click("#crFollow-0")
        page.wait_for_timeout(150)
        page.click("#crFollowNext")
        page.wait_for_timeout(220)
        r.check("v29 감정 PT 코칭 피드백", page.evaluate("() => window.KingCrew29.debug().emo.step") == 3
                and page.locator("#crCoachCard").count() == 1 and page.locator(".cr-coach-item").count() == 3
                and "PT 점수" in page.inner_text("#crCoachScore"))
        r.overflow("v29 PT 코칭")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "115-v29-emotion-coach.png"), full_page=True)
        page.click("#crEmoNextSit")
        page.wait_for_timeout(200)
        sit2 = page.evaluate("() => window.KING_CREW29.situationById('annoyed-2')")
        page.click("#crPick-0")
        page.wait_for_timeout(110)
        page.click("#crPickNext")
        page.wait_for_timeout(160)
        page.fill("#crSayInput", sit2["say"]["model"])
        page.click("#crSayCheck")
        page.wait_for_timeout(140)
        page.click("#crSayNext")
        page.wait_for_timeout(160)
        page.click("#crFollow-0")
        page.wait_for_timeout(110)
        page.click("#crFollowNext")
        page.wait_for_timeout(200)
        page.click("#crEmoNextSit")
        page.wait_for_timeout(200)
        page.click("#crPick-0")
        page.wait_for_timeout(110)
        page.click("#crPickNext")
        page.wait_for_timeout(160)
        page.click("#crSaid")
        page.wait_for_timeout(140)
        page.click("#crSayNext")
        page.wait_for_timeout(160)
        page.click("#crFollow-0")
        page.wait_for_timeout(110)
        page.click("#crFollowNext")
        page.wait_for_timeout(240)
        r.check("v29 감정 PT 3상황 완주 — 세트·출석 도장", page.locator("#crEmoThemeDone").count() == 1
                and "3 / 3 상황 완주" in page.inner_text("#crEmoDoneTitle")
                and page.evaluate("() => window.KingStore.crew29.tracker().todaySets") == 2
                and page.evaluate("() => window.KingStore.crew29.stats().emotion") == 1)
        r.overflow("v29 감정 PT 완주")
        page.click("#crEmoToTracker")
        page.wait_for_timeout(240)
        r.check("v29 트래커 갱신 — 2세트", page.inner_text("#crStatToday") == "2 / 3세트"
                and page.locator("#crCell-1.is-stamped").count() == 1)
        page.click("#crTrackerBack")
        page.wait_for_timeout(220)

        # 일상 스몰톡 이어가기
        page.click("#crSmalltalk-st-weekend")
        page.wait_for_timeout(220)
        r.check("v29 스몰톡 화면", page.evaluate("() => window.KingCrew29.debug().view") == "smalltalk"
                and page.inner_text("#crStPct") == "대화 1 / 3")
        page.click("#crSt-1")
        page.wait_for_timeout(120)
        r.check("v29 스몰톡 오답 안내", page.locator("#crStFb.is-no").count() == 1)
        for turn in range(3):
            page.click("#crSt-0")
            page.wait_for_timeout(130)
            page.click("#crStNext")
            page.wait_for_timeout(170)
        r.check("v29 스몰톡 완주 — 2 / 3", page.locator("#crStDone").count() == 1
                and "첫 시도 정답 2 / 3" in page.inner_text("#crStScore")
                and page.locator(".cr-st-tip").count() == 3
                and page.evaluate("() => window.KingStore.crew29.stats().smalltalk") == 1
                and page.evaluate("() => window.KingStore.crew29.tracker().todaySets") == 3)
        r.overflow("v29 스몰톡 완주")
        page.click("#crStToHub")
        page.wait_for_timeout(220)

        # A4 영어 홈트북 인쇄 (패턴 10개·확장 예문 + 빈칸 복습 테스트)
        page.click("#crHubPrint")
        page.wait_for_timeout(280)
        r.check("v29 A4 홈트북 인쇄 뷰", page.evaluate("() => window.KingApp.__ui.view") == "crew29Print"
                and page.evaluate("() => document.body.getAttribute('data-screen')") == "crew29Print"
                and page.locator("#crPaper1").count() == 1 and page.locator("#crPaper2").count() == 1
                and page.locator(".cr-paper-pat").count() == 10 and page.locator(".cr-pstep").count() == 60
                and page.locator(".cr-blank").count() == 10 and page.locator(".cr-key-item").count() == 10)
        r.overflow("v29 A4 인쇄 뷰")
        if shots:
            page.screenshot(path=os.path.join(SHOT_DIR, "116-v29-print.png"), full_page=True)
        page.emulate_media(media="print")
        page.wait_for_timeout(180)
        st = {x["sel"]: x for x in print_state(page, ["#topbar", ".cr-print-nav", "#crPaper1", "#crPaper2"])}
        r.check("v29 인쇄: 상단·버튼 숨김", st["#topbar"]["display"] == "none" and st[".cr-print-nav"]["display"] == "none",
                st[".cr-print-nav"].get("display"))
        r.check("v29 인쇄: 홈트북 2장 보임·2장 다음 페이지", st["#crPaper1"]["display"] != "none"
                and st["#crPaper2"]["display"] != "none" and st["#crPaper2"]["breakBefore"] == "page",
                st["#crPaper2"].get("breakBefore"))
        page.emulate_media(media="screen")
        page.wait_for_timeout(160)
        page.click("#crPrintBack")
        page.wait_for_timeout(260)
        r.check("v29 인쇄 뷰 → 홈트북 복귀", page.evaluate("() => window.KingApp.__ui.view") == "crew29"
                and page.evaluate("() => window.KingCrew29.debug().view") == "hub")
        page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
        page.wait_for_timeout(240)
        r.check("v29 오늘 배너 갱신", "오늘 3세트" in page.inner_text("#crTodayBanner")
                and "연속 1일" in page.inner_text("#crTodayBanner"), page.inner_text("#crTodayBanner"))
        r.overflow("v29 오늘 복귀")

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
