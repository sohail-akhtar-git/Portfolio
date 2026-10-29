/* Synthesised sound design (Web Audio, no files).
   Silent until enabled; every cue is a no-op while muted. */
export function createAudio() {
  let ctx = null;
  let master = null;
  let drone = null;
  let noise = null;
  let enabled = false;
  const last = {};

  const ensure = () => {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  };

  const startDrone = () => {
    if (drone) return;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 160;
    filter.Q.value = 5;
    const g = ctx.createGain();
    g.gain.value = 0.045;
    const a = ctx.createOscillator();
    const b = ctx.createOscillator();
    a.type = b.type = "sawtooth";
    a.frequency.value = 55;
    b.frequency.value = 55.35;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.06;
    lfoGain.gain.value = 70;
    lfo.connect(lfoGain).connect(filter.frequency);
    a.connect(filter);
    b.connect(filter);
    filter.connect(g).connect(master);
    [a, b, lfo].forEach((o) => o.start());
    drone = [a, b, lfo];
  };

  // Avoids machine-gun cues when a scrubbed timeline is wiggled back and forth.
  const ready = (name, gap) => {
    if (!enabled || !ctx) return false;
    const now = performance.now();
    if (last[name] && now - last[name] < gap) return false;
    last[name] = now;
    return true;
  };

  const noiseSource = () => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    return src;
  };

  return {
    get enabled() {
      return enabled;
    },

    setEnabled(on) {
      if (on && !ensure()) return;
      if (!ctx) return;
      enabled = on;
      if (on) {
        ctx.resume();
        startDrone();
      }
      master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.25);
    },

    hit() {
      if (!ready("hit", 450)) return;
      const t = ctx.currentTime;
      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(95, t);
      sub.frequency.exponentialRampToValueAtTime(32, t + 0.6);
      sg.gain.setValueAtTime(0.7, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      sub.connect(sg).connect(master);
      sub.start(t);
      sub.stop(t + 1.2);

      const n = noiseSource();
      const lp = ctx.createBiquadFilter();
      const ng = ctx.createGain();
      lp.type = "lowpass";
      lp.frequency.value = 1400;
      ng.gain.setValueAtTime(0.32, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      n.connect(lp).connect(ng).connect(master);
      n.start(t);
      n.stop(t + 0.5);
    },

    whoosh() {
      if (!ready("whoosh", 700)) return;
      const t = ctx.currentTime;
      const n = noiseSource();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      bp.type = "bandpass";
      bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(220, t);
      bp.frequency.exponentialRampToValueAtTime(2600, t + 0.7);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      n.connect(bp).connect(g).connect(master);
      n.start(t);
      n.stop(t + 0.85);
    },

    tick() {
      if (!ready("tick", 60)) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "square";
      o.frequency.value = 2100;
      g.gain.setValueAtTime(0.025, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.05);
    },

    destroy() {
      enabled = false;
      if (ctx) ctx.close().catch(() => {});
      ctx = null;
      drone = null;
    },
  };
}
