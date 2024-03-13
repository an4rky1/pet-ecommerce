import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICartRepository } from '../../../domain/ports/cart-repository.port';
import { Cart } from '../../../domain/cart.aggregate';
import { CartItem } from '../../../domain/cart-item';
import { CartEntity, CartItemEntity } from '../entities';
import { CartMapper } from '../mappers/cart.mapper';

@Injectable()
export class TypeOrmCartRepository implements ICartRepository {
  constructor(
    @InjectRepository(CartEntity)
    private readonly cartRepo: Repository<CartEntity>,
    @InjectRepository(CartItemEntity)
    private readonly cartItemRepo: Repository<CartItemEntity>,
    private readonly mapper: CartMapper,
  ) {}

  async findById(id: string): Promise<Cart | null> {
    const cartEntity = await this.cartRepo.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!cartEntity) return null;

    return this.mapper.toDomain(cartEntity);
  }

  async findByUserId(userId: string): Promise<Cart | null> {
    const cartEntity = await this.cartRepo.findOne({
      where: { userId },
      relations: ['items'],
    });
    if (!cartEntity) return null;

    return this.mapper.toDomain(cartEntity);
  }

  async save(cart: Cart): Promise<void> {
    const cartEntity = this.mapper.toEntity(cart);
    await this.cartRepo.save(cartEntity);
  }

  async update(cart: Cart): Promise<void> {
    await this.save(cart);
  }

  async delete(id: string): Promise<void> {
    await this.cartRepo.delete(id);
  }

  async addItem(item: CartItem): Promise<void> {
    // First, validate product exists and has stock
    // This would typically be done by calling the product service
    // For now, we'll assume validation happens at the application level
    
    const cart = await this.findById(item.id.toString().split('-')[0]); // Assuming cartId is first part
    if (!cart) {
      throw new Error('Cart not found');
    }

    cart.addItem(item);
    await this.save(cart);
  }

  async removeItem(cartId: string, itemId: string): Promise<void> {
    const cart = await this.findById(cartId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    // Find item by productId since we don't store itemId separately in this implementation
    // This is a simplification - in practice we'd store itemId with the item
    const itemToRemove = cart.getItems().find(item => item.id.toString() === itemId);
    if (!itemToRemove) {
      throw new Error('Item not found in cart');
    }

    cart.removeItem(itemToRemove.productId);
    await this.save(cart);
  }

  async updateItemQuantity(cartId: string, itemId: string, quantity: number): Promise<void> {
    const cart = await this.findById(cartId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    const item = cart.getItems().find(item => item.id.toString() === itemId);
    if (!item) {
      throw new Error('Item not found in cart');
    }

    // Validate product stock - would typically call product service
    // For now, we'll assume validation happens at the application level
    
    cart.updateItemQuantity(item.productId, quantity);
    await this.save(cart);
  }

  async clearCart(cartId: string): Promise<void> {
    const cart = await this.findById(cartId);
    if (!cart) {
      throw new Error('Cart not found');
    }

    cart.clear();
    await this.save(cart);
  }
}