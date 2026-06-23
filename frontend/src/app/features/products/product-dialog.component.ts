import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { Category, Product } from '../../core/models/models';

export interface ProductDialogData {
  product: Product | null;
  categories: Category[];
}

@Component({
  selector: 'app-product-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.product ? 'Edit product' : 'New product' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form product-form">
        <mat-form-field appearance="outline">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>SKU</mat-label>
          <input matInput formControlName="sku" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Category</mat-label>
          <mat-select formControlName="category_id">
            <mat-option *ngFor="let c of data.categories" [value]="c.id">
              {{ c.name }}
            </mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Status</mat-label>
          <mat-select formControlName="status">
            <mat-option value="ACTIVE">Active</mat-option>
            <mat-option value="INACTIVE">Inactive</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Cost price</mat-label>
          <input matInput type="number" min="0" step="0.01" formControlName="cost_price" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Sale price</mat-label>
          <input matInput type="number" min="0" step="0.01" formControlName="sale_price" />
        </mat-form-field>

        <mat-form-field appearance="outline" *ngIf="!data.product">
          <mat-label>Initial quantity</mat-label>
          <input matInput type="number" min="0" formControlName="quantity" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Minimum stock</mat-label>
          <input matInput type="number" min="0" formControlName="min_stock" />
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="close()">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="form.invalid" (click)="save()">
        Save
      </button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .product-form {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px 16px;
        min-width: 480px;
      }
      @media (max-width: 560px) {
        .product-form {
          grid-template-columns: 1fr;
          min-width: auto;
        }
      }
    `,
  ],
})
export class ProductDialogComponent {
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    sku: ['', [Validators.required]],
    category_id: [null as number | null, [Validators.required]],
    status: ['ACTIVE', [Validators.required]],
    cost_price: [0, [Validators.required, Validators.min(0)]],
    sale_price: [0, [Validators.required, Validators.min(0)]],
    quantity: [0, [Validators.min(0)]],
    min_stock: [0, [Validators.min(0)]],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly ref: MatDialogRef<ProductDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ProductDialogData,
  ) {
    if (data.product) {
      const p = data.product;
      this.form.patchValue({
        name: p.name,
        sku: p.sku,
        category_id: p.category_id,
        status: p.status,
        cost_price: p.cost_price,
        sale_price: p.sale_price,
        min_stock: p.min_stock,
      });
    }
  }

  close(): void {
    this.ref.close();
  }

  save(): void {
    if (this.form.invalid) {
      return;
    }
    const value = this.form.getRawValue();
    const payload: any = {
      name: value.name,
      sku: value.sku,
      category_id: value.category_id,
      status: value.status,
      cost_price: value.cost_price,
      sale_price: value.sale_price,
      min_stock: value.min_stock,
    };
    if (!this.data.product) {
      payload.quantity = value.quantity;
    }
    this.ref.close(payload);
  }
}
