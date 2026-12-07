#!/usr/bin/env python3
"""킹수학 앱 아이콘 생성기.

사용: python3 tools/make_math_icons.py
결과: math/icon-{180,192,512}.png
"""
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 1024
LATIN = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"


def gradient(top, bottom, size=S):
    img = Image.new("RGB", (size, size), bottom)
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / (size - 1)
        d.line([(0, y), (size, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return img.convert("RGBA")


def math_icon():
    img = gradient((20, 184, 166), (13, 112, 106))
    d = ImageDraw.Draw(img)
    # 옅은 모눈 (계산 노트 느낌)
    for i in (0.25, 0.5, 0.75):
        d.line([(0, S * i), (S, S * i)], fill=(255, 255, 255, 26), width=6)
        d.line([(S * i, 0), (S * i, S)], fill=(255, 255, 255, 26), width=6)
    f_big = ImageFont.truetype(LATIN, int(0.52 * S))
    d.text((0.42 * S, 0.47 * S), "×", font=f_big, fill=(255, 255, 255, 255), anchor="mm")
    f_small = ImageFont.truetype(LATIN, int(0.24 * S))
    d.text((0.735 * S, 0.735 * S), "÷", font=f_small, fill=(255, 255, 255, 235), anchor="mm")
    return img


def save_all(img, folder):
    out = os.path.join(HERE, folder)
    os.makedirs(out, exist_ok=True)
    for size in (512, 192, 180):
        img.resize((size, size), Image.LANCZOS).save(os.path.join(out, "icon-%d.png" % size))
    print("wrote", out)


if __name__ == "__main__":
    save_all(math_icon(), "math")
