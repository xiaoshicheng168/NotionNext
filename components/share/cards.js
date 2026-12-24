import { siteConfig } from '@/lib/config'

/** 分享海报的品牌签名（与 OPC 主题解耦，公共组件自持） */
export const BRAND = {
  siteName: '心想世程',
  creatorNickname: '大橙子',
  realName: '肖世程',
  summary: '读一点世界，玩一点创意，做一点改变。'
}

/** 生成正式公开链接；卡片的 path 必须是站内相对路径（/ 或 /article/:slug） */
export function publicUrl(card) {
  const base = siteConfig('LINK') || 'https://xiaoshicheng.cn'
  const root = new URL(base)
  const url = new URL(card.path, root)
  if (
    url.origin !== root.origin ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error('Invalid public route')
  }
  return url.href
}

/** Notion 文章 → 分享卡（正式链接 /article/:slug） */
export function articleCard(post) {
  return {
    type: 'article',
    title: post?.title || '',
    category: post?.category || '',
    summary: post?.summary || '',
    date: post?.publishDay || post?.lastEditedDay || '',
    path: post?.href || `/${post?.slug || ''}`,
    cover: post?.pageCoverThumbnail || post?.pageCover || ''
  }
}

/** 站点品牌卡（首页分享按钮用）；双模板：温暖漫画版（默认）/ 英伦商务版 */
export function brandCard({ title, cover } = {}) {
  return {
    type: 'brand',
    title: title || BRAND.siteName,
    path: '/',
    cover: cover || '/brand/avatar.png',
    realName: BRAND.realName,
    nickname: BRAND.creatorNickname,
    positioning: '医药大健康 · 企业 AI 赋能',
    region: '佛山 · 广州 · 粤港澳大湾区',
    site: 'xiaoshicheng.cn',
    businessPhoto: '/brand/london-street.jpeg',
    slogan: ['读一点世界，', '玩一点创意，', '做一点改变。']
  }
}
