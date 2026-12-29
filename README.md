# Loja Digital (front-end)

Front-end do desafio Fullstack Pleno da Juntos Se Faz: loja de produtos digitais com carrinho e pagamento com Pix em ambiente de testes.

Vue 3, TypeScript, Tailwind CSS e shadcn-vue.

## Telas

- Vitrine com busca e categorias
- Página do produto
- Carrinho e checkout com nome e e-mail
- Pagamento com QR Code e Pix copia e cola, atualizado sozinho até aprovar, recusar ou cancelar

## Como rodar

Requisitos: Node.js 22.18+ e a API do projeto em `http://localhost:3000`.

```bash
cp -n .env.example .env
npm install
npm run dev
```

A loja abre em `http://localhost:5173`. O Vite repassa `/api` para o backend; para outro endereço, use `API_PROXY=http://host:porta npm run dev`.

`VITE_ENABLE_SIMULATOR=true` mostra os botões que aprovam, recusam ou cancelam o pagamento (**mock**, o Pix do sandbox não é pagável).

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

O `Dockerfile` gera o build e serve com nginx, que repassa `/api` para um serviço chamado `api`. Use-o junto do backend no Docker Compose.
