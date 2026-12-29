// The people in the house and the players, shaped from the character pictures (js/figures.js and art/, made by tools/figures.js).
// They share the skeleton names of people.js: head, L and R (each with .fore), and legs (each with .knee). The Master is in harcastle.js.
{
  const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, geos = {}, maps = {}, loader = new THREE.TextureLoader();
  function geo(id) {
    if (geos[id]) return geos[id]; const f = FIGURES[id], g = new THREE.BufferGeometry(), p = new Int16Array(raw(f.pos)), at = new Float32Array(p.length), sk = new Uint8Array(raw(f.skin)), no = new Int8Array(raw(f.nor)), si = new Uint8Array(f.count * 4), sw = new Float32Array(f.count * 4);
    for (let i = 0; i < p.length; i++) at[i] = p[i] / 10000; for (let i = 0; i < no.length; i += 3) if (!no[i] && !no[i + 1] && !no[i + 2]) no[i + 2] = 127; for (let i = 0; i < f.count; i++) { si[i * 4] = sk[i * 3]; si[i * 4 + 1] = sk[i * 3 + 1]; sw[i * 4 + 1] = sk[i * 3 + 2] / 255; sw[i * 4] = 1 - sw[i * 4 + 1]; }
    if (id === 'crewe') for (let i = 0; i < f.count; i++) { const x = at[i * 3] - HAND[0], y = at[i * 3 + 1] - HAND[1], w = at[i * 3 + 2] > .05 ? Math.exp(-(x * x + y * y) / .0045) : 0; if (w > .05) { si[i * 4 + 1] = 10; sw[i * 4 + 1] = w; sw[i * 4] = 1 - w; } }
    g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(raw(f.uv)), 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw(f.idx)), 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.3; return geos[id] = g;
  }
  const HAND = [-.062, 1.36]; // Crewe's writing hand
  const map = id => { if (!maps[id]) { const m = maps[id] = loader.load(`art/${id}.jpg`); m.encoding = THREE.sRGBEncoding; m.anisotropy = 4; } return maps[id]; };
  // How far out the front of a figure is at a point.
  const front = (id, x, y) => { const a = geo(id).attributes.position; let b = 0, d = 1; for (let i = 0; i < a.count; i++) if (a.getZ(i) > 0) { const e = Math.hypot(a.getX(i) - x, a.getY(i) - y); if (e < d) { d = e; b = a.getZ(i); } } return b; };
  function figure(id, glow, tex) {
    const f = FIGURES[id], J = f.joints, root = new THREE.Group(), bone = (x, y, p) => { const b = new THREE.Bone(); b.position.set(x, y, 0); if (p) { const q = p.userData.at || [0, 0]; b.position.set(x - q[0], y - q[1], 0); p.add(b); } b.userData.at = [x, y]; return b; };
    const body = bone(0, 0), head = bone(0, J.neck[1], body), arm = j => { const a = bone(j ? j[0] : 0, j ? j[1] : 1.3, body); a.fore = bone(j ? j[2] : 0, j ? j[3] : 1, a); return a; }, L = arm(J.L), R = arm(J.R), legs = J.legs ? [J.legs[0], J.legs[1]].map(x => { const h = bone(x, J.legs[2], body); h.knee = bone(x, J.legs[3], h); return h; }) : [], hand = id === 'crewe' ? bone(...HAND, body) : null;
    const m = new THREE.MeshStandardMaterial({ roughness: .9, skinning: true, side: glow || id === 'guest' ? THREE.FrontSide : THREE.DoubleSide, ...(id === 'guest' ? { color: 0 } : { map: tex || map(id) }), ...(glow ? { transparent: true, opacity: .8, emissive: lin(glow), emissiveIntensity: .3, emissiveMap: tex || map(id) } : {}) });
    root.add(body); const mesh = new THREE.SkinnedMesh(geo(id), m); mesh.castShadow = !glow; root.add(mesh); root.updateMatrixWorld(true); const spare = body; mesh.bind(new THREE.Skeleton([body, head, L, L.fore, R, R.fore, legs[0] || spare, legs[0] ? legs[0].knee : spare, legs[1] || spare, legs[1] ? legs[1].knee : spare, hand || spare]));
    return { root, body, head, face: mesh, L, R, hand, mats: [m], legs, walk: 0, stride: 0, squat: 0, drop: 0, poses: POSES[id] };
  }
  // Arm turns for each pose: left upper, left lower, right upper, right lower, each x y z. lean is for people whose hands are full.
  const slab = (w, h, d) => { const r = .045, s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, 1.571); s.absarc(-x, y, r, 1.571, 3.142); s.absarc(-x, -y, r, 3.142, 4.712); s.absarc(x, -y, r, 4.712, 6.283); return new THREE.ExtrudeGeometry(s, { depth: d - .05, bevelEnabled: true, bevelThickness: .025, bevelSize: .02, bevelSegments: 3, curveSegments: 5 }).translate(0, 0, .025 - d); };
  function backpack(m, id, colour) { // the pictures only show its edges
    const a = geo(id).attributes.position, y = FIGURES[id].tall * .7, at = m.body, g = new THREE.Group(); let z = 0; for (let i = 0; i < a.count; i++) if (Math.abs(a.getX(i)) < .08 && Math.abs(a.getY(i) - y) < .1) z = Math.min(z, a.getZ(i)); g.position.set(0, y, z + .02);
    const cloth = new THREE.MeshStandardMaterial({ color: lin(colour), roughness: 1 }), strap = new THREE.MeshStandardMaterial({ color: lin('#241d17'), roughness: .7 }), brass = new THREE.MeshStandardMaterial({ color: lin('#8a7448'), roughness: .5, metalness: .4 }), put = (q, k, x, yy, zz, rx = 0) => { const o = new THREE.Mesh(q, k); o.position.set(x, yy, zz); o.rotation.x = rx; o.castShadow = true; g.add(o); };
    put(slab(.31, .42, .15), cloth, 0, 0, 0); put(slab(.33, .17, .06), cloth, 0, .15, -.115, .12); put(slab(.24, .16, .06), cloth, 0, -.11, -.13); for (const s of [-1, 1]) { put(slab(.09, .2, .1), cloth, s * .17, -.09, -.02); put(new THREE.BoxGeometry(.022, .26, .008), strap, s * .075, .06, -.182, .05); put(new THREE.BoxGeometry(.03, .022, .012), brass, s * .075, .03, -.186); } put(new THREE.TorusGeometry(.03, .007, 6, 14, Math.PI), strap, 0, .225, -.06); fuse(g); at.add(g);
  }
  const POSES = {
    adela: { rest: { R: [0, .25, 0], rf: [0, .5, 0] }, point: { R: [-.35, .1, 0], rf: [-.1, 1.45, 0], lean: .05 } },
    elsie: { rest: {}, point: { lean: .13 } }, kaveri: { rest: {}, hold: {}, point: { lean: .16 }, raise: { lean: .22 } },
    anthony: { rest: {}, hold: { L: [-.2, 0, 0], lf: [-.75, 0, 0], R: [-.15, 0, 0], rf: [-.5, 0, 0], stir: .09 }, point: { L: [-1.35, 0, 0], lf: [-.1, 0, 0] }, raise: { L: [-1.2, 0, 0], lf: [-.3, 0, 0], R: [-.9, 0, 0], rf: [-.4, 0, 0] } },
    selvam: { rest: {}, point: { L: [-1.45, 0, 0], lf: [-.1, 0, 0] }, raise: { L: [-1.3, 0, 0], lf: [-.2, 0, 0] } }
  };
  for (const [id, glow] of [['adela', '#5f9fc4'], ['elsie', '#6fb0d0'], ['anthony', '#7b8a6a'], ['selvam', '#7b8a6a']]) CAST[id] = () => figure(id, glow);
  // Martha, the housekeeper: the same body shape as Adela, in a dark dress and a white apron. tools/martha.py paints her picture.
  CAST.kaveri = () => ({ ...figure('adela', '#7b8a6a', map('martha')), poses: { rest: { R: [0, .1, 0], rf: [0, .3, 0] }, point: { R: [-.35, .1, 0], rf: [-.1, 1.45, 0], lean: .05 }, raise: { R: [-.5, .2, 0], rf: [-.2, 1, 0], lean: .12 } } });
  // Dr. Imrie is shaped from the cook's picture, dressed again: a dark frock coat with long sleeves, a white shirt, a black tie,
  // dark trousers and black shoes. The face, hair and hands stay. x and y are pixels of the 906 x 1229 picture: the front is on the left, the back on the right.
  const doctorMap = () => {
    if (maps.imrie) return maps.imrie; const c = document.createElement('canvas'), t = maps.imrie = new THREE.CanvasTexture(c), i = new Image(); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
    i.onload = () => {
      c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const W = c.width, H = c.height, d = g.getImageData(0, 0, W, H), a = d.data, sx = W / 906, sy = H / 1229;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const n = (y * W + x) * 4, r = a[n], gr = a[n + 1], b = a[n + 2]; if (Math.max(Math.abs(r - 30), Math.abs(gr - 30), Math.abs(b - 30)) < 12) continue;
        const X = x / sx, Y = y / sy, back = X > 600, lum = .3 * r + .59 * gr + .11 * b, red = r > gr + 45 && r > b + 45, set = (q, w, e) => { a[n] = q; a[n + 1] = w; a[n + 2] = e; };
        const head = back ? Y < 104 : Y < 186, hand = back ? (X < 660 && Y > 282 && Y < 365) || (X > 832 && Y > 268 && Y < 352) : (X < 125 && Y > 598 && Y < 735) || (X > 468 && X < 612 && Y > 548 && Y < 712);
        if (head) continue; if (hand && !red) continue;
        if (back ? Y > 576 : Y > 1132) { const k = 10 + lum * .16; set(k, k * .95, k * .92); continue; } // shoes
        if (back ? Y > 486 : Y > 978) { const k = 18 + lum * .3; set(k * .92, k * .94, k * 1.04); continue; } // trousers
        if (!back && X < 100 && Y >= 735) { const k = 8 + lum * .12; set(k, k, k); continue; } // the spoon becomes a black cane
        const mid = Math.abs(X - 296), v = !back && Y < 400 && mid < Math.max(0, 46 - (Y - 186) * .2);
        if (v) { if (red || (mid < 11 && Y > 236)) { const k = 6 + lum * .1; set(k, k, k + 2); } else { const k = 168 + lum * .3; set(k, k, k * .96); } continue; } // shirt and tie
        if (red) { const k = 10 + lum * .2; set(k, k * .96, k); continue; } // the red scarf at the back becomes the coat collar
        const k = .32 + lum / 255 * .78; set(46 * k, 40 * k, 37 * k); // the coat
      }
      g.putImageData(d, 0, 0); t.needsUpdate = true;
    };
    i.src = 'art/anthony.jpg'; return t;
  };
  CAST.imrie = () => figure('anthony', '#7b8a6a', doctorMap());
  POSES.imrie = POSES.anthony;
  CAST.crewe = () => { const m = figure('crewe'), n = m.head.userData.at; for (const [x, y] of [[494, 126], [548, 137]]) { const k = 1.84 / 1486, X = (x - 480) * k, Y = (1508 - y) * k, e = new THREE.Mesh(new THREE.CircleGeometry(.0165, 18), new THREE.MeshBasicMaterial({ color: 0xa9d8bd, transparent: true, opacity: .4, toneMapped: false, depthWrite: false })); e.position.set(X - n[0], Y - n[1], front('crewe', X, Y) + .006); m.head.add(e); } return m; };
  CAST.guest = () => { const m = figure('guest'); m.L.rotation.x = m.R.rotation.x = -.12; m.L.fore.rotation.x = m.R.fore.rotation.x = -.22; m.eyes = [-1, 1].map(s => { const x = s * .031, y = 1.655; return [x, y - m.head.userData.at[1], front('guest', x, y) + .012]; }); return m; };
  CAST.visitor = (colour = '#8fdcf0', n = 0) => {
    const id = ['ira', 'dev', 'tomas', 'noor'][n % 4], m = figure(id), J = FIGURES[id].joints, torch = new THREE.Group(), z = front(id, J.torch[0], J.torch[1]) * .4; torch.position.set(J.torch[0] - J.R[2], J.torch[1] - J.R[3], z); m.R.fore.add(torch);
    backpack(m, id, ["#4a4030", "#2f3031", "#3b302c", "#403e30"][n % 4]); const beam = new THREE.Mesh(new THREE.ConeGeometry(.75, 3.4, 24, 1, true).translate(0, -1.7, 0).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0x8fa3b0, transparent: true, opacity: .05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })), bulb = new THREE.Mesh(new THREE.CircleGeometry(.024, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf4f8ff, toneMapped: false })); bulb.position.y = .03; torch.add(beam, bulb); return { ...m, beam, bulb, torch };
  };
}
