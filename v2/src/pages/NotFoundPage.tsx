import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { TextLink } from '../components/TextLink'
import { projectIds, projects } from '../data/projects'
import { useHref, useLanguage } from '../i18n/context'
import { home } from '../lib/routes'

export function NotFoundPage() {
  const { t } = useLanguage()
  const href = useHref()
  return (
    <Container className="grid min-h-[70svh] content-center py-section">
      <h1 className="text-display font-semibold">{t.notFound.title}</h1>
      <p className="mt-6 max-w-text text-lg text-secondary">{t.notFound.text}</p>
      <div className="mt-9">
        <Button href={href.page(home)}>{t.notFound.action}</Button>
      </div>
      <ul className="mt-10 flex flex-wrap gap-x-8">
        {projectIds.map((id) => (
          <li key={id}>
            <TextLink href={href.page({ page: 'project', id })}>{projects[id].name}</TextLink>
          </li>
        ))}
      </ul>
    </Container>
  )
}
