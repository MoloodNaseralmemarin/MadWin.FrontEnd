import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { FaNumPipe } from '../../../shared/pipes/fa-price.pipe';

interface GalleryItem {
  id: string;
  fileName: string;
  title: string | null;
  alt: string | null;
  displayOrder: number;
}

interface ProductDetail {
  id: string;
  productCode: string | null;
  title: string;
  slug: string | null;
  shortDescription: string | null;
  fullDescription: string | null;
  price: number;
  discountedPrice: number | null;
  unitName: string;
  unitSize: number;
  mainImageFileName: string | null;
  tags: string | null;
  isAvailable: boolean;
  categoryId: string;
  categoryTitle: string | null;
  brandId: string | null;
  brandTitle: string | null;
  colors: { id: string }[];
  galleries: GalleryItem[];
}

@Component({
  selector: 'app-admin-product-edit-page',
  imports: [FormsModule, RouterLink, FaNumPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block; font-size:14px;' },
  templateUrl: './admin-product-edit.page.html',
  styleUrl: './admin-product-edit.page.css',
})
export class AdminProductEditPage {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly baseUrl = environment.apiBaseUrl;

  readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly saved = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly saveError = signal<string | null>(null);
  readonly categoryTitle = signal<string | null>(null);
  readonly galleries = signal<GalleryItem[]>([]);

  form: any = {
    categoryId: '',
    brandId: null,
    productCode: '',
    title: '',
    shortDescription: '',
    fullDescription: '',
    price: 0,
    discountedPrice: null,
    unitName: 'عدد',
    unitSize: 1,
    slug: '',
    mainImageFileName: '',
    tags: '',
    isAvailable: true,
    colorIds: [] as string[],
  };

  constructor() {
    this.http.get<ProductDetail>(`${this.baseUrl}/products/${this.id}`).subscribe({
      next: (p) => {
        this.categoryTitle.set(p.categoryTitle);
        this.galleries.set(p.galleries ?? []);
        this.form = {
          categoryId: p.categoryId,
          brandId: p.brandId,
          productCode: p.productCode ?? '',
          title: p.title ?? '',
          shortDescription: p.shortDescription ?? '',
          fullDescription: p.fullDescription ?? '',
          price: p.price ?? 0,
          discountedPrice: p.discountedPrice,
          unitName: p.unitName ?? 'عدد',
          unitSize: p.unitSize ?? 1,
          slug: p.slug ?? '',
          mainImageFileName: p.mainImageFileName ?? '',
          tags: p.tags ?? '',
          isAvailable: p.isAvailable,
          colorIds: (p.colors ?? []).map(c => c.id),
        };
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('محصول پیدا نشد یا API در دسترس نیست.');
        this.loading.set(false);
      },
    });
  }

  mainImageUrl(): string | null {
    const f = this.form.mainImageFileName;
    if (!f) return null;
    const clean = String(f).replace(/^\/+/, '');
    const origin = this.baseUrl.replace(/\/api\/?$/, '');
    if (clean.startsWith('http')) return clean;
    return `${origin}/images/products/${clean}`;
  }

  galleryUrl(fileName: string): string {
    const clean = fileName.replace(/^\/+/, '');
    const origin = this.baseUrl.replace(/\/api\/?$/, '');
    if (clean.startsWith('http')) return clean;
    return `${origin}/images/products/${clean}`;
  }

  selectGalleryImage(fileName: string): void {
    this.form.mainImageFileName = fileName;
  }

  toNum(raw: string): number | null {
    const latin = String(raw ?? '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٬,]/g, '').trim();
    if (latin === '') return null;
    const n = Number(latin);
    return Number.isFinite(n) ? n : null;
  }

  toNumStr(raw: string): string {
    const latin = String(raw ?? '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٬,]/g, '').trim();
    return latin.replace(/[^0-9.]/g, '');
  }

  save(): void {
    this.saving.set(true);
    this.saved.set(false);
    this.saveError.set(null);
    const body = {
      ...this.form,
      productCode: this.form.productCode || null,
      discountedPrice: this.form.discountedPrice === '' || this.form.discountedPrice === null ? null : Number(this.form.discountedPrice),
      price: Number(this.form.price),
      unitSize: Number(this.form.unitSize) || 1,
      slug: this.form.slug || null,
      mainImageFileName: this.form.mainImageFileName || null,
      shortDescription: this.form.shortDescription || null,
      fullDescription: this.form.fullDescription || null,
      tags: this.form.tags || null,
    };
    this.http.put(`${this.baseUrl}/products/${this.id}`, body).subscribe({
      next: () => {
        this.saving.set(false);
        this.saved.set(true);
        setTimeout(() => {
          this.router.navigate(['/admin/products'], { queryParams: { highlight: this.id } });
        }, 600);
      },
      error: (err) => {
        this.saving.set(false);
        const msg = err?.error?.detail || err?.error?.title || 'ذخیره نشد. خطا را بررسی کنید.';
        this.saveError.set(msg);
      },
    });
  }
}
