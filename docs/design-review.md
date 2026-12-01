# Design Review

> Status: Proposed (awaiting approval). Owner: Design Review Agent. Reviewed: docs/architecture.md against docs/requirements.md.

## 1. Scope
Architecture soundness, security, scalability, reliability and completeness for the To-Do app. All 20 requirements map to a component; no coverage gaps found.

## 2. Findings
| ID | Severity | Area | Finding | Recommendation | Needs architecture change |
|---|---|---|---|---|---|
| DR-01 | High | Reliability | Serializing only the file write is not enough: two concurrent requests can each load the file, change it and save, so one update is lost. | Load tasks into memory at startup; run every mutation (read-modify-write plus save) through one serialized queue in `taskStore`. | Yes (C-05) |
| DR-02 | Medium | Security | No auth and the server listens on all interfaces by default, exposing tasks to the network. | Bind to `127.0.0.1` by default; allow override with a `HOST` variable. | Yes (C-01) |
| DR-03 | Medium | Security | A browser page on another site could call the local API (cross-site requests). | Send no CORS headers; keep the `application/json` requirement on mutating routes (blocks simple form posts). Document it. | Yes (C-02, section 6) |
| DR-04 | Medium | Reliability | A corrupt data file behavior is vague (500 on every request, or crash at startup). | Fail fast at startup with a clear message naming the file; never overwrite or truncate it. | Yes (C-05) |
| DR-05 | Low | API | Malformed JSON bodies have no explicit code in the API table. | Return 400 `BAD_REQUEST` for malformed JSON on POST, PUT and PATCH. | Yes (section 5) |
| DR-06 | Low | API | A non-UUID `:id` is not specified. | Treat any unknown or malformed ID as 404 `NOT_FOUND`. | Yes (section 5) |
| DR-07 | Low | API | PUT may receive a `status` field; behavior is unspecified. | Ignore `status` in PUT; status changes only through PATCH. | Yes (section 5) |
| DR-08 | Low | Scalability | Whole-file rewrite on each change is O(n). | Accept for this scope; document the limit and that a database is the upgrade path. | No |
| DR-09 | Low | Tooling | Node version and test command are not pinned. | `package.json` gets `engines.node >= 18` and `"test": "node --test"` (changed from `node --test tests/`, approved at Stage 5). | Yes (section 6) |

## 3. Requirement Coverage Gaps
None.

## 4. Decisions on Recommendations
Approved by the user on 2026-12-01: DR-01 to DR-07 and DR-09 applied to `docs/architecture.md`; DR-08 accepted as a documented limitation.

## 5. Approval
Approved.
