import { DomainError } from '../../../shared/domain/domain-error';
import { Email } from './email';

export interface CustomerProps {
  id: string;
  name: string;
  email: Email;
  vip: boolean;
  createdAt: Date;
}

export interface NewCustomerProps {
  id: string;
  name: string;
  email: string;
  vip?: boolean;
  createdAt: Date;
}

export class Customer {
  private constructor(private readonly props: CustomerProps) {}

  static create({ id, name, email, vip, createdAt }: NewCustomerProps): Customer {
    if (!name || !email) {
      throw new DomainError('Nome e e-mail são obrigatórios');
    }
    return new Customer({ id, name, email: Email.create(email), vip: vip === true, createdAt });
  }

  static restore(props: CustomerProps): Customer {
    return new Customer({ ...props });
  }

  get id() {
    return this.props.id;
  }

  get name() {
    return this.props.name;
  }

  get email() {
    return this.props.email;
  }

  get isVip() {
    return this.props.vip;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  rename(name: string): void {
    if (!name) {
      throw new DomainError('Nome é obrigatório');
    }
    this.props.name = name;
  }

  changeEmail(email: Email): void {
    this.props.email = email;
  }
}
