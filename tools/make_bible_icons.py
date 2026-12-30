#!/usr/bin/env python3
"""킹성경 아이콘 만들기 — 보라 그라데이션 + 흰 펼친 책 + 금빛 십자가. Pillow 필요."""
import os

from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "bible")
os.makedirs(OUT, exist_ok=True)


def gradient(size):
    img = Image.new("RGB", (size, size), "#4c1d95")
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        r = int(76 + (124 - 76) * t)
        g = int(29 + (58 - 29) * t)
        b = int(149 + (237 - 149) * t)
        d.line([(0, y), (size, y)], fill=(r, g, b))
    return img


def make(size, path, maskable=False):
    img = gradient(size).convert("RGBA")
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    if maskable:
        # 안전 영역(가운데 80%) 안에만 내용을 둡니다.
        pad = int(size * 0.16)
        d.rounded_rectangle([pad, pad, size - pad, size - pad], radius=int(size * 0.20), fill=(255, 255, 255, 24))

    cx = size / 2.0
    # 십자가 (금빛) — 책 위로 솟아오릅니다.
    cross_w = size * 0.060
    cross_top = size * 0.155
    cross_bot = size * 0.500
    bar_y = size * 0.250
    bar_h = size * 0.055
    bar_w = size * 0.235
    gold = (250, 204, 21, 255)
    d.rounded_rectangle([cx - cross_w / 2, cross_top, cx + cross_w / 2, cross_bot],
                        radius=max(2, int(cross_w * 0.22)), fill=gold)
    d.rounded_rectangle([cx - bar_w / 2, bar_y, cx + bar_w / 2, bar_y + bar_h],
                        radius=max(2, int(bar_h * 0.30)), fill=gold)

    # 펼친 책 (흰색 두 쪽)
    s = size
    gap = s * 0.016
    left = [(cx - gap, s * 0.430), (cx - s * 0.335, s * 0.380),
            (cx - s * 0.335, s * 0.760), (cx - gap, s * 0.815)]
    right = [(cx + gap, s * 0.430), (cx + s * 0.335, s * 0.380),
             (cx + s * 0.335, s * 0.760), (cx + gap, s * 0.815)]
    white = (255, 255, 255, 250)
    d.polygon(left, fill=white)
    d.polygon(right, fill=white)
    # 책등 (가는 금빛 선)
    d.polygon([(cx - gap, s * 0.430), (cx + gap, s * 0.430),
               (cx + gap, s * 0.815), (cx - gap, s * 0.815)], fill=(233, 213, 255, 255))

    # 책 위 글줄 3개씩 (옅은 보라)
    line = (139, 92, 246, 210)
    for i in range(3):
        t = i / 2.0
        ly = s * (0.475 + t * 0.115)
        lh = max(2, int(s * 0.026))
        for side in (-1, 1):
            x0 = cx + side * s * 0.050
            x1 = cx + side * s * (0.290 - (0.02 if i == 2 else 0))
            d.rounded_rectangle([min(x0, x1), ly, max(x0, x1), ly + lh], radius=lh // 2, fill=line)

    # 3개 국어 점 (한·영·중) — 책 아래
    dot_r = max(2, int(size * 0.030))
    for i, color in enumerate([(248, 113, 113), (96, 165, 250), (250, 204, 21)]):
        dx = cx + (i - 1) * size * 0.095
        dy = size * 0.885
        d.ellipse([dx - dot_r, dy - dot_r, dx + dot_r, dy + dot_r], fill=color + (255,))

    out = Image.alpha_composite(img, layer)
    if not maskable:
        mask = Image.new("L", (size, size), 0)
        md = ImageDraw.Draw(mask)
        md.rounded_rectangle([0, 0, size, size], radius=int(size * 0.22), fill=255)
        out.putalpha(mask)
    out.save(path, "PNG")
    print("saved", path)


make(192, os.path.join(OUT, "icon-192.png"))
make(512, os.path.join(OUT, "icon-512.png"))
make(180, os.path.join(OUT, "icon-180.png"))
make(512, os.path.join(OUT, "icon-maskable-512.png"), maskable=True)
