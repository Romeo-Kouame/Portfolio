---
name: Adjoussou Roméo Kouamé — Portfolio
description: La nuit verte — une page sombre, un portrait fixe à gauche, une seule couleur vive pour ce qui se clique.
colors:
  bg: '#0f0f0f'
  surface: '#151515'
  surface-2: '#1c1c1c'
  surface-3: '#262626'
  border: '#262626'
  border-strong: '#363636'
  text: '#f5f5f5'
  text-soft: '#a8a8a8'
  text-mute: '#8c8c8c'
  accent: '#00de51'
  accent-hover: '#2cf077'
  on-accent: '#04140a'
  danger: '#ff7a6e'
  day-bg: '#f2f2ef'
  day-surface: '#ffffff'
  day-text: '#0f0f0f'
  day-accent-text: '#006626'
typography:
  tagline:
    fontFamily: 'Apfel Grotezk, Inter, system-ui, sans-serif'
    fontSize: 'clamp(2.6rem, 1.3rem + 3.2vw, 4rem)'
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: '-0.035em'
  page-title:
    fontFamily: 'Apfel Grotezk, Inter, system-ui, sans-serif'
    fontSize: 'clamp(2.5rem, 1.6rem + 3.8vw, 4.75rem)'
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: '-0.035em'
  stat:
    fontFamily: 'Apfel Grotezk, Inter, system-ui, sans-serif'
    fontSize: 'clamp(3rem, 2rem + 2.6vw, 4.5rem)'
    fontWeight: 400
    lineHeight: 1
    letterSpacing: '-0.04em'
  lead:
    fontFamily: 'Apfel Grotezk, Inter, system-ui, sans-serif'
    fontSize: 'clamp(1.875rem, 1.35rem + 1.4vw, 2.5rem)'
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: '-0.025em'
  title:
    fontFamily: 'Apfel Grotezk, Inter, system-ui, sans-serif'
    fontSize: 'clamp(1.1875rem, 1.1rem + 0.4vw, 1.375rem)'
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: '-0.025em'
  body:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontSize: 'clamp(1rem, 0.97rem + 0.15vw, 1.0625rem)'
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: '0'
  pill:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '0.04em'
rounded:
  card: '30px'
  default: '22px'
  small: '14px'
  pill: '999px'
spacing:
  3xs: '0.25rem'
  2xs: '0.5rem'
  xs: '0.75rem'
  s: '1rem'
  m: '1.5rem'
  l: '2.5rem'
  xl: 'clamp(3rem, 2rem + 4vw, 5.5rem)'
  section: 'clamp(4rem, 2.5rem + 3.5vw, 6.25rem)'
components:
  button-primary:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.on-accent}'
    rounded: '{rounded.pill}'
    padding: '0.75rem 1.25rem'
  button-outline:
    backgroundColor: 'transparent'
    textColor: '{colors.text}'
    rounded: '{rounded.pill}'
    padding: '0.75rem 1.25rem'
  section-badge:
    backgroundColor: '{colors.surface-3}'
    textColor: '{colors.accent}'
    rounded: '{rounded.pill}'
    size: '2.75rem'
  rail-button:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text-soft}'
    rounded: '{rounded.pill}'
    size: '2.75rem'
---

# Design System: La nuit verte

## Overview

**North star: a portrait on a dark desk.** One page, read top to bottom. On a wide screen the portrait card stays fixed on the left, the reading column sits in the middle, and a rail of round controls runs down the right edge with the Abidjan time above it. As the projects scroll past, the card turns into the sheet of the project being read.

Key characteristics:

- Dark by default on every device, with an optional day theme; following the device is a choice in the settings. The card stays dark in both.
- One bright colour, green `#00de51`, for what can be acted on and for the few words that matter. Everything else is grey.
- Large, light headings (Apfel Grotezk 400, tight tracking) over Inter for reading.
- Each section opens with its name, large, beside a round icon that turns green while the section is read. Nothing sits above a heading.
- Real facts only: counts come from the content, and the testimonials section shows only when there are testimonials.

## Colors

Components read tokens, never literal colours: `--bg`, `--surface`, `--surface-2`, `--surface-3`, `--border`, `--border-strong`, `--text`, `--text-soft`, `--text-mute`, `--accent`, `--accent-hover`, `--on-accent`, `--accent-text`. The day theme (`[data-theme='light']`) redefines the same names.

The older names (`--ground`, `--fg`, `--panel`, `--line`, `--action`…) are kept as aliases of the new ones so the inner pages follow.

### Named rules

- **Green is for action.** Primary buttons, the active rail item, the first pill of the tagline, timeline nodes. Never a background for a whole block.
- **Text on green is near-black** (`--on-accent`), never white.
- **Day is a sheet of paper.** The night is a studio, the day a calm table with white sheets on it: cards are pure white with a visible outline, opening sentences and points are in full ink, lines are darker (`--border` #c9c9c1, `--border-strong` #96968e), and the silk behind is almost flat (alpha 0.08). Small green words use `--accent-text` #006626, at least 4.5:1 on the ground.
- **Green as a highlighter.** On the home page a marker passes behind one group of words per opening sentence (`copy.folio.marks`): the ink keeps its colour. It says « read this », never « press this », and stays rare: three per page at most.
- **The smoke.** Four blurred grey blobs drift behind the page (fixed, `z-index: -1`). They carry no information and stop with reduced motion.

## Typography

- **Display:** Apfel Grotezk (OFL, self-hosted, 400 and 700). Headings use 400; weight comes from size, not boldness.
- **Text:** Inter, through `next/font`.
- **Numbers** in tables and timelines are tabular; in running text they are not.

## Layout

- Wide screens (≥ 64rem): card `clamp(22rem, 31vw, 30rem)` fixed on the left, column up to 47rem, rail `5.5rem` on the right.
- Phones: a sticky bar (mark, time, menu), then the card as the first block of the page.
- Sections are spaced by `clamp(4rem, 2.5rem + 3.5vw, 6.25rem)`.
- The inner pages keep their own wide layout (`--max: 80rem`) with the same rail and footer.

## Elevation & Depth

Flat surfaces separated by 1px borders. The only shadows are the card's, the one a project's card casts on the card it covers, and the soft glow around a green node.

## Shapes

Pills (999px) for buttons and tags; 22px for frames; 30px for the card; circles for the rail and social buttons.

## Components

### Profile card

Grayscale portrait, social circles, a vertical “Disponible” tab with a pulsing dot, a typed line, the bio, “Discutons” and the CV link. On wide screens it also holds one pane per project, shown while that project crosses the middle of the screen.

### Rail

Settings (a native popover with the display preferences), theme, language, one icon per section with a tooltip, back to top. The section being read is marked. Number keys 0–4 lead to the sections.

### Tagline

Two words in pills (green, then dark with green text), a drawn green ribbon, a rotating text badge with the mark, two counts, and a marquee of the companies worked for.

### Sections

About (lead, text, diplomas), career (dates column, green nodes, logo tiles), method (five open steps: a question, what comes out of it, a fact from a real project), work (three cards that pile up, then one button to all), tools (icon, name, a meter of how many projects use it), contact (form and e-mail), testimonials (only when there are some).

### Project cards

One card for a project everywhere (`ProjectCard`), on the model its owner chose: a coloured top edge, the screenshot, the name, where it stands, one sentence on the left; three ticked points on the right. On a phone, one column, with the screenshot beside the name. As the page scrolls each card settles on the one before (`CardPile`, `position: sticky`) and leaves its edge in sight; a click on an edge brings its card back. All the cards of a pile have the same height. The six edge tints (`--tint`) have one lightness and one chroma, and only tell the cards apart: the green stays the only colour that acts. With the site's animations off, the pile is a plain list; a device set to reduce motion keeps it, since nothing moves by itself.

Schools and companies show their official logo on a white tile in both themes (`PlaceLogo`, `lib/logos.ts`), or their letters when no official file is known. A logo is never redrawn or guessed.

### Contact form

The only pane of frosted glass in the page (`ContactForm`), so the form is found at a glance: a translucent surface, `backdrop-filter`, a light edge and a shadow. Two soft lights sit behind it, one green, one grey, because frost shows nothing over a plain ground; this is the one place where the green lights without acting. On the glass, quiet greys move one step up to keep their contrast. A device that asks for less transparency gets a solid pane.

### Project texts

A project page speaks to someone who does not code: the summary gives the result in one line, the solution is four points that each open on a word in bold (`src/data/plainTexts.ts`). The words of the sheet, with their technical detail, stand in full under « Comment je l’ai construit ». A plain text is tied to the published one it was written from: edited in `/admin`, the edited one shows. A sentence is never cut with « … »: better a shorter one, or none.

### Filters

`/projets` shows the six technologies most used, then « Plus de filtres », so the first project is close to the top.

### Project drawings

The isometric brick models of the inner pages use the same palette: green for the new piece, white, silver and graphite on a dark plate, with green dashed guides.

### Footer

Page links, socials, the first name set full and the last name in outline, a round seal with the mark, rights and date.

## Motion

Typing, the ribbon drawing itself, the badge turning, the marquee, scroll-driven timeline and meters, the pile of project cards. All stop or settle with `prefers-reduced-motion` or the “Animations: Réduites” preference. Further animations are expected from the owner's references and will be placed where indicated.

## Do's and Don'ts

### Do:

- Keep one green action per screen area.
- Give every animation a still version that says the same thing.
- Use real figures only.
- Check at 390, 1440 and 2200 pixels wide, in both themes.

### Don't:

- Put a label or kicker above a heading: the section title stands alone.
- Add a second bright colour.
- Show testimonials, awards, logos or percentages that are not real.
- Copy the reference template's photos, video or logo.
