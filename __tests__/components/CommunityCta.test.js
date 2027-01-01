import { fireEvent, render, screen } from '@testing-library/react'
import CommunityCta from '@/themes/opc/components/CommunityCta'

jest.mock('@/components/LazyImage', () => {
  const MockLazyImage = ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  )
  MockLazyImage.displayName = 'MockLazyImage'
  return MockLazyImage
})

describe('OPC CommunityCta', () => {
  it('switches copy by article category and reveals the QR code', () => {
    render(<CommunityCta category='医药与健康' />)

    expect(
      screen.getByRole('heading', {
        name: /行业渠道、健康习惯和科普方法/
      })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/不替代医生面诊，也不在群里做个体化诊疗/)
    ).toBeInTheDocument()
    expect(
      screen.queryByAltText('心想世程-OPC观察群二维码')
    ).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '查看群二维码' }))

    expect(
      screen.getByAltText('心想世程-OPC观察群二维码')
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '收起二维码' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
  })

  it('uses business copy for the export-series alias', () => {
    render(<CommunityCta category='出海样本' />)

    expect(
      screen.getByRole('heading', {
        name: /渠道、库存、回款、售后和本地化/
      })
    ).toBeInTheDocument()
  })
})
