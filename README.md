# 七种武器 - 万能开发提示词

**[中文](README.md) | [English](README-en.md)**

> 古龙《七种武器》× 方法论编程辅助 — 以武侠精神对抗 AI 编程的认知偏差

灵感来自古龙的经典武侠小说《七种武器》。每种武器象征一种品质，对应一种思维方法论，用于对抗 AI 编程中特定的认知偏差。支持 **15+ 主流 AI Coding 工具**。

## 武器谱

| 武器 | 象征 | 命令 | 方法论 | 对抗的偏差 |
|------|------|------|--------|-----------|
| 长生剑 | 笑 | `socratic` | 苏格拉底诘问 | 虚假理解的"我懂了" |
| 孔雀翎 | 信心 | `dia` | 辩证法分析 | 一言堂、视野局限 |
| 碧玉刀 | 诚实 | `fence` | 切斯特顿围栏 | 盲目重构 |
| 多情环 | 仇恨 | `inversion` | 逆向思维 | 正向推理盲区 |
| 霸王枪 | 勇气 | `occam` | 奥卡姆剃刀 | 过度设计 |
| 离别钩 | 戒骄 | `pareto` | 帕累托分析 | 平均用力 |
| 一口箱子 | 不放弃 | `principles` | 第一性原理 | 类比思维陷阱 |
| 天机棒 | 万能 | `autocode` | 方法论导航 | 万能 |

### 武器解读

**长生剑 — 笑**
> 最锋利的剑不及动人的微笑。苏格拉底诘问以轻松的追问揭示隐藏的假设和矛盾，如同长生剑的主人，以笑破局。

**孔雀翎 — 信心**
> 孔雀翎早已遗失，但持有者因相信其存在而击败强敌。辩证法通过多角色质证建立对方案的信心，信心源于充分的辩证。

**碧玉刀 — 诚实**
> 少年段玉凭借纯真与诚信化解江湖阴谋。切斯特顿围栏要求诚实面对代码存在的原因，不自欺欺人，不盲目删除。

**多情环 — 仇恨**
> 仇恨如环般循环无尽。逆向思维从失败模式反推防御，斩断恶性循环——不是问"怎么成功"，而是问"怎么失败"。

**霸王枪 — 勇气**
> 一个人只要有勇气去冒险，天下无不可解之事。奥卡姆剃刀需要勇气砍掉不必要的实体，直指本质，如无必要勿增。

**离别钩 — 戒骄**
> 离别钩名虽寓离别，实为守护所爱。帕累托分析分离关键少数与平庸多数，戒除平均用力的骄傲，聚焦真正重要的事。

**一口箱子 — 不放弃**
> 未完成的武器代表永不言弃的信念。第一性原理追问到底，永不放弃直到拆解到最基本的事实，从确认的命题重建方案。

**天机棒 — 万能**
> 兵器谱排名第一，天机老人孙白发之如意棒。如意者，随心所欲也——无论面对何种复杂问题，天机棒都能智能推荐最适配的方法论，甚至组合多种武器协同作战。一棒在手，天下无不可解之事。

### 常用组合

- `socratic` → `dia` — 需求模糊的新功能（先笑后辩）
- `fence` → `pareto` — 重构优先级排序（先诚实后戒骄）
- `principles` → `dia` — 重要技术决策（先不放弃后信心）
- `inversion` → `pareto` — 可靠性提升（先破后立）
- `dia` → `inversion` → `occam` — 新功能完整设计（信心→破→勇）

## 支持的工具

### 共享格式（一份文件，多个工具通用）

| 文件夹 | 格式 | 支持的工具 |
|--------|------|-----------|
| `claude-code/` | `.claude/commands/` YAML frontmatter | Claude Code, Claude for IDE |
| `agent-skills/` | `SKILL.md` Agent Skills 规范 | Goose, Crush, OpenClaw, CodeBuddy |
| `cursor/` | `.mdc` Cursor Rules 格式 | Cursor, TRAE |
| `cline/` | 纯 Markdown 合并文件 | Cline, Roo Code, Kilo |

### 独立格式

| 文件夹 | 支持的工具 |
|--------|-----------|
| `opencode/` | OpenCode |
| `droid/` | Droid |
| `lingma/` | Lingma |
| `qoder/` | Qoder |

## 快速安装

### 安装参数

```bash
node install.mjs --tool <工具名>
```

| 参数 | 工具 | 作用域 | 说明 |
|------|------|--------|------|
| `claude-code` | Claude Code | 用户级 | 同时适用于 Claude for IDE |
| `cursor` | Cursor | 项目级 | 同时适用于 TRAE |
| `agent-skills` | Goose / Crush / OpenClaw / CodeBuddy | 项目级 | Agent Skills 规范 |
| `cline` | Cline | 项目级 | 同时适用于 Roo Code、Kilo |
| `opencode` | OpenCode | 项目级 | |
| `droid` | Droid | 项目级 | |
| `lingma` | Lingma | 项目级 | |
| `qoder` | Qoder | 项目级 | |

```bash
# 查看所有支持的安装目标
node install.mjs --list

# 一键安装所有工具到当前项目
node install.mjs --all

# 指定安装路径
node install.mjs --tool cursor --path /path/to/project
```

### 手动安装

<details>
<summary>点击展开手动安装命令</summary>

将 `dist/<tool>/sword/` 下的文件复制到对应工具的配置目录：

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

## 使用方法

安装后，在 AI Coding 工具的对话中使用斜杠命令：

```
/sword:socratic 用户要批量审批功能          # 长生剑 · 笑
/sword:dia 为退料单增加批量审批功能          # 孔雀翎 · 信心
/sword:fence src/legacy/                    # 碧玉刀 · 诚实
/sword:inversion 支付接口的防御设计           # 多情环 · 仇恨
/sword:occam 当前的缓存方案是否过度设计       # 霸王枪 · 勇气
/sword:pareto 接口响应太慢需要优化           # 离别钩 · 戒骄
/sword:principles 我们需要引入 Redis 做缓存  # 一口箱子 · 不放弃
/sword:autocode 准备重构订单模块             # 无剑 · 选择
```

> 对于 Cline/Roo/Kilo 等不支持斜杠命令的工具，在对话中输入武器名或方法论名称并描述需求即可。

## 从源码构建

```bash
# 修改 shared/ 目录下的方法论文件
# 然后重新构建
node build.mjs

# 只生成指定工具
node build.mjs --tool cursor
```

## 项目结构

```
七种武器/
├── shared/           # 7 种武器 + 1 导航的核心 prompt 内容
├── dist/             # 构建输出（工具适配文件）
│   ├── claude-code/  # Claude Code / Claude for IDE
│   ├── agent-skills/ # Goose / Crush / OpenClaw / CodeBuddy
│   ├── cursor/       # Cursor / TRAE
│   ├── cline/        # Cline / Roo Code / Kilo
│   ├── opencode/     # OpenCode
│   ├── droid/        # Droid
│   ├── lingma/       # Lingma
│   └── qoder/        # Qoder
├── build.mjs         # 构建脚本
├── install.mjs       # 安装脚本
└── README.md
```

## 致敬

项目名和武器映射灵感来自 **古龙** 的经典武侠小说《七种武器》与《兵器谱》。古龙用七种奇门武器象征人性的七种品质——笑、信心、诚实、仇恨、勇气、戒骄、不放弃。而兵器谱排名第一的天机棒（如意棒），则是超越一切具体武器的万能之选。

> "第一种武器不是剑，而是笑。" —— 古龙

## License

MIT
