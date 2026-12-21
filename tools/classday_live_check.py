#!/usr/bin/env python3
"""킹아카데미 🏫 클래스데이(Classday) 전과목 팩 로컬/라이브 점검

  · HTTP 200 · 콘솔 에러 0 · 페이지 예외 0 · 가로 넘침 0 (아이폰 390×844 + 데스크톱 1440×900)
  · 서비스 워커 캐시: 루트 kinglingo-v30 · 아카데미 kinglingo-academy-v4
  · ① 전과목 '쌍둥이 문항 & 유사문제' 엔진 (선택 → 즉석 생성 → 정답·해설·유형 태그 → 다른 변형으로 또 풀기 → 결과)
  · ② '백지테스트' (25단원 목록 → 직접 쓰기 + 키워드 블록 → 자동 채점 → 모범 백지 노트) & 1:1 밀착 코칭 리포트
  · ③ '온라인 관리형 독서실' 집중 타이머 + 오늘의 전과목 미션 + 누적 시간, A4 쌍둥이 오답 학습지(2장·두 단 인쇄)
  · 킹링고 오늘 화면의 '🏫 클래스데이 전과목 팩' 배너 · 더 배우기 타일 → /academy/#classday 진입

사용:
  python3 tools/classday_live_check.py               # 로컬(저장소를 직접 서빙)
  python3 tools/classday_live_check.py --live        # 깃허브 페이지 라이브
  python3 tools/classday_live_check.py --live --shots  # downloads/kingacademy-classday/ 핵심 스크린샷 저장
"""
import functools
import http.server
import os
import re
import socketserver
import sys
import threading
import urllib.request

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE_URL = os.environ.get("LIVE_ROOT", "https://memberstour.github.io/king-language-app/")
LOCAL_PORT = int(os.environ.get("CLASSDAY_PORT", "8798"))
SHOT_DIR = os.environ.get("CLASSDAY_SHOT_OUT", "/workspace/downloads/kingacademy-classday")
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
    results.append((name, bool(ok), str(extra)))
    print(("[PASS] " if ok else "[FAIL] ") + name + ("  (" + str(extra) + ")" if extra != "" else ""))


def no_overflow(page, label):
    info = page.evaluate(OVERFLOW_JS)
    check(label + ": 가로 넘침 0", not info["bad"], "%d/%d %s" % (info["scrollWidth"], info["vw"], info["bad"]))
    return info


def http_status(url):
    try:
        req = urllib.request.Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "classday-check"})
        with urllib.request.urlopen(req, timeout=40) as r:
            return r.status, len(r.read())
    except Exception as e:  # noqa: BLE001
        return 0, str(e)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_local():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", LOCAL_PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def ac_view(page):
    return page.evaluate("() => window.KingAcademy.__ui.view")


def print_state(page, sels):
    return page.evaluate(
        """(sels) => sels.map(s => {
             const el = document.querySelector(s);
             if (!el) return { sel: s, found: false };
             const cs = getComputedStyle(el);
             return { sel: s, found: true, display: cs.display, columns: cs.columnCount };
           })""", sels)



def tall_shot(page, path, height=2300):
    """아이폰 폭 390 그대로 두고 화면 높이만 늘려 한 장에 담습니다(내부 스크롤 컨테이너 대응)."""
    page.set_viewport_size({"width": 390, "height": height})
    page.wait_for_timeout(280)
    page.screenshot(path=path, full_page=True)
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(180)

def run_mobile(browser, base, shots):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
    page = ctx.new_page()
    console, perrors = [], []
    page.on("console", lambda m: console.append("%s @ %s" % (m.text, m.location.get("url"))) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrors.append(str(e)))

    # ---------- 아카데미 ----------
    page.goto(base + "academy/", wait_until="load")
    page.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
    page.wait_for_timeout(350)
    check("아카데미 홈 로드", ac_view(page) == "home", ac_view(page))
    check("서비스 워커 캐시 kinglingo-academy-v4",
          page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('kinglingo-academy-v4') >= 0)"))
    check("classday.js 서빙(전역 KingClassday)",
          page.evaluate("() => typeof window.KingClassday === 'object' && typeof window.KingClassday.generateForItem === 'function'"))
    check("홈 클래스데이 카드", page.locator("#acClassdayCard").count() == 1
          and "클래스데이 전과목 팩" in page.inner_text("#acClassdayCard"))
    check("홈 카드 진입 버튼 3종", page.locator("#acCdTwin").count() == 1 and page.locator("#acCdBlank").count() == 1
          and page.locator("#acCdStudy").count() == 1 and page.locator("#acClassdayOpen").count() == 1)
    no_overflow(page, "아카데미 홈(클래스데이 카드)")

    page.click("#acClassdayOpen")
    page.wait_for_timeout(300)
    check("클래스데이 허브", ac_view(page) == "classday" and page.locator("#cdSummary").count() == 1, ac_view(page))
    check("허브 기능 카드 3종", page.locator(".cd-feature").count() == 3, page.locator(".cd-feature").count())
    check("허브 7과목 확장 안내", "국어·영어·수학·과학·사회·한자·한국사" in page.inner_text("#main"))
    no_overflow(page, "클래스데이 허브")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "06-classday-hub.png"), 1900)

    # ---------- ① 쌍둥이 문항 ----------
    page.click("#cdHubTwinPick")
    page.wait_for_timeout(300)
    check("쌍둥이 선택 화면", ac_view(page) == "classdayTwin", ac_view(page))
    check("과목 필터 8개(전체+7)", page.locator(".ac-chip").count() == 8, page.locator(".ac-chip").count())
    page.click("#cdSub-math")
    page.wait_for_timeout(220)
    check("수학 단원 목록 표시", page.locator(".cd-row").count() >= 1 and "수학" in page.inner_text("#main"),
          page.locator(".cd-row").count())
    no_overflow(page, "쌍둥이 선택(수학)")
    page.click("#cdUnitPick-0")
    page.wait_for_timeout(300)
    check("쌍둥이 풀이 화면", ac_view(page) == "classdayRun" and page.locator("#cdRunQ").count() == 1, ac_view(page))
    check("쌍둥이 문항 태그(쌍둥이/유사)", any(t in page.inner_text("#cdRunKind") for t in ("쌍둥이 문항", "유사 문항")),
          page.inner_text("#cdRunKind"))
    tag_text = page.inner_text("#cdRunTag")
    check("유형 태그(개념·원리·응용)", any(t in tag_text for t in ("개념", "원리", "응용")), tag_text)
    check("원본 문항 표시", "원본:" in page.inner_text("#cdRunSource"), page.inner_text("#cdRunSource")[:30])
    check("4지선다 보기 4개", page.locator(".ac-option").count() == 4, page.locator(".ac-option").count())
    ans = page.evaluate("() => { const r = window.KingAcademy.classdayUI().twin; return r.list[r.idx].answer; }")
    page.click("#cdRunOpt%d" % ans)
    page.wait_for_timeout(200)
    check("정답 판정·해설·변형 포인트", page.locator("#cdRunVerdict").count() == 1 and page.locator(".ac-verdict.is-good").count() == 1
          and "변형 포인트" in page.inner_text("#cdRunNote"), page.inner_text("#cdRunVerdict")[:40].replace("\n", " "))
    check("쌍둥이 정답 기록 저장", page.evaluate("() => window.KingAcadStore.classdayTwinStats().tries") >= 1,
          page.evaluate("() => window.KingAcadStore.classdayTwinStats().tries"))
    no_overflow(page, "쌍둥이 문항 화면")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "01-twin-questions.png"), 1700)

    before_id = page.evaluate("() => window.KingAcademy.classdayUI().twin.list[window.KingAcademy.classdayUI().twin.idx].id")
    page.click("#cdRunRegen")
    page.wait_for_timeout(220)
    after_id = page.evaluate("() => window.KingAcademy.classdayUI().twin.list[window.KingAcademy.classdayUI().twin.idx].id")
    check("다른 쌍둥이로 또 풀기(재생성)", before_id != after_id and page.locator("#cdRunVerdict").count() == 0, after_id)

    for i in range(14):
        done = page.evaluate("() => { const r = window.KingAcademy.classdayUI().twin; return !r || r.done; }")
        if done or ac_view(page) != "classdayRun":
            break
        picked = page.evaluate("() => window.KingAcademy.classdayUI().twin.picked")
        if picked is None:
            a = page.evaluate("() => { const r = window.KingAcademy.classdayUI().twin; return r.list[r.idx].answer; }")
            pick = a if i % 2 == 0 else (a + 1) % 4
            page.click("#cdRunOpt%d" % pick)
            page.wait_for_timeout(60)
        page.click("#cdRunNext")
        page.wait_for_timeout(80)
    check("쌍둥이 세트 결과 요약", ac_view(page) == "classdayRun" and page.locator("#cdRunSummary").count() == 1)
    check("쌍둥이 세트 완료 → 미션 자동 체크", page.evaluate("() => window.KingAcadStore.classdayMissionGet().twin") is True)
    no_overflow(page, "쌍둥이 결과 요약")

    # ---------- ② 백지테스트 ----------
    page.evaluate("() => window.KingAcademy.openClassdayBlank()")
    page.wait_for_timeout(300)
    check("백지테스트 목록 화면", ac_view(page) == "classdayBlank", ac_view(page))
    check("백지테스트 25단원", page.locator(".cd-row").count() == 25, page.locator(".cd-row").count())
    page.click("#cdBSub-sci")
    page.wait_for_timeout(220)
    check("과목 필터(과학 4단원)", page.locator(".cd-row").count() == 4, page.locator(".cd-row").count())
    no_overflow(page, "백지테스트 목록")
    page.click("#cdBlank-cd-b-sci-u1")
    page.wait_for_timeout(300)
    check("백지테스트 풀이 화면", ac_view(page) == "classdayBlankRun" and page.locator("#cdBlankInput").count() == 1)
    no_overflow(page, "백지테스트 풀이")
    page.fill("#cdBlankInput", "물은 고체, 액체, 기체로 상태가 바뀐다. 얼음이 물이 되는 건 녹음이고 물이 얼면 응고. 부피가 커진다. 물 표면에서 증발, 김은 물방울.")
    page.click("#cdBlockToggle")
    page.wait_for_timeout(220)
    check("키워드 블록 트레이", page.locator(".cd-block").count() >= 10, page.locator(".cd-block").count())
    b_idx = page.evaluate("() => { const b = window.KingAcademy.classdayUI().blank; const i = b.blocks.findIndex(x => x.target && x.label === '끓음'); return i >= 0 ? i : b.blocks.findIndex(x => x.target); }")
    page.click("#cdBlock-%d" % b_idx)
    page.wait_for_timeout(200)
    check("키워드 블록 붙이기", page.locator("#cdPicked").count() == 1 and page.locator(".cd-picked-chip").count() >= 1)
    page.click("#cdBlankSubmit")
    page.wait_for_timeout(300)
    check("백지테스트 자동 채점 결과", page.locator("#cdBlankResult").count() == 1 and "점" in page.inner_text("#cdBlankScore"),
          page.inner_text("#cdBlankScore"))
    check("빠진 핵심 개념 표시", page.locator("#cdBlankMissed").count() == 1 and page.locator("#cdBlankHints").count() == 1,
          page.locator(".cd-kw.is-miss").count())
    check("모범 백지 노트 대조", page.locator("#cdModelNote").count() == 1 and "세 가지 상태" in page.inner_text("#cdModelNote"))
    check("백지 기록 저장", page.evaluate("() => { const r = window.KingAcadStore.classdayBlankGet('cd-b-sci-u1'); return !!r && r.best > 0 && r.tries >= 1; }"))
    no_overflow(page, "백지테스트 결과")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "02-blank-test.png"), 3000)

    page.click("#cdBlankReport")
    page.wait_for_timeout(350)
    check("1:1 밀착 코칭 리포트 화면", ac_view(page) == "classdayReport" and page.locator("#cdReportSummary").count() == 1, ac_view(page))
    check("이번 주 한 줄 요약", "이번 주 한 줄 요약" in page.inner_text("#cdReportSummary")
          and len(page.inner_text("#cdReportSummary")) > 40, page.inner_text("#cdReportSummary")[:44].replace("\n", " "))
    check("영역별 성취도 7과목", page.locator(".cd-area").count() == 7, page.locator(".cd-area").count())
    check("백지 이해도에 물의 상태 변화", "물의 상태 변화" in page.inner_text("#cdReportBlank"))
    check("강점·보완 코칭 리스트", page.locator("#cdReportStrengths li").count() >= 1 and page.locator("#cdReportFocus li").count() >= 1)
    no_overflow(page, "코칭 리포트")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "03-coaching-report.png"), 3000)

    # ---------- ③ 온라인 관리형 독서실 ----------
    page.click("#cdReportStudy")
    page.wait_for_timeout(300)
    check("독서실 화면", ac_view(page) == "classdayStudy" and page.locator("#cdTimerCard").count() == 1, ac_view(page))
    page.click("#cdStudySub-math")
    page.wait_for_timeout(150)
    page.click("#cdGoal-25")
    page.wait_for_timeout(150)
    page.click("#cdTimerStart")
    page.wait_for_timeout(1200)
    check("타이머 입실·작동", page.evaluate("() => window.KingAcademy.classdayTimer().running") is True
          and page.locator("#cdTimerStop").count() == 1 and page.locator("#cdTimerClock").inner_text() != "25:00",
          page.locator("#cdTimerClock").inner_text())
    page.evaluate("() => { window.KingAcademy.classdayTimer().startedAt = Date.now() - 9 * 60 * 1000; window.KingAcademy.render(); }")
    page.wait_for_timeout(250)
    clock = page.locator("#cdTimerClock").inner_text()
    fill_w = page.evaluate("() => document.getElementById('cdTimerFill').style.width")
    check("집중 타이머 9분 경과 표시", re.match(r"^(15|16):\d\d$", clock) is not None and fill_w.startswith("3"), clock + " " + fill_w)
    check("오늘의 전과목 미션 6개", page.locator(".cd-mission").count() == 6, page.locator(".cd-mission").count())
    no_overflow(page, "독서실 타이머")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "04-study-room.png"), 2800)
    page.evaluate("() => { window.KingAcademy.classdayTimer().startedAt = Date.now() - 26 * 60 * 1000; }")
    page.click("#cdTimerStop")
    page.wait_for_timeout(350)
    ss = page.evaluate("() => window.KingAcadStore.classdayStudySummary()")
    check("퇴실 → 공부 시간 기록", ss["todayMin"] >= 25 and ss["totalMin"] >= 25 and ss["count"] >= 1, str(ss["todayMin"]))
    check("독서실 미션 자동 체크", page.evaluate("() => window.KingAcadStore.classdayMissionGet().study") is True)
    check("입실 기록·누적 표시", "목표 25분 달성" in page.inner_text("#cdSessionList") and "분" in page.inner_text("#cdStudyTotals"))
    no_overflow(page, "독서실 퇴실 후")

    # ---------- A4 쌍둥이 오답 학습지 ----------
    page.evaluate("""() => {
      const S = window.KingAcadStore, A = window.KingAcademy;
      S.recordItem(A.items('kor-word-0'), false);
      S.recordItem(A.items('sci-sci-u2-q1'), false);
      S.recordItem(A.items('hist-hist-e1-q0'), false);
      A.openClassdayPrint();
    }""")
    page.wait_for_timeout(350)
    check("A4 쌍둥이 오답 학습지 화면", ac_view(page) == "classdayPrint", ac_view(page))
    check("A4 학습지 두 장", page.locator(".ac-paper").count() == 2, page.locator(".ac-paper").count())
    main_text = page.inner_text("#main")
    check("PART A·B + 정답과 해설", "PART A. 틀린 문제 다시 풀기" in main_text and "PART B. 쌍둥이 변형 문항" in main_text
          and "정답과 해설" in main_text and "변형 포인트" in main_text)
    check("학습지 문항(원본+쌍둥이+해설)", page.locator(".ac-pq").count() >= 12, page.locator(".ac-pq").count())
    check("인쇄 화면 표식", page.evaluate("() => document.body.getAttribute('data-screen')") == "classdayPrint")
    no_overflow(page, "A4 쌍둥이 학습지")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "05-a4-twin-worksheet.png"), 3200)
    page.emulate_media(media="print")
    page.wait_for_timeout(200)
    st = {x["sel"]: x for x in print_state(page, [".ac-top", ".ac-tabbar", ".ac-paper", ".cd-pgrid"])}
    check("인쇄: 상단 숨김", st[".ac-top"]["display"] == "none", st[".ac-top"].get("display"))
    check("인쇄: 탭 숨김", st[".ac-tabbar"]["display"] == "none")
    check("인쇄: 지면 보임", st[".ac-paper"]["display"] != "none")
    check("인쇄: 두 단", st[".cd-pgrid"]["columns"] == "2", st[".cd-pgrid"].get("columns"))
    page.emulate_media(media="screen")
    page.wait_for_timeout(120)

    check("아카데미 모바일 콘솔 에러 없음", not console, console[:2])
    check("아카데미 모바일 페이지 예외 없음", not perrors, perrors[:2])
    ctx.close()

    # ---------- 킹링고 루트: 오늘 화면 배너 · 더 배우기 타일 ----------
    ctx2 = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                               is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
    p2 = ctx2.new_page()
    c2, e2 = [], []
    p2.on("console", lambda m: c2.append(m.text) if m.type == "error" else None)
    p2.on("pageerror", lambda e: e2.append(str(e)))
    p2.goto(base, wait_until="load")
    p2.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    p2.wait_for_timeout(350)
    check("킹링고 서비스 워커 캐시 kinglingo-v30",
          p2.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('kinglingo-v30') >= 0)"))
    check("오늘 화면 클래스데이 배너", p2.locator("#cdTodayBanner").count() == 1
          and "클래스데이 전과목 팩" in p2.inner_text("#cdTodayBanner")
          and "킹아카데미" in p2.inner_text("#cdTodayBanner"), p2.inner_text("#cdTodayBanner")[:44].replace("\n", " "))
    check("더 배우기 클래스데이 타일 1개", p2.locator(".feature-tile", has_text="클래스데이 전과목 팩").count() == 1)
    no_overflow(p2, "킹링고 오늘 화면(클래스데이)")
    if shots:
        p2.locator("#cdTodayBanner").screenshot(path=os.path.join(SHOT_DIR, "07-root-today-banner.png"))
        p2.locator(".feature-tile", has_text="클래스데이 전과목 팩").first.screenshot(path=os.path.join(SHOT_DIR, "08-root-feature-tile.png"))
    p2.click("#cdTodayBanner")
    p2.wait_for_function("window.location.href.indexOf('/academy/') >= 0 && window.KingAcademy && document.querySelector('#main .view')")
    p2.wait_for_timeout(400)
    check("배너 클릭 → /academy/#classday 진입", "academy" in p2.url and ac_view(p2) == "classday", p2.url)
    check("킹링고 모바일 콘솔 에러 없음", not c2 + console, (c2 + console)[:2])
    check("킹링고 모바일 페이지 예외 없음", not e2, e2[:2])
    ctx2.close()


def run_desktop(browser, base):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    console, perrors = [], []
    page.on("console", lambda m: console.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrors.append(str(e)))
    page.goto(base + "academy/#classday", wait_until="load")
    page.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
    page.wait_for_timeout(350)
    check("데스크톱 해시 진입(#classday)", ac_view(page) == "classday", ac_view(page))
    no_overflow(page, "데스크톱 클래스데이 허브")
    page.evaluate("() => { window.KingAcademy.__ui.view = 'classdayTwin'; window.KingAcademy.render(); }")
    page.wait_for_timeout(220)
    no_overflow(page, "데스크톱 쌍둥이 선택")
    page.evaluate("() => { window.KingAcademy.startCdTwinForSubject('all'); }")
    page.wait_for_timeout(250)
    check("데스크톱 7과목 랜덤 쌍둥이", ac_view(page) == "classdayRun" and page.locator(".ac-option").count() == 4)
    no_overflow(page, "데스크톱 쌍둥이 풀이")
    page.evaluate("() => { window.KingAcademy.openClassdayBlank(); }")
    page.wait_for_timeout(220)
    no_overflow(page, "데스크톱 백지테스트 목록")
    page.evaluate("() => { window.KingAcademy.cdOpenBlank('cd-b-hist-e1'); }")
    page.wait_for_timeout(250)
    check("데스크톱 백지테스트 풀이", ac_view(page) == "classdayBlankRun")
    no_overflow(page, "데스크톱 백지테스트 풀이")
    page.evaluate("() => { window.KingAcademy.openClassdayReport(); }")
    page.wait_for_timeout(300)
    check("데스크톱 코칭 리포트", ac_view(page) == "classdayReport" and page.locator(".cd-area").count() == 7)
    no_overflow(page, "데스크톱 코칭 리포트")
    page.evaluate("() => { window.KingAcademy.openClassdayStudy(); }")
    page.wait_for_timeout(250)
    no_overflow(page, "데스크톱 독서실")
    page.evaluate("""() => {
      const S = window.KingAcadStore, A = window.KingAcademy;
      S.recordItem(A.items('soc-soc-u1-q0'), false);
      A.openClassdayPrint();
    }""")
    page.wait_for_timeout(300)
    check("데스크톱 A4 쌍둥이 학습지", ac_view(page) == "classdayPrint" and page.locator(".ac-paper").count() == 2)
    no_overflow(page, "데스크톱 A4 쌍둥이 학습지")
    check("데스크톱 콘솔 에러 없음", not console, console[:2])
    check("데스크톱 페이지 예외 없음", not perrors, perrors[:2])
    ctx.close()


def main():
    live = "--live" in sys.argv
    shots = "--shots" in sys.argv
    httpd = None
    if live:
        base = LIVE_URL
    else:
        httpd = start_local()
        base = "http://127.0.0.1:%d/" % LOCAL_PORT
    print("base:", base, "(live)" if live else "(local)")
    if shots:
        os.makedirs(SHOT_DIR, exist_ok=True)

    # ---------- HTTP 200 ----------
    for path in ["", "academy/", "academy/js/classday.js", "academy/js/data-classday.js", "academy/css/academy.css", "academy/sw.js", "sw.js"]:
        code, size = http_status(base + path + ("&" if "?" in path else "?") + "cdcheck=1")
        check("HTTP 200 /" + path, code == 200, str(code))

    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        run_mobile(browser, base, shots)
        run_desktop(browser, base)
        browser.close()
    if httpd is not None:
        httpd.shutdown()

    failed = [r for r in results if not r[1]]
    print("\n%d/%d passed" % (len(results) - len(failed), len(results)))
    if shots:
        print("shots:", SHOT_DIR)
    if failed:
        print("실패:", *[r[0] + (" (" + r[2] + ")" if r[2] else "") for r in failed], sep="\n- ")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
