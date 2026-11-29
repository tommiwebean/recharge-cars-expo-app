---
paths:
  - '**/__tests__/**'
  - '**/*.test.ts'
  - '**/*.test.tsx'
  - '**/*.test.android.ts'
  - '**/*.test.android.tsx'
  - '**/*.test.web.ts'
  - '**/*.test.web.tsx'
  - 'jest.config.js'
  - 'e2e/**'
  - 'playwright.config.ts'
---

# Tests

## Test first

1. Write the test for the next small piece of behaviour.
2. Run only that test and see it fail for the expected reason: `npx jest <path> -t "<name>"`.
3. Write the least code that makes it pass, run `npm test`, then refactor while it stays green.

A bug fix starts with a test that reproduces the bug. Error cases belong to every test list.

## Three projects

- `Foo.test.tsx` runs in the **ios** project with React Native Testing Library: roles, names and
  states as iOS exposes them, and Android too wherever it presents a control the same way.
- `Foo.test.android.tsx` runs in the **android** project, which runs nothing else: it checks a
  control that Android presents differently from iOS, such as the pagination dots, which are tabs
  there. `Platform.select` picks iOS in the ios project and Android in this one.
- `Foo.test.web.tsx` runs in the **web** project with React Testing Library: React Native Web
  renders real DOM elements into jsdom, so the test checks what a browser gets (`<h1>`, `<a href>`,
  `aria-pressed`, `alt=""`).
- The platform suffix comes after `test`: `Foo.web.test.tsx` and `Foo.android.test.tsx` would run
  in the ios project, never on their own platform.
- Web tests render components with React Testing Library; Expo Router's `Link` renders on its own.
  A component that needs a route tree, such as one with `Head`, renders through `renderRouter`
  from `expo-router/testing-library`, with the provider that the app's entry adds:
  `renderRouter(routes, { wrapper: Head.Provider })`. That renders with React Native Testing
  Library, whose renderer rejects React Native Web's text elements, so on the web it suits only
  components without text, such as `DocumentTitle`. Screens are checked in the browser tests.
- On the web, a component in the safe area (`TextScreen`) needs the `SafeAreaProvider` that Expo
  Router gives the app; web tests add one with Expo Router's zero metrics.

## Conventions

- Find elements by role and accessible name (`getByRole('button', { name: 'Try again' })`), the
  way assistive technology does. Use a `testID` only for a structure without a role.
- React Native Testing Library 14 is asynchronous: `await render(…)`, `await fireEvent…`, and
  `await renderRouter(…)` (which also switches to fake timers).
- Replace the boundary, not the internals: mock `fetch` or a module's public function, never a
  component's private state.
- An event from a native component carries its data the way the platform sends it: expo-image's
  `onError` reads `{ nativeEvent: { error } }`, so a test fires
  `fireEvent(image, 'error', { nativeEvent: { error: '…' } })`.
- App-level tests live in `src/__tests__/`, because every file in `src/app/` is a route.
- A test of what the address holds checks the parameters that the screen reads,
  `getSearchParams()` from `renderRouter`. On iOS and Android, Expo Router's route info writes a
  cleared parameter as "undefined", so `getPathnameWithParams()` shows `?bodyType=undefined`; the
  browser checks test the web's address.
- A test that needs the app's layout around a screen of its own renders
  `renderRouter({ _layout: rootLayout, index: Screen })` with the imported layout module; a folder
  context would read `+html.tsx` as a route.
- A test of the window's width sets it with `Dimensions.set({ window: { ...window, width } })` and
  restores it afterwards.
- A test of a component that measures itself fires the layout event:
  `fireEvent(view, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width, height } } })`.
- A test that an update does not render a component again wraps it in React's `Profiler` and
  counts the `onRender` calls. To count a child component's renders, the test mocks its module with
  `jest.fn(actual.Component)`, as `CarCarousel.test.tsx` does.
- React Native Testing Library renders every view, but React Native's renderer flattens a view
  that no prop keeps, with its role and name. A test of a group's role, or of a row's items, also
  checks `collapsable={false}`, and the pull request checks the device's accessibility tree.
- Queries leave out elements hidden from assistive technology. A test that checks a hidden
  element, such as an icon, passes `{ includeHiddenElements: true }`.
- Jest's `ScrollView` mock puts its methods on the prototype, so a test of where a control scrolls
  the row spies on `ScrollView.prototype.scrollTo`.
- A test of an animation replaces `Animated.timing` or `Animated.loop` with an animation whose
  `start` and `stop` it can watch, as `useFadeIn.test.ts` does.
- React Native Testing Library's `pressIn` leaves a Pressable unpressed, so a test of the press
  feedback runs on the web: an Enter `keyDown` presses a React Native Web Pressable, and
  `mouseEnter` gives it the pointer. jsdom computes the shorthand `textDecoration`, not
  `textDecorationLine`.
- A test of reduced motion mocks `AccessibilityInfo.isReduceMotionEnabled` on iOS and Android, and
  stubs `window.matchMedia` on the web, which jsdom lacks. React Native's Jest setup mocks
  `AccessibilityInfo` already, so `jest.spyOn` returns that mock, and `jest.restoreAllMocks` cannot
  undo a change to it: a test changes only the next answer, with `mockResolvedValueOnce`.
- A web test of where the focus goes makes `focus()` skip disabled elements, as browsers do: jsdom
  focuses a disabled button that has a `tabindex`, and React Native Web gives it one.
- jsdom matches `:focus-visible` for every focus, the keyboard's and a mouse press's alike. A web
  test of a mouse press makes it match nothing, as `CarCarousel.test.web.tsx` does; the browser
  checks test the real difference.
- Coverage is a safety net, not a goal: the thresholds are in `jest.config.js`, and a test that
  only raises coverage without checking behaviour is not worth adding.

## Browser checks

- `e2e/*.spec.ts` run with Playwright against the static export (`npx expo export -p web`, then
  `npm run test:e2e`), in desktop Chrome and on a Pixel 7 viewport. A user-facing path starts with
  a failing browser check.
- Import `test` and `expect` from `e2e/fixtures.ts`, not from `@playwright/test`: its page fails
  the test on an uncaught error or a `console.error`, which includes React's hydration mismatches.
- `expectNoAxeViolations(page)` checks the WCAG 2.0, 2.1 and 2.2 A and AA rules; call it in every
  state a page can be in (loading, error, filtered, and so on).
- Reduced motion is on by default, so checks never see content mid-transition. A test of motion
  opts back in with `test.use({ reducedMotion: 'no-preference' })`.
- Simulate network states with `page.route` (a request that never answers, an HTTP error, an
  aborted request, invalid JSON) instead of changing the app.
- A check scrolls a React Native scroll view by setting the element's `scrollLeft`: React Native
  Web replaces its `scrollTo` with React Native's.
- A pointer check hovers and presses each kind of control and reads its computed style, as
  `e2e/pointer.spec.ts` does; a check of motion records the opacities that an element goes through
  with a `MutationObserver`, instead of timing samples.
- Every page, and every state that shows other text, is in `e2e/reflow.spec.ts`: at 320 × 256 CSS
  pixels it neither scrolls sideways nor cuts text (WCAG 1.4.10), and with the text spacing of WCAG
  1.4.12 it cuts no text.
- A keyboard check presses Tab through the page and checks every stop, as `e2e/keyboard.spec.ts`
  does: the focused element's name, its focus ring, and that neither the ring nor the card that
  holds the focus lies outside the window or an element that clips it.
- A test that causes console errors on purpose, as a failed load logs one, names them with
  `test.use({ expectedConsoleError: /…/ })`: one pattern, with alternatives for several errors.
  Any other console error still fails the test.
