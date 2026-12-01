# LionsShop API

API de pedidos da LionsShop, loja on-line de produtos para devs, reorganizada com **DDD** (Domain-Driven Design).

O projeto original tinha tudo em um único arquivo (`src/app.ts`), com rotas, regras de negócio e banco de dados misturados, e nenhum teste. Agora o código está dividido por contextos de negócio e em camadas, com injeção de dependências e testes automatizados.

O mapeamento do domínio (linguagem ubíqua, entidades, regras e decisões) está em [docs/DOMINIO.md](docs/DOMINIO.md).

## Como rodar

Pré-requisitos: **Node.js 20+** e **Docker** (ou uma conta gratuita no MongoDB Atlas).

```bash
npm install
cp .env.example .env
docker compose up -d     # sobe o MongoDB na porta 27017
npm run seed             # cria produtos, clientes e cupons de exemplo e imprime os ids
npm run dev              # API em http://localhost:3000
```

Sem Docker: crie um cluster gratuito no [MongoDB Atlas](https://www.mongodb.com/atlas) e coloque a connection string em `MONGO_URL`, no arquivo `.env`.

O arquivo `requests.http` tem exemplos de todas as rotas e pode ser executado no VS Code com a extensão REST Client.

## Estrutura

```
src/
├── main/                     composição da aplicação
│   ├── config.ts             variáveis de ambiente
│   ├── container.ts          cria repositórios, casos de uso e controllers (injeção de dependências)
│   ├── app.ts                monta o Express com as rotas de cada módulo
│   ├── server.ts             sobe o servidor
│   └── seed.ts               popula o banco com dados de exemplo
├── modules/
│   ├── products/
│   ├── customers/
│   ├── orders/
│   ├── coupons/
│   └── reports/
└── shared/                   o que é comum a todos os módulos
    ├── domain/               DomainError e cálculos de dinheiro
    ├── application/          erros de aplicação e interfaces de Clock e EmailSender
    └── infra/                conexão com o Mongo, envio de e-mail, relógio e tratamento de erros HTTP
```

Cada módulo segue a mesma divisão em camadas:

```
modules/orders/
├── domain/          entidades, objetos de valor, regras e interfaces de repositório
├── application/     casos de uso (uma classe por caso de uso, com o método execute)
└── infra/
    ├── database/    repositórios com MongoDB
    └── http/        controller, rotas e formatação das respostas
```

### Regras entre as camadas

- **Domínio** não importa Express, MongoDB nem nenhuma outra biblioteca. É TypeScript puro: entidades que se validam sozinhas e interfaces que dizem o que o domínio precisa (por exemplo, `OrderRepository`).
- **Aplicação** coordena os casos de uso: busca as entidades pelo repositório, chama as regras do domínio, salva e notifica. Conhece só as interfaces, nunca o Mongo.
- **Infraestrutura** implementa as interfaces (repositórios Mongo, e-mail no console, relógio do sistema) e expõe os casos de uso por HTTP.

### Injeção de dependências

Todo caso de uso recebe suas dependências pelo construtor:

```ts
export class CancelOrder {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly productRepository: ProductRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly emailSender: EmailSender,
    private readonly clock: Clock,
  ) {}
}
```

As implementações reais são ligadas em um único lugar, `src/main/container.ts`, sem bibliotecas de injeção. Nos testes unitários, as mesmas classes recebem repositórios em memória, um relógio fixo e um espião de e-mail.

## Rotas

| Método | Rota | O que faz |
| --- | --- | --- |
| POST | `/products` | Cadastra um produto |
| GET | `/products?q=` | Lista produtos (com busca opcional por nome) |
| PATCH | `/products/:id/stock` | Ajusta o estoque de um produto |
| POST | `/customers` | Cadastra um cliente |
| GET | `/customers/:id` | Busca um cliente |
| PUT | `/customers/:id` | Atualiza nome e e-mail de um cliente |
| GET | `/customers/:id/orders` | **Novo:** lista os pedidos do cliente com status e total |
| POST | `/coupons` | **Novo:** cadastra um cupom com código, percentual de desconto e validade |
| POST | `/orders` | Cria um pedido |
| GET | `/orders` | Lista todos os pedidos |
| GET | `/orders/:id` | Detalha um pedido |
| PATCH | `/orders/:id/ship` | Marca um pedido como enviado |
| PATCH | `/orders/:id/cancel` | **Novo:** cancela um pedido pendente e devolve os itens ao estoque |
| GET | `/reports/revenue` | Relatório de faturamento |

Erros sempre respondem no formato `{ "error": "mensagem" }`: 400 para regra de negócio ou dado inválido, 404 para recurso não encontrado e 409 para conflito (e-mail ou código de cupom repetido).

## Novos casos de uso

### Cancelar pedido — `PATCH /orders/:id/cancel`

Só pedidos pendentes podem ser cancelados. Os itens voltam ao estoque, o cliente recebe um e-mail e o pedido deixa de contar no faturamento.

### Aplicar cupom — `POST /coupons`

```json
{ "code": "NATAL25", "discountPercentage": 25, "expiresAt": "2026-12-25T23:59:59.000Z" }
```

O cupom é informado no campo `coupon` do `POST /orders`. Ele só é aceito dentro da validade e uma única vez por cliente, e o desconto VIP continua sendo aplicado depois do cupom. O seed já cadastra `LIONS10` (10%) e `BLACKFRIDAY` (30%), válidos por um ano.

### Listar pedidos do cliente — `GET /customers/:id/orders`

Retorna os pedidos do cliente do mais recente para o mais antigo:

```json
[{ "id": "...", "status": "PENDENTE", "total": 75.91, "createdAt": "2026-12-01T12:00:00.000Z" }]
```

## Testes

```bash
npm test                  # todos os testes (precisa do MongoDB rodando)
npm run test:unit         # só os testes unitários, sem banco
npm run test:integration  # só os testes de integração, com supertest e MongoDB
```

- **`tests/integration`**: escritos com supertest antes da refatoração, para garantir o comportamento original da API. Rodam no banco `lionsshop_test`, que é limpo antes de cada teste.
- **`tests/unit`**: testam entidades e casos de uso com repositórios em memória (`tests/unit/doubles`).

Os scripts rodam o Jest com a flag `--experimental-vm-modules` do Node porque a versão 7 do driver do MongoDB carrega um módulo com `import()` dinâmico, que o Jest só suporta com essa flag.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Sobe a API com recarga automática |
| `npm run build` | Compila o TypeScript para `dist/` |
| `npm start` | Roda a versão compilada |
| `npm run seed` | Limpa o banco e cria dados de exemplo |
| `npm test` | Roda todos os testes com Jest |
| `npm run test:unit` | Roda só os testes unitários |
| `npm run test:integration` | Roda só os testes de integração |
