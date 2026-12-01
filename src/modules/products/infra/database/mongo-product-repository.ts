import { Db, ObjectId } from 'mongodb';
import { generateObjectIdString, toObjectId } from '../../../../shared/infra/database/object-id';
import { Product } from '../../domain/product';
import { ProductRepository } from '../../domain/product-repository';

interface ProductDocument {
  _id: ObjectId;
  name: string;
  price: number;
  stock: number;
  createdAt: Date;
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class MongoProductRepository implements ProductRepository {
  constructor(private readonly database: Db) {}

  private get collection() {
    return this.database.collection<ProductDocument>('products');
  }

  nextId(): string {
    return generateObjectIdString();
  }

  async save(product: Product): Promise<void> {
    const document = this.toDocument(product);
    await this.collection.replaceOne({ _id: document._id }, document, { upsert: true });
  }

  async saveAll(products: Product[]): Promise<void> {
    await Promise.all(products.map((product) => this.save(product)));
  }

  async findById(id: string): Promise<Product | null> {
    const objectId = toObjectId(id);
    if (!objectId) return null;
    const document = await this.collection.findOne({ _id: objectId });
    return document ? this.toEntity(document) : null;
  }

  async findAll(nameContains?: string): Promise<Product[]> {
    const filter = nameContains ? { name: { $regex: escapeRegex(nameContains), $options: 'i' } } : {};
    const documents = await this.collection.find(filter).toArray();
    return documents.map((document) => this.toEntity(document));
  }

  private toDocument(product: Product): ProductDocument {
    return {
      _id: new ObjectId(product.id),
      name: product.name,
      price: product.price,
      stock: product.stock,
      createdAt: product.createdAt,
    };
  }

  private toEntity(document: ProductDocument): Product {
    return Product.restore({
      id: document._id.toHexString(),
      name: document.name,
      price: document.price,
      stock: document.stock,
      createdAt: document.createdAt,
    });
  }
}
