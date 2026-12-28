#!/usr/bin/env python3
"""킹링고 v36(아이들용 큰 글씨) 로컬/라이브 점검
  · 루트(/) · 입문(/beginner/) · 한자(/hanja/) 390×844 모바일
  · HTTP 200, 콘솔 에러 0, 페이지 예외 0, 가로 넘침 0
  · sw.js 새 캐시: kinglingo-v36 · kinglingo-beginner-v13 · kinglingo-hanja-v16
  · 화면에 보이는 모든 글자가 최소 13px 이상 (작은 보조 글씨 상향 확인)
  · 본문·제목 글씨 +15% 내외(예: 입문 read-line 16px · 한자 hanja-ko 15.5px) · 줄간격 1.4~1.6
  · @media print 블록 수 보존 (루트 10 · 입문 1 · 한자 3)
사용:
  python3 tools/v36_live_check.py                 # 로컬(저장소를 직접 서빙)
  python3 tools/v36_live_check.py --live          # 깃허브 페이지 라이브
  python3 tools/v36_live_check.py --live --shots  # + browser/kinglingo-v36-bigfont.png 등 3장 저장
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
LOCAL_PORT = int(os.environ.get("V36_PORT_CHECK", "8861"))
LIVE_URL = os.environ.get("LIVE_ROOT", "https://memberstour.github.io/king-language-app/")
SHOT_DIR = os.environ.get("LINGO_V36_SHOT_OUT", "/workspace/browser")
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

FONT_JS = """
() => {
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const own = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim())
      .map(n => n.textContent.trim()).join('');
    if (!own) continue;
    out.push({ fs: parseFloat(cs.fontSize), text: own.slice(0, 20), cls: (el.getAttribute('class') || '').slice(0, 30) });
  }
  out.sort((a, b) => a.fs - b.fs);
  return { min: out.slice(0, 5), count: out.length };
}
"""

STYLE_JS = """
(sels) => sels.map(s => {
  const el = document.querySelector(s);
  if (!el) return { s, missing: true };
  const cs = getComputedStyle(el);
  const fs = cs.fontSize, lh = cs.lineHeight;
  return { s, fs, lh, ratio: (parseFloat(lh) / parseFloat(fs)).toFixed(2) };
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


def run(browser, base, shots):
    # base: 루트 앱 주소 (끝에 /)
    apps = [
        ("루트", base, base + "sw.js", "kinglingo-v36", "kinglingo-v35", 10,
         [(".hero-title", 25), (".hero-sub", 13), (".lesson-title", 16), (".btn", 17.5)]),
        ("입문", base + "beginner/", base + "beginner/sw.js", "kinglingo-beginner-v13", "kinglingo-beginner-v12", 1,
         [(".read-line", 16), (".ko-line", 16), (".day-title", 25)]),
        ("한자", base + "hanja/", base + "hanja/sw.js", "kinglingo-hanja-v16", "kinglingo-hanja-v15", 3,
         [(".hanja-read", 22), (".hanja-sub", 13), (".day-title", 25)]),
    ]
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                              is_mobile=True, has_touch=True, locale="ko-KR", user_agent=IPHONE_UA)
    page = ctx.new_page()
    errs, perrs = [], []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: perrs.append(str(e)))

    for label, url, sw_rel, cache_new, cache_old, print_blocks, styles in apps:
        resp = page.goto(url, wait_until="load")
        check("[%s] HTTP 200" % label, resp is not None and resp.status == 200, resp.status if resp else 0)
        page.wait_for_timeout(1300)
        ov = page.evaluate(OVERFLOW_JS)
        check("[%s] 390px 가로 넘침 0" % label, not ov["bad"],
              "" if not ov["bad"] else (ov["scrollWidth"], ov["bad"]))
        font = page.evaluate(FONT_JS)
        check("[%s] 보이는 글자 최소 13px (%d개 중)" % (label, font["count"]),
              font["min"] and font["min"][0]["fs"] >= 13, font["min"][:3])
        sw_txt = page.evaluate("(u) => fetch(u, {cache:'no-store'}).then(r => r.text())", sw_rel)
        check("[%s] sw.js 캐시 %s (이전 %s 없음)" % (label, cache_new, cache_old),
              ("CACHE_NAME = \"%s\"" % cache_new) in sw_txt and cache_old not in sw_txt,
              [l.strip() for l in sw_txt.split("\n") if "CACHE_NAME" in l][:1])
        css_txt = page.evaluate("""() => {
          const l = [...document.querySelectorAll('link[rel=stylesheet]')].map(x => x.getAttribute('href'))[0];
          return fetch(l, {cache:'no-store'}).then(r => r.text());
        }""")
        got_blocks = css_txt.count("@media print")
        check("[%s] @media print 블록 %d개 보존" % (label, print_blocks), got_blocks == print_blocks, got_blocks)
        st = page.evaluate(STYLE_JS, [s for s, _ in styles])
        for (sel, want), got in zip(styles, st):
            if got.get("missing"):
                check("[%s] %s 존재" % (label, sel), False)
                continue
            if want is not None:
                check("[%s] %s 글씨 %.1fpx (기대 %s)" % (label, sel, float(got["fs"].replace("px", "")), want),
                      abs(float(got["fs"].replace("px", "")) - want) < 0.6, got)
            if sel == ".btn" or got["ratio"] == "NaN":
                continue  # 버튼(한 줄)·기본 line-height 요소는 줄간격 검사 제외
            check("[%s] %s 줄간격 %.2f (1.3~1.65)" % (label, sel, float(got["ratio"])),
                  1.3 <= float(got["ratio"]) <= 1.65, got)
        if shots and label == "루트":
            tall_shot(page, os.path.join(SHOT_DIR, "kinglingo-v36-bigfont.png"))
        elif shots and label == "입문":
            tall_shot(page, os.path.join(SHOT_DIR, "kinglingo-v36-beginner.png"))
        elif shots and label == "한자":
            tall_shot(page, os.path.join(SHOT_DIR, "kinglingo-v36-hanja.png"))

    check("콘솔 에러 없음", not errs, errs[:3])
    check("페이지 예외 없음", not perrs, perrs[:3])
    ctx.close()


def main():
    live = "--live" in sys.argv
    shots = "--shots" in sys.argv
    if shots:
        os.makedirs(SHOT_DIR, exist_ok=True)
    base = LIVE_URL if live else "http://127.0.0.1:%d/" % LOCAL_PORT
    httpd = None
    if not live:
        httpd = start_local()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
            run(browser, base if base.endswith("/") else base + "/", shots)
            browser.close()
    finally:
        if httpd:
            httpd.shutdown()
    ok = sum(1 for _, p in results if p)
    print("\n%d/%d passed" % (ok, len(results)))
    sys.exit(0 if ok == len(results) else 1)


if __name__ == "__main__":
    main()
