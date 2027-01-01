import LazyImage from '@/components/LazyImage'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { getPostHref } from '@/lib/utils/postUrl'

const isEnabled = value => value === true || value === 'true' || value === 1

const CATEGORY_COLORS = {
  'AI 与技术': '#2563eb',
  '商业与经营': '#ea580c',
  '医药与健康': '#16a34a',
  '认知与成长': '#9333ea',
  '生活与人文': '#db2777'
}

const CATEGORY_SHORT_LABELS = {
  'AI 与技术': 'AI',
  '商业与经营': '商',
  '医药与健康': '医',
  '认知与成长': '长',
  '生活与人文': '活'
}

/**
 * OPC 自动相关阅读。数据由服务端 getRecommendPost 生成，
 * 排序/降级规则见 lib/utils/recommendPosts.js。
 * 与正文内手工「相关阅读」区分：标题明确为“继续阅读”，不冒充人工推荐。
 */
const RelatedPosts = ({ posts }) => {
  if (!isEnabled(siteConfig('OPC_RELATED_POSTS_ENABLE', 'true'))) return null

  const limit =
    Math.max(1, Math.floor(Number(siteConfig('OPC_RELATED_POST_COUNT', '3'))) || 3)

  const list = (Array.isArray(posts) ? posts : [])
    .filter(post => post && getPostHref(post))
    .slice(0, limit)

  if (list.length === 0) return null

  return (
    <section className='opc-related-posts mt-12' aria-label='相关阅读'>
      <div className='mb-4'>
        <h2 className='text-lg font-semibold'>继续阅读</h2>
        <p className='opc-muted mt-1 text-xs leading-5'>
          按共同标签、分类和最新发布自动推荐
        </p>
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {list.map(post => {
          const href = getPostHref(post)
          const cover = post.pageCoverThumbnail || post.pageCover
          const tags = Array.isArray(post.tags) ? post.tags.slice(0, 2) : []
          const tone = CATEGORY_COLORS[post.category] || '#64748b'
          const shortLabel =
            CATEGORY_SHORT_LABELS[post.category] ||
            (post.category || '记').slice(0, 1)
          return (
            <SmartLink
              key={post.id || href}
              href={href}
              className='opc-record group flex flex-col overflow-hidden'
              style={{ padding: 0 }}
            >
              {cover ? (
                <LazyImage
                  src={cover}
                  alt={`${post.title || '文章'} 封面`}
                  className='h-36 w-full object-cover'
                />
              ) : (
                <div
                  className='opc-post-cover-fallback relative flex h-36 w-full items-center justify-center overflow-hidden'
                  style={{ '--opc-cover-tone': tone }}
                  aria-hidden='true'
                >
                  <span className='opc-cover-mark'>{shortLabel}</span>
                  <span className='opc-cover-label'>
                    {post.category || '心想世程'}
                  </span>
                </div>
              )}
              <div className='flex flex-1 flex-col p-4'>
                <span className='opc-muted text-[11px] tabular-nums'>
                  {post.publishDay || post.lastEditedDay || ''}
                </span>
                <h3 className='mt-1 line-clamp-2 text-sm font-semibold leading-6'>
                  {post.title}
                </h3>
                {post.summary && (
                  <p className='opc-muted mt-2 line-clamp-2 text-xs leading-5'>
                    {post.summary}
                  </p>
                )}
                {(post.category || tags.length > 0) && (
                  <div className='mt-3 flex flex-wrap gap-1.5'>
                    {post.category && (
                      <span className='opc-post-tag opc-post-category'>
                        {post.category}
                      </span>
                    )}
                    {tags.map(tag => (
                      <span key={tag} className='opc-post-tag'>
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </SmartLink>
          )
        })}
      </div>
    </section>
  )
}

export default RelatedPosts
