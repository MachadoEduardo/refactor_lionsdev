import { EmailMessage } from '../../../shared/application/email-sender';
import { Customer } from '../../customers/domain/customer';
import { Order } from '../domain/order';

export function orderReceivedEmail(customer: Customer, order: Order): EmailMessage {
  return {
    to: customer.email.value,
    subject: 'Pedido recebido!',
    body: `Olá ${customer.name}, recebemos seu pedido de R$ ${order.total}.`,
  };
}

export function orderShippedEmail(customer: Customer): EmailMessage {
  return {
    to: customer.email.value,
    subject: 'Pedido enviado!',
    body: `Olá ${customer.name}, seu pedido saiu para entrega.`,
  };
}

export function orderCanceledEmail(customer: Customer): EmailMessage {
  return {
    to: customer.email.value,
    subject: 'Pedido cancelado',
    body: `Olá ${customer.name}, seu pedido foi cancelado.`,
  };
}
