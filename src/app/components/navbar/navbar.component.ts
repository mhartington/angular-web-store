import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { AuthContext } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { Notifier } from '../../services/notifier.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  imports: [RouterLink, MatIconModule],
})
export class NavbarComponent {
  private readonly authService = inject(AuthContext);
  private readonly notifier = inject(Notifier);

  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly itemCount = inject(CartService).itemCount;

  async logOutAccount() {
    try {
      await this.authService.logout();
      void this.notifier.open('Logged out successfully');
    } catch {
      void this.notifier.open('Failed to log out');
    }
  }
}
