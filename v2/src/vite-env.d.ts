/// <reference types="vite/client" />

declare const __BUILD_YEAR__: number

interface ImportMetaEnv {
  readonly VITE_APP_EMAILJS_SERVICE_ID?: string
  readonly VITE_APP_EMAILJS_TEMPLATE_ID?: string
  readonly VITE_APP_EMAILJS_PUBLIC_KEY?: string
}
