import { Request, Response } from 'express';
import { GetOrder } from '../../application/get-order';
import { ListOrders } from '../../application/list-orders';
import { PlaceOrder } from '../../application/place-order';
import { ShipOrder } from '../../application/ship-order';
import { toOrderDetailsResponse, toOrderSummaryResponse, toPlacedOrderResponse } from './order-presenter';

export class OrderController {
  constructor(
    private readonly placeOrder: PlaceOrder,
    private readonly listOrders: ListOrders,
    private readonly getOrder: GetOrder,
    private readonly shipOrder: ShipOrder,
  ) {}

  place = async (request: Request, response: Response) => {
    const order = await this.placeOrder.execute(request.body);
    response.status(201).json(toPlacedOrderResponse(order));
  };

  list = async (_request: Request, response: Response) => {
    const orders = await this.listOrders.execute();
    response.json(orders.map(toOrderSummaryResponse));
  };

  findById = async (request: Request<{ id: string }>, response: Response) => {
    const order = await this.getOrder.execute(request.params.id);
    response.json(toOrderDetailsResponse(order));
  };

  ship = async (request: Request<{ id: string }>, response: Response) => {
    const order = await this.shipOrder.execute(request.params.id);
    response.json({ id: order.id, status: order.status });
  };
}
