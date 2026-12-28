import type { Message } from './sendMessage'

export type MessageError = 'name' | 'email' | 'emailFormat' | 'message'
export type MessageErrors = Partial<Record<keyof Message, MessageError>>

export function validateMessage({ name, email, message }: Message): MessageErrors {
  const errors: MessageErrors = {}
  if (!name.trim()) errors.name = 'name'
  if (!email.trim()) errors.email = 'email'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = 'emailFormat'
  if (!message.trim()) errors.message = 'message'
  return errors
}
