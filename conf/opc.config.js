/**
 * OPC 主题一期增量功能开关：
 * - 轻量分享条（复制链接 / 微信二维码 / 少量已核实渠道）
 * - 文末作者卡
 * - 自动相关阅读
 * 所有功能默认开启但可通过 NEXT_PUBLIC_* 环境变量或 Notion Config 关闭。
 */
module.exports = {
  // 文章页轻量分享条总开关（同时受 POST_SHARE_BAR_ENABLE 约束）
  OPC_SHARE_BAR_ENABLE:
    process.env.NEXT_PUBLIC_OPC_SHARE_BAR_ENABLE || 'true',
  // 分享条渠道，按顺序显示；支持 copy(复制链接)、wechat(微信二维码)、weibo、email
  OPC_SHARE_SERVICES:
    process.env.NEXT_PUBLIC_OPC_SHARE_SERVICES || 'copy,wechat,weibo,email',

  // 文末作者卡
  OPC_AUTHOR_CARD_ENABLE:
    process.env.NEXT_PUBLIC_OPC_AUTHOR_CARD_ENABLE || 'true',
  OPC_AUTHOR_AVATAR:
    process.env.NEXT_PUBLIC_OPC_AUTHOR_AVATAR || '/brand/avatar-square.png',

  // 自动相关阅读
  OPC_RELATED_POSTS_ENABLE:
    process.env.NEXT_PUBLIC_OPC_RELATED_POSTS_ENABLE || 'true',
  OPC_RELATED_POST_COUNT:
    process.env.NEXT_PUBLIC_OPC_RELATED_POST_COUNT || '3'
}
