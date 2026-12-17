import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthContext } from '../../services/auth.service';
import { QueryState } from '../../services/state.service';
import { Cart } from '../../types';
import { MatIconModule } from '@angular/material/icon';
import { getCart, logout } from '../../utils/api';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface CartResponse {
  cart: Cart;
}

@Component({
  selector: 'nav-bar',
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, MatIconModule],
})
export class NavbarComponent {
  readonly queryState = inject(QueryState);
  readonly authService = inject(AuthContext);
  readonly snackbar = inject(MatSnackBar);

  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly cartData = this.queryState.query<CartResponse>(
    {
    key: 'cartData',
    queryFn: getCart,
    enabled: this.isAuthenticated
    }
  );

  readonly cartItems = computed<{ quantity: number }>(() => {
    const items = this.cartData.value()?.cart?.items;
    const quantity = items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
    return { quantity };
  });
  async logOutAccount() {
    await logout();
    this.snackbar.open('Logged out successfully');
    this.queryState.invalidateQueries();
  }
}
