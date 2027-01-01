import { copyText } from '@/lib/utils/share'

describe('copyText', () => {
  const originalClipboard = navigator.clipboard

  afterEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true,
      writable: true
    })
    jest.restoreAllMocks()
  })

  test('优先使用 Clipboard API', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
      writable: true
    })
    const ok = await copyText('https://example.com/a')
    expect(ok).toBe(true)
    expect(writeText).toHaveBeenCalledWith('https://example.com/a')
  })

  test('Clipboard 不可用时安全降级且不抛异常', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
      writable: true
    })
    const execCommand = jest.fn(() => true)
    Object.defineProperty(document, 'execCommand', {
      value: execCommand,
      configurable: true,
      writable: true
    })
    const ok = await copyText('https://example.com/a')
    expect(ok).toBe(true)
    expect(execCommand).toHaveBeenCalledWith('copy')
  })

  test('空文本直接失败', async () => {
    expect(await copyText('')).toBe(false)
  })
})
