#!/usr/bin/env python3
"""킹아카데미 v4 통합 팩 로컬/라이브 점검
  라스북(LASBOOK) 인문·융합 탐구 · 구몬식 100% 주관식·손글씨 풀이 · 온리원 라이브 2026(말뼈사전+핀셋 코치)

  · HTTP 200 · 콘솔 에러 0 · 페이지 예외 0 · 가로 넘침 0 (아이폰 390×844 + 데스크톱 1440×900)
  · 서비스 워커 캐시 kinglingo-academy-v4 · 신규 JS/CSS precache 확인
  · 라스북: 원리 편지 한/영 전환·TTS·읽음(+XP) / 4단계 생각 카드 / 777 타이머·도장·한 줄 생각·배지 / A4 활동지 1쪽 PDF
  · 구몬식: 주관식 채점·오답 즉시 정정 / 손글씨 캔버스(지우개·되돌리기·펜 굵기·타임랩스 다시보기) / 데일리 코치 / A4 주관식 학습지 1쪽 PDF
  · 말뼈사전: 검색·과목 필터·부수/원리 힌트·예문·뜻 듣기·관련 문제 연동 / 퀴즈 어휘 칩 → 사전 진입
  · 메타인지 핀셋 코치: 문제에서 실수/진짜 모름 분류 → 통계·약점 우선순위·맞춤 처방 → 개뼈노트·약점 클리닉 연결

사용:
  python3 tools/academy_v4_live_check.py                 # 로컬
  python3 tools/academy_v4_live_check.py --live          # 라이브
  python3 tools/academy_v4_live_check.py --live --shots  # downloads/kingacademy-v4/ 스크린샷 + A4 PDF 저장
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
LOCAL_PORT = int(os.environ.get("ACADV4_PORT", "8799"))
SHOT_DIR = os.environ.get("ACADV4_SHOT_OUT", "/workspace/downloads/kingacademy-v4")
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
        req = urllib.request.Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "acadv4-check"})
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


def tall_shot(page, path, height=2300):
    page.set_viewport_size({"width": 390, "height": height})
    page.wait_for_timeout(280)
    page.screenshot(path=path, full_page=True)
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(180)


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


def run_mobile(browser, base, shots):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
    ctx.add_init_script(SPEECH_STUB)
    page = ctx.new_page()
    console, perrors = [], []
    page.on("console", lambda m: console.append("%s @ %s" % (m.text, m.location.get("url"))) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrors.append(str(e)))

    # ---------- 홈 + v4 카드 ----------
    page.goto(base + "academy/", wait_until="load")
    page.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
    page.wait_for_timeout(350)
    check("아카데미 홈 로드", ac_view(page) == "home", ac_view(page))
    check("서비스 워커 캐시 kinglingo-academy-v4",
          page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('kinglingo-academy-v4') >= 0)"))
    check("sw.js precache에 data-v4.js·v4.js 포함",
          page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('data-v4.js') >= 0 && t.indexOf('js/v4.js') >= 0)"))
    check("v4 전역 로드(KingV4·KING_ACADEMY.v4)",
          page.evaluate("() => typeof window.KingV4 === 'object' && !!window.KING_ACADEMY.v4 && window.KING_ACADEMY.v4.lasbook.letters.length >= 12 && window.KING_ACADEMY.v4.gumon.sets.length >= 12 && window.KING_ACADEMY.v4.wordbook.entries.length >= 40"))
    check("v4 데이터 규모(원리 편지 14·생각 카드 12·구몬 13세트 78문항·말뼈 54개)",
          page.evaluate("() => { const v = window.KING_ACADEMY.v4; let items = 0; v.gumon.sets.forEach(s => items += s.a.items.length + s.b.items.length); return [v.lasbook.letters.length, v.lasbook.thinking.length, v.gumon.sets.length, items, v.wordbook.entries.length]; }") == [14, 12, 13, 78, 54],
          page.evaluate("() => { const v = window.KING_ACADEMY.v4; let items = 0; v.gumon.sets.forEach(s => items += s.a.items.length + s.b.items.length); return [v.lasbook.letters.length, v.lasbook.thinking.length, v.gumon.sets.length, items, v.wordbook.entries.length]; }"))
    check("홈 v4 통합 팩 카드", page.locator("#acV4Card").count() == 1 and "v4 통합 팩" in page.inner_text("#acV4Card"))
    check("v4 홈 진입 버튼 3종 + 말뼈사전·핀셋 코치",
          page.locator("#acV4Lasbook").count() == 1 and page.locator("#acV4Gumon").count() == 1
          and page.locator("#acV4Ongri").count() == 1 and page.locator("#acV4Wordbook").count() == 1
          and page.locator("#acV4Meta").count() == 1 and page.locator("#acV4Today").count() == 1)
    no_overflow(page, "아카데미 홈(v4 카드)")
    if shots:
        page.locator("#acV4Card").scroll_into_view_if_needed()
        page.wait_for_timeout(200)
        page.locator("#acV4Card").screenshot(path=os.path.join(SHOT_DIR, "01-home-v4-packs.png"))

    # ---------- ① 라스북 허브 → 원리 편지 ----------
    page.click("#acV4Lasbook")
    page.wait_for_timeout(300)
    check("라스북 허브", ac_view(page) == "lasbook" and page.locator("#lbSummary").count() == 1, ac_view(page))
    check("원리 편지 14편 목록", page.locator(".lb-list .cd-row").count() == 14, page.locator(".lb-list .cd-row").count())
    check("허브 진입 버튼(777·생각 카드·A4 활동지)",
          page.locator("#lbTo777").count() == 1 and page.locator("#lbToThink").count() == 1 and page.locator("#lbToPrint").count() == 1)
    no_overflow(page, "라스북 허브")

    page.click("#lbLetter-lb-01")
    page.wait_for_timeout(300)
    check("원리 편지 상세(한글)", ac_view(page) == "lasLetter" and "잠자리" in page.inner_text("#lbTitle"), page.inner_text("#lbTitle"))
    check("한글·영문 전환 버튼 + 소리 듣기", page.locator("#lbLangKo").count() == 1 and page.locator("#lbLangEn").count() == 1 and page.locator("#lbSpeak").count() == 1)
    page.evaluate("() => { window.__spoken = []; }")
    page.click("#lbSpeak")
    page.wait_for_timeout(150)
    sp = page.evaluate("() => window.__spoken[window.__spoken.length - 1] || null")
    check("한글 TTS 소리 듣기 호출(ko-KR)", sp is not None and sp["lang"] == "ko-KR" and "잠자리" in sp["text"], str(sp)[:60])
    page.click("#lbLangEn")
    page.wait_for_timeout(220)
    check("English 전환 → 영문 제목", "dragonfly" in page.inner_text("#lbTitle"), page.inner_text("#lbTitle"))
    page.evaluate("() => { window.__spoken = []; }")
    page.click("#lbSpeak")
    page.wait_for_timeout(150)
    sp2 = page.evaluate("() => window.__spoken[window.__spoken.length - 1] || null")
    check("영문 TTS 소리 듣기 호출(en-US)", sp2 is not None and sp2["lang"] == "en-US" and "dragonfly" in sp2["text"], str(sp2)[:60])
    check("원리 편지 본문·원리·응용 표시",
          len(page.inner_text("#lbBody")) > 120 and page.locator("#lbPrinciple").count() == 1 and page.locator(".lb-app").count() >= 2)
    no_overflow(page, "원리 편지 상세(영문)")
    if shots:
        page.click("#lbLangKo")
        page.wait_for_timeout(200)
        tall_shot(page, os.path.join(SHOT_DIR, "02-lasbook-letter.png"), 2500)
    page.click("#lbLangKo")
    page.wait_for_timeout(180)
    xp_before = page.evaluate("() => window.KingAcadStore.get().xp")
    page.click("#lbReadDone")
    page.wait_for_timeout(220)
    xp_after = page.evaluate("() => window.KingAcadStore.get().xp")
    check("원리 편지 읽음 체크 + XP 적립", page.evaluate("() => window.KingAcadStore.v4LasIsRead('lb-01')") is True and xp_after >= xp_before + 3, "xp %s→%s" % (xp_before, xp_after))
    check("읽음 상태 버튼 표시", "읽음 완료" in page.inner_text("#lbReadDone"), page.inner_text("#lbReadDone"))

    # ---------- 4단계 생각 카드 ----------
    page.click("#lbToThinkCard")
    page.wait_for_timeout(300)
    check("4단계 생각 카드 진입(편지 연동)", ac_view(page) == "lasThinkCard" and page.locator("#thStep1").count() == 1, ac_view(page))
    check("4단계 스텝 표시(관찰·질문·원리·응용)", page.locator(".th-step").count() == 4 and "관찰" in page.inner_text("#thSteps"))
    page.fill("#thObsInput", "겹눈에 작은 렌즈가 수만 개 모여 있고 빠르게 움직이는 먹이를 놓치지 않는다")
    page.click("#thStep1Next")
    page.wait_for_timeout(220)
    check("① 관찰 → ② 질문 단계", page.locator("#thStep2").count() == 1 and page.locator("#thQChoices .th-choice").count() == 4)
    check("질문 직접 쓰기 입력칸 존재", page.locator("#thQWrite").count() == 1 and page.locator("#thQWriteBtn").count() == 1)
    page.click("#thQChoice0")
    page.wait_for_timeout(180)
    check("질문 오답 피드백", page.locator("#thQVerdict.is-bad").count() == 1)
    page.click("#thQChoice1")
    page.wait_for_timeout(180)
    check("질문 정답 피드백 + 다음 버튼", page.locator("#thQVerdict.is-good").count() == 1 and page.locator("#thStep2Next").count() == 1)
    no_overflow(page, "생각 카드 ② 질문")
    page.click("#thStep2Next")
    page.wait_for_timeout(220)
    check("③ 핵심 원리 단계", page.locator("#thStep3").count() == 1 and page.locator("#thPChoices .th-choice").count() == 4)
    page.click("#thPChoice0")
    page.wait_for_timeout(180)
    check("원리 정답 피드백", page.locator("#thPVerdict.is-good").count() == 1 and "낱눈" in page.inner_text("#thPVerdict"))
    page.click("#thStep3Next")
    page.wait_for_timeout(220)
    check("④ 응용 연결 단계", page.locator("#thStep4").count() == 1 and page.locator("#thAChoices .th-choice").count() == 4)
    page.click("#thAChoice0")
    page.wait_for_timeout(180)
    check("응용 정답 피드백 + 완성 버튼", page.locator("#thAVerdict.is-good").count() == 1 and page.locator("#thFinish").count() == 1)
    no_overflow(page, "생각 카드 ④ 응용")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "03-lasbook-think-card.png"), 2300)
    page.click("#thFinish")
    page.wait_for_timeout(260)
    check("생각 카드 완성 화면", page.locator("#thDoneView").count() == 1 and ac_view(page) == "lasThinkCard")
    th = page.evaluate("() => window.KingAcadStore.v4ThinkGet('th-01')")
    check("생각 카드 완료 기록(관찰 메모·점수·XP)", th["done"] is True and th["score"] >= 40 and "겹눈" in th["obs"] and page.evaluate("() => window.KingAcadStore.v4ThinkDoneCount()") == 1, str({k: th[k] for k in ("done", "score")}))
    page.click("#thBackList")
    page.wait_for_timeout(250)
    check("생각 카드 목록 12장", ac_view(page) == "lasThink" and page.locator("#main .cd-row").count() == 12, page.locator("#main .cd-row").count())
    no_overflow(page, "생각 카드 목록")

    # ---------- 777 독서챌린지 ----------
    page.evaluate("() => window.KingAcademy.openLas777()")
    page.wait_for_timeout(300)
    check("777 독서챌린지 화면", ac_view(page) == "las777" and page.locator("#lb777Timer").count() == 1 and page.locator("#lbStampBoard").count() == 1)
    check("7일 도장판 7칸", page.locator(".lb-stamp").count() == 7, page.locator(".lb-stamp").count())
    check("타이머 초기 07:00", page.inner_text("#lb777Clock") == "07:00", page.inner_text("#lb777Clock"))
    page.click("#lb777Start")
    page.wait_for_timeout(1350)
    check("7분 타이머 시작·작동", page.evaluate("() => window.KingAcademy.v4Timer().running") is True and page.locator("#lb777Pause").count() == 1 and page.inner_text("#lb777Clock") != "07:00", page.inner_text("#lb777Clock"))
    page.evaluate("() => { window.KingAcademy.v4Timer().startedAt = Date.now() - 7 * 60 * 1000 - 1200; }")
    page.wait_for_timeout(900)
    lbs = page.evaluate("() => window.KingAcadStore.v4LasSummary()")
    check("7분 경과 → 자동 완료·읽기 기록·도장", page.evaluate("() => window.KingAcademy.v4Timer().running") is False and lbs["todayMin"] >= 7 and lbs["stamps"] >= 1, str({k: lbs[k] for k in ("todayMin", "stamps", "streak")}))
    page.fill("#lbThoughtInput", "낱눈이 여러 조각을 동시에 봐서 빠른 움직임을 놓치지 않는다는 점이 놀랍다.")
    page.click("#lbThoughtSave")
    page.wait_for_timeout(250)
    thsaved = page.evaluate("() => window.KingAcadStore.v4LasThought(window.KingAcadStore.dateKey())")
    check("오늘의 한 줄 생각 로컬 저장", thsaved is not None and "낱눈" in thsaved["text"], str(thsaved)[:40])
    check("한 줄 생각 7칸 슬롯 표시", page.locator(".lb-thoughtrow").count() == 7, page.locator(".lb-thoughtrow").count())
    # 7일 연속 도장 배지·연속일 연동
    badge = page.evaluate("""() => {
      const S = window.KingAcadStore; const t = S.dateKey();
      for (let i = 1; i <= 6; i++) S.v4LasStamp(S.addDays(t, -i));
      window.KingAcademy.render();
      return { st: S.v4LasStreak(), on: document.getElementById('lb777Badge').className.indexOf('is-on') >= 0, txt: document.getElementById('lb777Badge').textContent };
    }""")
    check("7일 연속 도장 → 배지·연속일 연동", badge["st"]["count"] >= 7 and badge["st"]["achieved"] is True and badge["on"] is True and "배지" in badge["txt"], str(badge["st"]))
    no_overflow(page, "777 독서챌린지")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "04-lasbook-777.png"), 2400)

    # ---------- 라스북 A4 탐구 활동지 (1쪽 PDF) ----------
    page.click("#lb777Print")
    page.wait_for_timeout(300)
    check("A4 탐구 활동지 화면", ac_view(page) == "lasPrint" and page.locator(".ac-paper").count() == 1, ac_view(page))
    lpt = page.inner_text("#main")
    check("활동지 구성(요약+관찰/질문/원리/응용 빈칸+한 줄 생각+777 체크)",
          "오늘의 원리 편지 요약" in lpt and "관찰 → 질문 → 원리 → 응용" in lpt and "오늘의 한 줄 생각" in lpt and "777 독서챌린지 체크" in lpt and lpt.count("☐") >= 4)
    check("활동지 접는 정답 포함", page.locator(".lb-p-fold-ans").count() == 1 and "핵심 원리" in page.inner_text(".lb-p-fold-ans"))
    check("활동지 빈칸 줄(.ac-pline) 8줄(4단계 6 + 한 줄 생각 2)", page.locator(".ac-pline").count() == 8, page.locator(".ac-pline").count())
    no_overflow(page, "A4 탐구 활동지")
    if shots:
        pdf_path = os.path.join(SHOT_DIR, "a4-lasbook-activity.pdf")
        pages, size = make_pdf(page, pdf_path)
        check("A4 탐구 활동지 PDF 1쪽", pages == 1, "%d쪽 · %d bytes" % (pages, size))
    page.emulate_media(media="print")
    page.wait_for_timeout(200)
    check("활동지 인쇄: 상단·탭 숨김·지면 보임",
          page.evaluate("() => getComputedStyle(document.querySelector('.ac-top')).display") == "none"
          and page.evaluate("() => getComputedStyle(document.querySelector('.ac-tabbar')).display") == "none"
          and page.evaluate("() => getComputedStyle(document.querySelector('.ac-paper')).display") != "none")
    page.emulate_media(media="screen")
    page.wait_for_timeout(120)
    page.click("#lbPrintBack")
    page.wait_for_timeout(250)
    check("활동지 뒤 라스북 복귀", ac_view(page) == "lasbook", ac_view(page))

    # ---------- ② 구몬식 100% 주관식 ----------
    page.evaluate("() => window.KingAcademy.openGumon()")
    page.wait_for_timeout(300)
    check("구몬식 허브", ac_view(page) == "gumon" and page.locator("#gmSummary").count() == 1 and page.locator("#main .cd-row").count() == 13, page.locator("#main .cd-row").count())
    page.click("#gmSub-math")
    page.wait_for_timeout(220)
    check("과목 필터(수학 5세트)", page.locator("#main .cd-row").count() == 5, page.locator("#main .cd-row").count())
    no_overflow(page, "구몬식 허브")
    page.click("#gmSub-all")
    page.wait_for_timeout(180)
    page.click("#gmSet-gm-m1")
    page.wait_for_timeout(300)
    check("구몬식 풀이 화면 시작", ac_view(page) == "gumonRun" and page.locator("#gmQText").count() == 1 and page.locator("#gmCanvas").count() == 1)
    check("객관식 보기 없음(100% 주관식)", page.locator("#main .ac-option").count() == 0 and page.locator("#gmAnswer").count() == 1, page.locator("#main .ac-option").count())
    check("첫 문항 = A면 기초(345 + 278)", "345 + 278" in page.inner_text("#gmQText"), page.inner_text("#gmQText"))

    # 손글씨 캔버스: 펜 굵기·지우개·되돌리기·그리기·타임랩스 다시보기
    check("캔버스 도구(얇게·보통·굵게·지우개·되돌리기·지우기·다시보기)",
          all(page.locator(s).count() == 1 for s in ["#gmPenThin", "#gmPenMed", "#gmPenThick", "#gmEraser", "#gmUndo", "#gmClear", "#gmReplay"]))
    box = page.locator("#gmCanvas").bounding_box()
    cx0, cy0 = box["x"] + 30, box["y"] + 40
    page.mouse.move(cx0, cy0)
    page.mouse.down()
    for i in range(1, 9):
        page.mouse.move(cx0 + i * 16, cy0 + (i % 3) * 12)
        page.wait_for_timeout(25)
    page.mouse.up()
    page.wait_for_timeout(150)
    page.click("#gmPenThick")
    page.wait_for_timeout(150)
    box2 = page.locator("#gmCanvas").bounding_box()
    page.mouse.move(box2["x"] + 40, box2["y"] + 95)
    page.mouse.down()
    page.mouse.move(box2["x"] + 120, box2["y"] + 110, steps=6)
    page.mouse.move(box2["x"] + 210, box2["y"] + 90, steps=6)
    page.mouse.up()
    page.wait_for_timeout(150)
    gstate = page.evaluate("""() => { const g = window.KingAcademy.gumonUI(); const c = document.getElementById('gmCanvas'); return { strokes: g.strokes.length, pts: g.strokes.reduce((n, s) => n + s.points.length, 0), penW: g.penW, img: c.toDataURL().length }; }""")
    check("터치·마우스 손글씨 그리기(획·점 기록)", gstate["strokes"] >= 2 and gstate["pts"] >= 10 and gstate["img"] > 2000, str({k: gstate[k] for k in ("strokes", "pts", "img")}))
    check("펜 굵기 변경(굵게)", gstate["penW"] == 7, gstate["penW"])
    page.click("#gmUndo")
    page.wait_for_timeout(150)
    check("되돌리기 → 획 1개 감소·캔버스 유지", page.evaluate("() => window.KingAcademy.gumonUI().strokes.length") == gstate["strokes"] - 1)
    # 다시 한 획 그려서 2획 상태로
    box3 = page.locator("#gmCanvas").bounding_box()
    page.mouse.move(box3["x"] + 60, box3["y"] + 100)
    page.mouse.down()
    page.mouse.move(box3["x"] + 160, box3["y"] + 112, steps=5)
    page.mouse.up()
    page.wait_for_timeout(120)
    page.click("#gmEraser")
    page.wait_for_timeout(120)
    check("지우개 모드 토글", page.evaluate("() => window.KingAcademy.gumonUI().eraser") is True)
    page.click("#gmPenMed")
    page.wait_for_timeout(120)
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "05-gumon-canvas.png"), 2500)
    page.click("#gmReplay")
    page.wait_for_timeout(120)
    replay_running = page.evaluate("() => window.KingAcademy.gumonUI().replay")
    page.wait_for_function("() => { const g = window.KingAcademy.gumonUI(); return g && g.replay === false && g.replayFrame >= 1; }", timeout=8000)
    page.wait_for_timeout(150)
    rstate = page.evaluate("() => { const g = window.KingAcademy.gumonUI(); return { frame: g.replayFrame, label: document.getElementById('gmReplayLabel').textContent, img: document.getElementById('gmCanvas').toDataURL().length }; }")
    check("풀이 과정 다시보기(타임랩스 재생) 동작", replay_running is True and rstate["frame"] >= 1 and "다시보기 완료" in rstate["label"] and rstate["img"] > 2000, str(rstate)[:80])
    no_overflow(page, "구몬식 손글씨 풀이")

    # 주관식 채점 → 오답 즉시 정정 → 완료
    page.fill("#gmAnswer", "623")
    page.click("#gmSubmit")
    page.wait_for_timeout(200)
    check("주관식 정답 채점(623)", page.locator("#gmVerdict.is-good").count() == 1 and page.locator("#gmWhy").count() == 1, page.inner_text("#gmVerdict")[:30].replace("\n", " "))
    page.click("#gmNext")
    page.wait_for_timeout(220)
    check("다음 문항(512 + 199) 진행", "512 + 199" in page.inner_text("#gmQText"), page.inner_text("#gmQText"))
    page.fill("#gmAnswer", "000")
    page.click("#gmSubmit")
    page.wait_for_timeout(200)
    check("오답 → 그 자리에서 즉시 정정 칸 표시", page.locator("#gmVerdict.is-bad").count() == 1 and page.locator("#gmFixInput").count() == 1 and page.locator("#gmFixSubmit").count() == 1)
    page.fill("#gmFixInput", "111")
    page.click("#gmFixSubmit")
    page.wait_for_timeout(200)
    check("정정 오답 → 힌트·재시도 안내", page.locator("#gmFixInput").count() == 1 and "시도 1회" in page.inner_text("#gmFixMsg") and page.locator("#gmHintText").count() == 1, page.inner_text("#gmFixMsg"))
    page.fill("#gmFixInput", "711")
    page.click("#gmFixSubmit")
    page.wait_for_timeout(200)
    check("정정 성공 → 고쳤어요 표시·해설", page.locator("#gmVerdict.is-good").count() == 1 and page.locator("#gmFixed").count() == 1 and "고쳤어요" in page.inner_text("#gmVerdict"), page.inner_text("#gmVerdict")[:30].replace("\n", " "))
    check("정정 횟수 기록(corrected=1)", page.evaluate("() => window.KingAcademy.gumonUI().corrected") == 1)
    page.click("#gmNext")
    page.wait_for_timeout(200)
    for i in range(4):
        ginfo = page.evaluate("() => { const g = window.KingAcademy.gumonUI(); return { idx: g.idx, ans: g.items[g.idx].item.answer, done: g.done }; }")
        if ginfo["done"]:
            break
        page.fill("#gmAnswer", ginfo["ans"])
        page.click("#gmSubmit")
        page.wait_for_timeout(150)
        page.click("#gmNext")
        page.wait_for_timeout(150)
    check("6문항 세트 완료 → 데일리 코치 카드", ac_view(page) == "gumonRun" and page.locator("#gmCoach").count() == 1 and page.locator("#gmCoachLine").count() == 1, ac_view(page))
    fixed_items = {"idx": 0, "ans": ""}
    coach_line = page.inner_text("#gmCoachLine")
    check("데일리 코치 한 마디 표시", len(coach_line) > 20 and "팁" in coach_line, coach_line[:44])
    grec = page.evaluate("() => window.KingAcadStore.v4GumonGet('gm-m1')")
    check("세트 기록 저장(정답률 83점·정정 1·완료)", grec["done"] is True and grec["best"] == 83 and grec["corrected"] == 1 and grec["tries"] == 1, str(grec))
    check("고친 문항 목록 표시", page.locator("#gmFixedList").count() == 1 and "711" in page.inner_text("#gmFixedList"), "")
    no_overflow(page, "구몬식 코치 카드")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "06-gumon-coach.png"), 2100)

    # A4 주관식 드릴 학습지 (1쪽 PDF)
    page.click("#gmToPrint")
    page.wait_for_timeout(300)
    check("A4 주관식 드릴 학습지 화면", ac_view(page) == "gumonPrint" and page.locator(".ac-paper").count() == 1, ac_view(page))
    gpt = page.inner_text("#main")
    check("보기 없는 주관식 6문항(A면 3·B면 3)",
          page.locator(".gm-pq").count() == 6 and "보기 없이 직접 쓰기" in gpt and "1) " not in gpt and "A1" in gpt and "B3" in gpt, page.locator(".gm-pq").count())
    check("작은 정답 접어보기 포함", page.locator("#gmFoldAns").count() == 1 and "623" in page.inner_text("#gmFoldAns") and "711" in page.inner_text("#gmFoldAns"))
    no_overflow(page, "A4 주관식 학습지")
    if shots:
        pdf_path = os.path.join(SHOT_DIR, "a4-gumon-drill.pdf")
        pages, size = make_pdf(page, pdf_path)
        check("A4 주관식 학습지 PDF 1쪽", pages == 1, "%d쪽 · %d bytes" % (pages, size))
    page.emulate_media(media="print")
    page.wait_for_timeout(200)
    check("주관식 학습지 인쇄: 지면 보임·두 단",
          page.evaluate("() => getComputedStyle(document.querySelector('.ac-paper')).display") != "none"
          and page.evaluate("() => getComputedStyle(document.querySelector('.gm-pgrid')).columnCount") == "2",
          page.evaluate("() => getComputedStyle(document.querySelector('.gm-pgrid')).columnCount"))
    page.emulate_media(media="screen")
    page.wait_for_timeout(120)

    # ---------- ③ 말뼈사전 ----------
    page.evaluate("() => window.KingAcademy.openOngri()")
    page.wait_for_timeout(300)
    check("온리원 2026 신규 2종 허브", ac_view(page) == "ongri" and page.locator("#ogWordCard").count() == 1 and page.locator("#ogMetaCard").count() == 1)
    no_overflow(page, "온리원 2종 허브")
    page.click("#ogWordbook")
    page.wait_for_timeout(300)
    check("말뼈사전 화면·54개 목록", ac_view(page) == "wordbook" and page.locator("#wbList .wb-row").count() == 54, page.locator("#wbList .wb-row").count())
    page.fill("#wbSearch", "분수")
    page.wait_for_timeout(250)
    n_search = page.locator("#wbList .wb-row").count()
    check("말뼈사전 검색(분수 → 4개 이상)", n_search >= 4 and "분수" in page.inner_text("#wbList"), n_search)
    page.fill("#wbSearch", "")
    page.wait_for_timeout(200)
    page.click("#wbSub-sci")
    page.wait_for_timeout(250)
    check("과목 필터(과학 11개)", page.locator("#wbList .wb-row").count() == 11, page.locator("#wbList .wb-row").count())
    no_overflow(page, "말뼈사전 목록(과학)")
    page.click("#wbRow-wb-23")
    page.wait_for_timeout(250)
    check("사전 상세: 낱말·한자·뜻·예문·원리 힌트",
          page.locator("#wbDetail").count() == 1 and "파동" in page.inner_text("#wbDetailWord") and "波動" in page.inner_text("#wbDetail")
          and "흔들림" in page.inner_text("#wbMeaning") and page.locator("#wbHint").count() == 1 and page.locator("#wbExample").count() == 1)
    check("한자 부수·원리 뼈대(글자별 풀이)", page.locator("#wbParts .wb-part").count() == 2 and "물결 파" in page.inner_text("#wbParts") and "움직일 동" in page.inner_text("#wbParts"), page.inner_text("#wbParts")[:40].replace("\n", " "))
    page.evaluate("() => { window.__spoken = []; }")
    page.click("#wbSpeak")
    page.wait_for_timeout(150)
    wsp = page.evaluate("() => window.__spoken[window.__spoken.length - 1] || null")
    check("뜻 듣기(TTS) 호출", wsp is not None and wsp["lang"] == "ko-KR" and "파동" in wsp["text"], str(wsp)[:60])
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "07-wordbook.png"), 2400)
    page.click("#wbQuiz")
    page.wait_for_timeout(300)
    check("관련 문제 풀기 연결", ac_view(page) == "quiz" and page.evaluate("() => window.KingAcademy.run().items.length") >= 1)
    page.click("#acQuizQuit")
    page.wait_for_timeout(200)

    # 퀴즈 화면 어휘 칩 → 말뼈사전 진입 연동
    hit = page.evaluate("""() => {
      const A = window.KingAcademy, pool = A.pool();
      for (const it of pool) {
        const hits = window.KingV4.matchWords(it.q + ' ' + (it.why || ''), 2);
        if (hits.length) { A.startQuiz([it], '말뼈 연동 확인', 'practice'); return { id: it.id, word: hits[0].word, wid: hits[0].id }; }
      }
      return null;
    }""")
    page.wait_for_timeout(250)
    has_chip = page.locator("#acQVoca").count() == 1 and page.locator("#acQVoca0").count() == 1
    chip_text = page.inner_text("#acQVoca0") if has_chip else ""
    check("퀴즈 화면 어휘 클릭 칩 표시", hit is not None and has_chip and hit["word"] in chip_text, "%s → %s" % (hit, chip_text))
    page.click("#acQVoca0")
    page.wait_for_timeout(280)
    check("퀴즈 어휘 칩 → 말뼈사전 상세 진입", ac_view(page) == "wordbook" and page.locator("#wbDetail").count() == 1 and page.locator("#wbDetailWord").count() == 1 and hit["word"] in page.inner_text("#wbDetailWord"), page.inner_text("#wbDetailWord") if page.locator("#wbDetailWord").count() else "")
    # 단원 화면 말뼈 연동 확인(과학 개념 카드 등)
    unit_words = page.evaluate("""() => {
      const A = window.KingAcademy;
      const hits = window.KingV4.matchWords(window.KING_ACADEMY.sci.units.map(u => (u.concepts || []).map(c => c.title + ' ' + c.body).join(' ') + ' ' + (u.summary || '')).join(' '), 4);
      return hits.length;
    }""")
    if unit_words:
        page.evaluate("() => { window.KingAcademy.__ui.subject = 'sci'; window.KingAcademy.__ui.unit = null; window.KingAcademy.__ui.view = 'unit'; window.KingAcademy.render(); }")
        page.wait_for_timeout(250)
        check("단원 화면 ‘이 단원 말뼈’ 어휘 칩", page.locator("#acUnitWords").count() == 1 and page.locator("#acUnitWords .v4-wchip").count() >= 1)

    # ---------- ③ 메타인지 핀셋 코치 ----------
    quiz_ids = page.evaluate("""() => {
      const A = window.KingAcademy, pool = A.pool();
      const picks = [];
      for (const it of pool) {
        if (it.subject === 'sci' && it.choices && it.choices.length === 4) picks.push(it);
        if (picks.length >= 3) break;
      }
      window.__metaQuiz = picks.map(p => p.id);
      A.startQuiz(picks, '핀셋 코치 확인', 'practice');
      return window.__metaQuiz;
    }""")
    page.wait_for_timeout(280)
    # 1번: 틀리게 → 실수
    q1a = page.evaluate("() => window.KingAcademy.run().items[0].answer")
    page.click("#acOpt%d" % ((q1a + 1) % 4))
    page.wait_for_timeout(220)
    check("오답 시 문제 아래 핀셋 코치 등장", page.locator("#acVerdict.is-bad").count() == 1 and page.locator("#metaAskInline").count() == 1 and page.locator("#metaSlipInline").count() == 1 and page.locator("#metaUnknownInline").count() == 1)
    page.click("#metaSlipInline")
    page.wait_for_timeout(250)
    m1 = page.evaluate("(id) => window.KingAcadStore.v4MetaForItem(id)", quiz_ids[0])
    check("실수 분류 기록 + 즉시 처방 표시", m1 is not None and m1["type"] == "slip" and page.locator("#metaRxInline").count() == 1 and "처방" in page.inner_text("#metaRxInline"), str(m1)[:70])
    page.click("#acQuizNext")
    page.wait_for_timeout(200)
    # 2번: 틀리게 → 진짜 모름
    q2a = page.evaluate("() => window.KingAcademy.run().items[1].answer")
    page.click("#acOpt%d" % ((q2a + 1) % 4))
    page.wait_for_timeout(200)
    page.click("#metaUnknownInline")
    page.wait_for_timeout(250)
    m2 = page.evaluate("(id) => window.KingAcadStore.v4MetaForItem(id)", quiz_ids[1])
    check("진짜 모름 분류 기록", m2 is not None and m2["type"] == "unknown", str(m2)[:70])
    page.click("#acQuizNext")
    page.wait_for_timeout(200)
    # 3번: 틀리게 → 분류하지 않고 넘김
    q3a = page.evaluate("() => window.KingAcademy.run().items[2].answer")
    page.click("#acOpt%d" % ((q3a + 1) % 4))
    page.wait_for_timeout(200)
    page.click("#acQuizNext")
    page.wait_for_timeout(280)
    check("결과 화면 도달·오답 3개", ac_view(page) == "result" and page.evaluate("() => window.KingAcademy.result().wrong.length") == 3, ac_view(page))
    check("결과 화면 오답마다 핀셋 코치 상자", page.locator("#metaAsk0").count() == 1 and page.locator("#metaAsk1").count() == 1 and page.locator("#metaAsk2").count() == 1)
    check("결과 화면에 기존 분류 표시(실수/진짜 모름 처방)", page.locator("#metaAsk0 .meta-btn.is-on").count() == 1 and page.locator("#metaRx0").count() == 1 and page.locator("#metaRx1").count() == 1 and page.locator("#metaRx2").count() == 0)
    page.click("#metaUnknown2")
    page.wait_for_timeout(250)
    m3 = page.evaluate("(id) => window.KingAcadStore.v4MetaForItem(id)", quiz_ids[2])
    check("결과 화면에서 미분류 오답 분류", m3 is not None and m3["type"] == "unknown" and page.locator("#metaRx2").count() == 1)
    no_overflow(page, "결과 화면(핀셋 코치)")
    page.click("#acToMeta")
    page.wait_for_timeout(300)
    check("핀셋 코치 화면", ac_view(page) == "meta" and page.locator("#metaSummary").count() == 1, ac_view(page))
    ms = page.evaluate("() => window.KingAcadStore.v4MetaStats()")
    check("분류별 통계(총 3 · 실수 1 · 진짜 모름 2)", ms["total"] == 3 and ms["slip"] == 1 and ms["unknown"] == 2 and ms["slipRate"] == 33 and ms["unknownRate"] == 67, str({k: ms[k] for k in ("total", "slip", "unknown", "slipRate", "unknownRate")}))
    check("맞춤 처방 카드 2종(실수 팁·진짜 모름 팁)", page.locator("#metaRxSlip .meta-tips li").count() >= 3 and page.locator("#metaRxUnknown .meta-tips li").count() >= 3 and page.locator("#metaRxSlip").inner_text().count("팁") >= 0)
    check("약점 우선순위 표시", page.locator("#metaPriority .meta-pri").count() >= 1 and "우선순위" in page.inner_text("#metaPriority"), page.locator("#metaPriority .meta-pri").count())
    check("최근 분류 기록 3건", page.locator("#metaLog .meta-logrow").count() == 3, page.locator("#metaLog .meta-logrow").count())
    no_overflow(page, "핀셋 코치")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "08-meta-coach.png"), 2600)
    # 처방 → 개뼈노트 연결
    page.click("#metaRxGaeb")
    page.wait_for_timeout(280)
    check("처방 ‘개뼈노트로 정리’ 연결", ac_view(page) == "gaeb", ac_view(page))
    # 처방 → 약점 클리닉 연결
    page.evaluate("() => window.KingAcademy.openMeta()")
    page.wait_for_timeout(280)
    has_spot = page.locator("#metaRxClinic").count() == 1
    page.click("#metaRxClinic")
    page.wait_for_timeout(300)
    check("처방 ‘약점 클리닉’ 연결", has_spot and ac_view(page) == "clinic", ac_view(page))
    no_overflow(page, "약점 클리닉 연결 화면")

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
    page.goto(base + "academy/#lasbook", wait_until="load")
    page.wait_for_function("window.KingAcademy && document.querySelector('#main .view')")
    page.wait_for_timeout(350)
    check("데스크톱 해시 진입(#lasbook)", ac_view(page) == "lasbook", ac_view(page))
    no_overflow(page, "데스크톱 라스북 허브")
    page.evaluate("() => window.KingAcademy.openLetter('lb-03')")
    page.wait_for_timeout(250)
    check("데스크톱 원리 편지", ac_view(page) == "lasLetter" and "벌집" in page.inner_text("#lbTitle"))
    no_overflow(page, "데스크톱 원리 편지")
    page.evaluate("() => window.KingAcademy.startThink('th-03')")
    page.wait_for_timeout(250)
    no_overflow(page, "데스크톱 생각 카드")
    page.evaluate("() => window.KingAcademy.openLas777()")
    page.wait_for_timeout(250)
    no_overflow(page, "데스크톱 777 독서챌린지")
    page.evaluate("() => { window.KingAcademy.__ui.view = 'lasPrint'; window.KingAcademy.render(); }")
    page.wait_for_timeout(250)
    check("데스크톱 A4 탐구 활동지", ac_view(page) == "lasPrint" and page.locator(".ac-paper").count() == 1)
    no_overflow(page, "데스크톱 A4 탐구 활동지")
    page.evaluate("() => window.KingAcademy.openGumon()")
    page.wait_for_timeout(250)
    no_overflow(page, "데스크톱 구몬식 허브")
    page.evaluate("() => window.KingAcademy.startGumon('gm-e2')")
    page.wait_for_timeout(250)
    check("데스크톱 구몬식 풀이(영어·숫자와 요일)", ac_view(page) == "gumonRun" and page.locator("#gmCanvas").count() == 1 and page.locator("#main .ac-option").count() == 0)
    no_overflow(page, "데스크톱 구몬식 풀이")
    page.evaluate("() => window.KingAcademy.openGumonPrint('gm-e2')")
    page.wait_for_timeout(250)
    check("데스크톱 A4 주관식 학습지", ac_view(page) == "gumonPrint" and page.locator(".ac-paper").count() == 1 and page.locator(".gm-pq").count() == 6)
    no_overflow(page, "데스크톱 A4 주관식 학습지")
    page.evaluate("() => window.KingAcademy.openOngri()")
    page.wait_for_timeout(250)
    no_overflow(page, "데스크톱 온리원 2종 허브")
    page.evaluate("() => window.KingAcademy.openWordbook('all', 'wb-11', '')")
    page.wait_for_timeout(250)
    check("데스크톱 말뼈사전 상세", ac_view(page) == "wordbook" and page.locator("#wbDetail").count() == 1 and "분수" in page.inner_text("#wbDetailWord"))
    no_overflow(page, "데스크톱 말뼈사전")
    page.evaluate("() => window.KingAcademy.openMeta()")
    page.wait_for_timeout(250)
    check("데스크톱 핀셋 코치", ac_view(page) == "meta" and page.locator("#metaRx").count() == 1)
    no_overflow(page, "데스크톱 핀셋 코치")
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

    for path in ["", "academy/", "academy/js/data-v4.js", "academy/js/v4.js", "academy/js/app.js",
                 "academy/css/academy.css", "academy/sw.js", "sw.js"]:
        code, size = http_status(base + path + ("&" if "?" in path else "?") + "v4check=1")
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
