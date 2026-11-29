# AGENTS.md

How work is done in this repository, for contributors and coding agents. Claude Code reads this
file through `CLAUDE.md`, and the Codex review checks pull requests against
[Review guidelines](#review-guidelines).

## Project

Recharge Cars is the [Volvo Cars front-end code test](https://github.com/volvo-cars/god-frontend-code-test)
built with Expo: one React Native codebase for iOS, Android and the web.

The brief, from the original test repository and its design files:

- Load the cars from `public/api/cars.json` (`id`, `modelName`, `bodyType`, `modelType`,
  `imageUrl`) and show them as in the design.
- Desktop shows four cards with previous and next buttons; mobile shows one card with the next
  one peeking in, plus pagination dots.
- Each card links to `/learn/{id}` and `/shop/{id}`.
- Bonus: a filter bar by `bodyType`.
- Accessibility, code structure and reusability are review criteria. The accessibility target is
  WCAG 2.2 level AA on the web, iOS and Android.

The work is planned as issues on the [project board](https://github.com/users/tommiwebean/projects/2)
in milestone v1.0.0.

## Expo has changed — do not trust your training data

Expo ships breaking changes with every SDK release, so APIs you remember may be renamed, moved or
removed. Before writing code that touches an Expo or React Native API:

1. Read the major version of the `expo` package in `package.json` (this app uses SDK 58).
2. Read the matching versioned docs: `https://docs.expo.dev/versions/v58.0.0/`.
3. For anything else, start from <https://docs.expo.dev/llms.txt>, an index of the Expo docs with
   corrections to common misconceptions, and follow its links to the page you need.

## Commands

| Command                       | Purpose                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------- |
| `npm ci`                      | Install the exact dependency versions from `package-lock.json`                         |
| `npm start`                   | Development server; press `w` (web), `i` (iOS) or `a` (Android)                        |
| `npx expo install <package>`  | Add a package at the version that matches the Expo SDK; `--dev` saves a dev dependency |
| `npm run typecheck`           | Generate the typed-route declarations, then run `tsc`                                  |
| `npm run lint`                | ESLint with the type-aware rules, over the whole repository; any warning fails         |
| `npm run format`              | Format with Prettier, writing in place (`npm run format:check` only reports)           |
| `npm run lint:unused`         | Unused files, exports and dependencies (knip): delete what it reports, never ignore it |
| `npm test`                    | Jest: the iOS, Android and web projects (see `.claude/rules/tests.md`)                 |
| `npx jest <path> -t "<name>"` | Run one test, for example to see it fail before writing the code                       |
| `npm run test:coverage`       | The tests with coverage; fails below the thresholds in `jest.config.js`                |
| `npx expo export -p web`      | Static web build into `dist/`                                                          |
| `npm run test:e2e`            | Browser checks (Playwright, axe) against `dist/`; run the export first                 |
| `npx expo-doctor`             | Check the configuration and that the packages match the SDK                            |
| `maestro test .maestro`       | Native end-to-end flows against a release build (`.maestro/README.md`)                 |

`npm run test:e2e` needs Chromium, installed once with `npx playwright install chromium`.

Each issue that adds a tool adds its command here and to `/check-quality`.

## Workflow

Every change takes the same path:

1. **Issue.** Work starts from an issue on the board with acceptance criteria, a test list and
   error cases. Work found on the way that is out of scope becomes a new issue, never a `TODO`.
2. **Branch.** `/start-issue <number>` checks that the issue's blockers are closed, branches from
   an up-to-date `main` as `<type>/<issue>-<slug>` (for example `feat/23-car-card`) and moves the
   issue to In progress.
3. **Test first.** See [Test-driven development](#test-driven-development).
4. **Checks.** `/check-quality` runs the CI checks locally.
5. **Pull request.** `/open-pr` rebases on `origin/main`, pushes and opens the pull request from
   the template. Its description starts with `Closes #<issue>`, so the merge closes the issue.
6. **Review.** CI must pass, and Codex reviews every push. Every review thread gets a reply
   ("Fixed: …" with its regression test, or the reasoning) and is resolved: the ruleset blocks the
   merge while a thread is open.
7. **Approval and merge.** The owner approves the pull request at its head commit. The merge is a
   rebase merge pinned to that commit (`/merge-pr`); a new commit after the approval needs a new
   approval.

Rules:

- `main` is protected: pull requests only, rebase merges only, linear history, no force pushes.
  One ticket pull request is open at a time.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org), stay small and pass
  the checks on their own. A test lands in the same commit as the code it drives.
- Review fixes are folded in with `git commit --fixup=<sha>` and `git rebase --autosquash origin/main`,
  and pushed with `--force-with-lease`. Git 2.44 and later fold the fixups without an interactive
  rebase; on older Git, run `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main`.
- Never write `@codex` in a pull request description, a commit message or a review reply: it starts
  a general Codex task instead of a review. Ask for another review with a separate
  `@codex review` comment.
- Everything in this repository is written in English.

### Continuous integration

- **`verify`** (`.github/workflows/ci.yml`, required) runs on every pull request and push to
  `main`: `npm ci`, typecheck, lint, the format check, knip, the unit tests with coverage, the SDK
  version check (`EXPO_OFFLINE=1 npx expo install --check`) and the static web export, which it
  uploads for later jobs.
- **`e2e`** (same workflow, required) runs after `verify`: the browser checks against that export,
  in desktop Chrome and on a phone viewport. It uploads the Playwright report when it fails.
- **`health`** (`.github/workflows/health.yml`, not required) runs the runtime dependency audit
  (`npm audit --omit=dev --audit-level=high`) and `npx expo-doctor` on pull requests and every
  week. Both depend on online services, so they inform rather than block.
- A workflow with a required job never gets `paths` filters: a required check that does not run
  blocks the merge.
- Actions are pinned to a full commit SHA with the version in a comment. Dependabot updates them
  weekly and opens pull requests for npm security fixes; those pull requests go through the same
  review and approval, between tickets.
- CodeQL's default setup scans the JavaScript, TypeScript and workflow code on every pull request.
- The Maestro flows in `.maestro/` are not in CI: a release build and an emulator take tens of
  minutes per run. They run locally before a release and after a change to navigation, links or
  native behaviour; `.maestro/README.md` explains how.

## Test-driven development

- Behaviour is driven by a test: write the test, run only that test and see it fail for the
  expected reason, write the least code that makes it pass, run the whole suite, then refactor.
- A user-facing path starts from a failing browser test; the units behind it start from unit and
  component tests.
- A bug fix starts with a regression test that reproduces the bug.
- Tests find elements by role and accessible name, the way assistive technology does.
- Error cases are part of every test list.
- Test files sit in `__tests__/` next to the code. `Foo.test.tsx` runs against React Native
  (React Native Testing Library); `Foo.test.android.tsx` runs against React Native on Android, for
  what Android presents differently from iOS; `Foo.test.web.tsx` runs against the web DOM (React
  Testing Library in jsdom). `.claude/rules/tests.md` has the details.
- Configuration, scaffolding and styling have no behaviour to drive with a test. They are verified
  with the checks and on the platforms, and the pull request says so.
- The pull request's test plan maps each acceptance criterion to its test and shows the failing
  run.

## Conventions

- TypeScript is strict with `noUncheckedIndexedAccess`. No `any`, `@ts-ignore`,
  `@ts-expect-error` or non-null assertions to silence it.
- Imports across folders use the `@/` alias.
- Route files in `src/app/` only render screens; components, hooks and utilities live elsewhere in
  `src/`. `.claude/rules/routes.md` has the rules for routes and their pre-rendered pages.
- Layout follows the available width, not the platform. Platform differences live in
  `.web.ts(x)` or `.native.ts(x)` files or in `Platform.select`, with a comment explaining why.
- **Hydration rule.** The web build is pre-rendered without a window, so nothing that depends on
  the window width or the URL's search parameters renders before the data has loaded. Loading,
  error and not-found states never depend on the width.
- Every constant has one definition, next to its owner; colours, spacing, type, breakpoints, sizes
  and motion come from the theme (`src/theme`).
- Expo and native packages are added with `npx expo install`, and the app keeps running in
  Expo Go: no package whose native code Expo Go does not include.
- `ios/` and `android/` are generated (Continuous Native Generation) and never committed; native
  configuration belongs in `app.json` and config plugins.

## Error handling

- An expected failure is a value the UI can explain. A failed load becomes a classified error
  (network, timeout, HTTP, invalid data) with a message and a way to try again. Users never see a
  raw error message.
- `try`/`catch` is used only to turn an error into a domain error, to recover with a fallback or to
  clean up. Never catch and ignore, and never catch only to log and rethrow.
- Unexpected render errors are caught by the root error boundary.
- Every promise is awaited, returned or explicitly handled, and event handlers handle their own
  failures.
- Errors are logged in one place, `src/lib/logError.ts`, never with scattered `console` calls.
- Data from the network is validated before anything uses it.

## Accessibility

The target is WCAG 2.2 level AA on the web, iOS and Android.

- Every interactive element exposes a role, an accessible name and its state (4.1.2). Repeated
  visible texts such as LEARN and SHOP name their car, and the accessible name contains the
  visible text (2.4.4, 2.5.3).
- Text has a contrast of at least 4.5:1; icons, focus indicators and state indicators at least
  3:1 (1.4.3, 1.4.11). A test checks every text and indicator colour of the theme against its
  background, so colours come only from `src/theme`. Information never relies on colour alone
  (1.4.1).
- On the web, everything works with the keyboard in visual order, with a visible focus indicator
  that is never hidden (2.1.1, 2.4.3, 2.4.7, 2.4.11).
- Swiping always has a single-tap alternative (2.5.7). Touch targets are 44 × 44 pt, and never
  smaller than 24 × 24 (2.5.8).
- Text scales with the system font size without clipping (1.4.4), pages reflow at 320 CSS px
  (1.4.10), and the text spacing of 1.4.12 cuts no text. `e2e/reflow.spec.ts` checks both.
- Status messages are announced without moving focus (4.1.3).
- Motion follows the system's reduced-motion setting.
- A deliberate departure from the design for accessibility has a comment naming the WCAG criterion.
- `.claude/rules/ui-components.md` has the rules for building components: roles, names, targets
  and platform files.

## Design principles

- **Feature folders.** Code for a feature lives in `src/features/<feature>/`; shared folders hold
  only code that more than one feature or the whole app uses. Domain-free UI primitives live in
  `src/components/ui/` from the start.
- **One reason to change per module.** `api/` fetches and validates, hooks own state, components
  render and screens compose them.
- **Server state in TanStack Query, UI state in React.** No client-state library.
- **KISS and YAGNI before DRY.** No code, props, configuration or dependencies for needs the brief
  does not have. Repeated code is extracted on its third occurrence.

## Comments and docs

- A comment explains why: a constraint, a platform workaround with a link, or a trade-off. It never
  restates what the code does.
- No commented-out code and no `TODO` or `FIXME`; open work is an issue.
- A change to commands, structure or workflow updates this file and the README in the same pull
  request.

## Review guidelines

Codex reviews every pull request against these rules. Flag:

- New or changed behaviour without a test that drives it, or a bug fix without a regression test.
- An interactive element without a role, an accessible name or its state; a contrast, focus,
  keyboard or target size problem; text that does not scale; a departure from the design without
  a comment naming the WCAG criterion.
- A swallowed error (an empty `catch`, or a `catch` that only logs), an unhandled promise, a raw
  error message shown to users, or `console` outside `src/lib/logError.ts`.
- Network data used without validation, and secrets or tokens in code, configuration or commits
  (`EXPO_PUBLIC_*` values are inlined into the app and are public).
- Platform-specific code outside `.web` or `.native` files and `Platform.select`, and anything
  that depends on the window width or search parameters rendering before the data has loaded.
- A package added without `npx expo install`, or one whose native code Expo Go does not include.
- Duplicated knowledge: hard-coded colours or spacing instead of theme tokens, hand-built
  `/learn/` or `/shop/` paths, the same constant defined twice.
- Misleading or outdated comments, commented-out code, `TODO` or `FIXME`.
- Unused code, speculative abstractions, and dependencies the brief does not need.

## Findings and gotchas

Add an entry when a non-obvious Expo, React Native or tooling behaviour costs real diagnosis time
in this project: a one-line headline, what happened, and the fix.

- **The iOS Simulator asks before Expo Go opens a link.** `xcrun simctl openurl <device> exp://…`
  shows "Open in Expo Go?", and nothing loads until it is confirmed. _Fix:_ confirm it in the
  Simulator, or with a Maestro `tapOn` when the simulator runs without a window.
- **Expo Go on Android reopened an earlier project at the same address.** Opening
  `exp://127.0.0.1:8081` showed a project that had been served from that address before, and Metro
  never received a bundle request. _Fix:_ open `exp://10.0.2.2:8081`, the emulator's address for
  the host, or force-stop Expo Go (`adb shell am force-stop host.exp.exponent`) first. After a
  force-stop, the first link only started Expo Go and went back to the home screen; send it again.
- **TypeScript 6 no longer includes `@types/*` packages on its own.** The tests ran, but
  `npm run typecheck` could not find `describe`, `it` or `expect`. _Fix:_ `"types": ["jest"]` in
  `tsconfig.json`; add any other package that provides global types there too.
- **TanStack Query puts a query that never loaded back to pending when it fetches again.** After a
  failed first load, `refetch` cleared the error and the query reported loading, which would
  replace the error, and the focus on its retry button, with a loading state. _Fix:_ `useCars`
  keeps showing the last error, with `retrying: true`, until the retry ends.
- **A failed query refetched on window focus despite `staleTime: Infinity`.** TanStack Query counts
  a query without data as stale whatever its stale time. _Fix:_ `staleTime: 'static'`, which turns
  off every automatic refetch; `networkMode: 'always'` already turns off the refetch on reconnect.
- **react-native-svg's web build imports a package that React Native 0.87 dropped.** The web Jest
  project failed with "Cannot find module '@react-native/assets-registry/registry'", although the
  web export worked: Expo's Metro resolves that import to React Native Web's registry. _Fix:_ the
  same mapping in the web project's `moduleNameMapper` in `jest.config.js`, until Expo SDK 59.
- **`renderRouter` leaves out the head provider that the app's entry adds.** `expo-router/head`
  failed in a web test with "Cannot read properties of undefined (reading 'add')". _Fix:_
  `renderRouter(routes, { wrapper: Head.Provider })`.
- **React Native Web cannot render a focusable button with `aria-disabled`.** A busy button lost
  its `aria-disabled` in the web test: React Native Web's Pressable replaces it with its own
  `disabled`, and a disabled button gets the native `disabled` attribute and `tabindex="-1"`,
  which drops the focus. _Fix:_ `Button.web.tsx` is a plain `<button>` with `aria-disabled`.
- **React Native Testing Library cannot render React Native Web's text.** A screen rendered with
  `renderRouter` in the web project failed with "Text strings must be rendered within a <Text>
  component", because React Native Web puts text into elements such as `<h1>`. _Fix:_ on the web,
  `renderRouter` only renders components without text, such as `DocumentTitle`; screens are
  checked in the browser tests.
- **Playwright reads an array given to `test.use` as a fixture tuple.** An array of expected
  console errors became its first pattern, and the fixture failed with "… .some is not a
  function". _Fix:_ the `expectedConsoleError` option takes one pattern with alternatives.
- **`generateMetadata` titles only the pre-rendered page.** After "Back to all cars", the browser
  showed the list with the car page's title still in the tab. _Fix:_ every screen renders
  `DocumentTitle`, the home page included.
- **The web export leaves out the not-found route's metadata.** `+not-found.html` had no `<title>`,
  with `generateMetadata` and with `Head` alike. _Fix:_ the not-found page sets its title with
  `DocumentTitle` in the browser, and its text says what happened without JavaScript.
- **`npx expo serve` answers an unknown address with a bare 404.** It serves files only, never
  `+not-found.html` or a dynamic route's template page. _Fix:_ browser tests load `/+not-found`
  itself; `.claude/rules/routes.md` says what a real host has to do.
- **In zsh, a loop variable named `path` replaces `PATH`.** A `for path in …` loop left the shell
  without `curl`, `head` or `pkill`, and a server kept running. _Fix:_ give the variable another
  name, such as `route`.
- **A custom `+html.tsx` in Expo SDK 58 has to place the document's nodes.** With only
  `{children}`, every exported page lost its `<title>`, its styles and its scripts, and never
  started. _Fix:_ render `useServerDocumentContext()`'s `headNodes` in `<head>` and `bodyNodes`
  after the page, as `src/app/+html.tsx` does.
- **Playwright's `javaScriptEnabled: false` does not show `<noscript>` content in Chromium.** The
  message was in the HTML but not on the page. _Fix:_ the browser test checks the served HTML.
- **`renderRouter({ appDir, overrides })` reads `+html.tsx` as a route.** It failed with "Route
  nodes cannot start with the '+' character". _Fix:_ an in-memory context with the layout module,
  such as `renderRouter({ _layout: rootLayout, index: Screen })`.
- **React Native Web replaces a scroll view's DOM `scrollTo`.** A browser check that called
  `element.scrollTo({ left: 200 })` on the car row left it at 0: React Native Web gives the element
  React Native's `scrollTo({ x, y, animated })`, which found no `x`. _Fix:_ browser checks scroll
  the row by setting `scrollLeft`, which snaps as a scroll by the user does.
- **React renders a component once more for an update to the state it already has.** The
  carousel rendered again for a scroll within the stop that it had just reached: right after an
  update, React cannot skip the next `setState` with the same value before it renders. _Fix:_
  `useActiveStop` sets the state only when the stop changes, with the last stop in a ref.
- **React Native 0.88's `ScrollView` is a function component.** A ref typed
  `useRef<ScrollView>(null)` failed the typecheck: "Property 'scrollTo' does not exist". _Fix:_
  type the ref with `ScrollViewInstance` from `react-native`.
- **jsdom focuses a disabled button that has a `tabindex`.** A web test of the focus passed
  against a bug that lost the focus in the browser: React Native Web gives a disabled button
  `tabindex="-1"`, and jsdom then lets `focus()` land on it, which a browser never does. _Fix:_
  web tests of the focus make `focus()` skip disabled elements, as `CarCarousel.test.web.tsx`
  does, and a browser test checks the same path.
- **React Native gives the tab role no trait on iOS.** VoiceOver would have read the pagination
  dots as plain text, with nothing to say that a dot can be pressed: React Native 0.88 turns
  `role="tab"` into no iOS trait but `selected`, and `role="tablist"` into none. _Fix:_ on iOS the
  dots are buttons with the selected state, as in React Navigation's tab bar; Android keeps its
  tabs, which an `android` Jest project checks.
- **Expo Router's `Link` with `asChild` drops its child's style function.** A link's hover and
  press styles never showed: the `Slot` that `asChild` uses merges styles as objects, so a function
  is lost, and an array throws. _Fix:_ the feedback goes on a view inside the Pressable, through its
  children function, as in `TextLink`.
- **React Native Testing Library's `pressIn` leaves a Pressable unpressed.** A native test fired
  `pressIn` and saw no pressed style: Pressable's state follows responder events. _Fix:_ web tests
  check the press feedback, where an Enter `keyDown` presses a React Native Web Pressable.
- **Expo's types give Pressable a `hovered` state on every platform.** `expo/types` declares
  `hovered: boolean`, but iOS and Android leave it out of the state. _Fix:_ `isHovered` compares it
  with `true`.
- **Maestro cannot make the back swipe on iOS.** A flow's swipe from the screen's left edge, slow
  or fast, left the car page open, although react-native-screens keeps the gesture without a
  header. _Fix:_ on iOS the flows go back with the app's link, and the navigation tests check the
  stack; Android's back button is Maestro's `back`.
- **An Android release build compiles the native code for four architectures.**
  `npx expo run:android --variant release` built each architecture in `android/gradle.properties`
  and ran out of disk space. _Fix:_ build only the emulator's architecture with Gradle
  (`-PreactNativeArchitectures=arm64-v8a`), as `.maestro/README.md` shows.
- **`npx expo run:ios` does not end after it opens the app.** It goes on to show the app's logs,
  so a script that waits for it to end waits for ever. _Fix:_ wait for "Build Succeeded" and the
  app, then stop the command.
- **Expo Router writes a cleared search parameter as "undefined" in its native route info.**
  `router.setParams({ bodyType: undefined })` removes the filter from the web's address and from
  `useLocalSearchParams`, but on iOS and Android `getPathnameWithParams()` gave
  `/?bodyType=undefined`. React Navigation cannot remove a parameter, because `setParams` merges.
  _Fix:_ the app reads parameters only through `useLocalSearchParams`, and tests check
  `getSearchParams()`.
- **Expo Go on iOS drops a link's path when the link starts it.** On a cold start,
  `xcrun simctl openurl` with `exp://127.0.0.1:8081/--/?bodyType=sedan`, or with a car page's path,
  showed the unfiltered list; with Expo Go running, the same links worked, and Android handled both.
  _Fix:_ open such links while Expo Go runs, and check cold starts in a development or release
  build, with the app's own scheme.
- **React Native flattened the views that only carried a role or a name.** On Android, the filter's
  chips had no radio group around them and the pagination dots no tab list, although the tests
  found both: React Native's renderer flattens a view unless one of its props needs a native view,
  and `role` and `aria-label` are not among those props. React Native Testing Library renders every
  view. _Fix:_ `collapsable={false}` on such a container, and a check of the device's accessibility
  tree (`adb shell uiautomator dump`, `maestro hierarchy`).
- **TalkBack read the carousel in rows across the cards.** Swiping on from the first card's body
  type reached the second card's body type, and only then the first card's name. Each card's view
  held only a width, so React Native's renderer flattened it, and every card's texts and links
  shared one parent. Android orders a view's children by position for accessibility: top to bottom,
  then left to right. iOS keeps the children of each native view together
  (`shouldGroupAccessibilityChildren`), so a flattened card loses its group there too. _Fix:_
  `collapsable={false}` on each card's view, which a test checks.
- **A vertical scroll view of React Native Web hides what is wider than itself.** It sets
  `overflow-x: hidden`, so content wider than a narrow window, inside the page's `role="main"`
  scroll view, was cut off without making the page scroll sideways. _Fix:_ the reflow check also
  looks for cut text, and above a scroll view it checks the scroll view's own view, which must not
  be cut either.
- **jsdom matches `:focus-visible` for every focus.** A web test could not tell the keyboard's
  focus from a mouse press's: jsdom has no notion of how the focus came, and matched
  `:focus-visible` after a mouse press too. _Fix:_ the browser checks test the difference, and a
  web test of a mouse press makes `:focus-visible` match nothing.
- **A mocked answer outlived its test.** After a test of reduced motion, the carousel tests that
  followed it moved the row without animation: `jest.spyOn` returned the mock that React Native's
  Jest setup gives `AccessibilityInfo`, so `mockResolvedValue(true)` changed that mock for the rest
  of the file, and `jest.restoreAllMocks` cannot undo it. _Fix:_ change only the next answer, with
  `mockResolvedValueOnce`.
