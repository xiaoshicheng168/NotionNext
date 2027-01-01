import { act, render, screen } from '@testing-library/react'
import Comment from '@/components/Comment'
import { siteConfig } from '@/lib/config'

jest.mock('@/lib/config', () => ({ siteConfig: jest.fn() }))
jest.mock('@/lib/utils', () => ({ isBrowser: true, isSearchEngineBot: false }))
jest.mock('@/components/Artalk', () => () => null)
jest.mock('@/components/Tabs', () =>
  function TabsMock({ hideSingleTab, children }) {
    return (
      <div
        data-testid='comment-tabs'
        data-hide-single-tab={String(!!hideSingleTab)}
      >
        {children.filter(Boolean).map(child => (
          <span key={child.key}>{child.key}</span>
        ))}
      </div>
    )
  }
)

it('does not render string-false providers alongside an enabled service', () => {
  let onIntersection
  const Observer = global.IntersectionObserver
  global.IntersectionObserver = class {
    constructor(callback) {
      onIntersection = callback
    }
    observe() {}
    unobserve() {}
  }
  try {
    siteConfig.mockImplementation(key =>
      key === 'COMMENT_NOTION_ENABLE' ? true : 'false'
    )
    const { rerender, unmount } = render(
      <Comment frontMatter={{ id: 'post' }} />
    )
    act(() =>
      onIntersection([
        { isIntersecting: true, target: document.getElementById('comment') }
      ])
    )
    expect(screen.getByText('Notion')).toBeInTheDocument()
    expect(screen.getByTestId('comment-tabs')).toHaveAttribute(
      'data-hide-single-tab',
      'false'
    )

    rerender(<Comment frontMatter={{ id: 'post' }} hideSingleTab />)
    expect(screen.getByTestId('comment-tabs')).toHaveAttribute(
      'data-hide-single-tab',
      'true'
    )
    expect(screen.queryByText('WebMention')).not.toBeInTheDocument()
    expect(screen.queryByText('Artalk')).not.toBeInTheDocument()
    unmount()
  } finally {
    global.IntersectionObserver = Observer
  }
})
