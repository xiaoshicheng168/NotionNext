/**
 * 轻量分享工具：canonical 链接解析、剪贴板降级、已核实渠道分享 URL。
 * 不接入任何第三方追踪参数。
 */

/**
 * 优先使用页面 SEO 已输出的 canonical，保证复制内容与正式文章 URL 一致；
 * 其次用站点 LINK + 文章 href，最后回退当前地址（去掉 hash）。
 */
export function resolveShareUrl({
  canonical,
  link,
  href,
  asPath,
  fallbackHref
} = {}) {
  if (canonical) return canonical
  if (link && href) {
    return `${String(link).replace(/\/+$/, '')}/${String(href).replace(
      /^\/+/,
      ''
    )}`
  }
  if (typeof window !== 'undefined' && window.location) {
    return window.location.href.split('#')[0]
  }
  if (fallbackHref) return fallbackHref
  if (asPath) return asPath.split('#')[0]
  return ''
}

/**
 * 复制文本；Clipboard API 不可用（非 HTTPS / 旧浏览器）时降级到 execCommand。
 * @returns {Promise<boolean>} 是否复制成功
 */
export async function copyText(text) {
  if (!text) return false
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch (_) {
    // 继续使用降级方案
  }

  try {
    if (typeof document === 'undefined') return false
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.top = '-9999px'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch (_) {
    return false
  }
}

export function buildWeiboShareUrl({ url, title = '', image = '' }) {
  const params = new URLSearchParams({ url })
  if (title) params.set('title', title)
  if (image) params.set('pic', image)
  return `https://service.weibo.com/share/share.php?${params.toString()}`
}

export function buildEmailShareUrl({ url, title = '', summary = '' }) {
  const subject = title ? `${title}` : ''
  const body = [title, summary, url].filter(Boolean).join('\n\n')
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  return `mailto:?${params.toString()}`
}

export function openShareWindow(url) {
  if (!url || typeof window === 'undefined') return
  window.open(url, '_blank', 'noopener,noreferrer,width=760,height=640')
}
