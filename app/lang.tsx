// EN/MN without client-side translation: every <T> renders BOTH languages as <span lang="en"> and
// <span lang="mn">, and globals.css hides the one that doesn't match <html lang>. Switching language is
// then just changing one attribute (LangToggle.tsx), so the page stays fully static/prerendered.
// LANG is the default for first-time visitors; a saved choice is applied before paint in layout.tsx.
export const LANG: "en" | "mn" = "mn";

export function T({ en, mn }: { en: string; mn: string }) {
  return <><span lang="en">{en}</span><span lang="mn">{mn}</span></>;
}

// The same, for headings that arrive line by line: every word sits in its own clipped box (.w) and rises out of
// it. Put data-lines on the heading; Motion.tsx finds which line each word is on and starts the lines one after
// another. Without the script, or under reduced motion, the words are simply there (globals.css, "lines").
export function TL({ en, mn }: { en: string; mn: string }) {
  const words = (s: string) => s.split(" ").map((w, i) => [i ? " " : "", <span key={i} className="w"><span>{w}</span></span>]);
  return <><span lang="en">{words(en)}</span><span lang="mn">{words(mn)}</span></>;
}
