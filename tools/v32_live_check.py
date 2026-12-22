#!/usr/bin/env python3
"""킹링고 v32(📖 EWA 팩 + 🎨 April α 팩) 로컬/라이브 점검
  · 아이폰 390×844 + 데스크톱 1440×900, HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · 서비스 워커 캐시 kinglingo-v32 · js/ewa32.js · js/april32.js 서빙·precache
  · EWA ① 원서·스토리 탭 즉시 번역 팝오버(뜻·품사·IPA·TTS) + [+ 내 단어장에 담기] + SRS 복습
  · EWA ② Wordcraft(타일 조립·힌트·점수·최고 기록) · Memento(쉬움 4쌍/어려움 6쌍·시도·시간)
  · EWA ③ 시네마 상황 대사 8세트(자막 토글·TTS·빈칸 퀴즈·따라 말하기 체크)
  · April ① CTP 창의 프로젝트 스튜디오(6주제·베스트 초이스/마인드맵·대본/뉴스/포스터/CF 템플릿·1분 발표 체크리스트·A4 시트)
  · April ② 합성 파닉스(44음소·블렌딩 c+c+a+t→cat·단어 퀴즈)
  · April ③ 청크 문장 쓰기(6단계 배지·18문장) + 노트테이킹(7편·키워드·3줄 요약·모범 비교·A4 학습지)
사용:
  python3 tools/v32_live_check.py                 # 로컬(저장소를 직접 서빙)
  python3 tools/v32_live_check.py --live          # 깃허브 페이지 라이브
  python3 tools/v32_live_check.py --live --shots  # 라이브에서 downloads/kinglingo-v32/ 대표 4장 + A4 PDF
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
LOCAL_PORT = int(os.environ.get("V32_PORT", "8802"))
SHOT_DIR = os.environ.get("LINGO_V32_SHOT_OUT", "/workspace/downloads/kinglingo-v32")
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
      setTimeout(function () { if (u.onend) u.onend(); }, 250);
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


def pdf_text(path):
    if PdfReader is not None and os.path.exists(path):
        try:
            return "".join((p.extract_text() or "") for p in PdfReader(path).pages)
        except Exception:  # noqa: BLE001
            return ""
    return ""


def pdf_compact(path):
    """PDF 글자 추출은 한글 자모 사이에 공백이 끼므로 공백을 지우고 비교합니다."""
    return "".join(pdf_text(path).split())


def reset_app(page):
    page.evaluate("""() => {
      window.KingStore.resetAll();
      if (window.KingEwa32) window.KingEwa32.reset();
      if (window.KingApril32) window.KingApril32.reset();
      window.KingApp.__ui.view = 'today';
      window.KingApp.render();
    }""")
    page.wait_for_timeout(300)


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

    # 자산 HTTP 200 · 캐시 v32 · 스크립트 포함
    assets = page.evaluate("""async () => {
      const list = ['./', './index.html', './css/styles.css', './js/ewa32.js', './js/april32.js', './js/store.js', './js/app.js', './sw.js'];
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
    check("[iPhone] sw.js 캐시 kinglingo-v32 · ewa32/april32 precache",
          'kinglingo-v32' in sw_txt and './js/ewa32.js' in sw_txt and './js/april32.js' in sw_txt,
          [l for l in sw_txt.split("\n") if "CACHE_NAME" in l][:1])
    check("[iPhone] index.html ewa32/april32 스크립트", './js/ewa32.js' in idx_txt and './js/april32.js' in idx_txt)
    check("[iPhone] 페이지 타이틀 킹링고", "킹링고" in page.title(), page.title())

    # 오늘 화면 배너·타일
    reset_app(page)
    check("[iPhone] 오늘 화면 📖 EWA 배너 · 🎨 April α 배너",
          page.locator("#ewTodayBanner").count() == 1 and page.locator("#apTodayBanner").count() == 1
          and "EWA 팩" in page.inner_text("#ewTodayBanner") and "스토리 9편" in page.inner_text("#ewTodayBanner")
          and "April α 팩" in page.inner_text("#apTodayBanner") and "CTP 0/6" in page.inner_text("#apTodayBanner"),
          page.inner_text("#ewTodayBanner") + " / " + page.inner_text("#apTodayBanner"))
    check("[iPhone] 더 배우기 — EWA·April α 타일",
          page.locator(".feature-tile", has_text="EWA 탭 번역 리더").count() == 1
          and page.locator(".feature-tile", has_text="April α 창의·파닉스").count() == 1)
    overflow(page, "[iPhone] 오늘")

    # ===== EWA 허브 =====
    page.click("#ewTodayBanner")
    page.wait_for_timeout(300)
    check("[iPhone] EWA 허브 열림 — 히어로·카드 4개", page.evaluate("() => window.KingApp.__ui.view") == "ewa32"
          and page.locator("#ewHero").count() == 1 and page.locator(".ew-hub-card").count() == 4
          and "읽은 스토리 0 / 9" in page.inner_text("#ewHeroStories")
          and "내 단어장 0개" in page.inner_text("#ewHeroWords"))
    overflow(page, "[iPhone] EWA 허브")

    # --- EWA ① 원서 탭 즉시 번역 리더 ---
    page.click("#ewOpenReader")
    page.wait_for_timeout(280)
    check("[iPhone] 리더 — 수준 3탭 · Rookie 3편", page.locator(".ew-level").count() == 3
          and page.locator(".ew-story-card").count() == 3
          and "is-active" in page.get_attribute("#ewLevel-Rookie", "class"))
    page.click("#ewLevel-Skilled")
    page.wait_for_timeout(200)
    check("[iPhone] 리더 수준 전환 — Skilled 3편", page.locator(".ew-story-card").count() == 3
          and "Robot Chef" in page.inner_text("#ewStory-robot-chef"))
    page.click("#ewLevel-Advanced")
    page.wait_for_timeout(200)
    check("[iPhone] 리더 수준 전환 — Advanced 3편", page.locator(".ew-story-card").count() == 3
          and "Breathes" in page.inner_text("#ewStory-breathing-city"))
    page.click("#ewLevel-Rookie")
    page.wait_for_timeout(200)
    page.click("#ewStory-morning-market")
    page.wait_for_timeout(280)
    check("[iPhone] 스토리 열림 — 단어 탭 버튼 80+",
          page.locator(".ew-word").count() >= 80 and page.inner_text("#ewStoryTitle") == "The Morning Market"
          and page.evaluate("() => window.KingEwa32.debug().storyId") == "morning-market")
    overflow(page, "[iPhone] 스토리")

    # 단어 탭 → 팝오버 (뜻·품사·IPA·TTS)
    page.click("#ewWord-0-0")
    page.wait_for_timeout(250)
    check("[iPhone] 단어 탭 → 즉시 번역 팝오버 — mina · 고유명사 · 미나",
          page.locator("#ewPopover").count() == 1 and page.inner_text("#ewPopWord") == "mina"
          and page.inner_text("#ewPopPos") == "고유명사" and "미나" in page.inner_text("#ewPopKo")
          and page.locator("#ewPopSpeak").count() == 1)
    overflow(page, "[iPhone] 번역 팝오버")
    page.evaluate("() => { window.__ttsCalls = []; }")
    page.click("#ewPopSpeak")
    page.wait_for_timeout(150)
    calls = page.evaluate("() => window.__ttsCalls.slice()")
    check("[iPhone] 팝오버 발음 TTS — en-US · mina", len(calls) >= 1 and calls[-1]["text"] == "mina"
          and calls[-1]["lang"] == "en-US" and calls[-1]["rate"] < 1, calls[-1:] if calls else [])
    page.click("#ewPopAdd")
    page.wait_for_timeout(200)
    check("[iPhone] [+ 내 단어장에 담기] — 1개 저장 · 버튼 상태", page.evaluate("() => window.KingStore.ewa32.wordbookCount()") == 1
          and page.evaluate("() => window.KingStore.ewa32.hasWord('mina')") is True
          and "is-saved" in page.get_attribute("#ewPopAdd", "class")
          and "있음" in page.inner_text("#ewPopAdd"))

    # 시장(market) 탭 → 명사·시장·IPA → 담기
    page.evaluate("""() => {
      const b = [...document.querySelectorAll('.ew-word')].find(n => n.getAttribute('data-word') === 'market');
      b.scrollIntoView({ block: 'center' }); b.click();
    }""")
    page.wait_for_timeout(250)
    check("[iPhone] market 탭 — 명사 · 시장 · IPA · 예문 문장",
          page.inner_text("#ewPopPos") == "명사" and page.inner_text("#ewPopKo") == "시장"
          and page.inner_text("#ewPopIpa") == "/ˈmɑːrkɪt/" and "market" in page.inner_text("#ewPopSentence"))
    reader_shot = None
    if shots:
        page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
        page.wait_for_timeout(200)
        reader_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-01-ewa-reader.png"), 3600)
        shutil.copyfile(reader_shot, os.path.join(SHOT_DIR, "01-ewa-tap-reader.png"))
    page.click("#ewPopAdd")
    page.wait_for_timeout(200)
    check("[iPhone] 단어장 2개 저장", page.evaluate("() => window.KingStore.ewa32.wordbookCount()") == 2
          and page.evaluate("() => window.KingStore.ewa32.hasWord('market')") is True)
    xp_before = page.evaluate("() => window.KingStore.get().xp")
    page.click("#ewReadDone")
    page.wait_for_timeout(250)
    check("[iPhone] ✅ 다 읽었어요 — +10 XP · 읽음 1편", page.evaluate("() => window.KingStore.ewa32.readCount()") == 1
          and page.evaluate("() => window.KingStore.get().xp") == xp_before + 10
          and "+10 XP" in page.inner_text("#ewMsg")
          and "is-done" in page.get_attribute("#ewReadDone", "class"), page.inner_text("#ewMsg"))
    overflow(page, "[iPhone] 스토리 읽음 완료")

    # 단어장 SRS 복습
    page.click("#ewStoryWordbook")
    page.wait_for_timeout(250)
    check("[iPhone] 내 단어장 — 담은 단어 2개", page.locator(".ew-wb-item").count() == 2
          and "2" in page.inner_text("#ewWbStart"))
    overflow(page, "[iPhone] 내 단어장")
    page.click("#ewWbStart")
    page.wait_for_timeout(200)
    wb_key = page.evaluate("() => window.KingEwa32.debug().wb.key")
    check("[iPhone] SRS 복습 카드 — 단어 표시 · 뜻 가림", page.locator("#ewWbCard").count() == 1
          and page.locator("#ewWbAnswer").count() == 0 and wb_key in ("mina", "market"))
    page.click("#ewWbReveal")
    page.wait_for_timeout(150)
    check("[iPhone] SRS 뜻 공개 — 뜻·예문·평가 버튼", page.locator("#ewWbAnswer").count() == 1
          and page.locator("#ewWbKnow").count() == 1 and page.locator("#ewWbAgain").count() == 1)
    page.click("#ewWbKnow")
    page.wait_for_timeout(200)
    check("[iPhone] SRS 알았어요 — 박스 1 · 다음 단어", page.evaluate("(k) => window.KingStore.ewa32.word(k).box", wb_key) == 1
          and page.evaluate("() => window.KingEwa32.debug().wb.key") != wb_key)
    page.click("#ewWbReveal")
    page.wait_for_timeout(120)
    page.click("#ewWbAgain")
    page.wait_for_timeout(200)
    check("[iPhone] SRS 몰랐어요 — 박스 0 · 안내 문구", "박스 0" in page.inner_text("#ewWbMsg"))
    page.click("#ewWbReveal")
    page.wait_for_timeout(120)
    page.click("#ewWbKnow")
    page.wait_for_timeout(200)
    check("[iPhone] SRS 복습 완료 안내", page.locator("#ewWbMsg").count() == 1 and "복습" in page.inner_text("#ewWbMsg"),
          page.inner_text("#ewWbMsg") if page.locator("#ewWbMsg").count() else "")
    overflow(page, "[iPhone] SRS 복습")

    # --- EWA ② Wordcraft ---
    page.evaluate("() => window.KingEwa32.openHub()")
    page.wait_for_timeout(200)
    page.click("#ewOpenGames")
    page.wait_for_timeout(200)
    check("[iPhone] 게임 허브 — Wordcraft·Memento 2단계", page.locator("#ewGoWordcraft").count() == 1
          and page.locator("#ewGoMementoEasy").count() == 1 and page.locator("#ewGoMementoHard").count() == 1)
    page.click("#ewGoWordcraft")
    page.wait_for_timeout(280)
    target = page.evaluate("() => window.KingEwa32.debug().wc.target")
    check("[iPhone] Wordcraft — journey · 타일 7 · 슬롯 7", target == "journey"
          and page.locator(".ew-wc-tile").count() == 7 and page.locator(".ew-wc-slot").count() == 7
          and page.inner_text("#ewWcClue") == "여행, 여정"
          and page.locator("#ewWcHint").count() == 1 and page.locator("#ewWcListen").count() == 1)
    overflow(page, "[iPhone] Wordcraft")
    # 힌트 1번 → 첫 글자 채워짐
    page.click("#ewWcHint")
    page.wait_for_timeout(150)
    check("[iPhone] Wordcraft 힌트 — 첫 글자 j · -25점 안내", page.inner_text("#ewWcSlot-0") == "j"
          and "힌트" in page.inner_text("#ewWcMsg") and page.evaluate("() => window.KingEwa32.debug().wc.hints") == 1)
    # 나머지 글자 타일 클릭
    for ch in target[1:]:
        idx = page.evaluate("""(ch) => {
          const t = [...document.querySelectorAll('.ew-wc-tile')].find(n => !n.disabled && n.dataset.letter === ch);
          return t ? t.id.split('-').pop() : null;
        }""", ch)
        page.click("#ewWcTile-" + str(idx))
        page.wait_for_timeout(70)
    page.wait_for_timeout(250)
    check("[iPhone] Wordcraft 정답 — +75점 · 최고 기록 저장 · 다음 버튼",
          page.evaluate("() => window.KingEwa32.debug().wc.solved") is True
          and page.inner_text("#ewWcScore") == "75" and page.inner_text("#ewWcBest") == "75"
          and page.locator("#ewWcNext").count() == 1 and "정답" in page.inner_text("#ewWcMsg"),
          page.inner_text("#ewWcMsg"))
    wc_shot = None
    if shots:
        wc_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-02-ewa-wordcraft.png"), 3000)
    page.click("#ewWcNext")
    page.wait_for_timeout(220)
    check("[iPhone] Wordcraft 다음 문제 — library", page.evaluate("() => window.KingEwa32.debug().wc.target") == "library"
          and page.evaluate("() => window.KingEwa32.debug().wc.solved") is False)

    # --- Memento ---
    page.evaluate("() => window.KingEwa32.openMemento('easy')")
    page.wait_for_timeout(250)
    deck = page.evaluate("() => window.KingEwa32.debug().mem.deck")
    pairs = {}
    for i, c in enumerate(deck):
        pairs.setdefault(c["pair"], []).append(i)
    check("[iPhone] Memento 쉬움 — 카드 8장 · 4쌍", page.locator(".ew-mem-card").count() == 8 and len(pairs) == 4
          and page.evaluate("() => window.KingEwa32.debug().mem.level") == "easy")
    overflow(page, "[iPhone] Memento")
    # 일부러 다른 짝 두 장 → 시도 1 · 잠시 후 다시 뒤집힘
    page.click("#ewMemCard-0")
    page.wait_for_timeout(120)
    other = [i for i, c in enumerate(deck) if c["pair"] != deck[0]["pair"]][0]
    page.click("#ewMemCard-%d" % other)
    page.wait_for_timeout(200)
    check("[iPhone] Memento 오답 — 시도 1 · 다시 뒤집기 안내", page.evaluate("() => window.KingEwa32.debug().mem.moves") == 1
          and "다시 기억" in page.inner_text("#ewMemMsg"))
    page.wait_for_timeout(800)
    check("[iPhone] Memento 오답 카드 자동 뒤집힘", page.evaluate("() => window.KingEwa32.debug().mem.open.length") == 0)
    # 모든 짝 맞추기
    for p, ids in pairs.items():
        for i in ids:
            page.click("#ewMemCard-%d" % i)
            page.wait_for_timeout(80)
    page.wait_for_timeout(300)
    check("[iPhone] Memento 완료 — 시도 5번 · 최고 기록 · 결과 카드",
          page.evaluate("() => window.KingEwa32.debug().mem.done") is True
          and page.evaluate("() => window.KingEwa32.debug().mem.moves") == 5
          and page.evaluate("() => window.KingStore.ewa32.mementoBest('easy').moves") == 5
          and page.locator("#ewMemDone").count() == 1 and "시도 5번" in page.inner_text("#ewMemDoneSub"),
          page.inner_text("#ewMemDoneSub") if page.locator("#ewMemDoneSub").count() else "")
    page.click("#ewMemOther")
    page.wait_for_timeout(250)
    check("[iPhone] Memento 어려움 — 카드 12장 · 6쌍", page.locator(".ew-mem-card").count() == 12
          and page.evaluate("() => window.KingEwa32.debug().mem.level") == "hard")

    # --- EWA ③ 시네마 ---
    page.evaluate("() => window.KingEwa32.openCinema()")
    page.wait_for_timeout(250)
    check("[iPhone] 시네마 목록 — 8세트", page.locator(".ew-cin-card").count() == 8
          and page.locator("#ewCinSet-coffee").count() == 1 and page.locator("#ewCinSet-interview").count() == 1)
    overflow(page, "[iPhone] 시네마 목록")
    page.click("#ewCinSet-coffee")
    page.wait_for_timeout(280)
    check("[iPhone] 시네마 상세 — 대사 6줄 · 핵심 표현 2 · 빈칸 2",
          page.locator(".ew-cin-line").count() == 6 and page.locator(".ew-cin-expr").count() == 2
          and page.locator(".ew-cin-q").count() == 2 and page.locator("#ewCinKo-0").count() == 1)
    overflow(page, "[iPhone] 시네마 상세")
    page.evaluate("() => { window.__ttsCalls = []; }")
    page.click("#ewCinListen-0")
    page.wait_for_timeout(150)
    calls = page.evaluate("() => window.__ttsCalls.slice()")
    check("[iPhone] 시네마 TTS — 대사 듣기 en-US", len(calls) >= 1 and calls[-1]["lang"] == "en-US"
          and "What can I get you" in calls[-1]["text"], calls[-1:] if calls else [])
    page.click("#ewCinSubToggle")
    page.wait_for_timeout(180)
    check("[iPhone] 시네마 한글 자막 숨기기", page.locator("#ewCinKo-0").count() == 0
          and page.evaluate("() => window.KingEwa32.debug().cin.subs") is False)
    page.click("#ewCinSubToggle")
    page.wait_for_timeout(180)
    check("[iPhone] 시네마 한글 자막 보기", page.locator("#ewCinKo-0").count() == 1)
    page.click("#ewCinShadow-0")
    page.wait_for_timeout(120)
    page.click("#ewCinShadow-1")
    page.wait_for_timeout(120)
    check("[iPhone] 시네마 따라 말하기 체크", page.get_attribute("#ewCinShadow-0", "aria-pressed") == "true"
          and page.evaluate("() => window.KingStore.ewa32.cinema('coffee').shadow['1']") is True)
    page.click("#ewCinOpt-0-0")
    page.wait_for_timeout(120)
    check("[iPhone] 시네마 빈칸 퀴즈 정답 피드백", page.locator("#ewCinFb-0").count() == 1
          and "정답" in page.inner_text("#ewCinFb-0")
          and "is-right" in page.get_attribute("#ewCinOpt-0-0", "class"))
    page.click("#ewCinOpt-1-1")
    page.wait_for_timeout(220)
    check("[iPhone] 시네마 세트 완료 — 완료 배지 · 1/8", page.locator("#ewCinDone").count() == 1
          and page.evaluate("() => window.KingStore.ewa32.cinemaDoneCount()") == 1
          and "마쳤어요" in page.inner_text("#ewCinMsg"))
    overflow(page, "[iPhone] 시네마 완료")

    # 오늘 배너 갱신 (EWA)
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(250)
    check("[iPhone] 오늘 EWA 배너 갱신 — 읽음 1 · 단어장 2 · 시네마 1/8",
          "읽음 1" in page.inner_text("#ewTodayBanner") and "단어장 2개" in page.inner_text("#ewTodayBanner")
          and "시네마 1/8" in page.inner_text("#ewTodayBanner"), page.inner_text("#ewTodayBanner"))

    # ===== April α =====
    page.click("#apTodayBanner")
    page.wait_for_timeout(300)
    check("[iPhone] April α 허브 열림 — 히어로·카드 4개", page.evaluate("() => window.KingApp.__ui.view") == "april32"
          and page.locator("#apHero").count() == 1 and page.locator(".ap-hub-card").count() == 4)
    overflow(page, "[iPhone] April α 허브")

    # --- April ① CTP ---
    page.click("#apOpenCtp")
    page.wait_for_timeout(250)
    check("[iPhone] CTP 주제 6개", page.locator(".ap-ctp-topic").count() == 6
          and page.locator("#apCtpTopic-climate").count() == 1 and page.locator("#apCtpTopic-classroom").count() == 1)
    overflow(page, "[iPhone] CTP 주제")
    page.click("#apCtpTopic-climate")
    page.wait_for_timeout(300)
    check("[iPhone] CTP 스튜디오 — 3단계 워크플로 · 베스트 초이스 4행",
          page.locator("#apCtpStepBox-1").count() == 1 and page.locator("#apCtpStepBox-2").count() == 1
          and page.locator("#apCtpStepBox-3").count() == 1 and page.locator(".ap-step").count() == 3
          and page.locator(".ap-idea-row").count() == 4 and page.locator(".ap-score-select").count() == 12)
    overflow(page, "[iPhone] CTP 스튜디오")
    page.fill("#apCtpIdea-0", "골목마다 나무 그늘을 늘려요")
    page.fill("#apCtpIdea-1", "차 없는 쿨링 로드를 깔아요")
    page.fill("#apCtpIdea-2", "학교 지붕을 초록 정원으로 바꿔요")
    page.select_option("#apCtpScore-0-c", "5")
    page.wait_for_timeout(160)
    page.select_option("#apCtpScore-0-f", "4")
    page.wait_for_timeout(120)
    page.select_option("#apCtpScore-0-e", "5")
    page.wait_for_timeout(160)
    page.select_option("#apCtpScore-1-c", "4")
    page.wait_for_timeout(160)
    check("[iPhone] CTP 베스트 초이스 — 합계·⭐ 베스트 표시",
          page.locator("#apCtpBest").count() == 1 and page.inner_text("#apCtpIdeaTotal-0") == "합계 14"
          and "나무 그늘" in page.inner_text("#apCtpBestNote"), page.inner_text("#apCtpBestNote"))
    page.click("#apCtpTool-map")
    page.wait_for_timeout(220)
    check("[iPhone] CTP 마인드맵 — 중심 주제 · 가지 4개", page.locator("#apCtpMindmap").count() == 1
          and page.locator(".ap-mm-input").count() == 4 and "기후변화" in page.inner_text("#apCtpMindmap"))
    page.fill("#apCtpBranch-0", "동네 나무 심기 대회")
    page.fill("#apCtpBranch-1", "쿨링 로드")
    page.click("#apCtpAddBranch")
    page.wait_for_timeout(180)
    check("[iPhone] CTP 마인드맵 — 가지 추가 5개", page.locator(".ap-mm-input").count() == 5)
    page.click("#apCtpTool-choice")
    page.wait_for_timeout(200)
    page.click("#apCtpFmt-news")
    page.wait_for_timeout(180)
    check("[iPhone] CTP 형식 4종 — 뉴스 선택", page.locator(".ap-fmt-tab").count() == 4
          and "is-active" in page.get_attribute("#apCtpFmt-news", "class"))
    page.click("#apCtpTpl")
    page.wait_for_timeout(220)
    body_val = page.input_value("#apCtpBody")
    check("[iPhone] 예시 템플릿 불러오기 — 뉴스 골격·주제 제목", "[뉴스 제목]" in body_val and "기후변화" in body_val
          and page.input_value("#apCtpTitle") != "")
    page.fill("#apCtpBody", body_val.replace("_____", "나무 그늘과 쿨링 로드").replace("_____", "시원한 여름"))
    page.click("#apCtpChk-0")
    page.wait_for_timeout(120)
    page.click("#apCtpChk-1")
    page.wait_for_timeout(120)
    page.click("#apCtpChk-2")
    page.wait_for_timeout(150)
    check("[iPhone] 1분 발표 체크리스트 — 6항목 · 3개 체크",
          page.locator(".ap-check").count() == 6 and page.locator(".ap-check.is-on").count() == 3
          and "체크 3 / 6" in page.inner_text("#apCtpChkCount"), page.inner_text("#apCtpChkCount"))
    ctp_shot = None
    if shots:
        ctp_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-03-april-ctp-studio.png"), 4200)
        shutil.copyfile(ctp_shot, os.path.join(SHOT_DIR, "03-april-ctp-studio.png"))

    # A4 CTP 인쇄 뷰 + PDF
    page.click("#apCtpPrint")
    page.wait_for_timeout(320)
    check("[iPhone] A4 CTP 프로젝트 시트 — 1쪽 · 단계 ①②③",
          page.evaluate("() => window.KingApp.__ui.view") == "april32Print"
          and page.evaluate("() => document.body.getAttribute('data-screen')") == "april32Print"
          and page.locator("#apPaperCtp").count() == 1 and page.locator(".ap-p-idea-row").count() >= 3
          and page.locator(".ap-p-check").count() == 6 and page.locator(".ap-p-draft-line").count() >= 1
          and page.locator("#apPrintDo").count() == 1 and page.locator("#apPrintBack").count() == 1)
    overflow(page, "[iPhone] A4 CTP 인쇄 뷰")
    page.emulate_media(media="print")
    page.wait_for_timeout(200)
    st_print = page.evaluate("""() => {
      const q = (s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e);
        return { display: cs.display }; };
      return { top: q('#topbar'), nav: q('.ap-print-nav'), paper: q('#apPaperCtp'), tab: q('#tabbar') };
    }""")
    check("[iPhone] 인쇄: 상단·탭·버튼 숨김 · 종이 표시", st_print["top"]["display"] == "none"
          and st_print["tab"]["display"] == "none" and st_print["nav"]["display"] == "none"
          and st_print["paper"]["display"] != "none")
    ctp_print_png = None
    if shots:
        ctp_print_png = os.path.join(SHOT_DIR, "raw-a4-ctp-print.png")
        page.screenshot(path=ctp_print_png, full_page=True)
        print("saved", ctp_print_png)
        ctp_pdf = os.path.join(SHOT_DIR, "a4-april-ctp-sheet.pdf")
    else:
        ctp_pdf = "/tmp/kinglingo-v32-ctp.pdf"
    page.pdf(path=ctp_pdf, format="A4", print_background=True)
    ctp_txt = pdf_compact(ctp_pdf)
    check("[iPhone] A4 CTP PDF 1쪽 · 본문 판독 (기후변화·CTP·1분 발표)",
          pdf_page_count(ctp_pdf) == 1 and os.path.getsize(ctp_pdf) > 1500
          and ("기후변화" in ctp_txt) and ("CTP" in ctp_txt) and ("1분발표" in ctp_txt),
          "%s pages / %d chars" % (pdf_page_count(ctp_pdf), len(ctp_txt)))
    if shots:
        print("saved", ctp_pdf)
    page.emulate_media(media="screen")
    page.wait_for_timeout(160)
    page.click("#apPrintBack")
    page.wait_for_timeout(250)
    check("[iPhone] 인쇄 뷰 → CTP 스튜디오 복귀", page.evaluate("() => window.KingApp.__ui.view") == "april32"
          and page.evaluate("() => window.KingApril32.debug().view") == "ctp"
          and page.evaluate("() => window.KingApril32.debug().ctp.topicId") == "climate")

    # --- April ② 합성 파닉스 ---
    page.evaluate("() => window.KingApril32.openHub()")
    page.wait_for_timeout(200)
    page.click("#apOpenPhonics")
    page.wait_for_timeout(280)
    check("[iPhone] 합성 파닉스 — 블렌딩 카드 c+a+t→cat",
          page.locator("#apPhoBlendCard").count() == 1 and page.locator(".ap-pho-part").count() == 3
          and page.inner_text("#apPhoWord") == "cat" and page.inner_text("#apPhoFormulaNote") == "c + a + t → cat")
    overflow(page, "[iPhone] 합성 파닉스 블렌딩")
    page.evaluate("() => { window.__ttsCalls = []; }")
    page.click("#apPhoBlendAll")
    page.wait_for_timeout(4300)
    calls = page.evaluate("() => window.__ttsCalls.slice()")
    check("[iPhone] 블렌딩 ▶ — 음소 3개 + 단어 재생 TTS", len(calls) >= 4 and calls[-1]["text"] == "cat"
          and page.evaluate("() => window.KingStore.april32.get().phonics.blended.cat") is True
          and "합쳐서 읽었어요" in page.inner_text("#apPhoMsg"), [c["text"] for c in calls])
    pho_shot = None
    if shots:
        pho_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-04a-phonics-blend.png"), 2600)
    page.click("#apPhonicsTab-board")
    page.wait_for_timeout(220)
    check("[iPhone] 음소 44 보드 — 타일 44개", page.locator(".ap-pho-tile").count() == 44
          and page.locator("#apPhoTile-sh").count() == 1 and page.locator("#apPhoTile-a_e").count() == 1)
    overflow(page, "[iPhone] 음소 44 보드")
    page.click("#apPhoTile-sh")
    page.wait_for_timeout(180)
    check("[iPhone] 음소 탭 — sh · ship 상세 · 들은 음소 1/44",
          page.locator("#apPhoDetail").count() == 1 and "ship" in page.inner_text("#apPhoDetail")
          and "1 / 44" in page.inner_text("#apPhoHeardCount"))
    page.click("#apPhonicsTab-quiz")
    page.wait_for_timeout(220)
    q = page.evaluate("() => window.KING_APRIL32.phonicsQuizOptions(window.KingApril32.debug().pho.quizIdx)")
    check("[iPhone] 단어 퀴즈 — 보기 4개 · 듣기 버튼", page.locator(".ap-pho-quiz-opt").count() == 4
          and page.locator("#apPhoQuizPlay").count() == 1)
    page.click("#apPhoQuizOpt-%d" % q["answer"])
    page.wait_for_timeout(220)
    check("[iPhone] 단어 퀴즈 정답 — 피드백 · 기록",
          page.locator("#apPhoQuizFb").count() == 1 and "정답" in page.inner_text("#apPhoQuizFb")
          and q["word"]["word"] in page.inner_text("#apPhoQuizFb")
          and page.evaluate("() => window.KingStore.april32.get().phonics.quiz.right") == 1)
    overflow(page, "[iPhone] 단어 퀴즈")

    # --- April ③ 청크 문장 쓰기 ---
    page.evaluate("() => window.KingApril32.openHub()")
    page.wait_for_timeout(200)
    page.click("#apOpenChunks")
    page.wait_for_timeout(280)
    check("[iPhone] 청크 — 6단계 배지 · 6단계 탭 · Spring 3청크",
          page.locator(".ap-ch-badge").count() == 6 and page.locator(".ap-ch-level").count() == 6
          and "is-active" in page.get_attribute("#apChLevel-spring", "class") and page.locator(".ap-ch-chip").count() == 3)
    overflow(page, "[iPhone] 청크")
    drill_id = page.evaluate("() => window.KingApril32.debug().ch.drillId")
    order = page.evaluate("(id) => window.KING_APRIL32.chunkShuffle(window.KING_APRIL32.chunkDrillById(id))", drill_id)
    chunks_n = len(order)
    for orig in range(chunks_n):
        ci = next(i for i, o in enumerate(order) if o == orig)
        page.click("#apChChip-%d" % ci)
        page.wait_for_timeout(80)
    page.wait_for_timeout(250)
    check("[iPhone] 청크 조립 정답 — 문장 완성 · 저장 · 다음 버튼",
          page.evaluate("() => window.KingApril32.debug().ch.solved") is True
          and page.locator("#apChDone").count() == 1 and "정답" in page.inner_text("#apChMsg")
          and page.evaluate("(id) => window.KingStore.april32.get().chunks.done[id] !== undefined", drill_id) is True
          and "1 / 3" in page.inner_text("#apChBadge-spring"), page.inner_text("#apChMsg"))
    page.click("#apChNext")
    page.wait_for_timeout(220)
    check("[iPhone] 청크 다음 문장 — Spring 2번째", page.evaluate("() => window.KingApril32.debug().ch.idx") == 1
          and page.evaluate("() => window.KingApril32.debug().ch.solved") is False)
    page.click("#apChLevel-junior-master")
    page.wait_for_timeout(220)
    check("[iPhone] 청크 단계 전환 — Junior Master", page.evaluate("() => window.KingApril32.debug().ch.level") == "junior-master"
          and "is-active" in page.get_attribute("#apChLevel-junior-master", "class"))

    # --- April ③ 노트테이킹 ---
    page.evaluate("() => window.KingApril32.openHub()")
    page.wait_for_timeout(200)
    page.click("#apOpenNotes")
    page.wait_for_timeout(280)
    check("[iPhone] 노트테이킹 — 미니 강의 7편", page.locator(".ap-note-card").count() == 7
          and page.locator("#apNote-sky").count() == 1 and page.locator("#apNote-moon").count() == 1)
    overflow(page, "[iPhone] 노트테이킹 목록")
    page.click("#apNote-sky")
    page.wait_for_timeout(280)
    check("[iPhone] 노트 강의 화면 — 듣기·키워드·3줄 요약·인쇄",
          page.locator("#apNotePlay").count() == 1 and page.locator("#apNoteKeywords").count() == 1
          and page.locator(".ap-note-line").count() == 3 and page.locator("#apNoteCompare").count() == 1
          and page.locator("#apNotePrint").count() == 1 and page.locator("#apNoteModel").count() == 0)
    overflow(page, "[iPhone] 노트 강의")
    page.evaluate("() => { window.__ttsCalls = []; }")
    page.click("#apNotePlay")
    page.wait_for_timeout(600)
    calls = page.evaluate("() => window.__ttsCalls.slice()")
    check("[iPhone] 미니 강의 TTS — 영어 강의 문장 재생", len(calls) >= 1 and calls[0]["lang"] == "en-US"
          and "Sunlight" in calls[0]["text"], calls[:1])
    page.fill("#apNoteKeywords", "햇빛, 공기 입자")
    page.evaluate("""() => {
      const chips = [...document.querySelectorAll('.ap-kw-chip')];
      const c = chips.find(n => n.textContent.indexOf('산란') >= 0);
      if (c) c.click();
    }""")
    page.wait_for_timeout(180)
    check("[iPhone] 키워드 메모 — 입력 + 칩 추가", page.input_value("#apNoteKeywords") == "햇빛, 공기 입자, 산란")
    page.click("#apNoteCompare")
    page.wait_for_timeout(200)
    check("[iPhone] 빈 3줄 요약 비교 → 안내만", page.locator("#apNoteModel").count() == 0
          and "3줄 요약" in page.inner_text("#apNoteMsg"))
    page.fill("#apNoteSum-0", "햇빛은 여러 색이 섞인 흰색 빛이다.")
    page.fill("#apNoteSum-1", "공기 입자가 파란 빛을 더 많이 흩뿌린다.")
    page.fill("#apNoteSum-2", "그래서 낮 하늘은 파랗게 보인다.")
    page.click("#apNoteCompare")
    page.wait_for_timeout(280)
    check("[iPhone] 모범 3줄 요약 비교 — 3줄 표시 · 완료 저장",
          page.locator("#apNoteModel").count() == 1 and page.locator(".ap-note-model-line").count() == 3
          and "햇빛" in page.inner_text("#apNoteModelLine-0")
          and page.evaluate("() => window.KingStore.april32.get().notes.done.sky !== undefined") is True
          and page.evaluate("() => window.KingStore.april32.get().notes.docs.sky.compared") is True)
    overflow(page, "[iPhone] 노트 모범 비교")
    note_shot = None
    if shots:
        note_shot = tall_shot(page, os.path.join(SHOT_DIR, "raw-04b-note-taking.png"), 3000)
        if pho_shot and note_shot:
            composed = compose_row([pho_shot, note_shot], os.path.join(SHOT_DIR, "04-april-phonics-notetaking.png"), panel_w=440)
            print("composed 04:", composed)

    # 노트 A4 학습지 인쇄 뷰 + PDF 1쪽
    page.click("#apNotePrint")
    page.wait_for_timeout(320)
    check("[iPhone] A4 노트 학습지 — 키워드·3줄·모범 요약",
          page.evaluate("() => window.KingApp.__ui.view") == "april32Print"
          and page.locator("#apPaperNotes").count() == 1 and page.locator(".ap-p-model-line").count() == 3
          and page.locator(".ap-p-sum-line").count() == 3 and "공기 입자" in page.inner_text("#apPaperNotes"))
    overflow(page, "[iPhone] A4 노트 학습지")
    page.emulate_media(media="print")
    page.wait_for_timeout(180)
    notes_pdf = os.path.join(SHOT_DIR, "a4-april-notes-sheet.pdf") if shots else "/tmp/kinglingo-v32-notes.pdf"
    page.pdf(path=notes_pdf, format="A4", print_background=True)
    notes_txt = pdf_compact(notes_pdf)
    check("[iPhone] A4 노트 PDF 1쪽 · 본문 판독 (하늘이 파란 이유·모범 요약)",
          pdf_page_count(notes_pdf) == 1 and os.path.getsize(notes_pdf) > 1500
          and ("하늘이파란이유" in notes_txt) and ("모범" in notes_txt) and ("공기입자" in notes_txt),
          "%s pages / %d chars" % (pdf_page_count(notes_pdf), len(notes_txt)))
    page.emulate_media(media="screen")
    page.wait_for_timeout(150)
    page.click("#apPrintBack")
    page.wait_for_timeout(250)
    check("[iPhone] 인쇄 뷰 → 노트 강의 복귀", page.evaluate("() => window.KingApp.__ui.view") == "april32"
          and page.evaluate("() => window.KingApril32.debug().view") == "noteDoc"
          and page.evaluate("() => window.KingApril32.debug().note.id") == "sky")

    # 오늘 배너 갱신 (April)
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(250)
    check("[iPhone] 오늘 April α 배너 갱신 — CTP 1/6 · 블렌딩 1/18 · 청크 1/18 · 노트 1/7",
          "CTP 1/6" in page.inner_text("#apTodayBanner") and "블렌딩 1/18" in page.inner_text("#apTodayBanner")
          and "청크 1/18" in page.inner_text("#apTodayBanner") and "노트 1/7" in page.inner_text("#apTodayBanner"),
          page.inner_text("#apTodayBanner"))
    overflow(page, "[iPhone] 오늘 복귀")

    check("[iPhone] 콘솔 에러 0", not errs, errs[:3])
    check("[iPhone] 페이지 예외 0", not perrs, perrs[:3])
    ctx.close()

    if shots and wc_shot:
        # 02: 게임 화면 — Wordcraft 완성 장면
        shutil.copyfile(wc_shot, os.path.join(SHOT_DIR, "02-ewa-word-games.png"))
        for p in ["01-ewa-tap-reader.png", "02-ewa-word-games.png", "03-april-ctp-studio.png",
                  "04-april-phonics-notetaking.png", "a4-april-ctp-sheet.pdf"]:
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
    check("[데스크톱 1440] 오늘 — EWA·April α 배너", page.locator("#ewTodayBanner").count() == 1
          and page.locator("#apTodayBanner").count() == 1)
    page.evaluate("() => window.KingApp.openEwa32()")
    page.wait_for_timeout(300)
    check("[데스크톱 1440] EWA 허브 — 카드 4", page.locator("#ewHero").count() == 1 and page.locator(".ew-hub-card").count() == 4)
    overflow(page, "[데스크톱 1440] EWA 허브")
    page.click("#ewOpenReader")
    page.wait_for_timeout(250)
    page.click("#ewStory-rainy-day")
    page.wait_for_timeout(250)
    page.click("#ewWord-0-0")
    page.wait_for_timeout(250)
    check("[데스크톱 1440] 스토리·탭 번역 팝오버", page.locator("#ewPopover").count() == 1
          and page.inner_text("#ewPopWord") == "it" and page.locator("#ewPopPos").count() == 1)
    overflow(page, "[데스크톱 1440] EWA 스토리")
    page.evaluate("() => window.KingEwa32.openMemento('hard')")
    page.wait_for_timeout(250)
    check("[데스크톱 1440] Memento 어려움 — 카드 12", page.locator(".ew-mem-card").count() == 12)
    overflow(page, "[데스크톱 1440] Memento")
    page.evaluate("() => window.KingEwa32.openCinemaSet('interview')")
    page.wait_for_timeout(250)
    check("[데스크톱 1440] 시네마 면접 세트 — 대사 7줄", page.locator(".ew-cin-line").count() == 7)
    overflow(page, "[데스크톱 1440] 시네마")
    page.evaluate("() => window.KingApp.openApril32()")
    page.wait_for_timeout(250)
    check("[데스크톱 1440] April α 허브 — 카드 4", page.locator("#apHero").count() == 1 and page.locator(".ap-hub-card").count() == 4)
    page.click("#apOpenCtp")
    page.wait_for_timeout(220)
    page.click("#apCtpTopic-space")
    page.wait_for_timeout(250)
    check("[데스크톱 1440] CTP 우주 탐사 스튜디오 — 3단계", page.locator("#apCtpStepBox-1").count() == 1
          and page.locator("#apCtpStepBox-2").count() == 1 and page.locator("#apCtpStepBox-3").count() == 1)
    overflow(page, "[데스크톱 1440] CTP 스튜디오")
    page.click("#apCtpPrint")
    page.wait_for_timeout(280)
    check("[데스크톱 1440] CTP A4 인쇄 뷰", page.evaluate("() => window.KingApp.__ui.view") == "april32Print"
          and page.locator("#apPaperCtp").count() == 1)
    overflow(page, "[데스크톱 1440] CTP 인쇄 뷰")
    page.click("#apPrintMode-notes")
    page.wait_for_timeout(220)
    check("[데스크톱 1440] 노트 학습지 모드", page.locator("#apPaperNotes").count() == 1)
    page.click("#apPrintBack")
    page.wait_for_timeout(220)
    page.evaluate("() => window.KingApril32.openPhonics()")
    page.wait_for_timeout(220)
    check("[데스크톱 1440] 합성 파닉스 블렌딩", page.locator("#apPhoBlendCard").count() == 1
          and page.locator(".ap-pho-part").count() == 3)
    overflow(page, "[데스크톱 1440] 파닉스")
    page.evaluate("() => window.KingApril32.openChunks()")
    page.wait_for_timeout(220)
    check("[데스크톱 1440] 청크 문장 쓰기 — 6배지", page.locator(".ap-ch-badge").count() == 6)
    overflow(page, "[데스크톱 1440] 청크")
    page.evaluate("() => window.KingApril32.openNoteDoc('moon')")
    page.wait_for_timeout(250)
    check("[데스크톱 1440] 노트 강의 — 달 착륙", page.locator("#apNotePlay").count() == 1
          and "1969" in (page.text_content("#apNoteScript") or ""))
    overflow(page, "[데스크톱 1440] 노트")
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
        if live:
            page_url = base
        else:
            page_url = base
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
