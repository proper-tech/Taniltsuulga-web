"use client";
// EN/MN switch. Every translatable string is written inline as <T en="…" mn="…" />,
// so the English and Mongolian sit side by side in page.tsx and can't drift apart.
import { createContext, useContext, useEffect, useState } from "react";

type Lang = "en" | "mn";
const LangCtx = createContext<{ lang: Lang; toggle: () => void }>({ lang: "en", toggle: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  // Always start as "en" so the server HTML and the first client render match (no hydration error),
  // then switch to the saved choice right after mount.
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    try { if (localStorage.getItem("pt-lang") === "mn") setLang("mn"); } catch {} // private mode: ignore
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang; // CSS uses html[lang="mn"] for the smaller MN headline
    try { localStorage.setItem("pt-lang", lang); } catch {}
  }, [lang]);

  return (
    <LangCtx.Provider value={{ lang, toggle: () => setLang(l => (l === "en" ? "mn" : "en")) }}>
      {children}
    </LangCtx.Provider>
  );
}

export const useLang = () => useContext(LangCtx);

export function T({ en, mn }: { en: string; mn: string }) {
  return <>{useLang().lang === "mn" ? mn : en}</>;
}

// The button shows the language you'd switch TO
export function LangToggle() {
  const { lang, toggle } = useLang();
  return (
    <button className="lang" onClick={toggle} aria-label="Switch language">
      {lang === "en" ? "MN" : "EN"}
    </button>
  );
}
