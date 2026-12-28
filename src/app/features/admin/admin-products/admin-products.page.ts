import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { FaNumPipe } from '../../../shared/pipes/fa-price.pipe';

interface AdminProduct {
  id: string;
  productCode: string | null;
  title: string;
  slug: string | null;
  price: number;
  discountedPrice: number | null;
  unitPrice?: number | null;
  unitName?: string;
  unitSize?: number;
  mainImageFileName: string | null;
  isAvailable: boolean;
  categoryTitle: string | null;
  brandTitle: string | null;
}

@Component({
  selector: 'app-admin-products-page',
  imports: [DecimalPipe, RouterLink, FaNumPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block; font-size:14px;' },
  templateUrl: './admin-products.page.html',
  styleUrl: './admin-products.page.css',
})
export class AdminProductsPage {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly baseUrl = environment.apiBaseUrl;

  readonly pageSize = 10;
  readonly products = signal<AdminProduct[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly page = signal(1);
  readonly highlightId = signal<string | null>(this.route.snapshot.queryParamMap.get('highlight'));

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.products().length / this.pageSize)));
  readonly pagedProducts = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.products().slice(start, start + this.pageSize);
  });
  readonly pages = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  constructor() {
    this.http.get<AdminProduct[]>(`${this.baseUrl}/products/admin`).subscribe({
      next: (items) => {
        const list = items ?? [];
        this.products.set(list);
        this.loading.set(false);
        const hid = this.highlightId();
        if (hid) {
          const idx = list.findIndex(p => p.id === hid);
          if (idx >= 0) {
            this.page.set(Math.floor(idx / this.pageSize) + 1);
            setTimeout(() => document.getElementById('product-row-' + hid)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
          }
        }
      },
      error: (err) => {
        const msg = err?.status === 403
          ? 'دسترسی ندارید. با حساب مدیر/اپراتور/انباردار وارد شوید.'
          : 'خطا در دریافت محصولات. مطمئن شوید API اجراست و وارد حساب کاربری شده‌اید.';
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  goTo(p: number): void { this.page.set(Math.min(Math.max(1, p), this.totalPages())); }
  prev(): void { this.goTo(this.page() - 1); }
  next(): void { this.goTo(this.page() + 1); }
}
