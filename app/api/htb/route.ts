import { NextRequest, NextResponse } from "next/server";

// Hack The Box public profile proxy. HTB does not allow browser calls from other sites (no CORS), so the
// server fetches three public, read-only endpoints for one numeric profile ID. No token or login is used.
// If HTB starts requiring auth or blocks the server, this answers 502 and the platform shows as unavailable.
const BASE = "https://labs.hackthebox.com/api/v4/";
async function get(path: string) {
  const r = await fetch(BASE + path, { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0 (compatible; dev-wrapped)" }, redirect: "manual", next: { revalidate: 1800 } });
  const ct = r.headers.get("content-type") || "";
  if (r.status === 404 || r.status === 400) return { status: 404 as const };
  if (r.status !== 200 || !ct.includes("json")) return { status: r.status || 502 };
  return { status: 200 as const, json: await r.json() };
}
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!/^\d{1,9}$/.test(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  try {
    const p = await get(`profile/${id}`);
    if (p.status === 404) return NextResponse.json({ error: "notfound" }, { status: 404 });
    if (p.status !== 200 || !p.json?.profile) return NextResponse.json({ error: "upstream", status: p.status }, { status: 502 });
    const [c, b] = await Promise.all([get(`profile/progress/challenges/${id}`).catch(() => null), get(`profile/badges/${id}`).catch(() => null)]);
    return new NextResponse(JSON.stringify({ profile: p.json.profile, challenges: c && c.status === 200 ? c.json?.profile : null, badges: b && b.status === 200 ? b.json?.badges : null }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "s-maxage=1800, stale-while-revalidate=3600" },
    });
  } catch {
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
