import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';

import { MovementType, Product, StockMovement } from '../../core/models/models';
import { MovementService } from '../../core/services/movement.service';
import { ProductService } from '../../core/services/product.service';
import { MovementDialogComponent } from './movement-dialog.component';

@Component({
  selector: 'app-movements',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTableModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Stock Movements</h1>
        <button mat-raised-button color="primary" (click)="openDialog()">
          <mat-icon>add</mat-icon> New movement
        </button>
      </div>

      <div class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Type</mat-label>
          <mat-select [(ngModel)]="typeFilter" (selectionChange)="load()">
            <mat-option [value]="null">All</mat-option>
            <mat-option value="INBOUND">Inbound</mat-option>
            <mat-option value="OUTBOUND">Outbound</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Product</mat-label>
          <mat-select [(ngModel)]="productFilter" (selectionChange)="load()">
            <mat-option [value]="null">All</mat-option>
            <mat-option *ngFor="let p of products" [value]="p.id">{{ p.name }}</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <mat-card>
        <table mat-table [dataSource]="movements" class="full-width">
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Date</th>
            <td mat-cell *matCellDef="let m">{{ m.created_at | date: 'medium' }}</td>
          </ng-container>
          <ng-container matColumnDef="product">
            <th mat-header-cell *matHeaderCellDef>Product</th>
            <td mat-cell *matCellDef="let m">
              {{ m.product?.name || '#' + m.product_id }}
            </td>
          </ng-container>
          <ng-container matColumnDef="type">
            <th mat-header-cell *matHeaderCellDef>Type</th>
            <td mat-cell *matCellDef="let m">
              <span [class]="m.type === 'INBOUND' ? 'badge-inbound' : 'badge-outbound'">
                <mat-icon class="type-icon">{{
                  m.type === 'INBOUND' ? 'arrow_downward' : 'arrow_upward'
                }}</mat-icon>
                {{ m.type }}
              </span>
            </td>
          </ng-container>
          <ng-container matColumnDef="quantity">
            <th mat-header-cell *matHeaderCellDef class="text-right">Quantity</th>
            <td mat-cell *matCellDef="let m" class="text-right">{{ m.quantity }}</td>
          </ng-container>
          <ng-container matColumnDef="reason">
            <th mat-header-cell *matHeaderCellDef>Reason</th>
            <td mat-cell *matCellDef="let m">{{ m.reason || '—' }}</td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
        <p *ngIf="!movements.length" class="empty">No movements found.</p>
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
      .type-icon {
        font-size: 16px;
        height: 16px;
        width: 16px;
        vertical-align: middle;
      }
    `,
  ],
})
export class MovementsComponent implements OnInit {
  movements: StockMovement[] = [];
  products: Product[] = [];
  typeFilter: MovementType | null = null;
  productFilter: number | null = null;
  columns = ['date', 'product', 'type', 'quantity', 'reason'];

  constructor(
    private readonly service: MovementService,
    private readonly productService: ProductService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.productService.list().subscribe((data) => (this.products = data));
    this.load();
  }

  load(): void {
    this.service
      .list({
        type: this.typeFilter ?? undefined,
        product_id: this.productFilter ?? undefined,
      })
      .subscribe((data) => (this.movements = data));
  }

  openDialog(): void {
    const ref = this.dialog.open(MovementDialogComponent, {
      data: { products: this.products },
    });
    ref.afterClosed().subscribe((result) => {
      if (!result) {
        return;
      }
      this.service.create(result).subscribe({
        next: () => {
          this.snackBar.open('Movement registered', 'OK', { duration: 2500 });
          this.refreshAll();
        },
        error: (err) =>
          this.snackBar.open(err?.error?.detail || 'Operation failed', 'Dismiss', {
            duration: 4000,
          }),
      });
    });
  }

  private refreshAll(): void {
    this.productService.list().subscribe((data) => (this.products = data));
    this.load();
  }
}
