// Gera as imagens de compartilhamento (1200x630) a partir da marca e das capturas reais.
// Sem texto em um idioma só: a mesma imagem serve às páginas em português e inglês.
// Uso: npm run og (precisa do Google Chrome instalado)
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const root = new URL('../v2/', import.meta.url)
const out = new URL('public/og/', root)
const data = async (file, type) => `data:${type};base64,${(await readFile(new URL(file, root))).toString('base64')}`
const image = (id) => data(`src/assets/${id}.webp`, 'image/webp')
const css = await readFile(new URL('src/styles/tokens.css', root), 'utf8')
const font = await data('src/assets/fonts/geist-latin-variable.woff2', 'font/woff2')
const logo = await readFile(new URL('brand/monogram-diagonal-dark.svg', root), 'utf8')
const logoLight = await readFile(new URL('brand/monogram-diagonal-light.svg', root), 'utf8')

/** Cores da superfície lidas dos tokens, para a imagem acompanhar o site. */
function surface(name) {
  const block = css.match(new RegExp(`\\[data-surface="${name}"\\]\\s*{([^}]*)}`))[1]
  const value = (token) => block.match(new RegExp(`--${token}:\\s*([^;]+);`))[1]
  return { background: value('background'), text: value('text-primary') }
}

const indigo = css.match(/--accent:\s*([^;]+);/)[1]

const window_ = (src, style) =>
  `<img src="${src}" style="position:absolute;border-radius:14px;box-shadow:0 30px 60px #0006;${style}">`
const phone = (src, style) =>
  `<div style="position:absolute;box-sizing:border-box;padding:7px;border-radius:32px;background:#050608;box-shadow:0 24px 50px #0008;overflow:hidden;${style}"><img src="${src}" style="display:block;width:100%;border-radius:25px"></div>`

const cards = {
  home: {
    name: 'Alefy Xavier',
    surface: 'dark',
    // O mesmo plano índigo do hero, cortado na inclinação 2:1 do monograma.
    art:
      `<div style="position:absolute;inset:0 0 0 850px;width:900px;background:${indigo};transform:skewX(-26.565deg)"></div>` +
      `<img src="${await image('hero/monogram')}" style="position:absolute;right:-10px;top:-10px;width:650px">`,
  },
  'cortes-studio': {
    name: 'Cortes Studio',
    surface: 'cortes',
    art:
      window_(await image('captures/cortes-review'), 'left:570px;top:110px;width:760px') +
      phone(await image('captures/cortes-short-1'), 'left:500px;top:235px;width:205px'),
  },
  keenly: {
    name: 'Keenly',
    surface: 'keenly',
    light: true,
    art:
      window_(await image('captures/keenly-overview'), 'left:470px;top:70px;width:760px') +
      window_(await image('captures/keenly-lead'), 'left:640px;top:330px;width:620px'),
  },
  seetable: {
    name: 'Seetable',
    surface: 'seetable',
    art:
      phone(await image('captures/seetable-oliva'), 'left:500px;top:150px;width:215px') +
      phone(await image('captures/seetable-reels'), 'left:730px;top:70px;width:215px') +
      phone(await image('captures/seetable-noir'), 'left:960px;top:150px;width:215px'),
  },
  kaazy: {
    name: 'Kaazy',
    surface: 'kaazy',
    art:
      window_(await image('captures/kaazy-discover'), 'left:450px;top:80px;width:800px') +
      phone(await image('captures/kaazy-mobile'), 'left:930px;top:200px;width:215px'),
  },
}

await mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  await Promise.all(
    Object.entries(cards).map(async ([id, card]) => {
      const { background, text } = surface(card.surface)
      const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
      const isHome = id === 'home'
      await page.setContent(`<!doctype html><style>
        @font-face{font-family:Geist;src:url(${font});font-weight:100 900}
        body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${background};color:${text};font-family:Geist}
        h1{position:absolute;left:64px;margin:0;font-weight:600;letter-spacing:-.045em;line-height:1;${isHome ? 'top:236px;font-size:104px;width:480px' : 'bottom:60px;font-size:76px;width:380px'}}
        .by{position:absolute;left:64px;top:60px;display:flex;gap:14px;align-items:center;font-size:28px;font-weight:600;letter-spacing:-.03em}
        .by svg{height:34px;width:auto}</style>
        ${card.art}<h1>${card.name}</h1>${isHome ? '' : `<div class="by">${card.light ? logoLight : logo}Alefy Xavier</div>`}`)
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all([...document.images].map((item) => item.decode()))
      })
      await sharp(await page.screenshot())
        .png({ palette: true, quality: 90, effort: 9 })
        .toFile(fileURLToPath(new URL(`${id}.png`, out)))
    }),
  )
  console.log(`${Object.keys(cards).length} imagens em v2/public/og`)
} finally {
  await browser.close()
}
