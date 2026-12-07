#!/usr/bin/env python3
"""logo.png からファビコン一式を生成（public/ に出力）。"""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
LOGO = PUBLIC / "games" / "blaze-crown" / "logo.png"

def _full_logo_crop(logo: Image.Image) -> Image.Image:
    """logo.png の描画範囲全体（王冠〜カタカナまで）。"""
    import numpy as np

    arr = np.array(logo.convert("RGBA"))
    rgb = arr[:, :, :3]
    alpha = arr[:, :, 3]
    mask = (alpha > 128) & ~((rgb[:, :, 0] > 240) & (rgb[:, :, 1] > 240) & (rgb[:, :, 2] > 240))
    ys, xs = np.where(mask)
    if ys.size == 0:
        return logo
    pad = 4
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(logo.width, int(xs.max()) + 1 + pad)
    y1 = min(logo.height, int(ys.max()) + 1 + pad)
    return logo.crop((x0, y0, x1, y1))


def _square(crop: Image.Image, size: int, padding_ratio: float = 0.05) -> Image.Image:
    w, h = crop.size
    inner = size * (1 - 2 * padding_ratio)
    scale = min(inner / w, inner / h)
    nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    return canvas


def _padding_for(size: int) -> float:
    if size <= 32:
        return 0.02
    if size <= 64:
        return 0.03
    return 0.05


def _write_preview(crop: Image.Image) -> None:
    preview_dir = PUBLIC / "favicon-preview"
    preview_dir.mkdir(exist_ok=True)
    cards: list[tuple[str, int, str]] = []

    png_exports = [
        ("favicon-32.png", 32),
        ("favicon.png", 64),
        ("favicon-128.png", 128),
        ("favicon-256.png", 256),
        ("apple-touch-icon.png", 180),
    ]
    for fname, px in png_exports:
        out = preview_dir / fname
        _square(crop, px, _padding_for(px)).save(out, format="PNG", optimize=True)
        label = fname if fname != "favicon.png" else "favicon.png (64)"
        cards.append((label, px, f"/favicon-preview/{fname}"))

    ico_sizes = [16, 32, 48, 64, 128, 256]
    for s in ico_sizes:
        name = f"ico-{s}x{s}.png"
        _square(crop, s, _padding_for(s)).save(preview_dir / name, format="PNG")
        cards.append((f"favicon.ico 内蔵", s, f"/favicon-preview/{name}"))

    cards_html = ""
    for label, px, href in cards:
        cards_html += f"""
    <div class="card">
      <p class="label">{label}</p>
      <div class="checker">
        <img src="{href}" width="{px}" height="{px}" alt="{label}" />
      </div>
      <p class="meta">{px}×{px} px（実寸・ロゴ全体）</p>
      <p class="meta">4倍拡大 ↓</p>
      <div class="magnify-wrap"><div class="magnify checker"><img src="{href}" width="{px}" height="{px}" alt="" /></div></div>
    </div>"""

    html = f"""<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>ファビコン各サイズプレビュー</title>
  <style>
    body {{ font-family: system-ui, sans-serif; margin: 24px; background: #f3f4f6; }}
    h1 {{ font-size: 1.25rem; }}
    p.note {{ color: #444; max-width: 52rem; line-height: 1.6; }}
    .grid {{ display: flex; flex-wrap: wrap; gap: 20px; margin-top: 20px; }}
    .card {{ background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 16px; width: 300px; }}
    .checker {{
      background-image: linear-gradient(45deg, #ccc 25%, transparent 25%),
        linear-gradient(-45deg, #ccc 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #ccc 75%),
        linear-gradient(-45deg, transparent 75%, #ccc 75%);
      background-size: 12px 12px;
      background-position: 0 0, 0 6px, 6px -6px, -6px 0;
      display: inline-block; padding: 10px; border-radius: 6px;
    }}
    .card img {{ display: block; image-rendering: pixelated; }}
    .label {{ font-weight: 600; margin: 0 0 8px; }}
    .meta {{ font-size: 0.8rem; color: #666; margin: 6px 0 0; }}
    .magnify-wrap {{ height: 130px; overflow: hidden; margin-top: 8px; }}
    .magnify img {{ transform: scale(4); transform-origin: top left; }}
  </style>
</head>
<body>
  <h1>ファビコン各サイズプレビュー</h1>
  <p class="note">全サイズとも <code>logo.png</code> と同じ<strong>ロゴ全体</strong>（王冠・英字・カタカナ）を正方形に収めています。<br />
  <code>npm run dev</code> → <a href="/favicon-preview.html">/favicon-preview.html</a></p>
  <div class="grid">{cards_html}
  </div>
</body>
</html>"""
    (PUBLIC / "favicon-preview.html").write_text(html, encoding="utf-8")
    print("wrote favicon-preview.html")


def main() -> None:
    logo = Image.open(LOGO).convert("RGBA")
    crop = _full_logo_crop(logo)
    print("crop box size", crop.size)

    exports = {
        "favicon-32.png": 32,
        "favicon.png": 64,
        "favicon-128.png": 128,
        "favicon-256.png": 256,
        "apple-touch-icon.png": 180,
    }
    for name, px in exports.items():
        _square(crop, px, _padding_for(px)).save(PUBLIC / name, format="PNG", optimize=True)
        print("wrote", name, px)

    ico_sizes = [256, 128, 64, 48, 32, 16]
    ico_master = _square(crop, 256, _padding_for(256))
    ico_master.save(
        PUBLIC / "favicon.ico",
        format="ICO",
        sizes=[(s, s) for s in ico_sizes],
    )
    print("wrote favicon.ico", ico_sizes)

    _write_preview(crop)


if __name__ == "__main__":
    main()