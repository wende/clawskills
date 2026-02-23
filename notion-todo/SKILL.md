# Notion TODO Skill

## Overview

This skill connects to a Notion Kanban board for tracking tasks.

## What is Notion?

Notion is a productivity tool that combines notes, databases, and project management. It lets you create pages, databases (structured data), and organize information flexibly.

## The TODO Database

You have access to a Notion database that serves as a **Kanban board** for tasks the agent should work on.

**Database Details:** See workspace `SKILLS.md` for database ID, data source ID, and URL.

**Properties:**
- **Title** — Task name
- **Status** — Select (see `SKILLS.md` for configured values)
- **Due Date** — Optional date
- **Tags** — Multi-select (see `SKILLS.md` for configured values)

## Commands

### "Look at the TODO list"

When the user says this, fetch the current state of the TODO database using:

```bash
scripts/fetch-todo.sh
```

Parse the YAML output and present it as a readable list, grouped by Status.

---

## Scripts

All scripts are in: `scripts/`

### fetch-todo.sh — List TODOs

```bash
scripts/fetch-todo.sh           # All TODOs
scripts/fetch-todo.sh --tags    # Show available tags
scripts/fetch-todo.sh productivity # Filter by tag
```

**Options:**
- `[tag]` — Filter by tag name (see `SKILLS.md` for available tags)
- `--tags` — List all available tags

**Output:** YAML list with title, status, due_date, tags, url

---

### details-todo.sh — Get TODO content

```bash
scripts/details-todo.sh <page_id>
```

Fetches the page content/blocks (descriptions, notes, etc.).

---

### new-todo.sh — Create new TODO

```bash
scripts/new-todo.sh "Task title"
```

Creates a new TODO in **Backlog** status.

---

### edit-todo.sh — Add content to TODO

```bash
scripts/edit-todo.sh <page_id> "Your content here"
scripts/edit-todo.sh "Your content"  # uses default page
```

Adds a new paragraph block to the TODO page.

---

### move-todo.sh — Change TODO status

```bash
scripts/move-todo.sh <page_id> <status>
```

**Valid statuses:** Backlog, In Progress, Done, Archived

---

## Rules

✅ **Allowed:**
- Read the TODO list
- Add content/notes to cards
- Move cards to Done (change Status to "Done")
- Create new cards with explicit permission

❌ **Never:**
- Delete any cards
- Change the title of any card
- Move cards back from Done to other statuses
- Modify tags or due dates without permission

---

## Requirements

- **curl** — API calls
- **jq** — JSON parsing
- **yq** — JSON to YAML conversion (`brew install yq`)

API key: See `SKILLS.md` for API key path (set up via Notion integration)
