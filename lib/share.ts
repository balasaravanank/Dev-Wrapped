// Share images drawn on a canvas, one layout per format and one palette per theme.
export type Format = "story" | "post";
export const FORMATS: Record<Format, { label: string; hint: string; W: number; H: number }> = {
  story: { label: "Instagram Story", hint: "1080 x 1920", W: 1080, H: 1920 },
  post: { label: "LinkedIn post", hint: "1080 x 1350", W: 1080, H: 1350 },
};
export type Theme = { id: string; name: string; base: string; wash: [string, string, string, string]; dark: boolean };
export const THEMES: Theme[] = [
  { id: "green", name: "Green", base: "#1ed760", wash: ["#cdffe1", "#0aa046", "#ebffd6", "#5fe0c2"], dark: false },
  { id: "lav", name: "Lavender", base: "#a58cff", wash: ["#ffffff", "#7f6bff", "#ffc2e0", "#bfe3ff"], dark: false },
  { id: "sunset", name: "Sunset", base: "#ff7a3d", wash: ["#ffd0a8", "#ff4f6a", "#ffe9b0", "#ffb3c7"], dark: false },
  { id: "pink", name: "Rose", base: "#ff7fb9", wash: ["#ffe6f1", "#ff5f9a", "#ffd6a5", "#d9c2ff"], dark: false },
  { id: "sun", name: "Sun", base: "#ffb23d", wash: ["#fff6b0", "#ff8a3d", "#ffd1e0", "#ffffff"], dark: false },
  { id: "ocean", name: "Ocean", base: "#1c2fb4", wash: ["#5a73ff", "#0b1a8c", "#7a5cff", "#2a7bff"], dark: true },
  { id: "night", name: "Midnight", base: "#120f2c", wash: ["#3a1d7e", "#0f4f8a", "#5a2a9a", "#0c6a6f"], dark: true },
];
const SANS = "Switzer, system-ui, sans-serif";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

type Day = { date: string; count: number };
type Plat = { name: string; handle?: string; stats: string[][] };
export type ShareData = { brand: string; year: number; handle: string; name: string; total: string; totalLabel: string; days: Day[]; links: string[]; platforms: Plat[] };

export function render(d: ShareData, format: Format = "post", themeId = "green"): HTMLCanvasElement {
  const { W, H } = FORMATS[format];
  const T0 = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const story = format === "story";
  const dark = T0.dark;
  const INK = dark ? "#ffffff" : "#0a0a0a";
  const SUBC = dark ? "rgba(255,255,255,.72)" : "rgba(10,10,10,.7)";
  const PANEL = dark ? "rgba(255,255,255,.12)" : "rgba(255,255,255,.34)";
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const M = 80, IW = W - M * 2;

  g.fillStyle = T0.base; g.fillRect(0, 0, W, H);
  const wash = (x: number, y: number, r: number, hex: string, a: number) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(hex, a)); gr.addColorStop(1, rgba(hex, 0));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };
  const w = T0.wash;
  wash(W * 0.1, H * 0.06, W * 1.0, w[0], dark ? 0.8 : 0.95);
  wash(W * 1.0, H * 0.55, W * 0.95, w[1], 0.75);
  wash(W * 0.9, H * 0.04, W * 0.6, w[2], dark ? 0.6 : 0.85);
  wash(W * 0.05, H * 0.98, W * 0.8, w[3], 0.7);

  g.textBaseline = "alphabetic";
  const T = (s: string, x: number, y: number, font: string, col: string, ls = "0px", al: CanvasTextAlign = "left") => {
    g.font = font; g.fillStyle = col; (g as any).letterSpacing = ls; g.textAlign = al; g.fillText(s, x, y);
  };
  const fit = (s: string, wt: number, px: number, max: number) => {
    let p = px; g.font = `${wt} ${p}px ${SANS}`; (g as any).letterSpacing = "0px";
    while (g.measureText(s).width > max && p > 12) { p -= 2; g.font = `${wt} ${p}px ${SANS}`; }
    return p;
  };
  const rr = (x: number, y: number, w: number, h: number, r: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

  // ---- measure sections, then spread leftover height evenly between them ----
  const plats = (d.platforms || []).filter((p) => p && p.stats && p.stats.length);
  const n = plats.length;
  const cols = n <= 3 ? 1 : 2, rows = Math.ceil(n / cols), gap = 18;
  const days = d.days || [];
  const hasHeat = days.length > 40;
  const off = hasHeat ? new Date(days[0].date + "T00:00:00").getDay() : 0;
  const wk = hasHeat ? Math.ceil((days.length + off) / 7) : 0;
  const pad = 28, hg = 4, cell = hasHeat ? (IW - pad * 2 - hg * (wk - 1)) / wk : 0;
  const heatH = hasHeat ? pad + 36 + 26 + (7 * cell + 6 * hg) + pad : 0;
  // links wrapped to lines
  const links = d.links || [];
  const lines: string[] = []; let cur = "";
  links.forEach((l) => { const t = cur ? cur + "   \u00b7   " + l : l; g.font = `500 26px ${SANS}`; if (g.measureText(t).width > IW && cur) { lines.push(cur); cur = l; } else cur = t; });
  if (cur) lines.push(cur);
  const linkLines = lines.slice(0, n > 6 && !story ? 2 : 3), linksH = linkLines.length ? 40 * linkLines.length : 0;
  const heroPx = story ? (n > 6 ? 220 : 270) : n > 6 ? 96 : n > 4 ? 112 : n > 2 ? 160 : 200;
  const topY = story ? 190 : 104;
  const headBlock = (story ? 150 : n > 6 ? 84 : n > 4 ? 92 : 110) + heroPx * 0.76 + (n > 6 && !story ? 40 : 54); // name + hero + label
  const bottom = story ? 120 : 74; // room for footer mark
  const minGap = !story && n > 4 ? (n > 6 ? 18 : 24) : 36;
  const sections = 2 + (hasHeat ? 1 : 0) + (linksH ? 1 : 0); // head, grid, heat, links
  const avail = H - topY - bottom - headBlock - heatH - linksH - minGap * (sections - 1);
  const minBh = 112, maxBh = story ? (cols === 1 ? 300 : 270) : (cols === 1 ? 250 : 190);
  let bh = n ? Math.max(minBh, Math.min(maxBh, (avail - gap * (rows - 1)) / rows)) : 0;
  const gridH = n ? rows * bh + (rows - 1) * gap : 0;
  const slack = Math.max(0, avail - gridH);
  const sp = minGap + slack / (sections - 1);

  // ---- draw ----
  let y = topY;
  T(`${d.brand} Wrapped ${d.year}`, M, y, `700 34px ${SANS}`, INK, "-0.5px");
  if (d.handle) T("@" + d.handle, W - M, y, `500 28px ${SANS}`, SUBC, "0px", "right");
  y += story ? 118 : 96;
  const np = fit(d.name, 700, story ? 76 : 64, IW);
  T(d.name, M, y, `700 ${np}px ${SANS}`, INK, "-2px");
  const hp = fit(d.total, 700, heroPx, IW + 12);
  y += hp * 0.78 + (story ? 40 : 24);
  T(d.total, M - 8, y, `700 ${hp}px ${SANS}`, INK, `${-Math.round(hp / 20)}px`);
  y += story ? 58 : 50;
  T(d.totalLabel, M, y, `700 ${story ? 44 : 38}px ${SANS}`, INK, "-1px");
  y += sp - 6;

  // one value size and one label size shared by every block so rows look even
  const compact = bh < 150, hs0 = bh > 200 ? 32 : compact ? 24 : 26;
  let vpxAll = Math.max(34, compact ? Math.min(56, Math.floor((bh - 82) / 0.75)) : Math.min(story ? (cols === 1 ? 132 : 110) : 92, Math.floor(bh - 28 - hs0 - 70))), lpAll = bh > 200 ? 24 : compact ? 17 : 20;
  plats.forEach((p, i) => {
    const full = cols === 2 && i === plats.length - 1 && plats.length % 2 === 1, bwi = full ? IW : (IW - gap * (cols - 1)) / cols;
    const st = p.stats.slice(0, bwi > IW * 0.8 ? 4 : 3), mw = (bwi - 56) / st.length - 14;
    st.forEach((s2) => { vpxAll = Math.min(vpxAll, fit(s2[0], 700, vpxAll, mw)); lpAll = Math.min(lpAll, fit(s2[1], 500, lpAll, mw)); });
  });
  const bw = (IW - gap * (cols - 1)) / cols;
  plats.forEach((p, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const full = cols === 2 && i === plats.length - 1 && plats.length % 2 === 1;
    const x = M + col * (bw + gap), by = y + row * (bh + gap), bwi = full ? IW : bw;
    rr(x, by, bwi, bh, 28, PANEL);
    const hs = hs0;
    T(p.name, x + 28, by + (compact ? 20 : 28) + hs * 0.9, `700 ${hs}px ${SANS}`, INK, "-0.3px");
    if (p.handle) { g.font = `700 ${hs}px ${SANS}`; const tw = g.measureText(p.name).width; const hh = "@" + String(p.handle).replace(/^@/, ""); const hp2 = fit(hh, 500, hs - 6, bwi - 56 - tw - 20); T(hh, x + bwi - 28, by + (compact ? 20 : 28) + hs * 0.9, `500 ${hp2}px ${SANS}`, SUBC, "0px", "right"); }
    const st = p.stats.slice(0, bwi > IW * 0.8 ? 4 : 3), cw = (bwi - 56) / st.length;
    st.forEach((s2, k) => {
      const sx = x + 28 + k * cw;
      T(s2[0], sx, by + bh - (compact ? 14 : 24) - (compact ? 20 : bh > 200 ? 34 : 30), `700 ${vpxAll}px ${SANS}`, INK, "-1.5px");
      T(s2[1], sx, by + bh - (compact ? 14 : 24), `500 ${lpAll}px ${SANS}`, SUBC);
    });
  });
  y += gridH + sp;

  if (hasHeat) {
    rr(M, y, IW, heatH, 28, PANEL);
    const active = days.filter((x) => x.count > 0).length;
    T("Activity", M + pad, y + pad + 24, `700 26px ${SANS}`, INK, "-0.3px");
    T(`${active} active days`, M + IW - pad, y + pad + 24, `500 22px ${SANS}`, SUBC, "0px", "right");
    const gx = M + pad, gy = y + pad + 36 + 26;
    const rgb = dark ? "255,255,255" : "10,10,10";
    const shade = (k: number) => k === 0 ? `rgba(${rgb},.12)` : k < 4 ? `rgba(${rgb},.34)` : k < 8 ? `rgba(${rgb},.55)` : k < 15 ? `rgba(${rgb},.8)` : INK;
    let lastM = -1;
    days.forEach((x, i) => {
      const k = i + off, cx = gx + Math.floor(k / 7) * (cell + hg), cy = gy + (k % 7) * (cell + hg);
      const mo = +x.date.slice(5, 7) - 1;
      if (mo !== lastM && x.date.slice(8, 10) <= "07") { lastM = mo; T(MON[mo], cx, gy - 10, `500 17px ${SANS}`, SUBC); }
      g.fillStyle = shade(x.count); g.beginPath(); g.roundRect(cx, cy, cell, cell, Math.min(4, cell / 3)); g.fill();
    });
    y += heatH + sp;
  }
  linkLines.forEach((l, i) => { const p = fit(l, 500, 26, IW); T(l, M, y + 26 + i * 40, `500 ${p}px ${SANS}`, INK); });
  T(`${d.brand.toLowerCase()} wrapped`, W - M, H - (story ? 70 : 40), `700 22px ${SANS}`, SUBC, "0px", "right");
  return c;
}

const fontsReady = async () => { try { await document.fonts.load(`700 100px Switzer`); await document.fonts.load(`500 20px Switzer`); } catch {} };
export const toBlob = (c: HTMLCanvasElement) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("png"))), "image/png"));
const fileName = (d: ShareData, f: Format, t: string) => `${d.brand.toLowerCase()}-wrapped-${d.year}-${f}-${t}.png`;

export async function download(d: ShareData, format: Format, theme = "green") {
  await fontsReady();
  const blob = await toBlob(render(d, format, theme));
  const a = document.createElement("a"), url = URL.createObjectURL(blob);
  a.download = fileName(d, format, theme); a.href = url; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
export const canShareFiles = () => { try { const f = new File([""], "x.png", { type: "image/png" }); return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch { return false; } };
export async function share(d: ShareData, format: Format, url: string, theme = "green") {
  await fontsReady();
  const blob = await toBlob(render(d, format, theme));
  const file = new File([blob], fileName(d, format, theme), { type: "image/png" });
  await navigator.share({ files: [file], title: `${d.name} ${d.brand} Wrapped ${d.year}`, text: `My ${d.year} in code`, url });
}
export const SHARE = { render, download, share, fontsReady };
