#!/usr/bin/env python3
"""킹링고 v35(2문항 2027 영어교육 계획서) 로컬/라이브 점검
  · 아이폰 390×844 + 데스크톱 1440×900, HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · 서비스 워커 캐시 kinglingo-v35 · js/nexple35.js 서빙·precache
  · 홈 진입 카드(오늘 배너 #nx35TodayBanner · 더 배우기 타일) — 영수증 계산기 없음
  · Q1(초등·중등·고등·성인) → Q2(기초·입문 / 말하기·회화 유창성 / 내신·서술형·어휘 강화) → 즉시 계획서
  · 4×3=12개 조합 모두 다른 3·6·12개월 계획 카드 · 추천 주간 루틴 7일 · 핵심 코너 6
  · 실제 코너 이동(통합 편성표·말해보카·서술형 문법·MRI 진단·리얼딜·EWA 리더 + 추가 코너)
  · localStorage 저장·복원 · 다시 만들기 · 해시 진입 #nexple35
  · A4 1쪽 계획서 인쇄 미리보기 + PDF 렌더 확인
사용:
  python3 tools/v35_live_check.py                 # 로컬(저장소를 직접 서빙)
  python3 tools/v35_live_check.py --live          # 깃허브 페이지 라이브
  python3 tools/v35_live_check.py --live --shots  # 라이브에서 downloads/kinglingo-v35/ 대표 2장 + A4 PDF 저장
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
LOCAL_PORT = int(os.environ.get("V35_PORT", "8805"))
SHOT_DIR = os.environ.get("LINGO_V35_SHOT_OUT", "/workspace/downloads/kinglingo-v35")
IPHONE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
             "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")

STAGES = [("elem", "초등"), ("middle", "중등"), ("high", "고등"), ("adult", "성인")]
GOALS = [("foundation", "기초·입문"), ("speaking", "말하기·회화 유창성"), ("exam", "내신·서술형·어휘 강화")]

TTS_INIT_JS = r"""
window.SpeechSynthesisUtterance = function (t) {
  this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; this.onend = null; this.onerror = null;
};
(function () {
  var stub = {
    cancel: function () {},
    speak: function (u) { setTimeout(function () { if (u.onend) u.onend(); }, 60); },
    getVoices: function () { return [{ lang: 'en-US', name: 'Test EN', localService: true }, { lang: 'ko-KR', name: 'Test KO', localService: true }]; },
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
        if (!scrollable) bad.push((el.tagName + '.' + (el.getAttribute('class') || '')).slice(0, 70) + ' right=' + Math.round(r.right));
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


def tall_shot(page, path, max_h=5600, width=390):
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
    if PdfReader:
        try:
            return len(PdfReader(path).pages)
        except Exception:  # noqa: BLE001
            return -1
    return -1


def pdf_text(path):
    if not PdfReader:
        return ""
    try:
        return "\n".join((pg.extract_text() or "") for pg in PdfReader(path).pages)
    except Exception:  # noqa: BLE001
        return ""


def pdf_compact(path):
    return "".join(pdf_text(path).split())


def reset_app(page):
    page.evaluate("""() => {
      window.KingStore.resetAll();
      if (window.KingNexple35) window.KingNexple35.reset();
      window.KingApp.__ui.view = 'today';
      window.KingApp.render();
    }""")
    page.wait_for_timeout(300)


def pick(page, stage, goal):
    page.evaluate("""([s, g]) => {
      window.KingNexple35.pickStage(s);
      window.KingNexple35.pickGoal(g);
    }""", [stage, goal])
    page.wait_for_timeout(160)


def open_v35(page):
    page.evaluate("() => window.KingApp.openNexple35()")
    page.wait_for_timeout(300)


def saved_plan(page):
    return page.evaluate("""() => {
      try { const raw = JSON.parse(localStorage.getItem('kinglingo.state.v1') || '{}'); return raw.nexple35 || null; }
      catch (e) { return null; }
    }""")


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

    # ===== 자산 · 캐시 · 스크립트 =====
    assets = page.evaluate("""async () => {
      const list = ['./', './index.html', './css/styles.css', './js/nexple35.js', './js/store.js', './js/app.js', './sw.js'];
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
    check("[iPhone] sw.js 캐시 kinglingo-v35 · nexple35 precache",
          'kinglingo-v35' in sw_txt and './js/nexple35.js' in sw_txt and 'kinglingo-v34' not in sw_txt,
          [l for l in sw_txt.split("\n") if "CACHE_NAME" in l][:1])
    check("[iPhone] index.html nexple35 스크립트 · malhae34 뒤",
          './js/nexple35.js' in idx_txt and idx_txt.index('./js/malhae34.js') < idx_txt.index('./js/nexple35.js') < idx_txt.index('./js/store.js'))
    check("[iPhone] 페이지 타이틀 킹링고", "킹링고" in page.title(), page.title())

    # ===== 홈 진입 카드 =====
    reset_app(page)
    check("[iPhone] 오늘 홈 — v35 단독 배너 카드",
          page.locator("#nx35TodayBanner").count() == 1
          and "2문항 2027 영어교육 계획서" in page.inner_text("#nx35TodayBanner")
          and "2문항만 고르면" in page.inner_text("#nx35TodayBanner"))
    tile = page.locator(".feature-tile", has_text="2문항 2027 영어교육 계획서")
    check("[iPhone] 더 배우기 — v35 타일 · 기존 v34 타일 보존",
          tile.count() == 1 and "연락처 없이 2문항" in tile.inner_text()
          and page.locator(".feature-tile", has_text="말해보카 어휘·리그").count() == 1,
          tile.inner_text() if tile.count() else "")
    check("[iPhone] 영수증 계산기 없음 (v35는 계획서 단독)",
          "영수증" not in page.inner_text("#main") and page.evaluate("() => !window.KING_NEXPLE35 || !/영수증|receipt/i.test(JSON.stringify(window.KING_NEXPLE35.CORNERS))"))
    overflow(page, "[iPhone] 오늘 홈")

    # ===== 진입 → Q1 → Q2 =====
    page.click("#nx35TodayBanner")
    page.wait_for_timeout(360)
    check("[iPhone] v35 진입 — Q1 4선택지 · Q2 숨김 · 연락처 없음 안내",
          page.evaluate("() => window.KingApp.__ui.view") == "nexple35"
          and page.evaluate("() => window.KingNexple35.debug().step") == "q1"
          and page.locator("#n5Q1").count() == 1 and page.locator("#n5Q2").count() == 0
          and page.locator(".nx-opt-stage").count() == 4
          and page.locator("#n5Stage-elem").count() == 1 and page.locator("#n5Stage-middle").count() == 1
          and page.locator("#n5Stage-high").count() == 1 and page.locator("#n5Stage-adult").count() == 1
          and page.locator(".nx-opt-goal").count() == 0
          and "연락처는 받지 않아요" in page.inner_text(".nx-honest")
          and "localStorage" in page.inner_text(".nx-honest"))
    overflow(page, "[iPhone] Q1")
    page.click("#n5Stage-elem")
    page.wait_for_timeout(320)
    check("[iPhone] Q1 초등 선택 → Q2 열림 — 목표 3선택지 · Q1 답변 표시",
          page.evaluate("() => window.KingNexple35.debug().step") == "q2"
          and page.locator("#n5Q2").count() == 1 and page.locator(".nx-opt-goal").count() == 3
          and page.locator("#n5Goal-foundation").count() == 1 and page.locator("#n5Goal-speaking").count() == 1
          and page.locator("#n5Goal-exam").count() == 1
          and "초등" in page.inner_text(".nx-q-picked") and page.locator("#n5BackQ1").count() == 1
          and (saved_plan(page) or {}).get("stage") is None)
    overflow(page, "[iPhone] Q2")
    page.click("#n5BackQ1")
    page.wait_for_timeout(260)
    check("[iPhone] Q1로 돌아가기 — Q2 닫힘",
          page.evaluate("() => window.KingNexple35.debug().step") == "q1"
          and page.locator("#n5Q2").count() == 0 and page.locator("#n5Q1").count() == 1)
    page.click("#n5Stage-elem")
    page.wait_for_timeout(260)
    page.click("#n5Goal-foundation")
    page.wait_for_timeout(380)
    plan = page.evaluate("() => window.KING_NEXPLE35.planFor('elem','foundation')")
    check("[iPhone] 결과 — 3·6·12개월 계획 카드 3장 · 제목·태그·하루 분량",
          page.evaluate("() => window.KingNexple35.debug().step") == "result"
          and page.inner_text("#n5ResultTitle") == plan["title"]
          and page.inner_text("#n5ResultSub") == plan["summary"]
          and page.locator(".nx-phase").count() == 3
          and page.locator("#n5Phase-m3").count() == 1 and page.locator("#n5Phase-m6").count() == 1
          and page.locator("#n5Phase-m12").count() == 1
          and "초등" in page.inner_text("#n5ResultTags")
          and "기초·입문" in page.inner_text("#n5ResultTags")
          and plan["daily"] in page.inner_text("#n5ResultTags"))
    check("[iPhone] 결과 — 추천 주간 루틴 7일 · 핵심 코너 6 + 추가 3 · 인쇄/다시 만들기",
          page.locator(".nx-week-row").count() == 7
          and page.locator(".nx-corner").count() == 6 + len(plan["extras"])
          and all(page.locator("#n5Go-" + c).count() == 1 for c in ["schedule", "malhae", "grammar", "mri", "realdeal", "ewa"])
          and page.locator("#n5Go-phonics").count() == 1 and page.locator("#n5Go-steady").count() == 1
          and page.locator("#n5Go-egg").count() == 1
          and page.locator("#n5PrintBtn").count() == 1 and page.locator("#n5Remake").count() == 1
          and "참고안" in page.inner_text("#n5Honest") and "개인에 따라" in page.inner_text("#n5Honest"))
    sp = saved_plan(page)
    check("[iPhone] localStorage 저장 — nexple35 stage·goal·at·history",
          sp and sp.get("stage") == "elem" and sp.get("goal") == "foundation" and bool(sp.get("at"))
          and len(sp.get("history") or []) == 1
          and "저장됨" in page.inner_text("#n5SavedNote"), sp)
    overflow(page, "[iPhone] 계획서 결과")
    if shots:
        page.wait_for_timeout(2900)  # 저장 토스트가 사라진 뒤 깔끔하게 캡처
        tall_shot(page, os.path.join(SHOT_DIR, "01-plan-2q-result.png"), 5600)

    # ===== 4×3 = 12개 조합 =====
    combo_bad, titles = [], []
    for sid, sko in STAGES:
        for gid, gko in GOALS:
            pick(page, sid, gid)
            info = page.evaluate("""([s, g]) => {
              const p = window.KING_NEXPLE35.planFor(s, g);
              const d = window.KingNexple35.debug();
              return {
                title: document.getElementById('n5ResultTitle') ? document.getElementById('n5ResultTitle').textContent : '',
                want: p.title, step: d.step, key: d.planKey,
                phases: document.querySelectorAll('.nx-phase').length,
                week: document.querySelectorAll('.nx-week-row').length,
                corners: document.querySelectorAll('.nx-corner').length,
                tags: document.getElementById('n5ResultTags') ? document.getElementById('n5ResultTags').textContent : '',
                stage: d.stage, goal: d.goal, extras: p.extras.length
              };
            }""", [sid, gid])
            sp2 = saved_plan(page)
            ok = (info["step"] == "result" and info["key"] == sid + "-" + gid and info["title"] == info["want"]
                  and info["phases"] == 3 and info["week"] == 7 and info["corners"] == 6 + info["extras"]
                  and sko in info["tags"] and gko in info["tags"]
                  and sp2 and sp2.get("stage") == sid and sp2.get("goal") == gid)
            if not ok:
                combo_bad.append(sid + "-" + gid + ":" + str(info))
            titles.append(info["title"])
    check("[iPhone] 4×3=12개 조합 모두 계획서 생성·저장 — 조합마다 다른 제목",
          not combo_bad and len(set(titles)) == 12, combo_bad[:2] or len(set(titles)))
    check("[iPhone] 저장 역사 최근 10건 유지", len(saved_plan(page).get("history") or []) == 10)
    overflow(page, "[iPhone] 12번째 조합(성인·내신)")

    # ===== 실제 코너 이동 =====
    pick(page, "elem", "foundation")
    open_v35(page)
    nav = [
        ("n5Go-schedule", "schedule33", "KingSchedule33", "view", "overview"),
        ("n5Go-malhae", "malhae34", "KingMalhae34", "tab", "vocab"),
        ("n5Go-grammar", "grammar", None, None, None),
        ("n5Go-mri", "grammarMri", None, None, None),
        ("n5Go-realdeal", "realdeal33", "KingRealDeal33", "view", "hub"),
        ("n5Go-ewa", "ewa32", "KingEwa32", "view", "reader"),
        ("n5Go-phonics", "april32", "KingApril32", "view", "phonics"),
        ("n5Go-steady", "steady31", "KingSteady31", "view", "hub"),
        ("n5Go-egg", "egg", None, None, None),
        ("n5PhaseGo-m3-malhae", "malhae34", None, None, None),
        ("n5WeekGo-0", "april32", "KingApril32", "view", "phonics"),
    ]
    nav_bad = []
    for dom_id, view, mod, key, val in nav:
        open_v35(page)
        if page.locator("#" + dom_id).count() != 1:
            nav_bad.append(dom_id + ":missing")
            continue
        page.click("#" + dom_id)
        page.wait_for_timeout(280)
        got = page.evaluate("() => window.KingApp.__ui.view")
        if got != view:
            nav_bad.append(dom_id + ":view=" + str(got))
            continue
        if mod:
            dv = page.evaluate("(m) => window[m] && window[m].debug ? window[m].debug() : null", mod)
            if not dv or dv.get(key) != val:
                nav_bad.append(dom_id + ":dbg=" + str(dv and dv.get(key)))
    check("[iPhone] 코너 바로가기 — 6개 핵심 + 추가 + 단계 칩 + 주간 버튼이 실제 화면으로 이동",
          not nav_bad, nav_bad[:4])
    # 다른 조합의 추가 코너
    pick(page, "middle", "speaking")
    nav2 = [("n5Go-crew", "crew29", "KingCrew29", "view", "hub"),
            ("n5Go-podo", "podo27", "KingPodo27", "view", "hub"),
            ("n5Go-speak26", "speak26", None, None, None),
            ("n5Go-ringle", "ringle", None, None, None),
            ("n5Go-elea", "elea28", "KingElea28", "view", "hub"),
            ("n5Go-output", "output", None, None, None)]
    nav2_bad = []
    for dom_id, view, mod, key, val in nav2:
        open_v35(page)
        if page.locator("#" + dom_id).count() != 1:
            nav2_bad.append(dom_id + ":missing")
            continue
        page.click("#" + dom_id)
        page.wait_for_timeout(260)
        got = page.evaluate("() => window.KingApp.__ui.view")
        if got != view:
            nav2_bad.append(dom_id + ":view=" + str(got))
            continue
        if mod:
            dv = page.evaluate("(m) => window[m] && window[m].debug ? window[m].debug() : null", mod)
            if not dv or dv.get(key) != val:
                nav2_bad.append(dom_id + ":dbg=" + str(dv and dv.get(key)))
    pick(page, "elem", "exam")
    open_v35(page)
    page.click("#n5Go-kessam")
    page.wait_for_timeout(260)
    got_k = page.evaluate("() => window.KingApp.__ui.view")
    open_v35(page)
    page.click("#n5Go-habit")
    page.wait_for_timeout(260)
    got_h = page.evaluate("() => window.KingApp.__ui.view")
    check("[iPhone] 중등·말하기 추가 코너 6 + 초등·내신(케쌤·습관 리포트) 이동",
          not nav2_bad and got_k == "kessam" and got_h == "grammarHabit", nav2_bad[:3] + [got_k, got_h])

    # ===== A4 1쪽 계획서 인쇄 + PDF =====
    pick(page, "elem", "foundation")
    open_v35(page)
    page.click("#n5PrintBtn")
    page.wait_for_timeout(400)
    check("[iPhone] A4 인쇄 미리보기 — 3단계·주간 7일·코너 체크리스트 9·나만의 기록 3줄",
          page.evaluate("() => window.KingApp.__ui.view") == "nexple35Print"
          and page.evaluate("() => document.body.getAttribute('data-screen')") == "nexple35Print"
          and page.locator("#n5Paper").count() == 1
          and page.inner_text("#n5PaperTitle") == "2027 영어교육 계획서"
          and page.inner_text("#n5PaperSub") == plan["title"]
          and "초등" in page.inner_text("#n5PaperMeta") and "기초·입문" in page.inner_text("#n5PaperMeta")
          and page.locator(".nx-p-phase").count() == 3 and page.locator(".nx-p-week-row").count() == 7
          and page.locator(".nx-p-corner").count() == 6 + len(plan["extras"])
          and page.locator(".nx-p-note-line").count() == 3
          and page.locator("#n5PrintDo").count() == 1 and page.locator("#n5PrintBack").count() == 1)
    overflow(page, "[iPhone] A4 인쇄 미리보기")
    if shots:
        page.screenshot(path=os.path.join(SHOT_DIR, "raw-a4-plan-preview.png"))
    page.emulate_media(media="print")
    page.wait_for_timeout(220)
    pr = page.evaluate("""() => {
      const g = (s) => { const n = document.querySelector(s); return n ? getComputedStyle(n).display : null; };
      return { topbar: g('#topbar'), nav: g('.nx-print-nav'), paper: g('#n5Paper'), tab: g('#tabbar') };
    }""")
    check("[iPhone] 인쇄 미디어 — 상단·탭·인쇄 버튼 숨김 · 종이 보임",
          pr["topbar"] == "none" and pr["nav"] == "none" and pr["tab"] == "none" and pr["paper"] != "none", pr)
    pdf_path = os.path.join(SHOT_DIR, "a4-2027-english-plan.pdf") if shots else "/tmp/kinglingo-v35-plan.pdf"
    page.pdf(path=pdf_path, format="A4", print_background=True)
    ptxt = pdf_compact(pdf_path)
    check("[iPhone] A4 계획서 PDF 1쪽 · 본문 판독 (제목·3/6/12개월·주간 루틴)",
          os.path.exists(pdf_path) and pdf_page_count(pdf_path) == 1 and os.path.getsize(pdf_path) > 1500
          and "2027영어교육계획서" in ptxt and "소리에서첫문장으로" in ptxt
          and "3개월" in ptxt and "6개월" in ptxt and "12개월" in ptxt
          and "추천주간루틴" in ptxt and "말해보카" in ptxt,
          "%s pages / %d chars" % (pdf_page_count(pdf_path), len(ptxt)))
    if PdfReader:
        try:
            box = PdfReader(pdf_path).pages[0].mediabox
            check("[iPhone] A4 계획서 PDF 세로 A4 (595×842)",
                  abs(float(box.width) - 595) < 4 and abs(float(box.height) - 842) < 4,
                  "%sx%s" % (box.width, box.height))
        except Exception as e:  # noqa: BLE001
            check("[iPhone] A4 계획서 PDF 세로 A4 (595×842)", False, str(e))
    if shots:
        print("pdf", pdf_path)
    page.emulate_media(media="screen")
    page.wait_for_timeout(180)
    page.click("#n5PrintBack")
    page.wait_for_timeout(300)
    check("[iPhone] 인쇄 뷰 → 계획서 복귀",
          page.evaluate("() => window.KingApp.__ui.view") == "nexple35"
          and page.locator("#n5Result").count() == 1
          and page.inner_text("#n5ResultTitle") == plan["title"])

    # ===== 홈 카드 (저장 상태) 스크린샷 =====
    page.evaluate("() => { window.KingApp.__ui.view = 'today'; window.KingApp.render(); }")
    page.wait_for_timeout(320)
    check("[iPhone] 홈 배너 저장 상태 반영",
          "초등 · 기초·입문" in page.inner_text("#nx35TodayBanner")
          and "저장됨" in page.inner_text("#nx35TodayBanner")
          and "초등 · 기초·입문" in page.locator(".feature-tile", has_text="2문항 2027 영어교육 계획서").inner_text())
    if shots:
        page.evaluate("""() => {
          const m = document.getElementById('main');
          const b = document.getElementById('nx35TodayBanner');
          if (m && b) m.scrollTop = Math.max(0, b.offsetTop - 250);
        }""")
        page.wait_for_timeout(350)
        page.screenshot(path=os.path.join(SHOT_DIR, "02-home-v35-card.png"))
        print("saved", os.path.join(SHOT_DIR, "02-home-v35-card.png"))
        page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")

    # ===== 새로고침 후 저장 복원 =====
    page.reload(wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(600)
    check("[iPhone] 새로고침 후 홈 배너 — 저장된 계획서 표시",
          "초등 · 기초·입문" in page.inner_text("#nx35TodayBanner"))
    page.click("#nx35TodayBanner")
    page.wait_for_timeout(360)
    check("[iPhone] 저장 복원 — 다시 열면 결과 화면 그대로",
          page.evaluate("() => window.KingNexple35.debug().step") == "result"
          and page.evaluate("() => window.KingNexple35.debug().stage") == "elem"
          and page.evaluate("() => window.KingNexple35.debug().goal") == "foundation"
          and page.inner_text("#n5ResultTitle") == plan["title"]
          and page.locator(".nx-phase").count() == 3)

    # ===== 해시 진입 =====
    page.goto("about:blank")
    page.goto(base + "#nexple35", wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(520)
    check("[iPhone] 해시 진입 #nexple35 → 계획서(저장본)",
          page.evaluate("() => window.KingApp.__ui.view") == "nexple35"
          and page.locator("#n5ResultTitle").count() == 1)
    overflow(page, "[iPhone] 해시 진입")

    # ===== 다시 만들기 =====
    page.click("#n5Remake")
    page.wait_for_timeout(320)
    check("[iPhone] 다시 만들기 — Q1로 · 저장 지움",
          page.evaluate("() => window.KingNexple35.debug().step") == "q1"
          and page.locator("#n5Q1").count() == 1 and page.locator("#n5Q2").count() == 0
          and (saved_plan(page) or {}).get("stage") is None
          and (saved_plan(page) or {}).get("goal") is None)
    page.goto(base, wait_until="load")
    page.wait_for_function("window.KingApp && document.querySelector('#main .view')")
    page.wait_for_timeout(520)
    check("[iPhone] 다시 만들고 새로고침 — 홈 배너 0 상태",
          "2문항만 고르면" in page.inner_text("#nx35TodayBanner"))
    overflow(page, "[iPhone] 리셋 후 홈")

    check("[iPhone] 콘솔 에러 0", not errs, errs[:3])
    check("[iPhone] 페이지 예외 0", not perrs, perrs[:3])
    ctx.close()

    if shots:
        for p in ["01-plan-2q-result.png", "02-home-v35-card.png", "a4-2027-english-plan.pdf"]:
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
    check("[데스크톱 1440] 오늘 — v35 타일 · 배너",
          page.locator(".feature-tile", has_text="2문항 2027 영어교육 계획서").count() == 1
          and page.locator("#nx35TodayBanner").count() == 1)
    page.locator(".feature-tile", has_text="2문항 2027 영어교육 계획서").click()
    page.wait_for_timeout(320)
    check("[데스크톱 1440] v35 진입 — Q1 4선택지",
          page.evaluate("() => window.KingApp.__ui.view") == "nexple35"
          and page.locator(".nx-opt-stage").count() == 4)
    overflow(page, "[데스크톱 1440] Q1")
    page.click("#n5Stage-high")
    page.wait_for_timeout(260)
    page.click("#n5Goal-exam")
    page.wait_for_timeout(340)
    check("[데스크톱 1440] 결과 — 고등·내신 계획서 3장 · 주간 7일 · 코너 9",
          page.evaluate("() => window.KingNexple35.debug().planKey") == "high-exam"
          and page.locator(".nx-phase").count() == 3 and page.locator(".nx-week-row").count() == 7
          and page.locator(".nx-corner").count() == 10
          and "고등" in page.inner_text("#n5ResultTags") and "내신·서술형·어휘 강화" in page.inner_text("#n5ResultTags"),
          page.locator(".nx-corner").count())
    overflow(page, "[데스크톱 1440] 고등·내신 결과")
    page.click("#n5PrintBtn")
    page.wait_for_timeout(320)
    check("[데스크톱 1440] A4 인쇄 미리보기",
          page.evaluate("() => window.KingApp.__ui.view") == "nexple35Print"
          and page.locator("#n5Paper").count() == 1 and page.locator(".nx-p-phase").count() == 3
          and page.locator(".nx-p-week-row").count() == 7)
    overflow(page, "[데스크톱 1440] A4 인쇄 미리보기")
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
