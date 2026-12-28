import squareLarge from '../assets/portrait/square-780.avif'
import squareLargeWebp from '../assets/portrait/square-780.webp'
import square from '../assets/portrait/square-480.avif'
import squareWebp from '../assets/portrait/square-480.webp'
import tallLarge from '../assets/portrait/tall-800.avif'
import tallLargeWebp from '../assets/portrait/tall-800.webp'
import tall from '../assets/portrait/tall-440.avif'
import tallWebp from '../assets/portrait/tall-440.webp'

const wide = '(min-width: 64rem)'
const wideSizes = 'min(32vw, 26.5rem)'
const narrowSizes = '(min-width: 40rem) 46vw, 88vw'

/**
 * Retrato editorial: 4:5 no computador, 1:1 e mais próximo no celular e no tablet.
 * Os arquivos saem de scripts/build-portrait.mjs. A entrada e a deriva ficam no CSS.
 */
export function Portrait({ alt }: { alt: string }) {
  return (
    <figure data-reveal="portrait" className="portrait">
      <div data-surface="indigo" className="portrait-ink" />
      <div className="portrait-photo">
        <picture>
          <source media={wide} type="image/avif" sizes={wideSizes} srcSet={`${tall} 440w, ${tallLarge} 800w`} />
          <source media={wide} type="image/webp" sizes={wideSizes} srcSet={`${tallWebp} 440w, ${tallLargeWebp} 800w`} />
          <source type="image/avif" sizes={narrowSizes} srcSet={`${square} 480w, ${squareLarge} 780w`} />
          <img
            src={squareLargeWebp}
            srcSet={`${squareWebp} 480w, ${squareLargeWebp} 780w`}
            sizes={narrowSizes}
            width={780}
            height={780}
            alt={alt}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>
    </figure>
  )
}
