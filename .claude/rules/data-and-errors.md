---
paths:
  - 'src/features/**/api/**'
  - 'src/config/**'
  - 'src/lib/**'
  - '.env.example'
---

# Data and errors

## Data flow

- At runtime, screens read the cars only through the cars query, never from `cars.json`. ESLint
  lets only `src/features/cars/api/bundledCars.ts` (and tests) import the file.
- `getCarsSource()` decides where the cars come from: the configured `EXPO_PUBLIC_CARS_API_URL`,
  or else `/api/cars.json` on the web and the bundled copy on iOS and Android.
- Every payload goes through `parseCars`: strict about the payload, tolerant about its entries.
  Invalid entries are skipped, never thrown, and `fetchCars` logs them as a warning.

## Errors

- A failed load is a `CarsLoadError` with a kind: `network`, `timeout`, `http` (with the status)
  or `invalid-data`. The UI maps the kind to a message; it never shows the error's own message.
- `try`/`catch` only turns an error into a `CarsLoadError`, recovers with a fallback, or cleans up
  in `finally`. Never catch and ignore, and never catch only to log and rethrow.
- Tell failures apart by state, not by the error's type or message: Expo's native fetch rejects
  with the same generic error after a cancellation, a timeout or a network failure.
- A cancellation by the caller is rethrown unchanged; the query that cancelled it handles it.
- Timers and event listeners are always removed in `finally`.

## Logging and environment

- `logError(context, error)` reports errors and `logWarning(context, message)` problems the app
  recovered from. They are the only calls to `console`.
- `src/config/env.ts` is the only reader of `process.env`. Every `EXPO_PUBLIC_*` value is
  validated there, documented in `.env.example`, and public.
