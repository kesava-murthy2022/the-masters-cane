# The Master's Cane

A first-person horror investigation for one player, or two to four friends with voice chat. It runs in a web browser.

**The night:** set 5 cameras and 3 readers. Take one photo of each of the six ghosts. A camera photographs any ghost in its room, a reader tells you which room has a ghost, and you carry a camera for the rest. The ghosts change rooms every game. The main door then vanishes and leaves a golden keyhole. Give one servant back what was taken, get the golden key, and leave. Free all three to break the cane. The whole team shares five lives.

- **Play locally:** run `python3 -m http.server 8317` in this folder and open `http://localhost:8317`.
- **Host it:** any static web host works. It must use HTTPS, or browsers will not allow the microphone.
- **Version:** run `tools/version.sh 2.2` before each update of the website. The start page shows the number, and old copies update themselves.
- **Friends who cannot connect:** some mobile and office networks block direct connections. Add a TURN relay to `RELAYS` in `js/config.js`. Whatever you put there is public.
- **Recordings:** list them in `RECORDINGS` in `js/config.js` and credit them in `CREDITS.md`. Without them, every sound is generated.
- **Characters:** `tools/figures.js` turns the front-view character pictures into `js/figures.js` and `art/`. `js/cast.js` gives them joints. The Master is built by hand in `js/harcastle.js`. The figure in the sudden scares is built in `js/salted.js`.

The files in `tests/` drive the game by script. The game does not use them.
