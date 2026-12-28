import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { loadPage } from './lib/loadPage'
import { parsePath, pathFor } from './lib/routes'
import './styles/index.css'

/**
 * Função, e não await no topo do módulo: os arquivos de página importam a entrada,
 * e a entrada esperaria por eles para sempre.
 */
async function start() {
  const { language, route } = parsePath(location.pathname)
  const root = document.getElementById('root')!
  const page = await loadPage(route)
  const app = (
    <StrictMode>
      <App language={language} route={route} page={page} />
    </StrictMode>
  )
  // O HTML estático só serve quando foi gerado para este endereço. A página 404,
  // por exemplo, é uma só e pode ter sido entregue para um endereço em inglês.
  if (root.dataset.page === `${route.page}:${pathFor(language, route)}`) hydrateRoot(root, app)
  else {
    root.replaceChildren()
    createRoot(root).render(app)
  }
}

void start()
