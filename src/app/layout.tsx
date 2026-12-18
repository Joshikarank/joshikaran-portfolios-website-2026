import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CommandPalette from "@/components/CommandPalette";
import Toaster from "@/components/Toaster";
import Preloader from "@/components/Preloader";
import StageLoader from "@/components/three/StageLoader";
import { Cursor, SmoothScroll } from "@/components/motion";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Joshikaran K — Backend + AI Engineer",
  description:
    "Backend + AI Engineer building scalable multi-tenant systems, search infrastructure and LLM-powered products.",
  openGraph: {
    title: "Joshikaran K — Backend + AI Engineer",
    description: "Scalable backends, search infrastructure and AI-first systems.",
    images: ["/joshikaran.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
    { media: "(prefers-color-scheme: light)", color: "#f2f0ea" },
  ],
};

// Runs before paint: applies this visit's theme (every new visit starts dark) and marks repeat
// visits / reduced motion so the intro preloader is hidden before first paint.
const headScript = `(function(){var d=document.documentElement;try{localStorage.removeItem('theme');var t=sessionStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t='dark'}d.classList.toggle('dark',t==='dark')}catch(e){d.classList.add('dark')}try{if(sessionStorage.getItem('intro')||matchMedia('(prefers-reduced-motion: reduce)').matches||location.pathname!=='/'){d.dataset.intro='1'}}catch(e){d.dataset.intro='1'}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} ${instrument.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <style>{`[data-intro='1'] .preloader{display:none}`}</style>
      </head>
      <body className="grain flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-volt focus:px-4 focus:py-2 focus:text-[#0a0b05]"
        >
          Skip to content
        </a>
        <Preloader />
        <SmoothScroll />
        <StageLoader />
        <Cursor />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <CommandPalette />
        <Toaster />
      </body>
    </html>
  );
}
