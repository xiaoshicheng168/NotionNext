/**
 * 另一个落地页主题
 * 心想世程 · Proxio 轻量品牌装修：保留 Proxio 原生布局与主色，仅替换文案与必要开关
 */
const CONFIG = {
  PROXIO_COLOR_PRIMARY: '#3758f9',
  PROXIO_COLOR_PRIMARY_HOVER: '#1b44c8',
  PROXIO_COLOR_BG: '#ffffff',
  PROXIO_COLOR_DARK: '#121212',
  PROXIO_COLOR_TEXT_MUTED: '#637381',

  PROXIO_WELCOME_COVER_ENABLE: true, //是否显示页面进入的欢迎文字
  PROXIO_WELCOME_TEXT: '心想世程 · 点击进入', // 欢迎文字，留空则不启用

  // 英雄区块导航
  PROXIO_HERO_ENABLE: true, // 开启英雄区
  PROXIO_HERO_TITLE_1: '心想世程', // 英雄区文字
  PROXIO_HERO_TITLE_2: '读一点世界，玩一点创意，做一点改变。', // 英雄区文字
  // 英雄区两个按钮，如果TEXT留空则隐藏按钮
  PROXIO_HERO_BUTTON_1_TEXT: '读文章', // 英雄区按钮
  PROXIO_HERO_BUTTON_1_URL: '/archive', // 英雄区按钮
  PROXIO_HERO_BUTTON_2_TEXT: '了解我', // 英雄区按钮
  PROXIO_HERO_BUTTON_2_URL: '/about', // 英雄区按钮
  PROXIO_HERO_BUTTON_2_ICON: '', // 英雄区按钮2的图标，不需要则留空

  // 英雄区配图，如需隐藏，改为空值即可 ''
  PROXIO_HERO_BANNER_IMAGE: '', // hero区背景，默认是获取Notion背景，如需另外配置图片可以填写在这里
  PROXIO_HERO_BANNER_IFRAME_URL: '', // hero背景区内嵌背景网页 ，可以配置一个网页地址，例如动画网页https://my.spline.design/untitled-b0c6e886227646c34afc82cdc6de4ca2/

  // 文章区块
  PROXIO_BLOG_ENABLE: true, // 首页博文区块开关
  PROXIO_BLOG_TITLE: '文章',
  PROXIO_BLOG_COUNT: 4, // 首页博文区块展示前4篇文章
  PROXIO_BLOG_TEXT_1: '近期文章与作品',
  PROXIO_BLOG_AUTO_SHOW_COVER: false, // 首页博文区块是否默认显示文章主图；false 时保持悬浮显示主图的旧效果

  // 区块默认内容显示文章的summary文本，但也支持用自定义图片或logo德国替换掉占位显示内容
  PROXIO_BLOG_PLACEHOLDER_IMG_URL_1: '', // 填写要替换成的图片，支持图床或直接上传到项目中，示例  /images/feature-1.webp
  PROXIO_BLOG_PLACEHOLDER_IMG_URL_2: '',
  PROXIO_BLOG_PLACEHOLDER_IMG_URL_3: '',
  PROXIO_BLOG_PLACEHOLDER_IMG_URL_4: '',

  PROXIO_ANNOUNCEMENT_ENABLE: false, //公告文字区块

  // 特性区块
  PROXIO_FEATURE_ENABLE: true, // 特性区块开关
  PROXIO_FEATURE_TITLE: '专业实践',
  PROXIO_FEATURE_TEXT_1: '把我的经历整理成几个方向',
  PROXIO_FEATURE_TEXT_2: '写一点、做一点，把想法慢慢落地',

  // 特性1
  PROXIO_FEATURE_1_ICON_CLASS: 'fa-solid fa-briefcase-medical', // fas图标
  PROXIO_FEATURE_1_ICON_IMG_URL: '', // 图片图标选填，默认是fas图标，如果需要图片图标可以填写图片地址，示例/avatar.png
  PROXIO_FEATURE_1_TITLE_1: '医药商业',
  PROXIO_FEATURE_1_TEXT_1:
    '多年医药渠道与招商经验，把复杂的产品逻辑讲清楚。',

  PROXIO_FEATURE_2_ICON_CLASS: 'fa-solid fa-pen-nib',
  PROXIO_FEATURE_2_ICON_IMG_URL: '',
  PROXIO_FEATURE_2_TITLE_1: '内容创作',
  PROXIO_FEATURE_2_TEXT_1: '持续输出医药商业观察与个人思考，用内容记录世界。',

  PROXIO_FEATURE_3_ICON_CLASS: 'fa-solid fa-robot',
  PROXIO_FEATURE_3_ICON_IMG_URL: '',
  PROXIO_FEATURE_3_TITLE_1: 'AI 实践',
  PROXIO_FEATURE_3_TEXT_1:
    '用 AI 工具提升工作与创作效率，探索个人数字空间。',

  PROXIO_FEATURE_4_ICON_CLASS: 'fa-solid fa-wand-magic-sparkles',
  PROXIO_FEATURE_4_ICON_IMG_URL: '',
  PROXIO_FEATURE_4_TITLE_1: '创意作品',
  PROXIO_FEATURE_4_TEXT_1: '读书、拍片、做设计，把想法做成看得见的东西。',

  PROXIO_FEATURE_BUTTON_TEXT: '了解更多', // 按钮文字
  PROXIO_FEATURE_BUTTON_URL: '/about', // 按钮跳转

  // 首页生涯区块
  PROXIO_CAREER_ENABLE: true, // 区块开关
  PROXIO_CAREER_TITLE: '生涯',
  PROXIO_CAREER_TEXT: '这些是我走过的路',

  // 生涯内容卡牌 ，title是标题 ，bio是备注，text是详情
  PROXIO_CAREERS: [
    {
      title: '医药渠道与招商管理',
      bio: '约十年医药行业从业',
      text: '在医药行业从事渠道与招商管理工作，熟悉产品准入、渠道运营与团队协作，把复杂的业务逻辑梳理清楚并落地执行。'
    },
    {
      title: 'MBA 学习与商业经营实践',
      bio: '',
      text: '以 MBA 视角系统学习商业经营，把战略、营销与管理理论应用到真实的工作场景中。'
    },
    {
      title: 'AI 工具实践与个人数字空间探索',
      bio: '',
      text: '持续探索 AI 工具在工作与创作中的应用，搭建个人数字空间，让知识沉淀、让想法流动。'
    }
  ],

  // 首页用户测评区块
  PROXIO_TESTIMONIALS_ENABLE: false, // 测评区块开关
  PROXIO_TESTIMONIALS_TITLE: '用户反馈',
  PROXIO_TESTIMONIALS_TEXT_1: '我们的用户怎么说',
  PROXIO_TESTIMONIALS_TEXT_2:
    '数千位站长选择用NotionNext搭建他们的网站,通过帮助手册、交流社群以及技术咨询，大家成功上线了自己的网站',

  // 用户测评处的跳转按钮
  PROXIO_TESTIMONIALS_BUTTON_URL: '/about',
  PROXIO_TESTIMONIALS_BUTTON_TEXT: '联系我',

  // 这里不支持CONFIG和环境变量，需要一一修改此处代码。
  PROXIO_TESTIMONIALS_ITEMS: [],

  //   FAQ 常见问题模块
  PROXIO_FAQ_ENABLE: false, // 常见问题模块开关
  PROXIO_FAQ_TITLE: '常见问题解答',
  PROXIO_FAQ_TEXT_1: '有任何问题吗？请看这里',
  PROXIO_FAQ_TEXT_2: '我们收集了常见的用户疑问',
  PROXIO_FAQS: [],

  // 关于作者区块
  PROXIO_ABOUT_ENABLE: true, // 关于作者区块区块开关
  PROXIO_ABOUT_TITLE: '关于我',
  PROXIO_ABOUT_TEXT_1: '你好，我是肖世程（大橙子）。',
  PROXIO_ABOUT_TEXT_2:
    '医药商业从业者，MBA 学习者，内容创作者与 AI 实践者。读一点世界，玩一点创意，做一点改变；把复杂的事讲清楚。',
  PROXIO_ABOUT_PHOTO_URL: '/brand/portrait.jpg',
  PROXIO_ABOUT_KEY_1: '医药商业',
  PROXIO_ABOUT_VAL_1: '渠道与招商',
  PROXIO_ABOUT_KEY_2: '内容创作',
  PROXIO_ABOUT_VAL_2: '持续输出',
  PROXIO_ABOUT_KEY_3: 'AI 实践',
  PROXIO_ABOUT_VAL_3: '效率探索',
  PROXIO_ABOUT_KEY_4: '个人数字空间',
  PROXIO_ABOUT_VAL_4: '知识沉淀',

  PROXIO_ABOUT_BUTTON_URL: '/about',
  PROXIO_ABOUT_BUTTON_TEXT: '商务合作',

  // 横向滚动文字
  PROXIO_BRANDS_ENABLE: true, // 滚动文字
  PROXIO_BRANDS: [
    '读一点世界',
    '玩一点创意',
    '做一点改变',
    '医药商业',
    '内容创作',
    'AI 实践'
  ],

  PROXIO_FOOTER_SLOGAN: '读一点世界，玩一点创意，做一点改变。',

  // 页脚三列菜单组
  // 页脚菜单
  PROXIO_FOOTER_LINKS: [
    {
      name: '站内',
      menus: [
        { title: '文章', href: '/archive' },
        { title: '关于我', href: '/about' },
        { title: '分类', href: '/category' },
        { title: '标签', href: '/tag' }
      ]
    }
  ],

  PROXIO_FOOTER_BLOG_LATEST_TITLE: '最新文章',

  PROXIO_FOOTER_PRIVACY_POLICY_TEXT: '隐私政策',
  PROXIO_FOOTER_PRIVACY_POLICY_URL: '/privacy-policy',

  PROXIO_FOOTER_PRIVACY_LEGAL_NOTICE_TEXT: '法律声明',
  PROXIO_FOOTER_PRIVACY_LEGAL_NOTICE_URL: '/legacy-notice',

  PROXIO_FOOTER_PRIVACY_TERMS_OF_SERVICE_TEXT: '服务协议',
  PROXIO_FOOTER_PRIVACY_TERMS_OF_SERVICE_URL: '/terms-of-use',

  // 404页面的提示语
  PROXIO_404_TITLE: '页面不存在',
  PROXIO_404_TEXT: '抱歉，你要找的页面可能已被移动或删除。',
  PROXIO_404_BACK: '回到主页',

  // 页面底部的行动呼吁模块
  PROXIO_CTA_ENABLE: true,
  PROXIO_CTA_TITLE: '商务合作',
  PROXIO_CTA_TITLE_2: '让想法落地',
  PROXIO_CTA_DESCRIPTION:
    '关于内容创作、产品咨询或 AI 实践，欢迎通过页脚渠道联系我。',
  PROXIO_CTA_BUTTON: true, // 是否显示按钮
  PROXIO_CTA_BUTTON_URL: '/about',
  PROXIO_CTA_BUTTON_TEXT: '联系我',

  PROXIO_POST_REDIRECT_ENABLE: false, // 默認開啟重定向
  PROXIO_POST_REDIRECT_URL: 'https://blog.tangly1024.com', // 重定向域名
  PROXIO_POST_CATALOG_ENABLE: false, // 是否在桌面端显示文章侧边栏目录
  PROXIO_POST_CATALOG_SHOW_LEVEL3: false, // 目录是否显示第三级标题
  PROXIO_POST_CATALOG_SCROLL_BEHAVIOR: 'instant', // 点击目录滚动行为 smooth | instant
  PROXIO_NEWSLETTER: process.env.NEXT_PUBLIC_THEME_PROXIO_NEWSLETTER || false // 是否开启邮件订阅 请先配置mailchimp功能 https://docs.tangly1024.com/article/notion-next-mailchimp
}
export default CONFIG
