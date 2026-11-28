---
name: start-issue
description: Start work on an issue. Checks that its blockers are closed and no other ticket pull request is open, branches from an up-to-date main, moves the issue to In progress on the project board and lists its acceptance criteria, test list and error cases. Use at the start of every ticket.
argument-hint: <issue-number>
---

# Start an issue

The issue number is `$ARGUMENTS`.

1. **Read the issue.** `gh issue view $ARGUMENTS --json number,title,state,body,labels`. Stop if it
   is closed.
2. **Check the blockers.** Stop and report if any blocker is still open:
   ```bash
   gh api graphql -f query='query { repository(owner: "tommiwebean", name: "recharge-cars-expo-app") {
     issue(number: '"$ARGUMENTS"') { blockedBy(first: 20) { nodes { number title state } } } } }'
   ```
3. **One ticket at a time.** `gh pr list --state open --json number,title,headRefName` must show no
   other ticket pull request.
4. **Branch from an up-to-date `main`.**
   `git fetch origin && git switch -c <type>/$ARGUMENTS-<slug> origin/main`, where `<type>` is the
   Conventional Commit type in the issue title (`feat`, `fix`, `chore`, `docs`, `test`, `ci`) and
   `<slug>` is a few words of the title, such as `feat/23-car-card`.
5. **Move the issue to In progress.** The board is project 2 of `tommiwebean`. Find the issue's
   item id in `gh project item-list 2 --owner tommiwebean -L 200 --format json`, the Status field
   and its options in `gh project field-list 2 --owner tommiwebean --format json`, and the project
   id in `gh project view 2 --owner tommiwebean --format json`; then
   `gh project item-edit --id <item> --project-id <project> --field-id <status field> --single-select-option-id <In progress option>`.
6. **Show the plan.** List the acceptance criteria, the test list and the error cases, then start
   with the first test (see Test-driven development in `AGENTS.md`).
