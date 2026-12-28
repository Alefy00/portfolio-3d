// Contraste WCAG dos pares de tokens, lidos direto de tokens.css.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const css = await readFile(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
const read = (selector) => {
  const start = css.indexOf(selector)
  assert.notEqual(start, -1, `seletor ausente: ${selector}`)
  const block = css.slice(css.indexOf('{', start), css.indexOf('}', start))
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]))
}
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const names = ['dark', 'light', 'indigo', 'cortes', 'keenly', 'seetable', 'kaazy']
const surfaces = Object.fromEntries(names.map((name) => [name, read(`[data-surface="${name}"] {`)]))
const text = ['text-primary', 'text-secondary', 'text-muted', 'accent', 'success', 'warning', 'error']
const backgrounds = ['background', 'surface', 'surface-elevated', 'hover']

for (const [name, tokens] of Object.entries(surfaces)) {
  test(`superfície ${name}: textos com pelo menos 4,5:1`, () => {
    for (const fg of text)
      for (const bg of backgrounds) {
        const ratio = contrast(tokens[fg], tokens[bg])
        assert.ok(ratio >= 4.5, `${fg} sobre ${bg}: ${ratio.toFixed(2)}`)
      }
    for (const bg of ['accent', 'accent-hover']) {
      const ratio = contrast(tokens['on-accent'], tokens[bg])
      assert.ok(ratio >= 4.5, `on-accent sobre ${bg}: ${ratio.toFixed(2)}`)
    }
  })
  test(`superfície ${name}: foco e borda de controle com pelo menos 3:1`, () => {
    for (const fg of ['focus', 'border-strong'])
      for (const bg of ['background', 'surface']) {
        const ratio = contrast(tokens[fg], tokens[bg])
        assert.ok(ratio >= 3, `${fg} sobre ${bg}: ${ratio.toFixed(2)}`)
      }
  })
}
