"use client";
// A statement that lights up word by word as it is scrolled through: every word starts dim and comes to full
// strength when the reading point reaches it. The scroll position is written once per frame as --p (0..1) on the
// paragraph; each word knows its place (--i of --n) and globals.css ("scrub") does the rest, so React never
// re-renders. Without the script, or under reduced motion, the whole statement is simply at full strength.
// Small pictures can sit in the sentence beside the words they belong to (a habit of the studio sites on
// awwwards the owner pointed at): they grow into place as their word is reached, and a picture under the mouse
// opens up over the line (2026-12-08). A word written *like this* is one of the things we make: it comes up in the
// accent colour.
import { useEffect, useRef } from "react";

export default function Scrub({ en, mn }: { en: string; mn: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !document.documentElement.classList.contains("js-motion")) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = innerHeight;
      // 0 when its top is 85% down the screen, 1 when its bottom has come up to 45%
      const p = (vh * 0.85 - r.top) / Math.max(1, r.height + vh * 0.4);
      el.style.setProperty("--p", String(Math.min(1, Math.max(0, p))));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  // a word written [[/path/to/picture]] becomes that picture, set into the line like a word; anything written
  // right after the brackets (a comma, a case ending) stays as text instead of ending up in the picture's path
  const words = (s: string) => {
    const w = s.split(" ");
    return w.map((x, i) => {
      const pic = /^\[\[(.+?)\]\](.*)$/.exec(x);
      return (
        <span key={i} style={{ "--i": i, "--n": w.length } as React.CSSProperties}>
          {pic ? <><img className="scrub__pic" src={pic[1]} alt="" loading="lazy" />{pic[2]}</>
            : x.startsWith("*") ? <em className="scrub__em">{x.replaceAll("*", "")}</em> : x}{" "}
        </span>
      );
    });
  };
  return <p ref={ref} className="scrub"><span lang="en">{words(en)}</span><span lang="mn">{words(mn)}</span></p>;
}
