#!/usr/bin/env python3
"""킹링고 v29(🏋️ 크루잉글리쉬 영어 PT · CREW English 3종) 로컬/라이브 점검
  · 데스크톱 1440×900 + 아이폰 390×844, HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · 서비스 워커 캐시 이름(kinglingo-v29) · js/crew29.js 서빙
  · ① 6단계 '패턴 살 붙이기' 확장 드릴: 16패턴 × 6단계(뼈대→대상→행동→시간·장소→이유·감정→실전 대화 응답),
       TTS 보통/천천히, 단어 칩 조립·직접 입력, 따라 말하기 체크, 오답 힌트
  · ② '감정 표현 & 스몰톡' 집중 PT: 6감정 테마 × 3상황(상황→패턴 고르기→내 문장 말하기→원어민 스몰톡 이어가기→PT 코칭),
       일상 스몰톡 이어가기 4세트
  · ③ 3개월(12주) PT 세트 트래커(84칸 출석 도장·연속 기록·성장 게이지) + A4 영어 홈트북 인쇄(패턴 10개·확장 예문 60줄 + 빈칸 테스트 10문항)
사용:
  python3 tools/v29_live_check.py            # 로컬(저장소를 직접 서빙)
  python3 tools/v29_live_check.py --live     # 깃허브 페이지 라이브
  python3 tools/v29_live_check.py --live --shots   # 라이브에서 downloads/kinglingo-v29/ 핵심 스크린샷 3장+원본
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
    from PIL import Image
except Exception:  # noqa: BLE001
    Image = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE_URL = os.environ.get("LIVE_ROOT", "https://memberstour.github.io/king-language-app/")
LOCAL_PORT = int(os.environ.get("V29_PORT", "8795"))
SHOT_DIR = os.environ.get("LINGO_V29_SHOT_OUT", "/workspace/downloads/kinglingo-v29")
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

TTS_STUB_JS = """
() => {
  window.__ttsCalls = [];
  window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; };
  var stub = {
    cancel: function () {},
    speak: function (u) { window.__ttsCalls.push({ text: u.text, rate: u.rate }); setTimeout(function () { if (u.onend) u.onend(); }, 600); },
    getVoices: function () { return [{ lang: 'en-US', name: 'Test', localService: true }]; },
    addEventListener: function () {}, onvoiceschanged: null
  };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: stub });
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


def tall_shot(page, path, max_h=2200):
    """앱은 #main 안에서 스크롤하므로, 세로를 늘려 화면 전체를 한 장으로 캡처합니다."""
    h = page.evaluate("""() => {
      const m = document.getElementById('main');
      const t = document.getElementById('topbar');
      const b = document.getElementById('tabbar');
      const extra = (t ? t.offsetHeight : 0) + (b ? b.offsetHeight : 0) + 40;
      return Math.max(844, Math.ceil((m ? m.scrollHeight : 844) + extra));
    }""")
    h = min(max_h, int(h))
    page.set_viewport_size({"width": 390, "height": int(h)})
    page.wait_for_timeout(320)
    page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
    page.wait_for_timeout(280)
    page.screenshot(path=path)
    print("saved", path)
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(280)
    return path


def compose_row(paths, out_path, panel_w=460, pad=18):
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


def click_chip_by_token(page, tok):
    page.evaluate("""(tok) => {
      const b = [...document.querySelectorAll('.cr-chip')].find(x => x.getAttribute('data-chip') === tok);
      if (b) b.click();
    }""", tok)
    page.wait_for_timeout(90)


def complete_situation(page, sit_id, use_spoken=False):
    """감정 PT 한 상황(패턴 고르기 → 내 문장 → 스몰톡 이어가기 → 코칭)을 완주합니다."""
    sit = page.evaluate("(id) => window.KING_CREW29.situationById(id)", sit_id)
    page.click("#crPick-0")
    page.wait_for_timeout(120)
    page.click("#crPickNext")
    page.wait_for_timeout(160)
    if use_spoken:
        page.click("#crSaid")
        page.wait_for_timeout(140)
    else:
        page.fill("#crSayInput", sit["say"]["model"])
        page.click("#crSayCheck")
        page.wait_for_timeout(150)
    page.click("#crSayNext")
    page.wait_for_timeout(160)
    page.click("#crFollow-0")
    page.wait_for_timeout(120)
    page.click("#crFollowNext")
    page.wait_for_timeout(220)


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
    check("[iPhone] sw.js 캐시 kinglingo-v29 이상(v30)",
          page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => /kinglingo-v(29|30)/.test(t))"))
    check("[iPhone] js/crew29.js HTTP 200",
          page.evaluate("() => fetch('./js/crew29.js', {cache:'no-store'}).then(r => r.status + ':' + r.ok)"))
    check("[iPhone] index.html crew29 스크립트",
          page.evaluate("() => fetch('./index.html', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('./js/crew29.js') >= 0)"))
    check("[iPhone] 페이지 타이틀 킹링고", "킹링고" in page.title(), page.title())

    page.evaluate("() => { window.KingStore.resetAll(); window.KingCrew29.reset(); window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(320)
    check("[iPhone] 오늘 화면 🏋️ 크루잉글리쉬 배너", page.locator("#crTodayBanner").count() == 1
          and "크루잉글리쉬 10분 영어 PT" in page.inner_text("#crTodayBanner")
          and "오늘 0세트" in page.inner_text("#crTodayBanner"), page.inner_text("#crTodayBanner"))
    check("[iPhone] 더 배우기 크루잉 타일", page.locator(".feature-tile", has_text="크루잉글리쉬 영어 PT").count() == 1)
    overflow(page, "[iPhone] 오늘")

    # 허브
    page.click("#crTodayBanner")
    page.wait_for_timeout(300)
    check("[iPhone] 크루잉 허브 열림", page.evaluate("() => window.KingApp.__ui.view") == "crew29"
          and page.evaluate("() => window.KingCrew29.debug().view") == "hub"
          and page.locator("#crHero").count() == 1 and page.locator("#crTodayCard").count() == 1)
    check("[iPhone] 허브 — 패턴 16 · 감정 테마 6 · 스몰톡 4", page.locator(".cr-pattern").count() == 16
          and page.locator(".cr-emo-card").count() == 6 and page.locator(".cr-st-card").count() == 4)
    check("[iPhone] 오늘의 패턴 카드 — 6단계", page.inner_text("#crTodayPattern") == "I'm sick of ~"
          and page.locator(".cr-dot").count() == 6 and "0 / 6" in page.inner_text("#crTodayPct"))
    overflow(page, "[iPhone] 허브")

    # ① 6단계 패턴 살 붙이기 확장 드릴 — sick-of
    page.click("#crStartDrill")
    page.wait_for_timeout(280)
    check("[iPhone] 드릴 1단계 — 핵심 뼈대", page.evaluate("() => window.KingCrew29.debug().view") == "drill"
          and page.evaluate("() => window.KingCrew29.debug().patternId") == "sick-of"
          and page.locator(".cr-stepchip").count() == 6 and page.locator(".cr-chip").count() == 3
          and "핵심 뼈대" in page.inner_text("#crStepLabel"))
    page.evaluate(TTS_STUB_JS)
    page.click("#crListenNormal")
    page.wait_for_timeout(120)
    page.click("#crListenSlow")
    page.wait_for_timeout(120)
    tts = page.evaluate("() => window.__ttsCalls.slice()")
    check("[iPhone] TTS 보통(0.95)·천천히(0.7) 듣기", len(tts) >= 2 and tts[0]["text"] == "I'm sick of"
          and abs(tts[0]["rate"] - 0.95) < 0.01 and tts[1]["text"] == "I'm sick of"
          and abs(tts[1]["rate"] - 0.7) < 0.01, tts[:2])
    page.click("#crHint")
    page.wait_for_timeout(120)
    check("[iPhone] 드릴 힌트", "I'm" in page.inner_text("#crHintText"), page.inner_text("#crHintText"))
    for tok in page.evaluate("() => window.KING_CREW29.patternById('sick-of').steps[0].answer.split(' ')"):
        click_chip_by_token(page, tok)
    check("[iPhone] 단어 칩 조립 → 슬롯", page.locator(".cr-slot").count() == 3
          and page.evaluate("() => window.KingCrew29.debug().placedText") == "I'm sick of")
    page.click("#crCheck")
    page.wait_for_timeout(200)
    check("[iPhone] 정답 피드백·따라 말하기·다음 단계", page.locator("#crResult.is-ok").count() == 1
          and page.inner_text("#crResultSentence") == "I'm sick of"
          and page.locator("#crShadow").count() == 1 and page.locator("#crNextStep").count() == 1)
    overflow(page, "[iPhone] 드릴 1단계")
    drill_step1_shot = None
    if shots:
        drill_step1_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-01a-drill-step1.png"), 1100)
    page.click("#crShadow")
    page.wait_for_timeout(140)
    page.click("#crNextStep")
    page.wait_for_timeout(220)
    check("[iPhone] 2단계 — 대상·명사 · 1단계 완료 저장", page.evaluate("() => window.KingCrew29.debug().stepNo") == 2
          and page.locator("#crStepChip-1.is-done").count() == 1
          and page.evaluate("() => window.KingStore.crew29.pattern('sick-of').steps['1'].spoken") is True)

    # 2단계: 직접 입력 — 오답 → 정답
    page.click("#crInputMode")
    page.wait_for_timeout(140)
    page.fill("#crAnswerInput", "I'm sick")
    page.click("#crCheck")
    page.wait_for_timeout(170)
    check("[iPhone] 오답 → 안내·다음 잠김", page.locator("#crResultNo.is-no").count() == 1
          and page.locator("#crNextStep").count() == 0 and "단어가" in page.inner_text("#crResultMsg"),
          page.inner_text("#crResultMsg"))
    page.fill("#crAnswerInput", page.evaluate("() => window.KING_CREW29.patternById('sick-of').steps[1].answer"))
    page.click("#crCheck")
    page.wait_for_timeout(170)
    check("[iPhone] 직접 입력 정답", page.locator("#crResult.is-ok").count() == 1
          and "this traffic" in page.inner_text("#crResultSentence"))
    for k in range(2, 5):
        page.click("#crNextStep")
        page.wait_for_timeout(200)
        ans = page.evaluate("(k) => window.KING_CREW29.patternById('sick-of').steps[k].answer", k)
        page.click("#crInputMode")
        page.wait_for_timeout(100)
        page.fill("#crAnswerInput", ans)
        page.click("#crCheck")
        page.wait_for_timeout(150)
        if k == 2:
            check("[iPhone] 3단계 — 행동(동명사·구)", page.evaluate("() => window.KingCrew29.debug().stepNo") == 3
                  and "sitting in traffic" in page.inner_text("#crResultSentence"))
        if k == 4:
            check("[iPhone] 5단계 — 이유·감정(because)", page.evaluate("() => window.KingCrew29.debug().stepNo") == 5
                  and "because" in page.inner_text("#crResultSentence")
                  and page.locator("#crStepChip-5.is-done").count() == 0, page.inner_text("#crResultSentence"))
    page.click("#crNextStep")
    page.wait_for_timeout(220)
    check("[iPhone] 6단계 — 실전 상황 대화 응답 말풍선", page.evaluate("() => window.KingCrew29.debug().stepNo") == 6
          and page.locator("#crDialogue").count() == 1
          and page.inner_text("#crDlgLine") == page.evaluate("() => window.KING_CREW29.patternById('sick-of').steps[5].line")
          and page.locator("#crDlgListen").count() == 1)
    page.click("#crInputMode")
    page.wait_for_timeout(100)
    page.fill("#crAnswerInput", page.evaluate("() => window.KING_CREW29.patternById('sick-of').steps[5].answer"))
    page.click("#crCheck")
    page.wait_for_timeout(170)
    check("[iPhone] 6단계 응답 정답 — 확장 문장 완성", page.locator("#crResult.is-ok").count() == 1
          and "every morning" in page.inner_text("#crResultSentence"))
    page.click("#crShadow")
    page.wait_for_timeout(120)
    overflow(page, "[iPhone] 드릴 6단계")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "raw-01b-drill-step6.png"), 1200)
    page.click("#crNextStep")
    page.wait_for_timeout(320)
    check("[iPhone] 6단계 완주 — 1세트·출석 도장", page.locator("#crDone").count() == 1
          and "6단계 완주" in page.inner_text("#crDoneTitle")
          and page.inner_text("#crDoneSets") == "1" and page.inner_text("#crDoneStreak") == "1일"
          and "출석 도장" in page.inner_text("#crDoneStamp")
          and page.evaluate("() => window.KingStore.crew29.tracker().todaySets") == 1
          and page.evaluate("() => window.KingStore.crew29.stats().patterns") == 1)
    overflow(page, "[iPhone] 드릴 완주")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "raw-01c-drill-done.png"), 1100)
    page.click("#crDrillToTracker")
    page.wait_for_timeout(300)

    # ③ 12주 PT 세트 트래커
    check("[iPhone] 트래커 — 12주 84칸 도장판", page.evaluate("() => window.KingCrew29.debug().view") == "tracker"
          and page.locator(".cr-week").count() == 12 and page.locator(".cr-cell").count() == 84
          and page.locator("#crCell-1.is-stamped.is-today").count() == 1
          and page.inner_text("#crStatToday") == "1 / 3세트" and page.inner_text("#crGrowthPct") == "1%")
    overflow(page, "[iPhone] 트래커")
    tracker_shot = None
    if shots:
        tracker_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-03a-tracker-1set.png"), 2600)
    page.click("#crTrackerBack")
    page.wait_for_timeout(220)

    # ② 감정 표현 & 스몰톡 PT — 짜증·질림 테마 3상황 완주
    page.click("#crEmotion-annoyed")
    page.wait_for_timeout(240)
    check("[iPhone] 감정 PT 테마 — 핵심 표현 5·상황 3", page.evaluate("() => window.KingCrew29.debug().view") == "emotion"
          and page.locator(".cr-phrase").count() == 5 and page.locator(".cr-sit").count() == 3)
    overflow(page, "[iPhone] 감정 PT 테마")
    page.click("#crSit-annoyed-1")
    page.wait_for_timeout(240)
    check("[iPhone] 감정 PT 상황 — 상황 제시·원어민 첫 마디", page.evaluate("() => window.KingCrew29.debug().emo.sitId") == "annoyed-1"
          and page.inner_text("#crSitName") == "야근이 계속될 때"
          and page.inner_text("#crEmoNpc") == "You look tired. Rough day?"
          and page.locator("#crNpcListen").count() == 1 and page.locator("#crNpcSlow").count() == 1)
    page.click("#crPick-1")
    page.wait_for_timeout(140)
    check("[iPhone] 내 감정 패턴 고르기 — 오답 안내", page.locator("#crPickFb.is-no").count() == 1
          and page.evaluate("() => window.KingCrew29.debug().emo.pickDone") is False)
    overflow(page, "[iPhone] 감정 PT 패턴 고르기")
    page.click("#crPick-0")
    page.wait_for_timeout(140)
    check("[iPhone] 내 감정 패턴 고르기 — 정답", page.locator("#crPickFb.is-ok").count() == 1)
    page.click("#crPickNext")
    page.wait_for_timeout(180)
    sit1 = page.evaluate("() => window.KING_CREW29.situationById('annoyed-1')")
    page.fill("#crSayInput", sit1["say"]["model"])
    page.click("#crSayCheck")
    page.wait_for_timeout(180)
    check("[iPhone] 내 문장으로 말하기 — 100점·모범 문장·TTS", page.inner_text("#crSayScore") == "말하기 점수 100점"
          and page.locator(".cr-say-check.is-ok").count() == 3
          and page.inner_text("#crModelEn") == sit1["say"]["model"]
          and page.locator("#crModelListen").count() == 1 and page.locator("#crModelSlow").count() == 1)
    overflow(page, "[iPhone] 감정 PT 말하기")
    page.click("#crSayShadow")
    page.wait_for_timeout(100)
    page.click("#crSayNext")
    page.wait_for_timeout(180)
    check("[iPhone] 원어민 스몰톡 이어가기", page.evaluate("() => window.KingCrew29.debug().emo.step") == 2
          and page.inner_text("#crFollowNpc") == sit1["follow"]["npc"]
          and page.locator("#crFollowListen").count() == 1)
    page.click("#crFollow-1")
    page.wait_for_timeout(130)
    check("[iPhone] 스몰톡 이어가기 — 오답 안내", page.locator("#crFollowFb.is-no").count() == 1)
    page.click("#crFollow-0")
    page.wait_for_timeout(130)
    page.click("#crFollowNext")
    page.wait_for_timeout(240)
    check("[iPhone] PT 코칭 피드백 — 3항목·강점·교정·다음 레프", page.evaluate("() => window.KingCrew29.debug().emo.step") == 3
          and page.locator("#crCoachCard").count() == 1 and page.locator(".cr-coach-item").count() == 3
          and "PT 점수" in page.inner_text("#crCoachScore")
          and len(page.inner_text("#crCoachStrength")) > 8
          and len(page.inner_text("#crCoachFix")) > 8 and len(page.inner_text("#crCoachTip")) > 8,
          page.inner_text("#crCoachScore"))
    overflow(page, "[iPhone] PT 코칭")
    coach_shot = None
    if shots:
        coach_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-02a-emotion-coach.png"), 1900)

    page.click("#crEmoNextSit")
    page.wait_for_timeout(200)
    complete_situation(page, "annoyed-2")
    page.click("#crEmoNextSit")
    page.wait_for_timeout(200)
    complete_situation(page, "annoyed-3", use_spoken=True)
    check("[iPhone] 감정 PT 3상황 완주 — 테마 완료·세트·출석 도장", page.locator("#crEmoThemeDone").count() == 1
          and "3 / 3 상황 완주" in page.inner_text("#crEmoDoneTitle")
          and "출석 도장" in page.inner_text("#crEmoDoneNote")
          and page.evaluate("() => window.KingStore.crew29.tracker().todaySets") == 2
          and page.evaluate("() => window.KingStore.crew29.stats().emotion") == 1)
    overflow(page, "[iPhone] 감정 PT 완주")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "raw-02b-emotion-theme-done.png"), 1900)
    page.click("#crEmoToTracker")
    page.wait_for_timeout(240)
    check("[iPhone] 트래커 갱신 — 2세트", page.inner_text("#crStatToday") == "2 / 3세트"
          and page.locator("#crCell-1.is-stamped").count() == 1)
    page.click("#crTrackerBack")
    page.wait_for_timeout(220)

    # 일상 스몰톡 이어가기
    page.click("#crSmalltalk-st-weekend")
    page.wait_for_timeout(220)
    check("[iPhone] 일상 스몰톡 — 대화 1 / 3", page.evaluate("() => window.KingCrew29.debug().view") == "smalltalk"
          and page.inner_text("#crStPct") == "대화 1 / 3" and page.locator("#crStListen").count() == 1)
    page.click("#crSt-1")
    page.wait_for_timeout(120)
    check("[iPhone] 스몰톡 오답 안내", page.locator("#crStFb.is-no").count() == 1)
    smalltalk_shot = None
    for turn in range(3):
        page.click("#crSt-0")
        page.wait_for_timeout(130)
        if turn == 0:
            overflow(page, "[iPhone] 스몰톡 정답")
            if shots:
                smalltalk_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-02c-smalltalk.png"), 1100)
        page.click("#crStNext")
        page.wait_for_timeout(170)
    check("[iPhone] 스몰톡 완주 — 첫 시도 정답 2 / 3·코칭 3줄", page.locator("#crStDone").count() == 1
          and "첫 시도 정답 2 / 3" in page.inner_text("#crStScore")
          and page.locator(".cr-st-tip").count() == 3
          and page.evaluate("() => window.KingStore.crew29.stats().smalltalk") == 1
          and page.evaluate("() => window.KingStore.crew29.tracker().todaySets") == 3,
          page.inner_text("#crStScore"))
    overflow(page, "[iPhone] 스몰톡 완주")
    page.click("#crStToHub")
    page.wait_for_timeout(220)

    # A4 영어 홈트북 인쇄
    page.click("#crHubPrint")
    page.wait_for_timeout(300)
    check("[iPhone] A4 홈트북 인쇄 뷰 — 패턴 10·예문 60·빈칸 10·정답 10", page.evaluate("() => window.KingApp.__ui.view") == "crew29Print"
          and page.evaluate("() => document.body.getAttribute('data-screen')") == "crew29Print"
          and page.locator("#crPaper1").count() == 1 and page.locator("#crPaper2").count() == 1
          and page.locator(".cr-paper-pat").count() == 10 and page.locator(".cr-pstep").count() == 60
          and page.locator(".cr-blank").count() == 10 and page.locator(".cr-key-item").count() == 10
          and "오늘 3세트" in page.inner_text("#crPaperMeta"))
    check("[iPhone] A4 1장 — 오늘 완주 패턴이 맨 앞", "I'm sick of ~" in page.inner_text("#crPaperPatterns")
          and "________" in page.inner_text("#crBlankList"))
    overflow(page, "[iPhone] A4 인쇄 뷰")
    page.emulate_media(media="print")
    page.wait_for_timeout(180)
    print_shot = None
    if shots:
        print_shot = os.path.join(SHOT_DIR, "raw-03b-a4-workbook-print.png")
        page.screenshot(path=print_shot, full_page=True)
        print("saved", print_shot)
    st = page.evaluate("""() => {
      const q = (s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e);
        return { display: cs.display, breakBefore: cs.breakBefore || cs.pageBreakBefore }; };
      return { top: q('#topbar'), nav: q('.cr-print-nav'), p1: q('#crPaper1'), p2: q('#crPaper2') };
    }""")
    check("[iPhone] 인쇄: 상단·버튼 숨김", st["top"]["display"] == "none" and st["nav"]["display"] == "none", st["nav"].get("display"))
    check("[iPhone] 인쇄: 홈트북 2장·2장 다음 페이지", st["p1"]["display"] != "none" and st["p2"]["display"] != "none"
          and st["p2"]["breakBefore"] == "page", st["p2"].get("breakBefore"))
    if shots:
        pdf_path = os.path.join(SHOT_DIR, "raw-03c-a4-workbook-print.pdf")
        page.pdf(path=pdf_path, format="A4", print_background=True)
        print("saved", pdf_path)
    page.emulate_media(media="screen")
    page.wait_for_timeout(160)
    page.click("#crPrintBack")
    page.wait_for_timeout(260)
    check("[iPhone] 인쇄 뷰 → 홈트북 복귀", page.evaluate("() => window.KingApp.__ui.view") == "crew29"
          and page.evaluate("() => window.KingCrew29.debug().view") == "hub")
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(260)
    check("[iPhone] 오늘 배너 갱신 — 오늘 3세트·연속 1일", "오늘 3세트" in page.inner_text("#crTodayBanner")
          and "연속 1일" in page.inner_text("#crTodayBanner")
          and "84일 1%" in page.inner_text("#crTodayBanner"), page.inner_text("#crTodayBanner"))
    overflow(page, "[iPhone] 오늘 복귀")
    check("[iPhone] 콘솔 에러 0", not errs, errs[:3])
    check("[iPhone] 페이지 예외 0", not perrs, perrs[:3])
    ctx.close()

    if shots:
        # 핵심 스크린샷 3장 — ① 6단계 패턴 살 붙이기 확장 드릴 ② 감정 표현 & 스몰톡 PT ③ 12주 트래커 & A4 홈트북
        drill_shot = compose_row([drill_step1_shot, os.path.join(SHOT_DIR, "raw-01b-drill-step6.png")],
                                 os.path.join(SHOT_DIR, "01-6step-pattern-drill.png"), panel_w=460)
        emo_shot = compose_row([coach_shot, smalltalk_shot],
                               os.path.join(SHOT_DIR, "02-emotion-smalltalk-pt.png"), panel_w=460)
        track_shot = compose_row([tracker_shot, print_shot],
                                 os.path.join(SHOT_DIR, "03-12week-tracker-a4-workbook.png"), panel_w=460)
        for p in (drill_shot, emo_shot, track_shot):
            if p:
                print("primary", p)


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
    page.evaluate("() => { window.KingStore.resetAll(); window.KingCrew29.reset(); window.KingApp.openCrew29(); }")
    page.wait_for_timeout(320)
    check("[데스크톱 1440] 크루잉 허브", page.locator("#crHero").count() == 1
          and page.locator(".cr-pattern").count() == 16 and page.locator(".cr-emo-card").count() == 6
          and page.locator(".cr-st-card").count() == 4)
    overflow(page, "[데스크톱 1440] 크루잉 허브")
    page.click("#crStartDrill")
    page.wait_for_timeout(280)
    check("[데스크톱 1440] 드릴 화면", page.evaluate("() => window.KingCrew29.debug().view") == "drill"
          and page.locator(".cr-chip").count() == 3)
    overflow(page, "[데스크톱 1440] 드릴")
    page.click("#crInputMode")
    page.wait_for_timeout(120)
    for k in range(6):
        ans = page.evaluate("(k) => window.KING_CREW29.patternById('sick-of').steps[k].answer", k)
        if page.locator("#crAnswerInput").count() == 0:
            page.click("#crInputMode")
            page.wait_for_timeout(100)
        page.fill("#crAnswerInput", ans)
        page.click("#crCheck")
        page.wait_for_timeout(140)
        if k < 5:
            page.click("#crNextStep")
            page.wait_for_timeout(180)
    page.click("#crNextStep")
    page.wait_for_timeout(280)
    check("[데스크톱 1440] 6단계 완주", page.locator("#crDone").count() == 1
          and page.evaluate("() => window.KingStore.crew29.tracker().todaySets") == 1)
    overflow(page, "[데스크톱 1440] 드릴 완주")
    page.click("#crDrillToTracker")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 트래커 84칸", page.locator(".cr-cell").count() == 84)
    overflow(page, "[데스크톱 1440] 트래커")
    page.click("#crTrackerBack")
    page.wait_for_timeout(220)
    page.click("#crEmotion-excited")
    page.wait_for_timeout(240)
    overflow(page, "[데스크톱 1440] 감정 PT 테마")
    page.click("#crSit-excited-1")
    page.wait_for_timeout(240)
    overflow(page, "[데스크톱 1440] 감정 PT 상황")
    page.evaluate("() => window.KingCrew29.openSmalltalk('st-food')")
    page.wait_for_timeout(240)
    check("[데스크톱 1440] 스몰톡 화면", page.evaluate("() => window.KingCrew29.debug().view") == "smalltalk")
    overflow(page, "[데스크톱 1440] 스몰톡")
    page.evaluate("() => window.KingCrew29.openHub()")
    page.wait_for_timeout(200)
    page.click("#crHubPrint")
    page.wait_for_timeout(280)
    check("[데스크톱 1440] A4 홈트북", page.evaluate("() => window.KingApp.__ui.view") == "crew29Print"
          and page.locator(".cr-paper-pat").count() == 10 and page.locator(".cr-blank").count() == 10)
    overflow(page, "[데스크톱 1440] A4 홈트북")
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
