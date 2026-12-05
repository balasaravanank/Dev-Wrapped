"use client";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useAnimate, stagger, useReducedMotion } from "framer-motion";
import {
  BRAND, NOWY, PF, isDemo, isStatic, readInputs, yearFrom, buildURL, buildStory, errText, wErr,
  loadGitHub, loadLeetCode, loadCodeforces, loadGitLab, loadStackOverflow, loadHuggingFace, loadHackTheBox,
} from "@/lib/builders";
import { landingScreen, loadingScreen, errorScreen } from "@/lib/screens";
import { SHARE, FORMATS, THEMES, canShareFiles, type Format } from "@/lib/share";
import * as sfx from "@/lib/sound";

type Chapter = { title: string; key: string; style: string; html: string };
type View =
  | { t: "landing"; pre: Record<string, string>; err: string; yr: number }
  | { t: "loading"; inputs: Record<string, string>; yr: number }
  | { t: "error"; inputs: Record<string, string>; errs: Record<string, any>; yr: number }
  | { t: "story"; story: any; inputs: Record<string, string>; yr: number };

const cssVars = (s: string) => Object.fromEntries(s.split(";").filter(Boolean).map((d) => { const i = d.indexOf(":"); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }));

const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
const variants = {
  enter: (d: number) => ({ y: `${d * 100}%`, scale: 1, opacity: 1 }),
  center: { y: "0%", scale: 1, opacity: 1, transition: { duration: 0.8, ease: EASE } },
  exit: (d: number) => ({ y: `${-d * 22}%`, scale: 0.92, opacity: 0, transition: { duration: 0.8, ease: EASE } }),
};
const flat = { enter: { opacity: 0 }, center: { opacity: 1, transition: { duration: 0.2 } }, exit: { opacity: 0, transition: { duration: 0.15 } } };

/** One full-viewport chapter. Only the active slide (and the one leaving) is mounted, so only they hold animated layers. */
const Slide = memo(function Slide({ c, i, dir, reduce, onMount }: { c: Chapter; i: number; dir: number; reduce: boolean; onMount?: (el: HTMLElement | null, old?: HTMLElement | null) => void }) {
  const [scope, animate] = useAnimate();
  const ref = useRef<HTMLElement>(null);
  const style = useMemo(() => cssVars(c.style), [c.style]);
  const still = reduce || isStatic();

  const fit = useCallback(() => {
    const ch = ref.current; const inn = ch?.querySelector<HTMLElement>(".ch-in"); if (!ch || !inn) return;
    const cs = getComputedStyle(ch), avail = ch.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let f = 1; inn.style.setProperty("--fit", "1");
    for (let k = 0; k < 4; k++) {
      const rc = ch.getBoundingClientRect().height || 1;
      const h = (inn.getBoundingClientRect().height / rc) * ch.clientHeight;
      if (h <= avail + 1 && (f >= 1 || h >= avail * 0.94)) break;
      f = Math.max(0.42, Math.min(1, f * (avail / h) * 0.985));
      inn.style.setProperty("--fit", f.toFixed(4));
    }
  }, []);

  useLayoutEffect(() => {
    fit();
    const el = ref.current;
    const sheet = el?.querySelector<HTMLElement>("#sheet-root") || null;
    if (sheet) onMount?.(sheet);
    const ro = new ResizeObserver(() => fit());
    if (scope.current) ro.observe(scope.current);
    const inner = ref.current?.querySelector(".ch-in"); if (inner) ro.observe(inner);
    const tog = () => requestAnimationFrame(fit);
    ref.current?.addEventListener("toggle", tog, true);
    const again = () => fit();
    addEventListener("dw-fit", again);
    if (document.fonts?.ready) document.fonts.ready.then(fit);
    if (!still && scope.current) {
      const q = (s: string) => Array.from((scope.current as HTMLElement).querySelectorAll(s) as NodeListOf<HTMLElement>);
      const ln = q(".ln>span"), rv = q(".rv");
      if (ln.length) animate(ln, { y: ["108%", "0%"] }, { duration: 1.15, ease: [0.16, 1, 0.3, 1], delay: stagger(0.1, { startDelay: 0.3 }) });
      if (rv.length) animate(rv, { opacity: [0, 1], y: [24, 0] }, { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: stagger(0.075, { startDelay: 0.55 }) });
    }
    const t = setTimeout(() => el?.classList.add("in"), still ? 0 : 280);
    return () => { clearTimeout(t); ro.disconnect(); removeEventListener("dw-fit", again); ref.current?.removeEventListener("toggle", tog, true); if (sheet) onMount?.(null, sheet); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <motion.div ref={scope} className="slide" custom={dir} variants={reduce ? flat : (variants as any)} initial="enter" animate="center" exit="exit">
      <section ref={ref} data-i={i} aria-label={c.title || undefined} className={`ch live${still ? " in" : ""}`} style={style as any} dangerouslySetInnerHTML={{ __html: c.html }} />
    </motion.div>
  );
});

/** Format chooser with a live preview, Download and Share. */
function SharePanel({ data, url }: { data: any; url: string }) {
  const [fmt, setFmt] = useState<Format>("story");
  const [theme, setTheme] = useState("green");
  const [can, setCan] = useState(false);
  const [busy, setBusy] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setCan(canShareFiles()), []);
  useEffect(() => {
    let dead = false;
    (async () => { await SHARE.fontsReady(); if (dead || !box.current) return; const cv = SHARE.render(data, fmt, theme); cv.setAttribute("aria-label", `${FORMATS[fmt].label} preview`); box.current.replaceChildren(cv); dispatchEvent(new Event("dw-fit")); })();
    return () => { dead = true; };
  }, [data, fmt, theme]);
  const F = FORMATS[fmt];
  return (
    <div className="sheet">
      <div className="fmts" role="tablist" aria-label="Image format">
        {(Object.keys(FORMATS) as Format[]).map((k) => (
          <button key={k} role="tab" aria-selected={fmt === k} className={fmt === k ? "on" : ""} onClick={() => setFmt(k)}>{FORMATS[k].label}<small>{FORMATS[k].hint}</small></button>
        ))}
      </div>
      <div className="pv" ref={box} style={{ aspectRatio: `${F.W} / ${F.H}` }} />
      <div className="themes" role="radiogroup" aria-label="Card colour">
        {THEMES.map((t) => (
          <button key={t.id} role="radio" aria-checked={theme === t.id} aria-label={t.name} title={t.name} className={theme === t.id ? "on" : ""} onClick={() => setTheme(t.id)}
            style={{ background: `radial-gradient(120% 120% at 15% 10%, ${t.wash[0]}, transparent 60%), radial-gradient(120% 120% at 90% 90%, ${t.wash[1]}, transparent 65%), ${t.base}` }} />
        ))}
      </div>
      <div className="sbtns">
        <button className="cta" disabled={!!busy} onClick={async () => { setBusy("d"); try { await SHARE.download(data, fmt, theme); } finally { setBusy(""); } }}>Download</button>
        {can && <button className="cta ghost" disabled={!!busy} onClick={async () => { setBusy("s"); try { await SHARE.share(data, fmt, url, theme); } catch {} finally { setBusy(""); } }}>Share</button>}
      </div>
    </div>
  );
}

const SoundBtn = ({ on, toggle, cls, ready }: { on: boolean; toggle: () => void; cls: string; ready: boolean }) => (
  <button className={cls} onClick={toggle} aria-pressed={on} aria-label={on ? "Mute sound" : "Turn sound on"} title={on ? "Mute sound" : "Turn sound on"}>
    <span className="snd">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {on ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 5 6m0-6-5 6" />}
      </svg>
      <span className="t">{on ? (ready ? "Sound on" : "Tap for sound") : "Sound off"}</span>
    </span>
  </button>
);

export default function WrappedApp() {
  const [view, setView] = useState<View | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [cur, setCur] = useState(0);
  const [audioReady, setAudioReady] = useState(false);
  const [toast, setToast] = useState("");
  const dirRef = useRef(1);
  const [sheetEl, setSheetEl] = useState<HTMLElement | null>(null);
  const curRef = useRef(0);
  const reduce = useReducedMotion();
  const runId = useRef(0);
  const [auto, setAuto] = useState<boolean | null>(null); // null until reduced-motion is known
  const [holds, setHolds] = useState({ hover: false, press: false, hidden: false, focus: false });
  const [dur, setDur] = useState(7000);
  const autoOn = auto ?? !reduce;
  const holdOn = holds.hover || holds.press || holds.hidden || holds.focus;
  const setHold = useCallback((k: "hover" | "press" | "hidden" | "focus", v: boolean) => setHolds((h) => (h[k] === v ? h : { ...h, [k]: v })), []);
  useEffect(() => {
    const vis = () => setHold("hidden", document.hidden);
    const up = () => setHold("press", false);
    vis(); document.addEventListener("visibilitychange", vis);
    addEventListener("pointerup", up); addEventListener("pointercancel", up); addEventListener("blur", up);
    return () => { document.removeEventListener("visibilitychange", vis); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("blur", up); };
  }, [setHold]);

  // ---------- sound ----------
  useEffect(() => {
    setSoundOn(sfx.loadPref());
    const unlock = () => sfx.unlock();
    const evs = ["pointerdown", "touchend", "click", "keydown"];
    evs.forEach((e) => addEventListener(e, unlock, { passive: true }));
    const off = sfx.onState(() => setAudioReady(sfx.state() === "running"));
    return () => { evs.forEach((e) => removeEventListener(e, unlock)); off(); };
  }, []);
  const toggleSound = () => { if (soundOn && sfx.state() !== "running") { sfx.unlock(); sfx.blip(); return; } const n = !soundOn; setSoundOn(n); sfx.setOn(n); if (n) sfx.blip(); };

  // ---------- routing ----------
  const go = useCallback((url: string) => { history.pushState(null, "", url); route(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  function route() {
    const qs = new URLSearchParams(location.search), yr = yearFrom(qs);
    const prefill: Record<string, string> = {};
    PF.forEach((p: any) => { const v = p.parse(qs.get("p_" + p.k) || ""); if (v) prefill[p.k] = v; });
    const inputs = readInputs(qs);
    setCur(0); curRef.current = 0; dirRef.current = 1;
    if (Object.keys(inputs).length) start(inputs, yr);
    else { runId.current++; setView({ t: "landing", pre: prefill, err: "", yr }); }
  }
  useEffect(() => { route(); addEventListener("popstate", route); return () => removeEventListener("popstate", route); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function start(inputs: Record<string, string>, yr: number) {
    const id = ++runId.current;
    setView({ t: "loading", inputs, yr });
    const keys = PF.filter((p: any) => inputs[p.k]);
    const mark = (k: string, okk: boolean, msg: string) => {
      const li = document.getElementById("st-" + k); if (!li) return;
      li.className = okk ? "ok" : "bad"; const s = li.querySelector(".ss"); if (s) s.textContent = msg;
    };
    const run: Record<string, () => Promise<any>> = {
      gh: () => loadGitHub(inputs.gh, yr, isDemo("gh", inputs.gh)).then((d: any) => { if (!d.hasCal && !d.repoCount && !d.oss.length) throw wErr("empty"); return d; }),
      lc: () => loadLeetCode(inputs.lc, yr, isDemo("lc", inputs.lc)).then((d: any) => { if (d.notfound) throw wErr("notfound"); if (d.unavailable) throw wErr("http"); if (!d.solved) throw wErr("empty"); return d; }),
      cf: () => loadCodeforces(inputs.cf, yr).then((d: any) => { if (d.rating == null && !d.solved && !d.contests.length) throw wErr("empty"); return d; }),
      gl: () => loadGitLab(inputs.gl, yr).then((d: any) => { if (!d.total) throw wErr("empty"); return d; }),
      so: () => loadStackOverflow(inputs.so),
      htb: () => loadHackTheBox(inputs.htb, yr).then((d: any) => { if (!d.points && !d.userOwns && !d.systemOwns && !d.badgeCount) throw wErr("empty"); return d; }),
      hf: () => loadHuggingFace(inputs.hf, yr).then((d: any) => { if (!d.models && !d.datasets && !d.spaces) throw wErr("empty"); return d; }),
    };
    const t0 = performance.now();
    const results: Record<string, any> = {}, errs: Record<string, any> = {};
    await Promise.all(keys.map((p: any) => run[p.k]().then((d) => { results[p.k] = d; mark(p.k, true, "Ready"); }).catch((e) => {
      errs[p.k] = e;
      mark(p.k, false, e.code === "notfound" ? "Not found" : e.code === "empty" ? "Nothing public" : e.code === "ratelimit" ? "Rate limited" : "Unavailable");
    })));
    await new Promise((r) => setTimeout(r, isStatic() ? 0 : Math.max(0, 900 - (performance.now() - t0))));
    if (id !== runId.current) return; // user navigated away
    if (!Object.keys(results).length) { setView({ t: "error", inputs, errs, yr }); return; }
    const story = buildStory(inputs, results, errs, yr);
    document.title = `${story.name} · ${BRAND} Wrapped ${yr}`;
    setView({ t: "story", story, inputs, yr });
  }

  const chapters: Chapter[] = useMemo(() => {
    if (!view) return [];
    if (view.t === "landing") { document.title = `${BRAND} Wrapped ${view.yr}`; return [landingScreen(view.pre, view.err, view.yr)]; }
    if (view.t === "loading") return [loadingScreen(view.inputs, view.yr)];
    if (view.t === "error") return [errorScreen(view.inputs, view.errs, view.yr)];
    return view.story.chapters;
  }, [view]);

  // ---------- slide deck navigation: one wheel tick, swipe or key moves exactly one chapter ----------
  const isStory = view?.t === "story";
  const total = chapters.length;
  const goChapter = useCallback((i: number) => {
    const n = Math.max(0, Math.min(total - 1, i));
    if (n === curRef.current) return;
    dirRef.current = n > curRef.current ? 1 : -1;
    curRef.current = n; setCur(n);
  }, [total]);
  const lockUntil = useRef(0), lastWheel = useRef(0), streamFired = useRef(false);
  const step = useCallback((d: number) => {
    const now = performance.now();
    if (now < lockUntil.current) return;
    lockUntil.current = now + (reduce ? 250 : 850);
    goChapter(curRef.current + d);
  }, [goChapter, reduce]);
  useEffect(() => {
    if (!isStory) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now(), gap = now - lastWheel.current; lastWheel.current = now;
      if (gap > 120) streamFired.current = false; // a pause starts a new gesture
      if (Math.abs(e.deltaY) < 6 || streamFired.current || now < lockUntil.current) return; // same stream or inertia tail
      streamFired.current = true;
      step(e.deltaY > 0 ? 1 : -1);
    };
    let y0 = 0, x0 = 0, t0 = 0;
    const ts = (e: TouchEvent) => { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; t0 = performance.now(); };
    const te = (e: TouchEvent) => {
      const t = e.changedTouches[0], dy = y0 - t.clientY, dx = x0 - t.clientX;
      if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.2 && performance.now() - t0 < 900) step(dy > 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (["ArrowDown", "PageDown", "ArrowRight"].includes(k) || (k === " " && !e.shiftKey)) { e.preventDefault(); step(1); }
      else if (["ArrowUp", "PageUp", "ArrowLeft"].includes(k) || (k === " " && e.shiftKey)) { e.preventDefault(); step(-1); }
      else if (k === "Home") { e.preventDefault(); goChapter(0); }
      else if (k === "End") { e.preventDefault(); goChapter(99); }
    };
    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("touchstart", ts, { passive: true });
    addEventListener("touchend", te, { passive: true });
    addEventListener("keydown", onKey);
    return () => { removeEventListener("wheel", onWheel); removeEventListener("touchstart", ts); removeEventListener("touchend", te); removeEventListener("keydown", onKey); };
  }, [isStory, step, goChapter]);

  // auto-advance: CSS animation fills the segment bar; a matching setTimeout is the reliable fallback.
  // Duration scales with how much text and how many items the chapter shows.
  const lastIdx = chapters.length - 1;
  const running = isStory && autoOn && cur < lastIdx;
  useEffect(() => {
    if (!isStory) return;
    // measure duration from chapter content
    const measure = setTimeout(() => {
      const el = document.querySelector(".deck .slide:last-of-type .ch-in") as HTMLElement | null;
      if (!el) return;
      const len = (el.textContent || "").length, items = el.querySelectorAll("li,.tile,.row,.card,.hm,svg").length;
      setDur(Math.round(Math.max(6000, Math.min(9000, 5800 + len * 9 + items * 120))));
    }, 60);
    return () => clearTimeout(measure);
  }, [cur, isStory, view]);
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => goChapter(curRef.current + 1), dur + 100);
    return () => clearTimeout(t);
  }, [cur, running, dur, goChapter]);
  const onSegEnd = useCallback((e: React.AnimationEvent) => { if (e.animationName === "segfill") goChapter(curRef.current + 1); }, [goChapter]);

  // sound cues when a chapter becomes current
  const lastCue = useRef(-1);
  useEffect(() => {
    if (!isStory) { lastCue.current = -1; return; }
    if (cur === lastCue.current) return;
    lastCue.current = cur;
    sfx.chapter(cur);
    const t = setTimeout(() => { if (document.querySelector(`main .ch[data-i="${cur}"] .num`)) sfx.count(); }, 380);
    return () => clearTimeout(t);
  }, [cur, isStory]);

  // ---------- events inside the chapter HTML (delegated) ----------
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(""), 2200); };
  const copyLink = async () => {
    const u = location.href;
    try { await navigator.clipboard.writeText(u); flash("Link copied"); }
    catch { const t = document.createElement("textarea"); t.value = u; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); flash("Link copied"); } catch { flash("Copy the address bar link"); } t.remove(); }
  };
  const openShare = () => goChapter(99);

  const readForm = (f: HTMLFormElement) => {
    const o: Record<string, string> = {}, bad: any[] = [];
    PF.forEach((p: any) => { const v = p.parse((f.elements.namedItem(p.k) as HTMLInputElement).value); if (v === null) bad.push(p); else if (v) o[p.k] = v; });
    return { o, bad };
  };
  const syncGo = (f: HTMLFormElement) => { const b = f.querySelector<HTMLButtonElement>("#go"); if (b) b.disabled = !Object.keys(readForm(f).o).length; };
  const onInput = (e: React.FormEvent) => { const f = (e.target as HTMLElement).closest("form"); if (!f) return; const er = f.querySelector("#err"); if (er) er.textContent = ""; syncGo(f as HTMLFormElement); };
  const onSubmit = (e: React.FormEvent) => {
    const f = e.target as HTMLFormElement; if (f.id !== "f") return;
    e.preventDefault(); sfx.unlock();
    const er = f.querySelector("#err")!; const { o, bad } = readForm(f);
    if (bad.length) { const p = bad[0]; er.textContent = `That doesn't look like a ${p.name} ${p.k === "so" ? "profile link or ID" : "username"}. Try something like ${p.ex}.`; (f.elements.namedItem(p.k) as HTMLInputElement).focus(); if (p.k !== "gh") (f.querySelector("details") as HTMLDetailsElement).open = true; return; }
    if (!Object.keys(o).length) { er.textContent = "Add at least one username to get started."; return; }
    sfx.pop();
    // clear cached data so a fresh fetch picks up GitHub private contribution changes
    try { Object.keys(localStorage).filter(k => k.startsWith("cw4:")).forEach(k => localStorage.removeItem(k)); } catch {}
    go(buildURL(o, view!.yr));
  };
  const onClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    const a = t.closest("a,button") as HTMLElement | null; if (!a) return;
    if (a.id === "home") { e.preventDefault(); go("/"); }
    else if (a.id === "demo") { e.preventDefault(); sfx.unlock(); go(a.getAttribute("href")!); }
    else if (a.id === "again") { e.preventDefault(); go("/" + (isStatic() ? "?static=1" : "")); }
    else if (a.id === "cp") copyLink();
    else if (a.id === "retry" && view?.t === "error") {
      const pre: Record<string, string> = {}; Object.assign(pre, view.inputs);
      history.pushState(null, "", "/" + (isStatic() ? "?static=1" : ""));
      setView({ t: "landing", pre, err: "", yr: view.yr });
    }
  };
  // after the landing form mounts, sync the button and focus
  useEffect(() => {
    if (view?.t !== "landing") return;
    const f = document.getElementById("f") as HTMLFormElement | null; if (!f) return;
    syncGo(f); if (!isStatic()) (f.elements.namedItem("gh") as HTMLInputElement)?.focus({ preventScroll: true });
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  // stagger indexes for list items (used by CSS)
  useEffect(() => { document.querySelectorAll(".rows,.list,.stats").forEach((g) => Array.from(g.children).forEach((el, i) => (el as HTMLElement).style.setProperty("--c", String(i)))); }, [view, cur]);

  useEffect(() => { if (isStatic()) (window as any).__dw = { SHARE }; }, []);
  useEffect(() => { document.documentElement.classList.add("js"); if (isStatic()) document.documentElement.classList.add("static"); }, []);

  if (!view) return <p className="boot">Loading</p>;
  const yr = view.yr;
  return (
    <div onClick={onClick} onSubmit={onSubmit} onInput={onInput}>
      {isStory ? (
        <header className="hdr">
          <button id="home" className="brand">{BRAND}<span>Wrapped {yr}</span></button>
          <nav className={`segs${holdOn || !autoOn ? " hold" : ""}`} aria-label="Chapters">
            {chapters.map((c, i) => (
              <i key={i} role="link" tabIndex={0} aria-label={c.title} className={i === cur && running ? "run" : ""} onAnimationEnd={i === cur ? onSegEnd : undefined} style={{ "--p": i <= cur ? 1 : 0, "--d": `${dur}ms` } as any}
                onClick={() => goChapter(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); goChapter(i); } }} />
            ))}
          </nav>
          <button className="pill ghost2 ap-btn" aria-pressed={autoOn} aria-label={autoOn ? "Pause auto-advance" : "Play auto-advance"} title={autoOn ? "Pause auto-advance" : "Play auto-advance"} onClick={() => setAuto(!autoOn)}>
            {autoOn ? <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M1 1h3.2v12H1zM7.8 1H11v12H7.8z" fill="currentColor" /></svg> : <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M1.5 1l9.5 6-9.5 6z" fill="currentColor" /></svg>}
          </button>
          <SoundBtn cls="pill ghost2 snd-btn" on={soundOn} toggle={toggleSound} ready={audioReady} />
          <button className="pill ghost2" onClick={copyLink}>Copy link</button>
          <button className="pill" onClick={openShare}>Share image</button>
        </header>
      ) : (
        <header className="hdr plain">
          <button id="home" className="brand">{BRAND}<span>Wrapped {yr}</span></button>
          <SoundBtn cls="pill ghost2 snd-btn" on={soundOn} toggle={toggleSound} ready={audioReady} />
        </header>
      )}
      <main className={`deck${isStory ? " story" : ""}`}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") setHold("hover", true); }} onPointerLeave={() => setHold("hover", false)}
        onPointerDown={() => setHold("press", true)} onFocus={(e) => setHold("focus", /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test((e.target as HTMLElement).tagName))} onBlur={() => setHold("focus", false)}>
        <AnimatePresence initial={false} custom={dirRef.current}>
          <Slide key={`${view.t}-${Math.min(cur, chapters.length - 1)}-${chapters[Math.min(cur, chapters.length - 1)]?.title}`} c={chapters[Math.min(cur, chapters.length - 1)]} i={Math.min(cur, chapters.length - 1)} dir={dirRef.current} reduce={!!reduce} onMount={(el, old) => (el ? setSheetEl(el) : setSheetEl((p) => (p === old ? null : p)))} />
        </AnimatePresence>
        {isStory && cur < lastIdx && <button type="button" className="dn" aria-label="Next chapter" onPointerDown={(e) => e.stopPropagation()} onClick={() => goChapter(curRef.current + 1)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 9l7 7 7-7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>}
        {isStory && sheetEl && createPortal(<SharePanel data={view.story.shareData} url={typeof location !== "undefined" ? location.href : ""} />, sheetEl)}
      </main>
      <div className={`toast${toast ? " show" : ""}`} role="status">{toast}</div>
    </div>
  );
}
