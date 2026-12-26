// The people he keeps. The family helps. The servants are bound: they call out when they see you walk, until you free them.
// Everyone has a few rooms that suit them, and a few places in each room. Each night picks one place, so no two nights are the same.
const HAUNTS = {
  kaveri: { arms: 'hold', sewing: [[5.6, 24.7], [4.4, 28.2], [8.4, 25]], landing: [[12.2, 35.4], [17.2, 35.2]], pantry: [[26.2, 8.3], [23.6, 9.4]], bedroom: [[22.4, 32], [25, 35.4]] },
  anthony: { arms: 'hold', kitchen: [[26.2, 2.3], [22.6, 5.4], [25.8, 5.6]], pantry: [[23.8, 8.4], [25.4, 8.2]], dining: [[12.6, 1.8], [18.4, 5.6], [13.4, 6.4]] },
  selvam: { nursery: [[6.2, 35.6], [3, 34.6]], landing: [[17, 30.9], [13, 31.4]], drawing: [[7.4, 15], [3.4, 12.2]], dining: [[18.4, 5.4], [11.8, 4.4]] },
  adela: { bedroom: [[23.4, 29.4], [22, 34.6]], drawing: [[4.8, 12.4], [6.4, 16.2]], sewing: [[6, 28.4], [2.6, 24.8]], hall: [[18, 13], [12, 12.6]] },
  elsie: { nursery: [[5.4, 32.2], [8.2, 35]], sewing: [[8.4, 28.4], [5.2, 24.8]], landing: [[18, 34.4], [12.4, 30.4]], hall: [[16.2, 9.8], [12, 16.4]], counting: [[6.8, 5], [2.4, 8]] }
}, BOUND = ['kaveri', 'anthony', 'selvam'], KIN = ['adela', 'elsie'], POSTS = {};
for (const id in HAUNTS) { POSTS[id] = []; for (const room in HAUNTS[id]) { if (room === 'arms') continue; const r = ROOMS.find(o => o.id === room); for (const [x, z] of HAUNTS[id][room]) POSTS[id].push({ x, z, room, arms: HAUNTS[id].arms, yaw: Math.atan2((r.x0 + r.x1) / 2 - x, (r.z0 + r.z1) / 2 - z) }); } }

class Spirits {
  constructor(g) {
    this.g = g; this.m = {}; for (const id of ['kaveri', 'anthony', 'selvam', 'adela', 'elsie']) { const m = this.m[id] = CAST[id](); g.scene.add(m.root); m.root.visible = false; }
    this.light = new THREE.PointLight(0x8fd0ff, 0, 5, 1.6); g.scene.add(this.light); this.reset();
  }
  reset() {
    this.place(this.draw()); this.call = 0; this.watch = 0; this.show = null; this.next = 14; this.row = false; this.seen = {}; for (const id in this.m) { this.m[id].root.visible = false; this.tint(id, false); }
  }
  // A new room for everyone: never the room they had last time, and never two people in one room.
  draw() {
    const last = this.post ? this.where() : {}; for (;;) { const out = {}, rooms = []; for (const id in POSTS) { const l = POSTS[id].filter(p => p.room !== last[id] && !rooms.includes(p.room)); if (!l.length) break; const some = [...new Set(l.map(p => p.room))], room = some[Math.random() * some.length | 0], q = l.filter(p => p.room === room); out[id] = POSTS[id].indexOf(q[Math.random() * q.length | 0]); rooms.push(room); } if (rooms.length === 5) return out; }
  }
  where() { const w = {}; for (const id in this.pick) w[id] = POSTS[id][this.pick[id]].room; return w; }
  // Where someone is now, for a photo.
  of(id) { return this.post[id] || this.kin[id]; }
  // Where each of them stands tonight, as numbers, so that every player's house agrees.
  place(pick) { const p = {}, key = JSON.stringify(pick); if (key === this.key && !this.moved) return; this.key = key; this.moved = false; for (const id in POSTS) p[id] = Math.max(0, Math.min(POSTS[id].length - 1, pick[id] | 0)); this.pick = p; this.post = {}; this.kin = {}; for (const id in p) (BOUND.includes(id) ? this.post : this.kin)[id] = POSTS[id][p[id]]; }
  tint(id, free) { if (!STORY.servants[id]) return; for (const k of this.m[id].mats) { k.emissive.copy(lin(free ? '#c98a3a' : '#7b8a6a')); k.emissiveIntensity = free ? .4 : .26; } }
  at(id, x, z, yaw) { const r = this.m[id].root, w = toWorld(x, z); r.position.set(w.x, w.y, w.z); r.rotation.y = yaw; r.visible = true; }
  begin() { for (const id in this.post) { const p = this.post[id]; this.at(id, p.x, p.z, p.yaw); } for (const id of KIN) { const p = this.kin[id]; this.at(id, p.x, p.z, p.yaw); this.seen[id] = 1; this.fade(id, 1); } }
  fade(id, a) { for (const k of this.m[id].mats) k.opacity = .8 * a; }

  update(dt) {
    const { S, P, master, world, sound, toast } = this.g, t = this.g.time(), here = roomAt(P.x, P.z); this.call -= dt; let near = null, nd = 5;
    for (const id in this.post) {
      const p = this.post[id], m = this.m[id], free = S().freed.includes(id), d = isUp(p.z) === isUp(P.z) ? Math.hypot(P.x - p.x, P.z - p.z) : 99; if (d > 14) continue; let a = Math.atan2(P.x - p.x, P.z - p.z) - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
      const calling = this.call > 11 && this.who === id; posePerson(m, dt, calling ? 'point' : p.arms || 'rest', d < 6 ? a : 0, t + p.x); if (calling) m.root.rotation.y += (p.yaw + a - m.root.rotation.y) * dt * 5; else m.root.rotation.y += (p.yaw - m.root.rotation.y) * dt * 2;
      if (d < nd) { nd = d; near = [p, free ? 0xffb060 : 0x9fc7a0]; }
      if (free || S().phase !== 'night' || !this.g.alone()) continue;
      if (here && roomAt(p.x, p.z) === here && !S().seen.bound) { S().seen.bound = true; toast('The servants must obey him. Crouch when you are near them, or they will shout.', 6); }
      if (d < 5.5 && !P.hidden && P.moving > 0 && !P.crouch && this.call <= 0 && world.clear(p.x, p.z, P.x, P.z, 1.5, null, true)) { if ((this.watch += dt) > .7) { this.watch = 0; this.call = 3; this.g.tattle(id); } }
    }
    // His wife and daughter wait in their places until someone takes their photo. After that they come and go, and show the way.
    for (const id of KIN) {
      if (S().phase !== 'night' || (this.show && this.show.id === id)) continue; const p = this.kin[id], m = this.m[id], was = this.seen[id] || 0, a = this.seen[id] = Math.max(0, Math.min(1, was + (S().shots.includes(id) ? -dt * .7 : dt)));
      if (a <= 0) { if (was > 0) m.root.visible = false; continue; } this.at(id, p.x, p.z, p.yaw); this.fade(id, a); const d = isUp(p.z) === isUp(P.z) ? Math.hypot(P.x - p.x, P.z - p.z) : 99; let q = Math.atan2(P.x - p.x, P.z - p.z) - p.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); posePerson(m, dt, 'rest', d < 6 ? q : 0, t + p.x); if (d < nd) { nd = d; near = [p, 0x8fd0ff]; }
    }
    this.watch = Math.max(0, this.watch - dt * .3); this.guide(dt, t); if (this.show && this.show.a > .1) { const w = this.show; near = [w, 0x8fd0ff]; }
    if (near) { const w = toWorld(near[0].x, near[0].z); this.light.position.set(w.x, w.y + 1.3, w.z); this.light.color.set(near[1]); } this.light.intensity += ((near ? .85 : 0) - this.light.intensity) * Math.min(1, dt * 4);
  }
  // Adela or Elsie appears a little way ahead on the route to the next thing that matters, and points.
  guide(dt, t) {
    const { P, master, world, S, sound } = this.g, s = this.show;
    if (s) {
      s.t += dt; const d = gap(P.x, P.z, s.x, s.z), leave = s.t > 13 || (d < 1.2 && s.t > 2) || gap(master.x, master.z, s.x, s.z) < 5.5; s.a += ((leave || s.out ? 0 : 1) - s.a) * Math.min(1, dt * 2.2); if (leave) s.out = true; posePerson(this.m[s.id], dt, 'point', 0, t); this.fade(s.id, s.a);
      if (s.out && s.a < .04) { this.m[s.id].root.visible = false; this.show = null; this.next = 26 + Math.random() * 20; } return;
    }
    if (S().phase !== 'night' || (this.next -= dt) > 0 || P.hidden || master.state === 'hunt' || gap(P.x, P.z, master.x, master.z) < 7) return;
    const free = KIN.filter(id => S().shots.includes(id) && !(this.seen[id] > 0)); if (!free.length) { this.next = 4; return; } const o = this.g.objective(); if (!o || o.x === undefined) return; const path = world.path(P.x, P.z, o.x, o.z); if (!path) { this.next = 5; return; }
    let i = Math.min(path.length - 1, 8), q = path[i]; while (i > 3 && (isUp(q.z) !== isUp(P.z) || heightAt(q.x, q.z) % FLOOR_Y > .01 || !world.clear(P.x, P.z, q.x, q.z, 1.5, null, true))) q = path[--i]; if (Math.hypot(q.x - P.x, q.z - P.z) < 1.4 && path.length > 6) { this.next = 3; return; }
    const n = path[Math.min(path.length - 1, i + 4)], to = i >= path.length - 2 ? o : isUp(n.z) === isUp(q.z) ? n : { x: q.x, z: q.z - 1 }, id = free.includes(o.who) ? o.who : free[Math.random() * free.length | 0]; this.show = { id, x: q.x, z: q.z, t: 0, a: 0 }; this.at(id, q.x, q.z, Math.atan2(to.x - q.x, to.z - q.z)); this.fade(id, 0); sound.free(); this.g.guided();
  }
  // The three of them close round him.
  gather(x, z) { this.moved = true; ['kaveri', 'anthony', 'selvam'].forEach((id, i) => { const a = i * 2.09 + 1, px = x + Math.sin(a) * .95, pz = z + Math.cos(a) * .95; this.at(id, px, pz, Math.atan2(x - px, z - pz)); this.post[id] = { x: px, z: pz, yaw: Math.atan2(x - px, z - pz), arms: 'raise' }; }); }
  // Everyone in a line, for the photograph.
  lineup(master, visitor) { const row = [['anthony', 12.6], ['kaveri', 13.4], ['selvam', 14.1], ['adela', 16], ['elsie', 16.65]]; for (const [id, x] of row) { this.at(id, x, 12.2, 0); this.fade(id, 1.2); posePerson(this.m[id], 1, 'rest'); } visitor.root.visible = true; visitor.beam.visible = visitor.bulb.visible = false; visitor.root.position.set(17.5, 0, 12.3); visitor.root.rotation.y = 0; posePerson(visitor, 1, 'rest'); this.light.intensity = 0; }
}
