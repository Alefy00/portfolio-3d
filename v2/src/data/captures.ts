import manifest from '../assets/captures/manifest.json'

const files = import.meta.glob<string>('../assets/captures/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
})

export type CaptureId = keyof typeof manifest

export interface Capture {
  readonly src: string
  readonly srcSet?: string
  readonly width: number
  readonly height: number
}

export function getCapture(id: CaptureId): Capture {
  const size: { width: number; height: number; small?: number } = manifest[id]
  const src = files[`../assets/captures/${id}.webp`]
  const small = files[`../assets/captures/${id}-sm.webp`]
  return {
    src,
    srcSet: size.small && small ? `${small} ${size.small}w, ${src} ${size.width}w` : undefined,
    width: size.width,
    height: size.height,
  }
}
