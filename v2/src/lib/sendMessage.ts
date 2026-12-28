export interface Message {
  name: string
  email: string
  message: string
}

// A chave pública do EmailJS é feita para o navegador. Nenhum segredo entra no bundle.
const service = import.meta.env.VITE_APP_EMAILJS_SERVICE_ID
const template = import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID
const publicKey = import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY

/** Sem as três variáveis, a página oferece o e-mail direto em vez do formulário. */
export const canSend = Boolean(service && template && publicKey)

const TIMEOUT_MS = 15000

export async function sendMessage(message: Message): Promise<void> {
  const { send } = await import('@emailjs/browser')
  let timer = 0
  const timeout = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => reject(new Error('Tempo esgotado')), TIMEOUT_MS)
  })
  try {
    await Promise.race([send(service!, template!, { ...message }, { publicKey }), timeout])
  } finally {
    clearTimeout(timer)
  }
}
