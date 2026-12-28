# Guia da marca AX

Status: a **Diagonal comum** é o símbolo definitivo da marca, aplicado em todo o portfólio.

## Conceito

O monograma parte de uma coincidência geométrica: a perna direita do A é também a diagonal descendente do X. Bastam três traços para as duas letras.

- **A**: perna esquerda, diagonal comum e o braço inferior do X, que faz o papel da travessa.
- **X**: a diagonal comum e o traço que sobe da base até o topo direito.
- **Espaço negativo**: um vão separa o braço superior do resto. É ele que faz o A se ler também como X, com ou sem cor.

## Construção

| Regra | Valor |
| --- | --- |
| Módulo | 64 unidades de largura |
| Inclinação | 2:1, duas unidades de altura para cada uma de largura |
| Traço (medido na horizontal) | 12 unidades |
| Vão do braço superior (na horizontal) | 4 unidades |
| Proporção do símbolo | 64 × 52 |

A geometria fica em um único arquivo, [`v2/src/brand/geometry.ts`](../v2/src/brand/geometry.ts). Site, cena 3D e arquivos exportados leem dele. Depois de alterá-lo, rode `npm run brand` e `npm run poster`.

## Variações estudadas

As três usam o mesmo módulo e a mesma inclinação. Só a primeira é usada no site; as outras ficam como registro do estudo.

| Variação | Ideia | Ponto forte | Ponto fraco |
| --- | --- | --- | --- |
| **Diagonal comum** (oficial) | Uma peça contínua e um braço em destaque | Melhor leitura em 16 px, funciona em uma cor | O X depende do vão para ser percebido |
| **Três traços** | Barras separadas, X inteiro em índigo | Leve e elegante em tamanho grande | Traços finos abaixo de 24 px |
| **Bloco** | X recortado no bloco, A como massa | Silhueta compacta, serve de selo | Leitura das letras menos imediata |

A Diagonal comum foi escolhida por ser a mais legível em tamanhos pequenos e por não depender de cor.

Para trocar o padrão, altere `primaryMonogram` em `geometry.ts` e rode `npm run brand`. A cena 3D espera um símbolo com uma peça base e uma peça de destaque; Três traços e Bloco exigem um pequeno ajuste em `monogramScene.ts`.

## Arquivos

Em [`v2/brand/`](../v2/brand/), sempre em quatro versões de cor:

| Sufixo | Uso |
| --- | --- |
| `-dark` | Sobre fundo escuro |
| `-light` | Sobre fundo claro |
| `-mono-ice` | Uma cor, clara |
| `-mono-obsidian` | Uma cor, escura |

- `monogram-diagonal-*`, `monogram-traces-*`, `monogram-block-*`: símbolos.
- `logo-horizontal-*`: símbolo e nome. O texto está em curvas e não depende de fonte instalada.
- `icon-16` a `icon-128.png`: ícone em cada tamanho validado.

Em [`v2/public/`](../v2/public/): `favicon.svg`, `favicon.ico` (16, 24, 32 e 48 px), `apple-touch-icon.png` (180 px) e as imagens de compartilhamento em `og/` (1200 × 630), uma por página, geradas por `npm run og`.

## O plano índigo

A inclinação 2:1 do símbolo também corta o plano índigo do hero e da imagem de compartilhamento da página inicial. O plano é a única forma grande da marca além do próprio monograma.

- Corte sempre na inclinação do símbolo, com a classe `slope`.
- Um plano por tela, sempre à direita, com o monograma 3D apoiado nele.
- Nenhum texto cruza o corte.

## O monograma em 3D

É o símbolo extrudado em lâminas e iluminado pela esquerda, com a sombra projetada no plano.

| Parte | Cor |
| --- | --- |
| Face da peça principal | Gelo |
| Lâminas da peça principal | metal azulado, `#8A93AD` |
| Braço superior | vidro índigo; esmalte `#5A70F5` onde não há refração |
| Sombra | `#10196B`, 50% |

O braço é mais escuro que o índigo da marca para se destacar do plano. A cena fica em [`v2/src/three/sculpture.ts`](../v2/src/three/sculpture.ts); depois de alterá-la, rode `npm run poster` e `npm run og`.

## Uso

- **Área de respiro:** pelo menos a largura de um traço (12/64 da largura do símbolo) em todos os lados.
- **Tamanho mínimo:** 16 px de largura para o símbolo, 96 px para o logo horizontal.
- **Tamanhos pequenos:** os ícones de 16 e 24 px têm margem menor, para que o vão continue visível.
- **Cor do destaque:** índigo `#8D9EFF` sobre fundo escuro e `#4353C4` sobre fundo claro.

Não faça:

- gradiente, brilho ou contorno no símbolo;
- rotação, inclinação ou mudança de proporção;
- versão colorida sobre foto ou sobre índigo (use a versão de uma cor);
- fechamento do vão entre a peça principal e o braço.
