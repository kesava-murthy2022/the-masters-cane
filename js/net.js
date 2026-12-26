// Rooms for two to four players. One player hosts: their game runs the night, and everyone else sends what they do.
// PeerJS introduces the players to each other, then the browsers talk directly. Nothing is stored anywhere.
const Net = {
  VERSION: 4, MAX: 4, PREFIX: 'harcastle-cane-', LETTERS: 'ABCDEFGHJKLMNPQRSTUVWXYZ', on: false, host: false, code: '', id: '', peer: null, links: new Map(), open: true, hooks: {},
  lib() { if (window.Peer) return Promise.resolve(); if (!this.loading) this.loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js'; const bad = () => { this.loading = null; s.remove(); no(new Error('offline')); }; s.onerror = bad; const late = setTimeout(bad, 15000); s.onload = () => { clearTimeout(late); ok(); }; document.head.append(s); }); return this.loading; },
  ice() { return { config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }, ...RELAYS] }, debug: 0 }; },
  // Names come from other people: keep them short and plain.
  name(s) { return String(s || '').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Investigator'; },
  tidy(s) { return String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5); },
  start(id) {
    return new Promise((ok, no) => { const p = this.peer = id ? new Peer(id, this.ice()) : new Peer(this.ice()); let up = false; this.abort = () => no(new Error('stopped')); const late = setTimeout(() => { if (!up) { no(new Error('server')); p.destroy(); } }, 15000);
      p.on('open', me => { up = true; clearTimeout(late); this.id = me; ok(); }); p.on('error', e => { if (!up) { clearTimeout(late); no(e); } else if (e.type === 'peer-unavailable' && this.waiting) this.waiting(e); }); p.on('disconnected', () => { if (this.on && !p.destroyed) setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 1500); }); p.on('call', c => this.hooks.call && this.hooks.call(c)); });
  },
  async create(hooks) {
    this.leave(); this.hooks = hooks; const turn = this.turn; await this.lib(); if (turn !== this.turn) throw new Error('stopped'); for (let n = 0; ; n++) { const r = crypto.getRandomValues(new Uint8Array(5)); this.code = [...r].map(b => this.LETTERS[b % this.LETTERS.length]).join(''); try { await this.start(this.PREFIX + this.code); break; } catch (e) { if (e.type !== 'unavailable-id' || n > 3) throw e; } }
    this.on = this.host = this.open = true; this.peer.on('connection', c => this.arrive(c)); this.beat();
  },
  arrive(c) {
    c.on('open', () => { const m = c.metadata || {}, no = m.v !== this.VERSION ? 'version' : !this.open ? 'late' : this.links.size >= this.MAX - 1 ? 'full' : ''; if (no) { c.send({ k: 'no', why: no, v: this.VERSION }); if (no === 'version' && this.hooks.old) this.hooks.old(+m.v < this.VERSION); setTimeout(() => c.close(), 700); return; }
      const link = { id: c.peer, c, seen: performance.now(), count: 0, since: 0 }; const old = this.links.get(link.id); if (old) this.lost(old); this.links.set(link.id, link); c.on('data', d => this.take(link, d)); c.on('close', () => this.lost(link)); c.on('error', () => this.lost(link)); this.hooks.join(link.id, this.name(m.name)); });
  },
  // Joining can fail for a moment: the host's phone may be asleep, or in another app sending the code. So try a few times.
  // Errors: 'peer-unavailable' no such room, 'asleep' the room is there but does not answer, 'blocked' the two networks refuse each other.
  async join(code, name, hooks, say = () => {}) {
    this.leave(); this.hooks = hooks; const turn = this.turn; await this.lib(); if (turn !== this.turn) throw new Error('stopped'); this.code = this.tidy(code); await this.start(); this.on = true; this.host = false; let why = '';
    for (let n = 1; n <= 4; n++) {
      const r = await this.reach(name); if (turn !== this.turn) throw new Error('stopped'); if (r === 'ok') return this.beat();
      why = ['blocked', 'peer-unavailable'].find(x => x === r || x === why) || r; if (n < 4) { say(why, n + 1); await new Promise(ok => setTimeout(ok, 2500)); if (turn !== this.turn) throw new Error('stopped'); }
    }
    this.leave(); throw new Error(why);
  },
  reach(name) {
    return new Promise(done => {
      const c = this.peer.connect(this.PREFIX + this.code, { reliable: true, serialization: 'json', metadata: { v: this.VERSION, name: this.name(name) } }); if (!c) return done('server'); let over = false;
      const end = r => { if (over) return; over = true; clearTimeout(late); this.waiting = this.abort = null; if (r !== 'ok') c.close(); done(r); }, answered = () => !!(c.peerConnection && c.peerConnection.remoteDescription), late = setTimeout(() => end(answered() ? 'blocked' : 'asleep'), 16000);
      this.waiting = e => end(e.type); this.abort = () => end('stopped'); c.on('error', () => end('blocked')); c.on('close', () => end('blocked'));
      c.on('open', () => { if (over) return; const link = { id: c.peer, c, seen: performance.now(), count: 0, since: 0 }; this.links.set(link.id, link); c.on('data', d => { if (d && d.k === 'no') { this.refused = String(d.why); this.hostOld = !(+d.v > this.VERSION); return; } this.take(link, d); }); c.on('close', () => this.lost(link)); c.on('error', () => this.lost(link)); end('ok'); });
    });
  },
  // Drop anything that is not a small plain message, and anyone who floods us.
  take(link, d) { const now = performance.now(); link.seen = now; if (now - link.since > 1000) { link.since = now; link.count = 0; } if (++link.count > 150 || !d || typeof d !== 'object' || typeof d.k !== 'string') return; if (d.k === 'beat') return; try { this.hooks.msg(link.id, d); } catch (e) { console.warn('Ignored a message', e); } },
  lost(link) { if (this.links.get(link.id) !== link) return; this.links.delete(link.id); try { link.c.close(); } catch (e) { /* already closed */ } this.hooks.left(link.id); },
  send(m, to) { for (const l of this.links.values()) if ((!to || l.id === to) && l.c.open) l.c.send(m); },
  // Phones stop a page that is not on the screen. Before the night starts, wait long enough for someone to send the code in another app.
  beat() { clearInterval(this.timer); let last = performance.now(); this.timer = setInterval(() => { this.send({ k: 'beat' }); const now = performance.now(), slept = now - last > 6000; last = now; for (const l of [...this.links.values()]) if (slept) l.seen = now; else if (now - l.seen > (this.hooks.playing && this.hooks.playing() ? 20000 : 120000)) this.lost(l); }, 2000); this.awake(); },
  // Keep the screen on while in a room, and find the meeting place again after the page was away.
  async awake() { if (!this.on || document.hidden) return; const p = this.peer; if (p && !p.destroyed && p.open === false && p.disconnected) p.reconnect(); try { if (!this.lock || this.lock.released) { const k = await navigator.wakeLock.request('screen'); if (this.on) this.lock = k; else k.release(); } } catch (e) { /* not on this phone */ } },
  back() { if (document.hidden) { this.away = performance.now(); return; } const p = this.peer; if (this.host && p && !p.destroyed && !p.disconnected && performance.now() - (this.away || 0) > 8000) p.disconnect(); this.awake(); },
  drop(id) { const l = this.links.get(id); if (l) this.lost(l); },
  leave() { clearInterval(this.timer); this.turn = (this.turn || 0) + 1; const stop = this.abort; this.abort = null; if (stop) stop(); if (this.lock) { this.lock.release().catch(() => {}); this.lock = null; } this.on = this.host = false; this.refused = ''; this.waiting = null; const p = this.peer; this.peer = null; const links = [...this.links.values()]; this.links.clear(); for (const l of links) l.c.close(); if (p) p.destroy(); }
};
document.addEventListener('visibilitychange', () => Net.back()); addEventListener('online', () => Net.awake());
