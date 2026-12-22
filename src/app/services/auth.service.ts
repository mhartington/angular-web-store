import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { getProfile, login, logout } from '../utils/api';
import { QueryState } from './state.service';

@Injectable({
  providedIn: 'root',
})
export class AuthContext {
  private readonly queryState = inject(QueryState);

  // Whether a session may exist. The server never has the user's cookie, so it doesn't check.
  private readonly checkSession = signal(isPlatformBrowser(inject(PLATFORM_ID)));

  private readonly profile = this.queryState.query({
    key: 'userProfile',
    queryFn: getProfile,
    enabled: this.checkSession,
  });

  // The query keeps its old value when a refetch fails, so a failed check must be handled here.
  readonly user = computed(() =>
    this.profile.error() ? null : (this.profile.value()?.user ?? null),
  );
  readonly isAuthenticated = computed(() => this.user() !== null);
  /** Whether it isn't known yet if the user is signed in. */
  readonly isChecking = computed(() => !this.isAuthenticated() && this.profile.isLoading());

  /** Resolves once the current profile check has succeeded or failed. */
  whenReady(): Promise<void> {
    return this.profile.whenSettled();
  }

  /** Rejects if the credentials are wrong or the profile can't be loaded afterwards. */
  async login(email: string, password: string): Promise<void> {
    await login(email, password);
    this.queryState.reset();
    this.checkSession.set(true);
    await this.profile.reload();
    if (!this.isAuthenticated()) {
      throw new Error('Failed to load the user profile after login');
    }
  }

  /** Rejects if the request fails, in which case the user stays signed in. */
  async logout(): Promise<void> {
    await logout();
    // Disables the profile query, which signs the user out and so disables the cart query too.
    this.checkSession.set(false);
  }
}
