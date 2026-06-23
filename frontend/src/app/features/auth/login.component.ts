import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  template: `
    <div class="login-wrapper">
      <mat-card class="login-card">
        <mat-progress-bar *ngIf="loading" mode="indeterminate"></mat-progress-bar>
        <div class="login-brand">
          <mat-icon>inventory_2</mat-icon>
          <h1>Smart Inventory</h1>
          <p>Sign in to manage your stock</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="username" />
            <mat-icon matSuffix>mail</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Password</mat-label>
            <input
              matInput
              [type]="hide ? 'password' : 'text'"
              formControlName="password"
              autocomplete="current-password"
            />
            <button
              type="button"
              mat-icon-button
              matSuffix
              (click)="hide = !hide"
              tabindex="-1"
            >
              <mat-icon>{{ hide ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
          </mat-form-field>

          <p class="error" *ngIf="error">{{ error }}</p>

          <button
            mat-raised-button
            color="primary"
            class="full-width"
            type="submit"
            [disabled]="form.invalid || loading"
          >
            Sign in
          </button>

          <p class="hint">Default admin: admin&#64;smartinventory.com / admin123</p>
        </form>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .login-wrapper {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(145deg, #ecfdf5 0%, #d1fae5 45%, #a7f3d0 100%);
        padding: 16px;
      }
      .login-card {
        width: 100%;
        max-width: 420px;
        padding: 32px;
        border-radius: var(--radius-lg);
        border: 1px solid var(--color-border);
        box-shadow: var(--shadow-md);
      }
      .login-brand {
        text-align: center;
        margin-bottom: 24px;
      }
      .login-brand mat-icon {
        font-size: 40px;
        height: 40px;
        width: 40px;
        color: var(--color-primary);
        background: var(--color-primary-muted);
        border-radius: 12px;
        padding: 10px;
        box-sizing: content-box;
      }
      .login-brand h1 {
        margin: 14px 0 6px;
        font-size: 1.625rem;
        font-weight: 700;
        letter-spacing: -0.025em;
        color: var(--color-text);
      }
      .login-brand p {
        margin: 0;
        color: var(--color-text-muted);
        font-size: 0.9375rem;
      }
      form {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .error {
        color: #dc2626;
        margin: 0 0 8px;
        text-align: center;
        font-size: 0.875rem;
        font-weight: 500;
      }
      .hint {
        margin-top: 20px;
        text-align: center;
        color: var(--color-text-muted);
        font-size: 0.8125rem;
      }
    `,
  ],
})
export class LoginComponent {
  form = this.fb.nonNullable.group({
    email: ['admin@smartinventory.com', [Validators.required, Validators.email]],
    password: ['admin123', [Validators.required]],
  });
  loading = false;
  hide = true;
  error = '';

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  submit(): void {
    if (this.form.invalid) {
      return;
    }
    this.loading = true;
    this.error = '';
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.detail || 'Unable to sign in. Please try again.';
      },
    });
  }
}
