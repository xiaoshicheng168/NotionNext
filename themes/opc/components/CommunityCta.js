import { useState } from 'react'

const CATEGORY_ALIASES = {
  出海样本: '商业与经营',
  商业: '商业与经营',
  医药: '医药与健康',
  健康: '医药与健康',
  AI: 'AI 与技术',
  人工智能: 'AI 与技术',
  成长: '认知与成长',
  生活: '生活与人文',
  人文: '生活与人文'
}

const COPY_BY_CATEGORY = {
  'AI 与技术': {
    question: 'AI 接进真实工作流后，哪些工具、流程和坑值得复盘？',
    body: '如果你也在把 AI 用于具体业务，欢迎把实践细节带到群里，一起看哪些能真正提效，哪些只是看起来热闹。'
  },
  '商业与经营': {
    question: '渠道、库存、回款、售后和本地化，一线正在发生什么？',
    body: '如果你有一线观察，欢迎来群里补充和纠正。这些真实细节，往往比抽象数字更接近生意本身。'
  },
  '医药与健康': {
    question: '行业渠道、健康习惯和科普方法，怎样讨论更有边界？',
    body: '这里适合交流行业观察、健康传播和日常习惯；不替代医生面诊，也不在群里做个体化诊疗或用药建议。'
  },
  '认知与成长': {
    question: '表达、复盘、阅读和个人内容，怎样从练习变成作品？',
    body: '如果你也在持续练习，欢迎把自己的尝试、问题和修改过程带到群里，一起打磨。'
  },
  '生活与人文': {
    question: '一条街、一份早餐、一次散步，怎样被记录成观察？',
    body: '如果你也会为具体的生活细节停留，欢迎把你的观察和故事带到群里，交换不同城市与日常的样本。'
  }
}

const DEFAULT_COPY = {
  question: '关于这篇文章，你有哪些一线观察或不同看法？',
  body: '欢迎把补充、纠正和继续追问带到「心想世程-OPC观察群」，让文章之外的经验也能流动起来。'
}

const CommunityCta = ({ category, qrSrc = '/images/opc-community-qr.png' }) => {
  const [showQr, setShowQr] = useState(false)
  const normalizedCategory = CATEGORY_ALIASES[category] || category
  const copy = COPY_BY_CATEGORY[normalizedCategory] || DEFAULT_COPY

  return (
    <section className='opc-community-cta' aria-label='加入 OPC 观察群'>
      <div className='opc-community-copy'>
        <span className='opc-community-eyebrow'>OPC 观察群 · 继续聊</span>
        <h2>{copy.question}</h2>
        <p>{copy.body}</p>
      </div>

      <div className='opc-community-action'>
        <button
          type='button'
          className='opc-action opc-community-button'
          aria-expanded={showQr}
          aria-controls='opc-community-qr'
          onClick={() => setShowQr(value => !value)}
        >
          {showQr ? '收起二维码' : '查看群二维码'}
        </button>

        {showQr && (
          <div id='opc-community-qr' className='opc-community-qr-panel'>
            {/* 二维码在展开后立即加载，避免懒加载占位图不触发可见性观察 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrSrc}
              alt='心想世程-OPC观察群二维码'
              className='opc-community-qr-image'
            />
            <span>飞书扫码加入 · 有效期至 2028-01-01</span>
          </div>
        )}
      </div>
    </section>
  )
}

export default CommunityCta
