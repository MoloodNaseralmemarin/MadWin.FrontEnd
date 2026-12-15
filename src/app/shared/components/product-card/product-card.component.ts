import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Product } from '../../../core/models';
import { CartService } from '../../../core/services/cart.service';
import { FaPricePipe, toPersianDigits } from '../../pipes/fa-price.pipe';
import { IconComponent } from '../icon/icon.component';

/**
 * Product card used by the homepage strips, product list and offers grid.
 *
 * It writes to the cart itself and links to the details route, so callers
 * stay free of per-card wiring.
 */
@Component({
  selector: 'app-product-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FaPricePipe, IconComponent],
  template: `
    <article
      class="group relative flex flex-col overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-[var(--shadow-lift)]"
    >
      <!-- Media -->
      <div class="relative aspect-square overflow-hidden bg-ink-100">
        <img
          [src]="product.image"
          [alt]="product.name"
          class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          decoding="async"
        />

        @if (badge) {
          <span
            class="absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-semibold text-white shadow-sm"
            [class]="badgeClass"
          >
            {{ badge }}
          </span>
        }

        @if (!product.inStock) {
          <span
            class="absolute inset-0 flex items-center justify-center bg-white/65 text-sm font-semibold text-ink-700"
          >
            ناموجود
          </span>
        }
      </div>

      <!-- Body -->
      <div class="flex flex-1 flex-col gap-2 p-4">
        <h3 class="line-clamp-2 min-h-[2.8em] text-sm font-semibold leading-relaxed text-ink-900">
          {{ product.name }}
        </h3>

        <p class="line-clamp-2 text-xs leading-relaxed text-ink-500">
          {{ product.shortDescription }}
        </p>

        <div class="mt-1 flex items-center gap-2 text-xs text-ink-500">
          <span class="rounded-md bg-ink-100 px-2 py-0.5 font-medium text-ink-600 num">
            {{ product.size }}
          </span>
          @if (product.inStock) {
            <span class="inline-flex items-center gap-1 text-success">
              <app-icon name="check" [size]="14" />
              موجود در انبار
            </span>
          }
        </div>

        <!-- Price -->
        <div class="mt-auto pt-3">
          <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span class="text-base font-bold text-brand-700 num">
              {{ finalPrice | faPrice }}
            </span>
            <span class="text-xs font-normal text-ink-400">تومان</span>

            @if (hasDiscount) {
              <span class="text-xs text-ink-400 line-through num">
                {{ product.price | faPrice }}
              </span>
              <span
                class="rounded-md bg-gold-500/15 px-1.5 py-0.5 text-[11px] font-bold text-gold-600 num"
              >
                {{ discountPercent }}٪
              </span>
            }
          </div>
        </div>

        <!-- Actions -->
        <div class="mt-3 flex items-center gap-2">
          <button
            type="button"
            (click)="addToCart()"
            [disabled]="!product.inStock"
            class="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-3 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-ink-300"
            [attr.aria-label]="'افزودن ' + product.name + ' به سبد خرید'"
          >
            <app-icon name="cart" [size]="16" />
            افزودن به سبد
          </button>

          <a
            [routerLink]="['/products', product.slug]"
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink-200 text-ink-500 transition-all duration-200 hover:border-brand-300 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            [attr.aria-label]="'جزئیات ' + product.name"
          >
            <app-icon name="back" [size]="16" />
          </a>
        </div>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  private readonly cart = inject(CartService);

  /** The product this card renders. */
  @Input({ required: true }) product!: Product;

  /** Price the customer pays — discounted when one is set. */
  get finalPrice(): number {
    return this.product.discountedPrice ?? this.product.price;
  }

  /** Whether the product carries an active discount. */
  get hasDiscount(): boolean {
    return (
      this.product.discountedPrice !== undefined &&
      this.product.discountedPrice < this.product.price
    );
  }

  /** Whole-percent saving, in Persian digits, for the badge. */
  get discountPercent(): string {
    if (!this.hasDiscount) return '۰';
    const saved = this.product.price - (this.product.discountedPrice as number);
    return toPersianDigits(Math.round((saved / this.product.price) * 100));
  }

  /** Badge label, when the product carries one. */
  get badge(): string | undefined {
    return this.product.badge;
  }

  /** Tailwind classes tinting the badge by its meaning. */
  get badgeClass(): string {
    if (this.product.badge === 'تخفیف') return 'bg-gold-500';
    if (this.product.badge === 'پرفروش') return 'bg-brand-700';
    return 'bg-ink-700';
  }

  /** Adds one unit of the product to the session cart. */
  addToCart(): void {
    this.cart.add({
      productId: this.product.id,
      name: this.product.name,
      unitPrice: this.finalPrice,
      originalPrice: this.hasDiscount ? this.product.price : undefined,
      image: this.product.image,
      size: this.product.size,
    });
  }
}
