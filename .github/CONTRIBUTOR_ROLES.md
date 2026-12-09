# BusinessRight Community Contributor Roles

All roles can begin with issues and pull requests without direct write permissions.

| Role | Typical contributions | Review needed |
|---|---|---|
| Software contributor | Fixes, accessibility, tests, site UX | Technical maintainer |
| Information researcher | Fees, permits, resources, official links | Independent factual reviewer |
| Translation contributor | Spanish wording and consistency | Translation review plus factual review if rules are involved |
| Subject-matter reviewer | Rechecks official sources and caveats | Maintainer approval |
| Trusted maintainer | Triages issues, requests changes, merges after required checks | Repository owner assigns access |

An external organization's staff member acting as an individual contributor **does not imply** that the organization endorses BusinessRight. No external contributor should be called an official partner without a separate agreement.

## Maintainer workflow

1. Triage submissions into bugs, resources, state research, translation, or features.
2. Request an authoritative source, jurisdiction and checked date for factual changes.
3. Have someone other than the submitter independently verify the source.
4. Verify translations and technical checks as applicable.
5. Publish only after review; record the change and source in the issue/PR history.
6. When challenged or when sources change, reopen verification.

## Suggested issue labels

`good first issue`, `help wanted`, `content verification`, `state research`, `translation`, `documentation`, `bug`, `enhancement`. Labels are configured in GitHub repository settings; listing them here does not create them.

## Repository protection recommendations

In GitHub Settings → Rules → Rulesets, protect `main`: require pull requests, passing **Tests** check, review before merge, and block force pushes/deletions. Add stricter review/approval settings when the maintainer team grows. Repository permissions and protection rules must be configured by a GitHub administrator; files alone do not enforce them.
