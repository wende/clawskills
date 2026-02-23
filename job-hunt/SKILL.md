# Job Hunt Skill

## Overview

This skill searches and tracks job opportunities matching the user's target profile.

## Profile Reference

Read the strategy file specified in workspace `SKILLS.md` to understand what roles to look for.

## Process

When asked to "find jobs" or "search for jobs", follow this workflow:

1. **Read JOBS.md** — Check the jobs tracking file (see `SKILLS.md`) for existing tracked jobs (to avoid duplicates)
2. **Read strategy** — Read the strategy file (see `SKILLS.md`) to understand target roles
3. **Search** — Use `web_search` tool (NOT a CLI) to find relevant job openings matching the target roles
4. **Filter** — Ignore any offers already in JOBS.md
5. **Filter** — Apply location, company, and culture filters from `SKILLS.md`
6. **Research** — For **3** promising leads, use `web_search` again to research company culture/compensation
   - **⚠️ "Competitive" is NOT a salary** — Research until you find actual numbers from the same company for similar roles.
7. **Document** — Write to the jobs tracking file (see `SKILLS.md`) with full details (see format below)
10. **⚠️ NEVER delete** — Never remove or modify existing entries in JOBS.md. Only add new ones.

## Job Entry Format

```markdown
## Company Name - Job Title

- **URL:** https://... (REQUIRED - must have direct link to job posting)
- **Location:** Remote / City, Country
- **Compensation:** $XXX-YYY or ~$XXXk (estimated)
- **About The Company & The Role:** [1-3 sentences describing what the company does AND what the role involves]

### Why
- Reason it's a good fit

### Cons
- Downsides
```

## When Done

Write everything to the jobs tracking file (see `SKILLS.md`). No need to report out loud — just summarize briefly:
- How many new offers found
- If they're worth pursuing

## Notes

- See `SKILLS.md` for company preferences and compensation research sources
