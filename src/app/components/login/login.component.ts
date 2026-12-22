import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthContext } from '../../services/auth.service';
import { Notifier } from '../../services/notifier.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  imports: [ReactiveFormsModule],
})
export class LoginComponent {
  private readonly authService = inject(AuthContext);
  private readonly router = inject(Router);
  private readonly notifier = inject(Notifier);

  protected readonly loginForm = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected readonly isPending = signal(false);
  protected readonly isInvalid = toSignal(
    this.loginForm.statusChanges.pipe(map(() => this.loginForm.invalid)),
    { initialValue: this.loginForm.invalid },
  );

  protected async login() {
    if (this.isPending() || this.loginForm.invalid) return;

    const { email, password } = this.loginForm.getRawValue();
    this.isPending.set(true);
    try {
      await this.authService.login(email, password);
      void this.notifier.open('Logged in successfully');
      await this.router.navigate(['/']);
    } catch {
      void this.notifier.open('Login failed. Check your email and password and try again.');
    } finally {
      this.isPending.set(false);
    }
  }
}
