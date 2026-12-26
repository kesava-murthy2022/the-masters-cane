// Rooms for two to four players. One player hosts: their game runs the night, and everyone else sends what they do.
// PeerJS introduces the players to each other, then the browsers talk directly. Nothing is stored anywhere.
const Net = {
  VERSION: 2, MAX: 4, PREFIX: 'harcastle-cane-', LETTERS: 'ABCDEFGHJKLMNPQRSTUVWXYZ', on: false, host: false, code: '', id: '', peer: null, links: new Map(), open: true, hooks: {},
  lib() { if (window.Peer) return Promise.resolve(); if (!this.loading) this.loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js'; s.onload = ok; s.onerror = () => { this.loading = null; s.remove(); no(new Error('offline')); }; document.head.append(s); }); return this.loading; },
  ice() { return { config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, ...RELAYS] }, debug: 0 }; },
  // Names come from other people: keep them short and plain.
  name(s) { return String(s || '').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Investigator'; },
  tidy(s) { return String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5); },
  start(id) {
    return new Promise((ok, no) => { const p = this.peer = id ? new Peer(id, this.ice()) : new Peer(this.ice()); let up = false; const late = setTimeout(() => { if (!up) { no(new Error('server')); p.destroy(); } }, 15000);
      p.on('open', me => { up = true; clearTimeout(late); this.id = me; ok(); }); p.on('error', e => { if (!up) { clearTimeout(late); no(e); } else if (e.type === 'peer-unavailable' && this.waiting) this.waiting(e); }); p.on('disconnected', () => { if (this.on && !p.destroyed) setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 1500); }); p.on('call', c => this.hooks.call && this.hooks.call(c)); });
  },
  async create(hooks) {
    this.leave(); this.hooks = hooks; await this.lib(); for (let n = 0; ; n++) { const r = crypto.getRandomValues(new Uint8Array(5)); this.code = [...r].map(b => this.LETTERS[b % this.LETTERS.length]).join(''); try { await this.start(this.PREFIX + this.code); break; } catch (e) { if (e.type !== 'unavailable-id' || n > 3) throw e; } }
    this.on = this.host = this.open = true; this.peer.on('connection', c => this.arrive(c)); this.beat();
  },
  arrive(c) {
    c.on('open', () => { const m = c.metadata || {}, no = m.v !== this.VERSION ? 'version' : !this.open ? 'late' : this.links.size >= this.MAX - 1 ? 'full' : ''; if (no) { c.send({ k: 'no', why: no }); setTimeout(() => c.close(), 700); return; }
      const link = { id: c.peer, c, seen: performance.now(), count: 0, since: 0 }; if (this.links.has(link.id)) return c.close(); this.links.set(link.id, link); c.on('data', d => this.take(link, d)); c.on('close', () => this.lost(link)); c.on('error', () => this.lost(link)); this.hooks.join(link.id, this.name(m.name)); });
  },
  async join(code, name, hooks) {
    this.leave(); this.hooks = hooks; await this.lib(); this.code = this.tidy(code); await this.start(); this.on = true; this.host = false; const c = this.peer.connect(this.PREFIX + this.code, { reliable: true, serialization: 'json', metadata: { v: this.VERSION, name: this.name(name) } });
    await new Promise((ok, no) => { const late = setTimeout(() => no(new Error('timeout')), 15000); this.waiting = e => { clearTimeout(late); no(e); }; c.on('open', () => { clearTimeout(late); this.waiting = null; const link = { id: c.peer, c, seen: performance.now(), count: 0, since: 0 }; this.links.set(link.id, link); c.on('data', d => { if (d && d.k === 'no') { this.refused = String(d.why); return; } this.take(link, d); }); c.on('close', () => this.lost(link)); c.on('error', () => this.lost(link)); ok(); }); }).catch(e => { this.leave(); throw e; }); this.beat();
  },
  // Drop anything that is not a small plain message, and anyone who floods us.
  take(link, d) { const now = performance.now(); link.seen = now; if (now - link.since > 1000) { link.since = now; link.count = 0; } if (++link.count > 150 || !d || typeof d !== 'object' || typeof d.k !== 'string') return; if (d.k === 'beat') return; try { this.hooks.msg(link.id, d); } catch (e) { console.warn('Ignored a message', e); } },
  lost(link) { if (this.links.get(link.id) !== link) return; this.links.delete(link.id); try { link.c.close(); } catch (e) { /* already closed */ } this.hooks.left(link.id); },
  send(m, to) { for (const l of this.links.values()) if ((!to || l.id === to) && l.c.open) l.c.send(m); },
  beat() { clearInterval(this.timer); this.timer = setInterval(() => { this.send({ k: 'beat' }); const now = performance.now(); for (const l of [...this.links.values()]) if (now - l.seen > 12000) this.lost(l); }, 2000); },
  drop(id) { const l = this.links.get(id); if (l) this.lost(l); },
  leave() { clearInterval(this.timer); this.on = this.host = false; this.refused = ''; this.waiting = null; const p = this.peer; this.peer = null; const links = [...this.links.values()]; this.links.clear(); for (const l of links) l.c.close(); if (p) p.destroy(); }
};
