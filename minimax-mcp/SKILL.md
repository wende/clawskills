# MiniMax MCP Tools Skill

Use MiniMax's MCP server for web search and vision analysis.

## Prerequisites

```bash
# Install mcptools CLI
brew tap f/mcptools
brew install mcp

# Or via Go
go install github.com/f/mcptools/cmd/mcptools@latest
```

## Environment Setup

Set these environment variables (already configured in your shell):

```bash
export MINIMAX_API_KEY="<your-api-key>"
export MINIMAX_API_HOST="<api-host>"
```

See workspace `SKILLS.md` for actual values.

## Available Tools

### 1. Web Search (`web_search`)

Google-like web search with organic results.

**Parameters:**
- `query` (string, required): Search query, 3-5 keywords recommended

**Returns:**
- `organic`: Array of results with title, link, snippet, date
- `related_searches`: Suggested related queries
- `base_resp`: Status code and message

**Usage:**
```bash
mcp call web_search \
  --params '{"query":"GLM-5 AI model"}' \
  uvx minimax-coding-plan-mcp -y
```

**Example Response:**
```json
{
  "organic": [
    {
      "title": "GLM-5 - Ollama",
      "link": "https://ollama.com/library/glm-5",
      "snippet": "GLM-5 is a mixture-of-experts model from Z.ai...",
      "date": "Feb 11, 2026"
    }
  ],
  "related_searches": [{"query": "GLM 5 huggingface"}],
  "base_resp": {"status_code": 0, "status_msg": "success"}
}
```

### 2. Image Analysis (`understand_image`)

Vision analysis for images via URL or local file.

**Parameters:**
- `image_source` (string, required): URL or file path
  - URL: `https://example.com/image.jpg`
  - Path: `/Users/.../image.png` or `images/photo.jpg`
  - Note: Strip `@` prefix if present (`@path` → `path`)
- `prompt` (string, required): What to analyze/extract

**Supported Formats:** JPEG, PNG, WebP

**Usage:**
```bash
# Via URL
mcp call understand_image \
  --params '{"image_source":"https://example.com/img.jpg","prompt":"Describe this scene"}' \
  uvx minimax-coding-plan-mcp -y

# Local file
mcp call understand_image \
  --params '{"image_source":"/path/to/photo.png","prompt":"Extract text from this image"}' \
  uvx minimax-coding-plan-mcp -y
```

## Helper Script

Create a wrapper script for easier use:

```bash
#!/bin/bash
# Helper script (see SKILLS.md for path)

set -e

TOOL="$1"
PARAMS="$2"

if [ -z "$TOOL" ] || [ -z "$PARAMS" ]; then
    echo "Usage: $0 <tool_name> '<json_params>'"
    echo "Tools: web_search, understand_image"
    exit 1
fi

mcp call "$TOOL" \
    --params "$PARAMS" \
    uvx minimax-coding-plan-mcp -y
```

Make executable: `chmod +x <helper-script-path>` (see `SKILLS.md`)

**Usage:**
```bash
minimax-mcp.sh web_search '{"query":"latest AI news"}'
minimax-mcp.sh understand_image '{"image_source":"/path/to/img.jpg","prompt":"Describe"}'
```

## Interactive Shell

Explore tools interactively:

```bash
mcp shell uvx minimax-coding-plan-mcp -y

# Inside shell:
> tools          # List available tools
> web_search {"query":"test"}  # Call tool directly
> /q             # Quit
```

## JSON Output

For scripting, use JSON format:

```bash
mcp call web_search \
  --params '{"query":"test"}' \
  -f json \
  uvx minimax-coding-plan-mcp -y | jq '.content[0].text | fromjson'
```

## Troubleshooting

**"Insufficient balance" error:**
- The direct `api.minimax.io/v1/chat/completions` endpoint needs credits
- Use the anthropic endpoint (`api.minimax.io/anthropic/v1/messages`) instead
- Or use the MCP server which works with your subscription

**MCP server not found:**
- Ensure `uvx` is installed: `pip install uv`
- First run may take time to download the package

**Invalid tool name:**
- Use `mcp tools uvx minimax-coding-plan-mcp -y` to list available tools
