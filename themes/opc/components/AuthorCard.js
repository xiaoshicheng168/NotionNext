import LazyImage from '@/components/LazyImage'
import { siteConfig } from '@/lib/config'
import { decryptEmail } from '@/lib/plugins/mailEncrypt'
import { buildAuthorLinks } from '@/lib/utils/authorProfile'

const isEnabled = value => value === true || value === 'true' || value === 1

/**
 * OPC 文末作者卡：公开署名、简介与已核实链接。
 * 所有资料来自站点配置（Notion Config / 环境变量 / blog.config.js），
 * 不在主题内硬编码第二套作者名或社交账号。
 */
const AuthorCard = () => {
  const enabled = isEnabled(siteConfig('OPC_AUTHOR_CARD_ENABLE', 'true'))
  const name = siteConfig('AUTHOR') || ''
  const bio = siteConfig('BIO') || ''
  const avatar =
    siteConfig('OPC_AUTHOR_AVATAR') || '/brand/avatar-square.png'

  const email = decryptEmail(siteConfig('CONTACT_EMAIL') || '')
  const links = buildAuthorLinks({
    email,
    weibo: siteConfig('CONTACT_WEIBO'),
    xiaohongshu: siteConfig('CONTACT_XIAOHONGSHU'),
    douyin: siteConfig('CONTACT_DOUYIN'),
    instagram: siteConfig('CONTACT_INSTAGRAM'),
    facebook: siteConfig('CONTACT_FACEBOOK'),
    github: siteConfig('CONTACT_GITHUB'),
    twitter: siteConfig('CONTACT_TWITTER'),
    linkedin: siteConfig('CONTACT_LINKEDIN'),
    telegram: siteConfig('CONTACT_TELEGRAM'),
    bilibili: siteConfig('CONTACT_BILIBILI'),
    youtube: siteConfig('CONTACT_YOUTUBE')
  })

  if (!enabled) return null
  if (!name && !bio && links.length === 0) return null

  return (
    <section
      className='opc-author-card mt-10 rounded-xl'
      aria-label='作者介绍'
      style={{
        border: '1px solid var(--opc-hairline)',
        background:
          'color-mix(in srgb, var(--opc-console-card) 82%, transparent)',
        padding: 'clamp(16px, 4vw, 24px)'
      }}
    >
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start'>
        {avatar && (
          <LazyImage
            src={avatar}
            alt={name ? `${name} 的头像` : '作者头像'}
            className='h-16 w-16 shrink-0 rounded-full object-cover'
          />
        )}
        <div className='min-w-0 flex-1'>
          {name && (
            <div className='text-base font-semibold leading-7'>{name}</div>
          )}
          {bio && (
            <p className='opc-muted mt-1.5 text-sm leading-7'>{bio}</p>
          )}
          {links.length > 0 && (
            <div className='mt-3 flex flex-wrap gap-2'>
              {links.map(link => (
                <a
                  key={link.key}
                  href={link.href}
                  target={link.key === 'email' ? undefined : '_blank'}
                  rel={
                    link.key === 'email'
                      ? undefined
                      : 'noopener,noreferrer'
                  }
                  className='opc-post-tag'
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default AuthorCard
