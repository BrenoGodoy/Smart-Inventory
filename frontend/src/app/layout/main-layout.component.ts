import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';

import { AuthService } from '../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
  ],
  template: `
    <mat-sidenav-container class="layout">
      <mat-sidenav mode="side" opened class="sidenav">
        <div class="brand">
          <mat-icon>inventory_2</mat-icon>
          <span>Smart Inventory</span>
        </div>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/products" routerLinkActive="active">
            <mat-icon matListItemIcon>category</mat-icon>
            <span matListItemTitle>Products</span>
          </a>
          <a mat-list-item routerLink="/categories" routerLinkActive="active">
            <mat-icon matListItemIcon>folder</mat-icon>
            <span matListItemTitle>Categories</span>
          </a>
          <a mat-list-item routerLink="/movements" routerLinkActive="active">
            <mat-icon matListItemIcon>swap_vert</mat-icon>
            <span matListItemTitle>Stock Movements</span>
          </a>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="topbar">
          <span class="spacer"></span>
          <button mat-button class="user-btn" [matMenuTriggerFor]="menu">
            <mat-icon>account_circle</mat-icon>
            {{ auth.currentUser()?.name || 'Account' }}
          </button>
          <mat-menu #menu="matMenu">
            <button mat-menu-item disabled>
              {{ auth.currentUser()?.email }}
            </button>
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon>
              <span>Logout</span>
            </button>
          </mat-menu>
        </mat-toolbar>

        <div class="content">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [
    `
      .layout {
        height: 100vh;
        background: var(--color-background);
      }
      .sidenav {
        width: 260px;
        background: var(--color-sidebar-bg);
        border-right: 1px solid var(--color-sidebar-border);
        box-shadow: var(--shadow-sm);
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 22px 20px;
        font-size: 1.125rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: var(--color-text);
        border-bottom: 1px solid var(--color-sidebar-border);
      }
      .brand mat-icon {
        color: var(--color-primary);
        background: var(--color-primary-muted);
        border-radius: 10px;
        padding: 6px;
        font-size: 24px;
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .sidenav .mat-mdc-list-item {
        color: var(--color-text-secondary);
        border-radius: 8px;
        margin: 2px 10px;
        width: calc(100% - 20px);
        font-weight: 500;
        font-size: 0.9375rem;
      }
      .sidenav a.active {
        background: var(--color-sidebar-active);
        color: var(--color-sidebar-active-text);
        font-weight: 600;
      }
      .sidenav a.active mat-icon {
        color: var(--color-primary);
      }
      .sidenav mat-icon {
        color: var(--color-text-muted);
      }
      .topbar {
        position: sticky;
        top: 0;
        z-index: 10;
        background: var(--color-surface);
        color: var(--color-text);
        border-bottom: 1px solid var(--color-border);
        box-shadow: var(--shadow-sm);
      }
      .user-btn {
        color: var(--color-text-secondary);
        font-weight: 500;
        font-size: 0.9375rem;
      }
      .user-btn mat-icon {
        color: var(--color-primary);
      }
      .content {
        min-height: calc(100vh - 64px);
        background: var(--color-background);
      }
    `,
  ],
})
export class MainLayoutComponent implements OnInit {
  constructor(
    public readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    if (!this.auth.currentUser()) {
      this.auth.loadProfile().subscribe({ error: () => {} });
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
