import { Request, Response } from 'express';
import { GetCustomer } from '../../application/get-customer';
import { RegisterCustomer } from '../../application/register-customer';
import { UpdateCustomer } from '../../application/update-customer';
import { Customer } from '../../domain/customer';

function toCustomerResponse(customer: Customer) {
  return { id: customer.id, name: customer.name, email: customer.email.value, vip: customer.isVip };
}

export class CustomerController {
  constructor(
    private readonly registerCustomer: RegisterCustomer,
    private readonly getCustomer: GetCustomer,
    private readonly updateCustomer: UpdateCustomer,
  ) {}

  register = async (request: Request, response: Response) => {
    const customer = await this.registerCustomer.execute(request.body);
    response.status(201).json(toCustomerResponse(customer));
  };

  findById = async (request: Request<{ id: string }>, response: Response) => {
    const customer = await this.getCustomer.execute(request.params.id);
    response.json(toCustomerResponse(customer));
  };

  update = async (request: Request<{ id: string }>, response: Response) => {
    await this.updateCustomer.execute({
      customerId: request.params.id,
      name: request.body.name,
      email: request.body.email,
    });
    response.json({ ok: true });
  };
}
