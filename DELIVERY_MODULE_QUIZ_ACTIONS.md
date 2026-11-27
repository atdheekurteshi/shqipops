# ShqipOps module quiz actions — 19 November 2026

**HOLD. Source correction and local handler execution only.** Actual mounted React/browser/authenticated backend/provider/payment/device/accessibility acceptance remains OPEN. No specific accessible Figma reference recorded; no visual comparison claimed. Existing scope only; no assessment/certificate or provider policy expansion.

P1 reproduced with transformed actual ModuleView handlers: retained answer/Submit callbacks could change a submitted quiz or mutate a revoked account/visit/exited view. P2 reproduced: retained Close or answer from a previous quiz opening could close/alter the reopened quiz. UI-disabled state alone did not protect retained callbacks.

Correction: quiz view identity contains open/loading/questions/answers/submitted/context. Answer/Submit/Close require active module draft lease and exact current displayed view/context; answer checks available question/option, Submit requires every answer and rejects loading/already submitted. Accepted actions synchronously consume ownership before state update, so additional queued callbacks from the same view cannot act. Close cancels the existing tool request. Both header Close and final Close use the same guard. Reopen resets selection through the existing open action. Ordinary fresh answers, submission, score display, close/reopen and retained lab draft remain supported. No quiz result is instructor approval or a persisted assessment record.

## Checks actually run

-12 actual-component handler groups PASS (9 prior +3 new). New3 fail against saved prior source and pass after fix; before/after logs retained. The fixture text reader was corrected to include numeric JSX children before final before/after comparison; this is test evidence, not a product change.
-32 vault/auth/learning lifecycle groups PASS. Total44 distinct groups; selected new tests overlap this total and are not counted again.
-TypeScript `tsc --noEmit` PASS; full Vite frontend and bundled Node server build PASS. Existing >500kB frontend chunk warning retained.
-Expanded1280/390px browser companion syntax PASS only; browser NOT RUN. Prepared quiz fetch uses synthetic fixtures; no real AI/provider call.
-Changed-line whitespace PASS. Dashboard/source/preview/archive verification recorded separately in receipt. No unchanged Chromium/native/GitHub probes.

| Journey step | Source/design references | Observed evidence and acceptance gate |
|---|---|---|
| First entry/sign-in/register/account verification | Existing authSession/API/route reports; plan | Prior source unchanged; actual identity/cookie/cross-tab/registration/logout acceptance OPEN. |
| Dashboard/module load/empty/error/retry | ModuleView learning/chat controllers; prior recovery report | Prior32 lifecycle/vault/auth groups pass; actual browser/backend loading/navigation OPEN. |
| Retained lab draft/navigation/restore/discard | ModuleView draft lease; moduleDrafts.ts; module-draft-actions.test.mjs | Prior9 actual-handler groups pass; recovery-pending/source/exit guards retained. Volatile page-session only, reload/close/account verification clears; durable/crash recovery not claimed. |
| Quiz open/loading/error/retry/cancel | ModuleView handleOpenQuiz/quizTool/closeQuiz; moduleAi.ts | Source view guards reviewed; existing tool cancellation/context rules retained. Prepared browser full flow syntax checked; actual fetch/browser/provider remains OPEN. |
| Select answers/submit/score | ModuleView chooseQuizAnswer/submitQuiz; new group1 | Fresh choices and3/3 submission execute with hook/router/service doubles; retained alternative answer cannot change submitted score. This is actual TSX handler execution, not mounted React/a11y or backend assessment. |
| Close/reopen/stale actions | Exact current quiz view ref; new group2 | Old header Close and answer cannot affect reopened view; current choice retained. Same-render accepted action consumes ref before state update. Real event queue/focus/back/forward/browser acceptance OPEN. |
| Account/new visit/exit | draftLease/isActive + quiz ownership; new group3 | Old answer/Submit perform no late updates after scope reset/new visit/exit. Actual account-switch/logout/browser event ordering remains OPEN. |
| Final module save/progress/instructor/payment/chat | Existing learning/submission/payment/chat source and plan | No new saved quiz/certificate claims. Full intended signed-in learning/assessment/payment/chat/reload customer journey remains OPEN. |
| Desktop/phone/visual/keyboard/screen reader/touch | Existing ModuleView labels/dialog/buttons; expanded module-drafts-browser.spec.mjs | Named modal and aria-pressed retained; no executed visual/keyboard/focus/contrast/touch review. Actual desktop/phone acceptance OPEN; no native app scope for this web app. |

EUR0; no external AI/payment/provider calls, dependencies, credentials/access changes, push/merge/deploy/live destructive work. All10 HOLD/0 accepted releases. Next Planned: DeepBuild existing saved application/artifact recovery/account-transition review.
