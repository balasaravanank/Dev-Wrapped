// Small synthesized sound effects (Web Audio, no asset files). Starts only after a user gesture.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
const KEY = "dw:sound";

export const loadPref = () => {
  try { muted = localStorage.getItem(KEY) === "off"; } catch {}
  return !muted;
};
export const isOn = () => !muted;
export const isReady = () => !!ctx && ctx.state === "running";

export function setOn(on: boolean) {
  muted = !on;
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {}
  if (master && ctx) master.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.03);
  if (on) unlock();
}

export function unlock() {
  if (typeof window === "undefined") return;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 5200;
      master.connect(lp); lp.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
  } catch {}
}

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]; // major pentatonic-ish steps
const hz = (n: number) => 261.63 * Math.pow(2, n / 12);

function tone(freq: number, t0: number, dur: number, vol: number, type: OscillatorType = "sine") {
  if (!ctx || !master) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

const ok = () => !muted && ctx && ctx.state === "running" && master;

/** Soft whoosh plus a pluck whose pitch climbs with the chapter number. */
export function chapter(i: number) {
  if (!ok()) return;
  const c = ctx!, t = c.currentTime;
  const len = Math.floor(c.sampleRate * 0.5), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.8;
  f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2600, t + 0.4);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  src.connect(f); f.connect(g); g.connect(master!); src.start(t);
  const s = SCALE[i % SCALE.length];
  tone(hz(s), t + 0.08, 0.5, 0.11, "triangle");
  tone(hz(s + 12), t + 0.08, 0.35, 0.04, "sine");
}

/** Quick rising ticks for number reveals. */
export function count() {
  if (!ok()) return;
  const t = ctx!.currentTime;
  for (let k = 0; k < 9; k++) tone(hz(SCALE[k % 5] + 12) , t + k * 0.075, 0.07, 0.03 + k * 0.004, "square");
}

export function pop() {
  if (!ok()) return;
  const t = ctx!.currentTime;
  tone(hz(7), t, 0.15, 0.1, "triangle"); tone(hz(12), t + 0.07, 0.25, 0.1, "triangle");
}
