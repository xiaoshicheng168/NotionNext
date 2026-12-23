import QrCode from '@/components/QrCode'
import { siteConfig } from '@/lib/config'
import { handleEmailClick } from '@/lib/plugins/mailEncrypt'
import { useRef, useState } from 'react'

/**
 * 社交联系方式按钮组
 * @returns {JSX.Element}
 * @constructor
 */
const SocialButton = () => {
  const emailIcon = useRef(null)
  const CONTACT_EMAIL = siteConfig('CONTACT_EMAIL')
  const CONTACT_XIAOHONGSHU = siteConfig('CONTACT_XIAOHONGSHU')
  const CONTACT_WEHCHAT_PUBLIC = siteConfig('CONTACT_WEHCHAT_PUBLIC')
  const CONTACT_DOUYIN = siteConfig('CONTACT_DOUYIN')
  const CONTACT_FACEBOOK = siteConfig('CONTACT_FACEBOOK')

  const [qrCodeShow, setQrCodeShow] = useState(false)
  const openPopover = () => setQrCodeShow(true)
  const closePopover = () => setQrCodeShow(false)

  const [channelsQrShow, setChannelsQrShow] = useState(false)
  const openChannelsPopover = () => setChannelsQrShow(true)
  const closeChannelsPopover = () => setChannelsQrShow(false)

  return (
    <div className='w-52 justify-center flex-wrap flex my-2'>
      <div className='space-x-5 md:text-xl text-3xl text-gray-600 dark:text-gray-400 text-center'>
        {siteConfig('CONTACT_GITHUB') && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'github'}
            href={siteConfig('CONTACT_GITHUB')}>
            <i className='fab fa-github transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_ORCID') && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'ORCID'}
            href={siteConfig('CONTACT_ORCID')}>
            <i className='fab fa-orcid transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_CSDN') && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'CSDN'}
            href={siteConfig('CONTACT_CSDN')}>
            <i className='fab fa-csdn transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_JUEJIN') && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'稀土掘金'}
            href={siteConfig('CONTACT_JUEJIN')}>
            <i className='fab fa-juejin transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_TWITTER') && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'twitter'}
            href={siteConfig('CONTACT_TWITTER')}>
            <i className='fab fa-twitter transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_TELEGRAM') && (
          <a
            target='_blank'
            rel='noreferrer'
            href={siteConfig('CONTACT_TELEGRAM')}
            title={'telegram'}>
            <i className='fab fa-telegram transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_LINKEDIN') && (
          <a
            target='_blank'
            rel='noreferrer'
            href={siteConfig('CONTACT_LINKEDIN')}
            title={'linkedIn'}>
            <i className='fab fa-linkedin transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_WEIBO') && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'weibo'}
            href={siteConfig('CONTACT_WEIBO')}>
            <i className='fab fa-weibo transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_INSTAGRAM') && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'instagram'}
            href={siteConfig('CONTACT_INSTAGRAM')}>
            <i className='fab fa-instagram transform hover:scale-125 duration-150' />
          </a>
        )}
        {CONTACT_FACEBOOK && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'facebook'}
            href={CONTACT_FACEBOOK}>
            <i className='fab fa-facebook transform hover:scale-125 duration-150' />
          </a>
        )}
        {CONTACT_EMAIL && (
          <a
            onClick={e => handleEmailClick(e, emailIcon, CONTACT_EMAIL)}
            title='email'
            className='cursor-pointer'
            ref={emailIcon}>
            <i className='fas fa-envelope transform hover:scale-125 duration-150' />
          </a>
        )}
        {JSON.parse(siteConfig('ENABLE_RSS')) && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'RSS'}
            href={'/rss/feed.xml'}>
            <i className='fas fa-rss transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_BILIBILI') && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'bilibili'}
            href={siteConfig('CONTACT_BILIBILI')}>
            <i className='fab fa-bilibili transform hover:scale-125 duration-150' />
          </a>
        )}
        {siteConfig('CONTACT_YOUTUBE') && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'youtube'}
            href={siteConfig('CONTACT_YOUTUBE')}>
            <i className='fab fa-youtube transform hover:scale-125 duration-150' />
          </a>
        )}
        {CONTACT_XIAOHONGSHU && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'小红书'}
            href={CONTACT_XIAOHONGSHU}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className='transform hover:scale-125 duration-150 w-6'
              src='/svg/xiaohongshu.svg'
              alt='小红书'
            />
          </a>
        )}
        {CONTACT_DOUYIN && (
          <a
            target='_blank'
            rel='noreferrer'
            title={'抖音'}
            href={CONTACT_DOUYIN}>
            <i className='fab fa-tiktok transform hover:scale-125 duration-150' />
          </a>
        )}
        {CONTACT_WEHCHAT_PUBLIC && (
          <button
            onMouseEnter={openPopover}
            onMouseLeave={closePopover}
            aria-label={'微信公众号'}
            className='relative'>
            <div id='wechat-button'>
              <i className='fab fa-weixin transform hover:scale-125 duration-150' />
            </div>
            {/* 二维码弹框 */}
            <div
              className={
                (qrCodeShow ? 'opacity-100 ' : ' invisible opacity-0') +
                ' z-40 absolute bottom-8 -left-14 bg-white shadow-xl transition-all duration-200 text-center'
              }>
              <div className='p-2 mt-1 w-28 h-28'>
                {qrCodeShow && <QrCode value={CONTACT_WEHCHAT_PUBLIC} />}
              </div>
            </div>
          </button>
        )}
        <button
          onMouseEnter={openChannelsPopover}
          onMouseLeave={closeChannelsPopover}
          aria-label={'微信视频号'}
          className='relative'>
          <div id='channels-button'>
            <i className='fab fa-weixin transform hover:scale-125 duration-150' />
          </div>
          {/* 二维码弹框 */}
          <div
            className={
              (channelsQrShow ? 'opacity-100 ' : ' invisible opacity-0') +
              ' z-40 absolute bottom-8 -left-14 bg-white shadow-xl transition-all duration-200 text-center'
            }>
            <div className='p-2 mt-1 w-28 h-28'>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src='/brand/channels.jpeg' alt='微信视频号' />
            </div>
          </div>
        </button>
      </div>
    </div>
  )
}
export default SocialButton
