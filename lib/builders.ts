// @ts-nocheck
import { loadGitHub, loadLeetCode, loadCodeforces, loadGitLab, loadStackOverflow, loadHuggingFace, wErr } from "./data";
import { CFG } from "./config";
export { loadGitHub, loadLeetCode, loadCodeforces, loadGitLab, loadStackOverflow, loadHuggingFace, wErr };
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
  { k: "hf", name: "Hugging Face", ph: "username", ex: "huggingface.co/username", parse: pick(/huggingface\.co\/([^\/?#\s]+)/i, /^[A-Za-z0-9_.-]{1,96}$/), url: h => "https://huggingface.co/" + h, short: h => "huggingface.co/" + h }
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
// [kind, colour, x%, y%, size, rotation, idle animation, delay, parallax]
const SHAPES = {
  green: [["circle", "#17b84d", 96, 92, 62, 0, "float", 0, 7], ["ring", "#0a0a0a", -3, 96, 30, 0, "pulse", .15, -6], ["burst", "#0a0a0a", 95, 5, 16, 10, "spin", .3, 5]],
  black: [["pill", "#1c1c21", -4, 12, 50, -20, "float", 0, 6], ["quarter", "#2f4bff", 100, 100, 34, 0, "float", .15, 8], ["ring", "#ff9acb", 94, 6, 15, 0, "pulse", .3, -5]],
  orange: [["blob", "#ff8a4f", 0, 100, 50, 0, "drift", 0, 7], ["ring", "#0a0a0a", 97, 6, 20, 0, "pulse", .2, -6], ["burst", "#ffd60a", 96, 94, 17, 0, "spin", .3, 5]],
  lav: [["blob", "#b19dff", 100, 100, 54, 0, "drift", 0, 7], ["circle", "#ff9acb", -2, 98, 22, 0, "float", .2, -6], ["burst", "#ffffff", 96, 6, 15, 0, "spin", .3, 5]],
  blue: [["circle", "#1f35d6", 100, 100, 58, 0, "float", 0, 7], ["blob", "#6f84ff", -4, 12, 32, 0, "drift", .15, -6], ["burst", "#ffd60a", 95, 7, 15, 0, "spin", .3, 5]],
  pink: [["circle", "#ff7fb9", -3, 98, 42, 0, "float", 0, 6], ["burst", "#ffd60a", 97, 5, 17, 0, "spin", .2, 5], ["ring", "#2b0a1c", 98, 98, 22, 0, "pulse", .3, -6]],
  yellow: [["blob", "#ffe55a", 0, 0, 48, 0, "drift", 0, 6], ["circle", "#ff6a2b", 98, 96, 30, 0, "float", .2, 8], ["ring", "#0a0a0a", 96, 6, 17, 0, "pulse", .3, -5]],
  cream: [["circle", "#e4dfd0", 100, 0, 54, 0, "float", 0, 6], ["burst", "#ff6a2b", 4, 96, 17, 0, "spin", .2, 5], ["pill", "#2f4bff", 98, 98, 32, 35, "float", .3, 8]]
};
const BURST = (() => { const p = []; for (let i = 0; i < 24; i++) { const a = Math.PI * 2 * i / 24 - Math.PI / 2, r = i % 2 ? 36 : 50; p.push((50 + r * Math.cos(a)).toFixed(1) + "% " + (50 + r * Math.sin(a)).toFixed(1) + "%"); } return "polygon(" + p.join(",") + ")"; })();

const BANDS = {
  green: [[104, 104, 112, ["#2fe070", "#17b84d", "#0f9a41", "#0a6f2e", "#0a0a0a"], 1], [-6, -4, 56, ["#0a0a0a", "#0a0a0a"], -1, 1]],
  black: [[104, -4, 104, ["#2f4bff", "#ff9acb", "#ff6a2b", "#ffd60a", "#1ed760"], 1], [-8, 106, 66, ["#1c1c21", "#26262d", "#33333b"], -1]],
  orange: [[-6, 106, 112, ["#ff8a4f", "#ffa06b", "#ffb98f", "#ffd60a", "#0a0a0a"], 1], [104, -6, 60, ["#0a0a0a", "#ff6a2b", "#0a0a0a"], -1]],
  lav: [[104, 104, 112, ["#b19dff", "#9d86ff", "#ff9acb", "#ffffff", "#1a0b3f"], -1], [-6, -4, 54, ["#ff9acb", "#ffd1e8"], 1]],
  blue: [[-6, -6, 108, ["#1f35d6", "#5d74ff", "#ff9acb", "#ffd60a", "#ffffff"], 1], [106, 104, 70, ["#1f35d6", "#0f1fa8", "#0a0a0a"], -1]],
  pink: [[104, -4, 108, ["#ff7fb9", "#ff6aa9", "#ffd60a", "#ff6a2b", "#2b0a1c"], -1], [-6, 106, 64, ["#ffbfdd", "#ff7fb9"], 1]],
  yellow: [[-6, 104, 112, ["#ffe55a", "#ffb800", "#ff6a2b", "#ff9acb", "#0a0a0a"], -1], [106, -4, 56, ["#0a0a0a", "#ffd60a", "#0a0a0a"], 1]],
  cream: [[104, 104, 108, ["#e4dfd0", "#ff6a2b", "#ffd60a", "#2f4bff", "#0a0a0a"], 1], [-6, -4, 60, ["#ff9acb", "#c9b6ff", "#2f4bff"], -1]]
};
const bands = (key, flip) => (BANDS[key] || []).map(([x, y, s, cols, dir], bi) => {
  const X = flip ? 100 - x : x, n = cols.length;
  return `<div class="sh-o bd" style="--x:${X}%;--y:${y}%;--w:min(${s}vw,${(s * 12).toFixed(0)}px);--r0:${dir * 50}deg;--d:${bi * .15}s;--p:${bi ? -5 : 6}"><div class="stk">${cols.map((c, k) => `<i style="--c:${c};--s:${(1 - k / n * .82).toFixed(3)};--j:${k};--sp:${(26 + k * 9) * (k % 2 ? 1 : 1.3)}s;--dir:${k % 2 ? dir : -dir};--k:${k * 37}deg"></i>`).join("")}</div></div>`;
}).join("");
const shapes0 = (key, flip) => (SHAPES[key] || []).map(([k, c, x, y, s, r, an, dl, px]) => {
  const X = flip ? 100 - x : x;
  return `<div class="sh-o" style="--x:${X}%;--y:${y}%;--w:min(${s}vw,${(s * 9.6).toFixed(0)}px);--r0:${(flip ? -1 : 1) * (r + 40)}deg;--d:${dl}s;--p:${px}"><div class="sh k-${k} a-${an}" style="--c:${c};--rot:${r}deg;${k === "burst" ? "clip-path:" + BURST : ""}"></div></div>`;
}).join("");

// soft layered gradient wash under the shapes: three radial blobs, no blur filter, animated with transform only
const MESH = {
  green: ["#8dffb8", "#0e9a41", "#d9ffe6"], black: ["#22328f", "#4a2380", "#0f4a45"], orange: ["#ffc29a", "#e8501a", "#ffe08a"],
  lav: ["#ffffff", "#8f78ff", "#ffb8dc"], blue: ["#8a9cff", "#0e1c9a", "#c3b6ff"], pink: ["#ffe3f0", "#ff5fa6", "#ffd27a"],
  yellow: ["#fff4a8", "#ff9f1a", "#ffffff"], cream: ["#ffffff", "#ffc9a8", "#cfe0ff"]
};
const mesh = (key, flip) => { const m = MESH[key] || MESH.green; return `<div class="mesh${flip ? " flip" : ""}" style="--m1:${m[0]};--m2:${m[1]};--m3:${m[2]}"></div>`; };
export const shapes = (key, flip) => mesh(key, flip) + bands(key, flip) + shapes0(key, flip);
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
  const gh = R.gh, lc = R.lc, cf = R.cf, gl = R.gl, so = R.so, hf = R.hf;
  const demoName = isDemo("gh", inputs.gh) && CFG.name;
  const name = demoName || gh?.profile.name || (cf && cf.handle) || gl?.name || so?.name || hf?.name || inputs.lc || "Your";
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

  // share data: first fact becomes the big number, the next four fill the columns
  const facts = {
    gh: gh && [gh.hasCal && gh.total ? [fmt(gh.total), `contributions in ${yr}`] : null, [fmt(gh.repoCount), "repositories"], gh.oss.length ? [String(gh.oss.length), "open source PRs"] : null, gh.activeDays ? [String(gh.activeDays), "active days"] : null].filter(Boolean),
    cf: cf && [cf.rating != null ? [String(cf.rating), "Codeforces rating"] : [String(cf.solved), "Codeforces solved"], cf.rating != null && cf.solved ? [String(cf.solved), "CF problems solved"] : null].filter(Boolean),
    lc: lc && [[String(lc.solved), "LeetCode solved"]],
    gl: gl && [[fmt(gl.total), "GitLab contributions"]],
    so: so && [[fmt(so.reputation), "Stack Overflow rep"]],
    hf: hf && [[fmt(hf.models || hf.datasets || hf.spaces), hf.models ? "Hugging Face models" : hf.spaces ? "HF spaces" : "HF datasets"]]
  };
  const order = ["gh", "cf", "lc", "gl", "so", "hf"].filter(k => facts[k] && facts[k].length);
  const primary = facts[order[0]][0];
  const rest = []; for (let i = 0; rest.length < 24; i++) { let any = false; order.forEach(k => { const f = facts[k][i + (k === order[0] ? 1 : 0)]; if (f) { rest.push(f); any = true; } }); if (!any) break; }
  const heatDays = gh && gh.hasCal && gh.days.length ? gh.days : gl ? fullYear(gl.days, yr) : [];
  const links = have.map(p => PF[PF.indexOf(p)].short(inputs[p.k]));
  const shareData = { brand: BRAND, year: yr, handle: (inputs.gh || inputs.cf || inputs.gl || inputs.lc || inputs.hf || ""), name, total: primary[0], totalLabel: primary[1], stats: rest.slice(0, 4), days: heatDays, links };

  const intro = ["Intro", `<div class="ch-in"><div>${`<p class="kicker rv"><b>${yr}</b>${esc(BRAND)} Wrapped</p>`}<h1 class="d xl">${L([N(yr, "n yr"), "in code."])}</h1>${sub(`<b>${esc(name)}</b><br>${join(have.map(p => p.name))}, January 1 to <span style="white-space:nowrap">${esc(md(lastDay))}</span>.`)}</div></div>`];
  const skipped = PF.filter(p => errs[p.k]).map(p => errText(p, errs[p.k], inputs[p.k], yr));
  const btns = have.map(p => `<a class="cta ghost" href="${esc(p.url(inputs[p.k]))}" target="_blank" rel="noopener">${p.name}</a>`).join("");
  const outro = ["Share", `<div class="ch-in two"><div>${`<p class="kicker rv"><b>${yr}</b>That's the year</p>`}<h2 class="d l">${L(["That's", "a wrap."])}</h2>
    <div class="btns rv"><button class="cta" id="dl2">Download image</button><button class="cta ghost" id="cp">Copy link</button><a class="cta ghost" href="/${isStatic() ? "?static=1" : ""}" id="again">Make another</a></div>
    <div class="btns links rv">${btns}</div>
    <p class="foot rv">1080 by 1080 PNG, sized for LinkedIn. Built from public data, loaded ${esc(asOf)}.${have.some(p => p.k === "gh") ? " Only public activity counts." : ""}${(gh && !gh.hasCal) ? " GitHub's contribution calendar was unavailable, so those chapters are skipped." : ""}${gh && gh.ossLimited ? " GitHub limited pull request search, so open source is skipped." : ""}${skipped.length ? " Skipped: " + esc(skipped.join(" ")) : ""}</p></div>
    <div class="priv rv"><b>Privacy</b><p>Only public data is read, so private repository names never show up. Anyone with your share link can open your story.</p><p>To count private work too, turn on \"Include private contributions on my profile\" in your GitHub profile settings. The contribution totals can then include it, still without repo names.</p></div><div class="share-card rv" id="card"></div></div>`];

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
