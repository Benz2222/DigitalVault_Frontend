import { render } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useScrollReveal } from './useScrollReveal'

function Demo() {
  const ref = useRef(null)
  useScrollReveal(ref, 'ready')
  return (
    <div ref={ref}>
      <div className="av-reveal" data-testid="a" />
      <div className="av-reveal" data-testid="b" />
    </div>
  )
}

describe('useScrollReveal', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('useScrollReveal_NoIntersectionObserver_ShowsAllImmediately', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const { getByTestId } = render(<Demo />)
    expect(getByTestId('a')).toHaveClass('is-visible')
    expect(getByTestId('b')).toHaveClass('is-visible')
  })

  it('useScrollReveal_ElementEntersViewport_GetsVisibleOnceAndUnobserved', () => {
    let callback
    const observe = vi.fn()
    const unobserve = vi.fn()
    vi.stubGlobal('IntersectionObserver', vi.fn(function FakeObserver(cb) {
      callback = cb
      this.observe = observe
      this.unobserve = unobserve
      this.disconnect = vi.fn()
    }))
    const { getByTestId } = render(<Demo />)
    expect(observe).toHaveBeenCalledTimes(2)
    expect(getByTestId('a')).not.toHaveClass('is-visible')

    callback([{ isIntersecting: true, target: getByTestId('a') }, { isIntersecting: false, target: getByTestId('b') }])
    expect(getByTestId('a')).toHaveClass('is-visible')
    expect(getByTestId('b')).not.toHaveClass('is-visible')
    expect(unobserve).toHaveBeenCalledWith(getByTestId('a'))
  })
})
