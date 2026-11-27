# ShqipOps dashboard recovery and workflow source review — 13 November 2026

The dashboard previously swallowed failed/invalid reads, then left loading state with empty progress, making unavailable saved learning look like zero completed modules. It now verifies HTTP success, authenticated user shape, known unique module IDs/completion values and ranking rows before publishing a coherent user/progress snapshot. A verified empty progress list may truthfully show zero; failed/unverified data may not.

Initial core failure shows an explicit recovery screen with reload/sign-in choices. Failed refresh retains the prior confirmed dashboard and displays its failure; no synthetic defaults replace it. Optional leaderboard failure yields an explicit ranking warning while preserving confirmed learning. A reload button permits deliberate retry, and a synchronous pending owner rejects duplicate reloads. Abort/ownership checks around response/JSON reads prevent late loads and finalizers from changing a remounted dashboard. The existing AuthProvider handles account/token invalidation; no new identity system is added.

## Five-stage source review

| Stage | References | Evidence/finding | Open acceptance |
|---|---|---|---|
| Entry/login/register | pages/Login.tsx, Register.tsx; services/signInAttempt.ts, authSession.ts | Existing form/session cancellation and receipt guards retained;9 session regressions pass | Actual cookie/login/register/navigation/cross-tab/password-manager flow |
| Dashboard/modules | pages/Dashboard.tsx; services/dashboardState.ts | P1 silent failure/false-zero progress corrected with schema checks, snapshot retention and retry | Executed desktop/phone/navigation/focus/screen-reader/contrast |
| Progress/submission/review | pages/ModuleView.tsx; services/learningState.ts; AdminDashboard.tsx | Source retains explicit saved-learning reload and confirmed writes; no new server mutations in this batch | Module route switching, pending-save ownership/draft recovery and complete instructor journey |
| Payment/chat | services/paymentStatus.ts; Dashboard.tsx and ModuleView.tsx | Prior provider/payment boundaries unchanged; no payment or model request made | Approved resources, real receipts/entitlements/content and client request lifecycle acceptance |
| Reload/account/logout | Dashboard loader; AuthContext/session services | Core refresh failure retains confirmed progress; cancelled response/JSON cannot publish;9 session regressions pass | Browser account-switch/reload/logout and consistent multi-endpoint reads |

No specific Figma design reference is recorded; no Figma or visual comparison was performed. This is source/offline integration evidence, not completed UI acceptance.

## Verification

18 local tests PASS:9 new dashboard validation/recovery/ownership groups plus9 prior session regressions. Tests cover valid snapshot, HTTP/JSON/user failures, malformed/unknown/duplicate progress, optional ranking warning, failed refresh/explicit retry, duplicate reload, cancellation during identity/JSON and old-finalizer ownership. TypeScript/full frontend+server build pass; existing large-JS-chunk warning remains.

`npm run test:dashboard-recovery` reproduces local checks. The real Dashboard/MemoryRouter/LanguageProvider fixture in tests/dashboard-recovery-harness.tsx bundles; desktop/phone scripts in tests/dashboard-recovery-browser.spec.mjs parse only. Serve the bundled fixture in a local root-div/module-script page at4198 or SHQIPOPS_DASHBOARD_HARNESS_URL and use an existing Playwright runner in a browser-capable environment. Scripts intercept APIs and cover failure → retry → retained confirmed progress and optional ranking failure. They have not run here. No unchanged Chromium/native probe was repeated.

The user/progress/ranking reads are not a single database snapshot. Ranking freshness and in-flight request latency need browser/runtime acceptance. This guard covers dashboard core loading, not roadmap/payment/module AI work; no live enablement is claimed. Browser/device/accessibility, real accounts/cookies, approved provider/payment and full customer-flow acceptance remain open. No new spending, provider calls, credentials/config changes, push, merge or deployment occurred.
