// Gera os ativos da marca a partir de v2/src/brand/geometry.ts.
// Uso: npm run brand
import { mkdir, writeFile } from 'node:fs/promises'
import * as fontkit from 'fontkit'
import sharp from 'sharp'
import { monograms, primaryMonogram, toPath } from '../v2/src/brand/geometry.ts'

const root = new URL('../v2/', import.meta.url)
const out = (path) => new URL(path, root)
const colors = { obsidian: '#0B0D10', graphite: '#15181D', ice: '#F4F5F7', indigo: '#8D9EFF', gray: '#A4AAB5' }

const schemes = {
  dark: { base: colors.ice, accent: colors.indigo, field: '#2A2F38' }, // para fundo escuro
  light: { base: colors.obsidian, accent: '#4353C4', field: '#D5D8DE' }, // para fundo claro
  'mono-ice': { base: colors.ice, accent: colors.ice, field: colors.ice },
  'mono-obsidian': { base: colors.obsidian, accent: colors.obsidian, field: colors.obsidian },
}

const paths = (mark, scheme) =>
  mark.pieces.map((p) => `<path fill="${scheme[p.role]}" d="${toPath(p.points)}"/>`).join('')

const svg = (width, height, body, label = 'Alefy Xavier') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${body}</svg>\n`

// Texto convertido em curvas: os SVGs não dependem da fonte instalada.
const font = await fontkit.open(new URL('src/assets/fonts/geist-latin-variable.woff2', root).pathname.replace(/^\/([A-Z]:)/i, '$1'))
function outline(text, { size, weight, tracking = 0, x = 0, y = 0, fill }) {
  const face = font.getVariation({ wght: weight })
  const run = face.layout(text)
  const k = size / face.unitsPerEm
  let pen = x
  const d = run.glyphs.map((glyph, i) => {
    const path = glyph.path.scale(k, -k).translate(pen, y).toSVG()
    pen += run.positions[i].xAdvance * k + tracking * size
    return path
  })
  return { markup: `<path fill="${fill}" d="${d.join('').replace(/(\.\d{2})\d+/g, '$1')}"/>`, end: pen - tracking * size }
}

// Lockup horizontal: altura das maiúsculas igual a 1/2 da altura do símbolo.
function lockup(scheme) {
  const { width, height } = primaryMonogram
  const size = 37
  const text = outline('Alefy Xavier', { size, weight: 560, tracking: -0.025, x: width + 18, y: height / 2 + 13.1, fill: scheme.base })
  return svg(Math.ceil(text.end), height, paths(primaryMonogram, scheme) + text.markup)
}

// Tile do favicon. Em 16 e 24 px a margem diminui para preservar o vão do X.
function tile(size, { margin = 5, radius = 12 } = {}) {
  const { width, height } = primaryMonogram
  const k = (64 - margin * 2) / width
  const y = (64 - height * k) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="${radius}" fill="${colors.obsidian}"/><g transform="translate(${margin} ${y}) scale(${k})">${paths(primaryMonogram, schemes.dark)}</g></svg>\n`
}

const png = (markup) => sharp(Buffer.from(markup)).png({ compressionLevel: 9 }).toBuffer()

// Contêiner ICO com entradas PNG (suportado desde o Windows Vista).
function ico(entries) {
  const header = Buffer.alloc(6 + 16 * entries.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(entries.length, 4)
  let offset = header.length
  entries.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i
    header.writeUInt8(size % 256, at)
    header.writeUInt8(size % 256, at + 1)
    header.writeUInt16LE(1, at + 4)
    header.writeUInt16LE(32, at + 6)
    header.writeUInt32LE(data.length, at + 8)
    header.writeUInt32LE(offset, at + 12)
    offset += data.length
  })
  return Buffer.concat([header, ...entries.map((e) => e.data)])
}

await mkdir(out('brand/'), { recursive: true })
const jobs = []
const save = (path, data) => jobs.push(Promise.resolve(data).then((d) => writeFile(out(path), d)))

for (const [name, scheme] of Object.entries(schemes)) {
  save(`brand/logo-horizontal-${name}.svg`, lockup(scheme))
  for (const mark of Object.values(monograms)) {
    // No bloco monocromático o X continua legível porque é vazio, não cor.
    save(`brand/monogram-${mark.id}-${name}.svg`, svg(mark.width, mark.height, paths(mark, scheme)))
  }
}
const small = { margin: 3.5, radius: 11 }
const sizes = [16, 24, 32, 48, 128]
const icons = await Promise.all(sizes.map(async (size) => ({ size, data: await png(tile(size, size <= 24 ? small : undefined)) })))
icons.forEach(({ size, data }) => save(`brand/icon-${size}.png`, data))
save('public/favicon.svg', tile(64))
save('public/favicon.ico', ico(icons.filter(({ size }) => size <= 48)))
save('public/apple-touch-icon.png', png(tile(180, { margin: 10, radius: 0 }))) // o iOS aplica o próprio raio
await Promise.all(jobs)
console.log(`${jobs.length} ativos gerados em v2/brand e v2/public`)
