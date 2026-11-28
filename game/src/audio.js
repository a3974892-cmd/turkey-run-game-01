// All sound is synthesized with the Web Audio API at run time: no audio
// files, no network, nothing to load. Each effect is a couple of oscillators
// with an envelope, kept quiet enough to be charming rather than annoying.
export function createAudio() {
  let context = null;
  let enabled = true;

  function ensure() {
    if (context) return context;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      return null;
    }
    return context;
  }

  function tone({ freq, freqEnd, duration, type, volume, when = 0 }) {
    if (!enabled) return;
    const ctx = ensure();
    if (!ctx || ctx.state === 'suspended') return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (freqEnd !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  return {
    unlock() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    jump() {
      tone({ freq: 320, freqEnd: 640, duration: 0.14, type: 'sine', volume: 0.12 });
    },
    slide() {
      tone({ freq: 300, freqEnd: 140, duration: 0.12, type: 'triangle', volume: 0.07 });
    },
    gobble() {
      // Two low honks: the turkey's own voice.
      tone({ freq: 220, freqEnd: 150, duration: 0.09, type: 'square', volume: 0.06 });
      tone({ freq: 200, freqEnd: 130, duration: 0.1, type: 'square', volume: 0.06, when: 0.11 });
    },
    pickup() {
      tone({ freq: 880, duration: 0.07, type: 'sine', volume: 0.09 });
      tone({ freq: 1318, duration: 0.1, type: 'sine', volume: 0.08, when: 0.06 });
    },
    pie() {
      [523, 659, 784].forEach((f, i) => tone({ freq: f, duration: 0.12, type: 'sine', volume: 0.09, when: i * 0.07 }));
    },
    hit() {
      tone({ freq: 180, freqEnd: 60, duration: 0.25, type: 'sawtooth', volume: 0.16 });
      tone({ freq: 90, freqEnd: 45, duration: 0.3, type: 'triangle', volume: 0.14, when: 0.02 });
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, duration: 0.18, type: 'triangle', volume: 0.11, when: i * 0.12 }));
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) => tone({ freq: f, duration: 0.22, type: 'sawtooth', volume: 0.08, when: i * 0.14 }));
    },
  };
}
