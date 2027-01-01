import {
  accentLineIndex,
  layoutBalancedLines
} from '@/components/share/textLayout'

// 测试环境没有 Canvas；用接近海报宋体的全角/半角宽度模拟 measureText。
function measureLikeSong(fontSize = 88) {
  return text =>
    Array.from(String(text)).reduce((width, char) => {
      if (/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(char)) {
        return width + fontSize
      }
      if (/\s/.test(char)) return width + fontSize * 0.28
      return width + fontSize * 0.55
    }, 0)
}

describe('layoutBalancedLines', () => {
  test('长中文标题优先按标点和意群换行，不拆开“为什么/出海”等词', () => {
    const title = '非洲人买手机，为什么先看传音？传音出海模式、份额与风险拆解'

    const lines = layoutBalancedLines(title, measureLikeSong(88), 845)

    expect(lines).toEqual([
      '非洲人买手机，',
      '为什么先看传音？',
      '传音出海模式、',
      '份额与风险拆解'
    ])
    lines.forEach(line => {
      expect(measureLikeSong(88)(line)).toBeLessThanOrEqual(845)
    })
    expect(accentLineIndex(lines)).toBe(1)
    expect(lines[accentLineIndex(lines)]).toBe('为什么先看传音？')
  })

  test('保护英文、数字、连字符词和空格词边界', () => {
    const title = 'DeepSeek Harness 与 AI-Brain V2 的 2026 年出海复盘'
    const measure = measureLikeSong(64)

    const lines = layoutBalancedLines(title, measure, 620)

    expect(lines.join(' ')).toContain('DeepSeek Harness')
    expect(lines.some(line => line.includes('AI-Brain'))).toBe(true)
    expect(lines.some(line => line.includes('2026'))).toBe(true)
    lines.forEach(line => {
      expect(measure(line)).toBeLessThanOrEqual(620)
    })

    const narrow = layoutBalancedLines(
      'DeepSeek Harness AI-Brain',
      measureLikeSong(40),
      190
    )
    expect(narrow).toEqual(['DeepSeek', 'Harness', 'AI-Brain'])
  })

  test('闭合标点不会出现在行首，并支持显式换行', () => {
    const text = '第一行标题\n第二行很长的标题内容，需要自动排版。'
    const lines = layoutBalancedLines(text, measureLikeSong(56), 500)

    expect(lines[0]).toBe('第一行标题')
    expect(lines.slice(1).join('')).toContain('第二行很长的标题内容')
    lines.forEach(line => {
      expect(line).not.toMatch(/^[，。！？、；：”’）》]/)
    })
  })
})
