// Pieces shared by the homepage and the legal pages (/privacy, /terms): contact details, logo, footer.
import Link from "next/link";
import LangToggle from "./LangToggle";
import ThemeToggle from "./ThemeToggle";
import MobileNav from "./MobileNav";
import { T } from "./lang";

export const EMAIL = "contact@tusgalxp.com"; // since 2026-12-09 (was propertech.official@gmail.com)
// Mongolian mobile numbers; tel: links need the +976 country code to dial from abroad
export const PHONES = ["6060 0212"]; // since 2026-12-08 (was 6060 1202; before 2026-12-05, 9473 9222 and 9526 9161)
export const INSTAGRAM = "tusgal_xp"; // since 2026-12-09 (was propertech_official)

// The Tusgal XP mark (the gold logo, 2026-11-11, from when the studio was ProperTech), traced flat: a hexagon shield
// with three arrows (up, out left, out right), two towers and a row of stars. Coordinates = the original artwork / 10.5.
// Drawn for the sizes it is actually used at, 28-40px (2026-12-08, owner: the footer logo "looks strange, make it
// read well"): the original's tower windows and five small stars turned to grey noise at that size, so, like the
// browser-tab icon (icon.svg), it has thicker lines, no windows and three larger stars. currentColor throughout.
const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}` +
  `L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z`;

export function Mark() {
  return (
    <svg className="mark" viewBox="-3 -2 106 114" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="miter" strokeLinecap="square" d={
        "M43.8 11.4L50 2l6.2 9.4M50 2v56" +                                  // centre arrow, up
        "M31.4 58V27.6l15.3-8.1M53.3 19.5l15.3 8.1V58" +                     // the two towers
        "M31.4 42.9l-13.3 6.6v45.7L50 108l31.9-12.8V49.5l-13.3-6.6" +        // hexagon shield
        "M28.1 30.5L10.5 41v34.2M71.9 30.5L89.5 41v34.2" +                   // outer brackets
        "M18.1 75.2L2.4 84.8M81.9 75.2l15.7 9.6" +                           // arrows out, left and right
        "M50 80V108"                                                         // centre line to the base
      } />
      <path fill="currentColor" d={[star(31.6, 68.6, 5.2), star(50, 68.6, 7), star(68.4, 68.6, 5.2)].join("")} />
    </svg>
  );
}

export function Logo() {
  return (
    // The landing page (2026-12-15, owner). From another page it is an ordinary link home; on the homepage itself
    // Intro.tsx takes the click: it jumps to the top behind the intro and replays it. (The old "/#top" did nothing
    // on a second click, once the address already ended in #top.)
    <Link className="logo" href="/" aria-label="Тусгал XP">
      <Mark />

      <span><T en="Tusgal XP" mn="Тусгал XP" /></span>
    </Link>
  );
}

// Site header, shared by every page (redesign 2026-12-05): logo left, section links, contact button right; a
// sticky dark bar. Links point at "/#…" so they also work from the legal pages; on the homepage they just scroll.
// Under 60rem the links fold into the phone menu (MobileNav), which sits at the right edge.
// The old "Зар оруулах" (post a listing) button is gone: it linked to a localhost listing prototype that is not
// part of the furniture / interiors / developers concept.
// No "Contact" link: the button at the right goes to the same place (2026-12-05 cleanup).
// Pricing and About are pages of their own since 2026-12-15 (Pricing took the place of the Packages link).
const NAV: [string, string, string][] = [
  ["/#solutions", "Solutions", "Шийдлүүд"], ["/#how", "How it works", "Хэрхэн ажилладаг"],
  ["/pricing", "Pricing", "Үнэ"], ["/about", "About", "Бидний тухай"],
];
export function SiteHeader() {
  const links = NAV.map(([href, en, mn]) => <a key={href} href={href}><T en={en} mn={mn} /></a>);
  return (
    <header className="masthead" id="top">
      <div className="container masthead__row">
        <Logo />
        <nav className="masthead__links" aria-label="Sections">{links}</nav>
        {/* the language switch is in reach from the first screen: here on wide screens, in the phone menu below */}
        <div className="masthead__lang"><ThemeToggle /><LangToggle /></div>
        <a className="btn btn--primary btn--sm masthead__cta" href="/#contact"><T en="Get in touch" mn="Холбогдох" /></a>
        <MobileNav>{links}<div className="mnav__prefs"><LangToggle /><ThemeToggle /></div></MobileNav>
      </div>
    </header>
  );
}

// Footer: logo and one line on what we do, link columns, then the EN/MN switch and the policies.
// The demo column links straight to the two demos this site hosts and to the complex demo at its own address.
const FOOT_DEMOS: [string, string, string][] = [
  ["/demos/furniture/index.html", "Furniture demo", "Тавилгын демо"],
  ["/demos/interior/index.html", "Interior demo", "Интерьерийн демо"],
  ["https://sebotse.vercel.app/", "Complex demo", "Цогцолборын демо"],
  ["/demos/residence", "Luxury residence demo", "Тансаг орон сууцны демо"],
];
export function Footer() {
  return (
    <footer className="foot">
      <div className="container">
        <div className="foot__top">
          <div className="foot__brand">
            <Logo />
            <p><T en="Interactive 3D websites for furniture stores, interior-material sellers and property developers. Ulaanbaatar."
                  mn="Тавилгын дэлгүүр, интерьерийн материал, барилгын компаниудад зориулсан интерактив 3D вэбсайт. Улаанбаатар." /></p>
          </div>
          <nav aria-label="Site"><p className="foot__h"><T en="Site" mn="Хуудас" /></p>
            {NAV.map(([href, en, mn]) => <a key={href} href={href}><T en={en} mn={mn} /></a>)}
          </nav>
          <nav aria-label="Demos"><p className="foot__h"><T en="Demos" mn="Демо" /></p>
            {FOOT_DEMOS.map(([href, en, mn]) => <a key={href} href={href} target="_blank" rel="noopener"><T en={en} mn={mn} /></a>)}
          </nav>
          <div><p className="foot__h"><T en="Contact" mn="Холбоо барих" /></p>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            {PHONES.map(p => <a key={p} href={`tel:+976${p.replaceAll(" ", "")}`}>+976 {p}</a>)}
            <a href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener">@{INSTAGRAM}</a>
          </div>
        </div>
        <div className="foot__bottom">
          {/* no year: with cacheComponents a bare new Date() in a prerendered component is a build error, and a
              hardcoded year goes stale */}
          <span>© <T en="Tusgal XP" mn="Тусгал XP" /></span>
          <nav aria-label="Legal">
            <Link href="/privacy"><T en="Privacy Policy" mn="Нууцлалын бодлого" /></Link>
            <Link href="/terms"><T en="User Agreement" mn="Үйлчилгээний нөхцөл" /></Link>
          </nav>
          <LangToggle />
        </div>
      </div>
    </footer>
  );
}
