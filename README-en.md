# Seven Weapons - Super Word

**[中文](README.md) | [English](README-en.md)**

> A methodology-driven prompt toolkit for AI coding — 7+1 thinking frameworks to fight cognitive biases in AI-assisted programming.

Inspired by Gu Long's classic wuxia novel *Seven Weapons*. Each weapon symbolizes a human quality, mapped to a thinking methodology that counters a specific cognitive bias in AI-assisted coding. Supports **15+ AI Coding tools**.

## Weapon Registry

| Weapon | Symbol | Command | Methodology | Counters |
|--------|--------|---------|-------------|----------|
| Eternal Sword | Smile | `socratic` | Socratic Questioning | "I understand" illusion |
| Peacock Feather | Confidence | `dia` | Dialectics | Tunnel vision, groupthink |
| Jade Blade | Honesty | `fence` | Chesterton's Fence | Blind refactoring |
| Passion Ring | Hatred | `inversion` | Inversion Thinking | Forward-reasoning blind spots |
| Tyrant Spear | Courage | `occam` | Occam's Razor | Over-engineering |
| Parting Hook | Humility | `pareto` | Pareto Analysis | Equal-effort fallacy |
| Mystery Box | Perseverance | `principles` | First Principles | Analogy-thinking trap |
| Divine Staff | Omnipotent | `autocode` | Methodology Navigator | Universal entry point |

### Weapon Lore

**Eternal Sword — Smile**
> The sharpest blade pales beside a genuine smile. Socratic questioning reveals hidden assumptions through lighthearted yet relentless inquiry.

**Peacock Feather — Confidence**
> The legendary Peacock Feather was long lost, yet its wielder triumphed by believing it existed. Dialectics builds confidence through multi-perspective debate.

**Jade Blade — Honesty**
> Young Duan Yu navigated a web of intrigue through pure honesty. Chesterton's Fence demands we honestly face *why* code exists before tearing it down.

**Passion Ring — Hatred**
> Hatred loops endlessly like a ring. Inversion thinking breaks the cycle by asking "how does this fail?" instead of "how does this succeed?"

**Tyrant Spear — Courage**
> With courage to take risks, nothing is unsolvable. Occam's Razor takes courage to cut away unnecessary entities.

**Parting Hook — Humility**
> Despite its name, the Parting Hook guards what matters most. Pareto Analysis separates the vital few from the trivial many.

**Mystery Box — Perseverance**
> An unfinished weapon representing unyielding resolve. First Principles thinking perseveres until reaching bedrock facts.

**Divine Staff — Omnipotent**
> Ranked #1 in the Weapon Registry. The Divine Staff intelligently recommends the best methodology for any problem, even combining multiple frameworks.

### Common Combinations

- `socratic` → `dia` — Vague requirements (question first, then debate)
- `fence` → `pareto` — Refactoring prioritization (understand first, then prioritize)
- `principles` → `dia` — Critical technical decisions (ground first, then debate)
- `inversion` → `pareto` — Reliability improvements (find failures, then focus)
- `dia` → `inversion` → `occam` — Full new feature design (debate → break → simplify)

## Supported Tools

### Shared Formats (one build, multiple tools)

| Directory | Format | Tools |
|-----------|--------|-------|
| `claude-code/` | `.claude/commands/` YAML frontmatter | Claude Code, Claude for IDE |
| `agent-skills/` | `SKILL.md` Agent Skills spec | Goose, Crush, OpenClaw, CodeBuddy |
| `cursor/` | `.mdc` Cursor Rules format | Cursor, TRAE |
| `cline/` | Plain Markdown combined file | Cline, Roo Code, Kilo |

### Standalone Formats

| Directory | Tools |
|-----------|-------|
| `opencode/` | OpenCode |
| `droid/` | Droid |
| `lingma/` | Lingma |
| `qoder/` | Qoder |

## Quick Install

### Install Options

```bash
node install.mjs --tool <tool-name>
```

| Parameter | Tool | Scope | Notes |
|-----------|------|-------|-------|
| `claude-code` | Claude Code | User-level | Also works for Claude for IDE |
| `cursor` | Cursor | Project-level | Also works for TRAE |
| `agent-skills` | Goose / Crush / OpenClaw / CodeBuddy | Project-level | Agent Skills spec |
| `cline` | Cline | Project-level | Also works for Roo Code, Kilo |
| `opencode` | OpenCode | Project-level | |
| `droid` | Droid | Project-level | |
| `lingma` | Lingma | Project-level | |
| `qoder` | Qoder | Project-level | |

```bash
# List all supported install targets
node install.mjs --list

# Install all tools to current project
node install.mjs --all

# Install to a specific project path
node install.mjs --tool cursor --path /path/to/project
```

### Manual Install

<details>
<summary>Click to expand manual install commands</summary>

Copy files from `dist/<tool>/sword/` to the corresponding tool config directory:

```bash
# Claude Code / Claude for IDE
cp -r dist/claude-code/sword ~/.claude/commands/sword

# Cursor / TRAE
cp -r dist/cursor/sword .cursor/rules/sword

# Agent Skills (Goose, Crush, OpenClaw, CodeBuddy)
cp -r dist/agent-skills/sword .skills/sword

# Cline / Roo Code / Kilo
cp dist/cline/sword.md .clinerules

# OpenCode
cp -r dist/opencode/sword .opencode/commands/sword

# Droid
cp -r dist/droid/sword .droid/commands/sword

# Lingma
cp -r dist/lingma/sword .lingma/rules

# Qoder
cp -r dist/qoder/sword .qoder/commands/sword
```

</details>

## Usage

After installation, use slash commands in your AI coding tool's chat:

```
/sword:socratic User wants batch approval feature       # Eternal Sword · Smile
/sword:dia Add batch approval to return orders          # Peacock Feather · Confidence
/sword:fence src/legacy/                                # Jade Blade · Honesty
/sword:inversion Defense design for payment API         # Passion Ring · Hatred
/sword:occam Is our caching solution over-engineered?   # Tyrant Spear · Courage
/sword:pareto API response is too slow, needs tuning    # Parting Hook · Humility
/sword:principles Should we introduce Redis for caching? # Mystery Box · Perseverance
/sword:autocode Plan to refactor the order module       # Divine Staff · Omnipotent
```

> For tools that don't support slash commands (Cline/Roo/Kilo), simply mention the weapon name or methodology and describe your need in the chat.

## Build from Source

```bash
# Edit methodology files in shared/ directory
# Then rebuild
node build.mjs

# Build for a specific tool only
node build.mjs --tool cursor
```

## Project Structure

```
seven-weapons/
├── shared/           # Core prompt content for 7 weapons + 1 navigator
├── dist/             # Build output (tool-adapted files)
│   ├── claude-code/  # Claude Code / Claude for IDE
│   ├── agent-skills/ # Goose / Crush / OpenClaw / CodeBuddy
│   ├── cursor/       # Cursor / TRAE
│   ├── cline/        # Cline / Roo Code / Kilo
│   ├── opencode/     # OpenCode
│   ├── droid/        # Droid
│   ├── lingma/       # Lingma
│   └── qoder/        # Qoder
├── build.mjs         # Build script
├── install.mjs       # Install script
└── README.md
```

## Acknowledgements

Inspired by **Gu Long's** classic wuxia novel *Seven Weapons* and the *Weapon Registry*. Gu Long used seven exotic weapons to symbolize seven human qualities: smile, confidence, honesty, hatred, courage, humility, and perseverance. The Divine Staff (ranked #1 in the Weapon Registry) transcends all specific weapons as the universal choice.

> "The first weapon is not a sword, but a smile." — Gu Long

## License

MIT
