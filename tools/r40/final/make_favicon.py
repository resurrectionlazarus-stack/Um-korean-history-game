#!/usr/bin/env python3
"""Build shinsi-R40/favicon.ico from the existing key art (thumb.jpg): hero head-and-shoulders crop.

usage: python -I tools/r40/final/make_favicon.py shinsi-R40 [--preview out.png]
Why: the page declared no icon, so every browser asked the server for /favicon.ico and got a 404.
The icon is cut from art that is already in the build (no new artwork)."""
import sys
from PIL import Image, ImageEnhance

root = sys.argv[1] if len(sys.argv) > 1 else "shinsi-R40"
BOX = (262, 176, 462, 376)  # 200x200 square around the hero's head and shoulders in the 1200x630 key art
im = Image.open(root + "/thumb.jpg").convert("RGB").crop(BOX)
im = ImageEnhance.Contrast(im).enhance(1.12)
im = ImageEnhance.Brightness(im).enhance(1.08)
big = im.resize((64, 64), Image.LANCZOS)
big.save(root + "/favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
if "--preview" in sys.argv:
    out = sys.argv[sys.argv.index("--preview") + 1]
    sheet = Image.new("RGB", (64 * 4 + 16 + 32 + 48 + 40, 256), (2, 6, 23))
    sheet.paste(im.resize((256, 256), Image.LANCZOS), (0, 0))
    x = 264
    for s in (48, 32, 16):
        sheet.paste(im.resize((s, s), Image.LANCZOS), (x, 8))
        x += s + 8
    sheet.save(out)
chk = Image.open(root + "/favicon.ico")
print("favicon.ico written:", sorted(chk.info.get("sizes", [])) or chk.size)
