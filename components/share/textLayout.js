/**
 * 分享卡标题/摘要的多行排版工具。
 *
 * 中文标题没有空格分词，不能只按画布宽度逐字硬切。这里优先在句读和词边界换行，
 * 再在相同行数下平衡各行留白；英文、数字和连字符词不在内部断开。
 */

const WORD_PART = /[A-Za-z0-9'’&._+/\-]/
const SENTENCE_END = /[。！？!?…]$/
const CLAUSE_END = /[，、；：,;:]$/
const CLOSING_PUNCT = /^[，。！？、；：”’）》\]】]/
const OPENING_PUNCT = /[“‘（《\[【]$/

function isAsciiWordChar(char) {
  return /[A-Za-z0-9]/.test(char)
}

function lastChar(value) {
  return Array.from(String(value || '').trim()).at(-1) || ''
}

function firstChar(value) {
  return Array.from(String(value || '').trimStart())[0] || ''
}

/**
 * 判断某个断点是否可用。位置 pos 表示 chars[pos-1] 与 chars[pos] 之间。
 */
function canBreakAt(chars, pos) {
  if (pos <= 0 || pos >= chars.length) return true

  // 空格本身就是英文/数字词组的自然边界，不能被下面的连续词保护规则拦截。
  if (/\s/.test(chars[pos - 1]) || /\s/.test(chars[pos])) return true

  const left = lastChar(chars.slice(0, pos).join(''))
  const right = firstChar(chars.slice(pos).join(''))

  // 不要让闭合标点出现在下一行行首，也不要把开引号留在行尾。
  if (CLOSING_PUNCT.test(right)) return false
  if (OPENING_PUNCT.test(left)) return false

  // 保护 AI-Brain、2026、Qoder CN 等连续英文/数字片段。
  if (WORD_PART.test(left) && WORD_PART.test(right)) return false

  return true
}

function boundaryCost(line, remaining) {
  const left = lastChar(line)
  const right = firstChar(remaining)

  if (!right) return 0
  if (SENTENCE_END.test(left)) return 0
  if (CLAUSE_END.test(left)) return 1

  // 中英数交界处也是自然的词边界。
  if (isAsciiWordChar(left) || isAsciiWordChar(right)) return 4

  // 中文逐字断点是最后兜底，成本高于标点和词边界。
  return 8
}

function layoutParagraph(paragraph, measureText, maxWidth) {
  const chars = Array.from(paragraph)
  const n = chars.length
  const widths = new Map()

  function lineWidth(start, end) {
    const key = `${start}:${end}`
    if (!widths.has(key)) {
      const value = paragraph.slice(start, end).trim()
      widths.set(key, value ? measureText(value) : Number.POSITIVE_INFINITY)
    }
    return widths.get(key)
  }

  // 每行固定成本远大于留白/断点成本，因此先最小化行数，再做行宽和语义平衡。
  const LINE_COST = 1_000_000
  const FILL_WEIGHT = 80
  const dp = new Array(n + 1).fill(null)
  dp[0] = { cost: 0, prev: -1 }

  for (let end = 1; end <= n; end += 1) {
    if (!canBreakAt(chars, end)) continue

    for (let start = 0; start < end; start += 1) {
      if (!dp[start]) continue

      const line = paragraph.slice(start, end).trim()
      if (!line) continue

      const width = lineWidth(start, end)
      if (!Number.isFinite(width) || width > maxWidth + 0.5) continue

      const remaining = paragraph.slice(end)
      const fillRatio = Math.max(0, (maxWidth - width) / maxWidth)
      const cost =
        dp[start].cost +
        LINE_COST +
        FILL_WEIGHT * fillRatio * fillRatio +
        boundaryCost(line, remaining)

      if (!dp[end] || cost < dp[end].cost) {
        dp[end] = { cost, prev: start }
      }
    }
  }

  if (dp[n]) {
    const ranges = []
    let end = n
    while (end > 0) {
      const state = dp[end]
      const start = state.prev
      ranges.unshift(paragraph.slice(start, end).trim())
      end = start
    }
    return ranges.filter(Boolean)
  }

  // 超长英文/数字词等极端情况下，保留旧的逐字硬切兜底，保证仍能出图。
  const fallback = []
  let line = ''
  for (const ch of chars) {
    if (line && measureText(line + ch) > maxWidth) {
      fallback.push(line.trim())
      line = ''
    }
    line += ch
  }
  if (line.trim()) fallback.push(line.trim())
  return fallback
}

/**
 * 按显式换行、标点/词边界和行宽均衡返回多行文本。
 *
 * @param {string} text 原始标题或摘要
 * @param {(value: string) => number} measureText 使用当前 canvas font 测量宽度
 * @param {number} maxWidth 最大文本宽度（px）
 * @returns {string[]}
 */
export function layoutBalancedLines(text, measureText, maxWidth) {
  const normalized = String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\f\v]+/g, ' ')
    .trim()

  if (!normalized) return []

  const measure =
    typeof measureText === 'function' ? measureText : () => maxWidth
  const width = Number(maxWidth)

  return normalized
    .split('\n')
    .map(part => part.trim())
    .filter(Boolean)
    .flatMap(part => layoutParagraph(part, measure, width))
}

/**
 * 选择标题强调行。两行以内延续原有“第二行红色”的卡片设计；
 * 多行时只强调完整的疑问/感叹句，避免红色落在被切碎的词上。
 *
 * @param {string[]} lines
 * @returns {number} 行下标；没有合适强调行时返回 -1
 */
export function accentLineIndex(lines) {
  if (!Array.isArray(lines) || lines.length === 0) return -1
  if (lines.length === 1) return -1
  if (lines.length === 2) return 1

  const questionIndex = lines.findIndex(line =>
    /[？?！!]\s*$/.test(String(line).trim())
  )
  if (questionIndex >= 0) return questionIndex

  // 多行陈述标题中，第二行是完整分句时延续红色强调；否则不硬标碎词。
  if (lines[1] && /[，、；：,;:]$/.test(String(lines[1]).trim())) return 1

  return -1
}
