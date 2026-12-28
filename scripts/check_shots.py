#!/usr/bin/env python3
"""Verify screenshots are valid, non-blank pages."""
from PIL import Image
import os

for name in ["shot-home-black", "shot-product", "shot-cart", "shot-checkout", "shot-admin-design", "shot-admin-dashboard"]:
    p = f"/tmp/{name}.png"
    im = Image.open(p).convert("L")
    h = im.histogram()
    nonwhite = 1 - h[255] / sum(h)
    nonblack = 1 - h[0] / sum(h)
    print(f"{name:22s} size={im.size}  bytes={os.path.getsize(p):7d}  non-white={nonwhite:.2%}  non-black={nonblack:.2%}")
