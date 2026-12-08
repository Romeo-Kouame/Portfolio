---
name: Adjoussou Roméo Kouamé — Portfolio
description: Le guichet — un comptoir vert kiosque où chaque projet s'imprime en reçu de transaction mobile money.
colors:
  kiosk: '#0f6b4c'
  kiosk-deep: '#0a4a35'
  kiosk-night: '#073727'
  kiosk-line: 'rgb(198 227 211 / 0.28)'
  on-kiosk: '#f3f7f1'
  on-kiosk-soft: '#c6e3d3'
  paper: '#f6f7f4'
  paper-shade: '#e9ebe5'
  ink: '#1c1a27'
  ink-soft: '#55526a'
  rule: '#c9cbc4'
  stamp: '#5b35d5'
  lime: '#d8f36a'
  lime-hover: '#e4fa86'
  danger: '#b42318'
typography:
  display:
    fontFamily: 'Bricolage Grotesque, system-ui, sans-serif'
    fontSize: 'clamp(2.6rem, 1.5rem + 4.6vw, 5.5rem)'
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: '-0.03em'
    fontVariation: "'opsz' 96"
  page-title:
    fontFamily: 'Bricolage Grotesque, system-ui, sans-serif'
    fontSize: 'clamp(2.75rem, 1.6rem + 5vw, 6rem)'
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: '-0.03em'
  headline:
    fontFamily: 'Bricolage Grotesque, system-ui, sans-serif'
    fontSize: 'clamp(2.5rem, 1.8rem + 3.4vw, 4.5rem)'
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: '-0.03em'
  title:
    fontFamily: 'Bricolage Grotesque, system-ui, sans-serif'
    fontSize: 'clamp(2rem, 1.6rem + 1.8vw, 3rem)'
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: '-0.03em'
  title-s:
    fontFamily: 'Bricolage Grotesque, system-ui, sans-serif'
    fontSize: 'clamp(1.5rem, 1.3rem + 0.9vw, 2rem)'
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: '-0.025em'
  lead:
    fontFamily: 'Bricolage Grotesque, system-ui, sans-serif'
    fontSize: 'clamp(1.1875rem, 1.1rem + 0.4vw, 1.375rem)'
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: 'Bricolage Grotesque, system-ui, sans-serif'
    fontSize: 'clamp(1rem, 0.96rem + 0.2vw, 1.0625rem)'
    fontWeight: 400
    lineHeight: 1.55
  figure:
    fontFamily: 'Geist Mono, ui-monospace, Menlo, Consolas, monospace'
    fontSize: 'clamp(1.5rem, 1.3rem + 0.9vw, 2rem)'
    fontWeight: 600
    lineHeight: 1.1
    fontFeature: "'tnum'"
  label:
    fontFamily: 'Geist Mono, ui-monospace, Menlo, Consolas, monospace'
    fontSize: 'clamp(0.8125rem, 0.78rem + 0.15vw, 0.875rem)'
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: '0em'
    fontFeature: "'tnum'"
rounded:
  slip: '4px'
  stamp: '6px'
  control: '8px'
  base: '10px'
  panel: '18px'
  pill: '999px'
spacing:
  3xs: '0.25rem'
  2xs: '0.5rem'
  xs: '0.75rem'
  s: '1rem'
  m: '1.5rem'
  l: '2.5rem'
  xl: 'clamp(3rem, 2rem + 4vw, 5.5rem)'
  2xl: 'clamp(4.5rem, 3rem + 6vw, 8.5rem)'
  gutter: 'clamp(1.25rem, 0.75rem + 2.4vw, 3rem)'
components:
  button-primary:
    backgroundColor: '{colors.lime}'
    textColor: '{colors.ink}'
    rounded: '{rounded.base}'
    padding: '0.8rem 1.35rem'
    height: '3.25rem'
  button-primary-hover:
    backgroundColor: '{colors.lime-hover}'
    textColor: '{colors.ink}'
  button-outline:
    backgroundColor: 'transparent'
    textColor: '{colors.on-kiosk}'
    rounded: '{rounded.base}'
    padding: '0.8rem 1.35rem'
    height: '3.25rem'
  button-outline-hover:
    backgroundColor: '{colors.on-kiosk}'
    textColor: '{colors.kiosk-deep}'
  button-ink:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.paper}'
    rounded: '{rounded.base}'
    padding: '0.8rem 1.35rem'
  button-ink-hover:
    backgroundColor: '{colors.stamp}'
    textColor: '{colors.paper}'
  chip-filter:
    backgroundColor: 'transparent'
    textColor: '{colors.on-kiosk}'
    rounded: '{rounded.pill}'
    padding: '0.45rem 0.9rem'
    height: '2.5rem'
  chip-filter-selected:
    backgroundColor: '{colors.lime}'
    textColor: '{colors.ink}'
  input-field:
    backgroundColor: '#ffffff'
    textColor: '{colors.ink}'
    rounded: '{rounded.control}'
    padding: '0.7rem 0.9rem'
    height: '3rem'
  receipt:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    padding: 'calc(7px + 1.5rem) clamp(1.25rem, 0.9rem + 1.4vw, 2rem)'
  stamp:
    textColor: '{colors.stamp}'
    rounded: '{rounded.stamp}'
    padding: '0.35em 0.7em 0.3em'
---

# Design System: Adjoussou Roméo Kouamé — Portfolio

## Overview

**Creative North Star: "Le guichet"**

The site is a mobile-money counter. A saturated kiosk green covers every page edge to edge, in three depths (counter, deep, night) that separate bands of the page without a single card or border box. Everything that is evidence, a project, a case-study fact sheet, the contact channels, a CV, comes out of the till as a thermal-paper receipt: off-white paper, serrated top and bottom, printed in violet-black ink, with dotted leaders between a label and its value and a barcode at the foot. The counter speaks; the paper proves.

Two voices carry the type. Bricolage Grotesque, heavy and slightly wide at display sizes, is the person speaking across the counter. Geist Mono is the till printer and only prints receipt data: references, dates, figures, technology lists, step codes, field labels. A violet rubber stamp is slammed onto a receipt only when a status was actually entered in the content (today only Polo ESATIC carries "LIVRÉ"). One acid lime marks the single primary action and the keyboard focus on the counter.

Motion is the transaction happening: the lead receipt feeds out of a printer slot line by line, receipts print into view as they scroll in, the Method section pins at ≥900px and its four stations slide past horizontally, the career "relevé" entries slide in like statement lines. All of it stands down under `prefers-reduced-motion`.

**Key Characteristics:**

- Kiosk green ground on every page, banded in kiosk / deep / night; no white page anywhere.
- Evidence lives on serrated thermal-paper receipts; the paper drop-shadow is the one shadow.
- Bricolage Grotesque for the voice, Geist Mono for receipt data only.
- Violet stamp only for an entered status; lime only for the one primary action and focus.
- Display tracking never tighter than -0.03em.
- Lines, not boxes: stations, statement rows and dashed rules structure the counter.

## Colors

A saturated green counter, pale thermal paper, violet-black ink, and two sparingly used signals: a violet rubber stamp and an acid lime.

### Primary

- **Kiosk Green** (kiosk): the ground of every page, header when transparent, hero, receipt walls, case-study body. Body text on it is Counter White.
- **Kiosk Deep** (kiosk-deep): alternate bands (Method, "Le relevé"), the scrolled sticky header, the mobile menu sheet, the case-study call panel, the scrollbar track.
- **Kiosk Night** (kiosk-night): the darkest band: ticker strip and footer.

### Secondary

- **Ticket Lime** (lime): the one primary action per screen ("Télécharger le CV", "Écrire à propos de ce projet", header CV), the selected filter chip, the current nav keycap, the Method rail fill and current-station rule, step codes, the hero availability dot, link underlines on the counter, text selection and the focus outline on green. Hover lightens to Lime Hover (lime-hover).

### Tertiary

- **Stamp Violet** (stamp): the rubber stamp on an entered status. On paper it is also the ink accent: project domain line, the "+" before tags, the receipt link underline, stack counts, the final node of the order journey, the input hover/focus border, the copied state, the ink button hover, the focus outline and caret on paper. It never appears on the green counter.

### Neutral

- **Counter White** (on-kiosk): primary text and outlines on green.
- **Counter Mist** (on-kiosk-soft): secondary text on green: intros, periods, places, inactive nav.
- **Counter Line** (kiosk-line): translucent mist for every rule on green: dashed statement rows, station rules, header and ticker borders.
- **Thermal Paper** (paper) and **Paper Shade** (paper-shade): receipt and CV sheet surfaces; shade is the unprinted state of a journey node.
- **Receipt Ink** (ink): text on paper, the printer slot body, the ink button.
- **Faded Ink** (ink-soft): receipt labels, reference numbers, figure captions.
- **Perforation** (rule): dashed rules inside a receipt and dotted leaders.
- **Refusal Red** (danger): form errors only.

### Named Rules

**The Entered Status Rule.** The stamp component appears only when a status exists in the content. No status, no stamp; never a placeholder or a decorative stamp.

**The One Lime Rule.** One lime-filled action per screen; every other action is an outline (on green) or ink (on paper).

**The Counter and Paper Rule.** Green surfaces use the on-kiosk family; paper surfaces use the ink family. Violet stays on paper; lime stays on the counter (and on the lime button itself).

## Typography

**Display Font:** Bricolage Grotesque (with 'Bricolage Grotesque Fallback', system-ui), variable on opsz and wdth
**Body Font:** Bricolage Grotesque
**Label/Mono Font:** Geist Mono 400/600 (with ui-monospace, SFMono-Regular, Menlo, Consolas)

**Character:** A grotesque with ink traps, heavy and tight at display sizes and calm at reading sizes, paired with a till-printer mono that only ever prints data.

### Hierarchy

- **Display** (800, clamp 2.6rem→5.5rem, 0.98, opsz 96): the hero statement, words rising once.
- **Page Title** (800, step-5 clamp 2.75rem→6rem, 0.98): page openings, 404 and closing call.
- **Headline** (800, step-4 clamp 2.5rem→4.5rem): section titles on the counter.
- **Title** (800, step-3 clamp 2rem→3rem): Method stations, case-study parts, receipt lead name, call panel.
- **Title S** (750, step-2 clamp 1.5rem→2rem, -0.025em): statement entries, receipt names, subheads, pager.
- **Lead** (400, step-1): intros (52–58ch), case-study text (68ch at 1.6 line-height).
- **Body** (400, step-0, 1.55): running text.
- **Figure** (Geist Mono 600, step-2, tabular): the numbers on a receipt (138, 3 jours, 6 300).
- **Label** (Geist Mono 400, step--1 or 0.75–0.8125rem, tabular, no tracking): references, periods, field labels, tags, step codes.

### Named Rules

**The Tracking Floor Rule.** Headings track at -0.03em; no display text goes tighter than that.

**The Till Printer Rule.** Geist Mono prints data (references, dates, figures, technologies, field labels, step codes). Sentences, headings and buttons are always Bricolage.

## Layout

A centered container (max 82rem, fluid gutter 1.25rem→3rem) on full-bleed colored bands. Sections breathe on a 2xl vertical rhythm (4.5rem→8.5rem); the sticky header is 4rem tall and transparent until scroll. The hero is a 1.15fr / 0.85fr split: the voice left, the printer with its lead receipt right; it stacks under 960px with actions moved above the role line. Receipts sit on a "wall": two columns with every other receipt dropped by xl, three columns from 1180px with staggered drops, one column under 720px. Receipts carry a slight per-card tilt that straightens on hover. The statement ("Le relevé") is a three-column ledger (period / title / place) under a 2px counter-white rule with dashed row dividers. Case studies use a reading column plus a sticky 18–24rem receipt aside, the aside moving first under 960px. Breakpoints in use: 1180, 960, 900, 780, 760, 720, 640, 560px.

## Elevation & Depth

Depth comes from the stack of greens (kiosk → deep → night) and from paper lifted off the counter. The only shadow is the receipt's: a double drop-shadow filter on the receipt wrapper so it follows the serrated silhouette.

### Shadow Vocabulary

- **Paper lift** (`filter: drop-shadow(0 22px 26px rgb(3 32 22 / 0.34)) drop-shadow(0 2px 3px rgb(3 32 22 / 0.22))`): every receipt; the lead receipt under the printer runs slightly deeper (`0 26px 30px / 0.4`).

### Named Rules

**The Paper Only Rule.** Only paper casts a shadow. No blurred decorative shadows on buttons, panels, chips or header.

## Shapes

Soft, functional corners (10px) on buttons and screenshots, 8px on small controls and inputs, pills for filter chips and the case-study table of contents, 18px for the one call panel. The signature silhouette is the receipt: a CSS conic-gradient mask cuts 14px teeth along top and bottom edges. Inside receipts, structure is drawn with 2px dashed perforations and 2px dotted leaders. The stamp is a 6px-radius double-ruled box, rotated about -7° to -9°, multiplied onto the paper through a grain mask. Keycaps in the nav carry a thicker 3px bottom border like a physical key.

## Components

### Buttons

- **Shape:** gently rounded (10px), 2px border, min-height 3.25rem, 700 weight, -0.01em.
- **Primary:** lime fill, ink text; hover lifts 1px and lightens; icons nudge (down for downloads, right for links).
- **Outline (on green):** counter-white text, 60% white border; hover fills counter-white with kiosk-deep text.
- **Ink (on paper):** ink fill, paper text; hover turns stamp violet. **Ink outline** fills with ink on hover.
- **Small:** 2.5rem, 8px radius, step--1. Active presses down 1px.

### Chips

- **Filter:** mono 0.8125rem pill with a 1.5px translucent mist border on green; selected fills lime with ink text.
- **Table of contents:** pill with counter-line border, mist text; hover brightens to counter-white.

### Cards / Containers

There are no cards on the counter. Content containers are receipts (below) or the single call panel (kiosk-deep, 18px, 1px counter-line border). Method steps are stations, not cards.

### Inputs / Fields

- **Style:** white field, 1.5px ink border, 8px radius, min-height 3rem; mono field labels in faded ink.
- **Focus:** border turns stamp violet with a 3px 25% violet ring; hover also turns the border violet.
- **Error:** refusal-red border and 600-weight message.

### Navigation

Brand mark and name left; numbered links whose keycaps (1, 2, 3) answer the number keys like a USSD menu; the current page's keycap fills lime. Then an "ABJ hh:mm" clock (hidden under 960px), a mono FR/EN key and the lime CV button. Under 780px a menu button opens a full kiosk-deep sheet that wipes down with large titles and keycaps on dashed rows.

### Receipt (signature)

Thermal paper with serrated edges and the paper lift. A mono header line (reference "Réf. PRJ-0010", date), the name in Bricolage, the domain in violet mono, dashed perforations between blocks, label-leader-value rows in mono, "+ " tags, an underlined link, and a barcode with the reference spaced beneath. The whole receipt is one link target; focus outlines the receipt in lime with a 6px offset. Receipts print in on scroll (clip reveal from the top, 2.5rem drop).

### Lead receipt and printer

In the hero, a rounded ink printer slot ("Abidjan" with a blinking lime LED, the date) feeds the lead receipt line by line (stepped clip reveal, 1.9s). When the project has an entered status, the stamp slams onto the status row after printing.

### Rubber stamp

Uppercase Bricolage 800 at 85% width, 0.08em tracking, violet, double-ruled 6px box, rotated, multiplied through a grain texture. Only for an entered status.

### Transaction rail (Method)

Four stations on a rail: each station is a 2px top rule (lime when current) with a lime mono step code (01–04), a Title, text, and a small paper "slip" showing what the step looked like on a real project. A rail line with lime fill and a mono counter tracks progress. At ≥900px the section pins for 3.2 viewports and the stations slide horizontally, non-current ones at 55% opacity.

### Statement and ticker

"Le relevé" lists experience and education as statement rows that slide in with scroll. A kiosk-night ticker runs lime mono facts at 46s per loop, pausing on hover and wrapping static under reduced motion.

### Order journey

On paper, numbered mono nodes on a dashed vertical line; each node switches from shade to ink as it scrolls into view, and the final node is filled violet.

## Do's and Don'ts

### Do:

- **Do** keep every page on kiosk green, using deep and night bands to separate sections.
- **Do** put evidence (projects, figures, contact channels, the CV) on thermal paper with the serrated mask and the paper lift.
- **Do** print references, dates, figures and technologies in Geist Mono with tabular numbers.
- **Do** keep one lime action per screen and use lime for focus on the counter (3px, 3px offset); use violet for focus on paper.
- **Do** structure the counter with rules and rows (station rules, dashed statement lines) instead of boxes.
- **Do** give every animation a `prefers-reduced-motion` fallback that shows the final state.

### Don't:

- **Don't** add blurred decorative shadows; only paper casts a shadow.
- **Don't** stamp a status that was not entered in the content, or use the stamp as decoration.
- **Don't** track display type tighter than -0.03em.
- **Don't** put Method steps or other counter content in cards.
- **Don't** set sentences, headings or buttons in Geist Mono.
- **Don't** show skill gauges, percentages or invented figures; a receipt prints only real data.
