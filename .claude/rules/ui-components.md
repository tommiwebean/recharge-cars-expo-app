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
  it, or into `theme.colors.decorative` when it carries no information.
- A link to a car page takes its address from `carPageHref`, never a hand-built `/learn/` or
  `/shop/` path.

## Roles, names and states

- Every control exposes a role, an accessible name and its state on each platform (WCAG 4.1.2).
- A link to another screen of the app is a `TextLink` or a `ChevronLink`. Both wrap Expo Router's
  `Link` and take `inAppLinkRole`: `link` on the web, where they render `<a href>`, and `button` on
  iOS and Android, where screen readers present a link as something that opens a web page.
- The accessible name starts with the visible label (2.5.3). A repeated label such as LEARN gets a
  description that names its car (2.4.4).
- An icon that only decorates sits in a React Native `View` with `aria-hidden`. React Native turns
  that into the iOS and Android properties on its own views only, not on react-native-svg's.
- A role that a platform has no counterpart for, or presents as something else, is set on the web
  only (`Platform.select`). The carousel's region and list roles are: iOS has none, and Android
  would present the row as a list instead of a horizontal scroll view.
- Content that only assistive technology needs goes in `VisuallyHidden`, never behind
  `opacity: 0` or `display: none`.
- An image that only decorates, such as a car's image under a heading that names the car, sits in
  a `View` with `aria-hidden`, and gets `accessibilityLabel=""`: expo-image turns that into
  `alt=""` on the web. An image that fails to load shows a placeholder in the same frame.
- Headings use `Heading` with a level, and a screen has one level-1 heading. When the design shows
  none, as on the car list, the heading is in `VisuallyHidden`.
- A button is a `Button`. While busy it is `aria-disabled`, never `disabled`, so the focus stays on
  it (2.4.3), and it ignores presses itself. On the web it is a plain `<button>`, because React
  Native Web renders a disabled button with the native `disabled` attribute.
- A button that shows only an icon is an `IconButton`: its label names it, and the icon is hidden.
  A button whose action is not available, such as Next cars at the end of the row, is `disabled`.
  On the web a disabled button leaves the focus order, so a press that disables its own button
  hands the focus to another control with `useFocusHandover` (2.4.3). The handover waits for the
  render that disables the button, because the other control may be disabled until then.
- A single choice among a few options is a `ChoiceChips`. iOS and Android present it as radio
  buttons in a radio group, checked or not; the web as toggle buttons in a named group, with
  `aria-pressed`, because a radio group would promise the arrow keys. The chosen chip is filled, so
  its state does not rest on colour alone (1.4.1).
- A view that only gives its children a role or a name, such as a radio group or a tab list, has
  `collapsable={false}`. React Native's renderer flattens a view that no other prop keeps, and its
  role and name go with it.
- So does a view that holds one item of a row, such as a card of the carousel. Flattened, the
  items' texts and links would share one parent, which screen readers read in rows across the
  items.
- Pagination dots are a `PaginationDots`, one for each stop of a row, each named
  "{page}, {n} of {total}". Each platform presents them its own way: on Android as tabs in a tab
  list; on iOS as buttons, because React Native gives the tab role no trait there; on the web as
  buttons in a named group, with `aria-current` on the dot in view, because tabs would promise tab
  panels and arrow keys. The dot in view is larger as well as darker (1.4.1).
- The dots stay separate controls, not one adjustable element as iOS's page control is: the
  audit compared both on devices. A dot leads straight to its car, and React Native hands
  VoiceOver's swipe to JavaScript only after VoiceOver has read the old value, so an adjustable
  element's new place would need an announcement of its own and could be heard twice.

## Loading

- A loading state that is pre-rendered, such as the car list's skeleton, is shaped like its
  content but has fixed sizes and clips rather than scrolls, so it never depends on the width.
- Assistive technology gets one named progress indicator for it (`role="progressbar"` and a
  label), with the shapes hidden.

## Status messages

- A message that appears without moving the focus reaches screen readers on every platform
  (4.1.3): on the web through a live region (`role="alert"` or `role="status"`), and on iOS and
  Android through `announce()`, because they ignore those roles.
- A message that is not an error, such as an empty result, is a `StatusMessage`. Render it in
  every state, empty until there is a message: a browser announces text that arrives in a status
  region already on the page, not a region inserted with its text.
- When the screen shows the result itself, as the filtered cards do, the message is for a screen
  reader only: the `StatusMessage` goes inside `VisuallyHidden`.
- A live region announces content that is inserted or changed. To announce the same message again,
  such as a retry that failed, give the region a new `key`, never the control that has the focus.
- A failed load is a `LoadError`. The screen gives it the message and the hint; it keeps the error
  on screen while a retry runs.

## Layout

- A control's target is at least `theme.sizes.touchTarget` (44 points), and a pagination dot's at
  least `theme.sizes.dotTarget` (24).
- A screen of text is a `TextScreen`: the main landmark, clear of the safe area, in a column of
  readable width.
- Nothing renders from the window width or the URL's search parameters before the data has
  loaded (the hydration rule in `AGENTS.md`).
- The car row's geometry, from the card width to the snap stops, comes from `carouselLayout`
  (`src/features/cars/carouselLayout.ts`), where tests cover every width. A component never
  computes a scroll offset of its own, and the width comes from `CarBrowser`, which measures it,
  never from the window.
- With `Link asChild`, the child takes one style object: Expo Router's `Slot` rejects an array and
  drops a style function. A link's feedback therefore goes on a view inside it, through Pressable's
  children function, as `TextLink` and `ChevronLink` do.

## Pointer and press feedback

- Every control shows the pointer over it, with a light background (`hoverFeedback` in
  `src/components/ui/feedback.ts`) or an underline. A filled control, such as the chosen chip,
  underlines its label instead.
- A pressed control shrinks a little (`pressFeedback`) instead of dimming, so its text and
  indicators keep their contrast; a test checks every text and indicator colour of the theme on the
  hover background too.
- iOS and Android have no pointer, so only the press shows there. A busy button gives no feedback,
  because it ignores presses.

## Keyboard and focus

- On the web, every focusable element shows the focus ring that `src/app/+html.tsx` gives
  `:focus-visible`: 2 points of `theme.colors.indicator.focusRing`, 2 points clear of the element
  (2.4.7). Browsers match `:focus-visible` for the keyboard's focus, not for a mouse press's. Never
  remove an outline.
- The Tab order is the visual order (2.4.3): the order of the elements, with no positive
  `tabIndex`. In the carousel, the cards' links come first, then the controls below the row.
- A scroll view clips the focus ring of what it holds, so it leaves room for the ring, as the car
  row does below its cards.
- The keyboard's focus never ends up cut at the window's edge (2.4.11): a card that it reaches comes
  fully into view (`useRevealFocusedCard`). A mouse press never moves content, which would move a
  link away from under the pointer before the click.

## Motion

- Motion follows `useReduceMotion` (`src/hooks`): with reduced motion, a scroll that a control
  starts jumps to its end instead of animating, and nothing fades or pulses.
- A new result fades in with `useFadeIn`, as the filtered cars do; pressing the chosen chip again
  is no new result. A loading state pulses gently with `usePulse`, as the skeleton does. Both stop
  when their component unmounts.
- Animations take `NATIVE_DRIVER` (`src/hooks/nativeDriver.ts`): the native driver on iOS and
  Android, and none on the web, where React Native Web warns about it.

## Platforms

- A platform difference lives in a `.web.tsx` (or `.native.tsx`) file next to the default one,
  with a comment that says why. A web file may render DOM elements when React Native's types lack
  what it needs, as `VisuallyHidden` does for `clip`.
- Every finished state of a screen renders `DocumentTitle`: success, not found and error. The
  route's `generateMetadata` gives the pre-rendered HTML the same title from the same function.
