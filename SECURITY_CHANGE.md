# Authentication and payment verification patch

Prepared against upstream commit `700e737fd5cba38bf0e15a3d5c511adda3b0971a`.

Login now rejects unknown users and incorrect passwords without modifying accounts.
Registration creates a student without contributor access. Email text no longer
grants administrative privileges during registration, login, or startup. Existing
roles are preserved and must be reviewed separately by the owner, since accounts
may already have been affected by the original behavior.

The server requires a configured JWT_SECRET of at least 32 characters. Use a
cryptographically random value through the deployment's secret manager. Rotating
it invalidates existing sessions. No live secret was created or changed here.

Stripe webhooks retain the original request bytes and verify the signature with
STRIPE_WEBHOOK_SECRET. Contributor access requires a signed completed Checkout
session in payment mode with paid status. Repeating that update is idempotent.
Missing payment configuration returns 503 rather than unlocking access. The
checkout route currently accepts cards only; delayed payment methods are outside
this patch.

Chat submission now checks that a supplied session belongs to both the caller and
the requested module before renaming it, inserting history, or invoking AI.
Unknown and foreign sessions return the same 404 response. Malformed chat input
returns 400. An HTTP regression reproduces the original unauthorized 200 response
and verifies the fix leaves foreign session titles and history unchanged, while
allowing the owner to continue chatting with the local offline response.

Run `npm run lint` and `npm run test:security`. The regression tests launch the
production server against temporary SQLite databases, use fake local Stripe
configuration and signed local fixtures, and make no payment or AI requests.

The health endpoint no longer sends a Gemini generation request. It reports
`aiConfigured` and `aiVerified: false`; the diagnostics screen distinguishes key
configuration from provider connectivity. Health status still includes the
existing database and basic source-content checks. Source-content checks can
fail in a deployment containing only build output; this patch does not redefine
that check as proof of production readiness.

This patch has not been pushed or deployed. Before release, configure secrets and
review existing administrators, contributor grants and potentially compromised
accounts. This is a targeted patch, not full release approval: email verification,
login throttling, AI quotas, checkout URL validation and broader authorization
review remain separate work.
