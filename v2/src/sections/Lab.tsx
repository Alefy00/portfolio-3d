import { Container } from '../components/Container'
import { KineticText } from '../components/KineticText'
import { Lens } from '../components/Lens'
import { Picture } from '../components/Picture'
import { useLanguage } from '../i18n/context'

/** Experimento em andamento, depois da trajetória profissional para não interrompê-la. */
export function Lab() {
  const { t } = useLanguage()
  const art = (alt: string) => (
    <Picture
      capture="rallyward-concept"
      alt={alt}
      sizes="(min-width: 64rem) 50vw, 100vw"
      className="h-full object-cover object-[50%_60%]"
    />
  )
  return (
    <section data-nav="about" data-surface="light" aria-labelledby="lab-title">
      <Container className="grid gap-9 py-16 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-24">
        <figure className="lg:col-span-6">
          <div data-reveal="arm">
            <Lens art={art('')}>{art(t.lab.alt)}</Lens>
          </div>
          <figcaption className="mt-3 text-sm text-secondary">{t.lab.caption}</figcaption>
        </figure>
        <div className="lg:col-span-5 lg:col-start-8">
          <h2 id="lab-title" data-reveal="words" className="text-heading font-semibold text-balance">
            <KineticText>{t.lab.title}</KineticText>
          </h2>
          <p className="mt-5 text-lg">{t.lab.text}</p>
          <p className="mt-4 text-secondary">{t.lab.systems}</p>
          <p className="mt-6 font-medium">{t.lab.status}</p>
        </div>
      </Container>
    </section>
  )
}
