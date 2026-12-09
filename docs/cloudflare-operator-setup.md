# BusinessRight — Cloudflare operator setup for direct submissions

**Do not deploy PR #8 to production yet.** The existing production Worker is `business-right` serving `businessright.app`. The separate old domain is unrelated. PR #6 adds an email-draft reporting form and has its own release gates.

## Step 1 — Verify renamed GitHub repository connection

Cloudflare Dashboard → Workers & Pages → `business-right` → Settings → Builds: verify that the linked GitHub repository is `Frandycode/business-right` and production branch is `main`. If the old slug persists, update the GitHub connection and confirm deploy previews work. Do not create a replacement Worker.

## Step 2 — Create staging resources (not production)

Create **D1 database** `businessright-reports-staging` in Cloudflare. Record its **database ID** in a private configuration location; do not post it in public issues. Create a distinct `businessright-reports-production` database only after staging passes and the data retention policy has been approved.

Use D1 migrations in numerical order:
- `db/migrations/0001_report_intake.sql`: private reports and report status audit events.

Create a **Turnstile widget** for the staging hostname; use a dedicated widget for production later. Configure server-side verification with `TURNSTILE_SECRET` stored in Cloudflare's encrypted Worker secrets, not checked into Git. Expected Turnstile action: `businessright_report`. The public site key is safe to expose to the frontend once direct submission is enabled; the secret is not.

Configure the Workers **Rate Limiting** binding `REPORTS_RATE_LIMITER` with conservative limits and account for rate limits being approximate and scoped to Cloudflare locations. The API rejects requests if rate limiting is unavailable.

## Step 3 — Protect moderator access

In Cloudflare Zero Trust → Access → Applications, create a **self-hosted Access application** protecting the staging moderator dashboard `/admin/reports/*` and moderator APIs `/api/admin/*`. Allow only named trusted reviewers; require your configured MFA policy. Make sure all alternate Worker domains (including workers.dev / preview routes) cannot bypass this policy. The Worker also independently validates the Cloudflare Access JWT signature, issuer, audience and an explicit email allowlist.

Private moderator configuration (staging):
- `ACCESS_TEAM_DOMAIN`: your Cloudflare Access team hostname, e.g. `example.cloudflareaccess.com` (not a full URL).
- `ACCESS_APP_AUD`: Audience tag for the Access application.
- `REPORT_MODERATOR_EMAILS`: comma-separated reviewer email addresses. Use the smallest necessary list and confirm each reviewer is allowed by the Access application.
- `REPORTS_EXPECTED_ORIGIN`: the exact deployed staging origin, e.g. `https://staging.example.invalid` until configured.
- `REPORTS_EXPECTED_HOSTNAME`: exact staging host for Turnstile validation.

For production, expected origin and hostname become `https://businessright.app` and `businessright.app`, but **only at cutover**.

## Step 4 — Staging Worker bindings

Prepare a **separate staging Wrangler configuration** containing:
- an entrypoint `main: "./server/report-worker.mjs"`;
- the existing static assets under `./public` with binding `ASSETS`;
- D1 binding `REPORTS_DB` to **staging** database ID;
- rate limiting binding `REPORTS_RATE_LIMITER`;
- environment values listed above;
- encrypted Worker secret `TURNSTILE_SECRET`.

Do not add these bindings to the production `wrangler.jsonc` until all tests, security review, and data policy are complete. A Worker with missing bindings fails closed for private APIs.

## Step 5 — Staging acceptance

Verify each outcome independently:
- Anonymous user is denied `/admin/reports/` and all `/api/admin/*` calls.
- JWT with wrong signature, issuer, audience, expiry or moderator email is denied.
- Protected reviewer can list reports, inspect them, add evidence and change status.
- Verification and approval require different reviewers.
- Status history persists for each transition and rejects stale/conflicting changes.
- Malformed, large, duplicate and abusive submissions cannot bypass controls.
- Turnstile is verified server side and a successful receipt is returned only after D1 writes.
- Anonymous report text is not indexed, logged into analytics, or publicly queryable.
- English/Spanish UI and fallback work. Mobile, keyboard, and WCAG checks pass.
- Retention, deletion, incident response and rollback procedures are documented.

**Do not collect live reports until the user-facing privacy notice and retention rules are approved.**

## Privacy decisions still requiring owner approval

Suggested starting policy (not enacted): delete or anonymize closed reports after 180 days except necessary minimal audit information; review untouched reports after 90 days. Never collect names or email addresses by default. Optional notifications require a separate consent flow and a secure way to prove control of the contact address.

## Useful source documentation

- Cloudflare D1: https://developers.cloudflare.com/d1/
- Workers Rate Limiting: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
- Turnstile server-side validation: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- Cloudflare Access JWT validation: https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
