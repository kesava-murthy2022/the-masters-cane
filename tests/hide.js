// Checks every hiding place: can it be used from where a player would stand, looking straight ahead or down? Load after tests/play.js.
T.hideCheck = () => GAME.things.filter(o => o.id === 'hide').map(o => {
  const G = GAME, P = G.P, W = G.world; let spots = 0; const ok = [0, 0, 0];
  for (const r of [.8, 1.1, 1.4, 1.7]) for (let a = 0; a < 16; a++) {
    const x = o.x + Math.sin(a * .3927) * r, z = o.z + Math.cos(a * .3927) * r, c = W.cell(x, z); if (!c || Math.hypot((c[0] + .5) * .5 - x, (c[1] + .5) * .5 - z) > .36 || !W.clear(x, z, o.x + (x - o.x) * .25, o.z + (z - o.z) * .25, 1.5, null, true)) continue;
    spots++; Object.assign(P, { x, z, y: 1.58, hidden: null, yaw: Math.atan2(-(o.x - x), -(o.z - z)) }); [0, -.25, -.6].forEach((p, i) => { P.pitch = p; G.findFocus(); if (G.focus === o) ok[i]++; });
  }
  // and going in and out for real
  G.S.seen.cupboard = true; P.hidden = null; o.use(); const went = !!P.hidden; G.use(); return `${o.label() || '(no prompt)'} | ${spots} spots | level ${ok[0]} slight ${ok[1]} down ${ok[2]} | in ${went} out ${!P.hidden}`;
});
