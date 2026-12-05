import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

// Optional GitHub proxy. Only forwards https://api.github.com/ URLs and only when GITHUB_TOKEN is set.
// Without a token it answers 501 and the browser falls back to calling GitHub directly.
export async function GET(req: NextRequest) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return NextResponse.json({ error: "no token configured" }, { status: 501 });
  const u = req.nextUrl.searchParams.get("u") || "";
  let ok = false;
  try { const x = new URL(u); ok = x.protocol === "https:" && x.hostname === "api.github.com" && !x.username; } catch {}
  if (!ok) return NextResponse.json({ error: "bad url" }, { status: 400 });
  try {
    const r = await fetch(u, { headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "User-Agent": "dev-wrapped" }, next: { revalidate: 1800 } });
    return new NextResponse(await r.text(), {
      status: r.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "s-maxage=1800, stale-while-revalidate=3600" },
    });
  } catch {
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
