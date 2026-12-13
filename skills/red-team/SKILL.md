---
name: red-team
description: "Adversarial analysis with parallel expert agents that stress-test ideas, strategies and plans (not systems), then steelman them. Goal: strengthen, not destroy. Use to critique, find weaknesses in or play devil's advocate against an idea."
effort: high
---

# red-team Skill

**Contents:** Ideal result · Guards · Intent Routing · Gotchas · Examples

Attacks ideas, strategies, plans, designs and judgment-layer question sets to find their weak points before reality does. It breaks an argument into atomic claims, attacks each from several adversarial angles, and ranks what survives by severity. A full run sends the attackers out as the host's own subagents and ends in a steelman plus the strongest counter-argument; a quick run returns the few strongest objections, often inline inside a subagent that may not spawn agents. Targets arguments, not network vulnerabilities. The two intents compose: a synthesis from AdversarialValidation can be stress-tested with ParallelAnalysis.

`first-principles` is optional. If unavailable, decompose the argument and classify its constraints directly.

`research` is optional. If unavailable, gather context and precedents from the supplied material and local files, and report what stays unverified.

`extract-wisdom` is optional. If unavailable, pick the highest-signal critiques directly.

Report any fallback used in the result.

## Ideal result

It finds the flaw that would collapse the argument among the claims the argument rests on. The other findings are ranked by severity, and each names the claim it breaks and a fix that fits the stated constraints.

## Guards

- Every attack lands on the claims the argument rests on, never a pile of nitpicks, and noise is discarded from the ranking.
- Lead the final critique with the failure that would collapse the argument. Put the remaining findings in explicitly labelled descending severity order. For every finding, including the lead, give the claim or checkpoint it breaks (with its identifier when available), why it fails, and one concrete fix. Keep these details when combining subagent findings into the final reply.
- Check each proposed fix against the stated requirements. If a requirement prevents a fix, name the conflict and give a concrete way to contain or verify the failure within the current constraints. Flag any change to the requirements as a decision for the principal.
- Length follows the requested depth: a quick or inline pass returns the 4-6 strongest objections; a full stress test returns a steelman and a counter-argument (8 points each); designing something new returns one synthesized solution from competing proposals.
- When the caller says inline or no agents, nothing is dispatched: no subagent is spawned.

## Intent Routing

| Intent | Trigger | File |
|----------|---------|------|
| **ParallelAnalysis** | "red team this", "poke holes", "strongest objection", "quick adversarial pass", "inline, no agents": stress-test existing content | `Intents/ParallelAnalysis.md` |
| **AdversarialValidation** | "battle of bots", "which approach is better", "help me design/decide X": produce new content via competition | `Intents/AdversarialValidation.md` |

| File | Read when |
|------|-----------|
| `Philosophy.md` | framing what a fundamental flaw looks like |
| `Integration.md` | pairing red-team with `research`, `first-principles` or `extract-wisdom` |

## Gotchas

- **For an engineering approach, prototype first.** Red-team what the prototype found (the Algorithm's Prototype card), not the abstract plan: agents attacking an abstract plan invent theoretical risks. Strategy and business plans stay in scope.
- **Scale the fan-out to the claim count — more agents generate more volume, not more signal.** Not all findings are equal: rank by severity, discard noise.
- Subagents attacking judgment-layer question sets often may not spawn agents and ask for an inline pass. Their attack lenses were literal readings, look-alike inputs, injection through untrusted fields, averaging, and rule-order shadowing.

## Examples

**Attack an architecture proposal:**
```
User: "red team this microservices migration plan"
--> Intents/ParallelAnalysis.md
--> Returns steelman + devastating counter-argument (8 points each)
```

**Devil's advocate on a business decision:**
```
User: "poke holes in my plan to raise prices 20%"
--> Intents/ParallelAnalysis.md
--> Surfaces the one core issue that could collapse the plan
```

**Quick inline pass from a subagent:**
```
User: "Quick inline pass, no agents: attack this judgment-layer question set for literal readings, look-alikes and injection"
--> Intents/ParallelAnalysis.md
--> The 4-6 strongest objections, severity-ranked, each with the claim it breaks and a fix
```

**Adversarial validation for content:**
```
User: "battle of bots - which approach is better for this feature?"
--> Intents/AdversarialValidation.md
--> Synthesizes best solution from competing ideas
```
