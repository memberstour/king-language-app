#!/usr/bin/env python3
"""킹아카데미 v5 라이브에듀(livedu.co) 핵심 3종 로컬/라이브 점검
  ① 발문식 "말하는 풀이"(3단계 질문) · ② 공부타입 자가진단 & 1:1 처방 · ③ 고교학점제·생기부 셀프 점검 보드

  · HTTP 200 · 콘솔 에러 0 · 페이지 예외 0 · 가로 넘침 0 (아이폰 390×844 + 데스크톱 1440×900)
  · 서비스 워커 캐시 kinglingo-academy-v5 · 신규 JS(data-livedu.js·livedu.js) precache 확인
  · 발문식: 목록 19문제·과목 필터·3단계 진행(힌트 칩·입력·TTS·모범 논리 비교·완료 저장·XP)
            · 오답노트/약점 클리닉/개뼈노트 연결·다시 풀기·다음 문제
  · 공부타입: 정직 안내·12문항 응답·레이더/막대 결과·1:1 주간 처방 카드·바로가기 코너·재진단
  · 점검 보드: 3단계 탭·체크·메모·직접 항목 추가/삭제·진행률/유형 집계·A4 점검표 1쪽 PDF

사용:
  python3 tools/academy_v5_live_check.py                 # 로컬
  python3 tools/academy_v5_live_check.py --live          # 라이브
  python3 tools/academy_v5_live_check.py --live --shots  # downloads/king-academy-v5/ 스크린샷 + A4 PDF 저장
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
LOCAL_PORT = int(os.environ.get("ACADV5_PORT", "8799"))
SHOT_DIR = os.environ.get("ACADV5_SHOT_OUT", "/workspace/downloads/king-academy-v5")
IPHONE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
             "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")

SPEECH_STUB = """
(() => {
  window.__spoken = [];
  const stub = {
    speak(u) { window.__spoken.push({ text: String((u && u.text) || ''), lang: String((u && u.lang) || ''), rate: u && u.rate }); },
    cancel() {}, pause() {}, resume() {}, getVoices() { return []; }
  };
  try { Object.defineProperty(window, 'speechSynthesis', { value: stub, configurable: true }); } catch (e) {}
  try {
    window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ''; this.rate = 1; };
  } catch (e) {}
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


def no_overflow(page, label):
    info = page.evaluate(OVERFLOW_JS)
    check(label + ": 가로 넘침 0", not info["bad"], "%d/%d %s" % (info["scrollWidth"], info["vw"], info["bad"]))
    return info


def http_status(url):
    try:
        req = urllib.request.Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "acadv5-check"})
        with urllib.request.urlopen(req, timeout=40) as r:
            return r.status, len(r.read())
    except Exception as e:  # noqa: BLE001
        return 0, str(e)


def fetch_text(url):
    try:
        req = urllib.request.Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "acadv5-check"})
        with urllib.request.urlopen(req, timeout=40) as r:
            return r.read().decode("utf-8", "replace")
    except Exception as e:  # noqa: BLE001
        return "ERR:" + str(e)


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


def tall_shot(page, path, height=2500):
    # 앱 껍데기는 화면 높이에 맞춰 .ac-main 안에서 스크롤되므로, 내용 높이만큼 화면을 늘려 전체를 찍습니다.
    page.wait_for_timeout(2300)  # 토스트가 사라진 뒤
    h = page.evaluate(
        "(cap) => { const m = document.getElementById('main'); const t = document.getElementById('topbar');"
        " return Math.min(cap, ((m && m.scrollHeight) || 1800) + ((t && t.offsetHeight) || 70) + 84); }",
        height)
    page.set_viewport_size({"width": 390, "height": int(max(844, min(height, h)))})
    page.wait_for_timeout(320)
    page.screenshot(path=path, full_page=True)
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(200)


def pdf_pages(path):
    try:
        from pypdf import PdfReader
        return len(PdfReader(path).pages)
    except Exception:  # noqa: BLE001
        with open(path, "rb") as f:
            data = f.read()
        return len(re.findall(rb"/Type\s*/Page[^s]", data))


def make_pdf(page, path):
    page.emulate_media(media="print")
    page.wait_for_timeout(150)
    page.pdf(path=path, format="A4", print_background=True)
    page.emulate_media(media="screen")
    page.wait_for_timeout(120)
    return pdf_pages(path), (os.path.getsize(path) if os.path.exists(path) else 0)


SO_STEP1 = "두 분수의 분모가 다르니 공통분모 6을 먼저 찾아야 해요."
SO_STEP2 = "분수의 크기가 같은 분수로 바꾸는 것이 통분이에요. 1/2은 3/6, 1/3은 2/6으로 바꾸고 분자끼리 더해요."
SO_STEP3 = "분모가 처음부터 같았다면 분자만 더하면 돼요. 분모는 그대로 두고, 답이 약분되는지 확인해요."


def type_pick(page, qi):
    pick = page.evaluate(
        "(i) => { const q = window.KingLivedu.typeQuestions()[i]; const k = q.choices.findIndex(c => c.t === 'skip'); return k >= 0 ? k : 0; }",
        qi)
    page.click("#lvTypeChoice-%d" % pick)
    page.wait_for_timeout(140)
    return pick


def run_mobile(browser, base, shots):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
    ctx.add_init_script(SPEECH_STUB)
    page = ctx.new_page()
    console, perrors = [], []
    page.on("console", lambda m: console.append("%s @ %s" % (m.text, m.location.get("url"))) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrors.append(str(e)))

    # ---------- 홈 + v5 카드 ----------
    page.goto(base + "academy/", wait_until="load")
    page.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
    page.wait_for_timeout(350)
    check("아카데미 홈 로드", ac_view(page) == "home", ac_view(page))
    sw_text = fetch_text(base + "academy/sw.js?t=v5check")
    check("서비스 워커 캐시 kinglingo-academy-v5", "kinglingo-academy-v5" in sw_text, sw_text[:40].replace("\n", " "))
    check("sw.js precache에 data-livedu.js·livedu.js 포함", "data-livedu.js" in sw_text and "js/livedu.js" in sw_text)
    root_sw = fetch_text(base + "sw.js?t=v5check")
    check("루트 sw.js 캐시 kinglingo-v34 유지", "kinglingo-v34" in root_sw, root_sw[:40].replace("\n", " "))
    check("v5 전역 로드(KingLivedu·KING_ACADEMY.livedu)",
          page.evaluate("() => typeof window.KingLivedu === 'object' && !!window.KING_ACADEMY.livedu"))
    scale = page.evaluate("() => ({ so: KING_ACADEMY.livedu.socratic.problems.length, sub: KING_ACADEMY.livedu.socratic.problems.length, q: KING_ACADEMY.livedu.studyType.questions.length, types: KING_ACADEMY.livedu.studyType.types.length, stages: KING_ACADEMY.livedu.record.stages.map(s => s.items.length) })")
    check("v5 데이터 규모(발문식 19 · 공부타입 12문항/6타입 · 점검 3단계×6항목)",
          scale["so"] == 19 and scale["q"] == 12 and scale["types"] == 6 and scale["stages"] == [6, 6, 6], str(scale))
    check("홈 v5 라이브에듀 카드", page.locator("#acLiveduCard").count() == 1 and "v5 라이브에듀 3종" in page.inner_text("#acLiveduCard"))
    check("v5 홈 진입 버튼 3종 + 허브·인쇄",
          all(page.locator(s).count() == 1 for s in ["#acLvSocratic", "#acLvStudyType", "#acLvRecord", "#acLvOpen", "#acLvRecordPrint"]))
    no_overflow(page, "아카데미 홈(v5 카드)")

    # ---------- v5 허브 ----------
    page.click("#acLvOpen")
    page.wait_for_timeout(300)
    check("v5 라이브에듀 허브 화면", ac_view(page) == "livedu" and page.locator("#lvSummary").count() == 1 and page.locator(".cd-feature").count() == 3, ac_view(page))
    check("허브 정직 안내(로컬 자가진단·생기부 셀프 도구)", "로컬 자가진단" in page.inner_text("#lvHonest") and "생기부" in page.inner_text("#lvHonest"))
    no_overflow(page, "v5 라이브에듀 허브")

    # ---------- ① 발문식 말하는 풀이 ----------
    page.click("#lvHubSo")
    page.wait_for_timeout(300)
    check("발문식 말하는 풀이 목록 19문제", ac_view(page) == "liveduSo" and page.locator("#lvSoList .cd-row").count() == 19, page.locator("#lvSoList .cd-row").count())
    check("과목 필터 칩(전체·수학·과학·국어·사회·영어)", page.locator("#lvSoFilter .ac-chip").count() == 6, page.locator("#lvSoFilter .ac-chip").count())
    page.click("#lvSoSub-math")
    page.wait_for_timeout(220)
    check("수학 필터 7문제", page.locator("#lvSoList .cd-row").count() == 7, page.locator("#lvSoList .cd-row").count())
    page.click("#lvSoSub-sci")
    page.wait_for_timeout(220)
    check("과학 필터 6문제", page.locator("#lvSoList .cd-row").count() == 6, page.locator("#lvSoList .cd-row").count())
    page.click("#lvSoSub-all")
    page.wait_for_timeout(220)
    no_overflow(page, "발문식 목록")

    page.click("#lvSo-lv-so-01")
    page.wait_for_timeout(300)
    check("발문식 3단계 화면(1단계 조건·단서)", ac_view(page) == "liveduSoTalk" and page.locator("#lvSoProblem").count() == 1 and page.locator("#soInput").count() == 1 and page.locator(".lv-stepbtn").count() == 3 and "가장 먼저" in page.inner_text("#lvSoQuestion"), page.inner_text("#lvSoQuestion")[:30])
    check("예시 힌트 칩 3개", page.locator(".lv-hintchip").count() == 3, page.locator(".lv-hintchip").count())
    page.click("#lvSoNext")
    page.wait_for_timeout(220)
    check("빈 답이면 안내문·1단계 유지", page.locator("#lvSoError").count() == 1 and page.locator("#lvStep-1.is-active").count() == 1)
    page.click("#lvHint-0")
    page.wait_for_timeout(220)
    check("힌트 칩 → 입력칸에 이어 붙기", "분모" in page.input_value("#soInput"), page.input_value("#soInput"))
    page.fill("#soInput", SO_STEP1)
    page.wait_for_timeout(120)
    page.evaluate("() => { window.__spoken = []; }")
    page.click("#lvSoSpeak")
    page.wait_for_timeout(180)
    sp = page.evaluate("() => window.__spoken[window.__spoken.length - 1] || null")
    check("내 설명 듣기(TTS) 호출(ko-KR)", sp is not None and sp["lang"] == "ko-KR" and "분모" in sp["text"], str(sp)[:70])
    no_overflow(page, "발문식 3단계 진행")
    page.click("#lvSoNext")
    page.wait_for_timeout(260)
    check("1단계 완료 → 2단계 원리·근거", page.locator("#lvStep-2.is-active").count() == 1 and "통분" in page.inner_text("#lvSoQuestion"), page.inner_text("#lvSoQuestion")[:30])
    page.fill("#soInput", SO_STEP2)
    page.click("#lvSoNext")
    page.wait_for_timeout(260)
    check("2단계 완료 → 3단계 변형·함정", page.locator("#lvStep-3.is-active").count() == 1 and "바뀌면" in page.inner_text("#lvSoQuestion"), page.inner_text("#lvSoQuestion")[:30])
    page.fill("#soInput", SO_STEP3)
    page.wait_for_timeout(120)
    xp_before = page.evaluate("() => window.KingAcadStore.get().xp")
    page.click("#lvSoNext")
    page.wait_for_timeout(320)
    check("3단계 → 모범 논리 비교 화면", ac_view(page) == "liveduSoTalk" and page.locator("#lvSoDoneCard").count() == 1 and page.locator(".lv-cmp").count() == 3 and page.locator("#lvSoAnswer").count() == 1, ac_view(page))
    so_rec = page.evaluate("() => window.KingAcadStore.lvSoGet('lv-so-01')")
    check("발문식 완료 저장·점수", so_rec["done"] is True and so_rec["score"] >= 80, so_rec["score"])
    xp_after = page.evaluate("() => window.KingAcadStore.get().xp")
    check("발문식 완료 XP 적립", xp_after >= xp_before + 8, "xp %s→%s" % (xp_before, xp_after))
    check("모범 논리 비교 카드(내 설명·모범 논리·짚은 낱말)",
          page.locator("#lvCmpMine-1").count() == 1 and page.locator("#lvCmpModel-1").count() == 1
          and page.locator("#lvCmpKw-1 .lv-kw").count() >= 2 and page.locator("#lvSoScore").inner_text().endswith("점"))
    check("모범 답·함정·팁 표시", "5/6" in page.inner_text("#lvSoAnswer") and page.locator("#lvSoPitfall").count() == 1 and page.locator("#lvSoTip").count() == 1)
    check("오답노트·약점 클리닉·개뼈노트 연결 버튼",
          all(page.locator(s).count() == 1 for s in ["#lvSoToReport", "#lvSoToClinic", "#lvSoToGaeb", "#lvSoRetry", "#lvSoNextProblem"]))
    no_overflow(page, "발문식 모범 비교")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "01-livedu-socratic-talk.png"), 2900)
    page.evaluate("() => { window.__spoken = []; }")
    page.click("#lvModelSpeak")
    page.wait_for_timeout(180)
    sp2 = page.evaluate("() => window.__spoken[window.__spoken.length - 1] || null")
    check("모범 논리 듣기(TTS) 호출", sp2 is not None and sp2["lang"] == "ko-KR" and "공통분모" in sp2["text"], str(sp2)[:60])

    # 연결 버튼: 오답노트/리포트 · 약점 클리닉 · 개뼈노트
    page.click("#lvSoToReport")
    page.wait_for_timeout(280)
    check("오답노트·리포트 연결", ac_view(page) == "report", ac_view(page))
    page.evaluate("() => window.KingAcademy.openLvSoTalk('lv-so-01')")
    page.wait_for_timeout(280)
    check("완료 문제 다시 열면 모범 비교 화면", ac_view(page) == "liveduSoTalk" and page.locator("#lvSoDoneCard").count() == 1)
    page.click("#lvSoToClinic")
    page.wait_for_timeout(300)
    spot = page.evaluate("() => { const c = window.KingAcademy.clinic(); return c ? c.spotId : null; }")
    check("관련 약점 클리닉 연결(math-spot-3)", ac_view(page) == "clinic" and spot == "math-spot-3", "%s %s" % (ac_view(page), spot))
    no_overflow(page, "약점 클리닉 연결")
    page.evaluate("() => window.KingAcademy.openLvSoTalk('lv-so-01')")
    page.wait_for_timeout(280)
    page.click("#lvSoToGaeb")
    page.wait_for_timeout(280)
    check("개뼈노트 연결", ac_view(page) == "gaeb", ac_view(page))
    page.evaluate("() => window.KingAcademy.openLvSoTalk('lv-so-01')")
    page.wait_for_timeout(280)
    page.click("#lvSoRetry")
    page.wait_for_timeout(260)
    check("다시 풀기 → 1단계 초기화", ac_view(page) == "liveduSoTalk" and page.locator("#lvStep-1.is-active").count() == 1
          and page.evaluate("() => window.KingAcadStore.lvSoGet('lv-so-01').done") is False)
    page.fill("#soInput", SO_STEP1)
    page.click("#lvSoNext")
    page.wait_for_timeout(220)
    page.fill("#soInput", SO_STEP2)
    page.click("#lvSoNext")
    page.wait_for_timeout(220)
    page.fill("#soInput", SO_STEP3)
    page.click("#lvSoNext")
    page.wait_for_timeout(300)
    check("재도전 완료 저장", page.evaluate("() => window.KingAcadStore.lvSoDoneCount()") == 1)
    page.click("#lvSoNextProblem")
    page.wait_for_timeout(300)
    check("다음 문제로 이동(lv-so-02)", ac_view(page) == "liveduSoTalk" and page.evaluate("() => window.KingAcademy.livedu().soId") == "lv-so-02", page.inner_text("#lvSoTitle") if page.locator("#lvSoTitle").count() else "")
    no_overflow(page, "발문식 다음 문제")
    page.click("#lvSoBackList")
    page.wait_for_timeout(260)
    check("문제 목록 복귀·완료 표시", ac_view(page) == "liveduSo" and page.locator("#lvSo-lv-so-01.is-done").count() == 1)

    # ---------- ② 공부타입 자가진단 & 1:1 처방 ----------
    page.evaluate("() => window.KingAcademy.openLivedu()")
    page.wait_for_timeout(280)
    page.click("#lvHubType")
    page.wait_for_timeout(300)
    check("공부타입 진단 시작 화면·정직 안내", ac_view(page) == "liveduType" and page.locator("#lvTypeIntro").count() == 1 and page.locator("#lvTypeStart").count() == 1
          and "로컬 자가진단" in page.inner_text("#lvTypeHonest") and "비교가 아니" in page.inner_text("#lvTypeHonest"))
    check("6가지 타입 소개 칩", page.locator(".lv-typechip").count() == 6, page.locator(".lv-typechip").count())
    no_overflow(page, "공부타입 진단 시작")
    page.click("#lvTypeStart")
    page.wait_for_timeout(300)
    check("문항 1/12·보기 4개", ac_view(page) == "liveduType" and "1 / 12" in page.inner_text("#lvTypeCount") and page.locator(".lv-qchoice").count() == 4, page.inner_text("#lvTypeCount"))
    no_overflow(page, "공부타입 문항")
    for qi in range(12):
        type_pick(page, qi)
    check("12문항 응답 → 결과 화면", ac_view(page) == "liveduType" and page.locator("#lvTypeResult").count() == 1, ac_view(page))
    check("진단 결과 주 타입 = 개념 건너뛰기형", "개념 건너뛰기형" in page.inner_text("#lvTypeName"), page.inner_text("#lvTypeName"))
    check("레이더 SVG·6타입 막대 게이지", page.locator("#lvTypeResult .lv-radar svg").count() == 1 and page.locator(".lv-typebar").count() == 6
          and page.locator(".lv-typebar.is-top").count() == 1, page.locator(".lv-typebar").count())
    check("1:1 주간 학습법 처방 카드(루틴 4·피할 습관 3·강점·바로가기 3)",
          page.locator("#lvTypeRx").count() == 1 and page.locator(".lv-routine-row").count() == 4
          and page.locator("#lvTypeAvoid li").count() == 3 and page.locator(".lv-strength").count() >= 2
          and page.locator(".lv-cornerbtn").count() == 3, page.locator(".lv-routine-row").count())
    check("처방 바로가기 코너(개뼈노트·발문식 풀이·말뼈사전)", all(page.locator(s).count() == 1 for s in ["#lvTypeCorner-gaeb", "#lvTypeCorner-socratic", "#lvTypeCorner-wordbook"]))
    check("진단 결과 저장(skip)", page.evaluate("() => { const t = window.KingAcadStore.lvTypeGet(); return t && t.type === 'skip' && t.scores.skip === 100; }") is True)
    check("결과 화면 정직 안내", "로컬 자가진단" in page.inner_text("#lvTypeHonest2"))
    no_overflow(page, "공부타입 진단 결과·처방")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "02-livedu-study-type-rx.png"), 3600)
    page.click("#lvTypeCorner-gaeb")
    page.wait_for_timeout(280)
    check("처방 바로가기 → 개뼈노트", ac_view(page) == "gaeb", ac_view(page))
    page.evaluate("() => window.KingAcademy.openLivedu()")
    page.wait_for_timeout(260)
    page.click("#lvHubType")
    page.wait_for_timeout(300)
    check("저장된 진단 결과·다시 진단 버튼", page.locator("#lvTypeShowSaved").count() == 1 and page.locator("#lvTypeStart").count() == 1 and "개념 건너뛰기형" in page.inner_text("#lvTypeSaved"))
    page.click("#lvTypeShowSaved")
    page.wait_for_timeout(280)
    check("저장 결과 → 처방 카드", ac_view(page) == "liveduType" and "개념 건너뛰기형" in page.inner_text("#lvTypeName"))
    page.click("#lvTypeRetake")
    page.wait_for_timeout(280)
    check("다시 진단 → 문항 1부터", "1 / 12" in page.inner_text("#lvTypeCount") and page.locator(".lv-qchoice").count() == 4)
    page.click("#lvTypeQuit")
    page.wait_for_timeout(260)
    check("진단 나가기 → 시작 화면", page.locator("#lvTypeIntro").count() == 1)

    # ---------- ③ 고교학점제·생기부 셀프 점검 보드 ----------
    page.evaluate("() => window.KingAcademy.openLivedu()")
    page.wait_for_timeout(260)
    page.click("#lvHubRecord")
    page.wait_for_timeout(300)
    check("점검 보드 화면·3단계 탭·기본 6항목", ac_view(page) == "liveduRecord" and page.locator("#lvRecProgress").count() == 1
          and all(page.locator(s).count() == 1 for s in ["#lvRecStage-elem", "#lvRecStage-mid", "#lvRecStage-high"])
          and page.locator(".lv-rec-row").count() == 6, page.locator(".lv-rec-row").count())
    check("점검 보드 정직 안내", "생기부" in page.inner_text("#lvRecHonest") and "셀프" in page.inner_text("#lvRecHonest"))
    check("진행률 0%·유형별 4칸(활동·수행평가·독서·주제 탐구)", page.inner_text("#lvRecPct") == "0%" and page.locator(".lv-rectype").count() == 4, page.inner_text("#lvRecPct"))
    no_overflow(page, "점검 보드 초기")
    page.click("#lvRecCheck-rec-e1")
    page.wait_for_timeout(220)
    check("체크 → 진행률 1/6·17%", page.inner_text("#lvRecPct") == "17%" and "1 / 6" in page.inner_text("#lvRecCount"), page.inner_text("#lvRecPct"))
    page.click("#lvRecCheck-rec-e2")
    page.wait_for_timeout(220)
    page.fill("#lvRecMemo-rec-e3", "준비물 목록을 미리 챙겨야겠다")
    page.wait_for_timeout(220)
    check("메모 입력 → 로컬 저장", page.evaluate("() => window.KingAcadStore.lvRecordGet().items.elem.memo['rec-e3']") == "준비물 목록을 미리 챙겨야겠다")
    page.fill("#lvRecTitle", "과학 탐구 발표하기")
    page.fill("#lvRecSubject", "과학")
    page.click("#lvRecType-주제탐구")
    page.wait_for_timeout(220)
    page.fill("#lvRecMemoAdd", "조사하고 발표하며 자신감이 생겼다")
    page.click("#lvRecAdd")
    page.wait_for_timeout(280)
    custom = page.evaluate("() => window.KingAcadStore.lvRecordGet().items.elem.custom")
    check("직접 항목 추가(제목·과목·유형·느낀 점)", len(custom) == 1 and custom[0]["title"] == "과학 탐구 발표하기" and custom[0]["subject"] == "과학" and custom[0]["type"] == "주제 탐구" and custom[0]["memo"] == "조사하고 발표하며 자신감이 생겼다", str(custom)[:90])
    check("추가 후 7항목·진행률 2/7·29%", page.locator(".lv-rec-row").count() == 7 and page.inner_text("#lvRecPct") == "29%", page.inner_text("#lvRecPct"))
    no_overflow(page, "점검 보드 체크·메모·추가")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "03-livedu-record-board.png"), 3000)
    page.click("#lvRecDel-" + custom[0]["id"])
    page.wait_for_timeout(240)
    check("직접 항목 삭제 → 6항목", page.evaluate("() => window.KingAcadStore.lvRecordGet().items.elem.custom.length") == 0 and page.locator(".lv-rec-row").count() == 6)
    page.click("#lvRecStage-high")
    page.wait_for_timeout(260)
    check("고등학생 탭 전환", "고등학생" in page.inner_text("#lvRecStageHint") and page.locator(".lv-rec-row").count() == 6 and page.inner_text("#lvRecPct") == "0%")
    page.click("#lvRecCheck-rec-h1")
    page.wait_for_timeout(220)
    check("고등학생 진행률 1/6·17%", page.inner_text("#lvRecPct") == "17%" and page.evaluate("() => window.KingAcadStore.lvRecordGet().items.high.done['rec-h1']") is True)
    no_overflow(page, "점검 보드 고등학생")
    page.click("#lvRecPrint")
    page.wait_for_timeout(300)
    check("A4 활동 기록·점검표 화면", ac_view(page) == "liveduPrint" and page.locator(".ac-paper").count() == 1
          and page.evaluate("() => document.body.getAttribute('data-screen')") == "liveduPrint", ac_view(page))
    pt = page.inner_text(".ac-paper")
    check("점검표 내용(제목·단계·진행률·체크·느낀 점·빈 기록 칸)",
          "고교학점제·생기부 비교과 셀프 점검표" in pt and "고등학생" in pt and "완료 1 / 6" in pt
          and "☑" in pt and "☐" in pt and "느낀 점" in pt and "직접 기록할 활동" in pt and "학교생활기록부" in pt)
    no_overflow(page, "A4 점검표")
    if shots:
        pdf_path = os.path.join(SHOT_DIR, "a4-livedu-record-check.pdf")
        pages, size = make_pdf(page, pdf_path)
        check("A4 점검표 PDF 1쪽", pages == 1, "%d쪽 · %d bytes" % (pages, size))
    page.emulate_media(media="print")
    page.wait_for_timeout(200)
    check("점검표 인쇄: 상단·탭 숨김·지면 보임",
          page.evaluate("() => getComputedStyle(document.querySelector('.ac-top')).display") == "none"
          and page.evaluate("() => getComputedStyle(document.querySelector('.ac-tabbar')).display") == "none"
          and page.evaluate("() => getComputedStyle(document.querySelector('.ac-paper')).display") != "none")
    page.emulate_media(media="screen")
    page.wait_for_timeout(120)
    page.click("#lvRecPrintBack")
    page.wait_for_timeout(260)
    check("점검표 뒤 점검 보드 복귀", ac_view(page) == "liveduRecord", ac_view(page))

    # 홈 카드 통계 반영
    page.evaluate("() => { window.KingAcademy.__ui.view = 'home'; window.KingAcademy.render(); }")
    page.wait_for_timeout(280)
    stat = page.inner_text("#acLvStat")
    check("홈 v5 카드 통계 반영", "발문식 1/19" in stat and "개념 건너뛰기형" in stat and "점검 보드 완료 3/18" in stat, stat[:80])
    no_overflow(page, "홈 v5 통계 반영")

    check("아카데미 모바일 콘솔 에러 없음", not console, console[:2])
    check("아카데미 모바일 페이지 예외 없음", not perrors, perrors[:2])
    ctx.close()


def run_desktop(browser, base):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    ctx.add_init_script(SPEECH_STUB)
    page = ctx.new_page()
    console, perrors = [], []
    page.on("console", lambda m: console.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrors.append(str(e)))
    page.goto(base + "academy/#livedu", wait_until="load")
    page.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
    page.wait_for_timeout(350)
    check("데스크톱 해시 진입(#livedu)", ac_view(page) == "livedu", ac_view(page))
    no_overflow(page, "데스크톱 v5 허브")
    page.evaluate("() => window.KingAcademy.openLvSo('all')")
    page.wait_for_timeout(260)
    check("데스크톱 발문식 목록", ac_view(page) == "liveduSo" and page.locator("#lvSoList .cd-row").count() == 19)
    no_overflow(page, "데스크톱 발문식 목록")
    page.evaluate("() => window.KingAcademy.openLvSoTalk('lv-so-08')")
    page.wait_for_timeout(260)
    check("데스크톱 발문식 3단계", ac_view(page) == "liveduSoTalk" and page.locator("#soInput").count() == 1)
    no_overflow(page, "데스크톱 발문식 3단계")
    page.evaluate("() => { window.KingAcademy.__ui.view = 'liveduType'; window.KingAcademy.livedu().typePhase = 'intro'; window.KingAcademy.render(); }")
    page.wait_for_timeout(260)
    page.click("#lvTypeStart")
    page.wait_for_timeout(260)
    no_overflow(page, "데스크톱 공부타입 문항")
    for qi in range(12):
        type_pick(page, qi)
    check("데스크톱 공부타입 결과·처방", ac_view(page) == "liveduType" and page.locator("#lvTypeRx").count() == 1 and page.locator("#lvTypeResult .lv-radar svg").count() == 1)
    no_overflow(page, "데스크톱 공부타입 결과")
    page.evaluate("() => window.KingAcademy.openLvRecord()")
    page.wait_for_timeout(260)
    check("데스크톱 점검 보드", ac_view(page) == "liveduRecord" and page.locator(".lv-rec-row").count() == 6)
    no_overflow(page, "데스크톱 점검 보드")
    page.evaluate("() => window.KingAcademy.openLvRecordPrint()")
    page.wait_for_timeout(260)
    check("데스크톱 A4 점검표", ac_view(page) == "liveduPrint" and page.locator(".ac-paper").count() == 1)
    no_overflow(page, "데스크톱 A4 점검표")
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

    for path in ["", "academy/", "academy/js/data-livedu.js", "academy/js/livedu.js", "academy/js/app.js",
                 "academy/css/academy.css", "academy/sw.js", "sw.js"]:
        code, size = http_status(base + path + ("&" if "?" in path else "?") + "v5check=1")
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
