import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StoreChrome, StoreChromeFooter } from "@/components/chrome";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

/* Zero-flash theme boot: resolves persisted or system choice before first paint. */
const themeNoFlash = `(function(){try{var t=localStorage.getItem("slix-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}if(t==="dark")document.documentElement.classList.add("dark");document.documentElement.style.colorScheme=t;}catch(e){}})();`;

export const metadata: Metadata = {
  title: { default: "Slix — game top-ups, gift cards & credits", template: "%s — Slix" },
  description:
    "Instant PUBG UC, Free Fire diamonds, COD points, Genshin crystals, Roblox Robux, TikTok coins and gift cards. Delivered in under 60 seconds.",
  applicationName: "Slix",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#161511" },
    { media: "(prefers-color-scheme: light)", color: "#f2efe9" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeNoFlash }} />
      </head>
      <body
        className={`${geist.variable} ${geistMono.variable} ${bricolage.variable} font-sans antialiased`}
      >
        <a
          href="#main"
          className="sr-only rounded-pill bg-ink px-4 py-2 text-sm text-canvas focus-visible:not-sr-only focus-visible:fixed focus-visible:start-4 focus-visible:top-4 focus-visible:z-50"
        >
          Skip to content
        </a>
        {/* usePathname() inside the chrome dispatcher is runtime-only data —
            on-demand shells stream the real header in behind this fallback
            (Cache Components rules; fully static routes prerender it).      */}
        <Suspense fallback={<div className="h-16 shrink-0 bg-card" aria-hidden />}>
          <StoreChrome />
        </Suspense>
        <main id="main" className="min-h-[60vh] scroll-pt-24">
          {children}
        </main>
        <Suspense fallback={null}>
          <StoreChromeFooter />
        </Suspense>
      </body>
    </html>
  );
}
