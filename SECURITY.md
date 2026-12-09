# Security Policy

BusinessRight is a static website deployed on Cloudflare Workers. Security concerns can include unsafe links, cross-site scripting, compromised dependencies, malicious content, access-control problems in deployment tooling, or vulnerabilities in user data handling.

## Report vulnerabilities privately

**Do not open a public GitHub issue or PR for an unpatched exploitable vulnerability.**

Use the repository's **Security → Report a vulnerability** private reporting feature **if enabled**. If that option is unavailable, request a private reporting channel from the maintainers without disclosing exploit details in a public issue. Maintainers should enable GitHub Private Vulnerability Reporting and configure a dedicated security contact before inviting external researchers.

Please include affected route/file, impact, clear reproduction steps, and a suggested mitigation if known. Do **not** send credentials, visitor data, or working exploits affecting third parties.

## Response and disclosure

Maintainers will acknowledge the report through the secure channel when possible, evaluate scope and urgency, and coordinate a fix before public disclosure. No fixed response-time guarantee is offered. The reporter should refrain from accessing data not their own or impacting live users.

Supported security fixes should target the current `main` branch. Dependencies and deployments can change; verify whether a vulnerable version remains active.

For ordinary defects with no sensitive exploit detail, use the public Bug Report issue form.
