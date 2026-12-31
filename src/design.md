# Index — Design System

The design language for this site. Every edit should read like it was made
by the same hand. When in doubt, do less: this is a quiet, professional,
dark-first site with a paired light theme, one muted indigo accent, and an
editor's caret as its only ornament.

## Atmosphere

Linear-dark and sleek. A near-black ground, soft white type, hairline
borders, no shadows, and generous whitespace. The register is a design
engineer's own site: precise, elegant, confident — Geist everywhere, mono
reserved for data, motion limited to soft reveals, a blinking caret, and a
one-pixel press. Nothing decorative that isn't doing a job.

## Colors

Every color lives in `src/css/site.css` and is used through its token
utility — never write a hex in markup. The `@theme` block holds the DARK
values (the default face); the `[data-theme='light']` override block (and
its `prefers-color-scheme` twin) repaints the same tokens for light. Add a
color by adding it to all three places.

| Role | Token | Value | Use |
|---|---|---|---|
| Canvas | `--color-canvas` | `#0e0f11` | The app ground the sidebar sits on |
| Panel | `--color-panel` | `#121316` | The raised content card + the active nav pill |
| Surface | `--color-surface` | `#16171a` | Input planes |
| Shell | `--color-shell` | `#1a1b1f` | Tonal wells inside the card: newsletter band, chips, code |
| Ink | `--color-ink` | `#f7f8f8` | Reading text, headings |
| Muted | `--color-muted` | `#8a8f98` | Meta, secondary text (AA on canvas) |
| Line | `--color-line` | `#26272b` | The single hairline weight |
| Accent | `--color-accent` | `#7d8ae8` | Links, active nav icon, the caret, focus |
| Accent deep | `--color-accent-deep` | `#5e6ad2` | The one filled button per page |
| Accent hover | `--color-accent-hover` | `#515dc6` | That button's hover |
| Accent ink | `--color-accent-ink` | `#ffffff` | Type on the accent fills |
| Accent soft | `--color-accent-soft` | `#222540` | Selection wash |

Light values: canvas `#f2f3f5` (gray ground), panel `#ffffff` (white card),
surface `#fafafa`, shell `#f0f1f3`, ink `#17181a`, muted `#5f646d`, line
`#e4e5e9`, accent
`#4d58c4`, accent-soft `#e5e8fb`, accent-hover `#4a55bd`; the accent-deep
fill and its white type stay the same in both modes. Every text pair
clears AA in both themes.

The accent is a spice, not a base. One filled accent button per page at
most; links use the light `accent` tint and brighten to `ink` on hover.

## Typography

- **Geist Mono is the display and chrome voice** — `font-display` resolves
  to it, so headings, titles, nav, labels, and list rows are mono at
  `font-medium`, never bold. Long-form prose bodies stay **Geist** (sans)
  for reading comfort.
- `.section-label` is the head of every list and sidebar group: 11px
  tracked mono caps (the transform is CSS; the data stays normal-cased).
- Scale (deliberately small): `.display-hero` (clamp 1.625→2.25rem),
  `.display-page` (1.5→1.875rem), row titles `text-base font-medium`, UI
  and descriptions `font-mono text-xs`–`0.8125rem`, meta `.meta-mono`.
  Prose measure caps at `max-w-[70ch]`.

## Spacing & Radius

- Content column: `max-w-3xl` with `px-6 sm:px-10`; the post page widens to
  `max-w-5xl` on xl for the contents rail.
- Section rhythm: `py-10 sm:py-14` between sections, `pt-14 sm:pt-20` for
  page openers. Keep it consistent — the whitespace is the luxury.
- Radius: `rounded-md` for nav rows and chips, `rounded-lg` for
  inputs/buttons, `rounded-xl`/`rounded-2xl` for images and wells,
  `rounded-full` only for the avatar and the caret.
- Depth: hairlines only. No box shadows anywhere.

## Components

- **Icons** — `<x-icon name="…" class="size-4"/>`. Heroicons-micro glyphs
  plus brand marks, all `currentColor`. UI icons at `size-4`; social brand
  marks at `size-5`.
- **Bare icon button** — the social links: no border, no fill, just the
  glyph at `text-ink/45` brightening to `hover:text-ink/90`, with a 48px
  touch target and the `.press` settle.
- **The caret** — a thin `bg-accent-deep` rounded bar. It ends the hero
  headline (blinking), leads the mobile wordmark, marks the newsletter
  well, and punctuates the 404. It is the identity mark; don't add another.
- **The app shell** — Linear's anatomy: the sidebar sits directly on the
  `bg-canvas` ground (no border, no fill) and the whole content column —
  main + footer — lives in a raised `bg-panel` card (`lg:m-2 rounded-xl
  border-line`). One hairline, one radius, no shadows.
- **The sidebar** — stacked identity (round avatar, then name, then accent
  caps title), bio, Linear-style nav (sentence case, 13px medium, compact
  `gap-0.5` rows; hover `bg-panel/60`; active `bg-panel` + `ring-line` +
  accent icon), the Connect row, the Status block with the live local-time
  readout (`[data-clock]`), utility links, and the theme control.
- **The theme control** — `<x-theme-toggle/>`: a segmented sun / system /
  moon pill. JS stamps `data-theme` on `<html>` and stores the choice
  under `index-theme`; a head inline script re-stamps it pre-paint so no
  page flashes the wrong scheme. First visit is DARK regardless of the OS —
  "system" is an explicit choice that follows `prefers-color-scheme`.
- **Editorial row** — the list unit for posts: mono date in a
  `sm:grid-cols-[8.5rem_1fr]` grid, display-font title link, muted
  description, tag chips. Separated by `border-t border-line`, never cards.
  Project rows are the same grammar without icons — name and mono year
  carry the row. Post rows end in a static accent arrow.
- **Tags** — plain `.meta-mono` text prefixed `#`, no chip boxes.
- **Reveal** — add `data-reveal` (and `reveal-1…4` for stagger). CSS gates
  it behind `.js` and `prefers-reduced-motion`.

## Voice

First person, warm, specific, plain. Sentences a friend would say, with
real details ("90 lines", "nine seconds") instead of adjectives. No
"passionate", no "crafting digital experiences" — the one `!` lives in the
hero greeting.

## Anti-patterns

- No gradients, no glassmorphism, no shadows — depth is hairlines and
  tonal steps only, in both themes.
- No emoji in content; icons come from the icon component.
- No cards for post lists; rows with hairlines.
- No new colors, no raw `bg-zinc-*`/`text-white`-style utilities, no hexes
  in markup.
- Never a second accent hue, and never the accent as a background wash.

## Tokens

```css
@theme {
    --color-canvas: #0e0f11;
    --color-panel: #121316;
    --color-surface: #16171a;
    --color-shell: #1a1b1f;
    --color-ink: #f7f8f8;
    --color-muted: #8a8f98;
    --color-line: #26272b;
    --color-accent: #7d8ae8;
    --color-accent-ink: #ffffff;
    --color-accent-soft: #222540;
    --color-accent-deep: #5e6ad2;
    --color-accent-hover: #515dc6;
    --font-display: "Geist", ui-sans-serif, system-ui, sans-serif;
    --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
    --font-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
    --ease-spring: cubic-bezier(0.16, 1, 0.3, 1);
}
```
