import { renderToStringAsync } from 'preact-render-to-string'
import App from './App.tsx'

/** Render the whole page, lazy sections included, in the default language. */
export const render = () => renderToStringAsync(<App />)
