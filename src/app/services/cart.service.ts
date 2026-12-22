import { computed, inject, Injectable } from '@angular/core';
import { addToCart, getCart, removeFromCart, updateCartItem } from '../utils/api';
import { AuthContext } from './auth.service';
import { QueryState } from './state.service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly query = inject(QueryState).query({
    key: 'cartData',
    queryFn: getCart,
    enabled: inject(AuthContext).isAuthenticated,
  });

  readonly cart = computed(() => this.query.value()?.cart ?? null);
  readonly isLoading = this.query.isLoading;
  readonly error = this.query.error;
  readonly itemCount = computed(
    () => this.cart()?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
  );

  async add(productId: string, quantity: number): Promise<void> {
    await addToCart(productId, quantity);
    this.reload();
  }

  async updateQuantity(productId: string, quantity: number): Promise<void> {
    await updateCartItem(productId, quantity);
    this.reload();
  }

  async remove(productId: string): Promise<void> {
    await removeFromCart(productId);
    this.reload();
  }

  reload(): void {
    void this.query.reload();
  }
}
