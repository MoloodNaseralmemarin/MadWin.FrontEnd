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
  unitPrice: number | null;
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
  readonly uploadingMain = signal(false);
  readonly uploadingGallery = signal(false);
  readonly imageError = signal<string | null>(null);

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
          unitPrice: p.unitPrice ?? (p.unitSize ? (p.price / p.unitSize) : p.price),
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
        this.imageError.set(err?.error?.detail || err?.error?.title || 'آپلود تصویر اصلی ناموفق بود.');
        this.uploadingMain.set(false);
        input.value = '';
      },
    });
  }

  uploadGalleryImage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadingGallery.set(true);
    this.imageError.set(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'productGalleries');
    this.http.post<{ fileName: string; url: string }>(`${this.baseUrl}/products/upload-image`, fd).subscribe({
      next: (res) => {
        const body = {
          fileName: res.fileName,
          title: this.form.title || '',
          alt: this.form.title || '',
          displayOrder: this.galleries().length + 1,
        };
        this.http.post<GalleryItem>(`${this.baseUrl}/products/${this.id}/galleries`, body).subscribe({
          next: (g) => {
            this.galleries.set([...this.galleries(), g]);
            this.uploadingGallery.set(false);
            input.value = '';
          },
          error: (err) => {
            this.imageError.set(err?.error?.detail || err?.error?.title || 'افزودن تصویر به گالری ناموفق بود.');
            this.uploadingGallery.set(false);
            input.value = '';
          },
        });
      },
      error: (err) => {
        this.imageError.set(err?.error?.detail || err?.error?.title || 'آپلود تصویر گالری ناموفق بود.');
        this.uploadingGallery.set(false);
        input.value = '';
      },
    });
  }

  deleteGallery(g: GalleryItem, event?: Event): void {
    event?.stopPropagation();
    if (!confirm('این تصویر از گالری حذف شود؟')) return;
    this.imageError.set(null);
    this.http.delete(`${this.baseUrl}/products/${this.id}/galleries/${g.id}`).subscribe({
      next: () => {
        this.galleries.set(this.galleries().filter(x => x.id !== g.id));
      },
      error: (err) => {
        this.imageError.set(err?.error?.detail || err?.error?.title || 'حذف تصویر گالری ناموفق بود.');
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

  toNumStr(raw: string): string {
    const latin = String(raw ?? '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٬,]/g, '').trim();
    return latin.replace(/[^0-9.]/g, '');
  }

  save(): void {
    this.saving.set(true);
    this.saved.set(false);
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
