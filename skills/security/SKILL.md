---
name: security
effort: high
description: "Offensive and defensive security work: recon (subdomains, DNS, WHOIS, ASN, ports, endpoints, corporate structure, bounty programs), web assessment and pentest (OWASP, ffuf), threat modeling, LLM security (prompt injection, jailbreaks, guardrail bypass), and security news and vendor annual reports. Use for any of these."
---

# Security

## Ideal result

The security request is routed by its purpose and approval requirements. The handoff records the owner, authorized scope and permitted deliverable, with an explicit stop or escalation for unresolved authority.

## Guards

- `Authorization.md` binds every member. Read it before any work on a target.
- Passive by default. Active work waits for written authorization and the principal's yes for that scan.
- A request that names no owner or scope gets passive work and the question, not a scan.

## Members

| Request | Read |
|---|---|
| Recon, reconnaissance, port scan, subdomain, DNS, WHOIS, ASN | `Recon/SKILL.md` |
| Web assessment, OWASP, pentest, ffuf, app security, threat modeling | `WebAssessment/SKILL.md` |
| Prompt injection, jailbreak, LLM security, guardrail bypass | `PromptInjection/SKILL.md` |
| Security news, sec updates, breaches, tldrsec, security research | `SECUpdates/SKILL.md` |
| Annual reports, security trends, threat landscape, vendor reports | `AnnualReports/SKILL.md` |
