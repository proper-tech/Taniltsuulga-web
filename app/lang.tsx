// EN/MN without client-side translation: every <T> renders BOTH languages as <span lang="en"> and
// <span lang="mn">, and globals.css hides the one that doesn't match <html lang>. Switching language is
// then just changing one attribute (LangToggle.tsx), so the page stays fully static/prerendered.
// LANG is the default for first-time visitors; a saved choice is applied before paint in layout.tsx.
export const LANG: "en" | "mn" = "mn";

export function T({ en, mn }: { en: string; mn: string }) {
  return <><span lang="en">{en}</span><span lang="mn">{mn}</span></>;
}
