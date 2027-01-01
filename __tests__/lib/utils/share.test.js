/**
 * @jest-environment node
 */
import {
  buildEmailShareUrl,
  buildWeiboShareUrl,
  resolveShareUrl
} from '@/lib/utils/share'

describe('resolveShareUrl', () => {
  test('优先使用 canonical', () => {
    expect(
      resolveShareUrl({
        canonical: 'https://example.com/article/a',
        link: 'https://other.com',
        href: '/article/b'
      })
    ).toBe('https://example.com/article/a')
  })

  test('用 LINK + href 拼接并收敛斜杠', () => {
    expect(
      resolveShareUrl({
        link: 'https://example.com/',
        href: '/article/a'
      })
    ).toBe('https://example.com/article/a')
  })

  test('无服务端信息时回退 asPath', () => {
    expect(resolveShareUrl({ asPath: '/article/a?x=1#frag' })).toBe(
      '/article/a?x=1'
    )
  })
})

describe('share url builders', () => {
  test('微博分享参数被编码', () => {
    const url = buildWeiboShareUrl({
      url: 'https://example.com/a?b=1',
      title: '大橙子的文章',
      image: 'https://example.com/c.jpg'
    })
    expect(url).toContain('https://service.weibo.com/share/share.php?')
    expect(decodeURIComponent(url)).toContain(
      'url=https://example.com/a?b=1'
    )
    expect(url).toContain(encodeURIComponent('大橙子的文章'))
    expect(url).toContain('pic=')
  })

  test('邮件分享包含主题、正文与链接', () => {
    const url = buildEmailShareUrl({
      url: 'https://example.com/a',
      title: '标题',
      summary: '摘要'
    })
    expect(url.startsWith('mailto:?')).toBe(true)
    expect(decodeURIComponent(url)).toContain('subject=标题')
    expect(decodeURIComponent(url)).toContain('摘要')
    expect(decodeURIComponent(url)).toContain('https://example.com/a')
  })
})
