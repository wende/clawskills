#!/bin/bash
# Notion TODO details - fetches page content/blocks

NOTION_KEY=$(cat ~/.config/notion/api_key 2>/dev/null || echo "")
if [ -z "$NOTION_KEY" ]; then
    echo "Error: Notion API key not found"
    exit 1
fi

PAGE_ID="${1:-30f29fb7-23de-8169-a94e-feada39927ee}"

curl -s "https://api.notion.com/v1/blocks/${PAGE_ID}/children" \
    -H "Authorization: Bearer $NOTION_KEY" \
    -H "Notion-Version: 2025-09-03" | jq -r '
.results | 
map(
    select(.type == "paragraph" or .type == "heading_1" or .type == "heading_2" or .type == "heading_3" or .type == "bulleted_list_item" or .type == "to_do")
) | 
map(
    if .type == "paragraph" then .paragraph.rich_text[].text.content // ""
    elif .type == "heading_1" then "# " + (.heading_1.rich_text[].text.content // "")
    elif .type == "heading_2" then "## " + (.heading_2.rich_text[].text.content // "")
    elif .type == "heading_3" then "### " + (.heading_3.rich_text[].text.content // "")
    elif .type == "bulleted_list_item" then "- " + (.bulleted_list_item.rich_text[].text.content // "")
    elif .type == "to_do" then "- [\(if .to_do.checked then "x" else " " end)] " + (.to_do.rich_text[].text.content // "")
    else ""
    end
) | .[]
'
