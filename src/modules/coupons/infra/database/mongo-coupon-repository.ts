import { Db, ObjectId } from 'mongodb';
import { generateObjectIdString } from '../../../../shared/infra/database/object-id';
import { Coupon } from '../../domain/coupon';
import { CouponRepository } from '../../domain/coupon-repository';

interface CouponDocument {
  _id: ObjectId;
  code: string;
  discountPercentage: number;
  expiresAt: Date;
  createdAt: Date;
}

export class MongoCouponRepository implements CouponRepository {
  constructor(private readonly database: Db) {}

  private get collection() {
    return this.database.collection<CouponDocument>('coupons');
  }

  nextId(): string {
    return generateObjectIdString();
  }

  async save(coupon: Coupon): Promise<void> {
    const document = this.toDocument(coupon);
    await this.collection.replaceOne({ _id: document._id }, document, { upsert: true });
  }

  async findByCode(code: string): Promise<Coupon | null> {
    const document = await this.collection.findOne({ code });
    return document ? this.toEntity(document) : null;
  }

  private toDocument(coupon: Coupon): CouponDocument {
    return {
      _id: new ObjectId(coupon.id),
      code: coupon.code,
      discountPercentage: coupon.discountPercentage,
      expiresAt: coupon.expiresAt,
      createdAt: coupon.createdAt,
    };
  }

  private toEntity(document: CouponDocument): Coupon {
    return Coupon.restore({
      id: document._id.toHexString(),
      code: document.code,
      discountPercentage: document.discountPercentage,
      expiresAt: document.expiresAt,
      createdAt: document.createdAt,
    });
  }
}
