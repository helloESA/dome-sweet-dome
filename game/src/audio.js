// Dome Sweet Dome — synthesized sound: soft chimes, bloom arpeggio, dust thud.
// No audio files; everything is WebAudio so the game stays offline and light.

let ctx = null, muted = false;

function ensure() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', gain = 0.16) {
  const c = ensure(), o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

export function sfx(name) {
  if (muted) return;
  try {
    const t = ensure().currentTime;
    if (name === 'find')      { tone(880, t, 0.22); tone(1318, t + 0.07, 0.3); }
    else if (name === 'bloom') { [659, 784, 988, 1318].forEach((f, i) => tone(f, t + i * 0.09, 0.42, 'triangle', 0.18)); }
    else if (name === 'miss')  { tone(160, t, 0.25, 'triangle', 0.2); tone(110, t + 0.05, 0.3, 'sine', 0.16); }
    else if (name === 'hint')  { tone(1175, t, 0.35, 'sine', 0.12); tone(1568, t + 0.1, 0.4, 'sine', 0.1); }
    else if (name === 'win')   { [523, 659, 784, 1047, 1318].forEach((f, i) => tone(f, t + i * 0.12, 0.55, 'triangle', 0.18)); }
    else if (name === 'lose')  { [392, 330, 262].forEach((f, i) => tone(f, t + i * 0.18, 0.5, 'triangle', 0.16)); }
    else if (name === 'click') { tone(660, t, 0.08, 'triangle', 0.08); }
  } catch { /* audio is decoration; never break the game for it */ }
}
