// Nature soundscape synthesised with the Web Audio API: no audio files, no licensing.
// Waterfall = low rumble of brown noise, river = band-passed noise that swells,
// birds = short frequency sweeps in little phrases, crickets at night.

function noiseBuffer(ctx, seconds, colour) {
  const length = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (colour === "brown") {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      } else {
        data[i] = white;
      }
    }
  }
  return buffer;
}

function loopNoise(ctx, buffer) {
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.start(0, Math.random() * buffer.duration);
  return src;
}

const rand = (min, max) => min + Math.random() * (max - min);

export function createAmbience() {
  let ctx = null;
  let master = null;
  let duck = null;
  let birdTimer = 0;
  let cricketTimer = 0;
  let night = false;
  let volume = 0.8;

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    duck = ctx.createGain();
    duck.gain.value = 1;
    master.connect(duck).connect(ctx.destination);

    // Waterfall: steady low roar
    const fall = loopNoise(ctx, noiseBuffer(ctx, 6, "brown"));
    const fallLp = ctx.createBiquadFilter();
    fallLp.type = "lowpass";
    fallLp.frequency.value = 700;
    const fallGain = ctx.createGain();
    fallGain.gain.value = 0.5;
    fall.connect(fallLp).connect(fallGain).connect(master);

    // River: brighter water that slowly swells and settles
    const river = loopNoise(ctx, noiseBuffer(ctx, 4, "white"));
    const riverBp = ctx.createBiquadFilter();
    riverBp.type = "bandpass";
    riverBp.frequency.value = 1300;
    riverBp.Q.value = 0.8;
    const riverGain = ctx.createGain();
    riverGain.gain.value = 0.05;
    const swell = ctx.createOscillator();
    swell.frequency.value = 0.11;
    const swellDepth = ctx.createGain();
    swellDepth.gain.value = 0.025;
    swell.connect(swellDepth).connect(riverGain.gain);
    swell.start();
    river.connect(riverBp).connect(riverGain).connect(master);
  }

  function chirp(t, pan) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    const f0 = rand(2600, 4800);
    const f1 = f0 * rand(0.7, 1.4);
    const len = rand(0.05, 0.16);
    osc.type = "sine";
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + len);
    // A fast wobble makes it sound like a voice rather than a tone
    const warble = ctx.createOscillator();
    const warbleDepth = ctx.createGain();
    warble.frequency.value = rand(25, 60);
    warbleDepth.gain.value = rand(60, 260);
    warble.connect(warbleDepth).connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(rand(0.03, 0.07), t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    panner.pan.value = pan;
    osc.connect(gain).connect(panner).connect(master);
    osc.start(t);
    warble.start(t);
    osc.stop(t + len + 0.02);
    warble.stop(t + len + 0.02);
  }

  function birdPhrase() {
    if (!ctx || night) return;
    const pan = rand(-0.8, 0.8);
    let t = ctx.currentTime + 0.05;
    const notes = Math.round(rand(2, 7));
    for (let i = 0; i < notes; i++) {
      chirp(t, pan);
      t += rand(0.08, 0.22);
    }
  }

  function cricketBurst() {
    if (!ctx || !night) return;
    const t0 = ctx.currentTime + 0.05;
    const pan = rand(-0.6, 0.6);
    for (let i = 0; i < 3; i++) {
      const t = t0 + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner();
      osc.frequency.value = 4400;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.018, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      panner.pan.value = pan;
      osc.connect(gain).connect(panner).connect(master);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  function schedule() {
    clearTimeout(birdTimer);
    clearTimeout(cricketTimer);
    const birds = () => {
      birdPhrase();
      birdTimer = setTimeout(birds, rand(2500, 9000));
    };
    const crickets = () => {
      cricketBurst();
      cricketTimer = setTimeout(crickets, rand(500, 1400));
    };
    birdTimer = setTimeout(birds, 1200);
    cricketTimer = setTimeout(crickets, 800);
  }

  return {
    get running() {
      return !!ctx && ctx.state === "running";
    },
    // Must be called from a user gesture (browsers block audio otherwise).
    async start() {
      if (!ctx) build();
      await ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(volume, ctx.currentTime, 0.8);
      schedule();
    },
    async stop() {
      if (!ctx) return;
      clearTimeout(birdTimer);
      clearTimeout(cricketTimer);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
      await new Promise((r) => setTimeout(r, 900));
      if (master.gain.value < 0.05) await ctx.suspend();
    },
    setNight(value) {
      night = value;
    },
    setVolume(value) {
      volume = value;
      if (ctx) master.gain.setTargetAtTime(value, ctx.currentTime, 0.2);
    },
    // Lower the nature sounds while a song plays.
    setDucked(value) {
      if (ctx) duck.gain.setTargetAtTime(value ? 0.3 : 1, ctx.currentTime, 0.5);
    },
    dispose() {
      clearTimeout(birdTimer);
      clearTimeout(cricketTimer);
      ctx?.close();
      ctx = null;
    },
  };
}
