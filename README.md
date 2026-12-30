# Monte Mansion

A first-person horror investigation for one player, or two to four friends with voice chat. It runs in a web browser.

**The story:** in 1874, Monte Mansion burned down in one night and six people died. You go in to find out if the stories are true.

**The night:** set 5 cameras and 3 readers, then try to go home by the main door. The door vanishes, a golden keyhole is left, and Mr. Monte, the Master, starts to walk with his cane. Take photos of 5 of the 6 ghosts. A camera photographs any ghost in its room, a reader tells you which room has a ghost, and you carry a camera for the rest. The ghosts change rooms every game. The whole team shares five lives.

**The way out:**

1. Find what Martha, the housekeeper, has lost and give it back. She gives you the pantry key.
2. Make a noise far away from Walter, the cook, so that Mr. Monte leaves. Walter tells you where the black magic book is.
3. Take the book from the pantry to Dr. Imrie. He gives you the golden key.
4. With the key and 5 photos, open the golden keyhole and leave. Or hit the gong first and break the cane, for the best ending.

- **Play locally:** run `python3 -m http.server 8317` in this folder and open `http://localhost:8317`.
- **Host it:** any static web host works. It must use HTTPS, or browsers will not allow the microphone.
- **Version:** run `tools/version.sh` with the new number, such as `tools/version.sh 3.7`, before each update of the website. The start page shows the number, and old copies update themselves.
- **Friends who cannot connect:** some mobile and office networks block direct connections. Add a TURN relay to `RELAY` in `js/config.js`. Whatever you put there is public.
- **Visitor counter:** put your GoatCounter code in `COUNTER` in `js/config.js`. Empty means no counting.
- **Recordings:** list them in `RECORDINGS` in `js/config.js` and credit them in `CREDITS.md`. Without them, every sound is generated.
- **Characters:** `tools/figures.js` turns the front-view character pictures into `js/figures.js` and `art/`. `js/cast.js` gives them joints. `tools/martha.py` and `tools/imrie.py` paint the pictures of Martha and Dr. Imrie. The Master, Mr. Monte, is built by hand in `js/harcastle.js`, which keeps his old name. The opening film is in `js/arrive.js`. The figure in the sudden scares is built in `js/salted.js`.

The files in `tests/` drive the game by script. The game does not use them.
