import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { MonogramId } from '../brand/geometry'
import { BrandLogo, Monogram } from '../components/BrandLogo'
import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { IconButton } from '../components/IconButton'
import { Navigation } from '../components/Navigation'
import { ProjectStage } from '../components/ProjectStage'
import { SectionHeading } from '../components/SectionHeading'
import { SocialLink } from '../components/SocialLink'
import { profile } from '../data/profile'
import { projectIds, projects } from '../data/projects'
import { HeroVisual } from '../sections/HeroVisual'
import { contrast } from './contrast'

const icons = import.meta.glob<string>('../../brand/icon-*.png', { eager: true, import: 'default', query: '?url' })
const sizes = [16, 24, 32, 48, 128]

const marks: { id: MonogramId; name: string; text: string }[] = [
  {
    id: 'diagonal',
    name: 'Diagonal comum (símbolo oficial)',
    text: 'A perna direita do A é a diagonal do X. O braço inferior do X faz a travessa do A. É a mais encorpada em 16 px e a única que continua sendo uma peça contínua com um só destaque.',
  },
  {
    id: 'traces',
    name: 'Três traços',
    text: 'Três barras separadas pelo mesmo vão. O X aparece inteiro em índigo, passando por trás do A. Mais leve e elegante em tamanho grande; os traços afinam abaixo de 24 px.',
  },
  {
    id: 'block',
    name: 'Bloco',
    text: 'O X é o vazio recortado e o A é a massa embaixo dele. Tem a silhueta mais compacta e funciona como selo, mas a leitura das letras pede mais atenção.',
  },
]

const palette = [
  ['Obsidiana', '#0B0D10', 'bg-obsidian'],
  ['Grafite', '#15181D', 'bg-graphite'],
  ['Cinza', '#A4AAB5', 'bg-gray'],
  ['Gelo', '#F4F5F7', 'bg-ice'],
  ['Índigo', '#8D9EFF', 'bg-indigo'],
]

const tokenNames = [
  'surface', 'surface-elevated', 'text-primary', 'text-secondary', 'text-muted', 'border',
  'border-strong', 'accent', 'accent-hover', 'hover', 'focus', 'success', 'warning', 'error',
]

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border py-14">
      <h2 className="mb-8 text-title font-semibold">{title}</h2>
      {children}
    </section>
  )
}

const surfaceNames = { dark: 'Superfície escura', light: 'Superfície clara', indigo: 'Superfície índigo' }

function Tokens({ surface }: { surface: keyof typeof surfaceNames }) {
  const ref = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  useLayoutEffect(() => {
    const style = getComputedStyle(ref.current!)
    setValues(
      Object.fromEntries(['background', ...tokenNames].map((n) => [n, style.getPropertyValue(`--${n}`).trim()])),
    )
  }, [])
  return (
    <div ref={ref} data-surface={surface} className="p-6">
      <h3 className="mb-4 font-medium">
        {surfaceNames[surface]}, background {values.background}
      </h3>
      <ul className="grid gap-x-6 sm:grid-cols-2">
        {tokenNames.map((name) => (
          <li key={name} className="flex items-center gap-3 border-b border-border py-2 text-sm">
            <span className="size-7 rounded-tag border border-border" style={{ background: `var(--${name})` }} />
            <span className="grow">{name}</span>
            <span className="text-secondary tabular-nums">
              {values[name]}
              {values[name] && `, ${contrast(values[name], values.background).toFixed(1)}:1`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Controls() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button>Primário</Button>
      <Button variant="secondary">Secundário</Button>
      <Button disabled>Desabilitado</Button>
      <Button className="bg-accent-hover">Hover</Button>
      <Button className="outline-2 outline-offset-3 outline-focus">Foco</Button>
      <IconButton label="Exemplo de botão de ícone">
        <svg viewBox="0 0 24 24" className="size-6 stroke-current" strokeWidth="2" aria-hidden="true">
          <path d="M4 8.5h16M4 15.5h16" />
        </svg>
      </IconButton>
      <SocialLink network="github" label="GitHub" href={profile.github} />
      <SocialLink network="linkedin" label="LinkedIn" href={profile.linkedin} />
    </div>
  )
}

export function Showcase() {
  return (
    <main>
      <Container className="py-14">
        <h1 className="text-heading font-semibold">Showcase da identidade AX</h1>
        <p className="mt-4 mb-14 max-w-text text-lg text-secondary">
          Página interna de consulta. Existe apenas no servidor de desenvolvimento e fica fora do build.
        </p>

        <Block title="Variações do monograma">
          <div className="grid gap-12">
            {marks.map((mark) => (
              <article key={mark.id} className="grid gap-6 lg:grid-cols-12 lg:gap-8">
                <div className="grid grid-cols-3 lg:col-span-8">
                  <div className="grid aspect-square place-items-center bg-surface p-[18%]">
                    <Monogram variant={mark.id} className="w-full" />
                  </div>
                  <div data-surface="light" className="grid aspect-square place-items-center p-[18%]">
                    <Monogram variant={mark.id} className="w-full" />
                  </div>
                  <div className="grid aspect-square place-items-center bg-indigo p-[18%] text-obsidian">
                    <Monogram variant={mark.id} mono className="w-full" />
                  </div>
                </div>
                <div className="lg:col-span-4">
                  <h3 className="text-lg font-semibold">{mark.name}</h3>
                  <p className="mt-2 text-secondary">{mark.text}</p>
                  <div className="mt-6 flex items-end gap-5">
                    {sizes.map((size) => (
                      <div key={size} className="text-center text-sm text-muted">
                        <div style={{ width: size }} className="mx-auto mb-2 text-primary">
                          <Monogram variant={mark.id} className="w-full" />
                        </div>
                        {size}
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Block>

        <Block title="Logo horizontal">
          <div className="grid md:grid-cols-3">
            <div className="grid place-items-center bg-surface py-14">
              <BrandLogo />
            </div>
            <div data-surface="light" className="grid place-items-center py-14">
              <BrandLogo />
            </div>
            <div className="grid place-items-center bg-indigo py-14 text-obsidian">
              <BrandLogo mono />
            </div>
          </div>
        </Block>

        <Block title="Favicon">
          <div className="grid md:grid-cols-2">
            {(['dark', 'light'] as const).map((surface) => (
              <div key={surface} data-surface={surface} className="flex flex-wrap items-end gap-6 p-8">
                {sizes.map((size) => (
                  <figure key={size} className="text-center text-sm text-secondary">
                    <img src={icons[`../../brand/icon-${size}.png`]} width={size} height={size} alt="" className="mx-auto mb-2" />
                    <figcaption>{size} px</figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-end gap-8">
            <figure className="text-sm text-secondary">
              <img src="/apple-touch-icon.png" width={120} height={120} alt="" className="mb-2 rounded-[27px]" />
              <figcaption>Apple Touch Icon, 180 px</figcaption>
            </figure>
            <figure className="text-sm text-secondary">
              <img src="/og/home.png" width={480} height={252} alt="" className="mb-2 border border-border" />
              <figcaption>Compartilhamento social, 1200 × 630</figcaption>
            </figure>
          </div>
        </Block>

        <Block title="Paleta">
          <ul className="grid grid-cols-2 sm:grid-cols-5">
            {palette.map(([name, hex, background]) => (
              <li key={hex} className="text-sm">
                <div className={`h-28 ${background} border-y border-border`} />
                <p className="mt-3 font-medium">{name}</p>
                <p className="text-secondary">{hex}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10 mb-4 max-w-text text-secondary">
            Tokens semânticos. A razão indica o contraste contra o background de cada superfície.
          </p>
          <div className="grid border border-border lg:grid-cols-2">
            <Tokens surface="dark" />
            <Tokens surface="light" />
            <Tokens surface="indigo" />
          </div>
        </Block>

        <Block title="Tipografia: Geist">
          <div className="grid gap-8">
            <p className="text-display font-semibold">Display, 36 a 72 px</p>
            <p className="text-heading font-semibold">Heading, 32 a 56 px</p>
            <p className="text-title font-semibold">Title, 24 a 32 px</p>
            <p className="max-w-text text-lg">Large, 19 px. Descrições e textos de abertura com linhas de até 34 rem.</p>
            <p className="max-w-text">Base, 16 px. Corpo do texto: ação, coração, informação, já, você, português.</p>
            <p className="max-w-text text-sm text-secondary">Small, 14 px. Tags, notas e legendas.</p>
          </div>
        </Block>

        <Block title="Botões, links e estados">
          <p className="mb-6 max-w-text text-secondary">Passe o mouse e use Tab para testar os estados reais.</p>
          <div className="grid border border-border">
            <div data-surface="dark" className="p-8">
              <Controls />
            </div>
            <div data-surface="light" className="p-8">
              <Controls />
            </div>
          </div>
          <div className="mt-8 flex gap-6">
            <span className="text-success">Sucesso</span>
            <span className="text-warning">Alerta</span>
            <span className="text-error">Erro</span>
          </div>
        </Block>

        <Block title="Navegação">
          <div className="h-96 border border-border">
            <Navigation />
          </div>
        </Block>

        <Block title="Elemento gráfico do hero">
          <div className="mx-auto max-w-[36rem]">
            <HeroVisual />
          </div>
        </Block>
      </Container>

      {projectIds.map((id) => (
        <div key={id} data-surface={projects[id].surface} className="overflow-x-clip py-section">
          <Container className="grid gap-12">
            <SectionHeading id={`showcase-${id}`} title={projects[id].name} intro="Paleta e composição de telas do produto." />
            <Controls />
            <ProjectStage id={id} />
          </Container>
        </div>
      ))}
    </main>
  )
}
