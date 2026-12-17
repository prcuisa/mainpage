"""Turn an AI illustration drawn on a near-black background into a blog cover.

    python3 scripts/tools/cover.py <source image> <slug>

Writes public/assets/blog/ill-<slug>.webp (transparent, 1600x900, subject centred and scaled to
fill about 1480x820) and public/assets/blog/share/ill-<slug>.webp (opaque on #0B1112, used for
link previews and Instagram Story images). Needs Pillow, numpy and scipy (pip install scipy).

Only background that touches the picture's edge becomes transparent, so dark parts inside the
subject (a phone screen, a shadow) stay solid. Glows fade out softly.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

BG = (11, 17, 18)
src, slug = sys.argv[1:3]

im = Image.open(src).convert("RGB")
im.thumbnail((1600, 900), Image.LANCZOS)
canvas = Image.new("RGB", (1600, 900), BG)
canvas.paste(im, ((1600 - im.width) // 2, (900 - im.height) // 2))
a = np.asarray(canvas).astype(np.float32)

border = np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)])
bg = np.median(border, axis=0)
dist = np.sqrt(((a - bg) ** 2).sum(axis=2))
lo, hi = 10.0, 60.0
soft = np.clip((dist - lo) / (hi - lo), 0, 1)
labels, _ = ndimage.label(dist < hi)
edge = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
alpha = np.where(np.isin(labels, edge[edge > 0]), soft, 1.0)
alpha = ndimage.gaussian_filter(alpha, 0.6)
al = np.maximum(alpha[..., None], 1e-3)
rgb = np.clip((a - bg * (1 - al)) / al, 0, 255)
t = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), "RGBA")

# Scale the subject to fill the canvas evenly.
ys, xs = np.where(np.asarray(t)[..., 3] > 25)
sub = t.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
s = min(1480 / sub.width, 820 / sub.height)
sub = sub.resize((round(sub.width * s), round(sub.height * s)), Image.LANCZOS)
out = Image.new("RGBA", (1600, 900), (0, 0, 0, 0))
out.alpha_composite(sub, ((1600 - sub.width) // 2, (900 - sub.height) // 2))
out.save(f"public/assets/blog/ill-{slug}.webp", "WEBP", quality=88, method=6)

share = Image.new("RGBA", (1600, 900), BG + (255,))
share.alpha_composite(out)
share.convert("RGB").save(f"public/assets/blog/share/ill-{slug}.webp", "WEBP", quality=86, method=6)
print(f"ill-{slug}.webp: background {bg.round()}, transparent {float((alpha < 0.05).mean()) * 100:.0f}%")
