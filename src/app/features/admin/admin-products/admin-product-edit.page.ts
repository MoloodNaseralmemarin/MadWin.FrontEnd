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
  template: `
    <section class="mx-auto max-w-5xl px-4 py-8">
      <div class="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 class="m-0 text-2xl font-bold text-ink-900">ویرایش محصول</h1>
          <p class="mt-1 text-ink-500">اطلاعات محصول را ویرایش کنید.</p>
        </div>
        <a routerLink="/admin/products" class="rounded-lg border border-ink-200 px-3 py-2 text-ink-700 hover:bg-ink-50">بازگشت به لیست</a>
      </div>

      @if (loading()) {
        <div class="rounded-xl border border-ink-200 bg-white p-6 text-ink-500">در حال بارگذاری...</div>
      } @else if (loadError()) {
        <div class="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">{{ loadError() }}</div>
      } @else {
        <div class="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
          <div class="rounded-xl border border-ink-200 bg-white p-4">
            <h2 class="mb-3 text-base font-bold text-ink-900">تصویر محصول</h2>
            <div class="overflow-hidden rounded-xl bg-ink-100">
              @if (mainImageUrl()) {
                <img [src]="mainImageUrl()" [alt]="form.title" class="aspect-square w-full object-cover" />
              } @else {
                <div class="flex aspect-square w-full items-center justify-center text-ink-400">بدون تصویر</div>
              }
            </div>

            <h3 class="mb-2 mt-5 text-sm font-bold text-ink-900">گالری تصاویر</h3>
            @if (galleries().length) {
              <div class="grid grid-cols-3 gap-2">
                @for (g of galleries(); track g.id) {
                  <button type="button" class="overflow-hidden rounded-lg border border-ink-200 bg-ink-50"
                    (click)="selectGalleryImage(g.fileName)" [title]="g.title || 'انتخاب تصویر'">
                    <img [src]="galleryUrl(g.fileName)" [alt]="g.alt || g.title || form.title" class="aspect-square w-full object-cover" />
                  </button>
                }
              </div>
              <p class="mt-2 text-[12px] text-ink-400">با کلیک روی تصویر گالری، به‌عنوان تصویر اصلی انتخاب می‌شود.</p>
            } @else {
              <p class="text-[13px] text-ink-500">گالری تصویری ندارد.</p>
            }
          </div>

          <form class="rounded-xl border border-ink-200 bg-white p-5" (ngSubmit)="save()">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label class="block md:col-span-2">
                <span class="mb-1 block font-medium text-ink-700">نام محصول</span>
                <input class="w-full rounded-lg border border-ink-200 px-3 py-2" [(ngModel)]="form.title" name="title" required />
              </label>

              <label class="block">
                <span class="mb-1 block font-medium text-ink-700">قیمت (تومان)</span>
                <input type="text" inputmode="numeric" class="w-full rounded-lg border border-ink-200 px-3 py-2" [value]="form.price | faNum" (input)="form.price = toNum($any($event.target).value) ?? 0" name="price" required />
              </label>

              <label class="block">
                <span class="mb-1 block font-medium text-ink-700">قیمت با تخفیف (اختیاری)</span>
                <input type="text" inputmode="numeric" class="w-full rounded-lg border border-ink-200 px-3 py-2" [value]="form.discountedPrice === null ? '' : (form.discountedPrice | faNum)" (input)="form.discountedPrice = toNum($any($event.target).value)" name="discountedPrice" />
              </label>

              <label class="block">
                <span class="mb-1 block font-medium text-ink-700">واحد فروش</span>
                <input class="w-full rounded-lg border border-ink-200 px-3 py-2" [(ngModel)]="form.unitName" name="unitName" placeholder="مثلاً بسته / عدد / کارتن" />
                <span class="mt-1 block text-[12px] text-ink-400">مثال: بسته</span>
              </label>

              <label class="block">
                <span class="mb-1 block font-medium text-ink-700">تعداد در هر واحد</span>
                <input type="text" inputmode="numeric" class="w-full rounded-lg border border-ink-200 px-3 py-2" [value]="form.unitSize | faNum" (input)="form.unitSize = toNum($any($event.target).value) ?? 1" name="unitSize" />
                <span class="mt-1 block text-[12px] text-ink-400">مثال: بسته ۱۰۰ عددی = 100</span>
              </label>

              <label class="block">
                <span class="mb-1 block font-medium text-ink-700">اسلاگ</span>
                <input class="w-full rounded-lg border border-ink-200 px-3 py-2" [(ngModel)]="form.slug" name="slug" />
              </label>

              <label class="block">
                <span class="mb-1 block font-medium text-ink-700">نام فایل تصویر اصلی</span>
                <input class="w-full rounded-lg border border-ink-200 px-3 py-2" [(ngModel)]="form.mainImageFileName" name="mainImageFileName" />
              </label>

              <label class="block md:col-span-2">
                <span class="mb-1 block font-medium text-ink-700">توضیح کوتاه</span>
                <textarea class="w-full rounded-lg border border-ink-200 px-3 py-2" rows="2" [(ngModel)]="form.shortDescription" name="shortDescription"></textarea>
              </label>

              <label class="block md:col-span-2">
                <span class="mb-1 block font-medium text-ink-700">توضیح کامل</span>
                <textarea class="w-full rounded-lg border border-ink-200 px-3 py-2" rows="5" [(ngModel)]="form.fullDescription" name="fullDescription"></textarea>
              </label>

              <label class="flex items-center gap-2">
                <input type="checkbox" [(ngModel)]="form.isAvailable" name="isAvailable" class="h-4 w-4" />
                <span class="font-medium text-ink-700">موجود است</span>
              </label>
            </div>

            <div class="mt-4 rounded-lg bg-ink-50 p-3 text-ink-600">
              دسته‌بندی: <span class="font-medium text-ink-800">{{ categoryTitle() || '-' }}</span>
              @if (form.unitSize > 1) {
                <span class="mr-3">| هر {{ form.unitName || 'واحد' }} = {{ form.unitSize | faNum }} عدد</span>
              }
            </div>

            @if (saveError()) {
              <div class="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">{{ saveError() }}</div>
            }
            @if (saved()) {
              <div class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-700">ذخیره شد. در حال بازگشت به لیست...</div>
            }

            <div class="mt-5 flex items-center gap-3">
              <button type="submit" [disabled]="saving()"
                class="rounded-lg bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-50">
                {{ saving() ? 'در حال ذخیره...' : 'ذخیره تغییرات' }}
              </button>
              <a [routerLink]="['/products', form.slug || id]" class="rounded-lg border border-ink-200 px-4 py-2.5 text-ink-700 hover:bg-ink-50">مشاهده در فروشگاه</a>
            </div>
          </form>
        </div>
      }
    </section>
  `,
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
