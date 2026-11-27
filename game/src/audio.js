// Gobble Run — every sound is synthesised live with WebAudio: no audio
// files, no network, just oscillators and filtered noise shaped into a
// gobble, a hop, a coin ding, a thud and a little escape fanfare.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        context = new AudioContextClass();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, lowFreq, delay) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFreq || 900;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t0);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    jump() { tone(280, 0.16, 'triangle', 0.16, 620); },
    land() { noise(0.07, 0.08, 500); },
    pickup() { tone(880, 0.09, 'sine', 0.16); tone(1318, 0.14, 'sine', 0.14, null, 0.07); },
    feather() { tone(660, 0.1, 'sine', 0.16); tone(990, 0.1, 'sine', 0.16, null, 0.09); tone(1320, 0.18, 'sine', 0.16, null, 0.18); },
    hit() { noise(0.22, 0.3, 420); tone(140, 0.25, 'sawtooth', 0.2, 60); },
    gobble() {
      // A turkey gobble is a fast warble: five short descending blips.
      for (let i = 0; i < 5; i += 1) tone(420 - i * 55, 0.09, 'square', 0.07, 300 - i * 40, i * 0.08);
    },
    stage() { tone(523, 0.12, 'triangle', 0.15); tone(784, 0.2, 'triangle', 0.15, null, 0.1); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, null, i * 0.13));
      tone(1319, 0.5, 'triangle', 0.16, null, 0.55);
    },
    lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.25, 'sawtooth', 0.1, null, i * 0.16)); },
  };
}
