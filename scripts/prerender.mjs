import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { build } from 'vite'

await build({
  build: {
    ssr: 'src/prerender.tsx',
    outDir: '.prerender',
    copyPublicDir: false,
    rolldownOptions: { output: { entryFileNames: 'entry.mjs' } },
  },
})
const { canonicalPaths, paths, origin, renderPage } = await import('../.prerender/entry.mjs')
const template = await readFile('dist/index.html', 'utf8')

for (const path of paths) {
  // React 19 places metadata and resource hints ahead of the root element.
  const markup = renderPage(path)
  const split = markup.indexOf('<div id="root"')
  const html = template
    .replace('</head>', () => markup.slice(0, split) + '</head>')
    .replace('<div id="root"></div>', () => markup.slice(split))

  if (split < 0 || html.match(/<title\b/g)?.length !== 1 || html.match(/<h1\b/g)?.length !== 1
    || !html.includes('data-page="' + path + '"')
    || (canonicalPaths.includes(path) && !html.includes('rel="canonical" href="' + origin + path + '"'))) {
    throw new Error('검색용 HTML 생성 실패 ' + path)
  }
  const file = 'dist' + (path === '/' ? '/index' : path) + '.html'
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}

const urls = canonicalPaths.map(path => '  <url><loc>' + origin + path + '</loc></url>')
await writeFile('dist/sitemap.xml', [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls,
  '</urlset>',
  '',
].join('\n'))
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n')
console.log('검색용 HTML ' + paths.length + '개, 사이트맵 주소 ' + urls.length + '개 생성')
