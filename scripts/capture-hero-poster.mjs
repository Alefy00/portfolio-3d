// Renderiza a cena 3D em repouso e salva a imagem estática do hero.
// Rodar sempre que v2/src/three/sculpture.ts ou a geometria mudarem.
// Uso: npm run poster (precisa do Google Chrome instalado e de GPU)
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { createServer } from 'vite'

const assets = new URL('../v2/src/assets/hero/', import.meta.url)
const configFile = fileURLToPath(new URL('../vite.v2.config.js', import.meta.url))
const server = await createServer({ configFile, server: { port: 5199 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage()
  await page.route('**/poster-blank', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>poster</title>' }),
  )
  await page.goto('http://localhost:5199/poster-blank')
  const dataUrl = await page.evaluate(async () => {
    const { createSculpture } = await import('/src/three/sculpture.ts')
    const { full } = await import('/src/three/capability.ts')
    const canvas = document.createElement('canvas')
    // Sobre fundo transparente o vidro não teria o que refratar: aqui o braço é esmaltado.
    const scene = await createSculpture(canvas, { ...full, glass: false }, { backdrop: false })
    scene.resize(1280, 1280, 1)
    scene.render(
      { time: 0, built: 1, open: 0, travel: 0, tiltX: 0, tiltY: 0, lightX: 0, lightY: 0, cut: 0 },
      { x: 0, y: 0, size: 1280 },
    )
    return canvas.toDataURL('image/png')
  })
  const png = Buffer.from(dataUrl.split(',')[1], 'base64')
  await sharp(png).webp({ quality: 86, alphaQuality: 95 }).toFile(fileURLToPath(new URL('monogram.webp', assets)))
  await sharp(png).resize(640).webp({ quality: 84, alphaQuality: 95 }).toFile(fileURLToPath(new URL('monogram-640.webp', assets)))
  console.log('Imagem do hero atualizada em v2/src/assets/hero')
} finally {
  await browser.close()
  await server.close()
}
