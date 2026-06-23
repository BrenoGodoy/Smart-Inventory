import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Chart } from 'chart.js/auto';

import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardSummary } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    DecimalPipe,
    MatCardModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Dashboard</h1>
      </div>

      <div *ngIf="loading" class="loading">
        <mat-spinner diameter="40"></mat-spinner>
      </div>

      <ng-container *ngIf="!loading && summary as s">
        <div class="cards-grid">
          <mat-card class="stat-card">
            <mat-icon class="stat-icon blue">category</mat-icon>
            <div>
              <div class="stat-value">{{ s.total_products }}</div>
              <div class="stat-label">Total products</div>
            </div>
          </mat-card>
          <mat-card class="stat-card">
            <mat-icon class="stat-icon red">warning</mat-icon>
            <div>
              <div class="stat-value">{{ s.low_stock_count }}</div>
              <div class="stat-label">Low stock alerts</div>
            </div>
          </mat-card>
          <mat-card class="stat-card">
            <mat-icon class="stat-icon green">payments</mat-icon>
            <div>
              <div class="stat-value">{{ s.total_stock_value | number: '1.2-2' }}</div>
              <div class="stat-label">Stock value (cost)</div>
            </div>
          </mat-card>
          <mat-card class="stat-card">
            <mat-icon class="stat-icon teal">folder</mat-icon>
            <div>
              <div class="stat-value">{{ s.total_categories }}</div>
              <div class="stat-label">Categories</div>
            </div>
          </mat-card>
        </div>

        <div class="grid-2">
          <mat-card>
            <h2>Stock by category</h2>
            <div class="chart-container">
              <canvas #chartCanvas></canvas>
            </div>
          </mat-card>

          <mat-card>
            <h2>Latest movements</h2>
            <table mat-table [dataSource]="s.recent_movements" class="full-width">
              <ng-container matColumnDef="product">
                <th mat-header-cell *matHeaderCellDef>Product</th>
                <td mat-cell *matCellDef="let m">{{ m.product?.name || '#' + m.product_id }}</td>
              </ng-container>
              <ng-container matColumnDef="type">
                <th mat-header-cell *matHeaderCellDef>Type</th>
                <td mat-cell *matCellDef="let m">
                  <span [class]="m.type === 'INBOUND' ? 'badge-inbound' : 'badge-outbound'">
                    {{ m.type === 'INBOUND' ? '+ IN' : '- OUT' }}
                  </span>
                </td>
              </ng-container>
              <ng-container matColumnDef="quantity">
                <th mat-header-cell *matHeaderCellDef class="text-right">Qty</th>
                <td mat-cell *matCellDef="let m" class="text-right">{{ m.quantity }}</td>
              </ng-container>
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef>Date</th>
                <td mat-cell *matCellDef="let m">{{ m.created_at | date: 'short' }}</td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="movementColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: movementColumns"></tr>
            </table>
            <p *ngIf="!s.recent_movements.length" class="empty">No movements yet.</p>
          </mat-card>
        </div>
      </ng-container>
    </div>
  `,
  styles: [
    `
      .loading {
        display: flex;
        justify-content: center;
        padding: 60px;
      }
      .stat-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px;
      }
      .stat-icon {
        font-size: 36px;
        height: 36px;
        width: 36px;
        border-radius: 12px;
        padding: 10px;
      }
      .blue {
        color: var(--color-primary-dark);
        background: var(--color-primary-soft);
      }
      .red {
        color: #dc2626;
        background: #fef2f2;
      }
      .green {
        color: var(--color-primary-dark);
        background: var(--color-primary-muted);
      }
      .teal {
        color: #0d9488;
        background: #ccfbf1;
      }
      .stat-value {
        font-size: 1.75rem;
        font-weight: 700;
        letter-spacing: -0.025em;
        color: var(--color-text);
      }
      .stat-label {
        color: var(--color-text-muted);
        font-size: 0.8125rem;
        font-weight: 500;
        margin-top: 2px;
      }
      .grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
      }
      @media (max-width: 960px) {
        .grid-2 {
          grid-template-columns: 1fr;
        }
      }
      mat-card {
        padding: 20px;
      }
      mat-card h2 {
        font-size: 1.0625rem;
        font-weight: 600;
        letter-spacing: -0.01em;
        color: var(--color-text);
        margin: 0 0 16px;
      }
      .chart-container {
        position: relative;
        height: 300px;
      }
      .empty {
        color: var(--color-text-muted);
        text-align: center;
        padding: 16px;
        font-size: 0.875rem;
      }
    `,
  ],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  summary: DashboardSummary | null = null;
  loading = true;
  movementColumns = ['product', 'type', 'quantity', 'date'];
  private chart?: Chart;

  constructor(private readonly dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.summary().subscribe({
      next: (data) => {
        this.summary = data;
        this.loading = false;
        setTimeout(() => this.renderChart());
      },
      error: () => (this.loading = false),
    });
  }

  ngAfterViewInit(): void {
    if (this.summary) {
      this.renderChart();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private renderChart(): void {
    if (!this.chartCanvas || !this.summary) {
      return;
    }
    this.chart?.destroy();
    const data = this.summary.stock_by_category;
    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: data.map((d) => d.category_name),
        datasets: [
          {
            label: 'Units in stock',
            data: data.map((d) => d.total_quantity),
            backgroundColor: '#34d399',
            hoverBackgroundColor: '#10b981',
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } },
      },
    });
  }
}
