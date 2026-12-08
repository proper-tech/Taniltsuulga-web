---
name: Tusgal XP
description: Interactive 3D websites for furniture stores, interior-material sellers and property developers; a dark, precise product site where the real renders are the product shots.
colors:
  bg: "#08090b"
  bg-2: "#0c0e11"
  panel: "#111318"
  panel-2: "#171a20"
  line: "rgb(255 255 255 / 0.08)"
  line-2: "rgb(255 255 255 / 0.14)"
  text: "#f3f4f6"
  text-2: "#c5c9d0"
  muted: "#9aa1ac"
  accent: "#2563eb"
  accent-hover: "#3b74f0"
  accent-text: "#7fb0ff"
  on-accent: "#ffffff"
  studio: "#eceae6"
  error: "#ff9b9b"
typography:
  display:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 4.6vw + 0.6rem, 4.75rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.038em"
  headline:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 2.4vw + 0.9rem, 3rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1vw + 1rem, 1.875rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  title-card:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  title-step:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 0.35vw + 0.98rem, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  ui:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.6
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  label-sm:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.25
rounded:
  chip: "7px"
  sm: "10px"
  md: "14px"
  pill: "999px"
spacing:
  gutter: "40px"
  gutter-tablet: "24px"
  gutter-phone: "16px"
  container: "1200px"
  header: "64px"
  list: "10px"
  actions: "12px"
  card: "28px"
  head-to-content: "56px"
  section: "clamp(96px, 12vw, 160px)"
  section-band: "clamp(80px, 10vw, 136px)"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.on-accent}"
  button-secondary:
    backgroundColor: "rgb(255 255 255 / 0.04)"
    textColor: "{colors.text}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "rgb(255 255 255 / 0.09)"
  button-small:
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "36px"
  compare-handle:
    backgroundColor: "#ffffff"
    rounded: "{rounded.pill}"
    size: "40px"
  frame:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.md}"
  shot:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.md}"
  plan:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.md}"
    padding: "{spacing.card}"
  step-number:
    textColor: "{colors.accent-text}"
    rounded: "{rounded.pill}"
    size: "32px"
  nav-link:
    textColor: "{colors.muted}"
    typography: "{typography.ui}"
  nav-link-hover:
    textColor: "{colors.text}"
  lang-switch:
    textColor: "{colors.muted}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "32px"
  lang-switch-active:
    backgroundColor: "{colors.panel-2}"
    textColor: "{colors.text}"
---

# Design System: Tusgal XP (formerly ProperTech)

## Overview

**Creative North Star: "The Lit Product Bench"**

A near-black bench with the real thing set on it under good light. The page is the dark, precise product site of its category, played straight at the craft level of Matterport, Vercel and Linear: the ground recedes, the type is clean and tight, and the only full colour on screen belongs to the renders and demo captures, which are the product shots. Nothing is decorative. Every frame on the page holds something real from a working demo.

Density is calm and wide: one 1200px column, generous section padding that grows with the viewport, and content that alternates between a centred hero, mirrored picture-and-text rows, and simple three-up grids. Depth comes from two things only: lifted panels a step lighter than the ground, and one soft offset shadow under product frames. Two 3D moments say what the company does (2026-12-06, owner): in the hero a real product model is drawn as lines, built solid and can be dragged round; beside the how-it-works steps an isometric room assembles as the visitor scrolls. The before/after slider of two real Cycles renders lives in the interiors tab. Everything else arrives with a single restrained fade-up.

The site is bilingual, Mongolian first. Every visible string is rendered in both languages and the inactive one is hidden by `html[lang]`, so layout must hold for both, and Mongolian, which runs about 15% longer, takes slightly smaller headings.

**Key Characteristics:**
- Near-black ground, lifted dark panels, 1px white-alpha hairlines.
- One action blue; the renders bring every other colour.
- Geist for everything, Latin and Cyrillic, weights 400 / 500 / 600 only.
- Product frames: thin border, 14px corners, soft offset shadow, natural proportions for UI captures.
- Pill buttons; solid blue primary, hairline secondary.
- Two 3D stages (hero model, scroll-built room), the before/after slider in the interiors tab, and one fade-up reveal; all still under reduced motion.

## Colors

A cool near-black monochrome with a single blue reserved for what the visitor can do.

### Primary
- **Action Blue** (#2563eb): the fill of primary buttons only ("Try the live demo", "Open the … demo", "Get in touch" in the header). White label on it reads 5.2:1. Hover lightens to **Lifted Action Blue** (#3b74f0).
- **Signal Blue** (#7fb0ff): blue as text and line on the dark ground (8.3:1). It marks state and interaction: the focus ring, the selected survey chip's border, contact links on hover, the text caret. It also draws the two small native marks of the system, the check ticks before "what you can do" lists and the step numerals; those are the only places it appears without an interaction.

### Neutral
- **Bench Black** (#08090b): the page ground, the phone sheet menu, the browser theme colour.
- **Band Black** (#0c0e11): the alternate band behind "How it works" and Contact, bordered top and bottom by a hairline.
- **Panel Graphite** (#111318): raised surfaces: the hero frame, solution shots, package cards, the tablist.
- **Control Graphite** (#171a20): controls sitting on a panel: the selected business tab, the active language button.
- **Hairline** (rgb(255 255 255 / 0.08)): dividers, card borders, header and footer rules.
- **Reading Hairline** (rgb(255 255 255 / 0.14)): borders that must read: frames, shots, buttons, step tops and numerals, the language switch.
- **Paper White** (#f3f4f6): headings, button labels, the current pick.
- **Body Silver** (#c5c9d0): body copy and leads (11.6:1 on the ground).
- **Muted Slate** (#9aa1ac): labels, captions, nav links at rest, footer links (7.4:1 on the ground, 6.6:1 on a panel).

### Named Rules
**The One Blue Rule.** Blue fills only actions. Signal Blue may mark focus, selection, pressed state, link hover, check ticks and step numerals, and nothing else: no blue glows, gradients, tinted sections, icons or decorative fields.

**The Renders Bring the Colour Rule.** The interface itself is colourless. Warm woods, greens and stone come only from the renders and demo captures, not palette.

## Typography

**Display Font:** Geist (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** Geist (same stack)

**Character:** One neutral, engineered grotesk for every role, with weight and tight negative tracking doing the hierarchy. Geist covers Latin and Cyrillic (including Ө ө Ү ү), so Mongolian and English share one face. Loaded through `next/font` with the latin, cyrillic and cyrillic-ext subsets and weights 400, 500, 600.

### Hierarchy
- **Display** (600, clamp(2.5rem → 4.75rem), 1.08, -0.038em): the hero headline only, max 22ch so both languages set in two lines.
- **Headline** (600, clamp(1.875rem → 3rem), 1.08, -0.03em): section heads, max 22ch (contact head 16ch).
- **Title** (600, clamp(1.375rem → 1.875rem), 1.08, -0.03em): each solution's heading.
- **Card title** (600, 1.5rem, -0.025em) for package names; **Step title** (600, 1.25rem, -0.02em) for the three how-it-works steps.
- **Lead** (400, clamp(1.0625rem → 1.25rem), 1.6): the hero sub line (max 60ch), solution leads, the contact lead (max 44ch). Body Silver; a `strong` inside it goes Paper White at 600.
- **Body** (400, 1rem, 1.6): all running copy, Body Silver. Headings use `text-wrap: balance`, paragraphs `pretty`.
- **UI** (500, 0.9375rem): buttons, nav links, tabs, footer text.
- **Label** (400, 0.875rem) for captions, plan labels and small buttons; **Small label** (0.8125rem) for the frame caption, the frame bar and the language switch. Sentence case; no uppercase, no letter-spaced caps.

### Named Rules
**The One Face Rule.** Geist at 400, 500 and 600 is the whole type system. No second family, no serif, no mono, no 700.

**The Mongolian Notch Rule.** Under `html[lang="mn"]`, the h1 is scaled to 0.86 and h2 to 0.92 of their tokens, because Mongolian runs about 15% longer. The legal pages opt out with their own fixed sizes.

**The Both Languages Rule.** Every visible string is written twice and rendered through `<T en mn>`; both spans ship, `html[lang]` hides one. Size every container for the longer (usually Mongolian) string.

## Layout

A single centred container (max 1200px) with side gutters of 40px, 24px under 60rem, and 16px under 40rem. The sticky header is 64px; anchor scrolls stop 24px below it.

Sections breathe on a fluid scale: clamp(96px, 12vw, 160px) top and bottom for Solutions, Packages and Contact; clamp(80px, 10vw, 136px) for the How-it-works band. Section heads sit 56px above their grids. Inside components the rhythm is small and regular: 10px between list items, 12px between buttons, 14–20px inside cards, 28px card padding.

Compositions used: a centred hero head over a full-width product frame holding the 3D model; a tabbed showcase (7:5 picture and text) for the three kinds of business; a 7:5 sticky room stage beside the three steps; three-up step and plan grids; a 5:7 FAQ split; a 5:7 contact split (heading, lead and contact lines beside the survey). Responsive steps: 60rem (nav folds into the phone menu; tabs stack full width; showcase, try-it, plans, FAQ and contact go one column), 50rem (steps stack), 40rem (hero slider goes 4:3, survey fields go one column), 30rem (contact lines and footer go single column).

**The Natural Proportions Rule.** Demo UI captures render at their own aspect ratio with `height: auto`; never force a ratio or `object-fit: cover` on them, because cropping cuts their text. Only the hero's render view has a fixed ratio (16:9, 4:3 on phones), because the renders are photographs made for it.

## Elevation & Depth

Mostly flat, tonal layering plus one shadow. Panels sit one step lighter than the ground and are outlined by hairlines; that is enough for cards, the tablist and the language switch. A single soft, offset, two-layer shadow lifts the things that are the product: the hero frame and the solution shots. The header floats on a 72% Bench Black with a saturated blur.

### Shadow Vocabulary
- **Product lift** (`box-shadow: 0 40px 80px -32px rgb(0 0 0 / 0.75), 0 12px 24px -12px rgb(0 0 0 / 0.5)`): hero frame and solution shots only.
- **Sheet drop** (`box-shadow: 0 24px 40px -20px rgb(0 0 0 / 0.8)`): the phone menu sheet under the header.
- **Chip ring** (`box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.12)`): the inside edge of a colour chip, so dark finishes still read on a dark control.

### Named Rules
**The Product-Shot Lift Rule.** Shadows lift product pictures, not cards. Package cards, tabs and steps stay flat with hairlines.

**The No Glow Rule.** Nothing glows. No coloured halo behind the hero frame or any card; the frame's shadow does the lifting.

## Shapes

Gently rounded and consistent. Pictures and cards use 14px corners; controls inside them (inputs, tab stacks on phones) use 10px; small chips 7px; buttons, the language switch and step numerals are full pills or circles (999px / 50%). Borders are always 1px hairlines; no thick strokes, no dashed lines. The focus ring is 2px Signal Blue, 3px offset, with a 4px radius. Frames clip their contents (`overflow: hidden`).

## Components

### Buttons
Quiet, confident pills.
- **Shape:** full pill (999px), 44px minimum height, 0 20px padding, 8px icon gap, 500 weight at 0.9375rem, no wrapping.
- **Primary:** Action Blue fill and border, white label. Hover: Lifted Action Blue. Used for the action that opens a demo or contacts us; one per group.
- **Secondary:** hairline (Reading Hairline) on a 4% white fill, Paper White label. Hover: 9% fill, 24% white border.
- **Small:** 36px high, 0 16px, 0.875rem; used only for the header "Get in touch".
- **Press:** 1px downward nudge. Transitions 0.2s on the house ease.
- **Full-width variant:** package cards' "Get a quote by email" (a secondary button stretched to the card).

### Check lists
- **Style:** list items in Body Silver, 28px left indent, 10px apart; before each, a drawn tick (10×5px, two 1.75px Signal Blue strokes rotated -45°). Used for "what your customers can do" and "setup builds" lists. No icon glyphs.

### Product frame (hero signature)
- **Structure:** Panel Graphite, 1px Reading Hairline, 14px corners, Product lift shadow. A 38px top bar with three 10px dots (#2b2f36) and a Small-label caption ("propertech · furniture"); inside it the 3D stage at 16:9 (4:3 under 40rem), its box reserved in CSS so nothing shifts; a centred Muted caption below the frame.
- **3D model, "wireframe to reality" (2026-12-06, `app/three/HeroStage.tsx` + `HeroModel.tsx`):** the furniture demo's own bed (`public/models/bed.glb`) on a near-black bench (#0a0b0e) with a faint neutral pool of light. Its edges draw in as thin Paper White lines from the floor up (1.5s), then a horizontal plane rises through it (2.4s): solid, lit and textured below, lines above. It then turns slowly (0.2 rad/s), leans a few degrees toward the mouse, and a horizontal drag turns it; vertical swipes scroll the page. No blue, no glow, no bloom. The three.js chunk loads when the browser is idle and rendering stops off screen; pixel ratio is capped at 2 (1.5 under 60rem). Reduced motion: one still frame of the finished model. No WebGL: the demo's studio render of the bed.
- **Before/after slider (now the picture of the Showcase's "Interior materials" tab, 16:9, 4:3 under 40rem, Reading Hairline border, 14px corners, Product lift shadow):** two real interior renders of the same room stacked, the top one clipped to the slider value. A 2px white divider, a 40px white circle handle with a drawn double chevron and the Product lift shadow, Bench Black 72% labels in the bottom corners naming each finish. The control is an invisible native range input over the whole picture (drag, click, touch, arrow keys); its focus ring shows on the handle. The renders load lazily.
- **Motion:** none of its own: the divider follows the pointer.

### Shots (solution pictures)
- **Style:** demo UI captures in a Panel Graphite box, Reading Hairline border, 14px corners, Product lift shadow, natural proportions.
- **Content:** close-ups of each demo doing its job (room planner with the fit check, material calculator, labelled 3D floor), captured at about 2x and shown at natural proportions; no client branding in frame.
- **Hover (pointer devices only, `@media (hover: hover)`):** the shot lifts 6px over 0.45s and its border turns Action Text (#7fb0ff); the image scales to 1.03 over 0.8s; a 32% Bench Black veil fades over it and a pill (Action Blue fill, white 0.875rem/500 label "Демо нээх / Open the demo" with a drawn arrow, full radius) rises 10px into the centre. The shadow stays the Product lift. The shot is a mouse-only second link to the demo, out of the tab order; the button under the text is the accessible path, and touch screens never see the pill.

### Cards / Containers (plans)
- **Corner Style:** 14px.
- **Background:** Panel Graphite, Hairline border, no shadow.
- **Internal Padding:** 28px, 14px vertical gap; name (Card title), audience line in Muted, a hairline-topped "Setup builds" label, a check list, then a full-width secondary button pinned to the bottom.

### Business tabs (Showcase)
- **Style:** a pill tablist (Reading Hairline border, Panel Graphite fill, 4px padding) of 44px tabs at UI type 500; idle Muted, hover Paper White; selected gets Control Graphite fill, Paper White label and an inset Reading Hairline ring.
- **Panel:** a 7fr shot (see Shots) beside 5fr text: Section-sub title, Body Silver lead at Lead size, a check list, one primary button into the demo. One column under 60rem, where the tablist becomes a full-width 10px-cornered stack.
- **Behaviour:** ARIA tabs: arrow keys, Home and End move between tabs; only the active tab is tabbable; inactive panels are in the HTML but `hidden`.

### FAQ
- **Layout:** 5fr heading beside a 7fr list (one column under 60rem); native `<details>` rows between hairlines, 20px vertical padding, question at 1.125rem/500 with a drawn chevron that turns over 0.25s; Signal Blue question on hover; Body Silver answer to 62ch.

### Survey (contact)
- **Layout:** the contact block is a 5fr side (heading, lead, Contact lines) beside the 7fr form. One column under 60rem.
- **Choice chips:** radios (business) and checkboxes (needs) styled as 44px pills with a Reading Hairline border and Body Silver label; checked gets a Signal Blue border, Action Blue at 16% fill and Paper White label; keyboard focus rings the pill. Only the label's direct span is the pill (the `<T>` language spans inside are not).
- **Fields:** 48px inputs on Bench Black with a Reading Hairline border and 10px corners, Muted labels at 0.875rem above; focus turns the border Signal Blue. Two columns, one under 40rem; the note spans both.
- **States:** errors name the field and the fix in a soft red (#ff9b9b) line read out by screen readers, the field or question group marked `aria-invalid`; sending shows "Илгээж байна…" on a disabled primary button; success replaces the form with a Panel Graphite card. If sending fails the visitor gets the phone number, and everything typed stays.

### Steps
- **Style:** a Reading Hairline rule on top, 24px above a 32px circle numeral (Reading Hairline outline, Signal Blue tabular figures at 600), then Step title and Body Silver copy. The number carries the real order of the work.
- **Room stage, "the room assembles itself" (2026-12-06, `app/three/RoomStage.tsx` + `RoomAssembly.tsx`):** a 4:3 Panel Graphite frame (Reading Hairline, 14px corners, Product lift shadow) holding an isometric room built from primitives in matte clay neutrals. One timeline follows the three steps: the floor plan is drawn in Paper White lines; the floor fills and two walls rise; rug, sofa, table, lamp and plant drop in with soft shadows; then the back wall turns sage, the floor oak and the lamp comes on. From 60rem up the stage is `position: sticky` beside a column of tall steps (46vh each) and the timeline is scrubbed by the scroll; the current step stays full strength and the other two dim to 60%. Below 60rem the stage sits above the steps and plays once (6s) when it comes into view. It draws only when its progress changes. Reduced motion: the finished room, one frame.

### Navigation
- **Header:** sticky, 64px, 72% Bench Black with `saturate(1.4) blur(14px)`, hairline below. Logo (mark 26px + "ProperTech" at 600, 1.0625rem) left, links centred (Muted, UI type, 28px apart, Paper White on hover), small primary button right.
- **Phone (under 60rem):** links fold into a `<details>` menu: a 44px hamburger of three 1.5px bars that morphs to an X (0.25s), and a full-width Bench Black sheet under the header with 14px-padded hairline-separated links at 1.0625rem and the Sheet drop shadow. Tapping a link closes it.

### Footer
- **Style:** hairline on top, 64px / 32px padding, 0.9375rem. A 2 : 1 : 1 : 1.4 grid: logo with a Muted one-line description (36ch), Site links (the header's), Demo links (the two hosted demos), Contact lines. Column heads in Paper White at 500; links Muted, Paper White on hover. Below a hairline: "© ProperTech", the legal links, and the language switch.
- **Responsive:** two columns under 60rem (brand spans both), one under 30rem.

### Language switch
- **Style:** a pill outlined in Reading Hairline with 3px inner padding holding EN / MN pill buttons (44px min width, 32px high, Small label at 500, Muted).
- **Active (`aria-pressed`):** Control Graphite fill, Paper White label. It lives in the header (in the phone menu under 60rem) and in the footer, and remembers the choice.

### Contact lines
- **Style:** a definition list of rows on a 7rem : 1fr grid, 18px vertical padding, hairlines between; Muted labels, values at 1.125rem. Links have no underline at rest and turn Signal Blue and underlined on hover.

### Legal pages
- **Style:** the same header and footer around a 760px text column, h1 at clamp(2rem, 3vw + 1rem, 2.75rem), numbered section heads at 1.25rem, Body Silver paragraphs to 70ch.

### Focus and selection
- **Focus:** every focusable element gets a 2px Signal Blue outline, 3px offset, 4px radius, on `:focus-visible` only.
- **Selection:** text selection is Action Blue at 45% with white text; the caret is Signal Blue.

### Interaction layer (2026-12-06, owner)
Short responses on the things people touch; the last block of `globals.css`, with the behaviour in `Motion.tsx`, `Showcase.tsx`, `Compare.tsx` and `app/three/`. Entrances fill `backwards` only, so the resting state is always the plain page. Hover effects are mouse-only. All of it stops under reduced motion.
- **Header:** the link of the section crossing mid-screen gets `aria-current` and a 1.5px Paper White underline that grows from the left (Signal Blue text in the phone menu); a 1px white-alpha line along the header's bottom edge shows how far down the page the visitor is (CSS scroll timeline, where supported).
- **Hero:** headline, lead, button and frame slide up 14px from 40% opacity, 60ms apart (never from fully transparent: that delays the measured headline paint). A "Drag to turn" pill fades in over the model once it is built and leaves at the first touch.
- **Buttons:** 1px lift under the mouse, 1px press nudge.
- **Business tabs:** a Control Graphite pill slides to the selected tab (0.45s); the panel's picture fades in and its heading, lead, list lines and button step in 50ms apart.
- **Before/after slider:** the first time it is seen the divider sways once to each side (1.5s) to show it moves; any touch cancels it. The handle grows 10% under the mouse.
- **Room stage:** a horizontal drag swings the room up to about 30° and it eases back. From 60rem up a 2px rail beside the steps fills in Signal Blue with the scroll. Where the room plays by itself, a "Replay" pill (44px, Bench Black 72%) appears when it has finished.
- **Package cards:** 4px lift and a Reading Hairline border under the mouse, with a faint neutral sheen (6% white) that follows the pointer. No shadow, no colour.
- **Questions:** answers open and close over 0.4s where the browser can animate to a natural height; elsewhere at once.
- **Survey:** chips give 3% under the finger; the thank-you card rises in.
- **Reveals:** blocks entering together follow each other 90ms apart.

**Strength pass (2026-12-06, owner: "make the effects stronger"), which overrides the smaller figures above and in "Scroll reveal":** reveals travel 48px from 97% scale, 130ms apart; the hero parts slide 36px; buttons lift 2px and swell 3%; tab panels slide in from the sides (picture from the left, text from the right); the slider hint sways 24% each way over 2.2s; the current step moves 10px forward with a filled Signal Blue numeral while the others dim to 38%; the step rail and the header's progress line are Signal Blue (3px and 2px); package cards lift 10px and take the shots' Signal Blue hover border with a 13% sheen (the card tilt and the light band on buttons were tried and removed the same day); an open question turns Signal Blue and questions indent 10px under the mouse; a chosen survey chip pops 8%; the hero model turns faster (0.3 rad/s) and leans further toward the mouse, and the room leans toward a hovering mouse.

### Scroll reveal
- **Behaviour:** blocks marked `data-reveal` rise 18px and fade in over 0.9s on the house ease as they enter (8% bottom margin), once. The hidden state exists only under `html.js-motion`, which the pre-paint script adds unless the visitor asked for reduced motion, with a 4s failsafe; without JS everything is simply there. Under reduced motion all transitions and smooth scrolling collapse to near zero.

## Do's and Don'ts

### Do:
- **Do** keep the ground Bench Black (#08090b) and lift surfaces by one tonal step (Panel Graphite #111318, Control Graphite #171a20) with 1px white-alpha hairlines.
- **Do** use Action Blue (#2563eb) only as the fill of a primary action, and Signal Blue (#7fb0ff) only for focus, pressed and hover state, check ticks and step numerals.
- **Do** set everything in Geist at 400 / 500 / 600 with tight negative tracking on headings (-0.02em to -0.038em).
- **Do** write every visible string in both languages through `<T en mn>` and size containers for the longer Mongolian line; scale Mongolian h1 by 0.86 and h2 by 0.92.
- **Do** show demo UI captures at their natural proportions in a hairline frame with 14px corners and the Product lift shadow.
- **Do** keep motion to the two 3D stages, the hover lift on shots, the fade-up reveal (18px, 0.9s, cubic-bezier(0.16, 1, 0.3, 1)) and the interaction layer below, all gated by reduced motion.
- **Do** give standard buttons, tabs, survey chips and the menu toggle a 44px minimum height; the header's small button (36px) and the language switch (32px high, 44px wide) are the only smaller targets, not a pattern to extend.

### Don't:
- **Don't** put blue anywhere decorative: no glow behind the hero frame, no blue gradients, tinted bands or blue icons.
- **Don't** add a second typeface, a serif, a mono or a 700 weight.
- **Don't** force an aspect ratio or `object-fit: cover` on UI screenshots; it cuts their text.
- **Don't** put a label or eyebrow over a heading; name the audience at the start of the lead instead.
- **Don't** add shadows to cards, tabs or steps; shadows belong to product pictures.
- **Don't** add a third 3D stage, or motion that is not a response to something the visitor did or a guide to where they are; and never hide content in a way that depends on JavaScript running.
- **Don't** colour the interface with anything but the neutrals and the one blue; colour comes from the renders.
