import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import localFont from "next/font/local";
import { LangProvider } from "./lang";
import "./globals.css";

// Display face for headings + logo. Free for commercial use; the licence forbids modifying the files,
// so they're the original woff2s from ~/Downloads/MangoGrotesque, untouched.
// Mango has NO Cyrillic, so the CSS stack is Mango → Oswald: the browser picks Oswald letter by letter
// for Mongolian text. adjustFontFallback is off because its default (a size-adjusted Arial face) has
// Cyrillic too and would catch Mongolian before Oswald ever got the chance.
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
const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});
const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});

export const metadata: Metadata = {
  title: "ProperTech | 3D sales websites for property developers",
  description:
    "Interactive 3D sales websites for property developers: buyers pick a floor, open a unit and walk through it before the building exists.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mango.variable} ${oswald.variable} ${sans.variable}`}>
      <body>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
