import { effect, inject, Injectable, signal } from '@angular/core';
import { User } from '../types/';
import { QueryState } from './state.service';
import { getProfile } from '../utils/api';

interface UserResponse {
  user: User;
}
@Injectable({
  providedIn: 'root',
})
export class AuthContext {
  private queryState = inject(QueryState);
  user = signal<User | unknown>({});
  isAuthenticated = signal(false);

  dataQuery = this.queryState.query<UserResponse>({
    key: 'userProfile',
    queryFn: getProfile,
    enabled: this.isAuthenticated,
  });
  constructor() {
    effect(() => {
      const data = this.dataQuery.value();
      if (data && data.user) {
        this.user.set(data.user);
        this.isAuthenticated.set(true);
      } else {
        this.isAuthenticated.set(false);
      }
    });
    this.dataQuery.reload();
  }
}
