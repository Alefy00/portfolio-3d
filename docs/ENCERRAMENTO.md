# Encerramento da V2

**Situação: encerrada e publicada.** Em 28/12/2026 o proprietário aprovou a versão inteira: fotografia, textos, Motion & Signature e currículos em português e inglês. Ela está em https://www.alefyxavier.com.br desde o merge `f4e8f7f`. Mudanças de texto, foto ou direção artística pedem nova aprovação.

## O que entrou na versão final

- Retrato na seção Sobre, com revelação em lâminas ([design system](DESIGN_SYSTEM.md)).
- Textos finais de Início, Sobre e Contato, nos dois idiomas.
- Currículos em PT e EN com "desde 2023" e sem telefone no texto, nos links e nos metadados.
- Correção de um erro no console quando a cena 3D era descartada ainda em preparação, em navegadores que a desenham fora do worker.

## Validação

No build publicado, antes do push:

| Verificação | Resultado |
| --- | --- |
| Chrome | 977 de 977 |
| WebKit, o motor do Safari | 305 de 305 |
| Firefox | 310 de 310 |
| Testes de conteúdo | 23 de 23 |
| Lint, tipos e build | sem erros |

No deploy de produção: cena 3D, galeria, estudos de caso, foto, textos, troca de idioma, menus, currículos e página 404 funcionam, sem erros no console. O formulário foi testado com o envio interceptado: nenhuma mensagem real saiu.

Lighthouse 12 no deploy de produção, uma medição por linha:

| Página | Desempenho | Acessibilidade, boas práticas e SEO | LCP | CLS |
| --- | --- | --- | --- | --- |
| Início PT, celular | 99 | 100 | 1,8 s | 0 |
| Início PT, computador | 99 | 100 | 0,5 s | 0,069 |
| Início EN, celular | 99 | 100 | 1,8 s | 0 |
| Início EN, computador | 100 | 100 | 0,4 s | 0 |

## Ressalvas técnicas

Além das registradas em [motion e assinatura visual](MOTION.md#ressalvas-técnicas):

- **iPhone.** Falta o [roteiro em um iPhone 11 físico](HOMOLOGACAO.md), que inclui um envio real do formulário.
- **Título em português.** No computador, a troca da fonte provisória pela definitiva pode mudar a quebra do título e deslocar a página (CLS de 0,069, dentro do limite de 0,1).
- **Testes sob carga.** Algumas verificações medem tempo. Rode o Chrome sozinho: com outros navegadores ao mesmo tempo, podem surgir falhas que não se repetem.
- **Selo nos currículos.** Os PDFs trazem um selo de procedência (Content Credentials) do programa que os gerou. A assinatura não corresponde mais ao arquivo, porque o telefone foi removido depois.
- **Histórico público.** O telefone ainda aparece em commits antigos da V1 na `main`. Retirá-lo exige reescrever o histórico, o que não foi autorizado.
- **V1 no repositório.** O código da V1 continua em `src/`. A remoção está descrita em [publicação e retorno](DEPLOY.md#consolidação-do-repositório).
