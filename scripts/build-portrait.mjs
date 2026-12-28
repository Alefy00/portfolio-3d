// Gera o retrato da seção Sobre: node scripts/build-portrait.mjs <foto original>
// Só converte para preto e branco, ajusta o tom por igual e recorta: nada é retocado.
// O original não entra no repositório, e o sharp descarta os metadados na saída.
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const source = process.argv[2]
if (!source) throw new Error('Informe o caminho da foto original.')
const out = fileURLToPath(new URL('../v2/src/assets/portrait/', import.meta.url))
await mkdir(out, { recursive: true })

const mix = [0.45, 0.45, 0.1]
const crops = {
  // Computador: 4:5, até o pingente do colar.
  tall: { area: { left: 290, top: 104, width: 800, height: 1000 }, widths: [440, 800] },
  // Celular e tablet: 1:1, mais perto do rosto.
  square: { area: { left: 332, top: 124, width: 780, height: 780 }, widths: [480, 780] },
}

for (const [name, { area, widths }] of Object.entries(crops))
  for (const width of widths) {
    const image = sharp(source)
      .extract(area)
      .recomb([mix, mix, mix])
      .linear(1.05, -4)
      .resize({ width })
      .toColourspace('b-w')
    for (const [type, options] of [
      ['avif', { quality: 56, effort: 7 }],
      ['webp', { quality: 80, effort: 6 }],
    ]) {
      const { size } = await image.clone()[type](options).toFile(`${out}${name}-${width}.${type}`)
      console.log(`${name}-${width}.${type}`, `${(size / 1024).toFixed(1)} kB`)
    }
  }
