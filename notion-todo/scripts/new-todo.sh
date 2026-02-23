#!/bin/bash
# Notion TODO new - creates a new TODO card in Backlog

NOTION_KEY=$(cat ~/.config/notion/api_key 2>/dev/null || echo "")
if [ -z "$NOTION_KEY" ]; then
    echo "Error: Notion API key not found"
    exit 1
fi

TITLE="${1}"
if [ -z "$TITLE" ]; then
    echo "Usage: $0 \"Task title\""
    exit 1
fi

DATABASE_ID="2b229fb7-23de-80aa-88e7-e4e46b1f1719"

RESPONSE=$(curl -s -X POST "https://api.notion.com/v1/pages" \
    -H "Authorization: Bearer $NOTION_KEY" \
    -H "Notion-Version: 2025-09-03" \
    -H "Content-Type: application/json" \
    -d "{
        \"parent\": {\"database_id\": \"$DATABASE_ID\"},
        \"properties\": {
            \"Title\": {\"title\": [{\"text\": {\"content\": \"$TITLE\"}}]},
            \"Status\": {\"select\": {\"name\": \"Backlog\"}}
        }
    }")

if echo "$RESPONSE" | jq -e '.id' > /dev/null 2>&1; then
    ID=$(echo "$RESPONSE" | jq -r '.id')
    URL=$(echo "$RESPONSE" | jq -r '.url')
    echo "✅ Created: $TITLE"
    echo "   ID: $ID"
    echo "   URL: $URL"
else
    echo "❌ Error creating TODO:"
    echo "$RESPONSE" | jq '.'
    exit 1
fi
