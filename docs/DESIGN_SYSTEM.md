# Design system da V2

Tokens em [`v2/src/styles/tokens.css`](../v2/src/styles/tokens.css), integrados ao Tailwind CSS 4 por `@theme`. Para ver tudo renderizado, rode `npm run dev:v2` e abra `http://localhost:5174/showcase.html`.

## Princípios

1. **Um destaque por tela.** No hero é o monograma em lâminas sobre o plano índigo; nos projetos, a tela do produto. O resto fica quieto.
2. **Cada produto traz a própria cor.** A faixa e o estudo de um projeto usam a paleta dele. O índigo da marca volta nas seções sobre o Alefy.
3. **Superfícies alternadas, não cards.** A troca de fundo separa as seções sem caixas nem sombras.
4. **Nada fictício.** Um link só existe se tiver destino, e uma tela só aparece se veio do produto. Arte conceitual é identificada como arte.

## Cores

Paleta oficial: Obsidiana `#0B0D10`, Grafite `#15181D`, Cinza `#A4AAB5`, Gelo `#F4F5F7`, Índigo `#8D9EFF`.

Use os tokens semânticos. Eles mudam sozinhos dentro de `[data-surface="light"]`.

| Token | Escura | Clara | Classe |
| --- | --- | --- | --- |
| background | `#0B0D10` | `#F4F5F7` | `bg-background` |
| surface | `#15181D` | `#FFFFFF` | `bg-surface` |
| surface-elevated | `#1D2127` | `#FFFFFF` | `bg-surface-elevated` |
| text-primary | `#F4F5F7` | `#0B0D10` | `text-primary` |
| text-secondary | `#A4AAB5` | `#4A505B` | `text-secondary` |
| text-muted | `#858C98` | `#5F6673` | `text-muted` |
| border | `#262B33` | `#D5D8DE` | `border-border` |
| border-strong | `#6B7280` | `#7D8490` | `border-border-strong` |
| accent | `#8D9EFF` | `#4353C4` | `bg-accent`, `text-accent` |
| accent-hover | `#A9B6FF` | `#3342AB` | `bg-accent-hover` |
| on-accent | `#0B0D10` | `#FFFFFF` | `text-on-accent` |
| hover | `#1D2127` | `#E6E8EC` | `bg-hover` |
| focus | `#8D9EFF` | `#4353C4` | `outline-focus` |
| success | `#5FD3A0` | `#126B45` | `text-success` |
| warning | `#F2C46D` | `#8A5A00` | `text-warning` |
| error | `#FF8E8E` | `#B3303A` | `text-error` |

O índigo oficial não tem contraste suficiente sobre Gelo, por isso a superfície clara usa um índigo mais escuro. `npm run test:v2` confere os pares: 4,5:1 para textos e 3:1 para foco e bordas de controles.

### Superfícies

Cada superfície define todos os tokens acima. Basta `data-surface` no elemento.

| Superfície | Fundo | Destaque | Onde |
| --- | --- | --- | --- |
| `dark` | `#0B0D10` | `#8D9EFF` | Header, hero, experiência, especialidades, contato, arquitetura e footer |
| `light` | `#F4F5F7` | `#4353C4` | Abertura dos projetos, sobre, laboratório e texto dos estudos |
| `indigo` | `#8D9EFF` | `#0B0D10` | Formulário de contato e o bloco de performance em especialidades |
| `cortes` | `#0F1115` | `#B9FF48` | Cortes Studio |
| `keenly` | `#E4DBEB` | `#3A2348` | Keenly |
| `seetable` | `#15100D` | `#F0833E` | Seetable |
| `kaazy` | `#4634EC` | `#FFFFFF` | Kaazy |

As cores dos projetos foram tiradas da interface de cada produto e ajustadas para o contraste mínimo.

## Tipografia

**Geist**, variável, hospedada no projeto (30 kB, licença OFL).

| Fonte | Avaliação com a headline real |
| --- | --- |
| **Geist** | Escolhida. Terminais retos combinam com o monograma e o peso 600 segura títulos grandes. |
| Inter | Legível, mas mais larga e muito comum em interfaces. Arquivo de 49 kB. |
| Manrope | A mais leve (24 kB). Curvas mais suaves contrastam com o símbolo anguloso. |

Não há fonte monoespaçada: nenhum conteúdo precisa dela.

| Classe | Tamanho | Uso |
| --- | --- | --- |
| `text-hero` | 38 a 80 px | Frase do hero, só ela |
| `text-display` | 36 a 72 px | Nome do projeto no estudo, frase do Sobre e título do Contato |
| `text-heading` | 32 a 56 px | Título de seção e nome de projeto |
| `text-title` | 24 a 32 px | Frase do projeto e subtítulos |
| `text-lg` | 19 px | Descrições de abertura |
| `text-base` | 16 px | Corpo |
| `text-sm` | 14 px | Tags, notas e legendas |

Os tamanhos fluidos usam `clamp()`. Limite blocos de texto com `max-w-text` (34 rem).

## Espaço e estrutura

- **Base:** 4 px (`--spacing`).
- **Fluidos:** `px-gutter` (20 a 56 px) nas laterais, `py-section` (72 a 120 px) entre seções e `py-band` (60 a 96 px) nas faixas de projeto.
- **Breakpoints:** `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1440.
- **Container:** 1440 px no máximo.
- **Raios:** `rounded-tag` 3 px, `rounded-control` 6 px, `rounded-panel` 10 px. A moldura de celular acompanha a largura do aparelho.
- **Sangria:** `bleed-r` e `bleed-l` levam a tela do projeto até a borda da janela.
- **Corte:** `slope` desenha o plano índigo na inclinação 2:1 do monograma.
- **Sombra:** `shadow-device`, só nas molduras de tela.

## Estados e acessibilidade

- **Foco:** contorno de 2 px com afastamento de 3 px, só com teclado (`:focus-visible`).
- **Hover:** muda cor ou sublinhado. Nos projetos, a composição de telas aproxima de leve.
- **Desabilitado:** opacidade de 45% e sem interação.
- **Área de toque:** 44 × 44 px no mínimo.
- **Seção ativa:** texto primário e linha índigo, com `aria-current`.
- **Títulos:** um `h1` por página, sem pular níveis.

## Motion

A linguagem completa está em [MOTION.md](MOTION.md). O essencial:

- Transições de interface: 160 a 320 ms. Cortes: `--ease-cut`, `cubic-bezier(0.7, 0, 0.1, 1)`.
- Toda entrada é um corte na inclinação 2:1 do monograma, com um tipo por contexto. Texto corrido não é animado.
- A rolagem é sempre a do navegador. O código só lê a posição e a amortece (`v2/src/motion/scroll.ts`).
- O conteúdo só é escondido por script, e só abaixo da janela: sem JavaScript, tudo aparece.
- Com `prefers-reduced-motion`, nada disso acontece: o 3D não carrega, as salas viram uma página comum e a rolagem é imediata.
- Entre páginas: o navegador faz a transição (`@view-transition`) por um corte, e a composição do projeto continua da página inicial para o estudo.

A V2 não usa GSAP: CSS e cerca de 3 kB de código próprio cobrem o que existe hoje.

## Cena 3D

A imagem estática está sempre na página e é um render da própria escultura. O 3D entra por cima quando o aparelho comporta:

- sem preferência por menos movimento e sem economia de dados;
- pelo menos 4 núcleos e 4 GB de memória, quando o navegador informa;
- WebGL disponível com aceleração.

| | Computador com ponteiro | Toque e telas menores |
| --- | --- | --- |
| Lâminas | 9 | 6 |
| Fragmentos | 1.500 | 420 |
| Braço | vidro com refração | esmalte |
| Área desenhada | hero inteiro | só a faixa da escultura |
| Densidade de pixels | até 1,5 | até 1,5 |

O Three.js fica em um arquivo separado (133 kB com gzip), baixado depois do carregamento, e a cena é desenhada em um worker: compilar e renderizar não disputa com toque e rolagem. Sem `OffscreenCanvas`, a mesma cena roda na página. A cena mede o próprio ritmo: reduz a densidade, troca o vidro por esmalte e, se ainda assim faltar fôlego, sai e devolve a imagem. Para quando sai da tela ou quando a aba fica oculta. Há uma só tela gráfica na página: ela muda do hero para o encerramento.

Foi usado Three.js puro em vez de React Three Fiber porque a cena é uma peça só, controlada pela rolagem; assim o arquivo fica menor.

## Retrato

Fica só na seção Sobre ([Portrait.tsx](../v2/src/components/Portrait.tsx)).

- **Imagem:** preto e branco, com o mesmo ajuste de tom na foto inteira. Sem retoque.
- **Forma:** no computador, 4:5, encostado no topo da seção. No tablet e no celular, 1:1 e mais perto do rosto; no celular, ele sai pela borda direita. O único recorte é o canto inferior, em 2:1.
- **Movimento:** três lâminas em índigo abrem na inclinação do monograma e a foto entra logo atrás. Depois, uma deriva de 5% da altura acompanha a rolagem. A foto nunca é esticada.
- **Menos movimento:** a foto aparece parada.

Para trocar a foto: `node scripts/build-portrait.mjs <arquivo>`. O original não entra no repositório, e a saída não leva metadados. Ajuste os recortes no script e o texto alternativo em `v2/src/i18n`.

## Componentes

Todos em [`v2/src/components/`](../v2/src/components/).

| Componente | Observações |
| --- | --- |
| `Button` | `variant`: `primary` ou `secondary`. Vira link quando recebe `href`. |
| `IconButton` | `label` é obrigatório. |
| `BrandLogo`, `Monogram` | `mono` usa uma cor só. `Monogram` aceita `variant`. |
| `Navigation` | Lê as seções de `sections.ts`. No celular, o menu ocupa a tela, trava a rolagem e fecha com Esc, com a escolha de um item ou com a saída do foco. Nos estudos, marca Projetos. |
| `LanguageSwitcher` | PT e EN com `aria-pressed`. |
| `SectionHeading` | Título e texto de abertura opcional. |
| `Container` | Largura máxima e margens laterais. |
| `ProjectStage` | Composição de telas própria de cada projeto, na página inicial, no estudo e no próximo projeto. |
| `Device` | Moldura `window`, `phone` ou `adaptive` (celular em telas pequenas, janela a partir de 768 px). |
| `Picture` | Captura com dimensões reservadas e duas larguras de arquivo. `mobile` troca a captura em telas pequenas. |
| `Enlarge` | Abre a captura em tamanho maior, em um `<dialog>` nativo. Sem JavaScript, é um link para a imagem. |
| `ChapterNav` | Índice do estudo de caso, fixo a partir de 1024 px, com o capítulo atual marcado. |
| `ChapterMedia` | Telas de um capítulo: `window`, `phones`, `shorts`, ou `card` e `phone` ao lado do texto. |
| `Architecture` | Etapas do sistema ligadas em sequência, com o que sustenta todas elas na base. |
| `Comparison` | Barras de antes e depois na mesma escala. Quando a fonte só informa a variação, mostra só a proporção. |
| `ContactForm` | Validação, envio, sucesso e falha. Bloqueia envios repetidos. |
| `TextLink` | Link de texto com área de toque de 44 px. |
| `Footer` | Marca, direitos e volta ao topo. |
| `SocialLink` | Ícone e texto, abre em nova aba com aviso para leitores de tela. |

## Página inicial

Na ordem: hero, projetos, experiência com os indicadores de cada empresa, sobre e formação, especialidades, laboratório e contato. Sobre, especialidades e laboratório acendem o mesmo item do menu.

## Idioma

O endereço define o idioma. A troca acontece no lugar, sem perder a posição nem o que foi digitado, e a escolha fica salva. Só a página inicial em português leva quem escolheu inglês para `/en`, e só quando a pessoa chega de fora do site. Um link direto para um estudo de caso nunca é redirecionado.

## Tarefas comuns

- **Trocar uma captura:** substitua o arquivo em `v2/src/assets/captures/` e a medida em `manifest.json`. A versão `-sm` é a do celular.
- **Editar um estudo de caso:** `v2/src/content/<projeto>.ts`, com PT e EN no mesmo arquivo.
- **Trocar ou ocultar o currículo:** `resume` em `v2/src/data/profile.ts`. Com `null`, os links somem do header, do menu, do hero e do contato.
- **Adicionar a foto:** `photo` no mesmo arquivo. Com `null`, a seção Sobre usa a composição sem foto.
- **Mudar os indicadores de uma empresa:** `v2/src/data/experience.ts`. O número entra como variação em pontos percentuais.
- **Adicionar uma seção ao menu:** `navSections`, em `v2/src/data/sections.ts`.
- **Editar textos:** `v2/src/i18n/pt.ts` e `en.ts`. O TypeScript acusa chaves faltando.
- **Depois de mudar capturas ou cores de projeto:** `npm run og`.
