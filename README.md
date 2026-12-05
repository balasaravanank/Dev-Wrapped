# Dev Wrapped

Your year in code as a shareable, Spotify-Wrapped-style story. Type a GitHub username or profile link (other platforms are optional) and get a story built from live public data.

Platforms: GitHub, LeetCode, Codeforces, GitLab, Stack Overflow, Hugging Face. Chapters are built only for the platforms you enter.

Backgrounds: a live mesh gradient per chapter (6 soft gradient blobs that flow, rotate and crossfade colour) with light textures on top: halftone dots, flowing wave lines, a soft light streak and grain. No shapes. Everything is CSS, transform and opacity only, and pauses when the chapter is off screen. To remove grain, delete the `.tx.grain` rule in `app/globals.css`; to remove another texture, delete its element in `mesh()` in `lib/builders.ts`.

Stack: Next.js (App Router), TypeScript, Tailwind CSS 4, Framer Motion, Lenis. Sound is synthesized with Web Audio, so there are no audio files.

## Run it (Windows PowerShell, Node 20 or newer)

```powershell
cd dev-wrapped
npm install
npm run dev
```

Open http://localhost:3000. To test the production build: `npm run build` then `npm start`.

## Share links

`/?u=name` or `/?gh=name&lc=name&cf=name&gl=name&so=12345&hf=name` (`so` is the Stack Overflow numeric user id). Add `&y=2025` for another year.

## Deploy on Vercel

Push to GitHub, import the repo in Vercel, deploy. No settings needed.

Optional: add an env var `GITHUB_TOKEN` (a token with no scopes). `/api/gh` then proxies GitHub calls and the limit rises from 60 per hour per visitor IP to 5,000 per hour. See `.env.example`.

## Layout

```
app/            layout, page, global CSS, api/gh (token proxy)
components/     WrappedApp (screens, scroll, sound, motion), Client
lib/builders    chapter and copy builders for every platform
lib/screens     entry, loading and error screens
lib/data        public API loaders, caching, typed errors
lib/share       1080x1080 PNG share card
lib/sound       Web Audio effects
lib/config.ts   brand, year and the default demo profile
lib/snapshots   offline snapshot of the demo profile (used if GitHub rate-limits the demo)
```

## What it reads, and limits

- Only public data. Private repository names never appear. Anyone with a share link can open that story, because the link just holds the usernames.
- Private work can count toward totals if the person turns on "Include private contributions on my profile" in GitHub profile settings. Only the contribution calendar numbers change, never repo names.
- GitHub without a token: 60 API calls per hour per IP (about 3 per profile).
- The GitHub contribution calendar comes from a third-party API (github-contributions-api.jogruber.de). If it is down, those chapters are skipped.
- GitLab counts the latest 500 public events. Codeforces uses the latest 3,000 submissions. Stack Overflow and Hugging Face numbers are all-time. LeetCode uses a third-party API.
- CodeChef is not included (no public API that works from a browser).
- Nothing is stored on a server. The browser keeps a 30 minute cache and the sound on/off choice in localStorage.


## v6.3 notes

### Hack The Box (optional)
- Needs the numeric profile ID (the number in app.hackthebox.com/users/ID), not the username. A full profile link or a bare number both work.
- Data comes from HTB's public API through this app's own `/api/htb` route, because HTB only allows browser calls from its own site. So it works with `npm run dev` or `npm start`, but NOT on a static host.
- Shows: global rank, points, system and user owns, bloods, respects, team, country, challenges solved, latest badges. All-time totals only. HTB gives no yearly numbers and no recent-activity feed.
- If HTB later blocks server requests or asks for a login, the platform shows "Unavailable" and is left out. A private profile may show as not found.

### TryHackMe is not included
Its public profile API sits behind an anti-bot challenge and sends no CORS headers, so neither the browser nor a server route can read it reliably. Nothing is faked.

### Auto-advance
Chapters advance on their own after about 6 to 9 seconds (more text and items means longer). The segment fill is a CSS animation. It pauses on mouse hover, press, focus in a form control, and when the tab is hidden. Any manual move restarts the timer. It stops on the last chapter. A pause/play button sits in the top bar. With reduced motion on, auto-advance starts off.

### Share card
Up to 8 platforms fit; the layout shrinks blocks when there are more than 6. Seven platforms exist today.

## v6.4 notes
- Entry page: a "Count private work" tip sits right under the GitHub field. Same wording on the last screen.
- GitHub totals, heatmap and active days come from github-contributions-api.jogruber.de, which reads GitHub's own public contribution graph. That graph includes private contributions (as counts only) when the profile setting is on. Repo lists and top repos use GitHub's public repository list, and the pull-request search uses `is:public`, so no private repository name is ever shown.
- Share sheet has a card switch: Overview (original) and Highlights (hero word from your stats, three headline numbers, contour art). Hero word rules, first match wins: under 30 contributions "Getting started"; longest streak 14 days or more "On a streak"; active on half the days so far "Consistent"; 3 or more pull requests to other projects "Open source"; otherwise your top repo language; otherwise "Shipping". Without GitHub data the hero is the main number of the first platform.
