import type { SpecialtyId } from '../i18n/pt'
import type { ProjectId } from './projects'

export interface Specialty {
  readonly id: SpecialtyId
  readonly tools: readonly string[]
  /** Onde a área foi usada: empresas do currículo e projetos com estudo de caso */
  readonly companies: readonly string[]
  readonly projects: readonly ProjectId[]
}

export const specialties: readonly Specialty[] = [
  {
    id: 'frontend',
    tools: ['Angular', 'React', 'Next.js', 'TypeScript', 'JavaScript', 'RxJS', 'HTML', 'CSS', 'Tailwind CSS'],
    companies: ['Philips', 'Movely'],
    projects: ['cortes-studio', 'seetable'],
  },
  {
    id: 'backend',
    tools: ['Python', 'Django', 'FastAPI', 'Node.js', 'APIs REST'],
    companies: ['Crosoften'],
    projects: ['cortes-studio', 'keenly'],
  },
  { id: 'mobile', tools: ['React Native', 'Expo'], companies: ['Crosoften'], projects: [] },
  {
    id: 'data',
    tools: ['PostgreSQL', 'SQLite', 'Supabase', 'Docker', 'Vercel'],
    companies: ['Crosoften'],
    projects: ['seetable', 'kaazy'],
  },
  { id: 'performance', tools: ['Lighthouse', 'FFmpeg'], companies: ['Philips'], projects: ['cortes-studio'] },
  {
    id: 'quality',
    tools: ['Testes automatizados', 'Git', 'GitHub', 'Scrum'],
    companies: ['Philips'],
    projects: ['keenly', 'kaazy'],
  },
]

/** Nomes que mudam de idioma; os demais são nomes próprios. */
export const toolNamesEn: Record<string, string> = {
  'APIs REST': 'REST APIs',
  'Testes automatizados': 'Automated testing',
}
