"""Crop Blender renders to their content and save WebP files for the site.

Usage: python blender/export_webp.py <renders_dir> <public_img_dir> [names...]
Family renders become a square <name>.webp (720 px) and <name>-sm.webp (240 px).
The hero render keeps its aspect ratio and becomes hero.webp (1600 px wide max).
"""
import sys
from pathlib import Path

from PIL import Image

src, dst = Path(sys.argv[1]), Path(sys.argv[2])
names = sys.argv[3:] or ['hero', 'gamblers', 'representativeness', 'equiprobability', 'small_numbers', 'base_rate', 'conjunction']
dst.mkdir(parents=True, exist_ok=True)


def content_box(im, threshold=24):
    alpha = im.getchannel('A').point(lambda a: 255 if a > threshold else 0)
    return alpha.getbbox() or (0, 0, im.width, im.height)


for name in names:
    im = Image.open(src / f'{name}.png').convert('RGBA')
    l, t, r, b = content_box(im)
    if name == 'hero':
        pad = int(0.04 * max(r - l, b - t))
        im = im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))
        if im.width > 1600:
            im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
        im.save(dst / 'hero.webp', 'WEBP', quality=86, method=6)
        print('hero', im.size)
        continue
    side = int(max(r - l, b - t) * 1.16)
    cx, cy = (l + r) // 2, (t + b) // 2
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(im.crop((cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)), (0, 0))
    canvas.resize((720, 720), Image.LANCZOS).save(dst / f'{name}.webp', 'WEBP', quality=85, method=6)
    canvas.resize((240, 240), Image.LANCZOS).save(dst / f'{name}-sm.webp', 'WEBP', quality=82, method=6)
    print(name, side)
