---
name: be-creative
description: "Divergent ideation and corpus expansion using Verbalized Sampling: one shot generates 5 diverse candidates and surfaces the strongest; multi-turn expands a seed corpus into a diverse dataset. Use for brainstorming, unconventional angles or synthetic data."
effort: medium
---

# be-creative

Ask a model for "a creative idea" and you get the most probable one: the safe, already-seen answer. This skill pushes past that. Single-pass intents use Verbalized Sampling (generate several low-probability candidates, surface the strongest; see `ResearchFoundation.md`). SyntheticDataExpansion grows a small seed set into a diverse corpus.

## Ideal result

Several candidates that differ in kind (assumption, framing, format or domain), compared against each other, with the strongest named for the brief.

## Guards

- Candidates are compared with each other, never ranked by self-reported probability.
- The candidates are never one idea in five outfits.
- SyntheticDataExpansion returns a corpus measurably more diverse than its seed set: a higher diversity index from `Tools/Diversity.ts index` than the seed.
- This skill runs a single pass, or the multi-turn corpus expansion. A request to evolve ideas over several rounds is told so; one pass is never presented as evolution.

## Intent Routing

| Intent | Trigger | File |
|----------|---------|------|
| StandardCreativity | "be creative", "think creatively", default creative tasks | `Intents/StandardCreativity.md` |
| MaximumCreativity | "maximum creativity", "most creative", "radically different" | `Intents/MaximumCreativity.md` |
| IdeaGeneration | "brainstorm", "ideas for", "solve this problem" | `Intents/IdeaGeneration.md` |
| TreeOfThoughts | "complex problem", "multi-factor", "explore paths" | `Intents/TreeOfThoughts.md` |
| DomainSpecific | "artistic", "business innovation", domain-specific | `Intents/DomainSpecific.md` |
| TechnicalCreativity | "technical creativity", algorithm or architecture ideas | `Intents/TechnicalCreativity.md` |
| SyntheticDataExpansion | "expand corpus", "synthetic data", "generate diverse examples", "create test set from these" | `Intents/SyntheticDataExpansion.md` |

`ResearchFoundation.md` holds the Verbalized Sampling evidence base behind the single-pass intents.

## Optional integrations

- `research` is optional. If unavailable, work from the material the request supplies and do not browse.
- `art` is optional. If unavailable, return Mermaid diagram source or image prompts.

Report any fallback used in the result.

## Facts and gotchas

- **Verbalized Sampling adds nothing on tasks with one correct answer.** Use it where many answers are valid. A metric with many valid changes still benefits when proposing them, never when deciding which to keep (2026-10-11 analysis).
- **The model's self-reported probabilities are not evidence of novelty.** Compare the candidates to each other.
- **A single model's "diverse" set shares that model's defaults.** Vary the assumption, framing, format or domain deliberately.

## Examples

```
User: "Brainstorm products we could build from a patent portfolio"
→ IdeaGeneration
→ The most breakthrough of five approaches that rest on different assumptions, with why it beats the conventional answer
```

```
User: "Divergent scene concepts for a blog header illustration"
→ DomainSpecific
→ A scene concept that breaks a real editorial-illustration convention, chosen on that domain's criteria and justified against them
```
