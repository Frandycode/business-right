# BusinessRight — Phase 2: Direct report intake (staging only)

This branch contains a **server-side intake implementation and D1 schema**, NOT a production-ready submission portal. It is deliberately not connected to \`wrangler.jsonc\` or the public form until infrastructure, privacy policy, moderator authentication and staging tests are in place. The existing email-draft reporting flow remains the only active flow in PR #6.

## Dependencies (operator provisions in Cloudflare)
- D1 database for submissions (a **separate staging database first**). Binding \`REPORTS_DB\`; apply \`db/migrations/0001_report_intake.sql\`.
- Turnstile widget restricted to the intended hostname, action \`businessright_report\`. Configure \`TURNSTILE_SECRET\` as a Worker secret; **never commit it**. The public widget site key will be placed into the eventual frontend.
- Worker Rate Limiting binding named \`REPORTS_RATE_LIMITER\`. Configure conservative limits, understand enforcement is approximate by Cloudflare location.
- Worker environment: \`REPORTS_EXPECTED_ORIGIN=https://businessright.app\`; \`REPORTS_EXPECTED_HOSTNAME=businessright.app\`.
- Worker assets binding \`ASSETS\` so the existing static site continues serving normally.
- Cloudflare production deployment must not be changed until staging verification succeeds.

## POST /api/reports
JSON input: \`type\`, \`page\`, \`section\`, \`jurisdiction\`, \`problem\`, \`correction\`, \`source\`, \`language\`, \`turnstileToken\`. All optional text fields default empty. Server rejects unrecognized type, invalid canonical page URL, unsupported protocol, missing problem, oversized payload, failed rate limit, missing binding or failed Turnstile verification. Do not log request bodies or tokens. Server returns \`201 {"id":"<opaque UUID>","status":"received"}\` **only after a successful D1 insert**; no public endpoint reads submissions.

The server checks the Turnstile Siteverify result including expected hostname and widget action. Origin validation alone is not authentication. No status claim is shown to visitors until a real \`201\` response is received.

## Still required before any merge to production
- Wire the Worker \`main\` entrypoint and all bindings into a **staging-only** Wrangler configuration, test with staging D1 and Turnstile testing keys.
- Independently test API success and failure paths, size/abuse validation, D1 failures, duplicate/spam behavior and offline resilience.
- Implement private moderator authentication and authorization (e.g. Cloudflare Access with verified identity), status transitions and immutable audit entries; no public admin API until authenticated.
- Establish data retention and deletion policy; update visitor privacy text to disclose server storage and optional opt-in contact information.
- Implement bilingual frontend direct submission behind a feature gate. The existing email draft is fallback during rollout.
- Confirm Cloudflare resource IDs, Worker deployment target, domain and rollback process.
- Keep source text and citations in report record private until independently verified; never auto-publish contributed business advice.

## Docs
- https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
- https://developers.cloudflare.com/d1/
- https://developers.cloudflare.com/workers/wrangler/configuration/
