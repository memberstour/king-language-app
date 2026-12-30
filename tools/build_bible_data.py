#!/usr/bin/env python3
"""킹성경(한·영·중) 데이터 빌더 — 66권 × 3개 국어를 책별 JSON으로 나눠 bible/data/에 씁니다.

  한글  개역한글판(KRV, 1961) — /workspace/ccm-mr/data/bible-krv.json (thiagobodruk/bible ko_krv.json 유래)
  영어  World English Bible(WEB, 2000) — midvash/bible-data en/web (퍼블릭 도메인)
  中文  和合本(CUV, 1919 간체) — Ezra-Zhao/bible-cuv-dataset (CC BY 4.0, 1919년 공역)

출력
  bible/data/index.json            — 66권 목록·역본 정보·통계
  bible/data/<lang>/<NN>.json      — 책별 {b, ch:[[절…]]}, 절 번호 = index+1, 없는 절은 null
  bible/js/featured.js             — 추천 핵심 명구절(오늘의 말씀·암송 퀴즈용, 세 국어 본문 포함)

사용:
  python3 tools/build_bible_data.py \
      --krv /workspace/ccm-mr/data/bible-krv.json \
      --web /workspace/tmp-bible-src/web.json \
      --cuv-dir /workspace/tmp-bible-src/cuv \
      --out bible
"""
import argparse
import json
import os
import sys

# 정경 순서(1~66)와 和合本 데이터셋의 책 코드
CUV_CODES = (
    "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB "
    "PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP "
    "HAG ZEC MAL MAT MAR LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI "
    "2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV"
).split()

# 추천 핵심 명구절 (책번호, 장, 절, 주제)
FEATURED = [
    (1, 1, 1, "창조"),
    (6, 1, 9, "용기"),
    (5, 6, 5, "사랑"),
    (19, 23, 1, "위로"),
    (19, 91, 1, "위로"),
    (19, 119, 105, "지혜"),
    (20, 3, 5, "지혜"),
    (20, 3, 6, "지혜"),
    (21, 3, 1, "지혜"),
    (23, 40, 31, "소망"),
    (24, 29, 11, "소망"),
    (33, 6, 8, "정의"),
    (36, 3, 17, "사랑"),
    (40, 6, 33, "믿음"),
    (40, 7, 7, "기도"),
    (40, 11, 28, "위로"),
    (40, 22, 37, "사랑"),
    (42, 1, 37, "믿음"),
    (42, 6, 31, "사랑"),
    (43, 1, 1, "복음"),
    (43, 3, 16, "복음"),
    (43, 8, 32, "진리"),
    (43, 14, 6, "복음"),
    (43, 14, 27, "위로"),
    (43, 15, 5, "믿음"),
    (44, 1, 8, "복음"),
    (45, 8, 28, "소망"),
    (45, 8, 37, "믿음"),
    (45, 12, 2, "삶"),
    (46, 13, 13, "사랑"),
    (47, 5, 17, "복음"),
    (48, 5, 22, "성령"),
    (49, 2, 8, "복음"),
    (50, 4, 6, "기도"),
    (50, 4, 13, "믿음"),
    (51, 3, 23, "삶"),
    (52, 5, 17, "기도"),
    (55, 1, 7, "용기"),
    (58, 11, 1, "믿음"),
    (59, 1, 5, "지혜"),
    (60, 5, 7, "위로"),
    (62, 4, 8, "사랑"),
    (62, 4, 19, "사랑"),
    (66, 21, 4, "소망"),
]


def norm(s):
    return " ".join(str(s or "").split())


def load_krv(path):
    """[{name, ch:[[절…]]}] → 책별 절 배열 (1-indexed)"""
    d = json.load(open(path, encoding="utf-8"))
    books = []
    for b in d["books"]:
        chapters = []
        for ch in b["ch"]:
            arr = [None] + [norm(t) for t in ch]
            chapters.append(arr)
        books.append({"name": b["name"], "t": b["t"], "chapters": chapters})
    return books


def load_web(path):
    d = json.load(open(path, encoding="utf-8"))
    by_id = {b["bookId"]: b for b in d["books"]}
    books = []
    for i in range(1, 67):
        b = by_id[i]
        chapters = []
        for ch in b["chapters"]:
            mx = max(v["number"] for v in ch["verses"])
            arr = [None] * (mx + 1)
            for v in ch["verses"]:
                arr[v["number"]] = norm(v["text"])
            chapters.append(arr)
        books.append({"osis": b["book"], "name": b["englishName"],
                      "t": "old" if i <= 39 else "new", "chapters": chapters})
    return books


def load_cuv(dirpath):
    books = []
    for code in CUV_CODES:
        p = os.path.join(dirpath, code + ".jsonl")
        rows = [json.loads(l) for l in open(p, encoding="utf-8") if l.strip()]
        name = rows[0]["book"]
        chmap = {}
        for r in rows:
            chmap.setdefault(r["chapter"], {})[r["verse"]] = norm(r["text"])
        chapters = []
        for c in range(1, max(chmap) + 1):
            m = chmap.get(c, {})
            mx = max(m) if m else 0
            arr = [None] * (mx + 1)
            for v, t in m.items():
                arr[v] = t
            chapters.append(arr)
        books.append({"name": name, "t": rows[0]["testament"].lower(), "chapters": chapters})
    return books


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--krv", default="/workspace/ccm-mr/data/bible-krv.json")
    ap.add_argument("--web", default="/workspace/tmp-bible-src/web.json")
    ap.add_argument("--cuv-dir", default="/workspace/tmp-bible-src/cuv")
    ap.add_argument("--out", default=os.path.join(os.path.dirname(os.path.dirname(
        os.path.abspath(__file__))), "bible"))
    args = ap.parse_args()

    ko = load_krv(args.krv)
    en = load_web(args.web)
    zh = load_cuv(args.cuv_dir)
    assert len(ko) == len(en) == len(zh) == 66, (len(ko), len(en), len(zh))

    data_dir = os.path.join(args.out, "data")
    for lang in ("ko", "en", "zh"):
        os.makedirs(os.path.join(data_dir, lang), exist_ok=True)
    os.makedirs(os.path.join(args.out, "js"), exist_ok=True)

    langs = {"ko": ko, "en": en, "zh": zh}
    index = {
        "v": 1,
        "built": "2026-12-31",
        "translations": {
            "ko": {
                "name": "개역한글판", "short": "개역한글", "code": "KRV", "year": 1961,
                "lang": "ko-KR",
                "license": "퍼블릭 도메인 — 저작재산권 2011-12-31 만료 (대한성서공회 성명표시권·동일성유지권 존중)",
                "source": "성경전서 개역한글판 (thiagobodruk/bible ko_krv.json)"
            },
            "en": {
                "name": "World English Bible", "short": "WEB", "code": "WEB", "year": 2000,
                "lang": "en-US",
                "license": "퍼블릭 도메인 (Rainbow Missions, Inc.)",
                "source": "midvash/bible-data en/web · eBible.org engwebp"
            },
            "zh": {
                "name": "和合本 (간체)", "short": "和合本", "code": "CUV", "year": 1919,
                "lang": "zh-CN",
                "license": "퍼블릭 도메인 (1919년 공역) · 데이터 bible-cuv-dataset CC BY 4.0",
                "source": "Ezra-Zhao/bible-cuv-dataset (data/books/*.jsonl)"
            }
        },
        "stats": {"books": 66, "chapters": 0, "verses": {"ko": 0, "en": 0, "zh": 0}},
        "books": []
    }

    stats = {"ko": 0, "en": 0, "zh": 0}
    chapters_total = 0
    padded = 0
    missing = {"ko": 0, "en": 0, "zh": 0}
    for bi in range(66):
        kb, eb, zb = ko[bi], en[bi], zh[bi]
        nch = max(len(kb["chapters"]), len(eb["chapters"]), len(zb["chapters"]))
        chapters_total += nch
        assert len(kb["chapters"]) == len(eb["chapters"]) == len(zb["chapters"]), (bi + 1, len(kb["chapters"]), len(eb["chapters"]), len(zb["chapters"]))
        out = {"ko": [], "en": [], "zh": []}
        vcounts = []
        for ci in range(nch):
            arrs = {l: langs[l][bi]["chapters"][ci] for l in ("ko", "en", "zh")}
            mx = max(len(a) - 1 for a in arrs.values())
            row = {}
            for l, a in arrs.items():
                # 길이를 공통 최대 절 번호까지 늘리고, 없던 절은 null 유지
                if len(a) - 1 < mx:
                    padded += 1
                a = a + [None] * (mx + 1 - len(a))
                row[l] = a[1:]
                stats[l] += sum(1 for x in a[1:] if x)
                missing[l] += sum(1 for x in a[1:] if not x)
            vcounts.append(mx)
            for l in ("ko", "en", "zh"):
                out[l].append(row[l])
        for l in ("ko", "en", "zh"):
            p = os.path.join(data_dir, l, "%02d.json" % (bi + 1))
            with open(p, "w", encoding="utf-8") as f:
                json.dump({"b": bi + 1, "ch": out[l]}, f, ensure_ascii=False, separators=(",", ":"))
        index["books"].append({
            "i": bi + 1,
            "o": eb["osis"],
            "t": "OT" if bi < 39 else "NT",
            "ko": kb["name"], "en": eb["name"], "zh": zb["name"],
            "ch": nch, "vc": vcounts
        })
    index["stats"]["chapters"] = chapters_total
    index["stats"]["verses"] = stats
    with open(os.path.join(data_dir, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))

    # 추천 명구절 — 세 국어 본문을 빌드 시점에 뽑아 넣습니다.
    feat = []
    for b, c, v, tag in FEATURED:
        texts = {}
        for l in ("ko", "en", "zh"):
            a = langs[l][b - 1]["chapters"][c - 1]
            t = a[v] if v < len(a) else None
            if not t:
                print("WARN: featured verse missing", l, b, c, v, file=sys.stderr)
            texts[l] = t or ""
        feat.append({"b": b, "c": c, "v": v, "tag": tag,
                     "ko": texts["ko"], "en": texts["en"], "zh": texts["zh"]})
    with open(os.path.join(args.out, "js", "featured.js"), "w", encoding="utf-8") as f:
        f.write("/* 추천 핵심 명구절 %d개 — tools/build_bible_data.py가 생성 (본문은 세 역본에서 추출) */\n" % len(feat))
        f.write("window.KING_BIBLE_FEATURED = ")
        json.dump(feat, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    total_kb = 0
    for root, _, files in os.walk(data_dir):
        for fn in files:
            total_kb += os.path.getsize(os.path.join(root, fn))
    print("books=66 chapters=%d verses=%s (null:%s) padded=%d data=%.1fMB featured=%d" % (
        chapters_total, stats, missing, padded, total_kb / 1048576.0, len(feat)))
    # 검증: 대표 구절
    for b, c, v in [(1, 1, 1), (43, 3, 16), (19, 23, 1)]:
        for l in ("ko", "en", "zh"):
            print(" %s %d:%d:%d %s" % (l, b, c, v, langs[l][b - 1]["chapters"][c - 1][v][:70]))


if __name__ == "__main__":
    main()
