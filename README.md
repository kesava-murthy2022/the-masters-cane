# The Master's Cane

A first-person horror investigation for one player, or two to four friends with voice chat. It runs in a web browser.

- **Play locally:** run `python3 -m http.server 8317` in this folder and open `http://localhost:8317`.
- **Host it:** any static web host works. It must use HTTPS, or browsers will not allow the microphone.
- **Friends who cannot connect:** some mobile and office networks block direct connections. Add a TURN relay to `RELAYS` in `js/config.js`. Whatever you put there is public.
- **Recordings:** list them in `RECORDINGS` in `js/config.js` and credit them in `CREDITS.md`. Without them, every sound is generated.
- **Characters:** `tools/figures.js` turns the front-view character pictures into `js/figures.js` and `art/`. `js/cast.js` gives them joints. The Master is built by hand in `js/harcastle.js`. The figure in the sudden scares is built in `js/salted.js`.

The files in `tests/` drive the game by script. The game does not use them.
