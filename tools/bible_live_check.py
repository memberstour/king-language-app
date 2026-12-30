#!/usr/bin/env python3
"""킹성경(한·영·중 3개 국어 성경 앱) 로컬/라이브 점검

  · HTTP 200 (bible/, sw.js, manifest.json, data index·사전·병음·책별 본문)
  · 콘솔 에러 0 · 페이지 예외 0 · 390px 가로 넘침 0 · 데스크톱 1440 넘침 0
  · 오늘의 말씀 · 3개 국어 병렬 읽기(창세기 1:1 · 요한복음 3:16 · 시편 23:1) · 언어 토글 · 글씨 크기
  · 단어 탭 사전(영어 원형·뜻·숙어 / 중국어 병음·뜻·성구 / 사전에 없는 단어 → 발음·메모·네이버 링크) · 병음 표시
  · 음성으로 듣기: 언어 순서·절 반복·따라 말하기 간격·속도·다음 장 자동 이어듣기·수면(장 끝까지)·일시정지/재개·이전/다음 절·
    현재 절 하이라이트 + 자동 스크롤 · 미니 플레이어 바
  · 빈칸 암송(정답·오답 재도전·정답 보기) · 검색(66권 전체) · 북마크·메모·출석/XP
  · 내 단어장(저장·복습·뜻 가리기·A4 단어장 인쇄) · A4 3개 국어 학습지 1쪽 PDF

사용:
  python3 tools/bible_live_check.py                 # 로컬
  python3 tools/bible_live_check.py --live          # 라이브
  python3 tools/bible_live_check.py --live --shots  # downloads/king-bible/ 스크린샷·PDF 저장
"""
import functools
import http.server
import json
import os
import re
import socketserver
import sys
import threading
import urllib.request

_LIBS = "/workspace/.libs"
if os.path.isdir(_LIBS):
    os.environ["LD_LIBRARY_PATH"] = _LIBS + (":" + os.environ["LD_LIBRARY_PATH"] if os.environ.get("LD_LIBRARY_PATH") else "")

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE_ROOT = "https://memberstour.github.io/king-language-app/"
LOCAL_PORT = int(os.environ.get("BIBLE_CHECK_PORT", "8821"))
SHOT_DIR = os.environ.get("BIBLE_SHOT_OUT", "/workspace/downloads/king-bible")
IPHONE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
             "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")

SPEECH_STUB = """
(() => {
  window.__spoken = [];
  window.__cancelCount = 0;
  window.__speakDelay = 25;
  let timer = null;
  const stub = {
    speak(u) {
      window.__spoken.push({ text: String((u && u.text) || ''), lang: String((u && u.lang) || ''), rate: u && u.rate });
      clearTimeout(timer);
      timer = setTimeout(() => { try { u.onend && u.onend(); } catch (e) {} }, window.__speakDelay);
    },
    cancel() { window.__cancelCount++; clearTimeout(timer); },
    pause() {}, resume() {}, getVoices() { return []; }
  };
  try { Object.defineProperty(window, 'speechSynthesis', { value: stub, configurable: true }); } catch (e) {}
  try { window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ''; this.rate = 1; }; } catch (e) {}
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
    results.append((name, bool(ok), str(extra)))
    print(("[PASS] " if ok else "[FAIL] ") + name + ("  (" + str(extra) + ")" if extra != "" else ""))


def http_get(url, timeout=40):
    try:
        req = urllib.request.Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "kingbible-check"})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read()
    except Exception as e:  # noqa: BLE001
        return 0, str(e).encode("utf-8")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_local():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", LOCAL_PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def no_overflow(page, label):
    info = page.evaluate(OVERFLOW_JS)
    check(label + ": 가로 넘침 0", not info["bad"], "%d/%d %s" % (info["scrollWidth"], info["vw"], info["bad"]))
    return info


def pdf_pages(path):
    try:
        from pypdf import PdfReader
        return len(PdfReader(path).pages)
    except Exception:  # noqa: BLE001
        with open(path, "rb") as f:
            data = f.read()
        return len(re.findall(rb"/Type\s*/Page[^s]", data))


def shot(page, name):
    if not SHOTS:
        return
    os.makedirs(SHOT_DIR, exist_ok=True)
    page.screenshot(path=os.path.join(SHOT_DIR, name))


SHOTS = False


def main():
    global SHOTS
    live = "--live" in sys.argv
    SHOTS = "--shots" in sys.argv
    base = LIVE_ROOT if live else ("http://127.0.0.1:%d/" % LOCAL_PORT)
    httpd = None if live else start_local()
    B = base + "bible/"

    # ---------- 1) HTTP · 정적 파일 ----------
    print("\n== HTTP · 정적 파일 ==")
    st, body = http_get(B)
    check("GET /bible/ 200", st == 200, st)
    for path in ["bible/sw.js", "bible/manifest.json", "bible/css/styles.css", "bible/js/app.js", "bible/js/featured.js",
                 "bible/data/index.json", "bible/data/dict-en.json", "bible/data/dict-zh.json", "bible/data/pinyin.json",
                 "bible/data/ko/01.json", "bible/data/en/43.json", "bible/data/zh/19.json", "bible/icon-192.png", "bible/icon-180.png",
                 "bible/icon-512.png"]:
        s2, _ = http_get(base + path)
        check("GET %s 200" % path, s2 == 200, s2)
    st, swb = http_get(B + "sw.js")
    sw_txt = swb.decode("utf-8", "replace")
    check("서비스 워커 캐시 kingbible-v1", "kingbible-v1" in sw_txt)
    check("sw precache에 사전·병음·본문 index 포함",
          all(x in sw_txt for x in ["data/dict-en.json", "data/dict-zh.json", "data/pinyin.json", "data/index.json", "js/app.js"]))
    st, manb = http_get(B + "manifest.json")
    man = json.loads(manb.decode("utf-8"))
    check("manifest 이름·아이콘·바로가기", man.get("short_name") == "킹성경" and len(man.get("icons", [])) == 3 and len(man.get("shortcuts", [])) == 4,
          "%s / icons %d" % (man.get("name"), len(man.get("icons", []))))
    st, root_sw = http_get(base + "sw.js")
    root_sw_txt = root_sw.decode("utf-8", "replace")
    check("루트 sw.js 유지(kinglingo-v36) + /bible/ 제외", "kinglingo-v36" in root_sw_txt and "/bible/" in root_sw_txt)
    for path in ["beginner/", "hanja/", "academy/", "math/"]:
        s2, _ = http_get(base + path)
        check("기존 앱 %s 200 (무손상)" % path, s2 == 200, s2)
    st, idxb = http_get(B + "data/index.json")
    idx = json.loads(idxb.decode("utf-8"))
    check("데이터 66권 · 1,189장", len(idx["books"]) == 66 and idx["stats"]["chapters"] == 1189)
    check("절 수 ko 31,103 · en 31,098 · zh 31,103",
          idx["stats"]["verses"] == {"ko": 31103, "en": 31098, "zh": 31103}, idx["stats"]["verses"])
    st, den = http_get(B + "data/dict-en.json")
    st, dzh = http_get(B + "data/dict-zh.json")
    st, pyb = http_get(B + "data/pinyin.json")
    den = json.loads(den.decode("utf-8"))
    dzh = json.loads(dzh.decode("utf-8"))
    pyj = json.loads(pyb.decode("utf-8"))
    check("영어 사전 규모(표제어 500+ · 숙어 50+)", den["meta"]["words"] >= 500 and den["meta"]["phrases"] >= 50,
          "words %d forms %d phrases %d cov %.1f%%" % (den["meta"]["words"], den["meta"]["forms"], den["meta"]["phrases"], den["meta"]["coverage"]["pct"]))
    check("중국어 사전 규모(단어 300+ · 성구 30+ · 병음 3,000자+)",
          dzh["meta"]["words"] >= 300 and dzh["meta"]["phrases"] >= 30 and dzh["meta"]["pinyinChars"] >= 3000,
          "words %d phrases %d pinyin %d cov %.1f%%" % (dzh["meta"]["words"], dzh["meta"]["phrases"], dzh["meta"]["pinyinChars"], dzh["meta"]["coverage"]["pct"]))

    # 대표 구절 데이터 일치 (3개 국어)
    def book_json(lang, n):
        s, b = http_get(B + "data/%s/%02d.json" % (lang, n))
        return json.loads(b.decode("utf-8"))
    ko43 = book_json("ko", 43); en43 = book_json("en", 43); zh43 = book_json("zh", 43)
    check("요한복음 3:16 세 국어 데이터", "하나님이 세상을 이처럼 사랑하사" in ko43["ch"][2][15]
          and "For God so loved the world" in en43["ch"][2][15] and "神爱世人" in zh43["ch"][2][15])
    ko1 = book_json("ko", 1); en1 = book_json("en", 1); zh1 = book_json("zh", 1)
    check("창세기 1:1 세 국어 데이터", ko1["ch"][0][0].startswith("태초에 하나님이") and en1["ch"][0][0].startswith("In the beginning")
          and zh1["ch"][0][0].startswith("起初"))
    ko19 = book_json("ko", 19); en19 = book_json("en", 19); zh19 = book_json("zh", 19)
    check("시편 23:1 세 국어 데이터", "여호와는 나의 목자" in ko19["ch"][22][0] and "shepherd" in en19["ch"][22][0] and "耶和华是我的牧者" in zh19["ch"][22][0])
    # 절 번호 차이 처리 (없는 절은 null)
    check("WEB 없는 절 null 처리 (누가복음 17:36)", en43 and book_json("en", 42)["ch"][16][35] is None)

    with sync_playwright() as p:
        browser = p.chromium.launch()

        # ---------- 2) 모바일 390×844 ----------
        print("\n== 모바일 390×844 ==")
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
        ctx.add_init_script(SPEECH_STUB)
        page = ctx.new_page()
        console, perrors = [], []
        page.on("console", lambda m: console.append("%s @ %s" % (m.text, m.location.get("url"))) if m.type == "error" else None)
        page.on("pageerror", lambda e: perrors.append(str(e)))
        page.goto(B, wait_until="load")
        page.wait_for_function("window.KingBible && document.querySelector('#todayCard')", timeout=30000)
        page.evaluate("() => { try { localStorage.removeItem('kingbible.v1'); } catch(e){} }")
        page.reload(wait_until="load")
        page.wait_for_function("window.KingBible && document.querySelector('#todayCard')", timeout=30000)
        page.wait_for_timeout(300)

        # 오늘 화면
        card = page.inner_text("#todayCard")
        check("오늘 화면: 오늘의 3개 국어 말씀 카드", "오늘의 3개 국어 말씀" in page.inner_text("#main") and len(page.locator("#todayCard .t-ko").inner_text()) > 5
              and len(page.locator("#todayCard .t-en").inner_text()) > 10 and len(page.locator("#todayCard .t-zh").inner_text()) > 5)
        check("오늘 화면: 추천 명구절 44개 · 주제 칩", page.locator("#featList .feat").count() == 44 and page.locator("#tagChips .chip").count() >= 8,
              "feat %d chips %d" % (page.locator("#featList .feat").count(), page.locator("#tagChips .chip").count()))
        check("오늘 화면: 출석·XP 통계 카드", page.locator(".stats-row .stat-card").count() == 3)
        no_overflow(page, "오늘 화면")
        shot(page, "01-today.png")

        # 오늘의 말씀 듣기 (3개 국어 순서) — 따라 말하기 간격을 0초로 두고 순서만 봅니다
        page.evaluate("() => { KingBible.state.prefs.gap = 0; window.__spoken.length = 0; }")
        page.locator('#todayCard [data-act="todayPlay"]').click()
        page.wait_for_function("() => window.__spoken.length >= 3", timeout=8000)
        spoken = page.evaluate("() => window.__spoken.slice(0, 3)")
        langs = [s["lang"] for s in spoken]
        check("오늘의 말씀 듣기: ko→en→zh 순서 TTS", langs == ["ko-KR", "en-US", "zh-CN"], langs)
        check("듣기 속도 기본 0.85x", spoken and abs(spoken[0]["rate"] - 0.85) < 1e-6, spoken[0]["rate"] if spoken else None)
        page.click("#pbStop")
        page.wait_for_timeout(100)
        check("정지 후 미니 플레이어 숨김", not page.is_visible("#playerBar"))

        # ---------- 읽기 ----------
        page.goto(B + "#read/43/3/16", wait_until="load")
        page.wait_for_selector("#v-16", timeout=20000)
        page.wait_for_timeout(250)
        row_ko = page.locator('#v-16 .v-row[data-lang="ko"] .v-text').inner_text()
        row_en = page.locator('#v-16 .v-row[data-lang="en"] .v-text').inner_text()
        row_zh = page.locator('#v-16 .v-row[data-lang="zh"] .v-text').inner_text()
        check("요한복음 3:16 3개 국어 병렬 렌더링",
              "하나님이 세상을 이처럼 사랑하사" in row_ko and "For God so loved the world" in row_en and "神爱世人" in row_zh)
        check("장 제목 3개 국어", "요한복음 3장" in page.inner_text(".chap-title") and "John 3" in page.inner_text(".chap-title")
              and "约翰福音 3" in page.inner_text(".chap-title"))
        check("본문 기본 글씨 17px", page.evaluate("() => getComputedStyle(document.querySelector('#v-16 .v-text')).fontSize") == "17px")
        no_overflow(page, "읽기(요한복음 3장)")
        # 다른 대표 구절
        page.goto(B + "#read/1/1/1", wait_until="load")
        page.wait_for_selector("#v-1", timeout=20000)
        t1 = page.inner_text("#v-1")
        check("창세기 1:1 병렬 렌더링", "태초에 하나님이 천지를 창조하시니라" in t1 and "In the beginning, God created" in t1 and "起初，神创造天地" in t1)
        page.goto(B + "#read/19/23/1", wait_until="load")
        page.wait_for_selector("#v-1", timeout=20000)
        t2 = page.inner_text("#v-1")
        check("시편 23:1 병렬 렌더링", "여호와는 나의 목자시니" in t2 and "The LORD is my shepherd" in t2 and "耶和华是我的牧者" in t2)
        no_overflow(page, "읽기(시편 23장)")
        shot(page, "02-read.png")

        # 언어 토글
        page.goto(B + "#read/43/3/16", wait_until="load")
        page.wait_for_selector("#v-16", timeout=20000)
        page.click('[data-act="langToggle"][data-lang="en"]')
        page.wait_for_timeout(250)
        check("영어 OFF 토글 → 영어 행 숨김", page.locator('#v-16 .v-row[data-lang="en"]').count() == 0
              and page.locator('#v-16 .v-row[data-lang="ko"]').count() == 1 and page.locator('#v-16 .v-row[data-lang="zh"]').count() == 1)
        page.click('[data-act="langToggle"][data-lang="zh"]')
        page.wait_for_timeout(200)
        page.click('[data-act="langToggle"][data-lang="ko"]')
        page.wait_for_timeout(150)
        check("마지막 언어는 끌 수 없음(최소 1개 유지)", page.locator('#v-16 .v-row[data-lang="ko"]').count() == 1)
        page.click('[data-act="langToggle"][data-lang="en"]')
        page.click('[data-act="langToggle"][data-lang="zh"]')
        page.wait_for_timeout(250)
        check("다시 3개 국어 ON", page.locator('#v-16 .v-row').count() == 3)

        # 글씨 크기
        page.click('[data-act="fontUp"]')
        page.click('[data-act="fontUp"]')
        page.wait_for_timeout(150)
        fs = page.evaluate("() => getComputedStyle(document.querySelector('#v-16 .v-text')).fontSize")
        check("글씨 크기 A+ 두 번 → 19px", fs == "19px", fs)
        page.evaluate("() => { localStorage.setItem('kingbible.v1', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('kingbible.v1')), {prefs: Object.assign(JSON.parse(localStorage.getItem('kingbible.v1')).prefs, {font:17})}))); }")

        # ---------- 단어 탭 사전: 영어 ----------
        page.reload(wait_until="load")
        page.wait_for_selector("#v-16", timeout=20000)
        page.locator('#v-16 .v-row[data-lang="en"] .w-tok', has_text="loved").first.click()
        page.wait_for_selector("#sheetRoot:not([hidden])")
        sheet = page.inner_text("#sheetRoot")
        check("영어 단어 탭: 원형 love · 뜻 · 숙어 표시", "원형 love" in sheet and "사랑" in sheet and "love your neighbor" in sheet and "네 이웃을 사랑하라" in sheet)
        check("영어 단어 시트: 네이버 사전 링크", page.locator('#sheetRoot a[href*="en.dict.naver.com"]').count() == 1)
        page.evaluate("() => { window.__spoken.length = 0; }")
        page.click('#sheetRoot [data-wsact="speak"]')
        page.wait_for_timeout(120)
        sp = page.evaluate("() => window.__spoken.slice(-1)[0]")
        check("영어 단어 발음 듣기 en-US TTS", sp and sp["lang"] == "en-US" and sp["text"] == "loved", sp)
        page.click('#sheetRoot [data-wsact="save"]')
        page.wait_for_timeout(200)
        check("내 단어장 저장", page.evaluate("() => KingBible.state.vocab.length") == 1
              and "저장됨" in page.inner_text("#sheetRoot"))
        shot(page, "03-word-en.png")
        page.click('#sheetRoot .ws-x')
        page.wait_for_timeout(150)
        check("단어 시트 닫기", page.is_hidden("#sheetRoot"))
        no_overflow(page, "영어 단어 시트")

        # ---------- 단어 탭 사전: 중국어 ----------
        page.locator('#v-16 .v-row[data-lang="zh"] .w-tok', has_text="神").first.click()
        page.wait_for_selector("#sheetRoot:not([hidden])")
        sheetz = page.inner_text("#sheetRoot")
        check("중국어 글자 탭: 병음 shén · 뜻 · 성구 표시", "shén" in sheetz and "하나님" in sheetz and "神的国" in sheetz and "하나님의 나라" in sheetz)
        check("중국어 시트: 네이버 중국어사전 링크", page.locator('#sheetRoot a[href*="zh.dict.naver.com"]').count() == 1)
        page.evaluate("() => { window.__spoken.length = 0; }")
        page.click('#sheetRoot [data-wsact="speak"]')
        page.wait_for_timeout(120)
        spz = page.evaluate("() => window.__spoken.slice(-1)[0]")
        check("중국어 발음 듣기 zh-CN TTS", spz and spz["lang"] == "zh-CN", spz)
        page.click('#sheetRoot [data-wsact="save"]')
        page.wait_for_timeout(200)
        check("중국어 단어 내 단어장 저장", page.evaluate("() => KingBible.state.vocab.length") == 2)
        shot(page, "04-word-zh.png")
        page.click('#sheetRoot .ws-x')

        # 중국어 병음 표시 토글
        page.click('[data-act="pinyinToggle"]')
        page.wait_for_timeout(400)
        py_count = page.locator('#v-16 .v-row[data-lang="zh"] .py-top').count()
        check("중국어 병음 표시 ON → 병음 토큰 표시", py_count >= 10 and page.locator('#v-16 .py-top', has_text="shén").count() >= 1, "py %d" % py_count)
        no_overflow(page, "병음 표시 ON")
        page.click('[data-act="pinyinToggle"]')
        page.wait_for_timeout(300)
        check("중국어 병음 표시 OFF", page.locator('#v-16 .py-top').count() == 0)

        # 사전에 없는 중국어 글자 → 발음·메모·네이버 링크
        page.goto(B + "#read/19/23/1", wait_until="load")
        page.wait_for_selector("#v-1", timeout=20000)
        page.wait_for_timeout(200)
        unk = page.locator('#v-1 .w-tok.zh[data-dict="0"]').first
        unk.click()
        page.wait_for_selector("#sheetRoot:not([hidden])")
        su = page.inner_text("#sheetRoot")
        check("사전에 없는 중국어 글자: 병음 + 안내 + 메모 + 네이버 링크",
              ("내장 사전에 없는" in su) and page.locator("#wsMemo").count() == 1 and page.locator('#sheetRoot a[href*="zh.dict.naver.com"]').count() == 1)
        page.fill("#wsMemo", "시편 표현 메모")
        page.click('#sheetRoot [data-wsact="saveMemo"]')
        page.wait_for_timeout(200)
        check("사전에 없는 글자: 메모와 함께 단어장 저장", page.evaluate("() => KingBible.state.vocab.length") == 3
              and page.evaluate("() => KingBible.state.vocab[0].ko") == "시편 표현 메모")

        # 사전에 없는 영어 단어 (창세기 20:2 Abimelech)
        page.goto(B + "#read/1/20/2", wait_until="load")
        page.wait_for_selector("#v-2", timeout=20000)
        page.wait_for_timeout(200)
        ab = page.locator('#v-2 .v-row[data-lang="en"] .w-tok', has_text=re.compile("Abimelech", re.I)).first
        ab.click()
        page.wait_for_selector("#sheetRoot:not([hidden])")
        sa = page.inner_text("#sheetRoot")
        check("사전에 없는 영어 단어: 안내 + 발음 + 메모 + 네이버 링크",
              ("내장 사전에 없는 단어" in sa) and page.locator("#wsMemo").count() == 1 and page.locator('#sheetRoot a[href*="en.dict.naver.com"]').count() == 1)
        page.fill("#wsMemo", "아비멜렉 (그랄 왕)")
        page.click('#sheetRoot [data-wsact="saveMemo"]')
        page.wait_for_timeout(200)
        check("사전에 없는 영어 단어: 메모와 함께 단어장 저장", page.evaluate("() => KingBible.state.vocab.length") == 4)

        # 북마크 · 메모
        page.goto(B + "#read/43/3/16", wait_until="load")
        page.wait_for_selector("#v-16", timeout=20000)
        page.locator('#v-16 [data-act="bm"]').click()
        page.wait_for_timeout(150)
        check("북마크 저장", page.evaluate("() => KingBible.state.bookmarks.length") == 1 and "저장됨" in page.locator('#v-16 [data-act="bm"]').inner_text())
        page.locator('#v-16 [data-act="memo"]').click()
        page.wait_for_selector("#modalRoot:not([hidden])")
        page.fill("#memoInput", "3개 국어로 외우는 사랑 구절")
        page.click('#modalRoot [data-act="memoSave"]')
        page.wait_for_timeout(250)
        check("메모 저장 · 표시", page.evaluate("() => KingBible.state.memos['43:3:16'].text") == "3개 국어로 외우는 사랑 구절"
              and "메모 있음" in page.locator('#v-16 [data-act="memo"]').inner_text())

        # 절별 듣기 버튼 (.spk)
        page.evaluate("() => { window.__spoken.length = 0; }")
        page.locator('#v-16 .v-row[data-lang="en"] .spk').click()
        page.wait_for_timeout(150)
        spk = page.evaluate("() => window.__spoken.slice(-1)[0]")
        check("영어 행 🔊 절 듣기 버튼", spk and spk["lang"] == "en-US" and "For God so loved" in spk["text"], (spk or {}).get("lang"))

        # ---------- 듣기 화면 · 연속 재생 ----------
        print("\n== 음성으로 듣기 ==")
        page.goto(B + "#listen", wait_until="load")
        page.wait_for_selector("#lnNow", timeout=20000)
        page.wait_for_timeout(200)
        check("듣기 화면 요소(재생·이전·다음·정지 버튼)", all(page.locator(s).count() == 1 for s in
              ['[data-act="lnPlay"]', '[data-act="lnPrev"]', '[data-act="lnNext"]', '[data-act="lnStop"]', '#lnOrderSel']))
        opts = page.evaluate("() => Array.from(document.querySelectorAll('#lnOrderSel option')).map(o => o.textContent)")
        check("언어 순서 7종", len(opts) == 7 and opts[0] == "한 → 영 → 중" and opts[1] == "영 → 중 → 한" and opts[5] == "영어만" and opts[6] == "중국어만", opts)
        check("절 반복 1/2/3/무한 · 간격 0/2/4초 · 속도 0.6~1.2 · 수면 타이머 4종",
              page.locator('[data-act="lnRepeat"]').count() == 4 and page.locator('[data-act="lnGap"]').count() == 3
              and page.locator('[data-act="lnRate"]').count() == 5 and page.locator('[data-act="lnSleep"]').count() == 4)
        check("듣기 화면 도움말(iOS 화면 꺼짐 안내)", "화면이 꺼지거나 잠금 상태가 되면 음성이 멈출 수" in page.inner_text(".ln-note"))
        no_overflow(page, "듣기 화면")
        shot(page, "05-listen.png")

        # 간격 0 · 반복 1 · 한→영→중 · 다음 장 자동 ON
        page.click('[data-act="lnGap"][data-v="0"]')
        page.wait_for_timeout(200)
        page.locator("#lnGapRow, .ln-field").first.wait_for()
        page.select_option("#lnBook", "43")
        page.wait_for_timeout(120)
        page.select_option("#lnChapter", "3")
        page.wait_for_timeout(120)
        page.select_option("#lnVerse", "16")
        page.evaluate("() => { window.__spoken.length = 0; }")
        page.click('[data-act="lnStart"]')
        page.wait_for_function("() => window.__spoken.length >= 6", timeout=15000)
        seq = page.evaluate("() => window.__spoken.slice(0, 6).map(s => [s.lang, s.text.slice(0, 22)])")
        ok_seq = (seq[0][0] == "ko-KR" and seq[1][0] == "en-US" and seq[2][0] == "zh-CN" and seq[3][0] == "ko-KR")
        check("연속 재생: 16절 한→영→중 후 17절로 이어짐", ok_seq, seq)
        check("미니 플레이어 바 표시 · 절 표시", page.is_visible("#playerBar") and "요한복음" in page.inner_text("#pbText"), page.inner_text("#pbText"))
        page.click("#pbStop")
        page.wait_for_timeout(120)

        # 하이라이트 + 자동 스크롤 (읽기 화면에서 재생)
        page.goto(B + "#read/43/3", wait_until="load")
        page.wait_for_selector("#v-16", timeout=20000)
        page.wait_for_timeout(200)
        page.evaluate("() => { KingBible.state.prefs.gap = 2; }")
        page.locator('#v-16 [data-act="playFrom"]').click()
        page.wait_for_selector("#v-16.is-speaking", timeout=5000)
        check("재생 중인 절 하이라이트(.is-speaking)", page.locator("#v-16.is-speaking").count() == 1
              and page.locator('#v-16 .v-row.is-speaking').count() >= 1)
        page.click("#pbStop")
        page.wait_for_timeout(150)
        check("정지 후 하이라이트 해제", page.locator(".verse.is-speaking").count() == 0)

        # 일시정지 / 재개 · 이전/다음 절
        page.goto(B + "#listen", wait_until="load")
        page.wait_for_selector("#lnNow", timeout=20000)
        page.wait_for_timeout(150)
        page.click('[data-act="lnGap"][data-v="2"]')
        page.wait_for_timeout(200)
        page.select_option("#lnBook", "43"); page.wait_for_timeout(100)
        page.select_option("#lnChapter", "3"); page.wait_for_timeout(100)
        page.select_option("#lnVerse", "16"); page.wait_for_timeout(100)
        page.click('[data-act="lnStart"]')
        page.wait_for_function("() => window.__spoken.length >= 1", timeout=5000)
        page.click("#pbToggle")   # 일시정지
        page.wait_for_timeout(200)
        paused1 = page.evaluate("() => KingBible.player.paused")
        n1 = page.evaluate("() => window.__spoken.length")
        page.wait_for_timeout(900)
        n2 = page.evaluate("() => window.__spoken.length")
        check("일시정지: paused 표시 + 말하기 멈춤", paused1 and n1 == n2 and page.locator("#playerBar.is-paused").count() == 1, "%s %d→%d" % (paused1, n1, n2))
        page.click("#pbToggle")   # 재개
        page.wait_for_function("(n) => window.__spoken.length > n", arg=n2, timeout=8000)
        check("재개: 같은 절부터 이어 읽음", page.evaluate("() => !KingBible.player.paused && KingBible.player.active"))
        page.click("#pbToggle")   # 다시 일시정지 (플레이어 바는 그대로 보임)
        page.wait_for_timeout(150)
        page.evaluate("() => { KingBible.player.b = 43; KingBible.player.c = 3; KingBible.player.v = 16; KingBible.player.li = 0; KingBible.player.rep = 0; }")
        page.click("#pbNext")
        page.wait_for_timeout(120)
        check("다음 절 버튼 → 17절", page.evaluate("() => KingBible.player.v") == 17, page.evaluate("() => KingBible.player.v"))
        page.click("#pbPrev")
        page.wait_for_timeout(120)
        check("이전 절 버튼 → 16절", page.evaluate("() => KingBible.player.v") == 16)
        page.click("#pbStop")
        page.wait_for_timeout(150)
        check("정지 버튼 → 재생 종료·플레이어 바 숨김", page.evaluate("() => !KingBible.player.active") and not page.is_visible("#playerBar"))

        # 절별 반복 2회 (한글만)
        page.goto(B + "#listen", wait_until="load")
        page.wait_for_selector("#lnNow", timeout=20000)
        page.wait_for_timeout(150)
        page.click('[data-act="lnGap"][data-v="0"]'); page.wait_for_timeout(150)
        page.click('[data-act="lnRepeat"][data-v="2"]'); page.wait_for_timeout(150)
        page.select_option("#lnOrderSel", "ko"); page.wait_for_timeout(200)
        page.select_option("#lnBook", "43"); page.wait_for_timeout(100)
        page.select_option("#lnChapter", "3"); page.wait_for_timeout(100)
        page.select_option("#lnVerse", "16"); page.wait_for_timeout(100)
        page.evaluate("() => { window.__spoken.length = 0; }")
        page.click('[data-act="lnStart"]')
        page.wait_for_function("() => window.__spoken.length >= 3", timeout=8000)
        rep = page.evaluate("() => window.__spoken.slice(0, 3).map(s => s.text.slice(0, 14))")
        check("절별 반복 2회: 같은 절을 두 번 읽고 다음 절", rep[0] == rep[1] and rep[2] != rep[0], rep)
        page.click("#pbStop"); page.wait_for_timeout(120)

        # 다음 장 자동 이어듣기 (시편 117장 → 118:1)
        page.click('[data-act="lnRepeat"][data-v="1"]'); page.wait_for_timeout(150)
        page.select_option("#lnOrderSel", "en"); page.wait_for_timeout(250)
        page.select_option("#lnBook", "19"); page.wait_for_timeout(120)
        page.select_option("#lnChapter", "117"); page.wait_for_timeout(120)
        page.select_option("#lnVerse", "1"); page.wait_for_timeout(120)
        page.click('[data-act="lnStart"]')
        page.wait_for_function("() => (document.getElementById('pbText')||{}).textContent.indexOf('118:1') >= 0", timeout=15000)
        check("다음 장 자동 이어듣기: 시편 117장 → 118장 1절", "시편 118:1" in page.inner_text("#pbText"), page.inner_text("#pbText"))
        page.click("#pbStop"); page.wait_for_timeout(120)

        # 수면 타이머: 장 끝까지
        page.click('[data-act="lnSleep"][data-v="-1"]'); page.wait_for_timeout(200)
        check("수면 타이머 '장 끝까지' 설정 표시", page.evaluate("() => KingBible.player.sleepMode") == -1 and "장 끝까지" in page.inner_text("#lnNow"))
        page.select_option("#lnBook", "19"); page.wait_for_timeout(100)
        page.select_option("#lnChapter", "117"); page.wait_for_timeout(100)
        page.select_option("#lnVerse", "1"); page.wait_for_timeout(100)
        page.click('[data-act="lnStart"]')
        page.wait_for_function("() => KingBible.player.active === false", timeout=8000)
        page.wait_for_timeout(150)
        check("'장 끝까지' 타이머: 117장 끝에서 정지 (118장으로 안 넘어감)",
              page.evaluate("() => KingBible.player.c") == 117 and "장 끝까지 듣기를 마쳤어요" in page.inner_text("#toast"))
        # 수면 15분 설정 표시
        page.click('[data-act="lnSleep"][data-v="15"]'); page.wait_for_timeout(200)
        check("수면 타이머 15분 설정 · 남은 시간 표시", page.evaluate("() => KingBible.player.sleepMode") == 15 and "수면" in page.inner_text("#lnNow") and "분 남음" in page.inner_text("#lnNow"))
        page.click('[data-act="lnSleep"][data-v="0"]'); page.wait_for_timeout(150)
        # 다음 장 자동 OFF → 117장 끝에서 정지
        page.click('[data-act="lnAutoNext"]'); page.wait_for_timeout(200)
        check("다음 장 자동 이어듣기 OFF 토글", "OFF" in page.locator('[data-act="lnAutoNext"]').inner_text())
        page.select_option("#lnBook", "19"); page.wait_for_timeout(100)
        page.select_option("#lnChapter", "117"); page.wait_for_timeout(100)
        page.select_option("#lnVerse", "1"); page.wait_for_timeout(100)
        page.click('[data-act="lnStart"]')
        page.wait_for_function("() => KingBible.player.active === false", timeout=8000)
        check("자동 이어듣기 OFF: 117장 끝에서 정지", page.evaluate("() => KingBible.player.c") == 117)
        page.click('[data-act="lnAutoNext"]'); page.wait_for_timeout(150)

        # ---------- 암송 퀴즈 ----------
        print("\n== 빈칸 암송 ==")
        page.goto(B + "#quiz", wait_until="load")
        page.wait_for_selector("#qzStart", timeout=20000)
        page.wait_for_timeout(200)
        no_overflow(page, "암송 설정")
        shot(page, "06-quiz.png")
        page.select_option("#qzVerse", "idx:0")   # 창세기 1:1
        page.click('[data-act="qzLang"][data-lang="en"]')
        page.wait_for_timeout(150)
        page.click("#qzStart")
        page.wait_for_selector("#quizBoard .slot", timeout=5000)
        q = page.evaluate("() => { const q = KingBible.quiz; return { answers: q.answers, bank: q.bank, slotCount: q.slots.length, text: q.text }; }")
        check("퀴즈 생성: 빈칸 2~4개 · 단어 블록(오답 블록 포함)", 2 <= q["slotCount"] <= 4 and len(q["bank"]) >= q["slotCount"] + 2,
              "slots %d bank %d answers %s" % (q["slotCount"], len(q["bank"]), q["answers"]))
        # 틀린 블록으로 한 번 오답
        wrong_bank = next(b for b in q["bank"] if not b["ok"])
        page.click('[data-act="qzPick"][data-id="%s"]' % wrong_bank["id"])
        page.wait_for_timeout(120)
        used = set()
        for j, ans in enumerate(q["answers"]):
            if j == 0:
                continue
            bid = next(b["id"] for b in q["bank"] if b["t"] == ans and b["id"] not in used and b["id"] != wrong_bank["id"])
            used.add(bid)
            page.click('[data-act="qzPick"][data-id="%s"]' % bid)
            page.wait_for_timeout(60)
        page.wait_for_function("() => KingBible.quiz.wrong === 1 && KingBible.quiz.slots[0] === null", timeout=6000)
        page.wait_for_timeout(80)
        check("오답 재도전: 틀린 칸 표시 후 비움", page.evaluate("() => KingBible.quiz.wrong") == 1 and page.evaluate("() => KingBible.quiz.slots[0]") is None
              and page.locator(".qz-msg.is-bad").count() == 1)
        # 다시 정답으로 채우기 — 올바른 칸은 남아 있고 비워진 칸만 정답 블록으로
        j0 = page.evaluate("() => KingBible.quiz.slots.indexOf(null)")
        cur_slots = page.evaluate("() => KingBible.quiz.slots.slice()")
        bid = next(b["id"] for b in q["bank"] if b["t"] == q["answers"][j0] and b["id"] not in cur_slots)
        page.click('[data-act="qzPick"][data-id="%s"]' % bid)
        page.wait_for_function("() => KingBible.quiz.solved === true", timeout=6000)
        page.wait_for_timeout(100)
        check("정답: 해결 표시 + XP 적립 + 정답 본문", page.evaluate("() => KingBible.quiz.solved") and page.locator(".qz-msg.is-ok").count() == 1
              and "In the beginning" in page.inner_text(".qz-full"))
        xp_after_quiz = page.evaluate("() => KingBible.state.xp")
        check("암송 정답 XP · solved 기록", page.evaluate("() => KingBible.state.quiz.solved") == 1 and xp_after_quiz >= 10, xp_after_quiz)
        page.click('[data-act="qzNext"]')
        page.wait_for_timeout(200)
        check("다음 문제로 새 퀴즈", page.evaluate("() => KingBible.quiz && !KingBible.quiz.solved && KingBible.quiz.f.b"))
        # 정답 보기 (2회 오답 후)
        page.evaluate("() => { KingBible.quiz.wrong = 2; KingBible.checkQuiz(); }")
        page.wait_for_timeout(700)
        if page.locator('[data-act="qzReveal"]').count():
            page.click('[data-act="qzReveal"]')
            page.wait_for_timeout(150)
            check("정답 보기 버튼", page.locator(".qz-full").count() == 1)
        else:
            check("정답 보기 버튼", False, "no reveal button")

        # ---------- 검색 ----------
        print("\n== 검색 ==")
        page.goto(B + "#search", wait_until="load")
        page.wait_for_selector("#searchForm", timeout=20000)
        page.wait_for_timeout(200)
        no_overflow(page, "검색 화면")
        page.select_option("#jumpBook", "43"); page.wait_for_timeout(100)
        page.select_option("#jumpChapter", "3"); page.wait_for_timeout(100)
        page.select_option("#jumpVerse", "16"); page.wait_for_timeout(100)
        page.click('[data-act="searchJump"]')
        page.wait_for_selector("#v-16", timeout=10000)
        check("책·장·절 이동 (요한복음 3:16)", "요한복음 3장" in page.inner_text(".chap-title"))
        page.goto(B + "#search", wait_until="load")
        page.wait_for_selector("#searchForm", timeout=20000)
        page.click('[data-act="searchLang"][data-lang="ko"]')
        page.wait_for_timeout(150)
        page.fill("#searchInput", "태초에")
        page.click("#searchForm button[type=submit]")
        page.wait_for_function("() => document.getElementById('searchStatus') && document.getElementById('searchStatus').textContent.indexOf('찾았어요') >= 0", timeout=40000)
        status = page.inner_text("#searchStatus")
        nres = page.locator("#searchResults .res").count()
        check("키워드 검색(한글 66권 전체): '태초에'", nres >= 2 and "66권 전체에서" in status, status + " / " + str(nres))
        page.locator("#searchResults .res").first.click()
        page.wait_for_selector("#v-1, .verse", timeout=10000)
        check("검색 결과 클릭 → 읽기 화면 이동", "#read/" in page.url)
        shot(page, "07-search.png")
        # 영어 검색
        page.goto(B + "#search", wait_until="load")
        page.wait_for_selector("#searchForm", timeout=20000)
        page.click('[data-act="searchLang"][data-lang="en"]')
        page.wait_for_timeout(150)
        page.fill("#searchInput", "good shepherd")
        page.click("#searchForm button[type=submit]")
        page.wait_for_function("() => document.getElementById('searchStatus') && document.getElementById('searchStatus').textContent.indexOf('찾았어요') >= 0", timeout=40000)
        check("키워드 검색(영어): 'good shepherd'", page.locator("#searchResults .res").count() >= 1, page.inner_text("#searchStatus"))
        # 중국어 검색
        page.click('[data-act="searchLang"][data-lang="zh"]')
        page.wait_for_timeout(150)
        page.fill("#searchInput", "神爱世人")
        page.click("#searchForm button[type=submit]")
        page.wait_for_function("() => document.getElementById('searchStatus') && document.getElementById('searchStatus').textContent.indexOf('찾았어요') >= 0", timeout=40000)
        check("키워드 검색(중국어): '神爱世人'", page.locator("#searchResults .res").count() >= 1, page.inner_text("#searchStatus"))

        # ---------- 기록 · 내 단어장 · 설정 ----------
        print("\n== 기록 · 내 단어장 ==\n".strip())
        page.goto(B + "#me", wait_until="load")
        page.wait_for_selector("#vocabList", timeout=20000)
        page.wait_for_timeout(250)
        vocab_n = page.evaluate("() => KingBible.state.vocab.length")
        check("내 단어장 4개 단어 표시", vocab_n == 4 and page.locator("#vocabList .vocab-item").count() == 4, vocab_n)
        vtext = page.inner_text("#vocabList")
        check("단어장: 뜻·병음·숙어·메모 표시", "사랑" in vtext and "shén" in vtext and "아비멜렉" in vtext and "시편 표현 메모" in vtext)
        no_overflow(page, "기록 화면")
        shot(page, "08-me.png")
        # 복습
        page.click("#vocabReviewBtn")
        page.wait_for_selector(".vc-card .vc-word", timeout=5000)
        page.click('[data-act="vcShow"]')
        page.wait_for_timeout(120)
        check("단어장 복습: 뜻 보기", page.locator(".vc-answer").count() == 1)
        page.click('[data-act="vcKnow"]')
        page.wait_for_timeout(120)
        check("복습: 외웠어요 → 다음 카드", "2 / 4" in page.inner_text("#reviewArea"))
        page.click('[data-act="vcEnd"]')
        page.wait_for_timeout(120)
        # 뜻 가리기
        page.click('[data-act="vocabHide"]')
        page.wait_for_timeout(200)
        check("뜻 가리기 ON", page.locator("#vocabList.vocab-hidden").count() == 1)
        page.click('[data-act="vocabHide"]')
        page.wait_for_timeout(150)
        # A4 단어장 인쇄
        page.click("#vocabPrintBtn")
        page.wait_for_timeout(300)
        ps = page.inner_text("#printSheet")
        check("A4 단어장 인쇄 시트: 4개 단어표 + 따라 쓰기 칸", "내 단어장 (4개)" in ps and page.locator("#printSheet .ps-vocab tbody tr").count() == 4 and page.locator("#printSheet .ps-wr").count() == 4)
        if SHOTS:
            os.makedirs(SHOT_DIR, exist_ok=True)
            page.emulate_media(media="print")
            page.wait_for_timeout(120)
            page.pdf(path=os.path.join(SHOT_DIR, "vocab-sheet.pdf"), format="A4", print_background=True)
            page.emulate_media(media="screen")
        page.evaluate("() => { document.getElementById('printSheet').innerHTML=''; }")

        # 설정: 병음·3열 토글 존재, 역본 출처 표기
        check("설정: 병음·3열·초기화 · 음성 엔진 상태", page.locator('[data-act="pinyinToggle"]').count() >= 1 and page.locator('[data-act="colsToggle"]').count() == 1
              and page.locator('[data-act="resetData"]').count() == 1 and "음성 엔진 상태" in page.inner_text("#main"))
        src_txt = page.inner_text(".sources")
        check("역본·사전 출처(퍼블릭 도메인) 표기", "개역한글판" in src_txt and "World English Bible" in src_txt and "和合本" in src_txt
              and "퍼블릭 도메인" in src_txt and "bible-cuv-dataset" in src_txt and "CC BY 4.0" in src_txt)
        check("모든 화면 하단 출처 푸터", "역본 안내" in page.inner_text(".app-foot"))
        # 출석 도장
        check("출석 도장 스트립 14칸 (오늘 출석 표시)", page.locator(".att-strip .att-day").count() == 14 and page.locator(".att-strip .att-dot.is-on").count() >= 1)

        # ---------- A4 3개 국어 학습지 인쇄 (읽기 화면) ----------
        print("\n== A4 3개 국어 학습지 ==")
        page.goto(B + "#read/43/3/16", wait_until="load")
        page.wait_for_selector("#v-16", timeout=20000)
        page.click('[data-act="openPrint"]')
        page.wait_for_selector("#modalRoot:not([hidden])", timeout=5000)
        page.select_option("#prFrom", "16")
        page.select_option("#prTo", "18")
        page.click('[data-act="prGo"]')
        page.wait_for_timeout(300)
        psheet = page.inner_text("#printSheet")
        check("학습지 내용: 3개 국어 병렬 표 + 따라 쓰기 줄 + 출처",
              "요한복음 3장 16–18절" in psheet and "한글 · 개역한글" in psheet and "English · WEB" in psheet and "中文 · 和合本" in psheet
              and "따라 쓰기" in psheet and "하나님이 세상을" in psheet and "For God so loved" in psheet and "神爱世人" in psheet)
        wl = page.locator("#printSheet .ps-wline").count()
        check("따라 쓰기 줄: 3절 × 3개 국어 × (따라쓰기+빈줄) = 18줄", wl == 18, wl)
        page.emulate_media(media="print")
        page.wait_for_timeout(150)
        pr_css = page.evaluate("() => ({ app: getComputedStyle(document.querySelector('.app')).display, sheet: getComputedStyle(document.getElementById('printSheet')).display })")
        check("인쇄 CSS: 앱 화면 숨김 · 학습지만 표시", pr_css["app"] == "none" and pr_css["sheet"] == "block", pr_css)
        os.makedirs(SHOT_DIR, exist_ok=True) if SHOTS else None
        pdf_path = os.path.join(SHOT_DIR, "bible-sheet.pdf") if SHOTS else "/tmp/bible-sheet-check.pdf"
        page.pdf(path=pdf_path, format="A4", print_background=True)
        pages = pdf_pages(pdf_path)
        check("학습지 PDF A4 1쪽", pages == 1, "pages=%d" % pages)
        page.emulate_media(media="screen")
        page.wait_for_timeout(120)
        page.evaluate("() => { document.getElementById('printSheet').innerHTML=''; }")

        # ---------- 콘솔 에러 0 ----------
        check("콘솔 에러 0건", len(console) == 0, console[:3])
        check("페이지 예외 0건", len(perrors) == 0, perrors[:3])
        ctx.close()

        # ---------- 3) 데스크톱 1440×900 · 3열 병렬 ----------
        print("\n== 데스크톱 1440×900 ==")
        ctx2 = browser.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
        ctx2.add_init_script(SPEECH_STUB)
        pg2 = ctx2.new_page()
        c2, e2 = [], []
        pg2.on("console", lambda m: c2.append(m.text) if m.type == "error" else None)
        pg2.on("pageerror", lambda e: e2.append(str(e)))
        pg2.goto(B + "#read/43/3/16", wait_until="load")
        pg2.wait_for_selector("#v-16", timeout=20000)
        pg2.wait_for_timeout(250)
        pg2.click('[data-act="colsToggle"]')
        pg2.wait_for_timeout(350)
        cols = pg2.evaluate("() => getComputedStyle(document.querySelector('#v-16 .v-rows')).gridTemplateColumns.split(' ').length")
        check("넓은 화면 3열 병렬(ON) → 3칸", cols == 3, cols)
        no_overflow(pg2, "데스크톱 읽기(3열)")
        if SHOTS:
            shot(pg2, "10-desktop-cols.png")
        check("데스크톱 콘솔 에러 0", len(c2) == 0 and len(e2) == 0, (c2[:2] + e2[:2]))
        ctx2.close()

        # ---------- 4) 루트 앱 무손상 ----------
        print("\n== 루트 앱 무손상 ==")
        ctx3 = browser.new_context(viewport={"width": 390, "height": 844}, locale="ko-KR")
        pg3 = ctx3.new_page()
        c3, e3 = [], []
        pg3.on("console", lambda m: c3.append(m.text) if m.type == "error" else None)
        pg3.on("pageerror", lambda e: e3.append(str(e)))
        pg3.goto(base, wait_until="load")
        pg3.wait_for_timeout(1500)
        check("루트 킹링고 첫 화면 로드(콘솔·예외 0)", "킹링고" in pg3.inner_text("body") and len(c3) == 0 and len(e3) == 0, (c3[:2] + e3[:2]))
        ctx3.close()
        browser.close()

    fails = [r for r in results if not r[1]]
    print("\n==== 결과: %d/%d 통과, %d 실패 ====" % (len(results) - len(fails), len(results), len(fails)))
    for f in fails:
        print("  FAIL:", f[0], "-", f[2])
    if httpd:
        httpd.shutdown()
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
