import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { LANG } from "./lang";
import "./globals.css";

// Redesign 2026-12-05 (dark product-site standard, quality bar Matterport / Vercel / Linear).
// One face for everything: Geist covers Latin and Cyrillic itself (incl. Ө ө Ү ү), so Mongolian and English
// headings now share a face. The old Hedvig + Lora pair (a serif with no Cyrillic, patched by Lora) is gone.
const geist = Geist({ variable: "--font-geist", subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  // Mongolian, to match the page (search results and the browser tab show these)
  title: "ProperTech | Үл хөдлөх, тавилга, интерьерийн 3D вэбсайт",
  description:
    "Үл хөдлөх хөрөнгө, тавилгын дэлгүүр, интерьерийн материалын компанид зориулсан интерактив 3D вэбсайт, платформ: бараагаа 3D-ээр үзүүлж, өрөөндөө байрлуулж, шал, ханаа бодит өрөөнд сонгуулна.",
};

// the browser chrome (phone address bar, overscroll) matches the dark page
export const viewport: Viewport = { themeColor: "#08090b", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // lang drives which language is shown (globals.css hides the other one)
    // suppressHydrationWarning: the script below may change lang before React hydrates; that's intended
    <html lang={LANG} className={geist.variable} suppressHydrationWarning>
      <head>
        {/* Runs before first paint, so a returning English visitor never sees a flash of Mongolian.
            Second part: html.js-motion turns on the scroll reveals (Motion.tsx) unless the visitor asked for
            reduced motion. Failsafe: if Motion.tsx hasn't started within 4 s (script error, blocked JS), the class
            is dropped so nothing stays hidden. */}
        <script dangerouslySetInnerHTML={{ __html:
          `try{var l=localStorage.getItem("pt-lang");if(l==="en"||l==="mn")document.documentElement.lang=l}catch(e){}` +
          `var h=document.documentElement;if(!matchMedia("(prefers-reduced-motion: reduce)").matches){h.classList.add("js-motion");setTimeout(function(){if(!h.classList.contains("motion-ok"))h.classList.remove("js-motion")},4000)}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
