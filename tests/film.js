// Steps through the opening by hand: filmStart(), then filmTo(seconds) draws that moment. Not part of the game.
window.filmStart = () => { window.requestAnimationFrame = () => 0; document.getElementById('watch').click(); window._f = 0; return GAME.state; };
window.filmTo = s => { while (_f < s) { GAME.update(1 / 30); GAME.draw(1 / 30); _f += 1 / 30; } return GAME.state + ' ' + document.getElementById('film-text').textContent + ' black ' + document.getElementById('black').style.opacity; };
