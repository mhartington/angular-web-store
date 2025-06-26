import { Component, inject, signal } from '@angular/core';
import { StateService } from '../../services/state.service';
import { checkout } from '../../utils/api';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  imports: [ReactiveFormsModule],
})
export class CheckoutComponent {
  readonly stateService = inject(StateService);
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
    this.stateService.invalidateQuery('cartData');
    this.router.navigate(['/']);
  }
}
