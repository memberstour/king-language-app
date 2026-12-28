#!/usr/bin/env python3
"""킹수학(/math/) · 킹아카데미(/academy/) 아이들용 큰 글씨 로컬/라이브 점검 (킹링고 v36 기준과 동일)

  · 390×844 아이폰 뷰포트 — 주요 화면(해시 화면 포함)
  · HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · 화면에 보이는 모든 글자(일반 요소) 최소 13px 이상 — SVG 그래프 내부 글자는 제외
  · 말줄임표/잘림 0 — overflow hidden 인데 글자가 넘치는 요소 없음
  · sw.js 새 캐시: kinglingo-math-v6 · kinglingo-academy-v6 (이전 v5 없음)
  · CSS @media print 블록 수 보존 (킹수학 1 · 킹아카데미 4)
  · 대표 글씨 크기: 킹수학 day-title 25px · eyebrow 13px · day-goal 14.5px / 킹아카데미 hero-title 24px · hero-sub 13px · card-name 15px

사용:
  python3 tools/math_academy_bigfont_check.py                 # 로컬(저장소를 직접 서빙)
  python3 tools/math_academy_bigfont_check.py --live          # 깃허브 페이지 라이브
  python3 tools/math_academy_bigfont_check.py --live --shots  # + browser/kingmath-bigfont.png · kingacademy-bigfont.png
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
LOCAL_PORT = int(os.environ.get("BIGFONT_PORT", "8885"))
LIVE_URL = os.environ.get("LIVE_ROOT", "https://memberstour.github.io/king-language-app/")
SHOT_DIR = os.environ.get("BIGFONT_SHOT_OUT", "/workspace/browser")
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
        if (!scrollable) bad.push((el.tagName + '.' + (el.getAttribute('class') || '')).slice(0, 70) + ' right=' + Math.round(r.right));
      }
    }
  }
  return { scrollWidth: de.scrollWidth, vw: vw, bad: bad.slice(0, 6) };
}
"""

SCAN_JS = """
() => {
  const small = [], clipped = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg')) continue;  // SVG 그래프 내부 글자는 그대로 둠
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') continue;
    const fs = parseFloat(cs.fontSize);
    const own = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim())
      .map(n => n.textContent.trim()).join('');
    if (!own) continue;
    if (fs > 0 && fs < 13) small.push({ fs: fs, cls: (el.getAttribute('class') || '').slice(0, 30), text: own.slice(0, 20) });
    if (el.scrollWidth > el.clientWidth + 1 && (cs.overflowX === 'hidden' || cs.overflowX === 'clip')) {
      clipped.push({ cls: (el.getAttribute('class') || '').slice(0, 30), text: own.slice(0, 24), sw: el.scrollWidth, cw: el.clientWidth });
    }
  }
  return { small: small.slice(0, 6), smallCount: small.length, clipped: clipped.slice(0, 6), clipCount: clipped.length };
}
"""

STYLE_JS = """
(sels) => sels.map(s => {
  const el = document.querySelector(s);
  if (!el) return { s, missing: true };
  const cs = getComputedStyle(el);
  const fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight);
  return { s, fs: fs, lh: lh, ratio: isNaN(lh) ? null : +(lh / fs).toFixed(2) };
})
"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_local():
    handler = functools.partial(Quiet, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", LOCAL_PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


results = []


def check(name, ok, extra=""):
    results.append((name, bool(ok)))
    print(("PASS  " if ok else "FAIL  ") + name + (("  (" + str(extra) + ")") if extra != "" else ""))


def tall_shot(page, path, max_h=3200, width=390):
    """앱은 #main 안에서 스크롤하므로 세로를 늘려 화면 전체를 한 장으로 캡처."""
    h = page.evaluate("""() => {
      const m = document.getElementById('main');
      const t = document.getElementById('topbar');
      const b = document.getElementById('tabbar');
      const extra = (t ? t.offsetHeight : 0) + (b ? b.offsetHeight : 0) + 40;
      return Math.max(844, Math.ceil((m ? m.scrollHeight : 844) + extra));
    }""")
    h = min(max_h, int(h))
    page.set_viewport_size({"width": width, "height": int(h)})
    page.wait_for_timeout(380)
    page.evaluate("() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; }")
    page.wait_for_timeout(260)
    page.screenshot(path=path)
    print("saved", path, "h=", h)
    page.set_viewport_size({"width": width, "height": 844})
    page.wait_for_timeout(300)


def scan(page, label):
    ov = page.evaluate(OVERFLOW_JS)
    sc = page.evaluate(SCAN_JS)
    check("[%s] 390px 가로 넘침 0" % label, not ov["bad"],
          "" if not ov["bad"] else (ov["scrollWidth"], ov["bad"]))
    check("[%s] 보이는 글자 최소 13px" % label, sc["smallCount"] == 0, sc["small"][:3])
    check("[%s] 말줄임·잘림 0" % label, sc["clipCount"] == 0, sc["clipped"][:3])


def run(browser, base, shots):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
    page = ctx.new_page()
    errs, perrs = [], []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrs.append(str(e)))

    apps = [
        ("킹수학", base + "math/", "math/sw.js", "kinglingo-math-v6", "kinglingo-math-v5", 1,
         [(".day-title", 25, None), (".eyebrow", 13, None), (".day-goal", 14.5, None),
          (".section-title", 16.5, None), (".card-note", 13, 1.4), (".unit-title", 17.5, None)],
         "kingmath-bigfont.png"),
        ("킹아카데미", base + "academy/", "academy/sw.js", "kinglingo-academy-v6", "kinglingo-academy-v5", 4,
         [(".ac-hero-title", 24, None), (".ac-hero-sub", 13, 1.4), (".ac-card-name", 15, None),
          (".ac-sec-head h2", 16.5, None), (".ac-top-sub", 13, None)],
         "kingacademy-bigfont.png"),
    ]

    for label, url, sw_rel, cache_new, cache_old, print_blocks, styles, shot_name in apps:
        resp = page.goto(url, wait_until="load")
        check("[%s] HTTP 200" % label, resp is not None and resp.status == 200, resp.status if resp else 0)
        page.wait_for_timeout(1300)
        scan(page, label)
        sw_txt = page.evaluate("(u) => fetch(u, {cache:'no-store'}).then(r => r.text())", url + sw_rel.split("/")[-1])
        check("[%s] sw.js 캐시 %s (이전 %s 없음)" % (label, cache_new, cache_old),
              ('CACHE_NAME = "%s"' % cache_new) in sw_txt and cache_old not in sw_txt,
              [l.strip() for l in sw_txt.split("\n") if "CACHE_NAME" in l][:1])
        css_txt = page.evaluate("""() => {
          const l = [...document.querySelectorAll('link[rel=stylesheet]')].map(x => x.getAttribute('href'))[0];
          return fetch(l, {cache:'no-store'}).then(r => r.text());
        }""")
        got_blocks = css_txt.count("@media print")
        check("[%s] @media print 블록 %d개 보존" % (label, print_blocks), got_blocks == print_blocks, got_blocks)
        st = page.evaluate(STYLE_JS, [s for s, _, _ in styles])
        for (sel, want, min_ratio), got in zip(styles, st):
            if got.get("missing"):
                check("[%s] %s 존재" % (label, sel), False)
                continue
            check("[%s] %s 글씨 %.1fpx (기대 %s)" % (label, sel, got["fs"], want), abs(got["fs"] - want) < 0.6, got)
            if min_ratio is not None:
                check("[%s] %s 줄간격 %.2f (>= %.2f)" % (label, sel, got["ratio"] or 0, min_ratio),
                      got["ratio"] is not None and got["ratio"] >= min_ratio, got)
        if shots:
            tall_shot(page, os.path.join(SHOT_DIR, shot_name))

        if label == "킹수학":
            # 해시로 열 수 없는 주요 화면은 KingMath API 로 이동
            page.evaluate("() => { window.KingMath.setGrade(4); }")
            page.wait_for_timeout(300)
            steps = [
                ("learn", "() => window.KingMath.go('learn')"),
                ("unit", "() => window.KingMath.openUnit('g4u6')"),
                ("quiz", "() => window.KingMath.startQuiz('g4u6')"),
                ("solve", "() => window.KingMath.startPractice('g4u6', 'basic')"),
                ("examRun", "() => window.KingMath.startExam('g4u6')"),
                ("drill", "() => window.KingMath.startDrill('challenge')"),
                ("drillMenu", "() => window.KingMath.go('drill')"),
                ("progress", "() => window.KingMath.go('progress')"),
                ("sheetView", "() => window.KingMath.openSheet()"),
            ]
            for name, js in steps:
                page.evaluate(js)
                page.wait_for_timeout(500)
                check("[킹수학 %s] 화면 열림" % name,
                      page.evaluate("() => document.body.getAttribute('data-screen')") == name,
                      page.evaluate("() => document.body.getAttribute('data-screen')"))
                scan(page, "킹수학 " + name)
        else:
            hashes = ["subjects", "exam", "report", "gaeb", "mission", "dday", "clinic", "reading", "plato",
                      "classday", "classdayTwin", "classdayBlank", "classdayReport", "classdayStudy",
                      "lasbook", "lasThink", "las777", "gumon", "ongri", "wordbook", "meta",
                      "livedu", "liveduSo", "liveduType", "liveduRecord"]
            for hsh in hashes:
                page.goto("about:blank")
                page.goto(url + "#" + hsh, wait_until="load")
                page.wait_for_timeout(800)
                scan(page, "킹아카데미 #" + hsh)

    check("콘솔 에러 없음", not errs, errs[:3])
    check("페이지 예외 없음", not perrs, perrs[:3])
    ctx.close()


def main():
    live = "--live" in sys.argv
    shots = "--shots" in sys.argv
    if shots:
        os.makedirs(SHOT_DIR, exist_ok=True)
    base = LIVE_URL if live else "http://127.0.0.1:%d/" % LOCAL_PORT
    if not base.endswith("/"):
        base += "/"
    httpd = None
    if not live:
        httpd = start_local()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
            run(browser, base, shots)
            browser.close()
    finally:
        if httpd:
            httpd.shutdown()
    ok = sum(1 for _, p in results if p)
    print("\n%d/%d passed" % (ok, len(results)))
    sys.exit(0 if ok == len(results) else 1)


if __name__ == "__main__":
    main()
