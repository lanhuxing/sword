/**
 * 七种武器 安装脚本
 * 将技能文件安装到指定工具的配置目录
 *
 * 用法：
 *   node install.mjs --tool claude-code          # 安装到 Claude Code
 *   node install.mjs --tool cursor --path ./myproject  # 安装到指定项目
 *   node install.mjs --all                       # 安装到所有工具
 *   node install.mjs --list                      # 列出支持的安装目标
 */

import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs'
import { join, resolve, basename } from 'path'
import { execSync } from 'child_process'
import { fileURLToPath } from 'url'
import { homedir } from 'os'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const ROOT = __dirname
const DIST_DIR = join(ROOT, 'dist')

// 安装目标定义
const INSTALL_TARGETS = {
  'claude-code': {
    label: 'Claude Code',
    scope: 'user',
    getPath(base) {
      return join(base === 'project' ? process.cwd() : homedir(), '.claude', 'commands', 'sword')
    }
  },
  'claude-ide': {
    label: 'Claude for IDE',
    scope: 'project',
    getPath(base) {
      return join(base === 'project' ? process.cwd() : homedir(), '.claude', 'commands', 'sword')
    },
    source: 'claude-code'
  },
  'agent-skills': {
    label: 'Agent Skills (Goose/Crush/OpenClaw/CodeBuddy)',
    scope: 'project',
    getPath(base) {
      return join(process.cwd(), '.skills', 'sword')
    }
  },
  'cursor': {
    label: 'Cursor',
    scope: 'project',
    getPath() {
      return join(process.cwd(), '.cursor', 'rules', 'sword')
    }
  },
  'trae': {
    label: 'TRAE',
    scope: 'project',
    getPath() {
      return join(process.cwd(), '.trae', 'rules', 'sword')
    },
    source: 'cursor'
  },
  'cline': {
    label: 'Cline',
    scope: 'project',
    getPath() {
      return join(process.cwd(), '.clinerules')
    }
  },
  'roo': {
    label: 'Roo Code',
    scope: 'project',
    getPath() {
      return join(process.cwd(), '.roo', 'rules')
    },
    source: 'cline'
  },
  'kilo': {
    label: 'Kilo',
    scope: 'project',
    getPath() {
      return join(process.cwd(), '.kilo', 'rules')
    },
    source: 'cline'
  },
  'opencode': {
    label: 'OpenCode',
    scope: 'project',
    getPath() {
      return join(process.cwd(), '.opencode', 'commands', 'sword')
    }
  },
  'droid': {
    label: 'Droid',
    scope: 'project',
    getPath() {
      return join(process.cwd(), '.droid', 'commands', 'sword')
    }
  },
  'lingma': {
    label: 'Lingma',
    scope: 'project',
    getPath() {
      return join(process.cwd(), '.lingma', 'rules', 'sword')
    }
  },
  'qoder': {
    label: 'Qoder',
    scope: 'project',
    getPath() {
      return join(process.cwd(), '.qoder', 'commands', 'sword')
    }
  }
}

function parseArgs() {
  const args = process.argv.slice(2)
  const opts = { tool: null, all: false, list: false, path: null }

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--all') opts.all = true
    else if (args[i] === '--list') opts.list = true
    else if (args[i] === '--path' && args[i + 1]) opts.path = args[++i]
    else if (args[i] === '--tool' && args[i + 1]) opts.tool = args[++i]
    else if (!args[i].startsWith('--')) opts.tool = args[i]
  }

  return opts
}

function listTargets() {
  console.log('支持的安装目标：\n')
  const maxLen = Math.max(...Object.values(INSTALL_TARGETS).map(t => t.label.length))

  for (const [key, target] of Object.entries(INSTALL_TARGETS)) {
    const padded = target.label.padEnd(maxLen + 2)
    const scope = target.scope === 'user' ? '(用户级)' : '(项目级)'
    console.log(`  ${key.padEnd(15)} ${padded} ${scope}`)
  }

  console.log('\n使用 --all 安装所有项目级工具')
}

function installTool(toolName, customPath) {
  const target = INSTALL_TARGETS[toolName]
  if (!target) {
    console.error(`  ✗ 未知工具: ${toolName}`)
    return false
  }

  const sourceDir = target.source
    ? join(DIST_DIR, target.source)
    : join(DIST_DIR, toolName)

  if (!existsSync(sourceDir)) {
    console.error(`  ✗ 源文件不存在: ${sourceDir}`)
    return false
  }

  const installPath = customPath
    ? join(resolve(customPath), target.getPath('project').split('/').pop())
    : target.getPath()

  mkdirSync(installPath, { recursive: true })

  // 查找源文件：优先从 sword/ 子目录读取，否则从顶层读取
  const subDir = join(sourceDir, 'sword')
  const readDir = existsSync(subDir) && statSync(subDir).isDirectory() ? subDir : sourceDir

  const files = readdirSync(readDir).filter(f =>
    (f.endsWith('.md') || f.endsWith('.mdc')) && !f.startsWith('README')
  )

  let copied = 0
  for (const file of files) {
    const src = join(readDir, file)
    const dest = join(installPath, file)
    copyFileSync(src, dest)
    copied++
  }

  console.log(`  ✓ ${target.label} → ${installPath} (${copied} 个文件)`)
  return true
}

function main() {
  const opts = parseArgs()

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('  七种武器 安装器')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log()

  if (opts.list) {
    listTargets()
    return
  }

  // dist/ 不存在时自动构建
  if (!existsSync(DIST_DIR)) {
    console.log('  dist/ 不存在，正在自动构建...\n')
    try {
      execSync('node build.mjs', { cwd: ROOT, stdio: 'inherit' })
      console.log()
    } catch (e) {
      console.error('  ✗ 自动构建失败，请手动运行: node build.mjs\n')
      return
    }
  }

  if (opts.all) {
    console.log('  安装所有工具到当前项目...\n')
    for (const toolName of Object.keys(INSTALL_TARGETS)) {
      installTool(toolName, opts.path)
    }
  } else if (opts.tool) {
    installTool(opts.tool, opts.path)
  } else {
    console.log('  用法: node install.mjs --tool <工具名>')
    console.log('        node install.mjs --all')
    console.log('        node install.mjs --list')
    console.log()
    listTargets()
  }

  console.log()
}

main()
