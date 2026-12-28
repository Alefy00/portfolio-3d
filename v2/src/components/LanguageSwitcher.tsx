import { useLanguage, type Language } from '../i18n/context'

const options: readonly { id: Language; short: string; name: string; lang: string }[] = [
  { id: 'pt', short: 'PT', name: 'português', lang: 'pt-BR' },
  { id: 'en', short: 'EN', name: 'English', lang: 'en' },
]

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage()
  return (
    <div role="group" aria-label={t.nav.language} className="flex md:-mr-3">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          lang={option.lang}
          aria-label={`${option.short}, ${option.name}`}
          aria-pressed={language === option.id}
          onClick={() => setLanguage(option.id)}
          className="group grid size-11 place-items-center text-sm font-medium text-muted transition-colors hover:text-primary aria-pressed:text-primary"
        >
          <span className="border-b-2 border-transparent py-0.5 group-aria-pressed:border-accent">{option.short}</span>
        </button>
      ))}
    </div>
  )
}
