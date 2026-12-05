"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import {
  BRAND, NOWY, PF, isDemo, isStatic, readInputs, yearFrom, buildURL, buildStory, errText, wErr,
  loadGitHub, loadLeetCode, loadCodeforces, loadGitLab, loadStackOverflow, loadHuggingFace,
} from "@/lib/builders";
import { landingScreen, loadingScreen, errorScreen } from "@/lib/screens";
import { SHARE } from "@/lib/share";
import * as sfx from "@/lib/sound";

type Chapter = { title: string; key: string; style: string; html: string };
type View =
  | { t: "landing"; pre: Record<string, string>; err: string; yr: number }
  | { t: "loading"; inputs: Record<string, string>; yr: number }
  | { t: "error"; inputs: Record<string, string>; errs: Record<string, any>; yr: number }
  | { t: "story"; story: any; inputs: Record<string, string>; yr: number };

const cssVars = (s: string) => Object.fromEntries(s.split(";").filter(Boolean).map((d) => { const i = d.indexOf(":"); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }));

/** One full-screen chapter: Framer Motion drives the scroll-linked offset and the in-view flags the CSS animations key off. */
function Section({ c, i, id, onSeen }: { c: Chapter; i: number; id?: string; onSeen?: (i: number) => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const seenNow = useInView(ref, { amount: 0.2 });
  const live = useInView(ref, { margin: "10% 0px" });
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (seenNow && !seen) { setSeen(true); onSeen?.(i); } }, [seenNow, seen, i, onSeen]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const lv = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0, -1]);
  const style = useMemo(() => cssVars(c.style), [c.style]);
  return (
    <motion.section
      ref={ref}
      id={id}
      data-i={i}
      aria-label={c.title || undefined}
      className={`ch${seen ? " in" : ""}${live ? " live" : ""}`}
      style={{ ...style, ...(reduce ? {} : { "--lv": lv }) } as any}
      dangerouslySetInnerHTML={{ __html: c.html }}
    />
  );
}

const SoundBtn = ({ on, toggle, cls }: { on: boolean; toggle: () => void; cls: string }) => (
  <button className={cls} onClick={toggle} aria-pressed={on} aria-label={on ? "Mute sound" : "Turn sound on"} title={on ? "Mute sound" : "Turn sound on"}>
    <span className="snd">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4z" />
        {on ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 5 6m0-6-5 6" />}
      </svg>
      <span className="t">{on ? "Sound on" : "Sound off"}</span>
    </span>
  </button>
);

export default function WrappedApp() {
  const [view, setView] = useState<View | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [cur, setCur] = useState(0);
  const [toast, setToast] = useState("");
  const lenisRef = useRef<Lenis | null>(null);
  const curRef = useRef(0);
  const reduce = useReducedMotion();
  const runId = useRef(0);

  // ---------- sound ----------
  useEffect(() => {
    setSoundOn(sfx.loadPref());
    const unlock = () => sfx.unlock();
    addEventListener("pointerdown", unlock, { once: true });
    addEventListener("keydown", unlock, { once: true });
    return () => { removeEventListener("pointerdown", unlock); removeEventListener("keydown", unlock); };
  }, []);
  const toggleSound = () => { const n = !soundOn; setSoundOn(n); sfx.setOn(n); if (n) setTimeout(sfx.pop, 80); };

  // ---------- routing ----------
  const go = useCallback((url: string) => { history.pushState(null, "", url); route(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  function route() {
    const qs = new URLSearchParams(location.search), yr = yearFrom(qs);
    const prefill: Record<string, string> = {};
    PF.forEach((p: any) => { const v = p.parse(qs.get("p_" + p.k) || ""); if (v) prefill[p.k] = v; });
    const inputs = readInputs(qs);
    window.scrollTo(0, 0);
    setCur(0); curRef.current = 0;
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

  // ---------- smooth scroll + settling on chapters ----------
  const chEls = () => Array.from(document.querySelectorAll<HTMLElement>("main .ch"));
  const scrollToEl = useCallback((el: HTMLElement, instant?: boolean) => {
    const l = lenisRef.current;
    if (l && !instant) l.scrollTo(el, { duration: 1.1, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: el.offsetTop, behavior: "auto" });
  }, []);
  const goChapter = useCallback((i: number) => { const els = chEls(); const el = els[Math.max(0, Math.min(els.length - 1, i))]; if (el) scrollToEl(el, !!reduce); }, [scrollToEl, reduce]);

  const isStory = view?.t === "story";
  useEffect(() => {
    if (!view) return;
    let lenis: Lenis | null = null, raf = 0, idle: any;
    if (!reduce && !isStatic()) {
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, smoothWheel: true });
      lenisRef.current = lenis;
      const loop = (t: number) => { lenis!.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    const settle = () => {
      if (!isStory || isStatic()) return;
      if (lenis && lenis.isScrolling) { idle = setTimeout(settle, 120); return; }
      const vh = innerHeight, els = chEls();
      let best: HTMLElement | null = null, bd = 1e9;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.height > vh * 1.15) { // tall chapter: only settle near its edges
          if (r.top < 0 && r.bottom > vh) continue;
          if (Math.abs(r.bottom - vh) < vh * 0.25 && r.top < 0) { bd = 0; best = null; scrollToEl(el, true); return; }
        }
        const d = Math.abs(r.top);
        if (d < bd) { bd = d; best = el; }
      }
      if (best && bd > 2 && bd < vh * 0.55) { const l = lenisRef.current; if (l) l.scrollTo(best, { duration: 0.7 }); else window.scrollTo({ top: best.offsetTop, behavior: "smooth" }); }
    };
    const onScroll = () => {
      clearTimeout(idle); idle = setTimeout(settle, 140);
      const mid = innerHeight * 0.45; let c = 0;
      chEls().forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) c = i; });
      if (c !== curRef.current) { curRef.current = c; setCur(c); }
    };
    addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if (!isStory) return;
      const t = e.target as HTMLElement;
      if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (["ArrowDown", "PageDown", "ArrowRight"].includes(k) || (k === " " && !e.shiftKey)) { e.preventDefault(); goChapter(curRef.current + 1); }
      else if (["ArrowUp", "PageUp", "ArrowLeft"].includes(k) || (k === " " && e.shiftKey)) { e.preventDefault(); goChapter(curRef.current - 1); }
      else if (k === "Home") { e.preventDefault(); goChapter(0); }
      else if (k === "End") { e.preventDefault(); goChapter(99); }
    };
    addEventListener("keydown", onKey);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("keydown", onKey); clearTimeout(idle); cancelAnimationFrame(raf); lenis?.destroy(); lenisRef.current = null; };
  }, [view, isStory, reduce, scrollToEl, goChapter]);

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
  const download = () => { if (view?.t === "story") SHARE.download(view.story.shareData); };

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
    setTimeout(sfx.pop, 40);
    go(buildURL(o, view!.yr));
  };
  const onClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    const a = t.closest("a,button") as HTMLElement | null; if (!a) return;
    if (a.id === "demo") { e.preventDefault(); sfx.unlock(); go(a.getAttribute("href")!); }
    else if (a.id === "again") { e.preventDefault(); go("/" + (isStatic() ? "?static=1" : "")); }
    else if (a.id === "dl2") download();
    else if (a.id === "cp") copyLink();
    else if (a.id === "retry" && view?.t === "error") {
      const pre: Record<string, string> = {}; Object.assign(pre, view.inputs);
      history.pushState(null, "", "/" + (isStatic() ? "?static=1" : "")); window.scrollTo(0, 0);
      setView({ t: "landing", pre, err: "", yr: view.yr });
    }
  };
  // after the landing form mounts, sync the button and focus
  useEffect(() => {
    if (view?.t !== "landing") return;
    const f = document.getElementById("f") as HTMLFormElement | null; if (!f) return;
    syncGo(f); if (!isStatic()) (f.elements.namedItem("gh") as HTMLInputElement)?.focus({ preventScroll: true });
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  // draw the share preview card inside the end screen
  useEffect(() => {
    if (view?.t !== "story") return;
    (async () => {
      try { await document.fonts.load("700 100px Switzer"); await document.fonts.load("500 20px Switzer"); } catch {}
      const el = document.getElementById("card"); if (!el) return; el.innerHTML = ""; el.appendChild(SHARE.render(view.story.shareData));
    })();
  }, [view]);
  // stagger indexes for list items (used by CSS)
  useEffect(() => { document.querySelectorAll(".rows,.list,.stats").forEach((g) => Array.from(g.children).forEach((el, i) => (el as HTMLElement).style.setProperty("--c", String(i)))); }, [view]);

  useEffect(() => { document.documentElement.classList.add("js"); if (isStatic()) document.documentElement.classList.add("static"); }, []);

  if (!view) return <p className="boot">Loading</p>;
  const yr = view.yr;
  return (
    <div onClick={onClick} onSubmit={onSubmit} onInput={onInput}>
      {isStory ? (
        <header className="hdr">
          <span className="brand">{BRAND}<span>Wrapped {yr}</span></span>
          <nav className="segs" aria-label="Chapters">
            {chapters.map((c, i) => (
              <i key={i} role="link" tabIndex={0} aria-label={c.title} style={{ "--p": i <= cur ? 1 : 0 } as any}
                onClick={() => goChapter(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); goChapter(i); } }} />
            ))}
          </nav>
          <SoundBtn cls="pill ghost2 snd-btn" on={soundOn} toggle={toggleSound} />
          <button className="pill ghost2" onClick={copyLink}>Copy link</button>
          <button className="pill" onClick={download}>Download image</button>
        </header>
      ) : (
        <header className="hdr plain">
          <span className="brand">{BRAND}<span>Wrapped {yr}</span></span>
          <SoundBtn cls="pill ghost2 snd-btn" on={soundOn} toggle={toggleSound} />
        </header>
      )}
      <main>
        {chapters.map((c, i) => <Section key={`${view.t}-${i}-${c.title}`} c={c} i={i} id={`c${i}`} />)}
      </main>
      <div className={`toast${toast ? " show" : ""}`} role="status">{toast}</div>
    </div>
  );
}
