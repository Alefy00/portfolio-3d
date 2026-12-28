import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

interface Shared {
  variant?: 'primary' | 'secondary'
  children: ReactNode
}
type ButtonProps = Shared &
  (
    | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
    | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
  )

const base =
  'inline-flex min-h-12 items-center justify-center rounded-control px-6 text-base max-sm:px-3.5 font-medium transition-[background-position,color,border-color,translate] duration-300 ease-cut disabled:pointer-events-none disabled:opacity-45'

const variants = {
  primary: 'cut-fill bg-accent text-on-accent [--fill:var(--accent-hover)]',
  secondary: 'cut-fill border border-border-strong text-primary [--fill:var(--hover)]',
}

/** Renderiza <a> quando recebe href e <button> nos demais casos. */
export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`
  if (props.href !== undefined) return <a {...props} className={classes} />
  return <button type="button" {...props} className={classes} />
}
