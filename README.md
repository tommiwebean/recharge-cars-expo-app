# Recharge Cars

[![CI](https://github.com/tommiwebean/recharge-cars-expo-app/actions/workflows/ci.yml/badge.svg)](https://github.com/tommiwebean/recharge-cars-expo-app/actions/workflows/ci.yml)

> **Status: in development.** Progress is tracked on the
> [project board](https://github.com/users/tommiwebean/projects/2) in milestone
> [v1.0.0](https://github.com/tommiwebean/recharge-cars-expo-app/milestone/1).

The [Volvo Cars front-end code test](https://github.com/volvo-cars/god-frontend-code-test), built
with Expo: a carousel of Volvo Recharge cars from one React Native codebase for iOS, Android and
the web. It is written in TypeScript, test-first, with WCAG 2.2 level AA as the accessibility
target.

## Running it

You need [Node.js](https://nodejs.org) 22.13 or later (`.nvmrc` says 22). Then:

```bash
npm ci
npm start
```

In the Expo CLI that opens, press `w` to open the app in your browser, `i` for the iOS Simulator
(macOS with Xcode) or `a` for the Android Emulator. You can also scan the QR code with
[Expo Go](https://expo.dev/go) for SDK 58 on your own phone, on the same network as your computer.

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

## How the work is done

The work is planned as issues with acceptance criteria and test lists, built test-first on its own
branch, checked by CI, reviewed by Codex and approved by the owner before it is merged.
[AGENTS.md](AGENTS.md) describes the workflow and the conventions, and
[CONTRIBUTING.md](CONTRIBUTING.md) explains how to report issues.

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
