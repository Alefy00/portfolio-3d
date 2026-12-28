import type { CSSProperties } from 'react'
import type { ProjectId } from '../data/projects'
import { useLanguage } from '../i18n/context'
import { Device } from './Device'
import { Picture } from './Picture'

interface ProjectStageProps {
  id: ProjectId
  eager?: boolean
}

/** Largura máxima da composição em alturas da sala, para ela caber inteira. */
const fit: Record<ProjectId, number> = { 'cortes-studio': 1.42, keenly: 1.24, seetable: 2, kaazy: 1.46 }

const wide = '(min-width: 64rem) 66vw, 100vw'
const phone = '(min-width: 48rem) 18rem, 60vw'
/** Janela no computador e aparelho no celular */
const adaptive = '(min-width: 64rem) 66vw, (min-width: 48rem) 100vw, 60vw'

/**
 * Composição de telas própria de cada produto. A mesma peça aparece na página
 * inicial e no topo do estudo, e o navegador anima uma até a outra.
 * Em telas pequenas entram as capturas de celular, que continuam legíveis.
 * As telas formam uma imagem só: um texto alternativo descreve o conjunto.
 */
export function ProjectStage({ id, eager }: ProjectStageProps) {
  const { t } = useLanguage()
  return (
    <div
      role="img"
      aria-label={t.projects.items[id].stageAlt}
      className="scene"
      style={{ viewTransitionName: `stage-${id}`, '--fit': fit[id] } as CSSProperties}
    >
      {stages[id](eager)}
    </div>
  )
}

const stages: Record<ProjectId, (eager?: boolean) => React.ReactNode> = {
  'cortes-studio': (eager) => (
    <div className="relative max-md:pb-[14%] md:pb-[6%] md:pl-[9%]">
      <Device kind="window" className="layer [--depth:0.2] [--from:9] max-md:ml-auto max-md:w-[86%]">
        <Picture capture="cortes-review" mobile="cortes-card" alt="" sizes={wide} eager={eager} />
      </Device>
      <div className="layer absolute bottom-0 left-0 w-[42%] [--depth:1] [--from:26] md:w-[23%]">
        <Device kind="phone">
          <Picture capture="cortes-short-1" alt="" sizes={phone} />
        </Device>
      </div>
    </div>
  ),
  keenly: (eager) => (
    <div className="relative max-md:pt-[16%] md:pb-[20%]">
      <Device kind="adaptive" className="layer w-[54%] [--depth:0.1] [--from:-8] md:w-[84%]">
        <Picture capture="keenly-overview" mobile="keenly-mobile" alt="" sizes={adaptive} eager={eager} />
      </Device>
      <div className="layer absolute right-0 w-[54%] [--depth:0.9] [--from:22] max-md:top-0 md:bottom-0 md:w-[64%]">
        <Device kind="adaptive">
          <Picture capture="keenly-lead" mobile="keenly-mobile-lead" alt="" sizes={adaptive} />
        </Device>
      </div>
    </div>
  ),
  seetable: (eager) => (
    <div className="mx-auto grid max-w-[58rem] grid-cols-3 items-end gap-[4%] max-md:-mx-[32%]">
      <Device kind="phone" className="layer [--depth:0.2] [--from:-16] [--turn:16]">
        <Picture capture="seetable-oliva" alt="" sizes={phone} />
      </Device>
      <Device kind="phone" className="layer mb-[14%] [--depth:1] [--from:0] [--rise:30]">
        <Picture capture="seetable-reels" alt="" sizes={phone} eager={eager} />
      </Device>
      <Device kind="phone" className="layer [--depth:0.2] [--from:16] [--turn:-16]">
        <Picture capture="seetable-noir" alt="" sizes={phone} />
      </Device>
    </div>
  ),
  kaazy: (eager) => (
    <div className="relative max-md:pt-[16%] md:pr-[7%] md:pb-[5%]">
      <Device kind="adaptive" className="layer w-[54%] [--depth:0.1] [--from:-10] md:w-full">
        <Picture capture="kaazy-discover" mobile="kaazy-mobile" alt="" sizes={adaptive} eager={eager} />
      </Device>
      <div className="layer absolute right-0 w-[54%] [--depth:1.2] [--from:20] max-md:top-0 md:bottom-0 md:w-[22%]">
        <Device kind="phone">
          <Picture capture="kaazy-mobile" mobile="kaazy-mobile-chat" alt="" sizes={phone} />
        </Device>
      </div>
    </div>
  ),
}
