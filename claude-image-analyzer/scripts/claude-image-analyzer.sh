#!/bin/bash
# Claude Image Analyzer Script
# Analyzes an image using Claude Code CLI with --print mode
# Usage: claude-image-analyzer.sh <image-path> [optional-prompt]

set -euo pipefail

IMAGE_PATH="${1:-}"
CUSTOM_PROMPT="${2:-Describe this image in detail. Focus on the main subjects, colors, composition, and any notable details.}"

if [ -z "$IMAGE_PATH" ]; then
    echo "Error: No image path provided" >&2
    echo "Usage: $0 <image-path> [optional-prompt]" >&2
    exit 1
fi

if [ ! -f "$IMAGE_PATH" ]; then
    echo "Error: Image not found: $IMAGE_PATH" >&2
    exit 1
fi

# Use Claude Code in print mode (non-interactive, skips trust prompts)
# -p flag automatically skips the "trust this folder" dialog
claude -p "$CUSTOM_PROMPT" -- "$IMAGE_PATH"
