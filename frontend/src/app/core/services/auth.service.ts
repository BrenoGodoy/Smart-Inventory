import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthToken, User } from '../models/models';

const TOKEN_KEY = 'smart_inventory_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = `${environment.apiUrl}/auth`;
  readonly currentUser = signal<User | null>(null);

  constructor(private readonly http: HttpClient) {}

  login(email: string, password: string): Observable<AuthToken> {
    return this.http
      .post<AuthToken>(`${this.api}/login`, { email, password })
      .pipe(tap((res) => this.setToken(res.access_token)));
  }

  loadProfile(): Observable<User> {
    return this.http
      .get<User>(`${this.api}/me`)
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.currentUser.set(null);
  }

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  get isAuthenticated(): boolean {
    return !!this.token;
  }

  private setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }
}
