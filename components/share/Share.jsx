import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { publicUrl } from './cards'
import styles from './share.module.css'

// 每个卡片只保留一份内存缓存；不持久化内容或生成的图片
let recent
async function picture(card, kind, template) {
  const key = JSON.stringify(card) + '|' + kind + '|' + (template || '')
  if (!recent || recent.key !== key) recent = { key, pictures: {} }
  const cache = recent.pictures
  if (cache[kind]) return cache[kind]
  const { codeImage, posterImage } = await import('./render')
  const data =
    kind === 'code' ? codeImage(card) : await posterImage(card, template)
  cache[kind] = data
  return data
}

function nativeFile(image, name) {
  if (typeof navigator === 'undefined') return
  if (
    typeof navigator.canShare !== 'function' ||
    typeof navigator.share !== 'function'
  ) {
    return
  }
  try {
    const bytes = Uint8Array.from(atob(image.split(',')[1]), c => c.charCodeAt(0))
    const file = new File([bytes], name, { type: 'image/png' })
    if (navigator.canShare({ files: [file] })) return file
  } catch {
    /* 下载与长按保存仍然可用 */
  }
}

function Panel({ card, onClose }) {
  const [kind, setKind] = useState('code')
  const [template, setTemplate] = useState('cartoon')
  const [file, setFile] = useState()
  const [image, setImage] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const address = useRef(null)
  const url = publicUrl(card)
  const isBrand = card.type === 'brand'
  const label =
    kind === 'code'
      ? '二维码'
      : isBrand
        ? template === 'business'
          ? '英伦商务版海报'
          : '温暖漫画版海报'
        : '分享海报'
  function filename(format, tpl) {
    const base = card.title.slice(0, 64).replace(/[\\/:*?"<>|]/g, '-')
    if (format === 'code') return base + '-二维码.png'
    const tplLabel = isBrand
      ? tpl === 'business'
        ? '-英伦商务版'
        : '-温暖漫画版'
      : ''
    return base + '-分享海报' + tplLabel + '.png'
  }
  async function send() {
    if (!file) return
    try {
      await navigator.share({ files: [file], title: card.title })
    } catch (error) {
      if (error?.name !== 'AbortError') {
        setStatus('当前浏览器无法调用系统分享，请长按图片保存。')
      }
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('已复制正式链接')
    } catch {
      address.current?.focus()
      address.current?.select()
      setStatus('请长按或手动复制已选中的链接')
    }
  }
  async function generate(next, tpl) {
    const targetTemplate = tpl ?? template
    setBusy(true)
    setKind(next)
    setTemplate(targetTemplate)
    setImage('')
    setFile(undefined)
    setStatus('')
    try {
      const data = await picture(card, next, targetTemplate)
      setImage(data)
      setFile(nativeFile(data, filename(next, targetTemplate)))
    } catch {
      setStatus('图片生成失败，可重试或直接复制链接。')
    } finally {
      setBusy(false)
    }
  }
  return (
    <dialog
      className={styles.panel}
      aria-label='分享内容'
      ref={node => {
        if (node && !node.open) node.showModal()
      }}
      onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className={styles.inner}>
        <div className={styles.head}>
          <strong>分享给朋友</strong>
          <button onClick={e => e.currentTarget.closest('dialog')?.close()}>
            关闭 ×
          </button>
        </div>
        <h2>{card.title}</h2>
        <div className={styles.url}>
          <input
            aria-label='正式链接'
            ref={address}
            readOnly
            value={url}
            onFocus={e => e.currentTarget.select()}
          />
          <button onClick={copy}>复制链接</button>
        </div>
        <div className={styles.options}>
          <button
            disabled={busy}
            aria-pressed={!!image && kind === 'code'}
            onClick={() => generate('code')}
          >
            查看二维码
          </button>
          <button
            disabled={busy}
            aria-pressed={!!image && kind === 'poster'}
            onClick={() => generate('poster', template)}
          >
            生成分享海报
          </button>
        </div>
        {isBrand && kind === 'poster' && (
          <div className={styles.templates} role='group' aria-label='海报风格'>
            <span>海报风格</span>
            <button
              disabled={busy}
              aria-pressed={template === 'cartoon'}
              onClick={() => generate('poster', 'cartoon')}
            >
              温暖漫画版
            </button>
            <button
              disabled={busy}
              aria-pressed={template === 'business'}
              onClick={() => generate('poster', 'business')}
            >
              英伦商务版
            </button>
          </div>
        )}
        <p role='status'>{busy ? '正在本机生成…' : status}</p>
        {image && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={kind + (template || '')}
              className={kind === 'code' ? styles.code : styles.poster}
              src={image}
              alt={card.title + ' · ' + label}
            />
            <div className={styles.imageActions}>
              <a
                className={styles.save}
                href={image}
                download={filename(kind, template)}
              >
                保存图片
              </a>
              {file && <button onClick={send}>系统分享</button>}
            </div>
            <p>微信内可长按上方图片，选择保存到相册</p>
          </>
        )}
      </div>
    </dialog>
  )
}

export default function Share({ card, label = '分享' }) {
  const [shown, show] = useState(false)
  return (
    <>
      <button
        className={styles.launch}
        aria-haspopup='dialog'
        onClick={() => show(true)}
      >
        <svg
          viewBox='0 0 24 24'
          width='19'
          height='19'
          aria-hidden='true'
          fill='none'
          stroke='currentColor'
          strokeWidth='1.6'
        >
          <path d='M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2' />
        </svg>
        {label}
      </button>
      {shown &&
        createPortal(<Panel card={card} onClose={() => show(false)} />, document.body)}
    </>
  )
}
