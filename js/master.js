// The Master. He walks his house at night, and he feels it through his cane.
// He hunts one player at a time (this.prey), but he can see, hear and feel all of them.
// walk -> listen (silence) -> hear -> hunt -> search -> walk. Every tap sends a ring over the floor.
const TUNE = {
  hunted:  { walk: 1.15, quick: 1.9, hunt: 3.2, hear: 1, sight: 9.5, notice: 1, ring: 8.5, night: 900 },
  explore: { walk: .9, quick: 1.35, hunt: 2.35, hear: .6, sight: 7, notice: .5, ring: 6, night: 1320 },
  merciless: { walk: 1.35, quick: 2.2, hunt: 3.5, hear: 1.3, sight: 11.5, notice: 1.6, ring: 10.5, night: 780 }
};

class Master {
  constructor(world, model, on) { this.world = world; this.m = model; this.on = on; this.tune = TUNE.hunted; this.reset(23.4, 34); }
  reset(x, z, rest = 8) { Object.assign(this, { x, z, yaw: Math.PI, state: 'rest', wait: rest, puppet: false, path: null, i: 0, seen: 0, lost: 0, repath: 0, doorWait: 0, leads: [], prey: null, last: null, t: 0, recent: [], tapT: 1, tapA: 9, held: 0, grab: false, face: 0, goal: null }); this.place(0); }
  go(x, z) { this.path = this.world.path(this.x, this.z, x, z); this.i = 1; return !!this.path; }
  get away() { return this.state === 'still' || this.state === 'held' || this.state === 'gone'; }
  get knowsHide() { return !!(this.prey && this.prey.known); }
  arrived() { return !this.path || this.i >= this.path.length; }

  hear(x, z, r) {
    if (this.away || this.state === 'hunt' || this.state === 'called') return false;
    const q = r * this.tune.hear * (this.state === 'listen' ? 1.9 : 1) * (this.world.clear(this.x, this.z, x, z, 1.5, null, true) ? 1 : .72);
    if (gap(x, z, this.x, this.z) > q || !this.go(x, z)) return false;
    if (this.state !== 'hear') this.on.alert(); this.state = 'hear'; return true;
  }
  // One of his rings touched you while you were moving.
  feel(p) {
    if (this.away || this.state === 'hunt' || this.state === 'called') return; const d = gap(p.x, p.z, this.x, this.z);
    if (d < 5 && this.world.clear(this.x, this.z, p.x, p.z, 1.5, null, true)) this.hunt(p); else if (this.go(p.x, p.z)) { this.state = 'hear'; this.on.felt(p); }
  }
  call(x, z, how = 'called') { if (this.away || !this.go(x, z)) return false; this.state = how; return true; }
  hunt(p) { this.prey = p; p.sensed = 1; this.state = 'hunt'; this.seen = 1; this.repath = 0; this.lost = 0; this.wait = .5; this.last = { x: p.x, z: p.z }; this.on.spotted(p); }
  canSee(p, dark) {
    if (p.hidden) return false; const dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz); if (d > (dark ? 1.7 : this.tune.sight * (p.crouch ? .7 : 1))) return false;
    let a = Math.atan2(dx, dz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > (this.state === 'hunt' ? 1.75 : 1) && d > 1.1) return false;
    return this.world.clear(this.x, this.z, p.x, p.z, p.crouch ? .75 : 1.45);
  }
  search(from) { this.leads = PATROL.filter(([x, z]) => Math.hypot(x - from.x, z - from.z) < 7.5).sort(() => Math.random() - .5).slice(0, 2); this.state = 'search'; this.wait = 1.4; this.path = null; }
  wander(p) {
    const list = PATROL.filter(q => !this.recent.includes(q)).map(q => [Math.random() * 15 + gap(q[0], q[1], p.x, p.z) * .5, q]).sort((a, b) => a[0] - b[0]);
    for (const [, q] of list) if (this.go(...q)) { this.recent = [...this.recent, q].slice(-5); this.state = 'walk'; return; } this.state = 'rest'; this.wait = 2;
  }
  // crew: everyone he could catch. dark(p) says whether the lamps are out where they stand.
  update(dt, crew, dark) {
    this.t += dt; this.tapA += dt; if (this.away) { this.place(dt); return; }
    const near = q => Math.hypot(q.x - this.x, q.z - this.z); let p = null, best = -1, seesAny = false;
    for (const q of crew) {
      const s = q.seen = this.canSee(q, dark(q)), d = near(q); q.sensed = q.sensed || 0;
      if (s) q.sensed = Math.min(1, q.sensed + dt * this.tune.notice * (d < 2.5 ? 5 : d < 5 ? 2.2 : 1.2) * (q.crouch ? .7 : 1) * (q.moving > 0 || d < 1.6 ? 1 : d < 2.5 ? .3 : .14)); else q.sensed = Math.max(0, q.sensed - dt * .45);
      const score = q.sensed * 10 - d * .1; if (s) seesAny = true; if (!p || score > best) { p = q; best = score; }
    }
    if (!p) { this.prey = null; if (this.state === 'hunt') this.search(this); p = { x: this.x + 9, z: this.z, hidden: true, sensed: 0 }; }
    if (this.state === 'hunt') {
      const old = this.prey; if (!old || !crew.includes(old)) { if (p.seen) this.prey = p; else if (this.state === 'hunt') { this.prey = null; this.search(this); } }
      else { const other = crew.find(q => q !== old && q.seen && q.sensed >= 1 && (!old.seen || near(q) < near(old) * .55)); if (other) { this.prey = other; this.lost = 0; this.on.spotted(other); } }
      if (this.prey) p = this.prey;
    }
    const sees = !!p.seen, d = near(p), isDark = dark(p); this.seen = p.sensed; if (sees && p.sensed >= 1 && this.state !== 'hunt') this.hunt(p);
    let speed = 0; const st = this.state;
    if (st === 'hunt') {
      speed = this.tune.hunt; if (sees) { this.lost = 0; this.last = { x: p.x, z: p.z }; } else this.lost += dt; if (!sees && !p.hidden && this.lost < (isDark ? .5 : 1.3)) this.last = { x: p.x, z: p.z };
      if ((this.repath -= dt) <= 0 && this.last) { this.go(this.last.x, this.last.z); this.repath = .3 + Math.random() * .1; }
      const reach = p.hidden ? (this.knowsHide ? 1.6 : 0) : this.arrived() ? 1.9 : 1; if (d < reach && (p.hidden || this.world.clear(this.x, this.z, p.x, p.z, 1.5, null, true))) { this.state = 'still'; this.on.caught(p); return; }
      if (!sees && this.lost > 1.3 && this.arrived() && !this.knowsHide) this.search(this.last || this); if (this.lost > 9) this.search(this); if (this.state === 'hunt') p.sensed = Math.max(p.sensed, .6);
    } else if (st === 'called' || st === 'hear') { speed = this.tune.quick; if (this.arrived()) { if (st === 'called') this.on.came(); if (this.state === st) this.search(this); } }
    else if (st === 'walk') { speed = this.tune.walk; if (this.arrived()) { const q = Math.random() < .5; this.state = q ? 'listen' : 'rest'; this.wait = q ? 3.6 : 1.5 + Math.random() * 2; if (q) this.on.silent(); } }
    else if (st === 'rest' || st === 'listen') { this.path = null; if ((this.wait -= dt) <= 0) this.wander(p); }
    else if (st === 'search') { speed = this.tune.quick; if (this.arrived() && (this.wait -= dt) <= 0) { const n = this.leads.shift(); this.wait = 1.7; if (!n) { this.state = 'listen'; this.wait = 2.6; this.on.silent(); } else if (!this.go(...n)) this.path = null; } }
    if (this.state === 'hunt' && this.wait > 0) { this.wait -= dt; speed = 0; }
    if (sees && this.state !== 'hunt' && this.seen > .3) { this.turn(Math.atan2(p.x - this.x, p.z - this.z), dt * 3); speed *= .25; }
    if (this.doorWait > 0) { this.doorWait -= dt; speed = 0; }
    if ((this.tapT -= dt) <= 0 && this.state !== 'listen') { const fast = this.state === 'hunt'; this.tapT = fast ? .36 : speed > this.tune.walk ? .68 : speed ? .98 : 1.7; this.tapA = 0; const w = toWorld(this.x, this.z), s = Math.sin(this.yaw), c = Math.cos(this.yaw); this.on.tap({ x: this.x - c * .31 + s * .57, z: this.z + s * .31 + c * .57, wy: w.y, up: isUp(this.z) }, fast); }
    this.move(dt, speed); this.place(dt, speed);
  }
  turn(to, k) { let a = to - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.yaw += Math.max(-k, Math.min(k, a)); }
  move(dt, speed) {
    if (this.arrived()) { if (this.state !== 'hunt') this.yaw += Math.sin(this.t * .9) * dt * .7; return; } if (!speed) return; let left = speed * dt;
    while (left > 0 && !this.arrived()) {
      if (Math.abs(this.path[this.i].z - this.z) > 10) this.z += this.path[this.i].z > this.z ? UP : -UP;
      const n = this.path[this.i], dx = n.x - this.x, dz = n.z - this.z, l = Math.hypot(dx, dz), door = this.world.doors.find(o => !o.open && Math.hypot(o.x - this.x, o.z - this.z) < .95 && (dx * (o.x - this.x) + dz * (o.z - this.z)) > 0 && this.path.slice(this.i, this.i + 4).some(q => Math.hypot(q.x - o.x, q.z - o.z) < .6));
      if (door) { if (door.lock) { this.path = null; return; } this.on.door(door); this.doorWait = .4; return; } if (l < .02) { this.i++; continue; }
      this.turn(Math.atan2(dx, dz), dt * (this.state === 'hunt' ? 9 : 4.5)); const s = Math.min(l, left); this.x += dx / l * s; this.z += dz / l * s; left -= s; if (s === l) this.i++;
    }
  }
  // On a guest's screen he only follows what the host says.
  follow(dt, to) {
    this.t += dt; this.tapA += dt; const jump = isUp(to.z) !== isUp(this.z) || Math.hypot(to.x - this.x, to.z - this.z) > 3, k = jump ? 1 : Math.min(1, dt * 11), ox = this.x, oz = this.z;
    this.x += (to.x - this.x) * k; this.z += (to.z - this.z) * k; this.turn(to.yaw, dt * 9); this.state = to.state; this.grab = to.grab; this.held = to.held; this.noCane = to.noCane; const v = jump ? 0 : Math.hypot(this.x - ox, this.z - oz) / Math.max(.001, dt); this.pace = (this.pace || 0) + (v - (this.pace || 0)) * Math.min(1, dt * 8); this.place(dt, this.pace > .12 ? this.pace : 0);
  }
  place(dt, speed = 0) {
    const m = this.m, t = this.t, hunt = this.state === 'hunt' || this.grab, k = Math.min(1, dt * 7), mix = (o, a, v) => { o[a] += (v - o[a]) * k; }, w = toWorld(this.x, this.z), pace = this.state === 'hunt' ? .36 : .9, lift = this.held ? 0 : Math.sin(Math.min(1, this.tapA / pace) * Math.PI) * (hunt ? .22 : .13);
    m.root.position.set(w.x, w.y, w.z); m.root.rotation.y = this.yaw; m.body.position.y = speed ? Math.abs(Math.sin(t * speed * 2.4)) * .02 : 0; mix(m.body.rotation, 'x', this.grab ? .3 : hunt ? .2 : .05); m.body.rotation.z = Math.sin(t * (speed ? speed * 2.4 : .8)) * .015;
    m.cane.position.y = lift; m.cane.rotation.x = -.06 - lift * .5; mix(m.R.rotation, 'x', this.grab ? -1.5 : -.62 - lift * 1.4); mix(m.R.fore.rotation, 'x', this.grab ? -.2 : -.42); m.R.rotation.z = -.14; mix(m.L.rotation, 'x', this.grab ? -1.55 : hunt ? -.9 : .1 + Math.sin(t * speed * 2.4) * .12); mix(m.L.fore.rotation, 'x', this.grab ? -.25 : hunt ? -.5 : -.15); m.L.rotation.z = .08; m.cane.visible = !this.grab && !this.noCane;
    mix(m.head.rotation, 'x', this.state === 'listen' ? .3 : hunt ? -.15 : .06); mix(m.head.rotation, 'z', this.state === 'listen' ? .42 : 0); mix(m.head.rotation, 'y', this.state === 'rest' || this.state === 'search' ? Math.sin(t * .9) * .8 : this.face); m.eyes.visible = hunt || this.state === 'hear' || this.stare; m.maw.visible = this.grab; const g = this.grab ? m.openGeo : m.shutGeo; if (m.face.geometry !== g) m.face.geometry = g; gait(m, dt, speed, t, .62);
  }
}
