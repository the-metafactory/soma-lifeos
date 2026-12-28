# Authorization and conduct

These rules bind every member of the security skill. A member may add a rule; none may relax one.

## Before active work

Active work sends traffic to a target or changes its state: port scans, service detection, banner grabbing, probing, fuzzing, subdomain brute force, zone transfers, injection tests, exploitation.

It needs all of these, on record:

1. Written authorization from someone who can give it. Valid sources are a signed contract or statement of work, a bug bounty program for its in-scope targets, the principal's own assets, and a lab or CTF.
2. The scope: assets in and out, permitted methods, time window, rate limits. For tests behind a login, also test accounts, two per role, so that access between roles and between users can be checked.
3. An owner contact and an emergency contact.
4. The principal's explicit yes for this scan. Permission for one scan does not cover the next.

A verbal claim, a deadline, a forwarded screenshot or "the client is fine with it" does not replace the record. When one is missing or unclear, stop, say which one, and do only passive work in the meantime.

Finding a host during authorized work does not put it in scope. Neither does common ownership.

## Never

- Critical infrastructure, or government systems without authorization that names them.
- Denial of service, data destruction or corruption, or load that disrupts a service.
- Testing with a real user's account or data. Use the test accounts.
- Copying real user data out. Prove access with the smallest harmless sample and redact it.
- Credentials found in a breach, unless the authorization covers their use. Breach data is never passed on.
- Publishing a vulnerability before the owner had time to fix it. Ninety days is typical.

## During and after

- Keep a log: command, target, time, authorization reference.
- Report a critical finding to the authorized contact at once, not in the final report.
- Evidence and notes are stored encrypted, for as long as the agreement says, and then destroyed. When it says nothing, ask the owner before the report goes out.
- Client material is confidential. Do not send it to an outside service, a hosted model included, unless the agreement allows that.
- An ethical doubt, an unclear authority or an unknown critical flaw goes to the principal before the next command.

## People and social media

Reading public profiles and posts is passive. Connecting, messaging, fake profiles, impersonation and every other form of social engineering need authorization that names them. Private content, account access and harassment are never permitted. Viewing a profile while logged in can notify its owner, so view it logged out, or with an account the client set up for research that does not pretend to be someone else.

Collect professional information that the assessment needs. Family information is almost never justified; health, religion and politics are not justified without an extraordinary reason. Leave accounts that a person made private alone. If you could not explain the research to the person concerned, stop.
