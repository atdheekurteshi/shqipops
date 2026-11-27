# ShqipOps module completion action

26 November 2026

**P2 corrected.** A queued progress click could send the action from a previous module view after saved progress changed. The handler could also run after a reload started. The progress button now uses the current visible completion state, obeys the disabled state while learning data is unavailable, and accepts one click from the current view. Beginning a learning operation or applying a saved response retires that view.

| Journey step | Source and observed evidence | Remaining acceptance |
|---|---|---|
| Sign in, open or reopen a module | `src/pages/ModuleView.tsx`, `src/services/learningLifecycle.ts`. Previous sign-in evidence reused. Local learning checks cover loading, unconfirmed state and restored progress. | Signed-in identity, account changes and logout, browser navigation and desktop/phone layout. |
| Review or restore a draft before marking completion | `src/pages/ModuleView.tsx`, `tests/module-draft-actions.test.mjs`. Current actual handler tests exercise draft admission and reject a queued action after the displayed completion changes. A fresh action sends the intended value once. | Actual keyboard, focus, screen-reader and touch interaction. |
| Save, see failure and recover | `src/services/learningLifecycle.ts`, `tests/learning-lifecycle.test.mjs`. Local controller checks cover failures, request ownership and explicit reload. The new handler case rejects an old click as soon as reload starts and while the control is disabled. | Signed-in progress save failures, retry and recover on desktop and phone. |
| Reload, undo completion or leave | `tests/learning-lifecycle-browser.spec.mjs`. Prepared desktop/phone case covers a failed write, newly loaded complete status, then a deliberate undo. The script passed syntax checking. | Interactive browser execution, navigation back/forward and reconnect against approved account resources. |
| Continue the lesson, quiz, chat or lab | Prior app receipts cover those flows. This batch verifies the progress control used next to them. | Full signed-in journey and live provider acceptance. No linked Figma design was used. |

The two targeted regressions failed on the prior code. All 21 module handler and 20 learning-service checks passed after correction. TypeScript, Vite and the esbuild server build passed. The existing main bundle warning remains at about 996 kB. Loopback returned exact HTML, CSS and JavaScript. Interactive browser, assistive technology and live account behavior remain open.

[Batch evidence](../../evidence/scheduled-shqipops-progress-action-81fa95464b26427db1243453cacdf023/result.json)
