import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Comment from '@/components/Comment'
import ArticleLock from '@/components/ArticleLock'
import LazyImage from '@/components/LazyImage'
import NotionPage from '@/components/NotionPage'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { getPostHref as resolvePostHref } from '@/lib/utils/postUrl'
import { themeConsoleStyle } from '@/lib/themeConsoleStyle'
import { useRouter } from 'next/router'
import { Moon, Sun } from '@/components/HeroIcons'
import CONFIG from './config'
import dynamic from 'next/dynamic'
import { decryptEmail } from '@/lib/plugins/mailEncrypt'
import { articleCard, brandCard } from '@/components/share/cards'
import ShareBar from './components/ShareBar'
import AuthorCard from './components/AuthorCard'
import RelatedPosts from './components/RelatedPosts'
import CommunityCta from './components/CommunityCta'

const PosterShare = dynamic(() => import('@/components/share/Share'), {
  ssr: false
})

const c = key => siteConfig(key, CONFIG[key], CONFIG)
const list = key =>
  String(c(key) || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
const siteName = () =>
  c('OPC_NAME') || siteConfig('TITLE') || siteConfig('AUTHOR') || '个人主页'
const pageTitle = () =>
  c('OPC_TITLE') || siteConfig('AUTHOR') || siteConfig('TITLE') || '个人主页'

const isExternal = href => typeof href === 'string' && /^https?:\/\//.test(href)

/** 保留为未来素材（原流水线方向定义），当前首页不再渲染 */
const PIPELINE = [
  {
    step: '01',
    name: '立项',
    meta: 'ready',
    detail: '只选一个最小可验证目标，写清边界和验收口径。'
  },
  {
    step: '02',
    name: '拆单',
    meta: 'running',
    detail: '任务落成文件，指定产物路径和依赖顺序。'
  },
  {
    step: '03',
    name: '执行',
    meta: 'running',
    detail: '先接入成熟方案，再复制成熟做法，最后才自研。'
  },
  {
    step: '04',
    name: '验收',
    meta: 'review',
    detail: '按标准验收，不合格就带着问题重开一轮。'
  }
]

/** 六大方向：直接读 OPC_NOW_ITEMS 的「名称|说明」，不做阶段模板映射 */
const parseDirection = value => {
  const [name, ...details] = value.split('|').map(part => part.trim())
  return { name, detail: details.join('|') || '持续实验和迭代' }
}

const getCategoryHref = category =>
  category ? `/category/${encodeURIComponent(category)}` : '#'
const getTagHref = tag => (tag ? `/tag/${encodeURIComponent(tag)}` : '#')

const CATEGORY_DESCRIPTIONS = {
  'AI 与技术': 'AI 工具、智能体协作与真实工作流实践。',
  '商业与经营': '客户、谈判、营销、商业模式与经营复盘。',
  '医药与健康': '医药渠道、健康习惯与专业内容观察。',
  '认知与成长': '表达、学习、决策和个人成长记录。',
  '生活与人文': '日常、城市、阅读、电影与生活感受。'
}

const getCategoryDescription = category =>
  CATEGORY_DESCRIPTIONS[category] || '查看这个主题下的文章。'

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

const getSlugKey = slug =>
  String(slug || '')
    .split('/')
    .filter(Boolean)
    .pop()

/** 作品直达链接：按 slug 匹配 OPC_WORK_LINKS（slug 可能带 article/ 前缀，取末段比对） */
const getWorkLink = slug => {
  const key = getSlugKey(slug)
  if (!key) return null
  const entry = list('OPC_WORK_LINKS').find(
    item => item.split('|')[0] === key
  )
  return entry ? entry.split('|').slice(1).join('|') : null
}

const PostThumbnail = ({ post }) => {
  const cover = post?.pageCoverThumbnail || post?.pageCover
  const category = post?.category
  const tone = CATEGORY_COLORS[category] || '#64748b'
  const shortLabel =
    CATEGORY_SHORT_LABELS[category] || (category || '记').slice(0, 1)

  if (cover) {
    return (
      <LazyImage
        src={cover}
        alt={`${post?.title || '文章'} 封面`}
        className='opc-post-cover mb-4 h-52 w-full rounded-lg object-cover sm:h-60 md:mb-0 md:h-40 md:w-56 md:shrink-0'
      />
    )
  }

  return (
    <div
      className='opc-post-cover opc-post-cover-fallback mb-4 h-52 w-full rounded-lg sm:h-60 md:mb-0 md:h-40 md:w-56 md:shrink-0'
      style={{ '--opc-cover-tone': tone }}
      aria-hidden='true'
    >
      <span className='opc-cover-mark'>{shortLabel}</span>
      <span className='opc-cover-label'>{category || '心想世程'}</span>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 基础件
 * ------------------------------------------------------------------ */

const ActionLink = ({ href, children, primary, className = '' }) => (
  <SmartLink
    href={href}
    target={isExternal(href) ? '_blank' : undefined}
    rel={isExternal(href) ? 'noreferrer' : undefined}
    className={`opc-action inline-flex min-h-[46px] items-center justify-center gap-2 px-5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
      primary ? 'opc-primary-action' : 'opc-secondary-action'
    } ${className}`}
  >
    {children}
  </SmartLink>
)

/** 阶段标签：唯一 accent 的不同浓度，形状区分状态而非新增颜色 */
const StageTag = ({ stage, children }) => (
  <span className={`opc-stage opc-stage-${stage || 'ready'}`}>
    <span className='opc-stage-dot' aria-hidden='true' />
    {children}
  </span>
)

const SectionHead = ({ index, title, description, action }) => (
  <div className='opc-section-head'>
    <div className='min-w-0'>
      <div className='opc-eyebrow'>{index}</div>
      <h2 className='mt-3 text-2xl font-semibold tracking-tight sm:text-3xl'>
        {title}
      </h2>
      {description && (
        <p className='opc-muted mt-3 max-w-2xl text-sm leading-7'>
          {description}
        </p>
      )}
    </div>
    {action && <div className='opc-section-action'>{action}</div>}
  </div>
)

/* ------------------------------------------------------------------ *
 * 顶栏
 * ------------------------------------------------------------------ */

const OpcDarkModeButton = ({ compact = false }) => {
  const { isDarkMode, toggleDarkMode } = useGlobal()

  return (
    <button
      type='button'
      onClick={toggleDarkMode}
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDarkMode ? 'Light mode' : 'Dark mode'}
      className={`opc-icon-button inline-flex items-center justify-center border transition ${
        compact ? 'h-9 w-9' : 'h-10 w-10'
      }`}
    >
      <span className='h-[18px] w-[18px]'>
        {isDarkMode ? <Sun /> : <Moon />}
      </span>
    </button>
  )
}

const SiteHeader = () => {
  const router = useRouter()
  const isHomePage = router.pathname === '/'

  return (
    <header className='opc-header sticky top-0 z-30'>
      <div className='mx-auto flex max-w-[80rem] items-center gap-4 px-5 py-4 md:px-8'>
        <SmartLink href='/' className='opc-brand'>
          <span className='opc-brand-mark' aria-hidden='true'>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src='/brand/avatar-square.png' alt={siteName()} />
          </span>
          <span className='whitespace-nowrap text-sm font-semibold tracking-[0.12em]'>
            {siteName()}
          </span>
        </SmartLink>

        <nav className='ml-2 hidden items-center gap-5 text-sm md:flex'>
          {[
            ['about', '关于'],
            ['directions', '探索'],
            ['works', '作品'],
            ['records', '手记']
          ].map(([id, label]) => (
            <a
              key={id}
              href={`${isHomePage ? '' : '/'}#${id}`}
              className='opc-nav-link'
            >
              {label}
            </a>
          ))}
        </nav>

        <div className='ml-auto flex items-center gap-3'>
          <StageTag stage='running'>{c('OPC_STATUS_TEXT')}</StageTag>
          <OpcDarkModeButton compact />
        </div>
      </div>
    </header>
  )
}

/* ------------------------------------------------------------------ *
 * 首屏
 * ------------------------------------------------------------------ */

const getIconSrc = icon =>
  typeof icon === 'string' && icon.startsWith('/icons/')
    ? `https://www.notion.so${icon}`
    : icon

const SiteAvatar = ({ icon, title }) => {
  const iconSrc = getIconSrc(icon)

  if (
    typeof iconSrc === 'string' &&
    (iconSrc.startsWith('http') ||
      iconSrc.startsWith('data:') ||
      iconSrc.startsWith('/'))
  ) {
    return (
      <LazyImage
        priority
        src={iconSrc}
        fallbackSrc='/avatar.svg'
        alt={title}
        className='h-11 w-11 rounded-md object-cover'
      />
    )
  }

  return (
    <div className='flex h-11 w-11 items-center justify-center rounded-md text-xl font-semibold'>
      {iconSrc || 'T'}
    </div>
  )
}

const AboutCard = ({ icon, cover, title }) => {
  const education = list('OPC_CARD_EDUCATION')

  return (
    <aside className='opc-ticket'>
      <div className='opc-ticket-top'>
        <div className='opc-ticket-tab'>{c('OPC_CARD_TITLE')}</div>
      </div>

      <div className='flex items-center gap-3 border-b px-5 py-4'>
        <SiteAvatar icon={icon} title={title} />
        <div className='min-w-0'>
          <div className='opc-muted text-xs'>{c('OPC_KICKER')}</div>
          <div className='mt-0.5 truncate text-sm font-semibold'>
            {siteName()}
          </div>
        </div>
      </div>

      {cover && (
        <div className='opc-ticket-cover'>
          <div
            className='opc-ticket-cover-bg'
            aria-hidden='true'
            style={{ backgroundImage: `url(${cover})` }}
          />
          <LazyImage
            priority
            src={cover}
            fallbackSrc='/bg_image.jpg'
            alt={`${title} 封面`}
            className='opc-ticket-cover-img'
          />
        </div>
      )}

      <dl className='opc-ticket-rows'>
        <div>
          <dt>简介</dt>
          <dd>{c('OPC_CARD_DESCRIPTION')}</dd>
        </div>
        <div>
          <dt>方向</dt>
          <dd className='opc-muted'>{c('OPC_CARD_DIRECTION')}</dd>
        </div>
        {education.length > 0 && (
          <div>
            <dt>教育</dt>
            <dd>
              {education.map(item => (
                <span key={item} className='block'>
                  {item}
                </span>
              ))}
            </dd>
          </div>
        )}
      </dl>
    </aside>
  )
}

const HeroSection = ({ siteIcon, siteCover }) => (
  <div className='opc-hero-band'>
    <section className='opc-hero'>
      <div className='opc-hero-grid'>
        <div className='opc-hero-copy'>
          <div className='opc-eyebrow'>{c('OPC_KICKER')}</div>
          <h1 className='opc-display mt-6'>{pageTitle()}</h1>
          <div className='opc-subtitle mt-5'>{c('OPC_SUBTITLE')}</div>
          <p className='opc-muted mt-6 max-w-xl text-base leading-8'>
            {c('OPC_DESCRIPTION')}
          </p>
          <div className='mt-8 flex flex-col gap-3 sm:flex-row'>
            <ActionLink href={c('OPC_PRIMARY_URL')} primary>
              {c('OPC_PRIMARY_TEXT')}
            </ActionLink>
            <ActionLink href={c('OPC_SECONDARY_URL')}>
              {c('OPC_SECONDARY_TEXT')}
            </ActionLink>
          </div>
        </div>

        <AboutCard icon={siteIcon} cover={siteCover} title={pageTitle()} />
      </div>
    </section>
  </div>
)

/* ------------------------------------------------------------------ *
 * 首页各段
 * ------------------------------------------------------------------ */

const DirectionsPanel = () => {
  const items = list('OPC_NOW_ITEMS').map(parseDirection)

  return (
    <section id='directions' className='opc-block'>
      <SectionHead
        index='01 / 探索'
        title={c('OPC_NOW_TITLE')}
        description={c('OPC_NOW_DESCRIPTION')}
      />
      <ul className='opc-list'>
        {items.map(item => (
          <li key={item.name} className='opc-list-row'>
            <span className='opc-list-name'>{item.name}</span>
            <span className='opc-muted opc-list-detail'>{item.detail}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

const MethodPanel = () => {
  const items = list('OPC_METHOD_ITEMS').map(parseDirection)

  return (
    <section className='opc-block'>
      <SectionHead
        index='02 / 实验室'
        title={c('OPC_METHOD_TITLE')}
        description={c('OPC_METHOD_DESCRIPTION')}
      />
      <div className='opc-method-grid'>
        {items.map((item, index) => (
          <div key={item.name} className='opc-method-card'>
            <span className='opc-rail-step'>
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className='mt-4 text-sm font-semibold'>{item.name}</div>
            <p className='opc-muted mt-2 text-xs leading-5'>{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

const PostCard = ({ post, showThumbnail = true }) => {
  const workLink = getWorkLink(post?.slug)
  const category = post?.category
  const tags = Array.isArray(post?.tags) ? post.tags : []

  return (
    <div className='opc-record group block transition'>
      <div className={showThumbnail ? 'md:flex md:items-center md:gap-6' : ''}>
        <SmartLink
          href={resolvePostHref(post) || '#'}
          className={`block min-w-0 flex-1 ${
            showThumbnail ? 'md:flex md:items-center md:gap-6' : ''
          }`}
        >
          {showThumbnail && <PostThumbnail post={post} />}
          <div
            className={`min-w-0 flex-1 ${
              showThumbnail ? 'md:py-4 md:pr-3' : ''
            }`}
          >
            <div className='flex items-baseline justify-between gap-4'>
              <div className='flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1'>
                <span className='opc-muted text-xs tabular-nums'>
                  {post?.publishDay || post?.lastEditedDay || '长期记录'}
                </span>
                <h3 className='text-base font-semibold md:text-lg'>
                  {post?.title}
                </h3>
              </div>
              {showThumbnail && (
                <span
                  aria-hidden='true'
                  className='opc-record-arrow opc-muted hidden shrink-0 text-lg transition md:block'
                >
                  ↗
                </span>
              )}
            </div>
            {post?.summary && (
              <p className='opc-muted mt-2 line-clamp-2 text-sm leading-6'>
                {post.summary}
              </p>
            )}
          </div>
        </SmartLink>
        {workLink && (
          <div className={`shrink-0 ${showThumbnail ? 'md:pl-2' : 'mt-3'}`}>
            <a
              href={workLink}
              target='_blank'
              rel='noreferrer'
              className='opc-action opc-secondary-action inline-flex min-h-[40px] items-center justify-center gap-2 px-4 text-sm font-semibold'
            >
              开始体验 <span aria-hidden='true'>↗</span>
            </a>
          </div>
        )}
      </div>
      {(category || tags.length > 0) && (
        <div className='opc-post-tags mt-3'>
          {category && (
            <SmartLink
              href={getCategoryHref(category)}
              className='opc-post-tag opc-post-category'
            >
              {category}
            </SmartLink>
          )}
          {tags.map(tag => (
            <SmartLink
              key={tag}
              href={getTagHref(tag)}
              className='opc-post-tag'
            >
              #{tag}
            </SmartLink>
          ))}
        </div>
      )}
    </div>
  )
}

const RECORDS_PREVIEW = 6

const CategoryGrid = ({ categories }) => {
  if (!Array.isArray(categories) || categories.length === 0) return null

  return (
    <div className='opc-category-entry'>
      <div className='mb-4 flex items-end justify-between gap-4'>
        <div>
          <h3 className='text-base font-semibold'>按主题浏览</h3>
          <p className='opc-muted mt-1 text-sm leading-6'>
            从你正在关心的问题进入，而不只是按时间翻页。
          </p>
        </div>
        <SmartLink href='/category' className='opc-filter-link shrink-0'>
          全部分类 →
        </SmartLink>
      </div>
      <div className='opc-method-grid'>
        {categories.map(category => (
          <SmartLink
            key={category.name}
            href={getCategoryHref(category.name)}
            className='opc-method-card block'
          >
            <div className='flex items-center justify-between gap-3'>
              <span className='text-sm font-semibold'>{category.name}</span>
              <span className='opc-muted shrink-0 text-xs tabular-nums'>
                {category.count || 0} 篇 ↗
              </span>
            </div>
            <p className='opc-muted mt-2 text-xs leading-5'>
              {getCategoryDescription(category.name)}
            </p>
          </SmartLink>
        ))}
      </div>
    </div>
  )
}

const RecordsPanel = ({ posts, postCount, categories }) => {
  const list = (posts || []).slice(0, RECORDS_PREVIEW)
  const totalPosts = postCount ?? posts?.length ?? 0

  return (
    <section id='records' className='opc-block'>
      <SectionHead
        index='04 / 手记'
        title={c('OPC_RECORDS_TITLE')}
        description={c('OPC_RECORDS_DESCRIPTION')}
        action={
          totalPosts > 0 && (
            <ActionLink href='/archive' className='shrink-0'>
              查看全部 {totalPosts} 篇
            </ActionLink>
          )
        }
      />
      <div className='opc-records'>
        {list.length > 0 ? (
          list.map(post => (
            <PostCard key={post.id || post.slug || post.title} post={post} />
          ))
        ) : (
          <EmptyState title='还没有公开记录' />
        )}
      </div>
      <CategoryGrid categories={categories} />
    </section>
  )
}

const WorksPanel = ({ works }) => {
  const featuredKeys = list('OPC_FEATURED_WORK_SLUGS')
  const selectedWorks = (works || [])
    .map(post => ({ post, key: getSlugKey(post?.slug) }))
    .filter(({ key }) => featuredKeys.includes(key))
    .sort(
      (a, b) =>
        featuredKeys.indexOf(a.key) - featuredKeys.indexOf(b.key)
    )
    .map(({ post }) => post)

  return (
    <section id='works' className='opc-block'>
      <SectionHead
        index='03 / 作品'
        title='创意作品'
        description='把想法做成可玩、可看、可用的东西。'
      />
      <div className='opc-records'>
        {selectedWorks.length > 0 ? (
          selectedWorks.map(post => (
            <PostCard
              key={post.slug || post.title}
              post={post}
              showThumbnail={false}
            />
          ))
        ) : (
          <EmptyState title='作品整理中' />
        )}
      </div>
    </section>
  )
}

const QrPopover = ({ label, qr, anchor, onClose, hoverable = true }) => {
  const ref = useRef(null)
  const closeTimer = useRef(null)
  const closingRef = useRef(false)
  const [closing, setClosing] = useState(false)

  const clearTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }

  const close = () => {
    if (closingRef.current) return
    closingRef.current = true
    clearTimer()
    setClosing(true)
    window.setTimeout(() => onClose?.(), 150)
  }

  const scheduleClose = () => {
    clearTimer()
    closeTimer.current = window.setTimeout(close, 220)
  }

  // 组件卸载时清掉未触发的延迟关闭定时器，避免切换入口时误关新浮层
  useEffect(() => clearTimer, [])

  // 锚定入口按钮正上方、水平对齐；上方空间不足时翻到下方；水平收拢不溢出
  useEffect(() => {
    const el = ref.current
    if (!el || !anchor) return
    const r = anchor.getBoundingClientRect()
    const pw = el.offsetWidth || 280
    const ph = el.offsetHeight || 360
    const gap = 12
    let left = r.left + r.width / 2 - pw / 2
    left = Math.max(12, Math.min(left, window.innerWidth - pw - 12))
    const placeAbove = r.top - ph - gap >= 12
    el.style.left = `${left}px`
    el.style.top = `${placeAbove ? r.top - ph - gap : r.bottom + gap}px`
    el.dataset.placement = placeAbove ? 'top' : 'bottom'
    // 箭头指向入口按钮中心（在浮层内收拢，避免按钮靠边时箭头偏开）
    const arrow = el.querySelector('.opc-qr-popover-arrow')
    if (arrow) {
      const center = r.left + r.width / 2
      arrow.style.left = `${Math.max(10, Math.min(pw - 22, center - left - 6))}px`
    }
  }, [anchor])

  // 桌面悬停：鼠标离开按钮后短暂延迟关闭；进入按钮或浮层则取消
  useEffect(() => {
    if (!hoverable || !anchor) return
    const enter = clearTimer
    const leave = scheduleClose
    anchor.addEventListener('mouseenter', enter)
    anchor.addEventListener('mouseleave', leave)
    return () => {
      anchor.removeEventListener('mouseenter', enter)
      anchor.removeEventListener('mouseleave', leave)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor, hoverable])

  // 点外部 / Esc 关闭
  useEffect(() => {
    function onDoc(e) {
      const el = ref.current
      if (!el) return
      if (el.contains(e.target)) return
      if (anchor && anchor.contains(e.target)) return
      close()
    }
    function onKey(e) {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('touchstart', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('touchstart', onDoc)
      document.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor, closing])

  return createPortal(
    <div
      ref={ref}
      className={`opc-qr-popover${closing ? ' opc-qr-popover--closing' : ''}`}
      role='dialog'
      aria-label={label}
      onMouseEnter={hoverable ? clearTimer : undefined}
      onMouseLeave={hoverable ? scheduleClose : undefined}
    >
      <span className='opc-qr-popover-arrow' aria-hidden='true' />
      <strong className='opc-qr-popover-title'>{label}</strong>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qr} alt={label} />
      <p>长按图片保存或识别二维码</p>
    </div>,
    document.body
  )
}

const SocialPanel = () => {
  const [qrOpen, setQrOpen] = useState(null)
  const [qrAnchor, setQrAnchor] = useState(null)
  const email = decryptEmail(siteConfig('CONTACT_EMAIL') || '')
  const hoverable = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    []
  )
  const items = [
    { label: '微信公众号', qr: '/brand/wechat.jpg' },
    { label: '微信视频号', qr: '/brand/channels.jpeg' },
    { label: '小红书', href: siteConfig('CONTACT_XIAOHONGSHU') },
    { label: '抖音', href: siteConfig('CONTACT_DOUYIN') },
    { label: 'Facebook', href: siteConfig('CONTACT_FACEBOOK') },
    { label: 'Instagram', href: siteConfig('CONTACT_INSTAGRAM') },
    { label: '邮箱', href: email ? `mailto:${email}` : '' }
  ].filter(item => item.qr || item.href)
  const activeQr = items.find(item => item.label === qrOpen)

  return (
    <section id='social' className='opc-block'>
      <SectionHead
        index='05 / 联系'
        title='联系与关注'
        description='在下面这些地方，可以找到我。'
      />
      <div className='opc-social'>
        {items.map(item =>
          item.qr ? (
            <button
              key={item.label}
              type='button'
              className='opc-social-link'
              onMouseEnter={
                hoverable
                  ? event => {
                      if (qrOpen !== item.label) {
                        setQrAnchor(event.currentTarget)
                        setQrOpen(item.label)
                      }
                    }
                  : undefined
              }
              onClick={event => {
                if (qrOpen === item.label) {
                  setQrOpen(null)
                } else {
                  setQrAnchor(event.currentTarget)
                  setQrOpen(item.label)
                }
              }}
            >
              {item.label}
            </button>
          ) : (
            <a
              key={item.label}
              href={item.href}
              target='_blank'
              rel='noreferrer'
              className='opc-social-link'
            >
              {item.label}
            </a>
          )
        )}
      </div>
      <div className='mt-6 flex justify-center'>
        <PosterShare
          card={brandCard({ title: siteName() })}
          label='分享本站'
        />
      </div>
      {activeQr && (
        <QrPopover
          label={activeQr.label}
          qr={activeQr.qr}
          anchor={qrAnchor}
          onClose={() => setQrOpen(null)}
          hoverable={hoverable}
        />
      )}
    </section>
  )
}

const EmptyState = ({ title = '暂无内容' }) => (
  <div className='opc-muted rounded-md border border-dashed p-8 text-center text-sm'>
    {title}
  </div>
)

/* ------------------------------------------------------------------ *
 * 页脚
 * ------------------------------------------------------------------ */

const OpcFooter = () => (
  <footer className='opc-footer px-5 pb-10 md:px-8'>
    <div className='opc-footer-inner'>
      <div className='opc-muted'>
        由{' '}
        <SmartLink href='https://notionnext.tangly1024.com/'>
          NotionNext
        </SmartLink>{' '}
        开发 · 主题 OPC
      </div>
    </div>
  </footer>
)

/* ------------------------------------------------------------------ *
 * 样式
 * ------------------------------------------------------------------ */

const Style = () => (
  <style jsx global>{`
    ${themeConsoleStyle('opc', CONFIG)}

    #theme-opc {
      --opc-accent-soft: color-mix(
        in srgb,
        var(--opc-console-primary) 10%,
        transparent
      );
      --opc-accent-line: color-mix(
        in srgb,
        var(--opc-console-primary) 34%,
        transparent
      );
      /* 分隔线与网格纹是两个强度等级，避免线条压在文字下 */
      --opc-hairline: color-mix(
        in srgb,
        var(--opc-console-text) 14%,
        transparent
      );
      --opc-grid: color-mix(in srgb, var(--opc-console-text) 5%, transparent);
      --opc-gutter: clamp(1.25rem, 5vw, 2rem);
      background: var(--opc-console-bg);
      color: var(--opc-console-text);
    }

    /* 网格纹理只出现在首屏，并向下淡出；色带是自然满幅的容器，不依赖 100vw */
    #theme-opc .opc-hero-band {
      position: relative;
      isolation: isolate;
    }

    #theme-opc .opc-hero-band::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      background:
        radial-gradient(
          circle at 22% 0%,
          var(--opc-accent-soft) 0,
          transparent 58%
        ),
        linear-gradient(90deg, var(--opc-grid) 1px, transparent 1px),
        linear-gradient(var(--opc-grid) 1px, transparent 1px);
      background-size:
        auto,
        104px 104px,
        104px 104px;
      -webkit-mask-image: linear-gradient(
        to bottom,
        #000 0,
        #000 52%,
        transparent 97%
      );
      mask-image: linear-gradient(to bottom, #000 0, #000 52%, transparent 97%);
    }

    .dark #theme-opc .opc-hero-band::before {
      background:
        radial-gradient(
          circle at 22% 0%,
          color-mix(in srgb, var(--opc-console-primary) 14%, transparent) 0,
          transparent 60%
        ),
        linear-gradient(90deg, var(--opc-grid) 1px, transparent 1px),
        linear-gradient(var(--opc-grid) 1px, transparent 1px);
    }

    #theme-opc .opc-muted {
      color: var(--opc-console-text-secondary);
    }

    /* 顶栏 */
    #theme-opc .opc-header {
      background: color-mix(in srgb, var(--opc-console-bg) 82%, transparent);
      backdrop-filter: saturate(150%) blur(14px);
      border-bottom: 1px solid var(--opc-hairline);
    }

    #theme-opc .opc-brand {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
    }

    #theme-opc .opc-brand-mark {
      display: inline-flex;
      height: 1.6rem;
      width: 1.6rem;
      align-items: center;
      justify-content: center;
      border-radius: 0.375rem;
      background: var(--opc-console-primary);
      color: var(--opc-console-bg);
      font-size: 0.85rem;
      font-weight: 700;
    }

    #theme-opc .opc-brand-mark img {
      height: 100%;
      width: 100%;
      border-radius: inherit;
      object-fit: cover;
    }

    #theme-opc .opc-nav-link {
      color: var(--opc-console-text-secondary);
      transition: color 0.18s ease;
    }

    #theme-opc .opc-nav-link:hover {
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-icon-button {
      border-color: var(--opc-hairline);
      color: var(--opc-console-text-secondary);
    }

    #theme-opc .opc-icon-button:hover {
      border-color: var(--opc-console-primary);
      color: var(--opc-console-primary);
    }

    /* 通用小标签 */
    #theme-opc .opc-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-eyebrow::before {
      content: '';
      height: 0.4rem;
      width: 0.4rem;
      background: var(--opc-console-primary);
    }

    #theme-opc .opc-stage {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      border: 1px solid var(--opc-accent-line);
      border-radius: 0.25rem;
      padding: 0.15rem 0.5rem;
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      white-space: nowrap;
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-stage-dot {
      height: 0.35rem;
      width: 0.35rem;
      border-radius: 9999px;
      background: currentColor;
    }

    #theme-opc .opc-stage-ready .opc-stage-dot,
    #theme-opc .opc-stage-review .opc-stage-dot {
      background: transparent;
      box-shadow: inset 0 0 0 1px currentColor;
    }

    #theme-opc .opc-stage-done {
      color: var(--opc-console-text-secondary);
      border-color: var(--opc-hairline);
    }

    #theme-opc .opc-stage-done .opc-stage-dot {
      background: currentColor;
    }

    /* 按钮 */
    #theme-opc .opc-primary-action {
      background: var(--opc-console-primary);
      color: var(--opc-console-bg);
      box-shadow: 0 14px 34px
        color-mix(in srgb, var(--opc-console-primary) 22%, transparent);
    }

    #theme-opc .opc-primary-action:hover {
      background: color-mix(
        in srgb,
        var(--opc-console-primary) 88%,
        var(--opc-console-text)
      );
    }

    #theme-opc .opc-secondary-action {
      border: 1px solid var(--opc-hairline);
      color: var(--opc-console-text);
    }

    #theme-opc .opc-secondary-action:hover {
      border-color: var(--opc-console-primary);
      color: var(--opc-console-primary);
    }

    /* 首屏 */
    #theme-opc .opc-hero {
      margin: 0 auto;
      max-width: 80rem;
      padding: clamp(2.5rem, 7vw, 5rem) var(--opc-gutter) 0;
    }

    #theme-opc .opc-hero-grid {
      display: grid;
      gap: clamp(2.5rem, 5vw, 4rem);
      align-items: center;
    }

    @media (min-width: 1024px) {
      #theme-opc .opc-hero-grid {
        grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
      }
    }

    #theme-opc .opc-display {
      font-size: clamp(2.75rem, 8vw, 5rem);
      font-weight: 600;
      line-height: 1.02;
      letter-spacing: -0.03em;
    }

    #theme-opc .opc-subtitle {
      font-size: clamp(1.15rem, 2.4vw, 1.5rem);
      font-weight: 600;
      line-height: 1.4;
    }

    /* 任务单卡片 */
    #theme-opc .opc-ticket {
      border: 1px solid var(--opc-hairline);
      border-radius: 0.75rem;
      background: color-mix(in srgb, var(--opc-console-card) 88%, transparent);
      box-shadow: 0 28px 70px
        color-mix(in srgb, var(--opc-console-text) 8%, transparent);
      overflow: hidden;
    }

    #theme-opc .opc-ticket-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      border-bottom: 1px dashed var(--opc-hairline);
      padding: 0.75rem 1.25rem;
    }

    #theme-opc .opc-ticket-tab {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--opc-console-text-secondary);
    }

    #theme-opc .opc-ticket-cover {
      position: relative;
      overflow: hidden;
      width: 100%;
      height: 24rem;
      background: color-mix(
        in srgb,
        var(--opc-console-border) 40%,
        transparent
      );
    }

    #theme-opc .opc-ticket-cover-bg {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center;
      filter: blur(18px);
      transform: scale(1.15);
    }

    #theme-opc .opc-ticket-cover-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center;
    }

    #theme-opc .opc-ticket-rows > div {
      display: grid;
      grid-template-columns: 3.25rem minmax(0, 1fr);
      gap: 0.75rem;
      border-top: 1px solid var(--opc-hairline);
      padding: 0.9rem 1.25rem;
    }

    #theme-opc .opc-ticket-rows dt {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-ticket-rows dd {
      margin: 0;
      font-size: 0.875rem;
      line-height: 1.6;
    }

    /* 流水线轨 */
    #theme-opc .opc-hero-rail {
      margin-top: clamp(2.5rem, 5vw, 4rem);
      border-top: 1px solid var(--opc-hairline);
      padding-top: 1.75rem;
    }

    #theme-opc .opc-rail {
      display: grid;
      gap: 1.25rem;
    }

    @media (min-width: 640px) {
      #theme-opc .opc-rail {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (min-width: 1024px) {
      #theme-opc .opc-rail {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }

    #theme-opc .opc-rail-item {
      position: relative;
      padding-left: 1rem;
      border-left: 2px solid var(--opc-accent-line);
    }

    #theme-opc .opc-rail-item:first-child {
      border-left-color: var(--opc-console-primary);
    }

    #theme-opc .opc-rail-head {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }

    #theme-opc .opc-rail-step {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--opc-console-primary);
      font-variant-numeric: tabular-nums;
    }

    #theme-opc .opc-rail-link {
      display: none;
    }

    @media (min-width: 1024px) {
      #theme-opc .opc-rail-link {
        display: block;
        position: absolute;
        top: 0.5rem;
        right: -0.65rem;
        height: 1px;
        width: 1.25rem;
        background: var(--opc-accent-line);
      }
    }

    /* 内容块 */
    #theme-opc .opc-block {
      margin: 0 auto;
      max-width: 80rem;
      padding: clamp(3rem, 7vw, 5rem) var(--opc-gutter) 0;
    }

    #theme-opc .opc-section-head {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      border-bottom: 1px solid var(--opc-hairline);
      padding-bottom: 1.75rem;
    }

    #theme-opc #records .opc-section-head {
      border-bottom: 0;
    }

    @media (min-width: 768px) {
      #theme-opc .opc-section-head {
        flex-direction: row;
        align-items: flex-end;
        justify-content: space-between;
      }
    }

    #theme-opc .opc-section-action {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5rem;
      align-items: flex-end;
      flex-shrink: 0;
    }

    @media (min-width: 768px) {
      #theme-opc .opc-section-action {
        justify-content: flex-end;
      }
    }

    #theme-opc .opc-stats {
      display: flex;
      gap: 1.5rem;
      flex-shrink: 0;
    }

    #theme-opc .opc-stat-value {
      font-size: 1.75rem;
      font-weight: 600;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }

    #theme-opc .opc-stat-unit {
      margin-left: 0.15rem;
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--opc-console-text-secondary);
    }

    /* 方向列表 */
    #theme-opc .opc-list {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    #theme-opc .opc-list-row {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0.35rem;
      align-items: center;
      border-bottom: 1px solid var(--opc-hairline);
      padding: 1rem 0;
    }

    @media (min-width: 768px) {
      #theme-opc .opc-list-row {
        grid-template-columns: minmax(0, 10rem) minmax(0, 1fr) auto;
        gap: 1.5rem;
      }
    }

    #theme-opc .opc-list-row:hover .opc-list-name {
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-list-row .opc-stage {
      justify-self: start;
    }

    #theme-opc .opc-list-name {
      font-size: 0.95rem;
      font-weight: 600;
      transition: color 0.18s ease;
    }

    #theme-opc .opc-list-detail {
      font-size: 0.85rem;
    }

    /* 方法 */
    #theme-opc .opc-method-grid {
      display: grid;
      gap: 0.75rem;
      margin-top: 1.75rem;
    }

    @media (min-width: 640px) {
      #theme-opc .opc-method-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (min-width: 1024px) {
      #theme-opc .opc-method-grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }

    #theme-opc .opc-method-card {
      border: 1px solid var(--opc-hairline);
      border-radius: 0.5rem;
      background: color-mix(in srgb, var(--opc-console-card) 60%, transparent);
      padding: 1.1rem 1.25rem;
      transition:
        border-color 0.18s ease,
        background-color 0.18s ease;
    }

    #theme-opc .opc-method-card:hover {
      border-color: var(--opc-accent-line);
      background: color-mix(
        in srgb,
        var(--opc-console-primary) 5%,
        var(--opc-console-card)
      );
    }

    /* 记录 */
    #theme-opc .opc-record,
    #theme-opc .opc-ticket-top,
    #theme-opc .opc-ticket > div {
      border-color: var(--opc-hairline);
    }

    #theme-opc .opc-record {
      border: 1px solid var(--opc-hairline);
      border-radius: 0.75rem;
      background: color-mix(in srgb, var(--opc-console-card) 72%, transparent);
      padding: 0.75rem;
    }

    #theme-opc .opc-record + .opc-record {
      margin-top: 1rem;
    }

    #theme-opc .opc-record:hover {
      border-color: var(--opc-accent-line);
      background: color-mix(
        in srgb,
        var(--opc-console-primary) 4%,
        var(--opc-console-card)
      );
    }

    #theme-opc .opc-record:hover h3 {
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-record:hover .opc-record-arrow {
      transform: translate(2px, -2px);
    }

    #theme-opc .opc-record h3 {
      transition: color 0.18s ease;
    }

    #theme-opc .opc-post-comments {
      margin-top: 2.75rem;
      padding-top: 2rem;
      border-top: 1px solid var(--opc-hairline);
    }

    #theme-opc .opc-community-cta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.25rem;
      margin-top: 2.25rem;
      padding: 1.25rem;
      border: 1px solid var(--opc-hairline);
      border-radius: 1rem;
      background:
        radial-gradient(
          circle at 92% 0%,
          var(--opc-accent-soft),
          transparent 48%
        ),
        color-mix(in srgb, var(--opc-console-card) 88%, transparent);
    }

    #theme-opc .opc-community-copy {
      min-width: 0;
    }

    #theme-opc .opc-community-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      margin-bottom: 0.65rem;
      color: var(--opc-console-primary);
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
    }

    #theme-opc .opc-community-copy h2 {
      margin: 0;
      font-size: 1rem;
      font-weight: 650;
      line-height: 1.6;
      color: var(--opc-console-text);
    }

    #theme-opc .opc-community-copy p {
      margin: 0.55rem 0 0;
      color: var(--opc-console-text-secondary);
      font-size: 0.82rem;
      line-height: 1.8;
    }

    #theme-opc .opc-community-action {
      display: flex;
      flex-shrink: 0;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.75rem;
    }

    #theme-opc .opc-community-button {
      min-height: 40px;
      padding: 0 1rem;
      border: 1px solid var(--opc-accent-line);
      border-radius: 0.75rem;
      background: color-mix(in srgb, var(--opc-console-card) 88%, transparent);
      color: var(--opc-console-primary);
      font-size: 0.82rem;
      font-weight: 650;
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color 0.18s ease,
        border-color 0.18s ease,
        transform 0.18s ease;
    }

    #theme-opc .opc-community-button:hover {
      border-color: var(--opc-console-primary);
      background: var(--opc-accent-soft);
      transform: translateY(-1px);
    }

    #theme-opc .opc-community-qr-panel {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 0.65rem;
      border: 1px solid var(--opc-hairline);
      border-radius: 0.9rem;
      background: var(--opc-console-card);
      box-shadow: 0 18px 45px rgb(15 23 42 / 14%);
    }

    #theme-opc .opc-community-qr-image {
      display: block;
      width: 168px;
      height: 168px;
      border-radius: 0.5rem;
      object-fit: contain;
      background: #fff;
    }

    #theme-opc .opc-community-qr-panel span {
      color: var(--opc-console-text-secondary);
      font-size: 0.68rem;
      white-space: nowrap;
    }

    @media (max-width: 640px) {
      #theme-opc .opc-community-cta {
        align-items: stretch;
        flex-direction: column;
      }

      #theme-opc .opc-community-action {
        align-items: stretch;
      }

      #theme-opc .opc-community-button {
        width: 100%;
      }

      #theme-opc .opc-community-qr-panel {
        align-self: center;
      }
    }

    #theme-opc .opc-post-comments > div {
      margin-bottom: 0;
    }

    #theme-opc .opc-post-comments section.rounded-md {
      border-radius: 0.9rem;
      border-color: var(--opc-hairline);
      background: color-mix(in srgb, var(--opc-console-card) 82%, transparent);
    }

    #theme-opc .opc-post-comments textarea,
    #theme-opc .opc-post-comments input {
      border-color: var(--opc-hairline);
      background: color-mix(in srgb, var(--opc-console-card) 72%, transparent);
    }

    #theme-opc .opc-post-comments textarea:focus,
    #theme-opc .opc-post-comments input:focus {
      border-color: var(--opc-accent-line);
    }

    #theme-opc .opc-post-cover {
      display: block;
      border: 1px solid var(--opc-hairline);
      background: color-mix(in srgb, var(--opc-console-card) 82%, transparent);
    }

    #theme-opc .opc-post-cover-fallback {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      color: var(--opc-cover-tone, var(--opc-console-primary));
      background:
        radial-gradient(
          circle at 82% 18%,
          color-mix(in srgb, var(--opc-cover-tone, #2563eb) 22%, transparent),
          transparent 42%
        ),
        radial-gradient(
          circle at 12% 88%,
          color-mix(in srgb, var(--opc-cover-tone, #2563eb) 14%, transparent),
          transparent 38%
        ),
        linear-gradient(
          135deg,
          color-mix(
            in srgb,
            var(--opc-cover-tone, #2563eb) 10%,
            var(--opc-console-card)
          ),
          color-mix(
            in srgb,
            var(--opc-cover-tone, #2563eb) 4%,
            var(--opc-console-card)
          )
        );
    }

    #theme-opc .opc-post-cover-fallback::after {
      content: '';
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(
          color-mix(in srgb, var(--opc-cover-tone, #2563eb) 10%, transparent) 1px,
          transparent 1px
        ),
        linear-gradient(
          90deg,
          color-mix(in srgb, var(--opc-cover-tone, #2563eb) 10%, transparent) 1px,
          transparent 1px
        );
      background-size: 28px 28px;
      mask-image: linear-gradient(135deg, transparent 0%, #000 100%);
      opacity: 0.55;
      pointer-events: none;
    }

    #theme-opc .opc-cover-mark {
      position: relative;
      z-index: 1;
      font-size: clamp(2.5rem, 5vw, 4rem);
      font-weight: 750;
      line-height: 1;
      letter-spacing: -0.06em;
      opacity: 0.88;
      text-shadow: 0 10px 30px color-mix(in srgb, var(--opc-cover-tone, #2563eb) 18%, transparent);
    }

    #theme-opc .opc-cover-label {
      position: absolute;
      left: 0.9rem;
      bottom: 0.75rem;
      z-index: 1;
      padding: 0.2rem 0.55rem;
      border: 1px solid color-mix(in srgb, var(--opc-cover-tone, #2563eb) 22%, transparent);
      border-radius: 999px;
      background: color-mix(in srgb, var(--opc-console-card) 72%, transparent);
      font-size: 0.7rem;
      font-weight: 600;
      backdrop-filter: blur(8px);
    }

    #theme-opc .opc-category-entry {
      margin-top: 2.25rem;
      padding-top: 2rem;
      border-top: 1px solid var(--opc-hairline);
    }

    /* 社交 */
    #theme-opc .opc-social {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 1.75rem;
      align-items: center;
    }

    #theme-opc .opc-social-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.4rem;
      border: 1px solid var(--opc-hairline);
      border-radius: 0.5rem;
      background: color-mix(in srgb, var(--opc-console-card) 60%, transparent);
      padding: 0.75rem;
      min-width: 5.5rem;
      text-align: center;
    }

    #theme-opc .opc-social-qr {
      width: 5.5rem;
      height: 5.5rem;
      border-radius: 0.375rem;
      overflow: hidden;
    }

    #theme-opc .opc-social-qr img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    #theme-opc .opc-social-label {
      font-size: 0.8rem;
      font-weight: 600;
    }

    #theme-opc .opc-social-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 2.5rem;
      padding: 0 1rem;
      border: 1px solid var(--opc-hairline);
      border-radius: 0.5rem;
      font-size: 0.85rem;
      font-weight: 600;
      font-family: inherit;
      color: var(--opc-console-text);
      background: transparent;
      cursor: pointer;
      transition:
        border-color 0.18s ease,
        color 0.18s ease;
    }

    #theme-opc .opc-social-link:hover {
      border-color: var(--opc-console-primary);
      color: var(--opc-console-primary);
    }

    /* 二维码 Popover（createPortal 挂到 body，在 #theme-opc 之外，故用全局选择器 + 自带配色变量） */
    .opc-qr-popover {
      --opc-qr-card: #ffffff;
      --opc-qr-text: #111827;
      --opc-qr-text-secondary: #556070;
      --opc-qr-hairline: rgba(17, 24, 39, 0.14);
      --opc-qr-shadow: rgba(17, 24, 39, 0.24);
      position: fixed;
      z-index: 70;
      width: min(280px, calc(100vw - 24px));
      background: var(--opc-qr-card);
      color: var(--opc-qr-text);
      border: 1px solid var(--opc-qr-hairline);
      border-radius: 0.75rem;
      box-shadow: 0 18px 50px var(--opc-qr-shadow);
      padding: 14px 16px 16px;
      text-align: center;
      opacity: 0;
      transform: translateY(8px);
      animation: opc-qr-pop 0.18s ease forwards;
    }

    .dark .opc-qr-popover {
      --opc-qr-card: #0f172a;
      --opc-qr-text: #f8fafc;
      --opc-qr-text-secondary: #94a3b8;
      --opc-qr-hairline: rgba(248, 250, 252, 0.14);
      --opc-qr-shadow: rgba(0, 0, 0, 0.5);
    }

    .opc-qr-popover--closing {
      animation: opc-qr-pop-out 0.15s ease forwards;
    }

    @keyframes opc-qr-pop {
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes opc-qr-pop-out {
      from {
        opacity: 1;
        transform: translateY(0);
      }
      to {
        opacity: 0;
        transform: translateY(8px);
      }
    }

    /* 小箭头：默认浮层在按钮上方（箭头朝下指向按钮），left 由 JS 对准按钮中心 */
    .opc-qr-popover-arrow {
      position: absolute;
      left: 50%;
      bottom: -7px;
      width: 12px;
      height: 12px;
      background: var(--opc-qr-card);
      border-right: 1px solid var(--opc-qr-hairline);
      border-bottom: 1px solid var(--opc-qr-hairline);
      transform: rotate(45deg);
    }

    /* 浮层翻到按钮下方时箭头朝上 */
    .opc-qr-popover[data-placement='bottom'] .opc-qr-popover-arrow {
      bottom: auto;
      top: -7px;
      border-right: 0;
      border-bottom: 0;
      border-left: 1px solid var(--opc-qr-hairline);
      border-top: 1px solid var(--opc-qr-hairline);
    }

    .opc-qr-popover-title {
      display: block;
      font-size: 0.95rem;
      font-weight: 600;
      text-align: left;
      border-bottom: 1px solid var(--opc-qr-hairline);
      padding-bottom: 10px;
    }

    .opc-qr-popover img {
      width: min(100%, 240px);
      height: auto;
      margin: 12px auto 8px;
      display: block;
      border-radius: 0.375rem;
      -webkit-touch-callout: default;
      touch-action: auto;
      -webkit-user-select: auto;
      user-select: auto;
    }

    .opc-qr-popover p {
      color: var(--opc-qr-text-secondary);
      font-size: 0.8rem;
      margin: 0;
    }

    /* 文章页 */
    #theme-opc .opc-post-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      border-bottom: 1px solid var(--opc-hairline);
      padding-bottom: 1rem;
      font-size: 0.8125rem;
    }

    #theme-opc .opc-post-tags {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem;
    }

    #theme-opc .opc-post-tag {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      border: 1px solid var(--opc-hairline);
      border-radius: 999px;
      padding: 0.18rem 0.6rem;
      font-size: 0.72rem;
      line-height: 1.5;
      color: var(--opc-console-text-secondary);
      transition:
        border-color 0.18s ease,
        color 0.18s ease,
        background-color 0.18s ease;
    }

    #theme-opc .opc-post-tag:hover {
      border-color: var(--opc-console-primary);
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-post-category {
      border-color: var(--opc-accent-line);
      background: var(--opc-accent-soft);
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-article-head {
      margin-bottom: 2rem;
      border-bottom: 1px solid var(--opc-hairline);
      padding: 2rem 0 1.75rem;
    }

    #theme-opc .opc-article-title {
      font-size: clamp(1.75rem, 4vw, 2.5rem);
      font-weight: 600;
      line-height: 1.25;
      letter-spacing: -0.02em;
    }

    #theme-opc .opc-article-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem 0.85rem;
      margin-top: 1rem;
      font-size: 0.8125rem;
      color: var(--opc-console-text-secondary);
    }

    #theme-opc .opc-article-cover {
      margin-top: 1.5rem;
      overflow: hidden;
      border: 1px solid var(--opc-hairline);
      border-radius: 0.75rem;
      background: color-mix(
        in srgb,
        var(--opc-console-border) 40%,
        transparent
      );
    }

    #theme-opc .opc-article-cover img {
      display: block;
      width: 100%;
      height: auto;
      max-height: 28rem;
      object-fit: cover;
    }

    /* 归档筛选 */
    #theme-opc .opc-archive-filters {
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
      border: 1px solid var(--opc-hairline);
      border-radius: 0.75rem;
      background: color-mix(in srgb, var(--opc-console-card) 72%, transparent);
      padding: 1rem 1.1rem;
    }

    #theme-opc .opc-filter-row {
      display: grid;
      grid-template-columns: 2.75rem minmax(0, 1fr);
      gap: 0.6rem;
      align-items: start;
    }

    #theme-opc .opc-filter-label {
      padding-top: 0.35rem;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-filter-chips {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem;
    }

    #theme-opc .opc-filter-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      min-height: 2rem;
      padding: 0 0.65rem;
      border: 1px solid var(--opc-hairline);
      border-radius: 999px;
      background: transparent;
      color: var(--opc-console-text-secondary);
      font-family: inherit;
      font-size: 0.78rem;
      line-height: 1.4;
      cursor: pointer;
      transition:
        border-color 0.18s ease,
        color 0.18s ease,
        background-color 0.18s ease;
    }

    #theme-opc .opc-filter-chip:hover {
      border-color: var(--opc-console-primary);
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-filter-chip.is-active {
      border-color: var(--opc-accent-line);
      background: var(--opc-accent-soft);
      color: var(--opc-console-primary);
      font-weight: 600;
    }

    #theme-opc .opc-filter-count {
      font-size: 0.68rem;
      font-variant-numeric: tabular-nums;
      opacity: 0.75;
    }

    #theme-opc .opc-filter-link {
      margin-left: 0.2rem;
      font-size: 0.78rem;
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-filter-link:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    #theme-opc .opc-filter-reset {
      border: 0;
      background: transparent;
      padding: 0;
      font-family: inherit;
      font-size: 0.78rem;
      color: var(--opc-console-primary);
      cursor: pointer;
    }

    #theme-opc .opc-filter-reset:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    /* 页脚 */
    #theme-opc .opc-footer-inner {
      margin: 0 auto;
      max-width: 80rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      border-top: 1px solid var(--opc-hairline);
      padding-top: 1.75rem;
      font-size: 0.75rem;
    }

    @media (min-width: 640px) {
      #theme-opc .opc-footer-inner {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
      }
    }

    #theme-opc .opc-footer a {
      color: var(--opc-console-primary);
    }

    #theme-opc .opc-footer a:hover {
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    #theme-opc .notion {
      color: var(--opc-console-text);
    }
  `}</style>
)

/* ------------------------------------------------------------------ *
 * Layouts
 * ------------------------------------------------------------------ */

const LayoutBase = ({ children }) => (
  <div id='theme-opc' className={`${siteConfig('FONT_STYLE')} min-h-screen`}>
    <Style />
    <SiteHeader />
    {children}
    <OpcFooter />
  </div>
)

const LayoutIndex = props => {
  const siteIcon = '/brand/avatar-square.png'
  const siteCover = '/brand/london-street.jpeg'
  const posts = props?.homeLatestPosts?.length
    ? props.homeLatestPosts
    : props?.posts || []

  return (
    <main>
      <HeroSection siteIcon={siteIcon} siteCover={siteCover} />
      <DirectionsPanel />
      <MethodPanel />
      <WorksPanel works={props?.creativeWorks || []} />
      <RecordsPanel
        posts={posts}
        postCount={props?.postCount}
        categories={props?.categoryOptions || []}
      />
      <SocialPanel />
    </main>
  )
}

const ArticleHeader = ({ post }) => {
  const author = siteConfig('AUTHOR')
  const date = post?.publishDay || post?.lastEditedDay
  const category = post?.category
  const tags = Array.isArray(post?.tags) ? post.tags : []
  const cover = post?.pageCover || post?.pageCoverThumbnail

  return (
    <header className='opc-article-head'>
      <h1 className='opc-article-title'>{post?.title}</h1>
      <div className='opc-article-meta'>
        {author && <span>作者：{author}</span>}
        {date && <time dateTime={date}>{date}</time>}
        {category && (
          <SmartLink
            href={getCategoryHref(category)}
            className='opc-post-tag opc-post-category'
          >
            {category}
          </SmartLink>
        )}
        {tags.map(tag => (
          <SmartLink
            key={tag}
            href={getTagHref(tag)}
            className='opc-post-tag'
          >
            #{tag}
          </SmartLink>
        ))}
      </div>
      {cover && (
        <div className='opc-article-cover'>
          <LazyImage
            src={cover}
            alt={`${post?.title || '文章'} 封面`}
            fallbackSrc='/bg_image.jpg'
          />
        </div>
      )}
    </header>
  )
}

const LayoutSlug = props => {
  const post = props?.post
  const meta = [
    post?.publishDay || post?.lastEditedDay,
    post?.category,
    ...(post?.tags || [])
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <main className='mx-auto max-w-3xl px-5 py-12 md:px-8'>
      <div className='opc-post-meta'>
        <SmartLink href='/' className='opc-nav-link'>
          ← 返回首页
        </SmartLink>
        {meta && <span className='opc-muted text-xs'>{meta}</span>}
      </div>
      <article id='article-wrapper'>
        {props.lock ? (
          <ArticleLock {...props} />
        ) : post ? (
          <>
            <ArticleHeader post={post} />
            <NotionPage {...props} />
            <AuthorCard />
            <div className='mt-8 flex flex-wrap items-center justify-between gap-3'>
              <ShareBar post={post} />
              <PosterShare card={articleCard(post)} label='海报分享' />
            </div>
            <CommunityCta category={post?.category} />
            <RelatedPosts posts={props.recommendPosts} />
            <Comment
              frontMatter={post}
              hideSingleTab
              hideEmptyState
              className='opc-post-comments'
            />
          </>
        ) : (
          <EmptyState title='没有找到内容' />
        )}
      </article>
    </main>
  )
}

const PageShell = ({ title, description, children, wide = false }) => (
  <main
    className={`mx-auto ${wide ? 'max-w-7xl' : 'max-w-3xl'} px-5 py-12 md:px-8`}
  >
    <div className='opc-eyebrow'>{siteName()}</div>
    <h1 className='mt-5 text-3xl font-semibold tracking-tight sm:text-4xl'>
      {title}
    </h1>
    {description && (
      <p className='opc-muted mt-3 max-w-2xl text-sm leading-7'>
        {description}
      </p>
    )}
    <div className='mt-10'>{children}</div>
  </main>
)

const Pager = ({ page = 1, postCount = 0, posts = [] }) => {
  const router = useRouter()
  const perPage =
    Number(siteConfig('POSTS_PER_PAGE')) || posts.length || postCount || 1
  const currentPage = Number(page) || 1
  const totalPage = Math.ceil(postCount / perPage)
  const category = router.query.category
  const tag = router.query.tag
  const basePath = router.pathname.startsWith('/category/')
    ? `/category/${Array.isArray(category) ? category[0] : category || ''}`
    : router.pathname.startsWith('/tag/')
      ? `/tag/${Array.isArray(tag) ? tag[0] : tag || ''}`
      : ''

  if (totalPage <= 1) return null

  return (
    <div className='mt-10 flex items-center justify-between text-sm'>
      <SmartLink
        href={
          currentPage <= 2
            ? basePath || '/'
            : `${basePath}/page/${currentPage - 1}`
        }
        className={
          currentPage > 1
            ? 'opc-secondary-action rounded-md border px-4 py-2'
            : 'invisible'
        }
      >
        上一页
      </SmartLink>
      <span className='opc-muted tabular-nums'>
        {currentPage} / {totalPage}
      </span>
      <SmartLink
        href={
          basePath
            ? `${basePath}/page/${currentPage + 1}`
            : `/page/${currentPage + 1}`
        }
        className={
          currentPage < totalPage
            ? 'opc-secondary-action rounded-md border px-4 py-2'
            : 'invisible'
        }
      >
        下一页
      </SmartLink>
    </div>
  )
}

const LayoutPostList = props => {
  const posts = props.posts || []
  const category = props?.category
  const tag = props?.tag
  const context = category
    ? { title: `分类 · ${category}`, description: '按主题浏览文章。', href: '/category', label: '全部分类' }
    : tag
      ? { title: `标签 · ${tag}`, description: '按标签浏览文章。', href: '/tag', label: '全部标签' }
      : {
          title: '长期记录',
          description: 'AI、产品、写作和一人公司实验的公开记录。'
        }

  return (
    <PageShell title={context.title} description={context.description}>
      {context.href && (
        <div className='-mt-5 mb-6 flex flex-wrap items-center justify-between gap-3 text-sm'>
          <SmartLink href={context.href} className='opc-nav-link'>
            ← {context.label}
          </SmartLink>
          <span className='opc-muted text-xs tabular-nums'>
            {props.postCount ?? posts.length} 篇
          </span>
        </div>
      )}
      <div id='posts-wrapper' className='opc-records'>
        {posts.length > 0 ? (
          posts.map(post => (
            <PostCard key={post.id || post.slug || post.title} post={post} />
          ))
        ) : (
          <EmptyState />
        )}
      </div>
      <Pager {...props} posts={posts} />
    </PageShell>
  )
}

const LayoutSearch = props => (
  <PageShell
    title='搜索结果'
    description={props.keyword ? `关键词：${props.keyword}` : '站内搜索结果。'}
  >
    <div id='posts-wrapper' className='opc-records'>
      {(props.posts || []).length > 0 ? (
        props.posts.map(post => (
          <PostCard key={post.id || post.slug || post.title} post={post} />
        ))
      ) : (
        <EmptyState title='没有找到匹配内容' />
      )}
    </div>
  </PageShell>
)

const LayoutArchive = props => {
  const archivePosts = props.archivePosts || {}
  const groups = Object.keys(archivePosts)
  const allPosts = groups.flatMap(year => archivePosts[year] || [])
  const [activeCategory, setActiveCategory] = useState('')
  const [activeTag, setActiveTag] = useState('')

  const categoryCounts = {}
  const tagCounts = {}
  allPosts.forEach(post => {
    if (post?.category) {
      categoryCounts[post.category] = (categoryCounts[post.category] || 0) + 1
    }
    if (Array.isArray(post?.tags)) {
      post.tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1
      })
    }
  })

  const categoryOptionNames = (props.categoryOptions || []).map(item => item.name)
  const tagOptionNames = (props.tagOptions || []).map(item => item.name)
  const categories = [
    ...categoryOptionNames.filter(name => categoryCounts[name]),
    ...Object.keys(categoryCounts).filter(
      name => !categoryOptionNames.includes(name)
    )
  ]
  const tags = [
    ...tagOptionNames.filter(name => tagCounts[name]),
    ...Object.keys(tagCounts).filter(name => !tagOptionNames.includes(name))
  ]

  const filteredGroups = groups
    .map(year => ({
      year,
      posts: (archivePosts[year] || []).filter(post => {
        if (activeCategory && post?.category !== activeCategory) return false
        if (activeTag && !(post?.tags || []).includes(activeTag)) return false
        return true
      })
    }))
    .filter(group => group.posts.length > 0)
  const filteredCount = filteredGroups.reduce(
    (total, group) => total + group.posts.length,
    0
  )
  const hasFilter = Boolean(activeCategory || activeTag)

  return (
    <PageShell title='归档' description='按时间整理的长期记录。' wide>
      <div className='flex flex-col gap-10'>
        {allPosts.length > 0 && (
          <div className='opc-archive-filters'>
            <div className='opc-filter-row'>
              <span className='opc-filter-label'>分类</span>
              <div className='opc-filter-chips'>
                <button
                  type='button'
                  aria-pressed={!activeCategory}
                  className={`opc-filter-chip ${!activeCategory ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory('')}
                >
                  全部
                </button>
                {categories.map(name => (
                  <button
                    key={name}
                    type='button'
                    aria-pressed={activeCategory === name}
                    className={`opc-filter-chip ${activeCategory === name ? 'is-active' : ''}`}
                    onClick={() =>
                      setActiveCategory(activeCategory === name ? '' : name)
                    }
                  >
                    {name}
                    <span className='opc-filter-count'>{categoryCounts[name]}</span>
                  </button>
                ))}
                <SmartLink href='/category' className='opc-filter-link'>
                  分类总览 →
                </SmartLink>
              </div>
            </div>
            <div className='opc-filter-row'>
              <span className='opc-filter-label'>标签</span>
              <div className='opc-filter-chips'>
                <button
                  type='button'
                  aria-pressed={!activeTag}
                  className={`opc-filter-chip ${!activeTag ? 'is-active' : ''}`}
                  onClick={() => setActiveTag('')}
                >
                  全部
                </button>
                {tags.map(name => (
                  <button
                    key={name}
                    type='button'
                    aria-pressed={activeTag === name}
                    className={`opc-filter-chip ${activeTag === name ? 'is-active' : ''}`}
                    onClick={() => setActiveTag(activeTag === name ? '' : name)}
                  >
                    {name}
                    <span className='opc-filter-count'>{tagCounts[name]}</span>
                  </button>
                ))}
                <SmartLink href='/tag' className='opc-filter-link'>
                  标签总览 →
                </SmartLink>
              </div>
            </div>
            {hasFilter && (
              <div className='flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-xs'>
                <span className='opc-muted'>筛选结果：{filteredCount} 篇</span>
                <button
                  type='button'
                  className='opc-filter-reset'
                  onClick={() => {
                    setActiveCategory('')
                    setActiveTag('')
                  }}
                >
                  清除筛选
                </button>
              </div>
            )}
          </div>
        )}
        {filteredGroups.length > 0 ? (
          filteredGroups.map(group => (
            <section key={group.year}>
              <h2 className='opc-eyebrow'>{group.year}</h2>
              <div className='opc-records mt-4'>
                {group.posts.map(post => (
                  <PostCard
                    key={post.id || post.slug || post.title}
                    post={post}
                  />
                ))}
              </div>
            </section>
          ))
        ) : (
          <EmptyState
            title={hasFilter ? '没有符合筛选条件的内容' : '暂无内容'}
          />
        )}
      </div>
    </PageShell>
  )
}

const LayoutCategoryIndex = props => (
  <PageShell title='分类' description='按主题浏览文章。'>
    <div className='flex flex-wrap gap-3'>
      {(props.categoryOptions || []).map(category => (
        <SmartLink
          key={category.name}
          href={getCategoryHref(category.name)}
          className='opc-secondary-action rounded-md border px-4 py-2 text-sm'
        >
          {category.name}
          {category.count ? ` (${category.count})` : ''}
        </SmartLink>
      ))}
    </div>
  </PageShell>
)

const LayoutTagIndex = props => (
  <PageShell title='标签' description='按标签浏览文章。'>
    <div className='flex flex-wrap gap-3'>
      {(props.tagOptions || []).map(tag => (
        <SmartLink
          key={tag.name}
          href={`/tag/${encodeURIComponent(tag.name)}`}
          className='opc-secondary-action rounded-md border px-4 py-2 text-sm'
        >
          {tag.name}
          {tag.count ? ` (${tag.count})` : ''}
        </SmartLink>
      ))}
    </div>
  </PageShell>
)

const Layout404 = () => (
  <PageShell title='页面不存在' description='这个地址没有找到对应内容。'>
    <ActionLink href='/' primary>
      返回首页
    </ActionLink>
  </PageShell>
)

const EmptyPage = () => <LayoutIndex />

export {
  Layout404,
  LayoutBase,
  LayoutArchive,
  LayoutCategoryIndex,
  LayoutIndex,
  LayoutPostList,
  LayoutSearch,
  LayoutSlug,
  LayoutTagIndex,
  CONFIG as THEME_CONFIG
}
