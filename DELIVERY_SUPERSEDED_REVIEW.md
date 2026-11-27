# ShqipOps superseded submission review and instructor recovery — 20 November 2026

**HOLD. Local HTTP/SQLite/actual-handler checks and full build only.** Actual mounted React/browser/account/instructor/learner workflow, provider/payment, privacy, accessibility and full release acceptance remain OPEN. No accessible Figma reference recorded; no visual comparison claimed. Hëna native checks were skipped because the recorded Kotlin/Room/Compose/device prerequisites remain blocked; no unchanged probe/build/static suite repeated. Independent authorized ShqipOps work proceeded.

P1 reproduced using the real built server and synthetic local HTTP/SQLite: after rejected submission1 and revised submission2, reviewing submission1 still returned200 and could mark module progress complete while latest learner state remained submitted. P2 reproduced using actual AdminDashboard source with hook/transport doubles: failed/conflicting reviews retained the form but gave no visible error/reload guidance.

Correction: within the existing immediate SQLite review transaction, resolve the latest submission ID for that exact learner and module. A superseded target returns409 before history or progress writes; missing target still404, unrecognized legacy module remains denied. Current latest review preserves existing atomic update/approval behavior. UI displays controlled conflict or failure guidance, retains feedback and offers a named explicit reload button. It clears feedback/error only on an acknowledged successful review. No automatic review replay or provider request is introduced.

This gate protects against an already-superseded target at transaction entry. It does not add expected-status/feedback compare-and-swap for competing instructors, remove existing self-completion, revoke prior manual/approved progress when a newer submission is created, establish instructor policy or close account/cookie/production security gates. Those remain separate acceptance concerns. Existing AI auto-feedback and full admin lifecycle/overlap/exit ownership are outside this bounded correction; no external AI is called in checks.

## Checks actually run

- **13 distinct local groups PASS**:7 learning-flow HTTP/client groups +4 real HTTP/SQLite cold-server groups +2 actual AdminDashboard hook/transport groups. The1 new superseded-review HTTP case and2 UI groups fail before/pass after. Focused UI2 are a subset, not counted again.
- New real HTTP journey rejects both approved/rejected old-ID requests with409, preserves complete history/progress, survives cold restart, accepts latest explicit approval and cold-reopens exact result. Local test-only admin-role elevation and SQLite fault triggers affect temporary synthetic databases only; no IAM/live access changed.
- UI conflict test retains note/reload makes one GET and no review replay.503/network error test retains note, withholds raw transport detail and explicit successful retry closes form/clears error. Hook/transport doubles, not browser acceptance.
- TypeScript noEmit and fresh full Vite frontend+bundled Node server build PASS;existing large-chunk warning retained. No new dependencies/provider/payment calls.
- New1280×900/390×844 admin companion covers conflict/note/reload/newer revision/fresh review;node --check PASS only, script NOT RUN.
- Source.diff/before/fail-before/UI-fail-before/final-test/typecheck/build logs retained. Dashboard DOM, HTTP preview and source/checkpoint/native reconciliation recorded separately.

| Journey step | Source/design reference | Evidence / remaining acceptance gate |
|---|---|---|
| Entry/register/sign-in/account scope | Built server auth; learning-process tests; AuthProvider | Synthetic registered learner/admin fixtures and existing owner-isolation groups pass. Actual browser/cookie/account/logout/privacy acceptance OPEN. |
| Lesson/lab draft/submit/retry | ModuleView; learningState; existing HTTP retry/process groups | Existing idempotent submission/409 changed retry/latest history/cold reopen cases pass. Full module/terminal/mentor/browser provider scope remains OPEN. |
| Rejection/revision/history | New superseded-review test; real SQLite submissions | Reject old→submit revised→both stale decisions409 preserve exact records/progress. Concurrent process/admin policy/expected-status ownership OPEN. |
| Instructor current review/approval | server review immediate transaction | Latest learner/module lookup and conditional refusal before writes; latest approval still updates history+progress atomically and cold-reopens. Live deployment/permissions/assessment policy OPEN. |
| Conflict/failure/retry/reload | AdminDashboard reviewError/handleReview;2 new UI tests | Controlled error retains note; explicit GET reload does not replay POST; current explicit success clears note/error. Mounted events/pending/exit/account/focus/a11y OPEN. |
| Transaction failure/reopen/reset | Existing real HTTP fault-trigger/process suites | Approval rollback and module-only reset regressions pass; unrelated module progress retained. SQLite backup/crash/multi-writer/runtime durability remain acceptance gates. |
| Final action/desktop/phone/visual/keyboard/screen reader/touch | Admin alert/named48px reload; prepared1280/390 companion | Exact latest review/progress is local final outcome; browser script syntax only. No visual/contrast/focus/keyboard/screen-reader/touch/Figma acceptance. |

EUR0; no provider calls, live data/IAM/access changes, dependencies, paid services, push/merge/deploy. All10 HOLD/0 releases; mobile proposals unchanged. Next Planned: DeepBuild existing saved application/artifact recovery/account-transition source review;actual Firebase/browser/provider/privacy gates retained.
