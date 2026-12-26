// Keeps every player on the newest game. Browsers keep old files for a while, so we ask the website which version is
// newest and, if this copy is older, load the new one. The number is in index.html; change it with tools/version.sh.
const Update = {
  now: (document.querySelector('meta[name=version]') || { content: '' }).content, newest: '', asked: -1e9,
  older(a, b) { const x = String(a).split('.'), y = String(b).split('.'); for (let i = 0; i < 3; i++) { const d = (+x[i] || 0) - (+y[i] || 0); if (d) return d < 0; } return false; },
  async ask() {
    if (performance.now() - this.asked < 15000) return this.newest; const stop = new AbortController(), late = setTimeout(() => stop.abort(), 4000);
    try { const r = await fetch(`${location.pathname}?fresh=${Date.now()}`, { cache: 'no-store', signal: stop.signal }), m = r.ok && (await r.text()).match(/<meta name="version" content="([\d.]+)"/); if (m) { this.newest = m[1]; this.asked = performance.now(); } } catch (e) { /* offline: play with what we have */ } finally { clearTimeout(late); }
    return this.newest;
  },
  keep(k, v) { try { if (v === undefined) { const s = sessionStorage.getItem(k); sessionStorage.removeItem(k); return s; } sessionStorage.setItem(k, v); } catch (e) { /* fine without */ } return null; },
  tries(v) { try { const [w, n] = (sessionStorage.getItem('cane-tried') || '').split(' '); return w === v ? +n : 0; } catch (e) { return 9; } },
  // Loads the new game if there is one. Returns true when the page is about to reload. `then` is what the player was doing.
  async check(then = '', free = () => true) {
    const v = await this.ask(), n = this.tries(v); if (!v || !this.older(this.now, v) || n > 1 || !free()) return false;
    this.keep('cane-tried', `${v} ${n + 1}`); if (then) this.keep('cane-then', then); try { await fetch(location.href.split('#')[0], { cache: 'reload' }); } catch (e) { /* reload anyway */ } location.reload(); return true;
  }
};
window.GAME_UPDATE = Update;
