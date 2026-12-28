# Project conventions

A bilingual (cs/en) single-page portfolio. Preact (through the React API) + TypeScript + Vite + Tailwind v4, animated with Motion, copy served by a small custom i18n layer (`src/translations.ts`, not i18next). No backend — all content is static. Hosted on Vercel, deployed from `main`.

## Commands

Node version: `.nvmrc` (`engines` in `package.json` must match). Install with `npm ci`.

| Task | Command |
| --- | --- |
| Dev server (port 5173) | `npm run dev` |
| Production build (`tsc -b`, `vite build`, then pre-render) | `npm run build` |
| Lint + format check | `npm run lint` |
| Auto-fix lint + format | `npm run lint:fix` |
| Unit tests | `npm test` · watch: `npm run test:watch` · coverage: `npm run test:coverage` |
| E2E tests | `npm run test:e2e` (builds and serves the site itself on port 4173; CI runs `-- --project=chromium`) |
| Dead-code scan | `npm run deadcode` |

**Before considering work done:** `npm run lint`, `npm test`, `npm run build` and `npm run deadcode` must pass. Run `test:e2e` when touching `App.tsx`, `main.tsx`, navigation, language switching or section layout.

**Who enforces what:** CI (`.github/workflows/test.yml`) runs lint, `deadcode`, unit tests with coverage thresholds, chromium e2e and build. Vercel runs `npm run test:ci && npm run build` (`vercel.json`; keep `test:ci` defined). Plain `npm test` (and so Vercel's `test:ci`) does not check coverage thresholds; `npm run test:coverage` does. The Vercel project's Node version is set in its dashboard, not in the repo.

## Structure

```
src/
  components/
    layout/     Navbar, MobileMenu, Footer
    ui/         reusable pieces: Button, AnimatedHeading, LanguageSwitcher, ToolIcon, ExperienceTimeline
    sections/   page sections: Home, Projects, WhatIDo, About, Contact, ScrollAnimation
  constants/    static config: motion timings, navigation, i18n languages
  data/         content arrays: projects, services, tools
  utils/        pure, unit-tested helpers (scrollAnimationPath, scatter)
  locales/      en/ + cs/ translation.json
  translations.ts  `useTranslation()`, `getFixedT()`, language store
  tests/        Vitest tests (components/ mirrors src/components, utils/ mirrors src/utils); utils.tsx = test helpers
  prerender.tsx    build-time entry: renders the page to HTML
scripts/        prerender.ts, the last build step
e2e/            Playwright specs + utils/translations.ts
```

## Conventions

- **Imports:** use the `@/` alias (→ `src/`) for cross-directory imports, e.g. `@/constants/motion`, `@/components/ui/Button`. Relative imports are fine only for same-directory or adjacent files (e.g. `data/` → `../assets/`).
- **Preact:** `react` and `react-dom` in `package.json` are npm aliases for `@preact/compat`, so code, types and libraries keep importing from `react`. Import from `react`, not `preact`. Newer React-only APIs may be missing; check `preact/compat` first. Effect cleanups run after paint, so tests await them with `waitFor`.
- **Styling:** Tailwind utilities + CSS variables (defined in `src/index.css`). No static inline `style={{}}` (only genuinely dynamic values, e.g. a computed color). **No `!important`** — base element styles live in `@layer base` and shared classes in `@layer components` so utilities win naturally.
- **Colors:** never hardcode a hex/`rgba()` outside `src/index.css`. Colors are single-sourced as theme tokens; the brand accent and base dark are defined as RGB **channels** (`--accent-rgb`, `--dark-rgb`) so every variant derives from one place — e.g. `rgb(var(--accent-rgb) / 0.3)`, the Tailwind opacity modifier `border-accent/30`, or `fill-accent`. Motion animates to whole-value vars (`var(--btn-glow-primary)`), since it can't resolve a var nested inside a larger string.
- **Animation:** all timing/easing comes from `src/constants/motion.ts` (`TRANSITIONS`, `STAGGER`) for JS, and `--duration-*` tokens in `src/index.css` for CSS. Don't hardcode durations or cubic-bezier arrays in components. First-screen entrances (navbar, hero) use the CSS classes `animate-enter` / `animate-enter-fade`, not Motion: Motion's `initial` opacity would hide the pre-rendered text until JavaScript loads.
- **Content & copy:** never hardcode user-facing strings — add them to `locales/{en,cs}/translation.json` (identical key trees) and read via `const { t } = useTranslation()` from `@/translations`. Lookup order: active language → `en` → the default-string argument → the key itself, so a missing key renders as the raw key. There is no interpolation or pluralization. Structured content lives in `data/` (keys and assets only, no text): project `key` → `projects.items.<key>`, service `key` → `whatIDo.services.<key>`.
- **Complex logic:** keep it pure and in `utils/` with unit tests (see `scrollAnimationPath.ts` / `computeScrollPhase`). Components should mostly wire data to markup.
- **Types:** no `any`/`unknown` in component or data code — prefer real types. Strict TS is on, including `noUnusedLocals`/`noUnusedParameters`.
- **Tests:** under `src/tests/` mirroring the source tree; import `render` and `getTextInAnyLanguage` from `@/tests/utils` (the helper matches the cs or en text for a key), never `render` from `@testing-library/preact` directly. Coverage thresholds: 95% lines/statements, 85% functions/branches (`vitest.config.ts`); `main.tsx`, `App.tsx` and `prerender.tsx` are excluded and covered only by e2e.
- **Dead code:** `npm run deadcode` (knip) must stay clean. Don't add unused exports — keep helpers internal unless something imports them.
- **Formatting:** Biome owns formatting for `.ts/.tsx/.js/.jsx` only — never hand-format; run `npm run lint:fix`. It does not check JSON, CSS or Markdown.
- **Accessibility:** semantic elements + ARIA are expected. The one intentional a11y exception is scoped in `biome.json` overrides.
- **Pre-rendering:** `scripts/prerender.ts` puts the Czech page and the whole stylesheet into `dist/index.html`; `main.tsx` hydrates it. Nothing may read `window` or `document` while rendering (effects are fine), and the first render must match the pre-rendered HTML.
- **Icons:** the service icons are self-animating SVGs (SMIL) shown with `<img>`. There is no Lottie player; convert new Lottie files to animated SVG.
- **Build:** `vite.config.ts` stays on Vite's defaults (minifier, chunking, CSS), except that images are never inlined. Measure first load before and after adding a build option or an HTML-rewriting plugin.
- **Git:** Conventional Commits (`type(scope): lower-case subject`, e.g. `fix(navbar): …`, `chore(deps): …`); branches are `type/short-slug` (`chore/`, `refactor/`, `design/`, `seo/`).

## Agents (`.claude/agents/`)

- `content-publisher` — add/edit/remove a project, service or tool (data + assets + both locales).
- `i18n-guardian` — audit or fix cs/en key parity, missing or orphaned keys.
- `test-author` — write Vitest/Playwright tests after changing components.
- `perf-guardian` — review bundle, lazy loading and LCP when adding a section or dependency.
- `dependency-upgrader` — bump npm packages, Node, or GitHub Actions versions.

All of them follow the conventions above. There is no `AGENTS.md` or Cursor rules file: `CLAUDE.md` is the single source, and `.cursor/` only holds a plugin toggle.
