// The salted guest: someone who came to dinner in 1874 and was kept in salt. Only the sudden scares use this one.
// The dark guest who stands in doorways is the same kind of thing, before you see the face.
{
  const bell = (v, c, s) => Math.exp(-(((v - c) / s) ** 2)), clamp = v => Math.max(0, Math.min(1, v)), MY = -.42, MS = .36, MH = .33;
  // sx runs round the head (0 in front, 1 at the ear), y from -1 at the chin to 1 at the crown.
  function at(sx, cz, y) {
    const s = Math.abs(sx), ring = Math.sqrt(Math.max(0, 1 - y * y)), jaw = y < 0 ? 1 - .34 * Math.pow(-y, 1.3) : 1 + .1 * bell(y, .55, .3), r = Math.pow(ring, .86); let z = cz * r * .102, f = 0;
    if (cz > 0) {
      f += .011 * bell(s, .42, .26) * bell(y, .4, .08) - .036 * bell(s, .42, .2) * bell(y, .17, .15);                       // heavy brow, deep pits
      f += .012 * bell(s, .7, .14) * bell(y, -.06, .09) - .02 * bell(s, .72, .16) * bell(y, -.42, .24);                    // cheekbones, sunken cheeks
      f += .007 * bell(s, 0, .1) * bell(y, .1, .16) - .012 * bell(s, .07, .045) * bell(y, -.05, .05);                       // almost no nose
      const m = (s / MS) ** 2 + ((y - MY) / MH) ** 2; f += .006 * bell(m, 1.15, .3) - .062 * clamp(1.05 - m) ** .6;         // the mouth
      f += .009 * bell(s, 0, .3) * bell(y, -.9, .1); f *= Math.min(1, cz * 4);
    }
    return [sx * r * .078 * jaw + (y < 0 ? .007 * y * y : 0), y * .15 - (y < MY ? .062 * clamp((MY - y) / .3) : 0) + sx * .006 * bell(y, -.6, .4), z + f];
  }
  const front = (s, y) => at(s, Math.sqrt(1 - s * s), y);
  function headGeo() { const g = new THREE.SphereGeometry(1, 96, 80), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = Math.sqrt(Math.max(0, 1 - y * y)) || 1; a.setXYZ(i, ...at(a.getX(i) / k, a.getZ(i) / k, y)); } g.computeVertexNormals(); return g; }
  const px = s => 256 + Math.asin(s) / (2 * Math.PI) * 1024, py = y => Math.acos(y) / Math.PI * 1024;
  const crust = relief => canvasTex(1024, 1024, (g, w, h, r) => {
    const c = (a, b) => relief ? b : a; g.fillStyle = c('#b9b5aa', '#8a8a8a'); g.fillRect(0, 0, w, h);
    const soft = (s, y, rx, ry, col, end = 0) => { g.save(); g.translate(px(s), py(y)); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col); if (end) q.addColorStop(end, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    for (let i = 0; i < 260; i++) { g.fillStyle = c(['rgba(96,92,92,.16)', 'rgba(224,222,212,.2)', 'rgba(110,84,72,.13)'][i % 3], ['rgba(40,40,40,.16)', 'rgba(230,230,230,.16)'][i % 2]); g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 34, 5 + r() * 20, r() * 3, 0, 7); g.fill(); }
    // Dry cracks, with something dark under the salt.
    for (let i = 0; i < 120; i++) { let x = r() * 512, y = 120 + r() * 800, a = r() * 7, n = 5 + r() * 9; const pts = [[x, y]]; while (n-- > 0) { a += (r() - .5) * 1.5; x += Math.cos(a) * (8 + r() * 18); y += Math.sin(a) * (8 + r() * 18); pts.push([x, y]); } for (const [lw, col] of relief ? [[4, 'rgba(0,0,0,.4)'], [1.8, 'rgba(0,0,0,.8)']] : [[6, 'rgba(74,30,24,.18)'], [1.8, 'rgba(34,12,10,.85)']]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } }
    if (!relief) {
      for (const m of [-1, 1]) { soft(m * .42, .17, 92, 82, 'rgba(30,14,14,.9)'); soft(m * .42, .17, 58, 50, 'rgba(1,1,1,1)', .72); soft(m * .07, -.05, 12, 16, 'rgba(6,3,3,1)', .5); soft(m * .7, -.42, 60, 90, 'rgba(66,54,56,.6)'); for (let i = 0; i < 6; i++) { let x = px(m * (.3 + i * .05)), y = py(.06); g.strokeStyle = `rgba(16,6,6,${.4 + r() * .4})`; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - .5) * 8; y += 10 + r() * 24; g.lineTo(x, y); } g.stroke(); } }
      soft(0, MY, px(MS) - 256 + 34, (py(MY - MH) - py(MY + MH)) / 2 + 34, 'rgba(70,16,16,.95)', .66); soft(0, MY, px(MS) - 254, (py(MY - MH) - py(MY + MH)) / 2 + 4, 'rgba(2,0,0,1)', .84);
    }
    for (let i = 0; i < 9000; i++) { const x = r() * w, y = r() * h, inPit = !relief && (((x - 256) / 74) ** 2 + ((y - py(MY)) / 130) ** 2 < 1 || Math.hypot(Math.abs(x - 256) - 70, y - py(.17)) < 60); if (!inPit) { g.fillStyle = r() < .6 ? `rgba(250,250,245,${.15 + r() * .5})` : `rgba(60,56,56,${r() * .3})`; g.fillRect(x, y, 1 + r() * 2.4, 1 + r() * 2.4); } }
  }, 31);

  CAST.salted = () => {
    const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), r = rng(47), V = p => new THREE.Vector3(...p); root.add(body); body.add(head); head.position.set(0, 1.62, .05); head.scale.setScalar(1.06);
    const M = (color, x = {}) => new THREE.MeshStandardMaterial({ color: color ? lin(color) : new THREE.Color(1, 1, 1), roughness: .9, ...x }), skin = M(null, { map: crust(false), bumpMap: crust(true), bumpScale: .0035 }), flesh = M('#8d877b', { roughness: .95, map: crust(false), bumpMap: crust(true), bumpScale: .002 }), tooth = M('#b7a886', { roughness: .45 }), salt = M('#e6e6e0', { roughness: .35 }), hair = M('#4a4640', { roughness: .7, side: THREE.DoubleSide }), coat = M('#0c0c10', { side: THREE.DoubleSide }), linen = M('#8b8272', { side: THREE.DoubleSide }), nail = M('#17110e', { roughness: .35 });
    const add = (g, m, p, at = [0, 0, 0], rot = [0, 0, 0]) => { const o = new THREE.Mesh(g, m); o.position.set(...at); o.rotation.set(...rot); p.add(o); return o; }, tube = (pts, a, b, seg = 16) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), seg, 1, 7), c = new THREE.CatmullRomCurve3(pts.map(V)), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const k = Math.floor(i / 8) / seg, m = c.getPointAt(k), w = a + (b - a) * k; q.setXYZ(i, m.x + (q.getX(i) - m.x) * w, m.y + (q.getY(i) - m.y) * w, m.z + (q.getZ(i) - m.z) * w); } g.computeVertexNormals(); return g; };
    const face = add(headGeo(), skin, head), hard = new THREE.Group(); head.add(hard);
    // Long uneven teeth, top and bottom.
    for (const up of [1, -1]) for (let i = 0; i < 11; i++) { const s = (i - 5) / 5.4 * MS * .88, e = Math.sqrt(1 - (s / MS) ** 2 * .96), [x, y, z] = front(s, MY + up * MH * e * .84), l = (.022 + r() * .02) * (.65 + e * .5); add(new THREE.ConeGeometry(.0042 + r() * .0016, l, 7).translate(0, l / 2, 0), tooth, hard, [x, y + up * .004, z - .006], [up > 0 ? Math.PI + .16 : -.1, 0, (r() - .5) * .34]); }
    // Salt grows out of the skin on one side.
    for (let i = 0; i < 46; i++) { const s = .5 + r() * .46, y = -.25 + r() * 1.05, [x, yy, z] = front(s, y), k = .003 + r() * .0085; add(new THREE.BoxGeometry(k, k, k), salt, hard, [x, yy, z], [r() * 3, r() * 3, r() * 3]); }
    // A few thin wisps of hair, only at the sides and back.
    for (let i = 0; i < 46; i++) { const a = (i / 46 - .5) * 3.5 + Math.PI, sx = Math.sin(a), cz = Math.cos(a), y0 = .5 + r() * .2, A = at(sx, cz, y0), B = at(sx, cz, .35), l = .1 + r() * .17, o = 1.1 + r() * .1; add(tube([[A[0] * .8, A[1] + .006, A[2] * .8], [B[0] * o, B[1], B[2] * o], [B[0] * o * 1.04 + (r() - .5) * .03, B[1] - l * .5, B[2] * o + (r() - .5) * .02], [B[0] * o * .95 + (r() - .5) * .05, B[1] - l, B[2] * o * 1.05]], .0014 + r() * .0016, .0004, 12), hair, hard); }
    for (const [s, l] of [[-.5, .1], [.2, .02], [.34, .06]]) { const a = front(s * .8, .86), b = front(s, .4), c = front(s * 1.25, 0); add(tube([[a[0], a[1], a[2] + .004], [b[0], b[1], b[2] + .012], [c[0], c[1], c[2] + .02], [c[0] * 1.15, c[1] - l, c[2] - .01]], .0016, .0005), hair, hard); }
    fuse(hard);
    const eyes = [-1, 1].map(m => { const [x, y, z] = front(m * .42, .17), e = add(new THREE.SphereGeometry(.0062, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf6f3e6, toneMapped: false }), head, [x, y, z + .004]); return e; });
    // An old dinner jacket on a body with nothing left in it.
    const cloth = new THREE.Group(); body.add(cloth); const trunk = new THREE.LatheGeometry([[.27, .5], [.2, .85], [.15, 1.05], [.18, 1.28], [.205, 1.38], [.15, 1.45], [.06, 1.49]].map(p => new THREE.Vector2(...p)), 28).scale(1, 1, .58); add(trunk, coat, cloth); add(tube([[0, 1.43, -.01], [0, 1.5, .015], [0, 1.56, .035]], .043, .037, 8), flesh, cloth);
    add(new THREE.ShapeGeometry(new THREE.Shape([[-.055, 1.45], [.055, 1.45], [.012, 1.2], [-.012, 1.22]].map(p => new THREE.Vector2(...p)))), linen, cloth, [0, 0, .122]); for (const m of [-1, 1]) { add(new THREE.BoxGeometry(.055, .03, .012), linen, cloth, [m * .034, 1.475, .07], [-.3, m * .4, m * .3]); for (let i = 0; i < 9; i++) { const k = .008 + r() * .016; add(new THREE.BoxGeometry(k, k, k), salt, cloth, [m * (.1 + r() * .09), 1.4 + r() * .04, -.03 + r() * .08], [r() * 3, r() * 3, r() * 3]); } }
    fuse(cloth);
    // Arms that are too long, reaching for you.
    const arms = [-1, 1].map(m => { const a = new THREE.Group(); a.position.set(m * .185, 1.37, .01); body.add(a); add(tube([[0, 0, 0], [m * .1, -.13, .1], [m * .1, -.19, .25]], .046, .035), coat, a); add(tube([[m * .1, -.19, .25], [m * .06, -.1, .36], [m * .035, 0, .42]], .038, .03), coat, a); add(tube([[m * .035, 0, .42], [m * .03, .03, .435]], .019, .021, 6), flesh, a); add(new THREE.SphereGeometry(.036, 12, 10).scale(.92, 1.25, .42), flesh, a, [m * .028, .066, .44]);
      for (let i = 0; i < 5; i++) { const q = i === 4 ? 1.25 : (i - 1.6) * .27, x = m * .028 + (i === 4 ? .03 : (i - 1.6) * .0175) * -m, y = i === 4 ? .06 : .1, L = i === 4 ? .075 : .115 + (i === 1 ? .02 : 0), dx = Math.sin(q) * L * -m, dy = Math.cos(q) * L * .8; add(tube([[x, y, .44], [x + dx * .5, y + dy * .55, .455], [x + dx * .85, y + dy, .485], [x + dx * .95, y + dy * 1.02, .52]], .0088, .0056, 12), flesh, a); for (const [k, g] of [[.5, .0098], [.85, .0084]]) add(new THREE.SphereGeometry(g, 8, 6), flesh, a, k < .6 ? [x + dx * .5, y + dy * .55, .455] : [x + dx * .85, y + dy, .485]); add(new THREE.ConeGeometry(.0058, .034, 7).rotateX(Math.PI / 2 + .3), nail, a, [x + dx * .95, y + dy * 1.0, .533]); } fuse(a); return a; });
    root.traverse(o => { o.castShadow = false; });
    // Never still: the head shakes too fast and the hands close in. k is how far into the scare we are.
    const pose = (s, k = 1, calm = false) => { const q = calm ? 0 : 1; head.rotation.set(.1 + Math.sin(s * 31) * .03 * q, Math.sin(s * 47) * .07 * q, .2 + Math.sin(s * 39) * .05 * q); arms.forEach((a, i) => { a.rotation.set(-.12 - .1 * k + Math.sin(s * 23 + i * 2) * .025 * q, 0, 0); a.position.z = -.16 + .12 * k; }); eyes.forEach(e => e.scale.setScalar(1 + Math.sin(s * 20) * .15 * q)); };
    return { root, body, head, face, pose };
  };
}
