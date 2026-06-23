import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Product, ProductFilters } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly api = `${environment.apiUrl}/products`;

  constructor(private readonly http: HttpClient) {}

  list(filters: ProductFilters = {}): Observable<Product[]> {
    let params = new HttpParams();
    if (filters.category_id != null) {
      params = params.set('category_id', filters.category_id);
    }
    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.low_stock) {
      params = params.set('low_stock', true);
    }
    if (filters.search) {
      params = params.set('search', filters.search);
    }
    return this.http.get<Product[]>(this.api, { params });
  }

  create(payload: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(this.api, payload);
  }

  update(id: number, payload: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.api}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
