// Rotas, validação do formulário e paridade entre os idiomas.
import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: fileURLToPath(new URL('../../vite.v2.config.js', import.meta.url)),
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  logLevel: 'error',
})
after(() => vite.close())
const load = (file) => vite.ssrLoadModule(`/src/${file}`)

const [routes, { validateMessage }, { dictionaries }, { projectIds, nextProject }, { profile }, types] =
  await Promise.all([
    load('lib/routes.ts'),
    load('lib/validateMessage.ts'),
    load('i18n/dictionaries.ts'),
    load('data/projects.ts'),
    load('data/profile.ts'),
    load('content/types.ts'),
  ])

/** Caminho de cada texto. Listas de tamanhos diferentes geram caminhos diferentes. */
function leaves(value, path = '') {
  if (typeof value === 'object' && value !== null)
    return Object.entries(value).flatMap(([key, item]) => leaves(item, `${path}.${key}`))
  return [[path, value]]
}
const paths = (value) => leaves(value).map(([path]) => path)

test('rotas: ida e volta entre endereço e página', () => {
  assert.equal(routes.allRoutes.length, 10)
  for (const { language, route } of routes.allRoutes)
    assert.deepEqual(routes.parsePath(routes.pathFor(language, route)), { language, route })
  assert.equal(routes.parsePath('/projetos/keenly/').route.id, 'keenly')
  assert.equal(routes.parsePath('/projetos/nada').route.page, 'not-found')
  assert.equal(routes.parsePath('/en/projects/nada').language, 'en')
  // Um endereço em português com a rota em inglês não existe.
  assert.equal(routes.parsePath('/projects/keenly').route.page, 'not-found')
})

test('projetos: o próximo percorre os quatro sem repetir', () => {
  const seen = new Set()
  let id = projectIds[0]
  while (!seen.has(id)) {
    seen.add(id)
    id = nextProject(id)
  }
  assert.equal(seen.size, projectIds.length)
})

test('idiomas: mesmos textos, nenhum vazio', () => {
  assert.deepEqual(paths(dictionaries.pt), paths(dictionaries.en))
  for (const dictionary of Object.values(dictionaries))
    for (const [path, text] of leaves(dictionary)) assert.ok(String(text).trim(), path)
})

for (const id of projectIds)
  test(`estudo ${id}: português e inglês com a mesma estrutura`, async () => {
    const { content } = await types.loadCaseStudy[id]()
    assert.deepEqual(paths(content.pt), paths(content.en))
    const numbers = (study) => leaves(study.evidence).filter(([, v]) => typeof v === 'number')
    assert.deepEqual(numbers(content.pt), numbers(content.en))
    const shots = (study) => study.chapters.map((c) => c.shots.map((s) => s.capture))
    assert.deepEqual(shots(content.pt), shots(content.en))
  })

test('formulário: aceita o válido e nomeia cada erro', () => {
  const valid = { name: 'Ana', email: 'ana@example.com', message: 'Oi' }
  assert.deepEqual(validateMessage(valid), {})
  assert.deepEqual(validateMessage({ name: ' ', email: '', message: '\n' }), {
    name: 'name',
    email: 'email',
    message: 'message',
  })
  for (const email of ['ana', 'ana@', 'ana@x', 'a b@x.com', '@x.com'])
    assert.equal(validateMessage({ ...valid, email }).email, 'emailFormat', email)
  assert.deepEqual(validateMessage({ ...valid, email: '  ana@example.com ' }), {})
})

test('currículo: os arquivos anunciados existem', async () => {
  if (!profile.resume) return
  for (const file of Object.values(profile.resume)) await access(new URL(`../public${file}`, import.meta.url))
})
