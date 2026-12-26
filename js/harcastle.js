// Cornelius Harcastle, the Master. He is the one everybody looks at, so he is sculpted by hand and shares only
// the skeleton (hips, knees, shoulders, elbows) with the rest of the cast.
{
  const W = .08, HH = .139, D = .1; // half the width, height and depth of his head
  const bell = (v, c, s) => Math.exp(-(((v - c) / s) ** 2));

  // s is how far round to the side (0 in front, 1 at the ear) and y runs from -1 at the chin to 1 at the crown.
  function headGeo(open) {
    const g = new THREE.SphereGeometry(1, 84, 72), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x0 = a.getX(i), y = a.getY(i), z0 = a.getZ(i), ring = Math.sqrt(Math.max(0, 1 - y * y)), sx = ring > 1e-4 ? x0 / ring : 0, cz = ring > 1e-4 ? z0 / ring : 0, s = Math.abs(sx), front = Math.max(0, cz);
      const q = y < 0 ? Math.pow(Math.max(0, 1 - Math.pow(-y, 3)), 1 / 2.4) : Math.pow(Math.max(0, 1 - Math.pow(y, 2.3)), 1 / 2.1), jaw = y < -.1 ? 1 - .29 * Math.pow((-y - .1) / .9, 1.5) : 1, back = y < -.2 && cz < 0 ? 1 - .45 * Math.min(1, (-y - .2) / .5) : 1;
      let x = sx * q * W * jaw * (1 + .05 * bell(y, .45, .3)), z = cz * q * D * back, yy = y * HH, f = 0;
      if (front > 0) {
        const at = (cs, cy, ss, sy) => bell(s, cs, ss) * bell(y, cy, sy);
        f += .0075 * at(.4, .27, .3, .075) + .004 * at(0, .3, .16, .1);                                   // brow
        f -= .0165 * at(.43, .1, .17, .115) + .004 * at(.2, .13, .06, .1);                                 // eye sockets
        f += .0075 * at(.68, -.1, .15, .1);                                                                // cheekbones
        f -= .0125 * at(.6, -.42, .2, .2) + .005 * at(.86, .2, .12, .2);                                   // hollow cheeks and temples
        const n = Math.max(0, Math.min(1, (.2 - y) / .42)), tip = y < -.22 ? Math.max(0, 1 - (-.22 - y) / .1) : 1; if (y < .24 && y > -.33) f += (.007 + .024 * Math.pow(n, .8)) * tip * bell(s, 0, .075 + .06 * n);
        f += .0035 * bell(y, .02, .05) * bell(s, 0, .07) + .008 * at(.17, -.235, .06, .05);                 // the bump on his nose, and nostrils
        f -= .0042 * bell(s, .27 + (-.25 - y) * .5, .035) * (y < -.22 && y > -.56 ? 1 : 0);                 // the lines from nose to mouth
        f += .005 * at(0, -.42, .24, .055) + .0055 * at(0, -.525, .2, .045) - .006 * bell(y, -.472, .013) * bell(s, 0, .24) - .005 * at(0, -.62, .22, .05); // thin lips
        f += .011 * at(0, -.8, .24, .13) - .003 * at(0, -.8, .035, .08) + .004 * at(.62, -.72, .2, .12);     // chin and jaw
        if (open) f -= .04 * at(0, -.5, .16, .13);
      }
      z += f * (front > .15 ? 1 : front / .15); if (open && y < -.47) { const k = Math.min(1, (-.47 - y) / .12); yy -= .052 * k * Math.min(1, front * 2 + .25); z -= .008 * k; }
      a.setXYZ(i, x, yy, z);
    }
    g.computeVertexNormals(); return g;
  }

  // The same map is used for colour and for the small relief of wrinkles.
  const px = s => 256 + Math.asin(Math.max(-1, Math.min(1, s))) / (2 * Math.PI) * 1024, py = y => Math.acos(y) / Math.PI * 1024;
  function skinTex(relief) {
    return canvasTex(1024, 1024, (g, w, h, r) => {
      const c = (a, b) => relief ? b : a; g.fillStyle = c('#7f766f', '#9a9a9a'); g.fillRect(0, 0, w, h);
      const soft = (s, y, rx, ry, col) => { g.save(); g.translate(px(s), py(y)); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
      if (!relief) {
        for (let i = 0; i < 340; i++) { g.fillStyle = ['rgba(112,84,86,.07)', 'rgba(170,164,150,.07)', 'rgba(70,72,84,.07)'][i % 3]; g.beginPath(); g.ellipse(r() * w, r() * h, 8 + r() * 36, 6 + r() * 24, r() * 3, 0, 7); g.fill(); }
        soft(0, .5, 150, 100, 'rgba(190,182,168,.28)'); soft(0, -.12, 26, 90, 'rgba(182,166,154,.4)'); soft(0, -.8, 60, 46, 'rgba(176,164,152,.3)');
        for (const m of [-1, 1]) { soft(m * .43, .1, 66, 52, 'rgba(38,24,32,.92)'); soft(m * .4, -.02, 50, 26, 'rgba(84,52,62,.55)'); soft(m * .6, -.42, 58, 96, 'rgba(42,34,42,.6)'); soft(m * .68, -.1, 46, 30, 'rgba(178,164,152,.35)'); soft(m * .15, -.29, 13, 9, 'rgba(14,8,10,.95)'); soft(m * .9, .25, 40, 80, 'rgba(60,54,62,.4)'); }
        soft(0, -.47, 62, 26, 'rgba(92,60,60,.62)'); soft(0, -.62, 60, 20, 'rgba(50,40,46,.45)');
        for (let i = 0; i < 2600; i++) { const s = (r() - .5) * 1.7, y = -.35 - r() * .6; g.fillStyle = `rgba(${r() < .5 ? '52,48,52' : '176,172,166'},${.1 + r() * .22})`; g.fillRect(px(s), py(y), 1.4, 2 + r() * 2); }
      }
      const line = (pts, wide, k) => { const go = (dx, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach(([s, y], i) => { const X = px(s) + dx, Y = py(y) + dx; if (!i) g.moveTo(X, Y); else { const [ps, pq] = pts[i - 1]; g.quadraticCurveTo(px(ps) + dx, py(pq) + dx, (px(ps) + px(s)) / 2 + dx, (py(pq) + py(y)) / 2 + dx); if (i === pts.length - 1) g.lineTo(X, Y); } }); g.stroke(); }; g.lineCap = 'round'; for (const [m, a] of [[4.4, .1], [2.8, .14], [1.6, .2], [.7, .3]]) go(0, c(`rgba(44,30,36,${k * a})`, `rgba(10,10,10,${k * a * 1.1})`), wide * m); go(wide * 1.5, c(`rgba(190,178,164,${k * .1})`, `rgba(230,230,230,${k * .16})`), wide * 1.6); };
      for (let i = 0; i < 5; i++) { const y = .42 + i * .085, j = () => (r() - .5) * .025; line([[-.62 + i * .05, y - .03 + j()], [-.35, y + .02 + j()], [-.1, y - .012 + j()], [.12, y - .01 + j()], [.36, y + .022 + j()], [.62 - i * .05, y - .03 + j()]], 2.6 + r(), .5); }
      for (const m of [-1, 1]) {
        line([[m * .07, .36], [m * .085, .28], [m * .06, .19]], 3.6, .75); line([[m * .16, .33], [m * .15, .25]], 2.4, .45);
        line([[m * .2, -.23], [m * .3, -.33], [m * .37, -.46], [m * .36, -.6]], 4.6, .75); line([[m * .3, -.52], [m * .32, -.62], [m * .28, -.7]], 3, .4);
        for (let i = 0; i < 4; i++) line([[m * .62, .13 - i * .035], [m * .74, .17 - i * .075], [m * .84, .18 - i * .1]], 2, .42); for (let i = 0; i < 3; i++) line([[m * .24, -.02 - i * .035], [m * .42, -.055 - i * .045], [m * .6, -.015 - i * .04]], 2.4 - i * .4, .5);
        if (!relief) for (let i = 0; i < 9; i++) { let s = m * (.55 + r() * .35), y = .75 - r() * .5; g.strokeStyle = `rgba(74,62,92,${.12 + r() * .16})`; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(px(s), py(y)); for (let n = 0; n < 6; n++) { s += (r() - .5) * .09; y -= .03 + r() * .04; g.lineTo(px(s), py(y)); } g.stroke(); }
      }
      line([[-.3, -.5], [-.2, -.474], [-.06, -.468], [0, -.476], [.06, -.468], [.2, -.474], [.3, -.5]], 4.4, .95);
      if (relief) for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * .16})`; g.fillRect(r() * 512, r() * h, 1.5, 1.5); }
    }, 23);
  }
  // Scrollwork woven into the cloth: only just lighter than the cloth itself.
  const brocade = (base, thread, seed) => { const t = canvasTex(256, 256, (g, w, h, r) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 256; i += 2) { g.fillStyle = `rgba(0,0,0,${.06 + r() * .14})`; g.fillRect(i, 0, 1, h); g.fillStyle = `rgba(255,255,255,${r() * .035})`; g.fillRect(0, i, w, 1); }
    g.strokeStyle = thread; g.fillStyle = thread; g.lineCap = 'round';
    for (const [cx, cy, m] of [[64, 64, 1], [192, 64, -1], [64, 192, -1], [192, 192, 1]]) { g.save(); g.translate(cx, cy); g.scale(m, 1); for (const v of [1, -1]) { g.save(); g.rotate(v < 0 ? Math.PI : 0); g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(30, -8, 54, -30, 34, -48); g.bezierCurveTo(20, -58, 6, -44, 18, -34); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(6, -2); g.bezierCurveTo(-14, -20, -38, -18, -40, -40); g.stroke(); for (const [a, b, q] of [[40, -20, .6], [-26, -26, -.8], [8, -54, 1.4], [-46, -46, .2]]) { g.beginPath(); g.ellipse(a, b, 9, 4, q, 0, 7); g.fill(); } g.restore(); } g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.restore(); }
  }, seed); return t; };
  const herring = () => canvasTex(128, 128, (g, w, h, r) => { g.fillStyle = '#24242a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 8; k++) for (let y = -16; y < 140; y += 4) { g.strokeStyle = `rgba(${r() < .5 ? '112,110,120' : '6,6,9'},.2)`; g.lineWidth = 1.3; g.beginPath(); g.moveTo(k * 16, y + (k % 2) * 8); g.lineTo(k * 16 + 16, y + (k % 2 ? 0 : 8)); g.stroke(); } }, 9);
  const strands = () => canvasTex(256, 256, (g, w, h, r) => { g.fillStyle = 'rgba(170,170,166,.06)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { const v = 95 + r() * 160 | 0, x = 8 + r() * 240, end = h * (.62 + r() * .38), d = (r() - .5) * 26; g.strokeStyle = `rgb(${v},${v},${v - 5})`; for (const [a, b, k] of [[0, .7, 1], [.6, .88, .7], [.82, 1, .4]]) { const at = t => [x + d * t * t + (128 - x) * .35 * t * t * t, end * t]; g.lineWidth = (2 + r() * 3) * k; g.beginPath(); g.moveTo(...at(a)); g.quadraticCurveTo(...at((a + b) / 2), ...at(b)); g.stroke(); } } }, 3);

  // A garment: a tube open at the front. rows are [height, half width, half depth, half the opening in radians].
  function garment(rows, { fold = 0, hem = null, uv = 8, closed = false } = {}) {
    const n = 64, steps = [], pos = [], uvs = [], idx = []; for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < 5; k++) { const e = k / 5, q = e * e * (3 - 2 * e); steps.push(rows[i].map((v, j) => v + (rows[i + 1][j] - v) * (j ? q : e))); } steps.push(rows[rows.length - 1]);
    const top = rows[0][0], low = rows[rows.length - 1][0]; steps.forEach(([y, rx, rz, gapA], j) => { for (let i = 0; i <= n; i++) { const a = closed ? -gapA + 2 * gapA * i / n : gapA + (Math.PI * 2 - 2 * gapA) * i / n, down = Math.max(0, Math.min(1, (.98 - y) / .5)), k = 1 + Math.sin(a * 8 + 1) * fold * down, yy = hem ? y - hem(a) * (top - y) / (top - low) : y; pos.push(Math.sin(a) * rx * k, yy, Math.cos(a) * rz * k); uvs.push(a * uv * .2, yy * uv); if (i < n && j < steps.length - 1) { const p = j * (n + 1) + i; idx.push(p, p + n + 1, p + 1, p + 1, p + n + 1, p + n + 2); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  // A flat piece of cloth laid on the curve of his chest.
  function patch(pts, m, rx, rz, lift) { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * m, y))), g = new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelThickness: .002, bevelSize: .002, bevelSegments: 1 }), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) + rz * Math.sqrt(Math.max(.05, 1 - (a.getX(i) / rx) ** 2)) + lift); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, a.getX(i) * 7, a.getY(i) * 7); g.computeVertexNormals(); return g; }

  CAST.master = () => {
    const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), mats = []; root.add(body); body.add(head); head.position.set(0, 1.575, .012);
    const M = (c, x = {}) => { const m = new THREE.MeshStandardMaterial({ color: c ? lin(c) : new THREE.Color(1, 1, 1), roughness: .85, side: THREE.DoubleSide, ...x }); mats.push(m); return m; };
    const cloth = (t, k, rough = .82) => M(null, { map: t, bumpMap: t, bumpScale: k, roughness: rough });
    const coat = cloth(brocade('#24262c', 'rgba(104,98,92,.3)', 4), .0012), vest = cloth(brocade('#380e14', 'rgba(150,58,64,.34)', 6), .001, .62), trouser = cloth(herring(), .0008, .9), silk = M('#141418', { roughness: .62 }), linen = M('#d3cfc6', { roughness: .7 }), skin = M('#756b65', { roughness: .6 }), nail = M('#5d524c', { roughness: .4 }), leather = M('#0d0c0d', { roughness: .24 }), lacquer = M('#070708', { roughness: .16 }), silver = M('#8f8a80', { metalness: .55, roughness: .3 }), dull = M('#5d574d', { metalness: .4, roughness: .4 });
    const put = (g, m, x = 0, y = 0, z = 0, p = body, rx = 0, rz = 0, ry = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = true; p.add(q); return q; }, ball = (r, a = 1, b = 1, c = 1, n = 16) => new THREE.SphereGeometry(r, n, n * .7 | 0).scale(a, b, c), tube = (pts, r, seg = 10, sides = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(...v))), seg, r, sides), q = rng(19);

    /* clothes */
    put(garment([[1.475, .066, .062, .9], [1.445, .15, .09, .75], [1.4, .186, .112, .62], [1.3, .19, .132, .5], [1.16, .166, .126, .42], [1.04, .152, .12, .4], [.96, .17, .132, .46], [.8, .2, .155, .62], [.6, .235, .185, .78], [.42, .262, .21, .92]], { fold: .035, hem: a => { const f = Math.min(Math.abs(a), Math.PI * 2 - Math.abs(a)); return .075 * bell(f, .92, .4); } }), coat);
    put(garment([[1.455, .06, .058, .5], [1.4, .13, .094, .8], [1.3, .165, .122, .95], [1.16, .152, .119, .95], [1.04, .143, .114, .95], [.955, .15, .118, .95]], { closed: true, uv: 10, hem: a => .06 * bell(Math.abs(a), .34, .2) }), vest); put(garment([[1.0, .125, .1, 3.14], [.9, .145, .112, 3.14], [.84, .14, .11, 3.14]], { closed: true }), trouser);
    for (const m of [-1, 1]) {
      put(patch([[.03, 1.475], [.082, 1.462], [.128, 1.405], [.093, 1.392], [.138, 1.372], [.118, 1.28], [.062, 1.1], [.05, 1.12], [.074, 1.3], [.06, 1.4]], m, .19, .132, .008), coat); put(patch([[.024, 1.43], [.06, 1.385], [.068, 1.33], [.022, 1.235], [.012, 1.25], [.038, 1.33]], m, .165, .122, .007), vest);
      put(ball(.06, 1, .86, 1), coat, m * .168, 1.385, -.004); put(patch([[.112, .985], [.158, .975], [.158, .945], [.11, .955]], m, .18, .134, .004), coat); for (let i = 0; i < 4; i++) { const y = 1.12 - i * .065, a = .47, X = m * Math.sin(a) * .166, Z = Math.cos(a) * .131; put(ball(.0095, 1, 1, .5, 10), dull, X, y, Z, body, 0, 0, m * a); }
      put(patch([[.012, 1.528], [.05, 1.545], [.036, 1.498], [.026, 1.504]], m, .09, .07, 0), linen); put(patch([[-.012, 1.462], [.036, 1.455], [.034, 1.36], [-.006, 1.315]], m, .16, .118, m > 0 ? .012 : .009), silk);
    }
    for (let i = 0; i < 5; i++) put(ball(.0075, 1, 1, .55, 10), dull, 0, 1.225 - i * .052, .125 - i * .0012); for (let i = 0; i <= 26; i++) { const k = i / 26, x = -.052 + k * .104; put(new THREE.TorusGeometry(.0036, .0012, 4, 8), silver, x, 1.075 - Math.sin(k * Math.PI) * .036, .117 * Math.sqrt(1 - (x / .15) ** 2) + .007, body, i % 2 ? 1.2 : 0, k * 2 - 1); }
    put(new THREE.CylinderGeometry(.05, .058, .06, 24, 1, true), linen, 0, 1.51, .004); put(new THREE.CylinderGeometry(.0535, .063, .044, 24, 1, true), silk, 0, 1.495, .006); put(ball(.021, 1.15, .85, .8), silk, 0, 1.468, .078); for (const m of [-1, 1]) put(ball(.017, 1.3, .7, .7), silk, m * .021, 1.472, .072, body, 0, m * .4); put(new THREE.CylinderGeometry(.042, .05, .13, 20), skin, 0, 1.535, 0); for (const m of [-1, 1]) put(tube([[m * .034, 1.6, .02], [m * .025, 1.55, .036], [m * .012, 1.5, .044]], .0055), skin);

    /* legs */
    const legs = []; for (const m of [1, -1]) {
      const hip = new THREE.Group(), knee = new THREE.Group(); hip.position.set(m * .082, .96, 0); knee.position.y = -.46; body.add(hip); hip.add(knee); hip.knee = knee; legs.push(hip);
      const leg = (rows, p) => put(new THREE.LatheGeometry(rows.map(v => new THREE.Vector2(...v)), 20), trouser, 0, 0, 0, p); const scale = o => { const u = o.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 7, u.getY(i) * 9); }; scale(leg([[.056, -.49], [.06, -.44], [.068, -.28], [.078, -.1], [.08, 0], [.06, .05]], hip)); scale(leg([[.05, -.425], [.058, -.42], [.055, -.395], [.061, -.375], [.054, -.35], [.058, -.33], [.054, -.28], [.057, -.12], [.06, 0], [.045, .03]], knee));
      put(new THREE.CylinderGeometry(.038, .042, .09, 14), leather, 0, -.42, 0, knee); put(ball(.045, .92, .72, 1.05), leather, 0, -.452, -.004, knee); put(ball(.043, .95, .6, 1.95), leather, 0, -.462, .072, knee); put(ball(.03, .95, .55, 1.5), leather, 0, -.47, .135, knee); put(new THREE.CylinderGeometry(.037, .037, .011, 20).scale(1, 1, 2.9), lacquer, 0, -.489, .068, knee); put(bx(.066, .024, .055), lacquer, 0, -.484, -.03, knee); for (let i = 0; i < 2; i++) put(new THREE.TorusGeometry(.034, .0022, 5, 14, Math.PI), leather, 0, -.45, .062 + i * .018, knee, -.3);
    }

    /* arms and hands: s is 1 for his left. curl 0 hangs open, 1 is closed on the cane. */
    const hand = (p, s, curl) => { put(ball(.032, .92, 1.25, .58), skin, 0, -.318, .003, p); put(new THREE.CylinderGeometry(.021, .024, .06, 12), skin, 0, -.29, 0, p); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0145, l = [.9, 1.05, 1, .8][i], z = .003, b = curl, o = b ? -1 : 1, a = [[x, -.342, z], [x * 1.05, -.342 - .032 * l * (1 - b * .55), z + o * (.012 + b * .014)], [x * 1.05, -.342 - .062 * l * (1 - b * .72), z + o * (.016 + b * .034)], [x, -.342 - .088 * l * (1 - b * .92), z + o * (.01 + b * .046)]]; put(tube(a, .0066, 10, 7), skin, 0, 0, 0, p); put(ball(.0066), skin, ...a[3], p); put(ball(.0086), skin, ...a[0], p); put(ball(.0076), skin, ...a[1], p); put(ball(.0052, .8, 1.5, .5), nail, a[3][0], a[3][1], a[3][2] + (b ? .004 : .005), p); put(tube([[x * .5, -.285, o * -.013], [x * .9, -.315, -.016 * o], [x, -.342, -.004 * o]], .0024, 6, 5), skin, 0, 0, 0, p); } const t = [[-s * .024, -.302, .006], [-s * .04, -.328, .018 - curl * .036], [-s * (.044 - curl * .02), -.36 + curl * .012, .026 - curl * .07]]; put(tube(t, .0085, 8, 7), skin, 0, 0, 0, p); put(ball(.0085), skin, ...t[2], p); };
    const arm = s => {
      const g = new THREE.Group(), f = new THREE.Group(); g.position.set(s * .19, 1.38, 0); f.position.y = -.3; body.add(g); g.add(f); g.fore = f; const sleeve = (rows, p) => { const o = put(new THREE.LatheGeometry(rows.map(v => new THREE.Vector2(...v)), 20), coat, 0, 0, 0, p), u = o.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 3); };
      sleeve([[.042, -.32], [.047, -.29], [.045, -.262], [.05, -.24], [.048, -.2], [.053, -.12], [.06, -.04], [.057, .01], [.036, .045], [.001, .056]], g); sleeve([[.044, -.262], [.045, -.21], [.042, -.205], [.0405, -.15], [.044, -.13], [.042, -.105], [.047, -.08], [.044, -.055], [.049, -.03], [.046, .01], [.02, .035]], f);
      put(new THREE.CylinderGeometry(.0345, .0365, .05, 18, 1, true), linen, 0, -.272, 0, f); for (let i = 0; i < 2; i++) put(ball(.006, 1, 1, .6, 8), dull, s * .043, -.225 - i * .024, -.008, f); hand(f, s, s < 0 ? 1 : 0); return g;
    }, L = arm(1), R = arm(-1);

    /* head */
    const shutGeo = headGeo(false), openGeo = headGeo(true), face = put(shutGeo, M(null, { map: skinTex(false), bumpMap: skinTex(true), bumpScale: .0016, roughness: .62 }), 0, .09, .012, head);
    const on = (s, y) => { const v = new THREE.Vector3(), a = shutGeo.attributes.position; let b = 9; const n = shutGeo.attributes.uv; for (let i = 0; i < a.count; i++) { const d = Math.hypot((n.getX(i) * 1024 - px(s)) / 1024, (1 - n.getY(i)) - py(y) / 1024); if (d < b) { b = d; v.fromBufferAttribute(a, i); } } v.y += .09; v.z += .012; return v; };
    const white = M('#bfc3c4', { roughness: .1, emissive: lin('#59626a'), emissiveIntensity: .12 }), eyes = new THREE.Group(), brows = [], lid = M('#6a5a58', { roughness: .6 }), grey = M(null, { map: strands(), alphaTest: .5, roughness: .6 }), dark = M('#6d6a68', { map: grey.map, alphaTest: .5, roughness: .65 }), pale = M('#cfccc6', { map: grey.map, alphaTest: .5, roughness: .55 }); grey.color.copy(lin('#a9a6a2')); head.add(eyes);
    for (const m of [-1, 1]) {
      const e = on(m * .43, .1); e.z -= .0075; put(ball(.0138, 1.05, .95, 1, 20), white, e.x, e.y, e.z, head); put(ball(.0142, 1.05, .95, 1, 20), new THREE.MeshBasicMaterial({ color: 0xd9f1f8, toneMapped: false }), e.x, e.y, e.z, eyes);
      put(new THREE.SphereGeometry(.0158, 20, 10, 0, 7, 0, 1.1).scale(1.12, 1, 1), lid, e.x, e.y + .0005, e.z, head, .2, m * -.2); put(new THREE.SphereGeometry(.0156, 20, 10, 0, 7, 0, 1).scale(1.12, 1, 1), lid, e.x, e.y, e.z, head, Math.PI - .42, 0);
      for (let i = 0; i < 22; i++) { const k = i / 21, b = on(m * (.13 + k * .52), .225 + Math.sin(k * 2.6) * .075 - (1 - k) * .03 + (q() - .5) * .014); brows.push([[[b.x, b.y - .003, b.z - .0005], [b.x + m * .007, b.y + .003, b.z + .0035], [b.x + m * .016, b.y + .003 - k * .006, b.z + .001]], .0032, i]); }
      put(ball(.02, .42, 1.3, .85), skin, m * .079, .092, -.004, head, 0, m * -.1, m * .3); put(new THREE.TorusGeometry(.017, .0035, 6, 16), skin, m * .084, .094, -.006, head, 0, 0, Math.PI / 2 + m * .35);
    }
    // Hair: a cap, then locks combed straight back on top and standing out in waves at the sides.
    put(new THREE.SphereGeometry(1, 40, 24, 0, 7, 0, 1.75).scale(.084, .135, .104), grey, 0, .1, -.012, head, -.5); // One lock is a bent ribbon that lies flat against the head and waves in step with its neighbours.
    const comb = (pts, wide, i, wave = .005, S = 11) => { const c = new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(...v))), pos = [], uv = [], idx = [], ph = pts[0][1] * 30, side = Math.sign(pts[pts.length - 1][0]) || 1, out = new THREE.Vector3(), across = new THREE.Vector3(), P = 3; for (let j = 0; j <= S; j++) { const k = j / S, p = c.getPoint(k), t = c.getTangent(k), f = Math.sin(k * 10 + ph) * wave * k; p.x += side * f; p.y += f * .5; out.set(p.x, (p.y - .1) * .8, p.z + .02).normalize(); across.crossVectors(t, out).normalize(); const w = wide * (.75 + .45 * Math.sin(k * Math.PI)); for (let n = 0; n <= P; n++) { const e = n / P * 2 - 1, b = (1 - e * e) * w * .45; pos.push(p.x + across.x * e * w + out.x * b, p.y + across.y * e * w + out.y * b, p.z + across.z * e * w + out.z * b); uv.push(n / P, 1 - k); if (n < P && j < S) { const q0 = j * (P + 1) + n; idx.push(q0, q0 + 1, q0 + P + 1, q0 + 1, q0 + P + 2, q0 + P + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); put(g, [grey, pale, grey, dark, grey][i % 5], 0, 0, 0, head); };
    for (let i = 0; i < 110; i++) { const a = (q() - .5) * 2, v = q(), j = () => (q() - .5) * .009, x = a * .066, y = .212 - a * a * .04, z = .066 - a * a * .034 - v * .03, up = v * .01; comb([[x, y - .004, z], [x * 1.1 + j(), y + .022 + up + j(), z - .03], [x * 1.3 + j(), .243 + up - a * a * .036 + j(), -.02], [x * 1.5 + j(), .205 + up - a * a * .03 + j(), -.092], [x * 1.62 + j(), .12 + j(), -.13], [x * 1.75 + j() * 2, .03 + j() * 3, -.124 + j()]], .011 + q() * .006, i); }
    for (const m of [-1, 1]) for (let i = 0; i < 105; i++) { const k = q(), v = q(), j = () => (q() - .5) * .012, y = .19 - k * .115, out = .094 + v * .044 * (1 - k * .3), z = .032 - k * .02 - v * .035; comb([[m * .07, y, z], [m * (.084 + v * .016), y + .012 + j(), z - .018], [m * out + m * j(), y - .01 + j(), z - .038 + j()], [m * (out + .012) + m * j(), y - .045 + j(), z - .05 + j()], [m * (out + .004), y - .08 + j(), z - .054], [m * (out - .012 + q() * .016), y - .104 + j() * 2, z - .046 + j()]], .012 + q() * .007, i, .007); }
    for (let i = 0; i < 70; i++) { const a = (q() - .5) * 2, j = () => (q() - .5) * .016; comb([[a * .08, .16, -.092 + a * a * .05], [a * .102 + j(), .1, -.126 + a * a * .06], [a * .108 + j(), .04 + j(), -.122 + a * a * .06], [a * .116 + j(), -.015 + j(), -.104 + a * a * .05 + j()]], .013 + q() * .007, i, .007); }
    for (const [p, w] of brows) comb(p, w, 3, 0, 4); for (const m of [-1, 1]) for (let i = 0; i < 26; i++) { const k = i / 25, b = on(m * (.98 - q() * .1), .2 - k * .34); comb([[b.x, b.y, b.z], [b.x + m * .004, b.y - .012, b.z + .003], [b.x + m * .003, b.y - .027, b.z + .001]], .0065 - k * .002, i, 0, 5); }

    const maw = new THREE.Group(), tooth = M('#8a7f66', { roughness: .45 }), lip = on(0, -.47); head.add(maw); maw.visible = false; put(ball(.021, 1.05, 1.7, .5, 20), new THREE.MeshBasicMaterial({ color: 0x030000 }), 0, lip.y - .026, lip.z - .017, maw); for (let i = 0; i < 8; i++) for (const m of [-1, 1]) { const k = (i - 3.5) / 3.5, l = .009 + q() * .005; put(ball(.0024, 1, l / .0048, .8, 8), tooth, k * .016, lip.y - .026 + m * (.028 - k * k * .012) - m * l * .4, lip.z - .009 - k * k * .006, maw); }
    const cane = new THREE.Group(); body.add(cane); cane.position.set(-.279, 0, .51); cane.scale.y = .965; put(new THREE.CylinderGeometry(.0115, .0088, .9, 14), lacquer, 0, .47, 0, cane); put(new THREE.CylinderGeometry(.0105, .011, .05, 14), silver, 0, .028, 0, cane); for (const [y, r, l] of [[.905, .0155, .012], [.922, .0125, .026], [.94, .0175, .01]]) put(new THREE.CylinderGeometry(r, r, l, 18), silver, 0, y, 0, cane); put(ball(.0275, 1, 1.35, 1, 22), silver, 0, .974, 0, cane); for (let i = 0; i < 4; i++) put(new THREE.TorusGeometry(.0274, .0011, 4, 26).scale(1, 1.35, 1), dull, 0, .974, 0, cane, 0, 0, i * Math.PI / 4);
    root.scale.setScalar(1.96 / 1.76); for (const g of [body, L, R, L.fore, R.fore, head, eyes, maw, cane, ...legs, ...legs.map(h => h.knee)]) fuse(g, [face]);
    return { root, body, head, face, L, R, mats, legs, eyes, cane, maw, shutGeo, openGeo, walk: 0, stride: 0, squat: 0 };
  };
}
