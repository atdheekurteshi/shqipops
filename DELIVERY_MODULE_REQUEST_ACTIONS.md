# ShqipOps module request actions — 18 November 2026

Decision: HOLD. Existing module action source corrected; complete signed-in browser/customer acceptance remains OPEN. No Figma reference was accessible/recorded; no design comparison is claimed.

## Observed defects and correction

P1: retained component request actions could dispatch after account scope/active visit revocation or exit. The actual ModuleView handler harness with hook/router/service doubles observed six unexpected dispatches after scope revocation. The corrected harness first opens the history panel to capture New Chat; its initial missing-button failure was a harness setup issue, not an app defect. Visit ownership now gates learning/chat reload, progress, chat create/select/delete/send/cancel and quiz/pre-review open/close. Mutating draft actions additionally require resolved recovery. The underlying controllers remain unchanged; some independently reject stale writes. This harness proves component dispatch boundaries, not unauthorized backend execution.

P1: retained submit and pre-review callbacks sent captured old explanation after the visible form changed. Rendered submission/audit context must now equal current context before dispatch. Quiz similarly checks current language/lesson context. Fresh restored submit, progress, audit and quiz remain usable. Pending recovery blocks progress/quiz; progress is also disabled visibly.

The three added groups failed before source correction and all pass afterward. Scope/new visit/exit transitions are exercised after correction. Six prior actual-component groups plus32 vault/auth/learning groups also pass:41 distinct local groups total. The component harness executes transformed actual TSX handlers with doubles; it is not a mounted React/browser or authenticated backend test. Before/after logs and source.diff are retained in this batch evidence.

## Journey map and actual evidence

| Step | Source/workflow reference | Observed evidence / remaining gate |
|---|---|---|
| Entry, sign-in, verification, account change/logout | AuthContext.tsx, authSession.ts, ModuleDraftContext.tsx | Existing32 vault/auth/learning regressions PASS; actual cookies/account/router/logout/screen-reader acceptance OPEN. Scope revocation tested via vault, not live sign-in. |
| Module entry / saved load / empty / error / retry | ModuleView.tsx reloadLearning/reloadChat, learningLifecycle.ts, chatLifecycle.ts | Initial fixture reads retained; revoked chat reload rejects. Existing learning readiness/retry regressions PASS; live service/errors/UI loading acceptance OPEN. |
| Restore/discard / lab inputs / terminal / navigation back-forward | moduleDrafts.ts, ModuleView.tsx; module-drafts-browser.spec.mjs | Six prior handler groups and vault tests PASS; actual browser script syntax PASS only. Recovery remains page-session volatile; reload/close clears drafts. |
| Progress / pending recovery / submit / save receipt | ModuleView.tsx toggleComplete/handleSubmission, learningLifecycle.ts | Pending recovery progress rejects; current restored progress and submit dispatch; older visible-text submission rejects. Service doubles record body, not real persistence. Existing learning checks cover receipts. Actual save/reload/instructor acceptance OPEN. |
| Optional AI audit / quiz / retry / close | ModuleView.tsx auditContext/quizContext and action guards, moduleAi.ts | Older pre-review context rejects; current audit/quiz dispatch; exited/revoked actions reject. No live AI calls or result generation. Existing slot receipts retained; same-visit retained cancellation ownership beyond visit guard not accepted by this batch. |
| Chat / history / new/select/delete/send / cancellation | ModuleView.tsx, chatLifecycle.ts | Retained New Chat and reload reject account/visit/exit; other same-gate callsites reviewed statically. No new chat backend/history/controller test in this batch. Full current conversation/request/OS acceptance OPEN. |
| Final action / reopen / export / desktop-phone | Existing lab receipt/history and dashboard; prepared1280/390 browser script | TypeScript/full Vite frontend+Node server build PASS, existing chunk warning. Export/certificate/payment/provider final actions and rendered phone/desktop labels/keyboard/focus/screen-reader/touch/back-forward acceptance OPEN; no native claim. |

## Checks and limits

- node --test tests/module-draft-actions.test.mjs:9/9 PASS after correction;3 new groups failed before correction.
- npm run test:module-drafts:32/32 PASS (vault/auth/learning);41 distinct local groups total.
- npm run lint:TypeScript noEmit PASS. npm run build:frontend+bundled server PASS; pre-existing large-chunk warning.
- node --check tests/module-drafts-browser.spec.mjs:PASS only. Actual ModuleView compiles in the full Vite build; browser NOT RUN.
- Added source line whitespace reviewed, source diff retained. No dependencies changed.

Known originating browser-context/prerequisite block was not retried. No actual browser, native, live account/provider/payment, OS, visual/a11y acceptance. Accepted server operations cannot be recalled by client guards; no server authentication/permission or exactly-once claim. EUR0 new spending; no access changes, push, merge, deployment or destructive live work.

Planned next: DeepBuild existing saved application/artifact recovery and account-transition source review; actual Firebase/browser/OS/provider/privacy gates retained.
