import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Category, Product } from '../../core/models';
import { CartService } from '../../core/services/cart.service';
import { CatalogService } from '../../core/services/catalog.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { toPersianDigits } from '../../shared/pipes/fa-price.pipe';

/**
 * Product listing page.
 *
 * Opens on the full catalogue and on `/products/:slug` renders the details
 * of one product — name, blurb, price, sizing and related items — with an
 * add-to-cart stepper.
 */
@Component({
  selector: 'app-products',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent, ProductCardComponent],
  template: `
    <section class="bg-white">
      <div class="container-page py-8 md:py-12">
        @if (product(); as selected) {
          <!-- ============ Details view ============ -->
          <a
            routerLink="/products"
            class="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 transition-colors hover:text-brand-700"
          >
            <app-icon name="chevron-right" [size]="15" />
            بازگشت به فهرست محصولات
          </a>

          <div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <!-- Media -->
            <div class="overflow-hidden rounded-3xl border border-ink-100 bg-ink-50 shadow-[var(--shadow-soft)]">
              <img
                [src]="selected.image"
                [alt]="selected.name"
                class="aspect-square w-full object-cover"
                decoding="async"
              />
            </div>

            <!-- Summary -->
            <div class="flex flex-col gap-5">
              <div class="flex flex-col gap-2">
                @if (selected.badge) {
                  <span
                    class="w-fit rounded-full px-3 py-1 text-xs font-semibold text-white"
                    [class]="selected.badge === 'تخفیف' ? 'bg-gold-500' : 'bg-brand-700'"
                  >
                    {{ selected.badge }}
                  </span>
                }
                <h1 class="text-xl font-bold leading-relaxed text-ink-900 sm:text-2xl">
                  {{ selected.name }}
                </h1>
                @if (selected.productCode) {
                  <p class="text-sm text-ink-500">کد محصول: <span class="font-semibold text-ink-800" dir="ltr">{{ selected.productCode }}</span></p>
                }
                <p class="text-sm leading-relaxed text-ink-500">{{ selected.shortDescription }}</p>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                @if (selected.inStock) {
                  <span class="inline-flex items-center gap-1 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
                    <app-icon name="check" [size]="14" />
                    موجود در انبار
                  </span>
                } @else {
                  <span class="rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger">
                    ناموجود
                  </span>
                }
              </div>

                            <!-- Price -->
              <div class="rounded-2xl border border-ink-100 bg-ink-50 p-5">
                <div class="flex flex-wrap items-end gap-4">
                  <div class="flex items-end gap-4">
                    <div>
                      <p class="text-xs font-medium text-ink-500">تعداد {{ selected.unitName || 'بسته' }}</p>
                      <div class="mt-2 flex w-14 flex-col items-center overflow-hidden rounded-xl border border-ink-200 bg-white shadow-sm">
                        <button
                          type="button"
                          (click)="increment()"
                          class="inline-flex h-10 w-full items-center justify-center text-ink-600 transition-colors hover:bg-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                          aria-label="افزایش تعداد"
                        >
                          <app-icon name="plus" [size]="18" />
                        </button>
                        <input
                          type="number"
                          min="1"
                          inputmode="numeric"
                          [value]="quantity()"
                          (input)="setQuantity($any($event.target).value)"
                          class="h-11 w-full border-y border-ink-200 bg-white text-center text-base font-bold text-ink-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none num"
                          aria-label="تعداد"
                        />
                        <button
                          type="button"
                          (click)="decrement()"
                          [disabled]="quantity() <= 1"
                          class="inline-flex h-10 w-full items-center justify-center text-ink-600 transition-colors hover:bg-ink-100 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                          aria-label="کاهش تعداد"
                        >
                          <app-icon name="minus" [size]="18" />
                        </button>
                      </div>
                    </div>

                    <div class="pb-2 min-w-[220px] text-sm text-ink-600">
                      <div class="flex items-center justify-between gap-4">
                        <span>قیمت هر واحد</span>
                        <span class="num font-semibold text-ink-800">{{ unitPriceOf(selected) }} <span class="font-normal text-ink-500">تومان</span></span>
                      </div>
                      <div class="mt-1 flex items-center justify-between gap-4">
                        <span>قیمت هر {{ selected.unitName || 'بسته' }}</span>
                        <span class="num font-semibold text-ink-800">{{ priceOf(selected) }} <span class="font-normal text-ink-500">تومان</span></span>
                      </div>
                      <div class="my-2 border-t border-ink-200"></div>
                      <div class="flex items-center justify-between gap-4 font-semibold text-success">
                        <span>تعداد کل</span>
                        <span class="num text-base font-bold">{{ totalPiecesFa(selected) }} <span class="text-sm font-medium">عدد</span></span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="mt-4 border-t border-ink-200/70 pt-3 text-left">
                  <p class="text-base font-semibold text-ink-800">
                    جمع کل: <span class="num text-2xl font-extrabold text-brand-700 sm:text-3xl">{{ totalPriceOf(selected) }}</span> <span class="font-normal text-ink-500">تومان</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                (click)="addToCart(selected)"
                [disabled]="!selected.inStock"
                class="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-ink-300"
              >
                <app-icon name="cart" [size]="18" />
                @if (quantity() > 1) {
                  افزودن {{ quantityFa() }} {{ selected.unitName || 'بسته' }} به سبد خرید
                } @else {
                  افزودن به سبد خرید
                }
              </button>

              <!-- Reassurance -->
              <ul class="grid grid-cols-1 gap-2.5 border-t border-ink-100 pt-5 sm:grid-cols-2">
                @for (point of assurance; track point) {
                  <li class="flex items-center gap-2 text-xs text-ink-600">
                    <app-icon name="check" [size]="15" />
                    {{ point }}
                  </li>
                }
              </ul>
            </div>
          </div>

          <!-- Related products -->
          @if (related().length) {
            <div class="mt-12">
              <h2 class="mb-5 text-lg font-bold text-ink-900">محصولات مشابه</h2>
              <div class="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                @for (item of related(); track item.id) {
                  <app-product-card [product]="item" />
                }
              </div>
            </div>
          }
        } @else {
          <!-- ============ List view ============ -->
          <div class="flex flex-col gap-2">
            <h1 class="text-xl font-bold text-ink-900 sm:text-2xl">فهرست محصولات</h1>
            <p class="text-sm text-ink-500">
              {{ lineup().length }} محصول در {{ families.length }} دسته‌بندی
            </p>
          </div>

          <!-- Family filters -->
          <div class="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              (click)="activeFamily.set('all')"
              class="rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              [class]="activeFamily() === 'all' ? 'bg-brand-700 text-white' : 'bg-white text-ink-600 ring-1 ring-ink-200 hover:ring-brand-300'"
            >
              همه
            </button>
            @for (family of families; track family.id) {
              <button
                type="button"
                (click)="activeFamily.set(family.slug)"
                class="rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                [class]="activeFamily() === family.slug ? 'bg-brand-700 text-white' : 'bg-white text-ink-600 ring-1 ring-ink-200 hover:ring-brand-300'"
              >
                {{ family.name }}
              </button>
            }
          </div>

          <!-- Grid -->
          <div class="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            @for (item of lineup(); track item.id) {
              <app-product-card [product]="item" />
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class ProductsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(CatalogService);
  private readonly cartService = inject(CartService);

  /** Categories that actually hold products, for the filter pills. */
  protected get families(): Category[] {
    return this.catalog.categories();
  }

  /** Active family filter (`all` = no filter). */
  protected readonly activeFamily = signal<string>('all');

  /** Selected quantity on the details view. */
  protected readonly quantity = signal(1);

  private readonly slug = signal('');
  /** The product whose details are showing, if any. */
  protected readonly product = computed(() => {
    const slug = this.slug();
    return slug ? this.catalog.bySlug(slug) : undefined;
  });

  /** Products currently shown in the grid, honouring the family filter. */
  protected readonly lineup = computed(() => {
    const family = this.activeFamily();
    const all = this.catalog.products();
    return family === 'all' ? all : this.catalog.byCategory(family);
  });

  /** Products related to the selected one, from the same family. */
  protected readonly related = computed(() => {
    const selected = this.product();
    if (!selected) return [];
    return this.catalog
      .products()
      .filter((p) => p.categoryId === selected.categoryId && p.id !== selected.id)
      .slice(0, 4);
  });

  /** Reads the selected product's slug from the route on first paint. */
  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.slug.set(params.get('slug') ?? '');
      this.quantity.set(1);
    });
  }

  /** Whether the given product has an active discount. */
  hasDiscount(item: Product): boolean {
    return item.discountedPrice !== undefined && item.discountedPrice < item.price;
  }

  /** Final price of the given product, formatted with Persian digits. */
  priceOf(item: Product): string {
    return toPersianDigits((item.discountedPrice ?? item.price).toLocaleString('en-US'));
  }

  /** Unit price (price per single piece), formatted with Persian digits. */
  unitPriceOf(item: Product): string {
    const total = item.discountedPrice ?? item.price;
    const up = item.unitPrice ?? (item.unitSize > 0 ? total / item.unitSize : total);
    return toPersianDigits(Math.round(up).toLocaleString('en-US'));
  }

  /** Pre-discount price of the given product, formatted with Persian digits. */
  originalPriceOf(item: Product): string {
    return toPersianDigits(item.price.toLocaleString('en-US'));
  }
  /** Total price (unit * quantity), formatted with Persian digits. */
  totalPriceOf(item: Product): string {
    return toPersianDigits(((item.discountedPrice ?? item.price) * this.quantity()).toLocaleString('en-US'));
  }

  /** Total original price (unit * quantity), formatted with Persian digits. */
  totalOriginalPriceOf(item: Product): string {
    return toPersianDigits((item.price * this.quantity()).toLocaleString('en-US'));
  }

  /** Quantity in Persian digits. */
  quantityFa(): string {
    return toPersianDigits(this.quantity());
  }
  /** Total pieces (quantity * unitSize), formatted with Persian digits. */
  totalPiecesFa(item: Product): string {
    return toPersianDigits(this.quantity() * (item.unitSize || 1));
  }

  /** Whole-percent saving of the given product, in Persian digits. */
  percentOf(item: Product): string {
    if (item.discountedPrice === undefined) return '۰';
    const saved = item.price - item.discountedPrice;
    return toPersianDigits(Math.round((saved / item.price) * 100));
  }

  /** Labels the quantity stepper up, starting at one. */
  increment(): void {
    this.quantity.update((value) => value + 1);
  }

  /** Labels the quantity stepper down, never below one. */
  decrement(): void {
    this.quantity.update((value) => Math.max(1, value - 1));
  }

  /** Sets quantity from manual input (minimum 1). */
  setQuantity(raw: string): void {
    const n = Number.parseInt(raw, 10);
    this.quantity.set(Number.isFinite(n) && n >= 1 ? n : 1);
  }

  /** Adds the current quantity of a product to the session cart. */
  addToCart(item: Product): void {
    const unitPrice = item.discountedPrice ?? item.price;
    for (let i = 0; i < this.quantity(); i++) {
      this.cartService.add({
        productId: item.id,
        name: item.name,
        unitPrice,
        originalPrice: item.discountedPrice !== undefined ? item.price : undefined,
        image: item.image,
        size: item.size,
      });
    }
  }

  /** Service points shown under the details view. */
  protected readonly assurance = [
    'ارسال به سراسر کشور',
    'پشتیبانی تلفنی پس از خرید',
    'امکان سفارش در سایز دلخواه',
    'ضمانت کیفیت محصول',
  ] as const;
}
