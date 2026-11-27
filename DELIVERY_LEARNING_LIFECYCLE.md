# ShqipOps learning save and navigation — 13 November 2026

Batch: scheduled-shqipops-module-5a5d673c960e4e6183457429557b36fc.

## Observed defects and source changes

- P1: ModuleView's unconditional save finalizers cleared a shared busy flag after the module generation changed; module navigation reused pending form/AI state. A module-keyed screen now has separate visit state. One request owner serializes learning reads/progress/submissions, aborts on cleanup, and checks ownership after network and JSON decoding. Cancelled work cannot publish completion/reward, errors or pending finalizers into later work. Development effect replay can start a fresh load.
- P1: repeated saved-learning reloads could overlap or supersede a pending save. Reload is now part of the same synchronous pending guard. Writes require a confirmed saved-state load; an uncertain write requires explicit reload before retry. Existing submission request IDs remain attached to the same payload after failure.
- P1: duplicate progress rows or duplicate/nonpositive submission IDs made restoration ambiguous. These responses now reject before publication. Submission success receipts require the current module, a positive integer ID and a recognized status.
- P2: submission labels were visually adjacent without input association, pending fields remained editable and loading used an alert. Inputs now have associated labels and pending locks; load/save statuses and the busy submission form are explicit. Actual screen-reader/touch/layout behavior remains untested.

## Intended journey and evidence by step

| Step | Source/design reference | Observed evidence / remaining gate |
|---|---|---|
| Entry, sign-in and account ownership | src/App.tsx, src/contexts/AuthContext.tsx, prior DELIVERY_SESSION_LIFECYCLE.md and login/register source | Existing protected account/role boundary retained. This batch did not execute browser login/cookies/account switching. |
| Dashboard → module / saved progress and latest submission | src/pages/Dashboard.tsx, ModuleView.tsx, services/learningState.ts, learningLifecycle.ts | Source mapping; local saved-read validation, duplicate suppression, delayed JSON cancellation and effect replay pass. Dashboard browser acceptance remains open. |
| Read lesson / mark progress / lab draft and submit | ModuleView.tsx, learningLifecycle.ts; tests/learning-lifecycle.test.mjs | Local controller tests confirm pending ownership, mutually excluded load/save, receipt validation, retained external draft and explicit recovery. Source retains inputs on failed writes; request key is reset only on confirmed submission or module remount. |
| Saved reload / instructor approval / process restart | tests/learning-flow.test.mjs against built server, isolated temporary SQLite fixtures | Executed local HTTP: progress save/reload/restart/reset; request-key deduplication, ownership isolation, approval transaction/rollback and invalid input rejection. No live provider or customer data. |
| Navigate away / other module / return / retry | ModuleView's keyed ModuleContent and cleanup, learningLifecycle.cancel; real-module StrictMode/router/language harness | Local delayed request/JSON/finalizer checks pass; actual component harness bundles. Desktop1280 and phone390 browser scripts are prepared/syntax checked only. Navigation discards unsaved drafts as before; durable draft/leave-warning behavior is an open P2 acceptance item. |

No specific accessible Figma design is recorded for this app; no Figma or visual comparison was performed. This is a source/local-flow review, not executed UI acceptance.

## Checks actually run

- 18 local tests PASS: 11 new lifecycle/validation checks plus 7 built-server/client learning regression groups. Server fixtures disable AI and payment providers and use temporary databases.
- TypeScript check and full Vite/frontend plus server bundle PASS. Existing large-chunk warning remains.
- Real ModuleView + StrictMode + MemoryRouter + LanguageProvider harness bundles; desktop/phone browser test syntax passes. No browser launched.
- Shared ten-app preview HTTP/assets checks recorded in batch evidence after regeneration.

## Open acceptance and limitations

Actual browser navigation, back/forward, page refresh, rendering, touch/keyboard/screen reader, focus, confirmed UI draft retention and full account/customer flows remain open. No native-device acceptance, Figma comparison, new Chromium/native preflight or live provider/payment call was attempted. Cancelling a client request cannot undo a server commit or recall already transmitted bytes; reopening must read confirmed state. Separate progress/submission reads are not an atomic database snapshot. Chat session switching, quiz and AI-review requests still need their own same-visit ownership and truthful error/retry review. No percentage, deployment or release approval is implied.
