export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
/** Recorta um trecho do progresso e o devolve de 0 a 1. */
export const span = (value: number, from: number, to: number) => clamp((value - from) / (to - from))
export const smooth = (value: number) => value * value * (3 - 2 * value)
export const inOut = (value: number) => (value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2)
export const out = (value: number) => 1 - (1 - value) ** 3
