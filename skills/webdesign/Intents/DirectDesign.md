# DirectDesign

## Route notes

A working web interface written directly in code. `references/FrontendDesignPhilosophy.md` holds the design doctrine. The order that decides the look is in `SKILL.md` § Facts and gotchas.

### Route outcome

- The look fits the subject and the order above: existing tokens and components in an existing app, the principal's taste where the brief leaves the choice open.
- The code runs. Copy is real; no lorem ipsum.
- Body text meets WCAG AA, and AAA on the main reading surface. Focus is visible. Motion respects reduced-motion preferences.
- One element of a whole page carries it; the rest stays quiet.
- The rendered page was seen at desktop and mobile width, its main task exercised and its console read (`SKILL.md` § Guards). The chosen fonts really load, and any motion runs when its trigger fires.
- Public sites also satisfy `references/SiteLaunch.md`; its criteria stay open until their own evidence exists.

### Limits

- Code that looks right is not verification. Without a capture the result is reported as unverified.
- A failed check is fixed in the page, never by editing the criterion.
- None of the forbidden defaults in `FrontendDesignPhilosophy.md`, unless the brief, the project or the principal's taste asks for one.

### What to deliver

Match the host project: read its framework, styling and components first and hand over a diff. Without a host, a single HTML file is the fastest to review; React with Tailwind, Astro and Vue single-file components are the usual others.

The reply names the files and the check: URL, widths, task, capture paths, console errors.
