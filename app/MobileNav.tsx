"use client";
// Phone menu (shown under 820px, where the centred nav is hidden). <details> gives open/close for free,
// including keyboard support; the only JavaScript closes the menu after a link is tapped.
export default function MobileNav({ children }: { children: React.ReactNode }) {
  return (
    <details className="mnav" onClick={e => { if ((e.target as HTMLElement).closest("a")) e.currentTarget.open = false; }}>
      <summary aria-label="Menu / Цэс"><span /></summary>
      <div className="sheet">{children}</div>
    </details>
  );
}
