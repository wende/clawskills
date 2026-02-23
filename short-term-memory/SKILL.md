# Short-Term Memory Skill

Simple session analysis tool that reads recent OpenClaw sessions and generates a summary report.

## How It Works

1. Reads the last 10 session files from the session files directory (see `SKILLS.md`)
2. Extracts user and assistant messages with timestamps
3. Formats data as clean text and saves to a prompt file
4. **For full analysis:** Spawn a mini agent with the file path (mini agent reads the file itself)
5. Saves final report with summary and top 20 most important messages

## Usage

### Basic Usage (Format Data)

```bash
python3 scripts/analyze_sessions.py
```

This will:
- Read last 10 sessions
- Format messages with timestamps
- Save prompt to: `output/prompt_for_mini_agent.txt`

### Full Analysis (With Mini Agent)

**From within an OpenClaw session** (where `sessions_spawn` tool is available):

1. Run the analyzer to format data:
   ```bash
   python3 scripts/analyze_sessions.py
   ```

2. Spawn a mini agent with the file path (NOT the content):
   ```
   Use sessions_spawn with:
   - task: "You are analyzing OpenClaw session history. Read the file at: output/prompt_for_mini_agent.txt and provide: 1) A brief summary (2-3 sentences) of what these sessions were about, 2) The 20 most important individual messages with exact verbatim content, speaker, date/time, and 1 sentence explaining why it's important. Output in markdown format."
   - label: "memory-analyzer"
   - model: the analysis model from SKILLS.md
   ```

3. Save the mini agent's output to:
   `output/latest_report.md`

**IMPORTANT:** Do NOT read the file yourself — pass only the file path to the mini agent. The mini agent has read access and will fetch the content itself. This avoids loading large files into context.

### Output Files

| File | Description |
|------|-------------|
| `output/prompt_for_mini_agent.txt` | Formatted session data + analysis instructions |
| `output/latest_report.md` | Final analysis report (after mini agent) |

## Report Format

The final report includes:
- **Summary:** 2-3 sentences describing what the sessions were about
- **Top 20 Messages:** Most important messages with:
  - Exact verbatim content
  - Speaker (user/assistant)
  - Timestamp
  - Why it's important

## Requirements

- Python 3.8+
- Access to the session files directory (see `SKILLS.md`)
- For full analysis: Run from within OpenClaw session (for `sessions_spawn` tool)

## How It Works (Technical)

The script:
1. Scans the session files directory (see `SKILLS.md`) for `.jsonl` files
2. Parses JSONL format to extract messages (skipping deleted files)
3. Formats data as clean text with session IDs, dates, and messages
4. Saves formatted prompt to output directory
5. When run with mini agent: analyzes and returns structured report

No complex scoring or deduplication — just read, format, analyze, save.
