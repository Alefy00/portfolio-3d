import { ContactForm } from '../components/ContactForm'
import { Container } from '../components/Container'
import { TextLink } from '../components/TextLink'
import { profile } from '../data/profile'
import { useLanguage } from '../i18n/context'
import { canSend } from '../lib/sendMessage'

/** Convite e canais sobre o fundo escuro; o formulário é o único bloco em índigo. */
export function Contact() {
  const { t, language } = useLanguage()
  const channels = [
    { name: 'LinkedIn', text: 'alefy-xavier', href: profile.linkedin },
    { name: 'GitHub', text: 'Alefy00', href: profile.github },
    ...(profile.resume ? [{ name: t.nav.resume, text: t.contact.resumeNote, href: profile.resume[language] }] : []),
  ]
  return (
    <section id="contact" data-nav="contact" data-surface="dark" aria-labelledby="contact-title">
      <Container className="grid gap-x-10 gap-y-14 pt-section pb-16 lg:grid-cols-12 lg:pb-24">
        <div className="flex flex-col lg:col-span-6">
          <h2 id="contact-title" className="text-hero font-semibold text-balance">
            {t.contact.title}
          </h2>
          <p className="mt-6 max-w-[30rem] text-lg text-secondary">
            {canSend ? t.contact.intro : `${t.contact.unavailable} ${profile.email}.`}
          </p>
          <p className="mt-8 lg:mb-10">
            <TextLink href={`mailto:${profile.email}`} className="text-title break-all">
              {profile.email}
            </TextLink>
          </p>
          <ul className="mt-10 max-w-[30rem] border-t border-border lg:mt-auto">
            {channels.map(({ name, text, href }) => (
              <li key={name} className="border-b border-border">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-14 items-center justify-between gap-6 transition-colors hover:text-accent"
                >
                  <span className="font-medium">{name}</span>
                  <span className="text-right text-secondary underline-offset-4 group-hover:text-accent group-hover:underline">
                    {text}
                    <span className="sr-only"> ({t.nav.newTab})</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        {canSend && (
          <div
            data-surface="indigo"
            className="p-6 max-sm:-mx-gutter max-sm:px-gutter max-sm:py-10 sm:p-9 lg:col-span-6 lg:p-12"
          >
            <ContactForm />
          </div>
        )}
      </Container>
    </section>
  )
}
