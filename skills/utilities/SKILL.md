---
name: utilities
description: "Developer utilities router; PDF text extraction goes to the documents skill."
---

# Utilities

Unified skill for developer utility and tooling workflows.

## Workflow Routing

| Request Pattern | Route To |
|---|---|
| PDF text extraction, PDF table extraction, extract text from a PDF file, PDF content (routes to the `documents` skill, not Parser) | `documents` skill |
