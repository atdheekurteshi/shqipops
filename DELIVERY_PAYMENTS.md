# ShqipOps — verified payment confirmation

12 November 2026 (Vienna). Source/build milestone; no payment/provider calls.

Checkout now uses APP_ORIGIN (a canonical HTTPS origin, or HTTP localhost for
local testing), never an arbitrary request Origin for return URLs. Missing
origin/payment/webhook configuration returns503 before contacting Stripe; a
conflicting supplied Origin returns403. The existing price remains1900 USD cents.
Checkout results must point to checkout.stripe.com. A returned Checkout session
is recorded in SQLite with owner, expected amount/currency and pending status
before its URL is returned. No real checkout was created in this batch.

A signature-verified paid Checkout event must match that app-created receipt's
session, owner, amount, currency and payment mode. Receipt confirmation and the
contributor update commit in one transaction; replay does not grant again.
An unknown signed paid session returns503 rather than acknowledging the event,
allowing webhook retry if delivery preceded the local Checkout record. Unpaid or
mismatched events never grant access. The authenticated receipt endpoint is
owner-scoped and local-only, with identical missing/foreign404 responses.

The dashboard treats payment=success as a request to check the supplied receipt,
not proof of payment. Pending receipts show explicit recheck. Success is shown
only after a paid receipt and refreshed contributor account. No automatic payment
polling; no automatic checkout retry. Buttons suppress duplicate pending clicks.

Checks:11/11 offline/local-HTTP tests PASS:6 new payment groups +5 existing
security groups. Full TypeScript, Vite/frontend and server build, and diff
whitespace checks PASS. New journey starts the actual server route source with
only Checkout creation replaced by a local stub; it uses temporary SQLite,
real Stripe signature crypto, registered accounts and fresh login. No external
Stripe/AI traffic. Existing security tests use the normal built server.
Desktop/phone browser scripts compile only; no unchanged Chromium launch.

Before any authorized release: configure APP_ORIGIN in the deployment environment,
reconcile open pre-upgrade checkouts (there is no local receipt for them), and
review historical contributor/admin grants. No live database, account, secret,
IAM or environment configuration was changed. Unknown historical paid sessions
will request webhook retry until explicitly reconciled. Checkout creation that
succeeds remotely but fails local persistence also requires reconciliation.
Refund/dispute/revocation, expired-session cleanup and operational retry handling
remain open. Database/provider behavior, reverse proxy origin configuration,
actual Stripe checkout, browser interaction and release acceptance are unverified.

AI endpoints still lack persistent per-user quotas. This payment milestone does
not introduce a new rule restricting the existing free curriculum, nor establish
complete paid-feature entitlement enforcement. Progress/learning workflow and
provider-cost gates remain separate work. Nothing pushed, merged or deployed.
