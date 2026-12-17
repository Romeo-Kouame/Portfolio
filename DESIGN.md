---
name: Adjoussou Roméo Kouamé — Portfolio
description: Le vol du soir — un soir sur le Plateau, à Abidjan, du crépuscule au lever du soleil ; les chauves-souris passent du désordre à la forme.
colors:
  ink: '#141a26'
  glow: '#fbe9d7'
  sun: '#ff6a3a'
  sun-hover: '#ff855c'
  danger: '#9c1c0c'
  dusk-ground: '#f3b483'
  dusk-raise: '#f9cda6'
  dusk-fg-soft: '#4b3128'
  night-ground: '#0f1a2b'
  night-raise: '#192941'
  night-fg-soft: '#b6c2d1'
  dawn-ground: '#c9d7db'
  dawn-raise: '#dde8ea'
  dawn-fg-soft: '#3b4a58'
  sunrise-ground: '#ff8150'
  sunrise-raise: '#ffa27c'
  sunrise-fg-soft: '#3f170b'
  ember: '#8f2206'
  ember-light: '#ff9d78'
typography:
  display:
    fontFamily: 'Mona Sans, system-ui, sans-serif'
    fontSize: 'clamp(2.75rem, 1.1rem + min(6.6vw, 9.5svh), 8rem)'
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: '-0.04em'
  page-title:
    fontFamily: 'Mona Sans, system-ui, sans-serif'
    fontSize: 'clamp(2.75rem, 1rem + 8.2vw, 9rem)'
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: '-0.04em'
  headline:
    fontFamily: 'Mona Sans, system-ui, sans-serif'
    fontSize: 'clamp(2.375rem, 1.05rem + 5.9vw, 7rem)'
    fontWeight: 680
    lineHeight: 1
    letterSpacing: '-0.035em'
  title:
    fontFamily: 'Mona Sans, system-ui, sans-serif'
    fontSize: 'clamp(1.875rem, 1.4rem + 2vw, 3.125rem)'
    fontWeight: 680
    lineHeight: 1
    letterSpacing: '-0.035em'
  title-s:
    fontFamily: 'Mona Sans, system-ui, sans-serif'
    fontSize: 'clamp(1.5rem, 1.25rem + 1.05vw, 2.125rem)'
    fontWeight: 680
    lineHeight: 1
    letterSpacing: '-0.035em'
  lead:
    fontFamily: 'Mona Sans, system-ui, sans-serif'
    fontSize: 'clamp(1.1875rem, 1.1rem + 0.45vw, 1.4375rem)'
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: '0'
  body:
    fontFamily: 'Mona Sans, system-ui, sans-serif'
    fontSize: 'clamp(1rem, 0.96rem + 0.2vw, 1.0625rem)'
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: '0'
  small:
    fontFamily: 'Mona Sans, system-ui, sans-serif'
    fontSize: 'clamp(0.8125rem, 0.78rem + 0.15vw, 0.875rem)'
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: '0'
rounded:
  default: '14px'
  pill: '999px'
spacing:
  3xs: '0.25rem'
  2xs: '0.5rem'
  xs: '0.75rem'
  s: '1rem'
  m: '1.5rem'
  l: '2.5rem'
  xl: 'clamp(3rem, 2rem + 4vw, 5.5rem)'
  2xl: 'clamp(5rem, 3rem + 8vw, 10rem)'
components:
  button-primary:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.glow}'
    rounded: '{rounded.pill}'
    padding: '0.8rem 1.6rem'
    height: '3.25rem'
  button-primary-night:
    backgroundColor: '{colors.sun}'
    textColor: '{colors.ink}'
    rounded: '{rounded.pill}'
    padding: '0.8rem 1.6rem'
    height: '3.25rem'
  button-outline:
    backgroundColor: 'transparent'
    textColor: '{colors.ink}'
    rounded: '{rounded.pill}'
    padding: '0.8rem 1.6rem'
    height: '3.25rem'
---

# Design System: Le vol du soir

## Overview

**North star: an evening over the Plateau.** In Abidjan, at sunset, thousands of fruit bats leave the business district. The site is that evening. It opens at dusk above the city's skyline, goes through the night, and ends at sunrise on the question that matters: a role, a project?

The flight is not decoration. It starts in disorder, draws a plan, then a city, then a steady orbit: the four steps of Roméo's method, told by scrolling.

Key characteristics:

- The colour of a section is the time of day it stands in, full width, never a card on a neutral page.
- One typeface whose width does the work: fully extended for titles, normal for reading.
- One picture per screen: a sky, a screenshot, a face. The rest is type and space.
- Calm, factual words over an ambitious scene. Nothing is claimed that the content does not prove.

## Colors

Components never name a colour. They read the tokens of the hour they stand in: `--ground`, `--raise`, `--fg`, `--fg-soft`, `--line`, `--mark`, `--action`, `--on-action`, `--focus`, set by `data-hour`.

| Hour                | Ground    | Raise     | Text      | Soft text | Mark      |
| ------------------- | --------- | --------- | --------- | --------- | --------- |
| Dusk (`dusk`)       | `#f3b483` | `#f9cda6` | `#141a26` | `#4b3128` | `#8f2206` |
| Night (`night`)     | `#0f1a2b` | `#192941` | `#fbe9d7` | `#b6c2d1` | `#ff9d78` |
| Dawn (`dawn`)       | `#c9d7db` | `#dde8ea` | `#141a26` | `#3b4a58` | `#8f2206` |
| Sunrise (`sunrise`) | `#ff8150` | `#ffa27c` | `#141a26` | `#3f170b` | `#141a26` |

Fixed pigments: **Ink** `#141a26`, **Glow** `#fbe9d7`, **Sun** `#ff6a3a` (hover `#ff855c`).

The dark theme is the same evening an hour later: every hour keeps its place and gets darker (see `globals.css`). It is not a separate palette.

### Named Rules

- **The Hour Rule.** A new section chooses an hour; it never sets its own colours. If none fits, the section is in the wrong place.
- **The One Sun Rule.** Sun orange is the sun, the main action at night, and the line that measures progress. Nowhere else.
- **The Plum Rule.** Dusk never fades straight into navy, which turns grey: it goes through plum, as in the real sky (`AFTERGLOW` in `skies.ts`).
- **The AA Rule.** Every text token reaches 4.5:1 on its own ground, in both themes.

## Typography

**Mona Sans**, variable, with its width axis. Titles at `font-stretch: 125%`, reading text at normal width. The width may animate (the next project's name opens on hover); the typeface never changes.

### Hierarchy

| Role       | Size                                                | Weight | Use                                       |
| ---------- | --------------------------------------------------- | ------ | ----------------------------------------- |
| display    | `clamp(2.75rem, 1.1rem + min(6.6vw, 9.5svh), 8rem)` | 700    | The opening sentence of the home page.    |
| page-title | `clamp(2.75rem, 1rem + 8.2vw, 9rem)`                | 700    | One per page, over its own sky.           |
| headline   | `clamp(2.375rem, 1.05rem + 5.9vw, 7rem)`            | 680    | Section titles that carry a moment.       |
| title      | `clamp(1.875rem, 1.4rem + 2vw, 3.125rem)`           | 680    | Parts of a case study, method steps.      |
| title-s    | `clamp(1.5rem, 1.25rem + 1.05vw, 2.125rem)`         | 680    | Groups, form titles.                      |
| lead       | `clamp(1.1875rem, 1.1rem + 0.45vw, 1.4375rem)`      | 400    | Introductions and important names.        |
| body       | `clamp(1rem, 0.96rem + 0.2vw, 1.0625rem)`           | 400    | Running text, 60 to 68 characters a line. |
| small      | `clamp(0.8125rem, 0.78rem + 0.15vw, 0.875rem)`      | 400    | Labels, dates, technical detail.          |

### Named Rules

- **The Width Rule.** Emphasis comes from width and size, not from colour, capitals or a second typeface.
- **The Bare Title Rule.** No small label above a title. The title says it.
- Figures that line up use tabular numerals. A figure is always shown at its true value: digits may rise into place, they never count up through false ones.

## Layout

Width `92rem` at most, gutters `clamp(1.25rem, 0.75rem + 2.6vw, 3.5rem)`. Space follows one scale, with `2xl` between sections and `xl` inside them. Columns are uneven on purpose (4/8, 7/4): a name on the left, the matter on the right. Lists are lines separated by a hairline, not grids of cards.

Below `56rem` everything is one column. Below `33rem` of height (a phone held sideways) the opening scene is no longer pinned and takes the height it needs.

## Elevation & Depth

No shadows. Depth comes from the scene: bats in front of and behind the sun, the skyline in two planes, project sheets that slide over one another while the one below steps back into the dark.

## Shapes

Buttons and choices are pills. Pictures and panels have a `14px` radius. The circle belongs to the sun: the portrait, and the page that rises from the bottom of the screen.

## Components

### Buttons

Two kinds. Primary: `--action` on `--on-action`. Outline: a `1.5px` inner line of `--fg`. On hover a round sun rises from below the button. Height `3.25rem`, or `2.75rem` when small; every target is at least `44px` high.

### Inputs / Fields

A field is a line of horizon to write on: `2px` bottom border, no box. On focus it fills with light from that line. Errors are written under the field, in words.

### Navigation

Name on the left, four pages, the Abidjan time, the animation switch, the language, the CV. On a phone, once the page moves, the CV button takes the place of the name.

### Sky (signature)

`SkyCanvas` draws the sky and the bats in WebGL2; `Sky.module.css` draws the same sky in CSS underneath, and is enough on its own. It loads when the browser is idle, aims for 30 images a second on small screens, lowers its quality on slow machines, then holds still. It pauses out of sight, during typing, and after a minute without a sign of life. With data saving on, or no graphics card, it only redraws when the page scrolls.

### Opening scene

Pinned while one scrolls through `640vh`: title, then the four steps. It can be skipped with a link, reached step by step with buttons, and becomes a plain list without motion.

### Project sheets and tiles

On the home page, full-height sheets, each a little closer to dawn. In the gallery, a picture and a name; the essentials open over the picture on hover, focus or tap. A project without a picture shows a small flight drawing its sector.

### Page transition

The next page rises like a sun from the bottom of the screen; a project's picture travels from its tile to its case study.

## Do's and Don'ts

### Do:

- Keep one main action per screen: the CV first, then the message.
- Give every animation a still version that says the same thing.
- Write what a thing does, with real figures only.
- Check at 390, 1440 and 2200 pixels wide, and at 844 by 390.

### Don't:

- Add cards, shadows, gradients on text, or a badge above a title.
- Put text over the flight without keeping the flight to the side.
- Use a colour outside the hour's tokens.
- Show skill gauges, client logos or testimonials that are not real.
