/**
 * Tiny sound engine. Every sound is synthesised in the browser with the Web
 * Audio API, so there are no audio files and no copyright concerns.
 * Audio only starts after the player clicks "Enter" (browsers require a gesture).
 */

type AudioCtor = typeof AudioContext;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
let ambientOn = false;
let noiseBuf: AudioBuffer | null = null;

const MASTER_VOLUME = 0.32;

function getCtor(): AudioCtor | null {
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function noise(c: AudioContext): AudioBuffer {
  if (noiseBuf) return noiseBuf;
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noiseBuf = buf;
  return buf;
}

export function initAudio(): void {
  try {
    if (!ctx) {
      const Ctor = getCtor();
      if (!Ctor) return;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : MASTER_VOLUME;
      master.connect(ctx.destination);
    }
    void ctx.resume();
  } catch {
    // Audio is a bonus; never let it break the game.
  }
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(value: boolean): void {
  muted = value;
  if (master && ctx) master.gain.setTargetAtTime(value ? 0 : MASTER_VOLUME, ctx.currentTime, 0.05);
}

/** Envelope helper: quick attack, exponential decay. */
function env(g: GainNode, c: AudioContext, t: number, peak: number, attack: number, decay: number): void {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  void c;
}

function tone(freq: number, type: OscillatorType, t: number, peak: number, attack: number, decay: number, dest?: AudioNode): void {
  if (!ctx || !master) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  env(g, ctx, t, peak, attack, decay);
  o.connect(g).connect(dest ?? master);
  o.start(t);
  o.stop(t + attack + decay + 0.05);
}

/** Low drone and wind that loops quietly under the whole game. */
export function startAmbient(): void {
  if (!ctx || !master || ambientOn) return;
  ambientOn = true;
  const c = ctx;
  const out = c.createGain();
  out.gain.value = 0.0001;
  out.gain.exponentialRampToValueAtTime(0.5, c.currentTime + 3);
  out.connect(master);

  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 420;
  lp.connect(out);

  for (const [f, type] of [[55, 'sine'], [82.6, 'triangle'], [110.5, 'sine']] as const) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.value = 0.16;
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = 0.07 + Math.random() * 0.08;
    lfoGain.gain.value = 0.06;
    lfo.connect(lfoGain).connect(g.gain);
    lfo.start();
    o.connect(g).connect(lp);
    o.start();
  }

  const wind = c.createBufferSource();
  wind.buffer = noise(c);
  wind.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 520;
  bp.Q.value = 0.7;
  const wg = c.createGain();
  wg.gain.value = 0.05;
  const wl = c.createOscillator();
  const wlg = c.createGain();
  wl.frequency.value = 0.09;
  wlg.gain.value = 260;
  wl.connect(wlg).connect(bp.frequency);
  wl.start();
  wind.connect(bp).connect(wg).connect(out);
  wind.start();
}

export function click(): void {
  if (!ctx) return;
  tone(660, 'sine', ctx.currentTime, 0.12, 0.005, 0.08);
}

/** A bell tolling: inharmonic partials with a long decay. */
export function toll(): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  const base = 196;
  [[1, 0.5], [2.01, 0.3], [2.76, 0.22], [4.07, 0.12], [5.43, 0.07]].forEach(([ratio, vol]) => {
    tone(base * (ratio as number), 'sine', t, (vol as number) * 0.6, 0.004, 3.2 / (ratio as number) + 0.6);
  });
}

/** A breathy whisper: band-passed noise with a soft swell. */
export function whisper(): void {
  if (!ctx || !master) return;
  const c = ctx;
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1700 + Math.random() * 1600;
  bp.Q.value = 5;
  const g = c.createGain();
  env(g, c, t, 0.22, 0.18, 0.5);
  const pan = c.createStereoPanner();
  pan.pan.value = Math.random() * 1.6 - 0.8;
  src.connect(bp).connect(g).connect(pan).connect(master);
  src.start(t, Math.random());
  src.stop(t + 0.9);
}

/** Lights snuffed: a low rumble and a falling hum. */
export function blackout(): void {
  if (!ctx || !master) return;
  const c = ctx;
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 180;
  const g = c.createGain();
  env(g, c, t, 0.5, 0.05, 1.3);
  src.connect(lp).connect(g).connect(master);
  src.start(t);
  src.stop(t + 1.5);
  const o = c.createOscillator();
  const og = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(38, t + 1.2);
  env(og, c, t, 0.35, 0.03, 1.2);
  o.connect(og).connect(master);
  o.start(t);
  o.stop(t + 1.4);
}

/** A hooded stranger: a slow, uneasy minor swell. */
export function stranger(): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  [110, 130.8, 164.8].forEach((f, i) => tone(f, 'triangle', t + i * 0.08, 0.16, 0.7, 1.5));
}

/** Mission cleared: a small rising chime. */
export function chime(): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 'sine', t + i * 0.13, 0.22, 0.01, 0.9));
}

/** Mission failed: a sad falling line. */
export function sad(): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  [330, 262, 196].forEach((f, i) => tone(f, 'triangle', t + i * 0.28, 0.2, 0.02, 0.5));
}
