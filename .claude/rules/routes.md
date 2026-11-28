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
- `src/app/+html.tsx` is Expo's default HTML shell with a `<noscript>` message. It places
  `useServerDocumentContext()`'s head and body nodes, which carry each page's title, styles and
  scripts.
- The pre-rendered page is the screen's loading state, titled by `generateMetadata`. That title
  lasts only until the browser navigates, so every screen also renders `DocumentTitle` in each
  settled state, with a title from the same function, even a screen without data.
- The export also writes `+not-found.html` and a template page for each dynamic route, such as
  `learn/[id].html`, titled for an unknown id. A host shows them only when told to: the not-found
  page, with status 404, for any unknown address, and the template for an unknown id.
  `npx expo serve` does neither and answers a bare 404, so browser tests load `/+not-found` itself.
- The export leaves out the not-found route's metadata, so the not-found page sets its title with
  `DocumentTitle` in the browser. Without JavaScript it has no title, but its text says what
  happened.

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
- A screen that fails to render shows the root layout's `ErrorBoundary` (`ErrorScreen`): an
  explanation and Try again, logged once through `logError`. It replaces the whole layout, stack
  included.
