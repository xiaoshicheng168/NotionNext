import { siteConfig } from '@/lib/config'

// 与 conf/post.config.js 的 POST_URL_PREFIX 默认值保持一致
export const DEFAULT_POST_URL_PREFIX = 'article'

/**
 * 规范化 slug：去首尾空白与前导斜杠；外链 slug 视为不可用于站内路径。
 */
export function normalizePostSlug(slug) {
  if (typeof slug !== 'string') return ''
  const value = slug.trim()
  if (!value || /^https?:\/\//i.test(value)) return ''
  return value.replace(/^\/+/, '')
}

/**
 * 获取可用于兜底链接的静态前缀。
 * 若配置为 article/%year%/%month% 等动态模式，兜底场景缺少日期上下文，
 * 统一回退到默认 article 前缀；正常链接以服务端生成的 post.href 为准。
 */
export function getPostUrlPrefix() {
  const raw = siteConfig('POST_URL_PREFIX', DEFAULT_POST_URL_PREFIX)
  const segments = String(raw ?? DEFAULT_POST_URL_PREFIX)
    .split('/')
    .map(segment => segment.trim())
    .filter(Boolean)
  if (segments.some(segment => segment.includes('%'))) {
    return DEFAULT_POST_URL_PREFIX
  }
  return segments.join('/')
}

/**
 * 解析文章站内链接：优先使用服务端生成的 href，其次按前缀 + slug 兜底。
 * 无法得到合法链接时返回空字符串。
 */
export function getPostHref(post) {
  if (post?.href) return post.href
  const slug = normalizePostSlug(post?.slug)
  if (!slug) return ''
  const prefix = getPostUrlPrefix()
  return prefix ? `/${prefix}/${slug}` : `/${slug}`
}

export default getPostHref
