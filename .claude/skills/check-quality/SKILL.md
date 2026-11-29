---
name: check-quality
description: Run the same checks as CI locally and report the result of each one. Use after making changes and before opening or updating a pull request.
---

# Check quality

Run the checks from the repository root in this order. Stop at the first failure, fix it and start
again from the top.

1. **Typecheck.** `npm run typecheck` (generates the typed-route declarations, then runs `tsc`).
2. **Lint.** `npm run lint`. Fix the code; never disable a rule to pass.
3. **Format.** `npm run format:check`. If it fails, run `npm run format` and list the files it
   changed.
4. **Unused code.** `npm run lint:unused`. Delete what knip reports instead of ignoring it.
5. **Unit tests with coverage.** `npm run test:coverage -- --ci` (both Jest projects; fails below
   the coverage thresholds).
6. **Expo configuration and package versions.** `npx expo-doctor`.
7. **Static web build.** `npx expo export -p web`.
8. **Browser checks.** `npm run test:e2e`, against the export from step 7 (needs Chromium once:
   `npx playwright install chromium`). Run it whenever `src/`, `e2e/` or the app's configuration
   changed; otherwise report it as skipped with the reason.
9. **Native flows.** When navigation, links or native behaviour changed, build the release app and
   run `maestro --device <id> test .maestro` on an iOS Simulator and an Android Emulator, then
   restore the npm scripts that the build rewrote (`.maestro/README.md`). Without a simulator or an
   emulator, report it as skipped.

Report a table with one row per check: passed, failed (with the first error) or skipped (with the
reason). Never report a check as passed unless its command ran in this session and exited with 0.
