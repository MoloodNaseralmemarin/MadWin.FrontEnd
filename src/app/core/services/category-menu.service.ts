import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';

import { environment } from '../../../environments/environment';
import { CategoryMenuItem } from '../models';

@Injectable({ providedIn: 'root' })
export class CategoryMenuService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/categories`;

  private readonly itemsSignal = signal<CategoryMenuItem[]>([]);
  readonly items = this.itemsSignal.asReadonly();
  private loading = false;

  load(): void {
    if (this.loading) return;
    this.loading = true;
    this.http.get<CategoryMenuItem[]>(`${this.baseUrl}/menu`).subscribe({
      next: (items) => this.itemsSignal.set(items),
      error: (error) => {
        console.error('Category menu could not be loaded', error);
        this.loading = false;
      },
    });
  }
}
