# ShqipOps practice quiz retry and reopen

26 November 2026

**P2 fixed.** A queued Retry could reopen a practice quiz after the learner closed it or dispatch a request in a later visit. The opener can now act once from the current closed view. Retry can act once from the current open error view. Close still cancels the active request and the native dialog restores focus to the opener.

| Journey step | Source and observed evidence | Open acceptance |
|---|---|---|
| Sign in, open a module and restore or discard a lab draft | Existing authentication and module draft logic. Prior receipts cover the draft flow. The 19 module-handler checks include draft cases. | Signed-in account, role change and logout, draft reload and back/forward in a browser. |
| Open the quiz, load questions and show a failed request | `src/pages/ModuleView.tsx` and `src/services/moduleAi.ts`. Handler and service fixtures confirmed bounded dispatch, failure and explicit recovery. Prepared browser fixture includes the keyboard opener. | Real desktop and phone layout, touch, initial focus, and approved provider response. |
| Close on an error, reopen explicitly, retry and cancel | `tests/module-draft-actions.test.mjs`. Both new cases failed against the previous checkpoint. Current handlers reject a queued opener, a queued Retry after close and an old Retry after a new error. A current retry dispatches once. `tests/module-ai-browser.spec.mjs` prepares Escape, focus restoration, explicit keyboard reopening and request counting using mocked responses. | Browser script parsed. Actual focus return, key handling, alert announcement, touch, cancellation and event ordering remain unverified. |
| Answer, submit and read the score | `src/pages/ModuleView.tsx`. Existing handler checks and the new successful retry case confirmed questions and the initial disabled Submit state. Practice score is temporary. | Keyboard and screen-reader use, phone layout and real response flow. |
| Close, navigate and reopen saved learning work | Existing draft recovery, progress and submission receipts apply. No new persisted practice-score behavior. | Back/forward, refresh, account change and the signed-in saved-learning journey including instructor review. |

19 module handler and 23 service tests passed. TypeScript and the Vite frontend and esbuild server builds passed with an existing 996 kB main-script warning. Loopback served the exact frontend HTML, JS and CSS bytes. The preview API returned HTTP 503 with providers disabled. No Figma comparison or browser, device or live provider acceptance was performed.
