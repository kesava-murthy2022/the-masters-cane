// Optional relay servers, so co-op and voice also connect on strict mobile and office networks.
// Everyone who opens the page can read this file. Use a free plan that stops at its limit, never one that charges.
// Example: { urls: 'turn:relay.example.com:3478', username: 'name', credential: 'key' }
const RELAYS = [];

// Recordings to use in place of the generated sounds, as { name: ['sounds/file.m4a', ...] }.
// Names: scream, whisper, breath, growl, creak, door, shut, step, heart, knock, slam, and two that play in the background:
// wind (gusts, now and then) and chase (loops while he hunts). Anything missing stays generated.
const RECORDINGS = {
  scream: ['sounds/scream-1.m4a'],
  breath: ['sounds/breath-1.m4a'],
  creak: ['sounds/creak-1.m4a'],
  growl: ['sounds/growl-1.m4a', 'sounds/growl-2.m4a', 'sounds/growl-3.m4a', 'sounds/growl-4.m4a', 'sounds/growl-5.m4a'],
  door: ['sounds/door-1.m4a', 'sounds/door-2.m4a', 'sounds/door-3.m4a', 'sounds/door-4.m4a', 'sounds/door-5.m4a'],
  shut: ['sounds/shut-1.m4a', 'sounds/shut-2.m4a', 'sounds/shut-3.m4a', 'sounds/shut-4.m4a'],
  slam: ['sounds/slam-1.m4a', 'sounds/slam-2.m4a', 'sounds/slam-3.m4a'],
  step: ['sounds/step-1.m4a', 'sounds/step-2.m4a', 'sounds/step-3.m4a', 'sounds/step-4.m4a'],
  heart: ['sounds/heart-1.m4a'],
  wind: ['sounds/wind-1.m4a', 'sounds/wind-2.m4a', 'sounds/wind-3.m4a'],
  chase: ['sounds/chase-1.m4a', 'sounds/chase-2.m4a']
};
