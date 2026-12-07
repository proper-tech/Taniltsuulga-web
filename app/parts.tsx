// Pieces shared by the homepage and the legal pages (/privacy, /terms): contact details, logo, footer.
import Link from "next/link";
import LangToggle from "./LangToggle";
import MobileNav from "./MobileNav";
import { T } from "./lang";

export const EMAIL = "propertech.official@gmail.com";
// Mongolian mobile numbers; tel: links need the +976 country code to dial from abroad
export const PHONES = ["6060 1202"]; // one number since 2026-12-05 (was 9473 9222 and 9526 9161)
export const INSTAGRAM = "propertech_official"; // tracking params from the share link stripped

// The ProperTech mark (the gold logo, 2026-11-11), traced flat: a hexagon shield with three arrows
// (up, out left, out right), two towers with windows, a row of five stars and a centre line to the base.
// Drawn in currentColor so it follows the text colour. Coordinates = the original artwork / 10.5.
// ponytail: one level of detail; the lower window rows are the first thing to drop if it ever goes under ~28px.
const STARS = [26.2, 37.6, 50, 62.4, 73.8];
// windows on the left half [x, y, w, h]; the right half is the mirror image
const WINDOWS = [
  [36, 33, 3.2, 6], [36, 41, 3.2, 6], [36, 49, 3.2, 11], [42, 31, 3.2, 6], [42, 39, 3.2, 6], [42, 47, 3.2, 13],
  [23.8, 50.5, 4.8, 9.5], [23.8, 76.5, 4.8, 8], [36, 76.5, 3.2, 8], [42, 76.5, 3.2, 8], [36, 87, 3.2, 5], [42, 87, 3.2, 5],
];
const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r}L${x + r * 0.25} ${y - r * 0.25}L${x + r} ${y}L${x + r * 0.25} ${y + r * 0.25}L${x} ${y + r}` +
  `L${x - r * 0.25} ${y + r * 0.25}L${x - r} ${y}L${x - r * 0.25} ${y - r * 0.25}Z`;

export function Mark() {
  return (
    <svg className="mark" viewBox="-2 -1 104 112" aria-hidden="true">
      {/* pathLength=1 lets the intro (Intro.tsx) draw the lines on with one stroke-dashoffset, whatever their length */}
      <path fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="miter" pathLength={1} d={
        "M43.8 11.4L50 2l6.2 9.4M50 2v58" +                                  // centre arrow, up
        "M31.4 60V27.6l15.3-8.1M53.3 19.5l15.3 8.1V60" +                     // the two towers
        "M31.4 42.9l-13.3 6.6v45.7L50 108l31.9-12.8V49.5l-13.3-6.6" +        // hexagon shield
        "M28.1 30.5L10.5 41v34.2M71.9 30.5L89.5 41v34.2" +                   // outer brackets
        "M18.1 75.2L2.4 84.8M6.2 75.2l-3.8 9.6 9 .9" +                       // arrow out, left
        "M81.9 75.2l15.7 9.6M93.8 75.2l3.8 9.6-9 .9" +                       // arrow out, right
        "M50 76.5V108"                                                       // centre line to the base
      } />
      <path fill="currentColor" d={STARS.map((x, i) => star(x, 68.6, i === 2 ? 5.4 : 4.5)).join("")} />
      {WINDOWS.flatMap(([x, y, w, h]) => [
        <rect key={`l${x},${y}`} x={x} y={y} width={w} height={h} fill="currentColor" />,
        <rect key={`r${x},${y}`} x={100 - x - w} y={y} width={w} height={h} fill="currentColor" />,
      ])}
    </svg>
  );
}

export function Logo() {
  return (
    // "/#top": a plain "/" link does not scroll when you are already on the homepage; "#top" always scrolls to the top
    <Link className="logo" href="/#top" aria-label="ProperTech">
      <Mark />

      <span>ProperTech</span>
    </Link>
  );
}

// Site header, shared by every page (redesign 2026-12-05): logo left, section links, contact button right; a
// sticky dark bar. Links point at "/#…" so they also work from the legal pages; on the homepage they just scroll.
// Under 60rem the links fold into the phone menu (MobileNav), which sits at the right edge.
// The old "Зар оруулах" (post a listing) button is gone: it linked to a localhost listing prototype that is not
// part of the furniture / interiors / developers concept.
// No "Contact" link: the button at the right goes to the same place (2026-12-05 cleanup).
const NAV: [string, string, string][] = [
  ["/#solutions", "Solutions", "Шийдлүүд"], ["/#work", "Our work", "Манай ажил"], ["/#how", "How it works", "Хэрхэн ажилладаг"],
  ["/#packages", "Packages", "Багц"], ["/#faq", "Questions", "Асуулт"],
];
export function SiteHeader() {
  const links = NAV.map(([href, en, mn]) => <a key={href} href={href}><T en={en} mn={mn} /></a>);
  return (
    <header className="masthead" id="top">
      <div className="container masthead__row">
        <Logo />
        <nav className="masthead__links" aria-label="Sections">{links}</nav>
        {/* the language switch is in reach from the first screen: here on wide screens, in the phone menu below */}
        <div className="masthead__lang"><LangToggle /></div>
        <a className="btn btn--primary btn--sm masthead__cta" href="/#contact"><T en="Get in touch" mn="Холбогдох" /></a>
        <MobileNav>{links}<LangToggle /></MobileNav>
      </div>
    </header>
  );
}

// Footer: logo and one line on what we do, link columns, then the EN/MN switch and the policies.
// The demo column links straight to the two demos this site hosts and to the complex demo at its own address.
const FOOT_DEMOS: [string, string, string][] = [
  ["/demos/furniture/index.html", "Furniture demo", "Тавилгын демо"],
  ["/demos/interior/index.html", "Interior demo", "Интерьерийн демо"],
  ["https://sebotse-seven.vercel.app/", "Complex demo", "Цогцолборын демо"],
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
          <span>© ProperTech</span>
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
