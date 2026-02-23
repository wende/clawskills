#!/bin/bash
# Notion TODO edit - adds content to a TODO card

NOTION_KEY=$(cat ~/.config/notion/api_key 2>/dev/null || echo "")
if [ -z "$NOTION_KEY" ]; then
    echo "Error: Notion API key not found"
    exit 1
fi

PAGE_ID="${1}"
CONTENT="${2}"

if [ -z "$PAGE_ID" ] || [ -z "$CONTENT" ]; then
    echo "Usage: $0 <page_id> \"Your content here\""
    echo "  or: $0 \"Your content here\"  (uses default job-hunting page)"
    exit 1
fi

# If only one arg, assume it's content and use default page
if [ -z "$CONTENT" ]; then
    CONTENT="$PAGE_ID"
    PAGE_ID="30f29fb7-23de-8169-a94e-feada39927ee"
fi

RESPONSE=$(curl -s -X PATCH "https://api.notion.com/v1/blocks/${PAGE_ID}/children" \
    -H "Authorization: Bearer $NOTION_KEY" \
    -H "Notion-Version: 2025-09-03" \
    -H "Content-Type: application/json" \
    -d "{
        \"children\": [
            {
                \"object\": \"block\",
                \"type\": \"paragraph\",
                \"paragraph\": {
                    \"rich_text\": [{\"text\": {\"content\": \"$CONTENT\"}}]
                }
            }
        ]
    }")

if echo "$RESPONSE" | jq -e '.results[0].id' > /dev/null 2>&1; then
    ID=$(echo "$RESPONSE" | jq -r '.results[0].id')
    echo "✅ Added to TODO: $CONTENT"
    echo "   Block ID: $ID"
else
    echo "❌ Error adding content:"
    echo "$RESPONSE" | jq '.'
    exit 1
fi
