export interface Quality {
  /** Lâminas do corpo do monograma */
  readonly layers: number
  /** Fragmentos que constroem e dispersam o símbolo */
  readonly fragments: number
  /** Braço em vidro, com refração do que está atrás */
  readonly glass: boolean
  readonly shadow: number
  /** Limite de densidade de pixels */
  readonly density: number
}

export const full: Quality = { layers: 9, fragments: 1500, glass: true, shadow: 1024, density: 1.5 }
export const lite: Quality = { layers: 6, fragments: 420, glass: false, shadow: 512, density: 1.5 }

/**
 * O 3D é um aprimoramento. Sem folga, sem WebGL ou com preferência por menos
 * movimento fica a imagem estática, que é um render da mesma escultura.
 */
export function chooseQuality(): Quality | null {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return null
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return null
  if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 4) < 4) return null
  return matchMedia('(min-width: 64rem) and (pointer: fine)').matches ? full : lite
}
