import type { ProjectId } from '../data/projects'
import { useLanguage } from '../i18n/context'
import { Device } from './Device'
import { Picture } from './Picture'

interface ProjectStageProps {
  id: ProjectId
  eager?: boolean
}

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
    <div role="img" aria-label={t.projects.items[id].stageAlt} style={{ viewTransitionName: `stage-${id}` }}>
      {stages[id](eager)}
    </div>
  )
}

const stages: Record<ProjectId, (eager?: boolean) => React.ReactNode> = {
  'cortes-studio': (eager) => (
    <div className="relative max-md:pb-[14%] md:pb-[6%] md:pl-[9%]">
      <Device kind="window" className="max-md:ml-auto max-md:w-[86%]">
        <Picture capture="cortes-review" mobile="cortes-card" alt="" sizes={wide} eager={eager} />
      </Device>
      <div className="drift absolute bottom-0 left-0 w-[42%] md:w-[23%]">
        <Device kind="phone">
          <Picture capture="cortes-short-1" alt="" sizes={phone} />
        </Device>
      </div>
    </div>
  ),
  keenly: (eager) => (
    <div className="relative max-md:pt-[16%] md:pb-[20%]">
      <Device kind="adaptive" className="w-[54%] md:w-[84%]">
        <Picture capture="keenly-overview" mobile="keenly-mobile" alt="" sizes={adaptive} eager={eager} />
      </Device>
      <div className="drift absolute right-0 w-[54%] max-md:top-0 md:bottom-0 md:w-[64%]">
        <Device kind="adaptive">
          <Picture capture="keenly-lead" mobile="keenly-mobile-lead" alt="" sizes={adaptive} />
        </Device>
      </div>
    </div>
  ),
  seetable: (eager) => (
    <div className="mx-auto grid max-w-[58rem] grid-cols-3 items-end gap-[4%] max-md:-mx-[32%]">
      <Device kind="phone" className="drift">
        <Picture capture="seetable-oliva" alt="" sizes={phone} />
      </Device>
      <Device kind="phone" className="mb-[14%]">
        <Picture capture="seetable-reels" alt="" sizes={phone} eager={eager} />
      </Device>
      <Device kind="phone" className="drift">
        <Picture capture="seetable-noir" alt="" sizes={phone} />
      </Device>
    </div>
  ),
  kaazy: (eager) => (
    <div className="relative max-md:pt-[16%] md:pr-[7%] md:pb-[5%]">
      <Device kind="adaptive" className="w-[54%] md:w-full">
        <Picture capture="kaazy-discover" mobile="kaazy-mobile" alt="" sizes={adaptive} eager={eager} />
      </Device>
      <div className="drift absolute right-0 w-[54%] max-md:top-0 md:bottom-0 md:w-[22%]">
        <Device kind="phone">
          <Picture capture="kaazy-mobile" mobile="kaazy-mobile-chat" alt="" sizes={phone} />
        </Device>
      </div>
    </div>
  ),
}
