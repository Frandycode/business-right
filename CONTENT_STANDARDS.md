# BusinessRight — Content Accuracy and Source Standards

**Status:** contributor review standard. Applies to business, legal, tax, licensing, funding, financial, and local-resource information in English and Spanish. BusinessRight offers general educational information, **not legal, accounting, tax, or financial advice**.

## Verification principles

1. **Primary sources first.** Prefer the currently published state secretary of state, tax agency, city/county office, federal agency, official program administrator, or authoritative statute/regulation. Use secondary commentary for discovery, not as the only evidence for a material legal or fee claim.
2. **Specific jurisdictions.** State exactly whether a claim is federal, state, county, city, or program-specific. Do not generalize a single jurisdiction's rules nationwide.
3. **Effective dates matter.** A publication date and the legal effective date may differ. Identify both when available; do not assume a new requirement already applies.
4. **Fees and conditions must be qualified.** Include filing type, amount, currency, circumstances, exemptions and recurrence (one-time vs annual) if the official source confirms them. Don't invent amounts.
5. **Evidence before publication.** If an official source is unavailable or contradictory, open a tracked issue marked for review; don't silently substitute an unverified value.
6. **Avoid implied guarantees.** Funding, grant, tax, filing and eligibility details must never promise results. Separate required steps from optional suggestions.
7. **Respect rights and privacy.** Paraphrase sources, attribute official URLs, avoid copied third-party paywalled content, and do not collect or publish personal applicant information.

## Source record required with each factual change

Include this block in the issue or PR description; wherever practical keep verifiable provenance alongside maintained data:

| Field | Required information |
|---|---|
| Claim/record | Exact statement being added, removed, or corrected |
| Location | Affected BusinessRight route/file and UI language(s) |
| Jurisdiction | Federal / state / county / city / specific program |
| Official source | Direct URL to authoritative page or document and the supporting section |
| Checked on | YYYY-MM-DD in UTC (the date **you** verified the content) |
| Effective date | YYYY-MM-DD, range, or **not stated**; distinguish from checked date |
| Before → after | Existing value and proposed value |
| Conditions | Eligibility, exceptions, updates, recurring fees and caveats |
| Reviewer notes | Conflict or uncertainty that needs further investigation |

A source URL alone is **not** confirmation. Cite the supporting passage or table/heading so maintainers can reproduce the result. For PDFs, provide page/section numbers.

## Two independent review paths

**Technical reviewer:** validates code behavior, data formatting, XSS/security, links, regression tests, UI, accessibility, and responsive behavior.

**Factual reviewer:** reopens official sources, checks exact wording and jurisdiction, verifies date/fees, examines exceptions and conflicting evidence, and confirms the proposed change is not overstated. For consequential legal/tax changes, seek a reviewer with relevant subject-matter experience if available. A contributor should not approve their own factual claims as the sole reviewer.

**Translation review:** an English/Spanish reviewer ensures the translated statement is semantically equivalent, including warnings, dates, jurisdiction and amounts. Translation is not evidence of accuracy.

A PR is publication-ready only when both applicable review paths have cleared it. Maintainers may defer a claim that cannot be verified.

## Freshness and maintenance

- Log the most recent verified-on date with each regulatory change.
- Prioritize time-sensitive filing fees, deadlines, licensing, funding program availability and official URLs for periodic rechecks.
- Treat **90 days** as an internal reminder target for volatile facts (e.g., program availability), and **180 days** for other regulatory facts until a more specific maintenance schedule exists. These are review reminders, **not guarantees of currency**.
- Where updates are reported, verify the specific source before changing a displayed value.
- If a source disappears, preserve the prior evidence in the issue/PR history; do not continue asserting a current rule without a replacement primary source.
- Check broken links, but distinguish a broken URL from evidence that a law or program has changed.

## Example evidence note

> Claim: State filing fee for [filing type] in [state]. Before: [old amount]. After: [new amount]. Source: [official agency URL], section [heading]. Checked: YYYY-MM-DD. Effective: [date or not stated]. Conditions: [applicable cases]. Reviewer: [GitHub handle].

All examples here are placeholders, not verified government information.

## Publication guardrail

BusinessRight provides educational guidance and links to official sources; for consequential decisions, visitors should confirm requirements with the responsible agency or a qualified professional. Contributors must not remove or weaken this caution.
