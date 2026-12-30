#!/usr/bin/env python3
"""킹성경 내장 오프라인 사전 빌더.

입력 (tools/):
  bible_dict_en.txt      영어 표제어<TAB>뜻
  bible_phrases_en.txt   영어 표현<TAB>뜻<TAB>예문
  bible_dict_zh.txt      중국어 단어<TAB>병음<TAB>뜻
  bible_phrases_zh.txt   중국어 표현<TAB>병음<TAB>뜻<TAB>예문
  /workspace/tmp-bible-src/kMandarin.txt  (mozillazg/pinyin-data, MIT) — 한자 3,031자 병음표

출력 (bible/data/):
  dict-en.json   {words, forms, phrases, meta}
  dict-zh.json   {words:{단어:{p,ko}}, phrases, meta}
  pinyin.json    {char: pinyin}  — 和合本에 쓰인 모든 한자
"""
import json
import os
import re
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(BASE, "tools")
DATA = os.path.join(BASE, "bible", "data")
SRC = "/workspace/tmp-bible-src"

# 영어 불규칙 활용 (표제어 → 활용형들)
IRREGULAR = {
    "be": "am is are was were been being".split(),
    "have": "has had having".split(),
    "do": "does did done doing".split(),
    "say": "says said saying".split(),
    "go": "goes went gone going".split(),
    "come": "comes came coming".split(),
    "make": "makes made making".split(),
    "know": "knows knew known knowing".split(),
    "give": "gives gave given giving".split(),
    "take": "takes took taken taking".split(),
    "see": "sees saw seen seeing".split(),
    "send": "sends sent sending".split(),
    "bring": "brings brought bringing".split(),
    "hear": "hears heard hearing".split(),
    "speak": "speaks spoke spoken speaking".split(),
    "eat": "eats ate eaten eating".split(),
    "find": "finds found finding".split(),
    "tell": "tells told telling".split(),
    "get": "gets got gotten getting".split(),
    "put": "puts putting".split(),
    "keep": "keeps kept keeping".split(),
    "leave": "leaves left leaving".split(),
    "stand": "stands stood standing".split(),
    "sit": "sits sat sitting".split(),
    "build": "builds built building".split(),
    "dwell": "dwells dwelt dwelling".split(),
    "become": "becomes became becoming".split(),
    "begin": "begins began begun beginning".split(),
    "break": "breaks broke broken breaking".split(),
    "burn": "burns burned burnt burning".split(),
    "cast": "casts casting".split(),
    "choose": "chooses chose chosen choosing".split(),
    "fall": "falls fell fallen falling".split(),
    "forsake": "forsakes forsook forsaken forsaking".split(),
    "hide": "hides hid hidden hiding".split(),
    "hold": "holds held holding".split(),
    "lay": "lays laid laying".split(),
    "lead": "leads led leading".split(),
    "lie": "lies lay lain lying".split(),
    "meet": "meets met meeting".split(),
    "pay": "pays paid paying".split(),
    "rise": "rises rose risen rising".split(),
    "run": "runs ran running".split(),
    "seek": "seeks sought seeking".split(),
    "show": "shows showed shown showing".split(),
    "sleep": "sleeps slept sleeping".split(),
    "strike": "strikes struck striking".split(),
    "swear": "swears swore sworn swearing".split(),
    "teach": "teaches taught teaching".split(),
    "throw": "throws threw thrown throwing".split(),
    "understand": "understands understood understanding".split(),
    "weep": "weeps wept weeping".split(),
    "write": "writes wrote written writing".split(),
    "die": "dies died dying".split(),
    "flee": "flees fled fleeing".split(),
    "arise": "arises arose arisen arising".split(),
    "bear": "bears bore borne born bearing".split(),
    "bind": "binds bound binding".split(),
    "buy": "buys bought buying".split(),
    "sell": "sells sold selling".split(),
    "drink": "drinks drank drunk drinking".split(),
    "sing": "sings sang sung singing".split(),
    "sink": "sinks sank sunk sinking".split(),
    "swim": "swims swam swum swimming".split(),
    "grow": "grows grew grown growing".split(),
    "fly": "flies flew flown flying".split(),
    "draw": "draws drew drawn drawing".split(),
    "fight": "fights fought fighting".split(),
    "forgive": "forgives forgave forgiven forgiving".split(),
    "forbid": "forbids forbade forbidden forbidding".split(),
    "understand": "understands understood understanding".split(),
    "tear": "tears tore torn tearing".split(),
    "wear": "wears wore worn wearing".split(),
    "win": "wins won winning".split(),
    "wake": "wakes woke woken waking".split(),
    "light": "lights lit lighting".split(),
    "set": "sets setting".split(),
    "cut": "cuts cutting".split(),
    "let": "lets letting".split(),
    "shut": "shuts shutting".split(),
    "spread": "spreads spreading".split(),
}

STOP = set("the a an of in to and is my your for on with who do not don't be are was were".split())
ZH_STOP = set("的了着过不和与在是有为以所者这那我你他她它将让比像及并因也就都又再只还便却呢吗些其之于而或如若但虽每各们很最更也")


def read_en(path):
    words = {}
    for ln, line in enumerate(open(path, encoding="utf-8"), 1):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#"):
            continue
        parts = line.split("\t")
        if len(parts) < 2:
            print("WARN en line %d: %r" % (ln, line), file=sys.stderr)
            continue
        w = parts[0].strip().lower()
        g = parts[1].strip()
        if w in words and words[w] != g:
            print("NOTE en dup %r: %r -> %r" % (w, words[w], g), file=sys.stderr)
        words[w] = g
    return words


def read_zh(path):
    words = {}
    for ln, line in enumerate(open(path, encoding="utf-8"), 1):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#"):
            continue
        parts = line.split("\t")
        if len(parts) < 3:
            print("WARN zh line %d: %r" % (ln, line), file=sys.stderr)
            continue
        w, p, g = parts[0].strip(), parts[1].strip(), parts[2].strip()
        words[w] = {"p": p, "ko": g}
    return words


def read_phrases(path, is_zh):
    out = []
    for ln, line in enumerate(open(path, encoding="utf-8"), 1):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#"):
            continue
        parts = line.split("\t")
        if is_zh:
            if len(parts) < 4:
                continue
            p, py, ko, ex = (x.strip() for x in parts[:4])
        else:
            if len(parts) < 3:
                continue
            p, ko, ex = (x.strip() for x in parts[:3])
            py = ""
        out.append({"p": p, "py": py, "ko": ko, "ex": ex})
    return out


def reg_forms(w):
    forms = set()
    if w.isalpha() and len(w) > 2:
        forms.add(w + "s")
        forms.add(w + "es")
        forms.add(w + "ed")
        forms.add(w + "d")
        forms.add(w + "ing")
        if w.endswith("e"):
            forms.add(w[:-1] + "ing")
        if w.endswith("y"):
            forms.add(w[:-1] + "ies")
            forms.add(w[:-1] + "ied")
        if len(w) >= 3 and w[-1] not in "aeiouwxy" and w[-2] in "aeiou" and w[-3] not in "aeiou":
            forms.add(w + w[-1] + "ed")
            forms.add(w + w[-1] + "ing")
    forms.discard(w)
    return forms


CONTRACTIONS = {
    "don't": "do", "doesn't": "do", "didn't": "do", "isn't": "be", "aren't": "be",
    "wasn't": "be", "weren't": "be", "won't": "will", "wouldn't": "will", "can't": "can",
    "cannot": "can", "couldn't": "can", "haven't": "have", "hasn't": "have", "hadn't": "have",
    "shouldn't": "should", "let's": "let", "that's": "that", "it's": "it", "he's": "he",
    "she's": "she", "there's": "there", "what's": "what", "who's": "who", "i'm": "i",
    "i've": "i", "i'll": "i", "you're": "you", "you've": "you", "you'll": "you", "we're": "we",
    "we've": "we", "they're": "they", "they've": "they", "he'll": "he", "she'll": "she",
    "it'll": "it", "we'll": "we", "they'll": "they", "you'd": "you", "i'd": "i", "he'd": "he",
    "she'd": "she", "we'd": "we", "they'd": "they",
}


def build_en(words, phrases):
    forms = {}
    # 불규칙 활용 먼저
    for lemma, fs in IRREGULAR.items():
        if lemma not in words:
            continue
        for f in fs:
            if f not in words:
                forms[f] = lemma
    # 규칙 활용
    for w in words:
        if w in forms:
            continue
        for f in reg_forms(w):
            if f in words or f in forms:
                continue
            forms[f] = w
    for c, lemma in CONTRACTIONS.items():
        if lemma in words and c not in words:
            forms[c] = lemma
    for ph in phrases:
        ph["w"] = [t.lower() for t in re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)?", ph["p"].replace("’", "'"))
                   if t.lower() not in STOP]
    return {"words": words, "forms": forms, "phrases": phrases}


def build_zh(words, phrases, zh_verses):
    for ph in phrases:
        toks = []
        for w in words:
            if len(w) >= 1 and w in ph["p"] and w not in toks:
                toks.append(w)
        # 표현에 실제로 들어간 사전 단어만 (긴 것 우선; 조사·대명사 같은 초빈출 한 글자는 제외)
        toks = [t for t in toks if t in ph["p"] and (len(t) >= 2 or t not in ZH_STOP)]
        toks.sort(key=len, reverse=True)
        ph["w"] = toks
    return {"words": words, "phrases": phrases}


def load_pinyin():
    m = {}
    with open(os.path.join(SRC, "kMandarin.txt"), encoding="utf-8") as f:
        for line in f:
            mm = re.match(r"U\+([0-9A-F]+): (\S+)", line)
            if mm:
                m[chr(int(mm.group(1), 16))] = mm.group(2)
    return m


def is_hanzi(c):
    return "\u4e00" <= c <= "\u9fff"


def segment_zh(text, wordset, maxlen):
    out = []
    i = 0
    n = len(text)
    while i < n:
        c = text[i]
        if not is_hanzi(c):
            out.append(c)
            i += 1
            continue
        hit = None
        for L in range(min(maxlen, n - i), 0, -1):
            sub = text[i:i + L]
            if sub in wordset:
                hit = sub
                break
        if hit:
            out.append(hit)
            i += len(hit)
        else:
            out.append(c)
            i += 1
    return out


def main():
    words_en = read_en(os.path.join(TOOLS, "bible_dict_en.txt"))
    phrases_en = read_phrases(os.path.join(TOOLS, "bible_phrases_en.txt"), False)
    dict_en = build_en(words_en, phrases_en)

    words_zh = read_zh(os.path.join(TOOLS, "bible_dict_zh.txt"))
    phrases_zh = read_phrases(os.path.join(TOOLS, "bible_phrases_zh.txt"), True)
    dict_zh = build_zh(words_zh, phrases_zh, None)

    # 병음표 — 和合本에 등장하는 모든 한자
    pm = load_pinyin()
    pm["地"] = "dì"  # 和合本 본문에서는 「땅」(dì)으로 읽는 경우가 훨씬 많음 (de는 조사)
    zh_chars = set()
    zh_total = 0
    for i in range(1, 67):
        d = json.load(open(os.path.join(DATA, "zh", "%02d.json" % i), encoding="utf-8"))
        for ch in d["ch"]:
            for v in ch:
                if not v:
                    continue
                for c in v:
                    if is_hanzi(c):
                        zh_chars.add(c)
                        zh_total += 1
    pinyin = {c: pm.get(c, "") for c in sorted(zh_chars)}
    missing = [c for c, p in pinyin.items() if not p]
    print("zh hanzi distinct=%d running=%d missing pinyin=%d" % (len(pinyin), zh_total, len(missing)))

    # 커버리지: 영어 — WEB 절 전체 토큰
    en_total = 0
    en_hit = 0
    en_total_types = set()
    en_hit_types = set()
    forms = dict_en["forms"]
    for i in range(1, 67):
        d = json.load(open(os.path.join(DATA, "en", "%02d.json" % i), encoding="utf-8"))
        for ch in d["ch"]:
            for v in ch:
                if not v:
                    continue
                for w in re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)?", v):
                    wl = w.lower().replace("’", "'")
                    en_total += 1
                    en_total_types.add(wl)
                    if wl in words_en or wl in forms:
                        en_hit += 1
                        en_hit_types.add(wl)
    dict_en["meta"] = {
        "kind": "en", "name": "킹성경 영어 사전", "built": "2026-12-31",
        "words": len(words_en), "forms": len(forms), "phrases": len(phrases_en),
        "coverage": {"tokens": en_total, "hit": en_hit, "pct": round(en_hit * 100.0 / en_total, 1),
                     "types": len(en_total_types), "hitTypes": len(en_hit_types),
                     "typePct": round(len(en_hit_types) * 100.0 / len(en_total_types), 1)},
        "source": "WEB 빈도 분석 + 자체 작성 (오프라인 내장)"
    }

    # 커버리지: 중국어 — 최장일치 단어 분절
    wordset = set(words_zh)
    maxlen = max(len(w) for w in wordset)
    zh_hit = 0
    zh_types = set()
    zh_hit_types = set()
    for i in range(1, 67):
        d = json.load(open(os.path.join(DATA, "zh", "%02d.json" % i), encoding="utf-8"))
        for ch in d["ch"]:
            for v in ch:
                if not v:
                    continue
                for tok in segment_zh(v, wordset, maxlen):
                    if not is_hanzi(tok[0]):
                        continue
                    zh_types.add(tok)
                    if tok in wordset:
                        zh_hit += len(tok)
                        zh_hit_types.add(tok)
    dict_zh["meta"] = {
        "kind": "zh", "name": "킹성경 중국어 사전", "built": "2026-12-31",
        "words": len(words_zh), "phrases": len(phrases_zh),
        "pinyinChars": len(pinyin),
        "coverage": {"hanzi": zh_total, "hit": zh_hit, "pct": round(zh_hit * 100.0 / zh_total, 1),
                     "types": len(zh_types), "hitTypes": len(zh_hit_types),
                     "typePct": round(len(zh_hit_types) * 100.0 / len(zh_types), 1)},
        "source": "和合本 빈출 어휘·기초 한자 자체 작성 + mozillazg/pinyin-data 병음표 (오프라인 내장)"
    }

    os.makedirs(DATA, exist_ok=True)
    with open(os.path.join(DATA, "dict-en.json"), "w", encoding="utf-8") as f:
        json.dump(dict_en, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(DATA, "dict-zh.json"), "w", encoding="utf-8") as f:
        json.dump(dict_zh, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(DATA, "pinyin.json"), "w", encoding="utf-8") as f:
        json.dump(pinyin, f, ensure_ascii=False, separators=(",", ":"))

    print("EN words=%d forms=%d phrases=%d coverage tokens=%.1f%% (%d/%d) types=%.1f%%" % (
        len(words_en), len(forms), len(phrases_en), dict_en["meta"]["coverage"]["pct"], en_hit, en_total,
        dict_en["meta"]["coverage"]["typePct"]))
    print("ZH words=%d phrases=%d coverage hanzi=%.1f%% (%d/%d) types=%.1f%% (types %d/%d)" % (
        len(words_zh), len(phrases_zh), dict_zh["meta"]["coverage"]["pct"], zh_hit, zh_total,
        dict_zh["meta"]["coverage"]["typePct"], len(zh_hit_types), len(zh_types)))
    for fn in ("dict-en.json", "dict-zh.json", "pinyin.json"):
        print(" ", fn, os.path.getsize(os.path.join(DATA, fn)))


if __name__ == "__main__":
    main()
