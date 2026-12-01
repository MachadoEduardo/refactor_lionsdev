# Domínio da LionsShop

Este documento reúne o mapeamento pedido na missão: linguagem ubíqua, entidades, regras de negócio e as decisões tomadas onde o enunciado deixava espaço para interpretação.

## Linguagem ubíqua

| Termo | Significado | No código |
| --- | --- | --- |
| Produto | Item vendido pela loja, com nome, preço e estoque | `Product` |
| Estoque | Quantidade disponível de um produto. Nunca fica negativo | `Product.stock` |
| Baixa no estoque | Retirada de unidades quando um pedido é criado | `Product.removeFromStock` |
| Devolução ao estoque | Retorno das unidades quando um pedido é cancelado | `Product.returnToStock` |
| Cliente | Quem compra na loja, com nome e e-mail único | `Customer` |
| Cliente VIP | Cliente que ganha 5% de desconto extra | `Customer.isVip` |
| E-mail | Endereço válido, sempre guardado em minúsculas | `Email` |
| Pedido | Compra de um cliente, com itens, cupom, total e status | `Order` |
| Item do pedido | Produto, preço no momento da compra e quantidade | `OrderItem` |
| Subtotal | Soma dos itens antes dos descontos | `Order.subtotal` |
| Total | Valor final após cupom e desconto VIP, em centavos | `Order.total` |
| Status | `PENDENTE`, `ENVIADO` ou `CANCELADO` | `OrderStatus` |
| Enviar pedido | Pedido sai para entrega | `Order.ship` |
| Cancelar pedido | Pedido é desfeito antes do envio | `Order.cancel` |
| Cupom | Código com percentual de desconto e data de validade | `Coupon` |
| Validade do cupom | Momento até o qual o cupom pode ser usado | `Coupon.isValidAt` |
| Faturamento | Soma do total dos pedidos válidos (não cancelados) | `buildRevenueReport` |

## Contextos (módulos)

| Módulo | Responsabilidade |
| --- | --- |
| `products` | Cadastro, busca e estoque de produtos |
| `customers` | Cadastro e atualização de clientes |
| `orders` | Criação, consulta, envio e cancelamento de pedidos, e pedidos de cada cliente |
| `coupons` | Cadastro de cupons |
| `reports` | Relatório de faturamento |

O módulo `orders` usa as interfaces de repositório de `products`, `customers` e `coupons`, porque um pedido precisa do cliente, dos produtos e do cupom. A dependência é sempre da interface do domínio, nunca da implementação com Mongo.

## Entidades e objetos de valor

- **Entidades** (têm identidade e mudam ao longo do tempo): `Product`, `Customer`, `Order`, `Coupon`.
- **Objetos de valor** (definidos só pelos seus dados): `Email`, `OrderItem`.
- **Regras puras**: `calculateOrderTotal` (desconto do cupom e desconto VIP), `buildRevenueReport` (faturamento), `roundToCents` e `applyPercentageDiscount`.

## Regras de negócio e onde vivem

| Regra | Onde |
| --- | --- |
| O estoque nunca pode ficar negativo | `Product.adjustStock` |
| O e-mail do cliente é único | `RegisterCustomer`, `UpdateCustomer` |
| Um pedido precisa de pelo menos um item | `Order.place` |
| Cada item precisa de quantidade maior que zero | `OrderItem.create` |
| Cada item precisa de estoque disponível | `Product.removeFromStock` |
| O cupom é aplicado antes do desconto VIP de 5% | `calculateOrderTotal` |
| Ao criar o pedido, o estoque é reduzido e o cliente recebe um e-mail | `PlaceOrder` |
| Todo pedido nasce pendente | `Order.place` |
| Só pedidos pendentes podem ser enviados ou cancelados | `Order.ship`, `Order.cancel` |
| Ao enviar, o cliente recebe um e-mail | `ShipOrder` |
| Ao cancelar, os itens voltam ao estoque e o cliente recebe um e-mail | `CancelOrder` |
| Cupom só vale dentro da validade | `Coupon.isValidAt`, usado em `PlaceOrder` |
| Cada cliente usa o mesmo cupom uma única vez | `PlaceOrder` com `OrderRepository.hasCustomerUsedCoupon` |
| Faturamento conta só pedidos não cancelados | `buildRevenueReport` |
| Pedidos do cliente vêm do mais recente para o mais antigo | `ListCustomerOrders` |

## Decisões tomadas

- **Validade do cupom:** `expiresAt` é uma data e hora. O cupom pode ser usado até esse momento, inclusive.
- **Uso único por cliente:** qualquer pedido já feito com o cupom conta como uso, mesmo que tenha sido cancelado depois. O enunciado diz que cada cliente pode usar o cupom "apenas uma vez", sem exceções.
- **Código do cupom:** é guardado e comparado em maiúsculas e sem espaços nas pontas, então `natal25` e `NATAL25` são o mesmo cupom.
- **Contrato da API mantido:** as respostas continuam iguais às do projeto original, inclusive o `status: 1` devolvido por `POST /orders`. O status continua salvo no banco como `1`, `2` e `3`; a tradução fica em `order-status-code.ts`, na infraestrutura. Nas demais rotas o status aparece como texto.
- **Erros padronizados:** toda resposta de erro tem o formato `{ "error": "mensagem" }`. Um id que não é um ObjectId válido responde 404 em vez de derrubar a API com erro 500.

## Problemas encontrados no código original

- O relatório de faturamento recalculava o valor a partir dos itens e só aplicava o cupom `LIONS10`, ignorando `BLACKFRIDAY` e o desconto VIP. Agora soma o total salvo de cada pedido.
- `PUT /customers/:id` não salvava o e-mail em minúsculas e permitia repetir o e-mail de outro cliente. Agora valida as duas coisas.
- Um mesmo produto repetido em mais de um item do pedido podia passar da quantidade em estoque, porque cada item era conferido separadamente. Agora o estoque é conferido no total.
- A busca de produtos usava o texto digitado direto como expressão regular. Agora os caracteres especiais são tratados como texto comum.
