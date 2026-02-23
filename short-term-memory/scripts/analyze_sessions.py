#!/usr/bin/env python3
"""
Short-term memory analysis script.
Reads last 10 session files and saves formatted data for a mini agent to analyze.

IMPORTANT: This script does NOT spawn the mini agent itself, nor does it read 
the file back into context. It simply saves the formatted data to a file and 
provides instructions to pass the FILE PATH to a mini agent. The mini agent 
will read the file itself.
"""

import json
import os
import subprocess
import sys
from datetime import datetime
from pathlib import Path

SESSIONS_DIR = Path.home() / ".openclaw" / "agents" / "main" / "sessions"
SKILL_DIR = Path(__file__).parent.parent
OUTPUT_FILE = SKILL_DIR / "output" / "latest_report.md"


def get_recent_sessions(limit: int = 10) -> list[Path]:
    """Get the most recent session files by modification time."""
    if not SESSIONS_DIR.exists():
        raise FileNotFoundError(f"Sessions directory not found: {SESSIONS_DIR}")
    
    # Get all .jsonl files (not deleted ones)
    files = [
        f for f in SESSIONS_DIR.iterdir() 
        if f.is_file() 
        and f.suffix == ".jsonl" 
        and ".deleted." not in f.name
    ]
    
    # Sort by modification time (most recent first)
    files.sort(key=lambda f: f.stat().st_mtime, reverse=True)
    
    return files[:limit]


def parse_session_file(filepath: Path) -> dict:
    """Parse a session JSONL file and extract relevant data."""
    session_data = {
        "id": filepath.stem,
        "created": datetime.fromtimestamp(filepath.stat().st_mtime).isoformat(),
        "messages": []
    }
    
    with open(filepath, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                entry = json.loads(line)
                # Only extract user and assistant messages
                if entry.get("type") == "message":
                    msg = entry.get("message", {})
                    role = msg.get("role")
                    if role in ("user", "assistant"):
                        content_parts = msg.get("content", [])
                        text_parts = []
                        for part in content_parts:
                            if isinstance(part, dict) and part.get("type") == "text":
                                text_parts.append(part.get("text", ""))
                        
                        text = "\n".join(text_parts)
                        # Skip empty messages
                        if text.strip():
                            session_data["messages"].append({
                                "role": role,
                                "timestamp": entry.get("timestamp", ""),
                                "text": text
                            })
            except json.JSONDecodeError:
                continue
    
    return session_data


def format_sessions_for_prompt(sessions: list[dict]) -> str:
    """Format session data as clean text for the mini agent."""
    lines = []
    lines.append("=" * 60)
    lines.append("OPENCLAW SESSION HISTORY")
    lines.append("=" * 60)
    lines.append("")
    
    for session in sessions:
        lines.append(f"\n{'='*60}")
        lines.append(f"SESSION: {session['id']}")
        lines.append(f"DATE: {session['created']}")
        lines.append(f"MESSAGES: {len(session['messages'])}")
        lines.append("=" * 60)
        
        for msg in session["messages"]:
            ts = msg["timestamp"]
            role = msg["role"].upper()
            # Truncate very long messages for context window
            text = msg["text"]
            if len(text) > 2000:
                text = text[:2000] + "\n[...truncated...]"
            
            lines.append(f"\n[{ts}] {role}:")
            lines.append(text)
        
        lines.append("\n")
    
    return "\n".join(lines)


def save_prompt_file(sessions_text: str) -> Path:
    """Save formatted session data to a file for the mini agent to read."""
    prompt = f"""You are analyzing OpenClaw session history. Given the following sessions with messages, provide:
1. A brief summary (2-3 sentences) of what these sessions were about
2. The 20 most important individual messages, with:
   - The exact verbatim message content
   - Who said it (user/assistant)
   - Date/time
   - 1 sentence explaining why it's important

Sessions data:
{sessions_text}
"""
    
    prompt_file = SKILL_DIR / "output" / "prompt_for_mini_agent.txt"
    prompt_file.parent.mkdir(parents=True, exist_ok=True)
    with open(prompt_file, 'w', encoding='utf-8') as f:
        f.write(prompt)
    
    return prompt_file


def generate_instructions(prompt_file: Path) -> str:
    """Generate instructions for spawning the mini agent."""
    return f"""# Analysis Pending

The session data has been formatted and saved to:
`{prompt_file}`

## To Complete the Analysis

**DO NOT read the file yourself.** Pass only the file path to a mini agent.

Spawn a mini agent with this exact task:

```
You are analyzing OpenClaw session history. Read the file at:
/Users/wende/.openclaw/workspace/skills/short_term_memory/output/prompt_for_mini_agent.txt
and provide:
1. A brief summary (2-3 sentences) of what these sessions were about
2. The 20 most important individual messages, with:
   - The exact verbatim message content
   - Who said it (user/assistant)
   - Date/time
   - 1 sentence explaining why it's important

Output your analysis in markdown format.
```

**Why pass the file path?** 
The mini agent has read access and will fetch the content itself. This avoids loading large files into your context window.

---

## Sessions Summary

Total sessions analyzed: See file
Total messages: See file

**Next step:** Spawn mini agent with the file path above, then save the result to:
`{OUTPUT_FILE}`
"""


def main():
    print("Short-term Memory Analyzer")
    print("=" * 40)
    
    # Get recent sessions
    print(f"\nReading last 10 sessions from {SESSIONS_DIR}...")
    session_files = get_recent_sessions(10)
    print(f"Found {len(session_files)} session files")
    
    # Parse sessions
    print("\nParsing session data...")
    sessions = []
    for filepath in session_files:
        try:
            session = parse_session_file(filepath)
            if session["messages"]:
                sessions.append(session)
                print(f"  ✓ {filepath.name}: {len(session['messages'])} messages")
            else:
                print(f"  - {filepath.name}: no messages")
        except Exception as e:
            print(f"  ✗ {filepath.name}: {e}", file=sys.stderr)
    
    if not sessions:
        print("\nNo sessions with messages found.")
        return 1
    
    # Format for mini agent
    print("\nFormatting session data...")
    sessions_text = format_sessions_for_prompt(sessions)
    
    # Save prompt file (mini agent will read it, not us)
    print("\nSaving formatted data to file...")
    try:
        prompt_file = save_prompt_file(sessions_text)
        report = generate_instructions(prompt_file)
    except Exception as e:
        print(f"\nError saving prompt file: {e}", file=sys.stderr)
        report = f"""# Session Analysis Report (Error)

## Sessions Analyzed: {len(sessions)}

Total messages: {sum(len(s['messages']) for s in sessions)}

## Note
Failed to save prompt file. Error: {e}
"""
    
    # Save report
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        f.write(report)
    
    print(f"\n✓ Report saved to: {OUTPUT_FILE}")
    print("\n" + "=" * 40)
    print("REPORT PREVIEW:")
    print("=" * 40)
    print(report[:2000] if len(report) > 2000 else report)
    if len(report) > 2000:
        print(f"\n... [truncated, full report at {OUTPUT_FILE}]")
    
    return 0


if __name__ == "__main__":
    sys.exit(main())
