import { getCapture, type CaptureId } from '../data/captures'

interface PictureProps {
  capture: CaptureId
  /** Captura usada em telas pequenas, quando a de computador ficaria ilegível */
  mobile?: CaptureId
  alt: string
  sizes: string
  /** Imagem do topo da página: carrega com prioridade */
  eager?: boolean
  className?: string
}

/** Captura com dimensões reservadas. Os arquivos vêm em até duas larguras. */
export function Picture({ capture, mobile, alt, sizes, eager = false, className = '' }: PictureProps) {
  const image = getCapture(capture)
  const small = mobile && getCapture(mobile)
  const img = (
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={image.srcSet ? sizes : undefined}
      width={image.width}
      height={image.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={`h-auto w-full ${className}`}
    />
  )
  if (!small) return img
  return (
    <picture>
      <source
        media="(max-width: 47.99rem)"
        srcSet={small.srcSet ?? small.src}
        sizes={small.srcSet ? sizes : undefined}
        width={small.width}
        height={small.height}
      />
      {img}
    </picture>
  )
}
