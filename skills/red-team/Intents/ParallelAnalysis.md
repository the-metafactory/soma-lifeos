# ParallelAnalysis

**Contents:** Ideal result · Anti-criteria · Output format · Tool contract · Examples · References

Attacks an argument from many diverse perspectives and returns its strongest objections, ranked by severity; a full pass adds the strongest steelman and the strongest surviving counter-argument against it.

## Ideal result

- Depth matches the request. A quick pass ("quick", "4-6 strongest objections", a time budget) returns the 4-6 strongest objections, severity-ranked, each naming the claim it breaks, why it breaks, and a remediation that fits the stated constraints; a steelman of the opposite is added only when asked. A full pass returns the steelman and counter-argument below.
- An inline pass (the caller says inline or no agents, or cannot spawn) is done in the caller's own context with no subagent spawned, and its output says the attack came from a single context, so no independent attacker confirmed it.
- On a full pass, the output is the strongest steelman of the argument and the strongest surviving counter-argument against it, each an 8-point story explanation, 12-16 words per point, attacking real weaknesses (never strawmen), ranked by severity.
- The counter-argument defeats the steelman, not a weaker version of it: a proponent reads the steelman and says "yes, that's my argument," and reads the counter-argument and cannot say "that's not what I meant."
- The critique names the fundamental flaw as a specific assumption and states how the whole structure collapses if that assumption falls.
- The output shows the claim decomposition the attack worked from, produced with `first-principles/Deconstruct` on a full pass: it separates fundamental truths from assumed ones, surfaces the gap between stated and actual components, and breaks the argument into atomic, independently-attackable claims, each self-contained, specific, and challengeable by a competent critic.
- On a full pass the findings come from attackers on distinct angles; each attacker's findings answer the full argument and the claim decomposition, and name the real strengths and the real weaknesses from its angle.
- Critical findings are the weaknesses that many personas independently land on; a lone sharp insight still counts.
- Findings are ranked by severity, with noise discarded.
- The verdict says whether the argument is fundamentally sound with fixable execution, or fundamentally flawed despite good intentions.
- Every stated constraint carries a HARD/SOFT/ASSUMPTION classification, produced with `first-principles/Challenge` on a full pass: HARD (physics/reality, cannot attack), SOFT (policy/choice, can be challenged), or ASSUMPTION (unvalidated, prime target).
- The most devastating critiques target "constraints" treated as HARD that are actually SOFT.

## Anti-criteria

- No nitpicking or contrarianism.
- No strawman: never a steelman the proponent would not recognize as their argument, and never a counter-argument that defeats a weaker version of the steelman.
- No noise carried into the ranked findings.
- No subagent dispatch when the caller asked for inline or no agents, and no full 8+8 fan-out when the caller asked for a quick pass.

## Output format

### Quick pass

```
# RED TEAM: [what was attacked]

**Claims attacked:** [numbered atomic claims]

**Findings in descending severity:**

1. [Severity: critical | high | medium | low] [The objection, one or two sentences]
   Breaks: [claim #N: the claim or rule it attacks]
   Fix: [remediation within the stated constraints]

**Verdict:** [One sentence: sound with fixable execution, or fundamentally flawed]
```

### Claims (full pass)

```
# CLAIMS

1-N. [atomic claim, marked fundamental or assumed]
```

### Steelman (8 points, 12-16 words each)

```
# STEELMAN

**The Position (Best Version):** [One sentence - the strongest formulation]

**The Strongest Case FOR This Argument:**

1-8. [12-16 words each, strongest last]

**Validity Assessment:** [One sentence on the legitimate core concern]
```

### Counter-Argument (8 points, 12-16 words each)

```
# RED TEAM VERDICT

**The Position:** [One sentence summary of what was red-teamed]

**The Counter-Argument:**

1-8. [12-16 words each, opening on the fundamental flaw]

**Assessment:** [One sentence on the argument's fundamental soundness after analysis]
```

Each point is self-contained and uses plain language. Each counter-argument point also carries its severity, the claim or checkpoint it breaks and a concrete fix that fits the brief; the 12-16 words count the objection alone. Lead with the fundamental flaw and order the remaining objections by descending severity.

## Tool contract

**Dispatch parallel adversarial personas** (full or quick pass, never inline) as the host's own subagents, all launched in parallel. Each gets its persona brief, the full argument, the claim decomposition and the attack instructions. Personas work from the supplied material and local files only, because this member declares no network access. Where a claim turns on live evidence (a precedent, a current number), the finding says it is unverified.

Pick personas whose angles differ and fit the argument: engineers (technical and logical rigor), architects (structural and systemic issues), pentesters (adversarial and security thinking), and interns (fresh eyes and unconventional angles). Each persona returns its strongest point for the argument and its strongest point against it, each tied to a claim number, plus a one-sentence verdict.

## Examples

### Example: First Principles Pattern Recognition

**Argument:** "We should delay this product launch by six months to add more features."

**First Principles Analysis:**
- **Claim type:** Normative ("we should do X")
- **Hidden assumptions:** More features = more success; competitors won't act; market timing is flexible
- **Historical precedent:** Many products failed by over-engineering; many succeeded by shipping MVP fast
- **Logical validity:** Doesn't follow that delay improves outcome without evidence on feature-value tradeoff

The steelman and counter-argument, rendered as the deliverable in the Output format templates:

```
**Steelman (8 points, 12-16 words each):**

1. Shipping incomplete products damages brand reputation in ways that take years to recover from.
2. Customer acquisition cost is wasted if users churn due to missing core functionality they expected.
3. Apple's delayed product releases consistently outperform rushed competitors on customer satisfaction metrics.
4. The features we're adding directly address the top three complaints from our beta user research.
5. Critics ignore that our competitors have those features—parity is table stakes, not gold-plating.
6. Six months of development costs less than one year of customer support for a broken product.
7. Engineering teams lose motivation when forced to ship work they know is incomplete and buggy.
8. The real risk isn't delay—it's launching something we'll have to apologize for publicly later.

**Claims attacked:** 1. The added features decide success. 2. The market will wait six months. 3. The six-month estimate holds. 4. Release is a single, final bet.

**Counter-Argument (8 points, 12-16 words each):**

1. [critical, claim 4] Treating launch as one final bet discards the learning only shipping provides.
   Fix: Release to a limited group now and decide later features from their use.
2. [critical, claim 1] Nobody knows which features matter until real users show what drives value.
   Fix: Name the evidence each feature needs, and drop those without it.
3. [high, claim 2] Every month of delay lets competitors take market share we may not recover.
   Fix: Ship the current core and set dated releases for the missing features.
4. [high, claim 3] A six-month estimate is a guess, and software work often runs much longer.
   Fix: Set a fixed launch date and cut scope, not the date, when work slips.
5. [high, claim 1] Adding features assumes quality follows quantity, though complexity can destroy user value.
   Fix: Limit additions to the top complaints and test each with beta users.
6. [medium, claim 4] Features can be added after launch, but time lost to delay cannot.
   Fix: Split the list into launch blockers and follow-ups, with owners and dates.
7. [medium, claim 2] The plan names no market signal that would end the delay early.
   Fix: Agree now which competitor move or customer loss triggers an immediate release.
8. [medium, claim 1] Six months of internal debate teaches less than feedback on a live product.
   Fix: Put monthly builds before beta users and reorder the list from results.
```

## References

**This intent requires:**
- The host's subagents for the parallel personas (full or quick pass)

**Optional:** the `first-principles` skill for Deconstruct (decomposition) and Challenge (constraint classification). Without it, decompose and classify directly, as `SKILL.md` says.

`research` and `extract-wisdom` pairings are in `Integration.md`.
