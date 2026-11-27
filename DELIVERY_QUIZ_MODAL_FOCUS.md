# ShqipOps practice quiz keyboard flow

25 November 2026

**P2 workflow defect fixed.** The practice quiz had an overlay labelled as a dialog, with no modal focus behavior or Escape route. It now opens with the browser's native modal mechanism. Escape and the visible Close action reuse the guarded request cancellation and restore focus to the quiz button. The result uses a status region for score feedback.

| Journey step | Source and evidence | Remaining acceptance |
|---|---|---|
| Sign in and open the module | Existing session and module logic. Prior sign-in evidence is retained. The changed module does not add a sign-in step | Live identity, account change, logout and back/forward acceptance |
| Review saved work and open the practice quiz | ModuleView.tsx. Actual handler regression verifies modal open through an injected dialog and links the heading | Desktop/phone keyboard, touch, focus placement and background inertness |
| Load, fail, retry or cancel | ModuleView.tsx and moduleAi.ts. Local service tests cover error, explicit retry, cancellation and superseded replies. Actual handler fixture verifies Escape calls cancellation once | Interactive browser and approved AI provider behavior |
| Answer, submit and review score | ModuleView.tsx and tests/module-draft-actions.test.mjs. Existing local regressions verify answer selection, submission, close and fresh reopen. The score has a status region | Actual keyboard tab order, focus after submit, score announcement and layout |
| Close, reopen or navigate with a draft | Handler tests confirmed focus restoration call and preserved existing lab draft. Prepared desktop and phone browser spec covers keyboard and draft navigation | Real browser focus return, account/route transitions and signed-in end-to-end acceptance |
| Complete module and reopen saved results | Existing progress and submission workflows retain separate acceptance evidence. The practice score is temporary | Live learning progress and instructor workflows |

The new regression failed on earlier source and passed on the current handlers. Seventeen handler and 23 service checks passed. TypeScript and the full frontend/server build passed. The local preview served matching HTML, CSS and JavaScript bytes. Browser scripts passed syntax only. No design comparison was available.
