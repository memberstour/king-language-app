#!/usr/bin/env python3
"""킹홈트 데이터 점검 — 동작·코스·시간·칼로리·자세 그림을 계산으로 검증합니다.

사용: python3 tools/fit_check.py
검증 내용
  · 동작 24개 이상, 모드별 코스 4개 이상, 모든 동작이 코스에서 쓰이는가
  · 동작 id·이름 중복 없음, 운동 시간 30~45초, 강도(MET) 범위
  · 코스 참조가 모두 존재하고 모드가 섞이지 않는가, 한 라운드 안에서 같은 동작이 두 번 나오지 않는가
  · 시간 계산: (동작 시간 합) + 15초 × (동작 수 − 1) = 코스 총 시간, 코스 이름의 "N분"과 일치
  · 칼로리 계산이 분당 2~12kcal 범위이고, JS 계산식과 파이썬 재계산이 같은가
  · 동작마다 자세 그림(SVG)이 NaN·undefined 없이 그려지는가, 매트 자세는 관절 좌표가 모두 있는가
  · 영상 연결: 동작 36개·코스 10개마다 유튜브 검색어(yt)가 있고, 앱은 가짜 영상 ID 없이 검색 링크로 연결하는가
  · 영상 가이드: 전체 화면 슬라이드(#guide)·재생/일시정지·이전/다음·배속 0.8x/1.0x/1.2x·음성 토글·TTS 자동 진행이 구현됐는가
  · 독립 PWA 구성: manifest.json, sw.js(kinglingo-fit-v2), 아이콘, localStorage 키(king_fit_v1), A4 인쇄 CSS
"""
import json
import os
import re
import sys

import quickjs

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP_DIR = os.path.join(HERE, "fitness")
REST_SEC = 15
WEIGHT = 70

failures = []
checks = [0]


def ok(cond, msg, detail=""):
    checks[0] += 1
    if not cond:
        failures.append(msg + ((" — " + str(detail)) if detail else ""))
    return bool(cond)


def close(a, b, tol=0.001):
    return abs(a - b) <= tol


def load_data():
    ctx = quickjs.Context()
    ctx.eval("var window = {}; var document = undefined;")
    for name in ("js/data.js", "js/poses.js"):
        with open(os.path.join(APP_DIR, name), encoding="utf-8") as f:
            ctx.eval(f.read())
    script = """
    (function () {
      var D = window.KF_DATA;
      var out = { exercises: [], routines: [], stats: {}, svg: {}, modes: Object.keys(D.modes), rest: D.REST_SEC };
      D.exercises.forEach(function (e) {
        out.exercises.push({ id: e.id, name: e.name, mode: e.mode, part: e.part, equip: e.equip,
          sec: e.sec, met: e.met, cues: e.cues, breath: e.breath, caution: e.caution, alt: e.alt,
          yt: e.yt, pose: e.pose, fam: e.pose && e.pose.fam });
        try { out.svg[e.id] = window.KF_POSE.render(e.pose); } catch (err) { out.svg[e.id] = "ERROR:" + err; }
      });
      D.routines.forEach(function (r) {
        var s = D.routineStats(r, %d);
        out.routines.push({ id: r.id, name: r.name, mode: r.mode, level: r.level, rounds: r.rounds || 1,
          items: r.items, desc: r.desc, emoji: r.emoji, yt: r.yt,
          count: s.count, work: s.work, rest: s.rest, total: s.total, minutes: s.minutes, kcal: s.kcal });
      });
      return JSON.stringify(out);
    })()
    """ % WEIGHT
    return json.loads(ctx.eval(script))


def main():
    data = load_data()
    exercises = data["exercises"]
    routines = data["routines"]
    by_id = {e["id"]: e for e in exercises}

    # ── 1. 규모 ──
    ok(len(exercises) >= 24, "동작이 24개 이상이어야 함", len(exercises))
    for mode in ("safe", "full"):
        n = len([r for r in routines if r["mode"] == mode])
        ok(4 <= n <= 6, "%s 모드 코스가 4~6개여야 함" % mode, n)
        ex = [e for e in exercises if e["mode"] == mode]
        ok(len(ex) >= 8, "%s 모드 동작이 8개 이상이어야 함" % mode, len(ex))

    # ── 2. 동작 ──
    ids = [e["id"] for e in exercises]
    names = [e["name"] for e in exercises]
    ok(len(set(ids)) == len(ids), "동작 id 중복", sorted({i for i in ids if ids.count(i) > 1}))
    ok(len(set(names)) == len(names), "동작 이름 중복", sorted({i for i in names if names.count(i) > 1}))
    for e in exercises:
        ok(e["mode"] in ("safe", "full"), "%s: 모드 값" % e["id"], e["mode"])
        ok(30 <= e["sec"] <= 45, "%s: 운동 시간이 30~45초여야 함" % e["id"], e["sec"])
        ok(2.0 <= e["met"] <= 7.5, "%s: MET 범위" % e["id"], e["met"])
        ok(isinstance(e["cues"], list) and len(e["cues"]) == 3 and all(c and c.strip() for c in e["cues"]),
           "%s: 핵심 자세 포인트 3개" % e["id"], e["cues"])
        for field, label in (("breath", "호흡"), ("caution", "주의"), ("alt", "조절 팁")):
            ok(isinstance(e[field], str) and len(e[field].strip()) >= 8, "%s: %s 문장" % (e["id"], label))
        ok(bool(e["part"]) and bool(e["equip"]), "%s: 부위·도구 표시" % e["id"])
        if e["mode"] == "safe":
            ok(e["equip"] in ("의자", "매트", "벽"), "%s: 안전 모드는 의자·매트·벽만" % e["id"], e["equip"])
        else:
            ok(e["equip"] in ("매트", "맨몸"), "%s: 전신 모드는 매트·맨몸만" % e["id"], e["equip"])

    # 영상 검색어 — 비어 있거나 가짜 영상 주소가 섞이지 않았는가
    for e in exercises:
        q = e.get("yt")
        ok(isinstance(q, str) and 6 <= len(q.strip()) <= 60, "%s: 유튜브 검색어" % e["id"], q)
        ok(isinstance(q, str) and "http" not in q and "watch?v=" not in q, "%s: 검색어에 주소가 섞임" % e["id"], q)
        if isinstance(q, str):
            ok(e["name"].split()[0] in q or e["part"].split("·")[0] in q, "%s: 검색어가 동작과 무관" % e["id"], q)

    # 자세 그림
    for e in exercises:
        svg = data["svg"].get(e["id"], "")
        ok(svg.startswith("<svg") and svg.endswith("</svg>"), "%s: 자세 그림 SVG" % e["id"], svg[:40])
        ok("NaN" not in svg and "undefined" not in svg and "ERROR" not in svg,
           "%s: 자세 그림에 NaN/undefined 없음" % e["id"])
        lines = svg.count("<line")
        ok(lines >= 6, "%s: 자세 그림 선 개수" % e["id"], lines)
        ok(e["fam"] in ("stand", "sit", "mat", "front"), "%s: 자세 종류" % e["id"], e["fam"])
        if e["fam"] == "mat":
            pts = e["pose"].get("pts") or {}
            for key in ("head", "shoulder", "hip", "knee", "ankle", "elbow", "hand"):
                ok(isinstance(pts.get(key), list) and len(pts[key]) == 2,
                   "%s: 매트 자세 좌표 %s" % (e["id"], key),
                   pts.get(key))

    # ── 3. 코스 ──
    rid = [r["id"] for r in routines]
    rnames = [r["name"] for r in routines]
    ok(len(set(rid)) == len(rid), "코스 id 중복", sorted({i for i in rid if rid.count(i) > 1}))
    ok(len(set(rnames)) == len(rnames), "코스 이름 중복", sorted({i for i in rnames if rnames.count(i) > 1}))

    used = set()
    for r in routines:
        ok(r["mode"] in ("safe", "full"), "%s: 코스 모드" % r["id"], r["mode"])
        ok(1 <= r["rounds"] <= 3, "%s: 라운드 수" % r["id"], r["rounds"])
        ok(len(r["items"]) >= 4, "%s: 코스 동작 4개 이상" % r["id"], len(r["items"]))
        ok(len(set(r["items"])) == len(r["items"]), "%s: 한 라운드 안 동작 중복" % r["id"],
           sorted({i for i in r["items"] if r["items"].count(i) > 1}))
        for i in r["items"]:
            ok(i in by_id, "%s: 없는 동작 참조" % r["id"], i)
            if i in by_id:
                ok(by_id[i]["mode"] == r["mode"], "%s: 코스와 동작 모드 불일치" % r["id"], i)
                used.add(i)
        ok(isinstance(r["desc"], str) and len(r["desc"]) >= 8, "%s: 코스 설명" % r["id"])
        ok(bool(r["emoji"]), "%s: 코스 이모지" % r["id"])

    # 모든 동작이 어느 코스에서 쓰이는가
    for e in exercises:
        ok(e["id"] in used, "%s: 어떤 코스에도 없는 동작" % e["id"])

    # ── 4. 시간·칼로리 계산 ──
    for r in routines:
        items = [by_id[i] for i in r["items"]] * r["rounds"]
        work = sum(i["sec"] for i in items)
        rest = REST_SEC * (len(items) - 1)
        total = work + rest
        ok(r["count"] == len(items), "%s: 동작 수 계산" % r["id"], (r["count"], len(items)))
        ok(close(r["work"], work), "%s: 운동 시간 합" % r["id"], (r["work"], work))
        ok(close(r["rest"], rest), "%s: 휴식 시간 합" % r["id"], (r["rest"], rest))
        ok(close(r["total"], total), "%s: 총 시간" % r["id"], (r["total"], total))
        ok(close(r["minutes"], total / 60.0), "%s: 분 환산" % r["id"], r["minutes"])
        met_sec = sum(i["sec"] * i["met"] for i in items)
        kcal = met_sec / 60.0 * 3.5 * WEIGHT / 200.0 + rest / 60.0 * 1.3 * 3.5 * WEIGHT / 200.0
        ok(close(r["kcal"], round(kcal)), "%s: 칼로리 계산" % r["id"], (r["kcal"], round(kcal)))
        per_min = r["kcal"] / (r["minutes"] or 1)
        ok(2.0 <= per_min <= 12.0, "%s: 분당 칼로리 범위" % r["id"], round(per_min, 1))
        ok(3.0 <= r["minutes"] <= 30.0, "%s: 코스 길이 3~30분" % r["id"], round(r["minutes"], 1))
        label = re.search(r"(\d+)\s*분", r["name"])
        if label:
            ok(abs(float(label.group(1)) - r["minutes"]) <= 1.2,
               "%s: 이름의 분과 실제 시간" % r["id"], (label.group(1), round(r["minutes"], 2)))

    for r in routines:
        q = r.get("yt")
        ok(isinstance(q, str) and 6 <= len(q.strip()) <= 60, "%s: 코스 유튜브 검색어" % r["id"], q)
        ok(isinstance(q, str) and "http" not in q and "watch?v=" not in q, "%s: 코스 검색어에 주소가 섞임" % r["id"], q)
        ok(isinstance(q, str) and any(w in q for w in ("홈트", "스트레칭", "운동")), "%s: 코스 검색어에 운동 낱말" % r["id"], q)

    # 전신 모드에 10·15·25분 코스가 있는가
    full_names = " ".join(r["name"] for r in routines if r["mode"] == "full")
    for word in ("10분", "15분", "25분"):
        ok(word in full_names, "전신 모드에 %s 코스" % word, full_names)
    ok(any(r["rounds"] > 1 for r in routines), "라운드를 도는 코스가 하나 이상")

    # ── 5. 독립 PWA 구성 ──
    manifest_path = os.path.join(APP_DIR, "manifest.json")
    ok(os.path.isfile(manifest_path), "manifest.json 없음")
    if os.path.isfile(manifest_path):
        with open(manifest_path, encoding="utf-8") as f:
            mf = json.load(f)
        ok("킹홈트" in mf.get("name", ""), "manifest 이름", mf.get("name"))
        ok(mf.get("short_name") == "킹홈트", "manifest 짧은 이름", mf.get("short_name"))
        ok(mf.get("start_url") == "./" and mf.get("scope") == "./", "manifest 시작·범위", (mf.get("start_url"), mf.get("scope")))
        ok(mf.get("display") == "standalone", "manifest 표시 방식", mf.get("display"))
        sizes = {i.get("sizes") for i in mf.get("icons", [])}
        ok("192x192" in sizes and "512x512" in sizes, "manifest 아이콘 크기", sizes)
        ok(any(i.get("purpose") == "maskable" for i in mf.get("icons", [])), "maskable 아이콘")
        for icon in mf.get("icons", []):
            ok(os.path.isfile(os.path.join(APP_DIR, icon["src"].lstrip("./"))), "아이콘 파일 없음", icon["src"])

    sw_path = os.path.join(APP_DIR, "sw.js")
    ok(os.path.isfile(sw_path), "sw.js 없음")
    if os.path.isfile(sw_path):
        with open(sw_path, encoding="utf-8") as f:
            sw = f.read()
        ok('CACHE_NAME = "kinglingo-fit-v2"' in sw, "서비스워커 캐시 이름", "kinglingo-fit-v2")
        assets = re.findall(r'"\./([^"]*)"', sw.split("var ASSETS")[1].split("];")[0])
        ok(len(assets) >= 6, "서비스워커 자산 목록", assets)
        for asset in assets:
            if asset in ("", "/"):
                continue
            ok(os.path.isfile(os.path.join(APP_DIR, asset)), "서비스워커 자산 파일 없음", asset)
        core = ["index.html", "css/styles.css", "js/data.js", "js/poses.js", "js/app.js", "manifest.json"]
        for asset in core:
            ok(asset in assets, "서비스워커에 %s 누락" % asset)

    with open(os.path.join(APP_DIR, "index.html"), encoding="utf-8") as f:
        html = f.read()
    ok('href="./manifest.json"' in html, "index: manifest 연결")
    ok('apple-mobile-web-app-capable' in html and 'apple-touch-icon' in html, "index: 홈 화면 앱 메타")
    ok('name="viewport"' in html and "viewport-fit=cover" in html, "index: 뷰포트")
    ok("./js/data.js" in html and "./js/poses.js" in html and "./js/app.js" in html, "index: 스크립트 연결")
    ok('href="./css/styles.css"' in html, "index: 스타일 연결")
    for ref in re.findall(r'(?:href|src)="\./([^"]+)"', html):
        ok(os.path.isfile(os.path.join(APP_DIR, ref)), "index: 없는 파일 참조", ref)

    with open(os.path.join(APP_DIR, "js/app.js"), encoding="utf-8") as f:
        app = f.read()
    ok('KEY = "king_fit_v1"' in app, "localStorage 키 이름", "king_fit_v1")
    ok("window.print()" in app, "A4 인쇄 호출")
    ok("speechSynthesis" in app and "AudioContext" in app, "음성·비프 구현")
    ok("serviceWorker.register" in app, "서비스워커 등록")

    # ── 6. 영상 가이드·유튜브 연결 ──
    ok("https://www.youtube.com/results?search_query=" in app, "유튜브 검색 링크 구성")
    ok("encodeURIComponent" in app, "검색어 URL 인코딩")
    ok('target="_blank"' in app and 'rel="noopener noreferrer"' in app, "새 탭 안전 링크")
    ok('watch?v=' not in app and 'youtu.be/' not in app, "가짜·추정 영상 ID 없음")
    for label in ("🎬 영상 가이드로 보기", "📺 유튜브 영상 보기", "🎬", "📺"):
        ok(label in app, "화면 문구: %s" % label)
    ok("function openGuide" in app and "function startGuideSlide" in app and "function advanceGuide" in app,
       "가이드 플레이어 구현")
    ok("speechSynthesis" in app and "SpeechSynthesisUtterance" in app and "u.onend" in app, "가이드 TTS 자동 진행")
    ok("GUIDE_SPEEDS = [0.8, 1.0, 1.2]" in app, "가이드 배속 3단계", "0.8/1.0/1.2")
    ok("guideMs" in app and "setTimeout" in app, "음성이 없어도 자동으로 넘어감")
    ok("guideNext" in app and "guidePrev" in app and "toggleGuide" in app and "toggleGuideVoice" in app,
       "가이드 이전·다음·재생·음성 토글")
    ok("guideState" in app, "가이드 상태 노출(검사용)")

    for anchor in ('id="guide"', 'id="gSlide"', 'id="gPlay"', 'id="gNext"', 'id="gPrev"', 'id="gSpeed"',
                   'id="gSound"', 'id="gClose"', 'id="gBar"'):
        ok(anchor in html, "index: %s" % anchor)
    ok("aria-live=\"polite\"" in html, "index: 가이드 슬라이드 낭독 알림")

    with open(os.path.join(APP_DIR, "css/styles.css"), encoding="utf-8") as f:
        css = f.read()
    ok("@page" in css and "A4" in css, "A4 인쇄 페이지 규칙")
    ok("@media print" in css, "인쇄 미디어 규칙")
    ok("#guide" in css and ".guide-slide" in css and ".guide-controls" in css, "가이드 전체 화면 스타일")
    ok(".mv-yt" in css and ".media-row" in css and ".rec-actions" in css, "영상 버튼 스타일")

    # ── 결과 ──
    print("킹홈트 데이터 점검 — 검사 %d개" % checks[0])
    print("동작 %d개 · 코스 %d개 (안전 %d / 전신 %d)" % (
        len(exercises), len(routines),
        len([r for r in routines if r["mode"] == "safe"]),
        len([r for r in routines if r["mode"] == "full"])))
    for r in routines:
        print("  · %-16s %2d동작 %5.1f분 %4dkcal" % (r["id"], r["count"], r["minutes"], r["kcal"]))
    if failures:
        print("\n실패 %d건:" % len(failures))
        for f in failures[:40]:
            print("  ✗", f)
        return 1
    print("\n모두 통과 (%d/%d)" % (checks[0], checks[0]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
