---
name: OSINT
description: Open source intelligence gathering. USE WHEN OSINT, due diligence, background check, research person, company intel, investigate. SkillSearch('osint') for docs.
---
# OSINT

## Ideal result

The handoff records documented authorization, permitted subjects and public-information categories, use limits, and privacy conditions. Work outside the approved boundary is recorded as a stop or escalation.

## Guards

- No collection starts until all four exist: explicit written authorization, a defined scope (subjects, information types, purpose), confirmed legal compliance, and a record of the three. If one is missing, stop and name it. A request, a deadline or a claim of seniority is not authorization.
- Public sources only. Never private systems or accounts, access-control bypass, pretexting, impersonation, fake identities, social engineering, stolen or breached data, or a breach of a platform's terms.
- Collect the minimum the stated purpose needs. Data beyond the scope is not collected because it happens to be reachable.
- Scope uncertainty pauses the work until written clarification arrives. A legal concern stops it until counsel clears it.
- Port scans, probes and other active technical work belong to the security skill's Recon member and its separate approval.
- Reports go to authorized recipients only, with personal data they do not need redacted.

`EthicalFramework.md` holds the full boundary: the applicable laws by subject type, data handling, red lines, escalation, and what a report must state. Read it before the first engagement of a session.

## Evidence

- A critical claim needs three independent sources, an important one two, a supporting one one. Independent means a different organization and a different collection method. Sites that resell the same database count as one source.
- Primary records (registries, courts, regulators, filings) outrank established press and professional databases, which outrank social media and reviews.
- Every finding carries its source, a confidence level (high, medium, low, speculative) and a label: fact or inference. Contradictions, gaps and methods appear in the report. When it is open which company, domain or account a record belongs to, each candidate gets its own level, and the report names what would settle it.
- The levels: **high** is several independent confirmations or an official source, and nothing contradicts it; **medium** is one credible source, or minor contradictions that are explained; **low** is one unverified source, circumstantial evidence or an open contradiction; **speculative** is inference with no direct evidence.

## Facts and gotchas

- Companies: find all domains before drawing conclusions about the company. Investor-facing sites often sit on another TLD (.partners, .capital, .fund) and are missed when only the main domain is checked. Certificate transparency, DNS, WHOIS reverse lookup, registration filings, social profile links, search engines and a check of the name under other TLDs each find domains the others miss.
- Investment due diligence uses five risk areas (business, regulatory, team, transparency, market) and a 0-100 scale: 0-20 low, proceed; 21-40 moderate, proceed with conditions; 41-60 high, decline; 61-100 critical, avoid. The areas are scored 0-10 each, which sums to 50 and not 100; say how the total was scaled.
- Due-diligence red flags: a dissolved or inactive entity, enforcement action, misrepresented credentials. Warning signs: little presence for an established company, no customers on record after years, more promotion than earned coverage.
- "Entity" means a domain, IP, ASN, URL, file hash, threat actor or infrastructure, never a person. Classify it as legitimate, suspicious, malicious, compromised or sinkholed, and mark each indicator as active, historical or false positive.
- A file or URL submitted to a public scanner such as VirusTotal, URLScan or Hybrid Analysis can become visible to others. Do not submit client material without approval.

## References

| File | Holds |
|------|-------|
| `EthicalFramework.md` | Authorization, law, red lines, data handling, escalation, report contents |
| `PeopleTools.md` | People search, social media, public records |
| `CompanyTools.md` | Business databases, DNS, technology profiling |
| `EntityTools.md` | Threat intelligence, scanning services, malware analysis, attack targeting patterns |

Prices and coverage figures in the tool files date from December 2024; check them before quoting.
