// Silas Crewe, the clerk. The Master feels people who move. Crewe finds people who do not.
// If somebody stays in one place too long he comes to write their name down, and the Master reads it.
class Clerk {
  constructor(world, model, on) { this.world = world; this.m = model; this.on = on; this.reset(); }
  reset() { Object.assign(this, { x: 7.2, z: 5.2, yaw: 0, state: 'gone', wait: 0, path: null, i: 0, mark: null, ink: 0, t: 0, repath: 0, penT: 0, a: 0, rest: 20 }); this.m.root.visible = false; }
  begin() { this.state = 'wait'; this.wait = 6; this.on.arrive(); }
  go(x, z) { this.path = this.world.path(this.x, this.z, x, z); this.i = 1; return !!this.path; }
  arrived() { return !this.path || this.i >= this.path.length; }
  // Seconds a player has stayed within a couple of steps of one spot.
  static idle(p, dt) { if (!p.spot || gap(p.x, p.z, p.spot.x, p.spot.z) > 2.6) p.spot = { x: p.x, z: p.z, t: 0 }; else p.spot.t += dt; return p.spot.t; }
  update(dt, crew, slow) {
    this.t += dt; if (this.state === 'gone') return; const limit = slow ? 42 : 27; let speed = 0;
    for (const p of crew) Clerk.idle(p, dt);
    if (this.state === 'wait') { this.a += (0 - this.a) * Math.min(1, dt * 2); if ((this.wait -= dt) <= 0) { const p = crew.filter(q => q.spot.t > limit).sort((a, b) => b.spot.t - a.spot.t)[0]; if (p) this.come(p); } }
    else if (this.state === 'come') {
      const p = this.mark; if (!crew.includes(p) || p.spot.t < 1.5) { this.leave(5); return; } this.a += (1 - this.a) * Math.min(1, dt * 1.5); speed = 1.05; if ((this.repath -= dt) <= 0) { this.repath = .8; if (!this.go(p.x, p.z)) return this.leave(8); }
      const d = gap(p.x, p.z, this.x, this.z); if (d < 2.2 || (this.arrived() && d < 3)) { this.state = 'write'; this.ink = 0; this.on.write(p); }
    } else if (this.state === 'write') {
      const p = this.mark; if (!crew.includes(p) || gap(p.x, p.z, this.x, this.z) > 3.6) { this.on.missed(p); this.leave(16); return; } this.turn(Math.atan2(p.x - this.x, p.z - this.z), dt * 3); this.ink += dt / 4.2; if (this.ink >= 1) { this.on.named(p); p.spot = null; this.leave(38); return; }
    }
    if ((this.penT -= dt) <= 0 && this.state !== 'wait') { this.penT = this.state === 'write' ? .5 : 1.1; this.on.pen(this.state === 'write'); }
    this.move(dt, speed); this.place(dt, speed);
  }
  // He starts from a doorway a room or so away, never right beside you.
  come(p) {
    const from = PATROL.filter(q => { const d = gap(q[0], q[1], p.x, p.z); return isUp(q[1]) === isUp(p.z) && d > 6.5 && d < 15; }).sort(() => Math.random() - .5); for (const q of from) { this.x = q[0]; this.z = q[1]; if (this.go(p.x, p.z)) { this.mark = p; this.state = 'come'; this.on.coming(p); return; } } this.wait = 5;
  }
  leave(secs) { this.state = 'wait'; this.wait = secs; this.mark = null; this.path = null; this.ink = 0; this.place(0, 0); }
  turn(to, k) { let a = to - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.yaw += Math.max(-k, Math.min(k, a)); }
  // He walks through closed doors, but not locked ones.
  move(dt, speed) {
    let left = speed * dt; while (left > 0 && !this.arrived()) { if (Math.abs(this.path[this.i].z - this.z) > 10) this.z += this.path[this.i].z > this.z ? UP : -UP; const n = this.path[this.i], dx = n.x - this.x, dz = n.z - this.z, l = Math.hypot(dx, dz); if (l < .02) { this.i++; continue; } this.turn(Math.atan2(dx, dz), dt * 4); const s = Math.min(l, left); this.x += dx / l * s; this.z += dz / l * s; left -= s; if (s === l) this.i++; }
  }
  follow(dt, to) { this.t += dt; const jump = isUp(to.z) !== isUp(this.z) || Math.hypot(to.x - this.x, to.z - this.z) > 3, k = jump ? 1 : Math.min(1, dt * 11); this.x += (to.x - this.x) * k; this.z += (to.z - this.z) * k; this.turn(to.yaw, dt * 9); this.state = to.state; this.ink = to.ink; this.a += ((to.state === 'come' || to.state === 'write' ? 1 : 0) - this.a) * Math.min(1, dt * 2); this.place(dt, to.state === 'come' ? 1 : 0); }
  place(dt, speed) {
    const m = this.m, w = toWorld(this.x, this.z), t = this.t, k = Math.min(1, dt * 6), mix = (o, a, v) => { o[a] += (v - o[a]) * k; }; m.root.visible = this.a > .03; m.root.position.set(w.x, w.y, w.z); m.root.rotation.y = this.yaw; for (const q of m.mats) { q.transparent = this.a < .97; q.opacity = Math.min(1, this.a * 1.03); }
    m.body.rotation.x = .16; m.body.rotation.z = Math.sin(t * 2.1) * .02; m.head.rotation.x = this.state === 'write' ? .5 - Math.max(0, Math.sin(t * 1.6)) * .5 : .3; m.head.rotation.z = Math.sin(t * .7) * .12;
    if (m.hand) { const w = this.state === 'write' ? 1 : .25; m.hand.position.x = m.hand.userData.at[0] + (Math.sin(t * 5) * .012 + Math.sin(t * 23) * .003) * w; m.hand.position.y = m.hand.userData.at[1] + Math.sin(t * 19) * .005 * w; }
    mix(m.L.rotation, 'x', -.55); mix(m.L.fore.rotation, 'x', -1.05); m.L.rotation.z = -.12; mix(m.R.rotation, 'x', -.7); mix(m.R.fore.rotation, 'x', -1.1 + (this.state === 'write' ? Math.sin(t * 23) * .07 : 0)); m.R.rotation.z = .18 + (this.state === 'write' ? Math.sin(t * 5) * .05 : 0); gait(m, dt, speed, t, .55);
  }
}
