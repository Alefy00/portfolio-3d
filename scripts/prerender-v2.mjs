// Gera o HTML estático de cada rota da V2, a página 404, o sitemap e o robots.txt.
// Roda depois do build do cliente: npm run build:v2
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = new URL('../', import.meta.url)
const path = (relative) => fileURLToPath(new URL(relative, root))
const serverDir = path('node_modules/.cache/v2-server/')

await build({
  configFile: path('vite.v2.config.js'),
  logLevel: 'warn',
  build: {
    ssr: path('v2/src/entry-server.tsx'),
    outDir: serverDir,
    manifest: false,
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: 'entry-server.mjs' } },
  },
})
const { render, allRoutes, pathFor, siteUrl } = await import(pathToFileURL(`${serverDir}entry-server.mjs`))

const template = await readFile(path('dist-v2/index.html'), 'utf8')
const manifest = JSON.parse(await readFile(path('dist-v2/.vite/manifest.json'), 'utf8'))
for (const mark of ['<!--head-->', '<!--/head-->', '<!--app-->'])
  if (!template.includes(mark)) throw new Error(`Marca ausente em index.html: ${mark}`)

/** Arquivos que a página importa logo ao abrir, para baixar em paralelo com a entrada. */
function preloads(route) {
  const keys =
    route.page === 'project'
      ? ['src/pages/ProjectPage.tsx', `src/content/${route.id}.ts`]
      : [route.page === 'home' ? 'src/pages/HomePage.tsx' : 'src/pages/NotFoundPage.tsx']
  const files = new Set()
  const visit = (key) => {
    const chunk = manifest[key]
    if (!chunk || chunk.isEntry || files.has(chunk.file)) return
    files.add(chunk.file)
    chunk.imports?.forEach(visit)
  }
  for (const key of keys) {
    if (!manifest[key]) throw new Error(`Arquivo ausente no manifesto: ${key}`)
    visit(key)
  }
  return [...files].map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`).join('\n    ')
}

async function write(file, language, route) {
  const page = await render(language, route)
  const html = template
    .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => page.head)
    .replace('<html lang="pt-BR">', `<html lang="${page.lang}">`)
    .replace('</head>', () => `  ${preloads(route)}\n  </head>`)
    .replace('<div id="root"><!--app--></div>', () => `<div id="root" data-page="${page.key}">${page.html}</div>`)
  await mkdir(dirname(path(`dist-v2/${file}`)), { recursive: true })
  await writeFile(path(`dist-v2/${file}`), html)
}

const fileFor = (address) => (address === '/' ? 'index.html' : `${address.slice(1)}.html`)
await Promise.all([
  ...allRoutes.map(({ language, route }) => write(fileFor(pathFor(language, route)), language, route)),
  write('404.html', 'pt', { page: 'not-found' }),
])

const url = (language, route) => siteUrl + pathFor(language, route)
const entries = allRoutes.map(
  ({ language, route }) => `  <url>
    <loc>${url(language, route)}</loc>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="${url('pt', route)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${url('en', route)}" />
  </url>`,
)
await writeFile(
  path('dist-v2/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`,
)
await writeFile(path('dist-v2/robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
await Promise.all([
  rm(serverDir, { recursive: true, force: true }),
  rm(path('dist-v2/.vite'), { recursive: true, force: true }),
])
console.log(`${allRoutes.length} páginas, 404, sitemap e robots gerados em dist-v2`)
