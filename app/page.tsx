// ProperTech homepage, Studio theme (Hallmark redesign 2026-11-11): a design studio's proof sheet.
// Static server component. Client JS: the opening logo animation (Intro), the motion layer (Motion), the
// scroll-scrubbed hero (HeroScrub), the phone menu, the EN/MN switch.
import HeroScrub from "./HeroScrub";
import Motion from "./Motion";
import Intro from "./Intro";
import { T } from "./lang";
import { EMAIL, PHONES, INSTAGRAM, SiteHeader, Footer, Mark } from "./parts";

// The live demos still run from ~/ProperTech/blender-demo (preview server on :8930), not from this app.
// ponytail: localhost links only work on this Mac; move the demos in (or host them) before any deploy.
const DEMOS = "http://localhost:8930";

// The four demos, shown as zig-zag rows (picture one side, text the other; the sides swap each row).
// `how`: what a buyer does in the demo, shown as key-style chips. Taken from each demo's own on-screen hints
// (apartments.html "Scroll to watch it go up / Pick a floor and an apartment", tour.html "Drag to look around ·
// scroll to zoom", villa "Click any room on the plan", aerial "Drag left or right · arrow keys work too").
const WORK = [
  { n: "i", img: "/img/picker.jpg", href: `${DEMOS}/apartments.html?b=12`,
    en: ["Unit picker", "Scroll around the building, choose a floor, click a unit and see its layout in 3D."],
    mn: ["Байр сонгогч", "Барилгыг тойрон гүйлгэж, давхраа сонгоод, байр дээр дарж 3D зохион байгуулалтыг нь харна."],
    how: [["Scroll", "Гүйлгэх"], ["Pick a floor", "Давхраа сонгох"], ["Click an apartment", "Байр дээр дарах"]] },
  { n: "ii", img: "/img/tour-living.jpg", href: `${DEMOS}/tour.html`,
    en: ["360° virtual tour", "Stand inside every room before it exists. Hotspots move buyers from room to room."],
    mn: ["360° виртуал аялал", "Одоо байхгүй өрөө бүрийн дотор зогсож үз. Цэг дээр дарж өрөө хооронд шилжинэ."],
    how: [["Drag to look around", "Чирж эргэн харах"], ["Scroll to zoom", "Гүйлгэж томруулах"], ["Click a hotspot", "Цэг дээр дарах"]] },
  { n: "iii", img: "/img/cutaway.jpg", href: `${DEMOS}/villa/`,
    en: ["Floor plans & walkthrough", "Clickable floor plans, a guided room-by-room route and a “you are here” map."],
    mn: ["Давхрын зураг ба аялал", "Дарж болох давхрын зураг, алхам алхмаар хөтлөх маршрут, «Та энд байна» тэмдэг."],
    how: [["Click a room", "Өрөө дээр дарах"], ["Follow the route", "Маршрутаар явах"]] },
  { n: "iv", img: "/img/aerial.jpg", href: `${DEMOS}/romana/aerial.html`,
    en: ["Location & aerial", "Fly around the real neighbourhood, built from map data, and show buyers what’s nearby."],
    mn: ["Байршил, агаараас", "Газрын зургийн мэдээллээс бүтээсэн бодит хорооллыг тойрон нисэж, ойр орчинд юу байгааг харуулна."],
    how: [["Drag to fly around", "Чирж тойрон нисэх"], ["← → keys", "← → товч"]] },
];


const PACKAGES = [
  { hi: false, tag: null, name: ["Images", "Зураг"],
    items: [["Scroll-animated building reveal", "Скроллоор хөдөлдөг барилгын танилцуулга"], ["Location page with map", "Байршлын хуудас, газрын зураг"], ["Enquiry section", "Холбоо барих хэсэг"]] },
  { hi: true, tag: ["Most requested", "Хамгийн их сонгогддог"], name: ["Interactive 3D", "Interactive 3D"],
    items: [["Everything in Images", "«Зураг» багцын бүх зүйл"], ["Interactive unit picker", "Интерактив байр сонгогч"], ["3D layout for every unit", "Байр бүрийн 3D зохион байгуулалт"], ["360° tour of the show unit", "Загвар байрны 360° аялал"]] },
  { hi: false, tag: null, name: ["Website", "Вебсайт"],
    items: [["Everything in Interactive 3D", "«Interactive 3D» багцын бүх зүйл"], ["3D aerial fly-around", "Хорооллыг тойрон нисэх 3D"], ["360° tours of every layout", "Бүх өрөөний 360° аялал"], ["English and Mongolian", "Англи, монгол хэл"]] },
];

export default function Home() {
  return (
    <>
      {/* Opening logo animation (Intro.tsx plays it). Server-rendered so it covers the page from the first paint;
          hidden by CSS unless the pre-paint script in layout.tsx added html.intro. */}
      <div className="intro" aria-hidden="true">
        <span className="logo intro__lockup"><Mark /><span className="intro__word"><span>ProperTech</span></span></span>
      </div>
      <SiteHeader over />

      <main>
        {/* Scroll-scrubbed aerial: the section is taller than the screen and its frame is pinned, so scrolling
            down pulls the camera back from a tower's glass facade to the whole skyline at dusk ("see it up
            close, feel the surroundings"), and scrolling up goes back in. The header floats over it; the
            headline sits low, where the image fades into the page. */}
        <section className="hero" id="hero">
          <div className="hero__pin">
            <HeroScrub base="/seq/skyline" count={90} />
            <div className="container hero__content">
              <h1><T en="See it up close. Feel the surroundings." mn="Ойроос харж орчноо мэдэр" /></h1>
              <div className="actions">
                <a className="btn btn--primary" href="#contact"><T en="Contact us" mn="Холбоо барих" /></a>
                <a className="btn btn--veil" href="#work"><T en="Explore the project" mn="Төсөлтэй танилцах" /></a>
              </div>
            </div>
          </div>
        </section>


        <section className="work" id="work">
          <div className="container">
            <div className="head">
              <h2><T en="Four tools, one goal." mn="Дөрвөн хэрэгсэл, нэг зорилго." /></h2>
              <p className="lead"><T en="Everything below is a working demo. Click through and try it yourself." mn="Доорх бүх зүйл ажиллаж байгаа демо. Дарж, өөрөө туршаад үзээрэй." /></p>
            </div>
            <ol className="demos">
              {WORK.map((w, i) => (
                <li key={w.n} className="demo">
                  {/* the picture is a second, mouse-only way in: the button below is the one keyboards and
                      screen readers get, so the picture stays out of the tab order */}
                  <a className="demo__shot" href={w.href} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
                    <img src={w.img} alt="" loading="lazy" />
                  </a>
                  <div className="demo__txt">
                    <span className="demo__n">{String(i + 1).padStart(2, "0")}</span>
                    <h3><T en={w.en[0]} mn={w.mn[0]} /></h3>
                    <p className="demo__line"><T en={w.en[1]} mn={w.mn[1]} /></p>
                    <ul className="chips">{w.how.map(([en, mn]) => <li key={en}><T en={en} mn={mn} /></li>)}</ul>
                    <a className="btn btn--quiet" href={w.href} target="_blank" rel="noopener"><T en="Open the live demo" mn="Демо нээх" /></a>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>


        <section className="packages" id="packages">
          <div className="container">
            <div className="head">
              <h2><T en="Pick the scope that fits." mn="Төсөлдөө тохирсныг сонго." /></h2>
              <p className="lead"><T en="See your plans for real." mn="Төлөвлөгөөгөөний зургаа бодитоор хар" /></p>
            </div>
            <div className="specimens">
              {PACKAGES.map(p => (
                <article key={p.name[0]} className={`specimen crop${p.hi ? " specimen--hi" : ""}`}>
                  <div className="specimen__top">
                    <h3><T en={p.name[0]} mn={p.name[1]} /></h3>
                    {p.tag && <span className="specimen__tag"><T en={p.tag[0]} mn={p.tag[1]} /></span>}
                  </div>
                  <ul>{p.items.map(([en, mn]) => <li key={en}><T en={en} mn={mn} /></li>)}</ul>
                  <div className="specimen__foot">
                    <span className="specimen__price"><T en="Pricing on request" mn="Үнийг тохиролцоно" /></span>
                    {p.hi
                      ? <a className="btn" href="#contact"><T en="Contact us" mn="Холбоо барих" /></a>
                      : <a className="btn btn--quiet" href="#contact"><T en="Ask about it" mn="Асуух" /></a>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="contact" id="contact">
          <div className="container contact__grid">
            <div>
              <h2><T en="Let’s put your building online." mn="Барилгаа онлайнд гаргая." /></h2>
              <div className="actions">
                <a className="btn btn--primary" href={`mailto:${EMAIL}`}><T en="Contact us" mn="Холбоо барих" /></a>
              </div>
            </div>
            <dl className="lines">
              <div><dt><T en="Email" mn="Имэйл" /></dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
              <div><dt><T en="Phone" mn="Утас" /></dt>
                <dd>{PHONES.map(p => <a key={p} href={`tel:+976${p.replaceAll(" ", "")}`}>+976 {p}</a>)}</dd>
              </div>
              <div><dt>Instagram</dt><dd><a href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener">@{INSTAGRAM}</a></dd></div>
              <div><dt><T en="Studio" mn="Байршил" /></dt><dd><T en="Ulaanbaatar" mn="Улаанбаатар" /></dd></div>
            </dl>
          </div>
        </section>
      </main>

      <Footer />
      {/* last, so its effect runs after the whole page has hydrated (it rewrites headings into words) */}
      <Motion />
      <Intro />
    </>
  );
}
