import type { Metadata } from "next";
import { Inter, Yeseva_One } from "next/font/google";
import localFont from "next/font/local";
import { LANG } from "./lang";
import "./globals.css";

// Display face for headings + logo. Free for commercial use; the licence forbids modifying the files,
// so they're the original woff2s from ~/Downloads/MangoGrotesque, untouched.
// Mango has NO Cyrillic, so the CSS stack is Mango → Yeseva One: the browser picks Yeseva letter by
// letter for Mongolian text. adjustFontFallback is off because its default (a size-adjusted Arial face)
// has Cyrillic too and would catch Mongolian before Yeseva ever got the chance.
const mango = localFont({
  variable: "--font-mango",
  src: [
    { path: "./fonts/MangoGrotesque-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/MangoGrotesque-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/MangoGrotesque-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/MangoGrotesque-Bold.woff2", weight: "700", style: "normal" },
  ],
  adjustFontFallback: false,
});

// next/font self-hosts Google fonts at build time (no request to Google at runtime).
// cyrillic-ext is what carries the Mongolian letters Ө ө Ү ү.
// Yeseva One (OFL, commercial use OK) is the Mongolian heading face. Cyrillic subsets only: Latin text
// in headings must stay Mango. It has a single weight (400); globals.css stops the browser faking bold.
const yeseva = Yeseva_One({
  variable: "--font-cyr",
  subsets: ["cyrillic", "cyrillic-ext"],
  weight: "400",
});
const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});

export const metadata: Metadata = {
  // Mongolian, to match the page (search results and the browser tab show these)
  title: "ProperTech | Үл хөдлөхийн 3D борлуулалтын вэбсайт",
  description:
    "Бүтээн байгуулагчдад зориулсан интерактив 3D борлуулалтын вэбсайт: худалдан авагч барилга баригдахаас өмнө давхраа сонгож, байраа нээж, дотор нь аялна.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // lang drives html[lang="mn"] in globals.css (smaller display sizes for the wider Cyrillic face)
    // suppressHydrationWarning: the script below may change lang before React hydrates; that's intended
    <html lang={LANG} className={`${mango.variable} ${yeseva.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint, so a returning English visitor never sees a flash of Mongolian */}
        <script dangerouslySetInnerHTML={{ __html:
          `try{var l=localStorage.getItem("pt-lang");if(l==="en"||l==="mn")document.documentElement.lang=l}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
