import type { ReactNode } from 'react'
import type { Route } from './routes'

/** Carrega o código e o conteúdo da rota antes de desenhar: sem telas de espera. */
export async function loadPage(route: Route): Promise<ReactNode> {
  if (route.page === 'project') {
    const [{ ProjectPage }, { loadCaseStudy }] = await Promise.all([
      import('../pages/ProjectPage'),
      import('../content/types'),
    ])
    const { content } = await loadCaseStudy[route.id]()
    return <ProjectPage id={route.id} content={content} />
  }
  if (route.page === 'home') {
    const { HomePage } = await import('../pages/HomePage')
    return <HomePage />
  }
  const { NotFoundPage } = await import('../pages/NotFoundPage')
  return <NotFoundPage />
}
