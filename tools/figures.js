// Turns a front-view picture of a person into a rounded, jointed 3D figure. Not part of the game: it writes js/figures.js and art/*.jpg.
// Everything below is in the pixels of the 1024 x 1536 pictures. The left of a picture is the person's right.
// tall: metres. neck/hem/split/knee: where the head turns, the coat ends, the legs part and bend. arm*: outlines of the arms.
// drop: parts to leave out. deep: [y, half depth in metres]. push: [x, y, rx, ry, metres] brings hands and books forward.
// back: [outline or [cx, cy, rx, ry], patch x, y, w, h] paints the back with cloth or hair from elsewhere in the picture.
const SPEC = {
  ira: { file: 'ira-sen', top: 30, foot: 1498, tall: 1.72, cx: 508, neck: 225, hem: 762, split: 508, hips: [425, 585, 700], knee: 1060, face: [505, 128, 27, 152],
    armR: [[352,278],[372,330],[366,420],[366,520],[345,600],[332,690],[330,755],[314,762],[314,945],[205,945],[225,740],[235,690],[255,600],[285,540],[300,440],[318,360],[335,300]], elbowR: [305, 530],
    armL: [[658,275],[690,330],[702,440],[716,560],[750,680],[800,680],[800,870],[690,870],[694,760],[680,700],[668,640],[645,560],[640,480],[650,380],[645,300]], elbowL: [690, 530], torch: [250, 905],
    drop: [[[766,670],[812,670],[812,727],[766,727]], [[250,240],[352,240],[347,285],[330,303],[313,368],[297,440],[281,530],[274,580],[250,580]]], deep: [[30,.115],[215,.085],[300,.125],[600,.135],[762,.15],[1000,.1],[1500,.1]],
    back: [[[[352,300],[660,300],[676,764],[326,764]], 312, 440, 36, 90], [[506,135,74,98], 468, 44, 84, 26]] },
  dev: { file: 'dev-marar', top: 28, foot: 1497, tall: 1.66, cx: 512, neck: 235, hem: 733, split: 512, hips: [430, 595, 690], knee: 1060, face: [512, 130, 29, 156],
    armR: [[330,285],[352,360],[350,470],[330,590],[302,680],[295,760],[300,960],[190,960],[195,740],[205,650],[225,540],[255,430],[275,340],[300,300]], elbowR: [245, 560],
    armL: [[672,300],[705,318],[737,440],[724,484],[728,425],[830,370],[830,580],[790,622],[690,625],[680,560],[664,500],[668,400]], bentL: true, elbowL: [735, 590], torch: [232, 930],
    drop: [[[788,370],[826,370],[826,436],[788,436]], [[190,235],[372,235],[366,280],[320,292],[290,308],[268,350],[245,440],[222,520],[213,610],[190,610]], [[303,640],[331,600],[331,748],[303,748]]], deep: [[28,.115],[225,.09],[310,.14],[600,.145],[733,.145],[1000,.115],[1500,.1]],
    back: [[[[340,320],[680,320],[696,735],[328,735]], 262, 440, 70, 110], [[512,140,72,92], 456, 44, 110, 26]] },
  tomas: { file: 'tomas-reed', top: 15, foot: 1500, tall: 1.78, cx: 510, neck: 218, hem: 824, split: 512, hips: [430, 600, 740], knee: 1080, face: [508, 120, 26, 146],
    armR: [[345,285],[366,350],[362,470],[352,570],[332,640],[324,740],[314,760],[314,940],[215,940],[232,700],[240,600],[250,520],[285,430],[305,350],[328,300]], elbowR: [290, 540],
    armL: [[670,280],[690,330],[715,480],[732,590],[762,690],[805,690],[805,830],[700,830],[692,740],[678,660],[655,560],[655,470],[662,380],[660,300]], elbowL: [700, 550], torch: [252, 905],
    drop: [[[774,630],[812,630],[812,702],[774,702]], [[250,335],[308,335],[288,425],[268,505],[250,480]]], deep: [[15,.115],[205,.085],[300,.13],[600,.135],[824,.15],[1000,.1],[1500,.1]],
    back: [[[[356,290],[668,290],[684,826],[328,826]], 306, 400, 46, 100], [[508,122,72,92], 468, 40, 84, 22]] },
  noor: { file: 'noor-haldane', top: 28, foot: 1500, tall: 1.70, cx: 508, neck: 218, hem: 740, split: 508, hips: [425, 590, 690], knee: 1060, face: [512, 126, 27, 150],
    armR: [[338,285],[360,350],[366,450],[355,560],[335,660],[312,750],[312,940],[205,940],[228,700],[245,640],[275,550],[300,450],[315,370],[328,300]], elbowR: [300, 550],
    armL: [[655,285],[674,340],[682,482],[708,486],[705,400],[800,330],[800,522],[760,577],[690,582],[640,565],[632,500],[640,400],[645,300]], bentL: true, elbowL: [690, 550], torch: [245, 905],
    drop: [[[756,325],[792,325],[792,400],[756,400]], [[245,240],[370,240],[372,262],[345,283],[326,298],[312,370],[298,450],[277,548],[262,565],[245,565]]], deep: [[28,.115],[205,.085],[300,.12],[600,.13],[740,.145],[1000,.1],[1500,.1]],
    back: [[[[345,330],[655,330],[694,742],[322,742]], 312, 430, 46, 90], [[510,140,76,104], 468, 40, 84, 24]] },
  adela: { file: 'adela-harcastle', top: 15, foot: 1516, tall: 1.68, cx: 500, neck: 235, hem: 1500, open: true, face: [506, 146, 28, 170], ghost: true, drop: [[[425,190],[463,190],[463,250],[425,250]], [[553,190],[585,190],[585,250],[560,250]]],
    armR: [[405,285],[414,400],[388,500],[345,574],[130,576],[130,470],[318,500],[328,400],[338,310],[365,282]], elbowR: [340, 520],
    deep: [[15,.12],[225,.07],[320,.115],[520,.11],[700,.24],[1500,.36]], push: [[580,590,70,45,.035]],
    back: [[[[505,556],[700,556],[700,1040],[560,1040]], 430, 720, 110, 280], [[504,158,62,92], 470, 60, 76, 26]] },
  elsie: { file: 'elsie-harcastle', tol: 11, top: 40, foot: 1502, tall: 1.18, cx: 505, neck: 292, hem: 1172, split: 498, face: [512, 186, 33, 216], ghost: true,
    deep: [[40,.095],[290,.06],[400,.09],[600,.09],[800,.16],[1172,.2],[1300,.05],[1500,.075]], push: [[510,585,85,150,.05]],
    back: [[[512,590,130,185], 470, 860, 90, 150], [[512,205,84,112], 460, 62, 100, 40]] },
  kaveri: { file: 'kaveri', drop: [[[449,1436],[536,1436],[533,1510],[447,1510]]], top: 30, foot: 1505, tall: 1.6, cx: 505, neck: 235, hem: 1440, split: 490, face: [511, 134, 28, 160], ghost: true,
    deep: [[30,.115],[230,.06],[340,.1],[600,.12],[900,.14],[1440,.13],[1500,.07]], push: [[505,770,95,95,.05],[330,560,40,140,.02],[690,560,40,140,.02]],
    back: [[[505,745,140,170], 450, 960, 90, 220], [[511,146,68,96], 470, 40, 84, 26]] },
  anthony: { file: 'anthony', top: 45, foot: 1503, tall: 1.72, cx: 495, neck: 225, hem: 1216, split: 486, face: [493, 130, 30, 154], ghost: true,
    armR: [[310,300],[336,400],[328,560],[302,574],[256,700],[256,860],[218,1000],[218,1130],[130,1130],[165,860],[165,740],[190,560],[205,480],[235,400],[275,320]], elbowR: [255, 590],
    armL: [[690,300],[740,400],[785,500],[805,640],[890,760],[872,862],[768,862],[748,730],[672,584],[668,500],[652,400],[665,320]], elbowL: [735, 590],
    deep: [[45,.115],[215,.09],[320,.15],[600,.2],[900,.19],[1216,.17],[1400,.08],[1500,.09]],
    back: [[[[330,320],[668,320],[660,600],[330,600]], 686, 350, 44, 100], [[492,150,68,90], 551, 92, 13, 34]] },
  selvam: { file: 'selvam', top: 135, foot: 1494, tall: 1.36, cx: 512, neck: 345, hem: 1200, split: 500, face: [512, 238, 28, 262], ghost: true, stick: true,
    armR: [[250,0],[440,0],[440,95],[338,95],[338,400],[385,405],[408,480],[405,550],[370,600],[338,622],[338,1505],[250,1505]], elbowR: [350, 600],
    armL: [[655,405],[712,560],[697,800],[705,900],[650,955],[628,900],[640,700],[620,590],[620,480]], elbowL: [655, 650],
    deep: [[0,.012],[135,.1],[330,.055],[450,.085],[800,.09],[1200,.09],[1350,.045],[1500,.06]],
    back: [[[512,250,72,92], 470, 156, 84, 26]] },
  crewe: { file: 'silas-crewe', top: 22, foot: 1508, tall: 1.84, cx: 480, neck: 225, hem: 1100, split: 448, hips: [395, 500, 800], knee: 1120, face: [517, 130, 27, 156],
    deep: [[22,.11],[215,.07],[320,.11],[600,.11],[800,.13],[1100,.15],[1300,.06],[1500,.08]], push: [[595,465,230,110,.13],[430,410,60,60,.05]],
    back: [[[[345,300],[640,240],[740,340],[760,600],[600,640],[345,600]], 565, 720, 50, 200], [[[430,560],[545,560],[560,1100],[345,1100]], 565, 720, 50, 200], [[515,140,66,96], 456, 48, 26, 44]] },
  guest: { file: 'the-dinner-guest', top: 32, foot: 1506, tall: 1.92, cx: 512, neck: 270, hem: 1490, open: true, face: null, dark: true,
    armR: [[410,300],[440,400],[418,560],[356,700],[356,945],[300,945],[305,760],[350,640],[385,500],[392,340]], elbowR: [385, 540],
    armL: [[620,300],[640,340],[650,500],[682,640],[722,780],[725,945],[688,945],[678,790],[618,600],[590,400]], elbowL: [650, 540],
    deep: [[32,.16],[260,.05],[340,.09],[540,.08],[800,.2],[1490,.33]], back: [] }
};
const W = 1024, H = 1536, inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const table = (t, y) => { if (y <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (y <= t[i][0]) { const k = (y - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * k; } return t[t.length - 1][1]; };
function label(m, keep) { // connected pieces of a mask; returns only those that keep(size) likes
  const seen = new Uint8Array(W * H), out = new Uint8Array(W * H), st = new Int32Array(W * H), all = []; for (let s = 0; s < W * H; s++) { if (!m[s] || seen[s]) continue; let n = 0, k = 0; st[n++] = s; seen[s] = 1; while (k < n) { const p = st[k++], x = p % W; for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < W * H && m[q] && !seen[q]) { seen[q] = 1; st[n++] = q; } } all.push(st.slice(0, n)); }
  all.sort((a, b) => b.length - a.length); all.forEach((l, i) => { if (keep(l.length, i)) for (const p of l) out[p] = 1; }); return out;
}
function blur(a, r) { const o = new Float32Array(W * H), t = new Float32Array(W * H), n = 2 * r + 1; for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x < W; x++) { s += x + r < W ? a[y * W + x + r] : 0; s -= x - r - 1 >= 0 ? a[y * W + x - r - 1] : 0; if (x >= 0) t[y * W + x] = s / n; } } for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y < H; y++) { s += y + r < H ? t[(y + r) * W + x] : 0; s -= y - r - 1 >= 0 ? t[(y - r - 1) * W + x] : 0; if (y >= 0) o[y * W + x] = s / n; } } return o; }

async function cut(id) { // the person without the grey background
  const s = SPEC[id], im = new Image(); im.src = `a/${s.file}.png`; await im.decode(); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const px = g.getImageData(0, 0, W, H), d = px.data;
  // The background is a smooth grey: fit a gentle curve through the picture's edges.
  const A = [...Array(5)].map(() => new Float64Array(6)), f = (x, y) => [1, x, y, x * x, y * y]; const B = [0, 1, 2].map(ch => { const a = [...Array(5)].map(() => new Float64Array(6)); for (let i = 0; i < 4000; i++) { const e = i % 3, x = e === 0 ? i * 7 % 60 : e === 1 ? W - 1 - i * 7 % 60 : i * 13 % W, y = e === 2 ? i % 8 : i * 11 % H, v = d[(y * W + x) * 4 + ch], q = f(x / W, y / H); for (let r = 0; r < 5; r++) { for (let k = 0; k < 5; k++) a[r][k] += q[r] * q[k]; a[r][5] += q[r] * v; } } for (let r = 0; r < 5; r++) { const p = a[r][r] || 1e-9; for (let k = r; k < 6; k++) a[r][k] /= p; for (let o = 0; o < 5; o++) if (o !== r) { const m = a[o][r]; for (let k = r; k < 6; k++) a[o][k] -= m * a[r][k]; } } return a.map(r => r[5]); }); void A;
  const near = new Uint8Array(W * H), tight = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x, q = f(x / W, y / H); let m = 0, lo = 0, hi = 0; for (let ch = 0; ch < 3; ch++) { const v = d[p * 4 + ch] - q.reduce((t, u, i) => t + u * B[ch][i], 0); m = Math.max(m, Math.abs(v)); lo = Math.min(lo, v); hi = Math.max(hi, v); } near[p] = m < (s.tol || 17) && hi - lo < (s.tol ? 7 : 13) ? 1 : 0; tight[p] = m < 9 && hi - lo < 7 ? 1 : 0; }
  // Everything reachable from the border is background, and so are flat grey pools between arms and body.
  const flood = new Uint8Array(W * H), st = new Int32Array(W * H); let n = 0; const add = p => { if (near[p] && !flood[p]) { flood[p] = 1; st[n++] = p; } }; for (let x = 0; x < W; x++) { add(x); add((H - 1) * W + x); } for (let y = 0; y < H; y++) { add(y * W); add(y * W + W - 1); } for (let k = 0; k < n; k++) { const p = st[k], x = p % W; if (x > 0) add(p - 1); if (x < W - 1) add(p + 1); if (p >= W) add(p - W); if (p < W * (H - 1)) add(p + W); }
  const pools = label(tight, l => l > 260), m = new Uint8Array(W * H); for (let p = 0; p < W * H; p++) m[p] = flood[p] || pools[p] ? 0 : 1; for (let y = Math.min(H - 1, s.foot + 1); y < H; y++) m.fill(0, y * W, y * W + W);
  const soft = blur(m, 3), firm = new Uint8Array(W * H); for (let p = 0; p < W * H; p++) firm[p] = soft[p] > .62 ? 1 : 0; for (const poly of s.drop || []) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (firm[y * W + x] && inside(poly, x, y)) firm[y * W + x] = 0;
  return { s, c, g, d, firm };
}
function parts({ s, firm }) { // split into body, arms and legs, each its own rounded piece
  const out = {}, get = n => out[n] || (out[n] = new Uint8Array(W * H)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; if (!firm[p]) continue; const n = s.armR && inside(s.armR, x, y) ? 'R' : s.armL && inside(s.armL, x, y) ? 'L' : !s.open && y >= s.hem ? (x < s.split ? 'legR' : 'legL') : 'body'; get(n)[p] = 1; }
  for (const n in out) {
    for (let k = 0; k < 3; k++) { out[n] = label(out[n], (l, i) => i === 0); const b = blur(out[n], 2), t = new Uint8Array(W * H); for (let p = 0; p < W * H; p++) t[p] = b[p] > .62 ? 1 : 0; const big = label(t, (l, i) => i === 0); for (let p = 0; p < W * H; p++) if (t[p] && !big[p]) for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) out[n][p + y * W + x] = 0; } }
  return out;
}

/* ---------- from flat to round ---------- */
// Solve for a dome over the mask (a circle's cross-section over a strip), on a quarter-size grid.
function dome(m, open) {
  const w = W / 4, h = H / 4 + 60, a = new Uint8Array(w * h); for (let y = 0; y < H / 4; y++) for (let x = 0; x < w; x++) a[y * w + x] = m[(y * 4 + 2) * W + x * 4 + 2];
  // Cut ends stay open: repeat the row at the cut beyond it, so the dome does not close there.
  if (open.low) { const y0 = Math.floor(open.low / 4) - 1; for (let y = y0 + 1; y < Math.min(h, y0 + 60); y++) a.copyWithin(y * w, y0 * w, y0 * w + w); }
  if (open.high) { const y0 = Math.ceil(open.high / 4) + 1; for (let y = y0 - 1; y > Math.max(0, y0 - 60); y--) a.copyWithin(y * w, y0 * w, y0 * w + w); }
  const u = new Float32Array(w * h), k = 1.9; for (let it = 0; it < 900; it++) for (let c = 0; c < 2; c++) for (let y = 1; y < h - 1; y++) for (let x = 1 + (y + c) % 2; x < w - 1; x += 2) { const p = y * w + x; if (a[p]) u[p] += k * ((u[p - 1] + u[p + 1] + u[p - w] + u[p + w] + 2) / 4 - u[p]); }
  return (x, y) => { const fx = Math.max(0, Math.min(w - 1.01, x / 4 - .5)), fy = Math.max(0, Math.min(h - 1.01, y / 4 - .5)), i = fx | 0, j = fy | 0, q = fx - i, v = fy - j, p = j * w + i; return 4 * Math.sqrt(Math.max(0, (u[p] * (1 - q) + u[p + 1] * q) * (1 - v) + (u[p + w] * (1 - q) + u[p + w + 1] * q) * v)); };
}
function build(id, q, ps) {
  const { s } = q, M = s.tall / (s.foot - s.top), V = [], F = [], g2 = (x, y, a, b, sx, sy) => Math.exp(-(((x - a) / sx) ** 2) - ((y - b) / sy) ** 2), mid = s.cx;
  for (const n in ps) {
    const leg = n.startsWith('leg'), arm = n === 'R' || n === 'L', low = n === 'body' ? s.hem : 0, high = leg ? s.hem : 0, D = dome(ps[n], { low, high }), field0 = blur(ps[n], 2);
    const ext = high ? 70 : 0, rowOf = y => high && y < high + 3 ? high + 3 : low && y > low - 3 ? low - 3 : y, field = (x, y) => { y = rowOf(y); const i = Math.max(0, Math.min(W - 2, Math.floor(x))), j = Math.max(0, Math.min(H - 2, Math.floor(y))), a = x - i, b = y - j, p = j * W + i; return (field0[p] * (1 - a) + field0[p + 1] * a) * (1 - b) + (field0[p + W] * (1 - a) + field0[p + W + 1] * a) * b - .62; };
    let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ps[n][y * W + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const xs = [], ys = [], fine = n === 'body' ? s.neck + 10 : -1, wide = x1 - x0 > 420 ? 14 : n === 'body' ? 10 : 9; for (let x = x0 - 4; x < x1 + 14; x += wide) xs.push(x); y0 = high ? high - ext : y0 - 4; y1 = low && !s.open ? low : y1 + 6; if (s.open && n === 'body') y1 = Math.min(y1, low); for (let y = y0; y < y1; y += y < fine ? 8 : arm ? 12 : 16) ys.push(y); ys.push(y1);
    const flat = arm ? 60 * (id === 'dev' || id === 'anthony' ? 1.2 : 1) : 0, depth = (x, y) => { const h = D(x, rowOf(y)) * M; if (arm) { const c = (s.stick && n === 'R' ? 26 : flat) * M; return h / Math.sqrt(1 + (h / c) ** 2); } const c = table(s.deep, y), k = y < s.neck - 10 ? 1.25 : 1; return h * k / Math.sqrt(1 + (h * k / c) ** 2); };
    const V0 = V.length, grid = new Map(), edge = new Map(), rim = new Set(), at = (x, y, h, side) => { let z = side * h; if (side > 0) { for (const [a, b, sx, sy, d] of s.push || []) z += d * g2(x, y, a, b, sx, sy) * Math.min(1, h / .03); if (s.face && n === 'body') { const [nx, ny, e, mouth] = s.face, k = e * M * 1.05; z += k * (.62 * g2(x, y, nx, ny + 6, e * .42, e * .62) + .22 * g2(x, y, nx, ny - e * .7, e * .3, e * .9) - .2 * g2(x, y, nx - e, ny - e * .9, e * .62, e * .4) - .2 * g2(x, y, nx + e, ny - e * .9, e * .62, e * .4) + .14 * g2(x, y, nx, mouth, e * .8, e * .4) + .2 * g2(x, y, nx, mouth + e * 1.1, e * .7, e * .5)); } } else if (n === 'body' && y < s.neck) z *= 1.12; if (leg && y > s.foot - 75) z += (side > 0 ? .07 : -.0) * Math.min(1, (y - s.foot + 75) / 45) * Math.min(1, h / .03); V.push({ n, x, y, X: (x - mid) * M, Y: (s.foot - y) * M, Z: z, side, u: x, v: rowOf(y) }); return V.length - 1; };
    const F0 = F.length; for (const side of [1, -1]) {
      const vert = (i, j) => { const k = side + ':' + i + ',' + j; if (!grid.has(k)) grid.set(k, at(xs[i], ys[j], depth(xs[i], ys[j]), side)); return grid.get(k); };
      const cross = (i, j, a, b) => { const key = `${i},${j},${a},${b}`; if (!edge.has(key)) { let p = [xs[i], ys[j]], r = [xs[a], ys[b]]; if (field(...p) < 0) [p, r] = [r, p]; for (let t = 0; t < 9; t++) { const c = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2]; if (field(...c) > 0) p = c; else r = c; } edge.set(key, p); } const k = side + 'e' + key; if (!grid.has(k)) { const v = at(...edge.get(key), 0, side); grid.set(k, v); V[v].key = key + n; rim.add(v); } return grid.get(k); };
      for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
        const c = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], on = c.map(([a, b]) => field(xs[a], ys[b]) > 0), poly = []; if (!on.some(Boolean)) continue;
        for (let e = 0; e < 4; e++) { const p = c[e], r = c[(e + 1) % 4]; if (on[e]) poly.push(vert(...p)); if (on[e] !== on[(e + 1) % 4]) { const [a, b] = p[0] < r[0] || p[1] < r[1] ? [p, r] : [r, p]; poly.push(cross(...a, ...b)); } }
        for (let e = 1; e < poly.length - 1; e++) F.push(side > 0 ? [poly[0], poly[e], poly[e + 1]] : [poly[0], poly[e + 1], poly[e]]);
      }
    }
    void V0; void F0; void rim;
  }
  // Smooth normals, joined across the rim where front meets back.
  const N = V.map(() => [0, 0, 0]); for (const [a, b, c] of F) { const p = V[a], q1 = V[b], r = V[c], ux = q1.X - p.X, uy = q1.Y - p.Y, uz = q1.Z - p.Z, vx = r.X - p.X, vy = r.Y - p.Y, vz = r.Z - p.Z, m = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const i of [a, b, c]) for (let k = 0; k < 3; k++) N[i][k] += m[k]; }
  const pair = {}; V.forEach((v, i) => { if (v.key) (pair[v.key] = pair[v.key] || []).push(i); }); for (const k in pair) { const t = [0, 0, 0]; for (const i of pair[k]) for (let c = 0; c < 3; c++) t[c] += N[i][c]; for (const i of pair[k]) N[i] = t; }
  // Joints: each corner follows one or two bones. 0 body, 1 head, 2 left arm, 3 left forearm, 4 right arm, 5 right forearm, 6/7 left leg, 8/9 right leg.
  const st = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, skin = V.map(v => { if (v.n === 'body') { const chin = s.neck + (s.face ? 0 : -10), w = 1 - st(chin - 22, chin + 32, v.y); return [0, 1, w]; } if (v.n === 'L') return [2, 3, s.bentL ? 0 : st(s.elbowL[1] - 35, s.elbowL[1] + 35, v.y)]; if (v.n === 'R') return [4, 5, s.stick ? 0 : id === 'adela' ? st(-370, -330, -v.x) : st(s.elbowR[1] - 35, s.elbowR[1] + 35, v.y)]; const b = v.n === 'legL' ? 6 : 8; return s.hips ? [b, b + 1, st(s.knee - 45, s.knee + 45, v.y)] : [0, 0, 0]; });
  return { V, F, N, skin, M };
}
/* ---------- the picture for the front, and a painted one for the back ---------- */
function atlas(id, q, ps) {
  const { s, d } = q, all = new Uint8Array(W * H); for (const n in ps) for (let p = 0; p < W * H; p++) if (ps[n][p]) all[p] = 1; let x0 = W, x1 = 0; for (let p = 0; p < W * H; p++) if (all[p]) { x0 = Math.min(x0, p % W); x1 = Math.max(x1, p % W); } x0 = Math.max(0, x0 - 6); x1 = Math.min(W, x1 + 7);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, bleed = cv(W, H), g = bleed.getContext('2d'), im = g.createImageData(W, H), firm = blur(all, 4), bg = [d[20 * W * 4 + 80], d[20 * W * 4 + 81], d[20 * W * 4 + 82]], F = s.face, hairy = p => { if (!F) return false; const x = p % W, y = p / W | 0; if (y > s.neck + 70 || ((x - F[0]) / (F[2] * 2.05)) ** 2 + ((y - F[1] - 2) / (F[2] * 2.9)) ** 2 < 1 || (y > s.neck - 25 && Math.abs(x - F[0]) < F[2] * 2.4)) return false; const v = [d[p * 4], d[p * 4 + 1], d[p * 4 + 2]], l = (v[0] + v[1] + v[2]) / 3; return l > (bg[0] + bg[1] + bg[2]) / 3 * .5 && Math.max(...v) - Math.min(...v) < 34; };
  const ok = new Uint8Array(W * H); for (let p = 0; p < W * H; p++) ok[p] = firm[p] > .985 && !hairy(p) ? 1 : 0; const okb = blur(ok, 1); for (let p = 0; p < W * H; p++) { for (let c = 0; c < 3; c++) im.data[p * 4 + c] = d[p * 4 + c]; im.data[p * 4 + 3] = okb[p] > .9 ? 255 : 0; } g.putImageData(im, 0, 0);
  // Colour runs a little past the edges, so no grey shows at the rim.
  // The filler is the nearby colour, smoothed, because the side of the figure stretches these pixels.
  const pad = c => { const o = cv(W, H), k = o.getContext('2d'); for (const r of [40, 22, 12, 6]) { const t = cv(W, H), z = t.getContext('2d'); z.filter = `blur(${r / 2}px)`; z.drawImage(c, 0, 0); z.filter = 'none'; for (let i = 0; i < 5; i++) z.drawImage(t, 0, 0); k.drawImage(t, 0, 0); } k.drawImage(c, 0, 0); return o; }, front = pad(bleed);
  const back = cv(W, H), b = back.getContext('2d', { willReadFrequently: true }); b.drawImage(front, 0, 0); for (const [shape, sx, sy, sw, sh] of s.back) {
    const t = cv(W, H), k = t.getContext('2d'), pw = Math.max(10, sw * .8), ph = Math.max(14, sh * .7); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, st = cv(Math.ceil(pw), Math.ceil(ph)), q2 = st.getContext('2d'); for (let y = -ph; y < H; y += ph * .38) for (let x = -pw; x < W; x += pw * .38) { q2.globalCompositeOperation = 'source-over'; q2.clearRect(0, 0, pw, ph); q2.drawImage(front, sx + rnd() * (sw - pw), sy + rnd() * (sh - ph), pw, ph, 0, 0, pw, ph); q2.globalCompositeOperation = 'destination-in'; q2.save(); q2.scale(pw / 2, ph / 2); const gr = q2.createRadialGradient(1, 1, .3, 1, 1, 1); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'transparent'); q2.fillStyle = gr; q2.fillRect(0, 0, 2, 2); q2.restore(); k.drawImage(st, x + rnd() * 6, y + rnd() * 6); }
    const l = cv(W, H), z = l.getContext('2d'); z.filter = 'blur(9px)'; z.beginPath(); if (Array.isArray(shape[0])) shape.forEach(([x, y]) => z.lineTo(x, y)); else z.ellipse(...shape, 0, 0, 7); z.fill(); z.filter = 'none'; z.globalCompositeOperation = 'source-in'; z.drawImage(t, 0, 0); b.drawImage(l, 0, 0);
  }
  const w = x1 - x0, hb = H / 2, out = cv(w + Math.ceil(w / 2), H), o = out.getContext('2d'); o.fillStyle = '#222'; o.fillRect(0, 0, out.width, H); o.drawImage(front, x0, 0, w, H, 0, 0, w, H); o.drawImage(back, x0, 0, w, H, w, 0, w / 2, hb); return { c: out, x0, w };
}
const b64 = a => { const u = new Uint8Array(a.buffer); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); };
async function make(id) {
  const q = await cut(id), ps = parts(q), { s } = q, m = build(id, q, ps), a = atlas(id, q, ps), n = m.V.length, R = m.M, X = x => +((x - s.cx) * R).toFixed(4), Y = y => +((s.foot - y) * R).toFixed(4);
  const pos = new Int16Array(n * 3), uv = new Uint16Array(n * 2), nor = new Int8Array(n * 3), sk = new Uint8Array(n * 3); m.V.forEach((v, i) => { [v.X, v.Y, v.Z].forEach((c, k) => { pos[i * 3 + k] = Math.round(c * 10000); }); const u = v.u - a.x0; uv[i * 2] = Math.round((v.side > 0 ? u : a.w + u / 2) / a.c.width * 65535); uv[i * 2 + 1] = Math.round((1 - (v.side > 0 ? v.v : v.v / 2) / H) * 65535); const l = Math.hypot(...m.N[i]) || 1; for (let k = 0; k < 3; k++) nor[i * 3 + k] = Math.round(m.N[i][k] / l * 127); sk[i * 3] = m.skin[i][0]; sk[i * 3 + 1] = m.skin[i][1]; sk[i * 3 + 2] = Math.round(m.skin[i][2] * 255); });
  if (n > 65535) throw new Error('too many corners'); const arm = (p, top) => { const xs = p.map(v => v[0]); void xs; return top; }; void arm;
  const sh = (poly, side) => { const t = Math.min(...poly.map(v => v[1])); return [s.elbowR || s.elbowL ? (side < 0 ? Math.min(s.cx - 130, (s.elbowR || [0])[0] + 45) : Math.max(s.cx + 130, (s.elbowL || [0])[0] - 35)) : 0, Math.max(t + 35, 0)]; };
  const J = { neck: [0, Y(s.neck)], base: Y(s.hem) }; if (s.armL) { const p = sh(s.armL, 1); J.L = [X(p[0]), Y(p[1]), X(s.elbowL[0]), Y(s.elbowL[1])]; } if (s.armR) { const p = s.stick ? [385, 440] : sh(s.armR, -1); J.R = [X(p[0]), Y(p[1]), X(s.elbowR[0]), Y(s.elbowR[1])]; } if (s.hips) J.legs = [X(s.hips[1]), X(s.hips[0]), Y(s.hips[2]), Y(s.knee)]; if (s.torch) J.torch = [X(s.torch[0]), Y(s.torch[1])]; if (s.ghost) J.ghost = 1;
  return { id, canvas: a.c, data: { tall: s.tall, joints: J, count: n, tris: m.F.length, pos: b64(pos), uv: b64(uv), nor: b64(nor), skin: b64(sk), idx: b64(new Uint16Array(m.F.flat())) } };
}
async function save(ids = Object.keys(SPEC)) { // small enough for phones: pictures at 80%
  const all = {}, log = []; for (const id of ids) { const m = await make(id); all[id] = m.data; if (!SPEC[id].dark) { const c = document.createElement('canvas'); c.width = Math.round(m.canvas.width * .8); c.height = Math.round(m.canvas.height * .8); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(m.canvas, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .86)); await fetch('out/' + id + '.jpg', { method: 'PUT', body: b }); log.push([id, m.data.count, m.data.tris, c.width + 'x' + c.height, Math.round(b.size / 1024) + 'KB'].join(' ')); } else log.push([id, m.data.count, m.data.tris].join(' ')); }
  await fetch('out/figures.js', { method: 'PUT', body: '// Made by tools/figures.js from the character pictures. Do not edit by hand.\nconst FIGURES = ' + JSON.stringify(all) + ';\n' }); return log.join('\n');
}
