---
paths:
  - 'src/app/**'
  - 'src/features/**/carRoutes.ts'
  - 'src/features/**/screens/**'
---

# Routes

## Route files

- A file in `src/app/` only renders a screen. It reads its route parameters with
  `useLocalSearchParams` and passes them on; logic, data and components live in `src/features/`
  and `src/components/`.
- A route parameter is typed `string | string[]`, and a screen treats anything but a string as
  unknown. Expo Router takes a path parameter from the path, even when the query string repeats
  its name.
- Typed routes are on, so every `href` is checked against the files in `src/app/`;
  `npm run typecheck` regenerates their types.

## Static rendering

- The web export pre-renders every route. A dynamic route lists its pages with
  `generateStaticParams` and titles them with `generateMetadata`. Both come from a build-time
  helper, such as `carRoutes.ts`, that reads the data strictly: the export fails on invalid data
  instead of leaving a page out.
- Screens never use the build-time helpers; at runtime they read the data through the shared
  query. The route files import the helpers into the app, so the helpers parse only when called.
- The pre-rendered page is the screen's loading state, titled by `generateMetadata`. That title
  lasts only until the browser navigates, so every screen also renders `DocumentTitle` in each
  settled state, with a title from the same function, even a screen without data.
- The export also writes a template page for each dynamic route, such as `learn/[id].html`,
  titled for an unknown id. A static host answers an unknown id with its own 404 unless it rewrites
  to that page, and `npx expo serve` does not.

## Navigation

- The root stack is anchored on the car list (`unstable_settings = { anchor: 'index' }`), so a
  deep-linked page opens on top of it.
- A link back to a screen that is already on the stack uses `dismissTo` on iOS and Android, as
  `BackToCarsLink` does; a plain link would push a second copy. The web keeps plain links, which
  add to the browser's history.

## States

- A screen that loads data handles each state: loading, with a named progress indicator; success;
  not found; and a load error with Try again. Each settled state has one level-1 heading and a
  document title.
- After a successful retry, the focus moves to the screen's heading (`useFocusOnRecovery`).
