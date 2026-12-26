// Voice between players. It goes straight from browser to browser, is never recorded, and is only on after you ask for it.
const Voice = {
  on: false, listen: false, muted: false, hold: false, talk: false, radio: false, level: 0, loud: 0, volume: 1, calls: new Map(), tried: new Map(), fails: new Map(), why: '', muffled: new Set(), stream: null,
  async join(given) {
    Sound.start(); const c = Sound.ctx; if (!c || !Net.peer) return 'none'; this.listen = false; this.why = '';
    this.session('auto');
    try { this.stream = given || await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { this.why = !navigator.mediaDevices ? 'NoBrowser' : e.name || 'none'; this.stream = c.createMediaStreamDestination().stream; this.listen = true; }
    if (!Net.on) { this.leave(); return 'none'; }
    this.session('play-and-record');
    if (c.state !== 'running') c.resume(); this.meter = c.createAnalyser(); this.meter.fftSize = 512; this.buf = new Float32Array(512); this.src = c.createMediaStreamSource(this.stream); this.src.connect(this.meter); this.on = true; this.gate(); return this.listen ? 'listen' : 'on';
  },
  // Your microphone only sends while it should.
  live() { return this.on && !this.listen && !this.muted && (!this.hold || this.talk || this.radio); },
  gate() { if (this.stream) for (const t of this.stream.getAudioTracks()) t.enabled = this.live(); },
  leave() { for (const id of [...this.calls.keys()]) this.end(id); if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.session('auto'); } if (this.src) this.src.disconnect(); this.stream = this.src = null; this.on = this.listen = this.radio = this.talk = false; this.level = this.loud = 0; },
  // Two people with voice on: whoever has the lower id calls the other.
  sync(others) {
    const want = new Set(this.on ? others.filter(p => p.voice).map(p => p.peer) : []); for (const id of [...this.calls.keys()]) if (!want.has(id)) this.end(id);
    // A call that does not connect, or drops and stays silent, is thrown away. Then we call again.
    const now = performance.now(); for (const [id, v] of [...this.calls]) { if (this.linked(id)) { v.good = now; v.was = true; } else if (now - v.good > (v.was ? 7000 : 15000)) { this.fails.set(id, (this.fails.get(id) || 0) + 1); this.end(id); } if (v.was) this.fails.delete(id); }
    for (const id of want) if (!this.calls.has(id) && Net.id < id && Net.peer && performance.now() - (this.tried.get(id) || -9999) > 2500) { this.tried.set(id, performance.now()); this.take(Net.peer.call(id, this.stream)); } this.known = new Set(others.map(p => p.peer));
  },
  answer(call) { if (!this.on || !this.known || !this.known.has(call.peer)) return call.close(); this.end(call.peer); call.answer(this.stream); this.take(call); },
  take(call) {
    if (!call) return; const id = call.peer, v = { call, good: performance.now() }; this.calls.set(id, v); const over = () => { if (this.calls.get(id) === v) this.end(id); }; call.on('close', over); call.on('error', over);
    call.on('stream', s => { if (v.s || this.calls.get(id) !== v) return; v.s = s; v.el = new Audio(); v.el.autoplay = true; v.el.playsInline = true; v.el.srcObject = s; document.body.append(v.el); this.route(v); });
  },
  // Two ways to play a friend. Phones and Safari can go silent, or use the small ear speaker, when a game mixes a call itself, so there
  // the page simply plays it. Computers mix it, so it can come from the left or right and sound far away.
  direct: navigator.maxTouchPoints > 0 || /Apple/.test(navigator.vendor || ''),
  route(v) {
    for (const n of [v.src, v.low, v.high, v.gain, v.pan]) if (n) n.disconnect(); v.src = v.low = v.high = v.gain = v.pan = v.meter = null; v.el.muted = !this.direct;
    if (!this.direct) { const c = Sound.ctx; // Chrome only runs a remote stream that an element is playing, so the silent element stays
      v.src = c.createMediaStreamSource(v.s); v.low = c.createBiquadFilter(); v.low.type = 'lowpass'; v.low.frequency.value = 9000; v.high = c.createBiquadFilter(); v.high.type = 'highpass'; v.high.frequency.value = 60; v.gain = c.createGain(); v.gain.gain.value = 0; v.pan = c.createStereoPanner ? c.createStereoPanner() : null; v.meter = c.createAnalyser(); v.meter.fftSize = 512;
      v.src.connect(v.low); v.low.connect(v.high); v.high.connect(v.gain); v.src.connect(v.meter); if (v.pan) { v.gain.connect(v.pan); v.pan.connect(c.destination); } else v.gain.connect(c.destination); }
    this.play(v);
  },
  play(v) { v.el.play().then(() => { v.blocked = false; }, () => { v.blocked = true; }); },
  // Browsers may stop sound until the next touch, or after a phone call or another app.
  wake() { const c = Sound.ctx; if (!this.on || !c) return; if (c.state !== 'running') c.resume(); for (const v of this.calls.values()) if (v.el && (v.blocked || v.el.paused)) this.play(v); },
  // iPhones choose the loud speaker again when this changes.
  session(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* only some phones have this */ } },
  swap() { this.direct = !this.direct; this.session('auto'); this.session('play-and-record'); for (const v of this.calls.values()) if (v.s) this.route(v); this.wake(); },
  end(id) { const v = this.calls.get(id); if (!v) return; this.calls.delete(id); try { v.call.close(); } catch (e) { /* already closed */ } for (const n of [v.src, v.low, v.high, v.gain, v.pan]) if (n) n.disconnect(); if (v.el) { v.el.srcObject = null; v.el.remove(); } },
  // Linked means that sound can really arrive, not only that both sides said yes.
  linked(id) { const v = this.calls.get(id), pc = v && v.call.peerConnection; return !!(v && v.s && pc && ['connected', 'completed'].includes(pc.iceConnectionState)); },
  stuck(id) { return (this.fails.get(id) || 0) > 1; },
  silent(id) { const v = this.calls.get(id); return !!(v && v.blocked); },
  // How loud each friend is: near is loudest, but you can hear each other anywhere in the house. The walkie-talkie is loud everywhere.
  hear(id, { d = 0, wall = false, pan = 0, radio = false, everywhere = false }) {
    const v = this.calls.get(id); if (!v || !v.s) return 0; const t = Sound.ctx.currentTime, far = everywhere ? 1 : Math.max(0, Math.min(1, 1.25 - d / 13)) * (wall ? .7 : 1), g = this.muffled.has(id) ? 0 : Math.max(radio ? .9 : .5, far) * this.volume; if (this.direct) { const w = Math.min(1, g); if (Math.abs(v.el.volume - w) > .02) v.el.volume = w; if (v.el.muted !== g <= 0) v.el.muted = g <= 0; return v.want = g; } v.gain.gain.setTargetAtTime(g, t, .08); v.low.frequency.setTargetAtTime(radio && far < .75 ? 2900 : wall ? 3800 : 9000, t, .08); v.high.frequency.setTargetAtTime(radio && far < .75 ? 420 : 60, t, .08); if (v.pan) v.pan.pan.setTargetAtTime(radio || everywhere ? 0 : pan, t, .08); return v.want = g;
  },
  rms(m) { m.getFloatTimeDomainData(this.buf); let s = 0; for (const x of this.buf) s += x * x; return Math.sqrt(s / this.buf.length); },
  update(dt) { if (!this.on) return; const r = this.live() ? this.rms(this.meter) : 0; this.level += (Math.min(1, r * 7) - this.level) * Math.min(1, dt * (r * 7 > this.level ? 18 : 5)); this.loud = this.level > .3 ? this.level : 0; },
  speaking(id) { const v = this.calls.get(id); if (!v || !v.s) return false; if (v.meter) return this.rms(v.meter) > .012; try { return v.call.peerConnection.getReceivers().some(r => r.track && r.track.kind === 'audio' && r.getSynchronizationSources().some(q => q.audioLevel > .01)); } catch (e) { return false; } }
};
for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, () => Voice.wake(), { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) Voice.wake(); });
