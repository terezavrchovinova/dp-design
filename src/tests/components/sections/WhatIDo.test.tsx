import { describe, expect, it } from 'vitest'
import { WhatIDo } from '@/components/sections/WhatIDo'
import { SERVICES } from '@/data/services'
import { getTextInAnyLanguage, render, screen } from '@/tests/utils'

describe('WhatIDo', () => {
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

  it('shows one lazily loaded, decorative icon per service', () => {
    const { container } = render(<WhatIDo />)
    const icons = container.querySelectorAll('img')

    expect(icons).toHaveLength(SERVICES.length)
    for (const icon of icons) {
      expect(icon).toHaveAttribute('loading', 'lazy')
      expect(icon).toHaveAttribute('alt', '')
    }
  })
})
