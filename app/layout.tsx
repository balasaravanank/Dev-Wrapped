import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dev Wrapped 2026",
  description: "Your year in code as a shareable story. GitHub, LeetCode, Codeforces, GitLab, Stack Overflow and Hugging Face, built from public data.",
  icons: { icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%231ed760'/%3E%3Ccircle cx='16' cy='16' r='6' fill='%230a0a0a'/%3E%3C/svg%3E" },
  openGraph: {
    title: "Dev Wrapped 2026",
    description: "Your year in code as a shareable story.",
    images: [{ url: "/og.jpeg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dev Wrapped 2026",
    description: "Your year in code as a shareable story.",
    images: ["/og.jpeg"],
  },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1ed760" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
