import { useEffect, useRef, useState, type FormEvent } from 'react'
import { profile } from '../data/profile'
import { useLanguage } from '../i18n/context'
import { sendMessage, type Message } from '../lib/sendMessage'
import { validateMessage, type MessageErrors } from '../lib/validateMessage'
import { Button } from './Button'

const empty: Message = { name: '', email: '', message: '' }
const fields = ['name', 'email', 'message'] as const

export function ContactForm() {
  const { t } = useLanguage()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState<MessageErrors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  // Trava síncrona: dois cliques seguidos não esperam o próximo render.
  const locked = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)
  const sentRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (status === 'sent') sentRef.current?.focus()
  }, [status])

  function change(field: keyof Message, value: string) {
    const next = { ...values, [field]: value }
    setValues(next)
    // Só revalida o que já foi apontado como erro: não corrige quem ainda está digitando.
    if (errors[field]) setErrors({ ...errors, [field]: validateMessage(next)[field] })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (locked.current) return
    const found = validateMessage(values)
    setErrors(found)
    const first = fields.find((field) => found[field])
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    // Campo invisível: só robôs preenchem. A resposta é a mesma, sem envio.
    const trap = new FormData(event.currentTarget).get('website')
    locked.current = true
    setStatus('sending')
    try {
      if (!trap)
        await sendMessage({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() })
      setValues(empty)
      setStatus('sent')
    } catch {
      setStatus('failed')
    } finally {
      locked.current = false
    }
  }

  if (status === 'sent')
    return (
      <div>
        <h3 ref={sentRef} tabIndex={-1} className="text-title font-semibold outline-none">
          {t.contact.sentTitle}
        </h3>
        <p className="mt-3 text-lg">{t.contact.sentText}</p>
        <Button variant="secondary" className="mt-7 max-sm:px-6" onClick={() => setStatus('idle')}>
          {t.contact.again}
        </Button>
      </div>
    )

  const labels = { name: t.contact.name, email: t.contact.email, message: t.contact.message }
  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-labelledby="contact-form-title" className="grid gap-5">
      <h3 id="contact-form-title" className="text-title font-semibold">
        {t.contact.formTitle}
      </h3>
      {fields.map((field) => {
        const error = errors[field]
        const shared = {
          id: `contact-${field}`,
          name: field,
          value: values[field],
          required: true,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': error ? `contact-${field}-error` : undefined,
          className:
            'mt-2 block w-full rounded-control border border-border-strong bg-surface-elevated px-4 py-3 text-primary aria-[invalid]:border-2 aria-[invalid]:border-error',
        }
        return (
          <div key={field}>
            <label htmlFor={shared.id} className="font-medium">
              {labels[field]}
            </label>
            {field === 'message' ? (
              <textarea {...shared} rows={5} maxLength={5000} onChange={(event) => change(field, event.target.value)} />
            ) : (
              <input
                {...shared}
                type={field === 'email' ? 'email' : 'text'}
                autoComplete={field}
                maxLength={200}
                onChange={(event) => change(field, event.target.value)}
              />
            )}
            {error && (
              <p id={`contact-${field}-error`} className="mt-2 text-sm font-medium text-error">
                {t.contact.errors[error]}
              </p>
            )}
          </div>
        )
      })}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div>
        <Button
          type="submit"
          aria-disabled={status === 'sending'}
          className="w-full sm:w-auto aria-disabled:opacity-70"
        >
          {status === 'sending' ? t.contact.sending : t.contact.send}
        </Button>
      </div>
      <p role="status" className="sr-only">
        {status === 'sending' ? t.contact.sending : ''}
      </p>
      <div role="alert">
        {status === 'failed' && (
          <p className="font-medium text-error">
            {t.contact.failed}{' '}
            <a href={`mailto:${profile.email}`} className="underline underline-offset-4">
              {profile.email}
            </a>
            .
          </p>
        )}
      </div>
    </form>
  )
}
