#!/usr/bin/env python3
"""킹링고 v33(🗣 리얼딜 클라쓰 팩 + 🗓️ 12트랙 통합 학습 편성표) 로컬/라이브 점검
  · 아이폰 390×844 + 데스크톱 1440×900, HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · 서비스 워커 캐시 kinglingo-v33 · js/realdeal33.js · js/schedule33.js 서빙·precache
  · 리얼딜 ① 나를 말하는 영어 — 주제 16개 · 키워드 → 3~5문장 초안 빌더(템플릿 5·예시 답안)
              · 1분 독백 타이머(60초·TTS) · 따라 말하기 체크 · 꼬리 질문 3개 자문자답 · 내 스토리 저장/보관함
  · 리얼딜 ② Z1 → S1 → S2 12개월 로드맵 — 3단계 44주·210강 · 주차 체크 · 복습 마커 11개
              · 전체 진행률 바 · A4 나의 학습 로드맵 인쇄(1쪽)
  · 편성표 — 오늘 화면 메인 진입 카드 + 더 배우기 타일 · 전체 한눈에 보기 12트랙 매트릭스
              · 파트/레벨 탭 · 요일별 완료 체크(localStorage) · 주간 달성률 · 오늘 완료 · 초기화
              · 415개 블록의 출처 앱 버튼으로 모듈 이동 · 핵심 기능 카드 · A4 편성표 인쇄(가로 7일 1쪽)
사용:
  python3 tools/v33_live_check.py                 # 로컬(저장소를 직접 서빙)
  python3 tools/v33_live_check.py --live          # 깃허브 페이지 라이브
  python3 tools/v33_live_check.py --live --shots  # 라이브에서 downloads/kinglingo-v33/ 대표 3장 + A4 PDF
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

try:
    from pypdf import PdfReader
except Exception:  # noqa: BLE001
    PdfReader = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE_URL = os.environ.get("LIVE_ROOT", "https://memberstour.github.io/king-language-app/")
LOCAL_PORT = int(os.environ.get("V33_PORT", "8803"))
SHOT_DIR = os.environ.get("LINGO_V33_SHOT_OUT", "/workspace/downloads/kinglingo-v33")
IPHONE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
             "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")

TTS_INIT_JS = r"""
window.__ttsCalls = [];
window.SpeechSynthesisUtterance = function (t) {
  this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; this.onend = null; this.onerror = null;
};
(function () {
  var stub = {
    cancel: function () {},
    speak: function (u) {
      window.__ttsCalls.push({ text: u.text, lang: u.lang, rate: u.rate });
      setTimeout(function () { if (u.onend) u.onend(); }, 120);
    },
    getVoices: function () {
      return [
        { lang: 'en-US', name: 'Test EN', localService: true },
        { lang: 'ko-KR', name: 'Test KO', localService: true }
      ];
    },
    addEventListener: function () {}, onvoiceschanged: null
  };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: stub });
})();
"""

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


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_local():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", LOCAL_PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def tall_shot(page, path, max_h=5200, width=390):
    """앱은 #main 안에서 스크롤하므로, 세로를 늘려 화면 전체를 한 장으로 캡처합니다."""
    h = page.evaluate("""() => {
      const m = document.getElementById('main');
      const t = document.getElementById('topbar');
      const b = document.getElementById('tabbar');
      const extra = (t ? t.offsetHeight : 0) + (b ? b.offsetHeight : 0) + 40;
      return Math.max(844, Math.ceil((m ? m.scrollHeight : 844) + extra));
    }""")
    h = min(max_h, int(h))
    page.set_viewport_size({"width": width, "height": int(h)})
    page.wait_for_timeout(360)
    page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
    page.wait_for_timeout(300)
    page.screenshot(path=path)
    print("saved", path, "h=", h)
    page.set_viewport_size({"width": width, "height": 844 if width <= 500 else 900})
    page.wait_for_timeout(320)
    return path


def pdf_page_count(path):
    if not PdfReader:
        return -1
    try:
        return len(PdfReader(path).pages)
    except Exception:  # noqa: BLE001
        return -1


def pdf_text(path):
    if not PdfReader:
        return ""
    try:
        r = PdfReader(path)
        return "\n".join((p.extract_text() or "") for p in r.pages)
    except Exception:  # noqa: BLE001
        return ""


def pdf_compact(path):
    return "".join(pdf_text(path).split())


def reset_app(page):
    page.evaluate("""() => {
      window.KingStore.resetAll();
      if (window.KingRealDeal33) window.KingRealDeal33.reset();
      if (window.KingSchedule33) window.KingSchedule33.reset();
      window.KingApp.__ui.view = 'today';
      window.KingApp.render();
    }""")
    page.wait_for_timeout(320)


def run_mobile(browser, base, shots):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
    ctx.add_init_script(TTS_INIT_JS)
    page = ctx.new_page()
    errs, perrs = [], []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrs.append(str(e)))
    resp = page.goto(base, wait_until="load")
    check("[iPhone] HTTP 200 (루트)", resp.status == 200, resp.status)
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(600)

    # 자산 HTTP 200 · 캐시 v33 · 스크립트 포함
    assets = page.evaluate("""async () => {
      const list = ['./', './index.html', './css/styles.css', './js/realdeal33.js', './js/schedule33.js', './js/store.js', './js/app.js', './sw.js'];
      const out = [];
      for (const u of list) {
        try { const r = await fetch(u, { cache: 'no-store' }); out.push([u, r.status, r.ok]); }
        catch (e) { out.push([u, 0, false]); }
      }
      return out;
    }""")
    check("[iPhone] 자산 HTTP 200 (8개)", all(a[2] for a in assets), [a for a in assets if not a[2]])
    sw_txt = page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text())")
    idx_txt = page.evaluate("() => fetch('./index.html', {cache:'no-store'}).then(r => r.text())")
    check("[iPhone] sw.js 캐시 kinglingo-v33 · realdeal33/schedule33 precache",
          'kinglingo-v33' in sw_txt and './js/realdeal33.js' in sw_txt and './js/schedule33.js' in sw_txt,
          [l for l in sw_txt.split("\n") if "CACHE_NAME" in l][:1])
    check("[iPhone] index.html realdeal33/schedule33 스크립트", './js/realdeal33.js' in idx_txt and './js/schedule33.js' in idx_txt)
    check("[iPhone] 페이지 타이틀 킹링고", "킹링고" in page.title(), page.title())

    # 오늘 화면: 메인 진입 카드 + 배너 + 타일
    reset_app(page)
    check("[iPhone] 오늘 화면 🗓️ 통합 편성표 메인 진입 카드 · 🗣 리얼딜 배너",
          page.locator("#ssTodayCard").count() == 1 and page.locator("#rdTodayBanner").count() == 1
          and "12트랙 통합 학습 편성표" in page.inner_text("#ssTodayCard") and "415개 학습 블록" in page.inner_text("#ssTodayCard")
          and "완료 0/84일" in page.inner_text("#ssTodayCard")
          and "리얼딜 팩" in page.inner_text("#rdTodayBanner") and "내 스토리 0/16 주제" in page.inner_text("#rdTodayBanner")
          and "로드맵 0% (0/44주)" in page.inner_text("#rdTodayBanner"),
          page.inner_text("#ssTodayCard") + " / " + page.inner_text("#rdTodayBanner"))
    check("[iPhone] 더 배우기 — 리얼딜·통합 편성표 타일",
          page.locator(".feature-tile", has_text="나를 말하는 영어 · 리얼딜").count() == 1
          and page.locator(".feature-tile", has_text="통합 편성표").count() == 1)
    overflow(page, "[iPhone] 오늘")

    # ===== 통합 편성표: 전체 한눈에 보기 =====
    page.click("#ssTodayCard")
    page.wait_for_timeout(320)
    check("[iPhone] 편성표 열림 — 전체 한눈에 보기 · 매트릭스 12행 · 요약 카드 4",
          page.evaluate("() => window.KingApp.__ui.view") == "schedule33"
          and page.evaluate("() => window.KingSchedule33.debug().view") == "overview"
          and page.locator(".ss-matrix-row").count() == 12 and page.locator(".ss-sum-card").count() == 4
          and "0 / 84일" in page.inner_text("#ssOverallLine"))
    check("[iPhone] 편성표 — 배포예정 배지 0 · 12트랙 보기 버튼",
          page.locator("text=배포예정").count() == 0 and page.locator(".ss-matrix-go").count() == 12
          and page.locator("#ssGo-adult-advanced").count() == 1
          and page.evaluate("() => JSON.stringify(window.KING_SCHED33.counts)") == '{"tracks":12,"days":84,"blocks":415}',)
    overflow(page, "[iPhone] 편성표 전체 보기")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "raw-04-schedule-overview.png"), 3200)

    # 파트·레벨 탭으로 트랙 열기
    page.click("#ssGo-adult-intermediate")
    page.wait_for_timeout(320)
    check("[iPhone] 트랙 열림 — 성인 중급 · 7일 카드 · 32블록 · 핵심 기능 8",
          page.evaluate("() => window.KingSchedule33.debug().trackId") == "adult-intermediate"
          and page.locator(".ss-day-card").count() == 7 and page.locator(".ss-block").count() == 32
          and page.locator(".ss-feature-card").count() == 8
          and page.locator("#ssPart-adult.is-active").count() == 1 and page.locator("#ssLevel-intermediate.is-active").count() == 1
          and page.locator(".ss-block-go").count() == 32)
    overflow(page, "[iPhone] 성인 중급 편성표")
    ti = page.evaluate("() => window.KingSchedule33.todayIndex()")
    check("[iPhone] 오늘 요일 강조 — 오늘 칩 1개 · is-today 1개",
          page.locator(".ss-today-chip").count() == 1 and page.locator(".ss-day-card.is-today").count() == 1
          and page.locator("#ssDayCard-%d.is-today" % ti).count() == 1)

    # 요일 완료 체크 → 주간 달성률
    page.check("#ssDayCheck-1")
    page.wait_for_timeout(300)
    check("[iPhone] 요일 완료 체크 — 14% · 1 / 7일 완료 · 저장",
          page.inner_text("#ssProgressPct") == "14%" and page.inner_text("#ssProgressCount") == "1 / 7일 완료"
          and page.evaluate("() => window.KingStore.schedule33.get().checks['adult-intermediate'].join(',')") == "1"
          and page.locator("#ssDayCard-1.is-done").count() == 1,
          page.evaluate("() => JSON.stringify(window.KingStore.schedule33.get().checks)"))
    page.uncheck("#ssDayCheck-1")
    page.wait_for_timeout(300)
    check("[iPhone] 요일 체크 해제 — 0% · 0 / 7일", page.inner_text("#ssProgressPct") == "0%" and page.inner_text("#ssProgressCount") == "0 / 7일 완료")
    page.check("#ssTodayCheck")
    page.wait_for_timeout(300)
    check("[iPhone] 오늘 완료 체크 — 오늘 요일 저장 · 14%",
          page.evaluate("(t) => window.KingStore.schedule33.get().checks['adult-intermediate'].indexOf(t) >= 0", ti) is True
          and page.inner_text("#ssProgressPct") == "14%")
    page.click("#ssResetBtn")
    page.wait_for_timeout(280)
    check("[iPhone] 이번 주 체크 초기화 — 0%", page.inner_text("#ssProgressPct") == "0%" and page.evaluate("() => window.KingStore.schedule33.get().checks['adult-intermediate'].length") == 0)

    # 파트/레벨 탭 전환
    page.click("#ssPart-elem")
    page.wait_for_timeout(280)
    check("[iPhone] 파트 탭 전환 — 초등 중급", page.evaluate("() => window.KingSchedule33.debug().trackId") == "elem-intermediate")
    page.click("#ssLevel-beginner")
    page.wait_for_timeout(280)
    check("[iPhone] 레벨 탭 전환 — 초등 초급 · 첫 소리와 첫 문장",
          page.evaluate("() => window.KingSchedule33.debug().trackId") == "elem-beginner"
          and page.inner_text("#ssTrackTitle") == "첫 소리와 첫 문장"
          and page.locator(".ss-block").count() == 26)
    overflow(page, "[iPhone] 초등 초급 편성표")
    if shots:
        shot_track = tall_shot(page, os.path.join(SHOT_DIR, "03-master-schedule-in-app.png"), 5400)

    # 블록 → 출처 모듈 이동
    page.click("#ssGoBlock-0-0")
    page.wait_for_timeout(320)
    check("[iPhone] 블록 이동 — 합성 파닉스 → April α 파닉스",
          page.evaluate("() => window.KingApp.__ui.view") == "april32"
          and page.evaluate("() => window.KingApril32.debug().view") == "phonics")
    page.evaluate("() => window.KingApp.openSchedule33()")
    page.wait_for_timeout(300)
    page.evaluate("() => window.KingSchedule33.openTrack('elem-beginner')")
    page.wait_for_timeout(280)
    page.click("#ssGoBlock-3-0")
    page.wait_for_timeout(320)
    check("[iPhone] 블록 이동 — Steady365 → Steady365 허브",
          page.evaluate("() => window.KingApp.__ui.view") == "steady31"
          and page.evaluate("() => window.KingSteady31.debug().view") == "hub")
    page.evaluate("() => window.KingApp.openSchedule33()")
    page.wait_for_timeout(280)
    page.evaluate("() => window.KingSchedule33.openTrack('elem-advanced')")
    page.wait_for_timeout(280)
    page.click("#ssGoBlock-4-1")
    page.wait_for_timeout(320)
    check("[iPhone] 블록 이동 — 리얼딜 Z1 → 리얼딜 허브",
          page.evaluate("() => window.KingApp.__ui.view") == "realdeal33"
          and page.evaluate("() => window.KingRealDeal33.debug().view") == "hub")
    page.evaluate("() => window.KingApp.openSchedule33()")
    page.wait_for_timeout(280)
    page.evaluate("() => window.KingSchedule33.openTrack('elem-intermediate')")
    page.wait_for_timeout(280)
    page.click("#ssFeat-0")
    page.wait_for_timeout(320)
    check("[iPhone] 핵심 기능 이동 — 원서 탭 번역 리더 → EWA 리더",
          page.evaluate("() => window.KingApp.__ui.view") == "ewa32"
          and page.evaluate("() => window.KingEwa32.debug().view") == "reader")
    overflow(page, "[iPhone] EWA 리더(편성표에서 이동)")

    # ===== A4 편성표 인쇄 뷰 =====
    page.evaluate("() => { window.KingApp.openSchedule33(); window.KingSchedule33.openTrack('adult-advanced'); }")
    page.wait_for_timeout(320)
    page.click("#ssPrintBtn")
    page.wait_for_timeout(360)
    check("[iPhone] A4 편성표 인쇄 뷰 — 7일 · 37블록 · 성인 고급",
          page.evaluate("() => window.KingApp.__ui.view") == "schedule33Print"
          and page.locator("#ssPaper").count() == 1 and page.locator(".ss-p-day").count() == 7
          and page.locator(".ss-p-block").count() == 37
          and "성인 · 고급" in page.inner_text("#ssPaperTitle")
          and page.locator("#ssPrintTrack").count() == 1 and page.locator("#ssPrintDo").count() == 1 and page.locator("#ssPrintBack").count() == 1)
    overflow(page, "[iPhone] A4 편성표 인쇄 뷰")
    page.select_option("#ssPrintTrack", "elem-beginner")
    page.wait_for_timeout(320)
    check("[iPhone] 인쇄 트랙 전환 — 초등 초급 · 26블록",
          "초등 · 초급" in page.inner_text("#ssPaperTitle") and page.locator(".ss-p-block").count() == 26
          and page.evaluate("() => window.KingSchedule33.debug().printTrack") == "elem-beginner")
    page.emulate_media(media="print")
    page.wait_for_timeout(220)
    sched_pdf = os.path.join(SHOT_DIR, "a4-schedule-elem-beginner.pdf") if shots else "/tmp/kinglingo-v33-schedule.pdf"
    page.pdf(path=sched_pdf, format="A4", print_background=True)
    sched_txt = pdf_compact(sched_pdf)
    check("[iPhone] A4 편성표 PDF 1쪽 · 가로 · 본문 판독 (합성 파닉스·월요일)",
          pdf_page_count(sched_pdf) == 1 and os.path.getsize(sched_pdf) > 1500
          and ("합성파닉스" in sched_txt) and ("첫소리와첫문장" in sched_txt) and ("WED" in sched_txt or "TUE" in sched_txt),
          "%s pages / %d chars" % (pdf_page_count(sched_pdf), len(sched_txt)))
    if PdfReader:
        try:
            box = PdfReader(sched_pdf).pages[0].mediabox
            check("[iPhone] A4 편성표 PDF 가로 방향 (842×596)", float(box.width) > float(box.height), "%sx%s" % (box.width, box.height))
        except Exception:  # noqa: BLE001
            check("[iPhone] A4 편성표 PDF 가로 방향 (842×596)", False)
    page.emulate_media(media="screen")
    page.wait_for_timeout(160)
    page.click("#ssPrintBack")
    page.wait_for_timeout(300)
    check("[iPhone] 인쇄 뷰 → 편성표 복귀", page.evaluate("() => window.KingApp.__ui.view") == "schedule33"
          and page.evaluate("() => window.KingSchedule33.debug().view") == "track")

    # ===== 리얼딜 팩: 허브 → 주제 → 스튜디오 =====
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(300)
    page.click("#rdTodayBanner")
    page.wait_for_timeout(320)
    check("[iPhone] 리얼딜 허브 열림 — 히어로 · 카드 3 · 스토리 0/16",
          page.evaluate("() => window.KingApp.__ui.view") == "realdeal33"
          and page.evaluate("() => window.KingRealDeal33.debug().view") == "hub"
          and page.locator("#rdHero").count() == 1 and page.locator(".rd-hub-card").count() == 3
          and "0 / 16" in page.inner_text("#rdHeroStories") and "0 / 44주" in page.inner_text("#rdHeroRoad"))
    overflow(page, "[iPhone] 리얼딜 허브")
    page.click("#rdOpenBuilder")
    page.wait_for_timeout(320)
    check("[iPhone] 주제 목록 — 16개 카드",
          page.evaluate("() => window.KingRealDeal33.debug().view") == "topics"
          and page.locator(".rd-topic-card").count() == 16
          and page.locator("#rdTopic-my-day").count() == 1 and page.locator("#rdTopic-my-future").count() == 1)
    overflow(page, "[iPhone] 주제 목록 16")
    page.click("#rdTopic-my-day")
    page.wait_for_timeout(320)
    check("[iPhone] 스튜디오 열림 — 4단계 · 템플릿 5 · 꼬리 질문 3",
          page.evaluate("() => window.KingRealDeal33.debug().view") == "studio"
          and page.evaluate("() => window.KingRealDeal33.debug().topicId") == "my-day"
          and page.locator(".rd-step").count() == 4 and page.locator(".rd-template").count() == 5
          and page.locator(".rd-follow").count() == 3
          and page.locator("#rdKeywords").count() == 1 and page.locator("#rdDraft").count() == 1)
    overflow(page, "[iPhone] 리얼딜 스튜디오")

    # 빈 키워드 → 안내 / 예시 키워드 / 초안 빌더
    page.click("#rdBuild")
    page.wait_for_timeout(250)
    check("[iPhone] 빈 키워드 → 안내만", "키워드" in page.inner_text("#rdBuildMsg") and page.input_value("#rdDraft") == "")
    page.click("#rdExampleFill")
    page.wait_for_timeout(250)
    check("[iPhone] 예시 키워드 5개 채움",
          "6시 기상" in page.input_value("#rdKeywords")
          and page.evaluate("() => window.KingStore.realdeal33.get().stories['my-day'].keywords") == "6시 기상, 커피 한 잔, 회사 업무, 저녁 산책, 가족과 저녁")
    page.click("#rdBuild")
    page.wait_for_timeout(300)
    draft5 = page.input_value("#rdDraft").split("\n")
    check("[iPhone] 초안 빌더 — 5키워드 → 5문장 · 예시 템플릿 반영",
          len(draft5) == 5 and draft5[0] == "My day usually starts with 6시 기상." and draft5[4] == "My favorite moment of the day is 가족과 저녁."
          and "5문장" in page.inner_text("#rdBuildMsg") and "5문장" in page.inner_text("#rdDraftCount"))
    page.fill("#rdKeywords", "6시 기상, 커피 한 잔, 회사 업무")
    page.click("#rdBuild")
    page.wait_for_timeout(300)
    draft3 = page.input_value("#rdDraft").split("\n")
    check("[iPhone] 초안 빌더 — 3키워드 → 3문장",
          len(draft3) == 3 and draft3[2] == "Most of my daytime goes to 회사 업무."
          and "3문장" in page.inner_text("#rdDraftCount")
          and page.locator("#rdStep-1.is-on").count() == 1)
    page.click("#rdSampleBtn")
    page.wait_for_timeout(250)
    check("[iPhone] 예시 답안 토글 — 표시", page.locator("#rdSample").count() == 1 and "6 a.m. alarm" in page.inner_text("#rdSample"))
    overflow(page, "[iPhone] 예시 답안 표시")
    page.click("#rdSampleBtn")
    page.wait_for_timeout(220)
    check("[iPhone] 예시 답안 숨김", page.locator("#rdSample").count() == 0)

    # 1분 독백 타이머
    xp0 = page.evaluate("() => window.KingStore.get().xp")
    page.click("#rdTimerStart")
    page.wait_for_timeout(300)
    check("[iPhone] 1분 타이머 시작 — 60초 · 01:00",
          page.evaluate("() => window.KingRealDeal33.debug().timer.running") is True
          and page.evaluate("() => window.KingRealDeal33.debug().timer.remaining") == 60
          and page.inner_text("#rdTimer") == "01:00")
    page.evaluate("() => window.KingRealDeal33.advanceTimer(20)")
    page.wait_for_timeout(220)
    check("[iPhone] 타이머 진행 — 40초 · 00:40 · 안내",
          page.evaluate("() => window.KingRealDeal33.debug().timer.remaining") == 40
          and page.inner_text("#rdTimer") == "00:40" and "40초" in page.inner_text("#rdTimerMsg"))
    page.evaluate("() => window.KingRealDeal33.advanceTimer(40)")
    page.wait_for_timeout(320)
    check("[iPhone] 1분 독백 완료 — 기록 · +10XP · 완료 배지 · 2단계 완료",
          page.evaluate("() => window.KingRealDeal33.debug().timer.finished") is True
          and page.evaluate("() => window.KingStore.realdeal33.get().stories['my-day'].monoDone") is True
          and page.evaluate("() => window.KingStore.realdeal33.get().stories['my-day'].monoSeconds") == 60
          and page.evaluate("() => window.KingStore.get().xp") == xp0 + 10
          and page.locator("#rdMonoDone").count() == 1 and page.locator("#rdStep-2.is-on").count() == 1)

    # TTS · 따라 말하기 체크
    page.evaluate("() => { window.__ttsCalls = []; }")
    page.click("#rdSay-0")
    page.wait_for_timeout(200)
    calls = page.evaluate("() => window.__ttsCalls.slice()")
    check("[iPhone] 초안 문장 TTS — en-US · 첫 문장",
          len(calls) >= 1 and calls[-1]["text"] == "My day usually starts with 6시 기상."
          and calls[-1]["lang"] == "en-US" and calls[-1]["rate"] < 1, calls[-1:] if calls else [])
    page.evaluate("() => { window.__ttsCalls = []; }")
    page.click("#rdFollowSay-0")
    page.wait_for_timeout(200)
    calls2 = page.evaluate("() => window.__ttsCalls.slice()")
    check("[iPhone] 꼬리 질문 TTS — 첫 질문", len(calls2) >= 1 and "?" in calls2[-1]["text"] and calls2[-1]["lang"] == "en-US",
          calls2[-1:] if calls2 else [])
    page.click("#rdShadow-0")
    page.wait_for_timeout(200)
    page.click("#rdShadow-1")
    page.wait_for_timeout(200)
    check("[iPhone] 따라 말하기 2/3 — 아직 단계 전",
          page.inner_text("#rdShadowCount") == "따라 말하기 2 / 3"
          and page.get_attribute("#rdShadow-0", "aria-pressed") == "true"
          and page.locator("#rdStep-3.is-on").count() == 0)
    page.click("#rdShadow-2")
    page.wait_for_timeout(250)
    check("[iPhone] 따라 말하기 3/3 — 3단계 완료",
          page.inner_text("#rdShadowCount") == "따라 말하기 3 / 3"
          and page.locator("#rdStep-3.is-on").count() == 1
          and page.evaluate("() => window.KingStore.realdeal33.get().stories['my-day'].shadow['2']") is True)

    # 꼬리 질문 3개 자문자답
    page.fill("#rdAns-0", "I feel most energetic in the morning.")
    page.wait_for_timeout(160)
    page.fill("#rdAns-1", "I want more time in the evening.")
    page.wait_for_timeout(160)
    check("[iPhone] 꼬리 질문 답변 2/3 — 자동 저장",
          page.inner_text("#rdAnsCount") == "꼬리 질문 답변 2 / 3"
          and "energetic" in page.evaluate("() => window.KingStore.realdeal33.get().stories['my-day'].answers['0']")
          and page.locator("#rdStep-4.is-on").count() == 0)
    page.fill("#rdAns-2", "On weekends I sleep a little longer.")
    page.wait_for_timeout(250)
    check("[iPhone] 꼬리 질문 3/3 — 4단계 모두 완료",
          page.inner_text("#rdAnsCount") == "꼬리 질문 답변 3 / 3"
          and page.locator(".rd-step.is-on").count() == 4
          and "꼬리 답변 3/3" in page.inner_text("#rdStatus"))

    # 내 스토리 저장
    xp1 = page.evaluate("() => window.KingStore.get().xp")
    page.click("#rdSaveStory")
    page.wait_for_timeout(320)
    check("[iPhone] 내 스토리 저장 — savedAt · +10XP · 메시지",
          page.evaluate("() => window.KingStore.realdeal33.get().stories['my-day'].savedAt") is not None
          and page.evaluate("() => window.KingStore.get().xp") == xp1 + 10
          and "내 스토리에 저장" in page.inner_text("#rdSaveMsg"), page.inner_text("#rdSaveMsg"))
    overflow(page, "[iPhone] 내 스토리 저장 후")
    if shots:
        shot_builder = tall_shot(page, os.path.join(SHOT_DIR, "01-realdeal-story-builder.png"), 5200)

    page.click("#rdStudioStories")
    page.wait_for_timeout(320)
    check("[iPhone] 내 스토리 보관함 — 1편 · 따라 말하기 3/3",
          page.evaluate("() => window.KingRealDeal33.debug().view") == "stories"
          and page.locator(".rd-story-card").count() == 1 and page.locator("#rdStory-my-day").count() == 1
          and page.inner_text("#rdStoriesCount") == "1편 저장됨"
          and "따라 말하기 3/3" in page.inner_text("#rdStory-my-day"))
    overflow(page, "[iPhone] 내 스토리 보관함")
    page.click("#rdStoriesBack")
    page.wait_for_timeout(280)
    check("[iPhone] 허브 통계 갱신 — 내 스토리 1 / 16", "1 / 16" in page.inner_text("#rdHeroStories"))

    # ===== 로드맵 =====
    page.click("#rdOpenRoadmap")
    page.wait_for_timeout(320)
    check("[iPhone] 로드맵 — 3단계 · 44주 · 복습 마커 11개 · ZERO TO ONE/SPEAKING 1.0/2.0",
          page.evaluate("() => window.KingRealDeal33.debug().view") == "roadmap"
          and page.locator(".rd-stage").count() == 3 and page.locator(".rd-week").count() == 44
          and page.locator(".rd-review-mark").count() == 11
          and page.inner_text("#rdRoadPct") == "0%" and "0 / 44주" in page.inner_text("#rdRoadCount")
          and "ZERO TO ONE" in page.inner_text("#rdStage-z1") and "SPEAKING 1.0" in page.inner_text("#rdStage-s1")
          and "SPEAKING 2.0" in page.inner_text("#rdStage-s2")
          and "3개월" in page.inner_text("#rdStageMeta-z1") and "50강" in page.inner_text("#rdStageMeta-z1"))
    overflow(page, "[iPhone] 로드맵")
    page.click("#rdWeek-z1-1")
    page.wait_for_timeout(260)
    check("[iPhone] 주차 체크 — 2% · 1/44주 · 4/210강 · 저장",
          page.evaluate("() => window.KingStore.realdeal33.get().roadmap.z1['1']") is not None
          and page.inner_text("#rdRoadPct") == "2%" and "1 / 44주" in page.inner_text("#rdRoadCount")
          and "4 / 210강" in page.inner_text("#rdRoadCount")
          and page.inner_text("#rdStageCount-z1") == "1 / 12주"
          and page.locator("#rdWeek-z1-1.is-done").count() == 1 and page.locator("#rdWeek-z1-2.is-next").count() == 1)
    page.click("#rdWeek-z1-4")
    page.wait_for_timeout(260)
    check("[iPhone] 복습 주차(4주) 체크 — 5% · 2/12주 · 8/210강",
          page.inner_text("#rdRoadPct") == "5%" and page.inner_text("#rdStageCount-z1") == "2 / 12주"
          and "8 / 210강" in page.inner_text("#rdRoadCount")
          and page.locator("#rdWeek-z1-4.is-review.is-done").count() == 1)
    page.click("#rdWeek-s1-1")
    page.wait_for_timeout(220)
    page.click("#rdWeek-s2-16")
    page.wait_for_timeout(260)
    check("[iPhone] S1·S2 주차 체크 — 9% · 18/210강",
          page.inner_text("#rdRoadPct") == "9%" and "18 / 210강" in page.inner_text("#rdRoadCount")
          and page.inner_text("#rdStageCount-s1") == "1 / 16주" and page.inner_text("#rdStageCount-s2") == "1 / 16주")
    if shots:
        shot_road = tall_shot(page, os.path.join(SHOT_DIR, "02-realdeal-z1s1s2-roadmap.png"), 5200)

    # A4 나의 학습 로드맵 인쇄
    page.click("#rdRoadPrint")
    page.wait_for_timeout(360)
    check("[iPhone] A4 로드맵 인쇄 뷰 — 3단계 · 44주 · 요약 9% · 완료 표시",
          page.evaluate("() => window.KingApp.__ui.view") == "realdeal33Print"
          and page.locator("#rdPaper").count() == 1 and page.locator(".rd-p-stage").count() == 3
          and page.locator(".rd-p-week").count() == 44
          and "12개월 학습 로드맵" in page.inner_text("#rdPaperTitle")
          and "9%" in page.inner_text("#rdPaperSummary")
          and page.locator("#rdPWeek-s2-16.is-done").count() == 1
          and page.locator(".rd-p-week.is-review").count() == 11
          and page.locator("#rdPrintDo").count() == 1 and page.locator("#rdPrintBack").count() == 1)
    overflow(page, "[iPhone] A4 로드맵 인쇄 뷰")
    page.emulate_media(media="print")
    page.wait_for_timeout(220)
    road_pdf = os.path.join(SHOT_DIR, "a4-realdeal-roadmap.pdf") if shots else "/tmp/kinglingo-v33-roadmap.pdf"
    page.pdf(path=road_pdf, format="A4", print_background=True)
    road_txt = pdf_compact(road_pdf)
    check("[iPhone] A4 로드맵 PDF 1쪽 · 세로 · 본문 판독 (12개월·ZERO TO ONE·SPEAKING 2.0)",
          pdf_page_count(road_pdf) == 1 and os.path.getsize(road_pdf) > 1500
          and ("12개월학습로드맵" in road_txt) and ("ZEROTOONE" in road_txt) and ("SPEAKING2.0" in road_txt) and ("왕초보3개월" in road_txt),
          "%s pages / %d chars" % (pdf_page_count(road_pdf), len(road_txt)))
    if PdfReader:
        try:
            box = PdfReader(road_pdf).pages[0].mediabox
            check("[iPhone] A4 로드맵 PDF 세로 방향 (595×842)", float(box.height) > float(box.width), "%sx%s" % (box.width, box.height))
        except Exception:  # noqa: BLE001
            check("[iPhone] A4 로드맵 PDF 세로 방향 (595×842)", False)
    page.emulate_media(media="screen")
    page.wait_for_timeout(160)
    page.click("#rdPrintBack")
    page.wait_for_timeout(300)
    check("[iPhone] 인쇄 뷰 → 로드맵 복귀",
          page.evaluate("() => window.KingApp.__ui.view") == "realdeal33"
          and page.evaluate("() => window.KingRealDeal33.debug().view") == "roadmap")

    # 오늘 화면 배너 갱신
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(320)
    check("[iPhone] 오늘 리얼딜 배너 갱신 — 내 스토리 1/16 · 로드맵 9% · 4/44주",
          "내 스토리 1/16 주제" in page.inner_text("#rdTodayBanner")
          and "로드맵 9%" in page.inner_text("#rdTodayBanner")
          and "4/44주" in page.inner_text("#rdTodayBanner"), page.inner_text("#rdTodayBanner"))
    check("[iPhone] 오늘 편성표 카드 갱신 — 완료 반영",
          "12트랙 통합 학습 편성표" in page.inner_text("#ssTodayCard") and "완료 0/84일" in page.inner_text("#ssTodayCard"))
    overflow(page, "[iPhone] 오늘 복귀")

    # 딥링크 해시 (#schedule33 / #realdeal33)
    page.goto("about:blank")
    page.goto(base + "#schedule33", wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(500)
    check("[iPhone] 해시 진입 #schedule33 → 편성표", page.evaluate("() => window.KingApp.__ui.view") == "schedule33"
          and page.locator("#ssOverview").count() == 1)
    page.goto("about:blank")
    page.goto(base + "#realdeal33", wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(500)
    check("[iPhone] 해시 진입 #realdeal33 → 리얼딜 허브", page.evaluate("() => window.KingApp.__ui.view") == "realdeal33"
          and page.locator("#rdHero").count() == 1)

    check("[iPhone] 콘솔 에러 0", not errs, errs[:3])
    check("[iPhone] 페이지 예외 0", not perrs, perrs[:3])
    ctx.close()

    if shots:
        for p in ["01-realdeal-story-builder.png", "02-realdeal-z1s1s2-roadmap.png", "03-master-schedule-in-app.png",
                  "raw-04-schedule-overview.png", "a4-schedule-elem-beginner.pdf", "a4-realdeal-roadmap.pdf"]:
            fp = os.path.join(SHOT_DIR, p)
            if os.path.exists(fp):
                print("primary", fp)


def run_desktop(browser, base):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    ctx.add_init_script(TTS_INIT_JS)
    page = ctx.new_page()
    errs, perrs = [], []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrs.append(str(e)))
    resp = page.goto(base, wait_until="load")
    check("[데스크톱 1440] HTTP 200", resp.status == 200, resp.status)
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(500)
    overflow(page, "[데스크톱 1440] 루트 홈")
    reset_app(page)
    check("[데스크톱 1440] 오늘 — 통합 편성표 카드 · 리얼딜 배너",
          page.locator("#ssTodayCard").count() == 1 and page.locator("#rdTodayBanner").count() == 1)
    page.click("#ssTodayCard")
    page.wait_for_timeout(300)
    check("[데스크톱 1440] 편성표 전체 보기 — 매트릭스 12행",
          page.locator(".ss-matrix-row").count() == 12 and page.locator("#ssOverview").count() == 1)
    overflow(page, "[데스크톱 1440] 편성표 전체 보기")
    page.evaluate("() => window.KingSchedule33.openTrack('high-advanced')")
    page.wait_for_timeout(300)
    check("[데스크톱 1440] 고등 고급 편성표 — 7일 · 43블록",
          page.locator(".ss-day-card").count() == 7 and page.locator(".ss-block").count() == 43
          and page.inner_text("#ssTrackTitle") != "")
    overflow(page, "[데스크톱 1440] 고등 고급 편성표")
    page.click("#ssPrintBtn")
    page.wait_for_timeout(320)
    check("[데스크톱 1440] A4 편성표 인쇄 뷰", page.evaluate("() => window.KingApp.__ui.view") == "schedule33Print"
          and page.locator("#ssPaper").count() == 1 and page.locator(".ss-p-block").count() == 43)
    overflow(page, "[데스크톱 1440] A4 편성표 인쇄 뷰")
    page.click("#ssPrintBack")
    page.wait_for_timeout(260)
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(260)
    page.evaluate("() => window.KingApp.openRealDeal33()")
    page.wait_for_timeout(320)
    check("[데스크톱 1440] 리얼딜 허브 — 카드 3", page.locator("#rdHero").count() == 1 and page.locator(".rd-hub-card").count() == 3)
    overflow(page, "[데스크톱 1440] 리얼딜 허브")
    page.click("#rdOpenBuilder")
    page.wait_for_timeout(300)
    check("[데스크톱 1440] 주제 16개", page.locator(".rd-topic-card").count() == 16)
    overflow(page, "[데스크톱 1440] 주제 목록")
    page.click("#rdTopic-my-future")
    page.wait_for_timeout(320)
    check("[데스크톱 1440] 10년 후의 나 스튜디오 — 4단계 · 템플릿 5",
          page.locator(".rd-step").count() == 4 and page.locator(".rd-template").count() == 5
          and "Ten Years Later" in page.inner_text(".rd-head-title"))
    overflow(page, "[데스크톱 1440] 리얼딜 스튜디오")
    page.evaluate("() => window.KingRealDeal33.openRoadmap()")
    page.wait_for_timeout(300)
    check("[데스크톱 1440] 로드맵 — 44주", page.locator(".rd-week").count() == 44 and page.locator(".rd-stage").count() == 3)
    overflow(page, "[데스크톱 1440] 로드맵")
    page.click("#rdRoadPrint")
    page.wait_for_timeout(320)
    check("[데스크톱 1440] A4 로드맵 인쇄 뷰", page.evaluate("() => window.KingApp.__ui.view") == "realdeal33Print"
          and page.locator("#rdPaper").count() == 1 and page.locator(".rd-p-week").count() == 44)
    overflow(page, "[데스크톱 1440] A4 로드맵 인쇄 뷰")
    page.click("#rdPrintBack")
    page.wait_for_timeout(260)
    page.evaluate("() => window.KingRealDeal33.openStories()")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 내 스토리 보관함 — 빈 상태 안내", page.locator("#rdStoriesEmpty").count() == 1)
    overflow(page, "[데스크톱 1440] 내 스토리")
    check("[데스크톱 1440] 콘솔 에러 0", not errs, errs[:3])
    check("[데스크톱 1440] 페이지 예외 0", not perrs, perrs[:3])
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
    print("base:", base)
    if shots:
        os.makedirs(SHOT_DIR, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        run_mobile(browser, base, shots)
        run_desktop(browser, base)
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
