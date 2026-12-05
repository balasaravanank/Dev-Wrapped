// @ts-nocheck
// 1080x1080 share image drawn on a canvas. Flat colour, no dependencies.
  function render(d) {
    const S = 1080, M = 88, c = document.createElement("canvas");
    c.width = c.height = S; const g = c.getContext("2d");
    const BG = "#1ed760", INK = "#0a0a0a", sans = "Switzer, system-ui, sans-serif";
    g.fillStyle = BG; g.fillRect(0, 0, S, S);
    const wash = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, S, S); };
    wash(S * .15, S * .12, S * .75, "rgba(205,255,225,.95)"); wash(S * .95, S * .95, S * .8, "rgba(14,154,65,.85)"); wash(S * .75, S * .05, S * .5, "rgba(233,255,214,.8)"); wash(S * .1, S * .95, S * .5, "rgba(95,224,194,.6)");
    g.textBaseline = "alphabetic";
    const T = (s, x, y, font, col, ls, al) => { g.font = font; g.fillStyle = col; g.letterSpacing = ls || "0px"; g.textAlign = al || "left"; g.fillText(s, x, y); };
    const fit = (s, font, max) => { let px = +font.match(/(\d+)px/)[1]; g.font = font; while (g.measureText(s).width > max && px > 20) { px -= 2; font = font.replace(/\d+px/, px + "px"); g.font = font; } return font; };
    T(d.brand + " Wrapped " + d.year, M, M + 14, "700 32px " + sans, INK, "-0.5px");
    if (d.handle) T("@" + d.handle, S - M, M + 14, "500 26px " + sans, INK, "0px", "right");
    T(d.name, M, 230, fit(d.name, "700 44px " + sans, S - M * 2), INK, "-1px");
    const big = String(d.total), bf = fit(big, "700 300px " + sans, S - M * 2 + 10);
    T(big, M - 10, 500, bf, INK, "-14px");
    T(d.totalLabel, M, 568, "700 44px " + sans, INK, "-1px");
    g.fillStyle = INK; g.fillRect(M, 630, S - M * 2, 3);
    const stats = d.stats || [], colW = (S - M * 2) / Math.max(1, stats.length);
    stats.forEach((s, i) => { const x = M + i * colW; T(s[0], x, 716, fit(s[0], "700 66px " + sans, colW - 16), INK, "-2px"); T(s[1], x, 754, fit(s[1], "500 23px " + sans, colW - 14), "rgba(10,10,10,.7)"); });
    const days = d.days || [];
    if (days.length > 40) {
      const off = new Date(days[0].date + "T00:00:00").getDay(), cols = Math.ceil((days.length + off) / 7);
      const gap = 4, cell = Math.floor((S - M * 2 - gap * (cols - 1)) / cols), hy = 826;
      days.forEach((x, i) => { const k = i + off, n = x.count; g.fillStyle = n === 0 ? "rgba(10,10,10,.12)" : n < 4 ? "rgba(10,10,10,.32)" : n < 8 ? "rgba(10,10,10,.55)" : n < 15 ? "rgba(10,10,10,.8)" : INK; g.beginPath(); g.roundRect(M + Math.floor(k / 7) * (cell + gap), hy + (k % 7) * (cell + gap), cell, cell, 3); g.fill(); });
    } else {


      g.fillStyle = "rgba(10,10,10,.14)"; g.beginPath(); g.roundRect(M + 330, 850, 300, 100, 50); g.fill();
    }
    const links = (d.links || []).slice(0, 4), lines = [links.slice(0, 2).join("   \u00b7   "), links.slice(2).join("   \u00b7   ")].filter(Boolean);
    lines.forEach((l, i) => T(l, M, S - 48 - (lines.length - 1 - i) * 34, fit(l, "500 24px " + sans, S - M * 2), INK));
    return c;
  }
  async function download(d) {
    try { await document.fonts.load("700 100px Switzer"); await document.fonts.load("500 20px Switzer"); } catch (e) {}
    const c = render(d), a = document.createElement("a");
    a.download = d.brand.toLowerCase() + "-wrapped-" + d.year + ".png"; a.href = c.toDataURL("image/png"); a.click();
  }
export const SHARE = { render, download };
