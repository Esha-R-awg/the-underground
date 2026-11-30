/**
 * Background music for The Underground: a slow, haunted music-box lullaby in
 * A minor. Everything is synthesised with the Web Audio API (no audio files,
 * nothing to license). The loop is 8 bars (about 32 seconds) and is scheduled
 * a few seconds ahead so it never glitches.
 *
 * Layers: a warm pad that glides between chords, a soft bass, a music-box
 * melody, a quiet rocking accompaniment, and a long reverb tail.
 */

export const BPM = 60;
export const BEAT = 60 / BPM;
export const BAR_SECONDS = BEAT * 4;
export const LOOP_BARS = 8;

const midiToHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

// Am | F | C | G | Am | F | Dm | E   (the E major at the end pulls back to Am)
const PADS: number[][] = [
  [57, 60, 64],
  [57, 60, 65],
  [55, 60, 64],
  [55, 59, 62],
  [57, 60, 64],
  [57, 60, 65],
  [57, 62, 65],
  [56, 59, 64],
];
const BASS: number[] = [45, 41, 48, 43, 45, 41, 38, 40];

// Music-box melody on an eighth-note grid (0 = rest). An original tune.
const MELODY: number[][] = [
  [76, 0, 72, 0, 69, 0, 72, 0],
  [69, 0, 72, 0, 77, 0, 76, 0],
  [76, 0, 79, 0, 76, 0, 72, 0],
  [71, 0, 74, 0, 79, 0, 74, 0],
  [76, 0, 81, 0, 79, 0, 76, 0],
  [77, 0, 76, 0, 72, 0, 69, 0],
  [74, 0, 77, 0, 81, 0, 77, 0],
  [76, 0, 80, 0, 83, 0, 80, 0],
];

export interface MusicBus {
  input: GainNode;
}

/** A long, dark reverb made from decaying noise. */
function makeReverb(c: BaseAudioContext): ConvolverNode {
  const seconds = 3.4;
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      // Darker tail: low-pass the noise a little more as it decays.
      const white = Math.random() * 2 - 1;
      lp += (white - lp) * (0.55 - 0.4 * t);
      d[i] = lp * Math.pow(1 - t, 2.6);
    }
  }
  const conv = c.createConvolver();
  conv.buffer = buf;
  return conv;
}

/** Build the music mix chain and connect it to `destination`. */
export function buildMusicBus(c: BaseAudioContext, destination: AudioNode, volume = 0.55): MusicBus {
  const input = c.createGain();
  const dry = c.createGain();
  dry.gain.value = 0.8;
  const wet = c.createGain();
  wet.gain.value = 0.5;
  const reverb = makeReverb(c);
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 18;
  comp.ratio.value = 3;
  comp.attack.value = 0.02;
  comp.release.value = 0.35;
  const out = c.createGain();
  out.gain.value = volume;

  input.connect(dry).connect(comp);
  input.connect(reverb).connect(wet).connect(comp);
  comp.connect(out).connect(destination);
  return { input };
}

function pad(c: BaseAudioContext, bus: MusicBus, notes: number[], t: number, dur: number): void {
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(380, t);
  lp.frequency.linearRampToValueAtTime(880, t + dur * 0.55);
  lp.frequency.linearRampToValueAtTime(420, t + dur + 0.8);
  lp.Q.value = 0.6;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.5, t + 1.3);
  g.gain.setValueAtTime(0.5, t + dur - 0.4);
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.4);
  lp.connect(g).connect(bus.input);
  for (const m of notes) {
    const f = midiToHz(m);
    for (const [type, detune, vol] of [
      ['sawtooth', -7, 0.045],
      ['sawtooth', 7, 0.045],
      ['triangle', 0, 0.06],
    ] as const) {
      const o = c.createOscillator();
      const og = c.createGain();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = detune;
      og.gain.value = vol;
      o.connect(og).connect(lp);
      o.start(t);
      o.stop(t + dur + 1.5);
    }
  }
}

function bass(c: BaseAudioContext, bus: MusicBus, midi: number, t: number, dur: number): void {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'triangle';
  o.frequency.value = midiToHz(midi);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.3, t + 0.09);
  g.gain.setValueAtTime(0.26, t + dur * 0.55);
  g.gain.linearRampToValueAtTime(0.0001, t + dur - 0.05);
  o.connect(g).connect(bus.input);
  o.start(t);
  o.stop(t + dur);
}

/** One music-box note: a bright body plus a short metallic partial. */
function pluck(c: BaseAudioContext, bus: MusicBus, midi: number, t: number, vol: number): void {
  const f = midiToHz(midi);
  for (const [ratio, v, decay] of [
    [1, 1, 1.7],
    [4.01, 0.28, 0.45],
    [2, 0.22, 0.9],
  ] as const) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = f * ratio;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g).connect(bus.input);
    o.start(t);
    o.stop(t + decay + 0.05);
  }
}

/** Schedule one bar of the loop. `bar` counts up forever; the loop repeats every 8 bars. */
export function scheduleBar(c: BaseAudioContext, bus: MusicBus, t0: number, bar: number): void {
  const i = bar % LOOP_BARS;
  const pass = Math.floor(bar / LOOP_BARS);
  const eighth = BEAT / 2;

  pad(c, bus, PADS[i] as number[], t0, BAR_SECONDS);
  bass(c, bus, BASS[i] as number, t0, BAR_SECONDS);

  // Melody. The second time round the first bar is left empty so the loop breathes.
  const sparse = pass % 2 === 1 && i === 0;
  (MELODY[i] as number[]).forEach((m, k) => {
    if (m === 0 || sparse) return;
    pluck(c, bus, m, t0 + k * eighth, 0.15);
  });

  // Soft rocking accompaniment on the off-beats, an octave above the pad.
  const chord = PADS[i] as number[];
  const rock = [chord[1], chord[2], chord[1], chord[0]] as number[];
  rock.forEach((m, k) => pluck(c, bus, m + 12, t0 + (k * 2 + 1) * eighth, 0.055));

  // On every other pass, a high sparkle at the end of the loop.
  if (pass % 2 === 1 && i === LOOP_BARS - 1) {
    pluck(c, bus, 93, t0 + 3 * BEAT, 0.07);
  }
}
