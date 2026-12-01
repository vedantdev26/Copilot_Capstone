---
name: pull-request
description: Procedure for preparing a changelog entry and Pull Request with required sections, without merging.
---
# Pull request

1. Read all approved docs and `docs/verification-report.md`.
2. Write a PR title (imperative, specific).
3. Write the description with exactly these sections: **Summary**, **Changes Made**, **Test Evidence**, **Known Limitations**, **Reviewer Checklist**.
4. Test evidence comes only from the verification report.
5. Write a changelog entry (add to `CHANGELOG.md`, creating it only if absent).
6. If, and only if, authorized: create a feature branch, commit, push, open the PR; report URL and number.
7. Never merge or enable auto-merge.
