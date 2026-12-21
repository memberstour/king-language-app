#!/usr/bin/env python3
"""킹링고 v31(💌 Steady365 데일리 드롭 · 주말 복습 & 4주 완주 챌린지) 로컬/라이브 점검
  · 데스크톱 1440×900 + 아이폰 390×844, HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · 서비스 워커 캐시 이름(kinglingo-v31) · js/steady31.js 서빙·precache
  · ① 💌 오늘의 10분 데일리 드롭: 오늘 화면 배너·더 배우기 타일, 트랙 필터(영어/일본어/중국어/스페인어),
       4트랙 × 28일 × 표현 3개 피드, 오늘의 드롭 상세(원문·발음·뜻·예문), TTS(보통/천천히, 언어별 코드 en-US/ja-JP/zh-CN/es-ES),
       따라 말하기 체크, 내 문장 저장, 완료 체크(+10 XP)·완료 도장, 이전 드롭 소급 열람·미래 잠김
  · ② 🔥 주말 복습 과제 & 4주(28일) 완주 챌린지 보드: 주차 탭, 5문항 빈칸/4지선다 채점·오답 즉시 확인·다시 풀기,
       28일 출석 도장판, 주간 제출 현황, 달성률·연속·최고 연속, 시뮬레이션 환급/완주 배지 100% 확인
  · 🖨️ A4 데일리 드롭 & 주말 복습 학습지: 오늘의 드롭(3표현·따라쓰기 6줄·테스트 3·정답 3) / 1주차(7·5·5) 확인,
       PDF 1쪽 생성(pypdf로 페이지 수 검사)
사용:
  python3 tools/v31_live_check.py                 # 로컬(저장소를 직접 서빙)
  python3 tools/v31_live_check.py --live          # 깃허브 페이지 라이브
  python3 tools/v31_live_check.py --live --shots  # 라이브에서 downloads/kinglingo-v31/ 핵심 4장+원본
"""
import functools
import http.server
import os
import shutil
import socketserver
import sys
import threading

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (
        ":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

try:
    from PIL import Image
except Exception:  # noqa: BLE001
    Image = None

try:
    from pypdf import PdfReader
except Exception:  # noqa: BLE001
    PdfReader = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE_URL = os.environ.get("LIVE_ROOT", "https://memberstour.github.io/king-language-app/")
LOCAL_PORT = int(os.environ.get("V31_PORT", "8797"))
SHOT_DIR = os.environ.get("LINGO_V31_SHOT_OUT", "/workspace/downloads/kinglingo-v31")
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
      setTimeout(function () { if (u.onend) u.onend(); }, 300);
    },
    getVoices: function () {
      return [
        { lang: 'en-US', name: 'Test EN', localService: true },
        { lang: 'ja-JP', name: 'Test JA', localService: true },
        { lang: 'zh-CN', name: 'Test ZH', localService: true },
        { lang: 'es-ES', name: 'Test ES', localService: true }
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


def tall_shot(page, path, max_h=3600, width=390):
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
    page.wait_for_timeout(320)
    page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
    page.wait_for_timeout(280)
    page.screenshot(path=path)
    print("saved", path)
    page.set_viewport_size({"width": width, "height": 844 if width <= 500 else 900})
    page.wait_for_timeout(280)
    return path


def compose_row(paths, out_path, panel_w=450, pad=16):
    """스크린샷 여러 장을 가로로 이어 붙여 한 장의 요약 이미지로 저장합니다."""
    if not Image or not all(os.path.exists(p) for p in paths):
        return None
    imgs = []
    for p in paths:
        im = Image.open(p).convert("RGB")
        ratio = float(panel_w) / im.width
        im = im.resize((panel_w, max(1, int(im.height * ratio))), Image.LANCZOS)
        imgs.append(im)
    h = max(im.height for im in imgs) + pad * 2
    w = panel_w * len(imgs) + pad * (len(imgs) + 1)
    canvas = Image.new("RGB", (w, h), (243, 244, 246))
    x = pad
    for im in imgs:
        canvas.paste(im, (x, pad))
        x += panel_w + pad
    canvas.save(out_path)
    print("composed", out_path)
    return out_path


def pdf_page_count(path):
    if PdfReader is not None and os.path.exists(path):
        try:
            return len(PdfReader(path).pages)
        except Exception:  # noqa: BLE001
            return -1
    if os.path.exists(path):
        with open(path, "rb") as f:
            data = f.read()
        return data.count(b"/Type /Page") - data.count(b"/Type /Pages")
    return -1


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

    # 자산 HTTP 200 · 캐시 v31 · 스크립트 포함
    assets = page.evaluate("""async () => {
      const list = ['./', './index.html', './css/styles.css', './js/steady31.js', './js/store.js', './js/app.js', './sw.js'];
      const out = [];
      for (const u of list) {
        try { const r = await fetch(u, { cache: 'no-store' }); out.push([u, r.status, r.ok]); }
        catch (e) { out.push([u, 0, false]); }
      }
      return out;
    }""")
    check("[iPhone] 자산 HTTP 200 (7개)", all(a[2] for a in assets), [a for a in assets if not a[2]])
    sw_txt = page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text())")
    idx_txt = page.evaluate("() => fetch('./index.html', {cache:'no-store'}).then(r => r.text())")
    check("[iPhone] sw.js 캐시 kinglingo-v31 · steady31 precache",
          'kinglingo-v31' in sw_txt and './js/steady31.js' in sw_txt, sw_txt.split("\n")[4] if len(sw_txt.split("\n")) > 4 else "")
    check("[iPhone] index.html steady31 스크립트", './js/steady31.js' in idx_txt)
    check("[iPhone] 페이지 타이틀 킹링고", "킹링고" in page.title(), page.title())

    # 오늘 화면 배너·타일
    page.evaluate("() => { window.KingStore.resetAll(); window.KingSteady31.reset(); window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(320)
    check("[iPhone] 오늘 화면 💌 배너", page.locator("#stTodayBanner").count() == 1
          and "오늘의 10분 데일리 드롭" in page.inner_text("#stTodayBanner")
          and "오늘 Day 1" in page.inner_text("#stTodayBanner")
          and "완료 0/28" in page.inner_text("#stTodayBanner"), page.inner_text("#stTodayBanner"))
    check("[iPhone] 더 배우기 Steady365 타일", page.locator(".feature-tile", has_text="Steady365 데일리 드롭").count() == 1)
    overflow(page, "[iPhone] 오늘")

    # 허브(피드)
    page.click("#stTodayBanner")
    page.wait_for_timeout(320)
    check("[iPhone] Steady365 허브 열림", page.evaluate("() => window.KingApp.__ui.view") == "steady31"
          and page.evaluate("() => window.KingSteady31.debug().view") == "hub"
          and page.locator("#stHero").count() == 1 and page.locator("#stTodayCard").count() == 1)
    check("[iPhone] 허브 — 트랙 4개 · 피드 28일 · 오늘의 표현 3개", page.locator(".st-track").count() == 4
          and page.locator(".st-feed-card").count() == 28 and page.locator(".st-today-exp").count() == 3
          and "오늘 Day 1" in page.inner_text("#stHeroDay") and "완료 0 / 28" in page.inner_text("#stHeroDone"))
    check("[iPhone] 허브 — 기본 영어 트랙", page.evaluate("() => window.KingSteady31.debug().track") == "en"
          and "is-active" in page.get_attribute("#stTrack-en", "class")
          and "뉴스 헤드라인" in page.inner_text("#stTodayTitle")
          and "뉴스 헤드라인" in page.inner_text("#stFeed-1"))
    overflow(page, "[iPhone] 허브")
    hub_shot = None
    if shots:
        hub_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-01-hub.png"))

    # 트랙 필터 4개 언어
    page.click("#stTrack-ja")
    page.wait_for_timeout(220)
    check("[iPhone] 트랙 필터 — 일본어", page.evaluate("() => window.KingSteady31.debug().track") == "ja"
          and "is-active" in page.get_attribute("#stTrack-ja", "class")
          and "일드" in page.inner_text("#stTodayTitle") and "일드" in page.inner_text("#stFeed-1")
          and page.locator(".st-feed-card").count() == 28)
    page.click("#stTrack-zh")
    page.wait_for_timeout(220)
    check("[iPhone] 트랙 필터 — 중국어", page.evaluate("() => window.KingSteady31.debug().track") == "zh"
          and "일상" in page.inner_text("#stTodayTitle") and "일상 ①" in page.inner_text("#stFeed-1"))
    page.click("#stTrack-es")
    page.wait_for_timeout(220)
    check("[iPhone] 트랙 필터 — 스페인어", page.evaluate("() => window.KingSteady31.debug().track") == "es"
          and "인사" in page.inner_text("#stTodayTitle") and "인사 ①" in page.inner_text("#stFeed-1"))
    page.click("#stTrack-en")
    page.wait_for_timeout(220)
    check("[iPhone] 트랙 필터 — 영어 복귀", page.evaluate("() => window.KingSteady31.debug().track") == "en"
          and "뉴스 헤드라인" in page.inner_text("#stTodayTitle"))

    # TTS — 언어별 코드(en-US / ja-JP / zh-CN / es-ES), 보통/천천히
    tts_ok = True
    tts_detail = []
    for tid, loc in [("en", "en-US"), ("ja", "ja-JP"), ("zh", "zh-CN"), ("es", "es-ES")]:
        page.evaluate("(t) => { window.KingStore.steady31.setTrack(t); window.KingSteady31.openDrop(1); window.__ttsCalls = []; }", tid)
        page.wait_for_timeout(180)
        e0 = page.evaluate("() => window.KING_STEADY31.dropFor(window.KingSteady31.debug().track, 1).expressions[0]")
        page.click("#stListen-0")
        page.wait_for_timeout(80)
        page.click("#stExListen-0")
        page.wait_for_timeout(80)
        calls = page.evaluate("() => window.__ttsCalls.slice()")
        ok = (len(calls) >= 2 and calls[0]["lang"] == loc and calls[0]["text"] == e0["text"]
              and abs(calls[0]["rate"] - 0.95) < 0.01 and calls[1]["text"] == e0["example"]
              and calls[1]["lang"] == loc and abs(calls[1]["rate"] - 0.95) < 0.01)
        if not ok:
            tts_ok = False
        tts_detail.append((tid, calls[:2]))
    check("[iPhone] TTS — 언어별 코드·표현/예문 듣기(보통 0.95)", tts_ok, tts_detail if not tts_ok else "")
    # 천천히 토글
    page.evaluate("() => { window.KingStore.steady31.setTrack('en'); window.KingSteady31.openDrop(1); window.__ttsCalls = []; }")
    page.wait_for_timeout(180)
    page.click("#stRateSlow")
    page.wait_for_timeout(120)
    page.click("#stListen-1")
    page.wait_for_timeout(100)
    slow_calls = page.evaluate("() => window.__ttsCalls.slice()")
    check("[iPhone] TTS 천천히 토글(0.7×)", len(slow_calls) >= 1 and slow_calls[-1]["lang"] == "en-US"
          and abs(slow_calls[-1]["rate"] - 0.7) < 0.01
          and slow_calls[-1]["text"] == page.evaluate("() => window.KING_STEADY31.dropFor('en', 1).expressions[1].text"),
          slow_calls[-1:] if slow_calls else [])
    page.click("#stRateNormal")
    page.wait_for_timeout(120)

    # 드롭 상세 — 표현·따라 말하기·내 문장·완료 도장
    check("[iPhone] 드롭 상세 — Day 1 · 표현 3개 · 원문·발음·뜻·예문", page.evaluate("() => window.KingSteady31.debug().view") == "drop"
          and page.locator(".st-exp").count() == 3
          and page.inner_text("#stExpText-0") == "ahead of"
          and page.inner_text("#stExpReading-0") == "어헤드 어브"
          and page.inner_text("#stExpKo-0") == "~를 앞두고"
          and "ahead of" in page.inner_text("#stExpEx-0")
          and page.locator("#stExpEx-1").count() == 1 and page.locator("#stExpExKo-1").count() == 1
          and page.locator("#stListen-0").count() == 1 and page.locator("#stShadow-0").count() == 1)
    overflow(page, "[iPhone] 드롭 상세")

    page.click("#stComplete")
    page.wait_for_timeout(220)
    check("[iPhone] 따라 말하기·내 문장 없이 완료 → 안내만", page.locator("#stDoneMsg").count() == 1
          and page.evaluate("() => window.KingStore.steady31.state('en').done['1']") is None)
    xp_before = page.evaluate("() => window.KingStore.get().xp")
    for i in range(3):
        page.click("#stShadow-%d" % i)
        page.wait_for_timeout(120)
    check("[iPhone] 따라 말하기 3개 체크", page.evaluate("() => window.KingStore.steady31.state('en').shadow['1'].join(',')") == "true,true,true"
          and page.get_attribute("#stShadow-2", "aria-pressed") == "true")
    sentence = "Ahead of the meeting, I checked my notes."
    page.fill("#stSentenceInput", sentence)
    page.click("#stSentenceSave")
    page.wait_for_timeout(220)
    check("[iPhone] 내 문장 저장", page.evaluate("() => window.KingStore.steady31.state('en').sentences['1'].text") == sentence
          and sentence in page.inner_text("#stSentenceSaved"), page.inner_text("#stSentenceSaved"))
    page.click("#stComplete")
    page.wait_for_timeout(300)
    xp_after = page.evaluate("() => window.KingStore.get().xp")
    check("[iPhone] 완료 도장 +XP(+10) · 저장", page.locator("#stDoneStamp").count() == 1
          and "완료 도장" in page.inner_text("#stDoneStamp")
          and xp_after == xp_before + 10
          and page.evaluate("() => window.KingStore.steady31.state('en').done['1'].at") is not None
          and "연속 1일" in page.inner_text("#stDoneNote")
          and "완료 1 / 28일" in page.inner_text("#stDoneNote"), page.inner_text("#stDoneNote"))
    overflow(page, "[iPhone] 드롭 완료")
    drop_shot = None
    if shots:
        drop_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-02-drop.png"), 3200)
        shutil.copyfile(drop_shot, os.path.join(SHOT_DIR, "02-drop-detail-done.png"))

    page.click("#stDoneFeed")
    page.wait_for_timeout(260)
    check("[iPhone] 피드 갱신 — Day 1 완료 도장", "is-done" in page.get_attribute("#stFeed-1", "class")
          and "✓ 완료" in page.inner_text("#stFeed-1")
          and "오늘 완료 ✓" in page.inner_text("#stTodayMeta")
          and "완료 1 / 28" in page.inner_text("#stHeroDone"))

    # 이전 드롭 소급 열람 — 시작일을 3일 전으로 (Day 3 = 오늘)
    page.evaluate("""() => {
      const today = window.KingCore.dateKey();
      window.KingStore.steady31.setStart('en', window.KingCore.addDays(today, -2));
      window.KingApp.openSteady31();
    }""")
    page.wait_for_timeout(320)
    check("[iPhone] Day 3 — 이전 드롭 열람 가능·미래 잠김", page.evaluate("() => window.KingSteady31.debug().tracker.dayIdx") == 3
          and not page.is_disabled("#stFeed-2")
          and "is-locked" in page.get_attribute("#stFeed-4", "class")
          and page.is_disabled("#stFeed-4")
          and "오늘 Day 3" in page.inner_text("#stHeroDay"))
    page.click("#stFeed-2")
    page.wait_for_timeout(260)
    check("[iPhone] 이전 드롭 소급 열람 — Day 2", page.evaluate("() => window.KingSteady31.debug().day") == 2
          and "경제 뉴스" in page.inner_text("#stDropTitle")
          and page.inner_text("#stExpText-0") == "keep pace with")
    for i in range(3):
        page.click("#stShadow-%d" % i)
        page.wait_for_timeout(110)
    page.click("#stComplete")
    page.wait_for_timeout(280)
    check("[iPhone] Day 2 소급 완료 — 도장 2일", page.evaluate("() => window.KingStore.steady31.tracker('en').doneCount") == 2
          and "완료 2 / 28일" in page.inner_text("#stDoneNote"), page.inner_text("#stDoneNote"))
    page.click("#stDoneFeed")
    page.wait_for_timeout(260)

    # 오늘 배너 갱신 (Day 3 · 완료 2/28 · 연속 1일) → 다시 허브로
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(280)
    check("[iPhone] 오늘 배너 갱신 — Day 3 · 완료 2/28 · 연속 1일", "오늘 Day 3" in page.inner_text("#stTodayBanner")
          and "완료 2/28" in page.inner_text("#stTodayBanner")
          and "연속 1일" in page.inner_text("#stTodayBanner"), page.inner_text("#stTodayBanner"))
    overflow(page, "[iPhone] 오늘 복귀")
    page.click("#stTodayBanner")
    page.wait_for_timeout(300)

    # 주말 복습 과제 — 5문항 채점·오답 즉시 확인
    page.click("#stOpenReview")
    page.wait_for_timeout(280)
    check("[iPhone] 주말 복습 화면 — 4주 탭 · 5문항 · 4지선다", page.evaluate("() => window.KingSteady31.debug().view") == "review"
          and page.locator(".st-revweek").count() == 4 and page.locator(".st-q").count() == 5
          and page.locator(".st-opt").count() == 20 and "1주차 주말 복습" in page.inner_text("#stRevTitle"))
    overflow(page, "[iPhone] 주말 복습")
    page.click("#stRevSubmit")
    page.wait_for_timeout(200)
    check("[iPhone] 복습 빈 제출 → 안내", page.locator("#stRevMsg").count() == 1
          and "5문항" in page.inner_text("#stRevMsg")
          and page.evaluate("() => window.KingSteady31.debug().result") is None)
    q1 = page.evaluate("() => window.KING_STEADY31.quizForWeek('en', 1)")
    for i, q in enumerate(q1):
        page.click("#stOpt-%d-%d" % (i + 1, q["answer"]))
        page.wait_for_timeout(90)
    check("[iPhone] 복습 선택 5개 표시", page.locator(".st-opt.is-picked").count() == 5)
    page.click("#stRevSubmit")
    page.wait_for_timeout(300)
    check("[iPhone] 복습 채점 — 5/5 · 100% · 오답 해설", page.locator("#stRevResult").count() == 1
          and page.inner_text("#stRevScore") == "5 / 5" and page.inner_text("#stRevPct") == "100%"
          and page.locator(".st-qfb.is-ok").count() == 5
          and page.evaluate("() => window.KingStore.steady31.state('en').reviews['1'].best") == 5
          and page.evaluate("() => window.KingStore.steady31.state('en').reviews['1'].tries") == 1)
    overflow(page, "[iPhone] 복습 결과")
    review_ok_shot = None
    if shots:
        review_ok_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-03a-review-5of5.png"), 3200)

    # 다시 풀기 — 1번 일부러 틀렸을 때 오답 즉시 확인
    page.click("#stRevRetry")
    page.wait_for_timeout(220)
    check("[iPhone] 다시 풀기 — 선택 초기화", page.locator(".st-opt.is-picked").count() == 0
          and page.locator("#stRevResult").count() == 0)
    wrong_idx = (q1[0]["answer"] + 1) % 4
    page.click("#stOpt-1-%d" % wrong_idx)
    page.wait_for_timeout(100)
    for i in range(1, len(q1)):
        page.click("#stOpt-%d-%d" % (i + 1, q1[i]["answer"]))
        page.wait_for_timeout(90)
    page.click("#stRevSubmit")
    page.wait_for_timeout(300)
    check("[iPhone] 복습 오답 즉시 확인 — 4/5 · 정답·해설 표시", page.inner_text("#stRevScore") == "4 / 5"
          and page.locator("#stQFb-1.is-no").count() == 1
          and q1[0]["answerText"] in page.inner_text("#stQFb-1")
          and "Day" in page.inner_text("#stQFb-1")
          and page.locator("#stOpt-1-%d.is-wrong" % wrong_idx).count() == 1
          and page.locator("#stOpt-1-%d.is-right" % q1[0]["answer"]).count() == 1
          and page.evaluate("() => window.KingStore.steady31.state('en').reviews['1'].best") == 5
          and page.evaluate("() => window.KingStore.steady31.state('en').reviews['1'].tries") == 2)
    overflow(page, "[iPhone] 복습 오답 확인")
    review_wrong_shot = None
    if shots:
        review_wrong_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-03b-review-wrong.png"), 3200)

    # 2주차 탭 전환
    page.click("#stRevWeek-2")
    page.wait_for_timeout(260)
    q2 = page.evaluate("() => window.KING_STEADY31.quizForWeek('en', 2)")
    check("[iPhone] 복습 2주차 전환", page.evaluate("() => window.KingSteady31.debug().reviewWeek") == 2
          and "2주차" in page.inner_text("#stRevTitle")
          and page.inner_text("#stQPrompt-2") == q2[1]["prompt"]
          and page.locator(".st-q").count() == 5)

    # 4주(28일) 완주 챌린지 보드
    page.evaluate("() => window.KingSteady31.openBoard()")
    page.wait_for_timeout(300)
    check("[iPhone] 챌린지 보드 — 28칸 · 도장 2 · 오늘 Day 3 · 복습 1/4", page.evaluate("() => window.KingSteady31.debug().view") == "board"
          and page.locator(".st-cell").count() == 28
          and "is-stamped" in page.get_attribute("#stCell-1", "class")
          and "is-stamped" in page.get_attribute("#stCell-2", "class")
          and "is-today" in page.get_attribute("#stCell-3", "class")
          and page.is_disabled("#stCell-4")
          and "2 / 28일" in page.inner_text("#stStatDone")
          and "1 / 4주" in page.inner_text("#stStatReviews")
          and "Day 3" in page.inner_text("#stStatToday")
          and "is-done" in page.get_attribute("#stWRow-1", "class")
          and "✓ 제출" in page.inner_text("#stWRow-1")
          and page.locator(".st-badge").count() == 4)
    tr_now = page.evaluate("() => window.KingStore.steady31.tracker('en')")
    check("[iPhone] 보드 달성률 — (출석 2 + 복습 1) / 32 = 9% · 환급 도전 게이지", page.inner_text("#stBoardPct") == "%d%%" % tr_now["pct"]
          and tr_now["pct"] == round(3 / 32 * 100)
          and ("환급 도전 %d%%" % tr_now["pct"]) in page.inner_text("#stRefundPct")
          and "완주까지 26일" in page.inner_text("#stRefundBadge"), page.inner_text("#stRefundBadge"))
    overflow(page, "[iPhone] 챌린지 보드")
    board_shot = None
    if shots:
        board_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-03c-board.png"), 3200)

    # 🖨️ A4 학습지 인쇄 (1쪽)
    page.click("#stBoardPrint")
    page.wait_for_timeout(320)
    check("[iPhone] A4 인쇄 뷰 — 오늘의 드롭(3표현·6줄·3문항·정답 3)", page.evaluate("() => window.KingApp.__ui.view") == "steady31Print"
          and page.evaluate("() => document.body.getAttribute('data-screen')") == "steady31Print"
          and page.locator("#stPaper").count() == 1
          and page.locator(".st-p-exp").count() == 3
          and page.locator(".st-p-write").count() == 3 and page.locator(".st-p-line").count() == 6
          and page.locator(".st-p-q").count() == 3 and page.locator(".st-p-key-item").count() == 3
          and "오늘의 드롭" in page.inner_text("#stPaperTitle")
          and "Day 3" in page.inner_text("#stPaperMeta") and "완료 2/28" in page.inner_text("#stPaperMeta")
          and page.locator("#stPrintDo").count() == 1 and page.locator("#stPrintBack").count() == 1)
    overflow(page, "[iPhone] A4 인쇄 뷰")
    page.emulate_media(media="print")
    page.wait_for_timeout(200)
    st_print = page.evaluate("""() => {
      const q = (s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e);
        return { display: cs.display, breakBefore: cs.breakBefore || cs.pageBreakBefore }; };
      return { top: q('#topbar'), nav: q('.st-print-nav'), paper: q('#stPaper'), tab: q('#tabbar') };
    }""")
    check("[iPhone] 인쇄: 상단·탭·버튼 숨김 · 종이 표시", st_print["top"]["display"] == "none"
          and st_print["tab"]["display"] == "none" and st_print["nav"]["display"] == "none"
          and st_print["paper"]["display"] != "none", st_print["nav"]["display"] if st_print["nav"] else None)
    day_print_shot = None
    if shots:
        day_print_shot = os.path.join(SHOT_DIR, "raw-04-a4-day.png")
        page.screenshot(path=day_print_shot, full_page=True)
        print("saved", day_print_shot)
        day_pdf = os.path.join(SHOT_DIR, "04-a4-worksheet-day.pdf")
        page.pdf(path=day_pdf, format="A4", print_background=True)
        print("saved", day_pdf)
        check("[iPhone] A4 오늘의 드롭 PDF 1쪽", pdf_page_count(day_pdf) == 1 and os.path.getsize(day_pdf) > 1500,
              "%s pages" % pdf_page_count(day_pdf))
        shutil.copyfile(day_print_shot, os.path.join(SHOT_DIR, "04-a4-worksheet.png"))
    else:
        day_pdf = os.path.join("/tmp", "kinglingo-v31-day.pdf")
        page.pdf(path=day_pdf, format="A4", print_background=True)
        check("[iPhone] A4 오늘의 드롭 PDF 1쪽", pdf_page_count(day_pdf) == 1 and os.path.getsize(day_pdf) > 1500,
              "%s pages" % pdf_page_count(day_pdf))
    page.emulate_media(media="screen")
    page.wait_for_timeout(160)

    page.click("#stPrintWeek-1")
    page.wait_for_timeout(260)
    check("[iPhone] A4 인쇄 뷰 — 1주차 주말 복습(7표현·5문항·정답 5)", page.locator(".st-p-exp").count() == 7
          and page.locator(".st-p-write").count() == 3 and page.locator(".st-p-q").count() == 5
          and page.locator(".st-p-key-item").count() == 5
          and "1주차 주말 복습" in page.inner_text("#stPaperTitle"))
    overflow(page, "[iPhone] A4 1주차 인쇄 뷰")
    page.emulate_media(media="print")
    page.wait_for_timeout(180)
    week_pdf = os.path.join(SHOT_DIR, "04-a4-worksheet-week1.pdf") if shots else "/tmp/kinglingo-v31-week1.pdf"
    page.pdf(path=week_pdf, format="A4", print_background=True)
    check("[iPhone] A4 1주차 PDF 1쪽", pdf_page_count(week_pdf) == 1 and os.path.getsize(week_pdf) > 1500,
          "%s pages" % pdf_page_count(week_pdf))
    page.emulate_media(media="screen")
    page.wait_for_timeout(160)
    page.click("#stPrintBack")
    page.wait_for_timeout(280)
    check("[iPhone] 인쇄 뷰 → 허브 복귀", page.evaluate("() => window.KingApp.__ui.view") == "steady31"
          and page.evaluate("() => window.KingSteady31.debug().view") == "hub")

    # 시뮬레이션 완주 — 28일 + 복습 4주 → 100% · 완주 배지
    page.evaluate("""() => {
      const S = window.KingStore.steady31;
      for (let d = 3; d <= 28; d++) S.complete('en', d);
      for (let w = 2; w <= 4; w++) S.saveReview('en', w, { score: 5, total: 5 });
      window.KingSteady31.openBoard();
    }""")
    page.wait_for_timeout(300)
    check("[iPhone] 28일 + 복습 4주 완주 — 100% · 완주 배지", page.inner_text("#stBoardPct") == "100%"
          and "완주 배지" in page.inner_text("#stRefundBadge")
          and page.locator(".st-badge.is-on").count() == 4
          and page.locator(".st-cell.is-stamped").count() == 28
          and page.evaluate("() => window.KingSteady31.debug().tracker.badge") is True)
    overflow(page, "[iPhone] 챌린지 완주")

    check("[iPhone] 콘솔 에러 0", not errs, errs[:3])
    check("[iPhone] 페이지 예외 0", not perrs, perrs[:3])
    ctx.close()

    if shots:
        hub_shot and shutil.copyfile(hub_shot, os.path.join(SHOT_DIR, "01-daily-drop-hub.png"))
        rb = compose_row([review_ok_shot, review_wrong_shot, board_shot],
                         os.path.join(SHOT_DIR, "03-weekend-review-board.png"), panel_w=440)
        for p in (os.path.join(SHOT_DIR, "01-daily-drop-hub.png"), os.path.join(SHOT_DIR, "02-drop-detail-done.png"),
                  rb, day_print_shot, os.path.join(SHOT_DIR, "04-a4-worksheet.png")):
            if p and os.path.exists(p):
                print("primary", p)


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
    page.evaluate("() => { window.KingStore.resetAll(); window.KingSteady31.reset(); window.KingApp.openSteady31(); }")
    page.wait_for_timeout(320)
    check("[데스크톱 1440] Steady365 허브 — 트랙 4 · 피드 28", page.locator("#stHero").count() == 1
          and page.locator(".st-track").count() == 4 and page.locator(".st-feed-card").count() == 28)
    overflow(page, "[데스크톱 1440] 허브")
    page.click("#stStartToday")
    page.wait_for_timeout(280)
    check("[데스크톱 1440] 드롭 상세 — 표현 3개", page.evaluate("() => window.KingSteady31.debug().view") == "drop"
          and page.locator(".st-exp").count() == 3 and page.locator("#stListen-0").count() == 1)
    overflow(page, "[데스크톱 1440] 드롭 상세")
    for i in range(3):
        page.click("#stShadow-%d" % i)
        page.wait_for_timeout(90)
    page.fill("#stSentenceInput", "On the back of good weather, sales rose.")
    page.click("#stSentenceSave")
    page.wait_for_timeout(150)
    page.click("#stComplete")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 완료 도장 · 1일", page.locator("#stDoneStamp").count() == 1
          and page.evaluate("() => window.KingStore.steady31.tracker('en').doneCount") == 1)
    overflow(page, "[데스크톱 1440] 드롭 완료")
    page.evaluate("() => window.KingSteady31.openReview(1)")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 주말 복습 5문항", page.locator(".st-q").count() == 5 and page.locator(".st-opt").count() == 20)
    overflow(page, "[데스크톱 1440] 주말 복습")
    q1 = page.evaluate("() => window.KING_STEADY31.quizForWeek('en', 1)")
    for i, q in enumerate(q1):
        page.click("#stOpt-%d-%d" % (i + 1, q["answer"]))
        page.wait_for_timeout(70)
    page.click("#stRevSubmit")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 복습 채점 5/5", page.inner_text("#stRevScore") == "5 / 5"
          and page.locator(".st-qfb.is-ok").count() == 5)
    overflow(page, "[데스크톱 1440] 복습 결과")
    page.click("#stRevBoard")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 챌린지 보드 28칸", page.evaluate("() => window.KingSteady31.debug().view") == "board"
          and page.locator(".st-cell").count() == 28 and page.locator(".st-cell.is-stamped").count() == 1)
    overflow(page, "[데스크톱 1440] 챌린지 보드")
    page.click("#stBoardPrint")
    page.wait_for_timeout(280)
    check("[데스크톱 1440] A4 인쇄 뷰", page.evaluate("() => window.KingApp.__ui.view") == "steady31Print"
          and page.locator(".st-p-exp").count() == 3 and page.locator(".st-p-q").count() == 3)
    overflow(page, "[데스크톱 1440] A4 인쇄 뷰")
    page.pdf(path="/tmp/kinglingo-v31-desktop.pdf", format="A4", print_background=True)
    check("[데스크톱 1440] A4 PDF 1쪽", pdf_page_count("/tmp/kinglingo-v31-desktop.pdf") == 1)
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
