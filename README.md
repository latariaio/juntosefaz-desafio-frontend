# Loja Digital (front-end)

Front-end do desafio Fullstack Pleno da Juntos Se Faz: loja de produtos digitais com carrinho e pagamento com Pix em ambiente de testes.

Vue 3, TypeScript, Tailwind CSS e shadcn-vue.

## Telas

- Vitrine com busca e categorias
- Página do produto
- Carrinho e checkout com nome e e-mail
- Pagamento com QR Code e Pix copia e cola, atualizado sozinho até aprovar, recusar ou cancelar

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

`VITE_ENABLE_SIMULATOR=true` mostra os botões que aprovam, recusam ou cancelam o pagamento (**mock**, o Pix do sandbox não é pagável).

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
| POST | /api/payments | Gera o Pix (cabeçalho `Idempotency-Key`) |
| POST | /api/simulator/payments/:id | Mock: `approve`, `decline` ou `cancel` |

A categoria e a lista "O que você recebe" são dados de exemplo em `src/lib/catalog.ts`, porque a API não os fornece.

## Docker

O `Dockerfile` gera o build e serve com nginx, que repassa `/api` para um serviço chamado `api`. Para subir tudo, clone este repositório na pasta `frontend/` do repositório do backend e rode lá:

```bash
docker compose --profile web up --build
```
