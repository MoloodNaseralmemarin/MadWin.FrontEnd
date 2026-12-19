import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';

import { CategoryMenuItem } from '../models';

/**
 * Storefront category menu, backed by `GET /api/categories/menu`.
 *
 * The endpoint returns the flat, ordered list of ready-made categories that
 * are active, menu-visible and not soft-deleted — so this service only
 * caches it and exposes it as a signal. Components read {@link items} and
 * never deal with filtering, sorting or mock data.
 */
@Injectable({ providedIn: 'root' })
export class CategoryMenuService {
  private readonly http = inject(HttpClient);

  private readonly itemsSignal = signal<CategoryMenuItem[]>([]);

  /** Menu items in `displayOrder` (empty until the first successful load). */
  readonly items = this.itemsSignal.asReadonly();

  /** Guards a single in-flight or completed request. */
  private loading = false;

  /**
   * Fetches the menu once. Safe to call from every component that needs it —
   * additional calls are ignored while a request is in flight or after it
   * succeeded. A failed load clears the guard so the next call can retry.
   */
  load(): void {
    if (this.loading) {
      return;
    }

    this.loading = true;
    this.http.get<CategoryMenuItem[]>('/api/categories/menu').subscribe({
      next: (items) => this.itemsSignal.set(items),
      error: (error) => {
        console.error('Category menu could not be loaded', error);
        this.loading = false;
      },
    });
  }
}
