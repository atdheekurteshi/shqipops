# Load test

Starts a private copy of the app with a filled database and plays learners against it. It never contacts the live
site, Google, Stripe or a mail server: AI answers come from a stand-in that waits 1.5 seconds. Linux only.

```sh
npm run build
npm run loadtest -- --users 100,1000,5000 --accounts 100000
node loadtest/queries.mjs <database file>   # times each database lookup alone
```

A stage passes when 95% of requests (AI answers aside) take under 1 second, fewer than 1% fail, and `/healthz`
always answers within 5 seconds, which is Render's limit. The test stops at the first stage that fails.

| Option | Meaning |
| --- | --- |
| `--users` | Learners active at the same time, one stage per number |
| `--accounts` | Accounts already in the database. The filled file is reused; delete `shqipops-loadtest` in the temp folder after changing the tables |
| `--think` | Average seconds between two actions of one learner (30) |
| `--mix` | What they do, such as `logIn=1` for a login rush. The default is in `run.mjs` |
| `--wrap` | A command that starts the server with limits, such as `systemd-run --scope -q -p CPUQuota=50% -p MemoryMax=512M` |
| `--processes`, `--workers` | Server processes on one database, and threads that play the learners |
| `--keep-going`, `--json` | Continue after a failed stage, and save the results |

Give the server fewer processors than the machine has: the simulated learners need some too.
The share of each action and the 30 seconds are assumptions. Replace them once there are real visitors.

## Results, 28 December 2026

Measured on a 2.1 GHz Xeon with Node 22, everyday mix, 30 seconds between actions.

| Server | Accounts | Before | After |
| --- | --- | --- | --- |
| 0.5 CPU, 512 MB | 10,000 | 1,000 pass, 3,000 fail | not repeated on the final version |
| 0.5 CPU, 512 MB | 1,000,000 | 100 fail | 4,000 pass, 5,000 fail |
| 1 CPU, 2 GB | 1,000,000 | not measured | 10,000 pass, 12,000 fail, 100,000 fail (typical wait 29 seconds) |
| 2 processes, no CPU limit (1.7 used) | 100,000 | not measured | 20,000 pass |

Logins alone: about 6 per second on 0.5 CPU and 13 on 1 CPU. More than that are told to try again, and the rest of
the app keeps answering. Larger numbers than these are estimates, not measurements.
