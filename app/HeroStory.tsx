"use client";
// The hero: four short clips played one after another, with a crossfade between them, looping forever.
// The clips (public/video/story-1.mp4 ... story-4.mp4, made by blender-demo/story_clips.py from the Blender
// render skyline_story.py) tell one story: 1 a floor plan rises into a skyscraper, 2 the camera climbs it above
// the city, 3 it pulls away while the city turns into an architectural model, 4 the model turns back into the
// blueprint of the floor plan. Clip 4 ends where clip 1 begins, so the loop has no seam either.
//
// Every clip file ends with CROSS seconds of the NEXT clip's opening (identical pictures). A fade between two
// identical pictures is invisible, so the crossfade looks like one continuous shot. The next clip starts
// playing from its first frame as the current one enters its last CROSS seconds.
//
// The first frame is also a plain <img> under the videos: it shows before anything loads, and is all that shows
// for visitors who ask for reduced motion. Playback pauses when the hero is off screen or the tab is hidden.
import { useEffect, useRef } from "react";

const CLIPS = 4;
const CROSS = 0.5; // seconds of overlap appended to each clip (story_clips.py OVERLAP frames / 24 fps)

export default function HeroStory({ base }: { base: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // the still frame stays
    const el = box.current!;
    const vids = [...el.querySelectorAll("video")] as HTMLVideoElement[];
    let cur = 0, fading = false, visible = true, raf = 0, timer = 0;

    const warm = (i: number) => { vids[i % CLIPS].preload = "auto"; };   // start fetching a clip ahead of its turn
    const show = (i: number, on: boolean) => vids[i].classList.toggle("on", on);

    // Called often: every animation frame, and from each video's own timeupdate/ended events, so a throttled
    // requestAnimationFrame (a slow or half-hidden tab) can never leave the film stuck at the end of a clip.
    const check = () => {
      const v = vids[cur];
      if (fading || !v.duration) return;
      warm(cur + 2);
      if (v.currentTime >= v.duration - CROSS || v.ended) {   // entering the overlap: bring the next clip in
        const next = (cur + 1) % CLIPS, n = vids[next];
        fading = true;
        // start in step with the current clip (it may already be a few ms into the overlap), so the fade blends
        // the same frame from both files even in the fast street-level move
        n.currentTime = Math.max(0, v.currentTime - (v.duration - CROSS));
        n.play().catch(() => { /* autoplay blocked: the current clip simply keeps going */ });
        show(next, true);
        timer = window.setTimeout(() => {                   // the fade is over: retire the old clip
          show(cur, false); v.pause(); v.currentTime = 0;
          cur = next; fading = false;
        }, CROSS * 1000);
      }
    };
    const step = () => { raf = requestAnimationFrame(step); if (!vids[cur].paused) check(); };

    const play = () => {
      if (!visible || document.hidden) return;
      vids[cur].play().catch(() => { /* blocked: the first frame stays */ });
      if (fading) vids[(cur + 1) % CLIPS].play().catch(() => {});
    };
    const pause = () => vids.forEach(v => v.pause());

    show(0, true); warm(1);
    vids.forEach(v => { v.addEventListener("timeupdate", check); v.addEventListener("ended", check); });
    play();
    raf = requestAnimationFrame(step);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); }, { threshold: 0.05 });
    io.observe(el);
    const vis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", vis);

    return () => { vids.forEach(v => { v.removeEventListener("timeupdate", check); v.removeEventListener("ended", check); }); cancelAnimationFrame(raf); clearTimeout(timer); io.disconnect(); document.removeEventListener("visibilitychange", vis); pause(); };
  }, [base]);

  return (
    <div ref={box} className="hero__reel" aria-hidden="true">
      <img className="hero__still" src={`${base}-poster.jpg`} alt="" fetchPriority="high" />
      {Array.from({ length: CLIPS }, (_, i) => (
        <video key={i} className="hero__vid" src={`${base}-${i + 1}.mp4`} poster={i === 0 ? `${base}-poster.jpg` : undefined} muted playsInline preload={i === 0 ? "auto" : "metadata"} />
      ))}
    </div>
  );
}
