# ShqipOps existing module terminal lifecycle — 15 November 2026

Module/navigation source review identified the existing Terminal component as an uncovered request path. No new terminal/server/provider feature or extra controller/automation was created; component now reuses existing createModuleAiSlot ownership. No specific accessible Figma reference recorded; actual source reviewed, no screenshot/design comparison.

P1 corrected: HTTP errors/missing output could append a command to lab evidence as if simulation succeeded; overlapping commands shared mutable input and stale initial history. Terminal now serializes pending input, clears the captured line before await, uses latest bounded successful history and validates HTTP/JSON/output receipts. Only confirmed simulator responses append output/command evidence. Empty string is a valid successful no-output response; missing/nonstring/oversized output fails visibly with explicit next-command retry. This is simulated generated text, never verified OS command execution.

P1 corrected: navigation/unmount could write late results into disposed xterm and module state. Current mounted request ownership is checked across awaits; exit aborts both simulator and explanation slots, disposes input subscription and prevents late terminal writes/callbacks. Explicit Cancel command request invalidates pending ownership and offers truthful warning that accepted server work may already have occurred. New commands cannot be unlocked or replaced by an old finalizer. Local input capped4000 characters, history20 entries and transmitted context last3 bounded entries.

P2 corrected: explanation requests lacked HTTP/schema checks, duplicate guard or close/language/new-command context ownership. Existing shared slot now validates nonempty bounded explanation, rejects stale scope, cancels on close/exit/context change and presents visible failure/explicit retry. Simulator disclosure, named explanation dialog/close and pending/cancel/error notices added.

## Journey review and evidence

| Step | Source/design references and observed behavior | Executed evidence / open acceptance |
|---|---|---|
| Sign-in/role/module entry | AuthContext/ProtectedRoute/ModuleDraftContext; account-role scope and module-keyed content retained | Prior auth/draft/learning regressions executed locally; actual cookie/account/role/back-forward/browser acceptance OPEN |
| Learning/draft/saved reload | ModuleView + learningLifecycle/moduleDrafts; retained page-session drafts, explicit restore/discard and uncertain-save reload | Existing32 draft/auth/learning groups PASS; real mounted effects/navigation/reload/server acceptance OPEN |
| Simulator command | Actual Terminal +moduleAi: one pending command, validated output, current history, cancel/error/retry |6 new schema/actual-component handler groups with hook/xterm/transport doubles +10 existing shared tool groups PASS; no actual xterm rendering/device/network/provider execution |
| Explanation/close/exit | Actual Terminal reuses optional slot; bounded receipt, named dialog and explicit retry, language/new-command context and exit cancellation | Actual close/abort/late result and generic context/duplicate/HTTP/schema slot cases PASS; real focus/Escape/keyboard/screen-reader acceptance OPEN |
| Lab submission/chat/payment/final | Existing module handlers/server guards untouched | Prior sources/receipts referenced; complete customer instructor/payment/provider/history/export/device acceptance remains OPEN |

48 targeted groups PASS total:16 terminal/shared optional-tool groups +32 module drafts/auth session/learning lifecycle regressions. Component handler tests execute actual Terminal code with minimal hook/xterm/transport doubles; no React renderer, visual/a11y or OS execution claim. Full TypeScript and frontend/server build recorded in receipt. Prepared actual-terminal desktop1280×900/phone390×844 fixture and Playwright script cover failure/no evidence → explicit successful command → latest history → explanation close, plus cancel/exit/reopen. Fixture compilation and script syntax only, NOT browser executed.

Static observations: simulator warning, command status/error/cancel and named explanation dialog/close/retry are present. Actual xterm keyboard/IME/paste, accessibility, large text/contrast/touch/phone layout, focus lifecycle and full module navigation remain OPEN. Lab output remains volatile/bounded by existing draft policy; browser refresh clears page-session drafts. Client abort cannot recall accepted provider/server work or establish billing stopped. No unchanged Chromium/device probes or Figma comparison.

No provider calls/live payments/customer writes/new spending/dependencies/credentials/IAM/push/merge/deploy. All10 apps HOLD. Next planned: FB Transcriber existing input/history/clear account-session source readiness review; reuse unchanged evidence and keep provider/OS acceptance gated.
