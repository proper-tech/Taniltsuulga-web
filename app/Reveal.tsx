"use client";
// Fades every .rv element up as it scrolls into view. One observer for the whole page; renders nothing.
import { useEffect } from "react";

export default function Reveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.15 },
    );
    document.querySelectorAll(".rv").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
