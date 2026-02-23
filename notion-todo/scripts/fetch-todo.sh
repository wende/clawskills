#!/bin/bash
set -e

# Notion TODO fetcher - converts JSON to YAML using yq
# Usage: fetch-todo.sh [tag] [--tags]

# Check for yq
if ! command -v yq &> /dev/null; then
    echo "Error: yq not found. Install with: brew install yq"
    exit 1
fi

# Load API key
NOTION_KEY=$(cat ~/.config/notion/api_key 2>/dev/null || echo "")
if [ -z "$NOTION_KEY" ]; then
    echo "Error: Notion API key not found. Set NOTION_KEY or ensure ~/.config/notion/api_key exists"
    exit 1
fi

# Parse args
FILTER_TAG=""
SHOW_TAGS=false

for arg in "$@"; do
    case "$arg" in
        --tags)
            SHOW_TAGS=true
            ;;
        -h|--help)
            echo "Usage: fetch-todo.sh [tag] [--tags]"
            echo ""
            echo "Arguments:"
            echo "  tag     Filter by tag name (e.g., productivity, hack)"
            echo "  --tags  Show available tags and exit"
            exit 0
            ;;
        -*)
            echo "Unknown option: $arg"
            exit 1
            ;;
        *)
            FILTER_TAG="$arg"
            ;;
    esac
done

# Database IDs
DATABASE_ID="2b229fb7-23de-80aa-88e7e4e46b1f1719"
DATA_SOURCE_ID="2b229fb7-23de-81a2-b450-000b975b17d8"

# Query the database
echo "Fetching TODO list from Notion..." >&2

RESPONSE=$(curl -s -X POST "https://api.notion.com/v1/data_sources/${DATA_SOURCE_ID}/query" \
    -H "Authorization: Bearer $NOTION_KEY" \
    -H "Notion-Version: 2025-09-03" \
    -H "Content-Type: application/json" \
    -d '{
        "page_size": 100,
        "sorts": [{"property": "Status", "direction": "ascending"}]
    }')

# Check for errors
if echo "$RESPONSE" | jq -e '.results' > /dev/null 2>&1; then
    : # Success
else
    echo "Error querying Notion API:" >&2
    echo "$RESPONSE" | jq '.' >&2
    exit 1
fi

# If --tags, show available tags
if [ "$SHOW_TAGS" = true ]; then
    echo "$RESPONSE" | jq -r '
        [.results[].properties.Tags.multi_select[].name] | 
        unique | 
        "Available tags:" , 
        (.[] | "  - \(.)")
    '
    exit 0
fi

# Convert to YAML with optional tag filter
if [ -n "$FILTER_TAG" ]; then
    echo "$RESPONSE" | jq -c --arg tag "$FILTER_TAG" '
        [.results[] | 
        select(.properties.Tags.multi_select | map(.name) | contains([$tag]))] | 
        map({
            title: (.properties.Title.title[0].text.content // "Untitled"),
            status: (.properties.Status.select.name // "No Status"),
            due_date: (.properties.Due.Date.start // null),
            tags: (.properties.Tags.multi_select | map(.name) // []),
            url: .url
        })
    ' | yq -P '.'
else
    echo "$RESPONSE" | jq -c '
        [.results[] | 
        map({
            title: (.properties.Title.title[0].text.content // "Untitled"),
            status: (.properties.Status.select.name // "No Status"),
            due_date: (.properties.Due.Date.start // null),
            tags: (.properties.Tags.multi_select | map(.name) // []),
            url: .url
        })]
    ' | yq -P '.'
fi
