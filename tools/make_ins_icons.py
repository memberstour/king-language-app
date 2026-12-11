#!/usr/bin/env python3
"""킹보험 앱 아이콘 생성기.

사용: python3 tools/make_ins_icons.py
결과: insurance/icon-{180,192,512}.png, insurance/icon-maskable-512.png
"""
import os

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 1024


def gradient(top, bottom, size=S):
    img = Image.new("RGB", (size, size), bottom)
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / (size - 1)
        d.line([(0, y), (size, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return img.convert("RGBA")


def shield_points(cx, cy, w, h):
    """방패 외곽 좌표."""
    top = cy - h / 2
    bottom = cy + h / 2
    left = cx - w / 2
    right = cx + w / 2
    return [
        (cx, top),
        (right, top + h * 0.16),
        (right, cy + h * 0.12),
        (cx, bottom),
        (left, cy + h * 0.12),
        (left, top + h * 0.16),
    ]


def icon(maskable=False):
    img = gradient((35, 70, 190), (16, 34, 90))
    d = ImageDraw.Draw(img, "RGBA")

    # 배경 광원
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([S * 0.56, -S * 0.18, S * 1.16, S * 0.42], fill=(120, 165, 255, 90))
    glow = glow.filter(ImageFilter.GaussianBlur(60))
    img = Image.alpha_composite(img, glow)
    d = ImageDraw.Draw(img, "RGBA")

    scale = 0.80 if maskable else 1.0
    w, h = 0.50 * S * scale, 0.58 * S * scale
    cx, cy = S / 2, S * 0.505

    # 방패 그림자
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    pts = shield_points(cx, cy + S * 0.018, w, h)
    sd.polygon(pts, fill=(6, 14, 40, 130))
    shadow = shadow.filter(ImageFilter.GaussianBlur(16))
    img = Image.alpha_composite(img, shadow)
    d = ImageDraw.Draw(img, "RGBA")

    # 방패 본체 (금색 테두리 + 남색 채움)
    outer = shield_points(cx, cy, w, h)
    d.polygon(outer, fill=(246, 196, 92, 255))
    inner = shield_points(cx, cy, w * 0.86, h * 0.87)
    d.polygon(inner, fill=(23, 48, 122, 255))

    # 가운데 체크 (보험금 지급 = 보호 완료)
    lw = int(S * 0.055)
    d.line([(cx - w * 0.20, cy + h * 0.02), (cx - w * 0.04, cy + h * 0.16)], fill=(255, 255, 255, 255), width=lw, joint="curve")
    d.line([(cx - w * 0.04, cy + h * 0.16), (cx + w * 0.23, cy - h * 0.16)], fill=(255, 255, 255, 255), width=lw, joint="curve")

    # 아래쪽 작은 금색 띠 (보험증서 느낌)
    d.rounded_rectangle(
        [cx - w * 0.30, cy + h * 0.30, cx + w * 0.30, cy + h * 0.375],
        radius=int(S * 0.014), fill=(246, 196, 92, 235)
    )
    return img


def save_all(img, folder):
    out = os.path.join(HERE, folder)
    os.makedirs(out, exist_ok=True)
    for size in (512, 192, 180):
        img.resize((size, size), Image.LANCZOS).save(os.path.join(out, "icon-%d.png" % size))
    print("wrote", out)


if __name__ == "__main__":
    save_all(icon(), "insurance")
    save_all(icon(maskable=True), os.path.join("insurance", "tmp-mask"))
    os.replace(os.path.join(HERE, "insurance", "tmp-mask", "icon-512.png"),
               os.path.join(HERE, "insurance", "icon-maskable-512.png"))
    for name in ("icon-192.png", "icon-180.png"):
        os.remove(os.path.join(HERE, "insurance", "tmp-mask", name))
    os.rmdir(os.path.join(HERE, "insurance", "tmp-mask"))
    print("wrote maskable")
