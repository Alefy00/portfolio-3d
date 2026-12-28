import { projectIds, type ProjectId } from '../data/projects'

export type Language = 'pt' | 'en'
export type Route =
  { readonly page: 'home' } | { readonly page: 'project'; readonly id: ProjectId } | { readonly page: 'not-found' }

export const siteUrl = 'https://www.alefyxavier.com.br'
export const home: Route = { page: 'home' }

/** O português fica na raiz; o inglês, sob /en. Os dois são páginas indexáveis. */
const base = { pt: { home: '/', projects: '/projetos/' }, en: { home: '/en', projects: '/en/projects/' } }

export function pathFor(language: Language, route: Route): string {
  if (route.page === 'project') return base[language].projects + route.id
  return base[language].home
}

export function parsePath(pathname: string): { language: Language; route: Route } {
  const path = pathname.replace(/(.)\/+$/, '$1')
  const language: Language = path === '/en' || path.startsWith('/en/') ? 'en' : 'pt'
  if (path === base[language].home) return { language, route: home }
  const id = projectIds.find((item) => path === base[language].projects + item)
  return { language, route: id ? { page: 'project', id } : { page: 'not-found' } }
}

/** Todas as páginas geradas no build. */
export const allRoutes: readonly { language: Language; route: Route }[] = (['pt', 'en'] as const).flatMap(
  (language) => [
    { language, route: home },
    ...projectIds.map((id) => ({ language, route: { page: 'project', id } as const })),
  ],
)
