#!/usr/bin/env python3
"""킹아카데미 아이콘 만들기 (파랑 그라데이션 + A). Pillow 필요."""
import os

from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "academy")
os.makedirs(OUT, exist_ok=True)

FONT_CANDIDATES = [
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf",
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]


def font_for(size):
    for path in FONT_CANDIDATES:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:  # noqa: BLE001
                continue
    return ImageFont.load_default()


def gradient(size):
    img = Image.new("RGB", (size, size), "#2563eb")
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        r = int(96 + (29 - 96) * t)
        g = int(165 + (78 - 165) * t)
        b = int(250 + (216 - 250) * t)
        d.line([(0, y), (size, y)], fill=(r, g, b))
    return img


def make(size, path, maskable=False):
    img = gradient(size).convert("RGBA")
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    if maskable:
        # 안전 영역 안에만 내용을 둡니다.
        pad = int(size * 0.16)
        radius = int(size * 0.20)
        d.rounded_rectangle([pad, pad, size - pad, size - pad], radius=radius, fill=(255, 255, 255, 26))

    # 둥근 흰 카드 + A
    card = int(size * 0.62)
    x0 = (size - card) // 2
    y0 = (size - card) // 2
    d.rounded_rectangle([x0, y0, x0 + card, y0 + card], radius=int(card * 0.28), fill=(255, 255, 255, 240))

    f = font_for(int(card * 0.68))
    text = "A"
    box = d.textbbox((0, 0), text, font=f)
    tw = box[2] - box[0]
    th = box[3] - box[1]
    d.text((x0 + (card - tw) / 2 - box[0], y0 + (card - th) / 2 - box[1] - card * 0.03), text, font=f, fill=(37, 99, 235, 255))

    # 작은 점 세 개 (과목 표시)
    dot_r = max(2, int(size * 0.022))
    for i, color in enumerate([(22, 163, 74), (245, 158, 11), (225, 29, 72)]):
        cx = size * 0.5 + (i - 1) * size * 0.075
        cy = size * 0.82
        d.ellipse([cx - dot_r, cy - dot_r, cx + dot_r, cy + dot_r], fill=color + (255,))

    out = Image.alpha_composite(img, layer)
    if not maskable:
        # 둥근 모서리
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
