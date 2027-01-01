/**
 * @jest-environment node
 */
import { getRecommendPosts } from '@/lib/utils/recommendPosts'

let seq = 0
const mkPost = (overrides = {}) => ({
  id: `p${++seq}`,
  type: 'Post',
  status: 'Published',
  title: `文章 ${seq}`,
  tags: [],
  category: '',
  date: '2026-01-01',
  slug: `post-${seq}`,
  href: `/article/post-${seq}`,
  ...overrides
})

describe('getRecommendPosts', () => {
  test('按共同标签数量排序并限制数量', () => {
    const current = mkPost({ id: 'cur', tags: ['出海', '传音'] })
    const oneShared = mkPost({ tags: ['出海'] })
    const twoShared = mkPost({ tags: ['出海', '传音'] })
    const none = mkPost({ tags: ['其他'] })

    const result = getRecommendPosts(
      current,
      [oneShared, twoShared, none],
      2
    )
    expect(result.map(p => p.id)).toEqual([twoShared.id, oneShared.id])
  })

  test('标签不足时用同分类补足', () => {
    const current = mkPost({ id: 'cur', tags: ['出海'], category: '商业' })
    const tagMatch = mkPost({ id: 'tag', tags: ['出海'], category: '其他' })
    const sameCategory = mkPost({
      id: 'cat',
      tags: [],
      category: '商业',
      date: '2026-02-01'
    })
    const unrelated = mkPost({ id: 'none', tags: [], category: '生活' })

    const result = getRecommendPosts(
      current,
      [tagMatch, sameCategory, unrelated],
      3
    )
    expect(result.map(p => p.id)).toEqual([
      tagMatch.id,
      sameCategory.id,
      unrelated.id // 同分类仍不足时由最新文章补足
    ])
  })

  test('无标签文章也能通过同分类和最新文章获得推荐', () => {
    const current = mkPost({ id: 'cur', tags: [], category: '随笔' })
    const sameCategory = mkPost({
      id: 'cat',
      tags: [],
      category: '随笔',
      date: '2026-03-01'
    })
    const latest = mkPost({
      id: 'latest',
      tags: [],
      category: '其他',
      date: '2026-04-01'
    })
    const older = mkPost({
      id: 'older',
      tags: [],
      category: '其他',
      date: '2026-01-01'
    })

    const result = getRecommendPosts(
      current,
      [older, sameCategory, latest],
      2
    )
    expect(result.map(p => p.id)).toEqual([sameCategory.id, latest.id])
  })

  test('按 id 去重，且排除当前页、草稿、密码文章、非 Post 和无链接项', () => {
    const current = mkPost({ id: 'cur', tags: ['a'] })
    const shared = mkPost({ id: 'shared', tags: ['a'] })
    const draft = mkPost({ id: 'draft', tags: ['a'], status: 'Draft' })
    const protectedPost = mkPost({ id: 'pwd', tags: ['a'], password: 'x' })
    const menu = mkPost({ id: 'menu', type: 'Menu', tags: ['a'] })
    const noHref = mkPost({ id: 'nohref', tags: ['a'], slug: '', href: '' })

    const result = getRecommendPosts(
      current,
      [current, shared, shared, draft, protectedPost, menu, noHref],
      10
    )
    expect(result.map(p => p.id)).toEqual([shared.id])
  })

  test('没有可推荐内容时返回空数组', () => {
    const current = mkPost({ id: 'cur' })
    expect(getRecommendPosts(current, [], 3)).toEqual([])
    expect(getRecommendPosts(current, [current], 3)).toEqual([])
  })

  test('count 为 0 或非法时返回空数组', () => {
    const current = mkPost({ id: 'cur', tags: ['a'] })
    const other = mkPost({ tags: ['a'] })
    expect(getRecommendPosts(current, [other], 0)).toEqual([])
    expect(getRecommendPosts(current, [other], 'bad')).toEqual([])
  })

  test('只有 slug 时按文章前缀补全规范 href（默认 /article/<slug>）', () => {
    const current = mkPost({ id: 'cur', tags: ['a'] })
    const other = mkPost({ id: 'slug-only', tags: ['a'], href: '', slug: 'hello' })
    const result = getRecommendPosts(current, [other], 3)
    expect(result[0].href).toBe('/article/hello')
  })

  test('href 缺失且 slug 带前导斜杠时规范化为 /article/<slug>', () => {
    const current = mkPost({ id: 'cur', tags: ['a'] })
    const other = mkPost({
      id: 'slug-leading-slash',
      tags: ['a'],
      href: undefined,
      slug: '/hello-world'
    })
    const result = getRecommendPosts(current, [other], 3)
    expect(result[0].href).toBe('/article/hello-world')
  })

  test('href 与 slug 均无法构成站内链接时不推荐（无 href 兜底失败）', () => {
    const current = mkPost({ id: 'cur', tags: ['a'] })
    const external = mkPost({
      id: 'external-slug',
      tags: ['a'],
      href: '',
      slug: 'https://example.com/x'
    })
    const result = getRecommendPosts(current, [external], 3)
    expect(result).toEqual([])
  })
})
