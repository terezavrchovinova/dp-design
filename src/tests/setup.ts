import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/preact'
import { afterEach, vi } from 'vitest'

// Cleanup after each test
afterEach(() => {
  cleanup()
})

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock IntersectionObserver
globalThis.IntersectionObserver = class IntersectionObserver {
  disconnect() {}
  observe() {}
  takeRecords() {
    return []
  }
  unobserve() {}
} as unknown as typeof IntersectionObserver

// Polyfill SVGPathElement.getTotalLength for jsdom (not fully implemented)
try {
  const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const pathProto = Object.getPrototypeOf(pathEl) as SVGPathElement
  if (pathProto && typeof pathProto.getTotalLength !== 'function') {
    pathProto.getTotalLength = () => 500
  }
} catch {
  // Ignore if SVG not available
}
