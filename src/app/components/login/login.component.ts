import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthContext } from '../../services/auth.service';
import { login } from '../../utils/api';
import { MatSnackBar } from '@angular/material/snack-bar';
import { QueryState } from '../../services/state.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ReactiveFormsModule],
})
export class LoginComponent {
  readonly loginForm: FormGroup;
  readonly queryState = inject(QueryState);
  readonly authService = inject(AuthContext);
  readonly fb = inject(FormBuilder);
  readonly router = inject(Router);
  readonly snackbar = inject(MatSnackBar);
  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  async mockLogin() {
    const { email, password } = this.loginForm.value;
    try {
      await login(email, password);
      this.queryState.invalidateQueries();
      this.snackbar.open('Logged in successfully');
      this.router.navigate(['/']);
    } catch (e) {
      this.snackbar.open('Invalid credentials');
    }
  }
}
