// Emberfall Vale — tiny synthesized sounds, no audio files.
// One job: short WebAudio blips for pickup, build, hit and wolf howl.
export function createSoundBank() {
  let ctx = null;
  const ensure = () => {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const blip = (freq, dur, type, vol) => {
    const audio = ensure();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  };
  return {
    pickup: () => blip(660, 0.12, 'sine', 0.12),
    build: () => {
      blip(220, 0.15, 'triangle', 0.15);
      setTimeout(() => blip(330, 0.15, 'triangle', 0.15), 90);
    },
    hit: () => blip(140, 0.18, 'sawtooth', 0.14),
    hurt: () => blip(90, 0.25, 'sawtooth', 0.18),
    howl: () => {
      blip(520, 0.5, 'sine', 0.07);
      setTimeout(() => blip(440, 0.6, 'sine', 0.07), 200);
    },
    eat: () => blip(880, 0.1, 'sine', 0.1),
  };
}
