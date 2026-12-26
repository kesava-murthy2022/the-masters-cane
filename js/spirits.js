// The people he keeps. The family helps. The servants are bound: they call out when they see you walk, until you free them.
const POSTS = { kaveri: [{ x: 5.6, z: 24.7, yaw: .5, arms: 'hold', room: 'sewing' }, { x: 12.2, z: 35.4, yaw: .9, arms: 'hold', room: 'landing' }, { x: 26.2, z: 8.3, yaw: -1.2, arms: 'hold', room: 'pantry' }], anthony: [{ x: 26.2, z: 2.3, yaw: -1.1, arms: 'hold', room: 'kitchen' }, { x: 22.6, z: 5.4, yaw: .8, arms: 'hold', room: 'kitchen' }], selvam: [{ x: 6.2, z: 35.6, yaw: 2.4, room: 'nursery' }, { x: 17, z: 30.9, yaw: -.7, room: 'landing' }, { x: 7.4, z: 15, yaw: -.6, room: 'drawing' }, { x: 18.4, z: 5.4, yaw: -1.2, room: 'dining' }] };

class Spirits {
  constructor(g) {
    this.g = g; this.m = {}; for (const id of ['kaveri', 'anthony', 'selvam', 'adela', 'elsie']) { const m = this.m[id] = CAST[id](); g.scene.add(m.root); m.root.visible = false; }
    this.light = new THREE.PointLight(0x8fd0ff, 0, 5, 1.6); g.scene.add(this.light); this.reset();
  }
  reset() {
    this.place({ kaveri: Math.random() * 3 | 0, anthony: Math.random() * 2 | 0, selvam: Math.random() * 4 | 0 }); this.call = 0; this.watch = 0; this.show = null; this.next = 14; this.row = false; for (const id in this.m) { this.m[id].root.visible = false; this.tint(id, false); }
  }
  // Where each of them stands tonight, as numbers, so that every player's house agrees.
  place(pick) { const p = {}, key = JSON.stringify(pick); if (key === this.key && !this.moved) return; this.key = key; this.moved = false; for (const id in POSTS) p[id] = Math.max(0, Math.min(POSTS[id].length - 1, pick[id] | 0)); this.pick = p; this.post = {}; for (const id in p) this.post[id] = POSTS[id][p[id]]; }
  tint(id, free) { if (!STORY.servants[id]) return; for (const k of this.m[id].mats) { k.emissive.copy(lin(free ? '#c98a3a' : '#7b8a6a')); k.emissiveIntensity = free ? .4 : .26; } }
  at(id, x, z, yaw) { const r = this.m[id].root, w = toWorld(x, z); r.position.set(w.x, w.y, w.z); r.rotation.y = yaw; r.visible = true; }
  begin() { for (const id in this.post) { const p = this.post[id]; this.at(id, p.x, p.z, p.yaw); } }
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
    const o = this.g.objective(); if (!o || o.x === undefined) return; const path = world.path(P.x, P.z, o.x, o.z); if (!path) { this.next = 5; return; }
    let i = Math.min(path.length - 1, 8), q = path[i]; while (i > 3 && (isUp(q.z) !== isUp(P.z) || heightAt(q.x, q.z) % FLOOR_Y > .01 || !world.clear(P.x, P.z, q.x, q.z, 1.5, null, true))) q = path[--i]; if (Math.hypot(q.x - P.x, q.z - P.z) < 1.4 && path.length > 6) { this.next = 3; return; }
    const n = path[Math.min(path.length - 1, i + 4)], to = i >= path.length - 2 ? o : isUp(n.z) === isUp(q.z) ? n : { x: q.x, z: q.z - 1 }, id = o.who || (Math.random() < .5 ? 'elsie' : 'adela'); this.show = { id, x: q.x, z: q.z, t: 0, a: 0 }; this.at(id, q.x, q.z, Math.atan2(to.x - q.x, to.z - q.z)); this.fade(id, 0); sound.free(); this.g.guided();
  }
  // The three of them close round him.
  gather(x, z) { this.moved = true; ['kaveri', 'anthony', 'selvam'].forEach((id, i) => { const a = i * 2.09 + 1, px = x + Math.sin(a) * .95, pz = z + Math.cos(a) * .95; this.at(id, px, pz, Math.atan2(x - px, z - pz)); this.post[id] = { x: px, z: pz, yaw: Math.atan2(x - px, z - pz), arms: 'raise' }; }); }
  // Everyone in a line, for the photograph.
  lineup(master, visitor) { const row = [['anthony', 12.6], ['kaveri', 13.4], ['selvam', 14.1], ['adela', 16], ['elsie', 16.65]]; for (const [id, x] of row) { this.at(id, x, 12.2, 0); this.fade(id, 1.2); posePerson(this.m[id], 1, 'rest'); } visitor.root.visible = true; visitor.beam.visible = visitor.bulb.visible = false; visitor.root.position.set(17.5, 0, 12.3); visitor.root.rotation.y = 0; posePerson(visitor, 1, 'rest'); this.light.intensity = 0; }
}
