#!/usr/bin/env python3
"""Make the photo and pixel-art images for one module.

Usage (from the project folder):
    pip install pillow
    python tools/make_sprites.py my-photo.jpg my-module-id
    python tools/make_sprites.py my-photo.jpg my-module-id --box 500,800,1400,1700
    python tools/make_sprites.py my-photo.jpg my-module-id --brighten 0.75

Creates:
    public/modules/<id>.jpg         the photo, cropped square
    public/modules/<id>-pixel.png   the 80x80 pixel-art version

--box crops to x0,y0,x1,y1 (in pixels) before making it square.
--brighten below 1 lightens dark photos (try 0.75).
Then add an entry with the same id to data/modules.ts.
"""
import argparse
import os

from PIL import Image, ImageEnhance, ImageOps


def square_crop(im, box):
    if box:
        x0, y0, x1, y1 = box
    else:
        x0, y0, x1, y1 = 0, 0, im.width, im.height
    side = min(max(x1 - x0, y1 - y0), im.width, im.height)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    left = int(round(min(max(cx - side / 2, 0), im.width - side)))
    top = int(round(min(max(cy - side / 2, 0), im.height - side)))
    return im.crop((left, top, left + side, top + side))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("photo")
    p.add_argument("id")
    p.add_argument("--box", help="x0,y0,x1,y1 crop box in pixels")
    p.add_argument("--brighten", type=float, default=1.0)
    p.add_argument("--out", default="public/modules")
    a = p.parse_args()

    box = tuple(int(v) for v in a.box.split(",")) if a.box else None
    im = ImageOps.exif_transpose(Image.open(a.photo)).convert("RGB")
    sq = square_crop(im, box)
    os.makedirs(a.out, exist_ok=True)

    photo = sq.copy()
    photo.thumbnail((720, 720))
    photo.save(os.path.join(a.out, f"{a.id}.jpg"), quality=84, optimize=True)

    base = sq
    if a.brighten != 1.0:  # for dark photos
        base = ImageOps.autocontrast(base, cutoff=2)
        base = base.point(lambda v: int(255 * ((v / 255) ** a.brighten)))
    base = ImageEnhance.Color(ImageEnhance.Contrast(base).enhance(1.1)).enhance(1.1)
    small = base.resize((80, 80), Image.BOX)
    small = small.quantize(
        colors=32, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE
    ).convert("RGB")
    small.save(os.path.join(a.out, f"{a.id}-pixel.png"), optimize=True)
    print(f"wrote {a.out}/{a.id}.jpg and {a.out}/{a.id}-pixel.png")


if __name__ == "__main__":
    main()
