import type { ComponentPropsWithRef, ReactNode } from 'react'

interface IconButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'aria-label'> {
  /** Nome acessível, obrigatório porque o botão só tem ícone */
  label: string
  children: ReactNode
}

export function IconButton({ label, className = '', ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      {...props}
      aria-label={label}
      className={`inline-flex size-11 items-center justify-center rounded-control text-primary transition-colors hover:bg-hover disabled:pointer-events-none disabled:opacity-45 ${className}`}
    />
  )
}
