/**
 * 相关文章推荐（纯函数，可单测）
 *
 * 排序层级：
 * 1. 共同标签数量（多者优先），同分时新文章优先；
 * 2. 标签命中不足时，用同分类文章补足；
 * 3. 仍不足时，用最新已发布文章补足。
 *
 * 去重并排除：当前文章、非 Post 类型、草稿/下架、密码文章、无可访问链接项。
 */

function postTime(p) {
  const raw = p?.publishDate ?? p?.date ?? p?.lastEditedDate ?? 0
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0
  const t = Date.parse(raw)
  return Number.isFinite(t) ? t : 0
}

function sharedTagCount(post, tagSet) {
  const tags = Array.isArray(post?.tags) ? post.tags : []
  let count = 0
  tags.forEach(tag => {
    if (tagSet.has(tag)) count += 1
  })
  return count
}

function resolveHref(post) {
  if (post?.href) return post.href
  const slug = typeof post?.slug === 'string' ? post.slug.trim() : ''
  if (!slug) return ''
  if (/^https?:\/\//i.test(slug)) return ''
  return `/${slug.replace(/^\/+/, '')}`
}

function isEligible(post, currentId) {
  if (!post || post.id === currentId) return false
  if (typeof post.type === 'string' && post.type.indexOf('Post') < 0) {
    return false
  }
  // 只推荐已发布文章；status 缺失时（旧数据）不拦截
  if (post.status && post.status !== 'Published') return false
  // 密码/私密文章不进入推荐
  if (post.password) return false
  if (!resolveHref(post)) return false
  return true
}

function byDateDesc(a, b) {
  return postTime(b) - postTime(a)
}

/**
 * @param {object} currentPost 当前文章
 * @param {Array} allPosts 候选文章（建议已过滤为已发布 Post）
 * @param {number} count 返回数量上限
 * @returns {Array} 推荐文章列表
 */
export function getRecommendPosts(currentPost, allPosts, count = 3) {
  const limit = Math.max(0, Math.floor(Number(count) || 0))
  if (!currentPost || !Array.isArray(allPosts) || limit === 0) return []

  const currentTags = new Set(
    Array.isArray(currentPost.tags) ? currentPost.tags : []
  )
  const currentCategory = currentPost.category || null

  const candidates = allPosts.filter(p => isEligible(p, currentPost.id))

  const selected = []
  const selectedIds = new Set([currentPost.id])
  const push = post => {
    if (!post || selectedIds.has(post.id)) return false
    const href = resolveHref(post)
    if (!href) return false
    post.href = post.href || href
    selectedIds.add(post.id)
    selected.push(post)
    return true
  }

  // 第 1 层：共同标签
  candidates
    .map(post => ({ post, shared: sharedTagCount(post, currentTags) }))
    .filter(item => item.shared > 0)
    .sort((a, b) => {
      if (b.shared !== a.shared) return b.shared - a.shared
      return byDateDesc(a.post, b.post)
    })
    .forEach(item => {
      if (selected.length < limit) push(item.post)
    })

  // 第 2 层：同分类补足（排除已选与标签命中）
  if (selected.length < limit && currentCategory) {
    candidates
      .filter(
        post =>
          !selectedIds.has(post.id) && post.category === currentCategory
      )
      .sort(byDateDesc)
      .forEach(post => {
        if (selected.length < limit) push(post)
      })
  }

  // 第 3 层：最新已发布文章补足
  if (selected.length < limit) {
    candidates
      .filter(post => !selectedIds.has(post.id))
      .sort(byDateDesc)
      .forEach(post => {
        if (selected.length < limit) push(post)
      })
  }

  return selected.slice(0, limit)
}

export default getRecommendPosts
