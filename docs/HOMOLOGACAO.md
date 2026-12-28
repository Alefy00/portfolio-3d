# Roteiro de homologação no iPhone 11

Cerca de 15 minutos, no aparelho real, com o Safari. As verificações automáticas usam o motor do Safari em um computador, e não o próprio Safari no iPhone.

Para abrir: use o endereço da prévia na Vercel. Antes disso, dá para testar na rede local. No computador, rode `npm run build:v2` e `npx vite preview --config vite.v2.config.js --host`, e abra no iPhone o endereço "Network" que aparecer. Os dois aparelhos precisam estar no mesmo Wi-Fi.

Marque cada item. Se algo falhar, anote a página, tire um print e siga.

## Página inicial

- [ ] Nome, frase e os dois botões aparecem na primeira tela, sem rolar.
- [ ] O monograma está nítido e nenhum texto encosta no plano índigo.
- [ ] Rolar até o fim é fluido, sem saltos nem rolagem lateral.
- [ ] Nas quatro faixas de projeto dá para entender as telas.
- [ ] Tocar em qualquer ponto de uma faixa abre o estudo certo.

## Menu

- [ ] O botão de menu abre a tela inteira, e o fundo não rola.
- [ ] Cada item leva à seção certa, sem o título ficar atrás do cabeçalho.
- [ ] O botão de fechar fica ao alcance e funciona.

## Estudos de caso (repita em pelo menos dois)

- [ ] Tocar em uma tela abre a imagem ampliada. Fechar volta ao mesmo ponto.
- [ ] A fileira de celulares desliza com o dedo.
- [ ] Voltar com o gesto da borda retorna à página inicial, na mesma altura.

## Idioma

- [ ] Trocar para EN muda a página sem voltar ao topo.
- [ ] Fechar a aba e abrir um link em português de um estudo mostra o português.

## Contato e currículo

- [ ] O currículo abre em PT e em EN, na versão correta.
- [ ] Tocar em um campo não aproxima a tela, e o teclado não cobre o botão de envio.
- [ ] Enviar vazio aponta os campos que faltam.
- [ ] Um envio real chega ao e-mail, com nome, endereço e mensagem corretos. **Faça só um.**
- [ ] LinkedIn abre o perfil certo.

## Acessibilidade e condições reais

- [ ] Em Ajustes, Acessibilidade, Movimento, ligue Reduzir Movimento: a página fica parada e completa.
- [ ] Aumente o texto em 150% pelo menu da barra de endereços: nada é cortado.
- [ ] Vire o aparelho: a página se ajusta.
- [ ] Arraste o monograma para o lado: ele gira, e arrastar para cima ainda rola a página.
- [ ] Com o VoiceOver ligado, percorra o topo e o formulário: cada controle tem um nome claro.
- [ ] Use 4G em vez do Wi-Fi: o texto aparece antes das imagens.

## No computador

- [ ] O monograma se forma a partir dos fragmentos e acompanha o ponteiro de leve.
- [ ] Ao rolar, a câmera atravessa o símbolo e o índigo abre a galeria, sem travar a rolagem.
- [ ] Cada projeto entra por um corte diferente e fica inteiro na tela, com o botão visível.
- [ ] No Safari do macOS, se houver acesso, repita o início e um estudo.
- [ ] Compartilhe o endereço em uma conversa privada: a imagem e o título aparecem.

**Resultado:** aprovado / aprovado com ajustes / reprovado. Data:
