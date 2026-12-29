# Paints art/martha.jpg. Not part of the game. Martha wears a dark 1870s housekeeper's dress and a white apron.
# It dresses Adela's picture again (js/cast.js gives Martha the same body shape) and adds Martha's own face.
# Run: python tools/martha.py PICTURES, where PICTURES is the folder with kaveri.png and adela-harcastle.png.
import sys, os
import numpy as np
from PIL import Image, ImageFilter
here = os.path.dirname(os.path.abspath(__file__)); art = os.path.join(here, '..', 'art'); src = sys.argv[1]
blur = lambda a, r: np.asarray(Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(r)), float) / 255
mix = lambda a, b, m: a * (1 - m[..., None]) + b * m[..., None]
step = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1)
A = np.asarray(Image.open(os.path.join(art, 'adela.jpg')).convert('RGB'), float); H, WW, _ = A.shape
FW = round(WW * 2 / 3); S = H / 1536                       # the front is on the left, the back is half as big on the right
big = np.asarray(Image.open(os.path.join(src, 'adela-harcastle.png')).convert('RGB').resize((round(1024 * S), H), Image.LANCZOS), float)
X0 = min(range(0, 160), key=lambda x: np.abs(big[300:420, x + 270:x + 400] - A[300:420, 270:400]).mean()) / S
def dress(T, X, Y, back):
    """T: pixels, X and Y: where each one is in the 1024 x 1536 picture."""
    if not back:                                             # take the long sash away: mirror the skirt over it
        m = np.zeros(X.shape); ys = np.clip((Y - 560) / 440, 0, 1)
        m[(Y > 556) & (Y < 1060) & (X > 552) & (X < 648 + 52 * ys)] = 1; m = blur(m, 5) * np.clip((1120 - Y) / 130, 0, 1) ** .7 * (Y < 1120)
        m = np.maximum(m, blur(((Y > 556) & (Y < 1040) & (X > 556) & (X < 640 + 52 * ys)).astype(float), 4))
        keep = (T[..., 0] - T[..., 1] > 13) & (Y < 645) & (X < 640) | (Y < 612) & (X > 612); m *= 1 - blur(np.clip(blur(keep.astype(float), 3) * 2.2, 0, 1), 1)  # but keep the hand and cuff
        c = round((528 - X0) * S); idx = np.clip(2 * c - np.arange(T.shape[1]), 0, T.shape[1] - 1); T = mix(T, T[:, idx], m)
    soft = np.stack([np.asarray(Image.fromarray(np.uint8(T[..., i])).filter(ImageFilter.GaussianBlur(1.5 if back else 2.5)), float) for i in range(3)], -1)
    lum = T @ [.3, .59, .11]; sl = soft @ [.3, .59, .11]; warm = soft[..., 0] - soft[..., 2]
    out = np.stack([lum * .33 + 5, lum * .325 + 5, lum * .36 + 7], -1)                         # black-grey wool
    white = np.stack([lum * 1.0 + 6, lum * .985 + 5, lum * .93 + 3], -1)
    cream = step(4, 16, warm) * step(105, 140, sl) * (Y > 225) * (Y < 700)
    cream = np.maximum(cream, step(-3, 5, warm) * step(78, 105, sl) * (Y > 236) * (Y < 306) * (np.abs(X - 515) < 64))
    cream = np.maximum(cream, step(-4, 5, warm) * step(60, 95, sl) * (Y > 500) * (Y < 560) * (np.abs(X - 515) < 100)); out = mix(out, white, cream)   # collar, cuffs, band
    if not back:                                             # the apron follows the folds of the skirt
        t = np.clip((Y - 552) / 700, 0, 1); half = 88 + 150 * t ** .8; cx = 520 - 8 * t
        a = ((np.abs(X - cx) < half) & (Y > 548) & (Y < 1262 - ((X - cx) / 238) ** 2 * 34)).astype(float); a = blur(a, 1.2)
        fold = np.clip(lum / 108, .35, 1.45) ** .8; ap = np.stack([188 * fold, 184 * fold, 172 * fold], -1)
        rim = np.clip(blur(a, 5) * 2 - 1, 0, 1); ap *= (.78 + .22 * rim)[..., None]
        hem = ((Y > 1205 - ((X - cx) / 238) ** 2 * 34) & (Y < 1210 - ((X - cx) / 238) ** 2 * 34)); ap[hem] *= .8
        shade = blur(((np.abs(X - cx) < half + 12) & (Y > 560) & (Y < 1275)).astype(float), 6); out *= (1 - .35 * shade)[..., None]
        out = mix(out, ap, a * (1 - cream * (Y < 566)))
    skin = np.stack([lum * .74 + 4, lum * .55 + 3, lum * .43 + 2], -1)
    hand = ((X < 262) & (Y > 440) & (Y < 600)) | (not back) & (X > 505) & (X < 650) & (Y > 540) & (Y < 645)
    pale = ((soft[..., 0] - soft[..., 1]) > 9) if not back else ((soft[..., 0] - soft[..., 1]) > 9)
    lace = (X > 232) & (X < 262) | (X > 612) & (X < 650) & (Y < 610)
    out = mix(out, skin, blur((hand & pale & ~(lace & (soft[..., 0] - soft[..., 1] < 16))).astype(float), 1.2))
    neck = (Y < 262) & (np.abs(X - 512) < 52) & (Y > 200); head = Y < 262 - np.abs(X - 512) * .28
    hair = np.stack([lum * .42 + 3, lum * .36 + 2, lum * .34 + 2], -1); lacy = (Y > 232) & (sl > 118) & (warm > 6)
    out = mix(out, hair, blur((head & ~lacy & ~(neck & (sl > 70) & (not back))).astype(float), 1.5))
    if not back: out = mix(out, skin, blur((neck & (sl > 60) & ~((Y > 236) & (np.abs(X - 512) > (262 - Y) * 1.6))).astype(float), 3))
    return out
yy, xx = np.mgrid[0:H, 0:WW].astype(float); O = A.copy(); O[:, :FW] = dress(A[:, :FW], xx[:, :FW] / S + X0, yy[:, :FW] / S, False)
h2 = H // 2; O[:h2, FW:] = dress(A[:h2, FW:], (xx[:h2, FW:] - FW) * 2 / S + X0, yy[:h2, FW:] * 2 / S, True)
# Her own face, without the red dot.
K = np.asarray(Image.open(os.path.join(src, 'kaveri.png')).convert('RGB'), float).copy(); Yk, Xk = np.mgrid[0:1536, 0:1024].astype(float)
dot = blur((((Xk - 511) / 8) ** 2 + ((Yk - 109) / 9) ** 2 < 1).astype(float), 2); K = mix(K, (np.roll(K, 17, 1) + np.roll(K, -17, 1)) / 2, dot)
k = .87; fx, fy = 506, 168; X, Y = xx[:, :FW] / S + X0, yy[:, :FW] / S                  # nose to nose
sx, sy = (X - fx) / k + 511, (Y - fy) / k + 163
pad = Image.fromarray(np.uint8(np.clip(K, 0, 255))); T = np.asarray(pad.transform((FW, H), Image.AFFINE, (1 / S / k, 0, (X0 - fx) / k + 511, 0, 1 / S / k, -fy / k + 163), Image.BICUBIC), float)
face = blur(((((sx - 511) / 57) ** 2 + ((sy - 148) / np.where(sy < 148, 82, 84)) ** 2) < 1).astype(float), 3); O[:, :FW] = mix(O[:, :FW], T, face)
Image.fromarray(np.uint8(np.clip(O, 0, 255))).save(os.path.join(art, 'martha.jpg'), quality=88, optimize=True); print('X0', X0, os.path.getsize(os.path.join(art, 'martha.jpg')) // 1024, 'KB')
