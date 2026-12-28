import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { FaNumPipe } from '../../../shared/pipes/fa-price.pipe';

interface CategoryNode {
  id: string;
  title: string;
  children?: CategoryNode[];
}

interface CategoryOption {
  id: string;
  title: string;
}

@Component({
  selector: 'app-admin-product-create-page',
  imports: [FormsModule, RouterLink, FaNumPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block; font-size:14px;' },
  templateUrl: './admin-product-create.page.html',
  styleUrl: './admin-product-create.page.css',
})
export class AdminProductCreatePage {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = environment.apiBaseUrl;

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly saveError = signal<string | null>(null);
  readonly imageError = signal<string | null>(null);
  readonly uploadingMain = signal(false);
  readonly categories = signal<CategoryOption[]>([]);

  form: any = {
    categoryId: '',
    brandId: null,
    productCode: '',
    title: '',
    shortDescription: '',
    fullDescription: '',
    price: 0,
    discountedPrice: null,
    unitPrice: null as number | null,
    unitName: 'عدد',
    unitSize: 1,
    slug: '',
    mainImageFileName: '',
    tags: '',
    isAvailable: true,
    colorIds: [] as string[],
  };

  constructor() {
    this.http.get<CategoryNode[]>(`${this.baseUrl}/categories`).subscribe({
      next: (items) => {
        this.categories.set(this.flattenCategories(items ?? []));
        if (!this.form.categoryId && this.categories().length) {
          this.form.categoryId = this.categories()[0].id;
        }
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('دسته‌بندی‌ها دریافت نشد. مطمئن شو API اجراست.');
        this.loading.set(false);
      },
    });
  }

  private flattenCategories(nodes: CategoryNode[], prefix = ''): CategoryOption[] {
    const out: CategoryOption[] = [];
    for (const n of nodes ?? []) {
      out.push({ id: n.id, title: prefix + n.title });
      if (n.children?.length) out.push(...this.flattenCategories(n.children, prefix + '— '));
    }
    return out;
  }

  mainImageUrl(): string | null {
    const f = this.form.mainImageFileName;
    if (!f) return null;
    const clean = String(f).replace(/^\/+/, '');
    const origin = this.baseUrl.replace(/\/api\/?$/, '');
    if (clean.startsWith('http')) return clean;
    return `${origin}/images/products/${clean}`;
  }

  clearMainImage(): void {
    this.form.mainImageFileName = '';
  }

  uploadMainImage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadingMain.set(true);
    this.imageError.set(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'productMain');
    this.http.post<{ fileName: string; url: string }>(`${this.baseUrl}/products/upload-image`, fd).subscribe({
      next: (res) => {
        this.form.mainImageFileName = res.fileName;
        this.uploadingMain.set(false);
        input.value = '';
      },
      error: (err) => {
        this.imageError.set(err?.error?.detail || err?.error?.title || 'آپلود تصویر ناموفق بود.');
        this.uploadingMain.set(false);
        input.value = '';
      },
    });
  }

  toNum(raw: string): number | null {
    const latin = String(raw ?? '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٬,]/g, '').trim();
    if (latin === '') return null;
    const n = Number(latin);
    return Number.isFinite(n) ? n : null;
  }

  onUnitPriceChange(raw: string): void {
    this.form.unitPrice = this.toNum(raw);
    this.recalcTotal();
  }

  onUnitSizeChange(raw: string): void {
    this.form.unitSize = this.toNum(raw) ?? 1;
    this.recalcTotal();
  }

  private recalcTotal(): void {
    const unitPrice = Number(this.form.unitPrice);
    const unitSize = Number(this.form.unitSize);
    if (Number.isFinite(unitPrice) && unitPrice >= 0 && Number.isFinite(unitSize) && unitSize > 0) {
      this.form.price = unitPrice * unitSize;
    }
  }

  save(): void {
    if (!this.form.categoryId) {
      this.saveError.set('دسته‌بندی را انتخاب کنید.');
      return;
    }
    if (!String(this.form.title ?? '').trim()) {
      this.saveError.set('نام محصول را وارد کنید.');
      return;
    }
    this.saving.set(true);
    this.saveError.set(null);
    const unitSize = Number(this.form.unitSize) || 1;
    const unitPrice = this.form.unitPrice === '' || this.form.unitPrice === null ? null : Number(this.form.unitPrice);
    const price = unitPrice !== null ? unitPrice * unitSize : Number(this.form.price);
    const body = {
      ...this.form,
      productCode: this.form.productCode || null,
      discountedPrice: this.form.discountedPrice === '' || this.form.discountedPrice === null ? null : Number(this.form.discountedPrice),
      unitPrice,
      price,
      unitSize,
      slug: this.form.slug || null,
      mainImageFileName: this.form.mainImageFileName || null,
      shortDescription: this.form.shortDescription || null,
      fullDescription: this.form.fullDescription || null,
      tags: this.form.tags || null,
      brandId: this.form.brandId || null,
    };
    this.http.post<{ id: string }>(`${this.baseUrl}/products`, body).subscribe({
      next: (created) => {
        this.saving.set(false);
        this.router.navigate(['/admin/products', created.id, 'edit']);
      },
      error: (err) => {
        this.saving.set(false);
        const msg = err?.error?.detail || err?.error?.title || 'ثبت محصول ناموفق بود.';
        this.saveError.set(msg);
      },
    });
  }
}
