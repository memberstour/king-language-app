#!/usr/bin/env python3
"""킹링고 v27(🍇 포도스피킹 더블팩 3종) 로컬/라이브 점검
  · 데스크톱 1440×900 + 아이폰 390×844, HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · 서비스 워커 캐시 이름(kinglingo-v27)
  · 🍇 포도스피킹 허브 열기 · 🇯🇵 일본어 ↔ 🇺🇸 영어 더블팩 전환 · 강좌 선택
  · ⚡ 1분 요약 예습 / 8분 정석 예습 게이지 100% → 실전 1:1 회화 잠금 해제
  · 한국어 답변 → 실시간 화이트보드 교정(🇰🇷→🇯🇵/🇺🇸) + 현지어 자연스러운 답변 + 교정 카드
  · 레슨 완료 → AI 진단 리포트(유창성·어휘·복잡성) + 자막 다시보기 + 맞춤 복습 퀴즈 + 복습 큐 저장
  · A4 핵심 표현 카드 인쇄 뷰(@media print)
사용:
  python3 tools/v27_live_check.py            # 로컬(저장소를 직접 서빙)
  python3 tools/v27_live_check.py --live     # 깃허브 페이지 라이브
  python3 tools/v27_live_check.py --live --shots   # 라이브에서 downloads/kinglingo-v27/ 대표 3장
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
LIVE_URL = os.environ.get("LIVE_ROOT", "https://memberstour.github.io/king-language-app/")
LOCAL_PORT = int(os.environ.get("V27_PORT", "8793"))
SHOT_DIR = os.environ.get("LINGO_SHOT_OUT", "/workspace/downloads/kinglingo-v27")
IPHONE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
             "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")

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
        if (!scrollable) bad.push((el.tagName + '.' + (el.getAttribute('class') || '')).slice(0, 60) + ' right=' + Math.round(r.right));
      }
    }
  }
  return { scrollWidth: de.scrollWidth, vw: vw, bad: bad.slice(0, 6) };
}
"""

results = []


def check(name, ok, extra=""):
    results.append((name, bool(ok), str(extra) if extra != "" else ""))
    print(("PASS  " if ok else "FAIL  ") + name + (("  (" + str(extra) + ")") if extra != "" else ""))


def overflow(page, label):
    info = page.evaluate(OVERFLOW_JS)
    check("%s 가로 넘침 0" % label, not info["bad"], "" if not info["bad"] else info["bad"])
    return info


def scroll_to(page, selector, pad=80):
    page.evaluate("""([sel, pad]) => {
      const m = document.getElementById('main');
      const n = document.querySelector(sel);
      if (!m || !n) return;
      const r = n.getBoundingClientRect();
      const mr = m.getBoundingClientRect();
      m.scrollTop = Math.max(0, m.scrollTop + (r.top - mr.top) - pad);
    }""", [selector, pad])
    page.wait_for_timeout(220)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_local():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", LOCAL_PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def run_mobile(browser, base, shots):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
    try:
        ctx.grant_permissions(["microphone"])
    except Exception:  # noqa: BLE001
        pass
    page = ctx.new_page()
    errs, perrs = [], []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrs.append(str(e)))
    resp = page.goto(base, wait_until="load")
    check("[iPhone] HTTP 200", resp.status == 200, resp.status)
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(600)
    check("[iPhone] sw.js 캐시 kinglingo-v27",
          page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('kinglingo-v27') >= 0)"))
    check("[iPhone] 페이지 타이틀 킹링고", "킹링고" in page.title(), page.title())
    page.evaluate("() => { window.KingStore.resetAll(); window.KingPodo27.reset(); window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(320)
    check("[iPhone] 오늘 화면 🍇 포도 스피킹 배너", page.locator("#poTodayBanner").count() == 1
          and "포도스피킹 더블팩" in page.inner_text("#poTodayBanner")
          and "완료 0회" in page.inner_text("#poTodayBanner"), page.inner_text("#poTodayBanner"))
    check("[iPhone] 더 배우기 포도 타일", page.locator(".feature-tile", has_text="포도스피킹 더블팩").count() == 1)
    overflow(page, "[iPhone] 오늘")

    # 허브 열기 + 더블팩 전환
    page.click("#poTodayBanner")
    page.wait_for_timeout(300)
    check("[iPhone] 포도 허브 열림", page.evaluate("() => window.KingApp.__ui.view") == "podo27"
          and page.evaluate("() => window.KingPodo27.debug().view") == "hub" and page.locator("#poHero").count() == 1)
    check("[iPhone] 🇯🇵 일본어 집중 기본·강좌 4·핵심 표현 6", page.get_attribute("#poPackJa", "aria-pressed") == "true"
          and page.locator(".po-course").count() == 4 and page.locator(".po-expr").count() == 6
          and "여행 생존 일본어" in page.inner_text("#poCourseTitle"))
    overflow(page, "[iPhone] 허브")
    page.click("#poPackEn")
    page.wait_for_timeout(260)
    check("[iPhone] 🇺🇸 영어 집중 전환", page.get_attribute("#poPackEn", "aria-pressed") == "true"
          and page.locator(".po-course").count() == 4 and page.locator("#poCourse-en-business").count() == 1
          and page.locator(".po-expr-kana").count() == 0, page.inner_text("#poCourseTitle"))
    page.click("#poCourse-en-business")
    page.wait_for_timeout(240)
    check("[iPhone] 영어 비즈니스 강좌 선택", page.evaluate("() => window.KingStore.podo27.courseId('en')") == "en-business"
          and "비즈니스 영어" in page.inner_text("#poCourseTitle"))
    overflow(page, "[iPhone] 영어 강좌")
    page.click("#poPackJa")
    page.wait_for_timeout(240)
    check("[iPhone] 🇯🇵 일본어 복귀·가나·로마자 표시", page.evaluate("() => window.KingStore.podo27.lang()") == "ja"
          and "여행 생존 일본어" in page.inner_text("#poCourseTitle") and page.locator(".po-expr-kana").count() == 6)

    # ⚡ 1분 요약 예습 → 100%
    page.click("#poMode1")
    page.wait_for_timeout(240)
    check("[iPhone] ⚡ 1분 요약 예습 모드", page.evaluate("() => window.KingStore.podo27.prepMode()") == "1"
          and page.locator(".po-prep-task").count() == 3 and page.inner_text("#poPrepCount") == "0 / 3 핵심 문장")
    for qi in range(3):
        page.click("#poPrepQuick-%d" % qi)
        page.wait_for_timeout(130)
    check("[iPhone] 1분 예습 100% → 실전 잠금 해제", page.inner_text("#poPrepPct") == "100%"
          and not page.is_disabled("#poEnterPractice") and "실전 1:1 회화 입장" in page.inner_text("#poEnterPractice"))
    overflow(page, "[iPhone] 1분 예습 완료")
    if shots:
        scroll_to(page, ".po-pack-seg", pad=6)
        page.wait_for_timeout(300)
        page.screenshot(path=os.path.join(SHOT_DIR, "01-podo27-hub.png"))
        print("saved", os.path.join(SHOT_DIR, "01-podo27-hub.png"))

    # 8분 정석 예습 (1분 완료분 위에 이어서)
    page.click("#poMode8")
    page.wait_for_timeout(240)
    check("[iPhone] 8분 정석 예습 과제 6줄·18개", page.locator(".po-prep-task").count() == 6
          and page.inner_text("#poPrepCount") == "3 / 18 예습 과제", page.inner_text("#poPrepCount"))
    overflow(page, "[iPhone] 8분 예습")
    for ei in range(6):
        page.click("#poPrepListen-%d" % ei)
        page.wait_for_timeout(60)
        page.click("#poPrepSay-%d" % ei)
        page.wait_for_timeout(60)
        q = page.evaluate("(i) => window.KING_PODO27.prepQuizOptions(window.KING_PODO27.courseById('ja-travel'), i)", ei)
        page.click("#poPrepOpt-%d-%d" % (ei, q["answer"]))
        page.wait_for_timeout(90)
    check("[iPhone] 8분 예습 18개 완주 → 100%", page.inner_text("#poPrepPct") == "100%"
          and "예습 완료" in page.inner_text("#poPrepState"))

    # 1:1 실전 회화 + 실시간 화이트보드
    xp0 = page.evaluate("() => window.KingStore.totalXp()")
    page.click("#poEnterPractice")
    page.wait_for_timeout(300)
    check("[iPhone] 실전 1:1 회화 입장", page.evaluate("() => window.KingPodo27.debug().view") == "practice"
          and page.inner_text("#poTurnCount") == "1 / 5" and "どちらへ行きますか" in page.inner_text("#poTutorBubble")
          and page.locator("#poWbEmpty").count() == 1 and page.locator("#poMicBtn").count() == 1)
    overflow(page, "[iPhone] 회화 1턴")
    page.fill("#poInput", "신주쿠 가고 싶어요")
    page.click("#poSendBtn")
    page.wait_for_timeout(300)
    check("[iPhone] 한국어 답변 → 화이트보드 🇰🇷→🇯🇵 변환", page.locator("#poWbCard").count() == 1
          and "한국어" in page.inner_text("#poWbBadge") and page.inner_text("#poWbMine") == "신주쿠 가고 싶어요"
          and page.inner_text("#poWbModel") == "新宿まで行きたいです。" and "しんじゅく" in page.inner_text("#poWbRead")
          and "핵심 포인트" in page.inner_text("#poWbTip"), page.inner_text("#poWbBadge"))
    check("[iPhone] 튜터 반응·다음 대화 버튼", page.locator("#poReact").count() == 1
          and "韓国語でも大丈夫" in page.inner_text("#poReact") and page.locator("#poNextTurn").count() == 1)
    overflow(page, "[iPhone] 화이트보드")
    if shots:
        scroll_to(page, "#poTutorBubble", pad=6)
        page.wait_for_timeout(320)
        page.screenshot(path=os.path.join(SHOT_DIR, "02-podo27-whiteboard.png"))
        print("saved", os.path.join(SHOT_DIR, "02-podo27-whiteboard.png"))
    page.click("#poNextTurn")
    page.wait_for_timeout(260)
    page.fill("#poInput", "往復でお願いします。")
    page.click("#poSendBtn")
    page.wait_for_timeout(240)
    check("[iPhone] 자연스러운 일본어 → ✓ 배지", "자연스러워요" in page.inner_text("#poWbBadge")
          and page.locator("#poWbCorrection").count() == 0)
    page.click("#poNextTurn")
    page.wait_for_timeout(240)
    page.fill("#poInput", "カードを払います")
    page.click("#poSendBtn")
    page.wait_for_timeout(240)
    check("[iPhone] 교정 카드 ✕→✓·이유", "교정" in page.inner_text("#poWbBadge")
          and page.locator("#poWbCorrection").count() == 1
          and "カードでお願いします" in page.inner_text("#poWbCorrection")
          and "결제 수단" in page.inner_text("#poWbCorrection"), page.inner_text("#poWbCorrection"))
    page.click("#poNextTurn")
    page.wait_for_timeout(240)
    page.fill("#poInput", "I want to go hotel")
    page.click("#poSendBtn")
    page.wait_for_timeout(240)
    check("[iPhone] 모범과 다른 표현도 교정 카드", page.inner_text("#poWbModel") == "ホテルはどこにありますか。"
          and page.locator("#poWbCorrection").count() == 1)
    page.click("#poNextTurn")
    page.wait_for_timeout(240)
    page.fill("#poInput", "ありがとうございます")
    page.click("#poSendBtn")
    page.wait_for_timeout(240)
    check("[iPhone] 마지막 턴 → 레슨 마치기", page.locator("#poFinish").count() == 1 and page.locator("#poNextTurn").count() == 0)
    page.click("#poFinish")
    page.wait_for_timeout(400)
    check("[iPhone] 레슨 완료 → AI 리포트·+10 XP", page.evaluate("() => window.KingPodo27.debug().view") == "report"
          and page.evaluate("() => window.KingStore.totalXp()") == xp0 + 10
          and page.evaluate("() => window.KingStore.podo27.stats().sessions") == 1)

    # AI 리포트 · 자막 다시보기 · 맞춤 복습 퀴즈
    check("[iPhone] AI 진단 리포트 3지표", page.locator("#poReportCard").count() == 1
          and "점" in page.inner_text("#poOverallScore") and len(page.inner_text("#poOverallGrade")) > 0
          and page.locator("#poValFluency").count() == 1 and page.locator("#poValVocab").count() == 1
          and page.locator("#poValComplexity").count() == 1,
          page.inner_text("#poOverallScore") + " " + page.inner_text("#poOverallGrade"))
    check("[iPhone] 리포트 집계(5턴·자연 2·교정 2·한국어 1)", page.inner_text("#poStatTurns") == "5"
          and page.inner_text("#poStatOk") == "2" and page.inner_text("#poStatFixed") == "2" and page.inner_text("#poStatKo") == "1",
          "/".join([page.inner_text("#poStatOk"), page.inner_text("#poStatFixed"), page.inner_text("#poStatKo")]))
    overflow(page, "[iPhone] 리포트")
    check("[iPhone] 자막 다시보기 10줄·문장별 듣기", page.locator(".po-sub").count() == 10
          and page.locator(".po-sub-tutor").count() == 5 and page.locator(".po-sub-my").count() == 5
          and page.locator("#poReplayPlay-t-0").count() == 1 and page.locator("#poReplayPlay-m-4").count() == 1
          and "✕ カードを払います" in page.inner_text("#poReplay"))
    check("[iPhone] 맞춤 복습 퀴즈 3문항", page.inner_text("#poQuizCount") == "1 / 3"
          and page.locator(".po-quiz-opt").count() == 4 and "신주쿠 가고 싶어요" in page.inner_text("#poQuizQ"))
    overflow(page, "[iPhone] 자막·퀴즈")
    if shots:
        # AI 리포트 · 자막 다시보기 · 맞춤 복습 퀴즈를 한 장에 담기 위해 잠시 긴 화면으로 캡처합니다.
        page.wait_for_timeout(2600)
        page.set_viewport_size({"width": 390, "height": 1840})
        page.wait_for_timeout(400)
        page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
        page.wait_for_timeout(280)
        page.screenshot(path=os.path.join(SHOT_DIR, "03-podo27-replay-quiz.png"))
        print("saved", os.path.join(SHOT_DIR, "03-podo27-replay-quiz.png"))
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(280)
    qz = page.evaluate("() => window.KingPodo27.debug().report.quiz")
    for ki, q in enumerate(qz):
        page.click("#poQuizOpt-%d" % q["answer"])
        page.wait_for_timeout(150)
        if ki == 0:
            check("[iPhone] 퀴즈 정답 피드백", page.locator("#poQuizFb").count() == 1 and "정답" in page.inner_text("#poQuizFb"))
        page.click("#poQuizNext")
        page.wait_for_timeout(150)
    check("[iPhone] 퀴즈 결과 3 / 3", page.locator("#poQuizResult").count() == 1 and page.inner_text("#poQuizScore") == "3 / 3"
          and page.evaluate("() => window.KingStore.podo27.stats().quizRight") == 3)
    page.click("#poSrsSave")
    page.wait_for_timeout(240)
    check("[iPhone] 복습 큐에 저장", page.locator("#poSrsSaved").count() == 1 and "3개" in page.inner_text("#poSrsSaved")
          and page.evaluate("() => window.KingStore.podo27.srsCount()") == 3, page.inner_text("#poSrsSaved"))
    overflow(page, "[iPhone] 퀴즈 결과")
    page.click("#poReportHub2")
    page.wait_for_timeout(260)
    check("[iPhone] 허브 복귀 — 지난 레슨·복습 큐·완료 1회", page.evaluate("() => window.KingPodo27.debug().view") == "hub"
          and page.locator("#poLastReplay").count() == 1 and page.locator("#poSrsCard").count() == 1
          and "3개" in page.inner_text("#poSrsCount") and "1회" in page.inner_text("#poHeroSessions"))
    page.click("#poLastReplay")
    page.wait_for_timeout(260)
    check("[iPhone] 지난 레슨 다시보기 복원", page.evaluate("() => window.KingPodo27.debug().view") == "report"
          and page.inner_text("#poStatTurns") == "5" and page.locator(".po-sub").count() == 10)
    page.click("#poReportHub")
    page.wait_for_timeout(240)

    # A4 핵심 표현 카드 인쇄 뷰
    page.click("#poPrintOpen")
    page.wait_for_timeout(300)
    check("[iPhone] A4 인쇄 뷰(핵심 표현 카드+따라 말하기)", page.evaluate("() => window.KingApp.__ui.view") == "podo27Print"
          and page.evaluate("() => document.body.getAttribute('data-screen')") == "podo27Print"
          and page.locator("#poPaper").count() == 1 and page.locator("#poPaperQuiz").count() == 1
          and page.locator(".po-tr").count() == 7 and page.locator(".po-qrow").count() == 6)
    overflow(page, "[iPhone] A4 인쇄 뷰")
    page.emulate_media(media="print")
    page.wait_for_timeout(200)
    st = page.evaluate("""() => {
      const g = s => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e);
        return { display: c.display, breakBefore: c.breakBefore || c.pageBreakBefore }; };
      return { top: g('#topbar'), nav: g('.po-print > .sheet-nav'), p1: g('#poPaper'), p2: g('#poPaperQuiz') };
    }""")
    check("[iPhone] 인쇄: 상단·버튼 숨김", st["top"]["display"] == "none" and st["nav"]["display"] == "none", st["nav"])
    check("[iPhone] 인쇄: 카드 2장 보임·따라 말하기 다음 장", st["p1"]["display"] != "none" and st["p2"]["display"] != "none"
          and st["p2"]["breakBefore"] == "page", st["p2"]["breakBefore"])
    page.emulate_media(media="screen")
    page.wait_for_timeout(160)
    page.click("#poPrintBack")
    page.wait_for_timeout(260)
    check("[iPhone] 인쇄 뷰 → 포도 허브 복귀", page.evaluate("() => window.KingApp.__ui.view") == "podo27"
          and page.evaluate("() => window.KingPodo27.debug().view") == "hub")
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(260)
    check("[iPhone] 오늘 배너 갱신(완료 1회)", "완료 1회" in page.inner_text("#poTodayBanner"), page.inner_text("#poTodayBanner"))
    overflow(page, "[iPhone] 오늘 복귀")
    check("[iPhone] 콘솔 에러 0", not errs, errs[:3])
    check("[iPhone] 페이지 예외 0", not perrs, perrs[:3])
    ctx.close()


def run_desktop(browser):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    errs, perrs = [], []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrs.append(str(e)))
    page.goto(BASE, wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(500)
    overflow(page, "[데스크톱 1440] 루트 홈")
    page.evaluate("() => { window.KingStore.resetAll(); window.KingPodo27.reset(); window.KingApp.openPodo27(); }")
    page.wait_for_timeout(320)
    check("[데스크톱 1440] 포도 허브", page.locator("#poHero").count() == 1 and page.locator(".po-course").count() == 4)
    overflow(page, "[데스크톱 1440] 포도 허브")
    page.click("#poPackEn")
    page.wait_for_timeout(220)
    overflow(page, "[데스크톱 1440] 영어 팩")
    page.click("#poCourse-en-news")
    page.wait_for_timeout(220)
    overflow(page, "[데스크톱 1440] 영어 강좌")
    page.click("#poMode1")
    page.wait_for_timeout(220)
    for qi in range(3):
        page.click("#poPrepQuick-%d" % qi)
        page.wait_for_timeout(110)
    overflow(page, "[데스크톱 1440] 1분 예습 완료")
    page.click("#poEnterPractice")
    page.wait_for_timeout(280)
    overflow(page, "[데스크톱 1440] 회화 1턴")
    page.fill("#poInput", "새 지하철 노선 기사를 읽었어요")
    page.click("#poSendBtn")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 영어 강좌 한국어 답변 → 화이트보드", page.locator("#poWbCard").count() == 1
          and "한국어" in page.inner_text("#poWbBadge") and page.inner_text("#poWbModel") == "Yes, I read an article about that recently.",
          page.inner_text("#poWbModel"))
    overflow(page, "[데스크톱 1440] 화이트보드")
    for turn in range(1, 5):
        page.click("#poNextTurn" if turn < 4 else "#poNextTurn")
        page.wait_for_timeout(200)
        q = page.evaluate("() => { const d = window.KingPodo27.debug(); const c = window.KING_PODO27.courseById(d.session.courseId); return c.scenario[d.session.idx].model.text; }")
        page.fill("#poInput", q)
        page.click("#poSendBtn")
        page.wait_for_timeout(200)
    page.click("#poFinish")
    page.wait_for_timeout(350)
    check("[데스크톱 1440] 완료 → 리포트·자막 10줄·퀴즈", page.evaluate("() => window.KingPodo27.debug().view") == "report"
          and page.locator(".po-sub").count() == 10 and page.locator(".po-quiz-opt").count() == 4)
    overflow(page, "[데스크톱 1440] 리포트")
    page.click("#poReportHub")
    page.wait_for_timeout(240)
    page.click("#poPrintOpen")
    page.wait_for_timeout(280)
    overflow(page, "[데스크톱 1440] A4 인쇄 뷰")
    check("[데스크톱 1440] 콘솔 에러 0", not errs, errs[:3])
    check("[데스크톱 1440] 페이지 예외 0", not perrs, perrs[:3])
    ctx.close()


BASE = LIVE_URL


def main():
    global BASE
    live = "--live" in sys.argv
    shots = "--shots" in sys.argv
    httpd = None
    if live:
        BASE = LIVE_URL
    else:
        httpd = start_local()
        BASE = "http://127.0.0.1:%d/" % LOCAL_PORT
    print("base:", BASE)
    if shots:
        os.makedirs(SHOT_DIR, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        run_mobile(browser, BASE, shots)
        run_desktop(browser)
        browser.close()
    if httpd is not None:
        httpd.shutdown()
    failed = [r for r in results if not r[1]]
    print("\n%d/%d passed" % (len(results) - len(failed), len(results)))
    if failed:
        print("실패:", *[r[0] + (" (" + r[2] + ")" if r[2] else "") for r in failed], sep="\n- ")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
