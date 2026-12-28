import type { CaptureId } from '../data/captures'
import type { ProjectId } from '../data/projects'
import type { RoleArea } from '../i18n/pt'
import type { Language } from '../lib/routes'

export interface Shot {
  capture: CaptureId
  alt: string
}

/** Um trecho do estudo com suas telas. A moldura muda a composição. */
export interface Chapter {
  title: string
  paragraphs: string[]
  /** card e phone ficam ao lado do texto. As demais ocupam a largura. */
  frame: 'window' | 'phones' | 'shorts' | 'card' | 'phone'
  shots: Shot[]
}

/** Etapas em sequência: o que entra, o que processa, o que sai. */
export interface Stage {
  title: string
  nodes: { name: string; note?: string }[]
}

export interface Evidence {
  title: string
  intro: string
  /** Medições de antes e depois, em segundos ou gigabytes */
  comparisons?: { label: string; before: number; after: number; beforeText: string; afterText: string }[]
  facts?: { value: string; label: string }[]
  source: string
}

export interface CaseStudy {
  lead: string
  role: string
  /** Leitura rápida: três frases, repetidas em detalhe no restante da página */
  summary: { problem: string; solution: string; result: string }
  context: { title: string; paragraphs: string[] }
  contribution: Record<RoleArea, string>
  chapters: Chapter[]
  architecture: { title: string; intro: string; stages: Stage[]; notes: string[] }
  decisions: { challenge: string; decision: string }[]
  evidence: Evidence
  works: string[]
  pending: string[]
}

export type LocalizedCaseStudy = Record<Language, CaseStudy>

/** Cada estudo é um arquivo próprio, baixado só na página dele. */
export const loadCaseStudy: Record<ProjectId, () => Promise<{ content: LocalizedCaseStudy }>> = {
  'cortes-studio': () => import('./cortes-studio'),
  keenly: () => import('./keenly'),
  seetable: () => import('./seetable'),
  kaazy: () => import('./kaazy'),
}
