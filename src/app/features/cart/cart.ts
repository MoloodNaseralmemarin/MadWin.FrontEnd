import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartService } from '../../core/services/cart.service';
import { FaPricePipe } from '../../shared/pipes/fa-price.pipe';
import { IconComponent } from '../../shared/components/icon/icon.component';

/**
 * Full-page cart review: every line with its stepper, the savings and the
 * subtotal, plus empty- and order-actions states. Checkout is deliberately
 * a dead end — phase 2 wires it to the backend.
 */
@Component({
  selector: 'app-cart-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FaPricePipe, IconComponent],
  template: `
    <section>
      <div class="container-page py-8 md:py-12">
        <h1 class="mb-6 text-xl font-bold text-ink-900 sm:text-2xl">سبد خرید شما</h1>

        @if (cart.isEmpty()) {
          <!-- Empty state -->
          <div
            class="flex flex-col items-center justify-center gap-4 rounded-3xl border border-ink-100 bg-white py-20 text-center"
          >
            <span class="flex h-20 w-20 items-center justify-center rounded-full bg-ink-100 text-ink-400">
              <app-icon name="cart" [size]="36" />
            </span>
            <div class="flex flex-col gap-1">
              <h2 class="text-base font-bold text-ink-900">سبد خرید شما خالی است</h2>
              <p class="text-sm text-ink-500">
                هنوز محصولی به سبد اضافه نکرده‌اید.
              </p>
            </div>
            <a
              routerLink="/products"
              class="mt-2 inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-800"
            >
              مشاهده محصولات
              <app-icon name="chevron-left" [size]="16" />
            </a>
          </div>
        } @else {
          <div class="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
            <!-- Lines -->
            <div class="flex flex-col gap-4">
              <ul class="flex flex-col gap-4" role="list">
                @for (line of cart.lines(); track line.productId) {
                  <li
                    class="flex flex-col gap-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-[var(--shadow-card)] sm:flex-row"
                  >
                    <img
                      [src]="line.image"
                      [alt]="line.name"
                      class="h-24 w-24 shrink-0 self-start rounded-xl object-cover sm:h-28 sm:w-28"
                      loading="lazy"
                      decoding="async"
                    />

                    <div class="flex flex-1 flex-col gap-3">
                      <div class="flex items-start justify-between gap-3">
                        <h2 class="line-clamp-2 text-sm font-semibold leading-relaxed text-ink-900">
                          {{ line.name }}
                        </h2>
                        <button
                          type="button"
                          (click)="cart.remove(line.productId)"
                          class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-400 transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                          [attr.aria-label]="'حذف ' + line.name"
                        >
                          <app-icon name="trash" [size]="16" />
                        </button>
                      </div>

                      <div class="flex flex-wrap items-center justify-between gap-3">
                        <!-- Stepper -->
                        <div class="flex items-center rounded-xl border border-ink-200">
                          <button
                            type="button"
                            (click)="cart.decrement(line.productId)"
                            class="inline-flex h-10 w-10 items-center justify-center rounded-r-xl text-ink-600 transition-colors hover:bg-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                            [attr.aria-label]="'کاهش تعداد ' + line.name"
                          >
                            <app-icon name="minus" [size]="16" />
                          </button>
                          <span
                            class="inline-flex h-10 min-w-[2.5rem] items-center justify-center border-x border-ink-200 text-sm font-bold text-ink-900 num"
                            aria-live="polite"
                          >
                            {{ line.quantity }}
                          </span>
                          <button
                            type="button"
                            (click)="cart.increment(line.productId)"
                            class="inline-flex h-10 w-10 items-center justify-center rounded-l-xl text-ink-600 transition-colors hover:bg-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                            [attr.aria-label]="'افزایش تعداد ' + line.name"
                          >
                            <app-icon name="plus" [size]="16" />
                          </button>
                        </div>

                        <!-- Line total -->
                        <div class="flex flex-col items-end gap-0.5">
                          <div class="flex items-baseline gap-1.5">
                            <span class="text-base font-bold text-brand-700 num">
                              {{ line.unitPrice * line.quantity | faPrice }}
                            </span>
                            <span class="text-xs text-ink-400">تومان</span>
                          </div>
                          @if (line.originalPrice !== undefined && line.originalPrice > line.unitPrice) {
                            <span class="text-xs text-ink-400 line-through num">
                              {{ line.originalPrice * line.quantity | faPrice }}
                            </span>
                          }
                        </div>
                      </div>
                    </div>
                  </li>
                }
              </ul>

              <button
                type="button"
                (click)="cart.clear()"
                class="self-start text-xs font-semibold text-ink-500 transition-colors hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
              >
                خالی کردن سبد خرید
              </button>
            </div>

            <!-- Summary -->
            <aside class="h-fit rounded-2xl border border-ink-100 bg-white p-6 shadow-[var(--shadow-soft)] lg:sticky lg:top-28">
              <h2 class="mb-4 text-base font-bold text-ink-900">خلاصه سفارش</h2>

              <dl class="flex flex-col gap-3 border-b border-ink-100 pb-4 text-sm">
                <div class="flex items-center justify-between">
                  <dt class="text-ink-500">تعداد کالا</dt>
                  <dd class="font-semibold text-ink-900 num">{{ cart.count() }}</dd>
                </div>
                <div class="flex items-center justify-between">
                  <dt class="text-ink-500">مبلغ کالاها</dt>
                  <dd class="font-semibold text-ink-900 num">
                    {{ cart.listTotal() | faPrice }} <span class="text-xs font-normal text-ink-400">تومان</span>
                  </dd>
                </div>
                @if (cart.savings() > 0) {
                  <div class="flex items-center justify-between">
                    <dt class="text-ink-500">تخفیف</dt>
                    <dd class="font-semibold text-gold-600 num">
                      {{ cart.savings() | faPrice }} <span class="text-xs font-normal text-ink-400">تومان</span>
                    </dd>
                  </div>
                }
              </dl>

              <div class="flex items-center justify-between py-4">
                <span class="text-sm font-bold text-ink-900">مبلغ قابل پرداخت</span>
                <span class="text-xl font-bold text-brand-700 num">
                  {{ cart.subtotal() | faPrice }}
                  <span class="text-xs font-normal text-ink-400">تومان</span>
                </span>
              </div>

              <button
                type="button"
                class="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
              >
                ادامه فرآیند خرید
                <app-icon name="chevron-left" [size]="16" />
              </button>

              <a
                routerLink="/products"
                class="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-ink-200 py-3 text-xs font-semibold text-ink-600 transition-colors hover:border-brand-300 hover:text-brand-700"
              >
                خرید بیشتر
              </a>

              <p class="mt-4 text-center text-[11px] leading-relaxed text-ink-400">
                پرداخت در مرحله‌ی بعد انجام می‌شود. این مرحله فقط نمایش سبد است.
              </p>
            </aside>
          </div>
        }
      </div>
    </section>
  `,
})
export class CartPage {
  /** The session cart this page reviews. */
  protected readonly cart = inject(CartService);
}
