{
  const $ = id => document.getElementById(id), show = (id, on) => { $(id).hidden = !on; };
  const opt = { bright: 1, vol: .8, sens: 1, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, few: false, mode: 'hunted', rule: false, ears: true, film: false, voice: 1, hold: false, name: '' };
  try { Object.assign(opt, JSON.parse(localStorage.getItem('masters-cane-options') || '{}')); } catch (e) { /* private window */ }
  const saveOpt = () => { try { localStorage.setItem('masters-cane-options', JSON.stringify(opt)); } catch (e) { /* fine without */ } };

  /* ---------- scene ---------- */
  const phone = matchMedia('(pointer: coarse)').matches, renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: !phone, powerPreference: 'high-performance' });
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .04, 60), lens = new THREE.PerspectiveCamera(78, 1, .1, 40); cam.rotation.order = lens.rotation.order = 'YXZ';
  scene.background = new THREE.Color(0x030506); scene.fog = new THREE.Fog(0x05080a, 3, 18); scene.add(cam, lens);
  const hemi = new THREE.HemisphereLight(0x7fa0b0, 0x1c1a16, .3); scene.add(hemi);
  const spot = new THREE.SpotLight(0xe6eeff, 2, 17, .62, .7, 1.2); spot.position.set(.2, -.16, -.1); spot.target.position.set(.02, -.2, -3); spot.castShadow = true; spot.shadow.mapSize.set(phone ? 512 : 1024, phone ? 512 : 1024); spot.shadow.camera.near = .3; spot.shadow.camera.far = 15; spot.shadow.bias = -.0012; spot.shadow.normalBias = .02; cam.add(spot, spot.target);
  const pool = Array.from({ length: phone ? 3 : 5 }, () => { const l = new THREE.PointLight(0xffb066, 0, 9.5, 1.5); l.lamp = null; scene.add(l); return l; });

  const world = new World(), refs = buildHouse(scene, world), him = CAST.master(), pen = CAST.crewe(), visitor = CAST.visitor(); scene.add(him.root, pen.root, visitor.root); visitor.root.visible = false;
  // A figure under a dust sheet. It is in the drawing room when you arrive.
  const sheet = new THREE.Mesh((() => { const g = new THREE.LatheGeometry([[.42, 0], [.36, .3], [.29, .8], [.27, 1.15], [.24, 1.35], [.13, 1.46], [.115, 1.58], [.09, 1.68], [.001, 1.73]].map(q => new THREE.Vector2(...q)), 60), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + Math.sin(Math.atan2(x, z) * 9 + y * 3) * .1 * Math.max(0, 1.4 - y); a.setX(i, x * k); a.setZ(i, z * k * .8); } g.computeVertexNormals(); return g; })(), look(new THREE.MeshStandardMaterial({ map: TEX.cloth(), color: lin('#8d887b'), roughness: 1, side: THREE.DoubleSide }), { only: 'old' })); scene.add(sheet);
  // A glow round every lamp, a soft shadow under everybody, and one of his guests, who only ever appears to you.
  const halo = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: TEX.halo(), size: 1.5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, vertexColors: true, fog: false, toneMapped: false })); { const at = [], c = []; for (const l of LAMPS) { const w = toWorld(l.px, l.pz); at.push(w.x, (isUp(l.z) ? FLOOR_Y : 0) + l.y, w.z); c.push(0, 0, 0); } halo.geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); halo.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); halo.frustumCulled = false; scene.add(halo); }
  const feet = m => { const o = new THREE.Mesh(new THREE.PlaneGeometry(1, .9).rotateX(-Math.PI / 2), refs.under); o.position.y = .026; m.root.add(o); return m; }; feet(him); feet(visitor);
  const shade = CAST.guest(), gloom = new THREE.MeshBasicMaterial({ skinning: true, color: 0x020303, transparent: true, opacity: 0, fog: false }), glare = new THREE.MeshBasicMaterial({ color: lin('#c9d2c4'), transparent: true, opacity: 0, toneMapped: false }); shade.root.traverse(q => { if (q.isMesh) { q.material = gloom; q.castShadow = q.receiveShadow = false; } }); for (const at of shade.eyes) { const e = new THREE.Mesh(new THREE.SphereGeometry(.0065, 8, 6), glare); e.position.set(...at); shade.head.add(e); } shade.root.visible = false; scene.add(shade.root);
  // The salted guest, for the sudden scares. It is shown one frame at a time, so it can never be left standing about.
  const ghoul = CAST.salted(); ghoul.root.visible = false; scene.add(ghoul.root); const loom = (x, y, z, yaw, k = 1) => { ghoul.root.visible = true; ghoul.root.rotation.y = yaw; ghoul.pose(t, k, opt.calm); levelFace(ghoul, x, y, z); };
  const salt = new THREE.Mesh(new THREE.ConeGeometry(.42, .16, 20), new THREE.MeshStandardMaterial({ color: lin('#e6e4da'), roughness: .5 })); salt.visible = false; scene.add(salt);

  /* ---------- your hands: a torch in the right, a reader in the left ---------- */
  const torch = new THREE.Group(), meter = new THREE.Group(), leds = [], ON = ['#3fd07a', '#8fd04a', '#e8c53a', '#ee8a2a', '#ff3b2a'].map(c => new THREE.MeshBasicMaterial({ color: lin(c), toneMapped: false })), OFF = new THREE.MeshBasicMaterial({ color: 0x050a07 }); cam.add(torch, meter);
  {
    const skin = new THREE.MeshStandardMaterial({ color: lin('#7a5540'), roughness: .7 }), wool = new THREE.MeshStandardMaterial({ map: TEX.cloth(), color: lin('#38464c'), roughness: 1 }), V = q => new THREE.Vector3(...q), dark = new THREE.MeshStandardMaterial({ color: lin('#202326'), roughness: .5, metalness: .3 }), pale = new THREE.MeshStandardMaterial({ color: lin('#c9c2a8'), roughness: .6 });
    const ball = (p, at, r, sc = [1, 1, 1], rx = 0) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10).scale(...sc), skin); o.position.set(...at); o.rotation.x = rx; p.add(o); };
    const limb = (p, a, b, r1, r2, m) => { const A = V(a), B = V(b), d = B.clone().sub(A), o = new THREE.Mesh(cyl(r2, r1, d.length(), 16), m); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V([0, 1, 0]), d.normalize()); p.add(o); };
    const finger = (p, pts, r) => { p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), 14, r, 9), skin)); ball(p, pts[pts.length - 1], r * 1.02); ball(p, pts[0], r * 1.12); };
    // A closed hand round a bar along x.
    const fist = g => { [0, 1, 2, 3].forEach(i => { const x = (i - 1.5) * .0185, k = [.94, 1.04, 1, .86][i]; finger(g, [[x, .024, .022], [x, .032 * k, -.004], [x, .017, -.03 * k], [x, -.01, -.027 * k], [x, -.022, -.004]], .0088 * (i === 3 ? .88 : 1)); }); finger(g, [[-.034, .008, .05], [-.039, -.009, .028], [-.027, -.024, .008], [-.008, -.03, -.006]], .0098); ball(g, [.001, .01, .04], .031, [1.22, .66, 1.12], -.12); ball(g, [-.022, -.002, .05], .017, [1, .9, 1.4]); limb(g, [.001, .006, .055], [.012, -.008, .11], .024, .022, skin); limb(g, [.0105, -.006, .1], [.08, -.13, .5], .034, .058, wool); };
    const right = new THREE.Group(); fist(right); right.rotation.set(0, 1.25, 0); torch.add(right); fuse(right);
    const body = new THREE.Group(); body.rotation.x = -Math.PI / 2; torch.add(body); for (const [a, b, l, y] of [[.019, .019, .17, .01], [.034, .02, .05, .115], [.036, .036, .02, .148]]) { const o = new THREE.Mesh(cyl(a, b, l, 18), dark); o.position.y = y; body.add(o); } fuse(body); const lit = new THREE.Mesh(new THREE.CircleGeometry(.031, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf4f8ff, toneMapped: false })); lit.position.y = .1595; body.add(lit);
    const left = new THREE.Group(); fist(left); left.scale.x = -1; left.rotation.set(.15, -.25, Math.PI / 2 - .1); left.position.set(0, -.045, .004); meter.add(left); fuse(left);
    const box = new THREE.Group(); meter.add(box); const put = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); box.add(o); return o; }; put(bx(.062, .16, .026), dark, 0, .015, 0); put(bx(.052, .072, .004), pale, 0, .054, .014); put(cyl(.004, .004, .05, 6), dark, .02, .12, 0); put(bx(.044, .02, .003), dark, 0, .076, .0165); fuse(box);
    for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.0042, 10, 8), OFF); l.position.set(-.018 + i * .009, .046, .0175); meter.add(l); leds.push(l); }
  }

  /* ---------- state ---------- */
  const COLOURS = ['#8fdcf0', '#ffb84d', '#9be37d', '#f08fb4'], EYE = 1.58, LOW = .84, P = { me: true, n: 0, peer: 'me', name: 'You', jailed: false, known: false, sensed: 0, x: 15, z: 16.4, yaw: 0, pitch: 0, y: EYE, crouch: false, hidden: null, breath: 1, tired: false, bob: 0, step: 0, moving: 0 };
  // Everyone in the house tonight. You are always in it. Playing alone, you are your own host.
  const crew = [P]; let coop = false; const isHost = () => !coop || Net.host, who = id => crew.find(p => p.peer === id), nameOf = p => p.me ? 'You' : p.name, esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  let S, state = 'title', t = 0, focus = null, afterPanel = null, scare = 0, heart = 0, toastT = 0, reachT = 0, lastYaw = 0, sway1 = 0, drawn = '', level = 0, beepT = 0, ambT = 20, lunge = null, shake = 0, flash = 0, feedI = 0;
  const keys = {}, stick = { x: 0, y: 0 }, touchRun = { on: false }, live = () => state === 'play' || state === 'feed', TOTAL = 8, NEED = () => Math.min(7, 4 + (S.visitors || crew.length)), BELLS = ['study', 'dining room', 'chapel', 'nursery', 'drawing room'], PLACES = ['landing', 'drawing', 'dining', 'chapel', 'nursery'], pick = l => l[Math.random() * l.length | 0], mix = l => l.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  const under = () => heightAt(P.x, P.z), dist = () => gap(master.x, master.z, P.x, P.z), night = () => S && S.phase === 'night', roomName = id => ROOMS.find(r => r.id === id).name;
  const panTo = (x, z) => { const a = Math.atan2(-(x - P.x), -(z % UP - P.z % UP)) - P.yaw; return Math.max(-1, Math.min(1, -Math.sin(a) * .9)); };

  const near = (p, x, z, r = 3.6) => gap(p.x, p.z, x, z) < r;
  const master = new Master(world, him, {
    alert() { for (const p of crew) if (gap(master.x, master.z, p.x, p.z) < 14) tell(p, 'The taps change. He heard that.'); },
    felt(p) { cue('felt', {}, p); },
    spotted(p) { cue('spotted', { peer: p.peer }); },
    silent() { for (const p of crew) if (gap(master.x, master.z, p.x, p.z) < 16) cue('silent', {}, p); },
    came() { },
    caught(p) { p.taking = true; S.catches.push({ p, t: 1.85 }); cue('caught', { peer: p.peer }); },
    door(d) { d.open = true; },
    tap(q, fast) { cue('tap', { q: [+q.x.toFixed(2), +q.z.toFixed(2), +q.wy.toFixed(2)], fast }); }
  });
  const clerk = new Clerk(world, pen, {
    arrive() { cue('note', { text: 'You can hear a pen writing. Do not stay in one place for long.', secs: 7, sound: 'pen' }); }, coming(p) { tell(p, 'You stayed here too long. The pen is coming closer. Move!', 5); }, write(p) { tell(p, 'Silas Crewe is writing your name. Get away from him!', 5); }, missed(p) { if (p) tell(p, 'You got away. He closes his book.', 4); },
    named(p) { S.named++; if (!master.away) { p.known = !!p.hidden; master.hunt(p); master.wait = 0; } tell(p, 'Crewe wrote your name. Now the Master knows where you are. Run!', 6); }, pen() { }
  });
  const spirits = new Spirits({ scene, S: () => S, P, master, world, sound: Sound, time: () => t, toast: (...a) => toast(...a), tattle: id => act('tattle', { id }), alone: () => !P.jailed && live(), objective: () => objective(), guided() { if (!S.seen.guided) { S.seen.guided = true; toast('She is a friend. Go the way she is facing.', 6); } } });

  /* ---------- the rings from his cane ---------- */
  const rings = []; let slot = 0;
  function ring(q, fast, max) { const r = { ...q, r: 0, max, fast, slot: slot = (slot + 1) % 5, hit: false }; for (let i = rings.length - 1; i >= 0; i--) if (rings[i].slot === r.slot) rings.splice(i, 1); rings.push(r); FX.tapY.value[r.slot] = q.wy; FX.tapC.value[r.slot].setRGB(...(fast ? [2.3, .72, .1] : q.white ? [2, 1.9, 1.6] : [1.3, .74, .13])); }
  function ripple(dt) {
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i], was = r.r; r.r += dt * 6.2; const k = 1 - r.r / r.max, u = FX.taps.value[r.slot]; if (k <= 0) { u.w = 0; rings.splice(i, 1); continue; } u.set(r.x, isUp(r.z) ? r.z - UP : r.z, r.r, Math.pow(k, .6) * 1.25);
      if (!night() || !live() || r.up !== isUp(P.z) || r.white) continue; const d = Math.hypot(P.x - r.x, P.z - r.z);
      if (d < r.r + 2 && !S.seen.ring) { S.seen.ring = true; toast('His cane makes rings on the floor. Stand still when a ring touches you.', 6); }
      if (was < d && r.r >= d && !r.hit) { r.hit = true; if (!P.hidden && P.moving > 0) act('feel'); else if (!S.seen.still && !P.hidden && S.seen.ring) { S.seen.still = true; toast('Good. You stood still, so he did not feel you.', 4); } }
    }
  }

  const EXTRA = ['household', 'register', 'doctor', 'invoice'], RULES = { thin: ['Thin walls', 'The Master hears you from far away.'], weak: ['Weak torch', 'Your torch is not bright tonight.'], clerk: ['Crewe is early', 'The man with the pen comes at midnight.'], dim: ['Dark house', 'Half of the lamps do not work.'], quick: ['A short night', 'The sun comes up sooner.'] };
  function newGame() {
    const three = mix(BELLS).slice(0, 3); S = { phase: 'setup', min: -20, cams: [], readers: [], items: {}, freed: [], clues: [], seen: {}, done: {}, dark: {}, bells: three, guests: 1 + (Math.random() * 3 | 0), visitors: 0, code: 0, picks: mix(EXTRA).slice(0, 2), spots: {}, rule: opt.rule ? pick(Object.keys(RULES)) : '', mode: opt.mode, ears: opt.ears, visions: [], pans: 0, dim: 0, caught: 0, named: 0, saved: 0, catches: [], hold: 0, cane: 0, gong: 0, gongT: 0, clerkOn: false, over: null, mt: 0, ran: 0, hid: 0 };
    for (const id in SPOT) S.spots[id] = Math.random() * SPOT[id].length | 0; arrange();
    world.doors.forEach((d, i) => { d.lock = DOORS[i].lock; d.bolt = d.open = d.was = false; d.swing = 0; }); world.buildNav(); FX.wave.value.w = 0; rings.length = 0; FX.taps.value.forEach(v => { v.w = 0; }); refs.patch.visible = false; refs.dawn.material.color.set(0x10181c); lunge = null; shake = flash = 0; ambT = 26;
    tuneUp(); Object.assign(haunt, { cd: 30, past: [], dark: 0, still: 0, turn: 0, door: null, page: 0, gaze: 0, act: null }); shade.root.visible = false; clerk.reset(); for (const p of crew) Object.assign(p, { jailed: false, taking: false, known: false, sensed: 0, spot: null, rung: [] }); master.noCane = master.stare = false; master.reset(23.4, 34, 9999); him.root.visible = false; him.root.scale.setScalar(1.96 / 1.76); salt.visible = visitor.root.visible = false; spirits.reset(); gear.forEach(g => { g.visible = false; }); sheetTo(8.5, 16.8, -2.4); $('view').className = ''; 
    Object.assign(P, { x: 15 + [0, -1.1, 1.1, 0][P.n], z: P.n === 3 ? 15.4 : 16.6, yaw: 0, pitch: 0, crouch: false, hidden: null, breath: 1, tired: false, moving: 0 }); veil(); light(); hud();
  }
  function tuneUp() { const q = { ...TUNE[S.mode] }, n = (S.visitors || crew.length) - 1; for (const k of ['walk', 'quick', 'hunt']) q[k] *= 1 + n * .04; if (S.rule === 'thin') q.hear *= 1.4; if (S.rule === 'quick') q.night *= .8; master.tune = q; }
  // Put tonight's papers where tonight says they are.
  function arrange() { for (const id in SPOT) { const o = things.find(q => q.id === id); o.move(...SPOT[id][S.spots[id]]); o.mesh.visible = !EXTRA.includes(id) || S.picks.includes(id); } }
  const sheetTo = (x, z, yaw) => { const w = toWorld(x, z); sheet.position.set(w.x, w.y, w.z); sheet.rotation.y = yaw; sheet.at = [x, z]; };
  const light = () => { renderer.toneMappingExposure = 1.12 * opt.bright; };

  // What to do next. The notebook, the family and the reader all use this.
  const left = () => 6 - S.cams.length - S.readers.length, at = id => { const o = things.find(q => q.id === id); return { x: o.x, z: o.z }; };
  function objective() {
    const has = id => S.clues.includes(id), it = S.items, free = id => S.freed.includes(id), p = spirits.post;
    if (S.phase === 'setup') return { text: `Put your cameras and readers in the rooms (${left()} left). Then go to the tall clock in the hall.` };
    if (S.phase === 'free') return { x: 15, z: 17, text: 'The front door is back. Get out!' };
    if (P.jailed) return { text: 'You are locked in the counting room. Ask a friend to open the door. You can watch the cameras.' };
    if (crew.some(p => p.jailed)) return { x: 10.8, z: 8.85, text: `Let ${crew.filter(p => p.jailed).map(nameOf).join(' and ')} out of the counting room.` };
    if (!has('ledger')) return { x: 4, z: 6.4, who: 'adela', text: 'Go to the counting room. Read the house book.' };
    if (!free('kaveri')) return it.bangle ? { x: p.kaveri.x, z: p.kaveri.z, who: 'elsie', text: 'Give Kaveri her bangle. She is in the ' + roomName(p.kaveri.room) + '.' } : { x: 1, z: 4.6, who: 'adela', text: 'Open the strongbox in the counting room. The number is how many people are in the house tonight.' };
    if (!has('letter')) return { ...at('letter'), who: 'elsie', text: "Go upstairs to the nursery. Find Elsie's letter." };
    if (!free('selvam')) return it.whistle ? { x: p.selvam.x, z: p.selvam.z, who: 'elsie', text: `Give Selvam his whistle. He is in the ${roomName(p.selvam.room)}.` } : { x: 7.6, z: 30.9, who: 'elsie', text: "Find out where Selvam stands. Then put his doll in the same room of the dolls' house, in the nursery." };
    if (!free('anthony')) return it.book ? { x: p.anthony.x, z: p.anthony.z, who: 'adela', text: 'Give Anthony his cook book. He is in the kitchen.' } : S.seen.menu ? { x: 27.4, z: 5.2, who: 'adela', text: S.visitors > 1 ? `Ring the kitchen bells: ${S.bells[0]}, then ${S.bells[1]}. The third bell is missing from the menu. One of you has seen it in a vision.` : `Ring the kitchen bells in this order: ${S.bells.join(', then ')}.` } : { x: 15, z: 3, who: 'adela', text: 'The book for Anthony is locked under the kitchen bells. Read the menu on the dining table to find the right bells.' };
    if (!has('bond')) return { x: 15, z: 22.8, who: 'adela', text: 'All three servants are free. Go upstairs to the study. Find out how to stop the Master.' };
    return { x: 19.2, z: 10.8, who: 'adela', text: 'Hit the gong in the great hall. When he comes, take his cane and break it.' };
  }

  /* ---------- things you can use ---------- */
  const things = [], paper = new THREE.MeshStandardMaterial({ color: lin('#e2d6b2'), roughness: 1, emissive: lin('#6a5a38'), emissiveIntensity: .25 }), leather = new THREE.MeshStandardMaterial({ color: lin('#6b2430'), roughness: .7 });
  const glint = canvasTex(64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 30); q.addColorStop(0, 'rgba(235,250,255,1)'); q.addColorStop(.15, 'rgba(150,215,235,.6)'); q.addColorStop(1, 'rgba(90,170,200,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const thing = o => { things.push(o); o.move = (x, y, z, ry = 0) => { Object.assign(o, { x, y: y + .04, z }); const w = toWorld(x, z); if (o.mesh) { o.mesh.position.set(w.x, w.y + y, w.z); o.mesh.rotation.y = ry; } if (o.spark) o.spark.position.set(w.x, w.y + y + .14, w.z); }; if (o.mesh) { if (isUp(o.z)) { o.mesh.position.y += FLOOR_Y; o.mesh.position.z -= UP; } o.mesh.castShadow = true; scene.add(o.mesh); } if (o.glint) { o.spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glint, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); const w = toWorld(o.x, o.z); o.spark.position.set(w.x, w.y + o.y + .1, w.z); scene.add(o.spark); } return o; };
  const small = (g, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; return o; }, leaf = (x, y, z, ry) => small(new THREE.BoxGeometry(.22, .006, .3), paper, x, y, z, ry), after = () => S.phase === 'night' || S.phase === 'free';

  // Where each paper can be: x, height, z, turn.
  const SPOT = { household: [[5.92, 1.42, 17.62, .1], [13.2, .9, 37.7, .2], [24.4, .92, 3.7, -.3]], register: [[27.5, .885, 12, .1]], doctor: [[3, .768, 26.2, .3], [2.7, .428, 14.4, 1.2], [19.6, .808, 30.6, 1.4]], invoice: [[25.6, 1.305, 10.2, .3], [12.7, .928, .42, .1], [9, .808, 3.45, -.2]], letter: [[4.4, .555, 34, .3], [7.4, .53, 37.55, -.2]] };
  const tale = id => { const h = STORY.clues[id].html; return typeof h === 'function' ? h(S) : h; };
  const clueAt = (id, x, y, z, mesh, verb, done) => thing({ id, x, y, z, mesh, glint: () => after() && o_visible(id) && !S.clues.includes(id), label: () => !after() || !o_visible(id) ? null : (S.clues.includes(id) ? 'Read it again' : verb), use() { const fresh = !S.clues.includes(id); if (fresh) act('clue', { id }); read(tale(id), () => { if (fresh) { toast(`New proof: ${STORY.clues[id].lead}`, 5); if (done) done(); } }); } });
  const o_visible = id => !EXTRA.includes(id) || S.picks.includes(id);
  clueAt('ledger', 3.7, .82, 6.35, small(new THREE.BoxGeometry(.3, .05, .22), leather, 3.7, .81, 6.35, .2), 'Read the house book');
  clueAt('household', 5.92, 1.5, 17.68, small(new THREE.BoxGeometry(.24, .2, .015), paper, 5.92, 1.42, 17.62, .1), 'Look at the photo');
  clueAt('letter', 4.4, .6, 34, leaf(4.4, .555, 34, .3), "Read Elsie's letter");
  clueAt('bond', 14.8, .84, 22.75, leaf(14.8, .795, 22.75, -.2), 'Read the promise', () => { if (!opt.few) { S.dark.study = 5; Sound.sputter(); setTimeout(() => { if (live()) { Sound.tap(.9, .8, false, false); Sound.whisper(.6, -.7); } }, 700); } });
  clueAt('register', 27.5, .9, 12, small(new THREE.BoxGeometry(.24, .05, .34), leather, 27.5, .885, 12, .1), 'Read the chapel book');
  clueAt('doctor', 3, .8, 26.2, leaf(3, .768, 26.2, .3), "Read the doctor's letter");
  clueAt('invoice', 25.6, 1.3, 10.2, leaf(25.6, 1.305, 10.2, .3), 'Read the bill');
  const seeing = (id, x, y, z, label, html) => thing({ id, x, y, z, label: () => after() ? label : null, use() { S.seen[id] = true; read(typeof html === 'function' ? html() : html); } });
  seeing('piano', 7.6, 1, 10.8, 'Look at the piano', STORY.looks.piano); seeing('mirror', 27.5, 1.2, 35.6, 'Look in the mirror', STORY.looks.mirror); seeing('altar', 27.1, 1.1, 14.6, 'Look at the altar', STORY.looks.altar);
  thing({ id: 'menu', x: 15, y: .84, z: 3.3, mesh: leaf(15, .805, 3.3, .15), glint: () => after() && !S.seen.menu, label: () => after() ? 'Read the menu' : null, use() { S.seen.menu = true; read(`<h3>Dinner, 9 December 1874</h3><p class="hand">First, soup. I will ring from the <b>${S.bells[0]}</b>.<br>Second, fish. I will ring from the <b>${S.bells[1]}</b>.${S.visitors > 1 ? '</p><p>The third line is torn off.' : `<br>Third, meat. I will ring from the <b>${S.bells[2]}</b>.`}</p><p>Anthony has written below: <i>These three bells open the drawer.</i></p>`); } });
  thing({ id: 'strongbox', x: .95, y: .65, z: 4.6, glint: () => after() && !S.items.bangle && !S.freed.includes('kaveri'), label: () => after() && !S.done.box ? 'Open the strongbox' : null, use() { openPanel(`<h3>The strongbox</h3><p>It opens with a number. The lid says: <i>How many people are in my house tonight?</i></p><p id="say" role="status">Be careful. A wrong number makes a loud noise.</p><div id="pad">${[6, 7, 8, 9, 10, 11, 12, 13, 14].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div><div class="row"><button class="quiet" data-act="close">Leave it</button></div>`); } });
  thing({ id: 'dolls', x: 7.6, y: .85, z: 30.8, glint: () => after() && !S.items.whistle && !S.freed.includes('selvam'), label: () => after() && !S.done.dolls ? "Look at the dolls' house" : null, use() { openPanel(`<h3>The dolls' house</h3><p>It looks just like this house. There is a small Selvam doll on the roof.</p><p id="say" role="status">Which room does the real Selvam stand in?</p><div id="places">${PLACES.map(p => `<button data-place="${p}">${roomName(p)}</button>`).join('')}</div><div class="row"><button class="quiet" data-act="close">Leave it</button></div>`); } });
  thing({ id: 'bells', x: 27.6, y: 1.6, z: 5.2, glint: () => after() && !S.items.book && !S.freed.includes('anthony'), label: () => after() && !S.done.drawer ? 'Look at the bells' : null, use() { act('rung'); openPanel(`<h3>The servants' bells</h3><p>There are five bells, one for each room. Under them is a locked drawer.</p><p id="say" role="status">Ring three bells in the right order. They are loud.</p><div id="places">${BELLS.map((b, i) => `<button data-bell="${i}">${b}</button>`).join('')}</div><div class="row"><button class="quiet" data-act="close">Leave it</button></div>`); } });
  thing({ id: 'clock', x: 18.6, y: 1.8, z: 8.7, label: () => S.phase === 'setup' ? 'Wait for midnight' : null, use() { const n = 6 - S.cams.length - S.readers.length; if (!n) return act('midnight'); openPanel(`<h3>${time()}</h3><p>You still have ${n} ${n === 1 ? 'thing' : 'things'} to put in the rooms. Cameras show you where the Master is. Readers beep when he is near them.</p><div class="row"><button data-act="midnight">Start midnight now</button><button data-act="close" class="quiet" data-first>Not yet</button></div>`); } });
  thing({ id: 'gong', x: 19.25, y: .9, z: 10.8, label: () => night() && S.freed.length === 3 && !S.hold && S.gongT <= 0 ? 'Hit the gong' : night() ? 'Look at the gong' : null, use() { if (S.freed.length < 3) return toast('The gong calls the Master. Free all three servants first.', 4); act('gong'); } });
  for (const id of ['kaveri', 'anthony', 'selvam']) { const q = STORY.servants[id]; thing({ id, who: true, x: 0, y: 1.1, z: 0, label: () => !after() || S.hold || S.freed.includes(id) ? null : S.items[q.item] ? `Give ${q.name} ${q.gift}` : `Look at ${q.name}`, use() { if (!S.items[q.item]) return read(q.bound, null, 'dark'); act('give', { id }); } }); }
  const family = thing({ id: 'family', x: 0, y: 1.2, z: 0, label: () => spirits.show && spirits.show.a > .4 && !S.clues.includes('family') ? 'Take her photo' : null, use() { act('clue', { id: 'family' }); flash = 1; Sound.click(); Sound.burst(3000, 1, .2, .2); toast(`New proof: ${STORY.clues.family.lead}`, 5); } });
  const caneT = thing({ id: 'cane', x: 0, y: 1, z: 0, label: () => S.hold > 0 && !S.cane ? 'Take the cane' : null, use() { act('cane'); } });
  const snapT = { id: 'snap', label: () => 'Break the cane', use: () => act('cane') };
  // Tripods and readers, and the spot for each in every room.
  const gear = []; { const dark = new THREE.MeshStandardMaterial({ color: lin('#24282b'), roughness: .5, metalness: .3 }), g1 = () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.09, l = new THREE.Mesh(cyl(.009, .009, 1.3, 6), dark); l.position.set(Math.sin(a) * .16, .62, Math.cos(a) * .16); l.rotation.set(-Math.cos(a) * .25, 0, Math.sin(a) * .25); g.add(l); } const b = new THREE.Mesh(bx(.13, .1, .16), dark); b.position.y = 1.3; const c = new THREE.Mesh(cyl(.035, .04, .06, 16).rotateX(Math.PI / 2), dark); c.position.set(0, 1.3, .1); g.add(b, c); fuse(g); const r = new THREE.Mesh(new THREE.SphereGeometry(.008, 8, 6), ON[4]); r.position.set(.045, 1.33, .083); g.add(r); return g; }, g2 = () => { const g = new THREE.Group(), b = new THREE.Mesh(bx(.13, .24, .1), dark), a = new THREE.Mesh(cyl(.004, .004, .3, 5), dark); b.position.y = .12; a.position.set(.04, .36, 0); g.add(b, a); fuse(g); const r = new THREE.Mesh(new THREE.SphereGeometry(.014, 10, 8), ON[0]); r.position.set(0, .19, .052); g.add(r); g.lamp = r; return g; }; for (let i = 0; i < 6; i++) { const g = i < 3 ? g1() : g2(); gear.push(g); scene.add(g); } }
  for (const r of ROOMS) { const [cx, cz, rx, rz] = SPOTS[r.id], mx = (r.x0 + r.x1) / 2, mz = (r.z0 + r.z1) / 2;
    const place = (list, i0, x, z, what) => thing({ id: what + '-' + r.id, x, y: what === 'camera' ? .9 : .35, z, glint() { return S.phase === 'setup' && list().length < 3 && !list().some(q => q.room === r.id); }, label() { const l = list(); return l.length < 3 && !l.some(q => q.room === r.id) && S.phase !== 'free' ? `Set a ${what} here (${3 - l.length} left)` : null; }, use() { act('equip', { what, room: r.id }); } });
    place(() => S.cams, 0, cx, cz, 'camera'); place(() => S.readers, 3, rx, rz, 'reader'); }

  for (const d of world.doors) thing({ id: 'door-' + d.id, door: d, x: d.x, y: 1.1, z: d.z,
    label() { if (d.id === 'front') return S.phase === 'free' ? 'Leave Harcastle House' : S.phase === 'setup' ? 'Go home' : 'Find the front door'; if (d.id === 'garden') return S.phase === 'free' ? null : S.freed.includes('kaveri') ? 'Leave by the garden door' : 'Try the garden door'; return d.bolt ? P.jailed ? 'Try the door' : 'Open the door and let them out' : d.lock ? 'Try the door' : d.open ? 'Close the door' : 'Open the door'; },
    use() {
      if (d.id === 'front') { if (S.phase === 'free') return act('leave', { by: 'front' }); Sound.knock(.3); return toast(S.phase === 'setup' ? 'Not yet. You have a job to do here.' : 'The door is gone. There is only a wall.'); }
      if (d.id === 'garden' && S.freed.includes('kaveri')) return openPanel(`<h3>The garden door</h3><p>This door is open now. You can leave.</p><p>You have ${S.clues.length} of ${TOTAL} pieces of proof. ${S.clues.length < NEED() ? `You need ${NEED()}, or nobody will believe you.` : 'That is enough. People will believe you.'} If you go now, you leave the servants behind.${coop ? ' Everyone leaves together.' : ''}</p><div class="row"><button data-act="leave">Leave now</button><button class="quiet" data-act="close" data-first>Stay</button></div>`);
      if (d.lock) { Sound.no(); noise(4); return toast(S.phase === 'setup' ? 'This door is stuck.' : 'Locked. Kaveri has the keys.'); }
      if (d.bolt && P.jailed) { Sound.knock(.6); noise(3); return toast('Locked from outside. A friend must open it.'); }
      if (!d.open) haunt.door = { d, t: .9 }; act('door', { id: d.id }); noise(P.crouch ? 2 : 5);
    } });
  for (const f of FURNITURE.filter(f => f.hide)) { const a = FACE[f.f], s = Math.sin(a), c = Math.cos(a), tall = f.t === 'wardrobe', big = f.t === 'banquet', o = big ? 0 : f.d / 2;
    thing({ id: 'hide', tall, wide: big, x: f.x + s * o, y: tall ? 1.2 : .45, z: f.z + c * o, label: () => S.phase === 'setup' || night() ? f.hide : null, use() {
      if (tall && !opt.few && !S.seen.cupboard && dist() > 8 && S.min > 20) { S.seen.cupboard = true; Sound.door(.4); jump(f.x + s * .15, f.z + c * .15); setTimeout(() => { if (state === 'play' && night() && !P.hidden && !P.jailed && gap(P.x, P.z, f.x, f.z) < 2.8) enter(); }, 1100); return; }
      enter(); } });
    const enter = () => {
      if (!S.seen.hide) { S.seen.hide = true; toast('You are hidden. He cannot find you, if he did not see you go in. Press the same button to come out.', 6); }
      act('hide'); S.hid++; const k = f.t === 'barrels' ? -f.d / 2 : big ? 0 : f.d / 2 + .06;
      P.hidden = { x: f.x + s * k, z: f.z + c * k, y: tall ? 1.42 : f.t === 'barrels' ? 1.14 : big ? .42 : .26, yaw: a + Math.PI, tall }; P.yaw = P.hidden.yaw; P.pitch = 0; Sound.door(.08); noise(1.5); veil(); }; }
  function leaveHide() { P.hidden = null; P.known = false; P.crouch = false; veil(); Sound.creak(.08); noise(1.5); }
  const veil = () => { $('veil').className = !P.hidden ? '' : P.hidden.tall ? 'slats' : 'low'; }, isDark = (p = P) => { const r = roomAt(p.x, p.z); return !!(r && S.dark[r.id] > 0); }, touch = () => document.body.classList.contains('touch');
  function noise(r) { if (night() && !P.jailed && state !== 'caught') act('noise', { r }); }

  /* ---------- midnight, the finale, and scares ---------- */
  function midnight() { if (S.phase !== 'setup') return; if (state === 'panel') { afterPanel = null; closePanel(); } if (state === 'feed') closeFeed(); P.hidden = null; veil(); state = 'midnight'; S.phase = 'midnight'; if (isHost()) { S.visitors = crew.length; S.code = 6 + S.visitors + S.guests; tuneUp(); } S.mt = 0; S.chimes = 0; S.min = 0; P.crouch = false; focus = null; prompt(); hud(); }
  function strike(dt) {
    S.mt += dt; if (S.chimes < 12 && S.mt > S.chimes * .85 + .4) { S.chimes++; Sound.chime(.6 * Math.max(.35, 1 - gap(P.x, P.z, 18.6, 8.4) / 30)); shake = .2; }
    const k = Math.max(0, S.mt - 4.6); FX.wave.value.w = k * k * 1.15; if (k > 0 && !S.waved) { S.waved = true; Sound.drone(.5); Sound.free(); toast('All the lamps turn on by themselves.', 5); }
    if (S.mt > 11.6) { FX.wave.value.w = 999; S.phase = 'night'; state = 'play'; refs.patch.visible = true; him.root.visible = true; master.reset(23.4, 34, 3.5); if (S.rule === 'clerk' && isHost()) S.clerkT = 8; if (isHost()) dream(); spirits.begin(); sheet.position.y = -50; hud(); Sound.slam(.5); shake = .6; toast(touch() ? 'The front door is gone. He is upstairs. Tap Notes if you are lost.' : 'The front door is gone. He is upstairs. Press N if you are lost.', 7); }
  }
  function hold() { S.gong = 0; master.state = 'held'; master.held = 1; const p = crew.filter(q => !q.jailed).sort((a, b) => gap(a.x, a.z, master.x, master.z) - gap(b.x, b.z, master.x, master.z))[0] || P; master.yaw = Math.atan2(p.x - master.x, p.z - master.z); cue('hold', { x: master.x, z: master.z }); }
  function broken() {
    S.phase = 'free'; S.cane = 0; S.hold = 0; S.fall = 0; master.state = 'gone'; clerk.reset(); Sound.shatter(); flash = 1.4; shake = 1.5; const w = toWorld(master.x, master.z); for (let i = 0; i < 3; i++) setTimeout(() => ring({ x: master.x, z: master.z, wy: w.y, up: isUp(master.z), white: true }, false, 30), i * 240);
    refs.patch.visible = false; for (const id of ['adela', 'elsie']) { spirits.fade(id, 1); spirits.at(id, id === 'adela' ? 12.4 : 12.9, id === 'adela' ? 12.6 : 13, 1.6); } spirits.show = null; spirits.next = 1e9; world.door('front').lock = null; hud(); toast('The cane is broken. The front door is back.', 7);
  }
  function jump(x, z, dur = .75) { const w = toWorld(P.x, P.z), f = Math.atan2(x - P.x, z - P.z); P.yaw = f + Math.PI; P.pitch = 0; lunge = { t: 0, dur, f, w }; Sound.scream(.9, .8); Sound.slam(.8); shake = 1; focus = null; }
  /* The guests. Each scare waits for the thing it needs: you turning round, standing still, hiding, opening a door,
     or looking up from a page. The same one never comes twice running, and only you see it. */
  const haunt = { cd: 30, past: [], dark: 0, still: 0, turn: 0, yaw: 0, door: null, page: 0, gaze: 0, act: null };
  function ahead(r, turn = 0) { const a = P.yaw + turn, x = P.x - Math.sin(a) * r, z = P.z - Math.cos(a) * r, c = Math.floor(x * 2), d = Math.floor(z * 2); return roomAt(x, z) && isUp(z) === isUp(P.z) && world.free(c, d) && world.clear(P.x, P.z, x, z, .3) ? { x, z } : null; }
  function appear(kind, at, life, does = '') { haunt.act = { kind, x: at.x, z: at.z, t: 0, life, does, side: Math.random() < .5 ? 1 : -1 }; haunt.past = [kind, ...haunt.past].slice(0, 2); haunt.cd = (S.mode === 'merciless' ? 22 : 34) + Math.random() * 30; }
  const SCARES = {
    turn: () => { const at = haunt.turn > 1.9 && (ahead(1.7) || ahead(1.3)); if (!at) return false; appear('turn', at, .55, 'rush'); Sound.scream(.55, .6); Sound.sting(.5); shake = .8; return true; },
    still: () => { if (haunt.still < 7 || P.hidden) return false; const at = ahead(2.2) || ahead(1.6); if (!at) return false; appear('still', at, 2.5); haunt.act.t = -1.5; haunt.dark = 1.5; Sound.sputter(); Sound.whisper(.6, -.6); return true; },
    hide: () => { if (!P.hidden || haunt.still < 5) return false; const a = P.hidden.yaw; const x = P.hidden.x - Math.sin(a) * 1.05, z = P.hidden.z - Math.cos(a) * 1.05; if (!roomAt(x, z)) return false; appear('hide', { x, z }, 3.4); Sound.breath(.5); setTimeout(() => { if (live() && P.hidden) Sound.knock(.5); }, 1500); return true; },
    door: () => { const d = haunt.door; if (!d || !d.d.open) return false; const X = d.d.axis === 'x', s = X ? Math.sign(d.d.x - P.x) : Math.sign(d.d.z - P.z), at = { x: d.d.x + (X ? s * .9 : 0), z: d.d.z + (X ? 0 : s * .9) }; if (!roomAt(at.x, at.z) || gap(at.x, at.z, P.x, P.z) > 3.4) return false; appear('door', at, 1.1, 'slip'); Sound.gasp(); Sound.sting(.35); return true; },
    page: () => { const at = haunt.page > 0 && (ahead(1.5) || ahead(1.1)); if (!at) return false; appear('page', at, .9, 'back'); Sound.sting(.55); Sound.whisper(.5); shake = .4; return true; },
    far: () => { for (let i = 0; i < 6; i++) { const at = ahead(5 + Math.random() * 3.5, (Math.random() - .5) * .9); if (at) { appear('far', at, 9); Sound.whisper(.3, 0); return true; } } return false; }
  };
  function haunting(dt) {
    let dy = P.yaw - haunt.yaw; dy = Math.abs(Math.atan2(Math.sin(dy), Math.cos(dy))); haunt.yaw = P.yaw; haunt.turn = haunt.turn * Math.pow(.1, dt) + dy; haunt.still = P.moving > 0 ? 0 : haunt.still + dt; haunt.dark = Math.max(0, haunt.dark - dt); haunt.page = Math.max(0, haunt.page - dt); if (haunt.door && (haunt.door.t -= dt) <= 0) haunt.door = null;
    const a = haunt.act, calm = master.state !== 'hunt' && (!night() || dist() > 7) && clerk.a < .1 && !P.jailed;
    if (a) {
      a.t += dt; const d = Math.hypot(a.x - P.x, a.z - P.z) || 1, ux = (P.x - a.x) / d, uz = (P.z - a.z) / d;
      if (a.does === 'rush' && a.t > .12 && d > .75) { a.x += ux * 5 * dt; a.z += uz * 5 * dt; } if (a.does === 'slip' && a.t > .35) { a.x += uz * a.side * 3.4 * dt; a.z -= ux * a.side * 3.4 * dt; } if (a.does === 'back' && a.t > .3) { a.x -= ux * 6 * dt; a.z -= uz * 6 * dt; }
      if (a.kind === 'far') { const f = ((a.x - P.x) * -Math.sin(P.yaw) + (a.z - P.z) * -Math.cos(P.yaw)) / d; if (f > .93) haunt.gaze += dt; if ((d < 3.4 || haunt.gaze > 2.6) && a.t < a.life - .5) { a.life = a.t + .5; Sound.air(700, 1, [[.1, .25], [.7, 0, .5]]); } }
      const w = toWorld(a.x, a.z), k = Math.max(0, Math.min(1, a.t * (a.kind === 'far' || a.kind === 'hide' ? 1.6 : 9), (a.life - a.t) * 4)); const bare = a.kind === 'turn' || a.kind === 'page'; if (bare && k > .3) { ghoul.root.visible = true; ghoul.root.position.set(w.x, w.y, w.z); ghoul.root.rotation.y = Math.atan2(P.x - a.x, P.z - a.z); ghoul.pose(t, k, opt.calm); } shade.root.visible = k > 0 && !bare; gloom.opacity = k * .97; glare.opacity = k * .8; shade.root.position.set(w.x, w.y, w.z); shade.root.rotation.y = Math.atan2(P.x - a.x, P.z - a.z); shade.head.rotation.z = Math.sin(t * .6) * .1 + (a.kind === 'far' ? .28 : .12); shade.head.rotation.x = a.kind === 'far' ? .2 : 0;
      if (a.t > a.life || (!calm && a.t > 0)) { haunt.act = null; haunt.gaze = 0; shade.root.visible = false; } return;
    }
    if (opt.few || !calm || (haunt.cd -= dt) > 0 || !['play'].includes(state) || !(night() || S.phase === 'setup')) return;
    const tries = S.phase === 'setup' ? (S.cams.length + S.readers.length > 2 ? ['far'] : []) : ['turn', 'door', 'page', 'hide', 'still', 'far'].filter(k => !haunt.past.includes(k)); for (const k of tries) { if (k === 'far' && (haunt.cd > -9 || S.hold > 0)) continue; if (SCARES[k]()) return; }
  }
  function scares(dt) {
    if (lunge) { lunge.t += dt; const { f } = lunge, q = Math.max(.54, .85 - lunge.t * 1.5), w = toWorld(P.x, P.z); loom(w.x + Math.sin(f) * q, w.y + P.y, w.z + Math.cos(f) * q, Math.atan2(-Math.sin(f), -Math.cos(f)), Math.min(1, lunge.t * 3)); if (lunge.t > lunge.dur) { lunge = null; toast('It is empty now. You can hide in it.'); } return; }
    if ((ambT -= dt) < 0) { ambT = (S.phase === 'setup' ? 16 : 24) + Math.random() * 22; const p = Math.random() * 1.6 - .8, s = [() => Sound.whisper(.5, p), () => Sound.giggle(.3, p), () => Sound.knock(.45, p), () => Sound.scurry(.4, p), () => Sound.scrape(.35, p), () => Sound.creak(.4), () => { if (S.phase === 'setup') Sound.tap(.12, p, true); else { const d = !coop && world.doors.filter(d => d.open && !d.lock && gap(d.x, d.z, P.x, P.z) > 2.4 && gap(d.x, d.z, P.x, P.z) < 9)[0]; if (d) { d.open = d.was = false; Sound.slam(.5); shake = .4; } else Sound.knock(.4, p); } }]; s[Math.random() * s.length | 0](); }
  }

  /* ---------- equipment ---------- */
  function watch(dt) {
    const m = roomAt(master.x, master.z); if (m) for (const c of S.cams) if (!S.clues.includes('master') && m.id === c.room && world.clear(c.x, c.z, master.x, master.z, 1.6, null, true)) { S.clues.push('master'); cue('note', { text: `The camera in the ${roomName(c.room)} took his photo. That is proof.`, secs: 5, sound: 'click' }); }
    S.beepT = (S.beepT || 0) - dt; for (const r of S.readers) { const on = !!m && m.id === r.room; if (on && !r.on) { const first = !S.clues.includes('reading'); if (first) S.clues.push('reading'); if (S.beepT <= 0 || first) { S.beepT = 8; cue('note', { text: first ? `The reader in the ${roomName(r.room)} found him. That is proof.` : `Reader: he is in the ${roomName(r.room)}.`, secs: first ? 5 : 3.5, sound: 'beep' }); } } r.on = on; }
    if (!S.clues.includes('reading') && crew.some(p => gap(p.x, p.z, master.x, master.z) < 4)) { S.clues.push('reading'); cue('note', { text: 'Your reader jumps to the top. That is proof.', secs: 5, sound: 'beep' }); }
  }
  function gearNow() { gear.forEach((g, i) => { const q = i < 3 ? S.cams[i] : S.readers[i - 3]; g.visible = !!q; if (!q) return; const w = toWorld(q.x, q.z); g.position.set(w.x, w.y, w.z); g.rotation.y = q.yaw; if (g.lamp) { const m = night() && roomAt(master.x, master.z); g.lamp.material = ON[m && m.id === q.room ? 4 : 0]; } }); }
  function reader() {
    let l = 0; const near = (x, z, r, k) => { const d = gap(x, z, P.x, P.z); if (d < r) l = Math.max(l, k * (1 - d / r) + .6); };
    if (S.phase === 'setup') { near(23.4, 34, 11, 3); near(sheet.at[0], sheet.at[1], 4, 2); } else if (night()) { near(master.x, master.z, 11, 6.5); if (clerk.a > .1) near(clerk.x, clerk.z, 7, 4); for (const id in spirits.post) if (!S.freed.includes(id)) near(spirits.post[id].x, spirits.post[id].z, 5, 2.4); const o = objective(); if (o.x !== undefined) near(o.x, o.z, 4, 2.6); if (spirits.show) near(spirits.show.x, spirits.show.z, 6, 3); } return Math.min(5, l + (l > .5 ? Math.sin(t * 9) * .3 : 0));
  }
  function openFeed() { if (state !== 'play') return; if (!S.cams.length) return toast('You have no cameras yet.'); state = 'feed'; feedI = Math.min(feedI, S.cams.length - 1); S.feedT = 0; for (const k in keys) keys[k] = false; focus = null; prompt(); show('feed', true); $('hud').classList.add('watching'); $('view').className = 'feed'; tune(0); }
  function tune(n) { feedI = (feedI + n + S.cams.length) % S.cams.length; $('feed-name').textContent = `Camera ${feedI + 1} of ${S.cams.length}: ${roomName(S.cams[feedI].room)}`; Sound.hiss(.2, .3); }
  function closeFeed() { show('feed', false); $('hud').classList.remove('watching'); $('view').className = ''; if (state === 'feed') state = 'play'; S.leer = 0; }
  function pans() { if (state !== 'play' || !S.freed.includes('anthony') || !night()) return; if (S.pans > 0) return toast('Wait. Anthony is picking up his pans.'); act('pans'); }
  function dim() { if (state !== 'play' || !S.freed.includes('selvam') || !night()) return; if (S.dim > 0) return toast('Wait. Selvam is still lighting the lamps.'); const r = roomAt(P.x, P.z); if (r) act('dim', { room: r.id }); }

  /* ---------- screens ---------- */
  function openPanel(html, cls = 'paper', done = null) { state = 'panel'; afterPanel = done; focus = null; prompt(); $('panel').className = cls; $('sheet').innerHTML = html; show('panel', true); unlock(); for (const k in keys) keys[k] = false; stick.x = stick.y = 0; const b = $('sheet').querySelector('[data-first]') || $('sheet').querySelector('button'); if (b) b.focus({ preventScroll: true }); $('sheet').scrollTop = 0; }
  function closePanel() { show('panel', false); if (state === 'panel' && $('panel').className === 'paper') haunt.page = .5; state = 'play'; const f = afterPanel; afterPanel = null; lock(); if (f) f(); }
  const closeBtn = (s = 'Close') => `<div class="row"><button data-act="close" data-first>${s}</button></div>`;
  function read(html, done, cls = 'paper') { Sound.paper(); openPanel(html + closeBtn(), cls, done); }
  const FOUND = {
    bangle: () => `<h3>${S.code} is right. It opens!</h3><p>Family: 3. Servants: 3. Guests: ${S.guests}. And ${S.visitors > 1 ? `the ${S.visitors} of you` : 'you'}.</p><p>You found a thin gold <b>bangle</b>. It is Kaveri's. Give it back to her.</p>`,
    whistle: () => `<h3>That is the right room</h3><p>The roof of the dolls' house opens.</p><p>You found a <b>tin whistle</b>. It is Selvam's. Give it back to him.</p>`,
    book: () => `<h3>The drawer opens</h3><p>You found an old <b>cook book</b>. Anthony's mother wrote it. Give it back to him.</p>`
  };
  const say = s => { const e = $('say'); if (e) e.textContent = s; };
  function number(n) { act('number', { n }); } function put(p) { act('doll', { p }); } function bell(i) { Sound.bell(i); act('bell', { i }); }
  const time = () => { const m = Math.floor(S.min + 1440) % 1440, h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  function notebook(paused) {
    if (state === 'feed') closeFeed(); const list = Object.keys(STORY.clues).filter(id => S.clues.includes(id)).map(id => `<li><button class="link" data-clue="${id}">${STORY.clues[id].name}</button><span>${STORY.clues[id].lead}</span></li>`).join(''), rules = (S.rule ? `<p><b>${RULES[S.rule][0]}:</b> ${RULES[S.rule][1]}</p>` : '') + (S.vision ? `<p><b>Only you saw this:</b> ${S.vision}</p>` : '') + (after() ? `<p><b>Hiding:</b> You can hide in cupboards, and under beds, desks and the dining table. Go close and press E, or tap the button. If he sees you go in, he will pull you out.</p><p><b>The cane:</b> Stand still when a ring touches you. Fast orange rings mean he is chasing someone. If the taps stop, he is listening, so be quiet. He cannot see well, but he can see you if you are close in front of him.</p>${S.clerkOn ? '<p><b>The pen:</b> Crewe comes if you stay in one place too long, even in a cupboard. Move away before he finishes writing your name.</p>' : ''}` : '');
    openPanel(`<h3>${paused && !coop ? 'Paused' : 'Notebook'}</h3><p><b>Next:</b> ${objective().text}</p>${carried().length ? `<p class="bag"><b>You have:</b>${carried().map(id => `<span>${pic(id)}${STORY.items[id].name}</span>`).join('')}</p>` : ''}${rules}${coop ? friends() : ''}${list ? `<p><b>Proof:</b> ${S.clues.length} of ${TOTAL}. You need ${NEED()}.</p><ul>${list}</ul>` : ''}<fieldset><legend>Options</legend>${[['bright', 'Brightness', .6, 2.4, .1], ['vol', 'Volume', 0, 1, .05], ['sens', 'Look speed', .3, 2.5, .1], ...(coop ? [['voice', 'Friends', 0, 2, .1]] : [])].map(([k, n, a, b, s]) => `<label for="o-${k}">${n}<input id="o-${k}" type="range" min="${a}" max="${b}" step="${s}" value="${opt[k]}"></label>`).join('')}${[['calm', 'Less flashing and shaking'], ['few', 'Fewer jump scares'], ['low', 'Simple graphics, for slow phones and computers'], ...(coop ? [['hold', 'Only send my voice while I hold T']] : [])].map(([k, n]) => `<label for="o-${k}" class="check"><input id="o-${k}" type="checkbox" ${opt[k] ? 'checked' : ''}>${n}</label>`).join('')}</fieldset><div class="row"><button data-act="close" data-first>Back to the house</button><button class="quiet" data-act="title">Leave the game</button></div>`);
  }
  const friends = () => `<p><b>Room ${Net.code}:</b> ${crew.map(p => `${esc(p.me ? opt.name || 'You' : p.name)}${p.me || !p.voice ? '' : ` <button class="link" data-mute="${esc(p.peer)}">${Voice.muffled.has(p.peer) ? 'Unmute' : 'Mute'}</button>`}`).join(', ')}</p>`;
  function finish(kind) {
    if (state === 'panel') { afterPanel = null; show('panel', false); } if (state === 'feed') closeFeed(); S.over = kind; S.endT = 0; state = 'ending'; unlock(); veil(); hud(); P.hidden = null; const free = S.phase === 'free';
    if (kind === 'counted') { S.phase = 'counted'; Object.assign(P, { x: 15, z: 16.9, yaw: 0, pitch: -.1, crouch: false }); Object.assign(master, { x: 15, z: 12, yaw: 0, state: 'still', grab: false, noCane: false, tapA: 9 }); him.root.visible = true; for (let i = 0; i < 6; i++) master.place(.2); clerk.reset(); spirits.lineup(master, visitor); crew.filter(p => !p.me && p.body).forEach((p, i) => { p.body.root.visible = true; p.body.root.position.set(18.2 + i * .7, 0, 12.4); p.body.root.rotation.y = 0; }); $('view').className = 'sepia'; $('black').style.opacity = 0; flash = 1.5; Sound.click(); Sound.burst(3000, 1, .3, .4); rings.length = 0; FX.taps.value.forEach(v => { v.w = 0; }); }
    else { const d = world.door(free ? 'front' : 'garden'); d.open = true; Sound.door(.4); Object.assign(P, { x: d.x, z: 16.7, pitch: 0, crouch: false }); if (kind === 'broken') Sound.dawn(); }
    const e = STORY.endings[kind]; $('end').className = kind; $('end-body').innerHTML = `<h2>${e.title}</h2>${e.html}${kind === 'disbelieved' && free ? e.freed : ''}<p class="tally">${report(kind)}</p>`;
    show('again', isHost()); $('again').textContent = coop ? 'Play again together' : 'Play again'; setTimeout(() => { if (state === 'ending') { show('end', true); $('again').focus({ preventScroll: true }); } }, kind === 'counted' ? 3400 : 2800);
  }
  // The night in one line, and a word for how it went.
  function report(kind) {
    const n = S.clues.length * 5 + S.freed.length * 12 + (kind === 'broken' ? 24 : kind === 'escaped' ? 8 : 0) - S.caught * 6 - S.named * 2 + (S.mode === 'merciless' ? 12 : S.mode === 'explore' ? -10 : 0), word = kind === 'counted' ? 'You live here now' : n > 88 ? 'Amazing' : n > 70 ? 'Great work' : n > 45 ? 'Well done' : 'You were lucky';
    return `<b>${word}.</b> Proof ${S.clues.length} of ${TOTAL}. Servants freed ${S.freed.length} of 3. Caught ${S.caught} ${S.caught === 1 ? 'time' : 'times'}${S.named ? `, named by Crewe ${S.named === 1 ? 'once' : S.named + ' times'}` : ''}.${S.saved ? ` Friends let out ${S.saved === 1 ? 'once' : S.saved + ' times'}.` : ''}${S.rule ? ` Tonight: ${RULES[S.rule][0].toLowerCase()}.` : ''} Left at ${time()}.`;
  }
  function begin(given) { Sound.start(); Sound.volume(opt.vol); newGame(); if (given && given.ph) take(given); tuneUp(); for (const id of ['title', 'end', 'lobby']) show(id, false); openPanel(STORY.intro + (S.rule ? `<p><b>${RULES[S.rule][0]}.</b> ${RULES[S.rule][1]}</p>` : '') + (coop ? closeBtn('Start') : '<div class="row"><button data-act="close" data-first>Start</button><button data-act="howto" class="quiet">Show me how</button></div>'), 'dark', () => toast(touch() ? 'Left thumb: walk. Right thumb: look. Go to the blue lights to place your cameras and readers.' : 'Walk: W A S D. Look: mouse. Use: E. Go to the blue lights to place your cameras and readers.', 8)); hud(); }
  function toTitle(msg) { if (Net.on || coop) quit(); state = 'title'; $('title-note').textContent = typeof msg === 'string' ? msg : ''; unlock(); for (const id of ['panel', 'end', 'feed', 'lobby', 'quick']) show(id, false); show('title', true); newGame(); S.phase = 'title'; FX.wave.value.w = 999; refs.patch.visible = true; sheet.position.y = -50; him.root.visible = true; const tall = innerWidth < innerHeight; Object.assign(P, { x: 15, z: 16.8, yaw: 0, pitch: tall ? -.3 : -.1 }); Object.assign(master, { x: tall ? 15.1 : 15.9, z: 12.6, yaw: tall ? 0 : -.15, state: 'still' }); hud(); }

  /* ---------- the opening ---------- */
  // A short film made in the house itself. Each shot has a length, a setup, and what happens in it (k runs 0 to 1, s is seconds).
  let film = null; const ease = k => k * k * (3 - 2 * k), blend = (a, b, k) => a + (b - a) * k, words = id => { const e = $('film-text'); e.textContent = id ? film.text[id] : ''; }, camera = (x, y, z, yaw, pitch) => { Object.assign(P, { x, z, yaw, pitch, y }); film.y = y; };
  const strikeCane = (loud, max = 9) => { master.tapA = 0; const w = toWorld(master.x, master.z); ring({ x: master.x - .28, z: master.z + .5, wy: w.y, up: false }, false, max); Sound.tap(loud, 0, false, false); }, FAMILY = ['anthony', 'kaveri', 'selvam', 'adela', 'elsie'];
  const every = (s, dt, first, gap2) => s >= first && Math.floor((s - first) / gap2) !== Math.floor((s - dt - first) / gap2);
  const SHOTS = [
    { secs: 8, set() { $('view').className = 'sepia'; FX.wave.value.w = 999; refs.patch.visible = true; sheet.position.y = -50; him.root.visible = true; Object.assign(master, { x: 15, z: 12, yaw: 0, state: 'still', grab: false, noCane: false, tapA: 9 }); spirits.lineup(master, visitor); visitor.root.visible = false; Sound.drone(.35); words('house'); },
      run(k, s, dt) { for (const id of FAMILY) posePerson(spirits.m[id], dt, 'rest', 0, s + id.length); const e = ease(k); if (cam.aspect < 1) camera(blend(12.9, 16, e), 1.45, 15.6, 0, -.1); else camera(blend(14.8, 15, e), 1.5, blend(17, 14.9, e), 0, -.09); if (s > 3.4 && !film.said) { film.said = true; words('man'); } } },
    { secs: 5.4, set() { $('view').className = ''; spirits.reset(); words('cane'); }, run(k, s, dt) { camera(blend(14.2, 14.45, k), blend(.42, .62, ease(k)), blend(14.4, 14.1, k), -.22, blend(.02, .16, ease(k))); if (every(s, dt, .7, 1.5)) strikeCane(.75); } },
    { secs: 6, set() { him.root.visible = false; spirits.at('adela', 14.75, 11.6, .1); spirits.at('elsie', 15.45, 11.9, -.1); spirits.fade('adela', 1.2); spirits.fade('elsie', 1.2); spirits.light.position.set(15.1, 1.4, 12.6); spirits.light.color.set(0x8fd0ff); words('died'); },
      run(k, s, dt) { posePerson(spirits.m.adela, dt, 'rest', 0, s); posePerson(spirits.m.elsie, dt, 'rest', 0, s + 2); camera(15.1, 1.25, blend(14.7, 14.1, k), 0, -.08); if (s > 1.9 && !S.dark.hall) { S.dark.hall = S.dark.landing = 99; Sound.sputter(); Sound.whisper(.5, .3); } spirits.light.intensity = s > 1.9 ? .8 * (1 - Math.max(0, s - 3.4) / 1.6) : .2; const a = Math.max(0, 1.2 * (1 - Math.max(0, s - 3.4) / 1.7)); for (const id of ['adela', 'elsie']) spirits.fade(id, a); } },
    { secs: 5.6, set() { spirits.reset(); spirits.light.intensity = 0; S.dark = {}; FX.wave.value.w = 0; refs.patch.visible = false; sheetTo(13.2, 10.6, .3); film.torch = 1; Sound.creak(.4); words('now'); }, run(k, s, dt) { camera(blend(16.2, 15, ease(k)), 1.55 + Math.sin(s * 5) * .012, blend(16.6, 14.6, k), blend(-.5, .32, ease(k)), blend(.02, -.1, ease(k))); if (every(s, dt, .5, 1.1)) Sound.step(.25); } },
    { secs: 3.6, set() { film.torch = .7; S.min = -.6; words('but'); }, run(k, s, dt) { S.min = s > 1 ? 0 : -.6; camera(blend(17, 17.3, k), 1.7, blend(10.8, 10.2, k), blend(-.62, -.66, k), .03); if (every(s, dt, 1, 1.2)) Sound.chime(.6); } },
    { secs: 7.6, set() { film.torch = 0; refs.patch.visible = true; sheet.position.y = -50; Object.assign(master, { x: 15, z: 9.6, yaw: 0, state: 'still', grab: false }); words(''); Sound.drone(.5); },
      run(k, s, dt) { camera(15, 1.5, 16.4, 0, -.05); FX.wave.value.w = s * s * 1.5; if (s > 2) { if (!film.said) { film.said = him.root.visible = true; words('home'); } if (s < 6.4) { master.z = Math.min(13.2, master.z + dt * .82); film.pace = .82; if (every(s, dt, 2.3, 1.05)) strikeCane(.9, 12); } }
        if (s >= 6.4) { film.pace = 0; if (opt.few) return; if (!film.leapt) { film.leapt = true; words(''); Sound.scream(.8, .9); shake = opt.calm ? 0 : .8; } const q = Math.max(.56, 1.2 - (s - 6.4) * 3), w = toWorld(P.x, P.z); him.root.visible = false; loom(w.x, w.y + P.y, w.z - q, 0, Math.min(1, (s - 6.4) * 3)); } } },
    { secs: 3.4, set() { film.black = true; him.root.visible = false; master.grab = false; words(''); Sound.gong(); }, run(k, s) { $('film-title').style.opacity = Math.min(1, s * 1.2, (3.4 - s) * 2); } }
  ];
  // The second film: how to use the cameras and readers. It uses the real tools, seen through the player's eyes.
  const facing = (x, y, z, tx, ty, tz) => camera(x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - y, Math.hypot(tx - x, tz - z))), wide = () => cam.aspect >= 1, stand = (what, room) => { const q = SPOTS[room], r = ROOMS.find(o => o.id === room), x = q[what === 'camera' ? 0 : 2], z = q[what === 'camera' ? 1 : 3]; (what === 'camera' ? S.cams : S.readers).push({ x, z, yaw: Math.atan2((r.x0 + r.x1) / 2 - x, (r.z0 + r.z1) / 2 - z), room }); };
  const key = (k, tap, on) => { const e = $('film-key'); e.hidden = !k; e.textContent = touch() ? tap : k; e.classList.toggle('down', !!on); }, once = (s, dt, at) => s >= at && s - dt < at, tapping = (s, dt, first, gap2) => { if (every(s, dt, first, gap2)) strikeCane(.7, 7); };
  const feedOn = i => { film.feed = i; $('view').className = i ? 'feed' : ''; show('film-lens', !!i); };
  const LESSON = [
    { secs: 5, set() { S.phase = 'setup'; film.hands = film.torch = 1; film.lift = .55; level = 0; words('light'); }, run(k, s, dt) { const e = ease(Math.min(1, k * 1.25)), z = blend(17, 16.3, e); facing(blend(15, 13.7, e), 1.56 + Math.sin(s * 6) * .012 * (1 - e), z, 12.3, blend(1.2, 1, e), 14.9); if (k < .75 && every(s, dt, .4, .6)) Sound.step(.2); } },
    { secs: 5.6, set() { words('camera'); key('E', 'Use'); }, run(k, s, dt) { facing(13.7, 1.56, 16.3, 12.3, 1, 14.9); key(s < 3 ? 'E' : '', 'Use', s > 1.7 && s < 2.1); if (once(s, dt, 1.9)) { stand('camera', 'hall'); reachT = 1; Sound.click(); Sound.beep(2); } } },
    { secs: 6, set() { words('reader'); }, run(k, s, dt) { facing(17.5, 1.45, 14, 18.9, .45, 13); key(s > .8 && s < 3.4 ? 'E' : '', 'Use', s > 2.1 && s < 2.5); if (once(s, dt, 2.3)) { stand('reader', 'hall'); reachT = 1; Sound.click(); Sound.beep(2); } } },
    { secs: 5.4, set() { stand('camera', 'dining'); stand('reader', 'drawing'); words('rooms'); }, run(k, s, dt) { if (s < 2.7) facing(blend(12.7, 12.5, k), 1.5, 2.5, 10.7, 1.05, .8); else facing(blend(5.5, 5.6, k), 1.2, 13.7, 6.6, .45, 12.4); if (once(s, dt, 2.7)) { Sound.click(); Sound.beep(2); } } },
    { secs: 4.6, set() { words('clock'); }, run(k, s, dt) { S.min = s > 2.4 ? 0 : -1; camera(blend(16.6, 17, k), 1.7, blend(11.4, 10.8, k), -.62, .03); if (every(s, dt, 2.4, 1.1)) Sound.chime(.5); } },
    { secs: 8, set() { S.phase = 'night'; S.min = 5; FX.wave.value.w = 999; refs.patch.visible = true; sheet.position.y = -50; world.doors.find(d => d.id === 'hall-dining').open = true; Object.assign(master, { x: 17.6, z: 9.6, yaw: -.7, state: 'still', grab: false, noCane: false, tapA: 9 }); film.torch = .6; film.lift = 0; words('look'); },
      run(k, s, dt) { facing(4.6, 1.56, 15.2, 6.8, 1.35, 11); key(s < 2.4 ? 'F' : '', 'Cameras', s > 1.6 && s < 2); if (once(s, dt, 1.9)) { feedOn(1); him.root.visible = true; Sound.hiss(.2, .3); } if (once(s, dt, 3.6)) words('see'); if (s > 1.9) { const e = Math.min(1, (s - 1.9) / 5.6); master.x = blend(17.6, 14.4, e); master.z = blend(9.6, 13, e); master.yaw = Math.atan2(-3.2, 3.4); film.pace = .8; tapping(s, dt, 2.4, 1.05); } } },
    { secs: 7, set() { feedOn(0); him.root.visible = true; Object.assign(master, { x: 15, z: 5.6, yaw: 0 }); film.hands = 0; film.torch = .8; words('beep'); },
      run(k, s, dt) { master.z = blend(5.6, 11.4, Math.min(1, s / 6)); film.pace = .95; if (wide()) facing(17.9, .66, 14.5, 17.95, .56, 11.1); else facing(18.1, .72, 14.1, 18.7, .55, 13); if (master.z > 8 && every(s, dt, 2.5, .7)) Sound.beep(4); tapping(s, dt, .5, 1.05); } },
    { secs: 7.4, set() { film.hands = 1; film.torch = .8; Object.assign(master, { x: 15, z: 8.6, yaw: 0 }); words('hand'); },
      run(k, s, dt) { const e = Math.min(1, s / 5.4); master.z = blend(8.6, 13.5, e); film.pace = s < 5.4 ? .9 : 0; camera(15, 1.56, 16.5, 0, -.1); level = blend(.6, 5.2, e); if (every(s, dt, .5, blend(1, .45, e))) Sound.beep(Math.max(1, Math.round(level))); if (s < 5.6) tapping(s, dt, .6, 1.05); if (once(s, dt, 3.9)) words('red'); } }
  ];
  const howTo = then => opening(then, LESSON, STORY.howto);
  function opening(then, shots = SHOTS, text = STORY.opening) { Sound.start(); Sound.volume(opt.vol); newGame(); S.phase = 'title'; for (const id of ['title', 'end', 'lobby', 'panel']) show(id, false); state = 'opening'; film = { i: -1, s: 0, y: 1.5, torch: 0, then, shots, text }; key(''); feedOn(0); show('film', true); $('film-title').style.opacity = 0; hud(); prompt(); $('film-skip').focus({ preventScroll: true }); $('black').style.opacity = 1; nextShot(); }
  function nextShot() { film.i++; film.s = 0; film.pace = 0; film.said = false; key(''); if (!film.shots[film.i]) return cutFilm(); film.shots[film.i].set(); }
  function roll(dt) { const q = film.shots[film.i]; film.s += dt; master.t += dt; master.tapA += dt; film.posed = false; q.run(Math.min(1, film.s / q.secs), film.s, dt); if (!film.posed && him.root.visible) master.place(dt, film.pace); $('black').style.opacity = film.black ? 1 : Math.max(0, 1 - film.s * 1.8, 1 - (q.secs - film.s) * (film.leapt ? 20 : 2.5)); if (film.s >= q.secs) nextShot(); }
  function cutFilm() { if (!film) return; const { then } = film; words(''); key(''); feedOn(0); film = null; level = 0; show('film', false); $('view').className = ''; $('black').style.opacity = 0; spirits.light.intensity = 0; master.grab = false; then(); }

  /* ---------- HUD ---------- */
  const pic = id => `<svg viewBox="0 0 64 64" aria-hidden="true">${STORY.items[id].pic}</svg>`, carried = () => Object.keys(STORY.items).filter(id => S.items[id]); let bagKey = '';
  function hud() {
    crewList(); if (S && bagKey !== carried().join()) { bagKey = carried().join(); $('bag').innerHTML = carried().map(id => `<li>${pic(id)}${STORY.items[id].name}</li>`).join(''); }
    show('hud', ['play', 'feed', 'panel', 'caught', 'midnight'].includes(state)); if (!S) return; const set = S.phase === 'setup';
    $('count').textContent = set ? `To place: ${3 - S.cams.length} cameras, ${3 - S.readers.length} readers` : `Proof ${S.clues.length} of ${TOTAL}`; $('freed').textContent = set || S.phase === 'midnight' ? '' : S.freed.length ? `Freed: ${S.freed.map(f => STORY.servants[f].name).join(', ')}` : '';
    show('b-feed', S.cams.length > 0 && !S.over); show('b-pans', S.freed.includes('anthony') && night()); show('b-dark', S.freed.includes('selvam') && night());
  }
  let promptText = '', clockText = '';
  function prompt() { const s = state !== 'play' ? '' : P.hidden ? 'Come out' : focus ? focus.label() || '' : ''; if (s === promptText) return; promptText = s; $('prompt').hidden = !s; $('prompt-text').textContent = s; $('b-use').disabled = !s; }
  function toast(s, secs = 3.5) { $('toast').textContent = s; $('toast').classList.add('on'); toastT = secs; }

  /* ---------- what players can do, and what everyone is told ---------- */
  // act() asks the host to do something. The host checks it, changes the night, and tells people with cue() and tell().
  function act(name, d = {}) { if (isHost()) { if (ACTS[name]) ACTS[name](P, d); } else Net.send({ k: 'act', name, d }); }
  function cue(name, d = {}, to = null) { if (!isHost()) return; if (!to || to === P) CUES[name](d); if (coop) { if (to) { if (to !== P) Net.send({ k: 'cue', name, d }, to.peer); } else Net.send({ k: 'cue', name, d }); } }
  function tell(p, text, secs = 3.5) { cue('note', { text, secs }, p); }
  const num = (v, a, b) => { v = +v; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }, by = p => p.me && !coop ? '' : p.peer, using = (p, id, r = 3.6) => { const o = things.find(q => q.id === id); return !!o && !p.jailed && gap(p.x, p.z, o.x, o.z) < r; };
  const ACTS = {
    noise(p, d) { if (night() && !p.jailed) master.hear(p.x, p.z, num(d.r, 0, 16)); },
    talk(p, d) { if (night() && !p.jailed && S.ears) { if (master.hear(p.x, p.z, num(d.r, 0, 11)) && !p.warned) { p.warned = true; tell(p, 'He heard your voice. Talk quietly when he is near.', 5); } } },
    feel(p) { if (night() && !p.jailed) master.feel(p); },
    hide(p) { p.known = night() && (master.canSee(p, isDark(p)) || (master.state === 'hunt' && master.prey === p && master.lost < 1.1)); if (p.known) tell(p, 'He saw where you went. Get out.', 4); },
    quick(p, d) { if (QUICK[d.i]) cue('quick', { peer: p.peer, i: d.i | 0 }); },
    midnight(p) { if (S.phase === 'setup') { Net.open = false; cue('midnight', { visitors: crew.length }); } },
    clue(p, { id }) { if (!after() || S.clues.includes(id) || !STORY.clues[id] || id === 'master' || id === 'reading' || !o_visible(id)) return; if (id !== 'family' && !p.jailed && !using(p, id)) return; S.clues.push(id); for (const q of crew) if (q !== p) tell(q, `${p.me ? opt.name || 'A friend' : p.name} found something: ${STORY.clues[id].name}.`, 5); hud(); },
    rung(p) { p.rung = []; },
    number(p, { n }) { if (S.done.box || !after() || gap(p.x, p.z, .95, 4.6) > 3.6) return; if (n === S.code) { S.done.box = S.items.bangle = true; cue('found', { item: 'bangle', by: p.peer }); } else { cue('wrong', { what: 'box', n: num(n, 0, 99) }, p); master.hear(p.x, p.z, 11); } },
    doll(p, d) { if (S.done.dolls || !after() || !using(p, 'dolls')) return; if (d.p === spirits.post.selvam.room) { S.done.dolls = S.items.whistle = true; cue('found', { item: 'whistle', by: p.peer }); } else { cue('wrong', { what: 'doll' }, p); master.hear(p.x, p.z, 7); } },
    bell(p, { i }) { if (S.done.drawer || !after() || !BELLS[i] || !using(p, 'bells')) return; master.hear(p.x, p.z, 7); (p.rung = p.rung || []).push(BELLS[i]); const n = p.rung.length; if (p.rung[n - 1] !== S.bells[n - 1]) { p.rung = []; cue('wrong', { what: 'bell' }, p); master.hear(p.x, p.z, 16); } else if (n === 3) { S.done.drawer = S.items.book = true; cue('found', { item: 'book', by: p.peer }); } else cue('wrong', { what: 'more', n }, p); },
    give(p, { id }) { const q = STORY.servants[id]; if (!q || S.freed.includes(id) || !S.items[q.item] || p.jailed || gap(p.x, p.z, spirits.post[id].x, spirits.post[id].z) > 3.6) return; S.freed.push(id); S.items[q.item] = false; if (id === 'kaveri') { for (const d of world.doors) if (d.lock === 'kaveri') d.lock = null; world.buildNav(); } cue('freed', { id, by: p.peer }); },
    gong(p) { if (!night() || S.freed.length < 3 || S.hold > 0 || S.gongT > 0 || !using(p, 'gong')) return; S.gong = 40; S.gongT = 25; cue('gong'); if (master.state !== 'hunt') master.call(18.2, 11.6); },
    cane(p) { if (!night() || p.jailed || gap(p.x, p.z, master.x, master.z) > 4 || !(S.cane || S.hold > 0)) return; if (!S.cane) { S.cane = 1; master.noCane = true; cue('snap', { n: 0 }); } else if (++S.cane < 4 + (crew.length > 2 ? 2 : 0)) cue('snap', { n: S.cane }); else { unbolt(); cue('broken', { x: master.x, z: master.z }); } },
    pans(p) { if (!night() || !S.freed.includes('anthony') || S.pans > 0) return; const fooled = !(master.state === 'hunt' && gap(master.x, master.z, p.x, p.z) < 6); if (fooled && !master.away && !S.gong) { master.state = 'walk'; master.call(24.6, 5, 'called'); } cue('pans', { fooled }); },
    dim(p, { room }) { const r = roomAt(p.x, p.z); if (!night() || !S.freed.includes('selvam') || S.dim > 0 || !r || r.id !== room) return; cue('dim', { room }); },
    tattle(p, { id }) { if (!night() || S.freed.includes(id) || !spirits.post[id] || p.jailed || (S.tattle || 0) > 0) return; S.tattle = 12; cue('tattle', { id, by: p.peer }); master.call(p.x, p.z, 'hear'); },
    equip(p, { what, room }) { const l = what === 'camera' ? S.cams : what === 'reader' ? S.readers : null, q = SPOTS[room]; if (!l || !q || l.length > 2 || l.some(c => c.room === room) || S.phase === 'free' || !using(p, `${what}-${room}`)) return; const r = ROOMS.find(o => o.id === room), x = q[what === 'camera' ? 0 : 2], z = q[what === 'camera' ? 1 : 3]; l.push({ x, z, yaw: +Math.atan2((r.x0 + r.x1) / 2 - x, (r.z0 + r.z1) / 2 - z).toFixed(3), room }); cue('equip', { what, room, n: S.cams.length + S.readers.length, by: p.peer }); },
    door(p, { id }) { const d = world.door(id); if (!d || d.lock || gap(p.x, p.z, d.x, d.z) > 3) return; if (d.bolt) { if (p.jailed) return; unbolt(p); d.open = true; return; } d.open = !d.open; },
    leave(p, { by: way }) { if (p.jailed) return; if (crew.some(q => q.jailed || q.taking)) return tell(p, 'Someone is still locked in the counting room. You cannot leave them here.', 5); if (way === 'front' ? S.phase !== 'free' : !night() || !S.freed.includes('kaveri')) return; const proof = S.clues.length >= NEED(); cue('finish', { kind: proof ? way === 'front' ? 'broken' : 'escaped' : 'disbelieved' }); }
  };
  const QUICK = ["He's coming!", 'Over here', 'Stand still', 'I found something', 'Help me', 'Let us go'];
  const cell = () => world.doors.filter(d => d.id.includes('counting'));
  function unbolt(p) { const were = crew.filter(q => q.jailed); for (const q of crew) q.jailed = false; for (const d of cell()) d.bolt = false; world.buildNav(); if (were.length && p) { S.saved++; cue('note', { text: `${p.me ? opt.name || 'A friend' : p.name} drew the bolt. ${were.map(q => q.me ? opt.name || 'Your friend' : q.name).join(' and ')} can come out.`, secs: 5, sound: 'unlock' }); } }
  // He has someone. Alone, you lose time. With friends, you are locked up until one of them comes for you.
  function settle(dt) {
    for (const c of [...S.catches]) { if ((c.t -= dt) > 0) continue; S.catches.splice(S.catches.indexOf(c), 1); c.p.taking = false; S.caught++; if (!crew.includes(c.p)) continue; const all = crew.every(p => p === c.p || p.jailed || p.taking); Object.assign(c.p, { x: 6.6, z: 7.6, hidden: null, spot: null });
      if (all) { unbolt(); S.min += 45; S.catches.length = 0; for (const p of crew) p.taking = false; if (S.min >= 360) { S.min = 360; cue('taken', { peer: c.p.peer, all }); cue('finish', { kind: 'counted' }); return; } } else { c.p.jailed = true; for (const d of cell()) { d.open = false; d.bolt = true; } world.buildNav(); }
      { // He does not wait in the same place every time, and never near anyone.
        const far = mix(PATROL.filter(q => world.cell(q[0], q[1]) && world.path(15, 13, q[0], q[1]) && crew.every(p => p === c.p ? gap(q[0], q[1], 6.6, 7.6) > 11 : gap(q[0], q[1], p.x, p.z) > 7)))[0] || [23.4, 34]; master.reset(far[0], far[1], 7); } S.gong = 0; cue('taken', { peer: c.p.peer, all, min: S.min }); }
  }
  // With friends, everyone dreams a different piece of what the others need.
  function dream() { const n = crew.length; if (n < 2) return; S.visions = []; const kinds = ['bell', 'selvam', 'count', 'paper'].slice(0, n); mix([...crew]).forEach((p, i) => S.visions.push({ peer: p.peer, kind: kinds[i] })); S.dreamT = 16; }
  function sendDream(v) { const p = who(v.peer); if (!p) return; const q = S.picks.find(id => !S.clues.includes(id)) || S.picks[0], [x, , z] = SPOT[q][S.spots[q]]; tell(p, 'You had a vision. Only you can see it. Open your notebook, then tell your friends.', 7); cue('vision', { text: { bell: `The third bell is the ${S.bells[2]}.`, selvam: `Selvam is standing in the ${roomName(POSTS.selvam[spirits.pick.selvam].room)}.`, count: `Ghost guests at the dining table. There are ${S.guests}.`, paper: `There is a hidden paper in the ${roomAt(x, z).name}.` }[v.kind] }, p); }

  const sounds = { pen: () => Sound.pen(.5), click: () => Sound.click(), beep: () => Sound.beep(4), unlock: () => Sound.unlock() };
  const CUES = {
    note(d) { toast(String(d.text).slice(0, 220), num(d.secs, 1, 9)); if (sounds[d.sound]) sounds[d.sound](); hud(); },
    felt() { toast(S.seen.felt ? 'You moved in the ring. He is coming.' : 'You moved when the ring touched you. He felt it, and he is coming!', 5); S.seen.felt = true; Sound.sting(.25); },
    spotted(d) { const p = who(d.peer); Sound.growl(.5, panTo(master.x, master.z)); if (!p || p.me) { Sound.sting(.6); toast('He sees you. Run!'); } else toast(`He is chasing ${p.name}!`); },
    silent() { if (!S.seen.silent) { S.seen.silent = true; toast('The taps stopped. He is listening. Be quiet.', 5); } },
    tap({ q, fast }) { const x = +q[0], z = +q[1], d = gap(x, z, P.x, P.z), other = isUp(z) !== isUp(P.z), wall = other || !world.clear(P.x, P.z, x, z, 2, null, true); master.tapA = 0; if (live() || (coop && state === 'panel')) Sound.tap(Math.max(.02, Math.min(.95, 1.15 / (1 + d * (wall ? .3 : .2)))) * (other ? .7 : 1), panTo(x, z), wall, fast); if (!fast || (S.tapN = (S.tapN || 0) + 1) % 2) ring({ x, z, wy: +q[2], up: isUp(z) }, !!fast, master.tune.ring * (fast ? 1.15 : 1)); },
    caught(d) { const p = who(d.peer); if (p && !p.me) { Sound.scream(Math.max(.12, .5 - gap(p.x, p.z, P.x, P.z) * .02), 1.2); toast(`He caught ${p.name}!`, 4); return; } if (state === 'feed') closeFeed(); if (state === 'panel') { afterPanel = null; show('panel', false); lock(); } state = 'caught'; scare = 0; P.hidden = null; lunge = null; veil(); Sound.caught(); Sound.scream(.9, 1.4); master.grab = true; focus = null; prompt(); },
    taken(d) {
      const p = who(d.peer); if (d.min !== undefined) S.min = +d.min; if (p && p.me) { Object.assign(P, { x: 6.6, z: 7.6, yaw: 1.2, pitch: 0, crouch: false, hidden: null, breath: 1, tired: false }); P.jailed = !d.all; if (state === 'caught') state = 'play'; if (isHost()) master.grab = false; hud(); Sound.chime(.4); setTimeout(() => { $('black').style.opacity = 0; }, 500); toast(d.all ? `He caught you. You wake up in the counting room. It is ${time()}.` : 'He locked you in the counting room. A friend can open the door. Press F to watch the cameras.', 7); }
      else if (d.all) { P.jailed = false; Sound.chime(.4); toast(`He caught all of you. It is now ${time()}. The door is open.`, 6); } else if (p) toast(`${p.name} is locked in the counting room. Go and let them out.`, 6);
    },
    wrong({ what, n }) { if (what === 'more') return say(`${n} of 3. Keep going.`); Sound.no(); if (what === 'box') { Sound.slam(.3); say(`${n} is wrong. That was loud!`); } else if (what === 'doll') say('Wrong room. Go and find the real Selvam.'); else { say('Wrong bells. That was loud! Start again.'); for (let k = 0; k < 5; k++) setTimeout(() => Sound.bell(k), k * 90); } },
    found({ item, by: id }) { if (!FOUND[item]) return; S.items[item] = true; S.done[{ bangle: 'box', whistle: 'dolls', book: 'drawer' }[item]] = true; const p = who(id); Sound.unlock(); Sound.pick(); hud(); if (p && !p.me) { if (state === 'panel' && $('say')) closePanel(); return toast(`${p.name} has found ${{ bangle: "Kaveri's bangle", whistle: "Selvam's whistle", book: "Anthony's cook book" }[item]}. Anyone can give it back.`, 6); } read(`<div class="prize">${pic(item)}</div>` + FOUND[item](), () => toast(objective().text, 6)); if (item === 'bangle' && !opt.few) { S.dark.counting = 5; Sound.sputter(); } },
    freed({ id, by: from }) { const q = STORY.servants[id]; if (!q) return; if (!S.freed.includes(id)) S.freed.push(id); S.items[q.item] = false; if (id === 'kaveri') { for (const d of world.doors) if (d.lock === 'kaveri') d.lock = null; world.buildNav(); } spirits.tint(id, true); Sound.free(); flash = .5; hud(); const p = who(from), tip = () => toast({ kaveri: 'The study and the chapel are open. The chapel has a garden door.', anthony: touch() ? 'Tap Pans to send the Master to the kitchen.' : 'Press 1 to send the Master to the kitchen.', selvam: touch() ? 'Tap Dark to turn off the lamps near you.' : 'Press 2 to turn off the lamps in your room.' }[id], 6); if (p && !p.me) { toast(`${p.name} has freed ${q.name}.`, 3); setTimeout(tip, 3200); } else read(q.freed, tip, 'dark'); },
    gong() { S.gongT = 25; Sound.gong(); shake = .5; toast('He is coming! Stay near the gong. The servants will catch him.', 5); },
    hold(d) { S.hold = 12; spirits.gather(+d.x, +d.z); Sound.sting(.5); Sound.free(); shake = .6; toast('They are holding him. Take the cane!', 5); },
    snap({ n }) { S.cane = Math.max(S.cane, n || 1); Sound.snap(); shake = 1; flash = .4; if (!n) toast(coop ? 'You have the cane. Everyone, break it!' : 'Break it!'); },
    broken(d) { master.x = +d.x; master.z = +d.z; P.jailed = false; broken(); },
    pans({ fooled }) { S.pans = 110; Sound.pans(Math.max(.15, .8 - gap(P.x, P.z, 24, 3.7) * .03), panTo(24, 3.7)); toast(fooled ? 'The pans crash. The Master goes to the kitchen.' : 'It did not work. He is too close to you.', 4); hud(); },
    dim({ room }) { const r = ROOMS.find(q => q.id === room); if (!r) return; S.dim = 60; S.dark[room] = 40; Sound.sputter(); Sound.air(1800, 1, [[.1, .1], [.7, 0, .5]]); toast(`The lamps in the ${r.name} are off. He cannot see well there.`, 4); hud(); },
    tattle({ id, by: from }) { const q = STORY.servants[id], p = who(from); if (!q) return; spirits.call = 14; spirits.who = id; const at = spirits.post[id]; Sound.scream(Math.max(.06, .24 - gap(at.x, at.z, P.x, P.z) * .012), .9); toast(!p || p.me ? `${q.name} is shouting for the Master. Get away!` : `${q.name} told the Master where ${p.name} is.`, 5); },
    equip({ what, room, n, by: from }) { const p = who(from); Sound.click(); Sound.beep(2); hud(); toast(n === 6 ? 'All done. Now go to the tall clock in the hall.' : `${what === 'camera' ? 'Camera' : 'Reader'} is on in the ${roomName(room)}${p && !p.me ? ', set by ' + p.name : ''}.`); if (S.phase === 'setup') { const here = (roomAt(P.x, P.z) || {}).id; if (n === 3 && here !== 'drawing') { sheetTo(13.8, 12, 0); Sound.scrape(.3, .5); } if (n === 5 && !['hall', 'landing'].includes(here)) { sheetTo(18.6, 9.3, 0); Sound.tap(.18, -.6, true); } } },
    midnight(d) { S.visitors = num(d.visitors, 1, 4) | 0; midnight(); },
    vision(d) { S.vision = esc(String(d.text).slice(0, 200)); Sound.whisper(.6, 0); Sound.free(); flash = .5; },
    quick({ peer, i }) { const p = who(peer); if (!p || !QUICK[i]) return; p.word = QUICK[i]; p.wordT = 4; Sound.tone('sine', 660 + i * 40, 640, .12, .06); toast(`${p.me ? 'You' : p.name}: ${QUICK[i]}`, 3); },
    finish({ kind }) { if (STORY.endings[kind]) finish(kind); },
    begin(w) { coop = true; begin(w); }
  };

  /* ---------- sharing the night ---------- */
  const STATES = ['rest', 'walk', 'listen', 'hear', 'called', 'hunt', 'search', 'still', 'held', 'gone'], PEN = ['gone', 'wait', 'come', 'write'], num2 = v => Math.round(v * 100) / 100;
  let sentWorld = '', netT = 0, target = null;
  // The slow part: everything that changes when somebody does something.
  const worldNow = () => ({ ph: S.phase, cams: S.cams, readers: S.readers.map(({ x, z, yaw, room }) => ({ x, z, yaw, room })), items: S.items, freed: S.freed, clues: S.clues, done: S.done, bells: S.bells, guests: S.guests, visitors: S.visitors, code: S.code, picks: S.picks, spots: S.spots, rule: S.rule, mode: S.mode, ears: S.ears, posts: spirits.pick, clerkOn: S.clerkOn, cane: S.cane, caught: S.caught, named: S.named, saved: S.saved, doors: world.doors.map(d => (d.open ? 1 : 0) + (d.bolt ? 2 : 0) + (d.lock ? 4 : 0)).join(''), jailed: crew.filter(p => p.jailed).map(p => p.peer) });
  // Take only what we expect, in the shape we expect it.
  function take(w) {
    const ids = (l, ok) => (Array.isArray(l) ? l : []).filter(q => ok.includes(q)), spots = l => (Array.isArray(l) ? l : []).slice(0, 3).filter(q => q && SPOTS[q.room]).map(q => ({ x: num(q.x, 0, 28), z: num(q.z, 0, 38), yaw: num(q.yaw, -7, 7), room: q.room })), rooms = Object.keys(STORY.clues);
    S.cams = spots(w.cams); S.readers = spots(w.readers); S.freed = ids(w.freed, ['kaveri', 'anthony', 'selvam']); S.clues = ids(w.clues, rooms); S.bells = ids(w.bells, BELLS); S.picks = ids(w.picks, EXTRA); for (const k of ['bangle', 'whistle', 'book']) S.items[k] = !!(w.items || {})[k]; for (const k of ['box', 'dolls', 'drawer']) S.done[k] = !!(w.done || {})[k]; for (const k of ['guests', 'visitors', 'code', 'cane', 'caught', 'named', 'saved']) S[k] = num(w[k], 0, 999) | 0; S.rule = RULES[w.rule] ? w.rule : ''; S.mode = TUNE[w.mode] ? w.mode : 'hunted'; S.ears = !!w.ears; S.clerkOn = !!w.clerkOn; for (const id in SPOT) S.spots[id] = num((w.spots || {})[id], 0, SPOT[id].length - 1) | 0; arrange(); tuneUp(); if (w.posts) spirits.place(w.posts);
    let locks = false; world.doors.forEach((d, i) => { const b = +String(w.doors)[i] || 0, lock = b & 4 ? d.lock || DOORS[i].lock : null, bolt = !!(b & 2); if (!!lock !== !!d.lock || bolt !== !!d.bolt) locks = true; d.open = !!(b & 1); d.bolt = bolt; d.lock = lock; }); if (locks) world.buildNav(); const j = Array.isArray(w.jailed) ? w.jailed : []; for (const p of crew) p.jailed = j.includes(p.peer); hud();
  }
  function share(dt) {
    if (!coop || !Net.on || (netT += dt) < 1 / 15) return; netT = 0; const h = P.hidden, mine = [num2(P.x), num2(P.z), num2(P.yaw), num2(P.pitch), P.crouch ? 1 : 0, h ? 1 : 0, P.voice ? 1 : 0, Voice.radio ? 1 : 0, reachT > 0 ? 1 : 0, P.moving > 0 ? 1 : 0, h ? num2(h.x) : 0, h ? num2(h.z) : 0];
    if (!Net.host) return Net.send({ k: 'p', q: mine }); const w = JSON.stringify(worldNow()); if (w !== sentWorld) { sentWorld = w; Net.send({ k: 'w', w: JSON.parse(w) }); hud(); }
    Net.send({ k: 't', m: [num2(master.x), num2(master.z), num2(master.yaw), STATES.indexOf(master.state), master.grab && !lunge && S.leer !== 1 ? 1 : 0, master.held ? 1 : 0, master.noCane ? 1 : 0], c: [num2(clerk.x), num2(clerk.z), num2(clerk.yaw), PEN.indexOf(clerk.state), num2(clerk.ink)], min: num2(S.min), p: crew.map(p => [p.peer, ...(p.me ? mine : p.q || mine)]) });
  }
  function heard(p, q) { if (!Array.isArray(q) || q.length < 12) return; p.q = q.slice(0, 12).map(v => num(v, -400, 400)); const [x, z, yaw, pitch, cr, hid, vo, ra, re, mv, hx, hz] = p.q; if (!roomAt(x, z)) return; Object.assign(p, { tx: x, tz: z, yaw2: yaw, pitch: num(pitch, -1.5, 1.5), crouch: !!cr, voice: !!vo, radio: !!ra, reach: !!re, moving: mv ? .1 : 0 }); if (isHost() && !p.taking) { p.x = x; p.z = z; } if (hid) p.hidden = { x: num(hx, 0, 28), z: num(hz, 0, 38) }; else { p.hidden = null; p.known = false; } }
  function roster() { return crew.map(p => [p.me ? Net.id : p.peer, p.n, p.me ? opt.name || 'Host' : p.name]); }
  function addPlayer(peer, n, name) { let p = who(peer); if (!p) { p = { peer, n, name, x: 15, z: 16.6, tx: 15, tz: 16.6, yaw: 0, yaw2: 0, pitch: 0, y: EYE, moving: 0, hidden: null, jailed: false, sensed: 0, rung: [] }; crew.push(p); p.body = feet(CAST.visitor(COLOURS[n % 4], n)); p.tag = tagFor(name, COLOURS[n % 4]); p.body.root.add(p.tag); p.body.root.visible = false; scene.add(p.body.root); } return p; }
  function removePlayer(p) { if (!p || p.me) return; crew.splice(crew.indexOf(p), 1); scene.remove(p.body.root); Voice.end(p.peer); }
  function tagFor(name, colour) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(512, 96, g => { g.clearRect(0, 0, 512, 96); g.font = '600 52px Cabin, sans-serif'; g.textAlign = 'center'; g.lineWidth = 9; g.strokeStyle = 'rgba(4,10,9,.85)'; g.strokeText(name, 256, 62); g.fillStyle = colour; g.fillText(name, 256, 62); }), transparent: true, depthWrite: false, depthTest: false, fog: false })); s.scale.set(1.1, .206, 1); s.position.y = 2.02; s.noShadow = true; return s; }

  const HOOKS = {
    call: c => Voice.answer(c),
    join(id, name) { const used = crew.map(p => p.n), n = [1, 2, 3].find(i => !used.includes(i)); while (crew.some(p => (p.me ? opt.name : p.name) === name)) name = name.slice(0, 12) + ' ' + (n + 1); addPlayer(id, n, name); Net.send({ k: 'you', n, room: Net.code }, id); tellRoster(); toast(`${name} has joined.`); if (coop && S.phase === 'setup') Net.send({ k: 'cue', name: 'begin', d: worldNow() }, id); lobby(); },
    left(id) {
      if (!Net.host) { const why = Net.refused; return toTitle(why === 'full' ? 'That room already has four players.' : why === 'late' ? 'That game has already started. Ask them to let you in next time.' : why === 'version' ? 'You and your friend have different versions of the game. Reload the page and try again.' : 'The host has left, so the night is over.'); }
      const p = who(id); if (!p) return; removePlayer(p); toast(`${p.name} has left.`, 4); if (S && coop) { S.catches = S.catches.filter(c => c.p !== p); if (night() || S.phase === 'midnight') { const v = S.visions.find(q => q.peer === id); if (v && crew.length) { v.peer = pick(crew).peer; if (!(S.dreamT > 0)) sendDream(v); } if (crew.length && crew.every(q => q.jailed)) { unbolt(); S.min += 45; cue('taken', { all: true, min: S.min }); } } } tellRoster(); lobby();
    },
    msg(id, m) {
      if (Net.host) { const p = who(id); if (!p) return; if (m.k === 'p') heard(p, m.q); else if (m.k === 'act' && coop && Object.prototype.hasOwnProperty.call(ACTS, m.name) && m.d && typeof m.d === 'object') ACTS[m.name](p, m.d); return; }
      if (m.k === 'you') { P.n = num(m.n, 1, 3) | 0; lobby(); }
      else if (m.k === 'crew' && Array.isArray(m.l)) { const l = m.l.slice(0, 4).filter(q => Array.isArray(q) && typeof q[0] === 'string'); for (const p of [...crew]) if (!p.me && !l.some(q => q[0] === p.peer)) removePlayer(p); for (const [peer, n, name] of l) if (peer !== Net.id) addPlayer(peer, num(n, 0, 3) | 0, Net.name(name)); lobby(); hud(); }
      else if (m.k === 'cue' && Object.prototype.hasOwnProperty.call(CUES, m.name)) CUES[m.name](m.d && typeof m.d === 'object' ? m.d : {});
      else if (m.k === 'w' && m.w && coop) take(m.w);
      else if (m.k === 't' && coop && Array.isArray(m.m) && Array.isArray(m.c)) { const q = m.m.map(v => num(v, -99, 99)), c = m.c.map(v => num(v, -99, 99)); target = { m: { x: q[0], z: q[1], yaw: q[2], state: STATES[q[3]] || 'rest', grab: !!q[4], held: q[5], noCane: !!q[6] }, c: { x: c[0], z: c[1], yaw: c[2], state: PEN[c[3]] || 'gone', ink: c[4] } }; if (state !== 'midnight') S.min = num(m.min, -20, 360); for (const [peer, ...r] of (Array.isArray(m.p) ? m.p.slice(0, 4) : [])) { const p = who(peer); if (p && !p.me) heard(p, r); } }
    }
  };
  function tellRoster() { if (Net.host) Net.send({ k: 'crew', l: roster() }); }
  function quit() { coop = false; for (const p of [...crew]) removePlayer(p); Voice.leave(); Net.leave(); P.n = 0; P.peer = 'me'; P.voice = P.jailed = false; target = null; sentWorld = ''; }

  // Friends: where they are, how they move, and how loud they sound to you.
  function friendsNow(dt) {
    Voice.update(dt); P.voice = Voice.on; const others = crew.filter(p => !p.me); if (coop || Net.on) Voice.sync(others);
    for (const p of others) {
      const b = p.body; if (state === 'ending') { b.root.visible = S.over === 'counted'; b.beam.visible = b.bulb.visible = p.tag.visible = false; posePerson(b, dt); b.body.rotation.x = 0; Voice.hear(p.peer, { everywhere: true }); continue; } if (!coop || state === 'title') { b.root.visible = false; Voice.hear(p.peer, { everywhere: true }); continue; }
      const jump = Math.abs((p.tz || 0) - (p.vz ?? 1e9)) > 3 || Math.abs(p.tx - (p.vx ?? 1e9)) > 3, k = jump ? 1 : Math.min(1, dt * 11), ox = p.vx, oz = p.vz; p.vx = jump ? p.tx : p.vx + (p.tx - p.vx) * k; p.vz = jump ? p.tz : p.vz + (p.tz - p.vz) * k; if (!isHost()) { p.x = p.vx; p.z = p.vz; } let a = p.yaw2 - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); p.yaw += a * Math.min(1, dt * 12); const v = jump ? 0 : Math.hypot(p.vx - ox, p.vz - oz) / Math.max(.001, dt); p.pace = (p.pace || 0) + (v - (p.pace || 0)) * Math.min(1, dt * 8);
      const w = toWorld(p.vx, p.vz), d = gap(P.x, P.z, p.vx, p.vz), wall = d > 1.5 && !world.clear(P.x, P.z, p.vx, p.vz, 1.5, null, true); b.root.position.set(w.x, w.y, w.z); b.root.rotation.y = p.yaw + Math.PI; b.root.visible = !p.hidden && isUp(p.vz) === isUp(P.z) || (!p.hidden && d < 9); poseCrew(b, dt, p, t + p.n * 2); b.beam.visible = b.bulb.visible = state !== 'caught'; p.tag.visible = d < 11 && !wall && d > .8; p.tag.scale.set(1.1 * Math.max(.7, d / 5), .206 * Math.max(.7, d / 5), 1);
      Voice.hear(p.peer, { d, wall, pan: panTo(p.vx, p.vz), radio: p.radio }); p.wordT = Math.max(0, (p.wordT || 0) - dt); if ((p.checkT = (p.checkT || 0) - dt) < 0) { p.checkT = .15; p.speaking = p.voice && Voice.speaking(p.peer); }
    }
    if (coop && Voice.loud && night() && (S.talkT = (S.talkT || 0) - dt) < 0) { S.talkT = .5; act('talk', { r: 2.5 + Voice.loud * 7 }); } if ((listT -= dt) < 0 && (coop || Net.on)) { listT = .2; crewList(); }
  }
  let listT = 0, listed = '';
  function crewList() { if (!$('crew')) return; const l = coop || Net.on ? crew.map(p => [p.me ? opt.name || 'You' : p.name, COLOURS[p.n % 4], p.me ? Voice.loud > 0 : !!p.speaking, p.jailed ? 'locked in' : p.me ? Voice.on ? Voice.listen ? 'listening' : Voice.muted ? 'muted' : Voice.radio ? 'walkie-talkie' : '' : '' : p.radio ? 'walkie-talkie' : '']) : [], key = JSON.stringify([l, coop, Net.on, Voice.on]); if (key === listed) return; listed = key; for (const id of ['crew', 'lobby-crew']) { $(id).textContent = ''; for (const [name, c, on, note] of l) { const li = document.createElement('li'), dot = document.createElement('i'); dot.style.background = c; if (on) li.className = 'on'; li.append(dot, name); if (note) { const s = document.createElement('small'); s.textContent = note; li.append(s); } $(id).append(li); } } show('b-voice', !!(coop && Net.on)); show('b-radio', !!(coop && Voice.on && !Voice.listen)); show('b-say', !!(coop && Net.on)); $('b-voice').lastChild.textContent = !Voice.on ? 'Join voice' : Voice.listen ? 'Leave voice' : Voice.muted ? 'Unmute' : 'Mute'; $('l-voice').textContent = !Voice.on ? 'Join voice' : 'Leave voice'; }
  async function voiceKey(fromLobby) { if (Voice.on && (fromLobby || Voice.listen)) { Voice.leave(); listed = ''; return crewList(); } if (Voice.on) { Voice.muted = !Voice.muted; Voice.gate(); listed = ''; return crewList(); } Voice.volume = opt.voice; Voice.hold = !!opt.hold; const r = await Voice.join(), s = r === 'on' ? (touch() ? 'Voice is on. Near friends sound louder. Hold Walkie to reach everyone.' : 'Voice is on. Near friends sound louder. Hold V to reach everyone.') : r === 'listen' ? 'Your microphone is off or blocked, so you can only listen. You can allow it in the browser and join again.' : 'Voice could not start.'; listed = ''; crewList(); if (fromLobby) $('lobby-note').textContent = s; else toast(s, 6); }

  /* ---------- the lobby ---------- */
  function lobby() { if (Net.on) background(true); if ($('lobby').hidden) return; const inn = Net.on; show('lobby-in', inn); show('lobby-out', !inn); if (!inn) return; $('lobby-code').textContent = Net.code; show('l-start', Net.host); show('lobby-set', Net.host); $('lobby-note').textContent = Net.host ? crew.length > 1 ? 'Start when everyone is here. Friends can still join until midnight.' : 'Send the code or the link to up to three friends.' : 'You are in. The host starts the night.'; listed = ''; crewList(); }
  function openLobby(code = '') { state = 'title'; show('title', false); show('lobby', true); $('l-name').value = opt.name; $('l-code').value = code; show('lobby-in', false); show('lobby-out', true); $('lobby-err').textContent = ''; (opt.name ? $('l-code') : $('l-name')).focus({ preventScroll: true }); }
  const TROUBLE = { 'peer-unavailable': 'That code is wrong. Ask your friend for the code again.', offline: 'You are not online. Check your internet.', timeout: 'We found the room, but could not connect. Try the same Wi-Fi as your friend.' };
  async function enter(host) {
    Sound.start(); opt.name = Net.name($('l-name').value); if (!$('l-name').value.trim()) { $('lobby-err').textContent = 'Type a name first, so your friends know who you are.'; return $('l-name').focus(); } if (!host && Net.tidy($('l-code').value).length < 5) { $('lobby-err').textContent = 'Room codes have five letters.'; return $('l-code').focus(); } saveOpt(); for (const id of ['l-create', 'l-join']) $(id).disabled = true; $('lobby-err').textContent = host ? 'Making a room.' : 'Joining the room.';
    try { if (host) await Net.create(HOOKS); else await Net.join($('l-code').value, opt.name, HOOKS); P.peer = Net.id; $('lobby-err').textContent = ''; lobby(); } catch (e) { console.info('Room:', e.type || e.message); $('lobby-err').textContent = TROUBLE[e.type] || TROUBLE[e.message] || 'We cannot connect right now. Try again in a minute. You can still play alone.'; } for (const id of ['l-create', 'l-join']) $(id).disabled = false;
  }
  function startTogether() { if (!Net.host) return; coop = true; Net.open = true; begin(); Net.send({ k: 'cue', name: 'begin', d: worldNow() }); sentWorld = ''; }

  /* ---------- input ---------- */
  function talkKeys(k, on) { if (!coop) return false; if (k === 'v') Voice.radio = on && Voice.on && !Voice.listen; else if (k === 't' && opt.hold) Voice.talk = on; else return false; Voice.gate(); return true; }
  function quick(on) { show('quick', on); }
  function shout(i) { quick(false); act('quick', { i }); }
  function special(k, e) {
    if (coop && !$('quick').hidden && k >= '1' && k <= '6') { shout(+k - 1); return true; } if (coop && !e.repeat && state === 'play') { if (k === 'q') { quick($('quick').hidden); return true; } if (k === 'm') { voiceKey(); return true; } }
    if (state === 'feed') { if (e.repeat) return true; if (k === 'arrowleft' || k === 'a') tune(-1); else if (k === 'arrowright' || k === 'd') tune(1); else if (['f', 'escape', 'e', ' '].includes(k)) closeFeed(); e.preventDefault(); return true; }
    if (state !== 'play' || e.repeat) return false; if (k === 'f') openFeed(); else if (k === '1') pans(); else if (k === '2') dim(); else return false; return true;
  }
  const canvas = $('view'); let drag = null, ours = false;
  function lock() { if (document.body.classList.contains('touch') || !canvas.requestPointerLock) return; try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* drag to look instead */ } }
  function unlock() { if (document.pointerLockElement) { ours = true; document.exitPointerLock(); } }
  function turn(dx, dy, k) {
    P.yaw -= dx * k * opt.sens; P.pitch = Math.max(-1.35, Math.min(1.35, P.pitch - dy * k * opt.sens));
    if (P.hidden) { let a = P.yaw - P.hidden.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const m = P.hidden.y === .42 ? 3.2 : .8; P.yaw = P.hidden.yaw + Math.max(-m, Math.min(m, a)); P.pitch = Math.max(-.4, Math.min(.5, P.pitch)); }
  }
  function use() { if (state !== 'play') return; if (P.hidden) leaveHide(); else if (focus && focus.label()) { reachT = 1; focus.use(); } prompt(); }
  function crouch() { if (state === 'play' && !P.hidden) { P.crouch = !P.crouch; $('b-crouch').setAttribute('aria-pressed', P.crouch); } }
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) return; if (state === 'play' && !ours) notebook(true); ours = false; });
  document.addEventListener('mousemove', e => { if (document.pointerLockElement === canvas && (state === 'play' || state === 'midnight')) turn(e.movementX, e.movementY, .0022); });
  addEventListener('keydown', e => {
    if (state === 'opening') { if (['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); if (!e.repeat) cutFilm(); } return; }
    if (e.target.matches && e.target.matches('input')) return; const k = e.key.toLowerCase(); if (!e.repeat && talkKeys(k, true)) return;
    if (state === 'panel') {
      if (!e.repeat && (k === 'escape' || k === 'n' || k === 'e')) { e.preventDefault(); if ($('sheet').querySelector('[data-act=close]')) closePanel(); } return;
    }
    if (special(k, e)) return;
    if (state !== 'play') return;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    keys[e.code] = true; if (e.repeat) return;
    if (k === 'e') use(); else if (k === 'c') crouch(); else if (k === 'n') notebook(); else if (k === 'escape') notebook(true);
  });
  addEventListener('keyup', e => { keys[e.code] = false; talkKeys(e.key.toLowerCase(), false); });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; Voice.radio = Voice.talk = false; Voice.gate(); });
  document.addEventListener('visibilitychange', () => { if (coop || Net.on) return; if (document.hidden && (state === 'play' || state === 'feed')) notebook(true); Sound.hush(document.hidden); });
  // With friends the night goes on while this tab is in the background, so a worker keeps the clock.
  // While friends are connected a timer keeps the night moving if the browser stops drawing this window.
  let ticker = null; function background(on) { if (!on) { if (ticker) ticker.terminate(); ticker = null; return; } if (ticker) return; ticker = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 40)'], { type: 'text/javascript' }))); ticker.onmessage = () => { if (!(coop || Net.on)) return background(false); if (document.hidden || performance.now() - then > 200) step(performance.now()); }; }
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') document.body.classList.add('touch'); }, true);
  const touches = new Map();
  canvas.addEventListener('pointerdown', e => {
    if (state !== 'play') return;
    if (e.pointerType === 'touch') {
      const left = e.clientX < innerWidth * .45 && ![...touches.values()].some(q => q.left); touches.set(e.pointerId, { left, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
      if (left) { $('stick').style.transform = `translate(${e.clientX - 60}px,${e.clientY - 60}px)`; $('stick').classList.add('on'); }
    } else { if (!document.pointerLockElement) lock(); drag = { x: e.clientX, y: e.clientY }; }
    try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* synthetic event */ }
  });
  canvas.addEventListener('pointermove', e => {
    const q = touches.get(e.pointerId);
    if (q) {
      if (q.left) { let dx = (e.clientX - q.x0) / 50, dy = (e.clientY - q.y0) / 50; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } stick.x = dx; stick.y = dy; $('knob').style.transform = `translate(${dx * 38}px,${dy * 38}px)`; }
      else { turn(e.clientX - q.x, e.clientY - q.y, .0052); q.x = e.clientX; q.y = e.clientY; }
    } else if (drag && !document.pointerLockElement && state === 'play') { turn(e.clientX - drag.x, e.clientY - drag.y, .004); drag = { x: e.clientX, y: e.clientY }; }
  });
  const lift = e => { const q = touches.get(e.pointerId); if (q && q.left) { stick.x = stick.y = 0; $('stick').classList.remove('on'); $('knob').style.transform = ''; } touches.delete(e.pointerId); drag = null; };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('contextmenu', e => e.preventDefault());
  $('b-use').onclick = $('prompt').onclick = use; $('b-crouch').onclick = crouch; $('b-note').onclick = () => { if (state === 'play') notebook(); }; $('b-feed').onclick = () => state === 'feed' ? closeFeed() : openFeed(); $('b-pans').onclick = pans; $('b-dark').onclick = dim; $('f-prev').onclick = () => tune(-1); $('f-next').onclick = () => tune(1); $('f-close').onclick = closeFeed;
  $('b-run').onclick = () => { touchRun.on = !touchRun.on; $('b-run').setAttribute('aria-pressed', touchRun.on); }; $('start').onclick = () => { if (opt.film) return begin(); opt.film = true; saveOpt(); opening(() => begin()); }; $('watch').onclick = () => opening(() => toTitle()); $('howto').onclick = () => howTo(() => toTitle()); $('film-skip').onclick = () => cutFilm(); $('again').onclick = () => coop ? startTogether() : begin(); $('home').onclick = () => toTitle(); $('together').onclick = () => openLobby(); $('l-back').onclick = $('l-leave').onclick = () => toTitle(); $('l-create').onclick = () => enter(true); $('lobby-form').onsubmit = e => { e.preventDefault(); enter(false); }; $('l-start').onclick = startTogether; $('l-voice').onclick = () => voiceKey(true);
  $('l-link').onclick = async () => { const s = location.href.split('#')[0] + '#room-' + Net.code.toLowerCase(); try { await navigator.clipboard.writeText(s); $('l-link').textContent = 'Link copied'; } catch (e) { $('lobby-note').textContent = s; } setTimeout(() => { $('l-link').textContent = 'Copy link'; }, 2500); };
  $('b-voice').onclick = () => voiceKey(); $('b-say').onclick = () => quick($('quick').hidden); $('quick').innerHTML = QUICK.map((q, i) => `<button data-q="${i}"><kbd>${i + 1}</kbd>${q}</button>`).join(''); $('quick').onclick = e => { const b = e.target.closest('button'); if (b) shout(+b.dataset.q); }; { const b = $('b-radio'), on = v => e => { e.preventDefault(); talkKeys('v', v); b.setAttribute('aria-pressed', v); }; b.onpointerdown = on(true); b.onpointerup = b.onpointercancel = b.onpointerleave = on(false); }
  document.querySelectorAll('[name=mode],[name=mode2]').forEach(r => { r.checked = r.value === opt.mode; r.onchange = () => { opt.mode = r.value; saveOpt(); document.querySelectorAll('[name=mode],[name=mode2]').forEach(q => { q.checked = q.value === opt.mode; }); }; }); document.querySelectorAll('[data-opt]').forEach(r => { r.checked = !!opt[r.dataset.opt]; r.onchange = () => { opt[r.dataset.opt] = r.checked; saveOpt(); document.querySelectorAll('[data-opt]').forEach(q => { q.checked = !!opt[q.dataset.opt]; }); }; });
  $('panel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { act: go, n, clue, place, bell: i, mute } = b.dataset; if (mute) { if (!Voice.muffled.delete(mute)) Voice.muffled.add(mute); b.textContent = Voice.muffled.has(mute) ? 'Unmute' : 'Mute'; } else if (n) number(+n); else if (place) put(place); else if (i) bell(+i); else if (clue) read(tale(clue)); else if (go === 'close') closePanel(); else if (go === 'midnight') act('midnight'); else if (go === 'leave') act('leave', { by: 'garden' }); else if (go === 'title') toTitle(); else if (go === 'howto') { afterPanel = null; howTo(() => begin()); } });
  $('panel').addEventListener('input', e => { const k = e.target.id.slice(2); if (!(k in opt)) return; opt[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; light(); Sound.volume(opt.vol); Voice.volume = opt.voice; Voice.hold = !!opt.hold; Voice.gate(); if (k === 'low') resize(); saveOpt(); });

  /* ---------- the loop ---------- */
  function findFocus() {
    if (S.cane && !P.jailed && gap(P.x, P.z, master.x, master.z) < 3.4) { focus = snapT; return; } for (const id in spirits.post) { const o = things.find(q => q.id === id); o.x = spirits.post[id].x; o.z = spirits.post[id].z; } if (spirits.show) { family.x = spirits.show.x; family.z = spirits.show.z; } caneT.x = master.x; caneT.z = master.z;
    const cx = -Math.sin(P.yaw) * Math.cos(P.pitch), cy = Math.sin(P.pitch), cz = -Math.cos(P.yaw) * Math.cos(P.pitch); let best = null, bs = 0; const chased = night() && master.state === 'hunt' && dist() < 16; // then hiding comes before reading
    for (const o of things) { const far = o === family ? 5 : o === caneT ? 2.6 : o.wide ? 3.1 : o.id === 'hide' ? 2.1 : 1.95, dx = o.x - P.x, dz = o.z - P.z, flat = Math.hypot(dx, dz); if (flat > far) continue; const dy = o.y - P.y, l = Math.hypot(dx, dy, dz) || 1, a0 = (dx * cx + dy * cy + dz * cz) / l, front = o.id === 'hide' && a0 < .8 && -(dx * Math.sin(P.yaw) + dz * Math.cos(P.yaw)) > flat * (o.wide ? .6 : .78), a = front ? .5 : a0; if (!front && a < (o.wide ? .6 : .8)) continue; const s = a - flat * .02 + (o === caneT ? .3 : o.id === 'hide' ? chased ? .6 : -.02 : S.clues.includes(o.id) || (o.id === 'menu' && S.seen.menu) ? -.55 : 0); if (s <= bs || !o.label() || !world.clear(P.x, P.z, P.x + dx * .93, P.z + dz * .93, 1, o.door || null, true)) continue; best = o; bs = s; } focus = best;
  }
  function walk(dt) {
    P.moving = Math.max(0, P.moving - dt); let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x, mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + stick.y; const l = Math.hypot(mx, mz); if (P.hidden) return; if (l > 1) { mx /= l; mz /= l; }
    const run = l > .3 && !P.crouch && !P.tired && (keys.ShiftLeft || keys.ShiftRight || touchRun.on); P.breath = Math.max(0, Math.min(1, P.breath + (run ? -dt / 5 : dt / 6))); if (P.breath <= 0) P.tired = true; if (P.breath > .35) P.tired = false; if (l < .05) return;
    const v = (P.crouch ? 1.15 : run ? 3.75 : 2.3) * dt, s = Math.sin(P.yaw), c = Math.cos(P.yaw), ox = P.x, oz = P.z; P.x += (mx * c + mz * s) * v; P.z += (-mx * s + mz * c) * v; world.collide(P, .27);
    if (P.x < STAIR.x1 && P.x > STAIR.x0 - .1) { if (P.z > STAIR.top && P.z < STAIR.top + .4) P.z += UP; else if (P.z > UP + STAIR.top + .5 && P.z < UP + STAIR.foot) P.z -= UP; }
    const went = Math.min(.3, Math.hypot(P.x - ox, P.z % UP - oz % UP)); if (went > dt * .25) P.moving = .1; P.bob += went * (run ? 4.2 : 5); P.step += went; if (P.step > (P.crouch ? .7 : run ? 1.05 : .78)) { P.step = 0; Sound.step(P.crouch ? .035 : run ? .32 : .13); noise(P.crouch ? .8 : run ? 9 : 3.2); }
  }
  function hostSim(dt) {
    if (S.phase === 'setup') { S.min += dt * 20 / (260 + (crew.length > 1 ? 120 : 0)); if (S.min >= 0) { ACTS.midnight(P); return; } }
    else if (night() && !(S.hold > 0) && !S.cane) { S.min += dt * 360 / master.tune.night; if (S.min >= 360) { S.min = 360; cue('finish', { kind: 'counted' }); return; } }
    S.tattle = Math.max(0, (S.tattle || 0) - dt); if (S.dreamT > 0 && (S.dreamT -= dt) <= 0) S.visions.forEach(sendDream);
    if (night()) {
      const there = crew.filter(p => !p.jailed && !p.taking && !(p.me && lunge && !coop)); master.update(dt, there, isDark); clerk.update(dt, there, S.mode === 'explore'); if (!S.clerkOn && S.mode !== 'explore' && !S.gong && (S.min > 120 || (S.clerkT > 0 && (S.clerkT -= dt) <= 0))) { S.clerkOn = true; clerk.begin(); }
      // Once the gong has called him, the servants are waiting in the hall.
      if (S.gong > 0) { S.gong = Math.max(0, S.gong - dt); const r = roomAt(master.x, master.z); if (!master.away && r && r.id === 'hall' && (Math.hypot(master.x - 18.4, master.z - 11.6) < 4.2 || there.some(p => gap(p.x, p.z, master.x, master.z) < 2.6))) hold(); else if (!master.away && (S.recall = (S.recall || 0) - dt) < 0) { S.recall = 2; if (master.state !== 'hunt') master.call(18.2, 11.6); } }
      watch(dt);
    }
  }
  function update(dt) {
    t += dt; if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.remove('on'); for (const d of world.doors) { if (!!d.open !== !!d.was) { d.was = d.open; if (!['title', 'ending', 'opening'].includes(state)) Sound.door(Math.max(.03, .42 - gap(d.x, d.z, P.x, P.z) * .03), !d.open); } d.swing += ((d.open ? 1 : 0) - d.swing) * Math.min(1, dt * 7); } shake = Math.max(0, shake - dt * 1.6); flash = Math.max(0, flash - dt * 1.8);
    const on = coop ? ['play', 'feed', 'panel', 'caught'].includes(state) : live(); if (coop || state !== 'panel') ripple(dt); for (const k in S.dark) S.dark[k] = Math.max(0, S.dark[k] - dt); S.pans = Math.max(0, S.pans - dt); S.dim = Math.max(0, S.dim - dt); S.gongT = Math.max(0, S.gongT - dt); friendsNow(dt); share(dt); if (state !== 'title') gearNow();
    if (isHost() && S.catches.length) { settle(dt); if (state === 'ending') return; }
    if (state === 'opening') roll(dt); else if (state === 'midnight') strike(dt);
    else if (on) {
      if (state === 'play' && !lunge) walk(dt); else P.moving = 0; if (isHost()) hostSim(dt); else if (target && night() && state !== 'caught') { master.follow(dt, target.m); clerk.follow(dt, target.c); }
      if (!['play', 'feed', 'panel', 'caught'].includes(state)) return; if (state !== 'caught') { scares(dt); haunting(dt); if (state !== 'panel' && !lunge) spirits.update(dt); if (P.hidden) S.hidT = (S.hidT || 0) + dt; }
      if (clerk.a > .1 && (clerk.penT2 = (clerk.penT2 || 0) - dt) < 0) { clerk.penT2 = clerk.state === 'write' ? .45 : 1; const d = gap(clerk.x, clerk.z, P.x, P.z); if (d < 13) Sound.pen(Math.min(.8, 1.3 / (1 + d * .55)), panTo(clerk.x, clerk.z)); }
      if (S.phase === 'free' && S.fall < 3) { S.fall += dt; const k = Math.max(0, 1 - S.fall / 1.8), w = toWorld(master.x, master.z); him.root.scale.set(1.11 * (2 - k) * .7, 1.11 * k * k + .001, 1.11 * (2 - k) * .7); him.root.position.set(w.x, w.y, w.z); him.root.visible = k > .02; salt.visible = true; salt.position.set(w.x, w.y + .08 * Math.min(1, S.fall), w.z); salt.scale.setScalar(Math.min(1, S.fall / 1.5) + .01); }
      if (S.hold > 0 && !S.cane && (S.hold -= dt) <= 0) { S.hold = 0; if (isHost()) { master.held = 0; const p = crew.find(q => !q.jailed && !q.taking) || P; master.hunt(p); master.wait = 1.4; cue('note', { text: 'He has broken loose. Get away, then strike the gong again.', secs: 5 }); } }
      if (state === 'feed') { S.feedT = (S.feedT || 0) + dt; if (night() && !opt.few && !S.seen.leer && S.feedT > 3.5 && master.state !== 'hunt' && dist() > 8) { S.seen.leer = true; S.leer = 1; S.leerT = 0; Sound.scream(.9, .9); Sound.hiss(.6, .9); } if (S.leer === 1 && (S.leerT += dt) > .8) { S.leer = 0; closeFeed(); toast('Something was looking at you through the camera!', 4); } }
      if (state === 'play') { if (P.hidden || lunge) focus = null; else findFocus(); prompt(); }
      const d = night() ? dist() : 99; if (d < 6 || (master.state === 'hunt' && (!coop || d < 12))) heart = Math.min(heart, 1.1); if ((heart -= dt) <= 0) { const h = master.state === 'hunt' && (!coop || d < 12); heart = h ? .48 : .5 + d * .1; if (h) Sound.drum(.4); if (d < 6 || h) Sound.heart(Math.min(.5, .7 / (d + .6) + (h ? .15 : 0))); }
      level += (reader() - level) * Math.min(1, dt * 6); if ((beepT -= dt) <= 0) { beepT = level > .7 ? 1.15 - level * .2 : 1; if (level > 1.4 && state === 'play') Sound.beep(Math.round(level)); }
    }
    if (state === 'caught') {
      scare += dt; const to = Math.atan2(-(master.x - P.x), -(master.z - P.z)); let a = to - P.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); P.yaw += a * Math.min(1, dt * 12); P.pitch += (.03 - P.pitch) * Math.min(1, dt * 10); master.grab = true;
      const g = Math.max(.36, .55 - scare * .12), d = Math.hypot(master.x - P.x, master.z - P.z) || .01; if (d > g && d < 12) { master.x += (P.x - master.x) / d * (d - g) * Math.min(1, dt * 7); master.z += (P.z - master.z) / d * (d - g) * Math.min(1, dt * 7); } master.yaw = Math.atan2(P.x - master.x, P.z - master.z); master.t += dt; master.place(dt); const f = Math.atan2(master.x - P.x, master.z - P.z), q = Math.min(Math.hypot(master.x - P.x, master.z - P.z), g), w = toWorld(P.x, P.z); levelFace(him, w.x + Math.sin(f) * q, P.y + w.y + .01, w.z + Math.cos(f) * q); $('black').style.opacity = Math.max(0, Math.min(1, (scare - 1.1) * 2.5));
    } else if (state === 'title') { master.t += dt; master.tapA += dt; master.place(dt); $('black').style.opacity = 0; P.yaw = Math.sin(t * .2) * .04; if ((S.tt = (S.tt || 0) - dt) <= 0) { S.tt = 1.7; master.tapA = 0; ring({ x: master.x - .2, z: master.z + .4, wy: 0, up: false }, false, 9); } }
    else if (state === 'ending') { S.endT += dt; if (S.over !== 'counted') { const k = Math.min(1, Math.max(0, (S.endT - .2) / 2)), e = k * k * (3 - 2 * k); P.yaw += (Math.PI - P.yaw) * Math.min(1, dt * 3); const b = S.over === 'broken' ? 1 : .42; refs.dawn.material.color.setRGB(.06 + e * b * .94, .09 + e * b * .91, .11 + e * b * .89); if (S.over === 'broken') FX.wave.value.w = Math.max(0, 26 * (1 - e)); } }
  }
  function lamps(dt, vx, vz, home) {
    const up = isUp(vz), wave = FX.wave.value, reached = l => { const w = toWorld(l.x, l.z); return Math.hypot(w.x - wave.x, w.z - wave.z, w.y) < wave.w; }, lit = LAMPS.filter(l => isUp(l.z) === up && !(S.dark[l.room] > 0) && reached(l)).map(l => [Math.hypot(l.px - vx, l.pz - vz) + (l.room === home ? 0 : 7) - (l.f ? 0 : 1.5), l]).sort((a, b) => a[0] - b[0]).slice(0, pool.length).map(q => q[1]);
    const free = lit.filter(l => !pool.some(p => p.lamp === l)), dip = night() && !opt.calm ? 1 - Math.max(0, 1 - dist() / 7) * .45 * (.5 + .5 * Math.sin(t * 19) * Math.sin(t * 7)) : 1;
    for (const p of pool) { const keep = lit.includes(p.lamp); if (!keep && p.intensity < .06 && free.length) { p.lamp = free.shift(); const w = toWorld(p.lamp.px, p.lamp.pz); p.position.set(w.x, isUp(p.lamp.z) ? FLOOR_Y + p.lamp.y : p.lamp.y, w.z); } const want = lit.includes(p.lamp) ? (p.lamp.f ? .62 : .8) * dip * (opt.calm ? 1 : 1 + Math.sin(t * 8 + p.lamp.x) * .03) : 0; p.intensity += (want - p.intensity) * Math.min(1, dt * (want ? 6 : 16)); }
    { const c = halo.geometry.attributes.color; LAMPS.forEach((l, i) => { const on = isUp(l.z) === up && reached(l) && !(S.dark[l.room] > 0) ? (l.f ? .75 : 1) * dip * (opt.calm ? 1 : .93 + Math.sin(t * 8 + l.x * 3) * .07) : 0; c.setXYZ(i, on, on, on); }); c.needsUpdate = true; }
    for (const { mesh, room } of refs.flames) { const r = ROOMS.find(q => q.id === room), w = toWorld((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2); mesh.visible = isUp(r.z0) === up && !(S.dark[room] > 0) && Math.hypot(w.x - wave.x, w.z - wave.z, w.y) < wave.w; }
  }
  function hands(dt, on, sway) {
    torch.visible = meter.visible = on; if (!on) return; const tall = cam.aspect < 1, half = Math.tan(cam.fov * Math.PI / 360) * .44 * cam.aspect, n = tall ? .8 : 1; let dy = P.yaw - lastYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); lastYaw = P.yaw; sway1 += (Math.max(-.12, Math.min(.12, dy * 2)) - sway1) * Math.min(1, dt * 8);
    const drop = state === 'caught' ? scare * .22 : 0, b = Math.sin(P.bob * .5) * sway, c = Math.sin(P.bob) * sway, x = Math.min(.21, half * .62), hunt = night() && master.state === 'hunt', tremble = hunt ? Math.sin(t * 34) * .0016 * sway : 0; reachT = Math.max(0, reachT - dt * 1.9); const r = Math.sin(Math.min(1, reachT) * Math.PI);
    torch.scale.setScalar(n); torch.position.set(x + b * .007 - sway1 * .15 + tremble, -.175 + c * .006 - drop, -.4); torch.rotation.set(.06 + c * .01, .1 + sway1 * .5, b * .03); meter.scale.setScalar(n * 1.05); meter.position.set(-x * .95 + b * .006 - sway1 * .15 + tremble, -.165 - c * .006 - drop + r * .05, -.4 - r * .1); meter.rotation.set(-.18, .22 + sway1 * .4, .05);
    leds.forEach((l, i) => { l.material = level > i + .45 ? ON[i] : OFF; });
  }
  function draw(dt) {
    const h = P.hidden, want = film ? film.y : h ? h.y : P.crouch ? LOW : EYE; P.y += (want - P.y) * Math.min(1, dt * 9); const sway = opt.calm ? 0 : 1, sh = opt.calm ? 0 : state === 'caught' ? .016 : shake * .014, jit = () => (Math.random() - .5) * sh, w = toWorld(h ? h.x : P.x, h ? h.z : P.z), feed = state === 'feed' ? S.cams[feedI] : film && film.feed ? S.cams[film.feed - 1] : null, vx = feed ? feed.x : P.x, vz = feed ? feed.z : P.z, wing = roomAt(vx, vz), id = wing ? wing.id : 'hall';
    if (id !== drawn) { drawn = id; for (const { mesh, room, up, flame } of refs.meshes) if (!flame) mesh.visible = up === isUp(vz) || (id === 'hall' && room === 'landing') || (id === 'landing' && room === 'hall'); }
    cam.position.set(w.x + Math.sin(P.bob * .5) * .014 * sway + jit(), w.y + P.y + jit() + Math.sin(P.bob) * .02 * sway, w.z); cam.rotation.set(P.pitch + jit(), P.yaw, state === 'caught' && !opt.calm ? Math.sin(scare * 2.2) * .2 : 0);
    const k = Math.min(1, FX.wave.value.w / 30), dawnK = night() ? Math.max(0, (S.min - 270) / 90) : 0; lamps(dt, vx, vz, id); hemi.intensity = (.24 - k * .1 + dawnK * .2) * opt.bright * (isDark() && !feed ? .45 : 1) + (feed ? .5 : 0) + (film && film.lift || 0) + flash * 1.6; hemi.color.setHex(k > .5 ? 0xb9a98c : 0x7fa0b0); scene.fog.far = 18 + k * 7; refs.glass.color.setRGB(.27 + dawnK * .9, .38 + dawnK * .62, .41 + dawnK * .4);
    const near = night() && live() ? Math.max(0, 1 - dist() / 5) : 0, torchOn = film ? film.torch : haunt.dark > 0 ? 0 : feed || state === 'title' || state === 'ending' ? 0 : h ? .25 : state === 'caught' ? Math.max(.5, 1 - scare * .3) : 1; spot.intensity = (1.9 - k * .5) * torchOn * (opt.calm ? 1 : 1 - near * .4 * (.5 + .5 * Math.sin(t * 27) * Math.sin(t * 6.3))); hands(dt, !h && !feed && (['play', 'panel', 'caught', 'midnight'].includes(state) || !!(film && film.hands)), sway);
    for (const d of world.doors) { d.leaf.rotation.y = d.swing * 1.65; } world.door('front').leaf.visible = !refs.patch.visible;
    for (const o of things) if (o.spark) { const on = (['play', 'panel', 'midnight'].includes(state) || !!film) && isUp(o.z) === isUp(P.z) && o.glint(); o.spark.visible = !!on; if (on) { const s = .15 + Math.sin(t * 2.2 + o.x) * .04; o.spark.scale.set(s, s, 1); } }
    const m = Math.floor(S.min); if (state !== 'title') { const c = time(); if (c !== clockText) { clockText = c; $('clock').textContent = c; $('clock').classList.toggle('late', S.min > 270); } } refs.hour.rotation.z = -(((m + 720) % 720) / 60) * Math.PI / 6; refs.minute.rotation.z = -((m + 60) % 60) * Math.PI / 30;
    for (const [b, v, max] of [['b-pans', S.pans, 110], ['b-dark', S.dim, 60]]) { $(b).style.setProperty('--wait', v / max); } $('breath').style.transform = `scaleX(${P.breath})`; $('breath').parentNode.style.opacity = P.breath < .99 && state === 'play' ? 1 : 0; $('flash').style.opacity = opt.calm ? Math.min(.35, flash * .3) : Math.min(.9, flash * .7);
    const party = night() && live() ? 1 : state === 'title' && Sound.ctx ? .4 : 0, hunt = master.state === 'hunt'; Sound.weather(dt, hunt && live() && night() && (!coop || dist() < 14)); Sound.tick(hunt ? 0 : party * Math.max(.05, .34 - gap(P.x, P.z, 7.6, 10.5) * .014), hunt ? 0 : party * Math.max(.015, .13 - gap(P.x, P.z, 15, 3.7) * .007));
    if (feed) { const f = toWorld(feed.x, feed.z); lens.aspect = cam.aspect; lens.updateProjectionMatrix(); lens.position.set(f.x, f.y + 1.34, f.z); lens.rotation.set(-.12, feed.yaw + Math.PI, 0); lens.translateZ(-.2); if (S.leer === 1) { const a = feed.yaw, q = .7 - Math.min(.16, S.leerT * .3); loom(f.x + Math.sin(a) * (q + .2), f.y + 1.31, f.z + Math.cos(a) * (q + .2), a + Math.PI); } renderer.render(scene, lens); } else renderer.render(scene, cam); ghoul.root.visible = false;
  }
  function resize() { const w = innerWidth, h = innerHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, opt.low ? (phone ? .85 : 1) : phone ? 1.2 : 1.6)); FX.bump.value = opt.low ? 0 : 1; spot.castShadow = !opt.low; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 82 : 68; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize(); toTitle();
  // Draw everything once behind the loading screen, so nothing stutters the first time you see it.
  { const all = [shade.root, ghoul.root, him.root, pen.root, visitor.root, ...Object.values(spirits.m).map(m => m.root), ...gear, sheet, salt, torch, meter]; all.forEach(o => { o.visible = true; o.traverse(q => { q.frustumCulled = false; }); }); refs.meshes.forEach(o => { o.mesh.visible = true; o.mesh.frustumCulled = false; }); renderer.render(scene, cam); all.forEach(o => o.traverse(q => { q.frustumCulled = true; })); refs.meshes.forEach(o => { o.mesh.frustumCulled = true; }); }
  drawn = ''; toTitle(); show('loading', false); let then = performance.now(); function step(now) { let dt = Math.max(0, Math.min(.25, (now - then) / 1000)); then = now; while (dt > 0) { update(Math.min(.05, dt)); dt -= .05; } } const frame = now => { const d = Math.min(.05, (now - then) / 1000); step(now); draw(d); requestAnimationFrame(frame); }; requestAnimationFrame(frame);
  { const m = location.hash.match(/^#room-([a-z]{5})$/i); if (m) openLobby(m[1].toUpperCase()); }

  // A handle for testing from the browser console; the game itself never reads it.
  window.GAME = { haunt, SCARES, ahead, shade, resize, Sound, P, master, clerk, crew, act, cue, Net, Voice, voiceKey, enter, startTogether, openLobby, shout, unbolt, settle, hostSim, RULES, spirits, world, things, opt, keys, rings, update, draw, begin, toTitle, use, midnight, finish, number, put, bell, pans, dim, openFeed, closeFeed, closePanel, findFocus, objective, renderer, refs, get coop() { return coop; }, get S() { return S; }, get state() { return state; }, get focus() { return focus; }, get level() { return level; } };
}
