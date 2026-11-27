# ShqipOps chat recovery — 13 November 2026

Batch scheduled-shqipops-chat-1b7deeef2fca43d38aa15201918cb3f0.

P1 observed in source: initial history, select/new/delete and send requests were independent. Selection changed before history verification; failures could be console-only, and old requests/finalizers could replace/unlock later conversation state. Source now routes these actions through one synchronous pending owner with AbortSignal and network/JSON checks. Selection/history publish together after validation; failed or cancelled work retains the previous confirmed view and question and requires explicit saved reload. Initial read failure does not claim an empty saved history. No automatic send/new/delete retry is added.

P1: malformed history/session/answer receipts were trusted. Bounded session IDs/titles, unique sessions, allowed message roles/content and answer/current-session matching now validate before publication. Limits are500 sessions/1000 messages per loaded history; overflow rejects visibly rather than silently truncating. Real cursor pagination remains open.

P1: a confirmed answer could be reported failed when its optional session-list refresh failed. It now retains/publishes the confirmed answer and clears only the matching captured question, while a separate refresh warning locks further actions until reload. Client cancellation cannot undo server commits or recall data; reloading before retry avoids pretending that an uncertain send was never saved. Exactly-once send/new-session behavior and server legacy-session repair remain open.

P2: session rows were mouse-only containers with hover-only delete. Existing open/delete actions are now separate native buttons with selected state, pending locks, visible focus and named delete controls. Question/send/reload/cancel controls are named. Actual keyboard/focus/screen-reader/touch/layout behavior is unverified.

| Intended step | Source reference | Observed evidence / remaining gate |
|---|---|---|
| Entry/sign-in/dashboard/module | App.tsx, AuthContext.tsx, Dashboard.tsx, prior delivery reports | Existing protected module visit boundary retained; no account/cookie/browser rerun. |
| Load session list/latest history | ModuleView.tsx; services/chatLifecycle.ts | Offline validated load/failure/duplicate tests pass. Server GET legacy migration remains separate open work. |
| Select/new/delete conversation | Same files, tests/chat-lifecycle.test.mjs | Offline coherent selection, failed create/delete and replacement-history fixtures pass; no real stored conversation deleted during checks. |
| Question/send/failure/cancel/reload | Same files; chat-lifecycle-browser.spec.mjs | Offline captured body, answer validation, retained question, optional refresh warning and delayed JSON/finalizer tests pass. Actual browser/provider/history acceptance open. |
| Leave/reopen/account switch/final navigation | Module-keyed ModuleContent and effect cleanup; existing AuthContext boundary | Cleanup aborts and invalidates owner in source; real ModuleView StrictMode/router fixture bundles. Browser back/forward/focus/accessibility and unsaved draft recovery after navigation remain open. |

Checks actually run:25 targeted offline groups PASS (15 chat +10 optional quiz/review regressions); TypeScript/full frontend+server build PASS with existing large-chunk warning. Actual ModuleView/router/language/StrictMode harness bundles; desktop1280/phone390 script syntax only. Shared ten-app preview HTTP/assets checks recorded in batch evidence after regeneration. No executed browser/device/Figma comparison, unchanged Chromium/native probe, provider call, new spending, live configuration/access change, push, merge or deployment. No specific accessible Figma reference is recorded. These checks do not close full customer-flow or native acceptance gates.
