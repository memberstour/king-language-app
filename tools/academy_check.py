#!/usr/bin/env python3
"""킹아카데미 자체 점검 — 데이터·계산·화면 흐름을 quickjs에서 실행해 검사합니다.
사용: python3 tools/academy_check.py
"""
import json
import os
import sys

import quickjs

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = [
    "tools/domshim.js",
    "academy/js/data.js",
    "academy/js/data-science.js",
    "academy/js/data-social.js",
    "academy/js/data-history.js",
    "academy/js/data-linked.js",
    "academy/js/data-spots.js",
    "academy/js/data-reading.js",
    "academy/js/data-plato.js",
    "academy/js/data-classday.js",
    "academy/js/data-v4.js",
    "academy/js/data-livedu.js",
    "academy/js/plato.js",
    "academy/js/classday.js",
    "academy/js/v4.js",
    "academy/js/livedu.js",
    "academy/js/store.js",
    "academy/js/app.js",
    "tools/academy_selftest.js",
]


def main():
    ctx = quickjs.Context()
    for rel in FILES:
        path = os.path.join(HERE, rel)
        with open(path, encoding="utf-8") as f:
            try:
                ctx.eval(f.read())
            except Exception as e:  # noqa: BLE001
                print("EVAL FAIL:", rel, e)
                return 1
    out = json.loads(ctx.eval("__acadRun()"))
    for r in out["results"]:
        mark = "PASS" if r["ok"] else "FAIL"
        print(f"[{mark}] {r['name']}" + (f"  ({r['extra']})" if r["extra"] else ""))
    print(f"\n{out['total'] - out['failed']}/{out['total']} passed")
    return 0 if out["failed"] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
