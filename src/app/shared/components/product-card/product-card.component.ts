import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Product } from '../../../core/models';
import { CartService } from '../../../core/services/cart.service';
import { FaPricePipe, toPersianDigits } from '../../pipes/fa-price.pipe';
import { IconComponent } from '../icon/icon.component';

/**
 * Product card: image-first, minimal layout.
 */
@Component({
  selector: 'app-product-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FaPricePipe, IconComponent],
  template: `
    <article
      class="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200/70 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
    >
      <a [routerLink]="['/products', product.slug]" class="relative block aspect-square overflow-hidden bg-ink-100">
        <img
          [src]="product.image"
          [alt]="product.name"
          class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          decoding="async"
        />
        @if (badge) {
          <span class="absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-semibold text-white shadow-sm" [class]="badgeClass">
            {{ badge }}
          </span>
        }
        @if (!product.inStock) {
          <span class="absolute inset-0 flex items-center justify-center bg-white/65 text-sm font-semibold text-ink-700">
            ناموجود
          </span>
        }
      </a>

      <div class="flex flex-1 flex-col gap-3 p-4">
        <a [routerLink]="['/products', product.slug]" class="block">
          <h3 class="line-clamp-2 min-h-[2.8em] text-sm font-semibold leading-7 text-ink-900 transition-colors group-hover:text-brand-700">
            {{ product.name }}
          </h3>
        </a>

        <div class="mt-auto flex items-end justify-between gap-3">
          <div class="flex flex-col">
            @if (hasDiscount) {
              <span class="text-xs text-ink-400 line-through num">{{ product.price | faPrice }}</span>
            }
            <div class="flex items-baseline gap-1">
              <span class="text-base font-bold text-brand-700 num">{{ finalPrice | faPrice }}</span>
              <span class="text-xs text-ink-400">تومان</span>
            </div>
          </div>

          <button
            type="button"
            (click)="addToCart()"
            [disabled]="!product.inStock"
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-200 text-brand-700 transition-colors hover:bg-brand-700 hover:text-white disabled:cursor-not-allowed disabled:border-ink-200 disabled:text-ink-300"
            [attr.aria-label]="'افزودن ' + product.name + ' به سبد خرید'"
            title="افزودن به سبد"
          >
            <app-icon name="cart" [size]="18" />
          </button>
        </div>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  private readonly cart = inject(CartService);

  @Input({ required: true }) product!: Product;

  get finalPrice(): number {
    return this.product.discountedPrice ?? this.product.price;
  }

  get hasDiscount(): boolean {
    return this.product.discountedPrice !== undefined && this.product.discountedPrice < this.product.price;
  }

  get discountPercent(): string {
    if (!this.hasDiscount) return '۰';
    const saved = this.product.price - (this.product.discountedPrice as number);
    return toPersianDigits(Math.round((saved / this.product.price) * 100));
  }

  get badge(): string | undefined {
    return this.product.badge;
  }

  get badgeClass(): string {
    if (this.product.badge === 'تخفیف') return 'bg-gold-500';
    return 'bg-brand-700';
  }

  addToCart(): void {
    this.cart.add({
      productId: this.product.id,
      name: this.product.name,
      unitPrice: this.finalPrice,
      originalPrice: this.hasDiscount ? this.product.price : undefined,
      image: this.product.image,
      size: this.product.size,
      unitName: this.product.unitName,
      unitSize: this.product.unitSize,
    });
  }
}
