"use client";
// Light / dark switch (2026-12-15, owner: "a switchable light/dark mode"). Dark is the site's own look and the
// default; light sets <html data-theme="light">, which swaps the colour tokens in globals.css ("light theme").
// The choice is kept in localStorage under "pt-theme" and applied before first paint by the script in layout.tsx,
// so a returning visitor never sees the other theme flash. Both icons are in the markup and CSS shows the one
// that fits, so the server HTML and the client agree whatever the theme.
export default function ThemeToggle() {
  const flip = () => {
    const html = document.documentElement, light = html.dataset.theme !== "light";
    if (light) html.dataset.theme = "light"; else delete html.dataset.theme;
    try { localStorage.setItem("pt-theme", light ? "light" : "dark"); } catch {} // blocked storage: still switches
  };
  return (
    <button type="button" className="theme" onClick={flip} aria-label="Light or dark / Гэрэл эсвэл харанхуй">
      {/* sun: shown on the dark theme, it switches to light */}
      <svg className="theme__sun" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
      {/* moon: shown on the light theme, it switches back to dark */}
      <svg className="theme__moon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
    </button>
  );
}
