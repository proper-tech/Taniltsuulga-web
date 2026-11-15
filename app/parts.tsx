// Pieces shared by the homepage and the legal pages (/privacy, /terms): contact details, logo, footer.
import Link from "next/link";
import LangToggle from "./LangToggle";
import MobileNav from "./MobileNav";
import { T } from "./lang";

export const EMAIL = "propertech.official@gmail.com";
// Mongolian mobile numbers; tel: links need the +976 country code to dial from abroad
export const PHONES = ["9473 9222", "9526 9161"];
export const INSTAGRAM = "propertech_official"; // tracking params from the share link stripped
// The listing site's "post a listing" page (the ger360 prototype, ~/Desktop/listing-web-main, its #/post route).
// ponytail: localhost only works on this Mac while that prototype runs; swap in its real address once deployed.
export const POST_LISTING = "http://localhost:3000/#/post";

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

// Site header, shared by every page: nav links top left, logo centred, contact button top right.
// Links point at "/#…" so they also work from the legal pages; on the homepage they just scroll.
// Under 60rem the links fold into the phone menu (MobileNav) on the left.
export function SiteHeader({ over = false }: { over?: boolean }) {
  const links = (
    <>
      <a href="/#work"><T en="Work" mn="Бүтээл" /></a>
      <a href="/#packages"><T en="Packages" mn="Багц" /></a>
      <a href="/#contact"><T en="Contact" mn="Холбоо барих" /></a>
    </>
  );
  const post = <T en="Post a listing" mn="Зар оруулах" />;
  return (
    // over: floats transparently on top of the homepage video instead of sitting on the page as a sticky bar
    <header className={`masthead${over ? " masthead--over" : ""}`} id="top">
      <div className="container masthead__row">
        <nav className="masthead__links" aria-label="Sections">{links}</nav>
        {/* phones: no room for a second button in the bar, so "Зар оруулах" moves into the menu */}
        <MobileNav>{links}<a className="mnav__post" href={POST_LISTING} target="_blank" rel="noopener">{post}</a></MobileNav>
        <Logo />
        <div className="masthead__cta">
          <a className="btn btn--quiet masthead__post" href={POST_LISTING} target="_blank" rel="noopener">{post}</a>
          <a className="btn btn--primary" href="/#contact"><T en="Contact us" mn="Холбоо барих" /></a>
        </div>
      </div>
    </header>
  );
}

// Footer (2026-11-11, laid out like the listing-site footer you sent): four link columns, then the EN/MN switch (right-aligned, above
// the closing line). (The logo + pitch row and the © line were removed 2026-11-14 at the owner's request.) Links go to "/#…" so they work from the legal pages too.
const FOOT_DEMOS: [string, string][] = [["Unit picker", "Байр сонгогч"], ["360° virtual tour", "360° виртуал аялал"], ["Floor plans & walkthrough", "Давхрын зураг ба аялал"], ["Location & aerial", "Байршил, агаараас"]];
export function Footer() {
  return (
    <footer className="foot">
      <div className="container">
        <div className="foot__cols">
          <nav aria-label="Site"><p className="foot__h"><T en="Links" mn="Холбоос" /></p>
            <a href="/#work"><T en="Work" mn="Бүтээл" /></a>
            <a href="/#packages"><T en="Packages" mn="Багц" /></a>
            <a href="/#contact"><T en="Contact" mn="Холбоо барих" /></a>
          </nav>
          <nav aria-label="Demos"><p className="foot__h"><T en="Demos" mn="Демо" /></p>
            {FOOT_DEMOS.map(([en, mn]) => <a key={en} href="/#work"><T en={en} mn={mn} /></a>)}
          </nav>
          <div><p className="foot__h"><T en="Contact" mn="Холбоо барих" /></p>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            {PHONES.map(p => <a key={p} href={`tel:+976${p.replaceAll(" ", "")}`}>+976 {p}</a>)}
            <a href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener">@{INSTAGRAM}</a>
          </div>
          <nav aria-label="Legal"><p className="foot__h"><T en="Policies" mn="Бодлого" /></p>
            <Link href="/privacy"><T en="Privacy Policy" mn="Нууцлалын бодлого" /></Link>
            <Link href="/terms"><T en="User Agreement" mn="Үйлчилгээний нөхцөл" /></Link>
          </nav>
        </div>
        <div className="foot__lang"><LangToggle /></div>
        <div className="foot__rule" />
      </div>
    </footer>
  );
}
