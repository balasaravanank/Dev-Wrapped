// Small synthesized sound effects (Web Audio, no asset files). Starts only after a user gesture.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
const KEY = "dw:sound";
const LEVEL = 1.0; // master gain; voices below are mixed to be clearly audible on laptop speakers
const listeners = new Set<() => void>();
export const stats = { tones: 0 };
export const onState = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const state = () => (ctx ? ctx.state : "none");

export const loadPref = () => {
  try { muted = localStorage.getItem(KEY) === "off"; } catch {}
  return !muted;
};
export const isOn = () => !muted;
export const isReady = () => !!ctx && ctx.state === "running";

export function setOn(on: boolean) {
  muted = !on;
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {}
  if (master && ctx) master.gain.setTargetAtTime(on ? LEVEL : 0, ctx.currentTime, 0.03);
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
      master.gain.value = muted ? 0 : LEVEL;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 5200;
      const comp = ctx.createDynamicsCompressor();
      master.connect(lp); lp.connect(comp); comp.connect(ctx.destination);
      ctx.onstatechange = () => listeners.forEach((f) => f());
      if (typeof window !== "undefined") (window as any).__sfx = { state: () => ctx!.state, stats };
    }
    if (ctx.state !== "running") ctx.resume().then(() => listeners.forEach((f) => f())).catch(() => {});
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
  o.start(t0); o.stop(t0 + dur + 0.05); stats.tones++;
}

// Play now if the context is running; otherwise try to resume (needs a user gesture) and play when it does.
function run(fn: () => void) {
  if (muted) return;
  if (!ctx) { unlock(); }
  if (!ctx) return;
  if (ctx.state === "running") { fn(); return; }
  ctx.resume().then(() => { if (ctx && ctx.state === "running" && !muted) fn(); }).catch(() => {});
}

/** Soft whoosh plus a pluck whose pitch climbs with the chapter number. */
export function chapter(i: number) { run(() => chapterNow(i)); }
function chapterNow(i: number) {
  const c = ctx!, t = c.currentTime;
  const len = Math.floor(c.sampleRate * 0.5), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.8;
  f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2600, t + 0.4);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  src.connect(f); f.connect(g); g.connect(master!); src.start(t);
  const s = SCALE[i % SCALE.length];
  tone(hz(s), t + 0.08, 0.55, 0.28, "triangle");
  tone(hz(s + 12), t + 0.08, 0.4, 0.1, "sine");
}

/** Quick rising ticks for number reveals. */
export function count() { run(countNow); }
function countNow() {
  const t = ctx!.currentTime;
  for (let k = 0; k < 9; k++) tone(hz(SCALE[k % 5] + 12) , t + k * 0.075, 0.07, 0.05 + k * 0.006, "square");
}

export function pop() { run(popNow); }
function popNow() {
  const t = ctx!.currentTime;
  tone(hz(7), t, 0.15, 0.26, "triangle"); tone(hz(12), t + 0.07, 0.25, 0.26, "triangle");
}

/** Clear confirmation blip for the Sound on toggle: three rising notes. */
export function blip() { run(() => { const t = ctx!.currentTime; tone(hz(0), t, 0.14, 0.3, "triangle"); tone(hz(7), t + 0.1, 0.14, 0.3, "triangle"); tone(hz(12), t + 0.2, 0.3, 0.3, "triangle"); }); }
