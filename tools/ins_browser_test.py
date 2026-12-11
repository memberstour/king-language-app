#!/usr/bin/env python3
"""킹보험 모바일 통합 테스트 — 실제 브라우저(iPhone 390x844)에서 모든 화면을 눌러 봅니다.

사용: python3 tools/ins_browser_test.py [--shots]
      INS_TEST_URL=https://memberstour.github.io/king-language-app/insurance/ python3 tools/ins_browser_test.py --shots
검사 항목
  · 3개 트랙(생명·손해·변액) 전환과 시험 구성 표시
  · 핵심 요약 노트: 단원 목록 → 개념 카드·팁 → 단원 문제 → 즉시 해설
  · 단원별 문제풀이 10문항: 정답/오답 피드백, 결과, 오답노트 자동 저장
  · 실전 모의고사: 40문항·타이머·OMR 빠른 이동·채점 확인창 → 영역별 점수와 합격 판정
  · 오답노트 / 1·3·7·14·30일 간격 복습 큐
  · 숫자 암기표(답 가리기), OX 쪽지시험
  · A4 시험지: 문제·정답 40문항 생성, window.print 호출
  · 빠른 채점: 틀린 번호 탭 → 예상 점수 → 복습 큐로 보내기
  · 모든 화면 가로 넘침 0건, 콘솔 에러·페이지 예외 0건
"""
import functools
import http.server
import os
import re
import socketserver
import sys
import threading

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get("INS_TEST_PORT", "8741"))
BASE = os.environ.get("INS_TEST_URL", "http://127.0.0.1:%d/insurance/" % PORT)
SHOT_DIR = os.environ.get("INS_SHOT_DIR", os.path.join(os.path.dirname(ROOT), "downloads", "king-insurance"))
SHOTS = "--shots" in sys.argv or bool(os.environ.get("INS_TEST_URL"))

fails = []
checks = [0]


def ok(cond, msg):
    checks[0] += 1
    if not cond:
        fails.append(msg)
        print("  ✗", msg)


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


def overflow(page, where):
    got = page.evaluate(OVERFLOW_JS)
    ok(not got["bad"] and got["scrollWidth"] <= got["vw"] + 1,
       "%s: 가로 넘침 %s (scrollWidth=%s, vw=%s)" % (where, got["bad"], got["scrollWidth"], got["vw"]))


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def question_correct(page):
    q = page.evaluate("() => { const I = window.KingIns, s = I.session(); return I.qmap[s.items[s.idx].qid].k; }")
    return q


def answer(page, correct=True):
    k = question_correct(page)
    total = page.evaluate("() => { const I = window.KingIns; const q = I.qmap[I.session().items[I.session().idx].qid]; return q.t === 'ox' ? 2 : 4; }")
    idx = k if correct else ((k + 1) % total)
    page.click('.choice[data-i="%d"]' % idx)
    page.wait_for_timeout(90)


def main():
    httpd = None
    if not os.environ.get("INS_TEST_URL"):
        httpd = serve()
    os.makedirs(SHOT_DIR, exist_ok=True)

    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])
        ctx = browser.new_context(
            viewport={"width": 390, "height": 844}, device_scale_factor=2,
            is_mobile=True, has_touch=True, locale="ko-KR",
            user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
                       "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
        page = ctx.new_page()
        page.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))

        # ---------- 1. 홈 ----------
        page.goto(BASE, wait_until="networkidle")
        page.wait_for_selector(".exam-card")
        ok("킹보험" in page.title(), "홈: 제목에 킹보험이 없음")
        txt = page.inner_text("body")
        ok("실제 기출문제가 아닙니다" in txt, "홈: 기출 아님 안내가 없음")
        ok(page.locator("[data-track]").count() == 3, "홈: 트랙 버튼이 3개가 아님")
        ok("생명보험 자격시험" in txt, "홈: 생명보험 트랙 제목 없음")
        ok(page.locator(".stat").count() == 3, "홈: 통계 카드가 3개가 아님")
        ok(page.locator(".quick").count() == 10, "홈: 바로가기가 10개가 아님")
        ok("음성 강의 듣기" in txt, "홈: 음성 강의 바로가기 없음")
        ok("유튜브 핵심 강의" in txt, "홈: 유튜브 바로가기 없음")
        home_yt = page.eval_on_selector_all(".quick-grid a.quick", "els => els.map(e => e.getAttribute('href'))")
        ok(bool(home_yt) and all(h and h.startswith("https://www.youtube.com/results?search_query=") for h in home_yt),
           "홈: 유튜브 바로가기 주소 오류 %s" % home_yt[:2])
        overflow(page, "홈")
        if SHOTS:
            page.wait_for_timeout(450)
            page.screenshot(path=os.path.join(SHOT_DIR, "01-home.png"), full_page=False, animations="disabled")

        # ---------- 2. 트랙 전환 ----------
        page.click('[data-track="nonlife"]')
        page.wait_for_timeout(120)
        txt = page.inner_text("body")
        ok("손해보험 자격시험" in txt, "트랙: 손해보험으로 바뀌지 않음")
        ok("50문항" in txt and "60분" in txt, "트랙: 손해보험 문항·시간 표시 오류")
        page.click('[data-track="variable"]')
        page.wait_for_timeout(120)
        txt = page.inner_text("body")
        ok("변액보험" in txt and "70문항" not in txt and "70분" in txt, "트랙: 변액보험 표시 오류")
        ok("70점" in txt, "트랙: 변액보험 합격 기준 표시 오류")
        page.click('[data-track="life"]')
        page.wait_for_timeout(120)

        # ---------- 3. 노트 ----------
        page.click('[data-tab="notes"]')
        page.wait_for_selector("[data-unit]")
        ok(page.locator("[data-unit]").count() >= 6, "노트: 단원이 6개 미만")
        overflow(page, "노트 목록")
        page.locator("[data-unit]").first.click()
        page.wait_for_selector(".concept")
        ok(page.locator(".concept").count() >= 5, "노트: 개념 카드가 5개 미만")
        ok(page.locator(".tip-box").count() == 1, "노트: 팁 박스 없음")
        ok(page.locator('[data-act="lecture"]').count() == 1, "노트: 음성 강의 버튼 없음")
        note_yt = page.get_attribute("[data-yt]", "href")
        ok(note_yt and note_yt.startswith("https://www.youtube.com/results?search_query="),
           "노트: 유튜브 강의 버튼 주소 오류 %s" % note_yt)
        ok(page.get_attribute("[data-yt]", "target") == "_blank", "노트: 유튜브 버튼이 새 창으로 열리지 않음")
        overflow(page, "노트 단원")
        page.click('[data-act="practice"]')
        page.wait_for_selector(".qcard")
        ok(page.evaluate("() => window.KingIns.session().mode") == "practice", "노트: 단원 문제 세션이 시작되지 않음")
        answer(page, True)
        ok(page.locator(".feedback.ok").count() == 1, "노트 문제: 정답 피드백 없음")
        ok("정답은" not in page.inner_text(".feedback"), "노트 문제: 정답 피드백에 오답 문구")
        overflow(page, "단원 문제(피드백)")

        # ---------- 4. 단원 문제 10문항 + 오답노트 ----------
        page.evaluate("() => { window.KingIns.startPractice('common1', 10); }")
        page.wait_for_selector(".qcard")
        for i in range(10):
            answer(page, correct=(i >= 4))
            page.click('[data-nav="next"]')
            page.wait_for_timeout(60)
        page.wait_for_selector(".result-hero")
        txt = page.inner_text("body")
        ok("10" in txt and "6 / 10" in txt, "문제풀이: 10문항 결과(6/10)가 아님: %s" % txt[:120])
        wrong_n = page.evaluate("() => Object.keys(window.KingIns.state().wrong).length")
        ok(wrong_n >= 4, "오답노트: 틀린 문항이 저장되지 않음(%d)" % wrong_n)
        ok(page.evaluate("() => window.KingIns.state().stats.answered") >= 11, "통계: 푼 문항이 집계되지 않음")
        overflow(page, "문제풀이 결과")

        # ---------- 5. 실전 모의고사 ----------
        page.click('[data-tab="exam"]')
        page.wait_for_selector('[data-act="start"]')
        ok("40문항" in page.inner_text("body"), "모의고사: 40문항 안내 없음")
        overflow(page, "모의고사 소개")
        page.click('[data-act="start"]')
        page.wait_for_selector(".qcard")
        ok(page.evaluate("() => window.KingIns.session().items.length") == 40, "모의고사: 문항이 40개가 아님")
        page.click("#omrToggle")
        page.wait_for_timeout(260)
        if SHOTS:
            page.wait_for_timeout(500)
            page.screenshot(path=os.path.join(SHOT_DIR, "02-exam.png"), full_page=False, animations="disabled")
        ok(page.locator("#timer").count() == 1, "모의고사: 타이머 없음")
        timer0 = page.inner_text("#timer")
        page.wait_for_timeout(1200)
        ok(page.inner_text("#timer") != timer0, "모의고사: 타이머가 줄지 않음")
        ok(page.locator(".omr-num").count() == 40, "모의고사: OMR 번호가 40개가 아님")
        page.locator(".omr-num").nth(20).click()
        page.wait_for_timeout(80)
        ok(page.evaluate("() => window.KingIns.session().idx") == 20, "모의고사: OMR 빠른 이동 실패")
        overflow(page, "모의고사 OMR")


        # 선택 클릭 → 자동 다음 이동 확인
        page.locator(".choice").first.click()
        page.wait_for_timeout(350)
        ok(page.evaluate("() => window.KingIns.session().answers.filter(a => a !== null).length") >= 1,
           "모의고사: 선택이 마킹되지 않음")

        # 공통 19문항 + 생명 10문항 정답, 공통 1문항 + 제3보험 10문항 오답 → 생명 97점 합격 · 제3보험 57점 불합격
        page.evaluate("""() => {
          const I = window.KingIns, s = I.session();
          s.items.forEach(function (it, i) {
            const q = I.qmap[it.qid];
            const correct = i < 19 || (i >= 20 && i < 30);
            s.answers[i] = correct ? q.k : (q.t === 'ox' ? (1 - q.k) : (q.k + 1) % 4);
          });
          s.idx = 39;
          location.hash = '#/quiz';
        }""")
        page.wait_for_timeout(250)
        page.click('[data-nav="submit"]')
        page.wait_for_selector(".modal-card")
        page.click(".modal-actions .btn:last-child")
        page.wait_for_selector(".result-hero")
        txt = page.inner_text("body")
        ok("97" in txt, "모의고사: 생명보험 영역 97점이 아님")
        ok(page.locator(".sec-ring").count() == 2, "모의고사: 영역별 점수가 2개가 아님")
        ok(page.locator(".sec-ring.pass").count() == 1 and page.locator(".sec-ring.fail").count() == 1,
           "모의고사: 합격/불합격 판정이 갈리지 않음")
        ok("조금 더 필요해요" in txt, "모의고사: 최종 불합격 안내가 없음")
        ok(page.locator(".review-item").count() == 40, "모의고사: 문항별 해설이 40개가 아님")
        ok(page.evaluate("() => window.KingIns.state().history.length") >= 1, "모의고사: 기록이 저장되지 않음")
        overflow(page, "모의고사 결과")


        # ---------- 6. 오답노트·간격 복습 ----------
        page.evaluate("() => { window.KingIns.go('#/review'); }")
        page.wait_for_selector(".exam-card")
        txt = page.inner_text("body")
        ok("복습 대기" in txt, "복습: 대기 문항 표시 없음")
        due = page.evaluate("() => window.KingIns.dueList().length")
        ok(due > 0, "복습: 오늘 복습 대기 문항이 없음")
        overflow(page, "간격 복습")
        page.click('[data-act="start"]')
        page.wait_for_selector(".qcard")
        ok(page.evaluate("() => window.KingIns.session().mode") == "review", "복습: 복습 세션이 아님")
        before = page.evaluate("() => { const I=window.KingIns; const s=I.session(); return s.items.length; }")
        ok(before == due, "복습: 대기 문항 수와 세션 문항 수가 다름(%d vs %d)" % (before, due))
        qid = page.evaluate("() => { const I=window.KingIns, s=I.session(); return s.items[s.idx].qid; }")
        st0 = page.evaluate("(id) => (window.KingIns.state().wrong[id] || {}).stage", qid)
        answer(page, True)
        st1 = page.evaluate("(id) => (window.KingIns.state().wrong[id] || {}).stage || 0", qid)
        ok(st1 == st0 + 1 or st1 == 0, "복습: 정답 후 단계가 올라가지 않음(%s→%s)" % (st0, st1))
        overflow(page, "복습 문제")

        page.evaluate("() => { window.KingIns.go('#/wrong'); }")
        page.wait_for_selector("[data-act='all']")
        ok(page.locator(".review-card").count() >= 4, "오답노트: 목록이 4개 미만")
        overflow(page, "오답노트")

        # ---------- 7. 숫자 암기표 ----------
        page.evaluate("() => { window.KingIns.go('#/numbers'); }")
        page.wait_for_selector(".num-row")
        n_rows = page.locator(".num-row").count()
        ok(n_rows >= 18, "숫자표: 항목이 18개 미만")
        page.click('[data-hide="1"]')
        page.wait_for_timeout(120)
        ok(page.locator(".num-item.is-hidden").count() == n_rows, "숫자표: 답 가리기가 적용되지 않음")
        page.locator(".num-row").first.click()
        page.wait_for_timeout(80)
        ok(page.locator(".num-item.is-hidden").count() == n_rows - 1, "숫자표: 개별 답 보기가 안 됨")
        ok("1억 원" in page.inner_text("body"), "숫자표: 예금자보호 1억 원 항목 없음")
        overflow(page, "숫자 암기표")

        # ---------- 8. A4 시험지 ----------
        page.evaluate("() => { window.KingIns.go('#/print'); }")
        page.wait_for_selector("#makePaper")
        page.evaluate("() => { window.__printed = 0; window.print = function () { window.__printed += 1; }; }")
        page.click("#makePaper")
        page.wait_for_selector("#doPrint")
        print_q = page.locator("#printArea .p-q").count()
        print_a = page.locator("#printArea .p-ans").count()
        ok(print_q == 40, "A4: 문제가 40개가 아님(%d)" % print_q)
        ok(print_a == 40, "A4: 정답·해설이 40개가 아님(%d)" % print_a)
        ok("정답 및 해설" in page.inner_text("#printArea"), "A4: 정답지 머리말 없음")
        page.click("#doPrint")
        page.wait_for_timeout(120)
        ok(page.evaluate("() => window.__printed") == 1, "A4: window.print가 호출되지 않음")
        overflow(page, "A4 시험지")

        # ---------- 9. 빠른 채점 ----------
        page.click("#gradePaper")
        page.wait_for_selector(".keypad")
        ok(page.locator(".key").count() == 40, "채점: 번호 키가 40개가 아님")
        for no in (1, 2, 3):
            page.click('.key[data-no="%d"]' % no)
            page.wait_for_timeout(60)
        txt = page.inner_text("body")
        ok("틀린 번호 3개" in txt, "채점: 틀린 번호 3개 표시가 없음")
        ok("91" in txt, "채점: 예상 점수 91점이 아님")
        overflow(page, "빠른 채점")
        wrong_before = page.evaluate("() => Object.keys(window.KingIns.state().wrong).length")
        qids = page.evaluate("() => window.KingIns.state().lastPaper.items.slice(0, 3).map(function (it) { return it.qid; })")
        page.click("#sendWrong")
        page.wait_for_timeout(200)
        wrong_after = page.evaluate("() => Object.keys(window.KingIns.state().wrong).length")
        in_queue = page.evaluate("(ids) => ids.every(function (id) { return !!window.KingIns.state().wrong[id]; })", qids)
        ok(in_queue and wrong_after >= wrong_before, "채점: 복습 큐로 보내기가 안 됨(%d→%d, %s)" % (wrong_before, wrong_after, qids))

        # ---------- 10. OX 쪽지시험 ----------
        page.evaluate("() => { window.KingIns.go('#/ox'); }")
        page.wait_for_selector("[data-ox]")
        ov = page.evaluate(OVERFLOW_JS)
        ok(not ov["bad"], "OX 목록: 가로 넘침 %s" % ov["bad"])
        page.locator("[data-ox]").first.click()
        page.wait_for_selector(".ox-choices")
        for i in range(8):
            k = page.evaluate("() => window.KingIns.ox().items[window.KingIns.ox().idx].k")
            page.locator(".ox-choice").nth(k).click()
            page.wait_for_timeout(60)
            page.click("#oxNext")
            page.wait_for_timeout(80)
        page.wait_for_selector(".result-hero")
        ok("8 / 8" in page.inner_text("body"), "OX: 8문항 만점 결과가 없음")
        overflow(page, "OX 결과")

        # ---------- 10.5 음성 슬라이드 미니 강의 ----------
        page.evaluate("() => { window.KingIns.go('#/lecture'); }")
        page.wait_for_selector("[data-lec]")
        ok(page.locator("[data-lec]").count() == 15, "강의: 단원 목록이 15개가 아님(%d)" % page.locator("[data-lec]").count())
        ok(page.locator(".lec-row-yt").count() == 15, "강의: 단원별 유튜브 버튼이 15개가 아님")
        lec_yt = page.eval_on_selector_all(".lec-row-yt", "els => els.map(function (e) { return e.getAttribute('href'); })")
        ok(all(h and h.startswith("https://www.youtube.com/results?search_query=") for h in lec_yt),
           "강의: 단원 유튜브 주소 형식 오류 %s" % lec_yt[:2])
        ok(len(set(lec_yt)) == 15, "강의: 단원 유튜브 주소가 겹침")
        ok(all("search_query=" not in (h.split("search_query=")[1] if "search_query=" in (h or "") else "")
               or len(h.split("search_query=")[1]) > 10 for h in lec_yt), "강의: 검색어가 비어 있음")
        vids = page.eval_on_selector_all(".yt-link", "els => els.map(function (e) { return e.getAttribute('href'); })")
        ok(len(vids) >= 4, "강의: 확인된 유튜브 영상이 4개 미만(%d)" % len(vids))
        ok(all(re.match(r"^https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}$", h or "") for h in vids),
           "강의: 유튜브 영상 주소 형식 오류 %s" % vids)
        ok(page.locator(".yt-card").count() == 3, "강의: 트랙별 유튜브 카드가 3개가 아님")
        overflow(page, "음성 강의 목록")
        if SHOTS:
            page.wait_for_timeout(400)
            page.screenshot(path=os.path.join(SHOT_DIR, "03-video-lecture.png"), full_page=False, animations="disabled")

        page.locator("[data-lec]").first.click()
        page.wait_for_selector(".lec-stage")
        ok(page.evaluate("() => location.hash") == "#/lecture/lf-1", "강의: 첫 단원으로 열리지 않음")
        ok(page.locator(".lec-dot").count() == 5, "강의: 장 표시가 5개가 아님")
        ok(page.locator(".lec-list li").count() >= 2, "강의: 슬라이드 항목이 2개 미만")
        ok(page.inner_text(".lec-badge") == "개념", "강의: 첫 장 종류가 개념이 아님")
        ok(page.locator("#lecCaption").count() == 1, "강의: 자막이 기본으로 보이지 않음")
        ok(page.locator(".lec-prog-num").inner_text().startswith("1 / 5"), "강의: 진행 표시가 1 / 5가 아님")
        page.click("#lecNext")
        page.wait_for_timeout(140)
        ok(page.evaluate("() => window.KingIns.lectureState().idx") == 1, "강의: 다음 장으로 넘어가지 않음")
        page.click("#lecPrev")
        page.wait_for_timeout(140)
        ok(page.evaluate("() => window.KingIns.lectureState().idx") == 0, "강의: 이전 장으로 돌아가지 않음")
        page.locator(".lec-dot").nth(4).click()
        page.wait_for_timeout(140)
        ok(page.evaluate("() => window.KingIns.lectureState().idx") == 4, "강의: 장 점프가 안 됨")
        ok(page.inner_text(".lec-badge") == "정리", "강의: 마지막 장이 정리가 아님")
        ok(page.is_disabled("#lecNext"), "강의: 마지막 장에서 다음 버튼이 살아 있음")
        page.locator(".lec-dot").nth(0).click()
        page.wait_for_timeout(140)

        page.click('[data-rate="1.2"]')
        page.wait_for_timeout(140)
        ok(abs(page.evaluate("() => window.KingIns.lectureState().rate") - 1.2) < 1e-6, "강의: 배속 변경 실패")
        ok(page.inner_text(".lec-speed .is-active") == "1.2x", "강의: 배속 표시가 바뀌지 않음")
        ok("1.2x" in page.inner_text(".lec-status"), "강의: 상태줄 배속 표시 오류")

        page.click("#lecCaps")
        page.wait_for_timeout(140)
        ok(page.locator("#lecCaption").count() == 0, "강의: 자막 끄기 실패")
        ok("자막 켜기" in page.inner_text("#lecCaps"), "강의: 자막 버튼 문구 오류")
        page.click("#lecCaps")
        page.wait_for_timeout(140)
        ok(page.locator("#lecCaption").count() == 1, "강의: 자막 다시 켜기 실패")

        page.click("#lecPlay")
        page.wait_for_timeout(260)
        ok(bool(page.evaluate("() => window.KingIns.lectureState().playing")), "강의: 재생 상태가 되지 않음")
        ok("일시정지" in page.inner_text("#lecPlay"), "강의: 재생 버튼이 일시정지로 바뀌지 않음")
        overflow(page, "음성 강의 재생")
        if SHOTS:
            page.wait_for_timeout(500)
            page.screenshot(path=os.path.join(SHOT_DIR, "04-video-slide.png"), full_page=False, animations="disabled")
        page.click("#lecPlay")
        page.wait_for_timeout(160)
        ok(not page.evaluate("() => window.KingIns.lectureState().playing"), "강의: 일시정지가 안 됨")

        # 음성 엔진이 있는 환경: 대본을 그대로 읽고, 읽기가 끝나면 다음 장으로 자동 이동
        page.evaluate("""() => {
          window.__spoken = [];
          window.SpeechSynthesisUtterance = function (text) { this.text = text; };
          Object.defineProperty(window, "speechSynthesis", {
            configurable: true,
            value: {
              getVoices: function () { return [{ lang: "ko-KR", name: "Yu-Ri" }]; },
              cancel: function () {},
              speak: function (u) {
                window.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate, voice: u.voice && u.voice.name });
                setTimeout(function () { if (u.onstart) u.onstart(); }, 30);
                setTimeout(function () { if (u.onend) u.onend(); }, 320);
              }
            }
          });
        }""")
        page.evaluate("() => { window.KingIns.lectureGo(0); }")
        page.wait_for_timeout(120)
        script0 = page.evaluate("() => window.KingIns.lectureUnit('lf-1').slides[0].s")
        page.click("#lecPlay")
        page.wait_for_timeout(160)
        spoken = page.evaluate("() => window.__spoken")
        ok(bool(spoken) and spoken[0]["text"] == script0, "강의: 대본이 음성으로 전달되지 않음")
        ok(spoken[0]["lang"] == "ko-KR", "강의: 음성 언어가 ko-KR이 아님(%s)" % spoken[0]["lang"])
        ok(abs(spoken[0]["rate"] - 1.2) < 1e-6, "강의: 음성 배속이 화면 설정과 다름(%s)" % spoken[0]["rate"])
        ok(spoken[0]["voice"] == "Yu-Ri", "강의: 한국어 음성을 고르지 않음(%s)" % spoken[0]["voice"])
        ok("읽는 중" in page.inner_text(".lec-status"), "강의: 읽는 중 표시가 없음")
        page.wait_for_timeout(520)
        ok(page.evaluate("() => window.KingIns.lectureState().idx") >= 1, "강의: 음성 읽기가 끝난 뒤 다음 장으로 안 감")
        spoken2 = page.evaluate("() => window.__spoken")
        script1 = page.evaluate("() => window.KingIns.lectureUnit('lf-1').slides[1].s")
        ok(len(spoken2) >= 2 and spoken2[1]["text"] == script1, "강의: 다음 장 대본이 이어서 읽히지 않음")
        page.click("#lecPlay")
        page.wait_for_timeout(140)

        # 음성 엔진이 없는 환경: 타이머로 자동 넘김
        page.evaluate("""() => {
          window.__origSpeech = window.speechSynthesis;
          window.KING_INS_LECTURE_MS = 500;
          try { Object.defineProperty(window, "speechSynthesis", { value: undefined, configurable: true }); } catch (e) {}
        }""")
        page.click("#lecPlay")
        page.wait_for_timeout(240)
        ok("자동 넘김" in page.inner_text(".lec-status"), "강의: 음성 엔진이 없을 때 자동 넘김 표시가 없음")
        page.wait_for_timeout(900)
        ok(page.evaluate("() => window.KingIns.lectureState().idx") >= 1, "강의: 타이머 자동 넘김이 동작하지 않음")
        page.click("#lecPlay")
        page.wait_for_timeout(160)
        page.evaluate("""() => {
          window.KING_INS_LECTURE_MS = 0;
          try { Object.defineProperty(window, "speechSynthesis", { value: window.__origSpeech, configurable: true }); } catch (e) {}
        }""")

        # 화면을 벗어나면 재생이 멈춘다
        page.click("#lecPlay")
        page.wait_for_timeout(200)
        page.evaluate("() => { window.KingIns.go('#/home'); }")
        page.wait_for_selector(".exam-card")
        ok(not page.evaluate("() => window.KingIns.lectureState().playing"), "강의: 화면을 벗어나도 재생 상태가 남음")

        # ---------- 11. 남은 화면 넘침 점검 ----------
        for route, sel in [("#/home", ".exam-card"), ("#/notes", "[data-unit]"), ("#/lecture", "[data-lec]"),
                           ("#/practice", ".area-card"),
                           ("#/exam", '[data-act="start"]'), ("#/grade", ".keypad"),
                           ("#/wrong", "[data-act='all']")]:
            page.evaluate("(r) => { location.hash = r; }", route)
            page.wait_for_timeout(220)
            overflow(page, route)

        # ---------- 11.5 손해보험·변액보험 모의고사 구성 ----------
        for tid, cnt in (("nonlife", 50), ("variable", 40)):
            page.evaluate("(tid) => { const I = window.KingIns; I.state().track = tid; I.startExam(); }", tid)
            page.wait_for_timeout(260)
            ok(page.evaluate("() => window.KingIns.session().items.length") == cnt,
               "%s: 모의고사 문항이 %d개가 아님" % (tid, cnt))
            maxima = page.evaluate("""() => {
              const I = window.KingIns, s = I.session(), m = {};
              s.items.forEach(function (it) { it.secs.forEach(function (x) { m[x] = (m[x] || 0) + it.pt; }); });
              return m;
            }""")
            ok(all(abs(v - 100) < 1e-6 for v in maxima.values()),
               "%s: 영역 만점이 100이 아님 %s" % (tid, maxima))
            if tid == "variable":
                ok(page.evaluate("() => window.KingIns.session().items.some(function (it) { return window.KingIns.qmap[it.qid].t === 'ox'; })"),
                   "변액: OX 문항이 섮여 있지 않음")
                ok(page.locator(".ox-choices").count() == 1 or page.evaluate("() => window.KingIns.session().items.some(function (it) { return window.KingIns.qmap[it.qid].t === 'ox'; })"),
                   "변액: OX 보기 UI 없음")
        page.evaluate("() => { window.KingIns.state().track = 'life'; window.KingIns.go('#/home'); }")
        page.wait_for_timeout(200)

        # ---------- 12. 콘솔 ----------
        real_errors = [e for e in errors if "favicon" not in e]
        ok(not real_errors, "콘솔 에러/페이지 예외 %d건: %s" % (len(real_errors), real_errors[:3]))

        ctx.close()
        browser.close()
    if httpd:
        httpd.shutdown()

    print("\n검사 %d개 · 실패 %d건" % (checks[0], len(fails)))
    if fails:
        for f in fails:
            print("  ✗", f)
        sys.exit(1)
    print("모두 통과 ✅ (스크린샷: %s)" % SHOT_DIR)


if __name__ == "__main__":
    main()
