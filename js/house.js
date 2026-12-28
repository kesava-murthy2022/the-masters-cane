// Monte Mansion: the layout, and how it looks as a ruin and as it was in 1874. Units are metres.
// x runs east, z runs south. Upstairs is laid out 20 m further south on the same flat plan (z + 20) so that
// collision, sight and paths stay simple; toWorld() puts everything where it is seen.
const H = 3.4, DOOR_W = 1.3, DOOR_H = 2.3, UP = 20, FLOOR_Y = 3.7, STAIR = { x0: 10.1, x1: 11.3, top: 9.7, foot: 14.3 };
const isUp = z => z > 19;
function heightAt(x, z) { const q = isUp(z) ? z - UP : z; return x < STAIR.x1 + .1 && x > STAIR.x0 - .1 && q >= STAIR.top && q <= STAIR.foot ? FLOOR_Y * (STAIR.foot - q) / (STAIR.foot - STAIR.top) : isUp(z) ? FLOOR_Y : 0; }
const toWorld = (x, z) => ({ x, y: heightAt(x, z), z: isUp(z) ? z - UP : z });
const gap = (ax, az, bx, bz) => isUp(az) === isUp(bz) ? Math.hypot(ax - bx, az - bz) : Math.hypot(ax - bx, (az % UP) - (bz % UP)) + 3.6;

const ROOMS = [
  { id: 'hall',     name: 'great hall',       x0: 10, z0: 8,  x1: 20, z1: 18, wall: '#2f6a5c', floor: 'tile' },
  { id: 'dining',   name: 'dining room',      x0: 10, z0: 0,  x1: 20, z1: 8,  wall: '#8a2f2a', floor: 'tile' },
  { id: 'counting', name: 'counting room',    x0: 0,  z0: 3,  x1: 10, z1: 10, wall: '#3e4f70', floor: 'oxide' },
  { id: 'drawing',  name: 'drawing room',     x0: 0,  z0: 10, x1: 10, z1: 18, wall: '#b98b3a', floor: 'tile' },
  { id: 'kitchen',  name: 'kitchen',          x0: 20, z0: 0,  x1: 28, z1: 7,  wall: '#c7bfa6', floor: 'oxide', plain: true },
  { id: 'pantry',   name: 'pantry',           x0: 20, z0: 7,  x1: 28, z1: 11, wall: '#a9a083', floor: 'oxide', plain: true },
  { id: 'chapel',   name: 'chapel',           x0: 20, z0: 11, x1: 28, z1: 18, wall: '#c9c4b6', floor: 'stone' },
  { id: 'landing',  name: 'landing',          x0: 10, z0: 28, x1: 20, z1: 38, wall: '#2f6a5c', floor: 'wood' },
  { id: 'bedroom',  name: "Master's bedroom", x0: 20, z0: 26, x1: 28, z1: 38, wall: '#5a2540', floor: 'wood' },
  { id: 'nursery',  name: "Elsie's nursery",  x0: 0,  z0: 30, x1: 10, z1: 38, wall: '#7fa6a8', floor: 'wood' },
  { id: 'sewing',   name: 'sewing room',      x0: 0,  z0: 23, x1: 10, z1: 30, wall: '#b8836a', floor: 'wood' },
  { id: 'study',    name: 'study',            x0: 10, z0: 20, x1: 20, z1: 28, wall: '#33452f', floor: 'wood' }
];
const roomAt = (x, z) => ROOMS.find(r => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1);
const FACE = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 };

const DOORS = [
  { id: 'front',            axis: 'z', x: 15,   z: 18, lock: 'front', w: 2.4, h: 2.55 },
  { id: 'garden',           axis: 'z', x: 21.7, z: 18, lock: 'garden' },
  { id: 'hall-counting',    axis: 'x', x: 10, z: 8.85 },
  { id: 'hall-drawing',     axis: 'x', x: 10, z: 16 },
  { id: 'hall-dining',      axis: 'z', x: 15, z: 8 },
  { id: 'hall-chapel',      axis: 'x', x: 20, z: 14, lock: 'doctor' },
  { id: 'dining-counting',  axis: 'x', x: 10, z: 5 },
  { id: 'counting-drawing', axis: 'z', x: 5,  z: 10 },
  { id: 'dining-kitchen',   axis: 'x', x: 20, z: 3.5 },
  { id: 'kitchen-pantry',   axis: 'z', x: 24, z: 7 },
  { id: 'pantry-chapel',    axis: 'z', x: 22, z: 11, lock: 'doctor' },
  { id: 'landing-nursery',  axis: 'x', x: 10, z: 36 },
  { id: 'landing-sewing',   axis: 'x', x: 10, z: 28.85 },
  { id: 'landing-study',    axis: 'z', x: 15, z: 28, lock: 'doctor' },
  { id: 'landing-bedroom',  axis: 'x', x: 20, z: 34 },
  { id: 'study-sewing',     axis: 'x', x: 10, z: 25, lock: 'doctor' },
  { id: 'study-bedroom',    axis: 'x', x: 20, z: 27, lock: 'doctor' },
  { id: 'nursery-sewing',   axis: 'z', x: 5,  z: 30 }
];
// The main door is a wide double door. Every other door is the normal size.
const doorW = d => d.w || DOOR_W, doorH = d => d.h || DOOR_H;

const WINDOWS = [['n', 15], ['n', 26], ['w', 7], ['w', 12.4], ['s', 2], ['s', 24], ['e', 5.9], ['n', 15, 1], ['w', 5.6, 1], ['w', 15.6, 1], ['s', 5, 1], ['s', 26, 1], ['e', 8.6, 1]];
// Two doors to the closed wings of the house, nailed shut: [x, z, the way they face].
const BOARDED = [[.1, 28.3, 'e'], [27.9, 37, 'w']];
function winAt(side, c, up = 0) { const [x, z, ry, px, pz] = { n: [c, .12, 0, c, 1.9], s: [c, 17.88, Math.PI, c, 16.2], w: [.12, c, Math.PI / 2, 1.9, c], e: [27.88, c, -Math.PI / 2, 26.1, c] }[side]; return { x, z: z + up * UP, ry, px, pz: pz + up * UP }; }

// f = the way it faces. w/d are its own width and depth, before turning.
const FURNITURE = [
  { t: 'column', x: 13, z: 11, w: .4, d: .4, h: H, f: 's' }, { t: 'column', x: 17, z: 11, w: .4, d: .4, h: H, f: 's' }, { t: 'column', x: 13, z: 15, w: .4, d: .4, h: H, f: 's' }, { t: 'column', x: 17, z: 15, w: .4, d: .4, h: H, f: 's' },
  { t: 'clock', x: 18.6, z: 8.38, w: .7, d: .46, h: 2.6, f: 's' }, { t: 'gong', x: 19.5, z: 10.8, w: 1.1, d: .5, h: 1.4, f: 'w' },
  { t: 'table', x: 12.6, z: 8.4, w: 1.3, d: .5, h: .82, f: 's' }, { t: 'wardrobe', x: 18.4, z: 17.52, w: 1.3, d: .66, h: 2.2, f: 'n', hide: 'Hide in the coat cupboard' },

  { t: 'banquet', x: 15, z: 3.7, w: 4.6, d: 2.1, h: .78, f: 's', hide: 'Hide under the table' }, { t: 'sideboard', x: 12.4, z: .38, w: 1.8, d: .5, h: .92, f: 's' }, { t: 'sideboard', x: 17.6, z: .38, w: 1.8, d: .5, h: .92, f: 's' },
  { t: 'books', x: 18.8, z: 7.7, w: 1.6, d: .4, h: 2.1, f: 'n', china: true }, { t: 'wardrobe', x: 11.6, z: 7.54, w: 1.3, d: .66, h: 2.2, f: 'n', hide: 'Hide in the linen press' },

  { t: 'desk', x: 4, z: 6.4, w: 1.9, d: .9, h: .78, f: 'n', hide: 'Hide under the desk' }, { t: 'safe', x: .52, z: 4.6, w: .9, d: .7, h: 1.1, f: 'e' }, { t: 'books', x: 3, z: 3.3, w: 2, d: .36, h: 2.3, f: 's' }, { t: 'books', x: 6.6, z: 3.3, w: 2, d: .36, h: 2.3, f: 's' },
  { t: 'wardrobe', x: .5, z: 9, w: 1.3, d: .66, h: 2.2, f: 'e', hide: 'Hide in the ledger cupboard' }, { t: 'table', x: 8.9, z: 3.45, w: 1.1, d: .5, h: .8, f: 's' },

  { t: 'sofa', x: .75, z: 14.4, w: 2.2, d: .9, h: .95, f: 'e', c: '#2f6157' }, { t: 'table', x: 2.7, z: 14.4, w: 1.1, d: .6, h: .42, f: 'e' }, { t: 'piano', x: 7.6, z: 10.48, w: 1.6, d: .7, h: 1.25, f: 's' },
  { t: 'wardrobe', x: 9.5, z: 13, w: 1.3, d: .66, h: 2.2, f: 'w', hide: 'Hide in the card cupboard' }, { t: 'books', x: 2.4, z: 10.32, w: 1.8, d: .36, h: 2.2, f: 's' }, { t: 'hearth', x: 5.4, z: 17.72, w: 1.9, d: .46, h: 1.3, f: 'n' }, { t: 'rocker', x: 3.6, z: 16.6, w: .7, d: .9, h: 1.1, f: 'n' },

  { t: 'stove', x: 23.8, z: .5, w: 1.8, d: .75, h: .9, f: 's' }, { t: 'table', x: 24, z: 3.7, w: 1.8, d: .9, h: .82, f: 's' }, { t: 'sideboard', x: 27.65, z: 2.4, w: 2, d: .55, h: .9, f: 'w' }, { t: 'shelf', x: 21.4, z: .32, w: 1.8, d: .38, h: 1.6, f: 's', pots: true },
  { t: 'wardrobe', x: 21.2, z: 6.54, w: 1.3, d: .66, h: 2.2, f: 'n', hide: 'Hide in the larder' },

  { t: 'shelf', x: 27.6, z: 9, w: 2.4, d: .5, h: 1.9, f: 'w', pots: true }, { t: 'barrels', x: 20.95, z: 8.2, w: 1.5, d: 1.1, h: 1.05, f: 's', hide: 'Hide behind the barrels' }, { t: 'crates', x: 25.6, z: 10.2, w: 1.5, d: 1.2, h: 1.3, f: 'n' },

  { t: 'altar', x: 27.4, z: 14.6, w: 2.2, d: .7, h: 1, f: 'w' }, { t: 'pew', x: 23.9, z: 12.8, w: 1.9, d: .55, h: .95, f: 'e' }, { t: 'pew', x: 25.4, z: 12.8, w: 1.9, d: .55, h: .95, f: 'e' }, { t: 'pew', x: 23.9, z: 16, w: 1.7, d: .55, h: .95, f: 'e' },
  { t: 'table', x: 27.55, z: 12, w: .9, d: .5, h: .85, f: 'w' }, { t: 'wardrobe', x: 26, z: 17.5, w: 1.3, d: .66, h: 2.2, f: 'n', hide: 'Hide in the vestry cupboard' },

  { t: 'wardrobe', x: 17.8, z: 28.5, w: 1.3, d: .66, h: 2.2, f: 's', hide: 'Hide in the linen cupboard' }, { t: 'sofa', x: 19.3, z: 36.6, w: 1.9, d: .9, h: .95, f: 'w', c: '#7a2a2c' }, { t: 'table', x: 11.2, z: 37.6, w: 1.1, d: .5, h: .8, f: 'n' }, { t: 'table', x: 19.65, z: 30.8, w: 1.2, d: .46, h: .8, f: 'w' },

  { t: 'poster', x: 26.7, z: 31.6, w: 1.9, d: 2.3, h: .68, f: 'w', c: '#6e1f2c', hide: "Hide under the Master's bed" }, { t: 'wardrobe', x: 24, z: 26.5, w: 1.5, d: .7, h: 2.3, f: 's', hide: 'Hide in the wardrobe' }, { t: 'vanity', x: 27.6, z: 35.2, w: 1.3, d: .5, h: .78, f: 'w' }, { t: 'sofa', x: 23, z: 37.35, w: 2, d: .9, h: .95, f: 'n', c: '#3b4a68' },

  { t: 'bed', x: 1.15, z: 32.6, w: 1.1, d: 1.9, h: .55, f: 'e', c: '#c98a92', hide: "Hide under Elsie's bed" }, { t: 'dolls', x: 7.6, z: 30.5, w: 1.3, d: .6, h: 1.3, f: 's' }, { t: 'horse', x: 2.6, z: 37, w: .9, d: .5, h: .95, f: 'n' }, { t: 'chest', x: 7.4, z: 37.6, w: 1, d: .55, h: .52, f: 'n' },
  { t: 'wardrobe', x: 9.5, z: 33, w: 1.3, d: .66, h: 2.1, f: 'w', hide: 'Hide in the toy cupboard' }, { t: 'table', x: 4.4, z: 34, w: 1, d: .7, h: .55, f: 's' },

  { t: 'table', x: 3.4, z: 26.2, w: 1.7, d: .8, h: .76, f: 's' }, { t: 'linen', x: 3.6, z: 28.4, w: 2, d: .16, h: 2.1, f: 's' }, { t: 'linen', x: 7.4, z: 27, w: 1.8, d: .16, h: 2.1, f: 's' }, { t: 'wardrobe', x: 1.5, z: 23.5, w: 1.3, d: .66, h: 2.1, f: 's', hide: 'Hide behind the dresses' }, { t: 'shelf', x: 7, z: 23.3, w: 2, d: .38, h: 1.7, f: 's' },

  { t: 'desk', x: 15, z: 22.8, w: 2, d: .9, h: .78, f: 'n', hide: 'Hide under his desk' }, { t: 'books', x: 12, z: 20.32, w: 2, d: .38, h: 2.4, f: 's' }, { t: 'books', x: 18, z: 20.32, w: 2, d: .38, h: 2.4, f: 's' }, { t: 'wardrobe', x: 19.5, z: 23.2, w: 1.3, d: .66, h: 2.2, f: 'w', hide: 'Hide in the gun cupboard' }, { t: 'sofa', x: 10.7, z: 22.2, w: 1.8, d: .9, h: .95, f: 'e', c: '#5a3a26' }, { t: 'books', x: 17.9, z: 27.7, w: 1.8, d: .36, h: 2.2, f: 'n' }
];

const PATROL = [[15, 13], [12.2, 16.2], [18, 9.6], [18.6, 13.2], [12.2, 6.4], [15, 6.4], [18.6, 2], [6.6, 7.6], [2, 6.8], [7, 14.6], [3, 12.4], [22, 4.8], [26, 5.6], [23.6, 9.2], [22.2, 14.4], [26, 14.6], [15, 30], [17, 33], [13.6, 36], [23, 29], [23.4, 34], [7, 35.8], [3.4, 32.4], [7.4, 28.6], [5.4, 25.2], [13, 25.4], [17, 25.4]];

// Lamps: wall brackets as [x, z, facing], chandeliers as [x, z].
const LAMPS = [[15, 13], [19.9, 12.3, 'w'], [11.7, 8.1, 's'], [12.6, 17.9, 'n'], [13.6, 3.7], [16.4, 3.7], [10.1, 2.2, 'e'], [19.9, 6, 'w'], [9.9, 6.9, 'w'], [.1, 6, 'e'], [4.8, 3.1, 's'], [5, 14.2], [9.9, 14.4, 'w'], [.1, 16.4, 'e'], [27.9, 4, 'w'], [20.1, 2, 'e'], [26, 6.9, 'n'], [20.1, 9.8, 'e'], [24.2, 10.9, 'n'], [27.9, 13, 'w'], [27.9, 16.2, 'w'], [20.1, 12.6, 'e'],
  [15, 33], [19.9, 32, 'w'], [12.6, 28.1, 's'], [27.9, 33.2, 'w'], [27.9, 30, 'w'], [20.1, 31, 'e'], [.1, 34.2, 'e'], [9.9, 34.6, 'w'], [2.4, 30.1, 's'], [.1, 23.9, 'e'], [9.9, 26.7, 'w'], [10.1, 23.6, 'e'], [19.9, 25.2, 'w'], [13.5, 20.1, 's']];
LAMPS.forEach((l, i) => { const [x, z, f] = l; LAMPS[i] = { x, z, f, room: roomAt(f === 'w' ? x - .1 : x, f === 'n' ? z - .1 : z).id, px: f ? x + Math.sin(FACE[f]) * .32 : x, pz: f ? z + Math.cos(FACE[f]) * .32 : z, y: f ? 1.98 : 2.55 }; });

// One place for a camera and one for a reader in every room.
const SPOTS = { hall: [12.3, 14.9, 18.9, 13], dining: [10.7, .8, 19.2, 1.4], counting: [9.2, 7.2, 1.7, 5.9], drawing: [.7, 17.3, 6.6, 12.4], kitchen: [27.3, .7, 22, 5.2], pantry: [27.2, 10.5, 25.4, 8.6], chapel: [20.7, 11.7, 22.8, 17.3], landing: [16.6, 37.3, 13.7, 29], bedroom: [20.7, 37.2, 23, 30], nursery: [.7, 37.3, 6.2, 33.2], sewing: [.7, 29.5, 6.4, 25.6], study: [10.7, 27.3, 13, 24.4] };

/* ---------- textures: old is the ruin, otherwise the house in its best year ---------- */
function cracks(g, w, h, r, n) { g.strokeStyle = 'rgba(12,10,8,.65)'; for (let i = 0; i < n; i++) { let x = r() * w, y = r() * h; g.lineWidth = .8 + r() * 1.8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (r() - .5) * 46; y += r() * 34; g.lineTo(x, y); } g.stroke(); } }
const TEX = {
  // Hand-made cement tiles: a star in a ring, four to a repeat.
  tile: old => canvasTex(512, 512, (g, w, h, r) => {
    const T = 128, C = old ? ['#4c4640', '#5d564b', '#38322d', '#6a6152'] : ['#7c2c22', '#d9c79a', '#2e5c4e', '#c98f35'];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = i * T, y = j * T; g.fillStyle = shade(C[0], .92 + r() * .16); g.fillRect(x, y, T, T); g.save(); g.translate(x + 64, y + 64);
      g.fillStyle = C[1]; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); g.fillStyle = C[2]; for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, -46); g.lineTo(11, -17); g.lineTo(-11, -17); g.fill(); }
      g.fillStyle = C[3]; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.fillStyle = C[0]; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore();
      g.fillStyle = C[2]; for (const [a, b] of [[0, 0], [T, 0], [0, T], [T, T]]) { g.save(); g.beginPath(); g.rect(x, y, T, T); g.clip(); g.beginPath(); g.arc(x + a, y + b, 25, 0, 7); g.fill(); g.restore(); }
      g.strokeStyle = 'rgba(15,10,8,.55)'; g.lineWidth = 2; g.strokeRect(x, y, T, T);
    }
    if (old) { stains(g, w, h, r, 30, 'rgba(20,16,12,.5)'); cracks(g, w, h, r, 12); }
  }, 5),
  oxide: old => canvasTex(512, 512, (g, w, h, r) => { g.fillStyle = old ? '#4a3a33' : '#8c3527'; g.fillRect(0, 0, w, h); stains(g, w, h, r, 20, old ? 'rgba(16,12,10,.5)' : 'rgba(170,80,50,.25)'); g.strokeStyle = 'rgba(20,8,5,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); if (old) cracks(g, w, h, r, 16); }, 8),
  wood: old => canvasTex(512, 512, (g, w, h, r) => { for (let i = 0; i < 6; i++) { const y = i * 85.4; g.fillStyle = shade(old ? '#4b4138' : '#7a4a28', .8 + r() * .35); g.fillRect(0, y, w, 86); for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(25,12,5,${.06 + r() * .16})`; g.beginPath(); const q = y + r() * 84; g.moveTo(0, q); g.bezierCurveTo(170, q + r() * 8 - 4, 340, q + r() * 8 - 4, w, q); g.stroke(); } g.fillStyle = '#140b06'; g.fillRect(0, y, w, 3); g.fillRect(r() * w, y, 3, 85); } if (old) stains(g, w, h, r, 26, 'rgba(12,10,8,.5)'); }, 13),
  stone: old => canvasTex(512, 512, (g, w, h, r) => { g.fillStyle = '#24211e'; g.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) { g.fillStyle = shade(old ? '#57534c' : '#9c9484', .8 + r() * .3); g.fillRect(i * 205 + (j % 2) * 100 + 3, j * 128 + 3, 199, 122); } stains(g, w, h, r, old ? 30 : 6, 'rgba(12,12,10,.4)'); if (old) cracks(g, w, h, r, 8); }, 17),
  // Lime plaster with a stencilled border at the top and a painted band below; one repeat is 2 m wide and the full wall height.
  wall: (col, old, plain, seed) => canvasTex(512, 870, (g, w, h, r) => {
    const dado = 590, base = old ? '#5b574d' : col, lo = old ? '#3a3732' : shade(col, .52), hi = old ? '#6d685c' : plain ? '#8b5a33' : '#d8b45f';
    g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,250,235' : '0,0,0'},${r() * .035})`; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 50, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
    g.fillStyle = lo; g.fillRect(0, dado, w, h - dado); g.fillStyle = hi; g.fillRect(0, dado - 7, w, 5); g.fillRect(0, dado + 6, w, 2.5); g.fillStyle = lo; g.fillRect(0, h - 36, w, 36);
    if (!plain) {
      g.fillStyle = lo; g.fillRect(0, 36, w, 92); g.fillStyle = hi; g.fillRect(0, 34, w, 4); g.fillRect(0, 126, w, 4); g.strokeStyle = hi; g.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const x = i * 128 + 64; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(x, 116); g.bezierCurveTo(x + m * 52, 112, x + m * 52, 58, x + m * 20, 58); g.bezierCurveTo(x + m * 4, 60, x + m * 10, 84, x + m * 24, 78); g.stroke(); } g.beginPath(); g.ellipse(x, 78, 7, 20, 0, 0, 7); g.fill(); g.beginPath(); g.arc(i * 128, 82, 7, 0, 7); g.fill(); }
      if (!old) { g.fillStyle = shade(col, 1.16); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + (j % 2) * 64 + 32, y = 180 + j * 84; for (let k = 0; k < 4; k++) { g.save(); g.translate(x, y); g.rotate(k * Math.PI / 2); g.beginPath(); g.ellipse(0, -12, 5, 11, 0, 0, 7); g.fill(); g.restore(); } } }
    }
    if (old) {
      stains(g, w, h, r, 26, 'rgba(16,15,12,.5)'); for (let i = 0; i < 9; i++) { const x = r() * w, y = 120 + r() * 600; g.fillStyle = r() < .5 ? '#7d766a' : '#2e2a26'; g.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28, q = 14 + r() * 42; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 1.3); } g.fill(); }
      for (let i = 0; i < 12; i++) { const x = r() * w, q = g.createLinearGradient(0, 0, 0, 500); q.addColorStop(0, 'rgba(10,12,8,.6)'); q.addColorStop(1, 'rgba(10,12,8,0)'); g.fillStyle = q; g.fillRect(x, 0, 4 + r() * 18, 500); } cracks(g, w, h, r, 9);
    }
  }, seed),
  grain: () => canvasTex(256, 256, (g, w, h, r) => { g.fillStyle = '#c9c0b4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(30,18,10,${.05 + r() * .2})`; g.lineWidth = .5 + r() * 2; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 14 - 7, 85, x + r() * 14 - 7, 170, x, h); g.stroke(); } }),
  cloth: () => canvasTex(128, 128, (g, w, h, r) => { g.fillStyle = '#d8d2c6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 128; i += 2) { g.fillStyle = `rgba(0,0,0,${r() * .16})`; g.fillRect(i, 0, 1, h); g.fillStyle = `rgba(0,0,0,${r() * .16})`; g.fillRect(0, i, w, 1); } }),
  rug: (a, b, old) => canvasTex(256, 256, (g, w, h, r) => { g.fillStyle = old ? '#4a443c' : a; g.fillRect(0, 0, w, h); g.strokeStyle = old ? '#5f584c' : b; g.lineWidth = 9; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 2; g.strokeRect(28, 28, w - 56, h - 56); for (let k = 0; k < 4; k++) { const q = 22 + k * 24; g.lineWidth = k % 2 ? 2 : 4; g.beginPath(); g.moveTo(128, 128 - q); g.lineTo(128 + q, 128); g.lineTo(128, 128 + q); g.lineTo(128 - q, 128); g.closePath(); g.stroke(); } for (const [a, b] of [[58, 58], [198, 58], [58, 198], [198, 198]]) for (let k = 0; k < 8; k++) { g.save(); g.translate(a, b); g.rotate(k * .785); g.beginPath(); g.moveTo(0, -4); g.lineTo(4, -16); g.lineTo(-4, -16); g.closePath(); g.stroke(); g.restore(); } for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(i * 6.6, 0); g.lineTo(i * 6.6, 6); g.moveTo(i * 6.6, h - 6); g.lineTo(i * 6.6, h); g.stroke(); } if (old) stains(g, w, h, r, 22, 'rgba(14,12,9,.55)'); }),
  // Moonlight on the sea, through louvred shutters.
  window: () => canvasTex(256, 384, (g, w, h, r) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1b2f45'); q.addColorStop(.55, '#4a7186'); q.addColorStop(.56, '#17313f'); q.addColorStop(1, '#0e2029'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e6eee2'; g.beginPath(); g.arc(96, 96, 20, 0, 7); g.fill(); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(220,235,225,${.5 - i * .015})`; g.fillRect(96 - 6 - i * 1.2 + (r() - .5) * 14, 220 + i * 6, 12 + i * 2.4, 2); }
    g.fillStyle = '#12100e'; for (const x of [0, 122, 244]) g.fillRect(x, 0, 12, h); for (const y of [0, 186, 372]) g.fillRect(0, y, w, 12);
  }),
  // The view from the landing: the balcony rail, the mountains and the moon. It spans all three front windows.
  balcony: () => canvasTex(1024, 512, (g, w, h, r) => {
    const X = m => (m + 3) / 6 * w, Y = m => (3.4 - m) / 3.2 * h, q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0d1826'); q.addColorStop(.55, '#2c4a5e'); q.addColorStop(1, '#162836'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(X(.55), Y(2.75), 4, X(.55), Y(2.75), 150); glow.addColorStop(0, 'rgba(225,238,232,.55)'); glow.addColorStop(1, 'rgba(225,238,232,0)'); g.fillStyle = glow; g.fillRect(0, 0, w, h); g.fillStyle = '#e8efe6'; g.beginPath(); g.arc(X(.55), Y(2.75), 22, 0, 7); g.fill();
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(30,44,58,.35)'; g.beginPath(); g.ellipse(r() * w, Y(2.2 + r() * 1.1), 60 + r() * 120, 8 + r() * 12, 0, 0, 7); g.fill(); }
    for (const [base, rise, col] of [[1.45, .55, '#1a2a36'], [1.25, .4, '#101b23']]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); let y = base; for (let x = 0; x <= w; x += 16) { y = Math.max(base - .1, Math.min(base + rise, y + (r() - .48) * .12)); g.lineTo(x, Y(y)); } g.lineTo(w, h); g.fill(); }
    g.fillStyle = '#080e12'; g.fillRect(0, Y(.95), w, h); for (let x = 0; x < w; x += 7) { const t = .9 + r() * .25; g.beginPath(); g.moveTo(x - 6, Y(.92)); g.lineTo(x, Y(t)); g.lineTo(x + 6, Y(.92)); g.fill(); }
    g.strokeStyle = 'rgba(170,196,210,.16)'; g.lineWidth = 1; for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 22); g.stroke(); }
    g.fillStyle = '#04070a'; g.fillRect(0, Y(.22), w, h); g.fillRect(0, Y(1.02), w, 9); g.fillRect(0, Y(.32), w, 6); for (let m = -3; m <= 3; m += .19) g.fillRect(X(m) - 2, Y(1.02), 4, Y(.22) - Y(1.02));
  }),
  blob: () => canvasTex(64, 64, (g, w, h) => { const d = g.createImageData(w, h), f = v => { const q = Math.min(1, (1 - Math.abs(v * 2 / 63 - 1)) * 2.4); return q * q * (3 - 2 * q); }; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d.data[(j * w + i) * 4 + 3] = 255 * f(i) * f(j); g.putImageData(d, 0, 0); }),
  edge: () => { const t = canvasTex(4, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.35, 'rgba(0,0,0,.4)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }); t.wrapT = THREE.ClampToEdgeWrapping; return t; },
  halo: () => canvasTex(128, 128, (g, w, h) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,150,.75)'); q.addColorStop(.12, 'rgba(255,176,90,.36)'); q.addColorStop(.4, 'rgba(255,140,60,.1)'); q.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }),
  pool: () => canvasTex(128, 128, (g, w, h) => { const q = g.createRadialGradient(64, 64, 8, 64, 64, 62); q.addColorStop(0, '#6a8ea0'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; g.fillRect(61, 0, 6, h); g.fillRect(0, 62, w, 5); }),
  dawn: () => canvasTex(512, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#6d8fa8'); q.addColorStop(.45, '#f3c79b'); q.addColorStop(.56, '#ffe7be'); q.addColorStop(.565, '#7fa3a6'); q.addColorStop(1, '#3f666c'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3d2'; g.beginPath(); g.arc(256, 280, 26, Math.PI, 0); g.fill(); for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,236,200,${.6 - i * .018})`; g.fillRect(256 - 20 - i * 2 + Math.sin(i * 5) * 12, 294 + i * 7, 40 + i * 4, 2.5); } g.strokeStyle = '#1f2f2c'; g.lineWidth = 7; g.beginPath(); g.moveTo(88, 512); g.quadraticCurveTo(104, 330, 70, 170); g.stroke(); g.lineWidth = 5; for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; g.beginPath(); g.moveTo(70, 170); g.quadraticCurveTo(70 + Math.cos(a) * 50, 140 - Math.sin(a) * 30, 70 + Math.cos(a) * 88, 195 - Math.sin(a) * 40); g.stroke(); } })
};

/* ---------- building it ---------- */
function buildHouse(scene, world) {
  const grain = TEX.grain(), cloth = TEX.cloth(), cache = {}, G = '#5a544b';
  const dull = (c, k) => lin(c).lerp(lin(G), .62).multiplyScalar(k); // what a century of damp does to a colour
  const std = o => { const c = o.color ? o.color.clone() : null; return look(new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0, ...o, ...(c ? { color: c.clone().lerp(lin(G), .5).multiplyScalar(.7) } : {}) }), { color2: c }); };
  const made = (k, c, map, rough, boost, only) => cache[k + c + only] || (cache[k + c + only] = look(new THREE.MeshStandardMaterial({ map, color: dull(c, .62), roughness: rough }), { color2: lin(c).multiplyScalar(boost), only }));
  const wood = (c, only) => made('w', c, grain, .5, 1.35, only), fab = (c, only) => made('f', c, cloth, 1, 1.25, only), flat = (c, only) => made('p', c, null, .8, 1.1, only);
  const brass = look(new THREE.MeshStandardMaterial({ color: lin('#5d5236'), metalness: .5, roughness: .42 }), { color2: lin('#d3a44c') }), iron = std({ color: lin('#4a4a4e'), metalness: .4, roughness: .55 });
  const DARK = wood('#4e2a18'), MID = wood('#7a4726'), PALE = wood('#9a7048'), R = rng(77);
  const B = new Batcher(scene), refs = {}, at = (x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z);
  const both = (f, rough, o = {}) => look(new THREE.MeshStandardMaterial({ map: f(true), roughness: rough, ...o }), { map2: f(false), floor: true });
  const floors = { tile: both(TEX.tile, .38), oxide: both(TEX.oxide, .34), wood: both(TEX.wood, .45), stone: both(TEX.stone, .7) }, ceil = flat('#b9ae95');

  ROOMS.forEach((r, n) => {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, u = r.z0 > 19 ? UP : 0, zt = STAIR.top + u, zf = STAIR.foot + u, e = STAIR.x1 + .05;
    const slab = (mat, y, k, holed) => { for (const [a, b, c, f] of holed ? [[e, r.x1, r.z0, r.z1], [r.x0, e, r.z0, zt], [r.x0, e, zf, r.z1]] : [[r.x0, r.x1, r.z0, r.z1]]) B.add(r.id, mat, bx(b - a, .1, f - c, k), at((a + b) / 2, y, (c + f) / 2)); };
    slab(floors[r.floor], -.05, .5, r.id === 'landing'); slab(ceil, H + .05, 1, r.id === 'hall');
    for (let z = r.z0 + 1; z < r.z1; z += 1) { const c = r.id === 'hall' && z > STAIR.top - .1 && z < STAIR.foot + .1 ? 1.4 : 0; B.add(r.id, DARK, bx(w - c, .13, .12), at(cx + c / 2, H - .06, z)); }
    const wall = c => TEX.wall(r.wall, c, r.plain, 11 + n * 31), mat = look(new THREE.MeshStandardMaterial({ map: wall(true), roughness: .92 }), { map2: wall(false) }); if (r.id === 'hall') refs.hallWall = mat;
    const piece = (s, a, b, y0, y1) => {
      const X = s.axis === 'x', len = b - a, mid = (a + b) / 2, g = bx(X ? .1 : len, y1 - y0, X ? len : .1), uv = g.attributes.uv, ps = g.attributes.position;
      for (let i = 0; i < 24; i++) uv.setXY(i, ((X ? ps.getZ(i) : ps.getX(i)) + mid) / 2, (ps.getY(i) + (y0 + y1) / 2) / H);
      const o = s.at + s.dir * .05; return [g, X ? at(o, (y0 + y1) / 2, mid) : at(mid, (y0 + y1) / 2, o)];
    };
    for (const s of roomWalls(r)) {
      for (const [a, b] of s.runs) B.add(r.id, mat, ...piece(s, a, b, 0, H));
      s.gaps.forEach((c, i) => {
        const dr = s.doors[i], W = doorW(dr), Hd = doorH(dr); B.add(r.id, mat, ...piece(s, c - W / 2, c + W / 2, Hd, H)); if (dr.id === 'front') return; const o = s.at + s.dir * .07, X = s.axis === 'x';
        for (const m of [-1, 1]) B.add(r.id, DARK, X ? bx(.16, DOOR_H + .1, .1) : bx(.1, DOOR_H + .1, .16), X ? at(o, DOOR_H / 2 + .05, c + m * .68) : at(c + m * .68, DOOR_H / 2 + .05, o));
        B.add(r.id, DARK, X ? bx(.18, .14, DOOR_W + .34) : bx(DOOR_W + .34, .14, .18), X ? at(o, DOOR_H + .07, c) : at(c, DOOR_H + .07, o)); B.add(r.id, MID, X ? bx(.2, .05, DOOR_W + .5) : bx(DOOR_W + .5, .05, .2), X ? at(o, DOOR_H + .16, c) : at(c, DOOR_H + .16, o));
      });
      // After midnight the front door is simply not there.
      if (r.id === 'hall' && s.axis === 'z' && s.at === 18) { const fd = DOORS[0], [g, m] = piece(s, fd.x - doorW(fd) / 2 - .15, fd.x + doorW(fd) / 2 + .15, 0, doorH(fd) + .22); g.applyMatrix4(m); g.translate(0, 0, -.09); refs.patch = new THREE.Mesh(g, mat); refs.patch.receiveShadow = true; scene.add(refs.patch); }
    }
    // Fallen plaster and leaves, only in the ruin.
    for (let i = 0; i < 26; i++) { const k = R(), s = .02 + R() * .09, side = R(); const x = side < .5 ? r.x0 + .3 + R() * (w - .6) : (R() < .5 ? r.x0 + .3 + R() * .5 : r.x1 - .3 - R() * .5), z = side < .5 ? (R() < .5 ? r.z0 + .3 + R() * .6 : r.z1 - .3 - R() * .6) : r.z0 + .3 + R() * (d - .6); if (r.id === 'landing' && x < 11.5 && z > 29.5 && z < 34.5) continue; B.add(r.id, k < .7 ? flat('#8b8373', 'old') : flat('#4a3a24', 'old'), k < .7 ? bx(s * 1.6, s, s) : bx(s, .006, s * .7), at(x, k < .7 ? s / 2 : .006, z, R() * 6, k < .7 ? R() * .5 : 0)); }
    for (let i = 0; i < 2; i++) B.add(r.id, wood('#54473a', 'old'), bx(.09, 2.4 + R(), .11), at(i ? r.x1 - .55 : r.x0 + .55, 1.15, r.z1 - .5 - R() * .2, R() * 3, .28 + R() * .25));
    for (const [x, z, a] of [[r.x0, r.z0, 1], [r.x1, r.z0, -1], [r.x0, r.z1, 1], [r.x1, r.z1, -1]]) for (let k = 0; k < 5; k++) B.add(r.id, flat('#8f8b80', 'old'), cyl(.0035, .0035, .5 + k * .17, 3), at(x + a * (.14 + k * .06), H - .22 - k * .06, z + (z === r.z0 ? .2 : -.2), 0, z === r.z0 ? .7 : -.7, a * .8));
  });

  const glass = refs.glass = new THREE.MeshBasicMaterial({ map: TEX.window(), color: lin('#8ea6ab') }), pool = new THREE.MeshBasicMaterial({ map: TEX.pool(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .34 });
  for (const [side, c, up] of WINDOWS) {
    const { x, z, ry, px, pz } = winAt(side, c, up), id = roomAt(px, pz).id, loc = (g, m, lx, ly, lz, r2 = 0, r3 = 0) => B.add(id, m, g, new THREE.Matrix4().multiplyMatrices(at(x, 0, z, ry), at(lx, ly, lz, r2, r3)));
    loc(new THREE.PlaneGeometry(1.2, 1.9), glass, 0, 1.85, 0); loc(bx(1.5, .09, .16), MID, 0, .86, .03); loc(bx(1.5, .1, .1), MID, 0, 2.84, .02);
    for (const m of [-1, 1]) { const s = wood('#2f6157'); for (let i = 0; i < 14; i++) loc(bx(.5, .1, .02), s, m * .9, .98 + i * .135, .1, 0, .5); for (const q of [-.27, .27]) loc(bx(.05, 1.92, .05), s, m * .9 + q, 1.85, .09); }
    B.add(id, pool, new THREE.PlaneGeometry(1.7, 2.6), at(px, .02, pz, ry, -Math.PI / 2));
  }
  // The great window over the porch, with a thin window on each side: the same three you see from the drive.
  { const m0 = at(15, 0, 37.88, Math.PI), sky = refs.sky = new THREE.MeshBasicMaterial({ map: TEX.balcony(), color: lin('#8ea6ab') }), put = (g, m, x, y, z) => B.add('landing', m, g, new THREE.Matrix4().multiplyMatrices(m0, at(x, y, z)));
    const arch = (cx, y0, w, h, grow, mapped) => { const s = new THREE.Shape(), r = w / 2 + grow, b = y0 - grow, top = y0 + h - w / 2; s.moveTo(cx - r, b); s.lineTo(cx + r, b); s.lineTo(cx + r, top); s.absarc(cx, top, r, 0, Math.PI); s.lineTo(cx - r, b); const g = new THREE.ShapeGeometry(s, 16); if (mapped) { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + 3) / 6, (p.getY(i) - .2) / 3.2); } return g; };
    for (const [cx, y0, w, h] of [[0, .3, 2.2, 2.95], [-2.5, .75, .7, 2.3], [2.5, .75, .7, 2.3]]) {
      put(arch(cx, y0, w, h, .12, false), DARK, 0, 0, 0); put(arch(cx, y0, w, h, 0, true), sky, 0, 0, .012);
      put(bx(.05, h - .04, .04), DARK, cx, y0 + (h - .04) / 2, .03); for (const k of w > 1 ? [.34, .62] : [.5]) put(bx(w, .045, .04), DARK, cx, y0 + h * k, .03); put(bx(w + .36, .08, .2), MID, cx, y0 - .1, .09);
    }
    B.add('landing', pool, new THREE.PlaneGeometry(2.6, 3.2), at(15, .02, 36.3, Math.PI, -Math.PI / 2)); }
  // The doors to the closed wings: an old door, a frame, and planks nailed across.
  for (const [x, z, f] of BOARDED) {
    const m0 = at(x, 0, z, FACE[f]), id = roomAt(x + Math.sin(FACE[f]) * .5, z + Math.cos(FACE[f]) * .5).id, plank = wood('#6a5642'), put = (g, m, lx, ly, lz, rz = 0) => B.add(id, m, g, new THREE.Matrix4().multiplyMatrices(m0, at(lx, ly, lz, 0, 0, rz)));
    put(bx(DOOR_W, DOOR_H, .05), MID, 0, DOOR_H / 2, .03); for (const y of [.42, 1.16, 1.9]) for (const lx of [-.29, .29]) put(bx(.44, .56, .03), DARK, lx, y, .065);
    for (const m of [-1, 1]) put(bx(.16, DOOR_H + .1, .1), DARK, m * .73, DOOR_H / 2 + .05, .05); put(bx(DOOR_W + .34, .14, .12), DARK, 0, DOOR_H + .07, .06); put(bx(DOOR_W + .5, .05, .16), MID, 0, DOOR_H + .16, .08); put(new THREE.SphereGeometry(.045, 10, 8), brass, .5, 1, .1);
    for (const [y, a] of [[.42, .1], [1, -.16], [1.55, .07], [2.05, -.09]]) { put(bx(DOOR_W + .55, .19, .045), plank, 0, y, .13, a); for (const m of [-1, 1]) for (const d of [-.05, .05]) put(new THREE.SphereGeometry(.018, 6, 4), iron, m * .7 * Math.cos(a) - d * Math.sin(a), y + m * .7 * Math.sin(a) + d * Math.cos(a), .155); }
  }
  const rug = (x, z, w, d, a, b) => B.add(roomAt(x, z).id, look(new THREE.MeshStandardMaterial({ map: TEX.rug(a, b, true), roughness: 1 }), { map2: TEX.rug(a, b), floor: true }), new THREE.PlaneGeometry(w, d), at(x, .012, z, 0, -Math.PI / 2));
  rug(15, 13, 3.2, 6.6, '#7a1f26', '#d8ae58'); rug(15, 3.7, 5.6, 3.2, '#244a42', '#c9a050'); rug(3, 14.4, 3.6, 3, '#6b2430', '#d3b06a'); rug(4, 6.6, 3.2, 2.6, '#27395a', '#b99a5a'); rug(23.4, 31.6, 3, 4, '#5e1c34', '#cfa45a'); rug(4.4, 34, 3, 2.6, '#c08a8f', '#f0e0bd'); rug(15, 23, 4, 3, '#2d4429', '#b58f4c'); rug(15, 35.4, 5, 1.7, '#7a1f26', '#d8ae58'); rug(24.4, 14.5, 5.4, 1.3, '#6e1c22', '#cfa45a');

  // The staircase.
  { const st = STAIR, n = 18, run = (st.foot - st.top) / n, up = FLOOR_Y / n, mid = (st.x0 + st.x1) / 2, w = st.x1 - st.x0, add = (g, m, x, y, z, rx = 0) => B.add('hall', m, g, at(x, y, z, 0, rx)), slope = Math.atan2(FLOOR_Y, st.foot - st.top), len = Math.hypot(FLOOR_Y, st.foot - st.top);
    for (let i = 0; i < n; i++) { const h = (i + 1) * up, z = st.foot - (i + .5) * run; add(bx(w, h - .04, run), DARK, mid, (h - .04) / 2, z); add(bx(w + .06, .04, run + .04), MID, mid, h - .02, z + .02); add(bx(w * .6, .012, run + .03), fab('#7a1f26'), mid, h + .004, z + .02); add(cyl(.022, .016, .5, 7), PALE, st.x1, h + .25, z); add(cyl(.016, .022, .36, 7), PALE, st.x1, h + .68, z); }
    add(bx(.08, .07, len + .1), MID, st.x1, FLOOR_Y / 2 + .98, (st.foot + st.top) / 2, slope); add(cyl(.08, .1, 1.3, 12), MID, st.x1, .65, st.foot + .02); add(new THREE.SphereGeometry(.1, 14, 10), brass, st.x1, 1.38, st.foot + .02);
    for (const [bw, bd, x, z] of [[.08, 4.68, st.x1 + .05, 12], [1.35, .08, mid - .02, st.top - .02], [1.35, .08, mid - .02, st.foot + .02], [.08, 4.68, st.x0 - .01, 12]]) add(bx(bw, .4, bd), DARK, x, H + .15, z);
    const rail = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), k = Math.round(l / .24), X = x1 !== x0; B.add('landing', MID, X ? bx(l, .07, .09) : bx(.09, .07, l), at((x0 + x1) / 2, .95, (z0 + z1) / 2)); for (let i = 0; i <= k; i++) B.add('landing', PALE, cyl(.018, .022, .94, 7), at(x0 + (x1 - x0) * i / k, .47, z0 + (z1 - z0) * i / k)); };
    rail(st.x1 + .05, UP + st.top + .05, st.x1 + .05, UP + st.foot + .05); rail(st.x0, UP + st.foot + .05, st.x1 + .05, UP + st.foot + .05); }

  const make = furniture({ wood, fab, flat, std, brass, iron, DARK, MID, PALE, R }), flame = new THREE.MeshBasicMaterial({ color: 0xffb45a, toneMapped: false }), wax = flat('#e8dcc0', 'new'), gold = wood('#c99a3f');
  Object.assign(make, {
    column(p) { p(cyl(.15, .18, H - .5, 18), PALE, 0, H / 2, 0); for (const [y, a] of [[.1, .24], [.24, .21], [H - .28, .2], [H - .12, .26]]) p(cyl(a, a, .14, 18), MID, 0, y, 0); for (const y of [.5, H - .6]) p(new THREE.TorusGeometry(.175, .018, 6, 20), brass, 0, y, 0, 0, Math.PI / 2); },
    gong(p) { for (const m of [-1, 1]) { p(cyl(.03, .04, 1.35, 8), DARK, m * .5, .68, 0); p(bx(.08, .06, .46), DARK, m * .5, .03, 0); } p(bx(1.1, .06, .06), DARK, 0, 1.36, 0); p(cyl(.36, .36, .03, 28), brass, 0, .84, 0, 0, Math.PI / 2); p(new THREE.TorusGeometry(.36, .025, 6, 28), brass, 0, .84, 0); p(cyl(.09, .09, .05, 18), brass, 0, .84, .02, 0, Math.PI / 2); for (const m of [-1, 1]) p(cyl(.006, .006, .22, 4), DARK, m * .18, 1.26, 0); p(cyl(.012, .012, .5, 6), PALE, .36, .4, .16, 0, .2, .3); p(new THREE.SphereGeometry(.05, 10, 8), fab('#7a1f26'), .29, .64, .2); },
    banquet(p, { h }) {
      const w = 4, d = 1.15; p(bx(w, .06, d), MID, 0, h - .03, 0); p(bx(w + .04, .012, d + .04), fab('#efe7d2', 'new'), 0, h + .006, 0); for (const z of [-1, 1]) p(bx(w + .04, .3, .012), fab('#efe7d2', 'new'), 0, h - .15, z * (d / 2 + .02)); p(bx(w, .015, .34), fab('#7a1f26', 'new'), 0, h + .012, 0);
      for (const x of [-1, 0, 1]) p(cyl(.07, .05, h, 10), DARK, x * (w / 2 - .25), h / 2, 0);
      for (const z of [-1, 1]) for (let i = 0; i < 4; i++) { const x = -1.45 + i * .97, c = z * .84; p(bx(.44, .06, .42), fab('#7a1f26'), x, .46, c); p(bx(.44, .55, .05), DARK, x, .78, c + z * .2); p(bx(.3, .36, .06), fab('#7a1f26'), x, .8, c + z * .195); for (const a of [-1, 1]) for (const b of [-1, 1]) p(cyl(.02, .016, .46, 6), DARK, x + a * .18, .23, c + b * .17);
        p(cyl(.13, .1, .015, 20), flat('#e9e6da'), x, h + .03, z * .38); p(cyl(.032, .012, .07, 10), flat('#a9c4c0', 'new'), x + .18, h + .1, z * .27); p(cyl(.005, .005, .08, 5), flat('#a9c4c0', 'new'), x + .18, h + .05, z * .27); }
      for (const x of [-1.2, 1.2]) { p(cyl(.03, .08, .2, 10), brass, x, h + .11, 0); for (const m of [-1, 0, 1]) { p(cyl(.013, .013, .16, 6), wax, x + m * .1, h + .32, 0); p(new THREE.SphereGeometry(.013, 8, 6).scale(1, 2.2, 1), flame, x + m * .1, h + .43, 0); } p(bx(.24, .015, .015), brass, x, h + .22, 0); }
      p(cyl(.24, .16, .06, 22), brass, 0, h + .05, 0); for (let i = 0; i < 9; i++) p(new THREE.SphereGeometry(.05, 10, 8), flat(['#b0402c', '#cf9a3a', '#6f8a3a'][i % 3], 'new'), Math.cos(i * 2.1) * .11, h + .11 + (i % 3) * .03, Math.sin(i * 2.1) * .1); p(new THREE.SphereGeometry(.13, 14, 10).scale(1.5, .8, 1), flat('#9a5a2a', 'new'), .62, h + .1, 0); p(new THREE.SphereGeometry(.1, 12, 8).scale(1.7, .7, .8), flat('#c98d9a', 'new'), -.6, h + .08, 0);
    },
    hearth(p, { w, h, d }) { p(bx(w, .1, d + .08), PALE, 0, h - .05, .02); for (const m of [-1, 1]) p(bx(.36, h - .1, d), PALE, m * (w / 2 - .18), (h - .1) / 2, 0); p(bx(w, .3, d), PALE, 0, h - .25, 0); p(bx(w - .7, h - .4, .05), flat('#120d0a'), 0, (h - .4) / 2, -d / 2 + .05); for (let i = 0; i < 4; i++) p(cyl(.05, .05, .7, 8), DARK, 0, .08 + (i > 1 ? .09 : 0), -.06 + (i % 2) * .13, i * .3, 0, Math.PI / 2); for (let i = 0; i < 9; i++) p(new THREE.SphereGeometry(.035 + R() * .03, 8, 6).scale(.8, 2.4, .8), flame, (R() - .5) * .5, .26 + R() * .1, .02 + R() * .08); p(bx(.34, .44, .03), gold, .52, h + .24, -.1, 0, -.12); p(cyl(.06, .08, .2, 12), flat('#3a6d7a'), -.62, h + .1, 0); },
    altar(p, { w, h, d }) { p(bx(w, h - .06, d), PALE, 0, (h - .06) / 2, 0); p(bx(w + .1, .07, d + .1), MID, 0, h - .03, 0); p(bx(w * .9, .012, d + .12), fab('#efe7d2', 'new'), 0, h + .008, 0); p(bx(w * .6, .5, .02), fab('#7a1f26', 'new'), 0, h - .3, d / 2 + .02); for (let i = 0; i < 6; i++) { p(cyl(.022, .022, .2 + (i % 2) * .06, 8), wax, -.75 + i * .22, h + .12, -.12); p(new THREE.SphereGeometry(.013, 8, 6).scale(1, 2.2, 1), flame, -.75 + i * .22, h + .25 + (i % 2) * .03, -.12); } p(cyl(.024, .024, .28, 8), wax, .72, h + .14, -.12); p(cyl(.02, .02, .9, 8), brass, 0, h + .46, -.2); p(new THREE.TorusGeometry(.16, .018, 6, 24), brass, 0, h + .95, -.2); },
    pew(p, { w, h, d }) { p(bx(w, .05, .4), MID, 0, .45, 0); p(bx(w, .5, .05), MID, 0, .7, -d / 2 + .04, 0, -.08); for (const m of [-1, 1]) p(bx(.06, h, d), DARK, m * (w / 2 - .03), h / 2, 0); },
    poster(p, f) { make.bed(p, f); const { w, d } = f; for (const x of [-1, 1]) for (const z of [-1, 1]) p(cyl(.045, .05, 2.5, 10), DARK, x * (w / 2 - .02), 1.25, z * (d / 2 - .02)); p(bx(w + .1, .1, d + .1), MID, 0, 2.5, 0); p(bx(w, .03, d), fab(f.c), 0, 2.44, 0); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) p(cyl(.05, .07, 2, 7), fab(f.c), x * (w / 2 + .02), 1.46, -d / 2 + .12 + i * .1); p(bx(.03, .26, d), fab(f.c), w / 2 + .05, 2.36, 0); p(bx(w, .26, .03), fab(f.c), 0, 2.36, d / 2 + .05); },
    dolls(p, { w, d }) { p(bx(w, .4, d), DARK, 0, .2, 0); p(bx(w - .1, .62, .02), fab('#cfc3a8'), 0, .73, -d / 2 + .06); for (const m of [-1, 0, 1]) p(bx(.025, .62, d - .12), PALE, m * (w / 2 - .06), .73, 0); for (const y of [.42, .73, 1.04]) p(bx(w - .06, .025, d - .1), PALE, 0, y, 0); p(new THREE.CylinderGeometry(.001, (w + .12) * .57, .3, 4, 1).rotateY(Math.PI / 4).scale(1, 1, .5), flat('#7c2c22'), 0, 1.2, 0); for (const [x, y] of [[-.34, .44], [.3, .44], [-.28, .75], [.32, .75]]) { p(bx(.14, .08, .1), flat(['#7a1f26', '#2f6157', '#c98f35'][R() * 3 | 0]), x, y + .05, -.06); p(bx(.05, .14, .04), MID, x + .13, y + .07, .02); } }
  });
  // Soft darkness where things meet the floor and where walls meet it.
  const under = refs.under = new THREE.MeshBasicMaterial({ map: TEX.blob(), color: 0, transparent: true, opacity: .62, depthWrite: false }), edge = refs.edge = new THREE.MeshBasicMaterial({ map: TEX.edge(), color: 0, transparent: true, opacity: .55, depthWrite: false });
  for (const r of ROOMS) for (const s of roomWalls(r)) for (const [a, b] of s.runs) for (const top of r.id === 'hall' ? [0] : [0, 1]) { const X = s.axis === 'x', len = b - a, mid = (a + b) / 2, o = s.at + s.dir * .4, ry = X ? (s.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (s.dir > 0 ? 0 : Math.PI); if (r.id === 'landing' && X && s.at === 10) continue; B.add(r.id, edge, new THREE.PlaneGeometry(len, .6), new THREE.Matrix4().multiplyMatrices(at(X ? o : mid, top ? H - .004 : .019, X ? mid : o, ry), at(0, 0, 0, 0, top ? Math.PI / 2 : -Math.PI / 2, top ? Math.PI : 0))); }
  for (const f of FURNITURE) {
    const base = at(f.x, 0, f.z, FACE[f.f]), id = roomAt(f.x, f.z).id, p = (g, mat, x, y, z, ry = 0, rx = 0, rz = 0) => B.add(id, mat, g, new THREE.Matrix4().multiplyMatrices(base, at(x, y, z, ry, rx, rz)));
    if (f.t === 'horse') { const w = toWorld(f.x, f.z), g = refs.horse = new THREE.Group(), rock = refs.rock = new THREE.Group(), inner = new THREE.Group(); g.position.set(w.x, w.y, w.z); g.rotation.y = FACE[f.f]; rock.position.y = .82; inner.position.y = -.82; rock.add(inner); g.add(rock); make.horse((q, mat, x, y, z, ry = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(q, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.castShadow = o.receiveShadow = true; inner.add(o); }, f); scene.add(g); }
    else make[f.t](p, f); p(new THREE.PlaneGeometry(f.w * 1.25 + .3, f.d * 1.25 + .3), under, 0, .023, 0, 0, -Math.PI / 2);
    // Dust sheets, only in the ruin.
    if (['sofa', 'piano', 'vanity', 'poster', 'banquet'].includes(f.t)) { const w = f.t === 'banquet' ? 4.1 : f.w + .06, d = f.t === 'banquet' ? 1.25 : f.d + .06, h = f.t === 'poster' ? .82 : f.h + .03, s = fab('#8d887b', 'old'); p(bx(w, .03, d), s, 0, h, 0); for (const m of [-1, 1]) { p(bx(w, h * .8, .02), s, 0, h * .62, m * d / 2, 0, m * .03); p(bx(.02, h * .8, d), s, m * w / 2, h * .62, 0); } for (let i = 0; i < w * 5; i++) for (const m of [-1, 1]) p(cyl(.012, .03, h * .8, 5), s, -w / 2 + .1 + i * .2, h * .6, m * d / 2); }
  }
  for (const l of LAMPS) {
    const loc = l.f ? at(l.x, 0, l.z, FACE[l.f]) : at(l.x, 0, l.z), p = (g, m, x, y, z, ry = 0, rx = 0, rz = 0) => B.add(l.room, m, g, new THREE.Matrix4().multiplyMatrices(loc, at(x, y, z, ry, rx, rz)));
    if (l.f) { p(cyl(.07, .07, .03, 14), brass, 0, 1.8, .1, 0, Math.PI / 2); p(cyl(.012, .012, .2, 6), brass, 0, 1.76, .2, 0, Math.PI / 2); p(cyl(.05, .02, .06, 12), brass, 0, 1.8, .3); p(cyl(.034, .045, .2, 12), flat('#d9e2d6', 'old'), 0, 1.93, .3); p(new THREE.SphereGeometry(.022, 10, 8).scale(1, 2.4, 1), flame, 0, 1.9, .3); p(new THREE.TorusGeometry(.045, .006, 5, 16), brass, 0, 2.03, .3, 0, Math.PI / 2); }
    else { const y = 2.5; p(cyl(.014, .014, H - y, 6), iron, 0, (H + y) / 2, 0); p(new THREE.SphereGeometry(.09, 14, 10), brass, 0, y, 0); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.sin(a), s = Math.cos(a); p(cyl(.01, .01, .5, 5), brass, c * .25, y - .02, s * .25, a, Math.PI / 2 - .1); p(cyl(.03, .016, .04, 10), brass, c * .5, y - .02, s * .5); p(cyl(.013, .013, .12, 6), wax, c * .5, y + .06, s * .5); p(new THREE.SphereGeometry(.016, 8, 6).scale(1, 2.4, 1), flame, c * .5, y + .155, s * .5); } }
  }

  const prop = (x, z, g, m, y, ry = 0, rx = 0, rz = 0) => B.add(roomAt(x, z).id, m, g, at(x, y, z, ry, rx, rz));
  // The bell board in the kitchen, the weighing scales, and flowers for the guests.
  prop(27.86, 5.2 - .0, bx(.05, .62, 1.3), DARK, 1.72); for (let i = 0; i < 5; i++) { prop(27.76, 4.72 + i * .24, cyl(.02, .055, .08, 12), brass, 1.76); prop(27.8, 4.72 + i * .24, new THREE.TorusGeometry(.04, .006, 5, 12), brass, 1.86, Math.PI / 2); prop(27.825, 4.72 + i * .24, bx(.01, .07, .18), flat('#d8ccab'), 1.55); }
  prop(8.9, 3.45, cyl(.02, .06, .4, 8), brass, 1); prop(8.9, 3.45, bx(.5, .015, .02), brass, 1.2, 0, 0, .12); for (const m of [-1, 1]) prop(8.9 + m * .24, 3.45, cyl(.09, .06, .02, 16), brass, 1.05 + m * .03);
  for (const [x, z, y] of [[12.6, 8.35, .82], [19.65, 31.1, .8], [11.2, 37.6, .8], [12.4, .38, .92]]) { prop(x, z, cyl(.08, .05, .22, 14), flat('#3a6d7a'), y + .11); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .03 + i * .008; prop(x + Math.cos(a) * r, z + Math.sin(a) * r, new THREE.SphereGeometry(.035, 8, 6), flat(['#d98a2b', '#c94f3a', '#efe2c4'][i % 3], 'new'), y + .3 + (i % 4) * .035); } }
  for (const [x0, x1, z] of [[11.6, 19.6, 17.86], [11.6, 19.6, 28.14]]) for (let i = 0; i <= 40; i++) { const k = i / 40, x = x0 + (x1 - x0) * k; if (z < 18 && Math.abs(x - 15) < 1.9) continue; prop(x, z, new THREE.SphereGeometry(.045, 7, 5), flat(i % 2 ? '#d98a2b' : '#e2b03c', 'new'), 2.86 - Math.abs(Math.sin(k * Math.PI * 4)) * .22); }
  B.flush(); refs.meshes = B.meshes; refs.flames = B.meshes.filter(o => o.mesh.material === flame); for (const o of refs.flames) { o.mesh.castShadow = false; o.mesh.visible = false; o.flame = true; }
  for (const o of B.meshes) { if (o.mesh.material === under || o.mesh.material === edge) o.mesh.castShadow = o.mesh.receiveShadow = false; const d = o.mesh.material.defines; if (d && (d.ONLY_NEW || d.ONLY_OLD)) o.mesh.castShadow = false; }

  const clock = new THREE.Group(); clock.position.set(18.6, 2.06, 8.38 + .245); scene.add(clock);
  clock.add(new THREE.Mesh(new THREE.CircleGeometry(.25, 32), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, g => { g.fillStyle = '#e0d5b4'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1c1712'; g.font = 'bold 30px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i * Math.PI / 6; g.save(); g.translate(128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); g.rotate(a); g.fillText(n, 0, 0); g.restore(); }); }), roughness: .6 })));
  const hand = (l, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l).translate(0, l * .42, 0), new THREE.MeshBasicMaterial({ color: 0x120a06 })); m.position.z = .01; clock.add(m); return m; }; refs.hour = hand(.13, .024); refs.minute = hand(.19, .015);

  for (const d of world.doors) {
    const g = new THREE.Group(), front = d.id === 'front', out = front || d.id === 'garden', dm = front ? wood('#6e1f2c') : out ? wood('#2f6157') : MID, W = doorW(d), Hd = doorH(d), lw = front ? W / 2 : W, sy = Hd / DOOR_H;
    // One leaf, hinged at its own x = 0. The main door has two, the second one mirrored.
    const wing = () => { const leaf = new THREE.Group(), put = (q, m, x, y, z) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; leaf.add(o); };
      put(bx(lw - .04, Hd - .02, .06), dm, lw / 2, Hd / 2, 0); for (const y of [.42, 1.16, 1.9]) for (const x of [.36, .94]) put(bx(.44 * lw / DOOR_W, .56 * sy, .09), DARK, x * lw / DOOR_W, y * sy, 0); for (let i = 0; i < 6; i++) put(new THREE.SphereGeometry(.018, 8, 6).scale(1, 1, 3), brass, lw / 2, (.3 + i * .34) * sy, 0);
      if (front) for (let i = 0; i < 5; i++) for (const x of [.1, lw - .1]) put(new THREE.SphereGeometry(.022, 8, 6), brass, x, .25 + i * (Hd - .5) / 4, .04);
      put(new THREE.TorusGeometry(.05, .01, 6, 16), brass, lw - .14, 1, .06); put(new THREE.TorusGeometry(.05, .01, 6, 16), brass, lw - .14, 1, -.06); if (d.lock && !front) put(bx(.12, .2, .1), brass, lw - .13, 1.2, 0);
      fuse(leaf); leaf.children.forEach(o => { o.castShadow = o.receiveShadow = true; }); return leaf; };
    const w = toWorld(d.x, d.z); g.position.set(w.x, w.y, w.z); if (d.axis === 'x') g.rotation.y = Math.PI / 2; const leaf = wing(); leaf.position.x = -W / 2; g.add(leaf); d.leaf = leaf;
    if (front) { const two = wing(), m = new THREE.Group(); m.scale.x = -1; m.position.x = W / 2; m.add(two); g.add(m); d.leaf2 = two; }
    scene.add(g);
  }
  // A tall gold and red doorway round the main door, so it looks like the way out.
  { const d = DOORS[0], W = doorW(d), Hd = doorH(d), g = refs.portal = new THREE.Group(), gilt = look(new THREE.MeshStandardMaterial({ color: lin('#6a5226'), metalness: .55, roughness: .35 }), { color2: lin('#e0ab3e') }), red = wood('#6e1f2c'), put = (q, m, x, y, z) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    for (const m of [-1, 1]) { const x = m * (W / 2 + .19); put(bx(.3, Hd + .1, .16), red, x, (Hd + .1) / 2, -.08); put(bx(.38, .14, .22), gilt, x, .07, -.1); put(bx(.38, .12, .22), gilt, x, Hd + .08, -.1); for (const y of [.6, 1.3, 2]) put(bx(.18, .06, .04), gilt, x, y * Hd / 2.3, -.17); }
    put(bx(W + .9, .2, .24), red, 0, Hd + .24, -.12); put(bx(W + 1, .05, .28), gilt, 0, Hd + .36, -.13); put(bx(W + .9, .04, .26), gilt, 0, Hd + .13, -.13);
    const fan = put(new THREE.CircleGeometry(.42, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: lin('#d99a3e'), toneMapped: false }), 0, Hd + .39, -.115); fan.rotation.y = Math.PI; fan.castShadow = false;
    put(new THREE.TorusGeometry(.44, .035, 8, 24, Math.PI), gilt, 0, Hd + .39, -.13); for (let i = 1; i < 6; i++) { const a = i * Math.PI / 6, o = put(bx(.02, .42, .02), gilt, Math.cos(a) * .21, Hd + .39 + Math.sin(a) * .21, -.125); o.rotation.z = a - Math.PI / 2; }
    const w = toWorld(d.x, d.z); g.position.set(w.x, w.y, w.z); scene.add(g); }
  const dawn = refs.dawn = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), new THREE.MeshBasicMaterial({ map: TEX.dawn(), color: 0x10181c, fog: false })); dawn.position.set(18, 1.2, 25); dawn.rotation.y = Math.PI; scene.add(dawn);
  return refs;
}
