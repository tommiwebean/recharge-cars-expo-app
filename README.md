# Recharge Cars

[![CI](https://github.com/tommiwebean/recharge-cars-expo-app/actions/workflows/ci.yml/badge.svg)](https://github.com/tommiwebean/recharge-cars-expo-app/actions/workflows/ci.yml)

The [Volvo Cars front-end code test](https://github.com/volvo-cars/god-frontend-code-test), built
with Expo: a carousel of Volvo Recharge cars from one React Native codebase for iOS, Android and
the web. It is written in TypeScript, test-first, with WCAG 2.2 level AA as the accessibility
target.

![The car list in a desktop browser: a filter by body type above four car cards, each with its body type, name, picture and LEARN and SHOP links, and the previous and next buttons below the row](docs/images/web-desktop.png)

![The car list on the web at 390 pixels, on iOS and on Android: one card with the next one peeking in, and pagination dots below it](docs/images/phones.png)

## What it does

- Shows the cars from `public/api/cars.json` in a row that comes to rest at a card. From 1024
  pixels up, four cards fit and the previous and next buttons move the row; on smaller screens,
  one card shows with the next one peeking in, and pagination dots move the row.
- Filters the cars by body type. The filter is kept in the address, as `/?bodyType=sedan`, so a
  filtered list can be shared, and a screen reader hears how many cars the list shows.
- Links each card to its learn and shop pages, `/learn/{id}` and `/shop/{id}`: placeholder pages
  that name their car, with a way back to the list.
- Shows a skeleton while the cars load. When they fail to load, it says what went wrong and what
  to do next, with a Try again button. An address that does not exist has a page of its own.
- Fades in a new result of the filter and pulses the skeleton, unless the system asks for reduced
  motion.

<p align="center">
  <img src="docs/images/carousel.gif" width="320" alt="In a phone-sized window, the pagination dots move the row to the second car and the third; the Sedan chip then shows the two sedans, and All brings back every car">
</p>

## Running it

You need [Node.js](https://nodejs.org) 22.13 or later (`.nvmrc` says 22). Then:

```bash
npm ci
npm start
```

In the Expo CLI that opens, press `w` to open the app in your browser, `i` for the iOS Simulator
(macOS with Xcode) or `a` for the Android Emulator (Android Studio). You can also scan the QR code
with [Expo Go](https://expo.dev/go) for SDK 58 on your own phone, on the same network as your
computer.

To build and serve the static web version:

```bash
npx expo export -p web   # writes dist/
npx expo serve           # serves dist/ and prints the local address
```

### Configuration

By default, the web app fetches `/api/cars.json`, served from `public/`, and the iOS and Android
apps read the same file bundled with the app, because a native app has no web origin to fetch
from. To load the cars from another URL on every platform, copy `.env.example` to `.env` and set
`EXPO_PUBLIC_CARS_API_URL` to an absolute http(s) URL. `EXPO_PUBLIC_*` values are built into the
app and are public, so they never hold a secret.

### Troubleshooting

- **Expo Go says that the project needs another SDK.** The app uses Expo SDK 58, so it needs Expo
  Go for SDK 58. With another version on your phone, use the iOS Simulator, the Android Emulator or
  the browser.
- **Your phone cannot reach the development server.** Keep the phone and the computer on the same
  network, or start the server with `npx expo start --tunnel`.
- **Port 8081 is in use.** The Expo CLI offers another port, or start the server with
  `npx expo start --port 8082`.
- **A change to `.env` has no effect.** `EXPO_PUBLIC_*` values are built into the app: restart the
  server with `npx expo start --clear`, which also clears the cache that holds the old value.
- **Metro warns about a Watchman recrawl.** Run the two `watchman` commands that the warning
  prints, then start the server again.
- **`npm run test:e2e` cannot find a browser.** Install Chromium once with
  `npx playwright install chromium`.

## Scripts

| Command                 | What it does                                                         |
| ----------------------- | -------------------------------------------------------------------- |
| `npm start`             | Development server; `w`, `i` and `a` open the web, iOS and Android   |
| `npm run typecheck`     | Generates the typed-route declarations, then runs `tsc` (strict)     |
| `npm run lint`          | ESLint, including type-aware rules for promises and errors           |
| `npm run format`        | Prettier, writing in place (`npm run format:check` only reports)     |
| `npm run lint:unused`   | Unused files, exports and dependencies (knip)                        |
| `npm test`              | Unit and component tests (Jest) for iOS, Android and the web         |
| `npm run test:coverage` | The tests with coverage; fails below the thresholds                  |
| `npm run test:e2e`      | Browser checks with Playwright and axe against the static web export |

Any lint warning fails `npm run lint`.

The native end-to-end flows run with [Maestro](https://maestro.dev) against release builds on an
iOS Simulator and an Android Emulator; [`.maestro/README.md`](.maestro/README.md) explains how.

## Project structure

```text
src/
├── app/               The routes: the car list, /learn/[id], /shop/[id], the not-found page,
│                      and the HTML shell of the web export
├── features/cars/     The cars: their types and names, the carousel's layout and the filter
│   ├── api/           Fetching and validating the car data, the load errors and the retries
│   ├── components/    The card, the carousel and its controls, the filter and the skeleton
│   ├── hooks/         The cars query, the carousel's stop in view, and the card that the
│   │                  keyboard reaches
│   └── screens/       The car list and a car's page
├── components/        The way back to the list, the document title, and the error and not-found
│   │                  screens
│   └── ui/            The building blocks: text, links, buttons, chips, dots, status messages
│                      and focus
├── hooks/             Motion, and the system's reduced-motion setting
├── config/            The environment and the query client
├── icons/             The design's chevrons as SVG components
├── lib/               Error logging
└── theme/             Colours with a tested contrast, spacing, type, sizes, motion and breakpoints
e2e/                   Browser checks (Playwright and axe)
.maestro/              Native end-to-end flows (Maestro)
public/api/cars.json   The car data
assets/                The car images and the app icon
```

## Decisions and trade-offs

- **One codebase for three platforms.** Expo Router gives every platform the same routes, and
  React Native Web renders the app in the browser. A platform file, such as `.web.tsx`, takes over
  only where a platform needs another way, as for live regions and focus.
- **The static car pages hold only their title and a loading indicator.** The web export
  pre-renders every route with its title, but the cars load in the browser, through the same query
  as on iOS and Android. Without JavaScript, a page says that it needs it.
- **The native apps carry the car data.** iOS and Android read the copy of `cars.json` that is
  bundled with the app, as the Configuration section above says.
- **"Back to all cars" starts the list unfiltered on every platform**, as its name says. The
  browser's back button, the back gesture and Android's back button return to the list as it was,
  filter included.
- **The carousel comes to rest at a card on every platform.** iOS and Android stop at the layout's
  offsets. React Native Web ignores those, so the web uses CSS scroll snapping, with a scroll
  padding that brings each card to its stop.
- **A failed load says what to do.** A network error or a server error is retried once. The
  message asks you to check the connection, or to try again later. Try again keeps the focus while
  it works, and the focus moves to the heading once the cars load.
- **No navigation bar,** as in the design. Each page has its own way back, and the system's back
  gesture and button work as usual.
- **Each platform presents the controls its own way**, as the Accessibility section below explains.
- **No hosted demo.** The app runs locally: in a browser, a simulator or Expo Go.

## Accessibility

The target is WCAG 2.2 level AA on iOS, Android and the web.

**Checked on every pull request:**

- axe checks the car list in each of its states (loading, loaded, filtered, empty and failed),
  the car pages and the not-found page against the WCAG 2.0, 2.1 and 2.2 A and AA rules, in a
  desktop and a phone viewport.
- The keyboard moves through every control in visual order, each with a visible focus ring that
  nothing hides, and keeps its focus when Previous or Next cars is disabled at the end of the row
  (`e2e/keyboard.spec.ts`, `e2e/carousel.spec.ts`).
- At 320 × 256 CSS pixels, no page scrolls sideways or cuts text (1.4.10), and with the text
  spacing of 1.4.12, no text is cut (`e2e/reflow.spec.ts`).
- Every text colour has a contrast of at least 4.5:1, and every indicator at least 3:1, against
  the background and under the pointer (`src/theme/__tests__/colors.test.ts`).
- The component tests check each control's role, name and state on iOS, Android and the web, and
  that nothing moves when the system asks for reduced motion.

**Checked by hand**, with VoiceOver on an iPhone (in Expo Go) and with TalkBack 16 on the Android
Emulator (Android 16):

- Every control can be reached, with its role, name and state.
- The filter's result and a failed load are announced without moving the focus.
- The list's heading, "Recharge cars", names the screen and is read first.
- Each card is read whole, from its body type to its SHOP link, before the next one. The audit
  found TalkBack reading the row across the cards, because React Native had merged the cards'
  views into one; each card now keeps its own view.

**Platform choices:**

- The filter's chips are radio buttons in a radio group on iOS and Android, and toggle buttons in
  a named group on the web, where a radio group would promise the arrow keys.
- Each pagination dot names its car and its place, as "XC60 Recharge plug-in hybrid, 2 of 8". The
  dots are buttons on iOS, where React Native gives the tab role no trait, tabs in a tab list on
  Android, and buttons in a named group on the web, with the dot in view as the current one.
- One adjustable element, as iOS's page control, was tried in place of the dots and not kept. A
  dot leads straight to its car. React Native hands VoiceOver's swipe to the app only after
  VoiceOver has read the old value, so the new place would need an announcement of its own and
  could be heard twice.
- LEARN and SHOP name their car, as "Learn about XC40 Recharge pure electric", so each link makes
  sense on its own.

## Testing

- **Unit and component tests** (Jest) run in three projects: iOS, Android, and the web, where
  React Native Web renders into a DOM. Coverage must stay at 85 %, and at 90 % for
  `src/features/`; at v1.0.0, the tests cover every statement, branch, function and line.
- **Browser checks** (Playwright and axe) run against the static export, in a desktop and a phone
  viewport. They cover the user's paths, the keyboard, the pointer, motion, reflow and text
  spacing, failed loads and the pages without JavaScript. Any console error fails a check, a
  hydration mismatch included.
- **Native end-to-end flows** (Maestro) run against release builds on an iOS Simulator and an
  Android Emulator: browsing, the filter and its link, the car pages and the way back, and an
  unknown address.
- **CI** runs on every pull request. `verify` (types, lint, formatting, unused code, the tests
  with coverage, the SDK's packages and the web export) and `e2e` (the browser checks) must pass.
  `health` (a dependency audit and expo-doctor) and CodeQL run too.

## How it was built

The work was planned before the code, as 7 epics and 29 issues on the public
[project board](https://github.com/users/tommiwebean/projects/2), in milestone
[v1.0.0](https://github.com/tommiwebean/recharge-cars-expo-app/milestone/1). Each issue has
acceptance criteria and a list of the tests to write first. Each issue was then built on its own
branch:

- **Test-first.** A test failed for the expected reason before the code that makes it pass. A
  test that passed at once had to catch a fault put into the code on purpose (a mutation).
- **One pull request for each issue.** It records the test plan, the failing runs and the
  mutations, with screenshots of each change to the interface.
- **Reviewed before the merge.** CI checked every push, Codex reviewed it, and every review thread
  was answered. The owner then approved the merge of that exact commit.

The code was written with Claude Code, following [AGENTS.md](AGENTS.md), the rules in
`.claude/rules/` and the skills in `.claude/skills/`. [CONTRIBUTING.md](CONTRIBUTING.md) explains
how to report issues.

## Source and disclaimer

The brief and the design come from the
[original test repository](https://github.com/volvo-cars/god-frontend-code-test). The car data
(`public/api/cars.json`) and the car images (`assets/images/cars/`) are copied unchanged from it, at
commit
[`f58075f`](https://github.com/volvo-cars/god-frontend-code-test/tree/f58075feb67e2130864ca3f21543d8a034431069).
This project is not affiliated with, endorsed by or sponsored by Volvo Cars. Volvo and the car
model names are trademarks of their owners.

## Licence

No licence is granted. The code is published to be read as a portfolio piece, and all rights are
reserved. The brief, the design and the car data and images belong to Volvo Cars and are not
covered by this repository.
