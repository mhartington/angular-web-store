import { NgOptimizedImage } from '@angular/common';
import { Component, ElementRef, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { AuthContext } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { Notifier } from '../../services/notifier.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  imports: [RouterLink, MatIconModule, NgOptimizedImage],
})
export class CartComponent {
  private readonly cartService = inject(CartService);
  private readonly notifier = inject(Notifier);
  private readonly region = viewChild<ElementRef<HTMLElement>>('region');

  private readonly auth = inject(AuthContext);

  readonly isAuthenticated = this.auth.isAuthenticated;
  readonly isCheckingSession = this.auth.isChecking;
  readonly cart = this.cartService.cart;
  readonly error = this.cartService.error;
  readonly isLoading = this.cartService.isLoading;

  /** Ids of the products that have a change request in progress. */
  private readonly changing = signal<ReadonlySet<string>>(new Set());
  /** Ids of the changed products whose new quantity isn't in `cart` yet. */
  private readonly outdated = linkedSignal<unknown, ReadonlySet<string>>({
    source: this.cart,
    computation: () => new Set(),
  });

  /** Whether the product must not be changed now, as its shown quantity is about to change. */
  isPending(productId: string) {
    return (
      this.changing().has(productId) || (this.isLoading() && this.outdated().has(productId))
    );
  }

  async updateItem(productId: string, quantity: number, button: HTMLElement) {
    if (quantity < 1) {
      return this.removeItem(productId, button);
    }
    await this.mutate(
      productId,
      () => this.cartService.updateQuantity(productId, quantity),
      'Failed to update item',
    );
  }

  async removeItem(productId: string, button: HTMLElement) {
    const removed = await this.mutate(
      productId,
      () => this.cartService.remove(productId),
      'Failed to remove item',
    );
    if (!removed) return;

    void this.notifier.open('Item removed');
    // The row goes away with its buttons, so keep keyboard focus in the cart.
    if (document.activeElement === button) this.focusRegion();
  }

  retry() {
    // The retry button goes away while the cart loads.
    this.focusRegion();
    this.cartService.reload();
  }

  /** Runs one change at a time per product. Returns whether the change succeeded. */
  private async mutate(productId: string, change: () => Promise<void>, failureMessage: string) {
    if (this.isPending(productId)) return false;

    this.changing.update((ids) => new Set(ids).add(productId));
    try {
      await change();
      this.outdated.update((ids) => new Set(ids).add(productId));
      return true;
    } catch {
      void this.notifier.open(failureMessage);
      return false;
    } finally {
      this.changing.update((ids) => new Set([...ids].filter((id) => id !== productId)));
    }
  }

  private focusRegion() {
    this.region()?.nativeElement.focus({ preventScroll: true });
  }
}
