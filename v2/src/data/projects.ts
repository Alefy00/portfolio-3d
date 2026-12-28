export const projectIds = ['cortes-studio', 'keenly', 'seetable', 'kaazy'] as const
export type ProjectId = (typeof projectIds)[number]

export interface Project {
  readonly name: string
  /** Contexto de cor em tokens.css: cada produto mantém a própria paleta */
  readonly surface: 'cortes' | 'keenly' | 'seetable' | 'kaazy'
  readonly stack: readonly string[]
}

export const projects: Record<ProjectId, Project> = {
  'cortes-studio': {
    name: 'Cortes Studio',
    surface: 'cortes',
    stack: ['React', 'TypeScript', 'Python', 'FastAPI', 'FFmpeg'],
  },
  keenly: {
    name: 'Keenly',
    surface: 'keenly',
    stack: ['TypeScript', 'Supabase', 'PostgreSQL', 'Vercel', 'HubSpot'],
  },
  seetable: {
    name: 'Seetable',
    surface: 'seetable',
    stack: ['Next.js', 'TypeScript', 'Supabase'],
  },
  kaazy: {
    name: 'Kaazy',
    surface: 'kaazy',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL'],
  },
}

export function nextProject(id: ProjectId): ProjectId {
  return projectIds[(projectIds.indexOf(id) + 1) % projectIds.length]
}
