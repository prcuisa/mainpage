"""Brand infographics for articles: a dark card with transparent corners, brand fonts and colours.

    python3 scripts/tools/infographic.py spec.json public/assets/blog/content

spec.json maps a file name to one infographic (see docs/AI-CONTENT-GUIDE.md and
scripts/tools/infographic.example.json). Writes <outdir>/<name>.webp, 1600 px wide.
Types: "steps" (numbered tiles), "checks" (tick/cross tiles; tone ok|bad|warn), "table" (head + rows).
"""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont

FONTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "lib", "fonts") + os.sep
BG = (11, 17, 18, 255)
TILE = (20, 30, 32, 255)
LINE = (0, 229, 255, 70)
CYAN = (0, 229, 255, 255)
LIME = (200, 241, 105, 255)
RED = (255, 107, 107, 255)
WHITE = (236, 244, 245, 255)
MUTED = (150, 168, 171, 255)
W, PAD, GAP, S = 1600, 72, 24, 2  # S = supersample


def mix(c, base=BG):
    a = c[3] / 255
    return tuple(int(c[i] * a + base[i] * (1 - a)) for i in range(3)) + (255,)


def font(name, size):
    return ImageFont.truetype(FONTS + name, size * S)


def wrap(d, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= width:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def lh(f):
    a, b = f.getmetrics()
    return int((a + b) * 1.18)


def render(spec, out):
    kind = spec.get("type", "steps")
    cols = spec.get("cols", 2)
    items = spec["items"]
    probe = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    fk, ft, fh, fb, fn, ff = (font("SpaceGrotesk-Medium.ttf", 26), font("SpaceGrotesk-Bold.ttf", 56),
                              font("Inter-SemiBold.ttf", 31), font("Inter-Regular.ttf", 25),
                              font("SpaceGrotesk-Bold.ttf", 30), font("SpaceGrotesk-Medium.ttf", 24))
    inner = (W - 2 * PAD) * S
    title_lines = wrap(probe, spec["title"], ft, inner)
    y0 = PAD * S + lh(fk) + 10 * S + len(title_lines) * lh(ft) + 36 * S

    if kind == "table":
        head, rows = spec["head"], items
        ncol = len(head)
        first = int(inner * spec.get("firstCol", 0.26))
        cw = [first] + [int((inner - first) / (ncol - 1))] * (ncol - 1)
        cellpad = 22 * S
        heights = []
        for r in [head] + rows:
            hs = []
            for i, c in enumerate(r):
                f = fh if (r is head or i == 0) else fb
                hs.append(len(wrap(probe, c, f, cw[i] - 2 * cellpad)) * lh(f))
            heights.append(max(hs) + 2 * cellpad)
        body_h = sum(heights)
    else:
        tw = int((inner - (cols - 1) * GAP * S) / cols)
        textw = tw - 150 * S
        tiles = []
        for it in items:
            hl = wrap(probe, it["h"], fh, textw)
            bl = wrap(probe, it.get("b", ""), fb, textw) if it.get("b") else []
            h = len(hl) * lh(fh) + (8 * S + len(bl) * lh(fb) if bl else 0) + 56 * S
            tiles.append((hl, bl, max(h, 128 * S)))
        rows_h = []
        for r in range(0, len(tiles), cols):
            rows_h.append(max(t[2] for t in tiles[r:r + cols]))
        body_h = sum(rows_h) + GAP * S * (len(rows_h) - 1)

    H = max(900 * S, y0 + body_h + 40 * S + lh(ff) + PAD * S)
    img = Image.new("RGBA", (W * S, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, W * S - 1, H - 1], radius=48 * S, fill=BG, outline=mix(LINE), width=2 * S)
    # glow accents
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    x = PAD * S
    y = PAD * S
    d.text((x, y), spec["kicker"].upper(), font=fk, fill=LIME)
    y += lh(fk) + 10 * S
    for l in title_lines:
        d.text((x, y), l, font=ft, fill=WHITE)
        y += lh(ft)
    y = y0
    d.rectangle([x, y - 20 * S, x + 120 * S, y - 16 * S], fill=CYAN)

    if kind == "table":
        cy = y
        for ri, r in enumerate([head] + rows):
            hgt = heights[ri]
            if ri == 0:
                d.rounded_rectangle([x, cy, x + inner, cy + hgt], radius=18 * S, fill=mix((0, 229, 255, 28)))
            elif ri % 2 == 0:
                d.rectangle([x, cy, x + inner, cy + hgt], fill=mix((255, 255, 255, 8)))
            cx = x
            for i, c in enumerate(r):
                f = fh if (ri == 0 or i == 0) else fb
                col = CYAN if ri == 0 else (WHITE if i == 0 else MUTED if c.startswith("-") else WHITE)
                ty = cy + cellpad
                for l in wrap(probe, c, f, cw[i] - 2 * cellpad):
                    d.text((cx + cellpad, ty), l, font=f, fill=col)
                    ty += lh(f)
                cx += cw[i]
            cy += hgt
            if ri > 0:
                d.line([x, cy, x + inner, cy], fill=mix((255, 255, 255, 22)), width=S)
    else:
        idx = 0
        for r, rh in enumerate(rows_h):
            for c in range(cols):
                if idx >= len(tiles):
                    break
                hl, bl, _ = tiles[idx]
                it = items[idx]
                tx = x + c * (tw + GAP * S)
                d.rounded_rectangle([tx, y, tx + tw, y + rh], radius=24 * S, fill=TILE, outline=mix((255, 255, 255, 18)), width=S)
                mx, my = tx + 28 * S, y + 28 * S
                tone = it.get("tone", "ok" if kind == "checks" else "num")
                accent = {"ok": LIME, "bad": RED, "num": CYAN, "warn": (255, 196, 87, 255)}[tone]
                r0 = 30 * S
                d.ellipse([mx, my, mx + 2 * r0, my + 2 * r0], fill=mix(accent[:3] + (40,), TILE), outline=accent, width=2 * S)
                cxm, cym = mx + r0, my + r0
                if tone == "ok":
                    d.line([cxm - 12 * S, cym, cxm - 3 * S, cym + 10 * S, cxm + 13 * S, cym - 10 * S], fill=accent, width=5 * S, joint="curve")
                elif tone == "bad":
                    for a, b in ((-10, -10), (-10, 10)):
                        d.line([cxm + a * S, cym + b * S, cxm - a * S, cym - b * S], fill=accent, width=5 * S)
                elif tone == "warn":
                    d.line([cxm, cym - 13 * S, cxm, cym + 4 * S], fill=accent, width=5 * S)
                    d.ellipse([cxm - 3 * S, cym + 9 * S, cxm + 3 * S, cym + 15 * S], fill=accent)
                else:
                    n = str(it.get("n", idx + 1))
                    d.text((cxm, cym + 1 * S), n, font=fn, fill=accent, anchor="mm")
                txx = mx + 2 * r0 + 26 * S
                ty = y + 28 * S
                for l in hl:
                    d.text((txx, ty), l, font=fh, fill=WHITE)
                    ty += lh(fh)
                if bl:
                    ty += 8 * S
                    for l in bl:
                        d.text((txx, ty), l, font=fb, fill=MUTED)
                        ty += lh(fb)
                idx += 1
            y += rh + GAP * S

    foot = spec.get("foot", "")
    d.text((x, H - PAD * S - lh(ff) + 10 * S), foot, font=ff, fill=MUTED)
    d.text((W * S - PAD * S, H - PAD * S - lh(ff) + 10 * S), "prcuisa.com", font=ff, fill=CYAN, anchor="ra")
    img = img.resize((W, H // S), Image.LANCZOS)
    img.save(out, "WEBP", quality=88, method=6)
    return img.size


if __name__ == "__main__":
    specs = json.load(open(sys.argv[1]))
    for slug, spec in specs.items():
        p = os.path.join(sys.argv[2], f"{slug}.webp")
        print(slug, render(spec, p))
