import type { JobId, MetricId } from '../i18n/pt'

export interface Metric {
  readonly id: MetricId
  /** Variação em pontos percentuais sobre o valor anterior, conforme o currículo */
  readonly change: number
}

export const jobs: readonly { id: JobId; tools?: readonly string[]; metrics?: readonly Metric[] }[] = [
  { id: 'freelance' },
  {
    id: 'philips',
    tools: ['Angular', 'TypeScript', 'RxJS'],
    metrics: [
      { id: 'load', change: -30 },
      { id: 'lighthouse', change: 35 },
    ],
  },
  {
    id: 'crosoften',
    tools: ['React Native', 'Python', 'Django', 'PostgreSQL'],
    metrics: [
      { id: 'onboarding', change: -40 },
      { id: 'errors', change: -50 },
    ],
  },
  { id: 'movely', tools: ['React', 'JavaScript', 'Tailwind CSS'], metrics: [{ id: 'checkout', change: 20 }] },
]

/** Maior valor desenhado (100 + 35): todas as barras usam a mesma escala. */
export const scaleMax = 135
