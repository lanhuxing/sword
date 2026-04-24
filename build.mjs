/**
 * 七种武器 Skills Builder
 * 从原始 Claude Code 命令文件生成多工具适配的 skills 文件
 *
 * 用法：
 *   node build.mjs              # 生成所有工具适配文件
 *   node build.mjs --tool cursor # 只生成指定工具
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'fs'
import { join, basename, resolve } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const ROOT = __dirname
const SHARED_DIR = join(ROOT, 'shared')
const DIST_DIR = join(ROOT, 'dist')

// 源文件目录：shared/ 是唯一的数据源
// 不从 ~/.claude/commands/ 读取，避免安装后循环覆盖
const SOURCE_DIR = SHARED_DIR

// ============================================================
// 七种武器映射 — 古龙《七种武器》
// ============================================================

const WEAPONS = {
  socratic:    { weapon: '长生剑',   symbol: '笑',     method: '苏格拉底诘问', story: '最锋利的剑不及动人的微笑，以笑喻智' },
  dia:         { weapon: '孔雀翎',   symbol: '信心',   method: '辩证法',       story: '孔雀翎早已遗失，但信心仍在' },
  fence:       { weapon: '碧玉刀',   symbol: '诚实',   method: '切斯特顿围栏', story: '诚实面对代码存在的原因' },
  inversion:   { weapon: '多情环',   symbol: '仇恨',   method: '逆向思维',     story: '仇恨如环般循环，从失败中斩断恶性循环' },
  occam:       { weapon: '霸王枪',   symbol: '勇气',   method: '奥卡姆剃刀',   story: '有勇气砍掉不必要的实体' },
  pareto:      { weapon: '离别钩',   symbol: '戒骄',   method: '帕累托分析',   story: '分离关键与平庸，戒除平均用力的骄傲' },
  principles:  { weapon: '一口箱子', symbol: '不放弃', method: '第一性原理',   story: '追问到底，永不放弃直到基本事实' },
  autocode:    { weapon: '天机棒',   symbol: '万能',   method: '万能入口',     story: '兵器谱排名第一，天机老人孙白发之如意棒，可解一切复杂问题' }
}

// ============================================================
// 工具适配器定义
// ============================================================

const TOOLS = {
  'claude-code': {
    name: 'Claude Code',
    also: ['Claude for IDE'],
    outputDir: 'claude-code',
    installPath: '.claude/commands/sword',
    fileExt: '.md',
    transform(content, meta) {
      const w = WEAPONS[meta.name]
      const allowedTools = getAllowedTools(meta.name)
      const frontmatter = [
        '---',
        `description: 【${w ? w.method : ''}】${meta.description}`,
        `allowed-tools: ${allowedTools}`,
        `argument-hint: ${meta.arguments}`,
        '---',
        ''
      ].join('\n')
      return frontmatter + addWeaponHeader(content, meta, '$ARGUMENTS')
    }
  },

  'agent-skills': {
    name: 'Agent Skills',
    also: ['Goose', 'Crush', 'OpenClaw', 'CodeBuddy'],
    outputDir: 'agent-skills',
    installPath: '.skills/sword',
    fileExt: '.md',
    transform(content, meta) {
      const w = WEAPONS[meta.name]
      const frontmatter = [
        '---',
        `name: sword-${meta.name}`,
        `description: 【${w ? w.method : ''}】${meta.description}`,
        '---',
        ''
      ].join('\n')
      return frontmatter + addWeaponHeader(content, meta, '$ARGUMENTS')
    }
  },

  'cursor': {
    name: 'Cursor',
    also: ['TRAE'],
    outputDir: 'cursor',
    installPath: '.cursor/rules/sword',
    fileExt: '.mdc',
    transform(content, meta) {
      const w = WEAPONS[meta.name]
      const frontmatter = [
        '---',
        `description: 七种武器·${w ? w.method : meta.title} — ${meta.description}`,
        'globs: **/*',
        'alwaysApply: false',
        '---',
        ''
      ].join('\n')
      return frontmatter + addWeaponHeader(content, meta, '$ARGUMENTS')
    }
  },

  'cline': {
    name: 'Cline',
    also: ['Roo Code', 'Kilo'],
    outputDir: 'cline',
    installPath: '.clinerules',
    fileExt: '.md',
    singleFile: true,
    transform(content, meta) {
      // Cline/Roo/Kilo 不支持 frontmatter，使用纯 Markdown
      // 不支持变量，需要将 {{ARGUMENTS}} 替换为说明文字
      return content
        .replace(/\{\{ARGUMENTS\}\}/g, '[用户输入的描述]')
        .replace(/\$ARGUMENTS/g, '[用户输入的描述]')
    },
    combineAll(files) {
      let output = '# 七种武器 — 对抗 AI 编程的认知偏差\n\n'
      output += '> 古龙《七种武器》× 方法论编程辅助。使用方法：在对话中引用武器名称，并描述你的需求。\n\n'
      for (const { meta, content } of files) {
        const w = WEAPONS[meta.name]
        const weaponLabel = w ? `${w.weapon}（${w.symbol}）` : meta.title
        output += `---\n\n## ${weaponLabel}\n\n`
        output += `> ${meta.description}\n\n`
        output += `**使用场景**：${meta.arguments}\n\n`
        // Cline 不支持变量，替换为说明文字
        output += content
          .replace(/\{\{ARGUMENTS\}\}/g, '[用户输入的描述]')
          + '\n\n'
      }
      return output
    }
  },

  'opencode': {
    name: 'OpenCode',
    also: [],
    outputDir: 'opencode',
    installPath: '.opencode/commands/sword',
    fileExt: '.md',
    transform(content, meta) {
      return addWeaponHeader(content, meta, '$ARGUMENTS')
    }
  },

  'droid': {
    name: 'Droid',
    also: [],
    outputDir: 'droid',
    installPath: '.droid/commands/sword',
    fileExt: '.md',
    transform(content, meta) {
      const toolAccess = getDroidToolAccess(meta.name)
      const frontmatter = [
        '---',
        `description: ${meta.description}`,
        `tools: ${toolAccess}`,
        '---',
        ''
      ].join('\n')
      return frontmatter + addWeaponHeader(content, meta, '$ARGUMENTS')
    }
  },

  'lingma': {
    name: 'Lingma',
    also: [],
    outputDir: 'lingma',
    installPath: '.lingma/rules',
    fileExt: '.md',
    transform(content, meta) {
      const frontmatter = [
        '---',
        `name: sword-${meta.name}`,
        `description: ${meta.description}`,
        '---',
        ''
      ].join('\n')
      return frontmatter + addWeaponHeader(content, meta, '$ARGUMENTS')
    }
  },

  'qoder': {
    name: 'Qoder',
    also: [],
    outputDir: 'qoder',
    installPath: '.qoder/commands/sword',
    fileExt: '.md',
    transform(content, meta) {
      const frontmatter = [
        '---',
        `description: ${meta.description}`,
        '---',
        ''
      ].join('\n')
      return frontmatter + addWeaponHeader(content, meta, '$ARGUMENTS')
    }
  }
}

// ============================================================
// 辅助函数
// ============================================================

function replaceArgs(content, syntax) {
  return content.replace(/\{\{ARGUMENTS\}\}/g, syntax)
}

function addWeaponHeader(content, meta, argSyntax) {
  const w = WEAPONS[meta.name]
  if (!w) return replaceArgs(content, argSyntax)

  const header = [
    `> **七种武器 · ${w.weapon}** — 象征「${w.symbol}」：${w.story}\n`,
  ].join('')

  return header + '\n' + replaceArgs(content, argSyntax)
}

function getAllowedTools(name) {
  const base = 'Read(**), Grep(**), Glob(**)'
  if (name === 'fence') {
    return `${base}, Exec(git log, git blame, git show, git diff, git rev-parse)`
  }
  return `${base}, Agent(**)`
}

function getDroidToolAccess(name) {
  if (name === 'fence') {
    return '["read-only", "execute"]'
  }
  return '["read-only", "edit", "execute"]'
}

function parseSourceFile(filePath) {
  const raw = readFileSync(filePath, 'utf-8')

  // 解析 YAML frontmatter
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!fmMatch) {
    return { meta: {}, body: raw }
  }

  const frontmatter = fmMatch[1]
  const body = fmMatch[2]

  // 解析 frontmatter 字段
  const meta = {}
  for (const line of frontmatter.split('\n')) {
    const m = line.match(/^(\w[\w-]*):\s*(.+)/)
    if (m) {
      meta[m[1]] = m[2].trim()
    }
  }

  return { meta, body }
}

function extractMeta(filePath, rawMeta) {
  const name = basename(filePath, '.md')

  // 从原始 frontmatter 或文件名提取元数据
  const description = rawMeta.description || ''
  const arguments_ = rawMeta['argument-hint'] || rawMeta['arguments'] || '<描述你的需求>'

  // 从 description 提取标题和描述
  // 原始格式1: "辩证法分析命令 - 开发前多角色辩证分析..."
  // 原始格式2: "自动代码方法论导航 - 智能分析场景..."
  const descMatch = description.match(/^(.+?)(?:命令)?\s*[-–]\s*(.+)/)
  const title = descMatch ? descMatch[1].trim() : name
  const shortDesc = descMatch ? descMatch[2] : description

  return {
    name,
    title,
    description: shortDesc,
    fullDescription: description,
    arguments: arguments_
  }
}

// ============================================================
// 构建流程
// ============================================================

function loadSources() {
  const sources = []
  const files = readdirSync(SOURCE_DIR).filter(f => f.endsWith('.md'))

  for (const file of files) {
    const filePath = join(SOURCE_DIR, file)
    const { meta: rawMeta, body } = parseSourceFile(filePath)
    const meta = extractMeta(file, rawMeta)

    // 将 body 中的 $ARGUMENTS 替换为 {{ARGUMENTS}} 作为中间格式
    const normalizedBody = body.replace(/\$ARGUMENTS/g, '{{ARGUMENTS}}')

    // 替换标题中的 "Claude Command" 为通用名称
    const universalBody = normalizedBody.replace(
      /^# Claude Command:/gm,
      '#'
    )

    sources.push({ meta, body: universalBody, rawBody: body })
  }

  return sources
}

function generateShared(sources) {
  // shared/ 现在是源文件目录，不再被覆盖
  // 此函数仅用于验证 shared/ 内容完整性
  const files = readdirSync(SHARED_DIR).filter(f => f.endsWith('.md'))
  console.log(`  ✓ shared/ 包含 ${files.length} 个源文件（跳过覆盖）`)
}

function generateToolFiles(toolName, sources) {
  const tool = TOOLS[toolName]
  if (!tool) {
    console.error(`  ✗ 未知工具: ${toolName}`)
    return
  }

  const toolDir = join(DIST_DIR, tool.outputDir)
  mkdirSync(toolDir, { recursive: true })

  if (tool.singleFile && tool.combineAll) {
    // 合并为单文件模式（如 Cline）
    const files = sources.map(s => ({ meta: s.meta, content: s.body }))
    const combined = tool.combineAll(files)
    writeFileSync(join(toolDir, `sword${tool.fileExt}`), combined, 'utf-8')
    console.log(`  ✓ ${toolDir}/ 已生成 (合并模式, ${tool.name})`)
  } else {
    // 每个方法论独立文件
    const subDir = join(toolDir, 'sword')
    mkdirSync(subDir, { recursive: true })

    for (const { meta, body } of sources) {
      const content = tool.transform(body, meta)
      const fileName = `${meta.name}${tool.fileExt}`
      writeFileSync(join(subDir, fileName), content, 'utf-8')
    }
    console.log(`  ✓ ${toolDir}/ 已生成 ${sources.length} 个文件 (${tool.name})`)
  }

  // 生成工具安装说明
  const readme = generateToolReadme(tool, sources)
  writeFileSync(join(toolDir, 'README.md'), readme, 'utf-8')
}

function generateToolReadme(tool, sources) {
  const lines = [
    `# sword - ${tool.name} 适配`,
    '',
    `## 支持工具`,
    '',
    `- **${tool.name}**`,
  ]

  if (tool.also && tool.also.length > 0) {
    for (const name of tool.also) {
      lines.push(`- ${name}`)
    }
  }

  lines.push(
    '',
    '## 安装',
    '',
    '将文件复制到项目根目录的对应位置：',
    '',
    '```bash',
    `# ${tool.name}`,
    `cp -r sword/* ${tool.installPath}/`,
    '```',
    '',
    '## 使用',
    '',
    '在对话中输入对应的方法论命令：',
    ''
  )

  for (const { meta } of sources) {
    const w = WEAPONS[meta.name]
    const weaponTag = w ? `【${w.method}】` : ''
    lines.push(`- \`/sword:${meta.name}\` ${weaponTag} — ${meta.description}`)
  }

  lines.push(
    '',
    '## 武器谱',
    '',
    '| 命令 | 武器 | 象征 | 适用场景 |',
    '|------|------|------|----------|',
  )

  for (const { meta } of sources) {
    const w = WEAPONS[meta.name]
    lines.push(`| ${meta.name} | ${w ? w.weapon : ''} | ${w ? w.symbol : ''} | ${meta.arguments} |`)
  }

  return lines.join('\n') + '\n'
}

// ============================================================
// 主流程
// ============================================================

function main() {
  const args = process.argv.slice(2)
  const filterTool = args.find(a => !a.startsWith('--')) || null

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('  七种武器 Skills Builder')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log()
  console.log(`  源文件目录: ${SOURCE_DIR}`)

  // 清理旧的 dist
  if (existsSync(DIST_DIR)) {
    rmSync(DIST_DIR, { recursive: true })
  }

  // 1. 加载源文件
  const sources = loadSources()
  console.log(`  已加载 ${sources.length} 个方法论命令`)
  console.log()

  // 2. 生成共享文件
  console.log('  [1/2] 生成 shared/ 核心内容...')
  generateShared(sources)
  console.log()

  // 3. 生成各工具适配文件
  const toolNames = filterTool ? [filterTool] : Object.keys(TOOLS)
  console.log(`  [2/2] 生成工具适配文件 (${toolNames.length} 个工具)...`)
  console.log()

  for (const toolName of toolNames) {
    generateToolFiles(toolName, sources)
  }

  console.log()
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('  ✓ 构建完成')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
}

main()
