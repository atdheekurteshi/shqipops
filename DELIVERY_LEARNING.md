# ShqipOps — learning save/reload milestone

12 November 2026 (Vienna). Local source/build work; no deployment.

Module restore now resets the prior module's progress, submission, draft/terminal,
chat and cached quiz state. Progress/submission reads validate their envelopes and
run independently of chat restore. Late reads/writes from a prior module are
ignored. Failed restore blocks learning writes behind explicit reload. The newest
submission is selected deterministically by ID; empty progress restores false.

Completion changes only after an HTTP-success + success:true save acknowledgment.
Failed/uncertain saves preserve the prior saved display and require reload before
retry; rewards do not fire for a failed save. Submission drafts remain on failure.
The current client sends a stable request ID for retries of the same payload;
server deduplication is scoped to user/request ID and returns the original row.
Conflicting payload reuse returns409. Successful saves return the submission
receipt directly. Legacy clients omitting request_id remain compatible and do
not receive deduplication; multiple intentionally distinct attempts are retained.

Server writes validate canonical curriculum module IDs, strict completion booleans,
bounded work fields and a GitHub repository URL. Submission listing is newest
first and account-scoped. Instructor review accepts only approved/rejected,
returns404 for a missing row, and commits approval + completion in one transaction.
A forced progress-write failure proves the review is rolled back. Rejection does
not erase a learner's independently recorded self-completion; self-completion
and instructor assessment remain distinct concepts. Certificate/training-content
claims still need acceptance review.

Evidence:26 offline/local-HTTP groups PASS:7 new learning groups +8 AI-budget,
6 payment and5 security groups. New tests run the normal built server against
temporary SQLite/accounts with AI/payments disabled, covering progress reset,
process restart, owner isolation, duplicate/conflicting retry, latest selection,
fresh login after review, input rejection, rollback and malformed/failed client
responses. Final TypeScript, frontend/server build and diff checks PASS.
Desktop/phone completion-failure → reload → retry scripts compile only; no
unchanged Chromium launch. No real accounts/roles, provider/payment calls or live
data were changed. Elevated roles exist only in temporary test fixtures.

Limits: actual browser/device, accessibility, multi-tab behavior, full assessment/
certificate integrity, uploaded repository content and operating acceptance remain
open. Legacy malformed records are preserved and may block restore pending an
explicit repair procedure; no live cleanup or migration was performed. An unknown
save can be reconciled by read; persistent client request IDs across a browser
restart are not implemented. No push, merge or deployment.

Next: DeepBuild CV intake/parsing → ranked-results journey with local fixtures.
