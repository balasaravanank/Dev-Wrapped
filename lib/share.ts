// Share images drawn on a canvas, designed per format. Flat colour plus soft gradient wash, no dependencies.
export type Format = "story" | "post";
export const FORMATS: Record<Format, { label: string; hint: string; W: number; H: number }> = {
  story: { label: "Instagram Story", hint: "1080 x 1920", W: 1080, H: 1920 },
  post: { label: "LinkedIn post", hint: "1080 x 1350", W: 1080, H: 1350 },
};

const INK = "#0a0a0a";
const SANS = "Switzer, system-ui, sans-serif";
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Day = { date: string; count: number };
type Plat = { name: string; handle?: string; stats: string[][] };
export type ShareData = { brand: string; year: number; handle: string; name: string; total: string; totalLabel: string; days: Day[]; links: string[]; platforms: Plat[] };

export function render(d: ShareData, format: Format = "post"): HTMLCanvasElement {
  const { W, H } = FORMATS[format];
  const story = format === "story";
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const M = 80, IW = W - M * 2;

  // background: flat green plus soft gradient washes
  g.fillStyle = "#1ed760"; g.fillRect(0, 0, W, H);
  const wash = (x: number, y: number, r: number, col: string) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(1, "rgba(30,215,96,0)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };
  wash(W * 0.1, H * 0.06, W * 1.0, "rgba(205,255,225,.95)");
  wash(W * 1.0, H * 0.55, W * 0.95, "rgba(10,160,70,.75)");
  wash(W * 0.9, H * 0.04, W * 0.6, "rgba(235,255,214,.85)");
  wash(W * 0.05, H * 0.98, W * 0.8, "rgba(95,224,194,.7)");

  g.textBaseline = "alphabetic";
  const T = (s: string, x: number, y: number, font: string, col: string, ls = "0px", al: CanvasTextAlign = "left") => {
    g.font = font; g.fillStyle = col; (g as any).letterSpacing = ls; g.textAlign = al; g.fillText(s, x, y);
  };
  const fit = (s: string, wt: number, px: number, max: number) => { // largest size <= px that fits max
    let p = px; g.font = `${wt} ${p}px ${SANS}`; (g as any).letterSpacing = "0px";
    while (g.measureText(s).width > max && p > 12) { p -= 2; g.font = `${wt} ${p}px ${SANS}`; }
    return p;
  };
  const rr = (x: number, y: number, w: number, h: number, r: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

  // layout numbers per format
  const L = story
    ? { top: 200, nameY: 322, heroPx: 280, heroY: 650, labelY: 722, gridY: 790, region: 540, heatY: 1380, linksY: 1640 }
    : { top: 104, nameY: 214, heroPx: 210, heroY: 440, labelY: 494, gridY: 548, region: 372, heatY: 960, linksY: 1236 };
  const many = (d.platforms || []).length > 4;
  if (many && !story) Object.assign(L, { heroPx: 140, heroY: 350, labelY: 394, gridY: 430, region: 500 });
  const days = d.days || [];
  const hasHeat = days.length > 40;
  const region = hasHeat ? L.region : L.region + (story ? 250 : 200);

  // header
  T(`${d.brand} Wrapped ${d.year}`, M, L.top, `700 34px ${SANS}`, INK, "-0.5px");
  if (d.handle) T("@" + d.handle, W - M, L.top, `500 28px ${SANS}`, "rgba(10,10,10,.75)", "0px", "right");
  const np = fit(d.name, 700, story ? 76 : 64, IW);
  T(d.name, M, L.nameY, `700 ${np}px ${SANS}`, INK, "-2px");

  // hero number
  const hp = fit(d.total, 700, L.heroPx, IW + 12);
  T(d.total, M - 8, L.heroY, `700 ${hp}px ${SANS}`, INK, `${-Math.round(hp / 20)}px`);
  T(d.totalLabel, M, L.labelY, `700 ${story ? 44 : 38}px ${SANS}`, INK, "-1px");

  // platform blocks
  const plats = d.platforms || [];
  const n = Math.max(1, plats.length), cols = n === 1 ? 1 : 2, rows = Math.ceil(n / cols), gap = 18;
  const bw = (IW - gap * (cols - 1)) / cols, bh = Math.min(story ? 250 : 190, (region - gap * (rows - 1)) / rows);
  plats.forEach((p, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    // a lone last block in a two column grid spans the full width
    const full = cols === 2 && i === plats.length - 1 && plats.length % 2 === 1;
    const x = M + col * (bw + gap), y = L.gridY + row * (bh + gap), w = full ? IW : bw;
    rr(x, y, w, bh, 28, "rgba(255,255,255,.34)");
    T(p.name, x + 26, y + 46, `700 26px ${SANS}`, INK, "-0.3px");
    if (p.handle) T("@" + String(p.handle).replace(/^@/, ""), x + w - 26, y + 46, `500 21px ${SANS}`, "rgba(10,10,10,.65)", "0px", "right");
    const st = p.stats.slice(0, full || n === 1 ? 4 : 3), cw = (w - 52) / Math.max(1, st.length);
    const vpx = Math.min(story ? 64 : 54, Math.floor(bh - 96));
    st.forEach((s, k) => {
      const sx = x + 26 + k * cw, mw = cw - 12;
      const px = fit(s[0], 700, vpx, mw);
      T(s[0], sx, y + bh - 56, `700 ${px}px ${SANS}`, INK, "-1.5px");
      const lp = fit(s[1], 500, 20, mw);
      T(s[1], sx, y + bh - 24, `500 ${lp}px ${SANS}`, "rgba(10,10,10,.7)");
    });
  });

  // heatmap panel: grid sized to fill the panel width exactly
  if (hasHeat) {
    const off = new Date(days[0].date + "T00:00:00").getDay(), wk = Math.ceil((days.length + off) / 7);
    const pad = 28, hg = 4, cell = (IW - pad * 2 - hg * (wk - 1)) / wk;
    const gridH = 7 * cell + 6 * hg, ph = pad + 36 + 26 + gridH + pad;
    rr(M, L.heatY, IW, ph, 28, "rgba(255,255,255,.34)");
    const active = days.filter((x) => x.count > 0).length;
    T("Activity", M + pad, L.heatY + pad + 24, `700 26px ${SANS}`, INK, "-0.3px");
    T(`${active} active days`, M + IW - pad, L.heatY + pad + 24, `500 22px ${SANS}`, "rgba(10,10,10,.7)", "0px", "right");
    const gx = M + pad, gy = L.heatY + pad + 36 + 26;
    let lastM = -1;
    days.forEach((x, i) => {
      const k = i + off, cx = gx + Math.floor(k / 7) * (cell + hg), cy = gy + (k % 7) * (cell + hg), n2 = x.count;
      const mo = +x.date.slice(5, 7) - 1;
      if (mo !== lastM && x.date.slice(8, 10) <= "07") { lastM = mo; T(MON[mo], cx, gy - 10, `500 17px ${SANS}`, "rgba(10,10,10,.6)"); }
      g.fillStyle = n2 === 0 ? "rgba(10,10,10,.10)" : n2 < 4 ? "rgba(10,10,10,.32)" : n2 < 8 ? "rgba(10,10,10,.52)" : n2 < 15 ? "rgba(10,10,10,.78)" : INK;
      g.beginPath(); g.roundRect(cx, cy, cell, cell, Math.min(4, cell / 3)); g.fill();
    });
  }

  // links
  const links = d.links || [];
  const lines: string[] = [];
  let cur = "";
  links.forEach((l) => { const t = cur ? cur + "   \u00b7   " + l : l; g.font = `500 26px ${SANS}`; if (g.measureText(t).width > IW && cur) { lines.push(cur); cur = l; } else cur = t; });
  if (cur) lines.push(cur);
  lines.slice(0, 3).forEach((l, i) => { const p = fit(l, 500, 26, IW); T(l, M, L.linksY + i * 40, `500 ${p}px ${SANS}`, INK); });
  T(`${d.brand.toLowerCase()} wrapped`, W - M, story ? L.linksY + 120 : H - 52, `700 22px ${SANS}`, "rgba(10,10,10,.55)", "0px", "right");
  return c;
}

const fontsReady = async () => { try { await document.fonts.load(`700 100px Switzer`); await document.fonts.load(`500 20px Switzer`); } catch {} };
export const toBlob = (c: HTMLCanvasElement) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("png"))), "image/png"));
const fileName = (d: ShareData, f: Format) => `${d.brand.toLowerCase()}-wrapped-${d.year}-${f}.png`;

export async function download(d: ShareData, format: Format) {
  await fontsReady();
  const blob = await toBlob(render(d, format));
  const a = document.createElement("a"), url = URL.createObjectURL(blob);
  a.download = fileName(d, format); a.href = url; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
export const canShareFiles = () => { try { const f = new File([""], "x.png", { type: "image/png" }); return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch { return false; } };
export async function share(d: ShareData, format: Format, url: string) {
  await fontsReady();
  const blob = await toBlob(render(d, format));
  const file = new File([blob], fileName(d, format), { type: "image/png" });
  await navigator.share({ files: [file], title: `${d.name} ${d.brand} Wrapped ${d.year}`, text: `My ${d.year} in code`, url });
}
export const SHARE = { render, download, share, fontsReady };
