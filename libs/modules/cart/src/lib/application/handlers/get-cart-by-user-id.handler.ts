import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetCartByUserIdQuery } from '../queries/get-cart-by-user-id.query';
import { ICartRepository } from '../../domain/ports/cart-repository.port';

export interface CartDto {
  id: string;
  userId: string;
  items: CartItemDto[];
  totalItems: number;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItemDto {
  id: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

@QueryHandler(GetCartByUserIdQuery)
export class GetCartByUserIdHandler implements IQueryHandler<
  GetCartByUserIdQuery,
  CartDto | null
> {
  constructor(
    @Inject(ICartRepository) private readonly cartRepo: ICartRepository,
  ) {}

  async execute({ userId }: GetCartByUserIdQuery): Promise<CartDto | null> {
    const cart = await this.cartRepo.findByUserId(userId);
    if (!cart) {
      return null;
    }

    return {
      id: cart.getId(),
      userId: cart.getUserId(),
      items: cart.getItems().map((item) => ({
        id: item.id.toString(),
        productId: item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
      })),
      totalItems: cart.getTotalItems(),
      totalPrice: cart.getTotalPrice(),
      createdAt: new Date(), // Cart doesn't expose createdAt publicly
      updatedAt: cart.getUpdatedAt(),
    };
  }
}
