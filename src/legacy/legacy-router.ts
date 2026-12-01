import { Router } from 'express';
import { Db, ObjectId } from 'mongodb';
import { EmailSender } from '../shared/application/email-sender';

export function createLegacyRouter(db: Db, emailSender: EmailSender): Router {
  const router = Router();
  const sendEmail = (to: string, subject: string, body: string) => emailSender.send({ to, subject, body });

  router.post('/orders', async (req, res) => {
    const { customerId, items, coupon } = req.body;
    if (!customerId) {
      return res.status(400).json({ erro: 'customerId é obrigatório' });
    }
    if (!items || items.length == 0) {
      return res.status(400).json({ error: 'Pedido vazio' });
    }

    const customer = await db.collection('customers').findOne({ _id: new ObjectId(customerId) });
    if (!customer) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    let total = 0;
    const orderItems: any[] = [];
    for (const item of items) {
      if (!item.quantity || item.quantity <= 0) {
        return res.status(400).json({ error: 'Quantidade inválida' });
      }
      const product = await db.collection('products').findOne({ _id: new ObjectId(item.productId) });
      if (!product) {
        return res.status(404).json({ error: `Produto ${item.productId} não encontrado` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Estoque insuficiente para ${product.name}` });
      }
      total += product.price * item.quantity;
      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    if (coupon) {
      if (coupon == 'LIONS10') {
        total = total * 0.9;
      } else if (coupon == 'BLACKFRIDAY') {
        total = total * 0.7;
      } else {
        return res.status(400).json({ error: 'Cupom inválido' });
      }
    }

    if (customer.vip == true) {
      total = total - total * 0.05;
    }
    total = Math.round(total * 100) / 100;

    for (const it of orderItems) {
      await db.collection('products').updateOne({ _id: it.productId }, { $inc: { stock: -it.quantity } });
    }

    const result = await db.collection('orders').insertOne({
      customerId: customer._id,
      items: orderItems,
      coupon: coupon || null,
      total,
      status: 1,
      createdAt: new Date(),
    });

    sendEmail(customer.email, 'Pedido recebido!', `Olá ${customer.name}, recebemos seu pedido de R$ ${total}.`);

    res.status(201).json({ id: result.insertedId, total, status: 1 });
  });

  router.get('/orders', async (req, res) => {
    const orders = await db.collection('orders').find({}).sort({ createdAt: -1 }).toArray();
    res.json(
      orders.map((o) => ({
        id: o._id,
        customerId: o.customerId,
        total: o.total,
        status: o.status == 1 ? 'PENDENTE' : o.status == 2 ? 'ENVIADO' : 'CANCELADO',
        createdAt: o.createdAt,
      })),
    );
  });

  router.get('/orders/:id', async (req, res) => {
    const o = await db.collection('orders').findOne({ _id: new ObjectId(req.params.id) });
    if (!o) return res.status(404).json({ error: 'Pedido não encontrado' });

    let subtotal = 0;
    for (const i of o.items) {
      subtotal += i.price * i.quantity;
    }

    res.json({
      id: o._id,
      customerId: o.customerId,
      items: o.items,
      coupon: o.coupon,
      subtotal,
      total: o.total,
      status: o.status == 1 ? 'PENDENTE' : o.status == 2 ? 'ENVIADO' : 'CANCELADO',
      createdAt: o.createdAt,
    });
  });

  router.patch('/orders/:id/ship', async (req, res) => {
    const o = await db.collection('orders').findOne({ _id: new ObjectId(req.params.id) });
    if (!o) return res.status(404).json({ error: 'Pedido não encontrado' });
    if (o.status != 1) {
      return res.status(400).json({ error: 'Só pedidos pendentes podem ser enviados' });
    }
    await db.collection('orders').updateOne({ _id: o._id }, { $set: { status: 2, shippedAt: new Date() } });

    const customer = await db.collection('customers').findOne({ _id: o.customerId });
    if (customer) {
      sendEmail(customer.email, 'Pedido enviado!', `Olá ${customer.name}, seu pedido saiu para entrega.`);
    }
    res.json({ id: o._id, status: 'ENVIADO' });
  });

  router.get('/reports/revenue', async (req, res) => {
    const orders = await db.collection('orders').find({ status: { $ne: 3 } }).toArray();

    let revenue = 0;
    for (const o of orders) {
      let t = 0;
      for (const i of o.items) {
        t += i.price * i.quantity;
      }
      if (o.coupon == 'LIONS10') t = t * 0.9;
      revenue += t;
    }

    res.json({ orders: orders.length, revenue: Math.round(revenue * 100) / 100 });
  });

  return router;
}
