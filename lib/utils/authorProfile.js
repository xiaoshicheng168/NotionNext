/**
 * 作者资料归一化：公开署名、简介与已核实联系方式/社交链接。
 * 纯数据处理，不直接读取配置，方便单测；组件层负责从 siteConfig 取值。
 */

export const AUTHOR_LINK_FIELDS = [
  { key: 'email', label: '邮箱' },
  { key: 'weibo', label: '微博' },
  { key: 'xiaohongshu', label: '小红书' },
  { key: 'douyin', label: '抖音' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'github', label: 'GitHub' },
  { key: 'twitter', label: 'X / Twitter' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'telegram', label: 'Telegram' },
  { key: 'bilibili', label: 'Bilibili' },
  { key: 'youtube', label: 'YouTube' }
]

function normalizeHttpUrl(value) {
  const url = typeof value === 'string' ? value.trim() : ''
  if (!url) return ''
  return /^https?:\/\//i.test(url) ? url : ''
}

/**
 * 根据原始配置生成作者卡链接；未配置或非法的链接不输出，避免假入口。
 * @param {Record<string,string>} values 已解密的联系方式（email 传明文邮箱）
 * @returns {Array<{key:string,label:string,href:string}>}
 */
export function buildAuthorLinks(values = {}) {
  const links = []
  AUTHOR_LINK_FIELDS.forEach(field => {
    const raw = values[field.key]
    let href = ''
    if (field.key === 'email') {
      const email = typeof raw === 'string' ? raw.trim() : ''
      if (email) {
        href = /^mailto:/i.test(email) ? email : `mailto:${email}`
      }
    } else {
      href = normalizeHttpUrl(raw)
    }
    if (href) {
      links.push({ key: field.key, label: field.label, href })
    }
  })
  return links
}

/**
 * 归一化作者公开资料。name 为公开署名（大橙子）；
 * bio 允许保留已确认的真实背书（肖世程），由配置层决定文案。
 */
export function normalizeAuthorProfile(raw = {}) {
  const name = typeof raw.name === 'string' ? raw.name.trim() : ''
  const bio = typeof raw.bio === 'string' ? raw.bio.trim() : ''
  const avatar = normalizeHttpUrl(raw.avatar) ||
    (typeof raw.avatar === 'string' && raw.avatar.trim().startsWith('/')
      ? raw.avatar.trim()
      : '')
  const links = Array.isArray(raw.links) ? raw.links : buildAuthorLinks(raw)
  return { name, bio, avatar, links }
}

export default normalizeAuthorProfile
