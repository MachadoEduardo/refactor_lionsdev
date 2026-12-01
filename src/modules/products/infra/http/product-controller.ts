import { Request, Response } from 'express';
import { AdjustProductStock } from '../../application/adjust-product-stock';
import { ListProducts } from '../../application/list-products';
import { RegisterProduct } from '../../application/register-product';
import { Product } from '../../domain/product';

function toProductResponse(product: Product) {
  return { id: product.id, name: product.name, price: product.price, stock: product.stock };
}

export class ProductController {
  constructor(
    private readonly registerProduct: RegisterProduct,
    private readonly listProducts: ListProducts,
    private readonly adjustProductStock: AdjustProductStock,
  ) {}

  register = async (request: Request, response: Response) => {
    const product = await this.registerProduct.execute(request.body);
    response.status(201).json(toProductResponse(product));
  };

  list = async (request: Request, response: Response) => {
    const nameContains = request.query.q ? String(request.query.q) : undefined;
    const products = await this.listProducts.execute(nameContains);
    response.json(products.map(toProductResponse));
  };

  adjustStock = async (request: Request<{ id: string }>, response: Response) => {
    const product = await this.adjustProductStock.execute({
      productId: request.params.id,
      quantity: request.body.quantity,
    });
    response.json({ id: product.id, stock: product.stock });
  };
}
