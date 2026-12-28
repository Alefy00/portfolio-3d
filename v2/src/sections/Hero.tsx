import { useEffect, useRef } from 'react'
import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { KineticText } from '../components/KineticText'
import { SocialLink } from '../components/SocialLink'
import { profile } from '../data/profile'
import { useLanguage } from '../i18n/context'
import { keepTogether } from '../lib/keepTogether'
import { mountHeroScroll } from '../motion/heroScroll'
import { HeroVisual } from './HeroVisual'

const companies = ['Philips', 'Crosoften', 'Movely']

/**
 * O plano índigo é cortado na inclinação 2:1 do monograma. Ao rolar, o corte
 * varre o texto, a câmera atravessa o símbolo e o índigo toma a tela.
 * Com texto parado e sem script, a composição é a mesma, em repouso.
 */
export function Hero() {
  const { t, language } = useLanguage()
  const trackRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => mountHeroScroll(trackRef.current!, contentRef.current!), [])

  return (
    <section
      ref={trackRef}
      data-nav="home"
      aria-labelledby="hero-title"
      className="hero-track relative [--stage:clamp(15.5rem,38svh,24rem)]"
    >
      <div className="hero-view overflow-clip">
        <HeroVisual />
        <div ref={contentRef} className="pointer-events-none relative h-full *:pointer-events-auto">
          <Container className="pointer-events-none! relative *:pointer-events-auto lg:grid lg:min-h-[min(calc(100svh-var(--spacing-header)),58rem)] lg:content-between lg:gap-8 lg:pt-[clamp(2.5rem,9svh,6.5rem)] lg:pb-10">
            <div>
              {/* No celular, o nome abre o palco da escultura. */}
              <div className="hero-name h-(--stage) max-w-[54%] pt-6 sm:max-w-[50%] lg:h-auto lg:max-w-none lg:pt-0">
                <p className="text-title font-semibold">{profile.name}</p>
                <p className="mt-2 text-secondary sm:text-lg lg:max-w-[40rem]">{keepTogether(t.hero.role)}</p>
              </div>
              <h1
                id="hero-title"
                data-kinetic="load"
                className="relative mt-7 text-hero font-semibold text-balance lg:mt-[clamp(1.5rem,5svh,3.5rem)] lg:max-w-[10.5em]"
              >
                <KineticText>{t.hero.headline}</KineticText>
              </h1>
              <p className="relative mt-5 max-w-[33rem] text-lg text-pretty text-secondary lg:mt-7 lg:max-w-[29rem]">
                {keepTogether(t.hero.intro)}
              </p>
              <div className="relative mt-7 flex flex-wrap gap-3 max-sm:*:grow lg:mt-9 lg:w-fit">
                <Button href="#projects" data-magnetic="">
                  {t.hero.exploreProjects}
                </Button>
                {profile.resume && (
                  <Button
                    href={profile.resume[language]}
                    target="_blank"
                    rel="noopener"
                    variant="secondary"
                    data-magnetic=""
                  >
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
        </div>
      </div>
    </section>
  )
}
