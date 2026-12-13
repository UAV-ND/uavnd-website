---
name: UAV ND
description: Undergraduate autonomous-flight club at the University of Notre Dame; dark flight-line industrial with Notre Dame gold.
colors:
  ink: "#17191a"
  hangar-black: "#111314"
  bay-charcoal: "#1a1c1d"
  paper: "#efeee8"
  muted: "#d4d8d7"
  hairline: "#ffffff26"
  runway-gold: "#D4AF37"
  gold-light: "#E5C76B"
  gold-soft: "#F0D48A"
  workbench: "#e8e7df"
  workbench-ink: "#1a1c1d"
  workbench-muted: "#3f4540"
  nd-navy: "#0C2340"
  signal-green: "#b7ff25"
  signal-green-soft: "#c1f980"
  selected-bronze: "#2a2618"
typography:
  display:
    fontFamily: "Space Grotesk, DM Sans, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 700
    lineHeight: 0.93
    letterSpacing: "-0.055em"
  headline:
    fontFamily: "Space Grotesk, DM Sans, system-ui, sans-serif"
    fontSize: "clamp(40px, 5vw, 76px)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.055em"
  title:
    fontFamily: "Space Grotesk, DM Sans, system-ui, sans-serif"
    fontSize: "clamp(26px, 3.4vw, 40px)"
    fontWeight: 700
    lineHeight: 0.93
    letterSpacing: "-0.055em"
  body:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.7
  body-large:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "1px"
  mono-body:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  none: "0"
spacing:
  hairline: "1px"
  tag: "4px 8px"
  card: "24px"
  card-lg: "40px"
  section-y: "92px"
  section-x: "7%"
  section-y-mobile: "55px"
  section-x-mobile: "6%"
components:
  button-primary:
    backgroundColor: "{colors.runway-gold}"
    textColor: "{colors.nd-navy}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "14px 24px"
  button-primary-hover:
    backgroundColor: "{colors.gold-light}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.gold-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "14px 24px"
  button-secondary-hover:
    backgroundColor: "{colors.runway-gold}"
    textColor: "{colors.nd-navy}"
  button-join:
    backgroundColor: "{colors.runway-gold}"
    textColor: "{colors.nd-navy}"
    rounded: "{rounded.none}"
    padding: "12px 17px"
  card:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "{spacing.card}"
  card-selected:
    backgroundColor: "{colors.selected-bronze}"
  input:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.mono-body}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
  tag:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "{spacing.tag}"
  nav-header:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    height: "90px"
---

# Design System: UAV ND

## Overview

**Creative North Star: "The Flight Line"**

A working airfield at dusk. The page is dark tarmac (Ink, Hangar Black), marked in Notre Dame gold the way a runway is marked in paint: sparingly, at the points where you are meant to act. Labels read like instrument placards, in small uppercase IBM Plex Mono with numbered section codes (`01 / COMPETITIONS`, `CREW.03`, `DOC.02`). Headlines are heavy, tightly tracked uppercase Space Grotesk set like stencilled hangar signage. Everything sits on square corners and 1px hairlines; nothing floats, glows or bounces.

The aircraft and the people are the content. Real drone footage, real airframes on real grass, real team portraits, and real competition logos carry the page; the chrome exists to frame them, often literally, with corner brackets and figure captions (`FIG. 02 — TEAM + AIRFRAME`). The rhythm alternates dark flight-line sections with an occasional warm, light "workbench" section where the build story is told, and closes on Notre Dame navy. The footer motto states the doctrine: **Precision · Restraint · Realism.**

This system rejects four looks. It is not a generic SaaS startup (no rounded cards, purple-blue gradients, glassmorphism or emoji). It is not a stock university page (no campus template, no stock students on lawns). It is not a gamer or sci-fi HUD (no neon overload, glitch effects or fake holograms; the instrument vocabulary stays quiet and factual). And it is not a cluttered club flyer (no competing colors, fonts and badges).

**Key Characteristics:**
- Dark, grain-textured base with a single gold accent reserved for action and current state.
- Square corners everywhere (0 radius); structure comes from 1px hairlines and seams, not shadows.
- Three-font system: Space Grotesk for display, DM Sans for reading, IBM Plex Mono for every label, tag and code.
- Numbered, catalogued content: section codes, crew numbers, document numbers, figure captions.
- Real photography and footage in place of illustration.

## Colors

A near-black, low-chroma ground with one warm metallic accent, one navy closing color, and a single green reserved for live status.

### Primary
- **Runway Gold** (#D4AF37): The only call-to-action color. Primary buttons, the Join button, eyebrow dots, the scroll-progress bar under the header, the selected-row inset bar. Text on it is always ND Navy.
- **Gold Light** (#E5C76B): Hover state for gold fills and the focus ring (2px outline, 5px offset).
- **Gold Soft** (#F0D48A): Gold used as text on dark: secondary-button labels, link arrows ("OPEN COMPETITION BRIEF ↗"), competition subtitles, role badges.

### Secondary
- **ND Navy** (#0C2340): The closing color. Fills the footer band and is the text color on every gold surface. It never appears as a mid-page section background.

### Tertiary
- **Signal Green** (#b7ff25) and **Signal Green Soft** (#c1f980): Reserved for "Active" status badges (at 15% fill, 30% border, soft-green text). Never decorative, never a second accent.

### Neutral
- **Ink** (#17191a): Page base, cards, inputs, header (at ~92% opacity with 15px backdrop blur once scrolled).
- **Hangar Black** (#111314): Slightly deeper section ground for Competitions and Team, so adjacent dark sections still read as separate.
- **Bay Charcoal** (#1a1c1d): Inset panels inside dark sections (faculty advisor, call-to-action blocks).
- **Paper** (#efeee8): Primary text on dark; warm off-white, never pure #fff for body.
- **Muted** (#d4d8d7): Quiet secondary text.
- **Hairline** (#ffffff26, white at ~15%): Every border, divider, and the 1px seams between grid cells.
- **Workbench** (#e8e7df), **Workbench Ink** (#1a1c1d), **Workbench Muted** (#3f4540): The light section used for the build story ("Every part. One purpose."). Inverts the palette without introducing new hues.
- **Selected Bronze** (#2a2618): Background of a selected/featured card, always paired with a 3px Runway Gold inset bar on its left edge.

### Named Rules
**The Runway Paint Rule.** Gold marks where to act or what is current: buttons, the header scroll-progress bar, the live competition. If gold appears on something you cannot click and that is not "current", it is decoration and should go.

**The One Signal Rule.** Signal Green means "active" and nothing else. It never becomes a brand color, a hover state, or a highlight.

## Typography

**Display Font:** Space Grotesk (fallback DM Sans, system-ui), heavy and uppercase, tracked tight like stencilled signage.
**Body Font:** DM Sans (fallback system-ui), a calm, open grotesque for anything meant to be read in sentences.
**Label/Mono Font:** IBM Plex Mono (fallback ui-monospace), the instrument-placard voice for every label, tag, kicker, code, badge, button, form field and short descriptive line.

### Hierarchy
- **Display** (700, 4.5rem at large widths, 2.25rem on phones; line-height 0.93; tracking -0.055em; uppercase): The hero headline only.
- **Headline** (700, clamp(40px, 5vw, 76px), 45px under 700px; line-height 0.98; tracking -0.055em; uppercase): Section titles, written as short declaratives ending in a period ("Innovation in flight.", "Meet the operators.").
- **Title** (700, clamp(26px, 3.4vw, 40px) for competition entries, ~22–28px for callout blocks; same tracking; uppercase): Card and block headings.
- **Body** (DM Sans 400, 14px, line-height 1.7–1.75, max ~320px beside headlines and ~42rem in cards): Descriptions and paragraphs. Hero lede steps up to 1.25rem.
- **Label** (IBM Plex Mono, 10–12px, 11px for anything interactive, tracking 1–1.4px, uppercase): Section kickers, eyebrows, nav links, buttons, tags, badges, captions. Mono descriptive lines (12px, line-height 1.7, sentence case) are used for bios and document blurbs.

### Named Rules
**The Placard Rule.** If it is a label, code, tag, number, button or metadata, it is IBM Plex Mono and uppercase. If it is a sentence meant to be read, it is DM Sans. Space Grotesk is only for headlines.

**The 700 Ceiling Rule.** Space Grotesk is loaded at 500–700, so display weight is 700. Code still requests `font-black` (900), which the browser renders as 700; treat 700 as the true weight and do not add heavier faces.

## Layout

- **Section frame:** every section uses 92px vertical × 7% horizontal padding (55px × 6% under 700px). Content spans the full padded width; there is no centered fixed-width container except in the hero (max-w-7xl, centered).
- **Section header:** a hairline top rule with the kicker row beneath (`NN / LABEL` left, `UAV ND · NOTRE DAME` right, mono 11px, 42px below), then the uppercase headline and a short DM Sans description capped at ~320px. Always via the `SectionHeader` component.
- **Grids:** 1 column on phones, 2 at `sm`/`md`, 3–4 at `lg`/`xl` (team: 1/2/3/4; documents: 1/2/3; benefits: 1/2/4). Competition entries use a 12-column split (7 content / 5 media) at `lg`.
- **Breakpoints:** Tailwind defaults (640, 768, 1024, 1280px) plus a custom 700px step for section padding and headline size.
- **Fixed header:** 90px tall on desktop, 72px on phones; `scroll-padding-top` matches (94px / 76px) so anchor jumps land below it.
- **Rhythm:** headings sit 30px above descriptions and 44px above content; grids close with 56px (`mb-14`) before the next block.

## Elevation & Depth

Flat. Depth comes from tonal layering (Hangar Black → Ink → Bay Charcoal), 1px hairlines, and a fractal-noise grain overlay (12% opacity) on dark sections. There are no ambient or drop shadows in content.

**Shadow Vocabulary:**
- `inset 3px 0 #D4AF37`: the selected/featured card's gold edge bar. The only "shadow" in the content system.
- `shadow-lg` on the mobile navigation dropdown only, where it must sit over page content.
- Header glass: Ink at ~92% opacity with `backdrop-filter: blur(15px)`, only once the page has scrolled.

### Named Rules
**The Tarmac Rule.** Surfaces lie flat on the ground. Separate things with a hairline or a tone step, never with a floating shadow.

## Shapes

Square corners, everywhere (radius 0, enforced in every component class). The recurring form language is engineering-drawing furniture:
- **Hairline seams:** grids built as `gap: 1px` over a Hairline background inside a Hairline border, so cells read as one ruled sheet (team, documents, benefits, milestone log).
- **Corner brackets:** 20px L-shaped 1px Paper strokes at 50% opacity on all four corners of a framed image (`.frame-brackets`).
- **Eyebrow dots:** 6px solid gold squares (never circles) before eyebrow labels and the hero badge.
- **Copy rule:** a 45×2px Paper bar above field-note copy.
- **Figure captions:** mono labels beneath images (`FIG. 02 — TEAM + AIRFRAME` left, location right).

The single exception is a circular competition emblem (AIMM ICC), which is the organizer's own logo shape.

## Components

### Buttons
Engineered, square, all-caps mono labels.
- **Primary** (`.btn-primary`): Runway Gold fill, 2px gold border, ND Navy bold mono label 11px / 1px tracking, 14px × 24px padding. Hover: Gold Light fill and border. 300ms color transition on `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Secondary** (`.btn-secondary`): transparent with a 2px Gold Light border and Gold Soft label. Hover fills Runway Gold with ND Navy text.
- **Join** (`.btn-join`): compact primary for the header (10px label, 12px × 17px). Visible at every width, including phones.
- **Partner:** the same `.btn-join` style as Join, placed directly before it in the header at every width (compact 12px horizontal padding on phones). In the hero and the mobile menu both doors are `.btn-primary`. Join and Partner always appear as an equal-weight pair: the site's two front doors.
- **Text link with arrow:** mono 10px uppercase Gold Soft with a trailing ArrowUpRight icon; hover turns Paper/white.
- **Focus:** 2px Gold Light outline at 5px offset on every interactive element.

### Tags and Badges
- **Tech tag:** 1px white/20% border, mono 10px, 4px × 8px, no fill ("Python", "Computer Vision").
- **Status badge:** mono 9px uppercase in a 1px border. Active = Signal Green tint; Research = gold at 10% fill and 25% border; Archived = Paper at 5% fill with Hairline border.
- **Role badge:** mono 8px uppercase Gold Soft text in a gold/40% border, right-aligned on team cards.

### Cards
Flat panels on the ruled sheet.
- **Base** (`.card`): Ink fill, 1px Hairline border, 24px padding; hover moves the border to gold at 50%.
- **Selected/featured** (`.card-selected`): Selected Bronze fill plus the 3px gold inset bar.
- **Team card:** a cell in the 1px seam grid; `CREW.NN` code and role badge on top, square portrait (slightly desaturated, 85%) in a hairline frame, name in DM Sans bold 15px, major and class year in mono, mono bio, mail and LinkedIn icons. Hover lifts the fill to #24282a.
- **Document card:** `DOC.NN · size` code, category label top-right in gold mono, icon in a small hairline square, title, mono blurb, full-width outlined download button.

### Inputs
- **Field** (`.input-field`): Ink fill, 1px Hairline border, Paper text in mono (16px on phones so iOS doesn't zoom, 12px from 768px), 12px × 16px padding, placeholder at white/55%. Focus: border to Gold Light. Invalid (`aria-invalid="true"`, set only for fields that fail validation): border #fca5a5 plus a mono 12px #fca5a5 message under the field. Labels are mono uppercase with a required asterisk. Server failures never mark fields; they show in the alert with an email fallback.

### Navigation
- **Header:** fixed; transparent over the hero video, then Ink at ~92% with 15px blur and a Hairline bottom border once scrolled. Logo left; mono 11px bold uppercase links (Competitions, About, Team, Sponsors, Outcomes, Contact, Docs) that invert to ND Navy on gold when hovered. The link for the section in view turns Gold Soft with a 2px gold underline and `aria-current`. Then the Join + Partner pair and the ND monogram. On phones: Join, Partner, menu button. A 2px gold bar along the bottom edge tracks scroll progress.
- **Mobile:** menu icon opens a full-width Ink dropdown over a 60% black backdrop (tap to close), with mono 11px links separated by hairlines, the Join + Partner pair, and 44px social icons. Focus cycles through the menu and its close button; Escape closes it.

### Signature Components
- **Section header:** kicker row + uppercase headline + short description; the most-repeated pattern on the site and the main source of its catalogued rhythm.
- **Flight log (timeline):** large Space Grotesk year numerals (44px desktop, 26px phones; a repeated year is shown once) beside a 1px Hairline rail with 10px square nodes (Ink with a Paper/60 border). Each entry: DM Sans bold title, mono 12px description. Competition results get a Runway Gold node, Gold Soft year and a Trophy icon.
- **Call-to-action block:** Bay Charcoal panel with hairline border, gold mono eyebrow ("SPONSORSHIP", "LEGACY", "OPEN BAY"), title-size headline, one sentence, and primary + secondary buttons.
- **Results strip:** a solid Ink band pinned to the bottom of the hero, three cells in a 1px seam grid (stacked on phones): gold-soft mono label (competition and year) over a DM Sans 15px result. Only verified results; the alumni cell links to Outcomes.
- **Competition result badge:** gold-tinted (10% fill, 40% border) inline box with a Trophy icon and the bold result line, placed under a competition's summary.
- **Document list:** a compact ruled list near the end of the page (code, title, category · year · size, download), replacing card grids for downloads.
- **Two-door flow:** "Join UAV ND" always lands on the Join block (`#join`, which carries the Wednesday newcomer line) and "Partner with us" on the sponsor block (`#partner`). Each block's single primary button opens the contact form (`#contact-form`) with its subject preset (`data-contact-topic`). The header, hero and closing band all show the pair.
- **US flag:** a standard red, white and blue US flag (official 1.9:1 proportions, 50 stars; colors #B22234, #FFFFFF, #3C3B6E) beside The Build's heading ("Every part. One purpose."), filling the right side at desktop widths and sitting below the description on phones, via `SectionHeader`'s `aside` slot. It is the one place colors outside the palette appear, and it is never recolored into gold or navy.
- **Systems sheets** (`SystemsTeams`): one sheet per team in a 1px seam grid under a "Three teams. One aircraft." headline. Each sheet: `SYS.0N` code and the team's weekly session (Gold Soft mono) on top; a hairline line-art schematic (chip, quadcopter top view, flight path) in Paper/45 on a 12px dot grid, brightening to Paper/80 on hover, with exactly one Runway Gold point; the team name in display type; the description; mono focus tags. New schematics follow the same rules: 1.25px strokes in currentColor, dashed lines for secondary paths, one gold point.
- **Closing band:** ND Navy footer with grain, the Fighting Irish mark beside a display headline ("Ready to build."), mono footer columns, and the motto line.

## Do's and Don'ts

### Do:
- **Do** keep every corner square (radius 0), including new buttons, inputs, images and modals.
- **Do** use Runway Gold (#D4AF37) only for actions and current state, with ND Navy (#0C2340) text on it.
- **Do** separate content with 1px Hairline (#ffffff26) borders and seam grids, and with tone steps between Hangar Black, Ink and Bay Charcoal.
- **Do** set every label, tag, button, code and caption in IBM Plex Mono, uppercase, 9–12px with 1px tracking.
- **Do** write section headlines as short uppercase declaratives ending in a period, through the `SectionHeader` component with an `NN / LABEL` kicker.
- **Do** show real aircraft, real footage and real team photos, framed with corner brackets and a mono figure caption.
- **Do** keep tap targets at least 44px and text at least 10px (11px for interactive labels).
- **Do** keep motion to color and transform transitions of 200–550ms on `cubic-bezier(0.22, 1, 0.36, 1)`, and honor `prefers-reduced-motion`.

### Don't:
- **Don't** add rounded cards, purple-blue gradients, glassmorphism panels or emoji; this is not a generic SaaS startup.
- **Don't** use stock campus photography or official-university template layouts.
- **Don't** add neon glows, glitch effects, scanlines or fake holograms; the instrument language stays quiet and factual, never a gamer HUD.
- **Don't** introduce new accent colors, extra fonts or piles of badges; one gold, one navy, one status green, three fonts.
- **Don't** use drop shadows to separate content; the only shadow is the selected card's 3px gold inset bar.
- **Don't** use Signal Green (#b7ff25) for anything except "Active" status.
- **Don't** request Space Grotesk heavier than 700; it is not loaded.
