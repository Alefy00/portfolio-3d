# Portfólio de Alefy Xavier

Site publicado: https://www.alefyxavier.com.br/

O repositório tem duas versões. A V1 fica em `src/` e a V2, em `v2/`. A V2 é a versão atual do projeto: React 19, TypeScript, Vite e Tailwind CSS 4, com HTML gerado no build para cada página, em português e inglês. A V1 permanece até a V2 estar estável em produção.

Requer Node 22. Instale com `npm ci`.

| Comando | V1 | V2 |
| --- | --- | --- |
| Desenvolvimento | `npm run dev` | `npm run dev:v2` (porta 5174) |
| Build | `npm run build` | `npm run build:v2` |
| Abrir o build | `npm run preview` | `npm run preview:v2` (porta 4174) |

Outros comandos da V2:

- `npm run test:v2`: contraste das cores, rotas, validação do formulário e paridade entre PT e EN.
- `npm run check:v2`: valida o build no Google Chrome, em todas as rotas e em oito larguras. Com `-- --browser=firefox` ou `-- --browser=webkit`, usa os outros motores. Nenhuma mensagem real é enviada.
- `npm run brand`: gera logos e favicons.
- `npm run og`: gera as imagens de compartilhamento.
- `npm run poster`: gera a imagem estática do hero a partir da cena 3D.

O formulário de contato usa as variáveis `VITE_APP_EMAILJS_SERVICE_ID`, `VITE_APP_EMAILJS_TEMPLATE_ID` e `VITE_APP_EMAILJS_PUBLIC_KEY`, no `.env` da raiz. Sem elas, a página mostra o e-mail direto no lugar do formulário.

Documentação: [design system](docs/DESIGN_SYSTEM.md), [guia da marca](docs/BRAND_GUIDE.md), [motion e assinatura visual](docs/MOTION.md), [publicação e retorno](docs/DEPLOY.md) e [encerramento da V2](docs/ENCERRAMENTO.md).
