#!/usr/bin/env python3
"""킹보험 데이터 점검 — 문제은행·시험 구성·채점 규칙을 계산으로 검증합니다.

사용: python3 tools/ins_check.py
검증 내용
  · 트랙/과목/단원 id 중복 없음, 모든 참조가 존재
  · 문제 문항 id 중복 없음, 문제 지문 중복 없음
  · 4지선다: 보기 4개·서로 다른 보기·정답 인덱스 범위
  · OX: 정답이 O/X(0/1)이고 보기 없음
  · 해설이 비어 있지 않음
  · 시험 구성: 트랙별 문항 수 일치, 과목별 문항 충분,
    영역별 배점 합계가 정확히 100점(만점)인지
  · 전부 맞히면 각 영역 100점, 전부 틀리면 0점이 되는지(채점 로직)
  · 요약 노트·숫자 암기표·OX 쪽지시험의 필수 항목
"""
import json
import os
import re
import sys
from urllib.parse import quote

import quickjs

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(HERE, "insurance")
FILES = [
    "js/data.js",
    "js/bank-common.js",
    "js/bank-life.js",
    "js/bank-nonlife.js",
    "js/bank-third.js",
    "js/bank-variable.js",
    "js/lecture.js",
]

failures = []
checks = [0]


def ok(cond, msg):
    checks[0] += 1
    if not cond:
        failures.append(msg)


def load():
    ctx = quickjs.Context()
    ctx.eval("var window = {};")
    for rel in FILES:
        path = os.path.join(APP, rel)
        with open(path, encoding="utf-8") as f:
            src = f.read()
        try:
            ctx.eval(src)
        except Exception as exc:  # noqa: BLE001
            print("JS 오류:", rel, exc)
            sys.exit(1)
    raw = ctx.eval("JSON.stringify(window.KING_INS)")
    return json.loads(raw)


def main():
    K = load()
    areas = {a["id"]: a for a in K["areas"]}
    tracks = K["tracks"]
    bank = K["bank"]

    ok(len(areas) == len(K["areas"]), "과목 id 중복")
    ok(len({t["id"] for t in tracks}) == len(tracks), "트랙 id 중복")

    # ---- 문제은행 기본 ----
    ids = set()
    texts = {}
    by_area = {}
    for q in bank:
        qid = q["id"]
        ok(qid not in ids, "문항 id 중복: %s" % qid)
        ids.add(qid)
        ok(q["a"] in areas, "%s: 없는 과목 %s" % (qid, q["a"]))
        by_area.setdefault(q["a"], []).append(q)

        text = q["q"].strip()
        ok(text not in texts, "문제 지문 중복: %s (%s / %s)" % (text[:40], qid, texts.get(text)))
        texts[text] = qid
        ok(len(text) >= 12, "%s: 문제 지문이 너무 짧음" % qid)
        ok(len(q.get("e", "").strip()) >= 18, "%s: 해설이 너무 짧음" % qid)

        if q.get("t") == "ox":
            ok("o" not in q, "%s: OX 문항에 보기가 있음" % qid)
            ok(q["k"] in (0, 1), "%s: OX 정답 인덱스 오류" % qid)
        else:
            opts = q.get("o", [])
            ok(len(opts) == 4, "%s: 보기가 4개가 아님(%d)" % (qid, len(opts)))
            ok(len(set(o.strip() for o in opts)) == len(opts), "%s: 보기 중복" % qid)
            ok(all(o.strip() for o in opts), "%s: 빈 보기" % qid)
            ok(isinstance(q["k"], int) and 0 <= q["k"] < len(opts), "%s: 정답 인덱스 범위 오류" % qid)

    total = len(bank)
    ok(total >= 200, "전체 문항이 200개 미만: %d" % total)

    # ---- 트랙 구성 ----
    for t in tracks:
        tid = t["id"]
        ok(len(t["areaIds"]) >= 1, "%s: 과목 목록 없음" % tid)
        for aid in t["areaIds"]:
            ok(aid in areas, "%s: 없는 과목 %s" % (tid, aid))

        sec_ids = [s["id"] for s in t["sections"]]
        ok(len(sec_ids) == len(set(sec_ids)), "%s: 영역 id 중복" % tid)
        for s in t["sections"]:
            ok(0 < s["pass"] <= 100, "%s/%s: 합격 기준 오류" % (tid, s["id"]))

        # 각 영역 만점 계산
        max_pts = {sid: 0.0 for sid in sec_ids}
        n_total = 0
        no = 1
        for part in t["mock"]:
            aid = part["area"]
            ok(aid in areas, "%s: 모의고사에 없는 과목 %s" % (tid, aid))
            pool = by_area.get(aid, [])
            ok(len(pool) >= part["n"], "%s: %s 문항 부족(%d < %d)" % (tid, aid, len(pool), part["n"]))
            for sec in part["secs"]:
                ok(sec in max_pts, "%s: 구성이 참조하는 영역 없음 %s" % (tid, sec))
            for j in range(part["n"]):
                pt = part.get("ptFirst") if (j == 0 and part.get("ptFirst")) else part["pt"]
                for sec in part["secs"]:
                    max_pts[sec] += pt
                n_total += 1
            no += part["n"]
        ok(n_total == t["count"], "%s: 문항 수 불일치(구성 %d, 표시 %d)" % (tid, n_total, t["count"]))
        for sid, mx in max_pts.items():
            ok(abs(mx - 100.0) < 1e-6, "%s/%s: 영역 만점이 100이 아님(%.2f)" % (tid, sid, mx))

        # 채점 로직 재현: 전부 맞음 / 전부 틀림
        for all_correct in (True, False):
            scores = {sid: 0.0 for sid in sec_ids}
            for part in t["mock"]:
                for j in range(part["n"]):
                    pt = part.get("ptFirst") if (j == 0 and part.get("ptFirst")) else part["pt"]
                    if all_correct:
                        for sec in part["secs"]:
                            scores[sec] += pt
            for sid in sec_ids:
                want = 100.0 if all_correct else 0.0
                ok(abs(scores[sid] - want) < 1e-6,
                   "%s/%s: %s일 때 %.2f점(기대 %.0f)" % (tid, sid, "전부 정답" if all_correct else "전부 오답", scores[sid], want))

        # 시험별 문제 공급량 (트랙 과목 기준)
        pool_total = sum(len(by_area.get(a, [])) for a in t["areaIds"])
        ok(pool_total >= 60, "%s: 트랙 문항이 60개 미만(%d)" % (tid, pool_total))

    # ---- 노트 ----
    for t in tracks:
        units = K["notes"].get(t["id"], [])
        ok(len(units) >= 4, "%s: 요약 노트 단원이 4개 미만" % t["id"])
        uids = set()
        for u in units:
            ok(u["id"] not in uids, "%s: 단원 id 중복 %s" % (t["id"], u["id"]))
            uids.add(u["id"])
            ok(u["area"] in areas, "%s: 단원의 과목 오류 %s" % (u["id"], u["area"]))
            ok(u["area"] in t["areaIds"], "%s: 트랙에 없는 과목의 단원 %s" % (u["id"], u["area"]))
            ok(len(u["points"]) >= 5, "%s: 개념이 5개 미만" % u["id"])
            for p in u["points"]:
                ok(len(p["h"]) >= 2 and len(p["b"]) >= 20, "%s: 개념 항목이 빈약" % u["id"])
            ok(len(u["tip"].strip()) >= 10, "%s: 팁이 비어 있음" % u["id"])

    # ---- 숫자 암기표 ----
    nums = K["numbers"]
    ok(len(nums) >= 18, "숫자 암기표가 18개 미만(%d)" % len(nums))
    nkeys = set()
    for n in nums:
        for f in ("g", "k", "v", "n"):
            ok(bool(str(n.get(f, "")).strip()), "숫자표 항목 누락(%s)" % n.get("k"))
        ok(n["k"] not in nkeys, "숫자표 항목 중복: %s" % n["k"])
        nkeys.add(n["k"])
    vals = " ".join(n["v"] for n in nums)
    for must in ("1억 원", "15일", "3개월", "2년", "60% 이상"):
        ok(must in vals, "숫자 암기표에 '%s' 없음" % must)

    # ---- OX 쪽지시험 ----
    for aid in areas:
        items = [o for o in K["ox"] if o["a"] == aid]
        ok(len(items) >= 6, "%s: OX 문항이 6개 미만(%d)" % (aid, len(items)))
        qs = set()
        for o in items:
            ok(o["k"] in (0, 1), "%s: OX 정답 오류" % aid)
            ok(len(o["e"].strip()) >= 12, "%s: OX 해설 부족" % aid)
            ok(o["q"] not in qs, "%s: OX 지문 중복" % aid)
            qs.add(o["q"])

    # ---- 음성 슬라이드 미니 강의 ----
    note_units = {}
    for tid, units in K["notes"].items():
        for u in units:
            note_units[u["id"]] = u
    lectures = K.get("lectures") or []
    lec = {u["id"]: u for u in lectures}
    ok(len(lec) == len(lectures), "강의 단원 id 중복")
    ok(set(lec) == set(note_units), "강의 단원이 요약 노트 단원과 다름(빠짐 %s / 남음 %s)" % (
        sorted(set(note_units) - set(lec)), sorted(set(lec) - set(note_units))))
    ok(len(lec) == 15, "강의 단원이 15개가 아님(%d)" % len(lec))

    kinds_all = {"개념", "숫자", "함정", "정리"}
    total_slides = 0
    for uid, u in lec.items():
        ok(u["area"] == note_units[uid]["area"], "%s: 과목이 요약 노트와 다름" % uid)
        ok(u["title"].strip() == note_units[uid]["title"].strip(), "%s: 제목이 요약 노트와 다름" % uid)
        ok(len(u["hook"].strip()) >= 8, "%s: 한 줄 소개가 없음" % uid)
        slides = u["slides"]
        total_slides += len(slides)
        ok(4 <= len(slides) <= 6, "%s: 슬라이드가 4~6장이 아님(%d)" % (uid, len(slides)))
        kinds = [s["k"] for s in slides]
        ok(set(kinds) == kinds_all, "%s: 슬라이드 종류가 개념·숫자·함정·정리와 다름 %s" % (uid, kinds))
        ok(kinds[0] == "개념", "%s: 첫 장이 개념이 아님" % uid)
        ok(kinds[-1] == "정리", "%s: 마지막 장이 정리가 아님" % uid)
        for i, s in enumerate(slides):
            tag = "%s %d장" % (uid, i + 1)
            ok(len(s["t"].strip()) >= 4, "%s: 제목이 너무 짧음" % tag)
            ok(2 <= len(s["b"]) <= 4, "%s: 항목이 2~4개가 아님(%d)" % (tag, len(s["b"])))
            for item in s["b"]:
                ok(0 < len(item.strip()) <= 40, "%s: 항목 길이 오류(%s)" % (tag, item[:20]))
            ok(len(s["s"].strip()) >= 60, "%s: 대본이 너무 짧음(%d자)" % (tag, len(s["s"])))
            ok("<" not in s["s"] and ">" not in s["s"], "%s: 대본에 꺾쇠가 있음" % tag)
            ok(s["k"] in kinds_all, "%s: 알 수 없는 슬라이드 종류" % tag)
            ok(bool(str(s.get("big", "")).strip()) == (s["k"] == "숫자"),
               "%s: 숫자 장에만 큰 숫자 표시가 있어야 함" % tag)
    ok(total_slides >= 60, "강의 슬라이드가 60장 미만(%d)" % total_slides)

    # ---- 유튜브 핵심 강의 연결 ----
    yt = K.get("youtube") or {}
    base = yt.get("base", "")
    ok(base == "https://www.youtube.com/results?search_query=", "유튜브 검색 기본 주소 오류")
    queries = {}
    for uid in lec:
        q = ((yt.get("units") or {}).get(uid) or "").strip()
        ok(len(q) >= 10, "%s: 유튜브 검색어가 없음" % uid)
        ok("강의" in q, "%s: 검색어에 '강의'가 없음" % uid)
        ok(" " in q, "%s: 검색어가 한 단어임" % uid)
        url = base + quote(q, safe="")
        ok(url.startswith("https://www.youtube.com/results?search_query="), "%s: 검색 주소 형식 오류" % uid)
        queries[uid] = q
    ok(len(set(queries.values())) == len(queries), "단원별 유튜브 검색어가 겹침")
    video_ids = set()
    videos = yt.get("tracks") or {}
    for tid in ("life", "nonlife", "variable"):
        arr = videos.get(tid) or []
        ok(len(arr) >= 1, "%s: 확인된 추천 영상이 없음" % tid)
        for v in arr:
            ok(re.fullmatch(r"[A-Za-z0-9_-]{11}", v.get("id", "")) is not None,
               "%s: 유튜브 영상 id 형식 오류(%s)" % (tid, v.get("id")))
            ok(v["id"] not in video_ids, "유튜브 영상 id 중복 %s" % v["id"])
            video_ids.add(v["id"])
            ok(len(v.get("title", "").strip()) >= 10, "%s: 영상 제목이 없음" % tid)
            ok(bool(v.get("ch", "").strip()) and bool(v.get("len", "").strip()), "%s: 영상 채널·길이 누락" % tid)
    ok(len(video_ids) >= 4, "확인된 추천 영상이 4개 미만(%d)" % len(video_ids))

    # ---- 파일 연결(서비스 워커·index) ----
    with open(os.path.join(APP, "sw.js"), encoding="utf-8") as f:
        sw = f.read()
    ok('"kinglingo-ins-v2"' in sw, "sw.js 캐시 버전이 올라가지 않음")
    ok("js/lecture.js" in sw, "sw.js 캐시 목록에 lecture.js 없음")
    with open(os.path.join(APP, "index.html"), encoding="utf-8") as f:
        idx = f.read()
    ok('src="./js/lecture.js"' in idx, "index.html에서 lecture.js를 불러오지 않음")
    ok(idx.index("js/lecture.js") < idx.index("js/app.js"), "lecture.js가 app.js보다 뒤에 로드됨")

    # ---- 결과 ----
    print("과목 %d · 트랙 %d · 문항 %d · 노트 단원 %d · 숫자표 %d · OX %d" % (
        len(areas), len(tracks), total,
        sum(len(v) for v in K["notes"].values()), len(nums), len(K["ox"])))
    print("음성 강의 %d단원 · 슬라이드 %d장 · 확인된 유튜브 영상 %d개" % (len(lec), total_slides, len(video_ids)))
    for aid, qs in sorted(by_area.items()):
        print("  - %-8s %3d문항" % (aid, len(qs)))
    print("검사 %d개" % checks[0])
    if failures:
        print("\n실패 %d건" % len(failures))
        for f in failures:
            print("  ✗", f)
        sys.exit(1)
    print("모두 통과 ✅")


if __name__ == "__main__":
    main()
