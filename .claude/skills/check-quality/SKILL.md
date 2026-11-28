---
name: check-quality
description: Run the same checks as CI locally and report the result of each one. Use after making changes and before opening or updating a pull request.
---

# Check quality

Run the checks from the repository root in this order. Stop at the first failure, fix it and start
again from the top.

1. **Typecheck.** `npx expo customize tsconfig.json && npx tsc --noEmit` (the first command
   generates the typed-route declarations that `tsc` needs).
2. **Expo configuration and package versions.** `npx expo-doctor`.
3. **Static web build.** `npx expo export -p web`.

Each issue that adds a tool (linting, formatting, unused code, unit tests, browser tests) adds its
step here.

Report a table with one row per check: passed, failed (with the first error) or skipped (with the
reason). Never report a check as passed unless its command ran in this session and exited with 0.
