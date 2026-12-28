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
  'inline-flex min-h-12 items-center justify-center rounded-control px-6 text-base max-sm:px-3.5 font-medium transition-colors disabled:pointer-events-none disabled:opacity-45'

const variants = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-border-strong text-primary hover:bg-hover',
}

/** Renderiza <a> quando recebe href e <button> nos demais casos. */
export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`
  if (props.href !== undefined) return <a {...props} className={classes} />
  return <button type="button" {...props} className={classes} />
}
