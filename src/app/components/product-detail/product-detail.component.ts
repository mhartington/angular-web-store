import { Component, inject, input, signal } from '@angular/core';
import { Product } from '../../types';
import { StateService } from '../../services/state.service';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { addToCart, getProduct } from '../../utils/api';
import { NgOptimizedImage } from '@angular/common';
@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  imports: [MatIconModule, NgOptimizedImage],
})
export class ProductDetail {
  readonly quantity = signal(1);
  readonly id = input<string>();
  readonly stateService = inject(StateService);
  readonly snackbar = inject(MatSnackBar);

  data = this.stateService.query<{ product: Product }>(
    `productDetail-${this.id()}`,
    async () => await getProduct(this.id()!),
    { enabled: this.id },
  );

  async addToCart() {
    const productId = this.data.data()?.product.id;
    const quantity = this.quantity();
    try {
      await addToCart(productId!, quantity);
      this.stateService.invalidateQuery(`cartData`);
      this.snackbar.open('Added to cart');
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
