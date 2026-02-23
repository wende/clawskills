# Config Reference - OpenClaw Configuration Guide

## 📖 Purpose

This skill provides an interactive reference for OpenClaw configuration options, focusing on clarifying what's actually supported in the schema (vs. what might be incorrectly documented elsewhere).

Note: Model names in code examples below are illustrative; see `SKILLS.md` for current values.

## 🎯 What This Covers

- **Model Configuration**: Primary models, fallbacks, aliases
- **Agent Settings**: Default vs. per-agent configurations  
- **Channel Configuration**: WhatsApp, Telegram, Discord settings
- **Environment Variables**: API keys and configuration
- **Schema Validation**: What causes config to fail to load

## 🔧 Model Configuration (Real Implementation)

### Supported: `agents.defaults.model.fallbacks`

```json5
{
  "agents": {
    "defaults": {
      "model": {
        "primary": "kimi-coding/kimi-for-coding",
        "fallbacks": [
          "openai/gpt-5-mini", 
          "zai/glm-4.5-air"
        ]
      }
    }
  }
}
```

### NOT Supported: Agent-specific fallback chains

```json5
// ❌ This DOES NOT WORK - invalid schema
{
  "agents": {
    "research": {
      "model": {
        "primary": "google-antigravity/claude-opus-4.5-thinking",
        "fallbacks": ["kimi-coding/kimi-for-coding"]
      }
    },
    "coding": {
      "model": {
        "primary": "kimi-coding/kimi-for-coding", 
        "fallbacks": ["openai/gpt-4o-mini"]
      }
    }
  }
}
```

## 📚 Official Documentation Sources

### Primary Resources
See workspace `SKILLS.md` for local documentation paths (schema reference, examples, agent defaults).

### Online Access
- **Docs**: https://docs.openclaw.ai
- **GitHub**: https://github.com/openclaw/openclaw

## 🔍 Model Configuration Deep Dive

### What's Actually Supported
✅ `agents.defaults.model.primary`  
✅ `agents.defaults.model.fallbacks` (array of strings)  
✅ `agents.defaults.models` (alias definitions)  

### What's NOT Supported  
❌ Per-agent model configurations (`agents.research.model`)  
❌ Per-task-type fallback chains  
❌ Dynamic model selection based on task type

### Real-World Alternatives
1. **Skill-level hints**: Override model in individual skills (like `research/SKILL.md`)
2. **Session switching**: Use `/model` command per session  
3. **Manual overrides**: Switch model when needed

## 🚨 Common Config Pitfalls

### 1. Invalid Agent Sections
```json5
// ❌ Invalid - agents only supports "defaults"
{
  "agents": {
    "research": { "model": {...} },
    "coding": { "model": {...} }
  }
}
```

### 2. Missing Fallback Schema
```json5
// ❌ Invalid - fallbacks must be strings, not objects
{
  "agents": {
    "defaults": {
      "model": {
        "fallbacks": [
          { "primary": "...", "fallbacks": [...] }
        ]
      }
    }
  }
}
```

### 3. Incorrect Path References
```json5
// ❌ Invalid - use "agents.defaults" not "agent"
{
  "agent": {
    "model": { "primary": "..." }
  }
}
```

## 🛠️ Configuration Commands

### Validate Config
```bash
openclaw gateway config.get
```

### Check Issues
```bash
openclaw doctor --non-interactive
```

### Partial Update (Safe)
```bash
openclaw gateway config.patch --params '{
  "raw": "{\"agents\":{\"defaults\":{\"model\":{\"primary\":\"new-model\"}}}}",
  "baseHash": "<hash-from-config.get>"
}'
```

### Full Replace (Dangerous)
```bash
openclaw gateway config.apply --params '{
  "raw": "{...full config...}",
  "baseHash": "<hash-from-config.get>"
}'
```

## 📝 Example Configs

### Minimal Working Config
```json5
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
```

### Full Fallback Chain
```json5
{
  "agents": {
    "defaults": {
      "workspace": "~/.openclaw/workspace",
      "model": {
        "primary": "kimi-coding/kimi-for-coding",
        "fallbacks": [
          "openai/gpt-5-mini",
          "zai/glm-4.5-air"
        ]
      },
      "models": {
        "kimi-coding/kimi-for-coding": { "alias": "kimi" },
        "openai/gpt-5-mini": { "alias": "fast" },
        "zai/glm-4.5-air": { "alias": "glm" }
      }
    }
  }
}
```

## 🔄 Migration Guide

### From Misconfig to Working
If you came from a config that had non-working agent-specific fallbacks:

1. **Remove invalid sections** like `agents.research`, `agents.coding`
2. **Keep global defaults** under `agents.defaults`  
3. **Use skill-level overrides** for specific agent needs
4. **Test with `openclaw doctor`** before restarting

### Best Practices
- Always validate with `config.get` before applying changes
- Keep backups of your working config
- Use `config.patch` for partial changes (safer than `config.apply`)
- Test model changes in isolated sessions first

---

*Created: 2026-02-04*  
*Based on: OpenClaw v2026.2.1 schema documentation*