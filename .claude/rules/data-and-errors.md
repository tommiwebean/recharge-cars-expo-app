---
paths:
  - 'src/features/**/api/**'
  - 'src/features/**/hooks/**'
  - 'src/config/**'
  - 'src/lib/**'
  - '.env.example'
---

# Data and errors

## Data flow

- At runtime, screens read the cars only through `useCars`, which reads the shared `carsQuery`,
  never from `cars.json`. ESLint lets only `src/features/cars/api/bundledCars.ts`, the build-time
  route data in `src/features/cars/carRoutes.ts` and tests import the file.
- `getCarsSource()` decides where the cars come from: the configured `EXPO_PUBLIC_CARS_API_URL`,
  or else `/api/cars.json` on the web and the bundled copy on iOS and Android.
- Every payload goes through `parseCars`: strict about the payload, tolerant about its entries.
  Invalid entries are skipped, never thrown, and `fetchCars` logs them as a warning.

## Query

- `createQueryClient()` keeps data for the session. A query fetches only when a screen needs data
  that is not there yet, or when the user retries (`staleTime: 'static'`), and it runs even when
  the device reports being offline (`networkMode: 'always'`), so it ends in an error, not a pause.
- The client never retries on its own; each query sets `retry`. `carsQuery` uses `shouldRetry`:
  one more try after a network failure or an HTTP 5xx, none after a timeout, a 4xx, invalid data
  or an unknown error.
- A query function passes its `signal` on, so a request that no screen needs any more is cancelled.
- Try again calls `refetch`, never `resetQueries` or `invalidateQueries`. TanStack Query puts a
  query that never loaded back to pending when it fetches again, so `useCars` keeps showing the
  last error, with `retrying: true`, until the retry ends.
- Tests build the client with `createQueryClient({ retryDelay: 0 })` and mock `fetchCars`.

## Errors

- A failed load is a `CarsLoadError` with a kind: `network`, `timeout`, `http` (with the status)
  or `invalid-data`. `getLoadErrorKind` turns any other error into `unknown`. The UI maps the kind
  to a message; it never shows the error's own message.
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
