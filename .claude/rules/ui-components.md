---
paths:
  - 'src/components/**'
  - 'src/icons/**'
  - 'src/features/**/components/**'
  - 'src/features/**/screens/**'
  - 'src/app/**'
  - 'src/theme/**'
---

# UI components

## Building blocks

- Shared building blocks live in `src/components/ui/`, app-level pieces such as `DocumentTitle` in
  `src/components/`, and the design's icons in `src/icons/`. Features use them instead of styling
  their own versions.
- Colours, spacing, type, breakpoints, sizes and motion come from `theme` (`src/theme`). A new
  colour goes into `theme.colors.text` or `theme.colors.indicator`, where the contrast test checks
  it.

## Roles, names and states

- Every control exposes a role, an accessible name and its state on each platform (WCAG 4.1.2).
- A link to another screen of the app is a `TextLink` or a `ChevronLink`. Both wrap Expo Router's
  `Link` and take `inAppLinkRole`: `link` on the web, where they render `<a href>`, and `button` on
  iOS and Android, where screen readers present a link as something that opens a web page.
- The accessible name starts with the visible label (2.5.3). A repeated label such as LEARN gets a
  description that names its car (2.4.4).
- An icon that only decorates sits in a React Native `View` with `aria-hidden`. React Native turns
  that into the iOS and Android properties on its own views only, not on react-native-svg's.
- Content that only assistive technology needs goes in `VisuallyHidden`, never behind
  `opacity: 0` or `display: none`.
- Headings use `Heading` with a level, and a screen has one level-1 heading.

## Layout

- A control's target is at least `theme.sizes.touchTarget` (44 points), and a pagination dot's at
  least `theme.sizes.dotTarget` (24).
- A screen of text is a `TextScreen`: the main landmark, clear of the safe area, in a column of
  readable width.
- Nothing renders from the window width or the URL's search parameters before the data has
  loaded (the hydration rule in `AGENTS.md`).
- With `Link asChild`, the child takes one style object: Expo Router's `Slot` rejects an array.

## Platforms

- A platform difference lives in a `.web.tsx` (or `.native.tsx`) file next to the default one,
  with a comment that says why. A web file may render DOM elements when React Native's types lack
  what it needs, as `VisuallyHidden` does for `clip`.
- Every finished state of a screen renders `DocumentTitle`: success, not found and error. The
  route's `generateMetadata` gives the pre-rendered HTML the same title from the same function.
