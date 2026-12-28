# AX Digital Signature

Relatório da etapa de motion e assinatura visual da V2.

**Situação: encerrada.** O proprietário aprovou o visual em 28/12/2026 e autorizou a publicação. A direção artística descrita aqui é a versão aprovada: mudanças nela pedem nova aprovação. As ressalvas técnicas estão no fim do documento.

## O conceito

O monograma AX é feito de três traços na mesma inclinação, 2:1. Esse ângulo virou a regra de todo movimento da página: o que aparece, aparece por um corte nessa inclinação. O símbolo deixa de ser um enfeite no topo e passa a ser a ferramenta que abre as cenas.

A página conta uma história em quatro tempos:

1. **Formação.** Fragmentos soltos se juntam nas lâminas do monograma. As peças só formam o AX vistas de frente.
2. **Travessia.** Ao rolar, a câmera passa por dentro do símbolo. O índigo toma a tela e abre a galeria.
3. **Galeria.** Cada projeto ocupa uma sala inteira e entra por um corte próprio.
4. **Encerramento.** No contato, a mesma escultura volta e se recompõe.

## O que é experimental

| Elemento | Como funciona | Onde |
| --- | --- | --- |
| Escultura | Lâminas de metal em profundidades diferentes e um braço de vidro que refrata o que está atrás | [sculpture.ts](../v2/src/three/sculpture.ts) |
| Ambiente generativo | Os fragmentos em volta seguem um campo de ruído, a rolagem e o ponteiro | [sculpture.ts](../v2/src/three/sculpture.ts) |
| Quatro cortes | Braço, vértice, diagonal e três traços; um por projeto, sem repetir | [cuts.ts](../v2/src/motion/cuts.ts) |
| Salas | A sala fica presa enquanto a rolagem abre o corte e separa as telas em camadas | [gallery.ts](../v2/src/motion/gallery.ts) |
| Lente | Três lâminas de vidro que deslocam a arte conceitual do Rallyward | [Lens.tsx](../v2/src/components/Lens.tsx) |
| Tipografia cinética | Palavras cortadas nos títulos; em Sobre, o texto se preenche com a leitura | [KineticText.tsx](../v2/src/components/KineticText.tsx) |
| Microinterações | Botões preenchidos por um corte, atração leve do ponteiro, linha de progresso e menu em lâminas | [magnetic.ts](../v2/src/motion/magnetic.ts) |

## Tecnologia

Não entrou biblioteca nova. O projeto já usava React, Vite, Tailwind e Three.js, e eles bastaram.

- **Three.js puro**, em arquivo separado de 133 kB (gzip), baixado depois da página pronta.
- **Worker com `OffscreenCanvas`** para desenhar a cena fora da linha principal. Onde não há suporte, ela roda na página, como antes. Código em [stageCanvas.ts](../v2/src/three/stageCanvas.ts).
- **Módulo próprio de movimento**, cerca de 3 kB, no lugar do GSAP. O navegador rola; o código só lê a posição.
- **`position: sticky` e `clip-path`** para as salas, e **View Transitions** entre as páginas.

## Antes e depois

"Antes" é a V2 da etapa anterior, no commit `e141683`.

![Computador, 1440 × 900: antes à esquerda, depois à direita](motion/antes-depois-1440.webp)

![Computador, 1920 × 1080: antes à esquerda, depois à direita](motion/antes-depois-1920.webp)

![Tablet, 820 × 1180: antes à esquerda, depois à direita](motion/antes-depois-820.webp)

![Celular, 390 × 844: antes à esquerda, depois à direita](motion/antes-depois-390.webp)

Vídeos: [computador](motion/desktop.mp4) e [celular](motion/mobile.mp4). São gravações da página rodando no Chrome, com a rolagem feita por script.

## Computador e celular

No **computador**, a partir de 1024 × 616 px, a galeria usa as salas presas, o vidro com refração e a resposta ao ponteiro.

No **celular**, o desenho é outro, não uma versão encolhida:

- a escultura ocupa uma faixa própria, com menos lâminas e sem vidro, e gira quando arrastada para o lado;
- os projetos viram faixas de altura natural, sem prender a rolagem;
- a lente atravessa a imagem conforme a página rola, porque não há ponteiro.

Com **menos movimento** ligado no sistema, sem WebGL ou em aparelho fraco, a página mostra a imagem estática e todo o conteúdo. Sem JavaScript, o texto e os links continuam lá.

## Testes

| Verificação | Resultado |
| --- | --- |
| Chrome: rotas, oito larguras, teclado, axe, 3D, galeria, estabilidade, console | 933 de 933 |
| WebKit, o motor do Safari | 261 de 261 |
| Firefox | 266 de 266 |
| Contraste, rotas, formulário e paridade PT e EN | 23 de 23 |
| Lint, tipos e build de produção | sem erros |
| Build da V1 | continua funcionando |

Duas correções saíram dos testes. O foco pelo teclado podia parar com o campo de mensagem quase todo fora da tela. E a cena 3D segurava a página no celular; por isso ela foi para um worker.

## Desempenho

Lighthouse 12 na página inicial, em servidor local com gzip. "Antes" é a versão da etapa anterior.

| | Antes | Depois |
| --- | --- | --- |
| Computador, desempenho | 99 | 100 |
| Computador, tempo bloqueado | 96 ms | 0 ms |
| Computador, maior elemento visível (LCP) | 0,6 s | 0,5 s |
| Celular, desempenho (mediana) | 97 | 96 |
| Celular, desempenho (menor e maior) | 96 a 97 | 61 a 98 |
| Celular, LCP | 2,5 s | 2,4 s |
| Deslocamento de layout (CLS) | 0 | 0 |
| Acessibilidade, boas práticas e SEO | 100 | 100 |

A mediana do celular vem de 11 medições da versão nova, em português e inglês, e 5 da antiga, em português, todas na mesma máquina e no mesmo dia. Quatro das 11 ficaram entre 61 e 84: enquanto a placa de vídeo prepara a cena, o Chrome às vezes espera para desmontar a página anterior da aba. Os quatro estudos de caso ficaram com 100 no computador e entre 89 e 98 no celular.

A cena soma 133 kB ao carregamento, depois da página pronta. No celular esse download é novo, porque antes a cena não existia ali.

A página fica entre 56 e 60 quadros por segundo em 1440 × 900, em placa de vídeo integrada, e entre 54 e 60 em 414 × 896 com o processador quatro vezes mais lento. A memória fica estável após três idas e voltas pela página.

## Ressalvas técnicas

A aprovação foi dada com estes pontos em aberto:


- **Oscilação no celular.** No primeiro segundo, a preparação da cena disputa a placa de vídeo com a página. A mediana do Lighthouse é 96, mas houve medições de até 61.
- **Celular real.** O teste foi feito em emulação e no motor do Safari para computador. Falta abrir em um iPhone 11 físico.
- **Primeira sala.** Há um engasgo único, de cerca de 0,2 s, quando as imagens do primeiro projeto vão para a placa de vídeo.
- **Firefox.** O braço usa esmalte no lugar do vidro, porque o navegador não prepara a refração em segundo plano.
- **Janelas baixas.** Abaixo de 616 px de altura, o computador mostra os projetos em faixas, sem as salas.
