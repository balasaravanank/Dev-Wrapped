// @ts-nocheck
// Data adapters. Public APIs only. Runs in the browser; GitHub calls go through /api/gh when a token is configured.
import GH_SNAPSHOT from "./snapshots/gh.json";
import LC_SNAPSHOT from "./snapshots/lc.json";
// Data adapters. Public APIs only. No tokens, no passwords in this folder.
const GH = "https://api.github.com";
const CONTRIB_API = "https://github-contributions-api.jogruber.de/v4";
const LC_SOURCES = ["https://leetcode-api-faisalshohag.vercel.app/", "https://alfa-leetcode-api.onrender.com/"];

export function wErr(code: string, msg?: string, extra?: any) { const e = new Error(msg); e.code = code; Object.assign(e, extra || {}); return e; }

// Optional same-origin proxy (api/gh.js on Vercel with a GITHUB_TOKEN env var). Falls back to direct calls.
let proxyOK = null;
async function ghFetch(url) {
  if (proxyOK !== false && location.protocol.startsWith("http")) {
    try {
      const r = await fetch("/api/gh?u=" + encodeURIComponent(url));
      if (r.status === 404 && !(r.headers.get("content-type") || "").includes("json")) proxyOK = false;
      else if (r.status === 501) proxyOK = false;
      else if (r.ok) { proxyOK = true; return r.json(); }
      else if (r.status === 404 || r.status === 403 || r.status === 429) return ghDirect(url);
      else proxyOK = false;
    } catch (e) { proxyOK = false; }
  }
  return ghDirect(url);
}
async function ghDirect(url) {
  let r;
  try { r = await fetch(url, { headers: { Accept: "application/vnd.github+json" } }); }
  catch (e) { throw wErr("network", "Could not reach GitHub."); }
  if (r.status === 404) throw wErr("notfound", "Not found");
  if ((r.status === 403 || r.status === 429) && r.headers.get("x-ratelimit-remaining") === "0") {
    const reset = +r.headers.get("x-ratelimit-reset") || 0;
    throw wErr("ratelimit", "GitHub rate limit reached", { minutes: reset ? Math.max(1, Math.ceil((reset * 1000 - Date.now()) / 60000)) : null });
  }
  if (!r.ok) throw wErr("http", "GitHub returned " + r.status);
  return r.json();
}
async function plainJSON(url, ms) {
  const r = await fetch(url, ms ? { signal: AbortSignal.timeout(ms) } : undefined);
  if (!r.ok) throw new Error(url + " " + r.status);
  return r.json();
}
const cacheGet = (k, maxAge) => { try { const o = JSON.parse(localStorage.getItem(k)); if (o && Date.now() - o.t < maxAge) return o.d; } catch (e) {} return null; };
const cacheSet = (k, d) => { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch (e) {} };

export async function loadGitHub(user, year, isDemo) {
  const snap = (GH_SNAPSHOT as any);
  const useSnap = isDemo && snap && snap.user.toLowerCase() === user.toLowerCase() && snap.year === year;
  const qs = new URLSearchParams(location.search);
  if (useSnap && qs.get("snap")) return Object.assign({ hasCal: true }, snap.data);
  const key = `cw4:gh:${user.toLowerCase()}:${year}`;
  const fresh = cacheGet(key, 30 * 60 * 1000);
  if (fresh) return fresh;
  try {
    const data = await loadGitHubLive(user, year);
    cacheSet(key, data);
    return data;
  } catch (e) {
    const stale = cacheGet(key, 7 * 864e5);
    if (stale) return stale;
    if (useSnap && (e.code === "ratelimit" || e.code === "network" || e.code === "http")) return snap.data;
    throw e;
  }
}

export async function loadGitHubLive(user, year) {
  const enc = encodeURIComponent(user);
  const profile = await ghFetch(`${GH}/users/${enc}`);
  if (profile.type === "Organization") throw wErr("org", "That is an organization, not a person.");
  const reposP = ghFetch(`${GH}/users/${enc}/repos?per_page=100&sort=pushed&type=owner`);
  const calP = plainJSON(`${CONTRIB_API}/${enc}?y=${year}`, 15000).catch(() => null);
  const prsP = ghFetch(`${GH}/search/issues?q=${encodeURIComponent(`author:${profile.login} type:pr is:public created:${year}-01-01..${year}-12-31`)}&per_page=100&sort=created`).catch(e => (e.code === "ratelimit" ? { items: [], limited: true } : { items: [] }));
  const [repos, cal, prs] = await Promise.all([reposP, calP, prsP]);
  const user_ = profile.login;
  const days = (cal?.contributions || []).map(d => ({ date: d.date, count: d.count }));
  const hasCal = days.length > 0;
  const total = cal?.total?.[year] ?? days.reduce((a, d) => a + d.count, 0);

  const today = new Date().toISOString().slice(0, 10);
  const past = days.filter(d => d.date <= today);
  let best = 0, run = 0, bestEnd = null;
  for (const d of past) { if (d.count > 0) { run++; if (run > best) { best = run; bestEnd = d.date; } } else run = 0; }
  let current = 0;
  for (let i = past.length - 1; i >= 0; i--) { if (past[i].count > 0) current++; else if (i === past.length - 1) continue; else break; }
  const activeDays = past.filter(d => d.count > 0).length;
  const busiest = past.reduce((a, d) => (d.count > (a?.count || 0) ? d : a), null);
  const months = Array(12).fill(0);
  past.forEach(d => { months[+d.date.slice(5, 7) - 1] += d.count; });
  const weekday = Array(7).fill(0);
  past.forEach(d => { weekday[(new Date(d.date + "T00:00:00").getDay() + 6) % 7] += d.count; });
  const iso = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  const weeks = {};
  past.forEach(d => { const dt = new Date(d.date + "T00:00:00"); const mon = new Date(dt); mon.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); const k = iso(mon); weeks[k] = (weeks[k] || 0) + d.count; });
  let bestWeek = null;
  for (const [mon, n] of Object.entries(weeks)) if (n > 0 && (!bestWeek || n > bestWeek.count)) { const sun = new Date(mon + "T00:00:00"); sun.setDate(sun.getDate() + 6); bestWeek = { start: mon, end: iso(sun), count: n }; }

  const mine = repos.filter(r => !r.fork);
  const thisYear = mine.filter(r => r.name.toLowerCase() !== user_.toLowerCase() && new Date(r.pushed_at).getFullYear() === year);
  const langs = {}, h1 = {}, h2 = {};
  thisYear.forEach(r => {
    if (!r.language) return;
    langs[r.language] = (langs[r.language] || 0) + 1;
    const m = +r.pushed_at.slice(5, 7);
    (m <= 6 ? h1 : h2)[r.language] = ((m <= 6 ? h1 : h2)[r.language] || 0) + 1;
  });
  const langList = Object.entries(langs).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }));
  const topRepos = [...thisYear].sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.pushed_at) - new Date(a.pushed_at))).slice(0, 5)
    .map(r => ({ name: r.name, url: r.html_url, stars: r.stargazers_count, forks: r.forks_count, lang: r.language, desc: r.description }));
  const oss = (prs.items || []).filter(p => !p.repository_url.includes(`/repos/${user_}/`) && !p.repository_url.toLowerCase().includes(`/repos/${user_.toLowerCase()}/`)).map(p => ({
    title: p.title, url: p.html_url, repo: p.repository_url.split("/repos/")[1],
    state: p.pull_request?.merged_at ? "merged" : p.state, created: p.created_at
  }));
  return { profile: { login: profile.login, name: profile.name || profile.login, avatar_url: profile.avatar_url, public_repos: profile.public_repos }, hasCal, total, best, bestEnd, current, activeDays, busiest, months, weekday, days, bestWeek, langList, langShift: { h1, h2 }, topRepos, oss, ossLimited: !!prs.limited, repoCount: thisYear.length, publicRepos: profile.public_repos || repos.length };
}

// LeetCode: resolves to a normalised object, { notfound: true }, or null when no username was given.
export async function loadLeetCode(username, year, isDemo) {
  if (!username) return null;
  const snap = (LC_SNAPSHOT as any);
  const demoSnap = isDemo && snap && snap.user.toLowerCase() === username.toLowerCase();
  if (demoSnap && new URLSearchParams(location.search).get("snap")) return lcDerive(snap, year);
  const key = `cw4:lc:${username.toLowerCase()}`;
  const fresh = cacheGet(key, 30 * 60 * 1000);
  if (fresh) return lcDerive(fresh, year);
  const enc = encodeURIComponent(username);
  let notfound = false;
  const sources = [
    async () => {
      const d = await plainJSON(LC_SOURCES[0] + enc, 12000);
      if (d.errors || d.totalSolved == null) { notfound = true; throw new Error("nf"); }
      return { solved: d.totalSolved, easy: d.easySolved, medium: d.mediumSolved, hard: d.hardSolved, totalEasy: d.totalEasy, totalMedium: d.totalMedium, totalHard: d.totalHard, ranking: d.ranking, calendar: typeof d.submissionCalendar === "string" ? JSON.parse(d.submissionCalendar) : (d.submissionCalendar || {}) };
    },
    async () => {
      const q = LC_SOURCES[1] + enc;
      const s = await plainJSON(q + "/solved", 12000);
      if (s.errors || s.solvedProblem == null) { notfound = true; throw new Error("nf"); }
      const c = await plainJSON(q + "/calendar", 12000).catch(() => ({}));
      return { solved: s.solvedProblem, easy: s.easySolved, medium: s.mediumSolved, hard: s.hardSolved, totalEasy: 978, totalMedium: 2155, totalHard: 996, ranking: null, calendar: typeof c.submissionCalendar === "string" ? JSON.parse(c.submissionCalendar) : (c.submissionCalendar || {}) };
    }
  ];
  for (const s of sources) {
    try { const r = await s(); cacheSet(key, r); return lcDerive(r, year); } catch (e) { if (notfound) return { notfound: true }; }
  }
  if (demoSnap) return lcDerive(snap, year);
  return { unavailable: true };
}
function lcDerive(r, year) {
  const cal = r.calendar || {};
  const isoL = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  const dayset = new Set(Object.keys(cal).map(t => isoL(new Date(+t * 1000))).filter(d => d.startsWith(String(year))));
  let best = 0, run = 0, prev = null;
  [...dayset].sort().forEach(d => { if (prev && (new Date(d) - new Date(prev)) === 86400000) run++; else run = 1; best = Math.max(best, run); prev = d; });
  return { ...r, activeDays: dayset.size, bestStreak: best };
}

// ---------- Codeforces (official API) ----------
async function cfGet(path) {
  let r;
  try { r = await fetch("https://codeforces.com/api/" + path); } catch (e) { throw wErr("network", "Could not reach Codeforces."); }
  let j = null; try { j = await r.json(); } catch (e) {}
  if (j && j.status === "OK") return j.result;
  const c = (j && j.comment) || "";
  if (/not found/i.test(c)) throw wErr("notfound", "Not found");
  if (/limit/i.test(c)) throw wErr("ratelimit", "Codeforces rate limit reached");
  throw wErr("http", "Codeforces error");
}
export async function loadCodeforces(handle, year) {
  const key = `cw4:cf:${handle.toLowerCase()}:${year}`;
  const fresh = cacheGet(key, 30 * 60 * 1000); if (fresh) return fresh;
  const info = (await cfGet("user.info?handles=" + encodeURIComponent(handle)))[0];
  const rated = await cfGet("user.rating?handle=" + encodeURIComponent(info.handle)).catch(() => []);
  const COUNT = 3000;
  const subsAll = await cfGet(`user.status?handle=${encodeURIComponent(info.handle)}&from=1&count=${COUNT}`).catch(() => []);
  const y0 = Date.UTC(year, 0, 1) / 1000, y1 = Date.UTC(year + 1, 0, 1) / 1000;
  const contests = rated.filter(r => r.ratingUpdateTimeSeconds >= y0 && r.ratingUpdateTimeSeconds < y1).map(r => ({ t: r.ratingUpdateTimeSeconds, name: r.contestName, rank: r.rank, oldRating: r.oldRating, newRating: r.newRating }));
  const subs = subsAll.filter(s => s.creationTimeSeconds >= y0 && s.creationTimeSeconds < y1);
  const solvedSet = new Map(), days = new Set();
  subs.forEach(s => {
    days.add(new Date(s.creationTimeSeconds * 1000).toISOString().slice(0, 10));
    if (s.verdict === "OK") { const k = s.problem.contestId + s.problem.index; if (!solvedSet.has(k)) solvedSet.set(k, s.problem.rating || 0); }
  });
  const ratings = [...solvedSet.values()].filter(Boolean);
  const buckets = [["Under 1200", 0, 1199], ["1200 to 1599", 1200, 1599], ["1600 to 1999", 1600, 1999], ["2000 and up", 2000, 9999]].map(([k, a, b]) => ({ k, n: ratings.filter(r => r >= a && r <= b).length }));
  const oldest = subsAll.length ? subsAll[subsAll.length - 1].creationTimeSeconds : 0;
  const data = {
    handle: info.handle, rating: info.rating ?? null, maxRating: info.maxRating ?? null, rank: info.rank || null, maxRank: info.maxRank || null,
    contests, delta: contests.length ? contests[contests.length - 1].newRating - contests[0].oldRating : 0,
    solved: solvedSet.size, submissions: subs.length, activeDays: days.size, hardest: ratings.length ? Math.max(...ratings) : null, buckets,
    capped: subsAll.length >= COUNT && oldest > y0, url: "https://codeforces.com/profile/" + info.handle
  };
  cacheSet(key, data); return data;
}

// ---------- GitLab (public REST API, events) ----------
async function glGet(path) {
  let r;
  try { r = await fetch("https://gitlab.com/api/v4/" + path); } catch (e) { throw wErr("network", "Could not reach GitLab."); }
  if (r.status === 429) throw wErr("ratelimit", "GitLab rate limit reached");
  if (!r.ok) throw wErr("http", "GitLab error " + r.status);
  return r.json();
}
export async function loadGitLab(username, year) {
  const key = `cw4:gl:${username.toLowerCase()}:${year}`;
  const fresh = cacheGet(key, 30 * 60 * 1000); if (fresh) return fresh;
  const found = await glGet("users?username=" + encodeURIComponent(username));
  if (!found.length) throw wErr("notfound", "Not found");
  const u = found[0];
  const PAGES = 5, per = 100;
  const evs = []; let capped = false;
  for (let p = 1; p <= PAGES; p++) {
    const page = await glGet(`users/${u.id}/events?after=${year - 1}-12-31&before=${year + 1}-01-01&per_page=${per}&page=${p}`);
    evs.push(...page);
    if (page.length < per) break;
    if (p === PAGES) capped = true;
  }
  const dayMap = {}, months = Array(12).fill(0), weekday = Array(7).fill(0);
  let commits = 0, mrs = 0, issues = 0, comments = 0; const projects = new Set();
  evs.forEach(e => {
    const d = e.created_at.slice(0, 10); dayMap[d] = (dayMap[d] || 0) + 1;
    months[+d.slice(5, 7) - 1]++; weekday[(new Date(d + "T00:00:00").getDay() + 6) % 7]++;
    if (e.project_id) projects.add(e.project_id);
    if (e.push_data && e.push_data.commit_count) commits += e.push_data.commit_count;
    if (e.target_type === "MergeRequest" && /opened|accepted/.test(e.action_name)) mrs++;
    if (e.target_type === "Issue" && /opened/.test(e.action_name)) issues++;
    if (e.target_type === "Note" || /commented/.test(e.action_name)) comments++;
  });
  const days = Object.entries(dayMap).map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date));
  const busiest = days.reduce((a, d) => (d.count > (a?.count || 0) ? d : a), null);
  const projs = await glGet(`users/${u.id}/projects?per_page=50&order_by=last_activity_at&simple=false`).catch(() => []);
  const top = projs.filter(p => p.last_activity_at && +p.last_activity_at.slice(0, 4) === year).sort((a, b) => (b.star_count - a.star_count) || (new Date(b.last_activity_at) - new Date(a.last_activity_at))).slice(0, 4)
    .map(p => ({ name: p.name, url: p.web_url, stars: p.star_count, desc: p.description }));
  const data = { username: u.username, name: u.name || u.username, url: u.web_url, total: evs.length, days, activeDays: days.length, months, weekday, busiest, commits, mrs, issues, comments, projectCount: projects.size, top, capped };
  cacheSet(key, data); return data;
}

// ---------- Stack Overflow (Stack Exchange API) ----------
async function seGet(path) {
  let r;
  try { r = await fetch("https://api.stackexchange.com/2.3/" + path); } catch (e) { throw wErr("network", "Could not reach Stack Overflow."); }
  if (r.status === 400) throw wErr("notfound", "Not found");
  if (r.status === 502 || r.status === 429) throw wErr("ratelimit", "Stack Overflow rate limit reached");
  if (!r.ok) throw wErr("http", "Stack Overflow error " + r.status);
  return r.json();
}
export async function loadStackOverflow(id) {
  const key = `cw4:so:${id}`;
  const fresh = cacheGet(key, 30 * 60 * 1000); if (fresh) return fresh;
  const j = await seGet(`users/${id}?site=stackoverflow`);
  const u = (j.items || [])[0];
  if (!u) throw wErr("notfound", "Not found");
  const t = await seGet(`users/${id}/top-tags?site=stackoverflow&pagesize=3`).catch(() => ({ items: [] }));
  const data = {
    id: u.user_id, name: u.display_name, url: u.link, reputation: u.reputation, repYear: u.reputation_change_year, acceptRate: u.accept_rate ?? null,
    gold: u.badge_counts.gold, silver: u.badge_counts.silver, bronze: u.badge_counts.bronze, since: u.creation_date,
    tags: (t.items || []).map(x => ({ name: x.tag_name, answers: x.answer_count, score: x.answer_score }))
  };
  cacheSet(key, data); return data;
}

// ---------- Hugging Face (public API) ----------
async function hfGet(path) {
  let r;
  try { r = await fetch("https://huggingface.co/api/" + path); } catch (e) { throw wErr("network", "Could not reach Hugging Face."); }
  if (r.status === 404) throw wErr("notfound", "Not found");
  if (r.status === 429) throw wErr("ratelimit", "Hugging Face rate limit reached");
  if (!r.ok) throw wErr("http", "Hugging Face error " + r.status);
  return r.json();
}
export async function loadHuggingFace(user, year) {
  const key = `cw4:hf:${user.toLowerCase()}`;
  const fresh = cacheGet(key, 30 * 60 * 1000); if (fresh) return fresh;
  const o = await hfGet(`users/${encodeURIComponent(user)}/overview`);
  const models = await hfGet(`models?author=${encodeURIComponent(user)}&sort=downloads&direction=-1&limit=50`).catch(() => []);
  const downloads = models.reduce((a, m) => a + (m.downloads || 0), 0);
  const newThisYear = models.filter(m => m.createdAt && +m.createdAt.slice(0, 4) === year).length;
  const data = {
    user: o.user || user, name: o.fullname || o.user || user, url: "https://huggingface.co/" + (o.user || user),
    models: o.numModels || 0, datasets: o.numDatasets || 0, spaces: o.numSpaces || 0, followers: o.numFollowers || 0, likes: o.numLikes || 0,
    downloads, newThisYear, hasCreated: models.some(m => m.createdAt),
    top: models.slice(0, 4).map(m => ({ id: m.id, downloads: m.downloads || 0, likes: m.likes || 0, url: "https://huggingface.co/" + m.id }))
  };
  cacheSet(key, data); return data;
}


// ---------- Hack The Box (public profile via the /api/htb route, needs the numeric profile ID) ----------
export async function loadHackTheBox(id, year) {
  const key = `cw4:htb:${id}`;
  const fresh = cacheGet(key, 30 * 60 * 1000); if (fresh) return fresh;
  let r;
  try { r = await fetch("/api/htb?id=" + encodeURIComponent(id)); } catch (e) { throw wErr("network", "Could not reach Hack The Box."); }
  if (r.status === 404) throw wErr("notfound", "Not found");
  if (!r.ok) throw wErr("http", "Hack The Box is not available right now");
  const j = await r.json(); const p = j.profile || {};
  if (!p.name) throw wErr("notfound", "Not found");
  const solved = j.challenges && j.challenges.challenge_owns ? j.challenges.challenge_owns.solved : null;
  const data = {
    id: p.id, name: p.name, url: "https://app.hackthebox.com/users/" + p.id,
    rank: p.rank || "", ranking: p.ranking || 0, points: p.points || 0, respects: p.respects || 0,
    userOwns: p.user_owns || 0, systemOwns: p.system_owns || 0, bloods: (p.user_bloods || 0) + (p.system_bloods || 0) + (p.challenge_bloods || 0),
    team: p.team && p.team.name || "", country: p.country_name || "", joined: p.joined_date || "",
    challenges: solved, followers: p.followed_by_count || 0,
    badges: (j.badges || []).map(b => ({ name: b.name, at: b.pivot && b.pivot.created_at || "" })).sort((a, b) => (b.at || "").localeCompare(a.at || "")).slice(0, 6), badgeCount: (j.badges || []).length
  };
  cacheSet(key, data); return data;
}
