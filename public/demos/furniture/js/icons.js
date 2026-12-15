// Inline SVG line icons.
// Part of the furniture demo (public/demos/furniture); main.js is the entry point.

// ---------------------------------------------------------------- icons
export const ICON = {
  logo:'<svg viewBox="0 0 24 24" class="i" style="stroke-width:1.8"><path d="M4 11.5V19h16v-7.5"/><path d="M2.5 12.5 12 5l9.5 7.5"/><path d="M9 19v-5h6v5"/></svg>',
  walk:'<svg viewBox="0 0 24 24" class="i"><path d="M3 10.5 12 4l9 6.5V20H3z"/><path d="M9.5 20v-6h5v6"/></svg>',
  cube:'<svg viewBox="0 0 24 24" class="i"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>',
  plan:'<svg viewBox="0 0 24 24" class="i"><rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M3.5 12h7v8.5M14 3.5v5h6.5"/></svg>',
  bag:'<svg viewBox="0 0 24 24" class="i"><path d="M5 8h14l-1 12.5H6z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/></svg>',
  x:'<svg viewBox="0 0 24 24" class="i"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  rotate:'<svg viewBox="0 0 24 24" class="i"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4.5h-4.5"/></svg>',
  door:'<svg viewBox="0 0 24 24" class="i"><path d="M5 20.5V3.5h10v17"/><path d="M15 5.5l4 1.5v12.5l-4 1"/><circle cx="12" cy="12" r=".6" fill="currentColor"/></svg>',
  trash:'<svg viewBox="0 0 24 24" class="i"><path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/></svg>',
  ruler:'<svg viewBox="0 0 24 24" class="i"><path d="M3 16.5 16.5 3 21 7.5 7.5 21z"/><path d="M7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/></svg>',
  spin:'<svg viewBox="0 0 24 24" class="i"><ellipse cx="12" cy="12" rx="9" ry="4"/><path d="M15 14.5l2.5 1.3-1.3 2.5"/><path d="M12 3v5"/></svg>',
  ar:'<svg viewBox="0 0 24 24" class="i"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M12 7.5l4 2.2v4.6l-4 2.2-4-2.2V9.7z"/></svg>',
  home:'<svg viewBox="0 0 24 24" class="i"><path d="M12 4a8 8 0 1 0 8 8"/><path d="M12 8v4l2.5 2.5"/></svg>',
  play:'<svg viewBox="0 0 24 24" class="i"><path d="M7 5v14l11-7z" fill="currentColor" stroke="none"/></svg>',
  check:'<svg viewBox="0 0 24 24" class="i"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  warn:'<svg viewBox="0 0 24 24" class="i"><path d="M12 4 21 19.5H3z"/><path d="M12 10v4M12 16.8v.2"/></svg>',
  info:'<svg viewBox="0 0 24 24" class="i"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.2"/></svg>',
  truck:'<svg viewBox="0 0 24 24" class="i"><path d="M3 6.5h11v10H3zM14 10h4l3 3.5v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>',
  card:'<svg viewBox="0 0 24 24" class="i"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" class="i"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  top:'<svg viewBox="0 0 24 24" class="i"><rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9h16M9 9v11"/></svg>',
  plus:'<svg viewBox="0 0 24 24" class="i"><path d="M12 5v14M5 12h14"/></svg>',
  minus:'<svg viewBox="0 0 24 24" class="i"><path d="M5 12h14"/></svg>',
  fit:'<svg viewBox="0 0 24 24" class="i"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
  win:'<svg viewBox="0 0 24 24" class="i"><rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M12 4v16M4 12h16"/></svg>',
  share:'<svg viewBox="0 0 24 24" class="i"><path d="M12 15V4M8 7.5 12 4l4 3.5"/><path d="M6 11.5H5v8.5h14v-8.5h-1"/></svg>',
  msg:'<svg viewBox="0 0 24 24" class="i"><path d="M12 3.5c-4.9 0-8.5 3.5-8.5 8 0 2.4 1 4.5 2.8 6v3l2.8-1.5c.9.3 1.9.4 2.9.4 4.9 0 8.5-3.5 8.5-8s-3.6-7.9-8.5-7.9z"/><path d="M7.5 13.5l3-3 2.5 2 3.5-3"/></svg>',
};
export const ic = k => ICON[k];
