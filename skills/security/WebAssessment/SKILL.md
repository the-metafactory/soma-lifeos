---
name: WebAssessment
description: Web security assessment. USE WHEN web assessment, pentest, security testing, vulnerability scan. SkillSearch('webassessment') for docs.
---

# WebAssessment

## Ideal result

The assessment brief records written authorization, in-scope assets, permitted boundaries, owner contact, reporting audience and stop conditions. Work outside those boundaries requires separate approval.

## Guards

- `../Authorization.md` applies in full. Source code the owner supplied, published code and archived copies of pages can be read without approval. A request to the application itself is active work.
- The kind of engagement sets the depth, so the brief names it: a vulnerability assessment covers everything and does not exploit fully, a penetration test follows findings to their consequence, a red team pursues one objective quietly and avoids broad scans, a bug bounty follows the program.
- A proof of concept is the smallest harmless one that shows the flaw. No database dumps, no web shells on systems with real data, no payloads that send other users' cookies anywhere.
- A flaw that leads to another system stops at the edge of the scope. Report the path; do not walk it.
- Bug bounty targets follow the program's own scope and safe-harbor text, which outranks this file where it is stricter.

## What a finding needs

- Affected endpoint, steps to reproduce, evidence, impact for this business, severity with its reason, a specific fix, and the OWASP or CWE reference.
- Confirmation by hand. Scanner output alone is a lead.
- Honest status: confirmed, likely or not tested. The report names what was not covered, measured against one named baseline (OWASP ASVS or the Web Security Testing Guide), so that two reports can be compared.
- Severity guide: critical for code execution, authentication bypass or injection with data access; high for stored XSS, access to other users' sensitive data and broken authorization; medium for CSRF and misconfiguration; low for minor leaks.

A chain of small flaws is rated by where it ends, with the whole path written down. Scanners miss business logic, race conditions and broken authorization between roles, so those need thought about this application.

## Members and references

| File | Holds |
|---|---|
| `Workflows/UnderstandApplication.md` | What an account of the application covers before testing: roles, flows, sensitive data, stack, attack surface |
| `Workflows/CreateThreatModel.md` | Threat tables with OWASP and CWE numbers, and the risk score |
| `Workflows/pentest/ToolInventory.md` | Assessment tools by purpose, with installation |
| `Workflows/ffuf/FfufGuide.md`, `FfufResources/WORDLISTS.md` | ffuf usage and word lists |
| `Workflows/bug-bounty/Programs.md` | Choosing a program, scope review, report format |
| `Workflows/webapp/TestingGuide.md`, `Workflows/webapp/Examples.md` | Browser tests with Playwright |
| `OsintTools/` | Shodan, Dehashed and OSINT Industries client, network tools, SpiderFoot and Maltego notes |

Host, subdomain, port and endpoint discovery is `../Recon/SKILL.md`. An application with a language model in it also needs `../PromptInjection/SKILL.md`. Research on people and companies is the osint skill, which never contacts anyone. A social-engineering test that the authorization names is run under `../Authorization.md`.

## Facts and gotchas

- Risk score is impact (1 to 4) times likelihood (1 to 3): 1-3 low, 4-6 medium, 7-9 high, 10-12 critical.
- `ffuf-helper.py` has three commands: `analyze <json>`, `create-req -o <file>` and `wordlist -o <file> -t numbers|padded -s <n> -e <n>`. It does not run ffuf.
- `BugBountyTool/bounty.sh` has `init`, `update`, `show [--last 7d | --all]`, `search <query>` and `recon <number>`. `recon` writes a configuration file and prints a brief; it does not scan. It counts within the last seven days' programs.
- Osintgram and similar tools log in as an account and are invasive: authorized tests or the principal's own account only. LinkedIn's terms forbid scraping. Shodan, Dehashed and OSINT Industries each have their own terms, and API keys stay out of repositories.
- ffuf without `-ac` or a filter reports every page of a site that answers 200 to everything.
