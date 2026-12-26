// The relay: a middle server that passes the game and the voice between players whose networks block each other.
// Copy these three from your relay account. Everyone who opens the page can read this file, so use a free plan that stops at its limit.
const RELAY = {
  address: '',
  username: '',
  password: ''
};
const RELAYS = RELAY.address && RELAY.username && RELAY.password ? ['udp', 'tcp'].map(way => ({ urls: `turn:${RELAY.address.trim().replace(/^turns?:/, '').replace(/\?.*$/, '')}?transport=${way}`, username: RELAY.username.trim(), credential: RELAY.password.trim() })) : [];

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
