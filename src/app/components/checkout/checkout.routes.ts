import { Routes } from '@angular/router';
import { provideExperimentalWebMcpForms } from '@angular/forms/signals';
import { CheckoutComponent } from './checkout.component';

// Provided here and not in app.config.ts, which would put the forms code in the initial bundle.
export const checkoutRoutes: Routes = [
  {
    path: '',
    component: CheckoutComponent,
    providers: [provideExperimentalWebMcpForms()],
  },
];
