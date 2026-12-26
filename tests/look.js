// Stands in front of a servant, Adela, Elsie or Crewe: look(id, distance). Load after tests/play.js. Not part of the game.
window.look = (id, d = 1.8) => {
  T.clearPanel(); const G = GAME, P = G.P, W = G.world; let p = G.spirits.post[id];
  if (id === 'adela' || id === 'elsie') { p = { x: 15, z: 12, yaw: .4 }; G.spirits.at(id, p.x, p.z, p.yaw); G.spirits.show = { id, x: p.x, z: p.z, t: 0, a: 1 }; }
  if (id === 'crewe') { p = G.clerk; Object.assign(p, { x: 15, z: 12, yaw: 0, state: 'write', ink: 0, a: 1, mark: P }); }
  for (let a = 0; a < 12; a++) { const w = p.yaw + (a % 2 ? 1 : -1) * Math.ceil(a / 2) * .35, x = p.x + Math.sin(w) * d, z = p.z + Math.cos(w) * d; if (W.clear(x, z, p.x, p.z, 1.5, null, true)) { Object.assign(P, { x, z, y: 1.58, hidden: null, crouch: false, yaw: Math.atan2(-(p.x - x), -(p.z - z)), pitch: -.2 }); break; } } T.tick(20); return G.state;
};
