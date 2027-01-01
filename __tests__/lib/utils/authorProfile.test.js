/**
 * @jest-environment node
 */
import {
  buildAuthorLinks,
  normalizeAuthorProfile
} from '@/lib/utils/authorProfile'

describe('buildAuthorLinks', () => {
  test('只输出已配置且合法的链接，邮箱自动补 mailto', () => {
    const links = buildAuthorLinks({
      email: '834455850@qq.com',
      weibo: '',
      xiaohongshu: 'https://www.xiaohongshu.com/user/profile/abc',
      facebook: 'not-a-url',
      github: undefined
    })
    expect(links).toEqual([
      { key: 'email', label: '邮箱', href: 'mailto:834455850@qq.com' },
      {
        key: 'xiaohongshu',
        label: '小红书',
        href: 'https://www.xiaohongshu.com/user/profile/abc'
      }
    ])
  })

  test('已经带 mailto: 的邮箱不重复拼接', () => {
    const links = buildAuthorLinks({ email: 'mailto:a@b.com' })
    expect(links[0].href).toBe('mailto:a@b.com')
  })

  test('全部为空时返回空数组（不渲染假链接）', () => {
    expect(buildAuthorLinks({})).toEqual([])
  })
})

describe('normalizeAuthorProfile', () => {
  test('修剪空白并接受站内相对头像路径', () => {
    const profile = normalizeAuthorProfile({
      name: ' 大橙子 ',
      bio: ' 肖世程（大橙子） ',
      avatar: '/brand/avatar-square.png'
    })
    expect(profile.name).toBe('大橙子')
    expect(profile.bio).toContain('肖世程')
    expect(profile.avatar).toBe('/brand/avatar-square.png')
  })

  test('非法头像地址被清空', () => {
    const profile = normalizeAuthorProfile({ avatar: 'javascript:alert(1)' })
    expect(profile.avatar).toBe('')
  })

  test('未显式传 links 时由原始联系方式生成', () => {
    const profile = normalizeAuthorProfile({
      name: '大橙子',
      email: 'a@b.com'
    })
    expect(profile.links).toContainEqual({
      key: 'email',
      label: '邮箱',
      href: 'mailto:a@b.com'
    })
  })
})
