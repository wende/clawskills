#!/usr/bin/env node

/**
 * OpenClaw Config Reference CLI
 * Usage: config-reference [topic]
 * Topics: model, agents, channels, env, all
 */

const fs = require('fs');
const path = require('path');

// Config reference documentation
const configDocs = {
  model: {
    title: "Model Configuration",
    content: `
# Model Configuration

## Supported Options

\`\`\`json5
{
  "agents": {
    "defaults": {
      "model": {
        "primary": "kimi-coding/kimi-for-coding",
        "fallbacks": ["openai/gpt-5-mini", "zai/glm-4.5-air"]
      },
      "models": {
        "kimi-coding/kimi-for-coding": {"alias": "kimi"},
        "openai/gpt-5-mini": {"alias": "fast"},
        "zai/glm-4.5-air": {"alias": "glm"}
      }
    }
  }
}
\`\`\`

## Key Points

✅ **Primary**: Main model to use (required)
✅ **Fallbacks**: Array of backup models (optional)
✅ **Aliases**: Short names for models (optional)

## NOT Supported

❌ Per-agent model configs
❌ Task-specific fallback chains
❌ Dynamic model selection

## Tips

- Use \`config.patch\` for safe changes
- Validate with \`config.get\` before applying
- Test new models in separate sessions
    `
  },
  agents: {
    title: "Agent Configuration", 
    content: `
# Agent Configuration

## Defaults Only

OpenClaw only supports \`agents.defaults\` - no per-agent sections.

\`\`\`json5
{
  "agents": {
    "defaults": {
      "workspace": "~/.openclaw/workspace",
      "maxConcurrent": 4,
      "subagents": {
        "maxConcurrent": 8
      },
      "heartbeat": {
        "every": "50m"
      },
      "thinkingDefault": "medium",
      "compaction": {
        "mode": "safeguard"
      }
    }
  }
}
\`\`\`

## Workspace Setup

The workspace should contain:
- \`AGENTS.md\` - Agent instructions
- \`SOUL.md\` - Personality/boundaries  
- \`TOOLS.md\` - Environment-specific notes
- \`memory/\` - Daily memory files
    `
  },
  channels: {
    title: "Channel Configuration",
    content: `
# Channel Configuration

## WhatsApp

\`\`\`json5
{
  "channels": {
    "whatsapp": {
      "enabled": true,
      "dmPolicy": "pairing",
      "groupPolicy": "allowlist",
      "allowFrom": ["+1234567890"],
      "groups": {
        "*": {"requireMention": true}
      }
    }
  }
}
\`\`\`

## Telegram

\`\`\`json5
{
  "channels": {
    "telegram": {
      "enabled": true,
      "botToken": "token-here",
      "dmPolicy": "pairing", 
      "groupPolicy": "allowlist",
      "execApprovals": {
        "enabled": true,
        "approvers": ["user-id"]
      }
    }
  }
}
\`\`\`

## Discord

\`\`\`json5
{
  "channels": {
    "discord": {
      "enabled": true,
      "token": "bot-token",
      "groupPolicy": "allowlist",
      "blockStreaming": true,
      "execApprovals": {
        "enabled": true, 
        "approvers": ["user-id"]
      }
    }
  }
}
\`\`\`
    `
  },
  env: {
    title: "Environment Configuration", 
    content: `
# Environment Configuration

## API Keys

\`\`\`json5
{
  "env": {
    "OPENAI_API_KEY": "sk-proj-...",
    "ZAI_API_KEY": "key...",
    "BRAVE_API_KEY": "key..."
  }
}
\`\`\`

## Auth Profiles

\`\`\`json5
{
  "auth": {
    "profiles": {
      "kimi-coding:default": {
        "provider": "kimi-coding",
        "mode": "api_key"
      },
      "google-antigravity:default": {
        "provider": "google-antigravity", 
        "mode": "oauth"
      }
    }
  }
}
\`\`\`

## Precedence

1. Process environment variables
2. Shell environment (\`.env\` files)
3. Inline config \`env\` section
    `
  },
  all: {
    title: "Complete Configuration Guide",
    content: `
# Complete Configuration Guide

## File Location
\`~/.openclaw/openclaw.json\`

## Quick Start
\`\`\`json5
{
  "agents": {
    "defaults": {
      "workspace": "~/.openclaw/workspace",
      "model": {
        "primary": "kimi-coding/kimi-for-coding"
      }
    }
  }
}
\`\`\`

## Validation
\`\`\`bash
openclaw gateway config.get
openclaw doctor --non-interactive
\`\`\`

## Common Commands
- \`config.get\` - Show current config
- \`config.patch\` - Partial update  
- \`config.apply\` - Full replacement
- \`doctor\` - Check issues

## Docs
- Local: \`/opt/homebrew/lib/node_modules/openclaw/docs\`
- Online: https://docs.openclaw.ai
    `
  }
};

function showHelp() {
  console.log(`
📖 OpenClaw Config Reference

Usage: config-reference [topic]

Topics:
  model    - Model configuration options
  agents   - Agent settings and limits  
  channels - Channel plugin configs
  env      - Environment variables and auth
  all      - Complete configuration overview

Examples:
  config-reference model
  config-reference agents
  config-reference all

Documentation: /opt/homebrew/lib/node_modules/openclaw/docs
`);
}

function showTopic(topic) {
  const doc = configDocs[topic];
  if (!doc) {
    console.error(`❌ Unknown topic: ${topic}`);
    console.log('Use "config-reference" for help');
    return;
  }
  
  console.log(`\n📋 ${doc.title}\n`);
  console.log(doc.content.trim());
  console.log(`\n🔗 Full docs: https://docs.openclaw.ai`);
}

// Main logic
const args = process.argv.slice(2);
const topic = args[0];

if (!topic || topic === 'help') {
  showHelp();
} else {
  showTopic(topic);
}