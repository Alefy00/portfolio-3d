import type { CSSProperties } from 'react'
import type { Evidence } from '../content/types'
import { useLanguage } from '../i18n/context'

/** Barras na proporção do valor medido; cada linha tem a própria unidade. */
export function Comparison({ items }: { items: NonNullable<Evidence['comparisons']> }) {
  const { t } = useLanguage()
  return (
    <dl className="grid gap-10">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-lg font-medium">{item.label}</dt>
          {[
            { name: t.caseStudy.before, text: item.beforeText, share: 100, tone: 'bg-border-strong/50' },
            {
              name: t.caseStudy.after,
              text: item.afterText,
              share: (item.after / item.before) * 100,
              tone: 'bg-accent',
            },
          ].map((bar) => (
            <dd key={bar.name} className="mt-3 grid grid-cols-[4.5rem_1fr_5rem] items-center gap-3 text-secondary">
              <span className="text-sm">{bar.name}</span>
              <span
                aria-hidden="true"
                className={`grow-x block h-3 w-(--share) ${bar.tone}`}
                style={{ '--share': `${bar.share}%` } as CSSProperties}
              />
              <span className="text-right font-medium text-primary tabular-nums">{bar.text}</span>
            </dd>
          ))}
        </div>
      ))}
    </dl>
  )
}
