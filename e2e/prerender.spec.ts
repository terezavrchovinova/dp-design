import { expect, test } from '@playwright/test'
import { getTranslation } from './utils/translations'

test.describe('Pre-rendered page', () => {
  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })

    test('shows the hero and contains every section in Czech', async ({ page }) => {
      await page.goto('/')

      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByText(getTranslation('home.subtitle', 'cs'))).toBeVisible()
      for (const id of ['projects', 'what-i-do', 'about', 'contact']) {
        await expect(page.locator(`#${id}`)).toBeAttached()
      }
    })
  })

  test('hydrates without errors or duplicated sections', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto('/')
    await page.waitForLoadState('networkidle')

    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    for (const id of ['projects', 'what-i-do', 'about', 'contact']) {
      await expect(page.locator(`#${id}`)).toHaveCount(1)
    }
    expect(errors).toEqual([])
  })

  test('keeps the scroll position when JavaScript arrives late', async ({ page }) => {
    let release = () => {}
    const held = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route('**/*.js', async (route) => {
      await held
      await route.continue()
    })

    await page.goto('/', { waitUntil: 'commit' })
    await expect(page.locator('#contact')).toBeAttached()
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }))
    release()
    await page.waitForLoadState('networkidle')

    expect(await page.evaluate(() => window.scrollY)).toBe(600)
  })
})
