#!/usr/bin/env python3
"""킹한자 획순 데이터(strokes.js)를 만듭니다.

한자 78자의 획 중심선(median)을 Make Me a Hanzi 그래픽 자료에서 뽑아
0~100 칸 좌표의 꺾은선으로 줄여 저장합니다. 외부 요청 없이 앱 안에서
획순 애니메이션을 그리기 위한 것입니다.

자료: Make Me a Hanzi (https://github.com/skishore/makemeahanzi), Arphic Public License.
사용:
  curl -o /tmp/graphics.txt https://raw.githubusercontent.com/skishore/makemeahanzi/master/graphics.txt
  python3 tools/build_hanja_strokes.py /tmp/graphics.txt
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "hanja", "js", "strokes.js")
# 한국 자형 그대로 자료가 없는 두 글자는 모양이 같은 중국 자형으로 대신합니다.
ALIAS = {"晩": "晚", "顚": "顛"}
POINTS_PER_STROKE = 10


def load_need():
    sys.path.insert(0, HERE)
    import re
    src = open(os.path.join(HERE, "hanja", "js", "data.js"), encoding="utf-8").read()
    items = re.findall(r'text: "([^"]+)"', src)
    chars = set()
    for t in items:
        for c in t:
            chars.add(c)
    return sorted(chars)


def resample(points, n):
    """꺾은선을 길이 기준으로 n개 점으로 다시 나눕니다."""
    pts = [(float(x), float(y)) for x, y in points]
    if len(pts) == 1:
        return [pts[0]] * 2 if n > 1 else pts
    seg = []
    total = 0.0
    for i in range(1, len(pts)):
        d = math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
        seg.append(d)
        total += d
    if total <= 0:
        return [pts[0]] * n
    out = []
    for k in range(n):
        target = total * (k / (n - 1)) if n > 1 else 0
        run = 0.0
        for i, d in enumerate(seg):
            if run + d >= target or i == len(seg) - 1:
                t = 0 if d <= 0 else (target - run) / d
                t = min(max(t, 0.0), 1.0)
                x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t
                y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t
                out.append((x, y))
                break
            run += d
    return out


def main(path):
    need = load_need()
    want = {}
    for c in need:
        want[ALIAS.get(c, c)] = c
    found = {}
    with open(path, encoding="utf-8") as f:
        for line in f:
            try:
                o = json.loads(line)
            except ValueError:
                continue
            ch = o.get("character")
            if ch in want:
                found[ch] = o
    missing = [want[c] for c in want if c not in found]
    if missing:
        print("자료 없음:", "".join(missing))
        return 1
    rows = []
    for src_ch, app_ch in sorted(want.items(), key=lambda kv: kv[1]):
        med = found[src_ch]["medians"]
        strokes = []
        for stroke in med:
            pts = resample(stroke, POINTS_PER_STROKE)
            # Make Me a Hanzi 그래픽 좌표는 SVG 폰트 좌표계라 Y축이 위로 증가합니다
            # (범위 -124 ~ 900, SVG 변환 scale(1,-1) translate(0,-900)).
            # 캔버스는 아래로 증가하므로 y를 900 기준으로 뒤집습니다.
            strokes.append([[round(min(100.0, max(0.0, x * 100.0 / 1024.0)), 1),
                             round(min(100.0, max(0.0, (900.0 - y) * 100.0 / 1024.0)), 1)] for x, y in pts])
        rows.append((app_ch, strokes))
    lines = ["/* 킹한자 획순 데이터 — 글자마다 획 순서대로 중심선 좌표(0~100 칸).",
             " * 자료: Make Me a Hanzi (github.com/skishore/makemeahanzi), Arphic Public License.",
             " * tools/build_hanja_strokes.py 로 다시 만들 수 있습니다. */",
             "(function (global) {",
             '  "use strict";',
             "  global.STROKE_ORDER = global.STROKE_ORDER || {};",
             "  var D = {"]
    for ch, strokes in rows:
        body = json.dumps(strokes, ensure_ascii=False, separators=(",", ":"))
        lines.append('    "%s": %s,' % (ch, body))
    lines[-1] = lines[-1].rstrip(",")
    lines += ["  };", "  Object.keys(D).forEach(function (k) { global.STROKE_ORDER[k] = D[k]; });",
              "})(typeof window !== \"undefined\" ? window : this);", ""]
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("저장:", OUT, len(rows), "자", os.path.getsize(OUT), "bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "/tmp/graphics.txt"))
