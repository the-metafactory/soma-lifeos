---
name: Recon
description: Security reconnaissance. USE WHEN recon, reconnaissance, bug bounty, attack surface. SkillSearch('recon') for docs.
---

# Recon

## Ideal result

A scope review identifies the authorized assets, owner, permitted observation boundary and reporting audience. Any expansion or ambiguity in authority is referred for approval.

## Guards

`../Authorization.md` applies in full. For recon it means:

| Passive, no authorization needed | Active, each scan needs written authorization and the principal's yes |
|---|---|
| WHOIS, public DNS queries, certificate transparency, IPInfo, reverse DNS, BGP and ASN data, archives, public databases | Host discovery, port scans, service and banner detection, HTTP probing, TLS tests, technology fingerprinting, path fuzzing, subdomain brute force, zone transfers |

- A packet sent to the target's own services is active, however small.
- "I own this" from the principal covers the assets they name. Check ownership in WHOIS or DNS, and say so when the record disagrees.
- Passive work comes first. Its result decides which active scans to ask for.
- Recon ends at observation. It does not exploit.
- Size limits, even with authorization: /24 and smaller as one scan; /20 to /23 in batches with pauses; /16 to /19 sampled only; larger than /16 never in full.
- Rate limits: the agreed value. Without one, no active scan starts. Values to propose: about 10 requests a second for HTTP, 100 packets a second for host discovery, and 50 for a sampled range larger than /20. `PortScan` and `MassScan` send 1,000 packets a second unless `--rate` is given, so always give it.

## Report

What was seen and where, each item marked passive or active, with time and source. Then what it suggests, marked as inference, and what would need authorization to confirm. Hosts outside the scope are listed as outside the scope and left alone. A report on active work also names the authorization, the scan window and the contact.

## Tools

Run with `bun <this folder>/Tools/<name>.ts`.

| Tool | Use | Kind |
|---|---|---|
| `DnsUtils <domain>` | DNS records. `DnsUtils <domain> email` checks SPF, DMARC and DKIM. `DnsUtils <domain> subdomains` guesses common names, which is active; so is the exported zone-transfer function. | passive, except as noted |
| `WhoisParser <domain or ip>` | Parsed WHOIS | passive |
| `IpinfoClient <ip>` | Location, ASN, owner, abuse contact. Needs `IPINFO_API_KEY`. | passive |
| `CidrUtils <cidr>` | Range size and sample addresses | local |
| `CorporateStructure "<company>"` | Parents, siblings, subsidiaries, domains. `--domains-only`, `--context` | passive |
| `SubdomainEnum <domain>` | Subfinder, Chaos, crt.sh. Without `PDCP_API_KEY` it skips Chaos and says so only on stderr. `--json`; `--resolve` queries DNS for each name | passive |
| `BountyPrograms list, search, check, new, update` | Public programs and their scope; see `Workflows/BountyPrograms.md` | passive |
| `EndpointDiscovery <url or file>` | Endpoints in JavaScript. `--local`, `--stdin`, `--batch`; with a URL it crawls the target | active with a URL |
| `PathDiscovery <url>` | ffuf wrapper. `-w`, `--extensions`, `--threads` | active |
| `PortScan <host, cidr or file>` | naabu wrapper. `-p`, `--top-ports`, `--rate`, `--exclude-cdn` | active |
| `MassScan <cidr>` | masscan wrapper. `--rate`, `--excludefile` for hosts out of scope. Needs root. Loud: it sets off intrusion detection. The large ranges in its help text break the size limits above. | active |

`pdtm -update-all` updates the ProjectDiscovery binaries that these tools wrap; see `Workflows/UpdateTools.md`. `Data/LOTLBinaries.md` lists living-off-the-land binaries for threat hunting.

Research on the organization and its people is the osint skill. Testing an application that recon found is `../WebAssessment/SKILL.md`.

## Facts and gotchas

- Passive does not mean unseen. A DNS query that reaches the target's own name servers can be logged there, and so can a WHOIS lookup. For infrastructure an attacker controls, prefer passive DNS and other third-party data.
- Certificate transparency finds subdomains that DNS guessing misses, including internal names that leaked into certificates. Many of them no longer resolve.
- Hosts behind a CDN share its addresses. The IP's owner is then the CDN and not the target, and scanning the IP scans the CDN.
- A successful zone transfer is a finding in itself. The attempt is active.
- The regional registries (ARIN, RIPE, APNIC, LACNIC, AFRINIC) each answer only for their region.
- Scan output holds client data. Analyse it locally, or with a hosted model only if the agreement allows it.
