import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthContext } from '../../services/auth.service';
import { StateService } from '../../services/state.service';
import { Cart } from '../../types';
import { getCart, removeFromCart, updateCartItem } from '../../utils/api';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
export interface CartResponse {
  cart: Cart;
}
@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  imports: [RouterLink, MatIconModule],
})
export class CartComponent {
  readonly authService = inject(AuthContext);
  readonly stateService = inject(StateService);
  readonly snackbar = inject(MatSnackBar);
  readonly isAuthenticated = this.authService.isAuthenticated;

  cartData = this.stateService.query<CartResponse>('cartData', getCart, {
    enabled: this.isAuthenticated,
  });

  async removeItem(id: string) {
    try {
      await removeFromCart(id);
      this.stateService.invalidateQuery('cartData');
      this.snackbar.open('Item removed');
    } catch (e) {
      this.snackbar.open('Failed to remove item');
    }
  }

  async updateItem(productId: string, quantity: number) {
    try {
      await updateCartItem(productId, quantity);
      this.stateService.invalidateQuery('cartData');
    } catch (e) {
      console.log(e);
      this.snackbar.open('Failed to update item');
    }
  }
}
