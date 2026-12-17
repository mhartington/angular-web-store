import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { QueryState } from '../../services/state.service';
import { checkout } from '../../utils/api';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ReactiveFormsModule],
})
export class CheckoutComponent {
  readonly queryState = inject(QueryState);
  private router = inject(Router)
  readonly fb = inject(FormBuilder);

  isPending = signal(false);
  shippingAddress: FormGroup;

  constructor() {
    this.shippingAddress = this.fb.group({
      street: [''],
      city: [''],
      state: [''],
      country: [''],
      zip: [''],
    });
  }
  async checkout() {
    this.isPending.set(true);
    const shippingAddress = this.shippingAddress.value;
    await checkout(shippingAddress);
    this.isPending.set(false);
    this.queryState.invalidateQuery('cartData');
    this.router.navigate(['/']);
  }
}
