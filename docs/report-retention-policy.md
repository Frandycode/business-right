# BusinessRight report submission — retention and privacy operating policy

**Policy accepted for initial staging design on 2026-12-09.** These controls are not yet active on the live site. Operational verification is mandatory before collecting live visitor reports.

## Data collection and purpose
Only store report type, affected BusinessRight page, optional topic/jurisdiction, issue description, suggested correction, optional official source URL, selected language, an opaque receipt ID, timestamps, and authorized moderator activity. Do not request visitor name, email, phone, address, or uploaded documents. Do not store raw IP addresses, Turnstile challenge tokens, authentication JWTs, or report bodies in analytics/logs. The Cloudflare rate limiting binding uses a temporary network key to throttle submissions; it must not write that key into D1.

Do not infer consent to notifications or create a notification address from other account data.

## Retention schedule
- **Open reports:** triage as they arrive; flag reports untouched for **90 days** for an overdue review. Avoid automatic disposal of unreviewed accuracy reports without a separate decision.
- **Closed reports:** remove or irreversibly anonymize personal or visitor-origin content **180 days after closure** unless an applicable legal hold or documented operational exception requires retention. Closed means status `published`, `duplicate` or `rejected`.
- **Audit history:** retain only the minimum needed to prove reviewer actions and track correction provenance; apply the same deletion/anonymization schedule to any event text that contains visitor information.
- **Access:** reviewers have least privilege; no public report detail/search endpoints. Only named authorized moderators can see submissions.
- **Backups:** document Cloudflare D1 restore/backup handling, and account for backup expiration separately. Never promise deletion from a backup unless verified.
- **Incidents:** suspend intake on suspected abuse, leak or unauthorized access; preserve only necessary evidence and investigate in a private channel.

## Publication standards
Submission does not equal verification. BusinessRight never automatically edits regulatory guidance from a report. A factual reviewer checks the responsible official agency, jurisdiction, effective date and exceptions. A **different** approved reviewer authorizes publication. A developer then submits a PR with tests. A report becomes `published` only after the related PR is merged and its deployment verified.

## Visitor-facing notice (for direct-submit form; NOT yet deployed)

> You can report information you believe is incorrect or outdated without creating an account. BusinessRight will store the information you submit so our authorized reviewers can evaluate it. Please do not include private or sensitive personal information. Reports are not published automatically. We may retain open reports for review and remove or anonymize closed reports after 180 days, except when a documented legal or operational reason requires longer retention. We do not require your name or email address. The form uses anti-spam protection. Contact the site maintainers to request deletion of an inappropriate submission.

This notice is a **draft** for review, not proof that all controls are operational. Before enabling direct submissions, confirm the actual processor/security, deletion path, data access, abuse prevention and any legal obligations.

## Next implementation tasks
1. Add a private moderation export/deletion process with least privilege and auditability.
2. Implement an overdue review query/task for 90-day open submissions.
3. Add an explicit `closed_at` timestamp in a new migration and set it only on terminal transitions; don't use initial receipt time to decide the 180-day retention cutoff.
4. Test with simulated dates in local/staging D1.
5. Add a user-visible notice and ensure no direct-submit activation before the first production privacy review.

## Review cadence
Review privacy/retention policy before live collection and following any material product or legal changes.
