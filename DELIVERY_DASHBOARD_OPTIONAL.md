# ShqipOps — optional roadmap and usage recovery

17 November 2026. Batch400e345d. Source/local check milestone only; full app acceptance HOLD.

No specific accessible Figma reference is recorded. Review uses actual Dashboard.tsx, dashboardOptional.ts, AuthContext.tsx, the existing learning/payment reports and server/aiBudget.ts contract. No visual/browser/device comparison or live provider request was performed.

| Journey step / reference | Observed defect and evidence | Acceptance still open |
|---|---|---|
| Entry/sign-in/account/consent — AuthContext.tsx, previous session/sign-in reports | Existing protected account/role screens retained. Usage slot captures token; roadmap captures token, language, goal and progress. Deferred local tests reject changed-context JSON. | Actual login/logout/cross-tab/cookies/account and consent journey. |
| Dashboard learning/usage — Dashboard.tsx, dashboardOptional.ts, server/aiBudget.ts | P1: unvalidated/out-of-order usage could imply available attempts. Independent GET owner now rejects malformed dates/counts/flags/arithmetic, serializes refresh and supports explicit stop/error/retry. Unknown/disabled/exhausted usage prevents generation in current UI. Last-checked server day is disclosed. | Actual focus, status announcements, network transitions and learning unaffected by optional failures. Quota may change between checks; server remains authority. |
| Goal/input/generate — Dashboard.tsx | P1: old results could publish for changed goal/language/progress/account or after leave. Captured context, abort and post-decode ownership now guard generation; duplicate starts reject. Named bounded goal control retains draft; optional/generated disclosure added. New explicit attempt invalidates prior usage snapshot and requires manual refresh before another attempt. | Real click/tap/keyboard/input timing, back/forward/reopen, localization and responsive overflow. Roadmap is volatile optional output, not a saved learning assessment. |
| Pending/cancel/error/retry — dashboardOptional.ts, Dashboard.tsx | P2: console-only errors and no stop recovery. Safe visible errors/status and named minimum44px stop controls now exist; draft stays. Stopping explains server attempts may already count; no automatic provider retry. Eight helper groups execute request/validation/cancel/replacement/error cases. | Actual React event/effect execution and browser abort/focus; server work may continue after client abort. No provider cancellation, deadline or quota refund claimed. |
| Result/reload/history/final action — roadmapReceipt, existing learning/payment source | Blank/nonstring/oversized roadmap rejected. Existing learning save/history/payment behavior retained; eight checkout lifecycle regressions pass. Full frontend/server build and TypeScript pass. Prepared desktop1280x900/phone390x844 browser scenario compiles and passes syntax only. | Actual full learning/module/payment/chat/export journey, browser/phone/a11y/visual/navigation and approved identity/provider reconciliation. Reload discards volatile goal/output. |

## Executed checks

- `npm run test:dashboard-optional`:8 helper groups PASS (quota and roadmap validation; GET signal; POST/duplicate ownership; changed context during JSON; cancelled usage JSON; old-finalizer replacement; HTTP/schema/network safe retry).
- `npm run test:checkout-lifecycle`:8 regressions PASS on the affected dashboard's prior payment helper. These are helper tests, not mounted React/browser evidence.
- `npm run lint` TypeScript PASS. `npm run build` full Vite frontend and bundled Node server PASS; existing chunk-size warning remains.
- Prepared browser fixture bundle and `node --check` PASS; browser NOT RUN. Scoped diff check PASS; unrelated pre-existing ModuleView whitespace unchanged.
- Existing dashboard DOM-double, local HTTP serving and source/checkpoint/active-preview audit results recorded in current delivery receipt separately. None establish rendered acceptance.

Server endpoints/provider gate unchanged; fixtures only, no AI generation request, spending, real payment/record change, GitHub write, merge, deployment or access change. Chromium/device prerequisites unchanged and not reprobed. All10 apps remain HOLD. Existing save-access failure is historically resolved; stale plan blocker metadata is reconciled to the successful recovery record, not a new access change.

Planned next: DeepBuild existing CV intake/preview/back-navigation source transition review, retaining actual Firebase/browser/OS/provider/privacy gates. Complete executed end-to-end acceptance remains mandatory for every app.
