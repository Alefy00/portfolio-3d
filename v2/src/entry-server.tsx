import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { renderHead } from './lib/head'
import { loadPage } from './lib/loadPage'
import { allRoutes, pathFor, siteUrl, type Language, type Route } from './lib/routes'

export { allRoutes, pathFor, siteUrl }

export async function render(language: Language, route: Route) {
  const page = await loadPage(route)
  return {
    lang: language === 'pt' ? 'pt-BR' : 'en-US',
    key: `${route.page}:${pathFor(language, route)}`,
    head: renderHead(language, route),
    html: renderToString(
      <StrictMode>
        <App language={language} route={route} page={page} />
      </StrictMode>,
    ),
  }
}
