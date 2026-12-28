import type { ReactNode } from 'react'

interface DeviceProps {
  /**
   * window: janela de computador. phone: aparelho com tela arredondada.
   * adaptive: aparelho em telas pequenas e janela a partir de 768 px.
   */
  kind: 'window' | 'phone' | 'adaptive'
  className?: string
  children: ReactNode
}

const frames = {
  window: ['rounded-panel ring-1 ring-border-strong/40', 'rounded-panel'],
  phone: ['rounded-[13cqw] bg-[#050608] p-[3cqw] ring-1 ring-white/15', 'rounded-[10.5cqw]'],
  adaptive: [
    'rounded-[13cqw] bg-[#050608] p-[3cqw] ring-1 ring-white/15 md:rounded-panel md:bg-transparent md:p-0 md:ring-border-strong/40',
    'rounded-[10.5cqw] md:rounded-panel',
  ],
}

/** Moldura das capturas reais. As medidas do celular acompanham a largura dele. */
export function Device({ kind, className = '', children }: DeviceProps) {
  const [frame, screen] = frames[kind]
  return (
    <div className={`[container-type:inline-size] ${className}`}>
      <div className={`shadow-device ${frame}`}>
        <div className={`overflow-hidden ${screen}`}>{children}</div>
      </div>
    </div>
  )
}
