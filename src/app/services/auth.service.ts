import { effect, inject, Injectable, signal } from '@angular/core';
import { User } from '../types/';
import { StateService } from './state.service';
import { getProfile } from '../utils/api';

interface UserResponse {
  user: User;
}
@Injectable({
  providedIn: 'root',
})
export class AuthContext {
  private stateService = inject(StateService);
  user = signal<User | unknown>({});
  isAuthenticated = signal(false);

  dataQuery = this.stateService.query<UserResponse>('userProfile', getProfile, {
    enabled: this.isAuthenticated,
  });
  constructor() {
    effect(() => {
      const data = this.dataQuery.data();
      if (data && data.user) {
        this.user.set(data.user);
        this.isAuthenticated.set(true);
      } else {
        this.isAuthenticated.set(false);
      }
    });
  this.dataQuery.refetch();
  }
}
