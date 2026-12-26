// Plays the game by script with the real controls: walks with the keys, turns, aims, and presses use.
// Load it from the console on a local copy. It is not part of the game.
window.T = {
  log: [], frozen: true, evade: false,
  setup() { document.getElementById('view').requestPointerLock = null; Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); const G = GAME; if (!T.real) T.real = G.master.update; G.master.update = function (...a) { if (!T.frozen) return T.real.apply(this, a); }; },
  tick(n = 1, dt = 1 / 30) { for (let i = 0; i < n; i++) GAME.update(dt); },
  start() { T.setup(); GAME.opt.few = true; GAME.begin(); GAME.closePanel(); },
  clearPanel() { if (GAME.state === 'panel') GAME.closePanel(); },
  turnTo(x, z) { const P = GAME.P; P.yaw = Math.atan2(-(x - P.x), -(z - P.z)); },
  // Walk to a point. Returns true on arrival.
  go(x, z, { run = false, near = .35, max = 1500 } = {}) {
    const G = GAME, P = G.P, W = G.world; T.clearPanel(); if (P.hidden) G.use(); let path = W.path(P.x, P.z, x, z); if (!path) return T.fail(`no path to ${x},${z} from ${P.x.toFixed(1)},${P.z.toFixed(1)}`);
    let i = 1, stuck = 0; G.keys.ShiftLeft = run;
    for (let n = 0; n < max; n++) {
      if (G.state !== 'play') { G.keys.KeyW = false; return G.state === 'caught' || G.state === 'ending' ? false : (T.clearPanel(), T.go(x, z, { run, near, max: max - n })); }
      while (i < path.length && Math.hypot(path[i].x - P.x, path[i].z - P.z) < .3) i++;
      if (Math.hypot(x - P.x, z - P.z) < near || i >= path.length) break; const q = path[i]; let tz = q.z; if (Math.abs(q.z - P.z) > 10) tz += q.z > P.z ? -20 : 20;
      const d = W.doors.find(d => !d.open && !d.lock && Math.hypot(d.x - P.x, d.z - P.z) < 1.5 && path.slice(i, i + 5).some(q => Math.hypot(q.x - d.x, q.z - d.z) < .8)); if (d) { G.things.find(o => o.door === d).use(); }
      T.turnTo(q.x, tz); P.pitch = 0; G.keys.KeyW = true; const ox = P.x, oz = P.z; T.tick(); if (Math.hypot(P.x - ox, P.z - oz) < .01) { if (++stuck > 40) { G.keys.KeyW = false; return T.fail(`stuck at ${P.x.toFixed(2)},${P.z.toFixed(2)} going to ${x},${z}`); } } else stuck = 0;
    }
    G.keys.KeyW = G.keys.ShiftLeft = false; return true;
  },
  thing(id) { return GAME.things.find(o => o.id === id); },
  // Walk up to a thing, aim at it and use it.
  use(id, o = T.thing(id)) {
    const G = GAME, P = G.P, W = G.world; if (!o) return T.fail('no thing ' + id); T.clearPanel(); G.findFocus();
    const spots = []; for (const r of [.7, .95, 1.2, 1.5]) for (let a = 0; a < 16; a++) { const x = o.x + Math.sin(a * .3927) * r, z = o.z + Math.cos(a * .3927) * r, c = W.cell(x, z); if (c && Math.hypot((c[0] + .5) * .5 - x, (c[1] + .5) * .5 - z) < .36 && W.clear(x, z, x + (o.x - x) * .93, z + (o.z - z) * .93, 1, o.door || null, true)) spots.push([Math.hypot(x - P.x, z - P.z), x, z]); } spots.sort((a, b) => a[0] - b[0]);
    for (const [, x, z] of spots.slice(0, 14)) { const n = T.log.length; if (!T.go(x, z)) { if (G.state !== 'play') return false; T.log.length = n; continue; } T.turnTo(o.x, o.z); for (let k = 0; k < 12; k++) T.tick(); P.pitch = Math.atan2(o.y - P.y, Math.hypot(o.x - P.x, o.z - P.z)); G.findFocus(); if (G.focus === o) { G.use(); return true; } }
    return T.fail(`could not aim at ${o.id} (${spots.length} spots, focus ${G.focus && G.focus.id})`);
  },
  fail(s) { T.log.push(s); return false; },
  equip(cams = ['hall', 'dining', 'drawing', 'landing', 'nursery'], readers = ['kitchen', 'counting', 'bedroom']) { for (const r of cams) T.use('camera-' + r); for (const r of readers) T.use('reader-' + r); },
  toNight() { T.use('clock'); if (GAME.state === 'panel') GAME.midnight(); T.tick(13 * 30); return GAME.S.phase; },
  // Take every photo that is still needed: walk to each ghost and use the camera, then call the Master with a noise and hide.
  photos() {
    const G = GAME, out = []; for (const id of G.PEOPLE.slice(1)) { if (G.full() || G.S.shots.includes(id)) { out.push(`${id}: ${G.S.where[id]}`); continue; } const ok = T.use('photo-' + id); T.tick(3); out.push(`${id}: by hand ${ok}, ${G.S.shots.includes(id)}`); }
    if (!G.full() && !G.S.shots.includes('master')) { const id = Object.keys(G.LURES).find(k => G.S.cams.some(c => c.room === G.LURES[k].room)), q = G.LURES[id]; if (!T.use(id)) return out + ' could not use ' + id; const h = G.things.filter(o => o.id === 'hide' && Math.abs(o.z - q.z) < 10).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0], ok = T.use('hide', h); T.frozen = false; let i = 0; for (; i < 2700 && !G.S.shots.includes('master') && G.state === 'play'; i++) T.tick(); out.push(`master: ${id}, hid ${ok}, photo ${G.S.shots.includes('master')} after ${(i / 30).toFixed(0)}s, ${G.state}`); T.frozen = true; if (G.state === 'caught') T.tick(120); T.clearPanel(); }
    return out.join('\n');
  },
  // Walk to the main door, watch it vanish, then help one servant and leave with the key.
  escape(id = 'selvam') {
    const G = GAME, S = G.S, how = { kaveri: ['strongbox', () => G.number(S.code)], selvam: ['dolls', () => G.put(G.spirits.post.selvam.room)], anthony: ['bells', () => T.ring()] }[id], out = []; T.go(15, 15.4); T.tick(5); out.push('gone ' + S.gone + ', keyhole ' + G.keyhole.visible); out.push(G.objective().text); T.use(id); T.clearPanel(); out.push('asked ' + S.asked + ': ' + G.objective().text); T.use(how[0]); how[1](); T.clearPanel(); out.push('items ' + Object.keys(S.items).filter(k => S.items[k]) + ': ' + G.objective().text); T.use(id); T.clearPanel(); out.push('key ' + !!S.items.key + ': ' + G.objective().text); return out.join('\n');
  },
  // Free all three in the order the notebook gives.
  solve(stop = 99) {
    const G = GAME, S = G.S, steps = [['ledger'], ['strongbox', () => G.number(S.code)], ['kaveri'], ['letter'], ['dolls', () => G.put(G.spirits.post.selvam.room)], ['selvam'], ['menu'], ['bells', () => T.ring()], ['anthony'], ['bond'], ...S.picks.map(q => [q])];
    for (const [id, then] of steps.slice(0, stop)) { if (!T.use(id)) return false; if (then) then(); T.tick(3); T.clearPanel(); } return true;
  },
  ring() { const names = [...document.querySelectorAll('[data-bell]')].map(b => b.textContent); for (const b of [...GAME.S.bells]) GAME.bell(names.indexOf(b)); },
  report() { const S = GAME.S; return JSON.stringify({ state: GAME.state, phase: S.phase, over: S.over, min: Math.round(S.min), clues: S.clues, freed: S.freed, caught: S.caught, log: T.log.splice(0) }); }
};
