# ShqipOps instructor AI feedback — source and local acceptance evidence

20 November 2026. Batch scheduled-shqipops-ai-note-e6d7da1505c94331b33ada1da6bb02af. HOLD: complete signed-in browser journey and accessibility acceptance remain open.

## Defects and bounded corrections

- P1: stale/exited Auto-Draft callbacks started work; overlapping or late AI responses overwrote newer manual feedback. Current rendered view is consumed before dispatch, one AbortController owns the pending request, and note edit/review switch/Cancel/reload/exit revoke it. Old responses and finalizers cannot update a newer attempt. Review writes check the synchronous AI owner as well as rendered pending state.
- P2: HTTP failure or malformed AI payload could replace retained feedback or fail without visible guidance. Require successful HTTP and the existing server's finite 0–100 score, approved/needs_revision status, nonempty text, and final note length <=10,000. Controlled failure retains the note and provides explicit retry. AI output remains a draft, never an automatic approval.

## Intended complete journey and evidence boundaries

| Step | Actual source/design reference | Observed evidence and open gates |
|---|---|---|
| Entry/sign-in/register/consent/role | src/contexts/AuthContext.tsx; src/services/authSession.ts; previous journey reports | Prior account/source evidence retained; no new real identity/cookie/role/consent/browser execution. No accessible Figma reference recorded; no design comparison claimed. |
| Learner task/revision → instructor list | src/pages/ModuleView.tsx; server/learningInput.ts; server.ts; tests/learning-flow.test.mjs | Existing seven learning-flow groups rerun PASS, including transaction rollback, student permission denial and latest/owner isolation. Empty/search/list loading and failed competing GET recovery remain runtime/source follow-up gates. |
| Start review and manual note | src/pages/AdminDashboard.tsx; tests/admin-review-recovery.test.mjs | Actual component handlers run with hook/transport doubles; stale rendered entry rejected; current manual review/conflict/reload regression retained. |
| AI loading/duplicate/edit/cancel | Same AdminDashboard and local test | Two new groups reproduce failures in prior source and pass final source. Synchronous duplicate consumes once; manual edit aborts old signal; old response/finalizer preserves newer input and pending retry; Cancel then reopen preserves prior note. Abort is local ownership, not proof of server cancellation or quota reversal. |
| AI error/retry/result | src/services/geminiService.ts reviewSubmission schema; same AdminDashboard/tests | HTTP503, score out of range, invalid status, object feedback and oversized final note retain manual note. Explicit valid fixture retry applies exact formatted feedback and clears error. No provider call made. Transport/JSON exceptions share controlled catch; not every failure subtype separately executed. |
| Approve/reject/save/reload/history | server.ts; tests/learning-flow.test.mjs; four existing Admin handler groups | Local seven learning groups plus four prior handler groups PASS; pending manual review serializes writes; conflict retains note; explicit GET without replay. Complete mounted UI/server integration and competing review policy remain open. |
| Exit/reopen/back-forward/account/logout | Admin cleanup; AuthContext and existing session reports | Deferred AI success after cleanup yields zero late state updates; retained exited action starts zero requests. Actual router/back-forward/account-change/logout acceptance open. Component lifetime does not replace an auth lease or server authorization. |
| Desktop/phone/keyboard/screen reader/touch | tests/admin-review-browser.spec.mjs 1280/390; existing JSX classes/alert | Expanded browser companion syntax PASS only. No visual screenshots, focus/keyboard/screen-reader/touch/layout acceptance executed; feedback label association remains an existing accessibility review gate. |
| Final release | Existing delivery dashboard and per-app handoff | All ten HOLD; no deployment, percentage or guaranteed November30 launch. Mobile/native gates remain mandatory for mobile apps. |

## Checks actually run

1. Final six actual AdminDashboard handler groups plus seven existing learning-flow groups: 13 distinct groups PASS. Two new groups fail prior source and pass final source. An initial prior-source probe awaited an unowned deferred callback; interrupted and test corrected before the complete recorded fail-before run (4 PASS/2 FAIL).
2. npm run lint: TypeScript PASS. npm run build: Vite frontend and bundled Node server PASS; existing >500kB chunk warning remains.
3. node --check tests/admin-review-browser.spec.mjs: PASS; browser NOT run. No unchanged Chromium/native probes.
4. Existing dashboard/preview/provenance checks are recorded separately in this batch receipt; they do not establish browser/native acceptance.

## Hëna handoff retained

Read current DELIVERY_NATIVE_DAY_DELETE_ACCEPTANCE.md and latest receipt scheduled-hena-native-83b9e967c6d94cac90e5af47066c7317: 55 receipt sources; five prepared Room instrumentation cases NOT RUN. Kotlin/KSP/Room/Compose build and actual native-device/save/delete/privacy/clinical gates unchanged. No Hëna edits, build or repeated toolchain probe this pass; progressed authorized independent ShqipOps work.

EUR0 new spending. No external AI/provider/live payment, dependencies, credentials/access, push, merge or deployment changes. Planned next: DeepBuild existing saved application/artifact recovery and account-transition source review; actual Firebase/browser/OS/provider/privacy gates retained without unchanged probes.
