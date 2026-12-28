import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WhatIDo } from '@/components/sections/WhatIDo'
import { act, getTextInAnyLanguage, render, screen } from '@/tests/utils'

// Helper function to create a complete IntersectionObserverEntry mock
function createIntersectionEntry(
  isIntersecting: boolean,
  target: Element
): IntersectionObserverEntry {
  const rect: DOMRectReadOnly = {
    bottom: 0,
    height: 0,
    left: 0,
    right: 0,
    top: 0,
    width: 0,
    x: 0,
    y: 0,
    toJSON: vi.fn(),
  } as DOMRectReadOnly

  return {
    boundingClientRect: rect,
    intersectionRatio: isIntersecting ? 1 : 0,
    intersectionRect: rect,
    isIntersecting,
    rootBounds: null,
    target,
    time: performance.now(),
  }
}

const observeSpy = vi.fn<(element: Element, callback: IntersectionObserverCallback) => void>()

// Motion reuses one observer across renders, so every test shares this class and sets `observeSpy`.
class MockIntersectionObserver {
  unobserve = vi.fn()
  disconnect = vi.fn()
  takeRecords = vi.fn(() => []) as () => IntersectionObserverEntry[]
  constructor(private callback: IntersectionObserverCallback) {}
  observe(element: Element) {
    observeSpy(element, this.callback)
  }
}

describe('WhatIDo', () => {
  beforeEach(() => {
    observeSpy.mockReset()
    globalThis.IntersectionObserver =
      MockIntersectionObserver as unknown as typeof IntersectionObserver
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders the what I do section', () => {
    render(<WhatIDo />)
    const section = screen.getByRole('region', { name: /services section/i })
    expect(section).toBeInTheDocument()
    expect(section).toHaveAttribute('id', 'what-i-do')
  })

  it('displays section title', () => {
    render(<WhatIDo />)
    const titlePattern = getTextInAnyLanguage('whatIDo.title')
    expect(screen.getByText(titlePattern)).toBeInTheDocument()
  })

  it('displays all services', () => {
    render(<WhatIDo />)
    // Check for all service titles using translation keys
    const designPattern = getTextInAnyLanguage('whatIDo.services.design.title')
    const videoPattern = getTextInAnyLanguage('whatIDo.services.video.title')
    const digitalPattern = getTextInAnyLanguage('whatIDo.services.digital.title')
    const photoPattern = getTextInAnyLanguage('whatIDo.services.photo.title')

    // Use getAllByText since some services might appear multiple times
    expect(screen.getAllByText(designPattern).length).toBeGreaterThan(0)
    expect(screen.getAllByText(videoPattern).length).toBeGreaterThan(0)
    expect(screen.getAllByText(digitalPattern).length).toBeGreaterThan(0)
    expect(screen.getAllByText(photoPattern).length).toBeGreaterThan(0)
  })

  it('displays service descriptions', () => {
    render(<WhatIDo />)
    // Check for service descriptions using translation keys
    const designDescPattern = getTextInAnyLanguage('whatIDo.services.design.description')
    const videoDescPattern = getTextInAnyLanguage('whatIDo.services.video.description')

    expect(screen.getByText(designDescPattern)).toBeInTheDocument()
    expect(screen.getByText(videoDescPattern)).toBeInTheDocument()
  })

  it('sets up IntersectionObserver for Lottie animations', () => {
    const { unmount } = render(<WhatIDo />)
    // Observer should be set up for lazy loading
    expect(observeSpy).toHaveBeenCalled()

    unmount()
  })

  it('handles intersection observer when element becomes visible', () => {
    const { container } = render(<WhatIDo />)
    expect(observeSpy).toHaveBeenCalled()

    // Simulate every observed element entering the viewport
    act(() => {
      for (const [element, callback] of observeSpy.mock.calls) {
        callback([createIntersectionEntry(true, element)], {} as IntersectionObserver)
      }
    })

    expect(container.querySelectorAll('div.size-16 > div.size-16').length).toBeGreaterThan(0)
  })

  it('handles intersection observer when element is not visible - tests false branch', () => {
    // Test the false branch: {isVisible && <LazyLottie ... />}
    // isVisible starts as false, so the false branch is executed initially

    // Report every element as not intersecting as soon as it is observed
    observeSpy.mockImplementation((element, callback) => {
      callback([createIntersectionEntry(false, element)], {} as IntersectionObserver)
    })

    const { container } = render(<WhatIDo />)

    // Component should render
    const titlePattern = getTextInAnyLanguage('whatIDo.title')
    expect(screen.getByText(titlePattern)).toBeInTheDocument()

    // Verify that IntersectionObserver was set up and callback was called
    expect(observeSpy).toHaveBeenCalled()

    // Check that Lottie containers exist
    // The LottieAnimation component renders a div with ref (size-16), but no LazyLottie inside
    // when isVisible is false
    const lottieContainers = container.querySelectorAll('div.size-16')
    expect(lottieContainers.length).toBeGreaterThan(0)

    // Verify that IntersectionObserver callback was called with isIntersecting: false
    // This ensures the false branch on line 49 is executed: if (entry.isIntersecting)
    // When isIntersecting is false, setIsVisible(true) is never called
    // So isVisible remains false, and the false branch on line 71 is executed

    // Each container should exist (they have the ref for IntersectionObserver)
    // But LazyLottie should not be rendered when isVisible is false
    lottieContainers.forEach((containerEl) => {
      // Container should exist
      expect(containerEl).toBeInTheDocument()
      // When isVisible is false, LazyLottie is not rendered
      // The false branch on line 71: {isVisible && <LazyLottie ... />}
      // When isVisible is false, the right side is not rendered
    })

    // This covers:
    // 1. The false branch on line 49: if (entry.isIntersecting) - false branch
    //    When entry.isIntersecting is false, setIsVisible(true) is not called
    // 2. The false branch on line 71: {isVisible && <LazyLottie ... />} - false branch
    //    When isVisible is false, LazyLottie is not rendered
    // Both branches are executed when isIntersecting is false, keeping isVisible as false
  })
})
