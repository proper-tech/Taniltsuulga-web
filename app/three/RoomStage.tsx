"use client";
// The "how it works" 3D stage: reserves a 4:3 box (.stage3d--room) and mounts the room scene (RoomAssembly, its
// own chunk) only when the box is within 400px of the screen. Decorative: hidden from assistive tech; the three
// steps beside it carry the meaning. Without WebGL the box simply stays an empty panel.
// The room can be dragged a little to either side to look round it (it swings back). Where it plays by itself
// (phones, tablets) a "Replay" pill appears when it has finished; it is a pointer-only extra, out of the tab order.
// The photo-real render that used to fade in over the finished room (public/img/room-photo*.webp, 2026-12-09) was
// taken off the same day (owner: the room should be seen assembling step by step, not end on a picture).
import dynamic from "next/dynamic";
import { useRef, useState, useEffect } from "react";
import { CanvasBoundary, useEnv, useInView } from "./hooks";
import { T } from "../lang";

const RoomAssembly = dynamic(() => import("./RoomAssembly"), { ssr: false });

export default function RoomStage() {
  const ref = useRef<HTMLDivElement>(null);
  const env = useEnv();
  const near = useInView(ref, "400px");
  const [mounted, setMounted] = useState(false); // once loaded it stays; it only draws when its progress changes
  useEffect(() => { if (near) setMounted(true); }, [near]);
  const [run, setRun] = useState(0);       // bump to play again
  const [done, setDone] = useState(false); // the self-playing run has finished
  // every screen builds the room with the scroll (2026-12-09, owner); "play" and its Replay pill are no longer used
  const mode = env?.reduced ? "static" : "scroll";

  return (
    <div ref={ref} className="stage3d stage3d--room" aria-hidden="true">
      {env?.webgl && mounted && (
        <CanvasBoundary fallback={null}>
          {/* scrubbed by the scroll, on wide screens and phones alike */}
          <RoomAssembly host={ref} small={env.small} mode={mode} run={run} onDone={() => setDone(true)} />
        </CanvasBoundary>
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
