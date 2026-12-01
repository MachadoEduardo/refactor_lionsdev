import { Db, ObjectId } from 'mongodb';
import { generateObjectIdString, toObjectId } from '../../../../shared/infra/database/object-id';
import { Customer } from '../../domain/customer';
import { CustomerRepository } from '../../domain/customer-repository';
import { Email } from '../../domain/email';

interface CustomerDocument {
  _id: ObjectId;
  name: string;
  email: string;
  vip: boolean;
  createdAt: Date;
}

export class MongoCustomerRepository implements CustomerRepository {
  constructor(private readonly database: Db) {}

  private get collection() {
    return this.database.collection<CustomerDocument>('customers');
  }

  nextId(): string {
    return generateObjectIdString();
  }

  async save(customer: Customer): Promise<void> {
    const document = this.toDocument(customer);
    await this.collection.replaceOne({ _id: document._id }, document, { upsert: true });
  }

  async findById(id: string): Promise<Customer | null> {
    const objectId = toObjectId(id);
    if (!objectId) return null;
    const document = await this.collection.findOne({ _id: objectId });
    return document ? this.toEntity(document) : null;
  }

  async findByEmail(email: Email): Promise<Customer | null> {
    const document = await this.collection.findOne({ email: email.value });
    return document ? this.toEntity(document) : null;
  }

  private toDocument(customer: Customer): CustomerDocument {
    return {
      _id: new ObjectId(customer.id),
      name: customer.name,
      email: customer.email.value,
      vip: customer.isVip,
      createdAt: customer.createdAt,
    };
  }

  private toEntity(document: CustomerDocument): Customer {
    return Customer.restore({
      id: document._id.toHexString(),
      name: document.name,
      email: Email.create(document.email),
      vip: document.vip,
      createdAt: document.createdAt,
    });
  }
}
