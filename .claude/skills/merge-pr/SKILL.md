---
name: merge-pr
description: Rebase-merge a pull request at the head commit the owner approved, then clean up and update the board. Only the owner starts it, and typing it is the merge approval.
disable-model-invocation: true
argument-hint: <pr-number>
---

# Merge a pull request

The pull request number is `$ARGUMENTS`. An approval given in a conversation follows the same
steps.

1. **Check the approved state.**
   `gh pr view $ARGUMENTS --json headRefOid,mergeStateStatus,closingIssuesReferences`.
   `mergeStateStatus` must be `CLEAN`, and `headRefOid` must be the head SHA that `/open-pr`
   reported. If the head changed or the branch is behind `main`, rebase, wait for CI and the Codex
   review again, and ask for a new approval.
2. **Tick the acceptance criteria.** In the body of the issue the pull request closes, tick each
   criterion that the pull request meets.
3. **Merge.** `gh pr merge $ARGUMENTS --rebase --match-head-commit <approved sha>`. The repository
   deletes the remote branch.
4. **Clean up.** `git switch main && git pull --ff-only && git branch -D <branch>`. The rebase
   merge rewrote the commits, so `git branch -d` would refuse.
5. **Update the board.** Check that the issue is closed and in Done. When every sub-issue of its
   epic is done, close the epic with a short comment.
