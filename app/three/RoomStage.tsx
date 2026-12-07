"use client";
// The "how it works" stage: reserves a 4:3 box (.stage3d--room) and mounts the photo-real sequence (RoomRender:
// drawing -> clay model -> real render -> finishes) only when the box is within 400px of the screen. Decorative:
// hidden from assistive tech; the three steps beside it carry the meaning. It needs no WebGL. (The earlier
// box-built WebGL room, RoomAssembly, is kept in the folder but no longer used, owner 2026-12-07.) Where it plays by itself
// (phones, tablets) a "Replay" pill appears when it has finished; it is a pointer-only extra, out of the tab order.
import { useRef, useState, useEffect } from "react";
import { useEnv, useInView } from "./hooks";
import RoomRender from "./RoomRender";
import { T } from "../lang";

export default function RoomStage() {
  const ref = useRef<HTMLDivElement>(null);
  const env = useEnv();
  const near = useInView(ref, "400px");
  const [mounted, setMounted] = useState(false); // once loaded it stays; it only draws when its progress changes
  useEffect(() => { if (near) setMounted(true); }, [near]);
  const [run, setRun] = useState(0);       // bump to play again
  const [done, setDone] = useState(false); // the self-playing run has finished
  const mode = env?.reduced ? "static" : env?.small ? "play" : "scroll";

  return (
    <div ref={ref} className="stage3d stage3d--room" aria-hidden="true">
      {env && mounted && (
        // wide screens: scrubbed by the scroll; phones and tablets: plays once when it comes into view
        <RoomRender host={ref} mode={mode} run={run} onDone={() => setDone(true)} />
      )}
      {mode === "play" && (
        <button type="button" tabIndex={-1} className={`stage3d__replay${done ? " is-on" : ""}`}
          onClick={() => { setDone(false); setRun(n => n + 1); }}>
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          <T en="Replay" mn="Дахин үзэх" />
        </button>
      )}
    </div>
  );
}
