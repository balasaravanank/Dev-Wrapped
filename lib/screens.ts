// @ts-nocheck
// Entry, loading and error screens. Same chapter shell, shapes and motion as the story.
import { BRAND, PF, COL, BG, shapes, L, esc, buildURL, errText } from "./builders";
import { CFG } from "./config";

const card = "--surface:#fff;--fg:#0a0a0a;--bg:#fff;--soft:rgba(10,10,10,.12);--mid:rgba(10,10,10,.6)";
const shell = (key: string, inner: string) => ({
  title: "",
  key,
  style: `${COL[key]};--prev:${BG[key]};--cx:85%;--cy:15%`,
  html: shapes(key, false) + inner,
});

const field = (p, v, req) =>
  `<label class="fld"><span class="fl">${p.name}${req ? "" : ' <em>optional</em>'}</span><input name="${p.k}" value="${esc(v || "")}" placeholder="${esc(req ? p.ph : p.ex.replace(/^.* or /, ""))}" title="${esc(p.ex)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="${p.k === "so" ? "url" : "text"}"></label>`;

export function landingScreen(pre, err, yr) {
  pre = pre || {};
  const more = PF.slice(1);
  const openMore = more.some((p) => pre[p.k]) || (!pre.gh && Object.keys(pre).length);
  return shell("green", `<div class="ch-in two">
  <div><p class="kicker rv"><b>${yr}</b>${esc(BRAND)} Wrapped</p>
    <h1 class="d l">${L(["Your year", "in code."])}</h1>
    <p class="sub rv">See your GitHub, LeetCode and more as a story you can share. Built from public data.</p></div>
  <form class="card form rv" id="f" novalidate style="${card}">
    <h3>Start here<span>About 5 seconds</span></h3>
    ${field(PF[0], pre.gh, true)}
    <p class="tip"><i aria-hidden="true">i</i><span><b>Count private work.</b> Turn on "Include private contributions on my profile" in <a href="https://github.com/settings/profile" target="_blank" rel="noopener">GitHub settings</a>. Totals then include it, with no repository names. GitHub can take a few hours to update the graph after you enable it.</span></p>
    <details class="more"${openMore ? " open" : ""}><summary><span class="plus"></span>Add more platforms <em>optional</em></summary><div class="grid2">${more.map((p) => field(p, pre[p.k], false)).join("")}</div></details>
    <div class="act"><p class="err" id="err" role="alert">${esc(err || "")}</p>
    <button class="cta full" id="go" type="submit">Show my Wrapped</button>
    <p class="fine">No GitHub? Use any optional platform. <a href="${buildURL({ gh: CFG.github, lc: CFG.leetcode }, yr)}" id="demo">See an example</a> <span class="dot">\u00b7</span> <details class="pv-d"><summary>Privacy</summary><span>Only public data is read, so private repo names never appear. Anyone with your share link can see your story.</span></details></p></div>
  </form>
</div>`);
}

export function loadingScreen(inputs, yr) {
  const keys = PF.filter((p) => inputs[p.k]);
  return shell("orange", `<div class="ch-in two"><div>
<p class="kicker rv"><b>${yr}</b>Reading public data</p><h2 class="d l">${L(["Building", "your year."])}</h2>
<p class="sub rv mute">Fetching live data from ${keys.length === 1 ? keys[0].name : `${keys.length} platforms`}. Takes about 5 seconds.</p>
</div><div class="rcol">
<div class="card rv ld-card"><h3>Fetching data<span>${keys.length} ${keys.length === 1 ? "platform" : "platforms"}</span></h3>
<ul class="status">${keys.map((p) => `<li id="st-${p.k}" class="wait"><i></i><div class="sinfo"><span class="sn">${p.name}</span><span class="sh2">${esc(inputs[p.k])}</span></div><span class="ss">Loading</span></li>`).join("")}</ul></div>
</div></div>`);
}

export function errorScreen(inputs, errs, yr) {
  const items = PF.filter((p) => errs[p.k]).map((p) => `<li>${esc(errText(p, errs[p.k], inputs[p.k], yr))}</li>`).join("");
  const only = Object.keys(errs).length === 1 && errs[Object.keys(errs)[0]].code === "empty" && yr > 2010;
  return shell("pink", `<div class="ch-in two"><div><p class="kicker rv"><b>!</b>Couldn't build it</p><h2 class="d l">${L(["Nothing", "to show yet."])}</h2></div>
<div class="card rv" style="${card.replace("--fg:#0a0a0a", "--fg:#2b0a1c")}"><h3>What happened</h3><ul class="errs">${items}</ul>
<div class="btns"><button class="cta" id="retry" type="button">Change usernames</button>${only ? `<a class="cta ghost" href="${buildURL(inputs, yr - 1)}">Try ${yr - 1}</a>` : ""}</div></div></div>`);
}
