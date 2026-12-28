#!/usr/bin/env python3
"""Generate the demo product SVG images for public/product/."""
import os

OUT = "/home/z/my-project/download/ecommerce-store/public/product"
os.makedirs(OUT, exist_ok=True)

def svg(name, label, sub, tone):
    body = f'''<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{tone}"/>
      <stop offset="1" stop-color="#141414"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="#1c1c1c"/>
  <rect x="120" y="60" width="360" height="480" rx="24" fill="url(#g)" stroke="#3a3a3a" stroke-width="4"/>
  <rect x="140" y="80" width="320" height="440" rx="14" fill="none" stroke="#4a4a4a" stroke-width="2" stroke-dasharray="6 6"/>
  <circle cx="300" cy="230" r="86" fill="rgba(255,255,255,0.10)"/>
  <circle cx="300" cy="230" r="62" fill="rgba(255,255,255,0.08)"/>
  <circle cx="300" cy="230" r="38" fill="rgba(255,255,255,0.14)"/>
  <text x="300" y="390" text-anchor="middle" font-family="Arial, sans-serif" font-size="42" font-weight="bold" fill="#f5f5f5">{label}</text>
  <text x="300" y="428" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#9a9a9a">{sub}</text>
  <text x="300" y="500" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#6a6a6a">MONOSTORE DEMO IMAGE</text>
</svg>
'''
    with open(os.path.join(OUT, name), "w") as f:
        f.write(body)

svg("sample-umbreon.svg", "UMBREON VMAX", "PSA 10 · EVOLVING SKIES", "#3d3a5c")
svg("sample-charizard.svg", "CHARIZARD", "PSA 9 · BASE SET 1999", "#5c3a2a")
svg("sample-pikachu.svg", "PIKACHU PROMO", "NEAR MINT", "#5c5330")
svg("sample-sylveon.svg", "SYLVEON V", "ALT ART · NM", "#5c3a4a")
svg("sample-booster.svg", "BOOSTER PACK", "EVOLVING SKIES", "#2f4a3d")
svg("sample-etb.svg", "ELITE TRAINER", "8 PACKS · SEALED", "#3a475c")
svg("placeholder.svg", "NO IMAGE", "ADD A PICTURE", "#333333")

print("SVGs written:", os.listdir(OUT))
