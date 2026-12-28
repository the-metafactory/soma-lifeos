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
- Recon ends at observation. It does not exploit.
- Size limits, even with authorization: /24 and smaller as one scan; /20 to /23 in batches with pauses; /16 to /19 sampled only; larger than /16 never in full.
- Rate limits: the agreed value. Without one, no active scan starts. Values to propose: about 10 requests a second for HTTP and 100 packets a second for host discovery.

## Report

What was seen and where, each item marked passive or active, with time and source. Then what it suggests, marked as inference, and what would need authorization to confirm. Hosts outside the scope are listed as outside the scope and left alone.

## Tools

Run with `bun <this folder>/Tools/<name>.ts`.

| Tool | Use | Kind |
|---|---|---|
| `DnsUtils <domain>` | Records and mail security (SPF, DMARC, DKIM). Its zone-transfer function is active. | passive |
| `WhoisParser <domain or ip>` | Parsed WHOIS | passive |
| `IpinfoClient <ip>` | Location, ASN, owner, abuse contact. Needs `IPINFO_API_KEY`. | passive |
| `CidrUtils <cidr>` | Range size and sample addresses | local |
| `CorporateStructure "<company>"` | Parents, siblings, subsidiaries, domains. `--domains-only`, `--context` | passive |
| `SubdomainEnum <domain>` | Subfinder, Chaos, crt.sh. `--json`; `--resolve` queries DNS for each name | passive |
| `BountyPrograms list, search, check, new, update` | Public programs and their scope; see `Workflows/BountyPrograms.md` | passive |
| `EndpointDiscovery <url or file>` | Endpoints in JavaScript. `--local`, `--stdin`, `--batch`; with a URL it crawls the target | active with a URL |
| `PathDiscovery <url>` | ffuf wrapper. `-w`, `--extensions`, `--threads` | active |
| `PortScan <host, cidr or file>` | naabu wrapper. `-p`, `--top-ports` | active |
| `MassScan <cidr>` | masscan wrapper. Needs root. Loud: it sets off intrusion detection. | active |

`pdtm -update-all` updates the ProjectDiscovery binaries that these tools wrap; see `Workflows/UpdateTools.md`. `Data/LOTLBinaries.md` lists living-off-the-land binaries for threat hunting.

## Facts and gotchas

- Certificate transparency finds subdomains that DNS guessing misses, including internal names that leaked into certificates. Many of them no longer resolve.
- Hosts behind a CDN share its addresses. The IP's owner is then the CDN and not the target, and scanning the IP scans the CDN.
- A successful zone transfer is a finding in itself. The attempt is active.
- The regional registries (ARIN, RIPE, APNIC, LACNIC, AFRINIC) each answer only for their region.
- Scan output holds client data. Analyse it locally, or with a hosted model only if the agreement allows it.
