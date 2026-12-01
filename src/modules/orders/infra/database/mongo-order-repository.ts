import { Db, ObjectId } from 'mongodb';
import { generateObjectIdString, toObjectId } from '../../../../shared/infra/database/object-id';
import { Order } from '../../domain/order';
import { OrderItem } from '../../domain/order-item';
import { OrderRepository } from '../../domain/order-repository';
import { toOrderStatus, toOrderStatusCode } from './order-status-code';

interface OrderItemDocument {
  productId: ObjectId;
  name: string;
  price: number;
  quantity: number;
}

interface OrderDocument {
  _id: ObjectId;
  customerId: ObjectId;
  items: OrderItemDocument[];
  coupon: string | null;
  total: number;
  status: number;
  createdAt: Date;
  shippedAt?: Date | null;
  canceledAt?: Date | null;
}

export class MongoOrderRepository implements OrderRepository {
  constructor(private readonly database: Db) {}

  private get collection() {
    return this.database.collection<OrderDocument>('orders');
  }

  nextId(): string {
    return generateObjectIdString();
  }

  async save(order: Order): Promise<void> {
    const document = this.toDocument(order);
    await this.collection.replaceOne({ _id: document._id }, document, { upsert: true });
  }

  async findById(id: string): Promise<Order | null> {
    const objectId = toObjectId(id);
    if (!objectId) return null;
    const document = await this.collection.findOne({ _id: objectId });
    return document ? this.toEntity(document) : null;
  }

  async findAllFromNewest(): Promise<Order[]> {
    const documents = await this.collection.find({}).sort({ createdAt: -1 }).toArray();
    return documents.map((document) => this.toEntity(document));
  }

  async findByCustomerFromNewest(customerId: string): Promise<Order[]> {
    const customerObjectId = toObjectId(customerId);
    if (!customerObjectId) return [];
    const documents = await this.collection.find({ customerId: customerObjectId }).sort({ createdAt: -1 }).toArray();
    return documents.map((document) => this.toEntity(document));
  }

  async hasCustomerUsedCoupon(customerId: string, couponCode: string): Promise<boolean> {
    const customerObjectId = toObjectId(customerId);
    if (!customerObjectId) return false;
    const usage = await this.collection.countDocuments({ customerId: customerObjectId, coupon: couponCode }, { limit: 1 });
    return usage > 0;
  }

  private toDocument(order: Order): OrderDocument {
    return {
      _id: new ObjectId(order.id),
      customerId: new ObjectId(order.customerId),
      items: order.items.map((item) => ({
        productId: new ObjectId(item.productId),
        name: item.productName,
        price: item.unitPrice,
        quantity: item.quantity,
      })),
      coupon: order.couponCode,
      total: order.total,
      status: toOrderStatusCode(order.status),
      createdAt: order.createdAt,
      shippedAt: order.shippedAt,
      canceledAt: order.canceledAt,
    };
  }

  private toEntity(document: OrderDocument): Order {
    return Order.restore({
      id: document._id.toHexString(),
      customerId: document.customerId.toHexString(),
      items: document.items.map((item) =>
        OrderItem.restore({
          productId: item.productId.toHexString(),
          productName: item.name,
          unitPrice: item.price,
          quantity: item.quantity,
        }),
      ),
      couponCode: document.coupon,
      total: document.total,
      status: toOrderStatus(document.status),
      createdAt: document.createdAt,
      shippedAt: document.shippedAt ?? null,
      canceledAt: document.canceledAt ?? null,
    });
  }
}
