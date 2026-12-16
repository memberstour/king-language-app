#!/usr/bin/env python3
"""킹한자 급수별 자료(grades.js)와 획순 자료(strokes.js)를 만듭니다.

자료
- 급수별 배정한자·훈음·부수·획수: 한국어문회 홈페이지 배정한자 XLS를 CSV로 옮긴
  rycont/hanja-grade-dataset (데이터 저작권은 사단법인 한국어문회).
- 대표 어휘(한자어 + 한글): jjm4000/okpyeon 사전 자료 (CC BY-SA 4.0,
  한국어 위키낱말사전·우리말샘 등에서 모은 것)와 국립국어원 표준국어대사전 낱말
  (ongocompany/hanjadict-data, CC BY-SA 4.0).
- 획순 중심선: Make Me a Hanzi graphics.txt (Arphic Public License).

사용
  python3 tools/build_hanja_grades.py <hanja.csv> <okpyeon-data-dir> <graphics.txt> [ko_words.tsv]
"""
import csv
import json
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_GRADES = os.path.join(HERE, "hanja", "js", "grades.js")
OUT_STROKES = os.path.join(HERE, "hanja", "js", "strokes.js")

# 한국어문회 급수 순서 (하위 급수 → 상위 급수)
LEVELS = ["8급", "7급Ⅱ", "7급", "6급Ⅱ", "6급", "5급Ⅱ", "5급", "4급Ⅱ", "4급", "3급Ⅱ", "3급"]
GRADES = [
    # code, 이름, 누적에 넣는 급수, 신습으로 보는 급수, 설명
    ("g7", "7급", LEVELS[:3], LEVELS[1:3], "한국어문회 7급 · 누적 150자"),
    ("g6", "6급", LEVELS[:5], LEVELS[3:5], "한국어문회 6급 · 누적 300자"),
    ("g5", "5급", LEVELS[:7], LEVELS[5:7], "한국어문회 5급 · 누적 500자"),
    ("g4", "4급", LEVELS[:9], LEVELS[7:9], "한국어문회 4급 · 누적 1,000자"),
    ("g3", "3급", LEVELS[:11], LEVELS[9:11], "한국어문회 3급(국가공인) · 누적 1,817자"),
]

# 부수 이름 (214 부수 + 자료에 쓰인 형태)
RADICAL_NAMES = {
    "一": "한일", "丨": "뚫을곤", "丶": "점주", "丿": "삐침별", "乙": "새을", "亅": "갈고리궐",
    "二": "두이", "亠": "돼지해머리", "人": "사람인", "儿": "어진사람인", "入": "들입", "八": "여덟팔",
    "冂": "먼데경", "冖": "민갓머리", "冫": "이수변", "几": "안석궤", "凵": "위터진입구", "刀": "칼도",
    "力": "힘력", "勹": "쌀포", "匕": "비수비", "匚": "튼입구몸", "匸": "감출혜몸", "十": "열십",
    "卜": "점복", "卩": "무릎마디절", "厂": "민엄호", "厶": "사사로울사", "又": "또우", "口": "입구",
    "囗": "큰입구몸", "土": "흙토", "士": "선비사", "夂": "뒤져올치", "夊": "천천히걸을쇠", "夕": "저녁석",
    "大": "큰대", "女": "계집녀", "子": "아들자", "宀": "갓머리", "寸": "마디촌", "小": "작을소",
    "尢": "절름발이왕", "尸": "주검시", "屮": "싹날철", "山": "뫼산", "巛": "개울천", "工": "장인공",
    "己": "몸기", "巾": "수건건", "干": "방패간", "广": "엄호", "廴": "긴걸음걸이인", "廾": "두손들공",
    "弋": "주살익", "弓": "활궁", "彐": "돼지머리계", "彡": "터럭삼", "彳": "두인변", "心": "마음심",
    "戈": "창과", "戶": "지게호", "手": "손수", "支": "지탱할지", "攴": "칠복", "文": "글월문",
    "斗": "말두", "斤": "도끼근", "方": "모방", "无": "없을무", "日": "날일", "曰": "가로왈",
    "月": "달월", "木": "나무목", "欠": "하품흠", "止": "그칠지", "歹": "죽을사변", "殳": "갖은등글월문",
    "毋": "말무", "比": "견줄비", "毛": "털모", "氏": "성씨씨", "气": "기운기", "水": "물수",
    "火": "불화", "爪": "손톱조", "父": "아비부", "爻": "점괘효", "爿": "널조각장", "片": "조각편",
    "牙": "어금니아", "牛": "소우", "犬": "개견", "玄": "검을현", "玉": "구슬옥", "瓜": "오이과",
    "瓦": "기와와", "甘": "달감", "生": "날생", "用": "쓸용", "田": "밭전", "疋": "발소",
    "疒": "병질엄", "癶": "걸을발", "白": "흰백", "皮": "가죽피", "皿": "그릇명", "目": "눈목",
    "矛": "창모", "矢": "화살시", "石": "돌석", "示": "보일시", "禸": "짐승발자국유", "禾": "벼화",
    "穴": "구멍혈", "立": "설립", "竹": "대죽", "米": "쌀미", "糸": "실사", "缶": "장군부",
    "网": "그물망", "羊": "양양", "羽": "깃우", "老": "늙을로", "而": "말이을이", "耒": "가래뢰",
    "耳": "귀이", "聿": "붓율", "肉": "고기육", "臣": "신하신", "自": "스스로자", "至": "이를지",
    "臼": "절구구", "舌": "혀설", "舛": "어그러질천", "舟": "배주", "艮": "괘명간", "色": "빛색",
    "艸": "풀초", "虍": "범호엄", "虫": "벌레충", "血": "피혈", "行": "다닐행", "衣": "옷의",
    "襾": "덮을아", "見": "볼견", "角": "뿔각", "言": "말씀언", "谷": "골곡", "豆": "콩두",
    "豕": "돼지시", "豸": "벌레치", "貝": "조개패", "赤": "붉을적", "走": "달릴주", "足": "발족",
    "身": "몸신", "車": "수레거", "辛": "매울신", "辰": "별진", "辵": "책받침", "邑": "고을읍",
    "酉": "닭유", "釆": "분별할변", "里": "마을리", "金": "쇠금", "長": "길장", "門": "문문",
    "阜": "언덕부", "隶": "미칠이", "隹": "새추", "雨": "비우", "靑": "푸를청", "非": "아닐비",
    "面": "낯면", "革": "가죽혁", "韋": "가죽위", "韭": "부추구", "音": "소리음", "頁": "머리혈",
    "風": "바람풍", "飛": "날비", "食": "밥식", "首": "머리수", "香": "향기향", "馬": "말마",
    "骨": "뼈골", "高": "높을고", "髟": "머리털표", "鬥": "싸울투", "鬯": "울창주창", "鬲": "솥력",
    "鬼": "귀신귀", "魚": "물고기어", "鳥": "새조", "鹵": "소금밭로", "鹿": "사슴록", "麻": "삼마",
    "黃": "누를황", "黍": "기장서", "黑": "검을흑", "黹": "바느질할치", "黽": "맹꽁이맹", "鼎": "솥정",
    "鼓": "북고", "鼠": "쥐서", "鼻": "코비", "齊": "가지런할제", "齒": "이치", "龍": "용룡",
    "龜": "거북귀", "龠": "피리약", "幺": "작을요", "麥": "보리맥",
}

# 한국 자형이 자료에 없을 때 모양이 같은 중국 자형으로 대신합니다.
ALIAS = {
    "倣": "仿", "値": "值", "僞": "偽", "卽": "即", "姉": "姊", "屛": "屏", "峯": "峰", "愼": "慎",
    "慙": "慚", "擧": "舉", "敍": "敘", "敎": "教", "旣": "既", "晩": "晚", "査": "查", "槪": "概",
    "氷": "冰", "汚": "汙", "淸": "清", "爲": "為", "玆": "茲", "硏": "研", "窓": "窗", "竝": "並",
    "粧": "妝", "絃": "弦", "絶": "絕", "緖": "緒", "郞": "郎", "鄕": "鄉", "鎭": "鎮", "鑛": "礦",
    "隣": "鄰", "隷": "隸", "顔": "顏", "飜": "翻", "飮": "飲", "鬪": "鬭", "顚": "顛",
    "眞": "真", "汚": "污",
}

# 손으로 채운 예시 낱말 — 실제로 그 한자를 쓰는 한자어만 넣습니다.
# (자료에 낱말이 없거나 하나뿐인 글자를 위해)
MANUAL_EX = {
    "汝": [("여등", "汝等")],
    "雁": [("안서", "雁書")],
    "鴻": [("홍수", "鴻水")],
    "禾": [("화곡", "禾穀")],
    "雖": [("수연", "雖然")],
    "聘": [("초빙", "招聘")],
    "勉": [("면학", "勉學")],
    "兼": [("겸비", "兼備")],
    "惜": [("석별", "惜別")],
    "訟": [("송사", "訟事")],
    "殆": [("위태", "危殆")],
    "諒": [("양찰", "諒察")],
    "隷": [("예속", "隷屬")],
    "茫": [("망망", "茫茫")],
    "朔": [("삭일", "朔日")],
    "匹": [("마필", "馬匹")],
    "毁": [("훼방", "毁謗")],
    "玆": [("자산어보", "玆山魚譜")],
    "慙": [("참괴", "慙愧")],
    "朋": [("붕당", "朋黨")],
    "崩": [("붕락", "崩落")],
    "貪": [("탐관", "貪官")],
    "墮": [("타각", "墮角")],
    "抄": [("초출", "抄出")],
    "該": [("해당", "該當")],
    "亨": [("형통", "亨通")],
    "曉": [("효달", "曉達")],
    "捉": [("착어", "捉魚")],
    "恕": [("용서", "容恕")],
    "裳": [("의상", "衣裳")],
    "榮": [("영화", "榮華")],
    "獎": [("장려", "獎勵")],
}


def load_known(csv_path):
    rows = list(csv.DictReader(open(csv_path, encoding="utf-8")))
    by_level = {}
    for r in rows:
        c = unicodedata.normalize("NFKC", r["hanja"])
        r["hanja"] = c
        by_level.setdefault(r["level"], []).append(r)
    return by_level


def parse_meanings(text):
    """'[[['집'], ['가']]]' → [('집','가'), ...]"""
    import ast
    try:
        data = ast.literal_eval(text)
    except (ValueError, SyntaxError):
        return []
    out = []
    for pair in data:
        if not pair or not pair[0] or len(pair) < 2 or not pair[1]:
            continue
        # 대표 훈음은 첫 번째 훈과 음만 씁니다. 나머지 훈은 같은 음의 다른 뜻으로 둡니다.
        out.append((pair[0][0], pair[1][0]))
        for extra in pair[0][1:]:
            out.append((extra, pair[1][0]))
    return out


def load_ko_words(path):
    """국립국어원 사전 낱말(한자 표기 포함) → 한자별 후보 목록."""
    index = {}
    if not path or not os.path.exists(path):
        return index
    with open(path, encoding="utf-8") as f:
        for row in csv.DictReader(f, delimiter="\t"):
            h = row.get("hanja") or ""
            head = row.get("headword") or ""
            if not h or len(h) < 2 or len(h) > 3 or len(head) != len(h):
                continue
            lv = int(row["level"]) if (row.get("level") or "").isdigit() else 0
            rank = row.get("rank") or "9999999"
            for ch in set(h):
                index.setdefault(ch, []).append((head, h, lv, rank))
    return index


def build_words(known_chars, okpyeon_dir, ko_words_path=None):
    hj = json.load(open(os.path.join(okpyeon_dir, "hanja.json"), encoding="utf-8"))["chars"]
    wd = json.load(open(os.path.join(okpyeon_dir, "words.json"), encoding="utf-8"))["words"]
    ko = load_ko_words(ko_words_path)
    winfo = {}
    for h, lst in wd.items():
        if isinstance(lst, list) and lst and lst[0].get("hangul"):
            winfo[h] = (lst[0]["hangul"], lst[0].get("f", 99))
    index = {}
    for h in winfo:
        for ch in set(h):
            index.setdefault(ch, []).append(h)

    def ok(h, ch, maxlen=3):
        return (
            2 <= len(h) <= maxlen
            and ch in h
            and h in winfo
            and len(winfo[h][0]) == len(h)
        )

    def pick(ch):
        # 1) 한자사전의 뜻풀이 낱말을 먼저 (사전이 뜻에 맞춰 골라 둔 것)
        out = []
        comps = [c for c in (hj.get(ch, {}).get("compounds") or []) if ok(c["hanja"], ch)]
        comps.sort(key=lambda c: (len(c["hanja"]), winfo.get(c["hanja"], ("", 99))[1]))
        for c in comps:
            if c["hangul"] not in [o[0] for o in out]:
                out.append((c["hangul"], c["hanja"]))
            if len(out) >= 3:
                break
        # 2) 한자 낱말 사전에서 흔한 두 글자 낱말
        if len(out) < 3:
            cand = [w for w in index.get(ch, []) if ok(w, ch, 4) and winfo[w][1] < 90]
            cand.sort(key=lambda w: (len(w), winfo[w][1]))
            for w in cand:
                hh = winfo[w][0]
                if hh not in [o[0] for o in out]:
                    out.append((hh, w))
                if len(out) >= 3:
                    break
        # 3) 국립국어원 사전 낱말 — 학습용 어휘를 먼저
        if len(out) < 3:
            cand2 = [w for w in ko.get(ch, []) if ch in w[1]]
            cand2.sort(key=lambda w: (len(w[1]), -w[2], w[3]))
            for head, h, _lv, _rank in cand2:
                if head not in [o[0] for o in out] and h not in [o[1] for o in out]:
                    out.append((head, h))
                if len(out) >= 3:
                    break
        # 4) 손으로 채운 낱말
        for pair in MANUAL_EX.get(ch, []):
            if ch not in pair[1]:
                raise SystemExit("손 예시에 글자 없음: " + ch + " " + pair[1])
            if len(out) < 3 and pair[0] not in [o[0] for o in out]:
                out.append(pair)
        return out[:3]

    return pick


def load_graphics(path):
    seen = {}
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                o = json.loads(line)
            except ValueError:
                continue
            seen[o["character"]] = o.get("medians") or []
    return seen


# 획 구분자(;)와 따옴표(")·역슬래시(\)는 빼고 90글자를 씁니다.
ALPH = "".join(chr(c) for c in range(33, 127) if c not in (34, 59, 92))[:90]


def encode_strokes(medians):
    parts = []
    for stroke in medians:
        pts = []
        for x, y in stroke:
            # Make Me a Hanzi 좌표는 y가 위로 커지므로 캔버스용으로 뒤집습니다.
            # Make Me a Hanzi 좌표는 1024칸, y가 위로 커집니다 → 100칸 캔버스 좌표로.
            vx = int(round(min(max(x, 0), 1024) / 1024 * 89))
            vy = int(round((1 - min(max(y, 0), 1024) / 1024) * 89))
            pts.append(ALPH[vx] + ALPH[vy])
        parts.append("".join(pts))
    return ";".join(parts)


def js_str(s):
    return json.dumps(s, ensure_ascii=False)


def main(csv_path, okpyeon_dir, graphics_path, ko_words=None):
    by_level = load_known(csv_path)
    pick = build_words(None, okpyeon_dir, ko_words or os.path.join(okpyeon_dir, "ko_words.tsv"))

    ordered = []  # (level, row) in 급수 → 음 순서
    for lv in LEVELS:
        rows = sorted(by_level[lv], key=lambda r: (r["main_sound"], r["hanja"]))
        for r in rows:
            ordered.append((lv, r))

    seen = set()
    lines = []
    stat = {"ex0": [], "ex1": [], "no_radical": []}
    for lv, r in ordered:
        ch = r["hanja"]
        if ch in seen:
            raise SystemExit("중복 한자: " + ch)
        seen.add(ch)
        ms = parse_meanings(r["meaning"])
        if not ms:
            raise SystemExit("훈음 없음: " + ch + " " + r["meaning"])
        hun, eum = ms[0]
        alts = ["%s:%s" % (e, h) for h, e in ms[1:]]
        radical = unicodedata.normalize("NFKC", r["radical"])
        if radical not in RADICAL_NAMES:
            stat["no_radical"].append(radical)
        ex = pick(ch)
        if len(ex) == 0:
            stat["ex0"].append(ch)
        elif len(ex) == 1:
            stat["ex1"].append(ch)
        exs = ",".join("%s:%s" % (h, j) for h, j in ex)
        row = "|".join([ch, hun, eum, radical, str(int(r["total_strokes"])), lv, ";".join(alts), exs])
        if "|" in hun or "," in hun or "," in eum:
            raise SystemExit("구분자 충돌: " + row)
        lines.append("  " + js_str(row))

    # 급수별 누적/신습 개수
    counts = {}
    for code, name, cum_levels, new_levels, desc in GRADES:
        cum = sum(len(by_level[l]) for l in cum_levels)
        new = sum(len(by_level[l]) for l in new_levels)
        counts[code] = (cum, new)

    grades_js = []
    for code, name, cum_levels, new_levels, desc in GRADES:
        cum, new = counts[code]
        grades_js.append(
            "    { code: %s, name: %s, desc: %s, total: %d, newTotal: %d,\n"
            "      levels: %s, newLevels: %s }"
            % (
                js_str(code), js_str(name), js_str(desc), cum, new,
                json.dumps(cum_levels, ensure_ascii=False),
                json.dumps(new_levels, ensure_ascii=False),
            )
        )

    header = '''/* 킹한자 — 한국어문회 급수별 배정한자 (7급~3급, 1,817자)
 *
 * 자료
 * - 한자·훈음·부수·획수·급수: 사단법인 한국어문회 배정한자 (배정한자 XLS를 CSV로 옮긴
 *   rycont/hanja-grade-dataset). 데이터 저작권은 한국어문회에 있습니다.
 * - 대표 어휘: jjm4000/okpyeon 사전 자료와 국립국어원 표준국어대사전 낱말
 *   (ongocompany/hanjadict-data) — 모두 CC BY-SA 4.0.
 * - 획순: Make Me a Hanzi (Arphic Public License), strokes.js에 따로 있습니다.
 *
 * 각 줄: 한자|훈|음|부수|총획수|급수|다른훈음(음:훈;…)|낱말(한글:한자,…)
 * tools/build_hanja_grades.py 로 다시 만들 수 있습니다.
 */
(function (global) {
  "use strict";
  var LEVELS = %s;
  var GRADE_DEFS = [
%s
  ];
  var ROWS = [
%s
  ];
  var RADICAL_NAMES = %s;

  function parseRow(row) {
    var f = row.split("|");
    var ex = f[7] ? f[7].split(",").map(function (w) {
      var i = w.indexOf(":");
      return { h: w.slice(0, i), j: w.slice(i + 1) };
    }) : [];
    var alts = f[6] ? f[6].split(";").map(function (w) {
      var i = w.indexOf(":");
      return { e: w.slice(0, i), h: w.slice(i + 1) };
    }) : [];
    return {
      text: f[0], hun: f[1], eum: f[2], radical: f[3],
      strokes: Number(f[4]) || 0, level: f[5], alts: alts, exj: ex
    };
  }
  var CHARS = ROWS.map(parseRow);

  function tipOf(c) {
    var rn = RADICAL_NAMES[c.radical] ? c.radical + "(" + RADICAL_NAMES[c.radical] + ")" : c.radical;
    var s = "부수 " + rn + " · " + c.strokes + "획";
    if (c.alts.length) {
      s += " · 다른 훈음 " + c.alts.map(function (a) { return a.h + " " + a.e; }).join(", ");
    }
    if (c.exj.length) {
      s += " · " + c.exj.map(function (w) { return w.h; }).join(", ");
    }
    return s;
  }

  function itemOf(c, id) {
    return {
      id: id, text: c.text, read: c.hun + " " + c.eum, hun: c.hun, eum: c.eum,
      ko: c.hun, radical: c.radical, strokes: c.strokes, level: c.level,
      ex: c.exj.map(function (w) { return w.h; }),
      exj: c.exj, alts: c.alts,
      tip: tipOf(c), glyph: c.text
    };
  }

  var EMOJI = ["📖", "🀄", "🧠", "✍️", "🔎", "🌱", "⭐️", "📚", "🎯", "🧩"];

  function unitsFor(lvls, code) {
    var list = CHARS.filter(function (c) { return lvls.indexOf(c.level) >= 0; });
    var units = [];
    for (var i = 0; i < list.length; i += 10) {
      var slice = list.slice(i, i + 10);
      var no = units.length + 1;
      units.push({
        id: code + "-u" + no, no: no,
        title: slice[0].eum + "~" + slice[slice.length - 1].eum + " " + slice.length + "자",
        emoji: EMOJI[(no - 1) %% EMOJI.length],
        goal: slice.length + "자 · " + slice[0].eum + "부터 " + slice[slice.length - 1].eum + "까지",
        items: slice.map(function (c, k) { return itemOf(c, code + "-u" + no + "-" + (k + 1)); })
      });
    }
    return units;
  }

  var GRADES = GRADE_DEFS.map(function (g) {
    g.unitsAll = unitsFor(g.levels, g.code);
    g.unitsNew = g.newLevels.length && g.newTotal !== g.total ? unitsFor(g.newLevels, g.code + "n") : g.unitsAll;
    return g;
  });

  global.HANJA_GRADES = {
    levels: LEVELS, grades: GRADES, chars: CHARS, radicalNames: RADICAL_NAMES,
    radicalLabel: function (r) {
      var n = RADICAL_NAMES[r];
      return n ? r + "(" + n + ")" : r;
    },
    byChar: CHARS.reduce(function (m, c) { m[c.text] = c; return m; }, {}),
    itemOf: itemOf, gradeOf: function (code) {
      for (var i = 0; i < GRADES.length; i++) if (GRADES[i].code === code) return GRADES[i];
      return GRADES[0];
    }
  };
})(typeof window !== "undefined" ? window : this);
''' % (
        json.dumps(LEVELS, ensure_ascii=False),
        ",\n".join(grades_js),
        ",\n".join(lines),
        json.dumps(RADICAL_NAMES, ensure_ascii=False),
    )

    with open(OUT_GRADES, "w", encoding="utf-8") as f:
        f.write(header)

    # 획순 자료: 기초 70자 + 급수 전체
    basic = set()
    src = open(os.path.join(HERE, "hanja", "js", "data.js"), encoding="utf-8").read()
    for t in re.findall(r'text: "([^"]+)"', src):
        for c in t:
            basic.add(c)
    need = sorted(set(c[0] for c in []) | set(ch for _, r in [] if False) or [])
    need = set(ch for ch in seen) | basic

    graphics = load_graphics(graphics_path)
    out = []
    missing = []
    for ch in sorted(need):
        key = ch if ch in graphics else ALIAS.get(ch)
        med = graphics.get(key) if key else None
        if not med:
            missing.append(ch)
            continue
        out.append("    %s: %s" % (js_str(ch), js_str(encode_strokes(med))))

    strokes_js = '''/* 킹한자 획순 데이터 — 글자마다 획 순서대로 중심선 좌표(0~100 칸)를 압축해 둡니다.
 * 자료: Make Me a Hanzi (github.com/skishore/makemeahanzi), Arphic Public License.
 * 인코딩: 획은 ';'로, 점은 x·y 두 글자(90글자 알파벳)로 이어 붙였습니다. app.js가 풀어 씁니다.
 * tools/build_hanja_grades.py 로 다시 만들 수 있습니다. */
(function (global) {
  "use strict";
  var ALPH = %s;
  var CODES = {
%s
  };
  var ORDER = {};
  Object.keys(CODES).forEach(function (ch) {
    ORDER[ch] = CODES[ch].split(";").map(function (stroke) {
      var pts = [];
      for (var i = 0; i < stroke.length; i += 2) {
        pts.push([
          ALPH.indexOf(stroke.charAt(i)) * 100 / 89,
          ALPH.indexOf(stroke.charAt(i + 1)) * 100 / 89
        ]);
      }
      return pts;
    });
  });
  global.STROKE_ORDER = ORDER;
})(typeof window !== "undefined" ? window : this);
''' % (js_str(ALPH), ",\n".join(out))

    with open(OUT_STROKES, "w", encoding="utf-8") as f:
        f.write(strokes_js)

    print("grades.js:", len(lines), "자")
    print("counts:", counts)
    print("예시 0개:", len(stat["ex0"]), "".join(stat["ex0"]))
    print("예시 1개:", len(stat["ex1"]), "".join(stat["ex1"]))
    print("부수 이름 없음:", sorted(set(stat["no_radical"])))
    print("strokes.js:", len(out), "자 · 없음", len(missing), "".join(missing))
    print("file sizes:", os.path.getsize(OUT_GRADES), os.path.getsize(OUT_STROKES))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
