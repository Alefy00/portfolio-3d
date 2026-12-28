// Build isolado da V2. A V1 continua em vite.config.js e em /src.
import { access, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

/**
 * O preview responde como a hospedagem: mesmos cabeçalhos, redirecionamentos,
 * endereços sem .html e página 404 com status 404. Fonte: v2/hosting/vercel.json.
 */
const hosting = {
  name: 'v2-hosting',
  async configurePreviewServer(server) {
    const config = JSON.parse(await readFile(new URL('v2/hosting/vercel.json', import.meta.url), 'utf8'))
    const rules = config.headers.map(({ source, headers }) => ({ match: new RegExp(`^${source}$`), headers }))

    server.middlewares.use((request, response, next) => {
      const { pathname, search } = new URL(request.url, 'http://localhost')
      const redirect = (status, location) => response.writeHead(status, { Location: location }).end()

      const rule = config.redirects.find(({ source }) => source === pathname)
      if (rule) return redirect(rule.permanent ? 308 : 307, rule.destination)
      const clean = pathname.replace(/(\/index)?\.html$/, '').replace(/(.)\/+$/, '$1') || '/'
      if (clean !== pathname) return redirect(308, clean + search)

      for (const { match, headers } of rules)
        if (match.test(pathname)) for (const { key, value } of headers) response.setHeader(key, value)
      next()
    })

    return () =>
      server.middlewares.use(async (request, response, next) => {
        const { pathname } = new URL(request.url, 'http://localhost')
        // O Vite já trocou /projetos/x por /projetos/x.html quando o arquivo existe.
        const exists = await access(new URL(`dist-v2${pathname}`, import.meta.url)).then(
          () => true,
          () => false,
        )
        if (exists) return next()
        response.statusCode = 404
        response.setHeader('Content-Type', 'text/html; charset=utf-8')
        response.end(await readFile(new URL('dist-v2/404.html', import.meta.url)))
      })
  },
}

export default defineConfig(({ isPreview }) => ({
  root: fileURLToPath(new URL('./v2', import.meta.url)),
  // O .env fica na raiz do repositório e é compartilhado com a V1.
  envDir: fileURLToPath(new URL('.', import.meta.url)),
  // No build cada rota é um arquivo, sem página única que responda por todos os endereços.
  appType: isPreview ? 'mpa' : 'spa',
  define: { __BUILD_YEAR__: new Date().getFullYear() },
  plugins: [react(), tailwindcss(), hosting],
  server: { port: 5174 },
  preview: { port: 4174 },
  build: {
    target: 'es2022',
    outDir: '../dist-v2',
    emptyOutDir: true,
    // Lido por scripts/prerender-v2.mjs para antecipar o código de cada página.
    manifest: true,
    // Só index.html entra no build: showcase.html existe apenas no servidor de dev.
    // O Three.js sai em um chunk próprio por causa do import() em HeroVisual.
    // Ele passa de 500 kB sem gzip e nunca participa do carregamento inicial.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Usados pela página e pela cena 3D. Sem isto o Rollup os funde na página inicial.
        manualChunks: (id) => (/[\\/]src[\\/]motion[\\/]/.test(id) ? 'motion' : undefined),
      },
    },
  },
}))
