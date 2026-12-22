import { Component, inject, input, linkedSignal, resource, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CartService } from '../../services/cart.service';
import { getProduct } from '../../utils/api';
import { Notifier } from '../../services/notifier.service';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  imports: [MatIconModule, NgOptimizedImage],
})
export class ProductDetail {
  private readonly cart = inject(CartService);
  private readonly notifier = inject(Notifier);

  readonly id = input<string>();
  // Resets to 1 when the router reuses this component for another product.
  readonly quantity = linkedSignal({ source: this.id, computation: () => 1 });
  readonly isAdding = signal(false);

  readonly data = resource({
    // Reuses the server-rendered product on hydration. The `id` input isn't bound yet here, so the
    // key comes from the route: a shared key could hand one product's data to another.
    id: `product-${inject(ActivatedRoute).snapshot.paramMap.get('id')}`,
    params: () => this.id(),
    loader: ({ params: id, abortSignal }) => getProduct(id, abortSignal),
  });

  async addToCart() {
    if (this.isAdding() || !this.data.hasValue()) return;

    this.isAdding.set(true);
    try {
      await this.cart.add(this.data.value().product.id, this.quantity());
      void this.notifier.open('Added to cart');
    } catch {
      void this.notifier.open('Failed to add to cart');
    } finally {
      this.isAdding.set(false);
    }
  }

  decrease() {
    this.quantity.update((value) => Math.max(1, value - 1));
  }

  add() {
    this.quantity.update((value) => value + 1);
  }
}
