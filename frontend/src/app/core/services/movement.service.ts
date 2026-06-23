import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { MovementType, StockMovement } from '../models/models';

@Injectable({ providedIn: 'root' })
export class MovementService {
  private readonly api = `${environment.apiUrl}/stock-movements`;

  constructor(private readonly http: HttpClient) {}

  list(filters: { product_id?: number; type?: MovementType; limit?: number } = {}): Observable<
    StockMovement[]
  > {
    let params = new HttpParams();
    if (filters.product_id != null) {
      params = params.set('product_id', filters.product_id);
    }
    if (filters.type) {
      params = params.set('type', filters.type);
    }
    if (filters.limit != null) {
      params = params.set('limit', filters.limit);
    }
    return this.http.get<StockMovement[]>(this.api, { params });
  }

  create(payload: {
    product_id: number;
    type: MovementType;
    quantity: number;
    reason?: string | null;
  }): Observable<StockMovement> {
    return this.http.post<StockMovement>(this.api, payload);
  }
}
