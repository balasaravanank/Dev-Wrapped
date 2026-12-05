# Dev Wrapped

> Your year in code — Spotify Wrapped, but for developers.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

Enter a GitHub username (and optionally other platforms) and get a cinematic, chapter-by-chapter story of your year — live data, animated mesh gradients, synthesized sound, and a shareable card.

**[→ Try it live](https://dev-wrapped.vercel.app)**

---

## Platforms

| Platform | What's shown |
|---|---|
| **GitHub** | Commits, PRs, repos, streak, heatmap |
| **LeetCode** | Problems solved, contest rating |
| **Codeforces** | Rating, submissions, top problems |
| **GitLab** | Contributions, MRs |
| **Stack Overflow** | Reputation, badges, top tags |
| **Hugging Face** | Models, datasets, spaces |
| **Hack The Box** | Rank, owns, bloods, badges |

Chapters are only generated for platforms you fill in — skip any you don't use.

---

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Node 20+ required.

**Production build:**
```bash
npm run build && npm start
```

---

## Share links

```
/?u=github-username
/?gh=name&lc=name&cf=name&gl=name&so=12345&hf=name
```

Add `&y=2025` for a different year. `so` is the Stack Overflow **numeric** user ID.

---

## Deploy

Push to GitHub → import in [Vercel](https://vercel.com) → deploy. Zero config.

**Optional:** Add a `GITHUB_TOKEN` env var (no scopes needed) to raise the GitHub API limit from 60 → 5,000 req/hour per visitor. See `.env.example`.

---

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS 4** + **Framer Motion**
- **Web Audio API** — sound is synthesized, no audio files
- **Lenis** — smooth scroll

Backgrounds are live CSS mesh gradients (6 animated blobs, crossfading colours). No images, no WebGL. Pauses when off-screen.

---

## Privacy

- Only reads **public** data
- Private repository names never appear
- Private contribution *counts* appear only if you enable "Include private contributions" in your GitHub profile settings
- Nothing is stored server-side — 30-minute browser cache only

---

## Project layout

```
app/            layout, page, global CSS, /api/gh, /api/htb
components/     WrappedApp, Client
lib/            builders, screens, data loaders, share card, sound, config
```

---

## Customisation

| Goal | Where |
|---|---|
| Remove grain | Delete `.tx.grain` in `app/globals.css` |
| Remove a texture | Delete its element in `mesh()` in `lib/builders.ts` |
| Change demo profile | `lib/config.ts` → `CFG` |
