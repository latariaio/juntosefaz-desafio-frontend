# Loja Digital (front-end)

Front-end do desafio Fullstack Pleno da Juntos Se Faz: loja de produtos digitais com carrinho e pagamento com Pix ou cartão em ambiente de testes.

Vue 3, TypeScript, Tailwind CSS e shadcn-vue.

## Loja no ar

A loja publicada é uma **demonstração**: nenhum valor é cobrado, nada é enviado e o simulador de pagamento fica ligado, para dar para concluir uma compra de teste.

| O quê | Link |
| --- | --- |
| Loja | https://demo.juntosefazdesafio.mtths.com.br |
| API | https://demo-api.juntosefazdesafio.mtths.com.br |
| Documentação da API (Swagger) | https://demo-api.juntosefazdesafio.mtths.com.br/api/docs/ |

## Telas

- Vitrine com busca e categorias
- Página do produto
- Carrinho e checkout com nome e e-mail
- Pagamento por Pix (QR Code e copia e cola), cartão de crédito ou débito, atualizado sozinho até aprovar, recusar ou cancelar
- Troca da forma de pagamento e nova tentativa depois de uma recusa

## Como rodar

Requisitos:

- **Node.js 22.22.2 ou superior** da linha 22 (o CI usa a 22), ou 24.15+. O `jsdom`, usado nos testes, não aceita versões anteriores.
- A API do projeto em `http://localhost:3000`.

```bash
cp -n .env.example .env
npm install
npm run dev
```

A loja abre em `http://localhost:5173`. O Vite repassa `/api` para o backend; para outro endereço, use `API_PROXY=http://host:porta npm run dev`.

`VITE_ENABLE_SIMULATOR=true` mostra os botões que aprovam, recusam ou cancelam o pagamento (**mock**, o Pix e o cartão do sandbox não cobram nada).

### Cartão

O gateway não recebe dados de cartão. O número, o nome, a validade e o CVV são validados só no navegador e não são enviados nem guardados: a API recebe a bandeira e os 4 últimos dígitos. Use o cartão fictício oferecido na tela, nunca um de verdade.

## Portas

| Porta | Quem usa | Se estiver ocupada |
| --- | --- | --- |
| 5173 | Loja (`npm run dev`) | O Vite usa a próxima livre (5174, 5175...) e mostra o endereço no terminal |
| 3000 | API | Suba a API em outra porta e use `API_PROXY=http://localhost:3001 npm run dev` |
| 5173 | Loja pelo Docker Compose | No repositório do backend, use `WEB_PORT=5174 docker compose --profile web up --build` |

No Docker Compose, o banco usa a porta 5433 e a API a 3000 (mude com `API_PORT`).

## Alertas do `npm install`

O `npm install` mostra avisos de pacotes descontinuados (`deep-diff` e versões antigas do `glob`) e, em 29/12/2026, o `npm audit` apontava 17 vulnerabilidades (7 moderadas e 10 altas).

- Elas estão em ferramentas de desenvolvimento, principalmente nas dependências da CLI do `shadcn-vue` (`vue-metamorph`, `stylus`, `zod`).
- Esses pacotes não fazem parte do código enviado ao navegador: a imagem Docker final tem só os arquivos gerados pelo build e o nginx.
- Várias ainda não têm correção publicada. Não use `npm audit fix --force`, que troca versões de forma incompatível.

## Testes e build

```bash
npm test
npm run build
```

## O que a API precisa oferecer

| Método | Rota | Uso |
| --- | --- | --- |
| GET | /api/products e /api/products/:slug | Vitrine e produto |
| POST | /api/orders | Cria o pedido com `product_slugs`, `customer_name` e `customer_email` |
| GET | /api/orders/:id | Estado do pedido, com `items` (`slug`, `name`, `price_cents`) |
| POST | /api/payments | Cria o pagamento por Pix ou cartão (cabeçalho `Idempotency-Key`) |
| POST | /api/simulator/payments/:id | Mock: `approve`, `decline` ou `cancel` |

A busca e as categorias vêm da API. A capa e a lista "O que você recebe" são dados de exemplo em `src/lib/catalog.ts`, porque a API não os fornece.

## Publicar no Cloudflare Workers

A loja é publicada como arquivos estáticos (`wrangler.jsonc`), e a API fica em outro servidor. O build gera o `_headers` com os cabeçalhos de segurança.

O workflow `Deploy` roda depois que o CI da `main` passa. Enquanto a configuração abaixo não existir, ele é pulado.

**No Cloudflare**

1. Copie o ID da conta (Account ID).
2. Crie um token de API com o modelo "Edit Cloudflare Workers".

**No GitHub**, em Settings > Secrets and variables > Actions:

| Tipo | Nome | Valor |
| --- | --- | --- |
| Secret | `CLOUDFLARE_API_TOKEN` | Token criado no Cloudflare |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | ID da conta |
| Variable | `VITE_API_URL` | Endereço HTTPS da API, sem `/api` no final |
| Variable | `VITE_ENABLE_SIMULATOR` | Opcional: ligado por padrão; `false` esconde os botões do simulador (**mock**) |

**Na API**

- Precisa responder em **HTTPS**: a loja publicada não consegue chamar um endereço `http://`.
- `CORS_ORIGIN` precisa ser o endereço da loja publicada.

Para conferir localmente como o Cloudflare vai servir a loja:

```bash
npm run build
npx wrangler@4 dev
```

## Docker

O `Dockerfile` gera o build e serve com nginx, que repassa `/api` para um serviço chamado `api`. Para subir tudo, clone este repositório na pasta `frontend/` do repositório do backend e rode lá:

```bash
docker compose --profile web up --build
```
