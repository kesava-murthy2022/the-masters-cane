// Shared engine: collision, sight, paths, generated textures, geometry helpers and furniture.
// Copied from the first game so that neither can break the other. The layout itself is in house.js.

/* ---------- two looks in one material ---------- */
// Every surface knows its ruined and its restored colour. A wave spreading from the hall clock turns one into the
// other, and the floors also carry the rings that spread from the Master's cane.
const FX = {
  wave: { value: new THREE.Vector4(18.6, 1.5, 8.4, 0) },
  taps: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4()) }, tapY: { value: [0, 0, 0, 0, 0] }, tapC: { value: [0, 1, 2, 3, 4].map(() => new THREE.Color()) },
  bump: { value: 1 } // how much relief the painted surfaces have; 0 with simpler graphics
};
function look(mat, { color2 = null, map2 = null, only = '', floor = false } = {}) {
  mat.defines = { ...(mat.defines || {}), LOOK: 1 }; if (only) mat.defines[only === 'old' ? 'ONLY_OLD' : 'ONLY_NEW'] = 1; if (floor) mat.defines.RINGS = 1;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uWave: FX.wave, uTaps: FX.taps, uTapY: FX.tapY, uTapC: FX.tapC, uBump: FX.bump, diff2: { value: color2 || mat.color }, map2: { value: map2 || mat.map } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform vec4 uWave; uniform vec4 uTaps[5]; uniform float uTapY[5]; uniform vec3 uTapC[5]; uniform vec3 diff2; uniform sampler2D map2; uniform float uBump;').replace('#include <map_fragment>', `
      float wk = 1. - smoothstep(uWave.w - 1.2, uWave.w, distance(vWP, uWave.xyz));
      #ifdef ONLY_OLD
        if (wk > .5) discard;
      #endif
      #ifdef ONLY_NEW
        if (wk < .5) discard;
      #endif
      vec3 cA = diffuse, cB = diff2;
      #ifdef USE_MAP
        cA *= mapTexelToLinear(texture2D(map, vUv)).rgb; cB *= mapTexelToLinear(texture2D(map2, vUv)).rgb;
      #endif
      diffuseColor.rgb = mix(cA, cB, wk);
      totalEmissiveRadiance += vec3(1., .55, .16) * wk * (1. - wk) * 5.;
      #ifdef RINGS
        for (int i = 0; i < 5; i++) {
          float d = distance(vWP.xz, uTaps[i].xy) - uTaps[i].z, a = d / .11, b = d < 0. ? d / .8 : d / .16; // one bright crest with a soft glow trailing behind it
          totalEmissiveRadiance += uTapC[i] * (.8 * exp(-a * a) + .2 * exp(-b * b)) * uTaps[i].w * step(abs(vWP.y - uTapY[i]), 1.);
        }
      #endif`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      #if defined(USE_MAP) && !defined(FLAT_SHADED)
        // Relief worked out from the painted surface itself, so it changes with the house.
        if (uBump > 0.) {
          float hi = dot(diffuseColor.rgb, vec3(.33)) / (dot(max(cA, cB), vec3(.33)) + .15) * .0022 + dot(diffuseColor.rgb, vec3(.33)) * .006;
          hi *= uBump * (1. - smoothstep(2.5, 8., length(vViewPosition)));
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1);
          vec3 gr = sign(dt) * (dFdx(hi) * r1 + dFdy(hi) * r2); normal = normalize(abs(dt) * normal - clamp(gr, -abs(dt) * .6, abs(dt) * .6));
        }
      #endif`);
  };
  return mat;
}

/* ---------- collision, sight and paths ---------- */
class World {
  constructor() {
    this.walls = []; this.solids = [];
    this.doors = DOORS.map(d => ({ ...d, open: false, swing: 0 }));
    for (const d of this.doors) {
      const a = d.axis === 'x';
      const half = doorW(d) / 2; d.box = { x0: d.x - (a ? .08 : half), x1: d.x + (a ? .08 : half), z0: d.z - (a ? half : .08), z1: d.z + (a ? half : .08), h: H, door: d };
    }
    for (const r of ROOMS) for (const s of roomWalls(r)) for (const [a, b] of s.runs) {
      const t = .1;
      this.walls.push(s.axis === 'x'
        ? { x0: Math.min(s.at, s.at + s.dir * t), x1: Math.max(s.at, s.at + s.dir * t), z0: a, z1: b, h: H }
        : { z0: Math.min(s.at, s.at + s.dir * t), z1: Math.max(s.at, s.at + s.dir * t), x0: a, x1: b, h: H });
    }
    for (const f of FURNITURE) {
      const turned = f.f === 'e' || f.f === 'w', w = turned ? f.d : f.w, d = turned ? f.w : f.d;
      this.solids.push({ x0: f.x - w / 2, x1: f.x + w / 2, z0: f.z - d / 2, z1: f.z + d / 2, h: f.h, item: f });
    }
    // The staircase: a rail on each floor, a wall under the top step, and the well upstairs.
    const st = STAIR; for (const b of [{ x0: st.x1 - .05, x1: st.x1 + .05, z0: st.top, z1: st.foot - .1, h: .9 }, { x0: st.x0 - .1, x1: st.x1 + .05, z0: st.top - .05, z1: st.top + .02, h: H }, { x0: st.x1 - .05, x1: st.x1 + .05, z0: st.top + UP, z1: st.foot + UP, h: .9 }, { x0: st.x0 - .1, x1: st.x1 + .05, z0: st.foot + UP - .05, z1: st.foot + UP + .05, h: .9 }]) this.solids.push(b);
    this.N = .5; this.W = 60; this.D = 76; this.link = [20 * 60 + 21, 59 * 60 + 21]; // the two cells where the floors join
    this.buildNav();
  }
  door(id) { return this.doors.find(d => d.id === id); }
  shut() { return this.doors.filter(d => !d.open).map(d => d.box); }

  // Push a circle out of everything solid.
  collide(p, r) {
    for (let n = 0; n < 2; n++) for (const list of [this.walls, this.solids, this.shut()]) for (const b of list) {
      const cx = Math.max(b.x0, Math.min(p.x, b.x1)), cz = Math.max(b.z0, Math.min(p.z, b.z1));
      const dx = p.x - cx, dz = p.z - cz, q = dx * dx + dz * dz;
      if (q >= r * r) continue;
      if (q > 1e-9) { const l = Math.sqrt(q); p.x = cx + dx / l * r; p.z = cz + dz / l * r; }
      else {
        const o = [p.x - b.x0, b.x1 - p.x, p.z - b.z0, b.z1 - p.z], i = o.indexOf(Math.min(...o));
        if (i === 0) p.x = b.x0 - r; else if (i === 1) p.x = b.x1 + r; else if (i === 2) p.z = b.z0 - r; else p.z = b.z1 + r;
      }
    }
  }
  // Is the straight line clear of anything at least minH tall?
  clear(ax, az, bx, bz, minH = 1.5, skip = null, wallsOnly = false) {
    const lists = wallsOnly ? [this.walls, this.shut()] : [this.walls, this.shut(), this.solids];
    for (const list of lists) for (const b of list) {
      if (b.h < minH || (skip && b.door === skip)) continue;
      let t0 = 0, t1 = 1, hit = true;
      for (const [a, d, lo, hi] of [[ax, bx - ax, b.x0, b.x1], [az, bz - az, b.z0, b.z1]]) {
        if (Math.abs(d) < 1e-9) { if (a < lo || a > hi) { hit = false; break; } continue; }
        let u = (lo - a) / d, v = (hi - a) / d; if (u > v) [u, v] = [v, u];
        t0 = Math.max(t0, u); t1 = Math.min(t1, v);
        if (t0 > t1) { hit = false; break; }
      }
      if (hit) return false;
    }
    return true;
  }
  buildNav() {
    const { N, W, D } = this, R = .3;
    this.nav = new Uint8Array(W * D);
    const list = [...this.walls, ...this.solids, ...this.doors.filter(d => d.lock || d.bolt).map(d => d.box)];
    for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) {
      const x = (i + .5) * N, z = (j + .5) * N;
      let ok = !!roomAt(x, z) && !(x < STAIR.x1 + .1 && x > STAIR.x0 - .1 && z > UP + STAIR.top + .3 && z < UP + STAIR.foot + .1);
      if (ok) for (const b of list) {
        const dx = x - Math.max(b.x0, Math.min(x, b.x1)), dz = z - Math.max(b.z0, Math.min(z, b.z1));
        if (dx * dx + dz * dz < R * R) { ok = false; break; }
      }
      this.nav[j * W + i] = ok ? 1 : 0;
    }
  }
  free(i, j) { return i >= 0 && j >= 0 && i < this.W && j < this.D && this.nav[j * this.W + i] === 1; }
  // Nearest walkable cell on the same side of the walls.
  cell(x, z) {
    const { N } = this, ci = Math.floor(x / N), cj = Math.floor(z / N);
    let best = null, bd = 1e9;
    for (let j = cj - 4; j <= cj + 4; j++) for (let i = ci - 4; i <= ci + 4; i++) {
      if (!this.free(i, j)) continue;
      const wx = (i + .5) * N, wz = (j + .5) * N;
      let d = Math.hypot(wx - x, wz - z);
      if (d < bd && !this.clear(x, z, wx, wz, 1.5, null, true)) d += 5;
      if (d < bd) { bd = d; best = [i, j]; }
    }
    return best;
  }
  path(ax, az, bx, bz) {
    const { N, W, D } = this, s = this.cell(ax, az), e = this.cell(bx, bz);
    if (!s || !e) return null;
    const S = s[1] * W + s[0], E = e[1] * W + e[0];
    const g = new Float32Array(W * D).fill(1e9), from = new Int32Array(W * D).fill(-1), done = new Uint8Array(W * D);
    const far = (a, b) => Math.hypot(a % W - b % W, (a / W | 0) - (b / W | 0)), high = k => (k / W | 0) >= 40, [la, lb] = this.link;
    const est = k => high(k) === high(E) ? far(k, E) : far(k, high(k) ? lb : la) + far(E, high(E) ? lb : la);
    g[S] = 0; const open = [[est(S), S]];
    while (open.length) {
      let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i;
      const [, k] = open[m]; open[m] = open[open.length - 1]; open.pop();
      if (done[k]) continue; done[k] = 1;
      if (k === E) {
        const out = []; for (let c = E; c !== -1; c = from[c]) out.unshift({ x: (c % W + .5) * N, z: ((c / W | 0) + .5) * N });
        return out;
      }
      const i = k % W, j = k / W | 0;
      if (k === la || k === lb) { const n = k === la ? lb : la; if (g[k] + 1 < g[n]) { g[n] = g[k] + 1; from[n] = k; open.push([g[n] + est(n), n]); } }
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if ((!di && !dj) || !this.free(i + di, j + dj)) continue;
        if (di && dj && !(this.free(i + di, j) && this.free(i, j + dj))) continue;
        const n = (j + dj) * W + i + di, c = g[k] + (di && dj ? 1.414 : 1);
        if (c < g[n]) { g[n] = c; from[n] = k; open.push([c + est(n), n]); }
      }
    }
    return null;
  }
}

// Wall runs for a room, with door gaps cut out. dir points into the room.
function roomWalls(r) {
  const out = [];
  for (const [axis, at, dir, a, b] of [['z', r.z0, 1, r.x0, r.x1], ['z', r.z1, -1, r.x0, r.x1], ['x', r.x0, 1, r.z0, r.z1], ['x', r.x1, -1, r.z0, r.z1]]) {
    const doors = DOORS.filter(d => d.axis === axis && (axis === 'x' ? d.x : d.z) === at).map(d => [axis === 'x' ? d.z : d.x, d]).filter(([c]) => c > a && c < b).sort((p, q) => p[0] - q[0]), gaps = doors.map(q => q[0]);
    const runs = []; let from = a;
    for (const [c, d] of doors) { runs.push([from, c - doorW(d) / 2]); from = c + doorW(d) / 2; }
    runs.push([from, b]);
    out.push({ axis, at, dir, runs, gaps, doors: doors.map(q => q[1]) });
  }
  return out;
}

/* ---------- textures and geometry ---------- */
const lin = h => new THREE.Color(h).convertSRGBToLinear();
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function canvasTex(w, h, draw, seed = 7) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h, rng(seed));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  return t;
}
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, v * k | 0))).join()})`; };
function stains(g, w, h, r, n, col) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = 15 + r() * 70, q = g.createRadialGradient(x, y, 0, x, y, s);
    q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2);
  }
}
// A box whose texture keeps the same scale whatever its size.
function bx(w, h, d, s = 1) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < 24; i++) { const [a, b] = dims[i / 4 | 0]; uv.setXY(i, uv.getX(i) * a * s, uv.getY(i) * b * s); }
  return g;
}
const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);

// Static geometry is merged per room and material, which keeps draw calls low on phones.
class Batcher {
  constructor(scene) { this.scene = scene; this.sets = new Map(); }
  add(room, mat, geo, m) {
    const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(m); const up = isUp(ROOMS.find(r => r.id === room).z0); if (up) g.translate(0, FLOOR_Y, -UP);
    const k = room + '|' + mat.uuid; if (!this.sets.has(k)) this.sets.set(k, { mat, list: [], room, up });
    this.sets.get(k).list.push(g);
  }
  flush() {
    this.meshes = []; for (const { mat, list, room, up } of this.sets.values()) {
      const out = new THREE.BufferGeometry();
      for (const [n, s] of [['position', 3], ['normal', 3], ['uv', 2]]) {
        const a = new Float32Array(list.reduce((t, g) => t + g.attributes[n].count * s, 0)); let o = 0;
        for (const g of list) { a.set(g.attributes[n].array, o); o += g.attributes[n].array.length; }
        out.setAttribute(n, new THREE.BufferAttribute(a, s));
      }
      const mesh = new THREE.Mesh(out, mat); mesh.castShadow = mesh.receiveShadow = !mat.transparent; this.scene.add(mesh); this.meshes.push({ mesh, room, up });
    }
  }
}

// Join a group's own meshes that share a material into one, so detailed models stay cheap to draw.
function fuse(group, keep = []) {
  const sets = new Map(); for (const o of [...group.children]) if (o.isMesh && !keep.includes(o)) { if (!sets.has(o.material)) sets.set(o.material, []); sets.get(o.material).push(o); }
  for (const [mat, list] of sets) {
    if (list.length < 2) continue; const parts = list.map(o => { o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrix); group.remove(o); return g; }), out = new THREE.BufferGeometry();
    for (const [n, size] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(parts.reduce((t, g) => t + g.attributes[n].count * size, 0)); let i = 0; for (const g of parts) { a.set(g.attributes[n].array, i); i += g.attributes[n].array.length; } out.setAttribute(n, new THREE.BufferAttribute(a, size)); }
    const m = new THREE.Mesh(out, mat); m.castShadow = list[0].castShadow; group.add(m);
  }
}

// A skull under skin: sockets, cheekbones and nose are pushed into a sphere. Open, the jaw hangs far too low.
function faceGeo(open) {
  const g = new THREE.SphereGeometry(1, 60, 44), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i); let k = 1, yy = y;
    if (z > 0) {
      const b = (cx, cy, sx, sy) => Math.exp(-(((Math.abs(x) - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
      k += -.2 * b(.39, .1, .16, .14) + .06 * b(.36, .36, .2, .08) + .2 * b(0, -.16, .1, .2) + .08 * b(.6, -.12, .13, .1) - .17 * b(.52, -.48, .17, .22) + .06 * b(0, -.9, .2, .12);
      if (open) k -= .34 * b(0, -.62, .19, .24);
    }
    if (open && y < -.3) yy = y + (y + .3) * .75;
    a.setXYZ(i, x * k * .105 * .76 * (y < -.3 ? 1 + (y + .3) * .25 : 1), yy * .105 * 1.32, z * k * .105 * .97);
  }
  g.computeVertexNormals(); return g;
}
const faceAt = new THREE.Vector3();
// Move the whole body so that the face, not the feet, lands on a point.
function levelFace(m, x, y, z) { m.root.updateMatrixWorld(true); m.face.getWorldPosition(faceAt); m.root.position.x += x - faceAt.x; m.root.position.y += y - faceAt.y; m.root.position.z += z - faceAt.z; }

/* ---------- furniture ---------- */
// Each builder works in its own space: front is +z, floor is y = 0.
function furniture({ wood, fab, flat, std, brass, iron, DARK, MID, PALE, R }) {
  const make = {
    bed(p, f) {
      const { w, d, h } = f;
      for (const x of [-1, 1]) for (const z of [-1, 1]) p(cyl(.04, .04, z < 0 ? 1.25 : .85, 8), DARK, x * (w / 2 - .05), z < 0 ? .62 : .42, z * (d / 2 - .05));
      p(bx(w - .1, .5, .05), DARK, 0, .9, -d / 2 + .05); p(bx(w - .1, .25, .05), DARK, 0, .62, d / 2 - .05); p(bx(w, .1, d - .1), DARK, 0, h - .2, 0);
      p(bx(w - .08, .18, d - .16), fab('#b9ae98'), 0, h - .06, 0); p(bx(w - .02, .1, d * .62), fab(f.c), 0, h + .02, d * .16);
      p(bx(w * .7, .12, .34), fab('#cfc6b2'), 0, h + .08, -d / 2 + .32, 0, .2);
      for (const m of [-1, 1]) p(bx(.02, .2, d * .6), fab(f.c), m * (w / 2), h - .12, d * .16);
    },
    wardrobe(p, { w, d, h }) {
      p(bx(w, h - .1, d - .04), DARK, 0, h / 2, -.02); p(bx(w + .1, .1, d + .08), MID, 0, h - .03, 0); p(bx(w + .06, .12, d + .04), MID, 0, .06, 0);
      for (const m of [-1, 1]) { p(bx(w / 2 - .06, h - .34, .04), MID, m * w / 4, h / 2, d / 2 - .02); for (const y of [.3, .7]) p(bx(w / 2 - .22, h * .3, .03), DARK, m * w / 4, h * y, d / 2 + .005); p(new THREE.SphereGeometry(.028, 8, 6), brass, m * .06, h / 2, d / 2 + .03); }
      p(bx(.05, .12, .012), brass, .07, 1.42, d / 2 + .01); p(cyl(.01, .01, .014, 10).rotateX(Math.PI / 2), flat('#050403'), .07, 1.445, d / 2 + .015); p(bx(.008, .03, .014), flat('#050403'), .07, 1.42, d / 2 + .015);
    },
    table(p, { w, d, h }) { p(bx(w, .05, d), MID, 0, h - .025, 0); p(bx(w - .1, .1, d - .1), DARK, 0, h - .1, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) p(cyl(.032, .022, h - .05, 8), DARK, x * (w / 2 - .06), h / 2 - .03, z * (d / 2 - .06)); },
    chest(p, { w, d, h }) { p(bx(w, h - .1, d), wood('#7a3b30'), 0, h / 2 - .04, 0); p(bx(w + .05, .09, d + .05), PALE, 0, h - .045, 0); for (const m of [-1, 1]) p(bx(.06, h, d + .02), brass, m * w * .32, h / 2, 0); p(bx(.1, .12, .03), brass, 0, h - .14, d / 2 + .01); },
    horse(p) {
      const c = wood('#b7a58a'); p(new THREE.SphereGeometry(.17, 12, 8).scale(1.7, 1, 1), c, 0, .55, 0); p(cyl(.07, .12, .38, 8), c, .3, .75, 0, 0, 0, -.5); p(new THREE.SphereGeometry(.09, 10, 8).scale(1.7, 1, .9), c, .43, .9, 0, 0, 0, -.5);
      for (const x of [-.2, .2]) for (const z of [-.1, .1]) p(cyl(.03, .025, .42, 6), c, x, .3, z); for (const z of [-.13, .13]) p(new THREE.TorusGeometry(.75, .025, 6, 16, 1.2), wood('#7a3b30'), 0, .82, z, 0, 0, -Math.PI / 2 - .6);
      p(bx(.2, .05, .3), fab('#7a2a2a'), -.02, .72, 0); p(cyl(.01, .05, .34, 6), DARK, -.36, .48, 0, 0, 0, -.35);
    },
    shelf(p, f) {
      const { w, d, h } = f, n = Math.round(h / .45); for (const m of [-1, 1]) p(bx(.05, h, d), DARK, m * (w / 2 - .025), h / 2, 0);
      for (let i = 0; i <= n; i++) { const y = .06 + i * (h - .1) / n; p(bx(w, .04, d), MID, 0, y, 0); if (i === n && !f.pots) break; for (let k = 0; k < w * 3; k++) { const s = .05 + R() * .06, hh = .1 + R() * .16; if (R() < .75) p(f.pots ? cyl(s, s * .8, hh, 10) : bx(s * 1.6, hh, s * 1.6), f.pots ? (R() < .5 ? brass : flat('#7d5038')) : flat(['#7a3030', '#3f5f5c', '#a8894e'][k % 3]), -w / 2 + .16 + k * .32, y + .02 + hh / 2, 0, R()); } }
    },
    vanity(p, f) { make.table(p, f); p(bx(.8, .95, .04), DARK, 0, f.h + .5, -.2); p(bx(.68, .83, .02), std({ color: lin('#7d8c8c'), metalness: .75, roughness: .18 }), 0, f.h + .5, -.17); p(cyl(.03, .045, .12, 8), brass, .4, f.h + .06, 0); },
    sofa(p, { w, d, c }) { p(bx(w, .3, d - .1), fab(c), 0, .32, .02); p(bx(w, .6, .2), fab(c), 0, .65, -d / 2 + .12, 0, -.12); for (const m of [-1, 1]) { p(cyl(.11, .11, d - .1, 10), fab(c), m * (w / 2 - .1), .62, 0, 0, Math.PI / 2); p(bx(.2, .34, d - .12), fab(c), m * (w / 2 - .1), .45, 0); for (const z of [-1, 1]) p(cyl(.03, .02, .18, 6), DARK, m * (w / 2 - .12), .09, z * (d / 2 - .12)); p(bx(w / 2 - .25, .1, d - .32), fab('#6d3638'), m * (w / 4 - .08), .51, .1); } },
    gramophone(p, { w, d, h }) { p(bx(w, h, d), MID, 0, h / 2, 0); p(bx(w + .04, .04, d + .04), DARK, 0, h, 0); p(cyl(.17, .17, .02, 24), flat('#141212'), 0, h + .05, .02); p(cyl(.05, .05, .024, 16), flat('#8f2a2a'), 0, h + .05, .02); p(new THREE.CylinderGeometry(.3, .025, .55, 18, 1, true), std({ color: lin('#b08a45'), metalness: .5, roughness: .4, side: THREE.DoubleSide }), .1, h + .45, -.05, 0, .65); p(cyl(.012, .012, .2, 6), brass, w / 2 + .08, h - .2, 0, 0, 0, Math.PI / 2); },
    piano(p, { w, d, h }) { p(bx(w, h, d * .6), flat('#1d1412'), 0, h / 2, -d * .2); p(bx(w, .12, d), flat('#1d1412'), 0, .7, 0); p(bx(w - .16, .03, .16), flat('#b8ad93'), 0, .775, d / 2 - .1); for (let i = 0; i < 16; i++) if (i % 7 !== 2 && i % 7 !== 6) p(bx(.03, .03, .09), flat('#100c0b'), -w / 2 + .15 + i * (w - .3) / 15, .8, d / 2 - .13); for (const m of [-1, 1]) p(bx(.08, .7, .08), flat('#1d1412'), m * (w / 2 - .05), .35, d / 2 - .06); p(bx(.4, .28, .01), flat('#a99f85'), 0, 1.0, .1, 0, -.2); },
    desk(p, { w, d, h }) { p(bx(w, .06, d), MID, 0, h - .03, 0); p(bx(w * .62, .01, d * .7), flat('#2b4439'), 0, h + .004, 0); for (const m of [-1, 1]) { p(bx(w * .27, h - .06, d - .08), DARK, m * w * .35, h / 2 - .03, 0); for (let i = 0; i < 3; i++) p(bx(w * .22, .17, .02), MID, m * w * .35, .16 + i * .22, -d / 2 + .03); } p(cyl(.06, .08, .03), brass, w * .36, h + .015, .1); p(cyl(.012, .012, .32, 6), brass, w * .36, h + .17, .1); p(new THREE.CylinderGeometry(.06, .13, .13, 14, 1, true), std({ color: lin('#30574a'), side: THREE.DoubleSide }), w * .36, h + .36, .1); },
    safe(p, { w, d, h }) { p(bx(w, h, d), iron, 0, h / 2, 0); p(bx(w - .12, h - .12, .04), flat('#2b332f'), 0, h / 2, d / 2 + .01); p(cyl(.07, .07, .05, 20), brass, -.08, h * .58, d / 2 + .05, 0, Math.PI / 2); p(bx(.2, .03, .03), brass, .14, h * .58, d / 2 + .05); },
    books(p, f) {
      const { w, d, h } = f, back = -d / 2 + .02; p(bx(w, h, .03), DARK, 0, h / 2, back); for (const m of [-1, 1]) p(bx(.05, h, d), DARK, m * (w / 2 - .02), h / 2, 0); p(bx(w + .08, .08, d + .05), MID, 0, h, 0);
      for (let y = .1; y < h - .2; y += .42) { p(bx(w, .035, d), MID, 0, y, 0); for (let x = -w / 2 + .08; x < w / 2 - .1;) { if (f.china) { p(cyl(.1, .1, .015, 16), flat('#b9bdb4'), x + .1, y + .14, -.08, 0, Math.PI / 2 - .2); x += .24; } else { const s = .03 + R() * .035, hh = .2 + R() * .12; if (R() < .9) p(bx(s, hh, d * .65), flat(['#5a2526', '#2f4a41', '#4a3a24', '#6d5836', '#2e3440'][R() * 5 | 0]), x + s / 2, y + .02 + hh / 2, 0, 0, 0, R() < .1 ? .15 : 0); x += s + .003; } } }
    },
    clock(p, { w, d, h }) { p(bx(w, .5, d), DARK, 0, .25, 0); p(bx(w * .72, 1.3, d * .8), DARK, 0, 1.1, 0); p(bx(w * .46, .95, .02), flat('#15100d'), 0, 1.1, d * .4 + .01); p(cyl(.075, .075, .02, 18), brass, .03, .85, d * .4 + .03, 0, Math.PI / 2); p(bx(.012, .6, .01), brass, .015, 1.17, d * .4 + .03); p(bx(w, .62, d), DARK, 0, 2.02, 0); p(bx(w + .08, .07, d + .06), MID, 0, h - .04, 0); },
    pillar(p, { w }) { p(bx(w, H, w), PALE, 0, H / 2, 0); for (const y of [.14, H - .24]) p(bx(w + .12, .28, w + .12), MID, 0, y, 0); },
    dining(p, { w, d, h }) {
      const tw = 2.3, td = 1.05; p(bx(tw, .06, td), MID, 0, h - .03, 0); p(bx(tw + .02, .01, .4), fab('#8f8570'), 0, h + .005, 0);
      for (const x of [-1, 1]) for (const z of [-1, 1]) p(cyl(.05, .035, h, 8), DARK, x * (tw / 2 - .1), h / 2, z * (td / 2 - .1));
      for (const z of [-1, 1]) for (const x of [-.7, 0, .7]) { if (z > 0 && x === .7) continue; const cz = z * (d / 2 - .24); p(bx(.42, .05, .4), MID, x, .45, cz); p(bx(.4, .5, .04), DARK, x, .75, cz + z * .19); for (const a of [-1, 1]) for (const b of [-1, 1]) p(cyl(.018, .018, .45, 6), DARK, x + a * .18, .22, cz + b * .17); p(cyl(.11, .08, .02, 16), flat('#b9bdb4'), x, h + .015, z * .35); }
      for (const x of [-.3, .3]) { p(cyl(.03, .05, .16, 8), brass, x, h + .09, 0); p(cyl(.014, .016, .12, 6), flat('#cfc6a8'), x, h + .22, 0); }
    },
    sideboard(p, { w, d, h }) { p(bx(w, h - .05, d - .04), DARK, 0, h / 2, 0); p(bx(w + .06, .05, d + .03), PALE, 0, h - .02, 0); const n = Math.round(w / .55); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n; p(bx(w / n - .06, h * .55, .03), MID, x, h * .37, d / 2 - .02); p(bx(w / n - .06, .16, .03), MID, x, h * .8, d / 2 - .02); p(new THREE.SphereGeometry(.018, 6, 5), brass, x, h * .8, d / 2 + .01); } },
    stove(p, { w, d, h }) { p(bx(w, h, d), flat('#6b4438'), 0, h / 2, 0); p(bx(w + .04, .06, d + .04), iron, 0, h, 0); for (const m of [-1, 1]) { p(bx(.45, .35, .03), flat('#0b0808'), m * .4, .45, d / 2); p(cyl(.17, .14, .2, 14), iron, m * .4, h + .13, 0); } p(bx(.6, 1.6, .4), flat('#5c3c32'), 0, h + 1.15, -d / 2 + .22); },
    crates(p) { for (const [x, y, z, s, r] of [[-.36, .35, 0, .7, .1], [.4, .3, .1, .6, -.2], [-.3, .98, 0, .55, .4]]) { p(bx(s, s, s), PALE, x, y, z, r); for (const m of [-1, 1]) p(bx(s + .03, .07, s + .03), MID, x, y + m * s * .42, z, r); } },
    linen(p, { w }) { for (const m of [-1, 1]) { p(cyl(.025, .03, 2.15, 6), PALE, m * (w / 2 + .04), 1.07, 0); p(bx(.06, .05, .5), PALE, m * (w / 2 + .04), .03, 0); } p(cyl(.01, .01, w, 5), PALE, 0, 2.08, 0, 0, 0, Math.PI / 2); const c = fab('#a9a290'), n = 11; p(bx(w - .1, 1.72, .02), c, 0, 1.2, 0); for (let i = 0; i < n; i++) p(cyl(.035 + R() * .03, .05 + R() * .04, 1.7 + R() * .1, 7), c, -w / 2 + .12 + i * (w - .24) / (n - 1), 1.2, (i % 2 - .5) * .03); },
    skeleton(p) { const b = flat('#a89b78'); p(cyl(.012, .012, 1.9, 6), iron, 0, .95, -.12); p(cyl(.2, .22, .04, 14), iron, 0, .02, -.1); p(new THREE.SphereGeometry(.095, 14, 10).scale(.85, 1.1, 1), b, 0, 1.68, 0); p(bx(.09, .05, .1), b, 0, 1.57, .03); for (const m of [-1, 1]) { p(new THREE.SphereGeometry(.024, 8, 6), flat('#0c0806'), m * .034, 1.69, .078); p(cyl(.016, .013, .34, 6), b, m * .2, 1.2, 0); p(cyl(.013, .011, .32, 6), b, m * .21, .87, .02); p(cyl(.021, .017, .42, 6), b, m * .08, .68, 0); p(cyl(.016, .013, .4, 6), b, m * .08, .27, 0); p(bx(.05, .03, .16), b, m * .08, .07, .05); p(cyl(.012, .012, .19, 6), b, m * .1, 1.4, 0, 0, 0, Math.PI / 2); } p(cyl(.018, .018, .56, 6), b, 0, 1.23, -.03); for (let i = 0; i < 6; i++) p(new THREE.TorusGeometry(.115 - Math.abs(i - 2.5) * .008, .009, 5, 16), b, 0, 1.38 - i * .055, 0, 0, Math.PI / 2 - .2); p(new THREE.TorusGeometry(.085, .03, 6, 14), b, 0, .93, 0, 0, Math.PI / 2 - .4); },
    board(p, { w }) { for (const m of [-1, 1]) p(bx(.06, 2, .06), MID, m * (w / 2 - .15), 1, -.05, 0, -.08); p(bx(w, 1.1, .05), MID, 0, 1.35, 0); p(bx(w - .12, .98, .03), flat('#161c19'), 0, 1.35, .02); p(bx(w, .05, .12), MID, 0, .8, .05); const ch = flat('#b8b8a8'); for (let l = 0; l < 4; l++) for (let i = 0; i < 9; i++) if (R() < .82) p(bx(.05 + R() * .06, .012 + R() * .05, .004), ch, -w / 2 + .2 + i * .165, 1.68 - l * .2, .04, 0, 0, R() - .5); },
    pupil(p, { d }) { p(bx(.75, .04, .42), MID, 0, .68, .18, 0, .14); p(bx(.7, .12, .36), DARK, 0, .6, .18); for (const m of [-1, 1]) { p(bx(.05, .64, .34), iron, m * .3, .32, .18); p(bx(.05, .38, .2), iron, m * .3, .19, -.28); } p(bx(.75, .04, .26), MID, 0, .4, -.28); p(bx(.75, .22, .03), MID, 0, .62, -.41); },
    rocker(p) { for (const m of [-1, 1]) { p(new THREE.TorusGeometry(.9, .02, 6, 16, 1.05), DARK, m * .27, .92, 0, Math.PI / 2, 0, -Math.PI / 2 - .52); for (const z of [-.2, .22]) p(cyl(.02, .02, .42, 6), DARK, m * .27, .23, z); p(cyl(.02, .02, .74, 6), DARK, m * .26, .78, -.27, 0, -.16); p(bx(.05, .03, .5), DARK, m * .29, .66, 0); } p(bx(.56, .05, .5), MID, 0, .44, 0); for (let i = 0; i < 5; i++) p(bx(.05, .62, .02), MID, (i - 2) * .1, .78, -.27, 0, -.16); p(bx(.5, .06, .44), fab('#5e2226'), 0, .49, 0); },
    barrels(p) { for (const [x, z] of [[-.42, .12], [.4, .2]]) { p(cyl(.3, .34, .5, 16), MID, x, .78, z); p(cyl(.34, .3, .5, 16), MID, x, .28, z); for (const y of [.12, .5, .94]) p(cyl(.345, .345, .05, 16), iron, x, y, z); } }
  };
  return make;
}
