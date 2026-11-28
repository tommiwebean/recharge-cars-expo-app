---
paths:
  - '**/__tests__/**'
  - '**/*.test.ts'
  - '**/*.test.tsx'
  - '**/*.test.web.ts'
  - '**/*.test.web.tsx'
  - 'jest.config.js'
---

# Tests

## Test first

1. Write the test for the next small piece of behaviour.
2. Run only that test and see it fail for the expected reason: `npx jest <path> -t "<name>"`.
3. Write the least code that makes it pass, run `npm test`, then refactor while it stays green.

A bug fix starts with a test that reproduces the bug. Error cases belong to every test list.

## Two projects

- `Foo.test.tsx` runs in the **ios** project with React Native Testing Library: roles, names and
  states as iOS and Android expose them.
- `Foo.test.web.tsx` runs in the **web** project with React Testing Library: React Native Web
  renders real DOM elements into jsdom, so the test checks what a browser gets (`<h1>`, `<a href>`,
  `aria-pressed`, `alt=""`).
- The platform suffix comes after `test`; `Foo.web.test.tsx` would run in both projects.
- Web tests render leaf components. A screen, Expo Router's `Head` or `useLocalSearchParams` needs
  a route tree, so those are covered in the iOS project with `expo-router/testing-library` and in
  the browser tests.

## Conventions

- Find elements by role and accessible name (`getByRole('button', { name: 'Try again' })`), the
  way assistive technology does. Use a `testID` only for a structure without a role.
- React Native Testing Library 14 is asynchronous: `await render(…)`, `await fireEvent…`, and
  `await renderRouter(…)` (which also switches to fake timers).
- Replace the boundary, not the internals: mock `fetch` or a module's public function, never a
  component's private state.
- App-level tests live in `src/__tests__/`, because every file in `src/app/` is a route.
- Coverage is a safety net, not a goal: the thresholds are in `jest.config.js`, and a test that
  only raises coverage without checking behaviour is not worth adding.
