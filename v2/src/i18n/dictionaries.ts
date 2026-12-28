import type { Language } from '../lib/routes'
import { en } from './en'
import { pt, type Dictionary } from './pt'

export const dictionaries: Record<Language, Dictionary> = { pt, en }
