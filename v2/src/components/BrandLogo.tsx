import { monograms, toPath, type MonogramId, type PieceRole } from '../brand/geometry'

interface MonogramProps {
  variant?: MonogramId
  /** Uma cor só, herdada de currentColor */
  mono?: boolean
  className?: string
}

const fills: Record<PieceRole, string> = {
  base: 'fill-current',
  accent: 'fill-accent',
  field: 'fill-border-strong/40',
}

/** Símbolo sem nome acessível: quem o usa deve fornecer o texto. */
export function Monogram({ variant = 'diagonal', mono = false, className }: MonogramProps) {
  const mark = monograms[variant]
  return (
    <svg viewBox={`0 0 ${mark.width} ${mark.height}`} className={className} aria-hidden="true">
      {mark.pieces.map((piece) => {
        const d = toPath(piece.points)
        return <path key={d} d={d} className={mono ? 'fill-current' : fills[piece.role]} />
      })}
    </svg>
  )
}

/** Lockup horizontal: símbolo + nome. */
export function BrandLogo({ mono, className = '' }: { mono?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Monogram mono={mono} className="h-6 w-auto" />
      <span className="text-lg font-[560] tracking-[-0.025em] whitespace-nowrap">Alefy Xavier</span>
    </span>
  )
}
