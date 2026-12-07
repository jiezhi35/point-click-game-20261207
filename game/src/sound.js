// The Last Lighthouse — tiny synthesized sounds (Web Audio, no audio files):
// a two-note pickup chime, a low unlock thunk and a warm chord when the lamp
// catches. Silent when audio is unavailable; never blocks play.

export function createSound() {
  let ctx = null;
  function audio() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, at, dur, type = 'sine', gain = 0.08) {
    const ac = audio();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0, ac.currentTime + at);
      g.gain.linearRampToValueAtTime(gain, ac.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
      osc.connect(g).connect(ac.destination);
      osc.start(ac.currentTime + at);
      osc.stop(ac.currentTime + at + dur + 0.05);
    } catch {
      // Sound is garnish: a failure here must never break the game.
    }
  }
  return {
    pickup() { tone(660, 0, 0.18); tone(880, 0.09, 0.24); },
    unlock() { tone(196, 0, 0.2, 'triangle', 0.12); tone(294, 0.1, 0.3, 'triangle', 0.1); },
    light() { tone(523, 0, 0.5); tone(659, 0.08, 0.5); tone(784, 0.16, 0.7); },
    error() { tone(140, 0, 0.18, 'sawtooth', 0.05); },
  };
}
