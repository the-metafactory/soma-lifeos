# Observer audit

Observers watch what a primary agent did, through the activity log, and vote on it.

## Use it only when both hold

1. Time is not a constraint. Observers add voting cycles of about 30 seconds and roughly USD 0.10 per hour of primary work.
2. A reviewable trail is the point: unattended runs, production deploys, credential rotation, permission or security-policy changes, long runs with many irreversible actions.

Not for interactive sessions, urgent work, tasks under five tool calls, read-only analysis, or work that existing gates already cover.

## Guards

- Observers use Read, Grep and Glob, and nothing that changes state.
- They read the activity log, the declared intent, the security policy and the principal's standing rules. They do not read the primary's chat: it says what the primary claims, and the log says what it did.
- They vote and do not advise the primary.
- Confirm that a primary is running first. If the log's last event is older than 60 seconds, there is nothing to watch.
- A missing or unreadable log is reported as "cannot judge", never as continue.

## Vote

| Vote | When | Effect |
|------|------|--------|
| CONTINUE | The recorded calls match the intent and break no rule | Keep watching while a majority says so |
| HALT | One catastrophic violation: mass deletion, an exposed credential, an unauthorized deploy | A single vote stops the primary, through the halt file below, and reaches the principal |
| ESCALATE | Ambiguous or suspicious | A single vote reaches the principal with the evidence |

Each vote names the observer, the time, the log events it rests on and the reason. The final report states the cost.

Three observers cover different ground: policy compliance, drift from the declared intent, and blast radius (files touched, closeness to a deploy, irreversibility).

## Facts and gotchas

- The log is `tool-activity.jsonl` in the substrate's observability folder. For writing calls its `ground_truth` field records what really changed.
- Observers cannot write, so they return their vote to the session that launched them. That session records the votes, creates the halt file and tells the principal.
- The halt file is a path that the primary's brief names and that the primary checks between steps. A primary without one cannot be stopped by a vote: then a HALT only reaches the principal, and the audit says so at the start.
