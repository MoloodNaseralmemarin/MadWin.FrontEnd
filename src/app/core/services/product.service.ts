import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CategoryMenuItem, ProductDetail, ProductListItem } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/products`;

  getProducts(options?: { categoryId?: string; brandId?: string }): Observable<ProductListItem[]> {
    let params = new HttpParams();
    if (options?.categoryId) params = params.set('categoryId', options.categoryId);
    if (options?.brandId) params = params.set('brandId', options.brandId);
    return this.http.get<ProductListItem[]>(this.baseUrl, { params });
  }

  getDiscounted(count = 8): Observable<ProductListItem[]> {
    return this.http.get<ProductListItem[]>(`${this.baseUrl}/discounted`, {
      params: new HttpParams().set('count', count),
    });
  }

  getBySlug(slug: string): Observable<ProductDetail> {
    return this.http.get<ProductDetail>(`${this.baseUrl}/by-slug/${encodeURIComponent(slug)}`);
  }
}
