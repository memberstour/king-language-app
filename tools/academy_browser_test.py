#!/usr/bin/env python3
"""킹아카데미 브라우저 검사 — 아이폰 390×844 와 데스크톱 1280×800
사용: python3 tools/academy_browser_test.py [--shots]
검사 항목
  · 홈 대시보드(7과목 진도·점수, 30분 루틴)와 하단 탭
  · 국어 지문 읽기 체크 → 독해 5문항 → 결과 → 리포트
  · 과학 단원(개념·핵심 퀴즈·실험 예측), 사회 자료 읽기, 한국사 시대
  · 개뼈노트 3단계(떠올리기·키워드 연결·내 말로 설명)
  · 전 영역 자동출제 5/10/15 · A4 학습지(문제지·정답지, 인쇄 뷰 두 단)
  · 가로 넘침 0건, 콘솔 에러 0건 (모바일·데스크톱)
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
SHOT_DIR = os.path.join(os.path.dirname(ROOT), "downloads", os.environ.get("ACAD_SHOT_DIR", "king-academy-test"))
PORT = int(os.environ.get("ACAD_TEST_PORT", "8744"))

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


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(Quiet, directory=ROOT)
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

    def overflow(self, label):
        info = self.page.evaluate(OVERFLOW_JS)
        self.check("%s: 가로 넘침 %s" % (label, info["bad"]), not info["bad"])
        return info


def print_state(page, sels):
    return page.evaluate(
        """(sels) => sels.map(s => {
             const el = document.querySelector(s);
             if (!el) return { sel: s, found: false };
             const cs = getComputedStyle(el);
             return { sel: s, found: true, display: cs.display, columns: cs.columnCount, breakBefore: cs.breakBefore || cs.pageBreakBefore };
           })""", sels)


def view(page):
    return page.evaluate("() => window.KingAcademy.__ui.view")


def step_quiz(page, correct=True, limit=20):
    for _ in range(limit):
        if view(page) != "quiz":
            break
        run = page.evaluate("() => { const r = window.KingAcademy.run(); return r ? { idx: r.idx, n: r.items.length, ans: r.items[r.idx].answer, picked: r.picked } : null; }")
        if not run:
            break
        if run["picked"] is None:
            idx = run["ans"] if correct else (run["ans"] + 1) % 4
            page.click("#acOpt%d" % idx)
            page.wait_for_timeout(60)
        page.click("#acQuizNext")
        page.wait_for_timeout(80)


def main():
    shots = "--shots" in sys.argv
    os.makedirs(SHOT_DIR, exist_ok=True)
    httpd = serve()
    base = "http://127.0.0.1:%d" % PORT
    out_dir = os.path.join(os.path.dirname(ROOT), "downloads", "king-academy")

    with sync_playwright() as pw:
        browser = pw.chromium.launch()

        # ---------------- 모바일 390×844 ----------------
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR")
        page = ctx.new_page()
        console, perrors = [], []
        page.on("console", lambda m: console.append("%s @ %s" % (m.text, m.location.get("url"))) if m.type == "error" else None)
        page.on("pageerror", lambda e: perrors.append(str(e)))
        r = Runner(page)

        page.goto(base + "/academy/", wait_until="load")
        page.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
        page.wait_for_timeout(350)
        r.check("홈 화면", view(page) == "home", view(page))
        r.check("7과목 카드", page.locator(".ac-card").count() == 7, page.locator(".ac-card").count())
        r.check("오늘의 미션 카드", page.locator("#acMission").count() == 1)
        r.check("하단 탭 5개", page.locator(".ac-tab").count() == 5)
        r.check("전체 진도 링", page.locator(".ring").count() == 1)
        r.overflow("아카데미 홈")
        if shots:
            page.screenshot(path=os.path.join(out_dir, "01-home.png"), full_page=True)

        # 과목
        page.locator(".ac-tab").nth(1).click()
        page.wait_for_timeout(250)
        r.check("과목 화면", view(page) == "subjects", view(page))
        r.check("과목 8개(입문 포함)", page.locator(".ac-card").count() == 8, page.locator(".ac-card").count())
        r.overflow("과목 화면")
        if shots:
            page.screenshot(path=os.path.join(out_dir, "02-subjects.png"), full_page=True)

        # 국어 지문 → 독해 → 결과
        page.click("#acList-kor")
        page.wait_for_timeout(200)
        r.check("국어 학습관", view(page) == "subject" and page.locator(".ac-tool").count() >= 4, page.locator(".ac-tool").count())
        page.click("#acPassage-kor-p1")
        page.wait_for_timeout(200)
        r.check("지문 화면", view(page) == "passage")
        r.check("읽기 체크 3개", page.locator(".ac-check-row").count() == 3)
        r.overflow("국어 지문")
        page.click("#acMarkRead")
        page.wait_for_timeout(250)
        r.check("독해 5문항 시작", view(page) == "quiz" and page.locator(".ac-option").count() == 4)
        page.click("#acOpt0")
        page.wait_for_timeout(120)
        r.check("선택 잠금·해설", page.locator("#acVerdict").count() == 1)
        r.overflow("문제 풀이")
        if shots:
            page.screenshot(path=os.path.join(out_dir, "04-quiz.png"))
        step_quiz(page, correct=True)
        r.check("결과 화면", view(page) == "result", view(page))
        r.check("결과 점수", page.locator(".ac-rhero").count() == 1)
        r.overflow("결과 화면")

        # 리포트
        page.click("#acToReport")
        page.wait_for_timeout(300)
        r.check("리포트 화면", view(page) == "report")
        r.check("레이더 차트", page.locator(".ac-radar svg").count() == 1)
        r.check("과목별 막대 7개", page.locator(".ac-barrow").count() == 7, page.locator(".ac-barrow").count())
        r.check("오답노트", "오답노트" in page.inner_text("#main"))
        r.overflow("성장 리포트")

        # 개뼈노트 3단계
        page.locator(".ac-tab").nth(4).click()
        page.wait_for_timeout(250)
        r.check("개뼈노트 화면", view(page) == "gaeb")
        r.check("3단계 탭", page.locator(".ac-stepbtn").count() == 3)
        page.click("#acGaebSub-sci")
        page.wait_for_timeout(200)
        r.check("과학 주제 선택", page.evaluate("() => window.KingAcademy.__ui.gaeb.subject") == "sci")
        page.fill("#acRecallText", "물은 고체, 액체, 기체로 상태가 바뀐다. 얼음이 녹고 수증기가 된다.")
        r.overflow("개뼈노트 떠올리기")
        page.click("#acRecallSave")
        page.wait_for_timeout(250)
        r.check("키워드 단계", page.evaluate("() => window.KingAcademy.__ui.gaeb.step") == "link")
        nkeys = page.locator(".ac-key").count()
        r.check("핵심 키워드 칩", nkeys >= 5, nkeys)
        page.locator(".ac-key").first.click()
        page.click("#acKeyCheck")
        page.wait_for_timeout(200)
        r.check("빠뜨린 키워드 안내", page.locator("#acMissed").count() == 1)
        page.click("#acKeyNext")
        page.wait_for_timeout(200)
        page.fill("#acExplainText", "물은 온도에 따라 상태가 바뀌고, 얼음은 물보다 부피가 큽니다.")
        page.locator("#acGaebCheck0").check()
        page.click("#acExplainDone")
        page.wait_for_timeout(300)
        done = page.evaluate("() => window.KingAcadStore.gaebbyeoOf('sci').done")
        r.check("개뼈노트 저장", done is True, done)
        r.overflow("개뼈노트 설명")
        if shots:
            page.screenshot(path=os.path.join(out_dir, "03-gaebbyeo-report.png"), full_page=True)

        # 과학 단원 · 실험 예측
        page.locator(".ac-tab").nth(1).click()
        page.wait_for_timeout(200)
        page.click("#acList-sci")
        page.wait_for_timeout(200)
        r.check("과학 단원 4개", page.locator(".ac-row").count() == 4, page.locator(".ac-row").count())
        page.click("#acUnit-sci-u1")
        page.wait_for_timeout(250)
        r.check("개념 카드 5장", page.locator(".ac-concept").count() == 5, page.locator(".ac-concept").count())
        r.check("실험 예측 미리보기", page.locator(".ac-exp-row").count() == 3)
        r.overflow("과학 단원")
        page.click("#acUnitExp")
        page.wait_for_timeout(250)
        r.check("실험 예측 3문항", page.evaluate("() => window.KingAcademy.run().items.length") == 3)
        step_quiz(page, correct=True)
        r.check("실험 결과", view(page) == "result")

        # 사회 자료 읽기 · 한국사
        page.locator(".ac-tab").nth(1).click()
        page.wait_for_timeout(200)
        page.click("#acList-soc")
        page.wait_for_timeout(200)
        page.click("#acUnit-soc-u1")
        page.wait_for_timeout(200)
        page.click("#acUnitMat")
        page.wait_for_timeout(250)
        r.check("자료 읽기 지문 표시", page.locator("#acMaterial").count() == 1)
        r.overflow("사회 자료 읽기")
        page.evaluate("() => { window.KingAcademy.__ui.run = null; window.KingAcademy.__ui.view = 'subject'; window.KingAcademy.__ui.subject = 'hist'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("한국사 시대 6개", page.locator(".ac-row").count() == 6, page.locator(".ac-row").count())
        page.click("#acUnit-hist-e1")
        page.wait_for_timeout(250)
        r.check("시대 흐름 포인트", page.locator(".ac-pointlist li").count() == 3)
        r.overflow("한국사 시대")

        # 연동 과목
        page.evaluate("() => { window.KingAcademy.__ui.view = 'subject'; window.KingAcademy.__ui.subject = 'eng'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("영어 연동 카드", page.locator(".ac-app-open").count() == 1)
        r.check("연동 앱 주소", page.get_attribute(".ac-app-open", "href") == "../")
        page.click("#acSubQuiz")
        page.wait_for_timeout(250)
        r.check("영어 확인 10문항", page.evaluate("() => window.KingAcademy.run().items.length") == 10)
        step_quiz(page, correct=True)
        page.evaluate("() => { window.KingAcademy.__ui.run = null; window.KingAcademy.__ui.view = 'home'; window.KingAcademy.render(); }")

        # 평가 5·10·15
        page.locator(".ac-tab").nth(2).click()
        page.wait_for_timeout(250)
        r.check("평가 화면", view(page) == "exam")
        r.check("5·10·15 버튼", page.locator(".ac-exam-btn").count() == 3)
        page.click("#acExamGo15")
        page.wait_for_timeout(250)
        r.check("통합 15문항", page.evaluate("() => window.KingAcademy.run().items.length") == 15)
        subs = page.evaluate("() => { const s = {}; window.KingAcademy.run().items.forEach(i => s[i.subject] = 1); return Object.keys(s).length; }")
        r.check("7과목 고르게 출제", subs == 7, subs)
        step_quiz(page, correct=True)
        r.check("통합 평가 결과", view(page) == "result")
        r.check("평가 기록 저장", page.evaluate("() => window.KingAcadStore.exams().length") >= 1)

        # ---------------- 오늘의 미션 ----------------
        page.evaluate("() => { window.KingAcademy.__ui.view = 'home'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("홈 오늘의 미션 카드", page.locator("#acMission").count() == 1)
        r.check("미션 카드 4개", page.locator(".ac-mcard").count() == 4, page.locator(".ac-mcard").count())
        r.check("별·연속 학습 표시", page.locator(".ac-starline").count() == 1)
        r.overflow("오늘의 미션 카드")
        stars_before = page.evaluate("() => window.KingAcadStore.starsTotal()")
        page.click("#acMissionStart")
        page.wait_for_timeout(250)
        r.check("미션 문제 시작", view(page) == "quiz" and page.evaluate("() => !!window.KingAcademy.run().missionCard"))
        step_quiz(page, correct=True)
        r.check("미션 결과", view(page) == "result")
        done_cards = page.evaluate("() => window.KingAcademy.todayMission().cards.filter(c => c.done).length")
        r.check("미션 카드 완료", done_cards >= 1, done_cards)
        r.check("별 보상", page.evaluate("() => window.KingAcadStore.starsTotal()") > stars_before,
                page.evaluate("() => window.KingAcadStore.starsTotal()"))
        page.click("#acToHome")
        page.wait_for_timeout(250)
        page.evaluate("() => { window.KingAcademy.__ui.view = 'mission'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("미션 화면", view(page) == "mission")
        r.check("학년 칩 4개", page.locator("#acGrade-초3").count() == 1 and page.locator("#acGrade-초6").count() == 1)
        r.check("배지 8개", page.locator(".ac-badge").count() == 8, page.locator(".ac-badge").count())
        page.click("#acGoal-exam")
        page.wait_for_timeout(250)
        r.check("목표 변경", page.evaluate("() => window.KingAcademy.todayMission().goal") == "exam")
        r.overflow("오늘의 미션 화면")
        page.click("#acGoal-basic")
        page.wait_for_timeout(200)

        # ---------------- 교과 연계 문해력 ----------------
        page.evaluate("() => { window.KingAcademy.__ui.view = 'reading'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("문해력 8편", page.locator(".ac-row").count() == 8, page.locator(".ac-row").count())
        page.click("#acReading-rd-sci-1")
        page.wait_for_timeout(250)
        r.check("문해력 지문 화면", view(page) == "readingDetail")
        r.check("낱말 풀이", page.locator(".ac-word-row").count() == 2)
        r.overflow("문해력 지문")
        page.click("#acReadingQuiz")
        page.wait_for_timeout(250)
        r.check("문해력 3문항", page.evaluate("() => window.KingAcademy.run().items.length") == 3)
        step_quiz(page, correct=True)
        r.check("문해력 완료", view(page) == "result")
        r.check("문해력 기록", page.evaluate("() => window.KingAcademy.readingDone('rd-sci-1')") is True)

        # ---------------- 약점 클리닉 ----------------
        page.evaluate("""() => {
          const it = window.KingAcademy.items('sci-sci-u1-q1');
          window.KingAcadStore.recordItem(it, false);
          window.KingAcademy.__ui.view = 'home';
          window.KingAcademy.render();
        }""")
        page.wait_for_timeout(250)
        r.check("홈 TOP3 약점", page.locator(".ac-weak-row").count() >= 1, page.locator(".ac-weak-row").count())
        top_label = page.inner_text(".ac-weak-row .ac-weak-rank") if page.locator(".ac-weak-row").count() else ""
        r.check("TOP 표시", top_label.startswith("TOP"), top_label)
        page.click("#acWeak0")
        page.wait_for_timeout(250)
        r.check("클리닉 상세", view(page) == "clinic" and page.locator("#acLesson").count() == 1)
        r.check("처방 레슨 요약", len(page.inner_text("#acLesson")) > 40, len(page.inner_text("#acLesson")))
        r.check("확인 문제", page.locator("#acClinicQ").count() == 1)
        r.overflow("약점 클리닉 상세")
        # 정답으로 풀어 극복 완료
        for _ in range(8):
            if view(page) != "clinic" or page.evaluate("() => { const c = window.KingAcademy.clinic(); return !c || c.done; }"):
                break
            if page.locator("#acClinicVerdict").count() == 0:
                ans = page.evaluate("() => { const c = window.KingAcademy.clinic(); return c.items[c.idx].answer; }")
                page.click("#acClinicOpt%d" % ans)
                page.wait_for_timeout(120)
            page.click("#acClinicNext")
            page.wait_for_timeout(180)
        spot_done = page.evaluate("() => window.KingAcadStore.clinicOf('sci-sci-u1-c1').done")
        r.check("약점 극복 완료", spot_done is True, spot_done)
        r.check("완료 화면", page.locator("#acClinicDone").count() == 1)
        page.click("#acClinicNext")
        page.wait_for_timeout(250)
        r.check("클리닉 목록 복귀", view(page) == "clinic" and page.evaluate("() => !window.KingAcademy.clinic()"))
        r.overflow("약점 클리닉 목록")

        # ---------------- D-Day 챌린지 ----------------
        page.evaluate("() => { window.KingAcademy.__ui.view = 'home'; window.KingAcademy.render(); }")
        page.wait_for_timeout(200)
        page.click("#acDdayOpen")
        page.wait_for_timeout(250)
        r.check("D-Day 만들기", view(page) == "dday" and page.locator("#acDdayName").count() == 1)
        page.fill("#acDdayName", "2학기 기말고사")
        page.fill("#acDdayDate", page.evaluate("() => window.KingAcadStore.addDays(window.KingAcadStore.dateKey(), 12)"))
        page.click('[id="acDUnit-sci|sci-u1"]')
        page.wait_for_timeout(200)
        r.check("범위 단원 선택", "1단원" in page.inner_text("#main"))
        r.overflow("D-Day 만들기")
        page.click("#acDdayCreate")
        page.wait_for_timeout(300)
        r.check("챌린지 생성", page.evaluate("() => !!window.KingAcadStore.challengeGet()") is True)
        r.check("D-Day 히어로", page.locator(".ac-dhero").count() == 1)
        r.check("3단계 스테이지", page.locator(".ac-stage-row").count() == 3, page.locator(".ac-stage-row").count())
        r.check("진행률 0%", "0%" in page.inner_text(".ac-dhero"))
        r.overflow("D-Day 화면")
        page.click('[id="acStConcept-sci|sci-u1"]')
        page.wait_for_timeout(250)
        r.check("개념 화면", view(page) == "unit")
        page.click("#acConceptDone")
        page.wait_for_timeout(250)
        r.check("개념 단계 완료", page.evaluate("() => window.KingAcadStore.challengeGet().concepts['sci|sci-u1']") is True)
        page.evaluate("() => { window.KingAcademy.__ui.view = 'dday'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("진행률 33%", "33%" in page.inner_text(".ac-dhero"), page.inner_text(".ac-dhero").split("\n")[-1])
        page.click('[id="acStMaster-sci|sci-u1"]')
        page.wait_for_timeout(250)
        r.check("단원 마스터 퀴즈", page.evaluate("() => window.KingAcademy.run().ddayUnit") == "sci|sci-u1")
        step_quiz(page, correct=True)
        r.check("마스터 단계 완료", page.evaluate("() => window.KingAcadStore.challengeGet().masters['sci|sci-u1']") is True)
        page.evaluate("() => { window.KingAcademy.__ui.view = 'dday'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("진행률 67%", "67%" in page.inner_text(".ac-dhero"), page.inner_text(".ac-dhero").split("\n")[-1])
        if shots:
            page.screenshot(path=os.path.join(out_dir, "08-dday.png"), full_page=True)
        page.evaluate("() => { window.KingAcademy.__ui.view = 'clinic'; window.KingAcademy.__ui.clinicFilter = {subject:'sci', unit:'sci-u1'}; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("단원 클리닉 필터", "sci-u1" not in page.inner_text("#main") and "물의 상태 변화" in page.inner_text("#main"))
        r.overflow("단원별 클리닉")
        page.evaluate("() => { window.KingAcademy.__ui.clinicFilter = null; window.KingAcademy.__ui.view = 'home'; window.KingAcademy.render(); }")

        # A4 학습지
        page.evaluate("() => { window.KingAcademy.makeSheet(15); window.KingAcademy.__ui.view = 'print'; window.KingAcademy.render(); }")
        page.wait_for_timeout(300)
        r.check("A4 학습지 두 장", page.locator(".ac-paper").count() == 2, page.locator(".ac-paper").count())
        r.check("문제 15개", page.locator(".ac-pq").count() >= 15, page.locator(".ac-pq").count())
        r.check("화면 표식", page.evaluate("() => document.body.getAttribute('data-screen')") == "print")
        r.overflow("A4 학습지")
        page.emulate_media(media="print")
        page.wait_for_timeout(200)
        st = {x["sel"]: x for x in print_state(page, [".ac-top", ".ac-tabbar", ".ac-paper", ".ac-p2col"])}
        r.check("인쇄: 상단 숨김", st[".ac-top"]["display"] == "none", st[".ac-top"].get("display"))
        r.check("인쇄: 탭 숨김", st[".ac-tabbar"]["display"] == "none")
        r.check("인쇄: 학습지 보임", st[".ac-paper"]["display"] != "none", st[".ac-paper"].get("display"))
        r.check("인쇄: 두 단", st[".ac-p2col"]["columns"] == "2", st[".ac-p2col"].get("columns"))
        if shots:
            page.screenshot(path=os.path.join(out_dir, "06-print.png"), full_page=True)
        page.emulate_media(media="screen")
        page.wait_for_timeout(120)

        # 리포트 화면 캡처(정답 기록 후)
        page.evaluate("() => { window.KingAcademy.__ui.view = 'report'; window.KingAcademy.render(); }")
        page.wait_for_timeout(300)
        if shots:
            page.screenshot(path=os.path.join(out_dir, "05-report.png"), full_page=True)

        # ---------------- 플라토 독서토론논술 ----------------
        page.evaluate("() => { window.KingAcademy.__ui.view = 'home'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("플라토 홈 카드", page.locator("#acPlatoCard").count() == 1 and "플라토" in page.inner_text("#acPlatoCard"))
        r.check("플라토 시작 버튼", page.locator("#acPlatoStart").count() == 1)
        r.overflow("홈(플라토 카드)")
        page.click("#acPlatoList")
        page.wait_for_timeout(250)
        r.check("플라토 목록", view(page) == "plato" and page.locator(".pl-row").count() == 6, page.locator(".pl-row").count())
        r.overflow("플라토 목록")
        page.click("#acPlato-pl-1")
        page.wait_for_timeout(250)
        r.check("플라토 루프 허브", view(page) == "platoText" and page.locator(".pl-loop").count() == 3, page.locator(".pl-loop").count())
        r.overflow("플라토 루프 허브")
        if shots:
            page.screenshot(path=os.path.join(out_dir, "10-plato-loop.png"), full_page=True)
        page.click("#plLoopRead")
        page.wait_for_timeout(250)
        r.check("세 번 읽기 화면", view(page) == "platoRead" and page.locator(".pl-para").count() >= 3)
        r.check("세 번 읽기 탭", page.locator(".pl-steptab").count() == 3)
        r.overflow("세 번 읽기")
        page.fill("#plSum", "질문")
        page.click("#plStep1Go")
        page.wait_for_timeout(200)
        r.check("1독 짧으면 피드백", page.locator("#plStep1Fb").count() == 1)
        page.fill("#plSum", "소크라테스는 질문을 던져 사람들이 스스로 생각하게 했다")
        page.click("#plStep1Go")
        page.wait_for_timeout(250)
        r.check("1독 완료 → 2독", page.evaluate("() => window.KingAcadStore.platoGet('pl-1').read[0]") is True
                and page.evaluate("() => window.KingAcademy.__ui.plato.readStep") == 2)
        r.check("2독 근거 문제 표시", page.locator("#plStep2Card").count() == 1 and page.locator(".pl-ev").count() == 2)
        ev_ans = page.evaluate("() => window.KING_PLATO.texts[0].reading.step2.evidence.map(q => q.answer)")
        page.click("#plEv-0-%d" % ((ev_ans[0] + 1) % 4))
        page.wait_for_timeout(120)
        page.click("#plEv-1-%d" % ev_ans[1])
        page.wait_for_timeout(120)
        page.click("#plCheck-0")
        page.wait_for_timeout(120)
        page.fill("#plQuestion", "글쓴이는 왜 질문이 세상을 바꾼다고 했을까?")
        page.click("#plStep2Go")
        page.wait_for_timeout(200)
        r.check("2독 오답이면 아직", page.evaluate("() => window.KingAcadStore.platoGet('pl-1').read[1]") is False
                and page.locator("#plStep2Fb").count() == 1)
        page.click("#plEv-0-%d" % ev_ans[0])
        page.wait_for_timeout(150)
        page.click("#plStep2Go")
        page.wait_for_timeout(250)
        r.check("2독 완료 → 3독", page.evaluate("() => window.KingAcadStore.platoGet('pl-1').read[1]") is True)
        r.overflow("2독 화면")
        page.click("#plStance-0")
        page.wait_for_timeout(120)
        page.fill("#plView", "질문을 하면 스스로 이유를 찾게 되어 생각이 깊어지기 때문이다")
        page.click("#plStep3Go")
        page.wait_for_timeout(250)
        r.check("3독 완료", page.evaluate("() => window.KingAcadStore.platoGet('pl-1').read[2]") is True)
        r.check("세 번 읽기 → 토론 버튼", page.locator("#plToTalk").count() == 1)
        r.overflow("3독 화면")
        page.click("#plToTalk")
        page.wait_for_timeout(250)
        r.check("4단계 토론 화면", view(page) == "platoTalk" and page.locator(".pl-talk-stage").count() == 4)
        r.check("토론 첫 질문", "소크라테스" in page.inner_text("#plTalkQ"), page.inner_text("#plTalkQ")[:30])
        page.click("#plTalkHint")
        page.wait_for_timeout(150)
        r.check("토론 힌트", page.locator("#plTalkHintText").count() == 1)
        r.overflow("질문 토론")
        talk_answers = [
            "질문을 던졌어요",
            "스스로 생각하게 하고 당연한 것을 다시 보게 하는 질문이다",
            "찬성한다. 왜냐하면 질문을 하면 스스로 이유를 찾기 때문이다.",
            "나는 수업 시간에 왜 이 공식이 이렇게 되는지 묻고 싶다",
        ]
        for ti, ans in enumerate(talk_answers):
            page.fill("#plTalkInput", ans)
            page.click("#plTalkSend")
            page.wait_for_timeout(220)
            r.check("토론 %d번 대답 기록" % (ti + 1), page.locator(".pl-bubble").count() >= (ti + 1) * 2,
                    page.locator(".pl-bubble").count())
            if ti == 0:
                r.overflow("질문 토론 대화")
                if shots:
                    page.screenshot(path=os.path.join(out_dir, "11-plato-talk.png"), full_page=True)
        r.check("4단계 토론 완료", page.evaluate("() => window.KingAcadStore.platoGet('pl-1').talk.done") is True
                and page.locator("#plTalkDone").count() == 1)
        page.click("#plToWrite")
        page.wait_for_timeout(250)
        r.check("전략적 글쓰기 화면", view(page) == "platoWrite" and page.locator(".pl-steptab").count() == 3)
        page.click("#plKw-0")
        page.wait_for_timeout(120)
        page.fill("#plBrain", "질문은 스스로 생각하게 하므로 중요하다")
        page.click("#plWrite1Go")
        page.wait_for_timeout(200)
        r.check("생각 쓰기 → 형식 쓰기", page.locator("#plIntro").count() == 1 and page.locator("#plBody").count() == 1
                and page.locator("#plConclusion").count() == 1)
        r.overflow("형식 쓰기")
        page.fill("#plIntro", "좋은 질문은 사람을 바꾸고 세상을 바꾼다.")
        page.fill("#plBody", "소크라테스는 답을 주는 대신 질문을 던져 스스로 생각하게 했다. 왜냐하면 질문은 자신의 생각을 점검하게 하기 때문이다.")
        page.fill("#plConclusion", "따라서 우리는 궁금한 것을 묻고 실천해야 한다.")
        page.click("#plWrite2Go")
        page.wait_for_timeout(200)
        r.check("형식 쓰기 → 논술", page.locator("#plEssay").count() == 1)
        page.click("#plBringOutline")
        page.wait_for_timeout(150)
        r.check("틀에서 논술로 불러오기", len(page.input_value("#plEssay")) > 20, len(page.input_value("#plEssay")))
        strong_essay = ("좋은 질문은 사람을 바꾸고 세상을 바꾼다. 소크라테스는 답을 주는 대신 질문을 던져 사람들이 스스로 생각하게 했다. "
                        "왜냐하면 질문에 답하려면 자신의 생각을 점검해야 하기 때문이다. 첫째, 질문은 스스로 이유를 찾게 한다. "
                        "둘째, 질문은 다른 사람의 생각까지 움직여 변화를 만든다. 그러나 질문만 하고 실천하지 않으면 소용이 없다. "
                        "다른 관점에서는 질문이 시간을 낭비할 수 있다고 말하지만, 나는 질문이 토론을 깊게 만든다고 생각한다. "
                        "따라서 우리는 궁금한 것을 묻고 그 답을 실천해야 한다.")
        page.fill("#plEssay", strong_essay)
        page.click("#plWrite3Go")
        page.wait_for_timeout(300)
        r.check("루브릭 첨삭 카드", page.locator("#plRubric").count() == 1 and "점" in page.inner_text("#plTotal"), page.inner_text("#plTotal"))
        r.check("루브릭 4영역", page.locator(".pl-rub-row").count() == 4, page.locator(".pl-rub-row").count())
        r.check("강점·보완 코멘트", page.locator(".pl-strength").count() >= 1 and page.locator(".pl-improve").count() >= 1)
        r.check("문해력 리포트 저장", page.evaluate("() => window.KingAcadStore.platoGet('pl-1').done") is True)
        r.overflow("루브릭 첨삭")
        if shots:
            page.screenshot(path=os.path.join(out_dir, "12-plato-rubric.png"), full_page=True)
        page.click("#plToReport")
        page.wait_for_timeout(300)
        r.check("문해력 리포트 화면", view(page) == "platoReport" and page.locator("#plReportHero").count() == 1)
        r.check("리포트 레이더 SVG", page.locator(".pl-radar svg").count() == 1)
        r.check("리포트 4영역 카드", page.locator(".pl-score-card").count() == 4, page.locator(".pl-score-card").count())
        r.check("리포트 내 논술", page.locator("#plReportEssay").count() == 1 and "소크라테스" in page.inner_text("#plReportEssay"))
        r.overflow("문해력 리포트")
        if shots:
            page.screenshot(path=os.path.join(out_dir, "13-plato-report.png"), full_page=True)
        page.click("#plReportPrint")
        page.wait_for_timeout(300)
        r.check("플라토 A4 인쇄 화면", view(page) == "platoPrint" and page.locator(".ac-paper").count() == 1)
        r.check("플라토 인쇄 표식", page.evaluate("() => document.body.getAttribute('data-screen')") == "platoPrint")
        r.check("인쇄 지면 내용", "문해력 점수" in page.inner_text(".ac-paper") and "내 관점 논술" in page.inner_text(".ac-paper"))
        r.overflow("플라토 A4 인쇄")
        if shots:
            page.screenshot(path=os.path.join(out_dir, "14-plato-print.png"), full_page=True)
        page.emulate_media(media="print")
        page.wait_for_timeout(200)
        st = {x["sel"]: x for x in print_state(page, [".ac-top", ".ac-tabbar", ".ac-paper"])}
        r.check("플라토 인쇄: 상단 숨김", st[".ac-top"]["display"] == "none", st[".ac-top"].get("display"))
        r.check("플라토 인쇄: 탭 숨김", st[".ac-tabbar"]["display"] == "none")
        r.check("플라토 인쇄: 지면 보임", st[".ac-paper"]["display"] != "none", st[".ac-paper"].get("display"))
        page.emulate_media(media="screen")
        page.wait_for_timeout(150)
        page.click("#plPrintBack")
        page.wait_for_timeout(250)
        r.check("인쇄에서 리포트 복귀", view(page) == "platoReport")
        page.evaluate("() => { window.KingAcademy.__ui.view = 'home'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.check("홈 플라토 1/6 완료", "1 / 6" in page.inner_text("#acPlatoCard"), page.inner_text("#acPlatoCard")[:60])
        r.overflow("홈 플라토 완료")

        # v5 라이브에듀 3종 — 홈 카드·허브 연결과 각 화면 진입
        r.check("홈 v5 라이브에듀 카드", page.locator("#acLiveduCard").count() == 1 and "v5 라이브에듀 3종" in page.inner_text("#acLiveduCard"))
        r.check("v5 진입 버튼 3종", all(page.locator(s).count() == 1 for s in ["#acLvSocratic", "#acLvStudyType", "#acLvRecord", "#acLvOpen", "#acLvRecordPrint"]))
        page.click("#acLvOpen")
        page.wait_for_timeout(300)
        r.check("v5 허브 화면", view(page) == "livedu" and page.locator("#lvSummary").count() == 1 and page.locator(".cd-feature").count() == 3, view(page))
        r.overflow("v5 허브")
        page.click("#lvHubSo")
        page.wait_for_timeout(300)
        r.check("발문식 말하는 풀이 목록", view(page) == "liveduSo" and page.locator("#lvSoList .cd-row").count() == 19, page.locator("#lvSoList .cd-row").count())
        r.overflow("발문식 목록")
        page.click("#lvSo-lv-so-08")
        page.wait_for_timeout(300)
        r.check("발문식 3단계 화면", view(page) == "liveduSoTalk" and page.locator("#soInput").count() == 1 and page.locator(".lv-hintchip").count() == 3)
        page.click("#lvHint-0")
        page.wait_for_timeout(200)
        r.check("힌트 칩 이어 붙기", len(page.input_value("#soInput")) > 4, len(page.input_value("#soInput")))
        r.overflow("발문식 3단계")
        page.evaluate("() => window.KingAcademy.openLivedu()")
        page.wait_for_timeout(250)
        page.click("#lvHubType")
        page.wait_for_timeout(300)
        r.check("공부타입 진단 시작 화면", view(page) == "liveduType" and page.locator("#lvTypeIntro").count() == 1 and page.locator("#lvTypeStart").count() == 1)
        r.overflow("공부타입 진단 시작")
        page.evaluate("() => window.KingAcademy.openLivedu()")
        page.wait_for_timeout(250)
        page.click("#lvHubRecord")
        page.wait_for_timeout(300)
        r.check("생기부 셀프 점검 보드", view(page) == "liveduRecord" and page.locator("#lvRecProgress").count() == 1 and page.locator(".lv-rec-row").count() == 6)
        r.overflow("생기부 점검 보드")
        page.evaluate("() => { window.KingAcademy.__ui.view = 'home'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        r.overflow("홈 v5 카드")

        r.check("모바일 콘솔 에러 없음", not console, console[:3])
        r.check("모바일 페이지 예외 없음", not perrors, perrors[:3])
        ctx.close()

        # ---------------- 데스크톱 1280×800 ----------------
        ctx2 = browser.new_context(viewport={"width": 1280, "height": 800}, locale="ko-KR")
        p2 = ctx2.new_page()
        c2, e2 = [], []
        p2.on("console", lambda m: c2.append(m.text) if m.type == "error" else None)
        p2.on("pageerror", lambda e: e2.append(str(e)))
        r2 = Runner(p2)
        p2.goto(base + "/academy/", wait_until="load")
        p2.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
        p2.wait_for_timeout(350)
        r2.check("데스크톱 홈", view(p2) == "home")
        r2.overflow("데스크톱 홈")
        for i, name in [(1, "과목"), (2, "평가"), (3, "리포트"), (4, "개뼈노트"), (0, "홈")]:
            p2.locator(".ac-tab").nth(i).click()
            p2.wait_for_timeout(220)
            r2.check("데스크톱 %s 화면" % name, view(p2) in ("subjects", "exam", "report", "gaeb", "home"), view(p2))
            r2.overflow("데스크톱 %s" % name)
        p2.click("#acList-kor") if p2.locator("#acList-kor").count() else None
        p2.evaluate("() => { window.KingAcademy.__ui.view = 'subject'; window.KingAcademy.__ui.subject = 'kor'; window.KingAcademy.render(); }")
        p2.wait_for_timeout(220)
        r2.overflow("데스크톱 국어")
        if shots:
            p2.screenshot(path=os.path.join(out_dir, "07-desktop-home.png"))
        r2.check("데스크톱 콘솔 에러 없음", not c2, c2[:3])
        r2.check("데스크톱 페이지 예외 없음", not e2, e2[:3])
        ctx2.close()
        browser.close()

    httpd.shutdown()
    total = r.count + r2.count
    fails = r.fails + r2.fails
    print("\n%d/%d passed" % (total - len(fails), total))
    if fails:
        print("실패:", *fails, sep="\n- ")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
