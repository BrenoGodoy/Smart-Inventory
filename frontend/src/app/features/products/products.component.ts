import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import {
  Category,
  Product,
  ProductFilters,
  ProductStatus,
} from '../../core/models/models';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { ProductDialogComponent } from './product-dialog.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTableModule,
    MatTooltipModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Products</h1>
        <button mat-raised-button color="primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> New product
        </button>
      </div>

      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Search</mat-label>
          <input matInput [(ngModel)]="filters.search" (keyup.enter)="load()" placeholder="Name or SKU" />
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Category</mat-label>
          <mat-select [(ngModel)]="filters.category_id" (selectionChange)="load()">
            <mat-option [value]="null">All</mat-option>
            <mat-option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="filters.status" (selectionChange)="load()">
            <mat-option [value]="null">All</mat-option>
            <mat-option value="ACTIVE">Active</mat-option>
            <mat-option value="INACTIVE">Inactive</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-checkbox [(ngModel)]="filters.low_stock" (change)="load()">
          Low stock only
        </mat-checkbox>
      </div>

      <mat-card>
        <table mat-table [dataSource]="products" class="full-width">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let p">
              {{ p.name }}
              <mat-icon
                *ngIf="p.is_low_stock"
                class="alert-icon"
                matTooltip="Stock at or below minimum"
                >warning</mat-icon
              >
            </td>
          </ng-container>
          <ng-container matColumnDef="sku">
            <th mat-header-cell *matHeaderCellDef>SKU</th>
            <td mat-cell *matCellDef="let p">{{ p.sku }}</td>
          </ng-container>
          <ng-container matColumnDef="category">
            <th mat-header-cell *matHeaderCellDef>Category</th>
            <td mat-cell *matCellDef="let p">{{ p.category?.name || '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="cost_price">
            <th mat-header-cell *matHeaderCellDef class="text-right">Cost</th>
            <td mat-cell *matCellDef="let p" class="text-right">
              {{ p.cost_price | number: '1.2-2' }}
            </td>
          </ng-container>
          <ng-container matColumnDef="sale_price">
            <th mat-header-cell *matHeaderCellDef class="text-right">Sale</th>
            <td mat-cell *matCellDef="let p" class="text-right">
              {{ p.sale_price | number: '1.2-2' }}
            </td>
          </ng-container>
          <ng-container matColumnDef="quantity">
            <th mat-header-cell *matHeaderCellDef class="text-right">Qty</th>
            <td mat-cell *matCellDef="let p" class="text-right" [class.low-stock]="p.is_low_stock">
              {{ p.quantity }} / {{ p.min_stock }}
            </td>
          </ng-container>
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let p">
              <span
                class="status-chip"
                [class.status-active]="p.status === 'ACTIVE'"
                [class.status-inactive]="p.status === 'INACTIVE'"
                >{{ p.status }}</span
              >
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="text-right">Actions</th>
            <td mat-cell *matCellDef="let p" class="text-right">
              <button mat-icon-button color="primary" (click)="openDialog(p)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="remove(p)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
        <p *ngIf="!products.length" class="empty">No products found.</p>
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
      .alert-icon {
        color: #d97706;
        font-size: 18px;
        height: 18px;
        width: 18px;
        vertical-align: middle;
        margin-left: 4px;
      }
    `,
  ],
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  filters: ProductFilters = {
    search: '',
    category_id: null,
    status: null as ProductStatus | null,
    low_stock: false,
  };
  columns = [
    'name',
    'sku',
    'category',
    'cost_price',
    'sale_price',
    'quantity',
    'status',
    'actions',
  ];

  constructor(
    private readonly service: ProductService,
    private readonly categoryService: CategoryService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.categoryService.list().subscribe((data) => (this.categories = data));
    this.load();
  }

  load(): void {
    this.service.list(this.filters).subscribe((data) => (this.products = data));
  }

  openDialog(product?: Product): void {
    const ref = this.dialog.open(ProductDialogComponent, {
      data: { product: product ?? null, categories: this.categories },
    });
    ref.afterClosed().subscribe((result) => {
      if (!result) {
        return;
      }
      const request = product
        ? this.service.update(product.id, result)
        : this.service.create(result);
      request.subscribe({
        next: () => {
          this.snackBar.open('Product saved', 'OK', { duration: 2500 });
          this.load();
        },
        error: (err) => this.notifyError(err),
      });
    });
  }

  remove(product: Product): void {
    if (!confirm(`Delete product "${product.name}"?`)) {
      return;
    }
    this.service.delete(product.id).subscribe({
      next: () => {
        this.snackBar.open('Product deleted', 'OK', { duration: 2500 });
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
