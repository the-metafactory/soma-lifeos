# Bug bounty programs

The program's policy is the authorization. Read it before the first request, and again when the program changes it. `../../../Authorization.md` still applies.

## Choosing a program

- Scope that names its targets and its exclusions. A wildcard domain gives the most to find.
- Rewards: average payout and payment history say more than the maximum.
- Response: time to triage, time to fix, tone. Old programs answer well and are picked over; new ones are fresh and slower.

Platforms: HackerOne, Bugcrowd, Intigriti, YesWeHack, Synack (invitation only). Google, Microsoft, Apple, Meta and Tesla run their own.

## Usual exclusions

Third-party integrations, social engineering, physical security and denial of service are out of scope unless the policy names them. Safe harbor holds only inside the scope, with the least user data needed, a prompt report and time to fix.

## Report

Title with the flaw and the asset, a two-sentence summary, severity with its reason, steps to reproduce, evidence, impact, a fix, references. One flaw per report. Check disclosed reports first: a duplicate earns nothing.

Common finds are access to other users' objects, XSS, CSRF and missing authorization. Rarer and worth more are account-takeover chains, payment manipulation, subdomain takeover and code execution.

## Tools

`../../BugBountyTool/bounty.sh` tracks programs across platforms. `../../../Recon/Tools/BountyPrograms.ts` checks whether a domain has one.
