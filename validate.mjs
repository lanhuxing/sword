/**
 * 七种武器 验证脚本
 * 不安装任何工具即可检查所有生成文件的正确性
 *
 * 用法：
 *   node validate.mjs          # 运行所有检查
 *   node validate.mjs --fix    # 自动修复可修复的问题
 */

import { readFileSync, readdirSync, existsSync } from 'fs'
import { join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const ROOT = __dirname
const SHARED_DIR = join(ROOT, 'shared')
const DIST_DIR = join(ROOT, 'dist')

// 预期的方法论列表
const WEAPONS = [
  'autocode', 'dia', 'fence', 'inversion', 'occam', 'pareto', 'principles', 'socratic'
]

// 每种工具的预期格式
const TOOL_SPECS = {
  'claude-code': {
    dir: 'sword',
    ext: '.md',
    requiredFrontmatter: ['description', 'allowed-tools', 'argument-hint'],
    forbiddenPatterns: [/\{\{ARGUMENTS\}\}/],
    requiredPatterns: [/\$ARGUMENTS/]
  },
  'agent-skills': {
    dir: 'sword',
    ext: '.md',
    requiredFrontmatter: ['name', 'description'],
    forbiddenPatterns: [/\{\{ARGUMENTS\}\}/],
    requiredPatterns: [/\$ARGUMENTS/]
  },
  'cursor': {
    dir: 'sword',
    ext: '.mdc',
    requiredFrontmatter: ['description', 'globs', 'alwaysApply'],
    forbiddenPatterns: [/\{\{ARGUMENTS\}\}/],
    requiredPatterns: [/\$ARGUMENTS/]
  },
  'cline': {
    singleFile: 'sword.md',
    noFrontmatter: true,
    requiredPatterns: [/\[用户输入的描述\]/],
    forbiddenPatterns: [/\$ARGUMENTS/, /\{\{ARGUMENTS\}\}/],
    mustContainWeapons: true
  },
  'opencode': {
    dir: 'sword',
    ext: '.md',
    noFrontmatter: true,
    forbiddenPatterns: [/\{\{ARGUMENTS\}\}/],
    requiredPatterns: [/\$ARGUMENTS/]
  },
  'droid': {
    dir: 'sword',
    ext: '.md',
    requiredFrontmatter: ['description', 'tools'],
    forbiddenPatterns: [/\{\{ARGUMENTS\}\}/],
    requiredPatterns: [/\$ARGUMENTS/]
  },
  'lingma': {
    dir: 'sword',
    ext: '.md',
    requiredFrontmatter: ['name', 'description'],
    forbiddenPatterns: [/\{\{ARGUMENTS\}\}/],
    requiredPatterns: [/\$ARGUMENTS/]
  },
  'qoder': {
    dir: 'sword',
    ext: '.md',
    requiredFrontmatter: ['description'],
    forbiddenPatterns: [/\{\{ARGUMENTS\}\}/],
    requiredPatterns: [/\$ARGUMENTS/]
  }
}

// ============================================================
// 检查项
// ============================================================

let totalChecks = 0
let passed = 0
let failed = 0
const failures = []

function check(name, ok, detail) {
  totalChecks++
  if (ok) {
    passed++
    console.log(`  ✅ ${name}`)
  } else {
    failed++
    failures.push({ name, detail })
    console.log(`  ❌ ${name}: ${detail}`)
  }
}

// 1. Shared 文件完整性
function checkShared() {
  console.log('\n📦 Shared 核心内容\n')

  for (const w of WEAPONS) {
    const filePath = join(SHARED_DIR, `${w}.md`)
    check(`${w}.md 存在`, existsSync(filePath), '文件不存在')
  }

  for (const w of WEAPONS) {
    const filePath = join(SHARED_DIR, `${w}.md`)
    if (!existsSync(filePath)) continue

    const content = readFileSync(filePath, 'utf-8')
    const fm = parseFrontmatter(content)

    check(`${w}.md frontmatter 完整`,
      fm.weapon && fm.symbol && fm.description,
      `缺少字段: ${['weapon', 'symbol', 'description'].filter(k => !fm[k]).join(', ')}`
    )

    check(`${w}.md 包含执行指令`,
      content.includes('执行指令') || content.includes('执行流程'),
      '缺少执行流程/指令段落'
    )

    check(`${w}.md 包含核心原则`,
      content.includes('核心原则'),
      '缺少核心原则段落'
    )
  }
}

// 2. 各工具文件完整性
function checkToolFiles() {
  console.log('\n🔧 工具适配文件\n')

  for (const [toolName, spec] of Object.entries(TOOL_SPECS)) {
    const toolDir = join(DIST_DIR, toolName)
    check(`${toolName}/ 目录存在`, existsSync(toolDir), '目录不存在')

    if (!existsSync(toolDir)) continue

    if (spec.singleFile) {
      // 单文件模式
      const filePath = join(toolDir, spec.singleFile)
      check(`${toolName}/${spec.singleFile} 存在`, existsSync(filePath), '文件不存在')

      if (!existsSync(filePath)) continue
      const content = readFileSync(filePath, 'utf-8')

      // 检查不应有 YAML frontmatter
      if (spec.noFrontmatter) {
        check(`${toolName} 无 YAML frontmatter`,
          !content.startsWith('---\n'),
          '不应包含 YAML frontmatter'
        )
      }

      // 检查必须包含所有武器
      if (spec.mustContainWeapons) {
        for (const w of WEAPONS) {
          const weaponNames = {
            autocode: '天机棒', dia: '孔雀翎', fence: '碧玉刀',
            inversion: '多情环', occam: '霸王枪', pareto: '离别钩',
            principles: '一口箱子', socratic: '长生剑'
          }
          check(`${toolName} 包含 ${weaponNames[w]}`,
            content.includes(weaponNames[w]),
            `未找到武器 ${weaponNames[w]}`
          )
        }
      }

      // 检查禁止的模式
      checkPatterns(toolName, spec.singleFile, content, spec)
    } else {
      // 多文件模式
      const subDir = join(toolDir, spec.dir)

      for (const w of WEAPONS) {
        const fileName = `${w}${spec.ext}`
        const filePath = join(subDir, fileName)
        check(`${toolName}/${fileName} 存在`, existsSync(filePath), '文件不存在')

        if (!existsSync(filePath)) continue
        const content = readFileSync(filePath, 'utf-8')

        // 检查 frontmatter
        if (spec.requiredFrontmatter) {
          const fm = parseFrontmatter(content)
          for (const field of spec.requiredFrontmatter) {
            check(`${toolName}/${w} frontmatter.${field}`,
              !!fm[field],
              `缺少 ${field} 字段`
            )
          }
        }

        // 检查武器标签
        const weaponNames = {
          autocode: '天机棒', dia: '孔雀翎', fence: '碧玉刀',
          inversion: '多情环', occam: '霸王枪', pareto: '离别钩',
          principles: '一口箱子', socratic: '长生剑'
        }
        check(`${toolName}/${w} 武器标签【${weaponNames[w]}】`,
          content.includes(weaponNames[w]),
          `未找到武器标签 ${weaponNames[w]}`
        )

        // 检查模式（autocode 是导航命令，不需要 $ARGUMENTS）
        const isAutocode = w === 'autocode'
        checkPatterns(toolName, `${spec.dir}/${fileName}`, content, spec, isAutocode)
      }
    }
  }
}

// 3. README 存在性
function checkReadmes() {
  console.log('\n📄 README 文件\n')

  for (const toolName of Object.keys(TOOL_SPECS)) {
    const readmePath = join(DIST_DIR, toolName, 'README.md')
    check(`${toolName}/README.md 存在`, existsSync(readmePath), '文件不存在')
  }

  check('根目录 README.md 存在', existsSync(join(ROOT, 'README.md')), '文件不存在')
  check('package.json 存在', existsSync(join(ROOT, 'package.json')), '文件不存在')
  check('build.mjs 存在', existsSync(join(ROOT, 'build.mjs')), '文件不存在')
  check('install.mjs 存在', existsSync(join(ROOT, 'install.mjs')), '文件不存在')
}

// 4. 跨工具一致性
function checkConsistency() {
  console.log('\n🔗 跨工具一致性\n')

  // 所有工具的核心内容应一致（不含 frontmatter）
  const sharedContents = {}
  for (const w of WEAPONS) {
    const filePath = join(SHARED_DIR, `${w}.md`)
    if (!existsSync(filePath)) continue
    const content = readFileSync(filePath, 'utf-8')
    // 提取 body（去掉 frontmatter）
    const body = content.replace(/^---\n[\s\S]*?\n---\n/, '')
    sharedContents[w] = normalizeForCompare(body)
  }

  // 检查多文件工具的内容与 shared 一致
  for (const [toolName, spec] of Object.entries(TOOL_SPECS)) {
    if (spec.singleFile) continue

    for (const w of WEAPONS) {
      if (!sharedContents[w]) continue
      const filePath = join(DIST_DIR, toolName, spec.dir, `${w}${spec.ext}`)
      if (!existsSync(filePath)) continue

      const content = readFileSync(filePath, 'utf-8')
      const body = content.replace(/^---\n[\s\S]*?\n---\n/, '')
      const normalized = normalizeForCompare(body)

      // 不要求完全一致（因为变量替换不同），但核心段落应存在
      check(`${toolName}/${w} 内容完整`,
        normalized.includes('核心原则') && normalized.includes('执行指令') || normalized.includes('执行流程'),
        '缺少核心段落'
      )
    }
  }

  // 检查变量替换无遗漏
  check('shared/ 无 $ARGUMENTS 残留',
    !hasPatternInDir(SHARED_DIR, /\$ARGUMENTS/),
    'shared/ 中不应有 $ARGUMENTS（应为 {{ARGUMENTS}}）'
  )

  check('shared/ 使用 {{ARGUMENTS}}',
    hasPatternInDir(SHARED_DIR, /\{\{ARGUMENTS\}\}/),
    'shared/ 中应使用 {{ARGUMENTS}} 作为变量占位符'
  )
}

// ============================================================
// 辅助函数
// ============================================================

function parseFrontmatter(content) {
  const fm = {}
  const match = content.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return fm

  for (const line of match[1].split('\n')) {
    const m = line.match(/^([\w-]+):\s*(.+)/)
    if (m) fm[m[1]] = m[2].trim()
  }
  return fm
}

function normalizeForCompare(text) {
  return text
    .replace(/\{\{ARGUMENTS\}\}/g, '___ARGS___')
    .replace(/\$ARGUMENTS/g, '___ARGS___')
    .replace(/\[用户输入的描述\]/g, '___ARGS___')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function checkPatterns(toolName, fileName, content, spec, skipArgsRequired = false) {
  if (spec.forbiddenPatterns) {
    for (const pattern of spec.forbiddenPatterns) {
      const match = content.match(pattern)
      check(`${toolName}/${fileName} 无禁止模式 ${pattern}`,
        !match,
        `发现禁止内容: ${match ? match[0] : ''}`
      )
    }
  }

  if (spec.requiredPatterns && !skipArgsRequired) {
    for (const pattern of spec.requiredPatterns) {
      check(`${toolName}/${fileName} 包含必需模式 ${pattern}`,
        pattern.test(content),
        `缺少必需内容`
      )
    }
  }
}

function hasPatternInDir(dir, pattern) {
  for (const file of readdirSync(dir)) {
    const content = readFileSync(join(dir, file), 'utf-8')
    if (pattern.test(content)) return true
  }
  return false
}

// ============================================================
// 主流程
// ============================================================

function main() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('  七种武器 验证器')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

  checkShared()
  checkToolFiles()
  checkReadmes()
  checkConsistency()

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`  检查完成: ${passed}/${totalChecks} 通过`)
  if (failed > 0) {
    console.log(`  ⚠️  ${failed} 个检查未通过:`)
    for (const f of failures) {
      console.log(`     - ${f.name}: ${f.detail}`)
    }
  } else {
    console.log('  ✓ 所有检查通过')
  }
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

  process.exit(failed > 0 ? 1 : 0)
}

main()
