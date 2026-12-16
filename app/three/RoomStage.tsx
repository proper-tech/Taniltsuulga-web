"use client";
// The "how it works" 3D stage: reserves a 4:3 box (.stage3d--room) and mounts the room scene (RoomAssembly, its
// own chunk) only when the box is within 400px of the screen. Decorative: hidden from assistive tech; the three
// steps beside it carry the meaning. Without WebGL the box simply stays an empty panel.
// The room can be dragged a little to either side to look round it (it swings back).
// The photo-real render that used to fade in over the finished room (public/img/room-photo*.webp, 2026-12-09) was
// taken off the same day (owner: the room should be seen assembling step by step, not end on a picture).
import dynamic from "next/dynamic";
import { useRef, useState, useEffect } from "react";
import { CanvasBoundary, useEnv, useInView } from "./hooks";

const RoomAssembly = dynamic(() => import("./RoomAssembly"), { ssr: false });

export default function RoomStage() {
  const ref = useRef<HTMLDivElement>(null);
  const env = useEnv();
  const near = useInView(ref, "400px");
  const [mounted, setMounted] = useState(false); // once loaded it stays; it only draws when its progress changes
  useEffect(() => { if (near) setMounted(true); }, [near]);
  // "scroll" (built step by step as the page scrolls) and "play" are no longer used
  const mode = "static"; // the finished room, not built by the scroll (2026-12-14, owner: scroll animations were too annoying)

  return (
    <div ref={ref} className="stage3d stage3d--room" aria-hidden="true">
      {env?.webgl && mounted && (
        <CanvasBoundary fallback={null}>
          {/* the finished room; it can be dragged to look round it */}
          <RoomAssembly host={ref} small={env.small} mode={mode} run={0} onDone={() => {}} />
        </CanvasBoundary>
      )}
    </div>
  );
}
