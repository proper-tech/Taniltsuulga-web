import type { Metadata } from "next";
import { Geist, Hedvig_Letters_Serif, Lora } from "next/font/google";
import { LANG } from "./lang";
import "./globals.css";

// Studio theme faces (Hallmark redesign 2026-11-11). next/font self-hosts them at build time.
// Headings: Hedvig Letters Serif has no Cyrillic, so the display stack is Hedvig -> Lora, and Lora is loaded
// with Cyrillic subsets only: the browser takes Latin letters from Hedvig and every Mongolian letter
// (incl. Ө ө Ү ү) from Lora. adjustFontFallback is off on Hedvig because its default fallback face
// (a size-adjusted Times) has Cyrillic and would catch Mongolian before Lora.
const hedvig = Hedvig_Letters_Serif({ variable: "--font-hedvig", subsets: ["latin", "latin-ext"], weight: "400", adjustFontFallback: false });
const lora = Lora({ variable: "--font-lora", subsets: ["cyrillic", "cyrillic-ext"], weight: "400" });
// Body: Geist covers Latin and Cyrillic itself
const geist = Geist({ variable: "--font-geist", subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["400", "500"] });

export const metadata: Metadata = {
  // Mongolian, to match the page (search results and the browser tab show these)
  title: "ProperTech | Үл хөдлөхийн 3D борлуулалтын вэбсайт",
  description:
    "Бүтээн байгуулагчдад зориулсан интерактив 3D борлуулалтын вэбсайт: худалдан авагч барилга баригдахаас өмнө давхраа сонгож, байраа нээж, дотор нь аялна.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // lang drives which language is shown (globals.css hides the other one)
    // suppressHydrationWarning: the script below may change lang before React hydrates; that's intended
    <html lang={LANG} className={`${hedvig.variable} ${lora.variable} ${geist.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint, so a returning English visitor never sees a flash of Mongolian.
            Second line: html.js-motion turns on the reveal styles (Motion.tsx, mounted at the end of each page so it
            runs after the page has hydrated) unless the visitor asked for reduced
            motion. Failsafe: if Motion.tsx hasn't started within 4 s (script error, blocked JS), drop the class
            so nothing stays hidden.
            Third line: html.intro-on shows the opening logo animation (Intro.tsx) on the homepage, once per browser
            session. Failsafe: if Intro.tsx has not started it within 5 s, it is removed and "pt-intro-done" fired. */}
        <script dangerouslySetInnerHTML={{ __html:
          `try{var l=localStorage.getItem("pt-lang");if(l==="en"||l==="mn")document.documentElement.lang=l}catch(e){}` +
          `var h=document.documentElement;if(!matchMedia("(prefers-reduced-motion: reduce)").matches){h.classList.add("js-motion");setTimeout(function(){if(!h.classList.contains("motion-ok"))h.classList.remove("js-motion")},4000)}` +
          `try{if(location.pathname==="/"&&h.classList.contains("js-motion")&&!sessionStorage.getItem("pt-intro")){h.classList.add("intro-on");setTimeout(function(){if(h.classList.contains("intro-on")&&!h.classList.contains("intro-run")){h.classList.remove("intro-on");dispatchEvent(new Event("pt-intro-done"))}},5000)}}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
