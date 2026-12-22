import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '@fontsource-variable/inter'
import './styles.css'
import { App } from './App'

window.history.scrollRestoration = 'manual'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>
)

// Filters, dialog links and restored history entries can change the initial markup.
if (root.dataset.page === location.pathname && !location.search && !location.hash
  && !history.state?.usr && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  hydrateRoot(root, app)
} else {
  document.head.querySelectorAll('[data-seo]').forEach(node => node.remove())
  createRoot(root).render(app)
}
