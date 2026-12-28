/**
 * Last build step: render the app to HTML and write it into dist/index.html together with
 * the stylesheet, so the first screen needs no further request and no JavaScript to show.
 * `main.tsx` then hydrates it.
 */
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { build } from 'vite'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const htmlPath = path.join(dist, 'index.html')
const outDir = path.join(root, 'node_modules/.tmp/prerender')

await build({
  root,
  logLevel: 'error',
  build: { ssr: 'src/prerender.tsx', outDir, emptyOutDir: true, copyPublicDir: false },
})
const { render } = (await import(path.join(outDir, 'prerender.js'))) as {
  render: () => Promise<string>
}
const page = await render()
rmSync(outDir, { recursive: true })

/** Replace exactly one match, or fail the build. */
const replaceOnce = (html: string, pattern: RegExp, replacer: (group: string) => string) => {
  const matches = html.match(new RegExp(pattern, 'g'))?.length ?? 0
  if (matches !== 1) throw new Error(`Pre-rendering: expected one ${pattern}, found ${matches}`)
  return html.replace(pattern, (_match, group: string) => replacer(group))
}

let html = readFileSync(htmlPath, 'utf-8')
html = replaceOnce(
  html,
  /<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/,
  (file) => `<style>${readFileSync(path.join(dist, file), 'utf-8')}</style>`
)
html = replaceOnce(html, /<div id="root">()<\/div>/, () => `<div id="root">${page}</div>`)
writeFileSync(htmlPath, html)
console.log(`✓ Pre-rendered dist/index.html (${Math.round(html.length / 1024)} kB)`)
