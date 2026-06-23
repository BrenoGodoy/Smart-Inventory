import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { Product } from '../../core/models/models';

@Component({
  selector: 'app-movement-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  template: `
    <h2 mat-dialog-title>Register stock movement</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="dialog-form">
        <mat-button-toggle-group formControlName="type" class="type-toggle">
          <mat-button-toggle value="INBOUND">
            <mat-icon>arrow_downward</mat-icon> Inbound
          </mat-button-toggle>
          <mat-button-toggle value="OUTBOUND">
            <mat-icon>arrow_upward</mat-icon> Outbound
          </mat-button-toggle>
        </mat-button-toggle-group>

        <mat-form-field appearance="outline">
          <mat-label>Product</mat-label>
          <mat-select formControlName="product_id">
            <mat-option *ngFor="let p of data.products" [value]="p.id">
              {{ p.name }} ({{ p.sku }}) — stock: {{ p.quantity }}
            </mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Quantity</mat-label>
          <input matInput type="number" min="1" formControlName="quantity" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Reason</mat-label>
          <input matInput formControlName="reason" placeholder="e.g. Sale order, restock" />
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
      .type-toggle {
        margin-bottom: 12px;
      }
      mat-icon {
        margin-right: 4px;
      }
    `,
  ],
})
export class MovementDialogComponent {
  form = this.fb.nonNullable.group({
    type: ['INBOUND', [Validators.required]],
    product_id: [null as number | null, [Validators.required]],
    quantity: [1, [Validators.required, Validators.min(1)]],
    reason: [''],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly ref: MatDialogRef<MovementDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { products: Product[] },
  ) {}

  close(): void {
    this.ref.close();
  }

  save(): void {
    if (this.form.invalid) {
      return;
    }
    this.ref.close(this.form.getRawValue());
  }
}
