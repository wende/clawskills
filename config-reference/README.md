# Config Reference Skill

📖 Interactive OpenClaw configuration reference with schema clarifications

## 🎯 Purpose

This skill clarifies what's actually supported in OpenClaw's configuration schema, helping you avoid the pitfalls I fell into earlier (like trying to implement non-existent agent-specific fallback chains).

## 📋 Usage

### Command Line Interface
```bash
# View available topics
config-reference

# Get specific help
config-reference help

# Show model configuration docs
config-reference model

# Show agent configuration docs  
config-reference agents

# Show channel configuration docs
config-reference channels

# Show environment configuration docs
config-reference env

# Show complete overview
config-reference all
```

### Features
- ✅ Validates actual OpenClaw schema
- ✅ Shows supported vs. unsupported options
- ✅ Provides working examples
- ✅ Explains common pitfalls
- ✅ References official documentation

## 🚨 Key Clarifications

### What IS Supported:
- `agents.defaults.model.primary`
- `agents.defaults.model.fallbacks` 
- `agents.defaults.models` (aliases)

### What's NOT Supported:
- ❌ `agents.research.model` or similar per-agent configs
- ❌ Task-specific fallback chains
- ❌ Dynamic model selection based on task type

## 📚 Official Documentation Sources

This skill points to and references:
- **Local**: `/opt/homebrew/lib/node_modules/openclaw/docs/`
- **Online**: https://docs.openclaw.ai
- **GitHub**: https://github.com/openclaw/openclaw

## 🛠️ Installation

The skill is automatically available once placed in your workspace:
```bash
# Should be ready to use in OpenClaw
config-reference model
```

## 🔧 Configuration Commands

```bash
# Check current config
openclaw gateway config.get

# Validate config
openclaw doctor --non-interactive

# Safe partial update
openclaw gateway config.patch --params '{"raw":"...","baseHash":"..."}'

# Full replace (dangerous)
openclaw gateway config.apply --params '{"raw":"...","baseHash":"..."}'
```

## 🎯 Created For

This skill addresses real-world confusion about:
- What model configuration options actually exist
- How to implement proper fallback chains
- How to avoid invalid schema issues
- Where to find authoritative documentation

## 📝 Example Output

```bash
$ config-reference model

📋 Model Configuration

# Supported Options

```json5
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
```

... (full documentation continues)
```

---

*Created: 2026-02-04*  
*Author: OpenClaw Team*  
*Version: 1.0.0*