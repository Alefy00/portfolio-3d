/**
 * O 3D é um aprimoramento: só roda em telas grandes com ponteiro preciso, sem
 * preferência por menos movimento e em máquinas com alguma folga. Nos demais
 * casos fica a imagem estática, que é um render da mesma cena.
 */
export const sceneQuery =
  '(min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function hasHeadroom(): boolean {
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean }
  }
  if (nav.connection?.saveData) return false
  if ((nav.deviceMemory ?? 8) < 4) return false
  return (nav.hardwareConcurrency ?? 4) >= 4
}
