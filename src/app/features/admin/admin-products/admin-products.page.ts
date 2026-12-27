import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { FaNumPipe } from '../../../shared/pipes/fa-price.pipe';

interface AdminProduct {
  id: string;
  title: string;
  slug: string | null;
  price: number;
  discountedPrice: number | null;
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
  template: `
    <section class="mx-auto max-w-7xl px-4 py-8">
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="m-0 text-2xl font-bold text-ink-900">مدیریت محصولات</h1>
          <p class="mt-1 text-ink-500">لیست محصولات ({{ products().length | faNum }} کالا)</p>
        </div>
        <a routerLink="/" class="rounded-lg border border-ink-200 px-3 py-2 text-ink-700 hover:bg-ink-50">بازگشت به فروشگاه</a>
      </div>

      @if (loading()) {
        <div class="rounded-xl border border-ink-200 bg-white p-6 text-ink-500">در حال بارگذاری...</div>
      } @else if (error()) {
        <div class="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">{{ error() }}</div>
      } @else {
        <div class="overflow-x-auto rounded-xl border border-ink-200 bg-white">
          <table class="min-w-full border-collapse text-right" style="font-size:14px;">
            <thead class="bg-ink-50 text-ink-700">
              <tr>
                <th class="px-3 py-3 font-semibold">#</th>
                <th class="px-3 py-3 font-semibold">نام محصول</th>
                <th class="px-3 py-3 font-semibold">دسته‌بندی</th>
                <th class="px-3 py-3 font-semibold">قیمت</th>
                <th class="px-3 py-3 font-semibold">واحد فروش</th>
                <th class="px-3 py-3 font-semibold">وضعیت</th>
                <th class="px-3 py-3 font-semibold">عملیات</th>
              </tr>
            </thead>
            <tbody>
              @for (p of pagedProducts(); track p.id; let i = $index) {
                <tr class="border-t border-ink-100 align-middle transition-colors" [class.bg-amber-100]="p.id === highlightId()" [class.ring-1]="p.id === highlightId()" [class.ring-amber-300]="p.id === highlightId()" [attr.id]="'product-row-' + p.id">
                  <td class="px-3 py-3 text-ink-500">{{ ((page() - 1) * pageSize + i + 1) | faNum }}</td>
                  <td class="px-3 py-3 font-medium text-ink-900">{{ p.title }}</td>
                  <td class="px-3 py-3 text-ink-600">{{ p.categoryTitle || '-' }}</td>
                  <td class="px-3 py-3 text-ink-800">{{ p.price | number | faNum }} تومان</td>
                  <td class="px-3 py-3 text-ink-700">{{ p.unitName || 'عدد' }} @if ((p.unitSize || 1) > 1) { <span class="text-ink-400">({{ p.unitSize | faNum }} عددی)</span> }</td>
                  <td class="px-3 py-3">
                    @if (p.isAvailable) {
                      <span class="rounded-full bg-emerald-50 px-2 py-1 text-emerald-700">موجود</span>
                    } @else {
                      <span class="rounded-full bg-ink-100 px-2 py-1 text-ink-500">ناموجود</span>
                    }
                  </td>
                  <td class="px-3 py-3">
                    <a [routerLink]="['/admin/products', p.id, 'edit']" class="rounded-lg bg-brand-700 px-3 py-2 text-white hover:bg-brand-800">ویرایش</a>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="px-3 py-8 text-center text-ink-500">محصولی پیدا نشد.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div class="text-ink-500">صفحه {{ page() | faNum }} از {{ totalPages() | faNum }}</div>
          <div class="flex items-center gap-2">
            <button type="button" (click)="prev()" [disabled]="page() === 1"
              class="rounded-lg border border-ink-200 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50 hover:bg-ink-50">قبلی</button>
            @for (p of pages(); track p) {
              <button type="button" (click)="goTo(p)"
                class="min-w-10 rounded-lg border px-3 py-2"
                [class.bg-brand-700]="p === page()"
                [class.text-white]="p === page()"
                [class.border-brand-700]="p === page()"
                [class.border-ink-200]="p !== page()"
                [class.hover:bg-ink-50]="p !== page()">{{ p | faNum }}</button>
            }
            <button type="button" (click)="next()" [disabled]="page() === totalPages()"
              class="rounded-lg border border-ink-200 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50 hover:bg-ink-50">بعدی</button>
          </div>
        </div>
      }
    </section>
  `,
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
    this.http.get<AdminProduct[]>(`${this.baseUrl}/products`).subscribe({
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
      error: () => {
        this.error.set('خطا در دریافت محصولات. مطمئن شو API روی http://localhost:5080 اجراست.');
        this.loading.set(false);
      },
    });
  }

  goTo(p: number): void { this.page.set(Math.min(Math.max(1, p), this.totalPages())); }
  prev(): void { this.goTo(this.page() - 1); }
  next(): void { this.goTo(this.page() + 1); }
}
