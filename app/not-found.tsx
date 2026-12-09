// Shown for any address that does not exist: the same header and footer, both languages, and two ways on.
import type { Metadata } from "next";
import { T } from "./lang";
import { SiteHeader, Footer } from "./parts";
import Motion from "./Motion";

export const metadata: Metadata = { title: "Хуудас олдсонгүй | Тусгал XP", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="container missing">
        <p className="missing__code">404</p>
        <h1><T en="This page does not exist." mn="Ийм хуудас алга байна." /></h1>
        <p className="missing__lead">
          <T en="The link may be old or mistyped. The homepage has everything we build, with working demos."
             mn="Холбоос хуучирсан эсвэл буруу бичигдсэн байж магадгүй. Бидний бүтээдэг бүхэн, ажилладаг демотойгоо нүүр хуудсанд бий." />
        </p>
        <div className="actions">
          <a className="btn btn--primary" href="/"><T en="Go to the homepage" mn="Нүүр хуудас руу очих" /></a>
          <a className="btn" href="/#contact"><T en="Get in touch" mn="Холбогдох" /></a>
        </div>
      </main>
      <Footer />
      <Motion />
    </>
  );
}
