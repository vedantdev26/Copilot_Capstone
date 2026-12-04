---
applyTo: "docs/**/*.md,**/README.md,CHANGELOG.md"
---
# Documentation rules

- Keep the section structure of the templates in `docs/`; fill the sections, do not delete them.
- Give each requirement (`FR-nn`, `NFR-nn`), question (`Q-nn`), finding (`DR-nn`, `CR-nn`), component and task (`T-nn`) a stable ID so artifacts can reference each other.
- Mark unapproved content `Proposed` and approved content `Approved (date)`.
- Use Mermaid for diagrams. Keep prose concise and factual.
- Commands in docs must be runnable as written.
- `CHANGELOG.md` follows Keep a Changelog; add entries, never rewrite earlier ones.
