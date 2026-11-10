// Pieces shared by the homepage and the legal pages (/privacy, /terms): contact details, logo, footer.
import Link from "next/link";
import LangToggle from "./LangToggle";
import { T } from "./lang";

export const EMAIL = "propertech.official@gmail.com";
// Mongolian mobile numbers; tel: links need the +976 country code to dial from abroad
export const PHONES = ["9473 9222", "9526 9161"];
export const INSTAGRAM = "propertech_official"; // tracking params from the share link stripped

export function Logo() {
  return (
    // "/#top": a plain "/" link does not scroll when you are already on the homepage; "#top" always scrolls to the top
    <Link className="logo" href="/#top" aria-label="ProperTech">
      {/* Demo mark: a "P" built like a tower. The stem is the building's core; the bowl is a
          facade attached to it, with two window openings cut out (evenodd), so the floors read
          as the P's counter. Placeholder until a real logo is designed. */}
      <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="5" y="3" width="6.5" height="26" fill="currentColor" />
        <path fill="var(--brass)" fillRule="evenodd"
              d="M11 3h16v16H11z M14.2 6.2h9.6v3.6h-9.6z M14.2 12.2h9.6v3.6h-9.6z" />
      </svg>
      <span>Proper<i>Tech</i></span>
    </Link>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="ft-l">
          <span>© 2026 ProperTech</span>
          <Link href="/privacy"><T en="Privacy Policy" mn="Нууцлалын бодлого" /></Link>
          <Link href="/terms"><T en="User Agreement" mn="Үйлчилгээний нөхцөл" /></Link>
        </div>
        <LangToggle />
      </div>
      <div className="wrap credits">
        <T en="All imagery rendered in-house." mn="Бүх зураг манай студийн рендер." />
      </div>
    </footer>
  );
}
