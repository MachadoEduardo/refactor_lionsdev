import { Router } from 'express';
import { Db } from 'mongodb';

export function createLegacyRouter(db: Db): Router {
  const router = Router();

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
