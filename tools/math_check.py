#!/usr/bin/env python3
"""킹수학 데이터 점검 — 문제 생성기와 쪽지시험 문항을 계산으로 검증합니다.

사용: python3 tools/math_check.py
검증 내용
  · 모든 단원에서 생성기 문제가 4개의 서로 다른 보기로 만들어지는가
  · 정답이 보기 안에 있는가 (4지선다 성립)
  · 문제에 적힌 식(예: 38 + 15 = ?)을 직접 계산한 값이 정답과 같은가
  · 분수 문제의 정답 표기가 약분·대분수 규칙에 맞는가
  · 엄선 문장제·쪽지시험 문항의 정답이 보기에 들어 있는가
  · 꺾은선그래프(4학년 6단원): 눈금 위의 자료인가, 그림(SVG)의 점·축·물결선이 자료와
    맞는가, 정답이 그래프에 찍힌 값으로 계산되는가
"""
import itertools
import json
import math
import os
import re
import sys
from fractions import Fraction

import quickjs

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAMPLES = int(os.environ.get("MATH_SAMPLES", "120"))


def reduce_str(n, d):
    f = Fraction(n, d)
    if f.denominator == 1:
        return str(f.numerator)
    if abs(f.numerator) > f.denominator:
        w = abs(f.numerator) // f.denominator
        r = abs(f.numerator) - w * f.denominator
        sign = "-" if f.numerator < 0 else ""
        return "%s%d %d/%d" % (sign, w, r, f.denominator)
    return "%d/%d" % (f.numerator, f.denominator)


def num(s):
    """'3.65' → Decimal 없는 비교를 위해 Fraction 으로"""
    return Fraction(s)


def eval_expr(text):
    """'482 + 219 - 156' 같은 사칙 식을 Fraction 으로 계산합니다."""
    t = text.replace("×", "*").replace("÷", "/").replace(" ", "")
    if not re.fullmatch(r"[0-9./+\-*]+", t):
        return None
    try:
        # 나눗셈은 Fraction 으로 정확히 계산
        tokens = re.findall(r"[0-9.]+|[+\-*/]", t)
        total = Fraction(tokens[0])
        i = 1
        while i < len(tokens) - 1:
            op, val = tokens[i], Fraction(tokens[i + 1])
            if op == "+":
                total += val
            elif op == "-":
                total -= val
            elif op == "*":
                total *= val
            elif op == "/":
                total /= val
            i += 2
        return total
    except Exception:
        return None


NUM_RE = re.compile(r"^(-?\d+)\s+(\d+)/(\d+)$|^(-?\d+)/(\d+)$|^(-?\d+(?:\.\d+)?)$")


def choice_value(s):
    """'1 1/2', '3/4', '31.4cm', '8개', '5시 30분', '몫 21, 나머지 17' 같은 보기를 수로 읽습니다.

    수로 읽을 수 없으면 None. 단위·말은 떼고 알맹이만 봅니다.
    """
    t = str(s).strip()
    if "나머지" in t or "몫" in t:
        nums = re.findall(r"-?\d+", t)
        return tuple(int(x) for x in nums) if len(nums) == 2 else None
    m = re.match(r"^(.+?)(?:와|과)\s*(.+)$", t)
    if m and "/" in t:
        a, b = choice_value(m.group(1)), choice_value(m.group(2))
        return (a, b) if a is not None and b is not None else None
    m = re.match(r"^(-?\d+)억(?:\s*(\d+)만)?$", t)
    if m:
        return Fraction(int(m.group(1)) * 100000000 + int(m.group(2) or 0) * 10000)
    m = re.match(r"^(-?\d+)시(?:\s*(\d+)분)?$", t)
    if m:
        if int(m.group(2) or 0) >= 60:   # '1시 90분' 같은 어긋난 표기는 답으로 보지 않습니다.
            return None
        return Fraction(int(m.group(1)) * 60 + int(m.group(2) or 0))
    m = re.match(r"^(-?\d+)시간(?:\s*(\d+)분)?", t)
    if m:
        return Fraction(int(m.group(1)) * 60 + int(m.group(2) or 0))
    m = re.match(r"^(-?\d+)m(?:\s*(\d+)cm)?$", t)
    if m:
        if int(m.group(2) or 0) >= 100:  # '3m 120cm' 같은 어긋난 표기
            return None
        return Fraction(int(m.group(1)) * 100 + int(m.group(2) or 0))
    m = re.match(r"^(-?\d+)\s+(\d+)/(\d+)", t)
    if m:
        w, n, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if not d:
            return None
        return Fraction(w * d + (n if w >= 0 else -n), d)
    m = re.match(r"^(-?\d+)/(-?\d+)", t)
    if m and int(m.group(2)):
        return Fraction(int(m.group(1)), int(m.group(2)))
    m = re.match(r"^(-?\d+(?:\.\d+)?)", t)
    if m:
        return Fraction(m.group(1))
    return None


def same_value(a, b):
    va, vb = choice_value(a), choice_value(b)
    return va is not None and vb is not None and va == vb


PLACE_VAL = {"만": 10000, "천": 1000, "백": 100, "십": 10}


def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True


def prime_factors(n):
    out, x, p = [], n, 2
    while p * p <= x:
        while x % p == 0:
            out.append(p)
            x //= p
        p += 1
    if x > 1:
        out.append(x)
    return out


def eval_expr(text):
    """괄호·×·÷·+·- 가 섞인 식을 계산합니다. (곱셈·나눗셈 먼저)"""
    s = text.replace("×", "*").replace("÷", "/").replace("−", "-")
    s = re.sub(r"\s+", "", s)
    if not s or not re.fullmatch(r"[0-9.+\-*/()]+", s):
        return None
    pos = [0]

    def peek():
        return s[pos[0]] if pos[0] < len(s) else ""

    def expr():
        v = term()
        if v is None:
            return None
        while peek() in ("+", "-"):
            op = peek()
            pos[0] += 1
            r = term()
            if r is None:
                return None
            v = v + r if op == "+" else v - r
        return v

    def term():
        v = factor()
        if v is None:
            return None
        while peek() in ("*", "/"):
            op = peek()
            pos[0] += 1
            r = factor()
            if r is None:
                return None
            if op == "/":
                if r == 0:
                    return None
                v = v / r
            else:
                v = v * r
        return v

    def factor():
        if peek() == "(":
            pos[0] += 1
            v = expr()
            if peek() != ")":
                return None
            pos[0] += 1
            return v
        if peek() == "-":
            pos[0] += 1
            v = factor()
            return None if v is None else -v
        m = re.match(r"\d+(?:\.\d+)?", s[pos[0]:])
        if not m:
            return None
        pos[0] += len(m.group(0))
        return Fraction(m.group(0))

    try:
        v = expr()
    except Exception:
        return None
    if v is None or pos[0] != len(s):
        return None
    return v


def check_natural(q, ans):
    """자연수 집중 코스(nat1~nat3) 문제를 문제 문장에서 다시 계산합니다.

    계산할 수 없으면 None, 맞으면 True, 틀리면 False.
    """
    t = str(q).strip()

    # 1) 자릿값: '35400에서 천의 자리 숫자가 나타내는 값은?'
    m = re.search(r"(\d+)에서\s*(만|천|백|십)의 자리 숫자가 나타내는 값은", t)
    if m:
        n, pname = int(m.group(1)), m.group(2)
        unit = PLACE_VAL[pname]
        return eq(ans, ((n // unit) % 10) * unit)

    # 2) 수 카드: '0, 4, 6, 9 네 장의 수 카드를 ... 가장 큰/작은 수는?'
    if "수 카드" in t:
        digits = [int(x) for x in re.findall(r"(?<!\d)\d(?!\d)", t)]
        if len(digits) == 4:
            vals = set()
            for p in itertools.permutations(digits):
                if p[0] == 0:
                    continue
                vals.add(int("".join(str(d) for d in p)))
            if not vals:
                return None
            want = max(vals) if "가장 큰" in t else min(vals)
            return eq(ans, want)

    # 3) 뛰어 세기: '38000부터 1000씩 뛰어 세어 5번째 수는?'
    m = re.search(r"(\d+)[^\d]{0,4}부터\s*(\d+)[^\d]{0,4}씩\s*뛰어 세어\s*(\d+)번째", t)
    if m:
        start, step, nth = int(m.group(1)), int(m.group(2)), int(m.group(3))
        return eq(ans, start + step * (nth - 1))

    # 4) □가 있는 수 비교: '3□50 > 3550을 만족하는 □ ... 가장 작은 수는?'
    m = re.search(r"(\d)□(\d{2})\s*([<>])\s*(\d+)", t)
    if m:
        a, tail, op, target = int(m.group(1)), int(m.group(2)), m.group(3), int(m.group(4))
        ok = []
        for x in range(10):
            n = a * 1000 + x * 100 + tail
            if (n > target) if op == ">" else (n < target):
                ok.append(x)
        if not ok:
            return False
        want = ok[0] if "가장 작은" in t else ok[-1]
        return eq(ans, want)

    # 5) 소인수 중 가장 큰 수
    m = re.search(r"(\d+)의 소인수 중 가장 큰 수는", t)
    if m:
        pf = prime_factors(int(m.group(1)))
        return False if not pf else eq(ans, max(pf))

    # 6) 소수 찾기: '12, 17, 21, 25 중 소수는?'
    m = re.search(r"([\d][\d,\s]*)\s*중\s*소수는", t)
    if m:
        nums = [int(x) for x in re.findall(r"\d+", m.group(1))]
        hits = [n for n in nums if is_prime(n)]
        return len(hits) == 1 and eq(ans, hits[0])

    # 7) 배수 판정: '45, 52, 64, 71 중 3의 배수는?'
    m = re.search(r"([\d][\d,\s]*)\s*중\s*(\d+)의 배수는", t)
    if m:
        nums = [int(x) for x in re.findall(r"\d+", m.group(1))]
        k = int(m.group(2))
        hits = [n for n in nums if k and n % k == 0]
        return len(hits) == 1 and eq(ans, hits[0])

    # 8) 어림: '4382을 백의 자리에서 올림하면?'
    m = re.search(r"(\d+)[^\d]{0,2}을\s*(십|백|천)의 자리에서\s*(올림|버림|반올림)하면", t)
    if m:
        n, pname, method = int(m.group(1)), m.group(2), m.group(3)
        u = PLACE_VAL[pname]
        low, rem = (n // u) * u, n % u
        high = low + (u if rem else 0)
        want = low if method == "버림" else high if method == "올림" else (high if rem * 2 >= u else low)
        return eq(ans, want)

    # 9) 규칙 있는 수열 (차가 일정 / 비가 일정)
    m = re.search(r"([\d][\d,\s]*?)\s*□와 같이 이웃한 두 수의 (차|비)가 일정한", t)
    if m:
        nums = [int(x) for x in re.findall(r"\d+", m.group(1))]
        if len(nums) < 3:
            return None
        if m.group(2) == "차":
            d = nums[1] - nums[0]
            if any(nums[i + 1] - nums[i] != d for i in range(len(nums) - 1)):
                return False
            return eq(ans, nums[-1] + d)
        if not nums[0] or nums[1] % nums[0]:
            return False
        r = nums[1] // nums[0]
        if any(nums[i + 1] != nums[i] * r for i in range(len(nums) - 1)):
            return False
        return eq(ans, nums[-1] * r)

    # 10) 어떤 수를 나누었더니 몫과 나머지
    m = re.search(r"어떤 수를 (\d+)[^\d]{0,3}나누었더니 몫이 (\d+), 나머지가 (\d+)", t)
    if m:
        d, qq, r = int(m.group(1)), int(m.group(2)), int(m.group(3))
        return eq(ans, d * qq + r)

    # 11) 똑같이 나누어 몇 개씩, 몇 개 남는지
    m = re.search(r"(\d+)[^\d]{0,3}를\s*(\d+)명이 똑같이 나누면", t)
    if m:
        qq, r = divmod(int(m.group(1)), int(m.group(2)))
        v = choice_value(ans)
        return isinstance(v, tuple) and v == (qq, r)

    # 12) 'n쪽인 책 k권은 모두 몇 쪽'
    m = re.search(r"(\d+)쪽인 책이?\s*(\d+)권", t)
    if m:
        return eq(ans, int(m.group(1)) * int(m.group(2)))

    # 13) 최대공약수 활용: '사과 24개와 귤 36개를 남김없이 똑같이'
    m = re.search(r"(\d+)개와 (\d+)개를[^.]{0,24}?똑같이", t)
    if m:
        return eq(ans, math.gcd(int(m.group(1)), int(m.group(2))))

    # 14) 최소공배수 활용: '8분마다, 12분마다'
    every = [int(x) for x in re.findall(r"(\d+)분마다", t)]
    if len(every) == 2:
        a, b = every
        return eq(ans, a * b // math.gcd(a, b))

    # 15) '1부터 100까지의 수 중에서 3의 배수는 모두 몇 개'
    m = re.search(r"1부터 (\d+)까지의 수 중에서 (\d+)의 배수는 모두 몇", t)
    if m:
        return eq(ans, int(m.group(1)) // int(m.group(2)))

    # 16) 'b × □ + r = a에서 □에 들어갈 수는?'
    m = re.search(r"(\d+) × □ \+ (\d+) = (\d+)에서", t)
    if m:
        b, r, a = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if (a - r) % b:
            return False
        return eq(ans, (a - r) // b)

    # 17) 문장 속 식: '37 × 6 + 37 × 4로 계산해요'
    m = re.search(r"([0-9()×÷+\-.\s]*[0-9)])\s*(?:로|으로)\s*계산", t)
    if m:
        v = eval_expr(m.group(1))
        if v is not None:
            return eq(ans, v)

    # 18) 전체가 식인 경우: '3 × 10000 + 5 × 1000 + 4 × 100 = ?'
    m = re.match(r"^([0-9()×÷+\-.\s]+)=\s*\?$", t)
    if m:
        v = eval_expr(m.group(1))
        return None if v is None else eq(ans, v)

    # 19) 네 수 중 가장 큰·작은 수 (인구 같은 문장제 포함)
    if "가장 큰" in t or "가장 많은" in t or "가장 작은" in t or "가장 적은" in t:
        nums = list(dict.fromkeys(int(x) for x in re.findall(r"\d{3,}", t)))
        if len(nums) >= 4:
            want = max(nums) if ("가장 큰" in t or "가장 많은" in t) else min(nums)
            return eq(ans, want)

    return None


def check_math(q, answer):
    """문제 문장에서 식을 뽑아 정답을 검증합니다. 검증할 수 없으면 None."""
    ans = answer.strip()

    # a/b op c/d = ?
    m = re.match(r"^(\d+)/(\d+)\s*([+\-×÷])\s*(\d+)/(\d+)\s*=\s*\?$", q)
    if m:
        a, b, c, d, op = int(m.group(1)), int(m.group(2)), int(m.group(4)), int(m.group(5)), m.group(3)
        f1, f2 = Fraction(a, b), Fraction(c, d)
        val = f1 + f2 if op == "+" else f1 - f2 if op == "-" else f1 * f2 if op == "×" else f1 / f2
        return reduce_str(val.numerator, val.denominator) == ans

    # 자연수 × a/b
    m = re.match(r"^(\d+)\s*×\s*(\d+)/(\d+)\s*=\s*\?$", q)
    if m:
        w, a, b = int(m.group(1)), int(m.group(2)), int(m.group(3))
        val = Fraction(w * a, b)
        return reduce_str(val.numerator, val.denominator) == ans

    # a/b ÷ c/d 는 위 패턴에 포함되지만 '÷' 가 × 로 바뀌는 경우도 처리
    # 두 수 사칙 (정수·소수)
    m = re.match(r"^([\d.]+)\s*([+\-×÷])\s*([\d.]+)\s*=\s*\?$", q)
    if m:
        a, op, b = Fraction(m.group(1)), m.group(2), Fraction(m.group(3))
        if op == "+":
            val = a + b
        elif op == "-":
            val = a - b
        elif op == "×":
            val = a * b
        else:
            if b == 0:
                return None
            val = a / b
        if val.denominator == 1:
            return str(val.numerator) == ans
        # 소수 답은 소수 표기로 비교 (0.1 단위까지만 다룸)
        dec = float(val)
        return abs(float(ans) - dec) < 1e-9 if re.fullmatch(r"-?\d+(\.\d+)?", ans) else False

    # 세 수 혼합식
    m = re.match(r"^([\d.]+)\s*([+\-])\s*([\d.]+)\s*([+\-])\s*([\d.]+)\s*=\s*\?$", q)
    if m:
        val = eval_expr("%s%s%s%s%s" % (m.group(1), m.group(2), m.group(3), m.group(4), m.group(5)))
        return val is not None and str(val.numerator if val.denominator == 1 else float(val)) == ans

    # n × ? = k  → 정답은 n
    m = re.match(r"^(\d+)\s*×\s*\?\s*=\s*(\d+)", q)
    if m:
        return int(m.group(2)) // int(m.group(1)) == int(ans) and int(m.group(2)) % int(m.group(1)) == 0

    # 자연수 집중 코스(nat1~nat3)의 생성 문제와 문장제
    nat = check_natural(q, ans)
    if nat is not None:
        return nat

    # □ : b = c : d  → 정답 a (c/b*d 형태)
    return check_shape(q, ans)


KOR_D = {2: "이", 3: "삼", 4: "사", 5: "오", 6: "육", 7: "칠", 8: "팔", 9: "구", 10: "십", 12: "십이"}
KOR_N = {1: "일", 2: "이", 3: "삼", 4: "사", 5: "오", 6: "육", 7: "칠", 8: "팔", 9: "구", 10: "십"}


def plain(s):
    """'232cm²', '50분', '5/8', '1 1/2' 같은 답에서 수만 읽습니다."""
    v = choice_value(s)
    return v if isinstance(v, Fraction) else None


def eq(ans, value, tol=1e-9):
    v = plain(ans)
    if v is None:
        return False
    if not isinstance(value, Fraction):
        value = Fraction(value)
    return abs(float(v - value)) < tol


def pair_eq(ans, a, b):
    """'4/12와 3/12' 같은 두 분수 답을 약분 여부와 상관없이 값으로 비교합니다."""
    v = choice_value(ans)
    return isinstance(v, tuple) and v == (a, b)


def check_shape(q, ans):
    """문장제·생성기 문제의 정답을 문제 문장에서 다시 계산해 확인합니다."""
    m = re.match(r"^(\d+) ÷ (\d+) = \? \(몫과 나머지\)$", q)
    if m:
        a, b = int(m.group(1)), int(m.group(2))
        mm = re.match(r"^몫 (\d+), 나머지 (\d+)$", ans)
        if not mm:
            return False
        quo, rem = int(mm.group(1)), int(mm.group(2))
        return b * quo + rem == a and 0 <= rem < b

    m = re.match(r"^(가로|밑변)이? (\d+)cm, (세로|높이)가? (\d+)cm(?:, 높이가? (\d+)cm)?인 (직육면체|직사각형|삼각형|평행사변형)의 (겉넓이|부피|넓이|둘레)(?:는|은)?\?$", q)
    if m:
        a, b, c = int(m.group(2)), int(m.group(4)), (int(m.group(5)) if m.group(5) else None)
        kind, what = m.group(6), m.group(7)
        if kind == "직육면체" and c is not None:
            if what == "겉넓이":
                return eq(ans, 2 * (a * b + b * c + a * c))
            if what == "부피":
                return eq(ans, a * b * c)
            return None
        if kind == "직사각형":
            return eq(ans, a * b) if what == "넓이" else eq(ans, 2 * (a + b))
        # 삼각형·평행사변형은 밑변(가로)과 높이(세로)만 씁니다.
        if kind == "삼각형":
            return eq(ans, a * b / 2)
        if kind == "평행사변형":
            return eq(ans, a * b)
        return None

    m = re.match(r"^윗변이 (\d+)cm, 아랫변이 (\d+)cm, 높이가 (\d+)cm인 사다리꼴의 넓이는\?$", q)
    if m:
        return eq(ans, (int(m.group(1)) + int(m.group(2))) * int(m.group(3)) / 2)

    m = re.match(r"^1/(\d+)이 (\d+)개 있으면 얼마일까요\?$", q)
    if m:
        return eq(ans, Fraction(int(m.group(2)), int(m.group(1))))

    m = re.match(r"^□ : (\d+) = (\d+) : (\d+)", q)
    if m:
        b, c, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
        return d != 0 and eq(ans, Fraction(b * c, d))

    m = re.match(r"^(\d+) : (\d+) = (\d+) : □", q)
    if m:
        a, b, c = int(m.group(1)), int(m.group(2)), int(m.group(3))
        return a != 0 and eq(ans, Fraction(b * c, a))

    m = re.match(r"^(\d+) : (\d+) = □ : (\d+)", q)
    if m:
        a, b, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
        return b != 0 and eq(ans, Fraction(a * d, b))

    m = re.match(r"^지름이 (\d+)cm인 원의 둘레", q)
    if m:
        return eq(ans, 3.14 * int(m.group(1)))

    m = re.match(r"^반지름(?:이| )?\s?(\d+)cm인 원의 (둘레|넓이)", q)
    if m:
        r = int(m.group(1))
        return eq(ans, 2 * 3.14 * r if m.group(2) == "둘레" else 3.14 * r * r)

    m = re.match(r"^삼각형의 두 각이 (\d+)°, (\d+)°일 때 나머지 한 각은\?$", q)
    if m:
        return eq(ans, 180 - int(m.group(1)) - int(m.group(2)))

    m = re.match(r"^사각형의 세 각이 (\d+)°, (\d+)°, (\d+)°일 때 나머지 각은\?$", q)
    if m:
        return eq(ans, 360 - int(m.group(1)) - int(m.group(2)) - int(m.group(3)))

    m = re.match(r"^각도 (\d+)°는 어떤 각일까요\?$", q)
    if m:
        a = int(m.group(1))
        want = "예각" if a < 90 else "직각" if a == 90 else "둔각" if a < 180 else "평각"
        return ans == want

    m = re.match(r"^오후 (\d+)시 (\d+)분에서 (\d+)분 뒤는 몇 시 몇 분일까요\?$", q)
    if m:
        total = int(m.group(1)) * 60 + int(m.group(2)) + int(m.group(3))
        h, mi = total // 60, total % 60
        want = "%d시" % h + (" %d분" % mi if mi else "")
        return ans == want

    m = re.match(r"^오전 (\d+)시 (\d+)분부터 (\d+)시 ?(?: (\d+)분)?까지는 몇 분일까요\?$", q)
    if m:
        h1, m1 = int(m.group(1)), int(m.group(2))
        h2, m2 = int(m.group(3)), int(m.group(4) or 0)
        return eq(ans, (h2 * 60 + m2) - (h1 * 60 + m1))

    m = re.match(r"^(\d+)시간 (\d+)분은 몇 분일까요\?$", q)
    if m:
        return eq(ans, int(m.group(1)) * 60 + int(m.group(2)))

    m = re.match(r"^(\d+)m (\d+)cm는 몇 cm일까요\?$", q)
    if m:
        return eq(ans, int(m.group(1)) * 100 + int(m.group(2)))

    m = re.match(r"^(\d+)cm는 몇 m 몇 cm일까요\?$", q)
    if m:
        v = int(m.group(1))
        return ans == "%dm %dcm" % (v // 100, v % 100)

    m = re.match(r"^(.+?) (\d+)m (\d+)cm와 (\d+)cm를 이어 붙이면 몇 m 몇 cm일까요\?$", q)
    if m:
        total = int(m.group(2)) * 100 + int(m.group(3)) + int(m.group(4))
        return ans == "%dm %dcm" % (total // 100, total % 100)

    m = re.match(r"^(\d+)억 (\d+)만을 숫자로 쓰면\?$", q)
    if m:
        return ans == str(int(m.group(1)) * 100000000 + int(m.group(2)) * 10000)

    m = re.match(r"^(1000만|1억|10억)의 (\d+)배는\?$", q)
    if m:
        base = {"1000만": 10000000, "1억": 100000000, "10억": 1000000000}[m.group(1)]
        v = base * int(m.group(2))
        names = {10000000: "1000만", 100000000: "1억", 1000000000: "10억",
                 10000000000: "100억", 100000000000: "1000억", 1000000000000: "1조"}
        return ans == names.get(v, str(v))

    m = re.match(r"^숫자 (\d+)은 몇 억 몇 만일까요\?$", q)
    if m:
        v = int(m.group(1))
        eok, man, rest = v // 100000000, (v % 100000000) // 10000, v % 10000
        if rest:
            return None
        return ans == ("%d억 %d만" % (eok, man)).replace(" 0만", "만")

    m = re.match(r"^(\d+)의 약수는 모두 몇 개일까요\?$", q)
    if m:
        n = int(m.group(1))
        return eq(ans, sum(1 for i in range(1, n + 1) if n % i == 0))

    m = re.match(r"^(\d+)(?:와|과) (\d+)의 (최대공약수|최소공배수)는\?$", q)
    if m:
        a, b = int(m.group(1)), int(m.group(2))
        want = math.gcd(a, b) if m.group(3) == "최대공약수" else a * b // math.gcd(a, b)
        return eq(ans, want)

    m = re.match(r"^(\d+)/(\d+)(?:을|를) 기약분수로 나타내면\?$", q)
    if m:
        n, d = int(m.group(1)), int(m.group(2))
        return ans == reduce_str(n, d)

    m = re.match(r"^(\d+)/(\d+)(?:과|와) (\d+)/(\d+)(?:을|를) 통분하면\?$", q)
    if m:
        d1, d2 = int(m.group(2)), int(m.group(4))
        l = d1 * d2 // math.gcd(d1, d2)
        return pair_eq(ans, Fraction(l // d1, l), Fraction(l // d2, l))

    m = re.match(r"^(\d+)/(\d+) = □/(\d+)", q)
    if m:
        n, base, den = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if den % base:
            return None
        return eq(ans, n * (den // base))

    m = re.match(r"^0\.1이 (\d+)개 있으면 얼마일까요\?$", q)
    if m:
        return eq(ans, Fraction(int(m.group(1)), 10))

    m = re.match(r"^(\d+)의 (\d+)%는(?: 얼마일까요)?\?$", q)
    if m:
        return eq(ans, Fraction(int(m.group(1)) * int(m.group(2)), 100))

    m = re.match(r"^(\d+) : (\d+)의 비율을 소수로 나타내면\?$", q)
    if m:
        b = int(m.group(2))
        return b != 0 and abs(float(plain(ans) or -1) - int(m.group(1)) / b) < 1e-3

    m = re.match(r"^비율이 ([\d.]+)일 때 백분율은\?$", q)
    if m:
        return eq(ans, Fraction(m.group(1)) * 100)

    m = re.match(r"^전체 (\d+)명 중 (\d+)명이 참가했어요. 참가한 사람의 비율은 몇 %일까요\?$", q)
    if m:
        return eq(ans, Fraction(int(m.group(2)), int(m.group(1))) * 100)

    m = re.match(r"^한 변이 (\d+)cm인 정사각형의 (둘레|넓이)는\?$", q)
    if m:
        a = int(m.group(1))
        return eq(ans, 4 * a) if m.group(2) == "둘레" else eq(ans, a * a)

    m = re.match(r"^(\d+)/(\d+)(?:와|과) (\d+)/(\d+) 중 더 큰 분수는\?$", q)
    if m:
        f1 = Fraction(int(m.group(1)), int(m.group(2)))
        f2 = Fraction(int(m.group(3)), int(m.group(4)))
        big = f1 if f1 > f2 else f2
        return plain(ans) is not None and Fraction(plain(ans)) == big

    m = re.match(r"^분수 (\d+)/(\d+)은 어떻게 읽을까요\?$", q)
    if m:
        n, d = int(m.group(1)), int(m.group(2))
        if d not in KOR_D or n not in KOR_N:
            return None
        return ans == KOR_D[d] + "분의 " + KOR_N[n]

    m = re.match(r"^1/(\d+)(?:과|와) 1/(\d+)(?:을|를) 통분하면\?$", q)
    if m:
        d1, d2 = int(m.group(1)), int(m.group(2))
        l = d1 * d2 // math.gcd(d1, d2)
        return pair_eq(ans, Fraction(l // d1, l), Fraction(l // d2, l))

    return None


GRAPH_KINDS = {"read", "high", "low", "diff", "steep", "same", "next"}
LG_PL, LG_PR, LG_PT, LG_PB, LG_W, LG_H = 38, 12, 14, 30, 320, 200


def graph_expected(g, ck):
    """그래프 자료만 보고 정답을 다시 계산합니다. 계산할 수 없으면 None."""
    x, v, unit = g["x"], g["v"], g["unit"]
    k = ck.get("k")
    if k == "read":
        i = ck.get("i")
        return None if not isinstance(i, int) or not (0 <= i < len(v)) else "%s%s" % (v[i], unit)
    if k in ("high", "low"):
        best = max(v) if k == "high" else min(v)
        return None if v.count(best) != 1 else x[v.index(best)]
    if k == "diff":
        i, j = ck.get("i"), ck.get("j")
        if not isinstance(i, int) or not isinstance(j, int) or not (0 <= i < j < len(v)):
            return None
        return "%s%s" % (abs(v[j] - v[i]), unit)
    if k == "steep":
        d = [abs(v[i + 1] - v[i]) for i in range(len(v) - 1)]
        m = max(d)
        return None if d.count(m) != 1 or m == 0 else "%s~%s" % (x[d.index(m)], x[d.index(m) + 1])
    if k == "same":
        eq = [i for i in range(len(v) - 1) if v[i] == v[i + 1]]
        return None if len(eq) != 1 else "%s~%s" % (x[eq[0]], x[eq[0] + 1])
    if k == "next":
        d = v[-1] - v[-2]
        return None if d == 0 or d != v[-2] - v[-3] else "%s%s" % (v[-1] + d, unit)
    return None


def check_graph(where, p, fails):
    """꺾은선그래프 문제 하나를 자료·그림·정답 세 가지로 확인합니다."""
    g = p.get("graph")
    if not isinstance(g, dict):
        fails.append("%s: 그래프 문제인데 그래프 자료가 없음 — %s" % (where, p.get("q")))
        return
    problem = [None]

    def bad(msg):
        if problem[0] is None:
            problem[0] = msg

    x = g.get("x") or []
    v = g.get("v") or []
    lo, hi, st = g.get("min"), g.get("max"), g.get("step")
    unit = g.get("unit") or ""
    if len(x) != len(v) or not (4 <= len(v) <= 8):
        bad("자료 점이 %d개(가로축 이름 %d개)" % (len(v), len(x)))
    if not all(isinstance(lab, str) and lab.strip() for lab in x):
        bad("가로축 이름이 비어 있음")
    ticks = 0
    if not all(isinstance(n, (int, float)) for n in (lo, hi, st)) or not (lo < hi and st > 0):
        bad("세로축 범위·눈금이 없음")
    elif (hi - lo) % st:
        bad("세로축 범위 %s~%s가 눈금 %s로 나누어지지 않음" % (lo, hi, st))
    else:
        ticks = int(round((hi - lo) / st)) + 1
        if not (4 <= ticks <= 9):
            bad("눈금이 %d개" % ticks)
        for val in v:
            if val < lo or val > hi or (val - lo) % st:
                bad("값 %s가 눈금 위에 없어 읽을 수 없음" % val)
                break
    if not unit:
        bad("단위가 없음")
    if not (g.get("yTitle") or "").strip():
        bad("세로축 단위 이름이 없음")
    if not (g.get("alt") or "").strip():
        bad("그래프 설명(alt)이 없음")
    if lo and not g.get("breakAxis"):
        bad("0부터 그리지 않는데 물결선이 없음")

    ck = g.get("check") or {}
    if ck.get("k") not in GRAPH_KINDS:
        bad("검증 정보(check)가 없음")
    else:
        exp = graph_expected(g, ck)
        if exp is None:
            bad("검증 정보로 정답을 계산할 수 없음 %s" % (ck,))
        elif exp != p["answer"]:
            bad("그래프로 계산한 정답은 '%s'인데 보기 정답은 '%s'" % (exp, p["answer"]))

    svg = p.get("svg") or ""
    if not svg.startswith("<svg"):
        bad("그래프 그림(SVG)이 없음")
    elif "NaN" in svg or "undefined" in svg or "Infinity" in svg:
        bad("그림에 잘못된 좌표가 있음")
    else:
        if svg.count("<circle") != len(v):
            bad("찍힌 점이 %d개(값은 %d개)" % (svg.count("<circle"), len(v)))
        if svg.count('class="lg-xlab"') != len(x):
            bad("가로축 이름이 %d개(자료는 %d개)" % (svg.count('class="lg-xlab"'), len(x)))
        elif not all((">%s</text>" % lab) in svg for lab in x):
            bad("가로축에 적히지 않은 이름이 있음 %s" % x)
        if ticks and svg.count('class="lg-grid"') != ticks:
            bad("눈금선이 %d개(눈금은 %d개)" % (svg.count('class="lg-grid"'), ticks))
        want_break = 1 if g.get("breakAxis") else 0
        if svg.count('class="lg-break"') != want_break:
            bad("물결선이 %d개(필요 %d개)" % (svg.count('class="lg-break"'), want_break))
        m = re.search(r'<polyline class="lg-line" points="([^"]+)"', svg)
        pts = [tuple(float(t) for t in one.split(",")) for one in m.group(1).split(" ")] if m else []
        if len(pts) != len(v):
            bad("꺾은선의 점이 %d개(값은 %d개)" % (len(pts), len(v)))
        dots = [(float(a), float(b)) for a, b in
                re.findall(r'<circle class="lg-dot" cx="([-\d.]+)" cy="([-\d.]+)"', svg)]
        if len(dots) != len(pts):
            bad("점 %d개와 꺾은선 %d개가 서로 다름" % (len(dots), len(pts)))
        elif any(abs(a[0] - b[0]) > 0.1 or abs(a[1] - b[1]) > 0.1 for a, b in zip(dots, pts)):
            bad("찍힌 점과 꺾은선이 지나가는 자리가 다름")
        elif len(pts) > 2:
            gaps = [round(pts[i + 1][0] - pts[i][0], 2) for i in range(len(pts) - 1)]
            if max(gaps) - min(gaps) > 0.3:
                bad("가로 간격이 고르지 않음 %s" % gaps)
        ph = LG_H - LG_PT - LG_PB
        for i, (cx, cy) in enumerate(dots if len(dots) == len(pts) else pts):
            if not (LG_PL - 0.5 <= cx <= LG_W - LG_PR + 0.5) or not (LG_PT - 0.5 <= cy <= LG_H - LG_PB + 0.5):
                bad("%d번째 점이 그림 밖에 있음 (%s, %s)" % (i + 1, cx, cy))
                break
            want = LG_PT + ph * (1 - (v[i] - lo) / (hi - lo)) if ticks else None
            if want is not None and abs(cy - want) > 0.3:
                bad("%d번째 점의 높이가 값 %s와 맞지 않음 (%.1f ≠ %.1f)" % (i + 1, v[i], cy, want))
                break
            if i and cx <= pts[i - 1][0]:
                bad("가로 위치가 왼쪽에서 오른쪽으로 늘어서지 않음")
                break
    if problem[0]:
        fails.append("%s: %s — %s" % (where, problem[0], p.get("q")))


def main():
    ctx = quickjs.Context()
    with open(os.path.join(HERE, "math/js/data.js"), encoding="utf-8") as f:
        ctx.eval(f.read())
    with open(os.path.join(HERE, "math/js/quizbank.js"), encoding="utf-8") as f:
        ctx.eval(f.read())

    script = """
    (function () {
      var D = MATH_DATA, out = { units: [], drill: {}, gugu: [], quiz: {} };
      D.groups.forEach(function (g) {
        g.units.forEach(function (u) {
          var probs = [];
          for (var i = 0; i < %d; i++) {
            var p = D.makeOne(u);
            probs.push(p ? { q: p.q, answer: p.answer, choices: p.choices, steps: p.steps, formula: p.formula, gen: u.gen,
              graph: p.graph || null, svg: p.graph ? D.graphSVG(p.graph) : "" } : null);
          }
          var words = D.words(u).map(function (c) {
            return { q: c.q, answer: c.answer, choices: c.choices, steps: c.steps,
              graph: c.graph || null, svg: c.graph ? D.graphSVG(c.graph) : "" };
          });
          out.units.push({ id: u.id, gen: u.gen, title: u.title, problems: probs, words: words });
        });
        out.drill[g.g] = (function () {
          var arr = [];
          for (var i = 0; i < 60; i++) { var p = D.drill(g.g); arr.push(p ? { q: p.q, answer: p.answer, choices: p.choices, steps: p.steps } : null); }
          return arr;
        })();
      });
      for (var d = 0; d <= 9; d++) {
        for (var i = 0; i < 20; i++) {
          var p = D.gugudan(d);
          out.gugu.push({ dan: d, q: p && p.q, answer: p && p.answer, choices: p && p.choices, steps: p && p.steps });
        }
      }
      Object.keys(MATH_QUIZ).forEach(function (k) {
        out.quiz[k] = MATH_QUIZ[k].map(function (it) {
          return { t: it.t, q: it.q, a: it.a, opts: it.opts || [], why: it.why };
        });
      });
      return JSON.stringify(out);
    })()
    """ % SAMPLES
    data = json.loads(ctx.eval(script))

    problems = 0
    unchecked = 0
    fails = []

    graph_checked = [0]

    def check_problem(p, where, require_graph=False):
        nonlocal problems, unchecked
        problems += 1
        if not p:
            fails.append("%s: 문제 생성 실패(null)" % where)
            return
        ch = p.get("choices") or []
        if len(ch) != 4:
            fails.append("%s: 보기가 %d개 — %s" % (where, len(ch), p.get("q")))
            return
        if len(set(ch)) != 4:
            fails.append("%s: 보기가 겹침 %s — %s" % (where, ch, p.get("q")))
            return
        if p["answer"] not in ch:
            fails.append("%s: 정답이 보기에 없음 %s — %s" % (where, p["answer"], p.get("q")))
            return
        reducible = "기약분수" in p.get("q", "")
        for i in range(len(ch)):
            for j in range(i + 1, len(ch)):
                if not reducible and same_value(ch[i], ch[j]):
                    fails.append("%s: 보기 %s·%s 가 같은 값 — %s" % (where, ch[i], ch[j], p.get("q")))

        if not (p.get("steps") and len(p["steps"]) >= 1):
            fails.append("%s: 풀이 없음 — %s" % (where, p.get("q")))
            return
        if p.get("graph") or require_graph:
            graph_checked[0] += 1
            check_graph(where, p, fails)
            return
        res = check_math(p["q"], p["answer"])
        if res is None:
            unchecked += 1
        elif not res:
            fails.append("%s: 계산 검증 실패 — %s (정답 %s)" % (where, p["q"], p["answer"]))

    for u in data["units"]:
        need_graph = u["id"] == "g4u6"
        for p in u["problems"]:
            check_problem(p, "%s/%s" % (u["id"], u["gen"]), need_graph)
        for w in u["words"]:
            check_problem(w, "%s/문장제" % u["id"], need_graph)

    for g, arr in data["drill"].items():
        for p in arr:
            check_problem(p, "drill%s" % g)
    for p in data["gugu"]:
        check_problem(p, "gugu%d" % p["dan"])

    for uid, items in data["quiz"].items():
        if len(items) < 4:
            fails.append("%s: 쪽지시험 문항이 %d개" % (uid, len(items)))
        for it in items:
            if it["t"] == "ox":
                if not isinstance(it["a"], bool):
                    fails.append("%s: OX 정답이 참/거짓이 아님 — %s" % (uid, it["q"]))
            else:
                if it["a"] not in it["opts"] and str(it["a"]) == str(it["a"]):
                    if len(set(it["opts"])) != len(it["opts"]):
                        fails.append("%s: 빈칸 보기 겹침 — %s" % (uid, it["q"]))
                if len(it["opts"]) != 3:
                    fails.append("%s: 빈칸 보기가 3개가 아님 — %s" % (uid, it["q"]))
                if it["a"] in it["opts"]:
                    fails.append("%s: 빈칸 정답이 오답 목록에 있음 — %s" % (uid, it["q"]))
            if not it["why"]:
                fails.append("%s: 해설 없음 — %s" % (uid, it["q"]))

    # ---------- A4 학습지 뽑기: 모든 학년·코스 · 모든 단원 · 세 난이도 ----------
    sheet_script = """
    (function () {
      var plan = [];
      MATH_DATA.groups.forEach(function (g) {
        var gs = String(g.g);
        plan.push([gs, "mix", "basic", 10]);
        plan.push([gs, "mix", "adv", 20]);
        plan.push([gs, "mix", "mixed", 15]);
        g.units.forEach(function (u) {
          plan.push([gs, u.id, "basic", 10]);
          plan.push([gs, u.id, "mixed", 20]);
          plan.push([gs, u.id, "adv", 10]);
        });
      });
      return JSON.stringify(plan.map(function (pl) {
        var s = MATH_DATA.sheet(pl[0], pl[1], pl[2], pl[3]);
        return { group: pl[0], unitId: pl[1], level: pl[2], want: pl[3], got: s.items.length,
          items: s.items.map(function (p) {
            return { q: p.q, answer: p.answer, choices: p.choices, steps: p.steps, unit: p.unit,
              graph: p.graph || null, svg: p.graph ? MATH_DATA.graphSVG(p.graph) : "" };
          }) };
      }));
    })()
    """
    sheets = json.loads(ctx.eval(sheet_script))
    sheet_items = 0
    for sh in sheets:
        label = "학습지 %s/%s/%s" % (sh["group"], sh["unitId"], sh["level"])
        if sh["got"] != sh["want"]:
            fails.append("%s: %d문항을 요청했는데 %d문항" % (label, sh["want"], sh["got"]))
        texts = [it["q"] for it in sh["items"]]
        if len(set(texts)) != len(texts):
            dup = [t for t in set(texts) if texts.count(t) > 1][0]
            fails.append("%s: 같은 문제가 두 번 들어감 — %s" % (label, dup[:50]))
        if sh["unitId"] != "mix":
            other = [it["unit"] for it in sh["items"] if it["unit"] != sh["unitId"]]
            if other:
                fails.append("%s: 고른 단원이 아닌 문제 %d개 — %s" % (label, len(other), other[0]))
        for it in sh["items"]:
            sheet_items += 1
            check_problem(it, label)
    print("학습지 %d장 · 문항 %d개 점검" % (len(sheets), sheet_items))

    print("문제 %d개 점검(그래프 %d개) · 계산 검증 불가 %d개 · 실패 %d개"
          % (problems, graph_checked[0], unchecked, len(fails)))
    if fails:
        for f in fails[:40]:
            print("  ✗", f)
        if len(fails) > 40:
            print("  ... 그 밖에 %d개" % (len(fails) - 40))
        return 1
    print("✓ 모든 문제의 보기 4개·정답 포함·계산 검증 통과")
    return 0


if __name__ == "__main__":
    sys.exit(main())
