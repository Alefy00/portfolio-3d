/**
 * Fonte única da geometria da marca. É consumida pelos componentes React,
 * pela cena 3D e por scripts/build-brand.mjs (SVG, PNG e ICO).
 *
 * Todas as variações usam a mesma malha: módulo de 64 unidades e diagonais
 * de razão 2:1 (duas unidades de altura para cada uma de largura).
 */
export type Point = readonly [x: number, y: number]
export type PieceRole = 'base' | 'accent' | 'field'

export interface Piece {
  readonly role: PieceRole
  readonly points: readonly Point[]
}

export interface Monogram {
  readonly id: MonogramId
  readonly width: number
  readonly height: number
  readonly pieces: readonly Piece[]
}

export type MonogramId = 'diagonal' | 'traces' | 'block'

export const monograms: Record<MonogramId, Monogram> = {
  // A perna direita do A é a diagonal descendente do X. O braço inferior do X
  // faz o papel da travessa do A; o braço superior se destaca pelo vão.
  diagonal: {
    id: 'diagonal',
    width: 64,
    height: 52,
    pieces: [
      {
        role: 'base',
        points: [
          [26, 0], [38, 0], [64, 52], [52, 52], [45, 38], [38, 52],
          [26, 52], [39, 26], [32, 12], [12, 52], [0, 52],
        ],
      },
      { role: 'accent', points: [[52, 0], [64, 0], [53, 22], [47, 10]] },
    ],
  },
  // Três traços independentes: só o espaço negativo faz a junção.
  traces: {
    id: 'traces',
    width: 64,
    height: 54,
    pieces: [
      { role: 'base', points: [[27, 0], [37, 0], [64, 54], [54, 54]] },
      { role: 'base', points: [[25, 4], [30, 14], [10, 54], [0, 54]] },
      { role: 'accent', points: [[27, 54], [38.5, 31], [43.5, 41], [37, 54]] },
      { role: 'accent', points: [[54, 0], [64, 0], [52.5, 23], [47.5, 13]] },
    ],
  },
  // O X é o vazio recortado no bloco; o A é a massa que sobra embaixo dele.
  block: {
    id: 'block',
    width: 64,
    height: 64,
    pieces: [
      { role: 'base', points: [[32, 28], [50, 64], [38, 64], [32, 52], [26, 64], [14, 64]] },
      { role: 'accent', points: [[26, 0], [38, 0], [32, 12]] },
      { role: 'field', points: [[0, 0], [18, 0], [28, 20], [6, 64], [0, 64]] },
      { role: 'field', points: [[64, 0], [46, 0], [36, 20], [58, 64], [64, 64]] },
    ],
  },
}

export const primaryMonogram = monograms.diagonal

export const toPath = (points: readonly Point[]): string =>
  `M${points.map(([x, y]) => `${x} ${y}`).join('L')}Z`
