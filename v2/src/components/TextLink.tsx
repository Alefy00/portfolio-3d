import type { AnchorHTMLAttributes } from 'react'

export function TextLink({ className = '', ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...props}
      className={`inline-flex min-h-11 items-center font-medium text-accent underline decoration-1 underline-offset-[0.35em] transition-[text-underline-offset,color] hover:text-accent-hover hover:underline-offset-[0.5em] ${className}`}
    />
  )
}
