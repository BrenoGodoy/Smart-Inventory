import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';

import { Category } from '../../core/models/models';
import { CategoryService } from '../../core/services/category.service';
import { CategoryDialogComponent } from './category-dialog.component';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatIconModule,
    MatSnackBarModule,
    MatTableModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Categories</h1>
        <button mat-raised-button color="primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> New category
        </button>
      </div>

      <mat-card>
        <table mat-table [dataSource]="categories" class="full-width">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let c">{{ c.name }}</td>
          </ng-container>
          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>Description</th>
            <td mat-cell *matCellDef="let c">{{ c.description || '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="text-right">Actions</th>
            <td mat-cell *matCellDef="let c" class="text-right">
              <button mat-icon-button color="primary" (click)="openDialog(c)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="remove(c)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
        <p *ngIf="!categories.length" class="empty">No categories yet.</p>
      </mat-card>
    </div>
  `,
  styles: [
    `
      mat-card {
        padding: 8px;
      }
      .empty {
        color: var(--color-text-muted);
        text-align: center;
        padding: 24px;
        font-size: 0.875rem;
      }
    `,
  ],
})
export class CategoriesComponent implements OnInit {
  categories: Category[] = [];
  columns = ['name', 'description', 'actions'];

  constructor(
    private readonly service: CategoryService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.list().subscribe((data) => (this.categories = data));
  }

  openDialog(category?: Category): void {
    const ref = this.dialog.open(CategoryDialogComponent, {
      data: category ?? null,
    });
    ref.afterClosed().subscribe((result) => {
      if (!result) {
        return;
      }
      const request = category
        ? this.service.update(category.id, result)
        : this.service.create(result);
      request.subscribe({
        next: () => {
          this.snackBar.open('Category saved', 'OK', { duration: 2500 });
          this.load();
        },
        error: (err) => this.notifyError(err),
      });
    });
  }

  remove(category: Category): void {
    if (!confirm(`Delete category "${category.name}"?`)) {
      return;
    }
    this.service.delete(category.id).subscribe({
      next: () => {
        this.snackBar.open('Category deleted', 'OK', { duration: 2500 });
        this.load();
      },
      error: (err) => this.notifyError(err),
    });
  }

  private notifyError(err: any): void {
    this.snackBar.open(err?.error?.detail || 'Operation failed', 'Dismiss', {
      duration: 4000,
    });
  }
}
