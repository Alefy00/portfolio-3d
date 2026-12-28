import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { SocialLink } from '../components/SocialLink'
import { profile } from '../data/profile'
import { useLanguage } from '../i18n/context'
import { keepTogether } from '../lib/keepTogether'
import { HeroVisual } from './HeroVisual'

const companies = ['Philips', 'Crosoften', 'Movely']

/**
 * O plano índigo é cortado na inclinação 2:1 do monograma. O texto vem primeiro
 * na leitura e nunca depende da imagem, que ocupa o plano à direita.
 */
export function Hero() {
  const { t, language } = useLanguage()
  return (
    <section data-nav="home" aria-labelledby="hero-title" className="relative overflow-clip">
      <div
        data-plane
        aria-hidden="true"
        className="slope absolute inset-y-0 left-[79%] hidden w-full lg:block xl:left-[75%] 2xl:left-[72%]"
      />
      <Container className="relative lg:grid lg:min-h-[min(calc(100svh-var(--spacing-header)),58rem)] lg:content-between lg:gap-10 lg:pt-[clamp(2.5rem,9svh,6.5rem)] lg:pb-10">
        <div>
          {/* No celular, nome e monograma dividem a primeira linha. */}
          <div className="relative -mx-gutter grid min-h-[11.5rem] grid-cols-[minmax(0,1fr)_42%] items-center overflow-clip px-gutter lg:static lg:mx-0 lg:block lg:min-h-0 lg:overflow-visible lg:px-0">
            <div
              data-plane
              aria-hidden="true"
              className="slope absolute inset-y-0 left-[80%] w-full min-[23rem]:left-[76%] lg:hidden"
            />
            <div>
              <p className="text-title font-semibold">{profile.name}</p>
              <p className="mt-2 max-w-[32rem] text-secondary sm:text-lg lg:max-w-[40rem]">
                {keepTogether(t.hero.role)}
              </p>
            </div>
            <div className="relative -mr-gutter ml-auto w-[13rem] max-w-[118%] translate-x-[7%] lg:absolute lg:top-1/2 lg:-right-[max(0px,(100vw-var(--container-page))/3)] lg:mr-0 lg:w-[min(54%,52rem)] lg:max-w-none lg:translate-x-[10%] lg:-translate-y-1/2 xl:w-[min(57%,52rem)] xl:translate-x-[7%]">
              <HeroVisual />
            </div>
          </div>
          <h1
            id="hero-title"
            className="relative mt-7 text-hero font-semibold text-balance lg:max-w-[11em] lg:mt-[clamp(1.75rem,5svh,3.5rem)]"
          >
            {t.hero.headline}
          </h1>
          <p className="relative mt-5 max-w-[33rem] text-lg text-pretty text-secondary lg:mt-7 lg:max-w-[29rem]">
            {keepTogether(t.hero.intro)}
          </p>
          <div className="relative mt-7 flex flex-wrap gap-3 max-sm:*:grow lg:mt-9">
            <Button href="#projects">{t.hero.exploreProjects}</Button>
            {profile.resume && (
              <Button href={profile.resume[language]} target="_blank" rel="noopener" variant="secondary">
                {t.hero.resume}
                <span className="sr-only"> ({t.nav.newTab})</span>
              </Button>
            )}
          </div>
        </div>
        <div className="relative mt-9 flex flex-wrap items-center gap-x-8 gap-y-1 pb-8 lg:mt-0 lg:max-w-[42%] lg:pb-0">
          <p className="mb-2 w-full text-secondary">
            {t.hero.companies}: <span className="font-medium text-primary">{companies.join(', ')}</span>
          </p>
          <SocialLink network="linkedin" label="LinkedIn" href={profile.linkedin} />
          <SocialLink network="github" label="GitHub" href={profile.github} />
        </div>
      </Container>
    </section>
  )
}
