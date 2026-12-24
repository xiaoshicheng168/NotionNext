import qrcode from 'qrcode-generator'
import { publicUrl, BRAND } from './cards'

// 配色与字体
const ink = '#252820'
const paper = '#f8f4e9'
const red = '#9e2f17'
const siteHost = 'xiaoshicheng.cn'
const serif = '"Songti SC", "STSong", "Noto Serif CJK SC", SimSun, serif'
const kai = '"Kaiti SC", STKaiti, KaiTi, ' + serif
const sans =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, sans-serif'

// 文章/创意/实践卡的表头文案（品牌卡不再走这里）
const captions = {
  article: ['读', '文章思想卡', '扫码阅读全文'],
  creative: ['玩', '创意作品卡', '扫码体验作品'],
  practice: ['做', '实践产品卡', '扫码试一试']
}

function canvas(w, h) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const ctx = el.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  return ctx
}

function drawCode(ctx, card, x, y, size, color = red, bg = '#fff') {
  const qr = qrcode(0, 'Q')
  qr.addData(publicUrl(card), 'Byte')
  qr.make()
  const n = qr.getModuleCount()
  // 整数模块 + 至少四模块静区，无 logo 覆盖
  const unit = Math.floor((size - 32) / (n + 8))
  const offset = Math.floor((size - unit * n) / 2)
  if (unit < 1) throw new Error('URL too long')
  ctx.fillStyle = bg
  ctx.fillRect(x, y, size, size)
  ctx.strokeStyle = color
  for (const inset of [2, 10]) {
    ctx.lineWidth = inset === 2 ? 4 : 1
    ctx.strokeRect(x + inset, y + inset, size - 2 * inset, size - 2 * inset)
  }
  ctx.fillStyle = color
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      if (qr.isDark(row, col)) {
        ctx.fillRect(x + offset + col * unit, y + offset + row * unit, unit, unit)
      }
    }
  }
}

export function codeImage(card) {
  const ctx = canvas(720, 720)
  drawCode(ctx, card, 0, 0, 720)
  return ctx.canvas.toDataURL('image/png')
}

function wrap(ctx, text, width) {
  let line = ''
  const rows = []
  for (const ch of Array.from(text.replace(/\s+/g, ' ').trim())) {
    if (
      line &&
      ctx.measureText(line + ch).width > width &&
      !/[，。！？、：；”）》]/.test(ch)
    ) {
      rows.push(line.trim())
      line = ''
    }
    line += ch
  }
  if (line) rows.push(line.trim())
  return rows
}

// 优先完整分句，避免第二行只剩一个字
function balanced(ctx, value, width) {
  const rows = wrap(ctx, value, width)
  if (rows.length !== 2) return rows
  const chars = Array.from(value)
  let best = rows
  let score = Infinity
  for (let i = 2; i < chars.length - 1; i++) {
    const left = chars.slice(0, i).join('').trim()
    const right = chars.slice(i).join('').trim()
    if (
      !right ||
      /^[，、。？！：；”）》]/.test(right) ||
      /[“（《]$/.test(left) ||
      (/[a-zA-Z0-9]$/.test(left) && /^[a-zA-Z0-9]/.test(right))
    ) {
      continue
    }
    const a = ctx.measureText(left).width
    const b = ctx.measureText(right).width
    if (Math.max(a, b) > width + 10) continue
    const cost =
      Math.abs(a - b) - (/[，；。、？！：”]$/.test(left) ? width * 0.6 : 0)
    if (cost < score) {
      best = [left, right]
      score = cost
    }
  }
  return best
}

async function loadImage(src) {
  if (!src) return null
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  try {
    await img.decode()
  } catch {
    return null
  }
  return img
}

// 把图片绘制进指定矩形；mode='cover'（铺满裁切）或 'contain'（完整不裁切），alignX/Y 控制裁切/居中位置
function paintImage(ctx, img, x, y, w, h, mode = 'cover', alignX = 0.5, alignY = 0.5) {
  if (!img) return false
  const iw = img.naturalWidth
  const ih = img.naturalHeight
  if (!iw || !ih) return false
  const scale = mode === 'cover' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih)
  const dw = iw * scale
  const dh = ih * scale
  const dx = x + (w - dw) * alignX
  const dy = y + (h - dh) * alignY
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.drawImage(img, dx, dy, dw, dh)
  ctx.restore()
  return true
}

// ---------- 品牌卡 · 温暖漫画版 ----------
async function posterCartoon(ctx, card) {
  const accent = '#b5442a'
  const dark = '#2a2520'
  const muted = '#7c7264'
  const slogan = card.slogan || ['读一点世界，', '玩一点创意，', '做一点改变。']

  // 温暖米白杂志封面背景（非仿古）
  ctx.fillStyle = '#faf4e8'
  ctx.fillRect(0, 0, 1080, 1440)

  // 顶部品牌标（左）+ 标签（右）
  ctx.fillStyle = accent
  ctx.fillRect(80, 82, 12, 52)
  ctx.fillStyle = dark
  ctx.font = 'bold 44px ' + kai
  ctx.fillText(BRAND.siteName, 110, 120)
  ctx.textAlign = 'right'
  ctx.fillStyle = muted
  ctx.font = '26px ' + kai
  ctx.fillText('分享我的主页', 1000, 114)
  ctx.textAlign = 'left'

  // 漫画原图：上图，完整不裁切不拉伸（contain 居中）
  const avatar = await loadImage(card.cover)
  if (avatar) paintImage(ctx, avatar, 320, 158, 440, 640, 'contain', 0.5, 0.5)

  // 头像下方小装饰点
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.arc(540, 836, 8, 0, Math.PI * 2)
  ctx.fill()

  // 主张三行（居中）
  ctx.textAlign = 'center'
  slogan.forEach((line, i) => {
    ctx.fillStyle = i === slogan.length - 1 ? accent : dark
    ctx.font = 'bold 76px ' + serif
    ctx.fillText(line, 540, 920 + i * 104)
  })
  ctx.textAlign = 'left'

  // 分隔线
  ctx.fillStyle = '#ddcfb6'
  ctx.fillRect(120, 1158, 840, 1.5)

  // 底部信息（左）+ 二维码（右）
  ctx.fillStyle = dark
  ctx.font = 'bold 44px ' + kai
  ctx.fillText(card.realName + ' · ' + card.nickname, 120, 1236)
  ctx.fillStyle = muted
  ctx.font = '30px ' + serif
  ctx.fillText(card.positioning, 120, 1296)
  ctx.fillText(card.region, 120, 1346)
  ctx.fillStyle = accent
  ctx.font = 'italic 28px Georgia'
  ctx.fillText(card.site || siteHost, 120, 1402)
  drawCode(ctx, card, 720, 1176, 240, accent, '#fff')
}

// ---------- 品牌卡 · 英伦商务版 ----------
async function posterBusiness(ctx, card) {
  const bg = '#eef2f5'
  const panel = '#fafbfc'
  const dark = '#14171b'
  const accent = '#2f6f8f'
  const muted = '#69747d'
  const slogan = card.slogan || ['读一点世界，', '玩一点创意，', '做一点改变。']

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1080, 1440)
  ctx.textBaseline = 'alphabetic'

  // 右侧图片区：480×700（贴近原图 3:4 比例，适中 cover 几乎不裁切），
  // 完整保留人物头/肩/腰与钟楼、街道环境，原图不重绘不拉伸
  const photo = await loadImage(card.businessPhoto || card.cover)
  if (photo) paintImage(ctx, photo, 560, 100, 480, 700, 'cover', 0.5, 0.5)

  const lx = 80
  const lw = 460

  // 左侧文字区（左文右图，层级清晰）
  ctx.fillStyle = accent
  ctx.font = '600 24px ' + sans
  ctx.fillText('心想世程 · PROFILE', lx, 160)

  ctx.fillStyle = dark
  ctx.font = 'bold 88px ' + sans
  ctx.fillText(card.realName, lx, 312)
  const nameW = ctx.measureText(card.realName).width
  ctx.fillStyle = muted
  ctx.font = '34px ' + sans
  ctx.fillText('· ' + card.nickname, lx + nameW + 22, 302)

  ctx.fillStyle = accent
  ctx.fillRect(lx, 360, 64, 5)

  // 定位（可折两行）
  ctx.fillStyle = dark
  ctx.font = '600 40px ' + sans
  const posLines = balanced(ctx, card.positioning, lw)
  posLines.forEach((line, i) => {
    ctx.fillText(line, lx, 444 + i * 56)
  })
  const regionY = 444 + posLines.length * 56 + 30

  // 地区
  ctx.fillStyle = muted
  ctx.font = '28px ' + sans
  ctx.fillText(card.region, lx, regionY)

  // 主张三行
  slogan.forEach((line, i) => {
    ctx.fillStyle = muted
    ctx.font = '28px ' + sans
    ctx.fillText(line, lx, regionY + 94 + i * 46)
  })

  // 底部信息带（独立排版，网址与二维码不重叠）
  ctx.fillStyle = panel
  ctx.fillRect(0, 1020, 1080, 420)
  ctx.strokeStyle = '#d7dde2'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(80, 1020)
  ctx.lineTo(1000, 1020)
  ctx.stroke()

  ctx.fillStyle = dark
  ctx.font = '600 32px ' + sans
  ctx.fillText(card.site || siteHost, 80, 1094)
  ctx.fillStyle = muted
  ctx.font = '24px ' + sans
  ctx.fillText('心想世程 · 分享我的主页', 80, 1136)

  // 二维码（右下，留白边与可扫尺寸）
  drawCode(ctx, card, 760, 1040, 220, dark, '#fff')
}

// ---------- 文章/创意/实践卡（保持现有排版） ----------
async function posterArticle(ctx, card) {
  const [mark, kind, action] = captions[card.type] || captions.article
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1080, 1440)
  // 可复现的纸张纹理：第二次导出不会改变画面
  let seed = 117
  const grain = () =>
    ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
  for (let i = 0; i < 64000; i++) {
    ctx.fillStyle = i % 2 ? '#95764412' : '#6b54340b'
    ctx.fillRect(grain() * 1080, grain() * 1440, 1.5, 1.5)
  }
  function text(value, x, y, font, color = ink, max = 920) {
    ctx.font = font
    ctx.fillStyle = color
    ctx.fillText(value, x, y, max)
  }
  function rule(y) {
    ctx.fillStyle = '#918871'
    ctx.fillRect(80, y, 920, 1.3)
  }
  ctx.save()
  ctx.translate(118, 102)
  ctx.rotate(-0.07)
  ctx.fillStyle = red
  ctx.fillRect(-36, -36, 72, 72)
  ctx.strokeStyle = paper
  ctx.lineWidth = 2
  ctx.strokeRect(-30, -30, 60, 60)
  ctx.textAlign = 'center'
  text(mark, 0, 17, 'bold 48px ' + kai, paper)
  ctx.restore()
  text(BRAND.siteName, 181, 119, 'bold 48px ' + kai)
  ctx.textAlign = 'right'
  text(card.category + '　·　' + kind, 1000, 113, '30px ' + kai, red, 540)
  ctx.textAlign = 'left'
  rule(157)

  const coverImg = await loadImage(card.cover)
  const covered =
    card.cover && (await paintImage(ctx, coverImg, 80, 190, 920, 365, 'cover', 0.5, 0.38))

  const top = covered ? 590 : 224
  let size = 88
  let titles = []
  let body = []
  for (; size >= 48; size -= 4) {
    ctx.font = 'bold ' + size + 'px ' + serif
    titles = balanced(ctx, card.title, 845)
    if (
      titles.length > 1 &&
      card.breakAfter &&
      card.title.includes(card.breakAfter)
    ) {
      const i = card.title.indexOf(card.breakAfter) + card.breakAfter.length
      const split = [card.title.slice(0, i), card.title.slice(i)]
      if (split.every(line => line && ctx.measureText(line).width <= 900)) {
        titles = split
      }
    }
    ctx.font = '42px ' + serif
    body = balanced(ctx, card.summary, 864)
    if (titles.length * size * 1.27 + body.length * 62 + 36 <= 1040 - top) break
  }
  size = Math.max(size, 48)
  const titleLimit = Math.max(1, Math.floor((1040 - top - 160) / (size * 1.27)))
  const shown = titles.slice(0, titleLimit)
  if (titles.length > shown.length) shown[shown.length - 1] += '…'
  const count = Math.max(
    1,
    Math.floor((1040 - top - shown.length * size * 1.27 - 36) / 62)
  )
  const lines = body.slice(0, count)
  if (body.length > count) lines[count - 1] += '…'
  let y =
    top +
    Math.max(
      0,
      (1040 - top - shown.length * size * 1.27 - lines.length * 62 - 36) / 2
    )
  shown.forEach((s, i) => {
    text(s, 82, y + size, 'bold ' + size + 'px ' + serif, i === 1 ? red : ink, 912)
    y += size * 1.27
  })
  y += 36
  lines.forEach(s => {
    text(s, 84, y + 42, '42px ' + serif, '#4f5146', 902)
    y += 62
  })

  rule(1060)
  text(BRAND.creatorNickname, 80, 1163, 'bold 46px ' + kai)
  if (card.date) text(card.date, 273, 1160, 'italic 28px Georgia', '#645d50')
  text(action, 80, 1266, '37px ' + kai, red)
  text(siteHost, 80, 1347, 'italic 33px Georgia', '#605b4d')
  drawCode(ctx, card, 700, 1096, 300, red, '#fff')
}

export async function posterImage(card, template = 'cartoon') {
  const ctx = canvas(1080, 1440)
  if (card.type === 'brand') {
    if (template === 'business') {
      await posterBusiness(ctx, card)
    } else {
      await posterCartoon(ctx, card)
    }
  } else {
    await posterArticle(ctx, card)
  }
  return ctx.canvas.toDataURL('image/png')
}
