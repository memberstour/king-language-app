#!/usr/bin/env python3
"""킹링고 v34(📚 말해보카 어휘·리그 팩 + 🩺 마이티쳐 심화) 로컬/라이브 점검
  · 아이폰 390×844 + 데스크톱 1440×900, HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · 서비스 워커 캐시 kinglingo-v34 · js/malhae34.js 서빙·precache
  · 말해보카 ① 20문제 어휘력 측정(적응형 ±3) → Lv.1~30 · CEFR A1~C1 게이지 · 예상 어휘량 · 저장
           ② 실시간 레벨 조절 빈칸 퀴즈(정답 +1 / 오답 −1 · 오답 SRS 자동 등록)
           ③ 단어 카드 배열 문법 퀴즈(12 태그 · 오답 태그 집계 · 취약 문법 핀셋 재출제 · 서술형 문법 연결)
           ④ 주간 리그(브론즈→마스터) & 캐릭터 성장(알→전설) · 가상 페이스메이커 정직 표기
  · 마이티쳐 심화 — 서술형 문법 47문장(기초 15·중급 16·고급 16, 문법 태그)
           · MRI급 서술형 레벨 진단(8영역·10문항 → 정답 vs 대표 오답 비교 · 영역별 취약도 · 집중 훈련)
           · 학습 습관 데이터 코칭 리포트(정답률·학습 시간·힌트 사용·풀이/휴식 간격·오늘 세트 완주 · 권장 목표 배지)
사용:
  python3 tools/v34_live_check.py                 # 로컬(저장소를 직접 서빙)
  python3 tools/v34_live_check.py --live          # 깃허브 페이지 라이브
  python3 tools/v34_live_check.py --live --shots  # 라이브에서 downloads/kinglingo-v34/ 대표 4장 저장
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
LOCAL_PORT = int(os.environ.get("V34_PORT", "8804"))
SHOT_DIR = os.environ.get("LINGO_V34_SHOT_OUT", "/workspace/downloads/kinglingo-v34")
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


def reset_app(page):
    page.evaluate("""() => {
      window.KingStore.resetAll();
      if (window.KingMalhae34) window.KingMalhae34.reset();
      window.KingApp.__ui.view = 'today';
      window.KingApp.__ui.grammarFocus = null;
      window.KingApp.__ui.gmMri = null;
      window.KingApp.render();
    }""")
    page.wait_for_timeout(320)


def tap_chip(page, cls, text):
    page.evaluate("""([cls, t]) => {
      const n = [...document.querySelectorAll('.' + cls)].find(x => x.textContent.trim() === t);
      if (n) n.click();
    }""", [cls, text])
    page.wait_for_timeout(35)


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

    # 자산 HTTP 200 · 캐시 v34 · 스크립트 포함
    assets = page.evaluate("""async () => {
      const list = ['./', './index.html', './css/styles.css', './js/malhae34.js', './js/grammar.js', './js/store.js', './js/app.js', './sw.js'];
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
    check("[iPhone] sw.js 캐시 kinglingo-v34 · malhae34 precache",
          'kinglingo-v34' in sw_txt and './js/malhae34.js' in sw_txt,
          [l for l in sw_txt.split("\n") if "CACHE_NAME" in l][:1])
    check("[iPhone] index.html malhae34 스크립트", './js/malhae34.js' in idx_txt and './js/schedule33.js' in idx_txt)
    check("[iPhone] 페이지 타이틀 킹링고", "킹링고" in page.title(), page.title())

    # 오늘 화면 타일
    reset_app(page)
    tile = page.locator(".feature-tile", has_text="말해보카 어휘·리그")
    check("[iPhone] 더 배우기 — 📚 말해보카 어휘·리그 타일",
          tile.count() == 1 and "Lv.8 A2" in tile.inner_text() and "이번 주 0 XP" in tile.inner_text()
          and "브론즈" in tile.inner_text() and "알" in tile.inner_text(), tile.inner_text() if tile.count() else "")
    overflow(page, "[iPhone] 오늘")

    # ===== 말해보카 허브 =====
    tile.click()
    page.wait_for_timeout(360)
    check("[iPhone] 말해보카 허브 — 히어로·탭 4 · CEFR 스트립 5(A2 활성)",
          page.evaluate("() => window.KingApp.__ui.view") == "malhae34"
          and page.locator("#mhHero").count() == 1 and page.locator(".mh-tab").count() == 4
          and page.locator("#mhTab-vocab.is-active").count() == 1
          and "Lv.8 · A2" in page.inner_text("#mhHeroLevel")
          and page.locator("#mhVocabIntro").count() == 1
          and page.locator(".mh-cefr-seg").count() == 5 and page.locator(".mh-cefr-seg.is-on").count() == 1
          and "A2" in page.inner_text(".mh-cefr-seg.is-on"))
    overflow(page, "[iPhone] 말해보카 허브")

    # ===== ① 20문제 어휘력 측정 =====
    page.click("#mhVocabStart")
    page.wait_for_timeout(300)
    check("[iPhone] 어휘 측정 시작 — 1/20 · Lv.8 · 보기 4",
          page.evaluate("() => window.KingMalhae34.debug().vocab.phase") == "run"
          and page.inner_text("#mhVocabCount") == "1 / 20"
          and "Lv.8" in page.inner_text("#mhVocabLevel") and page.locator(".mh-opt").count() == 4)
    overflow(page, "[iPhone] 어휘 측정 문제")
    asked, ok_n, bad_step = set(), 0, False
    for qi in range(20):
        vd = page.evaluate("() => window.KingMalhae34.debug().vocab")
        cur = vd["current"]
        ok_want = cur["level"] <= 13
        pick = next(i for i, c in enumerate(vd["choices"]) if (c == cur["ko"]) == ok_want)
        if cur["id"] in asked:
            bad_step = True
        asked.add(cur["id"])
        page.click("#mhVocabOpt-%d" % pick)
        page.wait_for_timeout(45)
        if not page.locator("#mhVocabFb").count():
            bad_step = True
        if not page.locator("#mhVocabOpt-%d" % pick).is_disabled():
            bad_step = True
        if ok_want:
            ok_n += 1
        page.click("#mhVocabNext")
        page.wait_for_timeout(45)
    check("[iPhone] 어휘 측정 20문제 — 문항 중복 0 · 매 문제 피드백 · 적응형",
          (not bad_step) and len(asked) == 20 and page.locator("#mhVocabResult").count() == 1)
    vr = page.evaluate("() => window.KingMalhae34.debug().vocab.result")
    check("[iPhone] 어휘 측정 결과 — Lv.14 · B1 · 3,550단어 · 20 XP 적립",
          vr and vr["level"] == 14 and vr["cefr"] == "B1" and vr["estimate"] == 3550 and vr["correct"] == ok_n
          and page.evaluate("() => window.KingStore.malhae34.get().vocabTest.level") == 14
          and page.evaluate("() => window.KingStore.totalXp()") == 20,
          vr)
    check("[iPhone] CEFR 게이지 — 30칸 중 14칸 · CEFR 1칸 활성 · 라벨",
          page.inner_text("#mhVocabLevelNum") == "Lv.14" and "B1" in page.inner_text("#mhVocabCefr")
          and "3,550" in page.inner_text("#mhVocabEstimate") and "/ 20" in page.inner_text("#mhVocabAcc")
          and page.locator(".mh-gauge-tick").count() == 30 and page.locator(".mh-gauge-tick.is-on").count() == 14
          and page.locator(".mh-cefr-seg.is-on").count() == 1 and "B1" in page.inner_text(".mh-cefr-seg.is-on"))
    overflow(page, "[iPhone] 어휘 측정 결과")
    if shots:
        page.wait_for_timeout(2600)  # 축하 종이 조각이 사라진 뒤 깔끔하게 캡처
        tall_shot(page, os.path.join(SHOT_DIR, "01-vocab-cefr-gauge.png"), 2600)

    # ===== ② 실시간 레벨 조절 빈칸 퀴즈 =====
    page.click("#mhVocabToCloze")
    page.wait_for_timeout(300)
    cd0 = page.evaluate("() => window.KingMalhae34.debug().cloze")
    lv0 = page.evaluate("() => window.KingStore.malhae34.get().level")
    check("[iPhone] 빈칸 퀴즈 열림 — 현재 레벨 Lv.14 표시 · 보기 4",
          page.evaluate("() => window.KingMalhae34.debug().tab") == "cloze" and page.locator("#mhCloze").count() == 1
          and cd0["current"] is not None and page.locator(".mh-opt").count() == 4
          and ("Lv.%d" % lv0) in page.inner_text("#mhClozeLevel")
          and cd0["current"]["ko"] in page.inner_text("#mhClozeKo"), page.inner_text("#mhClozeLevel"))
    wrong_idx = next(i for i, c in enumerate(cd0["choices"]) if c != cd0["current"]["word"])
    page.click("#mhClozeOpt-%d" % wrong_idx)
    page.wait_for_timeout(220)
    check("[iPhone] 빈칸 퀴즈 오답 — 레벨 −1 · 복습 큐 자동 등록 · SRS source=malhae34",
          page.evaluate("() => window.KingStore.malhae34.get().level") == lv0 - 1
          and "복습 큐에 담았어요" in page.inner_text("#mhClozeFb")
          and ("Lv.%d" % (lv0 - 1)) in page.inner_text("#mhClozeLevel")
          and page.evaluate("""(id) => window.KingStore.sip.all().some(it => it.source === 'malhae34' && it.id === 'mh-cloze-' + id)""", cd0["current"]["id"]) is True
          and "is-wrong" in page.get_attribute("#mhClozeOpt-%d" % wrong_idx, "class"))
    overflow(page, "[iPhone] 빈칸 퀴즈 오답")
    page.click("#mhClozeNext")
    page.wait_for_timeout(200)
    cd1 = page.evaluate("() => window.KingMalhae34.debug().cloze")
    right_idx = next(i for i, c in enumerate(cd1["choices"]) if c == cd1["current"]["word"])
    page.click("#mhClozeOpt-%d" % right_idx)
    page.wait_for_timeout(220)
    check("[iPhone] 빈칸 퀴즈 정답 — 레벨 +1 원복 · +2 XP · 세션 2문제 1정답",
          page.evaluate("() => window.KingStore.malhae34.get().level") == lv0
          and "정답" in page.inner_text("#mhClozeFb")
          and page.evaluate("() => window.KingStore.totalXp()") == 22
          and "2문제 · 1정답" in page.inner_text("#mhClozeStat"), page.inner_text("#mhClozeStat"))
    overflow(page, "[iPhone] 빈칸 퀴즈 정답")

    # ===== ③ 단어 카드 배열 문법 + 핀셋 재출제 =====
    page.click("#mhTab-word")
    page.wait_for_timeout(240)
    check("[iPhone] 카드 배열 문법 허브 — 빈 기록 안내 · 버튼 3",
          page.locator("#mhWordHub").count() == 1 and page.locator("#mhWordEmpty").count() == 1
          and page.locator("#mhWordStart").count() == 1 and page.locator("#mhWordPin").count() == 1
          and page.locator("#mhWordToGrammar").count() == 1)
    overflow(page, "[iPhone] 카드 배열 허브")
    page.click("#mhWordStart")
    page.wait_for_timeout(240)
    check("[iPhone] 카드 배열 시작 — 1/5 · 태그 칩 · 카드 더미",
          page.evaluate("() => window.KingMalhae34.debug().word.phase") == "run"
          and len(page.evaluate("() => window.KingMalhae34.debug().word.setIds")) == 5
          and page.inner_text("#mhWqCount") == "1 / 5" and "문법 태그" in page.inner_text("#mhWqTag")
          and page.locator(".mh-wq-chip").count() >= 4)
    overflow(page, "[iPhone] 카드 배열 문제")

    def place_word_answers(except_last):
        w = page.evaluate("() => window.KingMalhae34.debug().word")
        arr = w["item"]["answer"]
        n = len(arr) - (1 if except_last else 0)
        for i in range(n):
            tap_chip(page, "mh-wq-chip", arr[i])

    w_bad = 0
    for wi in range(5):
        wd = page.evaluate("() => window.KingMalhae34.debug().word")
        if wi == 0:
            trap = next(c for c in wd["order"] if not c["ok"])
            tap_chip(page, "mh-wq-chip", trap["text"])
            place_word_answers(True)
            page.click("#mhWqCheck")
            page.wait_for_timeout(200)
            tag0 = wd["item"]["tag"]
            rec = page.evaluate("(t) => window.KingStore.malhae34.get().wordquiz.tags[t]", tag0)
            check("[iPhone] 카드 배열 오답 — 문법 태그 오답 집계 · 1:1 이유 · 다음 잠금",
                  page.evaluate("() => window.KingMalhae34.debug().word.result.ok") is False
                  and rec and rec["wrong"] == 1 and rec["right"] == 0
                  and "아직 안 맞아요" in page.inner_text("#mhWqFb") and "—" in page.inner_text("#mhWqFb")
                  and page.locator(".mh-reasons").count() == 1 and page.locator("#mhWqNext").count() == 0,
                  page.inner_text("#mhWqFb")[:70])
            overflow(page, "[iPhone] 카드 배열 오답")
            page.click("#mhWqReset")
            page.wait_for_timeout(180)
            check("[iPhone] 카드 배열 다시 놓기 — 슬롯 비움 · 카드 복귀",
                  page.evaluate("() => window.KingMalhae34.debug().word.slots.filter(s => !!s).length") == 0
                  and page.locator(".mh-wq-chip").count() == len(wd["order"]))
        place_word_answers(False)
        page.click("#mhWqCheck")
        page.wait_for_timeout(150)
        if not page.evaluate("() => window.KingMalhae34.debug().word.result && window.KingMalhae34.debug().word.result.ok"):
            w_bad += 1
        page.click("#mhWqNext")
        page.wait_for_timeout(130)
    check("[iPhone] 카드 배열 5문항 — 모두 정답 · 세트 결과 4/5 한 번에",
          w_bad == 0 and page.evaluate("() => window.KingMalhae34.debug().word.phase") == "result"
          and page.locator("#mhWqResult").count() == 1 and "4 / 5" in page.inner_text("#mhWqScore")
          and page.locator(".mh-wq-tag").count() >= 1 and page.locator("#mhWqPin").count() == 1
          and "취약 문법 태그" in page.inner_text("#mhWqWeakNote"), page.inner_text("#mhWqScore"))
    check("[iPhone] 카드 배열 기록 — 시도 6 · 정답 5 · XP +15",
          page.evaluate("() => window.KingStore.malhae34.get().wordquiz.asked") == 6
          and page.evaluate("() => window.KingStore.malhae34.get().wordquiz.right") == 5
          and page.evaluate("() => window.KingStore.totalXp()") == 37)
    overflow(page, "[iPhone] 카드 배열 결과")
    weak_tag = page.evaluate("() => window.KingStore.malhae34.weakTags(3)[0].id")
    page.click("#mhWqPin")
    page.wait_for_timeout(240)
    pin = page.evaluate("() => window.KingMalhae34.debug().word")
    pin_tags = {page.evaluate("(id) => window.KING_MALHAE34.wordItemById(id).tag", i) for i in pin["setIds"]}
    pin_wrong_ok = page.evaluate("""(ts) => ts.every(t => {
      const r = window.KingStore.malhae34.get().wordquiz.tags[t];
      return r && r.wrong > 0;
    })""", list(pin_tags))
    check("[iPhone] 취약 문법 핀셋 재출제 — 약한 태그만 출제",
          pin["phase"] == "run" and pin["pin"] is True and weak_tag in pin_tags and pin_wrong_ok is True
          and page.inner_text("#mhWqCount") == "1 / %d" % len(pin["setIds"]), list(pin_tags))
    overflow(page, "[iPhone] 카드 배열 핀셋")

    page.evaluate("() => window.KingMalhae34.openTab('word')")
    page.wait_for_timeout(200)
    check("[iPhone] 카드 배열 허브 — 취약 태그 목록 표시",
          page.locator("#mhWordHub").count() == 1 and page.locator(".mh-tag-row").count() >= 1
          and page.evaluate("(t) => document.querySelector('#mhTagList').textContent", None) is not None)
    page.click("#mhWordToGrammar")
    page.wait_for_timeout(300)
    check("[iPhone] 카드 배열 → 서술형 문법 연결 — 47문장 · 탭 3",
          page.evaluate("() => window.KingApp.__ui.view") == "grammar"
          and page.locator(".gm-row").count() == 47 and page.locator(".gm-tab").count() == 3
          and page.locator("#gmFocusBanner").count() == 0)
    overflow(page, "[iPhone] 서술형 문법 홈")

    # ===== ④ 주간 리그 & 캐릭터 성장 보드 =====
    page.evaluate("() => window.KingApp.openMalhae34()")
    page.wait_for_timeout(280)
    page.click("#mhTab-league")
    page.wait_for_timeout(280)
    check("[iPhone] 주간 리그 보드 — 브론즈 · 37 XP · 주간 목표 300(12%) · 티어 5단계",
          page.locator("#mhLeague").count() == 1 and page.inner_text("#mhLeagueTier") == "브론즈"
          and page.inner_text("#mhLeagueXp") == "37 XP"
          and page.inner_text("#mhLeagueGoal") == "37 / 300 XP (12%)"
          and page.locator(".mh-tier").count() == 5 and page.locator(".mh-tier.is-on").count() == 1
          and page.locator(".mh-day-bar").count() == 7 and "실버까지" in page.inner_text(".mh-progress-head"),
          page.inner_text("#mhLeagueGoal"))
    check("[iPhone] 가상 리그 — 6행(가상 5+나) · 정직 안내",
          page.locator(".mh-pace-row").count() == 6 and page.locator("#mhPaceMe").count() == 1
          and "실제 다른 사용자" in page.inner_text("#mhPaceNote") and "가상" in page.inner_text("#mhPaceNote")
          and "가상" in page.inner_text("#mhPaceRank") and "상위" in page.inner_text("#mhPaceRank")
          and page.locator(".mh-pace-row", has_text="(가상)").count() == 5
          and "가상 리그 6명 중" in page.inner_text("#mhPaceRank"), page.inner_text("#mhPaceRank"))
    ch = page.evaluate("() => window.KingMalhae34.debug().character")
    check("[iPhone] 캐릭터 성장 보드 — 알 → 병아리 진행 · 5단계 · 누적 XP 37",
          page.inner_text("#mhCharName") == ch["name"] and page.inner_text("#mhCharEmoji") == ch["emoji"]
          and page.locator(".mh-char-stage").count() == 5 and page.locator(".mh-char-stage.is-on").count() == 1
          and ("누적 학습 XP 37" in page.inner_text("#mhCharTotalXp"))
          and "연속 학습" in page.inner_text("#mhCharStreak")
          and ("width:%d%%" % ch["pct"]) in page.get_attribute("#mhCharFill", "style")
          and "XP 남음" in page.inner_text("#mhCharNext"), ch)
    overflow(page, "[iPhone] 주간 리그·캐릭터")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "02-weekly-league-character.png"), 4600)

    # ===== 마이티쳐 심화 — 힌트·학습 습관 =====
    page.evaluate("() => window.KingApp.openGrammar()")
    page.wait_for_timeout(260)
    page.click("#gmItem-g-f6")
    page.wait_for_timeout(240)
    if shots:
        page.wait_for_timeout(20000)  # 대표 스크린샷용: 실제로 20초 동안 문항을 풀어 풀이 시간이 기록되게 함
    check("[iPhone] 서술형 문법 문항 — 힌트 버튼(숨김) · 문법 태그 칩",
          page.evaluate("() => window.KingApp.__ui.view") == "grammarItem"
          and page.locator("#gmHintBtn").count() == 1 and page.locator("#gmHint").count() == 0
          and page.locator(".gm-tag").count() >= 2 and page.locator(".gm-tag", has_text="부정").count() == 1)
    page.click("#gmHintBtn")
    page.wait_for_timeout(200)
    check("[iPhone] 힌트 사용 기록 — 1회 · 힌트 표시",
          page.locator("#gmHint").count() == 1 and "didn't" in page.inner_text("#gmHint")
          and page.evaluate("() => window.KingStore.grammar.habit().hints") == 1
          and page.evaluate("() => window.KingStore.grammar.habit().daily[window.KingCore.dateKey()].hints") == 1)
    for w in ["I", "didn't", "watched", "the", "movie", "yesterday"]:
        tap_chip(page, "gm-chip", w)
    page.click("#gmCheck")
    page.wait_for_timeout(220)
    check("[iPhone] 오답 시도 기록 — 시도 1 · 정답 0",
          page.evaluate("() => window.KingStore.grammar.habitReport().today.attempts") == 1
          and page.evaluate("() => window.KingStore.grammar.habitReport().today.correct") == 0)
    page.evaluate("""() => { const n=[...document.querySelectorAll('.gm-slot.is-wrong')].find(x=>x.textContent.trim()==='watched'); if(n) n.click(); }""")
    page.wait_for_timeout(140)
    tap_chip(page, "gm-chip", "watch")
    page.wait_for_timeout(120)
    page.click("#gmCheck")
    page.wait_for_timeout(220)
    check("[iPhone] 정답 기록 — 시도 2/정답 1 · 풀이 시간 기록",
          page.evaluate("() => window.KingStore.grammar.habitReport().today.attempts") == 2
          and page.evaluate("() => window.KingStore.grammar.habitReport().today.correct") == 1
          and page.evaluate("() => window.KingStore.grammar.habitReport().today.ms") > 0
          and page.evaluate("() => window.KingStore.grammar.habitReport().totals.solveCount") == 1)
    if shots:
        page.wait_for_timeout(14000)  # 대표 스크린샷용: 문항 사이 14초 휴식 간격이 기록되게 함
    page.click("#gmNext")
    page.wait_for_timeout(260)
    check("[iPhone] 다음 문장 g-f7 · 문항 간 휴식 간격 기록",
          page.evaluate("() => window.KingApp.__ui.grammar.itemId") == "g-f7"
          and page.evaluate("() => window.KingStore.grammar.habit().gapCount") == 1)
    page.click("#gmBack")
    page.wait_for_timeout(200)
    page.click("#gmTab-habit")
    page.wait_for_timeout(280)
    check("[iPhone] 학습 습관 데이터 코칭 리포트 — 오늘 시간·정답률·힌트·세트",
          page.evaluate("() => window.KingApp.__ui.view") == "grammarHabit"
          and page.locator("#gmHabitToday").count() == 1
          and page.inner_text("#gmHabitHints") == "1회" and page.inner_text("#gmHabitAcc") == "50%"
          and page.inner_text("#gmHabitAttempts") == "2 / 1" and page.inner_text("#gmHabitSet") == "1 / 5 문항"
          and page.inner_text("#gmHabitSetState") == "세트 진행 중", page.inner_text("#gmHabitAcc"))
    check("[iPhone] 권장 목표 대비 배지 6종 — 기준 가이드 라벨",
          page.locator(".gm-habit-badge").count() == 6
          and all(page.locator("#gmHabitBadge-" + b).count() == 1 and page.locator("#gmCoach-" + b).count() == 1
                  for b in ["accuracy", "minutes", "hints", "pace", "gap", "set"])
          and "권장 목표 80% 이상" in page.inner_text("#gmHabitBadge-accuracy")
          and "권장 목표 10분" in page.inner_text("#gmHabitBadge-minutes")
          and "문항당 0.5회 이하" in page.inner_text("#gmHabitBadge-hints")
          and "오늘 5문항 완주" in page.inner_text("#gmHabitBadge-set")
          and "권장 목표 10~120초" in page.inner_text("#gmHabitBadge-gap"))
    check("[iPhone] 정직 표기 — 권장 학습 목표와만 비교 · 누적 데이터 5행",
          "권장 학습 목표" in page.inner_text("#gmHabitHonest") and "다른 사람" in page.inner_text("#gmHabitHonest")
          and page.locator(".gm-habit-total-row").count() == 5
          and "평균 풀이 시간" in page.inner_text("#gmHabitTotals")
          and "문항 간 평균 간격" in page.inner_text("#gmHabitTotals")
          and "80%보다 30%p" in page.inner_text("#gmCoach-accuracy"), page.inner_text("#gmCoach-accuracy"))
    overflow(page, "[iPhone] 학습 습관 코칭")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "04-myteacher-habit-coaching.png"), 4600)

    # ===== 마이티쳐 심화 — MRI급 서술형 레벨 진단 =====
    page.click("#gmTab-mri")
    page.wait_for_timeout(280)
    check("[iPhone] MRI급 서술형 진단 — 8영역 칩 · 대표 10문항 안내",
          page.evaluate("() => window.KingApp.__ui.view") == "grammarMri"
          and page.locator("#gmMriIntro").count() == 1 and page.locator(".gm-mri-dom-chip").count() == 8
          and "be동사" in page.locator(".gm-mri-dom-chip").first.inner_text()
          and page.locator("#gmMriStart").count() == 1 and page.locator("#gmTab-mri.is-active").count() == 1)
    overflow(page, "[iPhone] MRI 진단 안내")
    page.click("#gmMriStart")
    page.wait_for_timeout(240)
    check("[iPhone] MRI 진단 1/10 — be동사 영역",
          page.locator("#gmMriKo").count() == 1 and "진단 1 / 10" in page.inner_text("#gmMriCount")
          and "be동사" in page.inner_text("#gmMriCount") and page.locator(".gm-chip").count() >= 5)
    overflow(page, "[iPhone] MRI 진단 문제")
    mri_bad = 0
    for mi in range(10):
        m = page.evaluate("() => { const m = window.KingApp.__ui.gmMri; const e = m.set[m.idx]; return {id: e.id, answer: e.item.answer, model: e.item.model, chips: m.chips.map(c => ({text: c.text, ok: c.ok}))}; }")
        if mi == 0:
            trap0 = next(c for c in m["chips"] if not c["ok"])
            tap_chip(page, "gm-chip", trap0["text"])
            for w in m["answer"][:-1]:
                tap_chip(page, "gm-chip", w)
            page.click("#gmMriCheck")
            page.wait_for_timeout(220)
            check("[iPhone] MRI 오답 — 정답 vs 대표 오답 비교 · 1:1 이유",
                  page.evaluate("() => window.KingApp.__ui.gmMri.result.ok") is False
                  and page.locator("#gmMriFb").count() == 1 and "내 답" in page.inner_text("#gmMriMine")
                  and "정답" in page.inner_text("#gmMriModel") and m["model"] in page.inner_text("#gmMriModel")
                  and trap0["text"] in page.inner_text("#gmMriFb") and page.locator(".gm-reason").count() >= 1
                  and page.locator(".gm-slot.is-wrong").count() >= 1, page.inner_text("#gmMriMine"))
            overflow(page, "[iPhone] MRI 오답 피드백")
            page.click("#gmMriNext")
            page.wait_for_timeout(120)
        else:
            for w in m["answer"]:
                tap_chip(page, "gm-chip", w)
            page.click("#gmMriCheck")
            page.wait_for_timeout(120)
            if not page.evaluate("() => window.KingApp.__ui.gmMri.result && window.KingApp.__ui.gmMri.result.ok"):
                mri_bad += 1
            page.click("#gmMriNext")
            page.wait_for_timeout(120)
    check("[iPhone] MRI 진단 결과 — 9/10 · 90점 · Lv.4 중급 완성",
          mri_bad == 0 and page.locator("#gmMriResult").count() == 1
          and page.inner_text("#gmMriScore") == "9 / 10 · 90점"
          and page.inner_text("#gmMriLevel") == "Lv.4 중급 완성"
          and page.locator(".gm-mri-domain").count() == 8
          and page.inner_text("#gmMriWeak") == "취약 영역: be동사"
          and page.locator(".gm-mri-compare-row").count() == 1
          and page.locator(".gm-mri-domain.is-weak").count() == 1
          and "남은 함정 하나" in page.inner_text("#gmMriLevelDesc"), page.inner_text("#gmMriScore"))
    ml = page.evaluate("() => window.KingStore.grammar.mriLast()")
    check("[iPhone] MRI 결과 저장 — 점수·레벨·영역 정답률·취약",
          ml and ml["correct"] == 9 and ml["total"] == 10 and ml["score"] == 90 and ml["level"] == 4
          and ml["weak"] == ["be"] and ml["domains"]["be"]["accuracy"] == 0 and ml["domains"]["verb"]["accuracy"] == 100
          and page.evaluate("() => window.KingStore.grammar.mriHistory().length") == 1, ml and ml.get("domains"))
    overflow(page, "[iPhone] MRI 진단 결과")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "03-myteacher-mri-diagnosis.png"), 4600)
    page.click("#gmMriTrain")
    page.wait_for_timeout(300)
    check("[iPhone] 취약 영역 집중 훈련 — be동사 5문장만 · 배너 · 전체 보기 해제",
          page.evaluate("() => window.KingApp.__ui.view") == "grammar"
          and page.evaluate("() => (window.KingApp.__ui.grammarFocus || []).join(',')") == "be"
          and page.locator("#gmFocusBanner").count() == 1 and "be동사" in page.inner_text("#gmFocusBanner")
          and page.locator(".gm-row").count() == 5 and page.locator("#gmItem-g-f3").count() == 0)
    overflow(page, "[iPhone] 집중 훈련 목록")
    page.click("#gmFocusClear")
    page.wait_for_timeout(240)
    check("[iPhone] 집중 훈련 해제 — 47문장 전체",
          page.locator("#gmFocusBanner").count() == 0 and page.locator(".gm-row").count() == 47)

    # ===== 해시 진입 =====
    page.goto("about:blank")
    page.goto(base + "#malhae34", wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(480)
    check("[iPhone] 해시 진입 #malhae34 → 말해보카 허브", page.evaluate("() => window.KingApp.__ui.view") == "malhae34"
          and page.locator("#mhHero").count() == 1)
    page.goto("about:blank")
    page.goto(base + "#grammarMri", wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(480)
    check("[iPhone] 해시 진입 #grammarMri → MRI 진단 안내", page.evaluate("() => window.KingApp.__ui.view") == "grammarMri"
          and page.locator("#gmMriIntro").count() == 1)
    page.goto("about:blank")
    page.goto(base + "#grammarHabit", wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(480)
    check("[iPhone] 해시 진입 #grammarHabit → 학습 습관 코칭", page.evaluate("() => window.KingApp.__ui.view") == "grammarHabit"
          and page.locator("#gmHabitToday").count() == 1)

    check("[iPhone] 콘솔 에러 0", not errs, errs[:3])
    check("[iPhone] 페이지 예외 0", not perrs, perrs[:3])
    ctx.close()

    if shots:
        for p in ["01-vocab-cefr-gauge.png", "02-weekly-league-character.png",
                  "03-myteacher-mri-diagnosis.png", "04-myteacher-habit-coaching.png"]:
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
    check("[데스크톱 1440] 오늘 — 말해보카 타일",
          page.locator(".feature-tile", has_text="말해보카 어휘·리그").count() == 1)
    page.locator(".feature-tile", has_text="말해보카 어휘·리그").click()
    page.wait_for_timeout(320)
    check("[데스크톱 1440] 말해보카 허브 — 히어로·탭 4",
          page.locator("#mhHero").count() == 1 and page.locator(".mh-tab").count() == 4
          and page.locator("#mhVocabIntro").count() == 1)
    overflow(page, "[데스크톱 1440] 말해보카 허브")
    page.click("#mhTab-cloze")
    page.wait_for_timeout(280)
    check("[데스크톱 1440] 빈칸 퀴즈 — 보기 4 · CEFR 표시",
          page.locator("#mhCloze").count() == 1 and page.locator(".mh-opt").count() == 4
          and "Lv.8 · A2" in page.inner_text("#mhClozeLevel"))
    overflow(page, "[데스크톱 1440] 빈칸 퀴즈")
    page.click("#mhTab-word")
    page.wait_for_timeout(240)
    check("[데스크톱 1440] 카드 배열 문법 허브", page.locator("#mhWordHub").count() == 1)
    overflow(page, "[데스크톱 1440] 카드 배열 허브")
    page.click("#mhTab-league")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 주간 리그 & 캐릭터 — 티어 5 · 일별 7 · 페이스 6",
          page.locator(".mh-tier").count() == 5 and page.locator(".mh-day-bar").count() == 7
          and page.locator(".mh-pace-row").count() == 6 and page.locator(".mh-char-stage").count() == 5)
    overflow(page, "[데스크톱 1440] 주간 리그 & 캐릭터")
    page.evaluate("() => window.KingApp.openGrammar()")
    page.wait_for_timeout(300)
    check("[데스크톱 1440] 서술형 문법 — 47문장 · 탭 3",
          page.locator(".gm-row").count() == 47 and page.locator(".gm-tab").count() == 3)
    overflow(page, "[데스크톱 1440] 서술형 문법 홈")
    page.click("#gmTab-mri")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] MRI 진단 안내 — 8영역", page.locator("#gmMriIntro").count() == 1
          and page.locator(".gm-mri-dom-chip").count() == 8)
    overflow(page, "[데스크톱 1440] MRI 진단 안내")
    page.click("#gmTab-habit")
    page.wait_for_timeout(260)
    check("[데스크톱 1440] 학습 습관 코칭 — 배지 6 · 누적 5행",
          page.locator("#gmHabitToday").count() == 1 and page.locator(".gm-habit-badge").count() == 6
          and page.locator(".gm-habit-total-row").count() == 5)
    overflow(page, "[데스크톱 1440] 학습 습관 코칭")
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
