import { Component, inject, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { Product } from '../../types';
import { QueryState } from '../../services/state.service';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { addToCart, getProduct } from '../../utils/api';
import { JsonPipe, NgOptimizedImage } from '@angular/common';
@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatIconModule, NgOptimizedImage, JsonPipe],
})
export class ProductDetail {
  readonly quantity = signal(1);
  readonly id = input<string>();
  readonly queryState = inject(QueryState);
  readonly snackbar = inject(MatSnackBar);

  data = this.queryState.query<{ product: Product }>({
    key: `productDetail-${this.id()}`,
    queryFn: () => getProduct(this.id()!),
    enabled: this.id,
  });

  async addToCart() {
    const productId = this.data.value()?.product.id;
    const quantity = this.quantity();
    try {
      await addToCart(productId!, quantity);
      this.queryState.invalidateQuery(`cartData`);
      this.snackbar.open('Added to cart');
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) {
      this.snackbar.open('Failed to add to cart');
    }
  }

  decrease() {
    this.quantity.update((value) => {
      if (value > 1) {
        return value - 1;
      }
      return value;
    });
  }

  add() {
    this.quantity.update((value) => value + 1);
  }
}
