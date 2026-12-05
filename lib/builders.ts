// @ts-nocheck
import { loadGitHub, loadLeetCode, loadCodeforces, loadGitLab, loadStackOverflow, loadHuggingFace, loadHackTheBox, wErr } from "./data";
import { CFG } from "./config";
export { loadGitHub, loadLeetCode, loadCodeforces, loadGitLab, loadStackOverflow, loadHuggingFace, loadHackTheBox, wErr };
const BRAND_ = CFG.brand || "Dev";
export const BRAND = BRAND_;
export const YEAR = CFG.year || new Date().getFullYear();
export const NOWY = new Date().getFullYear();
export const isStatic = () => typeof location !== "undefined" && !!new URLSearchParams(location.search).get("static");
const STATIC = isStatic();
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const fmt = n => Number(n).toLocaleString("en-US");
export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const D = iso => new Date(iso.slice(0, 10) + "T00:00:00");
const md = iso => { const d = D(iso); return MONL[d.getMonth()] + " " + d.getDate(); };
const mdShort = iso => { const d = D(iso); return MON[d.getMonth()] + " " + d.getDate(); };
const range = (a, b) => { const x = D(a), y = D(b); return x.getMonth() === y.getMonth() ? MONL[x.getMonth()] + " " + x.getDate() + " to " + y.getDate() : md(a) + " to " + md(b); };
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
const join = a => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

// ---------- platforms and input parsing ----------
const pick = (re, valid) => s => { s = (s || "").trim().replace(/^@/, ""); if (!s) return ""; const m = s.match(re); const v = (m ? m[1] : s).replace(/\/+$/, ""); return valid.test(v) ? v : null; };
export const PF = [
  { k: "gh", name: "GitHub", ph: "octocat", ex: "octocat or github.com/octocat", parse: pick(/github\.com\/([^\/?#\s]+)/i, /^[A-Za-z0-9-]{1,39}$/), url: h => "https://github.com/" + h, short: h => "github.com/" + h },
  { k: "lc", name: "LeetCode", ph: "username", ex: "leetcode.com/u/username", parse: pick(/leetcode\.(?:com|cn)\/(?:u\/)?([^\/?#\s]+)/i, /^[A-Za-z0-9_.-]{1,40}$/), url: h => "https://leetcode.com/u/" + h, short: h => "leetcode.com/u/" + h },
  { k: "cf", name: "Codeforces", ph: "handle", ex: "tourist or codeforces.com/profile/tourist", parse: pick(/codeforces\.com\/profile\/([^\/?#\s]+)/i, /^[A-Za-z0-9_.-]{3,40}$/), url: h => "https://codeforces.com/profile/" + h, short: h => "codeforces.com/profile/" + h },
  { k: "gl", name: "GitLab", ph: "username", ex: "gitlab.com/username", parse: pick(/gitlab\.com\/([^\/?#\s]+)/i, /^[A-Za-z0-9_.-]{1,100}$/), url: h => "https://gitlab.com/" + h, short: h => "gitlab.com/" + h },
  { k: "so", name: "Stack Overflow", ph: "profile link or user ID", ex: "stackoverflow.com/users/22656/jon-skeet", parse: pick(/stack(?:overflow|exchange)\.com\/users\/(\d+)/i, /^\d{1,10}$/), url: h => "https://stackoverflow.com/users/" + h, short: h => "stackoverflow.com/users/" + h },
  { k: "hf", name: "Hugging Face", ph: "username", ex: "huggingface.co/username", parse: pick(/huggingface\.co\/([^\/?#\s]+)/i, /^[A-Za-z0-9_.-]{1,96}$/), url: h => "https://huggingface.co/" + h, short: h => "huggingface.co/" + h },
  { k: "htb", name: "Hack The Box", ph: "profile link or ID", ex: "app.hackthebox.com/users/1840809", parse: pick(/hackthebox\.com\/(?:users|profile)\/(\d+)/i, /^\d{1,9}$/), url: h => "https://app.hackthebox.com/users/" + h, short: h => "hackthebox.com/users/" + h }
];
export const PFK = Object.fromEntries(PF.map(p => [p.k, p]));
export function readInputs(qs) {
  const o = {};
  PF.forEach(p => { const raw = qs.get(p.k) || (p.k === "gh" ? qs.get("u") : "") || ""; const v = p.parse(raw); if (v) o[p.k] = v; });
  return o;
}
export const yearFrom = qs => { const y = +qs.get("y"); return y >= 2010 && y <= NOWY ? y : YEAR; };
export function buildURL(inputs, year) {
  const p = new URLSearchParams();
  PF.forEach(pl => { if (inputs[pl.k]) p.set(pl.k, inputs[pl.k]); });
  if (year !== YEAR) p.set("y", year);
  if (isStatic()) p.set("static", "1");
  return "/?" + p.toString();
}
export const isDemo = (k, v) => { const d = k === "gh" ? CFG.github : k === "lc" ? CFG.leetcode : ""; return !!v && !!d && d.toLowerCase() === v.toLowerCase(); };

// ---------- visual kit ----------
export const COL = {
  green: "--bg:#1ed760;--fg:#0a0a0a;--acc:#0a0a0a", black: "--bg:#0a0a0a;--fg:#ffffff;--acc:#1ed760", orange: "--bg:#ff6a2b;--fg:#0a0a0a;--acc:#0a0a0a",
  lav: "--bg:#c9b6ff;--fg:#1a0b3f;--acc:#1a0b3f", blue: "--bg:#2f4bff;--fg:#ffffff;--acc:#ffffff", pink: "--bg:#ff9acb;--fg:#2b0a1c;--acc:#2b0a1c",
  yellow: "--bg:#ffd60a;--fg:#0a0a0a;--acc:#0a0a0a", cream: "--bg:#f3f0e7;--fg:#0a0a0a;--acc:#0a0a0a"
};
export const BG = { green: "#1ed760", black: "#0a0a0a", orange: "#ff6a2b", lav: "#c9b6ff", blue: "#2f4bff", pink: "#ff9acb", yellow: "#ffd60a", cream: "#f3f0e7" };
export const CYCLE = ["black", "orange", "lav", "blue", "pink", "yellow", "cream"];


// Live mesh background. Colours: 4 base blobs + 2 crossfading accent blobs. No textures, clean backgrounds only.
// Everything animates with transform or opacity only and pauses when the chapter is off screen.
const MESH = {
  green: ["#b9ffd2", "#0fae4b", "#eaffd8", "#5fe0c2", "#d8ffb0", "#12b890", "lt"],
  black: ["#12315a", "#2b1458", "#0c4a4f", "#3a1d5e", "#0f4f8a", "#6a2a9a", "dk"],
  orange: ["#ffd0a8", "#ff7a3d", "#ffb3c7", "#ffe9b0", "#ffc6c0", "#ff4f6a", "lt"],
  lav: ["#ffffff", "#a58cff", "#ffc2e0", "#bfe3ff", "#ffe6f7", "#7f6bff", "lt"],
  blue: ["#5a73ff", "#0b1a8c", "#7a5cff", "#0a2a6b", "#2a7bff", "#4a2a9a", "dk"],
  pink: ["#ffe6f1", "#ff7fb9", "#ffd6a5", "#d9c2ff", "#fff0d8", "#ff5f9a", "lt"],
  yellow: ["#fff6b0", "#ffb23d", "#ffd1e0", "#ffffff", "#ffe8b0", "#ff8a3d", "lt"],
  cream: ["#ffffff", "#ffd2b8", "#cfe3ff", "#f5d9ff", "#fff0e0", "#ffc0d8", "lt"]
};
const mesh = (key, flip) => {
  const m = MESH[key] || MESH.green;
  const vars = m.slice(0, 6).map((c, k) => `--m${k + 1}:${c}`).join(";");
  return `<div class="mesh ${m[6]}${flip ? " flip" : ""}" style="${vars}" aria-hidden="true"><i class="b b1"></i><i class="b b2"></i><i class="b b3"></i><i class="b b4"></i><i class="b b5"></i><i class="b b6"></i></div>`;
};
export const shapes = (key, flip) => mesh(key, flip);
export const L = a => a.map((t, i) => `<span class="ln"><span style="--i:${i}">${t}</span></span>`).join("");
// odometer numeral: each digit is a column that rolls into place (transform only)
export const N = (v, cls) => {
  const s = String(v);
  const inner = [...s].map((c, k) => /\d/.test(c) ? `<span class="dg"><span class="col" style="--d:${c};--i:${k}">${"01234567890123456789".replace(/\d/g, x => `<i>${x}</i>`)}</span></span>` : `<span class="cr">${esc(c)}</span>`).join("");
  return `<span class="num ${cls == null ? (s.length > 6 ? "n sm" : "n") : cls}" role="img" aria-label="${esc(s)}">${inner}</span>`;
};
let chN = 0;
const K = label => `<p class="kicker rv"><b>%N%</b>${label}</p>`;
const sub = h => `<p class="sub rv">${h}</p>`;

// ---------- chart builders ----------
const lvl = n => n === 0 ? 0 : n < 4 ? 1 : n < 8 ? 2 : n < 15 ? 3 : 4;
function fullYear(days, year) {
  const m = {}; days.forEach(d => m[d.date] = d.count);
  const out = [], d = new Date(year, 0, 1);
  while (d.getFullYear() === year) { const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; out.push({ date: iso, count: m[iso] || 0 }); d.setDate(d.getDate() + 1); }
  return out;
}
const mkHeat = (days, cls, year) => {
  const off = D(days[0].date).getDay(), cols = Math.ceil((days.length + off) / 7), C = 12, G = 3, LBL = 16;
  let cells = "", mlab = "", lastM = -1;
  days.forEach((d, i) => {
    const k = i + off, x = Math.floor(k / 7) * (C + G), y = (k % 7) * (C + G) + LBL;
    cells += `<rect class="l${lvl(d.count)}" style="--c:${Math.floor(k / 7)}" x="${x}" y="${y}" width="${C}" height="${C}" rx="2.5"><title>${esc(mdShort(d.date))}: ${d.count}</title></rect>`;
    const m = D(d.date).getMonth();
    if (m !== lastM && (D(d.date).getDate() <= 7 || i === 0)) { mlab += `<text class="m" x="${x}" y="9">${MON[m]}</text>`; lastM = m; }
  });
  return `<svg class="heat ${cls}" viewBox="0 0 ${cols * (C + G) - G} ${7 * (C + G) - G + LBL}" role="img" aria-label="Daily activity in ${year}">${mlab}${cells}</svg>`;
};
const heatBoth = (days, year) => {
  const h1 = days.filter(d => +d.date.slice(5, 7) <= 6), h2 = days.filter(d => +d.date.slice(5, 7) > 6);
  return mkHeat(days, "wideheat", year) + (h2.length ? `<div class="halves">${mkHeat(h1, "", year)}${mkHeat(h2, "", year)}</div>` : "");
};
function mkMonthly(months, label) {
  const mx = Math.max(...months), peak = months.indexOf(mx), top = Math.max(10, Math.ceil(mx / 10) * 10);
  const BW = 28, BG = 20, BH = 170, X0 = 30, w = X0 + 12 * (BW + BG) - BG;
  let s = "";
  [0, .5, 1].forEach(f => { const y = 24 + BH - BH * f; s += `<line class="grid" x1="${X0}" x2="${w}" y1="${y}" y2="${y}"/><text class="tick" x="0" y="${y + 4}">${Math.round(top * f)}</text>`; });
  months.forEach((v, i) => { const h = Math.max(2, v / top * BH); s += `<rect class="bar${i === peak ? " peak" : ""}" style="--c:${i}" x="${X0 + i * (BW + BG)}" y="${24 + BH - h}" width="${BW}" height="${h}" rx="4"><title>${MONL[i]}: ${v}</title></rect>`; });
  months.forEach((v, i) => { s += `<text class="tick" x="${X0 + i * (BW + BG) + BW / 2}" y="${24 + BH + 22}" text-anchor="middle">${MON[i]}</text>`; });
  s += `<text class="val" x="${X0 + peak * (BW + BG) + BW / 2}" y="${24 + BH - mx / top * BH - 8}" text-anchor="middle">${mx}</text>`;
  return { svg: `<svg class="chart" viewBox="0 0 ${w} ${24 + BH + 34}" role="img" aria-label="${esc(label)}">${s}</svg>`, peak };
}
const rowsBars = (items, hiIdx) => { const mx = Math.max(1, ...items.map(i => i.v)); return items.map((it, i) => `<div class="row"><span class="k" style="${i === hiIdx ? "font-weight:700" : ""}">${esc(it.k)}</span><span class="track"><span class="fill${i === hiIdx ? " hi" : ""}" style="--w:${(it.v / mx * 100).toFixed(1)}%"></span></span><span class="v num">${fmt(it.v)}</span></div>`).join(""); };
const tiles = items => `<div class="stats">${items.map(([v, k]) => `<div class="stat"><div class="v num">${esc(v)}</div><div class="k">${esc(k)}</div></div>`).join("")}</div>`;
const note = t => `<p class="note">${t}</p>`;
const card = (title, side, body, extra) => `<div class="card rv"${extra || ""}><h3>${title}<span>${side || ""}</span></h3>${body}</div>`;
const ch2 = (left, right, wide) => `<div class="ch-in two${wide ? " wide-r" : ""}"><div>${left}</div><div class="rcol">${right}</div></div>`;

// ---------- chapter builders per platform ----------
function githubChapters(gh, lc0, year) {
  const out = [];
  const peakM = gh.months.indexOf(Math.max(...gh.months));
  const maxD = gh.weekday.indexOf(Math.max(...gh.weekday));
  if (gh.hasCal && gh.total > 0) {
    out.push(["Contributions", `<div class="ch-in"><div>${K("GitHub contributions")}<h2 class="d l">${L([N(fmt(gh.total)), "contributions."])}</h2>${sub(`Across <b>${plural(gh.repoCount, "repository").replace("repositorys", "repositories")}</b> on <b>${plural(gh.activeDays, "different day")}</b>.`)}</div>${card("Daily contributions", year, heatBoth(fullYear(gh.days, year), year), ' style="margin-top:8px"')}</div>`]);
    const mo = mkMonthly(gh.months, "Contributions per month");
    out.push(["Peak month", ch2(`${K("Peak month")}<h2 class="d l">${L([MONL[peakM] + ".", N(gh.months[peakM])])}</h2>${sub(`${MONL[peakM]} had the most contributions of any month, ${gh.months[peakM]} of ${fmt(gh.total)}.`)}`, card("Contributions by month", year, mo.svg))]);
    const bd = gh.busiest ? DOW[(D(gh.busiest.date).getDay() + 6) % 7] : "";
    out.push(["Best day", ch2(`${K("Best day and week")}<h2 class="d l">${L([gh.busiest ? mdShort(gh.busiest.date) + "." : "", gh.busiest ? N(gh.busiest.count) : ""])}</h2>${sub(`${gh.busiest.count} contributions in one day, the most this year. It was a ${bd}.${gh.bestWeek ? ` The best week was <b>${range(gh.bestWeek.start, gh.bestWeek.end)}</b> with ${gh.bestWeek.count}.` : ""}`)}`, card("By weekday", `${DOW[maxD]} leads with ${gh.weekday[maxD]}`, `<div class="rows">${rowsBars(gh.weekday.map((v, i) => ({ k: DOW[i], v })), maxD)}</div>`))]);
  }
  const h1 = gh.langShift?.h1 || {}, h2 = gh.langShift?.h2 || {};
  const langs = [...new Set([...Object.keys(h1), ...Object.keys(h2)])].map(n => ({ n, a: h1[n] || 0, b: h2[n] || 0 })).sort((x, y) => (y.a + y.b) - (x.a + x.b)).slice(0, 6);
  if (langs.length) {
    const maxL = Math.max(1, ...langs.map(l => Math.max(l.a, l.b)));
    const gain = [...langs].sort((x, y) => (y.b - y.a) - (x.b - x.a))[0], top = gh.langList[0];
    const lr = langs.map((l, i) => `<div class="row lang"><span class="k">${esc(l.n)}</span><div class="pair"><div class="pr"><span class="track"><span class="fill" style="--c:${i};--w:${l.a / maxL * 100}%"></span></span><span class="num">${l.a}</span></div><div class="pr"><span class="track"><span class="fill hi" style="--c:${i};--w:${l.b / maxL * 100}%"></span></span><span class="num">${l.b}</span></div></div></div>`).join("");
    const shift = gain && gain.b > gain.a;
    out.push(["Stack", ch2(`${K("Stack")}<h2 class="d l">${L(shift ? [esc(gain.n), N(`${gain.a} to ${gain.b}`)] : [esc(top.name), N(top.n)])}</h2>${sub(`${shift ? `Repositories in ${esc(gain.n)}, first half of the year versus the second. ` : ""}${top ? `${esc(top.name)} is the base with ${top.n} ${top.n === 1 ? "repository" : "repositories"}.` : ""}`)}`,
      card("Repositories by language", `<span class="key"><span><i style="background:color-mix(in srgb,var(--fg) 36%,var(--bg))"></i>Jan to Jun</span><span><i style="background:var(--fg)"></i>Jul to Dec</span></span>`, `<div class="rows">${lr}</div>${note("Each repository is counted in the half-year it was last pushed to.")}`), true)]);
  }
  if (gh.oss.length) {
    const merged = gh.oss.filter(p => p.state === "merged").length;
    const sorted = [...gh.oss].sort((a, b) => b.created.localeCompare(a.created)), first = sorted[sorted.length - 1];
    const repos = new Set(gh.oss.map(p => p.repo)).size;
    const rows = sorted.map(p => `<li class="pr-i"><span class="repo">${esc(p.repo)}</span><span class="badge ${esc(p.state)}">${esc(cap(p.state))}<span class="dt">${esc(mdShort(p.created))}</span></span><a class="t" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a></li>`).join("");
    out.push(["Open source", ch2(`${K("Open source")}<h2 class="d l">${L([N(gh.oss.length), gh.oss.length === 1 ? "pull request." : "pull requests."])}</h2>${sub(`To ${plural(repos, "other project")}${merged ? `, <b>${merged} merged</b>` : ""}. Opened between ${md(first.created)} and ${md(sorted[0].created)}.`)}`, card("Pull requests", "Newest first", `<ul class="list">${rows}</ul>${gh.oss.length >= 100 ? note("Showing the latest 100.") : ""}`), true)]);
  }
  if (gh.topRepos.length) {
    const rows = gh.topRepos.map(r => `<li class="repo-i"><a class="n" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a><span class="meta">${r.lang ? `<span><i class="ld"></i>${esc(r.lang)}</span>` : ""}<span class="num">${r.stars} ${r.stars === 1 ? "star" : "stars"}</span></span>${r.desc ? `<p class="dsc">${esc(r.desc.length > 150 ? r.desc.slice(0, 147).trim() + "..." : r.desc)}</p>` : ""}</li>`).join("");
    out.push(["Projects", ch2(`${K("Projects")}<h2 class="d l">${L(["Built", "this year."])}</h2>${sub(`${plural(gh.repoCount, "repository").replace("repositorys", "repositories")} pushed to in ${year}. ${gh.topRepos.length === 1 ? "This one has" : `These ${gh.topRepos.length} have`} the most stars.`)}`, card("Selected repositories", "by stars", `<ul class="list">${rows}</ul>`, ' style="--surface:#fff"'), true)]);
  }
  return out;
}

function leetChapter(lc, year) {
  const tot = lc.solved || 0, med = Math.round(lc.medium / tot * 100);
  const pct = v => Math.max(0, v / tot * 100).toFixed(2) + "%";
  const dr = (k, v, t, c) => `<div class="row"><span class="k">${k}</span><span class="track"><span class="fill hi" style="--c:${c};--w:${t ? Math.max(1.5, v / t * 100) : 0}%"></span></span><span class="v num">${v} <small>/ ${fmt(t)}</small></span></div>`;
  const jan1 = new Date(year, 0, 1).getTime(), end = year === NOWY ? Date.now() : new Date(year, 11, 31).getTime();
  const weekly = Array(Math.floor((end - jan1) / 6048e5) + 1).fill(0); let subs = 0;
  Object.entries(lc.calendar || {}).forEach(([t, n]) => { const d = new Date(+t * 1000); if (d.getFullYear() !== year) return; const w = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - jan1) / 6048e5); if (weekly[w] !== undefined) { weekly[w] += n; subs += n; } });
  const wmx = Math.max(1, ...weekly), WB = 9, WG = 4, WH = 110, ww = weekly.length * (WB + WG) - WG;
  const wk = `<svg class="chart" viewBox="0 0 ${ww} ${WH}" role="img" aria-label="Submissions per week">${weekly.map((v, i) => { const h = v ? Math.max(3, v / wmx * WH) : 2; return `<rect class="bar${v === wmx && v ? " peak" : ""}" style="--c:${Math.min(i, 40) / 3}" x="${i * (WB + WG)}" y="${WH - h}" width="${WB}" height="${h}" rx="2"><title>Week ${i + 1}: ${v}</title></rect>`; }).join("")}</svg>`;
  return ["LeetCode", ch2(`${K("LeetCode")}<h2 class="d l">${L([N(tot), tot === 1 ? "problem solved." : "problems solved."])}</h2>${sub(`<b>${med}% Medium</b>${lc.hard ? `, ${lc.hard} Hard` : ""}.${lc.activeDays ? ` Active on ${plural(lc.activeDays, "day")} in ${year}, longest streak ${plural(lc.bestStreak, "day")}.` : ""}`)}`,
    `<div class="card rv"><h3>Difficulty<span>solved / total on LeetCode</span></h3><div class="seg"><i class="s1" style="--w:${pct(lc.easy)}"></i><i class="s2" style="--w:${pct(lc.medium)}"></i><i class="s3" style="--w:${pct(lc.hard)}"></i></div><div class="rows">${dr("Easy", lc.easy, lc.totalEasy, 0)}${dr("Medium", lc.medium, lc.totalMedium, 1)}${dr("Hard", lc.hard, lc.totalHard, 2)}</div></div>${subs ? card("Submissions per week", `${fmt(subs)} in ${year}`, wk) : ""}`)];
}

function cfChapter(cf, year) {
  const rated = cf.rating != null;
  const pts = cf.contests;
  let chart = "";
  if (pts.length >= 2) {
    const W = 600, H = 200, P = 34, vals = pts.map(p => p.newRating), mn = Math.floor((Math.min(...vals, pts[0].oldRating) - 40) / 100) * 100, mx = Math.ceil((Math.max(...vals) + 40) / 100) * 100;
    const t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1;
    const X = p => P + (t1 === t0 ? 0 : (p.t - t0) / (t1 - t0)) * (W - P - 8), Y = v => 10 + (1 - (v - mn) / (mx - mn)) * (H - 40);
    const path = pts.map((p, i) => (i ? "L" : "M") + X(p).toFixed(1) + " " + Y(p.newRating).toFixed(1)).join(" ");
    const best = pts.reduce((a, p) => p.newRating > a.newRating ? p : a, pts[0]);
    let g = ""; [mn, (mn + mx) / 2, mx].forEach(v => { g += `<line class="grid" x1="${P}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tick" x="0" y="${Y(v) + 4}">${Math.round(v)}</text>`; });
    chart = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rating over ${year}">${g}<path class="line" pathLength="1" d="${path}"/>${pts.map(p => `<circle class="dot" cx="${X(p).toFixed(1)}" cy="${Y(p.newRating).toFixed(1)}" r="${p === best ? 6 : 3.5}"><title>${esc(p.name)}: ${p.newRating}</title></circle>`).join("")}<text class="val" x="${X(best)}" y="${Y(best.newRating) - 12}" text-anchor="middle">${best.newRating}</text></svg>`;
  }
  const head = rated ? [N(cf.rating), cf.rank ? cap(cf.rank) + "." : "rating."] : [N(cf.solved), cf.solved === 1 ? "problem solved." : "problems solved."];
  const s1 = rated ? `Peak rating ${cf.maxRating}${cf.maxRank ? " (" + esc(cf.maxRank) + ")" : ""}. ${cf.contests.length ? `${plural(cf.contests.length, "rated contest")} in ${year}, ${cf.delta >= 0 ? "+" : ""}${cf.delta} rating.` : `No rated contests in ${year}.`} ` : "";
  const s2 = `${plural(cf.solved, "problem")} solved in ${year}${cf.hardest ? `, hardest rated ${cf.hardest}` : ""}.`;
  const bk = cf.buckets.filter(b => b.n).length ? card("Solved by problem rating", year, `<div class="rows">${rowsBars(cf.buckets.map(b => ({ k: b.k, v: b.n })), cf.buckets.reduce((a, b, i, arr) => b.n > arr[a].n ? i : a, 0))}</div>`) : "";
  return ["Codeforces", ch2(`${K("Codeforces")}<h2 class="d l">${L(head)}</h2>${sub(s1 + s2)}`,
    `${chart ? card("Rating by contest", year, chart) : ""}${tiles([[fmt(cf.solved), "Solved"], [fmt(cf.submissions), "Submissions"], [fmt(cf.activeDays), "Active days"], [cf.hardest ? String(cf.hardest) : "-", "Hardest solved"]])}${bk}${cf.capped ? note("Based on the latest 3,000 submissions.") : ""}`)];
}

function glChapter(gl, year) {
  const mo = mkMonthly(gl.months, "GitLab events per month");
  const tops = gl.top.length ? card("Active projects", "by stars", `<ul class="list">${gl.top.map(r => `<li class="repo-i"><a class="n" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a><span class="meta"><span class="num">${r.stars} ${r.stars === 1 ? "star" : "stars"}</span></span>${r.desc ? `<p class="dsc">${esc(r.desc.length > 120 ? r.desc.slice(0, 117).trim() + "..." : r.desc)}</p>` : ""}</li>`).join("")}</ul>`) : "";
  return ["GitLab", ch2(`${K("GitLab")}<h2 class="d l">${L([N(fmt(gl.total)), "contributions."])}</h2>${sub(`On <b>${plural(gl.activeDays, "day")}</b> across ${plural(gl.projectCount, "project")}. ${fmt(gl.commits)} commits pushed, ${gl.mrs} merge requests opened, ${gl.issues} issues opened.`)}`,
    `${card("Contributions by month", year, mo.svg + note(`Counted from public GitLab events${gl.capped ? ", latest 500 only" : ""}.`))}${tops}`)];
}

function soChapter(so) {
  const mx = Math.max(1, ...so.tags.map(t => t.answers));
  const tg = so.tags.length ? card("Top tags", "answers", `<div class="rows">${so.tags.map((t, i) => `<div class="row"><span class="k">${esc(t.name)}</span><span class="track"><span class="fill hi" style="--c:${i};--w:${t.answers / mx * 100}%"></span></span><span class="v num">${fmt(t.answers)}</span></div>`).join("")}</div>`) : "";
  return ["Stack Overflow", ch2(`${K("Stack Overflow")}<h2 class="d l">${L([N(fmt(so.reputation)), "reputation."])}</h2>${sub(`${so.gold} gold, ${so.silver} silver and ${so.bronze} bronze badges. ${so.repYear >= 0 ? "+" : ""}${fmt(so.repYear)} reputation in the past year${so.acceptRate != null ? `, ${so.acceptRate}% accept rate` : ""}.`)}`,
    `${tiles([[fmt(so.reputation), "Reputation, all time"], [(so.repYear >= 0 ? "+" : "") + fmt(so.repYear), "Past 365 days"], [`${so.gold} / ${so.silver} / ${so.bronze}`, "Gold, silver, bronze"], [new Date(so.since * 1000).getFullYear(), "Member since"]])}${tg}`)];
}

function htbChapter(h, year) {
  const own = h.systemOwns + h.userOwns;
  const lead = own ? [N(fmt(own)), own === 1 ? "own." : "owns."] : [h.rank || "Hacker", "rank."];
  const badges = h.badges.length ? card("Latest badges", `${h.badgeCount} total`, `<ul class="list">${h.badges.map(x => `<li class="repo-i"><span class="n">${esc(x.name)}</span><span class="meta"><span class="num">${esc((x.at || "").slice(0, 10))}</span></span></li>`).join("")}</ul>`) : "";
  return ["Hack The Box", ch2(`${K("Hack The Box")}<h2 class="d l">${L(lead)}</h2>${sub(`${plural(h.systemOwns, "system own")} and ${plural(h.userOwns, "user own")}${h.challenges != null ? `, ${plural(h.challenges, "challenge")} solved` : ""}. Rank: ${esc(h.rank || "none yet")}${h.team ? `, team ${esc(h.team)}` : ""}.`)}`,
    `${tiles([[h.ranking ? "#" + fmt(h.ranking) : "n/a", "Global rank"], [fmt(h.points), "Points"], [fmt(h.respects), "Respects"], [fmt(h.bloods), "Bloods"]])}${badges}${note("All-time totals from the public profile. Hack The Box does not publish yearly numbers.")}`)];
}
function hfChapter(hf, year) {
  const lead = hf.models ? [N(fmt(hf.models)), hf.models === 1 ? "model." : "models."] : hf.spaces ? [N(fmt(hf.spaces)), hf.spaces === 1 ? "space." : "spaces."] : [N(fmt(hf.datasets)), hf.datasets === 1 ? "dataset." : "datasets."];
  const top = hf.top.length ? card("Most downloaded models", "all time", `<ul class="list">${hf.top.map(m => `<li class="repo-i"><a class="n" href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.id.split("/").pop())}</a><span class="meta"><span class="num">${fmt(m.downloads)} downloads</span><span class="num">${fmt(m.likes)} likes</span></span></li>`).join("")}</ul>`) : "";
  return ["Hugging Face", ch2(`${K("Hugging Face")}<h2 class="d l">${L(lead)}</h2>${sub(`${plural(hf.datasets, "dataset")} and ${plural(hf.spaces, "space")}. ${plural(hf.followers, "follower")}${hf.downloads ? `, ${fmt(hf.downloads)} total model downloads` : ""}.${hf.hasCreated && hf.newThisYear ? ` ${hf.newThisYear} of the models are new in ${year}.` : ""}`)}`,
    `${tiles([[fmt(hf.models), "Models"], [fmt(hf.datasets), "Datasets"], [fmt(hf.spaces), "Spaces"], [fmt(hf.followers), "Followers"]])}${top}${note("Counts are all-time and public.")}`)];
}

// ---------- screens ----------
export const errText = (p, e, h, yr) => {
  if (e.code === "notfound") return `We couldn't find "${h}" on ${p.name}. Check the spelling${p.k === "so" ? " or use the number from your profile link" : ""}.`;
  if (e.code === "ratelimit") return `${p.name} is limiting requests right now.${e.minutes ? ` Try again in about ${e.minutes} minute${e.minutes === 1 ? "" : "s"}.` : " Try again in a few minutes."}`;
  if (e.code === "network") return `We couldn't reach ${p.name}. Check your connection and try again.`;
  if (e.code === "org") return `"${h}" is an organization. Wrapped needs a personal ${p.name} account.`;
  if (e.code === "empty") return `${p.name} has no public activity for ${yr}.`;
  return `${p.name} didn't respond properly. Try again in a moment.`;
};


export function buildStory(inputs, R, errs, yr) {
  const gh = R.gh, lc = R.lc, cf = R.cf, gl = R.gl, so = R.so, hf = R.hf, htb = R.htb;
  const demoName = isDemo("gh", inputs.gh) && CFG.name;
  const name = demoName || gh?.profile.name || (cf && cf.handle) || gl?.name || so?.name || hf?.name || inputs.lc || (htb && htb.name) || "Your";
  const have = PF.filter(p => R[p.k]);
  const lastDay = yr === NOWY ? new Date().toISOString().slice(0, 10) : yr + "-12-31";
  const asOf = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  

  // chapters
  const mids = [];
  if (gh) mids.push(...githubChapters(gh, lc, yr));
  if (lc) mids.push(leetChapter(lc, yr));
  if (cf) mids.push(cfChapter(cf, yr));
  if (gl) mids.push(glChapter(gl, yr));
  if (so) mids.push(soChapter(so));
  if (hf) mids.push(hfChapter(hf, yr));
  if (htb) mids.push(htbChapter(htb, yr));

  // share data: first fact becomes the big number, the next four fill the columns
  const facts = {
    gh: gh && [gh.hasCal && gh.total ? [fmt(gh.total), `contributions in ${yr}`] : null, [fmt(gh.repoCount), "repositories"], gh.oss.length ? [String(gh.oss.length), "open source PRs"] : null, gh.activeDays ? [String(gh.activeDays), "active days"] : null].filter(Boolean),
    cf: cf && [cf.rating != null ? [String(cf.rating), "Codeforces rating"] : [String(cf.solved), "Codeforces solved"], cf.rating != null && cf.solved ? [String(cf.solved), "CF problems solved"] : null].filter(Boolean),
    lc: lc && [[String(lc.solved), "LeetCode solved"]],
    gl: gl && [[fmt(gl.total), "GitLab contributions"]],
    so: so && [[fmt(so.reputation), "Stack Overflow rep"]],
    hf: hf && [[fmt(hf.models || hf.datasets || hf.spaces), hf.models ? "Hugging Face models" : hf.spaces ? "HF spaces" : "HF datasets"]],
    htb: htb && [[fmt(htb.systemOwns + htb.userOwns), "Hack The Box owns"]]
  };
  const order = ["gh", "cf", "lc", "gl", "so", "hf", "htb"].filter(k => facts[k] && facts[k].length);
  const primary = facts[order[0]][0];
  const rest = []; for (let i = 0; rest.length < 24; i++) { let any = false; order.forEach(k => { const f = facts[k][i + (k === order[0] ? 1 : 0)]; if (f) { rest.push(f); any = true; } }); if (!any) break; }
  const heatDays = gh && gh.hasCal && gh.days.length ? gh.days : gl ? fullYear(gl.days, yr) : [];
  const links = have.map(p => PF[PF.indexOf(p)].short(inputs[p.k]));
  const platforms = [];
  if (gh) platforms.push({ name: "GitHub", handle: inputs.gh, stats: [gh.hasCal && gh.total ? [fmt(gh.total), "contributions"] : null, [fmt(gh.repoCount), "repositories"], gh.oss.length ? [String(gh.oss.length), "open source PRs"] : null, gh.activeDays ? [String(gh.activeDays), "active days"] : null].filter(Boolean) });
  if (lc) platforms.push({ name: "LeetCode", handle: inputs.lc, stats: [[String(lc.solved), "solved"], [String(lc.easy), "easy"], [String(lc.medium), "medium"], [String(lc.hard), "hard"]] });
  if (cf) platforms.push({ name: "Codeforces", handle: inputs.cf, stats: [cf.rating != null ? [String(cf.rating), "rating"] : null, [String(cf.solved), "solved"], cf.contests && cf.contests.length ? [String(cf.contests.length), "contests"] : null].filter(Boolean) });
  if (gl) platforms.push({ name: "GitLab", handle: inputs.gl, stats: [[fmt(gl.total), "contributions"], [String(gl.projectCount), "projects"], gl.commits ? [fmt(gl.commits), "commits"] : null].filter(Boolean) });
  if (so) platforms.push({ name: "Stack Overflow", handle: so.name || inputs.so, stats: [[fmt(so.reputation), "reputation"], so.repYear ? ["+" + fmt(so.repYear), "this year"] : null].filter(Boolean) });
  if (hf) platforms.push({ name: "Hugging Face", handle: inputs.hf, stats: [[String(hf.models || 0), "models"], [String(hf.datasets || 0), "datasets"], [String(hf.spaces || 0), "spaces"]] });
  if (htb) platforms.push({ name: "Hack The Box", handle: htb.name, stats: [[String(htb.systemOwns + htb.userOwns), "owns"], htb.ranking ? ["#" + fmt(htb.ranking), "global rank"] : null, [fmt(htb.points), "points"], htb.challenges != null ? [String(htb.challenges), "challenges"] : null].filter(Boolean) });

  // Highlights card: the coding type comes from fixed rules on fetched GitHub numbers. Nothing is invented; thin data gives a neutral type or no type.
  const hlType = (() => {
    if (!gh || !gh.hasCal) return null;
    const todayS = new Date().toISOString().slice(0, 10), daysSoFar = gh.days.filter(d => d.date <= todayS).length || 1;
    const oss = (gh.oss || []).length, top = (gh.langList || [])[0], nRepo = gh.repoCount;
    if (gh.total < 30) return { name: "Getting started", label: "Your year so far", why: `${gh.total} contributions so far in ${yr}` };
    if (gh.best >= 14) return { name: "On a streak", label: "Your year so far", why: `Longest streak: ${gh.best} days in a row` };
    if (gh.activeDays / daysSoFar >= 0.5) return { name: "Consistent", label: "Your year so far", why: `Active on ${gh.activeDays} of ${daysSoFar} days` };
    if (oss >= 3) return { name: "Open source", label: "Your year so far", why: `${oss} pull requests to other people's projects` };
    if (top && nRepo >= 2) return { name: top.name, label: "Your top language", why: `${top.n} of ${nRepo} repositories pushed to this year` };
    return { name: "Shipping", label: "Your year so far", why: `${fmt(gh.total)} contributions in ${yr}` };
  })();
  const hlStats = gh && gh.hasCal
    ? [[fmt(gh.total), "contributions"], [String(gh.best), "day streak"], [String(gh.activeDays), "active days"]]
    : rest.slice(0, 3).map(f => [f[0], f[1].toLowerCase()]);
  const hl = { type: hlType && hlType.name, label: hlType && hlType.label, why: hlType && hlType.why, stats: hlStats, avatar: gh ? gh.profile.avatar_url : "", seed: (inputs.gh || inputs.lc || inputs.cf || inputs.gl || inputs.hf || inputs.so || "x"), onlyGh: !!gh && have.length === 1 };
  const shareData = { brand: BRAND, year: yr, handle: (inputs.gh || inputs.cf || inputs.gl || inputs.lc || inputs.hf || ""), name, total: primary[0], totalLabel: primary[1], stats: rest.slice(0, 4), days: heatDays, links, platforms, hl, year: yr };

  const intro = ["Intro", `<div class="ch-in"><div>${`<p class="kicker rv"><b>${yr}</b>${esc(BRAND)} Wrapped</p>`}<h1 class="d xl">${L([N(yr, "n yr"), "in code."])}</h1>${sub(`<b>${esc(name)}</b><br>${join(have.map(p => p.name))}, January 1 to <span style="white-space:nowrap">${esc(md(lastDay))}</span>.`)}</div></div>`];
  const skipped = PF.filter(p => errs[p.k]).map(p => errText(p, errs[p.k], inputs[p.k], yr));
  const btns = have.map(p => `<a class="cta ghost" href="${esc(p.url(inputs[p.k]))}" target="_blank" rel="noopener">${p.name}</a>`).join("");
  const outro = ["Share", `<div class="ch-in two"><div>${`<p class="kicker rv"><b>${yr}</b>That's the year</p>`}<h2 class="d l">${L(["That's", "a wrap."])}</h2>
    <div class="btns links rv">${btns}</div>
    <p class="foot rv">Built from public data, loaded ${esc(asOf)}.${have.some(p => p.k === "gh") ? " Private work counts only if that GitHub setting is on." : ""}${(gh && !gh.hasCal) ? " GitHub's contribution calendar was unavailable, so those chapters are skipped." : ""}${gh && gh.ossLimited ? " GitHub limited pull request search, so open source is skipped." : ""}${skipped.length ? " Skipped: " + esc(skipped.join(" ")) : ""}</p><div class="priv rv"><b>Privacy</b><p>Only public data is read, so private repository names never show up. Anyone with your share link can open your story.</p><p><b style="display:inline">Count private work.</b> Turn on \"Include private contributions on my profile\" in <a href=\"https://github.com/settings/profile\" target=\"_blank\" rel=\"noopener\">GitHub settings</a>. Totals then include it, with no repository names.</p></div></div>
<div class="rv" id="sheet-root"></div></div>`];

  const all = [intro, ...mids, outro];
  const seq = []; let ci = 0;
  all.forEach((c, i) => seq.push(i === 0 || i === all.length - 1 ? "green" : CYCLE[ci++ % CYCLE.length]));
  let n = 0;
  const CXY = ["85% 15%", "12% 88%", "88% 88%", "12% 12%"];
  const chapters = all.map((c, i) => {
    const key = seq[i], html = c[1].replace(/%N%/g, () => String(++n).padStart(2, "0"));
    return { title: c[0], key, style: `${COL[key]};--prev:${BG[seq[Math.max(0, i - 1)]]};--cx:${CXY[i % 4].split(" ")[0]};--cy:${CXY[i % 4].split(" ")[1]}`, html: shapes(key, i % 2 === 1) + html };
  });
  return { chapters, name, shareData, have: have.map(p => p.k) };
}
