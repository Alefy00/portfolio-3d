import { trackScroll } from './scroll'
import { motionState } from './state'

/** O encerramento reconstrói o símbolo enquanto entra na janela. */
export function mountClosingScroll(stage: HTMLElement): () => void {
  return trackScroll(
    stage,
    ({ top, view }) => [top - view * 0.9, top - view * 0.12],
    (p) => (motionState.closing = p),
    { lag: 160 },
  )
}
