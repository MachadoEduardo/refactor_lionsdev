import { ObjectId } from 'mongodb';

export function toObjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

export function generateObjectIdString(): string {
  return new ObjectId().toHexString();
}
