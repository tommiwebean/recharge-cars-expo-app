---
name: open-pr
description: Push the current branch, open or update its pull request, wait for CI and the Codex review, answer and resolve every review thread, and report the result for the owner's approval. Never merges.
---

# Open a pull request

## 1. Preconditions

- The current branch is not `main`, `git status --short` is clean, and the branch name carries the
  issue number (`feat/23-car-card`).
- `git fetch origin && git rebase origin/main`.
- `/check-quality` passes.
- Every commit passes on its own:
  `git rebase --exec 'npx expo customize tsconfig.json && npx tsc --noEmit' origin/main`
  (each issue that adds unit tests extends this command with them).

## 2. Push and open

- First push: `git push -u origin HEAD`. After a rebase: `git push --force-with-lease`.
- If the branch has no pull request yet, open one with
  `gh pr create --base main --title "<the issue title>" --body-file <file>`, following
  `.github/pull_request_template.md`:
  - `Closes #<issue>` on the first line.
  - A short summary of what changed and why.
  - The test plan: each acceptance criterion with the test that proves it (`file › name`) and the
    failing run, or the check that verified a change without behaviour.
  - Screenshots for UI changes, attached with `--attach 'shot.png#alt text'`. The flag needs a
    recent GitHub CLI (2.106 has it; check `gh pr create --help`). Without it, add the
    screenshots to the pull request in the browser.
  - What was not done, with the issue that tracks it.
  - Never write `@codex` in the description.
- Move the issue to In review on the board (see `/start-issue` for the item and field ids).

## 3. CI

`gh pr checks <number> --watch --interval 15`. Until CI exists, "no checks reported" means there is
nothing to wait for. On a failure, read `gh run view <run-id> --log-failed`, fix it in a fixup
commit, push and watch again.

## 4. Codex review

Wait until the summary comment from `chatgpt-codex-connector` reports the head commit as reviewed:

```bash
HEAD_SHA=$(git rev-parse HEAD)
gh pr view <number> --json comments --jq '[.comments[]
  | select(.author.login == "chatgpt-codex-connector") | .body
  | capture("codex-review-state:v1 (?<s>\\{.*?\\}\\}) -->") | .s | fromjson
  | .code_review] | last'
```

The review is done when `commit_sha` equals `$HEAD_SHA` and `status` is `completed`. If the head
commit has no review after 10 minutes, post one separate `@codex review` comment; if there is still
none after another 10 minutes, report the pull request as not reviewed.

## 5. Review threads

List every unresolved thread, from any reviewer and including outdated ones:

```bash
gh api graphql -f query='query { repository(owner: "tommiwebean", name: "recharge-cars-expo-app") {
  pullRequest(number: <number>) { reviewThreads(first: 100) { nodes { id isResolved isOutdated
    comments(first: 5) { nodes { author { login } body path originalLine } } } } } } }'
```

For each unresolved thread:

- **Valid finding:** write a regression test, fix the code in `git commit --fixup=<sha>`, run
  `git rebase --autosquash origin/main` (on Git older than 2.44:
  `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main`) and push with
  `--force-with-lease`. Reply
  "Fixed: <what changed>; regression test `<file> › <name>`". Do not quote a commit SHA: the
  rebase merge rewrites it.
- **Finding that does not apply:** reply with the reasoning.
- Reply in the thread and resolve it:
  `addPullRequestReviewThreadReply(input: { pullRequestReviewThreadId, body })`, then
  `resolveReviewThread(input: { threadId })`. Never write `@codex` in a reply.

Repeat steps 3–5 until the head commit is reviewed and no thread is unresolved. After three rounds
of fixes, turn the remaining P2 findings into follow-up issues ("Tracked in #n") and take P0 and P1
findings to the owner.

## 6. Report

Report the pull request URL and its head SHA, the issue it closes, what changed, the tests, the CI
result, each finding with its answer, anything left open and the screenshots. Then ask the owner to
approve the merge at that head SHA. This skill never merges.
