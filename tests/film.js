// Steps through the opening by hand: filmStart(), then filmTo(seconds) draws that moment. Not part of the game.
window.filmStart = (id = 'watch') => { window.requestAnimationFrame = () => 0; document.getElementById(id).click(); window._f = 0; return GAME.state; };
window.filmTo = s => { while (_f < s) { GAME.update(1 / 30); GAME.draw(1 / 30); _f += 1 / 30; } return GAME.state + ' ' + document.getElementById('film-text').textContent + ' black ' + document.getElementById('black').style.opacity; };
// The same for the arrival in the mountains: arriveStart(), then arriveTo(seconds).
window.arriveStart = (people = [0]) => { window.requestAnimationFrame = () => 0; window._after = null; GAME.arrive(s => { window._after = s; }, people); window._a = 0; return !!GAME.arrival; };
window.arriveTo = s => { const m = GAME.arrival; if (!m) return 'over'; while (_a < s) { if (!m.roll(1 / 30)) return 'end at ' + _a.toFixed(1); _a += 1 / 30; } document.getElementById('black').style.opacity = m.black; m.draw(GAME.renderer, innerWidth / innerHeight); return m.at.map(v => +v.toFixed(2)) + ' ' + document.getElementById('film-text').textContent; };
