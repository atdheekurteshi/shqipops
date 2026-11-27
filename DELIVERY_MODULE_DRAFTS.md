# ShqipOps module navigation drafts — 13 November 2026

Batch scheduled-shqipops-drafts-66aab7e7492d47a0b9496ed1446986ae.

P2 observed in source: module-keyed navigation discards unsaved lab URL, explanation, terminal output, question and uncertain submission retry key. The authenticated page now owns a bounded volatile draft vault for known curriculum modules. Returning to a module offers explicit Restore or Discard before editing/submitting; restore does not submit, invoke AI or mark progress. Confirmed lab submission clears lab draft fields; the question stays separate. Matching submission payload/request key is recovered so navigation does not automatically turn an uncertain retry into a new submission request.

Privacy/account scope: drafts exist only in memory for the current verified account/role. Verification reset, logout, account or role changes clear all entries and revoke old read/write leases. No localStorage, sessionStorage, network, token, cross-tab sharing or persistent draft file is added. Only allowlisted fields and bounded lengths are accepted; oversized drafts retain the earlier recovery record and show an explicit warning. Each committed module visit owns writes; speculative renders do not revoke committed leases, and effect replay can reactivate safely. Browser/OS memory erasure is not guaranteed.

Reload/close clears the memory vault. A beforeunload warning is registered while a draft exists; browsers/OS may suppress it. This is page-session recovery across SPA navigation, not durable/crash/browser-restart recovery. No guarantee of recovery after account verification reset, reload, crash or app/OS termination. The UI states these limits. Real back/forward/restore/focus behavior remains open.

| Intended step | Source reference | Observed evidence / remaining gate |
|---|---|---|
| Entry/login/account scope | AuthContext.tsx; ModuleDraftContext.tsx; moduleDrafts.ts | Source wires verified identity callback to scope reset.12 vault groups +9 auth session regressions pass; actual cookie/account-switch browser behavior open. |
| Module lesson → lab/question draft | ModuleView.tsx | Effect records bounded known fields in memory; inputs have maximum lengths and recovery status. Actual interaction/touch/layout/screen-reader checks open. |
| Navigate elsewhere → return → Restore/Discard | ModuleDraftContext/ModuleView; module-drafts.test.mjs | Module isolation, new visit owner, cloned snapshots and explicit clear checked offline; real StrictMode/module/router/language/context fixture bundles. Desktop1280/phone390 script syntax only. |
| Failed save → navigate/restore/retry → confirmed submission | ModuleView.tsx; learningLifecycle.ts; previous learning report | Retry attempt is included in draft; stale account/visit cannot overwrite newer recovery.11 learning lifecycle regressions pass; actual browser/uncertain server acceptance open. |
| Leave/reload/close/logout/account change | ModuleView beforeunload; AuthContext scope callback | Source warning plus volatile-scope behavior; no executed browser dialog/OS acceptance. Durable recovery and real navigation/account/accessibility tests remain open. |

Checks actually run:32 targeted local groups PASS (12 draft +9 auth session +11 learning lifecycle); TypeScript/full frontend+server build PASS with existing large-chunk warning. Updated real ModuleView fixture bundles and new desktop/phone browser script syntax passes. Shared ten-app preview HTTP/assets check recorded after regeneration. No Figma comparison or specific accessible design reference, actual browser/device acceptance, unchanged Chromium/native probe, provider calls, new spending, live access/configuration changes, push, merge or deployment. Per-app completion gate remains open.
