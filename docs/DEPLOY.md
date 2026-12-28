# Publicação e retorno

A V2 é publicada em https://www.alefyxavier.com.br a partir da `main`. Este documento descreve como ela substituiu a V1 e como voltar atrás.

## Como a hospedagem escolhe a versão

O projeto na Vercel publica a branch `main` e gera uma prévia para qualquer outra branch enviada. As configurações do projeto são as da V1. Um `vercel.json` na raiz do repositório vale mais do que elas, e só para o deploy que o contém:

| Raiz do repositório | O que é publicado |
| --- | --- |
| Sem `vercel.json` | V1 (`npm run build`, pasta `dist`) |
| Com `vercel.json` | V2 (`npm run build:v2`, pasta `dist-v2`) |

Assim, nenhuma configuração da Vercel, do domínio ou do DNS precisa mudar.

A fonte da configuração é [`v2/hosting/vercel.json`](../v2/hosting/vercel.json). A cópia na raiz é a que a Vercel usa: mude as duas juntas. O preview local (`npm run preview:v2`) lê o mesmo arquivo e responde com os mesmos cabeçalhos, redirecionamentos e página 404.

## O que a configuração define

- **Build:** `npm ci` e `npm run build:v2`, com Node 22.
- **Endereços:** sem `.html` e sem barra no final. Endereço inexistente recebe `404.html` com status 404.
- **Redirecionamentos:** `/projetos` e `/en/projects` levam à seção da página inicial. O endereço antigo do currículo, `/images/Alefy.pdf`, leva ao atual.
- **Cache:** um ano para `/assets`, cujos nomes mudam a cada versão. O resto é revalidado.
- **Segurança:** política de conteúdo (CSP), `nosniff`, bloqueio de `iframe`, `Referrer-Policy` e `Permissions-Policy`.

A CSP só aceita scripts do próprio site e o trecho embutido em `v2/index.html`, identificado por um hash. **Se esse trecho mudar, atualize o hash** em `vercel.json`: `npm run check:v2` falha e mostra o valor correto. A única conexão externa liberada é `api.emailjs.com`. Na prévia, a barra de comentários da Vercel é bloqueada pela CSP, sem efeito no site.

## Variáveis de ambiente

`VITE_APP_EMAILJS_SERVICE_ID`, `VITE_APP_EMAILJS_TEMPLATE_ID` e `VITE_APP_EMAILJS_PUBLIC_KEY`. São identificadores públicos: o EmailJS os usa no navegador, e eles aparecem no JavaScript do site. A chave privada do EmailJS nunca deve ser usada aqui.

A V1 já usa as mesmas três em produção. Para testar o formulário na prévia, marque também o ambiente Preview nas três. Sem elas, o build funciona e a página mostra o e-mail direto no lugar do formulário.

## Prévia

1. Envie a branch, ou publique uma cópia limpa pela CLI: `vercel deploy`, sem `--prod`.
2. Abra o endereço gerado pela Vercel. Prévias exigem login na conta dona do projeto e não são indexadas.
3. Confira o build, os cabeçalhos, a página 404 e o [roteiro de homologação](HOMOLOGACAO.md).

## Produção

1. Confira a lista de arquivos e o histórico da branch: o repositório é público.
2. Faça o merge na `main` com commit de merge (`git merge --no-ff`). Facilita desfazer tudo de uma vez. O push da `main` publica sozinho.
3. Confira em produção: as dez páginas, `/nada` com status 404, `/sitemap.xml`, `/robots.txt`, os currículos e um envio do formulário. Não consulte o domínio em sequência por script: a proteção automática da Vercel passa a responder 403 para o seu IP por algum tempo.
4. Envie o sitemap no Google Search Console e valide a imagem de compartilhamento no LinkedIn Post Inspector.

## Retorno à V1

**Imediato, sem novo build.** Na Vercel, abra Deployments, escolha o deploy de produção anterior e use **Instant Rollback**. Leva segundos. Dois cuidados:

- No plano Hobby só é possível voltar ao deploy de produção **imediatamente anterior**. Depois de um segundo deploy da V2, esse caminho leva à V2 anterior, e não à V1.
- Depois do retorno, a Vercel deixa de publicar a `main` sozinha. Para retomar, promova um deploy.

**Definitivo, a qualquer momento.** Desfaça o merge:

```bash
git switch main && git pull
git revert -m 1 <commit-do-merge>
git push
```

Sem o `vercel.json` na raiz, a Vercel volta a publicar a V1. O build da V1 foi conferido: gera arquivos idênticos aos de antes da V2.

## Consolidação do repositório

As duas versões convivem até a V2 estar estável em produção. Depois disso, em um commit separado:

1. Remova `src/`, `public/`, `index.html` e `vite.config.js`.
2. Remova as dependências usadas só pela V1: `@gsap/react`, `gsap`, `@react-three/drei`, `@react-three/fiber`, `@react-three/postprocessing` e `react-responsive`.
3. Renomeie os comandos `dev:v2`, `build:v2`, `preview:v2`, `test:v2` e `check:v2` para `dev`, `build`, `preview`, `test` e `check`, e ajuste o `buildCommand` do `vercel.json`.
4. Mantenha a pasta `v2/` ou mova seu conteúdo para a raiz. Nesse caso, atualize os caminhos em `vite.v2.config.js`, `scripts/` e `eslint.config.js`.

A partir daí, o retorno à V1 passa a ser só pelo histórico do Git. Antes de remover, crie a marca `git tag v1-final` no último commit da V1.
