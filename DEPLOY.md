# Deploying ShqipOps

The app ships as one Docker container with one disk mounted at `/data`, which holds the SQLite
database. [Litestream](https://litestream.io) runs in the same container and streams every database
change to an S3-compatible bucket. Any host that runs a container with a persistent disk works.
`render.yaml` sets it up on Render, the recommended host.

Run **one instance only**. SQLite has a single writer, and two instances writing to the same
backup path would corrupt the backup.

## Deploy on Render

1. Create a private bucket for backups, for example on Cloudflare R2, and an API token with read and
   write access to that bucket only. Keep it with a different provider than the app, so that losing
   one account does not lose both.
2. In Render, choose **New > Blueprint** and pick this repository. Render reads `render.yaml` and asks
   for the values below.
3. Open the app, register your account, then in the service's **Shell** tab run:
   `node dist/scripts/set-admin.cjs you@example.com`
4. In Stripe, add a webhook to `https://<your domain>/api/webhook` for `checkout.session.completed` and
   `checkout.session.async_payment_succeeded`. Put its signing secret in `STRIPE_WEBHOOK_SECRET`.
5. In the **Shell** tab run `check-backup.sh`. It must print `Backup OK`.
6. Check the login rate limit: enter a wrong password 11 times on one network until it says "Too many
   attempts", then log in from another network, such as a phone on mobile data. If that is blocked too,
   `TRUST_PROXY` is wrong for the host.

| Variable | Value |
| --- | --- |
| `JWT_SECRET` | Random, at least 32 characters. Render generates it. Changing it logs everyone out. |
| `APP_ORIGIN` | Public address with no path, such as `https://shqipops.com`. Checkout is off without it. |
| `TRUST_PROXY` | Number of proxies in front of the app: 3 on Render, 1 behind a single Nginx or Caddy |
| `SMTP_URL`, `MAIL_FROM` | Email for password resets, from any email provider: `smtps://user:password@host:465` and `ShqipOps <no-reply@your-domain>`. Percent-encode special characters in the password. |
| `GEMINI_API_KEY`, `AI_ENABLED` | AI features. Off unless `AI_ENABLED` is `true` and both limits below are set. |
| `AI_DAILY_USER_LIMIT`, `AI_DAILY_GLOBAL_LIMIT` | AI requests allowed per day for one user and for everyone together, such as `30` and `500`. This caps requests, not money, so also set a budget alert with Google. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Payments. Checkout is off unless both and `APP_ORIGIN` are set. |
| `BACKUP_BUCKET` | Bucket name. **Without it nothing is backed up**, and the log says so at startup. |
| `BACKUP_ENDPOINT` | R2: `https://<account id>.r2.cloudflarestorage.com`. Leave empty for AWS S3. |
| `BACKUP_REGION` | `auto` for R2, otherwise the bucket's region |
| `BACKUP_ACCESS_KEY_ID`, `BACKUP_SECRET_ACCESS_KEY` | The bucket's API token |
| `BACKUP_PATH` | Optional folder in the bucket, default `shqipops`. Use another one for a staging copy. |

Deploys stop the old container before starting the new one, so the site is down for a few seconds.

## How many people it can serve

Measured with `npm run loadtest` (see `loadtest/README.md`), with one action per person every 30 seconds:
about 4,000 people at the same time on 0.5 CPU and 10,000 on 1 CPU. In Render, turn on **edge caching** for the
service so that the app's files are served without using the server. Logins are the most expensive step: about 6
per second on 0.5 CPU and 13 on 1 CPU.

`AUTH_RATE_LIMIT` (default 10) is how many logins, and how many sign-ups, one network may try in 15 minutes. A class
that shares one Wi-Fi counts as one network, so raise it before a class signs up together.

More than one server needs a shared database (such as Postgres) instead of SQLite.

## Any other host

```sh
docker build -t shqipops .
docker run -d --name shqipops --restart unless-stopped --stop-timeout 30 \
  -p 127.0.0.1:3000:3000 -v shqipops-data:/data --env-file production.env shqipops
```

Put a reverse proxy with HTTPS in front. Login cookies are only sent over HTTPS.

## Before the public launch

- Fill in `src/data/operator.ts` (legal name, address, contact email, governing law). Until then the terms,
  privacy, cookie and refund pages show a draft notice. Have a lawyer review the texts in `src/data/legal.ts`.
- Turn on billing for the Gemini key. Google requires its paid service for apps offered in the EU, the UK or
  Switzerland, and the privacy policy says that ShqipOps uses it.
- Request a password reset for your own account and check that the email arrives.

## Someone forgot their password

They use **Forgot your password?** on the login page. If email is not set up, or the message does not arrive,
run `node dist/scripts/reset-link.cjs user@example.com` in the **Shell** tab. It prints a link that works once,
for one hour. Send it only after you have checked that the person owns the account.

## Backups

- Changes reach the bucket within about 10 seconds, and the last ones are sent at shutdown.
- A full copy is made every day. Copies and the changes between them are kept for 30 days.
- Run `check-backup.sh` in the container monthly and before risky changes. It restores the backup to a
  temporary file, checks its integrity, and prints how many users it holds. It does not touch live data.
- `sync error` lines in the log mean the bucket cannot be reached. The app keeps running, but
  changes are not being backed up.

### The disk or host is lost

Start the container with an empty disk and the same `BACKUP_*` values. It restores the latest backup
before the app starts. If the bucket cannot be reached, it refuses to start instead of starting empty.

### Data was deleted or damaged by mistake

Set `RESTORE_TIMESTAMP` to a moment before the mistake, in UTC, such as `2026-12-23T13:00:00Z`, and
restart. Everything written after that moment is rolled back.

- It is applied once per timestamp. Remove the variable afterwards.
- The replaced database stays on the disk as `shqipops.db.before-restore-*`. Delete it when you no
  longer need it.
- Accounts that people deleted after that moment come back. Delete them again.
- Precision is seconds for the last few minutes, and up to about an hour for older moments.
