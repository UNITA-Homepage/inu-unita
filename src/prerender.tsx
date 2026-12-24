import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { App } from './App'
import { origin, pages, sectionPaths } from './Seo'

export { origin }
export const canonicalPaths = [...pages.keys()].filter(path => !pages.get(path)?.noindex)
export const paths = [...pages.keys(), ...sectionPaths.filter(path => path !== '/home'), '/404']

export function renderPage(path: string) {
  return renderToString(
    <div id="root" data-page={path}>
      <StaticRouter location={path}>
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </StaticRouter>
    </div>,
  )
}
