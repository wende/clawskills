#!/bin/bash
# Notion TODO move - changes status of a TODO card

NOTION_KEY=$(cat ~/.config/notion/api_key 2>/dev/null || echo "")
if [ -z "$NOTION_KEY" ]; then
    echo "Error: Notion API key not found"
    exit 1
fi

PAGE_ID="${1}"
STATUS="${2}"

# Valid statuses
VALID_STATUSES="Backlog|In Progress|Done|Archived"

if [ -z "$PAGE_ID" ] || [ -z "$STATUS" ]; then
    echo "Usage: $0 <page_id> <status>"
    echo ""
    echo "Valid statuses:"
    echo "  Backlog"
    echo "  In Progress"
    echo "  Done"
    echo "  Archived"
    echo ""
    echo "Examples:"
    echo "  $0 30f29fb7-23de-8169-a94e-feada39927ee Done"
    echo "  $0 \"Write a job-hunting skill\" Done"
    exit 1
fi

# If PAGE_ID contains space, it's likely a title not an ID
if [[ "$PAGE_ID" =~ \ |\' ]]; then
    echo "Error: First argument must be a page ID, not a title"
    exit 1
fi

# Validate status
if ! echo "$STATUS" | grep -qE "^($VALID_STATUSES)$"; then
    echo "Error: Invalid status '$STATUS'"
    echo "Valid: Backlog, In Progress, Done, Archived"
    exit 1
fi

RESPONSE=$(curl -s -X PATCH "https://api.notion.com/v1/pages/${PAGE_ID}" \
    -H "Authorization: Bearer $NOTION_KEY" \
    -H "Notion-Version: 2025-09-03" \
    -H "Content-Type: application/json" \
    -d "{
        \"properties\": {
            \"Status\": {\"select\": {\"name\": \"$STATUS\"}}
        }
    }")

if echo "$RESPONSE" | jq -e '.id' > /dev/null 2>&1; then
    echo "✅ Moved to $STATUS"
else
    echo "❌ Error:"
    echo "$RESPONSE" | jq '.message // .'
    exit 1
fi
