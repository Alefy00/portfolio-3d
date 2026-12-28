import { useEffect, useRef } from 'react'
import { ContactForm } from '../components/ContactForm'
import { Container } from '../components/Container'
import { KineticText } from '../components/KineticText'
import { TextLink } from '../components/TextLink'
import { profile } from '../data/profile'
import { useLanguage } from '../i18n/context'
import { canSend } from '../lib/sendMessage'
import { mountClosingScroll } from '../motion/closingScroll'
import { Poster } from './HeroVisual'

/**
 * Encerramento: os fragmentos voltam a formar o monograma ao lado do convite.
 * Canais e formulário vêm logo abaixo, sobre fundo calmo.
 */
export function Contact() {
  const { t, language } = useLanguage()
  const channels = [
    { name: 'LinkedIn', text: 'alefy-xavier', href: profile.linkedin },
    { name: 'GitHub', text: 'Alefy00', href: profile.github },
    ...(profile.resume ? [{ name: t.nav.resume, text: t.contact.resumeNote, href: profile.resume[language] }] : []),
  ]
  const stageRef = useRef<HTMLDivElement>(null)
  useEffect(() => mountClosingScroll(stageRef.current!), [])

  return (
    <section id="contact" data-nav="contact" data-surface="dark" aria-labelledby="contact-title">
      <div className="relative overflow-clip [--stage:clamp(15.5rem,38svh,24rem)]">
        <div
          ref={stageRef}
          aria-hidden="true"
          data-closing-stage
          className="signature-stage absolute inset-x-0 top-0 h-(--stage) touch-pan-y [--cut-x:0.78] lg:h-full lg:[--cut-x:0.86]"
        >
          <div data-plane className="plane slope" />
          <div className="mx-auto h-full max-w-page">
            <div className="relative h-full lg:mx-gutter">
              <div
                data-closing-art
                className="absolute top-0 right-[2%] aspect-square h-full lg:top-1/2 lg:right-[-3%] lg:h-[min(108%,46rem)] lg:-translate-y-1/2"
              >
                <Poster />
              </div>
            </div>
          </div>
        </div>
        <Container className="pointer-events-none relative flex flex-col justify-center pt-(--stage) pb-12 *:pointer-events-auto lg:min-h-[min(calc(100svh-var(--spacing-header)),48rem)] lg:py-section">
          <h2
            id="contact-title"
            data-reveal="words"
            className="mt-8 text-closing font-semibold text-balance lg:mt-0 lg:max-w-[6.5em] lg:max-xl:text-[calc(13.7vw-4.25rem)]"
          >
            <KineticText>{t.contact.title}</KineticText>
          </h2>
          <p className="mt-6 max-w-[30rem] text-lg text-secondary lg:max-w-[24rem] lg:max-xl:max-w-[19rem]">
            {canSend ? t.contact.intro : `${t.contact.unavailable} ${profile.email}.`}
          </p>
          <p className="mt-6 w-fit">
            <TextLink href={`mailto:${profile.email}`} className="text-title break-all">
              {profile.email}
            </TextLink>
          </p>
        </Container>
      </div>
      <Container className="grid gap-x-10 gap-y-12 pt-4 pb-16 lg:grid-cols-12 lg:pt-10 lg:pb-24">
        <ul className="lg:col-span-5">
          {channels.map(({ name, text, href }) => (
            <li key={name} data-reveal="rule" className="rule [--rule-at:0_0_auto]">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-20 items-center justify-between gap-6 transition-colors hover:text-accent"
              >
                <span className="text-title font-semibold transition-transform duration-300 ease-cut group-hover:translate-x-3">
                  {name}
                </span>
                <span className="text-right text-secondary underline-offset-4 group-hover:text-accent group-hover:underline">
                  {text}
                  <span className="sr-only"> ({t.nav.newTab})</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        {canSend && (
          <div
            data-surface="indigo"
            className="p-6 max-sm:-mx-gutter max-sm:px-gutter max-sm:py-10 sm:p-9 lg:col-span-6 lg:col-start-7 lg:p-12"
          >
            <ContactForm />
          </div>
        )}
      </Container>
    </section>
  )
}
