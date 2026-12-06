// Senja Antariksa — synthesized sound. One job: small WebAudio blips for scan,
// harvest, collision and success, with no audio files and a mute toggle.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return null;
        context = new AudioContext();
      } catch {
        return null;
      }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(freq, duration, type, gainValue, when = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + when;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.05);
    } catch {
      // Sound is garnish: a failed blip never stops the game.
    }
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    thrust() { tone(72, 0.09, 'sawtooth', 0.02); },
    scan() { tone(660, 0.16, 'sine', 0.07); tone(990, 0.2, 'sine', 0.05, 0.09); },
    harvest() { tone(520, 0.12, 'triangle', 0.08); tone(780, 0.16, 'triangle', 0.07, 0.08); },
    hit() { tone(110, 0.25, 'square', 0.09); tone(70, 0.3, 'sawtooth', 0.07, 0.05); },
    complete() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'sine', 0.07, i * 0.13)); },
    fail() { tone(220, 0.4, 'sine', 0.07); tone(147, 0.6, 'sine', 0.06, 0.25); },
  };
}
