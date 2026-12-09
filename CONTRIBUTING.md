# Contributing to BusinessRight

Thank you for helping people start and grow businesses. BusinessRight is a free, English/Spanish, U.S.-focused guide maintained by CodeBreeder LLC. We welcome developers, researchers, founders, translators, and subject-matter reviewers. You do **not** need to write code to report an outdated fee or suggest a resource.

## Choose a contribution path

- **Report inaccurate information:** Open the **Incorrect or outdated information** issue form. Include the state/locality, page, current statement, suggested correction, and official source URL.
- **Suggest a missing resource:** Open the **Add a business resource** form. Describe eligibility, geographic scope, fees, and its official source.
- **Update state or local requirements:** Use the **State or local requirement** form, especially for filing, licensing, permits, taxes, and deadlines.
- **Improve Spanish:** Use the **Spanish translation** form. Preserve the meaning and legal caveats in both languages.
- **Report a bug or request a feature:** Use the **Bug report** or **Feature request** form.

Discuss big changes in an issue before writing a large patch. Questions that don't fit a form may use a blank issue.

## Working on an issue

1. Check existing issues and open PRs to avoid duplicate work. Comment that you would like to help; maintainers can coordinate assignments.
2. Fork the repository, create a descriptive branch, and make a focused change. For content changes, include the source citation **in the pull request or issue**, not merely a bare URL without context.
3. Read [Content Standards](CONTENT_STANDARDS.md) for factual changes. Use official sources first. Never present unverified regulatory or financial claims as established facts.
4. Preserve English/Spanish parity for affected UI, keep disclaimers intact, and do not modify unrelated features.
5. Run local checks (Node.js 24):
   ```sh
   npm ci --prefix tests
   npm run test:brand --prefix tests
   # Start in a separate terminal:
   tests/node_modules/.bin/wrangler dev --config wrangler.jsonc --port 8787
   # Install browser once, then:
   cd tests
   npx playwright install --with-deps chromium
   npm run test:log
   ```
6. Open a pull request against `main` using the repository template. Link the issue and include testing, evidence, and screenshots for UI changes.

Maintainers review both **technical quality** and **factual accuracy**. A passing build is not evidence that a law, fee, deadline, or program is correct. Content may require knowledgeable independent review before merging. Please accept requested changes graciously.

## Source and review expectations

- For information about a filing, tax, license, or government program, identify its **jurisdiction**, the precise claim, a **primary/official source**, when you checked it (YYYY-MM-DD), and when the requirement takes effect if known.
- Distinguish a government requirement from a recommendation or a third-party service. Avoid promising eligibility, funding, legal outcomes, or compliance.
- For a change in one language, check the corresponding page in the other language. Ask for translation help when needed.
- Do not paste personal records, applicant information, secrets, or copyrighted documents you do not have permission to reuse.
- Describe uncertainties rather than guessing; an open issue is better than a misleading correction.

## Review and permissions

Public contributors can **fork and propose PRs without direct write access**. Only maintainers decide what is published. Trusted collaborators may be invited separately; being an issue reporter does not confer repository access. Maintainers should require tests and appropriate review before merging; branch rules are configured through GitHub settings, not automatically by this document.

## Community

Follow [Code of Conduct](CODE_OF_CONDUCT.md). Report security issues privately using [Security Policy](SECURITY.md), **not public issues**. Content in contributions is submitted under the repository's [MIT License](LICENSE) where applicable; verify that you have rights to submit it. Product names and marks are not licensed for reuse merely because the source code is open.

No formal affiliation, endorsement, or legal advice from government or business-assistance organizations is implied by a contribution.
