// Valida o build da V2 no navegador: todas as rotas, larguras e idiomas.
// Uso: npm run build:v2 && npm run check:v2 [-- --shots] [-- --browser=firefox|webkit]
// Firefox e WebKit: npx playwright-core install firefox webkit
// --shots grava capturas em docs/reports/assets/etapa-03
// Nenhuma mensagem real é enviada: toda chamada ao EmailJS é interceptada.
import { access, mkdir, readdir, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { inflateSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import playwright from 'playwright-core'
import sharp from 'sharp'
import { preview } from 'vite'

const root = new URL('../', import.meta.url)
const shots = process.argv.includes('--shots')
const engineName = process.argv.find((a) => a.startsWith('--browser='))?.split('=')[1] ?? 'chrome'
const isChrome = engineName === 'chrome'
const shotDir = fileURLToPath(new URL('docs/reports/assets/etapa-03/', root))
// Avaliado direto na página: a política de segurança do site bloqueia scripts injetados.
const axeSource = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
if (shots) await mkdir(shotDir, { recursive: true })

const viewports = [
  // Zoom de 400% em uma tela de 1280 px: o navegador entrega 320 px para a página.
  [320, 640],
  [375, 812],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
]
const ids = ['cortes-studio', 'keenly', 'seetable', 'kaazy']
const routes = [
  { path: '/', lang: 'pt-BR', name: 'inicio' },
  ...ids.map((id) => ({ path: `/projetos/${id}`, lang: 'pt-BR', name: id })),
  { path: '/en', lang: 'en-US', name: 'inicio-en' },
  ...ids.map((id) => ({ path: `/en/projects/${id}`, lang: 'en-US', name: `${id}-en` })),
]
const siteUrl = 'https://www.alefyxavier.com.br'

const port = { chrome: 4191, firefox: 4192, webkit: 4193 }[engineName]
const server = await preview({
  configFile: fileURLToPath(new URL('vite.v2.config.js', root)),
  preview: { port, strictPort: true },
  logLevel: 'error',
})
const origin = `http://localhost:${port}`

const GPU = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']
const executablePath = process.env.V2_BROWSER_PATH
const [browser, noGpu] = await Promise.all(
  isChrome
    ? [
        playwright.chromium.launch({ channel: 'chrome', args: GPU }),
        playwright.chromium.launch({ channel: 'chrome', args: ['--disable-gpu', '--disable-3d-apis'] }),
      ]
    : [playwright[engineName].launch({ executablePath })],
)

const results = []
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail })

/** Avisos do próprio navegador de teste, sem efeito para quem visita. */
const harmless = {
  webkit: /preloaded using link preload/,
  firefox:
    /KHR_parallel_shader_compile|generateMipmap: Tex image .* lazy initialization|Skipped ViewTransition due to document being hidden/,
}

async function open(path = '/', options = {}, engine = browser, prepare) {
  if (engineName === 'firefox') delete options.isMobile
  const context = await engine.newContext(options)
  await context.route('https://api.emailjs.com/**', (route) => route.abort())
  await prepare?.(context)
  context.setDefaultTimeout(10000)
  const page = await context.newPage()
  const errors = []
  const requests = []
  page.on(
    'console',
    (m) => ['error', 'warning'].includes(m.type()) && !harmless[engineName]?.test(m.text()) && errors.push(m.text()),
  )
  page.on('pageerror', (e) => errors.push(`${new URL(page.url()).pathname}: ${e.message}`))
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`))
  page.on('request', (r) => requests.push(r.url()))
  await page.goto(origin + path, { waitUntil: 'load' })
  if (options.javaScriptEnabled !== false) await ready(page)
  return { page, context, errors, requests }
}
/** Espera as fontes e o React assumir o HTML que veio pronto. */
async function ready(page) {
  // Consulta por tempo, e não por quadro: com a máquina cheia, o WebKit pode reiniciar o
  // processo gráfico e parar de desenhar por alguns segundos com a página já ativa.
  await page.waitForFunction(
    () => {
      const item = document.querySelector('header button')
      return item && Object.keys(item).some((key) => key.startsWith('__reactProps'))
    },
    null,
    { polling: 50 },
  )
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((done) => setTimeout(done, 50))))
}
const waitScene = (page) =>
  page.waitForSelector('[data-hero-visual="scene"]', { timeout: 15000 }).then(
    () => true,
    () => false,
  )

/** Partes opacas da imagem do monograma, em uma malha de 48 x 48. A sombra não conta. */
const art = await (async () => {
  const size = 48
  const file = sharp(fileURLToPath(new URL('v2/src/assets/hero/monogram.webp', root)))
  const alpha = await file.extractChannel('alpha').resize(size, size).raw().toBuffer()
  return [...alpha].flatMap((value, i) =>
    value > 230 ? [[(i % size) / size, Math.floor(i / size) / size, 1 / size]] : [],
  )
})()

function measure(art) {
  const box = (el) => el.getBoundingClientRect()
  const visible = (el) => el.checkVisibility() && box(el).width > 1
  const name = (el) => (el.getAttribute('aria-label') ?? el.textContent).trim().slice(0, 40)
  // Mede as linhas de texto, e não a caixa. Desconta a folga vertical da fonte
  // e ignora o texto que só existe para leitores de tela.
  const lines = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const rects = []
    while (walker.nextNode()) {
      if (walker.currentNode.parentElement.closest('.sr-only')) continue
      const range = document.createRange()
      range.selectNodeContents(walker.currentNode)
      for (const { left, right, top, bottom } of range.getClientRects()) {
        const slack = (bottom - top) * 0.2
        rects.push({ left, right, top: top + slack, bottom: bottom - slack })
      }
    }
    return rects
  }
  // Parte da imagem que aparece, depois dos recortes de quem a contém.
  const shown = (el) => {
    let { left, right, top, bottom } = box(el)
    for (let p = el.parentElement; p; p = p.parentElement) {
      const { overflowX, overflowY } = getComputedStyle(p)
      const b = box(p)
      if (overflowX !== 'visible') [left, right] = [Math.max(left, b.left), Math.min(right, b.right)]
      if (overflowY !== 'visible') [top, bottom] = [Math.max(top, b.top), Math.min(bottom, b.bottom)]
    }
    return { left, right, top, bottom }
  }
  const hit = (a, b) => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2
  const texts = [...document.querySelectorAll('main :is(h1,h2,h3,p,li,dt,dd,label,button,a), footer :is(p,a)')].filter(
    (el) =>
      visible(el) &&
      el.textContent.trim() &&
      !el.closest('.sr-only') &&
      !el.querySelector('h1,h2,h3,p,li,dt,dd,label,button,a'),
  )
  const boxes = texts.map((el) => ({ el, rects: lines(el) }))
  const pictures = [...document.querySelectorAll('[data-hero-art], main :not([data-hero-art], .lens-blade) > img')]
    .filter((el) => visible(el) && !el.closest('.room, [data-closing-art]'))
    .flatMap((el) => {
      if (!el.matches('[data-hero-art]')) return [shown(el)]
      const b = box(el)
      return art.map(([x, y, size]) => ({
        left: b.left + x * b.width - 2,
        right: b.left + (x + size) * b.width + 2,
        top: b.top + y * b.height - 2,
        bottom: b.top + (y + size) * b.height + 2,
      }))
    })
  // Plano índigo do hero: a borda desce na inclinação 2:1. Nenhum texto claro pode cruzá-la.
  const plane = [...document.querySelectorAll('[data-plane]')].filter(visible).map(box)[0]
  const crossing = boxes.filter(
    ({ el, rects }) =>
      plane &&
      el.closest('section')?.dataset.nav === 'home' &&
      rects.some((x) => x.top < plane.bottom && x.right > plane.left + (plane.bottom - x.bottom) / 2 - 4),
  )
  const overlaps = []
  boxes.forEach((a, i) => {
    for (const b of boxes.slice(i + 1))
      if (a.rects.some((x) => b.rects.some((y) => hit(x, y)))) overlaps.push(`${name(a.el)} | ${name(b.el)}`)
  })
  const h1 = document.querySelector('h1')
  return {
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    clipped: boxes
      .filter(({ rects }) => rects.some((x) => x.left < 0 || x.right > innerWidth + 0.5))
      // As linhas da abertura chegam de fora da janela. A posição final é conferida em gallery().
      .filter(({ el }) => !el.querySelector('.slide'))
      .map(({ el }) => name(el)),
    covered: boxes.filter(({ rects }) => rects.some((x) => pictures.some((p) => hit(x, p)))).map(({ el }) => name(el)),
    crossing: crossing.map(({ el }) => name(el)),
    overlaps,
    h1: document.querySelectorAll('h1').length,
    h1Bottom: box(h1).bottom,
    // Dentro de um parágrafo vale a exceção da WCAG para links no texto.
    small: [...document.querySelectorAll('a,button,input:not([name="website"]),textarea')]
      .filter((el) => visible(el) && !(el.closest('p') && el.closest('p').textContent.trim() !== el.textContent.trim()))
      // Link cuja área de clique cobre o bloco inteiro.
      .filter((el) => getComputedStyle(el, '::after').position !== 'absolute')
      .filter((el) => Math.round(box(el).height) < 44 || Math.round(box(el).width) < 44)
      .map((el) => `${name(el)} ${Math.round(box(el).width)}x${Math.round(box(el).height)}`),
    dead: [...document.querySelectorAll('a')]
      .filter((a) => {
        const href = a.getAttribute('href')
        return !href || href === '#' || (href.startsWith('#') && !document.getElementById(href.slice(1)))
      })
      .map(name),
    noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
    unsafe: [...document.querySelectorAll('a[target="_blank"]')].filter((a) => !a.rel.includes('noopener')).length,
    headings: [...document.querySelectorAll('h1,h2,h3,h4')]
      .map((h) => +h.tagName[1])
      .some((level, i, all) => i && level > all[i - 1] + 1),
    lang: document.documentElement.lang,
  }
}

async function layout(route, [width, height]) {
  const label = `${route.path} ${width}px`
  const mobile = width < 1024
  const { page, context, errors } = await open(route.path, {
    viewport: { width, height },
    hasTouch: mobile,
    isMobile: width < 768,
    // O idioma da página depende do endereço, não do navegador.
    locale: 'pt-BR',
  })
  const r = await page.evaluate(measure, art)
  check(`${label}: idioma do documento`, r.lang === route.lang, r.lang)
  check(`${label}: sem overflow horizontal`, r.overflow <= 0, r.overflow)
  check(`${label}: textos dentro da tela`, !r.clipped.length, r.clipped)
  check(`${label}: imagens não cobrem texto`, !r.covered.length, r.covered)
  check(`${label}: textos não se sobrepõem`, !r.overlaps.length, r.overlaps)
  if (route.path === '/' || route.path === '/en')
    check(`${label}: texto do hero não cruza o plano índigo`, !r.crossing.length, r.crossing)
  // Com zoom de 400% a página rola antes do título em algumas rotas, como em qualquer site.
  const inFold = width === 320 || r.h1Bottom <= height
  check(`${label}: um h1 na primeira dobra e títulos em ordem`, r.h1 === 1 && inFold && !r.headings, [
    r.h1,
    r.h1Bottom,
    r.headings,
  ])
  check(
    `${label}: nenhum link sem destino, nova aba segura, imagens com alt`,
    !r.dead.length && !r.unsafe && !r.noAlt,
    [r.dead, r.unsafe, r.noAlt],
  )
  check(`${label}: áreas de toque de 44px`, !r.small.length, r.small)

  await page.evaluate(axeSource)
  const violations = await page.evaluate(async () =>
    (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`),
  )
  check(`${label}: axe sem violações`, !violations.length, violations)
  check(`${label}: console limpo`, !errors.length, errors)

  if (shots && ((route.lang === 'pt-BR' && [390, 1440].includes(width)) || (route.path === '/en' && width === 1440)))
    await shoot(page, `${route.name}-${width}`, width, route)
  await context.close()
}

const save = (buffer, name) => sharp(buffer).webp({ quality: 80 }).toFile(`${shotDir}${name}.webp`)

/** Página inteira: rola em passos para carregar as imagens e assentar as animações de rolagem. */
async function shoot(page, name, width, route) {
  if (width >= 1024 && name.startsWith('inicio')) {
    await waitScene(page)
    await page.waitForTimeout(2600)
  }
  const top = await page.screenshot()
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 40))
    }
    // Imagens fora da tela na horizontal não carregam: não dá para esperar por elas.
    await Promise.all(
      [...document.images].map((i) =>
        Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 400))]),
      ),
    )
    scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(150)
  const full = await page.screenshot({ fullPage: true })
  await Promise.all([
    sharp(top).webp({ quality: 82 }).toFile(`${shotDir}${name}-topo.webp`),
    sharp(full).webp({ quality: 74 }).toFile(`${shotDir}${name}-pagina.webp`),
  ])
  if (route.path !== '/') return
  for (const [section, file] of [
    ['[aria-labelledby=experience-title]', 'experiencia'],
    ['[aria-labelledby=specialties-title]', 'especialidades'],
    ['[aria-labelledby=contact-title]', 'contato'],
  ])
    await save(await sectionShot(page, section), `${file}-${width}`)
}

/** Captura uma seção sem o cabeçalho fixo por cima. */
async function sectionShot(page, selector) {
  const style = await page.addStyleTag({ content: 'body header, a[href="#main"] { visibility: hidden !important }' })
  const shot = await page.locator(selector).screenshot()
  await style.evaluate((tag) => tag.remove())
  return shot
}

async function language() {
  const { page, context, errors } = await open('/projetos/keenly', { viewport: { width: 1280, height: 800 } })
  const lang = () => page.evaluate(() => document.documentElement.lang)
  const path = () => new URL(page.url()).pathname
  await page.evaluate(() => scrollTo({ top: 1500, behavior: 'instant' }))
  await page.getByRole('button', { name: 'EN, English' }).click()
  check(
    'idioma: troca texto, lang, título e endereço',
    (await lang()) === 'en-US' &&
      path() === '/en/projects/keenly' &&
      /lead/i.test(await page.title()) &&
      (await page.getByText('My role').count()) === 1,
    [await lang(), path(), await page.title()],
  )
  check('idioma: a troca não perde a posição na página', (await page.evaluate(() => scrollY)) > 1000)
  check(
    'idioma: canônico e descrição acompanham',
    (await page.getAttribute('link[rel=canonical]', 'href')) === `${siteUrl}/en/projects/keenly`,
  )
  // Chegada direta, sem referência: é o caso de um link compartilhado.
  const visitor = await context.newPage()
  await visitor.goto(`${origin}/`)
  await visitor.waitForURL('**/en')
  check(
    'idioma: a página inicial lembra a escolha',
    (await visitor.evaluate(() => document.documentElement.lang)) === 'en-US' &&
      (await visitor.textContent('h1')).startsWith('Software engineering'),
  )
  for (const id of ids) {
    await visitor.goto(`${origin}/projetos/${id}`)
    await ready(visitor)
    check(
      `idioma: link direto em português para ${id} não é redirecionado`,
      new URL(visitor.url()).pathname === `/projetos/${id}` &&
        (await visitor.evaluate(() => document.documentElement.lang)) === 'pt-BR',
    )
  }
  await visitor.locator('header a').first().click()
  await visitor.waitForURL(`${origin}/`)
  await visitor.waitForTimeout(400)
  check('idioma: navegar dentro do site mantém o idioma da página', new URL(visitor.url()).pathname === '/')
  await visitor.close()
  await page.goto(`${origin}/en`)
  await ready(page)
  await page.getByRole('button', { name: 'PT, português' }).click()
  await page.reload()
  check('idioma: volta ao português e persiste', (await lang()) === 'pt-BR' && path() === '/')
  await page.goto(`${origin}/en/projects/kaazy`)
  check('idioma: endereço em inglês é respeitado', (await lang()) === 'en-US')
  check('idioma: console limpo', !errors.length, errors)
  await context.close()
}

/** Uma palavra só de um idioma denuncia texto que ficou sem tradução. */
async function untranslated() {
  const pt = /\b(não|você|projeto|situação|desafios?|também|sobre|para o|com o)\b/i
  const en = /\b(the|and|with|about|project|challenges)\b/i
  await Promise.all(
    routes.map(async (route) => {
      const { page, context } = await open(route.path, { viewport: { width: 1280, height: 800 } })
      const lines = await page.evaluate(() => {
        const clone = document.body.cloneNode(true)
        clone.querySelectorAll('script,[lang]').forEach((el) => el.remove())
        const attributes = [...clone.querySelectorAll('[alt],[aria-label]')].map(
          (el) => el.getAttribute('alt') ?? el.getAttribute('aria-label'),
        )
        return [
          ...[...clone.querySelectorAll('h1,h2,h3,p,li,dt,dd,a,button,label')].map((el) => el.textContent),
          ...attributes,
        ]
      })
      const wrong = lines.filter((line) => (route.lang === 'en-US' ? pt : en).test(line))
      check(
        `${route.path}: sem mistura de idiomas`,
        !wrong.length,
        wrong.map((l) => l.slice(0, 70)),
      )
      await context.close()
    }),
  )
}

async function navigation() {
  const { page, context, errors } = await open('/', { viewport: { width: 1280, height: 800 } })
  const nav = (name) => page.locator('header nav a:visible', { hasText: name })
  check('navegação: Início ativo no topo', (await nav('Início').getAttribute('aria-current')) === 'true')
  for (const [name, id] of [
    ['Projetos', 'projects'],
    ['Experiência', 'experience'],
    ['Sobre', 'about'],
    ['Contato', 'contact'],
  ]) {
    await nav(name).click()
    await settled(page)
    // Projetos abre sobre o fim do hero: o que precisa estar à vista é o título.
    const top = await page.evaluate(
      (target) => document.querySelector(target).getBoundingClientRect().top,
      `#${id}${id === 'projects' ? '-title' : ''}`,
    )
    check(
      `navegação: ${name} rola até a seção e fica ativo`,
      (await nav(name).getAttribute('aria-current')) === 'true' && top > -5 && top < 400,
      top,
    )
  }
  // O foco leva até a sala, como faz quem usa o teclado.
  const third = page.locator('main a', { hasText: 'Ver estudo de caso' }).nth(2)
  await third.focus()
  await page.waitForTimeout(700)
  await third.click()
  await page.waitForURL('**/projetos/seetable')
  await page.waitForTimeout(700) // fim da transição entre páginas
  check('navegação: estudo abre pelo link da página inicial', (await page.textContent('h1')) === 'Seetable')
  await page.getByRole('link', { name: 'Kaazy' }).first().click()
  await page.waitForURL('**/projetos/kaazy')
  await page.waitForTimeout(700) // fim da transição entre páginas
  await page.goBack()
  await page.waitForURL('**/projetos/seetable')
  await page.waitForTimeout(700) // fim da transição entre páginas
  check('navegação: próximo projeto e botão voltar', (await page.textContent('h1')) === 'Seetable')
  await page.locator('header nav a:visible', { hasText: 'Experiência' }).click()
  await page.waitForURL('**/#experience')
  await page.waitForTimeout(2200)
  const top = await page.evaluate(() => document.getElementById('experience').getBoundingClientRect().top)
  check('navegação: do estudo para uma seção da página inicial', top > -5 && top < 400, top)
  check('navegação: console limpo', !errors.length, errors)
  await context.close()
}

/** Espera a rolagem suave terminar: com a máquina cheia ela passa de um segundo. */
async function settled(page) {
  await page.waitForTimeout(400)
  await page.evaluate(async () => {
    for (let last = NaN, still = 0, i = 0; still < 5 && i < 100; i++) {
      still = scrollY === last ? still + 1 : 0
      last = scrollY
      await new Promise((done) => setTimeout(done, 60))
    }
  })
}

/** Índice de capítulos e ampliação das capturas. */
async function caseStudy() {
  const { page, context, errors } = await open('/projetos/keenly', { viewport: { width: 1280, height: 800 } })
  check(
    'estudo: menu principal indica Projetos',
    (await page.locator('header nav a:visible', { hasText: 'Projetos' }).getAttribute('aria-current')) === 'true',
  )
  const index = page.getByRole('navigation', { name: 'Neste estudo' })
  for (const [name, id] of [
    ['Resultados', 'evidence'],
    ['Papel', 'role'],
    ['Arquitetura', 'architecture'],
  ]) {
    await index.getByRole('link', { name }).click()
    // Primeiro o capítulo chega, depois a rolagem para: com a máquina cheia ela hesita no caminho.
    await page
      .waitForFunction(
        (target) => document.querySelector('nav[aria-label="Neste estudo"] [aria-current]')?.hash === `#${target}`,
        id,
        { polling: 50, timeout: 5000 },
      )
      .catch(() => {})
    await settled(page)
    const { gap, current } = await page.evaluate((target) => {
      const nav = document.querySelector('nav[aria-label="Neste estudo"]')
      return {
        gap: document.querySelector(`#${target} h2`).getBoundingClientRect().top - nav.getBoundingClientRect().bottom,
        current: nav.querySelector('[aria-current]')?.getAttribute('href'),
      }
    }, id)
    check(`estudo: índice leva a ${name} sem cobrir o título`, gap >= 0 && gap < 500 && current === `#${id}`, [
      gap,
      current,
    ])
  }
  const zoom = page.locator('a', { hasText: 'Ampliar' }).first()
  await zoom.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  check(
    'ampliar: abre em um diálogo e leva o foco ao botão de fechar',
    (await page.evaluate(() => document.activeElement.getAttribute('aria-label'))) === 'Fechar',
  )
  await page.evaluate(axeSource)
  const violations = await page.evaluate(async () => (await window.axe.run('dialog')).violations.map((v) => v.id))
  check('ampliar: axe sem violações', !violations.length, violations)
  if (shots) await save(await page.screenshot(), 'captura-ampliada')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
  // O React libera a rolagem logo depois de tirar o diálogo da página.
  const released = await zoom.elementHandle().then((link) =>
    page
      .waitForFunction((el) => document.activeElement === el && !document.documentElement.style.overflow, link, {
        polling: 50,
        timeout: 3000,
      })
      .then(
        () => true,
        () => false,
      ),
  )
  check('ampliar: Esc fecha, devolve o foco e libera a rolagem', released)
  check('estudo: console limpo', !errors.length, errors)
  await context.close()
}

async function keyboard() {
  const { page, context } = await open('/', { viewport: { width: 390, height: 844 } })
  const focused = () =>
    page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent)
  // O Safari só leva o Tab aos links quando a pessoa ativa essa opção no sistema.
  const linksTakeTab = engineName !== 'webkit'
  if (linksTakeTab) {
    await page.keyboard.press('Tab')
    check('teclado: primeiro foco é o link de pular', (await focused()) === 'Pular para o conteúdo', await focused())
    await page.waitForTimeout(80)
    check(
      'teclado: link de pular aparece no foco',
      await page.evaluate(() => document.activeElement.getBoundingClientRect().top >= 0),
    )
    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    check(
      'teclado: pular leva para dentro do conteúdo',
      await page.evaluate(() => document.querySelector('main').contains(document.activeElement)),
    )
  }
  const toggle = page.getByRole('button', { name: 'Abrir menu' })
  await toggle.focus()
  await page.keyboard.press('Enter')
  const menu = page.locator('#mobile-menu')
  check('menu mobile: abre com Enter', await menu.isVisible())
  const painted = await page
    .waitForFunction(() => {
      const panel = document.getElementById('mobile-menu')
      const { left, top, width, height } = panel.getBoundingClientRect()
      return (
        getComputedStyle(panel).opacity === '1' &&
        panel.contains(document.elementFromPoint(left + width / 2, top + height / 2))
      )
    })
    .then(
      () => true,
      () => false,
    )
  check('menu mobile: fica opaco e por cima da página', painted)
  await page.waitForTimeout(200)
  if (shots)
    await sharp(await page.screenshot())
      .webp({ quality: 82 })
      .toFile(`${shotDir}menu-390.webp`)
  if (linksTakeTab) {
    await page.keyboard.press('Tab')
    check('menu mobile: Tab entra no menu', (await focused()) === 'Início', await focused())
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)
    check('teclado: foco visível', outline === 'solid', outline)
  }
  await page.keyboard.press('Escape')
  check('menu mobile: Esc fecha e devolve o foco', !(await menu.isVisible()) && (await focused()) === 'Abrir menu')
  await page.keyboard.press('Enter')
  await menu.getByRole('link', { name: 'Projetos' }).click()
  await page.waitForTimeout(1200)
  const top = await page.evaluate(() => document.querySelector('#projects h2').getBoundingClientRect().top)
  check(
    'menu mobile: link fecha o menu e não esconde o título',
    !(await menu.isVisible()) && top > 60 && top < 844,
    top,
  )
  await context.close()

  // Percorre a página inteira: o foco nunca fica preso nem coberto pelo cabeçalho.
  if (!isChrome) return
  const desktop = await open('/', { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const walk = await (async () => {
    const seen = []
    for (let i = 0; i < 80; i++) {
      await desktop.page.keyboard.press('Tab')
      const item = await desktop.page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body) return null
        const r = el.getBoundingClientRect()
        const header = document.querySelector('header')
        return {
          name:
            (el.getAttribute('aria-label') ?? el.textContent ?? el.getAttribute('name')).trim().slice(0, 30) ||
            el.getAttribute('name'),
          hidden:
            !header.contains(el) &&
            !el.className.includes?.('sr-only') &&
            (r.bottom <= header.getBoundingClientRect().bottom || r.top >= innerHeight),
          outline: getComputedStyle(el).outlineStyle,
        }
      })
      if (!item) break
      seen.push(item)
    }
    return seen
  })()
  check(
    `teclado: ${walk.length} paradas até o rodapé, todas visíveis`,
    walk.at(-1)?.name === 'Voltar ao topo' && walk.slice(1).every((i) => !i.hidden && i.outline === 'solid'),
    walk.filter((i) => i.hidden || i.outline !== 'solid').concat(walk.at(-1)),
  )
  await desktop.context.close()
}

async function form() {
  const viewport = { width: 1280, height: 900 }
  const calls = []
  let reply = 200
  const { page, context } = await open('/', { viewport }, browser, async (c) => {
    await c.unroute('https://api.emailjs.com/**')
    await c.route('https://api.emailjs.com/**', async (route) => {
      calls.push(route.request().postDataJSON())
      await new Promise((r) => setTimeout(r, 400))
      if (reply === 'offline') return route.abort()
      await route.fulfill({
        status: reply,
        contentType: 'text/plain',
        body: reply === 200 ? 'OK' : 'erro',
        headers: { 'access-control-allow-origin': '*' },
      })
    })
  })
  const f = page.locator('form')
  if (!(await f.count())) {
    check(
      'formulário: sem credenciais, o e-mail direto é oferecido',
      await page.locator('#contact a[href^="mailto:"]').isVisible(),
    )
    return context.close()
  }
  const send = f.getByRole('button')
  await send.click()
  check(
    'formulário: vazio aponta os três campos e foca o primeiro',
    (await f.locator('[aria-invalid=true]').count()) === 3 &&
      (await page.evaluate(() => document.activeElement.name)) === 'name' &&
      !calls.length,
  )
  if (shots) await save(await sectionShot(page, '#contact'), 'contato-validacao')
  await f.locator('[name=name]').fill('Pessoa Fictícia')
  await f.locator('[name=email]').fill('pessoa@')
  await f.locator('[name=message]').fill('Mensagem de teste automatizado.')
  await send.click()
  check(
    'formulário: e-mail incompleto é recusado',
    (await f.locator('[aria-invalid=true]').count()) === 1 &&
      (await page.locator('#contact-email-error').textContent()).includes('Exemplo') &&
      !calls.length,
  )
  await f.locator('[name=email]').fill('pessoa@example.com')
  reply = 500
  await send.click()
  await page.getByText('A mensagem não foi enviada').waitFor()
  check(
    'formulário: falha avisa, oferece o e-mail e mantém o texto',
    (await f.locator('[name=message]').inputValue()) === 'Mensagem de teste automatizado.' &&
      (await f.locator('[role=alert] a[href^="mailto:"]').isVisible()),
  )
  reply = 'offline'
  await send.click()
  await page.waitForTimeout(700)
  check('formulário: sem rede também avisa', await page.getByText('A mensagem não foi enviada').isVisible())
  reply = 200
  calls.length = 0
  await page.evaluate(() => {
    const b = document.querySelector('form button')
    b.click()
    b.click()
    b.click()
  })
  check(
    'formulário: mostra o envio em andamento',
    (await send.textContent()) === 'Enviando mensagem' && (await send.getAttribute('aria-disabled')) === 'true',
  )
  await page.getByText('Mensagem enviada').waitFor()
  check('formulário: cliques repetidos geram um único envio', calls.length === 1, calls.length)
  const params = calls[0]?.template_params
  check(
    'formulário: envia os campos que o modelo da V1 já usa',
    params?.name === 'Pessoa Fictícia' && params?.email === 'pessoa@example.com' && Boolean(params?.message),
    Object.keys(params ?? {}),
  )
  check(
    'formulário: sucesso recebe o foco',
    (await page.evaluate(() => document.activeElement.textContent)) === 'Mensagem enviada',
  )
  if (shots) await save(await sectionShot(page, '#contact'), 'contato-enviado')
  await page.getByRole('button', { name: 'Escrever outra mensagem' }).click()
  await page.evaluate(() => {
    document.querySelector('[name=website]').value = 'robo'
  })
  for (const [field, value] of [
    ['name', 'Robô'],
    ['email', 'robo@example.com'],
    ['message', 'x'],
  ])
    await f.locator(`[name=${field}]`).fill(value)
  calls.length = 0
  await send.click()
  await page.getByText('Mensagem enviada').waitFor()
  check('formulário: campo armadilha impede o envio de robôs', !calls.length)
  await context.close()
}

/** Vai direto a um trecho e espera a rolagem amortecida assentar. */
async function jump(page, selector) {
  await page.evaluate((q) => document.querySelector(q).scrollIntoView({ behavior: 'instant' }), selector)
  await page.waitForTimeout(1900)
}

const countFrames = (page) =>
  page.evaluate(async () => {
    let calls = 0
    const original = window.requestAnimationFrame
    window.requestAnimationFrame = (callback) => {
      calls++
      return original(callback)
    }
    await new Promise((done) => setTimeout(done, 600))
    window.requestAnimationFrame = original
    return calls
  })

/**
 * Galeria em salas: em cada tamanho e idioma, toda sala aberta fica no lugar,
 * com texto e botão inteiros na tela e sem captura por cima do texto.
 */
async function gallery() {
  const sizes = [
    [1024, 620],
    [1280, 620],
    [1366, 768],
    [1920, 1080],
  ]
  await Promise.all(
    sizes.flatMap(([width, height]) =>
      ['/', '/en'].map(async (path) => {
        const { page, context, errors } = await open(path, { viewport: { width, height } })
        const problems = await page.evaluate(async () => {
          const found = []
          const header = document.querySelector('header').offsetHeight
          const view = innerHeight - header
          const hit = (a, b) =>
            a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2
          for (const [i, room] of [...document.querySelectorAll('.room')].entries()) {
            const start = room.getBoundingClientRect().top + scrollY - header
            scrollTo({ top: start + view * (i ? 1.15 : 0.5), behavior: 'instant' })
            await new Promise((done) => setTimeout(done, 750))
            if (Math.abs(room.querySelector('.room-view').getBoundingClientRect().top - header) > 1.5)
              found.push(`sala ${i} fora do lugar`)
            const texts = [...room.querySelectorAll('h2 > span,h3,p,dd,a')].map((el) => {
              const range = document.createRange()
              range.selectNodeContents(el)
              return { el, box: range.getBoundingClientRect() }
            })
            for (const { el, box } of texts)
              if (box.top < header || box.bottom > innerHeight || box.left < 0 || box.right > innerWidth)
                found.push(`sala ${i}: ${el.textContent.slice(0, 24)} fora da tela`)
            for (const layer of room.querySelectorAll('.layer'))
              if (texts.some(({ box }) => hit(box, layer.getBoundingClientRect())))
                found.push(`sala ${i}: captura sobre o texto`)
          }
          return found
        })
        check(`galeria ${path} ${width}x${height}: salas inteiras e legíveis`, !problems.length, problems)
        check(`galeria ${path} ${width}x${height}: console limpo`, !errors.length, errors)
        await context.close()
      }),
    ),
  )
}

/** Com movimento ligado, a rolagem continua nativa e o foco nunca cai em algo recortado. */
/** Retrato da seção Sobre: enquadramento por tela, revelação, repouso e arquivo sem metadados. */
async function portrait() {
  for (const [name, options, ratio] of [
    ['computador', { viewport: { width: 1440, height: 900 } }, 0.8],
    ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, 1],
    ['menos movimento', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, 0.8],
  ]) {
    const { page, context, errors } = await open('/', options)
    const still = options.reducedMotion === 'reduce'
    const before = await page.getAttribute('.portrait', 'data-state')
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    await page.evaluate(() =>
      document.querySelector('.portrait').scrollIntoView({ block: 'center', behavior: 'instant' }),
    )
    await page.waitForFunction(() => document.querySelector('.portrait img').naturalWidth > 0, null, { polling: 50 })
    await page.waitForTimeout(1600)
    const now = await page.evaluate(() => {
      const frame = document.querySelector('.portrait')
      const img = frame.querySelector('img')
      const { width, height, right } = frame.getBoundingClientRect()
      const photo = img.getBoundingClientRect()
      const box = frame.getBoundingClientRect()
      return {
        state: frame.dataset.state,
        ratio: width / height,
        inside: right <= innerWidth + 1,
        covers: photo.top <= box.top + 1 && photo.bottom >= box.bottom - 1,
        // Escala igual nos dois eixos: a foto nunca é esticada.
        fit: getComputedStyle(img).objectFit,
        drift: getComputedStyle(img).animationName,
        alt: img.alt,
        file: img.currentSrc,
        page: document.documentElement.scrollHeight,
      }
    })
    check(
      `retrato (${name}): revelado, na proporção certa e sem deformar`,
      now.state === (still ? undefined : 'shown') &&
        before === (still ? null : 'hidden') &&
        Math.abs(now.ratio - ratio) < 0.01 &&
        now.inside &&
        now.covers &&
        now.fit === 'cover' &&
        now.page === height,
      { before, height, ...now },
    )
    check(`retrato (${name}): texto alternativo descritivo`, /Alefy Xavier/.test(now.alt) && now.alt.length > 40)
    if (still) check('retrato: sem deriva com menos movimento', now.drift === 'none', now.drift)
    const file = Buffer.from(await (await context.request.get(now.file)).body())
    const { exif, xmp, iptc, width } = await sharp(file).metadata()
    check(
      `retrato (${name}): arquivo leve e sem metadados`,
      !exif && !xmp && !iptc && file.length < 40_000 && width >= 440,
      { size: file.length, width },
    )
    check(`retrato (${name}): console limpo`, !errors.length, errors)
    await context.close()
  }
}

async function motion() {
  const { page, context, errors } = await open('/', { viewport: { width: 1280, height: 800 } })
  await page.mouse.move(640, 400)
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, 250)
  await page.waitForTimeout(700)
  const wheel = await page.evaluate(() => scrollY)
  check('rolagem: a roda move a página exatamente o que a pessoa pediu', Math.abs(wheel - 1000) < 2, wheel)
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((done) => setTimeout(done, 50))
    }
  })
  const shifts = await page.evaluate(
    () =>
      new Promise((done) => {
        const list = []
        new PerformanceObserver((entries) =>
          entries.getEntries().forEach((e) => {
            const from = e.sources[0]
            if (!e.hadRecentInput)
              list.push([e.value, `${from?.node?.className} ${from?.previousRect.y} > ${from?.currentRect.y}`])
          }),
        ).observe({ type: 'layout-shift', buffered: true })
        setTimeout(() => done(list), 200)
      }),
  )
  const shift = shifts.reduce((sum, [value]) => sum + value, 0)
  check('estabilidade: sem deslocamento de layout ao percorrer a página', shift < 0.01, shifts)
  await jump(page, '#top')

  // Tab de verdade, do primeiro link ao rodapé, esperando a rolagem suave chegar em cada parada.
  const lost = []
  let stops = 0
  for (; stops < 80; stops++) {
    await page.keyboard.press('Tab')
    const reached = await page
      .waitForFunction(
        () => {
          const el = document.activeElement
          const { left, top, width, height } = el.getBoundingClientRect()
          return el !== document.body && el.contains(document.elementFromPoint(left + width / 2, top + height / 2))
        },
        null,
        { polling: 50, timeout: 3000 },
      )
      .then(
        () => true,
        () => false,
      )
    const [tag, name] = await page.evaluate(() => {
      const el = document.activeElement
      return [el.tagName, (el.name ?? '') + el.textContent]
    })
    if (!reached) lost.push(`${stops + 1}: ${tag} ${name.trim().slice(0, 40)}`)
    if (name === 'Voltar ao topo') break
  }
  check(`foco: ${stops + 1} paradas de Tab ficam à vista com as salas ativas`, stops < 80 && !lost.length, lost)
  await page.waitForTimeout(600)
  const hidden = await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((done) => setTimeout(done, 60))
    }
    await new Promise((done) => setTimeout(done, 400))
    return [...document.querySelectorAll('[data-reveal][data-state="hidden"]')].map((el) => el.textContent.slice(0, 30))
  })
  check('entradas: depois de percorrer a página nada fica escondido', !hidden.length, hidden)
  check('movimento: console limpo', !errors.length, errors)
  await context.close()
}

async function visual() {
  const isScene = (r) => /mountSignature/.test(r)
  const state = (page) => page.getAttribute('[data-hero-visual]', 'data-hero-visual')
  const viewport = { width: 1440, height: 900 }

  const on = await open('/', { viewport })
  check('3D: cena substitui a imagem no desktop', await waitScene(on.page))
  // Desenha enquanto está à vista e para quando sai dela ou quando a aba fica oculta.
  const running = (page) => page.getAttribute('.signature-canvas', 'data-running')
  check('3D: anima com o palco à vista', (await running(on.page)) === 'true')
  await jump(on.page, '#experience')
  const idleFrames = await countFrames(on.page)
  check('3D: fora da tela não pede nenhum quadro', (await running(on.page)) === 'false' && !idleFrames, idleFrames)
  await jump(on.page, '#contact')
  check(
    '3D: a mesma tela reaparece no encerramento',
    (await running(on.page)) === 'true' &&
      (await on.page.locator('[data-closing-stage] > .signature-canvas').count()) === 1 &&
      (await on.page.locator('canvas').count()) === 1,
  )
  await jump(on.page, '#top')
  await on.page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const hiddenFrames = await countFrames(on.page)
  check('3D: aba oculta não pede nenhum quadro', (await running(on.page)) === 'false' && !hiddenFrames, hiddenFrames)
  await on.page.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  check('3D: console limpo', !on.errors.length, on.errors)
  check('3D: desenha em um worker, fora da linha principal', on.page.workers().length === 1)

  // Sem OffscreenCanvas a mesma cena roda na página; é também onde dá para perder o contexto.
  const local = await open('/', { viewport }, browser, (context) =>
    context.addInitScript(() => delete HTMLCanvasElement.prototype.transferControlToOffscreen),
  )
  check(
    '3D: sem OffscreenCanvas a cena roda na página',
    (await waitScene(local.page)) && !local.page.workers().length && !local.errors.length,
    local.errors,
  )
  await local.page.evaluate(() =>
    document
      .querySelector('[data-hero-visual] canvas')
      .getContext('webgl2')
      .getExtension('WEBGL_lose_context')
      .loseContext(),
  )
  await local.page.waitForSelector('[data-hero-visual="poster"]', { timeout: 3000 }).catch(() => {})
  check('3D: perda de contexto volta para a imagem', (await state(local.page)) === 'poster')

  const cases = await Promise.all([
    open('/', { viewport, reducedMotion: 'reduce' }),
    open('/', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }),
    open('/', { viewport }, noGpu),
    open('/projetos/keenly', { viewport }),
  ])
  await cases[0].page.waitForTimeout(3000)
  check(
    '3D: movimento reduzido usa imagem e não baixa o Three.js',
    (await state(cases[0].page)) === 'poster' && !cases[0].requests.some(isScene),
  )
  await waitScene(cases[1].page)
  const mobileCanvas = await cases[1].page.evaluate(() => {
    const canvas = document.querySelector('.signature-canvas')
    return canvas && { ratio: canvas.width / canvas.clientWidth, height: canvas.clientHeight / innerHeight }
  })
  check(
    '3D: celular usa a versão leve, só na faixa da escultura',
    mobileCanvas && mobileCanvas.ratio <= 1.5 && mobileCanvas.height < 0.5,
    mobileCanvas,
  )
  const loaded = await cases[2].page.evaluate(() => document.querySelector('[data-hero-visual] img').naturalWidth > 0)
  // O próprio Three.js escreve no console quando não consegue criar o contexto.
  check(
    '3D: sem WebGL mantém a imagem visível',
    (await state(cases[2].page)) === 'poster' && loaded && cases[2].requests.some(isScene),
    cases[2].errors,
  )
  check('3D: páginas de projeto não baixam o Three.js', !cases[3].requests.some(isScene))
  const moving = await cases[0].page.evaluate(
    () => document.getAnimations().filter((a) => a.playState === 'running').length,
  )
  check('movimento reduzido: nenhuma animação em execução', moving === 0, moving)
  await Promise.all([on, local, ...cases].map((c) => c.context.close()))
}

/** Sem JavaScript a página continua completa: o HTML vem pronto do build. */
async function withoutScript() {
  const { page, context } = await open('/projetos/cortes-studio', {
    viewport: { width: 1280, height: 800 },
    javaScriptEnabled: false,
  })
  check(
    'sem JavaScript: o estudo aparece inteiro',
    (await page.textContent('h1')) === 'Cortes Studio' && (await page.locator('h2').count()) > 6,
  )
  await page.goto(`${origin}/`)
  const cut = await page
    .locator('main :is(h1,h2,h3,p,a)')
    .evaluateAll((all) =>
      all
        .filter((el) => !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
        .map((el) => el.textContent),
    )
  check('sem JavaScript: a página inicial não esconde nada', !cut.length, cut)
  await context.close()
}

/** Textos aprovados: títulos inteiros em toda largura e o currículo do idioma em todo botão. */
async function editorial() {
  const copy = {
    '/': {
      role: 'Software Engineer & Full Stack Developer',
      hero: 'Engenharia de software com foco na experiência.',
      about: 'Engenharia que vai além da interface.',
      contact: 'Vamos construir algo juntos.',
      resume: '/curriculo/alefy-xavier-curriculo.pdf',
    },
    '/en': {
      role: 'Software Engineer & Full Stack Developer',
      hero: 'Software engineering with a focus on user experience.',
      about: 'Engineering beyond the interface.',
      contact: 'Let’s build something together.',
      resume: '/curriculo/alefy-xavier-resume.pdf',
    },
  }
  const resumes = (page) => page.$$eval('a[href$=".pdf"]', (links) => links.map((a) => a.getAttribute('href')))
  const { page, context, errors } = await open('/')
  for (const [path, text] of Object.entries(copy)) {
    // A segunda volta chega pelo seletor de idioma, sem recarregar a página.
    if (path === '/en') {
      await page.locator('header').getByRole('button', { name: /^EN/ }).click()
      await page.waitForURL('**/en')
      await page.waitForFunction((title) => document.querySelector('h1')?.textContent === title, text.hero)
    }
    for (const id of ['hero', 'about', 'contact'])
      check(`textos: ${path} título de ${id}`, (await page.textContent(`#${id}-title`)) === text[id])
    check(`textos: ${path} identificação`, (await page.getByText(text.role, { exact: true }).count()) >= 1)
    const links = await resumes(page)
    check(
      `currículo: ${path} leva ao PDF do idioma no topo, no início e no contato`,
      links.length >= 3 && links.every((href) => href === text.resume),
      links,
    )
    const file = await fetch(origin + text.resume)
    check(`currículo: ${text.resume} abre como PDF`, file.ok && file.headers.get('content-type') === 'application/pdf')
    for (const [width, height] of [...viewports, [1180, 820]]) {
      await page.setViewportSize({ width, height })
      const bad = await page.evaluate(() =>
        ['hero', 'about', 'contact'].filter((id) => {
          const title = document.getElementById(`${id}-title`)
          const words = [...title.querySelectorAll('.word')].map((w) => w.getBoundingClientRect())
          const lines = new Set(words.map((w) => Math.round(w.top))).size
          return !words.length || lines > 4 || words.some((w) => w.left < 0 || w.right > innerWidth)
        }),
      )
      check(`textos: ${path} títulos cabem em ${width} px`, !bad.length, bad)
    }
    await page.setViewportSize({ width: 1280, height: 720 })
  }
  check('textos: sem erros no console', !errors.length, errors)
  await context.close()
}

async function files() {
  const dist = new URL('dist-v2/', root)
  const names = (await readdir(dist, { recursive: true })).map((n) => n.replaceAll('\\', '/'))
  const read = (n) => readFile(new URL(n, dist), 'utf8')
  check('build: showcase fora do pacote', !names.some((n) => /showcase/i.test(n)))
  const bundles = await Promise.all(names.filter((n) => /\.(js|html)$/.test(n)).map(read))
  check('build: nenhum texto do showcase', !bundles.some((b) => b.includes('Página interna de consulta')))
  const env = await readFile(new URL('.env', root), 'utf8').catch(() => '')
  const secrets = env
    .split(/\r?\n/)
    .map((l) => l.match(/^(\w+)=["']?(.+?)["']?$/))
    .filter((m) => m && !m[1].startsWith('VITE_'))
  check(
    'build: nenhuma variável privada nem chave privada do EmailJS',
    !bundles.some((b) => /accessToken:\s*["'][\w-]{8}|PRIVATE KEY/.test(b) || secrets.some((m) => b.includes(m[2]))),
  )
  check('build: sem caminhos deste computador', !bundles.some((b) => /[CD]:[\\/](Users|portfolio)/i.test(b)))
  check('build: currículo antigo não é publicado', !names.some((n) => /Alefy\.pdf$/.test(n)))

  // Telefone não autorizado: nem no HTML, nem dentro dos PDFs (os textos ficam comprimidos).
  const phone = /\(\d{2}\)\s?9?\d{4}-?\d{4}|wa\.me|tel:\+?\d/
  const pdfs = await Promise.all(names.filter((n) => n.endsWith('.pdf')).map((n) => readFile(new URL(n, dist))))
  const pdfText = pdfs.map((file) => {
    const raw = file.toString('latin1')
    return (
      [...raw.matchAll(/stream\r?\n/g)]
        .map((m) => {
          try {
            return inflateSync(file.subarray(m.index + m[0].length))
              .toString('latin1')
              .replaceAll('\\', '')
          } catch {
            return ''
          }
        })
        .join('\n') + raw
    )
  })
  check('privacidade: PDFs lidos por dentro', pdfs.length === 2 && pdfText.every((t) => t.includes('alefy_sx@')))
  check('privacidade: nenhum telefone publicado', ![...bundles, ...pdfText].some((t) => phone.test(t)))
  check(
    'privacidade: currículos trazem o LinkedIn confirmado',
    pdfText.every((t) => t.includes('https://www.linkedin.com/in/alefy-xavier/')),
  )
  check('LinkedIn: nenhum endereço antigo', !bundles.some((b) => b.includes('alefy-xavier-developer')))
  const images = names.filter((n) => /\.(webp|png|jpe?g)$/.test(n))
  const tagged = []
  for (const n of images) {
    const { exif, xmp, iptc } = await sharp(await readFile(new URL(n, dist))).metadata()
    if (exif || xmp || iptc) tagged.push(n)
  }
  check(`privacidade: ${images.length} imagens sem metadados`, images.length > 30 && !tagged.length, tagged)

  const sitemap = await read('sitemap.xml')
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(siteUrl, '') || '/')
  check(
    'SEO: sitemap traz exatamente as rotas reais',
    listed.length === routes.length && routes.every((r) => listed.includes(r.path)),
    listed,
  )
  check('SEO: robots aponta para o sitemap', (await read('robots.txt')).includes(`${siteUrl}/sitemap.xml`))

  const titles = new Set()
  const descriptions = new Set()
  for (const route of routes) {
    const response = await fetch(origin + route.path)
    const html = await response.text()
    const meta = (key) => html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1]
    const title = html.match(/<title>([^<]*)/)[1]
    const description = meta('description')
    titles.add(title)
    descriptions.add(description)
    const image = meta('og:image')?.replace(siteUrl, '')
    const card =
      image &&
      (await fetch(origin + image)
        .then((r) => r.arrayBuffer())
        .then((b) => sharp(Buffer.from(b)).metadata())
        .catch(() => null))
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
    const ok = response.status === 200 && title.length <= 70 && description.length >= 70 && description.length <= 170
    check(`SEO ${route.path}: endereço direto, título e descrição`, ok, [
      response.status,
      title.length,
      description.length,
    ])
    check(
      `SEO ${route.path}: canônico, hreflang e dados estruturados`,
      html.includes(`rel="canonical" href="${siteUrl}${route.path}"`) &&
        (html.match(/hreflang=/g) ?? []).length === 3 &&
        data['@graph'].length >= 2 &&
        html.includes(`<html lang="${route.lang}"`),
    )
    check(`SEO ${route.path}: imagem social de 1200x630`, card?.width === 1200 && card?.height === 630, image)
  }
  check('SEO: títulos e descrições únicos', titles.size === routes.length && descriptions.size === routes.length)
  for (const path of ['/projetos/inexistente', '/nada', '/en/projects/x'])
    check(`404: ${path}`, (await fetch(origin + path)).status === 404)

  // Configuração de hospedagem, aplicada também no preview local. O navegador calcula
  // o hash com quebras de linha normalizadas, e o Git no Windows pode trocá-las.
  const home = await fetch(`${origin}/en`)
  const policy = home.headers.get('content-security-policy') ?? ''
  const inline = [...(await home.text()).matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
  const hashes = inline.map(
    (code) => `'sha256-${createHash('sha256').update(code.replaceAll('\r\n', '\n')).digest('base64')}'`,
  )
  check(
    'hospedagem: a política de segurança libera só o script embutido da página',
    inline.length === 1 && hashes.every((hash) => policy.includes(hash)) && !/script-src[^;]*unsafe/.test(policy),
    hashes,
  )
  // Na branch de publicação existe uma cópia na raiz, que é a que a Vercel lê.
  const [source, active] = await Promise.all(
    ['v2/hosting/vercel.json', 'vercel.json'].map((file) =>
      readFile(new URL(file, root), 'utf8').then(JSON.parse, () => null),
    ),
  )
  check('hospedagem: vercel.json da raiz igual à fonte', !active || isDeepStrictEqual(source, active))
  for (const header of ['x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy'])
    check(`hospedagem: cabeçalho ${header}`, home.headers.has(header))
  for (const [from, status, to] of [
    ['/projetos', 307, '/#projects'],
    ['/en/projects', 307, '/en#projects'],
    ['/images/Alefy.pdf', 307, '/curriculo/alefy-xavier-curriculo.pdf'],
    ['/projetos/keenly.html', 308, '/projetos/keenly'],
    ['/en/', 308, '/en'],
  ]) {
    const answer = await fetch(origin + from, { redirect: 'manual' })
    check(`hospedagem: ${from} leva a ${to}`, answer.status === status && answer.headers.get('location') === to)
  }
  const icons = await Promise.all(
    ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png'].map((f) =>
      access(new URL(f, dist)).then(
        () => true,
        () => false,
      ),
    ),
  )
  check('build: favicons presentes', icons.every(Boolean), icons)

  // Todo endereço interno citado no HTML precisa existir.
  const pages = await Promise.all(names.filter((n) => n.endsWith('.html')).map(read))
  const internal = new Set(pages.flatMap((html) => [...html.matchAll(/(?:href|src)="(\/[^"#]*)/g)].map((m) => m[1])))
  const broken = []
  for (const p of internal)
    if (
      !(await fetch(origin + p).then(
        (r) => r.ok,
        () => false,
      ))
    )
      broken.push(p)
  check(`links: ${internal.size} endereços internos respondem`, !broken.length, broken)
}

async function notFound() {
  const { page, context } = await open('/projetos/inexistente', { viewport: { width: 390, height: 844 } })
  check(
    '404: explica e oferece o caminho de volta',
    (await page.textContent('h1')) === 'Página não encontrada' && (await page.locator('main a[href="/"]').isVisible()),
  )
  check('404: fora dos buscadores', (await page.getAttribute('meta[name=robots]', 'content')) === 'noindex')
  if (shots) {
    await page.setViewportSize({ width: 1440, height: 900 })
    await save(await page.screenshot(), '404-1440')
  }
  await page.goto(`${origin}/en/projects/x`)
  await ready(page)
  check(
    '404: em inglês quando o endereço é em inglês',
    (await page.textContent('h1')) !== 'Página não encontrada' &&
      (await page.evaluate(() => document.documentElement.lang)) === 'en-US',
  )
  await context.close()
}

/** Uma falha inesperada em um grupo vira resultado e não interrompe os outros. */
async function run(group) {
  if (!group) return
  let timer
  const limit = new Promise((_, reject) => (timer = setTimeout(() => reject(new Error('passou de 60 s')), 60000)))
  try {
    await Promise.race([group(), limit])
  } catch (error) {
    check(`${group.name || 'layout'}: terminou sem erro`, false, `${error.stack?.slice(0, 500)} ${error.cause ?? ''}`)
  } finally {
    clearTimeout(timer)
  }
}

/** Executa com um limite, para não disputar processador e placa de vídeo demais. */
async function pool(tasks, limit) {
  const queue = [...tasks]
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (queue.length) await run(queue.shift())
    }),
  )
}

const started = Date.now()
try {
  // Firefox e WebKit conferem uma largura de celular e uma de computador.
  const sizes = isChrome
    ? viewports
    : [
        [390, 844],
        [1280, 800],
      ]
  const layouts = sizes.flatMap((v) =>
    // Em 320 px, o português (textos mais longos) e a página inicial em inglês representam o conjunto.
    routes.filter((r) => v[0] !== 320 || r.lang === 'pt-BR' || r.path === '/en').map((r) => () => layout(r, v)),
  )
  // O que mede tempo ou foco roda antes, com a máquina mais livre.
  await Promise.all([isChrome && visual, language, keyboard].map(run))
  await Promise.all([isChrome && gallery, isChrome && motion].map(run))
  await Promise.all(
    [navigation, caseStudy, form, portrait, editorial, withoutScript, notFound, isChrome && files].map(run),
  )
  await run(untranslated)
  await pool(layouts, isChrome ? 8 : 4)
} finally {
  await Promise.all([browser.close(), noGpu?.close()])
  await new Promise((resolve) => server.httpServer.close(resolve))
}

for (const { name, ok, detail } of results)
  if (!ok) console.log(`FALHOU  ${name}  ${JSON.stringify(detail).slice(0, 500)}`)
console.log(
  `${engineName}: ${results.filter((r) => r.ok).length} de ${results.length} verificações aprovadas em ${Math.round((Date.now() - started) / 1000)} s`,
)
process.exit(results.every((r) => r.ok) ? 0 : 1)
