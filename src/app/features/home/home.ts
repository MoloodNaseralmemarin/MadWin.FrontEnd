import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Category } from '../../core/models';
import { CatalogService } from '../../core/services/catalog.service';
import { CategoryCardComponent } from '../../shared/components/category-card/category-card.component';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { ProductSliderComponent } from '../../shared/components/product-slider/product-slider.component';

/**
 * Storefront homepage.
 *
 * Sections, top to bottom: hero carousel, category grid, featured products
 * rail, special offers (banners + discounted products) and a services
 * strip. Every section is fully responsive and auto-advances only while
 * the tab is visible.
 */
@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    IconComponent,
    CategoryCardComponent,
    ProductCardComponent,
    ProductSliderComponent,
  ],
  template: `
    <!-- ====================== Hero slider ====================== -->
    <section class="bg-white" aria-label="اسلایدر تبلیغاتی">
      <div class="container-page py-6 md:py-10">
        <div class="relative overflow-hidden rounded-3xl bg-ink-900 shadow-[var(--shadow-lift)]">
          <!-- Slides -->
          <div
            class="flex transition-transform duration-700 ease-out"
            [style.transform]="'translateX(' + offset + '%)'"
          >
            @for (slide of slides; track slide.id) {
              <div class="relative min-w-full">
                <img
                  [src]="slide.image"
                  [alt]="slide.title"
                  class="h-[260px] w-full object-cover sm:h-[340px] md:h-[440px]"
                  decoding="async"
                />
                <!-- Gradient wash keeps text legible over any artwork -->
                <div
                  class="absolute inset-0 bg-gradient-to-l from-ink-950/85 via-ink-950/45 to-transparent"
                ></div>

                <div
                  class="absolute inset-0 flex flex-col justify-center gap-3 p-6 sm:gap-4 sm:p-10 md:p-14"
                >
                  <h2 class="max-w-md text-2xl font-bold leading-tight text-white sm:text-3xl md:text-4xl">
                    {{ slide.title }}
                  </h2>
                  <p class="max-w-md text-xs leading-relaxed text-white/75 sm:text-sm md:max-w-lg">
                    {{ slide.subtitle }}
                  </p>
                  <a
                    [routerLink]="slide.ctaRoute"
                    class="mt-2 inline-flex w-fit items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-xs font-bold text-brand-800 shadow-lg transition-all duration-300 hover:gap-3 hover:bg-brand-50 sm:text-sm"
                  >
                    {{ slide.cta }}
                    <app-icon name="chevron-left" [size]="16" />
                  </a>
                </div>
              </div>
            }
          </div>

          <!-- Prev / next -->
          <button
            type="button"
            (click)="prev()"
            class="absolute top-1/2 right-3 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-all hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            aria-label="اسلاید قبلی"
          >
            <app-icon name="chevron-right" [size]="22" />
          </button>
          <button
            type="button"
            (click)="next()"
            class="absolute top-1/2 left-3 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-all hover:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            aria-label="اسلاید بعدی"
          >
            <app-icon name="chevron-left" [size]="22" />
          </button>

          <!-- Dots -->
          <div class="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
            @for (slide of slides; track slide.id; let i = $index) {
              <button
                type="button"
                (click)="goTo(i)"
                class="h-2 rounded-full transition-all duration-300"
                [class]="i === current() ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'"
                [attr.aria-label]="'اسلاید ' + (i + 1)"
                [attr.aria-current]="i === current()"
              ></button>
            }
          </div>
        </div>
      </div>
    </section>

    <!-- ====================== Categories ====================== -->
    <section aria-label="دسته‌بندی محصولات">
      <div class="container-page py-8 md:py-12">
        <div class="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 class="text-lg font-bold text-ink-900 sm:text-2xl">دسته‌بندی محصولات</h2>
            <p class="mt-1 text-xs text-ink-500 sm:text-sm">
              از پرده‌های طلقی تا توری فایبرگلس — هر آنچه پنجره‌ی شما نیاز دارد.
            </p>
          </div>
          <a
            routerLink="/categories"
            class="hidden items-center gap-1 text-xs font-semibold text-brand-700 transition-all hover:gap-2 sm:inline-flex"
          >
            مشاهده همه
            <app-icon name="chevron-left" [size]="15" />
          </a>
        </div>

        <!-- Auto-fills 2 → 3 → 4 columns, so any category count stays balanced -->
        <ul
          class="grid list-none grid-cols-2 gap-4 p-0 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
          role="list"
        >
          @for (category of categories; track category.id) {
            <li>
              <app-category-card [category]="category" />
            </li>
          }
        </ul>
      </div>
    </section>

    <!-- ====================== Featured products ====================== -->
    <section class="bg-white" aria-label="محصولات ویژه">
      <div class="container-page py-8 md:py-12">
        <div class="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 class="text-lg font-bold text-ink-900 sm:text-2xl">محصولات پرفروش</h2>
            <p class="mt-1 text-xs text-ink-500 sm:text-sm">
              انتخاب‌ترین پرده‌های فروشگاه بر اساس استقبال مشتریان.
            </p>
          </div>
          <a
            routerLink="/products"
            class="hidden items-center gap-1 text-xs font-semibold text-brand-700 transition-all hover:gap-2 sm:inline-flex"
          >
            مشاهده همه
            <app-icon name="chevron-left" [size]="15" />
          </a>
        </div>

        <app-product-slider [products]="featured" ariaLabel="محصولات پرفروش" />
      </div>
    </section>

    <!-- ====================== Special offers ====================== -->
    <section aria-label="پیشنهادها و تخفیف‌های ویژه">
      <div class="container-page py-8 md:py-12">
        <div class="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 class="text-lg font-bold text-ink-900 sm:text-2xl">پیشنهادهای ویژه</h2>
            <p class="mt-1 text-xs text-ink-500 sm:text-sm">
              فرصت محدود — تا پایان موجودی سایزهای تخفیف‌خورده.
            </p>
          </div>
          <a
            routerLink="/products"
            class="hidden items-center gap-1 text-xs font-semibold text-brand-700 transition-all hover:gap-2 sm:inline-flex"
          >
            مشاهده همه
            <app-icon name="chevron-left" [size]="15" />
          </a>
        </div>

        <!-- Promo banners -->
        <div class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          @for (banner of banners; track banner.id) {
            <a
              [routerLink]="banner.ctaRoute"
              class="group relative flex min-h-[140px] items-center overflow-hidden rounded-3xl p-6 text-white shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] sm:min-h-[170px]"
              [class]="'bg-gradient-to-l ' + banner.theme"
            >
              <img
                [src]="banner.image"
                [alt]="banner.title"
                class="absolute inset-0 h-full w-full object-cover opacity-20 transition-transform duration-500 group-hover:scale-105"
                aria-hidden="true"
              />
              <div class="relative z-10 flex flex-col gap-2">
                <h3 class="text-lg font-bold sm:text-xl">{{ banner.title }}</h3>
                <p class="text-xs text-white/80 sm:text-sm">{{ banner.subtitle }}</p>
                <span
                  class="mt-2 inline-flex w-fit items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold backdrop-blur-sm transition-all duration-300 group-hover:gap-2.5"
                >
                  {{ banner.cta }}
                  <app-icon name="chevron-left" [size]="15" />
                </span>
              </div>
            </a>
          }
        </div>

        <!-- Discounted products -->
        <div class="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          @for (product of offers; track product.id) {
            <app-product-card [product]="product" />
          }
        </div>
      </div>
    </section>

    <!-- ====================== Services strip ====================== -->
    <section class="bg-white" aria-label="خدمات فروشگاه">
      <div class="container-page py-8 md:py-12">
        <div class="grid grid-cols-2 gap-4 rounded-3xl border border-ink-100 bg-ink-50 p-6 md:grid-cols-4 md:p-8">
          @for (service of services; track service.label) {
            <div class="flex flex-col items-center gap-2 text-center">
              <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
                <app-icon [name]="service.icon" [size]="24" />
              </span>
              <span class="text-sm font-bold text-ink-900">{{ service.label }}</span>
              <span class="text-[11px] text-ink-500">{{ service.hint }}</span>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly catalog = inject(CatalogService);

  /** Hero slides. */
  protected readonly slides = this.catalog.slides();
  /**
   * Category tiles — the shop-able families (nodes whose subtree holds
   * products), so new categories appear here automatically.
   */
  protected readonly categories: Category[] = this.catalog
    .categories()
    .filter((category) => this.catalog.byCategory(category.slug).length > 0)
    .filter(
      (category) =>
        !this.catalog.categories().some((child) => child.parentId === category.id),
    );
  /** Featured products rail. */
  protected readonly featured = this.catalog.featured();
  /** Promo banners. */
  protected readonly banners = this.catalog.banners();
  /** Discounted products grid. */
  protected readonly offers = this.catalog.offers();

  /** Index of the slide currently in view. */
  protected readonly current = signal(0);
  /** millis between slides when the tab is visible. */
  private readonly intervalMs = 6000;
  /** Handle of the running auto-advance timer. */
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.timer = setInterval(() => {
      if (document.visibilityState === 'visible') this.next();
    }, this.intervalMs);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  /** Slide offset in percent — RTL so the first slide sits at the origin. */
  get offset(): number {
    return this.current() * 100;
  }

  /** Jumps to a slide by index. */
  goTo(index: number): void {
    this.current.set((index + this.slides.length) % this.slides.length);
  }

  /** Advances to the next slide, wrapping around. */
  next(): void {
    this.goTo(this.current() + 1);
  }

  /** Returns to the previous slide, wrapping around. */
  prev(): void {
    this.goTo(this.current() - 1);
  }

  /** Services strip entries. */
  protected readonly services = [
    { icon: 'truck' as const, label: 'ارسال به سراسر کشور', hint: 'تحویل سریع و مطمئن' },
    { icon: 'shield' as const, label: 'ضمانت کیفیت', hint: 'محصول اصل و دوام بالا' },
    { icon: 'support' as const, label: 'پشتیبانی تلفنی', hint: 'شنبه تا پنج‌شنبه' },
    { icon: 'card' as const, label: 'پرداخت امن', hint: 'درگاه پرداخت معتبر' },
  ] as const;
}
