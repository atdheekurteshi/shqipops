# ShqipOps — persistent AI attempt budget

12 November 2026 (Vienna). Local source/build milestone. No external AI request.

All six AI routes (chat, simulated terminal, explain, review, quiz, roadmap) now
share one SQLite reservation service. User and global UTC-day counters reserve
in one immediate transaction before provider work. Counts survive process restart;
denied, unauthenticated and invalid requests cannot consume an attempt. A failed
provider attempt stays counted because it may incur a charge. There are no role,
paid-member or new-account exceptions to the global cap. Observed database failure
fails closed. Counters are scoped to this shared SQLite file, not distributed
across independent databases.

Provider access defaults OFF. A future authorized environment must explicitly set
AI_ENABLED=true, a provider key and positive integer AI_DAILY_USER_LIMIT and
AI_DAILY_GLOBAL_LIMIT (1..100000). Missing, zero or malformed limits reject with503;
exhausted limits return429 and Retry-After to the next UTC day. No live values,
credentials, IAM, access or account grants were changed here. Test limits and
provider identifiers are local fixtures, not approved production budgets.

Bodies are structurally bounded at32768 serialized characters; route-specific
field/history limits also apply. Server tutor history is capped at8000 characters;
terminal sends a small bounded recent-history window. SDK calls request at most
2048 output tokens. Application code does not automatically retry. These are
application attempt and size limits, NOT a monetary/token-billing guarantee:
provider pricing, tokenization, SDK internal retries, concurrent in-flight work
and account-wide spending remain outside this counter. Approved live-resource
and cost verification is still required before enabling providers.

Synthetic success/approval/quiz fallbacks are removed. Empty or invalid review/
quiz results reject; a zero review score stays zero. Chat only persists its
user/assistant pair after a real answer and keeps drafts on quota/provider errors.
The dashboard exposes the signed-in user's usage and explicit refresh; it does
not expose global counters or call a provider. Other AI controls' error/retry UX,
terminal lifecycle and full browser acceptance remain open.

Evidence:19 offline/local-HTTP groups PASS (8 new AI budget groups +6 payment +5
security). Tests use temporary SQLite and an SDK substitute, exercising all six
actual Express routes, parallel multi-account requests, absent/invalid config,
malformed input, failure accounting, no fabricated approval/history, process
restart, UTC rollover and database reservation failure. TypeScript, full frontend/
server build and diff checks PASS. Desktop/phone browser scripts compile only;
Chromium launch is not retried in the unchanged environment. No provider calls,
real payments, live database migration, push, merge or deployment occurred.

Remaining: physical/browser/provider acceptance, approved production policy,
SDK/cancellation behavior, refund/dispute/payment reconciliation, and reliable
operating instructions. Existing learning/progress persistence is the next audit.
