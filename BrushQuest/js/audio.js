// Chiptune-style WebAudio jingles. No assets — everything synthesized.
const Sound = (() => {
  let ctx = null;

  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Play one square-ish note. t = seconds from now.
  function note(freq, t, dur, vol = 0.12, type = 'square') {
    const a = ac();
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const start = a.currentTime + t;
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain).connect(a.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  function seq(notes, step = 0.09, type = 'square', vol = 0.12) {
    notes.forEach((f, i) => { if (f) note(f, i * step, step * 1.4, vol, type); });
  }

  const N = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494,
              C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, B5: 988, C6: 1047, E6: 1319, G6: 1568 };

  return {
    unlock() { try { ac(); } catch (e) {} },
    click()      { note(N.C5, 0, 0.06, 0.07); },
    coin()       { note(N.B5, 0, 0.05, 0.1); note(N.E6, 0.05, 0.12, 0.1); },
    buy()        { seq([N.C5, N.E5, N.G5, N.C6], 0.07); },
    denied()     { note(196, 0, 0.15, 0.12, 'sawtooth'); note(147, 0.13, 0.25, 0.12, 'sawtooth'); },
    zoneChange() { seq([N.G4, N.C5, N.E5], 0.08); },
    comboUp()    { seq([N.C5, N.D5, N.E5, N.G5], 0.05, 'triangle', 0.14); },
    comboMax()   { seq([N.C5, N.E5, N.G5, N.C6, N.E6], 0.06, 'square', 0.13); },
    pauseWarn()  { note(N.A4, 0, 0.2, 0.1, 'triangle'); note(N.F4, 0.2, 0.3, 0.1, 'triangle'); },
    resume()     { seq([N.E5, N.G5], 0.07); },
    countdown()  { note(N.A4, 0, 0.12, 0.12); },
    go()         { note(N.A5, 0, 0.3, 0.14); },
    tongue()     { seq([N.E5, N.G5, N.E5, N.G5, N.B5], 0.07, 'triangle'); },
    fanfare() {
      seq([N.C5, N.E5, N.G5, N.C6, 0, N.G5, N.C6], 0.11, 'square', 0.13);
      seq([N.C4, N.G4, N.C5, N.E5, 0, N.E5, N.G5], 0.11, 'triangle', 0.1);
      note(N.E6, 0.85, 0.5, 0.12);
    },
    challenge()  { seq([N.G5, N.C6, N.E6], 0.09, 'triangle', 0.13); },
    streak()     { seq([N.E5, N.E5, N.G5, N.B5, N.C6], 0.09, 'square', 0.13); },
    equip()      { seq([N.E5, N.A5], 0.06, 'triangle'); },
    place()      { note(N.G4, 0, 0.08, 0.11, 'triangle'); note(N.C5, 0.06, 0.1, 0.11, 'triangle'); },
    pickup()     { note(N.C5, 0, 0.06, 0.09, 'triangle'); },
  };
})();
