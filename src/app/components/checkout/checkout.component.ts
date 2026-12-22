import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { form, FormField, pattern, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { checkout, type ShippingAddress } from '../../utils/api';
import { Notifier } from '../../services/notifier.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  imports: [FormField, RouterLink],
})
export class CheckoutComponent {
  private readonly cartService = inject(CartService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly notifier = inject(Notifier);

  // `cart()` is null until it loads, so an unloaded cart doesn't count as empty.
  protected readonly cartIsEmpty = computed(() => this.cartService.cart()?.items.length === 0);

  private readonly shippingAddress = signal<ShippingAddress>({
    street: '',
    city: '',
    state: '',
    country: '',
    zip: '',
  });

  protected readonly checkoutForm = form(
    this.shippingAddress,
    (address) => {
      required(address.street, { message: 'Street address is required.' });
      required(address.city, { message: 'City is required.' });
      required(address.state, { message: 'State is required.' });
      required(address.country, { message: 'Country is required.' });
      required(address.zip, { message: 'ZIP code is required.' });
      pattern(address.zip, /^\d{5}$/, { message: 'ZIP code must be 5 digits.' });
    },
    {
      experimentalWebMcpTool: {
        name: 'placeOrder',
        description:
          'Places an order for everything in the cart, shipped to the given address, and charges the saved credit card.',
        annotations: { consequentialHint: true },
      },
      submission: {
        action: () => this.placeOrder(),
        onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );

  protected async onSubmit(event: Event) {
    event.preventDefault();
    // A failed submission leaves its error on the form, and submit() skips the action while the form
    // is invalid. Writing a new model value clears that error, so the user can retry unchanged.
    this.checkoutForm().value.update((address) => ({ ...address }));
    await submit(this.checkoutForm);
  }

  // Returning an error (instead of only showing a snackbar) is what lets the agent know it failed.
  private async placeOrder() {
    const cart = this.cartService.cart();
    if (this.cartService.isLoading()) {
      return { kind: 'cartLoading', message: 'Your cart is still loading. Please try again.' };
    }
    if (!cart || this.cartService.error()) {
      this.cartService.reload();
      return { kind: 'cartUnavailable', message: "Couldn't load your cart. Please try again." };
    }
    if (cart.items.length === 0) {
      return { kind: 'emptyCart', message: 'Your cart is empty. Add a product before ordering.' };
    }

    try {
      await checkout(this.shippingAddress());
    } catch {
      // The inline error isn't visible once the user has left the page.
      if (this.isLeaving()) {
        void this.notifier.open('Failed to place order. Please try again.');
      }
      return { kind: 'serverError', message: "Couldn't place the order. Please try again." };
    }

    void this.notifier.open('Order placed!');
    this.cartService.reload();
    if (!this.isLeaving()) {
      await this.router.navigate(['/']);
    }
    return undefined;
  }

  private isLeaving() {
    return this.destroyRef.destroyed || this.router.currentNavigation() !== null;
  }
}
