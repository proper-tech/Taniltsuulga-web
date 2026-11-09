// The site shows Mongolian only (decided 2026-11-08, when the EN/MN switch was removed).
// Every string still carries both languages as <T en="…" mn="…" />, so bringing English back
// is a one-line change to LANG. Plain server component: no client JS, no flash of the wrong language.
export const LANG: "en" | "mn" = "mn";

export function T({ en, mn }: { en: string; mn: string }) {
  return <>{LANG === "mn" ? mn : en}</>;
}
