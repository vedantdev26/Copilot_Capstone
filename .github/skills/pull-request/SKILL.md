---
name: pull-request
description: Procedure for preparing a changelog entry and Pull Request with required sections, and publishing only what the user authorized, without merging.
---
# Pull request

## Prepare (no git changes)
1. Read all approved docs and `docs/verification-report.md`.
2. Write a specific PR title in conventional style (`feat: ...`, `fix: ...`); reference the Jira key if any.
3. Write `docs/pr-description.md` with exactly these sections: **Summary**, **Changes Made**, **Test Evidence**, **Known Limitations**, **Reviewer Checklist**.
4. Test evidence comes only from the verification report. Include gaps and "Not run" items under Known Limitations.
5. Add an entry to `CHANGELOG.md` (Keep a Changelog style); create the file only if absent and never rewrite earlier entries.
6. Run read-only git commands to list the files to be committed. Flag secrets, data files, dependency folders, build output and temp files.

## Publish (only operations the user authorized)
7. Check each `gitAuthorization` flag before the matching operation; stop if false.
8. Commit on a feature branch, never the default branch. Stage files explicitly. Add the required Co-authored-by trailer.
9. Push the feature branch without force. Create the PR against the approved base branch.
10. Verify the PR exists; return its URL and number.
11. Never merge, enable auto-merge, approve the PR or delete branches.
