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
