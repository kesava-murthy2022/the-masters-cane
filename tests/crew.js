// Drives one player in a live room. Load it in each tab. Time is real here, because the tabs talk to each other.
window.C = {
  wait: ms => new Promise(r => setTimeout(r, ms)), said: [],
  init() { document.getElementById('view').requestPointerLock = null; GAME.opt.few = true; if (GAME.state === 'panel') GAME.closePanel(); new MutationObserver(() => { const s = document.getElementById('toast').textContent; if (C.said[C.said.length - 1] !== s) C.said.push(s); }).observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true }); },
  close() { if (GAME.state === 'panel') GAME.closePanel(); },
  put(x, z) { Object.assign(GAME.P, { x, z, hidden: null }); },
  // Step next to a thing, look at it, and use it through the same focus test a player gets.
  async use(id, o = GAME.things.find(q => q.id === id)) {
    const G = GAME, P = G.P, W = G.world; C.close(); if (G.state !== 'play') return `state ${G.state}`; G.findFocus(); for (const r of [.7, .95, 1.2, 1.5]) for (let a = 0; a < 16; a++) { const x = o.x + Math.sin(a * .3927) * r, z = o.z + Math.cos(a * .3927) * r, c = W.cell(x, z); if (!c || Math.hypot((c[0] + .5) * .5 - x, (c[1] + .5) * .5 - z) > .36 || !W.clear(x, z, x + (o.x - x) * .93, z + (o.z - z) * .93, 1, o.door || null, true)) continue; C.put(x, z); P.y = 1.58; P.yaw = Math.atan2(-(o.x - x), -(o.z - z)); P.pitch = Math.atan2(o.y - P.y, r); G.findFocus(); if (G.focus !== o) continue; await C.wait(260); if (G.state !== 'play') return `state ${G.state}`; G.findFocus(); if (G.focus !== o) continue; G.use(); await C.wait(260); return 'ok'; } return `cannot use ${id}`;
  },
  now() { const G = GAME, S = G.S; return JSON.stringify({ st: G.state, ph: S.phase, min: Math.round(S.min), me: [G.P.x, G.P.z].map(v => +v.toFixed(1)), jailed: G.crew.map(p => p.jailed ? 1 : 0).join(''), items: Object.keys(S.items).filter(k => S.items[k]), done: Object.keys(S.done).filter(k => S.done[k]), freed: S.freed, clues: S.clues, cams: S.cams.length, readers: S.readers.length, m: [G.master.x, G.master.z].map(v => +v.toFixed(1)).join() + ' ' + G.master.state, clerk: G.clerk.state, cane: S.cane, vision: S.vision, over: S.over, said: C.said.splice(0) }); }
};
// Three-tab night. Host: C.host(). Guests: C.guest(name). Then C.toGong() on the host.
Object.assign(C, {
  async host() { GAME.openLobby(); document.getElementById('l-name').value = 'Asha'; await GAME.enter(true); await C.wait(1200); return GAME.Net.code; },
  async guest(name) { document.getElementById('l-name').value = name; await GAME.enter(false); await C.wait(500); C.init(); return GAME.crew.length; },
  async night() { GAME.startTogether(); C.init(); await C.wait(800); GAME.act('midnight'); for (let i = 0; i < 160 && GAME.S.phase !== 'night'; i++) await C.wait(100); await C.wait(500); return C.now(); },
  async toGong() { GAME.master.reset(13, 30, 0); C.put(18.4, 12); Object.assign(GAME.S, { freed: ['kaveri', 'anthony', 'selvam'], clues: ['reading', 'ledger', 'letter', 'bond', 'register', 'doctor', 'master'] }); await C.wait(200); const r = await C.use('gong'); for (let i = 0; i < 250 && !(GAME.S.hold > 0); i++) await C.wait(100); return r + C.now(); },
  async take() { C.close(); const out = []; for (const [a, b] of [[0, 1.4], [1.4, 0], [-1.4, 0], [0, -1.4]]) { const m = GAME.master; if (GAME.S.cane) break; C.put(m.x + a, m.z + b); GAME.P.yaw = Math.atan2(a, b); GAME.P.pitch = -.2; await C.wait(200); GAME.findFocus(); out.push(GAME.focus && GAME.focus.id); if (out[out.length - 1] === 'cane') { GAME.use(); await C.wait(500); } } return out + C.now(); },
  async snap() { C.close(); const f = []; for (let i = 0; i < 8 && GAME.S.phase === 'night'; i++) { C.put(GAME.master.x + .3, GAME.master.z + 1.8); GAME.findFocus(); f.push(GAME.focus && GAME.focus.id); GAME.use(); await C.wait(300); } return f + C.now(); }
});
