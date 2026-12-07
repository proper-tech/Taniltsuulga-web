import type { Metadata, Viewport } from "next";
import { Geist, Cormorant_Garamond, Tinos } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { LANG } from "./lang";
import { SITE_URL } from "./site";
import "./globals.css";

// Redesign 2026-12-05 (dark product-site standard, quality bar Matterport / Vercel / Linear).
// One face for everything: Geist covers Latin and Cyrillic itself (incl. Ө ө Ү ү), so Mongolian and English
// headings now share a face. The old Hedvig + Lora pair (a serif with no Cyrillic, patched by Lora) is gone.
const geist = Geist({ variable: "--font-geist", subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["400", "500", "600"] });
// Headings (2026-12-07, owner request): an elegant serif. Cormorant Garamond has Cyrillic incl. Ө ө Ү ү (cyrillic-ext).
const serif = Cormorant_Garamond({ variable: "--font-serif", subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["500", "600", "700"], style: ["normal", "italic"] });
// Headings (2026-12-07, owner): Times New Roman. Tinos is its metric twin with full Cyrillic (Ө ө Ү ү), for phones
// that have no Times New Roman (Android); see --font-times in globals.css.
const tinos = Tinos({ variable: "--font-tinos", subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["400", "700"] });

// Mongolian first, then one English sentence, so a search in either language finds the page
const DESCRIPTION =
  "Үл хөдлөх хөрөнгө, тавилгын дэлгүүр, интерьерийн материалын компанид зориулсан интерактив 3D вэбсайт, платформ: бараагаа 3D-ээр үзүүлж, өрөөндөө байрлуулж, шал, ханаа бодит өрөөнд сонгуулна. " +
  "Interactive 3D websites for furniture stores, interior-material sellers and property developers in Mongolia.";

export const metadata: Metadata = {
  // Mongolian, to match the page (search results and the browser tab show these)
  title: "ProperTech | Үл хөдлөх, тавилга, интерьерийн 3D вэбсайт",
  description: DESCRIPTION,
  // Link previews (Instagram, Facebook, Messenger are where visitors come from): the picture is
  // app/opengraph-image.png, picked up by Next; metadataBase makes its address absolute.
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "ProperTech", locale: "mn_MN", alternateLocale: "en_US", url: "/",
    title: "ProperTech | Интерактив 3D вэбсайт", description: DESCRIPTION },
  twitter: { card: "summary_large_image" },
};

// the browser chrome (phone address bar, overscroll) matches the dark page
export const viewport: Viewport = { themeColor: "#08090b", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // lang drives which language is shown (globals.css hides the other one)
    // suppressHydrationWarning: the script below may change lang before React hydrates; that's intended
    <html lang={LANG} className={`${geist.variable} ${serif.variable} ${tinos.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint, so a returning English visitor never sees a flash of Mongolian.
            Second part: html.js-motion turns on the scroll reveals (Motion.tsx) unless the visitor asked for
            reduced motion. Failsafe: if Motion.tsx hasn't started within 4 s (script error, blocked JS), the class
            is dropped so nothing stays hidden. */}
        <script dangerouslySetInnerHTML={{ __html:
          `try{var l=localStorage.getItem("pt-lang");if(l==="en"||l==="mn")document.documentElement.lang=l}catch(e){}` +
          `var h=document.documentElement;if(!matchMedia("(prefers-reduced-motion: reduce)").matches){h.classList.add("js-motion");setTimeout(function(){if(!h.classList.contains("motion-ok"))h.classList.remove("js-motion")},4000)}` }} />
      </head>
      <body>
        {children}
        {/* Vercel Web Analytics: cookieless visit counts; does nothing until it is switched on in the Vercel project */}
        <Analytics />
      </body>
    </html>
  );
}
