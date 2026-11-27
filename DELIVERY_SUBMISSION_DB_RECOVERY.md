# ShqipOps — submission transaction failure and explicit recovery

22 November 2026; batch5986ee20. Actual previously built local server, HTTP/JWT/SQLite, actual learning controller/state decoder and in-page draft vault. One new full recovery group; no product defect found or application/configuration changed. Synthetic users/database only, external AI/payment disabled by existing harness. No live identity/access change. This executes the local backend journey, not React/browser/customer-provider acceptance.

Hëna handoff reviewed first: DELIVERY_NATIVE_DAY_DELETE_ACCEPTANCE.md still records prepared Room/Compose tests, not compiled/executed Kotlin/device evidence. Existing toolchain/device prerequisites reused without probing or source changes; proceeded to next authorized app as instructed. Hëna stays HOLD.

| Journey | Source/reference | Observed evidence / remaining gate |
|---|---|---|
| Entry/account/module/draft | server.ts; learningLifecycle.ts; moduleDrafts.ts; learning-process-reopen.test.mjs | Synthetic local accounts register through real HTTP/JWT; actual vault retains reviewed module URL/explanation/output and stable request identity. Vault only lasts page session; this is server restart, not browser reload durability. |
| Submit/database failure | New fixture_abort_retry_record trigger in UUID synthetic DB | Trigger aborts INSERT into submission_requests after submission INSERT. Real transaction returns503; controller does not publish a confirmed receipt and requires reload. Safe guidance contains no SQL/trigger detail. |
| Rollback/retained draft | Same group | Exact draft/attempt preserved; immediate retry rejected without new HTTP request. Cold server reopen has zero submissions and zero retry records, proving this injected failure rolled back both rows. Not arbitrary disk/OS crash or concurrency proof. |
| Explicit recovery/retry | Actual controller against reopened server | Test-only trigger removed; explicit reload then same payload retry commits once. Receipt matches explanation/URL/output; draft stays until explicitly cleared. No provider request or paid resource. |
| Cold reopen/idempotent replay/account change | New group and existing affected file | Another server reopen restores receipt; other synthetic account sees none; same retry ID/payload returns same submission ID. Exactly one submission and one retry record. Existing file also covers changed payload, instructor rejection/revision/approval, approval rollback and account separation. |
| History/navigation/error/cancellation | Existing ModuleView/controller reports and affected server file | Actual server/state reads/retry executed; ModuleView React render/navigation/edit/withdrawal/cancel/back/forward rely on prior source/hook evidence. No browser acceptance or account UI claim. |
| Final action/design/accessibility | Actual app/source/preview and prepared browser companions | Saved submission is not instructor approval or a certificate. No new desktop/phone rendered/design/Figma/keyboard/screen-reader/touch check. Live identity/payment/provider/full customer gates open. |

Checks: focused new group PASS; full affected server file totals recorded in receipt/log. Prior TypeScript/full Vite+server build reused because application/config unchanged; actual server bundle hash recorded. No unchanged build/browser/native prerequisite probes. Prior UI/controller suites not count-added. Dashboard/provenance recorded separately.

No new dependencies, providers/paid services, external writes, access/credentials/IAM changes, merge/deploy. All ten HOLD/zero accepted releases. Planned next: DeepBuild existing saved application/artifact recovery/account-transition review; real Firebase/browser/OS/provider/privacy gates retained.
