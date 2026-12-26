// Every sound is synthesised. The tune is original to this game.
const Sound = {
  ctx: null, vol: .8,
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.ctx = new C();
    this.out = c.createGain(); this.out.gain.value = this.vol; const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 12; lim.attack.value = .002; this.out.connect(lim); lim.connect(c.destination); // keeps screams loud but never harsh on the ears
    const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    // A short room echo.
    const ir = c.createBuffer(2, c.sampleRate * 1.6, c.sampleRate);
    for (let k = 0; k < 2; k++) { const b = ir.getChannelData(k); for (let i = 0; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / b.length, 3.2); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .22; this.rev.connect(rg); rg.connect(this.out);
    // Wind in the eaves, and a low drone.
    const w = c.createBufferSource(); w.buffer = n; w.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 320; f.Q.value = 1.4; const g = c.createGain(); g.gain.value = .05;
    const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = .07; lg.gain.value = 160; l.connect(lg); lg.connect(f.frequency); l.start(); w.connect(f); f.connect(g); g.connect(this.out); w.start();
    for (const q of [41, 41.6]) { const o = c.createOscillator(), og = c.createGain(); o.type = 'triangle'; o.frequency.value = q; og.gain.value = .05; o.connect(og); og.connect(this.out); o.start(); }
    // The party downstairs: a murmur of guests, and a piano somewhere.
    this.bed = c.createGain(); this.bed.gain.value = 0; const mb = c.createBufferSource(), mf = c.createBiquadFilter(), mm = c.createOscillator(), mg = c.createGain(); mb.buffer = n; mb.loop = true; mf.type = 'bandpass'; mf.frequency.value = 430; mf.Q.value = 3.2; mm.frequency.value = 2.3; mg.gain.value = 130; mm.connect(mg); mg.connect(mf.frequency); mm.start(); mb.connect(mf); mf.connect(this.bed); this.bed.connect(this.out); this.bed.connect(this.rev); mb.start();
    this.piano = c.createGain(); this.piano.gain.value = 0; this.piano.connect(this.out); this.piano.connect(this.rev); this.next = 0; this.bar = 0;
  },
  volume(v) { this.vol = v; if (this.out) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, .05); },
  hush(on) { if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume(); },
  tone(type, f0, f1, dur, vol, to, when = 0) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(to || this.out); if (!to) g.connect(this.rev); o.start(t); o.stop(t + dur + .02);
  },
  burst(freq, q, dur, vol, pan = 0, when = 0) {
    if (!this.ctx || vol < .002) return; const c = this.ctx, t = c.currentTime + when, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); let e = g; if (c.createStereoPanner) { e = c.createStereoPanner(); e.pan.value = pan; g.connect(e); } e.connect(this.out); e.connect(this.rev);
    s.start(t, Math.random()); s.stop(t + dur + .02);
  },
  step(v) { this.burst(150 + Math.random() * 60, 1.2, .13, v); this.burst(900, .8, .05, v * .25); },
  creak(v = .2) { for (let i = 0; i < 6; i++) this.tone('sawtooth', 190 + Math.random() * 90 + i * 14, 150 + i * 20, .07, v * .13, null, i * .055); },
  door(v = .3) { this.creak(v); this.burst(220, 1, .2, v, 0, .3); },
  pick() { this.tone('sine', 880, 870, .5, .08); this.tone('sine', 1318, 1310, .7, .06, null, .07); },
  paper() { for (let i = 0; i < 4; i++) this.burst(2600 + i * 500, .8, .07, .07, 0, i * .05); },
  click() { this.burst(2400, 4, .04, .2); },
  no() { this.burst(300, 3, .1, .35); this.burst(260, 3, .12, .35, 0, .13); },
  unlock() { this.burst(1800, 5, .05, .35); this.burst(700, 3, .12, .45, 0, .12); },
  heart(v) { this.tone('sine', 62, 38, .14, v); this.tone('sine', 55, 34, .16, v * .75, null, .19); },
  spot() { this.scream(.42, .7); this.sting(.6); },
  caught() { this.scream(1, 1.5); this.slam(.6); this.growl(.6); },
  // Shaped noise and voices.
  to(pan = 0) { const c = this.ctx; if (!c.createStereoPanner) return this.out; const p = c.createStereoPanner(); p.pan.value = pan; p.connect(this.out); p.connect(this.rev); return p; },
  air(freq, q, shape, pan = 0) { // shape: [time, level, frequency factor]
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), end = shape[shape.length - 1][0];
    s.buffer = this.noise; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(.0001, t);
    for (const [at, v, k = 1] of shape) { g.gain.linearRampToValueAtTime(Math.max(.0001, v), t + at); f.frequency.linearRampToValueAtTime(freq * k, t + at); }
    s.connect(f); f.connect(g); g.connect(this.to(pan)); s.start(t, Math.random()); s.stop(t + end + .05);
  },
  scream(v = 1, dur = 1) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, g = c.createGain(), d = c.createWaveShaper(), n = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; n[i] = Math.tanh(x * 5); } d.curve = n;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .5, t + .025); g.gain.setValueAtTime(v * .5, t + dur * .55); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    for (const [fq, q] of [[1150, 2.2], [2700, 3.5]]) { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = q; d.connect(f); f.connect(g); } g.connect(this.out); g.connect(this.rev);
    for (const k of [1, 1.06, 1.49, .503]) { const o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420 * k, t); o.frequency.exponentialRampToValueAtTime(1020 * k, t + .09); o.frequency.linearRampToValueAtTime(880 * k, t + dur * .6); o.frequency.exponentialRampToValueAtTime(300 * k, t + dur); m.frequency.value = 31 + k * 9; mg.gain.value = 95 * k; m.connect(mg); mg.connect(o.frequency); o.connect(d); o.start(t); m.start(t); o.stop(t + dur); m.stop(t + dur); }
    this.air(3400, .7, [[.02, v * .5], [dur * .5, v * .35, .8], [dur, 0, .5]]);
  },
  sting(v = .6) { [185, 196, 277, 294, 415, 440].forEach(f => this.tone('sawtooth', f, f * 1.04, .9, v * .1)); this.tone('sine', 70, 34, .7, v * .7); },
  slam(v = .7) { this.tone('sine', 105, 32, .4, v); this.burst(170, .7, .35, v * 1.3); this.burst(1300, .6, .09, v * .8); this.burst(420, 2, .3, v * .3, 0, .09); },
  whisper(v = .6, pan = 0) { const s = []; let t = .05; for (let i = 0; i < 9; i++) { const l = .07 + Math.random() * .1; s.push([t, .01, .8 + Math.random() * .5], [t + l * .4, v * (.25 + Math.random() * .3), .7 + Math.random() * .7], [t + l, .012]); t += l + .02 + (i === 4 ? .22 : 0); } s.push([t + .1, 0]); this.air(2300, 2.2, s, pan); this.air(5200, 3, s.map(([a, b, k]) => [a, b * .5, k]), pan); },
  breath(v = .4) { this.air(620, 1.1, [[.5, v * .6, 1.3], [.75, .01, 1.1], [1.5, v, .7], [1.9, 0, .5]]); },
  gasp() { this.air(1500, 1.2, [[.05, .02, .7], [.32, .3, 1.5], [.4, .01], [.62, .02, .7], [1, .16, .5], [1.2, 0]]); },
  giggle(v = .4, pan = 0) { if (!this.ctx) return; const o = this.to(pan); for (let i = 0; i < 6; i++) this.tone('sine', 1080 - i * 45, 760 - i * 30, .1, v * .35, o, i * .135 + (i > 3 ? .1 : 0)); },
  knock(v = .5, pan = 0) { [0, .3, .6, 1.5].forEach((w, i) => { this.burst(150, 2, .13, v * (i === 3 ? 2 : 1.2), pan, w); this.burst(620, 3, .05, v * .5, pan, w); }); },
  scurry(v = .4, pan = 0) { for (let i = 0; i < 11; i++) this.burst(230 + i % 2 * 60, 2, .07, v * (1 - Math.abs(i - 5) / 8), pan * (1 - i / 5), i * .105); },
  scrape(v = .4, pan = 0) { this.air(900, 9, [[.2, v, .9], [.8, v * .7, 1.25], [1.1, .01], [1.25, v, 1], [2, v * .6, 1.5], [2.2, 0]], pan); this.air(2900, 14, [[.3, v * .5], [2, v * .4, 1.2], [2.2, 0]], pan); },
  growl(v = .4, pan = 0) { if (!this.ctx) return; const o = this.to(pan); for (let i = 0; i < 26; i++) this.tone('sawtooth', 74 + Math.random() * 14, 52, .045, v * .28 * Math.sin((i + 1) / 27 * Math.PI), o, i * .042 + Math.random() * .01); },
  crack(v = .3, pan = 0) { for (let i = 0; i < 5; i++) this.burst(1500 + Math.random() * 1800, 5, .03, v * (.5 + Math.random()), pan, i * .035 + Math.random() * .02); },
  drone(v = .3) { for (const f of [58, 61.5, 87]) this.tone('sawtooth', f, f * .94, 2.4, v * .22); },
  sputter() { for (let i = 0; i < 7; i++) this.burst(700 + Math.random() * 900, 1, .05, .16, 0, i * .05 + Math.random() * .03); },
  drum(v) { this.tone('sine', 88, 36, .22, v); this.tone('sawtooth', 311, 330, .2, v * .07); this.tone('sawtooth', 329, 349, .2, v * .07); },
  dawn() { [196, 247, 294, 392, 494].forEach((f, i) => this.tone('sine', f, f, 4, .06, null, i * .35)); },

  /* ---------- this house ---------- */
  // The cane: a hard knock of brass on stone, with the floor answering. Muffled through walls and ceilings.
  tap(v, pan = 0, wall = false, fast = false) {
    if (!this.ctx || v < .004) return; const o = this.to(pan); this.tone('sine', fast ? 168 : 142, 58, .16, v * .9, o); this.burst(wall ? 420 : 1250, wall ? 1.2 : 3, .05, v * (wall ? .7 : 1.3), pan);
    if (!wall) { this.tone('triangle', 2350, 2280, .22, v * .13, o); this.burst(3600, 6, .03, v * .6, pan); } this.burst(210, 1.4, .24, v * .5, pan, .02);
  },
  chime(v = .5) { for (const [k, q, d] of [[1, 1, 3.4], [2.02, .5, 2.4], [2.98, .32, 1.6], [4.17, .2, 1], [.5, .5, 3.6]]) this.tone('sine', 196 * k, 195 * k, d, v * q * .5); this.burst(1700, 3, .05, v * .5); },
  gong() { for (const k of [1, 1.48, 2.03, 2.71, 3.4]) this.tone('sine', 92 * k, 90 * k, 5 / k + 1, .28 / k); this.burst(700, .6, .8, .3); },
  bell(i, v = .3) { const f = [1175, 1319, 1480, 1568, 1760][i % 5]; for (const w of [0, .16, .32]) { this.tone('sine', f, f, .5, v * .4, null, w); this.tone('sine', f * 2.76, f * 2.75, .25, v * .16, null, w); } },
  pans(v, pan) { for (let i = 0; i < 9; i++) { const w = i * .09 + Math.random() * .06; this.burst(900 + Math.random() * 2600, 9, .3, v * (1.3 - i * .1), pan, w); this.burst(300, 1, .12, v * .6, pan, w); } },
  beep(l) { this.tone('square', 640 + l * 190, 640 + l * 190, .045, .022 + l * .006); },
  // A steel nib on rough paper.
  pen(v = .4, pan = 0) { for (let i = 0; i < 5; i++) this.burst(3300 + Math.random() * 1500, 5, .05 + Math.random() * .05, v * (.35 + Math.random() * .3), pan, i * .075 + Math.random() * .03); },
  hiss(v = .3, d = .5) { this.air(3200, .5, [[.02, v], [d * .5, v * .5, 1.4], [d, 0, .7]]); },
  snap() { this.burst(2100, 2, .08, 1); this.burst(800, 1, .2, .8); this.slam(.5); },
  // The things you use to call him: a slow tune, and something breaking.
  pluck(i, box, v, pan) { const [b, n] = this.TUNE[i % this.TUNE.length]; if (b === null || !this.ctx || v < .004) return; const to = this.to(pan), f = (box ? 784 : 262) * Math.pow(2, n / 12); this.tone(box ? 'sine' : 'triangle', f, f * .998, box ? .9 : 1.2, v, to); this.tone('sine', f * (box ? 3 : 2), f * (box ? 3 : 2), .3, v * .25, to); if (!box) this.tone('triangle', 131 * Math.pow(2, b / 12), 131 * Math.pow(2, b / 12), 1.2, v * .7, to); },
  smash(v, pan) { this.burst(420, 1, .15, v, pan); for (let i = 0; i < 12; i++) this.burst(2600 + Math.random() * 4600, 12, .22, v * (.7 - i * .04), pan, .01 + i * .035 * Math.random()); },
  shatter() { this.snap(); for (let i = 0; i < 22; i++) this.burst(2500 + Math.random() * 5000, 14, .25, .3 * Math.random() + .08, Math.random() * 2 - 1, .05 + i * .05 * Math.random()); [294, 370, 440, 587].forEach((f, i) => this.tone('sine', f, f, 5, .07, null, .5 + i * .2)); },
  free() { [392, 494, 587, 784].forEach((f, i) => this.tone('sine', f, f, 2.2, .08, null, i * .16)); this.air(2600, 1, [[.6, .08, 1.4], [2, 0, 1.8]]); },

  // An original slow parlour dance. Bass note, then the tune over it.
  TUNE: [[0, 7, 1], [3, 12, 1], [7, 15, 2], [-2, 14, 1], [2, 10, 1], [5, 7, 2], [-4, 8, 1], [0, 12, 1], [3, 15, 1], [7, 12, 1], [-5, 11, 1], [2, 14, 1], [5, 17, 2], [0, 15, 1], [3, 12, 3], [null, null, 1]],
  tick(piano, murmur) {
    if (!this.ctx) return; const t = this.ctx.currentTime; this.piano.gain.setTargetAtTime(piano, t, .4); this.bed.gain.setTargetAtTime(murmur, t, .8);
    while (piano > .001 && this.next < t + .3) { if (this.next < t) this.next = t; const [b, n, l] = this.TUNE[this.bar++ % this.TUNE.length], w = this.next - t; if (b !== null) { const f = 196 * Math.pow(2, n / 12) * (1 + Math.sin(this.bar * 2.1) * .004); this.tone('triangle', f, f * .998, l * .7 + .3, .32, this.piano, w); this.tone('sine', f * 2, f * 2, .3, .06, this.piano, w); this.tone('triangle', 98 * Math.pow(2, b / 12), 98 * Math.pow(2, b / 12), .8, .22, this.piano, w); } this.next += l * .5; }
  }
};

/* ---------- recordings ---------- */
// If a recording has loaded, it plays. If not, or if the browser cannot read it, the generated sound plays instead.
{
  const clips = {}, last = {}, PAN = { whisper: 1, growl: 1, knock: 1 }, start = Sound.start;
  // How loud each recording plays, so that it matches the generated sound it replaces.
  const LEVEL = Sound.level = { scream: 1.7, breath: .5, growl: .4, creak: .32, door: .4, shut: .4, step: .2, heart: 1.7, slam: 2.6 };
  Sound.clips = clips;
  Sound.start = function () {
    const first = !this.ctx; start.call(this); if (!first || !this.ctx) return;
    for (const name in RECORDINGS) for (const file of RECORDINGS[name]) fetch(file).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no))).then(b => (clips[name] = clips[name] || []).push(b)).catch(() => { /* the generated sound stands in */ });
  };
  const next = name => { const list = clips[name]; let i = Math.random() * list.length | 0; if (list.length > 1 && i === last[name]) i = (i + 1) % list.length; last[name] = i; return list[i]; };
  for (const name of ['scream', 'whisper', 'breath', 'growl', 'creak', 'door', 'step', 'heart', 'knock', 'slam']) {
    const made = Sound[name];
    Sound[name] = function (v = .5, ...rest) {
      const use = name === 'door' && rest[0] === true && clips.shut ? 'shut' : name; if (!this.ctx || !clips[use]) return made.apply(this, arguments); if (v < .004) return;
      if (name === 'scream') made.call(this, v * .35, rest[0]); // the recorded voice is short, so the generated one carries it on
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = next(use); s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = v * (LEVEL[use] || 1); s.connect(g); g.connect(this.to(PAN[name] ? rest[0] || 0 : 0)); s.start();
    };
  }
  // Called every frame: gusts of wind now and then, and a low loop that rises while he hunts you.
  let gust = 4, chase = null;
  Sound.weather = function (dt, hunted) {
    if (!this.ctx || this.ctx.state !== 'running') return; const c = this.ctx, t = c.currentTime;
    if ((gust -= dt) < 0) { gust = 9 + Math.random() * 14; if (clips.wind) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = next('wind'); s.playbackRate.value = .6 + Math.random() * .35; g.gain.value = .16 + Math.random() * .14; s.connect(g); g.connect(this.to(Math.random() * 1.4 - .7)); s.start(); } }
    if (hunted && !chase && clips.chase) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = next('chase'); s.loop = true; g.gain.value = .0001; g.gain.setTargetAtTime(.32, t, .5); s.connect(g); g.connect(this.out); s.start(); chase = { s, g }; }
    if (!hunted && chase) { chase.g.gain.cancelScheduledValues(t); chase.g.gain.setTargetAtTime(.0001, t, .7); chase.s.stop(t + 4); chase = null; }
  };
}
