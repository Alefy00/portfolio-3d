import { Container } from '../components/Container'
import { Picture } from '../components/Picture'
import { useLanguage } from '../i18n/context'

/** Experimento em andamento, depois da trajetória profissional para não interrompê-la. */
export function Lab() {
  const { t } = useLanguage()
  return (
    <section data-nav="about" data-surface="light" aria-labelledby="lab-title">
      <Container className="grid gap-9 py-16 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-24">
        <figure className="lg:col-span-6">
          <div className="aspect-[4/3] overflow-hidden">
            <Picture
              capture="rallyward-concept"
              alt={t.lab.alt}
              sizes="(min-width: 64rem) 46vw, 100vw"
              className="h-full object-cover object-[50%_60%]"
            />
          </div>
          <figcaption className="mt-3 text-sm text-secondary">{t.lab.caption}</figcaption>
        </figure>
        <div className="lg:col-span-5 lg:col-start-8">
          <h2 id="lab-title" className="text-heading font-semibold text-balance">
            {t.lab.title}
          </h2>
          <p className="mt-5 text-lg">{t.lab.text}</p>
          <p className="mt-4 text-secondary">{t.lab.systems}</p>
          <p className="mt-6 font-medium">{t.lab.status}</p>
        </div>
      </Container>
    </section>
  )
}
