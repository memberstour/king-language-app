#!/usr/bin/env python3
"""킹한자 🎬 한자 원리 4컷 만화 56편 로컬/라이브 점검

  · HTTP 200 · 콘솔 에러 0 · 페이지 예외 0 · 가로 넘침 0 (아이폰 390×844 + 데스크톱 1440×900)
  · 서비스 워커 캐시: hanja kinglingo-hanja-v15 · 새 파일 comics.js / comics-data.js 서빙
  · 오늘 화면 배너 → 만화 탭 목록(56편·원리 필터 상형 28 / 회의 24 / 형성 4)
  · 만화 보기 4컷(그림 2컷 + 분해 공식 1컷 + 오늘의 단어 1컷) · 말풍선 대사 · 캡션 · 분해·단어 카드
  · 「이 만화 한자 퀴즈 풀기」 3문항(훈·음 / 원리 / 낱말) → 정답·오답 판정 → 결과·최고 점수 저장
  · 「🖨️ A4 한자 4컷 만화 학습지 인쇄」 — 빈칸 분해 · 따라 쓰기 5칸 · 단어 · 퀴즈 3문항 · 정답
  · 56편 전수: 4컷 렌더 · 그림 3개 이상 · 말풍선 4개 · 단어 3개 · 퀴즈 3문항×보기 4개(정답 1개) · 넘침 0

사용:
  python3 tools/hanja_comics_live_check.py               # 로컬(저장소를 직접 서빙)
  python3 tools/hanja_comics_live_check.py --live        # 깃허브 페이지 라이브
  python3 tools/hanja_comics_live_check.py --live --shots  # downloads/kinghanja-comic/ 스크린샷·A4 PDF 저장
"""
import functools
import http.server
import os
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
LOCAL_PORT = int(os.environ.get("HANJA_COMIC_PORT", "8797"))
SHOT_DIR = os.environ.get("HANJA_COMIC_SHOT_OUT", "/workspace/downloads/kinghanja-comic")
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
        req = urllib.request.Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "hanja-comic-check"})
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


def app_ui(page):
    return page.evaluate("() => window.KingApp.__ui.view + '|' + window.KingApp.__ui.tab")


def tall_shot(page, path, height=2300):
    """아이폰 폭 390 그대로 두고 화면 높이만 늘려 한 장에 담습니다."""
    page.set_viewport_size({"width": 390, "height": height})
    page.wait_for_timeout(280)
    page.screenshot(path=path, full_page=True)
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(180)


def answer_current(page, right=True):
    """지금 만화 퀴즈 문항의 정답(또는 오답) 보기를 눌러 봅니다."""
    info = page.evaluate("""() => {
      const q = window.KingApp.__ui.comicQuiz;
      const cur = q.qs[q.idx];
      let idx = cur.options.findIndex(o => o.correct);
      if (idx < 0) idx = 0;
      return { idx: idx, text: cur.options[idx].text, type: cur.type };
    }""")
    idx = info["idx"] if right else (info["idx"] + 1) % 4
    page.click("#cmOpt%d" % idx)
    page.wait_for_timeout(160)
    return info


def run_mobile(browser, base, shots):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
    page = ctx.new_page()
    console, perrors = [], []
    page.on("console", lambda m: console.append("%s @ %s" % (m.text, m.location.get("url"))) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrors.append(str(e)))

    page.goto(base + "hanja/", wait_until="load")
    page.wait_for_function("window.KingApp && window.HANJA_COMICS && document.querySelector('#main .view')")
    page.wait_for_timeout(350)

    check("킹한자 로드", app_ui(page) == "|today", app_ui(page))
    check("서비스 워커 캐시 kinglingo-hanja-v15",
          page.evaluate("() => fetch('./sw.js', {cache:'no-store'}).then(r => r.text()).then(t => t.indexOf('kinglingo-hanja-v15') >= 0)"))
    check("comics.js 서빙(전역 HANJA_COMICS)",
          page.evaluate("() => typeof window.HANJA_COMICS === 'object' && window.HANJA_COMICS.comics.length === 56"),
          page.evaluate("() => window.HANJA_COMICS && window.HANJA_COMICS.comics.length"))
    check("만화 데이터 56편 · 상형/회의/형성",
          page.evaluate("""() => {
            const C = window.HANJA_COMICS.comics;
            const th = {}; C.forEach(c => { th[c.theme] = (th[c.theme] || 0) + 1; });
            const chars = {}; let dup = 0; C.forEach(c => { if (chars[c.ch]) dup += 1; chars[c.ch] = 1; });
            return C.length === 56 && th.picto === 28 && th.combine === 24 && th.sound === 4 && dup === 0;
          }"""))
    check("하단 탭 7개(만화 포함)",
          page.evaluate("() => { const t = Array.from(document.querySelectorAll('#tabbar .tab')).map(x => x.textContent.trim()); return t.length === 7 && t.indexOf('만화') === 1; }"),
          page.evaluate("() => Array.from(document.querySelectorAll('#tabbar .tab')).map(x => x.textContent.trim()).join(',')"))

    # ---------- 오늘 화면 배너 ----------
    check("오늘 화면 4컷 만화 배너", page.locator("#cmTodayBanner").count() == 1
          and "한자 원리 4컷 만화 56편" in page.inner_text("#cmTodayBanner")
          and "쉴 휴" in page.inner_text("#cmTodayBanner"), page.inner_text("#cmTodayBanner").replace("\n", " ")[:60])
    no_overflow(page, "오늘 화면(만화 배너)")
    if shots:
        page.screenshot(path=os.path.join(SHOT_DIR, "00-today-banner.png"))

    # ---------- 만화 목록 ----------
    page.click("#cmTodayBanner")
    page.wait_for_timeout(300)
    check("만화 탭 목록 진입", app_ui(page) == "|comic" and page.locator(".cm-card").count() == 56,
          app_ui(page) + " " + str(page.locator(".cm-card").count()))
    check("만화 제목 · 진행률", "만화로 배우는 한자 56편" in page.inner_text("#main")
          and "본 만화 0 / 56편" in page.inner_text(".cm-progress"))
    check("원리 필터 4개(전체·상형·회의·형성)", page.locator(".cm-filter .seg-btn").count() == 4
          and "전체 56" in page.inner_text("#cmFilter-all") and "상형 28" in page.inner_text("#cmFilter-picto")
          and "회의 24" in page.inner_text("#cmFilter-combine") and "형성 4" in page.inner_text("#cmFilter-sound"),
          page.inner_text(".cm-filter").replace("\n", " "))
    check("이어 볼 만화 카드(1편 休)", page.locator("#cmContinue").count() == 1
          and "休" in page.inner_text("#cmContinue") and "쉴 휴" in page.inner_text("#cmContinue"),
          page.inner_text("#cmContinue").replace("\n", " ")[:50])
    no_overflow(page, "만화 목록")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "01-comic-list.png"), 1900)

    page.click("#cmFilter-picto")
    page.wait_for_timeout(200)
    check("상형 필터 → 28편", page.locator(".cm-card").count() == 28, page.locator(".cm-card").count())
    page.click("#cmFilter-combine")
    page.wait_for_timeout(200)
    check("회의 필터 → 24편", page.locator(".cm-card").count() == 24, page.locator(".cm-card").count())
    page.click("#cmFilter-sound")
    page.wait_for_timeout(200)
    check("형성 필터 → 4편", page.locator(".cm-card").count() == 4, page.locator(".cm-card").count())
    no_overflow(page, "만화 목록(형성 필터)")
    page.click("#cmFilter-all")
    page.wait_for_timeout(200)
    check("전체 필터 복귀 → 56편", page.locator(".cm-card").count() == 56)

    # ---------- 休 만화 보기 (4컷) ----------
    page.click("#cmCard-xiu")
    page.wait_for_timeout(320)
    check("休 만화 보기 진입", app_ui(page) == "comic|comic", app_ui(page))
    check("만화 제목 休 · 쉴 휴", "休 · 쉴 휴" in page.inner_text(".cm-head")
          and "나무 그늘에서 한숨 돌려요" in page.inner_text(".cm-head"), page.inner_text(".cm-head").replace("\n", " ")[:60])
    check("4컷 패널 4개 · 번호 1~4", page.locator("#cmStrip .cm-panel").count() == 4
          and page.locator("#cmStrip .cm-no").all_inner_texts() == ["1", "2", "3", "4"],
          page.locator("#cmStrip .cm-no").all_inner_texts())
    check("그림(SVG) 패널 2개(1·2컷)", page.evaluate("() => document.querySelectorAll('#cmStrip .cm-art .cm-svg').length") == 2,
          page.evaluate("() => document.querySelectorAll('#cmStrip .cm-art .cm-svg').length"))
    bubbles = page.locator("#cmStrip .cm-bubble").all_inner_texts()
    check("말풍선 대사 4컷 모두", len(bubbles) == 4 and all(b.strip() for b in bubbles), " / ".join(bubbles)[:80])
    check("1컷 말풍선 · 캡션", "나무 그늘이 딱 좋네!" in bubbles[0] and "사람(亻)" in page.inner_text("#cmStrip .cm-p1 .cm-cap"))
    check("3컷 분해 공식 亻 + 木 = 休", page.evaluate("""() => {
        const p = document.querySelector('#cmStrip .cm-p3');
        const t = p.textContent;
        return t.indexOf('亻') >= 0 && t.indexOf('木') >= 0 && t.indexOf('休') >= 0 && t.indexOf('사람 인') >= 0;
      }"""), page.inner_text("#cmStrip .cm-p3").replace("\n", " ")[:70])
    check("4컷 오늘의 단어 3개", page.locator("#cmStrip .cm-p4 .cm-word").count() == 3
          and "휴식" in page.inner_text("#cmStrip .cm-p4") and "휴가" in page.inner_text("#cmStrip .cm-p4"),
          page.inner_text("#cmStrip .cm-p4").replace("\n", " ")[:70])
    check("아래 분해 카드 · 오늘의 단어 카드",
          "오늘의 한자 분해" in page.inner_text("#main") and page.locator(".cm-deco .cm-wrow").count() == 3
          and "휴식" in page.inner_text(".cm-wlist") and "휴일" in page.inner_text(".cm-wlist"))
    check("「이 만화 한자 퀴즈 풀기」 버튼", page.locator("#cmQuizBtn").count() == 1
          and "이 만화 한자 퀴즈 풀기" in page.inner_text("#cmQuizBtn"))
    check("「🖨️ A4 한자 4컷 만화 학습지 인쇄」 버튼", page.locator("#cmSheetBtn").count() == 1
          and "A4 한자 4컷 만화 학습지 인쇄" in page.inner_text("#cmSheetBtn"))
    check("읽은 만화 저장 · XP +2",
          page.evaluate("() => { const s = window.KingApp.get(); return !!s.comics.read.xiu && s.xp >= 2; }"),
          page.evaluate("() => window.KingApp.get().xp"))
    no_overflow(page, "休 만화 보기")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "02-comic-view-xiu.png"), 2400)

    # ---------- 이 만화 한자 퀴즈 ----------
    page.click("#cmQuizBtn")
    page.wait_for_timeout(300)
    check("만화 퀴즈 진입", app_ui(page) == "comicquiz|comic", app_ui(page))
    check("퀴즈 3문항 · 1문항 훈·음", page.evaluate("() => window.KingApp.__ui.comicQuiz.qs.length === 3")
          and page.locator(".option").count() == 4 and "훈·음 문제" in page.inner_text(".day-goal")
          and page.locator(".quiz-char").inner_text() == "休", page.inner_text(".day-goal"))
    no_overflow(page, "만화 퀴즈 1문항")
    ans1 = answer_current(page, right=True)
    check("1문항 정답 판정(쉴 휴)", ans1["text"] == "쉴 휴"
          and page.locator(".banner.good").count() == 1 and "정답이에요" in page.inner_text(".banner")
          and "쉴 휴" in page.inner_text(".reveal"), ans1["text"])
    if shots:
        page.screenshot(path=os.path.join(SHOT_DIR, "03-comic-quiz.png"))
    page.click("#cmqNext")
    page.wait_for_timeout(220)

    q2_opts = page.locator(".option").all_inner_texts()
    check("2문항 원리(亻 + 木 = ?)", "亻 + 木 = ?" in page.inner_text(".cmq-formula")
          and len(q2_opts) == 4 and any("休" in t for t in q2_opts),
          page.inner_text(".cmq-formula") + " " + ",".join(t.strip() for t in q2_opts))
    ans2 = answer_current(page, right=True)
    check("2문항 정답 판정(休)", ans2["text"] == "休" and page.locator(".banner.good").count() == 1, ans2["text"])
    page.click("#cmqNext")
    page.wait_for_timeout(220)

    check("3문항 낱말(休가 들어 있는 낱말)", "‘休’가 들어 있는 낱말은?" in page.inner_text(".quiz-q")
          and page.locator(".option").count() == 4, page.inner_text(".quiz-q"))
    # 3문항은 일부러 틀려 보며 오답 판정 확인
    ans3 = answer_current(page, right=False)
    check("3문항 오답 판정 · 정답 공개", page.locator(".banner.bad").count() == 1
          and "아쉬워요" in page.inner_text(".banner") and ans3["text"] != "" , ans3["text"])
    page.click("#cmqNext")
    page.wait_for_timeout(260)
    check("만화 퀴즈 결과 화면(67%)", app_ui(page) == "comicquiz|comic"
          and page.locator(".result-card").count() == 1 and page.locator(".result-score").inner_text() == "67%"
          and "2 / 3 문제를 맞혔어요" in page.inner_text(".day-goal"),
          page.inner_text(".result-score") + " " + page.inner_text(".day-goal"))
    check("퀴즈 최고 점수 저장", page.evaluate("() => { const r = window.KingApp.get().comics.quiz.xiu; return !!r && r.best === 67 && r.last === 67 && r.tries === 1; }"),
          page.evaluate("() => JSON.stringify(window.KingApp.get().comics.quiz.xiu)"))
    check("퀴즈 → 복습 기록(SRS) 반영", page.evaluate("() => { const r = window.KingApp.get().srs['休']; return !!r && (r.right + r.wrong) === 3; }"),
          page.evaluate("() => JSON.stringify(window.KingApp.get().srs['休'])"))
    no_overflow(page, "만화 퀴즈 결과")

    # ---------- A4 4컷 만화 학습지 ----------
    page.click("#cmqSheet")
    page.wait_for_timeout(320)
    check("A4 학습지 화면 진입", app_ui(page) == "comicsheet|comic"
          and page.evaluate("() => document.body.getAttribute('data-screen')") == "comic-sheet",
          app_ui(page) + " " + str(page.evaluate("() => document.body.getAttribute('data-screen')")))
    check("학습지 제목 · 만화 선택 56편", "休 (쉴 휴) — 나무 그늘에서 한숨 돌려요" in page.inner_text("#cmPaper")
          and page.locator("#cmSheetPick option").count() == 56
          and page.locator("#cmSheetPrint").count() == 1)
    check("학습지 4컷 패널 4개 · 말풍선 4개", page.locator("#cmPaper .cm-panel").count() == 4
          and page.locator("#cmPaper .cm-bubble").count() == 4)
    check("학습지 ① 한자 분해 빈칸 3칸", page.locator("#cmPaper .cm-blank-box").count() == 3
          and "한자 분해해 보세요" in page.inner_text("#cmPaper"))
    check("학습지 ② 따라 쓰기 6칸(본보기 1+연습 5)", page.locator("#cmPaper .ws-cell").count() == 6
          and page.locator("#cmPaper .ws-cell.is-model .ws-glyph").inner_text() == "休")
    check("학습지 ③ 오늘의 단어 3줄", page.locator("#cmPaper .cm-ws-word").count() == 3
          and "휴식 (休息)" in page.inner_text("#cmPaper"))
    check("학습지 ④ 만화 기억 퀴즈 3문항 · 정답", page.locator("#cmPaper .cm-ws-q").count() == 3
          and "정답(" in page.inner_text("#cmPaper .cm-ws-key")
          and "亻 + 木 = ( ? )" in page.inner_text("#cmPaper"), page.inner_text("#cmPaper .cm-ws-key")[:70])
    no_overflow(page, "A4 만화 학습지 화면")
    if shots:
        tall_shot(page, os.path.join(SHOT_DIR, "04-comic-sheet.png"), 2600)

    page.emulate_media(media="print")
    page.wait_for_timeout(250)
    st = page.evaluate("""() => {
      const g = s => { const el = document.querySelector(s); if (!el) return null; const cs = getComputedStyle(el); return cs.display; };
      const cols = getComputedStyle(document.querySelector('#cmPaper .cm-paper-strip')).gridTemplateColumns.split(' ').length;
      return { top: g('.topbar'), tab: g('.tabbar'), nav: g('.sheet-nav'), opt: g('.ws-options'), paper: g('#cmPaper'), cols: cols };
    }""")
    check("인쇄: 상단·탭·안내 숨김", st["top"] == "none" and st["tab"] == "none" and st["nav"] == "none" and st["opt"] == "none", str(st))
    check("인쇄: 지면 보임 · 4컷 한 줄 4단", st["paper"] != "none" and st["cols"] == 4, str(st["cols"]))
    if shots:
        pdf_path = os.path.join(SHOT_DIR, "05-comic-sheet-A4.pdf")
        page.pdf(path=pdf_path, format="A4", print_background=True)
        raw = open(pdf_path, "rb").read()
        pages = raw.count(b"/Type /Page") - raw.count(b"/Type /Pages")
        check("A4 PDF 저장(한 장)", os.path.getsize(pdf_path) > 20000 and pages == 1, "%d bytes · %d쪽" % (len(raw), pages))
    page.emulate_media(media="screen")
    page.wait_for_timeout(150)

    # ---------- 목록 복귀 · 다음 만화 · 다른 테마 표본 ----------
    page.click("#cmSheetBack")
    page.wait_for_timeout(220)
    check("학습지 → 만화로 돌아가기", app_ui(page) == "comic|comic")
    page.click("#cmBack")
    page.wait_for_timeout(220)
    check("만화 목록으로 복귀 · 읽음 표시", app_ui(page) == "|comic"
          and "본 만화 1 / 56편" in page.inner_text(".cm-progress")
          and "봤어요 ✓" in page.inner_text("#cmCard-xiu"), page.inner_text(".cm-progress").replace("\n", " "))

    # 표본 3편(상형 山 · 회의 家 · 형성 江)을 실제로 열어 봅니다.
    for cid, ch in (("shan", "山"), ("jia", "家"), ("jiang", "江")):
        page.evaluate("(id) => window.KingApp.openComic(id)", cid)
        page.wait_for_timeout(200)
        ok = (page.locator("#cmStrip .cm-panel").count() == 4
              and ch in page.inner_text(".cm-head")
              and page.locator("#cmStrip .cm-bubble").count() == 4
              and page.locator("#cmStrip .cm-art-words .cm-word").count() == 3)
        check("표본 만화 " + ch + " 4컷 렌더", ok, page.inner_text(".cm-head").replace("\n", " ")[:40])
        no_overflow(page, "표본 만화 " + ch)
        if shots and cid == "jia":
            tall_shot(page, os.path.join(SHOT_DIR, "06-comic-view-jia.png"), 2200)

    # ---------- 56편 전수 점검(브라우저 안에서) ----------
    audit = page.evaluate("""() => {
      const A = window.KingApp, C = window.HANJA_COMICS;
      const out = { n: C.comics.length, bad: [], overflow: [], quizBad: [], wordsBad: [] };
      const seen = {};
      C.comics.forEach(c => {
        const dup = !!seen[c.ch]; seen[c.ch] = 1;
        A.openComic(c.id);
        const panels = document.querySelectorAll('#main .cm-panel').length;
        const bubbles = Array.from(document.querySelectorAll('#main .cm-bubble')).map(b => b.textContent.trim());
        const svgs = document.querySelectorAll('#main .cm-svg').length;
        const words = document.querySelectorAll('#main .cm-word').length;
        if (dup || panels !== 4 || svgs < 2 || (c.theme === 'picto' && svgs < 3) || words !== 3 || bubbles.length !== 4 || bubbles.some(b => !b))
          out.bad.push(c.id + ':' + panels + '/' + svgs + '/' + words + '/' + bubbles.length);
        if (document.documentElement.scrollWidth > window.innerWidth + 1) out.overflow.push(c.id + ':' + document.documentElement.scrollWidth);
        if (c.words.some(w => w.h.indexOf(c.ch) < 0)) out.wordsBad.push(c.id);
        const qs = A.buildComicQuiz(c);
        if (qs.length !== 3 || qs.some(q => q.options.length !== 4 || q.options.filter(o => o.correct).length !== 1 || !q.reveal))
          out.quizBad.push(c.id);
      });
      return out;
    }""")
    check("56편 전수: 4컷·그림·말풍선·단어 렌더", not audit["bad"] and audit["n"] == 56, audit["bad"][:5])
    check("56편 전수: 모바일 가로 넘침 0", not audit["overflow"], audit["overflow"][:5])
    check("56편 전수: 낱말에 그 한자 포함", not audit["wordsBad"], audit["wordsBad"][:5])
    check("56편 전수: 퀴즈 3문항×4보기·정답 1개", not audit["quizBad"], audit["quizBad"][:5])

    # ---------- 학습지 56편 전수(인쇄 지면 렌더) ----------
    sheet_audit = page.evaluate("""() => {
      const A = window.KingApp, C = window.HANJA_COMICS, bad = [], overflow = [];
      C.comics.forEach(c => {
        A.__ui.comic = c.id; A.__ui.view = 'comicsheet'; A.render();
        const paper = document.querySelector('#cmPaper');
        const panels = paper.querySelectorAll('.cm-panel').length;
        const cells = paper.querySelectorAll('.ws-cell').length;
        const qs = paper.querySelectorAll('.cm-ws-q').length;
        const bubbles = paper.querySelectorAll('.cm-bubble').length;
        const hasKey = !!paper.querySelector('.cm-ws-key');
        const blanks = paper.querySelectorAll('.cm-blank-box').length;
        const okBlanks = c.parts.length ? blanks === c.parts.length + 1 : blanks === 0;
        if (panels !== 4 || cells !== 6 || qs !== 3 || bubbles !== 4 || !hasKey || !okBlanks || !paper.textContent.trim())
          bad.push(c.id + ':' + panels + '/' + cells + '/' + qs + '/' + bubbles + '/' + blanks);
        if (document.documentElement.scrollWidth > window.innerWidth + 1) overflow.push(c.id + ':' + document.documentElement.scrollWidth);
      });
      return { bad, overflow };
    }""")
    check("56편 전수: A4 학습지 4컷·6칸·퀴즈 3문항·정답", not sheet_audit["bad"], sheet_audit["bad"][:5])
    check("56편 전수: 학습지 가로 넘침 0", not sheet_audit["overflow"], sheet_audit["overflow"][:5])

    # ---------- 기존 기능 회귀(오늘·급수·쓰기 탭) ----------
    page.evaluate("() => { const A = window.KingApp; A.__ui.view=''; A.__ui.tab='today'; A.__ui.comic=null; A.render(); }")
    page.wait_for_timeout(200)
    check("오늘 화면 회귀 · 급수 선택줄 유지", "7급" in page.inner_text("#topbar") and page.locator(".item-card").count() >= 1
          and "본 만화 56편" in page.inner_text("#cmTodayBanner"), page.inner_text("#cmTodayBanner").replace("\n", " ")[:60])

    check("모바일 콘솔 에러 0", not console, console[:3])
    check("모바일 페이지 예외 0", not perrors, perrors[:3])
    ctx.close()


def run_desktop(browser, base):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, locale="ko-KR")
    page = ctx.new_page()
    console, perrors = [], []
    page.on("console", lambda m: console.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrors.append(str(e)))
    page.goto(base + "hanja/", wait_until="load")
    page.wait_for_function("window.KingApp && window.HANJA_COMICS && document.querySelector('#main .view')")
    page.wait_for_timeout(350)
    check("데스크톱 오늘 화면 배너", page.locator("#cmTodayBanner").count() == 1)
    no_overflow(page, "데스크톱 오늘 화면")
    page.click("#cmTodayBanner")
    page.wait_for_timeout(250)
    check("데스크톱 만화 목록 56편", page.locator(".cm-card").count() == 56)
    no_overflow(page, "데스크톱 만화 목록")
    page.click("#cmCard-xiu")
    page.wait_for_timeout(280)
    check("데스크톱 休 만화 보기 4컷", page.locator("#cmStrip .cm-panel").count() == 4
          and page.locator("#cmStrip .cm-bubble").count() == 4)
    no_overflow(page, "데스크톱 만화 보기")
    page.click("#cmQuizBtn")
    page.wait_for_timeout(250)
    check("데스크톱 만화 퀴즈", page.locator(".option").count() == 4)
    no_overflow(page, "데스크톱 만화 퀴즈")
    page.evaluate("() => { window.KingApp.__ui.view='comicsheet'; window.KingApp.__ui.comic='xiu'; window.KingApp.render(); }")
    page.wait_for_timeout(250)
    check("데스크톱 A4 학습지", page.locator("#cmPaper .cm-panel").count() == 4
          and page.locator("#cmPaper .cm-ws-q").count() == 3)
    no_overflow(page, "데스크톱 A4 학습지")
    check("데스크톱 콘솔 에러 0", not console, console[:2])
    check("데스크톱 페이지 예외 0", not perrors, perrors[:2])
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

    for path in ["hanja/", "hanja/js/comics.js", "hanja/js/comics-data.js", "hanja/js/app.js",
                 "hanja/css/styles.css", "hanja/sw.js", "hanja/index.html"]:
        code, size = http_status(base + path + ("&" if "?" in path else "?") + "cmcheck=1")
        check("HTTP 200 /" + path, code == 200 and (not isinstance(size, int) or size > 0), str(code))
        if path in ("hanja/js/comics.js", "hanja/js/comics-data.js"):
            check("/" + path + " 내용 크기", isinstance(size, int) and size > 10000, str(size))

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
