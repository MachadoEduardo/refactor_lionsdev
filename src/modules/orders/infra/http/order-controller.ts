import { Request, Response } from 'express';
import { CancelOrder } from '../../application/cancel-order';
import { GetOrder } from '../../application/get-order';
import { ListCustomerOrders } from '../../application/list-customer-orders';
import { ListOrders } from '../../application/list-orders';
import { PlaceOrder } from '../../application/place-order';
import { ShipOrder } from '../../application/ship-order';
import {
  toCustomerOrderResponse,
  toOrderDetailsResponse,
  toOrderSummaryResponse,
  toPlacedOrderResponse,
} from './order-presenter';

export class OrderController {
  constructor(
    private readonly placeOrder: PlaceOrder,
    private readonly listOrders: ListOrders,
    private readonly getOrder: GetOrder,
    private readonly shipOrder: ShipOrder,
    private readonly cancelOrder: CancelOrder,
    private readonly listCustomerOrders: ListCustomerOrders,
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

  cancel = async (request: Request<{ id: string }>, response: Response) => {
    const order = await this.cancelOrder.execute(request.params.id);
    response.json({ id: order.id, status: order.status });
  };

  listByCustomer = async (request: Request<{ id: string }>, response: Response) => {
    const orders = await this.listCustomerOrders.execute(request.params.id);
    response.json(orders.map(toCustomerOrderResponse));
  };
}
