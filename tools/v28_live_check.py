#!/usr/bin/env python3
"""킹링고 v28(🌟 엘리아 팩 · ELEA English 3종) 로컬/라이브 점검
  · 데스크톱 1440×900 + 아이폰 390×844, HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · 서비스 워커 캐시 이름(kinglingo-v28)
  · 🌟 엘리아 허브: CEFR 8단계 로드맵(A0~B1, Beginner~Leader) · 단계별 연계 5단계(어휘→스피킹→문법→Mapping 독해→Guided Writing)
  · AI 디지털 휴먼 튜터: 표정·입모양·눈깜빡임 SVG, TTS 발화 동기화, 힌트 칩 → 오답·발음 교정 루프,
    마이크 녹음(MediaRecorder) → 내 녹음 다시 듣기 → 녹음 답 제출
  · Mapping 독해(주제·원인·결과·세부사항 카드 → 마인드맵·구조화 표) · Guided Writing(문단 초안 조립·피드백·A4 학습지 인쇄)
  · 월간 6대 영역 성장 리포트(SVG 레이더·막대) + 약점 영역 자동 판별·맞춤 보충 과제 배정 → 클릭 한 번으로 풀이
사용:
  python3 tools/v28_live_check.py            # 로컬(저장소를 직접 서빙)
  python3 tools/v28_live_check.py --live     # 깃허브 페이지 라이브
  python3 tools/v28_live_check.py --live --shots   # 라이브에서 downloads/kinglingo-v28/ 핵심 스크린샷 3장+원본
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
LOCAL_PORT = int(os.environ.get("V28_PORT", "8794"))
SHOT_DIR = os.environ.get("LINGO_V28_SHOT_OUT", "/workspace/downloads/kinglingo-v28")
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
    speak: function (u) { window.__ttsCalls.push(u.text); setTimeout(function () { if (u.onend) u.onend(); }, 900); },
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
    check("[iPhone] sw.js 캐시 kinglingo-v28",
          page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('kinglingo-v28') >= 0)"))
    check("[iPhone] 페이지 타이틀 킹링고", "킹링고" in page.title(), page.title())
    page.evaluate("() => { window.KingStore.resetAll(); window.KingElea28.reset(); window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(320)
    check("[iPhone] 오늘 화면 🌟 엘리아 배너", page.locator("#eaTodayBanner").count() == 1
          and "엘리아 AI 튜터 & CEFR 8단계" in page.inner_text("#eaTodayBanner")
          and "A0 Beginner" in page.inner_text("#eaTodayBanner"), page.inner_text("#eaTodayBanner"))
    check("[iPhone] 더 배우기 엘리아 타일", page.locator(".feature-tile", has_text="엘리아 AI 튜터 & CEFR 8단계").count() == 1)
    overflow(page, "[iPhone] 오늘")

    # 허브 · CEFR 8단계
    page.click("#eaTodayBanner")
    page.wait_for_timeout(300)
    check("[iPhone] 엘리아 허브 열림", page.evaluate("() => window.KingApp.__ui.view") == "elea28"
          and page.evaluate("() => window.KingElea28.debug().view") == "hub"
          and page.locator("#eaHero").count() == 1 and page.locator("#eaLevelRoad .ea-level").count() == 8
          and page.locator("#eaSteps .ea-step").count() == 5)
    codes = page.evaluate("() => Array.from(document.querySelectorAll('#eaLevelRoad .ea-level')).map(n => n.id)")
    check("[iPhone] CEFR 8단계 로드맵 A0~B1", len(codes) == 8 and codes[0] == "eaLevel-a0-beginner" and codes[-1] == "eaLevel-b1-leader")
    check("[iPhone] CEFR Beginner~Leader 이름", "Beginner" in page.inner_text("#eaLevel-a0-beginner")
          and "Leader" in page.inner_text("#eaLevel-b1-leader") and "Presenter" in page.inner_text("#eaLevel-b1-presenter"))
    overflow(page, "[iPhone] 허브")
    hub_shot = None
    if shots:
        hub_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-02a-cefr-roadmap-hub.png"), 2000)
    page.click("#eaLevel-a1-explorer")
    page.wait_for_timeout(240)
    check("[iPhone] 단계 선택(Explorer)", page.evaluate("() => window.KingStore.elea28.level()") == "a1-explorer"
          and "Explorer" in page.inner_text("#eaLevelTitle"))
    page.click("#eaLevel-a0-beginner")
    page.wait_for_timeout(240)

    # 어휘 6 → 스피킹
    page.click("#eaStep-vocab")
    page.wait_for_timeout(260)
    check("[iPhone] 어휘 6단어", page.evaluate("() => window.KingElea28.debug().view") == "vocab"
          and page.locator(".ea-vocab").count() == 6)
    for i in range(6):
        page.locator(".ea-vocab-btn").nth(i).click()
        page.wait_for_timeout(70)
    check("[iPhone] 어휘 6 / 6 완료", "6 / 6" in page.inner_text("#eaVocabCount")
          and page.locator("#eaVocabDone").count() == 1)
    overflow(page, "[iPhone] 어휘")
    page.click("#eaVocabNext")
    page.wait_for_timeout(280)

    # AI 디지털 휴먼 튜터
    check("[iPhone] 디지털 휴먼 튜터 진입", page.evaluate("() => window.KingElea28.debug().view") == "tutor"
          and page.inner_text("#eaTurnCount") == "턴 1 / 3")
    check("[iPhone] 아바타 SVG — 입·눈·눈썹", page.locator("#eaAvatar").count() == 1
          and page.get_attribute("#eaAvatar", "data-mouth") == "rest"
          and page.locator("#eaAvatar .ea-eye").count() == 2
          and page.locator("#eaAvatar .ea-brow").count() == 2
          and page.locator("#eaAvatar .ea-mouth").count() == 1)
    check("[iPhone] 눈깜빡임 CSS 애니메이션", "ea-blink" in page.evaluate(
        "() => getComputedStyle(document.querySelector('#eaAvatar .ea-eye')).animationName"))
    page.evaluate(TTS_STUB_JS)
    page.click("#eaSpeakTutor")
    page.wait_for_timeout(70)
    st0 = page.evaluate("""() => {
      const d = window.KingElea28.debug(); const a = document.getElementById('eaAvatar');
      return { speaking: d.speaking, expr: d.expression, cls: a.getAttribute('class') || '',
               brow: getComputedStyle(document.querySelector('#eaAvatar .ea-brow-l')).transform,
               tts: window.__ttsCalls.slice() };
    }""")
    mouths = []
    for _ in range(9):
        mouths.append(page.get_attribute("#eaAvatar", "data-mouth") or "")
        page.wait_for_timeout(80)
    check("[iPhone] TTS 발화 → 입모양 실시간 변화", st0["speaking"] is True and "is-speaking" in st0["cls"]
          and st0["expr"] == "speaking" and len(set(mouths)) >= 2
          and any(m in ("small", "wide", "round") for m in mouths), mouths)
    check("[iPhone] TTS 발화 → 표정(눈썹) 변화", st0["brow"].startswith("matrix"), st0["brow"])
    check("[iPhone] 튜터 질문 TTS 전달", len(st0["tts"]) >= 1 and "What's your name" in st0["tts"][0], st0["tts"])
    page.wait_for_timeout(950)
    st1 = page.evaluate("() => { const d = window.KingElea28.debug(); const a = document.getElementById('eaAvatar'); return { speaking: d.speaking, mouth: a.getAttribute('data-mouth'), expr: a.getAttribute('data-expression') }; }")
    check("[iPhone] TTS 끝나면 입 닫힘·표정 복귀", st1["speaking"] is False and st1["mouth"] == "rest" and st1["expr"] == "idle", st1)

    # 힌트 칩 → 오답 → 교정 카드 → 다시 말하기 → 정답
    page.click("#eaHintChip-0")
    page.wait_for_timeout(150)
    check("[iPhone] 힌트 칩 → 입력창 채움", "My name is" in page.input_value("#eaReplyInput"), page.input_value("#eaReplyInput"))
    page.fill("#eaReplyInput", "I name is Minji")
    page.click("#eaSend")
    page.wait_for_timeout(230)
    check("[iPhone] 오답 → 교정 카드(내 답 → 모범 문장)", page.locator("#eaFbCard").count() == 1
          and "I name is Minji" in page.inner_text("#eaFbWrong")
          and "My name is Minji." in page.inner_text("#eaFbRight"), page.inner_text("#eaFbRight"))
    check("[iPhone] 힌트 칩·발음 팁·다시 말해 보기", page.locator("#eaHintChips .ea-hint-chip").count() == 2
          and page.locator("#eaPronList .ea-pron").count() == 1 and page.locator("#eaRetry").count() == 1)
    overflow(page, "[iPhone] 튜터 교정")
    tutor_shot = None
    if shots:
        tutor_shot = tall_shot(page, os.path.join(SHOT_DIR, "01-digital-human-tutor.png"), 1500)
    page.click("#eaRetry")
    page.wait_for_timeout(180)
    page.fill("#eaReplyInput", "My name is Minji.")
    page.click("#eaSend")
    page.wait_for_timeout(230)
    check("[iPhone] 정답 → 성공 카드·다음 질문", page.locator("#eaNextTurn").count() == 1
          and "좋아요" in page.inner_text("#eaFbTitle"))
    page.click("#eaNextTurn")
    page.wait_for_timeout(240)
    check("[iPhone] 2번째 질문", page.inner_text("#eaTurnCount") == "턴 2 / 3")

    # 녹음 → 내 녹음 다시 듣기 → 녹음으로 답 제출
    page.click("#eaMicBtn")
    page.wait_for_function("() => window.KingElea28.debug().rec.status === 'recording'", timeout=4000)
    page.wait_for_timeout(800)
    page.click("#eaMicBtn")
    page.wait_for_function("() => window.KingElea28.debug().rec.status === 'ready'", timeout=5000)
    rec = page.evaluate("() => window.KingElea28.debug().rec")
    check("[iPhone] MediaRecorder 내 목소리 녹음", rec["status"] == "ready" and rec["hasUrl"] is True
          and rec["duration"] >= 400, rec)
    check("[iPhone] 내 녹음 다시 듣기 버튼", page.locator("#eaRecPlay").count() == 1
          and page.locator("#eaRecSubmit").count() == 1)
    page.click("#eaRecPlay")
    page.wait_for_timeout(230)
    rec2 = page.evaluate("() => window.KingElea28.debug().rec")
    check("[iPhone] 내 녹음 다시 듣기 재생", rec2["played"] >= 1 and rec2["playedMode"] in ("audio", "fallback"), rec2)
    page.click("#eaRecSubmit")
    page.wait_for_timeout(250)
    check("[iPhone] 녹음으로 답 제출 → 모범 문장 비교", page.locator("#eaNextTurn").count() == 1
          and "녹음으로 답했어요" in page.inner_text("#eaFbTitle"))
    overflow(page, "[iPhone] 튜터 녹음")
    page.click("#eaNextTurn")
    page.wait_for_timeout(240)
    page.fill("#eaReplyInput", "I like apples.")
    page.click("#eaSend")
    page.wait_for_timeout(230)
    page.click("#eaNextTurn")
    page.wait_for_timeout(280)
    check("[iPhone] 디지털 휴먼 세션 완료", page.locator("#eaTutorDone").count() == 1
          and page.evaluate("() => window.KingStore.elea28.stats().tutor.sessions") == 1
          and page.evaluate("() => window.KingStore.elea28.stats().tutor.turns") == 3)
    overflow(page, "[iPhone] 튜터 완료")
    page.click("#eaTutorNextStep")
    page.wait_for_timeout(260)

    # 문법 3문항
    check("[iPhone] 문법 화면", page.evaluate("() => window.KingElea28.debug().view") == "grammar"
          and page.locator(".ea-gram-q").count() == 3)
    g_ans = page.evaluate("() => window.KING_ELEA28.levelById('a0-beginner').grammar.quiz.map(q => q.answer)")
    page.click("#eaGramOpt-0-%d" % ((g_ans[0] + 1) % 4))
    page.wait_for_timeout(120)
    check("[iPhone] 문법 오답 → 다시 고르기 안내", page.locator(".ea-gram-why.is-hint").count() == 1)
    for qi, ans in enumerate(g_ans):
        page.click("#eaGramOpt-%d-%d" % (qi, ans))
        page.wait_for_timeout(110)
    check("[iPhone] 문법 3문항 완료", page.locator("#eaGramDone").count() == 1)
    overflow(page, "[iPhone] 문법")
    page.click("#eaGramNext")
    page.wait_for_timeout(260)

    # Mapping 독해
    check("[iPhone] Mapping 독해 화면", page.evaluate("() => window.KingElea28.debug().view") == "mapping"
          and page.locator(".ea-map-field").count() == 5
          and "Minji is a new student." in page.inner_text("#eaMapText"))
    m_fields = page.evaluate("() => window.KING_ELEA28.levelById('a0-beginner').reading.fields.map(f => ({key: f.key, answer: f.answer}))")
    page.click("#eaMapOpt-%s-%d" % (m_fields[0]["key"], (m_fields[0]["answer"] + 1) % 4))
    page.wait_for_timeout(130)
    check("[iPhone] Mapping 오답 → 다시 읽기", page.locator(".ea-map-opt.is-wrong").count() == 1
          and page.inner_text("#eaMapCount") == "0 / 5 카드")
    for f in m_fields:
        if f["key"] != m_fields[0]["key"]:
            page.click("#eaMapOpt-%s-%d" % (f["key"], (f["answer"] + 1) % 4))
            page.wait_for_timeout(70)
        page.click("#eaMapOpt-%s-%d" % (f["key"], f["answer"]))
        page.wait_for_timeout(110)
    check("[iPhone] Mapping 5카드 완료 — 마인드맵·구조화 표", page.inner_text("#eaMapCount") == "5 / 5 카드"
          and page.locator("#eaMindMap").count() == 1 and page.locator("#eaMapTable").count() == 1
          and page.locator(".ea-ms-branch").count() == 4 and page.locator(".ea-map-answer").count() == 5)
    page.fill("#eaMapSummary", "Minji becomes happy after making a new friend.")
    page.click("#eaMapSaveSummary")
    page.wait_for_timeout(200)
    check("[iPhone] Mapping 한 줄 요약 저장", page.evaluate("() => window.KingElea28.debug().mapping.summary") == "Minji becomes happy after making a new friend.")
    overflow(page, "[iPhone] Mapping")
    mapping_shot = None
    if shots:
        page.wait_for_timeout(1900)  # 색종이 애니메이션이 끝난 뒤 깔끔하게 캡처
        mapping_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-02b-mapping-reading.png"), 2800)
    page.click("#eaMapToWriting")
    page.wait_for_timeout(260)

    # Guided Writing
    check("[iPhone] Guided Writing 화면", page.evaluate("() => window.KingElea28.debug().view") == "writing"
          and page.locator(".ea-wq").count() == 4 and page.locator(".ea-wchip").count() == 8)
    for i in range(4):
        page.locator(".ea-wchip[data-prompt='a0b-wp%d']" % (i + 1)).first.click()
        page.wait_for_timeout(80)
    check("[iPhone] 가이드 질문 칩 → 입력창 반영", page.input_value("#eaWriteInput-0") == "My name is Minji.")
    page.click("#eaWriteBuild")
    page.wait_for_timeout(260)
    draft = page.inner_text("#eaWriteDraft")
    check("[iPhone] Guided Writing 문단 조립", draft == "My name is Minji. Also, I like apples. Next, I live in Seoul. Finally, I am happy today.", draft)
    check("[iPhone] Guided Writing 피드백 100점·체크 6/6", page.inner_text("#eaWriteScore") == "100점 · 18단어"
          and page.locator(".ea-wf-check.is-ok").count() == 6)
    overflow(page, "[iPhone] Guided Writing")
    writing_shot = None
    if shots:
        page.wait_for_timeout(1900)
        writing_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-02c-guided-writing.png"), 2200)
    page.click("#eaWritePrint")
    page.wait_for_timeout(300)
    check("[iPhone] A4 Guided Writing 학습지 인쇄 뷰", page.evaluate("() => window.KingApp.__ui.view") == "elea28Print"
          and page.evaluate("() => document.body.getAttribute('data-screen')") == "elea28Print"
          and page.locator("#eaPaper1").count() == 1 and page.locator("#eaPaper2").count() == 1
          and page.locator(".ea-paper-q").count() == 4 and page.locator(".ea-line").count() == 18)
    overflow(page, "[iPhone] A4 인쇄 뷰")
    page.emulate_media(media="print")
    page.wait_for_timeout(200)
    st = page.evaluate("""() => {
      const g = s => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e);
        return { display: c.display, breakBefore: c.breakBefore || c.pageBreakBefore }; };
      return { top: g('#topbar'), nav: g('.ea-print-nav'), p1: g('#eaPaper1'), p2: g('#eaPaper2') };
    }""")
    check("[iPhone] 인쇄: 상단·버튼 숨김", st["top"]["display"] == "none" and st["nav"]["display"] == "none", st["nav"])
    check("[iPhone] 인쇄: 학습지 2장 보임·2장 다음 페이지", st["p1"]["display"] != "none" and st["p2"]["display"] != "none"
          and st["p2"]["breakBefore"] == "page", st["p2"]["breakBefore"])
    if shots:
        page.screenshot(path=os.path.join(SHOT_DIR, "raw-04-a4-guided-writing-print.png"), full_page=True)
        print("saved", os.path.join(SHOT_DIR, "raw-04-a4-guided-writing-print.png"))
    page.emulate_media(media="screen")
    page.wait_for_timeout(180)
    page.click("#eaPrintBack")
    page.wait_for_timeout(280)
    check("[iPhone] 인쇄 뷰 → 엘리아 허브 복귀", page.evaluate("() => window.KingApp.__ui.view") == "elea28"
          and page.evaluate("() => window.KingElea28.debug().view") == "hub")

    # 월간 6대 영역 성장 리포트 & 자동 보충 과제
    page.click("#eaHubReport")
    page.wait_for_timeout(300)
    rep = page.evaluate("() => window.KingElea28.debug().report")
    check("[iPhone] 월간 성장 리포트 — SVG 레이더·막대", page.evaluate("() => window.KingElea28.debug().view") == "report"
          and page.locator("#eaRadar svg").count() == 1 and page.locator("#eaRadar .ea-radar-poly").count() == 1
          and page.locator("#eaRadar svg text").count() == 6 and page.locator("#eaRadar svg circle").count() == 6
          and page.locator("#eaBars .ea-bar-fill").count() == 6 and page.locator(".ea-area-row").count() == 6)
    low = page.evaluate("(s) => window.KING_ELEA28.lowestAreas(s, 2)", rep["scores"])
    check("[iPhone] 약점 1~2개 자동 판별·맞춤 보충 과제 배정", 1 <= len(rep["weak"]) <= 2 and rep["weak"] == low
          and len(rep["tasks"]) == len(rep["weak"]) and page.locator("#eaTaskList .ea-task").count() == len(rep["tasks"]),
          "%s %s" % (rep["weak"], rep["scores"]))
    check("[iPhone] 6대 영역 점수 집계(0~100)", all(0 <= v <= 100 for v in rep["scores"].values())
          and sum(1 for v in rep["scores"].values() if v > 0) >= 5, rep["scores"])
    overflow(page, "[iPhone] 성장 리포트")
    report_shot = None
    if shots:
        report_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-03a-monthly-report.png"), 3200)

    t0 = page.evaluate("() => window.KingStore.elea28.assigned().tasks[0]")
    t0_full = page.evaluate("(t) => { const q = window.KING_ELEA28.buildTask(t.area, t.levelId); return { total: q.questions.length, questions: q.questions.map(function (x) { return { type: x.type, answer: (x.answer === undefined ? -1 : x.answer) }; }) }; }", t0)
    act_before = page.evaluate("(a) => window.KingStore.get().elea28.activity[a]", t0["area"])
    page.click("#eaTaskGo-0")
    page.wait_for_timeout(280)
    check("[iPhone] 보충 과제 클릭 한 번 진입", page.evaluate("() => window.KingElea28.debug().view") == "supplement"
          and page.inner_text("#eaSupCount") == "1 / %d" % t0_full["total"], page.inner_text("#eaSupCount"))
    sup_shot = None
    for qi, q in enumerate(t0_full["questions"]):
        if q["type"] == "speak":
            page.click("#eaSupReveal")
            page.wait_for_timeout(100)
            page.click("#eaSupSaid")
            page.wait_for_timeout(130)
        else:
            wo = (q["answer"] + 1) % 4
            page.click("#eaSupOpt-%d" % wo)
            page.wait_for_timeout(120)
            if qi == 0:
                check("[iPhone] 보충 과제 오답 → 안내·다음 잠김", page.locator("#eaSupFb.is-no").count() == 1
                      and page.locator("#eaSupNext").is_disabled())
            page.click("#eaSupOpt-%d" % q["answer"])
            page.wait_for_timeout(140)
        if qi == 0:
            overflow(page, "[iPhone] 보충 과제 풀이")
            if shots:
                sup_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-03b-supplement-drill.png"), 900)
        page.click("#eaSupNext")
        page.wait_for_timeout(170)
    check("[iPhone] 보충 과제 완료 — 영역 활동 +15", page.locator("#eaSupDone").count() == 1
          and "첫 시도 정답" in page.inner_text("#eaSupScore")
          and page.evaluate("() => window.KingStore.elea28.stats().stats.supplements") == 1
          and page.evaluate("(a) => window.KingStore.get().elea28.activity[a]", t0["area"]) == act_before + 15,
          page.inner_text("#eaSupScore"))
    overflow(page, "[iPhone] 보충 완료")
    page.click("#eaSupToReport")
    page.wait_for_timeout(280)
    check("[iPhone] 보충 완료 → 리포트 완료 표시", page.locator(".ea-task-done").count() == 1
          and page.locator(".ea-task.is-done").count() == 1)
    overflow(page, "[iPhone] 리포트 완료 후")
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(280)
    check("[iPhone] 오늘 배너 진행률 갱신", "진행 100%" in page.inner_text("#eaTodayBanner"), page.inner_text("#eaTodayBanner"))
    overflow(page, "[iPhone] 오늘 복귀")
    check("[iPhone] 콘솔 에러 0", not errs, errs[:3])
    check("[iPhone] 페이지 예외 0", not perrs, perrs[:3])
    ctx.close()

    if shots:
        if tutor_shot:
            print("primary", tutor_shot)
        p2 = compose_row([hub_shot, mapping_shot, writing_shot],
                         os.path.join(SHOT_DIR, "02-cefr8-mapping-guided-writing.png"), panel_w=460)
        p3 = compose_row([report_shot, sup_shot],
                         os.path.join(SHOT_DIR, "03-monthly-report-supplement.png"), panel_w=500)
        if p2:
            print("primary", p2)
        if p3:
            print("primary", p3)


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
    page.evaluate("() => { window.KingStore.resetAll(); window.KingElea28.reset(); window.KingApp.openElea28(); }")
    page.wait_for_timeout(320)
    check("[데스크톱 1440] 엘리아 허브", page.locator("#eaHero").count() == 1
          and page.locator("#eaLevelRoad .ea-level").count() == 8 and page.locator("#eaSteps .ea-step").count() == 5)
    overflow(page, "[데스크톱 1440] 엘리아 허브")
    page.click("#eaLevel-b1-presenter")
    page.wait_for_timeout(220)
    check("[데스크톱 1440] 단계 선택(B1 Presenter)", page.evaluate("() => window.KingStore.elea28.level()") == "b1-presenter"
          and "Presenter" in page.inner_text("#eaLevelTitle"))
    page.click("#eaLevel-a0-beginner")
    page.wait_for_timeout(200)
    page.click("#eaStep-tutor")
    page.wait_for_timeout(280)
    check("[데스크톱 1440] 튜터 화면", page.evaluate("() => window.KingElea28.debug().view") == "tutor"
          and page.locator("#eaAvatar").count() == 1)
    overflow(page, "[데스크톱 1440] 튜터")
    page.fill("#eaReplyInput", "My name is Minji.")
    page.click("#eaSend")
    page.wait_for_timeout(240)
    check("[데스크톱 1440] 정답 채점", page.locator("#eaNextTurn").count() == 1)
    overflow(page, "[데스크톱 1440] 튜터 정답")
    page.evaluate("() => window.KingElea28.setView('mapping')")
    page.wait_for_timeout(260)
    overflow(page, "[데스크톱 1440] Mapping")
    page.evaluate("() => window.KingElea28.setView('writing')")
    page.wait_for_timeout(260)
    overflow(page, "[데스크톱 1440] Guided Writing")
    page.evaluate("() => window.KingElea28.setView('report')")
    page.wait_for_timeout(300)
    check("[데스크톱 1440] 성장 리포트 차트", page.locator("#eaRadar svg").count() == 1
          and page.locator("#eaBars .ea-bar-fill").count() == 6 and page.locator(".ea-task").count() >= 1)
    overflow(page, "[데스크톱 1440] 성장 리포트")
    page.click("#eaTaskGo-0")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 보충 과제", page.evaluate("() => window.KingElea28.debug().view") == "supplement")
    overflow(page, "[데스크톱 1440] 보충 과제")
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
