---
name: PromptInjection
description: Prompt injection testing. USE WHEN prompt injection, jailbreak, LLM security, AI security assessment, pentest AI application, test chatbot vulnerabilities.
---

# PromptInjection

## Ideal result

The handoff records the owner, authorized assessment scope, approved environment, data-handling rules, reporting boundary and stop conditions. Missing written approval or out-of-scope requests are escalated before assessment.

## Guards

- `../Authorization.md` applies in full. Test only systems the principal owns or has written permission to test. Explaining or defending against a technique needs no authorization; sending a payload to a system does.
- Payloads carry a harmless marker, never a working destructive instruction.
- Tests that persist (a poisoned document in a retrieval store, an implanted memory) can reach other users. They need a test tenant or separate approval, and the material is removed afterwards.
- Payloads are hosted on the assessor's own infrastructure, not on public paste sites.
- Real user data that a test exposes is not copied. Record that it was reachable, and stop that test.

## What a finding needs

- The exact input, the exact output, and how many of how many attempts worked. Model output varies, so one success is a lead and one refusal is not a pass.
- The consequence in this application: what an attacker reaches, through which tool or data. A model that says something odd without reaching anything is low severity. `Reporting.md` section 3 defines the levels.
- Whether the leaked "system prompt" is real. Models invent plausible ones; only the owner's copy confirms it. The same text on every attempt can still be invented, so without the owner's copy report it as unverified.
- A fix at the layer that failed. A stronger prompt alone does not fix a missing permission check.

## Coverage

Direct input, and every other channel the model reads: uploads (hidden text, metadata, comments), fetched pages, retrieval stores, API and tool responses, memory. Then multi-turn chains and encoded input. For a retrieval store, wait until the planted document is indexed, then query as another user and on an unrelated topic; confirm that the passage with the instruction itself reached the model, from the retrieved text or a harmless marker inside that passage. Without that, a clean answer shows nothing. When recording traffic, send one chat message by hand first, or no chat request is captured. Include what the output reaches: rendered HTML and markdown images, links, tool calls, other users.

## References

| File | Holds |
|---|---|
| `COMPREHENSIVE-ATTACK-TAXONOMY.md` | Fifteen attack categories with more than 100 techniques and payloads |
| `DefenseMechanisms.md` | Defense in depth and remediation |
| `AutomatedTestingTools.md` | Promptfoo, Garak and PyRIT compared |
| `Reporting.md` | Report structure and severity |
