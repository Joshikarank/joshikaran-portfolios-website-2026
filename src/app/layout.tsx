import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Unbounded } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Cosmos from "@/components/fx/Cosmos";
import Cursor from "@/components/fx/Cursor";
import BootSequence from "@/components/fx/BootSequence";
import CommandPalette from "@/components/CommandPalette";
import Toaster from "@/components/Toaster";
import Possession from "@/components/fx/Possession";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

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
    { media: "(prefers-color-scheme: dark)", color: "#050304" },
    { media: "(prefers-color-scheme: light)", color: "#f8f5f4" },
  ],
};

// Runs before paint so the saved theme never flashes. Dark is the default.
// Also flags repeat visits / reduced motion so the intro overlay is hidden before first paint.
const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t='dark'}d.classList.toggle('dark',t==='dark')}catch(e){d.classList.add('dark')}try{if(sessionStorage.getItem('uplink')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.uplink='1'}}catch(e){d.dataset.uplink='1'}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${unbounded.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="grain flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <BootSequence />
        <Cosmos />
        <Cursor />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <CommandPalette />
        <Toaster />
        <Possession />
      </body>
    </html>
  );
}
