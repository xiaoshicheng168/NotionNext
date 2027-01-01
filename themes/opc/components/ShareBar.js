import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { siteConfig } from '@/lib/config'
import {
  buildEmailShareUrl,
  buildWeiboShareUrl,
  copyText,
  openShareWindow,
  resolveShareUrl
} from '@/lib/utils/share'

const QrCode = dynamic(() => import('@/components/QrCode'), { ssr: false })

const isEnabled = value => value === true || value === 'true' || value === 1

const ICON_BTN_CLASS =
  'opc-share-icon inline-flex h-9 w-9 items-center justify-center rounded-full border text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--opc-console-primary)]'

/**
 * OPC 轻量分享条：复制链接（带成功态与降级）、微信二维码、微博、邮件。
 * 渠道由 OPC_SHARE_SERVICES 控制，未配置的渠道不渲染；不加载第三方追踪脚本。
 */
const ShareBar = ({ post }) => {
  const [shareUrl, setShareUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const copyTimer = useRef(null)
  const rootRef = useRef(null)

  const services = String(
    siteConfig('OPC_SHARE_SERVICES') || 'copy,wechat,weibo,email'
  )
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)

  useEffect(() => {
    const canonical = document
      .querySelector('link[rel="canonical"]')
      ?.getAttribute('href')
    setShareUrl(
      resolveShareUrl({
        canonical,
        href: post?.href,
        link: siteConfig('LINK')
      })
    )
  }, [post?.href])

  useEffect(() => {
    function onDocClick(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setQrOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      clearTimeout(copyTimer.current)
    }
  }, [])

  const getUrl = () => {
    if (shareUrl) return shareUrl
    if (typeof document !== 'undefined') {
      const canonical = document
        .querySelector('link[rel="canonical"]')
        ?.getAttribute('href')
      if (canonical) return canonical
    }
    return resolveShareUrl({ href: post?.href, link: siteConfig('LINK') })
  }

  const handleCopy = async () => {
    const url = getUrl()
    const ok = await copyText(url)
    if (ok) {
      setCopied(true)
      clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!isEnabled(siteConfig('POST_SHARE_BAR_ENABLE', 'true'))) return null
  if (!isEnabled(siteConfig('OPC_SHARE_BAR_ENABLE', 'true'))) return null
  if (services.length === 0) return null

  const url = shareUrl || getUrl()
  const title = post?.title || siteConfig('TITLE')
  const image = post?.pageCover || post?.pageCoverThumbnail || ''

  const buttonStyle = {
    borderColor: 'var(--opc-hairline)',
    color: 'var(--opc-console-text-secondary)'
  }

  return (
    <div
      ref={rootRef}
      className='opc-share-bar flex flex-wrap items-center gap-2'
      role='group'
      aria-label='分享本文'
    >
      <span className='opc-muted mr-1 text-xs'>分享</span>

      {services.includes('copy') && (
        <button
          type='button'
          onClick={() => {
            void handleCopy()
          }}
          aria-live='polite'
          className='inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition hover:border-[var(--opc-console-primary)] hover:text-[var(--opc-console-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--opc-console-primary)]'
          style={buttonStyle}
        >
          <i className={copied ? 'fas fa-check' : 'fas fa-link'} aria-hidden='true' />
          {copied ? '已复制' : '复制链接'}
        </button>
      )}

      {services.includes('wechat') && (
        <span className='relative'>
          <button
            type='button'
            aria-label='微信二维码分享'
            aria-expanded={qrOpen}
            onClick={() => setQrOpen(open => !open)}
            className={ICON_BTN_CLASS}
            style={buttonStyle}
          >
            <i className='fab fa-weixin text-base leading-none' aria-hidden='true' />
          </button>
          {qrOpen && url && (
            <div
              className='absolute bottom-11 left-1/2 z-40 w-32 -translate-x-1/2 rounded-lg border bg-white p-2 text-center shadow-xl'
              style={{ borderColor: 'var(--opc-hairline)' }}
            >
              <div className='mx-auto h-28 w-28'>
                <QrCode value={url} />
              </div>
              <p className='mt-1 text-[11px] leading-4 text-gray-600'>
                微信扫码分享
              </p>
            </div>
          )}
        </span>
      )}

      {services.includes('weibo') && (
        <button
          type='button'
          aria-label='分享到微博'
          title='分享到微博'
          onClick={() =>
            openShareWindow(buildWeiboShareUrl({ url, title, image }))
          }
          className={ICON_BTN_CLASS}
          style={buttonStyle}
        >
          <i className='fab fa-weibo text-base leading-none' aria-hidden='true' />
        </button>
      )}

      {services.includes('email') && (
        <a
          aria-label='通过邮件分享'
          title='通过邮件分享'
          href={buildEmailShareUrl({ url, title, summary: post?.summary })}
          className={ICON_BTN_CLASS}
          style={buttonStyle}
        >
          <i className='fas fa-envelope text-sm leading-none' aria-hidden='true' />
        </a>
      )}
    </div>
  )
}

export default ShareBar
