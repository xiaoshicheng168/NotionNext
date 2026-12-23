/**
 * 社交按钮相关的配置同意放这
 */
module.exports = {
  // 社交链接，不需要可留空白，例如 CONTACT_WEIBO:''
  CONTACT_EMAIL:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL
      ? btoa(
          unescape(encodeURIComponent(process.env.NEXT_PUBLIC_CONTACT_EMAIL))
        )
      : btoa(unescape(encodeURIComponent('834455850@qq.com'))), // 邮箱地址 例如mail@tangly1024.com
  CONTACT_WEIBO: process.env.NEXT_PUBLIC_CONTACT_WEIBO || '', // 你的微博个人主页
  CONTACT_TWITTER: process.env.NEXT_PUBLIC_CONTACT_TWITTER || '', // 你的twitter个人主页
  CONTACT_GITHUB: process.env.NEXT_PUBLIC_CONTACT_GITHUB || '', // 你的github个人主页 例如 https://github.com/tangly1024
  CONTACT_TELEGRAM: process.env.NEXT_PUBLIC_CONTACT_TELEGRAM || '', // 你的telegram 地址 例如 https://t.me/tangly_1024
  CONTACT_LINKEDIN: process.env.NEXT_PUBLIC_CONTACT_LINKEDIN || '', // 你的linkedIn 首页
  CONTACT_ORCID: process.env.NEXT_PUBLIC_CONTACT_ORCID || '', // ORCID 主页，例如 https://orcid.org/1234-1234-1234-1234
  CONTACT_CSDN: process.env.NEXT_PUBLIC_CONTACT_CSDN || '', // CSDN 主页，例如 https://blog.csdn.net/username
  CONTACT_JUEJIN: process.env.NEXT_PUBLIC_CONTACT_JUEJIN || '', // 稀土掘金主页，例如 https://juejin.cn/user/1234567890
  CONTACT_INSTAGRAM:
    process.env.NEXT_PUBLIC_CONTACT_INSTAGRAM ||
    'https://www.instagram.com/bass_xiao/', // 您的instagram地址
  CONTACT_DOUYIN:
    process.env.NEXT_PUBLIC_CONTACT_DOUYIN ||
    'https://www.douyin.com/user/MS4wLjABAAAAdo9ZyuN8RuBagJQaVIP3GLwvvESfNQEJRrY21URGUghuXqH-P25Ts9JHZEKwceKL', // 抖音主页
  CONTACT_FACEBOOK:
    process.env.NEXT_PUBLIC_CONTACT_FACEBOOK ||
    'https://www.facebook.com/xiao.bass', // facebook 主页
  CONTACT_BILIBILI: process.env.NEXT_PUBLIC_CONTACT_BILIBILI || '', // B站主页
  CONTACT_YOUTUBE: process.env.NEXT_PUBLIC_CONTACT_YOUTUBE || '', // Youtube主页
  CONTACT_XIAOHONGSHU:
    process.env.NEXT_PUBLIC_CONTACT_XIAOHONGSHU ||
    'https://www.xiaohongshu.com/user/profile/58b9668d3460943441caca8a', // 小红书主页
  CONTACT_ZHISHIXINGQIU: process.env.NEXT_PUBLIC_CONTACT_ZHISHIXINGQIU || '', // 知识星球
  CONTACT_WEHCHAT_PUBLIC: process.env.NEXT_PUBLIC_CONTACT_WEHCHAT_PUBLIC || '心想世程' // 微信公众号 格式：https://mp.weixin.qq.com/mp/profile_ext?action=home&__biz=【xxxxxx】==#wechat_redirect
}
