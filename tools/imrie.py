# Paints art/imrie.jpg. Not part of the game. Dr. Imrie has the cook's body shape and face, in a doctor's clothes:
# a dark frock coat, a waistcoat, a white shirt, a black tie, trousers and shoes. Run: python tools/imrie.py
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
art = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art')
A = np.asarray(Image.open(os.path.join(art, 'anthony.jpg')).convert('RGB'), float); H, W, _ = A.shape; FW = 604; MID = 296
def smooth(a, sx, sy):
    for s, ax in ((sx, 1), (sy, 0)):
        if s <= 0: continue
        r = int(s * 3); k = np.exp(-(np.arange(-r, r + 1) / s) ** 2 / 2); k /= k.sum(); p = [(0, 0), (0, 0)]; p[ax] = (r, r)
        a = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), ax, np.pad(a, p, 'edge'))
    return a
mix = lambda a, b, m: a * (1 - m[..., None]) + b * m[..., None]
tone = lambda c, f: np.asarray(c, float) * f[..., None]
def shape(size, k, draw):                                    # a soft-edged shape, drawn 3 times too big
    im = Image.new('L', (size[1] * 3, size[0] * 3)); d = ImageDraw.Draw(im); q = lambda p: [(x * k * 3, y * k * 3) for x, y in p]; draw(d, q, k * 3)
    return np.asarray(im.resize((size[1], size[0]), Image.LANCZOS), float) / 255
def dress(T, k, back):
    h, w, _ = T.shape; Y, X = np.mgrid[0:h, 0:w] / k; poly = lambda *p: shape((h, w), k, lambda d, q, s: d.polygon(q(p), fill=255)); line = lambda t, *p: shape((h, w), k, lambda d, q, s: d.line(q(p), fill=255, width=max(1, round(t * s))))
    lum = T @ [.3, .59, .11]; rnd = np.random.default_rng(1874).normal(0, 1, (h, w)); weave = 1 + smooth(rnd, .6, 1.6) * .07
    fold = np.clip(smooth(lum, 2 * k, 34 * k) / smooth(lum, 26 * k, 34 * k), .6, 1.4) ** 1.5 * weave      # long folds only: no stains, pocket or apron strings
    out = tone([45, 41, 41], fold)                           # the coat
    out = mix(out, tone([50, 50, 57], fold), (Y > 973).astype(float))                                   # trousers
    shine = np.clip(smooth(lum, 9 * k, 9 * k) / 95, .5, 1.5); out = mix(out, tone([25, 23, 22], shine ** 1.6), np.clip((Y - 1128) / 8, 0, 1))  # shoes
    dark = lambda m, f: out * (1 - m * (1 - f))[..., None]
    if back:
        out = dark(line(2.5, (MID, 215), (MID, 973)), .5)
        for x in (262, 330): out = mix(out, tone([74, 70, 66], weave), shape((h, w), k, lambda d, q, s: d.ellipse(q([(x - 7, 520), (x + 7, 534)]), fill=255)))
        out = mix(out, tone([54, 49, 48], weave), poly((205, 178), (390, 178), (372, 214), (222, 214)))
    else:
        vest, shirt = poly((236, 190), (356, 190), (MID + 3, 480), (MID - 3, 480)), poly((246, 186), (346, 186), (MID, 338))
        side = 1 - np.abs(X - MID) / 60 * .35
        out = mix(out, tone([70, 62, 60], weave * np.clip(side, .5, 1)), vest); out = dark(line(2, (MID, 338), (MID, 480)) * vest, .5)
        for y in (362, 396, 430): out = mix(out, tone([150, 126, 78], weave), shape((h, w), k, lambda d, q, s: d.ellipse(q([(MID - 4, y - 4), (MID + 4, y + 4)]), fill=255)))
        out = mix(out, tone([206, 202, 192], weave * np.clip(side, .5, 1) * (1 - np.clip((200 - Y) / 60, 0, .35))), shirt)
        for s in (-1, 1):
            x = lambda v: MID + s * v
            out = mix(out, tone([222, 218, 208], weave), poly((x(8), 216), (x(48), 180), (x(54), 204), (x(26), 236))); out = dark(line(1.6, (x(8), 216), (x(26), 236), (x(54), 204)), .6)   # collar
            lap = poly((x(52), 184), (x(78), 176), (x(104), 262), (x(82), 272), (x(94), 292), (x(3), 484)); out = mix(out, tone([58, 53, 52], weave * (.9 + .1 * fold)), lap)               # lapels
            out = dark(line(2.4, (x(104), 262), (x(82), 272), (x(94), 292), (x(3), 484)), .42); out = dark(line(3, (x(52), 188), (x(3), 480)), .5)
            for y in (510, 572, 634): out = mix(out, tone([82, 77, 72], weave), shape((h, w), k, lambda d, q, t: d.ellipse(q([(x(26) - 6, y - 6), (x(26) + 6, y + 6)]), fill=255))); out = dark(shape((h, w), k, lambda d, q, t: d.arc(q([(x(26) - 7, y - 7), (x(26) + 7, y + 7)]), 0, 180, fill=255, width=round(1.6 * t))), .5)
        tie = np.maximum.reduce([poly((MID - 11, 214), (MID + 11, 214), (MID + 7, 236), (MID - 7, 236)), poly((MID - 7, 236), (MID + 7, 236), (MID + 14, 306), (MID, 326), (MID - 14, 306))])
        out = mix(out, tone([24, 22, 26], weave), tie); out = dark(line(1.6, (MID - 7, 236), (MID + 7, 236)), .4)
        out = dark(line(2.6, (MID, 482), (MID + 3, 973)), .42)
    out = mix(out, tone([30, 27, 27], fold), np.clip((Y - 962) / 3, 0, 1) * (Y < 973))                   # the hem
    for m, c in (((X < 97) & (Y > 600) & (Y < 760), (X < 97) & (Y > 586) & (Y <= 600)), ((X > 474) & (Y > 560) & (Y < 730), (X > 474) & (Y > 546) & (Y <= 560))):   # hands and shirt cuffs
        out = mix(out, tone([208, 204, 194], weave), c.astype(float)); out = mix(out, tone([1.22, .84, .62], np.clip(lum, 20, 190)), m.astype(float))
    red = np.clip((smooth(T[..., 0] - T[..., 1], k, k) - 42) / 12, 0, 1) * (Y > 150) * (np.abs(X - MID) > 44)
    head = smooth(((Y < 203 - np.abs(X - MID) * .25) & (np.abs(X - MID) < 47) | (Y < 170)).astype(float), 2 * k, 2 * k) * (1 - red); return mix(out, T, np.clip(head, 0, 1))
O = A.copy(); O[:, :FW] = dress(A[:, :FW], 1, False); h2 = H // 2; O[:h2, FW:] = dress(A[:h2, FW:], .5, True)
out = os.path.join(art, 'imrie.jpg'); Image.fromarray(np.uint8(np.clip(O, 0, 255))).save(out, quality=88, optimize=True); print(os.path.getsize(out) // 1024, 'KB')
