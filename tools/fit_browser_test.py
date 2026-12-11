#!/usr/bin/env python3
"""킹홈트 모바일 통합 테스트 — 실제 브라우저(아이폰 390×844)에서 화면을 눌러 봅니다.

사용: python3 tools/fit_browser_test.py
      FIT_TEST_URL=https://memberstour.github.io/king-language-app/fitness/ python3 tools/fit_browser_test.py
검사 항목
  · 홈·루틴·코스 상세·기록 화면이 그려지고, 두 모드(맞춤 안전 / 일반 전신)가 색과 코스까지 바뀌는가
  · 동작마다 자세 그림(SVG)이 나오고, 조절 팁(한쪽 부담 줄이기) 문장이 보이는가
  · 타이머: 시작·일시정지·이전·다음, 원형 프로그레스와 남은 시간이 함께 줄어드는가
  · 45초 운동이 끝나면 15초 휴식으로 자동 전환되고, 휴식 뒤 다음 동작으로 넘어가는가
  · 코스를 끝까지 하면 완료 화면과 오늘 기록(시간·동작·kcal·연속 일수)이 저장되는가
  · 기록 탭: 이번 주 7일 스탬프·주간 합계·최근 기록
  · A4 주간 루틴표: 인쇄 호출, 인쇄 미디어에서 표만 보이고 A4 한 장에 들어가는가
  · 영상 가이드: 코스에서 열리는 전체 화면 슬라이드, 큰 자세 그림·핵심 요령·호흡·주의·조절 팁,
    재생/일시정지·이전/다음·배속 0.8x/1.0x/1.2x·음성 토글, 음성이 꺼져도 자동으로 다음 동작
  · 유튜브: 코스 상세·동작 카드마다 검색 링크(가짜 영상 ID 없음)가 실제 youtube.com 주소인가
  · 가로 넘침 0건, 콘솔 에러 0건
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
SHOT_DIR = os.path.join(os.path.dirname(ROOT), "downloads", os.environ.get("FIT_SHOT_DIR", "king-fitness"))
LIVE_URL = os.environ.get("FIT_TEST_URL")

results = []
errors = []


def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    mark = "✓" if cond else "✗"
    line = "%s %s" % (mark, name)
    if detail and not cond:
        line += "  → %s" % (detail,)
    print(line)
    return bool(cond)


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
        if (!scrollable) {
          bad.push((el.tagName + '.' + (el.getAttribute('class') || '')).slice(0, 50) + ' right=' + Math.round(r.right));
        }
      }
    }
  }
  return { scrollWidth: de.scrollWidth, vw: vw, bad: bad.slice(0, 5) };
}
"""


def overflow(page, where):
    res = page.evaluate(OVERFLOW_JS)
    check("%s — 가로 넘침 없음" % where, not res["bad"] and res["scrollWidth"] <= res["vw"] + 1,
          res)


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    handler.log_message = lambda *a: None
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, "http://127.0.0.1:%d/fitness/" % httpd.server_address[1]


def run(base_url, shots_dir):
    os.makedirs(shots_dir, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(
            viewport={"width": 390, "height": 844},
            device_scale_factor=2,
            is_mobile=True,
            has_touch=True,
            user_agent=("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
                        "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"),
        )
        page = ctx.new_page()
        page.on("console", lambda m: errors.append("console.%s: %s" % (m.type, m.text)) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("pageerror: %s" % e))
        failed = []
        page.on("requestfailed", lambda r: failed.append(r.url))
        page.clock.install()
        page.goto(base_url, wait_until="networkidle")
        page.wait_for_timeout(300)

        # ── 1. 첫 화면 ──
        check("앱 제목이 킹홈트", "킹홈트" in page.title(), page.title())
        check("홈: 인사와 날짜", page.locator("#view-home .page-title").count() == 1)
        check("홈: 연속·오늘·칼로리 카드 3개", page.locator("#view-home .stat-card").count() == 3)
        check("홈: 이번 주 스탬프 7칸", page.locator("#view-home .day-dot").count() == 7)
        check("홈: 오늘의 추천 코스 시작 버튼", page.locator("#view-home [data-start]").count() >= 1)
        rec_yt = page.evaluate("() => { const a = document.querySelector('#view-home .rec-actions a'); return a ? a.href : ''; }")
        check("홈 추천 카드: 영상 가이드·유튜브 버튼",
              page.locator("#view-home .rec-actions [data-guide]").count() == 1 and
              rec_yt.startswith("https://www.youtube.com/results?search_query="), rec_yt)
        check("맞춤 안전 모드가 기본", page.evaluate("document.body.dataset.mode") == "safe")
        safe_accent = page.evaluate("getComputedStyle(document.body).getPropertyValue('--accent').trim()")
        check("안전 모드 강조색(청록)", safe_accent in ("#0d9488", "rgb(13, 148, 136)"), safe_accent)
        overflow(page, "홈")

        # ── 2. 두 모드 전환 ──
        page.click('.mode-btn[data-mode="full"]')
        page.wait_for_timeout(200)
        check("전신 모드로 전환", page.evaluate("document.body.dataset.mode") == "full")
        full_accent = page.evaluate("getComputedStyle(document.body).getPropertyValue('--accent').trim()")
        check("전신 모드 강조색(로즈)", full_accent != safe_accent, full_accent)
        page.click('.tabbar button[data-view="routines"]')
        page.wait_for_timeout(200)
        full_names = page.locator(".routine-card h2").all_inner_texts()
        check("전신 모드 코스 5개", len(full_names) == 5, full_names)
        check("전신 모드에 10·15·25분 코스", all(any(k in n for n in full_names) for k in ("10분", "15분", "25분")), full_names)
        overflow(page, "전신 루틴 목록")

        page.click('.mode-btn[data-mode="safe"]')
        page.wait_for_timeout(200)
        page.click('.tabbar button[data-view="routines"]')
        page.wait_for_timeout(200)
        safe_names = page.locator(".routine-card h2").all_inner_texts()
        check("맞춤 안전 모드 코스 5개", len(safe_names) == 5, safe_names)
        check("안전 모드 코스에 의자·매트·벽", any("의자" in n for n in safe_names) and any("매트" in n for n in safe_names)
              and any("벽" in n for n in safe_names), safe_names)
        check("코스마다 영상 가이드 버튼", page.locator(".routine-card [data-guide]").count() == 5,
              page.locator(".routine-card [data-guide]").count())
        list_yt = page.evaluate("() => [...document.querySelectorAll('.routine-card a')].map(a => a.href)")
        check("코스마다 유튜브 검색 링크", len(list_yt) == 5 and
              all(u.startswith("https://www.youtube.com/results?search_query=") for u in list_yt), list_yt[:2])
        overflow(page, "맞춤 안전 루틴 목록")

        # ── 3. 코스 상세 ──
        target = "safe-morning-5"   # 아침 의자 5분
        stats = page.evaluate("(id) => KingFit.stats(id)", target)
        page.click('.routine-card[data-routine="%s"] [data-open]' % target)
        page.wait_for_timeout(200)
        moves = page.locator(".move-list li").count()
        check("코스 상세: 동작 수가 계산과 같음", moves == stats["count"], (moves, stats["count"]))
        svg_lines = page.evaluate("""() => [...document.querySelectorAll('.move-list svg')]
            .map(s => s.querySelectorAll('line').length)""")
        check("코스 상세: 모든 동작에 자세 그림", len(svg_lines) == stats["count"] and min(svg_lines) >= 6, svg_lines)
        overflow(page, "코스 상세")

        # ── 3.5 유튜브·영상 가이드 버튼 ──
        detail_media = page.evaluate("""() => {
            const row = document.querySelector('#view-routines .media-row');
            if (!row) return null;
            const a = row.querySelector('a');
            return { guide: row.querySelectorAll('[data-guide]').length,
                     href: a ? a.href : '', target: a ? a.target : '', rel: a ? a.rel : '' };
        }""")
        check("코스 상세: 영상 가이드 버튼", bool(detail_media) and detail_media["guide"] == 1, detail_media)
        check("코스 상세: 유튜브 검색 링크·새 탭", bool(detail_media) and
              detail_media["href"].startswith("https://www.youtube.com/results?search_query=") and
              detail_media["target"] == "_blank" and "noopener" in detail_media["rel"], detail_media)
        move_yt = page.evaluate("""() => [...document.querySelectorAll('#view-routines .move-list a.mv-yt')]
            .map(a => ({href: a.href, label: a.getAttribute('aria-label')}))""")
        check("동작 카드마다 유튜브 버튼", len(move_yt) == stats["count"], (len(move_yt), stats["count"]))
        check("동작 유튜브 링크가 실제 검색 주소", all(m["href"].startswith("https://www.youtube.com/results?search_query=")
              and len(m["href"]) > 60 and "유튜브 영상 보기" in (m["label"] or "") for m in move_yt), move_yt[:2])

        # ── 3.6 영상 가이드 플레이어 ──
        first_move = page.evaluate("""() => { const r = KF_DATA.routines.find(r => r.id === '%s');
            return KF_DATA.byId[r.items[0]].name; }""" % target)
        page.click("#view-routines .media-row [data-guide]")
        page.wait_for_timeout(250)
        check("영상 가이드: 전체 화면으로 열림", page.locator("#guide").is_visible() and
              page.evaluate("document.body.classList.contains('guiding')"))
        check("영상 가이드: 첫 동작 이름", page.locator("#gSlide .g-name").inner_text() == first_move,
              page.locator("#gSlide .g-name").inner_text())
        check("영상 가이드: 진행 표시 1 / 전체", page.locator("#gProgress").inner_text().startswith("1 /"),
              page.locator("#gProgress").inner_text())
        check("영상 가이드: 큰 자세 그림", page.locator("#gSlide .g-pose svg").count() == 1)
        check("영상 가이드: 핵심 요령 3개", page.locator("#gSlide .g-cues li").count() == 3)
        check("영상 가이드: 호흡·주의·조절 팁", [page.locator("#gSlide .g-line.%s" % k).count() for k in
              ("breathe", "caution", "alt")] == [1, 1, 1])

        # 음성을 끄고(테스트 환경에는 한국어 음성 엔진이 없음) 시간으로 넘어가는지 확인합니다.
        page.click("#gSound")
        check("영상 가이드: 음성 끄기", page.locator("#gSound").get_attribute("aria-pressed") == "false")
        page.click("#gPlay")
        check("영상 가이드: 일시정지", page.evaluate("KingFit.guideState().playing") is False)
        idx0 = page.evaluate("KingFit.guideState().idx")
        page.clock.fast_forward(70000)
        page.wait_for_timeout(120)
        check("일시정지 중에는 다음 동작으로 안 넘어감", page.evaluate("KingFit.guideState().idx") == idx0,
              page.evaluate("KingFit.guideState().idx"))

        speeds = [page.locator("#gSpeed").inner_text()]
        for _ in range(3):
            page.click("#gSpeed")
            speeds.append(page.locator("#gSpeed").inner_text())
        check("영상 가이드: 배속 1.0x→1.2x→0.8x→1.0x", speeds == ["1.0x", "1.2x", "0.8x", "1.0x"], speeds)

        page.click("#gPlay")
        check("영상 가이드: 재생", page.evaluate("KingFit.guideState().playing") is True)
        idx0 = page.evaluate("KingFit.guideState().idx")
        page.clock.fast_forward(62000)
        page.wait_for_timeout(150)
        idx1 = page.evaluate("KingFit.guideState().idx")
        check("음성이 없어도 다음 동작으로 자동 진행", idx1 > idx0, (idx0, idx1))
        check("가이드 진행 표시가 함께 바뀜", page.locator("#gProgress").inner_text().startswith("%d /" % (idx1 + 1)),
              page.locator("#gProgress").inner_text())
        if idx1 == 1:
            check("두 번째 동작 이름이 바뀜", page.locator("#gSlide .g-name").inner_text() != first_move,
                  page.locator("#gSlide .g-name").inner_text())

        page.evaluate("KingFit.guideState().playing = false")
        page.click("#gNext")
        page.wait_for_timeout(120)
        idx2 = page.evaluate("KingFit.guideState().idx")
        check("영상 가이드: 다음 버튼", idx2 == idx1 + 1, (idx1, idx2))
        page.click("#gPrev")
        page.wait_for_timeout(120)
        check("영상 가이드: 이전 버튼", page.evaluate("KingFit.guideState().idx") == idx1,
              page.evaluate("KingFit.guideState().idx"))
        check("영상 가이드: 배속·음성 버튼 보임", page.locator("#gSpeed").is_visible() and page.locator("#gSound").is_visible())
        page.screenshot(path=os.path.join(shots_dir, "04-video-guide.png"))
        check("영상 가이드 스크린샷 저장", os.path.isfile(os.path.join(shots_dir, "04-video-guide.png")))
        overflow(page, "영상 가이드")
        page.click("#gClose")
        page.wait_for_timeout(150)
        check("영상 가이드 닫기", page.locator("#guide").is_hidden())
        # 음성 설정을 되돌려 둡니다(이후 운동 화면 검사에 영향 없게).
        page.evaluate("(() => { const s = KingFit.store(); s.prefs.voice = true; localStorage.setItem('king_fit_v1', JSON.stringify(s)); })()")

        # ── 4. 타이머 시작·일시정지·건너뛰기 ──
        page.click('#view-routines [data-start="%s"]' % target)
        page.wait_for_timeout(300)
        check("운동 화면 열림", page.locator("#player").is_visible())
        first_name = page.locator("#pName").inner_text()
        check("첫 동작 이름 표시", first_name == page.evaluate("KF_DATA.routines.find(r=>r.id=='%s') && KF_DATA.byId[KF_DATA.routines.find(r=>r.id=='%s').items[0]].name" % (target, target)), first_name)
        check("원형 프로그레스·남은 시간", page.locator("#pRing").count() == 1 and ":" in page.locator("#pTime").inner_text(),
              page.locator("#pTime").inner_text())
        check("조절 팁(한쪽 부담) 안내", page.locator("#pCues li.alt").count() == 1)

        page.evaluate("document.getElementById('toast').classList.remove('on')")
        page.wait_for_timeout(120)
        play_box = page.evaluate("() => document.querySelector('#pPlay').getBoundingClientRect().toJSON()")
        check("시작 버튼이 스크롤 없이 보임", play_box["bottom"] <= 844 - 8,
              (round(play_box["bottom"]), 844))
        page.screenshot(path=os.path.join(shots_dir, "02-timer.png"))
        check("타이머 스크린샷 저장", os.path.isfile(os.path.join(shots_dir, "02-timer.png")))

        page.click("#pPlay")
        check("시작하면 타이머 동작", page.evaluate("KingFit.state().running") is True)
        t0 = page.locator("#pTime").inner_text()
        off0 = page.evaluate("document.querySelector('#pRing').style.strokeDashoffset")
        page.clock.fast_forward(5000)
        page.wait_for_timeout(120)
        t1 = page.locator("#pTime").inner_text()
        off1 = page.evaluate("document.querySelector('#pRing').style.strokeDashoffset")
        check("5초 뒤 남은 시간이 줄어듦", t1 != t0, (t0, t1))
        check("원형 프로그레스도 줄어듦", float(off1) > float(off0), (off0, off1))

        page.click("#pPlay")
        check("일시정지", page.evaluate("KingFit.state().running") is False)
        paused = page.locator("#pTime").inner_text()
        page.clock.fast_forward(5000)
        page.wait_for_timeout(120)
        check("일시정지 중에는 시간이 멈춤", page.locator("#pTime").inner_text() == paused,
              (paused, page.locator("#pTime").inner_text()))

        page.click("#pNext")
        page.wait_for_timeout(120)
        check("다음 → 휴식", page.evaluate("KingFit.state().phase") == "rest" and "쉬" in page.locator("#pName").inner_text(),
              page.locator("#pName").inner_text())
        check("휴식 카드에 다음 동작 안내", "다음" in page.locator("#pNextUp").inner_text())
        page.click("#pNext")
        page.wait_for_timeout(120)
        check("휴식 다음 → 두 번째 동작", page.evaluate("KingFit.state().idx") == 1 and
              page.locator("#pName").inner_text() != first_name,
              page.locator("#pName").inner_text())
        page.click("#pPrev")
        page.wait_for_timeout(120)
        check("이전 → 첫 동작", page.evaluate("KingFit.state().idx") == 0)
        overflow(page, "운동 화면")

        # 음성·비프 토글
        before = page.locator("#pSound").get_attribute("aria-pressed")
        page.click("#pSound")
        after = page.locator("#pSound").get_attribute("aria-pressed")
        check("음성 안내 켜고 끄기", before != after, (before, after))
        page.click("#pSound")

        # ── 5. 끝까지 해서 완료 기록 ──
        if page.evaluate("KingFit.state().running") is False:
            page.click("#pPlay")
        guard = 0
        while page.locator("#done").is_hidden() and guard < 60:
            page.click("#pNext")
            page.clock.fast_forward(4000)
            page.wait_for_timeout(40)
            guard += 1
        check("코스를 끝내면 완료 화면", page.locator("#done").is_visible(), "clicks=%d" % guard)
        done_text = page.locator("#done").inner_text()
        check("완료 화면에 시간·동작·칼로리·연속", all(k in done_text for k in ("분", "동작", "kcal", "연속")), done_text.replace("\n", " "))
        overflow(page, "완료 화면")

        sessions = page.evaluate("KingFit.store().sessions")
        check("오늘 기록이 저장됨", len(sessions) == 1, sessions)
        today = page.evaluate("KingFit.today()")
        rec = sessions[0] if sessions else {}
        check("기록 날짜가 오늘", rec.get("d") == today, rec.get("d"))
        check("기록 시간·칼로리·동작 수", rec.get("min") == round(stats["minutes"]) and rec.get("kcal") == stats["kcal"]
              and rec.get("n") == stats["count"], (rec, stats))
        check("연속 일수 1일", page.evaluate("KingFit.streak()") == 1)
        check("localStorage에 남음", page.evaluate("JSON.parse(localStorage.getItem('king_fit_v1')).sessions.length") == 1)

        page.click("#doneHome")
        page.wait_for_timeout(200)
        page.evaluate("document.getElementById('toast').classList.remove('on')")
        page.wait_for_timeout(320)
        home_text = page.locator("#view-home").inner_text()
        check("홈에 오늘 운동 시간 반영", ("%d분" % rec.get("min", 0)) in home_text, home_text.split("\n")[:12])
        check("홈 주간 스탬프에 오늘 체크", page.locator("#view-home .day-dot.done").count() >= 1)
        page.screenshot(path=os.path.join(shots_dir, "01-home.png"))
        check("홈 스크린샷 저장", os.path.isfile(os.path.join(shots_dir, "01-home.png")))

        # ── 6. 자동 카운트다운(운동→휴식→다음 동작) ──
        page.evaluate("KingFit.setMode('full')")
        page.wait_for_timeout(200)
        page.evaluate("KingFit.open('full-10')")
        page.wait_for_timeout(200)
        first_full = page.locator("#pName").inner_text()
        page.click("#pPlay")
        page.clock.fast_forward(46000)   # 45초 운동 + 휴식 진입
        page.wait_for_timeout(150)
        check("45초가 지나면 저절로 휴식", page.evaluate("KingFit.state().phase") == "rest",
              page.evaluate("KingFit.state().phase"))
        page.clock.fast_forward(16000)   # 휴식 15초
        page.wait_for_timeout(150)
        check("휴식 15초 뒤 다음 동작", page.evaluate("KingFit.state().idx") == 1 and page.locator("#pName").inner_text() != first_full,
              (page.evaluate("KingFit.state().idx"), page.locator("#pName").inner_text()))
        page.click("#pPlay")             # 일시정지
        page.click("#pClose")
        page.wait_for_timeout(200)
        check("운동 화면 닫기", page.locator("#player").is_hidden())

        # ── 7. 기록 탭 ──
        page.evaluate("KingFit.go('log')")
        page.wait_for_timeout(250)
        check("기록: 이번 주 7칸", page.locator(".week-grid .wg-day").count() == 7)
        check("기록: 오늘 스탬프", page.locator(".week-grid .wg-day.today.done").count() == 1)
        hist = page.locator(".history li").all_inner_texts()
        check("기록: 최근 기록에 코스 이름", len(hist) >= 1 and "아침 의자 5분" in " ".join(hist), hist)
        check("기록: 주간 합계 카드 3개", page.locator(".view .stat-row.three .stat-card").count() == 3)
        check("기록: 설정 스위치 2개", page.locator(".switch").count() == 2)
        overflow(page, "기록")

        # ── 8. A4 인쇄 뷰 ──
        page.evaluate("""() => {
            window.__printed = 0; window.__printStacks = [];
            window.print = () => {
              window.__printed += 1;
              window.__printStacks.push('print#' + window.__printed);
            };
        }""")
        page.click("#printBtn")
        page.wait_for_timeout(150)
        check("인쇄 버튼이 window.print 호출", page.evaluate("window.__printed") == 1,
              page.evaluate("window.__printStacks"))
        sheet = page.evaluate("document.querySelector('#print').innerText")
        check("A4 시트: 제목과 주간 범위", "킹홈트 주간 루틴표" in sheet and "~" in sheet, sheet[:60])
        rows = page.evaluate("document.querySelectorAll('#print .sheet-table tbody tr').length")
        check("A4 시트: 7일 표", rows == 7, rows)
        moves = page.evaluate("document.querySelectorAll('#print .sheet-moves li').length")
        check("A4 시트: 동작 체크 목록", moves >= 6, moves)
        # 실제 인쇄와 같은 A4 폭(794×1123px)에서 확인합니다.
        page.set_viewport_size({"width": 794, "height": 1123})
        page.emulate_media(media="print")
        page.wait_for_timeout(150)
        check("인쇄 미디어: 시트만 보임", page.locator("#print").is_visible() and page.locator(".app").is_hidden())
        box = page.evaluate("""() => { const el = document.querySelector('#print');
            const r = el.getBoundingClientRect();
            return { h: Math.round(r.height), w: Math.round(r.width), sw: el.scrollWidth }; }""")
        check("A4 한 장에 들어감 (높이 ≤ 1035px, 가로 넘침 없음)",
              box["h"] <= 1035 and box["sw"] <= 794, box)
        page.screenshot(path=os.path.join(shots_dir, "03-print.png"))
        check("인쇄 미리보기 스크린샷 저장", os.path.isfile(os.path.join(shots_dir, "03-print.png")))
        page.emulate_media(media="screen")
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(120)

        # ── 9. 서비스워커·오프라인 준비 ──
        page.wait_for_timeout(600)
        sw = page.evaluate("navigator.serviceWorker.getRegistrations().then(r => r.length)")
        check("서비스워커 등록", sw >= 1, sw)
        manifest_ok = page.evaluate("""async () => {
            const r = await fetch('./manifest.json', {cache: 'no-store'});
            if (!r.ok) return false;
            const m = await r.json();
            return m.name.includes('킹홈트') && m.display === 'standalone';
        }""")
        check("manifest 응답·내용", manifest_ok is True, manifest_ok)

        # ── 10. 콘솔 에러 ──
        # ── 11. 가이드 끝 화면 ──
        page.evaluate("KingFit.setMode('safe')")
        page.wait_for_timeout(120)
        page.evaluate("KingFit.openGuide('safe-morning-5')")
        page.wait_for_timeout(150)
        page.evaluate("KingFit.guideState().idx = KingFit.guideState().items.length - 1")
        page.evaluate("KingFit.guideNext()")
        page.wait_for_timeout(150)
        end_text = page.locator("#gSlide").inner_text()
        check("가이드 끝 화면: 마지막 뒤 완료 안내", "가이드 끝" in end_text and "운동 시작" in end_text, end_text[:80])
        check("가이드 끝 화면: 진행 완료 표시", page.locator("#gProgress").inner_text() == "완료")
        overflow(page, "가이드 완료")
        page.click("#guide [data-guide-close]")
        page.wait_for_timeout(150)
        check("가이드 완료 화면 닫기", page.locator("#guide").is_hidden())

        # ── 12. 콘솔 에러 ──
        check("콘솔·페이지 에러 0건", not errors, errors[:5])
        check("실패한 요청 0건", not failed, failed[:5])
        ctx.close()
        browser.close()


def main():
    httpd = None
    if LIVE_URL:
        base = LIVE_URL
    else:
        httpd, base = serve()
    try:
        run(base, SHOT_DIR)
    finally:
        if httpd:
            httpd.shutdown()

    passed = sum(1 for _, good, _ in results if good)
    total = len(results)
    print("\n킹홈트 통합 테스트: %d/%d 통과" % (passed, total))
    if passed != total:
        print("실패 항목:")
        for name, good, detail in results:
            if not good:
                print("  ✗ %s  → %s" % (name, detail))
        return 1
    print("모두 통과 — 스크린샷: %s" % SHOT_DIR)
    return 0


if __name__ == "__main__":
    sys.exit(main())
